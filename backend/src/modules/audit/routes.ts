import { and, asc, count, desc, eq, type SQL } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { db } from "../../db/client.js";
import { auditLogs } from "../../db/schema.js";
import { ok, parseQuery } from "../../lib/http.js";
import { pageMeta, paginationQuery } from "../../lib/pagination.js";
import { loadSession, requirePermission } from "../../middleware/auth.js";
import type { AppEnv } from "../../types.js";

const listQuery = paginationQuery.extend({
  action: z.string().trim().max(100).optional(),
  entity: z.string().trim().max(50).optional(),
  userId: z.string().uuid().optional(),
});

/** Read-only by design: there is intentionally no create/update/delete endpoint for audit logs. */
export const auditRoutes = new Hono<AppEnv>();
auditRoutes.use("*", loadSession);

auditRoutes.get("/", requirePermission("audit.read"), async (c) => {
  const q = parseQuery(c, listQuery);
  const conds: SQL[] = [];
  if (q.action) conds.push(eq(auditLogs.action, q.action));
  if (q.entity) conds.push(eq(auditLogs.entity, q.entity));
  if (q.userId) conds.push(eq(auditLogs.userId, q.userId));
  const where = conds.length ? and(...conds) : undefined;
  const [{ total } = { total: 0 }] = await db.select({ total: count() }).from(auditLogs).where(where);
  const rows = await db
    .select()
    .from(auditLogs)
    .where(where)
    .orderBy(q.order === "asc" ? asc(auditLogs.createdAt) : desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(q.limit)
    .offset((q.page - 1) * q.limit);
  return ok(c, rows, pageMeta(q.page, q.limit, total));
});
