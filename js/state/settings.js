/** 언어, 글자 크기처럼 화면 전체에 영향을 주는 설정 */

import { readStored, writeStored } from './storage.js';

const DEFAULTS = {
  language: globalThis.navigator?.language?.startsWith('ko') === false ? 'en' : 'ko',
  largeText: false,
  voiceGuide: true,
  effort: 'gentle',
};

const settings = { ...DEFAULTS, ...readStored('settings', {}) };
if (!['ko', 'en'].includes(settings.language)) settings.language = DEFAULTS.language;

export function getSetting(name) {
  return settings[name];
}

export function updateSetting(name, value) {
  settings[name] = value;
  writeStored('settings', settings);
}
