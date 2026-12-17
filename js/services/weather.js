/** 대전의 현재 날씨와 미세먼지. Open-Meteo 공개 API를 쓴다(키 필요 없음). */

import { DAEJEON_CENTER } from '../config.js';

const CACHE_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 8_000;
let cached = null;

async function getJson(baseUrl, params) {
  const query = new URLSearchParams({
    latitude: DAEJEON_CENTER.lat,
    longitude: DAEJEON_CENTER.lng,
    timezone: 'Asia/Seoul',
    ...params,
  });
  const response = await fetch(`${baseUrl}?${query}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
  return response.json();
}

export async function fetchCurrentWeather() {
  if (cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached.weather;

  const [forecast, air] = await Promise.all([
    getJson('https://api.open-meteo.com/v1/forecast', {
      current: 'temperature_2m,precipitation,wind_speed_10m,weather_code,is_day',
      hourly: 'precipitation_probability',
      forecast_hours: 3,
    }),
    // 미세먼지 조회가 실패해도 날씨는 보여 준다.
    getJson('https://air-quality-api.open-meteo.com/v1/air-quality', { current: 'pm2_5' }).catch(() => null),
  ]);

  const weather = {
    temperature: forecast.current.temperature_2m,
    precipitation: forecast.current.precipitation,
    windKmh: forecast.current.wind_speed_10m,
    weatherCode: forecast.current.weather_code,
    isDay: forecast.current.is_day === 1,
    rainChance: Math.max(0, ...forecast.hourly.precipitation_probability),
    pm25: air?.current?.pm2_5 ?? null,
  };
  cached = { weather, fetchedAt: Date.now() };
  return weather;
}
