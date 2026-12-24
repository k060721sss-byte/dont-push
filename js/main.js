// 저장, 뽑기, 버튼 누르기 흐름, 마일스톤, 도감. 맨 마지막에 불러옴

/* =========================================================
   💾 저장 (새로고침해도 유지)
   ========================================================= */
const SAVE_KEY = "mystery-button-v1";
let save = { count: 0, found: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }


/* =========================================================
   🎲 뽑기 로직
   ========================================================= */
function rollGrade() {
  const total = Object.values(CHANCE).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const [g, w] of Object.entries(CHANCE)) { if ((r -= w) < 0) return g; }
  return "common";
}

// 레어 이상은 LED 룰렛이 돈 뒤에 결과 공개 (밀리초)
const SUSPENSE = { rare: 500, epic: 800, unique: 1100, legend: 1300, mythic: 1300 };
const HOT_GRADES = ["rare", "epic", "unique", "legend", "mythic"];

// 🎉 이 횟수를 돌파하면 축하 폭죽 + 버튼 한마디
const MILESTONES = {
  10: "벌써 10번… 말 안 듣는구나",
  30: "30번. 슬슬 중독이지?",
  50: "50번째. 이제 좀 무섭다",
  100: "100번!! 손가락 괜찮아?",
  200: "200번. 우리 이제 친구야",
  300: "300번… 할 일 없지?",
  500: "500번. 존경합니다",
  777: "777! 오늘 운 좋은 날",
  1000: "1,000번. 당신은 진짜다",
  2000: "2,000번. 버튼도 지쳤어",
  5000: "5,000번. 전설의 손가락",
  10000: "10,000번. 이 버튼은 이제 당신 거야",
};

// 결과는 패널 안에 한 줄로, 기계가 담담하게 기록하듯 출력
let readTimer;
function showResult(ev, isNew, nearMiss) {
  const r = $("#readout"), g = GRADES[ev.grade], hot = HOT_GRADES.includes(ev.grade);
  r.style.setProperty("--c", g.color);
  const text = `${ev.emoji} ${ev.name}`;
  const head = hot ? `<b>[${g.label}]</b> ` : "";
  const tail = (isNew ? ` <span class="new">· ${tr("처음 봄")}</span>` : "") +
               (nearMiss ? `<span class="miss">(${tr("전설까지 아깝게 놓침")})</span>` : "");
  clearInterval(readTimer);
  let i = 0;
  readTimer = setInterval(() => {   // 한 글자씩 타닥타닥
    r.innerHTML = head + [...text].slice(0, ++i).join("");
    if (i >= [...text].length) { clearInterval(readTimer); r.innerHTML += tail; }
  }, 28);
}
function clearResult() { clearInterval(readTimer); $("#readout").innerHTML = ""; }

// 누를 때마다: 딸깍 소리 + 진동 + 찌그러짐 + 작은 파편
function pressFeel() {
  sfx.press(); buzz(12);
  btn.animate([{ scale: "1" }, { scale: "1.12 .82" }, { scale: ".94 1.08" }, { scale: "1" }], { duration: 340, easing: "ease-out" });
  const r = btn.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * .4, ["#1a1a1a", "#e03a1e", "#f6c22b", "#ffffff"], 10, [2, 5], 4, [20, 40]);
}

// 결과 공개 순간: 등급 색으로 LED·버튼이 빛나고 등급별 효과음
function revealFx(grade) {
  const c = GRADES[grade].color;
  sfx.grade(grade);
  if (!HOT_GRADES.includes(grade)) return; // 일반·고급은 LED 없음
  ledsAll(c, 1500);
  btn.style.setProperty("--gc", c); btn.classList.add("glow");
  later(() => btn.classList.remove("glow"), 1300);
  buzz({ rare: [30, 40, 30], epic: [30, 40, 30, 40, 60], unique: [40, 40, 40, 40, 120], legend: [80, 60, 80, 60, 300], mythic: [100, 50, 100, 50, 500] }[grade]);
}

let pendingMilestone = 0;
function celebrate(n) {
  stamp(trf("{n}번 돌파!", { n: n.toLocaleString() }), "var(--red)", true);
  const big = n >= 1000 ? 10 : n >= 100 ? 6 : 3;
  fireworks(big, ["#e03a1e", "#f6c22b", "#1a1a1a", "#ffffff", "#1f5fd6"]);
  sfx.milestone(); buzz([30, 40, 30, 40, 100]);
  later(() => setHint(MILESTONES[n]), 400);
}
function checkMilestone(grade) {
  const n = save.count;
  if (!MILESTONES[n]) return;
  if (TOP_GRADES.includes(grade)) { pendingMilestone = n; return; } // 인증서 닫은 뒤에
  later(() => celebrate(n), ["epic", "unique"].includes(grade) ? 1600 : 250);
}

