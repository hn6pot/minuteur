import test from 'node:test';
import assert from 'node:assert/strict';
import { stripGap, markState } from '../../js/strip.js';

test('marks get closer together as the series count grows', () => {
  assert.equal(stripGap(9), 5);
  assert.equal(stripGap(12), 5);
  assert.equal(stripGap(13), 3);
  assert.equal(stripGap(24), 3);
  assert.equal(stripGap(25), 2);
  assert.equal(stripGap(50), 2);
});

test('each mark is done, current or to come', () => {
  assert.equal(markState(0, 2), 'done');
  assert.equal(markState(2, 2), 'now');
  assert.equal(markState(3, 2), '');
});
