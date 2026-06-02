-- Allow users to edit, delete, and mark-as-sold their own announcements
-- regardless of status (pending, approved, or rejected).
--
-- Run in Supabase SQL Editor: Dashboard → SQL Editor → New query

-- ── UPDATE ────────────────────────────────────────────────────────────────
-- Drop any existing user-owned UPDATE policy and recreate it without a
-- status restriction so approved ads can also be edited / marked as sold.

DROP POLICY IF EXISTS "Authenticated users can update own announcements" ON public.announcements;

CREATE POLICY "Authenticated users can update own announcements"
  ON public.announcements
  FOR UPDATE
  TO authenticated
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── DELETE ────────────────────────────────────────────────────────────────
-- Same for DELETE — owner can delete regardless of status.

DROP POLICY IF EXISTS "Authenticated users can delete own announcements" ON public.announcements;

CREATE POLICY "Authenticated users can delete own announcements"
  ON public.announcements
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
