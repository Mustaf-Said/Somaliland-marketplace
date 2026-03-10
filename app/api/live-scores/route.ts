import { NextResponse } from "next/server";
import { fetchFixturesByDate, fetchFixturesUnfiltered, pickScore, pickTeams, toDateISO } from "@/lib/sportmonks";
import { readCachedFixtures, readCachedLiveMatches } from "@/lib/liveScoresCache";

const fallbackMatches = [
  {
    home_team: "Match data unavailable",
    away_team: "Please try again later",
    home_score: null,
    away_score: null,
    league: "Football",
    status: "Unavailable",
    time: ""
  }
];

export async function GET() {
  const apiKey = process.env.SPORTMONKS_API_KEY;

  const today = toDateISO(new Date());

  try {
    const cachedMatches = await readCachedLiveMatches(30);
    if (cachedMatches.length) {
      return NextResponse.json({ matches: cachedMatches.slice(0, 10) }, { status: 200 });
    }

    const cachedUpcoming = await readCachedFixtures(10);
    if (cachedUpcoming.length) {
      return NextResponse.json({ matches: cachedUpcoming.slice(0, 10) }, { status: 200 });
    }

    if (!apiKey) {
      console.error("[live-scores] Missing SPORTMONKS_API_KEY and cache is empty");
      return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
    }

    let data = await fetchFixturesByDate(apiKey, today, "participants;league;scores;state;venue");
    if (data.length === 0) {
      data = await fetchFixturesUnfiltered(apiKey, "participants;league;scores;state;venue");
    }

    // Limit results to first 10 matches
    const matches = data.slice(0, 10).map((fixture: any) => {
      const participants = Array.isArray(fixture?.participants) ? fixture.participants : [];
      const { homeTeam, awayTeam } = pickTeams(participants);
      const { homeScore, awayScore } = pickScore(fixture);

      return {
        home_team: homeTeam?.name || "TBD",
        away_team: awayTeam?.name || "TBD",
        home_score: homeScore,
        away_score: awayScore,
        league: fixture?.league?.name || "Football",
        status: fixture?.state?.name || fixture?.status?.name || "Scheduled",
        time: fixture?.starting_at || "",
        minute: fixture?.state?.short_name || "",
        stadium: fixture?.venue?.name || ""
      };
    });

    return NextResponse.json({ matches: matches.length ? matches : fallbackMatches }, { status: 200 });
  } catch (error) {
    console.error("[live-scores] Unexpected API error", error);
    return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
  }
}
