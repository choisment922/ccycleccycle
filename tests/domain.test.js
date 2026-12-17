import assert from 'node:assert/strict';
import test from 'node:test';

import { PLACES, getPlace, resolvePlaces } from '../js/data/places.js';
import { START_POINTS, getStartPoint } from '../js/data/startPoints.js';
import { optimizeOrder, ridingCost } from '../js/domain/courseOrder.js';
import { distanceBetween } from '../js/domain/geo.js';
import { RideNavigator } from '../js/domain/navigation.js';
import { pickWithinTime, recommendPlaces, estimateCourse } from '../js/domain/recommend.js';
import { adviseRide, fineDustGrade } from '../js/domain/rideAdvice.js';
import { fetchRoute, parseRoute, turnDirection } from '../js/services/routing.js';

const expo = getStartPoint('expo');
const basePreferences = { interests: ['history'], effort: 'gentle', tripLength: 'half', shape: 'loop' };

const permutations = (items) =>
  items.length < 2
    ? [items]
    : items.flatMap((item, i) => permutations(items.filter((_, j) => j !== i)).map((rest) => [item, ...rest]));

const totalCost = (start, order, shape) => {
  const stops = shape === 'loop' ? [start, ...order, start] : [start, ...order];
  return stops.slice(1).reduce((sum, stop, i) => sum + ridingCost(stops[i], stop), 0);
};

test('위도 1도는 약 111km다', () => {
  const distance = distanceBetween({ lat: 36, lng: 127 }, { lat: 37, lng: 127 });
  assert.ok(Math.abs(distance - 111_195) < 50);
});

test('장소 데이터: id가 겹치지 않고 필수 값이 모두 있다', () => {
  assert.equal(new Set(PLACES.map((place) => place.id)).size, PLACES.length);
  for (const place of PLACES) {
    assert.ok(place.name.ko && place.name.en, place.id);
    assert.ok(place.description.ko && place.description.en, place.id);
    assert.ok(place.elevationM > 0 && place.stayMinutes > 0, place.id);
  }
});

test('공유 링크의 모르는 id와 중복은 무시한다', () => {
  const places = resolvePlaces(['dosan-seowon', '<script>', 'dosan-seowon']);
  assert.deepEqual(places.map((place) => place.id), ['dosan-seowon']);
});

for (const shape of ['loop', 'oneway']) {
  test(`순서 최적화는 전수조사와 같은 비용을 낸다 (${shape})`, () => {
    const places = ['ppuri-park', 'dongchundang', 'yurim-park', 'temiorae', 'uam-park', 'city-museum'].map(getPlace);
    const order = optimizeOrder(expo, places, shape);
    const best = Math.min(...permutations(places).map((p) => totalCost(expo, p, shape)));
    assert.equal(new Set(order).size, places.length);
    assert.ok(Math.abs(totalCost(expo, order, shape) - best) < 1e-6);
  });
}

test('추천: 설문 답이 달라지면 결과도 달라진다', () => {
  const ids = (interests) =>
    recommendPlaces(PLACES, { ...basePreferences, interests }, expo).slice(0, 5).map((item) => item.place.id);
  assert.notDeepEqual(ids(['history']), ids(['museum']));
  assert.notDeepEqual(ids(['nature']), ids(['street']));
});

test('추천: 어떤 답을 골라도 결과가 있고, 자동 선택은 시간을 넘지 않는다', () => {
  for (const start of START_POINTS)
    for (const effort of ['flat', 'gentle', 'any'])
      for (const [tripLength, limit] of [['short', 120], ['half', 240], ['full', 360]])
        for (const interests of [[], ['nature'], ['history'], ['museum'], ['street'], ['rest']]) {
          const preferences = { interests, effort, tripLength, shape: 'loop' };
          const results = recommendPlaces(PLACES, preferences, start);
          assert.ok(results.length >= 5);
          const picked = pickWithinTime(results, preferences, start);
          assert.ok(picked.length >= 1, JSON.stringify({ start: start.id, ...preferences }));
          const order = optimizeOrder(start, picked, 'loop');
          const speed = { flat: 10, gentle: 12, any: 15 }[effort];
          assert.ok(estimateCourse(start, order, 'loop', speed).totalMinutes <= limit);
        }
});

test('날씨 조언: 위험한 조건이 주의 조건보다 먼저다', () => {
  const calm = { temperature: 20, windKmh: 5, precipitation: 0, rainChance: 0, weatherCode: 0, pm25: 10, isDay: true };
  assert.equal(adviseRide(calm).level, 'good');
  assert.equal(adviseRide({ ...calm, precipitation: 1, isDay: false }).reason, 'rain');
  assert.equal(adviseRide({ ...calm, pm25: null }).level, 'good');
  assert.equal(adviseRide({ ...calm, isDay: false }).reason, 'dark');
  assert.equal(fineDustGrade(36), 'bad');
});

