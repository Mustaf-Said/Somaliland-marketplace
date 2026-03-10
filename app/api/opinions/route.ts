import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";

function sanitizeText(value: unknown, maxLength: number) {
  return String(value || "").trim().slice(0, maxLength);
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = getSupabaseServer();
    const { data: authData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const body = await request.json();
    const title = sanitizeText(body?.title, 180);
    const content = sanitizeText(body?.content, 5000);
    const photoUrl = sanitizeText(body?.photoUrl, 1200);

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required." },
        { status: 400 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", authData.user.id)
      .maybeSingle();

    const authorName = profile?.full_name || authData.user.user_metadata?.full_name || authData.user.email || "Anonymous";
    const fallbackPhoto = String(authData.user.user_metadata?.avatar_url || "").trim();
    const resolvedPhotoUrl = photoUrl || fallbackPhoto || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200";

    const now = new Date().toISOString();

    const { data: inserted, error: insertError } = await supabase
      .from("articles")
      .insert({
        title,
        content,
        category: "opinion_pending",
        source: authorName,
        image_url: resolvedPhotoUrl,
        author_id: authData.user.id,
        published_at: now,
      })
      .select("id, title, content, source, image_url, published_at, created_at")
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: insertError?.message || "Could not save opinion." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      opinion: {
        id: inserted.id,
        title: inserted.title,
        content: inserted.content,
        authorName: inserted.source || authorName,
        authorPhoto: inserted.image_url || resolvedPhotoUrl,
        date: inserted.published_at || inserted.created_at || now,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
