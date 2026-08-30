# IKSS AI Coding Agent Rules

## 1. Read First

Before modifying code, read:

```text
PROJECT_SPEC.md
DATABASE.md
ROUTES.md
SECURITY.md
UI_UX.md
DEPLOYMENT.md
AGENT_RULES.md
```

---

# 2. Never Build Everything at Once

Work phase-by-phase.

Never generate the entire application in one operation.

---

# 3. Existing Code First

Before creating a new component:

1. Search existing components.
2. Reuse if appropriate.
3. Extend if appropriate.
4. Create a new component only when necessary.

---

# 4. Security

Never:

- Expose secrets
- Bypass RLS
- Trust client-side roles
- Allow client-side admin escalation
- Expose private user information
- Allow client-side payment verification

---

# 5. Membership

Never approve membership unless:

```text
payment.status = VERIFIED
```

This must be enforced server-side.

---

# 6. Payment

Never invent:

- bKash number
- Nagad number
- Rocket number

Use configured values.

Transaction IDs are evidence only until admin verification.

---

# 7. Quran

Do not create manual Quran management unless explicitly requested.

V1 uses an external Quran API.

Do not invent Quran verses or translations.

Do not hardcode random Quran text.

Use the API response.

Cache one daily verse.

If API failure occurs, display a graceful fallback.

---

# 8. Organization Facts

Never invent official IKSS:

- Goals
- Mission
- Activities
- Event history
- Contact information
- Payment numbers
- Leadership information

If required information is missing, use a clearly marked placeholder and report it.

---

# 9. Database

Use migrations.

Never rely on manual database changes.

Add:

- Foreign keys
- Constraints
- Indexes
- RLS policies

where appropriate.

---

# 10. TypeScript

Use strict TypeScript.

Avoid:

```text
any
```

unless there is a documented reason.

---

# 11. Validation

Use Zod for important user input.

Validation must happen on the server.

---

# 12. UI

Every major feature must support:

```text
Loading
Empty
Error
Success
```

---

# 13. Responsive Design

Every new UI feature must be tested at:

```text
360px
390px
412px
768px
1024px
1440px
```

---

# 14. Accessibility

Use:

- Semantic HTML
- Labels
- Keyboard navigation
- Focus states
- Accessible dialogs
- Alt text

---

# 15. Performance

Avoid:

- unnecessary client components
- unnecessary API calls
- large dependencies
- huge images
- repeated database queries

Prefer server components where appropriate.

---

# 16. Quran API Performance

Do not fetch a random verse on every browser request.

Use server-side daily caching.

Conceptually:

```text
Today
↓
Check cache
↓
If exists → return cached verse
↓
If missing → fetch random verse
↓
Cache until next day
```

---

# 17. Testing

After meaningful changes run:

```text
lint
typecheck
tests
```

For major user flows run E2E tests.

---

# 18. Commits

Use meaningful commits.

Examples:

```text
feat: add Google authentication
feat: add membership application
feat: add payment verification
feat: add event management
fix: prevent unverified membership approval
fix: protect admin routes
```

---

# 19. Do Not Hide Problems

If something cannot be completed safely:

Do not fake it.

Report:

```text
What failed
Why it failed
What is required
```

---

# 20. No Fake Production Data

Seed data may be used for development.

Production must not contain fake members, fake payments, or fake reviews.

---

# 21. Organizational Content

Use placeholders such as:

```text
[IKSS MISSION STATEMENT REQUIRED]
```

rather than inventing official statements.

---

# 22. Final Principle

Prefer:

```text
Simple
Secure
Maintainable
Testable
Portable
```

over:

```text
Complex
Over-engineered
Dependency-heavy
Hard to deploy
```
