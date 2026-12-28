# 누르지 마시오 (dont-push)

누를 때마다 무작위 이벤트가 터지는 장난 버튼 사이트. 빌드 없는 순수 HTML/CSS/JS.

- 배포: GitHub Pages. 저장소 `k060721sss-byte/dont-push`, 주소 https://5bunman.kr/dont-push/ (구 k060721sss-byte.github.io/dont-push/, 자동 이동)
  - `main`에 push하면 1~2분 뒤 반영. push는 사용자가 "배포해줘"라고 할 때만.
- 사용자와는 한국어로 대화.

## 구조

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 HTML(모달 포함), CSS·스크립트 불러오기. 스타일은 여기 쓰지 않음 |
| `css/base.css` | 색·글꼴 변수, 상단바, 패널·버튼·LED, 결과 줄, 모달(경고창·도감·카드·인증서) |
| `css/legend.css` | 전설 20초 연출 전용 (캔버스, 자막, 끝난 뒤 버튼 금빛) |
| `css/low.css` | 고급·레어 연출 전용 (`low-*`) |
| `css/effects.css` | 이벤트·연출 효과 (흔들기·이모지 비·도장·말풍선, 디스코·신화 고장, 점프스케어) |
| `js/config.js` | 등급별 확률 `CHANCE`, 등급 `GRADES`, `addEvents()` |
| `events/<등급>.js` | 등급별 이벤트 목록 (common, uncommon, rare, epic, unique, legend, mythic) |
| `js/tools.js` | 이벤트에서 쓰는 효과 도구 (`$`, `btn`, `shake`, `emojiRain`, `stamp`, `speak`, `jumpscare`, `relabel`, `veil`, `flyBy`, `screenFilterFor`, `popBox` …) |
| `js/audio.js` | 합성 효과음(`tone`, `noise`, `cine`, `sfx`), 마스터·리미터, 전설용 음원 파일, 소리 켜기/끄기(`muted`), 진동 `buzz` |
| `js/sounds.js` | Earshot으로 만든 효과음(`assets/sfx/*.mp3`) 재생 `snd("이름")`, 등급 공개음·신화 연출음 교체 (전설은 합성음 유지) |
| `js/leds.js` | 버튼 둘레 LED 링 (`ledsAll`, `ledSpin`, `ledsOff`) |
| `js/cinematics.js` | 전설·신화 결과 공개(`legendary`, `mythic`), 신화 등장(`mythicIntro`), 신화 영화 연출도구(`cineKit`), 폭죽·파편(`fireworks`, `burst`), 인증서(`showCert`) |
| `js/myth-gl.js` | 신화 30초 연출 3편이 같이 쓰는 WebGL 엔진 `mgEngine(이름, 소리, 장면들)`: 미리 준비(`prep`), 재료 기다렸다 시작(`start`), 매 프레임 그리기(`run`), 느린 폰에서 해상도 자동 조절. 계산 도구 `mg*` |
| `js/bigbang.js` | 신화 '태초의 버튼' 30초 (`mythBigBang`, 엔진 `BB`) |
| `js/world-error.js` | 신화 '세계 오류' 30초 (`mythGlitch`, 엔진 `WE`). 게임 화면을 그림으로 옮겨(`wePage`) 부수고 다시 그림 → 패널·상단바 모양을 바꾸면 `wePage`도 맞출 것 |
| `js/earth-on.js` | 신화 '지구 전원 버튼' 30초 (`mythEarthOn`, 엔진 `EO`). 지도 `assets/myth/earth-map.js`는 이 신화가 나올 때만 불러옴 |
| `tools/*-sound.py` | 신화 3편의 30초 소리를 만드는 스크립트 (공용 `myth_sound.py`) → `assets/sfx/myth/{bigbang,world_error,earth_on}.mp3`. 연출 시각을 바꾸면 같이 고쳐 다시 만들 것 |
| `js/legend-gl.js` | 전설 연출 공용 WebGL 도구 (`lgStage` 셰이더 묶음·자동 화질 조절, `lgKey` 시각표, `lgQuake`, `lgSound`) |
| `js/legend-gold.js` | 전설 '황금 버튼 강림' 20.6초 (`legendGold`, 준비 `legendGoldPrep`) |
| `js/legend-hand.js` | 전설 '화면 밖의 손가락' 20.4초 (`legendHand`, 준비 `legendHandPrep`). 지문 그림 `assets/legend/print.js`(만들기 `tools/legend-print.py`) |
| | 두 전설의 소리는 `assets/sfx/myth/legend_gold.mp3`, `legend_hand.mp3` 한 파일씩. 시각을 바꾸면 `tools/legend-sound.py`도 같이 고쳐 다시 만들 것 |
| `js/shows.js` | 에픽·유니크 등장 연출(`gradeIntro`: 룰렛 직후 보라색 빛 0.5초 / 주황색 금 1초), WebGL로 그리는 이벤트(`blackholeShow`, `fireworksShow`). 틀은 `showGL(k, 엔진, 준비, 그리기)`, 엔진은 `mgEngine(이름, null, 장면)`. 첫·마지막 프레임은 진짜 화면과 같아야 함 |
| | 공용 셰이더 조각도 여기: `SH_COMMON`(화면 그림·패널 자리·조명), `SH_BUTTON3`(3D 버튼, `#define HORNS`면 보스 모습), 자리 값 `shPlace()`, 자막 `shCap()` |
| `js/shows-epic.js` | 에픽 유성우 `meteorShow`, 우주 유영 `spaceShow`, 공룡 등장 `dinoShow` |
| `js/shows-unique.js` | 유니크 외계인 침공 `invasionShow`, 화면 깨짐 `glassShow`, 보스전 `bossShow` |
| `js/props.js` | 이모지 대신 쓰는 직접 그린 소품 `prop("apple")`(목록 `PROP_SVG`), 2D 캔버스 무대 `fxStage(k, z, 그리기)`, 조명 `litRoom`·`pool`·`beam`·`glow`, 꼬마 버튼 `buttonGuy` |
| `js/shows-props.js` | 그 소품으로 꾸민 무대: 디스코·콘서트·무지개·생일·돈벼락·시간 역행·팡파레, 버튼 복제 탁자·시간 정지·중력·퀴즈쇼·3D 주사위. 진행(점수·클릭)은 `events/*.js`에 있음 |
| `js/date.js`, `date/index.html` | 유니크 '버튼과 데이트'(`dateShow`)와 친구 초대 링크. `/date/`는 카톡·인스타 미리보기만 보여주고 `?date`로 넘김 → 안내판이 "애인 있으면 누르지 마시오"로 바뀌고 첫 누름이 룰렛 없이 바로 데이트(`playEvent`의 `quick`, 닉네임 창도 건너뜀). 끝나면 네컷 사진(`datePhotoDraw`)과 보내기 버튼. 미리보기 그림 `assets/date/og.jpg` |
| `js/low-kit.js` | 고급·레어 공용 도구: `lowRun(연출, 잠금)`(다시 누르면 `lowStop`이 이전 연출을 바로 치움), 등장 고리 `lowPulse`, 자리 `lowBtn()`, 말풍선 `lowSay`, 쌓이는 공 `lowPhysics`, WebGL `lowGL`(엔진 `LOW` 하나를 같이 씀, 장면은 `LOW.scenes`) |
| `js/shows-uncommon.js`, `js/shows-rare.js` | 고급 18종, 레어 17종 연출 (`low*` 함수). 스타일은 `css/low.css`. WebGL이 없으면 예전 간단한 효과로 대신함 |
| `js/main.js` | 저장(`save`), 뽑기(`rollGrade`), 버튼 누르기 흐름, 결과 줄, 마일스톤, 도감 |
| `js/board.js` | 랭킹판 (Supabase): 닉네임·누른 횟수·도감 수 올리기, 순위, 다른 기기에서 이어하기 링크 |
| `js/share.js` | 도감 자랑 카드: 도감 현황을 이미지로 그려 공유(폰)·저장(PC) |
| `js/achievements.js` | 숨은 업적: 목록 `ACHS`(영어는 각 항목 `en:`), 달성 검사(`achResult`·`achGet`), 달성 배너, 도감의 업적 탭. 저장 키 `dont-push-ach` |
| `js/account.js` | 5분만 구글 로그인 연동: 다른 기기 기록을 받아 오면(`acct:changed`) 저장값을 다시 읽어 화면 갱신. 로그인·합치기는 홈 레포의 `account.js`가 하며 `mystery-button-v1`·`dont-push-ach`·`dont-push-board`를 직접 읽고 씀 → 저장 모양을 바꾸면 거기도 고칠 것 |
| `assets/` | 사진·음원 파일 (`assets/sfx/` = Earshot 효과음) |

