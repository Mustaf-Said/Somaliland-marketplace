-- Allow guests to create announcements, but only as pending.
-- Keep public reads limited to approved records.

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Public can read approved announcements'
  ) THEN
    CREATE POLICY "Public can read approved announcements"
      ON public.announcements
      FOR SELECT
      USING (status = 'approved');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Authenticated users can update own announcements'
  ) THEN
    CREATE POLICY "Authenticated users can update own announcements"
      ON public.announcements
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Authenticated users can delete own announcements'
  ) THEN
    CREATE POLICY "Authenticated users can delete own announcements"
      ON public.announcements
      FOR DELETE
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Authenticated users can read own announcements'
  ) THEN
    CREATE POLICY "Authenticated users can read own announcements"
      ON public.announcements
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Admins can delete announcements'
  ) THEN
    CREATE POLICY "Admins can delete announcements"
      ON public.announcements
      FOR DELETE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND lower(trim(coalesce(p.role, ''))) = 'admin'
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Guests can insert pending announcements'
  ) THEN
    CREATE POLICY "Guests can insert pending announcements"
      ON public.announcements
      FOR INSERT
      WITH CHECK (
        status = 'pending'
        AND user_id IS NULL
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Authenticated users can insert own pending announcements'
  ) THEN
    CREATE POLICY "Authenticated users can insert own pending announcements"
      ON public.announcements
      FOR INSERT
      TO authenticated
      WITH CHECK (
        status = 'pending'
        AND user_id = auth.uid()
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Admins can read all announcements'
  ) THEN
    CREATE POLICY "Admins can read all announcements"
      ON public.announcements
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND lower(trim(coalesce(p.role, ''))) = 'admin'
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'announcements'
      AND policyname = 'Admins can moderate announcements'
  ) THEN
    CREATE POLICY "Admins can moderate announcements"
      ON public.announcements
      FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND lower(trim(coalesce(p.role, ''))) = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND lower(trim(coalesce(p.role, ''))) = 'admin'
        )
      );
  END IF;
END $$;
