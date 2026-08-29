# IKSS UI/UX Architecture (Updated)

> This version replaces the old "loose color list" theme approach with a proper, maintainable **design token system**. Every color, spacing, radius, shadow, and font used anywhere in the product must come from this token set. No component should hardcode a raw hex value or an arbitrary Tailwind color (e.g. `text-green-700`, `bg-[#123456]`) — it must reference a token (e.g. `bg-primary`, `text-foreground-muted`).

---

## 1. Design Direction

The design should communicate:

```
Modern University Organization
+
Subtle Islamic Identity
+
Peaceful, Knowledge-Oriented Experience
```

Avoid excessive decoration, heavy patterns, or literal "mosque-brochure" styling. The Islamic identity should be felt through color, calm rhythm, typography and restraint — not through decorative motifs plastered on every section.

---

## 2. Branding

Use the official IKSS logo. Do not invent a replacement logo.

```
/public/branding/
  logo.svg
  logo-light.svg
  logo-dark.svg
  favicon.ico
  og-image.png
```

The logo's own colors are the seed for the primary brand hue defined in the token system below — the token system must be tuned to match the logo, not the other way around.

---

## 3. Design Token System (Theme Structure)

This is the single source of truth for visual style. Implement as CSS variables (`globals.css`) mapped into Tailwind via `tailwind.config.ts`, so every utility class resolves to a token, not a raw value.

### 3.1 Token Architecture (3 layers)

```
Layer 1 — Primitives      (raw color/number scales, no meaning attached)
Layer 2 — Semantic tokens (meaning attached: "primary", "surface", "danger")
Layer 3 — Component tokens (optional, only when a component needs
                             a value the semantic layer doesn't cover)
```

Components must only ever consume **Layer 2 or Layer 3** tokens. Layer 1 primitives are never referenced directly in component code — they only exist to build Layer 2.

This 3-layer structure is what makes theming maintainable: dark mode, seasonal accents, or a future rebrand only require editing Layer 1/2 mappings, never touching component files.

### 3.2 Layer 1 — Color Primitives

```css
/* Emerald (primary brand hue) */
--emerald-50:  #f1f8f4;
--emerald-100: #dcece1;
--emerald-200: #b7d8c5;
--emerald-300: #8cbfa4;
--emerald-400: #5c9d7d;
--emerald-500: #2f7a5c;
--emerald-600: #1f5f47;   /* primary brand anchor */
--emerald-700: #184a38;
--emerald-800: #123529;
--emerald-900: #0b241c;

/* Gold (accent, used sparingly) */
--gold-100: #faf1da;
--gold-200: #f2e0ac;
--gold-300: #e6c876;
--gold-400: #d4af5a;      /* accent anchor */
--gold-500: #b8933f;
--gold-600: #93752f;

/* Cream / neutral warm base */
--cream-50:  #fffdf8;
--cream-100: #fbf7ee;
--cream-200: #f4ecd9;      /* light-mode base surface */
--cream-300: #e9dfc4;

/* Charcoal / neutral ink scale */
--charcoal-50:  #f4f5f4;
--charcoal-100: #e4e6e4;
--charcoal-300: #a9afa9;
--charcoal-500: #6b716b;
--charcoal-700: #3c413d;
--charcoal-800: #262a26;
--charcoal-900: #141714;   /* dark-mode base surface */

/* Status primitives */
--red-500:    #c0392b;   /* rejected / error */
--amber-500:  #c98a1f;   /* pending / warning */
--blue-500:   #2f6f9e;   /* informational */
--green-500:  #2f7a5c;   /* verified / success — reuses emerald-500 */
```

### 3.3 Layer 2 — Semantic Tokens (what components actually use)

