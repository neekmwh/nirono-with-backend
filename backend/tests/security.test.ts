import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "../src/db/client.js";
import { ROLE_PERMISSIONS, SELF_REGISTERABLE_ROLES } from "../src/modules/rbac/permissions.js";
import { api, resetDb } from "./helpers.js";

beforeEach(resetDb);

describe("error handling & hardening", () => {
  it("uses one standard error envelope with a request id", async () => {
    const r = await api("POST", "/api/auth/login", { json: { email: "nope" } });
    expect(r.status).toBe(422);
    expect(r.json.error).toMatchObject({ code: "VALIDATION_ERROR" });
    expect(r.json.error.requestId).toBeTruthy();
    expect(Array.isArray(r.json.error.details)).toBe(true);
  });

  it("rejects malformed JSON with 400", async () => {
    const r = await api("POST", "/api/auth/login", { body: "{not json", headers: { "Content-Type": "application/json" } });
    expect(r.status).toBe(400);
    expect(r.json.error.code).toBe("BAD_REQUEST");
  });

  it("enforces the request size limit", async () => {
    const big = JSON.stringify({ email: "a@example.com", password: "x".repeat(2 * 1024 * 1024) });
    const r = await api("POST", "/api/auth/login", { body: big, headers: { "Content-Type": "application/json" } });
    expect(r.status).toBe(413);
  });

  it("returns a standard 404 for unknown routes", async () => {
    const r = await api("GET", "/api/does-not-exist");
    expect(r.status).toBe(404);
    expect(r.json.error.code).toBe("NOT_FOUND");
  });

  it("never leaks internal error details on 500", async () => {
    const spy = vi.spyOn(db, "execute").mockRejectedValueOnce(new Error("connection to db.internal:5432 failed, password=hunter2"));
    const r = await api("GET", "/health");
    spy.mockRestore();
    expect(r.status).toBe(500);
    expect(r.json.error.code).toBe("INTERNAL_ERROR");
    expect(r.text).not.toMatch(/hunter2|db\.internal|stack|at .*\.ts/i);
  });

  it("sets security headers and disables caching on API responses", async () => {
    const r = await api("GET", "/api/auth/me");
    expect(r.res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(r.res.headers.get("cache-control")).toBe("no-store");
  });

  it("only allows the configured frontend origin via CORS", async () => {
    const ok = await api("OPTIONS", "/api/auth/login", { origin: "http://localhost:3000", headers: { "Access-Control-Request-Method": "POST" } });
    expect(ok.res.headers.get("access-control-allow-origin")).toBe("http://localhost:3000");
    expect(ok.res.headers.get("access-control-allow-credentials")).toBe("true");
    const bad = await api("OPTIONS", "/api/auth/login", { origin: "https://evil.example", headers: { "Access-Control-Request-Method": "POST" } });
    expect(bad.res.headers.get("access-control-allow-origin")).not.toBe("https://evil.example");
  });
});

describe("rbac definitions", () => {
  it("admin is never self-registerable", () => {
    expect(SELF_REGISTERABLE_ROLES).not.toContain("admin" as never);
  });
  it("only admin holds back-office permissions in phase 1", () => {
    for (const [role, perms] of Object.entries(ROLE_PERMISSIONS)) if (role !== "admin") expect(perms).toHaveLength(0);
    expect(ROLE_PERMISSIONS.admin).toEqual(expect.arrayContaining(["users.write", "roles.manage", "audit.read"]));
  });
});
