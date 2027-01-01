/* 우주 관측 v1.0.1 서비스워커 — /satellite/ 전용 오프라인 캐시 (skytracker-* 전용)
   · 화면(HTML)은 네트워크 우선(cache:'no-cache') → 새 배포를 바로 받고, 끊기면 저장본을 보여줍니다.
   · install 미리 저장은 cache:'reload'로 브라우저 HTTP 캐시를 건너뜁니다.
   · 같은 출처의 다른 캐시(singo-* 등)는 건드리지 않습니다. */
var VERSION = 'skytracker-v1.0.1';
var PRECACHE = ['./', './index.html', './manifest.webmanifest', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== VERSION && k.indexOf('skytracker-') === 0) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/satellite/') !== 0 && url.pathname !== '/satellite') return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined); });
    })
  );
});
