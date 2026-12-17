/**
 * 방문 순서 최적화.
 *
 * 거리만 보지 않고 오르막에 벌점을 주어 덜 힘든 순서를 찾는다.
 * 비트마스크 동적 계획법(Held-Karp)이라 항상 최적해를 얻는다.
 * 계산량은 O(n² · 2ⁿ)이고, 장소는 최대 8곳이라 브라우저에서 바로 끝난다.
 */

import { CLIMB_PENALTY_METERS, ROAD_DETOUR_FACTOR } from '../config.js';
import { distanceBetween } from './geo.js';

/** from에서 to로 갈 때 드는 "힘". 방향에 따라 다르다. */
export function ridingCost(from, to) {
  const roadDistance = distanceBetween(from, to) * ROAD_DETOUR_FACTOR;
  const climb = Math.max(0, (to.elevationM ?? 0) - (from.elevationM ?? 0));
  return roadDistance + climb * CLIMB_PENALTY_METERS;
}

/**
 * @param {object} start 출발지
 * @param {object[]} places 방문할 장소
 * @param {'loop'|'oneway'} shape loop면 출발지로 돌아오는 비용까지 포함한다.
 * @returns {object[]} 최적 순서로 정렬한 새 배열
 */
export function optimizeOrder(start, places, shape) {
  const count = places.length;
  if (count < 2) return [...places];

  const fullMask = (1 << count) - 1;
  // bestCost[mask][last]: mask의 장소를 모두 들르고 last에 서 있을 때의 최소 비용
  const bestCost = Array.from({ length: fullMask + 1 }, () => new Array(count).fill(Infinity));
  const previous = Array.from({ length: fullMask + 1 }, () => new Array(count).fill(-1));

  places.forEach((place, index) => {
    bestCost[1 << index][index] = ridingCost(start, place);
  });

  for (let mask = 1; mask <= fullMask; mask += 1) {
    for (let last = 0; last < count; last += 1) {
      const costSoFar = bestCost[mask][last];
      if (costSoFar === Infinity) continue;
      for (let next = 0; next < count; next += 1) {
        if (mask & (1 << next)) continue;
        const nextMask = mask | (1 << next);
        const cost = costSoFar + ridingCost(places[last], places[next]);
        if (cost < bestCost[nextMask][next]) {
          bestCost[nextMask][next] = cost;
          previous[nextMask][next] = last;
        }
      }
    }
  }

  let last = 0;
  let lowestCost = Infinity;
  for (let index = 0; index < count; index += 1) {
    const returnCost = shape === 'loop' ? ridingCost(places[index], start) : 0;
    const total = bestCost[fullMask][index] + returnCost;
    if (total < lowestCost) {
      lowestCost = total;
      last = index;
    }
  }

  const order = [];
  for (let mask = fullMask; last !== -1; ) {
    order.unshift(places[last]);
    const beforeLast = previous[mask][last];
    mask ^= 1 << last;
    last = beforeLast;
  }
  return order;
}
