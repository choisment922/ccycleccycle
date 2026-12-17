import { HERO_PHOTO, PLACE_PHOTOS } from '../data/photos.js';
import { getPlace } from '../data/places.js';
import { localized, t } from '../i18n/index.js';
import { h } from '../ui/dom.js';

const externalLink = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);

const textSection = (key) => h('section', {}, h('h2', {}, t(`about.${key}Title`)), h('p', {}, t(`about.${key}`)));

function dataSources() {
  const sources = [
    ['map', 'https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors (ODbL)'],
    ['route', 'https://brouter.de/', 'BRouter'],
    ['weather', 'https://open-meteo.com/', 'Open-Meteo (CC BY 4.0)'],
  ];
  return h(
    'section',
    {},
    h('h2', {}, t('about.dataTitle')),
    h('ul', {}, sources.map(([key, href, label]) => h('li', {}, `${t(`about.data.${key}`)}: `, externalLink(href, label)))),
  );
}

function photoCredits() {
  const credit = (title, photo) =>
    h(
      'li',
      {},
      `${title}: `,
      externalLink(photo.source, photo.author),
      ', ',
      photo.licenseUrl ? externalLink(photo.licenseUrl, photo.license) : photo.license,
    );
  return h(
    'section',
    {},
    h('h2', {}, t('about.photosTitle')),
    h('p', {}, t('about.photosNote')),
    h(
      'ul',
      {},
      credit(t('nav.home'), HERO_PHOTO),
      Object.entries(PLACE_PHOTOS).map(([placeId, photo]) => credit(localized(getPlace(placeId).name), photo)),
    ),
  );
}

export function renderAbout(container) {
  container.append(
    h(
      'div',
      { class: 'page prose' },
      h('h1', { class: 'page-title' }, t('about.title')),
      textSection('service'),
      textSection('safety'),
      textSection('privacy'),
      dataSources(),
      photoCredits(),
    ),
  );
}
