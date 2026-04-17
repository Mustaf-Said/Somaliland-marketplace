"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Circle, Clock3, Loader2, MapPin, Newspaper, Shield, Trophy, Users } from "lucide-react";
import { useLiveMatches } from "@/hooks/useLiveMatches";

type LiveMatch = {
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

type ScheduleMatch = {
  fixture_id?: number;
  home_team?: string;
  home_logo?: string;
  away_team?: string;
  away_logo?: string;
  home_score?: number | null;
  away_score?: number | null;
  league?: string;
  league_logo?: string;
  status?: string;
  time?: string;
  minute?: string;
  stadium?: string;
  events?: Array<{
    type?: string;
    detail?: string;
    elapsed?: number | null;
    time?: {
      elapsed?: number | null;
      extra?: number | null;
    };
  }>;
};

type FixtureMatch = {
  id?: string | number;
  home_team?: string;
  away_team?: string;
  league?: string;
  status?: string;
  time?: string;
  minute?: string;
  stadium?: string;
};

type NewsArticle = {
  title: string;
  description: string;
  urlToImage: string;
  publishedAt: string;
  source: string;
};

type MatchDetailViewProps = {
  fixtureId: number;
};

const isLiveStatus = (status?: string) => {
  const value = String(status || "").toLowerCase();
  return value.includes("live") || value.includes("in play");
};

const parseKickoff = (value?: string) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatKickoff = (value?: string) => {
  const date = parseKickoff(value);
  if (!date) {
    return "";
  }

  return date.toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function TeamBadge({ logo, name }: { logo?: string; name?: string }) {
  if (logo) {
    return <img src={logo} alt={name || "Team"} className="h-14 w-14 rounded-full border border-white/15 bg-white object-cover" loading="lazy" />;
  }

  return <div className="h-14 w-14 rounded-full border border-white/15 bg-white/10" />;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }

  return (await response.json()) as T;
}

export default function MatchDetailView({ fixtureId }: MatchDetailViewProps) {
  const liveTimelineRef = useRef<HTMLDivElement | null>(null);
  const { data: liveMatches = [], isLoading: liveLoading } = useLiveMatches();

  const { data: scheduleMatches = [] } = useQuery<ScheduleMatch[]>({
    queryKey: ["match-detail-schedule", fixtureId],
    queryFn: async () => {
      const data = await fetchJson<{ matches?: ScheduleMatch[] }>("/api/live-scores");
      return Array.isArray(data.matches) ? data.matches : [];
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const { data: fixtures = [] } = useQuery<FixtureMatch[]>({
    queryKey: ["match-detail-fixtures", fixtureId],
    queryFn: async () => {
      const data = await fetchJson<{ fixtures?: FixtureMatch[] }>("/api/fixtures");
      return Array.isArray(data.fixtures) ? data.fixtures : [];
    },
    staleTime: 60_000,
  });

  const { data: articles = [] } = useQuery<NewsArticle[]>({
    queryKey: ["match-detail-news"],
    queryFn: async () => {
      const data = await fetchJson<{ articles?: NewsArticle[] }>("/api/football-news");
      return Array.isArray(data.articles) ? data.articles : [];
    },
    staleTime: 300_000,
  });

  const selectedMatch = useMemo(() => {
    const liveMatch = liveMatches.find((match) => match.fixtureId === fixtureId);
    if (liveMatch) {
      return {
        fixtureId: liveMatch.fixtureId,
        homeTeam: liveMatch.teams.home.name,
        awayTeam: liveMatch.teams.away.name,
        homeLogo: liveMatch.teams.home.logo,
        awayLogo: liveMatch.teams.away.logo,
        league: liveMatch.league.name,
        leagueLogo: liveMatch.league.logo,
        status: liveMatch.status || "",
        time: liveMatch.time || "",
        homeScore: liveMatch.goals.home,
        awayScore: liveMatch.goals.away,
        elapsed: liveMatch.elapsed,
        events: liveMatch.events || [],
        yellowCards: liveMatch.indicators.yellowCards,
        redCards: liveMatch.indicators.redCards,
        isLive: isLiveStatus(liveMatch.status),
        stadium: "",
      };
    }

    const scheduleMatch = scheduleMatches.find((match) => match.fixture_id === fixtureId);
    if (scheduleMatch) {
      return {
        fixtureId: fixtureId,
        homeTeam: scheduleMatch.home_team || "",
        awayTeam: scheduleMatch.away_team || "",
        homeLogo: scheduleMatch.home_logo || "",
        awayLogo: scheduleMatch.away_logo || "",
        league: scheduleMatch.league || "",
        leagueLogo: scheduleMatch.league_logo || "",
        status: scheduleMatch.status || "",
        time: scheduleMatch.time || "",
        homeScore: scheduleMatch.home_score ?? null,
        awayScore: scheduleMatch.away_score ?? null,
        elapsed: null,
        events: scheduleMatch.events || [],
        yellowCards: 0,
        redCards: 0,
        isLive: isLiveStatus(scheduleMatch.status),
        stadium: scheduleMatch.stadium || "",
      };
    }

    const fixtureMatch = fixtures.find((match) => Number(match.id) === fixtureId);
    if (fixtureMatch) {
      return {
        fixtureId: fixtureId,
        homeTeam: fixtureMatch.home_team || "",
        awayTeam: fixtureMatch.away_team || "",
        homeLogo: "",
        awayLogo: "",
        league: fixtureMatch.league || "",
        leagueLogo: "",
        status: fixtureMatch.status || "",
        time: fixtureMatch.time || "",
        homeScore: null,
        awayScore: null,
        elapsed: null,
        events: [],
        yellowCards: 0,
        redCards: 0,
        isLive: isLiveStatus(fixtureMatch.status),
        stadium: fixtureMatch.stadium || "",
      };
    }

    return null;
  }, [fixtureId, fixtures, liveMatches, scheduleMatches]);

  useEffect(() => {
    if (selectedMatch?.isLive && liveTimelineRef.current) {
      liveTimelineRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedMatch?.fixtureId, selectedMatch?.isLive]);

  const relatedFixtures = useMemo(() => {
    if (!selectedMatch) {
      return [] as ScheduleMatch[];
    }

    const home = selectedMatch.homeTeam.toLowerCase();
    const away = selectedMatch.awayTeam.toLowerCase();

    return scheduleMatches
      .filter((match) => {
        if (match.fixture_id === fixtureId) {
          return false;
        }

        const matchHome = String(match.home_team || "").toLowerCase();
        const matchAway = String(match.away_team || "").toLowerCase();
        return Boolean(home && away && (matchHome.includes(home) || matchAway.includes(home) || matchHome.includes(away) || matchAway.includes(away)));
      })
      .slice(0, 6);
  }, [fixtureId, scheduleMatches, selectedMatch]);

  const relatedNews = useMemo(() => {
    if (!selectedMatch) {
      return articles.slice(0, 4);
    }

    const home = selectedMatch.homeTeam.toLowerCase();
    const away = selectedMatch.awayTeam.toLowerCase();
    const filtered = articles.filter((article) => {
      const text = `${article.title} ${article.description}`.toLowerCase();
      return Boolean(home && away && (text.includes(home) || text.includes(away)));
    });

    return (filtered.length ? filtered : articles).slice(0, 4);
  }, [articles, selectedMatch]);

  if (liveLoading && !selectedMatch) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-10">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  if (!selectedMatch) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
          <h1 className="text-3xl font-black text-[var(--text-primary)]">Match not found</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">The selected fixture is not available in the current feed.</p>
          <Link
            href="/live-scores"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-500 px-5 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back to schedule
          </Link>
        </div>
      </div>
    );
  }

  const live = selectedMatch.isLive;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/live-scores"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to schedule
        </Link>
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${live ? "bg-red-50 text-red-600" : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"}`}>
          {live ? <Circle className="h-2.5 w-2.5 fill-red-500 text-red-500" /> : <Clock3 className="h-3.5 w-3.5" />}
          {live ? "LIVE" : selectedMatch.status || "Scheduled"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--bg-card)]">
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                <Trophy className="h-3.5 w-3.5" /> {selectedMatch.league || "Football"}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                <MapPin className="h-3.5 w-3.5" /> {selectedMatch.stadium || "Venue not listed"}
              </span>
            </div>

            <div className="mt-8 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
              <div className="flex flex-col items-center text-center">
                <TeamBadge logo={selectedMatch.homeLogo} name={selectedMatch.homeTeam} />
                <p className="mt-3 text-xl font-bold">{selectedMatch.homeTeam}</p>
              </div>

              <div className="text-center">
                {live ? (
                  <p className="text-5xl font-black tracking-tight sm:text-6xl">
                    {selectedMatch.homeScore ?? 0} - {selectedMatch.awayScore ?? 0}
                  </p>
                ) : (
                  <p className="text-4xl font-black tracking-tight sm:text-5xl">VS</p>
                )}
                <p className="mt-2 inline-flex items-center gap-2 text-sm text-white/80">
                  {live ? <Circle className="h-2.5 w-2.5 fill-red-500 text-red-500" /> : <Clock3 className="h-3.5 w-3.5" />}
                  {live ? `LIVE ${typeof selectedMatch.elapsed === "number" ? `${selectedMatch.elapsed}'` : ""}`.trim() : formatKickoff(selectedMatch.time)}
                </p>
              </div>

              <div className="flex flex-col items-center text-center">
                <TeamBadge logo={selectedMatch.awayLogo} name={selectedMatch.awayTeam} />
                <p className="mt-3 text-xl font-bold">{selectedMatch.awayTeam}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-t border-[var(--border)] p-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Kickoff</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{formatKickoff(selectedMatch.time) || ""}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Status</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{selectedMatch.status || ""}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Live cards</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {live ? `${selectedMatch.yellowCards} yellow, ${selectedMatch.redCards} red` : ""}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Match type</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{live ? "Live match" : "Scheduled fixture"}</p>
            </div>
          </div>

          {live ? (
            <div ref={liveTimelineRef} className="border-t border-[var(--border)] p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[var(--text-primary)]">Live Updates</h2>
                  <p className="text-sm text-[var(--text-secondary)]">Events from the live feed.</p>
                </div>
              </div>

              {selectedMatch.events.length > 0 ? (
                <div className="space-y-3">
                  {selectedMatch.events
                    .slice()
                    .sort((left, right) => (left.elapsed ?? left.time?.elapsed ?? 0) - (right.elapsed ?? right.time?.elapsed ?? 0))
                    .map((event, index) => (
                      <div key={`${event.type || "event"}-${index}`} className="flex items-start gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
                        <div className="min-w-14 text-sm font-bold text-[var(--text-primary)]">
                          {typeof event.elapsed === "number"
                            ? `${event.elapsed}'`
                            : typeof event.time?.elapsed === "number"
                              ? `${event.time.elapsed}'`
                              : ""}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{event.detail || event.type || "Event"}</p>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">Live timeline update</p>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-sm text-[var(--text-secondary)]">
                  No live events have been reported yet.
                </div>
              )}
            </div>
          ) : null}
        </section>

        <section className="space-y-5">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-[var(--text-primary)]">Match Context</h2>
                <p className="text-sm text-[var(--text-secondary)]">Dynamic fixture information from the current feed.</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] p-4">
                <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Home team</p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{selectedMatch.homeTeam}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] p-4">
                <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Away team</p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{selectedMatch.awayTeam}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Clock3 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-[var(--text-primary)]">Upcoming Fixtures</h2>
                <p className="text-sm text-[var(--text-secondary)]">Related matches around the selected fixture.</p>
              </div>
            </div>

            <div className="space-y-3">
              {relatedFixtures.length > 0 ? (
                relatedFixtures.map((match) => (
                  <Link key={String(match.fixture_id)} href={`/live-scores/${match.fixture_id || fixtureId}`} className="block rounded-2xl border border-[var(--border)] p-4 transition hover:bg-[var(--bg-secondary)]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{match.home_team} vs {match.away_team}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{match.league || ""}</p>
                      </div>
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">{formatKickoff(match.time)}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-sm text-[var(--text-secondary)]">
                  Related fixtures will appear here when they are available in the feed.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Newspaper className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-[var(--text-primary)]">Recent News</h2>
                <p className="text-sm text-[var(--text-secondary)]">Latest football articles related to the feed.</p>
              </div>
            </div>

            <div className="space-y-3">
              {relatedNews.length > 0 ? (
                relatedNews.map((article, index) => (
                  <div key={`${article.title}-${index}`} className="overflow-hidden rounded-2xl border border-[var(--border)]">
                    <img src={article.urlToImage} alt={article.title} className="h-36 w-full object-cover" loading="lazy" />
                    <div className="p-4">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{article.title}</p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{article.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-sm text-[var(--text-secondary)]">
                  No related football news is available right now.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
