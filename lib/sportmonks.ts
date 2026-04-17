export type SportMonksParticipant = {
  id?: number;
  name?: string;
  image_path?: string;
  logo?: string;
  meta?: {
    location?: "home" | "away" | string;
  };
};

export type SportMonksScore = {
  participant_id?: number;
  participant?: "home" | "away" | string;
  type_id?: number;
  score?: {
    goals?: number;
    participant_id?: number;
    participant?: "home" | "away" | string;
  };
  goals?: number;
  description?: string;
};

export type SportMonksFixture = {
  id?: number;
  league?: {
    name?: string;
    logo?: string;
  };
  participants?: SportMonksParticipant[];
  scores?: SportMonksScore[];
  events?: SportMonksEvent[];
  state?: {
    name?: string;
    short_name?: string;
    state?: string;
  };
  status?: {
    name?: string;
  };
  starting_at?: string;
  venue?: {
    name?: string;
  };
};

export type SportMonksEvent = {
  type?: string;
  detail?: string;
  elapsed?: number | null;
  time?: {
    elapsed?: number | null;
    extra?: number | null;
  };
};

export type SportMonksLiveScore = {
  id?: number;
  league?: {
    name?: string;
    logo?: string;
  };
  participants?: SportMonksParticipant[];
  scores?: SportMonksScore[];
  events?: SportMonksEvent[];
  state?: {
    name?: string;
    short_name?: string;
    state?: string;
  };
  status?: {
    name?: string;
  };
  starting_at?: string;
  venue?: {
    name?: string;
  };
};

const DAILY_MATCHES_URL = "https://api.soccerdataapi.com/livescores/";
const DEFAULT_INCLUDE = "participants;league;scores;state;venue";
const DEFAULT_LIVE_INCLUDE = "participants;league;scores;events;state";
const DEFAULT_WEEKLY_INCLUDE = "participants;league;scores;events;state;venue";

const parseGoals = (score: SportMonksScore | undefined) => {
  return score?.score?.goals ?? score?.goals ?? null;
};

const getWeekDates = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    return toDateISO(date);
  });
};

export const pickTeams = (participants: SportMonksParticipant[] = []) => {
  const homeTeam =
    participants.find((p) => p?.meta?.location === "home") || participants[0] || undefined;
  const awayTeam =
    participants.find((p) => p?.meta?.location === "away") || participants[1] || undefined;

  return {
    homeTeam,
    awayTeam,
  };
};

export const pickScore = (fixture: SportMonksFixture) => {
  const participants = Array.isArray(fixture?.participants) ? fixture.participants : [];
  const scores = Array.isArray(fixture?.scores) ? fixture.scores : [];
  const { homeTeam, awayTeam } = pickTeams(participants);

  const homeById = scores.find((s) => s.participant_id && s.participant_id === homeTeam?.id);
  const awayById = scores.find((s) => s.participant_id && s.participant_id === awayTeam?.id);

  if (homeById || awayById) {
    return {
      homeScore: parseGoals(homeById),
      awayScore: parseGoals(awayById),
    };
  }

  const homeByMeta = scores.find(
    (s) => s.participant === "home" || s.score?.participant === "home"
  );
  const awayByMeta = scores.find(
    (s) => s.participant === "away" || s.score?.participant === "away"
  );

  if (homeByMeta || awayByMeta) {
    return {
      homeScore: parseGoals(homeByMeta),
      awayScore: parseGoals(awayByMeta),
    };
  }

  return {
    homeScore: null,
    awayScore: null,
  };
};

const readFixtures = async (response: Response): Promise<SportMonksFixture[]> => {
  const payload = await response.json();
  const rows = extractMatches(payload);

  return rows.map(normalizeFixture);
};

const readLiveScores = async (response: Response): Promise<SportMonksLiveScore[]> => {
  const payload = await response.json();
  const rows = extractMatches(payload);

  return rows.map(normalizeLiveScore);
};

const extractMatches = (payload: any): any[] => {
  if (Array.isArray(payload?.results)) {
    return payload.results.flatMap((league: any) => {
      const leagueName = league?.league_name;
      const stages = Array.isArray(league?.stage) ? league.stage : [];

      return stages.flatMap((stage: any) => {
        const matches = Array.isArray(stage?.matches) ? stage.matches : [];
        return matches.map((match: any) => ({
          ...match,
          __league_name: leagueName,
        }));
      });
    });
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.matches)) {
    return payload.matches;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
};

const getFirstString = (values: unknown[]): string | undefined => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
};

const getFirstNumber = (values: unknown[]): number | undefined => {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }

  return undefined;
};

