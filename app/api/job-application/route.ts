import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";

type JobApplicationPayload = {
  jobId?: number;
  fullName?: string;
  email?: string;
  phone?: string;
  coverLetter?: string;
};

type MailAttachment = {
  content: string;
  filename: string;
  disposition: "attachment" | "inline";
  type?: string;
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
    const jobId = Number(formData.get("jobId"));
    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const coverLetter = String(formData.get("coverLetter") || "").trim();
    const cvFileValue = formData.get("cvFile");
    const cvFile = cvFileValue instanceof File && cvFileValue.size > 0 ? cvFileValue : null;

    if (!Number.isFinite(jobId) || jobId <= 0) {
      return NextResponse.json({ error: "Invalid job id." }, { status: 400 });
    }

    if (!fullName || !email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    if (!email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!cvFile) {
      return NextResponse.json({ error: "CV upload is required." }, { status: 400 });
    }

    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(cvFile.type)) {
      return NextResponse.json({ error: "CV must be a PDF, DOC, or DOCX file." }, { status: 400 });
    }

    if (cvFile.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "CV file must be smaller than 5MB." }, { status: 400 });
    }

    const supabase = getSupabaseServer();

    const { data: job, error: jobError } = await supabase
      .from("job_ads")
      .select("id, company_name, contact_person, email, phone, job_position, work_location")
      .eq("id", jobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    const recipientEmail = String(job.email || "").trim();
    if (!recipientEmail) {
      return NextResponse.json({ error: "Employer email is missing on this job ad." }, { status: 400 });
    }

    const mailerSendKey = (process.env.MAILERSEND_API_KEY || "").trim();
    const fromEmail = (process.env.MAILERSEND_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || "").trim();
    const fromName = (process.env.MAILERSEND_FROM_NAME || "Sahal Marketplace").trim();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://news-projekt.vercel.app").trim().replace(/\/$/, "");
    const logoUrl = `${siteUrl}/logo.png`;

    if (!mailerSendKey || !fromEmail) {
      console.error("[job-application] Missing MAILERSEND_API_KEY or MAILERSEND_FROM_EMAIL/CONTACT_FROM_EMAIL");
      return NextResponse.json(
        { error: "Email service is not configured on server." },
        { status: 500 }
      );
    }

    const safeFullName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeCoverLetter = escapeHtml(coverLetter).replace(/\n/g, "<br />");
    const safeJobTitle = escapeHtml(String(job.job_position || "Job application"));
    const safeCompanyName = escapeHtml(String(job.company_name || ""));
    const safeWorkLocation = escapeHtml(String(job.work_location || ""));
    const safeContactPerson = escapeHtml(String(job.contact_person || ""));

    const emailText = [
      `New job application for: ${job.job_position}`,
      `Company: ${job.company_name}`,
      `Job ID: ${job.id}`,
      `Applicant name: ${fullName}`,
      `Applicant email: ${email}`,
      `Applicant phone: ${phone}`,
      cvFile ? `CV file: ${cvFile.name}` : "CV file: not attached",
      "",
      "Cover letter:",
      coverLetter,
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
            <div style="font-size:14px;color:#dbeafe;margin-top:4px;">New job application</div>
          </div>

          <div style="padding:22px 24px;">
            <p style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;">Job application received</p>
            <p style="margin:0 0 16px 0;font-size:15px;color:#374151;"><strong style="font-weight:700;">Position:</strong> ${safeJobTitle}</p>

            <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Company:</strong> ${safeCompanyName}</p>
              <p style="margin:0 0 8px 0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Location:</strong> ${safeWorkLocation}</p>
              <p style="margin:0;font-size:14px;color:#7c2d12;"><strong style="font-weight:700;">Contact person:</strong> ${safeContactPerson}</p>
            </div>

            <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;margin-bottom:16px;">
              <p style="margin:0 0 6px 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Applicant name:</strong> ${safeFullName}</p>
              <p style="margin:0 0 6px 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Applicant email:</strong> ${safeEmail}</p>
              <p style="margin:0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Applicant phone:</strong> ${safePhone}</p>
              <p style="margin:6px 0 0 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">CV:</strong> ${cvFile ? escapeHtml(cvFile.name) : "Not attached"}</p>
            </div>

            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:14px 16px;">
              <p style="margin:0 0 8px 0;font-size:14px;color:#111827;"><strong style="font-weight:700;">Cover letter:</strong></p>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#111827;">${safeCoverLetter}</p>
            </div>

            <p style="margin:16px 0 0 0;font-size:13px;color:#6b7280;">Sent via Sahal Marketplace job application form.</p>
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
        subject: `Job application for ${job.job_position}`,
        html: emailHtml,
        text: emailText,
        attachments: cvFile
          ? [
            {
              content: Buffer.from(await cvFile.arrayBuffer()).toString("base64"),
              filename: cvFile.name,
              disposition: "attachment",
              type: cvFile.type || "application/octet-stream",
            } satisfies MailAttachment,
          ]
          : undefined,
      }),
    });

    if (!mailerSendResponse.ok) {
      const errorText = await mailerSendResponse.text();
      console.error("[job-application] MailerSend error:", errorText);
      const detail = getMailerSendErrorMessage(errorText);

      return NextResponse.json({ error: detail }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[job-application] Unexpected error:", error);
    return NextResponse.json(
      { error: "Failed to send application email." },
      { status: 500 }
    );
  }
}