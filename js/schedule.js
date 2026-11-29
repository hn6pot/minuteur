// When each beep happens, and where a given moment falls in the session.
export const LEAD_SECONDS = 5;
export const PRE_BEEPS = 5;

function warnings(at, events) {
  for (let k = PRE_BEEPS; k >= 1; k--) events.push({ t: at - k, type: 'pip' });
}

export function buildEvents(interval, reps) {
  const total = interval * reps;
  const events = [];
  for (let i = 0; i < reps; i++) {
    const at = i * interval;
    warnings(at, events);
    events.push({ t: at, type: 'signal' });
  }
  warnings(total, events);
  events.push({ t: total, type: 'finale' });
  return events.sort((a, b) => a.t - b.t);
}

export function firstEventIndex(events, elapsed) {
  const i = events.findIndex((e) => e.t >= elapsed - 0.001);
  return i < 0 ? events.length : i;
}

export function positionAt(elapsed, interval, reps) {
  const total = interval * reps;
  const series = Math.min(Math.floor(elapsed / interval), reps - 1);
  const start = series * interval;
  const end = Math.min(start + interval, total);
  return { series, start, end, total, isLast: end >= total - 1e-6 };
}
