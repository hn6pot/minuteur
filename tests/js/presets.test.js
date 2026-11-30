import test from 'node:test';
import assert from 'node:assert/strict';
import { createPresetStore, presetLabel, presetName } from '../../js/presets.js';
import { fakeStorage } from './fake-storage.js';

const store = (s = fakeStorage()) => {
  let n = 0;
  return createPresetStore(s, () => `id${++n}`);
};

test('adds, renames and deletes saved sessions', () => {
  const st = store();
  st.add({ name: ' Gainage ', interval: 45, reps: 20 });
  st.add({ name: '', interval: 70, reps: 9 });
  assert.deepEqual(st.list().map((p) => p.name), ['Gainage', '']);
  st.rename('id2', 'Corde');
  assert.equal(st.list()[1].name, 'Corde');
  st.remove('id1');
  assert.deepEqual(st.list().map((p) => p.id), ['id2']);
});

test('an unnamed session is called by its setting', () => {
  assert.equal(presetLabel({ interval: 70, reps: 9 }), '9 × 1:10');
  assert.equal(presetName({ name: '', interval: 45, reps: 20 }), '20 × 0:45');
  assert.equal(presetName({ name: 'Sprint', interval: 20, reps: 30 }), 'Sprint');
});

test('ignores broken or invalid stored data', () => {
  assert.deepEqual(store(fakeStorage({ 'minuteur-presets': 'nope' })).list(), []);
  const bad = JSON.stringify([{ id: 'a', interval: 3, reps: 9 }, { id: 'b', interval: 60, reps: 9, name: 'ok' }]);
  assert.deepEqual(store(fakeStorage({ 'minuteur-presets': bad })).list().map((p) => p.id), ['b']);
});
