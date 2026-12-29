/* singo.kr /idiom/ 서비스 워커 — 고사성어 도감 오프라인 캐시 (idiom-* 전용)
   · 루트 서비스 워커(singo-*)와 캐시 공간을 나눈다: activate 정리는 idiom-* 만 지운다.
   · 화면(HTML)은 네트워크 우선, 그 밖의 파일(DB·폰트·CSS·JS)은 저장본 우선 + 뒤에서 갱신. */
var VERSION = 'idiom-v1.0.2';
var PRECACHE = [
  "/idiom/",
  "/idiom/idiom.css",
  "/idiom/idiom.js",
  "/idiom/idiom_trace.js",
  "/idiom/data/idiom_db.json",
  "/idiom/fonts/IdiomKai.woff2",
  "/idiom/fonts/TW-Kai-License.txt",
  "/idiom/manifest.json",
  "/idiom/icons/icon-192.png",
  "/idiom/icons/icon-512.png",
  "/idiom/icons/icon-maskable-512.png",
  "/idiom/icons/apple-touch-icon.png"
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
        if (k !== VERSION && k.indexOf('idiom-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/idiom/') !== 0) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('/idiom/'); });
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
