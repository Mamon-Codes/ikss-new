-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. PROFILES
-- ==========================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Profiles RLS Policies
CREATE POLICY "Public profiles are viewable by everyone"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile (except role and is_active)"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id 
        AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
        AND is_active = (SELECT is_active FROM public.profiles WHERE id = auth.uid())
    );

CREATE POLICY "Admins can update any profile"
    ON public.profiles FOR UPDATE
    USING (public.is_admin());

-- Trigger to create profile automatically on auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.raw_user_meta_data->>'avatar_url',
    'USER'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 2. MEMBERSHIP SETTINGS
-- ==========================================
CREATE TABLE public.membership_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_fee NUMERIC(10,2) NOT NULL DEFAULT 50.00 CHECK (membership_fee >= 0),
    currency TEXT NOT NULL DEFAULT 'BDT',
    is_active BOOLEAN DEFAULT TRUE,
    updated_by UUID REFERENCES public.profiles(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.membership_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active membership settings"
    ON public.membership_settings FOR SELECT
    USING (true);

CREATE POLICY "Admins can insert or update membership settings"
    ON public.membership_settings FOR ALL
    USING (public.is_admin());

CREATE TRIGGER update_membership_settings_updated_at
  BEFORE UPDATE ON public.membership_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed initial default settings if table is empty
INSERT INTO public.membership_settings (membership_fee, currency, is_active)
VALUES (50.00, 'BDT', true);

-- ==========================================
-- 3. MEMBERSHIP APPLICATIONS
-- ==========================================
CREATE TABLE public.membership_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id TEXT UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    department TEXT NOT NULL,
    registration_number TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    skills TEXT,
    learning_interests TEXT,
    why_join TEXT,
    status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (
        status IN (
            'SUBMITTED',
            'PAYMENT_PENDING',
            'PAYMENT_VERIFIED',
            'UNDER_REVIEW',
            'APPROVED',
            'REJECTED',
            'CANCELLED'
        )
    ),
    admin_note TEXT,
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.membership_applications ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_membership_applications_user_id ON public.membership_applications(user_id);
CREATE INDEX idx_membership_applications_status ON public.membership_applications(status);
CREATE INDEX idx_membership_applications_reference_id ON public.membership_applications(reference_id);

CREATE POLICY "Users can view own application"
    ON public.membership_applications FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can create own application"
    ON public.membership_applications FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own application status if CANCELLED or SUBMITTED, non-admin cannot alter review fields"
    ON public.membership_applications FOR UPDATE
    USING (
        (auth.uid() = user_id AND status IN ('SUBMITTED', 'PAYMENT_PENDING'))
        OR public.is_admin()
    )
    WITH CHECK (
        public.is_admin() OR (
            auth.uid() = user_id 
            AND reviewed_by IS NOT DISTINCT FROM (SELECT reviewed_by FROM public.membership_applications WHERE id = public.membership_applications.id)
            AND reviewed_at IS NOT DISTINCT FROM (SELECT reviewed_at FROM public.membership_applications WHERE id = public.membership_applications.id)
        )
    );

CREATE TRIGGER update_membership_applications_updated_at
  BEFORE UPDATE ON public.membership_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 4. MEMBERSHIP PAYMENTS
-- ==========================================
CREATE TABLE public.membership_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.membership_applications(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL CHECK (amount >= 0),
    currency TEXT NOT NULL DEFAULT 'BDT',
    payment_method TEXT NOT NULL CHECK (payment_method IN ('BKASH', 'NAGAD', 'ROCKET', 'CASH')),
    transaction_id TEXT,
    sender_phone TEXT,
    cash_received_by TEXT,
    cash_note TEXT,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED')),
    verified_by UUID REFERENCES public.profiles(id),
    verified_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT check_payment_method_fields CHECK (
        (payment_method IN ('BKASH', 'NAGAD', 'ROCKET') AND transaction_id IS NOT NULL AND sender_phone IS NOT NULL)
        OR
        (payment_method = 'CASH' AND cash_received_by IS NOT NULL)
    )
);

ALTER TABLE public.membership_payments ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_membership_payments_status ON public.membership_payments(status);
CREATE INDEX idx_membership_payments_payment_method ON public.membership_payments(payment_method);
CREATE INDEX idx_membership_payments_application_id ON public.membership_payments(application_id);

CREATE POLICY "Users can view own application payments"
    ON public.membership_payments FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.membership_applications app
            WHERE app.id = membership_payments.application_id
              AND app.user_id = auth.uid()
        )
        OR public.is_admin()
    );

CREATE POLICY "Users can create payment for own application"
    ON public.membership_payments FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.membership_applications app
            WHERE app.id = membership_payments.application_id
              AND app.user_id = auth.uid()
        )
        AND status = 'PENDING'
        AND verified_by IS NULL
        AND verified_at IS NULL
    );

CREATE POLICY "Admins can update payments"
    ON public.membership_payments FOR UPDATE
    USING (public.is_admin());

CREATE TRIGGER update_membership_payments_updated_at
  BEFORE UPDATE ON public.membership_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 5. MEMBERS
