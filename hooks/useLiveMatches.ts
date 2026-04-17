"use client";

import { useQuery } from "@tanstack/react-query";

export type LiveMatch = {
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
  status?: string;
  time?: string;
  events?: Array<{
    type?: string;
    detail?: string;
    elapsed?: number | null;
    time?: {
      elapsed?: number | null;
      extra?: number | null;
    };
  }>;
  indicators: {
    goalFlash: boolean;
    yellowCards: number;
    redCards: number;
  };
};

type LiveMatchesApiResponse = {
  matches?: LiveMatch[];
};

async function fetchLiveMatches(): Promise<LiveMatch[]> {
  const response = await fetch("/api/live-football", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch live matches");
  }

  const data = (await response.json()) as LiveMatchesApiResponse;
  return Array.isArray(data.matches) ? data.matches : [];
}

export function useLiveMatches(limit?: number) {
  return useQuery<LiveMatch[]>({
    queryKey: ["live-football", limit ?? "all"],
    queryFn: fetchLiveMatches,
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    select: (matches) => {
      if (typeof limit !== "number") {
        return matches;
      }
      return matches.slice(0, limit);
    },
  });
}
