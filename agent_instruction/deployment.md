# IKSS Deployment Specification

## 1. Deployment Architecture

```text
GitHub
   ↓
Vercel
   ↓
Next.js
   ↓
Supabase
   ├── PostgreSQL
   ├── Auth
   └── Storage
```

---

# 2. Frontend Hosting

Recommended initial deployment:

Vercel.

The application should remain portable enough to migrate later.

---

# 3. Database

Supabase PostgreSQL.

Use migrations.

Never manually alter production schema without a migration.

---

# 4. Authentication

Supabase Auth.

Provider:

Google OAuth.

Configure:

- Development redirect URL
- Preview redirect URL
- Production redirect URL

---

# 5. Storage

Supabase Storage.

Suggested buckets:

```text
event-images
event-materials
profile-images
```

Apply storage policies.

---

# 6. Environment Variables

Development:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
QURAN_API_KEY=
```

Only include Quran API credentials if the selected provider requires them.

Never expose server secrets using `NEXT_PUBLIC_`.

---

# 7. Production Environment

Production secrets must be configured in the hosting platform.

Do not commit:

```text
.env.local
.env.production
```

to Git.

---

# 8. CI/CD

Recommended flow:

```text
Feature branch
↓
Pull Request
↓
Checks
↓
Preview deployment
↓
Review
↓
Merge main
↓
Production deployment
```

---

# 9. Build Checks

Before production:

```text
lint
typecheck
unit tests
integration tests
E2E tests
production build
```

---

# 10. Database Migration Flow

Development:

```text
Create migration
↓
Test locally
↓
Review
↓
Apply to staging/preview
↓
Verify
↓
Apply to production
```

---

# 11. Domain

Initial:

```text
Vercel-provided domain
```

Later:

```text
Official IKSS custom domain
```

Do not make a custom domain a dependency for development.

---

# 12. Production Monitoring

Monitor:

- Build failures
- Runtime errors
- Authentication errors
- Database errors
- Storage failures
- API failures

The Daily Quran API must have graceful fallback behavior.

---

# 13. Free Deployment Principle

The initial goal is:

```text
$0/month
```

using free tiers.

However, free-tier limits and provider terms can change.

The application must therefore avoid unnecessary resource consumption.

---

# 14. External Quran API

The Quran API must be called server-side.

Use caching so that:

```text
1000 visitors
```

do not cause:

```text
1000 Quran API requests
```

for the same daily verse.

Preferred:

```text
One cached daily result
↓
Many visitors
```

---

# 15. Production Security

Before launch verify:

- No secrets in Git
- No secrets in client bundle
- RLS enabled
- Admin routes protected
- Storage policies enabled
- Google OAuth configured
- Production redirect URLs correct
- Error pages do not expose internal errors