// 휴대폰: 도망 중에 손가락이 닿으면 대부분 도망 (가끔은 잡힘). 도망간 터치는 눌림으로 치지 않음
let dodged = false;
btn.addEventListener("pointerdown", (e) => {
  dodged = false;
  if (Date.now() < runawayUntil && e.pointerType !== "mouse" && Math.random() < 0.8) { dodged = true; dodge(); e.preventDefault(); }
});
btn.addEventListener("click", (e) => { if (dodged) { dodged = false; e.stopImmediatePropagation(); } }, true);

let revealNow = () => {};   // 지금 실행 중인 이벤트의 이름을 공개 (한 번만)
let busy = false; // 룰렛 도는 동안은 추가 입력 무시
btn.addEventListener("click", () => {
  if (busy) return;
  save.count++;
  persist();
  btn.style.transform = "";   // 이전 크기 변화는 원래대로
  setHint("");
  clearResult();
  pressFeel();
  renderCounter();

  if (dateInvite) { dateInviteUsed(); playEvent(EVENTS.find((e) => e.id === "date"), true, true); return; }   // 초대 링크: 바로 데이트 (js/date.js)
  const grade = rollGrade();
  const ev = pick(EVENTS.filter((e) => e.grade === grade));
  playEvent(ev, true);
});

// 이벤트 하나를 룰렛·등장 연출부터 결과 공개까지 실행. record = 도감·마일스톤에 기록할지 (운영자 실행은 false). quick = 룰렛 없이 바로
function playEvent(ev, record, quick) {
  const grade = ev.grade;
  lowStop();                // 아직 돌고 있는 고급·레어 연출은 바로 치움 (js/low-kit.js)
  if (ev.prep) ev.prep();   // 이벤트가 미리 준비할 게 있으면 (예: 효과음 불러오기) 룰렛 시작과 함께
  // disguise: 룰렛을 다른 등급처럼 돌려서 속이는 이벤트 (진짜 결과는 run 안에서 공개)
  const shown = ev.disguise ? ev.disguise.grade : grade;

  const reveal = () => {
    const isNew = !save.found[ev.id];
    if (record) { save.found[ev.id] = true; persist(); }
    const miss = record && !ev.disguise && !TOP_GRADES.includes(grade) && Math.random() < NEAR_MISS_CHANCE;
    const ach = () => { if (record && typeof achResult === "function") achResult(ev, miss); };
    if (ev.id === "date") datePhotoThen = ach; else ach();   // 숨은 업적 (js/achievements.js). 데이트는 네컷 사진을 닫은 뒤에
    // 위장 이벤트는 룰렛만 그 등급처럼 돌고, 결과 공개는 run이 직접 함
    let told = false;
    const announce = () => {
      if (told) return; told = true;
      if (!ev.disguise) {
        revealFx(grade);
        showResult(ev, isNew && record, miss);
      }
      renderDex();
    };
    // 레어·에픽·유니크·신화(와 skipIntro)는 연출이 끝난 뒤에 공개 — 시작하자마자 이름이 떠서 김새지 않게.
    // 하이라이트에서 먼저 공개하고 싶으면 이벤트 안에서 revealNow()를 부름
    const late = ["rare", "epic", "unique", "mythic"].includes(grade) || ev.skipIntro;
    revealNow = late ? announce : () => {};
    const running = ev.run({ isNew });
    if (!(late && running && running.then)) announce();
    const after = () => { busy = false; if (record) checkMilestone(grade); };
    // run이 Promise를 돌려주면 끝날 때까지 버튼 잠금
    if (running && running.then) running.then(() => { if (late) announce(); }, () => {}).finally(after);
    else after();
  };

  const wait = (ev.disguise && ev.disguise.wait) || SUSPENSE[shown];
  busy = true;
  if (quick) return reveal();
  if (!wait) { if (grade === "uncommon") lowPulse(grade); return reveal(); }
  setHint("두구두구…");
  ledSpin(wait)
    .then(() => grade === "mythic" ? mythicIntro() : shown === "rare" ? lowPulse("rare") : ev.disguise ? null : ["epic", "unique"].includes(grade) ? gradeIntro(grade) : null)
    .then(() => { setHint(""); reveal(); });
}

/* =========================================================
   📖 도감 / 화면 갱신
   ========================================================= */
