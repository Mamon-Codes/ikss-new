-- ============================================================
-- Phase 14 — Security Audit Hardening
-- Task 1: Restrict event_materials storage SELECT
--
-- The previous policy allowed any authenticated user to download
-- any object in the event_materials bucket regardless of the parent
-- event's published state. Public reads to event materials should
-- only happen via the event_materials table (which already enforces
-- published-event visibility through RLS).
--
-- Direct storage access is now admin-only; public/authenticated
-- users must use the table-level RLS to resolve material URLs.
-- ============================================================

DROP POLICY IF EXISTS "Authenticated users or public can download event materials for published events"
    ON storage.objects;

CREATE POLICY "Admins can download event materials from storage"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'event_materials'
        AND public.is_admin()
    );

-- Keep INSERT/UPDATE/DELETE admin-only (unchanged)
-- These policies already exist from the initial schema and are
-- restricted to admins.