import type { AuthContext } from "../../types.js";

/**
 * Explicit allow-list serializer. Never spread a DB row into a response:
 * that is how `passwordHash` leaks.
 */
export function toUserDto(a: AuthContext) {
  const u = a.user;
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    name: `${u.firstName} ${u.lastName}`.trim(),
    email: u.email,
    phone: u.phone,
    status: u.status,
    emailVerified: u.emailVerifiedAt !== null,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
    roles: a.roles,
    permissions: a.permissions,
  };
}