```css
:root {
  /* Surfaces */
  --background:            var(--cream-100);
  --surface:                #ffffff;
  --surface-muted:          var(--cream-200);
  --surface-elevated:       #ffffff;         /* cards, modals */
  --border:                 var(--charcoal-100);
  --border-strong:          var(--charcoal-300);

  /* Text */
  --foreground:              var(--charcoal-900);
  --foreground-muted:        var(--charcoal-500);
  --foreground-on-primary:   #ffffff;
  --foreground-on-accent:    var(--charcoal-900);

  /* Brand */
  --primary:                 var(--emerald-600);
  --primary-hover:           var(--emerald-700);
  --primary-muted:           var(--emerald-50);
  --accent:                  var(--gold-400);
  --accent-hover:            var(--gold-500);
  --accent-muted:            var(--gold-100);

  /* Status (used consistently for payment/membership states) */
  --status-pending:          var(--amber-500);
  --status-pending-bg:       #fbf1de;
  --status-verified:         var(--green-500);
  --status-verified-bg:      var(--emerald-50);
  --status-rejected:         var(--red-500);
  --status-rejected-bg:      #fbe9e6;
  --status-info:             var(--blue-500);
  --status-info-bg:          #e8f1f7;

  /* Focus / interaction */
  --ring:                    var(--emerald-500);
  --overlay:                 rgba(11, 36, 28, 0.55); /* modal backdrop, tinted not pure black */
}

.dark {
  --background:              var(--charcoal-900);
  --surface:                 var(--charcoal-800);
  --surface-muted:           #1c201d;
  --surface-elevated:        #202520;
  --border:                  var(--charcoal-700);
  --border-strong:           var(--charcoal-500);

  --foreground:               var(--cream-100);
  --foreground-muted:         var(--charcoal-300);
  --foreground-on-primary:    #ffffff;
  --foreground-on-accent:     var(--charcoal-900);

  --primary:                  var(--emerald-500);
  --primary-hover:            var(--emerald-400);
  --primary-muted:            #16281f;
  --accent:                   var(--gold-400);
  --accent-hover:             var(--gold-300);
  --accent-muted:             #2a2412;

  --status-pending-bg:        #2c2311;
  --status-verified-bg:       #10251c;
  --status-rejected-bg:       #2b1815;
  --status-info-bg:           #142430;
}
```

Dark mode is optional for V1 launch, but the token file must be built with both from day one — retrofitting dark mode later is exactly the kind of rework this token system exists to prevent.

### 3.4 Typography Tokens

```css
--font-sans:    "Inter", ui-sans-serif, system-ui, sans-serif;   /* UI + English body */
--font-display: "Fraunces", Georgia, serif;                       /* headings, hero */
--font-arabic:  "Noto Naskh Arabic", "Amiri", serif;               /* Quran verse only */

--text-xs:    0.75rem;   /* 12px */
--text-sm:    0.875rem;  /* 14px */
--text-base:  1rem;      /* 16px */
--text-lg:    1.125rem;  /* 18px */
--text-xl:    1.25rem;   /* 20px */
--text-2xl:   1.5rem;    /* 24px */
--text-3xl:   1.875rem;  /* 30px */
--text-4xl:   2.25rem;   /* 36px */
--text-5xl:   3rem;      /* 48px, hero headline only */
```

Rules:
- `--font-display` is used only for section headings and the hero — never for body copy or UI labels.
- `--font-arabic` is used only for Quran verse text, with `line-height: 2` minimum and `dir="rtl"`.
- Body copy always uses `--font-sans` at `--text-base` or `--text-lg`, never smaller than `--text-sm` for readable paragraphs.

### 3.5 Spacing, Radius, Shadow, Motion Tokens

```css
/* Spacing scale (4px base unit) */
--space-1: 0.25rem;  --space-2: 0.5rem;   --space-3: 0.75rem;
--space-4: 1rem;     --space-6: 1.5rem;   --space-8: 2rem;
--space-12: 3rem;    --space-16: 4rem;    --space-24: 6rem;

/* Radius */
--radius-sm: 0.375rem;   /* inputs, badges */
--radius-md: 0.625rem;   /* buttons, small cards */
--radius-lg: 1rem;       /* cards, modals */
--radius-full: 9999px;   /* pills, avatars */

/* Shadow (soft, never harsh) */
--shadow-sm: 0 1px 2px rgba(11, 36, 28, 0.06);
--shadow-md: 0 4px 12px rgba(11, 36, 28, 0.08);
--shadow-lg: 0 12px 32px rgba(11, 36, 28, 0.12);

/* Motion */
--ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
--duration-fast: 150ms;
--duration-base: 250ms;
--duration-slow: 400ms;
```

### 3.6 Enforcement Rule

- Tailwind config must map every one of the semantic tokens above (`bg-primary`, `text-foreground-muted`, `border-border`, `shadow-md`, `rounded-lg`, etc.).
- Code review / lint should reject raw hex codes or default Tailwind palette classes (`bg-green-700`, `text-gray-500`, `#1f5f47`) inside `components/` and `app/`. The only place primitive values are allowed to exist is the token definition file itself.
- Any new color introduced later (e.g. a "verified" badge tint) must be added as a new **semantic** token, not inlined into the component that needed it.

---

## 4. Homepage

Homepage is identity-first.

```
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

Alternating section backgrounds should strictly alternate between `--background` and `--surface-muted` (never introduce a third off-token background) so the page has visual rhythm without extra colors.

---

## 5. Hero

Must communicate:

- IKSS name
- SUST
- Short identity statement
- Primary CTA
- Secondary exploration CTA

```
Islamic Knowledge Seekers
of SUST

