// 🏅 숨은 업적: 누르는 방식·시간·운·도감으로 달성. 도감의 '업적' 탭, 달성 배너. 맨 마지막에 불러옴
// 저장은 도감과 따로 localStorage["dont-push-ach"] = { got: { id: 달성 시각 }, st: { 통계 } }
// 새 업적: ACHS에 추가하고 아래 achResult 등에서 achGet("id")로 달성. 영어는 en: 에 같이 적는다. id는 배포 뒤 바꾸지 말 것.

const ACH_KEY = "dont-push-ach";
let ach = { got: {}, st: {} };
try { const v = JSON.parse(localStorage.getItem(ACH_KEY)); if (v && v.got) ach = { got: v.got, st: v.st || {} }; } catch (e) {}
function achSave() { try { localStorage.setItem(ACH_KEY, JSON.stringify(ach)); } catch (e) {} }

const ACHS = [
  { id: "overload", emoji: "🔥", name: "손가락 과부하", hint: "손가락이 뜨거워질 때까지",
    detail: "10초 동안 30번. 버튼 제조사는 이 속도를 상정하지 않았다. 보증 기간이 방금 끝났다.",
    en: { name: "Finger Overload", hint: "Until your finger smokes", detail: "30 presses in 10 seconds. The manufacturer never imagined this speed. Your warranty just expired." } },
  { id: "restraint", emoji: "🧘", name: "진짜로 안 누름", hint: "누르지 말라고 했잖아",
    detail: "10분 동안 버튼을 누르지 않았다. 이 사이트 역사상 처음으로 말을 들은 사람. 근데 왜 10분 동안 이 화면을 보고 있었어?",
    en: { name: "Actually Didn't Push", hint: "We told you not to", detail: "You didn't press for 10 whole minutes. The first person in history to follow instructions. But why were you staring at this screen for 10 minutes?" } },
  { id: "missclick", emoji: "🎯", name: "엉뚱한 곳", hint: "버튼은 거기 없어",
    detail: "버튼이 아닌 곳을 50번 눌렀다. 화면 구석구석에 지문이 남았다. 버튼만 빼고.",
    en: { name: "Wrong Spot", hint: "The button isn't there", detail: "You tapped 50 places that weren't the button. Your fingerprints are everywhere now. Except on the button." } },
  { id: "dawn", emoji: "🌙", name: "새벽 3시의 손가락", hint: "모두가 잠든 시간",
    detail: "새벽 3시에 버튼을 눌렀다. 이 시간에 깨어 있는 건 당신과 편의점 알바와 이 버튼뿐이다.",
    en: { name: "3 AM Finger", hint: "When everyone's asleep", detail: "You pressed at 3 AM. The only ones awake right now: you, a night-shift clerk, and this button." } },
  { id: "slacker", emoji: "💼", name: "월급 루팡", hint: "평일, 그 시간에",
    detail: "평일 근무 시간에 100번 눌렀다. 회사는 모르고 있다. 이 업적도 회사 컴퓨터에 저장됐을 수 있다.",
    en: { name: "Paid to Push", hint: "Weekdays, during those hours", detail: "100 presses during weekday office hours. Your boss doesn't know. This achievement may also be saved on a company computer." } },
  { id: "xmas", emoji: "🎄", name: "크리스마스에도 이러고 있음", hint: "특별한 날, 특별하지 않게",
    detail: "크리스마스에 버튼을 눌렀다. 산타가 선물 목록에서 당신 이름 옆에 '버튼'이라고 적었다.",
    en: { name: "Pushing on Christmas", hint: "A special day, spent unspecially", detail: "You pressed on Christmas. Santa wrote 'button' next to your name on the list." } },
  { id: "newyear", emoji: "🎍", name: "새해 첫 누름", hint: "한 해의 시작을",
    detail: "새해 첫날 버튼을 눌렀다. 올해의 다짐 '버튼 안 누르기'는 이미 실패했다.",
    en: { name: "New Year's Push", hint: "To start the year…", detail: "You pressed on New Year's Day. Resolution 'stop pressing the button': already failed." } },
  { id: "luckyfirst", emoji: "🍀", name: "초심자의 행운", hint: "처음이 중요하다",
    detail: "첫 번째 누름에 레어 이상이 나왔다. 운을 여기다 다 썼다. 복권은 사지 마라.",
    en: { name: "Beginner's Luck", hint: "First impressions matter", detail: "Rare or better on your very first press. You spent all your luck here. Don't buy a lottery ticket." } },
  { id: "plain", emoji: "😐", name: "평범의 극치", hint: "아무 일도… 계속",
    detail: "일반 등급만 10번 연속. 통계적으로 드문 평범함이다. 평범함도 이 정도면 재능이다.",
    en: { name: "Peak Mediocrity", hint: "Nothing special… again and again", detail: "10 Commons in a row. A statistically rare level of ordinary. At this point, being plain is a talent." } },
  { id: "deja", emoji: "🔁", name: "데자뷔", hint: "어디서 본 것 같은데",
    detail: "같은 이벤트가 3번 연속 나왔다. 버튼이 아이디어가 떨어졌거나, 당신이 같은 하루를 반복하고 있다.",
    en: { name: "Déjà Vu", hint: "Haven't I seen this before?", detail: "The same event three times in a row. Either the button ran out of ideas, or you're stuck in a time loop." } },
  { id: "nearmiss", emoji: "😩", name: "아깝다 장인", hint: "거의 다 왔는데",
    detail: "'전설까지 아깝게 놓침'을 5번 봤다. 아까움도 쌓이면 실력이다. 아마도.",
    en: { name: "Almost Legendary", hint: "So close…", detail: "You saw 'so close to Legendary' five times. Near-misses add up to skill. Probably." } },
  { id: "hotstreak", emoji: "☄️", name: "불타는 손", hint: "좋은 게 연달아",
    detail: "레어 이상이 3번 연속 나왔다. 손가락에서 연기가 난다. 지금 멈추면 전설로 남는다. 안 멈추겠지만.",
    en: { name: "Hot Hand", hint: "Good things, back to back", detail: "Rare or better three times in a row. Your finger is smoking. Stop now and you're a legend. You won't, though." } },
  { id: "onegrade", emoji: "🏺", name: "한 우물", hint: "한 등급을 끝까지",
    detail: "한 등급의 이벤트를 전부 모았다. 한 우물만 팠더니 우물이 버튼으로 가득 찼다.",
    en: { name: "One Well Dug", hint: "Finish one grade completely", detail: "You collected every event in a grade. You dug one well, and it filled up with buttons." } },
  { id: "void", emoji: "🫥", name: "허무 수집가", hint: "없는 것을 모으는 법",
    detail: "'아무 일도 없음'을 10번 봤다. 아무것도 아닌 걸 10번 모으면 무엇이 되는가. 철학자들이 아직 답을 찾는 중이다.",
    en: { name: "Collector of Nothing", hint: "How to collect what isn't there", detail: "You saw 'Absolutely Nothing' 10 times. What do you get when you collect nothing ten times? Philosophers are still working on it." } },
  { id: "silent", emoji: "🔇", name: "조용한 중독", hint: "아무도 모르게",
    detail: "소리를 끄고 100번 눌렀다. 옆자리 사람은 모른다. 하지만 버튼은 다 기억한다.",
    en: { name: "Silent Addiction", hint: "Without anyone knowing", detail: "100 presses with the sound off. The person next to you has no idea. The button remembers everything." } },
  { id: "caught", emoji: "🫳", name: "도망자 체포", hint: "도망가는 건 잡아야지",
    detail: "도망치는 버튼을 잡았다. 버튼은 현재 묵비권을 행사 중이다.",
    en: { name: "Fugitive Caught", hint: "Runaways must be caught", detail: "You caught the runaway button. It is currently exercising its right to remain silent." } },
  { id: "show", emoji: "📸", name: "관종", hint: "자랑은 해야 맛",
    detail: "도감 자랑 카드를 만들었다. 이제 친구들도 당신이 버튼을 얼마나 눌렀는지 안다. 되돌릴 수 없다.",
    en: { name: "Show-off", hint: "Bragging is half the fun", detail: "You made a Dex brag card. Now your friends know how much you've pressed a button. There's no going back." } },
  { id: "dexaddict", emoji: "📖", name: "도감 덕후", hint: "자꾸 열어보게 돼",
    detail: "도감을 30번 열었다. 내용은 그대로인데 또 열었다. 그게 덕질이다.",
    en: { name: "Dex Nerd", hint: "Can't stop checking", detail: "You opened the Dex 30 times. Nothing changed. You opened it again anyway. That's fandom." } },
  { id: "regular", emoji: "📅", name: "개근상", hint: "매일매일",
    detail: "3일 연속 버튼을 누르러 왔다. 학교는 빠져도 여긴 안 빠진다.",
    en: { name: "Perfect Attendance", hint: "Every single day", detail: "You came back three days in a row to press a button. You'd skip school, but never this." } },
  { id: "chosen", emoji: "👑", name: "선택받은 자", hint: "아주 드문 빛",
    detail: "전설 이상을 직접 뽑았다. 버튼이 당신을 골랐다. 아니면 그냥 확률이 그랬다.",
    en: { name: "The Chosen One", hint: "A very rare light", detail: "You pulled Legendary or higher yourself. The button chose you. Or the odds just did." } },
];
const achTx = (a, k) => (LANG === "en" && a.en ? a.en[k] : a[k]);
const achCount = () => ACHS.filter((a) => ach.got[a.id]).length;

