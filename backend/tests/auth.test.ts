import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/db/client.js";
import { userRoles, roles, users } from "../src/db/schema.js";
import { api, createUser, loginAs, outbox, PASSWORD, resetDb, sessionCookie, tokenFromMail } from "./helpers.js";

const valid = { firstName: "Sara", lastName: "Mousavi", email: "sara@example.com", password: PASSWORD, accountType: "investor" };

beforeEach(resetDb);

describe("register", () => {
  it("creates a user with the chosen non-privileged role and does NOT log them in", async () => {
    const r = await api("POST", "/api/auth/register", { json: valid });
    expect(r.status).toBe(201);
    expect(sessionCookie(r.res)).toBeNull();
    const [u] = await db.select().from(users).where(eq(users.email, "sara@example.com"));
    expect(u).toBeTruthy();
    expect(u!.passwordHash).not.toContain(PASSWORD); // hashed, never plain text
    expect(u!.passwordHash.startsWith("$argon2id$")).toBe(true);
    const rr = await db.select({ key: roles.key }).from(userRoles).innerJoin(roles, eq(roles.id, userRoles.roleId)).where(eq(userRoles.userId, u!.id));
    expect(rr.map((x) => x.key)).toEqual(["investor"]);
    expect(outbox()).toHaveLength(1); // verification mail
  });

  it("cannot self-assign admin or smuggle in privileged fields", async () => {
    expect((await api("POST", "/api/auth/register", { json: { ...valid, accountType: "admin" } })).status).toBe(422);
    expect((await api("POST", "/api/auth/register", { json: { ...valid, roles: ["admin"] } })).status).toBe(422);
    expect((await api("POST", "/api/auth/register", { json: { ...valid, status: "active", emailVerifiedAt: "2020-01-01" } })).status).toBe(422);
    expect(await db.select().from(users)).toHaveLength(0);
  });

  it("validates input on the server", async () => {
    const weak = await api("POST", "/api/auth/register", { json: { ...valid, password: "short" } });
    expect(weak.status).toBe(422);
    expect(weak.json.error.code).toBe("VALIDATION_ERROR");
    expect((await api("POST", "/api/auth/register", { json: { ...valid, email: "not-an-email" } })).status).toBe(422);
  });

  it("does not reveal whether an email is already registered", async () => {
    const first = await api("POST", "/api/auth/register", { json: valid });
    const second = await api("POST", "/api/auth/register", { json: { ...valid, firstName: "Other" } });
    expect(second.status).toBe(first.status);
    expect(second.json).toEqual(first.json);
    expect(await db.select().from(users)).toHaveLength(1);
  });
});

describe("login / me / logout", () => {
  it("logs in, sets an HttpOnly cookie, and never returns passwordHash", async () => {
    await createUser({ email: "a@example.com" });
    const r = await api("POST", "/api/auth/login", { json: { email: "A@Example.com", password: PASSWORD } });
    expect(r.status).toBe(200);
    expect(r.res.headers.getSetCookie().join(";")).toMatch(/HttpOnly/i);
    expect(r.res.headers.getSetCookie().join(";")).toMatch(/SameSite=Lax/i);
    expect(r.text).not.toMatch(/passwordHash|argon2/i);
    const me = await api("GET", "/api/auth/me", { cookie: sessionCookie(r.res)! });
    expect(me.status).toBe(200);
    expect(me.json.data.email).toBe("a@example.com");
    expect(me.json.data.roles).toEqual(["investor"]);
    expect(me.text).not.toMatch(/passwordHash|argon2/i);
  });

  it("/me requires authentication", async () => {
    expect((await api("GET", "/api/auth/me")).status).toBe(401);
  });

  it("gives identical errors for wrong password and unknown email", async () => {
    await createUser({ email: "a@example.com" });
    const wrong = await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: "wrong-password-1" } });
    const unknown = await api("POST", "/api/auth/login", { json: { email: "nobody@example.com", password: "wrong-password-1" } });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.json.error.message).toBe(unknown.json.error.message);
    expect(wrong.json.error.code).toBe(unknown.json.error.code);
  });

  it("locks the account after repeated failures, even for the correct password", async () => {
    await createUser({ email: "a@example.com" });
    for (let i = 0; i < 5; i++) await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: "wrong-password-1" } });
    const r = await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: PASSWORD } });
    expect(r.status).toBe(401);
    expect(sessionCookie(r.res)).toBeNull();
  });

  it("rejects suspended accounts", async () => {
    await createUser({ email: "a@example.com", status: "suspended" });
    const r = await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: PASSWORD } });
    expect(r.status).toBe(403);
    expect(sessionCookie(r.res)).toBeNull();
  });

  it("logout revokes the session server-side", async () => {
    await createUser({ email: "a@example.com" });
    const cookie = await loginAs("a@example.com");
    expect((await api("POST", "/api/auth/logout", { cookie })).status).toBe(200);
    expect((await api("GET", "/api/auth/me", { cookie })).status).toBe(401); // old cookie is dead
  });

  it("throttles login attempts per IP", async () => {
    let last = 0;
    for (let i = 0; i < 25; i++) last = (await api("POST", "/api/auth/login", { json: { email: `x${i}@example.com`, password: "wrong-password-1" } })).status;
    expect(last).toBe(429);
  });
});

