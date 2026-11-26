-- ============================================================
-- Membership Schema Migration
-- Phase 8/9/10: Membership Application + Payment + Approval
-- ============================================================

-- Membership settings (fee configuration)
CREATE TABLE IF NOT EXISTS membership_settings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_fee numeric(10,2) NOT NULL DEFAULT 100.00,
  currency    text NOT NULL DEFAULT 'BDT',
  is_active   boolean NOT NULL DEFAULT true,
  updated_by  uuid REFERENCES profiles(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Insert default settings row
INSERT INTO membership_settings (membership_fee, currency, is_active)
VALUES (100.00, 'BDT', true)
ON CONFLICT DO NOTHING;

-- Membership applications
CREATE TABLE IF NOT EXISTS membership_applications (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id         text UNIQUE NOT NULL,
  user_id              uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name            text NOT NULL,
  department           text NOT NULL,
  registration_number  text NOT NULL,
  phone                text NOT NULL,
  email                text NOT NULL,
  skills               text,
  learning_interests   text,
  why_join             text,
  status               text NOT NULL DEFAULT 'SUBMITTED'
                        CHECK (status IN (
                          'SUBMITTED','PAYMENT_PENDING','PAYMENT_VERIFIED',
                          'UNDER_REVIEW','APPROVED','REJECTED','CANCELLED'
                        )),
  admin_note           text,
  reviewed_by          uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at          timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- Membership payments
CREATE TABLE IF NOT EXISTS membership_payments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id    uuid NOT NULL REFERENCES membership_applications(id) ON DELETE CASCADE,
  amount            numeric(10,2) NOT NULL,
  currency          text NOT NULL DEFAULT 'BDT',
  payment_method    text NOT NULL
                      CHECK (payment_method IN ('BKASH','NAGAD','ROCKET','CASH')),
  transaction_id    text,
  sender_phone      text,
  cash_received_by  text,
  cash_note         text,
  status            text NOT NULL DEFAULT 'PENDING'
                      CHECK (status IN ('PENDING','VERIFIED','REJECTED')),
  verified_by       uuid REFERENCES profiles(id) ON DELETE SET NULL,
  verified_at       timestamptz,
  rejection_reason  text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- Members table (created upon approval)
CREATE TABLE IF NOT EXISTS members (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  application_id     uuid REFERENCES membership_applications(id) ON DELETE SET NULL,
  membership_status  text NOT NULL DEFAULT 'ACTIVE'
                       CHECK (membership_status IN ('ACTIVE','SUSPENDED','LEFT')),
  joined_at          timestamptz NOT NULL DEFAULT now(),
  suspended_at       timestamptz,
  left_at            timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

-- ─── updated_at triggers ─────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS membership_applications_updated_at ON membership_applications;
CREATE TRIGGER membership_applications_updated_at
  BEFORE UPDATE ON membership_applications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS membership_payments_updated_at ON membership_payments;
CREATE TRIGGER membership_payments_updated_at
  BEFORE UPDATE ON membership_payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS members_updated_at ON members;
CREATE TRIGGER members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── Row Level Security ──────────────────────────────────────────────────────

ALTER TABLE membership_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- membership_settings: anyone can read active settings
DROP POLICY IF EXISTS "membership_settings_read" ON membership_settings;
CREATE POLICY "membership_settings_read" ON membership_settings
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "membership_settings_admin_all" ON membership_settings;
CREATE POLICY "membership_settings_admin_all" ON membership_settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- membership_applications: users see their own; admins see all
DROP POLICY IF EXISTS "applications_own_read" ON membership_applications;
CREATE POLICY "applications_own_read" ON membership_applications
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "applications_own_insert" ON membership_applications;
CREATE POLICY "applications_own_insert" ON membership_applications
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "applications_admin_all" ON membership_applications;
CREATE POLICY "applications_admin_all" ON membership_applications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- membership_payments: users see their own payment via application; admins see all
DROP POLICY IF EXISTS "payments_own_read" ON membership_payments;
CREATE POLICY "payments_own_read" ON membership_payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM membership_applications a
      WHERE a.id = membership_payments.application_id
        AND a.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "payments_own_insert" ON membership_payments;
CREATE POLICY "payments_own_insert" ON membership_payments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM membership_applications a
      WHERE a.id = membership_payments.application_id
        AND a.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "payments_admin_all" ON membership_payments;
CREATE POLICY "payments_admin_all" ON membership_payments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- members: users see their own record; admins see all
DROP POLICY IF EXISTS "members_own_read" ON members;
CREATE POLICY "members_own_read" ON members
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "members_admin_all" ON members;
CREATE POLICY "members_admin_all" ON members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_applications_user_id ON membership_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON membership_applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_reference ON membership_applications(reference_id);
CREATE INDEX IF NOT EXISTS idx_payments_application_id ON membership_payments(application_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON membership_payments(status);
CREATE INDEX IF NOT EXISTS idx_members_user_id ON members(user_id);