let prevDigits = "";
function renderCounter() {
  const digits = String(save.count).padStart(5, "0");
  $("#digits").innerHTML = [...digits].map((d, i) =>
    `<span class="${prevDigits && prevDigits[i] !== d ? "flip" : ""}">${d}</span>`).join("");
  prevDigits = digits;
}
function render() { renderCounter(); renderDex(); }
function renderDex() {
  const found = EVENTS.filter((e) => save.found[e.id]).length;
  $("#dexBtn").textContent = trf("도감 {a}/{b}", { a: found, b: EVENTS.length });
  $("#dexProgress").textContent = trf("발견 {a} / 전체 {b}", { a: found, b: EVENTS.length });
  $("#dexPct").textContent = Math.round(found / EVENTS.length * 100) + "%";
  $("#dexBar").style.width = (found / EVENTS.length * 100) + "%";

  let no = 0;
  $("#dexList").innerHTML = Object.entries(GRADES).map(([g, info]) => {
    const list = EVENTS.filter((e) => e.grade === g);
    const items = list.map((e) => {
      no++;
      const ok = ADMIN || save.found[e.id];
      return `<div class="dex-item ${ok ? "" : "locked"}" data-id="${e.id}" data-no="${no}" role="button" tabindex="0">
        <div class="no">No.${String(no).padStart(2, "0")}</div>
        <div class="em">${ok ? e.emoji : "?"}</div>
        <div class="nm">${ok ? e.name : "???"}</div>
        <div class="ds">${ok ? e.desc : tr("미발견")}</div>
      </div>`;
    }).join("");
    const got = list.filter((e) => save.found[e.id]).length;
    return `<div class="dex-group" style="--c:${info.color}">
      <h3>${info.label} <small>${got}/${list.length} · ${trf("확률 {p}%", { p: CHANCE[g] })}</small></h3>
      <div class="dex-grid">${items}</div></div>`;
  }).join("");
}

function openCard(id, no) {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) return;
  const ok = ADMIN || save.found[e.id];
  const info = GRADES[e.grade];
  const each = CHANCE[e.grade] / EVENTS.filter((x) => x.grade === e.grade).length;
  const pct = (v) => (v >= 1 ? +v.toFixed(2) : +v.toPrecision(2)) + "%";
  const one = Math.round(100 / each).toLocaleString();
  $("#cardNo").textContent = `No.${String(no).padStart(2, "0")}`;
  $("#cardBody").innerHTML = `
    <div class="card-top ${ok ? "" : "locked"}" style="--c:${info.color}">
      <div class="em">${ok ? e.emoji : "?"}</div>
      <h2>${ok ? e.name : "???"}</h2>
      <span class="grade-chip">${info.label}</span>
      <div class="ds">${ok ? e.desc : tr("아직 발견하지 못한 이벤트")}</div>
    </div>
    <div class="sheet-body">
      <div class="card-detail">
        <p>${ok ? (e.detail || e.desc) : tr("버튼을 계속 누르다 보면 언젠가 만날 수 있다.")}</p>
      </div>
      <div class="card-meta">
        ${trf("확률 {a} (약 {b}번에 1번) · {g} 등급 {c}%", { a: pct(each), b: one, g: info.label, c: CHANCE[e.grade] })}
      </div>
    </div>`;
  $("#card").classList.add("open");
}
// 운영자 모드: 카드를 누르면 상세 대신 그 이벤트를 바로 실행
function adminRun(id) {
  const e = EVENTS.find((x) => x.id === id);
  if (!e || busy) return;
  ac(); sfx.press();   // 폰(특히 iOS)은 터치하는 순간에 소리를 깨워야 연출 소리가 남
  $("#dex").classList.remove("open");
  btn.style.transform = ""; setHint(""); clearResult();
  later(() => playEvent(e, false), 250);
}
$("#dexList").addEventListener("click", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (!item) return;
  if (ADMIN) adminRun(item.dataset.id);
  else openCard(item.dataset.id, +item.dataset.no);
});
$("#dexList").addEventListener("keydown", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (item && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ADMIN ? adminRun(item.dataset.id) : openCard(item.dataset.id, +item.dataset.no); }
});
$("#cardClose").onclick = () => $("#card").classList.remove("open");
$("#card").addEventListener("click", (ev) => { if (ev.target.id === "card") $("#card").classList.remove("open"); });
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $("#card").classList.remove("open"); });

$("#dexBtn").onclick = () => $("#dex").classList.add("open");
$("#dexClose").onclick = () => $("#dex").classList.remove("open");
$("#resetBtn").onclick = () => {
  if (confirm(tr("누른 횟수와 도감을 전부 지울까요?"))) { save = { count: 0, found: {} }; persist(); render(); }
};

if (ADMIN) { setHint("[운영자 모드] 도감에서 이벤트를 누르면 바로 실행"); }
render();
applyStaticLang();   // index.html의 고정 글자를 현재 언어로
