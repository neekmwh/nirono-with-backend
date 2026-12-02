import { Hono } from "hono";
import { ok, parseJson, clientIp, userAgent } from "../../lib/http.js";
import { unauthenticated, rateLimited } from "../../lib/errors.js";
import { loadSession, requireAuth } from "../../middleware/auth.js";
import { rateLimit, take } from "../../middleware/rate-limit.js";
import type { AppEnv } from "../../types.js";
import { audit } from "../audit/service.js";
import { toUserDto } from "./dto.js";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema, verifyEmailSchema } from "./schemas.js";
import * as auth from "./service.js";
import { clearSessionCookie, revokeSession } from "./session.js";

const MIN = 60_000;
export const authRoutes = new Hono<AppEnv>();

authRoutes.post("/register", rateLimit({ name: "register", max: 10, windowMs: 15 * MIN }), async (c) => {
  const body = await parseJson(c, registerSchema);
  await auth.register(c, body);
  // Deliberately identical for new and already-registered emails.
  return ok(c, { message: "If the details are valid, your account has been created. Check your email to verify it, then sign in." }, undefined, 201);
});

authRoutes.post("/login", rateLimit({ name: "login-ip", max: 20, windowMs: MIN }), async (c) => {
  const body = await parseJson(c, loginSchema);
  // Per-account throttle on top of per-IP: slows distributed brute force against one email.
  if (!take(`login-email:${body.email}`, 10, 15 * MIN).allowed) throw rateLimited();
  const session = await auth.login(c, body.email, body.password);
  return ok(c, toUserDto(session));
});

authRoutes.post("/logout", loadSession, async (c) => {
  const a = c.get("auth");
  if (a) {
    await revokeSession(a.sessionId);
    await audit({ userId: a.user.id, action: "user.logged_out", entity: "user", entityId: a.user.id, ipAddress: clientIp(c), userAgent: userAgent(c) });
  }
  clearSessionCookie(c);
  return ok(c, { message: "Signed out" });
});

authRoutes.get("/me", loadSession, requireAuth, (c) => {
  const a = c.get("auth");
  if (!a) throw unauthenticated();
  return ok(c, toUserDto(a));
});

authRoutes.post("/forgot-password", rateLimit({ name: "forgot", max: 5, windowMs: 15 * MIN }), async (c) => {
  const { email } = await parseJson(c, forgotPasswordSchema);
  await auth.forgotPassword(c, email);
  return ok(c, { message: "If an account exists for that email, a reset link has been sent." });
});

authRoutes.post("/reset-password", rateLimit({ name: "reset", max: 10, windowMs: 15 * MIN }), async (c) => {
  const { token, password } = await parseJson(c, resetPasswordSchema);
  await auth.resetPassword(c, token, password);
  return ok(c, { message: "Password updated. Please sign in." });
});

authRoutes.post("/verify-email", rateLimit({ name: "verify", max: 20, windowMs: 15 * MIN }), async (c) => {
  const { token } = await parseJson(c, verifyEmailSchema);
  await auth.verifyEmail(c, token);
  return ok(c, { message: "Email verified" });
});
