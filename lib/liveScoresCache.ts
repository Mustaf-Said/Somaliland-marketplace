import { getSupabaseServer } from "@/lib/supabaseServer";

type CachedMatch = {
  id?: string | number;
  home_team?: string;
  home_team_so?: string;
  away_team?: string;
  away_team_so?: string;
  home_score?: number | null;
  away_score?: number | null;
  league?: string;
  league_so?: string;
  status?: string;
  status_so?: string;
  minute?: string;
  stadium?: string;
  kickoff_time?: string;
  match_date?: string;
};

const liveScoresTable = process.env.LIVE_SCORES_TABLE || "live_scores_cache";
const fixturesTable = process.env.FIXTURES_TABLE || "fixtures_cache";

const toISODate = (date: Date) => date.toISOString().slice(0, 10);

const mapMatch = (row: CachedMatch) => ({
  id: row.id,
  home_team: row.home_team_so || row.home_team || "TBD",
  away_team: row.away_team_so || row.away_team || "TBD",
  home_score: row.home_score ?? null,
  away_score: row.away_score ?? null,
  league: row.league_so || row.league || "Football",
  status: row.status_so || row.status || "Scheduled",
  time: row.kickoff_time || "",
  minute: row.minute || "",
  stadium: row.stadium || "",
});

export async function readCachedLiveMatches(limit: number) {
  try {
    const supabase = getSupabaseServer();
    const today = toISODate(new Date());

    const { data, error } = await supabase
      .from(liveScoresTable as any)
      .select("*")
      .eq("match_date", today)
      .order("kickoff_time", { ascending: true })
      .limit(limit);

    if (error) {
      console.warn("[live-scores] cache read failed", error.message);
      return [];
    }

    const rows = Array.isArray(data) ? (data as CachedMatch[]) : [];
    return rows.map(mapMatch);
  } catch (error) {
    console.warn("[live-scores] cache read skipped", error);
    return [];
  }
}

export async function readCachedFixtures(limit: number) {
  try {
    const supabase = getSupabaseServer();

    const { data, error } = await supabase
      .from(fixturesTable as any)
      .select("*")
      .gte("kickoff_time", new Date().toISOString())
      .order("kickoff_time", { ascending: true })
      .limit(limit);

    if (error) {
      console.warn("[fixtures] cache read failed", error.message);
      return [];
    }

    const rows = Array.isArray(data) ? (data as CachedMatch[]) : [];
    return rows.map(mapMatch);
  } catch (error) {
    console.warn("[fixtures] cache read skipped", error);
    return [];
  }
}
