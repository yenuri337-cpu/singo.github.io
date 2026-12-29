/* ============================================================
   singo.kr 공통 따라쓰기 필기 엔진 v1.1 (v3.96, 2026-12-29)
   · /japanese/ · /chinese/ · /idiom/ 따라쓰기 모달이 함께 사용한다.
   · 외부 라이브러리 없이 순수 Canvas 2D:
       연필(grains) · 만년필(40° 닙 강약) · 붓(서예 모필) · 지우개
     - getCoalescedEvents + EMA 속도 + 밀도 높은 거리 재표본(step ≤ max(0.6u, r*0.14))
     - 붓: 36° 기울인 타원 붓끝 투영(가로/세로/꺾임 굵기 차), 기필·수필 테이퍼,
           머무르기 돈필, 빠른 획 비백(갈필), 먹 번짐 테두리
     - 리본 폴리곤 + 양끝·꺾임 타원 캡 → 빠른 손가락 이동에도 구슬/염주 끊김 0
   · 도구 바(2줄 고정): 1줄 [연필 만년필 붓 지우개] / 2줄 [검정 파랑 빨강 | 실행취소]
     · 필기구 아이콘 = /handwriting/ '손글씨' 메뉴의 컬러 펜 아이콘 그대로(연필·만년필·붓) + 같은 결의 지우개
   · 배경 가이드: 해서체(TW-Kai 계열) — 페이지별 공유 폰트를 열 때 지연 로드(FontFace + document.fonts.load → 로드되면 재렌더)
   · grid 'four': 한 줄 2글자 반응형 칸(2×2 = 150×150 정사각, 3글자·5글자 이상도 자동 행 배치)
   ============================================================ */
