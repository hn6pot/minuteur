// Draws the timer screen: big time, ring, series marks, status line and buttons.
import { formatClock } from './format.js';
import { LEAD_SECONDS, positionAt } from './schedule.js';
import { stripGap, markState } from './strip.js';

const RING_LENGTH = 2 * Math.PI * 120;
const BUTTON = { idle: 'start', running: 'pause', paused: 'resume', done: 'restart' };

export function createView(doc, t) {
  const $ = (id) => doc.getElementById(id);
  let marks = [];

  function setRing(fraction) {
    $('ring-progress').style.strokeDashoffset = String(RING_LENGTH * (1 - Math.min(1, Math.max(0, fraction))));
  }

  function setStrip(count, current) {
    const strip = $('strip');
    if (marks.length !== count) {
      strip.replaceChildren();
      marks = Array.from({ length: count }, () => strip.appendChild(doc.createElement('span')));
      strip.style.gap = `${stripGap(count)}px`;
    }
    marks.forEach((m, i) => { m.className = markState(i, current); });
  }

  function show({ big, caption, remaining, round, ring, current, reps }) {
    $('big').textContent = big;
    $('caption').textContent = caption;
    $('remaining').textContent = remaining;
    $('round').textContent = round;
    setRing(ring);
    setStrip(reps, current);
  }

  function render({ state, elapsed, interval, reps }) {
    const total = interval * reps;
    if (state === 'idle') {
      return show({ big: formatClock(interval), caption: t.perSeries, remaining: formatClock(total), round: `1/${reps}`, ring: 0, current: -1, reps });
    }
    if (state === 'done') {
      return show({ big: '0:00', caption: t.done, remaining: '0:00', round: `${reps}/${reps}`, ring: 1, current: reps, reps });
    }
    const pausedCaption = state === 'paused' ? t.paused : null;
    if (elapsed < 0) {
      return show({
        big: String(Math.ceil(-elapsed - 1e-6)), caption: pausedCaption || t.startsIn, remaining: formatClock(total),
        round: `1/${reps}`, ring: (LEAD_SECONDS + elapsed) / LEAD_SECONDS, current: 0, reps,
      });
    }
    const p = positionAt(elapsed, interval, reps);
    return show({
      big: formatClock(p.end - elapsed), caption: pausedCaption || (p.isLast ? t.untilEnd : t.untilBeep),
      remaining: formatClock(total - elapsed), round: `${p.series + 1}/${reps}`,
      ring: (elapsed - p.start) / (p.end - p.start), current: p.series, reps,
    });
  }

  function controls({ state, interval, reps }) {
    $('main').textContent = t[BUTTON[state]];
    $('settings').classList.toggle('locked', state === 'running' || state === 'paused');
    $('interval-value').textContent = formatClock(interval);
    $('reps-value').textContent = String(reps);
  }

  function flash() {
    doc.body.classList.add('beep');
    setTimeout(() => doc.body.classList.remove('beep'), 350);
    try { if (navigator.vibrate) navigator.vibrate([160, 80, 220]); } catch { /* ignore */ }
  }

  function soundPrompt(visible) { $('sound').hidden = !visible; }

  return { render, controls, flash, soundPrompt };
}
