import { sql as dsql } from "drizzle-orm";
import { createApp } from "../src/app.js";
import { db } from "../src/db/client.js";
import { userRoles, users } from "../src/db/schema.js";
import { hashPassword } from "../src/lib/password.js";
import { ConsoleMailer, mailer } from "../src/lib/mailer.js";
import { resetRateLimits } from "../src/middleware/rate-limit.js";
import { roleIdsByKey, syncRbac } from "../src/modules/rbac/service.js";

export const ORIGIN = "http://localhost:3000";
export const PASSWORD = "correct-horse-battery";
export const app = createApp();
export const outbox = () => (mailer as ConsoleMailer).outbox;

/** Wipes all data between tests. audit_logs is append-only, so its trigger is disabled just for the wipe. */
export async function resetDb() {
  await db.execute(dsql`alter table audit_logs disable trigger user`);
  await db.execute(dsql`truncate table users, roles, permissions, projects, media, content_pages, audit_logs restart identity cascade`);
  await db.execute(dsql`alter table audit_logs enable trigger user`);
  await syncRbac(db);
  outbox().length = 0;
  resetRateLimits();
}

type ReqOpts = { json?: unknown; cookie?: string; origin?: string | null; headers?: Record<string, string>; body?: string };

export async function api(method: string, path: string, o: ReqOpts = {}) {
  const headers: Record<string, string> = { ...(o.headers ?? {}) };
  if (o.origin !== null) headers["Origin"] = o.origin ?? ORIGIN;
  if (o.cookie) headers["Cookie"] = o.cookie;
  let body = o.body;
  if (o.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(o.json);
  }
  const res = await app.request(path, { method, headers, ...(body !== undefined ? { body } : {}) });
  const text = await res.text();
  let json: any = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* non-JSON */ }
  return { res, status: res.status, json, text };
}

export function sessionCookie(res: Response): string | null {
  const raw = res.headers.getSetCookie().find((c) => /nirono_session=/.test(c));
  if (!raw) return null;
  const pair = raw.split(";")[0]!;
  return pair.endsWith("=") ? null : pair; // an expired/cleared cookie has an empty value
}

export async function createUser(opts: { email: string; roles?: string[]; password?: string; status?: "active" | "suspended" | "disabled" }) {
  const [u] = await db
    .insert(users)
    .values({
      firstName: "Test", lastName: "User", email: opts.email,
      passwordHash: await hashPassword(opts.password ?? PASSWORD), status: opts.status ?? "active",
    })
    .returning();
  const found = await roleIdsByKey(db, opts.roles ?? ["investor"]);
  await db.insert(userRoles).values(found.map((r) => ({ userId: u!.id, roleId: r.id })));
  return u!;
}

export async function loginAs(email: string, password = PASSWORD) {
  const r = await api("POST", "/api/auth/login", { json: { email, password } });
  const cookie = sessionCookie(r.res);
  if (!cookie) throw new Error(`login failed for ${email}: ${r.status} ${r.text}`);
  return cookie;
}

export const tokenFromMail = (index = -1) => {
  const m = outbox().at(index)?.text.match(/token=([\w-]+)/);
  if (!m) throw new Error("no token in last mail");
  return m[1]!;
};
