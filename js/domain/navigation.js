/**
 * 주행 중 안내 판단.
 * 화면이나 음성을 직접 다루지 않고 "무슨 일이 일어났는지"만 이벤트로 알려 준다.
 * 덕분에 실제 GPS, 미리보기 주행, 자동 테스트가 같은 코드를 쓴다.
 */

import { NAVIGATION } from '../config.js';
import { cumulativeDistances, distanceBetween, projectOnSegment } from './geo.js';

/** 되돌아오는 길이 겹쳐도 엉뚱한 구간으로 건너뛰지 않도록, 먼저 살펴볼 앞쪽 거리(m) */
const SEARCH_AHEAD_M = 400;
const SEARCH_BEHIND_M = 60;

export class RideNavigator {
  /**
   * @param {{points: object[], turns: {pointIndex: number, direction: string}[]}} route
   * @param {object[]} places 방문 순서대로 정렬된 장소
   */
  constructor(route, places) {
    this.points = route.points;
    this.distances = cumulativeDistances(route.points);
    this.totalDistance = this.distances.at(-1) ?? 0;
    this.turns = route.turns.map((turn) => ({ ...turn, at: this.distances[turn.pointIndex] }));
    this.remainingPlaces = [...places];
    this.travelled = 0;
    this.offRouteFixes = 0;
    this.isOffRoute = false;
    this.lastAnnouncedTurn = -1;
  }

  /** 새 위치를 받아 현재 상태와 이번에 발생한 이벤트를 돌려준다. */
  update(position) {
    const events = [];
    const match = this.#matchToRoute(position);
    this.#updateOffRoute(match.offset, position.accuracy ?? 0, events);
    if (!this.isOffRoute) this.travelled = match.along;

    const nextTurnIndex = this.turns.findIndex((turn) => turn.at > this.travelled + 1);
    const nextTurn = nextTurnIndex === -1 ? null : this.turns[nextTurnIndex];
    const distanceToTurn = nextTurn ? nextTurn.at - this.travelled : null;

    if (
      nextTurn &&
      !this.isOffRoute &&
      distanceToTurn <= NAVIGATION.turnAnnounceDistanceM &&
      nextTurnIndex > this.lastAnnouncedTurn
    ) {
      this.lastAnnouncedTurn = nextTurnIndex;
      events.push({ type: 'turn', direction: nextTurn.direction });
    }

    this.#checkArrivals(position, events);

    return {
      events,
      nextTurn: nextTurn && { direction: nextTurn.direction, distance: distanceToTurn },
      nextPlace: this.remainingPlaces[0] ?? null,
      remainingDistance: Math.max(0, this.totalDistance - this.travelled),
      isOffRoute: this.isOffRoute,
    };
  }

  #matchToRoute(position) {
    const nearby = this.#closestSegment(
      position,
      this.travelled - SEARCH_BEHIND_M,
      this.travelled + SEARCH_AHEAD_M,
    );
    if (nearby.offset <= NAVIGATION.offRouteDistanceM) return nearby;
    // 지름길로 갔을 수 있으니 남은 경로 전체에서 다시 찾는다.
    const ahead = this.#closestSegment(position, this.travelled - SEARCH_BEHIND_M, Infinity);
    return ahead.offset < nearby.offset ? ahead : nearby;
  }

  #closestSegment(position, from, to) {
    let best = { offset: Infinity, along: this.travelled };
    for (let i = 1; i < this.points.length; i += 1) {
      if (this.distances[i] < from || this.distances[i - 1] > to) continue;
      const { ratio, distance } = projectOnSegment(position, this.points[i - 1], this.points[i]);
      if (distance < best.offset) {
        const segmentLength = this.distances[i] - this.distances[i - 1];
        best = { offset: distance, along: this.distances[i - 1] + ratio * segmentLength };
      }
    }
    return best;
  }

  /** GPS가 한 번 튀었다고 이탈로 보지 않도록, 연속으로 벗어날 때만 알린다. */
  #updateOffRoute(offset, accuracy, events) {
    const limit = Math.max(NAVIGATION.offRouteDistanceM, accuracy);
    if (offset <= limit) {
      this.offRouteFixes = 0;
      this.isOffRoute = false;
      return;
    }
    this.offRouteFixes += 1;
    if (this.offRouteFixes >= NAVIGATION.offRouteFixCount && !this.isOffRoute) {
      this.isOffRoute = true;
      events.push({ type: 'off-route' });
    }
  }

  #checkArrivals(position, events) {
    const arrived = this.remainingPlaces.filter(
      (place) =>
        distanceBetween(position, place) <= (place.arrivalRadiusM ?? NAVIGATION.defaultArrivalRadiusM),
    );
    if (arrived.length === 0) return;
    this.remainingPlaces = this.remainingPlaces.filter((place) => !arrived.includes(place));
    arrived.forEach((place) => events.push({ type: 'arrival', place }));
    if (this.remainingPlaces.length === 0) events.push({ type: 'all-visited' });
  }
}
