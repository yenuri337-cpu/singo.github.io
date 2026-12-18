/* ============================================================================
 * stroke_tools.js — 경로 A: 캔버스에 직접 쓴 필기 스트로크 → 글리프 (순수 JS)
 *
 *   · 스트로크 데이터: [{ tool:'fountain'|'brush'|'pen', points:[{x,y,w}...] }]
 *       x,y = 셀 정규화 좌표 [0,1] (y 아래),  w = 그 점에서의 획 굵기(셀 대비, 예 0.03)
 *   · 만년필/붓은 압력(펜 입력)과 속도에 따라 w 가 변한다(UI 에서 계산) → 가변 굵기 스트로크
 *   · 256×256 오프스크린 캔버스에 원+사각 리본으로 래스터화 → 알파 마스크
 *   · 마스크 → HW.engine.glyphFromMask (Marching Squares + DP + 평활화) → 정규화 글리프
 *   · 받침용 thick 변형(1px 팽창)도 함께 만든다.
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});

  var TOOLS = [
    { id: 'fountain', label: '만년필', base: 0.026, pressureGain: 0.75, speedThin: 0.30 },
    { id: 'brush', label: '붓', base: 0.048, pressureGain: 1.05, speedThin: 0.35 },
    { id: 'pen', label: '펜', base: 0.030, pressureGain: 0.0, speedThin: 0.0 }
  ];
  var TOOL_MAP = {};
  TOOLS.forEach(function (t) { TOOL_MAP[t.id] = t; });

  /**
   * 한 점의 획 굵기(셀 대비 비율). pressure: 0..1 (마우스는 0.5), speed: 셀/ms (지나치게 빠르면 가늘게)
   */
  function pointWidth(toolId, pressure, speedPerCellPerMs) {
    var t = TOOL_MAP[toolId] || TOOL_MAP.pen;
    var p = (pressure === undefined || pressure === null) ? 0.5 : Math.max(0, Math.min(1, pressure));
    var w = t.base * (1 - t.pressureGain * 0.5 + t.pressureGain * p);
    if (t.speedThin > 0) {
      var s = Math.max(0, Math.min(1, (speedPerCellPerMs || 0) / 0.006)); // 0.006 셀/ms ≈ 빠른 필기
      w *= (1 - t.speedThin * 0.5 * (1 - s));
    }
    return Math.max(0.008, Math.min(0.09, w));
  }

  /** 캔버스(2D ctx)에 스트로크를 그린다. size: 캔버스 한 변(px) */
  function drawStrokes(ctx, strokes, size, color) {
    ctx.save();
    ctx.fillStyle = color || '#101018';
    ctx.strokeStyle = color || '#101018';
    for (var si = 0; si < strokes.length; si++) {
      var st = strokes[si], pts = st.points;
      if (!pts || !pts.length) continue;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var r = Math.max(0.4, (p.w || 0.02) * size / 2);
        ctx.beginPath(); ctx.arc(p.x * size, p.y * size, r, 0, Math.PI * 2); ctx.fill();
        if (i > 0) {
          var q = pts[i - 1];
          var x1 = p.x * size, y1 = p.y * size, x2 = q.x * size, y2 = q.y * size;
          var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
          if (len < 0.01) continue;
          var nx = -dy / len, ny = dx / len;
          var r1 = Math.max(0.4, (p.w || 0.02) * size / 2), r2 = Math.max(0.4, (q.w || 0.02) * size / 2);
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
  function strokesToMask(strokes, size) {
    size = size || 256;
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, size, size);
    drawStrokes(ctx, strokes, size, '#000000');
    var img = ctx.getImageData(0, 0, size, size).data;
    var mask = new Uint8Array(size * size);
    for (var i = 0, p = 3; i < size * size; i++, p += 4) mask[i] = img[p] >= 128 ? 255 : 0;
    return mask;
  }

  /** 스트로크 → 정규화 글리프(+ 받침용 thick 변형) */
  function strokesToGlyph(strokes, opts) {
    opts = opts || {};
    var size = opts.size || 256;
    var tol = opts.tolerance === undefined ? 1.2 : opts.tolerance;
    var mask = strokesToMask(strokes, size);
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
    TOOLS: TOOLS, TOOL_MAP: TOOL_MAP,
    pointWidth: pointWidth, drawStrokes: drawStrokes, strokesToMask: strokesToMask, strokesToGlyph: strokesToGlyph
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.stroke;
})(typeof globalThis !== 'undefined' ? globalThis : this);
