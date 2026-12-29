/* singo.kr /idiom/ 서비스 워커 — 고사성어 도감 오프라인 캐시 (idiom-* 전용)
   · 루트 서비스 워커(singo-*)와 캐시 공간을 나눈다: activate 정리는 idiom-* 만 지운다.
   · 화면(HTML)·JS·CSS·폰트·데이터 모두 네트워크 우선(cache:'no-cache') → 새 배포를 바로 받고,
     끊기면 저장본을 보여줍니다. (저장본 우선은 새 HTML + 옛 JS가 섞여 옛 따라쓰기 모달이 남던 원인)
   · install 미리 저장은 cache:'reload'로 브라우저 HTTP 캐시를 건너뛴다. */
var VERSION = 'idiom-v1.0.3';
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

  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('/idiom/') : undefined);
      });
    })
  );
});