Learn. Reflect. Serve. Grow.

[Explore IKSS]   [Join IKSS]
```

Styling:
- Headline uses `--font-display` at `--text-5xl` (scale down to `--text-3xl` on 360–412px).
- Background uses `--background`, with an optional very low-opacity geometric motif (max 6% opacity) — never a busy pattern.
- Primary CTA (`Join IKSS`) uses `--primary` fill; secondary CTA (`Explore IKSS`) uses an outline/ghost style with `--border-strong`.

Final wording must be confirmed by IKSS leadership.

---

## 6. What is IKSS?

Short explanation, not a large paragraph. Combine short description + supporting highlight chips (each chip = `--surface-muted` background, `--radius-full`).

---

## 7. Goals

3–4 visual goal cards:

```
Knowledge
Character
Community
Service
```

Card styling: `--surface-elevated`, `--radius-lg`, `--shadow-sm` at rest → `--shadow-md` on hover, icon tinted `--primary`.

These labels must be confirmed against actual IKSS goals before production.

---

## 8. What We Do

Show activity categories visually (Knowledge, Study, Discussion, Community, Seasonal programs). Same card token treatment as Section 7 for visual consistency — do not introduce a second card style.

Do not invent activities as official IKSS activities without confirmation.

---

## 9. Activities

Activity cards:

- Icon (tinted `--primary`)
- Title (`--font-sans`, `--text-lg`, semibold)
- Short description (`--foreground-muted`)
- Optional image (`--radius-lg` on the image itself)
- "View details" link (`--accent` underline on hover, not a full button)

---

## 10. Events

Event cards:

- Cover image (16:9, `--radius-lg`)
- Event title
- Type badge (pill, uses the relevant status token if it maps to one, otherwise `--primary-muted` background + `--primary` text)
- Date (icon + `--foreground-muted`)
- Location (icon + `--foreground-muted`)
- Short description

Homepage shows a limited number (max 3). Dedicated Events page provides full discovery, filterable by type.

---

## 11. Daily Quran Verse

```
Quran Verse

[Arabic]

[English translation]

Surah X : Ayah Y
```

Container: `--surface-elevated`, `--radius-lg`, `--shadow-sm`, generous padding (`--space-8`+), centered, visually the calmest section on the page — no card hover animation here.

Arabic:
- `dir="rtl"`, `--font-arabic`
- Size: `--text-2xl` to `--text-3xl`
- `line-height: 2`

English translation:
- `--font-sans`, `--text-base`, `--foreground-muted`

Reference line (`Surah X : Ayah Y`):
- `--text-sm`, `--accent` color, letter-spacing slightly increased

Loading / error state must reuse the same container shape (skeleton, then graceful fallback message) so the section never collapses or jumps.

The verse comes from the external Quran API. It is not manually managed by IKSS admins in V1.

---

## 12. Reviews

Clean testimonial cards: `--surface-elevated`, `--radius-lg`, subtle quote-mark glyph in `--accent-muted`, avatar (or initials badge using `--primary-muted` background), name, department, rating (if used) in `--accent`.

Only approved reviews appear publicly.

---

## 13. Join Section

Near the bottom, high-contrast band using `--primary` as background and `--foreground-on-primary` as text, to visually mark this as the page's final conversion point:

```
Ready to be part of IKSS?

