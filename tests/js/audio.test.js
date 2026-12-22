import test from 'node:test';
import assert from 'node:assert/strict';

// A fake AudioContext that iOS can interrupt (lock screen, call, Siri, AirPods),
// and whose resume() never settles unless the user is tapping (or `freeResume` is set).
// `frozen` mimics WebKit bug 263627: the state says "running" but the clock stands still.
class FakeContext {
  constructor() { this.state = 'suspended'; this.time = 0; this.frozen = false; this.stopped = 0; this.started = 0; FakeContext.last = this; }
  get currentTime() { if (this.state === 'running' && !this.frozen) this.time += 0.01; return this.time; }
  suspend() { this.set('suspended'); return Promise.resolve(); }
  close() { this.set('closed'); return Promise.resolve(); }
  set(state) { this.state = state; if (this.onstatechange) this.onstatechange(); }
  resume() { if (FakeContext.tapping || this.freeResume) { if (this.healsOnRestart) this.frozen = false; this.set('running'); return Promise.resolve(); } return new Promise(() => {}); }
  createBufferSource() { return { connect() {}, start() {} }; }
  createBuffer() { return {}; }
  createOscillator() { return { frequency: {}, connect: (n) => n, start: () => { this.started++; }, stop: (at) => { if (at === 0) this.stopped++; } }; }
  createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n) => n }; }
  createBiquadFilter() { return { frequency: {}, Q: {}, connect: (n) => n }; }
  get destination() { return {}; }
}
class FakeAudio { setAttribute() {} play() { return Promise.resolve(); } pause() {} }
globalThis.window = { AudioContext: FakeContext };
globalThis.Audio = FakeAudio;

const { createAudio } = await import('../../js/audio.js');

async function started() {
  const audio = createAudio();
  FakeContext.tapping = true;
  audio.unlock();
  await audio.ready();
  FakeContext.tapping = false;
  return audio;
}

test('Web Audio counts as working only while the context runs', async () => {
  const audio = await started();
  assert.equal(audio.webAudio, true);
  FakeContext.last.set('interrupted');
  assert.equal(audio.webAudio, false, 'so the timer falls back to the HTML beeps');
});

test('an interruption drops the queued beeps and is reported', async () => {
  const audio = await started();
  const changes = [];
  audio.onChange((running) => changes.push(running));
  audio.schedule([{ type: 'pip', t: 5 }], 0);
  FakeContext.last.set('interrupted');
  assert.equal(FakeContext.last.stopped, 1, 'a late beep must not play when the context comes back');
  FakeContext.last.set('running');
  await new Promise((r) => { setTimeout(r, 100); });
  assert.deepEqual(changes, [false, true]);
});

test('ready() gives up when iOS never resumes the context', async () => {
  const audio = await started();
  FakeContext.last.set('interrupted');
  assert.equal(await audio.ready(), false);
});

test('after an app switch, a frozen context is restarted and works again', async () => {
  const audio = await started();
  Object.assign(FakeContext.last, { frozen: true, healsOnRestart: true, freeResume: true });
  audio.suspect();
  assert.equal(audio.webAudio, false, 'not trusted until its clock moves');
  assert.equal(await audio.recover(), true);
  assert.equal(audio.webAudio, true);
});

test('a context that says "running" with a frozen clock does not count as working', async () => {
  const audio = await started();
  Object.assign(FakeContext.last, { frozen: true, freeResume: true });
  audio.suspect();
  assert.equal(await audio.recover(), false);
  assert.equal(audio.webAudio, false, 'so the timer falls back to the HTML beeps');
});

test('the next tap replaces a context that could not be recovered', async () => {
  const audio = await started();
  const dead = FakeContext.last;
  Object.assign(dead, { frozen: true, freeResume: true });
  audio.suspect();
  await audio.recover();
  FakeContext.tapping = true;
  audio.unlock();
  assert.equal(await audio.ready(), true);
  FakeContext.tapping = false;
  assert.notEqual(FakeContext.last, dead);
  assert.equal(dead.state, 'closed');
  audio.schedule([{ type: 'pip', t: 5 }], 0);
  assert.equal(FakeContext.last.started, 1, 'beeps go to the new context');
});

test('a recovery does not report its own restart as an interruption', async () => {
  const audio = await started();
  const changes = [];
  audio.onChange((running) => changes.push(running));
  FakeContext.last.freeResume = true;
  audio.suspect();
  await audio.recover();
  assert.deepEqual(changes, []);
});
