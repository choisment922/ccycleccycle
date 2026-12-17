/**
 * 홈에 보여 줄 추천 코스.
 * distanceM은 BRouter의 '편한 길'로 2026-12-17에 구한 실제 경로 길이다.
 */
export const FEATURED_COURSES = [
  {
    id: 'gapcheon',
    name: { ko: '갑천 물길 한 바퀴', en: 'Gapcheon Riverside Loop' },
    summary: { ko: '엑스포다리와 공원을 잇는 평탄한 길', en: 'Level paths linking the Expo Bridge and parks' },
    startId: 'expo',
    placeIds: ['expo-bridge', 'hanbit-tower', 'science-museum', 'yurim-park', 'arboretum'],
    shape: 'loop',
    coverPlaceId: 'expo-bridge',
    distanceM: 9052,
  },
  {
    id: 'downtown',
    name: { ko: '원도심 근대 골목', en: 'Old Downtown Lanes' },
    summary: { ko: '시장과 1930년대 건물을 만나는 짧은 길', en: 'A short ride past markets and 1930s buildings' },
    startId: 'station',
    placeIds: ['central-market', 'mokcheok-bridge', 'skyroad', 'temiorae', 'provincial-hall'],
    shape: 'loop',
    coverPlaceId: 'provincial-hall',
    distanceM: 5697,
  },
  {
    id: 'lakes',
    name: { ko: '온천에서 호수까지', en: 'Hot Spring to the Lake' },
    summary: { ko: '족욕장과 공원, 호수를 차례로', en: 'A footbath, a park and a quiet lake' },
    startId: 'yuseong',
    placeIds: ['yuseong-footbath', 'yurim-park', 'lake-park'],
    shape: 'loop',
    coverPlaceId: 'yurim-park',
    distanceM: 14237,
  },
  {
    id: 'scholars',
    name: { ko: '선비의 길', en: 'Scholars’ Way' },
    summary: { ko: '남간정사에서 동춘당까지, 오르막이 조금 있어요', en: 'Namganjeongsa to Dongchundang, with some climbing' },
    startId: 'station',
    placeIds: ['uam-park', 'dongchundang'],
    shape: 'oneway',
    coverPlaceId: 'uam-park',
    distanceM: 7551,
  },
];