[Join IKSS]
```

---

## 14. Membership Form UX

Multi-step form with a persistent step indicator (see Section 17 pattern).

```
Step 1 — Personal Information
Step 2 — About You
Step 3 — Membership Payment
Step 4 — Review & Submit
```

Active step: `--primary`. Completed step: `--primary` filled with a check icon. Upcoming step: `--border-strong` outline only, `--foreground-muted` text.

---

## 15. Payment UX

```
Membership Fee
50 BDT
```

Payment options rendered as selectable tiles (not a plain dropdown), each with its own recognizable brand-safe icon and a selected state using `--primary` border + `--primary-muted` background:

```
bKash   Nagad   Rocket   Cash
```

Online payment (bKash / Nagad / Rocket):

```
Transaction ID
Sender Phone Number
```

Cash:

```
Payment Received By
Optional Note
```

Explain the process clearly directly above the form fields, not in a separate help page.

---

## 16. Payment Status

Status pill component — this is the canonical mapping every part of the app (dashboard, admin table, application detail) must reuse:

| State | Token background | Token text | Icon |
|---|---|---|---|
| Payment Submitted | `--status-info-bg` | `--status-info` | clock |
| Pending Verification | `--status-pending-bg` | `--status-pending` | hourglass |
| Payment Verified | `--status-verified-bg` | `--status-verified` | check-circle |
| Payment Rejected | `--status-rejected-bg` | `--status-rejected` | x-circle |

No component should invent its own color for a status badge — it must reference this table.

---

## 17. Application Status

Visual progress indicator, horizontal on desktop / tablet, vertical on mobile:

```
Application → Payment → Verification → Review → Membership
```

Same completed/active/upcoming token treatment as Section 14's step indicator — both must be built as the same shared `<Stepper>` component so they never visually drift apart.

---

## 18. Admin UI

Admin dashboard should prioritize information density without becoming visually overwhelming.

- **Sidebar**: `--surface`, active item uses `--primary-muted` background + `--primary` text + left accent bar in `--primary`.
- **Header**: `--surface`, bottom border `--border`.
- **Cards / stat tiles**: `--surface-elevated`, `--radius-lg`, `--shadow-sm`; the numeric value in `--font-display` for emphasis, label in `--foreground-muted`.
- **Tables**: header row `--surface-muted` background, row hover `--surface-muted`, dividers `--border`.
- **Filters / search**: inputs follow the standard form-field tokens (Section 21).
- **Dialogs / confirmation dialogs**: `--surface-elevated`, `--overlay` backdrop, destructive confirm buttons use `--status-rejected`.

Admin surfaces reuse every token from Section 3 — there is no separate "admin theme."

---

## 19. Responsive Design

Mobile-first. Navigation becomes a mobile drawer/menu below the `md` breakpoint.

Forms must be comfortable on small screens: full-width fields, `--space-4` vertical rhythm between fields, minimum 44px tap targets.

Tables become stacked cards or horizontally scrollable layouts on small screens — never shrink text below `--text-sm` to force-fit a table.

---

## 20. Animation

Use `--duration-fast` / `--duration-base` and `--ease-standard` for all motion.

Examples:

- Fade in on section reveal (`--duration-slow`, once, on scroll into view)
- Slide up for cards entering
- Hover elevation: `--shadow-sm` → `--shadow-md`, `--duration-fast`
- Modal enter/exit: fade + scale 0.98 → 1
- Form step transitions: horizontal slide, `--duration-base`

Always respect:

```css
@media (prefers-reduced-motion: reduce) {
  /* disable non-essential transform/opacity animations */
}
```

---

## 21. Form Fields (shared component tokens)

To keep every form in the app consistent (membership form, review form, admin settings, login), all inputs share one definition:

```
Default:   border var(--border), bg var(--surface), text var(--foreground)
Hover:     border var(--border-strong)
Focus:     border var(--primary), ring 2px var(--ring)
Error:     border var(--status-rejected), helper text var(--status-rejected)
Disabled:  bg var(--surface-muted), text var(--foreground-muted), no pointer
Radius:    var(--radius-md)
```

Labels: `--text-sm`, `--foreground-muted`, medium weight, positioned above the field (never inline placeholder-only labels).

---

## 22. Accessibility

Implement:

- Semantic HTML
- Keyboard navigation
- Visible focus states (always `--ring`, never suppressed)
- Labels on every input
- Accessible buttons and dialogs (focus trap, `Escape` to close, return focus on close)
- Color contrast: all `--foreground`/`--background` pairs and status token pairs must meet WCAG AA (4.5:1 body text, 3:1 large text) — verify this specifically for `--accent` (gold) on light backgrounds, which is the token most likely to fail contrast if used for body text; gold is for accents and small highlights only, never for paragraph text.
- Alt text on all images
- RTL support for Arabic verse content specifically (`dir="rtl"` scoped to that element, not the whole page)

---

## 23. UX States

Every data-driven component must support all four states, each with defined token usage:

```
Loading   → skeleton shapes using var(--surface-muted)
Success   → normal content
Empty     → icon (var(--foreground-muted)) + one-line message + optional CTA
Error     → icon (var(--status-rejected)) + message + retry action
```

Example empty state:

```
No upcoming events yet.
Check back soon for our next activity.
```

---

## 24. Mobile Priority

Important actions must remain reachable within one thumb-reach zone on mobile:

- Join IKSS
- Events
- Login
- Membership status

Avoid giant desktop-only hero layouts or oversized imagery that pushes these actions below the fold on 360–412px screens.

---

## 25. Change Log (for future edits to this document)

Any future visual change must be made **only** in Section 3 (Design Tokens). Sections 4–24 describe layout and behavior, not raw colors — if a section ever starts naming a hex code or a raw Tailwind color class again, that's a signal this document has drifted from the token system and needs to be corrected back to referencing tokens.