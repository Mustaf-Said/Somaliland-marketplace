"use client";

import { useMemo } from "react";
import { Loader2, Trophy } from "lucide-react";
import { useLiveMatches, type LiveMatch } from "@/hooks/useLiveMatches";
import LiveMatchCard from "@/components/live-football/live-match-card";

type MatchesByLeague = Record<string, LiveMatch[]>;

export default function LiveScoreBoard() {
  const { data: matches = [], isLoading, isError } = useLiveMatches();

  const hasLiveMatches = matches.some((match) => {
    const status = String(match?.status || "").toLowerCase();
    return status.includes("live") || status.includes("in play");
  });

  const groupedMatches = useMemo<MatchesByLeague>(() => {
    return matches.reduce<MatchesByLeague>((accumulator, match) => {
      const leagueName = match.league.name || "Unknown League";

      if (!accumulator[leagueName]) {
        accumulator[leagueName] = [];
      }

      accumulator[leagueName].push(match);
      return accumulator;
    }, {});
  }, [matches]);

  const leagueEntries = useMemo(() => {
    return Object.entries(groupedMatches).sort(([a], [b]) => a.localeCompare(b));
  }, [groupedMatches]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 text-center text-sm text-[var(--text-secondary)]">
        Live scores are unavailable right now.
      </div>
    );
  }

  if (leagueEntries.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 text-center text-sm text-[var(--text-secondary)]">
        No live matches at the moment.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-[var(--text-primary)]">
            {hasLiveMatches ? "Live Scores" : "Football This Week"}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {hasLiveMatches ? "Real-time football match results" : "This week’s football timetable"}
          </p>
        </div>
      </div>

      {leagueEntries.map(([leagueName, leagueMatches]) => (
        <section key={leagueName} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
          <div className="mb-3 flex items-center gap-2">
            {leagueMatches[0]?.league.logo ? (
              <img
                src={leagueMatches[0].league.logo}
                alt={leagueName}
                className="h-5 w-5 rounded object-cover border border-[var(--border)]"
                loading="lazy"
              />
            ) : (
              <Trophy className="h-5 w-5 text-amber-500" />
            )}
            <h2 className="text-base font-bold text-[var(--text-primary)]">{leagueName}</h2>
          </div>

          <div className="space-y-2">
            {leagueMatches.map((match) => (
              <LiveMatchCard key={match.fixtureId || `${match.teams.home.name}-${match.teams.away.name}`} match={match} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
