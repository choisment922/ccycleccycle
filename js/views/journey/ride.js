/**
 * 주행 화면. 위치 공급자(GPS 또는 미리보기) → RideNavigator → 화면과 음성 순서로 이어진다.
 */

import { RideNavigator } from '../../domain/navigation.js';
import { localized, t } from '../../i18n/index.js';
import { simulateRide, watchGps } from '../../services/location.js';
import { fetchRoute } from '../../services/routing.js';
import { isSpeechSupported, speak, stopSpeaking } from '../../services/speech.js';
import { getSetting, updateSetting } from '../../state/settings.js';
import { h } from '../../ui/dom.js';
import { formatDistance } from '../../ui/format.js';
import { icon } from '../../ui/icons.js';
import { showToast } from '../../ui/toast.js';

const PREVIEW_SPEED_M_PER_S = 100;
const PREVIEW_MIN_MS = 40_000;
const PREVIEW_MAX_MS = 120_000;

/** 주행 중 화면이 꺼지지 않게 한다. 지원하지 않는 기기에서는 조용히 넘어간다. */
function keepScreenAwake() {
  let lock = null;
  let isActive = true;
  const request = async () => {
    if (!isActive || document.visibilityState !== 'visible') return;
    try {
      lock = await navigator.wakeLock?.request('screen');
      if (!isActive) lock?.release();
    } catch {
      // 배터리 절약 모드 등에서는 거절될 수 있다.
    }
  };
  document.addEventListener('visibilitychange', request);
  request();
  return () => {
    isActive = false;
    document.removeEventListener('visibilitychange', request);
    lock?.release();
  };
}

/**
 * @param {object} options
 * @param {HTMLElement} options.container 주행 화면을 붙일 곳
 * @param {import('./map.js').JourneyMap} options.map
 * @param {object} options.route
 * @param {object[]} options.places
 * @param {object|null} options.returnPoint 한 바퀴 코스라면 돌아올 지점
 * @param {string} options.style 경로 종류
 * @param {boolean} options.isPreview
 * @param {() => void} options.onExit
 * @returns {() => void} 주행을 끝내고 정리하는 함수
 */
