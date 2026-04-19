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

type WeatherResponse = {
  city: string;
  temperature: number | null;
  feelsLike: number | null;
  humidity: number | null;
  wind: number | null;
  condition: string;
  updatedAt: string | null;
};

function findHourlyIndex(times: unknown, targetTime: string): number {
  if (!Array.isArray(times)) return -1;
  return times.findIndex((item) => item === targetTime);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const lat = parseFloat(searchParams.get("lat") || String(DEFAULT_COORDS.lat));
    const lon = parseFloat(searchParams.get("lon") || String(DEFAULT_COORDS.lon));
    const city = searchParams.get("city") || DEFAULT_CITY;

    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.searchParams.set("latitude", String(lat));
    weatherUrl.searchParams.set("longitude", String(lon));
    weatherUrl.searchParams.set("current", "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m");
    weatherUrl.searchParams.set("hourly", "relative_humidity_2m,apparent_temperature");
    weatherUrl.searchParams.set("timezone", "auto");

    const res = await fetch(weatherUrl.toString(), {
      headers: { "User-Agent": "NewsProject/1.0" },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      const fallback: WeatherResponse = {
        city,
        temperature: null,
        feelsLike: null,
        humidity: null,
        wind: null,
        condition: "Weather unavailable",
        updatedAt: null,
      };

      return NextResponse.json(fallback);
    }

    const json = await res.json();
    const current = json?.current ?? {};
    const updatedAt = typeof current.time === "string" ? current.time : null;
    const hourly = json?.hourly ?? {};

    let feelsLike = typeof current.apparent_temperature === "number" ? current.apparent_temperature : null;
    let humidity = typeof current.relative_humidity_2m === "number" ? current.relative_humidity_2m : null;

    if (updatedAt) {
      const hourlyIndex = findHourlyIndex(hourly.time, updatedAt);
      if (hourlyIndex >= 0) {
        if (feelsLike === null && typeof hourly.apparent_temperature?.[hourlyIndex] === "number") {
          feelsLike = hourly.apparent_temperature[hourlyIndex];
        }

        if (humidity === null && typeof hourly.relative_humidity_2m?.[hourlyIndex] === "number") {
          humidity = hourly.relative_humidity_2m[hourlyIndex];
        }
      }
    }

    const code = Number(current.weather_code);
    const payload: WeatherResponse = {
      city,
      temperature: typeof current.temperature_2m === "number" ? current.temperature_2m : null,
      feelsLike,
      humidity,
      wind: typeof current.wind_speed_10m === "number" ? current.wind_speed_10m : null,
      condition: weatherCodeMap[code] || "Weather update",
      updatedAt,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("[weather] Error:", error);

    return NextResponse.json({
      city: DEFAULT_CITY,
      temperature: null,
      feelsLike: null,
      humidity: null,
      wind: null,
      condition: "Weather unavailable",
      updatedAt: null,
    } satisfies WeatherResponse);
  }
}
