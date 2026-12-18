/* app.js — 글꼴만들기 미니앱
 *  singo.kr /handwriting/font/ 내장용 (v3.37) — 의존: engine/*.js (전역 HW) · template_meta.js (HW_TEMPLATE_META)
 *  경로 A: 화면에서 123자 쓰기 / 경로 B: 종이 사진 → 123칸 자동 추출 → .ttf 글꼴 생성
 */
(function () {
  'use strict';
  var HW = window.HW, ENG = HW.engine;
  var PAD = 768;
  var LS = { stroke: 'fm:strokes:', name: 'fm:name', preview: 'fm:preview', thick: 'fm:thick' };
  var THICK_LEVELS = [
    { id: 'thin', label: '가늘게', scale: 0.6 },
    { id: 'normal', label: '보통', scale: 1.0 },
    { id: 'thick', label: '굵게', scale: 1.5 }
  ];
  var GROUP_SHORT = { choseong: '초성', jungseong: '중성', jong_extra: '겹받침', upper: '영문 대문자', lower: '영문 소문자', digit: '숫자', punct: '문장부호' };

  var state = {
    tab: 'write',
    cells: [],
    cur: 0,
    tool: 'fountain',
    thickness: 1.0,       // 획 굵기 배율(가늘게 0.6 · 보통 1.0 · 굵게 1.5) — 그리기·글리프 생성에 함께 곱한다
    strokes: {},          // char -> [{tool, points:[{x,y,w}]}]
    canvasGlyphs: {},     // char -> glyph (화면에서 쓴 글자)
    importedGlyphs: {},   // char -> glyph (사진에서 추출)
    photo: null,          // { result, rawCanvas, showOverlay }
    font: null,           // { bytes, stats, glyphCount, family, ms, url }
    fontStale: false,
    previewText: '가나다라마바사 대한민국 만세 1234 ABC',
    pvSize: 28,
    pvFamily: null,
    confirmClear: false
  };

  ENG.INVENTORY.forEach(function (g) {
    g.chars.forEach(function (ch, i) {
      state.cells.push({ char: ch, group: g.group, groupTitle: g.title, hint: g.hint, kind: g.kind, idxInGroup: i, groupLen: g.chars.length });
    });
  });
  var cellByChar = {};
  var groupCells = {};
  state.cells.forEach(function (c) {
    cellByChar[c.char] = c;
    (groupCells[c.group] = groupCells[c.group] || []).push(c);
  });

  var $ = function (id) { return document.getElementById(id); };
  var pad, padCtx, gridEl;

  /* ---------------- helpers ---------------- */
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function nextTick() { return new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, 20); }); }); }
  function debounce(fn, ms) { var t = null; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(msg, ms) {
    /* singo.kr 페이지 안(iframe)에서는 페이지 공통 토스트(SingoToast)로 띄운다 */
    try {
      if (window.parent && window.parent !== window && typeof window.parent.SingoToast === 'function') {
        window.parent.SingoToast(msg); return;
      }
    } catch (e) {}
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, ms || 2400);
  }
  function effectiveGlyph(ch) { return state.canvasGlyphs[ch] || state.importedGlyphs[ch] || null; }
  function collectGlyphs() {
    var out = {};
    Object.keys(state.importedGlyphs).forEach(function (k) { if (state.importedGlyphs[k]) out[k] = state.importedGlyphs[k]; });
    Object.keys(state.canvasGlyphs).forEach(function (k) { if (state.canvasGlyphs[k]) out[k] = state.canvasGlyphs[k]; });
    return out;
  }
  function glyphCounts() {
    var n = { canvas: 0, photo: 0, total: 0 };
    for (var i = 0; i < state.cells.length; i++) {
      var ch = state.cells[i].char;
      if (state.canvasGlyphs[ch]) { n.canvas++; n.total++; }
      else if (state.importedGlyphs[ch]) { n.photo++; n.total++; }
    }
    return n;
  }

  /* ---------------- glyph painting ---------------- */
  function paintGlyph(ctx, S, glyph, color) {
    if (!glyph || !glyph.contours || !glyph.contours.length) return;
    ctx.fillStyle = color || '#111214';
    ctx.beginPath();
    glyph.contours.forEach(function (ct) {
      for (var i = 0; i < ct.length; i++) {
        var p = ct[i];
        if (i === 0) ctx.moveTo(p.x * S, p.y * S); else ctx.lineTo(p.x * S, p.y * S);
      }
      ctx.closePath();
    });
    ctx.fill('nonzero');
  }
  function drawGlyphInto(canvas, glyph, color) {
    var ctx = canvas.getContext('2d');
    var S = canvas.width;
    ctx.clearRect(0, 0, S, S);
    if (!glyph) return;
    paintGlyph(ctx, S, glyph, color);
  }

  /* ---------------- grid ---------------- */
  function buildGrid() {
    gridEl.innerHTML = '';
    var frag = document.createDocumentFragment();
    var lastGroup = null, secEl = null, cellsEl = null;
    state.cells.forEach(function (c, idx) {
      if (c.group !== lastGroup) {
        lastGroup = c.group;
        var g = ENG.INVENTORY.filter(function (x) { return x.group === c.group; })[0];
        secEl = document.createElement('div'); secEl.className = 'grid-sec';
        var head = document.createElement('div'); head.className = 'sec-head';
        var t = document.createElement('span'); t.className = 'sec-title'; t.textContent = g.title;
        var cnt = document.createElement('span'); cnt.className = 'sec-count'; cnt.dataset.group = c.group; cnt.textContent = '0/' + g.chars.length;
        head.appendChild(t); head.appendChild(cnt); secEl.appendChild(head);
        cellsEl = document.createElement('div'); cellsEl.className = 'cells'; secEl.appendChild(cellsEl);
        frag.appendChild(secEl);
      }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cell'; b.dataset.char = c.char;
      b.setAttribute('aria-label', c.char + ' ' + GROUP_SHORT[c.group] + ' ' + (c.idxInGroup + 1));
      var chSpan = document.createElement('span'); chSpan.className = 'ch'; chSpan.textContent = c.char;
      var cv = document.createElement('canvas'); cv.width = 72; cv.height = 72;
      var dot = document.createElement('span'); dot.className = 'dot';
      b.appendChild(chSpan); b.appendChild(cv); b.appendChild(dot);
      (function (index) { b.addEventListener('click', function () { selectCell(index, true); }); })(idx);
      cellsEl.appendChild(b);
      c.el = b; c.canvas = cv;
    });
    gridEl.appendChild(frag);
  }

  function refreshCellVisual(c) {
    var g = effectiveGlyph(c.char);
    var sel = state.cells[state.cur] === c;
    c.el.classList.toggle('done', !!g);
    c.el.classList.toggle('sel', sel);
    drawGlyphInto(c.canvas, g, sel ? cssVar('--on-key') : cssVar('--text'));
  }
  function refresh() {
    var onKey = cssVar('--on-key'), textCol = cssVar('--text');
    for (var i = 0; i < state.cells.length; i++) {
      var c = state.cells[i];
      var g = effectiveGlyph(c.char);
      var sel = i === state.cur;
      c.el.classList.toggle('done', !!g);
      c.el.classList.toggle('sel', sel);
      drawGlyphInto(c.canvas, g, sel ? onKey : textCol);
    }
    updateProgress();
    updateFontReady();
  }

  function updateProgress() {
    var n = glyphCounts();
    var total = state.cells.length;
    $('doneN').textContent = n.total;
    $('progBar').style.width = (100 * n.total / total) + '%';
    $('progBarWrap').setAttribute('aria-valuenow', n.total);
    var note;
    if (n.total === 0) note = '쓴 칸은 채워집니다';
    else if (n.total === total) note = '모두 완성! 글꼴 탭에서 .ttf로 만드세요';
    else if (n.photo && !n.canvas) note = '사진에서 ' + n.photo + '자 가져옴';
    else if (n.photo) note = '화면 ' + n.canvas + '자 · 사진 ' + n.photo + '자';
    else note = (total - n.total) + '칸 남았습니다';
    $('progNote').textContent = note;
    Object.keys(groupCells).forEach(function (grp) {
      var arr = groupCells[grp], done = 0;
      for (var i = 0; i < arr.length; i++) if (effectiveGlyph(arr[i].char)) done++;
      var el = gridEl.querySelector('.sec-count[data-group="' + grp + '"]');
      if (el) el.textContent = done + '/' + arr.length;
    });
  }

  function updateFontReady() {
    var n = glyphCounts();
    var el = $('fontReady');
    if (n.total === 0) el.textContent = '아직 쓴 글자가 없습니다 — 쓰기 탭에서 쓰거나 사진 변환으로 올려 주세요.';
    else {
      var s = '지금 ' + n.total + ' / 123자 준비됨';
      if (n.photo) s += ' · 사진에서 ' + n.photo + '자';
      if (n.canvas) s += ' · 화면에서 ' + n.canvas + '자';
      if (n.total < 123) s += ' · 빠진 칸의 자모가 쓰인 음절은 글꼴에서 빠집니다';
      el.textContent = s;
    }
    if (!buildBusy) $('btnBuild').disabled = (n.total === 0);
  }

  /* ---------------- editor header & pad ---------------- */
  var padLine = function (ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

  function updateEditorHeader() {
    var c = state.cells[state.cur];
    $('curChar').textContent = c.char;
    $('curMeta').textContent = GROUP_SHORT[c.group] + ' ' + (c.idxInGroup + 1) + '/' + c.groupLen;
    var hint;
    if (c.kind === 'jamo') hint = '칸 가운데 십자선에 맞춰 자모를 크게 한 번 쓰세요. 만년필·붓은 빠르게 그으면 가늘고, 천천히 누르면 굵어집니다.';
    else if (c.kind === 'latin') hint = '점선(위: 대문자 높이 · 가운데: x높이)과 실선(기준선)에 맞춰 쓰세요. 내려가는 글자는 기준선 아래로.';
    else if (c.kind === 'digit') hint = '아래 기준선에 맞춰 숫자를 한 칸에 하나씩 쓰세요.';
    else hint = '아래 기준선에 맞춰 문장부호를 쓰세요.';
    $('padHint').textContent = hint;
  }

  function drawPad() {
    var c = state.cells[state.cur];
    var ctx = padCtx;
    ctx.clearRect(0, 0, PAD, PAD);
    var guide = cssVar('--guide'), solid = cssVar('--guide-solid');
    // 가이드는 패드 가장자리에서 안쪽으로 18px 들어온 곳까지 그린다(왼쪽 끝을 스치지 않고 쓰도록)
    var cssW = (pad && pad.getBoundingClientRect) ? pad.getBoundingClientRect().width : 0;
    var ins = cssW > 0 ? Math.round(Math.min(PAD * 0.09, (18 / cssW) * PAD)) : Math.round(PAD * 0.06);
    ctx.save();
    if (c.kind === 'jamo') {
      ctx.strokeStyle = guide; ctx.lineWidth = 2; ctx.setLineDash([8, 10]);
      padLine(ctx, PAD / 2, ins, PAD / 2, PAD - ins);
      padLine(ctx, ins, PAD / 2, PAD - ins, PAD / 2);
      ctx.setLineDash([]);
      ctx.fillStyle = guide; ctx.beginPath(); ctx.arc(PAD / 2, PAD / 2, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      var lat = ENG.latin;
      ctx.strokeStyle = guide; ctx.lineWidth = 2; ctx.setLineDash([9, 9]);
      if (lat) {
        if (c.kind === 'latin') {
          padLine(ctx, ins, lat.capHeightV * PAD, PAD - ins, lat.capHeightV * PAD);
          padLine(ctx, ins, lat.xHeightV * PAD, PAD - ins, lat.xHeightV * PAD);
        } else if (c.kind === 'digit') {
          padLine(ctx, ins, lat.capHeightV * PAD, PAD - ins, lat.capHeightV * PAD);
        }
        ctx.setLineDash([]);
        ctx.strokeStyle = solid; ctx.lineWidth = 2.5;
        padLine(ctx, ins, lat.baselineV * PAD, PAD - ins, lat.baselineV * PAD);
      }
    }
    ctx.restore();

    var strokes = state.strokes[c.char] || [];
    if (strokes.length) {
      HW.stroke.drawStrokes(ctx, strokes, PAD, cssVar('--text'), state.thickness);
    } else if (state.importedGlyphs[c.char]) {
      ctx.save(); ctx.globalAlpha = 0.3;
      paintGlyph(ctx, PAD, state.importedGlyphs[c.char], cssVar('--quiet'));
      ctx.restore();
    }
  }

  function selectCell(i, scroll) {
    state.cur = (i + state.cells.length) % state.cells.length;
    updateEditorHeader(); refresh(); drawPad();
    if (scroll) {
      var ed = $('editor');
      if (ed && ed.scrollIntoView) ed.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------------- pointer writing ---------------- */
  /* 한 번에 포인터 하나(activePointerId)만 획을 그린다.
     두 번째 손가락·손바닥이 닿아도 pointerdown 을 무시하고, move/up/cancel 은
     그 포인터의 이벤트만 받는다(예전에는 다른 포인터 좌표가 섞여 대각선으로 튀었다). */
  var drawing = null;          // 현재 획 { ch, stroke, lastT, speed, pressure, pointerId, rect }
  var activePointerId = null;
  var STROKE_MIN_STEP = 0.004;

  function padRectNow() {
    var r = pad.getBoundingClientRect();
    return { left: r.left, top: r.top, width: Math.max(1, r.width), height: Math.max(1, r.height) };
  }
  function normPadPoint(e, rect) {
    var r = rect || padRectNow();
    var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    return { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
  }
  function pressureOf(e) {
    // 스타일러스는 실제 필압(0~1)을 쓰고, 손가락·마우스는 중립값 0.5(굵기 계수 1.0)
    if (e.pointerType === 'pen' && typeof e.pressure === 'number' && e.pressure > 0.02) {
      return Math.min(1, e.pressure);
    }
    return 0.5;
  }
  function bindPadEvents() {
    // 앱/WebView가 패드 위의 터치를 스와이프·스크롤 제스처로 가져가지 않도록 막는다.
    // 필기 입력은 아래 pointer 이벤트로 처리되므로 여기서는 전파만 막는다.
    function blockGesture(e) {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    }
    pad.addEventListener('touchstart', blockGesture, { passive: false });
    pad.addEventListener('touchmove', blockGesture, { passive: false });
    pad.addEventListener('touchend', blockGesture, { passive: false });
    pad.addEventListener('touchcancel', blockGesture, { passive: false });
    pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    pad.addEventListener('pointerdown', function (e) {
      if (activePointerId !== null) return;                     // 이미 그리는 포인터가 있으면 무시(멀티터치·손바닥)
      if (e.pointerType === 'mouse' && e.button > 0) return;
      e.preventDefault();
      activePointerId = e.pointerId;
      var rect = padRectNow();                                   // 획이 끝날 때까지 이 좌표계로 고정한다
      try { pad.setPointerCapture(e.pointerId); } catch (err) {}
      var p = normPadPoint(e, rect);
      var pr = pressureOf(e);
      var w = HW.stroke.pointWidth(state.tool, pr, 0);
      var ch = state.cells[state.cur].char;
      if (!state.strokes[ch]) state.strokes[ch] = [];
      var st = { tool: state.tool, points: [{ x: p.x, y: p.y, w: w }] };
      state.strokes[ch].push(st);
      drawing = { ch: ch, stroke: st, lastT: (e.timeStamp || performance.now()), speed: 0, pressure: pr, pointerId: e.pointerId, rect: rect };
      drawPad();
    });
    pad.addEventListener('pointermove', function (e) {
      if (!drawing || e.pointerId !== activePointerId) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) { endStroke(e); return; }
      // 일부 안드로이드 웹뷰가 취소 순간에 보내는 (0,0) 좌표는 버린다.
      if (e.clientX === 0 && e.clientY === 0 && drawing.rect.left > 1) return;
      e.preventDefault();
      var p = normPadPoint(e, drawing.rect);
      var pts = drawing.stroke.points, last = pts[pts.length - 1];
      var d = Math.hypot(p.x - last.x, p.y - last.y);
      if (d < STROKE_MIN_STEP) return;
      var now = e.timeStamp || performance.now();
      var dt = Math.max(1, now - drawing.lastT);
      // 비정상 점프 가드: 사람 손으로는 나올 수 없는 한 이벤트 이동은 버린다.
      if (d > 0.3 && d / dt > 0.25) return;
      var inst = d / dt;                                         // 셀 / ms
      if (pts.length === 1) drawing.speed = inst;                 // 첫 이동은 측정값 그대로
      else drawing.speed = drawing.speed * 0.5 + inst * 0.5;     // 이후 속도 평활(EMA)
      var pr = pressureOf(e);
      drawing.pressure = pr;
      var w = HW.stroke.pointWidth(drawing.stroke.tool, pr, drawing.speed);
      if (pts.length === 1) {
        // 첫 점의 굵기도 첫 이동 속도로 다시 잡는다(빠르게 휙 그을 때 시작점이 뭉치지 않게)
        pts[0].w = w;
      } else {
        w = last.w * 0.5 + w * 0.5;                              // 굵기 변화 완만하게
      }
      pts.push({ x: p.x, y: p.y, w: w });
      drawing.lastT = now;
      drawPad();
    });
    pad.addEventListener('pointerup', endStroke);
    pad.addEventListener('pointercancel', endStroke);
    pad.addEventListener('lostpointercapture', function (e) {
      if (drawing && e.pointerId === activePointerId) endStroke(e);
    });
    pad.addEventListener('pointerleave', function (e) {
      if (!drawing || e.pointerId !== activePointerId) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) endStroke(e);
    });
    // 패드 밖에서 손을 뗐거나 앱이 가려져도 그리던 획을 깔끔히 마무리한다.
    window.addEventListener('pointerup', endStroke);
    window.addEventListener('pointercancel', endStroke);
    window.addEventListener('blur', function () { if (drawing) endStroke(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && drawing) endStroke(); });
  }
  function endStroke(e) {
    if (!drawing) return;
    if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
    var d = drawing; drawing = null; activePointerId = null;
    try { if (pad.releasePointerCapture && pad.hasPointerCapture && pad.hasPointerCapture(d.pointerId)) pad.releasePointerCapture(d.pointerId); } catch (err) {}
    if (d.stroke.points.length === 1) d.stroke.points[0].w = Math.max(d.stroke.points[0].w, 0.024);
    recomputeGlyph(d.ch); saveStrokes(d.ch);
    refresh(); drawPad(); markGlyphsChanged();
  }

  /* ---------------- glyph recompute & storage ---------------- */
  function recomputeGlyph(ch) {
    var s = state.strokes[ch];
    var g = null;
    if (s && s.length) {
      try { g = HW.stroke.strokesToGlyph(s, { tolerance: 1.2, thickRadius: 1, size: 256, widthScale: state.thickness }); } catch (e) { g = null; }
    }
    if (g && g.contours && g.contours.length) state.canvasGlyphs[ch] = g;
    else delete state.canvasGlyphs[ch];
  }
  function saveStrokes(ch) {
    try {
      if (state.strokes[ch] && state.strokes[ch].length) localStorage.setItem(LS.stroke + ch, JSON.stringify(state.strokes[ch]));
      else localStorage.removeItem(LS.stroke + ch);
    } catch (e) {}
  }
  function restoreSaved() {
    try {
      var th = parseFloat(localStorage.getItem(LS.thick));
      if (isFinite(th) && th >= 0.5 && th <= 2) state.thickness = th;
      var pfx = LS.stroke;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf(pfx) !== 0) continue;
        var ch = k.slice(pfx.length);
        if (!cellByChar[ch]) continue;
        try {
          var arr = JSON.parse(localStorage.getItem(k));
          if (Array.isArray(arr) && arr.length && arr[0] && Array.isArray(arr[0].points)) state.strokes[ch] = arr;
        } catch (e) {}
      }
      var nm = localStorage.getItem(LS.name);
      if (nm) $('familyName').value = nm;
      var pv = localStorage.getItem(LS.preview);
      if (pv) { state.previewText = pv; $('previewInput').value = pv; }
    } catch (e) {}
  }
  /* 스트로크가 있는 모든 칸의 글리프를 다시 만든다(복원 직후 · 굵기 조절을 바꿧을 때).
     한 번에 몇 칸씩 나눠 처리해 화면이 멎지 않게 한다. */
  var recomputeToken = 0;
  function recomputeAllGlyphs() {
    var token = ++recomputeToken;
    var q = Object.keys(state.strokes).filter(function (ch) { return !!cellByChar[ch]; });
    if (!q.length) { updateProgress(); updateFontReady(); drawPad(); return; }
    var i = 0;
    (function step() {
      if (token !== recomputeToken) return;
      var n = 0;
      while (i < q.length && n < 4) {
        var ch = q[i++]; recomputeGlyph(ch);
        var c = cellByChar[ch];
        if (c) refreshCellVisual(c);
        n++;
      }
      updateProgress(); updateFontReady();
      if (i < q.length) setTimeout(step, 0);
      else { drawPad(); }
    })();
  }
  function pumpRestore() { recomputeAllGlyphs(); }

  /* ---------------- thickness (굵기 조절) ---------------- */
  function updateThickUI() {
    var seg = $('thickSeg');
    if (!seg) return;
    Array.prototype.forEach.call(seg.children, function (b) {
      var on = Math.abs(parseFloat(b.dataset.thick) - state.thickness) < 0.001;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function setThickness(scale, skipSave) {
    scale = parseFloat(scale);
    if (!isFinite(scale) || scale < 0.5 || scale > 2) scale = 1.0;
    if (Math.abs(scale - state.thickness) < 0.001) { updateThickUI(); return; }
    state.thickness = scale;
    if (!skipSave) { try { localStorage.setItem(LS.thick, String(scale)); } catch (e) {} }
    updateThickUI();
    recomputeAllGlyphs();   // 이미 쓴 획도 새 굵기로 다시 그린다(그리기·글리프 생성 모두에 곱해짐)
    refresh(); drawPad(); markGlyphsChanged();
  }
  function markGlyphsChanged() {
    if (state.font) {
      state.fontStale = true;
      setBuildNote('글자가 바뀌었어요. 아래 "글꼴 만들기"를 다시 눌러 최신 글자로 만들어 주세요.', true);
    }
    updateFontReady();
  }

  /* ---------------- edit actions ---------------- */
  function undoStroke() {
    var ch = state.cells[state.cur].char, s = state.strokes[ch];
    if (!s || !s.length) { toast('지울 획이 없습니다.'); return; }
    s.pop();
    if (!s.length) delete state.strokes[ch];
    recomputeGlyph(ch); saveStrokes(ch);
    refresh(); drawPad(); markGlyphsChanged();
  }
  function clearCell() {
    var ch = state.cells[state.cur].char;
    var had = !!(state.strokes[ch] || state.canvasGlyphs[ch] || state.importedGlyphs[ch]);
    delete state.strokes[ch]; delete state.canvasGlyphs[ch]; delete state.importedGlyphs[ch];
    saveStrokes(ch);
    refresh(); drawPad();
    if (had) markGlyphsChanged();
  }
  function openConfirm() { state.confirmClear = true; $('confirmBar').hidden = false; }
  function closeConfirm() { state.confirmClear = false; $('confirmBar').hidden = true; }
  function clearAll() {
    state.strokes = {}; state.canvasGlyphs = {}; state.importedGlyphs = {};
    state.photo = null;
    try {
      var del = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(LS.stroke) === 0) del.push(k); }
      del.forEach(function (key) { localStorage.removeItem(key); });
    } catch (e) {}
    $('photoResultCard').hidden = true;
    hidePhotoErr();
    $('photoStatus').textContent = '사진을 고르면 4모서리 마커로 정렬하고 123칸을 자동으로 찾습니다.';
    refresh(); drawPad(); markGlyphsChanged();
    toast('모두 비웠습니다.');
  }

  /* ---------------- toolbar ---------------- */
  function buildToolbar() {
    var bar = $('toolBar'); bar.innerHTML = '';
    HW.stroke.TOOLS.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tool'; b.dataset.tool = t.id;
      b.setAttribute('aria-pressed', t.id === state.tool ? 'true' : 'false');
      b.textContent = t.label;
      b.addEventListener('click', function () {
        state.tool = t.id;
        Array.prototype.forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', x.dataset.tool === t.id ? 'true' : 'false'); });
      });
      bar.appendChild(b);
    });
  }

  /* ---------------- photo import ---------------- */
  function setPhotoStatus(t) { $('photoStatus').textContent = t; }
  function showPhotoErr(msg) { $('photoErrCard').hidden = false; $('photoErrText').textContent = msg; }
  function hidePhotoErr() { $('photoErrCard').hidden = true; }

  function drawPhotoOverlay(ctx, res, meta) {
    if (!res || !res.ok || !res.homography) return;
    var W = ctx.canvas.width;
    var lw = Math.max(1.4, W / 800);
    var Hm = res.homography;
    function P(x, y) { return HW.photo.applyH(Hm, x, y); }
    function poly(pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
    ctx.save();
    // 123칸 격자
    ctx.strokeStyle = 'rgba(255,50,50,.42)'; ctx.lineWidth = lw;
    meta.cells.forEach(function (cell) {
      poly([P(cell.x, cell.y), P(cell.x + cell.w, cell.y), P(cell.x + cell.w, cell.y + cell.h), P(cell.x, cell.y + cell.h)]);
      ctx.stroke();
    });
    // 전체 격자 외곽
    var g = meta.grid;
    poly([P(g.x0, g.y0), P(g.x0 + g.pitch_x * g.cols, g.y0), P(g.x0 + g.pitch_x * g.cols, g.end_y), P(g.x0, g.end_y)]);
    ctx.strokeStyle = 'rgba(255,30,30,.95)'; ctx.lineWidth = lw * 2.2; ctx.stroke();
    // 네 모서리 마커
    (res.align.markers || []).forEach(function (m) {
      if (m.x === undefined || m.y === undefined) return;
      var r = Math.max(14, W / 100);
      ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = lw * 3.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,30,30,.95)'; ctx.lineWidth = lw * 1.8; ctx.stroke();
    });
    ctx.restore();
  }

  function redrawPhotoCanvas() {
    var ph = state.photo; if (!ph) return;
    var out = $('photoPreview'), raw = ph.rawCanvas;
    if (out.width !== raw.width) out.width = raw.width;
    if (out.height !== raw.height) out.height = raw.height;
    var ctx = out.getContext('2d');
    ctx.drawImage(raw, 0, 0);
    if (ph.showOverlay) drawPhotoOverlay(ctx, ph.result, window.HW_TEMPLATE_META);
  }

  function renderPhotoResult() {
    var ph = state.photo;
    if (!ph) { $('photoResultCard').hidden = true; return; }
    var res = ph.result, st = res.stats, al = res.align || {};
    function tag(kind, text) { return '<span class="tag ' + kind + '"><i></i>' + esc(text) + '</span>'; }
    var tags = [];
    if (res.method === 'markers') tags.push(tag('ok', '마커 4점 정렬'));
    else tags.push(tag('warn', '외곽 프레임 대체 정렬 · 정밀도 낮음'));
    if (al.sizeOk === false) tags.push(tag('warn', '마커 크기 비 불일치'));
    if (al.pageInFrame === false) tags.push(tag('bad', '페이지 일부가 사진 밖'));
    tags.push(tag(st.empty === 0 ? 'ok' : 'warn', '글자 ' + st.extracted + ' / ' + st.cells + (st.empty ? ' · 빈 칸 ' + st.empty : '')));
    tags.push(tag('', '처리 ' + st.ms + ' ms'));
    $('photoTags').innerHTML = tags.join('');

    var empties = res.cells.filter(function (c) { return c.empty; }).map(function (c) { return c.char; });
    var ee = $('photoEmpty');
    if (empties.length) {
      var shown = empties.slice(0, 24).join(' ');
      ee.textContent = '빈 칸으로 남은 글자 ' + empties.length + '자: ' + shown + (empties.length > 24 ? ' …' : '') + ' — 아주 연하게 썼거나 비어 있습니다. 화면에서 직접 쓰거나 다시 찍어 주세요.';
      ee.hidden = false;
    } else ee.hidden = true;

    $('btnOverlayToggle').setAttribute('aria-pressed', ph.showOverlay ? 'true' : 'false');
    $('photoLegend').hidden = !ph.showOverlay;
    redrawPhotoCanvas();
    $('photoResultCard').hidden = false;
  }

  var photoBusy = false;
  async function handlePhotoFile(file) {
    if (photoBusy) return;
    var meta = window.HW_TEMPLATE_META;
    if (!meta) { toast('템플릿 정보를 찾지 못했습니다.'); return; }
    photoBusy = true;
    hidePhotoErr();
    $('photoResultCard').hidden = true;
    setPhotoStatus('사진을 불러오는 중…');
    var img = new Image();
    var url = URL.createObjectURL(file);
    try {
      await new Promise(function (res, rej) { img.onload = res; img.onerror = function () { rej(new Error('load')); }; img.src = url; });
    } catch (e) {
      try { URL.revokeObjectURL(url); } catch (e2) {}
      photoBusy = false;
      setPhotoStatus('사진을 열 수 없습니다.');
      showPhotoErr('사진을 열 수 없습니다. 다른 사진을 골라 주세요.');
      return;
    }
    try { URL.revokeObjectURL(url); } catch (e2) {}
    var conv = HW.photo.imageToImageData(img, 2600);
    setPhotoStatus('네 모서리 마커를 찾아 정렬하는 중…');
    await sleep(50);
    var res = null;
    try {
      res = HW.photo.extract(conv.imageData, meta, { tolerance: 1.2, thickRadius: 1, cellSize: 256 });
    } catch (err) {
      photoBusy = false;
      setPhotoStatus('사진을 처리하지 못했습니다.');
      showPhotoErr('사진을 처리하지 못했습니다: ' + (err && err.message ? err.message : err));
      return;
    }
    if (!res || !res.ok) {
      photoBusy = false;
      setPhotoStatus('사진에서 템플릿을 찾지 못했습니다.');
      var reasonTxt = { markers_not_found: '네 모서리 검은 마커 4개를 찾지 못했습니다.', markers_no_quad: '네 모서리 마커의 위치를 알아보지 못했습니다.', no_content: '종이 위에서 글자를 찾지 못했습니다.' }[(res && res.reason) || ''] || '템플릿을 찾지 못했습니다.';
      showPhotoErr('사진에서 종이 템플릿을 찾지 못했습니다 — ' + reasonTxt);
      return;
    }
    state.photo = { result: res, rawCanvas: conv.canvas, showOverlay: true };
    state.importedGlyphs = res.glyphs;
    renderPhotoResult();
    refresh(); drawPad(); markGlyphsChanged();
    setPhotoStatus('정렬·분할 완료 — 사진 위 빨간 격자가 찾아낸 123칸입니다.');
    toast('글자 ' + res.stats.extracted + '자를 사진에서 찾았습니다.');
    var prc = $('photoResultCard');
    if (prc && prc.scrollIntoView) prc.scrollIntoView({ behavior: 'smooth', block: 'start' });
    photoBusy = false;
  }


  /* ---------------- font build & preview ---------------- */
  var buildBusy = false, pvSeq = 0;
  function setBuildNote(text, isWarn) {
    var el = $('buildNote');
    if (!text) { el.hidden = true; el.textContent = ''; el.classList.remove('warn'); return; }
    el.textContent = text; el.hidden = false; el.classList.toggle('warn', !!isWarn);
  }
  async function applyPreviewFont(url) {
    var fam = 'HWPreview' + (++pvSeq);
    state.pvFamily = fam;
    $('hwFontFace').textContent = '@font-face{font-family:"' + fam + '";src:url("' + url + '");font-display:block;}';
    $('pvText').style.fontFamily = '"' + fam + '", Pretendard, system-ui, sans-serif';
    try { await document.fonts.load('32px "' + fam + '"', state.previewText || '가나다'); } catch (e) {}
  }
  function renderPreview() {
    var t = $('pvText');
    t.textContent = state.previewText || ' ';
    t.style.fontSize = state.pvSize + 'px';
  }
  async function buildFont() {
    if (buildBusy) return null;
    var glyphs = collectGlyphs();
    var total = Object.keys(glyphs).length;
    if (!total) { toast('먼저 글자를 쓰거나 사진을 변환해 주세요.'); return null; }
    var family = (($('familyName').value || '').trim() || '내 손글씨').slice(0, 30);
    buildBusy = true;
    var buildBtn = $('btnBuild'), label = $('btnBuildLabel'), oldLabel = label.textContent;
    label.textContent = '글꼴 만드는 중…'; buildBtn.disabled = true; buildBtn.setAttribute('aria-busy', 'true');
    await nextTick();
    var t0 = performance.now();
    var res = null;
    try {
      res = ENG.buildFontFromGlyphs(glyphs, { familyName: family, styleName: 'Regular', version: '1.000' });
    } catch (err) {
      buildBusy = false; label.textContent = oldLabel; buildBtn.removeAttribute('aria-busy');
      updateFontReady();
      setBuildNote('글꼴을 만들지 못했습니다: ' + (err && err.message ? err.message : err), true);
      return null;
    }
    var ms = Math.round(performance.now() - t0);
    var bytes = res.bytes;
    var blob = new Blob([bytes], { type: 'font/ttf' });
    if (state.font && state.font.url) { try { URL.revokeObjectURL(state.font.url); } catch (e) {} }
    var url = URL.createObjectURL(blob);
    state.font = { bytes: bytes, stats: res.stats, glyphCount: res.glyphCount, family: family, ms: ms, url: url };
    state.fontStale = false;

    var dl = $('btnDownload');
    dl.href = url;
    dl.download = family.replace(/[\\/:*?"<>|]/g, '_') + '.ttf';

    var st = res.stats;
    var sizeTxt = bytes.length < 1048576 ? Math.max(1, Math.round(bytes.length / 1024)) + ' KB' : (bytes.length / 1048576).toFixed(2) + ' MB';
    $('resStats').innerHTML = '글리프 <b>' + res.glyphCount.toLocaleString() + '</b>개 · 한글 <b>' + st.syllables.toLocaleString() +
      '</b>자 · <b>' + sizeTxt + '</b> · 빌드 ' + ms + ' ms';

    if (st.missing.length) {
      var m = st.missing.slice(0, 28).join(' ') + (st.missing.length > 28 ? ' …' : '');
      setBuildNote('쓰지 않은 칸 ' + st.missing.length + '자(' + m + ') — 이 자모가 쓰인 음절은 글꼴에서 빠집니다.', true);
    } else {
      setBuildNote('', false);
    }

    $('fontResult').hidden = false;
    await applyPreviewFont(url);
    renderPreview();
    buildBusy = false;
    label.textContent = oldLabel; buildBtn.removeAttribute('aria-busy');
    updateFontReady();
    var fr = $('fontResult');
    if (fr && fr.scrollIntoView) fr.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return state.font;
  }

  function saveName() { try { localStorage.setItem(LS.name, $('familyName').value || ''); } catch (e) {} }
  function savePreview() { try { localStorage.setItem(LS.preview, state.previewText || ''); } catch (e) {} }

  /* ---------------- tabs ---------------- */
  function showTab(name) {
    state.tab = name;
    ['write', 'photo', 'template', 'font'].forEach(function (t) {
      var on = t === name;
      $('tab-' + t).setAttribute('aria-selected', on ? 'true' : 'false');
      $('p-' + t).hidden = !on;
    });
    if (name === 'write') drawPad();
    updateFontReady();
    window.scrollTo(0, 0);
  }

  /* ---------------- events & init ---------------- */
  function bindEvents() {
    ['write', 'photo', 'template', 'font'].forEach(function (t) {
      $('tab-' + t).addEventListener('click', function () { showTab(t); });
    });
    $('btnPrev').addEventListener('click', function () { selectCell(state.cur - 1); });
    $('btnNext').addEventListener('click', function () { selectCell(state.cur + 1); });
    $('btnUndo').addEventListener('click', undoStroke);
    $('btnClearCell').addEventListener('click', clearCell);
    var thickSeg = $('thickSeg');
    if (thickSeg) Array.prototype.forEach.call(thickSeg.children, function (b) {
      b.addEventListener('click', function () { setThickness(b.dataset.thick); });
    });
    $('btnClearAll').addEventListener('click', function () { if (!state.confirmClear) openConfirm(); });
    $('btnConfirmNo').addEventListener('click', closeConfirm);
    $('btnConfirmYes').addEventListener('click', function () { clearAll(); closeConfirm(); });

    $('photoInput').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      try { e.target.value = ''; } catch (err) {}
      if (f) handlePhotoFile(f);
    });
    $('btnPhotoBuild').addEventListener('click', function () { showTab('font'); buildFont(); });
    $('btnGridBuild').addEventListener('click', function () {
      var n = glyphCounts().total;
      showTab('font');
      if (n > 0) buildFont();
      else toast('아직 쓴 글자가 없습니다. 먼저 글자를 쓰거나 사진을 변환해 주세요.');
    });
    $('btnPhotoToWrite').addEventListener('click', function () { showTab('write'); toast('칸을 다시 쓰면 그 칸만 새 글자로 덮어씁니다.'); });
    $('btnOverlayToggle').addEventListener('click', function () {
      if (!state.photo) return;
      state.photo.showOverlay = !state.photo.showOverlay;
      renderPhotoResult();
    });

    $('btnBuild').addEventListener('click', function () { buildFont(); });
    $('familyName').addEventListener('input', debounce(saveName, 500));
    $('familyName').addEventListener('change', function () {
      saveName();
      var fam = (($('familyName').value || '').trim() || '내 손글씨').slice(0, 30);
      if (state.font && fam !== state.font.family) buildFont();
    });
    $('previewInput').addEventListener('input', function () {
      state.previewText = $('previewInput').value;
      renderPreview(); debounceSavePreview();
    });
    Array.prototype.forEach.call($('pvChips').children, function (b) {
      b.addEventListener('click', function () {
        $('previewInput').value = b.dataset.text;
        state.previewText = b.dataset.text;
        renderPreview(); savePreview();
      });
    });
    Array.prototype.forEach.call($('sizeSeg').children, function (b) {
      b.addEventListener('click', function () {
        state.pvSize = parseInt(b.dataset.size, 10) || 28;
        Array.prototype.forEach.call($('sizeSeg').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderPreview();
      });
    });
  }
  var debounceSavePreview = debounce(savePreview, 500);

  function init() {
    pad = $('pad'); padCtx = pad.getContext('2d'); gridEl = $('cellGrid');
    state.pvSize = 28;
    buildGrid(); buildToolbar();
    bindPadEvents();
    bindEvents();
    restoreSaved();
    updateEditorHeader(); updateThickUI(); refresh(); drawPad();
    pumpRestore();
    renderPreview();
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', function () {
      refresh(); drawPad(); if (state.photo) redrawPhotoCanvas();
    });
  }

  // 테스트/디버그 훅
  window.HWApp = {
    state: state,
    selectCell: selectCell, showTab: showTab, buildFont: buildFont, handlePhotoFile: handlePhotoFile,
    setThickness: setThickness, activePointerId: function () { return activePointerId; }, drawing: function () { return drawing; },
    setStrokes: function (ch, strokes) {
      state.strokes[ch] = strokes.slice();
      recomputeGlyph(ch); saveStrokes(ch);
      refresh(); drawPad(); markGlyphsChanged();
    },
    counts: glyphCounts,
    refresh: function () { refresh(); drawPad(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
