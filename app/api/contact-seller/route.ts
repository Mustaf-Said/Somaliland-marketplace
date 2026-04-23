import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";

type ContactPayload = {
  listingId?: number;
  message?: string;
  senderEmail?: string | null;
  senderUserId?: string | null;
  recipientEmail?: string | null;
};

function getContactEmail(details: unknown): string | null {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return null;
  }

  const candidate = (details as Record<string, unknown>).contact_email;
  if (typeof candidate !== "string") {
    return null;
  }

  const email = candidate.trim();
  return email.length > 0 ? email : null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactPayload;
    const listingId = Number(body.listingId);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const senderEmail = typeof body.senderEmail === "string" ? body.senderEmail.trim() : "";
    const senderUserId = typeof body.senderUserId === "string" ? body.senderUserId.trim() : "";
    const requestedRecipientEmail = typeof body.recipientEmail === "string" ? body.recipientEmail.trim() : "";

    if (!Number.isFinite(listingId) || listingId <= 0) {
      return NextResponse.json({ error: "Invalid listing id." }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const supabase = getSupabaseServer();

    const { data: listing, error: listingError } = await supabase
      .from("announcements")
      .select("id, title, details, user_id")
      .eq("id", listingId)
      .eq("status", "approved")
      .single();

    if (listingError || !listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }

    const recipientEmail = requestedRecipientEmail || getContactEmail(listing.details);
    if (!recipientEmail) {
      return NextResponse.json({ error: "Seller email is missing on this listing." }, { status: 400 });
    }

    if (!listing.user_id) {
      return NextResponse.json(
        { error: "Seller has no account. Use email instead." },
        { status: 409 }
      );
    }

    if (!senderUserId) {
      return NextResponse.json(
        { error: "Login is required to chat with this seller." },
        { status: 401 }
      );
    }

    const senderIdentity = `user:${senderUserId}:${Date.now()}`;
    const normalizedRecipientEmail = recipientEmail.toLowerCase();
    const normalizedSenderEmail = senderEmail ? senderEmail.toLowerCase() : null;

    if (normalizedSenderEmail && normalizedRecipientEmail === normalizedSenderEmail) {
      return NextResponse.json(
        { error: "You cannot send a message to yourself." },
        { status: 400 }
      );
    }

    const { error: insertError } = await supabase
      .from("contact_seller_messages")
      .insert({
        listing_id: listing.id,
        recipient_email: normalizedRecipientEmail,
        sender_identity: senderIdentity,
        sender_email: normalizedSenderEmail,
        message_preview: message.slice(0, 2000),
      });

    if (insertError) {
      console.error("[contact-seller] Failed to save internal message:", insertError);
      return NextResponse.json({ error: "Could not save message." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[contact-seller] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: 500 }
    );
  }
}
