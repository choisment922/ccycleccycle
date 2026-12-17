/** 날씨와 미세먼지를 보고 지금 자전거를 타도 괜찮은지 판단한다. */

const SNOW_CODES = [71, 73, 75, 77, 85, 86];
const FREEZING_RAIN_CODES = [56, 57, 66, 67];
const THUNDERSTORM_CODES = [95, 96, 99];

/** 환경부 예보 등급 기준 PM2.5 구간 (㎍/㎥) */
export function fineDustGrade(pm25) {
  if (pm25 <= 15) return 'good';
  if (pm25 <= 35) return 'normal';
  if (pm25 <= 75) return 'bad';
  return 'veryBad';
}

/**
 * @returns {{level: 'good'|'caution'|'avoid', reason: string}} reason은 문구 키로 쓴다.
 */
export function adviseRide({ temperature, windKmh, precipitation, rainChance, weatherCode, pm25, isDay }) {
  const rules = [
    ['avoid', 'storm', THUNDERSTORM_CODES.includes(weatherCode)],
    ['avoid', 'ice', SNOW_CODES.includes(weatherCode) || FREEZING_RAIN_CODES.includes(weatherCode)],
    ['avoid', 'rain', precipitation > 0],
    ['avoid', 'wind', windKmh >= 35],
    ['avoid', 'heat', temperature >= 33],
    ['avoid', 'cold', temperature <= -5],
    ['avoid', 'dust', pm25 > 75],
    ['caution', 'rainSoon', rainChance >= 50],
    ['caution', 'dark', isDay === false],
    ['caution', 'dustMild', pm25 > 35],
    ['caution', 'windMild', windKmh >= 20],
    ['caution', 'heatMild', temperature >= 29],
    ['caution', 'coldMild', temperature <= 3],
  ];
  const matched = rules.find(([, , applies]) => applies);
  return matched ? { level: matched[0], reason: matched[1] } : { level: 'good', reason: 'good' };
}
