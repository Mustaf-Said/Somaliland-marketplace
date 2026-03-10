import { NextResponse } from "next/server";
<<<<<<< HEAD
import { fetchFixturesByDate, fetchFixturesUnfiltered, pickScore, pickTeams, toDateISO } from "@/lib/sportmonks";
import { readCachedFixtures, readCachedLiveMatches } from "@/lib/liveScoresCache";
=======
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b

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

<<<<<<< HEAD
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
=======
  if (!apiKey) {
    return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const url = `https://api.sportmonks.com/v3/football/fixtures?api_token=${apiKey}&filter[date]=${today}&include=participants;league;scores`;

  try {
    const response = await fetch(url, { next: { revalidate: 300 } });

    if (!response.ok) {
      return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
    }

    const payload = await response.json();
    const data = Array.isArray(payload?.data) ? payload.data : [];

    const matches = data.slice(0, 5).map((fixture: any) => {
      const participants = Array.isArray(fixture?.participants) ? fixture.participants : [];
      const homeTeam = participants.find((p: any) => p?.meta?.location === "home") || participants[0];
      const awayTeam = participants.find((p: any) => p?.meta?.location === "away") || participants[1];

      let homeScore: number | null = null;
      let awayScore: number | null = null;

      const scoreEntry = Array.isArray(fixture?.scores)
        ? fixture.scores.find((s: any) => s?.description?.toLowerCase() === "current") || fixture.scores[0]
        : null;

      if (scoreEntry?.score?.participant === "home") {
        homeScore = scoreEntry.score?.goals ?? null;
      } else if (scoreEntry?.score?.participant === "away") {
        awayScore = scoreEntry.score?.goals ?? null;
      }
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b

      return {
        home_team: homeTeam?.name || "TBD",
        away_team: awayTeam?.name || "TBD",
        home_score: homeScore,
        away_score: awayScore,
        league: fixture?.league?.name || "Football",
<<<<<<< HEAD
        status: fixture?.state?.name || fixture?.status?.name || "Scheduled",
        time: fixture?.starting_at || "",
        minute: fixture?.state?.short_name || "",
        stadium: fixture?.venue?.name || ""
=======
        status: fixture?.state?.name || fixture?.status || "Scheduled",
        time: fixture?.starting_at || ""
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
      };
    });

    return NextResponse.json({ matches: matches.length ? matches : fallbackMatches }, { status: 200 });
<<<<<<< HEAD
  } catch (error) {
    console.error("[live-scores] Unexpected API error", error);
=======
  } catch {
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
    return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
  }
}
