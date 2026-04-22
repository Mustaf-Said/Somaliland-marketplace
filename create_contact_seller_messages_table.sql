-- Store contact-seller sends and prevent duplicate sends per sender/seller/listing.

CREATE TABLE IF NOT EXISTS public.contact_seller_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  listing_id bigint NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  recipient_email text NOT NULL,
  sender_identity text NOT NULL,
  sender_email text,
  message_preview text
);

CREATE UNIQUE INDEX IF NOT EXISTS contact_seller_messages_unique_sender_listing_recipient
  ON public.contact_seller_messages (listing_id, recipient_email, sender_identity);

CREATE INDEX IF NOT EXISTS contact_seller_messages_created_at_idx
  ON public.contact_seller_messages (created_at DESC);
