# 신고 생활정보 사이트 모음 (singo.kr)

상황으로 찾는 신고·민원·정보검색 기관 안내 사이트입니다.
정부·공공기관·민간의 신고 창구를 한 곳에 모으고, 전화·문자로 바로 연결되게 했습니다.

- 사이트: <https://singo.kr>
- 정보검색: <https://singo.kr/info/>
- 손글씨: <https://singo.kr/handwriting/>
- 만년필 도감: <https://singo.kr/pen-ink/>
- 운세보기: <https://singo.kr/fortune/>
- 생활도구: <https://singo.kr/life/>
- 중국어 단어장: <https://singo.kr/chinese/>
- 고사성어: <https://singo.kr/idiom/>
- 자동차 도감: <https://singo.kr/car/>
- 공부계획: <https://singo.kr/study/>
- 아두이노 개발 도구: <https://singo.kr/arduino/>

## 3.55 (2026-12-26) 🧭 앱형 3페이지 상단 헤더 순서 통일 — `/study/`·`/chinese/`·`/arduino/` `[타이틀] [프로필] [🌙] [☆/⚙️] [←] [☰]` (데이터·캐시 v3.71)

앱형 3페이지의 상단 헤더 버튼 순서를 추천 1안으로 통일해 **v3.71**로 배포했습니다(사이트 커밋 `48c3f5f`, GitHub Pages `built` 2026-12-25T23:23:20Z). 사이트형 10페이지(`/`·`/info/`·`/fortune/`·`/life/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/`·`/idiom/`·`/car/`)는 손대지 않았습니다.

- **통일 규칙** — 있는 버튼만 같은 순서: `[타이틀] [프로필] [🌙] [☆/⚙️] [←] [☰]`.
- **`/study/`** — `[공부메이트] [● 중등 1] [🌙] [←] [☰]` (v3.70 `[공부메이트] [←] [🌙] [● 중등 1] [☰]` → 프로필 칩을 🌙 앞으로, `← singo.kr`을 🌙 뒤·☰ 앞으로). `build_study.py` `HEADER_OLD/NEW`를 헤더 `.row` 전체 블록 패치로 합쳐 순서를 바꿨습니다.
- **`/chinese/`** — `[중국어 단어장] [● 나▾] [🌙] [⚙️] [←] [☰]` (v3.70 `[←] [프로필] [🌙] [⚙️] [☰]` → `← singo.kr`을 `⚙️`와 `☰` 사이로). `renderApp()` 헤더 템플릿의 `headerSettingsBtn` 뒤에 `site-back`+`☰`를 넣어 탭 전환·재렌더 후에도 유지됩니다.
- **`/arduino/`** — `[아두이노 도구] [☆] [⚙️] [←] [☰]` (v3.70 `[←] [☆] [⚙︎] [☰]` → `← singo.kr`을 `⚙︎`와 `☰` 사이로). 상세 화면의 왼쪽 `‹`(`#backBtn`)는 그대로 왼쪽에 두었고, `☆`가 보이는 도구 화면은 `[‹] [타이틀] [☆] [⚙︎] [←] [☰]` 순서입니다. 웹 버전은 v1.1(40종) 유지.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.71'`, `data.json` `site.version` 3.70 → **3.71**(updated 2026-12-26), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 3.71(`data.json.bak-2026-12-26-v370` 백업). 앱 전용 워커 **`chinesewords-v1.5.7`**, **`study-v1.3.3`**, **`arduino-v1.1.3`** (+1). `sitemap.xml`의 `/chinese/`·`/study/`·`/arduino/` lastmod를 2026-12-26으로 갱신(13 URL 유지).
- **검증** — 로컬 **22/22 PASS**(`_build/tests/v371_local_check_2026_12_26.py`, 결과 `downloads/singo-v371-local/v371_local_result.json`), 라이브 **16/16 PASS**(`_build/tests/v371_live_check_2026_12_26.py`, 결과 `downloads/singo-v371/v371_live_result.json`): 앱형 3페이지 × 320/360/1280px에서 실제 `left` 좌표 순서가 통일 규칙과 100% 일치, `☰` 최우측(우측 여백 0, 넘는 요소 0), 한 줄·겹침 0·가로 넘침 0, 서랍 168px 열림(320px 156px)·12항목·활성·X 닫힘, `/chinese/` 탭 전환·`renderApp()` 재렌더 후 순서 유지, `/study/` 서랍 뒤로가기 가드 유지, `/arduino/` 도구 상세 `[‹] [타이틀] [☆] [⚙︎] [←] [☰]`·⚙︎ 시트 열기/닫기, JS 오류 0·외부 요청 0, 라이브 파일 11개가 로컬 빌드와 바이트 동일, 서비스 워커 `singo-v3.71`+`chinesewords-v1.5.7`+`study-v1.3.3`+`arduino-v1.1.3` 활성(옛 캐시 삭제). 1280px `/study/`는 헤더 대신 사이드바(`☰ 전체 메뉴`) 모드(기존과 동일).
- **스크린샷(`/workspace/downloads/singo-v371/`)** — `01_공부계획_통일헤더_360.png` · `02_중국어_통일헤더_360.png` · `03_아두이노_통일헤더_360.png` (+ `01b_공부계획_서랍열림_360.png` · `02b_중국어_서랍열림_360.png` · `03b_아두이노_서랍열림_360.png`, `v371_live_result.json`; 로컬 컷·결과는 `downloads/singo-v371-local/`).
- **남은 주의** — 재방문자는 루트 캐시 `singo-v3.71`·각 앱 캐시가 활성화된 다음 방문부터 새 헤더를 봅니다(중국어는 캐시 우선 SW라 `chinesewords-v1.5.7`로 올려야 새 HTML을 받음). 안드로이드 실기기 확인은 사용자 몫입니다.

## 3.54 (2026-12-25) ☰ 서랍 아이콘 맨 우측 정렬 — /study/·/chinese/·/arduino/ 헤더 순서 수정 (데이터·캐시 v3.70)

전 13페이지의 `☰` 서랍 버튼을 점검해, 앱형 3페이지(`/study/`·`/chinese/`·`/arduino/`)에서 헤더 가운데에 있던 `☰`(`#siteMenuBtn`)를 **헤더 맨 우측 끝**으로 옮겨 **v3.70**로 배포했습니다(사이트 커밋 `06b269f`, GitHub Pages `built` 2026-12-25T13:12:15Z).

- **원인·점검** — `/study/`는 `[공부메이트] [←] [☰] [🌙] [● 중등 1]`, `/chinese/`는 `[중국어 단어장] [←] [☰] [프로필] [🌙] [⚙️]`, `/arduino/`는 `[아두이노 도구] [←] [☰] [☆] [⚙︎]` 순서라 `☰`가 중간에 있었습니다. 나머지 10페이지(`/`·`/info/`·`/fortune/`·`/life/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/`·`/idiom/`·`/car/`)는 Playwright 실측 결과 `☰`가 이미 `.hi` 의 마지막 요소(우측 여백 0)라 그대로 두었습니다.
- **`/study/`** — 헤더 `.row` 순서를 `[← singo.kr] [🌙 테마] [● 프로필 칩] [☰]` 로 변경(`build_study.py` HEADER_NEW 에서 MENU_BTN 제거 + `header-menu` 패치로 `#topProfile` 뒤에 삽입).
- **`/chinese/`** — `renderApp()` 헤더 템플릿 `.top-actions` 순서를 `[← singo.kr] [프로필] [🌙] [⚙️] [☰]` 로 변경(`build_chinese.py` HEADER_NEW 수정 + `headerSettingsBtn` 뒤 `header-menu` 패치). 헤더가 다시 그려진 뒤(탭 전환·`renderApp()`)에도 `☰`가 맨 우측입니다.
- **`/arduino/`** — `.top-actions` 순서를 `[← singo.kr] [☆ 즐겨찾기] [⚙︎ 설정] [☰]` 로 변경(`build_arduino.py` HEADER_NEW 수정 + `gearBtn` 뒤 `header-menu` 패치). `☆`가 보이는 도구 화면에서도 `☰`가 맨 끝입니다. 웹 버전은 v1.1(40종) 그대로입니다.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.70'`, `data.json` `site.version` 3.69 → **3.70**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 3.70, 앱 전용 워커 **`chinesewords-v1.5.6`**, **`study-v1.3.2`**, **`arduino-v1.1.2`** (+1). `data.json.bak-2026-12-25-v369` 백업. `sitemap.xml` 은 세 페이지 lastmod 가 이미 2026-12-25라 그대로(13 URL).
- **검증** — 로컬 **31/31 PASS**(`_build/tests/v370_local_check_2026_12_25.py`, 결과 `downloads/singo-v370-local/v370_local_result.json`), 라이브 **25/25 PASS**(`_build/tests/v370_live_check_2026_12_25.py`, 결과 `downloads/singo-v370/v370_live_result.json`): 13페이지 × 360px 에서 `☰`가 헤더 내 가장 오른쪽 클릭 요소·우측 여백 0·서랍 168px 열림·X 닫힘·12항목·활성 표시, 320px 서랍 156px, 앱형 3페이지 320/360px 헤더 한 줄·겹침 0·넘침 0, 1280px `/chinese/`·`/arduino/` `☰` 맨 우측·`/study/` 사이드바 `☰ 전체 메뉴`, `/chinese/` 재렌더 후 유지, `/study/` 서랍 뒤로가기 가드 유지, 앱형 3페이지 외부 요청 0·JS 오류 0, 라이브 파일 10개가 로컬 빌드와 바이트 동일, 서비스 워커 `singo-v3.70`+`chinesewords-v1.5.6`+`study-v1.3.2`+`arduino-v1.1.2` 활성(옛 캐시 삭제).
- **스크린샷(`/workspace/downloads/singo-v370/`)** — `01_공부계획_서랍우측_360.png` · `02_중국어_서랍우측_360.png` · `03_아두이노_서랍우측_360.png` (+ `01b_공부계획_서랍열림_360.png` · `02b_중국어_서랍열림_360.png` · `03b_아두이노_서랍열림_360.png`, `v370_live_result.json`; 로컬 컷·결과는 `downloads/singo-v370-local/`).
- **남은 주의** — 재방문자는 루트 캐시 `singo-v3.70`·각 앱 캐시가 활성화된 다음 방문부터 새 화면을 봅니다(중국어는 캐시 우선 SW라 `chinesewords-v1.5.6` 로 올려야 새 HTML을 받음). 안드로이드 실기기 확인은 사용자 몫입니다.

## 3.52 (2026-12-25) 🎨 /pen-ink/·/handwriting/ 하단 고정 컬러 탭바 개편 — 상단 하위 탭을 /car/식 아이콘·라벨 2줄 탭바로 이동 (데이터·캐시 v3.68)

`singo.kr` **`/pen-ink/`(만년필)**·**`/handwriting/`(손글씨)**의 상단 하위 탭바를 `/car/` 하단 탭과 같은 **고정 하단 컬러 아이콘 탭바**로 옮기고 **v3.68**로 배포했습니다(사이트 커밋 `33ee918`, GitHub Pages `built` 2026-12-25T09:41:19Z).

- **`/pen-ink/` (만년필 · 잉크 도감)** — 상단 sticky 탭 5개(`도감 탐색 · 연대기 한눈에 · 잉크색 찾기·닙 굵기 · 파카 제조일 판별 · 내 보유 관리`)를 하단 고정 바(`.bnav`, 화면 하단 `position: fixed`, 높이 52px·모바일 50px + `env(safe-area-inset-bottom)`)로 이동. 버튼은 `📚 도감` · `📈 연대기` · `🖋️ 잉크·펜촉` · `📅 파카판별` · `🗄️ 보관함` 2줄(위 컬러 아이콘 18px, 아래 라벨 11.5px→모바일 11px, ≤345px 10.5px). `aria-label`은 긴 이름(`도감 탐색`·`파카 제조일(Date Code) 판별` 등) 유지, 페이지 안쪽 제목 `파카 제조일 판별`은 그대로.
- **`/handwriting/` (손글씨)** — 상단 탭 4개를 같은 하단 고정 바(`✏️ 분석` · `📋 진단` · `📖 자료` · `🔤 글꼴`)로 이동. `#panel-font`의 글꼴만들기 iframe(높이 2,361px)·`#hwCanvas` 필기 캔버스·`글씨 분석하기` 버튼·푸터가 바에 가리지 않게 `main` padding-bottom을 `calc(84px + env(safe-area-inset-bottom))`(모바일 `calc(80px …)`)·`.site-foot` padding-bottom `calc(64px …)`로 확보하고 `#hwResult` scroll-margin-top을 108→64px(상단 탭 38px 제거분)로 조정.
- **활성 탭 표시** — 초록 글자(#1B4D3E / 다크 #8FE3BF) + 굵게(800) + 탭 위쪽 초록 강조선(32×3px) + 아이콘·라벨 뒤 `--green-pale` 라운드 배지(폭 최대 58px). 탭 전환 JS 선택자를 `.tab[data-tab]` → `.bn-tab[data-tab]`(penink.js 2곳 · handwriting.js 2곳), 해시(`#timeline`·`#owned`·`#check`·`#archive`·`#font` 등)·`aria-selected`·`aria-controls` 유지.
- **PC·반응형** — 바는 화면 전체 폭, 안쪽 `.bnav-in`은 `max-width: 1100px` 가운데 정렬(`/car/` `.cw-tabbar-in`과 같은 패턴). 320/360/390/768/1280px 모두 한 줄·라벨 잘림 0·버튼 겹침 0·가로 넘침 0, 터치 높이 50px. 다크 모드에서 바 배경은 테마 `--surface`(#15231D).
- **그대로 유지** — 상단 `singo.kr` 바로가기 4개, 168px 슬림 서랍 12항목, `sw.js` 전용 워커 우회 5경로(`/chinese/`·`/idiom/`·`/car/`·`/study/`·`/arduino/`), 전용 워커 5종 버전, 기존 기능(도감 검색·종류 필터·연대기·잉크색 찾기/닙 굵기·파카 제조일 판별·보관함·손글씨 캔버스 분석·자가진단 8문항·필적학 자료·글꼴만들기).
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.68'`, `data.json` `site.version` 3.67 → **3.68**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 3.68. `sitemap.xml`의 `/pen-ink/`·`/handwriting/` lastmod 2026-12-18 → 2026-12-25(13 URL 그대로). 빌드: `_build/build_penink.py` → `pen-ink/index.html` 2,385,742 B, `_build/build_handwriting.py` → `handwriting/index.html` 234,014 B.
- **검증** — 로컬 **40/40 PASS**(`_build/tests/v368_local_check_2026_12_25.py`, `downloads/singo-bottom-nav-v368-local/v368_local_result.json`), 라이브 **24/24 PASS**(`_build/tests/v368_live_check_2026_12_25.py`, `downloads/singo-bottom-nav-v368/v368_live_result.json`): 두 페이지가 로컬 빌드와 바이트 동일, 320~1280px 5폭 한 줄·잘림 0·겹침 0·넘침 0·바 화면 하단 고정·안쪽 1100px 중앙, 하단 탭 9개(만년필 5·손글씨 4) 전환, 활성 강조선 32×3·초록 글자·배지, 푸터 링크·본문 끝이 바 위에 온전히 보임, 손글씨 캔버스 3획 그리기→분석 결과 1,522자, 글꼴 iframe 2,361px 끝이 푸터 위, 도감 검색 `토레도 M700` 1건·전체 701건, 파카 `IIIL` → 1993년 1분기, 보관함 렌더, JS 오류 0, 다크 모드 바 배경 #15231D, 서비스 워커 `singo-v3.68` 활성·옛 `singo-v3.67` 삭제.
- **스크린샷(`/workspace/downloads/singo-bottom-nav-v368/`)** — `01_만년필_하단컬러탭_360.png` · `02_손글씨_하단컬러탭_360.png` · `03_손글씨_글꼴만들기_하단탭_360.png` · `04_만년필_PC_1280.png` + `v368_live_result.json` (로컬 컷·결과는 `downloads/singo-bottom-nav-v368-local/`).
- **남은 주의** — 재방문자는 루트 캐시가 `singo-v3.68`로 활성화된 다음 방문부터 새 하단 탭바를 봅니다(HTML 네트워크 우선). 실기기(안드로이드)에서 하단 바 터치·제스처 내비게이션 영역과의 간격은 사용자 확인 몫입니다.

## 3.53 (2026-12-25) 🔮 /fortune/ 하단 고정 컬러 탭바 · 전 13페이지 ☰ 서랍 통일 — /chinese/·/study/·/arduino/ 인라인 168px 서랍 (데이터·캐시 v3.69)

`/fortune/`(운세)의 상단 하위 탭 6개를 `/car/`·`/pen-ink/`·`/handwriting/` 과 같은 **고정 하단 컬러 아이콘 탭바**로 옮기고, **서랍이 없던 앱형 3페이지(`/chinese/`·`/study/`·`/arduino/`)에 같은 `☰` 서랍**을 넣어 전 13페이지를 통일했습니다(사이트 커밋 `1da9c0f`, GitHub Pages `built` 2026-12-25T10:13:03Z).

- **`/fortune/` (운세) 하단 탭바** — 상단 sticky `.tabs-wrap` 6탭을 없애고 `</footer>` 뒤에 `.bnav`(`position: fixed; bottom: 0; z-index: 95`, 높이 52px·모바일 50px + `env(safe-area-inset-bottom)`)를 두었습니다. 버튼은 `☯️ 사주` · `📖 토정` · `💕 궁합` · `📅 길일` · `🃏 타로` · `⭐ 별자리`(긴 이름은 `aria-label` = 사주풀이·토정비결·궁합·길일 찾기·타로카드·12별자리 오늘의 운세). 활성 탭은 초록 글자 + 굵게 800 + 위쪽 초록 강조선 32×3px + `--green-pale` 배지. `main` padding-bottom `calc(84px…)`(모바일 `calc(80px…)`), `.site-foot` padding-bottom `calc(64px…)`, `html` scroll-padding-bottom·`scroll-margin-top: 64px`, 인쇄 시 `.bnav` 숨김. JS 선택자 `.tab` → `.bn-tab`(saju.page.js 2곳), `aria-controls` 추가. `_build/saju.template.html`·`saju.page.js` 수정 후 `build_saju.py` 재빌드 → `fortune/index.html` **422,513 B**.
- **누락 페이지 전수 점검 결과** — 13페이지 중 서랍(`☰`)이 없던 곳은 **`/chinese/`·`/study/`·`/arduino/` 3곳**(그 외 `/`·`/info/`·`/fortune/`·`/life/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/`·`/idiom/`·`/car/` 10곳은 정상). `/saju/` 는 `/fortune/` 리다이렉트 안내, `/handwriting/font/` 는 `/handwriting/` 글꼴 탭에 iframe으로 들어가는 내장 앱이라 제외.
- **앱형 3페이지 인라인 서랍** — 각 앱의 상단 `← singo.kr` 바로 옆에 `☰`(`#siteMenuBtn`) 버튼을 두고, 누르면 사이트와 같은 **168px 슬림 서랍(`min(168px, 48vw)`·최소 156px, z 1090/1100)**이 배경과 함께 열립니다(학습도구 접기 상태는 `singo.drawer.learn` 기억, 현재 페이지 활성 표시). `_build/menu_drawer.py` 에 `drawer_only_html()`·`APP_DRAWER_CSS`·`APP_DRAWER_EARLY_JS`·`APP_DRAWER_JS` 를 추가해 마크업을 공유하고, `build_chinese.py`·`build_study.py`·`build_arduino.py` 가 각 페이지 `<head>` 와 `</body>` 앞에 **외부 요청 없는 인라인 CSS/JS**로 심습니다(외부 요청 0건 유지). 색은 각 앱의 CSS 변수(`--primary`/`--accent`, `--surface`/`--card`)를 따릅니다.
  - 앱 셸(`100dvh; overflow: hidden`)·하단 탭바·`← singo.kr`·`⚙️` 와 충돌 없이 `position: fixed` 로 그 위에 얹고, 중국어 단어장은 화면을 다시 그려도(header 재렌더) `document` 위임 클릭으로 `☰` 가 계속 동작합니다. 공부계획은 `<head>` 의 조기 popstate 가드가 앱 자체 탭 전환보다 먼저 등록되어, 서랍을 뒤로가기·X로 닫아도 앱 탭이 바뀌지 않습니다. 넓은 가로 화면(사이드바 레이아웃)의 공부계획에는 사이드바에 `☰ 전체 메뉴` 를 추가했습니다. 320px에서는 공부계획 헤더 브랜드·프로필 칩을 조금 줄여 한 줄에 들어가게 했습니다.
  - 앱 독립성 유지 — `localStorage` 키·`manifest`·`sw.js` 범위 그대로. 중국어는 화면이 **캐시 우선** SW라 새 HTML을 받도록 캐시 이름을 **`chinesewords-v1.5.5`** 로 +1, 공부계획 **`study-v1.3.1`**, 아두이노 **`arduino-v1.1.1`** 로 패치했습니다(`idiom-v1.0.0`·`car-v1.0.0` 유지).
  - 빌드 결과: `chinese/index.html` **3,317,392 B** · `study/index.html` **357,271 B** · `arduino/index.html` **559,793 B**.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.69'`(전용 5경로 우회·`singo-*` 만 정리 유지), `data.json` `site.version` 3.68 → **3.69**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 3.69. `sitemap.xml`의 `/fortune/`(2026-12-08→2026-12-25)·`/chinese/`(2026-12-23→2026-12-25) lastmod 갱신(13 URL 그대로). `data.json.bak-2026-12-25-v368` 백업.
- **검증** — 로컬 **53/53 PASS**(`_build/tests/v369_local_check_2026_12_25.py`, 결과 `downloads/singo-v369-local/v369_local_result.json`), 라이브 **35/35 PASS**(`_build/tests/v369_live_check_2026_12_25.py`, 결과 `downloads/singo-v369/v369_live_result.json`): 13페이지+자산 200, 라이브 `/fortune/`·`/chinese/`·`/study/`·`/arduino/`·`/`·`/info/` 가 로컬 빌드와 바이트 동일, 13페이지 × 360px 서랍 열림·168px·12항목·활성 표시·배경 덮음, 320/390px 서랍 156/168px·넘침 0, `/fortune/` 320~1280px 5폭 한 줄·잘림 0·겹침 0·넘침 0·바 화면 하단 고정·안쪽 1100px 가운데·터치 높이 50px, 탭 6개 전환·사주 계산(2,957자)·토정비결·궁합·길일·타로 뒤집기·별자리 결과 렌더, 앱형 3페이지 외부 요청 0·서랍 이동·재렌더(중국어)·뒤로가기(공부계획 탭 유지)·아두이노 3탭, 헤더 겹침 0·한 줄, 서비스 워커 `singo-v3.69`+`chinesewords-v1.5.5`+`study-v1.3.1`+`arduino-v1.1.1` 활성.
- **스크린샷(`/workspace/downloads/singo-v369/`)** — `01_운세_하단컬러탭_360.png` · `02_운세_PC_1280.png` · `03_중국어_서랍열림_360.png` · `04_아두이노_서랍열림_360.png` (+ `05_공부계획_서랍열림_360.png`, `v369_live_result.json`; 로컬 컷·결과는 `downloads/singo-v369-local/`).
- **남은 주의** — 재방문자는 루트 캐시 `singo-v3.69`·각 앱 캐시가 활성화된 다음 방문부터 새 화면을 봅니다(중국어는 캐시 우선 SW라 `chinesewords-v1.5.5` 로 올려야 새 HTML을 받음). `/handwriting/font/` 는 `/handwriting/` 안 iframe 전용 내장 앱이라 별도 서랍을 넣지 않았습니다. 안드로이드 실기기 제스처 바 간격·터치감은 사용자 확인 몫입니다.

## 3.51 (2026-12-25) ⚡ 아두이노 개발 도구(`/arduino/`) v1.1 — 40종 올인원(31~40번 10종 추가) · 부품 재고·BOM 저장 키 `/privacy/` 추가 · 약관 40종 (데이터·캐시 v3.67)

`아두이노 개발 도구 v1.1` 오프라인 단독 HTML(`downloads/아두이노-개발도구-v1.1.html`, 543,062 B, SHA-256 `12bb1857…1905`)로 **`singo.kr/arduino/`**를 갱신하고 **v3.67**로 배포했습니다(사이트 커밋 `6cdc638`, GitHub Pages `built` 2026-12-25T08:30:49Z).

- **`/arduino/` 아두이노 개발 도구 v1.1 (40종)** — 앱 기능·화면·데이터는 원본 그대로(30종 → **40종**: 도구 탭 **31장** + 참고 탭 **9장**), `const BUILD = '1.1'`, 하단 탭 3개(홈·도구·참고) 유지. 새로 들어간 31~40번: 31 SMD 저항·커패시터 코드 판독, 32 선형 레귤레이터 발열 계산, 33 WS2812/네오픽셀 전력·메모리, 34 NTC 써미스터 LUT, 35 PCB 패턴 폭(IPC-2221), 36 서보·스텝모터 펄스, 37 프로젝트 핀 충돌 검사기, 38 UART/I2C/SPI 바이트 프레임 디코더, 39 ADC 오차·노이즈·이동평균 시뮬레이터, 40 내 부품·BOM & 프로젝트 체크리스트.
  - **← singo.kr 복귀 링크·독립 PWA 그대로** — 상단 바 `← singo.kr`(≤480px 아이콘 34px, ≤360px 30px, 480px 초과 라벨), 설정 시트 맨 아래 `← singo.kr로 돌아가기`, `arduino/manifest.webmanifest`(start_url·scope·id `/arduino/`, short_name `아두이노 도구`, 이름·설명 `40종`), `arduino/sw.js` **`arduino-v1.1.0`**(`arduino-*` 캐시만 정리 — 옛 `arduino-v1.0.0` 삭제, `/arduino/` 범위만 처리). 아이콘 4종은 v1.0과 동일하게 유지.
  - 머리 메타: 제목 `아두이노 개발 도구 — 핀맵·회로 계산·코드 40종 | singo.kr`, 설명·OG/Twitter·JSON-LD `WebApplication` **40종**. 외부 스크립트·스타일·요청 0(`fetch`·`XMLHttpRequest`·`sendBeacon` 0), GA4 없음, 이메일·휴대폰·주민번호·API 키·계정 식별값 0(16진수 예시 `01030000000AC5CD`는 전화번호 아님).
  - 빌드: `_build/build_arduino.py`(원본 SHA-256 확인, 치환 6곳 정확히 1회 매치, 도구 40종 레지스트리·`BUILD = '1.1'`·`arduino_tool.v1.inventory` 검사) → `arduino/index.html` **547,160 B** · `sw.js` 2,259 B · `manifest.webmanifest` 1,292 B.
- **`/privacy/`** — 제2조 기기 내 저장 표의 아두이노 행을 **`아두이노 개발 도구 설정·기록·부품 재고`**로 넓히고 **`arduino_tool.v1.inventory`**(내 부품 재고 카테고리·이름·규격·수량·단가·최소재고, 프로젝트별 BOM·예산·배선·검수 체크리스트) 키를 추가(**키 4종 → 5종**). 제1조 서술에도 부품 재고·BOM·체크리스트 추가. 데이터 행 16 유지, 「기기 안에만 저장되고 서버로 전송되지 않으며 GA4 없음」·시행일 2026년 12월 25일 유지.
- **`/terms/`** — 제2조 서비스 항목의 아두이노 개발 도구 **`30종` → `40종`**으로 갱신하고 새 도구(SMD 코드 판독·레귤레이터 발열·WS2812 전력·NTC LUT·PCB 패턴 폭·서보/스텝모터·핀 충돌 검사·바이트 프레임 디코더·ADC 오차 시뮬레이터·내 부품 재고·프로젝트 BOM·체크리스트)와 저장 범위를 기재, 제4조 참고용 고지에 `부품 재고/BOM` 추가. 시행일 2026년 12월 25일 유지.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.67'`(전용 5경로 `/chinese/`·`/idiom/`·`/car/`·`/study/`·`/arduino/` 우회 유지, 정리는 `singo-*`만), `data.json` `site.version` 3.66 → **3.67**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 3.67. 전용 워커 5종(`arduino-v1.1.0`·`study-v1.3`·`idiom-v1.0.0`·`chinesewords-v1.5.4`·`car-v1.0.0`). 서랍 12항목·168px 슬림·상단 바로가기 4개는 손대지 않아 그대로.
- **검증** — 로컬 **88/88 PASS**(`_build/tests/v367_local_check_2026_12_25.py`, 결과 `downloads/singo-arduino-v11-local/v367_local_result.json`), 라이브 **68/68 PASS**(`_build/tests/v367_live_check_2026_12_25.py`, 결과 `downloads/singo-arduino-v11-live/v367_live_result.json`): 13페이지+자산 200, 라이브 `/arduino/` 547,160 B = 로컬 빌드와 바이트 동일, 10페이지 서랍 12항목·폭 168px·잘림 0·360×640 한 화면, 320~1440px 19폭 × 10페이지 상단 바 1줄·겹침 0, `/arduino/` **40개 기능(`#/t/*`) 전부 진입**·JS 오류 0·외부 요청 0, 도구 탭 31·참고 탭 9, 홈·도구 320~1280px 넘침 0·상단 바 겹침 0·`← singo.kr` 노출, localStorage 5키(설정·최근·즐겨찾기·계산이력·**부품 재고 `inventory`** — 예시 부품 9종·프로젝트 1·체크리스트 8 저장 확인) → 설정 `초기화`로 전부 삭제, `← singo.kr` 복귀·서랍→`/arduino/` 이동, 캐시 6종 공존(`singo-v3.67` + 전용 5종)·옛 `singo-v3.66`·`arduino-v1.0.0`만 정리·`/arduino/`는 `/arduino/sw.js` 제어·오프라인 새로고침·온라인 새로고침 2회 정상, `/terms/`·`/privacy/` 360·1280px 넘침·코드 잘림 0.
- **스크린샷(`/workspace/downloads/singo-arduino-v11-live/`)** — `01_메인_서랍_아두이노_360.png` · `02_아두이노_첫화면_360.png` · `03_아두이노_도구_360.png` · `04_아두이노_PC_1280.png` + `05_privacy_arduino_row_360.png` · `06_terms_services_360.png` · `v367_live_result.json` (로컬 컷·결과는 `downloads/singo-arduino-v11-local/`).
- **남은 주의** — 재방문자는 `/arduino/`가 `arduino-v1.1.0` 캐시로 바뀌고 루트 캐시가 `singo-v3.67`로 활성화된 다음 방문부터 새 버전을 봅니다(HTML 네트워크 우선). `/arduino/` 설정·부품 재고·BOM은 그 기기·그 브라우저의 `localStorage`에만 저장됩니다. 실기기 PWA 홈 화면 추가·덮어 설치 확인은 사용자 몫입니다.

## 3.50 (2026-12-25) 🔌 아두이노 개발 도구(`/arduino/`) v1.0 — 학습도구 서랍에 아두이노 추가 · 약관 `19종` 정정 · 개인정보 저장 표·sitemap (데이터·캐시 v3.66)

`아두이노 개발 도구 v1.0` 오프라인 단독 HTML(`downloads/아두이노-개발도구-v1.0.html`, 406,624 B, SHA-256 `c89e63ca…9b9edb`)을 **`singo.kr/arduino/`**에 배포하고, 전 페이지 서랍(`학습도구`)에 **`아두이노`**를 추가했습니다(사이트 커밋 `1e8937c`, GitHub Pages `built` 2026-12-25T08:04:28Z).

- **`/arduino/` 아두이노 개발 도구 v1.0** — 앱 기능·화면·데이터는 원본 그대로(30종: 핀맵·파손 방지 15규칙·배선도·스펙 비교·문법·I2C 맵·SPI·코드조각·드라이버 / 전원·LED 저항·레벨 변환·배터리·2점 보정·I2C 풀업·모터·비동기/AVR·ESP32 타이머·버튼·FSM·비트·CRC·CLI·시리얼·BLE·JSON·FreeRTOS·파티션·딥슬립·저항 색따). `const BUILD = '1.0.0'`, 하단 탭 3개(홈·도구·참고), 도구 탭 21장·참고 탭 9장.
  - **← singo.kr 복귀 링크**(`/study/`·`/chinese/` 앱형 패턴): 상단 바 오른쪽 `← singo.kr`(≤480px 아이콘 34px, ≤360px 30px, 480px 초과 라벨 포함), 설정 시트 맨 아래 `← singo.kr로 돌아가기`. 앱 자체가 52px 상단 바+하단 3탭 고정 셸이라 singo 서랍 헤더는 넣지 않고 `/study/`·`/chinese/`처럼 앱 헤더를 유지했습니다(사이트 다른 10페이지는 서랍 헤더 그대로).
  - **독립 PWA**: `arduino/manifest.webmanifest`(start_url·scope·id `/arduino/`, short_name `아두이노 도구`, 아이콘 `/arduino/icon-*.png` 3종), `arduino/sw.js` **`arduino-v1.0.0`**(`arduino-*` 캐시만 정리, `/arduino/` 범위만 처리 — HTML 네트워크 우선·오프라인 폴백), `apple-touch-icon.png`(180). 아이콘 4종은 APK 런처 아이콘과 같은 청록 MCU 칩 도안을 `build_arduino.py`가 PIL로 생성.
  - 머리 메타: 제목 `아두이노 개발 도구 — 핀맵·회로 계산·코드 30종 | singo.kr`, 설명·canonical(`https://singo.kr/arduino/`)·OG/Twitter·JSON-LD `WebApplication`·manifest/apple 링크·`/arduino/sw.js` 등록.
  - **개인정보 점검**: `arduino/index.html`·`manifest.webmanifest`·`sw.js`에서 이메일·휴대폰·주민번호·API 키·계정 식별값 0. **GA4 없음, 외부 스크립트·스타일·요청 0**(`fetch`·`XMLHttpRequest`·`sendBeacon` 0). `localStorage` 키는 **`arduino_tool.v1.settings`·`arduino_tool.v1.favorites`·`arduino_tool.v1.recent`·`arduino_tool.v1.calcHistory`** 4종이며 서버 전송이 없습니다.
  - 빌드: `_build/build_arduino.py`(원본 SHA-256 확인, 치환 6곳 정확히 1회 매치) → `arduino/index.html` **410,490 B** · `sw.js` 2,259 B · `manifest.webmanifest` 1,110 B · `icon-192.png`·`icon-512.png`·`icon-maskable-512.png`·`apple-touch-icon.png`.
- **서랍 메뉴(v3.66)** — `_build/menu_drawer.py` 학습도구 그룹에 **`아두이노`(`/arduino/`, 🔌)** 추가: `신고·민원 → 정보검색 → 생활도구 → 만년필 → 손글씨 → 자동차 → 학습도구(중국어 · 고사성어 · 공부계획 · 아두이노) → 운세`(12항목). 템플릿 5곳 + `build_policy.py` HEADER 갱신 후 10페이지 재빌드. 168px 슬림 폭·상단 바로가기 4개·`space-evenly` 유지, **360×640에서 `운세` bottom 447.8px** — 12줄 모두 스크롤 없이 한 화면.
- **`/terms/`** — 제2조 생활도구 **`18가지` → `19종`으로 정정**, 제1조 목적·적용 페이지 목록(`/arduino/` 포함 13개)·제2조 서비스 항목(아두이노 개발 도구)·제4조 참고용 고지 추가. 시행일 `2026년 12월 25일` 유지.
- **`/privacy/`** — 제2조 기기 내 저장 표에 **`아두이노 개발 도구 설정·기록` 행 추가**(키 `arduino_tool.v1.settings`·`arduino_tool.v1.favorites`·`arduino_tool.v1.recent`·`arduino_tool.v1.calcHistory`, **기기 안에만 저장·서버 전송 없음·GA4 없음**; 데이터 행 15 → **16**), 제1조·제3조의 **GA4 미사용 페이지** 목록에 추가, 삭제 방법(`아두이노 개발 도구 설정의 초기화`) 추가. 시행일 `2026년 12월 25일` 유지.
- **`sitemap.xml`** — **`/arduino/`(lastmod 2026-12-25)** 추가, 13 URL 중복·누락 0.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.66'`(`/chinese/`·`/idiom/`·`/car/`·`/study/`·`/arduino/` 우회 유지, 정리는 `singo-*`만), `data.json` `site.version` 3.65 → **3.66**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 버전 갱신. 전용 워커 5종(`idiom-v1.0.0`·`chinesewords-v1.5.4`·`car-v1.0.0`·`study-v1.3`·`arduino-v1.0.0`) 유지.
- **검증** — 로컬 **88/88 PASS**(`_build/tests/v366_local_check_2026_12_25.py`), 라이브 **68/68 PASS**(`_build/tests/v366_live_check_2026_12_25.py`): 13페이지+자산 200, 10페이지 서랍 12항목·폭 168px·잘림 0, 360×640 한 화면, 320~1440px 19폭 × 10페이지 상단 바 1줄·겹침 0, `/arduino/` 30개 기능 전부 진입·JS 오류 0·외부 요청 0, 홈·도구 320~1280px 넘침 0·상단 바 겹침 0, localStorage 4키 기록→설정 `초기화` 삭제, `← singo.kr` 복귀·서랍→`/arduino/` 이동, 캐시 6종 공존(`singo-v3.66` + 전용 5종)·이전 `singo-v3.65`만 정리·`/arduino/`는 `/arduino/sw.js` 제어·오프라인 새로고침·온라인 새로고침 2회 정상, `/terms/`·`/privacy/` 360·1280px 넘침·잘림 0, 라이브 `/arduino/` 로컬 빌드와 바이트 동일.
- **스크린샷(`/workspace/downloads/singo-arduino-live/`)** — `01_메인_서랍_아두이노_360.png` · `02_아두이노_첫화면_360.png` · `03_아두이노_도구_360.png` · `04_아두이노_PC_1280.png` + `05_privacy_arduino_row_360.png` · `06_terms_services_360.png` · `v366_live_result.json` (로컬 컷·결과는 `downloads/singo-arduino-local/`).
- **남은 주의** — 재방문자는 루트 캐시가 `singo-v3.66`로 활성화된 다음 방문부터 새 서랍(아두이노)을 봅니다(HTML 네트워크 우선). `/arduino/`의 설정·기록은 그 기기·그 브라우저의 `localStorage`에만 저장됩니다. 실기기 PWA 홈 화면 추가는 사용자 확인이 남아 있습니다. 루트 `manifest.json` 설명의 `생활도구 18가지`는 이번 범위 밖이라 그대로 두었습니다.

## 3.49 (2026-12-25) 📝 약관·개인정보 저장 항목 표 보강 — 공부계획·중국어·고사성어·자동차 도감 · `sitemap.xml`에 `/idiom/` 추가 (데이터·캐시 v3.65)

`/terms/`·`/privacy/`의 기기 내 저장(localStorage) 안내와 `sitemap.xml`의 누락 경로를 정리하고 **v3.65**로 배포했습니다(사이트 커밋 `d29ee8c`, GitHub Pages `built` 2026-12-25T04:34:45Z).

- **`/privacy/` 제2조 기기 내 저장 표 — 4행 추가(항목 11 → 15)**, 키는 모두 실제 소스에서 확인:
  - **중국어 단어장** — 프로필·학습 진도·즐겨찾기·오답·내 단어·저장 문장·통계·출석·표시 설정·한시 즐겨찾기 — 키 `chinesewords.v1`
  - **고사성어 내 성어장·학습 기록** — 내 성어장·오답 횟수·복습 일정·진행 위치·출석 날짜·표시 설정 — 키 `idiom.fav.v1`·`idiom.wrong.v1`·`idiom.srs.v1`·`idiom.srs.cursor.v1`·`idiom.visit.v1`·`idiom.settings.v1`
  - **자동차 도감 즐겨찾기·보기 설정** — 즐겨찾기한 명차·제조사·기술·용어·글자 크기 단계·다크 모드 — 키 `carwiki.v1`(다크 모드는 `singo.theme.v1`에도 저장)
  - **공부계획** — 프로필·할 일·시간표·뽀모도로 기록·시험·수행평가·교재·오답·암기장·성적·보상·부모님 잠금 숫자(PIN, 해시) — 키 `studymate.v1`. 기기 안에만 저장·서버 전송 없음·**GA4 없음**
  - 제1조에 4개 페이지의 처리 설명, 제2조 삭제 방법·주의 문구에 `중국어 단어장·공부계획 전체 초기화`·`고사성어 오답노트 비우기`·`자동차 도감 즐겨찾기 해제` 추가, 제3조에 `공부계획·중국어 단어장·자동차 도감 페이지에는 GA4를 싣지 않습니다` 명시(고사성어는 다른 페이지와 같은 GA4 사용, 기록은 기기 안에만 저장). 본문에 측정 ID·개인정보 추가 없음.
- **`/terms/`** — 제1조 목적·적용 페이지 목록에 `/chinese/`·`/idiom/`·`/car/`·`/study/` 포함(12개 페이지), 제2조 서비스 내용에 중국어 단어장·고사성어·자동차 도감·공부계획 4항목 추가, 제4조에 학습·참고용 정보·성적 미보장 고지 추가.
- **시행일** — `/terms/`·`/privacy/` 모두 `2026년 12월 25일`로 갱신(약관의 만년필 도감 확인 시점 `2026년 12월 18일`은 자료 기준일이라 유지).
- **`sitemap.xml`** — 빠져 있던 **`/idiom/`(lastmod 2026-12-24)** 추가, `/terms/`·`/privacy/` lastmod `2026-12-25`로 갱신. `/`·`/info/`·`/life/`·`/fortune/`·`/handwriting/`·`/pen-ink/`·`/chinese/`·`/idiom/`·`/car/`·`/study/`·`/terms/`·`/privacy/` **12개 URL 중복·누락 0**, XML 파싱 유효.
- **버전·캐시** — 루트 `sw.js` `VERSION = 'singo-v3.65'`(전용 `/chinese/`·`/idiom/`·`/car/`·`/study/` 우회 유지, 정리는 `singo-*`만), `data.json` `site.version` 3.64 → **3.65**(updated 2026-12-25), `build.py` 재빌드로 `index.html`·`info/index.html` inlineData 버전 갱신. `build_policy.py` 수정 후 `terms/index.html` 37,334 B · `privacy/index.html` 38,484 B. 전용 워커 4종(`idiom-v1.0.0`·`chinesewords-v1.5.4`·`car-v1.0.0`·`study-v1.3`) 유지.
- **검증** — 로컬 **26/26 PASS**(`_build/tests/v365_local_check_2026_12_25.py`), 라이브 **21/21 PASS**(`_build/tests/v365_live_check_2026_12_25.py`): 12페이지+`sitemap`·`sw.js`·`data.json` 모두 200, sitemap 12 URL·lastmod, 표 4행·키 9종, 시행일, 측정 ID 0, `/terms/`·`/privacy/` 360px·1280px JS 오류 0·가로 넘침 0·표/키 잘림 0, SW 캐시 5종 공존(`singo-v3.65`+전용 4종), `/privacy/` 오프라인 새로고침 정상.
- **스크린샷(`/workspace/downloads/singo-policy-live/`)** — `01_main_360.png` · `02_privacy_table_360.png` · `03_privacy_new_rows_360.png` · `04_terms_services_360.png` · `05_privacy_1280.png` · `v365_live_result.json` (로컬 컷·결과는 `downloads/singo-policy-local/`).
- **남은 주의** — 재방문자는 루트 캐시가 `singo-v3.65`로 활성화된 다음 방문부터 새 문구를 봅니다(HTML 네트워크 우선).

## 3.48 (2026-12-25) 📝 공부계획(`/study/`) — 공부메이트 v1.3 · 학습도구 서랍에 공부계획 추가 · 캐시 singo-v3.64 / study-v1.3

`공부메이트 v1.3`(PWA 판, `downloads/공부메이트-PWA-v1.3.zip`)을 **`singo.kr/study/`**에 **`공부계획`**으로 배포하고, 전 페이지 서랍(`학습도구`)에 항목을 추가했습니다(사이트 커밋 `a257b09`, GitHub Pages `built` 2026-12-25T04:22:52Z).

- **`/study/` 공부계획(공부메이트 v1.3)** — 앱 기능은 그대로: 오늘(목록 | 주간 시간표 | 월간 달력 · 프로필 전환 · 오늘 할 일), 타이머(뽀모도로), 시험·교재(D-day·수행평가·교재·오답·암기장·성적), 통계, 설정(프로필·테마·시험 D-14 집중 모드·PIN·JSON 백업/동기화 코드·예시 데이터/초기화). A4 인쇄/PDF, 시간표 프리셋(학기중·방학·시험기간), 외부 라이브러리·외부 요청·GA4 **0**, 100% 오프라인. 데이터는 브라우저 `localStorage('studymate.v1')`에만 저장.
  - **← singo.kr 복귀 링크**(`/chinese/` 패턴): 상단 바 `← singo.kr`(≤480px 아이콘 34px, ≤360px 30px, 480px 초과 라벨 포함), 설정 맨 아래 `← singo.kr로 돌아가기`, PC 가로(≥900px) 사이드바 하단 `← singo.kr`.
  - **독립 PWA**: `study/manifest.json`(start_url·scope·id `/study/`, short_name `공부계획`, 아이콘 `/study/icon-*.png` 3종 + apple-touch-icon), `study/sw.js` **`study-v1.3`**(`study-*` 캐시만 정리, `/study/` 범위만 처리 — HTML 네트워크 우선·나머지 저장본 우선).
  - 머리 메타: 제목 `공부계획 — 중·고등 공부관리 (할 일·시간표·뽀모도로·시험·성적) | singo.kr`, 설명·canonical(`https://singo.kr/study/`)·OG/Twitter·JSON-LD `WebApplication`.
  - **개인정보 점검**: `study/index.html`·`manifest.json`·`sw.js`에서 이메일·휴대폰·주민번호·API 키·계정 식별값 0. 기본 프로필은 `중등 1`·`중등 2`·`고등 1`(일반 이름), 예시 데이터도 일반 내용(학교 수업·수학 학원 등)만.
- **서랍 메뉴(v3.64)** — `_build/menu_drawer.py` 학습도구 그룹에 **`공부계획`(`/study/`, 📝)** 추가: `신고·민원 → 정보검색 → 생활도구 → 만년필 → 손글씨 → 자동차 → 학습도구(중국어 · 고사성어 · 공부계획) → 운세`(11항목). 템플릿 5곳·`build_policy.py` HEADER를 `patch_drawer_v362_2026_12_24.py`로 다시 만들고 10페이지 재빌드(`build.py`·`build_life`·`build_saju`·`build_handwriting`·`build_penink`·`build_policy`·`build_idiom`·`build_car --singo`). 168px 슬림 폭·`space-evenly` 상단 바·설명 0·푸터 0 유지, 360×640에서 `운세` bottom **419.2px** — 11줄 모두 스크롤 없이 한 화면.
- **서비스 워커·버전** — 루트 `sw.js` `VERSION = 'singo-v3.64'`, `/study/` 요청 우회(정리는 `singo-*`만). `data.json` `site.version` 3.63 → **3.64**·`updated` 2026-12-25, `sitemap.xml`에 `/study/`(2026-12-25) 추가. `/assets/singo-drawer.js` 주석만 v3.64. 기존 `/chinese/`(`chinesewords-v1.5.4`)·`/idiom/`(`idiom-v1.0.0`)·`/car/`(`car-v1.0.0`) 워커·캐시는 그대로 — 라이브에서 5종 캐시(`singo-v3.64`·`study-v1.3`·`chinesewords-v1.5.4`·`idiom-v1.0.0`·`car-v1.0.0`) 분리 공존 확인.
- **빌드** — `_build/build_study.py`(zip SHA-256 `db81e933…62b0`, 치환 9곳 정확히 1회 매치) → `study/index.html` **343,733 B** · `study/sw.js` 2,225 B · `study/manifest.json` 1,014 B · `study/icon-192.png`·`icon-512.png`·`icon-maskable-512.png`·`apple-touch-icon.png`. 변경 파일 21개(수정 14 + 신규 `study/` 7).
- **검증** — 로컬 **80/80 PASS**(`_build/tests/v364_local_check_2026_12_25.py`): 12페이지 360px 로드·JS 오류 0, 10페이지 서랍 11항목·폭 168px·잘림 0, 360×640 한 화면, 320~1440px 19폭 × 10페이지 상단 바 1줄·겹침 0, `/study/` 320/360/390/768/1280px 넘침 0·상단 바 겹침 0·복귀 링크, 탭 5개·주간 시간표·월간 달력·프로필 전환·외부 요청 0, `← singo.kr`·서랍 링크 이동, 캐시 공존·오프라인 새로고침·온라인 새로고침 2회. 라이브 **60/60 PASS**(`_build/tests/v364_live_check_2026_12_25.py`): 27개 URL 200, 12페이지 × 320/360/768/1280px 회귀 0, `/study/` 기능·외부 요청 0, SW 5종 공존·오프라인 열림.
- **스크린샷(`/workspace/downloads/singo-study-live/`)** — `01_메인_서랍_공부계획_360.png` · `02_공부계획_첫화면_360.png` · `03_공부계획_주간시간표_360.png` · `04_공부계획_PC_1280.png` + `01b_메인_상단바_360.png` · `01c_메인_서랍_1280.png` · `05_공부계획_월간달력_360.png` · `06_공부계획_설정_복귀링크_360.png` · `07_공부계획_주간시간표_1280.png` · `01_메인_서랍_공부계획_360x640.png` · `v364_live_result.json` (로컬 컷·결과는 `downloads/singo-study-local/`).
- **남은 주의** — 재방문자는 루트 캐시가 `singo-v3.64`로 활성화된 다음 방문부터 새 서랍을 봅니다(HTML 네트워크 우선). `/study/` 기록은 **그 기기·그 브라우저의 localStorage에만** 저장되고 서버 동기화가 없으므로, 다른 기기와 나누려면 앱 설정의 JSON 백업/동기화 코드를 씁니다. `/study/`에는 GA4를 넣지 않았고, `/terms/`·`/privacy/` 저장 항목 표에 `공부계획`을 추가할지는 사용자 확인이 남습니다. 실기기 PWA 설치·홈 화면 추가·Android 인쇄/PDF는 실기기 확인 몫입니다.

## 3.47 (2026-12-24) 🚗 자동차 도감(`/car/`) v1.0 — 역사·기술·제조사·명차·용어·출처 · 상단 바로가기 균등 배치·서랍 168px 슬림화 (데이터·캐시 v3.63)

사용자가 요청한 **자동차 종합 도감**(`projects/car_encyclopedia/` 데이터 패키지 v1.0)을 **① `singo.kr/car/` 라이브 ② 오프라인 단독 HTML ③ 안드로이드 APK(`com.yenuri.carwiki`)** 세 가지로 완성·배포하고, 실기기 스크린샷 피드백(상단 메뉴 간격·서랍 우측 여백)을 함께 반영했습니다(사이트 커밋 `418e2fe`, 후속 수정 `079129a`, GitHub Pages `built`).

- **`/car/` 자동차 도감 v1.0** — 첫 화면: 제목 + 즐겨찾기★·글자 크기(가→가+→가++)·다크 모드 토글 + **통합 검색**(시대·제조사·명차·기술·용어·연표·기타 브랜드, **초성** `ㅎㄷ`→현대·`ㅍㄹㅅ`→포르쉐) → **오늘의 자동차 역사** 카드(날짜 시드 121개 이야기 · 다른 이야기 · 이 시대 보기) → 하단 5탭.
  - **역사**: 8시대 카드(펼치면 시대 사건 4건) · 연표 **세계 64 / 한국 25** 토글 · 그룹 계보 **23**.
  - **기술**: 서브탭 **기술 축 49**(9개 축 커스텀 시트 필터 + 축 설명, 마일스톤마다 `⚠ 흔한 오해` 박스·기술 사진 10장) / **SAE 자율주행 Level 0~5** / **흔한 오해 49** 모아보기(누르면 해당 기술로 이동).
  - **제조사**: **50곳**(국가·그룹 커스텀 시트 필터) — 로고 **49/50**(워드마크 6 배지, 알파 로메오는 `AR` 텍스트 배지 + 미수록 안내) · 상세 모달(로고 변천사 3단계·상징 의미·흔한 오해·전환점·대표 모델·이 제조사의 명차 교차 링크·로고 라이선스/저작자/원본 링크·상표권 안내) · 기타 브랜드 62곳.
  - **명차**: **60대 사진 60/60**(시대·국가·분류 6묶음 커스텀 시트 필터) · 상세 모달(큰 사진→라이트박스, 핵심 의의, 제원 5행, **제조사·같은 시대 기술 교차 링크**, 사진 저작자/라이선스/원본 파일 링크, 출처, 즐겨찾기).
  - **용어·출처**: 용어집 **39** + 보기 설정(가/가+/가++·라이트/다크) / **라이선스·출처**(`meta.trademark_notice` 상표권 안내·라이선스 요약 4종·**이미지 크레딧 119건** 종류별 필터·교차검증 출처 28·위키백과 문서 111) / ★ 즐겨찾기. 모든 탭 하단에도 상표권 안내·라이선스 주의·면책 문구 상시 표시.
  - 공통: `100dvh flex` 셸 + `<main>` 독립 스크롤, 네이티브 `<select>` 없이 `max-height:55vh` 커스텀 시트, 모든 이미지에 라이선스·저작자·원본 링크(카드 한 줄+상세/라이트박스), `localStorage('carwiki.v1')`(즐겨찾기·글자 크기·다크 모드, 사이트 테마 `singo.theme.v1`과 동기), **외부 라이브러리·외부 요청 0**(사이트 머리 아이콘 2종도 인라인 SVG 마스크).
  - 이미지 최적화: 원본 16.9MB → **3.57MB** — 사진 70장 가로 720px WebP(q70), 로고 49개(SVG 41종 Chromium 래스터화·PNG 8종) 최대 변 420px 투명 WebP. 이미지 경로는 데이터에서 모두 `.webp`로 치환.
  - 빌드: `_build/build_car.py`(+`car.template.html`·`car.css`·`car.js`) → `car/index.html` 354,427 B · `car.css` 45,153 B · `car.js` 60,702 B · `car/images/**` 119개 3,739,616 B · `car/sw.js`(**`car-v1.0.0`**) · `car/manifest.json` · `car/icons/*` 4종 (전체 4.4MB). `menu_drawer.py` DRAWER에 `자동차`(`/car/`) 추가 — 순서 `신고·민원 → 정보검색 → 생활도구 → 만년필 → 손글씨 → 자동차 → 학습도구(중국어·고사성어) → 운세`.
  - 서비스워커: 루트 `sw.js` `VERSION = 'singo-v3.63'`, `/car/` 요청 우회(정리는 `singo-*`만). `/car/sw.js`는 `car-*`만 정리하고 `/car/` 범위로 등록 — `/idiom/sw.js`(`idiom-v1.0.0`)·`/chinese/sw.js`(`chinesewords-v1.5.4`)와 독립 공존. `sitemap.xml`에 `/car/` 추가.
- **v3.63 상단 바·서랍 피드백 반영** —
  - **상단 바로가기 균등 배치**: `.site-nav { flex:1 1 auto; justify-content: space-evenly; }` — 360px 기준 `singo.kr` 로고·4개 바로가기·`☰` 사이 간격 **21 / 17 / 17 / 17 / 21px**(좌우 대칭), 1280px **88.7 / 82.7×3 / 88.7px**.
  - **모바일 `☰` 아이콘 버튼**: ≤480px에서 `.mt-lb` 숨김·32px(≤400px 30px·≤335px 28px), `aria-label="전체 메뉴 열기"` 유지.
  - **서랍 슬림화**: `.site-drawer` 폭 `min(210px,62vw)` → **`min(168px, 48vw)` · `min-width: 156px`**(360·390px 168px, 320px 156px). 항목 padding `7px 7px`·gap 7px·하위 들여쓰기 13+4px로 맞춰 잘림 0.
  - **자동차 추가 후 360×640**: 메뉴 10줄(학습도구 펼침) `운세` bottom **390.6px** — 스크롤 없이 한 화면(가용 높이 562px), 가로 넘침 0.
- **검증** — **로컬 62/62 PASS**·**라이브 62/62 PASS**(`projects/carwiki/tools/verify_web.py --mode local|live`, Playwright 360×780): 데이터(8시대·64+25·49기술·SAE 6·50제조사·로고 49·60명차·39용어·크레딧 119), 검색(포르쉐 16건·초성 ㅎㄷ 180건·다중어·없음 안내), 필터 시트(높이 429px=55vh), 명차 사진 60/60·로고 49/49·기술 사진 10/10 로드, **0 외부 요청**·JS 오류 0, 320~1440px×5탭 넘침 0, 다크·가++·즐겨찾기·`__cwBack`·모달 스크롤 초기화, 360px 상단바 균등 간격·서랍 10항목·자동차 클릭 이동. 전 10페이지 × 16폭(320~1440px) 헤더 스윕 **0 FAIL**. **오프라인 단독 HTML 13/13 PASS**(`downloads/자동차도감-v1.0.html` 5,447,627 B — 이미지 119장 data URL 디코드 119/119·외부 요청 0·file:// 동작), **APK assets 11/11 PASS**.
- **산출물** — `/workspace/downloads/자동차도감-v1.0.html`(5,447,627 B) · `자동차도감-v1.0-debug.apk`(4,848,187 B, `com.yenuri.carwiki` v1.0.0, 권한 0, 디버그 서명 `f794bb70…cffcc0`) · `자동차도감-AndroidProject-v1.0.zip` · 라이브 스크린샷 `/workspace/downloads/singo-car-live/`(아래 목록).
- **스크린샷(`downloads/singo-car-live/`)** — `01_메인_상단바_균등간격_360.png` · `01_메인_서랍_자동차추가_360.png` · `01b_메인_서랍_1280.png` · `02_자동차_첫화면_360.png` · `02b_초성검색_360.png` · `02c_검색_360.png` · `03_자동차_역사_연표_360.png` · `03b_한국자동차사_360.png` · `04_자동차_제조사_로고_360.png` · `05_자동차_명차_상세_360.png` · `06_자동차_기술_SAE_360.png` · `07_자동차_1280.png` · `07b_다크모드_360.png` · `07c_제조사_1280.png` · `07d_명차_1280.png` + `verify_live.json`·`verify_local.json`·`verify_offline.json`·`verify_apk.json`.
- **남은 주의** — 재방문자는 루트 캐시가 `singo-v3.63`으로 활성화된 다음 방문부터 새 헤더·서랍·`/car/`를 봅니다(HTML 네트워크 우선). APK 실기기 설치·터치·외부 링크가 기본 브라우저로 열리는지·뒤로가기는 사용자 확인이 남았습니다. 데이터 사건은 연 단위만 있어 ‘오늘의 자동차 역사’는 날짜 시드 순환입니다.

## 3.46 (2026-12-24) ✂️ 서랍 메뉴 슬림화 · 설명 문구·하단 푸터 제거 · 상단 바로가기에 `만년필` 추가 (데이터·캐시 v3.62)

사용자 피드백 4가지(메뉴 트리 우측 공간 낭비 · 상하 간격 낭비 · 메뉴별 설명 삭제 · 서랍 최하단 설명 삭제)와 방향 정정("만년필을 빼라는 게 아니라 그대로 두고 메인 화면 상단에 표시하라는 거")을 반영해 `singo.kr` 전 9페이지의 상단 바와 `☰ 전체` 서랍을 다듬어 라이브 배포했습니다(커밋 `c12fccc`).

- **상단 바로가기 4개** — 기존 3개(`신고/민원`·`정보검색`·`생활도구`) 뒤에 **`만년필`(`/pen-ink/`)을 4번째**로 추가: `singo.kr` 로고 + `신고/민원 · 정보검색 · 생활도구 · 만년필` + 우측 `☰ 전체`. 320~1440px 17개 폭 × 9페이지 모두 1줄·겹침 0·가로 넘침 0·글자 잘림 0(높이 ≤760px 50px, >760px 54px). 좁은 화면 글자: ≤480px 12px → ≤360px 12px·패딩 2px → ≤335px 11.8px·`☰` 아이콘만(라벨 숨김). 큰 글씨 모드에서도 1줄.
- **서랍 7항목 유지(만년필 포함, 사용자 지정 순서)** — ①신고·민원 `/` ②정보검색 `/info/` ③생활도구 `/life/` ④**만년필 `/pen-ink/`** ⑤손글씨 `/handwriting/` ⑥학습도구(접이식: 중국어 `/chinese/`·고사성어 `/idiom/`) ⑦운세 `/fortune/`. `/pen-ink/` 페이지·URL 직접 접근은 그대로.
- **메뉴별 설명 문구 전부 삭제** — `상황별 신고처·민원 기관`, `기관·생활 정보 검색`, `날짜·계산·변환 도구 19가지`, `만년필·잉크 도감`, `손글씨 분석·글꼴만들기`, `HSK 단어·문장·한시·퀴즈`, `사자성어 도감`, `사주·타로·별자리` 등 `.sd-tx small` 보조 문구와 상단 바로가기 `title` 툴팁을 HTML·CSS에서 제거해 `[아이콘] 메뉴명` 1줄만 남겼습니다(서랍 안 설명 문구 0건). 서랍 검색창 placeholder는 슬림 폭에 맞게 `상황으로 검색`으로 줄였습니다.
- **서랍 최하단 설명(푸터) 삭제** — `.sd-foot`(`singo.kr · 신고·민원부터 고사성어까지 한 곳에서`) 영역을 `menu_drawer.py`·CSS에서 완전히 제거(전 페이지 `sd-foot` 0건).
- **슬림 폭** — `.site-drawer` 폭 `min(86vw, 340px)` → **`min(210px, 62vw)`**: 360px·1280px 모두 **210px**(우측 빈 공간 없음), 320px 198.4px. 항목·검색창·메뉴명 잘림 0.
- **상하 간격 압축** — 헤더 패딩 `14px 16px 10px` → `8px 10px 5px`, 닫기 버튼 34→28px, 검색창 38→32px(여백 8→5px), 항목 padding `11px 10px` → `7px 8px`, 글자 14.5→14px, 하위 항목 `9px 10px` → `6px 7px`·13px, 들여쓰기 22+10→16+6px, 목록 gap 2→1px. 메뉴 9줄(학습도구 펼침) 전체 높이 **279px** — 360×780은 물론 **360×640에서도 `운세`(bottom 359px)까지 스크롤 없이 한 화면**에 들어옵니다.
- **버전·캐시** — `data.json` `site.version` 3.61 → **3.62**, `sw.js` `VERSION = 'singo-v3.62'`. 루트 SW는 `/chinese/`·`/idiom/` 요청을 그대로 우회하고 `singo-*` 캐시만 정리하며, `/idiom/sw.js`(`idiom-v1.0.0`)·`/chinese/sw.js`(`chinesewords-v1.5.4`) 및 `← singo.kr` 복귀 링크는 그대로입니다(라이브 캐시 `singo-v3.62`+`idiom-v1.0.0`+`chinesewords-v1.5.4` 공존 확인).
- **빌드** — `_build/menu_drawer.py`(QUICK 4개·DRAWER 설명 제거·sd-foot 제거), `assets/singo-drawer.css`·`.js`, `_build/patch_drawer_v362_2026_12_24.py`로 템플릿 5곳(`index`·`life`·`saju`·`handwriting`·`pen-ink`)과 `build_policy.py` HEADER 갱신, `build.py` `INFO_PATCHES`의 nav/서랍 스왑 문자열을 새 마크업에 맞게 수정 후 `build.py`·`build_life.py`·`build_saju.py`·`build_handwriting.py`·`build_penink.py`·`build_policy.py`·`build_idiom.py` 재빌드. 변경 파일 13개(`assets/singo-drawer.css`·`.js`, `data.json`, `sw.js`, 9페이지) +6/−5 diff 외 무변경.
- **검증** — 로컬 **92/92 PASS**(`_build/tests/v362_local_check_2026_12_24.py`): 9페이지 서랍 구조·만년필·설명 0·푸터 0·활성, 폭 210px, 360×780·360×640 한 화면 노출, 320~1440px × 9페이지 + 큰 글씨 모드 상단 바 1줄, 서랍 열기/뒤로가기/배경 클릭, 링크 이동. 라이브 **41/41 PASS**(`_build/tests/v362_live_check_2026_12_24.py`): 10개 URL 200, 9페이지 × 360·1280 구조·JS 오류 0·실패 요청 0, 320~1440px 17폭 × 9페이지 겹침/넘침/잘림 0, 폭 210px, 360×640 한 화면, 360px 글자 12px·320px 11.8px, SW 3종 캐시 분리.
- **스크린샷** — `/workspace/downloads/singo-v362-drawer/`: `01_메인_상단바_360.png` · `01_메인_서랍_360.png` · `02_메인_서랍_1280.png` · `03_고사성어_서랍_360.png` · `04_메인_상단바_320.png` · `05_메인_상단바_1280.png` · `06_메인_서랍_360x640.png` · `live_check_result.json`(로컬 결과는 `downloads/singo-v362-local/`).
- **남은 주의** — 재방문자는 루트 서비스워커 캐시가 `singo-v3.62`로 활성화된 다음 방문부터 새 헤더·서랍을 봅니다(HTML은 네트워크 우선). ≤335px(320px 등)에서는 `☰ 전체` 버튼이 `☰` 아이콘만으로 표시됩니다.

## 3.45 (2026-12-24) 📜 상단 서랍 메뉴(☰ 전체) 개편 + 고사성어(`/idiom/`) v1.0 — 사자성어 2,501선 · TW-Kai 단일 해서체 · 24기능 (데이터·캐시 v3.61)

사용자 확정 설계로 `singo.kr` 전 페이지 상단을 **1줄 머리 + 우측 서랍(☰ 전체)**으로 개편하고, 새 **고사성어 도감 `/idiom/`**을 라이브 배포했습니다(커밋 `3df6c00`, GitHub Pages `built`).

- **서랍 헤더(전 9페이지 통일)** — 머리는 항상 1줄: `singo.kr` 로고 + 핵심 바로가기 3개(`신고/민원`·`정보검색`·`생활도구`) + 우측 `☰ 전체`. 320~1440px 어디서도 겹침·줄바꿈·가로 넘침 0. 서랍 순서는 사용자 지정대로 **신고·민원(`/`) → 정보검색(`/info/`) → 생활도구(`/life/`) → 만년필(`/pen-ink/`) → 손글씨(`/handwriting/`) → 학습도구(접이식: 중국어 `/chinese/` · 고사성어 `/idiom/`) → 운세(`/fortune/`)**. 현재 페이지 자동 강조, 하위 페이지면 학습도구 자동 펼침(`data-current`), `history.pushState`로 안드로이드 뒤로가기 닫기·ESC·배경 클릭·포커스 트랩, `html.sd-lock` 스크롤 잠금.
  - 새 자산 `assets/singo-drawer.css`·`assets/singo-drawer.js`, 헤더 생성은 `_build/menu_drawer.py`(`header_html(active, search)`). 8개 템플릿·`build.py`·`build_policy.py`를 `_build/patch_drawer_2026_12_24.py`로 패치 후 전부 재빌드.
  - 좁은 화면에서 로고 옆 util-right가 머리로 옮겨지던 `assets/singo-common.js` `layoutNarrowHeader()`를 고치고(utilbar 유지), `/fortune/` 320px에서 13px 넘치던 `.row-ymd` 그리드를 `≤345px` 규칙으로 줄였습니다.
  - `/chinese/`는 그대로 (`← singo.kr` 복귀 링크·`chinesewords-*` 캐시 분리 유지). 루트 `sw.js`는 `singo-v3.61`·`/idiom/` 요청 우회, 정리는 `singo-*`만.
- **`/idiom/` 고사성어 도감 v1.0** — **2,501선**(한자·독음 중복 0, 정체 한자 본문 + 정확한 한국어 독음 — 글자별 훈음표와 자동 교차검증 불일치 0, 필수 필드 누락 0).
  - 데이터: 글자별 **훈·음·부수·획수·급수**(1,932자 100%), **겉뜻·속뜻**, 글자 풀이 카드 4장, **기승전결 4컷 유래 카드**(SVG 아이콘; 고사 전문 64선, 나머지는 출전·겉뜻·속뜻·쓰임으로 자동 구성), **출전·시대·인물**(912선 출전·782선 시대·715선 인물 + 중국 원전 인용문 4,000여 건 기반), **현대 예문 50·요즘 말 바꾸기 63·실생활 활용**(51개 상황 템플릿, 조사 자동), **유사어 92·반의어 25**, **한국 속담 매칭 59**, **오해·주의 팁 29**, **중국어 간체·병음**(OpenCC·pypinyin, 4음절 100%), **주제·상황 51태그**, **난이도(초급 240·중급 1,498·고급 763)와 한국어문회 급수**, **수능 91·논술 23·공문서 24·한국사 6 빈출**, **한시 3선(/chinese/ 교차 링크)**.
  - 글씨체: 대만 數位發展部 **TW-Kai 全字庫正楷體**(SIL OFL 1.1, `TW-Kai-98_1.ttf`)를 데이터에 실제로 쓰인 정체·간체 **2,560자만 서브셋**한 `idiom/fonts/IdiomKai.woff2`(1,300,984 bytes) 하나로 내장 — 원본·서브셋 모두 **누락 글리프 0**.
  - **24기능 전부**: ①4자 대형 카드+글자별 훈음·부수 ②상황·주제·가나다 초성(`ㅅㅇㅈㅁ`) 검색 ③오늘의 고사성어(이전/다음·한자/훈음/뜻 가리기, 높이 변화 0.00px) ④유사어·반의어·헷갈리는 성어 나란히 비교 ⑤4지선다·빈칸(`塞 □ 之 馬`) 퀴즈+자동 오답노트 ⑥현대 예문·요즘 말 바꾸기·실생활 활용 ⑦田字格 필압 붓 따라쓰기(볼펜·만년필·붓 3종, 먹·남·주홍) + 1080×1440 족자 PNG 저장·복사 ⑧내 성어장(localStorage)·글자 크기 가/가+/가++(115%·130%)·다크모드 ⑨1글자 역추적 검색(`馬`·`말 마`·`지`) ⑩출전·시대·인물 필터 ⑪정체 기본+간체·병음·듣기(Web Speech TTS, 음성 없으면 안내) ⑫수능·한국사·논술·공문서 빈출 필터 ⑬오해·주의 팁 ⑭한시 교차 연결 ⑮성어 가계도(같은 글자·인물) ⑯인쇄용 A4 단어장(`window.print`, 범위 4종) + JSON 백업·복원 ⑰상황별 추천 12종(결혼·승진·축사·위로·사과·위기·학업·처세·우정·새출발·감사·재물, 문장 복사) ⑱성어 끝말잇기·4글자 조각 순서 맞추기 ⑲급수 태그 ⑳출석 캘린더+연속 출석 ㉑기승전결 4컷 SVG 카드 ㉒한국 속담 매칭 ㉓스피드 플래시카드(알아요/다시 볼래요, SRS 10분→1→3→7→14→30→60일) ㉔족자 PNG 가로쓰기/세로쓰기(우→좌) 전환 + 낙관 이름 도장.
  - 화면: `100dvh flex` 고정 셸 + `<main>` 독립 스크롤, 첫 화면은 오늘의 성어+검색+필터 4버튼+목록 30선(청크 30씩·무한 스크롤), 네이티브 `<select>` 없이 `max-height:55vh` 커스텀 시트. 별도 서비스워커 `idiom/sw.js`(캐시 `idiom-v1.0.0`, precache 11) — 루트 `singo-*` 캐시와 분리.
- **데이터 출처·라이선스** — 뜻·유래: 한국어 위키낱말사전(CC BY-SA 4.0)·리브레 위키 사자성어 목록(CC BY-SA 3.0, oldfour 경유)·LiF-Lee/idioms(MIT); 간체·병음·원전 인용: chinese-xinhua 新华字典 成语(MIT)·OpenCC·pypinyin; 한자 훈음·부수·획수·급수: 한국어문회 배정 한자 급수표(rycont/hanja-grade-dataset)·위키낱말사전 한자 풀이·Unihan(벽자 21자는 보충); 글씨체: TW-Kai(SIL OFL 1.1, 라이선스 전문 `idiom/fonts/TW-Kai-License.txt`). 페이지 하단(도구 탭)과 README에 기재.
- **빌드·산출물** — `_build/build_idiom.py`(+`_build/idiom_db.json` 1,126,990 bytes, 원본 파이프라인은 `tmp/idiom_src/`) → `idiom/index.html`(15,844 bytes) · `idiom.css` · `idiom.js` · `data/idiom_db.json` · `fonts/` · `icons/` 4종 · `manifest.json` · `sw.js`. `data.json` `site.version` 3.60 → **3.61**·`updated` 2026-12-24, `sw.js` `VERSION='singo-v3.61'`.
- **검증** — 로컬 **31/31 PASS**(`_build/tests/v361_local_check_2026_12_24.py`): 데이터 무결성 10·브라우저 21(24기능 동작, 320~1440px × 9페이지 스윕 위반 0, 가리기 0.00px, 115%·130%, 다크, 100dvh 셸, SW 분리). 라이브 **33/33 PASS**(`_build/tests/v361_live_check_2026_12_24.py`): 10개 URL 200, 9페이지 × 360·1280 헤더 1줄·겹침/넘침 0·JS 오류 0, 서랍 순서·활성, 해서체 로드, 상세 10섹션·4컷, 족자 PNG 299,174 bytes, 퀴즈·플래시카드, SW 캐시 `singo-v3.61`(53)·`idiom-v1.0.0`(11).
- **스크린샷** — `downloads/singo-idiom-live/` 14장(메인 상단바·서랍 360/1280, 고사성어 첫 화면·상세·4컷·족자 PNG 세로쓰기+낙관·퀴즈·플래시카드·서랍 360/1280), 로컬 검증 컷 `downloads/singo-idiom-local/`, 결과 JSON `v361_live_result.json`·`v361_local_result.json`.
- **남은 주의** — ①유래 전문(64선)·예문(50)·유사어/반의어·속담·팁은 공개 자료에서 확보된 만큼만 채워져 나머지 항목은 "등록된 자료 없음"으로 표시됩니다. ②출전·시대·인물은 chinese-xinhua 인용문 기반이라 후대 인용이거나 비어 있을 수 있음(상세에 안내 문구). ③중국어 듣기(TTS)·이미지 복사·족자 저장·스타일러스 필압은 실제 Android Brave에서의 최종 확인이 남았습니다(로컬 Chromium에서 저장·캔버스 렌더는 확인). ④재방문자는 루트 캐시가 `singo-v3.61`로 활성화된 다음 방문부터 새 헤더를 봅니다(HTML 네트워크 우선).

## 3.44 (2026-12-23) 🇨🇳 중국어 단어장(`/chinese/`) v1.5.4 — 한시 TW-Kai 단일 해서체 · 붓 모필 엔진(필압·속도·머무르기) (캐시 `chinesewords-v1.5.4`)

사용자 확정(`#14386`·`#14423` "1) TW-Kai 全字庫正楷體")과 추가 피드백(`#14445` "붓이 너무 굵게 나와", `#14456` "필압, 속도, 머무르기 인식해서 붓글씨처럼")으로 중국어 단어장 v1.5.4를 `/chinese/`에 배포했습니다. 이번 커밋은 `chinese/` 3개 파일만 바꿨고 다른 8개 페이지·루트 `sw.js`·`data.json`은 그대로입니다.

- **한시 해서체 TW-Kai 단일 서브셋** — `PoemBrush`(Ma Shan Zheng) + `PoemKai`(LXGW WenKai) 혼합 폴백을 제거하고, 대만 數位發展部 `CNS11643 中文標準交換碼全字庫` 공식 `TW-Kai-98_1.ttf`(Version 11508.01)에서 한시 89수 표시 글자 **1,540/1,540자 100% 단일 커버(누락 0자)** woff2 **769,160 bytes**를 CSS family `PoemKai` 하나로 HTML에 인라인했습니다. 적용 범위는 한시 목록 제목/첫 구·상세 제목/원문·`한시 1장` 1080×1440 PNG에만(UI·병음·독음·풀이는 기존 산세리프). 원본 고지가 허용한 두 라이선스(OGDL 1.0 / OFL 1.1) 중 **SIL OFL 1.1**을 적용해 `chinese/TW-Kai-License.txt`(6,000 bytes)와 HTML `#font-license-TWKai`에 전문·출처·수정 고지를 넣었습니다. v1.5.3의 `chinese/OFL.txt`는 삭제.
- **붓 모필 엔진** — 기본 굵기 14 → **6.5px(약 54% 감소)**, 단일 점 10 → 4.0px, 1.0~9.0px 클램프. 스타일러스(`pen`)·실제 압력 터치만 `pressure` 반영하고 일반 손가락·마우스(0.5 고정)는 속도 EMA와 머무르기만으로 변화. 빠른 삐침 ≈2.1px / 느린 가로 ≈8.3px / 머무르기(돈필)는 상한 9.0px 안에서 번짐, 짧은 점은 0.55~1.0배 추가 축소(雨 4점·丶 뭉개짐 해소). 볼펜·만년필·되돌리기·지우기·다크모드 대비 유지.
- **v1.5.3 기능 보존** — Android TTS 수정(`<queries> TTS_SERVICE`·권한 0개·`zh-TW→zh-CN` 폴백·`USAGE_MEDIA`·설정 TTS 진단/테스트 박스·전체 낭독 즉시 정지+토스트), 하단 5탭, ⚙️ 설정, `간체⇄번체`, `가/가+/가++`, `100dvh` 셸, 선택 시트, `📋 복사`, 단어 5,368·문장구조 145·실생활 202·한시 89수.
- **빌드·배포** — `_build/build_chinese.py`를 `downloads/중국어단어장-PWA-v1.5.4.zip`(SHA-256 `70116b8c…f515`) 기준으로 실행 → `chinese/index.html` **3,304,715바이트`(← singo.kr` 복귀 링크·canonical·설명 포함), `chinese/sw.js` 984바이트(`chinesewords-v1.5.4`, activate 정리는 `chinesewords-*`만), `chinese/TW-Kai-License.txt` 6,000바이트. 사이트 커밋 **`5539ba1`**(3개 파일, `fd75ec4` 위에 푸시), GitHub Pages `built`(12:46:27Z).
- **라이브 검증(360×780 Playwright, `https://singo.kr/chinese/`)** — `/chinese/` 200(3,304,715) · `/chinese/sw.js` 200(`chinesewords-v1.5.4`) · `/chinese/TW-Kai-License.txt` 200 · `/chinese/manifest.json` 200. 앱 버전 `1.5.4`, `← singo.kr` 복귀 링크 1개(`/`), 서비스워커 캐시 `chinesewords-v1.5.4`, 한시 상세 제목 `静夜思`·첫 구 `床前明月光`가 `PoemKai`(TW-Kai)로 로드, JS 오류·실패 요청 0. 메인 `/` 200·7메뉴 `신고/민원·정보검색·생활도구·손글씨·만년필·중국어·운세` 그대로, `/sw.js` `singo-v3.60`·`/data.json` 3.60 그대로. 스크린샷 `downloads/singo-chinese-v154-live/01_한시상세_TWKai_360.png`·`01b_한시상세_정야사_번체_TWKai_360.png`·`02_한시목록_TWKai_360.png`·`03_메인_7메뉴_360.png`, 결과 `live_check_result.json`.
- **남은 주의** — 재방문자는 `/chinese/` 서비스워커 캐시가 `chinesewords-v1.5.4`로 활성화된 다음 방문부터 새 화면을 봅니다. 실기기 Android TTS·스타일러스 필압은 사용자 확인이 필요합니다.

## 3.43 (2026-12-23) ✏️ 상단 7메뉴 라벨 단축·순서 변경 — `만년필`·`운세` (데이터·캐시 v3.60)

사용자 요청(`#14254`·`#14266`·`#14277`)으로 전 페이지 공통 상단 메뉴 라벨을 **`만년필 도감` → `만년필`**, **`운세보기` → `운세`**로 줄이고, **`중국어` 다음에 `운세`**가 오도록 순서를 바꿨습니다. 최종 7개 라벨·순서는 **`신고/민원 · 정보검색 · 생활도구 · 손글씨 · 만년필 · 중국어 · 운세`** (`/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`·`/terms/`·`/privacy/` 8개 페이지 공통)입니다.

- **상단 내비게이션 라벨만 변경** — 템플릿 6곳(`_build/index.template.html`·`life.template.html`·`handwriting.template.html`·`pen-ink.template.html`·`saju.template.html`·`build_policy.py`)의 `.site-nav .nav-btn` 라벨과 순서만 바꾸고 8개 페이지를 재빌드했습니다. 링크 순서는 `/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/chinese/`·`/fortune/`, 각 페이지의 활성(`active`·`aria-current`) 표시도 그대로 유지됩니다.
- **유지한 것** — 페이지 본문 제목(`/pen-ink/` h1 `만년필 도감`, `/fortune/` h1 `운세보기`), `<title>`·meta·JSON-LD, 탭 `aria-label`, 헤더 로고 아래 `<small>` 문구(`만년필 도감 · 잉크`·`운세보기 · 사주 · 타로`), `title` 툴팁(`만년필 · 잉크 도감`·`운세보기 · 사주 · 타로 · 별자리`), 통합검색 색인 제목(`만년필 도감`)·그룹 라벨(`만년필 도감`·`운세보기`)·검색어(별칭)는 바꾸지 않았습니다. 통합검색에서 `만년필`·`만년필 도감` 둘 다 `/pen-ink/` 결과가 나오고 `운세`는 `/fortune/` 4건이 나옵니다.
- **CSS 변경 없음** — 라벨이 짧아져 기존 7메뉴 규칙(`assets/singo-common.css`)만으로 여유가 늘었습니다(360px 헤더 60px·글자 11.16px, 1280px 헤더 54px·글자 13px).
- **`/chinese/` 미변경** — 별도 빌드 중인 중국어 단어장 v1.5.2(`chinese/index.html` sha256 `77331f12…4077`, `chinese/sw.js` `26931b36…712c`)는 손대지 않았고 배포 diff에도 없습니다.
- **빌드·배포** — `data.json` `site.version` 3.59 → **3.60**·`updated` 2026-12-23, `sw.js` `VERSION = 'singo-v3.60'`. 파일 크기: `index.html` 367,302 · `info/index.html` 367,234 · `life/index.html` 219,940 · `handwriting/index.html` 230,926 · `pen-ink/index.html` 2,382,618 · `fortune/index.html` 419,204 · `terms/index.html` 33,273 · `privacy/index.html` 33,250바이트. 사이트 커밋 **`e4798d1`**(10개 파일, +20/−20: `data.json`·`sw.js`·8개 페이지), GitHub Pages `pages build and deployment` **`built`**(`e4798d1`, 2026-12-23T11:50:49Z), 작업 트리 clean.
- **라이브 검증(360×780·1280×800 Playwright, `https://singo.kr`)** — 8개 페이지 모두 200·`/chinese/` 200·`/saju/` 200, `/data.json` 3.60·2026-12-23, `/sw.js` `singo-v3.60`. 8개 페이지 × 360·1280(16조합) 모두 7메뉴 라벨·순서·링크 일치(구 라벨 `만년필 도감`·`운세보기` 0건), 겹침·줄바꿈·가로 넘침 0, JS 오류·4xx/5xx 0. 헤더 폭 스윕 320~1440px 13개 폭 × normal/bigtext 모두 통과. 메뉴 클릭 → `만년필` `/pen-ink/`, `중국어` `/chinese/`, `운세` `/fortune/`. 본문 h1은 `/pen-ink/` `만년필 도감`, `/fortune/` `운세보기` 그대로. 통합검색 `만년필`·`만년필 도감` → `만년필 도감`(`/pen-ink/`), `운세` → 사주풀이·토정비결·타로카드·12별자리(`/fortune/`).
- **검증 자료** — 지정 스크린샷 `downloads/singo-v360-nav/01_메인_7메뉴_만년필_360.png`·`02_메인_7메뉴_만년필_PC_1280.png`, 부가 `extra-live-*-360.png`(pen-ink·fortune·terms), 결과 JSON `downloads/singo-v360-nav/live_check_result.json`·`local_check_result.json`, 스크립트 `projects/singo/_build/tests/v360_local_check_2026_12_23.py`·`v360_live_check_2026_12_23.py`, 백업 `work/singo_v360_backup/`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.60`으로 활성화된 다음 방문부터 새 라벨을 봅니다(HTML은 네트워크 우선). `assets/singo-common.css`의 상단 메뉴 주석(`6메뉴`·`7메뉴 v3.59` 문구)은 이력 메모로 남겨 두었고 화면에는 영향이 없습니다. 통합검색에서 `운세보기` 단독 검색은 이번 변경 전부터 결과가 없습니다(색인 항목 제목이 사주풀이·토정비결 등, `운세` 검색은 4건).

## 3.42 (2026-12-23) 🇨🇳 중국어 단어장(`/chinese/`) v1.5.2 배포 · 상단 7번째 메뉴 `중국어` · 첫 화면 깜빡임 2건 수정 (데이터 3.59, 캐시 v3.59)

사용자 승인으로 **중국어 단어장 v1.5.2**(PWA 판)를 `/chinese/`에 올리고 전 페이지 상단 메뉴에 7번째 **`중국어`**를 추가했습니다. 같은 배포에 사용자가 고른(`1) 같이 수정해서 한 번에 배포하기`) 메인 첫 화면 깜빡임 2건도 함께 넣었습니다.

- **`/chinese/` 배치** — `downloads/중국어단어장-PWA-v1.5.2.zip`(sha256 `6e240109…65e3`)을 원본으로 `_build/build_chinese.py`가 `chinese/`에 생성: `index.html`(2,778,305바이트) + `manifest.json`·`sw.js`·아이콘 3종·`apple-touch-icon.png`·`OFL.txt`(PoemKai, LXGW WenKai SIL OFL 1.1, 5,171바이트). v1.5.2 기능(하단 5탭 오늘·단어장·문장·한시·퀴즈, ⚙️, 간체⇄번체, 가/가+/가++, 100dvh 고정 셸, 절반 높이 선택 시트, PoemKai 해서체, 📋 복사)은 그대로이며, GA4·외부 요청 0(외부 URL은 OFL 라이선스 주석뿐).
- **복귀 링크** — 헤더 우측 `top-actions` 맨 앞에 `← singo.kr`(480px 이하에서는 ← 아이콘만 30~36px, `aria-label="singo.kr로 돌아가기"`), 설정 > 앱 정보에 `← singo.kr로 돌아가기` 버튼. 360px 헤더 54px(기본 이름 기준 brand↔actions 간격 42px, 긴 이름 92px에서도 6px 이상), 320px 52px. 페이지 제목·설명·canonical(`https://singo.kr/chinese/`) 추가.
- **PWA·서비스워커** — `/chinese/sw.js` 스코프 `https://singo.kr/chinese/`, 캐시 `chinesewords-v1.5.2`. 루트 `sw.js`는 `singo-v3.59`로 올리며 ① `/chinese/` 요청을 넘기고 ② activate 정리에서 `singo-*` 캐시만 지우게 고쳐(기존에는 같은 출처의 다른 캐시까지 지움) 중국어 캐시와 서로 지우지 않음. iOS `apple-mobile-web-app-capable`·`apple-touch-icon`(180) 있고 manifest scope `./`·start `./index.html`·standalone·192/512/maskable 아이콘으로 HTTPS 설치 조건 충족(실기기 설치는 남음).
- **상단 7번째 메뉴 `중국어`** — `… 운세보기 · 중국어`(🀄, `/chinese/`). `index.template.html`·`life`·`handwriting`·`pen-ink`·`saju`·`build_policy.py`에서 재빌드해 `/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`·`/terms/`·`/privacy/` 8개 페이지 반영. 통합검색 색인에 `중국어 단어장` 추가, 모달 안내 문구에도 반영. `sitemap.xml`에 `/chinese/` 추가.
- **7메뉴 헤더 CSS(`assets/singo-common.css`)** — ≤430px 글자 `clamp(10px,3.1vw,12.5px)`·패딩 1px(360px 11.16px), ≤520px 이모지 숨김, ≤1100px 머리 검색 숨김(본문 검색으로 대체), ≥1041px 패딩 7px·간격 3px(1280px 여유 26px), 큰 글씨 모드(zoom 1.2)는 머리 검색·이모지를 접고 9.5~10.5px. 320~1440px 25개 폭 × normal/bigtext에서 겹침·줄바꿈·넘침 0.
- **깜빡임 2건** — ① `_build/chatbot.ui.js`: Shadow DOM 맨 앞에 `<style>:host{visibility:hidden}.panel{opacity:0;visibility:hidden;transform:translateY(100%)}.scrim{opacity:0}</style>`를 넣어 외부 CSS 도착 전 패널이 보였다 0.18초 전이하던 것을 막음(`build_chatbot.py` 재빌드 → `assets/chatbot-widget.js` 101,326바이트). ② `index.template.html`: `<head>` 인라인 스크립트로 `html.sg-loading`을 붙이고 `.viewbar`·`.filter-bar`·`.qa-section`·`.site-foot`를 숨긴 뒤 `init()`의 `finally`(실패 경로 포함)에서 해제 — JS를 끄면 클래스가 붙지 않아 그대로 보임. `/`와 `/info/` 공통.
- **빌드·배포** — `data.json` `site.version` 3.58 → **3.59**·`updated` 2026-12-23. `index.html`·`info/index.html` 367,315바이트, `life` 219,953 · `handwriting` 230,939 · `pen-ink` 2,382,631 · `fortune` 419,217바이트 재생성. `terms/index.html`은 재빌드하며 기관 수 표기가 최신 데이터(기관 93곳·검색어 1,096개 → 166곳·1,507개)로 맞춰짐. 사이트 커밋 `7b7af20`(22개 파일, +4,463/−14), GitHub Pages `pages build and deployment` `built`(7b7af20, 2026-12-23T11:21:05Z). 작업 트리 clean.
- **라이브 검증(360×780·1280×800 Playwright, `https://singo.kr`)** — `/`·`/chinese/`·`/chinese/OFL.txt`·`manifest.json`·`sw.js`·아이콘 4종·`/sitemap.xml`·8개 페이지 모두 200. `/data.json` 3.59·2026-12-23, `/sw.js` `singo-v3.59`. 8개 페이지 360·1280 모두 7메뉴 순서·링크 일치, 겹침·넘침 0, JS 오류 0. `/` 7번째 메뉴 클릭 → `/chinese/`. 통합검색 "중국어" → `중국어 단어장`(`/chinese/`) 1건. `/chinese/`: 하단 5탭(오늘·단어장·문장·한시·퀴즈), 단어 5,368개, "你好" 검색 1건, 급수 커스텀 시트(421px·9개), 한시 89수·PoemKai 로드·목록/상세 원문 폰트 `PoemKai`, 상세 간체⇄→번체→간체 전환, 📋 복사(토스트 "한시 텍스트를 복사했어요"·클립보드 静夜思…), 글자 크기 가 보통 100%→가+ 115%→가++ 130%→100%, `← singo.kr` 클릭 → `https://singo.kr/`. 외부 요청 0, 콘솔·페이지 오류 0, 가로 넘침 0. PWA: 등록 스코프 `https://singo.kr/chinese/`·컨트롤러 `/chinese/sw.js`·캐시 `chinesewords-v1.5.2`, 오프라인 새로고침에도 오늘 화면·5탭 표시.
- **깜빡임 라이브 확인** — cold fast3g(150ms/1.6Mbps, SW 차단) 30프레임, fast3g+CPU 4x 35프레임, slow3g+CPU 4x 37프레임: 로딩 중(`html.sg-loading`)에는 `.viewbar`·`.qa-section`·`.site-foot`가 `visibility:hidden`이고 노출 0(사기 사례·빈 결과 칸이 먼저 보이는 프레임 0), init 뒤 카드 6장·`149곳`과 함께 표시. 챗봇 패널은 `data-ready` 0/1 어느 순간에도 `open=0`일 때 `opacity 0·hidden·전이 0`(노출 0)이고 클릭 시 열림·닫힘 정상. JS 꺼짐 상태에서는 콘텐츠 그대로 보임(로컬).
- **검증 자료** — 지정 스크린샷 `downloads/singo-chinese-live/01_메인_7메뉴_360.png`·`02_메인_7메뉴_PC_1280.png`·`03_중국어_오늘_360.png`·`04_중국어_한시_해서체_360.png`·`05_중국어_한시상세_360.png`; 결과 JSON `downloads/singo-v359-check/live_check_result.json`·`live_flicker_deep.json`·`local_check_result.json`·`local_flicker_result.json`; 스크린캐스트 프레임 `downloads/singo-v359-check/live_fast3g_cpu4_frame_*.jpg` 등; 스크립트 `projects/singo/_build/tests/v359_live_check_2026_12_23.py`·`v359_local_check_2026_12_23.py`·`v359_local_flicker_check_2026_12_23.py`; 생성 스크립트 `projects/singo/_build/build_chinese.py`; 백업 `work/singo_v359_backup/`.
- **남은 확인·주의** — ① 재방문자는 서비스워커 캐시가 `singo-v3.59`(+`chinesewords-v1.5.2`)로 활성화된 다음 방문부터 새 화면을 봅니다. ② 실제 기기(iOS Safari 홈 화면 추가·Android Chrome/Brave PWA 설치·TTS 낭독)는 자동 검증 밖이라 실기기 확인이 남습니다. ③ `/terms/`·`/privacy/` 본문의 서비스 목록·저장 항목 표에는 `중국어 단어장`이 아직 없습니다(기조 '브라우저 내 처리·저장'과는 모순 없음·GA4는 `/chinese/`에 미적용). 문구 추가는 사용자 확인 후 진행. ④ `/fortune/` 320px에서 입력 칸 `.field.f-pick`이 13px 넘치는 문제는 이전부터 있던 것으로 이번 배포와 무관.

## 3.41 (2026-12-20) 🔙 생활도구(`/life/`) 카드 진입 후 뒤로가기 → 도구 목록 복귀(히스토리 연동) (데이터 3.58, 캐시 v3.58)

사용자 제보(`/life/` 실생활 계산기 화면 스크린샷: "생활도구에서 카드를 선택후 들어간 다음 이전으로 돌아가기 누르면 정보검색으로 가고 있어")로 생활도구 상세 화면의 브라우저·안드로이드 뒤로가기를 고쳤습니다.

- **원인** — 도구를 열 때 주소만 `history.replaceState`로 `#id`로 바꿔 히스토리 항목을 쌓지 않아, 뒤로가기가 도구 목록(`/life/`)이 아니라 직전 페이지(`/info/` 등)로 빠져나갔습니다.
- **수정(`_build/life.page.js`)** — 목록에서 도구 카드를 누르면 `history.pushState({__singoLifeTool:id, __singoLifeOwn:true}, '', '#'+id)`로 항목을 쌓고, `popstate`에서 페이지 이동 없이 도구 목록으로 돌아오며 목록 맨 위로 스크롤을 맞춥니다. `도구 목록` 버튼으로 직접 나올 때는 우리가 쌓은 항목이면 `history.back()`으로 치워, 목록에서 뒤로가기를 누르면 `/info/` 등 원래 이전 페이지로 정상 이동합니다. 도구 안에서 다른 도구로 전환(데스크톱 `.tool-bar`)은 새 항목을 쌓지 않고 `replaceState`로 같은 항목을 바꿔 뒤로가기가 목록으로 가게 했고, `#도구` 직접 주소 진입·앞으로가기·QR 모달(`SingoModalHistory`) 중첩에서도 도구 상세가 유지됩니다.
- **빌드·배포** — `data.json` `site.version` 3.57 → **3.58**·`updated` 2026-12-20, `sw.js` `VERSION = 'singo-v3.58'`. `_build/build_life.py`(`life/index.html` 219,775바이트)와 `_build/build.py`(`index.html`·`info/index.html`) 재빌드. 사이트 커밋 `9865a08`(5개 파일: `data.json`·`sw.js`·`index.html`·`info/index.html`·`life/index.html`), GitHub Pages `pages build and deployment` `built`(`9865a08`, 00:16:39Z). v3.57(`/pen-ink/` 푸터)과는 파일이 겹치지 않습니다(`pen-ink/` 파일은 손대지 않음).
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr`)** — `/data.json` 3.58·updated 2026-12-20, `/sw.js` `singo-v3.58`, `/life/` 200 및 새 코드 포함. `/info/` → 상단 메뉴 `생활도구` → `실생활 계산기` 카드 진입(`/life/#calc`, `history.state.__singoLifeTool='calc'`) → 뒤로가기: 같은 문서(`stay=true`)에서 URL `/life/`, 해시 없음, 도구 목록 표시, `scrollY=0` → 한 번 더 뒤로가기: `/info/`. `도구 목록` 버튼으로 닫으면 URL `/life/`·`history.state=null` 후 뒤로가기 → `/info/`. 도구 상세 위 QR 모달: 뒤로가기 1회 모달만 닫힘(`/life/#calc` 유지), 2회 목록, 3회 `/info/`. 콘솔·페이지 오류 0, 같은 출처 4xx/5xx 0.
- **로컬 검증 추가 통과** — 스크롤 내린 목록에서 카드 진입 후 뒤로가기 시 목록 맨 위(`scrollY≤1`), 데스크톱 도구 빠른 전환 후 뒤로가기 → 목록, `#age` 직접 주소 진입 후 `도구 목록` → `/life/` → 뒤로가기 `/info/`, 뒤로가기→앞으로가기로 도구 복귀 후 `도구 목록` → 목록 → 뒤로가기 `/info/`, QR을 ×로 닫은 뒤 뒤로가기 → 목록 → `/info/`(360×800·1280×900 모두).
- **검증 자료** — 스크린샷 `downloads/singo-live-2026-12-18/v358-life-back-to-list-360.png`(지정 파일), `v358-live-tool-open-360x800.png`·`v358-live-tool-open-1280x900.png`, `v358-live-closebtn-list-360x800.png`·`v358-live-closebtn-list-1280x900.png`, 로컬 `v358-local-*-tool-open.png`·`v358-local-*-back-to-list.png`·`v358-local-*-tool-qr.png`·`v358-local-*-closebtn-list.png`; 결과 JSON `downloads/singo-live-2026-12-18/v358-live-result.json`·`v358-local-life-back-result.json`; 스크립트 `projects/singo/_build/tests/v358_live_check_2026_12_20.py`·`v358_local_life_back_check_2026_12_20.py`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.58`으로 활성화된 다음 방문부터 새 동작을 봅니다(HTML은 네트워크 우선). 모바일(≤620px)에서는 도구 빠른 전환 바(`.tool-bar`)가 원래 숨김이라 도구 간 직접 전환 UI는 없고, 뒤로가기·`도구 목록` 버튼만으로 목록↔상세를 오갑니다. 상세 안의 계산기 탭 전환(연봉 실수령액·퇴직금 등)은 히스토리 항목을 만들지 않습니다.

## 3.40 (2026-12-20) 🧹 만년필 도감(`/pen-ink/`) 하단 안내문구 간소화 · 3문단 줄바꿈 (데이터 3.57, 캐시 v3.57)

사용자 요청(`/pen-ink/` 하단 푸터 스크린샷: "하단 안내문구 변경, 줄바꿈")으로 `singo.kr/pen-ink/` 하단 푸터의 세 번째 긴 불릿(가격·스펙·출시연도·단종 여부 ~ 실제 각인·모델 단서와 함께 확인해 주세요.)과 그 아래 `카탈로그 v2026.12.19-1 · … · 데이터 해시 sha256:… · 모든 기록은 이 브라우저에만 저장됩니다.` 줄을 아래 3개 문단으로 교체했습니다. 상단 두 불릿(`이 사이트는 정부·공공·민간기관의…`, `만년필 도감 정보는 참고값이며…`)은 그대로 둡니다.

- **하단 안내 3문단** — `가격·스펙·출시연도·단종 여부는 2026-12-19 확인 시점의 공개 자료를 정리한 참고값이며 판매처·환율·입고에 따라 달라집니다.` / `사진 출처 : Wikimedia Commons와 Flickr(CC BY 2.0)의 자유 라이선스·퍼블릭 도메인 자료` / `모든 기록은 이 브라우저에만 저장됩니다.` 각각 `<p class="sf-note">`로 분리하고 `margin: 0 0 8px`(마지막 문단 12px)으로 문단 사이 여백을 두어 줄바꿈이 뚜렷하게 보입니다(12px·줄높이 1.75, 상단 불릿과 같은 글자색). 360px에서 세 문단 모두 화면 안에 들어옵니다.
- **동적 문구 정리** — 푸터의 `#pkCatalogMeta` 요소와 `penink.js`의 `카탈로그 v… · 만년필 N종 · 잉크 N색 · 데이터 해시 … · 2026-12-19 기준 · 모든 기록은…` 대입 줄을 제거했습니다. 카탈로그·미디어 데이터와 `dataset_hash`(`sha256:f192ed3bc9d601d319…`)는 그대로이며 `build_penink.py` 해시 검증(378종·323색)도 통과합니다.
- **빌드·배포** — `data.json` `site.version` 3.56 → **3.57**·`updated` 2026-12-20, `sw.js` `VERSION = 'singo-v3.57'`. `_build/build_penink.py`(`pen-ink/index.html` 2,382,453바이트)와 `_build/build.py`(`index.html`·`info/index.html`) 재빌드. 사이트 커밋 `c771602`(5개 파일: `data.json`·`sw.js`·`index.html`·`info/index.html`·`pen-ink/index.html`), GitHub Pages `pages build and deployment` `built`(`c771602`, 2026-12-20T00:10:53Z).
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr/pen-ink/`)** — HTTP 200, `/data.json` 3.57·updated 2026-12-20, `/sw.js` `singo-v3.57`. 라이브 HTML에 `p.sf-note` 3개, 새 문구 3개 각 1회, `#pkCatalogMeta`·`데이터 해시`·`실제 각인·모델 단서`·`카탈로그 v` 0건. 상단 두 불릿 그대로. 360px 하단으로 스크롤해 세 문단(top 620–683·691–733·741–762, 화면 높이 800) 모두 화면 안에 표시, 문단 간격 8px·마지막 문단↔링크 12px. `#pkCatalogSub`·카드 701장 정상(스크립트 변경 영향 없음). 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(360·1280). `/`·`/info/`·`/life/`·`/fortune/`·`/handwriting/`·`/terms/`·`/privacy/` 모두 200.
- **검증 자료** — 스크린샷 `downloads/singo-live-2026-12-18/v357-penink-footer-360.png`(지정 파일)·`v357-penink-footer-1280.png`, 결과 JSON `downloads/singo-live-2026-12-18/v357-live-result.json`(로컬 `v357-local-result.json`), 스크립트 `projects/singo/_build/tests/v357_live_check_2026_12_20.py`·`v357_local_check_2026_12_20.py`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.57`로 활성화된 다음 방문부터 새 안내문을 봅니다(HTML은 네트워크 우선). 카탈로그 버전·데이터 해시는 이제 화면에 표시되지 않으며 `pen-ink/data/pen_ink_catalog.json`과 `window.__PENINK_CATALOG__`에는 그대로 남아 있습니다.

## 3.39 (2026-12-20) 🛠️ 팝업 닫기 버튼 고정 · 뒤로가기로 팝업만 닫힘(히스토리 연동) (데이터 3.56, 캐시 v3.56)

사용자 제보(`/pen-ink/` 상세 팝업 스크린샷: "팝업창 닫기버튼이 스크롤하면 위로 올라가네.", "뒤로가기를 누르면 전체가 상위메뉴로 가버리고.")로 `singo.kr` 전 페이지의 팝업·모달·바텀시트·챗봇을 전수 점검해 두 동작을 고쳤습니다.

- **상단 헤더·× 버튼 고정** — 공통 모달(`.sg-card`), 신고·민원 모달(`.modal-card`), 도감 상세(`.pk-modal-card`), 설치 안내(`.inst-card`)를 `display:flex; flex-direction:column; max-height…; overflow:hidden`으로 바꾸고 제목·× 버튼(`.sg-head`·`.modal-head`·`h2`)은 위에 고정, 본문(`.sg-body`·`.modal-body`·`.inst-body`)만 `flex:1; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch` 내부 스크롤되게 했습니다. 큰 글씨 모드(`html.bigtext`, zoom 1.2)에서도 상자 전체가 아니라 본문만 스크롤됩니다. 대상: `/pen-ink/` 상세·잉크 주입 모달, `/`(·`/info/`) 상세·서식·사기조회·골든타임·해외직구 모달, QR·오류 제보·통합검색 공통 모달, `/fortune/`·`/handwriting/` 결과 이미지 미리보기 모달, PWA 설치 안내. (선택 바텀시트 `.sg-sheet`는 원래 헤더 고정 구조 유지)
- **뒤로가기로 팝업만 닫기(히스토리 연동)** — `singo-common.js`에 `SingoModalHistory`를 추가: 팝업을 열 때 `history.pushState`로 항목을 쌓고, `popstate`에서 열린 팝업이 있으면 페이지 이동 없이 가장 위 팝업만 닫습니다. × · 배경 클릭 · ESC · 선택 등으로 직접 닫으면 `history.state`가 우리 팝업 항목일 때 `history.back()`으로 정리합니다(재진입 방지 플래그). 같은 틱에 팝업을 닫고 다른 팝업을 여는 흐름(상세→해외직구 도구)은 예약을 취소하고 항목을 이어받아 씁니다. 적용: `/pen-ink/` 상세·잉크 주입, `/`(·`/info/`) 5개 모달, `/fortune/`·`/handwriting/` 이미지 모달, 공통 QR·오류 제보·통합검색, 커스텀 선택 바텀시트, `/` 챗봇 패널. 통합검색 결과 이동은 `location.replace`로 현재 팝업 항목을 새 주소로 바꿔 기록이 꼬이지 않게 했습니다.
- **빌드·배포** — `data.json` `site.version` 3.55 → **3.56**·`updated` 2026-12-20, `sw.js` `VERSION = 'singo-v3.56'`. `_build/build.py`(`index.html`·`info/index.html`), `build_penink.py`, `build_saju.py`, `build_handwriting.py`, `build_chatbot.py` 재빌드. 사이트 커밋 `d3eb984`(10개 파일), GitHub Pages `pages build and deployment` `built`(`d3eb984`, 20:05:00Z).
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr`)** — `/data.json` 3.56·updated 2026-12-20, `/sw.js` `singo-v3.56`, 공통 JS/CSS·각 페이지 HTML에 새 구조 반영 확인. `/pen-ink/` 상세 모달을 끝까지 스크롤해도 × 버튼 top 고정(360: 68px, 1280: 74px)이고 `elementFromPoint`가 버튼(클릭 가능), 큰 글씨 모드 360에서도 80px 고정. 상세 모달에서 `go_back` → URL `/pen-ink/` 유지·모달만 닫힘(같은 문서, `SingoModalHistory.count() 0`), ×로 닫은 뒤 `go_back` → 이전 페이지 `/`로 이동. 뒤로가기 후 다른 카드 재열기·닫힘 상태 뒤로가기 정상. `/`(·`/info/`) 상세 모달 스크롤 시 × 고정(360: 34px), 상세→해외직구 도구(닫기+열기 같은 틱) 후 뒤로가기로 모달만 닫힘, × 닫기 후 뒤로가기 → `/info/`. 공통 QR·통합검색, 커스텀 선택 바텀시트, 중첩(잉크 주입 모달 위 선택 시트 → 뒤로가기 두 번으로 차례로 닫힘), `/` 챗봇, `/fortune/` 결과 이미지 모달(`sgImgModal`)도 동일 확인. `/info/`·`/life/`·`/handwriting/`·`/terms/`·`/privacy/` QR 뒤로가기 닫힘·200. 콘솔·페이지 오류 0, 4xx/5xx 0. (360 실행 중 만년필 잉크 이미지 1장 `requestfailed` 1건은 서버 200·파일 존재 확인, 같은 이미지 1280 실행에서는 정상 로드)
- **검증 자료** — `downloads/singo-live-2026-12-18/v356-live-result.json`(라이브), `v356-local-result.json`(로컬), 스크린샷 `v356-live-penink-detail-scrolled-360.png`·`v356-live-penink-detail-scrolled-1280.png`·`v356-live-penink-bigtext-scrolled-360.png`·`v356-live-main-detail-scrolled-360.png`·`v356-live-main-ovp-scrolled-360.png`·`v356-live-main-ovp-scrolled-1280.png`·`v356-live-fortune-imgmodal-360.png`, 스크립트 `projects/singo/_build/tests/v356_live_check_2026_12_20.py`·`v356_local_check_2026_12_20.py`.
- **남은 주의** — ① 재방문자는 서비스워커 캐시가 `singo-v3.56`으로 활성화된 다음 방문부터 새 화면을 봅니다. ② `/handwriting/` 손글씨 분석 결과 이미지 모달은 라이브 자동 조작이 어려워 구조(같은 `.sg-card`+`.sg-body` 패턴·공통 CSS)와 코드 변경으로 확인했고, 실기기 손글씨 분석→이미지 저장 화면에서 한 번 확인해 주시면 좋습니다. ③ 안드로이드 뒤로가기 버튼은 브라우저 히스토리 뒤로가기와 같아 동일하게 동작합니다.

## 3.38 (2026-12-19) 🖋️ 만년필 도감 — 자유 라이선스 사진 59장 추가(만년필 15종 31장·잉크 22색 28장) (데이터·캐시 v3.55)

`work/pen_ink_media_expand2/`의 2차 추가 수집·검수 사진을 `projects/singo/pen-ink/`에 병합해 `singo.kr` **v3.55**로 배포했습니다. 데이터 병합은 `_build/merge_penink_media_expand2_2026_12_19.py`, 기존 미디어 백업은 `pen-ink/data/pen_ink_media.json.bak-2026-12-19-v354`입니다.

- **만년필 사진 +15종 31장** — 대표 전체 사진(`primary_full`) 7종: 몽블랑 파트론 오브 아트 2017 시피오네 보르게세·2018 루트비히 2세, 몽블랑 그레이트 캐릭터스 2015 존 F. 케네디, 펠리칸 토레도 M700(5장), 카웨코 스포츠 클래식(4장)·알 스포츠(2장), 파카 21(3장). 상세 모달 전용(`detail_only`) 8종: 몽블랑 그레이트 캐릭터스 2021 엔초 페라리(2장), 펠리칸 토레도 M900·트위스트, 펠리칸 100N(닙 3장)·140(닙 3장), 워터맨 엑스퍼트(2장), 파일럿 카쿠노, 파카 61. 모두 Wikimedia Commons·Flickr의 CC BY/BY-SA/CC0/PDM 자료이며 원본을 육안 확인해 모델을 검수했습니다(긴 변 최대 1,200px WebP).
- **잉크 사진 +22색 28장** — 병 사진 7색 8장(이로시주쿠 월야·송로, 펠리칸 4001 브릴리언트 레드·브라운, 펠리칸 에델슈타인 오닉스, 몽블랑 미스터리 블랙, 디아민 옥스퍼드 블루)과 시필 15색 20장(이로시주쿠 반딧불이·취옥·나팔꽃·수국·맑은하늘·깊은바다·산밤, 디아민 에인션트 코퍼·매제스틱 블루·임페리얼 퍼플·얼 그레이, J.허빈 베르 앙피르, 워터맨 하바나·앱솔루트 브라운, 파카 퀸크 블루 블랙). 병이 있는 색은 병 사진을 목록 대표로 쓰고, 없는 색은 시필을 씁니다.
- **미디어 counts** — 만년필 54→69모델(목록 대표 45→52, 상세 전용 9→17, 사진 79→110장), 잉크 34→56색(병 33→40색·40→48장, 시필 3→20색·3→23장, 사진 43→71장), 로고 14개 제조사(현행 16·시대 22), 전체 파일 159→218개. 카탈로그(378종·323색·제조사 25곳)와 `dataset_hash`는 그대로입니다.
- **빌드·배포** — `build_penink.py` 재빌드로 `pen-ink/index.html` 2,382,726바이트(378종·323색, 옛 표기 0건), `data.json` `site.version` 3.55·`sw.js` `VERSION = 'singo-v3.55'`, `_build/build.py`로 `index.html` 365,086 · `info/index.html` 365,018바이트 재생성. 사이트 커밋 `f130fd2`(65개 파일: 수정 6 + 신규 WebP 59), GitHub Pages `pages build and deployment` success(`f130fd2`).
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr/pen-ink/`)** — HTTP 200, `/data.json` 3.55, `/sw.js` `singo-v3.55`, `/pen-ink/` HTML에 378종·323색·데이터 해시·새 사진 경로 포함, 옛 표기(`파커` 등) 0건. `/pen-ink/data/pen_ink_media.json` counts 만년필 69모델·잉크 56색·파일 218개, `generated_at` 2026-12-19T20:10:00+09:00. 새 WebP 59장 전부 HTTP 200·바이트 일치. 첫 화면 701건·카드 701장·사진 카드 108장(대표 만년필 52 + 잉크 56). 새 만년필 7종의 목록 카드·상세 사진(총 17장)과 세부 전용 8종의 상세 사진(총 14장), 새 잉크 22색의 카드·상세 사진(총 28장) 모두 `naturalWidth>0`. `디아민` 잉크 검색 12건, 잉크 323건·만년필 378건. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(360/1280). 첫 로드 1.9초.
- **스크린샷** — `downloads/singo-live-2026-12-18/v355-penink-expand2-360.png`, `v355-penink-expand2-1280.png`, `v355-penink-toledo-list-360.png`, `v355-penink-toledo-detail-360.png`, `v355-penink-tsukiyo-detail-360.png`, `v355-penink-inks-360.png`, `v355-penink-toledo-1280.png`, 결과 JSON `v355-live-result.json`, 검증 스크립트 `projects/singo/_build/tests/v355_live_check_2026_12_19.py`·`v355_local_check_2026_12_19.py`.
- **남은 주의** — ① 재방문자는 서비스워커 캐시가 `singo-v3.55`로 활성화된 다음 방문부터 새 화면을 봅니다. ② 사진이 있는 만년필은 54종→69종(목록 대표 52종), 잉크는 56색으로 늘었지만 나머지 미확보 모델·색은 그대로 `실제 사진 없음`·대표색 칩으로 표시됩니다. ③ `work/pen_ink_media_expand2/REPORT.md`에 따르면 Flickr CC 검색이 중단돼 남은 522개 질의와 보류 후보(Sailor Pro Gear Realo, Parker 25 등)는 추가 확보 여지가 있습니다.

## 3.37 (2026-12-19) 🏛️ 만년필 도감 — 그라프 폰 파버카스텔·한정판 220종·잉크 230색 통합(만년필 378종·잉크 323색·제조사 25곳) (캐시 v3.54, 카탈로그 v2026.12.19-1)

`work/pen_ink_expansion1/`의 신규 조사 자료를 `projects/singo/pen-ink/`에 병합해 `singo.kr` **v3.54**로 배포했습니다. 데이터 병합은 `_build/merge_penink_expansion_2026_12_19.py`, 기존 카탈로그·미디어 백업은 `pen-ink/data/*.bak-2026-12-18-v353`입니다.

- **만년필 158 → 378종(+220)** — 그라프 폰 파버카스텔 44종(일반 14·한정 30, Pen of the Year 21 포함)·몽블랑 +110·파카 +42·워터맨 +24. 상태 분포 현행 65·한정 210·단종 103. 신규 220종은 모두 `line_type`(regular 14·limited 206)과 `model_changes`·`key_features`·`price_note`·`uncertainty` 등을 포함합니다.
- **잉크 93 → 323색(+230)** — 몽블랑 162·파카 41·워터맨 27. 상태 분포 현행 123·한정 133·단종 67. 잉크 라인(브랜드) 14 → 33개(+19: 몽블랑 14·파카 5). `montblanc-seasons-greetings` 시리즈(시즌즈 그리팅 8색) 포함.
- **제조사 24 → 25곳** — `mfr:graf-von-faber-castell`(그라프 폰 파버카스텔, 1993년 출범, Faber-Castell AG 럭셔리 브랜드) 추가. 1761년 파버카스텔 연혁부터 2026년 Bloom까지 연표 17건·`generation_story`·로고 3장(현행 2·시대 문장 1)을 넣었습니다.
- **사진·로고 31장 병합** — 신규 WebP 31장을 `pen-ink/media/`에 복사하고 저작자·라이선스·출처 메타데이터를 유지했습니다. 만년필 7장(6모델: 몽블랑 5모델·파카 듀오폴드 Legacy of Flight), 잉크 21장(14색 신규 + 기존 `Quink Black`·`Serenity Blue` 추가 사진, 병 19·시필 2), GvFC 로고 3장. 미디어 counts: 만년필 미디어 54모델(목록 대표 `primary_full` 45·상세 전용 9, 사진 79장), 잉크 사진 34색 43장(병 40·시필 3), 로고 14개 제조사(현행 16·시대 22), 전체 파일 159개.
- **표기·화면** — 전체 JSON·HTML에서 옛 표기(`파커` 등) 0건 확인. `pen-ink.template.html` 메타 설명을 378종·323색·그라프 폰 파버카스텔 기준으로 고치고, 기준일을 2026-12-19로 갱신했습니다. 상세의 몸통 재질 라벨에 wood·stone·amber·leather·ivory·horsehair·porcelain을 추가했고, `build_penink.py` 검수 기준을 ≥378종·≥323색으로 올렸습니다.
- **빌드·배포** — 카탈로그 `v2026.12.19-1`·해시 `sha256:f192ed3bc9d601d31975a93457db17930da16d5fe8f7eac859bd49f80e016045`, `pen-ink/index.html` 2,316,145바이트. `data.json` `site.version` 3.54·`updated` 2026-12-19, `sw.js` `VERSION = 'singo-v3.54'`, `_build/build.py` 재빌드(`index.html` 365,086 · `info/index.html` 365,018바이트). 사이트 커밋 `85c1e0b`(38개 파일: 수정 7 + 신규 WebP 31), GitHub Pages `pages build and deployment` success(`85c1e0b`).
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr/pen-ink/`)** — HTTP 200, `/data.json` 3.54·`/sw.js` `singo-v3.54`, HTML에 378종·323색·데이터 해시·GvFC 포함·옛 표기 0건. 첫 화면 **701건**(만년필 378 + 잉크 323) 카드 701장, `378종 · 323색 · 기준일 2026-12-19`. `그라프 폰 파버카스텔`·`GvFC` 검색 44건, GvFC 연혁 모달(로고 3장 로드·연표·관련 만년필)과 `클래식 에보니` 상세(제조사 연혁·핵심 특징) 확인. 만년필 상태 필터 한정 210·단종 103·현행 65, 잉크 상태 필터 한정 133·단종 67·현행 123. `시즌즈 그리팅` 잉크 8건 검색·상세 열기 확인. 사진 표시: 가이우스 마이케나스(한정·목록/상세), 세피아(잉크), Quink Black 2장, Serenity Blue 1장 모두 `naturalWidth>0`. 연대기 852건(제조사 25곳·만년필 378종) 175ms 렌더, 잉크색 찾기 323색 선택·결과 15건, 보관함 추가 목록 702개(만년필 378·잉크 323). 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(360/1280). 첫 로드 2.3초.
- **스크린샷** — `downloads/singo-live-2026-12-18/v354-penink-gvfc-360.png`(GvFC 연혁 모달), `v354-penink-inks-360.png`(시즌즈 그리팅 잉크 검색), `v354-penink-1280.png`, `v354-penink-gvfc-list-360.png`, `v354-penink-gvfc-pen-360.png`, `v354-penink-limited-360.png`, `v354-penink-limited-photo-360.png`, `v354-penink-ink-photo-360.png`, `v354-penink-all-360.png`, 결과 JSON `v354-live-result.json`, 검증 스크립트 `projects/singo/_build/tests/v354_live_check_2026_12_19.py`·`v354_local_check_2026_12_19.py`.
- **남은 주의** — ① 재방문자는 서비스워커 캐시가 `singo-v3.54`로 활성화된 다음 방문부터 새 화면을 봅니다. ② 공개 라이선스 사진 한계로 실제 사진이 있는 만년필은 54종(목록 대표 45종)뿐이며 신규 220종 중에는 6종만 사진이 있습니다(잉크는 34색 43장). 사진이 없는 항목은 기존처럼 `실제 사진 없음`·대표색 칩으로 표시됩니다. ③ 신규 220종은 닙 굵기 실측 옵션(`nib_options`)이 비어 있어 상세에 “닙 굵기별 실측 폭 정보가 아직 등록되지 않았습니다.”로 표시되고, 가격도 대부분 `price_note`만 있어 상세 가격은 `가격 정보 없음`으로 보입니다.

## 3.36 (2026-12-18) 📋 손글씨 자가진단 `결과보기`·`다시하기` 버튼 개편 (데이터 3.53, 캐시 v3.53)

사용자 요청(`#10989`·`#10994`)으로 `/handwriting/`의 **손글씨 자가진단** 탭을 바꿨습니다. `글씨심리` 미니앱(`dd2b39d9-23b0-4c08-a962-c21163ba65c8`)은 원래 별도의 체크박스형 `체크리스트` 탭이라 이번 개편에서는 건드리지 않았습니다.

- **버튼 줄** — 8번 문항 아래 버튼을 왼쪽 **`결과보기`**(초록 주요 버튼) · 오른쪽 **`다시하기`**(보조 `btn ghost`, 기존 `다시 답하기`에서 문구 변경)로 2열 나란히 배치했습니다. 360px에서 두 버튼 모두 152×44px 한 줄(`top` 동일).
- **결과 표시 방식** — 답을 고를 때마다 결과가 바로 바뀌던 것을 멈추고, 결과 카드(`#ckResultCard`)를 처음에는 `hidden`으로 숨겼습니다. 8문항에 모두 답한 뒤 `결과보기`를 누르면 결과 카드(비교표 4행 · 결 카드 4장 · 한 줄 요약)가 나타나고 결과 카드 위치(`scroll-margin-top: 108px`, 카드 상단 108px)로 부드럽게 스크롤합니다. 결과를 본 뒤 답을 바꾸면 결과 카드 부제가 `답이 바뀌었어요 · 결과보기를 다시 눌러 주세요`로 바뀌고, `결과보기`를 다시 누르면 최신 답으로 갱신됩니다.
- **미응답 안내** — 일부만 답하고 `결과보기`를 누르면 첫 미응답 문항 바로 위에 `아직 답하지 않은 문항이 있어요 (3, 7번). 모두 답한 뒤 결과보기를 눌러 주세요.` 안내(`role="status"`)를 띄우고 그 안내·첫 미응답 문항이 보이도록 부드럽게 스크롤합니다. 답을 고르면 안내는 자동으로 사라집니다.
- **다시하기** — 8문항 선택을 모두 초기화하고 결과 카드·부제를 다시 숨긴 뒤 1번 문항으로 부드럽게 스크롤합니다(토스트 `손글씨 자가진단 답을 비웠습니다.`).
- **빌드·배포** — `data.json` `site.version` 3.52 → **3.53**, `sw.js` `VERSION = 'singo-v3.53'`, `_build/build_handwriting.py`로 `handwriting/index.html` 재생성(229,076 → 230,580바이트, 백업 `data.json.bak-2026-12-18-v352`). `_build/build.py` 재빌드분 `index.html`·`info/index.html`은 `inlineData.site.version`만 바뀌었습니다. 사이트 커밋 `d336b2d`(`data.json`·`sw.js`·`index.html`·`info/index.html`·`handwriting/index.html` 5개 파일), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/handwriting/`)** — HTTP 200, `/data.json` 버전 3.53, `/sw.js` `singo-v3.53`. `손글씨 자가진단` 탭 초기: 결과 카드 `display:none`, `결과보기` 왼쪽(배경 `rgb(27, 77, 62)`)·`다시하기` 오른쪽 한 줄. 3·7번을 빼고 6문항 답하기 → 결과 카드 숨김 유지, `결과보기` 클릭 → 미응답 안내 문구 정확히 일치·안내(108~175px)와 첫 미응답 3번 문항(183~259px)이 화면 안에 표시. 3·7번 답 후 `결과보기` → 결과 카드 표시(4쌍·한 줄 요약, 카드 상단 108px), 답 변경 후 재클릭 시 최신 결과(구조 2/2 → 1/2 반쯤 열린 결)로 갱신. `다시하기` → 답한 문항 0/8·선택 0·결과 카드 숨김·1번 문항 상단 108px로 스크롤. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(`scrollWidth 360 = innerWidth 360`). 다른 페이지 `/`·`/info/`·`/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/pen-ink/` 모두 200. 스크린샷 `downloads/singo-live-2026-12-18/v353-checklist-buttons-360.png`, `v353-checklist-result-360.png`(+ `v353-checklist-missing-360.png`, `v353-checklist-reset-360.png`), 결과 JSON `downloads/singo-live-2026-12-18/v353-live-result.json`, 검증 스크립트 `projects/singo/_build/tests/v353_live_check_2026_12_18.py`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.53`으로 활성화된 다음 방문부터 새 화면을 봅니다. `글씨심리` 미니앱은 기존 `체크리스트` 화면 그대로입니다.

## 3.35 (2026-12-18) 📺 `방송심의 신청` 카드 유형 표시 `신고`→`신청` (데이터 3.52, 캐시 v3.52)

사용자 요청(`#10954`)으로 `신고/민원`의 `방송심의 신청`(`kocsc-broadcasting-deliberation`) 카드의 `방송미디어통신심의위원회 · 신고`를 **`방송미디어통신심의위원회 · 신청`**으로 바꿨습니다. 다른 카드·문구·`life/`·`handwriting/`·`pen-ink/`는 건드리지 않았습니다(v3.51 분쟁조정부 3개 카드 변경 유지).

- **카드 유형(`stype`) 변경** — `data.json`에서 `kocsc-broadcasting-deliberation`의 `stype`을 `신고` → **`신청`**으로 바꿨습니다. 카드의 `기관 · 유형` 표시와 상세 모달의 유형 배지가 `신청`으로 바뀌고, v3.51에서 보완한 `isLookup`(`신고`·`신청`·`청구`는 `바로가기`) 덕분에 CTA는 기존처럼 초록 `바로가기`로 유지됩니다. `sub`(`방송내용 심의`)·`org`·`name`·`desc`·`tip`·전화 `1377`·URL(`https://report.kocsc.or.kr/report/bs`)은 그대로입니다.
- **빌드·배포** — `data.json` `site.version` 3.51 → **3.52**, `sw.js` `VERSION = 'singo-v3.52'`, `_build/build.py` 재빌드(`index.html` 365,086바이트 · `info/index.html` 365,018바이트, 백업 `data.json.bak-2026-12-18-v351`). 빌드 결과는 `inlineData`의 `site.version`과 대상 카드 `stype`만 변경됐고 나머지 HTML은 동일합니다. 사이트 커밋 `14b8e11`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `8c5162d` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/`)** — HTTP 200, `/data.json` 버전 3.52·`kocsc-broadcasting-deliberation` `stype` `신청`·v3.51 카드들(`kocsc-remedy` `신고`, 분쟁조정 2개 `신청`, 이용자 정보 제공청구 `청구`) 유지, `/sw.js` `singo-v3.52`. 첫 화면 6장에는 대상 카드가 없고 `더 보기`를 눌러 12장으로 펼치면 7번째 카드로 `방송심의 신청`이 나타나 `방송미디어통신심의위원회 · 신청`과 초록 `바로가기` 버튼(배경 `rgb(27, 77, 62)`)이 정확히 표시됩니다. 상세 모달 유형 배지 `신청`, `홈페이지 열기` 링크 원래 URL 유지, 전화 `1377`(`tel:1377`) 유지. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(`scrollWidth 360 = innerWidth 360`). `/info/` 200·푸터 `버전 3.52`·오류 0, `/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷 `downloads/singo-live-2026-12-18/v352-broadcast-type-360.png`, 결과 JSON `downloads/singo-live-2026-12-18/v352-live-result.json`, 검증 스크립트 `projects/singo/_build/tests/v352_live_check_2026_12_18.py`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.52`로 활성화된 다음 방문부터 새 표시를 봅니다.

## 3.34 (2026-12-18) 📝 방송미디어통신심의위원회 분쟁조정부 3개 카드 유형 표시 `신고`→`신청`·`청구` (데이터 3.51, 캐시 v3.51)

사용자 요청(`#10910`·`#10921`)으로 `신고/민원`의 `명예훼손 분쟁조정 신청`(`kocsc-defamation-mediation`), `불법·허위조작정보 관련 분쟁조정 신청`(`kocsc-fakeinfo-mediation`) 카드의 `방송미디어통신심의위원회 분쟁조정부 · 신고`를 **`· 신청`**으로, `이용자 정보의 제공청구`(`kocsc-user-info-request`) 카드의 `· 신고`를 **`· 청구`**로 바꿨습니다.

- **카드 유형(`stype`) 변경** — 카드에서 `기관 · 유형`으로 표시되는 값은 `sub`가 아니라 `stype`입니다(`sub`는 `명예훼손 분쟁조정`·`허위조작정보 분쟁조정`·`이용자 정보 제공청구` 세부 필터 칩이라 그대로 유지). `data.json`에서 세 카드의 `stype`을 `신고` → **`신청`**(`kocsc-defamation-mediation`, `kocsc-fakeinfo-mediation`), **`청구`**(`kocsc-user-info-request`)로 바꿨습니다. 카드·상세 모달의 유형 배지도 `신청`/`청구`로 표시됩니다.
- **부수 영향 확인·보완(`isLookup`)** — `_build/index.template.html`의 `isLookup = d.stype !== '신고'`는 `신고`가 아닌 유형의 카드 CTA를 `조회·검색`(테두리)으로 바꾸는 로직이라, 그대로 두면 이 세 카드의 초록 `바로가기` 버튼이 `조회·검색`으로 바뀝니다. `isLookup = d.stype !== '신고' && d.stype !== '신청' && d.stype !== '청구'`로 보완해 `신청`·`청구` 카드도 `바로가기`(초록)를 유지하도록 했습니다. 이에 따라 기존 `신청` 유형이던 `인터넷 분쟁조정 신청 (ECMC)`(KISA)·`착오송금 반환지원 신청`(예금보험공사)·`온라인 행정심판 청구`(국민권익위) 세 카드의 CTA도 `조회·검색` → `바로가기`로 함께 바뀝니다(모두 신청 페이지 링크). 대분류·세부 필터 칩과 검색에는 영향이 없습니다.
- **빌드·배포** — `data.json` `site.version` 3.50 → **3.51**, `sw.js` `VERSION = 'singo-v3.51'`, `_build/build.py` 재빌드(`index.html` 365,086바이트 · `info/index.html` 365,018바이트, 백업 `data.json.bak-2026-12-18-v350`). 사이트 커밋 `d79a80e`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `f3b6588` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/`)** — HTTP 200, `/data.json` 버전 3.51·세 카드 `stype`가 `신청`/`신청`/`청구`이고 `sub`는 그대로, `kocsc-remedy.tip`은 v3.50 새 문구 그대로·`compare` 2줄 그대로. `/sw.js` `singo-v3.51`. 360px 첫 화면 카드 3~6번째에서 `방송미디어통신심의위원회 분쟁조정부 · 신청`(2개)·`· 청구`(1개)가 정확히 표시되고 세 카드 모두 초록 `바로가기` 버튼 유지. 상세 모달의 유형 배지도 `신청`·`청구`로 표시. 대분류 `인터넷·디지털` 칩 → 세부 칩 목록(14개)에 `명예훼손 분쟁조정`·`허위조작정보 분쟁조정`·`이용자 정보 제공청구`가 그대로 있고, `명예훼손 분쟁조정` 칩 선택 시 해당 카드 1곳(`· 신청`)만 표시. `명예훼손 등 권리침해정보 신고` 카드의 새 `이럴 땐 여기!` 문구도 그대로. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(`scrollWidth 360 = innerWidth 360`). `/info/` 200·푸터 `버전 3.51`·오류 0(첫 Playwright 요청에서 GitHub Pages 일시적 503이 1회 있었고 바로 재시도해 200 확인), `/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷: `downloads/singo-live-2026-12-18/v351-kocsc-remedy-360.png`, `v351-kocsc-defamation-360.png`, `v351-kocsc-fakeinfo-360.png`, `v351-kocsc-userinfo-360.png`, 결과 JSON `downloads/singo-live-2026-12-18/v351-live-result.json`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.51`로 활성화된 다음 방문부터 새 표시를 봅니다.

## 3.33 (2026-12-18) 📝 `명예훼손 등 권리침해정보 신고` `이럴 땐 여기!` 안내 문구 수정 (데이터 3.50, 캐시 v3.50)

사용자 요청(`#10890`)으로 `신고/민원`의 `명예훼손 등 권리침해정보 신고`(`kocsc-remedy`) 카드 `이럴 땐 여기!`(`tip`) 문구를 아래처럼 간결하게 바꿨습니다. 다른 카드·`compare` 2줄·`life/`·`handwriting/`·`pen-ink/`는 건드리지 않았습니다(v3.49 만년필 도감 변경 유지).

- **안내 문구** — `게시 중단은 방송미디어통신심의위원회, 처벌은 경찰입니다. 급하면 1377로 삭제를 요청하고, 동시에 ECRM에 수사를 넣으세요. 2026.7.7. 시행 정보통신망법 개정으로 권리침해정보 분쟁조정·정보제공청구 절차가 바뀌었습니다. 신고 전 방송미디어통신심의위원회 안내를 확인하세요.` → **`게시 정보에 대한 삭제 등 심의를 원하면 방송미디어통신심의위원회, 게시자에 대한 수사와 처벌을 원하면 경찰입니다. 신고 전 방송미디어통신심의위원회 안내를 확인하세요.`** (`compare`의 `악플·비방 글을 지우고 싶다 → 방송미디어통신심의위원회 1377`, `고소·수사를 원한다 → 경찰 ECRM` 2줄은 기존 그대로). `tip`은 HTML 이스케이프 후 일반 공백 줄바꿈(`white-space: normal`)으로 렌더링되므로 별도 `\n` 없이 한 문단으로 넣었습니다.
- **빌드·배포** — `data.json` `site.version` 3.48 → **3.50**, `sw.js` `VERSION = 'singo-v3.50'`, `_build/build.py` 재빌드(`index.html` 364,912바이트 · `info/index.html` 364,844바이트, 백업 `data.json.bak-2026-12-18-v348`). 빌드 결과는 `inlineData`의 `site.version`과 `kocsc-remedy.tip`만 변경됐고 나머지 HTML은 동일합니다. 사이트 커밋 `290a3e9`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `a267424` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/`)** — HTTP 200, `/data.json` 버전 3.50·`kocsc-remedy.tip`이 새 문구와 정확히 일치·옛 문구 0건·`compare` 2줄 그대로, `/sw.js` `singo-v3.50`, `/`·`/info/` HTML에 새 문구 각 1회·옛 문구 0건. 360px 메인 첫 화면 3번째 카드 `명예훼손 등 권리침해정보 신고`의 `이럴 땐 여기!`에 새 문구가 표시되고, `악플·비방 글을 지우고 싶다 → 방송미디어통신심의위원회 1377`·`고소·수사를 원한다 → 경찰 ECRM` 2줄과 전화 `1377`(`tel:1377`)이 유지됩니다. 상세 모달 `이럴 땐 여기!`와 비교표도 새 문구·기존 2줄로 확인(옛 문구 없음). 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(`scrollWidth 360 = innerWidth 360`). `/info/` 200·푸터 `버전 3.50`·오류 0, `/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷: `downloads/singo-live-2026-12-18/v350-kocsc-remedy-360.png`, 결과 JSON `downloads/singo-live-2026-12-18/v350-live-result.json`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.50`으로 활성화된 다음 방문부터 새 문구를 봅니다.

## 3.32 (2026-12-18) 🖋️ 만년필 도감 카드 사진 배지 `실제 병 사진`·`전체 사진` 제거 (캐시 v3.49)

사용자 요청(`#10842`·`#10859`)으로 `/pen-ink/` 목록 카드 사진 우하단에 올라가던 초록 배지 `실제 병 사진`(잉크)과 `전체 사진`(만년필)을 모두 제거했습니다. `data.json`·`index.html`·`info/index.html`·`life/`·`handwriting/`은 건드리지 않았습니다.

- **배지 제거** — `_build/penink.js`의 `cardMediaHtml()`에서 `pk-sim-tag photo` 배지 스팬과 `전체 사진`/`시필 사진`/`실제 병 사진` 태그 산출을 삭제해 사진 `<img>`만 표시합니다. `_build/pen-ink.template.html`의 `.pk-sim-tag` CSS(카드·모달·다크 모드)도 함께 정리했습니다. `실제 사진 없음`·`대표색 칩(추정)` 플레이스홀더는 그대로 유지합니다(잉크 74색·만년필 119종). 상세 모달은 원래 이미지 위 배지가 없고, 사진 아래 설명줄(figcaption)의 저작자·라이선스 표기만 남습니다.
- **미니앱 확인** — `만년필 도감` 미니앱(`02fd7fbf-1085-4cc7-a131-d1118e29d6c4`)은 목록 썸네일이 사진만 표시하는 별도 구조로 `전체 사진`·`실제 병 사진` 배지가 원래 없음을 로컬 렌더로 확인했습니다(코드 변경 없음, `mini-app update` 불필요).
- **빌드·배포** — `_build/build_penink.py` 재빌드(`pen-ink/index.html` 1,030,110바이트), `sw.js` `VERSION = 'singo-v3.49'`. 사이트 커밋 `1efd730`(`pen-ink/index.html`·`sw.js` 2개 파일, `e63a8cb` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/pen-ink/`)** — HTTP 200, `/sw.js` `singo-v3.49`, HTML에 `pk-sim-tag` 0건. 잉크 93색(사진 19·플레이스홀더 74), 만년필 158종(사진 39·플레이스홀더 119) 모두 `.pk-sim-tag` 0·카드 사진 위 배지 문구 0건. `동장군`·`감청`·`프로피트 1911 스탠다드`·`프로기어 슬림` 카드가 배지 없이 깔끔하게 표시되고, 상세 모달 2종도 이미지 위 배지 0건. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(360px). 스크린샷 `downloads/singo-live-2026-12-18/v349-penink-no-badge-360.png`(잉크)·`v349-penink-no-badge-pen-360.png`(만년필).
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.49`로 활성화된 다음 방문부터 배지 없는 화면을 봅니다.

## 3.31 (2026-12-18) 📺 `방송심의 신청` 설명 문구 `방송의` → `방송이` (데이터 3.48, 캐시 v3.48)

사용자 요청(`#10810`)으로 `신고/민원`의 `방송심의 신청` 카드 설명 문구에서 조사 `의`를 `이`로 고쳤습니다. `life/`·`handwriting/`·`pen-ink/`와 다른 페이지는 건드리지 않았습니다(v3.47 생활도구 변경 유지).

- **설명 문구** — `TV, 라디오 방송의 공정성과 공공성을 유지하고 있는지 여부, 공적 책임을 준수하고 있는지 여부에 대해 심의를 신청합니다.` → **`TV, 라디오 방송이 공정성과 공공성을 유지하고 있는지 여부, 공적 책임을 준수하고 있는지 여부에 대해 심의를 신청합니다.`** (`kocsc-broadcasting-deliberation`의 `desc` 한 글자 수정, 나머지 카드 내용·순서·전화번호 1377은 그대로).
- **빌드·배포** — `data.json` `site.version` 3.46 → **3.48**, `sw.js` `VERSION = 'singo-v3.48'`, `_build/build.py` 재빌드(`index.html` 365,049바이트 · `info/index.html` 364,981바이트, 백업 `data.json.bak-2026-12-18-v346`). 사이트 커밋 `46bdb89`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `583b964` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/`)** — HTTP 200, `data.json` 버전 3.48·`방송심의 신청` `desc` 새 문구와 정확히 일치, 옛 문구(`방송의`)는 데이터·`/`·`/info/`에 0건. `/sw.js` `singo-v3.48`. `더 보기` 뒤 7번째(`kocsc-broadcasting-deliberation`) 카드의 설명이 새 문구와 정확히 일치하고 전화 버튼 `1377`·`tel:1377`. 상세 모달에도 새 문구·`1377 전화`·`https://report.kocsc.or.kr/report/bs`, 옛 문구 없음. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(`scrollWidth 360 = innerWidth 360`). `/info/` 200·버전 3.48·오류 0, `/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷: `downloads/singo-live-2026-12-18/v348-broadcast-text-360.png`, 결과 JSON `downloads/singo-live-2026-12-18/v348-live-result.json`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.48`로 활성화된 다음 방문부터 새 데이터를 봅니다.

## 3.30 (2026-12-18) 🌙 생활도구 `양력·음력 변환` 기본 양력→음력 · ⇄ 토글 · 오늘 날짜 초기값 · 공휴일 `신정`→`새해 첫날` (캐시 v3.47)

사용자 요청(`#10768`·`#10780`·`#10799`)으로 `/life/`의 `양력·음력 변환`(`#lunar`) 기본값을 조회 당일로 맞추고 방향 전환을 토글로 바꿨으며, `공휴일·연차` 2026~2030년의 `신정`을 `새해 첫날`로 고쳤습니다. `data.json`·`index.html`·`info/index.html`·`fortune/`·`handwriting/`·`pen-ink/`는 건드리지 않았습니다(데이터 3.46 유지, v3.46 방송심의 카드 변경 유지).
- **기본 모드·버튼 순서** — 첫 화면을 `양력 → 음력`으로 바꾸고 세그먼트를 `양력 → 음력`(왼쪽, 기본 활성) · `⇄`(가운데 토글) · `음력 → 양력`(오른쪽) 순으로 배치해 카드 제목(`양력·음력 변환`)과 순서를 맞췄습니다.
- **토글 동작** — 가운데 `⇄` 버튼이나 양쪽 방향 버튼 중 **어느 것을 눌러도(이미 켜진 쪽을 다시 눌러도)** 반대 방향으로 즉시 전환됩니다. 방향을 바꿀 때마다 입력칸과 결과를 그 방향의 오늘 날짜로 다시 채우고 바로 계산합니다.
- **오늘 날짜 초기값** — 브라우저 로컬 날짜(`new Date()`)를 읽어, `양력 → 음력`은 오늘 양력 연·월·일(`2026년 12월 18일`, 결과 `음력 2026년 11월 10일 평달`), `음력 → 양력`은 오늘 양력을 음력으로 바꾼 연·월·일·윤달 여부(`2026년 음력 11월 10일`, 결과 `양력 2026년 12월 18일 (금)`)로 세팅합니다. 1900~2100년 범위 밖이면 기존 `1990년 3월 15일` fallback을 유지합니다(시계를 2105년으로 바꾼 로컬 테스트로 확인). 연도 입력·윤달 체크·`변환하기` 등 기존 수동 변환은 그대로 동작합니다.
- **공휴일 `신정` → `새해 첫날`** — `_build/life.data.js`의 2026~2030년 `1/1` 공휴일 이름 5곳을 `새해 첫날`로 바꾸고, 하단 안내의 `신정·현충일·선거일은…`을 `새해 첫날(1/1)·현충일·선거일은…`으로 맞췄습니다. `/life/` 안에 `신정` 0건.
- **빌드·배포** — `_build/life.page.js`·`life.template.html`·`life.data.js` 수정, `_build/build_life.py` 재빌드(`life/index.html` 215,621바이트), `sw.js` `VERSION = 'singo-v3.47'`. 사이트 커밋 `152e09d`(`life/index.html`·`sw.js` 2개 파일, `5fd226a` 위에 푸시), GitHub Pages `built`(152e09d).
- **라이브 검증(360×800 Playwright, `https://singo.kr/life/#lunar`)** — HTTP 200, `sw.js` `singo-v3.47`. 첫 화면이 `양력 → 음력` 활성·`2026년 12월 18일` 입력·`음력 2026년 11월 10일 평달` 결과로 뜨고, `⇄` 탭 → `음력 → 양력` 활성·`2026년 11월 10일` 입력·`양력 2026년 12월 18일 (금)` 결과, 켜진 `음력 → 양력` 재탭 → `양력 → 음력`(오늘 양력), 켜진 `양력 → 음력` 재탭 → `음력 → 양력`(오늘 음력), 꺼진 `양력 → 음력` 탭 → `양력 → 음력`(오늘 양력)으로 모두 1탭 전환을 확인했습니다. `공휴일·연차` 2026~2030년 모두 `1/1 새해 첫날` 표시·`신정` 0건·하단 안내 반영. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(docW 360). 다른 페이지 `/`·`/info/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷: `downloads/singo-live-2026-12-18/v347-life-lunar-today-360.png`, `v347-life-lunar-l2s-360.png`, `v347-life-holiday-360.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.47`로 활성화된 다음 방문부터 새 생활도구를 봅니다.

## 3.29 (2026-12-18) 📺 `방송심의 신청` 카드 이동 · 설명 문구 수정 · 전화번호 1377 (데이터 3.46, 캐시 v3.46)

사용자 요청(`#10746`)으로 `신고/민원`의 `방송심의 신청` 카드를 `이용자 정보의 제공청구` 바로 아래로 옮기고, 설명 문구를 바꾸고, 전화번호를 1382에서 1377로 수정했습니다. `life/`·`handwriting/`·`pen-ink/`와 다른 페이지는 건드리지 않았습니다(v3.45 생활도구 변경 유지).

- **카드 순서 이동** — `data.json`의 `items`에서 `kocsc-broadcasting-deliberation`(방송심의 신청)을 인덱스 100에서 `kocsc-user-info-request`(이용자 정보의 제공청구, 인덱스 5) 바로 뒤 인덱스 6으로 이동했습니다. 첫 화면 6장(인덱스 0~5)은 그대로이고, `더 보기`를 누르면 7번째 카드로 `이용자 정보의 제공청구` → `방송심의 신청`이 이어집니다. 카드의 분류(`main`)는 기존 `통신·콘텐츠 분쟁` 그대로라서 `통신·콘텐츠` 칩(4곳)에서는 맨 위에 보입니다.
- **설명 문구** — `TV, 라디오 방송의 편파성, 선정성, 허위사실 등에 대해 심의를 신청합니다.` → **`TV, 라디오 방송의 공정성과 공공성을 유지하고 있는지 여부, 공적 책임을 준수하고 있는지 여부에 대해 심의를 신청합니다.`** (사용자 원문 `여부 대해`에서 빠진 조사 `에`만 보완).
- **전화번호** — `phone` `1382` → **`1377`**. 카드와 상세 모달의 전화 버튼은 `tel:1377`이고, 항목 안팎과 `data.json`에 `1382`는 0건입니다(`1670-1382` 엠세이퍼는 무관한 다른 번호).
- **빌드·배포** — `_build/build.py` 재빌드(`index.html` 365,049바이트 · `info/index.html` 364,981바이트), `site.version` 3.46, `sw.js` `VERSION = 'singo-v3.46'`(백업 `data.json.bak-2026-12-18-v344`). 사이트 커밋 `e3df8b6`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `9e220b3` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360px Playwright, `https://singo.kr/`)** — HTTP 200, `data.json` 버전 3.46·`sw.js` `singo-v3.46`. `더 보기` 뒤 카드 순서가 `… · 이용자 정보의 제공청구` → `방송심의 신청` → `사이버 침해사고 신고`로 바로 이어지고, `방송심의 신청` 카드의 설명이 새 문구와 정확히 일치하며 전화 버튼이 `1377`·`tel:1377`임을 확인했습니다. 상세 모달도 새 설명·`1377 전화`(`tel:1377`)·홈페이지 `https://report.kocsc.or.kr/report/bs`, `1382` 없음. 옛 설명은 데이터·화면에 0건. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0. `/info/` 200·버전 3.46·오류 0, `/life/`·`/fortune/`·`/terms/`·`/privacy/`·`/handwriting/`·`/pen-ink/` 모두 200. 스크린샷: `downloads/singo-live-2026-12-18/v346-broadcast-360.png`, `v346-broadcast-cards-all-360.png`, `v346-broadcast-detail-360.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.46`으로 활성화된 다음 방문부터 새 데이터를 봅니다.

## 3.28 (2026-12-18) 📅 생활도구 `공휴일·연차` / `양력·음력 변환` 분리 · 공휴일 2026~2030 · PC 다열 반응형 · 목록 복귀 스크롤 수정 (캐시 v3.45)

사용자 요청(`#10635`·`#10645`·`#10658`·`#10669`·`#10680`·`#10691`)으로 `/life/`의 옛 `공휴일·음력 변환` 카드를 `공휴일·연차`(`#holiday` 유지)와 `양력·음력 변환`(`#lunar`) 두 카드로 나누고, 공휴일을 2030년까지 늘렸으며, PC 화면에서 19개 도구 모두 다열로 펼치고 목록 복귀 시 스크롤을 맨 위로 되돌렸습니다. `data.json`·`index.html`·`info/index.html`·`pen-ink/`·`handwriting/`은 건드리지 않았습니다.
- **카드 분리(18 → 19개)** — `holiday`=`공휴일·연차`(ti-calendar-event, 2026~2030 공휴일·대체공휴일·연차 조합), `lunar`=`양력·음력 변환`(ti-moon, 양력↔음력·윤달·음력 생일)을 나란히 배치. 분류 칩은 `전체 19 · 계산 3 · 돈·지원 2 · 계약·민원 5 · 생활 6 · 민원·긴급 3`, 통합검색(`assets/singo-common.js`)에도 두 카드로 반영. 최근 본 도구 이름은 옛 이름이 남아 있어도 현재 카드 제목으로 보여줍니다.
- **공휴일 2026~2030** — 「관공서의 공휴일에 관한 규정」(대통령령 제36290호, 2026-05-11 시행) 제2조·제3조로 계산(음력은 한국천문연구원 음양력 1900~2100 테이블). 2028: 설 1/26~28 · 국회의원선거 4/12(수) · 추석 10/2~4(10/3은 추석·개천절) + 대체 10/5(목). 2029: 어린이날 5/5(토)→대체 5/7 · 부처님오신날 5/20(일)→대체 5/21 · 추석 9/21~23(일)→대체 9/24. 2030: 설 2/2~4(일)→대체 2/5 · 대통령선거 3/27(수) · 어린이날 5/5(일)→대체 5/6 · 지방선거 6/12(수). 2026년 데이터에 잘못 있던 `9/28 대체공휴일(추석)`은 현행 규정상 대체공휴일이 아니어서 뺐고, 모든 연도 목록을 월·일 오름차순으로 정렬해 표시합니다.
- **PC 다열 반응형(≥720px)** — `공휴일·연차`는 월별 카드 2열(≥1040px 3열)과 연차 구간 2~3열, 그리드를 `#toolPanel[data-panel]`으로 구분해 나머지 18개 도구도 PC에서 입력(좌)+결과(우) 2열(계산기·연말정산·K-패스·자동차세·소액소송·환불·양력음력·만 나이·연차·글자수) 또는 목록 카드 2~3열(지원금·민원 준비물·시설·분리배출·기내반입)·체크 항목 2열(계약 전 체크리스트)로 배치. 360px 모바일은 기존 1열 유지.
- **목록 복귀 스크롤** — `openTool()`·`closeTool()`에서 `window.scrollTo(0, 0)`, `hashchange` 처리 추가. 도구 안에서 스크롤한 뒤 `도구 목록`을 누르면 `scrollY === 0`으로 돌아와 분류 칩(`top 113px`)·첫 카드(`top 175px`)가 sticky 헤더(60px) 아래에 온전히 보입니다.
- **빌드·배포** — `_build/build_life.py` 재빌드(`life/index.html` 212,122바이트), `sw.js` `VERSION = 'singo-v3.45'`. 사이트 커밋 `7c09776`(`life/index.html`·`assets/singo-common.js`·`sw.js`), GitHub Pages `built`.
- **라이브 검증(Playwright, `https://singo.kr/life/`)** — 360×780·1280×900: 카드 19개·분류 카운트 일치, 두 카드 각각 열림·동작. 음력 변환 실계산: 2026 음력 1/1 → 양력 2/17(화), 2026-02-17 → 음력 1/1(평달), 2028 윤5/1 → 6/23(금), 2028 5/1 → 5/24(수). 2028~2030 연도 탭 전환과 월·일 정렬 확인, 360px에서 연도 버튼 5개 한 줄(53px×5). 도구 열기→스크롤→`도구 목록` 후 `scrollY 1284 → 0`, 해시 해제. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0. 스크린샷: `downloads/singo-live-2026-12-18/v345-life-split-360.png`, `v345-life-lunar-360.png`, `v345-life-after-close-360.png`, `v345-life-holiday-2028-360.png`, `v345-life-holiday-1280.png`, `v345-life-lunar-1280.png`, `v345-life-calc-1280.png`, `v345-life-contract-1280.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.45`로 활성화된 다음 방문부터 새 화면을 봅니다. 2028년 이후 일정과 2030 대통령선거(3/27)·지방선거(6/12)는 현행 법령 기준 예정일이라 정부 발표로 달라질 수 있고, 임시공휴일은 넣지 않았습니다.

## 3.27 (2026-12-18) 📋 분쟁조정부 카드 3종 순서 이동 · '이용자 정보의 제공청구' 문구 수정 (데이터 3.44, 캐시 v3.44)

사용자 요청(`#10607`)으로 `신고/민원`의 방송미디어통신심의위원회 분쟁조정부 카드 3종을 `명예훼손 등 권리침해정보 신고` 바로 아래로 옮기고, `이용자 정보의 제공청구` 카드의 이름·설명·준비물을 요청 원문 그대로 수정했습니다. `life/`·`handwriting/font/`·`pen-ink/data/`와 다른 페이지는 건드리지 않았습니다(v3.43 생활도구 변경 유지).

- **카드 순서 이동** — `data.json`의 `items`에서 `kocsc-defamation-mediation`(명예훼손 분쟁조정 신청) · `kocsc-fakeinfo-mediation`(불법·허위조작정보 관련 분쟁조정 신청) · `kocsc-user-info-request`(이용자 정보의 제공청구)를 `kocsc-remedy`(명예훼손 등 권리침해정보 신고) 바로 뒤(인덱스 3·4·5)로 이동했습니다. 메인 첫 화면 6장은 `인터넷 불법·유해정보 신고` · `디지털 성범죄정보 신고` · `명예훼손 등 권리침해정보 신고` · `명예훼손 분쟁조정 신청` · `불법·허위조작정보 관련 분쟁조정 신청` · `이용자 정보의 제공청구` 순이며, `인터넷/디지털 정보 신고` 필터(15곳)에서도 같은 순서로 이어집니다.
- **`이용자 정보의 제공청구` 문구** — 이름 `이용자 정보의 제공청구 신청` → **`이용자 정보의 제공청구`**, 설명 `민·형사상 소송 제기를 위해 …` → **`분쟁조정 신청 또는 민·형사상 소 제기를 위해 권리침해 게시글 작성자(이용자) 정보 제공 청구`**, 준비물 `소송 제기 목적 및 침해 소명자료` → **`분쟁조정 신청 또는 소 제기 목적, 권리침해 소명자료 등`**. 팁 문구도 새 설명 범위에 맞게 `작성자를 알 수 없어 분쟁조정 신청이나 소 제기가 어려울 때 정보통신서비스 제공자에게 이용자 정보 제공을 청구합니다.`로 정리했습니다.
- **빌드·배포** — `_build/patch_remedy_cards_2026_12_18.py`로 데이터 패치(백업 `data.json.bak-2026-12-18-v342`), `_build/build.py` 재빌드(`index.html` 364,984바이트 · `info/index.html` 364,958바이트), `site.version` 3.44, `sw.js` `VERSION = 'singo-v3.44'`. 사이트 커밋 `d79a50e`(`data.json`·`index.html`·`info/index.html`·`sw.js` 4개 파일, `6cf4aaa` 위에 푸시), GitHub Pages `built`.
- **라이브 검증(360×800 Playwright, `https://singo.kr/`)** — HTTP 200, `data.json` 버전 3.44·`sw.js` `singo-v3.44`. 첫 화면 6장 순서가 위와 같고, `이용자 정보의 제공청구` 카드·상세 모달에서 새 이름·설명·준비물 2항목(`권리침해 게시글 URL·캡처`, `분쟁조정 신청 또는 소 제기 목적, 권리침해 소명자료 등`)과 새 팁 문구를 확인했습니다. 옛 이름 `이용자 정보의 제공청구 신청`은 데이터·화면에 0건. 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0. `/info/`도 200·오류 0·버전 3.44, `/life/`는 상단 안내 박스 없음(v3.43 유지)·도구 카드 18개·오류 0. 스크린샷: `downloads/singo-live-2026-12-18/v344-remedy-cards-360.png`, `v344-remedy-cards-all-360.png`, `v344-detail-user-info-360.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.44`로 활성화된 다음 방문부터 새 데이터를 봅니다.

## 3.26 (2026-12-18) 🧹 생활도구 상단 안내 박스 삭제 (캐시 v3.43)

사용자 요청(`#10587`)으로 `/life/` 상단의 안내 박스(`18가지 도구 중 하나를 고르면 그 도구만 펼쳐집니다. 결과는 참고용이며, 입력값은 서버로 전송하지 않습니다.`)를 삭제했습니다. `data.json`·`pen-ink/data/`와 다른 페이지는 건드리지 않았습니다.

- **상단 안내 삭제** — `_build/life.template.html`에서 `#toolIntro` 박스와 `.intro` CSS를 제거하고, `_build/life.page.js`에 남아 있던 `toolIntro` 표시·숨김 코드 2줄도 정리했습니다. 참고용·서버 무전송 안내는 푸터(`서버 전송 없음`)와 데스크톱 유틸 바 한 줄에 그대로 있습니다.
- **여백** — 360px에서 첫 내용(분류 칩)이 헤더 바로 아래 7px(이전 안내 박스와 같은 시작 위치)에서 시작하고 카드 그리드는 그 아래 10px 뒤(`top 129.4px`)에 바로 이어집니다. 첫 화면에 도구 카드가 약 98px 더 노출됩니다. 1280px에서도 유틸 바 아래 13px 뒤 분류 칩이 이어집니다.
- **빌드·배포** — `_build/build_life.py` 재빌드(`life/index.html` 195,667바이트), `sw.js` `VERSION = 'singo-v3.43'`. 사이트 커밋 `f069d21`(`life/index.html`·`sw.js` 2개 파일), GitHub Pages `built`.
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr/life/`)** — HTTP 200, `#toolIntro`·안내 문구 0, 분류 칩 6개·도구 카드 18개, 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0, 가로 넘침 0(360/1280). 도구 열기(`실생활 계산기`)→닫기 정상, 다크 모드 확인. 스크린샷: `downloads/singo-live-2026-12-18/v343-life-360.png`, `v343-life-1280.png`, `v343-life-360-dark.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.43`으로 활성화된 다음 방문부터 새 화면을 봅니다.

## 3.25 (2026-12-18) 🏛️ 신고/민원 기관 149곳(신규 73곳·기존 10건 딥링크 개선) · 신설 대분류 5개 (데이터 3.42, 캐시 v3.42)

`work/singo_agencies/verified_updates.json`의 검증 결과를 `singo.kr` 데이터 **3.42**(`updated` 2026-12-18)에 반영했습니다. `data.json` 백업은 `data.json.bak-2026-12-18`이며, `handwriting/`·`pen-ink/data/`는 건드리지 않았습니다(같은 날 v3.41 글꼴만들기 수정 위에 v3.42로 배포).

- **기관 수** — 전체 **166곳**(신고/민원 **149곳** + 정보검색 17곳), 키워드 1,507개. 메인 첫 화면 결과 수 `76곳 → 149곳`, 푸터 `기관 166곳 · 자료 업데이트 2026-12-18 · 버전 3.42`.
- **기존 10건 딥링크 개선** — `kocsc-illegal`(report/illegalInfo) · `kisa-118`(보호나라 report/list.do, 조직명 `한국인터넷진흥원(KISA) 보호나라`·이름 `사이버 침해사고 신고`) · `foodsafety-1399`(`소비자 식품 이물 신고`) · `moel-1350`(`근로기준 분야 민원신청`) · `kca-1372`(`소비자 상담신청`) · `epeople`(`국민신문고 민원신청`) · `nhrc-1331`(`인권침해 진정접수`) · `kotsa-car-defect`(`자동차 결함신고`) · `kofair-fair-trade`(fairnet.kofair.or.kr, `분쟁조정 신청(FairNet)`) · `kipo-1544`(moip.go.kr/kcall, `특허고객상담센터`).
- **신설 대분류 5개** — `menus.신고/민원`에 논리적 위치로 삽입(17 → 22개): `세무·관세`(ti-receipt, 3곳, 금융피해 신고 뒤) · `주택·건축·안전`(ti-building, 6곳, 부동산·임대차 분쟁 뒤) · `교통·항공·철도·해운`(ti-plane, 5곳, 생활불편 신고 뒤) · `환경·에너지`(ti-leaf, 6곳) · `지자체 민원`(ti-map-pin, 14곳, 통합 민원·안내 앞). 다섯 아이콘 모두 Tabler 2.47.0 CSS 글리프 존재 확인(라이브 `::before` content·15×15px 렌더 확인).
- **신규 기관 73곳** — 기존 대분류 8개에 보강: 공정거래·사업자 분쟁 5 · 금융피해 신고 7 · 인터넷/디지털 정보 신고 7 · 통신·콘텐츠 분쟁 1 · 통합 민원·안내 11 · 불법 식의약 신고 1 · 의료·병원비 피해 5 · 생활불편 신고 2. 스키마는 기존과 동일하게 `menu: "신고/민원"`, `compare: []`, `hours`를 채웠고(긴급·상시 핫라인 111·119·1339·118 신고 3건은 `24h`, 나머지는 평일 09:00~18:00), ID·URL 신규 중복 0건.
- **통합검색** — `assets/singo-common.js`의 하드코딩된 `기관 93곳`을 data.json의 기관 수로 동적 표시(`기관 166곳 · 정보검색 17곳`)하고, `data.json`은 `cache: 'no-cache'`로 받아 새 기관이 바로 검색됩니다. `sitemap.xml`의 `/`·`/info/` `lastmod`를 2026-12-18로 갱신.
- **빌드·배포** — `_build/patch_agencies_2026_12_18.py`로 데이터 패치 후 `_build/build.py` 재빌드(`index.html` 364,906바이트, `info/index.html` 364,838바이트), `sw.js` `VERSION = 'singo-v3.42'`. 사이트 커밋 `6bf014d`(6개 파일), GitHub Pages 반영 후 라이브 `data.json`·`sw.js`·`index` 확인.
- **라이브 검증(360×800·1280×900 Playwright, `https://singo.kr`)** — 콘솔·페이지 오류 0, 4xx/5xx·실패 요청 0. 첫 화면 `149곳`, 칩 22개(360px 3열 8줄 정렬·가로 넘침 0·잘림 0·빈 아이콘 0), 신설 5개 칩 클릭 시 각 `3·6·5·6·14곳`과 하위 칩 표시, `응답소 (민원·제안)` 상세 모달과 `홈페이지 열기`(eungdapso.seoul.go.kr)·`120 전화` 확인, `인터넷 불법·유해정보 신고` 카드가 새 `report/illegalInfo` 주소로 연결, `응답소`·`특허고객상담센터` 검색 및 통합검색 모달 결과 확인, `/info/` `17곳`·오류 0. 스크린샷: `downloads/singo-live-2026-12-18/v342-main-agencies-360.png`, `v342-detail-seoul-360.png`, `v342-main-agencies-1280.png`.
- **남은 주의** — ① 재방문자는 서비스워커 캐시가 `singo-v3.42`로 활성화된 다음 방문부터 새 데이터를 봅니다. ② `kipo-1544`는 이름이 `특허고객상담센터`로 바뀐 반면 기존 `desc`·`tip`·`keywords`는 위조상품·상표권 침해 신고 기준 그대로입니다(검증 데이터 범위 밖이라 유지 — 후속 정리 검토). ③ 해외직구 `crossborder` 중복 URL 3건은 기존 그대로입니다.

## 3.24 (2026-12-18) 🐛 글꼴만들기 필기 대각선 튐 버그 수정 · 속도·필압 가변 굵기 · 굵기 조절 · 한글 겹모음·겹받침 배치 (캐시 v3.41)

사용자 제보 스크린샷(`#10436` 필기 대각선 튐)과 추가 요청(`#10448` 굵기 조절, `#10459`·`#10470` 속도·필압 가변 굵기, `#10498` 글꼴 만들기 버튼, `#10517` 겹모음·겹받침·가운뎃점)을 `singo.kr` v3.41과 미니앱 `글꼴만들기`(`37d55c0e-98ea-41db-bf48-f4f0e875992f`)에 함께 반영했습니다. `data.json`·`pen-ink/data/`와 다른 페이지는 건드리지 않았습니다. 사이트 커밋 `9bda8e6`, GitHub Pages 빌드 `built`, 캐시 `singo-v3.41`.

- **필기 대각선 튐 수정** — `handwriting/font/app.js`의 패드 입력이 포인터를 하나만 추적하지 않아, 손바닥·두 번째 손가락이나 `pointercancel` 뒤 좌표가 섞여 큰 획이 대각선으로 튀었습니다. `activePointerId` 하나만 추적하고(`pointerdown`은 그리는 포인터가 없을 때만, `move/up/cancel/lostpointercapture`는 그 `pointerId`만), `pointercancel`·`lostpointercapture`·`blur`·`visibilitychange`에서 획을 깔끔히 종료합니다. 획 좌표계는 `pointerdown` 시 고정한 `pad.getBoundingClientRect()`를 쓰고 비정상 점프·(0,0) 좌표는 버립니다. `#pad`·`.pad-wrap` `touch-action:none !important`, `overscroll-behavior:none !important`, `touchstart/touchmove` `{passive:false}` `preventDefault` 확인.
- **속도·필압 가변 굵기** — `engine/stroke_tools.js` `pointWidth`를 손가락 터치(pressure 0.5 고정)에서도 포인터 이동 속도(`dist/dt`)만으로 확실히 변하도록 튜닝: 붓 느림 ~1.65x ↔ 빠름 ~0.45x(3.6배 차이), 만년필 ~1.35x ↔ ~0.65x(2.0배), 펜 일정 1.0x. 스타일러스는 실제 `e.pressure`도 반영. `drawStrokes`에 획 끝 테이퍼(끝 ~10% 구간 0.32배까지) 추가 — 미리보기와 `.ttf` 글리프가 같은 함수를 씀.
- **굵기 조절 UI** — `만년필·붓·펜` 아래 `굵기: 가늘게(0.6x)·보통(1.0x)·굵게(1.5x)` 3단 세그먼트. `localStorage` `fm:thick`에 저장·복원, `drawPad` 렌더링과 `strokesToGlyph(widthScale)` `.ttf` 생성에 함께 곱해집니다(기존에 쓴 획도 다시 계산).
- **쓰기 탭 하단 `이 글씨로 글꼴 만들기 (.ttf) →` 버튼** — 123칸 격자 바로 아래에 추가. 글자가 1개 이상이면 글꼴 탭으로 가서 바로 `.ttf`를 만들어 미리보기를 보여 주고, 없으면 글꼴 탭에서 안내 문구를 띄웁니다.
- **한글 조합 배치(`engine/font_engine.js`)** — 겹모음 `ㅘㅙㅚㅝㅞㅟㅢ`는 초성을 왼쪽 위(0.07,0.05,0.40×0.44)에 놓고, 글리프를 연결 요소로 나눠 가로모음 조각(ㅗㅜㅡ)은 초성 아래 왼쪽·세로모음 조각(ㅏㅐㅓㅔㅣ)은 오른쪽 세로 슬롯에 배치(나눌 수 없으면 초성 오른쪽·아래를 감싸는 `jungFull`). 겹받침 슬롯을 키우고 `M_JJ` 템플릿 추가. 가운뎃점 `·`(U+00B7)은 줄표 별칭을 떼고 마침표 글리프로 220×220 크기 중간 높이 점을 따로 생성.
- **배포 검증** — Playwright 모바일 터치 30항목 통과(멀티터치·손바닥, pointercancel, 스크롤 중 필기, 붓·만년필·펜 굵기 비율, 굵기 UI·저장·글리프 반영, 하단 버튼, iframe 내 필기). 합성 손글씨로 `.ttf`를 빌드해 Playwright `@font-face` 렌더·fontTools로 검사: 값앉않닭·과괘괴뭐·궈궤귀긔·관괜곽괼·뷁 겹침 0건(이전 `관` 계열 초성×중성 겹침 2209·`뷁` 3557), `·` 전용 글리프 생성. 미니앱도 같은 테스트 통과 후 `mini-app update`.

## 3.23 (2026-12-18) 🏷️ /handwriting/ 브라우저 제목·메타 옛 명칭 '손글씨' 통일 · '오늘의 글씨'→'손글씨 분석' (캐시 v3.40)

사용자가 보낸 스크린샷 제보(`#10383`)와 추가 요청(`#10395`)을 `singo.kr` v3.40에 반영했습니다. `data.json`·`pen-ink/data/`와 다른 페이지 데이터(3.8)는 그대로입니다(빌드 전후 SHA-256 동일). 사이트 커밋 `f77a105`.

- **`/handwriting/` 제목·메타 통일** — `<title>`, `meta description`, `meta keywords`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, JSON-LD(`WebApplication.name`)에서 `글씨심리` → **`손글씨`**, `체험 분석` → **`손글씨 분석`**, `체크리스트` → **`손글씨 자가진단`**, `아카이브` → **`필적학 자료`**로 바꾸고 **`글꼴만들기`**를 포함했습니다. 새 제목은 `손글씨 — 손글씨 분석 · 손글씨 자가진단 · 필적학 자료 · 글꼴만들기 | singo.kr`.
- **본문 첫 카드 제목 `오늘의 글씨` → `손글씨 분석`** — 헤더 부제 `글씨심리 · 필적학` → `손글씨 · 필적학`, `<h1>` `글씨심리` → `손글씨`, 자가진단 안내의 `자기성찰용 체크리스트` → `손글씨 자가진단`, 푸터 `글씨심리 콘텐츠`·`글씨심리 기준일` → `손글씨 …`. 결과 제목(`손글씨 분석 — 4가지 흐름`), 요약 텍스트, 결과 이미지 헤더(`손글씨 분석` / `손글씨 · singo.kr`), 저장 파일명(`손글씨-YYYY-MM-DD.png`), 공유 제목·문구, 기록 삭제 확인·토스트, 자가진단 초기화 토스트도 함께 정리했습니다.
- **약관·개인정보·통합검색** — `terms/`·`privacy/` 메타 설명과 본문(제1조~제3조, 저장 항목 표·삭제 방법·쿠키 안내 등)의 `글씨심리`를 `손글씨`로 통일하고, 서비스 목록은 `손글씨(손글씨 분석·손글씨 자가진단·필적학 자료·글꼴만들기)`로 적었습니다(`_build/build_policy.py` 재빌드). `assets/singo-common.js` 통합검색 항목 설명 `오늘의 글씨를 …` → `손글씨를 …`; 검색 호환을 위해 동의어 키워드 `w`의 `글씨심리`·`체크리스트`·`아카이브`는 그대로 두었습니다(검색 `글씨심리` → 손글씨 결과 1건 확인).
- **빌드·배포** — `build_handwriting.py`·`build_policy.py` 재빌드, `sw.js` `VERSION = 'singo-v3.40'`. 변경 파일: `handwriting/index.html`, `terms/index.html`, `privacy/index.html`, `assets/singo-common.js`, `assets/singo-common.css`(주석), `sw.js`. GitHub Pages 빌드 `built`(커밋 `f77a105`).
- **라이브 검증(360×800·1280×900 Playwright)** — `https://singo.kr/handwriting/` HTTP 200, `document.title` = 새 제목, 메타 7종·JSON-LD 확인, 첫 카드 제목 `손글씨 분석`, 4탭 전환, 필기 분석 결과 제목 `손글씨 분석 — 4가지 흐름`, 글꼴만들기 iframe 정상, 서비스워커 활성 캐시 `['singo-v3.40']`, 콘솔·페이지 오류 0·4xx/5xx 0, 360px 가로 넘침 0. 전 8개 페이지(모바일·데스크톱) 200·오류 0·옛 명칭 `글씨심리`/`글씨 체험 분석`/`필적학 아카이브` 노출 0. 스크린샷: `downloads/singo-live-2026-12-18/v340-handwriting-360-top.png`, `v340-handwriting-check-360.png`, `v340-handwriting-1280.png`; 결과 JSON `downloads/singo-live-2026-12-18/v340-verify.json`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.40`으로 활성화된 다음 방문부터 새 제목·화면을 봅니다.

## 3.22 (2026-12-18) 🛠️ 글꼴만들기 탭 검은 배경·버튼 줄바꿈·2차 탭 여백 수정 · 손글씨 분석 탭 아이콘 복구 (캐시 v3.39)

사용자 실기기 스크린샷 제보(`#10298`)와 추가 제보(`#10346`)를 `singo.kr` v3.39에 반영했습니다. `data.json`·`pen-ink/data/`와 다른 페이지 데이터(3.8)는 그대로입니다(빌드 전후 SHA-256 동일). 사이트 커밋 `33bc868`.

- **글꼴만들기 iframe 검은 배경 원인** — `handwriting/font/index.html`의 `<meta name="color-scheme" content="light dark">`와 `html{background:transparent}` 조합 때문이었습니다. 휴대폰 OS는 다크인데 singo.kr가 라이트 테마(`data-theme="light"`, 기본값)일 때, iframe 브라우저가 OS 설정을 따라 다크 `color-scheme`(루트 색 흰색, 캔버스 `#121212`)을 고르면서 iframe 안 라이트 CSS 변수(`--text #1A1A1A`)와 어긋나 상단 서브탭·`0 / 123자`가 검은 배경에 묻혔습니다. (색상계획과 무관하게 `.card`의 `border:1px solid var(--line)`도 정의되지 않은 `--line`이라 무효였습니다.)
- **수정** — `<meta name="color-scheme" content="light">`로 바꾸고 `html{color-scheme:light; background:var(--card)}`·`html[data-theme="dark"]{color-scheme:dark; background:var(--card)}`·`body{background:var(--card)}`로 테마와 무관하게 배경을 명시했습니다. 라이트는 `#FFFFFF`, 다크는 `#15231D`로 부모 `.card.hw-font-card` 배경과 같아 iframe 양옆 분리·그림자 없이 본문 카드에 자연스럽게 이어집니다. 무효 `--line` 테두리는 `border:0`으로 정리. OS 다크 + 사이트 라이트에서 상단이 밝은 배경·딥그린 포인트로 보이고 `0 / 123자`가 선명하며, 사이트 다크에서도 일관된 다크 톤으로 바뀝니다. 테마 토글도 iframe `data-theme` 동기화로 바로 따라옵니다(라이브 light→dark→light 확인).
- **`되돌리기 · 칸 비우기 · 전체 비우기` 한 줄 정렬** — `.ed-actions` 좌우 패딩 8px·간격 4px, 버튼 `flex:1 1 auto; padding:0 8px; gap:4px; font-size:12.5px; white-space:nowrap`, 아이콘 15px, `전체 비우기`도 같은 flex로 정렬. iframe이 290px 이하(320px 화면)일 때는 11px·패딩 4px·아이콘 12px로 줄여 넘침을 막습니다. 라이브 360px: 3버튼 모두 `top 640.4`·높이 **44px**·폰트 **12.5px**·`scrollWidth=clientWidth`(줄바꿈 0), 320px: 높이 44px·11px·넘침 0.
- **두 번째 메뉴 줄 좌우 여백** — `/handwriting/`·`/pen-ink/`·`/fortune/` 공통 모바일 규격을 `.tabs{padding:0 10px; gap:2px}`, `.tab{padding:0 2px; font-size:12px; gap:2px}`, `.tab i{font-size:12px}`로 조정하고, ≤345px에는 `padding:0 7px`·11px로 줄였습니다. 라이브 360px 3개 페이지 모두 컨테이너 좌우 패딩 **10px**, 첫 탭 `left 10`·마지막 탭 `right 350`, 한 줄·가로 넘침 0(`scrollWidth 360`). 320px는 패딩 7px·`left 7`/`right 313`, 390px는 패딩 10px·`left 10`/`right 380`으로 모두 넘침이 없습니다.
- **`손글씨 분석` 탭 아이콘 복구(`#10346`)** — Tabler 2.47.0에 `ti-pen`·`ti-quill`이 없어(`::before content none`) 아이콘이 비어 있었습니다. `/handwriting/`의 `ti-pen` 3곳(탭·`오늘의 글씨` 제목·`직접 쓰기` 버튼)과 결과 `다시 쓰기` 버튼(JS), `ti-quill` 1곳(`서양 — 기호에서 체계로`)을 각각 `ti-pencil`·`ti-feather`로 교체했습니다. 라이브 360px 4개 탭 실측: `ti ti-pencil`(분석, 12px·U+EB04) · `ti ti-list-check`(``) · `ti ti-books`(``) · `ti ti-typography`(``) — 모두 `<i>` 너비 12px의 실제 아이콘으로 렌더됩니다.
- **빌드·배포·검증** — `build_handwriting.py`·`build_penink.py`·`build_saju.py` 재빌드, `sw.js` `VERSION='singo-v3.39'`. 변경 파일: `handwriting/index.html`, `handwriting/font/index.html`, `pen-ink/index.html`, `fortune/index.html`, `sw.js`. 커밋 `33bc868` 푸시 → GitHub Pages **`built`**. 라이브 `https://singo.kr/handwriting/#font` 360×800 Playwright(OS 다크, 사이트 라이트·다크): iframe `color-scheme light`·배경 `rgb(255,255,255)`(라이트)/`rgb(21,35,29)`(다크), `0 / 123자` 색 `rgb(26,26,26)`/`rgb(232,241,236)`, 콘솔·페이지 오류 0·4xx/5xx 0. 서브탭 4개(사진 변환·템플릿·글꼴·쓰기) 전환 정상, 독립 `/handwriting/font/`도 OS 다크에서 라이트로 정상 표시. 스크린샷: `downloads/singo-live-2026-12-18/v339-fontmaker-light-360.png`, `v339-fontmaker-dark-360.png`, `v339-fontmaker-light-360-actions.png`, `v339-handwriting-360.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.39`로 활성화된 다음 방문부터 새 화면을 봅니다. `/fortune/` 320px 가로 넘침(`docW 333`)은 v3.37부터 남아 있는 입력폼 기존 항목으로 이번 탭 바 변경과 무관합니다(탭 바 자체 넘침 0).

## 3.21 (2026-12-18) ⚡ 신고/민원·정보검색 초기 상단 깜빡임 제거 · 모바일 첫 메뉴 줄 12.5px 확대 (캐시 v3.38)

사용자 제보(`#10158`)와 추가 요청(`#10170`)을 `singo.kr` v3.38에 반영했습니다. `data.json`·`pen-ink/data/`와 다른 페이지 데이터(3.8)는 그대로입니다. 사이트 커밋 `f995bcc`.

- **원인** — ① 모바일(≤760px) 첫 줄 유틸 아이콘을 `singo-common.js`(defer)가 `.util-wrap`에서 머리 줄로 옮겨, 첫 페인트에는 아이콘이 없다가 뒤늦게 나타남. ② icon webfont(tabler)가 늦게 오면 `<i>` 폭이 0→14px로 커져 아이콘 버튼이 16→30px로 벌어짐. ③ Google Fonts `display=swap`으로 Noto Sans KR이 늦게 오면 로고·메뉴 글자 폭이 바뀌며 상단이 한 번 출렁임. ④ `/`·`/info/`는 본문(카테고리 칩·태그·기관 카드)을 `data.json` fetch 뒤에야 그려 첫 페인트가 빈 화면→카드로 채워짐. ⑤ 인라인 CSS의 옛 `nav{order:2}` 규칙이 761~860px에서 실제 `.site-nav`에 걸려 로고·검색 뒤로 메뉴가 밀리고 가로 넘침(800px에서 863px).
- **수정** — 전 페이지 `</footer>` 뒤에 **파싱 시점 인라인 스크립트**를 넣어 첫 페인트 전에 `.util-right`→`.site-head .hi`, `.sos-btn`·`.sos-panel`→빠른 찾기 머리줄로 이동. `singo-common.css`에 `.ti { width:1em; height:1em; display:inline-block }`로 아이콘 자리 선점, Google Fonts `display=optional`(글꼴 늦으면 이번 화면은 대체 글꼴 유지, 교체 없음), `/`·`/info/`는 `loadData()`가 내장 `inlineData`로 **즉시 동기 렌더** 뒤 `data.json`은 같으면 다시 그리지 않음. 옛 `.header-inner`/`.logo`/`nav`/`.header-search` 규칙 삭제.
- **모바일 첫 메뉴 줄 확대(`#10170`)** — ≤760px `.nav-btn` 12px→**12.5px**, ≤430px `clamp(9.5px,3vw,10.8px)`→**`clamp(11px,3.5vw,12.5px)`**, 좌우 여백 4px 2px·letter-spacing -.5px. 360px 한 줄(6개 합 320px/342px, 여유 22px), 320px 11.2px, 큰 글씨 모드 360px 10px 한 줄 유지.
- **배포·검증** — `build.py`·`build_handwriting.py`·`build_penink.py`·`build_life.py`·`build_saju.py`·`build_policy.py` 재빌드, `sw.js` `VERSION='singo-v3.38'`. GitHub Pages `built`(커밋 `f995bcc`). 라이브 `https://singo.kr/`·`/info/` 360px: JS 차단·글꼴 CDN 차단 첫 페인트 상태와 JS·글꼴 정상 최종 상태의 헤더·본문 측정값 동일, 360×780 스크린샷 **픽셀 차이 0**. CPU 4×·1.6Mbps·150ms 지연에서 CLS **0.0001**(`/`·`/info/`), 빠른 로드 CLS 0, 첫 프레임부터 아이콘·칩·카드 표시. 320/360/390/430/800px에서 한 줄·가로 넘침 0(800px `docW` 863→800), 큰 글씨 360px OK, 8개 페이지 콘솔·HTTP 오류 0. 스크린샷: `downloads/singo-live-2026-12-18/v338-main-360.png`, `v338-info-360.png`(스로틀 캡처와 동일).
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.38`로 활성화된 다음 방문부터 새 화면을 봅니다. 극단적으로 느린 회선(500kbps 이하)에서는 HTML이 끝까지 도착하기 전에 첫 페인트가 나 헤더는 최종 상태지만 카테고리·카드는 HTML 도착 직후에 채워질 수 있습니다.

## 3.20 (2026-12-18) ✍️ 손글씨 메뉴 개편(글씨심리→손글씨) · 4탭(손글씨 분석·손글씨 자가진단·필적학 자료·글꼴만들기) · 필기도구 5종 아이콘 2-1-1-1-2 · 두 번째 메뉴 줄 38px 통일 (캐시 v3.37)

사용자의 확정 지시(`#9828`·`#10026`·`#10077`·`#10089`·`#10105`)를 `singo.kr` v3.37 한 번의 배포로 반영했습니다. `data.json`·`pen-ink/data/`·다른 페이지 데이터(3.8)는 그대로입니다. 사이트 커밋 `1f9e71d`.

- **상단 메뉴명 `글씨심리` → `손글씨`** — 6개 페이지 템플릿(`/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`)과 약관·개인정보 헤더, `assets/singo-common.js` 통합검색 라벨·그룹·부제를 `손글씨`로 바꿨습니다(검색어에는 `글씨심리`도 남김). 360px 상단 6메뉴(3글자) 간격 균일.
- **`/handwriting/` 4탭** — `손글씨 분석` · `손글씨 자가진단` · `필적학 자료` · `글꼴만들기`(우측, `ti-typography`). 내부 제목 `종이 글씨 8문항 자가진단` → **`손글씨 자가진단`**, `필적학 아카이브` → **`필적학 자료`**. 기존 `#archive`·`#check` 링크 유지, 새 `#font`(`?tab=font`) 추가.
- **`글꼴만들기` 탭 구현** — `work/handwriting_font/` 엔진·앱을 `handwriting/font/`(index.html·app.js·engine/*.js·template_meta.js·template_a4.pdf·template_a4.svg)에 통합해 `/handwriting/` 4번째 탭의 같은 출처 iframe으로 열립니다(서버·외부 라이브러리 0, 100% 브라우저).
  - ① 화면에서 123자 쓰기(만년필·붓·펜, `fm:strokes:*` 자동 저장·이어쓰기) ② 종이 사진 업로드(4모서리 마커 정렬→123칸 자동 추출, 합성 사진 123/123·약 0.95초) ③ A4 템플릿 PDF 저장(`template_a4.pdf`, 281,309바이트·`application/pdf` 200) ④ 글꼴 이름 → 실시간 `@font-face` 미리보기 → `.ttf` 다운로드(123자 채우면 글리프 11,297개·한글 11,172자·2.64MB·빌드 약 0.38초).
  - singo 라이트/다크 모드 자동 동기화(iframe 높이는 앱이 `postMessage`로 알려 자동 조절), 입력칸은 30px 규칙(`familyName`·`previewInput`), 토스트는 페이지 공통 `SingoToast` 사용.
- **필기도구 5종 아이콘 `2-1-1-1-2`(모두 ↙ 방향)** — 만년필 2번(블랙&골드 시가)·연필 1번(노랑 육각연필)·볼펜 1번(블루 클릭 볼펜)·붓 1번(원목 동양붓)·색연필 2번(크림슨 원목 색연필) SVG(`viewBox 0 0 36 36`, `rotate(-135 18 18)`)를 별도 줄에서 **본문 캔버스 하단 바의 `0획`과 `[⌄] [⌃]` 사이**로 옮겨 한 줄을 아꼈습니다. 360px·320px·큰 글씨 모드에서 겹침·넘침 0, 첫 터치 레이아웃 시프트 0.
- **두 번째 메뉴 줄 전 페이지 통일** — `/handwriting/`(4탭)·`/pen-ink/`(5탭)·`/fortune/`(6탭)의 탭 바를 같은 규격으로 맞췄습니다: **줄 높이 38px, 글자 12px(모바일)·13px(PC), 아이콘 13px(모바일)·15px(PC), 본문 위 여백 6px**, 360px에서 모두 한 줄·가로 넘침 0. `/fortune/`은 ≤430px에서 아이콘 위·글자 아래 2줄(44px)이던 것을 한 줄(아이콘+짧은 이름)로 바꿨습니다. `/`·`/info/`·`/life/`에는 두 번째 탭 메뉴 줄이 없습니다(내용 필터칩만).
- **필기 캔버스 터치 제스처 차단(`#10105`)** — 필기 캔버스(`#hwCanvas`·서명 캔버스·글꼴만들기 패드)와 `글씨심리` 미니앱 패드의 `touchstart`·`touchmove`(·`touchend`·`touchcancel`) 리스너(`passive:false`)에 `preventDefault()`와 **`stopPropagation()`**을 함께 걸어 왼쪽→오른쪽 필기 때 피클 앱 왼쪽 메뉴 스와이프로 이벤트가 새지 않게 했습니다(기존 `pointer*` 필기 정상). 캔버스 왼쪽 여백은 화면 끝에서 사이트 25px·미니앱 26px(≥20px).
- **미니앱(`글씨심리`, `dd2b39d9-23b0-4c08-a962-c21163ba65c8`)** — 필기도구 5종 SVG를 같은 `2-1-1-1-2` 조합으로 교체하고 터치 차단을 보강해 `mini-app update`(업로드 바이트 검증, `mini-app pull` SHA-256 `b6f6341e…f849` 로컬과 일치).
- **약관·개인정보 처리방침** — `글꼴만들기`의 브라우저 내 처리(필기 스트로크·사진 미전송), 기기 저장 항목(스트로크 좌표·글꼴 이름·미리보기 문장, 사진 미저장), 삭제 방법(`전체 비우기`)을 추가하고 탭 이름(`손글씨 분석`·`손글씨 자가진단`·`필적학 자료`)을 반영했습니다(시행일 2026-12-18 유지).
- **빌드·배포(2026-12-18)** — `build.py`·`build_saju.py`·`build_life.py`·`build_handwriting.py`·`build_penink.py`·`build_policy.py`·`build_chatbot.py` 재빌드, `sw.js` `VERSION = 'singo-v3.37'` + 글꼴만들기 자산 10개 프리캐시. 변경 파일: `index.html`, `info/index.html`, `life/index.html`, `handwriting/index.html`, `handwriting/font/*`(신규), `pen-ink/index.html`, `fortune/index.html`, `terms/index.html`, `privacy/index.html`, `assets/singo-common.js`, `sw.js`. GitHub Pages `built`(커밋 `1f9e71d`), 신규 자산 10개 모두 라이브 HTTP 200.
- **라이브 검증(2026-12-18, 360×800·실제 `https://singo.kr`, Playwright)** — 8개 페이지 상단 메뉴 `손글씨`·가로 넘침 0, 콘솔·페이지 오류 0·4xx/5xx 0. 두 번째 메뉴 줄 실측: `/handwriting/`·`/pen-ink/`·`/fortune/` 모두 **fontSize 12px · 아이콘 13px · 줄 높이 38px · 한 줄 · scrollWidth=360**. `/handwriting/` 하단 바 `0획`~`⌄⌃` 사이 5개 아이콘 한 줄·겹침 0, 캔버스 왼쪽 25px, 첫 터치 레이아웃 이동 0·`touchstart/touchmove` 기본동작 차단+전파 차단 확인. `글꼴만들기` 탭에서 123자 채워 **TTF 11,297글리프·한글 11,172자·2.64MB** 생성·`@font-face` 로드·미리보기, **템플릿 PDF 다운로드(200 OK)**, 사진 업로드 123칸 추출, iframe 다크 모드 동기화·입력칸 30px 확인. 스크린샷: `downloads/singo-live-2026-12-18/v337-handwriting-360.png`, `v337-fontmaker-360.png`, `v337-handwriting-padfoot-360.png`, `v337-fortune-360.png`, `v337-penink-360.png`.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.37`로 활성화된 다음 방문부터 새 화면을 봅니다. `/fortune/`은 320px에서 생년월일 입력폼의 시진 선택 칸(`.field.f-pick`) 때문에 가로 넘침(333px)이 남아 있으며(이번 탭 바 변경과 무관한 기존 항목), 360px에서는 정상입니다.

## 3.19 (2026-12-18) ⚡ 모바일 헤더 아이콘 줄 깜빡임 제거 · 만년필 도감 5탭(파카 제조일 판별) · 종류별 필터 · 명칭 정리 · 몽블랑 149/146 사진 (캐시 v3.36, 카탈로그 v2026.12.18-3)

사용자 제보(`#9869`·`#9891`·`#9924`·`#9940`·`#9951`·`#9992`·`#10005`)를 `singo.kr` v3.36 한 번의 배포로 반영했습니다. `data.json`·다른 페이지의 데이터(3.8)는 그대로이고, 공통 자산(`assets/singo-common.css`·`assets/singo-common.js`)과 `pen-ink/`·`terms/`·`sw.js`가 바뀌었습니다.

- **모바일 헤더 3번째 아이콘 줄 깜빡임(CLS) 제거** — 원인은 `@media (max-width:760px)`에서 `.util-wrap`이 초기 HTML/CSS 상태로 먼저 그려졌다가(높이 32.6px), `singo-common.js`의 `layoutNarrowHeader()`가 `.util-right`를 머리 첫 줄로 옮기고 나서야 숨겨져 첫 페인트에 아이콘 줄이 잠깐 나타났다 사라지던 것이었습니다(특히 인라인 JSON이 큰 `/pen-ink/`).
  - 좁은 화면에서 `.util-wrap { display: none !important; }`로 **처음부터 숨김**(JS 없이 연 상태에서도 `.util-wrap` 높이 0px, 표시 없음, 머리 높이 60px 유지).
  - JS 실행 전후로 머리 높이가 변하지 않게 `.site-head .hi`의 `min-height`를 아이콘이 들어온 두 줄 높이로 예약(≤430px 60px, 431~760px 57.5px, 큰 글씨 모드 57px/55px), 로고 자리에 `.util-right`와 같은 첫 줄 높이(`min-height: 28.2px`, 큰 글씨 24.1px)를 잡아 메뉴 줄이 6px 내려앉던 시프트도 제거, 메인의 `.wizard-head`에도 `min-height: 28px`를 미리 잡아 긴급 연결 버튼이 들어올 때 내용이 8.8px 밀리던 현상 제거.
  - `layoutNarrowHeader()`는 `DOMContentLoaded`를 기다리지 않고 `defer` 스크립트 실행 즉시(파싱 직후) 호출되는 기존 구조 그대로입니다.
  - **실측(로컬·라이브 360×800 Playwright)** — 일반 로드 CLS `/` 0 · `/pen-ink/` 0 · 전 페이지(`/info/`·`/fortune/`·`/life/`·`/handwriting/`·`/terms/`·`/privacy/`) 0. JS를 1.2초 지연시킨 시뮬레이션에서 `/`는 0(수정 전 0.040), `/pen-ink/`는 머리 높이 60px·`.util-wrap` 0px로 변동 없이 유지(잔여 CLS 0.50은 페이지 자체의 `DOMContentLoaded` 후 카탈로그 목록 렌더에 의한 것으로 헤더와 무관). 데스크톱 1280px에서 `.util-wrap` 정상 표시(높이 32.6px, 머리 54px), 360↔1280 리사이즈 시 정상 복원. 라이브 `/`·`/pen-ink/`·`/handwriting/` CLS 0, `.util-wrap` 높이 0px.
- **종류별 필터 분리** — 첫 화면(전체)에서 8개 필터가 4줄을 차지하던 것을 종류에 맞는 것만 노출하는 방식으로 바꿨습니다. **전체 = 제조사·상태**, **만년필 = 제조사·상태·연대·복각·닙 재질**, **잉크 = 제조사·상태·색상계열·테·펄·방수**. 종류를 바꾸면 숨겨진 필터의 선택값은 자동으로 비워지고 필터 계산에도 적용하지 않습니다(`.pk-filters[data-pk-ftype]` + `applyTypeFilters()`). 라이브 결과: 전체 251건(필터 2개), 만년필 158건(필터 5개, 연대 빈티지 38건), 잉크 93건(필터 5개, 색상계열 파랑 14건), 잉크→만년필→잉크 전환 뒤 색상계열 값 초기화 확인.
- **5탭 구성 · `파카 제조일 판별` 분리** — 도감 탭을 **도감 · 연대기 · 잉크·펜촉 · 파카 제조일 판별 · 보관함** 5개로 구성하고, 기존 `잉크·닙` 탭에 있던 파카 제조일(Date Code) 판별기 카드(`#pkParkerCard`, 입력 3방식 + 접이식 각인 규칙 표 5종)를 새 `panel-parker` 탭으로 옮겼습니다. `#parker`·`?tab=parker` 딥링크와 `history.replaceState` 해시도 대응합니다. 360px에서 5개 탭이 아이콘 포함 한 줄(전체 폭 360px, 가로 넘침 0, 탭 바 높이 38px로 `/handwriting/`과 동일)에 들어가고, 탭 바와 첫 카드 사이 간격은 6px로 다른 페이지와 같습니다(`#pkParkerCard`의 `pk-tools-full` `margin-top:12px`가 18px로 벌어지던 것 제거). 탭·카드 제목 아이콘은 Tabler 웹폰트에 없는 `ti-stamp` 대신 **`ti-calendar-time`**을 써서 실제로 보이도록 했습니다(5개 탭 아이콘 모두 렌더 폭 11.7px, 카드 제목 아이콘 16.7px). 1280px에서도 5탭 한 줄, 넘침 0.
- **명칭 정리** — 탭 라벨 `잉크·닙` → **`잉크·펜촉`**(긴 라벨 `잉크색 찾기 · 닙 굵기`), 카드 제목·버튼·안내 문구 `유사 잉크 매처` → **`잉크색 찾기`**(상세 모달 버튼 `잉크색 찾기`, meta/OG/twitter 설명, `terms/` 서비스 설명, 통합검색 항목 제목). 통합검색 검색어에만 옛 표현 `유사 잉크 매처`를 동의어로 남겼습니다.
- **몽블랑 149/146 사진 정리(`#9891`)** — `pen:montblanc:meisterstuck-149`의 대표 사진은 Wikimedia Commons `Montblanc-Füller - Meisterstück 4810 Pix-9708.jpg`(Raimond Spekking)로, 가느다란 골드 트림 펜이라 149(굵은 시가형)가 아닌 다른 모델 사진이었습니다. `primary_full`과 사진 목록에서 제거해 `detail_only`(닙 접사 `…149_2.webp`만 상세 모달에 표시)로 정리하고 목록 카드는 `실제 사진 없음`이 됩니다. `pen:montblanc:meisterstuck-146` 사진도 확실한 146 단일 컷이 아니어서(책상 위 잉크병·캡과 함께 찍힌 사진이고 기존 `source_note`에도 사진만으로 146/149 구분이 불확실하다고 적혀 있음) 함께 제거해 사진 없는 항목으로 정리했습니다. `pen_ink_media.json` counts: pen_models 49→48, primary_full 41→39, detail_only 8→9, pen_photos 74→72, total_files 130→128. `pen-ink/media/pens/pen_montblanc-meisterstuck-149_1.webp`·`…146_1.webp` 삭제(라이브 404), `…149_2.webp`·`…145_1.webp` 라이브 200, 149 상세 모달에는 닙 접사 사진만 표시.
- **미니앱(`만년필 도감`, `02fd7fbf-1085-4cc7-a131-d1118e29d6c4`)** — 같은 변경을 반영해 `mini-app update` 2회(최종 72개 파일). 도감 종류를 **전체 251 / 만년필 158 / 잉크 93** 3개로 바꾸고 종류별 필터(전체 제조사·상태 / 만년필 +연대·복각·닙 재질 / 잉크 +상태·색상계열·테·펄·방수)와 전환 시 초기화 적용, 탭을 **도감 · 연대기 · 잉크·펜촉 · 파카 제조일 판별 · 보관함** 5개로 구성해 파카 판별기(`#pdcApp`)를 새 `p-parker` 패널로 이동, 명칭 정리와 몽블랑 149/146 사진 제거(149는 닙 접사만, 146은 사진 없음) 반영. 360px에서 5탭 한 줄·넘침 0(컨테이너 328px/스크롤 328px), 필터 분리·초기화·149/146 표시·파카 판별 `IIIL` 동작을 로컬 Playwright로 확인.
- **빌드·배포(2026-12-18)** — `_build/build_penink.py` 검증 통과, `pen-ink/index.html` 1,029,576바이트, `sw.js` `VERSION = 'singo-v3.36'`. 사이트 커밋 `144c01b`(헤더·5탭·필터·사진) → `9ee99b6`(명칭 정리) → `5af64b2`(탭 아이콘·간격), GitHub Pages 빌드 `built`, 라이브 `/`·`/pen-ink/` 200, `sw.js` `singo-v3.36`.
- **라이브 검증(360×800·1280×900 Playwright)** — `/pen-ink/` 오류 0·4xx 요청 0, 5탭(도감·연대기·잉크·펜촉·파카 제조일 판별·보관함) 한 줄, 각 탭 아이콘 글리프 렌더, 탭 바 높이 38px·첫 카드 간격 6px(`/handwriting/` 38px·6px와 동일), 필터 전체 2개/만년필 5개/잉크 5개 및 전환 초기화, 파카 탭 `IIIL`→`1993년 1분기 유력`·규칙 표 5종·딥링크 `#parker`, 149/146 `실제 사진 없음`·149 상세 닙 접사 1장, 데스크톱 `.util-wrap` 표시·5탭 한 줄. 스크린샷: **`downloads/singo-live-2026-12-18/v336-pen-ink-360.png`**, **`v336-pen-ink-parker-360.png`**, **`v336-pen-ink-1280.png`**, **`v336-main-360.png`**.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.36`으로 활성화된 다음 방문부터 새 화면을 봅니다. 공개 라이선스 사진 한계로 실제 사진이 없는 항목은 만년필 119종(대표 사진 39종만 있음)·잉크 74색으로 늘었습니다(146 사진 제거분 포함). `/pen-ink/`는 `DOMContentLoaded` 뒤 카탈로그를 렌더하므로 JS를 인위적으로 늦추면 페이지 내용 시프트가 남지만, 헤더 높이·`.util-wrap`은 변하지 않습니다.

## 3.18 (2026-12-18) 🖋️ 만년필 도감 빅4 112종 · 잉크 실사진/전체·세부 사진 분리 · 브랜드명 5개 · 파카 제조일 판별기 (캐시 v3.35, 카탈로그 v2026.12.18-3)

`/pen-ink/`만 바뀌었습니다(`data.json`·다른 페이지는 3.8 그대로). 요청한 4가지 업데이트를 모두 통합해 `singo.kr` v3.35로 배포했습니다.

- **빅4 112종 추가 → 만년필 158종 · 모델별 세대 변화** — `work/pen_ink_big4/big4_catalog_and_media.json`을 병합했습니다. 기존 46종 + 신규 112종(펠리칸 +24·파카 +32·몽블랑 +18·워터맨 +38)이고, 기존 빅4 12종도 최신 조사로 보정했습니다(예: 파카 51 단종 1978·몽블랑 146 출시 1949·펠리칸 M805 Ocean Swirl 한정). 각 모델에 `evolution_history`(65종 세대별 변화), `model_changes`(전신·후속·복각·변형), `key_features`, `first_release_note`, `uncertainty`를 담고, 제조사에는 `generation_story`와 확장 연대기(몽블랑 4→9건·워터맨 4→8건 등)를 넣었습니다(연대기 탭 **409건**). 상세 모달에 **핵심 특징 · 출시 메모 · 세대별 변화 · 전신/후속/복각 연결(모델 간 이동 버튼) · 변형·파생 · 확인 필요** 섹션을 추가했고, 닙 옵션 정보가 없는 112종은 표에 ‘굵기 옵션 정보 없음’으로 안전하게 표시합니다.
- **잉크 93색(+4) · 만년필 전체/세부 사진 분리 · 잉크 실사진** — APK 도감 카탈로그에서 사이트에 없던 4색(**이로시주쿠 키리사메·츠츠지, 세일러 블루블랙, 파카 퀸크 블랙**)과 라인 2개(`line:sailor-standard`, `line:parker-quink`)를 정식 메타데이터로 합쳐 **89→93색**이 됐습니다. `pen_photo_roles.json`·`ink_media_manifest.json`을 정본으로:
  - **만년필 목록 카드**는 한 자루 전체 모습이 확인되는 `primary_full` **41종**만 사진으로 보여 주고, 세부 사진만 있는 **8종**(커스텀 74·캡리스·메트로폴리탄·파카 50 팔콘·럭키 커브·펠리칸 400NN·M600·3776 에메랄드)은 목록에서 ‘실제 사진 없음’ + 상세 모달 갤러리에서만(닙 접사·부분 크롭·단체샷) 보여 줍니다. 사진이 없는 나머지 모델(총 117종)도 목록에 ‘실제 사진 없음’.
  - **잉크**는 병 실사진 **19색(21장)** + 시필·발색 스와치 **1색**(이로시주쿠 신료쿠, Flickr CC BY 2.0 `ChrisL_AK`) = **22장**을 반영했습니다. 사진이 없는 74색은 ‘실제 사진 없음’과 작은 대표색 칩(HEX 추정)으로 구분합니다. 모든 사진 캡션에 저작자·라이선스 링크·출처 링크(Wikimedia Commons / Flickr)와 메모를 표기합니다.
  - 신규 이미지 52개(펜 45 + 잉크 7)를 WebP(긴 변 840px 이하, q80)로 변환해 `media/pens`(73)·`media/inks`(22)에 넣었고, 페이지 전체 미디어 130개 파일이 라이브에서 HTTP 200입니다.
- **브랜드명 5개 일괄 변경** — `파카`(파커/파크) · `에버샤프`(에버쉐이프/월-에버셰이프) · `쉐퍼`(셰퍼) · `글입다`(웨어링귤) · `마비 토드`(메이비 토드/마비에 토드). 이름·요약·연혁·사진 메모·**검색 별칭(`aliases`)과 `search_text`에서도 구 한글 표기를 전부 제거**했습니다. 라이브 검색에서 `파카` 37건·`쉐퍼` 2·`에버샤프` 1·`글입다` 4·`마비 토드` 1, 구 표기 `파커`·`셰퍼`·`에버셰이프`·`웨어링귤`·`메이비 토드`는 모두 0건입니다.
- **파카 제조일(Date Code) 판별기 + 접이식 각인 규칙 표** — `잉크·닙` 탭 아래 새 카드로 넣었습니다. 직접 입력(예시 칩 12개)·현행 버튼(QUALITYPEN 연도 글자 10개+분기/순서/점 위치+1980년대 E/C/L/I)·빈티지 버튼(한 자리+점/두 자리/1950년대) 3가지 방식이며, `IIIL`→1993년 1분기(후보 2013년 1분기), `Q.III`→2000년 1분기(후보 2020년), `4..`→1944년 2분기(낮은 후보 1954년)로 판별합니다. 접이식 **파카 각인 규칙 표** 5종(QUALITYPEN 대조표·1979~2026 표기 규칙+연대별 전체 코드표·빈티지 규칙+점 배치 다이어그램·모델 단서·출처/유의사항)을 함께 붙였고, 입력칸·버튼 30px·다크 모드·360px 가로 넘침 0을 확인했습니다. 원본 `parker_datecode_widget.html`의 세그먼트 버튼 선택자(`#` 누락) 버그를 발견해 위젯과 `_build` 사본 모두 고쳤습니다.
- **빌드·배포(2026-12-18)** — `_build/build_penink.py` 게이트(만년필 ≥150·잉크 ≥90, dataset_hash, 옛 브랜드 표기 0, 사진 메타·역할·파일 존재·counts 일치) 통과, `pen-ink/index.html` 1,030,173바이트, `sw.js` `VERSION = 'singo-v3.35'`. 변경 파일: `pen-ink/index.html`, `pen-ink/data/pen_ink_catalog.json`(v2026.12.18-3, 해시 `sha256:b4f52b03347efc75…`), `pen-ink/data/pen_ink_media.json`, `pen-ink/media/pens/*` 45개·`pen-ink/media/inks/*` 7개 신규, `sw.js`, `README.md`. 사이트 커밋 `9510c50`, GitHub Pages 빌드 `built`.
- **라이브 검증(2026-12-18, 360×800·1280×900 Playwright)** — `/pen-ink/` 200, `sw.js` `singo-v3.35`, **158종 · 93색** · 카드 251장(만년필 158/잉크 93), 목록 이미지 만년필 41·잉크 19·색상 칩 74·플레이스홀더 117, 미디어 130개 HTTP 200·깨진 이미지 0, 커스텀 74(목록 이미지 0/플레이스홀더 1 → 상세 사진 2)와 라미 2000(목록 1 → 상세 3) 분리, 신료쿠(목록 1 → 상세 2, Flickr 출처), 펠리칸 100 세대 변화 3·연결 1·핵심 특징 1과 연결 버튼 이동, 파카 판별기 `IIIL`/`Q.III`/`4..` 동작·현행 버튼 `Q.III`→분기 변경 `Q.I`, 360/1280 가로 넘침 0, 콘솔·페이지 오류 0, 다크 모드 배경 `rgb(21,35,29)`·결과 표시 확인. 스크린샷: `downloads/singo-live-2026-12-18/v335-pen-ink-360.png`, `v335-parker-datecode-360.png`(추가: 1280·다크).
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.35`로 활성화된 다음 방문부터 새 화면을 봅니다. 공개 라이선스 사진 한계로 만년필 117종·잉크 74색은 실제 사진 없음으로 남아 있습니다. 4색 잉크(키리사메·츠츠지·세일러 블루블랙·파카 퀸크 블랙)는 plan의 89색 대신 APK 카탈로그 기준으로 93색에 맞춰 넣었습니다(사용자 확인).

## 3.17 (2026-12-18) ✏️ 글씨심리 팬그램2 문장 교체 · 버튼 문구/위치 개편 · 필기도구 5종 SVG 아이콘 (캐시 v3.34, 데이터 3.8 그대로)

사용자의 글씨심리 화면 3가지 요청(`#9722`)과 추가 요청("필기도구도 필기입력창 아래로 옮겨줘", `#9736`)을 반영했습니다. `data.json`·`pen-ink/data/`는 그대로입니다.

- **`팬그램 2 · 모든 자모` 문장 교체** — 기존 `키스의 고유 조건은 입술끼리 만나야 하고, 특별한 기술은 필요치 않다.`를 건전하고 자연스러운 문장 **`토요일 오후, 고양이와 유리창가에 앉아 산들바람을 맞으며 커피 한 잔을 나눈다.`**(32음절)로 바꿨습니다. Python 유니코드 자모 분해로 검증: 기본 자음 14자 초성 모두 포함(ㄱ2·ㄴ2·ㄷ2·ㄹ2·ㅁ2·ㅂ1·ㅅ1·ㅇ13·ㅈ1·ㅊ1·ㅋ1·ㅌ1·ㅍ1·ㅎ2), 기본 모음 10자 모두 포함(ㅏ12·ㅑ1·ㅓ1·ㅕ1·ㅗ3·ㅛ1·ㅜ2·ㅠ1·ㅡ4·ㅣ4), 빠진 자모 0개.
- **버튼 문구 변경 + 필기 입력창 아래로 이동** — `가이드 글씨 숨기기`→**`문장 숨기기`**(토글 시 `문장 보이기`), `한 획 취소`→**`획 지우기`**, `지우기`→**`전체 지우기`**. `.hw-tools` 3버튼 묶음을 문장 선택 줄(`.hw-controls`)에서 빼내 본문 필기창(`.hw-pad-wrap`) 바로 아래·`서명 비교`(`details.hw-sign-box`) 위로 옮겼고, 360px에서도 한 줄(각 104·93·104px, 간격 5px)에 들어갑니다. 큰 글씨 모드도 한 줄 유지.
- **필기도구 5종 — 글자 대신 SVG 아이콘** — 만년필·연필·볼펜·붓·색연필 버튼의 텍스트 라벨을 빼고 각 도구의 특징이 구분되는 인라인 컬러 SVG 아이콘(만년필=초록 축+금색 촉, 연필=노란 몸통+분홍 지우개, 볼펜=파란 몸통+클립, 붓=갈색 손잡이+검은 붓털, 색연필=빨간 몸통+흰 물결무늬)으로 교체했습니다. `aria-label`과 `title`에는 도구명을 유지했고, 선택 시 진한 테두리+연초록 배경+2px 링(다크 모드는 초록 테두리+링)으로 강조합니다. 360px에서 5개 버튼이 한 줄(각 58×44px)에 들어가며, **필기도구 줄(`.hw-pens`)도 사용자 추가 요청에 따라 본문 필기창 바로 아래로 함께 옮겼습니다**(순서: 문장 선택 → 입력 방식 배지 → 본문 필기창 → 필기도구 5종 → 문장 숨기기·획 지우기·전체 지우기 → 서명 비교).
- **미니앱(`글씨심리`, `dd2b39d9-23b0-4c08-a962-c21163ba65c8`)** — 같은 SVG 아이콘 5종으로 교체하고 `.pens` 줄을 캔버스(`.writing`) 바로 아래로 옮겼습니다(기존 `되돌리기`·`전체 지우기`·`칸 보기` 버튼은 기능이 달라 라벨 유지, 캔버스 아래에 이미 위치). `mini-app update` 후 `pull` 바이트 일치 확인.
- **빌드·배포(2026-12-18)** — `_build/build_handwriting.py` 빌드, `sw.js` `VERSION = 'singo-v3.34'`. 변경 파일: `handwriting/index.html`, `sw.js`, `README.md`. 사이트 커밋 `053ce39`, GitHub Pages `built`. `projects/singo/pen-ink/data/` 무변경.
- **검증(로컬·라이브 360×800 모바일 에뮬레이션, Playwright)** — DOM 순서 `필기창 < 필기도구 < 버튼 < 서명 비교` 및 모두 카드 안·가로 넘침 0(360px), 아이콘 5개 라벨/타이틀/텍스트 빈값/SVG 1개씩·한 줄, 버튼 문구·한 줄, 문장 숨기기 토글(캔버스 가이드 픽셀 12,600→0→12,187, 문구 `문장 숨기기`↔`문장 보이기`), 도구 5종 클릭 시 `aria-checked`·`localStorage`·획 색상(만년필 `#1B4D3E`·연필 `#3B3F42`·볼펜 `#1E3A5F`·붓 `#141615`·색연필 `#B9542E`) 각각 일치, Web Audio 음원 생성 확인, 획 지우기(5획→4획)·전체 지우기(→0획), 큰 글씨 모드 한 줄, 콘솔·페이지 오류 0건, `sw.js` `singo-v3.34` 응답·활성 캐시 `['singo-v3.34']`. 스크린샷: **`downloads/singo-live-2026-12-18/v334-handwriting-360.png`**, **`downloads/singo-live-2026-12-18/v334-handwriting-pangram2-360.png`**.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.34`로 활성화된 다음 방문부터 새 화면을 봅니다. 가이드 글씨 줄바꿈은 기존처럼 글자 단위라 `앉아`가 줄 경계에서 나뉠 수 있습니다(기존 문장과 동일한 규칙).

## 3.16 (2026-12-18) 🔊 글씨심리 색연필 필기음 잔류 수정 · 창 조절 아이콘 방향 교정 · 전 페이지 입력칸 30px (캐시 v3.33, 데이터 3.8 그대로)

사용자가 실기기로 제보한 글씨심리 2건과 추가 요청(선택·검색창 높이 30px)을 반영했습니다. `data.json`·`pen-ink/data/`는 그대로입니다.

- **색연필(및 모든 도구) 필기음 잔류 버그 수정** — 원인은 Web Audio 그래프에서 LFO(색연필 17Hz·깊이 0.012)가 최종 출력 gain 노드의 `gain` AudioParam에 직접 연결(`lfoDepth.connect(gain.gain)`)돼 있던 것이었습니다. `stop()`이 `setTargetAtTime(0.0001)`로 gain을 내려도 LFO 진동이 ±0.012만큼 계속 더해져 획을 마쳐도 소리가 남았습니다. 그래프를 `src → band → modGain(LFO 연결) → master → destination`, `src → low → lowGain → master → destination`으로 바꿔 **최종 `master` gain 노드에는 어떤 LFO도 연결하지 않았고**, `stop()`에서는 LFO가 붙은 `modGain`·`lowGain`·`lfoDepth`를 0으로 닫은 뒤 `master.gain`을 0.04초 램프로 정확히 0까지 내리며(80ms 뒤 `value=0` 고정), `pointerdown`(정지 상태)에도 110ms 안전 타이머를 걸었습니다. `pointerup`/`pointercancel`/`lostpointercapture`/`blur`/도구 전환/무음 토글에서 즉시 닫힙니다. `_build/handwriting.js`와 글씨심리 미니앱(`miniapps/geulssi-mind/index.html`) 모두 동일하게 수정했습니다.
- **창 조절 버튼 아이콘 방향 교정** — 버튼 순서(`[창 늘리기] [창 줄이기]`)와 ID·기능은 그대로 두고 아이콘만 서로 맞췄습니다: `#hwPadTaller`(창 늘리기) → `ti-chevrons-down`(⌄ 아래로 창을 늘림), `#hwPadShorter`(창 줄이기) → `ti-chevrons-up`(⌃ 위로 창을 줄임). 글씨심리 미니앱도 `#padTaller` → `#glyph-chevrons-down`, `#padShorter` → `#glyph-chevrons-up`으로 맞춰 `mini-app update` 완료(원본과 pull 바이트 일치).
- **전 페이지 선택·검색·입력창 30px 통일** — v3.32에서 38px로 맞췄던 `.sg-input`·`.sg-select`·`.sg-sel > select`·`.sg-sel-btn`·`.search-wrap`·`.header-search`·`.site-head .head-search`·`.field input/select`·`.pick-btn`·`.year-input`·`.fld input/select`·`.lun-f input/select`·`.search-row input`·`.hw-controls select`·`.pk-search`·`.pk-filters select`·`.pk-field input/select`·`.pk-item-fields`·`.pk-match-controls`·`.pk-nib-controls`·`.pk-nib-text-in`을 **`height:30px; min-height:30px; padding:3px 9px; font-size:13px`** 수준으로 줄였습니다(`assets/singo-common.css`와 5개 템플릿: `index`·`life`·`handwriting`·`pen-ink`·`saju`).
- **빌드·배포(2026-12-18)** — `build.py`·`build_saju.py`·`build_life.py`·`build_handwriting.py`·`build_penink.py` 재빌드, `sw.js` `VERSION = 'singo-v3.33'`. 변경 파일: `assets/singo-common.css`, `index.html`, `info/index.html`, `fortune/index.html`, `life/index.html`, `handwriting/index.html`, `pen-ink/index.html`, `sw.js`, `README.md`. 사이트 커밋 `0126080`, GitHub Pages 빌드 `built`.
- **검증(로컬·라이브 360×800 모바일 에뮬레이션, Playwright + Web Audio 그래프 검사)** — 도구 5종(만년필·연필·볼펜·붓·색연필) 각각 획 중 `master.gain=1` → `pointerup` 150ms 뒤 `master.gain=0`, 내부 gain(mod·low·lfoDepth) 모두 0, `master`에 LFO 파라미터 연결 0건(LFO는 프리게인에만 연결). 정지 상태 자동 닫힘(110ms)·도구 전환·무음 토글·blur 즉시 0, 미니앱 동일 통과. 버튼: 늘리기 `chevrons-down`·줄이기 `chevrons-up`, 클릭 시 캔버스 260→380→260px(미니앱 444→564→444px). 입력칸: 로컬 184개·라이브 `/`·`/info/`·`/life/`(도구 18개 65개)·`/pen-ink/`·`/fortune/`·`/handwriting/` 컨트롤과 `.search-wrap`·`.pk-search`·`.pick-btn` 모두 30px, 콘솔·페이지 오류 0건. `sw.js` `singo-v3.33` 응답, 활성 캐시 `['singo-v3.33']`. 스크린샷: **`downloads/singo-live-2026-12-18/v333-handwriting-buttons-360.png`**.
- **남은 주의** — 재방문자는 서비스워커 캐시가 `singo-v3.33`으로 활성화된 다음 방문부터 새 화면을 봅니다.

## 3.15 (2026-12-18) 🔤 큰 글씨 모드 헤더 로고·모달 잘림 수정 · 전 페이지 입력칸 높이 38px 통일 (캐시 v3.32, 데이터 3.8 그대로)

큰 글씨 모드(`html.bigtext`, `body zoom 1.2`)에서 좁은 화면의 로고가 사라지고 모달이 화면 위아래로 잘리던 문제를 고치고, 페이지마다 달랐던 입력칸 높이를 38px 하나로 맞췄습니다. `data.json`·`pen-ink/data/`는 그대로입니다.

- **큰 글씨 모드에서도 `singo.kr` 로고 유지** — `assets/singo-common.css`에서 `html.bigtext .site-head .site-logo { display:none }` 두 규칙을 없애고, 로고는 `flex:0 0 auto; flex-shrink:0`으로 그대로 두었습니다. 대신 `bigtext`일 때 로고 글자(`.lf-mini`) 13px, `.hi` 좌우 여백 7px·간격 4px, 유틸 아이콘 여백 4px 5px·간격 2px·아이콘 12.5px·`가-` 12px로 줄여 320~360px에서도 로고 + 모든 유틸 아이콘이 첫 줄에 겹침·잘림 없이 앉습니다. 360px 큰 글씨 실측: 로고 `x 8.4~66.6`, 아이콘 줄 `164.8~351.6`(메인 6개)/`196.2~351.6`(5개), 320px 메인: 아이콘 줄 `124.8~311.6`로 화면 안. 2줄 6개 메뉴는 그대로(360px 10px·320px 10px, 자간 -0.6px).
- **큰 글씨 모드 모달 위아래 잘림 방지** — `body`의 `zoom:1.2` 때문에 `vh`도 1.2배가 되어 `86vh`가 실제 103vh가 되던 문제입니다. `html.bigtext`일 때 `.inst-modal`(홈 화면 추가)·`.sg-modal`(통합검색·QR·오류 제보·도감 상세)·`.modal`(기관 상세·서식·사기 조회·골든타임·해외직구)을 위에서부터 스크롤(`align-items:flex-start; overflow-y:auto; padding:12px 10px`)로 바꾸고, 카드는 `max-height: calc(86dvh / 1.2)`(약 71dvh, `vh` 폴백) + `overflow-y:auto` + `margin-top/bottom:auto`로 안전하게 가운데 정렬했습니다. 셀렉트 바텀시트 `.sg-sheet-panel`도 같은 상한을 적용했고, 메인 전용 챗봇 바텀시트는 `_build/chatbot.ui.js`→`build_chatbot.py`로 `html.bigtext`를 host `data-bigtext`에 비추어 모바일 높이·여백을 1.2로 나누게 했습니다(`chatbot-widget.css`). 360×800 큰 글씨 실측: 홈 화면 추가 카드 `y 56~744`, 통합검색·상세·도감 상세 모두 제목·닫기 버튼이 뷰포트 안, 카드 내부 스크롤 동작(도감 상세 2,717px→573px 창).
- **전 페이지 입력칸 높이 38px 통일** — 페이지마다 33px(`/fortune/`)·37~39px(`/`·`/handwriting/`·`/pen-ink/`)·40~42px(`/life/`)로 달랐던 검색창·텍스트/숫자/날짜 입력·`<select>`·커스텀 셀렉트 버튼(`.sg-sel-btn`)·연/월/일 선택 버튼(`.pick-btn`)을 `height:38px; min-height:38px; box-sizing:border-box; padding:6px 10px`(페이지별 좌우 여백만 유지)로 맞췄습니다. 검색 상자는 바깥 상자(`.search-wrap`·`.pk-search`·`.header-search`)를 38px로 하고 안쪽 input이 꽉 채웁니다. `index.template.html`(`.field input/select`, `.search-wrap`, `.header-search`), `life.template.html`(`.fld`, `.lun-f`, `.search-row`), `handwriting.template.html`(`.hw-controls select`), `pen-ink.template.html`(`.pk-search`, `.pk-filters`, `.pk-field`, `.pk-item-fields`, `.pk-match-controls`, `.pk-nib-controls`, `.pk-nib-text-in`), `saju.template.html`(`.field select/input`, `.year-input`, `.pick-btn`, `.year-pick .year-input`), `singo-common.css`(`.sg-input`·`.sg-select`·`.sg-sel > select`)를 정리했습니다. 전수 측정 결과 로컬 254개·라이브 202개 컨트롤 모두 38px.
- **빌드·배포(2026-12-18)** — `build.py`·`build_saju.py`·`build_life.py`·`build_handwriting.py`·`build_penink.py`·`build_policy.py`·`build_chatbot.py` 재빌드, `sw.js` `VERSION = 'singo-v3.32'`. 변경 파일: `assets/singo-common.css`, `assets/chatbot-widget.css`, `assets/chatbot-widget.js`, `index.html`, `info/index.html`, `fortune/index.html`, `life/index.html`, `handwriting/index.html`, `pen-ink/index.html`, `sw.js`, `README.md`. 커밋 `72dd499`, GitHub Pages 빌드 `built`.
- **라이브 검증(360×800 모바일 에뮬레이션, `https://singo.kr` 8개 페이지, 182개 항목 통과·실패 0)** — 8개 페이지 모두 큰 글씨 모드에서 로고 표시·아이콘 겹침 없음·2줄 메뉴 한 줄 유지·가로 넘침 0, `가+`→`가-`·새로고침 유지. 홈 화면 추가·통합검색·QR·제보·기관 상세·사기 조회·도감 상세·챗봇 시트 모두 뷰포트 안, 입력칸 202개 전부 38px. `sw.js` `singo-v3.32` 응답, 활성 캐시 `['singo-v3.32']`, 콘솔·페이지 오류 0건. 스크린샷: **`v332-bigtext-header-360.png`**, **`v332-bigtext-modal-360.png`**, `v332-bigtext-pkdetail-360.png`, `v332-bigtext-detail-360.png`, `v332-bigtext-chatbot-360.png`, `v332-inputs-{main,life,penink,fortune}-360.png`.
- **남은 주의** — 320px 큰 글씨 모드 `/fortune/`은 이번 수정 전부터 있던 가로 4px 넘침(scrollWidth 324)이 그대로입니다(헤더·모달·입력칸은 정상). 재방문자는 서비스워커 캐시가 `singo-v3.32`로 바뀐 다음 방문부터 새 화면을 봅니다.

## 3.14 (2026-12-18) 📐 모바일 상단 2줄 헤더 · 글씨심리 창 조절 아이콘 버튼 (캐시 v3.31, 데이터 3.8 그대로)

모바일(≤760px) 상단을 **로고+유틸 아이콘 1줄 · 6개 메뉴 1줄**의 두 줄로 줄이고, 글씨심리 본문창 높이 버튼을 아이콘만 남겼습니다. `data.json`·`pen-ink/data/`는 그대로입니다.

- **중복 제목 밴드 숨김** — 6개 메뉴 페이지(`/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`)는 선택된 메뉴가 이미 강조되므로 모바일에서 초록 제목 밴드(`.hero`)를 `display:none`으로 숨겼습니다(데스크톱은 그대로). 메뉴에 없는 `/terms/`·`/privacy/`는 `.hero.hero-doc`(높이 29.5px·제목 15px)의 콤팩트한 1줄 제목을 남깁니다.
- **유틸 아이콘을 로고 줄로 통합** — `assets/singo-common.js`의 `layoutNarrowHeader()`가 ≤760px에서 `.util-right`(사기 조회·통합검색·다크·QR·가+·홈 화면 추가)를 `.site-head .hi` 안으로 옮겨 로고 오른쪽에 배치하고, 빈 `.util-wrap`은 `html.sg-hdr-util`로 숨깁니다. 넓은 화면에서는 원래 자리(히어로 아래 유틸 바)로 되돌리며, 창 너비를 넘나들 때도 `matchMedia` 변경에 맞춰 이동/복원합니다. 모바일 머리 안 아이콘은 반투명 흰 알약(가+·다크 켜짐은 초록 강조, 사기 조회는 따뜻한 색)으로 바꿨고 글자 라벨은 숨겼습니다(큰 글씨는 `가+`↔`가-` 그대로). 360px에서 아이콘 줄 150~351px, 로고 9~66px로 겹침·넘침이 없고 헤더는 59.1px입니다(기존 50px 헤더+44px 제목 밴드+33px 유틸 줄 → 2줄 59px).
- **메인 긴급 연결은 '빠른 찾기' 카드 머리줄로** — `#sosPanel`과 `.sos-btn`을 모바일에서 `.wizard-head`의 `빠른 찾기`와 `어디인지 모르겠어요` 사이 오른쪽에 작게 넣었습니다. 펼치면 카드 안에서 바로 아래에 112·119·109·1332·1366과 상황별 골든타임 버튼이 열립니다. 첫 화면의 빠른 찾기 카드가 y=142→65px, '어떤 문제인가요?'가 191→113px로 올라왔습니다.
- **기존 기능 유지** — 6개 메뉴 간격 균일(v3.27, 360px 간격 18.5px·편차 0), 큰 글씨 `가+`↔`가-` 토글(v3.29, 큰 글씨에서도 `가-`·`aria-label="기본 글씨 크기"`·새로고침 유지), `.skip-link` 숨김(v3.25)을 그대로 지켰습니다. 320px·760px·큰 글씨 모드에서도 가로 넘침 0.
- **글씨심리 창 늘리기/줄이기 아이콘 버튼** — 본문 필기 캔버스 하단 바의 `↕ 창 늘리기`·`↕ 창 줄이기` 글자를 없애고 Tabler 아이콘(`ti-chevrons-up`/`ti-chevrons-down`, 32×30 원형 버튼, `aria-label`·`title` 유지)만 남겼습니다. 그 아래 설명 문구(`빠르면 가늘게, 천천히 쓰면 굵게 · ↕ 버튼으로 창 높이 조절`)와 `#hwPadHint`를 제거했습니다. 높이 120px씩 조절(260→380→260px)과 터치 동작은 그대로입니다. 글씨심리 미니앱(`dd2b39d9-23b0-4c08-a962-c21163ba65c8`)도 같은 두 버튼을 44×44 아이콘 버튼(SVG 글리프 추가, `aria-label` 추가)으로 바꿔 `mini-app update` 완료.
- **빌드·배포(2026-12-18)** — `build.py`·`build_saju.py`·`build_life.py`·`build_handwriting.py`·`build_penink.py`·`build_policy.py` 재빌드, `sw.js` `VERSION = 'singo-v3.31'`. 변경 파일: `assets/singo-common.css`, `assets/singo-common.js`, `handwriting/index.html`, `terms/index.html`, `privacy/index.html`, `sw.js`, `README.md`. 사이트 커밋 `036d594`, GitHub Pages 빌드 `built`.
- **라이브 검증(360×800 모바일 에뮬레이션, `https://singo.kr` 8개 페이지)** — 모두 HTTP 200, 문서 폭 360px(가로 넘침 0), 헤더 59.1px(2줄: 1줄 로고 9~66px+아이콘 150/183~351px, 2줄 메뉴 18.5px 간격 편차 0), 6개 메뉴 페이지 `.hero` 숨김·`/terms/`·`/privacy/` `.hero-doc` 29.5px, `.util-wrap` 숨김. 메인 긴급 연결은 `.wizard-head` 안(`[wizard-label, sos-btn, wizard-help]`)에서 열림/닫힘, 헤더 다크·큰 글씨(`가+`→`가-`→새로고침 유지)·QR·통합검색·사기 조회 모달 모두 동작, `.skip-link` 화면 밖. 글씨심리 아이콘 버튼 텍스트 없음·`ti-chevrons-up/down`·`#hwPadHint` 없음·캔버스 260→380→260px. 데스크톱 1280px은 헤더 54px·히어로 54px·유틸 바 그대로(긴급 연결도 유틸 바 왼쪽). `sw.js` `singo-v3.31` HTTP 200, 활성 캐시 `['singo-v3.31']`, 콘솔·페이지 오류 0건. 스크린샷: `downloads/singo-live-2026-12-18/v331-header-main-360.png`, `v331-header-handwriting-360.png`, `v331-header-main-sos-open-360.png`, `v331-header-main-dark-360.png`, `v331-header-main-bigtext-360.png`, `v331-handwriting-icons-360.png`, `v331-header-{info,life,pen-ink,fortune,terms,privacy}-360.png`, `v331-desktop-main-1280.png`.
- **남은 주의** — 모바일 헤더의 아이콘 이동은 `singo-common.js`가 하므로 JS 없이 열면 예전처럼 유틸 줄이 아래에 남습니다. 재방문자는 서비스워커 캐시가 `singo-v3.31`로 바뀐 다음 방문부터 새 헤더를 봅니다.

## 3.13 (2026-12-18) ✍️ 글씨심리 — 커진 가이드 글씨·창 높이 조절·필기 도구 5종 가변 굵기·필기음 (캐시 v3.30, 데이터 3.8 그대로)

`/handwriting/`와 글씨심리 미니앱(`dd2b39d9-23b0-4c08-a962-c21163ba65c8`)의 필기 화면을 개편했습니다.

- **가이드 글씨 확대** — `handwriting.js`의 `drawGuide` 폰트를 모바일 19px→27px, 데스크톱 25px→34px로 키우고(약 +35~40%) 줄 간격도 40/50px→54/68px로 넓혔습니다. 캔버스 배경 줄 간격도 가이드 줄에 맞췄고, 모바일 본문 캔버스 기본 높이는 230px→260px. 미니앱은 가이드 24/26px→33/36px, 줄 높이 68/74px로 키웠으며 캔버스가 줄 수에 맞춰 자동으로 늘어납니다.
- **창 늘리기 / 줄이기** — 본문 캔버스 하단 바에 `↕ 창 늘리기`·`↕ 창 줄이기` 버튼. 높이는 120px씩(최대 +480px) 조절되고, `rescalePadStrokes`는 X좌표만 폭 비율로 보정하며 Y좌표는 그대로 둡니다. 이미 쓴 글씨가 잘리지 않도록 줄일 때는 획 아래 여백을 남기고, 폭이 바뀔 때도 필요한 높이를 확보합니다. '처음부터 다시'는 높이도 기본으로 되돌립니다.
- **필기 도구 5종 + 가변 굵기** — `만년필`(기본, 딥그린)·`연필`(차콜, 입자 질감)·`볼펜`(다크블루, 얇고 매끈)·`붓`(먹색, 1.2~7.5px)·`색연필`(테라코타, 거친 입자). kotoshi-no-kanji.app 브러시를 참고해 이동 속도(EMA 스무딩)·펜 필압으로 굵기를 정하고, 일정 거리 재표본·시작 눌림·빠른 마감의 끝 테이퍼를 적용했습니다. 각 획에 `tool`·`seed`를 저장해 도구를 바꿔 써도 이전 획 질감이 유지되며 분석 로직은 x,y,t,p만 그대로 씁니다.
- **필기음** — Web Audio 노이즈(외부 파일 없음)를 도구별 밴드패스로 거릅니다: 만년필 2.4~3.2kHz, 연필 1.3~1.9kHz, 볼펜 0.8~1.1kHz, 붓 0.5~0.9kHz, 색연필 1.7~2.5kHz(+약한 LFO 모듈레이션). `pointerdown` 안에서 AudioContext를 만들고 resume하며, 속도에 따라 볼륨·주파수가 변하고 `pointerup`/정지 시 부드럽게 감쇠합니다. 배지 옆 `🔊 필기음`/`🔇 무음` 토글(localStorage 저장, 기본 켜짐). AudioContext가 없는 기기(미니앱 iPhone 등)에서는 버튼을 비활성화합니다.
- **빌드·배포(2026-12-18)** — `build_handwriting.py` 빌드, `sw.js` `VERSION = 'singo-v3.30'`. 변경 파일: `handwriting/index.html`, `sw.js`, `README.md`. 커밋 `648d175`, GitHub Pages 빌드 `built`. 글씨심리 미니앱(`dd2b39d9-23b0-4c08-a962-c21163ba65c8`)도 같은 내용으로 `mini-app update` 완료.
- **라이브 검증(360×800 모바일 에뮬레이션, `https://singo.kr/handwriting/`)** — 문서 폭 360px(가로 넘침 0), 가이드 글씨 확대, 도구 칩 5개 한 줄 배치. 만년필 느린 획 4px / 빠른 획 3px(굵기 변화), 도구별 두께·색: 만년필 4px `#1B4D3E`·연필 3px `#3C3E42`·볼펜 2px `#1E3A5F`·붓 7px `#131514`·색연필 3px `#B8532D`. `↕ 창 늘리기` 클릭 시 캔버스 260→380px, 잉크 bbox `(28.4,68)-(293.2,109.2)`·두께·획 수(`2획`)가 클릭 전후 동일하고 아래 50px 띠 잉크 0px. 필기음 토글 `🔊 필기음↔🔇 무음`·localStorage `0/1`, AudioContext 생성 1·노이즈 소스 1·속도에 따른 gain/frequency 갱신 확인. `sw.js` `singo-v3.30` 응답, 활성 캐시 `singo-v3.30`, 콘솔·페이지 오류 0건. 미니앱도 로컬 360px에서 가이드 33px·6줄(444px), 창 늘리기 564→684px(획 bbox 동일), 도구 5종, 필기음 토글, 분석(2획·4축) 확인. 스크린샷: `downloads/singo-live-2026-12-18/v330-handwriting-tall-360.png`, `v330-handwriting-tools-360.png`, `v330-handwriting-360.png`.
- **남은 주의(미니앱 필기음)** — 미니앱은 iPhone 화면에 AudioContext가 없어 소리 버튼이 `🔇 무음`(비활성)으로 표시됩니다. 재방문자는 서비스워커 캐시 `singo-v3.29`가 활성화된 다음 방문부터 새 화면을 봅니다.

## 3.12 (2026-12-18) 🔤 큰 글씨 버튼 `가+` ↔ `가-` 토글 (캐시 v3.29, 데이터 3.8 그대로)

큰 글씨 모드를 켜도 유틸 바 버튼이 계속 `가+`로 보이던 것을 **켜짐 `가-` / 꺼짐 `가+`** 토글로 바꿨습니다. `data.json`은 그대로입니다.

- **버튼 표시** — `assets/singo-common.js`의 `applyBig(on)`이 `html.bigtext` 상태에 맞춰 버튼을 함께 갱신합니다. 켜짐: `가-` · `기본 글씨` · `aria-label="기본 글씨 크기"` · `aria-pressed="true"` · `title="기본 글씨 크기로 되돌리기"`, 꺼짐: `가+` · `큰 글씨` · `aria-label="큰 글씨"` · `aria-pressed="false"` · 원래 `title` 복원. 360px 모바일에서는 라벨이 숨겨지고 `가+`/`가-`만 보입니다.
- **초기 마크업·복원** — 전 페이지 템플릿(`index`·`saju`·`life`·`pen-ink`·`handwriting`·`build_policy.py`)의 버튼 초기 `aria-label`을 `큰 글씨`로 맞추고, `<head>` 인라인 스크립트에서 테마와 함께 `localStorage(singo.bigtext.v1)==='1'`이면 곧바로 `html.bigtext`를 붙여 새로고침·재방문 때 첫 화면부터 큰 글씨와 `가-` 상태로 시작합니다.
- **빌드·배포(2026-12-18)** — `build.py`·`build_saju.py`·`build_life.py`·`build_handwriting.py`·`build_penink.py`·`build_policy.py` 재빌드, `sw.js` `VERSION = 'singo-v3.29'`. 변경 파일: `assets/singo-common.js`, `index.html`, `info/index.html`, `fortune/index.html`, `life/index.html`, `handwriting/index.html`, `pen-ink/index.html`, `terms/index.html`, `privacy/index.html`, `sw.js`, `README.md`(`pen-ink/data/`는 건드리지 않음). 커밋 `94b4e40`, GitHub Pages 빌드 `built`.
- **라이브 검증(360×800 모바일 에뮬레이션, `https://singo.kr`)** — 8개 페이지(`/`·`/info/`·`/fortune/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/terms/`·`/privacy/`) 모두 초기 `가+`·`큰 글씨`·`false` → 클릭 후 `가-`·`기본 글씨 크기`·`true`·`zoom 1.2` → 새로고침 직후 `가-`·`big=True` 유지 → 재클릭 시 `가+`·`false`·`zoom 1` 복귀, 콘솔·페이지 오류 0건. `sw.js` `singo-v3.29` HTTP 200, 활성 캐시 `singo-v3.29`. 스크린샷: `downloads/singo-live-2026-12-18/v329-bigtext-minus-360.png`(켜짐 `가-`), `v329-bigtext-minus-reload-360.png`(새로고침 후 `가-`).
- **남은 주의** — 재방문자는 배포 직후 첫 방문에서 서비스워커의 옛 JS(`singo-v3.28`, 캐시 우선)를 먼저 실행해 한 번은 옛 버튼을 볼 수 있고, `singo-v3.29`가 활성화된 다음 방문부터 새 토글이 적용됩니다.

## 3.11 (2026-12-18) ✍️ 글씨심리 첫 획 튕김 수정 · 챗봇 메인 전용 (캐시 v3.27, 데이터 3.8 그대로)

사용자가 폰으로 글씨를 쓰다가 겪은 두 가지를 고쳤습니다. `data.json`은 그대로입니다.

- **첫 획이 튀던 진짜 원인 — 상태 배지 줄 높이 변화** — 캔버스에 손을 대면 입력 방식 배지가 `아직 입력 없음` → `손가락 터치`로 바뀌면서 옆 안내 문구가 두 줄 → 한 줄로 줄고, 그 순간 캔버스가 **24.4px 위로 밀렸습니다**(360px 실측: 배지 47.98px → 23.59px, 캔버스 top 284.75 → 260.36). `pointerdown`의 첫 점은 밀리기 전 좌표로, 다음 점은 밀린 뒤 좌표로 찍혀 첫 획이 어긋났습니다.
  - 배지 칩은 **고정 폭(104px)**, 옆 안내 문구는 입력 방식과 관계없이 **같은 문장**으로 바꿔 이 줄의 높이가 상태와 무관하게 일정합니다(첫 터치 시 높이 변화 0.00px). 필압 설명은 칩 글자(`펜 · 실제 필압`/`펜 · 가상 필압`)로 옮겼습니다.
  - 캔버스 사각형은 **획을 시작할 때 한 번만 재고** 그 획이 끝날 때까지 그 값을 씁니다(도중에 화면이 움직여도 첫 점과 다음 점 사이가 점프하지 않음).
  - `.hw-pad-wrap`에 `touch-action: none`·`overscroll-behavior: contain`을 넣고, 캔버스와 감싼 상자에 `touchstart`·`touchmove` `{passive:false}` + `preventDefault()`를 걸어 안드로이드 크롬의 스크롤·당겨서 새로고침 시도를 막았습니다.
- **분쟁조정 안내 챗봇 — 신고/민원 메인(`/`) 전용 + 작은 원형 아이콘** — `/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`·`/terms/`·`/privacy/`에서는 위젯 스크립트를 아예 싣지 않습니다(`index.template.html`은 그대로 두고 `build.py`의 `/info/` 패치에서 한 줄 제거). 모바일 버튼은 **40px 원형(아바타 34px, 글자 없음)**, 오른쪽 10px·아래 10px(안전영역 반영)로 바꿔 카드·하단 버튼을 가리지 않습니다. PC는 38px 높이의 작은 알약(아바타 24px·글자 11.5px)입니다.
- **상단 6메뉴 간격 균일** — 760px 이하에서 `repeat(6, 1fr)` 그리드(같은 폭 칸 + 가운데 정렬)라 짧은 라벨과 긴 라벨 사이 간격이 달라 보였습니다(360px 실측 글자 간격 17.40 / 19.18 / 19.17 / 13.15 / 13.18px). 각 메뉴가 **글자 길이만큼 폭을 갖고 `justify-content: space-between`으로 남는 자리를 똑같이 나누도록** 바꿔 320~760px 전 구간에서 간격 편차 **0.02px 이하**, 360px 간격 18.5px입니다. 320px 큰 글씨 모드에서 가로 넘침이 없도록 폰트를 한 단계 더 줄였습니다(10px·자간 -0.6px).
- **미니앱 «글씨심리»(dd2b39d9)도 같은 보완** — `touch-action`·`touchstart/touchmove` 차단, 획 시작 시 캔버스 사각형 고정, 입력 안내 문구 두 줄 높이 예약(`#penCap` min-height 40px)으로 첫 터치에 아래 내용이 밀리지 않게 했습니다(미니앱 페이지 갱신 완료).
- **빌드·배포(2026-12-18)** — `build.py`·`build_handwriting.py`·`build_penink.py`·`build_life.py`·`build_saju.py`·`build_policy.py` 재빌드, `sw.js` `VERSION = 'singo-v3.27'`. 변경 파일: `assets/singo-common.css`, `assets/chatbot-widget.css`, `handwriting/index.html`, `info/index.html`, `life/index.html`, `pen-ink/index.html`, `fortune/index.html`, `terms/index.html`, `privacy/index.html`, `sw.js`, `README.md`. 커밋 `38a304e`, GitHub Pages 빌드 `built`.
- **라이브 검증(360×800 모바일 에뮬레이션, `https://singo.kr`)** — 챗봇 `present`는 `/`만 true(버튼 40×40), 나머지 7개 페이지는 위젯 자체가 없음. 상단 메뉴 간격 편차 0.00px·가로 넘침 0px(8개 페이지). 글씨심리 캔버스에 터치 시작~이동 중 `scrollY`·`cvTop`·배지 높이 변화 **0.00px**, 콘솔·페이지 오류 0건. 챗봇 버튼 탭 → 바텀시트 열림/닫힘 정상(모바일 86dvh·PC 392×600). 기존 회귀 테스트(`handwriting_check_2026_12_18.py`)도 4축 결과·서명·저장까지 통과. 스크린샷: `downloads/singo-live-2026-12-18/v327-main-chatbot-360.png`, `v327-handwriting-no-chatbot-360.png`, `v327-pen-ink-no-chatbot-360.png`, `v327-live-handwriting-first-stroke-360.png`, `v327-chatbot-open-360.png`, `v327-chatbot-open-1280.png`, `v327-miniapp-handwriting-360.png`.
- **남은 주의** — 재방문자는 배포 직후 첫 방문에서 서비스워커의 옛 화면(`singo-v3.26`)을 먼저 볼 수 있고, `singo-v3.27`이 활성화된 다음 방문부터 새 화면이 나옵니다.

## 3.10 (2026-12-18) 🧹 상단 정리 · 커스텀 선택 메뉴 (캐시 v3.25, 데이터 3.8 그대로)

사용자가 폰 스크린샷으로 지적한 화면 문제를 고치고, Android 기본 `<select>` 팝업을 사이트 공통 커스텀 선택 메뉴로 바꿨습니다. `data.json`은 그대로입니다.

- **'본문으로 바로가기' 노출 수정** — `.skip-link` 규격을 `assets/singo-common.css` 한 곳으로 모으고 평소에는 화면 밖(`top: -100px`)에 두어 키보드 포커스(`:focus`/`:focus-visible`)가 닿을 때만 보이게 했습니다. 인라인 CSS가 없던 `/handwriting/`·`/pen-ink/`에서 링크가 맨 위에 그대로 보이던 문제를 모든 페이지에서 고쳤습니다(`index.template.html`·`life.template.html` 중복 규칙 제거).
- **만년필 도감(`/pen-ink/`) 첫 화면 정리** — 도감 탭 맨 위의 '참고용 도감입니다' 안내 상자와 카탈로그 버전·데이터 해시 줄을 첫 화면에서 빼고 푸터 작은 글씨로 옮겼습니다. 첫 화면에 바로 검색창·필터·도감 카드가 보입니다. 탭 순서는 **도감 · 연대기 · 잉크·닙 · 보관함**으로 바꿨습니다.
- **글씨심리(`/handwriting/`) 첫 화면 정리** — '체험 분석' 탭 맨 위의 참고·개인정보 고지 카드를 결과·기록 아래로 내려 첫 화면에 문장 선택과 캔버스가 바로 보이게 했습니다(고지 문구는 그대로 유지).
- **커스텀 선택 메뉴(전 페이지 공통)** — `assets/singo-common.js`·`singo-common.css`가 모든 `<select>`(만년필 도감 필터·보관함·잉크 주입, 글씨심리 문장, 생활도구, 운세보기, 메인 서식·해외직구 도구 등)를 감싸고 그 위에 투명 버튼을 덮었습니다. 누르면 화면 아래(PC는 가운데) **최대 55vh · 글자 13.5px**의 작은 선택 시트가 뜨고, 고르면 원래 `<select>`의 `value`를 바꾸고 `change` 이벤트를 보내 기존 JS 로직이 그대로 동작합니다. 항목이 짧고 10개 이하이면 2열, 많으면 스크롤 목록이며 선택 항목에 체크 표시가 붙습니다. `<label for>`·감싼 `<label>` 클릭도 네이티브 선택기 대신 커스텀 시트를 열고, 나중에 동적으로 생기는 `<select>`도 `MutationObserver`로 자동 적용합니다.
- **빌드·배포** — `build.py`·`build_life.py`·`build_penink.py`·`build_handwriting.py` 재빌드, `sw.js` `VERSION = 'singo-v3.25'`. 변경 파일: `index.html`, `info/index.html`, `life/index.html`, `handwriting/index.html`, `pen-ink/index.html`, `assets/singo-common.css`, `assets/singo-common.js`, `sw.js`, `README.md`.

## 3.9 (2026-12-18) ✍️ 글씨심리 · 만년필 도감 신설 + 6개 메뉴 (캐시 v3.24, 데이터 3.8 그대로)

상단 메뉴를 **6개**로 늘리고 두 페이지를 새로 만들었습니다. 기관 데이터(`data.json`)는 바뀐 것이 없어 **버전 3.8 그대로**이고(푸터 `버전 3.8`), 화면·페이지 구성만 3.9입니다.

- **상단 메뉴(전 페이지 공통)** — 신고/민원(`/`) · 정보검색(`/info/`) · 생활도구(`/life/`) · **글씨심리(`/handwriting/`)** · **만년필 도감(`/pen-ink/`)** · **운세보기(`/fortune/`)**. `오늘의 운세` 라벨과 `/fortune/` 배너 제목을 `운세보기`로 바꿨습니다(결과 이미지 파일명 등 내부 문구는 유지). PC는 한 줄(헤더 54px), 760px 이하에서는 로고+6메뉴 2줄 그리드, 360px에서도 헤더 50px·가로 넘침 0.
- **글씨심리(`/handwriting/`)** — ① **글씨 체험 분석**: 캔버스에 직접 쓴 글씨의 속도·리듬, 기울기, 각짐·굴곡, 필압(손가락·마우스는 추정)을 4축 레이더와 3층 해석(관찰 → 고전 상징(참고) → 성찰 질문)으로 보여 줍니다. 2획 이상·1초 이상이면 분석되고, 문장 3종(팬그램 1·2, 오늘의 문장), 가이드 글씨 토글, 한 획 취소·지우기, 서명 캔버스(선택)가 있습니다. ② **체크리스트 자가진단**(8문항) ③ **필적학 아카이브**(동서양 필적학 역사·한글 지표·과학적 한계). 분석은 전부 브라우저 안에서 하고, 기기에는 날짜별 요약 지표만 `singo.handwriting.v1`로 저장하며 원본 좌표·서명 그림은 저장하지 않습니다.
- **만년필 도감(`/pen-ink/`)** — 카탈로그 `v2026.12.18-2`(데이터 해시 `sha256:45557f9ae0d2c267…`), **만년필 46종 · 잉크 89색 · 제조사 24곳 = 도감 135건**. 탭은 **도감 · 연대기 · 보관함 · 잉크·닙**. ① **도감**: 검색·제조사·상태·연대·복각·색상계열·테·필·방수·닙 재질 필터, 카드는 데이터 기반 SVG 스와치와 자체 일러스트(공식 사진은 쓰지 않고 링크로만 연결). ② **연대기 한눈에**: `1800년 이전(~1799)`·`1800년대 태동기`·`빈티지(1900~1959)`·`클래식(1960~1999)`·`모던(2000~현재)` 구간에 **사건 176건**(제조사 117 + 만년필 59)을 시대순 세로 타임라인으로 표시하고, 항목을 누르면 펜 상세·제조사 연혁 모달이 열립니다. 딥링크 `#timeline`·`?tab=timeline`. ③ **보관함**: 보유·위시·판매, 구매가·닙·메모, 주입 잉크·세척 알림, JSON 백업(`penink.v1.*`에만 저장). ④ **잉크·닙**: 유사 잉크 매처(ΔE2000), 닙 굵기 시뮬레이터.
- **이용약관(`/terms/`)·개인정보 처리방침(`/privacy/`)** — 서비스 내용에 글씨심리·만년필 도감을 넣고, 적용 페이지 목록에 `/handwriting/`·`/pen-ink/`를 추가했습니다. 글씨심리 분석 결과의 참고용·비진단 고지, 보관함·분석 기록이 기기 안(`singo.handwriting.v1`, `penink.v1.*`)에만 저장된다는 것과 삭제 방법(글씨심리 `기록 삭제`, 만년필 도감 `전체 초기화`)을 적었습니다. 시행일 **2026년 12월 18일**.
- **그 밖** — `sitemap.xml`에 `/handwriting/`·`/pen-ink/` 추가(8개 URL), `manifest.json` 바로가기에 `만년필 도감` 추가, `sw.js` `VERSION = 'singo-v3.24'` 프리캐시에 두 페이지와 `/pen-ink/data/pen_ink_catalog.json` 추가, 통합검색(`assets/singo-common.js`)에 두 페이지 항목 추가, 그룹 라벨 `운세보기`.
- **빌드** — `python3 _build/build.py` · `build_saju.py` · `build_life.py` · `build_policy.py` · `build_handwriting.py` · `build_penink.py`(해시·필수필드·중복 id 검증 게이트).
- **배포(2026-12-18)** — `index.html`·`info`·`life`·`fortune`·`terms`·`privacy` HTML, `assets/singo-common.css`·`js`, `manifest.json`, `sitemap.xml`, `sw.js`, 신규 `handwriting/`·`pen-ink/`(카탈로그 JSON 포함)를 `main`에 올렸습니다(커밋 `99e3af6`). `data.json`·`robots.txt`·`CNAME`은 변경 없음. GitHub Pages 빌드 `built`.
- **라이브 검증(2026-12-18)** — `projects/singo/_build/tests/live_qa_v39_2026_12_18.py`·`..._detail_...py`·`live_handwriting_*_...py`. `/`·`/info/`·`/life/`·`/handwriting/`·`/pen-ink/`·`/fortune/`·`/terms/`·`/privacy/`·`sw.js`·`sitemap.xml`·`manifest.json`·`pen-ink/data/pen_ink_catalog.json` **전부 200**, 캐시 `singo-v3.24` 활성(등록 상태 `activated`), 1280×900·360×780 × 라이트·다크에서 **콘솔·페이지 오류 0건, 가로 넘침 0px**, 상단 메뉴 6개·`active`/`aria-current` 각 1개(현재 페이지), 다크 모드 `html[data-theme="dark"]` 전환 정상. 글씨심리 캔버스는 마우스 3획·모바일 터치 3획 모두 `3획`으로 잡혀 4축 레이더 결과(속도·리듬 95 / 기울기 51 / 각짐·굴곡 95 / 필압 61)와 `singo.handwriting.v1` 저장까지 확인. 만년필 도감은 `결과 135건 / 전체 135건`, 연대기 `사건 176건 · 제조사 117 · 만년필 59`, 카드·타임라인 항목 클릭 시 상세 모달 정상. `/fortune/` 제목 `운세보기`. 스크린샷: `downloads/singo-live-2026-12-18/`(root·info·life·handwriting·pen-ink·fortune·terms·privacy × 1280/360 × 라이트/다크, `pen-ink-timeline-*`, `handwriting-result-live-*`, `pen-ink-modal-*`).
- **남은 주의** — ① 재방문자는 배포 직후 첫 방문에서 서비스워커의 옛 화면을 먼저 볼 수 있습니다(캐시 `singo-v3.24`가 활성화된 다음 방문부터 새 화면). ② `.nav-btn`의 **hover 배경(`rgba(255,255,255,.12)`)이 active(`.14`)와 거의 같아**, 마우스가 올라간 메뉴가 선택된 것처럼 보입니다(마크업의 active 중복은 없음 — 필요하면 hover를 더 흐리게 조정). ③ 만년필·잉크 **실제 사진과 시대별 제조사 로고는 아직 넣지 않았습니다**(도감은 자체 SVG 일러스트·스와치). 자유 라이선스 사진·로고 수집은 별도 작업에서 진행 중입니다. ④ 네이버 서치어드바이저·구글 서치 콘솔에서 새 URL 2개의 색인 생성 요청은 콘솔에서 직접 해야 합니다(소유확인 메타 태그는 기존처럼 `/`·`/info/`에만 있음).

## 3.8 (2026-12-17) 🧩 해외직구 한 곳으로 통합 + 약관·개인정보 개정 (캐시 v3.23)

정보검색에 따로 두었던 **해외직구 조회** 카테고리를 없애고, 신고/민원의 **해외직구** 한 곳으로 모았습니다. 기관 **94곳 → 93곳**(조회 카드 4곳이 메인으로 이동, 도구와 겹치는 배송·통관 조회 카드 1장은 제거).

- **정보검색(`/info/`)** — 다시 법령·판례(5) · 고전·문헌(4) · 학술(4) · 공공데이터(4) 4개 카테고리, 17곳입니다.
- **신고/민원 `해외직구` 8곳** — 국제거래 소비자포털(1372) · 국제거래 사기의심사이트 조회 · 개인통관고유부호 도용 확인·재발급 · 화물진행정보(통관 조회) · 해외직구 위해물품 조회 · 해외직구식품 올바로 · 밀수·위조상품 신고(125) · 해외결제 차지백. 하위 필터 칩은 8곳에 고르게 걸리도록 4묶음(**국제거래 피해·사기조회 / 통관·배송조회 / 위해물품·식품안전 / 밀수·위조·차지백**)으로 정리했습니다.
- **뺀 카드** — `해외직구 배송·통관 조회`(info-track). 위 `해외직구 도구` 배너의 **배송·통관 조회** 탭과 같은 기능이라 카드로 두지 않았습니다(도구는 그대로).
- **도구·첫 화면** — `해외직구` 카테고리를 고르면 도구 배너 6종이 열리고, 첫 화면 카드 6장·`더 보기`는 그대로입니다.
- **이용약관(`/terms/`)** — 제2조 1항 기관 수·생활어 검색어를 `data.json`에서 자동으로 세어 적도록 바꿨습니다(현재 **기관 93곳 · 생활어 1,096개**). 같은 조에 **해외직구 도구 6종**과 **분쟁조정 안내 챗봇** 항을 넣고, 제4조에 **관부가세 계산 결과는 참고용 추정치이며 실제 세액·면세 여부는 관세청 수입신고·통관 심사 기준이 우선**한다는 것과 **영문 환불·이의제기 문구·차지백 절차 안내는 결과를 보장하지 않는다**는 것을 적었습니다. 시행일 2026년 12월 17일.
- **개인정보 처리방침(`/privacy/`)** — 제1조에 해외직구 도구 입력값(주문번호·상품명·금액·영문 성명, 관부가세 계산기 입력값, 운송장·화물관리번호·B/L)이 브라우저 안에서만 처리된다는 것, **배송·통관 조회에서 ‘조회 페이지 열기’를 직접 누른 경우에만** 번호가 외부 조회 사이트(17TRACK·Cainiao·우체국 EMS·CJ대한통운·한진·롯데·DHL·FedEx·유니패스) 주소로 넘어가거나 클립보드에 복사된다는 것, **분쟁조정 안내 챗봇**도 서버 전송 없이 브라우저 안에서만 동작한다는 것을 넣었습니다. 제4조 3항의 “넘겨주는 기능 없음” 문구도 이 예외를 함께 적도록 고쳤습니다. 시행일 2026년 12월 17일.
- **빌드** — `python3 _build/patch_overseas_merge_2026_12_17.py` → `python3 _build/build.py` → `python3 _build/build_policy.py`. `data.json` version 3.8, `sw.js` `VERSION = 'singo-v3.23'`.
- **배포(2026-12-17)** — `index.html`·`info/index.html`·`data.json`·`terms/index.html`·`privacy/index.html`·`README.md`·`sw.js`를 `main`에 올렸습니다(커밋 `c7fdc11`). GitHub Pages 빌드 `built`, `https://singo.kr/data.json` 3.8(93곳: 신고/민원 76 + 정보검색 17) 확인.
- **라이브 검증(2026-12-17)** — `/` 첫 화면 6장·`더 보기 (6 / 76곳)`·푸터 `기관 93곳 · 자료 업데이트 2026-12-17 · 버전 3.8`, `해외직구` 칩 → `8곳 · 해외직구`·하위 칩 4개(각 2곳)·도구 배너 6종·`더 보기`로 8장 모두 표시. `/info/` 대분류 4개·17곳·해외직구 탭 없음. `/terms/` 기관 93곳·1,096개·해외직구 도구·분쟁조정 챗봇·관부가세/차지백 참고용·시행일 2026-12-17. `/privacy/` 제1조 해외직구 입력값·조회 페이지 열기 예외·챗봇, 제4조 3항 예외 문구, 시행일 2026-12-17. 스크린샷: `downloads/singo-live-overseas/singo-live-v38-main.png`·`-info.png`·`-main-cards-1/2.png`·`-terms.png`·`-privacy.png`.
- **남은 주의** — 재방문자는 배포 직후 첫 방문에서 서비스워커의 옛 `data.json`(3.7, 신고/민원 72곳)을 먼저 볼 수 있습니다(검증 브라우저 첫 로드 72곳 → 새로고침 후 76곳). `singo-v3.23`이 활성화된 다음 방문부터 새 데이터가 나옵니다. 새 방문자·강력 새로고침은 바로 3.8입니다.

## 3.7 (2026-12-17) 🛒 해외직구 카테고리 + 도구 6종 (라이브 배포 · 캐시 v3.22)

신고/민원에 **해외직구** 대분류와 기관 4곳, 정보검색에 **해외직구 조회** 대분류와 조회 사이트 5곳을 넣었습니다. 기관 **85곳 → 94곳**. 카테고리를 고르면 `해외직구 도구` 배너가 열리고, 도구 6종은 한 모달의 탭으로 열립니다(첫 화면 공간을 차지하지 않음).

- **영문 환불·이의제기 문구**: 피해 유형(미배송·파손·가품·이중결제) × 판매처(알리·테무·아마존) × 보내는 곳(판매처·카드사)으로 영문 편지를 만듭니다. 주문번호·상품명·금액·주문일·서명을 넣으면 바로 바뀌고 `영문 문구 복사`.
- **카드사 차지백 절차**: 결제일부터 120일(유니온페이 180일), 5단계, 필수 증빙 6종 체크리스트.
- **관부가세 계산기**: 미국 특송 $200 / 그 외 $150 면세 한도, 물품가+현지배송비(+국제배송비) 입력, 품목별 관세율(8·13·0%), 환율 기본값 1,317.78원(2026-12-17 관세청 고시 과세환율). 과세가격·관세·부가세·실효세율과 합산과세 안내.
- **통관 스미싱 3기준**: 주소(`unipass.customs.go.kr`)·요구하는 것(통관부호·카드·앱 설치)·돈(개인 계좌) 세 가지로 구분하고, 도용 시 125 신고·부호 재발급으로 연결합니다.
- **통관 금지·주의 품목**: 영양제 6병, 전자제품 1대, 육류·식물·위조품 등 10행 표 + 내 주문 점검 5항목.
- **배송·통관 조회**: 운송장 번호 + 조회처 9곳(17TRACK·Cainiao·유니패스·우체국 EMS·CJ대한통운·한진·롯데·DHL·FedEx). 번호를 URL로 넘겨 바로 조회되는 곳(17TRACK·Cainiao·EMS·CJ·DHL·FedEx)과 번호를 복사해 붙여 넣는 곳(유니패스·한진·롯데)을 구분했고, 통관 4단계(입항적하목록 → 반입신고 → 통관목록 심사 → 반출) 설명을 곁들였습니다.
- **첫 화면 카드 6장**: 신고/민원은 12장 → **6장**만 보이고 `더 보기`로 6장씩 펼칩니다(정보검색은 12장 유지, `PAGE_SIZE` 맵으로 메뉴별 지정).
- `data.json` version 3.7, 기관 94곳. 빌드 `python3 _build/build.py`.
- **검수**: 새 기관·조회 URL 7곳 200 응답·타이틀 확인, 1280px·360px·다크 모드·도구 6종 동작 스크린샷.
- **배포(2026-12-17)** — `index.html`·`info/index.html`·`data.json`·`README.md`·`sw.js`(`VERSION = 'singo-v3.22'`)를 `main`에 올렸습니다(커밋 `196206b`). GitHub Pages 빌드 `built`, `https://singo.kr/sw.js`의 캐시 `singo-v3.22`·프리캐시 `data.json` 3.7(94곳) 확인.
- **라이브 검증(2026-12-17)** — `work-singo/overseas-check/live_check.py`: 1280×900·390×844에서 `/` 첫 화면 6장·`더 보기 (6 / 72곳)`, 해외직구 기관 4곳·카드 4장, 도구 배너 6종·모달 6탭·조회처 9곳·관부가세 US$250 계산 61,935원, `/info/` 첫 화면 12장·해외직구 조회 5곳, 푸터 `기관 94곳 · 버전 3.7`, 가로 넘침 0px, 콘솔·페이지 오류 0건(34항목 통과). 스크린샷: `browser/singo-live-check/`.
- **남은 주의** — 재방문자는 배포 직후 첫 방문에서 서비스워커의 옛 `data.json`(3.6, 85곳)을 먼저 볼 수 있고, `singo-v3.22`가 설치·활성화된 다음 방문부터 새 데이터가 나옵니다. 새 방문자·강력 새로고침은 바로 3.7입니다.

## 💬 플로팅 챗봇 위젯 (2026-12-10, 라이브 배포 · 캐시 v3.19)

분쟁조정·이용자 정보 제공청구 안내 챗봇(64개 Q&A + 한국어 매칭 엔진)을 6개 페이지(`/`·`/info/`·`/fortune/`·`/life/`·`/terms/`·`/privacy/`) 우측 하단 플로팅 위젯으로 붙였습니다.

- **파일** — `assets/chatbot-widget.js`(빌드 산출물) + `assets/chatbot-widget.css` + `assets/chatbot-avatar.png`(아바타 160px 원형). 위젯은 Shadow DOM 안에서 그려져 사이트 공통 CSS와 서로 영향을 주지 않습니다. 각 페이지는 `singo-common.js` 다음 줄에서 `/assets/chatbot-widget.js`(defer)를 읽습니다.
- **빌드** — `python3 _build/build_chatbot.py`. `_build/chatbot.kb.js`(지식 베이스 64개) + `chatbot.engine.js`(동의어·조사제거·점수·모호 판정) + `chatbot.ui.js`(버튼·팝업·바텀시트·말풍선)를 한 파일로 합칩니다. 지식 베이스가 64개가 아니거나, 내부 출처 문구(금지어 목록은 `_build/build_chatbot.py`의 `FORBIDDEN`)·개인정보로 보이는 값이 섞이면 빌드가 실패합니다.
- **화면** — 데스크톱은 우측 하단 버튼 → 폭 392px·높이 600px 이내 팝업. 600px 이하는 아래에서 올라오는 바텀시트(높이 86dvh, 닫기·처음부터 다시하기 버튼, 배경 스크림). 키보드가 올라오면 `visualViewport` 높이에 맞춰 시트 높이·아래 여백을 다시 잡아 입력창이 가려지지 않습니다. 다크 모드는 `html[data-theme="dark"]`를 MutationObserver로 따라갑니다.
- **연락처 표기** — 전화 안내는 `(국번없이) 1377`·`(02) 3219-5114` 두 가지로 통일했습니다(`tel:1377`·`tel:0232195114`). 중앙디지털성범죄피해자지원센터(02-735-8994)·한국소비자원(1372) 번호는 연락처 카드와 본문에서 뺐습니다. 같은 내용을 `downloads/분쟁조정_이용자정보청구_안내챗봇.html` 원본에도 반영했습니다.
- **말풍선 아바타** — `안내` 글자 대신 상담원 캐릭터 그림(`assets/chatbot-avatar.png`, 160×160 원형)을 28px 원에 넣습니다. 같은 그림을 머리(32px)·플로팅 버튼(26px)에도 씁니다. 원본 `downloads/분쟁조정_이용자정보청구_안내챗봇.html`은 파일 하나로 열려도 보이게 같은 그림을 base64 data URI로 품고 있습니다(30px 원).
- **검수(로컬)** — `work-singo/chatbot-check/check.py`: 6개 페이지 × 1280×900·390×844·360×844에서 버튼·열기/닫기·질문 입력·대표 칩·후속 칩·복사·초기화·다크 모드·키보드 높이·가로 넘침·콘솔 오류를 확인(322항목 통과). 스크린샷은 `downloads/singo-chatbot-check/`.
- **배포(2026-12-10)** — `assets/chatbot-widget.js`, `assets/chatbot-widget.css`, `assets/chatbot-avatar.png`, 6개 페이지 HTML, `sw.js`(`VERSION = 'singo-v3.19'`, 프리캐시에 위젯 자산 추가)를 `main`에 올렸습니다(커밋 `4f1e1ad`).
- **라이브 검증(2026-12-10)** — `work-singo/chatbot-check/live.py`: 6개 페이지 × 1280×900·390×844에서 라이브 응답 200, 우측 하단 버튼 위치, 아바타 이미지 로딩(160×160), 열기/닫기, 질문 입력·답변, 연락처 `(국번없이) 1377`·`(02) 3219-5114` 표기, 다크 모드 연동, 가로 넘침 0px, 콘솔 오류 0건, 캐시 `singo-v3.19`·프리캐시 포함, 새로고침 후 동작을 확인(247항목 통과). 라이브 스크린샷·결과: `downloads/singo-chatbot-live/`.

## 후속 수정 (2026-12-08) 🖼️ 결과 이미지 파일명 `오늘의운세-{종류}-{YYYY-MM-DD}.png` · 개인정보 안내 문구·줄바꿈

- **결과 이미지 저장 파일명** — 카카오톡 인앱 브라우저에서 `data:` URL로 내려받을 때 base64 문자열(`GwmZ8wAAAAZJREFU…`)이 파일명으로 뜨던 문제를 고쳤습니다. 파일명을 `오늘의운세-사주-2026-12-08.png` 형식으로 통일했습니다: 사주 · 토정비결 · 궁합 · 길일 · 타로 · 별자리 · 띠별 · 점괘.
- **미리보기 모달** — `#sgImgPreview`는 그대로 `data:image/png;base64`라 ‘길게 눌러 저장’이 됩니다. `이미지 저장`은 `<a href="data:…" download>` 대신 `<button type="button" data-img-download>`이고, 누르면 인앱 브라우저(`KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line`)는 `navigator.share({files})`가 될 때 공유 시트를, 안 되면 모달 안에 ‘앱 안에서는 위 이미지를 길게 눌러 저장하거나, 오른쪽 위 메뉴의 다른 브라우저로 열기’를 강조해 보여 줍니다(`data:` URL 다운로드는 쓰지 않습니다). 일반 모바일 브라우저·데스크톱은 `URL.createObjectURL(blob)` + `a.download`로 내려받습니다.
- **개인정보 처리방침** — ‘사주풀이 화면’·‘사주 화면’ 표현을 메뉴 이름과 같게 **‘오늘의 운세 화면’**으로 바꿨습니다. 공유 링크 예시 URL 두 개는 모바일 390px에서 글자 중간(`saj / u`)에서 끊기지 않고 각각 한 줄 블록(`display:block`, `white-space:nowrap`, 좁으면 가로 스크롤)으로 보입니다.
- **캐시** — `sw.js` `VERSION = 'singo-v3.18'`.
- **검수(로컬)** — `tmp/img_filename_check.py`: 데스크톱·모바일 크롬 8종 파일명, 모바일 모달 `data:` 유지·1080×1350·`<button>` 확인, 카톡 UA에서 다운로드 0건+안내 문구, 390px 개인정보 예시 URL 한 줄, 콘솔·페이지 오류 0.

## 3.6 (2026-12-08) 🔗 4개 메뉴 URL 구조 통일 (`/` · `/info/` · `/fortune/` · `/life/`) + 모바일 결과 이미지 저장

상단 4개 메뉴를 탭 전환 대신 **주소로** 나눴습니다. 메뉴마다 자기 주소가 생겨 북마크·공유·검색 노출이 페이지 단위로 됩니다.

| 메뉴 | 주소 | 파일 |
|---|---|---|
| 신고/민원 | `/` | `index.html` |
| 정보검색 | `/info/` | `info/index.html` (신규) |
| 오늘의 운세 | `/fortune/` | `fortune/index.html` (구 `/saju/`) |
| 생활도구 | `/life/` | `life/index.html` |

- **`/info/` 신설** — `index.html`과 같은 템플릿(`_build/index.template.html`)에서 `_build/build.py`가 `info/index.html`을 함께 만듭니다. 본문(기관 카드·검색·유틸 바·통합검색·푸터·GA4·PWA)은 같고 `<html data-menu>`, 타이틀·canonical·og:url, 상단 메뉴 켜짐, 히어로 타이틀만 `INFO_PATCHES`에서 바꿉니다. 템플릿이 바뀌어 그 문자열이 사라지면 빌드가 실패합니다.
- **`/fortune/` 이동** — `_build/build_saju.py`가 `fortune/index.html`을 만들고, `saju/index.html`은 `?tab=`·`#해시`를 보존해 `/fortune/`으로 보내는 안내 페이지(meta refresh + `location.replace`)로 다시 씁니다. `saju.*.js` 파일 이름·화면 id·`localStorage(singo.saju.*)` 키는 그대로라 저장해 둔 값이 유지됩니다.
- **옛 링크 호환** — `/?menu=정보검색`은 `/info/`로, `/saju/?tab=tarot`은 `/fortune/?tab=tarot`으로 이동합니다(`q`·`open` 같은 다른 파라미터도 함께 넘깁니다).
- **상단 메뉴** — `/`, `/info/`, `/fortune/`, `/life/`, `/terms/`, `/privacy/` 모두 `<a class="nav-btn">` 4개로 같고, 현재 페이지만 `active`·`aria-current="page"`입니다. 폭·간격·배너 색은 그대로입니다.
- **갱신한 곳** — `canonical`·`og:url`·JSON-LD, 통합검색 운세 링크 6개, 정보검색 기관 링크(`/info/?q=`), QR 공유 주소, 결과 이미지의 `singo.kr/fortune` 표기, `sitemap.xml`(`/info/`·`/fortune/`), `sw.js`(`PRECACHE` + `VERSION = 'singo-v3.17'`), `manifest.json` 바로가기 3개, 약관·개인정보 본문의 페이지 목록과 예시 주소, `data.json` version 3.6.
- **모바일 결과 이미지 저장** — 안드로이드·인앱 브라우저에서 `<a download>`가 무시되어 저장이 안 되던 문제를 고쳤습니다. 모바일(`(pointer: coarse)` 또는 모바일·인앱 UA)에서는 결과 PNG를 `data:image/png;base64` 이미지로 크게 띄우는 **미리보기 모달**을 열고, ‘이미지를 길게 눌러 사진 앱(갤러리)에 저장하세요’ 안내와 `공유·저장`(지원 시 `navigator.share`)·`이미지 저장`·`닫기` 버튼을 둡니다. 데스크톱은 기존처럼 파일로 내려받고, 내려받기가 막히면 같은 모달로 대체됩니다.
- **검수(로컬)** — `_build/tests/url_restructure_2026_12_08.py`: 7개 주소 200 OK · 콘솔 오류 0 · 가로 넘침 0 · 상단 메뉴 클릭 이동 24회 · `/saju/?tab=tarot`→`/fortune/?tab=tarot` 리다이렉트 · `/?menu=정보검색`→`/info/` · 모바일 390px 스크린샷 · 모바일 타로 저장 모달 · 데스크톱 다운로드. `_build/tests/url_restructure_detail_2026_12_08.py`: 통합검색·QR·`/info/?q=`·약관 표기.
- **배포 시 함께 올릴 것**: `index.html`, `info/index.html`, `fortune/index.html`, `saju/index.html`(리다이렉트), `life/index.html`, `terms/index.html`, `privacy/index.html`, `data.json`, `manifest.json`, `sw.js`, `sitemap.xml`, `assets/singo-common.js`.

## 3.5 (2026-12-08) 🃏 타로 배열 5종 — 양자택일 · 관계 · Yes/No · 주간 · 심층 (라이브 배포)

타로 탭의 배열을 2가지(1장·3장)에서 **7가지**로 늘렸습니다. 새 배열은 `_build/saju.tarot.spreads.js`(신규)에 있고 `build_saju.py`가 `saju.tarot.js` 다음에 넣습니다.

- **⚖️ 양자택일(5장)** — ① 현재 상황 · ② A 과정 · ③ A 결과 · ④ B 과정 · ⑤ B 결과. ①은 위에 가운데, A(②③)와 B(④⑤)는 좌우 두 칸에 위아래로 쌓아 비교합니다. 칸 위 입력창에 선택지 이름(예: 이직 / 현 직장)을 적을 수 있고 비워 두면 A·B로 읽습니다. 모두 뒤집으면 A/B 카드 기운을 점수로 비교한 요약이 나옵니다.
- **💕 관계·속마음(4장)** — ① 나의 마음 · ② 상대 속마음 · ③ 관계 흐름 · ④ 관계 조언. 2×2 격자.
- **⭕ Yes / No(1장)** — 질문을 떠올리고 한 장을 뽑으면 정·역방향에 따른 판정 배지(`Yes · 긍정` / `Maybe · 보류·조건부` / `No · 신중`)와 한 줄 이유, 상세 조언을 보여 줍니다. **22장 × 정·역방향 44조합**을 타로 전통 해석에 맞춰 각각 다르게 작성했습니다.
- **🗓 이번 주 흐름(4장)** — ① 주초(월·화) · ② 주중(수·목) · ③ 주말(금·토·일) · ④ 핵심 조언. 요약은 가장 무거운 구간과 가장 좋은 구간을 짚습니다.
- **🔮 심층 종합(5장)** — ① 현재 핵심 · ② 방해 요인 · ③ 숨은 배경 · ④ 나아갈 조언 · ⑤ 예상 결과. ①은 위에 가운데, ②~⑤는 2×2 격자.

**해석 문구** — 카드마다 정·역방향 7가지 조각(상태·마음·과정·결과·조언·주의·숨은 배경)을 따로 두어(22×2×7=308문장) 자리 역할에 맞게 붙이고, 자리마다 카드 기운에 따라 밝은 쪽/무거운 쪽 조언 문장을 하나 더 붙입니다. `(을)를` 같은 괄호 조사 없이 완성된 문장만 씁니다. 기존 1장·3장 해석·주제(전체·연애·금전·일·학업)·요약은 그대로입니다.

**화면** — 배열 선택은 7칸 칩 격자(360px 2열 · 561px 이상 4열 · 900px 이상 7열, 마지막 칸은 모바일에서 한 줄), 3장 주제 칩은 3장에서만 보입니다. 0.5초 섞기 모션은 5장까지 이어지고(`data-tarot` 기준), 카드를 한 장씩 뒤집을 때마다 그 자리 해석이 순서대로 붙고, 모두 뒤집으면 한 줄 요약이 나옵니다. `결과 이미지 저장`은 4장 이상이면 카드 그림과 자리·카드명을 압축 배치해 1080×1350 한 장에 담습니다.

**검수(로컬)** — `_build/tests/saju.test.js` 280개 통과(배열 5종 × 22장 × 정·역 × 자리, Yes/No 44조합, 요약, 문장 부호·괄호 조사·중복 검사 포함), `_build/tests/tarot_spreads_ui.py` 246개 통과(360·390·1280px에서 배열 7가지 카드 배치·뒤집기 순서·해석·요약·가로 넘침·이미지 저장). 대표 스크린샷은 `downloads/singo-tarot-spreads/`.

**배포** — `saju/index.html`을 올리고 서비스 워커 `VERSION`을 `singo-v3.16`, `data.json` version을 3.5로 맞췄습니다. 라이브 <https://singo.kr/saju/?tab=tarot>에서 배열 7가지·양자택일·Yes/No·다크모드를 확인했습니다.

## 3.4 (2026-12-07) 🚀 기능 18가지 — 사기 조회 · 서식 · 골든타임 · 메모 · 통합검색

메인·오늘의 운세·생활도구·약관/개인정보 5개 페이지에 18가지 기능을 더했습니다. 모든 계산·저장은 브라우저 안에서만 이뤄집니다.

**메인(`/` · `/info` 검색 탭)**
- **사기 번호·계좌·URL 조회**: 입력값을 전화·계좌·링크로 구분해 더치트·경찰청 ECRM·금감원 파인·KISA 보호나라로 연결. 입력값은 저장·전송하지 않습니다.
- **골든타임 대처**: 링크 클릭·송금·폰 분실·신분증 유출 4가지 상황의 1·2·3단계 체크리스트(112·1332·118·엠세이퍼 등 연결).
- **서식 자동 완성**: 신고 내용 정리 · 내용증명 · 사건경위서 · 차용증 · 합의서. 빈칸을 채우면 문서가 완성되고 `인쇄·PDF 저장`(`@media print`)·복사가 됩니다.
- **통화·접수 메모**: 접수번호·담당자·연락처·메모를 `localStorage`에 저장(최대 50건), 삭제·전체 복사.
- **최근 본 항목**: 최근에 연 기관·생활도구 5개를 상단에 표시, 한 번에 다시 열기.
- **요즘 유행 사기 Q&A**: 택배·청첩장 스미싱, 중고거래 먹튀, 리딩방, 전세사기, 기관 사칭, 상품권 깡, 계좌 대여 8가지 아코디언.
- **오류 제보·새 기관 제안**: 푸터에서 모달을 열어 메일·복사용 양식으로 제보. (GitHub 이슈 없이 메일로만 받음)
- **통합 검색**: 어느 페이지에서나 기관 85곳·생활도구 18가지·운세 6탭·서식·사기 사례를 한 번에 검색(Ctrl/⌘+K).
- **다크 모드 · QR 공유**: 5개 페이지 공통 다크 모드(`localStorage`)와 현재 화면 QR(순수 JS 생성, 외부 CDN 없음).

**오늘의 운세(`/saju/`)**
- 사주·토정비결·궁합·길일·타로·별자리·띠별·점괘 결과를 **1080×1350 PNG 카드**로 저장·공유(Canvas). 타로는 카드 그림까지 함께 그립니다.
- QR 공유 주소에는 생년월일을 담지 않습니다(`?tab=...`).

**생활도구(`/life/`) — 18가지**
- 기존 10가지 + **만 나이·단위 변환**(취학·정년·연금, 평수·길이·무게·부피·온도), **전세·임대차 도우미**(중개수수료 상한·전세 vs 월세·해지 D-Day), **연차·수당 계산기**(입사일·회계연도·미사용 수당·해고예고수당), **민원 준비물·수수료**(12종), **소액소송·지급명령 비용·소멸시효**, **환불·청약철회 진단**, **무인민원발급기·우체국·지구대·심야약국**(네이버·카카오맵), **글자수·민원 표현**(공백·바이트·원고지, 용어 비교).
- 도구 분류 칩(계산·돈·지원·계약·민원·생활·민원·긴급), 모든 도구에 **결과 복사·공유** 버튼, 최근 본 도구.
- 중개수수료는 2021.10.19 개정 주택 상한요율(5천만 미만 월세 환산 시 ×70 포함), 송달료는 2025.6.1 인상된 1회 5,500원 기준입니다.

**검색 노출(SEO)**
- 5개 페이지 OG·Twitter 카드(`summary_large_image`, `assets/og-image.png` 1200×630), JSON-LD(`WebSite`·`FAQPage`·`WebApplication`·`WebPage`), `sitemap.xml`(이미지 포함), `manifest`·`sw.js` 갱신.

- `data.json` version 3.4, `sw.js` `VERSION = 'singo-v3.15'`.
- 생활도구 «만 나이·단위 변환»의 생년월일 기본값은 표본일 `1990-01-01`입니다(캐시 v3.11).
- «요즘 유행하는 사기·신고 사례»는 `신고/민원` 탭에서만 보이고 `정보검색` 탭에서는 숨깁니다(`html[data-menu="정보검색"] #qaSection` · 캐시 v3.12).
- 오류 제보 모달은 «메일로 보내기»(주요 버튼)와 «양식 복사» 두 가지만 둡니다. «GitHub에 제보» 버튼을 빼고 안내 문구도 메일 기준으로 바꿨습니다(캐시 v3.13).
- 400px 이하에서 유틸 바는 한 줄: «긴급 연결» 버튼 여백·글자를 줄이고 아이콘 버튼 폭·간격을 줄였습니다(360px 신고/민원에서 7개 버튼 한 줄 · 캐시 v3.15).
- **배포 시 함께 올릴 것**: `index.html`, `saju/index.html`, `life/index.html`, `terms/index.html`, `privacy/index.html`, `data.json`, `manifest.json`, `sw.js`, `sitemap.xml`, `assets/singo-common.css`, `assets/singo-common.js`, `assets/og-image.png`.

## 3.0 (2026-12-07) 🔮 오늘의 운세 — 타로카드 · 12별자리 · 6탭

상단 메뉴 `🔮 사주풀이`를 **`🔮 오늘의 운세`** 로 바꾸고, `/saju/`에 **타로카드**와 **12별자리 운세**를 더했습니다. 메뉴는 모든 페이지에서 4개(`신고/민원` · `정보검색` · `🔮 오늘의 운세` · `🧰 생활도구`)로 같고, 360·390·1280px에서 한 줄에 잘리지 않습니다.

**탭 6개** — `사주풀이` · `토정비결` · `궁합` · `길일` · `타로` · `별자리·띠`
- 431px 이상: 아이콘 + 긴 이름 그대로 한 줄(필요하면 가로 스크롤 없이 균등 분할).
- 430px 이하: **아이콘 위 · 짧은 이름**(사주 · 토정 · 궁합 · 길일 · 타로 · 별자리) 6열 그리드로 바꿔 360px에서도 글자 잘림·가로 스크롤이 없습니다.

**🃏 타로카드** (서버·API 없이 브라우저 계산, `_build/saju.tarot.js`)
- 메이저 아르카나 **22장**(0 바보 ~ XXI 세계), 로마숫자·기호·한글/영문 이름 카드 디자인, **정방향·역방향** 지원(역방향은 그림 180° 회전 + `역방향` 배지).
- **오늘의 1장**: 날짜로 카드를 정해 같은 날은 같은 카드(방문자마다 동일). `다른 카드 뽑기`로 다시 뽑고 `오늘의 카드로`로 되돌릴 수 있으며, 뽑은 카드는 `localStorage(singo.saju.tarot)`에 날짜와 함께 저장됩니다.
- **3장 스프레드**: `과거·현재·미래` · `연애` · `직장` · `재물` 주제별 자리 이름과 해석, 다시 뽑기 가능. 카드마다 주제별 조언 문구와 키워드, 3장 종합 한 줄 요약을 제공합니다.
- 카드 뒤집기 3D 애니메이션(카드를 눌러 다시 뒤집을 수도 있음), 키워드·정/역방향 해석 문구 표시.

**⭐ 12별자리 운세** (`_build/saju.zodiac.js`)
- 양자리~물고기자리 12개 버튼 또는 **생일(월·일) 입력 시 자동 매칭**(경계일 처리, 2월 29일 허용).
- 오늘 날짜 기준 **총운·애정운·금전운·건강운** 점수와 문구, **행운의 색·숫자·아이템**, `오늘 가장 좋은 운 / 천천히 갈 운` 요약. 같은 날 같은 별자리는 같은 결과가 나오도록 계산합니다.
- 기존 **12띠별 오늘의 운세**와 **주역 64괘 점괘**는 그대로 유지했습니다.

**개인정보** — 타로·별자리 모두 서버 전송이 없고, 주소창에는 `?tab=tarot` / `?tab=zodiac` 처럼 탭만 남습니다(생년월일·생일이 붙지 않음). GA4 `G-EEEMYXD0TP` 유지. 개인정보 처리방침·이용약관에 타로·별자리와 `localStorage` 항목(고른 별자리, 뽑은 카드)을 반영했습니다.
- 큰 글씨 모드(1.2배)에서 생년월일 입력이 넘치지 않게 360px 이하에서는 `년·월 / 일·시진` 두 줄로 배치합니다.
- `data.json` version 3.0, `sw.js` `VERSION = 'singo-v3.0'`.
- **배포 시 함께 올릴 것**: `index.html`, `saju/index.html`, `life/index.html`, `terms/index.html`, `privacy/index.html`, `data.json`, `manifest.json`, `sw.js`.

## 3.1 (2026-12-07) 약관·개인정보 분리 · 운영시간 배지 · 타로 그림 시안

- **이용약관(`/terms/`)과 개인정보 처리방침(`/privacy/`)을 조항 구조로 완전 분리**했습니다.
  - 이용약관: 제1조 목적 · 제2조 서비스의 내용 · 제3조 안내 정보의 성격 및 면책 · 제4조 운세·생활도구 계산 결과의 성격 · 제5조 이용자의 의무 및 금지행위 · 제6조 지식재산권 및 외부 링크 · 제7조 약관의 변경 및 문의
  - 개인정보 처리방침: 제1조 개인정보의 수집 여부 및 처리 목적 · 제2조 기기 내 저장 정보(localStorage) 및 삭제 방법 · 제3조 방문 통계 도구 및 쿠키(Cookie) 사용 · 제4조 외부 사이트 연결에 대한 안내 · 제5조 방침의 변경 및 개인정보 관련 문의
  - 쿠키·localStorage는 개인정보 처리방침에만, 면책·저작권·금지행위는 이용약관에만 두어 겹치는 내용을 없앴습니다. 두 문서는 조항 머리표 색(이용약관 딥그린 / 개인정보 골드)과 구분선으로도 구별됩니다.
- **운영시간 배지 정리**: `디지털 성범죄정보 신고`(1377), `탈세제보·차명계좌 신고`(126, 탈세제보 24시간)를 24시간 운영으로 바로잡았습니다. `부정·불량식품 신고`(1399)는 전화 상담이 평일 09~18시라 `24시간` 배지를 빼고 온라인·앱 24시간 접수를 안내 문구에 적었습니다.
- **평일 배지 문구·색 통일**: `🔴 평일 운영 종료 (09~18시)`/`🟢 지금 통화 가능` 대신 **`🔵 평일 운영 (09~18시)`** 한 가지로 표시하고, 은은한 슬레이트 블루로 바꿨습니다(24시간 운영은 초록 유지).
- **`🆕 2026 개정` 배지 삭제**: 카드·상세 창의 배지와 `revised` 데이터를 없애고, 개정 안내 내용은 해당 카드의 `tip`으로 옮겨 보존했습니다.
- **운세 페이지 하단 안내**를 두 문단으로 나누고, 푸터는 사이트 이름과 `이용약관 · 개인정보 처리방침` 링크만 남겼습니다.
- **타로카드 22장 일러스트 적용**: 메이저 아르카나 22장을 클래식 목판화·수채 화풍(딥그린·앤틱 골드·파치먼트)으로 새로 그려 `assets/tarot/00.webp`~`21.webp`(400×600 WebP)로 넣었습니다. 카드 앞면은 그림이 프레임에 꽉 차고, 로마숫자·이름·역방향 배지는 HTML 카드 틀이 표시합니다. 역방향은 그림이 180도 돌아가고 붉은 `역방향` 배지가 붙습니다. 이용약관 제6조의 저작권 문구도 자체 제작 일러스트 기준으로 고쳤습니다.
- **생활도구 상단 정리**: 초록 배너의 부제(`돈 계산부터 서류 체크까지 · …`)를 빼고 제목만 남겼고, 큰 글씨 버튼 옆 문구를 `입력값은 서버로 전송되지 않습니다`로 바꿨습니다.
- `data.json` version 3.1, `sw.js` `VERSION = 'singo-v3.1'`.
- **배포 시 함께 올릴 것**: `index.html`, `saju/index.html`, `terms/index.html`, `privacy/index.html`, `data.json`, `sw.js`, `assets/tarot/` (+ `README.md` 선택).

## 2.9 (2026-12-07) 편의기능 7가지 · 생활도구 10가지 · 약관/푸터 정리

`singo.kr/life/`에 생활도구 페이지를 새로 만들고, 메인에 7가지 편의기능을 더했습니다. 상단 메뉴는 4개(`신고/민원` · `정보검색` · `🔮 사주풀이` · `🧰 생활도구`)로 모든 페이지에서 같습니다.

**메인 7가지**
- **🕒 지금 통화 가능**: `data.json`의 `hours`(24h / weekday / web)로 카드마다 `🟢 지금 통화 가능` · `🟢 24시간 운영` · `🔴 평일 운영 종료 (09~18시)`를 Asia/Seoul 기준으로 표시하고 1분마다 갱신. 112·117·118·129·109·1366·1388·1303·1336·1332(보이스피싱)·110·128·1577-1389 등은 24시간, 웹 조회 기관은 `온라인 24시간`으로 구분했습니다.
- **🔤 큰 글씨**: 유틸 바 `가+ 큰 글씨` → `html.bigtext{body{zoom:1.2}}`, `localStorage(singo.bigtext.v1)` 유지.
- **📤 공유**: 카드·상세 모달의 `공유` → 모바일은 Web Share, 데스크톱은 전화·주소·핵심 안내 복사.
- **🆕 2026 개정**: `kocsc-remedy`(2026.7.7. 시행 정보통신망법 개정), `moel-1350`(2026년 최저임금 10,320원)에 배지와 상세 안내.
- **📱 홈 화면에 추가(PWA)**: `manifest.json` + `sw.js`(화면은 네트워크 우선·실패 시 캐시, 정적 파일은 캐시 우선) + 설치 안내 모달(iOS/안드로이드). 아이콘은 `assets/icon-192.png`·`icon-512.png`·`icon-maskable-512.png`.
- **📍 가까운 곳 찾기**: 경찰서·고용노동청·주민센터·법률구조공단·소비자원·금감원·근로복지공단·건보공단·세무서 등 14곳에 네이버 지도 검색 링크.
- **🚨 긴급 연결**: 슬림 한 줄 → 펼치면 112·119·109·1332·1366 원터치.

**/life/ 10가지** (모두 서버 없는 정적 JS, 입력값 전송 없음)
1. 실생활 계산기(연봉 실수령액·퇴직금·주휴수당·실업급여·전월세 전환율·대출이자) 2. 지원금·환급금 찾기 20개 3. 전세·근로계약·중고거래 체크리스트(+전세 특약 문구 복사) 4. 야간·휴일 병원·약국 + 신분증·카드·휴대폰 분실 대처 5. 2026~2027 공휴일·대체공휴일·연차 조합 + 음력↔양력 변환 6. 분리배출 50품목 + 폐가전 1599-0903 7. 연말정산 카드·월세·연금 절세 계산 8. K-패스 환급 계산 + 에너지캐시백 링크 9. 자동차세 연납 + 과태료 조회 + 접촉사고 5단계 10. 기내반입 46품목 + 출국 체크리스트.
- 계산 기준(2026): 4대보험 국민연금 4.75%·건강 3.595%·장기요양 13.14%·고용 0.9%, 실업급여 상한 68,100원·하한 66,048원(8h), 최저임금 10,320원, 자동차세 연납 4.58/3.76/2.51/1.25%.
- 2026년부터 **노동절(5/1)·제헌절(7/17)** 이 공휴일(대체공휴일 적용)로 추가된 것 반영.

**약관·푸터**
- `/terms/` 신설(민간 사이트 고지·외부 정보 변경 면책·계산/사주 결과 참고용·저작권·문의). `/privacy/`는 개인정보 처리방침 중심으로 정리하고 localStorage 표에 큰 글씨·생활도구 체크리스트를 추가했습니다.
- 전 페이지 푸터: 왼쪽 정렬, 링크는 `이용약관` → `개인정보 처리방침` 두 개만. 이메일·메뉴 링크·시행일 문구는 푸터에서 뺐습니다(약관·방침 본문에 유지).
- `sitemap.xml`에 `/life/`(0.9)·`/terms/`(0.3) 추가, `data.json` version 2.9.

**사주 입력 폼**
- 연도 칸: 클릭·탭하면 값이 비워지고, 4자리를 안 넣고 나가면 직전 값으로 복원. 폭을 59~66px로 줄이고 월·일·시진·시각 칸을 넓혀 `10월 28일`·`오시 11~13`이 잘리지 않습니다.
- `시진`만 기본 표시, `정확한 시각 직접 입력`을 체크해야 `시각`(time) 칸이 열립니다. 끄면 시진 대표 시각으로 계산. 저장·공유 링크에 분 단위 시각이 있으면 토글이 자동으로 켜지고 시진도 그 시각에 맞춰집니다.

**배포 시 함께 올릴 것**: `index.html`, `data.json`, `saju/index.html`, `life/index.html`(새 폴더), `terms/index.html`(새 폴더), `privacy/index.html`, `sitemap.xml`, `manifest.json`, `sw.js`, `assets/`(새 폴더: 공통 CSS·JS·아이콘). `_build/`는 저장소에 올리지 않아도 됩니다.
- **주의**: 서비스 워커(`sw.js`)는 루트에 있어야 `/saju/`·`/life/`·`/terms/`·`/privacy/`까지 캐시합니다. 새 버전을 올릴 때 `sw.js`의 `VERSION`을 올리면 이전 캐시가 지워집니다.

## 2.9.1 (2026-12-07) 기관 URL 전수 점검 · 기관 8곳 추가 (85곳)

기존 77곳의 모든 링크를 실제 접속으로 확인하고, 끊긴 주소를 최신 공식 주소로 바꿨습니다. 기관 **77곳 → 85곳**, 생활어 키워드 **878 → 996개**.

**주소가 바뀐 곳 (14)**
| 기관 | 이전 | 이후 |
|---|---|---|
| 117 학교폭력 신고센터 | `safe182.go.kr/pot/PotRptRegistCreateForm.do`(잘못된 접근) | <https://www.safe182.go.kr> |
| 아동학대 신고 | `korea1391.go.kr`(도메인 소멸) | <https://ncrc.or.kr/ncrc/cm/cntnts/cntntsView.do?cntntsId=1484&mi=1030> (국가아동권리보장원) |
| 청소년전화 1388 | `cyber1388.kr`(www.www로 잘못 넘김) | <https://www.1388.go.kr> |
| 금감원 4곳(불법사금융·보이스피싱·증권·보험사기) | `fss.or.kr` 홈 | 각 신고 페이지 딥링크 |
| 의약품 클린신고센터 | `mfds.go.kr` 홈 | <https://uvoice.mfds.go.kr/main.do> (통합민원신고) |
| 저작권 불법복제물 신고 | 신고처리 절차 안내 | 온라인 신고 페이지 |
| 환경신고 128 | `me.go.kr`(부처 개편) | <https://mcee.go.kr/home/web/index.do?menuId=10471> (기후에너지환경부 환경신문고) |
| 고용노동부 민원마당 | `minwon.moel.go.kr`(응답 없음) | <https://labor.moel.go.kr> (노동포털) |
| 종합법률정보 | `glaw.scourt.go.kr`(폐지) | <https://portal.scourt.go.kr> (사법정보공개포털) |
| 국방헬프콜 1303 | `helpcall.mil.kr`(site move 페이지만) | <https://helpcall.mil.kr/sites/helpcall/index.do> |
| 청렴포털 | `clean.go.kr`(2026-12-07 접속 불가) | <https://www.acrc.go.kr/menu.es?mid=a10101050000> (권익위 안내, 1398 상담) |

- 그 밖에 1342 마약류 상담(`drugfree-1342`)의 운영시간 표기를 24시간으로 바로잡았습니다.

**새로 추가한 기관 (8)**
| 기관 | 연락처 | 분류 | 링크 |
|---|---|---|---|
| 보이스피싱·스미싱 통합신고 1394 | 1394 | 금융피해 신고 › 보이스피싱 | <https://www.counterscam112.go.kr> |
| 신용회복위원회 채무조정 | 1600-5500 | 금융피해 신고 › 채무조정 | <https://www.ccrs.or.kr> |
| 교통민원24(이파인) | 182 | 생활불편 신고 › 교통 위반 | <https://www.efine.go.kr> |
| 고용24(실업급여·구직) | 1350 | 노동 관련 신고 › 고용·실업급여 | <https://www.work24.go.kr> |
| 홈택스 | 126 | 통합 민원·안내 › 세금 민원 | <https://www.hometax.go.kr> |
| 국민연금 가입내역·예상연금 조회 | 1355 | 통합 민원·안내 › 연금·보험 민원 | <https://www.nps.or.kr> |
| 병무청 민원 | 1588-9090 | 통합 민원·안내 › 병역 민원 | <https://www.mma.go.kr> |
| 개인정보 포털 | 118 | 인터넷/디지털 정보 신고 › 개인정보·해킹 | <https://www.privacy.go.kr> |

**검증 메모**
- 전수 점검 스크립트: `_build/tests/url_check_2026_12_07.py`(로컬 서버 + Playwright, 콘솔 에러 0건), 수정 스크립트: `_build/patch_url_check_2026_12_07.py`.
- 근로복지공단 `comwel.or.kr`은 이 작업 환경에서 400으로 막혀 라이브 확인을 못 했습니다(도메인은 2026년 보도자료에서도 공식으로 확인).
- `clean.go.kr`(청렴포털)은 curl·브라우저 두 경로 모두 응답이 없어 권익위 안내 페이지로 임시 연결했습니다. 사이트가 복구되면 `data.json`의 `acrc-clean.url`만 되돌리면 됩니다.
- 일부 기관(`ccrs.or.kr`·`efine.go.kr`·`jeonse.kgeop.go.kr`·`vworld.kr`·`work24.go.kr`·`drugfree.or.kr`)은 자동 점검에서 봇 차단·인증서 체인 문제로 000/307이 떠서 실제 브라우저로 열리는 것을 따로 확인했습니다.

## 2.8 (2026-12-07) 개인정보 처리방침 · 이용안내 페이지

`singo.kr/privacy/`에 개인정보 처리방침·이용안내 페이지를 만들고 메인·사주풀이 푸터에서 링크했습니다.

- **회원가입·로그인 없음**: 이름·전화번호를 받지 않음.
- **사주풀이 입력값**: 생년월일시·성별은 브라우저에서만 계산되고 서버로 전송되지 않음. 주소창에는 `tab`·`yr`만 남기고 생년월일시·성별은 붙이지 않음(`?tab=saju&yr=2026`). 결과 화면의 `공유 링크 복사`를 눌렀을 때만 `?tab=saju&y=…&m=…&d=…&g=…` 형태의 공유용 주소가 만들어지므로, 방침 페이지에 그 차이를 적었습니다.
- **localStorage**: 즐겨찾기·화면 설정·신고 내용 정리 초안·사주 프로필·오늘의 점괘만 기기에 저장, 삭제 방법 안내.
- **GA4**: 측정 ID `G-EEEMYXD0TP`, 쿠키로 방문 페이지·체류 시간·기기·브라우저·대략적 지역 수집, 거부 방법(브라우저 설정·GA 옵트아웃 부가기능) 안내. 외부 콘텐츠(Google Fonts·jsDelivr·GitHub Pages)도 함께 적었습니다.
- **면책**: 민간 사이트·기관 정보 변경 가능·사주 콘텐츠는 참고용, 문의 `yenuri337@gmail.com`, 시행일 `2026년 12월 7일`.
- 푸터 링크: 메인 `index.html`·`_build/index.template.html`, 사주 `saju/index.html`·`_build/saju.template.html`에 `<a href="/privacy/">개인정보 처리방침 · 이용안내</a>` 추가. `sitemap.xml`에 `https://singo.kr/privacy/` 추가.
- **배포 시 `privacy/index.html`(새 폴더)도 함께 올려야 합니다.**
- **상단 헤더 3개 메뉴**: 고정 헤더에 `신고/민원` · `정보검색` · `🔮 사주풀이`를 같은 모양으로 나란히 두었습니다. 모바일 390px에서는 1줄에 로고+검색, 2줄에 3개 메뉴가 같은 폭으로 들어갑니다. 히어로 안의 중복 `신고/민원 | 정보검색 | 사주풀이` 버튼 줄은 없앴습니다(첫 기관 카드 732px → 692px).
- **카드 12개씩 더 보기**: 처음에는 12개 카드만 보이고 목록 아래 `더 보기 (12 / 60곳)` 버튼을 누를 때마다 12개씩 늘어나며, 남은 카드가 없으면 버튼이 사라집니다. 검색·대분류·해시태그·즐겨찾기 결과에도 같게 적용되고, 필터를 바꾸면 다시 12개부터 보입니다. 390px 기준 첫 화면 문서 높이 26,789px → 5,675px.
- **사주풀이 모바일 상단 축소**: 히어로에서 `전통 명리학 · 만세력 계산` 배지와 `생년월일로 보는 여덟 글자와 한 해의 흐름` 부제를 없애 제목 한 줄만 남기고, 5개 탭의 상하 여백도 줄였습니다. 360~390px에서 상단이 50px 헤더 + 41px 히어로 + 33px 탭(총 124px)으로 끝납니다. 5개 탭은 같은 폭으로 나뉘어 `띠·점괘`까지 잘리지 않고 한 줄에 모두 보입니다(가로 스크롤 없음).
- **사주풀이 입력 폼 한 줄 배치**: 생년월일 폼을 `달력 + 성별` / `년 · 월 · 일 · 시진`(4열) / `시각 + 시간 모름` 세 줄로 다시 배치하고, 입력창·버튼 높이를 줄였습니다. 360px에서도 연·월·일·시진이 한 줄에 들어가고, 390×844 기준 첫 화면에 폼 전체와 `사주 보기` 버튼(화면 아래 427px 지점)이 스크롤 없이 보입니다. 시진 표기는 `오시(11~13)`처럼 간결하게 바꿨습니다. 토정비결·궁합·길일 탭도 같은 폼을 씁니다.
- **메인 히어로 부제 제거**: `내 상황에 맞는 기관을 찾고, 전화·문자로 바로 연결하세요` 줄을 없애고 히어로를 제목 한 줄로 줄였습니다.

## 2.7 (2026-12-07) 사주풀이 · 토정비결 별도 페이지

`singo.kr/saju/`에 전통 명리학 풀이 페이지를 별도로 만들었습니다. 서버·API 없이 브라우저 안에서만 계산하는 순수 정적 페이지입니다.

- **탭 5개**: `사주풀이` · `토정비결` · `궁합` · `길일` · `띠·점괘`
- **만세력 엔진**: 음양력 1900~2050년은 한국천문연구원(KASI) 데이터, 2051~2100년은 Meeus 삭망월 + 절기 규칙으로 계산. 24절기는 VSOP87 지구 궤도 + 장동·광행차로 태양 황경을 구해 절입 시각을 산출하고, 입춘 기준 년주·절기 기준 월주·율리우스일 기준 일주·시두법 시주를 냅니다.
- **사주풀이**: 원국(시·일·월·년) 표에 십신·12운성·지장간, 오행 분포와 보완 가이드, 일간·60갑자 일주 풀이, 십신 분포, 대운 10주, 2026~2100년 세운과 12개월 월운 그래프, 오늘의 일진, 삼재·아홉수·대운 전환기 배지.
- **토정비결**: 세는나이 + 태세수(상괘), 음력 생월 일수 + 월건수(중괘), 음력 생일 + 일진수(하괘)로 144괘를 뽑고 총운과 12개월 운세를 보여 줍니다.
- **궁합 · 길일 · 띠별 운세 · 오늘의 점괘(주역 64괘)** 를 함께 넣었고, 입력한 생년월일은 `localStorage`에만 저장되며 서버로 보내지 않습니다.
- 메인 화면 첫 높이는 그대로 두고 히어로 탭 줄 오른쪽에 `🔮 사주풀이` 링크만 더했습니다(모바일 390px에서 첫 기관 카드 위치 732px 유지).
- `sitemap.xml`에 `/saju/`를 추가했습니다.

## 2.6 (2026-11-26) 화면: 모바일 대분류·태그 공간 축소

모바일에서 첫 화면이 대분류 알약 16개와 해시태그 120여 개로 채워져 기관 카드가 보이지 않던 문제를 고쳤습니다.

- **대분류(빠른 찾기)를 미니 아이콘 + 짧은 라벨 그리드로**: 모바일 3열 / 데스크톱 6열. 라벨은 `data.json`의 `menus[].short`에 넣었고(16개 전부), 버튼의 `title`·`aria-label`에는 원래 분류명이 남아 있습니다. 필터 동작은 그대로입니다.
- **해시태그 기본 접힘**: 처음에는 대표 태그 8개만 보이고(`보이스피싱`·`사기`·`임금체불`·`전세사기`·`개인정보`·`층간소음`·`악플`·`명예훼손` 순, 데이터에 있는 태그만), `전체 태그 더보기 (122) ▾` / `접기 ▴` 버튼으로 전체를 펼칩니다. 펼친 목록은 **가나다순**(`localeCompare('ko')`)이고, 대표 태그가 앞에 옵니다. 태그를 하나라도 고르면 자동으로 펼쳐집니다.
- **모바일 높이 축소**: 390×844에서 첫 기관 카드가 스크롤 없이 보입니다(첫 카드 시작 2,066px → 약 790px). 태그 줄은 모바일에서 한 줄 가로 스크롤, 보기 도구는 결과 수와 같은 줄에 놓았습니다.

## 2.5 (2026-11-25)에서 더한 것

기관 59곳 → **77곳**, 생활어 키워드 633개 → **878개**. 이번에는 **새 메인 분류 5개**를 만들어 의료·돌봄·부동산·통신/콘텐츠·공정거래 영역을 따로 세웠습니다.

새 분류: `의료·병원비 피해` · `노인·장애인 보호` · `부동산·임대차 분쟁` · `통신·콘텐츠 분쟁` · `공정거래·사업자 분쟁`
기존 분류에 하위 항목만 추가: `인터넷/디지털 정보 신고`(언론보도 피해·개인정보 분쟁), `노동 관련 신고`(산재보험 부정수급), `생활불편 신고`(환경 피해 배상·자동차 결함·리콜), `마음건강·생활 상담`(도박 중독·군 생활·인권)

| 기관 | 연락처 | 분류 | 링크 |
|---|---|---|---|
| 한국의료분쟁조정중재원 | 1670-2545 | 의료·병원비 피해 › 의료사고 조정 | <https://www.k-medi.or.kr> |
| 건강보험심사평가원 진료비 확인 | 1644-2000 | 의료·병원비 피해 › 병원비 확인·환불 | <https://www.hira.or.kr> |
| 국민건강보험공단 부당청구 신고 | 033-736-4496 | 의료·병원비 피해 › 허위청구 제보 | <https://www.nhis.or.kr> |
| 중앙노인보호전문기관 노인학대 신고 | 1577-1389 | 노인·장애인 보호 › 노인학대 | <https://www.noinboho1389.or.kr> |
| 중앙장애인권익옹호기관 장애인학대 신고 | 1644-8295 | 노인·장애인 보호 › 장애인학대 | <https://www.naapd.or.kr/abuse/report> |
| 대한법률구조공단 주택·상가건물 임대차분쟁조정위원회 | 132 | 부동산·임대차 분쟁 › 주택·상가 임대차 | <https://www.hldcc.or.kr> |
| 국토교통부·한국부동산원 부동산 불법행위 통합 신고센터 | 1644-9782 | 부동산·임대차 분쟁 › 부동산 불법행위 | <https://www.budongsan24.kr> |
| 방송미디어통신위원회 통신분쟁조정위원회 | 142-246 | 통신·콘텐츠 분쟁 › 통신사 분쟁 | <https://www.tdrc.kr> |
| 한국콘텐츠진흥원 콘텐츠분쟁조정위원회 | 1588-2594 | 통신·콘텐츠 분쟁 › 게임·콘텐츠 환불 | <https://www.kcdrc.kr> |
| 게임물관리위원회 확률형 아이템 피해구제센터 | 051-720-6882 | 통신·콘텐츠 분쟁 › 확률형 아이템 | <https://item.grac.or.kr> |
| 개인정보보호위원회 개인정보 분쟁조정 | 1833-6972 | 인터넷/디지털 정보 신고 › 개인정보 분쟁 | <https://kopico.go.kr> |
| 언론중재위원회 언론보도 피해 구제 | 02-397-3000 | 인터넷/디지털 정보 신고 › 언론보도 피해 | <https://www.pac.or.kr> |
| 한국공정거래조정원 공정거래 분쟁조정 | 1588-1490 | 공정거래·사업자 분쟁 › 가맹·하도급·대리점 | <https://www.kofair.or.kr> |
| 근로복지공단 산재보험 부정수급 신고센터 | 1551-5777 | 노동 관련 신고 › 산재보험 부정수급 | <https://www.comwel.or.kr> |
| 중앙환경분쟁조정피해구제위원회 | 1555-4582 | 생활불편 신고 › 환경 피해 배상 | <https://www.ehtis.or.kr/onestop/contents/mainPage.do> |
| 국토교통부·한국교통안전공단 자동차결함신고센터 | 080-357-2500 | 생활불편 신고 › 자동차 결함·리콜 | <https://www.car.go.kr> |
| 국방부 국방헬프콜 1303 | 1303 | 마음건강·생활 상담 › 군 생활·인권 | <https://helpcall.mil.kr> |
| 한국도박문제예방치유원 도박문제 헬프라인 1336 | 1336 | 마음건강·생활 상담 › 도박 중독 | <https://www.kcgp.or.kr> |

### 확인해서 바로잡은 것 (2026-11-25)

- **해양경찰 122는 넣지 않았습니다.** 2016년 긴급신고 통합으로 폐지돼 해양 사고는 119로 일원화됐습니다.
- **노인학대 번호는 `1389`가 아니라 `1577-1389`**입니다(노인보호전문기관).
- **상가건물임대차분쟁조정위원회(cbldcc.or.kr)는 인증서 오류로 접속되지 않아** 주택·상가를 한 창구인 `hldcc.or.kr` 항목으로 합쳤습니다.
- **환경분쟁은 2025년 1월부터 `중앙환경분쟁조정피해구제위원회`**로 이름이 바뀌었습니다. 구 명칭 `환경분쟁조정위원회`는 쓰지 않습니다.
- **국방헬프콜 주소는 `helpcall.mil.kr`**입니다. `www.helpcall.mil.kr`은 접속되지 않아 링크를 고쳤습니다.
- **전자거래분쟁조정위원회(ecmc.or.kr)는 보류**했습니다. 확인 당시 '긴급 보안 점검' 페이지만 떠 서비스가 멈춰 있어, 재개가 확인되면 추가할 예정입니다.
- **게임물관리위원회 불법게임물 신고는 국민신문고로 이관**돼 기존 항목과 겹치므로 넣지 않고, 확률형 아이템 피해구제 센터만 넣었습니다.

## 2.1 (2026-11-23)에서 더한 것

기관 51곳 → **59곳**, 생활어 키워드 477개 → **633개**. 새 분류는 만들지 않고 기존 `통합 민원·안내`·`사기범죄 신고`·`생활불편 신고` 안에 넣었습니다.

| 기관 | 연락처 | 분류 | 링크 |
|---|---|---|---|
| 청렴포털 부패·공익신고 (국민권익위원회) | 1398 · 110 | 통합 민원·안내 › 부패·공익신고 | <https://www.clean.go.kr> |
| 인권상담 1331 · 인권e 진정 (국가인권위원회) | 1331 | 통합 민원·안내 › 권리구제 | <https://case.humanrights.go.kr> |
| 전세피해 및 예방지원센터 (HUG·국토교통부) | 1533-8119 | 사기범죄 신고 › 전세사기 | <https://www.khug.or.kr/jeonse/web/s01/s010001.jsp> |
| 전세사기피해자등 결정신청 (국토교통부) | 1600-9640 | 사기범죄 신고 › 전세사기 | <https://jeonse.kgeop.go.kr> |
| 탈세제보·차명계좌 신고 (국세청) | 126 | 생활불편 신고 › 세금·현금영수증 | <https://www.nts.go.kr> |
| 현금영수증 미발급·발급거부 신고 (국세청) | 126 | 생활불편 신고 › 세금·현금영수증 | <https://www.nts.go.kr> |
| 교통법규 위반 공익신고 (경찰청) | 182 | 생활불편 신고 › 교통 위반 | <https://minwon24.police.go.kr> |
| 동물보호 상담센터 · 유실·유기동물 신고 (농림축산식품부) | 1577-0954 | 생활불편 신고 › 동물 학대·유기 | <https://www.animal.go.kr> |

### 확인해서 바로잡은 것

- **교통법규 위반 공익신고는 `efine.go.kr`(교통민원24)이 아니라 `경찰민원24`(minwon24.police.go.kr)로 옮겨져 있습니다.** 이파인은 과태료·범칙금 조회·납부 사이트라 이번 목록에는 넣지 않았습니다.
- **불법 주·정차 신고는 경찰이 아닌 지자체 사무**입니다. 카드에서도 `안전신문고 앱`으로 안내합니다.
- 청렴포털(clean.go.kr)은 그대로 운영 중이고, 부패·공익신고 상담은 **1398(평일 9~18시)**·**110(24시간)** 두 번호로 받습니다.
- 전세사기 특별법 유효기간이 **2027년 5월 31일**까지 연장됐고(2025.5.2 국회 통과), **2026년 11월 13일**부터 최소지원금·선지급-후정산 제도가 시행되는 것을 카드에 반영했습니다.
- 유실·유기동물 전용 신고번호 **1577-0954**(2026.3.18 신설, 온라인 신고는 24시간)와 동물보호상담센터 운영시간을 반영했습니다.

### 표기와 화면

- **기관 이름을 줄임말 없이 정식 명칭 `방송미디어통신심의위원회`로 통일**했습니다. 기관명(`org`)뿐 아니라 카드의 '이럴 땐 여기!'와 안내 문장까지 같은 이름으로 맞췄습니다.
- 헤더 탭(`신고/민원`·`정보검색`)의 **아이콘과 글자 사이 간격을 6px로 띄우고 아이콘 상자 크기를 16px로 고정**했습니다. 창 폭이 좁아져 탭이 줄어들어도 아이콘이 글자 위로 올라타지 않습니다. 히어로의 `신고/민원`·`정보검색` 알약 탭도 같은 방식(아이콘·글자 가로 정렬)으로 맞춰 두었습니다.
- 푸터에서 **신고·제안 버튼과 문의 이메일 주소를 없앴습니다.** 푸터에는 사이트 이름·안내 문구·자료 기준일만 남습니다. 2.0에 있던 푸터의 링크 오류 신고·기관 제안 기능도 이번에 같이 제거했습니다.
- 상단의 **긴급 SOS 바**(`⚠ 긴급 보이스피싱 112 1332 | 사이버사기 ECRM | 해킹·개인정보 118 | 학교폭력 117`)와 히어로 아래 **안내 문구 줄**("전화번호를 누르면 바로 연결 · 신고 전 준비물 안내 · 개인정보는 브라우저에만")을 화면에서 없앴습니다. 관련 HTML·CSS·JS(`renderSOS`)와 `data.json`의 `sos` 목록까지 함께 정리해 남은 코드가 없습니다(2026-11-25).
- 카드 표제를 **`인터넷 피해구제` → `방송미디어통신심의위원회 분쟁조정부` → `명예훼손 등 권리침해정보 신고`**로 바꿨습니다(2026-11-25). 기관명(`org`)은 `방송미디어통신심의위원회` 그대로이고, 분류 칩(`sub`), 설명, 태그, 검색 키워드는 그대로 두어 기존 검색어(`악플`, `명예훼손`, `피해구제`)로도 계속 찾힙니다.
- 상단 히어로(초록 배너)의 **상하 여백과 글자 크기를 줄여 높이를 40% 넘게 낮췄습니다**(2026-11-25). 데스크톱 1920px 폭에서 214px → 121px로 실측했고, 모바일(390px 폭)도 170px대에서 107px로 줄었습니다. 제목·부제·탭 글자는 그대로 읽힙니다.
- 필터 바에서 **해시태그를 위에 전체 폭으로 두고, 검색창·`전체 탭 검색`·`초기화` 버튼 줄을 해시태그 아래로 내렸습니다**(2026-11-25). 해시태그가 한 줄에 더 많이 들어가 필터 영역도 함께 짧아집니다.

확인에 쓴 자료: [경찰민원24 교통법규 위반 공익신고](https://minwon24.police.go.kr/epeople/trfcLwrgVltnDclr.do) · [국세청 탈세제보](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=109155&mi=135744) · [국세청 현금영수증 발급거부(미발급)신고](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7797&mi=2472) · [HUG 전세피해 및 예방지원센터](https://www.khug.or.kr/jeonse/web/s01/s010001.jsp) · [국토부 전세사기 특별법 2년 연장 보도자료(2025.5.2)](https://www.korea.kr/news/policyNewsView.do?newsId=148942753) · [국토부 최소보장·선지급-후정산 시행 보도자료(2026.10.6)](https://www.korea.kr/briefing/pressReleaseView.do?newsId=156784399) · [국가인권위원회 인권e](https://case.humanrights.go.kr) · [국가동물보호정보시스템](https://www.animal.go.kr)

## 2.0에서 달라진 점

### 고친 버그
| 항목 | 이전 | 지금 |
|---|---|---|
| 트리 보기 ID 충돌 | 한글을 지워 만든 ID(`replace(/[^a-z0-9_]/gi,'_')`)라 서로 겹침 | `tw-0-1` 같은 번호 ID로 교체 |
| 트리 보기에서 카드 보기로 못 돌아감 | 토글 버튼이 필터바 안에 있어 트리 화면에서 사라짐 | 토글을 별도 `보기 설정` 줄로 옮겨 항상 보임 |
| 즐겨찾기 | 눌러도 아무 일 없음 | `localStorage`에 저장, 별 채움/빈 별 표시, `★ 즐겨찾기` 필터 |
| 모바일 검색 | 헤더 검색창을 `display:none`으로 숨겨 검색 불가 | 모바일에서도 헤더 검색창 + 필터 검색창 모두 사용 |
| 탭 넘어 검색 | 다른 탭의 결과를 못 찾음 | `전체 탭 검색`(기본 켜짐)으로 두 탭을 함께 검색, 결과 카드에 소속 탭 표시 |
| 전화번호 | 글자만 있음 | `tel:` 링크(누르면 바로 전화), 문자 가능한 번호(112·117·110)는 `sms:` 링크 |
| `국민안전처` | 잘못된 기관명 | `행정안전부`(안전신문고) |
| `한국의학연구원` | 잘못된 기관명 | `한국한의학연구원`(한의학고전DB) |
| 부처 이름 | 개편 전 이름 그대로 | 성평등가족부·기후에너지환경부·공소청·지식재산처·국가데이터처로 갱신 |
| 데이터 분리 | `index.html` 안에 배열 하드코딩 | `data.json` + 내장 폴백, `_build/build.py`로 동기화 |
| SEO | 없음 | description·OG·canonical·JSON-LD·SVG 파비콘·robots.txt·sitemap.xml |

### 새로 넣은 기능
1. **생활어 검색** — 기관 이름을 몰라도 됩니다. 기관 51곳 모두에 `당근 사기`, `먹튀`, `월급 안 줌`, `퇴직금`, `층간소음`, `스미싱`, `보이스피싱`, `불법주차`, `악플`, `택배`, `딥페이크` 같은 생활어를 붙였습니다(키워드 468개). 띄어쓰기·가운뎃점을 무시하고 찾습니다.
2. **"이럴 땐 여기!" 구분 안내** — 헷갈리는 기관을 카드와 상세 창에 나란히 보여줍니다. 예: 중고거래 사기 → 경찰 ECRM / 쇼핑몰 환불 거부 → 소비자원 1372 / 단순 스팸 문자 → 118 / 링크 눌러 돈이 빠져나감 → 112 + 1332 지급정지.
3. **방법 배지 + 준비물 체크리스트** — 카드에 `24시간`, `온라인 접수`, `전용 앱`, `전화 상담` 배지를 달고, "신고 전 준비물"을 펼쳐 볼 수 있게 했습니다(이체확인증, 대화 캡처, 녹취 등).
4. **긴급 SOS 바** — 헤더 아래 한 줄: 보이스피싱(112·1332), 사이버사기(ECRM), 해킹·개인정보(118), 학교폭력(117).
5. **안전망** — 검색 결과가 0건이거나 `어디인지 모르겠어요`를 누르면 국민신문고, 국민콜110, 지자체 민원(지역번호+120)을 안내합니다.
6. **신고 내용 정리 도우미** — 일시·장소·상대방·피해 내용을 적으면 6하원칙 형태 문장으로 만들어 클립보드에 복사합니다. **서버로 전송되지 않고** 브라우저(localStorage)에만 남습니다.
7. ~~푸터의 신고·제안 버튼~~ — 2.1에서 없앴습니다(푸터는 사이트 이름·안내 문구·자료 기준일만 남김).

### 자료 보강
- 기관 44곳 → **51곳**.
- 새로 넣은 곳: 여성긴급전화 1366, 층간소음 이웃사이센터(1661-2642), 보건복지상담센터 129, 청소년전화 1388, 자살예방상담전화 109, 마약류 상담 1342, 국민신문고, 국민콜110, 정부24.
- **부처 개편 반영(2025.10.1 / 2026.10.2 시행)**: 여성가족부 → **성평등가족부**, 환경부 → **기후에너지환경부**, 대검찰청 → **공소청**(1301 공소청 콜센터), 특허청 → **지식재산처**, 통계청 → **국가데이터처**. 1366·1388·환경신고·층간소음·마약신고·특허·KOSIS 항목의 기관명을 지금 이름으로 바꿨습니다.
- 연락처 바로잡기: 안전신문고는 **전화 접수를 받지 않습니다**(앱·웹만). 안내 문의 1600-7395로 바꾸고 그 사실을 카드에 적었습니다. 식약처 2건은 대표 민원번호 **1577-1255**로 바꿨습니다.
- 분류 이름 하나 변경: `아동·청소년 관련 신고` → `아동·청소년·여성 보호`(1366을 같은 묶음에 넣기 위해).

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 사이트 전체(스타일·스크립트·내장 데이터 포함). 이 파일 하나만 열어도 동작합니다. |
| `data.json` | 기관 데이터 77건 + 메뉴 구조 + 폴백 목록 |
| `privacy/index.html` | 개인정보 처리방침 · 이용안내 페이지 |
| `CNAME` | `singo.kr` |
| `robots.txt`, `sitemap.xml` | 검색엔진용 |
| `.nojekyll` | GitHub Pages가 Jekyll 없이 파일을 그대로 올리도록 |
| `README.md` | 이 문서 |
| `_build/build.py` | `data.json` + `_build/index.template.html` → `index.html` 재생성 (저장소에는 올리지 않음) |
| `_build/index.template.html` | HTML 원본 템플릿(`__SINGO_DATA__` 자리에 데이터가 들어감) |

### 데이터가 두 곳에 있는 이유
GitHub Pages에서는 `fetch('data.json')`으로 읽습니다. 그런데 파일을 더블클릭해 열면(`file://`) 브라우저가 fetch를 막기 때문에, `index.html` 안에 같은 데이터를 넣어 두고 실패하면 그쪽을 씁니다. **둘을 손으로 고치지 말고 `data.json`만 고친 뒤 아래 명령으로 다시 만드세요.**

```bash
cd singo
python3 _build/build.py     # index.html 재생성
```

## 배포 (2026-11-26 2.6 배포 완료, 2.5는 2026-11-25, 2.1은 2026-11-23)

<https://github.com/yenuri337-cpu/singo.github.io> 의 `main` 브랜치에 이 폴더의 7개 파일과 `saju/`, `privacy/` 폴더를 올려 두었고, 지금 <https://singo.kr> 이 그 버전입니다.

`index.html`, `data.json`, `CNAME`, `README.md`, `robots.txt`, `sitemap.xml`, `.nojekyll` — 모두 저장소 **최상단**에 있고, `privacy/index.html`은 **`privacy/` 폴더** 안에 있습니다.
`_build/`(빌드 스크립트와 템플릿)와 `_original/`(2.0 이전 파일)은 저장소에 올리지 않고 이 작업 공간(`projects/singo/`)에만 둡니다. GitHub Pages는 올린 파일을 그대로 서빙하므로 `_build/`가 없어도 사이트는 똑같이 동작합니다.

다시 올릴 때:

1. `data.json`을 고친 뒤 `python3 _build/build.py`로 `index.html`을 다시 만듭니다.
2. 7개 파일과 `saju/`, `privacy/` 폴더를 저장소 최상단에 올리고 `main`에 커밋합니다(웹의 `Add file → Upload files` 또는 `gh api`).
3. 1~2분 뒤 <https://singo.kr> 에 반영됩니다. CNAME이 그대로라 도메인 설정은 건드릴 필요가 없습니다.
4. 확인할 것: 첫 화면 · 검색(예: `먹튀`) · 즐겨찾기 별 · 트리 보기 ↔ 카드 보기 · 전화 링크 · 신고 내용 정리 도우미 복사.
5. 문제가 있으면 `index.html`만 되돌리면 됩니다(2.0 이전 파일은 `_original/index.html`에 보관).

## 데이터 고치기

`data.json`의 `items` 배열에 한 건을 추가하는 예:

```json
{
  "id": "my-agency",
  "menu": "신고/민원",
  "main": "생활불편 신고",
  "sub": "도로·시설",
  "org": "기관명",
  "name": "서비스 이름",
  "desc": "카드에 보일 한 줄 설명",
  "phone": "1234",
  "url": "https://example.go.kr",
  "tags": ["태그"],
  "type": "정부",
  "stype": "신고",
  "methods": ["24시간", "온라인 접수", "전화 상담"],
  "keywords": ["생활어", "사람들이 검색할 말"],
  "checklist": ["준비물1", "준비물2"],
  "tip": "헷갈릴 때 안내 문장",
  "compare": [{ "case": "이런 상황", "go": "저 기관" }]
}
```

- `menu`는 `menus`에 있는 값이어야 하고, `main`도 그 메뉴의 `key` 중 하나여야 합니다. `sub`는 자유롭게 새로 만들어도 됩니다.
- `phone`이 `-`이면 전화 버튼이 나오지 않습니다. `1544-8080`처럼 하이픈이 있어도 `tel:` 링크는 숫자만 씁니다.
- `methods`는 `24시간`, `온라인 접수`, `전용 앱`, `전화 상담`, `문자 상담`, `채팅 상담`, `방문 접수`, `방문 진단`, `온라인 조회`, `온라인 발급`, `온라인 상담` 중에서 쓰면 배지 색이 맞춰집니다.
- `compare`는 카드와 상세 창의 "이럴 땐 여기!" 표에 들어갑니다.
- 고친 뒤 `python3 _build/build.py`를 실행해야 `index.html`에 반영됩니다.

## 안내

이 사이트는 공식 기관 사이트가 아닌 민간 큐레이션입니다. 각 서비스는 해당 기관이 운영하며,
제도·연락처는 바뀔 수 있습니다. 중요한 신고 전에는 기관 홈페이지에서 한 번 더 확인하세요.
