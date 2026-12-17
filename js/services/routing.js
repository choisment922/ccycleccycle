/**
 * 자전거 경로 조회. 공개 경로 서버 BRouter(brouter.de)를 쓴다.
 * API 키가 필요 없고 고도와 회전 안내를 함께 준다.
 * 서버가 응답하지 않으면 직선으로 이은 어림 경로를 돌려주고 isEstimate로 표시한다.
 */

import { ROAD_DETOUR_FACTOR } from '../config.js';
import { distanceBetween } from '../domain/geo.js';

const BROUTER_URL = 'https://brouter.de/brouter';
const TIMEOUT_MS = 15_000;
/** 공개 서버는 붐비면 요청을 바로 끊는다. 잠깐 쉬었다가 이 간격(ms)으로 다시 시도한다. */
const RETRY_DELAYS_MS = [800, 2_000];

/** 화면에 보이는 경로 종류와 BRouter 프로필의 대응 */
export const ROUTE_STYLES = {
  comfortable: 'safety',
  direct: 'trekking',
};

const routeCache = new Map();

/** BRouter 회전 각도를 안내에 쓸 방향으로 바꾼다. 거의 직진이면 null. */
export function turnDirection(angle, roundaboutExit = 0) {
  if (roundaboutExit !== 0) return 'roundabout';
  const size = Math.abs(angle);
  if (size < 25) return null;
  if (size > 150) return 'uturn';
  const side = angle < 0 ? 'left' : 'right';
  return size < 60 ? `slight-${side}` : side;
}

export function parseRoute(geojson) {
  const { properties, geometry } = geojson.features[0];
  const points = geometry.coordinates.map(([lng, lat, elevationM]) => ({ lat, lng, elevationM }));
  const turns = (properties.voicehints ?? [])
    .map(([pointIndex, , roundaboutExit, , angle]) => ({
      pointIndex,
      direction: turnDirection(angle, roundaboutExit),
    }))
    .filter((turn) => turn.direction && turn.pointIndex < points.length);
  return {
    points,
    turns,
    distanceM: Number(properties['track-length']),
    ascentM: Number(properties['filtered ascend']),
    isEstimate: false,
  };
}

export function estimateRoute(stops) {
  let distanceM = 0;
  for (let i = 1; i < stops.length; i += 1) distanceM += distanceBetween(stops[i - 1], stops[i]);
  return {
    points: stops.map(({ lat, lng }) => ({ lat, lng })),
    turns: [],
    distanceM: distanceM * ROAD_DETOUR_FACTOR,
    ascentM: null,
    isEstimate: true,
  };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestRoute(url, retryDelays) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (response.ok) return parseRoute(await response.json());
  if (retryDelays.length === 0) throw new Error(`BRouter ${response.status}: ${await response.text()}`);
  const [delay, ...remainingDelays] = retryDelays;
  await wait(delay);
  return requestRoute(url, remainingDelays);
}

export async function fetchRoute(stops, style = 'comfortable') {
  const lonlats = stops.map(({ lng, lat }) => `${lng.toFixed(5)},${lat.toFixed(5)}`).join('|');
  const query = new URLSearchParams({
    lonlats,
    profile: ROUTE_STYLES[style],
    alternativeidx: '0',
    format: 'geojson',
    timode: '2', // 회전 안내(voicehints)를 응답에 포함시킨다.
  });
  const url = `${BROUTER_URL}?${query}`;
  if (routeCache.has(url)) return routeCache.get(url);

  try {
    const route = await requestRoute(url, RETRY_DELAYS_MS);
    routeCache.set(url, route);
    return route;
  } catch (error) {
    console.warn('경로 서버를 쓸 수 없어 직선 경로로 대신합니다.', error);
    return estimateRoute(stops);
  }
}
