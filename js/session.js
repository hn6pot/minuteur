// Keeps a running or paused session alive across closing and reopening the page.
import { isValidSetting } from './settings.js';

const KEY = 'minuteur-session';

export function saveSession(storage, snapshot) {
  if (snapshot) storage.setItem(KEY, JSON.stringify(snapshot));
  else storage.removeItem(KEY);
}

export function readSession(storage) {
  try {
    return JSON.parse(storage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

// Works out where a saved session stands at `now` (seconds since the epoch).
export function resolveSession(saved, now) {
  if (!isValidSetting(saved)) return null;
  const { interval, reps } = saved;
  const total = interval * reps;
  if (saved.state === 'paused' && Number.isFinite(saved.elapsedBase)) {
    return { state: 'paused', interval, reps, elapsedBase: saved.elapsedBase, elapsed: saved.elapsedBase };
  }
  if (saved.state === 'running' && Number.isFinite(saved.anchorWall) && Number.isFinite(saved.anchorElapsed)) {
    const elapsed = saved.anchorElapsed + (now - saved.anchorWall);
    if (elapsed >= total) return { state: 'done', interval, reps, elapsedBase: total, elapsed: total };
    return { state: 'running', interval, reps, elapsedBase: saved.anchorElapsed, resumeAt: saved.anchorWall, elapsed };
  }
  return null;
}
