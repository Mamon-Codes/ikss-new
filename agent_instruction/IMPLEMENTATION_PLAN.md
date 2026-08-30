# Implementation Plan - IKSS Web Application

## 1. Architecture

- **Framework:** Next.js (TypeScript)
- **Backend:** Supabase PostgreSQL, Auth, and Storage
- **Styling:** Tailwind CSS, shadcn/ui
- **Validation:** Zod, React Hook Form
- **Testing:** Vitest, Playwright

## 2. Dependencies

- **Core:** Next.js, Supabase JS, Zod, Lucide React, Framer Motion
- **Testing:** Vitest, Playwright
- **Forms:** React Hook Form, shadcn/ui components

## 3. Database Implementation Order

1. `profiles`
2. `membership_settings` (Fee configuration)
3. `membership_applications`
4. `membership_payments`
5. `members`
6. `activities`
7. `events` & `event_materials`
8. `reviews`
9. `admin_audit_logs`

## 4. Authentication Strategy

- Google OAuth provider via Supabase Auth
- Server-side role detection (USER/ADMIN role field in `profiles` table)
- Middleware or server-side layout protection for admin and dashboard routes

## 5. RLS Strategy

- Enable RLS on all tables
- Define SELECT/INSERT/UPDATE policies based on `auth.uid()` and local role lookup
- Block any client-side modification of `role`, `status`, or `payment_verified` status

## 6. UI Implementation Order

1. Public Homepage & Navigation
2. Membership Application Flow (Authentication requirement -> Application form -> Payment upload)
3. User Dashboard (Application/Payment tracking)
4. Admin Dashboard (Queue management)
5. Content Management (Events, Activities, Reviews)
6. Polish (Animations, Loading/Empty/Error states)

## 7. Testing Strategy

- **Unit/Integration:** Vitest for schema-specific business logic and server actions
- **E2E:** Playwright for critical security/UX flows:
  - Login flow (Google mock)
  - Membership application logic (Constraint checks)
  - Admin verification flow
  - Unauthorized access protection