// 달성: 저장하고 배너 줄에 세움 (운영자 모드는 기록 안 함)
const achQueue = [];
function achGet(id) {
  if (ADMIN || ach.got[id] || !ACHS.some((a) => a.id === id)) return;
  ach.got[id] = Date.now(); achSave();
  achQueue.push(id); achRender();
}
const achAdd = (k, n = 1) => (ach.st[k] = (ach.st[k] || 0) + n);

/* ---- 버튼 결과마다 (main.js의 playEvent에서 부름) ---- */
function achResult(ev, miss) {
  if (ADMIN) return;
  const now = new Date(), h = now.getHours(), wd = now.getDay(), m = now.getMonth(), d = now.getDate();
  const st = ach.st, g = ev.grade, hot = HOT_GRADES.includes(g);
  achIdle = 0;
  if (h === 3) achGet("dawn");
  if (wd >= 1 && wd <= 5 && h >= 9 && h < 18 && achAdd("work") >= 100) achGet("slacker");
  if (m === 11 && (d === 24 || d === 25)) achGet("xmas");
  if (m === 0 && d === 1) achGet("newyear");
  if (save.count === 1 && hot) achGet("luckyfirst");
  st.cs = g === "common" ? (st.cs || 0) + 1 : 0; if (st.cs >= 10) achGet("plain");
  st.hs = hot ? (st.hs || 0) + 1 : 0; if (st.hs >= 3) achGet("hotstreak");
  st.same = st.last === ev.id ? (st.same || 1) + 1 : 1; st.last = ev.id; if (st.same >= 3) achGet("deja");
  if (miss && achAdd("miss") >= 5) achGet("nearmiss");
  if (ev.id === "nothing" && achAdd("void") >= 10) achGet("void");
  if (muted && achAdd("mute") >= 100) achGet("silent");
  if (TOP_GRADES.includes(g)) achGet("chosen");
  if (Object.keys(GRADES).some((gr) => EVENTS.filter((e) => e.grade === gr).every((e) => save.found[e.id]))) achGet("onegrade");
  // 연속 출석: 오늘 처음 누를 때 어제도 눌렀으면 +1
  const key = (x) => `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`;
  const today = key(now);
  if (st.day !== today) {
    const y = new Date(now); y.setDate(d - 1);
    st.streak = st.day === key(y) ? (st.streak || 1) + 1 : 1; st.day = today;
  }
  if (st.streak >= 3) achGet("regular");
  achSave();
}

