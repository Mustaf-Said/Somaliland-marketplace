import { NextRequest, NextResponse } from "next/server";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      title?: string;
      category?: string;
      listing_type?: string;
      price?: number | string;
      city?: string;
      contact_name?: string;
      contact_email?: string;
      contact_phone?: string;
    };

    const title        = escapeHtml(String(body.title        || "Untitled").trim());
    const category     = escapeHtml(String(body.category     || "other").trim());
    const listingType  = escapeHtml(String(body.listing_type || "sell").trim());
    const price        = escapeHtml(String(body.price        || "N/A").trim());
    const city         = escapeHtml(String(body.city         || "Unknown").trim());
    const contactName  = escapeHtml(String(body.contact_name  || "").trim());
    const contactEmail = escapeHtml(String(body.contact_email || "").trim());
    const contactPhone = escapeHtml(String(body.contact_phone || "").trim());

    const apiKey    = (process.env.MAILERSEND_API_KEY    || "").trim();
    const fromEmail = (process.env.MAILERSEND_FROM_EMAIL || "").trim();
    const fromName  = (process.env.MAILERSEND_FROM_NAME  || "Sahal Marketplace").trim();
    const adminEmail = "raygal99@gmail.com";

    if (!apiKey || !fromEmail) {
      console.error("[notify-admin-new-ad] Missing MAILERSEND_API_KEY or MAILERSEND_FROM_EMAIL");
      return NextResponse.json({ error: "Email service not configured." }, { status: 500 });
    }

    const siteUrl    = (process.env.NEXT_PUBLIC_SITE_URL || "https://news-projekt.vercel.app").replace(/\/$/, "");
    const logoUrl    = `${siteUrl}/logo.png`;
    const adminPanelUrl = `${siteUrl}/admin-panel`;

    const priceFormatted = !isNaN(Number(body.price)) && Number(body.price) > 0
      ? `$${Number(body.price).toLocaleString()}`
      : "N/A";

    const html = `
      <div style="margin:0;padding:24px;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#0b2a5b 0%,#0f3d8a 100%);padding:22px 24px;">
            <div style="display:inline-block;background:#ffffff;border-radius:12px;padding:10px 12px;margin:0 0 14px 0;">
              <img src="${logoUrl}" alt="Sahal" style="display:block;max-width:200px;width:100%;height:auto;" />
            </div>
            <div style="font-size:22px;font-weight:800;color:#ffffff;">Sahal Marketplace</div>
            <div style="font-size:14px;color:#dbeafe;margin-top:4px;">New ad pending approval</div>
          </div>
          <div style="padding:24px;">
            <p style="margin:0 0 16px 0;font-size:20px;font-weight:800;color:#111827;">New Ad Submitted</p>
            <p style="margin:0 0 16px 0;font-size:14px;color:#374151;">A user just posted a new listing that requires your approval.</p>
            <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <table style="width:100%;border-collapse:collapse;">
                <tr><td style="padding:5px 0;font-size:13px;color:#6b7280;width:110px;">Title</td><td style="padding:5px 0;font-size:14px;font-weight:600;color:#111827;">${title}</td></tr>
                <tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Category</td><td style="padding:5px 0;font-size:14px;color:#111827;text-transform:capitalize;">${category}</td></tr>
                <tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Type</td><td style="padding:5px 0;font-size:14px;color:#111827;text-transform:capitalize;">${listingType}</td></tr>
                <tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Price</td><td style="padding:5px 0;font-size:14px;color:#111827;">${priceFormatted}</td></tr>
                <tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">City</td><td style="padding:5px 0;font-size:14px;color:#111827;">${city}</td></tr>
                ${contactName  ? `<tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Contact</td><td style="padding:5px 0;font-size:14px;color:#111827;">${contactName}</td></tr>` : ""}
                ${contactEmail ? `<tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Email</td><td style="padding:5px 0;font-size:14px;color:#111827;"><a href="mailto:${contactEmail}" style="color:#f59e0b;">${contactEmail}</a></td></tr>` : ""}
                ${contactPhone ? `<tr><td style="padding:5px 0;font-size:13px;color:#6b7280;">Phone</td><td style="padding:5px 0;font-size:14px;color:#111827;">${contactPhone}</td></tr>` : ""}
              </table>
            </div>
            <a href="${adminPanelUrl}" style="display:inline-block;background:#f59e0b;color:#ffffff;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none;">Review in Admin Panel</a>
            <p style="margin:16px 0 0 0;font-size:12px;color:#9ca3af;">Sent automatically when a new listing is submitted on Sahal Marketplace.</p>
          </div>
        </div>
      </div>
    `;

    const text = `New ad pending approval\n\nTitle: ${body.title}\nCategory: ${body.category}\nType: ${body.listing_type}\nPrice: ${priceFormatted}\nCity: ${body.city}\n${body.contact_name ? `Contact: ${body.contact_name}\n` : ""}${body.contact_email ? `Email: ${body.contact_email}\n` : ""}${body.contact_phone ? `Phone: ${body.contact_phone}\n` : ""}\nReview here: ${adminPanelUrl}`;

    const res = await fetch("https://api.mailersend.com/v1/email", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:    { email: fromEmail, name: fromName },
        to:      [{ email: adminEmail }],
        subject: `New ad pending approval: ${body.title || "Untitled"}`,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[notify-admin-new-ad] MailerSend error:", errText);
      return NextResponse.json({ error: "Failed to send notification." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[notify-admin-new-ad] Unexpected error:", err);
    return NextResponse.json({ error: "Unexpected error." }, { status: 500 });
  }
}
