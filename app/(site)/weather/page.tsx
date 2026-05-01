"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Cloud, CloudLightning, CloudRain, CloudSun, Loader2, Moon, Search, Sun } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

type ForecastDay = {
  date: string;
  tempMax: number | null;
  tempMin: number | null;
  precipitationChance: number | null;
  condition: string;
  source?: "forecast" | "seasonal" | "climate";
};

type ForecastMeta = {
  rangeStart: string | null;
  rangeEnd: string | null;
  includesClimateProjection: boolean;
  provider: string;
};

type CurrentWeather = {
  temperature: number | null;
  feelsLike: number | null;
  humidity: number | null;
  wind: number | null;
  condition: string;
  updatedAt: string | null;
};

type WeekStart = "sunday" | "monday";
type ForecastViewMode = "forecast-only" | "full-year";

type CalendarCell = {
  key: string;
  day: ForecastDay | null;
};

type ResolvedLocation = {
  city: string;
  lat: number;
  lon: number;
};

type GeoPlace = {
  name?: string;
  admin1?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
};

const DEFAULT_CITY = "Hargeisa";
const DEFAULT_COORDS = { lat: 9.56, lon: 44.06 };

function normalizeGeoText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isExactCityMatch(query: string, place: GeoPlace) {
  const cityName = typeof place.name === "string" ? normalizeGeoText(place.name) : "";
  if (!cityName) return false;

  const normalizedQuery = normalizeGeoText(query);
  if (!normalizedQuery) return false;

  const firstSegment = normalizedQuery.split(",")[0]?.trim() || "";

  if (normalizedQuery === cityName) return true;
  if (firstSegment === cityName) return true;
  if (normalizedQuery.startsWith(`${cityName} `)) return true;

  return false;
}

function formatLocationLabel(place: GeoPlace, fallback: string) {
  const parts = [place?.name, place?.admin1, place?.country].filter((part) => typeof part === "string" && part.trim().length > 0);
  return parts.length > 0 ? parts.join(", ") : fallback;
}

function levenshteinDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const row = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    let prevDiagonal = row[0];
    row[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const temp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prevDiagonal + cost
      );
      prevDiagonal = temp;
    }
  }

  return row[b.length];
}

async function resolveLocation(query: string): Promise<ResolvedLocation | null> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return null;

  const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoUrl.searchParams.set("name", normalizedQuery);
  geoUrl.searchParams.set("count", "5");
  geoUrl.searchParams.set("language", "en");
  geoUrl.searchParams.set("format", "json");

  const res = await fetch(geoUrl.toString());
  if (!res.ok) {
    throw new Error(`Geocoding request failed with status ${res.status}`);
  }

  const json = await res.json();
  const results = Array.isArray(json?.results) ? json.results : [];
  const place = results.find((candidate: GeoPlace) => isExactCityMatch(normalizedQuery, candidate));

  if (!place || typeof place.latitude !== "number" || typeof place.longitude !== "number") {
    return null;
  }

  return {
    city: formatLocationLabel(place, normalizedQuery),
    lat: place.latitude,
    lon: place.longitude,
  };
}

async function fetchLocationSuggestions(query: string): Promise<ResolvedLocation[]> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return [];
  const normalizedLookup = normalizeGeoText(normalizedQuery);

  const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoUrl.searchParams.set("name", normalizedQuery);
  geoUrl.searchParams.set("count", "5");
  geoUrl.searchParams.set("language", "en");
  geoUrl.searchParams.set("format", "json");

  const res = await fetch(geoUrl.toString());
  if (!res.ok) {
    throw new Error(`Geocoding suggestions request failed with status ${res.status}`);
  }

  const json = await res.json();
  const results: GeoPlace[] = Array.isArray(json?.results) ? json.results : [];

  const rankedSuggestions = results
    .filter((place) => typeof place?.latitude === "number" && typeof place?.longitude === "number")
    .map((place) => {
      const cityName = typeof place.name === "string" ? normalizeGeoText(place.name) : "";
      const distance = cityName ? levenshteinDistance(normalizedLookup, cityName) : Number.MAX_SAFE_INTEGER;

      return {
        city: formatLocationLabel(place, normalizedQuery),
        lat: place.latitude as number,
        lon: place.longitude as number,
        distance,
      };
    })
    .sort((a, b) => {
      if (a.distance !== b.distance) return a.distance - b.distance;
      return a.city.localeCompare(b.city);
    });

  const uniqueSuggestions: ResolvedLocation[] = [];
  const seen = new Set<string>();

  for (const suggestion of rankedSuggestions) {
    const key = `${suggestion.city}-${suggestion.lat}-${suggestion.lon}`;
    if (seen.has(key)) continue;

    seen.add(key);
    uniqueSuggestions.push({
      city: suggestion.city,
      lat: suggestion.lat,
      lon: suggestion.lon,
    });

    if (uniqueSuggestions.length >= 3) break;
  }

  return uniqueSuggestions;
}

