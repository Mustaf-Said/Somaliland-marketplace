import { NextResponse } from "next/server";
import {
  fetchLiveScores,
  fetchWeeklyFixtures,
  mapSportMonksFixtureToWidgetMatch,
  mapSportMonksLiveScoreToWidgetMatch,
} from "@/lib/sportmonks";
import { readCachedFixtures, readCachedLiveMatches } from "@/lib/liveScoresCache";

const isLiveStatus = (status?: string) => {
  const value = String(status || "").toLowerCase();
  return value.includes("live") || value.includes("in play");
};

const hasValidTeamName = (name?: string) => {
  const value = String(name || "").trim().toLowerCase();

  if (!value) {
    return false;
  }

  if (value === "home team" || value === "away team" || value === "tbd") {
    return false;
  }

  if (value.includes("unavailable") || value.includes("please try again")) {
    return false;
  }

  return true;
};

const hasValidKickoffTime = (time?: string) => {
  const date = new Date(String(time || ""));
  return !Number.isNaN(date.getTime());
};

const isUpcomingKickoff = (time?: string) => {
  if (!hasValidKickoffTime(time)) {
    return false;
  }

  const kickoff = new Date(String(time)).getTime();
  const graceMs = 15 * 60 * 1000;
  return kickoff >= Date.now() - graceMs;
};

const sanitizeUpcomingMatches = <T extends {
  home_team?: string;
  away_team?: string;
  time?: string;
}>(
  matches: T[]
) => {
  return matches
    .filter(
      (match) =>
        hasValidTeamName(match.home_team) &&
        hasValidTeamName(match.away_team) &&
        isUpcomingKickoff(match.time)
    )
    .sort((left, right) => {
      const leftTime = new Date(String(left.time || "")).getTime();
      const rightTime = new Date(String(right.time || "")).getTime();
      return leftTime - rightTime;
    });
};

const sortByDate = <T extends { time?: string }>(matches: T[]) => {
  return [...matches].sort((left, right) => {
    const leftTime = new Date(String(left.time || "")).getTime();
    const rightTime = new Date(String(right.time || "")).getTime();
    return leftTime - rightTime;
  });
};

const dedupeMatches = <T extends {
  fixture_id?: number;
  home_team?: string;
  away_team?: string;
  time?: string;
}>(
  matches: T[]
) => {
  const seen = new Set<string>();

  return matches.filter((match) => {
    const fixtureKey = typeof match.fixture_id === "number" ? String(match.fixture_id) : "";
    const tupleKey = `${String(match.home_team || "").toLowerCase()}::${String(match.away_team || "").toLowerCase()}::${String(match.time || "")}`;
    const key = fixtureKey || tupleKey;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

export async function GET() {
  const apiKey = process.env.SOCCER_API_KEY;

  const fallbackMatches: Array<Record<string, never>> = [];

  try {
    const cachedMatches = await readCachedLiveMatches(30);
    const liveCachedMatches = sortByDate(cachedMatches.filter((match) => isLiveStatus(match.status)));

    const cachedFixtures = await readCachedFixtures(30);
    const upcomingCachedFixtures = sanitizeUpcomingMatches(cachedFixtures);

    const combinedCachedMatches = dedupeMatches([...liveCachedMatches, ...upcomingCachedFixtures]);
    if (combinedCachedMatches.length) {
      return NextResponse.json({ matches: combinedCachedMatches.slice(0, 20) }, { status: 200 });
    }

    if (!apiKey) {
      console.error("[live-scores] Missing SOCCER_API_KEY and cache is empty");
      return NextResponse.json({ matches: fallbackMatches }, { status: 200 });
    }

    let liveMatches: ReturnType<typeof mapSportMonksLiveScoreToWidgetMatch>[] = [];
    try {
      liveMatches = (await fetchLiveScores(apiKey, "participants;league;scores;events;state")).map(
        mapSportMonksLiveScoreToWidgetMatch
      );
    } catch (error) {
      console.error("[live-scores] Failed to fetch live matches", error);
    }

    const liveOnly = sortByDate(liveMatches.filter((match) => isLiveStatus(match.status)));

    let weeklyFixtures: ReturnType<typeof mapSportMonksFixtureToWidgetMatch>[] = [];
    try {
      weeklyFixtures = (await fetchWeeklyFixtures(apiKey, "participants;league;scores;events;state;venue")).map(
        mapSportMonksFixtureToWidgetMatch
      );
    } catch (error) {
      console.error("[live-scores] Failed to fetch weekly fixtures", error);
    }

    const matches = dedupeMatches([...liveOnly, ...sanitizeUpcomingMatches(weeklyFixtures)]);

    return NextResponse.json({ matches: matches.length ? matches.slice(0, 20) : fallbackMatches }, { status: 200 });
  } catch (error) {
    console.error("Live score error:", error);

    return NextResponse.json({
      matches: fallbackMatches,
    }, { status: 200 });
  }
}