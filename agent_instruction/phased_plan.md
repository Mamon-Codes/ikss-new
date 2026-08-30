# IKSS Phased AI Coding Plan

## Phase 0 — Architecture Analysis

Read all project documentation.

Do not build major features.

Produce:

```text
IMPLEMENTATION_PLAN.md
```

Include:

- Architecture
- Dependencies
- Database implementation order
- Authentication strategy
- RLS strategy
- UI implementation order
- Testing strategy

---

# Phase 1 — Project Foundation

Implement:

- Next.js
- TypeScript
- Tailwind
- shadcn/ui
- ESLint
- Prettier
- Supabase clients
- Testing framework
- Folder structure
- Environment configuration

Acceptance:

```text
dev server works
build works
lint works
typecheck works
```

---

# Phase 2 — Database

Create migrations for:

- profiles
- membership_applications
- membership_payments
- members
- activities
- events
- event_materials
- reviews
- membership_settings
- admin_audit_logs

Implement:

- Constraints
- Foreign keys
- Indexes
- RLS
- Storage policies

---

# Phase 3 — Authentication

Implement:

- Google login
- OAuth callback
- Session
- Logout
- User profile
- Role detection
- Protected dashboard
- Protected admin

Test:

```text
Anonymous
USER
ADMIN
```

---

# Phase 4 — Public Homepage

Implement:

```text
Hero
What is IKSS?
Vision & Goals
What We Do
Activities
Upcoming Events
Daily Quran Verse
Reviews
Why Join IKSS?
Join CTA
Footer
```

Priority:

Visual quality
Mobile responsiveness
Performance
Accessibility

---

# Phase 5 — Activities

Implement:

- Activity listing
- Activity details
- Admin activity CRUD
- Publish/unpublish
- Ordering

---

# Phase 6 — Events

Implement:

- Event listing
- Filtering
- Sorting
- Search
- Event details
- Event materials
- Sharing

Admin:

- Create
- Edit
- Delete/archive
- Publish
- Unpublish
- Image upload
- Material upload

---

# Phase 7 — Daily Quran

Implement server-side Quran API integration.

Requirements:

- Random verse
- Arabic
- English translation
- Surah
- Ayah
- Daily caching
- Graceful API failure

Do NOT create:

```text
quran_verses table
/admin/quran
```

---

# Phase 8 — Membership

Implement:

- Google auth gate
- Multi-step form
- Validation
- Application reference ID
- Application submission
- Application status

---

# Phase 9 — Payment

Implement:

```text
bKash
Nagad
Rocket
Cash
```

Online:

```text
Transaction ID
Sender Phone
```

Cash:

```text
Payment Received By
Cash Note
```

Admin:

```text
Pending
Verify
Reject
```

---

# Phase 10 — Membership Approval

Implement:

```text
Verified payment
+
valid application
↓
Admin approval
↓
Member creation
```

Backend must prevent approval without verified payment.

---

# Phase 11 — User Dashboard

Implement:

- Profile
- Membership status
- Payment status
- Application details
- Upcoming events
- Reviews

---

# Phase 12 — Reviews

Implement:

- Authenticated submission
- Pending moderation
- Admin approval
- Admin rejection
- Public approved reviews

---

# Phase 13 — Admin Dashboard

Implement:

- Overview
- Statistics
- Users
- Applications
- Payments
- Members
- Events
- Activities
- Reviews
- Settings
- Audit logs

---

# Phase 14 — Security Audit

Test:

- RLS
- Admin routes
- Role escalation
- Payment verification
- Membership approval
- Private data
- Storage access
- Secrets

---

# Phase 15 — UX Polish

Implement:

- Animations
- Loading states
- Empty states
- Error states
- Success states
- Mobile optimization
- Accessibility
- Arabic RTL typography

---

# Phase 16 — SEO & Performance

Implement:

- Metadata
- OpenGraph
- Sitemap
- robots.txt
- Canonicals
- Image optimization
- Caching
- Query optimization

---

# Phase 17 — Testing

Run:

```text
Unit
Integration
E2E
Lint
Typecheck
Build
```

Test critical workflows:

```text
Google Login
Membership
Payment
Payment Verification
Membership Approval
Event Creation
Review Moderation
Admin Authorization
```

---

# Phase 18 — Production Deployment

Deploy:

```text
GitHub
↓
Vercel
↓
Supabase
```

Configure:

- Production environment
- Google OAuth
- Supabase
- Storage
- Quran API
- Domain
- Redirect URLs

---

# Phase 19 — Final Production Audit

Verify:

- No secrets exposed
- No fake production data
- RLS enabled
- Admin protected
- Payment workflow safe
- Membership workflow safe
- Mobile responsive
- SEO configured
- Error handling
- Performance
- Accessibility
- Backup/migration reproducibility
