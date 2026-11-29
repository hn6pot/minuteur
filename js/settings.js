// The interval and series count: their limits, and the last values used.
const KEY = 'minuteur-reps';
export const DEFAULTS = { interval: 70, reps: 9 };
export const LIMITS = { interval: [10, 300], reps: [1, 50] };

const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));

export function stepInterval(value, delta) {
  return clamp(value + delta, LIMITS.interval);
}

export function stepReps(value, delta) {
  return clamp(value + delta, LIMITS.reps);
}

export function isValidSetting(s) {
  return !!s && Number.isInteger(s.interval) && Number.isInteger(s.reps)
    && s.interval >= LIMITS.interval[0] && s.interval <= LIMITS.interval[1]
    && s.reps >= LIMITS.reps[0] && s.reps <= LIMITS.reps[1];
}

export function loadSettings(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY) || 'null');
    if (isValidSetting(s)) return { interval: s.interval, reps: s.reps };
  } catch { /* fall through to defaults */ }
  return { ...DEFAULTS };
}

export function saveSettings(storage, { interval, reps }) {
  storage.setItem(KEY, JSON.stringify({ interval, reps }));
}
