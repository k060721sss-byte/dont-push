/* =========================================================
   ⚙️ 설정 — 여기만 바꿔도 됨
   ========================================================= */

// 등급별 확률 (% 단위, 합계 100)
const CHANCE = {
  common:   52,     // 일반
  uncommon: 26,     // 고급
  rare:     14,     // 레어
  epic:     6,      // 에픽
  unique:   1.89,   // 유니크
  legend:   0.1,    // 전설  (1,000명 중 1명)
  mythic:   0.01,   // 신화  (10,000명 중 1명)
};

// 🧪 테스트용: 주소 뒤에 ?test=legend 처럼 붙이면 그 등급만 나옴
//    예) index.html?test=mythic  /  ?test=legend  /  ?test=unique
const TEST_GRADE = new URLSearchParams(location.search).get("test");
// 🛠 운영자 모드: 주소 뒤에 ?admin → 도감이 전부 열리고, 카드를 누르면 그 이벤트가 바로 실행됨 (기록은 안 남음)
const ADMIN = new URLSearchParams(location.search).has("admin");

const NEAR_MISS_CHANCE = 0.05; // "전설까지 아깝게 놓침" 문구 확률 (5%)

// 등급 이름과 색 (위에서 아래로 갈수록 희귀)
const GRADES = {
  common:   { label: "일반",   color: "var(--common)" },
  uncommon: { label: "고급",   color: "var(--uncommon)" },
  rare:     { label: "레어",   color: "var(--rare)" },
  epic:     { label: "에픽",   color: "var(--epic)" },
  unique:   { label: "유니크", color: "var(--unique)" },
  legend:   { label: "전설",   color: "var(--legend)" },
  mythic:   { label: "신화",   color: "var(--mythic)" },
};
const TOP_GRADES = ["legend", "mythic"]; // 이 등급이 아니면 가끔 "아깝게 놓침" 문구가 뜸

/* =========================================================
   📋 이벤트 등록 — 실제 이벤트들은 events/ 폴더에 등급별로 있음
   새 이벤트는 해당 등급 파일(events/rare.js 등)에 하나 추가하면 끝.

   { id: "rain", emoji: "🌧️", name: "이모지 비", desc: "짧은 설명",
     detail: "도감 카드를 눌렀을 때 나오는 긴 설명",
     run: () => emojiRain("🍕", 40) },

   id     : 고유 이름 (영어, 겹치면 안 됨 — 도감 저장에 쓰임)
   emoji, name, desc : 도감 카드에 보이는 내용
   detail : 카드 상세 창의 긴 설명 (없으면 desc가 대신 나옴)
   run    : 실제로 일어나는 일 (js/tools.js의 효과 도구를 조합해서 쓰면 됨)
   새 등급 파일을 만들었다면 index.html 아래쪽 <script> 목록에도 한 줄 추가할 것.
   ========================================================= */
const EVENTS = [];
function addEvents(grade, list) {
  if (!GRADES[grade]) console.warn(`[이벤트] 알 수 없는 등급: ${grade}`);
  for (const e of list) {
    if (EVENTS.some((x) => x.id === e.id)) console.warn(`[이벤트] id 중복: ${e.id}`);
    if (!e.detail) console.warn(`[이벤트] 긴 설명(detail) 없음: ${e.id}`);
    EVENTS.push({ ...e, grade });
  }
}
