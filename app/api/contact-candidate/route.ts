import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";

type ContactCandidatePayload = {
  seekerId?: number;
  fullName?: string;
  email?: string;
  message?: string;
};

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
    const formData = await request.formData();
    const seekerId = Number(formData.get("seekerId"));
    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!Number.isFinite(seekerId) || seekerId <= 0) {
      return NextResponse.json({ error: "Invalid candidate id." }, { status: 400 });
    }

    if (!fullName || !email || !message) {
      return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
    }

    if (!email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const supabase = getSupabaseServer();

    const { data: seeker, error: seekerError } = await supabase
      .from("job_seeker_ads")
      .select("id, full_name, email, job_title, preferred_location")
      .eq("id", seekerId)
      .single();

    if (seekerError || !seeker) {
      return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
    }

    const recipientEmail = String(seeker.email || "").trim();
    if (!recipientEmail) {
      return NextResponse.json({ error: "Candidate email is missing on this profile." }, { status: 400 });
    }

    const mailerSendKey = (process.env.MAILERSEND_API_KEY || "").trim();
    const fromEmail = (process.env.MAILERSEND_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || "").trim();
    const fromName = (process.env.MAILERSEND_FROM_NAME || "Sahal Marketplace").trim();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://news-projekt.vercel.app").trim().replace(/\/$/, "");
    const logoUrl = `${siteUrl}/logo.png`;

    if (!mailerSendKey || !fromEmail) {
      console.error("[contact-candidate] Missing MAILERSEND_API_KEY or MAILERSEND_FROM_EMAIL/CONTACT_FROM_EMAIL");
      return NextResponse.json(
        { error: "Email service is not configured on server." },
        { status: 500 }
      );
    }

    const safeFullName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
    const safeCandidateName = escapeHtml(String(seeker.full_name || "Candidate"));
    const safeJobTitle = escapeHtml(String(seeker.job_title || ""));
    const safeLocation = escapeHtml(String(seeker.preferred_location || ""));

    const emailText = [
      `New message for candidate: ${seeker.full_name}`,
      `Candidate email: ${seeker.email}`,
      `Candidate job title: ${seeker.job_title}`,
      `Candidate location: ${seeker.preferred_location}`,
      "",
      `From: ${fullName} <${email}>`,
      "",
      "Message:",
      message,
      "",
      "Sahal Marketplace",
    ].join("\n");

    const emailHtml = `
      <div style="margin:0;padding:24px;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
        <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#0b2a5b 0%,#0f3d8a 100%);padding:22px 24px;">
            <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:10px 12px;margin:0 0 14px 0;">
              <img src="${logoUrl}" alt="Sahal Marketplace" style="display:block;max-width:240px;width:100%;height:auto;" />
            </div>
            <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.2px;">Sahal Marketplace</div>
            <div style="font-size:14px;color:#dbeafe;margin-top:4px;">New message for a candidate</div>
          </div>

          <div style="padding:22px 24px;">
            <p style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;">Message received</p>
            <p style="margin:0 0 16px 0;font-size:15px;color:#374151;"><strong style="font-weight:700;">Candidate:</strong> ${safeCandidateName}</p>

            <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Job title:</strong> ${safeJobTitle}</p>
              <p style="margin:0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Location:</strong> ${safeLocation}</p>
            </div>

            <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 6px 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">From:</strong> ${safeFullName}</p>
              <p style="margin:0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Email:</strong> ${safeEmail}</p>
            </div>

            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Message:</strong></p>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#111827;">${safeMessage}</p>
            </div>

            <p style="margin:16px 0 0 0;font-size:13px;color:#6b7280;">Sent via Sahal Marketplace candidate contact form.</p>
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
        reply_to: {
          email,
        },
        subject: `Message for ${seeker.full_name}`,
        html: emailHtml,
        text: emailText,
      }),
    });

    if (!mailerSendResponse.ok) {
      const errorText = await mailerSendResponse.text();
      console.error("[contact-candidate] MailerSend error:", errorText);
      const detail = getMailerSendErrorMessage(errorText);

      return NextResponse.json({ error: detail }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[contact-candidate] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: 500 }
    );
  }
}