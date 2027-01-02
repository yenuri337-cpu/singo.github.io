/* singo.kr 서비스 워커 — 오프라인에서도 기본 화면이 열리게 하는 가벼운 캐시
   · 화면(HTML)은 네트워크 우선 → 새 내용을 바로 받고, 끊기면 저장본을 보여줍니다.
   · CSS·JS·이미지는 저장본 우선 → 두 번째 방문부터 빠릅니다.
   · /chinese/ 는 자체 서비스 워커(/chinese/sw.js, 캐시 chinesewords-*), /idiom/ 은
     /idiom/sw.js(캐시 idiom-*), /car/ 는 /car/sw.js(캐시 car-*), /study/ 는 /study/sw.js(캐시 study-v1.3.4),
     /arduino/ 는 /arduino/sw.js(캐시 arduino-v1.4.2), /family/ 는 /family/sw.js(캐시 family-v1.2.0),
     /japanese/ 는 /japanese/sw.js(캐시 japanesewords-v1.1.2), /english/ 는 /english/sw.js(캐시 englishwords-v1.0.0), /history/ 는 /history/sw.js(캐시 koreahistory-v1.3.0), /satellite/ 는 /satellite/sw.js(캐시 skytracker-v1.0.1)가
     따로 관리한다. 이 워커는 여섯 경로의 요청을 건드리지 않고, 정리할 때도 singo-* 캐시만 지운다. */
var VERSION = 'singo-v4.00';
var PRECACHE = [
  '/',
  '/info/',
  '/fortune/',
  '/life/',
  '/handwriting/',
  '/handwriting/font/',
  '/handwriting/font/app.js',
  '/handwriting/font/template_meta.js',
  '/handwriting/font/template_a4.pdf',
  '/handwriting/font/template_a4.svg',
  '/handwriting/font/engine/vector_trace.js',
  '/handwriting/font/engine/ttf_builder.js',
  '/handwriting/font/engine/font_engine.js',
  '/handwriting/font/engine/photo_import.js',
  '/handwriting/font/engine/stroke_tools.js',
  '/pen-ink/',
  '/pen-ink/data/pen_ink_catalog.json',
  '/pen-ink/fonts/SingoPenScript.woff2',
  '/terms/',
  '/privacy/',
  '/data.json',
  '/manifest.json',
  '/assets/singo-common.css',
  '/assets/singo-common.js',
  '/assets/chatbot-widget.js',
  '/assets/chatbot-widget.css',
  '/assets/chatbot-avatar.png',
  '/assets/og-image.png',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // 하나가 실패해도 설치는 계속한다.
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
        // 같은 출처의 다른 서비스 워커(/chinese/ 의 chinesewords-*, /idiom/ 의 idiom-* 캐시)는 지우지 않는다
        if (k !== VERSION && k.indexOf('singo-') === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 폰트·아이콘 CDN은 그대로 둔다
  if (url.pathname.indexOf('/chinese/') === 0) return; // /chinese/ 는 전용 서비스 워커가 관리한다
  if (url.pathname.indexOf('/idiom/') === 0) return;   // /idiom/ 도 전용 서비스 워커(idiom-*)가 관리한다
  if (url.pathname.indexOf('/car/') === 0) return;     // /car/ 도 전용 서비스 워커(car-*)가 관리한다
  if (url.pathname.indexOf('/study/') === 0) return;   // /study/ 도 전용 서비스 워커(study-v1.3.4)가 관리한다
  if (url.pathname.indexOf('/arduino/') === 0) return; // /arduino/ 도 전용 서비스 워커(arduino-v1.4.2)가 관리한다
  if (url.pathname.indexOf('/family/') === 0) return;  // /family/ 도 전용 서비스 워커(family-v1.2.0)가 관리한다
  if (url.pathname.indexOf('/japanese/') === 0) return; // /japanese/ 도 전용 서비스 워커(japanesewords-v1.1.2)가 관리한다
  if (url.pathname.indexOf('/english/') === 0) return;  // /english/ 도 전용 서비스 워커(englishwords-v1.0.0)가 관리한다
  if (url.pathname.indexOf('/history/') === 0) return;  // /history/ 도 전용 서비스 워커(koreahistory-v1.3.0)가 관리한다
  if (url.pathname.indexOf('/satellite/') === 0) return; // /satellite/ 도 전용 서비스 워커(skytracker-v1.0.1)가 관리한다

  // 화면 이동: 네트워크 우선, 실패하면 캐시 → 오프라인 안내
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('/') || new Response(
            '<!DOCTYPE html><meta charset="utf-8"><title>오프라인</title>' +
            '<div style="font-family:sans-serif;padding:40px 20px;text-align:center;color:#1B4D3E">' +
            '<h1 style="font-size:18px">인터넷 연결을 확인해 주세요</h1>' +
            '<p style="font-size:13px;color:#5A6B64">한 번 열어 둔 페이지는 연결 없이도 볼 수 있습니다.</p></div>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        });
      })
    );
    return;
  }

  // 그 밖의 파일: 저장본 우선 + 뒤에서 갱신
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
