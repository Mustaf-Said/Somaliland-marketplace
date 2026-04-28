-- ===================================================================
-- FIX: Allow "wanted" as listing_type in announcements
-- ===================================================================
-- Error solved:
-- new row for relation "announcements" violates check constraint
-- "listing_type_check" (23514)
--
-- Run this in Supabase SQL Editor.
-- ===================================================================

ALTER TABLE public.announcements
DROP CONSTRAINT IF EXISTS listing_type_check;

ALTER TABLE public.announcements
ADD CONSTRAINT listing_type_check
CHECK (listing_type IN ('sell', 'rent', 'wanted'));

-- Verification: should return the new constraint definition
SELECT
  conname AS constraint_name,
  pg_get_constraintdef(c.oid) AS definition
FROM pg_constraint c
JOIN pg_class t ON c.conrelid = t.oid
JOIN pg_namespace n ON t.relnamespace = n.oid
WHERE n.nspname = 'public'
  AND t.relname = 'announcements'
  AND conname = 'listing_type_check';
