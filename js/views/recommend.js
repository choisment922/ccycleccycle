import { MAX_PLACES } from '../config.js';
import { PLACES } from '../data/places.js';
import { START_POINTS } from '../data/startPoints.js';
import { pickWithinTime, recommendPlaces } from '../domain/recommend.js';
import { t } from '../i18n/index.js';
import { getDraft, toggleDraftPlace, updateDraft } from '../state/courses.js';
import { h } from '../ui/dom.js';
import { placeCard } from '../ui/placeCard.js';
import { showToast } from '../ui/toast.js';
import { selectionBar } from './selectionBar.js';
import { resolveStart } from './startLocation.js';

export function renderRecommend(container, query) {
  const { preferences, startId } = getDraft();
  if (!preferences) {
    location.replace('#/survey');
    return undefined;
  }

  let isActive = true;
  container.append(h('div', { class: 'loading', role: 'status' }, h('div', { class: 'spinner' }), t('app.loading')));

  resolveStart(startId).then((resolved) => {
    if (!isActive) return;
    const start = resolved ?? START_POINTS[0];
    if (!resolved) updateDraft({ startId: start.id });

    const recommendations = recommendPlaces(PLACES, preferences, start);
    // 설문을 막 끝냈을 때만 자동으로 골라 둔다. 뒤로 왔을 때는 사용자의 선택을 지킨다.
    if (query.has('fresh')) {
      updateDraft({ placeIds: pickWithinTime(recommendations, preferences, start).map((place) => place.id) });
      history.replaceState(null, '', '#/recommend');
    }

    const bar = selectionBar(() => start, () => (location.hash = '#/order'));
    const cards = recommendations.map((recommendation) => {
      const { place } = recommendation;
      return placeCard(place, {
        recommendation,
        isSelected: getDraft().placeIds.includes(place.id),
        onToggle: () => {
          const changed = toggleDraftPlace(place.id);
          if (!changed) showToast(t('recommend.full', { max: MAX_PLACES }));
          bar.refresh();
          return changed;
        },
      });
    });

    container.replaceChildren(
      h(
        'div',
        { class: 'page page--with-bar' },
        h('h1', { class: 'page-title' }, t('recommend.title')),
        h('p', { class: 'page-note' }, t('recommend.summary', { count: recommendations.length, picked: getDraft().placeIds.length })),
        h('div', { class: 'card-list' }, cards),
      ),
      bar.element,
    );
  });

  return () => {
    isActive = false;
  };
}
