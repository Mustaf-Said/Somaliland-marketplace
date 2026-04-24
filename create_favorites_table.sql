-- Favorites: each authenticated user can mark announcements as favorite.
-- Unique per (user_id, listing_id) so a user can't favorite the same listing twice.

CREATE TABLE IF NOT EXISTS public.favorites (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id bigint NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  listing_type text
);

CREATE UNIQUE INDEX IF NOT EXISTS favorites_unique_user_listing
  ON public.favorites (user_id, listing_id);

CREATE INDEX IF NOT EXISTS favorites_user_id_idx
  ON public.favorites (user_id);

CREATE INDEX IF NOT EXISTS favorites_created_at_idx
  ON public.favorites (created_at DESC);

-- Row Level Security: users can only read/insert/delete their own favorites.
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'favorites'
      AND policyname = 'Users can read their own favorites'
  ) THEN
    CREATE POLICY "Users can read their own favorites"
      ON public.favorites
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid());
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'favorites'
      AND policyname = 'Users can insert their own favorites'
  ) THEN
    CREATE POLICY "Users can insert their own favorites"
      ON public.favorites
      FOR INSERT
      TO authenticated
      WITH CHECK (user_id = auth.uid());
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'favorites'
      AND policyname = 'Users can delete their own favorites'
  ) THEN
    CREATE POLICY "Users can delete their own favorites"
      ON public.favorites
      FOR DELETE
      TO authenticated
      USING (user_id = auth.uid());
  END IF;
END $$;
