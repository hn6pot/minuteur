// Runs the timer: start, pause, reset, beeps on time, and restore after a reload.
import { applyStrings, pickLanguage } from './i18n.js';
import { safeStorage } from './storage.js';
import { loadSettings, saveSettings, stepInterval, stepReps } from './settings.js';
import { createPresetStore } from './presets.js';
import { saveSession, readSession, resolveSession } from './session.js';
import { LEAD_SECONDS, buildEvents, firstEventIndex } from './schedule.js';
import { createAudio } from './audio.js';
import { createWakeLock } from './wake.js';
import { createView } from './view.js';
import { createDrawer } from './drawer.js';

const storage = safeStorage(window.localStorage);
const t = applyStrings(document, pickLanguage(navigator.languages || [navigator.language]));
const view = createView(document, t);
const audio = createAudio();
const wake = createWakeLock();

let { interval, reps } = loadSettings(storage);
let state = 'idle';
let elapsedBase = 0;
let resumeAt = 0;
let events = [];
let nextEvent = 0;
let frame = null;
let lastSeries = -1;
let needsAudio = false;

const now = () => Date.now() / 1000;
const total = () => interval * reps;
const elapsed = () => (state === 'running' ? Math.min(total(), elapsedBase + (now() - resumeAt)) : elapsedBase);
const draw = (el) => view.render({ state, elapsed: el, interval, reps });
const refresh = () => view.controls({ state, interval, reps });

function persist() {
  if (state === 'running') saveSession(storage, { state, interval, reps, anchorWall: resumeAt, anchorElapsed: elapsedBase });
  else if (state === 'paused') saveSession(storage, { state, interval, reps, elapsedBase });
  else saveSession(storage, null);
}

function scheduleFrom(el) {
  audio.clear();
  nextEvent = firstEventIndex(events, el);
  audio.schedule(events.slice(nextEvent), el);
}

function loop() {
  const el = elapsed();
  while (nextEvent < events.length && events[nextEvent].t <= el + 0.01) {
    if (!audio.webAudio && el - events[nextEvent].t < 1) audio.playFallback(events[nextEvent].type);
    nextEvent++;
  }
  if (el >= total()) { finish(); return; }
  const series = Math.floor(el / interval);
  if (series > lastSeries) { lastSeries = series; view.flash(); }
  draw(el);
  frame = requestAnimationFrame(loop);
}

async function start() {
  audio.unlock();
  if (state === 'idle') { elapsedBase = -LEAD_SECONDS; lastSeries = -1; }
  state = 'running'; refresh();
  needsAudio = false; view.soundPrompt(false);
  if (await audio.ready()) soundBack(); else soundLost();
  events = buildEvents(interval, reps);
  resumeAt = now();
  scheduleFrom(elapsedBase);
  persist();
  wake.request();
  cancelAnimationFrame(frame); loop();
}

function pause() {
  elapsedBase = elapsed();
  state = 'paused';
  audio.clear(); cancelAnimationFrame(frame); wake.release(); audio.stopKeepAlive();
  persist(); refresh(); draw(elapsedBase);
}

function finish() {
  state = 'done'; elapsedBase = total();
  cancelAnimationFrame(frame); wake.release(); view.flash();
  needsAudio = false; view.soundPrompt(false);
  audio.forget();
  setTimeout(() => audio.stopKeepAlive(), 2000);
  persist(); refresh(); draw(total());
}

function reset() {
  audio.clear(); cancelAnimationFrame(frame); wake.release(); audio.stopKeepAlive();
  state = 'idle'; elapsedBase = 0; lastSeries = -1;
  needsAudio = false; view.soundPrompt(false);
  persist(); refresh(); draw(0);
}

function applySettings(next) {
  ({ interval, reps } = next);
  saveSettings(storage, { interval, reps });
  if (state === 'done') state = 'idle';
  refresh(); draw(0);
}

document.getElementById('main').addEventListener('click', () => {
  if (state === 'running') pause();
  else if (state === 'done') { reset(); start(); } else start();
});
document.getElementById('reset').addEventListener('click', reset);
document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
  const d = Number(b.dataset.delta);
  if (b.dataset.step === 'interval') applySettings({ interval: stepInterval(interval, d), reps });
  else applySettings({ interval, reps: stepReps(reps, d) });
}));

createDrawer({
  doc: document, t, store: createPresetStore(storage),
  current: () => ({ interval, reps }),
  canLoad: () => state === 'idle' || state === 'done',
  onLoad: (p) => applySettings({ interval: p.interval, reps: p.reps }),
});

document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return;
  audio.suspect();
  if (state !== 'running') return;
  wake.request();
  const ok = await audio.recover();
  if (state !== 'running') return;
  if (ok) soundBack(); else soundLost();
  scheduleFrom(elapsed());
});

// Until a tap brings Web Audio back, the loop plays the HTML beeps instead.
function soundLost() { needsAudio = true; view.soundPrompt(true); }
function soundBack() { needsAudio = false; view.soundPrompt(false); }

// iOS can stop the sound at any time (lock screen, call, Siri, AirPods), then bring it back.
audio.onChange((running) => {
  if (state !== 'running') return;
  if (!running) { soundLost(); return; }
  soundBack();
  scheduleFrom(elapsed());
});

// After a reload or an interruption, the browser keeps sound locked until the next tap.
// On a touch screen only the end of the touch unlocks sound: pointerdown counts for a mouse only.
async function turnSoundBackOn() {
  if (!needsAudio) return;
  soundBack();
  audio.unlock();
  const ok = await audio.ready();
  if (state !== 'running') return;
  if (!ok) soundLost();
  scheduleFrom(elapsed()); wake.request();
}
['touchend', 'click'].forEach((type) => document.addEventListener(type, turnSoundBackOn, true));

const restored = resolveSession(readSession(storage), now());
if (restored) {
  ({ interval, reps, state, elapsedBase } = restored);
  events = buildEvents(interval, reps);
  lastSeries = Math.floor(restored.elapsed / interval);
  if (state === 'running') {
    resumeAt = restored.resumeAt;
    nextEvent = firstEventIndex(events, restored.elapsed);
    needsAudio = true;
  }
  if (state === 'done') persist();
}

refresh();
if (state === 'running') { view.soundPrompt(true); loop(); } else draw(state === 'idle' ? 0 : elapsedBase);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
