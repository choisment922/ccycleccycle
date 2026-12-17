import { resolvePlaces } from '../data/places.js';
import { CURRENT_LOCATION_ID, getStartPoint } from '../data/startPoints.js';
import { getLanguage, localized, t } from '../i18n/index.js';
import { courseToQuery, getSavedCourses, replaceSavedCourses } from '../state/courses.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { placeImage } from '../ui/placeCard.js';
import { showToast } from '../ui/toast.js';

export function renderSaved(container) {
  const remove = (course) => {
    const before = getSavedCourses();
    replaceSavedCourses(before.filter((item) => item.id !== course.id));
    render();
    showToast(t('saved.deleted'), {
      label: t('saved.undo'),
      run: () => {
        replaceSavedCourses(before);
        if (container.querySelector('[data-view="saved"]')) render();
      },
    });
  };

  const startName = (startId) => {
    if (startId === CURRENT_LOCATION_ID) return t('survey.start.here');
    const point = getStartPoint(startId);
    return point && localized(point.name);
  };

  const courseCard = (course) => {
    const places = resolvePlaces(course.placeIds);
    const date = new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'medium' }).format(course.createdAt);
    const details = [date, t('saved.stops', { count: places.length }), t(`survey.shape.${course.shape}`), startName(course.startId)];
    return h(
      'article',
      { class: 'card saved-card' },
      placeImage(places[0], 'saved-card__image'),
      h(
        'div',
        { class: 'saved-card__body' },
        h('h2', {}, places.map((place) => localized(place.name)).join(' → ')),
        h('p', { class: 'muted' }, details.filter(Boolean).join(' · ')),
        h(
          'div',
          { class: 'saved-card__actions' },
          h('a', { class: 'button button--primary', href: `#/journey?${courseToQuery(course)}` }, t('saved.open')),
          h('button', { class: 'text-button', type: 'button', onClick: () => remove(course) }, icon('close'), t('saved.delete')),
        ),
      ),
    );
  };

  const render = () => {
    const courses = getSavedCourses();
    container.replaceChildren(
      h(
        'div',
        { class: `page ${courses.length ? '' : 'empty'}`, 'data-view': 'saved' },
        h('h1', { class: 'page-title' }, t('saved.title')),
        h('p', { class: 'page-note' }, courses.length ? t('saved.note') : t('saved.empty')),
        courses.length
          ? h('div', { class: 'card-list card-list--single' }, courses.map(courseCard))
          : h('a', { class: 'button button--primary', href: '#/survey' }, t('nav.survey')),
      ),
    );
  };
  render();
}
