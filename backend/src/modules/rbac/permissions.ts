/** Single source of truth for roles & permissions. Seed/`syncRbac` makes the DB match this file. */

export const PERMISSIONS = {
  "users.read": "View users and their activity",
  "users.write": "Activate/suspend users",
  "roles.manage": "Assign and revoke roles",
  "projects.read": "View all projects, including drafts",
  "projects.write": "Create, edit and archive projects",
  "projects.publish": "Publish and unpublish projects",
  "content.read": "View CMS pages and versions",
  "content.write": "Edit CMS pages and sections",
  "content.publish": "Publish CMS pages and restore versions",
  "media.read": "View media library",
  "media.write": "Upload, replace and delete media",
  "audit.read": "View audit logs",
} as const;
export type PermissionKey = keyof typeof PERMISSIONS;

export const ROLES = {
  admin: "مدیر سیستم",
  investor: "سرمایه‌گذار",
  land_owner: "مالک زمین",
  roof_owner: "مالک سقف / سوله",
  supplier: "تأمین‌کننده",
  contractor: "پیمانکار",
  consultant: "مشاور / متخصص",
  industry: "صنعت",
  public: "نهاد عمومی",
} as const;
export type RoleKey = keyof typeof ROLES;

/** Roles a person may pick for themselves at registration. `admin` is never self-assignable. */
export const SELF_REGISTERABLE_ROLES = [
  "investor", "land_owner", "roof_owner", "supplier", "contractor", "consultant", "industry", "public",
] as const satisfies readonly RoleKey[];

export const ROLE_PERMISSIONS: Record<RoleKey, readonly PermissionKey[]> = {
  admin: Object.keys(PERMISSIONS) as PermissionKey[],
  // Non-admin roles have no back-office permissions in Phase 1.
  // Future modules add their own (e.g. "investments.create") here, never in the frontend.
  investor: [], land_owner: [], roof_owner: [], supplier: [], contractor: [], consultant: [], industry: [], public: [],
};
