"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Loader2, RefreshCw, Circle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type FixtureRow = {
  id: string | number;
  home_team: string;
  away_team: string;
  league: string;
  status: string;
  time: string;
};

type MatchRow = {
  id?: string | number;
  home_team: string;
  away_team: string;
  league: string;
  status: string;
  time: string;
  minute?: string;
  home_score: number | null;
  away_score: number | null;
};

export default function FixturesPage() {
  const [fixtures, setFixtures] = useState<FixtureRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLeague, setFilterLeague] = useState("all");

  const fetchFixtures = async () => {
    setLoading(true);
    try {
      const [fixturesRes, liveRes] = await Promise.all([
        fetch("/api/fixtures", { cache: "no-store" }),
        fetch("/api/live-scores", { cache: "no-store" }),
      ]);

      const [fixturesData, liveData] = await Promise.all([
        fixturesRes.json(),
        liveRes.json(),
      ]);

      setFixtures(Array.isArray(fixturesData?.fixtures) ? fixturesData.fixtures : []);
      setMatches(Array.isArray(liveData?.matches) ? liveData.matches : []);
    } catch (error) {
      console.error(error);
      setFixtures([]);
      setMatches([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFixtures();
    const interval = setInterval(fetchFixtures, 300000);
    return () => clearInterval(interval);
  }, []);

  const leagues = useMemo(
    () => ["all", ...new Set(fixtures.map((fixture) => fixture.league).filter(Boolean))],
    [fixtures]
  );

  const filteredFixtures = useMemo(() => {
    if (filterLeague === "all") return fixtures;
    return fixtures.filter((fixture) => fixture.league === filterLeague);
  }, [fixtures, filterLeague]);

  const formatKickoffTime = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleString([], {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/20">
            <CalendarDays className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)]">Fixtures</h1>
            <p className="text-sm text-[var(--text-secondary)]">Upcoming football matches</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={fetchFixtures} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="mb-6">
        <Select value={filterLeague} onValueChange={setFilterLeague}>
          <SelectTrigger className="w-full md:w-72">
            <SelectValue placeholder="Filter by League" />
          </SelectTrigger>
          <SelectContent>
            {leagues.map((league) => (
              <SelectItem key={league} value={league}>
                {league === "all" ? "All Leagues" : league}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-card)] py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
            <h2 className="mb-3 text-xl font-black text-[var(--text-primary)]">Live Scores</h2>
            <div className="space-y-3">
              {matches.slice(0, 8).map((match, index) => (
                <div key={match.id || index} className="rounded-lg border border-[var(--border)] p-3">
                  <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>{match.league}</span>
                    <span className="flex items-center gap-1">
                      {match.status?.toLowerCase().includes("live") && (
                        <Circle className="h-2 w-2 fill-red-500 text-red-500" />
                      )}
                      {match.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">{match.home_team}</span>
                    <span className="rounded bg-[var(--bg-secondary)] px-2 py-1 font-black">
                      {match.home_score ?? 0} - {match.away_score ?? 0}
                    </span>
                    <span className="font-semibold">{match.away_team}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-3 md:p-4">
            <h2 className="mb-3 text-xl font-black text-[var(--text-primary)]">Upcoming Fixtures</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>League</TableHead>
                  <TableHead>Home Team</TableHead>
                  <TableHead>Away Team</TableHead>
                  <TableHead>Kickoff Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFixtures.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-6 text-center text-[var(--text-secondary)]">
                      No fixtures available.
                    </TableCell>
                  </TableRow>
                )}
                {filteredFixtures.map((fixture) => (
                  <TableRow key={fixture.id}>
                    <TableCell className="font-medium">{fixture.league}</TableCell>
                    <TableCell>{fixture.home_team}</TableCell>
                    <TableCell>{fixture.away_team}</TableCell>
                    <TableCell>{formatKickoffTime(fixture.time)}</TableCell>
                    <TableCell>{fixture.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
