import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import type { AppEnv } from "../types.js";

const body = (code: string, message: string, requestId: string, details?: unknown) => ({
  error: { code, message, ...(details !== undefined ? { details } : {}), requestId },
});

export const onError: ErrorHandler<AppEnv> = (err, c) => {
  const requestId = c.get("requestId") ?? "unknown";

  if (err instanceof AppError) {
    if (err.status >= 500) logger.error({ err, requestId }, "app error");
    return c.json(body(err.code, err.message, requestId, err.details), err.status);
  }
  if (err instanceof HTTPException && err.status < 500) {
    const code = err.status === 401 ? "UNAUTHENTICATED" : err.status === 403 ? "FORBIDDEN" : err.status === 404 ? "NOT_FOUND" : "BAD_REQUEST";
    return c.json(body(code, err.message || "Request error", requestId), err.status);
  }
  // Unknown error: log everything server-side, reveal nothing to the client (no message, no stack).
  logger.error({ err, requestId, path: c.req.path, method: c.req.method }, "unhandled error");
  return c.json(body("INTERNAL_ERROR", "Something went wrong", requestId), 500);
};

export const onNotFound: NotFoundHandler<AppEnv> = (c) =>
  c.json(body("NOT_FOUND", "Route not found", c.get("requestId") ?? "unknown"), 404);
