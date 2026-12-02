import { and, eq, inArray, notInArray } from "drizzle-orm";
import type { DbLike } from "../../db/client.js";
import { permissions, rolePermissions, roles, userRoles } from "../../db/schema.js";
import { PERMISSIONS, ROLES, ROLE_PERMISSIONS, type PermissionKey, type RoleKey } from "./permissions.js";

/** Idempotent: makes roles/permissions/role_permissions in the DB match permissions.ts. */
export async function syncRbac(db: DbLike) {
  const roleRows = Object.entries(ROLES).map(([key, label]) => ({ key, label }));
  for (const r of roleRows) {
    await db.insert(roles).values(r).onConflictDoUpdate({ target: roles.key, set: { label: r.label } });
  }
  const permRows = Object.entries(PERMISSIONS).map(([key, description]) => ({ key, description }));
  for (const p of permRows) {
    await db.insert(permissions).values(p).onConflictDoUpdate({ target: permissions.key, set: { description: p.description } });
  }
  const allRoles = await db.select().from(roles);
  const allPerms = await db.select().from(permissions);
  const roleId = new Map(allRoles.map((r) => [r.key, r.id]));
  const permId = new Map(allPerms.map((p) => [p.key, p.id]));

  for (const [roleKey, perms] of Object.entries(ROLE_PERMISSIONS) as [RoleKey, readonly PermissionKey[]][]) {
    const rid = roleId.get(roleKey)!;
    const wanted = perms.map((p) => permId.get(p)!);
    if (wanted.length) {
      await db.insert(rolePermissions).values(wanted.map((permissionId) => ({ roleId: rid, permissionId }))).onConflictDoNothing();
      await db.delete(rolePermissions).where(and(eq(rolePermissions.roleId, rid), notInArray(rolePermissions.permissionId, wanted)));
    } else {
      await db.delete(rolePermissions).where(eq(rolePermissions.roleId, rid));
    }
  }
}

export async function getUserAccess(db: DbLike, userId: string) {
  const roleRows = await db
    .select({ id: roles.id, key: roles.key })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, userId));
  if (!roleRows.length) return { roles: [] as string[], permissions: [] as string[] };
  const permRows = await db
    .selectDistinct({ key: permissions.key })
    .from(rolePermissions)
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(inArray(rolePermissions.roleId, roleRows.map((r) => r.id)));
  return { roles: roleRows.map((r) => r.key).sort(), permissions: permRows.map((p) => p.key).sort() };
}

export async function roleIdsByKey(db: DbLike, keys: string[]) {
  if (!keys.length) return [];
  return db.select({ id: roles.id, key: roles.key }).from(roles).where(inArray(roles.key, keys));
}
