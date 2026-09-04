-- Add payment_numbers (JSONB) to membership_settings for admin-managed payment contacts
-- (bKash / Nagad / Rocket official numbers shown to users during checkout)

ALTER TABLE public.membership_settings
  ADD COLUMN IF NOT EXISTS payment_numbers JSONB DEFAULT NULL;

COMMENT ON COLUMN public.membership_settings.payment_numbers IS
  'JSONB map of official payment numbers, e.g. {"BKASH":"01...","NAGAD":"01...","ROCKET":"01..."}. Admin-managed, never hardcoded in UI.';
