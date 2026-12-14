import test from 'node:test';
import assert from 'node:assert/strict';

// A fake AudioContext that iOS can interrupt (lock screen, call, Siri, AirPods),
// and whose resume() never settles unless the user is tapping.
class FakeContext {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.stopped = 0; FakeContext.last = this; }
  set(state) { this.state = state; if (this.onstatechange) this.onstatechange(); }
  resume() { if (FakeContext.tapping) { this.set('running'); return Promise.resolve(); } return new Promise(() => {}); }
  createBufferSource() { return { connect() {}, start() {} }; }
  createBuffer() { return {}; }
  createOscillator() { return { frequency: {}, connect: (n) => n, start() {}, stop: (at) => { if (at === 0) this.stopped++; } }; }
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
  assert.deepEqual(changes, [false, true]);
});

test('ready() gives up when iOS never resumes the context', async () => {
  const audio = await started();
  FakeContext.last.set('interrupted');
  assert.equal(await audio.ready(), false);
});
