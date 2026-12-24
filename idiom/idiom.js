/* ─────────────────────────────────────────────────────────────
   singo.kr /idiom/ — 고사성어 도감 v1.0 (2026-12-24)
   데이터: /idiom/data/idiom_db.json (2,501선) · 해서체: TW-Kai 단일 서브셋(IdiomKai)
   외부 서버·CDN 없이 정적 파일만으로 동작(오프라인 캐시는 /idiom/sw.js, idiom-*)
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); };
  var APP_VER = '1.0.0';
  var LS = {
    fav: 'idiom.fav.v1', wrong: 'idiom.wrong.v1', srs: 'idiom.srs.v1', visits: 'idiom.visit.v1',
    set: 'idiom.settings.v1', theme: 'singo.theme.v1', big: 'singo.bigtext.v1', cursor: 'idiom.srs.cursor.v1'
  };
  function loadLS(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function saveLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* ── 상태 ─────────────────────────────────────────────── */
  var DB = null, chars = {}, idioms = [], byH = {}, byId = [], byK = {};
  var charIdx = {};      // 한자 → [idiom id...]
  var whoIdx = {}, eraIdx = {};
  var state = {
    tab: 'home', q: '', tag: '', lvl: '', era: '', exam: '', who: '', sort: 'ko',
    shown: 30, dayOff: 0, detail: null, favTab: 'fav', qtab: 'mc', ltab: 'cards',
    sit: '결혼', m2: null, printScope: 'fav', quiz: null, learn: null, sheet: null
  };
  var settings = Object.assign({ simp: false, py: true, fs: 0 }, loadLS(LS.set, {}));
  var favs = new Set(loadLS(LS.fav, []));
  var wrong = loadLS(LS.wrong, {});
  var srs = loadLS(LS.srs, {});
  var visits = loadLS(LS.visits, []);
  var todayHide = { hanja: false, hun: false, mean: false };

  /* ── 유틸 ─────────────────────────────────────────────── */
  function toast(msg) {
    if (window.SingoToast) { window.SingoToast(msg); return; }
    var t = $('#idmToast'); if (!t) return;
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(t._tm); t._tm = setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.hidden = true; }, 220); }, 2400);
  }
  function copyText(s) {
    if (window.SingoCopy) return window.SingoCopy(s);
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).then(function () { return true; }).catch(function () { return false; });
    return Promise.resolve(false);
  }
  function todayDate() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function todayStr() { return ymd(todayDate()); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function chosung(k) {
    var out = '';
    for (var i = 0; i < k.length; i++) {
      var c = k.charCodeAt(i) - 0xAC00;
      out += (c >= 0 && c < 11172) ? CHO[Math.floor(c / 588)] : k[i];
    }
    return out;
  }
  function isHangulSyl(ch) { var c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3; }
  function isHanja(ch) { var c = ch.charCodeAt(0); return (c >= 0x3400 && c <= 0x9FFF) || (c >= 0xF900 && c <= 0xFAFF); }
  function isConsonantStr(s) { return /^[ㄱ-ㅎ]+$/.test(s); }
  function hasJong(ch) { var c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 && (c % 28) !== 0; }
  function lastJong(ch) { var c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? (c % 28) : -1; }
  function fmtListDate(d) { return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '. ' + '일월화수목금토'.charAt(d.getDay() + 4 > 6 ? d.getDay() - 3 : d.getDay() + 4) + '요일'; }

  /* ── 한자 풀이 ─────────────────────────────────────────── */
  function charHun(c, syl) {
    var ci = chars[c]; if (!ci) return '';
    var t = ci.t || [];
    for (var i = 0; i < t.length; i++) if (t[i][1] === syl && t[i][0]) return t[i][0];
    for (var j = 0; j < t.length; j++) if (t[j][1] === syl) return t[j][0] || (ci.h && ci.h[0]) || '';
    if (t.length) return t[0][0] || (ci.h && ci.h[0]) || '';
    return (ci.h && ci.h[0]) || '';
  }
  function charHuns(c) {
    var ci = chars[c]; if (!ci) return '';
    var seen = [], t = ci.t || [];
    for (var i = 0; i < t.length; i++) if (t[i][0] && seen.indexOf(t[i][0]) < 0) seen.push(t[i][0]);
    if (!seen.length && ci.h) seen = ci.h.slice();
    return seen.join('·');
  }
  function charReadings(c) {
    var ci = chars[c]; if (!ci) return '';
    var out = [], t = ci.t || [];
    for (var i = 0; i < t.length; i++) if (t[i][1] && out.indexOf(t[i][1]) < 0) out.push(t[i][1]);
    if (!out.length && ci.e) out = ci.e.slice();
    return out.join('·');
  }
  function hanjaHtml(it, simp) { var s = simp ? it.simp : it.h; return Array.prototype.map.call(s, function (c) { return '<span>' + esc(c) + '</span>'; }).join(''); }
  function hunLine(it) { return Array.prototype.map.call(it.h, function (c, i) { return c + ' ' + charHun(c, it.k[i]) + ' ' + it.k[i]; }).join(' · '); }
  function litText(it) { return Array.prototype.map.call(it.h, function (c, i) { return charHun(c, it.k[i]) + '(' + c + ')'; }).join(' · '); }
  function shortLit(it) { return Array.prototype.map.call(it.h, function (c, i) { return charHun(c, it.k[i]); }).join('·'); }
  function shortMean(s) { s = String(s || ''); return s.length > 56 ? s.slice(0, 55).replace(/\s+$/, '') + '…' : s; }

  /* ── 활용 문장 (조사 처리) ─────────────────────────────── */
  function useSentence(it) {
    if (!DB.uses) return '';
    var tag = (it.tags || [])[0]; var tpl = DB.uses[tag]; if (!tpl) return '';
    var vowel = !hasJong(it.k.charAt(it.k.length - 1));
    var jong = lastJong(it.k.charAt(it.k.length - 1));
    var map = {
      '이라도': vowel ? '라도' : '이라도', '이라는': vowel ? '라는' : '이라는', '이란': vowel ? '란' : '이란',
      '이네요': vowel ? '네요' : '이네요', '이라': vowel ? '라' : '이라', '라더니': vowel ? '라더니' : '이라더니',
      '라는': vowel ? '라는' : '이라는', '으로': (vowel || jong === 8) ? '로' : '으로', '로구나': (vowel || jong === 8) ? '로구나' : '으로구나',
      '은': vowel ? '는' : '은', '는': vowel ? '는' : '은', '을': vowel ? '를' : '을', '를': vowel ? '를' : '을',
      '과': vowel ? '와' : '과', '와': vowel ? '와' : '과', '이다': vowel ? '다' : '이다', '이': vowel ? '가' : '이',
      '란': vowel ? '란' : '이란', '라': vowel ? '라' : '이라', '다': '다'
    };
    return tpl.replace(/\{k\}\(\{h\}\)(이라도|이라는|이란|이네요|이라|라더니|라는|으로|로구나|은|는|을|를|과|와|이다|이|란|라|다)/g, function (m, j) {
      return it.k + '(' + it.h + ')' + (map[j] || j);
    }).replace(/\{k\}/g, it.k).replace(/\{h\}/g, it.h);
  }

  /* ── 모달·시트 스택 ─────────────────────────────────── */
  var modal1 = $('#idmModal'), modal2 = $('#idmModal2'), sheet = $('#idmSheet');
  var mBackdrop = $('#modalBackdrop'), sBackdrop = $('#sheetBackdrop');
  function showEl(el, onHide) {
    el._onHide = onHide || null;
    el.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('open'); }); });
    if (window.SingoModalHistory) window.SingoModalHistory.open(el, function () { hideEl(el); });
  }
  function hideEl(el) {
    el.classList.remove('open'); el.hidden = true;
    if (el === modal1 && mBackdrop) mBackdrop.hidden = true;
    if (el === sheet) { if (sBackdrop) sBackdrop.hidden = true; state.sheet = null; }
    var cb = el._onHide; el._onHide = null; if (cb) cb();
  }
  function closeEl(el) {
    if (el.hidden) return;
    if (window.SingoModalHistory) window.SingoModalHistory.close(el);
    hideEl(el);
  }
  function openModal1(h) {
    state.detail = h;
    renderDetail();
    if (modal1.hidden) { if (mBackdrop) mBackdrop.hidden = false; showEl(modal1, function () { state.detail = null; }); }
  }
  function openModal2(m2) {
    state.m2 = m2;
    renderModal2();
    if (modal2.hidden) showEl(modal2, function () { state.m2 = null; });
  }
  function openSheet(title, sections) {
    state.sheet = { title: title, sections: sections };
    renderSheet();
    if (sBackdrop) sBackdrop.hidden = false;
    showEl(sheet);
  }
  function renderSheet() {
    var sh = state.sheet; if (!sh) return;
    $('#sheetTitle').textContent = sh.title;
    var html = '';
    (sh.sections || []).forEach(function (sec) {
      if (sec.title) html += '<div class="sheet-sec">' + esc(sec.title) + '</div>';
      if (sec.note) html += '<div class="sheet-note">' + esc(sec.note) + '</div>';
      (sec.options || []).forEach(function (o) {
        html += '<button type="button" class="opt' + (o.on ? ' on' : '') + '" data-act="sheet-opt" data-v="' + esc(o.v) + '"><span>' + esc(o.l) + '</span>' + (o.c != null ? '<span class="cnt">' + esc(o.c) + '</span>' : '') + '</button>';
      });
    });
    $('#sheetBody').innerHTML = html;
  }

  /* ── 테마 · 글자 크기 · 설정 ─────────────────────────── */
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function applyTheme() {
    var d = isDark();
    var b = $('#btnTheme'); if (b) { b.textContent = d ? '☀️' : '🌙'; b.setAttribute('aria-pressed', String(d)); b.setAttribute('aria-label', d ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기'); }
  }
  function toggleTheme() {
    var d = !isDark();
    document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
    try { localStorage.setItem(LS.theme, d ? 'dark' : 'light'); } catch (e) { }
    applyTheme();
  }
  function applyFs() {
    var r = document.documentElement;
    r.classList.toggle('idm-fs-1', settings.fs === 1);
    r.classList.toggle('idm-fs-2', settings.fs === 2);
    var b = $('#btnFs'); if (b) b.textContent = settings.fs === 0 ? '가+' : (settings.fs === 1 ? '가++' : '가');
    saveLS(LS.set, settings);
  }
  function cycleFs() { settings.fs = (settings.fs + 1) % 3; applyFs(); toast('글자 크기 ' + ['보통', '가+ (115%)', '가++ (130%)'][settings.fs]); }

  /* ── 데이터 로드 ─────────────────────────────────────── */
  function boot() {
    fetch('/idiom/data/idiom_db.json', { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(init).catch(function (e) {
      $('#idmBoot').innerHTML = '데이터를 불러오지 못했습니다.<br><span class="small">' + esc(e.message || '') + ' · 인터넷 연결을 확인한 뒤 다시 열어 주세요.</span>';
    });
  }

  function init(db) {
    DB = db; chars = db.chars || {}; idioms = db.idioms || [];
    idioms.forEach(function (it) {
      byH[it.h] = it; byId[it.id] = it; byK[it.k] = it;
      it._cho = chosung(it.k);
      it._chars = it.h.split('');
      it._search = [it.k, it.h, it.simp, it.m, it.py, (it.tags || []).join(' '), it.src || '', it.era || '', it.who || '', it.lvl, it.gr, (it.e || []).join(' '), it.tip || '', it.pr || '', it.nw || ''].join(' ').toLowerCase();
      it._chars.forEach(function (c) { (charIdx[c] = charIdx[c] || []).push(it.id); });
      if (it.who) (whoIdx[it.who] = whoIdx[it.who] || []).push(it.id);
      if (it.era) (eraIdx[it.era] = eraIdx[it.era] || []).push(it.id);
    });
    $('#idmBoot').hidden = true;
    $('#viewHome').hidden = false;
    applyTheme(); applyFs();
    recordVisit();
    bind();
    renderToday(); renderList(); renderFavCounts(); updateVerLine();
    if ('serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('/idiom/sw.js', { scope: '/idiom/' }).catch(function () { }); } catch (e) { }
    }
  }

  function updateVerLine() { var v = $('#verLine'); if (v) v.textContent = '고사성어 v' + APP_VER + ' · ' + idioms.length.toLocaleString() + '선'; }

  /* ── 출석 기록 ─────────────────────────────────────────── */
  function recordVisit() {
    var t = todayStr();
    if (visits.indexOf(t) < 0) { visits.push(t); visits.sort(); saveLS(LS.visits, visits); }
  }
  function streakDays() {
    var set = {}; visits.forEach(function (d) { set[d] = 1; });
    var cur = todayDate(); var n = 0;
    if (!set[ymd(cur)]) cur.setDate(cur.getDate() - 1);
    while (set[ymd(cur)]) { n++; cur.setDate(cur.getDate() - 1); }
    return n;
  }

  /* ── 오늘의 고사성어 ─────────────────────────────────── */
  function todayIdiom() {
    var base = dayNum(todayDate()) + state.dayOff;
    var idx = Math.floor((((base * 2654435761) >>> 0) % idioms.length + idioms.length)) % idioms.length;
    return idioms[idx];
  }
  function renderToday() {
    var it = todayIdiom(); if (!it) return;
    var d = todayDate(); d.setDate(d.getDate() + state.dayOff);
    var dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    $('#tcDate').textContent = d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '. ' + dayNames[d.getDay()] + '요일' + (state.dayOff ? ' (' + (state.dayOff > 0 ? '+' : '') + state.dayOff + '일)' : '');
    var hj = $('#tcHanja'), hn = $('#tcHun'), mn = $('#tcMean');
    hj.innerHTML = hanjaHtml(it, false); hj.classList.toggle('masked', todayHide.hanja);
    hn.textContent = hunLine(it); hn.classList.toggle('masked', todayHide.hun);
    mn.textContent = it.m; mn.classList.toggle('masked', todayHide.mean);
    var fb = $('#tcFav'); var on = favs.has(it.h);
    fb.textContent = on ? '★ 성어장' : '☆ 성어장'; fb.setAttribute('aria-pressed', String(on)); fb.classList.toggle('tg-on', on);
    fb.style.background = on ? 'var(--green-light)' : ''; fb.style.borderColor = on ? 'var(--accent)' : ''; fb.style.color = on ? 'var(--green-ink)' : '';
    $$('.tg[data-tg]').forEach(function (b) {
      var k = b.getAttribute('data-tg'); b.setAttribute('aria-pressed', String(!!todayHide[k]));
      b.textContent = todayHide[k] ? ({ hanja: '한자 보이기', hun: '훈음 보이기', mean: '뜻 보이기' })[k] : ({ hanja: '한자 가리기', hun: '훈음 가리기', mean: '뜻 가리기' })[k];
    });
    todayCardId = it.h;
  }
  var todayCardId = null;

  /* ── 검색·필터 ─────────────────────────────────────────── */
  function normQuery(q) { return String(q || '').trim().toLowerCase(); }
  function matchToken(it, tok) {
    if (!tok) return true;
    if (isConsonantStr(tok)) { if (it._cho.indexOf(tok) >= 0) return true; }
    if (tok.length === 1 && isHanja(tok)) {
      if (it.h.indexOf(tok) >= 0) return true;
      var ci = chars[tok];
      if (ci) { if (it._search.indexOf(tok) >= 0) return true; if (ci.h && ci.h.join(' ').indexOf(tok) >= 0) return false; }
    }
    if (it._search.indexOf(tok) >= 0) return true;
    if (it._cho.indexOf(tok) >= 0) return true;
    return false;
  }
  function matchHunEum(it, hunTok, eumTok) {
    // '말 마' 처럼 훈+음으로 한자를 찾아 그 한자가 든 성어
    for (var i = 0; i < it._chars.length; i++) {
      var c = it._chars[i]; var ci = chars[c]; if (!ci) continue;
      var t = ci.t || []; var huns = ci.h || [];
      var hunOk = false, eumOk = false;
      for (var j = 0; j < t.length; j++) { if ((t[j][0] || '').indexOf(hunTok) === 0 || (hunTok.length >= 2 && (t[j][0] || '').indexOf(hunTok) >= 0)) hunOk = true; if ((t[j][1] || '') === eumTok) eumOk = true; }
      if (!hunOk) { for (var k = 0; k < huns.length; k++) if ((huns[k] || '').indexOf(hunTok) === 0 || (huns[k] || '').indexOf(hunTok) >= 0) hunOk = true; }
      if (!eumOk) { var es = charReadings(c).split('·'); if (es.indexOf(eumTok) >= 0) eumOk = true; }
      if (hunOk && eumOk) return true;
    }
    return false;
  }
  function filterList() {
    var q = normQuery(state.q);
    var toks = q ? q.split(/\s+/) : [];
    var hunPair = null;
    if (toks.length === 2 && toks[0].length >= 1 && toks[1].length === 1 && isHangulSyl(toks[1])) hunPair = toks;
    var out = idioms.filter(function (it) {
      if (state.tag && (it.tags || []).indexOf(state.tag) < 0) return false;
      if (state.lvl && it.lvl !== state.lvl) return false;
      if (state.era && it.era !== state.era) return false;
      if (state.exam && (it.e || []).indexOf(state.exam) < 0) return false;
      if (state.who && it.who !== state.who) return false;
      if (toks.length) {
        if (hunPair) { if (!matchHunEum(it, hunPair[0], hunPair[1])) return false; }
        else { for (var i = 0; i < toks.length; i++) if (!matchToken(it, toks[i])) return false; }
      }
      return true;
    });
    var grOrder = { '8급': 0, '7급Ⅱ': 1, '7급': 2, '6급Ⅱ': 3, '6급': 4, '5급Ⅱ': 5, '5급': 6, '4급Ⅱ': 7, '4급': 8, '3급Ⅱ': 9, '3급': 10, '2급': 11, '1급': 12, '특급Ⅱ': 13, '특급': 14 };
    if (state.sort === 'ko') out.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    else if (state.sort === 'grade') out.sort(function (a, b) { return (grOrder[a.gr] || 0) - (grOrder[b.gr] || 0) || (a.k < b.k ? -1 : 1); });
    else if (state.sort === 'len') out.sort(function (a, b) { return a.m.length - b.m.length || (a.k < b.k ? -1 : 1); });
    else if (state.sort === 'rand') { var seed = state._randSeed || (state._randSeed = Math.random()); out.sort(function (a, b) { return ((a.id * 9301 + seed * 49297) % 233280) - ((b.id * 9301 + seed * 49297) % 233280); }); }
    return out;
  }
  function badgesHtml(it) {
    var out = '<span class="bd g">' + esc(it.lvl) + ' · ' + esc(it.gr) + '</span>';
    (it.tags || []).slice(0, 2).forEach(function (t) { out += '<span class="bd">' + esc(t) + '</span>'; });
    if (it.yr) out += '<span class="bd y">' + esc(it.yr) + ' 올해의 사자성어</span>';
    (it.e || []).slice(0, 2).forEach(function (t) { out += '<span class="bd y">' + esc(t) + ' 빈출</span>'; });
    return out;
  }
  function itemHTML(it) {
    var on = favs.has(it.h);
    return '<div class="it" role="button" tabindex="0" data-act="open" data-h="' + esc(it.h) + '">' +
      '<span class="it-h">' + esc(it.h) + '</span>' +
      '<span class="it-mid"><span class="it-k">' + esc(it.k) + '</span><span class="it-m">' + esc(it.m) + '</span>' +
      '<span class="it-b">' + badgesHtml(it) + '</span></span>' +
      '<button type="button" class="it-star' + (on ? ' on' : '') + '" data-act="star" data-h="' + esc(it.h) + '" aria-label="성어장 담기" aria-pressed="' + on + '">' + (on ? '★' : '☆') + '</button>' +
      '</div>';
  }
  function renderList(reset) {
    if (!DB) return;
    var list = filterList();
    if (reset) state.shown = 30;
    var slice = list.slice(0, state.shown);
    var box = $('#idmList');
    if (!list.length) {
      box.innerHTML = '<div class="empty">조건에 맞는 고사성어가 없습니다.<br><button type="button" class="btn sm" data-act="reset-filters">검색·필터 지우기</button></div>';
    } else {
      box.innerHTML = slice.map(itemHTML).join('');
    }
    $('#resCount').innerHTML = '<b>' + list.length.toLocaleString() + '</b>선' + (list.length !== idioms.length ? ' <span class="muted">/ 전체 ' + idioms.length.toLocaleString() + '선</span>' : '');
    var af = [];
    if (state.tag) af.push('주제:' + state.tag);
    if (state.lvl) af.push('난이도:' + state.lvl);
    if (state.era) af.push('시대:' + state.era);
    if (state.exam) af.push('빈출:' + state.exam);
    if (state.who) af.push('인물:' + state.who);
    $('#activeFilters').textContent = af.join(' · ');
    $('#fTag').classList.toggle('on', !!state.tag); $('#fTag').firstElementChild.textContent = state.tag || '주제';
    $('#fLvl').classList.toggle('on', !!state.lvl); $('#fLvl').firstElementChild.textContent = state.lvl || '난이도';
    var moreOn = !!(state.era || state.exam || state.who);
    $('#fMore').classList.toggle('on', moreOn); $('#fMore').firstElementChild.textContent = state.exam ? ('빈출:' + state.exam) : (state.era ? state.era : (state.who ? state.who : '빈출'));
    var sortLabel = { ko: '가나다', grade: '급수순', len: '짧은뜻', rand: '무작위' }[state.sort] || '가나다';
    $('#fSort').firstElementChild.textContent = sortLabel;
    var more = $('#moreBtn'), end = $('#listEnd');
    if (list.length > slice.length) { more.hidden = false; more.textContent = '더 보기 (' + (list.length - slice.length).toLocaleString() + '선 남음)'; end.hidden = true; }
    else { more.hidden = true; end.hidden = !list.length; end.textContent = list.length ? '— ' + list.length.toLocaleString() + '선 끝 —' : ''; }
  }
  function resetFilters() { state.q = ''; state.tag = ''; state.lvl = ''; state.era = ''; state.exam = ''; state.who = ''; state.sort = 'ko'; $('#q').value = ''; $('#qClear').hidden = true; renderList(true); }

  /* ── 시트: 주제·난이도·출전·빈출·정렬 ─────────────────── */
  function tagCounts() { var m = {}; idioms.forEach(function (it) { (it.tags || []).forEach(function (t) { m[t] = (m[t] || 0) + 1; }); }); return m; }
  function openTagSheet() {
    var m = tagCounts(); var keys = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; });
    var opts = [{ v: '', l: '전체', c: idioms.length, on: state.tag === '' }].concat(keys.map(function (k) { return { v: k, l: k, c: m[k], on: state.tag === k }; }));
    openSheet('주제·상황으로 찾기', [{ options: opts }]);
  }
  function openLvlSheet() {
    var m = { 초급: [], 중급: [], 고급: [] };
    idioms.forEach(function (it) { m[it.lvl].push(it); });
    var note = '초급 = 8~5급 한자만 쓴 성어 · 중급 = 4급Ⅱ~3급Ⅱ · 고급 = 3급~특급(벽자 포함)';
    openSheet('난이도(한국어문회 급수 기준)', [
      { note: note, options: [
        { v: '', l: '전체', c: idioms.length, on: state.lvl === '' },
        { v: '초급', l: '초급 (5급 이상)', c: m['초급'].length, on: state.lvl === '초급' },
        { v: '중급', l: '중급 (4급Ⅱ~3급Ⅱ)', c: m['중급'].length, on: state.lvl === '중급' },
        { v: '고급', l: '고급 (3급~특급)', c: m['고급'].length, on: state.lvl === '고급' }
      ] }
    ]);
  }
  function openMoreSheet() {
    var em = {}, wm = {}, rm = {};
    idioms.forEach(function (it) { (it.e || []).forEach(function (t) { em[t] = (em[t] || 0) + 1; }); if (it.who) wm[it.who] = (wm[it.who] || 0) + 1; if (it.era) rm[it.era] = (rm[it.era] || 0) + 1; });
    var eraKeys = Object.keys(rm).sort(function (a, b) { return rm[b] - rm[a]; });
    var whoKeys = Object.keys(wm).sort(function (a, b) { return wm[b] - wm[a]; }).slice(0, 24);
    var examKeys = ['수능', '논술', '공문서', '한국사'].filter(function (t) { return em[t]; });
    openSheet('출전·빈출 필터', [
      { title: '시험·문서 빈출', options: [{ v: 'exam:', l: '전체', c: idioms.length, on: state.exam === '' }].concat(examKeys.map(function (t) { return { v: 'exam:' + t, l: t + ' 빈출', c: em[t], on: state.exam === t }; })) },
      { title: '시대', options: [{ v: 'era:', l: '전체', on: state.era === '' }].concat(eraKeys.slice(0, 20).map(function (t) { return { v: 'era:' + t, l: t, c: rm[t], on: state.era === t }; })) },
      { title: '인물·저자', options: [{ v: 'who:', l: '전체', on: state.who === '' }].concat(whoKeys.map(function (t) { return { v: 'who:' + t, l: t, c: wm[t], on: state.who === t }; })) },
      { note: '시대·인물은 중국 원전 인용문에서 추출한 정보라 일부 항목은 비어 있을 수 있습니다.' }
    ]);
  }
  function openSortSheet() {
    var opts = [
      { v: 'ko', l: '가나다순', on: state.sort === 'ko' }, { v: 'grade', l: '급수순 (쉬운 한자부터)', on: state.sort === 'grade' },
      { v: 'len', l: '뜻이 짧은 순', on: state.sort === 'len' }, { v: 'rand', l: '무작위', on: state.sort === 'rand' }
    ];
    openSheet('정렬', [{ options: opts }]);
  }
  function onSheetOpt(v) {
    if (v.indexOf('exam:') === 0) { state.exam = v.slice(5); }
    else if (v.indexOf('era:') === 0) { state.era = v.slice(4); }
    else if (v.indexOf('who:') === 0) { state.who = v.slice(4); }
    else if (state.sheet && state.sheet.title.indexOf('주제') === 0) { state.tag = v; }
    else if (state.sheet && state.sheet.title.indexOf('난이도') === 0) { state.lvl = v; }
    else if (state.sheet && state.sheet.title === '정렬') { state.sort = v; state._randSeed = null; }
    else if (state.sheet && state.sheet.title.indexOf('인쇄') === 0) { state.printScope = v; }
    else if (state.sheet && state.sheet.title.indexOf('백업') === 0) { /* reserved */ }
    closeEl(sheet);
    if (state.tab === 'home') renderList(true); else if (state.tab === 'tools') renderTools();
  }

  /* ── 상세 모달 ─────────────────────────────────────────── */
  var CUT_ICONS = {
    '기': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V9"/><path d="M12 9c0-4 3-6 7-6 0 4-2.6 6-7 6z"/><path d="M12 14c0-3-2.2-4.6-5.4-4.6 0 3 1.8 4.6 5.4 4.6z"/></svg>',
    '승': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19h18"/><path d="M5 19c2-6 5-8 8-8s4 2 6-4"/><path d="M16 7h3v3"/></svg>',
    '전': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 5 13h6l-1 9 8-12h-6z"/></svg>',
    '결': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 1 6 6c0 3-2.4 4.6-4 6H10c-1.6-1.4-4-3-4-6a6 6 0 0 1 6-6z"/><path d="M10 18h4"/><path d="M10.5 21h3"/></svg>'
  };
  function generatedCuts(it) {
    var tag = (it.tags || ['처세·지혜'])[0];
    var gi = it.src ? ('출전 — ' + it.src + (it.era ? ' · ' + it.era : '')) : '출전이 따로 전해지지 않는 옛말입니다.';
    return [['기', gi], ['승', '겉뜻 — ' + shortLit(it)], ['전', '속뜻 — ' + shortMean(it.m)], ['결', '쓰임 — ' + tag + ' 이야기에서 씁니다.']];
  }
  function cutsHtml(it) {
    var cuts = (it.stp && it.stp.length) ? it.stp : generatedCuts(it);
    var h = '<div class="cuts">';
    cuts.forEach(function (c) {
      var lb = c[0], tx = c[1];
      h += '<div class="cut"><span class="cbadge">' + esc(lb) + '</span>' + (CUT_ICONS[lb] || '') + '<p>' + esc(tx) + '</p></div>';
    });
    h += '</div>';
    if (it.o && it.stp && it.stp.length) h += '<div class="story-full"><b class="small muted">고사 전문</b><br>' + esc(it.o) + '</div>';
    return h;
  }
  function detailHTML(it) {
    var simp = !!settings.simp;
    var H = simp ? it.simp : it.h;
    var ch = Array.prototype.map.call(it.h, function (c, i) {
      var ci = chars[c] || {};
      var simpC = ci.z || '';
      return '<div class="chcard"><div class="chc">' + esc(c) + '</div><div class="chh">' + esc(charHun(c, it.k[i])) + '</div><div class="che">' + esc(it.k[i]) + '</div>' +
        '<div class="chm">부수 ' + esc(ci.b || '—') + ' · ' + (ci.s || '—') + '획</div>' +
        '<div class="chm">' + (ci.l ? ('한자급수 ' + esc(ci.l)) : '급수 외 한자') + (simpC && simpC !== c ? (' · 간체 ' + esc(simpC)) : '') + '</div></div>';
    }).join('');
    var favOn = favs.has(it.h);
    var h = '';
    h += '<div class="dt-top">' +
      '<div class="dt-hanja" lang="zh-Hant">' + hanjaHtml(it, simp) + '</div>' +
      '<div class="dt-k">' + esc(it.k) + '</div>' +
      '<div class="dt-hun">' + esc(hunLine(it)) + '</div>' +
      '<div class="dt-badges">' + badgesHtml(it) + '</div>' +
      '<div class="dt-actions">' +
      '<button type="button" class="btn sm' + (favOn ? ' on' : '') + '" data-act="dt-fav" data-h="' + esc(it.h) + '">' + (favOn ? '★ 성어장' : '☆ 내 성어장') + '</button>' +
      '<button type="button" class="btn sm soft" data-act="dt-write" data-h="' + esc(it.h) + '">✍️ 따라쓰기</button>' +
      '<button type="button" class="btn sm soft" data-act="dt-png" data-h="' + esc(it.h) + '">📜 족자 PNG</button>' +
      '<button type="button" class="btn sm' + (simp ? ' on' : '') + '" data-act="dt-simp" data-h="' + esc(it.h) + '">' + (simp ? '正體 보기' : '간체·병음') + '</button>' +
      '<button type="button" class="btn sm" data-act="dt-speak" data-h="' + esc(it.h) + '">🔊 중국어 듣기</button>' +
      '<button type="button" class="btn sm" data-act="dt-copy" data-h="' + esc(it.h) + '">복사</button>' +
      '</div></div>';

    if (simp) {
      h += '<div class="zh-box"><span class="zh-h" lang="zh-Hans">' + esc(it.simp) + '</span><span class="zh-py">' + esc(it.py) + '</span>' +
        '<div class="small muted" style="margin-top:2px">중국어 간체 표기와 병음입니다. ‘중국어 듣기’는 기기의 중국어 음성(TTS)을 씁니다.</div></div>';
    }

    h += '<section class="dt-sec"><h4>한자 풀이</h4><div class="chgrid">' + ch + '</div></section>';

    h += '<section class="dt-sec"><h4>뜻</h4>' +
      '<div class="lit"><b>겉뜻</b>' + esc(litText(it)) + '</div>' +
      '<div class="mean"><b>속뜻</b>' + esc(it.m) + '</div></section>';

    h += '<section class="dt-sec"><h4>유래 · 기승전결 4컷</h4>' + cutsHtml(it) + '</section>';

    // 출전·시대·인물
    var kv = '';
    if (it.src) kv += '<dt>출전</dt><dd>' + esc(it.src) + (it.zh && it.zh !== it.src ? ' <span class="small muted">(' + esc(it.zh) + ')</span>' : '') + '</dd>';
    if (it.era) kv += '<dt>시대</dt><dd>' + esc(it.era) + '</dd>';
    if (it.who) kv += '<dt>인물</dt><dd>' + esc(it.who) + '</dd>';
    if (it.yr) kv += '<dt>선정</dt><dd>' + esc(it.yr) + '년 올해의 사자성어</dd>';
    h += '<section class="dt-sec"><h4>출전·시대·인물</h4>' +
      (kv ? '<dl class="kv">' + kv + '</dl>' : '<p class="small muted">출전·시대가 정리된 자료가 없는 성어입니다.</p>') +
      (it.q ? '<div class="quote"><b>중국 원전 인용(원문)</b>' + esc(it.q) + '</div>' : '') +
      ((it.src || it.zh) && it.q ? '<p class="small muted" style="margin-top:4px">중국어 원전 인용문은 新华字典 成语 자료(4,000여 건)에서 추출했습니다. 후대 문헌의 인용일 수 있습니다.</p>' : '') +
      '</section>';

    // 예문·활용
    var ex = '';
    if (it.ex && it.ex.length) ex += '<ul class="plain ex">' + it.ex.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>';
    if (it.nw) ex += '<div class="use-line"><b>요즘 말로 바꾸기</b> — ' + esc(it.nw) + '</div>';
    var us = useSentence(it); if (us) ex += '<div class="use-line"><b>실생활 활용</b> — ' + esc(us) + '</div>';
    if (!it.ex || !it.ex.length) ex += '<p class="small muted">등록된 예문은 없어 아래 활용 문장을 참고하세요.</p>';
    h += '<section class="dt-sec"><h4>현대 예문·실생활 활용</h4>' + ex + '</section>';

    // 유사어·반의어
    var synH = '';
    (it.syn || []).forEach(function (s) { var o = byH[s]; if (o) synH += '<button type="button" class="chip" data-act="dt-open" data-h="' + esc(s) + '">' + esc(o.h) + ' <small>' + esc(o.k) + '</small></button>'; });
    var antH = '';
    (it.ant || []).forEach(function (s) { var o = byH[s]; if (o) antH += '<button type="button" class="chip ant" data-act="dt-open" data-h="' + esc(s) + '">' + esc(o.h) + ' <small>' + esc(o.k) + '</small></button>'; });
    h += '<section class="dt-sec"><h4>유사어·반의어</h4>';
    if (synH || antH) {
      if (synH) h += '<div class="fam"><div class="fam-t">비슷한 뜻</div><div class="chips">' + synH + '</div></div>';
      if (antH) h += '<div class="fam"><div class="fam-t">반대 뜻</div><div class="chips">' + antH + '</div></div>';
      var pair = (it.syn || [])[0] || (it.ant || [])[0];
      if (pair && byH[pair]) h += '<button type="button" class="btn sm" data-act="dt-compare" data-h="' + esc(it.h) + '" data-o="' + esc(pair) + '">🔍 헷갈리는 성어 비교 — ' + esc(byH[pair].k) + '와 나란히 보기</button>';
    } else {
      h += '<p class="small muted">등록된 유사어·반의어가 없습니다. 아래 가계도에서 같은 글자가 든 성어를 보세요.</p>';
    }
    h += '</section>';

    // 한국 속담 매칭
    h += '<section class="dt-sec"><h4>한국 속담 매칭</h4>' + (it.pr ? '<div class="provbox">' + esc(it.pr) + '</div>' : '<p class="small muted">직접 대응하는 한국 속담은 등록되지 않았습니다.</p>') + '</section>';

    // 주의 팁
    h += '<section class="dt-sec"><h4>오해·주의 팁</h4>' + (it.tip ? '<div class="tipbox">' + esc(it.tip) + '</div>' : '<p class="small muted">특별히 알려진 혼동·주의는 없습니다. 한자 표기(정체)와 독음을 확인하세요.</p>') + '</section>';

    // 가계도
    var fam = '';
    var seen = {}; seen[it.id] = 1;
    it._chars.forEach(function (c) {
      var ids = (charIdx[c] || []).filter(function (id) { return !seen[id]; });
      if (!ids.length) return;
      ids.sort(function (a, b) { return scoreIdiom(byId[b]) - scoreIdiom(byId[a]); });
      ids = ids.slice(0, 4);
      ids.forEach(function (id) { seen[id] = 1; });
      fam += '<div class="fam"><div class="fam-t">‘' + esc(c) + '’(' + esc(charHun(c, '').split('·')[0] || '') + ')가 든 성어</div><div class="chips">' + ids.map(function (id) { var o = byId[id]; return '<button type="button" class="chip" data-act="dt-open" data-h="' + esc(o.h) + '">' + esc(o.h) + ' <small>' + esc(o.k) + '</small></button>'; }).join('') + '</div></div>';
    });
    if (it.who) {
      var wid = (whoIdx[it.who] || []).filter(function (id) { return !seen[id]; }).sort(function (a, b) { return scoreIdiom(byId[b]) - scoreIdiom(byId[a]); }).slice(0, 6);
      wid.forEach(function (id) { seen[id] = 1; });
      if (wid.length) fam += '<div class="fam"><div class="fam-t">같은 인물 ‘' + esc(it.who) + '’</div><div class="chips">' + wid.map(function (id) { var o = byId[id]; return '<button type="button" class="chip" data-act="dt-open" data-h="' + esc(o.h) + '">' + esc(o.h) + ' <small>' + esc(o.k) + '</small></button>'; }).join('') + '</div></div>';
    }
    if (!fam) fam = '<p class="small muted">연결된 성어가 없습니다.</p>';
    h += '<section class="dt-sec"><h4>성어 가계도</h4>' + fam + '</section>';

    // 한시 연결
    h += '<section class="dt-sec"><h4>한시(중국어 단어장) 연결</h4>';
    if (it.po && it.po.length) {
      it.po.forEach(function (idx) {
        var p = (DB.poems || [])[idx]; if (!p) return;
        h += '<div class="provbox" style="margin-bottom:6px"><b>' + esc(p.th || p.t) + '</b> <span class="small muted">' + esc(p.ah || '') + ' ' + esc(p.a || '') + ' · ' + esc(p.dy || '') + '</span><div class="small">‘' + esc(it.k) + '’가 들어 있는 한시입니다. <a class="linkish" href="/chinese/">한시 탭에서 감상하기 →</a></div></div>';
      });
    } else {
      h += '<p class="small muted">이 성어가 직접 들어간 한시는 없습니다. <a class="linkish" href="/chinese/">중국어 단어장의 한시 89수 보기 →</a></p>';
    }
    h += '</section>';

    return h;
  }
  function scoreIdiom(it) { var s = 0; if (it.exam) s += 0; if (it.e && it.e.length) s += 3; if (it.pr) s += 2; if (it.tip) s += 2; if (it.yr) s += 3; if (it.ex && it.ex.length) s += 2; if (it.o) s += 2; return s; }
  function openDetail(h) { if (!byH[h]) return; openModal1(h); }
  function renderDetail() {
    var it = byH[state.detail]; if (!it) return;
    $('#modalTitle').textContent = it.h + ' · ' + it.k;
    $('#modalBody').innerHTML = detailHTML(it);
    $('#modalBody').scrollTop = 0;
  }
  function speakZh(it) {
    try {
      if (!('speechSynthesis' in window)) { toast('이 브라우저는 읽어 주기(음성 합성)를 지원하지 않습니다.'); return; }
      var synth = window.speechSynthesis;
      var voices = synth.getVoices() || [];
      var zh = voices.filter(function (v) { return /^zh(-|_)?(CN|Hans)?/i.test(v.lang || '') || /chinese|중국어|普通话/i.test(v.name || ''); })[0];
      if (!zh) { toast('이 기기에 중국어 음성이 없어 소리가 나지 않습니다. 기기 설정 > 언어 > 텍스트 음성 변환에서 중국어 음성을 설치해 주세요.'); return; }
      synth.cancel();
      var u = new SpeechSynthesisUtterance(it.simp);
      u.voice = zh; u.lang = zh.lang || 'zh-CN'; u.rate = 0.82;
      u.onerror = function () { toast('중국어 음성 재생에 실패했습니다. 기기의 중국어 TTS 음성을 확인해 주세요.'); };
      synth.speak(u);
    } catch (e) { toast('중국어 듣기를 시작하지 못했습니다.'); }
  }

  /* ── 비교 모달 ─────────────────────────────────────────── */
  function openCompare(h1, h2) {
    var a = byH[h1], b = byH[h2]; if (!a || !b) return;
    state.m2 = { type: 'compare', h1: h1, h2: h2 };
    renderModal2();
    if (modal2.hidden) showEl(modal2, function () { state.m2 = null; });
  }
  function compareHTML(a, b) {
    function card(o) {
      return '<div class="cmp-card"><div class="cmp-h">' + esc(o.h) + '</div><div class="cmp-k">' + esc(o.k) + '</div><div class="small muted" style="margin-top:2px">' + esc(hunLine(o)) + '</div><div class="cmp-m">' + esc(o.m) + '</div>' +
        (o.tip ? '<div class="small" style="margin-top:5px;color:var(--text-muted);text-align:left">⚠️ ' + esc(o.tip) + '</div>' : '') + '</div>';
    }
    return '<div class="cmp">' + card(a) + card(b) + '</div><div class="cmp-vs">— 나란히 비교 —</div>' +
      '<div class="kv" style="font-size:.82em"><dt>겉뜻</dt><dd>' + esc(shortLit(a)) + ' / ' + esc(shortLit(b)) + '</dd>' +
      '<dt>출전</dt><dd>' + esc(a.src || '—') + ' / ' + esc(b.src || '—') + '</dd>' +
      '<dt>난이도</dt><dd>' + esc(a.lvl + ' ' + a.gr) + ' / ' + esc(b.lvl + ' ' + b.gr) + '</dd></div>' +
      '<div class="q-actions"><button type="button" class="btn sm" data-act="dt-open2" data-h="' + esc(a.h) + '">' + esc(a.h) + ' 상세</button><button type="button" class="btn sm" data-act="dt-open2" data-h="' + esc(b.h) + '">' + esc(b.h) + ' 상세</button></div>';
  }

  /* ── 따라쓰기(田字格 붓 엔진) + 족자 PNG ──────────────── */
  var HW_ICONS = {
    ballpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 19.8l1.2-4.2L16.6 4.4a1.9 1.9 0 0 1 2.6 0l.4.4a1.9 1.9 0 0 1 0 2.6L8.4 18.6l-4.2 1.2z"/><path d="M14.6 6.4l3 3"/><path d="M6.9 15.1l2.1 2.1"/></svg>',
    fountain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.4 5.6 12.9C5.6 8.3 8.4 5.5 12 4.3c3.6 1.2 6.4 4 6.4 8.6L12 21.4z"/><path d="M12 6.6v5.1"/><circle cx="12" cy="13.1" r="1.55" fill="currentColor" stroke="none"/><path d="M12 14.65v6.75"/></svg>',
    brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 3.1a1.55 1.55 0 0 0-2.2 0l-6.5 6.5 2.2 2.2 6.5-6.5a1.55 1.55 0 0 0 0-2.2z"/><path d="M11.7 10.1l2.2 2.2"/><path d="M11.3 11.7c-2.2-.6-4.7.2-6.3 1.8-1.4 1.4-1.9 3.5-2.3 6.9 3.4-.4 5.5-.9 6.9-2.3 1.6-1.6 2.4-4.1 1.8-6.3l-.1-.1z"/></svg>'
  };
  var HW_COLORS = [{ hex: '#111827', name: '먹색', dark: '#f1f5f9' }, { hex: '#1d4ed8', name: '남색', dark: '#93c5fd' }, { hex: '#dc2626', name: '주홍', dark: '#f87171' }];
  var HW = { strokes: [], cur: null, drawing: false, tool: 'brush', color: '#111827', guide: true, raf: 0, it: null, h: null, cv: null };

  function writeHTML(it) {
    return '<div style="text-align:center"><div class="small muted">한 글자씩 田字格 위에 따라 써 보세요. 손가락·스타일러스·마우스 모두 됩니다.</div>' +
      '<div class="hz" style="font-size:1.6em;font-weight:700;color:var(--green-ink);margin-top:4px">' + esc(it.h) + ' <span class="small muted" style="font-family:inherit">' + esc(it.k) + '</span></div></div>' +
      '<div class="hw-wrap"><canvas id="hwCanvas" class="hw-canvas" width="640" height="166" aria-label="따라쓰기 캔버스"></canvas></div>' +
      '<div class="hw-tools" role="group" aria-label="필기도구">' +
      ['ballpen', 'fountain', 'brush'].map(function (t) { var nm = { ballpen: '볼펜', fountain: '만년필', brush: '붓' }[t]; return '<button type="button" class="hw-tool' + (HW.tool === t ? ' on' : '') + '" data-act="hw-tool" data-t="' + t + '" aria-label="' + nm + '" title="' + nm + '" aria-pressed="' + (HW.tool === t) + '">' + HW_ICONS[t] + '</button>'; }).join('') +
      '<span class="hw-sep"></span>' +
      HW_COLORS.map(function (c) { return '<button type="button" class="hw-dot' + (HW.color === c.hex ? ' on' : '') + '" data-act="hw-color" data-c="' + c.hex + '" style="background:' + (isDark() ? c.dark : c.hex) + '" aria-label="' + c.name + ' 잉크" title="' + c.name + '"></button>'; }).join('') +
      '</div>' +
      '<div class="hw-actions"><button type="button" class="btn sm" data-act="hw-guide">가이드 끄기</button><button type="button" class="btn sm" data-act="hw-undo">↩ 되돌리기</button><button type="button" class="btn sm" data-act="hw-clear">지우기</button>' +
      '<button type="button" class="btn sm primary" data-act="dt-png" data-h="' + esc(it.h) + '">📜 족자 PNG 만들기</button></div>' +
      '<div class="small muted" style="text-align:center;margin-top:6px">붓은 필압(스타일러스)·속도·머무르기를 반영합니다. 가이드를 끄고 혼자 써 보세요.</div>';
  }
  function openWrite(h) {
    var it = byH[h]; if (!it) return;
    HW.strokes = []; HW.cur = null; HW.drawing = false; HW.guide = true; HW.it = it; HW.h = h;
    if (state.m2 && state.m2.type === 'write') { $('#modal2Body').innerHTML = writeHTML(it); bindHwCanvas(); hwRedraw(); return; }
    openModal2({ type: 'write', h: h });
  }
  function bindHwCanvas() {
    var cv = $('#hwCanvas'); if (!cv) return; HW.cv = cv;
    function pos(ev) {
      var r = cv.getBoundingClientRect();
      var x = (ev.clientX - r.left) * cv.width / r.width;
      var y = (ev.clientY - r.top) * cv.height / r.height;
      var p = null, pr = (typeof ev.pressure === 'number') ? ev.pressure : 0;
      if (pr > 0 && pr <= 1) {
        if (ev.pointerType === 'pen') p = Math.min(1, Math.max(0.05, pr));
        else if (ev.pointerType === 'touch' && Math.abs(pr - 0.5) > 0.02) p = Math.min(1, Math.max(0.05, pr));
      }
      return { x: x, y: y, t: performance.now(), p: p };
    }
    cv.addEventListener('pointerdown', function (ev) {
      ev.preventDefault(); try { cv.setPointerCapture(ev.pointerId); } catch (e) { }
      HW.drawing = true; HW.cur = { tool: HW.tool, color: HW.color, seed: Math.floor(Math.random() * 100000), pts: [pos(ev)] };
      hwSchedule();
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!HW.drawing || !HW.cur) return;
      var pt = pos(ev); var last = HW.cur.pts[HW.cur.pts.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.7) return;
      HW.cur.pts.push(pt); hwSchedule();
    });
    function end() {
      if (!HW.drawing) return; HW.drawing = false;
      if (HW.cur && HW.cur.pts.length) { HW.cur.endT = performance.now(); HW.strokes.push(HW.cur); }
      HW.cur = null; hwRedraw();
    }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
    hwRedraw();
  }
  function hwSchedule() { if (HW.raf) return; HW.raf = requestAnimationFrame(function () { HW.raf = 0; hwRedraw(); }); }
  /* 붓 모필 엔진 — /chinese v1.5.4(hwComputeWidths·hwDrawStroke)를 152px 田字格에 맞게 축소 이식 */
  var BRUSH_BASE = 6.5 * 0.62, BRUSH_MIN = 1.0 * 0.62, BRUSH_MAX = 9.0 * 0.62, BRUSH_DOT = 4.0 * 0.62, BRUSH_DWELL_MAX = 1.45, WS = 0.62;
  function hwComputeWidths(st, pts, arc, total) {
    var n = pts.length; var tool = st.tool || 'ballpen';
    if (tool === 'ballpen') return new Array(n).fill(4 * WS);
    if (n === 1) {
      if (tool !== 'brush') return [4.5 * WS];
      var hold = Math.max(0, (st.endT || pts[0].t || 0) - (pts[0].t || 0));
      var f = 1 + (BRUSH_DWELL_MAX - 1) * (1 - Math.exp(-hold / 160));
      return [Math.min(BRUSH_MAX, BRUSH_DOT * f)];
    }
    var w = new Array(n).fill(4 * WS), vEma = new Array(n).fill(0), dwellMs = new Array(n).fill(0);
    var ema = 0, dwell = 0;
    for (var i = 0; i < n; i++) {
      var i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
      var dir = Math.atan2(pts[i1].y - pts[i0].y, pts[i1].x - pts[i0].x);
      var j0 = i === 0 ? 0 : i - 1, j1 = i === 0 ? 1 : i;
      var d = Math.hypot(pts[j1].x - pts[j0].x, pts[j1].y - pts[j0].y);
      var dt = Math.max(8, (pts[j1].t || 0) - (pts[j0].t || 0));
      var speed = d / dt;
      ema = i === 0 ? speed : (ema * 0.68 + speed * 0.32);
      vEma[i] = ema;
      if (i > 0) { if (d < 1.8 || speed < 0.05) dwell += dt; else dwell = Math.max(0, dwell - dt * 0.9); }
      dwellMs[i] = dwell;
      var p = pts[i].p;
      if (tool === 'fountain') {
        var sf = Math.min(1.15, Math.max(0.5, 1.2 - speed * 0.55));
        var nib = 0.5 + 0.7 * Math.abs(Math.sin(dir - Math.PI / 4));
        var prf = p != null ? (0.55 + 0.8 * p) : 1;
        w[i] = 6.0 * sf * nib * prf * WS;
      } else {
        var sf2 = Math.min(1.28, Math.max(0.34, 1.38 - ema * 0.60));
        var prf2 = p != null ? (0.55 + 0.9 * p) : 1;
        var dwf = 1 + (BRUSH_DWELL_MAX - 1) * (1 - Math.exp(-dwell / 130));
        var tex = 1 + 0.05 * Math.sin(arc[i] * 0.42 + (st.seed || 0)) + 0.035 * Math.sin(arc[i] * 1.27 + (st.seed || 0) * 0.7);
        w[i] = BRUSH_BASE * sf2 * prf2 * dwf * tex;
      }
    }
    var base = w.slice();
    var brushShort = tool === 'brush' ? Math.min(1, 0.55 + 0.45 * (total / 12)) : 1;
    var endHold = Math.max(0, (st.endT || pts[n - 1].t || 0) - (pts[n - 1].t || 0));
    var endHoldK = tool === 'brush' ? 1 - Math.exp(-endHold / 140) : 0;
    for (var k = 0; k < n; k++) {
      var dFromStart = arc[k], dToEnd = total - arc[k];
      if (tool === 'fountain') {
        var head = Math.min(1, 0.5 + dFromStart / 4);
        var tailLen = Math.min(16, Math.max(3, total * 0.25));
        var tail = dToEnd >= tailLen ? 1 : Math.max(0.25, Math.pow(dToEnd / tailLen, 0.85));
        w[k] = Math.max(0.9 * WS, base[k] * head * tail);
      } else if (tool === 'brush') {
        var headLen = Math.min(10, Math.max(1.5, total * 0.20));
        var headBoost = dFromStart < headLen ? 1.07 - 0.07 * (dFromStart / headLen) : 1;
        var tailLen2 = Math.min(24, Math.max(3.5, total * 0.30));
        var tail2 = dToEnd >= tailLen2 ? 1 : Math.max(0.12, Math.pow(dToEnd / tailLen2, 1.2));
        if (endHoldK > 0) tail2 = 1 - (1 - tail2) * (1 - endHoldK);
        w[k] = Math.min(BRUSH_MAX, Math.max(BRUSH_MIN, base[k] * headBoost * tail2 * brushShort));
      } else { w[k] = Math.max(0.9 * WS, w[k]); }
    }
    var sm = w.slice();
    for (var q = 1; q < n - 1; q++) sm[q] = (w[q - 1] + w[q] * 2 + w[q + 1]) / 4;
    return sm;
  }
  function hwDrawStroke(ctx, st) {
    var pts = (st && st.pts) || []; var n = pts.length; if (!n) return;
    var arc = new Array(n).fill(0);
    for (var i = 1; i < n; i++) arc[i] = arc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    var total = arc[n - 1];
    var w = hwComputeWidths(st, pts, arc, total);
    var cdef = HW_COLORS.filter(function (c) { return c.hex === st.color; })[0] || HW_COLORS[0];
    var ink = isDark() ? cdef.dark : cdef.hex;
    var tool = st.tool || 'ballpen';
    if (n === 1) { ctx.globalAlpha = 1; ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, Math.max(1.5, w[0] / 2), 0, Math.PI * 2); ctx.fill(); return; }
    var nx = new Array(n), ny = new Array(n);
    for (var j = 0; j < n; j++) {
      var a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
      var dx = b.x - a.x, dy = b.y - a.y; var len = Math.hypot(dx, dy) || 1;
      nx[j] = -dy / len; ny[j] = dx / len;
    }
    var fillRibbon = function (scale, alpha, jitter) {
      ctx.globalAlpha = alpha; ctx.fillStyle = ink;
      ctx.beginPath();
      for (var i2 = 0; i2 < n; i2++) {
        var jr = jitter ? Math.sin(i2 * 1.7 + (st.seed || 0)) * jitter + Math.cos(i2 * 2.9 + (st.seed || 0) * 0.5) * jitter * 0.6 : 0;
        var r = Math.max(0.4, (w[i2] * scale) / 2 + jr);
        var x = pts[i2].x + nx[i2] * r, y = pts[i2].y + ny[i2] * r;
        if (i2 === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (var i3 = n - 1; i3 >= 0; i3--) {
        var jr2 = jitter ? Math.sin(i3 * 1.7 + (st.seed || 0)) * jitter + Math.cos(i3 * 2.9 + (st.seed || 0) * 0.5) * jitter * 0.6 : 0;
        var r2 = Math.max(0.4, (w[i3] * scale) / 2 + jr2);
        ctx.lineTo(pts[i3].x - nx[i3] * r2, pts[i3].y - ny[i3] * r2);
      }
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, Math.max(0.5, w[0] * scale / 2), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(pts[n - 1].x, pts[n - 1].y, Math.max(0.2, w[n - 1] * scale / 2), 0, Math.PI * 2); ctx.fill();
    };
    if (tool === 'brush') { fillRibbon(1.34, 0.06, 0.5); fillRibbon(1.18, 0.13, 0.45); fillRibbon(1.0, 0.95, 0.18); }
    else if (tool === 'fountain') fillRibbon(1.0, 0.96, 0);
    else fillRibbon(1.0, 1, 0);
    ctx.globalAlpha = 1;
  }
  function hwCell(i) { return 7 + i * 158; }
  function hwRedraw() {
    var cv = HW.cv || $('#hwCanvas'); if (!cv) return; HW.cv = cv;
    var ctx = cv.getContext('2d'); var W = cv.width, H = cv.height; var dark = isDark();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = dark ? '#121a2a' : '#ffffff'; ctx.fillRect(0, 0, W, H);
    var chars = HW.h ? Array.prototype.slice.call(HW.h) : [];
    for (var i = 0; i < 4; i++) {
      var x0 = hwCell(i), y0 = 7, S = 152;
      ctx.strokeStyle = dark ? '#c2555a' : '#e5484d'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, S, S);
      ctx.setLineDash([6, 6]); ctx.lineWidth = 1.4; ctx.strokeStyle = dark ? '#b04b50' : '#e5484d';
      ctx.beginPath(); ctx.moveTo(x0 + S / 2, y0); ctx.lineTo(x0 + S / 2, y0 + S); ctx.moveTo(x0, y0 + S / 2); ctx.lineTo(x0 + S, y0 + S / 2); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = dark ? 'rgba(229,72,79,.36)' : 'rgba(229,72,77,.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + S, y0 + S); ctx.moveTo(x0 + S, y0); ctx.lineTo(x0, y0 + S); ctx.stroke();
      if (HW.guide && chars[i]) {
        ctx.globalAlpha = dark ? 0.22 : 0.16; ctx.fillStyle = dark ? '#e8edf7' : '#1a2233';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 124px "IdiomKai","Noto Serif KR",serif';
        ctx.fillText(chars[i], x0 + S / 2, y0 + S / 2 + 4);
        ctx.globalAlpha = 1;
      }
    }
    HW.strokes.forEach(function (st) { hwDrawStroke(ctx, st); });
    if (HW.cur) hwDrawStroke(ctx, HW.cur);
    ctx.globalAlpha = 1;
  }

  /* 족자 PNG (1080×1440) — 가로쓰기 / 세로쓰기(우→좌) + 이름 도장(낙관) */
  var PNG = { vertical: false, seal: '', name: '' };
  function pngHTML(it) {
    return '<div class="small muted" style="text-align:center">세로 족자 느낌의 1080×1440 PNG. 가로쓰기/세로쓰기(우→좌)와 낙관(도장 이름)을 고를 수 있어요.</div>' +
      '<div class="hw-row" style="margin-top:8px"><span>쓰기 방향</span><span class="seg"><button type="button" class="' + (!PNG.vertical ? 'on' : '') + '" data-act="png-dir" data-v="h">가로쓰기</button><button type="button" class="' + (PNG.vertical ? 'on' : '') + '" data-act="png-dir" data-v="v">세로쓰기(우→좌)</button></span></div>' +
      '<div class="hw-row"><span>낙관 이름</span><input type="text" id="pngSeal" maxlength="4" placeholder="이름 (2~4자, 비우면 印)" value="' + esc(PNG.seal) + '" aria-label="낙관에 새길 이름"></div>' +
      '<div class="png-prev"><canvas id="pngCanvas" width="1080" height="1440" aria-label="족자 미리보기"></canvas></div>' +
      '<div class="hw-actions"><button type="button" class="btn sm primary" data-act="png-save" data-h="' + esc(it.h) + '">💾 PNG 저장</button><button type="button" class="btn sm" data-act="png-copy" data-h="' + esc(it.h) + '">📋 이미지 복사</button><button type="button" class="btn sm" data-act="dt-write" data-h="' + esc(it.h) + '">✍️ 따라쓰기로</button></div>' +
      '<div class="small muted" style="text-align:center;margin-top:6px">저장 파일: 고사성어-' + esc(it.k) + '-' + todayStr() + '.png</div>';
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
    var line = '', lines = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text[i]; if (ch === '\n') { lines.push(line); line = ''; continue; }
      if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else line += ch;
      if (maxLines && lines.length >= maxLines) break;
    }
    if (line && (!maxLines || lines.length < maxLines)) lines.push(line);
    lines.forEach(function (ln, k) { ctx.fillText(ln, x, y + k * lh); });
    return lines.length;
  }
  function drawSeal(ctx, text, x, y, size) {
    ctx.save();
    ctx.fillStyle = '#B03A2E'; rr(ctx, x, y, size, size, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,236,.55)'; ctx.lineWidth = 3; rr(ctx, x + 8, y + 8, size - 16, size - 16, 8); ctx.stroke();
    var chars = Array.prototype.slice.call((text || '印').slice(0, 4));
    var cols = chars.length <= 2 ? 1 : 2;
    var rows = Math.ceil(chars.length / cols);
    var cell = (size - 28) / Math.max(cols, rows);
    ctx.fillStyle = '#fff7ec'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 ' + Math.floor(cell * 0.86) + 'px "IdiomKai","Noto Serif KR",serif';
    for (var i = 0; i < chars.length; i++) {
      var col = Math.floor(i / rows), row = i % rows;
      // 전통 낙관: 오른쪽 열부터, 위에서 아래로
      var cx = x + size - 14 - cell * (col + 0.5);
      var cy = y + 14 + cell * (row + 0.5);
      if (cols === 1 && chars.length === 1) { cx = x + size / 2; cy = y + size / 2; }
      ctx.fillText(chars[i], cx, cy + cell * 0.03);
    }
    ctx.restore();
  }
  async function drawPng(cv, it, opts) {
    try { await document.fonts.load('700 120px IdiomKai', it.h + '語'); } catch (e) { }
    var W = cv.width, H = cv.height, ctx = cv.getContext('2d');
    crypto: {
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fdfaf1'); g.addColorStop(0.55, '#faf3e3'); g.addColorStop(1, '#f2e7ce');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#b38f52'; ctx.lineWidth = 3; ctx.strokeRect(30, 30, W - 60, H - 60);
      ctx.strokeStyle = 'rgba(179,143,82,.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(46, 46, W - 92, H - 92);
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      ctx.fillStyle = '#9b7b46'; ctx.font = '700 27px "Noto Sans KR",sans-serif';
      ctx.fillText('singo.kr 고사성어 도감', W / 2, 92);
      ctx.fillStyle = '#b03a2e'; rr(ctx, W - 122, 70, 58, 58, 10); ctx.fill();
      ctx.fillStyle = '#fff7ec'; ctx.font = '800 36px "IdiomKai",serif'; ctx.fillText('語', W - 93, 101);
      var sealText = (opts.seal || '').trim() || '印';
      if (!opts.vertical) {
        // ── 가로쓰기 ──
        ctx.fillStyle = '#2a2118'; ctx.font = '700 190px "IdiomKai","Noto Serif KR",serif';
        var chars = it.h.split(''); var step = 210; var x0 = W / 2 - step * 1.5;
        chars.forEach(function (c, i) { ctx.fillText(c, x0 + step * i, 410); });
        ctx.fillStyle = '#6f5c3f'; ctx.font = '700 58px "Noto Sans KR",sans-serif';
        ctx.fillText(it.k, W / 2, 565);
        ctx.fillStyle = '#8a6f42'; ctx.font = '600 30px "Noto Sans KR",sans-serif';
        ctx.fillText(hunLine(it), W / 2, 628);
        ctx.strokeStyle = 'rgba(179,143,82,.65)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(220, 668); ctx.lineTo(520, 668); ctx.moveTo(560, 668); ctx.lineTo(860, 668); ctx.stroke();
        ctx.fillStyle = '#b38f52'; ctx.beginPath(); ctx.moveTo(540, 660); ctx.lineTo(548, 668); ctx.lineTo(540, 676); ctx.lineTo(532, 668); ctx.closePath(); ctx.fill();
        ctx.textAlign = 'left'; ctx.fillStyle = '#2a2118'; ctx.font = '600 38px "Noto Sans KR",sans-serif';
        wrapText(ctx, it.m, 96, 740, 888, 58, 6);
        var y2 = 1100;
        ctx.textAlign = 'center'; ctx.fillStyle = '#6f5c3f'; ctx.font = '600 28px "Noto Sans KR",sans-serif';
        var meta = [];
        if (it.src) meta.push('출전 ' + it.src + (it.era ? ' · ' + it.era : ''));
        if (it.tags && it.tags.length) meta.push(it.tags.slice(0, 2).join(' · '));
        meta.push(it.lvl + ' · 한국어문회 ' + it.gr);
        meta.forEach(function (m, i) { ctx.fillText(m, W / 2, y2 + i * 42); });
        drawSeal(ctx, sealText, W - 210, H - 260, 120);
        ctx.fillStyle = '#9b7b46'; ctx.font = '600 24px "Noto Sans KR",sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('고사성어 도감 · singo.kr/idiom · ' + todayStr(), W / 2 - 80, H - 106);
      } else {
        // ── 세로쓰기(우→좌): 오른쪽에 한자 세로 열, 왼쪽에 풀이 ──
        var colX = W - 210;
        ctx.fillStyle = '#2a2118'; ctx.textAlign = 'center';
        it.h.split('').forEach(function (c, i) {
          var cy = 250 + i * 205;
          ctx.font = '700 178px "IdiomKai","Noto Serif KR",serif'; ctx.fillText(c, colX, cy);
          ctx.fillStyle = '#8a6f42'; ctx.font = '600 27px "Noto Sans KR",sans-serif';
          ctx.fillText(charHun(c, it.k[i]) + ' ' + it.k[i], colX - 150, cy);
          ctx.fillStyle = '#2a2118';
        });
        ctx.strokeStyle = 'rgba(179,143,82,.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(colX - 250, 160); ctx.lineTo(colX - 250, H - 190); ctx.stroke();
        var lx = 90, lw = colX - 380;
        ctx.textAlign = 'left'; ctx.fillStyle = '#2a2118'; ctx.font = '700 60px "Noto Sans KR",sans-serif';
        ctx.fillText(it.k, lx, 240);
        ctx.fillStyle = '#8a6f42'; ctx.font = '600 30px "Noto Sans KR",sans-serif';
        ctx.fillText(it.lvl + ' · ' + it.gr + (it.tags ? ' · ' + it.tags[0] : ''), lx, 310);
        ctx.fillStyle = '#2a2118'; ctx.font = '600 38px "Noto Sans KR",sans-serif';
        wrapText(ctx, it.m, lx, 410, lw, 58, 7);
        ctx.fillStyle = '#6f5c3f'; ctx.font = '600 28px "Noto Sans KR",sans-serif';
        if (it.src) ctx.fillText('출전 · ' + it.src + (it.era ? ' · ' + it.era : ''), lx, 900);
        if (it.q) { ctx.fillStyle = '#8a6f42'; ctx.font = '500 24px "Noto Sans KR",sans-serif'; wrapText(ctx, it.q.slice(0, 60), lx, 960, lw, 40, 3); }
        drawSeal(ctx, sealText, 108, H - 270, 120);
        ctx.fillStyle = '#9b7b46'; ctx.font = '600 24px "Noto Sans KR",sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('singo.kr/idiom · ' + todayStr(), lx, H - 106);
      }
    }
  }

  /* ── 보조 모달 렌더 ─────────────────────────────────── */
  function renderModal2() {
    var m2 = state.m2; if (!m2) return;
    var body = $('#modal2Body'), title = $('#modal2Title');
    if (m2.type === 'write') {
      var it = byH[m2.h]; title.textContent = '따라쓰기 · 田字格 — ' + it.k + ' (' + it.h + ')';
      body.innerHTML = writeHTML(it); bindHwCanvas();
    } else if (m2.type === 'png') {
      var it2 = byH[m2.h]; title.textContent = '족자 PNG — ' + it2.k + ' (' + it2.h + ')';
      body.innerHTML = pngHTML(it2);
      var cv = $('#pngCanvas'); if (cv) drawPng(cv, it2, { vertical: PNG.vertical, seal: PNG.seal });
    } else if (m2.type === 'compare') {
      var a = byH[m2.h1], b = byH[m2.h2]; title.textContent = '헷갈리는 성어 비교';
      body.innerHTML = compareHTML(a, b);
    }
  }

  /* ── 내 성어장 / 오답노트 / 복습 예정 ─────────────────── */
  function renderFavCounts() {
    var f = $('#favCnt'); if (f) f.textContent = favs.size;
    var wc = $('#wrongCnt'); if (wc) wc.textContent = Object.keys(wrong).length;
    var sc = $('#srsCnt'); if (sc) sc.textContent = idioms.filter(function (x) { return srs[x.h] && srs[x.h].due <= Date.now(); }).length;
    var fc = $('#favTabCnt'); if (fc) fc.textContent = favs.size;
    var f2 = $('#favCount2'); if (f2) f2.textContent = '즐겨찾기 ' + favs.size + ' · 오답 ' + Object.keys(wrong).length + ' · 복습 ' + Object.keys(srs).length;
  }
  function renderFav() {
    renderFavCounts();
    $$('#favTabs .stab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ftab') === state.favTab); });
    var box = $('#favBody'); var h = '';
    if (state.favTab === 'fav') {
      var items = idsByHanja(Array.from(favs));
      if (!items.length) h = '<div class="empty">아직 담은 성어가 없습니다.<br>목록이나 상세 화면의 ☆ 를 눌러 내 성어장에 담아 보세요.</div>';
      else h = '<div class="idm-list">' + items.map(itemHTML).join('') + '</div>';
    } else if (state.favTab === 'wrong') {
      var keys = Object.keys(wrong).sort(function (a, b) { return wrong[b] - wrong[a]; });
      if (!keys.length) h = '<div class="empty">틀린 성어가 없습니다.<br>퀴즈에서 틀리면 여기에 자동으로 모입니다.</div>';
      else {
        h += '<div class="tool-row" style="margin-bottom:6px"><span class="small muted" style="flex:1">틀린 횟수가 많은 순서입니다.</span><button type="button" class="btn sm warm" data-act="wrong-clear">오답노트 비우기</button></div>';
        h += keys.map(function (han) { var it = byH[han]; if (!it) return ''; return '<div class="sit-item"><button type="button" class="si-main" data-act="open" data-h="' + esc(it.h) + '"><span class="sit-h">' + esc(it.h) + '</span><span class="sit-k">' + esc(it.k) + '</span><div class="sit-m">' + esc(it.m) + '</div><div class="sit-use">틀린 횟수 ' + wrong[han] + '회</div></button></div>'; }).join('');
      }
    } else {
      var due = idioms.filter(function (x) { return srs[x.h] && srs[x.h].due <= Date.now(); }).sort(function (a, b) { return srs[a.h].due - srs[b.h].due; });
      var later = idioms.filter(function (x) { return srs[x.h] && srs[x.h].due > Date.now(); });
      h += '<div class="small muted" style="margin-bottom:6px">복습 예정 ' + due.length + '선 · 다음에 볼 성어 ' + later.length + '선(학습한 성어 ' + Object.keys(srs).length + '선)</div>';
      if (!due.length) h += '<div class="empty">지금 복습할 성어가 없습니다.<br><button type="button" class="btn sm soft" data-act="learn-go-cards">⚡ 플래시카드로 학습하기</button></div>';
      else h += '<div class="idm-list">' + due.slice(0, 50).map(itemHTML).join('') + '</div>';
    }
    box.innerHTML = h;
  }
  function idsByHanja(arr) { return arr.map(function (h) { return byH[h]; }).filter(Boolean).sort(function (a, b) { return a.k < b.k ? -1 : 1; }); }

  function toggleFav(h) {
    if (favs.has(h)) favs.delete(h); else favs.add(h);
    saveLS(LS.fav, Array.from(favs));
    renderFavCounts();
    if (state.detail === h && !modal1.hidden) renderDetail();
    if (state.tab === 'home') { renderList(false); renderToday(); }
    if (state.tab === 'fav') renderFav();
    toast(favs.has(h) ? '내 성어장에 담았습니다.' : '내 성어장에서 뺐습니다.');
  }

  /* ── 퀴즈 ─────────────────────────────────────────────── */
  function recordWrong(h) { wrong[h] = (wrong[h] || 0) + 1; saveLS(LS.wrong, wrong); renderFavCounts(); }
  function randIdiom() { return idioms[Math.floor(Math.random() * idioms.length)]; }
  function pickDistinct(n, ids) {
    var out = [], guard = 0;
    while (out.length < n && guard++ < 200) { var it = randIdiom(); if (it.id === ids || out.indexOf(it.id) >= 0) continue; out.push(it.id); }
    return out;
  }
  function quizInit() {
    if (!state.quiz) state.quiz = { mc: { cur: null, done: 0, right: 0 }, blank: { cur: null, done: 0, right: 0 }, chain: { path: [], opts: [], msg: '', score: 0 }, pieces: { cur: null, placed: [], pool: [], msg: '', done: 0, right: 0 } };
    var q = state.quiz;
    if (!q.mc.cur) newMc();
    if (!q.blank.cur) newBlank();
    if (!q.chain.path.length) newChain();
    if (!q.pieces.cur) newPieces();
  }
  function newMc() {
    var it = randIdiom(); var dir = Math.random() < 0.5 ? 'h2m' : 'm2h';
    var opts = [it.id].concat(pickDistinct(3, it.id));
    var ok = opts.filter(function (id) { return id !== it.id; }).every(function (id) { return byId[id].m !== it.m; });
    if (!ok) return newMc();
    shuffle(opts);
    state.quiz.mc.cur = { id: it.id, dir: dir, opts: opts, chosen: null };
  }
  function newBlank() {
    var it = randIdiom(); var bi = Math.floor(Math.random() * 4);
    var ch = it.h[bi]; var pool = [ch]; var guard = 0;
    while (pool.length < 4 && guard++ < 60) { var o = randIdiom(); var c = o.h[Math.floor(Math.random() * 4)]; if (pool.indexOf(c) < 0) pool.push(c); }
    shuffle(pool);
    state.quiz.blank.cur = { id: it.id, bi: bi, opts: pool, chosen: null };
  }
  function newChain(startId) {
    var c = state.quiz.chain;
    var it = startId != null ? byId[startId] : (idioms.filter(function (x) { return x.pr || x.tip || (x.e && x.e.length); })[Math.floor(Math.random() * 30)] || randIdiom());
    c.path = [it.id]; c.msg = '';
    chainNextOptions();
  }
  function chainNextOptions() {
    var c = state.quiz.chain; var cur = byId[c.path[c.path.length - 1]];
    var last = cur.k.charAt(cur.k.length - 1);
    var used = {}; c.path.forEach(function (id) { used[id] = 1; });
    var valid = idioms.filter(function (x) { return x.k.charAt(0) === last && !used[x.id]; });
    c.validCount = valid.length;
    var opts = [];
    if (valid.length) { shuffle(valid); opts.push(valid[0].id); }
    var guard = 0;
    while (opts.length < 4 && guard++ < 100) { var r = randIdiom(); if (used[r.id] || opts.indexOf(r.id) >= 0) continue; if (valid.indexOf(r) >= 0) continue; opts.push(r.id); }
    shuffle(opts);
    c.opts = opts;
  }
  function newPieces() {
    var it = randIdiom(); var idxs = [0, 1, 2, 3]; shuffle(idxs);
    state.quiz.pieces.cur = it.id; state.quiz.pieces.placed = []; state.quiz.pieces.pool = idxs; state.quiz.pieces.msg = '';
  }
  function renderQuiz() {
    if (!state.quiz) quizInit();
    $$('#quizTabs .stab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-qtab') === state.qtab); });
    var box = $('#quizBody'); var q = state.quiz; var h = '';
    if (state.qtab === 'mc') {
      var cur = q.mc.cur, it = byId[cur.id]; var answered = cur.chosen != null;
      h += '<div class="quiz-card"><div class="q-meta"><span>4지선다 · 맞힌 수 <b>' + q.mc.right + '</b> / ' + q.mc.done + '</span><span>' + (cur.dir === 'h2m' ? '한자 → 뜻' : '뜻 → 한자') + '</span></div>';
      if (cur.dir === 'h2m') {
        h += '<div class="q-prompt"><div class="q-hanja" lang="zh-Hant">' + esc(it.h) + '</div><div class="q-k">' + esc(it.k) + '</div><div class="q-hint">이 성어의 뜻은?</div></div>';
        h += '<div class="q-opts">' + cur.opts.map(function (id) { var o = byId[id]; var cls = ''; if (answered) { if (id === cur.id) cls = ' right'; else if (id === cur.chosen) cls = ' wrong'; } return '<button type="button" class="q-opt' + cls + '" data-act="mc-ans" data-id="' + id + '"' + (answered ? ' disabled' : '') + '>' + esc(o.m) + '</button>'; }).join('') + '</div>';
      } else {
        h += '<div class="q-prompt"><div class="q-hint" style="font-size:1em;font-weight:600;color:var(--text-main)">' + esc(it.m) + '</div><div class="q-hint" style="margin-top:6px">이 뜻에 맞는 성어는?</div></div>';
        h += '<div class="q-opts">' + cur.opts.map(function (id) { var o = byId[id]; var cls = ''; if (answered) { if (id === cur.id) cls = ' right'; else if (id === cur.chosen) cls = ' wrong'; } return '<button type="button" class="q-opt' + cls + '" data-act="mc-ans" data-id="' + id + '"' + (answered ? ' disabled' : '') + '><span class="hz" style="font-size:1.15em;color:var(--green-ink)">' + esc(o.h) + '</span> · ' + esc(o.k) + '</button>'; }).join('') + '</div>';
      }
      if (answered) {
        var ok = cur.chosen === cur.id;
        h += '<div class="q-fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '⭕ 정답!' : '❌ 아쉽네요. 정답은 ' + esc(it.h) + ' (' + esc(it.k) + ')') + '</div>';
        h += '<div class="q-actions"><button type="button" class="btn sm soft" data-act="open" data-h="' + esc(it.h) + '">상세 보기</button><button type="button" class="btn sm primary" data-act="mc-next">다음 문제 →</button></div>';
      }
      h += '</div>';
    } else if (state.qtab === 'blank') {
      var cb = q.blank.cur, itb = byId[cb.id]; var ansd = cb.chosen != null;
      var masked = Array.prototype.map.call(itb.h, function (c, i) { return i === cb.bi ? '<span class="qblank">□</span>' : esc(c); }).join('');
      h += '<div class="quiz-card"><div class="q-meta"><span>빈칸 맞추기 · 맞힌 수 <b>' + q.blank.right + '</b> / ' + q.blank.done + '</span><span>' + esc(itb.k) + '</span></div>';
      h += '<div class="q-prompt"><div class="q-hanja" lang="zh-Hant">' + masked + '</div><div class="q-hint">' + esc(itb.m) + '</div><div class="q-hint">□ 안에 들어갈 한자는?</div></div>';
      h += '<div class="q-opts">' + cb.opts.map(function (c) { var cls = ''; if (ansd) { if (c === itb.h[cb.bi]) cls = ' right'; else if (c === cb.chosen) cls = ' wrong'; } return '<button type="button" class="q-opt' + cls + '" style="text-align:center;font-family:IdiomKai;font-size:1.5em" data-act="blank-ans" data-c="' + esc(c) + '"' + (ansd ? ' disabled' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div>';
      if (ansd) {
        var okb = cb.chosen === itb.h[cb.bi];
        h += '<div class="q-fb ' + (okb ? 'ok' : 'no') + '">' + (okb ? '⭕ 정답! ' + esc(itb.h) + ' (' + esc(itb.k) + ')' : '❌ 정답은 ‘' + esc(itb.h[cb.bi]) + '’ — ' + esc(itb.k)) + '</div>';
        h += '<div class="q-actions"><button type="button" class="btn sm soft" data-act="open" data-h="' + esc(itb.h) + '">상세 보기</button><button type="button" class="btn sm primary" data-act="blank-next">다음 문제 →</button></div>';
      }
      h += '</div>';
    } else if (state.qtab === 'chain') {
      var c = q.chain; var curc = byId[c.path[c.path.length - 1]];
      h += '<div class="quiz-card"><div class="q-meta"><span>성어 끝말잇기</span><span>이어 간 성어 <b>' + c.path.length + '</b>개</span></div>';
      h += '<div class="chain-path">' + c.path.slice(-8).map(function (id) { return '<span class="cw">' + esc(byId[id].k) + '</span>'; }).join('<span class="ar">→</span>') + '</div>';
      h += '<div class="q-prompt"><div class="q-hanja" lang="zh-Hant">' + esc(curc.h) + '</div><div class="q-k">' + esc(curc.k) + '</div><div class="q-hint">‘' + esc(curc.k.charAt(curc.k.length - 1)) + '’로 시작하는 성어를 고르세요.</div></div>';
      if (c.validCount === 0) h += '<div class="q-fb no">이어 갈 성어가 더 없습니다! 여기서 체인이 끝났어요.</div>';
      h += '<div class="q-opts">' + c.opts.map(function (id) { var o = byId[id]; return '<button type="button" class="q-opt" data-act="chain-ans" data-id="' + id + '"><span class="hz" style="font-size:1.15em;color:var(--green-ink)">' + esc(o.h) + '</span> · ' + esc(o.k) + '</button>'; }).join('') + '</div>';
      if (c.msg) h += '<div class="q-fb ' + (c.msgOk ? 'ok' : 'no') + '">' + esc(c.msg) + '</div>';
      h += '<div class="q-actions"><button type="button" class="btn sm" data-act="chain-new">새 체인 시작</button><button type="button" class="btn sm soft" data-act="open" data-h="' + esc(curc.h) + '">현재 성어 상세</button></div></div>';
    } else {
      var pc = q.pieces; var itp = byId[pc.cur];
      h += '<div class="quiz-card"><div class="q-meta"><span>4글자 조각 순서 맞추기</span><span>맞힌 수 <b>' + pc.right + '</b> / ' + pc.done + '</span></div>';
      h += '<div class="q-prompt"><div class="q-hint" style="font-size:1em;color:var(--text-main);font-weight:600">' + esc(itp.m) + '</div><div class="q-hint">네 글자를 순서대로 눌러 성어를 완성하세요.</div></div>';
      var slots = '';
      for (var i = 0; i < 4; i++) {
        var pi = pc.placed[i];
        if (pi == null) slots += '<div class="pc-slot" data-act="pc-slot" data-i="' + i + '"></div>';
        else slots += '<div class="pc-slot filled" data-act="pc-slot" data-i="' + i + '">' + esc(itp.h[pi]) + '</div>';
      }
      h += '<div class="pc-slots">' + slots + '</div>';
      h += '<div class="pc-tiles">' + pc.pool.map(function (pi2) { var used = pc.placed.indexOf(pi2) >= 0; return '<button type="button" class="pc-tile' + (used ? ' used' : '') + '" data-act="pc-tile" data-i="' + pi2 + '">' + esc(itp.h[pi2]) + '</button>'; }).join('') + '</div>';
      if (pc.msg) h += '<div class="q-fb ' + (pc.msgOk ? 'ok' : 'no') + '">' + esc(pc.msg) + '</div>';
      h += '<div class="q-actions"><button type="button" class="btn sm" data-act="pieces-reset">다시 배열</button><button type="button" class="btn sm primary" data-act="pieces-next">다음 조각 →</button></div></div>';
    }
    box.innerHTML = h;
    var qs = $('#quizStat'); if (qs) qs.textContent = '4지선다 ' + q.mc.right + '/' + q.mc.done + ' · 빈칸 ' + q.blank.right + '/' + q.blank.done;
  }

  /* ── 학습: 플래시카드(SRS)·캘린더·상황별·주의 ─────────── */
  var SRS_STEPS = [10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 14 * 864e5, 30 * 864e5, 60 * 864e5];
  var SRS_LABEL = ['10분', '1일', '3일', '7일', '14일', '30일', '60일'];
  function srsQueue() {
    var now = Date.now();
    var due = idioms.filter(function (x) { return srs[x.h] && srs[x.h].due <= now; }).sort(function (a, b) { return srs[a.h].due - srs[b.h].due; });
    var q = due.slice(0, 20).map(function (x) { return x.h; });
    if (q.length < 10) {
      var unseen = idioms.filter(function (x) { return !srs[x.h]; });
      var cur = Number(loadLS(LS.cursor, 0)) || 0;
      for (var i = 0; i < unseen.length && q.length < 10; i++) {
        var it = unseen[(cur + i) % unseen.length];
        if (q.indexOf(it.h) < 0) q.push(it.h);
      }
    }
    return q;
  }
  function learnInit() {
    if (!state.learn) state.learn = { queue: [], flipped: false, cur: null, total: 0, right: 0 };
  }
  function learnStartCards(force) {
    learnInit();
    var L = state.learn;
    if (force || !L.cur || L.queue.length === 0) {
      L.queue = srsQueue(); L.cur = L.queue[0] || null; L.flipped = false; L.total = 0; L.right = 0;
    }
  }
  var SITS = [
    { k: '결혼', t: '결혼·혼담', tags: ['결혼'] },
    { k: '승진·합격', t: '승진·합격 축하', tags: ['승진·출세'] },
    { k: '축사·인사말', t: '축사·인사말', tags: ['축하·인사'] },
    { k: '위로·격려', t: '위로·격려', tags: ['위로·격려'] },
    { k: '사과·반성', t: '사과·반성문', tags: ['반성·성찰'] },
    { k: '위기 극복', t: '위기·고난 극복', tags: ['위기·고난'] },
    { k: '노력·학업', t: '노력·학업', tags: ['노력·근면', '학업·공부'] },
    { k: '처세·지혜', t: '처세·지혜', tags: ['처세·지혜'] },
    { k: '우정·관계', t: '우정·인간관계', tags: ['우정·인간관계'] },
    { k: '은퇴·새출발', t: '은퇴·새출발', tags: ['변화·운', '때·기회'] },
    { k: '은혜·감사', t: '은혜·감사', tags: ['은혜·보답'] },
    { k: '돈·재물', t: '돈·재물', tags: ['돈·재물'] }
  ];
  function renderLearn() {
    learnInit();
    $$('#learnTabs .stab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ltab') === state.ltab); });
    var box = $('#learnBody'); var h = '';
    if (state.ltab === 'cards') {
      if (!state.learn.cur) learnStartCards(true);
      var L = state.learn; var it = L.cur ? byH[L.cur] : null;
      var due = idioms.filter(function (x) { return srs[x.h] && srs[x.h].due <= Date.now(); }).length;
      var fresh = idioms.filter(function (x) { return !srs[x.h]; }).length;
      h += '<div class="fc-stat"><span>오늘 복습할 성어 <b>' + due + '</b>선</span><span>아직 안 본 성어 ' + fresh + '선</span></div>';
      if (!it) {
        h += '<div class="empty">지금은 복습할 성어가 없습니다.<br>새 성어를 더 익히려면 아래 버튼을 누르세요.<br><button type="button" class="btn sm soft" data-act="fc-start" style="margin-top:8px">새 카드 시작</button></div>';
      } else {
        h += '<button type="button" class="fc-card" data-act="fc-flip">' +
          '<div class="fc-h" lang="zh-Hant">' + hanjaHtml(it, false) + '</div>' +
          '<div class="fc-k">' + esc(it.k) + '</div>' +
          (L.flipped ? '<div class="fc-sub"><div class="fc-hun">' + esc(hunLine(it)) + '</div><div style="font-weight:700;color:var(--text-main);margin-top:4px">' + esc(it.m) + '</div>' + (it.ex && it.ex.length ? '<div style="margin-top:4px">' + esc(it.ex[0]) + '</div>' : '') + '<div style="margin-top:4px">' + esc(it.lvl + ' · ' + it.gr + (it.tags ? ' · ' + it.tags[0] : '')) + '</div></div>' : '<div class="fc-sub">카드를 눌러 뜻 보기 👆</div>') +
          '</button>';
        if (L.flipped) h += '<div class="fc-btns"><button type="button" class="btn warm" data-act="fc-hard">다시 볼래요</button><button type="button" class="btn primary" data-act="fc-good">알아요</button></div>';
        else h += '<div class="fc-btns"><button type="button" class="btn" data-act="fc-flip">뜻 보기</button><button type="button" class="btn soft" data-act="open" data-h="' + esc(it.h) + '">상세 보기</button></div>';
        h += '<div class="srs-meta">이번 카드 ' + (L.total + 1) + '번째 · 남은 카드 ' + Math.max(0, L.queue.length - 1) + '장 · 이번 세션 맞힘 ' + L.right + '/' + L.total + '</div>';
      }
      h += '<div class="small muted" style="margin-top:10px;text-align:center">‘알아요’를 누르면 간격이 10분 → 1일 → 3일 → 7일 → 14일 → 30일 → 60일로 늘어납니다. ‘다시 볼래요’는 10분 뒤 다시 나옵니다.</div>';
    } else if (state.ltab === 'cal') {
      var nowD = todayDate(); var y = nowD.getFullYear(), m = nowD.getMonth();
      var set = {}; visits.forEach(function (d) { set[d] = 1; });
      var first = new Date(y, m, 1); var startDow = first.getDay(); var days = new Date(y, m + 1, 0).getDate();
      var monthCount = 0;
      h += '<div class="tool-card"><div class="cal-head"><b>' + y + '년 ' + (m + 1) + '월</b><span class="small muted">오늘 ' + todayStr() + '</span></div><div class="cal">';
      ['일', '월', '화', '수', '목', '금', '토'].forEach(function (d) { h += '<div class="cal-h">' + d + '</div>'; });
      for (var i = 0; i < startDow; i++) h += '<div class="cal-d empty"></div>';
      for (var d2 = 1; d2 <= days; d2++) {
        var ds = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d2).padStart(2, '0');
        var on = !!set[ds]; if (on) monthCount++;
        h += '<div class="cal-d' + (on ? ' on' : '') + (ds === todayStr() ? ' today' : '') + '" title="' + ds + (on ? ' 방문' : '') + '">' + d2 + '</div>';
      }
      h += '</div><div class="cal-stat"><div class="stat-card"><b>' + monthCount + '</b><span>이번 달 방문</span></div><div class="stat-card"><b>' + streakDays() + '</b><span>연속 출석</span></div><div class="stat-card"><b>' + visits.length + '</b><span>전체 방문</span></div></div></div>';
      h += '<div class="small muted" style="text-align:center">매일 오늘의 고사성어를 보면 출석이 기록됩니다. (이 브라우저에만 저장)</div>';
    } else if (state.ltab === 'sit') {
      h += '<div class="sit-list">' + SITS.map(function (s) { return '<button type="button" class="stab' + (state.sit === s.k ? ' on' : '') + '" data-act="sit-pick" data-k="' + esc(s.k) + '">' + esc(s.t) + '</button>'; }).join('') + '</div>';
      var sit = SITS.filter(function (s) { return s.k === state.sit; })[0] || SITS[0];
      var items = idioms.filter(function (x) { return (x.tags || []).some(function (t) { return sit.tags.indexOf(t) >= 0; }); });
      items.sort(function (a, b) { return scoreIdiom(b) - scoreIdiom(a) || (a.k < b.k ? -1 : 1); });
      items = items.slice(0, 30);
      h += '<div class="small muted" style="margin-bottom:6px">‘' + esc(sit.t) + '’ 상황에 쓰기 좋은 성어 ' + items.length + '선 (출전·팁·빈출 정보가 있는 성어 우선)</div>';
      items.forEach(function (it) {
        var us = sitUse(it, sit);
        h += '<div class="sit-item"><button type="button" class="si-main" data-act="open" data-h="' + esc(it.h) + '"><span class="sit-h">' + esc(it.h) + '</span><span class="sit-k">' + esc(it.k) + '</span><div class="sit-m">' + esc(it.m) + '</div><div class="sit-use">✍️ ' + esc(us) + '</div></button><button type="button" class="btn sm" data-act="copy-use" data-h="' + esc(it.h) + '" data-sit="' + esc(sit.k) + '">복사</button></div>';
      });
      if (!items.length) h += '<div class="empty">이 상황에 맞는 성어가 아직 없습니다.</div>';
    } else {
      var tips = idioms.filter(function (x) { return x.tip; });
      h += '<div class="small muted" style="margin-bottom:6px">오해하기 쉽거나 헷갈리기 쉬운 성어 ' + tips.length + '선입니다. 카드를 누르면 상세로 갑니다.</div>';
      tips.sort(function (a, b) { return scoreIdiom(b) - scoreIdiom(a) || (a.k < b.k ? -1 : 1); });
      tips.forEach(function (it) {
        h += '<div class="sit-item"><button type="button" class="si-main" data-act="open" data-h="' + esc(it.h) + '"><span class="sit-h">' + esc(it.h) + '</span><span class="sit-k">' + esc(it.k) + '</span><div class="sit-m">' + esc(it.m) + '</div><div class="sit-use">⚠️ ' + esc(it.tip) + '</div></button></div>';
      });
    }
    box.innerHTML = h;
  }
  function sitUse(it, sit) {
    var tpl = DB.uses[sit.tags[0]]; var sentence = '';
    if (tpl) {
      var tmp = { k: it.k, h: it.h };
      sentence = useSentence(it.tags[0] === sit.tags[0] ? it : Object.assign({}, it, { tags: [sit.tags[0]] }));
    }
    return sentence ? sentence.replace(/처럼 씁니다\.?|쓴다\.?\)?/g, '쓰기 좋습니다.').slice(0, 120) : '';
  }

  /* ── 도구 탭 ─────────────────────────────────────────── */
  function renderTools() {
    var box = $('#toolsBody'); if (!box) return;
    var scopes = { fav: '내 성어장 (' + favs.size + '선)', filtered: '현재 검색·필터 결과 (' + filterList().length + '선)', today: '오늘의 고사성어 (1선)', top: '초급 50선 (쉬운 한자부터)' };
    var h = '';
    h += '<div class="tool-card" id="toolPrint"><h3>🖨️ 인쇄용 단어장 (A4 PDF)</h3><p>고른 범위를 A4 단어장으로 인쇄하거나 ‘PDF로 저장’하세요. 한자(해서체) · 독음 · 뜻 · 급수가 한 줄씩 들어갑니다.</p>' +
      '<div class="tool-row"><button type="button" class="btn" id="printScopeBtn">범위: ' + esc(scopes[state.printScope] || scopes.fav) + ' ▾</button><button type="button" class="btn primary" data-act="do-print">인쇄 / PDF 저장</button></div></div>';
    h += '<div class="tool-card"><h3>💾 JSON 백업·복원</h3><p>내 성어장·오답노트·복습 기록·출석·설정을 파일 하나로 내보내고 다른 기기에서 복원합니다.</p><div class="tool-row"><button type="button" class="btn soft" data-act="backup-out">내보내기 (.json)</button><button type="button" class="btn" data-act="backup-in">복원하기</button><input type="file" id="backupFile" accept="application/json,.json" hidden></div></div>';
    h += '<div class="tool-card"><h3>⚙️ 보기 설정</h3>' +
      '<div class="set-row"><span>글자 크기</span><span class="seg" id="fsSeg"><button type="button" data-act="fs-set" data-v="0" class="' + (settings.fs === 0 ? 'on' : '') + '">가</button><button type="button" data-act="fs-set" data-v="1" class="' + (settings.fs === 1 ? 'on' : '') + '">가+</button><button type="button" data-act="fs-set" data-v="2" class="' + (settings.fs === 2 ? 'on' : '') + '">가++</button></span></div>' +
      '<div class="set-row"><span>다크 모드</span><span class="seg"><button type="button" data-act="theme-set" data-v="light" class="' + (!isDark() ? 'on' : '') + '">라이트</button><button type="button" data-act="theme-set" data-v="dark" class="' + (isDark() ? 'on' : '') + '">다크</button></span></div>' +
      '<div class="set-row"><span>중국어 간체·병음 표시</span><span class="seg"><button type="button" data-act="simp-set" data-v="0" class="' + (!settings.simp ? 'on' : '') + '">정체(한국 표준)</button><button type="button" data-act="simp-set" data-v="1" class="' + (settings.simp ? 'on' : '') + '">간체·병음</button></span></div>' +
      '</div>';
    h += '<div class="tool-card"><h3>📚 데이터 출처·라이선스</h3><div class="src-note">' +
      '· 성어 뜻·유래: 한국어 위키낱말사전(CC BY-SA 4.0) · 리브레 위키 사자성어/목록(CC BY-SA 3.0) · oldfour 사자서재(CC BY-SA 4.0) · LiF-Lee/idioms(MIT)<br>' +
      '· 중국어 간체·병음·원전 인용: chinese-xinhua 新华字典 成语(MIT) · OpenCC · pypinyin<br>' +
      '· 한자 훈음·부수·획수·급수: 한국어문회 배정 한자 급수표(rycont/hanja-grade-dataset) · 한국어 위키낱말사전 한자 풀이 · Unihan<br>' +
      '· 글씨체: TW-Kai 全字庫正楷體(대만 數位發展部 CNS11643 全字庫, SIL OFL 1.1) — <a href="/idiom/fonts/TW-Kai-License.txt">라이선스 전문</a><br>' +
      '· 이 페이지의 가공 데이터는 원 출처 라이선스(CC BY-SA 4.0 등)를 따릅니다. 시험·문서 빈출 태그, 속담 매칭, 주의 팁은 편집자가 정리한 참고 정보입니다.</div></div>';
    h += '<div class="tool-card"><h3>ℹ️ 정보</h3><p class="small" style="margin:0">고사성어 도감 v' + APP_VER + ' · 수록 ' + idioms.length.toLocaleString() + '선 · 한자 ' + Object.keys(chars).length.toLocaleString() + '자<br>모든 기록은 이 브라우저(localStorage)에만 저장되고, 오프라인에서도 열립니다.</p></div>';
    box.innerHTML = h;
    var pb = $('#printScopeBtn'); if (pb) pb.addEventListener('click', openPrintSheet);
    var bf = $('#backupFile'); if (bf) bf.addEventListener('change', onBackupFile);
  }
  function openPrintSheet() {
    var scopes = { fav: '내 성어장 (' + favs.size + '선)', filtered: '현재 검색·필터 결과 (' + filterList().length + '선)', today: '오늘의 고사성어 (1선)', top: '초급 50선 (쉬운 한자부터)' };
    openSheet('인쇄할 범위', [{ options: Object.keys(scopes).map(function (k) { return { v: k, l: scopes[k], on: state.printScope === k }; }) }]);
  }
  function doPrint() {
    var list;
    if (state.printScope === 'fav') list = idsByHanja(Array.from(favs));
    else if (state.printScope === 'filtered') list = filterList();
    else if (state.printScope === 'today') list = [todayIdiom()];
    else { var grOrder = { '8급': 0, '7급Ⅱ': 1, '7급': 2, '6급Ⅱ': 3, '6급': 4, '5급Ⅱ': 5, '5급': 6 }; list = idioms.filter(function (x) { return grOrder[x.gr] != null; }).sort(function (a, b) { return grOrder[a.gr] - grOrder[b.gr] || (a.k < b.k ? -1 : 1); }).slice(0, 50); }
    if (!list.length) { toast('인쇄할 성어가 없습니다. 범위를 바꾸거나 성어장에 담아 보세요.'); return; }
    var pa = $('#printArea');
    pa.innerHTML = '<h1>고사성어 단어장</h1><div class="pr-meta">' + todayStr() + ' · ' + list.length + '선 · singo.kr/idiom</div>' +
      list.map(function (it) { return '<div class="pr-item"><span class="pr-h">' + esc(it.h) + '</span><span class="pr-k">' + esc(it.k) + '</span><span class="pr-m">' + esc(it.m) + '</span><span class="pr-g">' + esc(it.gr) + '</span></div>'; }).join('');
    window.print();
  }
  function backupOut() {
    var data = { app: 'singo.kr/idiom', version: 1, exportedAt: new Date().toISOString(), favs: Array.from(favs), wrong: wrong, srs: srs, visits: visits, settings: settings };
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '고사성어-백업-' + todayStr() + '.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('백업 파일을 내보냈습니다.');
  }
  function onBackupFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || d.app !== 'singo.kr/idiom') throw new Error('이 앱의 백업 파일이 아닙니다.');
        if (Array.isArray(d.favs)) favs = new Set(d.favs.filter(function (h) { return byH[h]; }));
        if (d.wrong && typeof d.wrong === 'object') wrong = d.wrong;
        if (d.srs && typeof d.srs === 'object') srs = d.srs;
        if (Array.isArray(d.visits)) visits = d.visits;
        if (d.settings) { settings = Object.assign({ simp: false, py: true, fs: 0 }, d.settings); applyFs(); }
        saveLS(LS.fav, Array.from(favs)); saveLS(LS.wrong, wrong); saveLS(LS.srs, srs); saveLS(LS.visits, visits); saveLS(LS.set, settings);
        renderFavCounts(); renderTools(); renderList(false); renderToday();
        toast('백업을 복원했습니다. 성어장 ' + favs.size + '선 · 오답 ' + Object.keys(wrong).length + '선');
      } catch (err) { toast('복원하지 못했습니다: ' + (err.message || '형식 오류')); }
      e.target.value = '';
    };
    r.readAsText(f);
  }

  /* ── 탭 전환 ─────────────────────────────────────────── */
  function switchTab(tab) {
    state.tab = tab;
    $$('.tb').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); });
    ['home', 'fav', 'quiz', 'learn', 'tools'].forEach(function (t) { var el = $('#view' + t.charAt(0).toUpperCase() + t.slice(1)); if (el) el.hidden = (t !== tab); });
    var main = $('#idmMain'); if (main) main.scrollTop = 0;
    if (tab === 'home') renderList(false);
    else if (tab === 'fav') renderFav();
    else if (tab === 'quiz') { quizInit(); renderQuiz(); }
    else if (tab === 'learn') { renderLearn(); }
    else if (tab === 'tools') renderTools();
  }

  /* ── 이벤트 ─────────────────────────────────────────────── */
  function bind() {
    // 오늘의 성어
    $('#tcPrev').addEventListener('click', function () { state.dayOff--; renderToday(); });
    $('#tcNext').addEventListener('click', function () { state.dayOff++; renderToday(); });
    $('#tcDetail').addEventListener('click', function () { if (todayCardId) openDetail(todayCardId); });
    $('#tcFav').addEventListener('click', function () { if (todayCardId) toggleFav(todayCardId); });
    $$('.tg[data-tg]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-tg'); todayHide[k] = !todayHide[k]; renderToday(); }); });

    // 검색
    var q = $('#q'), tm = 0;
    q.addEventListener('input', function () { $('#qClear').hidden = !q.value; clearTimeout(tm); tm = setTimeout(function () { state.q = q.value; renderList(true); }, 140); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); state.q = q.value; renderList(true); q.blur(); } });
    $('#qClear').addEventListener('click', function () { q.value = ''; state.q = ''; $('#qClear').hidden = true; renderList(true); q.focus(); });
    $('#fTag').addEventListener('click', openTagSheet);
    $('#fLvl').addEventListener('click', openLvlSheet);
    $('#fMore').addEventListener('click', openMoreSheet);
    $('#fSort').addEventListener('click', openSortSheet);
    $('#moreBtn').addEventListener('click', function () { state.shown += 30; renderList(false); });
    // 무한 스크롤 보조
    var main = $('#idmMain');
    main.addEventListener('scroll', function () {
      if (state.tab !== 'home' || $('#moreBtn').hidden) return;
      if (main.scrollTop + main.clientHeight > main.scrollHeight - 320) { state.shown += 30; renderList(false); }
    }, { passive: true });

    // 빠른 이동
    $$('.qk[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-go');
        if (g === 'fav') switchTab('fav');
        else if (g === 'quiz') switchTab('quiz');
        else if (g === 'learn') { state.ltab = 'cards'; switchTab('learn'); }
        else if (g === 'learn-cal') { state.ltab = 'cal'; switchTab('learn'); }
        else if (g === 'learn-sit') { state.ltab = 'sit'; switchTab('learn'); }
        else if (g === 'tools-print') { switchTab('tools'); var el = $('#toolPrint'); if (el) el.scrollIntoView({ block: 'start' }); }
      });
    });
    // 하단 탭
    $$('.tb').forEach(function (b) { b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); }); });
    // 서브 탭
    $('#favTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ftab]'); if (!b) return; state.favTab = b.getAttribute('data-ftab'); renderFav(); });
    $('#quizTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-qtab]'); if (!b) return; state.qtab = b.getAttribute('data-qtab'); renderQuiz(); });
    $('#learnTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ltab]'); if (!b) return; state.ltab = b.getAttribute('data-ltab'); if (state.ltab === 'cards') learnStartCards(false); renderLearn(); });

    // 헤더 도구
    $('#btnFs').addEventListener('click', cycleFs);
    $('#btnTheme').addEventListener('click', toggleTheme);

    // 모달 닫기
    $('#modalClose').addEventListener('click', function () { closeEl(modal1); });
    $('#modal2Close').addEventListener('click', function () { closeEl(modal2); });
    $('#sheetClose').addEventListener('click', function () { closeEl(sheet); });
    mBackdrop.addEventListener('click', function () { closeEl(modal1); });
    sBackdrop.addEventListener('click', function () { closeEl(sheet); });
    $('#pngSeal') && 0;
    document.addEventListener('input', function (e) { if (e.target && e.target.id === 'pngSeal') { PNG.seal = e.target.value; clearTimeout(PNG._tm); PNG._tm = setTimeout(function () { var cv = $('#pngCanvas'); var it = state.m2 && byH[state.m2.h]; if (cv && it) drawPng(cv, it, { vertical: PNG.vertical, seal: PNG.seal }); }, 160); } });

    // 위임 클릭
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!sheet.hidden) { closeEl(sheet); return; }
        if (!modal2.hidden) { closeEl(modal2); return; }
        if (!modal1.hidden) { closeEl(modal1); return; }
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('it')) { e.preventDefault(); openDetail(e.target.getAttribute('data-h')); }
    });
  }

  function onDocClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'open') { e.preventDefault(); openDetail(t.getAttribute('data-h')); return; }
    if (act === 'star') { e.stopPropagation(); toggleFav(t.getAttribute('data-h')); return; }
    if (act === 'sheet-opt') { onSheetOpt(t.getAttribute('data-v')); return; }
    if (act === 'reset-filters') { resetFilters(); return; }

    // 상세
    if (act === 'dt-fav') { toggleFav(t.getAttribute('data-h')); return; }
    if (act === 'dt-write') { var hw = t.getAttribute('data-h'); if (!modal2.hidden && state.m2 && state.m2.type === 'write') { closeEl(modal2); } openWrite(hw); return; }
    if (act === 'dt-png') { var hp = t.getAttribute('data-h'); PNG.seal = PNG.seal || ''; if (!modal2.hidden && state.m2 && state.m2.type === 'png') { closeEl(modal2); } state.m2 = null; openModal2({ type: 'png', h: hp }); return; }
    if (act === 'dt-simp') { settings.simp = !settings.simp; saveLS(LS.set, settings); renderDetail(); renderTools(); return; }
    if (act === 'dt-speak') { speakZh(byH[t.getAttribute('data-h')]); return; }
    if (act === 'dt-copy') {
      var itc = byH[t.getAttribute('data-h')];
      var txt = itc.h + ' (' + itc.k + ')\n' + hunLine(itc) + '\n겉뜻: ' + litText(itc) + '\n속뜻: ' + itc.m + (itc.src ? '\n출전: ' + itc.src : '') + (itc.tip ? '\n주의: ' + itc.tip : '') + '\n— singo.kr/idiom';
      copyText(txt).then(function (ok) { toast(ok ? '복사했습니다.' : '복사가 막혀 있습니다. 길게 눌러 선택해 복사하세요.'); });
      return;
    }
    if (act === 'dt-open') { openDetail(t.getAttribute('data-h')); return; }
    if (act === 'dt-open2') { closeEl(modal2); openDetail(t.getAttribute('data-h')); return; }
    if (act === 'dt-compare') { openCompare(t.getAttribute('data-h'), t.getAttribute('data-o')); return; }

    // 따라쓰기
    if (act === 'hw-tool') { HW.tool = t.getAttribute('data-t'); $$('#modal2Body .hw-tool').forEach(function (b) { var on = b.getAttribute('data-t') === HW.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); return; }
    if (act === 'hw-color') { HW.color = t.getAttribute('data-c'); $$('#modal2Body .hw-dot').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === HW.color); }); return; }
    if (act === 'hw-guide') { HW.guide = !HW.guide; t.textContent = HW.guide ? '가이드 끄기' : '가이드 켜기'; hwRedraw(); return; }
    if (act === 'hw-undo') { HW.strokes.pop(); hwRedraw(); return; }
    if (act === 'hw-clear') { HW.strokes = []; HW.cur = null; hwRedraw(); return; }

    // 족자 PNG
    if (act === 'png-dir') { PNG.vertical = t.getAttribute('data-v') === 'v'; var inp = $('#pngSeal'); if (inp) PNG.seal = inp.value; var itd = byH[state.m2.h]; $('#modal2Body').innerHTML = pngHTML(itd); var cv = $('#pngCanvas'); if (cv) drawPng(cv, itd, { vertical: PNG.vertical, seal: PNG.seal }); return; }
    if (act === 'png-save') {
      var itp = byH[t.getAttribute('data-h')]; var cvp = $('#pngCanvas'); if (!cvp) return;
      var inp2 = $('#pngSeal'); if (inp2) PNG.seal = inp2.value;
      drawPng(cvp, itp, { vertical: PNG.vertical, seal: PNG.seal }).then(function () {
        try { var a = document.createElement('a'); a.href = cvp.toDataURL('image/png'); a.download = '고사성어-' + itp.k + '-' + todayStr() + '.png'; document.body.appendChild(a); a.click(); a.remove(); toast('족자 PNG를 저장했습니다.'); } catch (err) { toast('저장에 실패했습니다. 이미지를 길게 눌러 저장해 보세요.'); }
      });
      return;
    }
    if (act === 'png-copy') {
      var itc2 = byH[t.getAttribute('data-h')]; var cvc = $('#pngCanvas'); if (!cvc) return;
      if (!navigator.clipboard || !window.ClipboardItem) { toast('이 브라우저는 이미지 복사를 지원하지 않아 저장으로 대신합니다.'); return; }
      drawPng(cvc, itc2, { vertical: PNG.vertical, seal: PNG.seal }).then(function () {
        cvc.toBlob(function (blob) {
          if (!blob) { toast('이미지를 만들지 못했습니다.'); return; }
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () { toast('족자 이미지를 복사했습니다.'); }).catch(function () { toast('이 브라우저에서는 이미지 복사가 막혀 있습니다. PNG 저장을 이용해 주세요.'); });
        }, 'image/png');
      });
      return;
    }

    // 퀴즈
    if (act === 'mc-ans') {
      var mc = state.quiz.mc; if (mc.cur.chosen != null) return; var id2 = Number(t.getAttribute('data-id')); mc.cur.chosen = id2; mc.done++; if (id2 === mc.cur.id) mc.right++; else recordWrong(byId[mc.cur.id].h); renderQuiz(); return;
    }
    if (act === 'mc-next') { newMc(); renderQuiz(); return; }
    if (act === 'blank-ans') {
      var bl = state.quiz.blank; if (bl.cur.chosen != null) return; var c2 = t.getAttribute('data-c'); bl.cur.chosen = c2; bl.done++; var itb = byId[bl.cur.id]; if (c2 === itb.h[bl.cur.bi]) bl.right++; else recordWrong(itb.h); renderQuiz(); return;
    }
    if (act === 'blank-next') { newBlank(); renderQuiz(); return; }
    if (act === 'chain-ans') {
      var chn = state.quiz.chain; var curc = byId[chn.path[chn.path.length - 1]]; var pick = byId[Number(t.getAttribute('data-id'))];
      var last = curc.k.charAt(curc.k.length - 1);
      if (pick.k.charAt(0) === last) { chn.path.push(pick.id); chn.msg = '좋아요! ‘' + pick.k + '’로 이어졌습니다.'; chn.msgOk = true; chainNextOptions(); }
      else { chn.msg = '‘' + pick.k + '’은 ‘' + last + '’로 시작하지 않아요.'; chn.msgOk = false; recordWrong(pick.h); }
      renderQuiz(); return;
    }
    if (act === 'chain-new') { newChain(); renderQuiz(); return; }
    if (act === 'pc-tile') { var pc = state.quiz.pieces; var pi = Number(t.getAttribute('data-i')); if (pc.placed.indexOf(pi) >= 0 || pc.placed.length >= 4) return; pc.placed.push(pi); piecesCheck(); renderQuiz(); return; }
    if (act === 'pc-slot') { var pc2 = state.quiz.pieces; var si = Number(t.getAttribute('data-i')); if (pc2.placed[si] == null) return; pc2.placed.splice(si, 1); pc2.msg = ''; renderQuiz(); return; }
    if (act === 'pieces-reset') { var pc3 = state.quiz.pieces; pc3.placed = []; pc3.msg = ''; renderQuiz(); return; }
    if (act === 'pieces-next') { newPieces(); renderQuiz(); return; }

    // 플래시카드
    if (act === 'fc-flip') { state.learn.flipped = !state.learn.flipped; renderLearn(); return; }
    if (act === 'fc-good' || act === 'fc-hard') {
      var L = state.learn; if (!L.cur) return; var hq = L.cur;
      if (act === 'fc-good') { var b = srs[hq] ? srs[hq].box : -1; var nb = Math.min(6, b + 1); srs[hq] = { box: nb, due: Date.now() + SRS_STEPS[nb], seen: (srs[hq] ? srs[hq].seen || 0 : 0) + 1 }; L.right++; }
      else { srs[hq] = { box: 0, due: Date.now() + SRS_STEPS[0], seen: (srs[hq] ? srs[hq].seen || 0 : 0) + 1 }; }
      saveLS(LS.srs, srs); L.total++;
      L.queue = L.queue.filter(function (x) { return x !== hq; });
      if (act === 'fc-hard') L.queue.push(hq);
      if (!L.queue.length) { L.queue = srsQueue(); }
      L.cur = L.queue[0] || null; L.flipped = false;
      var cur = Number(loadLS(LS.cursor, 0)) || 0; saveLS(LS.cursor, cur + 10);
      renderFavCounts(); renderLearn(); return;
    }
    if (act === 'fc-start') { learnStartCards(true); renderLearn(); return; }
    if (act === 'learn-go-cards') { state.ltab = 'cards'; learnStartCards(true); renderLearn(); return; }
    if (act === 'sit-pick') { state.sit = t.getAttribute('data-k'); renderLearn(); return; }
    if (act === 'copy-use') {
      var it3 = byH[t.getAttribute('data-h')]; var sit = SITS.filter(function (s) { return s.k === t.getAttribute('data-sit'); })[0] || SITS[0];
      var us = sitUse(it3, sit);
      copyText(us).then(function (ok) { toast(ok ? '활용 문장을 복사했습니다.' : '복사가 막혀 있습니다.'); });
      return;
    }
    if (act === 'wrong-clear') { wrong = {}; saveLS(LS.wrong, wrong); renderFav(); return; }

    // 도구
    if (act === 'do-print') { doPrint(); return; }
    if (act === 'backup-out') { backupOut(); return; }
    if (act === 'backup-in') { var bf = $('#backupFile'); if (bf) bf.click(); return; }
    if (act === 'fs-set') { settings.fs = Number(t.getAttribute('data-v')); applyFs(); renderTools(); return; }
    if (act === 'theme-set') {
      var d = t.getAttribute('data-v') === 'dark';
      document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
      try { localStorage.setItem(LS.theme, d ? 'dark' : 'light'); } catch (e) { }
      applyTheme(); renderTools(); return;
    }
    if (act === 'simp-set') { settings.simp = t.getAttribute('data-v') === '1'; saveLS(LS.set, settings); renderTools(); if (state.detail) renderDetail(); return; }
  }
  function piecesCheck() {
    var pc = state.quiz.pieces; if (pc.placed.length < 4) return;
    var it = byId[pc.cur]; var guess = pc.placed.map(function (i) { return it.h[i]; }).join('');
    pc.done++;
    if (guess === it.h) { pc.right++; pc.msg = '⭕ 정답! ' + it.h + ' (' + it.k + ')'; pc.msgOk = true; }
    else { pc.msg = '❌ 순서가 달라요. 정답은 ' + it.h + ' (' + it.k + ')'; pc.msgOk = false; recordWrong(it.h); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
