# Phase 14 — Security Audit Plan

## Scope
Test and harden:

- RLS policies
- Admin route protection
- Role escalation
- Payment verification
- Membership approval workflow
- Private data exposure
- Storage access
- Secrets management

## Current Security Posture (Observed)

### Strengths

- All sensitive tables have `ENABLE ROW LEVEL SECURITY` (10 tables)
  - [`profiles`](supabase/migrations/20260828000000_initial_schema.sql:18)
  - [`membership_settings`](supabase/migrations/20260828000000_initial_schema.sql:98)
  - [`membership_applications`](supabase/migrations/20260828000000_initial_schema.sql:149)
  - [`membership_payments`](supabase/migrations/20260828000000_initial_schema.sql:207)
  - [`members`](supabase/migrations/20260828000000_initial_schema.sql:260)
  - [`activities`](supabase/migrations/20260828000000_initial_schema.sql:294)
  - [`events`](supabase/migrations/20260828000000_initial_schema.sql:344)
  - [`event_materials`](supabase/migrations/20260828000000_initial_schema.sql:377)
  - [`reviews`](supabase/migrations/20260828000000_initial_schema.sql:409)
  - [`admin_audit_logs`](supabase/migrations/20260828000000_initial_schema.sql:447)
- [`is_admin()`](supabase/migrations/20260828000000_initial_schema.sql:21) helper uses `SECURITY DEFINER` to avoid RLS recursion
- Profile role-update is locked via `WITH CHECK` in [`profiles update policy`](supabase/migrations/20260828000000_initial_schema.sql:40-47)
- Payment insert requires `status='PENDING' AND verified_by IS NULL AND verified_at IS NULL` in [`membership_payments`](supabase/migrations/20260828000000_initial_schema.sql:224-235)
- Membership approval server-side guards `payment.status === 'VERIFIED'` in [`adminApproveApplication`](src/actions/membership.ts:438-456)
- Middleware blocks unauthenticated access to `/dashboard` and `/admin` in [`middleware.ts`](src/lib/supabase/middleware.ts:41-67)
- Self-deactivation prevented in [`adminToggleUserActive`](src/actions/admin.ts:262-265)
- Audit-log INSERT requires `auth.uid() = admin_id` in [`admin_audit_logs`](supabase/migrations/20260828000000_initial_schema.sql:455)
- `.env*` is gitignored in [`.gitignore`](.gitignore:34)
- Server-only Supabase client does not use `SUPABASE_SERVICE_ROLE_KEY` (correct — anon key only)
- Storage bucket policies restrict avatar upload to folder `auth.uid()` and admin-only writes for covers/materials

### Gaps Identified

1. **Event materials storage SELECT** ([`event_materials`](supabase/migrations/20260828000000_initial_schema.sql:534-541)) allows any authenticated user to download any material regardless of event publish state. Should be limited to published events.
2. **Middleware does not check `is_active`** in [`middleware.ts`](src/lib/supabase/middleware.ts:41-67). A deactivated user can still access `/dashboard`. Admin does check `is_active`; dashboard does not.
3. **Membership migration duplicates RLS** ([`membership_schema.sql`](supabase/migrations/20260831000000_membership_schema.sql:111-163)). Uses `CREATE POLICY` without `DROP POLICY IF EXISTS`. If both migrations are applied to the same DB, the second migration may error on duplicate policy names. Needs verification.
4. **`SUPABASE_SERVICE_ROLE_KEY` declared in [`env.ts`](src/lib/env.ts:6) but never used** — dead code; should be removed to prevent accidental usage. (Currently not exposed to client because no `NEXT_PUBLIC_` prefix.)
5. **No rate limiting** on sensitive actions:
   - `submitMembershipApplication` in [`membership.ts`](src/actions/membership.ts:102)
   - `submitReview` in [`reviews.ts`](src/actions/reviews.ts:92)
   - `signInWithGoogle` in [`auth.ts`](src/actions/auth.ts:7)
6. **`payment_numbers` is publicly readable** via [`membership_settings`](supabase/migrations/20260828000000_initial_schema.sql:100-102) `USING (true)`. This is intentional (so /join can show them), but should be documented and confirmed.
7. **No Zod validation** in several admin actions: `adminSuspendMember`, `adminRestoreMember`, `adminDeleteReview`, `addEventMaterial`, `deleteEventMaterial`, `deleteEvent`, `toggleEventPublished`, `toggleActivityPublished`. Direct params rely on Supabase.
8. **No CSRF tokens** — relies on Next.js Server Action built-in origin checks (verify this is configured).
9. **No audit log coverage for some actions**:
   - `deleteEvent` — not logged
   - `deleteActivity` — not logged
   - `adminDeleteReview` — not logged
   - `addEventMaterial` / `deleteEventMaterial` — not logged
   - `toggleEventPublished` / `toggleActivityPublished` — not logged
   - `reorderActivities` — not logged
