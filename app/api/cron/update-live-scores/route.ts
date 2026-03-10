import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabaseServer";
import { fetchFixturesByDate, fetchFixturesUnfiltered, pickScore, pickTeams, toDateISO } from "@/lib/sportmonks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const liveScoresTable = process.env.LIVE_SCORES_TABLE || "live_scores_cache";
const fixturesTable = process.env.FIXTURES_TABLE || "fixtures_cache";

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

function isAuthorizedCronRequest(request: Request): boolean {
  const host = request.headers.get("host") || "";
  const isLocalhost = host.includes("localhost") || host.includes("127.0.0.1");
  if (isLocalhost) {
    return true;
  }

  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization") || "";
  return authHeader === `Bearer ${cronSecret}`;
}

export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.SPORTMONKS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ success: false, error: "Missing SPORTMONKS_API_KEY" }, { status: 500 });
  }

  try {
    const now = new Date();
    const dates = [toDateISO(now), toDateISO(addDays(now, 1)), toDateISO(addDays(now, 2))];

    const dailyFixtures = await Promise.all(
      dates.map((date) => fetchFixturesByDate(apiKey, date, "participants;league;scores;state;venue"))
    );

    let allFixtures = dailyFixtures.flat();
    if (allFixtures.length === 0) {
      allFixtures = await fetchFixturesUnfiltered(apiKey, "participants;league;scores;state;venue");
    }
    const today = toDateISO(now);

    const mapped = allFixtures.map((fixture, index) => {
      const participants = Array.isArray(fixture?.participants) ? fixture.participants : [];
      const { homeTeam, awayTeam } = pickTeams(participants);
      const { homeScore, awayScore } = pickScore(fixture);
      const kickoff = fixture?.starting_at || null;
      const matchDate = kickoff ? String(kickoff).slice(0, 10) : today;
      const id = fixture?.id ? String(fixture.id) : `fixture-${index}`;

      return {
        id,
        match_date: matchDate,
        kickoff_time: kickoff,
        league: fixture?.league?.name || "Football",
        league_so: fixture?.league?.name || "Football",
        home_team: homeTeam?.name || "TBD",
        home_team_so: homeTeam?.name || "TBD",
        away_team: awayTeam?.name || "TBD",
        away_team_so: awayTeam?.name || "TBD",
        home_score: homeScore,
        away_score: awayScore,
        status: fixture?.state?.name || fixture?.status?.name || "Scheduled",
        status_so: fixture?.state?.name || fixture?.status?.name || "Scheduled",
        minute: fixture?.state?.short_name || "",
        stadium: fixture?.venue?.name || "",
        updated_at: new Date().toISOString(),
      };
    });

    const liveRows = mapped.filter((row) => row.match_date === today);

    const supabase = getSupabaseServer();

    if (liveRows.length > 0) {
      const { error } = await supabase
        .from(liveScoresTable as any)
        .upsert(liveRows as any, { onConflict: "id" });

      if (error) {
        console.error("[cron:update-live-scores] Failed to upsert live scores", error);
        return NextResponse.json({ success: false, error: "Live upsert failed" }, { status: 500 });
      }
    }

    if (mapped.length > 0) {
      const { error } = await supabase
        .from(fixturesTable as any)
        .upsert(mapped as any, { onConflict: "id" });

      if (error) {
        console.error("[cron:update-live-scores] Failed to upsert fixtures", error);
        return NextResponse.json({ success: false, error: "Fixtures upsert failed" }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      liveCount: liveRows.length,
      fixturesCount: mapped.length,
      source: mapped.length ? "sportmonks" : "empty",
    });
  } catch (error) {
    console.error("[cron:update-live-scores] Unexpected error", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
