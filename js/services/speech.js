/** 브라우저 음성 합성. 안내가 겹치면 차례로 읽는다. */

import { getLanguage } from '../i18n/index.js';

const VOICE_LOCALES = { ko: 'ko-KR', en: 'en-US' };
const SPEECH_RATE = 0.95; // 알아듣기 쉽도록 조금 천천히 읽는다.

export const isSpeechSupported = 'speechSynthesis' in globalThis;

export function speak(text, { interrupt = false, onlyWhenIdle = false, onEnd } = {}) {
  if (!isSpeechSupported) return;
  if (onlyWhenIdle && (speechSynthesis.speaking || speechSynthesis.pending)) return;
  if (interrupt) speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = VOICE_LOCALES[getLanguage()];
  utterance.rate = SPEECH_RATE;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (isSpeechSupported) speechSynthesis.cancel();
}
