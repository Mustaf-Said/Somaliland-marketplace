import { NextResponse } from "next/server";

const DEFAULT_CITY = "Hargeisa";
const DEFAULT_COORDS = { lat: 9.56, lon: 44.06 };
const SHORT_TERM_DAYS = 16;
const SEASONAL_DAYS = 217;
const CLIMATE_MODEL = "EC_Earth3P_HR";

const weatherCodeMap: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Foggy",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Heavy rain showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

type ForecastDay = {
  date: string;
  tempMax: number | null;
  tempMin: number | null;
  precipitationChance: number | null;
  condition: string;
  source: "forecast" | "seasonal" | "climate";
};

function toIsoDate(input: Date): string {
  return input.toISOString().slice(0, 10);
}

function addDays(dateIso: string, days: number): string {
  const base = new Date(`${dateIso}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return toIsoDate(base);
}

function endOfYear(dateIso: string): string {
  const date = new Date(`${dateIso}T00:00:00Z`);
  return `${date.getUTCFullYear()}-12-31`;
}

function weatherCodeToText(code: number): string {
  return weatherCodeMap[code] || "Weather update";
}

function climateCondition(precipitationSum: number | null): string {
  if (precipitationSum === null) return "Climate projection";
  if (precipitationSum >= 8) return "Likely wet conditions";
  if (precipitationSum >= 1) return "Some rain possible";
  return "Mostly dry conditions";
}

function parseNumber(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function parseDailyForecastDays(
  daily: any,
  source: ForecastDay["source"],
  todayIso: string,
): ForecastDay[] {
  if (!daily?.time || !Array.isArray(daily.time)) return [];

  const mapped = daily.time.map((date: string, index: number) => {
    const weatherCode = Number(daily.weather_code?.[index]);
    const precipitationSum = parseNumber(daily.precipitation_sum?.[index]);

    return {
      date,
      tempMax: parseNumber(daily.temperature_2m_max?.[index]),
      tempMin: parseNumber(daily.temperature_2m_min?.[index]),
      precipitationChance: parseNumber(daily.precipitation_probability_max?.[index]),
      condition: source === "climate" ? climateCondition(precipitationSum) : weatherCodeToText(weatherCode),
      source,
    } satisfies ForecastDay;
  });

  return mapped.filter((day) => day.date >= todayIso);
}

function dedupeAndSortDays(days: ForecastDay[]): ForecastDay[] {
  const map = new Map<string, ForecastDay>();

  for (const day of days) {
    if (!map.has(day.date)) {
      map.set(day.date, day);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get("lat") || String(DEFAULT_COORDS.lat));
    const lon = parseFloat(searchParams.get("lon") || String(DEFAULT_COORDS.lon));
    const city = searchParams.get("city") || DEFAULT_CITY;

    const today = toIsoDate(new Date());
    const yearEnd = endOfYear(today);

    const shortForecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    shortForecastUrl.searchParams.set("latitude", String(lat));
    shortForecastUrl.searchParams.set("longitude", String(lon));
    shortForecastUrl.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum");
    shortForecastUrl.searchParams.set("forecast_days", String(SHORT_TERM_DAYS));
    shortForecastUrl.searchParams.set("timezone", "auto");

    const seasonalUrl = new URL("https://seasonal-api.open-meteo.com/v1/seasonal");
    seasonalUrl.searchParams.set("latitude", String(lat));
    seasonalUrl.searchParams.set("longitude", String(lon));
    seasonalUrl.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum");
    seasonalUrl.searchParams.set("forecast_days", String(SEASONAL_DAYS));
    seasonalUrl.searchParams.set("timezone", "auto");

    const [shortRes, seasonalRes] = await Promise.all([
      fetch(shortForecastUrl.toString(), {
        headers: { "User-Agent": "NewsProject/1.0" },
        next: { revalidate: 1800 },
      }),
      fetch(seasonalUrl.toString(), {
        headers: { "User-Agent": "NewsProject/1.0" },
        next: { revalidate: 21600 },
      }),
    ]);

    const shortJson = shortRes.ok ? await shortRes.json() : null;
    const seasonalJson = seasonalRes.ok ? await seasonalRes.json() : null;

    const shortDays = parseDailyForecastDays(shortJson?.daily, "forecast", today);
    const seasonalDays = parseDailyForecastDays(seasonalJson?.daily, "seasonal", today);
    const mergedShortAndSeasonal = dedupeAndSortDays([...shortDays, ...seasonalDays]);

    const lastKnownDate = mergedShortAndSeasonal.length > 0
      ? mergedShortAndSeasonal[mergedShortAndSeasonal.length - 1].date
      : today;

    let climateDays: ForecastDay[] = [];
    if (lastKnownDate < yearEnd) {
      const climateStart = addDays(lastKnownDate, 1);
      const climateUrl = new URL("https://climate-api.open-meteo.com/v1/climate");
      climateUrl.searchParams.set("latitude", String(lat));
      climateUrl.searchParams.set("longitude", String(lon));
      climateUrl.searchParams.set("start_date", climateStart);
      climateUrl.searchParams.set("end_date", yearEnd);
      climateUrl.searchParams.set("models", CLIMATE_MODEL);
      climateUrl.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum");

      const climateRes = await fetch(climateUrl.toString(), {
        headers: { "User-Agent": "NewsProject/1.0" },
        next: { revalidate: 86400 },
      });

      if (climateRes.ok) {
        const climateJson = await climateRes.json();
        climateDays = parseDailyForecastDays(climateJson?.daily, "climate", today);
      }
    }

    const days = dedupeAndSortDays([...mergedShortAndSeasonal, ...climateDays]).filter((day) => day.date <= yearEnd);

    return NextResponse.json({
      city,
      days,
      meta: {
        rangeStart: days[0]?.date || null,
        rangeEnd: days[days.length - 1]?.date || null,
        includesClimateProjection: days.some((day) => day.source === "climate"),
        provider: "Open-Meteo Forecast + Seasonal + Climate",
      },
    });
  } catch (error) {
    console.error("[weather-forecast] Error:", error);
    return NextResponse.json({ city: DEFAULT_CITY, days: [] as ForecastDay[] });
  }
}
