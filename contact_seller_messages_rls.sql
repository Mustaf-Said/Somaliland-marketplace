-- Secure contact_seller_messages so only sender and recipient can read their own threads.
-- Insert stays handled by the server route using the service role key.

ALTER TABLE public.contact_seller_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_seller_messages FORCE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'contact_seller_messages'
      AND policyname = 'Users can read their own contact messages'
  ) THEN
    CREATE POLICY "Users can read their own contact messages"
      ON public.contact_seller_messages
      FOR SELECT
      TO authenticated
      USING (
        lower(coalesce(sender_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
        OR lower(coalesce(recipient_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'contact_seller_messages'
      AND policyname = 'Service role can insert contact messages'
  ) THEN
    CREATE POLICY "Service role can insert contact messages"
      ON public.contact_seller_messages
      FOR INSERT
      TO service_role
      WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'contact_seller_messages'
      AND policyname = 'Users can update their own contact messages'
  ) THEN
    CREATE POLICY "Users can update their own contact messages"
      ON public.contact_seller_messages
      FOR UPDATE
      TO authenticated
      USING (
        lower(coalesce(sender_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
        OR lower(coalesce(recipient_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
      WITH CHECK (
        lower(coalesce(sender_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
        OR lower(coalesce(recipient_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
      );
  END IF;
END $$;