export function startRide({ container, map, route, places, returnPoint, style, isPreview, onExit }) {
  let rideNavigator = new RideNavigator(route, places);
  let lastPosition = null;
  let isActive = true;

  const say = (text, options) => {
    if (getSetting('voiceGuide')) speak(text, options);
  };

  // --- 화면 요소 ---
  const turnIcon = h('span', { class: 'ride-banner__icon' }, icon('turn-straight'));
  const turnText = h('strong', { class: 'ride-banner__text' }, t('ride.locating'));
  const turnDistance = h('span', { class: 'ride-banner__distance' });
  const rerouteButton = h('button', { class: 'button button--accent', type: 'button', hidden: true, onClick: reroute }, t('ride.reroute'));
  const banner = h(
    'div',
    { class: 'ride-banner' },
    turnIcon,
    h('div', { class: 'ride-banner__body' }, isPreview && h('span', { class: 'ride-banner__badge' }, t('ride.preview')), turnText, turnDistance),
    rerouteButton,
  );

  const nextPlaceText = h('strong', {});
  const remainingText = h('span', {});
  const voiceButton = h('button', { class: 'ride-control', type: 'button', onClick: toggleVoice });
  const followButton = h('button', { class: 'ride-control ride-follow', type: 'button', hidden: true, onClick: () => map.follow() }, icon('locate'), t('ride.follow'));
  const panel = h(
    'div',
    { class: 'ride-panel' },
    h('div', { class: 'ride-panel__status' }, nextPlaceText, remainingText),
    h(
      'div',
      { class: 'ride-panel__controls' },
      isSpeechSupported && voiceButton,
      h('button', { class: 'ride-control ride-control--stop', type: 'button', onClick: exit }, icon('close'), t('ride.stop')),
    ),
  );
  const screen = h('div', { class: 'ride' }, banner, followButton, panel);

  function renderVoiceButton() {
    const isOn = getSetting('voiceGuide');
    voiceButton.setAttribute('aria-pressed', String(isOn));
    voiceButton.replaceChildren(icon(isOn ? 'speaker' : 'mute'), t(isOn ? 'ride.voiceOn' : 'ride.voiceOff'));
  }

  function toggleVoice() {
    updateSetting('voiceGuide', !getSetting('voiceGuide'));
    if (!getSetting('voiceGuide')) stopSpeaking();
    renderVoiceButton();
  }

  // --- 안내 ---
  const eventHandlers = {
    turn: ({ direction }) => {
      const text = t('ride.say.turn', { direction: t(`turn.${direction}`) });
      // 빠르게 감는 미리보기에서는 장소 설명이 끊기지 않게, 조용할 때만 회전을 읽는다.
      say(text, isPreview ? { onlyWhenIdle: true } : { interrupt: true });
    },
    arrival: ({ place }) => {
      const name = localized(place.name);
      showToast(name);
      say(t('ride.say.arrival', { name, description: localized(place.description) }));
    },
    'off-route': () => say(t('ride.say.offRoute'), { interrupt: true }),
    'all-visited': () => say(t('ride.say.done')),
  };

  function renderStatus({ nextTurn, nextPlace, remainingDistance, isOffRoute }) {
    banner.classList.toggle('ride-banner--warning', isOffRoute);
    rerouteButton.hidden = !isOffRoute;
    if (isOffRoute) {
      turnIcon.replaceChildren(icon('turn-uturn'));
      turnText.textContent = t('ride.offRoute');
      turnDistance.textContent = '';
    } else {
      turnIcon.replaceChildren(icon(`turn-${nextTurn?.direction ?? 'straight'}`));
      turnText.textContent = nextTurn ? t(`turn.${nextTurn.direction}`) : t('ride.goStraight');
      turnDistance.textContent = nextTurn ? formatDistance(nextTurn.distance) : '';
    }
    nextPlaceText.textContent = nextPlace ? t('ride.nextPlace', { name: localized(nextPlace.name) }) : t('ride.done');
    remainingText.textContent = t('ride.remaining', { distance: formatDistance(remainingDistance) });
  }

  function handlePosition(position) {
    if (!isActive) return;
    lastPosition = position;
    map.moveRider(position);
    const status = rideNavigator.update(position);
    status.events.forEach((event) => eventHandlers[event.type](event));
    renderStatus(status);
  }

  function handleGpsError(error) {
    console.warn(error);
    // 잠깐 끊긴 것이라면 마지막 안내를 그대로 둔다.
    if (!lastPosition) turnText.textContent = t('ride.gpsError');
  }

  async function reroute() {
    rerouteButton.disabled = true;
    const remaining = rideNavigator.remainingPlaces;
    const stops = [lastPosition, ...remaining, returnPoint].filter(Boolean);
    const newRoute = stops.length > 1 ? await fetchRoute(stops, style) : null;
    if (!isActive) return;
    rerouteButton.disabled = false;
    if (!newRoute || newRoute.isEstimate) {
      showToast(t('ride.rerouteFailed'));
      return;
    }
    rideNavigator = new RideNavigator(newRoute, remaining);
    map.drawRoute(newRoute);
    say(t('ride.say.rerouted'), { interrupt: true });
    handlePosition(lastPosition);
  }

  // --- 시작과 끝 ---
  renderVoiceButton();
  container.append(screen);
  document.body.classList.add('is-riding');
  map.onFollowChange = (isFollowing) => (followButton.hidden = isFollowing);
  say(t('ride.say.start'), { interrupt: true });

  const releaseScreen = keepScreenAwake();
  const stopLocation = isPreview
    ? simulateRide(route.points, handlePosition, {
        durationMs: Math.min(PREVIEW_MAX_MS, Math.max(PREVIEW_MIN_MS, (route.distanceM / PREVIEW_SPEED_M_PER_S) * 1000)),
      })
    : watchGps(handlePosition, handleGpsError);

  function exit() {
    if (!isActive) return;
    isActive = false;
    stopLocation();
    releaseScreen();
    stopSpeaking();
    map.onFollowChange = null;
    map.removeRider();
    map.drawRoute(route); // 중간에 다시 찾았더라도 원래 코스로 되돌린다.
    screen.remove();
    document.body.classList.remove('is-riding');
    onExit();
  }
  return exit;
}