const parseLegacyDateTime = (dateValue: string | undefined, timeValue: string | undefined) => {
  if (!dateValue) {
    return undefined;
  }

  const match = dateValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return undefined;
  }

  const [, day, month, year] = match;
  const time = typeof timeValue === "string" && timeValue.trim() ? timeValue.trim() : "00:00";
  return `${year}-${month}-${day}T${time}:00Z`;
};

const normalizeEvents = (row: any): SportMonksEvent[] => {
  if (!Array.isArray(row?.events)) {
    return [];
  }

  return row.events.map((event: any) => {
    const elapsed = getFirstNumber([event?.elapsed, event?.event_minute]);
    return {
      type: getFirstString([event?.type, event?.event_type]),
      detail: getFirstString([event?.detail, event?.event_type]),
      elapsed: elapsed ?? null,
      time: {
        elapsed: elapsed ?? null,
        extra: null,
      },
    };
  });
};

const normalizeParticipants = (row: any): SportMonksParticipant[] => {
  if (Array.isArray(row?.participants)) {
    return row.participants;
  }

  const homeName = getFirstString([
    row?.home_team,
    row?.homeTeam,
    row?.teams?.home?.name,
    row?.teams?.home,
    row?.home?.name,
    row?.home?.team,
  ]);
  const awayName = getFirstString([
    row?.away_team,
    row?.awayTeam,
    row?.teams?.away?.name,
    row?.teams?.away,
    row?.away?.name,
    row?.away?.team,
  ]);

  const homeLogo = getFirstString([
    row?.home_logo,
    row?.teams?.home?.logo,
    row?.home?.logo,
  ]);
  const awayLogo = getFirstString([
    row?.away_logo,
    row?.teams?.away?.logo,
    row?.away?.logo,
  ]);

  return [
    {
      id: getFirstNumber([row?.home_id, row?.teams?.home?.id, row?.home?.id]),
      name: homeName,
      image_path: homeLogo,
      logo: homeLogo,
      meta: { location: "home" },
    },
    {
      id: getFirstNumber([row?.away_id, row?.teams?.away?.id, row?.away?.id]),
      name: awayName,
      image_path: awayLogo,
      logo: awayLogo,
      meta: { location: "away" },
    },
  ].filter((team) => Boolean(team.name));
};

const normalizeScores = (row: any): SportMonksScore[] => {
  if (Array.isArray(row?.scores)) {
    return row.scores;
  }

  const homeGoals = getFirstNumber([
    row?.home_score,
    row?.goals?.home_ft_goals,
    row?.goals?.home,
    row?.score?.home,
    row?.home?.score,
    row?.teams?.home?.score,
  ]);
  const awayGoals = getFirstNumber([
    row?.away_score,
    row?.goals?.away_ft_goals,
    row?.goals?.away,
    row?.score?.away,
    row?.away?.score,
    row?.teams?.away?.score,
  ]);

  const statusValue = String(row?.status || row?.match_status || "").toLowerCase();
  const isPreMatch = statusValue.includes("pre") || statusValue.includes("scheduled") || statusValue === "tbd";
  if (isPreMatch && homeGoals === 0 && awayGoals === 0) {
    return [];
  }

  return [
    {
      participant: "home",
      goals: homeGoals,
      score: { goals: homeGoals, participant: "home" },
    },
    {
      participant: "away",
      goals: awayGoals,
      score: { goals: awayGoals, participant: "away" },
    },
  ];
};

const normalizeStatus = (row: any) => {
  const statusName = getFirstString([
    row?.state?.name,
    row?.status?.name,
    row?.status,
    row?.match_status,
    row?.state,
  ]);

  const shortName = getFirstString([
    row?.state?.short_name,
    row?.minute,
    row?.elapsed,
  ]);

  return {
    name: statusName,
    short_name: shortName,
    state: statusName,
  };
};

const normalizeStartTime = (row: any) => {
  const legacyStart = parseLegacyDateTime(row?.date, row?.time);

  return getFirstString([
    row?.starting_at,
    legacyStart,
    row?.time,
    row?.kickoff,
    row?.kickoff_time,
    row?.utc_time,
    row?.match_time,
    row?.date,
  ]);
};

const normalizeFixture = (row: any): SportMonksFixture => {
  return {
    id: getFirstNumber([row?.id, row?.fixture_id, row?.match_id]),
    league: {
      name: getFirstString([
        row?.__league_name,
        row?.league?.name,
        row?.league,
        row?.competition?.name,
        row?.competition,
        row?.tournament?.name,
      ]),
      logo: getFirstString([
        row?.league?.logo,
        row?.competition?.logo,
        row?.tournament?.logo,
      ]),
    },
    participants: normalizeParticipants(row),
    scores: normalizeScores(row),
    events: normalizeEvents(row),
    state: normalizeStatus(row),
    status: {
      name: getFirstString([row?.status?.name, row?.status, row?.match_status]),
    },
    starting_at: normalizeStartTime(row),
    venue: {
      name: getFirstString([row?.venue?.name, row?.stadium?.name, row?.stadium, row?.venue]),
    },
  };
};

