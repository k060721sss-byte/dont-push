# 누르지 마시오 (dont-push)

누를 때마다 무작위 이벤트가 터지는 장난 버튼 사이트. 빌드 없는 순수 HTML/CSS/JS.

- 배포: GitHub Pages. 저장소 `k060721sss-byte/dont-push`, 주소 https://k060721sss-byte.github.io/dont-push/
  - `main`에 push하면 1~2분 뒤 반영. push는 사용자가 "배포해줘"라고 할 때만.
- 사용자와는 한국어로 대화.

## 구조

| 파일 | 내용 |
|---|---|
| `index.html` | 화면(HTML) + 모든 CSS + 스크립트 불러오기 |
| `js/config.js` | 등급별 확률 `CHANCE`, 등급 `GRADES`, `addEvents()` |
| `events/<등급>.js` | 등급별 이벤트 목록 (common, uncommon, rare, epic, unique, legend, mythic) |
| `js/tools.js` | 이벤트에서 쓰는 효과 도구 (`shake`, `emojiRain`, `stamp`, `speak`, `jumpscare` …) |
| `js/main.js` | 저장, 효과음(`sfx`, `cine`), LED, 전설·신화 연출, 뽑기, 도감 |
| `assets/` | 사진·음원 파일 |

스크립트는 `<script src>`로 순서대로 불러오는 일반 스크립트(ES 모듈 아님).
`index.html`을 더블클릭해서 `file://`로 열어도 동작해야 하므로 `import`/`fetch`로 로컬 파일을 읽지 말 것.
외부 라이브러리는 정확한 버전으로 고정해서 쓸 것 (`@latest` 금지).

## 이벤트 추가

해당 등급 파일의 `addEvents("등급", [ ... ])` 목록에 추가한다. 등급은 파일에서 정해지므로 `grade:`는 쓰지 않는다.

```js
{ id: "rain", emoji: "🌧️", name: "이모지 비", desc: "짧은 설명",
  detail: "도감 카드를 눌렀을 때 나오는 긴 설명",
  run: () => emojiRain("🍕", 40) },
```

- `id`: 영어, 전체에서 겹치면 안 됨 (도감 저장 키). 이미 배포된 id는 바꾸지 말 것.
- `detail`: 뻔뻔하게, 별것 아닌 일을 대단한 일처럼 과장하는 말투. 예: "아무 일도 일어나지 않았다. 하지만 그걸 '발견'한 건 당신이다."
- `run`: 효과가 끝나면 화면을 반드시 원래대로 되돌릴 것 (크기·색·클래스·추가한 요소). 연달아 실행돼도 꼬이지 않게.
- `run`이 Promise를 돌려주면 끝날 때까지 버튼이 잠긴다.
- `disguise: { grade: "rare", wait: 1100 }`: 룰렛을 다른 등급처럼 돌려 속이고, 결과 공개는 `run`이 직접 한다 (예: `events/unique.js`의 `peek`).
- 새 등급 파일을 만들면 `index.html` 아래 `<script>` 목록에도 추가.

## 효과음

- 기본은 Web Audio로 코드에서 합성 (`tone`, `noise`, `noiseF`, `sfx`, `cine`). 큰 소리는 `cine.*`처럼 리버브(`toRoom`)를 쓴다.
- 마스터에 리미터가 있지만, 새 소리를 넣으면 크게 겹치는 구간이 찢어지지 않는지 확인할 것.
- 합성이 어색하면(비명·목소리 등) 실제 음원을 `assets/`에 넣는다. 출처와 라이선스(CC0 우선)를 코드 주석에 남길 것.
- 소리 끔(`muted`) 상태에서는 아무 소리도 내지 않을 것. 파일 재생도 마찬가지.

## 확인 방법

- 로컬 서버: `.claude/launch.json`의 `site` (python http.server, 포트 5500).
- 주소 뒤에 `?test=<등급>`을 붙이면 그 등급만 나온다. 예: `index.html?test=legend`
- 수정 후 콘솔 오류, 연출이 끝난 뒤 남는 요소가 없는지, 버튼이 다시 눌리는지 확인.

## 여러 대화에서 동시에 작업할 때

- 서로 다른 파일만 맡을 것. 이벤트 추가는 등급 파일별로 나누면 겹치지 않는다.
- `js/main.js`, `index.html`(CSS)은 여러 곳에서 동시에 고치지 말 것. 필요하면 worktree(별도 브랜치)에서 작업.
- 큰 구조 변경(파일 구조, 효과음 시스템, 저장 방식)은 한 번에 한 대화에서만.
