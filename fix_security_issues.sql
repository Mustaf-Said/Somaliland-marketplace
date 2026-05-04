-- ===================================================================
-- SECURITY FIX: fix_security_issues.sql
-- Run in Supabase SQL Editor (Dashboard → SQL Editor → New query)
--
-- Covers:
--   1. Profiles — drop open USING(true) SELECT policy; restore admin
--      access using a SECURITY DEFINER function (no recursion)
--   2. Job ads — add status column; restrict public reads to approved
--   3. Announcements — collapse 3 overlapping SELECT policies into 1
-- ===================================================================

-- ----------------------------------------------------------------
-- SHARED HELPER: is_admin()
-- SECURITY DEFINER lets this bypass RLS on profiles so it can safely
-- check the caller's role without causing infinite recursion.
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND lower(trim(coalesce(role, ''))) = 'admin'
  );
$$;

-- ================================================================
-- FIX 1: PROFILES — remove open policy; re-add admin access safely
-- ================================================================

-- Drop any open/catch-all SELECT policy that exposes all rows
DROP POLICY IF EXISTS "Anyone can view profiles"                    ON public.profiles;
DROP POLICY IF EXISTS "Public can view profiles"                    ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for all users"            ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for authenticated users"  ON public.profiles;

-- Drop the old recursive admin policies (already removed in fix_infinite_recursion.sql,
-- but dropping again here is a safe no-op)
DROP POLICY IF EXISTS "Admins can read all profiles"   ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

-- Re-add admin SELECT using the non-recursive helper
CREATE POLICY "Admins can read all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Re-add admin UPDATE using the non-recursive helper
CREATE POLICY "Admins can update all profiles"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ================================================================
-- FIX 2: JOB ADS — status column + approved-only public SELECT
-- ================================================================

-- Add status to job_ads (no-op if the column already exists)
ALTER TABLE public.job_ads
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'approved', 'rejected'));

-- Add status to job_seeker_ads (no-op if the column already exists)
ALTER TABLE public.job_seeker_ads
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'approved', 'rejected'));

-- Drop the open policies
DROP POLICY IF EXISTS "Anyone can view job_ads"        ON public.job_ads;
DROP POLICY IF EXISTS "Anyone can view job_seeker_ads" ON public.job_seeker_ads;

-- ---- job_ads ----

-- Public (anon + authenticated) only sees approved ads
CREATE POLICY "Public can view approved job_ads"
  ON public.job_ads
  FOR SELECT
  USING (status = 'approved');

-- Owners always see their own ads regardless of status
CREATE POLICY "Users can view own job_ads"
  ON public.job_ads
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins see everything
CREATE POLICY "Admins can view all job_ads"
  ON public.job_ads
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Admins can approve/reject
CREATE POLICY "Admins can moderate job_ads"
  ON public.job_ads
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- job_seeker_ads ----

CREATE POLICY "Public can view approved job_seeker_ads"
  ON public.job_seeker_ads
  FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Users can view own job_seeker_ads"
  ON public.job_seeker_ads
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all job_seeker_ads"
  ON public.job_seeker_ads
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can moderate job_seeker_ads"
  ON public.job_seeker_ads
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ================================================================
-- FIX 3: ANNOUNCEMENTS — collapse 3 overlapping SELECT policies → 1
-- ================================================================
-- Before: "Public can read approved"  +  "Authenticated users can read own"
--         + "Admins can read all" → three separate policies all granting SELECT,
--         evaluated as OR → redundant work on every query.
--
-- After: one policy that expresses the same three cases in a single USING clause.

DROP POLICY IF EXISTS "Public can read approved announcements"      ON public.announcements;
DROP POLICY IF EXISTS "Authenticated users can read own announcements" ON public.announcements;
DROP POLICY IF EXISTS "Admins can read all announcements"           ON public.announcements;

-- Unified SELECT: approved rows (anyone), or the row belongs to the caller, or caller is admin
-- For anon callers: auth.uid() is NULL so the middle clause is NULL (falsy) and is_admin()
-- returns false — only the status = 'approved' branch applies. Correct.
CREATE POLICY "Select announcements"
  ON public.announcements
  FOR SELECT
  USING (
    status = 'approved'
    OR auth.uid() = user_id
    OR public.is_admin()
  );

-- ================================================================
-- VERIFY (run these SELECT statements afterwards to confirm)
-- ================================================================
-- SELECT policyname, cmd, roles, qual
--   FROM pg_policies
--  WHERE tablename = 'profiles'
--  ORDER BY policyname;
--
-- SELECT policyname, cmd, roles, qual
--   FROM pg_policies
--  WHERE tablename IN ('job_ads', 'job_seeker_ads')
--  ORDER BY tablename, policyname;
--
-- SELECT policyname, cmd, roles, qual
--   FROM pg_policies
--  WHERE tablename = 'announcements'
--  ORDER BY policyname;
