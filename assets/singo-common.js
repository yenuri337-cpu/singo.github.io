/* ─────────────────────────────────────────────────────────────
   singo.kr 공통 스크립트
   큰 글씨 모드 · 다크 모드 · 홈 화면 추가(PWA) · 긴급 연결
   QR 공유 · 오류 제보 · 통합 검색
   서버 없이 브라우저에서만 동작합니다.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var LS_BIG = 'singo.bigtext.v1';
  var LS_THEME = 'singo.theme.v1';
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

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.left = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  window.SingoCopy = copyText;

  /* ═══ 팝업 히스토리 연동 (v3.56) — 뒤로가기로 팝업만 닫기 ═══
     - 팝업을 열 때 현재 주소 그대로 history 항목 하나를 쌓는다(pushState).
     - 뒤로가기(popstate)가 오면 페이지를 벗어나지 않고 가장 위에 열린 팝업만 닫는다.
     - × · 배경 클릭 · ESC 등으로 직접 닫으면 history.state 가 우리 팝업 항목일 때
       history.back() 으로 그 항목을 치운다. 같은 틱에 다른 팝업이 이어서 열리면
       예약을 취소하고 그 항목을 새 팝업이 그대로 이어받아 쓴다.
     - 팝업이 닫힌 상태에서 뒤로가기를 누르면 원래 하던 페이지 이동이 그대로 일어난다. */
  var MH_KEY = '__singoModal';
  var mhStack = [];
  var mhSeq = 0;
  var mhExpectBack = 0;
  var mhCleanup = null;

  function mhState() {
    try { return history.state && typeof history.state === 'object' ? history.state : null; } catch (e) { return null; }
  }
  function mhCopy(st) {
    var out = {}, k;
    if (st) for (k in st) { if (Object.prototype.hasOwnProperty.call(st, k)) out[k] = st[k]; }
    return out;
  }
  function mhFind(el) {
    for (var i = mhStack.length - 1; i >= 0; i--) { if (mhStack[i].el === el) return i; }
    return -1;
  }
  function mhOpen(el, closeFn) {
    if (!el) return;
    var i = mhFind(el);
    if (i > -1) {
      if (closeFn) mhStack[i].close = closeFn;
      return;
    }
    var token = ++mhSeq;
    mhStack.push({ token: token, el: el, close: closeFn || function () { el.hidden = true; } });
    try {
      if (mhCleanup) {
        clearTimeout(mhCleanup);
        mhCleanup = null;
        var cur = mhState();
        if (cur && cur[MH_KEY]) {
          var adopt = mhCopy(cur); adopt[MH_KEY] = token;
          history.replaceState(adopt, '', location.href);
          return;
        }
      }
      var next = mhCopy(mhState()); next[MH_KEY] = token;
      history.pushState(next, '', location.href);
    } catch (e) {}
  }
  function mhClose(el, skipHistory) {
    var i = mhFind(el);
    if (i < 0) return;
    var entry = mhStack.splice(i, 1)[0];
    if (skipHistory) return;
    var st = mhState();
    if (!st || st[MH_KEY] !== entry.token) return; // popstate로 이미 정리됐거나 다른 항목이 위에 있음
    if (mhCleanup) { clearTimeout(mhCleanup); mhCleanup = null; }
    var token = entry.token;
    mhCleanup = setTimeout(function () {
      mhCleanup = null;
      var now = mhState();
      if (now && now[MH_KEY] === token) {
        mhExpectBack++;
        try { history.back(); } catch (e) { mhExpectBack = Math.max(0, mhExpectBack - 1); }
      }
    }, 0);
  }
  window.addEventListener('popstate', function () {
    if (mhExpectBack > 0) { mhExpectBack--; return; }
    if (!mhStack.length) return; // 열린 팝업이 없으면 원래 하던 페이지 이동
    var top = mhStack.pop();
    try { top.close(); } catch (e) {}
  });
  window.SingoModalHistory = { open: mhOpen, close: mhClose, count: function () { return mhStack.length; } };

  /* ── 큰 글씨 모드 ── */
  function bigOn() {
    try { return window.localStorage.getItem(LS_BIG) === '1'; } catch (e) { return false; }
  }
  function applyBig(on) {
    root.classList.toggle('bigtext', on);
    Array.prototype.forEach.call(document.querySelectorAll('[data-action="bigtext"]'), function (b) {
      b.setAttribute('aria-pressed', String(on));
      var ga = b.querySelector('.ga');
      if (ga) ga.textContent = on ? '가-' : '가+';
      var lbl = b.querySelector('[data-big-label]');
      if (lbl) lbl.textContent = on ? '기본 글씨' : '큰 글씨';
      b.setAttribute('aria-label', on ? '기본 글씨 크기' : '큰 글씨');
      if (b._bigTitle === undefined) b._bigTitle = b.getAttribute('title') || '';
      b.setAttribute('title', on ? '기본 글씨 크기로 되돌리기' : b._bigTitle);
    });
  }
  function toggleBig() {
    var on = !root.classList.contains('bigtext');
    try { window.localStorage.setItem(LS_BIG, on ? '1' : '0'); } catch (e) {}
    applyBig(on);
    toast(on ? '글씨를 크게 했습니다. 다시 누르면 원래대로 돌아갑니다.' : '글씨를 원래 크기로 되돌렸습니다.');
  }

  /* ── 다크 모드 ── */
  function themeSaved() {
    try { return window.localStorage.getItem(LS_THEME); } catch (e) { return null; }
  }
  function applyTheme(dark) {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0E2A21' : '#1B4D3E');
    Array.prototype.forEach.call(document.querySelectorAll('[data-action="theme"]'), function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', dark ? '밝은 화면으로 바꾸기' : '다크 모드 켜기');
      b.setAttribute('title', dark ? '밝은 화면' : '다크 모드 (눈이 편한 화면)');
      var i = b.querySelector('i');
      if (i) i.className = 'ti ' + (dark ? 'ti-sun' : 'ti-moon');
      var lbl = b.querySelector('.ub-txt');
      if (lbl) lbl.textContent = dark ? '밝게' : '다크';
    });
  }
  function toggleTheme() {
    var dark = root.getAttribute('data-theme') !== 'dark';
    try { window.localStorage.setItem(LS_THEME, dark ? 'dark' : 'light'); } catch (e) {}
    applyTheme(dark);
    toast(dark ? '다크 모드로 바꿨습니다. 위쪽 달 아이콘을 다시 누르면 밝아집니다.' : '밝은 화면으로 바꿨습니다.');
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
        '<div class="inst-body">' +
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
        '</div>' +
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
    if (window.SingoModalHistory) window.SingoModalHistory.open(m, function () { closeInstall(); });
  }
  function closeInstall() {
    var m = document.getElementById('installModal');
    if (m) m.hidden = true;
    if (!document.querySelector('.modal:not([hidden]), .inst-modal:not([hidden]), .sg-modal:not([hidden])')) {
      document.body.classList.remove('modal-open');
    }
    if (m && window.SingoModalHistory) window.SingoModalHistory.close(m);
  }

  /* ── 긴급 연결 펼치기 ── */
  function toggleSos(btn) {
    var panel = document.getElementById('sosPanel');
    if (!panel) return;
    var open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  }

  /* ═══════════════════════════════════════════════════════════
     QR 코드 (외부 라이브러리 없이 브라우저에서 직접 생성)
     - 바이트 모드 · 오류정정 M · 버전 1~10 · 마스크 0
     ═══════════════════════════════════════════════════════════ */
  var QR = (function () {
    var EXP = new Array(512), LOG = new Array(256);
    (function () {
      var x = 1;
      for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
      for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
    })();
    function mul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
    function gen(n) {
      var g = [1];
      for (var i = 0; i < n; i++) {
        var nx = new Array(g.length + 1);
        for (var k = 0; k < nx.length; k++) nx[k] = 0;
        for (var j = 0; j < g.length; j++) { nx[j] ^= g[j]; nx[j + 1] ^= mul(g[j], EXP[i]); }
        g = nx;
      }
      return g;
    }
    function ecBytes(data, n) {
      var g = gen(n), buf = data.concat(new Array(n));
      for (var i = 0; i < data.length; i++) {
        var c = buf[i];
        if (!c) continue;
        for (var j = 0; j < g.length; j++) buf[i + j] ^= mul(g[j], c);
      }
      return buf.slice(data.length);
    }
    var RS = {
      1: [[1, 26, 16]], 2: [[1, 44, 28]], 3: [[1, 70, 44]], 4: [[2, 50, 32]],
      5: [[2, 67, 43]], 6: [[4, 43, 27]], 7: [[4, 49, 31]],
      8: [[2, 60, 38], [2, 61, 39]], 9: [[3, 58, 36], [2, 59, 37]],
      10: [[4, 69, 43], [1, 70, 44]]
    };
    var ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
    function utf8(str) {
      if (window.TextEncoder) return Array.prototype.slice.call(new TextEncoder().encode(str));
      var out = [], s = unescape(encodeURIComponent(str));
      for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
      return out;
    }
    function pickVersion(len) {
      for (var v = 1; v <= 10; v++) {
        var dataCw = 0, gs = RS[v];
        gs.forEach(function (g) { dataCw += g[0] * g[2]; });
        var overhead = 2 + (v >= 10 ? 1 : 0); // 4bit mode + length(8/16bit) → 2~3 bytes
        if (len + overhead <= dataCw) return v;
      }
      return 0;
    }
    function buildCodewords(bytes, v) {
      var gs = RS[v], totalData = 0;
      gs.forEach(function (g) { totalData += g[0] * g[2]; });
      var bits = [];
      function push(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
      push(4, 4);
      push(bytes.length, v >= 10 ? 16 : 8);
      bytes.forEach(function (b) { push(b, 8); });
      // terminator 최대 4비트
      for (var t = 0; t < 4 && bits.length < totalData * 8; t++) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);
      var data = [];
      for (var i = 0; i < bits.length; i += 8) {
        var b = 0;
        for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        data.push(b);
      }
      var pad = [0xEC, 0x11], pi = 0;
      while (data.length < totalData) { data.push(pad[pi]); pi = 1 - pi; }
      // 블록 분할·오류정정·인터리브
      var blocks = [], off = 0, ecPer = [];
      gs.forEach(function (g) {
        for (var n = 0; n < g[0]; n++) {
          var d = data.slice(off, off + g[2]); off += g[2];
          blocks.push(d); ecPer.push(g[1] - g[2]);
        }
      });
      var ebs = blocks.map(function (d, i) { return ecBytes(d, ecPer[i]); });
      var out = [], maxD = Math.max.apply(null, blocks.map(function (b) { return b.length; }));
      var maxE = Math.max.apply(null, ebs.map(function (b) { return b.length; }));
      for (var c = 0; c < maxD; c++) blocks.forEach(function (b) { if (c < b.length) out.push(b[c]); });
      for (var e = 0; e < maxE; e++) ebs.forEach(function (b) { if (e < b.length) out.push(b[e]); });
      return out;
    }
    function bchTypeInfo(data) {
      var d = data << 10;
      while (bitsOf(d) - 11 >= 0) d ^= 0x537 << (bitsOf(d) - 11);
      return ((data << 10) | d) ^ 0x5412;
    }
    function bchTypeNumber(data) {
      var d = data << 12;
      while (bitsOf(d) - 13 >= 0) d ^= 0x1F25 << (bitsOf(d) - 13);
      return (data << 12) | d;
    }
    function bitsOf(n) { var c = 0; while (n) { c++; n >>>= 1; } return c; }

    function matrix(bytes, v) {
      var size = 17 + v * 4;
      var m = [], fn = [];
      for (var r = 0; r < size; r++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
      function set(r, c, dark) { if (r >= 0 && r < size && c >= 0 && c < size) { m[r][c] = !!dark; fn[r][c] = true; } }
      function finder(r0, c0) {
        for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
          var rr = r0 + r, cc = c0 + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          var dark = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
                     (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
                     (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          set(rr, cc, dark);
        }
      }
      finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
      for (var i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      var pos = ALIGN[v];
      for (var a = 0; a < pos.length; a++) for (var b = 0; b < pos.length; b++) {
        var ar = pos[a], ac = pos[b];
        if (fn[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
          set(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
      set(size - 8, 8, true); // dark module
      // format 예약
      for (var f = 0; f < 9; f++) { if (!fn[8][f]) set(8, f, false); if (!fn[f][8]) set(f, 8, false); }
      for (var f2 = 0; f2 < 8; f2++) set(8, size - 1 - f2, false);
      for (var f2b = 0; f2b < 7; f2b++) set(size - 1 - f2b, 8, false);
      // version 정보 (v7+)
      if (v >= 7) {
        var vb = bchTypeNumber(v);
        for (var k = 0; k < 18; k++) {
          var bit = ((vb >> k) & 1) === 1;
          set(Math.floor(k / 3), k % 3 + size - 8 - 3, bit);
          set(k % 3 + size - 8 - 3, Math.floor(k / 3), bit);
        }
      }
      // 데이터 배치
      var data = buildCodewords(bytes, v);
      var inc = -1, row = size - 1, bitIndex = 0, byteIndex = 0;
      for (var col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (var cc2 = 0; cc2 < 2; cc2++) {
            if (!fn[row][col - cc2]) {
              var dark = false;
              if (byteIndex < data.length) dark = ((data[byteIndex] >>> (7 - bitIndex)) & 1) === 1;
              m[row][col - cc2] = dark;
              bitIndex++;
              if (bitIndex === 8) { bitIndex = 0; byteIndex++; }
            }
          }
          row += inc;
          if (row < 0 || row >= size) { row -= inc; inc = -inc; break; }
        }
      }
      // 마스크 0: (r+c)%2===0
      for (var r3 = 0; r3 < size; r3++) for (var c3 = 0; c3 < size; c3++) {
        if (!fn[r3][c3] && (r3 + c3) % 2 === 0) m[r3][c3] = !m[r3][c3];
      }
      // 형식 정보
      var fb = bchTypeInfo(0x00 << 3 | 0); // ECC M(00) + mask 0
      for (var f3 = 0; f3 < 15; f3++) {
        var mod = ((fb >> f3) & 1) === 1;
        if (f3 < 6) m[f3][8] = mod;
        else if (f3 < 8) m[f3 + 1][8] = mod;
        else m[size - 15 + f3][8] = mod;
        if (f3 < 8) m[8][size - f3 - 1] = mod;
        else if (f3 < 9) m[8][15 - f3 - 1 + 1] = mod;
        else m[8][15 - f3 - 1] = mod;
      }
      m[size - 8][8] = true;
      return { size: size, modules: m, version: v };
    }

    function encode(text, maxBytes) {
      var bytes = utf8(String(text));
      if (maxBytes && bytes.length > maxBytes) bytes = bytes.slice(0, maxBytes);
      var v = pickVersion(bytes.length);
      if (!v) return null;
      return matrix(bytes, v);
    }
    return { encode: encode, utf8: utf8 };
  })();
  window.SingoQR = QR;

  /* ── QR 공유 모달 ── */
  function shareUrlNow() {
    try {
      if (window.SingoShareUrl) return window.SingoShareUrl();
    } catch (e) {}
    return location.href;
  }
  function shareTitleNow() {
    return (document.querySelector('h1') && document.querySelector('h1').textContent.trim()) || document.title;
  }
  function buildQrModal() {
    var m = document.createElement('div');
    m.className = 'sg-modal';
    m.id = 'sgQrModal';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'sgQrTitle');
    m.innerHTML =
      '<div class="sg-card">' +
        '<div class="sg-head"><div><div class="sg-title" id="sgQrTitle">QR 코드로 공유</div>' +
        '<div class="sg-sub">휴대폰 카메라로 찍으면 이 화면이 바로 열립니다.</div></div>' +
        '<button type="button" class="sg-close" data-sg-close aria-label="닫기"><i class="ti ti-x" aria-hidden="true"></i></button></div>' +
        '<div class="sg-body">' +
        '<div class="sg-qr-wrap"><canvas id="sgQrCanvas" width="280" height="280" aria-label="현재 페이지 QR 코드"></canvas>' +
        '<div class="sg-url" id="sgQrUrl"></div></div>' +
        '<div class="sg-actions">' +
          '<button type="button" class="sg-btn primary" data-sg-qr-save><i class="ti ti-download" aria-hidden="true"></i>QR 이미지 저장</button>' +
          '<button type="button" class="sg-btn" data-sg-qr-copy><i class="ti ti-copy" aria-hidden="true"></i>링크 복사</button>' +
          '<button type="button" class="sg-btn" data-sg-qr-share><i class="ti ti-share" aria-hidden="true"></i>공유</button>' +
        '</div>' +
        '<div class="sg-note" id="sgQrNote">기관 이름·전화번호가 담긴 화면은 그대로 공유해도 됩니다. 생년월일 같은 개인 정보가 주소에 들어 있으면 QR에도 담기니, 공유 전에 주소를 확인하세요.</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('[data-sg-close]')) closeSgModal(m);
      else if (e.target.closest('[data-sg-qr-save]')) saveQrImage();
      else if (e.target.closest('[data-sg-qr-copy]')) {
        copyText(shareUrlNow()).then(function (ok) { toast(ok ? '링크를 복사했습니다.' : '복사가 막혀 있습니다. 주소를 길게 눌러 복사하세요.'); });
      } else if (e.target.closest('[data-sg-qr-share]')) {
        var url = shareUrlNow();
        if (navigator.share) navigator.share({ title: shareTitleNow(), url: url }).catch(function () {});
        else copyText(url).then(function () { toast('링크를 복사했습니다.'); });
      }
    });
    return m;
  }
  function qrCanvasBlob(cb) {
    var c = document.getElementById('sgQrCanvas');
    if (!c) return cb(null);
    if (c.toBlob) c.toBlob(function (b) { cb(b); }, 'image/png');
    else cb(null);
  }
  function saveQrImage() {
    qrCanvasBlob(function (blob) {
      if (!blob) { toast('QR 이미지를 만들지 못했습니다.'); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'singo-qr.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      toast('QR 이미지를 저장했습니다.');
    });
  }
  function openQr() {
    var m = document.getElementById('sgQrModal') || buildQrModal();
    var url = shareUrlNow();
    var res = QR.encode(url, 180);
    var c = document.getElementById('sgQrCanvas');
    if (!c) return;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
    if (!res) {
      ctx.fillStyle = '#8A2A20'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('주소가 너무 길어 QR을 만들 수 없습니다.', c.width / 2, c.height / 2);
    } else {
      var quiet = 4, cell = Math.floor(c.width / (res.size + quiet * 2));
      var off = Math.floor((c.width - cell * res.size) / 2);
      ctx.fillStyle = '#101010';
      for (var r = 0; r < res.size; r++) for (var cc = 0; cc < res.size; cc++) {
        if (res.modules[r][cc]) ctx.fillRect(off + cc * cell, off + r * cell, cell, cell);
      }
    }
    document.getElementById('sgQrUrl').textContent = url;
    var note = document.getElementById('sgQrNote');
    if (note) note.textContent = window.SingoShareUrl
      ? '생년월일은 QR 주소에 담지 않습니다. 이 화면을 연 사람은 운세를 자기 생년월일로 다시 입력해야 합니다.'
      : '기관 이름·전화번호가 담긴 화면은 그대로 공유해도 됩니다. 주소에 개인 정보가 들어 있지 않은지 한 번만 확인하세요.';
    m.hidden = false;
    document.body.classList.add('modal-open');
    if (window.SingoModalHistory) window.SingoModalHistory.open(m, function () { closeSgModal(m); });
  }

  /* ── 오류 제보 · 새 기관 제안 모달 ── */
  var REPORT_MAIL = 'yenuri337@gmail.com';
  function buildReportModal() {
    var m = document.createElement('div');
    m.className = 'sg-modal';
    m.id = 'sgReportModal';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'sgReportTitle');
    m.innerHTML =
      '<div class="sg-card">' +
        '<div class="sg-head"><div><div class="sg-title" id="sgReportTitle">오류 제보 · 새 기관 제안</div>' +
        '<div class="sg-sub">바뀐 전화번호·주소, 잘못된 안내, 추가하면 좋을 기관을 알려 주세요. 확인 후 고치겠습니다.</div></div>' +
        '<button type="button" class="sg-close" data-sg-close aria-label="닫기"><i class="ti ti-x" aria-hidden="true"></i></button></div>' +
        '<div class="sg-body">' +
        '<label class="sg-label" for="sgReportKind">제보 종류</label>' +
        '<select class="sg-select" id="sgReportKind">' +
          '<option value="오류">안내 오류 (전화번호·주소·운영시간)</option>' +
          '<option value="새 기관">새 기관·서비스 추가</option>' +
          '<option value="불편">화면·기능 불편</option>' +
        '</select>' +
        '<label class="sg-label" for="sgReportTarget">기관·기능 이름</label>' +
        '<input class="sg-input" id="sgReportTarget" type="text" placeholder="예: 국민신문고 / 생활도구 전세 계산">' +
        '<label class="sg-label" for="sgReportBody">내용 <span class="sg-count" id="sgReportCount">0자</span></label>' +
        '<textarea class="sg-textarea" id="sgReportBody" maxlength="1500" placeholder="예: 국민신문고 대표번호가 110에서 1600-0000으로 바뀌었습니다. / 이런 상황은 어디에 신고하는지 추가해 주세요."></textarea>' +
        '<div class="sg-actions">' +
          '<a class="sg-btn primary" id="sgReportMail" href="#"><i class="ti ti-mail" aria-hidden="true"></i>메일로 보내기</a>' +
          '<button type="button" class="sg-btn" id="sgReportCopy"><i class="ti ti-copy" aria-hidden="true"></i>양식 복사</button>' +
        '</div>' +
        '<div class="sg-note">이 사이트는 회원가입·서버가 없는 정적 사이트라, 제보는 메일로 받습니다. 메일 앱이 안 열리면 양식을 복사해 보내 주세요. 개인정보(주민등록번호 등)는 적지 마세요. 보내기 전에 메일 앱에서 내용을 한 번 더 확인할 수 있습니다.</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    var kind = m.querySelector('#sgReportKind');
    var target = m.querySelector('#sgReportTarget');
    var body = m.querySelector('#sgReportBody');
    var count = m.querySelector('#sgReportCount');
    function refresh() {
      var k = kind.value;
      var t = (target.value || '').trim();
      var b = (body.value || '').trim();
      count.textContent = (body.value || '').length + '자';
      var title = '[제보] ' + k + (t ? ' · ' + t : '');
      var text = '제보 종류: ' + k + '\n기관·기능: ' + (t || '(없음)') + '\n페이지: ' + location.href +
        '\n\n내용:\n' + (b || '(내용을 적어 주세요)') + '\n\n— singo.kr 제보 양식';
      m.querySelector('#sgReportMail').href = 'mailto:' + REPORT_MAIL + '?subject=' +
        encodeURIComponent(title) + '&body=' + encodeURIComponent(text);
      m._reportText = text;
      m._reportTitle = title;
    }
    [kind, target, body].forEach(function (el) {
      el.addEventListener('input', refresh);
      el.addEventListener('change', refresh);
    });
    m.querySelector('#sgReportCopy').addEventListener('click', function () {
      copyText(m._reportText).then(function (ok) { toast(ok ? '제보 양식을 복사했습니다. 메일·게시판에 붙여 넣으세요.' : '복사가 막혀 있습니다.'); });
    });
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('[data-sg-close]')) closeSgModal(m);
    });
    m._refresh = refresh;
    return m;
  }
  function openReport() {
    var m = document.getElementById('sgReportModal') || buildReportModal();
    var t = document.getElementById('sgReportTarget');
    if (t && !t.value) {
      var h = document.querySelector('.modal:not([hidden]) .modal-title');
      if (h) t.value = h.textContent.trim();
    }
    m._refresh();
    m.hidden = false;
    document.body.classList.add('modal-open');
    if (window.SingoModalHistory) window.SingoModalHistory.open(m, function () { closeSgModal(m); });
    setTimeout(function () { var b = document.getElementById('sgReportBody'); if (b) b.focus(); }, 40);
  }

  function closeSgModal(m, skipHistory) {
    if (!m) return;
    m.hidden = true;
    if (!document.querySelector('.modal:not([hidden]), .inst-modal:not([hidden]), .sg-modal:not([hidden])')) {
      document.body.classList.remove('modal-open');
    }
    if (window.SingoModalHistory) window.SingoModalHistory.close(m, skipHistory);
  }

  /* ═══════════════════════════════════════════════════════════
     통합 검색 — 기관 · 생활도구 · 운세 · 서식·진단 · 사례
     ═══════════════════════════════════════════════════════════ */
  var SEARCH_STATIC = [
    /* 정보검색 */
    { k: 'info', t: '정보검색 — 법령·판례·학술·공공데이터', d: '법령·판례, 고전·문헌, 학술정보, 공공데이터·통계 창구 모음', u: '/info/', w: '정보검색 법령 판례 법원 생활법령 고전 문헌 학술 논문 통계 공공데이터 지도' },
    /* 생활도구 19 */
    { k: 'tool', t: '실생활 계산기', d: '연봉 실수령액·퇴직금·주휴수당·실업급여·대출이자', u: '/life/#calc', w: '월급 연봉 세금 퇴직금 주휴수당 실업급여 대출 이자 계산기' },
    { k: 'tool', t: '내 지원금·환급금', d: '나이·상황별 지원금과 신청처', u: '/life/#support', w: '지원금 환급금 보조금 청년 장려금 복지' },
    { k: 'tool', t: '계약 전 체크리스트', d: '전세·근로계약·중고거래 확인 항목', u: '/life/#contract', w: '계약 체크리스트 전세 근로 중고거래 특약' },
    { k: 'tool', t: '야간·휴일 병원·분실', d: '문 연 병원·약국, 분실 대처', u: '/life/#night', w: '야간 휴일 병원 약국 분실 신분증 카드 폰' },
    { k: 'tool', t: '공휴일·연차', d: '2026~2030 공휴일·대체공휴일, 연차 조합', u: '/life/#holiday', w: '공휴일 공휴일2030 대체공휴일 연차 황금연휴 설날 추석 삼일절 광복절 개천절 한글날 제헌절 노동절' },
    { k: 'tool', t: '양력·음력 변환', d: '양력↔음력 날짜 변환, 윤달·음력 생일', u: '/life/#lunar', w: '음력 양력 변환 윤달 음력생일 제사 설날 추석' },
    { k: 'tool', t: '분리배출·폐가전', d: '품목별 배출 방법, 무상 수거', u: '/life/#recycle', w: '분리배출 재활용 폐가전 수거 쓰레기' },
    { k: 'tool', t: '연말정산 절세', d: '카드 공제·월세·연금저축 절세액', u: '/life/#tax', w: '연말정산 세액공제 소득공제 카드 월세 연금' },
    { k: 'tool', t: 'K-패스·생활비 절약', d: '교통비 환급, 에너지캐시백', u: '/life/#kpass', w: 'K패스 교통비 환급 에너지캐시백' },
    { k: 'tool', t: '자동차세·과태료', d: '연납 할인, 과태료 조회, 사고 대처', u: '/life/#car', w: '자동차세 과태료 연납 범칙금 접촉사고' },
    { k: 'tool', t: '기내반입 검색', d: '보조배터리·액체류 반입 여부', u: '/life/#cabin', w: '기내반입 위탁수하물 보조배터리 액체 김치' },
    { k: 'tool', t: '만 나이·단위 변환', d: '만 나이·취학·정년·연금, 평수·단위', u: '/life/#age', w: '만나이 나이 취학 정년 연금 65세 평수 제곱미터 단위 변환' },
    { k: 'tool', t: '전세·임대차 도우미', d: '중개수수료·전세vs월세·해지 D-Day', u: '/life/#lease', w: '전세 월세 복비 중개수수료 환산보증금 해지 묵시적갱신 D데이' },
    { k: 'tool', t: '연차·수당 계산기', d: '연차 발생·미사용 수당·해고예고', u: '/life/#annual', w: '연차 휴가 수당 통상임금 해고예고수당 회계연도' },
    { k: 'tool', t: '민원 준비물·수수료', d: '등본·인감·여권·면허 서류와 수수료', u: '/life/#civil', w: '주민등록등본 인감증명서 여권 운전면허 전입신고 확정일자 수수료 정부24' },
    { k: 'tool', t: '소액소송·지급명령 비용', d: '인지대·송달료·소멸시효', u: '/life/#smallclaim', w: '소액소송 지급명령 인지대 송달료 소멸시효 시효 전자소송' },
    { k: 'tool', t: '환불·청약철회 진단', d: '온라인 7일·방문 14일·헬스장 환불', u: '/life/#refund', w: '환불 청약철회 반품 7일 14일 헬스장 학원 위약금 1372' },
    { k: 'tool', t: '무인민원발급기·우체국·지구대', d: '내 주변 시설을 지도에서 찾기', u: '/life/#facilities', w: '무인민원발급기 우체국 지구대 파출소 심야약국 지도 내주변' },
    { k: 'tool', t: '글자수·민원 표현', d: '글자수·바이트·원고지, 용어 비교', u: '/life/#charcount', w: '글자수 바이트 원고지 해지 해제 명예훼손 모욕 고소 고발 표현' },
    /* 운세 */
    { k: 'saju', t: '사주풀이', d: '생년월일시로 보는 사주·대운·세운', u: '/fortune/?tab=saju', w: '사주 사주풀이 운세 팔자 대운 세운' },
    { k: 'saju', t: '토정비결', d: '144괘로 보는 한 해 운세', u: '/fortune/?tab=tojeong', w: '토정비결 올해 운세 신년' },
    { k: 'saju', t: '궁합', d: '두 사람의 사주 궁합 점수', u: '/fortune/?tab=gunghap', w: '궁합 커플 연인 결혼' },
    { k: 'saju', t: '길일 찾기', d: '이사·결혼·계약에 좋은 날', u: '/fortune/?tab=gilday', w: '길일 택일 이사 결혼 개업 계약 날짜' },
    { k: 'saju', t: '타로카드', d: '메이저 아르카나 22장', u: '/fortune/?tab=tarot', w: '타로 카드 운세 오늘의카드' },
    { k: 'saju', t: '12별자리·띠별 운세', d: '별자리·띠로 보는 오늘의 운세', u: '/fortune/?tab=zodiac', w: '별자리 띠 운세 양자리 물병자리 오늘' },
    /* 손글씨 · 만년필 도감 */
    { k: 'handwriting', t: '손글씨 — 손글씨 분석', d: '손글씨를 캔버스에 쓰고 4가지 흐름을 돌아보기', u: '/handwriting/', w: '손글씨 글씨심리 글씨 필적학 필적 분석 캔버스 레이더 체크리스트 자가진단 아카이브' },
    { k: 'handwriting', t: '필적학 자료', d: '동서양 필적학 역사, 한글 8대 지표, 과학적 타당성', u: '/handwriting/#archive', w: '필적학 자료 아카이브 그래폴로지 필적감정 ISF 한글 필적 역사 심화 심정필정 서여기인' },
    { k: 'handwriting', t: '글꼴만들기', d: '123자를 쓰면 한글 11,172자가 담긴 .ttf 손글씨 글꼴 만들기', u: '/handwriting/#font', w: '글꼴만들기 글꼴 만들기 폰트 ttf 손글씨 폰트제작 내글꼴 손글씨체 글씨체' },
    { k: 'penink', t: '만년필 도감', d: '만년필·잉크 카탈로그, 내 보유 관리, 잉크색 찾기·닙 굵기', u: '/pen-ink/', w: '만년필 도감 잉크 도감 파이롯트 세일러 플래티넘 라미 펠리칸 몽블랑 트위스비 카웨코 이로시주쿠 디아민 에델슈타인' },
    { k: 'penink', t: '잉크색 찾기 · 닙 굵기 시뮬레이터', d: 'ΔE2000으로 닮은 잉크 색을 찾고 닙 굵기로 쓴 모습 미리보기', u: '/pen-ink/#tools', w: '잉크색 찾기 유사 잉크 매처 델타E 닙 굵기 시뮬레이터 만년필 잉크 색 비교' },
    /* 중국어 */
    { k: 'chinese', t: '중국어 단어장', d: 'HSK 1~6급 단어 5,368개 · 문장구조 · 한시 · 퀴즈', u: '/chinese/', w: '중국어 단어장 중국어 단어 중국어 공부 병음 간체 번체 한시 HSK 퀴즈' },
    /* 서식·진단·사례 */
    { k: 'feat', t: '내용증명 작성', d: '빈칸 채우고 인쇄·PDF 저장', u: '/?open=doc&tpl=notice', w: '내용증명 서식 우편 발송' },
    { k: 'feat', t: '사건경위서 작성', d: '경찰·기관 제출용 경위서', u: '/?open=doc&tpl=incident', w: '사건경위서 경위서 신고서' },
    { k: 'feat', t: '차용증 작성', d: '금액·이자·변제기한이 담긴 차용증', u: '/?open=doc&tpl=loan', w: '차용증 돈빌리기 금전소비대차' },
    { k: 'feat', t: '합의서 작성', d: '합의 내용과 지급 조건 정리', u: '/?open=doc&tpl=settle', w: '합의서 합의금 고소취하' },
    { k: 'feat', t: '신고 내용 정리', d: '일시·장소·피해를 신고서 문장으로', u: '/?open=doc&tpl=report', w: '신고서 내용 정리 접수' },
    { k: 'feat', t: '통화·접수 메모', d: '접수번호·담당자·메모를 기기에 저장', u: '/?open=memo', w: '메모 접수번호 담당자 통화 기록' },
    { k: 'feat', t: '사기 번호·계좌·URL 조회', d: '더치트·경찰청·금감원·KISA 연결', u: '/?open=fraud', w: '사기 조회 전화번호 계좌 스미싱 URL 보이스피싱' },
    { k: 'feat', t: '골든타임 대처 순서', d: '링크 클릭·송금·폰 분실·신분증 유출', u: '/?open=golden', w: '골든타임 지급정지 스미싱 송금 폰분실 신분증 명의도용' },
    { k: 'feat', t: '요즘 유행 사기 사례', d: '택배·청첩장·중고거래·전세사기 Q&A', u: '/?open=qa', w: '사기 사례 스미싱 택배 청첩장 중고거래 리딩방 전세사기' },
    { k: 'feat', t: '택배 배송 사칭 스미싱 대처', d: '문자 링크를 눌렀을 때 순서', u: '/?open=qa&qa=parcel', w: '택배 스미싱 배송 조회 문자 링크 주소 오류' },
    { k: 'feat', t: '청첩장·부고장 초대장 스미싱', d: '모바일 초대장 링크 대처', u: '/?open=qa&qa=wedding', w: '청첩장 부고장 초대장 스미싱 결혼식' },
    { k: 'feat', t: '중고거래 먹튀 대처', d: '송금 후 잠적, 신고와 지급정지', u: '/?open=qa&qa=market', w: '중고거래 먹튀 사기 당근 번개장터 송금 환불' },
    { k: 'feat', t: '리딩방·투자 사기 대처', d: '수익 인증·가짜 거래소', u: '/?open=qa&qa=reading', w: '리딩방 주식 투자 사기 코인 수익 인증' },
    { k: 'feat', t: '전세사기 보증금 대처', d: '내용증명·지급명령·피해지원', u: '/?open=qa&qa=jeonse', w: '전세사기 보증금 못받음 임차권등기 HUG' },
    { k: 'feat', t: '검찰·금감원 사칭 전화', d: '기관 사칭 보이스피싱', u: '/?open=qa&qa=impersonate', w: '검찰 금감원 은행 사칭 전화 보이스피싱 계좌' },
    { k: 'feat', t: '상품권·소액결제 사기', d: 'PIN 요구·대출 빙자', u: '/?open=qa&qa=gift', w: '상품권 핀 소액결제 대출 사칭 깡' },
    { k: 'feat', t: '계좌 대여·명의도용', d: '통장 빌려주면 생기는 일', u: '/?open=qa&qa=account', w: '계좌 대여 통장 명의도용 엠세이퍼' }
  ];
  var searchData = null, searchLoading = false, searchCbs = [];
  function loadSearchData(cb) {
    if (searchData) { cb(searchData); return; }
    if (searchCbs.indexOf(cb) < 0) searchCbs.push(cb);
    if (searchLoading) return;
    searchLoading = true;
    fetch('/data.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { searchData = d; })
      .catch(function () { searchData = { items: [] }; })
      .then(function () {
        searchLoading = false;
        updateSearchSub(searchData);
        searchCbs.splice(0).forEach(function (f) { f(searchData); });
      });
  }
  function updateSearchSub(data) {
    var sub = document.getElementById('sgSearchSub');
    var items = (data && data.items) || [];
    if (!sub || !items.length) return;
    var info = items.filter(function (d) { return d.menu === '정보검색'; }).length;
    sub.textContent = '기관 ' + items.length + '곳 · 정보검색 ' + info + '곳 · 생활도구 19가지 · 손글씨 · 만년필 도감 · 운세 6가지 · 서식·진단·사기 사례를 한 번에 찾습니다.';
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\s·\-_.,()[\]{}'"~!?/\\:+]/g, ''); }
  function searchAll(q) {
    var n = norm(q);
    if (!n) return [];
    var out = [];
    SEARCH_STATIC.forEach(function (e) {
      if (norm(e.t + ' ' + e.d + ' ' + e.w).indexOf(n) > -1) out.push(e);
    });
    ((searchData && searchData.items) || []).forEach(function (d) {
      var hay = norm([d.name, d.org, d.desc, d.main, d.sub, (d.tags || []).join(' '), (d.keywords || []).join(' ')].join(' '));
      if (hay.indexOf(n) > -1) {
        out.push({ k: 'org', t: d.name, d: d.org + ' · ' + (d.phone && d.phone !== '-' ? d.phone : '온라인') , u: (d.menu === '정보검색' ? '/info/' : '/') + '?q=' + encodeURIComponent(d.name), w: hay });
      }
    });
    var seen = {};
    return out.filter(function (e) { var key = e.k + '|' + e.t; if (seen[key]) return false; seen[key] = 1; return true; }).slice(0, 24);
  }
  function buildSearchModal() {
    var m = document.createElement('div');
    m.className = 'sg-modal';
    m.id = 'sgSearchModal';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'sgSearchTitle');
    m.innerHTML =
      '<div class="sg-card" style="max-width:560px">' +
        '<div class="sg-head"><div><div class="sg-title" id="sgSearchTitle">사이트 통합 검색</div>' +
        '<div class="sg-sub" id="sgSearchSub">기관 166곳 · 정보검색 17곳 · 생활도구 19가지 · 손글씨 · 만년필 도감 · 중국어 단어장 · 운세 6가지 · 서식·진단·사기 사례를 한 번에 찾습니다.</div></div>' +
        '<button type="button" class="sg-close" data-sg-close aria-label="닫기"><i class="ti ti-x" aria-hidden="true"></i></button></div>' +
        '<div class="sg-body">' +
        '<label class="sg-label" for="sgSearchInput" style="margin-top:2px">무엇을 찾으시나요?</label>' +
        '<input class="sg-input" id="sgSearchInput" type="search" autocomplete="off" enterkeyhint="search" placeholder="예: 먹튀, 임금체불, 연차, 내용증명, 전세, 스미싱">' +
        '<div id="sgSearchQuick" class="sg-quick"></div>' +
        '<div id="sgSearchResults" class="sg-results"><p class="sg-empty">기관 이름을 몰라도 상황을 짧게 적으면 됩니다. (예: 먹튀, 소음, 환불)</p></div>' +
        '<div class="sg-note">검색은 이 브라우저 안에서만 이뤄지며 입력한 말을 서버로 보내지 않습니다. 결과를 누르면 해당 기관 카드나 도구로 바로 이동합니다.</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    var input = m.querySelector('#sgSearchInput');
    var box = m.querySelector('#sgSearchResults');
    var quick = m.querySelector('#sgSearchQuick');
    quick.innerHTML = ['보이스피싱', '임금체불', '전세사기', '연차', '내용증명', '환불', '스미싱', '층간소음'].map(function (t) {
      return '<button type="button" class="sg-qchip" data-q="' + t + '">' + t + '</button>';
    }).join('');
    quick.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]');
      if (!b) return;
      input.value = b.getAttribute('data-q');
      render();
    });
    function go(url) {
      // 팝업 히스토리 항목을 정리하면서 이동한다.
      // · 해시만 바뀌는 같은 문서 이동: 팝업만 닫고 해시로 이동
      // · 다른 페이지: 현재 팝업 항목을 새 주소로 바꿔치기(location.replace)해 기록이 꼬이지 않게
      try {
        var u = new URL(url, location.href);
        if (u.origin === location.origin && u.pathname === location.pathname && u.search === location.search) {
          closeSgModal(m, true);
          try { location.replace(u.href); } catch (e2) { location.href = url; }
          return;
        }
      } catch (e) {}
      try { location.replace(url); } catch (e3) { closeSgModal(m, true); location.href = url; }
    }
    function render() {
      var q = input.value.trim();
      if (!q) {
        box.innerHTML = '<p class="sg-empty">기관 이름을 몰라도 상황을 짧게 적으면 됩니다. (예: 먹튀, 소음, 환불)</p>';
        return;
      }
      var list = searchAll(q);
      if (!list.length) {
        box.innerHTML = '<p class="sg-empty">“' + q.replace(/[<>&]/g, '') + '”에 맞는 결과가 없습니다. 더 짧은 말로 다시 찾아보세요.</p>';
        return;
      }
      var groups = { org: '기관', info: '정보검색', tool: '생활도구', saju: '운세보기', handwriting: '손글씨', penink: '만년필 도감', chinese: '중국어', feat: '서식·진단·사례' };
      var html = '', last = '';
      list.forEach(function (e) {
        if (e.k !== last) { html += '<div class="sg-group">' + groups[e.k] + '</div>'; last = e.k; }
        html += '<button type="button" class="sg-item" data-url="' + e.u.replace(/"/g, '&quot;') + '">' +
          '<span class="sg-item-t">' + e.t.replace(/[<>&]/g, '') + '</span>' +
          '<span class="sg-item-d">' + e.d.replace(/[<>&]/g, '') + '</span>' +
          '<i class="ti ti-chevron-right" aria-hidden="true"></i></button>';
      });
      box.innerHTML = html;
    }
    input.addEventListener('input', render);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-url]');
      if (b) go(b.getAttribute('data-url'));
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = box.querySelector('[data-url]');
        if (first) go(first.getAttribute('data-url'));
      }
    });
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('[data-sg-close]')) closeSgModal(m);
    });
    m._input = input; m._render = render;
    return m;
  }
  function openSearch(prefill) {
    var m = document.getElementById('sgSearchModal') || buildSearchModal();
    m.hidden = false;
    document.body.classList.add('modal-open');
    if (window.SingoModalHistory) window.SingoModalHistory.open(m, function () { closeSgModal(m); });
    loadSearchData(function () { if (m._input && m._input.value) m._render(); });
    setTimeout(function () {
      if (prefill) { m._input.value = prefill; m._render(); }
      m._input.focus();
      m._input.select && m._input.select();
    }, 40);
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
    else if (action === 'theme') { toggleTheme(); }
    else if (action === 'qr') { openQr(); }
    else if (action === 'report') { openReport(); }
    else if (action === 'search-all') { openSearch(''); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.getElementById('installModal');
      if (m && !m.hidden) { closeInstall(); return; }
      var open = document.querySelector('.sg-modal:not([hidden])');
      if (open) closeSgModal(open);
    }
    if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch('');
    }
  });

  /* ── 커스텀 선택 메뉴 ──────────────────────────────────────
     Android 기본 <select> 팝업(전체 화면을 덮는 라디오 목록)을 없애기 위해
     네이티브 <select>는 화면 모양만 그대로 두고, 그 위에 투명 버튼을 덮어
     눌렀을 때 사이트 공통의 작은 바텀시트 선택 메뉴를 띄운다.
     고르면 원래 <select>의 value를 바꾸고 change 이벤트를 보내므로
     페이지마다 이미 붙어 있는 기존 스크립트가 그대로 동작한다. ── */
  var sgSheet = null, sgSheetSel = null, sgSheetBtn = null, sgQueued = false;
  var sgEnhanced = [];

  function sgLabelFor(sel) {
    var label = sel.getAttribute('aria-label') || '';
    if (!label && sel.id) {
      var l = document.querySelector('label[for="' + sel.id.replace(/"/g, '\\"') + '"]');
      if (l) label = l.textContent;
    }
    if (!label) {
      var wrapLabel = sel.closest ? sel.closest('label') : null;
      if (wrapLabel) {
        var parts = [];
        Array.prototype.forEach.call(wrapLabel.childNodes, function (n) {
          if (n.nodeType === 3) parts.push(n.nodeValue);
          else if (n.nodeType === 1 && n !== sel && !n.contains(sel) && n.tagName !== 'SELECT') parts.push(n.textContent);
        });
        label = parts.join(' ');
      }
    }
    if (!label) label = sel.getAttribute('title') || '선택';
    return label.replace(/\s+/g, ' ').trim();
  }

  function sgEnsureSheet() {
    if (sgSheet) return sgSheet;
    sgSheet = document.createElement('div');
    sgSheet.className = 'sg-sheet';
    sgSheet.id = 'sgSheet';
    sgSheet.hidden = true;
    sgSheet.innerHTML = '<div class="sg-sheet-dim" data-sg-sheet-close></div>' +
      '<div class="sg-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sgSheetTitle">' +
        '<div class="sg-sheet-head"><strong id="sgSheetTitle">선택</strong>' +
        '<button type="button" class="sg-sheet-x" data-sg-sheet-close aria-label="닫기"><i class="ti ti-x" aria-hidden="true"></i></button></div>' +
        '<div class="sg-sheet-list" id="sgSheetList" role="listbox"></div>' +
      '</div>';
    document.body.appendChild(sgSheet);
    sgSheet.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('[data-sg-sheet-close]')) { e.preventDefault(); sgCloseSheet(true); }
    });
    return sgSheet;
  }

  function sgCloseSheet(restoreFocus) {
    if (!sgSheet || sgSheet.hidden) return;
    sgSheet.hidden = true;
    document.documentElement.classList.remove('sg-sheet-open');
    var b = sgSheetBtn;
    sgSheetSel = null; sgSheetBtn = null;
    if (b) {
      b.setAttribute('aria-expanded', 'false');
      if (restoreFocus) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    }
    if (window.SingoModalHistory) window.SingoModalHistory.close(sgSheet);
  }

  function sgChoose(option) {
    var sel = sgSheetSel;
    if (!sel) return;
    var val = option.value;
    try { sel.value = val; } catch (e) {}
    if (sel.value !== val) {
      var idx = Array.prototype.indexOf.call(sel.options, option);
      if (idx >= 0) sel.selectedIndex = idx;
    }
    try {
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {
      var ev = document.createEvent('HTMLEvents');
      ev.initEvent('change', true, false);
      sel.dispatchEvent(ev);
    }
    sgCloseSheet(true);
  }

  function sgOpenSheet(sel, btn) {
    if (!sel || sel.disabled) return;
    if (sgSheet && !sgSheet.hidden) sgCloseSheet(false);
    var s = sgEnsureSheet();
    sgSheetSel = sel; sgSheetBtn = btn || null;
    var title = sgLabelFor(sel) || '선택';
    var titleEl = document.getElementById('sgSheetTitle');
    if (titleEl) titleEl.textContent = title;
    var list = document.getElementById('sgSheetList');
    var hasGroup = false, maxLen = 0;
    Array.prototype.forEach.call(sel.children, function (n) { if (n.tagName === 'OPTGROUP') hasGroup = true; });
    Array.prototype.forEach.call(sel.options, function (o) {
      var l = o.textContent.trim().length; if (l > maxLen) maxLen = l;
    });
    var two = !hasGroup && sel.options.length > 1 && sel.options.length <= 10 && maxLen <= 10;
    list.className = 'sg-sheet-list' + (two ? ' two' : '');
    list.innerHTML = '';
    list.setAttribute('aria-label', title);

    function addOption(o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sg-sheet-opt';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', o.selected ? 'true' : 'false');
      var grp = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (o.disabled || (grp && grp.disabled)) b.disabled = true;
      var t = document.createElement('span');
      t.className = 'sg-opt-txt'; t.textContent = o.textContent.trim();
      var c = document.createElement('i');
      c.className = 'ti ti-check'; c.setAttribute('aria-hidden', 'true');
      b.appendChild(t); b.appendChild(c);
      b.addEventListener('click', function () { sgChoose(o); });
      list.appendChild(b);
    }

    Array.prototype.forEach.call(sel.children, function (node) {
      if (node.tagName === 'OPTGROUP') {
        if (node.label) {
          var g = document.createElement('div');
          g.className = 'sg-sheet-grp'; g.textContent = node.label;
          list.appendChild(g);
        }
        Array.prototype.forEach.call(node.children, function (o) { if (o.tagName === 'OPTION') addOption(o); });
      } else if (node.tagName === 'OPTION') {
        addOption(node);
      }
    });

    s.hidden = false;
    document.documentElement.classList.add('sg-sheet-open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    var current = list.querySelector('.sg-sheet-opt[aria-selected="true"]') || list.querySelector('.sg-sheet-opt');
    if (current) {
      try { current.focus({ preventScroll: true }); } catch (e) { current.focus(); }
      var lr = list.getBoundingClientRect(), cr = current.getBoundingClientRect();
      if (cr.top < lr.top || cr.bottom > lr.bottom) {
        list.scrollTop += (cr.top - lr.top) - list.clientHeight / 2 + current.offsetHeight / 2;
      }
    }
    if (window.SingoModalHistory) window.SingoModalHistory.open(s, function () { sgCloseSheet(false); });
  }

  function sgSyncSelect(sel) {
    if (!sel || !sel._sgBtn) return;
    var btn = sel._sgBtn;
    var opt = sel.options[sel.selectedIndex];
    var txt = opt ? opt.textContent.trim() : '';
    var lab = sel._sgLabel || sgLabelFor(sel);
    btn.setAttribute('aria-label', (lab ? lab + ': ' : '') + txt);
    btn.disabled = !!sel.disabled;
    sel.setAttribute('aria-disabled', sel.disabled ? 'true' : 'false');
  }

  function sgEnhanceSelect(sel) {
    if (!sel || sel._sgEnhanced) return;
    if (sel.multiple || (sel.size && sel.size > 1)) return;
    if (sel.closest && sel.closest('.sg-sheet')) return;
    if (!sel.parentNode) return;
    sel._sgEnhanced = true;
    sel._sgLabel = sgLabelFor(sel);
    var wrap = document.createElement('span');
    wrap.className = 'sg-sel';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sg-sel-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    sel._sgBtn = btn;
    wrap.appendChild(btn);
    sel.setAttribute('tabindex', '-1');
    sel.setAttribute('aria-hidden', 'true');
    btn.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      sgOpenSheet(sel, btn);
    });
    // <label for="id"> 나 <label> 감싸기 클릭이 네이티브 선택기를 열지 않도록 커스텀 메뉴를 연다
    if (sel.id) {
      Array.prototype.forEach.call(document.querySelectorAll('label[for="' + sel.id.replace(/"/g, '\\"') + '"]'), function (l) {
        l.addEventListener('click', function (ev) {
          var t = ev.target;
          if (t && t.closest && t.closest('.sg-sel-btn')) return;
          ev.preventDefault();
          sgOpenSheet(sel, btn);
        });
      });
    }
    var wrapLabel = sel.closest ? sel.closest('label') : null;
    if (wrapLabel) {
      wrapLabel.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t && t.closest && t.closest('.sg-sel-btn')) return;
        if (t && t.closest && t.closest('input, textarea, a, select')) return;
        ev.preventDefault();
        sgOpenSheet(sel, btn);
      });
    }
    sel.addEventListener('change', function () { sgSyncSelect(sel); });
    btn.addEventListener('focus', function () { sgSyncSelect(sel); });
    sgSyncSelect(sel);
    sgEnhanced.push(sel);
  }

  function sgEnhanceAll(root) {
    if (!root || !root.querySelectorAll) return;
    var found = [];
    if (root.tagName === 'SELECT') found.push(root);
    Array.prototype.forEach.call(root.querySelectorAll('select'), function (s) { found.push(s); });
    found.forEach(sgEnhanceSelect);
    sgEnhanced.forEach(function (s) { if (s._sgEnhanced) sgSyncSelect(s); });
  }

  function sgStartSelects() {
    sgEnhanceAll(document);
    if (window.MutationObserver && document.body) {
      var mo = new MutationObserver(function () {
        if (sgQueued) return;
        sgQueued = true;
        setTimeout(function () { sgQueued = false; sgEnhanceAll(document); }, 20);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('keydown', function (e) {
      if (!sgSheet || sgSheet.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        sgCloseSheet(true);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        var opts = Array.prototype.slice.call(sgSheet.querySelectorAll('.sg-sheet-opt:not(:disabled)'));
        if (!opts.length) return;
        var idx = opts.indexOf(document.activeElement);
        var n = idx;
        if (e.key === 'ArrowDown') n = idx < 0 ? 0 : Math.min(opts.length - 1, idx + 1);
        else if (e.key === 'ArrowUp') n = idx < 0 ? opts.length - 1 : Math.max(0, idx - 1);
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = opts.length - 1;
        if (opts[n]) { e.preventDefault(); opts[n].focus(); try { opts[n].scrollIntoView({ block: 'nearest' }); } catch (err) {} }
      }
    }, true);
  }

  /* ── 모바일(≤760px) 2줄 상단 헤더 ─────────────────────────
     유틸 아이콘(.util-right)을 로고와 같은 첫 줄 오른쪽으로 올리고,
     메인의 긴급 연결 버튼·패널은 '빠른 찾기' 카드 머리줄 안으로 옮긴다.
     넓은 화면에서는 원래 자리(히어로 아래 유틸 바)로 되돌린다. */
  var mqNarrow = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
  function layoutNarrowHeader() {
    var utilWrap = document.querySelector('.util-wrap');
    var hi = document.querySelector('.site-head .hi');
    if (!utilWrap || !hi) return;
    var utilbar = utilWrap.querySelector('.utilbar');
    var utilRight = document.querySelector('.util-right');
    if (!utilbar || !utilRight) return;
    var sosBtn = document.querySelector('.sos-btn');
    var sosPanel = document.querySelector('.sos-panel');
    var wizardBox = document.getElementById('wizardBox');
    var wizHead = wizardBox ? wizardBox.querySelector('.wizard-head') : null;
    var narrow = mqNarrow ? mqNarrow.matches : false;
    if (narrow) {
      /* v3.61 서랍 헤더: util-right 는 머리로 올리지 않고 유틸 바에 그대로 둔다(상단 1줄 유지) */
      if (utilRight.parentNode !== utilbar) utilbar.appendChild(utilRight);
      if (sosBtn && sosPanel && wizHead && wizardBox) {
        var wizHelp = wizHead.querySelector('.wizard-help');
        if (sosBtn.parentNode !== wizHead) wizHead.insertBefore(sosBtn, wizHelp || null);
        if (sosPanel.parentNode !== wizardBox) wizHead.insertAdjacentElement('afterend', sosPanel);
      }
      root.classList.add('sg-hdr-util');
    } else {
      if (utilRight.parentNode !== utilbar) utilbar.appendChild(utilRight);
      if (sosBtn && sosPanel) {
        if (sosBtn.parentNode !== utilbar) utilbar.insertBefore(sosBtn, utilbar.firstChild);
        if (sosPanel.parentNode !== utilWrap) utilWrap.appendChild(sosPanel);
      }
      root.classList.remove('sg-hdr-util');
    }
  }

  /* ── 시작 ── */
  layoutNarrowHeader();
  if (mqNarrow) {
    if (mqNarrow.addEventListener) mqNarrow.addEventListener('change', layoutNarrowHeader);
    else if (mqNarrow.addListener) mqNarrow.addListener(layoutNarrowHeader);
  } else {
    window.addEventListener('resize', layoutNarrowHeader);
  }
  sgStartSelects();
  if (bigOn()) applyBig(true); else applyBig(false);
  var savedTheme = themeSaved();
  applyTheme(savedTheme === 'dark');

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () { /* 오프라인 캐시는 없어도 사이트는 그대로 동작 */ });
    });
  }
})();
