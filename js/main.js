/* =========================================================
   💾 저장 (새로고침해도 유지)
   ========================================================= */
const SAVE_KEY = "mystery-button-v1";
let save = { count: 0, found: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* =========================================================
   🔊 효과음 (파일 없이 브라우저가 직접 합성)
   ========================================================= */
const SOUND_KEY = "mystery-button-sound";
let muted = false;
try { muted = localStorage.getItem(SOUND_KEY) === "off"; } catch (e) {}
let actx, master;
function ac() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    actx = new C(); master = actx.createGain(); master.gain.value = .6; master.connect(actx.destination);
  }
  if (actx.state === "suspended") actx.resume();
  return actx;
}
// 음 하나: freq(Hz), dur(초). slide = 끝 주파수 배율, hold = 끝까지 크게 유지
function tone(freq, dur, { type = "square", vol = .1, at = 0, slide = 0, hold = false } = {}) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .008);
  if (hold) g.gain.setValueAtTime(vol, t + Math.max(.01, dur - .08));
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, { vol = .2, at = 0, hp = 1000 } = {}) {
  if (muted) return; const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
  s.buffer = buf; f.type = "highpass"; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t);
}
const arp = (notes, step, o = {}) => notes.forEach((n, i) => tone(n, step * 1.6, { ...o, at: (o.at || 0) + i * step }));
const chord = (notes, dur, o = {}) => notes.forEach((n) => tone(n, dur, o));

const sfx = {
  press() { noise(.035, { vol: .35, hp: 2500 }); tone(150, .09, { type: "triangle", vol: .5, slide: .45 }); },
  tick(p) { tone(900 + p * 900, .03, { vol: .05 }); },
  grade(g) {
    const sq = { type: "square", vol: .08 };
    if (g === "common")   tone(520, .06, { type: "triangle", vol: .12, at: .04 });
    if (g === "uncommon") arp([660, 880], .06, sq);
    if (g === "rare")     arp([523, 659, 784], .07, sq);
    if (g === "epic")   { arp([523, 659, 784, 1047], .07, sq); tone(2093, .6, { type: "sine", vol: .06, at: .28 }); }
    if (g === "unique") { arp([392, 494, 587, 784, 988], .06, sq); chord([392, 494, 587], .8, { type: "triangle", vol: .08, at: .3 }); }
    if (g === "legend") { arp([392, 523, 659, 784], .1, { type: "square", vol: .1 }); chord([523, 659, 784, 1047], 1.6, { type: "triangle", vol: .09, at: .4, hold: true }); tone(1568, 1.4, { type: "sine", vol: .05, at: .4 }); }
    if (g === "mythic") { tone(55, 1.6, { type: "sawtooth", vol: .14, slide: 2 }); arp([1047, 988, 1319, 1568, 2093], .09, { type: "square", vol: .07, at: .2 }); chord([466, 587, 698, 932], 1.8, { type: "triangle", vol: .08, at: .7, hold: true }); }
  },
  milestone() { arp([784, 988, 1175, 1568], .08, { type: "square", vol: .1 }); tone(1568, .5, { type: "triangle", vol: .1, at: .32 }); },
  legendIntro(sec) { tone(110, sec, { type: "sawtooth", vol: .1, slide: 8, hold: true }); tone(165, sec, { type: "triangle", vol: .08, slide: 8, hold: true }); },
  mythicIntro() { tone(880, .9, { type: "sawtooth", vol: .09, slide: .06 }); noise(.9, { vol: .12, hp: 300 }); },
  crtOff() { tone(5000, .5, { type: "sine", vol: .05, slide: .15 }); noise(.08, { vol: .3, hp: 800 }); },
};
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

const soundBtn = $("#soundBtn");
function renderSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; }
soundBtn.onclick = () => { muted = !muted; try { localStorage.setItem(SOUND_KEY, muted ? "off" : "on"); } catch (e) {} renderSound(); if (!muted) sfx.press(); };
renderSound();

