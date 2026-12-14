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

// 연출 이모지를 누르면(탭) 팡 터짐. 터지면 true
function tappable(el) {
  el.style.pointerEvents = "auto"; el.style.cursor = "pointer"; el.style.touchAction = "none";
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const emoji = el.textContent, size = parseFloat(getComputedStyle(el).fontSize) || 30;
    el.remove();
    snd("bubble", { vol: .5, rate: rand(.9, 1.4) });
    for (let i = 0; i < 6; i++) {
      const p = document.createElement("div");
      p.textContent = emoji;
      Object.assign(p.style, { position: "fixed", left: x + "px", top: y + "px", fontSize: size * .45 + "px",
        zIndex: 45, pointerEvents: "none", translate: "-50% -50%" });
      document.body.appendChild(p);
      const a = (i / 6) * Math.PI * 2 + rand(-.3, .3), d = rand(30, 70);
      p.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.3)`, opacity: 0 }],
        { duration: 450, easing: "ease-out" }).finished.then(() => p.remove(), () => p.remove());
    }
  });
}

function emojiRain(emoji, n) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "rain"; el.textContent = emoji;
    el.style.left = rand(0, 100) + "vw";
    el.style.fontSize = rand(22, 46) + "px";
    el.style.animationDuration = rand(1.8, 3.5) + "s";
    el.style.animationDelay = rand(0, 1) + "s";
    document.body.appendChild(el);
    tappable(el);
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
  if (!btn.classList.contains("runaway")) return;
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
  document.body.appendChild(el); tappable(el);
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
    tappable(el);
    el.animate([
      { translate: "0 0", opacity: 1 },
      { translate: `0 -${rand(30, 55)}vh`, opacity: 1, offset: .7 },
      { translate: `0 -${rand(55, 70)}vh`, opacity: 0 },
    ], { duration: ms, delay: i * 90, easing: "cubic-bezier(.2,.8,.4,1)", fill: "backwards" })
      .finished.then(() => el.remove(), () => el.remove());
  }
}


/* ---- 3차 추가 도구 (이벤트 100종용) ---- */
const BTN_LABEL = "누르지<br>마시오";

// 버튼 글씨를 잠깐 바꿨다가 원래대로
let relabelTimer;
function relabel(html, ms = 2000) {
  clearTimeout(relabelTimer);
  btn.innerHTML = html;
  relabelTimer = later(() => { btn.innerHTML = BTN_LABEL; }, ms);
}

// 버튼 인라인 스타일을 ms 동안만 바꿈 (끝나면 그 속성만 지움)
function btnStyleFor(props, ms) {
  Object.assign(btn.style, props);
  later(() => { for (const k in props) btn.style[k] = ""; }, ms);
}

// body에 클래스를 ms 동안만 붙임
function bodyClassFor(cls, ms) {
  document.body.classList.add(cls);
  later(() => document.body.classList.remove(cls), ms);
}

// 화면을 덮는 반투명 막 (background에 CSS 값). ms 뒤 서서히 사라짐. 반환값 = 막 요소
function veil(background, ms = 2000, z = 35) {
  const el = document.createElement("div");
  el.className = "veil";
  Object.assign(el.style, { background, zIndex: z });
  document.body.appendChild(el);
  el.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: ms })
    .finished.then(() => el.remove(), () => el.remove());
  return el;
}

// 이모지 하나가 화면을 가로질러 날아감. y = 화면 높이 %, dir 1 = 왼→오, dy = 위아래 이동(vh)
function flyBy(emoji, ms = 2500, { y = 22, dir = 1, size = 56, dy = 0, delay = 0, opacity = 1 } = {}) {
  const el = document.createElement("div");
  el.className = "fly"; el.textContent = emoji;
  Object.assign(el.style, { top: y + "vh", fontSize: size + "px", opacity });
  document.body.appendChild(el);
  const from = dir > 0 ? "-120px" : "calc(100vw + 20px)", to = dir > 0 ? "calc(100vw + 20px)" : "-120px";
  const sx = dir > 0 ? -1 : 1;
  el.animate([{ translate: `${from} 0`, scale: `${sx} 1` }, { translate: `${to} ${dy}vh`, scale: `${sx} 1` }],
    { duration: ms, delay, easing: "linear", fill: "backwards" }).finished.then(() => el.remove(), () => el.remove());
  return el;
}

// 버튼 위치에서 물건 하나가 툭 떨어졌다 사라짐 (동전 이벤트와 같은 느낌)
function dropFromBtn(emoji, ms = 1800) {
  const r = btn.getBoundingClientRect();
  const c = document.createElement("div");
  c.className = "fly"; c.textContent = emoji;
  Object.assign(c.style, { left: r.left + r.width / 2 - 20 + "px", top: r.bottom - 30 + "px", fontSize: "40px" });
  document.body.appendChild(c);
  c.animate([
    { translate: "0 -40px" }, { translate: "0 40px", offset: .35 }, { translate: "0 26px", offset: .5 },
    { translate: "0 40px", offset: .62 }, { translate: "0 40px", opacity: 1, offset: .85 }, { translate: "0 40px", opacity: 0 },
  ], { duration: ms }).finished.then(() => c.remove(), () => c.remove());
  return c;
}

// 음표 여러 개 연주: notes = [[주파수, 길이(초)], ...], 0이면 쉼표
function melody(notes, { type = "square", vol = .07, gap = .02 } = {}) {
  let t = 0;
  for (const [f, d] of notes) { if (f) tone(f, d, { type, vol, at: t }); t += d + gap; }
  return t * 1000;
}

// 가운데 작은 창 (퀴즈·주사위·보스전용). 반환값 = { box, close() }
// cls = "top" 이면 화면 위쪽에 띄우고 클릭은 통과 (버튼을 눌러야 하는 이벤트용)
function popBox(html, cls = "") {
  const wrap = document.createElement("div");
  wrap.className = "popbox " + cls;
  wrap.innerHTML = `<div class="popbox-in">${html}</div>`;
  document.body.appendChild(wrap);
  return { box: wrap.firstElementChild, close: () => wrap.remove() };
}

// 화면 전체 필터를 ms 동안만 (html에 걸어야 고정 위치 요소가 안 흐트러짐)
function screenFilterFor(filter, ms) {
  const root = document.documentElement;
  root.style.transition = "filter .35s";
  root.style.filter = filter;
  later(() => { root.style.filter = ""; later(() => { root.style.transition = ""; }, 400); }, ms);
}
