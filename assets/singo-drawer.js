/* singo.kr 전체 메뉴 서랍 (v3.64 · 2026-12-25)
   - #siteMenuBtn(☰ 전체) → #siteDrawer 열기 / ✕ · 배경 · ESC · 뒤로가기로 닫기
   - 뒤로가기는 history 항목을 하나 쌓아 페이지를 벗어나지 않고 서랍만 닫는다.
   - 학습도구 그룹 접기 상태는 localStorage('singo.drawer.learn')에 기억한다.
   - v3.63: 서랍에 자동차(/car/) 링크 추가(마크업은 _build/menu_drawer.py), JS 로직 변경 없음.
   - v3.64: 학습도구에 공부계획(/study/) 링크 추가(마크업은 _build/menu_drawer.py), JS 로직 변경 없음. */
(function () {
  var LS_GROUP = 'singo.drawer.learn';
  var btn = document.getElementById('siteMenuBtn');
  var drawer = document.getElementById('siteDrawer');
  var back = document.getElementById('siteDrawerBackdrop');
  var closeBtn = document.getElementById('siteMenuClose');
  if (!btn || !drawer) return;

  var OPEN = 'open';
  var closeTimer = 0;
  var pushed = false;

  function isOpen() { return drawer.classList.contains(OPEN); }

  function focusables() {
    return Array.prototype.filter.call(
      drawer.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])'),
      function (el) { return el.offsetParent !== null; }
    );
  }

  function open() {
    if (isOpen()) return;
    clearTimeout(closeTimer);
    drawer.hidden = false;
    if (back) back.hidden = false;
    document.documentElement.classList.add('sd-lock');
    btn.setAttribute('aria-expanded', 'true');
    /* 두 프레임 뒤에 .open 을 붙여야 transform 전환이 보인다 */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        drawer.classList.add(OPEN);
        if (back) back.classList.add(OPEN);
      });
    });
    try {
      var st = history.state && typeof history.state === 'object' ? history.state : {};
      var next = {};
      for (var k in st) { if (Object.prototype.hasOwnProperty.call(st, k)) next[k] = st[k]; }
      next.__singoDrawer = 1;
      history.pushState(next, '', location.href);
      pushed = true;
    } catch (e) { pushed = false; }
    var f = drawer.querySelector('.sd-item,.sd-close,.sd-group-btn');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }

  function closeVisual() {
    if (!isOpen()) return;
    drawer.classList.remove(OPEN);
    if (back) back.classList.remove(OPEN);
    document.documentElement.classList.remove('sd-lock');
    btn.setAttribute('aria-expanded', 'false');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (isOpen()) return;
      drawer.hidden = true;
      if (back) back.hidden = true;
    }, 240);
    try { btn.focus({ preventScroll: true }); } catch (e) { }
  }

  function close(fromPop) {
    if (!isOpen()) return;
    closeVisual();
    if (fromPop) { pushed = false; return; }
    var st = null;
    try { st = history.state; } catch (e) { }
    if (pushed && st && st.__singoDrawer) {
      pushed = false;
      try { history.back(); } catch (e) { }
    } else {
      pushed = false;
    }
  }

  btn.addEventListener('click', function () { isOpen() ? close(false) : open(); });
  if (closeBtn) closeBtn.addEventListener('click', function () { close(false); });
  if (back) back.addEventListener('click', function () { close(false); });
  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(false); return; }
    if (e.key === 'Tab') {
      var list = focusables();
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('popstate', function () {
    if (!isOpen()) return;
    if (pushed) { pushed = false; closeVisual(); }
  });

  /* 학습도구 접이식 그룹 */
  var group = document.getElementById('sdGroupLearn');
  var gbtn = document.getElementById('sdGroupLearnBtn');
  if (group && gbtn) {
    var saved = null;
    try { saved = localStorage.getItem(LS_GROUP); } catch (e) { }
    /* 현재 페이지가 학습도구(중국어·고사성어)면 항상 펼쳐 둔다 */
    if (group.getAttribute('data-current') === '1') saved = '1';
    var expanded = saved !== '0';
    group.classList.toggle('collapsed', !expanded);
    gbtn.setAttribute('aria-expanded', String(expanded));
    gbtn.addEventListener('click', function () {
      var now = group.classList.toggle('collapsed');
      gbtn.setAttribute('aria-expanded', String(!now));
      try { localStorage.setItem(LS_GROUP, now ? '0' : '1'); } catch (e) { }
    });
  }
})();
