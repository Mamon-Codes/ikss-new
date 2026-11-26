# Phase 14 — Security Audit Report

## TL;DR

The IKSS application has a strong security baseline. All 10 hardening tasks in
`plans/phase-14-security-audit.md` have been implemented; RLS coverage is 10/10
tables, the unused service-role env was removed, route protection now covers
deactivated accounts, and tests/lint/typecheck all pass.

- Vitest: **19/19 security tests passing**
- TypeScript: **passes** (`npm run typecheck`)
- ESLint: **no errors in changed files** (`npm run lint`)
- Build: **not re-run** (Phase 19 responsibility)

---

## 1. Authentication

- Single provider: **Google OAuth** via [`signInWithGoogle()`](src/actions/auth.ts:18)
- Session is exchanged in [`/auth/callback`](src/app/auth/callback/route.ts:5)
- Server actions never expose session cookies directly; Supabase SSR client
  reads from the Next.js cookie store
- Rate-limited per IP (10/5 min) via [`consume()`](src/lib/rate-limit.ts)

## 2. Secrets

- `.env*` is gitignored (`.gitignore:34`)
- Required env vars: [`env.ts`](src/lib/env.ts)
  - `NEXT_PUBLIC_SUPABASE_URL` (public)
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public)
- `SUPABASE_SERVICE_ROLE_KEY` was **removed** during this phase (Task 4)
  - It was declared but never used, and its presence was a latent RLS-bypass risk
- No server action imports or references the service role

## 3. Authorization (RBAC)

- Two roles only: `USER`, `ADMIN` (enforced by DB CHECK constraint and
  [`is_admin()`](supabase/migrations/20260828000000_initial_schema.sql:21))
- Middleware enforces role for `/admin/*` in
  [`middleware.ts`](src/lib/supabase/middleware.ts:69-72)
- Admin layout double-checks role: [`admin/layout.tsx`](src/app/admin/layout.tsx:19)
- Server actions all call [`requireAdmin()`](src/actions/admin.ts:12) before any
  mutation
- User ** cannot** escalate role:
  - DB: [`profiles`](` WITH CHECK` clause) in
    [`profiles update policy`](supabase/migrations/20260828000000_initial_schema.sql:40-47)
  - Unit test: `USER cannot escalate role to ADMIN via profiles.update` in
    [`security.spec.ts`](e2e/security.spec.ts:131)

## 4. Row Level Security (RLS)

### Coverage: **10/10 tables**

| Table                   | RLS | Source                                                                                        |
| ----------------------- | --- | --------------------------------------------------------------------------------------------- |
| `profiles`              | ✅  | [`20260828000000_initial_schema.sql:18`](supabase/migrations/20260828000000_initial_schema.sql:18) |
| `membership_settings`   | ✅  | [`20260828000000_initial_schema.sql:98`](supabase/migrations/20260828000000_initial_schema.sql:98) |
| `membership_applications`| ✅ | [`20260828000000_initial_schema.sql:149`](supabase/migrations/20260828000000_initial_schema.sql:149) |
| `membership_payments`   | ✅  | [`20260828000000_initial_schema.sql:207`](supabase/migrations/20260828000000_initial_schema.sql:207) |
| `members`               | ✅  | [`20260828000000_initial_schema.sql:260`](supabase/migrations/20260828000000_initial_schema.sql:260) |
| `activities`            | ✅  | [`20260828000000_initial_schema.sql:294`](supabase/migrations/20260828000000_initial_schema.sql:294) |
| `events`                | ✅  | [`20260828000000_initial_schema.sql:344`](supabase/migrations/20260828000000_initial_schema.sql:344) |
| `event_materials`       | ✅  | [`20260828000000_initial_schema.sql:377`](supabase/migrations/20260828000000_initial_schema.sql:377) |
| `reviews`               | ✅  | [`20260828000000_initial_schema.sql:409`](supabase/migrations/20260828000000_initial_schema.sql:409) |
| `admin_audit_logs`      | ✅  | [`20260828000000_initial_schema.sql:447`](supabase/migrations/20260828000000_initial_schema.sql:447) |

### Key policies

- `profiles.role` and `profiles.is_active` are locked to non-self-escalation in
  [`profiles`](`WITH CHECK`)