스크립트는 `<script src>`로 순서대로 불러오는 일반 스크립트(ES 모듈 아님). 파일끼리 전역 이름을 같이 쓴다.
- 불러오는 순서: `config` → `events/*` → `tools` → `audio` → `sounds` → `leds` → `cinematics` → `myth-gl` → `bigbang` → `world-error` → `earth-on` → `legend-gl` → `legend-gold` → `legend-hand` → `shows` → `shows-epic` → `shows-unique` → `props` → `shows-props` → `date` → `low-kit` → `shows-uncommon` → `shows-rare` → `main` → `board` → `share` → `achievements` → `account`.
  파일을 읽는 순간 바로 실행되는 코드(맨 바깥 줄)는 **앞에서 불러온 파일**의 것만 쓸 수 있다. 함수 안에서는 어느 파일 것이든 써도 된다.
- 같은 이름을 두 파일에서 `const`/`let`/`function`으로 만들면 사이트 전체가 멈춘다. 새 이름을 만들기 전에 검색할 것.
- `index.html`을 더블클릭해서 `file://`로 열어도 동작해야 하므로 `import`/`fetch`로 로컬 파일을 읽지 말 것.
- 외부 라이브러리는 정확한 버전으로 고정해서 쓸 것 (`@latest` 금지).
- `index.html`의 로컬 CSS·JS 주소 끝에 `?v=숫자`가 붙어 있다. 파일을 새로 만들거나 나누거나 이름을 바꾸면 모든 `?v=`를 1 올릴 것.
  (GitHub Pages는 브라우저가 파일을 약 10분 캐시하므로, 안 올리면 새 파일과 캐시된 옛 파일이 섞여 오류가 난다.)

