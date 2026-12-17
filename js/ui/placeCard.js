/** 장소 카드. 추천 화면과 장소 화면이 함께 쓴다. */

import { PLACE_PHOTOS } from '../data/photos.js';
import { localized, t } from '../i18n/index.js';
import { isSpeechSupported, speak, stopSpeaking } from '../services/speech.js';
import { h } from './dom.js';
import { formatDistance, formatDuration, kakaoMapSearchUrl } from './format.js';
import { icon } from './icons.js';

/** 사진이 있으면 사진을, 없으면 분류 아이콘이 그려진 그림을 보여 준다. */
export function placeImage(place, className = 'place-image') {
  const photo = PLACE_PHOTOS[place.id];
  if (!photo) {
    return h('div', { class: `${className} place-image--illustrated`, 'aria-hidden': 'true' }, icon(place.categories[0]));
  }
  return h('img', { class: className, src: photo.src, alt: '', loading: 'lazy', width: 800, height: 450 });
}

function reasonChips({ distanceKm, climbM, reasons }) {
  const chips = [];
  if (reasons.matchedCategory) {
    chips.push(t('place.reason.match', { category: t(`category.${reasons.matchedCategory}`) }));
  }
  chips.push(
    reasons.isEasyRide ? t('place.reason.easy') : t('place.reason.hill', { climb: Math.round(climbM / 10) * 10 }),
    t('place.distance', { distance: formatDistance(distanceKm * 1000) }),
  );
  return h('ul', { class: 'chips' }, chips.map((text) => h('li', { class: 'chip' }, text)));
}

function listenButton(place) {
  const label = h('span', {}, t('place.listen'));
  let isPlaying = false;
  const reset = () => {
    isPlaying = false;
    label.textContent = t('place.listen');
  };
  const onClick = () => {
    if (isPlaying) {
      stopSpeaking();
      reset();
      return;
    }
    speak(`${localized(place.name)}. ${localized(place.description)}`, { interrupt: true, onEnd: reset });
    isPlaying = true;
    label.textContent = t('place.stopListening');
  };
  return h('button', { class: 'text-button', type: 'button', onClick }, icon('speaker'), label);
}

/**
 * @param {object} place
 * @param {{isSelected: boolean, onToggle: () => boolean, recommendation?: object}} options
 *   onToggle은 실제로 바뀌었는지를 돌려준다.
 */
export function placeCard(place, { isSelected, onToggle, recommendation }) {
  const name = localized(place.name);
  const toggleLabel = h('span');
  const toggleIcon = h('span', { class: 'place-card__check' });
  const toggle = h('button', { class: 'button place-card__toggle', type: 'button' }, toggleIcon, toggleLabel);

  const render = (selected) => {
    card.classList.toggle('is-selected', selected);
    toggle.setAttribute('aria-pressed', String(selected));
    toggle.setAttribute('aria-label', `${name} ${t('place.add')}`);
    toggleLabel.textContent = t(selected ? 'place.added' : 'place.add');
    toggleIcon.replaceChildren(icon(selected ? 'check' : 'plus'));
  };
  const handleToggle = () => {
    if (!onToggle()) return;
    selectedNow = !selectedNow;
    render(selectedNow);
  };
  toggle.addEventListener('click', handleToggle);

  const image = placeImage(place, 'place-card__image');
  image.addEventListener('click', handleToggle);

  const card = h(
    'article',
    { class: 'card place-card' },
    image,
    h(
      'div',
      { class: 'place-card__body' },
      h('p', { class: 'place-card__category' }, t(`category.${place.categories[0]}`)),
      h('h3', { class: 'place-card__name' }, name),
      recommendation && reasonChips(recommendation),
      h('p', { class: 'place-card__description' }, localized(place.description)),
      h('p', { class: 'place-card__stay' }, t('place.stay', { time: formatDuration(place.stayMinutes) })),
      h(
        'div',
        { class: 'place-card__links' },
        isSpeechSupported && listenButton(place),
        h(
          'a',
          { class: 'text-button', href: kakaoMapSearchUrl(`대전 ${place.name.ko.split(' (')[0].split(' · ')[0]}`), target: '_blank', rel: 'noopener' },
          icon('pin'),
          t('place.openMap'),
        ),
      ),
      toggle,
    ),
  );

  let selectedNow = isSelected;
  render(selectedNow);
  return card;
}
