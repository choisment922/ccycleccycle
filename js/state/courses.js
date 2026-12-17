/**
 * 코스 상태.
 * - draft: 지금 만들고 있는 코스 (설문 답, 고른 장소, 출발지, 모양)
 * - saved: 사용자가 저장한 코스 목록
 *
 * 코스는 { startId, placeIds, shape } 세 값으로 완전히 표현되며,
 * 이 값을 그대로 주소(#/journey?...)에 담아 공유한다.
 */

import { MAX_PLACES } from '../config.js';
import { resolvePlaces } from '../data/places.js';
import { CURRENT_LOCATION_ID, getStartPoint } from '../data/startPoints.js';
import { readStored, writeStored } from './storage.js';

const EMPTY_DRAFT = {
  startId: 'expo',
  placeIds: [],
  shape: 'loop',
  preferences: null,
};

let draft = { ...EMPTY_DRAFT, ...readStored('draft', {}) };
draft.placeIds = resolvePlaces(Array.isArray(draft.placeIds) ? draft.placeIds : []).map((place) => place.id);

export function getDraft() {
  return draft;
}

export function updateDraft(changes) {
  draft = { ...draft, ...changes };
  writeStored('draft', draft);
}

/** @returns {boolean} 담을 수 있으면 true, 꽉 찼으면 false */
export function toggleDraftPlace(placeId) {
  const { placeIds } = draft;
  if (placeIds.includes(placeId)) {
    updateDraft({ placeIds: placeIds.filter((id) => id !== placeId) });
    return true;
  }
  if (placeIds.length >= MAX_PLACES) return false;
  updateDraft({ placeIds: [...placeIds, placeId] });
  return true;
}

export function courseToQuery({ startId, placeIds, shape }) {
  const query = new URLSearchParams();
  if (startId) query.set('from', startId);
  query.set('places', placeIds.join(','));
  query.set('shape', shape);
  return query.toString().replaceAll('%2C', ',');
}

/** 주소에서 코스를 읽는다. 잘못된 값은 버리고, 쓸 수 있는 장소가 없으면 null. */
export function courseFromQuery(query) {
  const places = resolvePlaces((query.get('places') ?? '').split(',')).slice(0, MAX_PLACES);
  if (places.length === 0) return null;
  const startId = query.get('from');
  const isKnownStart = startId === CURRENT_LOCATION_ID || getStartPoint(startId);
  return {
    startId: isKnownStart ? startId : null,
    placeIds: places.map((place) => place.id),
    shape: query.get('shape') === 'oneway' ? 'oneway' : 'loop',
  };
}

export function getSavedCourses() {
  const saved = readStored('courses', []);
  return Array.isArray(saved) ? saved.filter((course) => resolvePlaces(course.placeIds ?? []).length > 0) : [];
}

/** @returns {'saved'|'duplicate'} */
export function saveCourse(course) {
  const saved = getSavedCourses();
  const query = courseToQuery(course);
  if (saved.some((item) => courseToQuery(item) === query)) return 'duplicate';
  const { startId, placeIds, shape } = course;
  writeStored('courses', [{ id: String(Date.now()), createdAt: Date.now(), startId, placeIds, shape }, ...saved]);
  return 'saved';
}

export function replaceSavedCourses(courses) {
  writeStored('courses', courses);
}