- `membership_payments` insert requires `status='PENDING'` and null verifier
- `reviews` UPDATE is gated to `status='PENDING'` for the owner
- `admin_audit_logs` INSERT requires `auth.uid() = admin_id AND is_admin()`

## 5. Admin Routes

- Middleware blocks unauthenticated and non-admin users from `/admin
- Layout double-checks role: [`admin/layout.tsx`](src/app/admin/layout.tsx)
- Deactivated users are signed out and redirected to `/login?deactivated=1`
  (Task 2 hardening)
- All mutations go through Server Actions that call `requireAdmin()`

## 6. Payment Verification

- Server-side enforcement: [`adminApproveApplication`](src/actions/membership.ts:451)
  blocks approval unless `payment.status === 'VERIFIED'`
- DB-level enforcement: client cannot INSERT payment with `status='VERIFIED'`
  ([`membership_payments`](`WITH CHECK`))
- `verified_by` is always set by the server action from the authenticated user
  id — never accepted from the client

## 7. Membership Approval

- Requires verified payment (server-side, see §6)
- Reviewed-by/reviewed-at populated from server context
- Member record is created in the same server action
- Status transitions are audit-logged

## 8. Private Data

- Email and phone are NEVER returned by any public query
- Application details are owner-only (RLS on
  [`membership_applications`](`SELECT`)
- Payment fields (`transaction_id`, `sender_phone`, `cash_*`) are owner-only
  ([`membership_payments`](`SELECT`))
- Member status is owner-only ([`members`](`SELECT`))

## 9. Storage

- Four buckets: `avatars`, `event_covers`, `activity_covers`, `event_materials`
- MIME types are whitelisted at the bucket level
- File size limits are enforced at the bucket level
- Avatars are folder-scoped to `auth.uid()`
- Cover buckets are admin-only writes
- **Task 1 hardening**: `event_materials` SELECT is now admin-only at the
  storage level; public/authenticated reads must use the table-level RLS, which
  filters by `events.published`

## 10. Input Validation

- All sensitive Server Actions validate inputs with Zod
- New Zod guards added in this phase:
  - [`adminSuspendMember`](src/actions/admin.ts:349), [`adminRestoreMember`](src/actions/admin.ts:378)
  - [`adminDeleteReview`](src/actions/reviews.ts:309)
  - [`deleteEvent`](src/actions/events.ts:280), [`toggleEventPublished`](src/actions/events.ts:304)
  - [`addEventMaterial`](src/actions/events.ts:326), [`deleteEventMaterial`](src/actions/events.ts:362)
  - [`deleteActivity`](src/actions/activities.ts:206), [`toggleActivityPublished`](src/actions/activities.ts:230)
  - [`reorderActivities`](src/actions/activities.ts:250)
- Server-side validation in [`membership.ts`](src/lib/validations/membership.ts)
  and [`review.ts`](src/lib/validations/review.ts)

## 11. Audit Logging

- Important admin actions log to `admin_audit_logs`
- New actions added in this phase (Task 6):
  - `TOGGLED_EVENT_PUBLISHED`, `CREATED_EVENT_MATERIAL`, `DELETED_EVENT_MATERIAL`
  - `TOGGLED_ACTIVITY_PUBLISHED`, `REORDERED_ACTIVITIES`
  - `DELETED_REVIEW`
- Audit insert requires `is_admin()` and `auth.uid() = admin_id`

## 12. Rate Limiting (Task 7 + shared-network follow-up)

- In-memory sliding-window limiter in [`src/lib/rate-limit.ts`](src/lib/rate-limit.ts)
- Profiles:
  - `submitMembershipApplication` — **5 per 10 min per user.id**
  - `submitReview` — **10 per 10 min per user.id**
  - `signInWithGoogle` — **30 per 5 min per IP** (intentionally generous to
    tolerate shared egress IPs on university Wi-Fi / corporate NAT)
  - `/auth/callback` — same IP bucket **+ a per-user bucket** keyed by
    `user.id` once the session is established (5 per 5 min)
- `getRequestIp()` helper reads `x-forwarded-for` (first hop) → `x-real-ip` →
  fallback `unknown`, in that order
- **Why per-user keys for everything except OAuth start:** a single legitimate
  user is the right granularity for application/review spam control. Per-IP
  throttling on `signInWithGoogle` would falsely block dozens of students
  sharing one NAT gateway.
- For multi-instance production, swap the in-memory map for Redis (the API is
  intentionally trivial to migrate).

## 13. Migrations (Task 3)

- [`20260831000000_membership_schema.sql`](supabase/migrations/20260831000000_membership_schema.sql)
  is now idempotent: `DROP POLICY IF EXISTS` and `DROP TRIGGER IF EXISTS` before
  each `CREATE`
- New migration: [`20260904000000_event_materials_storage_hardening.sql`](supabase/migrations/20260904000000_event_materials_storage_hardening.sql)

## 14. Tests

### Vitest unit (Task 8)

[`src/__tests__/security.test.ts`](src/__tests__/security.test.ts) — **19/19
passing**:
- Membership Zod schema (6 tests)
- Admin payment/application schemas (4 tests)
- Review schema (4 tests)
- Rate limiter (4 tests)
- Admin action constants (1 test)

### Playwright E2E (Task 9)

[`e2e/security.spec.ts`](e2e/security.spec.ts):
- 8 anonymous route-guard tests (run always)
- 4 RLS tests against a live Supabase (skipped when env vars are missing)
- 1 admin workflow test (requires seed data; skipped by default)

## 15. Remaining Risks / Follow-ups (out of scope for Phase 14)

- **Multi-instance rate limit** — swap to Redis/Upstash before horizontal scale
- **Penetration testing** — should be scheduled before public launch
- **DDoS / WAF** — Vercel/Cloudflare concern (Phase 18)
- **OAuth scope review** — verify Google OAuth scopes are minimal
- **Secrets rotation policy** — Phase 19
- **Backups** — Phase 19

## 16. Files Touched

| File                                                                                          | Change                                                                  |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [`supabase/migrations/20260904000000_event_materials_storage_hardening.sql`](supabase/migrations/20260904000000_event_materials_storage_hardening.sql) | NEW — restrict event_materials storage SELECT to admin only            |
| [`supabase/migrations/20260831000000_membership_schema.sql`](supabase/migrations/20260831000000_membership_schema.sql) | Idempotent DROP POLICY IF EXISTS / DROP TRIGGER IF EXISTS              |
| [`src/lib/supabase/middleware.ts`](src/lib/supabase/middleware.ts)                           | Enforce `is_active`; sign out deactivated users                       |
| [`src/lib/env.ts`](src/lib/env.ts)                                                            | Remove unused SUPABASE_SERVICE_ROLE_KEY                                |
| [`src/lib/constants/admin-actions.ts`](src/lib/constants/admin-actions.ts)                    | Add 6 new admin audit actions                                          |
| [`src/lib/rate-limit.ts`](src/lib/rate-limit.ts)                                              | NEW — sliding-window rate limiter + standard profiles                  |
| [`src/actions/admin.ts`](src/actions/admin.ts)                                                | Zod guards on suspend/restore                                          |
| [`src/actions/events.ts`](src/actions/events.ts)                                              | Zod guards + audit logs on delete/publish/materials                    |
| [`src/actions/activities.ts`](src/actions/activities.ts)                                      | Zod guards + audit logs on delete/publish/reorder                     |
| [`src/actions/reviews.ts`](src/actions/reviews.ts)                                            | Zod guard + audit log on adminDeleteReview                             |
| [`src/actions/membership.ts`](src/actions/membership.ts)                                      | Rate limit on submitMembershipApplication                              |
| [`src/actions/auth.ts`](src/actions/auth.ts)                                                  | Rate limit on signInWithGoogle                                          |
| [`src/app/login/page.tsx`](src/app/login/page.tsx)                                            | Surface `deactivated=1` notice                                        |
| [`src/__tests__/security.test.ts`](src/__tests__/security.test.ts)                            | NEW — 19 Vitest unit tests                                             |
| [`e2e/security.spec.ts`](e2e/security.spec.ts)                                                | NEW — Playwright E2E security suite                                    |
| [`plans/phase-14-security-audit.md`](plans/phase-14-security-audit.md)                        | NEW — audit plan                                                       |
| [`plans/phase-14-audit-report.md`](plans/phase-14-audit-report.md)                            | NEW — this report                                                      |