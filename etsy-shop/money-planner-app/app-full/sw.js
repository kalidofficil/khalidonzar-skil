/*
 * sw.js — offline support.
 * On the first visit it saves a copy of every app file on the phone.
 * After that the app opens from that copy, with or without internet.
 * build.js changes CACHE_NAME for every build, so phones pick up updates.
 * It never sends anything anywhere: it only answers the app's own file requests.
 */
var CACHE_NAME = 'qwm-money-planner-full-1.0.0-202612091809';
var FILES = [
  './',
  'index.html',
  'styles.css',
  'config.js',
  'core.js',
  'payoff-math.js',
  'icons.js',
  'charts.js',
  'example-data.js',
  'app.js',
  'manifest.json',
  'icons/app-icon-180.png',
  'icons/app-icon-192.png',
  'icons/app-icon-512.png',
  'icons/favicon-32.png',
  'icons/logo-mark-only.svg',
  'fonts/inter-latin-400-normal.woff2',
  'fonts/inter-latin-600-normal.woff2',
  'fonts/inter-latin-700-normal.woff2',
  'fonts/fraunces-latin-600-normal.woff2',
  'fonts/fraunces-latin-600-italic.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

// Remove copies from older versions.
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('qwm-money-planner-') === 0 && k !== CACHE_NAME;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Saved copy first; the network is only used for files not saved yet.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).catch(function () {
        // Offline and not saved: open the app page itself for page loads.
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    })
  );
});
