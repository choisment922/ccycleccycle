/** 출발지 id를 실제 좌표로 바꾼다. 'here'면 기기 위치를 쓴다. */

import { DAEJEON_CENTER, SERVICE_RADIUS_KM } from '../config.js';
import { CURRENT_LOCATION_ID, getStartPoint } from '../data/startPoints.js';
import { distanceBetween } from '../domain/geo.js';
import { getCurrentPosition } from '../services/location.js';
import { t } from '../i18n/index.js';

/** Open-Meteo 고도 API로 구한 대전 도심의 대표 고도. 현재 위치의 고도를 모를 때 쓴다. */
const TYPICAL_ELEVATION_M = 50;

/** @returns {Promise<object|null>} 쓸 수 없으면 null */
export async function resolveStart(startId) {
  if (startId !== CURRENT_LOCATION_ID) return getStartPoint(startId) ?? null;
  try {
    const { lat, lng } = await getCurrentPosition();
    if (distanceBetween({ lat, lng }, DAEJEON_CENTER) > SERVICE_RADIUS_KM * 1000) return null;
    return {
      id: CURRENT_LOCATION_ID,
      lat,
      lng,
      elevationM: TYPICAL_ELEVATION_M,
      name: { ko: t('survey.start.here'), en: t('survey.start.here') },
    };
  } catch {
    return null;
  }
}
