"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Circle, Trophy } from "lucide-react";

type NewsSlide = {
  title: string;
  summary: string;
  image: string;
  source: string;
};

type MatchItem = {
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
};

type FixtureItem = {
  id?: string | number;
  home_team?: string;
  away_team?: string;
  league?: string;
  status?: string;
  time?: string;
  minute?: string;
  stadium?: string;
};

type LiveScoresShowcaseProps = {
  slides: NewsSlide[];
};

type ScheduleSection = {
  title: string;
  matches: MatchItem[];
  subgroups?: Array<{
    title: string;
    matches: MatchItem[];
  }>;
};

const isLiveStatus = (status?: string) => {
  const value = String(status || "").toLowerCase();
  return value.includes("live") || value.includes("in play");
};

const hasValidTeamName = (name?: string) => {
  const value = String(name || "").trim().toLowerCase();

  if (!value) {
    return false;
  }

  return !["tbd", "home team", "away team", "fixture data unavailable", "please try again later"].includes(value);
};

const parseKickoff = (value?: string) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const toDayKey = (date: Date) => date.toISOString().slice(0, 10);

const formatSectionDate = (date: Date) =>
  date.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

const formatKickoffLabel = (time?: string, live?: boolean) => {
  if (live) {
    return "LIVE";
  }

  const date = parseKickoff(time);
  if (!date) {
    return "";
  }

  return date.toLocaleString([], {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const sortByKickoff = (matches: MatchItem[]) => {
  return [...matches].sort((left, right) => {
    const leftTime = parseKickoff(left.time)?.getTime() ?? Number.POSITIVE_INFINITY;
    const rightTime = parseKickoff(right.time)?.getTime() ?? Number.POSITIVE_INFINITY;
    return leftTime - rightTime;
  });
};

const buildMatchHref = (match: MatchItem) => {
  if (typeof match.fixture_id === "number" && match.fixture_id > 0) {
    return `/live-scores/${match.fixture_id}`;
  }

  return "/live-scores";
};

function TeamBadge({ logo, name }: { logo?: string; name?: string }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={name || "Team badge"}
        className="h-9 w-9 rounded-full border border-[var(--border)] bg-white object-cover"
        loading="lazy"
      />
    );
  }

  return <div className="h-9 w-9 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)]" />;
}

function MatchRow({ match }: { match: MatchItem }) {
  const live = isLiveStatus(match.status);
  const kickoffLabel = formatKickoffLabel(match.time, live);

  return (
    <Link
      href={buildMatchHref(match)}
      className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 transition hover:bg-[var(--bg-secondary)] sm:grid-cols-[1fr_180px] sm:px-5"
    >
      <div className="flex min-w-0 items-center gap-3">
        <TeamBadge logo={match.home_logo} name={match.home_team} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {match.home_team}
          </p>
          <p className="truncate text-xs text-[var(--text-secondary)] sm:text-sm">vs {match.away_team}</p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 text-right">
        <div className="hidden sm:block">
          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{match.away_team}</p>
          <p className="text-xs text-[var(--text-secondary)]">{match.league}</p>
        </div>

        <div className="flex items-center gap-2">
          {live ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
              <Circle className="h-2.5 w-2.5 fill-red-500 text-red-500" /> LIVE
            </span>
          ) : null}
          <span className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {kickoffLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function LiveScoresShowcase({ slides }: LiveScoresShowcaseProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [leagueFilter, setLeagueFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await fetch("/api/live-scores", { cache: "no-store" });
        const payload = await response.json();
        const liveMatches = Array.isArray(payload?.matches) ? payload.matches : [];

        if (liveMatches.length > 0) {
          setMatches(liveMatches);
          return;
        }

        const fixturesResponse = await fetch("/api/fixtures", { cache: "no-store" });
        const fixturesPayload = await fixturesResponse.json();
        const fixtures = Array.isArray(fixturesPayload?.fixtures)
          ? (fixturesPayload.fixtures as FixtureItem[])
          : [];

        const mappedFixtures: MatchItem[] = fixtures.map((fixture) => ({
          fixture_id: typeof fixture.id === "number" ? fixture.id : Number(fixture.id),
          home_team: fixture.home_team,
          away_team: fixture.away_team,
          home_score: null,
          away_score: null,
          league: fixture.league,
          status: fixture.status,
          time: fixture.time,
          minute: fixture.minute,
          stadium: fixture.stadium,
        }));

        setMatches(mappedFixtures.filter((item) => Number.isFinite(item.fixture_id as number) && (item.fixture_id as number) > 0));
      } catch {
        setMatches([]);
      } finally {
        setLoadingMatches(false);
      }
    };

    fetchMatches();
    const timer = setInterval(fetchMatches, 120000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!slides.length) {
      return;
    }

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[currentSlide] || {
    title: "Football Update",
    summary: "Latest football stories and fixtures.",
    image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=1400",
    source: "Football",
  };

  const leagueOptions = useMemo(() => {
    const values = matches
      .map((match) => String(match.league || "").trim())
      .filter(Boolean);
    return ["all", ...Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))];
  }, [matches]);

  const teamOptions = useMemo(() => {
    const values = matches
      .flatMap((match) => [String(match.home_team || "").trim(), String(match.away_team || "").trim()])
      .filter(Boolean);
    return ["all", ...Array.from(new Set(values)).sort((a, b) => a.localeCompare(b))];
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const now = new Date();
    const todayKey = toDayKey(now);
    const tomorrowKey = toDayKey(addDays(now, 1));
    const weekEnd = addDays(now, 7);

    return matches.filter((match) => {
      const kickoff = parseKickoff(match.time);
      const live = isLiveStatus(match.status);

      if (leagueFilter !== "all" && String(match.league || "") !== leagueFilter) {
        return false;
      }

      if (teamFilter !== "all") {
        const home = String(match.home_team || "");
        const away = String(match.away_team || "");
        if (home !== teamFilter && away !== teamFilter) {
          return false;
        }
      }

      if (dateFilter === "all") {
        return true;
      }

      if (dateFilter === "live") {
        return live;
      }

      if (!kickoff) {
        return false;
      }

      const dayKey = toDayKey(kickoff);
      if (dateFilter === "today") {
        return dayKey === todayKey;
      }

      if (dateFilter === "tomorrow") {
        return dayKey === tomorrowKey;
      }

      if (dateFilter === "week") {
        return kickoff >= now && kickoff <= weekEnd;
      }

      return true;
    });
  }, [matches, leagueFilter, teamFilter, dateFilter]);

  const sections = useMemo<ScheduleSection[]>(() => {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const todayKey = toDayKey(now);
    const tomorrowKey = toDayKey(addDays(now, 1));
    const endOfWeek = addDays(now, 7);

    const eligible = filteredMatches.filter((match) => {
      if (!hasValidTeamName(match.home_team) || !hasValidTeamName(match.away_team)) {
        return false;
      }

      if (isLiveStatus(match.status)) {
        return true;
      }

      const kickoff = parseKickoff(match.time);
      return Boolean(kickoff) && kickoff >= startOfToday && kickoff <= endOfWeek;
    });

    const liveMatches = sortByKickoff(eligible.filter((match) => isLiveStatus(match.status)));
    const upcomingMatches = sortByKickoff(eligible.filter((match) => !isLiveStatus(match.status)));

    const todayMatches = upcomingMatches.filter((match) => {
      const kickoff = parseKickoff(match.time);
      return kickoff ? toDayKey(kickoff) === todayKey : false;
    });

    const tomorrowMatches = upcomingMatches.filter((match) => {
      const kickoff = parseKickoff(match.time);
      return kickoff ? toDayKey(kickoff) === tomorrowKey : false;
    });

    const weekMatches = upcomingMatches.filter((match) => {
      const kickoff = parseKickoff(match.time);
      if (!kickoff) {
        return false;
      }

      const dayKey = toDayKey(kickoff);
      return dayKey !== todayKey && dayKey !== tomorrowKey;
    });

    const weekGroups = new Map<string, MatchItem[]>();
    weekMatches.forEach((match) => {
      const kickoff = parseKickoff(match.time);
      if (!kickoff) {
        return;
      }

      const key = toDayKey(kickoff);
      const items = weekGroups.get(key) || [];
      items.push(match);
      weekGroups.set(key, items);
    });

    const groupedWeekSections = [...weekGroups.entries()].map(([key, items]) => ({
      title: formatSectionDate(new Date(`${key}T00:00:00`)),
      matches: sortByKickoff(items),
    }));

    return [
      ...(liveMatches.length ? [{ title: "LIVE NOW", matches: liveMatches }] : []),
      ...(todayMatches.length ? [{ title: "TODAY", matches: todayMatches }] : []),
      ...(tomorrowMatches.length ? [{ title: "TOMORROW", matches: tomorrowMatches }] : []),
      ...(groupedWeekSections.length ? [{ title: "THIS WEEK", matches: [], subgroups: groupedWeekSections }] : []),
    ];
  }, [filteredMatches]);

  const hasMatches = sections.some((section) => section.matches.length > 0 || section.subgroups?.some((subgroup) => subgroup.matches.length > 0));

  const hasLiveMatches = useMemo(
    () => matches.some((match) => isLiveStatus(match.status)),
    [matches]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-black min-h-[520px]">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-700"
            style={{ backgroundImage: `url(${current.image})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />

          {slides.length > 1 ? (
            <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all ${index === currentSlide ? "w-8 bg-white" : "w-2 bg-white/40"}`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          ) : null}

          {slides.length > 1 ? (
            <button
              onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}

          {slides.length > 1 ? (
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
              aria-label="Next slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : null}

          <div className="absolute inset-x-0 bottom-0 z-20 p-6 sm:p-8">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-500/90 px-3 py-1 text-xs font-semibold text-white">
              <Trophy className="h-3.5 w-3.5" /> {current.source}
            </span>
            <h2 className="mb-2 text-3xl font-black leading-tight text-white sm:text-5xl">{current.title}</h2>
            <p className="max-w-3xl text-sm text-white/80 sm:text-base">{current.summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/football-news"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                See more football news
              </Link>
              {hasLiveMatches ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-4 py-2 text-sm font-semibold text-red-200 ring-1 ring-red-400/40">
                  <Circle className="h-2.5 w-2.5 fill-red-500 text-red-500" /> Live matches available
                </span>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-black text-[var(--text-primary)]">
                {hasLiveMatches ? "Match Center" : "Football Schedule"}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Live matches stay pinned at the top, then today, tomorrow, and this week follow in time order.
              </p>
            </div>

            <Link
              href="/fixtures"
              className="inline-flex items-center gap-2 rounded-full border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              See full schedule <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="max-h-[760px] overflow-y-auto pr-1">
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={leagueFilter}
                onChange={(event) => setLeagueFilter(event.target.value)}
                className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All leagues</option>
                {leagueOptions
                  .filter((item) => item !== "all")
                  .map((league) => (
                    <option key={league} value={league}>{league}</option>
                  ))}
              </select>

              <select
                value={teamFilter}
                onChange={(event) => setTeamFilter(event.target.value)}
                className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All teams</option>
                {teamOptions
                  .filter((item) => item !== "all")
                  .map((team) => (
                    <option key={team} value={team}>{team}</option>
                  ))}
              </select>

              <select
                value={dateFilter}
                onChange={(event) => setDateFilter(event.target.value)}
                className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All dates</option>
                <option value="live">Live now</option>
                <option value="today">Today</option>
                <option value="tomorrow">Tomorrow</option>
                <option value="week">This week</option>
              </select>
            </div>

            {loadingMatches ? (
              <div className="py-20 text-center text-sm text-[var(--text-secondary)]">Loading fixtures...</div>
            ) : null}

            {!loadingMatches && !hasMatches ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--text-secondary)]">
                No fixtures found for the next 7 days.
              </div>
            ) : null}

            {!loadingMatches && hasMatches
              ? sections.map((section) => {
                  if (section.subgroups?.length) {
                    return (
                      <div key={section.title} className="mb-5 last:mb-0">
                        <div className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-[11px] font-black uppercase tracking-[0.22em] text-[var(--text-secondary)] sm:px-5">
                          {section.title}
                        </div>
                        <div className="space-y-4 rounded-b-2xl border border-t-0 border-[var(--border)] p-3 sm:p-4">
                          {section.subgroups.map((group) => (
                            <div key={group.title} className="overflow-hidden rounded-2xl border border-[var(--border)]">
                              <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                                {group.title}
                              </div>
                              <div className="divide-y divide-[var(--border)]">
                                {group.matches.map((match, index) => (
                                  <MatchRow key={`${match.fixture_id || group.title}-${index}`} match={match} />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={section.title} className="mb-5 last:mb-0">
                      <div className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-[11px] font-black uppercase tracking-[0.22em] text-[var(--text-secondary)] sm:px-5">
                        {section.title}
                      </div>
                      <div className="divide-y divide-[var(--border)] rounded-b-2xl border border-t-0 border-[var(--border)]">
                        {section.matches.map((match, index) => (
                          <MatchRow key={`${match.fixture_id || section.title}-${index}`} match={match} />
                        ))}
                      </div>
                    </div>
                  );
                })
              : null}
          </div>

        </section>
      </div>
    </div>
  );
}
