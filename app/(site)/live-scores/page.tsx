import LiveScoresShowcase from "@/components/live-football/live-scores-showcase";
import { getSupabaseServer } from "@/lib/supabaseServer";
import type { Database } from "@/lib/database.types";

export const dynamic = "force-dynamic";

type ArticleRow = Database["public"]["Tables"]["articles"]["Row"];

type NewsSlide = {
  title: string;
  summary: string;
  image: string;
  source: string;
};

async function getFootballSlides(): Promise<NewsSlide[]> {
  try {
    const supabaseServer = getSupabaseServer();
    const { data, error } = await supabaseServer
      .from("articles")
      .select("title,title_so,content,content_so,image_url,published_at,created_at")
      .eq("category", "sport")
      .order("published_at", { ascending: false })
      .limit(6);

    if (error) {
      throw error;
    }

    const rows = (data || []) as ArticleRow[];
    const mapped = rows
      .filter((row) => Boolean(row.title_so || row.title))
      .map((row) => ({
        title: row.title_so || row.title || "Football Update",
        summary: (row.content_so || row.content || row.title_so || row.title || "")
          .replace(/<[^>]+>/g, "")
          .slice(0, 180),
        image:
          row.image_url ||
          "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1400",
        source: "Football",
      }));

    return mapped.length
      ? mapped
      : [
        {
          title: "Weekly Football Schedule",
          summary: "Track this week's featured matches and latest football headlines.",
          image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1400",
          source: "Football",
        },
      ];
  } catch (error) {
    console.error("[live-scores-page] Failed to fetch football slides", error);

    return [
      {
        title: "Weekly Football Schedule",
        summary: "Track this week's featured matches and latest football headlines.",
        image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1400",
        source: "Football",
      },
    ];
  }
}

export default async function LiveScoresPage() {
  const slides = await getFootballSlides();

  return <LiveScoresShowcase slides={slides} />;
}
