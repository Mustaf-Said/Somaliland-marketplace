export type SportMonksParticipant = {
  id?: number;
  name?: string;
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
  };
  participants?: SportMonksParticipant[];
  scores?: SportMonksScore[];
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
const DEFAULT_INCLUDE = "participants;league;scores;state;venue";

const parseGoals = (score: SportMonksScore | undefined) => {
  return score?.score?.goals ?? score?.goals ?? null;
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

export const toDateISO = (date: Date) => date.toISOString().slice(0, 10);
