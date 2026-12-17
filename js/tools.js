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

function emojiRain(emoji, n, life = 5000) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "rain"; el.textContent = emoji;
    el.style.left = rand(0, 100) + "vw";
    el.style.fontSize = rand(22, 46) + "px";
    el.style.animationDuration = rand(1.8, 3.5) + "s";
    el.style.animationDelay = rand(0, 1) + "s";
    document.body.appendChild(el);
    tappable(el);
    setTimeout(() => el.remove(), life);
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

function speak(text, ms = 3000) {
  btn.querySelector(".bubble")?.remove();
  const b = document.createElement("div");
  b.className = "bubble"; b.textContent = text;
  btn.appendChild(b);
  setTimeout(() => b.remove(), ms);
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
const SHY_LINES = ["꺄…!", "부끄러워…", "저, 저기…", "이러지 마요…", "쳐다보지 마…", "아앗…"];
let shyAt = 0;
// 수줍게: 순간이동 대신 포인터 반대쪽으로 살금살금 물러나고, 얼굴 붉히며 떨고, 가끔 한마디
function dodge(px, py) {
  if (!btn.classList.contains("runaway")) return;
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let vx = cx - (px ?? cx + rand(-1, 1)), vy = cy - (py ?? cy + rand(-1, 1));
  const len = Math.hypot(vx, vy) || 1;
  const step = r.width * rand(.5, .9);
  let x = r.left + vx / len * step + rand(-20, 20), y = r.top + vy / len * step + rand(-20, 20);
  // 구석에 몰리면 반대편으로 쏙 숨는다
  const maxX = innerWidth - r.width - 8, maxY = innerHeight - r.height - 20;
  if (x < 8 || x > maxX) x = x < 8 ? Math.min(maxX, r.left + step * 1.5) : Math.max(8, r.left - step * 1.5);
  if (y < 70 || y > maxY) y = y < 70 ? Math.min(maxY, r.top + step * 1.5) : Math.max(70, r.top - step * 1.5);
  btn.style.left = Math.max(8, Math.min(maxX, x)) + "px";
  btn.style.top = Math.max(70, Math.min(maxY, y)) + "px";
  btn.classList.add("shy");
  clearTimeout(dodge.t); dodge.t = setTimeout(() => btn.classList.remove("shy"), 900);
  snd("dodge", { vol: .35, rate: rand(1.2, 1.5) });
  if (Date.now() - shyAt > 1800) { shyAt = Date.now(); speak(pick(SHY_LINES), 1100); }
}
// PC: 마우스가 가까이 오기 전부터 눈치 보며 물러남 / 휴대폰: 누르려 하면 대부분 물러남
document.addEventListener("pointermove", (e) => {
  if (Date.now() > runawayUntil || e.pointerType !== "mouse") return;
  const r = btn.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * 0.95) dodge(e.clientX, e.clientY);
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


/* =========================================================
   🎬 에픽·유니크 연출 도구
   에픽(3~7초 쇼)·유니크(6~12초 미니 연출)는 전부 showRun 틀 안에서 만든다.
     run: () => showRun((k) => { k.div("클래스"); k.at(1000, …); k.at(3000, k.end); })
   k가 만든 요소·타이머·소리·애니메이션을 기억했다가 끝날 때(또는 오류가 날 때) 한꺼번에 치운다 → 연달아 실행돼도 꼬이지 않음.
   ========================================================= */
function fxKit() {
  const els = [], timers = [], ivs = [], undo = [], sounds = [], anims = [];
  const guard = (fn) => () => { try { fn(); } catch (e) { console.error(e); } };
  const k = {
    at(ms, fn) { const t = setTimeout(guard(fn), ms); timers.push(t); return t; },       // ms 뒤에 실행
    every(ms, fn) { const t = setInterval(guard(fn), ms); ivs.push(t); return t; },       // ms마다 반복
    add(el) { document.body.appendChild(el); els.push(el); return el; },                  // 만든 요소 등록 (끝나면 제거)
    div(cls, html = "", style) {                                                           // 요소 만들어 body에 붙임
      const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html;
      if (style) Object.assign(d.style, style);
      return k.add(d);
    },
    on(fn) { undo.push(fn); },                                                             // 끝날 때 실행할 되돌리기 (등록의 역순)
    snd(name, o) { const h = snd(name, o); sounds.push(h); return h; },                   // 끝날 때 같이 끄는 소리 (반복·긴 소리용)
    anim(el, kf, o) { const a = el.animate(kf, o); anims.push(a); return a; },             // 끝날 때 취소되는 애니메이션 (fill: forwards 써도 안 남음)
    clean() {
      timers.splice(0).forEach(clearTimeout); ivs.splice(0).forEach(clearInterval);
      sounds.splice(0).forEach((h) => h.stop(250));
      anims.splice(0).forEach((a) => { try { a.cancel(); } catch (e) {} });
      undo.splice(0).reverse().forEach((f) => { try { f(); } catch (e) { console.error(e); } });
      els.splice(0).forEach((e) => e.remove());
    },
  };
  return k;
}
// build(k)를 실행하고 Promise를 돌려줌 (끝날 때까지 버튼 잠김). k.end()로 끝냄. maxMs 넘기면 강제 종료
function showRun(build, maxMs = 30000) {
  return new Promise((done) => {
    const k = fxKit(); let over = false;
    const end = () => { if (over) return; over = true; clearTimeout(guard); k.clean(); done(); };
    k.end = end;
    const guard = setTimeout(end, maxMs);
    try { build(k); } catch (e) { console.error(e); end(); }
  });
}
function btnCenter() { const r = btn.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

// 화면을 서서히 어둡게 (color = "r,g,b"). 반환 요소의 off()로 서서히 밝아짐
function fxDim(k, level = .6, { color = "0,0,0", ms = 500 } = {}) {
  const el = k.div("fx-dim");
  el.style.background = `rgba(${color},${level})`; el.style.transition = `opacity ${ms}ms`; el.style.opacity = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = 1; }));
  el.off = () => { el.style.opacity = 0; };
  return el;
}
// 버튼에만 조명이 비치고 둘레는 어두움
function fxSpot(k, { dark = .78, r = 1.1, ms = 600 } = {}) {
  const [x, y] = btnCenter(), R = btn.getBoundingClientRect().width * r / 2;
  const el = k.div("fx-dim");
  el.style.background = `radial-gradient(circle at ${x}px ${y}px, transparent 0, rgba(255,240,200,.06) ${R}px, rgba(0,0,0,${dark}) ${R * 1.9}px)`;
  el.style.transition = `opacity ${ms}ms`; el.style.opacity = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = 1; }));
  el.off = () => { el.style.opacity = 0; };
  return el;
}
// 반짝이는 별이 있는 밤하늘 막. drift = 별이 옆으로 흘러감
function fxSky(k, { n = 40, z = 34, bg = "linear-gradient(#050818, #0d1b3d)", drift = false } = {}) {
  const el = k.div("fx-sky" + (drift ? " drift" : ""));
  el.style.zIndex = z; el.style.background = bg; el.style.opacity = 0;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"), sz = rand(1, 3.2);
    Object.assign(s.style, { left: rand(0, 100) + "%", top: rand(0, 100) + "%", width: sz + "px", height: sz + "px",
      animationDelay: rand(0, 2) + "s", animationDuration: rand(1, 2.6) + "s" });
    if (drift) s.style.setProperty("--dd", rand(8, 20) + "s");
    el.appendChild(s);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = 1; }));
  el.off = () => { el.style.opacity = 0; };
  return el;
}
// 위에서 비추는 빛기둥 (콘서트·퀴즈쇼 무대 조명)
function fxCones(k, { n = 2, color = "255,255,255" } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const c = k.div("fx-cone");
    c.style.left = (n === 1 ? 50 : 18 + i * 64 / (n - 1)) + "%"; c.style.setProperty("--c", color);
    c.style.setProperty("--a", (i % 2 ? -1 : 1) * 17 + "deg"); c.style.animationDelay = (i * -.8) + "s";
    return c;
  });
}
// 그 자리에서 떠오르며 사라지는 글자 (데미지 숫자·점수 등)
function fxFloat(k, text, x, y, { color = "#fff", size = 22, ms = 900, rise = 60 } = {}) {
  const el = k.div("fx-float", text);
  Object.assign(el.style, { left: x + "px", top: y + "px", color, fontSize: size + "px" });
  el.animate([{ translate: "-50% 0", opacity: 0, scale: .5 }, { translate: `-50% ${-rise * .3}px`, opacity: 1, scale: 1.15, offset: .2 },
    { translate: `-50% ${-rise}px`, opacity: 0, scale: 1 }], { duration: ms, easing: "ease-out" }).finished.then(() => el.remove(), () => el.remove());
  return el;
}
// 충격파 고리
function fxRing(k, x, y, color = "#fff", ms = 900) {
  const s = k.div("shock"); Object.assign(s.style, { left: x + "px", top: y + "px", borderColor: color, animationDuration: ms + "ms" });
  k.at(ms, () => s.remove());
}
// 아래서 쏘아 올려 (fx, fy = 화면 비율) 터지는 폭죽 한 발
function fxRocket(k, fx, fy, colors, delay = 0) {
  k.at(delay, () => {
    const x = fx * innerWidth, y = fy * innerHeight;
    const el = k.div("fx-rocket", "", { left: x + "px" });
    tone(420, .62, { type: "sawtooth", vol: .02, slide: 3 });
    k.anim(el, [{ translate: "0 0" }, { translate: `0 ${y - innerHeight}px` }], { duration: 620, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" })
      .finished.then(() => {
        el.remove();
        fireworks(1, colors, { x: fx, y: fy });
        burst(x, y, colors, 44, [2, 8], 4, [30, 60]);
        snd("firework", { vol: rand(.55, .85), rate: rand(.9, 1.15) }); noise(.25, { vol: .12, hp: 4000 });
      }, () => {});
  });
}
// 별똥별 한 줄기 (머리가 왼쪽 아래로 날아감)
function fxMeteor(k, delay, { big = false } = {}) {
  k.at(delay, () => {
    const W = innerWidth, H = innerHeight, ang = 28 + rand(-6, 6), len = big ? 280 : rand(100, 190);
    const el = k.div("fx-meteor");
    Object.assign(el.style, { width: len + "px", height: (big ? 7 : 3) + "px", left: rand(W * .3, W * 1.05) + "px", top: rand(-30, H * .32) + "px", rotate: -ang + "deg" });
    const d = rand(W * .55, W * .95), a = ang * Math.PI / 180;
    k.anim(el, [{ translate: "0 0", opacity: 0 }, { opacity: 1, offset: .15 }, { translate: `${-d * Math.cos(a)}px ${d * Math.sin(a)}px`, opacity: 0 }],
      { duration: big ? 1100 : rand(550, 900), easing: "ease-in" });
    tone(rand(1800, 2800), .45, { type: "sine", vol: .03, slide: .35 });
  });
}
// 버튼에 얼굴을 그림. mood: "happy" | "sad" | "love"(볼터치) | "rich"($ 눈) 등 클래스. 입은 btn에 "talking" 클래스를 붙이면 뻐끔뻐끔
const FACE_CLASSES = ["face", "talking", "sad", "love", "rich", "happy", "scared"];
function btnFace(k, mood = "happy") {
  clearTimeout(relabelTimer);
  btn.innerHTML = `<i class="eyes"><b></b><b></b></i><i class="mouth"></i><i class="cheek l"></i><i class="cheek r"></i>`;
  btn.classList.remove(...FACE_CLASSES); btn.classList.add("face", ...mood.split(" "));
  k.on(() => { btn.innerHTML = BTN_LABEL; btn.classList.remove(...FACE_CLASSES); });
}
// 노래방 자막: 글자가 노랗게 차오름 (ms 동안)
function fxLyric(k, text, ms, bottom = "24vh") {
  const el = k.div("fx-lyric", `${text}<span class="hl">${text}</span>`, { bottom });
  el.querySelector(".hl").style.animationDuration = ms + "ms";
  k.at(ms + 350, () => el.remove());
  return el;
}
