-- ===================================================================
-- Allow opinion posts in articles category check
-- ===================================================================
-- Run this in Supabase SQL Editor once.
-- ===================================================================

ALTER TABLE public.articles
DROP CONSTRAINT IF EXISTS articles_category_check;

ALTER TABLE public.articles
ADD CONSTRAINT articles_category_check
CHECK (category IN ('world', 'sport', 'local', 'opinion', 'opinion_pending'));
