/* singo.kr /car/ — 자동차 도감 v1.0.0 (오프라인 단독 HTML·APK 공용)
   · 데이터: 자동차 종합 도감 v1.0 (car_encyclopedia.json) — 8시대·연표 89·기술 49·SAE 6·제조사 50·명차 60·용어 39·이미지 119
   · 외부 라이브러리·외부 요청 0. 이미지는 ① 웹/APK 상대 경로 ② 오프라인 단독 HTML data URL(window.__CW_IMG__)
   · 화면: 역사(오늘의 자동차 역사·8시대·연표·그룹) / 기술(9축·SAE·흔한 오해) / 제조사(국가·그룹) / 명차(시대·국가·분류) / 용어·출처
   · 공통: 통합 검색(초성), 커스텀 선택 시트(55vh), 상세 모달·라이트박스, 즐겨찾기(localStorage), 가/가+/가++, 다크 모드 */
(function () {
  'use strict';

  var DATA_EL = document.getElementById('cwData');
  if (!DATA_EL) return;
  var D = JSON.parse(DATA_EL.textContent);
  var IMG = window.__CW_IMG__ || null;
  var ON_SINGO = !!window.__CW_ON_SINGO__;
  var VER = window.__CW_VER__ || '1.0.0';
  var LS = 'carwiki.v1';

  function $(id) { return document.getElementById(id); }
  function qAll(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function ext(url, labelHtml) {
    var u = String(url || '').trim();
    if (!/^https?:\/\//i.test(u)) return '';
    return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + labelHtml + '</a>';
  }
  function imgSrc(f) { return (IMG && IMG[f]) ? IMG[f] : f; }

  /* ── 인덱스 ─────────────────────────────────────────── */
  var ERA_LIST = D.eras, ERAS = {};
  ERA_LIST.forEach(function (e) { ERAS[e.id] = e; });
  var CAT_LIST = D.technologies.categories, CATS = {};
  CAT_LIST.forEach(function (c) { CATS[c.id] = c; });
  var MAKER_LIST = D.makers, MAKERS = {};
  MAKER_LIST.forEach(function (m) { MAKERS[m.id] = m; });
  var CAR_LIST = D.cars, CARS = {};
  CAR_LIST.forEach(function (c) { CARS[c.id] = c; });
  var TECHS = D.technologies.milestones, TECH_BY_ID = {};
  TECHS.forEach(function (m) { TECH_BY_ID[m.id] = m; });
  var CARS_BY_MAKER = {};
  CAR_LIST.forEach(function (c) { if (c.maker_id) { (CARS_BY_MAKER[c.maker_id] = CARS_BY_MAKER[c.maker_id] || []).push(c); } });

  var FLAG = { DE: '🇩🇪', US: '🇺🇸', GB: '🇬🇧', JP: '🇯🇵', KR: '🇰🇷', IT: '🇮🇹', CN: '🇨🇳', FR: '🇫🇷', SE: '🇸🇪' };
  function flag(code) { return FLAG[String(code || '').toUpperCase()] || '🏳️'; }

  function eraForYear(y) {
    for (var i = 0; i < ERA_LIST.length; i++) { var e = ERA_LIST[i]; if (y >= e.start && y <= e.end) return e; }
    return ERA_LIST[0];
  }
  function eraName(id) { return ERAS[id] ? ERAS[id].name_ko : ''; }
  function catName(id) { return CATS[id] ? CATS[id].name_ko : id; }
  function yearRange(c) {
    if (c.year_end == null) return c.year + '~';
    if (c.year_end === c.year) return String(c.year);
    return c.year + '–' + c.year_end;
  }
  function initialsOf(m) {
    var s = String(m.name_en || '').replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (s.length >= 2) return (s[0].charAt(0) + s[1].charAt(0)).toUpperCase();
    if (s.length === 1) return s[0].slice(0, 2).toUpperCase();
    return String(m.name_ko || '?').slice(0, 1);
  }

  var CAR_CLASSES = ['스포츠·슈퍼카', 'SUV·4WD·MPV', '전기·친환경', '럭셔리·플래그십', '소형·해치백·대중차', '세단·기타'];
  function carClass(c) {
    var t = c.category || '';
    if (/하이퍼카|스포츠|쿠페|로드스터|레이스카|V12|걸윙/.test(t)) return '스포츠·슈퍼카';
    if (/SUV|CUV|4WD|MPV|지프|사륜구동/.test(t)) return 'SUV·4WD·MPV';
    if (/EV|전기|수소|하이브리드|BEV|SDV|무인차/.test(t)) return '전기·친환경';
    if (/럭셔리|플래그십|대형/.test(t)) return '럭셔리·플래그십';
    if (/해치백|경형|소형|초소형|시티|대중|국민|미크로카/.test(t)) return '소형·해치백·대중차';
    return '세단·기타';
  }
  function primaryCountry(c) { return String(c || '').split('/')[0].trim(); }

  function groupFamily(g) {
    var s = String(g || '');
    if (s.indexOf('스텔란티스') === 0) return '스텔란티스';
    if (s.indexOf('폭스바겐') === 0) return '폭스바겐 그룹';
    if (s.indexOf('지리') === 0) return '지리 홀딩 그룹';
    if (s.indexOf('현대자동차') === 0) return '현대자동차그룹';
    if (s.indexOf('BMW') === 0) return 'BMW 그룹';
    if (s.indexOf('르노') === 0) return '르노·닛산·미쓰비시';
    if (s.indexOf('타타') === 0) return '타타 모터스 (JLR)';
    if (s.indexOf('제너럴 모터스') === 0) return '제너럴 모터스 (GM)';
    if (s.indexOf('토요타') === 0) return '토요타 그룹';
    if (s.indexOf('메르세데스') === 0) return '메르세데스-벤츠 그룹';
    if (s.indexOf('포드') === 0) return '포드 모터 컴퍼니';
    if (s.indexOf('BYD') === 0) return 'BYD 그룹';
    if (s.indexOf('KG') === 0) return 'KG그룹';
    if (s.indexOf('부가티') === 0) return '부가티 리막';
    if (s.indexOf('샤오미') === 0) return '샤오미';
    if (s.indexOf('독립') === 0) return '독립';
    return '기타';
  }

  /* ── 상태 ─────────────────────────────────────────────── */
  var S = {
    tab: 'hist', histMode: 'global',
    techSub: 'cat', techCat: 'all',
    makerCountry: 'all', makerGroup: 'all',
    carEra: 'all', carCountry: 'all', carCat: 'all',
    creditKind: 'all', refSub: 'gloss',
    query: '', fs: 0, dark: false, favs: [], todayOff: 0
  };

  function loadSettings() {
    try {
      var o = JSON.parse(localStorage.getItem(LS) || '{}');
      if (o.fs === 1 || o.fs === 2) S.fs = o.fs;
      if (o.dark === true) S.dark = true;
      if (Object.prototype.toString.call(o.favs) === '[object Array]') {
        S.favs = o.favs.filter(function (x) { return typeof x === 'string'; });
      }
    } catch (e) { }
    if (ON_SINGO) {
      try {
        var t = localStorage.getItem('singo.theme.v1');
        if (t === 'dark') S.dark = true; else if (t === 'light') S.dark = false;
      } catch (e) { }
    }
  }
  function saveSettings() {
    try { localStorage.setItem(LS, JSON.stringify({ fs: S.fs, dark: S.dark, favs: S.favs })); } catch (e) { }
  }
  function applyFs() {
    var h = document.documentElement;
    h.classList.remove('cw-fs-1', 'cw-fs-2');
    if (S.fs === 1) h.classList.add('cw-fs-1');
    if (S.fs === 2) h.classList.add('cw-fs-2');
    var b = $('cwFsBtn');
    if (b) { b.textContent = S.fs === 0 ? '가' : (S.fs === 1 ? '가+' : '가++'); b.setAttribute('aria-label', '글자 크기: ' + (S.fs === 0 ? '기본' : (S.fs === 1 ? '크게' : '아주 크게'))); }
    syncSettingsUI();
  }
  function applyTheme() {
    var h = document.documentElement;
    if (S.dark) h.setAttribute('data-theme', 'dark'); else h.removeAttribute('data-theme');
    var b = $('cwThemeBtn');
    if (b) { b.textContent = S.dark ? '☀️' : '🌙'; b.setAttribute('aria-pressed', S.dark ? 'true' : 'false'); b.setAttribute('aria-label', S.dark ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기'); }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', S.dark ? '#0E2A21' : '#1B4D3E');
    if (ON_SINGO) { try { localStorage.setItem('singo.theme.v1', S.dark ? 'dark' : 'light'); } catch (e) { } }
    if (window.CarNative && window.CarNative.setThemeChrome) { try { window.CarNative.setThemeChrome(!!S.dark); } catch (e) { } }
    syncSettingsUI();
  }
  function setFs(v) { S.fs = (v === 1 || v === 2) ? v : 0; saveSettings(); applyFs(); }
  function setDark(on) { S.dark = !!on; saveSettings(); applyTheme(); }
  function syncSettingsUI() {
    qAll('[data-act="fs-set"]').forEach(function (b) { b.classList.toggle('on', parseInt(b.getAttribute('data-v'), 10) === S.fs); });
    qAll('[data-act="theme-set"]').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-v') === '1') === !!S.dark); });
    var f = $('cwFavBtn'); if (f) f.classList.toggle('on', S.favs.length > 0);
  }

  /* ── 즐겨찾기 ─────────────────────────────────────────── */
  function isFav(k) { return S.favs.indexOf(k) >= 0; }
  function starHTML(key) {
    var on = isFav(key);
    return '<button type="button" class="cw-star" data-act="fav" data-key="' + esc(key) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="즐겨찾기">' + (on ? '★' : '☆') + '</button>';
  }
  function toggleFav(k) {
    var i = S.favs.indexOf(k);
    if (i >= 0) S.favs.splice(i, 1); else S.favs.push(k);
    saveSettings(); syncFavUI();
    toast(i >= 0 ? '즐겨찾기에서 뺐어요' : '★ 즐겨찾기에 담았어요');
    if (!$('cwModal').hidden && S.modalKind === 'favs') $('cwModalBody').innerHTML = favListHTML();
    renderFavTab();
  }
  function syncFavUI() {
    var cnt = $('cwFavCnt'); if (cnt) cnt.textContent = S.favs.length ? String(S.favs.length) : '';
    var c2 = $('cwFavCnt2'); if (c2) c2.textContent = String(S.favs.length);
    qAll('[data-act="fav"]').forEach(function (el) {
      var k = el.getAttribute('data-key'); var on = isFav(k);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (el.classList.contains('cw-star')) el.textContent = on ? '★' : '☆';
      else if (el.classList.contains('cw-btn')) { el.textContent = on ? '★ 즐겨찾기됨' : '☆ 즐겨찾기'; el.classList.toggle('on', on); }
    });
    var f = $('cwFavBtn'); if (f) f.classList.toggle('on', S.favs.length > 0);
  }
  function favRow(k) {
    var i = k.indexOf(':'); if (i < 0) return '';
    var t = k.slice(0, i), id = k.slice(i + 1);
    var title = '', sub = '', act = '', icon = '';
    if (t === 'car') { var c = CARS[id]; if (!c) return ''; title = c.name_ko; sub = '명차 · ' + yearRange(c) + ' · ' + c.country; act = 'open-car'; icon = '🚗'; }
    else if (t === 'maker') { var m = MAKERS[id]; if (!m) return ''; title = m.name_ko; sub = '제조사 · ' + m.country + ' · ' + m.founded + '년'; act = 'open-maker'; icon = '🏭'; }
    else if (t === 'tech') { var ms = TECH_BY_ID[id]; if (!ms) return ''; title = ms.name_ko; sub = '기술 · ' + ms.year + ' · ' + catName(ms.category); act = 'open-tech'; icon = '⚙️'; }
    else if (t === 'gloss') { var g = D.glossary[parseInt(id, 10)]; if (!g) return ''; title = g.term; sub = '용어 · ' + g.term_en; act = 'gloss-jump'; icon = '📖'; }
    else return '';
    return '<div class="cw-favrow"><button type="button" class="cw-favopen" data-act="' + act + '" data-id="' + esc(id) + '"><b>' + icon + ' ' + esc(title) + '</b><small>' + esc(sub) + '</small></button>' + starHTML(k) + '</div>';
  }
  function favListHTML() {
    if (!S.favs.length) return '<div class="cw-fav-empty">아직 즐겨찾기가 없습니다.<br>명차 · 제조사 · 기술 · 용어의 ☆를 눌러 여기에 모아 보세요.</div>';
    return '<div class="cw-crlist">' + S.favs.map(favRow).join('') + '</div>';
  }
  function renderFavTab() {
    var el = $('cwRefFav'); if (el) el.innerHTML = favListHTML();
    var c2 = $('cwFavCnt2'); if (c2) c2.textContent = String(S.favs.length);
  }
  function openFavs() {
    openModal('★ 즐겨찾기 ' + (S.favs.length ? S.favs.length + '개' : ''), favListHTML(), 'favs');
  }

  function toast(msg) {
    var t = $('cwToast'); if (!t) return;
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.hidden = true; }, 210); }, 1800);
  }
  function flash(el) {
    if (!el) return;
    el.classList.remove('cw-flash');
    void el.offsetWidth;
    el.classList.add('cw-flash');
    setTimeout(function () { el.classList.remove('cw-flash'); }, 1900);
  }

  /* ── 오늘의 자동차 역사 ──────────────────────────────── */
  var TODAY_POOL = [];
  D.timeline.forEach(function (t) { TODAY_POOL.push({ kind: '세계 연표', eraId: t.era_id, year: t.year, title: t.title, text: t.text }); });
  D.korea_timeline.forEach(function (t) { TODAY_POOL.push({ kind: '한국 자동차사', eraId: eraForYear(t.year).id, year: t.year, title: t.title, text: t.text }); });
  D.eras.forEach(function (e) { (e.events || []).forEach(function (ev) { TODAY_POOL.push({ kind: '시대 사건', eraId: e.id, year: ev.year, title: e.name_ko, text: ev.text }); }); });

  function renderToday() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    var dayNum = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    var idx = (dayNum + S.todayOff) % TODAY_POOL.length; if (idx < 0) idx += TODAY_POOL.length;
    var it = TODAY_POOL[idx];
    $('cwToday').innerHTML =
      '<div class="cw-today-top"><span class="cw-today-label">📅 오늘의 자동차 역사</span><span class="cw-today-date">' + m + '월 ' + d + '일</span></div>' +
      '<div class="cw-today-year">' + esc(it.year) + '<span class="cw-today-kind">' + esc(it.kind) + '</span></div>' +
      '<div class="cw-today-title">' + esc(it.title) + '</div>' +
      '<div class="cw-today-text">' + esc(it.text) + '</div>' +
      '<div class="cw-today-actions"><button type="button" class="cw-btn sm" data-act="today-next">↻ 다른 이야기</button>' +
      '<button type="button" class="cw-btn sm primary" data-act="open-era" data-id="' + esc(it.eraId) + '">이 시대 보기 →</button></div>';
  }

  /* ── 역사 ─────────────────────────────────────────────── */
  function eraHTML(e) {
    var evs = (e.events || []).map(function (ev) { return '<div class="cw-era-ev"><b>' + esc(ev.year) + '</b><span>' + esc(ev.text) + '</span></div>'; }).join('');
    var kws = (e.keywords || []).map(function (k) { return '<span class="cw-chip">' + esc(k) + '</span>'; }).join('');
    return '<article class="cw-era" id="era-' + esc(e.id) + '">' +
      '<button type="button" class="cw-era-head" data-act="era-toggle" data-id="' + esc(e.id) + '" aria-expanded="false">' +
      '<span class="cw-era-range">' + esc(e.start) + '–' + esc(e.end) + '</span>' +
      '<span class="cw-era-title"><b>' + esc(e.name_ko) + '</b><em>' + esc(e.name_en) + '</em></span>' +
      '<span class="cw-era-chev" aria-hidden="true">▾</span></button>' +
      '<div class="cw-era-body"><p class="cw-era-sum">' + esc(e.summary) + '</p><div class="cw-chips">' + kws + '</div>' +
      '<div class="cw-era-events">' + evs + '</div>' +
      '<button type="button" class="cw-btn sm cw-era-more" data-act="era-toggle" data-id="' + esc(e.id) + '">사건 ' + (e.events || []).length + '건 펼치기 ▾</button></div></article>';
  }
  function renderEras() { $('cwEras').innerHTML = ERA_LIST.map(eraHTML).join(''); }
  function toggleEra(id) {
    var el = $('era-' + id); if (!el) return;
    var open = el.classList.toggle('open');
    var h = el.querySelector('.cw-era-head'); if (h) h.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function openEra(id) {
    if (!$('cwModal').hidden) closeModal();
    goTab('hist');
    var el = $('era-' + id); if (!el) return;
    el.classList.add('open');
    var h = el.querySelector('.cw-era-head'); if (h) h.setAttribute('aria-expanded', 'true');
    setTimeout(function () { el.scrollIntoView({ block: 'start' }); flash(el); }, 70);
  }
  function renderTimeline() {
    var html = '';
    if (S.histMode === 'global') {
      D.timeline.forEach(function (t, i) {
        html += '<div class="cw-tl-item" id="tl-g-' + i + '"><div class="cw-tl-year">' + esc(t.year) + '</div><div class="cw-tl-rail"><i></i></div>' +
          '<div class="cw-tl-body"><div class="cw-tl-title">' + esc(t.title) + '</div><div class="cw-tl-text">' + esc(t.text) + '</div>' +
          '<div class="cw-tl-meta"><span class="cw-chip">' + esc(eraName(t.era_id)) + '</span></div></div></div>';
      });
      $('cwTlCount').textContent = D.timeline.length + '건';
    } else {
      D.korea_timeline.forEach(function (t, i) {
        var tags = (t.tags || []).map(function (g) { return '<span class="cw-chip warm">' + esc(g) + '</span>'; }).join('');
        html += '<div class="cw-tl-item" id="tl-k-' + i + '"><div class="cw-tl-year">' + esc(t.year) + '</div><div class="cw-tl-rail"><i></i></div>' +
          '<div class="cw-tl-body"><div class="cw-tl-title">' + esc(t.title) + '</div><div class="cw-tl-text">' + esc(t.text) + '</div>' +
          (tags ? '<div class="cw-tl-meta">' + tags + '</div>' : '') + '</div></div>';
      });
      $('cwTlCount').textContent = D.korea_timeline.length + '건';
    }
    $('cwTl').innerHTML = html;
  }
  function renderGroups() {
    $('cwGroups').innerHTML = D.group_genealogy.map(function (g) {
      return '<div class="cw-group"><div class="cw-group-top"><b>' + esc(g.group) + '</b><span class="cw-chip">' + esc(g.hq) + '</span></div>' +
        (g.sales_2025 ? '<div class="cw-group-sales">2025 판매 ' + esc(g.sales_2025) + '</div>' : '') +
        (g.brands && g.brands.length ? '<div class="cw-group-brands">브랜드: ' + esc(g.brands.join(', ')) + '</div>' : '') +
        (g.stakes && g.stakes.length ? '<div class="cw-group-stakes">지분: ' + esc(g.stakes.join(' · ')) + '</div>' : '') +
        (g.note ? '<div class="cw-group-note">' + esc(g.note) + '</div>' : '') + '</div>';
    }).join('');
  }
  function goTimeline(kind, idx) {
    if (!$('cwModal').hidden) closeModal();
    S.histMode = kind === 'korea' ? 'korea' : 'global';
    goTab('hist'); syncSubtabs(); renderTimeline();
    setTimeout(function () {
      var el = $(kind === 'korea' ? 'tl-k-' + idx : 'tl-g-' + idx);
      if (el) { el.scrollIntoView({ block: 'center' }); flash(el); }
    }, 70);
  }

  /* ── 기술 ─────────────────────────────────────────────── */
  function msHTML(m) {
    var img = '';
    if (m.image) {
      img = '<figure class="cw-ms-fig"><img loading="lazy" src="' + esc(imgSrc(m.image.file)) + '" alt="' + esc(m.name_ko) + '" data-act="lightbox" data-kind="tech" data-id="' + esc(m.id) + '">' +
        '<figcaption>사진: ' + esc(m.image.artist || '미상') + ' · ' + esc(m.image.license || '') + ' ' + ext(m.image.source_url, '원본 ↗') + '</figcaption></figure>';
    }
    return '<article class="cw-ms" id="ms-' + esc(m.id) + '" data-cat="' + esc(m.category) + '">' +
      '<div class="cw-ms-top"><span class="cw-ms-year">' + esc(m.year) + '</span>' +
      '<div class="cw-ms-names"><b>' + esc(m.name_ko) + '</b><em>' + esc(m.name_en) + '</em></div>' + starHTML('tech:' + m.id) + '</div>' +
      (m.people ? '<div class="cw-ms-people">' + esc(m.people) + '</div>' : '') +
      '<p class="cw-ms-sig">' + esc(m.significance) + '</p>' + img +
      (m.myth ? '<div class="cw-myth"><b>⚠ 흔한 오해</b><span>' + esc(m.myth) + '</span></div>' : '') + '</article>';
  }
  function renderTechCat() {
    var btn = $('cwTechCatBtn');
    btn.textContent = S.techCat === 'all' ? '기술 축 · 전체 9개' : catName(S.techCat);
    btn.classList.toggle('on', S.techCat !== 'all');
    var info = '';
    if (S.techCat !== 'all' && CATS[S.techCat]) {
      var c = CATS[S.techCat];
      info = '<div class="cw-catinfo"><b>' + esc(c.name_ko) + '</b><em>' + esc(c.name_en) + '</em><p>' + esc(c.summary) + '</p></div>';
    }
    $('cwTechCatInfo').innerHTML = info;
    var html = '', shown = 0;
    CAT_LIST.forEach(function (c) {
      if (S.techCat !== 'all' && c.id !== S.techCat) return;
      var items = TECHS.filter(function (m) { return m.category === c.id; });
      if (!items.length) return;
      if (S.techCat === 'all') html += '<div class="cw-cathead">' + esc(c.name_ko) + ' <small>' + esc(c.name_en) + ' · ' + items.length + '건</small></div>';
      html += '<div class="cw-ms-list">' + items.map(msHTML).join('') + '</div>';
      shown += items.length;
    });
    $('cwTechList').innerHTML = html;
    $('cwTechCount').textContent = shown + '건';
  }
  function renderSae() {
    var levels = D.technologies.autonomy_levels || [];
    var html = '<div class="cw-sae-intro"><b>SAE 자율주행 Level 0~5</b> — 미국 자동차기술자협회(SAE International) J3016이 자율주행을 0단계(비자동화)부터 5단계(완전 자동화)까지 6단계로 나눈 표준입니다. 단계가 올라갈수록 운전자가 맡는 조향·가감속과 주시 의무가 시스템으로 넘어갑니다.</div>';
    html += levels.map(function (a) {
      return '<div class="cw-sae" data-level="' + esc(a.level) + '"><div class="cw-sae-lv">L' + esc(a.level) + '</div><div class="cw-sae-body">' +
        '<div class="cw-sae-name"><b>' + esc(a.name_ko) + '</b><em>' + esc(a.name_en) + '</em></div>' +
        '<p>' + esc(a.description) + '</p>' + (a.example ? '<div class="cw-sae-ex">예: ' + esc(a.example) + '</div>' : '') + '</div></div>';
    }).join('');
    $('cwTechSae').innerHTML = html;
  }
  function renderMyths() {
    $('cwTechMyth').innerHTML = '<div class="cw-catinfo"><b>흔한 오해 ' + TECHS.length + '가지</b><p>각 기술에 따라붙는 대표적인 오해를 모았습니다. 항목을 누르면 해당 기술로 이동합니다.</p></div>' +
      '<div class="cw-ms-list">' + TECHS.map(function (m) {
        return '<div class="cw-myitem"><div class="cw-myitem-top"><span class="cw-ms-year">' + esc(m.year) + '</span><b>' + esc(m.name_ko) + '</b>' +
          '<button type="button" class="cw-linkbtn" style="margin-left:auto;height:26px;font-size:.72em" data-act="open-tech" data-id="' + esc(m.id) + '">기술 보기 →</button></div>' +
          '<p>' + esc(m.myth) + '</p></div>';
      }).join('') + '</div>';
  }
  function openTech(id) {
    var m = TECH_BY_ID[id]; if (!m) return;
    if (!$('cwModal').hidden) closeModal();
    S.techSub = 'cat';
    if (S.techCat !== 'all' && S.techCat !== m.category) S.techCat = 'all';
    goTab('tech'); renderTechCat(); syncSubtabs();
    setTimeout(function () { var el = $('ms-' + id); if (el) { el.scrollIntoView({ block: 'start' }); flash(el); } }, 70);
  }

  /* ── 제조사 ───────────────────────────────────────────── */
  function makerHTML(m) {
    var logo = m.logo_image;
    var plate = logo
      ? '<div class="cw-logo-plate"><img loading="lazy" src="' + esc(imgSrc(logo.file)) + '" alt="' + esc(m.name_ko) + ' 로고">' + (m.logo_kind === 'wordmark' ? '<span class="cw-wm">워드마크</span>' : '') + '</div>'
      : '<div class="cw-logo-plate"><span class="cw-logo-none"><b>' + esc(initialsOf(m)) + '</b><small>로고 미수록</small></span></div>';
    var cred = logo ? '로고: ' + esc(logo.artist || logo.credit || '') + ' · ' + esc(logo.license || '') : '로고 미수록 · 상표는 ' + esc(m.name_ko);
    return '<button type="button" class="cw-maker" data-act="open-maker" data-id="' + esc(m.id) + '">' + plate +
      '<div class="cw-credit-mini">' + cred + '</div>' +
      '<div class="cw-maker-name">' + esc(m.name_ko) + (m.status === 'defunct' ? '<span class="cw-def">단종</span>' : '') + '</div>' +
      '<div class="cw-maker-en">' + esc(m.name_en) + '</div>' +
      '<div class="cw-maker-meta">' + flag(m.country_code) + ' ' + esc(m.country) + ' · ' + esc(m.founded) + '년</div>' +
      '<div class="cw-maker-group">' + esc(m.group) + '</div></button>';
  }
  function makersFiltered() {
    return MAKER_LIST.filter(function (m) {
      if (S.makerCountry !== 'all' && m.country !== S.makerCountry) return false;
      if (S.makerGroup !== 'all' && groupFamily(m.group) !== S.makerGroup) return false;
      return true;
    });
  }
  function renderMakers() {
    var btnC = $('cwMkCountryBtn'), btnG = $('cwMkGroupBtn');
    btnC.textContent = '국가 · ' + (S.makerCountry === 'all' ? '전체' : S.makerCountry);
    btnC.classList.toggle('on', S.makerCountry !== 'all');
    btnG.textContent = '그룹 · ' + (S.makerGroup === 'all' ? '전체' : S.makerGroup);
    btnG.classList.toggle('on', S.makerGroup !== 'all');
    $('cwMkReset').hidden = (S.makerCountry === 'all' && S.makerGroup === 'all');
    var list = makersFiltered();
    $('cwMkCount').textContent = MAKER_LIST.length + '곳 중 ' + list.length + '곳';
    $('cwMkList').innerHTML = list.length ? list.map(makerHTML).join('') : '<div class="cw-fav-empty">조건에 맞는 제조사가 없습니다.</div>';
  }
  function renderOthers() {
    $('cwOtherCount').textContent = D.other_brands.length;
    $('cwOtherList').innerHTML = D.other_brands.map(function (o) {
      return '<div class="cw-ob"><b>' + esc(o.name) + '</b><span>' + esc(o.country) + '</span><p>' + esc(o.note) + '</p></div>';
    }).join('');
  }
  function srcHTML(sources) {
    if (!sources || !sources.length) return '';
    var h = '<div class="cw-src"><b>참고 출처</b><ul>';
    sources.forEach(function (s) { h += '<li>' + ext(s.url, esc(s.title || s.url) + ' ↗') + '</li>'; });
    return h + '</ul></div>';
  }
  function openMaker(id) {
    var m = MAKERS[id]; if (!m) return;
    var logo = m.logo_image;
    var plate = logo
      ? '<div class="cw-logo-plate"><img src="' + esc(imgSrc(logo.file)) + '" alt="' + esc(m.name_ko) + ' 로고">' + (m.logo_kind === 'wordmark' ? '<span class="cw-wm">워드마크</span>' : '') + '</div>'
      : '<div class="cw-logo-plate"><span class="cw-logo-none"><b>' + esc(initialsOf(m)) + '</b><small>로고 미수록</small></span></div>';
    var html = '<div class="cw-dm-head">' + plate + '<div class="cw-dm-headinfo"><b>' + esc(m.name_ko) + '</b><em>' + esc(m.name_en) + '</em>' +
      flag(m.country_code) + ' ' + esc(m.country) + ' · ' + esc(m.founded) + '년 설립' + (m.status === 'defunct' ? ' · 단종' : '') + '</div></div>';
    if (m.logo_note) html += '<div class="cw-note">ℹ️ ' + esc(m.logo_note) + '</div>';
    html += '<p class="cw-dm-sum">' + esc(m.summary) + '</p>';
    html += '<dl class="cw-kv">' +
      '<div><dt>설립</dt><dd>' + esc(m.founded) + '년' + (m.founded_note ? ' — ' + esc(m.founded_note) : '') + '</dd></div>' +
      '<div><dt>창업자</dt><dd>' + esc((m.founders || []).join(', ')) + '</dd></div>' +
      '<div><dt>그룹</dt><dd>' + esc(m.group) + '</dd></div>' +
      '<div><dt>상태</dt><dd>' + (m.status === 'defunct' ? '단종(브랜드 종료)' : '현존') + '</dd></div></dl>';
    if (m.logo_history && m.logo_history.length) {
      html += '<h3 class="cw-h3">로고 변천사 · ' + m.logo_history.length + '단계</h3><ol class="cw-logo-hist">' +
        m.logo_history.map(function (h) { return '<li><b>' + esc(h.period) + '</b><span>' + esc(h.text) + '</span></li>'; }).join('') + '</ol>';
    }
    if (m.logo_meaning) html += '<h3 class="cw-h3">상징 의미</h3><p class="cw-textp">' + esc(m.logo_meaning) + '</p>';
    if (m.logo_myth) html += '<div class="cw-myth"><b>⚠ 흔한 오해</b><span>' + esc(m.logo_myth) + '</span></div>';
    if (m.turning_points && m.turning_points.length) {
      html += '<h3 class="cw-h3">전환점</h3><ul class="cw-tps">' + m.turning_points.map(function (t) { return '<li><b>' + esc(t.year) + '</b><span>' + esc(t.text) + '</span></li>'; }).join('') + '</ul>';
    }
    if (m.representative_models && m.representative_models.length) {
      html += '<h3 class="cw-h3">대표 모델</h3><div class="cw-chips">' + m.representative_models.map(function (x) { return '<span class="cw-chip">' + esc(x) + '</span>'; }).join('') + '</div>';
    }
    var cars = CARS_BY_MAKER[id] || [];
    if (cars.length) {
      html += '<h3 class="cw-h3">이 제조사의 명차 · 도감 ' + cars.length + '대</h3><div class="cw-links">' +
        cars.map(function (c) { return '<button type="button" class="cw-linkbtn" data-act="open-car" data-id="' + esc(c.id) + '">🚗 ' + esc(c.name_ko) + ' <small>' + esc(c.year) + '</small> →</button>'; }).join('') + '</div>';
    }
    if (logo) {
      html += '<div class="cw-credit"><b>로고 출처</b><span>' + esc(logo.title || '') + '</span><span>저작자: ' + esc(logo.artist || '미상') + ' · 라이선스: ' + esc(logo.license || '') + ' ' +
        (logo.license_url ? ext(logo.license_url, '라이선스 원문 ↗') : '') + ' · ' + ext(logo.source_url, '원본 파일 ↗') + '</span>' +
        '<small>로고·상표권은 ' + esc(m.name_ko) + '에 있습니다. ' + esc(D.meta.trademark_notice) + '</small></div>';
    } else {
      html += '<div class="cw-credit"><b>로고 미수록 안내</b><span>' + esc(m.logo_note || '자유 라이선스 로고 파일을 확보하지 못해 로고 이미지는 싣지 않았습니다.') + '</span>' +
        '<small>' + esc(D.meta.trademark_notice) + '</small></div>';
    }
    html += srcHTML(m.sources);
    var fk = 'maker:' + id, on = isFav(fk);
    html += '<div class="cw-modal-actions"><button type="button" class="cw-btn' + (on ? ' on' : '') + '" data-act="fav" data-key="' + esc(fk) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '★ 즐겨찾기됨' : '☆ 즐겨찾기') + '</button>' +
      (logo ? '<button type="button" class="cw-btn" data-act="lightbox-logo" data-id="' + esc(id) + '">🔍 로고 크게 보기</button>' : '') + '</div>';
    openModal(m.name_ko, html, 'maker');
  }

  /* ── 명차 ─────────────────────────────────────────────── */
  function carHTML(c) {
    var cred = c.image ? '사진: ' + esc(c.image.artist || '미상') + ' · ' + esc(c.image.license || '') : '';
    return '<button type="button" class="cw-car" data-act="open-car" data-id="' + esc(c.id) + '">' +
      '<div class="cw-car-img"><img loading="lazy" src="' + esc(imgSrc(c.image.file)) + '" alt="' + esc(c.name_ko) + '"></div>' +
      '<div class="cw-credit-mini">' + cred + '</div>' +
      '<div class="cw-car-body"><div class="cw-car-name">' + esc(c.name_ko) + '</div><div class="cw-car-en">' + esc(c.name_en) + '</div>' +
      '<div class="cw-car-meta"><span class="cw-yr">' + esc(yearRange(c)) + '</span><span class="cw-chip">' + esc(c.country) + '</span><span class="cw-chip">' + esc(c.category) + '</span></div></div></button>';
  }
  function carsFiltered() {
    return CAR_LIST.filter(function (c) {
      if (S.carEra !== 'all' && c.era_id !== S.carEra) return false;
      if (S.carCountry !== 'all' && primaryCountry(c.country) !== S.carCountry) return false;
      if (S.carCat !== 'all' && carClass(c) !== S.carCat) return false;
      return true;
    });
  }
  function renderCars() {
    var bE = $('cwCarEraBtn'), bC = $('cwCarCountryBtn'), bK = $('cwCarCatBtn');
    bE.textContent = '시대 · ' + (S.carEra === 'all' ? '전체' : (ERAS[S.carEra] ? ERAS[S.carEra].name_ko : S.carEra));
    bE.classList.toggle('on', S.carEra !== 'all');
    bC.textContent = '국가 · ' + (S.carCountry === 'all' ? '전체' : S.carCountry);
    bC.classList.toggle('on', S.carCountry !== 'all');
    bK.textContent = '분류 · ' + (S.carCat === 'all' ? '전체' : S.carCat);
    bK.classList.toggle('on', S.carCat !== 'all');
    $('cwCarReset').hidden = (S.carEra === 'all' && S.carCountry === 'all' && S.carCat === 'all');
    var list = carsFiltered();
    $('cwCarCount').textContent = CAR_LIST.length + '대 중 ' + list.length + '대';
    $('cwCarList').innerHTML = list.length ? list.map(carHTML).join('') : '<div class="cw-fav-empty">조건에 맞는 명차가 없습니다.</div>';
  }
  function specRow(k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; }
  function openCar(id) {
    var c = CARS[id]; if (!c) return;
    var era = ERAS[c.era_id] || {};
    var mk = c.maker_id ? MAKERS[c.maker_id] : null;
    var rel = TECHS.filter(function (m) { return m.year >= (era.start == null ? 0 : era.start) && m.year <= (era.end == null ? 9999 : era.end); })
      .sort(function (a, b) { return Math.abs(a.year - c.year) - Math.abs(b.year - c.year); }).slice(0, 3);
    var sp = c.specs || {};
    var html = '';
    if (c.image) html += '<img class="cw-dm-photo" loading="lazy" src="' + esc(imgSrc(c.image.file)) + '" alt="' + esc(c.name_ko) + '" data-act="lightbox" data-kind="car" data-id="' + esc(c.id) + '">';
    html += '<div class="cw-chips" style="margin-top:8px"><span class="cw-chip warm">' + esc(yearRange(c)) + '</span><span class="cw-chip">' + esc(c.country) + '</span>' +
      (era.name_ko ? '<span class="cw-chip">' + esc(era.name_ko) + '</span>' : '') + '<span class="cw-chip">' + esc(c.category) + '</span><span class="cw-chip">' + esc(c.maker) + '</span></div>';
    html += '<p class="cw-dm-sig">' + esc(c.significance) + '</p>';
    html += '<h3 class="cw-h3">제원</h3><dl class="cw-specs">' + specRow('엔진', sp.engine) + specRow('출력', sp.power) + specRow('변속기', sp.transmission) + specRow('구동방식', sp.drivetrain) + specRow('생산', sp.production) + '</dl>';
    html += '<h3 class="cw-h3">이어 보기</h3><div class="cw-links">';
    if (mk) html += '<button type="button" class="cw-linkbtn" data-act="open-maker" data-id="' + esc(mk.id) + '">🏭 제조사 · ' + esc(mk.name_ko) + ' →</button>';
    rel.forEach(function (m) {
      html += '<button type="button" class="cw-linkbtn" data-act="open-tech" data-id="' + esc(m.id) + '">⚙️ ' + esc(m.name_ko) + ' <small>' + esc(m.year) + '</small> →</button>';
    });
    html += '</div>';
    if (c.image) {
      var im = c.image;
      html += '<div class="cw-credit"><b>사진 출처</b><span>' + esc(im.title || '') + '</span><span>저작자: ' + esc(im.artist || '미상') + ' · 라이선스: ' + esc(im.license || '') + ' ' +
        (im.license_url ? ext(im.license_url, '라이선스 원문 ↗') : '') + ' · ' + ext(im.source_url, '원본 파일 ↗') + '</span>' +
        '<small>이미지 출처: ' + esc(im.source || 'Wikimedia Commons') + ' · 원본 파일을 축소·WebP 변환해 수록했습니다.</small></div>';
    }
    html += srcHTML(c.sources);
    var fk = 'car:' + id, on = isFav(fk);
    html += '<div class="cw-modal-actions"><button type="button" class="cw-btn' + (on ? ' on' : '') + '" data-act="fav" data-key="' + esc(fk) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '★ 즐겨찾기됨' : '☆ 즐겨찾기') + '</button></div>';
    openModal(c.name_ko, html, 'car');
  }
  function openBrand(name) {
    var b = null;
    D.other_brands.forEach(function (o) { if (o.name === name) b = o; });
    if (!b) return;
    openModal(b.name, '<div class="cw-chips"><span class="cw-chip">' + esc(b.country) + '</span><span class="cw-chip">기타 브랜드</span></div><p class="cw-dm-sum">' + esc(b.note) + '</p>', 'brand');
  }

  /* ── 용어·출처 ────────────────────────────────────────── */
  function renderGloss() {
    $('cwGlossList').innerHTML = D.glossary.map(function (g, i) {
      return '<div class="cw-gloss" id="gloss-' + i + '"><div class="cw-gloss-top"><b>' + esc(g.term) + '</b><em>' + esc(g.term_en) + '</em>' + starHTML('gloss:' + i) + '</div>' +
        '<div class="cw-gloss-def">' + esc(g.definition) + '</div>' + (g.example ? '<div class="cw-gloss-ex">예: ' + esc(g.example) + '</div>' : '') + '</div>';
    }).join('');
  }
  function renderCredits() {
    var ls = D.meta.license_summary || {};
    var keys = ['Public Domain', 'CC BY-SA', 'CC BY', 'CC0'];
    var rows = '';
    keys.forEach(function (k) {
      var r = ls[k]; if (!r) return;
      rows += '<tr><td>' + esc(k) + '</td><td>' + esc(r.total) + '</td><td>' + esc(r['자동차 사진'] || 0) + '</td><td>' + esc(r['브랜드 로고'] || 0) + '</td><td>' + esc(r['기술 사진'] || 0) + '</td></tr>';
    });
    $('cwLicTable').innerHTML = '<thead><tr><th>라이선스</th><th>합계</th><th>사진</th><th>로고</th><th>기술</th></tr></thead><tbody>' + rows + '</tbody>';
    var kinds = ['전체', '자동차 사진', '브랜드 로고', '기술 사진'];
    $('cwCrFilter').innerHTML = kinds.map(function (k) {
      var v = k === '전체' ? 'all' : k;
      var n = k === '전체' ? D.image_credits.length : D.image_credits.filter(function (c) { return c.kind === k; }).length;
      return '<button type="button" data-act="credit-kind" data-kind="' + esc(v) + '" class="' + (S.creditKind === v ? 'on' : '') + '">' + esc(k) + ' ' + n + '</button>';
    }).join('');
    var list = D.image_credits.filter(function (c) { return S.creditKind === 'all' || c.kind === S.creditKind; });
    var cc = $('cwCrCount'); if (cc) cc.textContent = S.creditKind === 'all' ? '(' + list.length + '건)' : '(' + list.length + '/' + D.image_credits.length + '건)';
    $('cwCreditsList').innerHTML = list.map(function (c) {
      return '<div class="cw-cr"><div class="cw-cr-top"><span class="cw-chip">' + esc(c.kind) + '</span><b>' + esc(c.ref) + '</b></div>' +
        '<div class="cw-cr-meta">' + esc(c.license || '') + ' · ' + esc(c.artist || '저작자 미상') + (c.license_url ? ' · ' + ext(c.license_url, '라이선스 원문 ↗') : '') + '</div>' +
        '<div class="cw-cr-links">' + ext(c.source_url, '원본 파일 ↗') + '<small>' + esc(c.title || '') + '</small></div></div>';
    }).join('');
    $('cwSrcCount').textContent = D.sources.crosscheck.length;
    $('cwSrcCross').innerHTML = D.sources.crosscheck.map(function (s) {
      return '<li>' + ext(s.url, esc(s.title) + ' ↗') + '<small>' + esc(s.publisher || '') + ' · ' + esc(s.type || '') + ' · ' + esc(s.accessed || '') + '</small></li>';
    }).join('');
    $('cwWikiCount').textContent = D.sources.wikipedia_articles.length;
    $('cwWikiList').innerHTML = D.sources.wikipedia_articles.map(function (w) {
      return '<li>' + ext(w.url, esc(w.title) + ' ↗') + '</li>';
    }).join('');
  }
  function goGloss(idx) {
    if (!$('cwModal').hidden) closeModal();
    S.refSub = 'gloss'; goTab('ref'); syncSubtabs();
    setTimeout(function () { var el = $('gloss-' + idx); if (el) { el.scrollIntoView({ block: 'center' }); flash(el); } }, 70);
  }

  /* ── 검색 ─────────────────────────────────────────────── */
  var CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  function choseong(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i), ch = s.charAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
      else if (/[ㄱ-ㅎa-z0-9]/.test(ch)) out += ch;
    }
    return out;
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
  var SEARCH = [];
  function addSearch(type, id, title, sub, hay) {
    var n = norm(hay);
    SEARCH.push({ type: type, id: String(id), title: title, sub: sub, norm: n, init: choseong(n) });
  }
  function buildSearch() {
    D.eras.forEach(function (e) {
      addSearch('era', e.id, e.name_ko, e.start + '–' + e.end + ' · ' + e.name_en,
        [e.name_ko, e.name_en, (e.keywords || []).join(' '), e.summary, (e.events || []).map(function (x) { return x.text; }).join(' ')].join(' '));
    });
    CAR_LIST.forEach(function (c) {
      var sp = c.specs || {};
      addSearch('car', c.id, c.name_ko, c.year + ' · ' + c.country + ' · ' + c.maker + ' · ' + c.category,
        [c.name_ko, c.name_en, c.maker, c.country, c.category, c.significance, c.year, sp.engine, sp.power, sp.transmission, sp.drivetrain, sp.production].join(' '));
    });
    MAKER_LIST.forEach(function (m) {
      addSearch('maker', m.id, m.name_ko, m.name_en + ' · ' + m.country + ' · ' + m.founded,
        [m.name_ko, m.name_en, m.country, m.group, m.summary, (m.representative_models || []).join(' '), (m.founders || []).join(' '), m.logo_meaning].join(' '));
    });
    TECHS.forEach(function (m) {
      addSearch('tech', m.id, m.name_ko, m.year + ' · ' + m.name_en + ' · ' + catName(m.category),
        [m.name_ko, m.name_en, m.people, m.significance, m.myth, m.year, catName(m.category)].join(' '));
    });
    D.glossary.forEach(function (g, i) {
      addSearch('gloss', i, g.term, g.term_en, [g.term, g.term_en, g.definition, g.example].join(' '));
    });
    D.timeline.forEach(function (t, i) {
      addSearch('tl-g', i, t.title, t.year + ' · 세계 연표', [t.title, t.text, t.year, eraName(t.era_id)].join(' '));
    });
    D.korea_timeline.forEach(function (t, i) {
      addSearch('tl-k', i, t.title, t.year + ' · 한국 자동차사', [t.title, t.text, t.year, (t.tags || []).join(' ')].join(' '));
    });
    D.other_brands.forEach(function (o) {
      addSearch('brand', o.name, o.name, o.country + ' · 기타 브랜드', [o.name, o.country, o.note].join(' '));
    });
  }
  function matchTokens(it, tokens) {
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i]; if (!t) continue;
      if (it.norm.indexOf(t) >= 0) continue;
      if (/[ㄱ-ㅎ]/.test(t)) {
        var ti = choseong(t);
        if (ti && it.init.indexOf(ti) >= 0) continue;
      }
      return false;
    }
    return true;
  }
  var SEARCH_GROUPS = [
    ['car', '🚗 명차'], ['maker', '🏭 제조사'], ['tech', '⚙️ 기술'], ['era', '🕰️ 시대'], ['gloss', '📖 용어'], ['tl-g', '📜 세계 연표'], ['tl-k', '🇰🇷 한국 자동차사'], ['brand', '🏷️ 기타 브랜드']
  ];
  function runSearch() {
    var q = $('cwSearch').value.trim();
    S.query = q;
    $('cwSearchClear').hidden = !q;
    if (!q) {
      $('cwSearchView').hidden = true;
      var map = { hist: 'cwHist', tech: 'cwTech', makers: 'cwMakers', cars: 'cwCars', ref: 'cwRef' };
      $(map[S.tab] || 'cwHist').hidden = false;
      return;
    }
    var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    var buckets = {};
    SEARCH_GROUPS.forEach(function (g) { buckets[g[0]] = []; });
    var total = 0;
    for (var i = 0; i < SEARCH.length; i++) {
      var it = SEARCH[i];
      if (matchTokens(it, tokens)) { buckets[it.type].push(it); total++; }
    }
    ['cwHist', 'cwTech', 'cwMakers', 'cwCars', 'cwRef'].forEach(function (k) { $(k).hidden = true; });
    $('cwSearchView').hidden = false;
    $('cwMain').scrollTop = 0;
    if (!total) {
      $('cwSearchView').innerHTML = '<div class="cw-h2"><span class="t">‘' + esc(q) + '’ 검색 결과</span><small>0건</small></div>' +
        '<div class="cw-sempty">찾는 항목이 없습니다.<br><b>다른 낱말이나 초성</b>(예: ㅎㄷ → 현대, ㅍㄹㅅ → 포르쉐)으로 찾아보세요.' +
        '<div class="cw-chips"><span class="cw-chip">페라리</span><span class="cw-chip">자율주행</span><span class="cw-chip">터보</span><span class="cw-chip">포니</span><span class="cw-chip">ㅎㄷ</span></div></div>';
      return;
    }
    var html = '<div class="cw-h2"><span class="t">‘' + esc(q) + '’ 검색 결과</span><small>총 ' + total + '건</small></div>';
    var MAXN = 8;
    SEARCH_GROUPS.forEach(function (g) {
      var arr = buckets[g[0]]; if (!arr.length) return;
      html += '<div class="cw-sgroup"><div class="cw-sgroup-h"><span>' + g[1] + '</span><small>' + arr.length + '건</small></div>';
      arr.slice(0, MAXN).forEach(function (it) {
        html += '<button type="button" class="cw-sres" data-act="sres" data-type="' + esc(it.type) + '" data-id="' + esc(it.id) + '"><b>' + esc(it.title) + '</b><span>' + esc(it.sub) + '</span></button>';
      });
      if (arr.length > MAXN) html += '<div class="cw-count" style="margin:2px 4px 0;text-align:right">' + (arr.length - MAXN) + '건 더 있음 — 검색어를 더 구체적으로</div>';
      html += '</div>';
    });
    $('cwSearchView').innerHTML = html;
  }
  function doSearchResult(type, id) {
    if (type === 'car') openCar(id);
    else if (type === 'maker') openMaker(id);
    else if (type === 'tech') openTech(id);
    else if (type === 'era') openEra(id);
    else if (type === 'gloss') goGloss(parseInt(id, 10));
    else if (type === 'tl-g') goTimeline('global', parseInt(id, 10));
    else if (type === 'tl-k') goTimeline('korea', parseInt(id, 10));
    else if (type === 'brand') openBrand(id);
  }

  /* ── 필터 시트 ────────────────────────────────────────── */
  function countBy(list, fn) {
    var m = {}, order = [];
    list.forEach(function (x) { var k = fn(x); if (k == null) return; if (!m[k]) { m[k] = 0; order.push(k); } m[k]++; });
    return { map: m, order: order };
  }
  function makeFilterOptions(pairs) {
    return pairs.map(function (p) { return { value: p[0], label: p[1], count: p[2] }; });
  }
  var FILTERS = {
    techCat: {
      title: '기술 축 선택',
      cur: function () { return S.techCat; },
      options: function () {
        var c = countBy(TECHS, function (m) { return m.category; });
        return makeFilterOptions([['all', '전체', TECHS.length]].concat(CAT_LIST.map(function (k) { return [k.id, k.name_ko + '  ' + k.name_en, c.map[k.id] || 0]; })));
      },
      apply: function (v) { S.techCat = v; renderTechCat(); }
    },
    makerCountry: {
      title: '국가 선택',
      cur: function () { return S.makerCountry; },
      options: function () {
        var c = countBy(MAKER_LIST, function (m) { return m.country; });
        var opts = c.order.slice().sort(function (a, b) { return c.map[b] - c.map[a]; });
        return makeFilterOptions([['all', '전체', MAKER_LIST.length]].concat(opts.map(function (k) { return [k, k, c.map[k]]; })));
      },
      apply: function (v) { S.makerCountry = v; renderMakers(); }
    },
    makerGroup: {
      title: '그룹 선택',
      cur: function () { return S.makerGroup; },
      options: function () {
        var c = countBy(MAKER_LIST, function (m) { return groupFamily(m.group); });
        var opts = c.order.slice().sort(function (a, b) { return c.map[b] - c.map[a]; });
        return makeFilterOptions([['all', '전체', MAKER_LIST.length]].concat(opts.map(function (k) { return [k, k, c.map[k]]; })));
      },
      apply: function (v) { S.makerGroup = v; renderMakers(); }
    },
    carEra: {
      title: '시대 선택',
      cur: function () { return S.carEra; },
      options: function () {
        var c = countBy(CAR_LIST, function (x) { return x.era_id; });
        return makeFilterOptions([['all', '전체', CAR_LIST.length]].concat(ERA_LIST.map(function (e) { return [e.id, e.start + '–' + e.end + ' ' + e.name_ko, c.map[e.id] || 0]; })));
      },
      apply: function (v) { S.carEra = v; renderCars(); }
    },
    carCountry: {
      title: '국가 선택',
      cur: function () { return S.carCountry; },
      options: function () {
        var c = countBy(CAR_LIST, function (x) { return primaryCountry(x.country); });
        var opts = c.order.slice().sort(function (a, b) { return c.map[b] - c.map[a]; });
        return makeFilterOptions([['all', '전체', CAR_LIST.length]].concat(opts.map(function (k) { return [k, k, c.map[k]]; })));
      },
      apply: function (v) { S.carCountry = v; renderCars(); }
    },
    carCat: {
      title: '분류 선택',
      cur: function () { return S.carCat; },
      options: function () {
        var c = countBy(CAR_LIST, function (x) { return carClass(x); });
        return makeFilterOptions([['all', '전체', CAR_LIST.length]].concat(CAR_CLASSES.filter(function (k) { return c.map[k]; }).map(function (k) { return [k, k, c.map[k]]; })));
      },
      apply: function (v) { S.carCat = v; renderCars(); }
    }
  };
  function openFilter(kind) {
    var f = FILTERS[kind]; if (!f) return;
    openSheet(f.title, f.options(), f.cur(), function (v) { f.apply(v); });
  }

  /* ── 시트·모달·라이트박스 ─────────────────────────────── */
  var sheetPick = null, sheetTimer = 0, modalTimer = 0;
  function openSheet(title, options, current, onPick) {
    $('cwSheetTitle').textContent = title;
    $('cwSheetBody').innerHTML = options.map(function (o) {
      var sel = String(o.value) === String(current);
      return '<button type="button" class="cw-sheet-opt" data-act="sheet-pick" data-val="' + esc(o.value) + '" aria-selected="' + (sel ? 'true' : 'false') + '"><span>' + esc(o.label) + (o.count != null ? '<small>' + esc(o.count) + '</small>' : '') + '</span><span class="cw-sheet-ck">✓</span></button>';
    }).join('');
    sheetPick = onPick;
    clearTimeout(sheetTimer);
    $('cwSheetBd').hidden = false;
    $('cwSheet').hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $('cwSheetBd').classList.add('open');
        $('cwSheet').classList.add('open');
      });
    });
  }
  function closeSheet() {
    if ($('cwSheet').hidden) return;
    $('cwSheet').classList.remove('open');
    $('cwSheetBd').classList.remove('open');
    clearTimeout(sheetTimer);
    sheetTimer = setTimeout(function () {
      if ($('cwSheet').classList.contains('open')) return;
      $('cwSheet').hidden = true; $('cwSheetBd').hidden = true;
    }, 240);
  }
  S.modalKind = '';
  function openModal(title, html, kind) {
    S.modalKind = kind || '';
    $('cwModalTitle').textContent = title;
    $('cwModalBody').innerHTML = html;
    clearTimeout(modalTimer);
    $('cwBackdrop').hidden = false;
    $('cwModal').hidden = false;
    $('cwModalBody').scrollTop = 0;   /* hidden 해제 뒤에 초기화해야 실제로 맨 위로 돌아간다 */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $('cwBackdrop').classList.add('open');
        $('cwModal').classList.add('open');
      });
    });
  }
  function closeModal() {
    if ($('cwModal').hidden) return;
    $('cwModal').classList.remove('open');
    $('cwBackdrop').classList.remove('open');
    clearTimeout(modalTimer);
    modalTimer = setTimeout(function () {
      if ($('cwModal').classList.contains('open')) return;
      $('cwModal').hidden = true; $('cwBackdrop').hidden = true; S.modalKind = '';
    }, 190);
  }
  function openLightbox(kind, id) {
    var file = '', title = '', cap = '';
    if (kind === 'car') {
      var c = CARS[id]; if (!c || !c.image) return;
      var im = c.image; file = im.file; title = c.name_ko + ' (' + yearRange(c) + ')';
      cap = '<b>' + esc(im.title || '') + '</b><small>저작자: ' + esc(im.artist || '미상') + ' · 라이선스: ' + esc(im.license || '') +
        (im.license_url ? ' · ' + ext(im.license_url, '라이선스 원문 ↗') : '') + ' · ' + ext(im.source_url, '원본 파일 ↗') + '</small>';
    } else if (kind === 'tech') {
      var m = TECH_BY_ID[id]; if (!m || !m.image) return;
      var im2 = m.image; file = im2.file; title = m.name_ko + ' (' + m.year + ')';
      cap = '<b>' + esc(im2.title || '') + '</b><small>저작자: ' + esc(im2.artist || '미상') + ' · 라이선스: ' + esc(im2.license || '') +
        (im2.license_url ? ' · ' + ext(im2.license_url, '라이선스 원문 ↗') : '') + ' · ' + ext(im2.source_url, '원본 파일 ↗') + '</small>';
    } else if (kind === 'logo') {
      var mk = MAKERS[id]; if (!mk || !mk.logo_image) return;
      var im3 = mk.logo_image; file = im3.file; title = mk.name_ko + ' 로고';
      cap = '<b>' + esc(im3.title || '') + '</b><small>저작자: ' + esc(im3.artist || '미상') + ' · 라이선스: ' + esc(im3.license || '') +
        (im3.license_url ? ' · ' + ext(im3.license_url, '라이선스 원문 ↗') : '') + ' · ' + ext(im3.source_url, '원본 파일 ↗') +
        ' · 상표권은 ' + esc(mk.name_ko) + '에 있습니다.</small>';
    } else return;
    $('cwLbTitle').textContent = title;
    $('cwLbImg').src = imgSrc(file);
    $('cwLbImg').alt = title;
    $('cwLbCap').innerHTML = cap;
    $('cwLightbox').hidden = false;
  }
  function closeLightbox() {
    if ($('cwLightbox').hidden) return;
    $('cwLightbox').hidden = true;
    $('cwLbImg').removeAttribute('src');
  }

  /* ── 탭·서브탭 ────────────────────────────────────────── */
  function goTab(tab) {
    var map = { hist: 'cwHist', tech: 'cwTech', makers: 'cwMakers', cars: 'cwCars', ref: 'cwRef' };
    if (!map[tab]) tab = 'hist';
    S.tab = tab;
    if (S.query || $('cwSearch').value) { S.query = ''; $('cwSearch').value = ''; $('cwSearchClear').hidden = true; }
    $('cwSearchView').hidden = true;
    ['cwHist', 'cwTech', 'cwMakers', 'cwCars', 'cwRef'].forEach(function (k) { $(k).hidden = (map[tab] !== k); });
    qAll('.cw-tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('cwMain').scrollTop = 0;
  }
  function syncSubtabs() {
    qAll('[data-act="hist-mode"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === S.histMode); });
    qAll('[data-act="tech-sub"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sub') === S.techSub); });
    $('cwTechCat').hidden = S.techSub !== 'cat';
    $('cwTechSae').hidden = S.techSub !== 'sae';
    $('cwTechMyth').hidden = S.techSub !== 'myth';
    qAll('[data-act="ref-sub"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sub') === S.refSub); });
    $('cwRefGloss').hidden = S.refSub !== 'gloss';
    $('cwRefCredits').hidden = S.refSub !== 'credits';
    $('cwRefFav').hidden = S.refSub !== 'fav';
  }

  /* ── 뒤로가기 훅(Android WebView) ─────────────────────── */
  function cwBack() {
    if (!$('cwLightbox').hidden) { closeLightbox(); return true; }
    if (!$('cwSheet').hidden) { sheetPick = null; closeSheet(); return true; }
    if (!$('cwModal').hidden) { closeModal(); return true; }
    if (S.query || $('cwSearch').value) { $('cwSearch').value = ''; runSearch(); return true; }
    if (S.tab !== 'hist') { goTab('hist'); return true; }
    return false;
  }
  window.__cwBack = cwBack;
  window.__cwOpenExternal = function (url) {
    var u = String(url || '').trim();
    if (!/^https?:\/\//i.test(u)) return false;
    if (window.CarNative && window.CarNative.openExternal) { try { window.CarNative.openExternal(u); return true; } catch (e) { } }
    return false;
  };

  /* ── 이벤트 ───────────────────────────────────────────── */
  function bind() {
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.getAttribute('data-act');
      var id = el.getAttribute('data-id') || '';
      if (act === 'open-ext' || act === 'noop') return;
      switch (act) {
        case 'tab': goTab(el.getAttribute('data-tab')); break;
        case 'fav': toggleFav(el.getAttribute('data-key')); break;
        case 'open-car': openCar(id); break;
        case 'open-maker': openMaker(id); break;
        case 'open-tech': openTech(id); break;
        case 'open-era': openEra(id); break;
        case 'era-toggle': toggleEra(id); break;
        case 'lightbox': openLightbox(el.getAttribute('data-kind'), id); break;
        case 'lightbox-logo': openLightbox('logo', id); break;
        case 'filter': openFilter(el.getAttribute('data-kind')); break;
        case 'reset-cars': S.carEra = 'all'; S.carCountry = 'all'; S.carCat = 'all'; renderCars(); break;
        case 'reset-makers': S.makerCountry = 'all'; S.makerGroup = 'all'; renderMakers(); break;
        case 'hist-mode': S.histMode = el.getAttribute('data-mode'); syncSubtabs(); renderTimeline(); break;
        case 'tech-sub': S.techSub = el.getAttribute('data-sub'); syncSubtabs(); break;
        case 'ref-sub': S.refSub = el.getAttribute('data-sub'); syncSubtabs(); if (S.refSub === 'fav') renderFavTab(); break;
        case 'credit-kind': S.creditKind = el.getAttribute('data-kind'); renderCredits(); break;
        case 'today-next': S.todayOff++; renderToday(); break;
        case 'sheet-pick':
          if (sheetPick) { var v = el.getAttribute('data-val'), fn = sheetPick; sheetPick = null; closeSheet(); fn(v); }
          else closeSheet();
          break;
        case 'close-modal': closeModal(); break;
        case 'close-sheet': sheetPick = null; closeSheet(); break;
        case 'close-lb': closeLightbox(); break;
        case 'fs-set': setFs(parseInt(el.getAttribute('data-v'), 10)); break;
        case 'fs-cycle': setFs((S.fs + 1) % 3); break;
        case 'theme-toggle': setDark(!S.dark); break;
        case 'theme-set': setDark(el.getAttribute('data-v') === '1'); break;
        case 'open-favs': openFavs(); break;
        case 'sres': doSearchResult(el.getAttribute('data-type'), id); break;
        case 'gloss-jump':
          if (!$('cwModal').hidden) closeModal();
          goGloss(parseInt(id, 10));
          break;
      }
    });

    $('cwBackdrop').addEventListener('click', closeModal);
    $('cwSheetBd').addEventListener('click', function () { sheetPick = null; closeSheet(); });
    $('cwModalClose').addEventListener('click', closeModal);
    $('cwSheetClose').addEventListener('click', function () { sheetPick = null; closeSheet(); });
    $('cwLbClose').addEventListener('click', closeLightbox);

    var input = $('cwSearch'), sTimer = 0;
    input.addEventListener('input', function () { clearTimeout(sTimer); sTimer = setTimeout(runSearch, 120); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(sTimer); runSearch(); try { input.blur(); } catch (err) { } } });
    $('cwSearchClear').addEventListener('click', function () { input.value = ''; runSearch(); try { input.focus(); } catch (err) { } });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('cwLightbox').hidden) { closeLightbox(); return; }
      if (!$('cwSheet').hidden) { sheetPick = null; closeSheet(); return; }
      if (!$('cwModal').hidden) { closeModal(); return; }
      if (S.query) { input.value = ''; runSearch(); }
    });

    /* Android WebView: 외부 출처 링크는 브리지로 Intent 브라우저 열기 */
    document.addEventListener('click', function (e) {
      if (!window.CarNative || !window.CarNative.openExternal) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) { e.preventDefault(); window.__cwOpenExternal(href); }
    }, true);
  }

  /* ── 시작 ─────────────────────────────────────────────── */
  function boot() {
    loadSettings();
    applyFs();
    applyTheme();
    buildSearch();
    renderToday();
    renderEras();
    syncSubtabs();
    renderTimeline();
    renderGroups();
    renderTechCat();
    renderSae();
    renderMyths();
    renderMakers();
    renderOthers();
    renderCars();
    renderGloss();
    renderCredits();
    renderFavTab();
    syncSettingsUI();
    bind();
    syncFavUI();
    goTab('hist');
    var v = $('cwFootVer'); if (v) v.textContent = '자동차 도감 v' + VER + ' · 데이터 ' + (D.meta.generated_at || '') + ' · 이미지 119건(Wikimedia Commons) · singo.kr';
    try {
      if (ON_SINGO && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register('/car/sw.js', { scope: '/car/' }).catch(function () { });
      }
    } catch (e) { }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
