/* ============================================================================
 * vector_trace.js — 고해상도 마스크 → 벡터 윤곽선(폴리곤) 추출 (순수 JS, 의존성 0)
 *
 *   · Marching Squares(등고선 추적)로 닫힌 윤곽선 체인을 만들고
 *   · Douglas–Peucker 로 점을 단순화하며
 *   · 구멍(홀) 포함 여부를 판정해 TrueType 권선 방향(바깥=시계, 구멍=반시계)을
 *     세포 좌표계(y 아래) 기준으로 정규화한다.
 *
 * 좌표 규약: 세포 좌표계는 x 오른쪽, y 아래, [0,1]×[0,1].
 *   y 아래 좌표계에서 shoelace 부호 + 는 "화면상 시계 방향".
 *   폰트 좌표(y 위)로 뒤집어 옮기면(y 반전, det<0) 그대로 TrueType 규칙
 *   (바깥 윤곽 = 시계 방향 = shoelace 음수)이 된다.
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});

  function dist2(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; }
  function dist(a, b) { return Math.sqrt(dist2(a, b)); }

  /** shoelace signed area (y-down 기준: +면 화면상 시계 방향) */
  function signedArea(points) {
    var n = points.length, s = 0;
    for (var i = 0; i < n; i++) {
      var p = points[i], q = points[(i + 1) % n];
      s += p.x * q.y - q.x * p.y;
    }
    return s * 0.5;
  }

  function bboxOf(points) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
      if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  function contoursBBox(contours) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, n = 0;
    for (var c = 0; c < contours.length; c++) {
      var pts = contours[c];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; n++;
        if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
        if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
      }
    }
    if (!n) return null;
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }

  /** ray casting: 점이 다각형 내부인지 */
  function pointInPoly(pt, poly) {
    var inside = false, n = poly.length;
    for (var i = 0, j = n - 1; i < n; j = i++) {
      var xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
      var intersect = ((yi > pt.y) !== (yj > pt.y)) &&
        (pt.x < (xj - xi) * (pt.y - yi) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /* -------------------------------------------------------------------------
   * Marching Squares
   * mask: Uint8Array/Uint8ClampedArray 길이 W*H, threshold 이상을 잉크로 본다.
   * 반환: [{points:[{x,y}...]}] (픽셀 좌표, y 아래, 첫 점 반복 없음)
   * ----------------------------------------------------------------------- */
  function traceMask(mask, W, H, threshold, opts) {
    threshold = (threshold === undefined || threshold === null) ? 128 : threshold;
    opts = opts || {};
    var tol = opts.tolerance === undefined ? 0.8 : opts.tolerance;
    var minArea = opts.minArea === undefined ? 4 : opts.minArea;
    var minPoints = opts.minPoints === undefined ? 3 : opts.minPoints;

    // 1px 여백을 논리적으로 둔다 (경계 밖 = 0)
    function at(x, y) {
      if (x < 0 || y < 0 || x >= W || y >= H) return 0;
      return mask[y * W + x];
    }

    var edgePts = new Map();
    function pointOf(key) {
      var p = edgePts.get(key);
      if (p) return p;
      var kind = key.charAt(0);
      var comma = key.indexOf(',', 1);
      var x = parseInt(key.slice(1, comma), 10);
      var y = parseInt(key.slice(comma + 1), 10);
      if (kind === 'h') { // (x,y)-(x+1,y) 수평 격자변
        var a = at(x, y), b = at(x + 1, y);
        var t = (b === a) ? 0.5 : (threshold - a) / (b - a);
        if (!(t >= 0)) t = 0; if (t > 1) t = 1;
        p = { x: x + t, y: y };
      } else {            // 'v' : (x,y)-(x,y+1) 수직 격자변
        var c = at(x, y), d = at(x, y + 1);
        var u = (d === c) ? 0.5 : (threshold - c) / (d - c);
        if (!(u >= 0)) u = 0; if (u > 1) u = 1;
        p = { x: x, y: y + u };
      }
      edgePts.set(key, p);
      return p;
    }

    var segA = [], segB = []; // 각 세그먼트의 두 끝 edge key
    function seg(k1, k2) { segA.push(k1); segB.push(k2); }

    for (var y = -1; y < H; y++) {
      for (var x = -1; x < W; x++) {
        var v0 = at(x, y), v1 = at(x + 1, y), v2 = at(x + 1, y + 1), v3 = at(x, y + 1);
        var cse = (v0 >= threshold ? 1 : 0) | (v1 >= threshold ? 2 : 0) |
                  (v2 >= threshold ? 4 : 0) | (v3 >= threshold ? 8 : 0);
        if (cse === 0 || cse === 15) continue;
        var top = 'h' + x + ',' + y;
        var right = 'v' + (x + 1) + ',' + y;
        var bottom = 'h' + x + ',' + (y + 1);
        var left = 'v' + x + ',' + y;
        switch (cse) {
          case 1: case 14: seg(top, left); break;
          case 2: case 13: seg(top, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(right, bottom); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, bottom); break;
          case 5: {
            var c5 = (v0 + v1 + v2 + v3) / 4;
            if (c5 >= threshold) { seg(top, right); seg(bottom, left); }
            else { seg(top, left); seg(right, bottom); }
            break;
          }
          case 10: {
            var c10 = (v0 + v1 + v2 + v3) / 4;
            if (c10 >= threshold) { seg(top, left); seg(right, bottom); }
            else { seg(top, right); seg(bottom, left); }
            break;
          }
        }
      }
    }

    // 인접 리스트: edge key → 세그먼트 번호 목록 (보통 정확히 2개)
    var adj = new Map();
    for (var s = 0; s < segA.length; s++) {
      var ka = segA[s], kb = segB[s];
      var la = adj.get(ka); if (!la) { la = []; adj.set(ka, la); } la.push(s);
      var lb = adj.get(kb); if (!lb) { lb = []; adj.set(kb, lb); } lb.push(s);
    }

    var used = new Uint8Array(segA.length);
    var loops = [];
    for (var start = 0; start < segA.length; start++) {
      if (used[start]) continue;
      var loopKeys = [];
      var curSeg = start, curKey = segA[start];
      var guard = 0;
      while (guard++ < segA.length + 5) {
        used[curSeg] = 1;
        loopKeys.push(curKey);
        var nextKey = (segA[curSeg] === curKey) ? segB[curSeg] : segA[curSeg];
        var list = adj.get(nextKey);
        var nextSeg = -1;
        for (var k = 0; k < list.length; k++) {
          if (list[k] !== curSeg && !used[list[k]]) { nextSeg = list[k]; break; }
        }
        if (nextSeg < 0) break; // 닫힘
        curKey = nextKey; curSeg = nextSeg;
      }
      if (loopKeys.length >= 3) {
        var pts = loopKeys.map(pointOf);
        loops.push(pts);
      }
    }

    // 단순화 + 필터
    var out = [];
    for (var i = 0; i < loops.length; i++) {
      var poly = simplifyClosed(loops[i], tol);
      if (poly.length < minPoints) continue;
      var area = Math.abs(signedArea(poly));
      if (area < minArea) continue;
      out.push(poly);
    }
    return out;
  }

  /* -------------------------------------------------------------------------
   * 닫힌 폴리곤 Douglas–Peucker
   * ----------------------------------------------------------------------- */
  function simplifyClosed(points, tol) {
    var pts = [];
    for (var i = 0; i < points.length; i++) {
      var p = points[i], last = pts[pts.length - 1];
      if (!last || Math.abs(last.x - p.x) > 1e-9 || Math.abs(last.y - p.y) > 1e-9) pts.push({ x: p.x, y: p.y });
    }
    if (pts.length > 1) {
      var f = pts[0], l = pts[pts.length - 1];
      if (Math.abs(f.x - l.x) < 1e-9 && Math.abs(f.y - l.y) < 1e-9) pts.pop();
    }
    var n = pts.length;
    if (n < 4 || tol <= 0) return pts;

    // 기준점 0에서 가장 먼 점을 반대편 기준점으로 두고 두 사슬로 나눠 DP
    var far = 0, farD = -1;
    for (var j = 1; j < n; j++) { var d = dist2(pts[0], pts[j]); if (d > farD) { farD = d; far = j; } }
    if (far === 0) return pts;
    var keep = new Uint8Array(n);
    keep[0] = 1; keep[far] = 1;
    dpChain(pts, 0, far, tol, keep);
    // 두 번째 사슬: far → n-1 → 0 (닫힘)
    var chain2 = [];
    for (var j2 = far; j2 < n; j2++) chain2.push(pts[j2]);
    chain2.push(pts[0]);
    var keep2 = new Uint8Array(chain2.length);
    keep2[0] = 1; keep2[chain2.length - 1] = 1;
    dpChain(chain2, 0, chain2.length - 1, tol, keep2);
    for (var j3 = 1; j3 < chain2.length - 1; j3++) if (keep2[j3]) keep[j3 + far] = 1;
    // j3+far 는 far..n-1 구간
    var out = [];
    for (var q = 0; q < n; q++) if (keep[q]) out.push(pts[q]);
    // 닫힘 사슬에서 마지막 점(0)은 중복이므로 제외
    return out;
  }

  function dpChain(pts, first, last, tol, keep) {
    if (last <= first + 1) return;
    var a = pts[first], b = pts[last];
    var maxD = -1, idx = -1;
    var abx = b.x - a.x, aby = b.y - a.y;
    var abLen2 = abx * abx + aby * aby;
    for (var i = first + 1; i < last; i++) {
      var p = pts[i], d;
      if (abLen2 < 1e-18) d = Math.sqrt(dist2(p, a));
      else {
        var cross = Math.abs(abx * (p.y - a.y) - aby * (p.x - a.x));
        d = cross / Math.sqrt(abLen2);
      }
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > tol && idx > first && idx < last) {
      keep[idx] = 1;
      dpChain(pts, first, idx, tol, keep);
      dpChain(pts, idx, last, tol, keep);
    }
  }

  /* -------------------------------------------------------------------------
   * 권선 정규화 (세포 좌표 y-down 기준: 바깥 = +면적(시계), 구멍 = -면적)
   * 반환: 새 배열(복사본). 각 윤곽선의 깊이(중첩 단계)를 계산한다.
   * ----------------------------------------------------------------------- */
  function normalizeWinding(contours) {
    var n = contours.length;
    var info = [];
    for (var i = 0; i < n; i++) {
      var pts = contours[i];
      var area = signedArea(pts); // 부호 포함
      var bb = bboxOf(pts);
      info.push({ idx: i, absArea: Math.abs(area), area: area, bb: bb, pts: pts });
    }
    // 각 윤곽선의 부모(나를 감싸는 가장 작은 윤곽선) 찾기
    var parents = new Array(n).fill(-1);
    for (var i2 = 0; i2 < n; i2++) {
      var me = info[i2], best = -1, bestArea = Infinity;
      // 정점은 경계에 있으니 첫 변의 중점을 내부 판정용 점으로 사용
      var a = me.pts[0], b = me.pts[1 % me.pts.length];
      var probe = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      for (var j = 0; j < n; j++) {
        if (j === i2) continue;
        var other = info[j];
        if (other.absArea <= me.absArea) continue;
        if (probe.x < other.bb.x0 || probe.x > other.bb.x1 || probe.y < other.bb.y0 || probe.y > other.bb.y1) continue;
        if (pointInPoly(probe, other.pts) && other.absArea < bestArea) { bestArea = other.absArea; best = j; }
      }
      parents[i2] = best;
    }
    var depth = new Array(n).fill(-1);
    function getDepth(idx) {
      if (depth[idx] >= 0) return depth[idx];
      depth[idx] = (parents[idx] < 0) ? 0 : 1 + getDepth(parents[idx]);
      return depth[idx];
    }
    var out = [];
    for (var k = 0; k < n; k++) {
      var even = (getDepth(k) % 2) === 0;
      var ccwOnScreen = info[k].area < 0; // y-down: area<0 이면 화면상 반시계
      var flip = even ? ccwOnScreen : !ccwOnScreen; // 바깥(even)은 시계(+)이어야 함
      out.push(flip ? info[k].pts.slice().reverse() : info[k].pts.slice());
    }
    return out;
  }

  /** 중복 점 제거 / 0 길이 변 정리. contours: [{x,y}] */
  function cleanupContours(contours, minEdge) {
    minEdge = minEdge || 1e-6;
    var out = [];
    for (var i = 0; i < contours.length; i++) {
      var pts = contours[i], res = [];
      for (var j = 0; j < pts.length; j++) {
        var p = pts[j], last = res[res.length - 1];
        if (!last || Math.abs(last.x - p.x) > minEdge || Math.abs(last.y - p.y) > minEdge) res.push(p);
      }
      while (res.length > 1) {
        var f = res[0], l = res[res.length - 1];
        if (Math.abs(f.x - l.x) <= minEdge && Math.abs(f.y - l.y) <= minEdge) res.pop(); else break;
      }
      if (res.length >= 3 && Math.abs(signedArea(res)) > 1e-9) out.push(res);
    }
    return out;
  }

  /** 다각형을 행렬 [a,b,c,d,e,f] 로 변환: x' = a x + c y + e, y' = b x + d y + f */
  function transformContours(contours, m) {
    var out = [];
    for (var i = 0; i < contours.length; i++) {
      var pts = contours[i], r = new Array(pts.length);
      for (var j = 0; j < pts.length; j++) {
        var p = pts[j];
        r[j] = { x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] };
      }
      out.push(r);
    }
    return out;
  }

  HW.Vec = {
    dist: dist, dist2: dist2,
    signedArea: signedArea, bboxOf: bboxOf, contoursBBox: contoursBBox,
    pointInPoly: pointInPoly, traceMask: traceMask, simplifyClosed: simplifyClosed,
    normalizeWinding: normalizeWinding, cleanupContours: cleanupContours,
    transformContours: transformContours
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.Vec;
})(typeof globalThis !== 'undefined' ? globalThis : this);
