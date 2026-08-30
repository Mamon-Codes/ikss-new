# IKSS Web Application — Project Specification

## 1. Project Identity

**Project Name:** IKSS Web Application

**Organization:** Islamic Knowledge Seekers of SUST (IKSS)

**Institution:** Shahjalal University of Science and Technology (SUST)

**Primary Goal:**

Build a modern, responsive, secure and production-quality web platform for IKSS that:

- Clearly introduces IKSS to visitors.
- Communicates the organization's vision, goals and activities.
- Publishes upcoming and past events.
- Provides Islamic educational content.
- Allows authenticated students to apply for IKSS membership.
- Supports a 50 BDT membership fee.
- Supports bKash, Nagad, Rocket and Cash payment methods.
- Allows administrators to verify membership payments.
- Allows administrators to approve/reject membership applications.
- Provides review/testimonial functionality.
- Provides administrators with statistics and management tools.

---

# 2. Product Philosophy

The website must not feel like a generic university CRUD application.

The experience should communicate:

> Knowledge → Reflection → Community → Service → Growth

The first-time visitor should understand within approximately 30–60 seconds:

1. What is IKSS?
2. Why does IKSS exist?
3. What are IKSS's goals?
4. What does IKSS actually do?
5. What activities does IKSS organize?
6. What events are currently happening?
7. Why should a student join?

The homepage is therefore an **identity-first landing page**, not merely an event listing.

---

# 3. User Roles

The system has two authentication roles:

- USER
- ADMIN

Membership is NOT an authentication role.

A normal authenticated USER can be:

- Not a member
- Membership application pending
- Approved member
- Rejected applicant
- Suspended member

---

# 4. Functional Requirements

## FR1 — Authentication

Users must be able to authenticate using Google OAuth.

The system must support:

- Google login
- Logout
- Session persistence
- Protected routes
- Authentication callback handling

The system must NOT implement a custom password system for V1.

---

## FR2 — Public Website

Unauthenticated users can:

- View homepage
- View IKSS information
- View goals
- View activities
- View events
- View event details
- View approved reviews
- View Daily Quran Verse
- View contact/social information

---

## FR3 — Homepage Identity

The homepage must clearly communicate IKSS.

Recommended order:

1. Hero
2. What is IKSS?
3. Vision and Goals
4. What We Do
5. Activities
6. Upcoming Events
7. Daily Quran Verse
8. Member Experiences
9. Why Join IKSS?
10. Join CTA
11. Footer

---

## FR4 — Activities

Users can browse IKSS activities.

Activities may include examples such as:

- Knowledge sessions
- Quran study
- Book discussions
- Seminars
- Workshops
- Community activities
- Seasonal programs

Actual activities must be managed through the database/admin interface rather than hardcoded.

---

## FR5 — Events

Users can view:

- Upcoming events
- Weekly events
- Monthly events
- Seasonal events
- Special events
- Past events

Events must support:

- Event title
- Description
- Event type
- Cover image
- Location
- Start date/time
- End date/time
- Registration information
- Event materials

Events must have SEO-friendly URLs.

Example:

`/events/weekly-quran-study`

---

## FR6 — Event Management

ADMIN can:

- Create event
- Edit event
- Publish event
- Unpublish event
- Archive/delete event
- Upload event image
- Upload event materials
- Set event type
- Set date/time
- Set location
- Add registration information

---

## FR7 — Google Authentication Before Membership

A visitor must authenticate with Google before submitting a membership application.

Flow:

Visitor
→ Join IKSS
→ Google Login
→ Membership Form
→ Payment
→ Submit
→ Verification
→ Admin Review
→ Approval

---

# 5. Membership Requirements

## FR8 — Membership Application

Authenticated users can submit a membership application.

Required information:

- Full name
- Department
- Registration number
- Phone number
- Email
- Skills
- Learning interests

Recommended additional information:

- Why do you want to join IKSS?

Email must come from the authenticated Google account and should not be freely editable by the user.

---

# 6. Membership Fee

Current membership fee:

**50 BDT**

The fee must NOT be hardcoded throughout the application.

Store the current fee in a settings table.

Example:

```text
membership_fee = 50
currency = BDT
```

This allows the fee to change later without modifying application code.

---

# 7. Membership Payment Methods

Supported methods:

- bKash
- Nagad
- Rocket
- Cash

