import { NextResponse } from "next/server";
import { fetchFixturesByDate, fetchFixturesUnfiltered, pickTeams, toDateISO } from "@/lib/sportmonks";
import { readCachedFixtures } from "@/lib/liveScoresCache";

const fallbackFixtures = [
  {
    id: "fallback-fixture",
    league: "Football",
    home_team: "Fixture data unavailable",
    away_team: "Please try again later",
    status: "Unavailable",
    time: "",
  },
];

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export async function GET() {
  const apiKey = process.env.SPORTMONKS_API_KEY;

  const today = new Date();
  const dates = [toDateISO(today), toDateISO(addDays(today, 1)), toDateISO(addDays(today, 2))];

  try {
    const cachedFixtures = await readCachedFixtures(120);
    if (cachedFixtures.length) {
      return NextResponse.json({ fixtures: cachedFixtures }, { status: 200 });
    }

    if (!apiKey) {
      console.error("[fixtures] Missing SPORTMONKS_API_KEY and cache is empty");
      return NextResponse.json({ fixtures: fallbackFixtures }, { status: 200 });
    }

    const dailyFixtures = await Promise.all(
      dates.map((date) => fetchFixturesByDate(apiKey, date, "participants;league;state;venue"))
    );

    const fixtureRows = dailyFixtures.flat();
    const sourceFixtures = fixtureRows.length
      ? fixtureRows
      : await fetchFixturesUnfiltered(apiKey, "participants;league;state;venue");

    const fixtures = sourceFixtures
      .flat()
      .sort((a, b) => {
        const aTime = new Date(a?.starting_at || 0).getTime();
        const bTime = new Date(b?.starting_at || 0).getTime();
        return aTime - bTime;
      })
      .slice(0, 120)
      .map((fixture, index) => {
        const participants = Array.isArray(fixture?.participants) ? fixture.participants : [];
        const { homeTeam, awayTeam } = pickTeams(participants);

        return {
          id: fixture?.id || `fixture-${index}`,
          league: fixture?.league?.name || "Football",
          home_team: homeTeam?.name || "TBD",
          away_team: awayTeam?.name || "TBD",
          status: fixture?.state?.name || fixture?.status?.name || "Scheduled",
          time: fixture?.starting_at || "",
          minute: fixture?.state?.short_name || "",
          stadium: fixture?.venue?.name || "",
        };
      });

    return NextResponse.json({ fixtures: fixtures.length ? fixtures : fallbackFixtures }, { status: 200 });
  } catch (error) {
    console.error("[fixtures] Unexpected API error", error);
    return NextResponse.json({ fixtures: fallbackFixtures }, { status: 200 });
  }
}
