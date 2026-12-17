/** 경로의 높이 변화를 보여 주는 작은 그래프 */

import { t } from '../i18n/index.js';
import { cumulativeDistances } from '../domain/geo.js';
import { h, svg } from './dom.js';

const WIDTH = 320;
const HEIGHT = 64;
/** 평지가 험한 산처럼 보이지 않도록 세로축이 최소한 이만큼의 높이(m)를 담게 한다. */
const MIN_RANGE_M = 60;

export function elevationChart(points) {
  const known = points.filter((point) => Number.isFinite(point.elevationM));
  if (known.length < 2) return null;

  const distances = cumulativeDistances(known);
  const total = distances.at(-1) || 1;
  const elevations = known.map((point) => point.elevationM);
  const min = Math.min(...elevations);
  const max = Math.max(...elevations);
  const range = Math.max(MIN_RANGE_M, max - min);

  const line = known
    .map((point, i) => {
      const x = (distances[i] / total) * WIDTH;
      const y = HEIGHT - 4 - ((point.elevationM - min) / range) * (HEIGHT - 10);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const description = t('journey.elevationRange', { min: Math.round(min), max: Math.round(max) });

  return h(
    'figure',
    { class: 'elevation' },
    h('figcaption', { class: 'elevation__caption' }, h('strong', {}, t('journey.elevation')), h('span', {}, description)),
    svg(
      'svg',
      { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      svg('polygon', { class: 'elevation__area', points: `0,${HEIGHT} ${line} ${WIDTH},${HEIGHT}` }),
      svg('polyline', { class: 'elevation__line', points: line }),
    ),
  );
}
