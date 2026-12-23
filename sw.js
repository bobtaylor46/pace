/* PACE // offline: every PACE page and file you open is kept on the phone, so the app works without a connection.
   Pages are fetched fresh when online (falling back to the copy); other files come from the copy at once and are
   refreshed in the background. Files from other sites (CodePace's Python runtime) are left to the browser. */
var CACHE = 'pace-v1';
var CORE = ['./', './index.html', './manifest.webmanifest', './shared/icons/icon-192.png', './shared/icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  var keep = function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  };
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(keep).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
    }));
    return;
  }
  // On this computer the files are right here, so always use the current ones; the copy is only for when the server is off.
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) {
    e.respondWith(fetch(req).then(keep).catch(function () { return caches.match(req).then(function (hit) { return hit || Response.error(); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(keep).catch(function () { return hit; });
    return hit || net;
  }));
});