describe("password reset & email verification", () => {
  it("forgot-password answers identically for unknown emails and sends nothing", async () => {
    const r = await api("POST", "/api/auth/forgot-password", { json: { email: "ghost@example.com" } });
    expect(r.status).toBe(200);
    expect(outbox()).toHaveLength(0);
  });

  it("reset works once, revokes all sessions, and the token cannot be reused", async () => {
    await createUser({ email: "a@example.com" });
    const oldCookie = await loginAs("a@example.com");
    await api("POST", "/api/auth/forgot-password", { json: { email: "a@example.com" } });
    const token = tokenFromMail();

    const reset = await api("POST", "/api/auth/reset-password", { json: { token, password: "a-brand-new-password" } });
    expect(reset.status).toBe(200);
    expect((await api("GET", "/api/auth/me", { cookie: oldCookie })).status).toBe(401);
    expect((await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: PASSWORD } })).status).toBe(401);
    expect((await api("POST", "/api/auth/login", { json: { email: "a@example.com", password: "a-brand-new-password" } })).status).toBe(200);
    expect((await api("POST", "/api/auth/reset-password", { json: { token, password: "another-password-123" } })).status).toBe(400);
  });

  it("rejects garbage reset tokens", async () => {
    const r = await api("POST", "/api/auth/reset-password", { json: { token: "x".repeat(43), password: "a-brand-new-password" } });
    expect(r.status).toBe(400);
  });

  it("verifies email with a valid one-time token", async () => {
    await api("POST", "/api/auth/register", { json: valid });
    const token = tokenFromMail();
    expect((await api("POST", "/api/auth/verify-email", { json: { token } })).status).toBe(200);
    const cookie = await loginAs("sara@example.com");
    expect((await api("GET", "/api/auth/me", { cookie })).json.data.emailVerified).toBe(true);
    expect((await api("POST", "/api/auth/verify-email", { json: { token } })).status).toBe(400); // single use
  });
});

describe("CSRF / origin protection", () => {
  it("blocks state-changing requests from a foreign origin", async () => {
    await createUser({ email: "a@example.com" });
    const cookie = await loginAs("a@example.com");
    const r = await api("POST", "/api/auth/logout", { cookie, origin: "https://evil.example" });
    expect(r.status).toBe(403);
    expect((await api("GET", "/api/auth/me", { cookie })).status).toBe(200); // session untouched
  });

  it("blocks cookie-authenticated writes that carry no Origin header", async () => {
    await createUser({ email: "a@example.com" });
    const cookie = await loginAs("a@example.com");
    expect((await api("POST", "/api/auth/logout", { cookie, origin: null })).status).toBe(403);
  });
});
