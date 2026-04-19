import { NextResponse } from "next/server";

const DEFAULT_CITY = "Hargeisa";
const DEFAULT_COORDS = { lat: 9.56, lon: 44.06 };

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
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get("lat") || String(DEFAULT_COORDS.lat));
    const lon = parseFloat(searchParams.get("lon") || String(DEFAULT_COORDS.lon));
    const city = searchParams.get("city") || DEFAULT_CITY;

    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.searchParams.set("latitude", String(lat));
    forecastUrl.searchParams.set("longitude", String(lon));
    forecastUrl.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max");
    forecastUrl.searchParams.set("past_days", "14");
    forecastUrl.searchParams.set("forecast_days", "16");
    forecastUrl.searchParams.set("timezone", "auto");

    const res = await fetch(forecastUrl.toString(), {
      headers: { "User-Agent": "NewsProject/1.0" },
    });

    if (!res.ok) {
      return NextResponse.json({ city, days: [] as ForecastDay[] });
    }

    const json = await res.json();
    const daily = json?.daily;

    if (!daily?.time || !Array.isArray(daily.time)) {
      return NextResponse.json({ city, days: [] as ForecastDay[] });
    }

    const days: ForecastDay[] = daily.time.map((date: string, index: number) => {
      const code = Number(daily.weather_code?.[index]);

      return {
        date,
        tempMax: typeof daily.temperature_2m_max?.[index] === "number" ? daily.temperature_2m_max[index] : null,
        tempMin: typeof daily.temperature_2m_min?.[index] === "number" ? daily.temperature_2m_min[index] : null,
        precipitationChance:
          typeof daily.precipitation_probability_max?.[index] === "number"
            ? daily.precipitation_probability_max[index]
            : null,
        condition: weatherCodeMap[code] || "Weather update",
      };
    });

    return NextResponse.json({ city, days });
  } catch (error) {
    console.error("[weather-forecast] Error:", error);
    return NextResponse.json({ city: DEFAULT_CITY, days: [] as ForecastDay[] });
  }
}
