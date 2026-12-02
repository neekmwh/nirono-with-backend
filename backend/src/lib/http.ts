import type { Context } from "hono";
import { getConnInfo } from "@hono/node-server/conninfo";
import type { z } from "zod";
import { env } from "../config/env.js";
import { badRequest, validation } from "./errors.js";

export function clientIp(c: Context): string {
  if (env.TRUST_PROXY) {
    const xff = c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
    if (xff) return xff;
  }
  try {
    return getConnInfo(c).remote.address ?? "unknown";
  } catch {
    return "unknown";
  }
}

export const userAgent = (c: Context) => c.req.header("user-agent")?.slice(0, 300) ?? null;

export function ok<T>(c: Context, data: T, meta?: Record<string, unknown>, status: 200 | 201 = 200) {
  return c.json(meta ? { data, meta } : { data }, status);
}

export async function parseJson<S extends z.ZodType>(c: Context, schema: S): Promise<z.output<S>> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw badRequest("Request body must be valid JSON");
  }
  const r = schema.safeParse(raw);
  if (!r.success) throw validation(r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  return r.data;
}

export function parseQuery<S extends z.ZodType>(c: Context, schema: S): z.output<S> {
  const r = schema.safeParse(c.req.query());
  if (!r.success) throw validation(r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  return r.data;
}

export function parseParam<S extends z.ZodType>(c: Context, name: string, schema: S): z.output<S> {
  const r = schema.safeParse(c.req.param(name));
  if (!r.success) throw validation([{ path: name, message: "Invalid value" }]);
  return r.data;
}
