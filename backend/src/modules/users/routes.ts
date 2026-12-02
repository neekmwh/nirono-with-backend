import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../../db/client.js";
import { auditLogs, roles, userRoles, users } from "../../db/schema.js";
import { conflict, forbidden, notFound } from "../../lib/errors.js";
import { clientIp, ok, parseJson, parseParam, parseQuery, userAgent } from "../../lib/http.js";
import { likeEscape, pageMeta, paginationQuery } from "../../lib/pagination.js";
import { loadSession, requirePermission } from "../../middleware/auth.js";
import type { AppEnv } from "../../types.js";
import { audit } from "../audit/service.js";
import { revokeAllUserSessions } from "../auth/session.js";
import { roleIdsByKey } from "../rbac/service.js";

const idSchema = z.string().uuid();
const SORTS = { createdAt: users.createdAt, lastLoginAt: users.lastLoginAt, email: users.email, lastName: users.lastName } as const;

const listQuery = paginationQuery.extend({
  status: z.enum(["active", "suspended", "disabled"]).optional(),
  role: z.string().trim().max(50).optional(),
  sort: z.enum(["createdAt", "lastLoginAt", "email", "lastName"]).default("createdAt"),
});

/** Admin-facing user shape. Explicit allow-list: no passwordHash, no lockout internals. */
const adminUserCols = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
  phone: users.phone,
  status: users.status,
  emailVerifiedAt: users.emailVerifiedAt,
  phoneVerifiedAt: users.phoneVerifiedAt,
  lastLoginAt: users.lastLoginAt,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

async function rolesFor(userIds: string[]) {
  if (!userIds.length) return new Map<string, string[]>();
  const rows = await db
    .select({ userId: userRoles.userId, key: roles.key })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(inArray(userRoles.userId, userIds));
  const m = new Map<string, string[]>();
  for (const r of rows) m.set(r.userId, [...(m.get(r.userId) ?? []), r.key].sort());
  return m;
}

const meta = (c: Parameters<typeof clientIp>[0]) => ({ ipAddress: clientIp(c), userAgent: userAgent(c) });

export const adminUserRoutes = new Hono<AppEnv>();
adminUserRoutes.use("*", loadSession);

adminUserRoutes.get("/", requirePermission("users.read"), async (c) => {
  const q = parseQuery(c, listQuery);
  const conds: SQL[] = [];
  if (q.status) conds.push(eq(users.status, q.status));
  if (q.search) {
    const like = `%${likeEscape(q.search)}%`;
    conds.push(or(ilike(users.email, like), ilike(users.firstName, like), ilike(users.lastName, like))!);
  }
  if (q.role) {
    conds.push(sql`exists (select 1 from ${userRoles} ur join ${roles} r on r.id = ur.role_id where ur.user_id = ${users.id} and r.key = ${q.role})`);
  }
  const where = conds.length ? and(...conds) : undefined;
  const sortCol = SORTS[q.sort];
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(users).where(where);
  const rows = await db
    .select(adminUserCols)
    .from(users)
    .where(where)
    .orderBy(q.order === "asc" ? asc(sortCol) : desc(sortCol), asc(users.id))
    .limit(q.limit)
    .offset((q.page - 1) * q.limit);
  const rm = await rolesFor(rows.map((r) => r.id));
  return ok(c, rows.map((r) => ({ ...r, roles: rm.get(r.id) ?? [] })), pageMeta(q.page, q.limit, total));
});

adminUserRoutes.get("/:id", requirePermission("users.read"), async (c) => {
  const id = parseParam(c, "id", idSchema);
  const [u] = await db.select(adminUserCols).from(users).where(eq(users.id, id)).limit(1);
  if (!u) throw notFound("User not found");
  return ok(c, { ...u, roles: (await rolesFor([id])).get(id) ?? [] });
});

adminUserRoutes.patch("/:id/status", requirePermission("users.write"), async (c) => {
  const actor = c.get("auth")!;
  const id = parseParam(c, "id", idSchema);
  const { status } = await parseJson(c, z.strictObject({ status: z.enum(["active", "suspended", "disabled"]) }));
  if (id === actor.user.id) throw forbidden("You cannot change your own status");

  await db.transaction(async (tx) => {
    const [target] = await tx.select({ status: users.status }).from(users).where(eq(users.id, id)).for("update");
    if (!target) throw notFound("User not found");
    await tx.update(users).set({ status, updatedAt: new Date() }).where(eq(users.id, id));
    if (status !== "active") await revokeAllUserSessions(id, tx); // takes effect immediately
    await audit({ userId: actor.user.id, action: "user.status_changed", entity: "user", entityId: id, metadata: { from: target.status, to: status }, ...meta(c) }, tx);
  });
  const [u] = await db.select(adminUserCols).from(users).where(eq(users.id, id)).limit(1);
  return ok(c, { ...u, roles: (await rolesFor([id])).get(id) ?? [] });
});

adminUserRoutes.put("/:id/roles", requirePermission("roles.manage"), async (c) => {
  const actor = c.get("auth")!;
  const id = parseParam(c, "id", idSchema);
  const { roles: wanted } = await parseJson(c, z.strictObject({ roles: z.array(z.string().trim().min(1).max(50)).min(1).max(20) }));
  const unique = [...new Set(wanted)];
  const found = await roleIdsByKey(db, unique);
  if (found.length !== unique.length) throw conflict("One or more roles do not exist");

  const result = await db.transaction(async (tx) => {
    const [target] = await tx.select({ id: users.id }).from(users).where(eq(users.id, id)).for("update");
    if (!target) throw notFound("User not found");
    const before = (await rolesFor([id])).get(id) ?? [];
    const losingAdmin = before.includes("admin") && !unique.includes("admin");
    if (losingAdmin) {
      if (id === actor.user.id) throw conflict("You cannot remove your own admin role");
      // Never leave the platform without an active admin.
      const [{ n } = { n: 0 }] = await tx
        .select({ n: count() })
        .from(userRoles)
        .innerJoin(roles, eq(roles.id, userRoles.roleId))
        .innerJoin(users, eq(users.id, userRoles.userId))
        .where(and(eq(roles.key, "admin"), eq(users.status, "active")));
      if (n <= 1) throw conflict("Cannot remove the last active admin");
    }
    await tx.delete(userRoles).where(eq(userRoles.userId, id));
    await tx.insert(userRoles).values(found.map((r) => ({ userId: id, roleId: r.id, assignedBy: actor.user.id })));
    await audit({ userId: actor.user.id, action: "user.roles_changed", entity: "user", entityId: id, metadata: { before, after: [...unique].sort() }, ...meta(c) }, tx);
    return [...unique].sort();
  });
  return ok(c, { id, roles: result });
});

adminUserRoutes.get("/:id/activity", requirePermission("users.read"), async (c) => {
  const id = parseParam(c, "id", idSchema);
  const q = parseQuery(c, paginationQuery);
  const where = eq(auditLogs.userId, id);
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(auditLogs).where(where);
  const rows = await db
    .select()
    .from(auditLogs)
    .where(where)
    .orderBy(q.order === "asc" ? asc(auditLogs.createdAt) : desc(auditLogs.createdAt))
    .limit(q.limit)
    .offset((q.page - 1) * q.limit);
  return ok(c, rows, pageMeta(q.page, q.limit, total));
});

export const adminRoleRoutes = new Hono<AppEnv>();
adminRoleRoutes.use("*", loadSession);
adminRoleRoutes.get("/", requirePermission("users.read"), async (c) => {
  const rows = await db.select({ key: roles.key, label: roles.label }).from(roles).orderBy(asc(roles.key));
  return ok(c, rows);
});