10. **`profiles.email` is publicly readable** in [`profiles`](supabase/migrations/20260828000000_initial_schema.sql:32-34) `USING (true)`. This is by design (users see each other's names/emails) — but verify the admin `getAdminUsers` action is admin-only (it is, via `requireAdmin`).
11. **`SUPABASE_SERVICE_ROLE_KEY` declared but unused** — should be deleted to reduce attack surface.

## Hardening Tasks

### Task 1 — Restrict event_materials storage SELECT to published events

- File: [`20260828000000_initial_schema.sql`](supabase/migrations/20260828000000_initial_schema.sql:534-541)
- Change `auth.role()='authenticated'` to also require the parent event is `published=true OR is_admin()`.

### Task 2 — Enforce `is_active` in middleware

- File: [`middleware.ts`](src/lib/supabase/middleware.ts:41-67)
- Fetch `is_active` along with `role` and redirect deactivated users to `/login` (with a notice) for both `/dashboard` and `/admin`.

### Task 3 — Make membership migration idempotent

- File: [`20260831000000_membership_schema.sql`](supabase/migrations/20260831000000_membership_schema.sql:111-163)
- Add `DROP POLICY IF EXISTS <name> ON <table>` before each `CREATE POLICY` (or wrap in `DO $$ ... $$`).
- This prevents errors if the migration is re-run or applied to a DB that already has policies from `20260828000000`.

### Task 4 — Remove unused `SUPABASE_SERVICE_ROLE_KEY` from env

- File: [`env.ts`](src/lib/env.ts:6)
- Delete the field from the Zod schema. Document that the anon key is used in all server contexts (RLS-protected).

### Task 5 — Add Zod validation to all admin Server Actions

- Files:
  - [`admin.ts`](src/actions/admin.ts:349-402) — `adminSuspendMember`, `adminRestoreMember`
  - [`reviews.ts`](src/actions/reviews.ts:309) — `adminDeleteReview`
  - [`events.ts`](src/actions/events.ts:279-377) — `deleteEvent`, `toggleEventPublished`, `addEventMaterial`, `deleteEventMaterial`
  - [`activities.ts`](src/actions/activities.ts:206-273) — `deleteActivity`, `toggleActivityPublished`, `reorderActivities`
- Add `z.string().uuid()` for IDs and a `safeParse` guard.

### Task 6 — Add audit logging to all admin mutations

- Files: same as Task 5
- Add `logAdminAction(...)` call after every successful mutation.

### Task 7 — Add rate limiting

- New file: `src/lib/rate-limit.ts` (in-memory token bucket keyed by userId or IP)
- Apply to:
  - `submitMembershipApplication`
  - `submitReview`
  - `signInWithGoogle`
  - OAuth callback

### Task 8 — Vitest unit tests for security

- New file: `src/__tests__/security.test.ts`
- Cover:
  - `requireAdmin` rejects non-admin (mock `getCurrentUserRole`)
  - `adminApproveApplication` rejects when payment not VERIFIED
  - `submitMembershipApplication` rejects when user already has active application
  - `submitReview` rejects when not authenticated
  - Zod schemas reject invalid phone, registration number, transaction id

### Task 9 — Playwright E2E security tests

- New file: `e2e/security.spec.ts`
- Scenarios:
  1. Anonymous user is redirected to `/login` from `/admin`
  2. Authenticated USER is redirected to `/dashboard` from `/admin`
  3. USER cannot insert another user into `membership_applications` (test via direct Supabase call with anon key)
  4. USER cannot update `profiles.role` to `ADMIN` (test via direct Supabase call)
  5. USER cannot verify a payment (test via direct Supabase call — UPDATE on `membership_payments` should fail)
  6. PENDING reviews are not visible to anonymous users
  7. Unpublished events are not visible to anonymous users
  8. Private event materials are not visible to anonymous users (after Task 1)

### Task 10 — Final audit report

- File: `plans/phase-14-audit-report.md`
- Summarize:
  - Secrets: only `NEXT_PUBLIC_*` + `SUPABASE_SERVICE_ROLE_KEY` (now removed)
  - RLS coverage: 10/10 tables enabled
  - Admin route protection: middleware + layout + server actions
  - Storage access: 4 buckets with explicit policies
  - Payment workflow: requires admin verify + RLS-level enforcement
  - Membership workflow: requires verified payment (server-side check)
  - Private data: PII not exposed to anonymous via RLS
  - Remaining risks and follow-ups

## Acceptance Criteria

- [ ] All 10 hardening tasks completed
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm test` (Vitest) passes with new security tests
- [ ] `npm run test:e2e` (Playwright) passes with new security tests
- [ ] `npm run build` succeeds
- [ ] Final audit report committed

## Out of Scope

- Penetration testing (third-party)
- DDoS protection (Vercel/Supabase concern)
- Secrets rotation policy (Phase 19)
- OAuth scope review
