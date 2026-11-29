// Interface text: English by default, French when the device is set to French.
export const STRINGS = {
  en: {
    title: 'Interval timer',
    remaining: 'Left',
    series: 'Series',
    perSeries: 'per series',
    startsIn: 'Starting in…',
    paused: 'Paused',
    untilBeep: 'until the next beep',
    untilEnd: 'until the end',
    done: 'Done, well played',
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Start again',
    reset: 'Reset',
    interval: 'Interval',
    reps: 'Series',
    intervalDown: 'Shorter interval',
    intervalUp: 'Longer interval',
    repsDown: 'One series fewer',
    repsUp: 'One series more',
    soundBack: 'Tap the screen to turn the sound back on',
    openSessions: 'Saved sessions',
    sessions: 'My sessions',
    close: 'Close',
    saveCurrent: '+ Save current settings',
    namePlaceholder: 'Name (optional)',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    remove: 'Delete',
    empty: 'No saved session yet. Set the interval and series, then save them here.',
    stopFirst: 'Stop the timer to load another session.',
  },
  fr: {
    title: 'Minuteur',
    remaining: 'Reste',
    series: 'Série',
    perSeries: 'par série',
    startsIn: 'Départ dans…',
    paused: 'En pause',
    untilBeep: 'avant le prochain bip',
    untilEnd: 'avant la fin',
    done: 'Terminé, bien joué',
    start: 'Démarrer',
    pause: 'Pause',
    resume: 'Reprendre',
    restart: 'Recommencer',
    reset: 'Réinitialiser',
    interval: 'Intervalle',
    reps: 'Séries',
    intervalDown: 'Réduire l’intervalle',
    intervalUp: 'Allonger l’intervalle',
    repsDown: 'Une série de moins',
    repsUp: 'Une série de plus',
    soundBack: 'Touche l’écran pour réactiver le son',
    openSessions: 'Séances enregistrées',
    sessions: 'Mes séances',
    close: 'Fermer',
    saveCurrent: '+ Enregistrer les réglages actuels',
    namePlaceholder: 'Nom (facultatif)',
    save: 'Enregistrer',
    cancel: 'Annuler',
    edit: 'Modifier',
    remove: 'Supprimer',
    empty: 'Aucune séance enregistrée. Règle l’intervalle et les séries, puis enregistre-les ici.',
    stopFirst: 'Arrête le minuteur pour charger une autre séance.',
  },
};

export function pickLanguage(languages) {
  const first = (languages || []).find(Boolean) || '';
  return first.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

// Fills every [data-i18n], [data-i18n-label] and [data-i18n-placeholder] in the page.
export function applyStrings(doc, lang) {
  const t = STRINGS[lang];
  doc.documentElement.lang = lang;
  doc.title = t.title;
  doc.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t[el.dataset.i18n]; });
  doc.querySelectorAll('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t[el.dataset.i18nLabel]); });
  doc.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t[el.dataset.i18nPlaceholder]; });
  return t;
}
