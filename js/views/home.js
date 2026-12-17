import { FEATURED_COURSES } from '../data/featuredCourses.js';
import { HERO_PHOTO } from '../data/photos.js';
import { PLACES, getPlace } from '../data/places.js';
import { adviseRide, fineDustGrade } from '../domain/rideAdvice.js';
import { localized, t } from '../i18n/index.js';
import { fetchCurrentWeather } from '../services/weather.js';
import { courseToQuery } from '../state/courses.js';
import { h } from '../ui/dom.js';
import { formatDistance } from '../ui/format.js';
import { icon } from '../ui/icons.js';
import { placeImage } from '../ui/placeCard.js';

const PREVIEW_PLACE_IDS = ['hanbit-tower', 'temiorae', 'uam-park', 'ppuri-park'];

function hero() {
  return h(
    'section',
    { class: 'hero' },
    h('img', { class: 'hero__image', src: HERO_PHOTO.src, alt: '', fetchpriority: 'high' }),
    h(
      'div',
      { class: 'hero__content' },
      h('h1', { class: 'hero__title' }, t('home.title')),
      h('p', { class: 'hero__subtitle' }, t('home.subtitle')),
      h('a', { class: 'button button--accent hero__cta', href: '#/survey' }, t('home.cta')),
    ),
  );
}

function weatherFacts(weather) {
  const facts = [
    [t('weather.temperature'), `${Math.round(weather.temperature)}°C`],
    [t('weather.wind'), `${Math.round(weather.windKmh)}km/h`],
    [t('weather.rain'), `${weather.rainChance}%`],
  ];
  if (weather.pm25 !== null) facts.push([t('weather.dust'), t(`weather.dust.${fineDustGrade(weather.pm25)}`)]);
  return h('dl', { class: 'facts' }, facts.map(([label, value]) => h('div', { class: 'fact' }, h('dt', {}, label), h('dd', {}, value))));
}

function weatherSection() {
  const body = h('div', { 'aria-live': 'polite' }, h('p', { class: 'muted' }, t('app.loading')));
  fetchCurrentWeather()
    .then((weather) => {
      const advice = adviseRide(weather);
      body.replaceChildren(
        h('p', { class: `weather__level weather__level--${advice.level}` }, t(`weather.level.${advice.level}`)),
        h('p', {}, t(`weather.reason.${advice.reason}`)),
        weatherFacts(weather),
      );
    })
    .catch((error) => {
      console.warn(error);
      body.replaceChildren(h('p', {}, t('weather.unavailable')));
    });
  return h('section', { class: 'card weather' }, h('h2', { class: 'weather__title' }, t('weather.title')), body);
}

function featuredCard(course) {
  return h(
    'a',
    { class: 'card course-card', href: `#/journey?${courseToQuery(course)}` },
    placeImage(getPlace(course.coverPlaceId), 'course-card__image'),
    h(
      'div',
      { class: 'course-card__body' },
      h('h3', {}, localized(course.name)),
      h('p', {}, localized(course.summary)),
      h('p', { class: 'course-card__meta' }, `${formatDistance(course.distanceM)} · ${t('saved.stops', { count: course.placeIds.length })}`),
    ),
  );
}

function featuredSection() {
  const slider = h('div', { class: 'slider', tabindex: '0', role: 'group', 'aria-label': t('home.featured') }, FEATURED_COURSES.map(featuredCard));
  const slideBy = (direction) => slider.scrollBy({ left: direction * slider.clientWidth * 0.8, behavior: 'smooth' });
  return h(
    'section',
    {},
    h('h2', { class: 'section-title' }, t('home.featured')),
    h('p', { class: 'muted' }, t('home.featuredNote')),
    slider,
    h(
      'div',
      { class: 'slider-controls' },
      h('button', { class: 'round-button round-button--small', type: 'button', 'aria-label': t('home.previous'), onClick: () => slideBy(-1) }, icon('left')),
      h('button', { class: 'round-button round-button--small', type: 'button', 'aria-label': t('home.next'), onClick: () => slideBy(1) }, icon('right')),
    ),
  );
}

function placesSection() {
  return h(
    'section',
    {},
    h('h2', { class: 'section-title' }, t('home.places')),
    h(
      'div',
      { class: 'place-grid' },
      PREVIEW_PLACE_IDS.map(getPlace).map((place) =>
        h(
          'a',
          { class: 'card place-tile', href: `#/explore?category=${place.categories[0]}` },
          placeImage(place, 'place-tile__image'),
          h('div', { class: 'place-tile__body' }, h('strong', {}, localized(place.name)), h('span', {}, t(`category.${place.categories[0]}`))),
        ),
      ),
    ),
    h('a', { class: 'button button--outline button--wide', href: '#/explore' }, t('home.allPlaces', { count: PLACES.length })),
  );
}

export function renderHome(container) {
  container.append(
    hero(),
    h(
      'div',
      { class: 'home-sheet' },
      weatherSection(),
      featuredSection(),
      placesSection(),
      h('p', { class: 'home-credit' }, `${t('home.photoCredit')}: ${HERO_PHOTO.author} (${HERO_PHOTO.license}) · `, h('a', { href: '#/about' }, t('nav.about'))),
    ),
  );
}
