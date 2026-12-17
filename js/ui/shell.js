/** 모든 화면이 공유하는 머리말, 옆 메뉴, 아래 메뉴 */

import { getLanguage, setLanguage, t } from '../i18n/index.js';
import { getSetting, updateSetting } from '../state/settings.js';
import { h } from './dom.js';
import { icon } from './icons.js';

const TABS = [
  { route: '/', icon: 'home', label: 'nav.home' },
  { route: '/survey', icon: 'route', label: 'nav.survey', alsoActiveOn: ['/recommend', '/order'] },
  { route: '/explore', icon: 'pin', label: 'nav.explore' },
  { route: '/saved', icon: 'bookmark', label: 'nav.saved', alsoActiveOn: ['/journey'] },
];

function applyDocumentSettings() {
  document.documentElement.lang = getLanguage();
  document.documentElement.classList.toggle('has-large-text', getSetting('largeText'));
  document.title = `${t('app.name')} | ${t('home.subtitle')}`;
}

function buildSidebar(onSettingsChange) {
  const dialog = h('dialog', { class: 'sidebar', 'aria-label': t('app.menu') });
  const close = () => dialog.close();
  const link = (href, label) => h('a', { class: 'sidebar__link', href, onClick: close }, label);

  dialog.append(
    h('button', { class: 'round-button sidebar__close', type: 'button', 'aria-label': t('app.close'), onClick: close }, icon('close')),
    h(
      'nav',
      { class: 'sidebar__nav' },
      ...TABS.map((tab) => link(`#${tab.route}`, t(tab.label))),
      link('#/about', t('nav.about')),
    ),
    h(
      'div',
      { class: 'sidebar__settings' },
      h(
        'button',
        {
          class: 'sidebar__setting',
          type: 'button',
          'aria-pressed': String(getSetting('largeText')),
          onClick: () => {
            updateSetting('largeText', !getSetting('largeText'));
            onSettingsChange();
          },
        },
        t('nav.largeText'),
        getSetting('largeText') && icon('check'),
      ),
      h(
        'button',
        {
          class: 'sidebar__setting',
          type: 'button',
          lang: getLanguage() === 'ko' ? 'en' : 'ko',
          onClick: () => {
            setLanguage(getLanguage() === 'ko' ? 'en' : 'ko');
            onSettingsChange();
          },
        },
        t('nav.language'),
      ),
    ),
  );
  // 메뉴 바깥(배경)을 누르면 닫는다.
  dialog.addEventListener('click', (event) => event.target === dialog && close());
  return dialog;
}

export function renderShell(onSettingsChange) {
  applyDocumentSettings();
  const sidebar = buildSidebar(onSettingsChange);
  document.getElementById('header').replaceChildren(
    h(
      'button',
      { class: 'round-button header__menu', type: 'button', 'aria-label': t('app.menu'), onClick: () => sidebar.showModal() },
      icon('menu'),
    ),
    h('a', { class: 'header__logo', href: '#/' }, h('img', { src: 'assets/logo.png', alt: t('app.name'), width: 168, height: 56 })),
    sidebar,
  );
  document.getElementById('tabs').replaceChildren(
    ...TABS.map((tab) => h('a', { class: 'tab', href: `#${tab.route}`, 'data-route': tab.route }, icon(tab.icon), t(tab.label))),
  );
  document.getElementById('skip-link').textContent = t('app.skip');
}

export function highlightTab(path) {
  for (const element of document.querySelectorAll('.tab')) {
    const tab = TABS.find(({ route }) => route === element.dataset.route);
    const isActive = tab.route === path || tab.alsoActiveOn?.includes(path);
    if (isActive) element.setAttribute('aria-current', 'page');
    else element.removeAttribute('aria-current');
  }
}
