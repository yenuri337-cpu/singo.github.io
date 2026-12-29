/* singo.kr /arduino/ 서비스 워커 — 아두이노 개발 도구 v1.4.2 오프라인 캐시 (arduino-* 전용)
   · 루트 서비스 워커(singo-*)와 캐시 공간을 나눈다: activate 정리는 arduino-* 만 지운다.
   · 화면(HTML)은 네트워크 우선, 그 밖의 파일(아이콘·매니페스트)은 저장본 우선 + 뒤에서 갱신. */
var VERSION = 'arduino-v1.4.2';
var PRECACHE = [
  "/arduino/",
  "/arduino/index.html",
  "/arduino/manifest.webmanifest",
  "/arduino/icon-192.png",
  "/arduino/icon-512.png",
  "/arduino/icon-maskable-512.png",
  "/arduino/apple-touch-icon.png"
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== VERSION && k.indexOf('arduino-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/arduino/') !== 0) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('/arduino/'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
