/** 코스 화면: 지도, 요약, 들르는 곳, 주행 시작 */

import { EFFORT_LEVELS } from '../../config.js';
import { resolvePlaces } from '../../data/places.js';
import { CURRENT_LOCATION_ID } from '../../data/startPoints.js';
import { ridingMinutes, totalStayMinutes } from '../../domain/recommend.js';
import { localized, t } from '../../i18n/index.js';
import { ROUTE_STYLES, fetchRoute } from '../../services/routing.js';
import { courseFromQuery, courseToQuery, saveCourse, updateDraft } from '../../state/courses.js';
import { getSetting } from '../../state/settings.js';
import { h } from '../../ui/dom.js';
import { elevationChart } from '../../ui/elevationChart.js';
import { formatDistance, formatDuration, kakaoMapSearchUrl } from '../../ui/format.js';
import { icon } from '../../ui/icons.js';
import { showToast } from '../../ui/toast.js';
import { resolveStart } from '../startLocation.js';
import { JourneyMap } from './map.js';
import { startRide } from './ride.js';

/** 카카오맵 검색어는 화면 언어와 상관없이 한국어로 보낸다. */
const NEARBY_KEYWORDS = { food: '식당', cafe: '카페', toilet: '화장실', bike: '타슈' };

function notFound() {
  return h(
    'div',
    { class: 'page empty' },
    h('p', {}, t('journey.notFound')),
    h('a', { class: 'button button--primary', href: '#/survey' }, t('nav.survey')),
  );
}

function summaryFacts(route, places) {
  const { speedKmh } = EFFORT_LEVELS[getSetting('effort')];
  const riding = ridingMinutes(route.distanceM, route.ascentM, speedKmh);
  const facts = [
    [t('journey.distance'), formatDistance(route.distanceM)],
    [t('journey.ridingTime'), formatDuration(riding)],
    [t('journey.totalTime'), formatDuration(riding + totalStayMinutes(places))],
  ];
  if (route.ascentM !== null) facts.splice(2, 0, [t('journey.climb'), `${route.ascentM}m`]);
  return h('dl', { class: 'facts' }, facts.map(([label, value]) => h('div', { class: 'fact' }, h('dt', {}, label), h('dd', {}, value))));
}

function stopDetails(place, index) {
  const searchName = place.name.ko.split(' (')[0].split(' · ')[0];
  return h(
    'li',
    {},
    h(
      'details',
      { class: 'stop-details' },
      h('summary', {}, h('span', { class: 'stop__number' }, String(index + 1)), h('span', { class: 'stop__name' }, localized(place.name)), icon('down')),
      h('p', {}, localized(place.description)),
      h('p', { class: 'stop-details__label' }, t('journey.nearby')),
      h(
        'div',
        { class: 'nearby' },
        Object.entries(NEARBY_KEYWORDS).map(([key, keyword]) =>
          h('a', { class: 'filter', href: kakaoMapSearchUrl(`${searchName} ${keyword}`), target: '_blank', rel: 'noopener' }, t(`journey.nearby.${key}`)),
        ),
      ),
    ),
  );
}

async function shareCourse(course) {
  // 'here'를 그대로 보내면 받는 사람의 위치에서 출발하게 되므로 첫 장소에서 출발하도록 바꾼다.
  const shared = course.startId === CURRENT_LOCATION_ID ? { ...course, startId: null } : course;
  const url = `${location.origin}${location.pathname}#/journey?${courseToQuery(shared)}`;
  if (navigator.share) {
    // 사용자가 공유 창을 닫으면 예외가 나므로 무시한다.
    await navigator.share({ title: t('app.name'), url }).catch(() => {});
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast(t('journey.copied'));
  } catch {
    prompt(t('journey.share'), url);
  }
}

