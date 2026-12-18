/* ============================================================================
 * ttf_builder.js — 순수 JS TrueType(.ttf) 바이너리 작성기 (의존성 0, 외부 라이브러리 없음)
 *
 *   작성 테이블: head, hhea, maxp, OS/2(v4), hmtx, cmap(fmt4), loca(long), glyf,
 *               name, post(v2.0)
 *   · 모든 윤곽선은 단순 글리프(직선 세그먼트, on-curve 점)로 기록한다.
 *   · 폰트 좌표계: y 위, 단위 = font unit (UPM 1000).
 *   · 입력 spec.glyphs[0] 은 반드시 .notdef(gid 0).
 * ========================================================================== */
(function (root) {
  'use strict';
  var HW = (root.HW = root.HW || {});

  /* ---------------- 작은 바이트 기록기 ---------------- */
  function Writer(cap) {
    this.buf = new Uint8Array(cap || 4096);
    this.len = 0;
  }
  Writer.prototype._ensure = function (n) {
    if (this.len + n <= this.buf.length) return;
    var cap = this.buf.length;
    while (cap < this.len + n) cap *= 2;
    var nb = new Uint8Array(cap);
    nb.set(this.buf.subarray(0, this.len));
    this.buf = nb;
  };
  Writer.prototype.u8 = function (v) { this._ensure(1); this.buf[this.len++] = v & 0xFF; };
  Writer.prototype.i8 = function (v) { this.u8(v < 0 ? v + 256 : v); };
  Writer.prototype.u16 = function (v) { this._ensure(2); this.buf[this.len++] = (v >>> 8) & 0xFF; this.buf[this.len++] = v & 0xFF; };
  Writer.prototype.i16 = function (v) { if (v < 0) v += 65536; this.u16(v & 0xFFFF); };
  Writer.prototype.u32 = function (v) { this._ensure(4); this.buf[this.len++] = (v >>> 24) & 0xFF; this.buf[this.len++] = (v >>> 16) & 0xFF; this.buf[this.len++] = (v >>> 8) & 0xFF; this.buf[this.len++] = v & 0xFF; };
  Writer.prototype.i32 = function (v) { this.u32(v >>> 0); };
  Writer.prototype.tag = function (s) { for (var i = 0; i < s.length; i++) this.u8(s.charCodeAt(i)); };
  Writer.prototype.bytes = function (arr) { this._ensure(arr.length); this.buf.set(arr, this.len); this.len += arr.length; };
  Writer.prototype.pad = function (align) {
    while (this.len % align !== 0) this.u8(0);
  };
  Writer.prototype.slice = function () { return this.buf.slice(0, this.len); };

  function u16be(b, o) { return (b[o] << 8) | b[o + 1]; }
  function u32be(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }

  /** 4바이트 경계 체크섬 (부족한 부분은 0으로 간주) */
  function checksum(bytes) {
    var sum = 0, n = bytes.length;
    for (var i = 0; i < n; i += 4) {
      var w = ((bytes[i] || 0) << 24) | ((bytes[i + 1] || 0) << 16) | ((bytes[i + 2] || 0) << 8) | (bytes[i + 3] || 0);
      sum = (sum + (w >>> 0)) >>> 0;
    }
    return sum;
  }

  /* ---------------- 글리프 준비(정수화·정리) ---------------- */
  /**
   * 곡선 평활화: 회전각이 완만한(내각 ≥ thresholdDeg) 꼭짓점을 off-curve 로 표시한다.
   * TrueType 은 "연속 off-curve 점 사이의 중점 = 암시적 on-curve" 이차 B-스플라인을
   * 자동 삽입하므로, 점을 늘리지 않고도 곡선이 부드러워진다.
   * 날카로운 모서리(예: ㄱ 의 90° 꺾임)는 on-curve 로 남는다.
   */
  function classifyOnCurve(contours, thresholdDeg) {
    var out = [];
    var cosT = (thresholdDeg && thresholdDeg > 0) ? Math.cos(thresholdDeg * Math.PI / 180) : -2;
    for (var c = 0; c < contours.length; c++) {
      var pts = contours[c], n = pts.length, on = new Array(n);
      if (!(thresholdDeg > 0) || n < 4) { for (var i = 0; i < n; i++) on[i] = true; out.push(on); continue; }
      var offCount = 0;
      for (var j = 0; j < n; j++) {
        var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n];
        var ax = p0.x - p1.x, ay = p0.y - p1.y, bx = p2.x - p1.x, by = p2.y - p1.y;
        var la = Math.sqrt(ax * ax + ay * ay), lb = Math.sqrt(bx * bx + by * by);
        var cosA = (la < 1e-9 || lb < 1e-9) ? 1 : (ax * bx + ay * by) / (la * lb);
        on[j] = cosA > cosT;      // 내각이 임계보다 작으면(꺾임이 크면) on-curve
        if (!on[j]) offCount++;
      }
      // 전부 off-curve 여도 유효하지만, 점이 3개뿐인 윤곽은 평활화하지 않는다
      if (n === 3) for (var k = 0; k < n; k++) on[k] = true;
      out.push(on);
    }
    return out;
  }

  function prepareGlyph(g, idx, UPM, curveThresholdDeg) {
    var contours = [];
    var src = g.contours || [];
    for (var c = 0; c < src.length; c++) {
      var pts = src[c], arr = [];
      for (var i = 0; i < pts.length; i++) {
        var x = Math.round(pts[i].x), y = Math.round(pts[i].y);
        var last = arr[arr.length - 1];
        if (last && last.x === x && last.y === y) continue;
        arr.push({ x: x, y: y });
      }
      while (arr.length > 1 && arr[0].x === arr[arr.length - 1].x && arr[0].y === arr[arr.length - 1].y) arr.pop();
      if (arr.length < 3) continue;
      // shoelace (0이면 버림)
      var area = 0;
      for (var k = 0; k < arr.length; k++) { var p = arr[k], q = arr[(k + 1) % arr.length]; area += p.x * q.y - q.x * p.y; }
      if (area === 0) continue;
      contours.push(arr);
    }
    var onCurve = classifyOnCurve(contours, curveThresholdDeg);
    var xMin = 0, yMin = 0, xMax = 0, yMax = 0, nPts = 0;
    if (contours.length) {
      xMin = Infinity; yMin = Infinity; xMax = -Infinity; yMax = -Infinity;
      for (var ci = 0; ci < contours.length; ci++) {
        var cs = contours[ci]; nPts += cs.length;
        for (var j = 0; j < cs.length; j++) {
          var pt = cs[j];
          if (pt.x < xMin) xMin = pt.x; if (pt.x > xMax) xMax = pt.x;
          if (pt.y < yMin) yMin = pt.y; if (pt.y > yMax) yMax = pt.y;
        }
      }
    }
    var advance = Math.max(0, Math.round(g.advance === undefined ? UPM : g.advance));
    var lsb = contours.length ? xMin : 0;
    return {
      name: g.name || ('glyph' + idx),
      unicodes: g.unicodes || (g.unicode !== undefined ? [g.unicode] : []),
      advance: advance, lsb: lsb, contours: contours, onCurve: onCurve, nPts: nPts,
      xMin: xMin, yMin: yMin, xMax: xMax, yMax: yMax, empty: contours.length === 0
    };
  }

  /* ---------------- glyf 직렬화 ---------------- */
  function encodeGlyph(gl) {
    if (gl.empty) return new Uint8Array(0);
    var w = new Writer(64 + gl.nPts * 3);
    w.i16(gl.contours.length);
    w.i16(gl.xMin); w.i16(gl.yMin); w.i16(gl.xMax); w.i16(gl.yMax);
    var end = 0;
    for (var c = 0; c < gl.contours.length; c++) { end += gl.contours[c].length; w.u16(end - 1); }
    w.u16(0); // instructionLength

    // 모든 점을 평탄화
    var xs = [], ys = [], flags = [], onCurve = [];
    for (var ci = 0; ci < gl.contours.length; ci++) {
      var cs = gl.contours[ci];
      var oc = gl.onCurve ? gl.onCurve[ci] : null;
      for (var i = 0; i < cs.length; i++) { xs.push(cs[i].x); ys.push(cs[i].y); onCurve.push(oc ? !!oc[i] : true); }
    }
    var n = xs.length;
    // 좌표 델타 + 플래그 (TrueType 표준: short 는 부호 없는 1바이트 + 부호는 same/positive 비트로)
    //   dx==0                  → xSame(0x10), 바이트 없음
    //   0 < dx <= 255          → xShort|xSame, u8 dx
    //   -255 <= dx < 0         → xShort, u8 (-dx)  (음수 크기)
    //   그 외                   → int16
    var xd = new Array(n), yd = new Array(n);
    var px = 0, py = 0;
    for (var k = 0; k < n; k++) {
      var dx = xs[k] - px, dy = ys[k] - py; px = xs[k]; py = ys[k];
      xd[k] = dx; yd[k] = dy;
      var f = onCurve[k] ? 0x01 : 0x00; // on-curve / off-curve(제어점)
      if (dx === 0) f |= 0x10;
      else if (dx > 0 && dx <= 255) f |= 0x02 | 0x10;
      else if (dx < 0 && dx >= -255) f |= 0x02;
      if (dy === 0) f |= 0x20;
      else if (dy > 0 && dy <= 255) f |= 0x04 | 0x20;
      else if (dy < 0 && dy >= -255) f |= 0x04;
      flags.push(f);
    }
    // 플래그 RLE (repeat flag 0x08)
    var fw = new Writer(n + 16);
    var f = 0;
    while (f < n) {
      var fl = flags[f], run = 1;
      while (f + run < n && flags[f + run] === fl && run < 256) run++;
      if (run > 1) { fw.u8(fl | 0x08); fw.u8(run - 1); }
      else fw.u8(fl);
      f += run;
    }
    w.bytes(fw.slice());
    // x 델타
    for (var xi = 0; xi < n; xi++) {
      var ff = flags[xi];
      if (ff & 0x02) w.u8(ff & 0x10 ? xd[xi] : -xd[xi]);
      else if (!(ff & 0x10)) w.i16(xd[xi]);
    }
    // y 델타
    for (var yi = 0; yi < n; yi++) {
      var fg = flags[yi];
      if (fg & 0x04) w.u8(fg & 0x20 ? yd[yi] : -yd[yi]);
      else if (!(fg & 0x20)) w.i16(yd[yi]);
    }
    var out = w.slice();
    if (out.length % 2) { var pad = new Uint8Array(out.length + 1); pad.set(out); out = pad; }
    return out;
  }

  /* ---------------- cmap (format 4) ---------------- */
  function buildCmapFormat4(map) {
    // map: [{cp, gid}] 정렬된 배열
    var entries = map.slice().sort(function (a, b) { return a.cp - b.cp; });
    // 연속 구간(run) 생성
    var runs = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var lastRun = runs[runs.length - 1];
      if (lastRun && e.cp === lastRun.cpEnd + 1) { lastRun.cpEnd = e.cp; lastRun.gids.push(e.gid); }
      else runs.push({ cpStart: e.cp, cpEnd: e.cp, gids: [e.gid] });
    }
    var segs = [];
    for (var r = 0; r < runs.length; r++) {
      var run = runs[r];
      var delta = (run.gids[0] - run.cpStart) & 0xFFFF;
      var constant = true;
      for (var k = 1; k < run.gids.length; k++) if (((run.gids[k] - (run.cpStart + k)) & 0xFFFF) !== delta) { constant = false; break; }
      if (constant) segs.push({ start: run.cpStart, end: run.cpEnd, delta: delta, gids: null });
      else segs.push({ start: run.cpStart, end: run.cpEnd, delta: 0, gids: run.gids });
    }
    // 종료 세그먼트
    segs.push({ start: 0xFFFF, end: 0xFFFF, delta: 1, gids: null });
    var segCount = segs.length;
    var glyphIdArray = [];
    for (var s = 0; s < segCount; s++) {
      if (segs[s].gids) { segs[s].idRangeOffsetIndex = glyphIdArray.length; for (var g = 0; g < segs[s].gids.length; g++) glyphIdArray.push(segs[s].gids[g]); }
      else segs[s].idRangeOffsetIndex = -1;
    }
    var length = 16 + segCount * 8 + glyphIdArray.length * 2;
    var w = new Writer(length);
    w.u16(4); w.u16(length); w.u16(0);
    w.u16(segCount * 2);
    var searchRange = 2 * (1 << Math.floor(Math.log2(segCount)));
    var entrySelector = Math.floor(Math.log2(segCount));
    w.u16(searchRange); w.u16(entrySelector); w.u16(segCount * 2 - searchRange);
    for (var a = 0; a < segCount; a++) w.u16(segs[a].end);
    w.u16(0);
    for (var b = 0; b < segCount; b++) w.u16(segs[b].start);
    for (var c = 0; c < segCount; c++) w.i16(segs[c].delta);
    for (var d = 0; d < segCount; d++) {
      if (segs[d].idRangeOffsetIndex >= 0) w.u16((segCount - d) * 2 + segs[d].idRangeOffsetIndex * 2);
      else w.u16(0);
    }
    for (var e2 = 0; e2 < glyphIdArray.length; e2++) w.u16(glyphIdArray[e2]);
    return w.slice();
  }

  /* ---------------- name ---------------- */
  function buildName(spec) {
    var family = spec.familyName || 'Handwriting Font';
    var style = spec.styleName || 'Regular';
    var version = spec.version || '1.000';
    var ps = spec.postScriptName || makePostScriptName(family, style);
    var vendor = spec.vendor || 'HWFD';
    var full = family + ' ' + style;
    var records = [
      { id: 0, s: spec.copyright || ('Copyright 2026. Generated with Handwriting Font Engine (' + vendor + ').') },
      { id: 1, s: family },
      { id: 2, s: style },
      { id: 3, s: version + ';' + vendor + ';' + ps },
      { id: 4, s: full },
      { id: 5, s: 'Version ' + version },
      { id: 6, s: ps }
    ];
    if (spec.license) records.push({ id: 13, s: spec.license });

    var entries = []; // {platform, encoding, lang, nameID, bytes}
    for (var i = 0; i < records.length; i++) {
      var rec = records[i];
      entries.push({ platform: 3, encoding: 1, lang: 0x0409, nameID: rec.id, bytes: utf16be(rec.s) });
    }
    var asciiOnly = /^[\x20-\x7E]*$/.test(family + style + full + ps);
    if (asciiOnly) {
      for (var j = 0; j < records.length; j++) {
        var r2 = records[j];
        entries.push({ platform: 1, encoding: 0, lang: 0, nameID: r2.id, bytes: asciiBytes(r2.s) });
      }
    }
    entries.sort(function (a, b) {
      return a.platform - b.platform || a.encoding - b.encoding || a.lang - b.lang || a.nameID - b.nameID;
    });
    var stringOffset = 6 + entries.length * 12;
    var w = new Writer(stringOffset + 512);
    w.u16(0); w.u16(entries.length); w.u16(stringOffset);
    var off = 0;
    for (var k = 0; k < entries.length; k++) {
      var en = entries[k];
      w.u16(en.platform); w.u16(en.encoding); w.u16(en.lang); w.u16(en.nameID); w.u16(en.bytes.length); w.u16(off);
      off += en.bytes.length;
    }
    for (var m = 0; m < entries.length; m++) w.bytes(entries[m].bytes);
    return w.slice();
  }
  function utf16be(s) {
    var out = new Uint8Array(s.length * 2); // 길이 필드로 구분하므로 NUL 종료 없음
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); out[i * 2] = c >>> 8; out[i * 2 + 1] = c & 0xFF; }
    return out;
  }
  function asciiBytes(s) {
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0x7F;
    return out;
  }
  function makePostScriptName(family, style) {
    var ascii = family.replace(/[^\x20-\x7E]/g, '').replace(/[^A-Za-z0-9]/g, '');
    if (!ascii) ascii = 'HandwritingFont';
    var st = style.replace(/[^A-Za-z0-9]/g, '') || 'Regular';
    var name = ascii + '-' + st;
    return name.slice(0, 63);
  }

  /* ---------------- post (v2.0 이름 포함 / v3.0 이름 없음) ---------------- */
  function buildPostV3() {
    var w = new Writer(32);
    w.u32(0x00030000);
    w.i32(0);        // italicAngle
    w.i16(-100);     // underlinePosition
    w.i16(50);       // underlineThickness
    w.u32(0);        // isFixedPitch
    w.u32(0); w.u32(0); w.u32(0); w.u32(0);
    return w.slice();
  }
  function buildPost(glyphs) {
    var w = new Writer(64 + glyphs.length * 2);
    w.u32(0x00020000);
    w.i32(0);        // italicAngle
    w.i16(-100);     // underlinePosition
    w.i16(50);       // underlineThickness
    w.u32(0);        // isFixedPitch
    w.u32(0); w.u32(0); w.u32(0); w.u32(0);
    w.u16(glyphs.length);
    var extraNames = [];
    var nameIdx = new Array(glyphs.length);
    for (var i = 0; i < glyphs.length; i++) {
      var nm = glyphs[i].name;
      if (nm === '.notdef') { nameIdx[i] = 0; } // 표준 Mac 이름 0번
      else { nameIdx[i] = 258 + extraNames.length; extraNames.push(nm); }
      w.u16(nameIdx[i]);
    }
    for (var j = 0; j < extraNames.length; j++) {
      var n2 = extraNames[j].slice(0, 63);
      w.u8(n2.length); for (var k = 0; k < n2.length; k++) w.u8(n2.charCodeAt(k));
    }
    return w.slice();
  }

  /* ---------------- 메인: build ---------------- */
  function build(spec) {
    var UPM = spec.upm || 1000;
    var glyphsIn = spec.glyphs;
    if (!glyphsIn || !glyphsIn.length) throw new Error('glyphs is empty');
    var curveThresholdDeg = spec.curveThresholdDeg === undefined ? 150 : spec.curveThresholdDeg;
    var glyphs = glyphsIn.map(function (g, i) { return prepareGlyph(g, i, UPM, curveThresholdDeg); });

    // 글리프 이름 중복 제거
    var seen = Object.create(null);
    for (var gi = 0; gi < glyphs.length; gi++) {
      var nm = glyphs[gi].name;
      if (seen[nm]) { var c = 2, cand = nm + '.' + c; while (seen[cand]) { c++; cand = nm + '.' + c; } glyphs[gi].name = cand; nm = cand; }
      seen[nm] = true;
    }

    // cmap 매핑 수집
    var cmapEntries = [];
    var cpSeen = Object.create(null);
    for (var g2 = 0; g2 < glyphs.length; g2++) {
      var unis = glyphs[g2].unicodes || [];
      for (var u = 0; u < unis.length; u++) {
        var cp = unis[u];
        if (cp < 0 || cp > 0xFFFE || cpSeen[cp]) continue;
        cpSeen[cp] = true;
        cmapEntries.push({ cp: cp, gid: g2 });
      }
    }
    var cmapSub = buildCmapFormat4(cmapEntries);
    // cmap 테이블: 헤더 + 2개 인코딩 레코드(둘 다 같은 fmt4 서브테이블)
    var cmapW = new Writer(4 + 8 * 2 + cmapSub.length);
    cmapW.u16(0); cmapW.u16(2);
    cmapW.u16(0); cmapW.u16(3); cmapW.u32(4 + 8 * 2);   // platform 0 (Unicode), encoding 3 (BMP)
    cmapW.u16(3); cmapW.u16(1); cmapW.u32(4 + 8 * 2);   // platform 3 (Windows), encoding 1 (Unicode BMP)
    cmapW.bytes(cmapSub);
    var cmapTable = cmapW.slice();

    // glyf + loca
    var glyfW = new Writer(1024), offsets = [0];
    var maxPoints = 0, maxContours = 0;
    var gXMin = Infinity, gYMin = Infinity, gXMax = -Infinity, gYMax = -Infinity, anyGlyph = false;
    var minLsb = Infinity, minRsb = Infinity, maxExtent = -Infinity, maxAdvance = 0, sumAdv = 0, nAdv = 0;
    for (var g3 = 0; g3 < glyphs.length; g3++) {
      var gl = glyphs[g3];
      var enc = encodeGlyph(gl);
      glyfW.bytes(enc);
      offsets.push(glyfW.len);
      if (!gl.empty) {
        anyGlyph = true;
        if (gl.nPts > maxPoints) maxPoints = gl.nPts;
        if (gl.contours.length > maxContours) maxContours = gl.contours.length;
        if (gl.xMin < gXMin) gXMin = gl.xMin; if (gl.yMin < gYMin) gYMin = gl.yMin;
        if (gl.xMax > gXMax) gXMax = gl.xMax; if (gl.yMax > gYMax) gYMax = gl.yMax;
        var lsb = gl.xMin, rsb = gl.advance - gl.xMax, ext = gl.xMax;
        if (lsb < minLsb) minLsb = lsb; if (rsb < minRsb) minRsb = rsb;
        if (ext > maxExtent) maxExtent = ext;
      }
      if (gl.advance > maxAdvance) maxAdvance = gl.advance;
      if (gl.advance > 0) { sumAdv += gl.advance; nAdv++; }
    }
    if (!anyGlyph) { gXMin = gYMin = gXMax = gYMax = 0; }
    if (minLsb === Infinity) { minLsb = 0; }
    if (minRsb === Infinity) { minRsb = 0; }
    if (maxExtent === -Infinity) { maxExtent = 0; }
    var glyfTable = glyfW.slice();

    // loca (long format, indexToLocFormat=1)
    var locaW = new Writer(offsets.length * 4 + 4);
    for (var l = 0; l < offsets.length; l++) locaW.u32(offsets[l]);
    var locaTable = locaW.slice();

    // hmtx
    var hmtxW = new Writer(glyphs.length * 4);
    for (var h = 0; h < glyphs.length; h++) { hmtxW.u16(glyphs[h].advance); hmtxW.i16(glyphs[h].lsb); }
    var hmtxTable = hmtxW.slice();

    var numGlyphs = glyphs.length;
    var ascent = spec.ascent === undefined ? 900 : spec.ascent;
    var descent = spec.descent === undefined ? -100 : spec.descent;
    var typoAscender = spec.typoAscender === undefined ? ascent : spec.typoAscender;
    var typoDescender = spec.typoDescender === undefined ? descent : spec.typoDescender;
    var typoLineGap = spec.typoLineGap === undefined ? 0 : spec.typoLineGap;
    var winAscent = spec.winAscent === undefined ? Math.max(ascent, gYMax) : spec.winAscent;
    var winDescent = spec.winDescent === undefined ? Math.max(-descent, -gYMin) : spec.winDescent;

    /* ---- head ---- */
    var created = spec.created || new Date(Date.UTC(2026, 11, 18, 0, 0, 0));
    var longDateTime = toLongDateTime(created);
    var headW = new Writer(54);
    headW.u32(0x00010000);            // version 1.0
    headW.u32(0x00010000);            // fontRevision 1.0
    headW.u32(0);                     // checkSumAdjustment (나중에 기록)
    headW.u32(0x5F0F3CF5);            // magic
    headW.u16(0x000B);                // flags
    headW.u16(UPM);
    headW.i32(longDateTime.hi); headW.u32(longDateTime.lo);
    headW.i32(longDateTime.hi); headW.u32(longDateTime.lo);
    headW.i16(gXMin); headW.i16(gYMin); headW.i16(gXMax); headW.i16(gYMax);
    headW.u16(0);                     // macStyle
    headW.u16(8);                     // lowestRecPPEM
    headW.i16(2);                     // fontDirectionHint
    headW.i16(1);                     // indexToLocFormat = long
    headW.i16(0);                     // glyphDataFormat
    var headTable = headW.slice();

    /* ---- hhea ---- */
    var hheaW = new Writer(36);
    hheaW.u32(0x00010000);
    hheaW.i16(ascent); hheaW.i16(descent); hheaW.i16(spec.lineGap || 0);
    hheaW.u16(maxAdvance);
    hheaW.i16(minLsb); hheaW.i16(minRsb); hheaW.i16(maxExtent);
    hheaW.i16(1); hheaW.i16(0); hheaW.i16(0);
    hheaW.i16(0); hheaW.i16(0); hheaW.i16(0); hheaW.i16(0);
    hheaW.i16(0);
    hheaW.u16(numGlyphs);             // numberOfHMetrics = 모든 글리프 장평 메트릭
    var hheaTable = hheaW.slice();

    /* ---- maxp v1.0 ---- */
    var maxpW = new Writer(32);
    maxpW.u32(0x00010000);
    maxpW.u16(numGlyphs); maxpW.u16(maxPoints); maxpW.u16(maxContours);
    maxpW.u16(0); maxpW.u16(0);   // maxCompositePoints, maxCompositeContours
    maxpW.u16(2);                 // maxZones
    maxpW.u16(0); maxpW.u16(0); maxpW.u16(0); maxpW.u16(0);   // maxTwilightPoints, maxStorage, maxFunctionDefs, maxInstructionDefs
    maxpW.u16(0); maxpW.u16(0); maxpW.u16(0); maxpW.u16(0);   // maxStackElements, maxSizeOfInstructions, maxComponentElements, maxComponentDepth
    var maxpTable = maxpW.slice();

    /* ---- OS/2 v4 ---- */
    var os2W = new Writer(96);
    os2W.u16(4);
    os2W.i16(Math.round(nAdv ? sumAdv / nAdv : UPM));
    os2W.u16(spec.weightClass || 400);
    os2W.u16(5);
    os2W.u16(0);                  // fsType: 설치 제한 없음
    os2W.i16(650); os2W.i16(600); os2W.i16(0); os2W.i16(75);
    os2W.i16(650); os2W.i16(600); os2W.i16(0); os2W.i16(350);
    os2W.i16(50); os2W.i16(250);
    os2W.i16(0);                  // sFamilyClass
    var panose = [2, 11, 5, 3, 2, 2, 4, 2, 2, 4];
    for (var pn = 0; pn < 10; pn++) os2W.u8(panose[pn]);
    os2W.u32(spec.unicodeRange1 === undefined ? 0x80000001 : spec.unicodeRange1);
    os2W.u32(spec.unicodeRange2 === undefined ? 0x01100000 : spec.unicodeRange2);
    os2W.u32(0); os2W.u32(0);
    os2W.tag(spec.vendor || 'HWFD');
    os2W.u16(0x00C0);             // fsSelection: REGULAR | USE_TYPO_METRICS
    os2W.u16(0x0020);             // usFirstCharIndex
    os2W.u16(0xD7A3);             // usLastCharIndex
    os2W.i16(typoAscender); os2W.i16(typoDescender); os2W.i16(typoLineGap);
    os2W.u16(winAscent); os2W.u16(winDescent);
    os2W.u32(0x000C0001);         // ulCodePageRange1: Latin1 + Korean Wansung + Johab
    os2W.u32(0);
    os2W.i16(spec.xHeight === undefined ? 480 : spec.xHeight);
    os2W.i16(spec.capHeight === undefined ? 700 : spec.capHeight);
    os2W.u16(0);                  // usDefaultChar
    os2W.u16(32);                 // usBreakChar (space)
    os2W.u16(0);                  // usMaxContext
    var os2Table = os2W.slice();

    var nameTable = buildName(spec);
    var postTable = (spec.postFormat === 3) ? buildPostV3() : buildPost(glyphs);

    /* ---- gasp v1: 힌팅이 없으므로 모든 크기에서 안티앨리어싱/심메트릭 스무딩 ---- */
    var gaspW = new Writer(8);
    gaspW.u16(1); gaspW.u16(1);
    gaspW.u16(0xFFFF); gaspW.u16(spec.gaspBehavior === undefined ? 0x000F : spec.gaspBehavior);
    var gaspTable = gaspW.slice();

    /* ---- 테이블 디렉터리 조립 (태그 오름차순) ---- */
    var tables = [
      { tag: 'OS/2', data: os2Table },
      { tag: 'cmap', data: cmapTable },
      { tag: 'gasp', data: gaspTable },
      { tag: 'glyf', data: glyfTable },
      { tag: 'head', data: headTable },
      { tag: 'hhea', data: hheaTable },
      { tag: 'hmtx', data: hmtxTable },
      { tag: 'loca', data: locaTable },
      { tag: 'maxp', data: maxpTable },
      { tag: 'name', data: nameTable },
      { tag: 'post', data: postTable }
    ];
    tables.sort(function (a, b) { return a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0; });

    var numTables = tables.length;
    var headerSize = 12 + numTables * 16;
    var offset = headerSize;
    for (var t = 0; t < numTables; t++) {
      var d = tables[t].data;
      var padded = (d.length + 3) & ~3;
      tables[t].offset = offset;
      tables[t].length = d.length;
      tables[t].checksum = checksum(d);
      offset += padded;
    }
    var total = offset;

    var out = new Uint8Array(total);
    var dv = new DataView(out.buffer);
    dv.setUint32(0, 0x00010000); // sfntVersion
    dv.setUint16(4, numTables);
    var sr = 16 * (1 << Math.floor(Math.log2(numTables)));
    dv.setUint16(6, sr);
    dv.setUint16(8, Math.floor(Math.log2(numTables)));
    dv.setUint16(10, numTables * 16 - sr);
    var rec = 12, headOffset = -1;
    for (var t2 = 0; t2 < numTables; t2++) {
      var tb = tables[t2];
      for (var tc = 0; tc < 4; tc++) out[rec + tc] = tb.tag.charCodeAt(tc);
      dv.setUint32(rec + 4, tb.checksum);
      dv.setUint32(rec + 8, tb.offset);
      dv.setUint32(rec + 12, tb.length);
      out.set(tb.data, tb.offset);
      if (tb.tag === 'head') headOffset = tb.offset;
      rec += 16;
    }
    // head.checkSumAdjustment
    if (headOffset >= 0) {
      dv.setUint32(headOffset + 8, 0);
      var whole = checksum(out);
      var adj = (0xB1B0AFBA - whole) >>> 0;
      dv.setUint32(headOffset + 8, adj);
    }
    return out;
  }

  function toLongDateTime(d) {
    // 1904-01-01T00:00:00Z 기준 초
    var secs = Math.floor(d.getTime() / 1000) + 2082844800;
    var hi = Math.floor(secs / 4294967296);
    var lo = secs >>> 0;
    return { hi: hi, lo: lo };
  }

  HW.TTF = {
    build: build,
    checksum: checksum,
    _u16be: u16be, _u32be: u32be
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HW.TTF;
})(typeof globalThis !== 'undefined' ? globalThis : this);