/* =========================================================
   💡 버튼 둘레 LED
   ========================================================= */
const LED_N = 16;
const leds = Array.from({ length: LED_N }, (_, i) => {
  const l = document.createElement("i");
  l.className = "led"; l.style.setProperty("--a", (i * 360 / LED_N) + "deg");
  $("#leds").appendChild(l); return l;
});
let ledTimer;
function ledsOff() { clearTimeout(ledTimer); leds.forEach((l) => l.classList.remove("on")); }
// LED 링은 평소엔 숨어 있다가 레어 이상일 때만 나타남
function ledsShow(on) { $("#leds").classList.toggle("show", on); }
function ledsAll(color, ms) {
  ledsOff(); ledsShow(true);
  leds.forEach((l) => { l.style.setProperty("--lc", color); l.classList.add("on"); });
  if (ms) ledTimer = later(() => { ledsOff(); ledsShow(false); }, ms);
}
// 룰렛처럼 빙글 돌다가 점점 느려짐
function ledSpin(ms) {
  ledsShow(true);
  return new Promise((res) => {
    const start = performance.now(); let i = 0;
    (function step() {
      const p = (performance.now() - start) / ms;
      if (p >= 1) { ledsOff(); return res(); }
      ledsOff();
      for (let k = 0; k < 3; k++) { const l = leds[(i - k + LED_N) % LED_N]; l.style.setProperty("--lc", "#fff6c8"); l.classList.add("on"); }
      sfx.tick(p); i++;
      setTimeout(step, 28 + p * p * 150);
    })();
  });
}

/* =========================================================
   👑 전설 · 신화 전용 등장 연출
   ========================================================= */
function flash() { const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f); later(() => f.remove(), 900); }

// 전설: 화면이 어두워지고 금빛 광선 + 버튼이 떨며 충전 → 하얀 섬광
function legendIntro() {
  return new Promise((res) => {
    const r = btn.getBoundingClientRect(), rays = $("#backdrop .rays");
    rays.style.left = (r.left + r.width / 2) + "px"; rays.style.top = (r.top + r.height / 2) + "px";
    $("#backdrop").classList.add("on");
    ledsAll("var(--legend)");
    btn.style.setProperty("--gc", "#f6c22b"); btn.classList.add("glow", "charging");
    setHint("…뭔가 온다");
    sfx.legendIntro(1.8); buzz([40, 80, 40, 80, 40, 80, 300]);
    later(shake, 900); later(shake, 1400);
    later(() => {
      btn.classList.remove("charging", "glow");
      $("#backdrop").classList.remove("on");
      flash(); res();
    }, 1900);
  });
}

// 신화: LED 오작동 → 화면이 브라운관처럼 꺼짐 → 정적 → 고장난 채로 켜짐
function mythicIntro() {
  return new Promise((res) => {
    const pal = ["#c2185b", "#00e5ff", "#76ff03", "#ffffff", "#ff1744"];
    btn.innerHTML = "?<br>?"; setHint("ERR…");
    sfx.mythicIntro(); buzz([20, 30, 20, 30, 20, 30, 20, 30, 400]);
    const t = setInterval(() => {
      ledsOff();
      for (let k = 0; k < 5; k++) { const l = pick(leds); l.style.setProperty("--lc", pick(pal)); l.classList.add("on"); }
      if (Math.random() < .3) shake();
    }, 55);
    later(() => { clearInterval(t); ledsOff(); $("#crt").classList.add("on"); sfx.crtOff(); }, 1000);
    later(() => { $("#crt").classList.remove("on"); btn.innerHTML = "누르지<br>마시오"; res(); }, 2500);
  });
}

