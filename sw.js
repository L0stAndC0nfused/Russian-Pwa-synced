/* Russian for Jenny — service worker. Bump VERSION on every release. */
const VERSION = 'ru-v6.0.1';
const SHELL = [
  './', './index.html', './app.css?v=6.0.1', './app.js?v=6.0.1', './player.js?v=6.0.1', './curriculum.js?v=6.0.1',
  './vendor/firebase-app-compat.js', './vendor/firebase-database-compat.js', './vendor/ts-fsrs.umd.js',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;               // Firebase etc. go straight to the network
  if (url.pathname.includes('/__')) return;                 // test hooks are never cached
  if (req.mode === 'navigate') {                             // pages: network first, cached copy when offline
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return r;
  })));
});
