import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";

type ContactPayload = {
  listingId?: number;
  message?: string;
  senderEmail?: string | null;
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMailerSendErrorMessage(errorBody: string): string {
  try {
    const parsed = JSON.parse(errorBody) as {
      message?: string;
      errors?: Record<string, string[] | string>;
    };

    if (parsed.message && parsed.message.trim()) {
      return parsed.message.trim();
    }

    if (parsed.errors && typeof parsed.errors === "object") {
      const firstEntry = Object.values(parsed.errors)[0];
      if (Array.isArray(firstEntry) && firstEntry[0]) {
        return String(firstEntry[0]);
      }
      if (typeof firstEntry === "string" && firstEntry.trim()) {
        return firstEntry.trim();
      }
    }
  } catch {
    // Fall through to generic parser below.
  }

  const cleaned = errorBody.trim();
  return cleaned || "Failed to deliver email.";
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactPayload;
    const listingId = Number(body.listingId);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const senderEmail = typeof body.senderEmail === "string" ? body.senderEmail.trim() : "";

    if (!Number.isFinite(listingId) || listingId <= 0) {
      return NextResponse.json({ error: "Invalid listing id." }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const supabase = getSupabaseServer();

    const { data: listing, error: listingError } = await supabase
      .from("announcements")
      .select("id, title, details")
      .eq("id", listingId)
      .eq("status", "approved")
      .single();

    if (listingError || !listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }

    const recipientEmail = getContactEmail(listing.details);
    if (!recipientEmail) {
      return NextResponse.json({ error: "Seller email is missing on this listing." }, { status: 400 });
    }

    const normalizedRecipientEmail = recipientEmail.toLowerCase();
    const normalizedSenderEmail = senderEmail.toLowerCase();
    const isGuestSender = !normalizedSenderEmail;
    let senderIdentity: string | null = null;

    // Duplicate prevention is enforced for guests only.
    if (isGuestSender) {
      const forwardedFor = request.headers.get("x-forwarded-for") || "";
      const clientIp = forwardedFor.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
      senderIdentity = `guest:${clientIp}`;

      const { data: reservationRows, error: reservationError } = await supabase
        .from("contact_seller_messages")
        .upsert(
          {
            listing_id: listing.id,
            recipient_email: normalizedRecipientEmail,
            sender_identity: senderIdentity,
            sender_email: null,
            message_preview: message.slice(0, 280),
          },
          {
            onConflict: "listing_id,recipient_email,sender_identity",
            ignoreDuplicates: true,
          }
        )
        .select("id");

      if (reservationError) {
        console.error("[contact-seller] Failed to reserve send slot:", reservationError);
        return NextResponse.json(
          { error: "Could not validate duplicate send. Please try again." },
          { status: 500 }
        );
      }

      if (!reservationRows || reservationRows.length === 0) {
        return NextResponse.json(
          { error: "You have already sent a message to this seller." },
          { status: 409 }
        );
      }
    }

    const mailerSendKey = (process.env.MAILERSEND_API_KEY || "").trim();
    const fromEmail = ((process.env.MAILERSEND_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || "").trim());
    const fromName = (process.env.MAILERSEND_FROM_NAME || "Sahal Marketplace").trim();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://news-projekt.vercel.app").trim().replace(/\/$/, "");
    const logoUrl = `${siteUrl}/logo.png`;

    if (!mailerSendKey || !fromEmail) {
      console.error("[contact-seller] Missing MAILERSEND_API_KEY or MAILERSEND_FROM_EMAIL/CONTACT_FROM_EMAIL");
      return NextResponse.json(
        { error: "Email service is not configured on server." },
        { status: 500 }
      );
    }

    const emailText = [
      `Marketplace inquiry for: ${listing.title}`,
      `Listing ID: ${listing.id}`,
      "",
      "Message:",
      message,
      "",
      "Sahal Marketplace",
    ].join("\n");

    const safeTitle = escapeHtml(String(listing.title || "Listing"));
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const emailHtml = `
      <div style="margin:0;padding:24px;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#0b2a5b 0%,#0f3d8a 100%);padding:22px 24px;">
            <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:10px 12px;margin:0 0 14px 0;">
              <img src="${logoUrl}" alt="Sahal Marketplace" style="display:block;max-width:240px;width:100%;height:auto;" />
            </div>
            <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.2px;">Sahal Marketplace</div>
            <div style="font-size:14px;color:#dbeafe;margin-top:4px;">New inquiry from listing detail</div>
          </div>

          <div style="padding:22px 24px;">
            <p style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;">Marketplace inquiry</p>
            <p style="margin:0 0 16px 0;font-size:15px;color:#374151;"><strong style="font-weight:700;">Listing:</strong> ${safeTitle}</p>

            <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Listing ID:</strong> ${listing.id}</p>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#111827;"><strong style="font-weight:700;">Message:</strong><br />${safeMessage}</p>
            </div>

            <p style="margin:0;font-size:13px;color:#6b7280;">Sent via Sahal Marketplace contact form.</p>
          </div>
        </div>
      </div>
    `;

    const mailerSendResponse = await fetch("https://api.mailersend.com/v1/email", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mailerSendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: {
          email: fromEmail,
          name: fromName,
        },
        to: [
          {
            email: recipientEmail,
          },
        ],
        reply_to: senderEmail
          ? {
            email: senderEmail,
          }
          : undefined,
        subject: `Inquiry about ${listing.title}`,
        html: emailHtml,
        text: emailText,
      }),
    });

    if (!mailerSendResponse.ok) {
      const errorText = await mailerSendResponse.text();
      console.error("[contact-seller] MailerSend error:", errorText);
      const detail = getMailerSendErrorMessage(errorText);

      // Roll back guest reservation if email delivery fails so sender can retry.
      if (senderIdentity) {
        await supabase
          .from("contact_seller_messages")
          .delete()
          .eq("listing_id", listing.id)
          .eq("recipient_email", normalizedRecipientEmail)
          .eq("sender_identity", senderIdentity);
      }

      return NextResponse.json(
        { error: detail },
        { status: 502 }
      );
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