/* ---- 폭죽: canvas-confetti 라이브러리 사용 (없으면 직접 그림) ---- */
function fireworks(times, colors, at) {
  for (let i = 0; i < times; i++) {
    setTimeout(() => {
      const x = at ? at.x : rand(.15, .85), y = at ? at.y : rand(.15, .5);
      if (window.confetti) confetti({ particleCount: at && at.small ? 30 : 80, spread: 360, startVelocity: at && at.small ? 18 : 32, ticks: 90, origin: { x, y }, colors, shapes: ["square"], scalar: 1.1 });
      else burst(x * innerWidth, y * innerHeight, colors);
    }, i * 260);
  }
}
const cv = $("#fx"), ctx = cv.getContext("2d");
let parts = [];
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
resize(); addEventListener("resize", resize);
let ticking = false;
function burst(x, y, colors, n = 70, speed = [2, 8], size = 5, life = [50, 90]) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(speed[0], speed[1]);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: rand(life[0], life[1]), c: pick(colors), s: size });
  }
  if (!ticking) { ticking = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life-- > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.98;
    ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
  }
  if (parts.length) requestAnimationFrame(tick);
  else { ctx.clearRect(0, 0, innerWidth, innerHeight); ticking = false; }
}

function legendary() {
  const gold = ["#d49a00", "#f6c22b", "#1a1a1a", "#e03a1e", "#ffffff"];
  document.body.classList.add("festival");
  stamp("전설", "var(--legend)");
  fireworks(12, gold);
  if (window.confetti) {
    const end = Date.now() + 2500;
    (function side() {
      confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: .8 }, colors: gold });
      confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: .8 }, colors: gold });
      if (Date.now() < end) requestAnimationFrame(side);
    })();
  }
  emojiRain("👑", 15);
  setTimeout(() => showCert({
    grade: "legend", title: "당신은<br>1,000명 중 1명", seal: "전설<br>인증",
  }), 1400);
}

function mythic() {
  // 1) 화면이 고장난 척 → 2) 암전 → 3) 인증서
  document.body.classList.add("glitch");
  setHint("ERR0R: 버튼이 현실을 벗어났습니다");
  setTimeout(() => {
    document.body.classList.remove("glitch");
    document.body.classList.add("void");
    stamp("신화", "var(--mythic)");
    fireworks(16, ["#c2185b", "#ff5fa2", "#ffffff", "#1a1a1a", "#f6c22b"]);
    emojiRain("🌀", 20); emojiRain("💎", 15);
  }, 1500);
  setTimeout(() => showCert({
    grade: "mythic", title: "당신은<br>10,000명 중 1명", seal: "신화<br>인증",
  }), 2900);
}

// 전설·신화 공용 인증서 카드
function showCert({ grade, title, seal }) {
  const sheet = $("#legend .sheet");
  sheet.style.setProperty("--c", GRADES[grade].color);
  $("#certKicker").textContent = `CERTIFICATE · ${GRADES[grade].label} 등급`;
  $("#certTitle").innerHTML = title;
  $("#certSeal").innerHTML = seal;
  $("#legendStat").innerHTML =
    `<b>${save.count.toLocaleString()}</b>번째 누름에서<br>확률 ${CHANCE[grade]}%를 뚫었습니다.<br>스크린샷으로 남겨두세요.`;
  $("#legend").classList.add("open");
}
$("#legendClose").onclick = () => {
  $("#legend").classList.remove("open");
  document.body.classList.remove("festival", "void");
  if (pendingMilestone) { const n = pendingMilestone; pendingMilestone = 0; later(() => celebrate(n), 300); }
};

/* =========================================================
   🎲 뽑기 로직
   ========================================================= */
