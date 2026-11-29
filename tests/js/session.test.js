import test from 'node:test';
import assert from 'node:assert/strict';
import { saveSession, readSession, resolveSession } from '../../js/session.js';
import { fakeStorage } from './fake-storage.js';

test('saves, reads and clears a session', () => {
  const s = fakeStorage();
  saveSession(s, { state: 'paused', interval: 70, reps: 9, elapsedBase: 12 });
  assert.equal(readSession(s).elapsedBase, 12);
  saveSession(s, null);
  assert.equal(readSession(s), null);
});

test('a paused session comes back where it stopped', () => {
  const r = resolveSession({ state: 'paused', interval: 70, reps: 9, elapsedBase: 100 }, 9999);
  assert.deepEqual(r, { state: 'paused', interval: 70, reps: 9, elapsedBase: 100, elapsed: 100 });
});

test('a running session keeps counting while the page is closed', () => {
  const r = resolveSession({ state: 'running', interval: 70, reps: 9, anchorWall: 1000, anchorElapsed: 10 }, 1100);
  assert.equal(r.state, 'running');
  assert.equal(r.elapsed, 110);
  assert.equal(r.resumeAt, 1000);
});

test('a running session past its end is done', () => {
  const r = resolveSession({ state: 'running', interval: 10, reps: 2, anchorWall: 0, anchorElapsed: 0 }, 50);
  assert.equal(r.state, 'done');
  assert.equal(r.elapsedBase, 20);
});

test('rejects nothing or nonsense', () => {
  assert.equal(resolveSession(null, 0), null);
  assert.equal(resolveSession({ state: 'running', interval: 70, reps: 9 }, 0), null);
});
