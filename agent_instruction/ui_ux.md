# IKSS UI/UX Architecture

## 1. Design Direction

The design should communicate:

Modern University Organization +
Subtle Islamic Identity +
Peaceful Knowledge-Oriented Experience

Avoid excessive decoration.

---

# 2. Branding

Use the official IKSS logo.

Assets:

```text
/public/branding/
```

Recommended:

```text
logo.svg
logo-light.svg
logo-dark.svg
favicon.ico
og-image.png
```

Do not invent a replacement logo.

---

# 3. Visual Language

Suggested design direction:

- Deep green
- Emerald
- Warm cream
- Off-white
- Muted gold
- Charcoal

Use design tokens.

Do not scatter arbitrary colors across components.

---

# 4. Homepage

Homepage is identity-first.

Order:

```text
Navbar

Hero

What is IKSS?

Vision & Goals

What We Do

Activities

Upcoming Events

Daily Quran Verse

Member Experiences

Why Join IKSS?

Join CTA

Footer
```

---

# 5. Hero

Must communicate:

- IKSS name
- SUST
- Short identity statement
- Primary CTA
- Secondary exploration CTA

Example:

```text
Islamic Knowledge Seekers
of SUST

Learn. Reflect. Serve. Grow.

[Explore IKSS]
[Join IKSS]
```

Final wording must be confirmed by IKSS leadership.

---

# 6. What is IKSS?

Use a short explanation rather than a huge paragraph.

Combine:

- Short description
- Visual identity
- Supporting highlights

---

# 7. Goals

Use 3–4 visual goal cards.

Possible categories:

```text
Knowledge
Character
Community
Service
```

These labels must be confirmed against actual IKSS goals before production.

---

# 8. What We Do

Show activity categories visually.

Examples:

- Knowledge
- Study
- Discussion
- Community
- Seasonal programs

Do not invent activities as official IKSS activities without confirmation.

---

# 9. Activities

Activity cards should contain:

- Icon
- Title
- Short description
- Optional image
- View details

---

# 10. Events

Event cards should contain:

- Cover image
- Event title
- Type
- Date
- Location
- Short description

Homepage shows only a limited number.

Dedicated Events page provides complete discovery.

---

# 11. Daily Quran Verse

Visual design:

```text
Quran Verse

[Arabic]

[English translation]

Surah X : Ayah Y
```

Arabic:

- RTL
- Larger size
- Comfortable line height
- Appropriate Arabic font

English:

- Smaller
- Highly readable

The verse comes from the external Quran API.

It is not manually managed by IKSS admins in V1.

---

# 12. Reviews

Use clean testimonial cards.

Only approved reviews appear publicly.

---

# 13. Join Section

Near the bottom:

```text
Ready to be part of IKSS?

[Join IKSS]
```

---

# 14. Membership Form UX

Use a multi-step form.

Step 1:

```text
Personal Information
```

Step 2:

```text
About You
```

Step 3:

```text
Membership Payment
```

Step 4:

```text
Review & Submit
```

---

# 15. Payment UX

Display:

```text
Membership Fee
50 BDT
```

Payment options:

```text
bKash
Nagad
Rocket
Cash
```

Online payment:

```text
Transaction ID
Sender Phone Number
```

Cash:

```text
Payment Received By
Optional Note
```

Explain the process clearly.

---

# 16. Payment Status

User should see:

```text
Payment Submitted
Payment Pending Verification
Payment Verified
Payment Rejected
```

---

# 17. Application Status

Use a visual progress indicator.

```text
Application
    ↓
Payment
    ↓
Verification
    ↓
Review
    ↓
Membership
```

---

# 18. Admin UI

Admin dashboard should prioritize information density without becoming visually overwhelming.

Use:

- Sidebar
- Header
- Cards
- Tables
- Filters
- Search
- Dialogs
- Confirmation dialogs

---

# 19. Responsive Design

Mobile-first.

Navigation should become a mobile drawer/menu.

Forms must be comfortable on small screens.

Tables should become cards or horizontally scrollable layouts where appropriate.

---

# 20. Animation

Use subtle animations.

Examples:

- Fade in
- Slide up
- Hover elevation
- Smooth modal
- Form transitions

Respect:

```text
prefers-reduced-motion
```

---

# 21. Accessibility

Implement:

- Semantic HTML
- Keyboard navigation
- Focus states
- Labels
- Accessible buttons
- Accessible dialogs
- Proper contrast
- Alt text
- RTL Arabic support

---

# 22. UX States

Every data-driven component should support:

```text
Loading
Success
Empty
Error
```

Example:

```text
No upcoming events yet.

Check back soon for our next activity.
```

---

# 23. Mobile Priority

Important actions must remain easy to access:

- Join IKSS
- Events
- Login
- Membership status

Avoid giant desktop-only layouts.