function rollGrade() {
  if (TEST_GRADE && GRADES[TEST_GRADE]) return TEST_GRADE;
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
  const tail = (isNew ? ` <span class="new">· 처음 봄</span>` : "") +
               (nearMiss ? `<span class="miss">(전설까지 아깝게 놓침)</span>` : "");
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
  stamp(`${n.toLocaleString()}번 돌파!`, "var(--red)", true);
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

btn.addEventListener("pointerdown", (e) => {
  if (Date.now() < runawayUntil && e.pointerType !== "mouse" && Math.random() < 0.5) { dodge(); e.preventDefault(); }
});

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

  const grade = rollGrade();
  const ev = pick(EVENTS.filter((e) => e.grade === grade));

  const reveal = () => {
    const isNew = !save.found[ev.id];
    save.found[ev.id] = true;
    persist();
    ev.run();
    revealFx(grade);
    const nearMiss = !TOP_GRADES.includes(grade) && Math.random() < NEAR_MISS_CHANCE;
    showResult(ev, isNew, nearMiss);
    renderDex();
    busy = false;
    checkMilestone(grade);
  };

  const wait = SUSPENSE[grade];
  if (!wait) return reveal();
  busy = true;
  setHint("두구두구…");
  ledSpin(wait)
    .then(() => grade === "legend" ? legendIntro() : grade === "mythic" ? mythicIntro() : null)
    .then(() => { setHint(""); reveal(); });
});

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
  $("#dexBtn").textContent = `도감 ${found}/${EVENTS.length}`;
  $("#dexProgress").textContent = `발견 ${found} / 전체 ${EVENTS.length}`;
  $("#dexPct").textContent = Math.round(found / EVENTS.length * 100) + "%";
  $("#dexBar").style.width = (found / EVENTS.length * 100) + "%";

  let no = 0;
  $("#dexList").innerHTML = Object.entries(GRADES).map(([g, info]) => {
    const list = EVENTS.filter((e) => e.grade === g);
    const items = list.map((e) => {
      no++;
      const ok = save.found[e.id];
      return `<div class="dex-item ${ok ? "" : "locked"}" data-id="${e.id}" data-no="${no}" role="button" tabindex="0">
        <div class="no">No.${String(no).padStart(2, "0")}</div>
        <div class="em">${ok ? e.emoji : "?"}</div>
        <div class="nm">${ok ? e.name : "???"}</div>
        <div class="ds">${ok ? e.desc : "미발견"}</div>
      </div>`;
    }).join("");
    const got = list.filter((e) => save.found[e.id]).length;
    return `<div class="dex-group" style="--c:${info.color}">
      <h3>${info.label} <small>${got}/${list.length} · 확률 ${CHANCE[g]}%</small></h3>
      <div class="dex-grid">${items}</div></div>`;
  }).join("");
}

function openCard(id, no) {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) return;
  const ok = save.found[e.id];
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
      <div class="ds">${ok ? e.desc : "아직 발견하지 못한 이벤트"}</div>
    </div>
    <div class="sheet-body">
      <div class="card-detail">
        <p>${ok ? (e.detail || e.desc) : "버튼을 계속 누르다 보면 언젠가 만날 수 있다."}</p>
      </div>
      <div class="card-meta">
        확률 ${pct(each)} (약 ${one}번에 1번) · ${info.label} 등급 ${CHANCE[e.grade]}%
      </div>
    </div>`;
  $("#card").classList.add("open");
}
$("#dexList").addEventListener("click", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (item) openCard(item.dataset.id, +item.dataset.no);
});
$("#dexList").addEventListener("keydown", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (item && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openCard(item.dataset.id, +item.dataset.no); }
});
$("#cardClose").onclick = () => $("#card").classList.remove("open");
$("#card").addEventListener("click", (ev) => { if (ev.target.id === "card") $("#card").classList.remove("open"); });
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $("#card").classList.remove("open"); });

$("#dexBtn").onclick = () => $("#dex").classList.add("open");
$("#dexClose").onclick = () => $("#dex").classList.remove("open");
$("#resetBtn").onclick = () => {
  if (confirm("누른 횟수와 도감을 전부 지울까요?")) { save = { count: 0, found: {} }; persist(); render(); }
};

if (TEST_GRADE) setHint(`[테스트 모드: ${TEST_GRADE}]`);
render();
