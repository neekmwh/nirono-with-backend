import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();
const updatedAt = () => ts("updated_at").notNull().defaultNow();

// ---------- Enums ----------
export const userStatus = pgEnum("user_status", ["active", "suspended", "disabled"]);
export const authTokenPurpose = pgEnum("auth_token_purpose", ["verify_email", "reset_password"]);
export const publicationStatus = pgEnum("publication_status", ["draft", "review", "published", "archived"]);
export const lifecycleStatus = pgEnum("lifecycle_status", ["funding", "construction", "operating", "completed"]);
export const contentStatus = pgEnum("content_status", ["draft", "published", "archived"]);
export const projectMediaRole = pgEnum("project_media_role", ["cover", "gallery", "document"]);

// ---------- Identity & access ----------
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    // Always stored lower-cased + trimmed by the application.
    email: text("email").notNull(),
    phone: text("phone"),
    passwordHash: text("password_hash").notNull(),
    status: userStatus("status").notNull().default("active"),
    emailVerifiedAt: ts("email_verified_at"),
    phoneVerifiedAt: ts("phone_verified_at"),
    lastLoginAt: ts("last_login_at"),
    failedLoginCount: integer("failed_login_count").notNull().default(0),
    lockedUntil: ts("locked_until"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("users_email_uq").on(t.email),
    uniqueIndex("users_phone_uq").on(t.phone).where(sql`${t.phone} is not null`),
    index("users_status_idx").on(t.status),
    index("users_created_at_idx").on(t.createdAt),
  ],
);

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  label: text("label").notNull(),
  isSystem: boolean("is_system").notNull().default(true),
  createdAt: createdAt(),
});

export const permissions = pgTable("permissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  description: text("description").notNull().default(""),
});

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "restrict" }),
    assignedBy: uuid("assigned_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roleId] }), index("user_roles_role_idx").on(t.roleId)],
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id").notNull().references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id").notNull().references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    // HMAC-SHA256 of the opaque cookie token. The raw token is never stored.
    tokenHash: text("token_hash").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
    expiresAt: ts("expires_at").notNull(), // sliding (idle) expiry
    absoluteExpiresAt: ts("absolute_expires_at").notNull(),
    revokedAt: ts("revoked_at"),
  },
  (t) => [uniqueIndex("sessions_token_hash_uq").on(t.tokenHash), index("sessions_user_idx").on(t.userId)],
);

export const authTokens = pgTable(
  "auth_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    purpose: authTokenPurpose("purpose").notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: ts("expires_at").notNull(),
    usedAt: ts("used_at"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("auth_tokens_hash_uq").on(t.tokenHash), index("auth_tokens_user_idx").on(t.userId)],
);

// ---------- Media ----------
export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    filename: text("filename").notNull(),
    mimeType: text("mime_type").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    url: text("url").notNull(),
    storageKey: text("storage_key").notNull(),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("media_storage_key_uq").on(t.storageKey)],
);

// ---------- Projects ----------
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    province: text("province").notNull(),
    city: text("city").notNull(),
    capacityMw: numeric("capacity_mw", { precision: 10, scale: 2 }).notNull(),
    // Money is stored as integer toman (bigint). Never floats.
    investmentRequired: bigint("investment_required", { mode: "number" }).notNull(),
    amountRaised: bigint("amount_raised", { mode: "number" }).notNull().default(0),
    minInvest: bigint("min_invest", { mode: "number" }).notNull(),
    maxInvest: bigint("max_invest", { mode: "number" }).notNull(),
    durationMonths: integer("duration_months").notNull(),
    contractReturnPct: numeric("contract_return_pct", { precision: 5, scale: 2 }).notNull(),
    expectedReturnPct: numeric("expected_return_pct", { precision: 5, scale: 2 }).notNull(),
    investorsCount: integer("investors_count").notNull().default(0),
    publicationStatus: publicationStatus("publication_status").notNull().default("draft"),
    lifecycleStatus: lifecycleStatus("lifecycle_status").notNull().default("funding"),
    equipment: jsonb("equipment").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    permits: jsonb("permits").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    // Exit policy is part of each project's own contract (see frontend rules.ts).
    exitAllowed: boolean("exit_allowed").notNull().default(false),
    exitMinMonths: integer("exit_min_months").notNull().default(0),
    exitPenaltyPct: numeric("exit_penalty_pct", { precision: 5, scale: 2 }).notNull().default("0"),
    exitNote: text("exit_note").notNull().default(""),
    coverMediaId: uuid("cover_media_id").references(() => media.id, { onDelete: "set null" }),
    // Fallback for seeded/external images until real media is uploaded.
    coverImageUrl: text("cover_image_url"),
    publishedAt: ts("published_at"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("projects_slug_uq").on(t.slug),
    index("projects_publication_idx").on(t.publicationStatus),
    index("projects_lifecycle_idx").on(t.lifecycleStatus),
  ],
);

export const projectMedia = pgTable(
  "project_media",
  {
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id").notNull().references(() => media.id, { onDelete: "cascade" }),
    role: projectMediaRole("role").notNull().default("gallery"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.mediaId] })],
);

// ---------- CMS ----------
export const contentPages = pgTable(
  "content_pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    status: contentStatus("status").notNull().default("draft"),
    seo: jsonb("seo").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    // Highest published version number (0 = never published).
    publishedVersion: integer("published_version").notNull().default(0),
    publishedAt: ts("published_at"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("content_pages_slug_uq").on(t.slug)],
);

export const contentSections = pgTable(
  "content_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pageId: uuid("page_id").notNull().references(() => contentPages.id, { onDelete: "cascade" }),
    key: text("key").notNull(), // stable identifier, e.g. "hero", "faq"
    type: text("type").notNull().default("generic"),
    title: text("title"),
    subtitle: text("subtitle"),
    description: text("description"),
    imageMediaId: uuid("image_media_id").references(() => media.id, { onDelete: "set null" }),
    buttonLabel: text("button_label"),
    linkUrl: text("link_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: contentStatus("status").notNull().default("draft"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("content_sections_page_key_uq").on(t.pageId, t.key)],
);

export const contentPageVersions = pgTable(
  "content_page_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pageId: uuid("page_id").notNull().references(() => contentPages.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("content_page_versions_uq").on(t.pageId, t.version)],
);

// ---------- Audit (append-only; enforced by DB trigger, see migration) ----------
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // No ON DELETE action: audit rows are immutable, and users are disabled, never hard-deleted.
    userId: uuid("user_id").references(() => users.id),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [
    index("audit_logs_user_idx").on(t.userId),
    index("audit_logs_action_idx").on(t.action),
    index("audit_logs_entity_idx").on(t.entity, t.entityId),
    index("audit_logs_created_idx").on(t.createdAt),
  ],
);
