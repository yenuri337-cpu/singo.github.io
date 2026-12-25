/* singo.kr /study/ 서비스 워커 — 공부계획(공부메이트 v1.3) 오프라인 캐시 (study-* 전용)
   · 루트 서비스 워커(singo-*)와 캐시 공간을 나눈다: activate 정리는 study-* 만 지운다.
   · 화면(HTML)은 네트워크 우선, 그 밖의 파일(아이콘·매니페스트)은 저장본 우선 + 뒤에서 갱신. */
var VERSION = 'study-v1.3.4';
var PRECACHE = [
  "/study/",
  "/study/index.html",
  "/study/manifest.json",
  "/study/icon-192.png",
  "/study/icon-512.png",
  "/study/icon-maskable-512.png",
  "/study/apple-touch-icon.png"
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
        if (k !== VERSION && k.indexOf('study-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/study/') !== 0) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('/study/'); });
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
