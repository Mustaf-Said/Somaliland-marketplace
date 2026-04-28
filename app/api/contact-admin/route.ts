import { NextRequest, NextResponse } from "next/server";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMailerSendErrorMessage(errorBody: string): string {
  try {
    const parsed = JSON.parse(errorBody) as {
      message?: string;
      errors?: Record<string, string[] | string>;
    };
    if (parsed.message?.trim()) return parsed.message.trim();
    if (parsed.errors) {
      const first = Object.values(parsed.errors)[0];
      if (Array.isArray(first) && first[0]) return String(first[0]);
      if (typeof first === "string" && first.trim()) return first.trim();
    }
  } catch {}
  return errorBody.trim() || "Failed to deliver email.";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { name?: string; email?: string; message?: string };
    const name    = String(body.name    || "").trim();
    const email   = String(body.email   || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Name, email and message are required." }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const apiKey    = (process.env.MAILERSEND_API_KEY      || "").trim();
    const fromEmail = (process.env.MAILERSEND_FROM_EMAIL   || "").trim();
    const fromName  = (process.env.MAILERSEND_FROM_NAME    || "Sahal Marketplace").trim();
    const adminEmail = "raygal99@gmail.com";

    if (!apiKey || !fromEmail) {
      console.error("[contact-admin] Missing MAILERSEND_API_KEY or MAILERSEND_FROM_EMAIL");
      return NextResponse.json({ error: "Email service is not configured." }, { status: 500 });
    }

    const safeName    = escapeHtml(name);
    const safeEmail   = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const siteUrl  = (process.env.NEXT_PUBLIC_SITE_URL || "https://news-projekt.vercel.app").replace(/\/$/, "");
    const logoUrl  = `${siteUrl}/logo.png`;

    const html = `
      <div style="margin:0;padding:24px;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#0b2a5b 0%,#0f3d8a 100%);padding:22px 24px;">
            <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:10px 12px;margin:0 0 14px 0;">
              <img src="${logoUrl}" alt="Sahal" style="display:block;max-width:200px;width:100%;height:auto;" />
            </div>
            <div style="font-size:22px;font-weight:800;color:#ffffff;">Sahal Marketplace</div>
            <div style="font-size:14px;color:#dbeafe;margin-top:4px;">New message from contact form</div>
          </div>
          <div style="padding:24px;">
            <p style="margin:0 0 16px 0;font-size:20px;font-weight:800;color:#111827;">New Contact Message</p>
            <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 6px 0;font-size:14px;color:#111827;"><strong>From:</strong> ${safeName}</p>
              <p style="margin:0;font-size:14px;color:#111827;"><strong>Email:</strong> <a href="mailto:${safeEmail}" style="color:#f59e0b;">${safeEmail}</a></p>
            </div>
            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#111827;"><strong>Message:</strong></p>
              <p style="margin:0;font-size:15px;line-height:1.7;color:#111827;">${safeMessage}</p>
            </div>
            <p style="margin:16px 0 0 0;font-size:12px;color:#9ca3af;">Sent via Sahal Marketplace footer contact form.</p>
          </div>
        </div>
      </div>
    `;

    const text = `New contact message\n\nFrom: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n— Sahal Marketplace`;

    const res = await fetch("https://api.mailersend.com/v1/email", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:     { email: fromEmail, name: fromName },
        to:       [{ email: adminEmail }],
        reply_to: { email, name },
        subject:  `Contact form: message from ${name}`,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[contact-admin] MailerSend error:", errText);
      return NextResponse.json({ error: getMailerSendErrorMessage(errText) }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact-admin] Unexpected error:", err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}
