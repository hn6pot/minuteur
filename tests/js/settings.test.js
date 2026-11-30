import test from 'node:test';
import assert from 'node:assert/strict';
import { stepInterval, stepReps, loadSettings, saveSettings, DEFAULTS } from '../../js/settings.js';
import { fakeStorage } from './fake-storage.js';

test('steps stay within limits', () => {
  assert.equal(stepInterval(70, 5), 75);
  assert.equal(stepInterval(10, -5), 10);
  assert.equal(stepInterval(300, 5), 300);
  assert.equal(stepReps(1, -1), 1);
  assert.equal(stepReps(50, 1), 50);
});

test('remembers the last settings', () => {
  const s = fakeStorage();
  saveSettings(s, { interval: 45, reps: 20 });
  assert.deepEqual(loadSettings(s), { interval: 45, reps: 20 });
});

test('falls back to defaults on missing or broken data', () => {
  assert.deepEqual(loadSettings(fakeStorage()), DEFAULTS);
  assert.deepEqual(loadSettings(fakeStorage({ 'minuteur-reps': '{oops' })), DEFAULTS);
  assert.deepEqual(loadSettings(fakeStorage({ 'minuteur-reps': '{"interval":5,"reps":9}' })), DEFAULTS);
});
