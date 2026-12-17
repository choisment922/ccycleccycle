/** 장소를 고르는 화면 아래에 떠 있는 "몇 곳 · 거리 · 시간" 막대 */

import { EFFORT_LEVELS } from '../config.js';
import { resolvePlaces } from '../data/places.js';
import { optimizeOrder } from '../domain/courseOrder.js';
import { estimateCourse } from '../domain/recommend.js';
import { t } from '../i18n/index.js';
import { getDraft } from '../state/courses.js';
import { getSetting } from '../state/settings.js';
import { h } from '../ui/dom.js';
import { formatDistance, formatDuration } from '../ui/format.js';

/**
 * @param {() => object} getStart 출발지 좌표를 돌려주는 함수
 * @param {() => void} onNext
 */
export function selectionBar(getStart, onNext) {
  const summary = h('p', { class: 'selection-bar__summary', role: 'status' });
  const button = h('button', { class: 'button button--primary', type: 'button', onClick: onNext }, t('recommend.next'));
  const element = h('div', { class: 'selection-bar' }, summary, button);

  const refresh = () => {
    const { placeIds, shape } = getDraft();
    const places = resolvePlaces(placeIds);
    button.disabled = places.length === 0;
    if (places.length === 0) {
      summary.textContent = t('recommend.empty');
      return;
    }
    const start = getStart();
    const { speedKmh } = EFFORT_LEVELS[getSetting('effort')];
    const { distanceM, totalMinutes } = estimateCourse(start, optimizeOrder(start, places, shape), shape, speedKmh);
    summary.textContent = t('recommend.estimate', {
      count: places.length,
      distance: formatDistance(distanceM),
      time: formatDuration(totalMinutes),
    });
  };
  refresh();
  return { element, refresh };
}
