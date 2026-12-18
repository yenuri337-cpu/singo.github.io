/* ============================================================================
 * font_engine.js — 한글 조합형+완성형 손글씨 글꼴 엔진 (순수 JS, 의존성 0)
 *
 *   입력: 사용자가 쓴 글자(글리프) 123개
 *          · 초성 19 + 중성 21 + 겹받침 11
 *            (단순 받침 16자는 초성 글리프를 그대로 축소해 재사용)
 *          · 영문 대문자 26 + 소문자 26 + 숫자 10 + 문장부호 10
 *   출력: 유니코드 한글 완성형 11,172자(0xAC00~0xD7A3)를 8가지 레이아웃 템플릿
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
    // 세로모음 · 겹받침 (값, 앉 …)
    V_JJ: {
      cho: { x: 0.04, y: 0.03, w: 0.44, h: 0.60 },
      jung: { x: 0.51, y: 0.02, w: 0.45, h: 0.63 },
      jong: { x: 0.11, y: 0.66, w: 0.78, h: 0.32, maxStretch: 1.20 }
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
      jong: { x: 0.11, y: 0.69, w: 0.78, h: 0.29, maxStretch: 1.20 }
    },
    // 겹모음 · 받침 없음 (과, 놔 …)
    M_N: {
      cho: { x: 0.04, y: 0.05, w: 0.42, h: 0.88 },
      jung: { x: 0.47, y: 0.02, w: 0.52, h: 0.95, maxStretch: 1.75 }
    },
    // 겹모음 · 받침 (관, 괜 …)  — 단순·겹받침 공용
    M_J: {
      cho: { x: 0.04, y: 0.03, w: 0.42, h: 0.60 },
      jung: { x: 0.45, y: 0.02, w: 0.54, h: 0.63, maxStretch: 1.75 },
      jong: { x: 0.19, y: 0.66, w: 0.62, h: 0.32, maxStretch: 1.25 }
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
    if (vc === 'M') return 'M_J';
    var isCompound = JONG_COMPOUND.indexOf(JONG[jongIdx]) >= 0;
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
    parts.push(placeInSlot(gJung, slotForJung(tpl, jungChar), unit));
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

  function placePunctuation(ch, glyph) {
    var sp = PUNCT_SPEC[ch];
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
      '-': [0x2013, 0x2014, 0x00B7]
    };
    PUNCT.forEach(function (ch) {
      var g = madeContours(glyphs, ch);
      if (!g) return;
      var pl = placePunctuation(ch, g);
      var unis = [ch.charCodeAt(0)].concat(ALIAS[ch] || []);
      outGlyphs.push({ name: 'uni' + hex4(ch.charCodeAt(0)), unicodes: unis, advance: pl.advance, contours: pl.contours });
    });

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
    placeInSlot: placeInSlot, placeLatin: placeLatin, placePunctuation: placePunctuation,
    placeStandaloneJamo: placeStandaloneJamo,
    buildFontFromGlyphs: buildFontFromGlyphs, exportSpecForTemplate: exportSpecForTemplate,
    hex4: hex4
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.engine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