/* ---- 버튼 밖에서 생기는 업적 ---- */
// 연타: 10초 안에 30번 (잠겨 있을 때 누른 것도 침)
let achTaps = [];
btn.addEventListener("click", () => {
  const t = Date.now();
  achTaps = achTaps.filter((x) => t - x < 10000); achTaps.push(t);
  if (achTaps.length >= 30) achGet("overload");
});
// 도망가는 버튼 잡기: 도망 중에 눌림이 통과하면 (main.js의 버튼 처리보다 먼저 확인)
document.addEventListener("click", (e) => {
  if (!dodged && e.target.closest && e.target.closest("#btn") && btn.classList.contains("runaway") && Date.now() < runawayUntil) achGet("caught");
}, true);
// 빈 화면 누르기: 버튼·창·링크가 아닌 곳
document.addEventListener("pointerdown", (e) => {
  if (ADMIN || document.querySelector(".overlay.open")) return;
  if (e.target.closest && e.target.closest("button, a, input, .overlay, .popbox, .ach-toast")) return;
  if (achAdd("blank") >= 50) achGet("missclick");
  if (ach.st.blank <= 50) achSave();
});
// 안 누르고 버티기: 화면을 보는 동안 10분
let achIdle = 0;
setInterval(() => {
  if (document.hidden || ach.got.restraint) return;
  if ((achIdle += 1) >= 600) achGet("restraint");
}, 1000);
$("#dexBtn").addEventListener("click", () => { if (!ADMIN && achAdd("dex") >= 30) achGet("dexaddict"); achSave(); });
$("#bragShare").addEventListener("click", () => achGet("show"));
// 기록 초기화하면 업적도 같이 지움
$("#resetBtn").addEventListener("click", () => { if (save.count === 0) { ach = { got: {}, st: {} }; achSave(); achRender(); } });

