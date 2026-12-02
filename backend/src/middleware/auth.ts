import type { MiddlewareHandler } from "hono";
import { forbidden, unauthenticated } from "../lib/errors.js";
import { resolveSession } from "../modules/auth/session.js";
import type { PermissionKey } from "../modules/rbac/permissions.js";
import type { AppEnv } from "../types.js";

/** Attaches `auth` (or null) to the context. Never rejects by itself. */
export const loadSession: MiddlewareHandler<AppEnv> = async (c, next) => {
  c.set("auth", await resolveSession(c));
  await next();
};

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.get("auth")) throw unauthenticated();
  await next();
};

/** Server-side authorization. Requires ALL listed permissions. */
export const requirePermission = (...needed: PermissionKey[]): MiddlewareHandler<AppEnv> => async (c, next) => {
  const auth = c.get("auth");
  if (!auth) throw unauthenticated();
  const have = new Set(auth.permissions);
  if (!needed.every((p) => have.has(p))) throw forbidden();
  await next();
};
