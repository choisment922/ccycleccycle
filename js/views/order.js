/** 방문 순서 정하기. 터치로도 쉽게 바꿀 수 있도록 끌기 대신 위/아래 버튼을 쓴다. */

import { resolvePlaces } from '../data/places.js';
import { CURRENT_LOCATION_ID, START_POINTS } from '../data/startPoints.js';
import { optimizeOrder } from '../domain/courseOrder.js';
import { localized, t } from '../i18n/index.js';
import { courseToQuery, getDraft, updateDraft } from '../state/courses.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { showToast } from '../ui/toast.js';
import { resolveStart } from './startLocation.js';

function segmented(label, options, selected, onSelect) {
  return h(
    'fieldset',
    { class: 'segmented' },
    h('legend', { class: 'visually-hidden' }, label),
    options.map(([value, text]) =>
      h('button', { class: 'segmented__option', type: 'button', 'aria-pressed': String(value === selected), onClick: () => onSelect(value) }, text),
    ),
  );
}

export function renderOrder(container) {
  let isActive = true;

  const setOrder = (placeIds) => {
    updateDraft({ placeIds });
    render();
  };

  const move = (index, step) => {
    const placeIds = [...getDraft().placeIds];
    [placeIds[index], placeIds[index + step]] = [placeIds[index + step], placeIds[index]];
    setOrder(placeIds);
    const direction = step < 0 ? 'up' : 'down';
    const moved = container.querySelectorAll('.stop')[index + step];
    (moved.querySelector(`[data-move="${direction}"]:not([disabled])`) ?? moved.querySelector('[data-move]:not([disabled])'))?.focus();
  };

  const optimize = async () => {
    const { startId, placeIds, shape } = getDraft();
    const start = (await resolveStart(startId)) ?? START_POINTS[0];
    if (!isActive) return;
    const ordered = optimizeOrder(start, resolvePlaces(placeIds), shape).map((place) => place.id);
    const isSame = ordered.every((id, index) => id === placeIds[index]);
    setOrder(ordered);
    showToast(t(isSame ? 'order.alreadyBest' : 'order.optimized'));
  };

  const stopRow = (place, index, count) => {
    const name = localized(place.name);
    return h(
      'li',
      { class: 'stop' },
      h('span', { class: 'stop__number' }, String(index + 1)),
      h('span', { class: 'stop__name' }, name),
      h('button', { class: 'stop__button', type: 'button', 'data-move': 'up', 'aria-label': t('order.up', { name }), disabled: index === 0, onClick: () => move(index, -1) }, icon('up')),
      h('button', { class: 'stop__button', type: 'button', 'data-move': 'down', 'aria-label': t('order.down', { name }), disabled: index === count - 1, onClick: () => move(index, 1) }, icon('down')),
      h(
        'button',
        { class: 'stop__button', type: 'button', 'aria-label': t('order.remove', { name }), onClick: () => setOrder(getDraft().placeIds.filter((id) => id !== place.id)) },
        icon('close'),
      ),
    );
  };

  const startSelect = (startId) => {
    const options = [
      { id: CURRENT_LOCATION_ID, label: t('survey.start.here') },
      ...START_POINTS.map((point) => ({ id: point.id, label: localized(point.name) })),
    ];
    return h(
      'label',
      { class: 'start-select' },
      h('span', {}, t('order.startFrom')),
      h(
        'select',
        { onChange: (event) => updateDraft({ startId: event.target.value }) },
        options.map(({ id, label }) => h('option', { value: id, selected: id === startId }, label)),
      ),
    );
  };

  const render = () => {
    const { placeIds, startId, shape } = getDraft();
    const places = resolvePlaces(placeIds);
    if (places.length === 0) {
      container.replaceChildren(
        h(
          'div',
          { class: 'page empty' },
          h('h1', { class: 'page-title' }, t('order.title')),
          h('p', {}, t('order.empty')),
          h('a', { class: 'button button--primary', href: '#/survey' }, t('nav.survey')),
          h('a', { class: 'button button--outline', href: '#/explore' }, t('explore.title')),
        ),
      );
      return;
    }

    container.replaceChildren(
      h(
        'div',
        { class: 'page page--with-bar' },
        h('h1', { class: 'page-title' }, t('order.title')),
        startSelect(startId),
        segmented(
          t('survey.shape.question'),
          [['loop', t('survey.shape.loop')], ['oneway', t('survey.shape.oneway')]],
          shape,
          (value) => {
            updateDraft({ shape: value });
            render();
          },
        ),
        h('button', { class: 'button button--dark button--wide', type: 'button', disabled: places.length < 2, onClick: optimize }, t('order.optimize')),
        h('p', { class: 'muted order-note' }, t('order.optimizeNote')),
        h('ol', { class: 'stops' }, places.map((place, index) => stopRow(place, index, places.length))),
        shape === 'loop' && h('p', { class: 'stops__return' }, t('order.return')),
        h('a', { class: 'text-button order-add', href: '#/explore' }, icon('plus'), t('order.addMore')),
      ),
      h(
        'div',
        { class: 'selection-bar' },
        h('button', { class: 'button button--primary button--wide', type: 'button', onClick: () => (location.hash = `#/journey?${courseToQuery(getDraft())}`) }, t('order.next')),
      ),
    );
  };

  render();
  return () => {
    isActive = false;
  };
}
