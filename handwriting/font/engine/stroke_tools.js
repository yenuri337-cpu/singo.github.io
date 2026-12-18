/* ============================================================================
 * stroke_tools.js — 경로 A: 캔버스에 직접 쓴 필기 스트로크 → 글리프 (순수 JS)
 *
 *   · 스트로크 데이터: [{ tool:'fountain'|'brush'|'pen', points:[{x,y,w}...] }]
 *       x,y = 셀 정규화 좌표 [0,1] (y 아래),  w = 그 점에서의 획 굵기(셀 대비, 예 0.03)
 *   · w = 도구 기본 굵기 × 필압 계수 × 속도 계수.
 *       - 손가락 터치(e.pressure 0.5 고정)에서도 포인터 이동 속도만으로 굵기가 뚜렷하게 변한다.
 *       - 붓: 느리면 ~1.65x(두껍게 번짐) ↔ 빠르면 ~0.45x(가늘게) — 3배 이상 차이
 *       - 만년필: 느리면 ~1.35x ↔ 빠르면 ~0.65x — 약 2배 차이
 *       - 펜: 일정(1.0x)
 *       - 스타일러스(pen)에서 실제 e.pressure 가 들어오면 필압도 함께 반영한다.
 *   · 굵기 조절 배율(widthScale)은 여기에 곱하지 않고 그리기·글리프 생성 시점에 widthScale 로 곱한다
 *     → 설정을 바꾸면 이미 쓴 획도 같이 굵어지거나 얇아진다.
 *   · 획 끝은 drawStrokes 에서 자연스럽게 가늘어지는 테이퍼(끝 ~10% 구간)를 입힌다.
 *     (미리보기와 .ttf 글리프가 같은 drawStrokes 를 쓰므로 둘 다 똑같이 반영된다.)
 *   · 256×256 오프스크린 캔버스에 원+사각 리본으로 래스터화 → 알파 마스크
 *   · 마스크 → HW.engine.glyphFromMask (Marching Squares + DP + 평활화) → 정규화 글리프
 *   · 받침용 thick 변형(1px 팽창)도 함께 만든다.
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});

  /* pLo/pHi: 필압 0~1 에서의 굵기 계수(필압 0.5 = 1.0).
     slow/fast: 아주 느릴 때(0) ~ 아주 빠를 때(1) 굵기 계수. */
  var TOOLS = [
    { id: 'fountain', label: '만년필', base: 0.026, pLo: 0.78, pHi: 1.22, slow: 1.35, fast: 0.65 },
    { id: 'brush', label: '붓', base: 0.044, pLo: 0.55, pHi: 1.45, slow: 1.65, fast: 0.45 },
    { id: 'pen', label: '펜', base: 0.030, pLo: 1.00, pHi: 1.00, slow: 1.00, fast: 1.00 }
  ];
  var TOOL_MAP = {};
  TOOLS.forEach(function (t) { TOOL_MAP[t.id] = t; });

  /* 속도 구간(셀/ms): 이보다 느리면 최대 굵기, 이보다 빠르면 최소 굵기.
     0.0006 셀/ms ≈ 400px 패드에서 0.24px/ms(천천히 쓰는 속도), 0.0048 ≈ 1.9px/ms(빠른 휙). */
  var SPEED_LO = 0.0006, SPEED_HI = 0.0048;

  /* 획 끝 테이퍼: 끝에서부터 이 길이(셀 대비) 동안 굵기를 이 비율까지 줄인다. */
  var TAPER_LEN = 0.10, TAPER_MIN = 0.32;

  /**
   * 한 점의 획 굵기(셀 대비 비율). pressure: 0..1 (손가락·마우스는 0.5 중립), speed: 셀/ms
   * 굵기 조절 배율(widthScale)은 여기서 곱하지 않는다 — drawStrokes / strokesToGlyph 에서 곱한다.
   */
  function pointWidth(toolId, pressure, speedPerCellPerMs) {
    var t = TOOL_MAP[toolId] || TOOL_MAP.pen;
    var p = (pressure === undefined || pressure === null) ? 0.5 : Math.max(0, Math.min(1, pressure));
    var pf = t.pLo + (t.pHi - t.pLo) * p;                    // 필압 계수(0.5 → 1.0)
    var f = Math.max(0, Math.min(1, ((speedPerCellPerMs || 0) - SPEED_LO) / (SPEED_HI - SPEED_LO)));
    var fs = f * f * (3 - 2 * f);                            // 부드러운 S자 전환
    var sf = t.slow + (t.fast - t.slow) * fs;                // 속도 계수(느림 → slow, 빠름 → fast)
    var w = t.base * pf * sf;
    return Math.max(0.005, Math.min(0.12, w));
  }

  function sanitizeScale(widthScale) {
    return (typeof widthScale === 'number' && isFinite(widthScale) && widthScale > 0) ? widthScale : 1;
  }

  /**
   * 점별 유효 굵기(셀 대비, widthScale 반영 + 끝 테이퍼).
   * 끝에서부터 누적 길이가 TAPER_LEN 안에 드는 점의 굵기를 부드럽게 줄인다.
   */
  function effectiveWidths(pts, ws) {
    var n = pts.length;
    var out = new Array(n);
    for (var i = 0; i < n; i++) {
      var w = pts[i].w || 0.02;
      out[i] = Math.max(0.002, Math.min(0.3, w * ws));
    }
    if (n < 3) return out;
    var acc = 0;
    for (var j = n - 1; j >= 0; j--) {
      if (j < n - 1) acc += Math.hypot(pts[j + 1].x - pts[j].x, pts[j + 1].y - pts[j].y);
      if (acc > TAPER_LEN) break;
      var t = acc / TAPER_LEN;                 // 0(끝) → 1(테이퍼 시작)
      var s = t * t * (3 - 2 * t);
      out[j] *= (TAPER_MIN + (1 - TAPER_MIN) * s);
    }
    return out;
  }

  /** 캔버스(2D ctx)에 스트로크를 그린다. size: 캔버스 한 변(px), widthScale: 굵기 조절 배율 */
  function drawStrokes(ctx, strokes, size, color, widthScale) {
    var ws = sanitizeScale(widthScale);
    ctx.save();
    ctx.fillStyle = color || '#101018';
    ctx.strokeStyle = color || '#101018';
    for (var si = 0; si < strokes.length; si++) {
      var st = strokes[si], pts = st.points;
      if (!pts || !pts.length) continue;
      var ww = effectiveWidths(pts, ws);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var r = Math.max(0.4, ww[i] * size / 2);
        ctx.beginPath(); ctx.arc(p.x * size, p.y * size, r, 0, Math.PI * 2); ctx.fill();
        if (i > 0) {
          var q = pts[i - 1];
          var x1 = p.x * size, y1 = p.y * size, x2 = q.x * size, y2 = q.y * size;
          var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
          if (len < 0.01) continue;
          var nx = -dy / len, ny = dx / len;
          var r1 = Math.max(0.4, ww[i] * size / 2), r2 = Math.max(0.4, ww[i - 1] * size / 2);
          ctx.beginPath();
          ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
          ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
          ctx.lineTo(x2 - nx * r2, y2 - ny * r2);
          ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
          ctx.closePath(); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  /** 스트로크 → 이진 마스크(Uint8Array size×size, 0/255). 브라우저 캔버스 필요 */
  function strokesToMask(strokes, size, widthScale) {
    size = size || 256;
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, size, size);
    drawStrokes(ctx, strokes, size, '#000000', widthScale);
    var img = ctx.getImageData(0, 0, size, size).data;
    var mask = new Uint8Array(size * size);
    for (var i = 0, p = 3; i < size * size; i++, p += 4) mask[i] = img[p] >= 128 ? 255 : 0;
    return mask;
  }

  /** 스트로크 → 정규화 글리프(+ 받침용 thick 변형). opts.widthScale = 굵기 조절 배율 */
  function strokesToGlyph(strokes, opts) {
    opts = opts || {};
    var size = opts.size || 256;
    var tol = opts.tolerance === undefined ? 1.2 : opts.tolerance;
    var ws = sanitizeScale(opts.widthScale);
    var mask = strokesToMask(strokes, size, ws);
    var g = HW.engine.glyphFromMask(mask, size, size, { threshold: 128, tolerance: tol, minArea: 4 });
    if (!g.bbox) return null;
    g.thick = null;
    var r = opts.thickRadius === undefined ? 1 : opts.thickRadius;
    if (r > 0) {
      var dm = HW.engine.dilateMask(mask, size, size, 128, r);
      var th = HW.engine.glyphFromMask(dm, size, size, { threshold: 128, tolerance: tol, minArea: 4 });
      if (th.bbox) g.thick = th;
    }
    return g;
  }

  HW.stroke = {
    TOOLS: TOOLS, TOOL_MAP: TOOL_MAP, SPEED_LO: SPEED_LO, SPEED_HI: SPEED_HI,
    pointWidth: pointWidth, effectiveWidths: effectiveWidths,
    drawStrokes: drawStrokes, strokesToMask: strokesToMask, strokesToGlyph: strokesToGlyph
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.stroke;
})(typeof globalThis !== 'undefined' ? globalThis : this);
