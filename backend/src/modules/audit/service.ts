import type { DbLike } from "../../db/client.js";
import { db as defaultDb } from "../../db/client.js";
import { auditLogs } from "../../db/schema.js";
import { logger } from "../../lib/logger.js";

export type AuditEntry = {
  userId?: string | null;
  action: string; // e.g. "user.registered", "user.role_changed"
  entity: string; // e.g. "user"
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
};

/** Pass `tx` to make the audit row atomic with the change it describes. */
export async function audit(entry: AuditEntry, tx: DbLike = defaultDb) {
  try {
    await tx.insert(auditLogs).values({
      userId: entry.userId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata ?? {},
      ipAddress: entry.ipAddress ?? null,
      userAgent: entry.userAgent ?? null,
    });
  } catch (err) {
    // Inside a transaction a failed audit must abort the change; outside, it must not break the request.
    if (tx !== defaultDb) throw err;
    logger.error({ err, action: entry.action }, "failed to write audit log");
  }
}
