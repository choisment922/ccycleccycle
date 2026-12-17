/** 위치 공급자. 실제 GPS와 미리보기 주행이 같은 모양의 값을 내보낸다. */

import { cumulativeDistances } from '../domain/geo.js';

const GPS_OPTIONS = { enableHighAccuracy: true, maximumAge: 2_000, timeout: 15_000 };

const toPosition = ({ coords }) => ({
  lat: coords.latitude,
  lng: coords.longitude,
  accuracy: coords.accuracy,
});

export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('geolocation unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition((result) => resolve(toPosition(result)), reject, GPS_OPTIONS);
  });
}

/** @returns {() => void} 추적을 멈추는 함수 */
export function watchGps(onPosition, onError) {
  if (!navigator.geolocation) {
    onError(new Error('geolocation unsupported'));
    return () => {};
  }
  const watchId = navigator.geolocation.watchPosition(
    (result) => onPosition(toPosition(result)),
    onError,
    GPS_OPTIONS,
  );
  return () => navigator.geolocation.clearWatch(watchId);
}

/**
 * 경로를 따라 움직이는 가상의 위치를 만든다. 대전에 있지 않아도 안내를 체험할 수 있다.
 * @returns {() => void} 멈추는 함수
 */
export function simulateRide(points, onPosition, { durationMs = 60_000, intervalMs = 250 } = {}) {
  const distances = cumulativeDistances(points);
  const total = distances.at(-1);
  const startedAt = performance.now();
  let segment = 1;

  const step = () => {
    const travelled = Math.min(total, ((performance.now() - startedAt) / durationMs) * total);
    while (segment < points.length - 1 && distances[segment] < travelled) segment += 1;
    const from = points[segment - 1];
    const to = points[segment];
    const length = distances[segment] - distances[segment - 1];
    const ratio = length === 0 ? 1 : (travelled - distances[segment - 1]) / length;
    onPosition({
      lat: from.lat + (to.lat - from.lat) * ratio,
      lng: from.lng + (to.lng - from.lng) * ratio,
      accuracy: 5,
    });
    if (travelled >= total) clearInterval(timer);
  };
  const timer = setInterval(step, intervalMs);
  return () => clearInterval(timer);
}