## 이벤트 추가

등급별 규모 (새 이벤트도 여기에 맞출 것):

| 등급 | 길이 | 규모 |
|---|---|---|
| 일반 | 1초 안팎 | 버튼의 작은 반응 |
| 고급 | 2~3.5초 | 버튼 하나가 진짜 물건처럼 변함. 도중에 다시 눌러도 바로 다음으로 |
| 레어 | 4~6초 | 화면에 사건 하나, 조명이 바뀜. 하이라이트까지만 잠금(`k.free()`), 이름은 하이라이트에서 `revealNow()` |
| 에픽 | 5~8초 | 장소가 바뀜 |
| 유니크 | 8~12초 | 짧은 이야기 |
| 전설·신화 | 20초·30초 | 영화 |

해당 등급 파일의 `addEvents("등급", [ ... ])` 목록에 추가한다. 등급은 파일에서 정해지므로 `grade:`는 쓰지 않는다.

```js
{ id: "rain", emoji: "🌧️", name: "이모지 비", desc: "짧은 설명",
  detail: "도감 카드를 눌렀을 때 나오는 긴 설명",
  run: () => emojiRain("🍕", 40) },
```

- `id`: 영어, 전체에서 겹치면 안 됨 (도감 저장 키). 이미 배포된 id는 바꾸지 말 것.
- `detail`: 뻔뻔하게, 별것 아닌 일을 대단한 일처럼 과장하는 말투. 예: "아무 일도 일어나지 않았다. 하지만 그걸 '발견'한 건 당신이다."
- `run`: 효과가 끝나면 화면을 반드시 원래대로 되돌릴 것 (크기·색·클래스·추가한 요소). 연달아 실행돼도 꼬이지 않게.
- 레어·에픽·유니크는 이름이 **끝난 뒤에** 공개된다. 하이라이트에서 먼저 공개하려면 `run` 안에서 `revealNow()`를 부를 것 (한 번만 먹힘).
- `run`이 Promise를 돌려주면 끝날 때까지 버튼이 잠긴다.
- `skipIntro: true`: 자체 영화 연출이 있는 이벤트. 이름을 연출이 끝난 뒤에 공개함 (예: `events/legend.js`). 새 전설에도 꼭 붙일 것.
- `prep: () => ...`: 룰렛이 돌기 시작할 때 미리 부르는 준비 함수 (예: `events/legend.js`가 소리·셰이더를 미리 준비).
- `disguise: { grade: "rare", wait: 1100 }`: 룰렛을 다른 등급처럼 돌려 속이고, 결과 공개는 `run`이 직접 한다 (예: `events/unique.js`의 `peek`).
- 새 등급 파일을 만들면 `index.html` 아래 `<script>` 목록(이벤트 파일들 사이)에도 추가하고 `?v=`를 올릴 것.
- 에픽·유니크의 소품은 이모지 대신 `prop()`으로 그린 그림을 쓸 것. `emojiRain`·`popUp`에도 `prop("이름")`을 넣을 수 있다.
- 이벤트 전용 CSS는 `css/effects.css`에, 여러 이벤트가 쓸 효과 함수는 `js/tools.js`에 둔다.

