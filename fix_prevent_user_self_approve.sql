-- SECURITY FIX: prevent regular users from self-approving their own announcements.
-- Owners may still edit any field (title, price, details, is_sold, etc.)
-- but cannot change the `status` column — only admins can do that.
--
-- Run in Supabase SQL Editor: Dashboard → SQL Editor → New query

-- ── Helper: read current status without RLS (avoids recursion) ───────────
CREATE OR REPLACE FUNCTION public.get_announcement_status(ann_id bigint)
  RETURNS text
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path = public
AS $$
  SELECT status FROM public.announcements WHERE id = ann_id;
$$;

-- ── Rebuild the owner UPDATE policy with the status-lock ─────────────────
DROP POLICY IF EXISTS "Authenticated users can update own announcements" ON public.announcements;

CREATE POLICY "Authenticated users can update own announcements"
  ON public.announcements
  FOR UPDATE
  TO authenticated
  -- USING  : old row must belong to the caller
  USING (auth.uid() = user_id)
  -- WITH CHECK : new row must still belong to the caller AND
  --             non-admins cannot change the status field
  WITH CHECK (
    auth.uid() = user_id
    AND (
      public.is_admin()
      OR status = public.get_announcement_status(id)
    )
  );
