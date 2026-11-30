// The side drawer of saved sessions: load, save the current settings, rename, delete.
import { presetLabel, presetName } from './presets.js';

export function createDrawer({ doc, t, store, current, canLoad, onLoad }) {
  const $ = (id) => doc.getElementById(id);
  const drawer = $('drawer');
  const list = $('preset-list');
  let editing = null;

  const el = (tag, props = {}, children = []) => {
    const node = Object.assign(doc.createElement(tag), props);
    node.append(...children);
    return node;
  };

  function nameForm({ value, placeholder, onSave, onCancel, onDelete }) {
    const input = el('input', { type: 'text', value, placeholder, maxLength: 40, className: 'name-input', autocomplete: 'off' });
    input.setAttribute('aria-label', t.namePlaceholder);
    const actions = el('div', { className: 'form-actions' }, [
      el('button', { type: 'submit', className: 'pill solid', textContent: t.save }),
      el('button', { type: 'button', className: 'pill', textContent: t.cancel, onclick: onCancel }),
    ]);
    if (onDelete) actions.append(el('button', { type: 'button', className: 'pill danger', textContent: t.remove, onclick: onDelete }));
    const form = el('form', { className: 'name-form' }, [input, actions]);
    form.addEventListener('submit', (e) => { e.preventDefault(); onSave(input.value); });
    setTimeout(() => input.focus(), 0);
    return form;
  }

  function item(preset) {
    if (editing === preset.id) {
      return el('li', { className: 'preset editing' }, [nameForm({
        value: preset.name,
        placeholder: presetLabel(preset),
        onSave: (name) => { store.rename(preset.id, name); editing = null; render(); },
        onCancel: () => { editing = null; render(); },
        onDelete: () => { store.remove(preset.id); editing = null; render(); },
      })]);
    }
    const now = current();
    const on = now.interval === preset.interval && now.reps === preset.reps;
    const load = el('button', { type: 'button', className: 'preset-load' }, [
      el('strong', { textContent: presetName(preset) }),
      el('small', { textContent: presetLabel(preset) }),
    ]);
    load.addEventListener('click', () => {
      if (!canLoad()) { $('drawer-hint').hidden = false; return; }
      onLoad(preset);
      close();
    });
    const edit = el('button', { type: 'button', className: 'preset-edit', textContent: '✎' });
    edit.setAttribute('aria-label', `${t.edit} ${presetName(preset)}`);
    edit.addEventListener('click', () => { editing = preset.id; render(); });
    return el('li', { className: `preset${on ? ' on' : ''}` }, [load, edit]);
  }

  function render() {
    const presets = store.list();
    list.replaceChildren(...presets.map(item));
    $('preset-empty').hidden = presets.length > 0;
    const slot = $('save-slot');
    if (editing === 'new') {
      slot.replaceChildren(nameForm({
        value: '',
        placeholder: presetLabel(current()),
        onSave: (name) => { store.add({ name, ...current() }); editing = null; render(); },
        onCancel: () => { editing = null; render(); },
      }));
    } else {
      slot.replaceChildren(el('button', {
        type: 'button', className: 'save-current', textContent: t.saveCurrent,
        onclick: () => { editing = 'new'; render(); },
      }));
    }
  }

  function open() {
    editing = null;
    $('drawer-hint').hidden = true;
    render();
    drawer.hidden = false;
    $('menu').setAttribute('aria-expanded', 'true');
    $('drawer-close').focus();
  }

  function close() {
    drawer.hidden = true;
    $('menu').setAttribute('aria-expanded', 'false');
    $('menu').focus();
  }

  $('menu').addEventListener('click', open);
  $('drawer-close').addEventListener('click', close);
  $('drawer-shade').addEventListener('click', close);
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) close(); });

  return { open, close };
}
