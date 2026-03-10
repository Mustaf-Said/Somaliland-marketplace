"use client";

import { useEffect, useState } from "react";
import { Trophy, Circle, Loader2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
<<<<<<< HEAD
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type MatchRow = {
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  league: string;
  status: string;
  time: string;
  minute?: string;
  stadium?: string;
};

type FixtureRow = {
  id: string | number;
  home_team: string;
  away_team: string;
  league: string;
  status: string;
  time: string;
  minute?: string;
};

const EUROPEAN_LEAGUE_KEYWORDS = [
  "uefa",
  "champions league",
  "europa",
  "conference league",
  "premier league",
  "la liga",
  "bundesliga",
  "serie a",
  "ligue 1",
  "eredivisie",
  "primeira liga",
  "super lig",
];

export default function LiveScores() {
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [fixtures, setFixtures] = useState<FixtureRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLeague, setFilterLeague] = useState("all");
  const [showEuropeanOnly, setShowEuropeanOnly] = useState(false);
=======

export default function LiveScores() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLeague, setFilterLeague] = useState("all");
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b

  const fetchScores = async () => {
    setLoading(true);
    try {
<<<<<<< HEAD
      const [matchesRes, fixturesRes] = await Promise.all([
        fetch("/api/live-scores", { cache: "no-store" }),
        fetch("/api/fixtures", { cache: "no-store" }),
      ]);

      const [matchesData, fixturesData] = await Promise.all([
        matchesRes.json(),
        fixturesRes.json(),
      ]);

      setMatches(Array.isArray(matchesData?.matches) ? matchesData.matches : []);
      setFixtures(Array.isArray(fixturesData?.fixtures) ? fixturesData.fixtures : []);
    } catch (e) {
      console.error(e);
      setMatches([]);
      setFixtures([]);
=======
      const res = await fetch("/api/live-scores");
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (e) {
      console.error(e);
      setMatches([]);
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
    }
    setLoading(false);
  };

<<<<<<< HEAD
  useEffect(() => {
    fetchScores();
    // Auto-refresh every 5 minutes (300,000 ms)
    const interval = setInterval(() => {
      fetchScores();
    }, 300000);

    return () => clearInterval(interval);
  }, []);

  const formatKickoffTime = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const isEuropeanLeague = (league: string) => {
    const name = (league || "").toLowerCase();
    return EUROPEAN_LEAGUE_KEYWORDS.some((keyword) => name.includes(keyword));
  };

  const leagues = [
    "all",
    ...new Set(
      [...matches, ...fixtures]
        .map((m) => m.league)
        .filter(Boolean)
    ),
  ];

  const byLeague = <T extends { league: string }>(rows: T[]) => {
    if (filterLeague === "all") return rows;
    return rows.filter((row) => row.league === filterLeague);
  };

  const byRegion = <T extends { league: string }>(rows: T[]) => {
    if (!showEuropeanOnly) return rows;
    return rows.filter((row) => isEuropeanLeague(row.league));
  };

  const filtered = byRegion(byLeague(matches));
  const filteredFixtures = byRegion(byLeague(fixtures));
=======
  useEffect(() => { fetchScores(); }, []);

  const leagues = ["all", ...new Set(matches.map((m) => m.league).filter(Boolean))];
  const filtered = filterLeague === "all" ? matches : matches.filter((m) => m.league === filterLeague);
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)]">Live Scores</h1>
            <p className="text-sm text-[var(--text-secondary)]">Real-time football match results</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={fetchScores} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="mb-6">
<<<<<<< HEAD
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Select value={filterLeague} onValueChange={setFilterLeague}>
            <SelectTrigger className="w-full md:w-64">
              <SelectValue placeholder="Filter by League" />
            </SelectTrigger>
            <SelectContent>
              {leagues.map((l) => (
                <SelectItem key={l} value={l}>{l === "all" ? "All Leagues" : l}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant={showEuropeanOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setShowEuropeanOnly((prev) => !prev)}
          >
            {showEuropeanOnly ? "Showing EU Leagues" : "Show EU Leagues"}
          </Button>
        </div>
=======
        <Select value={filterLeague} onValueChange={setFilterLeague}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Filter by League" />
          </SelectTrigger>
          <SelectContent>
            {leagues.map((l) => (
              <SelectItem key={l} value={l}>{l === "all" ? "All Leagues" : l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{m.league}</span>
                <div className="flex items-center gap-2">
                  {m.status?.toUpperCase().includes("LIVE") && (
                    <span className="flex items-center gap-1 text-xs font-bold text-red-500">
                      <Circle className="w-2 h-2 fill-red-500" /> LIVE {m.minute}
                    </span>
                  )}
                  {m.status?.toUpperCase() === "FT" && (
                    <span className="text-xs font-bold text-[var(--text-secondary)]">Full Time</span>
                  )}
                  {!m.status?.toUpperCase().includes("LIVE") && m.status?.toUpperCase() !== "FT" && (
<<<<<<< HEAD
                    <span className="text-xs text-[var(--text-secondary)]">
                      {m.status} {formatKickoffTime(m.time)}
                    </span>
=======
                    <span className="text-xs text-[var(--text-secondary)]">{m.status} {m.minute}</span>
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1">
<<<<<<< HEAD
                  <p className="font-bold text-[var(--text-primary)] text-lg">{m.home_team}</p>
                </div>
                <div className="flex flex-col items-center gap-1 px-4">
                  <div className="flex items-center gap-3 px-6 py-2 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)]">
                    <span className="text-2xl font-black text-[var(--text-primary)]">{m.home_score ?? 0}</span>
                    <span className="text-lg text-[var(--text-secondary)] font-bold">-</span>
                    <span className="text-2xl font-black text-[var(--text-primary)]">{m.away_score ?? 0}</span>
                  </div>
                </div>
                <div className="flex-1 text-right">
                  <p className="font-bold text-[var(--text-primary)] text-lg">{m.away_team}</p>
                </div>
              </div>
              {m.status?.toUpperCase() === "NS" && m.time && (
                <p className="text-[10px] text-[var(--text-secondary)] mt-2 text-center font-medium">
                  Kickoff: {formatKickoffTime(m.time)}
                </p>
              )}
              {m.stadium && <p className="text-[10px] text-[var(--text-secondary)] mt-2 text-center">{m.stadium}</p>}
            </motion.div>
          ))}

          <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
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
                      Fixtures are currently unavailable.
                    </TableCell>
                  </TableRow>
                )}
                {filteredFixtures.slice(0, 40).map((fixture) => (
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
=======
                  <p className="font-bold text-[var(--text-primary)]">{m.home_team}</p>
                </div>
                <div className="flex items-center gap-3 px-6 py-2 bg-[var(--bg-secondary)] rounded-xl">
                  <span className="text-2xl font-black text-[var(--text-primary)]">{m.home_score ?? "-"}</span>
                  <span className="text-lg text-[var(--text-secondary)]">-</span>
                  <span className="text-2xl font-black text-[var(--text-primary)]">{m.away_score ?? "-"}</span>
                </div>
                <div className="flex-1 text-right">
                  <p className="font-bold text-[var(--text-primary)]">{m.away_team}</p>
                </div>
              </div>
              {m.stadium && <p className="text-[10px] text-[var(--text-secondary)] mt-2 text-center">{m.stadium}</p>}
            </motion.div>
          ))}
>>>>>>> b2debe2370c7a502b0b4f3a806e526eab285054b
        </div>
      )}
    </div>
  );
}
