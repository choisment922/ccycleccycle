/**
 * 장소 추천.
 *
 * 관심사, 출발지와의 거리, 오르막 부담을 점수로 바꿔 합친다.
 * 점수의 근거(reasons)를 함께 돌려주어 화면에서 "왜 추천했는지" 보여 준다.
 */

import { EFFORT_LEVELS, MAX_PLACES, ROAD_DETOUR_FACTOR, TRIP_LENGTHS } from '../config.js';
import { optimizeOrder } from './courseOrder.js';
import { distanceBetween } from './geo.js';

const WEIGHTS = { interest: 0.5, proximity: 0.3, effort: 0.2 };
const MIN_RESULTS = 5;
const NEUTRAL_INTEREST_SCORE = 0.6;
const SECONDARY_INTEREST_SCORE = 0.7;

function scoreInterest(place, interests) {
  if (interests.length === 0) return { score: NEUTRAL_INTEREST_SCORE, matched: null };
  const [primary, ...others] = place.categories;
  if (interests.includes(primary)) return { score: 1, matched: primary };
  const matched = others.find((category) => interests.includes(category));
  return matched ? { score: SECONDARY_INTEREST_SCORE, matched } : { score: 0, matched: null };
}

export function scorePlace(place, preferences, start) {
  const { radiusKm } = TRIP_LENGTHS[preferences.tripLength];
  const { comfortableClimbM } = EFFORT_LEVELS[preferences.effort];

  const distanceKm = (distanceBetween(start, place) * ROAD_DETOUR_FACTOR) / 1000;
  const climbM = Math.max(0, place.elevationM - start.elevationM);
  const interest = scoreInterest(place, preferences.interests);

  const proximityScore = Math.max(0, 1 - distanceKm / radiusKm);
  const effortScore = climbM <= comfortableClimbM ? 1 : comfortableClimbM / climbM;

  return {
    place,
    distanceKm,
    climbM,
    score:
      WEIGHTS.interest * interest.score +
      WEIGHTS.proximity * proximityScore +
      WEIGHTS.effort * effortScore,
    reasons: {
      matchedCategory: interest.matched,
      isEasyRide: climbM <= comfortableClimbM,
    },
  };
}

/** 여행 시간 안에 갈 만한 장소를 점수순으로 돌려준다. 너무 적으면 반경 밖의 가까운 곳으로 채운다. */
export function recommendPlaces(places, preferences, start) {
  const { radiusKm } = TRIP_LENGTHS[preferences.tripLength];
  const scored = places.map((place) => scorePlace(place, preferences, start));
  const byScore = (a, b) => b.score - a.score;

  const withinReach = scored.filter((item) => item.distanceKm <= radiusKm).sort(byScore);
  if (withinReach.length >= MIN_RESULTS) return withinReach;

  const nearestOutside = scored
    .filter((item) => item.distanceKm > radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, MIN_RESULTS - withinReach.length);
  return [...withinReach, ...nearestOutside];
}

/** 10m 오를 때마다 1분을 더한다. */
const CLIMB_METERS_PER_MINUTE = 10;

export function ridingMinutes(distanceM, ascentM, speedKmh) {
  return (distanceM / 1000 / speedKmh) * 60 + (ascentM ?? 0) / CLIMB_METERS_PER_MINUTE;
}

export function totalStayMinutes(places) {
  return places.reduce((sum, place) => sum + place.stayMinutes, 0);
}

/** 경로 서버를 부르기 전에 쓰는 어림값. 직선거리에 보정값을 곱한다. */
export function estimateCourse(start, orderedPlaces, shape, speedKmh) {
  const stops = [start, ...orderedPlaces, ...(shape === 'loop' && orderedPlaces.length ? [start] : [])];
  let distanceM = 0;
  for (let i = 1; i < stops.length; i += 1) {
    distanceM += distanceBetween(stops[i - 1], stops[i]) * ROAD_DETOUR_FACTOR;
  }
  const totalMinutes = ridingMinutes(distanceM, 0, speedKmh) + totalStayMinutes(orderedPlaces);
  return { distanceM, totalMinutes };
}

/** 점수가 높은 곳부터 넣어 보며, 여행 시간을 넘기지 않는 만큼 미리 골라 준다. */
export function pickWithinTime(recommendations, preferences, start) {
  const { minutes } = TRIP_LENGTHS[preferences.tripLength];
  const { speedKmh } = EFFORT_LEVELS[preferences.effort];
  const picked = [];

  for (const { place } of recommendations) {
    if (picked.length >= MAX_PLACES) break;
    const candidate = optimizeOrder(start, [...picked, place], preferences.shape);
    const { totalMinutes } = estimateCourse(start, candidate, preferences.shape, speedKmh);
    if (totalMinutes <= minutes) picked.push(place);
  }
  return picked;
}