/* ---- 달성 배너: 연출이 끝나고 버튼이 쉬고 있을 때 하나씩 ---- */
let achShowing = false;
function achFlush() {
  if (achShowing || !achQueue.length || busy || $("#legend").classList.contains("open")) return;
  const id = achQueue.shift(), a = ACHS.find((x) => x.id === id);
  if (!a) return;
  achShowing = true;
  const el = document.createElement("div");
  el.className = "ach-toast";
  el.innerHTML = `<span class="em">${a.emoji}</span><span><small>${tr("🏅 업적 달성")}</small><b>${achTx(a, "name")}</b></span>`;
  el.onclick = () => { el.remove(); achOpen(); };
  document.body.appendChild(el);
  tone(1046, .1, { type: "square", vol: .07 }); tone(1568, .35, { type: "triangle", vol: .09, at: .09 });
  buzz([20, 40, 20]);
  later(() => el.classList.add("out"), 2600);
  later(() => { el.remove(); achShowing = false; }, 3000);
}
setInterval(achFlush, 500);

/* ---- 도감의 업적 탭 ---- */
const achDay = (t) => new Date(t).toLocaleDateString(LANG === "en" ? "en-US" : "ko-KR", { year: "numeric", month: "short", day: "numeric" });
function achRender() {
  const n = achCount();
  $("#achCount").textContent = `${n}/${ACHS.length}`;
  $("#achProgress").textContent = trf("달성 {a} / 전체 {b}", { a: n, b: ACHS.length });
  $("#achPct").textContent = Math.round(n / ACHS.length * 100) + "%";
  $("#achBar").style.width = (n / ACHS.length * 100) + "%";
  $("#achList").innerHTML = [...ACHS].sort((x, y) => (ach.got[y.id] ? 1 : 0) - (ach.got[x.id] ? 1 : 0)).map((a) => {
    const ok = ADMIN || ach.got[a.id];
    return `<div class="ach-item ${ok ? "" : "locked"}">
      <div class="em">${ok ? a.emoji : "🔒"}</div>
      <div class="tx"><b>${ok ? achTx(a, "name") : "???"}</b>
        <p>${ok ? achTx(a, "detail") : trf("힌트: {h}", { h: achTx(a, "hint") })}</p>
        ${ach.got[a.id] ? `<small>${trf("{d} 달성", { d: achDay(ach.got[a.id]) })}</small>` : ""}</div>
    </div>`;
  }).join("");
}
function achTab(which) {
  $("#tabEv").classList.toggle("on", which === "ev");
  $("#tabAch").classList.toggle("on", which === "ach");
  $("#dexEvPane").hidden = which !== "ev";
  $("#achPane").hidden = which !== "ach";
}
function achOpen() { achTab("ach"); $("#dex").classList.add("open"); }
$("#tabEv").onclick = () => achTab("ev");
$("#tabAch").onclick = () => achTab("ach");
achRender();