function confirmSafety(onConfirm) {
  const dialog = h(
    'dialog',
    { class: 'dialog' },
    h('h2', {}, t('journey.safetyTitle')),
    h('p', {}, t('journey.safety')),
    h('button', { class: 'button button--primary button--wide', type: 'button', onClick: () => { dialog.close(); onConfirm(); } }, t('journey.safetyOk')),
    h('button', { class: 'text-button', type: 'button', onClick: () => dialog.close() }, t('app.close')),
  );
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

export function renderJourney(container, query) {
  const course = courseFromQuery(query);
  if (!course) {
    container.append(notFound());
    return undefined;
  }

  const places = resolvePlaces(course.placeIds);
  let isActive = true;
  let map = null;
  let endRide = null;
  let routeStyle = 'comfortable';

  const mapElement = h('div', { class: 'journey__map' });
  const details = h('div', { class: 'journey__details' });
  const view = h('div', { class: 'journey' }, mapElement, details);
  container.append(view);

  const showLoading = () =>
    details.replaceChildren(h('div', { class: 'loading', role: 'status' }, h('div', { class: 'spinner' }), t('journey.loading')));

  const load = async (start) => {
    showLoading();
    const origin = start ?? places[0];
    const returnPoint = course.shape === 'loop' ? origin : null;
    const stops = [...(start ? [start] : []), ...places, ...(returnPoint ? [returnPoint] : [])];
    // 장소 하나를 편도로 골랐는데 출발지가 없으면 이을 길이 없다.
    const route = await fetchRoute(stops.length > 1 ? stops : [origin, origin], routeStyle);
    if (!isActive) return;
    map.drawStops(origin, places, !start);
    map.drawRoute(route);
    map.showWholeRoute();
    showDetails({ start, route, returnPoint });
  };

  const showDetails = ({ start, route, returnPoint }) => {
    const ride = (isPreview) => {
      details.hidden = true;
      endRide = startRide({
        container: view,
        map,
        route,
        places,
        returnPoint,
        style: routeStyle,
        isPreview,
        onExit: () => {
          endRide = null;
          details.hidden = false;
          map.showWholeRoute();
        },
      });
    };

    const styleButtons = Object.keys(ROUTE_STYLES).map((style) =>
      h(
        'button',
        {
          class: 'segmented__option',
          type: 'button',
          'aria-pressed': String(style === routeStyle),
          onClick: () => {
            if (style === routeStyle) return;
            routeStyle = style;
            load(start);
          },
        },
        t(`journey.style.${style}`),
      ),
    );

    details.replaceChildren(
      route.isEstimate
        ? h('div', { class: 'notice', role: 'alert' }, h('p', {}, t('journey.estimate')), h('button', { class: 'button button--outline', type: 'button', onClick: () => load(start) }, t('journey.retry')))
        : h('fieldset', { class: 'segmented' }, h('legend', { class: 'visually-hidden' }, t('journey.styleLabel')), styleButtons),
      summaryFacts(route, places),
      elevationChart(route.points) ?? '',
      h(
        'div',
        { class: 'journey__primary' },
        h('button', { class: 'button button--primary button--wide', type: 'button', disabled: route.isEstimate, onClick: () => confirmSafety(() => ride(false)) }, icon('bike'), t('journey.start')),
        h('button', { class: 'button button--outline button--wide', type: 'button', disabled: route.isEstimate, onClick: () => ride(true) }, t('journey.preview')),
        h('p', { class: 'muted' }, t('journey.previewNote')),
      ),
      h(
        'div',
        { class: 'journey__actions' },
        h('button', { class: 'text-button', type: 'button', onClick: () => showToast(t(saveCourse(course) === 'saved' ? 'journey.saved' : 'journey.alreadySaved')) }, icon('bookmark'), t('journey.save')),
        h('button', { class: 'text-button', type: 'button', onClick: () => shareCourse(course) }, icon('share'), t('journey.share')),
        h(
          'button',
          {
            class: 'text-button',
            type: 'button',
            onClick: () => {
              updateDraft({ startId: course.startId ?? 'expo', placeIds: course.placeIds, shape: course.shape });
              location.hash = '#/order';
            },
          },
          icon('route'),
          t('journey.edit'),
        ),
      ),
      h('h2', { class: 'journey__subtitle' }, t('journey.stops')),
      h('ol', { class: 'stops' }, places.map(stopDetails)),
    );
  };

  showLoading();
  map = new JourneyMap(mapElement);
  resolveStart(course.startId).then((start) => {
    if (!isActive) return;
    if (course.startId === CURRENT_LOCATION_ID && !start) showToast(t('journey.hereFallback'));
    load(start);
  });

  return () => {
    isActive = false;
    endRide?.();
    map.destroy();
  };
}
