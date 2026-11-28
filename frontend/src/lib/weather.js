// lib/weather.js
// Open-Meteo Weather Service with In-Memory Caching & Offline Fallback
// Provides 7-day meteorological forecasts and computes a 0-1 weatherComfort score

// In-memory cache mapping siteId or coords to { data, timestamp }
const weatherCache = new Map();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour TTL

/**
 * Weather codes based on WMO standards
 */
export function getWeatherDescription(code) {
  if (code === 0) return { label: "Clear Sky", icon: "Sun", isRain: false };
  if (code <= 3) return { label: "Partly Cloudy", icon: "CloudSun", isRain: false };
  if (code <= 48) return { label: "Foggy / Hazy", icon: "CloudFog", isRain: false };
  if (code <= 67) return { label: "Rain Showers", icon: "CloudRain", isRain: true };
  if (code <= 82) return { label: "Heavy Rain", icon: "CloudRain", isRain: true };
  if (code >= 95) return { label: "Thunderstorm", icon: "CloudLightning", isRain: true };
  return { label: "Pleasant", icon: "Sun", isRain: false };
}

/**
 * Computes a 0.0 to 1.0 weather comfort index for outdoor heritage exploration.
 * Optimum range: 20°C - 27°C with zero precipitation.
 */
export function calculateWeatherComfort(temperature, rainMm = 0, humidity = 50) {
  let score = 1.0;

  // Temperature penalties
  if (temperature < 15) {
    score -= (15 - temperature) * 0.04;
  } else if (temperature > 28) {
    score -= (temperature - 28) * 0.05; // Heat penalty
  }

  // Rain penalty (heavily discourages outdoor monument walking)
  if (rainMm > 0) {
    score -= Math.min(0.5, 0.2 + rainMm * 0.1);
  }

  // Humidity penalty if hot
  if (temperature > 30 && humidity > 70) {
    score -= 0.15;
  }

  return Math.max(0.1, Math.min(1.0, Math.round(score * 100) / 100));
}

/**
 * Deterministic offline fallback weather generator based on latitude, longitude, and month.
 */
function getOfflineFallbackWeather(lat, lon, dateStr) {
  const targetDate = dateStr ? new Date(dateStr) : new Date();
  const month = targetDate.getMonth(); // 0 = Jan, 11 = Dec

  // Indian seasonal temperature approximation
  let baseTemp = 24;
  let rainChance = 5;
  let weatherCode = 1;

  if (month >= 3 && month <= 5) {
    // Summer (Apr-Jun)
    baseTemp = 36;
    rainChance = 10;
  } else if (month >= 6 && month <= 8) {
    // Monsoon (Jul-Sep)
    baseTemp = 30;
    rainChance = 65;
    weatherCode = 61;
  } else if (month >= 9 && month <= 10) {
    // Autumn (Oct-Nov)
    baseTemp = 26;
    rainChance = 10;
  } else {
    // Winter (Dec-Feb)
    baseTemp = 20;
    rainChance = 5;
    weatherCode = 0;
  }

  const hours = [];
  for (let h = 6; h <= 20; h++) {
    const tempCurve = Math.sin(((h - 8) / 12) * Math.PI);
    const hourlyTemp = Math.round((baseTemp + tempCurve * 5) * 10) / 10;
    const rainMm = weatherCode >= 60 ? (Math.sin(h) > 0 ? 1.5 : 0) : 0;
    const comfort = calculateWeatherComfort(hourlyTemp, rainMm, 55);

    hours.push({
      hour: h,
      temperature: hourlyTemp,
      rain: rainMm,
      comfort,
      weatherCode,
      description: getWeatherDescription(weatherCode).label,
    });
  }

  return {
    source: "ESTIMATED",
    isFallback: true,
    temperature: baseTemp,
    humidity: 50,
    rainMm: weatherCode >= 60 ? 2.0 : 0.0,
    comfort: calculateWeatherComfort(baseTemp, weatherCode >= 60 ? 2.0 : 0.0),
    weatherCode,
    description: getWeatherDescription(weatherCode).label,
    hourly: hours,
  };
}

/**
 * Fetches 7-day weather forecast from Open-Meteo API with caching and fallback.
 */
export async function getSiteWeather(latitude, longitude, targetDateStr = null) {
  const cacheKey = `${Number(latitude).toFixed(2)}_${Number(longitude).toFixed(2)}`;
  const now = Date.now();

  const cached = weatherCache.get(cacheKey);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,rain,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000); // 4-second timeout

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Open-Meteo responded with status ${res.status}`);

    const apiData = await res.json();
    const currentHourIdx = new Date().getHours();

    const currentTemp = apiData.hourly?.temperature_2m?.[currentHourIdx] ?? 26;
    const currentRain = apiData.hourly?.rain?.[currentHourIdx] ?? 0;
    const currentHumidity = apiData.hourly?.relative_humidity_2m?.[currentHourIdx] ?? 50;
    const currentCode = apiData.hourly?.weather_code?.[currentHourIdx] ?? 0;

    const weatherInfo = getWeatherDescription(currentCode);
    const comfortScore = calculateWeatherComfort(currentTemp, currentRain, currentHumidity);

    // Build hourly table for operating hours (6 AM to 8 PM)
    const operatingHourly = [];
    for (let h = 6; h <= 20; h++) {
      const hTemp = apiData.hourly?.temperature_2m?.[h] ?? 25;
      const hRain = apiData.hourly?.rain?.[h] ?? 0;
      const hHum = apiData.hourly?.relative_humidity_2m?.[h] ?? 50;
      const hCode = apiData.hourly?.weather_code?.[h] ?? 0;

      operatingHourly.push({
        hour: h,
        temperature: hTemp,
        rain: hRain,
        comfort: calculateWeatherComfort(hTemp, hRain, hHum),
        weatherCode: hCode,
        description: getWeatherDescription(hCode).label,
      });
    }

    // Daily 7-day overview
    const dailyForecast = (apiData.daily?.time || []).map((date, idx) => ({
      date,
      maxTemp: apiData.daily?.temperature_2m_max?.[idx],
      minTemp: apiData.daily?.temperature_2m_min?.[idx],
      rainProb: apiData.daily?.precipitation_probability_max?.[idx],
      weatherCode: apiData.daily?.weather_code?.[idx],
      description: getWeatherDescription(apiData.daily?.weather_code?.[idx]).label,
    }));

    const result = {
      source: "ESTIMATED",
      isFallback: false,
      temperature: currentTemp,
      humidity: currentHumidity,
      rainMm: currentRain,
      comfort: comfortScore,
      weatherCode: currentCode,
      description: weatherInfo.label,
      hourly: operatingHourly,
      daily: dailyForecast,
      lastUpdated: new Date().toISOString(),
    };

    weatherCache.set(cacheKey, { data: result, timestamp: now });
    return result;
  } catch (error) {
    console.warn("Open-Meteo fetch failed (using graceful fallback):", error.message);
    const fallback = getOfflineFallbackWeather(latitude, longitude, targetDateStr);
    weatherCache.set(cacheKey, { data: fallback, timestamp: now });
    return fallback;
  }
}
