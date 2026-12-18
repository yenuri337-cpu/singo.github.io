/* ============================================================================
 * font_engine.js — 한글 조합형+완성형 손글씨 글꼴 엔진 (순수 JS, 의존성 0)
 *
 *   입력: 사용자가 쓴 글자(글리프) 123개
 *          · 초성 19 + 중성 21 + 겹받침 11
 *            (단순 받침 16자는 초성 글리프를 그대로 축소해 재사용)
 *          · 영문 대문자 26 + 소문자 26 + 숫자 10 + 문장부호 10
 *   출력: 유니코드 한글 완성형 11,172자(0xAC00~0xD7A3)를 9가지 레이아웃 템플릿
 *          (세로모음/가로모음/겹모음 × 받침 없음/단순받침/겹받침)으로 자동 합성한
 *          TrueType(.ttf) 바이트 배열
 *   + 호환용 자모(U+3131~U+3163) 51자도 함께 매핑
 *
 *   글리프 입력 형식 (정규화 셀 좌표 [0,1]×[0,1], y 아래):
 *     glyphs = { 'ㄱ': {contours:[[{x,y},...],...]}, ... }
 *   또는 HW.glyphFromMask(mask, W, H) 로 마스크에서 바로 만든다.
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});
  var Vec = HW.Vec;

  /* ------------------------------------------------------------------ */
  /* 1. 글자 목록(인벤토리) — 사용자가 써야 하는 123자                      */
  /* ------------------------------------------------------------------ */
  var CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
  var JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var JONG_COMPOUND = ['ㄳ', 'ㄵ', 'ㄶ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ'];
  var PUNCT = ['.', ',', '!', '?', "'", '"', '-', ':', '(', ')'];
  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
  var DIGIT = '0123456789'.split('');

  var INVENTORY = [
    { group: 'choseong', title: '초성 19자', hint: '첫소리 자음 · 칸 가운데에 크게 한 번씩', chars: CHO, kind: 'jamo' },
    { group: 'jungseong', title: '중성 21자', hint: '모음 · 칸 가운데에 크게 한 번씩', chars: JUNG, kind: 'jamo' },
    { group: 'jong_extra', title: '겹받침 11자', hint: '받침에만 쓰는 겹자음 · 칸 가운데에 크게', chars: JONG_COMPOUND, kind: 'jamo' },
    { group: 'upper', title: '영문 대문자 A–Z', hint: '위 가이드선(대문자 높이)과 기준선에 맞춰', chars: UPPER, kind: 'latin' },
    { group: 'lower', title: '영문 소문자 a–z', hint: 'x높이선·기준선에 맞춰 (내려가는 글자는 기준선 아래로)', chars: LOWER, kind: 'latin' },
    { group: 'digit', title: '숫자 0–9', hint: '기준선에 맞춰 한 칸에 하나씩', chars: DIGIT, kind: 'digit' },
    { group: 'punct', title: '문장부호 10자', hint: '가이드 기준선에 맞춰', chars: PUNCT, kind: 'punct' }
  ];
  var ALL_CHARS = [];
  INVENTORY.forEach(function (g) { g.chars.forEach(function (c) { ALL_CHARS.push(c); }); });

  // 어떤 글자가 태어나는지(참고용) — 임의의 완성형 음절 → 자모
  function jamoOfSyllable(code) {
    var s = code - 0xAC00;
    if (s < 0 || s > 11171) return null;
    var cho = Math.floor(s / 588), jung = Math.floor((s % 588) / 28), jong = s % 28;
    return { cho: cho, jung: jung, jong: jong };
  }
  function syllableCode(cho, jung, jong) { return 0xAC00 + (cho * 21 + jung) * 28 + jong; }

  /* 모음 분류: V=세로모음(ㅏㅐㅑㅒㅓㅔㅕㅖㅣ), H=가로모음(ㅗㅛㅜㅠㅡ), M=겹모음(ㅘㅙㅚㅝㅞㅟㅢ) */
  var VOWEL_CLASS = {};
  ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅣ'].forEach(function (c) { VOWEL_CLASS[c] = 'V'; });
  ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'].forEach(function (c) { VOWEL_CLASS[c] = 'H'; });
  ['ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'].forEach(function (c) { VOWEL_CLASS[c] = 'M'; });

  /* ------------------------------------------------------------------ */
  /* 2. 레이아웃 템플릿 8종 (음절 몸통 = 단위 정사각형 [0,1]², v 아래)    */
  /*    각 슬롯: {x,y,w,h}  — 자모 잉크 바운딩박스를 이 슬롯에 맞춤        */
  /* ------------------------------------------------------------------ */
  //   · 제미나이 기술 토론(R1·R2) 결과와 실측 렌더링을 반영한 최종 수치
  //     - 받침 높이를 전체의 약 31~33%로 올리고 폭을 0.64~0.70(겹받침 0.80~0.84)으로
  //     - 겹모음(M)은 중성 슬롯을 넓히고 maxStretch 1.55 허용(가로로 넓게 쓴 겹모음도 높이 확보)
  //     - 초성/종성의 둥근 자모(ㅇ·ㅎ)는 3~4% optical overshoot
  var TEMPLATES = {
    // 세로모음 · 받침 없음 (가, 나 …)
    V_N: {
      cho: { x: 0.05, y: 0.05, w: 0.42, h: 0.88 },
      jung: { x: 0.50, y: 0.02, w: 0.46, h: 0.95 }
    },
    // 세로모음 · 단순 받침 (각, 간, 갈 …)
    V_J: {
      cho: { x: 0.04, y: 0.03, w: 0.44, h: 0.60 },
      jung: { x: 0.51, y: 0.02, w: 0.45, h: 0.63 },
      jong: { x: 0.19, y: 0.66, w: 0.62, h: 0.32, maxStretch: 1.25 }
    },
    // 세로모음 · 겹받침 (값, 앉 …) — 겹받침은 가로·세로를 모두 키워 또렷하게
    V_JJ: {
      cho: { x: 0.04, y: 0.03, w: 0.44, h: 0.58 },
      jung: { x: 0.51, y: 0.02, w: 0.45, h: 0.61 },
      jong: { x: 0.08, y: 0.635, w: 0.84, h: 0.35, maxStretch: 1.5 }
    },
    // 가로모음 · 받침 없음 (고, 노 …)
    H_N: {
      cho: { x: 0.14, y: 0.04, w: 0.72, h: 0.50 },
      jung: { x: 0.03, y: 0.53, w: 0.94, h: 0.44 }
    },
    // 가로모음 · 단순 받침 (곡, 곤 …)
    H_J: {
      cho: { x: 0.15, y: 0.03, w: 0.70, h: 0.42 },
      jung: { x: 0.05, y: 0.39, w: 0.90, h: 0.30 },
      jong: { x: 0.19, y: 0.69, w: 0.62, h: 0.29, maxStretch: 1.25 }
    },
    // 가로모음 · 겹받침 (곬, 핥 …)
    H_JJ: {
      cho: { x: 0.15, y: 0.03, w: 0.70, h: 0.42 },
      jung: { x: 0.05, y: 0.39, w: 0.90, h: 0.30 },
      jong: { x: 0.08, y: 0.665, w: 0.84, h: 0.32, maxStretch: 1.5 }
    },
    // 겹모음 · 받침 없음 (과, 놔 …)
    //   겹모음(ㅘㅙㅚㅝㅞㅟㅢ)은 초성과 겹치지 않게 놓는다:
    //   · 초성은 왼쪽 위 상단(cho)
    //   · 겹모음 글리프를 덩어리로 나눠 가로모음 조각(ㅗ·ㅜ·ㅡ)은 초성 아래 왼쪽(jungH),
    //     세로모음 조각(ㅏ·ㅐ·ㅓ·ㅔ·ㅣ)은 오른쪽 세로(jungV)에 놓는다
    //   · 나눌 수 없는 통짜 글리프는 초성 오른쪽·아래를 감싸는 jungFull 슬롯에 놓는다
    M_N: {
      cho: { x: 0.07, y: 0.05, w: 0.40, h: 0.44 },
      jungH: { x: 0.06, y: 0.50, w: 0.50, h: 0.44, maxStretch: 1.25 },
      jungV: { x: 0.57, y: 0.02, w: 0.41, h: 0.95, maxStretch: 1.5 },
      jungFull: { x: 0.04, y: 0.02, w: 0.93, h: 0.95, maxStretch: 1.0 },
      jung: { x: 0.04, y: 0.02, w: 0.93, h: 0.95, maxStretch: 1.0 }
    },
    // 겹모음 · 단순 받침 (관, 괜 …)
    M_J: {
      cho: { x: 0.06, y: 0.03, w: 0.40, h: 0.38 },
      jungH: { x: 0.05, y: 0.415, w: 0.48, h: 0.22, maxStretch: 1.25 },
      jungV: { x: 0.55, y: 0.02, w: 0.43, h: 0.62, maxStretch: 1.5 },
      jungFull: { x: 0.04, y: 0.02, w: 0.93, h: 0.62, maxStretch: 1.0 },
      jung: { x: 0.04, y: 0.02, w: 0.93, h: 0.62, maxStretch: 1.0 },
      jong: { x: 0.19, y: 0.66, w: 0.62, h: 0.32, maxStretch: 1.25 }
    },
    // 겹모음 · 겹받침 (꿇, 핱 …)
    M_JJ: {
      cho: { x: 0.06, y: 0.03, w: 0.40, h: 0.38 },
      jungH: { x: 0.05, y: 0.415, w: 0.48, h: 0.22, maxStretch: 1.25 },
      jungV: { x: 0.55, y: 0.02, w: 0.43, h: 0.62, maxStretch: 1.5 },
      jungFull: { x: 0.04, y: 0.02, w: 0.93, h: 0.62, maxStretch: 1.0 },
      jung: { x: 0.04, y: 0.02, w: 0.93, h: 0.62, maxStretch: 1.0 },
      jong: { x: 0.08, y: 0.665, w: 0.84, h: 0.32, maxStretch: 1.5 }
    }
  };

  // 자모별 미세 보정 (제미나이 R1·R2 권고 반영 — 과하지 않게)
  //  · 초성/종성의 둥근 자모 ㅇ·ㅎ 은 optical overshoot
  //  · 세로모음 ㅏ·ㅑ 는 슬롯 왼쪽으로, ㅓ·ㅕ 는 오른쪽으로 약간 붙여 초성과의 결합을 자연스럽게
  var GLYPH_SCALE_BOOST = { 'ㅇ': 1.04, 'ㅎ': 1.03 };
  var VOWEL_ALIGN_X = { 'ㅏ': 0.36, 'ㅑ': 0.36, 'ㅓ': 0.64, 'ㅕ': 0.64 };

  function templateName(jungChar, jongIdx) {
    var vc = VOWEL_CLASS[jungChar];
    if (jongIdx === 0) return vc + '_N';
    var isCompound = JONG_COMPOUND.indexOf(JONG[jongIdx]) >= 0;
    if (vc === 'M') return isCompound ? 'M_JJ' : 'M_J';
    if (vc === 'V') return isCompound ? 'V_JJ' : 'V_J';
    return isCompound ? 'H_JJ' : 'H_J';
  }

  /* ------------------------------------------------------------------ */
  /* 3. 글리프 정규화/변환 유틸                                            */
  /* ------------------------------------------------------------------ */
  function glyphBBox(contours) { return Vec.contoursBBox(contours); }

  /** 윤곽선 정리 + 권선 정규화 + bbox 캐시. 좌표는 [0,1] 정규화 셀(또는 임의 좌표계) */
  function normalizeGlyph(contours) {
    var cs = Vec.cleanupContours(contours, 1e-7);
    cs = Vec.normalizeWinding(cs);
    var bb = Vec.contoursBBox(cs);
    return { contours: cs, bbox: bb };
  }

  function glyphFromContoursNormalized(contours) {
    // 임의 좌표 윤곽선을 [0,1]² 로 정규화 (bbox 기준)
    var bb = Vec.contoursBBox(contours);
    if (!bb) return { contours: [], bbox: null };
    var w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
    var sx = w > 0 ? 1 / w : 1, sy = h > 0 ? 1 / h : 1;
    var out = [];
    for (var i = 0; i < contours.length; i++) {
      var pts = contours[i], r = new Array(pts.length);
      for (var j = 0; j < pts.length; j++) r[j] = { x: (pts[j].x - bb.x0) * sx, y: (pts[j].y - bb.y0) * sy };
      out.push(r);
    }
    return normalizeGlyph(out);
  }

  /** 이진 마스크 팽창(4-이웃) — 받침용 글리프를 살짝 두껍게 만들 때 사용 */
  function dilateMask(mask, W, H, threshold, radius) {
    var th = threshold === undefined ? 128 : threshold;
    var r = radius === undefined ? 1 : radius;
    var src = new Uint8Array(W * H);
    for (var i = 0; i < W * H; i++) src[i] = mask[i] >= th ? 255 : 0;
    for (var k = 0; k < r; k++) {
      var dst = new Uint8Array(src);
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var idx = y * W + x;
          if (src[idx]) continue;
          if ((x > 0 && src[idx - 1]) || (x < W - 1 && src[idx + 1]) ||
              (y > 0 && src[idx - W]) || (y < H - 1 && src[idx + W])) dst[idx] = 255;
        }
      }
      src = dst;
    }
    return src;
  }

  /**
   * 같은 마스크에서 일반 글리프와 "살짝 두꺼운" 받침용 글리프를 함께 만든다.
   * (초성 글리프를 받침으로 축소하면 획이 가늘어 보이는 문제를 보정 — Gemini R1/R2 논의)
   */
  function glyphVariantsFromMask(mask, W, H, opts) {
    opts = opts || {};
    var th = opts.threshold === undefined ? 128 : opts.threshold;
    var normal = glyphFromMask(mask, W, H, opts);
    normal.thick = null;
    var r = opts.thickRadius === undefined ? 1 : opts.thickRadius;
    if (r > 0 && normal.bbox) {
      var dm = dilateMask(mask, W, H, th, r);
      var thick = glyphFromMask(dm, W, H, opts);
      if (thick.bbox) normal.thick = thick;
    }
    return normal;
  }

  /** 마스크(W×H, threshold 이상=잉크) → [0,1] 정규화 글리프 */
  function glyphFromMask(mask, W, H, opts) {
    opts = opts || {};
    var th = opts.threshold === undefined ? 128 : opts.threshold;
    var tr = Vec.traceMask(mask, W, H, th, { tolerance: opts.tolerance === undefined ? 0.75 : opts.tolerance, minArea: opts.minArea === undefined ? 4 : opts.minArea });
    var norm = [];
    for (var i = 0; i < tr.length; i++) {
      var poly = tr[i], r = new Array(poly.length);
      for (var j = 0; j < poly.length; j++) r[j] = { x: poly[j].x / W, y: poly[j].y / H };
      norm.push(r);
    }
    var g = normalizeGlyph(norm);
    return g;
  }

  /* ------------------------------------------------------------------ */
  /* 4. 음절 합성                                                         */
  /* ------------------------------------------------------------------ */
  // 음절 몸통(폰트 단위): x∈[SYL.x, SYL.x+SYL.w], y∈[SYL.bottom, SYL.top]
  var SYL = { x: 40, w: 920, top: 870, bottom: 10 };
  var SYL_H = SYL.top - SYL.bottom; // 860
  var UPM = 1000;
  var LAT_SCALE = 1100;   // 영문/숫자: 셀 1칸 = 1100 폰트 단위
  var LAT_BASE_V = 0.72;  // 기준선의 셀 v 좌표
  var LAT_PAD = 60;       // 영문 좌우 여백(폰트 단위)
  // 필기 패드 가이드선 좌표(셀 v 좌표) — 화면(drawPad)과 템플릿 스펙이 같은 값을 쓴다
  var LATIN_GUIDE = {
    baselineV: LAT_BASE_V,
    xHeightV: LAT_BASE_V - 480 / LAT_SCALE,
    capHeightV: LAT_BASE_V - 700 / LAT_SCALE
  };

  /** 글리프를 슬롯(단위 정사각형)에 맞춰 폰트 좌표 윤곽선으로 변환 */
  function placeInSlot(glyph, slot, unit) {
    // unit: {x, w, top, h}  → fx = unit.x + u*unit.w ; fy = unit.top - v*unit.h
    var bb = glyph.bbox, contours = glyph.contours;
    var gw = bb.x1 - bb.x0, gh = bb.y1 - bb.y0;
    if (gw <= 1e-9 || gh <= 1e-9) return [];
    var sb = slot.scaleBoost || 1;
    var sw = slot.w * sb, sh = slot.h * sb;
    var sxFull = sw / gw, syFull = sh / gh;
    var contain = Math.min(sxFull, syFull);
    var ms = slot.maxStretch || 1.0;
    var sx = Math.min(sxFull, contain * ms);
    var sy = Math.min(syFull, contain * ms);
    // 슬롯 안 정렬 (기본 가운데, alignX 로 좌우 미세 조정)
    var ax = slot.alignX === undefined ? 0.5 : slot.alignX;
    var offX = slot.x + (slot.w - gw * sx) * ax - bb.x0 * sx;  // u = offX + gx*sx
    var offY = slot.y + (slot.h - gh * sy) / 2 - bb.y0 * sy;   // v = offY + gy*sy
    var a = unit.w * sx, e = unit.x + unit.w * offX;
    var d = -unit.h * sy, f = unit.top - unit.h * offY;
    var m = [a, 0, 0, d, e, f];
    return Vec.transformContours(contours, m);
  }

  function slotForCho(tpl, choChar) {
    var s = tpl.cho;
    var b = GLYPH_SCALE_BOOST[choChar];
    if (!b) return s;
    return { x: s.x, y: s.y, w: s.w, h: s.h, maxStretch: s.maxStretch, scaleBoost: b };
  }
  function slotForJong(tpl, jongChar) {
    var s = tpl.jong;
    var b = GLYPH_SCALE_BOOST[jongChar];
    if (!b) return s;
    return { x: s.x, y: s.y, w: s.w, h: s.h, maxStretch: s.maxStretch, scaleBoost: b };
  }
  function slotForJung(tpl, jungChar) {
    var s = tpl.jung;
    var ax = VOWEL_ALIGN_X[jungChar];
    if (ax === undefined) return s;
    return { x: s.x, y: s.y, w: s.w, h: s.h, maxStretch: s.maxStretch, alignX: ax };
  }

  /* 윤곽선을 연결 요소(붓획 덩어리)로 묶는다.
     윤곽선을 작은 래스터로 그려 잉크가 맞닿은 픽셀끼리 플러드필로 묶은 뒤,
     각 윤곽선을 가장 가까운 잉크 픽셀의 덩어리에 배정한다(속 빈 구멍 윤곽은 둘러싼 덩어리에 속한다).
     바운딩박스만 비교하면 ㅝ의 ㅓ 가로획처럼 ㅜ 끝에 살짝 닿는 경우까지 합쳐져 버린다. */
  function clusterContoursByBBox(contours) {
    var n = contours.length, i;
    if (!n) return [];
    var parent = [];
    for (i = 0; i < n; i++) parent.push(i);
    function find(a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
    function union(a, b) { var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }
    var boxes = contours.map(function (ct) { return Vec.contoursBBox([ct]); });
    var TOL = 0.012;
    for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
      var A = boxes[a], B = boxes[b];
      if (!A || !B) continue;
      var ox = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0);
      var oy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
      if (ox > -TOL && oy > -TOL) union(a, b);
    }
    var map = {}, out = [];
    for (i = 0; i < n; i++) {
      var r = find(i);
      if (!map[r]) { map[r] = { contours: [] }; out.push(map[r]); }
      map[r].contours.push(contours[i]);
    }
    out.forEach(function (c) { c.bbox = Vec.contoursBBox(c.contours); });
    return out;
  }

  function clusterContours(contours) {
    var n = contours.length;
    if (!n) return [];
    if (typeof document === 'undefined' || !document.createElement) return clusterContoursByBBox(contours);
    var all = Vec.contoursBBox(contours);
    if (!all) return [];
    var bw = all.x1 - all.x0, bh = all.y1 - all.y0;
    if (bw <= 1e-9 || bh <= 1e-9) return clusterContoursByBBox(contours);
    var R = 144, span = Math.max(bw, bh), pad = 2;
    var sc = (R - pad * 2) / span;
    var offX = (R - bw * sc) / 2 - all.x0 * sc, offY = (R - bh * sc) / 2 - all.y0 * sc;
    var cv = document.createElement('canvas'); cv.width = R; cv.height = R;
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return clusterContoursByBBox(contours);
    ctx.fillStyle = '#000';
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var ct = contours[i];
      for (var k = 0; k < ct.length; k++) {
        var x = ct[k].x * sc + offX, y = ct[k].y * sc + offY;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    ctx.fill('evenodd');
    var data = ctx.getImageData(0, 0, R, R).data;
    var labels = new Int32Array(R * R);
    for (i = 0; i < R * R; i++) labels[i] = -1;
    var count = 0, stack = [];
    for (var s = 0; s < R * R; s++) {
      if (labels[s] !== -1 || data[s * 4 + 3] < 128) continue;
      labels[s] = count; stack.push(s);
      while (stack.length) {
        var q = stack.pop(), qx = q % R, qy = (q - qx) / R;
        if (qx > 0 && labels[q - 1] === -1 && data[(q - 1) * 4 + 3] >= 128) { labels[q - 1] = count; stack.push(q - 1); }
        if (qx < R - 1 && labels[q + 1] === -1 && data[(q + 1) * 4 + 3] >= 128) { labels[q + 1] = count; stack.push(q + 1); }
        if (qy > 0 && labels[q - R] === -1 && data[(q - R) * 4 + 3] >= 128) { labels[q - R] = count; stack.push(q - R); }
        if (qy < R - 1 && labels[q + R] === -1 && data[(q + R) * 4 + 3] >= 128) { labels[q + R] = count; stack.push(q + R); }
      }
      count++;
    }
    if (count <= 1) return [{ contours: contours.slice(), bbox: all }];
    var buckets = {};
    for (var c = 0; c < n; c++) {
      var pts = contours[c], lab = -1;
      var step = Math.max(1, Math.floor(pts.length / 16));
      for (var pi = 0; pi < pts.length && lab < 0; pi += step) {
        var px = Math.round(pts[pi].x * sc + offX), py = Math.round(pts[pi].y * sc + offY);
        for (var r = 1; r <= 4 && lab < 0; r++) {
          for (var dy = -r; dy <= r && lab < 0; dy++) for (var dx = -r; dx <= r; dx++) {
            var xx = px + dx, yy = py + dy;
            if (xx < 0 || yy < 0 || xx >= R || yy >= R) continue;
            var l = labels[yy * R + xx];
            if (l >= 0) { lab = l; break; }
          }
        }
      }
      if (lab < 0) lab = 0;
      (buckets[lab] = buckets[lab] || []).push(contours[c]);
    }
    return Object.keys(buckets).map(function (k) {
      var cs = buckets[k];
      return { contours: cs, bbox: Vec.contoursBBox(cs) };
    });
  }

  /** 겹모음(ㅘㅙㅚㅝㅞㅟㅢ) 자모 글리프 배치 → 윤곽선 배열들
   *  글리프를 덩어리로 나눠 가로모음 조각(ㅗ·ㅜ·ㅡ)은 초성 아래 왼쪽(jungH),
   *  세로모음 조각(ㅏ·ㅐ·ㅓ·ㅔ·ㅣ)은 오른쪽 세로(jungV) 슬롯에 놓는다.
   *  나눌 수 없으면(획이 한 덩어리로 붙어 있으면) 통짜 글리프를 jungFull 슬롯에 놓는다. */
  function placeCompoundJung(gJung, tpl, unit) {
    // 같은 겹모음 글리프는 빌드 내내 여러 음절에 재사용되므로 분할 결과를 글리프에 캐시한다.
    var comps = gJung._mCluster;
    if (comps === undefined) { comps = clusterContours(gJung.contours); gJung._mCluster = comps; }
    if (comps.length >= 2) {
      var groupH = { contours: [] }, groupV = { contours: [] };
      for (var i = 0; i < comps.length; i++) {
        var c = comps[i], bb = c.bbox;
        if (!bb) continue;
        var w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
        var cx = (bb.x0 + bb.x1) / 2;
        // 세로모음 조각: 세로로 길거나 오른쪽에 있는 조각
        var isVertical = (h >= w * 1.15) || cx >= 0.56;
        var grp = isVertical ? groupV : groupH;
        for (var k = 0; k < c.contours.length; k++) grp.contours.push(c.contours[k]);
      }
      if (groupH.contours.length && groupV.contours.length && tpl.jungH && tpl.jungV) {
        groupH.bbox = Vec.contoursBBox(groupH.contours);
        groupV.bbox = Vec.contoursBBox(groupV.contours);
        return [
          placeInSlot({ contours: groupH.contours, bbox: groupH.bbox }, tpl.jungH, unit),
          placeInSlot({ contours: groupV.contours, bbox: groupV.bbox }, tpl.jungV, unit)
        ];
      }
    }
    return [placeInSlot(gJung, tpl.jungFull || tpl.jung, unit)];
  }

  function composeSyllableParts(choChar, jungChar, jongChar, glyphs) {
    var tplName = templateName(jungChar, jongChar ? JONG.indexOf(jongChar) : 0);
    var tpl = TEMPLATES[tplName];
    var unit = { x: SYL.x, w: SYL.w, top: SYL.top, h: SYL_H };
    var out = [];
    var gCho = glyphs[choChar];
    if (!gCho || !gCho.bbox) return null;
    var parts = [placeInSlot(gCho, slotForCho(tpl, choChar), unit)];
    var gJung = glyphs[jungChar];
    if (!gJung || !gJung.bbox) return null;
    if (VOWEL_CLASS[jungChar] === 'M') {
      var mparts = placeCompoundJung(gJung, tpl, unit);
      for (var mi = 0; mi < mparts.length; mi++) parts.push(mparts[mi]);
    } else {
      parts.push(placeInSlot(gJung, slotForJung(tpl, jungChar), unit));
    }
    if (jongChar) {
      var gJong = glyphs[jongChar];
      if (!gJong || !gJong.bbox) return null;
      // 단순 받침(초성 글리프 재사용)은 축소되며 획이 가늘어지므로 살짝 팽창된 변형을 쓴다.
      // 겹받침(ㄳ·ㄵ…)은 받침 모양으로 이미 그려져 있어 원본을 그대로 쓴다(팽창하면 뭉개짐).
      if (gJong.thick && gJong.thick.bbox && JONG_COMPOUND.indexOf(jongChar) < 0) gJong = gJong.thick;
      parts.push(placeInSlot(gJong, slotForJong(tpl, jongChar), unit));
    }
    for (var p = 0; p < parts.length; p++) for (var c = 0; c < parts[p].length; c++) out.push(parts[p][c]);
    return { contours: out, template: tplName };
  }

  function composeSyllable(syllableCodeOrChar, glyphs) {
    var code = typeof syllableCodeOrChar === 'string' ? syllableCodeOrChar.charCodeAt(0) : syllableCodeOrChar;
    var j = jamoOfSyllable(code);
    if (!j) return null;
    var choChar = CHO[j.cho], jungChar = JUNG[j.jung], jongChar = JONG[j.jong];
    return composeSyllableParts(choChar, jungChar, jongChar, glyphs);
  }

  /* ------------------------------------------------------------------ */
  /* 5. 영문·숫자·문장부호·호환용 자모 배치                               */
  /* ------------------------------------------------------------------ */
  function placeLatin(glyph) {
    var m = [LAT_SCALE, 0, 0, -LAT_SCALE, -0.5 * LAT_SCALE, LAT_BASE_V * LAT_SCALE];
    return Vec.transformContours(glyph.contours, m);
  }
  function contoursBBoxInt(contours) {
    var bb = Vec.contoursBBox(contours);
    if (!bb) return null;
    return { x0: Math.round(bb.x0), y0: Math.round(bb.y0), x1: Math.round(bb.x1), y1: Math.round(bb.y1) };
  }
  function shiftContours(contours, dx, dy) {
    if (!dx && !dy) return contours;
    var out = [];
    for (var i = 0; i < contours.length; i++) {
      var pts = contours[i], r = new Array(pts.length);
      for (var j = 0; j < pts.length; j++) r[j] = { x: pts[j].x + dx, y: pts[j].y + dy };
      out.push(r);
    }
    return out;
  }

  var PUNCT_SPEC = {
    '.': { boxW: 240, boxH: 220, anchor: 'bottom', anchorY: 20, minAdv: 260 },
    ',': { boxW: 240, boxH: 300, anchor: 'bottom', anchorY: -70, minAdv: 260 },
    '!': { boxW: 220, boxH: 680, anchor: 'bottom', anchorY: 20, minAdv: 320 },
    '?': { boxW: 420, boxH: 680, anchor: 'bottom', anchorY: 20, minAdv: 500 },
    "'": { boxW: 200, boxH: 240, anchor: 'top', anchorY: 760, minAdv: 240 },
    '"': { boxW: 380, boxH: 240, anchor: 'top', anchorY: 760, minAdv: 400 },
    '-': { boxW: 420, boxH: 200, anchor: 'middle', anchorY: 400, minAdv: 440 },
    ':': { boxW: 220, boxH: 440, anchor: 'middle', anchorY: 330, minAdv: 260 },
    '(': { boxW: 260, boxH: 740, anchor: 'middle', anchorY: 340, minAdv: 320 },
    ')': { boxW: 260, boxH: 740, anchor: 'middle', anchorY: 340, minAdv: 320 }
  };

  function placePunctuation(ch, glyph, specOverride) {
    var sp = specOverride || PUNCT_SPEC[ch];
    var bb = glyph.bbox, gw = bb.x1 - bb.x0, gh = bb.y1 - bb.y0;
    var s = Math.min(sp.boxW / gw, sp.boxH / gh);
    var inkW = gw * s, inkH = gh * s;
    var adv = Math.max(Math.round(inkW + 2 * LAT_PAD), sp.minAdv);
    // 수평: 가운데
    var m = [s, 0, 0, -s, 0, 0];
    var cs = Vec.transformContours(glyph.contours, m); // x: gx*s, y: -gy*s (y 위로)
    var b2 = Vec.contoursBBox(cs);
    var dx = Math.round((adv - (b2.x1 - b2.x0)) / 2 - b2.x0);
    var dy;
    // 폰트 좌표(y 위)에서는 b2.y0 이 아래쪽, b2.y1 이 위쪽
    if (sp.anchor === 'bottom') dy = sp.anchorY - b2.y0;
    else if (sp.anchor === 'top') dy = sp.anchorY - b2.y1;
    else dy = sp.anchorY - (b2.y0 + b2.y1) / 2;
    cs = shiftContours(cs, dx, dy);
    return { contours: cs, advance: adv };
  }

  /** 독립 자모(호환용 자모 U+3131~U+3163) — 셀 전체를 폰트 박스로 직접 매핑 */
  function placeStandaloneJamo(glyph) {
    // gx∈[0,1] → x 0..1000 ; gy∈[0,1] → y 870..10
    var m = [UPM, 0, 0, -SYL_H, 0, SYL.top];
    var cs = Vec.transformContours(glyph.contours, m);
    var bb = Vec.contoursBBox(cs);
    var pad = 55;
    var dx = pad - bb.x0;
    cs = shiftContours(cs, dx, 0);
    var inkW = bb.x1 - bb.x0;
    var adv = Math.max(Math.round(inkW + 2 * pad), 300);
    if (adv > UPM) adv = UPM;
    return { contours: cs, advance: adv };
  }

  /* ------------------------------------------------------------------ */
  /* 6. 폰트 빌드: 글리프 맵(123자) → TTF 바이트                            */
  /* ------------------------------------------------------------------ */
  function hex4(n) { var s = n.toString(16).toUpperCase(); while (s.length < 4) s = '0' + s; return s; }

  function madeContours(glyphs, ch) {
    var g = glyphs[ch];
    return (g && g.bbox && g.contours.length) ? g : null;
  }

  function makeNotdef() {
    // 빈 네모 상자(.notdef) — 글자 없음 표시
    function rect(x0, y0, x1, y1, cw) {
      // y 위 기준, 시계 방향(TrueType 바깥 윤곽 = shoelace 음수)
      var pts = [{ x: x0, y: y0 }, { x: x0, y: y1 }, { x: x1, y: y1 }, { x: x1, y: y0 }];
      return cw ? pts.reverse() : pts;
    }
    var outer = rect(90, 0, 910, 760);          // y-up: 시계 방향
    var inner = [{ x: 150, y: 60 }, { x: 850, y: 60 }, { x: 850, y: 700 }, { x: 150, y: 700 }];
    // outer: (90,0)->(90,760)->(910,760)->(910,0): shoelace? 계산: 시계 방향(음수)이 되게 rect에서 역순 처리함
    return { name: '.notdef', advance: 1000, contours: [outer, inner] };
  }

  /**
   * 글리프 맵으로 전체 폰트를 빌드한다.
   * @param glyphs  {char: {contours,bbox}} — 셀 좌표 [0,1]
   * @param opts    {familyName, styleName, version, vendor, ...ttf 옵션}
   * @returns {bytes: Uint8Array, stats: {syllables, compatJamo, latin, digits, punct, missing: [...], templatesUsed: {...}}}
   */
  function buildFontFromGlyphs(glyphs, opts) {
    opts = opts || {};
    var stats = { syllables: 0, compatJamo: 0, syllablesSkipped: 0, missing: [], templatesUsed: {} };
    var outGlyphs = [];
    outGlyphs.push(makeNotdef());
    // space
    outGlyphs.push({ name: 'space', unicodes: [0x20], advance: 340, contours: [] });

    // 있는 글자 확인
    var available = {};
    ALL_CHARS.forEach(function (c) { if (madeContours(glyphs, c)) available[c] = true; else stats.missing.push(c); });

    /* --- (1) 한글 완성형 11,172자 --- */
    for (var s = 0; s < 11172; s++) {
      var code = 0xAC00 + s;
      var j = jamoOfSyllable(code);
      var choChar = CHO[j.cho], jungChar = JUNG[j.jung], jongChar = JONG[j.jong];
      if (!available[choChar] || !available[jungChar] || (jongChar && !available[jongChar])) { stats.syllablesSkipped++; continue; }
      var comp = composeSyllableParts(choChar, jungChar, jongChar, glyphs);
      if (!comp) { stats.syllablesSkipped++; continue; }
      stats.syllables++;
      stats.templatesUsed[comp.template] = (stats.templatesUsed[comp.template] || 0) + 1;
      outGlyphs.push({ name: 'uni' + hex4(code), unicodes: [code], advance: UPM, contours: comp.contours });
    }

    /* --- (2) 호환용 자모 U+3131~U+3163 (51자) --- */
    for (var cp = 0x3131; cp <= 0x3163; cp++) {
      var jc = String.fromCharCode(cp);
      var g = madeContours(glyphs, jc);
      if (!g) continue; // 예: ㄸ/ㅃ 등 없으면 건너뜀
      var pl = placeStandaloneJamo(g);
      stats.compatJamo++;
      outGlyphs.push({ name: 'uni' + hex4(cp), unicodes: [cp], advance: pl.advance, contours: pl.contours });
    }

    /* --- (3) 영문 대문자/소문자 --- */
    function addLatin(chars) {
      var list = [];
      chars.forEach(function (ch) {
        var g = madeContours(glyphs, ch);
        if (!g) return;
        var cs = placeLatin(g);
        var bb = contoursBBoxInt(cs);
        // 가로 정렬: xMin = LAT_PAD
        cs = shiftContours(cs, LAT_PAD - bb.x0, 0);
        bb = contoursBBoxInt(cs);
        var adv = Math.max((bb.x1 - bb.x0) + 2 * LAT_PAD, 220);
        list.push({ ch: ch, cp: ch.charCodeAt(0), cs: cs, adv: adv, bb: bb });
      });
      list.forEach(function (it) {
        outGlyphs.push({ name: 'uni' + hex4(it.cp), unicodes: [it.cp], advance: it.adv, contours: it.cs });
      });
      return list.length;
    }
    addLatin(UPPER);
    addLatin(LOWER);

    /* --- (4) 숫자 (고정폭 정렬) --- */
    var digitsPrepared = [];
    DIGIT.forEach(function (ch) {
      var g = madeContours(glyphs, ch);
      if (!g) return;
      var cs = placeLatin(g);
      var bb = contoursBBoxInt(cs);
      digitsPrepared.push({ ch: ch, cs: cs, bb: bb, cp: ch.charCodeAt(0) });
    });
    if (digitsPrepared.length) {
      var maxW = 0;
      digitsPrepared.forEach(function (d) { if (d.bb.x1 - d.bb.x0 > maxW) maxW = d.bb.x1 - d.bb.x0; });
      var dAdv = maxW + 2 * LAT_PAD;
      digitsPrepared.forEach(function (d) {
        var w = d.bb.x1 - d.bb.x0;
        var dx = Math.round((dAdv - w) / 2 - d.bb.x0);
        outGlyphs.push({ name: 'uni' + hex4(d.cp), unicodes: [d.cp], advance: dAdv, contours: shiftContours(d.cs, dx, 0) });
      });
    }

    /* --- (5) 문장부호 (+ 곱은따옴표·줄표 별칭 매핑) --- */
    var ALIAS = {
      "'": [0x2018, 0x2019],
      '"': [0x201C, 0x201D],
      '-': [0x2013, 0x2014]
    };
    PUNCT.forEach(function (ch) {
      var g = madeContours(glyphs, ch);
      if (!g) return;
      var pl = placePunctuation(ch, g);
      var unis = [ch.charCodeAt(0)].concat(ALIAS[ch] || []);
      outGlyphs.push({ name: 'uni' + hex4(ch.charCodeAt(0)), unicodes: unis, advance: pl.advance, contours: pl.contours });
    });
    // 가운뎃점(·, U+00B7)은 줄표(-) 모양을 빌리지 않고, 마침표(.) 글리프를 가운데 높이에 작게 놓아 만든다.
    var gMid = madeContours(glyphs, '.');
    if (gMid) {
      var MIDDOT_SPEC = { boxW: 220, boxH: 220, anchor: 'middle', anchorY: 400, minAdv: 260 };
      var plMid = placePunctuation('.', gMid, MIDDOT_SPEC);
      outGlyphs.push({ name: 'uni00B7', unicodes: [0x00B7], advance: plMid.advance, contours: plMid.contours });
    }

    var spec = {
      familyName: opts.familyName || '내 손글씨',
      styleName: opts.styleName || 'Regular',
      version: opts.version || '1.000',
      vendor: opts.vendor || 'HWFD',
      license: opts.license || '이 글꼴은 손글씨 글꼴 생성기로 만들었습니다. 자유롭게 사용·공유할 수 있습니다.',
      upm: UPM,
      ascent: opts.ascent === undefined ? 900 : opts.ascent,
      descent: opts.descent === undefined ? -100 : opts.descent,
      typoAscender: opts.typoAscender === undefined ? 900 : opts.typoAscender,
      typoDescender: opts.typoDescender === undefined ? -100 : opts.typoDescender,
      typoLineGap: 0,
      lineGap: 0,
      xHeight: 480,
      capHeight: 700,
      created: opts.created || new Date(Date.UTC(2026, 11, 18, 0, 0, 0)),
      unicodeRange1: 0x80000001,   // Basic Latin + General Punctuation
      unicodeRange2: 0x01100000,   // Hangul Compatibility Jamo(52) + Hangul Syllables(56)
      curveThresholdDeg: opts.curveThresholdDeg === undefined ? 150 : opts.curveThresholdDeg,
      postFormat: opts.postFormat || 2,
      glyphs: outGlyphs
    };
    var bytes = HW.TTF.build(spec);
    stats.totalGlyphs = outGlyphs.length;
    return { bytes: bytes, stats: stats, glyphCount: outGlyphs.length };
  }

  /* ------------------------------------------------------------------ */
  /* 7. 템플릿 제작용 스펙 내보내기                                        */
  /* ------------------------------------------------------------------ */
  function exportSpecForTemplate() {
    return {
      inventory: INVENTORY.map(function (g) { return { group: g.group, title: g.title, hint: g.hint, kind: g.kind, chars: g.chars.slice() }; }),
      total: ALL_CHARS.length,
      punctSpec: PUNCT_SPEC,
      latin: LATIN_GUIDE,
      templates: TEMPLATES
    };
  }

  HW.engine = {
    UPM: UPM, SYL: SYL, TEMPLATES: TEMPLATES,
    CHO: CHO, JUNG: JUNG, JONG: JONG, JONG_COMPOUND: JONG_COMPOUND,
    PUNCT: PUNCT, UPPER: UPPER, LOWER: LOWER, DIGIT: DIGIT,
    INVENTORY: INVENTORY, ALL_CHARS: ALL_CHARS, latin: LATIN_GUIDE,
    VOWEL_CLASS: VOWEL_CLASS, PUNCT_SPEC: PUNCT_SPEC,
    templateName: templateName, jamoOfSyllable: jamoOfSyllable, syllableCode: syllableCode,
    normalizeGlyph: normalizeGlyph, glyphFromMask: glyphFromMask,
    dilateMask: dilateMask, glyphVariantsFromMask: glyphVariantsFromMask,
    glyphFromContoursNormalized: glyphFromContoursNormalized,
    composeSyllable: composeSyllable, composeSyllableParts: composeSyllableParts,
    clusterContours: clusterContours, placeCompoundJung: placeCompoundJung,
    placeInSlot: placeInSlot, placeLatin: placeLatin, placePunctuation: placePunctuation,
    placeStandaloneJamo: placeStandaloneJamo,
    buildFontFromGlyphs: buildFontFromGlyphs, exportSpecForTemplate: exportSpecForTemplate,
    hex4: hex4
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.engine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
