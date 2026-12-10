const CACHE_NAME = 'salsacruda-v10';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './data/blocks.js',
  './data/figures.js',
  './js/audio.js',
  './js/storage.js',
  './js/footwork.js',
  './js/practice.js',
  './js/music.js',
  './js/app.js',
  './assets/bmc-button.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first strategy: always get latest version when online, fall back to cache offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Only the app's own files are cached; YouTube and other outside requests go straight to the network.
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
