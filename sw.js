const CACHE_NAME = 'feedlink-v1';
const BASE = new URL('./', self.location).pathname;
const STATIC_ASSETS = [
  BASE + 'index.html',
  BASE + 'manifest.json',
  BASE + 'js/api.js',
  BASE + 'js/shared.jsx',
  BASE + 'js/auth.jsx',
  BASE + 'js/donor.jsx',
  BASE + 'js/recipient.jsx',
  BASE + 'js/app.jsx'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.url.includes('/api/')) return; // never cache API
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      if (res.ok && e.request.method === 'GET') {
        caches.open(CACHE_NAME).then(c => c.put(e.request, res.clone()));
      }
      return res;
    }).catch(() => caches.match(BASE + 'index.html')))
  );
});
