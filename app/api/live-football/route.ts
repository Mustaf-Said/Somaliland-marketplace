import { NextResponse } from "next/server";

export const runtime = "nodejs";

const API_FOOTBALL_LIVE_FIXTURES_URL = "https://v3.football.api-sports.io/fixtures?live=all";

type ApiFootballEvent = {
  type?: string;
  detail?: string;
  elapsed?: number | null;
};

type ApiFootballFixture = {
  fixture?: {
    id?: number;
    status?: {
      elapsed?: number | null;
    };
  };
  league?: {
    name?: string;
    logo?: string;
  };
  teams?: {
    home?: {
      name?: string;
      logo?: string;
    };
    away?: {
      name?: string;
      logo?: string;
    };
  };
  goals?: {
    home?: number | null;
    away?: number | null;
  };
  events?: ApiFootballEvent[];
};

type ApiFootballResponse = {
  response?: ApiFootballFixture[];
};

type SimplifiedLiveMatch = {
  fixtureId: number;
  league: {
    name: string;
    logo: string;
  };
  teams: {
    home: {
      name: string;
      logo: string;
    };
    away: {
      name: string;
      logo: string;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
  elapsed: number | null;
  indicators: {
    goalFlash: boolean;
    yellowCards: number;
    redCards: number;
  };
};

function mapFixtureToLiveMatch(fixture: ApiFootballFixture): SimplifiedLiveMatch {
  const elapsed = fixture.fixture?.status?.elapsed ?? null;
  const events = Array.isArray(fixture.events) ? fixture.events : [];

  const yellowCards = events.filter((event) => {
    const value = `${event.type ?? ""} ${event.detail ?? ""}`.toLowerCase();
    return value.includes("yellow");
  }).length;

  const redCards = events.filter((event) => {
    const value = `${event.type ?? ""} ${event.detail ?? ""}`.toLowerCase();
    return value.includes("red");
  }).length;

  const goalFlash = events.some((event) => {
    const value = `${event.type ?? ""} ${event.detail ?? ""}`.toLowerCase();
    if (!value.includes("goal")) {
      return false;
    }

    if (typeof elapsed !== "number" || typeof event.elapsed !== "number") {
      return true;
    }

    return elapsed - event.elapsed <= 5;
  });

  return {
    fixtureId: fixture.fixture?.id ?? 0,
    league: {
      name: fixture.league?.name ?? "Unknown League",
      logo: fixture.league?.logo ?? "",
    },
    teams: {
      home: {
        name: fixture.teams?.home?.name ?? "Home Team",
        logo: fixture.teams?.home?.logo ?? "",
      },
      away: {
        name: fixture.teams?.away?.name ?? "Away Team",
        logo: fixture.teams?.away?.logo ?? "",
      },
    },
    goals: {
      home: fixture.goals?.home ?? null,
      away: fixture.goals?.away ?? null,
    },
    elapsed,
    indicators: {
      goalFlash,
      yellowCards,
      redCards,
    },
  };
}

export async function GET() {
  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API_FOOTBALL_KEY is not configured", matches: [] },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(API_FOOTBALL_LIVE_FIXTURES_URL, {
      method: "GET",
      headers: {
        "x-apisports-key": apiKey,
      },
      next: {
        revalidate: 30,
      },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("[live-football] API-Football error", response.status, errorBody);

      return NextResponse.json(
        { error: "Failed to fetch live football matches", matches: [] },
        { status: 502 }
      );
    }

    const payload = (await response.json()) as ApiFootballResponse;
    const rawMatches = Array.isArray(payload.response) ? payload.response : [];
    const matches = rawMatches.map(mapFixtureToLiveMatch);

    return NextResponse.json(
      {
        matches,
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

    return NextResponse.json(
      { error: "Unexpected error while fetching live football matches", matches: [] },
      { status: 500 }
    );
  }
}
