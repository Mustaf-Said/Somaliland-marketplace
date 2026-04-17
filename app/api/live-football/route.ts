import { NextResponse } from "next/server";
import { fetchLiveScores, fetchWeeklyFixtures } from "@/lib/sportmonks";

export const runtime = "nodejs";

const fallbackMatches: Array<Record<string, never>> = [];

export async function GET() {
  const apiKey = process.env.SOCCER_API_KEY;

  if (!apiKey) {
    console.error("[live-football] Missing SOCCER_API_KEY");
    return NextResponse.json({ matches: fallbackMatches, updatedAt: new Date().toISOString() }, { status: 200 });
  }

  try {
    const liveMatches = await fetchLiveScores(apiKey, "participants;league;scores;events;state");
    const matches = liveMatches.length ? liveMatches : await fetchWeeklyFixtures(apiKey, "participants;league;scores;events;state;venue");

    return NextResponse.json(
      {
        matches: matches.length ? matches : fallbackMatches,
        updatedAt: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "s-maxage=30, stale-while-revalidate=30",
        },
      }
    );
  } catch (error) {
    console.error("[live-football] Unexpected error", error);
    return NextResponse.json({ matches: fallbackMatches, updatedAt: new Date().toISOString() }, { status: 200 });
  }
}
