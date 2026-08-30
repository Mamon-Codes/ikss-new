# IKSS Security Specification

## 1. Security Philosophy

Security must be enforced on the server/database.

Never trust:

- Client-side role
- Client-side user ID
- Client-side membership status
- Client-side payment status
- Hidden form fields
- Frontend-only validation

---

# 2. Authentication

Use:

Supabase Auth + Google OAuth.

No custom password authentication in V1.

---

# 3. Authorization

Roles:

```text
USER
ADMIN
```

Admin access requires:

```text
authenticated session
+
profile.role = ADMIN
```

---

# 4. Row Level Security

RLS must be enabled on every application-owned table containing private or mutable data.

---

# 5. Profiles

Users can:

- Read their own profile
- Update allowed personal fields

Users cannot:

- Change their own role
- Change another user's role
- Set themselves as ADMIN

Admins can manage appropriate profile records.

---

# 6. Membership Applications

USER:

- INSERT own application
- SELECT own application
- Modify own application only where business rules allow

ADMIN:

- SELECT all
- UPDATE all
- Reject/approve

USER cannot modify:

```text
status
reviewed_by
reviewed_at
```

---

# 7. Payments

USER:

- Create payment for own application
- View own payment

ADMIN:

- View all payments
- Verify payment
- Reject payment

The client must never be able to directly set:

```text
VERIFIED
verified_by
verified_at
```

---

# 8. Membership Approval

Backend must enforce:

```text
payment.status = VERIFIED
```

before creating or activating a member.

---

# 9. Reviews

Anonymous:

- Read APPROVED reviews

Authenticated USER:

- Create own review
- View own review

ADMIN:

- Moderate
- Approve
- Reject
- Delete where necessary

---

# 10. Events

Anonymous:

- Read published events

USER:

- Read published events

ADMIN:

- Create
- Update
- Publish
- Unpublish
- Delete/archive

Unpublished events are admin-only.

---

# 11. Activities

Anonymous:

- Read published activities

ADMIN:

- Create
- Update
- Publish
- Unpublish
- Delete/archive

---

# 12. Quran API Security

The Quran API integration must run server-side.

If API credentials are required:

```text
DO NOT expose credentials through NEXT_PUBLIC_* variables.
```

Use server environment variables.

The frontend receives only sanitized verse data.

---

# 13. Environment Variables

Safe client-side values may use:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Never expose:

```text
SUPABASE_SERVICE_ROLE_KEY
QURAN_API_SECRET
```

or any equivalent secret.

---

# 14. Input Validation

All important input must be validated server-side using Zod.

Examples:

- Phone
- Registration number
- Transaction ID
- Event fields
- Review text
- File metadata

---

# 15. File Upload Security

Allowed file types must be explicitly defined.

Do not allow arbitrary executable files.

Apply:

- File type validation
- File size limits
- Storage policies
- Safe filenames
- Appropriate access control

---

# 16. Private Data

Never expose publicly:

- Email
- Phone
- Registration number
- Payment transaction ID
- Sender phone
- Membership application data

---

# 17. Admin Audit Logs

Important administrative actions must create audit records.

---

# 18. Deletion Policy

Prefer:

```text
deactivate
suspend
archive
```

over destructive deletion.

Permanent deletion should be deliberate and restricted.

---

# 19. Security Testing

Test that:

1. Anonymous user cannot access admin.
2. USER cannot access admin.
3. USER cannot change role.
4. USER cannot verify payment.
5. USER cannot approve membership.
6. USER cannot read another user's application.
7. USER cannot modify another user's review.
8. Unpublished events are not public.
9. Private member data is not publicly accessible.
10. Service-role secrets never reach the browser.
