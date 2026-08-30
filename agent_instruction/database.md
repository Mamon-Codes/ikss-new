# IKSS Database Specification

## 1. Database

Database:

PostgreSQL via Supabase.

All schema changes must be implemented through migrations.

Never rely on manually-created production tables.

---

# 2. Tables

The V1 database contains:

1. profiles
2. membership_applications
3. membership_payments
4. members
5. activities
6. events
7. event_materials
8. reviews
9. membership_settings
10. admin_audit_logs

There is NO quran_verses table in V1.

Daily Quran content comes from an external API.

---

# 3. profiles

```sql
profiles
---------
id UUID PRIMARY KEY
full_name TEXT
email TEXT UNIQUE NOT NULL
avatar_url TEXT
role TEXT NOT NULL
is_active BOOLEAN DEFAULT TRUE
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Allowed roles:

```text
USER
ADMIN
```

The role must never be user-controlled.

---

# 4. membership_applications

```sql
membership_applications
-----------------------
id UUID PRIMARY KEY
reference_id TEXT UNIQUE NOT NULL
user_id UUID REFERENCES profiles(id)

full_name TEXT NOT NULL
department TEXT NOT NULL
registration_number TEXT NOT NULL
phone TEXT NOT NULL
email TEXT NOT NULL

skills TEXT
learning_interests TEXT
why_join TEXT

status TEXT NOT NULL

admin_note TEXT
reviewed_by UUID REFERENCES profiles(id)
reviewed_at TIMESTAMPTZ

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Statuses:

```text
SUBMITTED
PAYMENT_PENDING
PAYMENT_VERIFIED
UNDER_REVIEW
APPROVED
REJECTED
CANCELLED
```

---

# 5. membership_payments

```sql
membership_payments
-------------------
id UUID PRIMARY KEY
application_id UUID REFERENCES membership_applications(id)

amount NUMERIC(10,2) NOT NULL
currency TEXT NOT NULL DEFAULT 'BDT'

payment_method TEXT NOT NULL

transaction_id TEXT
sender_phone TEXT

cash_received_by TEXT
cash_note TEXT

status TEXT NOT NULL DEFAULT 'PENDING'

verified_by UUID REFERENCES profiles(id)
verified_at TIMESTAMPTZ
rejection_reason TEXT

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Payment methods:

```text
BKASH
NAGAD
ROCKET
CASH
```

Payment statuses:

```text
PENDING
VERIFIED
REJECTED
```

---

# 6. Payment Validation Rules

For BKASH/NAGAD/ROCKET:

Required:

```text
transaction_id
sender_phone
```

For CASH:

Required:

```text
cash_received_by
```

The backend must reject incomplete payment records.

The client must never be allowed to set:

```text
status = VERIFIED
verified_by
verified_at
```

---

# 7. members

```sql
members
-------
id UUID PRIMARY KEY
user_id UUID UNIQUE REFERENCES profiles(id)
application_id UUID REFERENCES membership_applications(id)

membership_status TEXT NOT NULL

joined_at TIMESTAMPTZ
suspended_at TIMESTAMPTZ
left_at TIMESTAMPTZ

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Membership statuses:

```text
ACTIVE
SUSPENDED
LEFT
```

---

# 8. activities

```sql
activities
----------
id UUID PRIMARY KEY
title TEXT NOT NULL
slug TEXT UNIQUE NOT NULL
short_description TEXT
description TEXT
icon TEXT
cover_image TEXT
display_order INTEGER DEFAULT 0
published BOOLEAN DEFAULT FALSE

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

---

# 9. events

```sql
events
------
id UUID PRIMARY KEY

title TEXT NOT NULL
slug TEXT UNIQUE NOT NULL
description TEXT NOT NULL

event_type TEXT NOT NULL

cover_image TEXT

location TEXT
start_at TIMESTAMPTZ
end_at TIMESTAMPTZ

registration_required BOOLEAN DEFAULT FALSE
registration_url TEXT

published BOOLEAN DEFAULT FALSE

created_by UUID REFERENCES profiles(id)
updated_by UUID REFERENCES profiles(id)

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Event types:

```text
WEEKLY
MONTHLY
SEASONAL
SPECIAL
WORKSHOP
DAWAH
SOCIAL
OTHER
```

---

# 10. event_materials

```sql
event_materials
---------------
id UUID PRIMARY KEY

event_id UUID REFERENCES events(id) ON DELETE CASCADE

title TEXT NOT NULL
file_url TEXT NOT NULL
file_type TEXT
file_size INTEGER

uploaded_by UUID REFERENCES profiles(id)

created_at TIMESTAMPTZ
```

Allowed file types should be explicitly whitelisted.

---

# 11. reviews

```sql
reviews
-------
id UUID PRIMARY KEY

user_id UUID REFERENCES profiles(id)

rating INTEGER
review_text TEXT NOT NULL

status TEXT NOT NULL DEFAULT 'PENDING'

moderated_by UUID REFERENCES profiles(id)
moderated_at TIMESTAMPTZ
moderation_note TEXT

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

Review statuses:

```text
PENDING
APPROVED
REJECTED
```

---

# 12. membership_settings

```sql
membership_settings
-------------------
id UUID PRIMARY KEY

membership_fee NUMERIC(10,2) NOT NULL DEFAULT 50
currency TEXT NOT NULL DEFAULT 'BDT'

is_active BOOLEAN DEFAULT TRUE

updated_by UUID REFERENCES profiles(id)
updated_at TIMESTAMPTZ
```

The application must read the current fee from this table.

Do not hardcode 50 BDT in UI components.

---

# 13. admin_audit_logs

```sql
admin_audit_logs
----------------
id UUID PRIMARY KEY

admin_id UUID REFERENCES profiles(id)

action TEXT NOT NULL
target_type TEXT
target_id UUID

metadata JSONB

created_at TIMESTAMPTZ DEFAULT NOW()
```

---

# 14. Important Relationships

```text
profiles
   |
   +---- membership_applications
   |
   +---- reviews
   |
   +---- members
   |
   +---- events.created_by
   |
   +---- audit_logs
```

```text
membership_applications
   |
   +---- membership_payments
   |
   +---- members
```

```text
events
   |
   +---- event_materials
```

---

# 15. Required Indexes

Create indexes for:

```text
events.slug
events.event_type
events.start_at
events.published

activities.slug
activities.published

membership_applications.user_id
membership_applications.status
membership_applications.reference_id

membership_payments.status
membership_payments.payment_method
membership_payments.application_id

reviews.status

members.user_id
members.membership_status
```

---

# 16. Daily Quran Data

Do NOT create a Quran table for V1.

The application will retrieve a random verse through a server-side Quran API integration.

The server will cache the selected verse for the current day.

The frontend receives only the sanitized verse data required for display.

The application must gracefully handle API failures.

---

# 17. Data Privacy

The following fields are private:

- Email
- Phone
- Registration number
- Payment transaction ID
- Payment sender phone
- Cash receiver information
- Membership application details

These must never be exposed through public queries.
