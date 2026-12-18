/* ============================================================================
 * photo_import.js — 경로 B: 종이 템플릿 사진 → 글리프 123자 (순수 JS, 의존성 0)
 *
 *   1) 사진(축소본)에서 검은 사각형 마커 4개 검출 (연결요소 + 모양 필터 + 최대 넓이 사각형)
 *      · TL 마커만 크게(10mm) 인쇄되어 있어 방향(회전)까지 판별
 *   2) 4점 호모그래피: 템플릿 mm 좌표 → 사진 픽셀 좌표 (DLT, 8×8 가우스 소거)
 *   3) 셀별 256×256 양선형 샘플링 → G(녹색) 채널 휘도
 *   4) 배경 추정: 그레이 모폴로지 closing(최대→최소 필터) → D = 배경 − 휘도
 *      · 연한 하늘색 가이드선/테두리는 (a) 색 규칙(B>G, B>R)으로 제거 (b) 밝기 임계로도 배제
 *      · 라벨(글자 이름) 영역은 labelBox 로 명시 마스킹
 *   5) 셀별 상대 임계값: alpha = clamp(0.34 × p99.7(D), 28, 85) → 이진화
 *      → 소면적 연결요소 제거 → Marching Squares → DP 단순화 → 정규화 글리프
 *   6) 마커를 못 찾으면 내용(잉크) 외곽 프레임으로 대체 정렬(폴백)
 *
 *   제미나이 기술 토론(R1·R2)에서 채택:
 *      · G 채널 사용, 연한 하늘색 가이드 색 분리
 *      · 셀 내부 큰 창(≈64px) 기반 배경 추정(Bradley류 문제: 작은 창은 두꺼운 획 내부를 배경으로 오인)
 *      · 무게중심 가중 마커 중심, 4점 투영 변환으로 충분(±0.3~0.5mm 목표)
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});
  var S_CELL = 256;      // 셀 샘플 해상도
  var CLOSE_R = 12;      // closing 반경(px @256) — 획 폭(~6~16px)보다 충분히 큰 창

  /* ---------------- 유틸: 그레이스케일 / otsu ---------------- */
  function greenChannel(rgba, W, H) {
    var g = new Uint8Array(W * H);
    for (var i = 0, p = 0; i < W * H; i++, p += 4) g[i] = rgba[p + 1];
    return g;
  }
  function otsu(gray) {
    var hist = new Float64Array(256), n = gray.length;
    for (var i = 0; i < n; i++) hist[gray[i]]++;
    var sum = 0; for (var t = 0; t < 256; t++) sum += t * hist[t];
    var sumB = 0, wB = 0, maxVar = -1, thr = 128;
    for (var t2 = 0; t2 < 256; t2++) {
      wB += hist[t2]; if (wB === 0) continue;
      var wF = n - wB; if (wF === 0) break;
      sumB += t2 * hist[t2];
      var mB = sumB / wB, mF = (sum - sumB) / wF;
      var v = wB * wF * (mB - mF) * (mB - mF);
      if (v > maxVar) { maxVar = v; thr = t2; }
    }
    return thr;
  }

  /* ---------------- 연결 요소 (8-이웃) ---------------- */
  function connectedComponents(bin, W, H) {
    var labels = new Int32Array(W * H).fill(-1);
    var comps = [];
    var stack = new Int32Array(W * H);
    for (var s = 0; s < W * H; s++) {
      if (!bin[s] || labels[s] >= 0) continue;
      var id = comps.length;
      var top = 0; stack[top++] = s; labels[s] = id;
      var area = 0, minx = W, miny = H, maxx = 0, maxy = 0;
      var sumW = 0, sumWX = 0, sumWY = 0;
      while (top > 0) {
        var idx = stack[--top];
        var x = idx % W, y = (idx - x) / W;
        area++;
        if (x < minx) minx = x; if (x > maxx) maxx = x;
        if (y < miny) miny = y; if (y > maxy) maxy = y;
        var wx = bin.w ? bin.w[idx] : 1;
        sumW += wx; sumWX += wx * x; sumWY += wx * y;
        for (var dy = -1; dy <= 1; dy++) {
          var ny = y + dy; if (ny < 0 || ny >= H) continue;
          for (var dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            var nx = x + dx; if (nx < 0 || nx >= W) continue;
            var ni = ny * W + nx;
            if (bin[ni] && labels[ni] < 0) { labels[ni] = id; stack[top++] = ni; }
          }
        }
      }
      comps.push({ id: id, area: area, minx: minx, miny: miny, maxx: maxx, maxy: maxy,
                   bw: maxx - minx + 1, bh: maxy - miny + 1, sumW: sumW, sumWX: sumWX, sumWY: sumWY });
    }
    return { labels: labels, comps: comps };
  }

  /* ---------------- 호모그래피 (src→dst, 4점) ---------------- */
  // pts: [{x,y}, ...] (4개). 반환: 3×3 행렬(평탄 배열 9개, h[8]=1) src→dst
  function solveHomography(src, dst) {
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var X = src[i].x, Y = src[i].y, u = dst[i].x, v = dst[i].y;
      A.push([X, Y, 1, 0, 0, 0, -u * X, -u * Y]); b.push(u);
      A.push([0, 0, 0, X, Y, 1, -v * X, -v * Y]); b.push(v);
    }
    // 가우스 소거(부분 피벗)
    var n = 8;
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      if (Math.abs(A[piv][c]) < 1e-12) throw new Error('homography degenerate');
      var tmp = A[c]; A[c] = A[piv]; A[piv] = tmp;
      var tb = b[c]; b[c] = b[piv]; b[piv] = tb;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === c) continue;
        var f = A[r2][c] / A[c][c];
        if (!f) continue;
        for (var k = c; k < n; k++) A[r2][k] -= f * A[c][k];
        b[r2] -= f * b[c];
      }
    }
    var h = new Array(9);
    for (var m = 0; m < n; m++) h[m] = b[m] / A[m][m];
    h[8] = 1;
    return h;
  }
  function applyH(h, x, y) {
    var d = h[6] * x + h[7] * y + h[8];
    return { x: (h[0] * x + h[1] * y + h[2]) / d, y: (h[3] * x + h[4] * y + h[5]) / d };
  }

  /* ---------------- 마커 검출 ---------------- */
  function detectMarkers(rgba, W, H) {
    var gray = greenChannel(rgba, W, H);
    var thr = otsu(gray);
    var bin = new Uint8Array(W * H);
    var weights = new Float32Array(W * H);
    for (var i = 0; i < W * H; i++) {
      if (gray[i] < thr) { bin[i] = 1; weights[i] = thr - gray[i]; }
    }
    bin.w = weights;
    var cc = connectedComponents(bin, W, H);
    var cands = [];
    var minArea = Math.max(60, W * H * 0.00008), maxArea = W * H * 0.03;
    for (var c = 0; c < cc.comps.length; c++) {
      var co = cc.comps[c];
      if (co.area < minArea || co.area > maxArea) continue;
      var aspect = co.bw / co.bh;
      if (aspect < 0.62 || aspect > 1.6) continue;
      var fill = co.area / (co.bw * co.bh);
      if (fill < 0.66) continue;
      var cx = co.sumWX / co.sumW, cy = co.sumWY / co.sumW;
      cands.push({ cx: cx, cy: cy, area: co.area, side: Math.sqrt(co.area), fill: fill, comp: co });
    }
    cands.sort(function (a, b) { return b.area - a.area; });
    if (cands.length < 4) return { ok: false, reason: 'markers_not_found', candidates: cands.length };

    var top = cands.slice(0, Math.min(8, cands.length));
    var best = null;
    function cyclicOrder(p) { // 중심각 순(화면 y 아래 → 시계 방향)
      var ox = 0, oy = 0, k;
      for (k = 0; k < p.length; k++) { ox += p[k].cx / p.length; oy += p[k].cy / p.length; }
      return p.slice().sort(function (a, b) { return Math.atan2(a.cy - oy, a.cx - ox) - Math.atan2(b.cy - oy, b.cx - ox); });
    }
    function quadArea(p) { // 신발끈(부호 무시) — 반드시 중심각 순으로 정렬된 점들
      var s = 0;
      for (var k = 0; k < p.length; k++) { var a = p[k], b = p[(k + 1) % p.length]; s += a.cx * b.cy - b.cx * a.cy; }
      return Math.abs(s) / 2;
    }
    function isConvex(p) { // 중심각 순 점들이 모두 같은 방향으로 꺾이는지
      var sign = 0;
      for (var k = 0; k < p.length; k++) {
        var a = p[k], b = p[(k + 1) % p.length], c = p[(k + 2) % p.length];
        var cr = (b.cx - a.cx) * (c.cy - b.cy) - (b.cy - a.cy) * (c.cx - b.cx);
        if (Math.abs(cr) < 1e-6) continue;
        if (!sign) sign = cr > 0 ? 1 : -1; else if ((cr > 0 ? 1 : -1) !== sign) return false;
      }
      return true;
    }
    for (var i0 = 0; i0 < top.length; i0++) for (var i1 = i0 + 1; i1 < top.length; i1++)
      for (var i2 = i1 + 1; i2 < top.length; i2++) for (var i3 = i2 + 1; i3 < top.length; i3++) {
        var combo = cyclicOrder([top[i0], top[i1], top[i2], top[i3]]);
        var qa = quadArea(combo);
        if (qa < W * H * 0.12) continue;
        var convex = isConvex(combo);
        // 가장 큰 후보 = TL, 나머지 셋과의 크기 비가 설계(10mm vs 7mm → 넓이 ≈ 2.04배)와 맞는지
        var sorted = combo.slice().sort(function (a, b) { return b.area - a.area; });
        var big = sorted[0];
        var others = sorted.slice(1);
        var ratios = others.map(function (o) { return big.area / o.area; });
        var minR = Math.min.apply(null, ratios), maxR = Math.max.apply(null, ratios);
        var sizeOk = (minR >= 1.25 && maxR <= 3.6 && maxR / minR <= 1.9) ? 1 : 0;
        var score = qa * (sizeOk ? 1.0 : 0.25) * (convex ? 1.0 : 0.2);
        if (!best || score > best.score) best = { combo: combo, big: big, score: score, qa: qa, sizeOk: !!sizeOk, convex: convex };
      }
    if (!best) return { ok: false, reason: 'markers_no_quad', candidates: cands.length };

    // TL = 가장 큰 마커. 나머지는 무게중심 기준 시계방향(화면 y 아래 → 각도 증가 = 시계)으로 정렬
    var tl = best.big;
    var ox = 0, oy = 0;
    best.combo.forEach(function (p) { ox += p.cx / 4; oy += p.cy / 4; });
    var rest = best.combo.filter(function (p) { return p !== tl; }).map(function (p) {
      var a = Math.atan2(p.cy - oy, p.cx - ox);
      var a0 = Math.atan2(tl.cy - oy, tl.cx - ox);
      var d = a - a0; while (d < 0) d += Math.PI * 2;
      return { p: p, d: d };
    });
    rest.sort(function (a, b) { return a.d - b.d; });
    var ordered = [tl, rest[0].p, rest[1].p, rest[2].p]; // TL, TR, BR, BL
    return {
      ok: true, thr: thr, ordered: ordered, sizeOk: best.sizeOk, convex: best.convex, quadArea: best.qa, quadFrac: best.qa / (W * H),
      markers: ordered.map(function (p, i) { return { id: ['TL', 'TR', 'BR', 'BL'][i], x: p.cx, y: p.cy, area: p.area, side: p.side, fill: p.fill }; })
    };
  }

  /* ---------------- 폴백: 잉크 내용 외곽 프레임으로 정렬 ---------------- */
  function detectContentFrame(rgba, W, H, meta) {
    var gray = greenChannel(rgba, W, H);
    var thr = otsu(gray);
    var bin = new Uint8Array(W * H);
    for (var i = 0; i < W * H; i++) bin[i] = gray[i] < thr ? 1 : 0;
    var cc = connectedComponents(bin, W, H);
    var minx = W, miny = H, maxx = 0, maxy = 0, used = 0;
    // 잉크 획 성분(면적 20px 이상) 들의 전체 바운딩박스
    for (var c = 0; c < cc.comps.length; c++) {
      var co = cc.comps[c];
      if (co.area < 20) continue;
      used++;
      if (co.minx < minx) minx = co.minx; if (co.maxx > maxx) maxx = co.maxx;
      if (co.miny < miny) miny = co.miny; if (co.maxy > maxy) maxy = co.maxy;
    }
    if (used < 10) return { ok: false, reason: 'no_content' };
    var grid = meta.grid;
    var gx0 = grid.x0, gy0 = grid.y0, gx1 = grid.x0 + grid.pitch_x * grid.cols, gy1 = grid.end_y;
    // 내용 바운딩박스 ≈ 첫 셀~마지막 셀의 바깥 가장자리(약간 안쪽일 수 있음 → 약간 확장)
    var padX = (maxx - minx) * 0.02, padY = (maxy - miny) * 0.015;
    var ptsPx = [{ x: minx - padX, y: miny - padY }, { x: maxx + padX, y: miny - padY }, { x: maxx + padX, y: maxy + padY }, { x: minx - padX, y: maxy + padY }];
    var ptsMm = [{ x: gx0, y: gy0 }, { x: gx1, y: gy0 }, { x: gx1, y: gy1 }, { x: gx0, y: gy1 }];
    return {
      ok: true, method: 'content-frame', thr: thr,
      markers: ptsPx.map(function (p, i) { return { id: ['TL', 'TR', 'BR', 'BL'][i], x: p.x, y: p.y }; }),
      pairs: ptsPx.map(function (p, i) { return { px: p, mm: ptsMm[i] }; })
    };
  }

  /* ---------------- 1D 슬라이딩 최대/최소 (단조 큐, O(n)) ---------------- */
  function sliding1D(src, out, n, r, isMax) {
    var dq = new Int32Array(n + 2);
    var head = 0, tail = 0, nextAdd = 0;
    for (var i = 0; i < n; i++) {
      var right = Math.min(n - 1, i + r);
      while (nextAdd <= right) {
        var v = src[nextAdd];
        while (tail > head && (isMax ? src[dq[tail - 1]] <= v : src[dq[tail - 1]] >= v)) tail--;
        dq[tail++] = nextAdd; nextAdd++;
      }
      while (dq[head] < i - r) head++;
      out[i] = src[dq[head]];
    }
  }
  function closeFilter(gray, W, H, r, isMax) { // 2D separable max/min filter
    var tmp = new Float32Array(W * H), out = new Float32Array(W * H);
    var line = new Float32Array(Math.max(W, H)), res = new Float32Array(Math.max(W, H));
    if (isMax) for (var i0 = 0; i0 < W * H; i0++) tmp[i0] = -Infinity; else for (var i1 = 0; i1 < W * H; i1++) tmp[i1] = Infinity;
    // horizontal
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) line[x] = gray[y * W + x];
      sliding1D(line, res, W, r, isMax);
      for (var x2 = 0; x2 < W; x2++) tmp[y * W + x2] = res[x2];
    }
    // vertical
    for (var x3 = 0; x3 < W; x3++) {
      for (var y2 = 0; y2 < H; y2++) line[y2] = tmp[y2 * W + x3];
      sliding1D(line, res, H, r, isMax);
      for (var y3 = 0; y3 < H; y3++) out[y3 * W + x3] = res[y3];
    }
    return out;
  }

  /* ---------------- 양선형 샘플링 ---------------- */
  function makeSampler(rgba, W, H) {
    return function (u, v, out) { // out: [r,g,b]
      var fx = u - 0.5, fy = v - 0.5;
      var x0 = Math.floor(fx), y0 = Math.floor(fy);
      var tx = fx - x0, ty = fy - y0;
      var x1 = x0 + 1, y1 = y0 + 1;
      if (x0 < 0) x0 = 0; if (x1 < 0) x1 = 0; if (x0 > W - 1) x0 = W - 1; if (x1 > W - 1) x1 = W - 1;
      if (y0 < 0) y0 = 0; if (y1 < 0) y1 = 0; if (y0 > H - 1) y0 = H - 1; if (y1 > H - 1) y1 = H - 1;
      var i00 = (y0 * W + x0) * 4, i10 = (y0 * W + x1) * 4, i01 = (y1 * W + x0) * 4, i11 = (y1 * W + x1) * 4;
      var w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
      out[0] = rgba[i00] * w00 + rgba[i10] * w10 + rgba[i01] * w01 + rgba[i11] * w11;
      out[1] = rgba[i00 + 1] * w00 + rgba[i10 + 1] * w10 + rgba[i01 + 1] * w01 + rgba[i11 + 1] * w11;
      out[2] = rgba[i00 + 2] * w00 + rgba[i10 + 2] * w10 + rgba[i01 + 2] * w01 + rgba[i11 + 2] * w11;
    };
  }

  /* ---------------- 셀 하나: 샘플링 → 이진화 → 윤곽선 ---------------- */
  function processCell(sampler, H, meta, cell, opts) {
    var S = opts.cellSize || S_CELL;
    var inner = cell.inner || { x: cell.x, y: cell.y, w: cell.w, h: cell.h };
    var R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S);
    var rgb = [0, 0, 0];
    for (var j = 0; j < S; j++) {
      var mmY = inner.y + (j + 0.5) / S * inner.h;
      for (var i = 0; i < S; i++) {
        var mmX = inner.x + (i + 0.5) / S * inner.w;
        var p = applyH(H, mmX, mmY);
        sampler(p.x, p.y, rgb);
        var k = j * S + i;
        R[k] = rgb[0]; G[k] = rgb[1]; B[k] = rgb[2];
      }
    }
    // 라벨 영역(템플릿 mm) → 셀 샘플 좌표
    var lb = cell.labelBox;
    var lx0 = -1, ly0 = -1, lx1 = -1, ly1 = -1;
    if (lb) {
      lx0 = Math.floor((lb.x - inner.x) / inner.w * S); ly0 = Math.floor((lb.y - inner.y) / inner.h * S);
      lx1 = Math.ceil((lb.x + lb.w - inner.x) / inner.w * S); ly1 = Math.ceil((lb.y + lb.h - inner.y) / inner.h * S);
    }
    // 가이드(연한 하늘색) 픽셀 판정
    var ignore = new Uint8Array(S * S);
    var edge = 3; // 셀 테두리선(0.32mm ≈ 2.7px)을 확실히 덮는 가장자리 마스킹
    for (var j2 = 0; j2 < S; j2++) {
      for (var i2 = 0; i2 < S; i2++) {
        var k2 = j2 * S + i2;
        var r = R[k2], g = G[k2], b = B[k2];
        if (b > g + 10 && b > r + 20 && g > 140) ignore[k2] = 1;   // 하늘색 가이드/테두리/라벨
        if (i2 >= lx0 && i2 < lx1 && j2 >= ly0 && j2 < ly1) ignore[k2] = 1; // 라벨 영역
        if (i2 < edge || j2 < edge || i2 >= S - edge || j2 >= S - edge) ignore[k2] = 1; // 테두리 띠
      }
    }
    // 배경 추정: gray closing(최대 필터 → 최소 필터). 가이드는 밝아서 최대 필터에 지워짐
    var bg0 = closeFilter(G, S, S, CLOSE_R, true);
    var bg = closeFilter(bg0, S, S, CLOSE_R, false);
    var D = new Float32Array(S * S);
    var hist = new Float64Array(256);
    var total = 0;
    for (var k3 = 0; k3 < S * S; k3++) {
      if (ignore[k3]) { D[k3] = 0; continue; }
      var d = bg[k3] - G[k3];
      if (d < 0) d = 0; if (d > 255) d = 255;
      D[k3] = d;
      hist[d | 0]++; total++;
    }
    // 상위 0.1% 백분위(p99.9) → 잉크 강도 추정. 아주 작은 글씨(점 등)는 max D 로 보정
    var target = total * 0.999, acc = 0, p997 = 0;
    for (var h = 255; h >= 0; h--) { acc += hist[h]; if (acc >= total - target) { p997 = h; break; } }
    var maxD = 0; for (var h2 = 255; h2 >= 0; h2--) if (hist[h2] > 0) { maxD = h2; break; }
    var inkLevel = p997;
    if (inkLevel < maxD * 0.6) inkLevel = maxD; // 점처럼 면적이 극히 작은 잉크
    if (inkLevel < 22) {
      return { mask: null, empty: true, inkRatio: 0, p997: p997, alpha: 0 };
    }
    var alpha = opts.alpha === undefined ? Math.min(85, Math.max(28, 0.34 * inkLevel)) : opts.alpha;
    var mask = new Uint8Array(S * S);
    var inkCount = 0;
    for (var k4 = 0; k4 < S * S; k4++) {
      if (!ignore[k4] && D[k4] > alpha) { mask[k4] = 255; inkCount++; }
    }
    // 소면적 연결요소 제거
    if (inkCount > 0) {
      var bin = new Uint8Array(S * S);
      for (var k5 = 0; k5 < S * S; k5++) bin[k5] = mask[k5] ? 1 : 0;
      var cc = connectedComponents(bin, S, S);
      var minArea = opts.minComponentArea === undefined ? 6 : opts.minComponentArea;
      for (var c = 0; c < cc.comps.length; c++) {
        if (cc.comps[c].area < minArea) {
          var co = cc.comps[c];
          for (var yy = co.miny; yy <= co.maxy; yy++) for (var xx = co.minx; xx <= co.maxx; xx++) {
            var kk = yy * S + xx; if (cc.labels[kk] === co.id) { mask[kk] = 0; inkCount--; }
          }
        }
      }
    }
    return { mask: mask, empty: inkCount === 0, inkRatio: inkCount / (S * S), p997: p997, alpha: alpha, inkLevel: inkLevel };
  }

  /* ---------------- 전체 사진 → 글리프 맵 ---------------- */
  /**
   * @param imageData {data:Uint8ClampedArray, width, height}  (이미 축소된 사진)
   * @param meta template_meta.json 내용
   * @param opts  {cellSize:256, tolerance:1.2, thickRadius:1, markerRoles?:..., log}
   * @returns {ok, method, align, glyphs:{char:glyph}, cells:[...], stats}
   */
  function extract(imageData, meta, opts) {
    opts = opts || {};
    var S = opts.cellSize || S_CELL;
    var rgba = imageData.data, W = imageData.width, Ht = imageData.height;
    var dm = detectMarkers(rgba, W, Ht);
    var method = 'markers';
    var pairs; // [{mm, px}]
    var alignInfo = {};
    // 마커 4점의 "크기 비(10mm vs 7mm)"와 볼록 사각형 조건이 맞을 때만 마커 정렬을 신뢰한다.
    // (손글씨 잉크 덩어리를 마커로 오인한 경우 → 내용 외곽 프레임으로 폴백)
    var markersReliable = dm.ok && dm.sizeOk && dm.convex !== false;
    if (markersReliable) {
      var mmById = {};
      meta.markers.forEach(function (m) { mmById[m.id] = { x: m.cx, y: m.cy }; });
      pairs = dm.ordered.map(function (p, i) {
        var id = ['TL', 'TR', 'BR', 'BL'][i];
        return { px: { x: p.cx, y: p.cy }, mm: mmById[id] };
      });
      alignInfo.markers = dm.markers;
      alignInfo.sizeOk = dm.sizeOk;
      alignInfo.quadFrac = dm.quadFrac;
    } else {
      var cf = detectContentFrame(rgba, W, Ht, meta);
      if (!cf.ok) {
        if (dm.ok) {
          // 폴백도 실패하면 그래도 마커 추정으로 시도(품질 경고)
          var mmById2 = {};
          meta.markers.forEach(function (m) { mmById2[m.id] = { x: m.cx, y: m.cy }; });
          pairs = dm.ordered.map(function (p, i) {
            var id = ['TL', 'TR', 'BR', 'BL'][i];
            return { px: { x: p.cx, y: p.cy }, mm: mmById2[id] };
          });
          alignInfo.markers = dm.markers; alignInfo.sizeOk = dm.sizeOk; alignInfo.quadFrac = dm.quadFrac;
          alignInfo.warning = 'markers_unreliable_and_no_content_frame';
        } else {
          return { ok: false, method: 'none', reason: dm.reason || cf.reason, align: { markers: dm } };
        }
      } else {
        pairs = cf.pairs; method = 'content-frame';
        alignInfo.markers = dm.ok ? dm.markers : null;
        alignInfo.sizeOk = dm.ok ? dm.sizeOk : false;
        alignInfo.fallbackReason = dm.ok ? 'markers_unreliable(size ratio)' : dm.reason;
        alignInfo.frame = cf.markers;
        alignInfo.pageInFrame = true;
      }
    }
    // 호모그래피: mm → px
    var Hm = solveHomography(pairs.map(function (p) { return p.mm; }), pairs.map(function (p) { return p.px; }));
    // 정합성: 템플릿 네 모서리가 사진 안에 (약간의 여유) 들어오는지
    var corners = [{ x: 0, y: 0 }, { x: meta.page.width_mm, y: 0 }, { x: meta.page.width_mm, y: meta.page.height_mm }, { x: 0, y: meta.page.height_mm }];
    var cpx = corners.map(function (c) { return applyH(Hm, c.x, c.y); });
    var inside = cpx.every(function (p) { return p.x > -W * 0.05 && p.x < W * 1.05 && p.y > -Ht * 0.05 && p.y < Ht * 1.05; });
    alignInfo.pageCornersPx = cpx;
    alignInfo.pageInFrame = inside;

    var sampler = makeSampler(rgba, W, Ht);
    var glyphs = {}, cellReports = [];
    var t0 = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    var okCount = 0, emptyCount = 0;
    var thickR = opts.thickRadius === undefined ? 1 : opts.thickRadius;
    var tolPx = opts.tolerance === undefined ? 1.2 : opts.tolerance;
    for (var ci = 0; ci < meta.cells.length; ci++) {
      var cell = meta.cells[ci];
      var r = processCell(sampler, Hm, meta, cell, opts);
      var rep = { id: cell.id, char: cell.char, group: cell.group, kind: cell.kind, inkRatio: r.inkRatio, empty: !!r.empty, p997: r.p997, alpha: r.alpha };
      if (r.empty || !r.mask) { emptyCount++; cellReports.push(rep); continue; }
      var g = HW.engine.glyphFromMask(r.mask, S, S, { threshold: 128, tolerance: tolPx, minArea: 3 });
      if (!g.bbox) { rep.empty = true; emptyCount++; cellReports.push(rep); continue; }
      if (thickR > 0 && (cell.kind === 'jamo')) {
        var dm2 = HW.engine.dilateMask(r.mask, S, S, 128, thickR);
        var thick = HW.engine.glyphFromMask(dm2, S, S, { threshold: 128, tolerance: tolPx, minArea: 3 });
        if (thick.bbox) g.thick = thick;
      }
      glyphs[cell.char] = g;
      okCount++;
      rep.ok = true; rep.contours = g.contours.length; rep.bbox = g.bbox;
      cellReports.push(rep);
    }
    var t1 = (typeof performance !== 'undefined') ? performance.now() : Date.now();
    return {
      ok: true, method: method, align: alignInfo,
      homography: Hm, glyphs: glyphs, cells: cellReports,
      stats: { cells: meta.cells.length, extracted: okCount, empty: emptyCount, ms: Math.round(t1 - t0) }
    };
  }

  /* ---------------- 화면 표시용 디버그: 검출 마커·호모그래피 오버레이 ---------------- */
  function overlayAlignment(ctx, result, meta, scale) {
    if (!result || !result.ok) return;
    // result.align.markers: px; 템플릿 격자 외곽을 사진 위에 그린다
    scale = scale || 1;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,40,40,.85)'; ctx.lineWidth = 2 * scale;
    var grid = meta.grid;
    var gx0 = grid.x0, gy0 = grid.y0, gx1 = grid.x0 + grid.pitch_x * grid.cols, gy1 = grid.end_y;
    var pts = [{ x: gx0, y: gy0 }, { x: gx1, y: gy0 }, { x: gx1, y: gy1 }, { x: gx0, y: gy1 }].map(function (p) { return applyH(result.homography, p.x, p.y); });
    ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.stroke();
    (result.align.markers || []).forEach(function (m) {
      ctx.beginPath(); ctx.arc(m.x, m.y, 6 * scale, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  }

  /** 브라우저 전용: <img>/ImageBitmap → (축소된) ImageData. 최대 변 maxDim 픽셀 */
  function imageToImageData(img, maxDim) {
    maxDim = maxDim || 2600;
    var w = img.naturalWidth || img.videoWidth || img.width;
    var h = img.naturalHeight || img.videoHeight || img.height;
    var sc = Math.min(1, maxDim / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, 0, 0, cw, ch);
    return { imageData: ctx.getImageData(0, 0, cw, ch), scale: sc, origW: w, origH: h, canvas: c };
  }

  HW.photo = {
    S_CELL: S_CELL, CLOSE_R: CLOSE_R,
    imageToImageData: imageToImageData,
    otsu: otsu, connectedComponents: connectedComponents,
    solveHomography: solveHomography, applyH: applyH,
    detectMarkers: detectMarkers, detectContentFrame: detectContentFrame,
    closeFilter: closeFilter, processCell: processCell, extract: extract,
    overlayAlignment: overlayAlignment,
    _makeSampler: makeSampler
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.photo;
})(typeof globalThis !== 'undefined' ? globalThis : this);
