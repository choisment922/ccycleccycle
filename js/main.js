/** 시작점: 주소(#/...)를 화면과 연결한다. */

import { t } from './i18n/index.js';
import { stopSpeaking } from './services/speech.js';
import { h } from './ui/dom.js';
import { highlightTab, renderShell } from './ui/shell.js';
import { renderAbout } from './views/about.js';
import { renderExplore } from './views/explore.js';
import { renderHome } from './views/home.js';
import { renderJourney } from './views/journey/index.js';
import { renderOrder } from './views/order.js';
import { renderRecommend } from './views/recommend.js';
import { renderSaved } from './views/saved.js';
import { renderSurvey } from './views/survey.js';

/**
 * 각 화면 함수는 (container, query)를 받아 화면을 그리고,
 * 떠날 때 정리할 일이 있으면 그 함수를 돌려준다.
 */
const ROUTES = {
  '/': renderHome,
  '/survey': renderSurvey,
  '/recommend': renderRecommend,
  '/explore': renderExplore,
  '/order': renderOrder,
  '/journey': renderJourney,
  '/saved': renderSaved,
  '/about': renderAbout,
};

let cleanUpView = null;

function readLocation() {
  const [path, query = ''] = location.hash.slice(1).split('?');
  return { path: ROUTES[path] ? path : '/', query: new URLSearchParams(query) };
}

function renderCurrentView() {
  cleanUpView?.();
  cleanUpView = null;
  stopSpeaking();

  const { path, query } = readLocation();
  const container = document.getElementById('view');
  container.replaceChildren();
  document.body.dataset.route = path;
  highlightTab(path);
  scrollTo(0, 0);

  try {
    cleanUpView = ROUTES[path](container, query) ?? null;
  } catch (error) {
    console.error(error);
    container.replaceChildren(
      h('div', { class: 'page empty' }, h('p', {}, t('app.error')), h('a', { class: 'button button--primary', href: '#/' }, t('app.goHome'))),
    );
  }
}

function start() {
  const refreshAll = () => {
    renderShell(refreshAll);
    renderCurrentView();
  };
  refreshAll();
  addEventListener('hashchange', () => {
    renderCurrentView();
    // 화면 읽기 프로그램이 새 화면의 처음부터 읽도록 초점을 옮긴다.
    document.getElementById('view').focus({ preventScroll: true });
  });
}

start();
