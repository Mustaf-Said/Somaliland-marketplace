import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const origin = new URL(request.url).origin;
    const cronSecret = process.env.CRON_SECRET;
    const headers: HeadersInit = {
      Accept: "application/json",
    };

    const cookie = request.headers.get("cookie");
    if (cookie) {
      headers.cookie = cookie;
    }

    if (cronSecret) {
      headers.authorization = `Bearer ${cronSecret}`;
    }

    const response = await fetch(`${origin}/api/cron/update-news`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const raw = await response.text();
      return NextResponse.json(
        {
          success: false,
          error: "Cron endpoint returned non-JSON response. This usually means site lock/auth blocked the request.",
          status: response.status,
          preview: raw.slice(0, 180),
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (!response.ok || data?.success === false) {
      return NextResponse.json(
        {
          success: false,
          error: data?.error || "Manual update failed",
          result: data,
        },
        { status: response.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Manual news update triggered",
      result: data,
    });
  } catch (error) {
    console.error("[manual-update] Error:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