---

## FR9 — Online Payment

For:

- bKash
- Nagad
- Rocket

The user must provide:

- Payment method
- Transaction ID
- Sender phone number

The user should be shown:

- Membership fee
- Payment instructions
- Official IKSS payment number

Payment numbers must be configurable through secure admin settings/environment configuration.

The coding agent must NOT invent real payment numbers.

---

# 8. Cash Payment

For Cash:

The user must provide:

- Payment method = CASH
- Payment Received By
- Optional cash note

Example:

```text
Payment Received By:
Abdullah Ahmed

Note:
Paid after weekly session.
```

The field should be labelled clearly as:

**Payment Received By**

rather than simply "Person Name".

---

# 9. Payment Verification

Submitting a transaction ID does NOT automatically verify payment.

Online payment flow:

```text
User pays
↓
User submits transaction ID
↓
Payment = PENDING
↓
ADMIN checks payment
↓
Payment = VERIFIED or REJECTED
```

Cash flow:

```text
User gives cash
↓
User submits receiver information
↓
Payment = PENDING
↓
ADMIN verifies
↓
Payment = VERIFIED or REJECTED
```

Only an ADMIN can mark a payment as verified.

---

# 10. Membership Approval Rule

A membership cannot be approved unless:

```text
Payment status = VERIFIED
```

The backend must enforce this rule.

The client interface alone must NOT enforce it.

---

# 11. Membership Status

Internal application states may include:

```text
SUBMITTED
PAYMENT_PENDING
PAYMENT_VERIFIED
UNDER_REVIEW
APPROVED
REJECTED
CANCELLED
```

User-facing status should remain simple.

Example:

```text
Application Submitted
↓
Payment Verification
↓
Application Review
↓
Approved
```

---

# 12. Application Reference ID

Every membership application should have a human-readable reference ID.

Example:

```text
IKSS-2026-0001
IKSS-2026-0002
IKSS-2026-0003
```

Users can provide this ID when contacting IKSS.

---

# 13. User Dashboard

Authenticated users should have:

- Profile
- Membership application
- Payment status
- Membership status
- Upcoming events
- Submitted reviews

Example:

```text
Welcome, Rahim

Membership
Status: Pending

Payment
50 BDT
bKash
Pending Verification

Upcoming Events
...
```

---

# 14. Reviews

Unauthenticated visitors can read approved reviews.

Authenticated users can submit reviews.

Review flow:

```text
Authenticated User
↓
Write Review
↓
Pending
↓
Admin Moderation
↓
Approved
↓
Public
```

Reviews must not become public automatically.

---

# 15. Daily Quran Verse

The Daily Quran Verse is NOT managed manually by IKSS members or administrators.

The system should use a Quran API.

Recommended architecture:

```text
IKSS Server
↓
Quran API
↓
Random Verse
↓
Daily Cache
↓
All Visitors
```

The website should display:

- Arabic verse
- English translation
- Surah name/number
- Ayah number

The same verse should be shown to all visitors for the same calendar day.

The verse should change on the next day.

---

## Daily Verse Requirements

The frontend must NOT call the Quran API directly if credentials are required.

Instead:

```text
Browser
↓
Next.js Server
↓
Quran API
```

Use server-side caching.

Do not create a `quran_verses` database table for V1.

Do not create an Admin Quran Management page.

Do not create manual Quran verse CRUD.

If the external API is temporarily unavailable, the application should gracefully show a fallback state rather than crashing the homepage.

---

# 16. Admin Dashboard

ADMIN must have access to:

- Overview
- Statistics
- Users
- Membership Applications
- Payments
- Members
- Events
- Activities
- Reviews
- Settings
- Audit Logs

There is NO Quran management section in V1.

---

# 17. Statistics

Admin dashboard should display:

- Total users
- Total members
- Pending applications
- Pending payments
- Upcoming events
- Pending reviews
- Members by department
- Membership growth
- Event counts

---

# 18. User Management

ADMIN can:

- View users
- Search users
- Filter users
- Deactivate users where appropriate
- View membership status

The system should prefer deactivation/suspension over destructive deletion.

---

# 19. Member Management

ADMIN can:

- View members
- Search members
- Filter members
- Suspend member
- Restore member
- View membership information

Private user information must not be publicly exposed.

---

# 20. Audit Logging

