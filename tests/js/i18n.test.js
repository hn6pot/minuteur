import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, pickLanguage } from '../../js/i18n.js';

test('French devices get French, everything else English', () => {
  assert.equal(pickLanguage(['fr-FR', 'en']), 'fr');
  assert.equal(pickLanguage(['fr']), 'fr');
  assert.equal(pickLanguage(['en-US', 'fr']), 'en');
  assert.equal(pickLanguage([]), 'en');
  assert.equal(pickLanguage(undefined), 'en');
});

test('both languages have the same texts', () => {
  assert.deepEqual(Object.keys(STRINGS.fr).sort(), Object.keys(STRINGS.en).sort());
});