async function fetchForecastBundle(city: string, lat: number, lon: number): Promise<{ days: ForecastDay[]; meta: ForecastMeta | null }> {
  const res = await fetch(`/api/weather/forecast?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city)}`);
  const json = await res.json();

  return {
    days: Array.isArray(json?.days) ? json.days : [],
    meta: json?.meta || null,
  };
}

async function fetchCurrentWeather(city: string, lat: number, lon: number): Promise<CurrentWeather> {
  const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city)}`);
  const json = await res.json();

  return {
    temperature: json?.temperature ?? null,
    feelsLike: json?.feelsLike ?? null,
    humidity: json?.humidity ?? null,
    wind: json?.wind ?? null,
    condition: json?.condition || "",
    updatedAt: json?.updatedAt || null,
  };
}

function pickGlyph(day: ForecastDay) {
  const condition = day.condition.toLowerCase();
  const rainChance = day.precipitationChance || 0;

  if (condition.includes("thunder")) return <CloudLightning className="w-7 h-7 text-amber-500" />;
  if (condition.includes("rain") || condition.includes("drizzle") || rainChance >= 45) return <CloudRain className="w-7 h-7 text-sky-500" />;
  if (condition.includes("cloud")) return <Cloud className="w-7 h-7 text-slate-400" />;
  if (condition.includes("clear") || condition.includes("sun")) return <Sun className="w-7 h-7 text-amber-500" />;
  return <CloudSun className="w-7 h-7 text-amber-500" />;
}

function buildCalendar(days: ForecastDay[], activeMonth: number, weekStart: WeekStart): CalendarCell[] {
  const monthDays = days
    .filter((day) => new Date(day.date).getMonth() === activeMonth)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (monthDays.length === 0) return [];

  const firstDay = new Date(monthDays[0].date).getDay();
  const offset = weekStart === "sunday" ? firstDay : (firstDay + 6) % 7;

  const cells: CalendarCell[] = [];

  for (let i = 0; i < offset; i += 1) {
    cells.push({ key: `blank-${i}`, day: null });
  }

  for (const day of monthDays) {
    cells.push({ key: day.date, day });
  }

  const total = Math.ceil(cells.length / 7) * 7;
  while (cells.length < total) {
    cells.push({ key: `tail-${cells.length}`, day: null });
  }

  return cells;
}

function WeatherPageContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const w = t.weather;

  const MONTHS = [
    w.monthJan, w.monthFeb, w.monthMar, w.monthApr,
    w.monthMay, w.monthJun, w.monthJul, w.monthAug,
    w.monthSep, w.monthOct, w.monthNov, w.monthDec,
  ];

  const MONTHS_FULL = [
    w.monthFullJan, w.monthFullFeb, w.monthFullMar, w.monthFullApr,
    w.monthFullMay, w.monthFullJun, w.monthFullJul, w.monthFullAug,
    w.monthFullSep, w.monthFullOct, w.monthFullNov, w.monthFullDec,
  ];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [city, setCity] = useState(DEFAULT_CITY);
  const [current, setCurrent] = useState<CurrentWeather | null>(null);
  const [forecastMeta, setForecastMeta] = useState<ForecastMeta | null>(null);
  const [forecastDays, setForecastDays] = useState<ForecastDay[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<ResolvedLocation[]>([]);
  const [viewMode, setViewMode] = useState<ForecastViewMode>("full-year");
  const [activeMonth, setActiveMonth] = useState(new Date().getMonth());
  const [weekStart, setWeekStart] = useState<WeekStart>("sunday");

  const weekdayLabels = weekStart === "sunday"
    ? [w.daySun, w.dayMon, w.dayTue, w.dayWed, w.dayThu, w.dayFri, w.daySat]
    : [w.dayMon, w.dayTue, w.dayWed, w.dayThu, w.dayFri, w.daySat, w.daySun];

  const visibleDays = useMemo(
    () => (viewMode === "full-year" ? forecastDays : forecastDays.filter((day) => day.source === "forecast")),
    [forecastDays, viewMode]
  );

  const monthAvailability = useMemo(() => {
    const forecastOnly = Array.from({ length: 12 }, (_, month) =>
      forecastDays.some((day) => day.source === "forecast" && new Date(day.date).getMonth() === month)
    );

    const fullYear = Array.from({ length: 12 }, (_, month) =>
      forecastDays.some((day) => new Date(day.date).getMonth() === month)
    );

    return { forecastOnly, fullYear };
  }, [forecastDays]);

  const visibleRange = useMemo(
    () => ({
      start: visibleDays[0]?.date || null,
      end: visibleDays[visibleDays.length - 1]?.date || null,
      count: visibleDays.length,
    }),
    [visibleDays]
  );

  const activeMonthDays = useMemo(
    () => visibleDays.filter((day) => new Date(day.date).getMonth() === activeMonth),
    [visibleDays, activeMonth]
  );

  const calendarCells = useMemo(
    () => buildCalendar(visibleDays, activeMonth, weekStart),
    [visibleDays, activeMonth, weekStart]
  );

  useEffect(() => {
    if (visibleDays.length === 0) return;

    const hasActiveMonth = visibleDays.some((day) => new Date(day.date).getMonth() === activeMonth);
    if (!hasActiveMonth) {
      setActiveMonth(new Date(visibleDays[0].date).getMonth());
    }
  }, [visibleDays, activeMonth]);

  useEffect(() => {
    async function initialize() {
      setLoading(true);
      setError(null);
      setSearchSuggestions([]);

      try {
        const cityParam = (searchParams.get("city") || DEFAULT_CITY).trim();
        const latParam = Number(searchParams.get("lat"));
        const lonParam = Number(searchParams.get("lon"));

        const hasCoords = Number.isFinite(latParam) && Number.isFinite(lonParam);
        let location = hasCoords
          ? { city: cityParam, lat: latParam, lon: lonParam }
          : cityParam.trim().toLowerCase() === DEFAULT_CITY.toLowerCase()
            ? { city: DEFAULT_CITY, lat: DEFAULT_COORDS.lat, lon: DEFAULT_COORDS.lon }
            : await resolveLocation(cityParam);

        if (!location) {
          location = { city: DEFAULT_CITY, lat: DEFAULT_COORDS.lat, lon: DEFAULT_COORDS.lon };
        }

        setCity(location.city);
        setSearchInput(location.city);

        const [{ days, meta }, currentWeather] = await Promise.all([
          fetchForecastBundle(location.city, location.lat, location.lon),
          fetchCurrentWeather(location.city, location.lat, location.lon),
        ]);
        setForecastDays(days);
        setForecastMeta(meta);
        setCurrent(currentWeather);

        if (days.length > 0) {
          setActiveMonth(new Date(days[0].date).getMonth());
        }
      } catch (initError) {
        console.error(initError);
        setError(w.errorLoad);
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [searchParams]);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchInput.trim();
    if (!query) return;

    setLoading(true);
    setError(null);
    setSearchSuggestions([]);

    try {
      const location = await resolveLocation(query);
      if (!location) {
        const suggestions = await fetchLocationSuggestions(query);
        setSearchSuggestions(suggestions);
        setError(suggestions.length > 0 ? w.errorDidYouMean : w.errorNotFound);
        return;
      }

      setCity(location.city);

      const [{ days, meta }, currentWeather] = await Promise.all([
        fetchForecastBundle(location.city, location.lat, location.lon),
        fetchCurrentWeather(location.city, location.lat, location.lon),
      ]);
      setForecastDays(days);
      setForecastMeta(meta);
      setCurrent(currentWeather);
      if (days.length > 0) {
        setActiveMonth(new Date(days[0].date).getMonth());
      }

      const params = new URLSearchParams({
        city: location.city,
        lat: String(location.lat),
        lon: String(location.lon),
      });
      window.history.replaceState(null, "", `/weather?${params.toString()}`);
    } catch (searchError) {
      console.error(searchError);
      setError(w.errorTryAnother);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionSelect = async (location: ResolvedLocation) => {
    setLoading(true);
    setError(null);
    setSearchSuggestions([]);

    try {
      setCity(location.city);
      setSearchInput(location.city);

      const [{ days, meta }, currentWeather] = await Promise.all([
        fetchForecastBundle(location.city, location.lat, location.lon),
        fetchCurrentWeather(location.city, location.lat, location.lon),
      ]);
      setForecastDays(days);
      setForecastMeta(meta);
      setCurrent(currentWeather);
      if (days.length > 0) {
        setActiveMonth(new Date(days[0].date).getMonth());
      }

      const params = new URLSearchParams({
        city: location.city,
        lat: String(location.lat),
        lon: String(location.lon),
      });
      window.history.replaceState(null, "", `/weather?${params.toString()}`);
    } catch (suggestionError) {
      console.error(suggestionError);
      setError(w.errorLocationLoad);
    } finally {
      setLoading(false);
    }
  };

  const handleViewModeChange = (nextMode: ForecastViewMode) => {
    if (nextMode === viewMode) return;

    const target = nextMode === "full-year" ? monthAvailability.fullYear : monthAvailability.forecastOnly;
    const other = nextMode === "full-year" ? monthAvailability.forecastOnly : monthAvailability.fullYear;

    const firstClearlyDifferent = target.findIndex((enabled, month) => enabled && !other[month]);
    const firstAvailableTargetMonth = target.findIndex((enabled) => enabled);

    setViewMode(nextMode);

    if (firstClearlyDifferent >= 0) {
      setActiveMonth(firstClearlyDifferent);
      return;
    }

    if (firstAvailableTargetMonth >= 0) {
      setActiveMonth(firstAvailableTargetMonth);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)]">{city} {w.forecastTitle}</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">{w.subtitle}</p>
            {current && (
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {w.now}: {current.temperature !== null ? `${Math.round(current.temperature)}°C` : "--"} • {w.feels} {current.feelsLike !== null ? `${Math.round(current.feelsLike)}°C` : "--"} • {w.humidity} {current.humidity !== null ? `${Math.round(current.humidity)}%` : "--"} • {w.wind} {current.wind !== null ? `${Math.round(current.wind)} km/h` : "--"}
              </p>
            )}
            {forecastMeta && (
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {w.coverage}: {visibleRange.start || forecastMeta.rangeStart || "--"} {w.to} {visibleRange.end || forecastMeta.rangeEnd || "--"} • {visibleRange.count} {w.days} • {w.source}: {forecastMeta.provider}
                {viewMode === "forecast-only"
                  ? ` • ${w.forecastOnlyNote}`
                  : forecastMeta.includesClimateProjection
                    ? ` • ${w.includesClimate}`
                    : ""}
              </p>
            )}
          </div>

          <form onSubmit={handleSearch} className="flex gap-2 w-full lg:w-[360px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={w.searchPlaceholder}
                className="w-full h-10 rounded-xl border border-[var(--border)] bg-transparent pl-9 pr-3 text-sm outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 transition-colors"
            >
              {w.searchBtn}
            </button>
          </form>

          {searchSuggestions.length > 0 && (
            <div className="w-full lg:w-[360px] flex flex-wrap gap-2">
              {searchSuggestions.map((suggestion) => (
                <button
                  key={`${suggestion.city}-${suggestion.lat}-${suggestion.lon}`}
                  type="button"
                  onClick={() => handleSuggestionSelect(suggestion)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-primary)] hover:bg-amber-50"
                >
                  {suggestion.city}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-b border-[var(--border)] overflow-x-auto">
          <div className="grid grid-cols-12 min-w-[720px] rounded-lg overflow-hidden border border-[var(--border)]">
            {MONTHS.map((month, monthIndex) => {
              const enabled = visibleDays.some((day) => new Date(day.date).getMonth() === monthIndex);
              return (
                <button
                  key={month}
                  type="button"
                  disabled={!enabled}
                  onClick={() => setActiveMonth(monthIndex)}
                  className={`px-3 py-3 text-sm font-bold border-r border-[var(--border)] last:border-r-0 transition-colors ${activeMonth === monthIndex
                    ? "bg-amber-50 text-amber-700"
                    : enabled
                      ? "bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-amber-50"
                      : "bg-[var(--bg-secondary)] text-[var(--text-secondary)] opacity-50 cursor-not-allowed"
                    }`}
                >
                  {month}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-3 flex-wrap border-b border-[var(--border)]">
          <h2 className="text-4xl font-light text-[var(--text-primary)]">{MONTHS_FULL[activeMonth]}</h2>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">{w.dataRange}</span>
              <div className="inline-flex rounded-lg border border-[var(--border)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleViewModeChange("forecast-only")}
                  className={`px-3 py-1.5 text-sm ${viewMode === "forecast-only" ? "bg-[var(--bg-secondary)] font-semibold" : "bg-white"}`}
                >
                  {w.forecastOnlyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => handleViewModeChange("full-year")}
                  className={`px-3 py-1.5 text-sm border-l border-[var(--border)] ${viewMode === "full-year" ? "bg-[var(--bg-secondary)] font-semibold" : "bg-white"}`}
                >
                  {w.fullYear}
                </button>
              </div>
              <span className="text-xs text-[var(--text-secondary)]">{visibleRange.count} {w.days}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">{w.startWeekOn}</span>
              <div className="inline-flex rounded-lg border border-[var(--border)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setWeekStart("sunday")}
                  className={`px-3 py-1.5 text-sm ${weekStart === "sunday" ? "bg-[var(--bg-secondary)] font-semibold" : "bg-white"}`}
                >
                  {w.sunday}
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStart("monday")}
                  className={`px-3 py-1.5 text-sm border-l border-[var(--border)] ${weekStart === "monday" ? "bg-[var(--bg-secondary)] font-semibold" : "bg-white"}`}
                >
                  {w.monday}
                </button>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
          </div>
        ) : error ? (
          <div className="py-12 text-center text-[var(--text-secondary)]">{error}</div>
        ) : activeMonthDays.length === 0 ? (
          <div className="py-12 text-center text-[var(--text-secondary)]">{w.noData}</div>
        ) : (
          <>
            <div className="grid grid-cols-7 border-b border-[var(--border)]">
              {weekdayLabels.map((label, index) => {
                const isWeekend = weekStart === "sunday" ? index === 0 || index === 6 : index === 5 || index === 6;
                return (
                  <div
                    key={label + index}
                    className={`py-3 text-center text-4 font-medium ${isWeekend ? "text-red-500" : "text-[var(--text-primary)]"}`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-7">
              {calendarCells.map((cell) => {
                if (!cell.day) {
                  return <div key={cell.key} className="min-h-[130px] border-r border-b border-[var(--border)] bg-[var(--bg-secondary)]/40" />;
                }

                const dateObj = new Date(cell.day.date);
                const dayIndex = weekStart === "sunday" ? dateObj.getDay() : (dateObj.getDay() + 6) % 7;
                const isWeekend = dayIndex === 0 || dayIndex === 6;

                return (
                  <div key={cell.key} className="min-h-[130px] border-r border-b border-[var(--border)] p-2 bg-[#f6f2e8]">
                    <div className="flex items-start justify-between">
                      <div className={`text-2xl font-medium ${isWeekend ? "text-red-500" : "text-[var(--text-primary)]"}`}>
                        {dateObj.getDate()}
                      </div>
                      <Moon className="w-4 h-4 text-slate-500" />
                    </div>

                    <div className="mt-1">{pickGlyph(cell.day)}</div>

                    <div className="mt-1 text-3xl font-bold text-[var(--text-primary)]">
                      +{cell.day.tempMax !== null ? Math.round(cell.day.tempMax) : "--"}°
                    </div>
                    <div className="text-xl text-[var(--text-secondary)]">
                      {w.night} +{cell.day.tempMin !== null ? Math.round(cell.day.tempMin) : "--"}°
                    </div>
                    {cell.day.source === "climate" && (
                      <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                        {w.projection}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function WeatherPage() {
  return (
    <Suspense
      fallback={(
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
            <div className="py-16 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          </div>
        </div>
      )}
    >
      <WeatherPageContent />
    </Suspense>
  );
}
