/** 앱 전체에서 쓰는 상수. 숫자의 의미와 단위를 한곳에서 관리한다. */

export const DAEJEON_CENTER = { lat: 36.3504, lng: 127.3845 };

/** 이 거리보다 멀면 "대전 밖"으로 보고 현재 위치 출발을 막는다. */
export const SERVICE_RADIUS_KM = 30;

/** 한 코스에 담을 수 있는 장소 수. 순서 계산과 경로 서버 부담을 함께 고려한 값이다. */
export const MAX_PLACES = 8;

/** 직선거리를 실제 자전거길 거리로 어림할 때 곱하는 값 */
export const ROAD_DETOUR_FACTOR = 1.35;

/** 오르막 1m를 평지 몇 m로 칠지. 100m를 오르면 평지 2km를 더 달리는 것으로 본다. */
export const CLIMB_PENALTY_METERS = 20;

/** 체력 수준별 평균 속도(km/h)와 부담 없이 오를 수 있는 높이(m) */
export const EFFORT_LEVELS = {
  flat: { speedKmh: 10, comfortableClimbM: 15 },
  gentle: { speedKmh: 12, comfortableClimbM: 40 },
  any: { speedKmh: 15, comfortableClimbM: 150 },
};

/** 여행 시간별 추천 반경(km) */
export const TRIP_LENGTHS = {
  short: { minutes: 120, radiusKm: 5 },
  half: { minutes: 240, radiusKm: 8 },
  full: { minutes: 360, radiusKm: 14 },
};

export const NAVIGATION = {
  defaultArrivalRadiusM: 80,
  turnAnnounceDistanceM: 60,
  offRouteDistanceM: 50,
  offRouteFixCount: 3,
};
