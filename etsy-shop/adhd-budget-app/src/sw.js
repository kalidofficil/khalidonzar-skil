// Service worker: keeps the app working offline. build.js stamps VERSION and the file list.
const VERSION = 'dev';
const FILES = ['./', './index.html'];
const CACHE = 'qwm-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('qwm-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Cache first, then network; same-origin GET only. The app never calls other sites.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
