// Turns a number of seconds into the "m:ss" shown on screen, rounding up.
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds - 1e-6));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
