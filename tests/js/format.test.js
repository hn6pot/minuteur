import test from 'node:test';
import assert from 'node:assert/strict';
import { formatClock } from '../../js/format.js';

test('formats seconds as m:ss', () => {
  assert.equal(formatClock(70), '1:10');
  assert.equal(formatClock(630), '10:30');
  assert.equal(formatClock(5), '0:05');
});

test('rounds up partial seconds and never goes below zero', () => {
  assert.equal(formatClock(69.2), '1:10');
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(-3), '0:00');
});
