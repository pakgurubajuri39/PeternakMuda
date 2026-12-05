// Peternak Muda Simulator - service worker: seluruh game disimpan di perangkat sehingga bisa dimainkan tanpa internet.
// @copyright Pak GuruAI Studio
const VERSION = 'pms-1.2.0';
const FILES = ['./', 'index.html', 'index.js', 'index.pck', 'index.wasm.gz', 'index.audio.worklet.js',
  'index.png', 'index.icon.png', 'index.apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    // satu per satu supaya file opsional yang tidak ada tidak menggagalkan semuanya
    return Promise.all(FILES.map(function (f) {
      return fetch(f, { cache: 'reload' }).then(function (r) { if (r.ok) return c.put(f, r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) {
        if (r && r.ok && r.status === 200) c.put(req, r.clone());
        return r;
      }).catch(function () {
        if (req.mode === 'navigate') return c.match('index.html');
        return new Response('Offline', { status: 503 });
      });
    });
  }));
});
