import type { Context, MiddlewareHandler } from "hono";
import { clientIp } from "../lib/http.js";
import { rateLimited } from "../lib/errors.js";

/**
 * Fixed-window, in-process limiter. Good for a single instance.
 * For multiple instances swap `take` to a shared store (Redis/Postgres) — callers don't change.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function take(key: string, max: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  h.count += 1;
  return { allowed: h.count <= max, retryAfterSec: Math.ceil((h.resetAt - now) / 1000) };
}

export const resetRateLimits = () => hits.clear();

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
}, 60_000).unref();

export function rateLimit(opts: { name: string; max: number; windowMs: number; key?: (c: Context) => string }): MiddlewareHandler {
  return async (c, next) => {
    const id = opts.key ? opts.key(c) : clientIp(c);
    const r = take(`${opts.name}:${id}`, opts.max, opts.windowMs);
    if (!r.allowed) {
      c.header("Retry-After", String(r.retryAfterSec));
      throw rateLimited();
    }
    await next();
  };
}