Important admin actions should be recorded.

Examples:

```text
ADMIN_APPROVED_APPLICATION
ADMIN_REJECTED_APPLICATION
ADMIN_VERIFIED_PAYMENT
ADMIN_REJECTED_PAYMENT
ADMIN_CREATED_EVENT
ADMIN_UPDATED_EVENT
ADMIN_DELETED_EVENT
ADMIN_CREATED_ACTIVITY
ADMIN_MODERATED_REVIEW
ADMIN_SUSPENDED_MEMBER
```

---

# 21. Non-Functional Requirements

## NFR1 — User Experience

The website must be:

- Smooth
- Fast
- User-friendly
- Mobile-first
- Accessible
- Visually peaceful
- Modern
- Responsive

---

## NFR2 — Visual Identity

Design should combine:

- Modern university organization
- Subtle Islamic visual identity
- Existing IKSS logo
- Deep green/emerald tones
- Warm cream/off-white
- Subtle gold accents
- Clean typography
- Islamic geometric elements used sparingly

Avoid excessive decorative patterns.

---

## NFR3 — Animation

Animations should be subtle.

Use animations for:

- Page transitions
- Card hover
- Section reveal
- Statistics
- Navigation
- Modals
- Form transitions

Respect reduced-motion preferences.

---

## NFR4 — Mobile

The website must be designed mobile-first.

Primary target:

```text
360px
390px
412px
```

Then support:

- Tablet
- Desktop
- Large desktop

---

## NFR5 — Performance

Target:

```text
Lighthouse Performance > 90
Lighthouse Accessibility > 90
Lighthouse Best Practices > 90
Lighthouse SEO > 90
```

Use:

- Next/Image
- Lazy loading
- Server rendering
- Caching
- Database indexes
- Pagination
- Optimized queries

---

## NFR6 — Accessibility

Implement:

- Semantic HTML
- Keyboard navigation
- Visible focus states
- Proper color contrast
- Alt text
- Accessible forms
- ARIA only where necessary
- Reduced motion
- Proper Arabic RTL rendering

---

## NFR7 — SEO

Implement:

- Metadata
- OpenGraph
- Canonical URLs
- Sitemap
- robots.txt
- Structured data where appropriate
- SEO-friendly event/activity slugs

---

# 22. Security Requirements

The application must:

- Use Supabase Row Level Security
- Use server-side authorization
- Validate input with Zod
- Never expose service-role keys
- Never trust client-side roles
- Never allow client-side admin escalation
- Protect private member data
- Validate uploaded files
- Restrict file sizes/types
- Log important admin actions
- Prevent unauthorized payment verification
- Prevent membership approval before verified payment

---

# 23. Technology Stack

Frontend:

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Motion
- Lucide

Backend:

- Next.js Server Actions
- Route Handlers

Backend services:

- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage

Authentication:

- Google OAuth

Validation:

- Zod
- React Hook Form

Testing:

- Vitest
- Playwright

Deployment:

- GitHub
- Vercel
- Supabase

---

# 24. V1 Scope

V1 must include:

- Public homepage
- About
- Activities
- Events
- Event details
- Daily Quran Verse API integration
- Reviews
- Google authentication
- Membership application
- 50 BDT fee
- bKash payment evidence
- Nagad payment evidence
- Rocket payment evidence
- Cash payment
- Payment verification
- Membership approval
- User dashboard
- Admin dashboard
- Statistics
- User management
- Member management
- Event CRUD
- Activity CRUD
- Review moderation
- Audit logs
- Responsive UI
- SEO
- Accessibility
- Testing
- Production deployment

---

# 25. V1 Exclusions

Do NOT implement initially:

- Custom password authentication
- Payment gateway integration
- Online card payments
- Chat system
- Real-time messaging
- Complex notification system
- AI chatbot
- Member-to-member messaging
- Event attendance QR system
- Advanced membership hierarchy
- Manual Quran administration
- Unnecessary microservices

These may be considered for V2.

---

# 26. Development Principle

Build small, testable features.

Never ask an AI coding agent to build the entire application in one step.

Every phase must:

1. Read existing code.
2. Understand architecture.
3. Plan implementation.
4. Implement.
5. Run typecheck.
6. Run lint.
7. Run tests.
8. Review security.
9. Check responsive behavior.
10. Commit only after validation.
