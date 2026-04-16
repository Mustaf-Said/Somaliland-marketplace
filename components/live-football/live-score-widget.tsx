"use client";

import Link from "next/link";
import { ArrowRight, Loader2, Trophy } from "lucide-react";
import { useLiveMatches } from "@/hooks/useLiveMatches";
import LiveMatchCard from "@/components/live-football/live-match-card";

export default function LiveScoreWidget() {
  const { data: matches = [], isLoading, isError } = useLiveMatches(2);

  if (isLoading) {
    return (
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <h3 className="font-bold text-[var(--text-primary)]">Live Scores</h3>
        </div>
        <Link
          href="/live-scores"
          className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-500"
        >
          View All <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-2 p-3 min-h-[138px]">
        {isError ? (
          <p className="px-2 py-4 text-center text-sm text-[var(--text-secondary)]">
            Live scores are unavailable right now.
          </p>
        ) : null}

        {!isError && matches.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-[var(--text-secondary)]">
            No live matches at the moment.
          </p>
        ) : null}

        {!isError
          ? matches.slice(0, 2).map((match) => (
            <LiveMatchCard key={match.fixtureId || `${match.teams.home.name}-${match.teams.away.name}`} match={match} compact />
          ))
          : null}
      </div>
    </div>
  );
}
