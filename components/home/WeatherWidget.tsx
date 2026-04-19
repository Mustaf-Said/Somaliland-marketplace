"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CloudSun, Loader2, MapPin, Search, Wind } from "lucide-react";

const DEFAULT_CITY = "Hargeisa";

const SOMALI_CITIES = [
  { label: "Hargeisa", city: "Hargeisa", lat: 9.56, lon: 44.06 },
  { label: "Burao", city: "Burao", lat: 8.41, lon: 45.53 },
  { label: "Borama", city: "Borama", lat: 9.94, lon: 43.18 },
  { label: "Berbera", city: "Berbera", lat: 10.44, lon: 45.01 },
  { label: "Ceerigaabo", city: "Ceerigaabo", lat: 10.62, lon: 47.37 },
  { label: "Las Anod", city: "Las Anod", lat: 8.48, lon: 47.36 },
];

type WeatherState = {
  city: string;
  temperature: number | null;
  feelsLike: number | null;
  humidity: number | null;
  wind: number | null;
  condition: string;
  updatedAt: string | null;
};

type CityWeatherRow = WeatherState & {
  lat: number;
  lon: number;
};

async function fetchWeatherData(lat: number, lon: number, city: string): Promise<WeatherState> {
  const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&city=${encodeURIComponent(city)}`);
  const json = await res.json();

  return {
    city: json.city,
    temperature: json.temperature,
    feelsLike: json.feelsLike,
    humidity: json.humidity,
    wind: json.wind,
    condition: json.condition,
    updatedAt: json.updatedAt,
  };
}

async function resolveLocation(query: string) {
  const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geoUrl.searchParams.set("name", query);
  geoUrl.searchParams.set("count", "1");
  geoUrl.searchParams.set("language", "en");
  geoUrl.searchParams.set("format", "json");

  const res = await fetch(geoUrl.toString());
  const json = await res.json();
  const place = json?.results?.[0];

  if (!place || typeof place.latitude !== "number" || typeof place.longitude !== "number") {
    throw new Error("Location not found");
  }

  return {
    city: place.name || query,
    lat: place.latitude,
    lon: place.longitude,
  };
}

function weatherPageUrl(city: string, lat: number, lon: number) {
  const params = new URLSearchParams({
    city,
    lat: String(lat),
    lon: String(lon),
  });
  return `/weather?${params.toString()}`;
}

export default function WeatherWidget() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [weather, setWeather] = useState<WeatherState>({
    city: DEFAULT_CITY,
    temperature: null,
    feelsLike: null,
    humidity: null,
    wind: null,
    condition: "",
    updatedAt: null,
  });
  const [cityRows, setCityRows] = useState<CityWeatherRow[]>([]);

  const loadWeather = async (city: string, lat: number, lon: number) => {
    setError(null);

    try {
      setWeather(await fetchWeatherData(lat, lon, city));
    } catch (loadError) {
      console.error(loadError);
      setError("Unable to load weather data.");
    }
  };

  useEffect(() => {
    async function initialize() {
      setLoading(true);
      setError(null);

      try {
        const rows = await Promise.all(
          SOMALI_CITIES.map(async (item) => {
            const data = await fetchWeatherData(item.lat, item.lon, item.city);
            return {
              ...data,
              lat: item.lat,
              lon: item.lon,
            };
          })
        );

        setCityRows(rows);

        const active = rows.find((row) => row.city.toLowerCase() === DEFAULT_CITY.toLowerCase()) || rows[0];
        if (active) {
          setWeather(active);
        }
      } catch (initError) {
        console.error(initError);
        setError("Unable to load city weather list.");
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchInput.trim();
    if (!query) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const location = await resolveLocation(query);
      await loadWeather(location.city, location.lat, location.lon);
      router.push(weatherPageUrl(location.city, location.lat, location.lon));
    } catch (searchError) {
      console.error(searchError);
      setError("Unable to find that location. Try another city or country.");
    } finally {
      setLoading(false);
    }
  };

  const handleCityClick = async (item: CityWeatherRow) => {
    setSearchInput(item.city);
    setWeather(item);
    router.push(weatherPageUrl(item.city, item.lat, item.lon));
  };

  if (loading) {
    return (
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6 h-48 flex items-center justify-center text-sm text-[var(--text-secondary)]">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-sky-500" />
          <h3 className="font-bold text-[var(--text-primary)]">Weather</h3>
        </div>
        <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
          <MapPin className="w-3 h-3" />
          {weather.city}
        </div>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search city or country"
                className="w-full h-10 rounded-xl border border-[var(--border)] bg-transparent pl-9 pr-3 text-sm outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:bg-amber-600 transition-colors"
            >
              Search
            </button>
          </form>
          <div className="rounded-xl border border-[var(--border)] overflow-hidden">
            <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] bg-[var(--bg-secondary)]">
              Somalia Cities (Current)
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)]">
              {cityRows.map((item) => (
                <button
                  key={item.city}
                  type="button"
                  onClick={() => handleCityClick(item)}
                  className={`w-full px-3 py-2 text-left transition-colors ${weather.city.toLowerCase() === item.city.toLowerCase()
                    ? "bg-amber-50"
                    : "hover:bg-[var(--bg-secondary)]"
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{item.city}</span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {item.temperature !== null ? `${Math.round(item.temperature)}°C` : "--"}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    {item.condition} • View 30-day forecast
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-[var(--text-secondary)] mb-1">{weather.condition}</p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-[var(--text-primary)]">
                {weather.temperature !== null ? Math.round(weather.temperature) : "--"}°C
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Feels {weather.feelsLike !== null ? Math.round(weather.feelsLike) : "--"}°C
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--text-secondary)]">Humidity</p>
            <p className="text-lg font-semibold text-[var(--text-primary)]">
              {weather.humidity !== null ? weather.humidity : "--"}%
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-1">
            <Wind className="w-3 h-3" />
            {weather.wind !== null ? `${Math.round(weather.wind)} km/h` : "--"} wind
          </div>
          <div>{weather.updatedAt ? `Updated ${new Date(weather.updatedAt).toLocaleTimeString()}` : ""}</div>
        </div>
      </div>
    </div>
  );
}
