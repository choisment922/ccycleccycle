import { h } from './dom.js';

const VISIBLE_MS = 4_000;
let hideTimer = null;

/** 화면 아래에 잠깐 뜨는 알림. 되돌리기 같은 동작을 하나 붙일 수 있다. */
export function showToast(message, action) {
  const region = document.getElementById('toast');
  clearTimeout(hideTimer);
  region.replaceChildren(
    h('span', {}, message),
    action &&
      h('button', {
        class: 'toast__action',
        type: 'button',
        onClick: () => {
          region.replaceChildren();
          action.run();
        },
      }, action.label) || '',
  );
  hideTimer = setTimeout(() => region.replaceChildren(), action ? VISIBLE_MS * 2 : VISIBLE_MS);
}
