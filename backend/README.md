# Nirono Backend (Phase 1 — foundation, auth, RBAC, audit)

Node 22 · Hono · Drizzle ORM · PostgreSQL · Zod · Argon2id. Lives beside the frontend; the frontend only talks to it over HTTP.

## Quick start
```bash
cd backend
npm install                      # or bun install
cp .env.example .env             # fill DATABASE_URL, SESSION_SECRET (openssl rand -base64 48), APP_ORIGIN
npm run db:migrate               # apply migrations/
npm run db:seed                  # roles, permissions, admin, sample projects
npm run dev                      # http://localhost:4000  (GET /health)
```
`db:seed` creates the admin from `SEED_ADMIN_EMAIL`. If `SEED_ADMIN_PASSWORD` is empty a random password is generated and printed **once**. Re-running is safe (idempotent; never overwrites an existing password).

## Tests
Need a **dedicated** Postgres database whose name contains `test` (the suite drops its schema):
```bash
createdb nirono_test
TEST_DATABASE_URL=postgres://user:pass@localhost:5432/nirono_test npm test
```

## Architecture
`routes (HTTP, validation) → service (rules, transactions, audit) → Drizzle (SQL)`. Modules live in `src/modules/<name>/`; new domains (investments, kyc, payments…) are new folders plus entries in `rbac/permissions.ts`. No business rule is enforced only in the frontend.

## Authentication
Opaque 256-bit session token in an `HttpOnly; Secure; SameSite=Lax` cookie. Only an HMAC-SHA256 of the token is stored in `sessions`, so sessions are revocable instantly (logout, suspend, password reset) — the reason JWT was not used. Idle expiry 7 d (sliding), absolute 30 d. New token on every login. Passwords: Argon2id. Brute force: per-IP + per-email throttling and 5-failure/15-min account lock (lock and wrong password return the same 401). Register/forgot-password never reveal whether an email exists (so register does not auto-login; the client redirects to login).

CSRF: SameSite=Lax + mandatory `Origin == APP_ORIGIN` on non-GET requests (a cookie-bearing write without Origin is rejected).

## Authorization
RBAC. `src/modules/rbac/permissions.ts` is the single source of truth; `syncRbac()` (run by seed) makes the DB match it. Routes declare `requirePermission("users.write")`; permissions are read from the DB on every request (never from the cookie). `admin` can never be self-assigned: registration accepts only a whitelisted `accountType`, unknown fields are rejected (`strictObject`), and role changes go through `PUT /api/admin/users/:id/roles` (`roles.manage`).

## Response format
`{ "data": …, "meta"?: { page, limit, total, totalPages } }` and `{ "error": { "code", "message", "details"?, "requestId" } }`.

## Implemented endpoints
| Method & path | Auth |
|---|---|
| POST `/api/auth/register` · `login` · `logout` · `forgot-password` · `reset-password` · `verify-email`; GET `/api/auth/me` | public / session |
| GET `/api/admin/users` (`page,limit,search,status,role,sort,order`) · GET `/:id` · GET `/:id/activity` | `users.read` |
| PATCH `/api/admin/users/:id/status` | `users.write` |
| PUT `/api/admin/users/:id/roles` | `roles.manage` |
| GET `/api/admin/roles` | `users.read` |
| GET `/api/admin/audit-logs` (`action,entity,userId`) — read-only | `audit.read` |
| GET `/health` | public |

Audit logs are append-only: no write endpoint exists, and a DB trigger rejects UPDATE/DELETE/TRUNCATE.

## Migrations
SQL migrations in `migrations/` run via `npm run db:migrate`. **Note:** `0000_init.sql` and `meta/_journal.json` were hand-written to match `src/db/schema.ts` (no snapshot yet). Before the first schema change run `npm run db:generate` once on a dev database; if drizzle-kit wants to regenerate everything, delete `migrations/` and regenerate a fresh baseline (no data exists yet), re-adding the audit trigger SQL at the end of it.

## Production notes
Set `NODE_ENV=production`, `APP_ORIGIN=https://…`, `TRUST_PROXY=true` only behind your own proxy. Serve frontend and API under the same site (reverse-proxy `/api`, or sibling subdomains with `COOKIE_DOMAIN=.example.com`). The in-memory rate limiter is per-process: use a shared store if you run several instances. The mail driver is a console stub — configure a real provider before production, or verification/reset emails are not delivered.
