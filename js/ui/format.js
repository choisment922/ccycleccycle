import { t } from '../i18n/index.js';

export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

/** 5분 단위로 반올림해 "1시간 20분"처럼 쓴다. */
export function formatDuration(minutes) {
  const rounded = Math.max(5, Math.round(minutes / 5) * 5);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return t('unit.minutes', { m: rest });
  if (rest === 0) return t('unit.hours', { h: hours });
  return t('unit.hoursMinutes', { h: hours, m: rest });
}

export function kakaoMapSearchUrl(keyword) {
  return `https://map.kakao.com/link/search/${encodeURIComponent(keyword)}`;
}
