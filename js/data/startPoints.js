/** 출발지 목록. 'here'는 좌표 대신 기기의 현재 위치를 쓴다는 뜻이다. */

export const CURRENT_LOCATION_ID = 'here';

export const START_POINTS = [
  { id: 'expo', lat: 36.3716, lng: 127.38805, elevationM: 36, name: { ko: '둔산 · 엑스포다리', en: 'Dunsan · Expo Bridge' } },
  { id: 'yuseong', lat: 36.3537, lng: 127.34165, elevationM: 50, name: { ko: '유성온천역', en: 'Yuseong Spa Station' } },
  { id: 'station', lat: 36.33135, lng: 127.43336, elevationM: 53, name: { ko: '대전역 · 원도심', en: 'Daejeon Station' } },
  { id: 'songchon', lat: 36.36551, lng: 127.44197, elevationM: 91, name: { ko: '동춘당 · 대덕', en: 'Dongchundang · Daedeok' } },
];

export function getStartPoint(startId) {
  return START_POINTS.find((point) => point.id === startId);
}
