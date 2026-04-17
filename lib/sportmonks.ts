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

const BASE_URL = "https://api.sportmonks.com/v3/football/fixtures";
const LIVESCORES_BASE_URL = "https://api.sportmonks.com/v3/football/livescores";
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
  return Array.isArray(payload?.data) ? payload.data : [];
};

const readLiveScores = async (response: Response): Promise<SportMonksLiveScore[]> => {
  const payload = await response.json();
  return Array.isArray(payload?.data) ? payload.data : [];
};

const requestByDatePath = async (
  apiToken: string,
  date: string,
  include: string
): Promise<Response> => {
  const params = new URLSearchParams({
    api_token: apiToken,
    include,
    per_page: "100",
  });

  return fetch(`${BASE_URL}/date/${date}?${params.toString()}`, {
    next: { revalidate: 300 },
  });
};

const requestByFiltersParam = async (
  apiToken: string,
  date: string,
  include: string
): Promise<Response> => {
  const params = new URLSearchParams({
    api_token: apiToken,
    include,
    filters: `date:${date}`,
    per_page: "100",
  });

  return fetch(`${BASE_URL}?${params.toString()}`, {
    next: { revalidate: 300 },
  });
};

const requestUnfiltered = async (
  apiToken: string,
  include: string
): Promise<Response> => {
  const params = new URLSearchParams({
    api_token: apiToken,
    include,
    per_page: "100",
  });

  return fetch(`${BASE_URL}?${params.toString()}`, {
    next: { revalidate: 300 },
  });
};

export const fetchFixturesByDate = async (
  apiToken: string,
  date: string,
  include: string = DEFAULT_INCLUDE
): Promise<SportMonksFixture[]> => {
  const primary = await requestByDatePath(apiToken, date, include);

  if (primary.ok) {
    return readFixtures(primary);
  }

  const primaryErrorText = await primary.text();
  console.error(
    `[sportmonks] Date path query failed (${primary.status} ${primary.statusText})`,
    primaryErrorText
  );

  const fallback = await requestByFiltersParam(apiToken, date, include);
  if (fallback.ok) {
    return readFixtures(fallback);
  }

  const fallbackErrorText = await fallback.text();
  console.error(
    `[sportmonks] Fallback query failed (${fallback.status} ${fallback.statusText})`,
    fallbackErrorText
  );

  throw new Error(`SportMonks API failed for ${date}`);
};

export const fetchFixturesUnfiltered = async (
  apiToken: string,
  include: string = DEFAULT_INCLUDE
): Promise<SportMonksFixture[]> => {
  const response = await requestUnfiltered(apiToken, include);
  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      `[sportmonks] Unfiltered fixtures query failed (${response.status} ${response.statusText})`,
      errorText
    );
    throw new Error("SportMonks unfiltered fixtures API failed");
  }

  return readFixtures(response);
};

export const mapSportMonksFixture = (fixture: SportMonksFixture) => {
  const participants = Array.isArray(fixture.participants) ? fixture.participants : [];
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
  const params = new URLSearchParams({
    api_token: apiToken,
    include,
    per_page: "100",
  });

  return fetch(`${LIVESCORES_BASE_URL}?${params.toString()}`, {
    next: { revalidate: 30 },
  });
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
      `[sportmonks] Live scores query failed (${response.status} ${response.statusText})`,
      errorText
    );
    throw new Error("SportMonks live scores API failed");
  }

  return (await readLiveScores(response)).map(mapSportMonksLiveScore);
};

export const toDateISO = (date: Date) => date.toISOString().slice(0, 10);
