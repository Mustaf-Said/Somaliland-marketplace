-- Cache tables for live scores and fixtures consumed by frontend APIs.
-- Intended workflow: Vercel cron -> /api/cron/update-live-scores -> Supabase cache -> UI reads cache.

CREATE TABLE IF NOT EXISTS public.live_scores_cache (
  id TEXT PRIMARY KEY,
  match_date DATE NOT NULL,
  kickoff_time TIMESTAMPTZ,
  league TEXT,
  league_so TEXT,
  home_team TEXT,
  home_team_so TEXT,
  away_team TEXT,
  away_team_so TEXT,
  home_score INTEGER,
  away_score INTEGER,
  status TEXT,
  status_so TEXT,
  minute TEXT,
  stadium TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.fixtures_cache (
  id TEXT PRIMARY KEY,
  match_date DATE,
  kickoff_time TIMESTAMPTZ,
  league TEXT,
  league_so TEXT,
  home_team TEXT,
  home_team_so TEXT,
  away_team TEXT,
  away_team_so TEXT,
  home_score INTEGER,
  away_score INTEGER,
  status TEXT,
  status_so TEXT,
  minute TEXT,
  stadium TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_live_scores_cache_date ON public.live_scores_cache(match_date);
CREATE INDEX IF NOT EXISTS idx_live_scores_cache_kickoff ON public.live_scores_cache(kickoff_time);
CREATE INDEX IF NOT EXISTS idx_fixtures_cache_kickoff ON public.fixtures_cache(kickoff_time);

ALTER TABLE public.live_scores_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fixtures_cache ENABLE ROW LEVEL SECURITY;

-- Read access for public clients.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'live_scores_cache' AND policyname = 'Public can read live_scores_cache'
  ) THEN
    CREATE POLICY "Public can read live_scores_cache"
    ON public.live_scores_cache
    FOR SELECT
    TO public
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'fixtures_cache' AND policyname = 'Public can read fixtures_cache'
  ) THEN
    CREATE POLICY "Public can read fixtures_cache"
    ON public.fixtures_cache
    FOR SELECT
    TO public
    USING (true);
  END IF;
END $$;
