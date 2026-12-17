/** 다국어 문구. 화면 코드에는 문구를 직접 쓰지 않고 t('키')로 가져온다. */

import { getSetting, updateSetting } from '../state/settings.js';
import en from './en.js';
import ko from './ko.js';

const DICTIONARIES = { ko, en };

export function getLanguage() {
  return getSetting('language');
}

export function setLanguage(language) {
  updateSetting('language', language);
}

/** t('home.places', { count: 3 }) → 문구의 {count} 자리에 값을 넣는다. */
export function t(key, values = {}) {
  const text = DICTIONARIES[getLanguage()][key] ?? ko[key];
  if (text === undefined) {
    console.warn(`문구가 없습니다: ${key}`);
    return key;
  }
  return text.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

/** { ko, en } 모양의 데이터에서 지금 언어에 맞는 값을 고른다. */
export function localized(value) {
  return value[getLanguage()] ?? value.ko;
}
