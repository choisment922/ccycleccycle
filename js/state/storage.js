/** localStorage 래퍼. 저장이 막힌 환경(사생활 보호 모드 등)에서도 앱이 멈추지 않게 한다. */

const PREFIX = 'sikkeul:';

export function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStored(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