const normalizeLiveScore = (row: any): SportMonksLiveScore => {
  const fixture = normalizeFixture(row);
  return {
    ...fixture,
    events: normalizeEvents(row),
  };
};

const requestDailyMatches = async (
  apiToken: string,
  offset = "1"
): Promise<Response> => {
  const _ignoreOffset = offset;
  void _ignoreOffset;

  return fetch(DAILY_MATCHES_URL, {
    headers: {
      Authorization: `Token ${apiToken}`,
      "Accept-Encoding": "gzip",
      Accept: "application/json",
    },
    next: { revalidate: 300 },
  });
};

const isSameDate = (value: string | undefined, date: string) => {
  if (!value) {
    return false;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    const legacyMatch = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (legacyMatch) {
      const [, day, month, year] = legacyMatch;
      return `${year}-${month}-${day}` === date;
    }

    return String(value).slice(0, 10) === date;
  }

  return toDateISO(parsed) === date;
};

const isLiveStatus = (status: string | undefined) => {
  const value = String(status || "").toLowerCase();
  if (!value) {
    return false;
  }

  return (
    value.includes("live") ||
    value.includes("in play") ||
    value.includes("1h") ||
    value.includes("2h") ||
    value.includes("half") ||
    /\b\d+\+?\d*\b/.test(value)
  );
};

export const fetchFixturesByDate = async (
  apiToken: string,
  date: string,
  include: string = DEFAULT_INCLUDE
): Promise<SportMonksFixture[]> => {
  const _ignoreInclude = include;
  void _ignoreInclude;

  const response = await requestDailyMatches(apiToken, "1");
  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      `[soccer-api] Daily matches query failed (${response.status} ${response.statusText})`,
      errorText
    );
    throw new Error(`Soccer API failed for ${date}`);
  }

  const fixtures = await readFixtures(response);
  return fixtures.filter((fixture) => isSameDate(fixture.starting_at, date));
};

export const fetchFixturesUnfiltered = async (
  apiToken: string,
  include: string = DEFAULT_INCLUDE
): Promise<SportMonksFixture[]> => {
  const _ignoreInclude = include;
  void _ignoreInclude;

  const response = await requestDailyMatches(apiToken, "1");
  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      `[soccer-api] Unfiltered fixtures query failed (${response.status} ${response.statusText})`,
      errorText
    );
    throw new Error("Soccer API unfiltered fixtures query failed");
  }

  return readFixtures(response);
};

export const mapSportMonksFixture = (fixture: SportMonksFixture) => {
  const participants = Array.isArray(fixture.participants) ? fixture.participants : [];
  const events = Array.isArray(fixture.events) ? fixture.events : [];
  const { homeTeam, awayTeam } = pickTeams(participants);
  const { homeScore, awayScore } = pickScore(fixture);
  const status = fixture.state?.name || fixture.status?.name || fixture.state?.state || "Scheduled";

  return {
    fixtureId: fixture.id ?? 0,
    league: {
      name: fixture.league?.name ?? "Unknown League",
      logo: fixture.league?.logo ?? "",
    },
    teams: {
      home: {
        name: homeTeam?.name ?? "",
        logo: homeTeam?.image_path ?? homeTeam?.logo ?? "",
      },
      away: {
        name: awayTeam?.name ?? "",
        logo: awayTeam?.image_path ?? awayTeam?.logo ?? "",
      },
    },
    goals: {
      home: homeScore,
      away: awayScore,
    },
    elapsed: null,
    status,
    time: fixture.starting_at ?? "",
    events,
    indicators: {
      goalFlash: false,
      yellowCards: 0,
      redCards: 0,
    },
  };
};

const fetchFixturesOnDate = async (
  apiToken: string,
  date: string,
  include: string
): Promise<SportMonksFixture[]> => {
  const sameDayFixtures = await fetchFixturesByDate(apiToken, date, include);
  return Array.isArray(sameDayFixtures) ? sameDayFixtures : [];
};

