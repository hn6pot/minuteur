// Offline support: serves the saved copy at once, then refreshes it in the background.
const CACHE = 'minuteur-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/tokens.css',
  'css/timer.css',
  'css/settings.css',
  'css/drawer.css',
  'js/main.js',
  'js/i18n.js',
  'js/storage.js',
  'js/settings.js',
  'js/presets.js',
  'js/session.js',
  'js/schedule.js',
  'js/format.js',
  'js/strip.js',
  'js/audio.js',
  'js/wake.js',
  'js/view.js',
  'js/drawer.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(event.request, { ignoreSearch: true });
    const fresh = fetch(event.request)
      .then((response) => {
        if (response.ok || response.type === 'opaque') cache.put(event.request, response.clone());
        return response;
      })
      .catch(() => saved);
    if (saved) {
      event.waitUntil(fresh);
      return saved;
    }
    return fresh;
  }));
});
