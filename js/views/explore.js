import { MAX_PLACES } from '../config.js';
import { CATEGORIES, PLACES } from '../data/places.js';
import { START_POINTS, getStartPoint } from '../data/startPoints.js';
import { t } from '../i18n/index.js';
import { getDraft, toggleDraftPlace } from '../state/courses.js';
import { h } from '../ui/dom.js';
import { placeCard } from '../ui/placeCard.js';
import { showToast } from '../ui/toast.js';
import { selectionBar } from './selectionBar.js';

const ALL = 'all';

export function renderExplore(container, query) {
  const requested = query.get('category');
  let activeCategory = CATEGORIES.includes(requested) ? requested : ALL;

  // 현재 위치 출발이어도 여기서는 어림값만 보여 주므로 기본 출발지로 계산한다.
  const getStart = () => getStartPoint(getDraft().startId) ?? START_POINTS[0];
  const bar = selectionBar(getStart, () => (location.hash = '#/order'));
  const list = h('div', { class: 'card-list' });

  const toCard = (place) =>
    placeCard(place, {
      isSelected: getDraft().placeIds.includes(place.id),
      onToggle: () => {
        const changed = toggleDraftPlace(place.id);
        if (!changed) showToast(t('recommend.full', { max: MAX_PLACES }));
        bar.refresh();
        return changed;
      },
    });

  const filters = [ALL, ...CATEGORIES].map((category) =>
    h(
      'button',
      {
        class: 'filter',
        type: 'button',
        'data-category': category,
        onClick: () => {
          activeCategory = category;
          refresh();
        },
      },
      t(`category.${category}`),
    ),
  );

  const refresh = () => {
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.category === activeCategory)));
    const visible = PLACES.filter((place) => activeCategory === ALL || place.categories.includes(activeCategory));
    list.replaceChildren(...visible.map(toCard));
  };

  container.append(
    h(
      'div',
      { class: 'page page--with-bar' },
      h('h1', { class: 'page-title' }, t('explore.title')),
      h('p', { class: 'page-note' }, t('explore.note')),
      h('div', { class: 'filters', role: 'group' }, filters),
      list,
    ),
    bar.element,
  );
  refresh();
}
