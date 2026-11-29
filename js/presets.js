// Saved sessions: a name plus an interval and a series count, kept on the device.
import { formatClock } from './format.js';
import { isValidSetting } from './settings.js';

const KEY = 'minuteur-presets';

export function presetLabel({ interval, reps }) {
  return `${reps} × ${formatClock(interval)}`;
}

export function presetName(preset) {
  return preset.name || presetLabel(preset);
}

export function createPresetStore(storage, makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)) {
  function list() {
    try {
      const all = JSON.parse(storage.getItem(KEY) || '[]');
      return Array.isArray(all) ? all.filter((p) => p && p.id && isValidSetting(p)) : [];
    } catch {
      return [];
    }
  }
  const write = (all) => storage.setItem(KEY, JSON.stringify(all));

  function add({ name, interval, reps }) {
    const preset = { id: makeId(), name: (name || '').trim(), interval, reps };
    write([...list(), preset]);
    return preset;
  }

  function rename(id, name) {
    write(list().map((p) => (p.id === id ? { ...p, name: (name || '').trim() } : p)));
  }

  function remove(id) {
    write(list().filter((p) => p.id !== id));
  }

  return { list, add, rename, remove };
}
