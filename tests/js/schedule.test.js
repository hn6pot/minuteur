import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEvents, firstEventIndex, positionAt } from '../../js/schedule.js';

test('five pips before each series start and before the end', () => {
  const events = buildEvents(70, 2);
  assert.equal(events.length, 18);
  assert.deepEqual(events.slice(0, 6).map((e) => [e.t, e.type]), [
    [-5, 'pip'], [-4, 'pip'], [-3, 'pip'], [-2, 'pip'], [-1, 'pip'], [0, 'signal'],
  ]);
  assert.deepEqual(events.at(-1), { t: 140, type: 'finale' });
  assert.equal(events.filter((e) => e.type === 'signal').length, 2);
});

test('events come out in time order', () => {
  const ts = buildEvents(10, 5).map((e) => e.t);
  assert.deepEqual(ts, [...ts].sort((a, b) => a - b));
});

test('finds the next event from a moment', () => {
  const events = buildEvents(70, 2);
  assert.equal(firstEventIndex(events, -10), 0);
  assert.equal(events[firstEventIndex(events, 66)].t, 66);
  assert.equal(firstEventIndex(events, 500), events.length);
});

test('locates a moment in its series', () => {
  assert.deepEqual(positionAt(75, 70, 9), { series: 1, start: 70, end: 140, total: 630, isLast: false });
  const last = positionAt(629.9, 70, 9);
  assert.equal(last.series, 8);
  assert.equal(last.isLast, true);
  assert.equal(positionAt(630, 70, 9).series, 8);
});
