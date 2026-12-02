import type { MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";
import { env } from "../config/env.js";
import { AppError, forbidden } from "../lib/errors.js";
import { hasSessionCookie } from "../modules/auth/session.js";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF defence for cookie auth (together with SameSite=Lax):
 * state-changing requests must come from our frontend origin. A request carrying a
 * session cookie but no Origin header is rejected (browsers always send Origin on cross-site POSTs).
 */
export const originCheck: MiddlewareHandler = async (c, next) => {
  if (SAFE.has(c.req.method)) return next();
  const origin = c.req.header("origin");
  if (origin) {
    if (origin !== env.APP_ORIGIN) throw forbidden("Cross-origin request blocked");
  } else if (hasSessionCookie(c)) {
    throw forbidden("Missing Origin header");
  }
  await next();
};

export const noStore: MiddlewareHandler = async (c, next) => {
  await next();
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
};

const jsonLimit = bodyLimit({
  maxSize: 1024 * 1024, // 1 MB for JSON APIs
  onError: () => {
    throw new AppError(413, "PAYLOAD_TOO_LARGE", "Request body is too large");
  },
});

/** Global 1 MB cap. The media upload route (phase 3) is exempt and applies its own, larger limit. */
export const requestSizeLimit: MiddlewareHandler = (c, next) =>
  c.req.path.startsWith("/api/admin/media") ? next() : jsonLimit(c, next);