(function () {
  'use strict';
  if (window.SingoTrace) return;

  var TOOLS = [['pencil', '연필'], ['fountain', '만년필'], ['brush', '붓'], ['eraser', '지우개']];
  var COLORS = [
    { hex: '#111827', name: '검정', dark: '#f1f5f9' },
    { hex: '#1d4ed8', name: '파랑', dark: '#93c5fd' },
    { hex: '#dc2626', name: '빨강', dark: '#f87171' }
  ];
  /* 필기구 아이콘 — /handwriting/ '손글씨' 메뉴의 .hw-pen 컬러 SVG(연필·만년필·붓)를 그대로 가져오고,
     지우개는 같은 36×36 컬러 스타일로 한 가지 더 둔다. 실행취소는 선형 아이콘. */
  var ICONS = {
    pencil: '<svg class="tr-ico" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><g transform="rotate(-135 18 18)"><rect x="14" y="10" width="8" height="17" fill="#F4C542" stroke="#B78916" stroke-width="1"/><line x1="16.7" y1="10" x2="16.7" y2="27" stroke="#DDA622" stroke-width="1"/><line x1="19.3" y1="10" x2="19.3" y2="27" stroke="#DDA622" stroke-width="1"/><rect x="14" y="27" width="8" height="2.3" fill="#CBD5E1"/><rect x="14" y="29.3" width="8" height="3.5" rx="1.1" fill="#F472B6"/><path d="M14 10 L18 3 L22 10 Z" fill="#FDE6C4" stroke="#B78916" stroke-width="1"/><path d="M16.5 5.6 L18 3 L19.5 5.6 Z" fill="#2D3748"/></g></svg>',
    fountain: '<svg class="tr-ico" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><g transform="rotate(-135 18 18)"><path d="M13.5 18 H22.5 L21.5 31 C21.5 33 14.5 33 14.5 31 Z" fill="#1F2937"/><rect x="13.5" y="17" width="9" height="2.5" rx="0.8" fill="#F59E0B"/><rect x="14.2" y="29" width="7.6" height="1.6" fill="#F59E0B"/><path d="M18 3.5 L22.2 17 L13.8 17 Z" fill="#FBBF24" stroke="#78350F" stroke-width="1"/><line x1="18" y1="3.5" x2="18" y2="11" stroke="#78350F" stroke-width="1"/><circle cx="18" cy="11.6" r="1.2" fill="#78350F"/></g></svg>',
    brush: '<svg class="tr-ico" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><g transform="rotate(-135 18 18)"><rect x="15" y="17" width="6" height="16" rx="2" fill="#A16227"/><rect x="14.5" y="15" width="7" height="2.4" rx="0.8" fill="#E5E7EB"/><path d="M18 2.5 C21.5 7 22 12 21 15 H15 C14 12 14.5 7 18 2.5 Z" fill="#18181B"/><path d="M18 3.5 C19.5 7 19.5 11 19 14" stroke="#52525B" stroke-width="1" fill="none"/></g></svg>',
    eraser: '<svg class="tr-ico" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><g transform="rotate(-30 18 18)"><rect x="7" y="13.5" width="22" height="9" rx="2.2" fill="#F9A8D4" stroke="#9D174D" stroke-width="1"/><path d="M7 15.7a2.2 2.2 0 0 1 2.2-2.2h5.6v9H9.2A2.2 2.2 0 0 1 7 20.3z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1"/><line x1="17.2" y1="13.8" x2="17.2" y2="22.2" stroke="#9D174D" stroke-width="1" opacity=".5"/><path d="M20.4 17.8h6.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".85"/></g></svg>',
    undo: '<svg class="tr-ico-u" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 7L4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 0 10h-3"/></svg>'
  }; 

  var CSS = '' +
    '.tr-bar{display:flex;flex-direction:column;align-items:center;gap:7px;margin:10px auto 0;width:100%}' +
    '.tr-row{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}' +
    '.tr-btn{width:42px;height:40px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line,var(--border,#dfe3ea));background:var(--surface,#fff);border-radius:12px;color:var(--text,var(--text-main,#1f2937));cursor:pointer;flex:none;-webkit-tap-highlight-color:transparent;box-shadow:none}' +
    '.tr-btn svg{display:block;pointer-events:none}' +
    '.tr-btn svg.tr-ico{width:29px;height:29px;border-radius:6px;background:#FFFDF8;box-shadow:0 1px 2px rgba(27,77,62,.14)}' +
    '.tr-btn svg.tr-ico-u{width:24px;height:24px}' +
    '.tr-btn.on{background:var(--primary-soft,var(--green-light,#e8edff));border-color:var(--primary,var(--accent,#3d5afe));box-shadow:0 0 0 2px var(--primary-soft,var(--green-light,#e8edff))}' +
    '.tr-dot{width:28px;height:28px;border-radius:50%;border:2px solid var(--surface,#fff);box-shadow:0 0 0 1.5px var(--line,var(--border,#cfd6df));padding:0;flex:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.tr-dot.on{box-shadow:0 0 0 2.5px var(--primary,var(--accent,#3d5afe))}' +
    '.tr-vsep{width:1px;height:20px;background:var(--line,var(--border,#dfe3ea));margin:0 3px;flex:none}' +
    '.tr-extra{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px}' +
    '.tr-foot{display:flex;gap:8px;width:100%}' +
    '.tr-foot .btn{flex:1 1 0;min-width:0}' +
    '@media (max-width:359px){.tr-btn{width:38px;height:38px}.tr-btn svg.tr-ico{width:27px;height:27px}.tr-row{gap:6px}.tr-dot{width:26px;height:26px}}';

  var _cssDone = false;
  function injectCSS() {
    if (_cssDone || typeof document === 'undefined') return;
    _cssDone = true;
    if (document.getElementById('singo-trace-css')) return;
    var s = document.createElement('style');
    s.id = 'singo-trace-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  injectCSS();

  function normTool(t) {
    if (t === 'ballpen') return 'pencil';
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i][0] === t) return t;
    return 'pencil';
  }
  function normColor(c) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].hex === c) return c;
    return COLORS[0].hex;
  }
  function inkOf(hex, dark) {
    var c = COLORS[0];
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].hex === hex) { c = COLORS[i]; break; }
    return dark ? c.dark : c.hex;
  }

  /* ---------- 도구 바 (3개 따라쓰기 페이지 공통 마크업) ---------- */
  function toolbarHTML(tool, color, dark) {
    tool = normTool(tool); color = normColor(color);
    var tools = TOOLS.map(function (tt) {
      var on = tt[0] === tool;
      return '<button type="button" class="tr-btn' + (on ? ' on' : '') + '" data-tr-tool="' + tt[0] + '" aria-label="' + tt[1] + '" title="' + tt[1] + '" aria-pressed="' + on + '">' + ICONS[tt[0]] + '</button>';
    }).join('');
    var dots = COLORS.map(function (c) {
      var on = c.hex === color;
      return '<button type="button" class="tr-dot' + (on ? ' on' : '') + '" data-tr-color="' + c.hex + '" style="background:' + (dark ? c.dark : c.hex) + '" aria-label="' + c.name + '" title="' + c.name + '" aria-pressed="' + on + '"></button>';
    }).join('');
    return '<div class="tr-bar" role="group" aria-label="필기도구">' +
      '<div class="tr-row tr-row-tools">' + tools + '</div>' +
      '<div class="tr-row tr-row-colors">' + dots + '<span class="tr-vsep"></span>' +
      '<button type="button" class="tr-btn tr-undo" data-tr-act="undo" aria-label="실행취소" title="실행취소">' + ICONS.undo + '</button></div>' +
      '</div>';
  }

  /* ---------- 해서체 가이드 글자 ---------- */
  var _fonts = {};
  function existingFace(family) {
    if (!document.fonts || !document.fonts.forEach) return null;
    var hit = null;
    try {
      document.fonts.forEach(function (ff) { if (!hit && String(ff.family || '').replace(/^["']|["']$/g, '') === family) hit = ff; });
    } catch (e) { }
    return hit;
  }
  function loadFont(url, family, sample) {
    if (!url || !family) return Promise.resolve(false);
    try {
      if (!_fonts[family]) {
        if (typeof FontFace === 'undefined' || !document.fonts) return Promise.resolve(false);
        var prev = existingFace(family); // 페이지 CSS(@font-face)에 이미 있으면 그 얼굴을 그대로 쓴다
        if (prev) { _fonts[family] = prev; }
        else {
          var ff = new FontFace(family, 'url("' + url + '")', { display: 'swap', weight: '400' });
          _fonts[family] = ff;
          document.fonts.add(ff);
        }
      }
      var f = _fonts[family];
      var ensure = (f.status === 'loaded') ? Promise.resolve(true) : f.load().then(function () { return true; }).catch(function () { return false; });
      return ensure.then(function (ok) {
        if (!ok || !document.fonts.load) return ok;
        /* 캔버스 fillText 전에 지금 쓸 글자의 글리프까지 실제로 받아 둔다 */
        return document.fonts.load('400 40px "' + family + '"', sample || '永').then(function () { return true; }, function () { return ok; });
      });
    } catch (e) { return Promise.resolve(false); }
  }

  function layoutGuide(text, W, H, pad) {
    var chars = Array.from(String(text == null ? '' : text)).filter(function (c) { return !/\s/.test(c); });
    var n = chars.length; if (!n) return [];
    var cols, rows;
    if (n <= 3) { cols = n; rows = 1; }
    else if (n === 4) { cols = 2; rows = 2; }
    else if (n <= 6) { cols = 3; rows = 2; }
    else if (n <= 9) { cols = 3; rows = 3; }
    else if (n <= 12) { cols = 4; rows = 3; }
    else { cols = 4; rows = Math.ceil(n / 4); }
    var bw = W - pad * 2, bh = H - pad * 2;
    var cw = bw / cols, ch = bh / rows;
    var size = Math.min(cw, ch) * 0.96;
    var out = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols), c = i % cols;
      var rowCount = Math.min(cols, n - r * cols);
      var off = (cols - rowCount) * cw / 2;
      out.push({ ch: chars[i], x: pad + off + cw * (c + 0.5), y: pad + ch * (r + 0.5) + size * 0.02, size: size });
    }
    return out;
  }
  function drawGuide(g, text, W, H, o) {
    o = o || {};
    var pad = o.pad != null ? o.pad : Math.min(W, H) * 0.07;
    var items = layoutGuide(text, W, H, pad);
    if (!items.length) return;
    g.save();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = o.color || (o.dark ? 'rgba(232,237,247,0.22)' : 'rgba(30,41,59,0.14)');
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      g.font = '400 ' + it.size + 'px ' + (o.family || 'serif');
      g.fillText(it.ch, it.x, it.y);
    }
    g.restore();
  }

  /* ---------- 획 굵기 · 모필 렌더링 ---------- */
  var RAD = Math.PI / 180;
  var CFG = {
    pencil:   { base: 2.9,  min: 1.0, max: 4.2,  nib: 0.80, nAngle: 30 * RAD, alpha: 0.86, halo: 0 },
    fountain: { base: 3.7,  min: 1.1, max: 6.0,  nib: 0.36, nAngle: 42 * RAD, alpha: 0.97, halo: 0 },
    brush:    { base: 12.4, min: 2.6, max: 17.0, nib: 0.40, nAngle: 36 * RAD, alpha: 0.96, halo: 1 }
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mkRng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }

  function buildProfile(st, U) {
    var pts = st.pts, n = pts.length, tool = st.tool;
    var cfg = CFG[tool] || CFG.pencil;
    var arc = new Array(n); arc[0] = 0;
    for (var i = 1; i < n; i++) arc[i] = arc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    var total = arc[n - 1];
    var pf0 = function (p) { return (p != null) ? clamp(0.55 + 0.9 * p, 0.5, 1.4) : 1; };
    if (n === 1) {
      var hold0 = Math.max(0, (st.endT || pts[0].t || 0) - (pts[0].t || 0));
      var w0;
      if (tool === 'brush') w0 = Math.min(cfg.max * U, 5.4 * U * pf0(pts[0].p) * (1 + 0.55 * (1 - Math.exp(-hold0 / 150))));
      else if (tool === 'fountain') w0 = cfg.base * U * 1.05 * pf0(pts[0].p);
      else w0 = cfg.base * U * 1.06 * pf0(pts[0].p);
      return { arc: [0], total: 0, w: [w0], ema: [0], cfg: cfg };
    }
    var w = new Array(n), emaArr = new Array(n);
    var ema = 0, dwell = 0, seed = st.seed || 0;
    for (var i = 0; i < n; i++) {
      var j0 = i === 0 ? 0 : i - 1, j1 = i === 0 ? Math.min(1, n - 1) : i;
      var d = Math.hypot(pts[j1].x - pts[j0].x, pts[j1].y - pts[j0].y) / U;
      var dt = Math.max(6, (pts[j1].t || 0) - (pts[j0].t || 0));
      var sp = d / dt;                                   // U 기준 px/ms
      ema = (i === 0) ? sp : (ema * 0.60 + sp * 0.40);   // EMA 속도
      emaArr[i] = ema;
      if (i > 0) { if (d < 1.6 || sp < 0.04) dwell += dt; else dwell = Math.max(0, dwell - dt * 0.8); }
      var pf = pf0(pts[i].p);
      var ww;
      if (tool === 'brush') {
        var sf = 0.24 + 0.76 * Math.exp(-ema / 1.02);          // 느리면 1.0, 빠르면 ~0.25
        var dwf = 1 + 0.42 * (1 - Math.exp(-dwell / 140));      // 머무르기 → 먹 번짐
        var tex = 1 + 0.03 * Math.sin(arc[i] / U * 0.33 + seed) + 0.018 * Math.sin(arc[i] / U * 0.91 + seed * 0.7);
        ww = cfg.base * U * sf * pf * dwf * tex;
      } else if (tool === 'fountain') {
        var sf2 = clamp(1.12 - ema * 0.17, 0.74, 1.14);
        ww = cfg.base * U * sf2 * pf;
      } else {
        var sf3 = clamp(1.07 - ema * 0.10, 0.82, 1.10);
        ww = cfg.base * U * sf3 * pf;
      }
      w[i] = ww;
    }
    var endHold = Math.max(0, (st.endT || pts[n - 1].t || 0) - (pts[n - 1].t || 0));
    var endHoldK = (tool === 'brush') ? (1 - Math.exp(-Math.max(0, endHold - 90) / 170)) : 0;
    var entryLen = tool === 'brush' ? Math.min(11 * U, Math.max(2.5 * U, total * 0.22)) : Math.min(5 * U, Math.max(1.5 * U, total * 0.15));
    var tailLen = tool === 'brush' ? Math.min(28 * U, Math.max(4 * U, total * 0.34)) : (tool === 'fountain' ? Math.min(14 * U, Math.max(2 * U, total * 0.22)) : Math.min(5 * U, Math.max(1.2 * U, total * 0.12)));
    var shortK = (tool === 'brush') ? Math.min(1, 0.5 + 0.5 * (total / (14 * U))) : 1;
    for (var k = 0; k < n; k++) {
      var a = arc[k], toEnd = total - a, ef = 1, tf = 1;
      if (total > 0.001) {
        var u = a / entryLen;
        if (u < 1) {
          if (tool === 'brush') ef = 0.40 + 0.60 * Math.sqrt(u);
          else if (tool === 'fountain') ef = 0.72 + 0.28 * Math.sqrt(u);
          else ef = 0.86 + 0.14 * u;
        }
        var v = toEnd / tailLen;
        if (v < 1) {
          if (tool === 'brush') {
            tf = 0.07 + 0.93 * Math.pow(v, 1.15);
            tf = 1 - (1 - tf) * (1 - endHoldK * 0.92);
          } else if (tool === 'fountain') tf = 0.42 + 0.58 * Math.pow(v, 0.9);
          else tf = 0.62 + 0.38 * v;
        }
      }
      w[k] = w[k] * ef * tf * shortK;
    }
    var sm = w.slice();
    for (var m = 1; m < n - 1; m++) sm[m] = (w[m - 1] + w[m] * 2 + w[m + 1]) / 4;
    for (var q = 0; q < n; q++) sm[q] = clamp(sm[q], 0.45 * U, cfg.max * U);
    return { arc: arc, total: total, w: sm, ema: emaArr, cfg: cfg, endHoldK: endHoldK };
  }

  /* 중심선을 step ≤ max(0.6u, r*0.14) 간격으로 촘촘히 재표본 */
  function samplePath(st, prof, U) {
    var pts = st.pts, n = pts.length, w = prof.w, tool = st.tool;
    var S = [];
    if (n === 1) {
      S.push({ x: pts[0].x, y: pts[0].y, w: w[0], t: pts[0].t || 0, ema: 0 });
      S[0].ang = CFG[tool].nAngle; S[0].tx = Math.cos(S[0].ang); S[0].ty = Math.sin(S[0].ang);
      return S;
    }
    for (var i = 0; i < n - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
      if (L < 0.0001) continue;
      var wa = w[i], wb = w[i + 1];
      var step = Math.max(0.6 * U, (Math.min(wa, wb) / 2) * 0.14);
      var cnt = Math.max(1, Math.ceil(L / step));
      for (var k = 0; k < cnt; k++) {
        var u = k / cnt;
        S.push({ x: a.x + dx * u, y: a.y + dy * u, w: wa + (wb - wa) * u, t: (a.t || 0) + ((b.t || 0) - (a.t || 0)) * u, ema: prof.ema[i] + (prof.ema[i + 1] - prof.ema[i]) * u });
      }
    }
    var last = pts[n - 1];
    S.push({ x: last.x, y: last.y, w: w[n - 1], t: last.t || 0, ema: prof.ema[n - 1] });
    /* 붓 수필(flick): 빠르게 떼면 마지막 이동 방향으로 가늘게 빠져나가는 꼬리 */
    if (tool === 'brush' && S.length >= 2) {
      var pe = S[S.length - 1], pp = S[S.length - 2];
      var rdx = pe.x - pp.x, rdy = pe.y - pp.y, rl = Math.hypot(rdx, rdy);
      var relMs = Math.max(0, (st.endT || pe.t) - pe.t);
      if (rl > 0.001 && prof.ema[n - 1] > 0.55 && relMs < 90 && prof.endHoldK < 0.45) {
        var ex = rdx / rl, ey = rdy / rl;
        var extLen = Math.min(16 * U, (3 + prof.ema[n - 1] * 4.5) * U) * (1 - prof.endHoldK);
        var m = Math.max(3, Math.ceil(extLen / Math.max(0.6 * U, pe.w * 0.07)));
        for (var j = 1; j <= m; j++) {
          var uu = j / m;
          S.push({ x: pe.x + ex * extLen * uu, y: pe.y + ey * extLen * uu, w: Math.max(0.55 * U, pe.w * Math.pow(1 - uu, 1.5)), t: pe.t + relMs * uu, ema: prof.ema[n - 1] });
        }
      }
    }
    var sl = S.length;
    for (var s = 0; s < sl; s++) {
      var p0 = S[Math.max(0, s - 1)], p1 = S[Math.min(sl - 1, s + 1)];
      var tx = p1.x - p0.x, ty = p1.y - p0.y, tl = Math.hypot(tx, ty);
      if (tl < 1e-6) { tx = last.x - pts[0].x; ty = last.y - pts[0].y; tl = Math.hypot(tx, ty) || 1; }
      S[s].tx = tx / tl; S[s].ty = ty / tl;
      S[s].ang = Math.atan2(ty, tx);
    }
    return S;
  }

  function ellipseCap(g, s, cfg, nibA, nibB, scale) {
    var a = Math.max(0.35, (s.w * (scale || 1)) / 2);
    g.beginPath();
    g.ellipse(s.x, s.y, a, Math.max(0.25, a * nibB), nibA, 0, Math.PI * 2);
    g.fill();
  }

  function drawStroke(g, st, dark, bgColor, U) {
    if (!st || !st.pts || !st.pts.length || st.tool === 'eraser') return;
    var tool = st.tool; var cfg = CFG[tool] || CFG.pencil;
    var ink = inkOf(st.color, dark);
    var prof = buildProfile(st, U);
    var S = samplePath(st, prof, U);
    var sl = S.length; if (!sl) return;
    var nibA = cfg.nAngle, nibB = cfg.nib;
    for (var i = 0; i < sl; i++) {
      var s = S[i];
      var na = s.ang + Math.PI / 2;
      var cd = Math.cos(na - nibA), sd = Math.sin(na - nibA);
      s.h = Math.max(0.32 * U, 0.5 * s.w * Math.sqrt(cd * cd + nibB * nibB * sd * sd));
      s.nx = -s.ty; s.ny = s.tx;
    }
    var seed = st.seed || 0;
    function ribbon(scale, jit) {
      g.beginPath();
      for (var i = 0; i < sl; i++) {
        var s = S[i], j = jit ? (Math.sin(i * 0.9 + seed) + Math.sin(i * 2.3 + seed * 0.6)) * jit : 0;
        var h = Math.max(0.3 * U, s.h * scale + j);
        var x = s.x + s.nx * h, y = s.y + s.ny * h;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      for (var j2 = sl - 1; j2 >= 0; j2--) {
        var s2 = S[j2];
        var jj = jit ? (Math.sin(j2 * 0.9 + seed) + Math.sin(j2 * 2.3 + seed * 0.6)) * jit * 0.7 : 0;
        var h2 = Math.max(0.3 * U, s2.h * scale + jj);
        g.lineTo(s2.x - s2.nx * h2, s2.y - s2.ny * h2);
      }
      g.closePath();
    }
    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';

    if (tool === 'brush') {
      /* 먹 번짐 테두리 (은은한 번짐) */
      g.fillStyle = ink;
      g.globalAlpha = 0.055; ribbon(1.30, 0.35 * U); g.fill();
      g.globalAlpha = 0.10; ribbon(1.13, 0.25 * U); g.fill();
      /* 본체 리본 + 양끝 타원(비스듬한 붓머리) + 꺾임 보강 타원 스탬프 */
      g.globalAlpha = cfg.alpha; ribbon(1.0, 0); g.fill();
      ellipseCap(g, S[0], cfg, nibA, nibB, 1.0);
      ellipseCap(g, S[sl - 1], cfg, nibA, nibB, 1.0);
      for (var c = 1; c < sl - 1; c++) {
        var dot = S[c].tx * S[c - 1].tx + S[c].ty * S[c - 1].ty;
        if (dot < 0.72) ellipseCap(g, S[c], cfg, nibA, nibB, 1.0);   // 꺾임(전절) 보정
      }
      /* 비백(갈필): 아주 빠른 구간에만 종이색 미세 강모 스침 */
      var dryMax = 0;
      for (var d0 = 0; d0 < sl; d0++) {
        var dd = clamp((S[d0].ema - 1.35) / 3.2, 0, 0.55) * clamp((S[d0].w / U - 4.2) / 4.5, 0, 1);
        dryMax = Math.max(dryMax, dd);
      }
      if (dryMax > 0.05) {
        var rng = mkRng(seed + 7);
        var lanes = [-0.60, 0.52];
        g.strokeStyle = bgColor; g.lineCap = 'round';
        for (var li = 0; li < lanes.length; li++) {
          var lane = lanes[li]; var started = false; var has = false;
          g.beginPath();
          for (var k = 0; k < sl; k++) {
            var sk = S[k];
            var dry = clamp((sk.ema - 1.35) / 3.2, 0, 0.55) * clamp((sk.w / U - 4.2) / 4.5, 0, 1);
            if (dry > 0.05) {
              var ox = sk.x + sk.nx * sk.h * lane, oy = sk.y + sk.ny * sk.h * lane;
              if (!started) { g.moveTo(ox, oy); started = true; has = true; }
              else g.lineTo(ox, oy);
            } else if (started) { started = false; }
          }
          if (!has) continue;
          g.globalAlpha = clamp(dryMax * 0.26, 0, 0.20) * (0.75 + rng() * 0.5);
          g.lineWidth = Math.max(0.35 * U, 0.55 * U * (0.7 + rng() * 0.6));
          g.setLineDash([(8 + rng() * 7) * U, (3 + rng() * 4) * U]);
          g.stroke(); g.setLineDash([]);
        }
      }
    } else if (tool === 'fountain') {
      g.fillStyle = ink;
      g.globalAlpha = cfg.alpha; ribbon(1.0, 0); g.fill();
      ellipseCap(g, S[0], cfg, nibA, nibB, 1.0);
      ellipseCap(g, S[sl - 1], cfg, nibA, nibB, 1.0);
      for (var c2 = 1; c2 < sl - 1; c2++) {
        var dot2 = S[c2].tx * S[c2 - 1].tx + S[c2].ty * S[c2 - 1].ty;
        if (dot2 < 0.7) ellipseCap(g, S[c2], cfg, nibA, nibB, 1.0);
      }
    } else { /* 연필: 사각거리는 연필심 질감 */
      g.fillStyle = ink;
      g.globalAlpha = 0.74; ribbon(1.0, 0.22 * U); g.fill();
      ellipseCap(g, S[0], cfg, nibA, nibB, 1.0);
      ellipseCap(g, S[sl - 1], cfg, nibA, nibB, 1.0);
      /* 종이 결을 타는 가는 이중선 + 입자 + 종이색 미세 틈 */
      var rng2 = mkRng(seed + 3);
      g.fillStyle = ink; g.strokeStyle = ink;
      for (var pass = 0; pass < 3; pass++) {
        var lat = pass === 0 ? -0.55 : (pass === 1 ? 0.1 : 0.58);
        g.globalAlpha = 0.26;
        g.lineWidth = Math.max(0.4 * U, (pass === 1 ? 0.7 : 0.55) * U);
        g.beginPath();
        for (var q = 0; q < sl; q++) {
          var sq = S[q];
          var jx = (rng2() - 0.5) * 0.9 * U, jy = (rng2() - 0.5) * 0.9 * U;
          var x2 = sq.x + sq.nx * sq.h * lat + jx, y2 = sq.y + sq.ny * sq.h * lat + jy;
          if (q === 0) g.moveTo(x2, y2); else g.lineTo(x2, y2);
        }
        g.stroke();
      }
      var stepDot = Math.max(1, Math.round(sl / 140));
      for (var p = 0; p < sl; p += stepDot) {
        var sp2 = S[p];
        for (var d2 = 0; d2 < 3; d2++) {
          var rl2 = (rng2() * 2 - 1) * 1.05 * sp2.h;
          g.globalAlpha = 0.28 + rng2() * 0.30;
          var rr = (0.22 + rng2() * 0.5) * U;
          g.beginPath(); g.arc(sp2.x + sp2.nx * rl2 + (rng2() - 0.5) * 0.9 * U, sp2.y + sp2.ny * rl2 + (rng2() - 0.5) * 0.9 * U, rr, 0, Math.PI * 2); g.fill();
        }
      }
      /* 종이색 스침 (연필심이 종이 결에 끊기는 느낌) */
      g.strokeStyle = bgColor; g.globalAlpha = 0.34; g.lineWidth = 0.45 * U;
      g.setLineDash([(1.2 + rng2() * 2) * U, (2.5 + rng2() * 4) * U]);
      g.beginPath();
      for (var q2 = 0; q2 < sl; q2 += 2) {
        var s3 = S[q2], lat3 = (rng2() * 2 - 1) * 0.5;
        var x3 = s3.x + s3.nx * s3.h * lat3, y3 = s3.y + s3.ny * s3.h * lat3;
        if (q2 === 0) g.moveTo(x3, y3); else g.lineTo(x3, y3);
      }
      g.stroke(); g.setLineDash([]);
    }
    g.restore();
    g.globalAlpha = 1;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    var t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = clamp(t, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function evTime(ev) {
    var now = performance.now();
    var ts = ev && ev.timeStamp;
    if (ts && Math.abs(ts - now) < 4000) return ts;
    return now;
  }

  /* ---------- 캔버스에 필기 엔진 연결 ---------- */
  function mount(opts) {
    injectCSS();
    var cv = opts.canvas;
    var W = opts.W, H = opts.H, U = opts.unit || 1;
    var grid = opts.grid || 'single';
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (opts.cssWidth) cv.style.width = opts.cssWidth;
    if (opts.cssHeight) cv.style.height = opts.cssHeight;
    cv.style.touchAction = 'none';
    var g = cv.getContext('2d');
    var isDark = opts.isDark || function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };
    var state = {
      tool: normTool(opts.tool), color: normColor(opts.color),
      strokes: [], actions: [], cur: null, erasing: false, raf: 0
    };
    var bar = null;
    try { bar = cv.closest('.modal,.modal-bg,.imodal,.imodal-body') && cv.closest('.modal,.modal-bg,.imodal,.imodal-body').querySelector('.tr-bar'); } catch (e) { bar = null; }
    if (!bar) { var p = cv.parentNode; while (p && !bar) { bar = p.querySelector ? p.querySelector('.tr-bar') : null; p = p.parentNode; } }
    var rootForBar = bar && bar.parentNode ? bar.parentNode : document;

    function notify(change) { if (opts.onChange) try { opts.onChange(change); } catch (e) { } }

    function fullRedraw() {
      var dark = !!isDark();
      g.save();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      var bg = dark ? (opts.bgDark || '#121a2a') : (opts.bgLight || '#ffffff');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      /* 田자격 */
      var line = dark ? '#c2555a' : '#e5484d';
      var dash = dark ? '#b04b50' : '#e5484d';
      var diag = dark ? 'rgba(229,72,79,.36)' : 'rgba(229,72,77,.42)';
      var guideOn = opts.guide ? !!opts.guide() : true;
      var text = opts.text ? String(opts.text() == null ? '' : opts.text()) : '';
      if (grid === 'four') {
        /* 한 줄에 2글자씩 — 4글자는 2×2 정사각 칸(320 캔버스에서 150×150).
           2글자=2×1, 3글자=2×2(마지막 줄 가운데), 5글자 이상=2열 × ceil(n/2)행(캔버스 높이를 늘려서 쓴다). */
        var chars = Array.from(text.replace(/\s+/g, ''));
        var nCh = chars.length || 4;
        var gap = 6, pad = 7;
        var cols = nCh <= 2 ? nCh : 2;
        var rows = nCh <= 2 ? 1 : Math.ceil(nCh / 2);
        var S = Math.min((W - pad * 2 - (cols - 1) * gap) / cols, (H - pad * 2 - (rows - 1) * gap) / rows);
        var gridH = rows * S + (rows - 1) * gap;
        var top = (H - gridH) / 2;
        for (var r0 = 0; r0 < rows; r0++) {
          var cnt = Math.min(cols, nCh - r0 * cols);
          var rowW = cnt * S + (cnt - 1) * gap;
          var left = (W - rowW) / 2;
          for (var c0 = 0; c0 < cnt; c0++) {
            var idx = r0 * cols + c0;
            var x0 = left + c0 * (S + gap), y0 = top + r0 * (S + gap);
            drawGrid(g, x0, y0, S, S, line, dash, diag);
            if (guideOn) {
              g.save(); g.translate(x0, y0);
              drawGuide(g, chars[idx] || '', S, S, { dark: dark, family: opts.fontStack, pad: S * 0.07 });
              g.restore();
            }
          }
        }
      } else {
        drawGrid(g, 6, 6, W - 12, H - 12, line, dash, diag);
        if (guideOn) drawGuide(g, text, W, H, { dark: dark, family: opts.fontStack });
      }
      var strokes = state.strokes.slice();
      for (var s = 0; s < strokes.length; s++) drawStroke(g, strokes[s], dark, bg, U);
      if (state.cur) drawStroke(g, state.cur, dark, bg, U);
      g.restore();
      g.globalAlpha = 1;
      window.SingoTrace.lastDraw = { strokes: state.strokes.length, samples: (state.cur || strokes[strokes.length - 1]) ? undefined : undefined };
    }
    function drawGrid(gg, x, y, w, h, line, dash, diag) {
      gg.save();
      var base = Math.min(w, h);
      gg.strokeStyle = line; gg.lineWidth = clamp(base * 0.0107, 1.4, 1.9); gg.setLineDash([]);
      gg.strokeRect(x, y, w, h);
      gg.lineWidth = clamp(base * 0.0087, 1.2, 1.6); gg.strokeStyle = dash; gg.setLineDash([5, 5]);
      gg.beginPath();
      gg.moveTo(x + w / 2, y); gg.lineTo(x + w / 2, y + h);
      gg.moveTo(x, y + h / 2); gg.lineTo(x + w, y + h / 2);
      gg.stroke();
      gg.setLineDash([]); gg.strokeStyle = diag; gg.lineWidth = clamp(base * 0.0067, 1, 1.2);
      gg.beginPath();
      gg.moveTo(x, y); gg.lineTo(x + w, y + h);
      gg.moveTo(x + w, y); gg.lineTo(x, y + h);
      gg.stroke();
      gg.restore();
    }
    function schedule() {
      if (state.raf) return;
      state.raf = requestAnimationFrame(function () { state.raf = 0; fullRedraw(); });
    }

    /* 도구 바 갱신 */
    function syncBar() {
      if (!bar) return;
      var dark = !!isDark();
      var bs = bar.querySelectorAll('[data-tr-tool]');
      for (var i = 0; i < bs.length; i++) { var on = bs[i].getAttribute('data-tr-tool') === state.tool; bs[i].classList.toggle('on', on); bs[i].setAttribute('aria-pressed', String(on)); }
      var ds = bar.querySelectorAll('[data-tr-color]');
      for (var j = 0; j < ds.length; j++) { var c = ds[j].getAttribute('data-tr-color'); var on2 = c === state.color; ds[j].classList.toggle('on', on2); ds[j].setAttribute('aria-pressed', String(on2)); }
    }
    function onBarClick(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-tr-tool],[data-tr-color],[data-tr-act]') : null;
      if (!t) return;
      var tl = t.getAttribute('data-tr-tool');
      if (tl) { ctrl.setTool(tl); return; }
      var cl = t.getAttribute('data-tr-color');
      if (cl) { ctrl.setColor(cl); return; }
      var ac = t.getAttribute('data-tr-act');
      if (ac === 'undo') { ctrl.undo(); return; }
    }
    if (bar) bar.addEventListener('click', onBarClick);

    /* 포인터 */
    function pos(ev) {
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left) * W / Math.max(1, r.width);
      var y = (ev.clientY - r.top) * H / Math.max(1, r.height);
      var p = null, pr = (typeof ev.pressure === 'number') ? ev.pressure : 0;
      if (pr > 0 && pr <= 1) {
        if (ev.pointerType === 'pen') p = clamp(pr, 0.05, 1);
        else if (ev.pointerType === 'touch' && Math.abs(pr - 0.5) > 0.02) p = clamp(pr, 0.05, 1);
      }
      return { x: x, y: y, t: evTime(ev), p: p };
    }
    function eraseAt(x, y) {
      var hitR = (opts.eraserRadius || 14) * U;
      var removed = [];
      for (var i = state.strokes.length - 1; i >= 0; i--) {
        var st = state.strokes[i], hit = false;
        var pts = st.pts;
        if (pts.length === 1) hit = Math.hypot(pts[0].x - x, pts[0].y - y) <= hitR;
        else {
          for (var k = 0; k < pts.length - 1 && !hit; k++) {
            if (distSeg(x, y, pts[k].x, pts[k].y, pts[k + 1].x, pts[k + 1].y) <= hitR) hit = true;
          }
        }
        if (hit) removed.push({ idx: i, stroke: st });
      }
      if (removed.length) {
        for (var r = 0; r < removed.length; r++) {
          var idx = state.strokes.indexOf(removed[r].stroke);
          if (idx >= 0) state.strokes.splice(idx, 1);
        }
        state.actions.push({ type: 'erase', removed: removed });
        schedule();
      }
    }
    function onDown(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== undefined && ev.button !== 0) return;
      ev.preventDefault();
      try { cv.setPointerCapture(ev.pointerId); } catch (e) { }
      if (state.tool === 'eraser') {
        state.erasing = true; var q0 = pos(ev); eraseAt(q0.x, q0.y); return;
      }
      var q = pos(ev);
      state.cur = { tool: state.tool, color: state.color, seed: (Math.floor(Math.random() * 900000) + 1), pts: [q] };
      if (opts.onDirty) try { opts.onDirty(); } catch (e) { }
      schedule();
    }
    function addPoint(ev) {
      if (state.tool === 'eraser') {
        if (!state.erasing) return;
        var qe = pos(ev); eraseAt(qe.x, qe.y); return;
      }
      if (!state.cur) return;
      var q = pos(ev); var last = state.cur.pts[state.cur.pts.length - 1];
      if (last && Math.hypot(q.x - last.x, q.y - last.y) < 0.35) { if (q.p != null) last.p = q.p; return; }
      state.cur.pts.push(q);
    }
    function onMove(ev) {
      if (state.tool === 'eraser') { if (!state.erasing) return; ev.preventDefault(); addPoint(ev); return; }
      if (!state.cur) return;
      ev.preventDefault();
      var evs = null;
      if (ev.getCoalescedEvents) { try { evs = ev.getCoalescedEvents(); } catch (e) { evs = null; } }
      if (!evs || !evs.length) evs = [ev];
      for (var i = 0; i < evs.length; i++) addPoint(evs[i]);
      schedule();
    }
    function onEnd(ev) {
      if (state.tool === 'eraser') { state.erasing = false; return; }
      if (!state.cur) return;
      if (ev && ev.type === 'pointerup' && ev.clientX != null) {
        // 마지막 점을 놓친 경우 이어 붙임
        var q = pos(ev); var last = state.cur.pts[state.cur.pts.length - 1];
        if (last && Math.hypot(q.x - last.x, q.y - last.y) > 0.5) state.cur.pts.push(q);
      }
      state.cur.endT = (ev && ev.timeStamp && Math.abs(ev.timeStamp - performance.now()) < 4000) ? ev.timeStamp : performance.now();
      if (state.cur.pts.length) { state.strokes.push(state.cur); state.actions.push({ type: 'add', stroke: state.cur }); }
      state.cur = null;
      schedule();
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onEnd);
    cv.addEventListener('pointercancel', onEnd);
    cv.addEventListener('pointerleave', function (ev) { if (state.cur || state.erasing) onEnd(ev); });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* 해서체 가이드 폰트 지연 로드 — 첫 프레임은 폴백으로 그리고, 폰트·글리프가 준비되면 다시 그린다 */
    var fontTried = false;
    function ensureFont() {
      if (!opts.fontUrl || fontTried) return;
      fontTried = true;
      var sample = opts.text ? String(opts.text() || '') : '';
      loadFont(opts.fontUrl, opts.fontFamily, sample).then(function (ok) { window.SingoTrace.fontLoaded = !!ok; if (ok) schedule(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { schedule(); });
    }
    ensureFont();

    var ctrl = {
      strokes: state.strokes,
      state: state,
      setTool: function (t) { t = normTool(t); if (state.tool === t) return; state.tool = t; syncBar(); notify({ tool: t }); schedule(); },
      setColor: function (c) { c = normColor(c); if (state.color === c) return; state.color = c; syncBar(); notify({ color: c }); schedule(); },
      undo: function () {
        var a = state.actions.pop(); if (!a) return;
        if (a.type === 'add') { var i = state.strokes.indexOf(a.stroke); if (i >= 0) state.strokes.splice(i, 1); }
        else if (a.type === 'erase') { for (var k = 0; k < a.removed.length; k++) { var rr = a.removed[k]; state.strokes.splice(Math.min(rr.idx, state.strokes.length), 0, rr.stroke); } }
        else if (a.type === 'clear') { state.strokes.length = 0; for (var j = 0; j < a.strokes.length; j++) state.strokes.push(a.strokes[j]); }
        schedule();
      },
      clear: function () {
        if (!state.strokes.length) { schedule(); return; }
        state.actions.push({ type: 'clear', strokes: state.strokes.slice() });
        state.strokes.length = 0; state.cur = null;
        schedule();
      },
      redraw: function () { fullRedraw(); },
      schedule: schedule,
      syncBar: syncBar,
      count: function () { return state.strokes.length; },
      destroy: function () {
        if (state.raf) cancelAnimationFrame(state.raf);
        if (bar) bar.removeEventListener('click', onBarClick);
        cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onEnd); cv.removeEventListener('pointercancel', onEnd);
      }
    };
    syncBar();
    fullRedraw();
    try { cv._trCtrl = ctrl; } catch (e) { }
    return ctrl;
  }

  window.SingoTrace = {
    TOOLS: TOOLS, COLORS: COLORS, ICONS: ICONS,
    normTool: normTool, normColor: normColor, inkOf: inkOf,
    toolbarHTML: toolbarHTML, drawGuide: drawGuide, loadFont: loadFont,
    mount: mount
  };
})();
