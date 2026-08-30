# IKSS Route Map

## Public Routes

### `/`

Homepage.

Sections:

- Hero
- What is IKSS?
- Vision and Goals
- What We Do
- Activities
- Upcoming Events
- Daily Quran Verse
- Reviews
- Why Join IKSS?
- Join CTA

---

### `/about`

Detailed IKSS information.

---

### `/activities`

List all published activities.

---

### `/activities/[slug]`

Activity details.

---

### `/events`

Event discovery page.

Filters:

- All
- Upcoming
- Weekly
- Monthly
- Seasonal
- Special
- Past

---

### `/events/[slug]`

Detailed event page.

Includes:

- Title
- Description
- Image
- Date
- Time
- Location
- Registration
- Materials
- Share options

---

### `/reviews`

Public approved reviews.

Authenticated users can access review submission UI.

---

### `/contact`

IKSS contact/social information.

---

### `/join`

Membership entry point.

Unauthenticated users are redirected to Google login before application submission.

---

# Authentication Routes

### `/login`

Google login.

### `/auth/callback`

OAuth callback.

### `/auth/error`

Authentication error page.

---

# User Routes

### `/dashboard`

User dashboard.

### `/dashboard/profile`

Profile.

### `/dashboard/membership`

Membership application and status.

### `/dashboard/reviews`

User review management.

---

# Admin Routes

All `/admin/*` routes require:

```text
Authenticated
AND
role = ADMIN
```

---

### `/admin`

Admin overview.

---

### `/admin/users`

User management.

---

### `/admin/applications`

Membership applications.

---

### `/admin/applications/[id]`

Application details.

Includes:

- Applicant information
- Payment
- Application status
- Verification
- Approval/rejection

---

### `/admin/payments`

Payment verification queue.

---

### `/admin/members`

Member management.

---

### `/admin/events`

Event management.

---

### `/admin/events/new`

Create event.

---

### `/admin/events/[id]/edit`

Edit event.

---

### `/admin/activities`

Activity management.

---

### `/admin/reviews`

Review moderation.

---

### `/admin/settings`

Membership fee and other system settings.

---

### `/admin/audit-logs`

Administrative audit history.

---

# API / Server Operations

Prefer Server Actions for internal mutations.

Examples:

```text
createMembershipApplication
submitPayment
verifyPayment
rejectPayment
approveMembership
rejectMembership
createEvent
updateEvent
deleteEvent
createActivity
updateActivity
deleteActivity
moderateReview
```

Use Route Handlers when an HTTP endpoint is genuinely required.

---

# Quran API

Daily Quran retrieval must happen server-side.

Example logical operation:

```text
getDailyQuranVerse()
```

The browser should not directly hold private API credentials.
