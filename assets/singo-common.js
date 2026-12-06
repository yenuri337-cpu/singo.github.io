/* ─────────────────────────────────────────────────────────────
   singo.kr 공통 스크립트 — 큰 글씨 모드 · 홈 화면 추가(PWA) · 긴급 연결
   서버 없이 브라우저에서만 동작합니다.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var LS_BIG = 'singo.bigtext.v1';
  var root = document.documentElement;

  /* ── 작은 토스트 ── */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    // 페이지에 자체 토스트(#toast)가 있으면 그걸 함께 쓴다 — 두 개가 겹치지 않게
    var host = document.getElementById('toast');
    if (host && host.classList && host.classList.contains('toast')) {
      host.textContent = msg;
      host.hidden = false;
      host.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        host.classList.remove('show');
        setTimeout(function () { host.hidden = true; }, 220);
      }, 2400);
      return;
    }
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'site-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  window.SingoToast = window.SingoToast || toast;

  /* ── 큰 글씨 모드 ── */
  function bigOn() {
    try { return window.localStorage.getItem(LS_BIG) === '1'; } catch (e) { return false; }
  }
  function applyBig(on) {
    root.classList.toggle('bigtext', on);
    Array.prototype.forEach.call(document.querySelectorAll('[data-action="bigtext"]'), function (b) {
      b.setAttribute('aria-pressed', String(on));
      var lbl = b.querySelector('[data-big-label]');
      if (lbl) lbl.textContent = on ? '큰 글씨 켜짐' : '큰 글씨';
      b.setAttribute('aria-label', on ? '큰 글씨 모드 끄기' : '큰 글씨 모드 켜기');
    });
  }
  function toggleBig() {
    var on = !root.classList.contains('bigtext');
    try { window.localStorage.setItem(LS_BIG, on ? '1' : '0'); } catch (e) {}
    applyBig(on);
    toast(on ? '글씨를 크게 했습니다. 다시 누르면 원래대로 돌아갑니다.' : '글씨를 원래 크기로 되돌렸습니다.');
  }

  /* ── 홈 화면에 추가 (PWA) ── */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    toast('홈 화면에 추가했습니다.');
  });

  function buildInstallModal() {
    var m = document.createElement('div');
    m.className = 'inst-modal';
    m.id = 'installModal';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'installTitle');
    m.innerHTML =
      '<div class="inst-card">' +
        '<h2 id="installTitle">📱 홈 화면에 앱처럼 추가</h2>' +
        '<p class="sub">주소를 매번 찾지 않아도 되고, 인터넷이 잠깐 끊겨도 안내 화면이 열립니다. 설치비 없이 1분이면 됩니다.</p>' +
        '<div class="os-title">안드로이드 · 크롬</div>' +
        '<ol>' +
          '<li>오른쪽 위 <b>⋮</b> 메뉴를 누릅니다.</li>' +
          '<li><b>홈 화면에 추가</b> (또는 <b>앱 설치</b>)를 고릅니다.</li>' +
          '<li><b>추가</b>를 누르면 홈 화면에 아이콘이 생깁니다.</li>' +
        '</ol>' +
        '<div class="os-title">아이폰 · 사파리</div>' +
        '<ol>' +
          '<li>아래쪽 <b>공유</b> 버튼(네모에 화살표)을 누릅니다.</li>' +
          '<li>목록을 내려 <b>홈 화면에 추가</b>를 고릅니다.</li>' +
          '<li>오른쪽 위 <b>추가</b>를 누릅니다.</li>' +
        '</ol>' +
        '<div class="inst-actions">' +
          '<button type="button" class="primary" id="installNow" hidden>지금 설치</button>' +
          '<button type="button" data-install-close>닫기</button>' +
        '</div>' +
        '<p class="inst-note">앱처럼 보이지만 별도 앱스토어 설치가 아닙니다. 저장되는 것은 글씨 크기·즐겨찾기 같은 화면 설정뿐이고, 어떤 정보도 서버로 보내지 않습니다.</p>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('[data-install-close]')) closeInstall();
    });
    var now = m.querySelector('#installNow');
    now.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; closeInstall(); });
    });
    return m;
  }
  function openInstall() {
    var m = document.getElementById('installModal') || buildInstallModal();
    var now = m.querySelector('#installNow');
    if (now) now.hidden = !deferredPrompt;
    m.hidden = false;
    document.body.classList.add('modal-open');
  }
  function closeInstall() {
    var m = document.getElementById('installModal');
    if (m) m.hidden = true;
    if (!document.querySelector('.modal:not([hidden]), .inst-modal:not([hidden])')) {
      document.body.classList.remove('modal-open');
    }
  }

  /* ── 긴급 연결 펼치기 ── */
  function toggleSos(btn) {
    var panel = document.getElementById('sosPanel');
    if (!panel) return;
    var open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }

  /* ── 이벤트 ── */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) {
      if (e.target.classList && e.target.classList.contains('inst-modal')) closeInstall();
      return;
    }
    var action = el.getAttribute('data-action');
    if (action === 'bigtext') { toggleBig(); }
    else if (action === 'install') { openInstall(); }
    else if (action === 'sos') { toggleSos(el); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('installModal');
      if (m && !m.hidden) closeInstall();
    }
  });

  /* ── 시작 ── */
  if (bigOn()) applyBig(true);
  else applyBig(false);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () { /* 오프라인 캐시는 없어도 사이트는 그대로 동작 */ });
    });
  }
})();