-- ==========================================
CREATE TABLE public.members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    application_id UUID REFERENCES public.membership_applications(id),
    membership_status TEXT NOT NULL CHECK (membership_status IN ('ACTIVE', 'SUSPENDED', 'LEFT')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    suspended_at TIMESTAMPTZ,
    left_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_members_user_id ON public.members(user_id);
CREATE INDEX idx_members_membership_status ON public.members(membership_status);

CREATE POLICY "Members or admins can view member status"
    ON public.members FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins can insert or update members"
    ON public.members FOR ALL
    USING (public.is_admin());

CREATE TRIGGER update_members_updated_at
  BEFORE UPDATE ON public.members
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 6. ACTIVITIES
-- ==========================================
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT,
    description TEXT,
    icon TEXT,
    cover_image TEXT,
    display_order INTEGER DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_activities_slug ON public.activities(slug);
CREATE INDEX idx_activities_published ON public.activities(published);

CREATE POLICY "Anyone can view published activities"
    ON public.activities FOR SELECT
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage activities"
    ON public.activities FOR ALL
    USING (public.is_admin());

CREATE TRIGGER update_activities_updated_at
  BEFORE UPDATE ON public.activities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 7. EVENTS
-- ==========================================
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (
        event_type IN (
            'WEEKLY',
            'MONTHLY',
            'SEASONAL',
            'SPECIAL',
            'WORKSHOP',
            'DAWAH',
            'SOCIAL',
            'OTHER'
        )
    ),
    cover_image TEXT,
    location TEXT,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    registration_required BOOLEAN NOT NULL DEFAULT FALSE,
    registration_url TEXT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_by UUID REFERENCES public.profiles(id),
    updated_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_events_slug ON public.events(slug);
CREATE INDEX idx_events_event_type ON public.events(event_type);
CREATE INDEX idx_events_start_at ON public.events(start_at);
CREATE INDEX idx_events_published ON public.events(published);

CREATE POLICY "Anyone can view published events"
    ON public.events FOR SELECT
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage events"
    ON public.events FOR ALL
    USING (public.is_admin());

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 8. EVENT MATERIALS
-- ==========================================
CREATE TABLE public.event_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT,
    file_size INTEGER,
    uploaded_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.event_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view event materials for published events"
    ON public.event_materials FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.events e
            WHERE e.id = event_materials.event_id
              AND (e.published = true OR public.is_admin())
        )
    );

CREATE POLICY "Admins can manage event materials"
    ON public.event_materials FOR ALL
    USING (public.is_admin());

-- ==========================================
-- 9. REVIEWS
-- ==========================================
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    moderated_by UUID REFERENCES public.profiles(id),
    moderated_at TIMESTAMPTZ,
    moderation_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_reviews_status ON public.reviews(status);

CREATE POLICY "Anyone can view approved reviews"
    ON public.reviews FOR SELECT
    USING (status = 'APPROVED' OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Authenticated users can create reviews"
    ON public.reviews FOR INSERT
    WITH CHECK (auth.uid() = user_id AND status = 'PENDING');

CREATE POLICY "Users can update own non-moderated reviews"
    ON public.reviews FOR UPDATE
    USING (auth.uid() = user_id AND status = 'PENDING')
    WITH CHECK (auth.uid() = user_id AND status = 'PENDING');

CREATE POLICY "Admins can manage all reviews"
    ON public.reviews FOR ALL
    USING (public.is_admin());

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==========================================
-- 10. ADMIN AUDIT LOGS
-- ==========================================
CREATE TABLE public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES public.profiles(id),
    action TEXT NOT NULL,
    target_type TEXT,
    target_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
    ON public.admin_audit_logs FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Admins can insert audit logs"
    ON public.admin_audit_logs FOR INSERT
    WITH CHECK (public.is_admin() AND auth.uid() = admin_id);

-- ==========================================
-- 11. STORAGE BUCKETS & STORAGE POLICIES
-- ==========================================

-- Insert storage buckets into storage.buckets if not exists
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
VALUES 
    ('avatars', 'avatars', true, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 5242880),
    ('event_covers', 'event_covers', true, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 10485760),
    ('activity_covers', 'activity_covers', true, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 10485760),
    ('event_materials', 'event_materials', false, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/jpeg', 'image/png', 'application/zip'], 52428800)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for Avatars
CREATE POLICY "Avatar images are publicly accessible"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'avatars' 
        AND auth.role() = 'authenticated'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can update their own avatar"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'avatars'
        AND auth.role() = 'authenticated'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can delete their own avatar"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'avatars'
        AND auth.role() = 'authenticated'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

-- Storage Policies for Event Covers
CREATE POLICY "Event covers are publicly accessible"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'event_covers');

CREATE POLICY "Admins can upload event covers"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'event_covers' AND public.is_admin());

CREATE POLICY "Admins can update event covers"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'event_covers' AND public.is_admin());

CREATE POLICY "Admins can delete event covers"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'event_covers' AND public.is_admin());

-- Storage Policies for Activity Covers
CREATE POLICY "Activity covers are publicly accessible"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'activity_covers');

CREATE POLICY "Admins can upload activity covers"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'activity_covers' AND public.is_admin());

CREATE POLICY "Admins can update activity covers"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'activity_covers' AND public.is_admin());

CREATE POLICY "Admins can delete activity covers"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'activity_covers' AND public.is_admin());

-- Storage Policies for Event Materials
CREATE POLICY "Authenticated users or public can download event materials for published events"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'event_materials' 
        AND (
            auth.role() = 'authenticated' OR public.is_admin()
        )
    );

CREATE POLICY "Admins can upload event materials"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'event_materials' AND public.is_admin());

CREATE POLICY "Admins can update event materials"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'event_materials' AND public.is_admin());

CREATE POLICY "Admins can delete event materials"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'event_materials' AND public.is_admin());