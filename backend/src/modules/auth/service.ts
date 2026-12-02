import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import type { Context } from "hono";
import { env } from "../../config/env.js";
import { db, type DbLike } from "../../db/client.js";
import { authTokens, userRoles, users } from "../../db/schema.js";
import { badRequest, AppError } from "../../lib/errors.js";
import { clientIp, userAgent } from "../../lib/http.js";
import { logger } from "../../lib/logger.js";
import { mailer } from "../../lib/mailer.js";
import { burnPasswordCheck, hashPassword, verifyPassword } from "../../lib/password.js";
import { generateToken, hashToken } from "../../lib/tokens.js";
import type { AppEnv, AuthContext } from "../../types.js";
import { audit } from "../audit/service.js";
import { getUserAccess, roleIdsByKey } from "../rbac/service.js";
import { createSession, revokeAllUserSessions } from "./session.js";

const MAX_FAILED = 5;
const LOCK_MS = 15 * 60_000;
const VERIFY_TTL = 24 * 3600_000;
const RESET_TTL = 3600_000;

const ctxMeta = (c: Context<AppEnv>) => ({ ipAddress: clientIp(c), userAgent: userAgent(c) });
const invalidCredentials = () => new AppError(401, "UNAUTHENTICATED", "Invalid email or password");
const sendQuietly = (p: Promise<void>) => p.catch((err) => logger.error({ err }, "mail send failed"));

async function issueToken(tx: DbLike, userId: string, purpose: "verify_email" | "reset_password", ttlMs: number) {
  const token = generateToken();
  await tx.insert(authTokens).values({ userId, purpose, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + ttlMs) });
  return token;
}

/** Atomically consumes a valid, unused token. Returns the userId or throws. */
async function consumeToken(tx: DbLike, token: string, purpose: "verify_email" | "reset_password") {
  const [row] = await tx
    .update(authTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(authTokens.tokenHash, hashToken(token)), eq(authTokens.purpose, purpose), isNull(authTokens.usedAt), gt(authTokens.expiresAt, new Date())))
    .returning({ userId: authTokens.userId });
  if (!row) throw badRequest("Invalid or expired token");
  return row.userId;
}

export type RegisterInput = {
  firstName: string; lastName: string; email: string; phone?: string | undefined; password: string; accountType: string;
};

/**
 * Always answers the same way whether or not the email/phone already exists
 * (prevents account enumeration). Existing owners get an informational email instead.
 */
export async function register(c: Context<AppEnv>, input: RegisterInput) {
  const passwordHash = await hashPassword(input.password); // always pay the hashing cost

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(input.phone ? or(eq(users.email, input.email), eq(users.phone, input.phone)) : eq(users.email, input.email))
    .limit(1);

  if (existing) {
    void sendQuietly(mailer.send({
      to: input.email,
      subject: "Nirono: registration attempt",
      text: "Someone tried to register with this email. If it was you, sign in or reset your password.",
    }));
    return;
  }

  const [role] = await roleIdsByKey(db, [input.accountType]);
  if (!role) throw new AppError(500, "INTERNAL_ERROR", "Role configuration missing");

  let verifyToken: string;
  try {
    verifyToken = await db.transaction(async (tx) => {
      const [u] = await tx
        .insert(users)
        .values({ firstName: input.firstName, lastName: input.lastName, email: input.email, phone: input.phone ?? null, passwordHash })
        .returning({ id: users.id });
      await tx.insert(userRoles).values({ userId: u!.id, roleId: role.id });
      const token = await issueToken(tx, u!.id, "verify_email", VERIFY_TTL);
      await audit({ userId: u!.id, action: "user.registered", entity: "user", entityId: u!.id, metadata: { accountType: input.accountType }, ...ctxMeta(c) }, tx);
      return token;
    });
  } catch (err) {
    // Lost a race with a concurrent identical registration: behave as "already exists".
    if ((err as { code?: string }).code === "23505") return;
    throw err;
  }
  void sendQuietly(mailer.send({
    to: input.email,
    subject: "Nirono: verify your email",
    text: `Verify your email: ${env.APP_ORIGIN}/verify-email?token=${verifyToken}`,
  }));
}

