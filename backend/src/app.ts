import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { sql as rawSql } from "drizzle-orm";
import { env } from "./config/env.js";
import { db } from "./db/client.js";
import { logger } from "./lib/logger.js";
import { onError, onNotFound } from "./middleware/error-handler.js";
import { rateLimit } from "./middleware/rate-limit.js";
import { noStore, originCheck, requestSizeLimit } from "./middleware/security.js";
import { auditRoutes } from "./modules/audit/routes.js";
import { authRoutes } from "./modules/auth/routes.js";
import { adminRoleRoutes, adminUserRoutes } from "./modules/users/routes.js";
import type { AppEnv } from "./types.js";

export function createApp() {
  const app = new Hono<AppEnv>();

  app.use("*", requestId());
  app.use("*", secureHeaders());
  app.use("*", async (c, next) => {
    const start = Date.now();
    await next();
    // Path only (no query string: it can carry tokens). Never log headers or bodies.
    logger.info({ requestId: c.get("requestId"), method: c.req.method, path: c.req.path, status: c.res.status, ms: Date.now() - start, userId: c.get("auth")?.user.id }, "request");
  });

  app.get("/health", async (c) => {
    await db.execute(rawSql`select 1`);
    return c.json({ status: "ok" });
  });

  app.use("/api/*", cors({ origin: env.APP_ORIGIN, credentials: true, allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], allowHeaders: ["Content-Type"], maxAge: 600 }));
  app.use("/api/*", noStore);
  app.use("/api/*", rateLimit({ name: "global", max: 300, windowMs: 60_000 }));
  app.use("/api/*", requestSizeLimit);
  app.use("/api/*", originCheck);

  app.route("/api/auth", authRoutes);
  app.route("/api/admin/users", adminUserRoutes);
  app.route("/api/admin/roles", adminRoleRoutes);
  app.route("/api/admin/audit-logs", auditRoutes);

  app.onError(onError);
  app.notFound(onNotFound);
  return app;
}
