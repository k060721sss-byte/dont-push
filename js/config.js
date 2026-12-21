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

// 🛠 운영자 모드: 주소 뒤에 ?admin → 비밀번호를 맞게 넣으면 도감이 전부 열리고, 카드를 누르면 그 이벤트가 바로 실행됨 (기록은 안 남음)
//    비밀번호는 SHA-256 값만 저장. 바꾸려면 새 비번의 SHA-256(소문자 hex)을 ADMIN_HASH에 넣을 것.
const ADMIN_HASH = "ac0219bc35e47661d52b6db9e3f220ab7d4e065bb8b7ff8e1274b3f160d9554f";
function sha256(str) {
  const m = new TextEncoder().encode(str), l = m.length, K = [], H = [];
  const rr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let c = 2, n = 0; n < 64; c++) {
    let p = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { p = false; break; }
    if (p) { if (n < 8) H[n] = (Math.pow(c, .5) % 1 * 4294967296) | 0; K[n++] = (Math.pow(c, 1 / 3) % 1 * 4294967296) | 0; }
  }
  const w = new Uint8Array(((l + 9 + 63) >> 6) << 6); w.set(m); w[l] = 128;
  new DataView(w.buffer).setUint32(w.length - 4, l * 8);
  const v = new DataView(w.buffer), W = new Array(64);
  for (let o = 0; o < w.length; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = v.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = W[i - 15], b = W[i - 2];
      W[i] = (W[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + W[i - 7] + (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10))) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
const ADMIN = (() => {
  if (!new URLSearchParams(location.search).has("admin")) return false;
  if (sessionStorage.getItem("dp-admin") === ADMIN_HASH) return true;   // 이 탭에서는 한 번만 묻기
  const pw = prompt(tr("운영자 비밀번호"));
  if (pw !== null && sha256(pw) === ADMIN_HASH) { sessionStorage.setItem("dp-admin", ADMIN_HASH); return true; }
  if (pw !== null) alert(tr("비밀번호가 달라요"));
  return false;
})();

const NEAR_MISS_CHANCE = 0.05; // "전설까지 아깝게 놓침" 문구 확률 (5%)

// 등급 이름과 색 (위에서 아래로 갈수록 희귀)
const GRADES = {
  common:   { label: tr("일반"),   color: "var(--common)" },
  uncommon: { label: tr("고급"),   color: "var(--uncommon)" },
  rare:     { label: tr("레어"),   color: "var(--rare)" },
  epic:     { label: tr("에픽"),   color: "var(--epic)" },
  unique:   { label: tr("유니크"), color: "var(--unique)" },
  legend:   { label: tr("전설"),   color: "var(--legend)" },
  mythic:   { label: tr("신화"),   color: "var(--mythic)" },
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
