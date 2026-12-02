import { z } from "zod";
import { SELF_REGISTERABLE_ROLES } from "../rbac/permissions.js";

export const emailSchema = z.string().trim().toLowerCase().max(254).email();
export const passwordSchema = z.string().min(10, "Password must be at least 10 characters").max(128);
const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number"));
const nameSchema = z.string().trim().min(1).max(60);

/**
 * strictObject: unknown keys are REJECTED, so a client can never smuggle in
 * `roles`, `status`, `emailVerifiedAt`, etc. (mass-assignment protection).
 * `accountType` is the only role-ish input and is whitelisted (never `admin`).
 */
export const registerSchema = z.strictObject({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  phone: phoneSchema.optional(),
  password: passwordSchema,
  accountType: z.enum(SELF_REGISTERABLE_ROLES),
});

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.strictObject({ email: emailSchema });
export const resetPasswordSchema = z.strictObject({ token: z.string().min(20).max(200), password: passwordSchema });
export const verifyEmailSchema = z.strictObject({ token: z.string().min(20).max(200) });
