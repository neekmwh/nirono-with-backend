import { and, eq, gt, isNull } from "drizzle-orm";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { db, type DbLike } from "../../db/client.js";
import { sessions, users } from "../../db/schema.js";
import { env, isProd } from "../../config/env.js";
import { clientIp, userAgent } from "../../lib/http.js";
import { generateToken, hashToken } from "../../lib/tokens.js";
import type { AppEnv, AuthContext } from "../../types.js";
import { getUserAccess } from "../rbac/service.js";

export const IDLE_MS = 7 * 24 * 3600_000;
export const ABSOLUTE_MS = 30 * 24 * 3600_000;
const TOUCH_AFTER_MS = 60_000;

// "__Host-" prefix forbids a Domain attribute, so only use it when no shared cookie domain is configured.
export const SESSION_COOKIE = isProd && !env.COOKIE_DOMAIN ? "__Host-nirono_session" : "nirono_session";

const cookieBase = () => ({
  httpOnly: true,
  secure: isProd,
  sameSite: "Lax" as const,
  path: "/",
  ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
});

export async function createSession(c: Context<AppEnv>, userId: string, tx: DbLike = db) {
  const token = generateToken();
  const now = Date.now();
  await tx.insert(sessions).values({
    userId,
    tokenHash: hashToken(token),
    ipAddress: clientIp(c),
    userAgent: userAgent(c),
    expiresAt: new Date(now + IDLE_MS),
    absoluteExpiresAt: new Date(now + ABSOLUTE_MS),
  });
  setCookie(c, SESSION_COOKIE, token, { ...cookieBase(), maxAge: Math.floor(ABSOLUTE_MS / 1000) });
}

export function clearSessionCookie(c: Context<AppEnv>) {
  deleteCookie(c, SESSION_COOKIE, cookieBase());
}

export const hasSessionCookie = (c: Context) => Boolean(getCookie(c, SESSION_COOKIE));

export async function resolveSession(c: Context<AppEnv>): Promise<AuthContext | null> {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return null;
  const now = new Date();
  const [row] = await db
    .select({ s: sessions, u: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.tokenHash, hashToken(token)),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, now),
        gt(sessions.absoluteExpiresAt, now),
        eq(users.status, "active"),
      ),
    )
    .limit(1);
  if (!row) return null;

  if (now.getTime() - row.s.lastSeenAt.getTime() > TOUCH_AFTER_MS) {
    const idle = Math.min(now.getTime() + IDLE_MS, row.s.absoluteExpiresAt.getTime());
    await db.update(sessions).set({ lastSeenAt: now, expiresAt: new Date(idle) }).where(eq(sessions.id, row.s.id));
  }
  const access = await getUserAccess(db, row.u.id);
  const { id, firstName, lastName, email, phone, status, emailVerifiedAt, phoneVerifiedAt, lastLoginAt, createdAt } = row.u;
  return {
    sessionId: row.s.id,
    user: { id, firstName, lastName, email, phone, status, emailVerifiedAt, phoneVerifiedAt, lastLoginAt, createdAt },
    roles: access.roles,
    permissions: access.permissions,
  };
}

export async function revokeSession(sessionId: string, tx: DbLike = db) {
  await tx.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));
}

export async function revokeAllUserSessions(userId: string, tx: DbLike = db) {
  await tx.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
}
