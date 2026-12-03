/* =========================================================
   🛠 효과 도구 (이벤트 만들 때 가져다 쓰는 함수들)
   ========================================================= */
const $ = (s) => document.querySelector(s);
const btn = $("#btn");
const panel = $(".panel");
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const later = (fn, ms) => setTimeout(fn, ms);

function shake() {
  document.body.classList.remove("shake"); void document.body.offsetWidth;
  document.body.classList.add("shake");
}
function setScale(s) { btn.style.transform = `scale(${s})`; }
function setHint(text) { $("#hint").textContent = text; }

function emojiRain(emoji, n) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "rain"; el.textContent = emoji;
    el.style.left = rand(0, 100) + "vw";
    el.style.fontSize = rand(22, 46) + "px";
    el.style.animationDuration = rand(1.8, 3.5) + "s";
    el.style.animationDelay = rand(0, 1) + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }
}

// 도장 쾅! 찍히는 큰 글씨
function stamp(text, color, wide) {
  const el = document.createElement("div");
  el.className = "stamp" + (wide ? " wide" : ""); el.textContent = text;
  el.style.setProperty("--c", color);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1700);
}

function speak(text) {
  btn.querySelector(".bubble")?.remove();
  const b = document.createElement("div");
  b.className = "bubble"; b.textContent = text;
  btn.appendChild(b);
  setTimeout(() => b.remove(), 3000);
}

let runawayUntil = 0;
function runaway(ms) {
  runawayUntil = Date.now() + ms;
  const r = btn.getBoundingClientRect();
  btn.classList.add("runaway");
  btn.style.left = r.left + "px"; btn.style.top = r.top + "px";
  setTimeout(() => {
    btn.classList.remove("runaway"); btn.style.left = btn.style.top = "";
    setHint("휴… 잡혔다");
  }, ms);
}
function dodge() {
  snd("dodge", { vol: .6, rate: rand(.9, 1.15) });
  const r = btn.getBoundingClientRect();
  btn.style.left = rand(8, innerWidth - r.width - 8) + "px";
  btn.style.top = rand(70, innerHeight - r.height - 20) + "px";
}
// PC: 마우스가 가까이 오면 도망 / 휴대폰: 누르려 하면 반쯤 확률로 도망
document.addEventListener("pointermove", (e) => {
  if (Date.now() > runawayUntil || e.pointerType !== "mouse") return;
  const r = btn.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * 0.75) dodge();
});

function fakeAlert() {
  const box = $("#alert"), cd = $("#alertCd"), msg = $("#alertMsg");
  msg.textContent = "버튼 과열 감지. 폭발 3초 전"; cd.textContent = "3";
  box.classList.add("open");
  snd("beep", { vol: .7 });
  let n = 3;
  const t = setInterval(() => {
    n--;
    if (n > 0) { cd.textContent = n; shake(); snd("beep", { vol: .8, rate: 1 + (3 - n) * .12 }); }
    else {
      clearInterval(t);
      cd.textContent = "0"; msg.textContent = "…뻥이야 😜"; snd("pfft");
      setTimeout(() => box.classList.remove("open"), 1200);
    }
  }, 1000);
}

// 가짜 버튼 여러 개 (누르면 터지고 사라짐)
function cloneButtons(n) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("button");
    c.className = "clone"; c.textContent = pick(["가짜", "나야", "진짜", "?"]);
    c.style.left = rand(8, innerWidth - 80) + "px";
    c.style.top = rand(70, innerHeight - 90) + "px";
    c.onclick = () => { shake(); snd("bubble", { rate: rand(.85, 1.2) }); c.remove(); };
    document.body.appendChild(c);
    snd("appear", { vol: .5, at: i * 70, rate: rand(.9, 1.2) });
    setTimeout(() => c.remove(), 4000);
  }
}

// 한 글자씩 타이핑되는 문구
function typeText(text) {
  const el = document.createElement("div");
  el.className = "typer"; document.body.appendChild(el);
  const keys = snd("typing", { vol: .5 });   // 타닥타닥 (다 쳐지면 멈춤)
  let i = 0;
  const t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) { clearInterval(t); keys.stop(); setTimeout(() => el.remove(), 2200); }
  }, 45);
}

// 서서히 화면이 어두워짐 (점프스케어 전 분위기용). 반환값을 호출하면 원래대로
function dimOut(level = .75) {
  const el = document.createElement("div");
  el.className = "dim-out"; document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.style.opacity = level));
  return () => el.remove();
}

// 화면 꽉 차게 사진이 딱 뜸 + 비명. ms 동안 보이고 사라짐 (끝나면 resolve)
function jumpscare(src, ms = 1100) {
  return new Promise((done) => {
    const el = document.createElement("div");
    el.className = "scare";
    el.innerHTML = `<img src="${src}" alt="">`;
    document.body.appendChild(el);
    sfx.scream();
    later(() => { el.remove(); done(); }, ms);
  });
}


// 이모지가 화면 아래를 가로질러 지나감 (dir 1 = 왼→오, -1 = 오→왼). 끝나면 사라짐
function walkAcross(emoji, ms = 2600, dir = 1) {
  const el = document.createElement("div");
  el.textContent = emoji;
  Object.assign(el.style, { position: "fixed", bottom: "4vh", left: "0", zIndex: 40, fontSize: "64px",
    pointerEvents: "none", lineHeight: 1 });
  document.body.appendChild(el);
  const from = dir > 0 ? "-90px" : "calc(100vw + 10px)", to = dir > 0 ? "calc(100vw + 10px)" : "-90px";
  const flip = dir > 0 ? -1 : 1;   // 이모지는 대부분 왼쪽을 봄 → 오른쪽으로 갈 땐 좌우 반전
  el.animate([
    { translate: `${from} 0`, scale: `${flip} 1` },
    { translate: `${from} -10px`, scale: `${flip} 1`, offset: .02 },
    { translate: `${to} 0`, scale: `${flip} 1` },
  ], { duration: ms, easing: "linear" }).finished.then(() => el.remove(), () => el.remove());
  // 걸음마다 콩콩
  el.animate([{ marginBottom: "0px" }, { marginBottom: "10px" }, { marginBottom: "0px" }], { duration: 260, iterations: Math.ceil(ms / 260) });
  return el;
}

// 이모지들이 화면 아래에서 뿅뿅 솟아올랐다 사라짐
function popUp(emoji, n = 8, ms = 1400) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.textContent = emoji;
    Object.assign(el.style, { position: "fixed", bottom: "-60px", left: rand(5, 90) + "vw", zIndex: 40,
      fontSize: rand(30, 52) + "px", pointerEvents: "none" });
    document.body.appendChild(el);
    el.animate([
      { translate: "0 0", opacity: 1 },
      { translate: `0 -${rand(30, 55)}vh`, opacity: 1, offset: .7 },
      { translate: `0 -${rand(55, 70)}vh`, opacity: 0 },
    ], { duration: ms, delay: i * 90, easing: "cubic-bezier(.2,.8,.4,1)", fill: "backwards" })
      .finished.then(() => el.remove(), () => el.remove());
  }
}
