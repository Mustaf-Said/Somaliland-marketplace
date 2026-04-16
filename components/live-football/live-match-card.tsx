"use client";

import { memo } from "react";
import type { LiveMatch } from "@/hooks/useLiveMatches";

type LiveMatchCardProps = {
  match: LiveMatch;
  compact?: boolean;
};

function TeamRow({
  logo,
  name,
  align = "left",
}: {
  logo: string;
  name: string;
  align?: "left" | "right";
}) {
  return (
    <div className={`flex items-center gap-2 min-w-0 ${align === "right" ? "justify-end" : ""}`}>
      {align === "right" ? null : (
        <img
          src={logo || "/favicon.ico"}
          alt={name}
          className="h-5 w-5 rounded-full object-cover border border-[var(--border)]"
          loading="lazy"
        />
      )}
      <span className={`text-sm font-semibold text-[var(--text-primary)] truncate ${align === "right" ? "text-right" : ""}`}>
        {name}
      </span>
      {align === "right" ? (
        <img
          src={logo || "/favicon.ico"}
          alt={name}
          className="h-5 w-5 rounded-full object-cover border border-[var(--border)]"
          loading="lazy"
        />
      ) : null}
    </div>
  );
}

function LiveMatchCardComponent({ match, compact = false }: LiveMatchCardProps) {
  const minuteLabel = typeof match.elapsed === "number" ? `LIVE ${match.elapsed}'` : "LIVE";

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={match.league.logo || "/favicon.ico"}
            alt={match.league.name}
            className="h-4 w-4 rounded object-cover border border-[var(--border)]"
            loading="lazy"
          />
          <p className="truncate text-xs font-semibold text-[var(--text-secondary)]">{match.league.name}</p>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold text-red-500">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          <span>{minuteLabel}</span>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <TeamRow logo={match.teams.home.logo} name={match.teams.home.name} />

        <div
          className={`rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-1 text-base font-extrabold text-[var(--text-primary)] ${match.indicators.goalFlash ? "animate-pulse" : ""
            }`}
        >
          {(match.goals.home ?? 0)} - {(match.goals.away ?? 0)}
        </div>

        <TeamRow logo={match.teams.away.logo} name={match.teams.away.name} align="right" />
      </div>

      {!compact && (match.indicators.goalFlash || match.indicators.yellowCards > 0 || match.indicators.redCards > 0) ? (
        <div className="mt-2 flex items-center gap-2 text-[10px] font-semibold text-[var(--text-secondary)]">
          {match.indicators.goalFlash ? <span className="text-green-600">Goal</span> : null}
          {match.indicators.yellowCards > 0 ? <span>YC {match.indicators.yellowCards}</span> : null}
          {match.indicators.redCards > 0 ? <span className="text-red-600">RC {match.indicators.redCards}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

const LiveMatchCard = memo(LiveMatchCardComponent);

export default LiveMatchCard;