test('회전 각도를 방향으로 바꾼다', () => {
  assert.equal(turnDirection(5), null);
  assert.equal(turnDirection(-45), 'slight-left');
  assert.equal(turnDirection(90), 'right');
  assert.equal(turnDirection(175), 'uturn');
});

test('BRouter 응답을 앱에서 쓰는 모양으로 바꾼다', () => {
  const route = parseRoute({
    features: [{
      properties: { 'track-length': '300', 'filtered ascend': '4', voicehints: [[1, 5, 0, 100, 88], [2, 1, 0, 50, 3]] },
      geometry: { coordinates: [[127, 36, 40], [127.001, 36, 41], [127.001, 36.001, 44]] },
    }],
  });
  assert.equal(route.distanceM, 300);
  assert.deepEqual(route.turns, [{ pointIndex: 1, direction: 'right' }]);
  assert.deepEqual(route.points[0], { lat: 36, lng: 127, elevationM: 40 });
});

const okResponse = {
  ok: true,
  json: async () => ({
    features: [{ properties: { 'track-length': '10', 'filtered ascend': '0' }, geometry: { coordinates: [[127, 36, 1], [127.1, 36, 1]] } }],
  }),
};
const busyResponse = { ok: false, status: 400, text: async () => 'killed by watchdog' };

test('경로 서버가 잠깐 바쁘면 다시 시도한다', async (context) => {
  const responses = [busyResponse, okResponse];
  context.mock.method(globalThis, 'fetch', async () => responses.shift());
  const route = await fetchRoute([{ lat: 36, lng: 127 }, { lat: 36, lng: 127.1 }]);
  assert.equal(route.isEstimate, false);
  assert.equal(responses.length, 0);
});

test('경로 서버가 계속 실패하면 직선 경로로 대신한다', async (context) => {
  context.mock.method(console, 'warn', () => {});
  context.mock.method(globalThis, 'fetch', async () => busyResponse);
  const route = await fetchRoute([{ lat: 35, lng: 127 }, { lat: 35, lng: 127.1 }]);
  assert.equal(route.isEstimate, true);
  assert.equal(route.points.length, 2);
});

// 동쪽으로 약 900m 간 뒤 북쪽으로 약 1.1km 가는 ㄴ자 경로
const route = {
  points: [{ lat: 36, lng: 127 }, { lat: 36, lng: 127.01 }, { lat: 36.01, lng: 127.01 }],
  turns: [{ pointIndex: 1, direction: 'left' }],
};
const goal = { id: 'goal', lat: 36.01, lng: 127.01 };

test('주행: 회전은 가까워졌을 때 한 번만 알린다', () => {
  const navigator = new RideNavigator(route, [goal]);
  assert.deepEqual(navigator.update({ lat: 36, lng: 127.003 }).events, []);
  assert.equal(navigator.update({ lat: 36, lng: 127.0095 }).events[0].type, 'turn');
  assert.deepEqual(navigator.update({ lat: 36, lng: 127.0097 }).events, []);
});

test('주행: 경로 이탈은 연속 세 번 벗어나야 알리고, 돌아오면 풀린다', () => {
  const navigator = new RideNavigator(route, [goal]);
  const away = { lat: 35.998, lng: 127.003 };
  assert.deepEqual(navigator.update(away).events, []);
  assert.deepEqual(navigator.update(away).events, []);
  assert.equal(navigator.update(away).events[0].type, 'off-route');
  assert.equal(navigator.update({ lat: 36, lng: 127.003 }).isOffRoute, false);
});

test('주행: 도착을 한 번 알리고, 마지막이면 완료도 알린다', () => {
  const navigator = new RideNavigator(route, [goal]);
  const types = navigator.update({ lat: 36.0098, lng: 127.01 }).events.map((event) => event.type);
  assert.ok(types.includes('arrival') && types.includes('all-visited'));
  assert.deepEqual(navigator.update({ lat: 36.0099, lng: 127.01 }).events, []);
});

test('주행: 왕복으로 같은 길을 지나도 처음에는 가는 길로 본다', () => {
  const there = { lat: 36, lng: 127 };
  const back = { points: [there, { lat: 36, lng: 127.02 }, there], turns: [] };
  const navigator = new RideNavigator(back, []);
  const { remainingDistance } = navigator.update({ lat: 36, lng: 127.002 });
  assert.ok(remainingDistance > navigator.totalDistance * 0.9);
});