export const fetchWeeklyFixtures = async (
  apiToken: string,
  include: string = DEFAULT_WEEKLY_INCLUDE
): Promise<ReturnType<typeof mapSportMonksFixture>[]> => {
  const dates = getWeekDates();
  const fixturesByDay = await Promise.all(dates.map((date) => fetchFixturesOnDate(apiToken, date, include)));
  const fixtures = fixturesByDay.flat();

  return fixtures
    .sort((left, right) => {
      const leftTime = new Date(left?.starting_at || 0).getTime();
      const rightTime = new Date(right?.starting_at || 0).getTime();
      return leftTime - rightTime;
    })
    .map(mapSportMonksFixture);
};

const requestLiveScores = async (apiToken: string, include: string): Promise<Response> => {
  const _ignoreInclude = include;
  void _ignoreInclude;

  return requestDailyMatches(apiToken, "1");
};

const parseElapsed = (fixture: SportMonksLiveScore) => {
  const stateShortName = fixture.state?.short_name;
  const stateName = fixture.state?.name ?? fixture.status?.name ?? fixture.state?.state ?? "";

  if (typeof stateShortName === "string" && /^\d+$/.test(stateShortName)) {
    return Number(stateShortName);
  }

  const eventElapsed = fixture.events?.find((event) => typeof event.elapsed === "number")?.elapsed;
  if (typeof eventElapsed === "number") {
    return eventElapsed;
  }

  const match = stateName.match(/(\d+)\s*'/);
  return match ? Number(match[1]) : null;
};

export const mapSportMonksLiveScore = (fixture: SportMonksLiveScore) => {
  const participants = Array.isArray(fixture.participants) ? fixture.participants : [];
  const scores = Array.isArray(fixture.scores) ? fixture.scores : [];
  const events = Array.isArray(fixture.events) ? fixture.events : [];
  const { homeTeam, awayTeam } = pickTeams(participants);
  const { homeScore, awayScore } = pickScore({ ...fixture, participants, scores });
  const status = fixture.state?.name || fixture.status?.name || fixture.state?.state || "Scheduled";
  const elapsed = parseElapsed(fixture);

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
    fixtureId: fixture.id ?? 0,
    league: {
      name: fixture.league?.name ?? "Unknown League",
      logo: fixture.league?.logo ?? "",
    },
    teams: {
      home: {
        name: homeTeam?.name ?? "",
        logo: homeTeam?.image_path ?? homeTeam?.logo ?? "",
      },
      away: {
        name: awayTeam?.name ?? "",
        logo: awayTeam?.image_path ?? awayTeam?.logo ?? "",
      },
    },
    goals: {
      home: homeScore,
      away: awayScore,
    },
    elapsed,
    status,
    time: fixture.starting_at ?? "",
    events,
    indicators: {
      goalFlash,
      yellowCards,
      redCards,
    },
  };
};

export const mapSportMonksLiveScoreToWidgetMatch = (fixture: SportMonksLiveScore) => {
  const mapped = mapSportMonksLiveScore(fixture);

  return {
    fixture_id: mapped.fixtureId,
    home_team: mapped.teams.home.name,
    home_logo: mapped.teams.home.logo,
    away_team: mapped.teams.away.name,
    away_logo: mapped.teams.away.logo,
    home_score: mapped.goals.home,
    away_score: mapped.goals.away,
    league: mapped.league.name,
    league_logo: mapped.league.logo,
    status: mapped.status,
    time: mapped.time,
    minute: typeof mapped.elapsed === "number" ? String(mapped.elapsed) : "",
    stadium: "",
    events: mapped.events,
  };
};

export const mapSportMonksFixtureToWidgetMatch = (fixture: SportMonksFixture) => {
  const mapped = mapSportMonksFixture(fixture);

  return {
    fixture_id: mapped.fixtureId,
    home_team: mapped.teams.home.name,
    home_logo: mapped.teams.home.logo,
    away_team: mapped.teams.away.name,
    away_logo: mapped.teams.away.logo,
    home_score: mapped.goals.home,
    away_score: mapped.goals.away,
    league: mapped.league.name,
    league_logo: mapped.league.logo,
    status: mapped.status,
    time: mapped.time,
    minute: "",
    stadium: fixture.venue?.name || "",
    events: mapped.events,
  };
};

export const fetchLiveScores = async (
  apiToken: string,
  include: string = DEFAULT_LIVE_INCLUDE
): Promise<ReturnType<typeof mapSportMonksLiveScore>[]> => {
  const response = await requestLiveScores(apiToken, include);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      `[soccer-api] Live scores query failed (${response.status} ${response.statusText})`,
      errorText
    );
    throw new Error("Soccer API live scores query failed");
  }

  return (await readLiveScores(response))
    .filter((fixture) => isLiveStatus(fixture.state?.name || fixture.status?.name || fixture.state?.state))
    .map(mapSportMonksLiveScore);
};

export const toDateISO = (date: Date) => date.toISOString().slice(0, 10);
