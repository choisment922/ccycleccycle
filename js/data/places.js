/**
 * 대전 명소 데이터.
 * - 좌표: OpenStreetMap (ODbL). elevationM은 Open-Meteo 고도 API로 구한 값이다.
 * - arrivalRadiusM: 이 거리 안에 들어오면 도착으로 본다. 넓은 공원일수록 크다.
 * - 설명 문구는 이 프로젝트를 위해 새로 썼다.
 */

export const CATEGORIES = ['nature', 'history', 'museum', 'street', 'rest'];

export const PLACES = [
  {
    id: 'arboretum', categories: ['nature', 'rest'], lat: 36.3687, lng: 127.388, elevationM: 42, stayMinutes: 60, arrivalRadiusM: 200,
    name: { ko: '한밭수목원', en: 'Hanbat Arboretum' },
    description: {
      ko: '도심 한가운데 있는 넓은 수목원입니다. 동원과 서원으로 나뉘어 있고 길이 평탄합니다. 자전거는 입구에 세워 두고 천천히 걸어 보세요.',
      en: 'A large, level garden in the middle of the city, split into an east and a west garden. Park your bike at the entrance and take a slow walk.',
    },
  },
  {
    id: 'hanbit-tower', categories: ['museum', 'street'], lat: 36.37663, lng: 127.38806, elevationM: 43, stayMinutes: 30, arrivalRadiusM: 120,
    name: { ko: '한빛탑', en: 'Hanbit Tower' },
    description: {
      ko: '1993년 대전엑스포를 상징하는 탑입니다. 탑 앞 광장이 넓고 갑천과 가까워 잠시 쉬어 가기 좋습니다.',
      en: 'The landmark tower of the 1993 Daejeon Expo. The wide plaza near the Gapcheon stream is a good place for a break.',
    },
  },
  {
    id: 'expo-bridge', categories: ['nature', 'street'], lat: 36.37261, lng: 127.38804, elevationM: 31, stayMinutes: 15, arrivalRadiusM: 120,
    name: { ko: '엑스포다리', en: 'Expo Bridge' },
    description: {
      ko: '갑천을 가로지르는 보행자 다리입니다. 빨강과 파랑 아치가 엇갈린 모습이 눈에 띕니다. 사람이 많으니 자전거는 내려서 끌고 건너세요.',
      en: 'A pedestrian bridge over the Gapcheon with crossing red and blue arches. It gets busy, so please walk your bike across.',
    },
  },
  {
    id: 'art-museum', categories: ['museum'], lat: 36.36672, lng: 127.38574, elevationM: 47, stayMinutes: 60,
    name: { ko: '대전시립미술관', en: 'Daejeon Museum of Art' },
    description: {
      ko: '둔산대공원 안에 있는 시립 미술관입니다. 한밭수목원, 이응노미술관과 붙어 있어 함께 둘러보기 편합니다.',
      en: 'The city art museum in Dunsan Park, right next to Hanbat Arboretum and the Ungno Lee Museum.',
    },
  },
  {
    id: 'ungno-museum', categories: ['museum'], lat: 36.3669, lng: 127.38702, elevationM: 42, stayMinutes: 50,
    name: { ko: '이응노미술관', en: 'Ungno Lee Museum' },
    description: {
      ko: '고암 이응노 화백의 작품을 소개하는 미술관입니다. 규모가 크지 않아 오래 걷지 않고도 차분히 볼 수 있습니다.',
      en: 'A museum devoted to the painter Ungno Lee. It is compact, so you can enjoy it without much walking.',
    },
  },
  {
    id: 'science-museum', categories: ['museum'], lat: 36.37526, lng: 127.37553, elevationM: 50, stayMinutes: 90, arrivalRadiusM: 150,
    name: { ko: '국립중앙과학관', en: 'National Science Museum' },
    description: {
      ko: '자연사부터 첨단 기술까지 여러 전시관이 모여 있는 국립 과학관입니다. 손주와 함께 가기에도 좋습니다.',
      en: 'A national museum with several halls, from natural history to modern technology. A good stop with grandchildren.',
    },
  },
  {
    id: 'yurim-park', categories: ['nature', 'rest'], lat: 36.36094, lng: 127.35919, elevationM: 42, stayMinutes: 30, arrivalRadiusM: 150,
    name: { ko: '유림공원', en: 'Yurim Park' },
    description: {
      ko: '갑천과 유성천이 만나는 곳의 공원입니다. 정자와 연못이 있고, 가을이면 국화로 유명합니다.',
      en: 'A park where the Gapcheon and Yuseongcheon streams meet, with a pavilion and a pond. It is known for autumn chrysanthemums.',
    },
  },
  {
    id: 'yuseong-footbath', categories: ['rest', 'street'], lat: 36.35513, lng: 127.3446, elevationM: 48, stayMinutes: 30, arrivalRadiusM: 100,
    name: { ko: '유성온천 족욕체험장', en: 'Yuseong Hot Spring Footbath' },
    description: {
      ko: '온천물에 발을 담그고 쉴 수 있는 야외 족욕장입니다. 수건을 챙겨 가면 편합니다. 쉬는 날이 있으니 가기 전에 확인하세요.',
      en: 'An outdoor footbath fed by hot spring water. Bring a small towel, and check for closing days before you go.',
    },
  },
  {
    id: 'currency-museum', categories: ['museum', 'history'], lat: 36.37754, lng: 127.37056, elevationM: 46, stayMinutes: 40,
    name: { ko: '화폐박물관', en: 'Currency Museum' },
    description: {
      ko: '한국조폐공사가 운영하는 박물관입니다. 옛 엽전부터 지금 쓰는 지폐까지 돈의 역사를 볼 수 있습니다.',
      en: 'Run by the Korean mint, this museum follows the story of money from old brass coins to modern banknotes.',
    },
  },
  {
    id: 'geological-museum', categories: ['museum'], lat: 36.37731, lng: 127.3632, elevationM: 48, stayMinutes: 50,
    name: { ko: '지질박물관', en: 'Geological Museum' },
    description: {
      ko: '공룡 뼈대와 화석, 광물을 볼 수 있는 박물관입니다. 대덕연구단지 안에 있어 가는 길이 한적합니다.',
      en: 'See dinosaur skeletons, fossils and minerals. It sits in the quiet Daedeok research district.',
    },
  },
  {
    id: 'observatory', categories: ['museum', 'nature'], lat: 36.38163, lng: 127.35371, elevationM: 97, stayMinutes: 50,
    name: { ko: '대전시민천문대', en: 'Daejeon Observatory' },
    description: {
      ko: '누구나 별을 볼 수 있는 시민 천문대입니다. 언덕 위에 있으니 마지막 오르막은 자전거를 끌고 올라가도 좋습니다.',
      en: 'A public observatory where anyone can look at the stars. It is on a hill, so feel free to walk your bike up the last stretch.',
    },
  },
  {
    id: 'prehistoric-museum', categories: ['history', 'museum'], lat: 36.37184, lng: 127.32384, elevationM: 61, stayMinutes: 40,
    name: { ko: '대전선사박물관', en: 'Daejeon Prehistoric Museum' },
    description: {
      ko: '노은동 일대에서 나온 선사시대 유물을 전시하는 박물관입니다. 대전에 처음 살던 사람들의 이야기를 들을 수 있습니다.',
      en: 'Prehistoric finds from the Noeun area, telling the story of the first people who lived in Daejeon.',
    },
  },
  {
    id: 'city-museum', categories: ['history', 'museum'], lat: 36.33683, lng: 127.33539, elevationM: 51, stayMinutes: 60,
    name: { ko: '대전시립박물관', en: 'Daejeon Municipal Museum' },
    description: {
      ko: '대전의 역사와 옛 생활을 정리해 보여 주는 박물관입니다. 도안 신도시에 있어 주변 길이 넓습니다.',
      en: 'A museum on the history and everyday life of Daejeon, in the Doan area with its wide streets.',
    },
  },
  {
    id: 'lake-park', categories: ['nature', 'rest'], lat: 36.32836, lng: 127.35093, elevationM: 47, stayMinutes: 40, arrivalRadiusM: 300,
    name: { ko: '갑천생태호수공원', en: 'Gapcheon Eco Lake Park' },
    description: {
      ko: '갑천 옆에 새로 만든 호수공원입니다. 호수를 따라 평탄한 길이 이어져 가볍게 돌아보기 좋습니다.',
      en: 'A new lake park beside the Gapcheon. Level paths around the water make for an easy visit.',
    },
  },
  {
    id: 'jinjam-hyanggyo', categories: ['history'], lat: 36.30382, lng: 127.31532, elevationM: 84, stayMinutes: 20,
    name: { ko: '진잠향교', en: 'Jinjam Hyanggyo' },
    description: {
      ko: '조선시대 진잠 고을의 학교였던 곳입니다. 조용한 마을 안에 있어 잠시 숨을 고르기 좋습니다.',
      en: 'A Joseon-era local school in a quiet neighbourhood, good for catching your breath.',
    },
  },
  {
    id: 'dosan-seowon', categories: ['history'], lat: 36.34401, lng: 127.39621, elevationM: 54, stayMinutes: 20,
    name: { ko: '도산서원', en: 'Dosan Seowon (Daejeon)' },
    description: {
      ko: '권득기와 권시 부자를 기리는 서원입니다. 안동의 도산서원과 이름은 같지만 다른 곳입니다.',
      en: 'A Confucian academy honouring the scholars Gwon Deuk-gi and his son Gwon Si. It shares its name with the one in Andong.',
    },
  },
  {
    id: 'ppuri-park', categories: ['nature', 'history'], lat: 36.28414, lng: 127.38785, elevationM: 82, stayMinutes: 50, arrivalRadiusM: 200,
    name: { ko: '뿌리공원', en: 'Ppuri Park' },
    description: {
      ko: '성씨마다 조형물이 세워진 공원입니다. 우리 집안의 조형물을 찾아보세요. 유등천을 따라가면 만날 수 있습니다.',
      en: 'A park with a sculpture for each Korean family name, beside the Yudeungcheon stream. See if you can find a name you know.',
    },
  },
  {
    id: 'temiorae', categories: ['history', 'street'], lat: 36.32092, lng: 127.42294, elevationM: 68, stayMinutes: 40,
    name: { ko: '테미오래', en: 'Temiorae' },
    description: {
      ko: '옛 충남도지사 공관과 관사가 모여 있는 골목입니다. 1930년대 집들을 고쳐 전시 공간으로 쓰고 있습니다.',
      en: 'A lane of 1930s official residences, including the former provincial governor’s house, now used for exhibitions.',
    },
  },
  {
    id: 'provincial-hall', categories: ['history', 'museum'], lat: 36.32673, lng: 127.42094, elevationM: 59, stayMinutes: 40,
    name: { ko: '옛 충남도청사', en: 'Former Chungnam Provincial Hall' },
    description: {
      ko: '1932년에 지은 근대 건축물입니다. 1층 대전근현대사전시관에서 도시가 자라 온 이야기를 볼 수 있습니다.',
      en: 'A 1932 landmark of modern architecture. The exhibition hall on the first floor covers the modern history of the city.',
    },
  },
  {
    id: 'mokcheok-bridge', categories: ['street', 'nature'], lat: 36.32994, lng: 127.42923, elevationM: 50, stayMinutes: 10,
    name: { ko: '목척교', en: 'Mokcheok Bridge' },
    description: {
      ko: '대전천을 건너 원도심과 대전역을 이어 온 다리입니다. 아래쪽 천변길에서 올려다보는 모습이 좋습니다.',
      en: 'The bridge over the Daejeoncheon that links the old downtown with Daejeon Station. It looks best from the stream path below.',
    },
  },
  {
    id: 'skyroad', categories: ['street'], lat: 36.32824, lng: 127.42835, elevationM: 59, stayMinutes: 40,
    name: { ko: '으능정이 스카이로드', en: 'Euneungjeongi Skyroad' },
    description: {
      ko: '머리 위로 긴 영상 화면이 펼쳐지는 원도심의 거리입니다. 가게가 많고 붐비니 자전거는 끌고 들어가세요.',
      en: 'A downtown shopping street under a long overhead screen. It is lively, so walk your bike here.',
    },
  },
  {
    id: 'sungsimdang', categories: ['street', 'rest'], lat: 36.32773, lng: 127.42729, elevationM: 60, stayMinutes: 30,
    name: { ko: '성심당 본점', en: 'Sungsimdang Bakery' },
    description: {
      ko: '1956년 대전역 앞 찐빵집에서 시작한 빵집입니다. 줄이 길 때가 많으니 시간을 넉넉히 잡으세요.',
      en: 'A bakery that began as a steamed bun stall by Daejeon Station in 1956. Expect a queue and allow extra time.',
    },
  },
  {
    id: 'central-market', categories: ['street'], lat: 36.32912, lng: 127.43366, elevationM: 57, stayMinutes: 40, arrivalRadiusM: 150,
    name: { ko: '대전중앙시장', en: 'Daejeon Central Market' },
    description: {
      ko: '대전역 가까이에 있는 큰 전통시장입니다. 먹거리 골목에서 점심을 해결하기 좋습니다.',
      en: 'A big traditional market near Daejeon Station. Its food alleys are handy for lunch.',
    },
  },
  {
    id: 'uam-park', categories: ['history', 'nature'], lat: 36.34782, lng: 127.45783, elevationM: 140, stayMinutes: 40, arrivalRadiusM: 120,
    name: { ko: '우암사적공원', en: 'Uam Historic Park' },
    description: {
      ko: '우암 송시열이 제자를 가르치던 남간정사가 있는 공원입니다. 연못과 한옥이 어우러져 천천히 둘러보기 좋습니다.',
      en: 'Home of Namganjeongsa, where the scholar Song Si-yeol taught his students, with a pond and traditional houses.',
    },
  },
  {
    id: 'dongchundang', categories: ['history', 'nature'], lat: 36.36551, lng: 127.44197, elevationM: 91, stayMinutes: 30, arrivalRadiusM: 120,
    name: { ko: '동춘당', en: 'Dongchundang' },
    description: {
      ko: '조선 중기 학자 송준길이 지내던 별당으로, 보물로 지정되어 있습니다. 둘레가 공원이라 쉬어 가기 좋습니다.',
      en: 'The annex of Joseon scholar Song Jun-gil, a designated Treasure of Korea, set in a small park.',
    },
  },
  {
    id: 'daecheong-waterside', categories: ['nature'], lat: 36.37269, lng: 127.47438, elevationM: 86, stayMinutes: 50, arrivalRadiusM: 200,
    name: { ko: '대청호자연수변공원', en: 'Daecheong Lake Waterside Park' },
    description: {
      ko: '대청호 물가에 있는 공원입니다. 풍경이 아름답지만 가는 길에 고개가 있으니 체력을 살펴 주세요.',
      en: 'A park on the shore of Daecheong Lake. The views are lovely, but there is a climb on the way.',
    },
  },
  {
    id: 'jangdong-forest', categories: ['nature', 'rest'], lat: 36.41537, lng: 127.44993, elevationM: 146, stayMinutes: 60, arrivalRadiusM: 150,
    name: { ko: '장동산림욕장 (계족산 황톳길 입구)', en: 'Jangdong Forest (Gyejoksan Red Clay Trail)' },
    description: {
      ko: '맨발로 걷는 계족산 황톳길이 시작되는 숲입니다. 자전거는 입구에 세워 두고 걸어서 즐기세요.',
      en: 'The forest where the Gyejoksan barefoot red clay trail begins. Leave your bike at the entrance and enjoy it on foot.',
    },
  },
  {
    id: 'daecheong-dam', categories: ['nature', 'museum'], lat: 36.47357, lng: 127.47379, elevationM: 28, stayMinutes: 50, arrivalRadiusM: 250,
    name: { ko: '대청댐 · 대청문화전시관', en: 'Daecheong Dam & Culture Hall' },
    description: {
      ko: '금강을 따라 달리면 닿는 대청댐 아래 공원입니다. 강바람을 맞으며 쉬기 좋은 하루 코스의 목적지입니다.',
      en: 'A park below Daecheong Dam, reached along the Geumgang river. A rewarding goal for a full-day ride.',
    },
  },
];

const placesById = new Map(PLACES.map((place) => [place.id, place]));

export function getPlace(placeId) {
  return placesById.get(placeId);
}

/** 알 수 없는 id와 중복을 걸러 실제 장소 목록으로 바꾼다. 공유 링크처럼 믿을 수 없는 입력에 쓴다. */
export function resolvePlaces(placeIds) {
  return [...new Set(placeIds)].map(getPlace).filter(Boolean);
}