## 효과음

- 기본은 Web Audio로 코드에서 합성 (`js/audio.js`의 `tone`, `noise`, `noiseF`, `sfx`, `cine`). 큰 소리는 `cine.*`처럼 리버브(`toRoom`)를 쓴다.
- 마스터에 리미터가 있지만, 새 소리를 넣으면 크게 겹치는 구간이 찢어지지 않는지 확인할 것.
- 합성이 어색하면(비명·목소리 등) 실제 음원을 `assets/`에 넣는다. 출처와 라이선스(CC0 우선)를 코드 주석에 남길 것.
- Earshot(`earshot make --sound <id> --seed 7 --lufs -16 -o assets/sfx/<이름>.mp3`)으로 만든 파일은 `js/sounds.js`의 `SFX_FILES`에 이름을 추가하고 `snd("이름")`으로 재생.
- 신화 영화 연출 전용 효과음은 `assets/sfx/myth/`에 두고 `js/sounds.js`의 `MYTH_FILES`에 등록 → 신화가 나올 때만 `mythLoad()`로 불러옴. 재생은 `snd("my_이름")` 또는 연출 안에서 `k.s("이름")`.
- 소리 끔(`muted`) 상태에서는 아무 소리도 내지 않을 것. 파일 재생도 마찬가지.

## 확인 방법

- 로컬 서버: `.claude/launch.json`의 `site` (python http.server, 포트 5500).
- 수정 후 콘솔 오류, 연출이 끝난 뒤 남는 요소가 없는지, 버튼이 다시 눌리는지 확인.

## 여러 대화에서 동시에 작업할 때

- 서로 다른 파일만 맡을 것. 나누는 기준 예:
  - 이벤트 추가 → 등급 파일별 (`events/rare.js` 따로, `events/epic.js` 따로)
  - 효과음 → `js/audio.js`, `js/sounds.js`
  - 전설 연출 → `js/legend-*.js`, `css/legend.css`, 신화 연출 → 신화마다 파일 하나 (+ 그 CSS는 `css/effects.css`)
  - 뽑기·도감·저장 → `js/main.js`
  - 화면 디자인 → `css/base.css`
- `index.html`과 `css/effects.css`는 여러 작업이 같이 건드리기 쉬우니, 동시에 고칠 일이 생기면 worktree(별도 브랜치)에서 작업.
- 큰 구조 변경(파일 구조, 불러오는 순서, 효과음 시스템, 저장 방식)은 한 번에 한 대화에서만.
