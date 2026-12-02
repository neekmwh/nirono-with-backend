import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { sql as dsql } from "drizzle-orm";
import { db } from "../src/db/client.js";
import { auditLogs, users } from "../src/db/schema.js";
import { api, createUser, loginAs, resetDb } from "./helpers.js";

beforeEach(resetDb);

async function setup() {
  const admin = await createUser({ email: "admin@example.com", roles: ["admin"] });
  const investor = await createUser({ email: "inv@example.com", roles: ["investor"] });
  return { admin, investor, adminCookie: await loginAs("admin@example.com"), invCookie: await loginAs("inv@example.com") };
}

describe("admin access control (server-side)", () => {
  it("401 for anonymous, 403 for non-admin, 200 for admin", async () => {
    const { adminCookie, invCookie } = await setup();
    expect((await api("GET", "/api/admin/users")).status).toBe(401);
    expect((await api("GET", "/api/admin/users", { cookie: invCookie })).status).toBe(403);
    expect((await api("GET", "/api/admin/users", { cookie: adminCookie })).status).toBe(200);
    expect((await api("GET", "/api/admin/audit-logs", { cookie: invCookie })).status).toBe(403);
    expect((await api("GET", "/api/admin/roles", { cookie: invCookie })).status).toBe(403);
  });

  it("a user cannot grant themselves a role", async () => {
    const { investor, invCookie } = await setup();
    const r = await api("PUT", `/api/admin/users/${investor.id}/roles`, { cookie: invCookie, json: { roles: ["admin"] } });
    expect(r.status).toBe(403);
    const me = await api("GET", "/api/auth/me", { cookie: invCookie });
    expect(me.json.data.roles).toEqual(["investor"]);
  });

  it("admin can change roles; the change is audited with before/after", async () => {
    const { admin, investor, adminCookie } = await setup();
    const r = await api("PUT", `/api/admin/users/${investor.id}/roles`, { cookie: adminCookie, json: { roles: ["investor", "contractor"] } });
    expect(r.status).toBe(200);
    expect(r.json.data.roles).toEqual(["contractor", "investor"]);
    const [log] = await db.select().from(auditLogs).where(eq(auditLogs.action, "user.roles_changed"));
    expect(log!.userId).toBe(admin.id);
    expect(log!.entityId).toBe(investor.id);
    expect(log!.metadata).toMatchObject({ before: ["investor"], after: ["contractor", "investor"] });
  });

  it("rejects unknown roles and an admin removing their own admin role", async () => {
    const { admin, investor, adminCookie } = await setup();
    expect((await api("PUT", `/api/admin/users/${investor.id}/roles`, { cookie: adminCookie, json: { roles: ["superuser"] } })).status).toBe(409);
    expect((await api("PUT", `/api/admin/users/${admin.id}/roles`, { cookie: adminCookie, json: { roles: ["investor"] } })).status).toBe(409);
  });

  it("suspending a user kills their live session immediately; admins cannot suspend themselves", async () => {
    const { admin, investor, adminCookie, invCookie } = await setup();
    expect((await api("GET", "/api/auth/me", { cookie: invCookie })).status).toBe(200);
    const r = await api("PATCH", `/api/admin/users/${investor.id}/status`, { cookie: adminCookie, json: { status: "suspended" } });
    expect(r.status).toBe(200);
    expect((await api("GET", "/api/auth/me", { cookie: invCookie })).status).toBe(401);
    expect((await api("PATCH", `/api/admin/users/${admin.id}/status`, { cookie: adminCookie, json: { status: "disabled" } })).status).toBe(403);
  });
});

describe("admin user listing", () => {
  it("paginates, searches and filters; never exposes secrets", async () => {
    const { adminCookie } = await setup();
    for (let i = 0; i < 25; i++) await createUser({ email: `bulk${i}@example.com`, roles: [i % 2 ? "supplier" : "land_owner"] });
    await createUser({ email: "ali.special@example.com", roles: ["contractor"], status: "suspended" });

    const page1 = await api("GET", "/api/admin/users?page=1&limit=10&sort=email&order=asc", { cookie: adminCookie });
    expect(page1.json.data).toHaveLength(10);
    expect(page1.json.meta).toMatchObject({ page: 1, limit: 10, total: 28, totalPages: 3 });
    expect(page1.text).not.toMatch(/passwordHash|password_hash|argon2|failedLoginCount|lockedUntil/);

    const search = await api("GET", "/api/admin/users?search=ali.special", { cookie: adminCookie });
    expect(search.json.data.map((u: any) => u.email)).toEqual(["ali.special@example.com"]);
    expect((await api("GET", "/api/admin/users?status=suspended", { cookie: adminCookie })).json.meta.total).toBe(1);
    expect((await api("GET", "/api/admin/users?role=supplier", { cookie: adminCookie })).json.meta.total).toBe(12);
  });

  it("treats LIKE wildcards in search literally", async () => {
    const { adminCookie } = await setup();
    const r = await api("GET", "/api/admin/users?search=%25", { cookie: adminCookie }); // "%"
    expect(r.json.meta.total).toBe(0);
  });

  it("validates query parameters", async () => {
    const { adminCookie } = await setup();
    expect((await api("GET", "/api/admin/users?limit=1000", { cookie: adminCookie })).status).toBe(422);
    expect((await api("GET", "/api/admin/users?sort=passwordHash", { cookie: adminCookie })).status).toBe(422);
    expect((await api("GET", "/api/admin/users/not-a-uuid", { cookie: adminCookie })).status).toBe(422);
  });

  it("returns a user's activity trail", async () => {
    const { investor, adminCookie } = await setup();
    const r = await api("GET", `/api/admin/users/${investor.id}/activity`, { cookie: adminCookie });
    expect(r.status).toBe(200);
    expect(r.json.data.map((l: any) => l.action)).toContain("user.logged_in");
  });
});

describe("audit log integrity", () => {
  it("is read-only over the API", async () => {
    const { adminCookie } = await setup();
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const r = await api(method, "/api/admin/audit-logs", { cookie: adminCookie, json: {} });
      expect([404, 405]).toContain(r.status);
    }
    expect((await api("DELETE", "/api/admin/audit-logs/anything", { cookie: adminCookie })).status).toBe(404);
  });

  it("cannot be updated, deleted or truncated even with direct SQL", async () => {
    await setup();
    await expect(db.execute(dsql`update audit_logs set action = 'tampered'`)).rejects.toThrow();
    await expect(db.execute(dsql`delete from audit_logs`)).rejects.toThrow();
    await expect(db.execute(dsql`truncate audit_logs`)).rejects.toThrow();
    expect((await db.select().from(auditLogs)).length).toBeGreaterThan(0);
  });

  it("records registration, login and status changes", async () => {
    const { investor, adminCookie } = await setup();
    await api("PATCH", `/api/admin/users/${investor.id}/status`, { cookie: adminCookie, json: { status: "disabled" } });
    const r = await api("GET", "/api/admin/audit-logs?limit=100", { cookie: adminCookie });
    const actions = r.json.data.map((l: any) => l.action);
    expect(actions).toEqual(expect.arrayContaining(["user.logged_in", "user.status_changed"]));
    expect((await api("GET", "/api/admin/audit-logs?action=user.status_changed", { cookie: adminCookie })).json.meta.total).toBe(1);
  });
});

describe("db invariants", () => {
  it("stores emails lower-case and unique", async () => {
    await createUser({ email: "dup@example.com" });
    await expect(createUser({ email: "dup@example.com" })).rejects.toThrow();
    expect((await db.select().from(users)).every((u) => u.email === u.email.toLowerCase())).toBe(true);
  });
});
