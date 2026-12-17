/** 좌표 계산. 모든 거리는 미터 단위다. */

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

export function distanceBetween(a, b) {
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(deltaLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** 점에서 선분까지의 거리와, 선분 위 가장 가까운 위치의 비율(0~1) */
export function projectOnSegment(point, start, end) {
  // 짧은 구간이므로 평면으로 근사한다.
  const metersPerDegree = toRadians(1) * EARTH_RADIUS_M;
  const lngScale = Math.cos(toRadians(point.lat));
  const toPlane = (p) => ({
    x: (p.lng - point.lng) * metersPerDegree * lngScale,
    y: (p.lat - point.lat) * metersPerDegree,
  });
  const a = toPlane(start);
  const b = toPlane(end);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, -(a.x * dx + a.y * dy) / lengthSquared));
  return { ratio, distance: Math.hypot(a.x + ratio * dx, a.y + ratio * dy) };
}

/** 경로의 각 점까지 누적 거리 */
export function cumulativeDistances(points) {
  const distances = [0];
  for (let i = 1; i < points.length; i += 1) {
    distances.push(distances[i - 1] + distanceBetween(points[i - 1], points[i]));
  }
  return distances;
}