export async function login(c: Context<AppEnv>, email: string, password: string): Promise<AuthContext> {
  const meta = ctxMeta(c);
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    await burnPasswordCheck(password);
    await audit({ action: "user.login_failed", entity: "user", metadata: { reason: "unknown_user" }, ...meta });
    throw invalidCredentials();
  }

  const locked = user.lockedUntil && user.lockedUntil > new Date();
  const passwordOk = await verifyPassword(user.passwordHash, password);

  if (locked || !passwordOk) {
    if (!locked) {
      const [u] = await db
        .update(users)
        .set({ failedLoginCount: sql`${users.failedLoginCount} + 1` })
        .where(eq(users.id, user.id))
        .returning({ n: users.failedLoginCount });
      if (u && u.n >= MAX_FAILED) {
        await db.update(users).set({ lockedUntil: new Date(Date.now() + LOCK_MS), failedLoginCount: 0 }).where(eq(users.id, user.id));
        await audit({ userId: user.id, action: "user.locked", entity: "user", entityId: user.id, ...meta });
      }
    }
    await audit({ userId: user.id, action: "user.login_failed", entity: "user", entityId: user.id, metadata: { reason: locked ? "locked" : "bad_password" }, ...meta });
    throw invalidCredentials(); // identical response for wrong password and locked account
  }

  if (user.status !== "active") {
    await audit({ userId: user.id, action: "user.login_blocked", entity: "user", entityId: user.id, metadata: { status: user.status }, ...meta });
    throw new AppError(403, "FORBIDDEN", "This account is not active");
  }

  await db.transaction(async (tx) => {
    await tx.update(users).set({ lastLoginAt: new Date(), failedLoginCount: 0, lockedUntil: null }).where(eq(users.id, user.id));
    await createSession(c, user.id, tx); // fresh token on every login (no session fixation)
    await audit({ userId: user.id, action: "user.logged_in", entity: "user", entityId: user.id, ...meta }, tx);
  });

  const access = await getUserAccess(db, user.id);
  const { id, firstName, lastName, email: mail, phone, status, emailVerifiedAt, phoneVerifiedAt, createdAt } = user;
  return {
    sessionId: "",
    user: { id, firstName, lastName, email: mail, phone, status, emailVerifiedAt, phoneVerifiedAt, lastLoginAt: new Date(), createdAt },
    roles: access.roles,
    permissions: access.permissions,
  };
}

export async function forgotPassword(c: Context<AppEnv>, email: string) {
  const [user] = await db.select({ id: users.id, status: users.status }).from(users).where(eq(users.email, email)).limit(1);
  if (!user || user.status !== "active") return; // same response either way
  const token = await issueToken(db, user.id, "reset_password", RESET_TTL);
  await audit({ userId: user.id, action: "user.password_reset_requested", entity: "user", entityId: user.id, ...ctxMeta(c) });
  void sendQuietly(mailer.send({
    to: email,
    subject: "Nirono: reset your password",
    text: `Reset your password (valid for 1 hour): ${env.APP_ORIGIN}/reset-password?token=${token}`,
  }));
}

export async function resetPassword(c: Context<AppEnv>, token: string, password: string) {
  const passwordHash = await hashPassword(password);
  await db.transaction(async (tx) => {
    const userId = await consumeToken(tx, token, "reset_password");
    await tx.update(users).set({ passwordHash, failedLoginCount: 0, lockedUntil: null, updatedAt: new Date() }).where(eq(users.id, userId));
    await revokeAllUserSessions(userId, tx); // a reset logs the account out everywhere
    await audit({ userId, action: "user.password_reset", entity: "user", entityId: userId, ...ctxMeta(c) }, tx);
  });
}

export async function verifyEmail(c: Context<AppEnv>, token: string) {
  await db.transaction(async (tx) => {
    const userId = await consumeToken(tx, token, "verify_email");
    await tx.update(users).set({ emailVerifiedAt: new Date(), updatedAt: new Date() }).where(eq(users.id, userId));
    await audit({ userId, action: "user.email_verified", entity: "user", entityId: userId, ...ctxMeta(c) }, tx);
  });
}
