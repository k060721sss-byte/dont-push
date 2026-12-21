// 전설·신화 등장 연출, 폭죽(canvas-confetti / 직접 그리는 파편), 인증서 모달
// 필요: tools.js, audio.js, leds.js  ·  main.js의 save, pendingMilestone, celebrate를 실행 중에 씀

/* =========================================================
   👑 전설 · 신화 전용 등장 연출
   ========================================================= */
function flash() { const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f); later(() => f.remove(), 900); }

// 전설 (약 15초, 건너뛰기 없음)
//  1막 불길한 조짐: LED가 하나씩 꺼짐 → 버튼 글씨가 바뀜 → 나사가 튕겨 나감 → 우르릉
//  2막 대지진: 쾅 · 쾅 · 쾅 (금이 점점 커짐) → 1초 정적 → 쩍! 화면이 갈라짐
//  3막 강림: 틈에서 황금 버튼이 천천히 → 확! 착지 → "최초의 버튼" → "…네가 나를 깨웠구나"
// 결과 공개(전설 도장·폭죽)는 대사 뒤에 resolve 하면서 일어남. 정리는 알아서 함
function legendIntro() {
  return new Promise((res) => {
    const stage = $("#stage"), panelEl = $(".panel");
    const W = innerWidth, H = innerHeight;
    const layers = [], at = (ms, fn) => later(fn, ms);
    const add = (el) => { document.body.appendChild(el); layers.push(el); return el; };
    const div = (cls, html = "") => { const d = add(document.createElement("div")); d.className = cls; d.innerHTML = html; return d; };
    const quake = () => { document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); };
    const jitters = [...document.querySelectorAll("#topbar > *")];
    const screws = [...panelEl.querySelectorAll(".screw")];

    // 균열 모양: 가운데에서 위·아래로 뻗는 지그재그 (화면 비율 %)
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push([50 + (k === 0 || k === 12 ? rand(-4, 4) : rand(-9, 9)), k / 12 * 100]);
    const px = ([x, y]) => `${x / 100 * W},${y / 100 * H}`;
    const poly = (side) => side === "L"
      ? ["0% 0%", ...pts.map(([x, y]) => `${x}% ${y}%`), "0% 100%"].join(",")
      : [...pts.map(([x, y]) => `${x}% ${y}%`), "100% 100%", "100% 0%"].join(",");
    let svg, cracks = [];
    const growCrack = (frac, ms) => cracks.forEach((p) => {
      const len = p.getTotalLength();
      p.animate([{ strokeDashoffset: p._off ?? len }, { strokeDashoffset: len * (1 - frac) }], { duration: ms, easing: "ease-out", fill: "forwards" });
      p._off = len * (1 - frac);
    });
    const debris = (n) => { for (let k = 0; k < n; k++) { const [x, y] = pts[Math.floor(rand(2, 11))]; burst(x / 100 * W, y / 100 * H, ["#1a1a1a", "#7d7a73", "#b9b3a5", "#f6c22b"], 14, [2, 7], 5, [30, 60]); } };

    /* ---------- 1막: 불길한 조짐 ---------- */
    ledsAll("var(--legend)");
    setHint("");
    cine.powerDown();
    leds.forEach((l, k) => at(k * 65, () => l.classList.remove("on")));            // LED가 하나씩 꺼짐
    btn.innerHTML = "";
    [950, 1300, 1650].forEach((ms) => at(ms, () => {                                 // 점이 하나씩, 심장이 점점 빨리
      btn.insertAdjacentHTML("beforeend", `<span class="dot">.</span>`); cine.heartbeat();
    }));
    at(1380, () => sfx.legendWake());                                                // 숨을 들이켜듯 차오름 → 2.1초에 쿵
    at(1650, () => btn.classList.add("dim"));                                        // 잠깐 어두워짐 (눈 감은 듯)
    let siren;
    at(2100, () => {                                                                 // 깨어났다! 동시에 주변이 떨리기 시작
      btn.classList.remove("dim"); btn.classList.add("awake");
      btn.innerHTML = `<span class="wake">${tr("깨어<br>났다")}</span>`;
      cine.heartbeat(); cine.impact(.6); cine.rumble(1.6, .45); buzz([120]);
      const r = btn.getBoundingClientRect();
      [0, 120].forEach((d) => at(d, () => { const ring = div("wake-ring"); ring.style.left = r.left + r.width / 2 + "px"; ring.style.top = r.top + r.height / 2 + "px"; }));
      siren = cine.siren();                                                          // 사이렌 (땅이 갈라지기 직전 정적에서 꺼짐)
      jitters.forEach((el) => el.classList.add("jitter"));
      document.body.classList.add("tremor");
      screws.forEach((sc, k) => at(k * 230, () => {                                 // 나사가 튕겨 나감
        sc.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `${rand(-160, 160)}px ${rand(-220, -80)}px`, rotate: `${rand(-720, 720)}deg`, opacity: 0 }],
          { duration: 600, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" });
        tone(rand(1800, 2600), .05, { type: "square", vol: .08 });
      }));
    });
    at(3000, () => { setHint("…땅이 울린다"); cine.rumble(3.4, .9); buzz([20, 20, 20, 20, 20, 20, 20, 20, 20, 20]); });

    /* ---------- 2막: 대지진 ---------- */
    at(3900, () => {                                                                 // 쾅!
      setHint("");
      document.body.classList.remove("tremor");
      quake(); cine.impact(.8); buzz([150]);
      svg = add(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
      svg.setAttribute("class", "crack"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const up = "M" + pts.slice(0, 7).reverse().map(px).join(" L");               // 가운데 → 위
      const down = "M" + pts.slice(6).map(px).join(" L");                          // 가운데 → 아래
      svg.innerHTML = `<path class="glow" d="${up}"/><path class="glow" d="${down}"/><path class="line" d="${up}"/><path class="line" d="${down}"/>`;
      cracks = [...svg.querySelectorAll("path")];
      cracks.forEach((p) => { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
      growCrack(.2, 200); sfx.legendCrack(0, .55); debris(1);
    });
    at(4800, () => { quake(); cine.impact(1); flash(); buzz([200]); growCrack(.6, 250); sfx.legendCrack(1, .8); svg.classList.add("lit"); debris(3); });   // 쾅!!
    at(5700, () => {                                                                                                                  // 쾅!!!
      quake(); cine.impact(1.3); flash(); buzz([300]); growCrack(1, 250); sfx.legendCrack(2, 1); debris(6);
      const br = [3, 5, 8, 10].map((k) => { const [x, y] = pts[k], dir = pick([-1, 1]);
        return `M${px(pts[k])} l${dir * rand(30, 80)},${rand(15, 45)} l${dir * rand(15, 40)},${rand(-10, 25)}`; }).join(" ");
      const b = document.createElementNS("http://www.w3.org/2000/svg", "path");
      b.setAttribute("class", "line"); b.setAttribute("d", br); svg.appendChild(b);
    });
    at(6300, () => { siren && siren.stop(); svg.classList.add("pulse"); jitters.forEach((el) => el.classList.remove("jitter")); });   // 1.4초 정적, 균열만 맥박

    at(6800, () => sfx.legendSplit());                                             // "흐읍" — 7.7초에 쩍
    let halves, abyss;
    at(7700, () => {                                                                 // 쩍!
      svg.classList.remove("pulse");
      abyss = div("abyss", `<div class="beam"></div>`);
      const bg = getComputedStyle(document.body).backgroundColor;
      halves = ["L", "R"].map((side) => {
        const h = div("half");
        h.style.setProperty("--half-bg", bg);
        h.style.clipPath = `polygon(${poly(side)})`;
        const copy = stage.cloneNode(true);   // id를 지우면 #stage·#btn 스타일이 빠지므로 그대로 둠 (원본이 문서에서 먼저라 $()는 원본을 찾음)
        copy.setAttribute("aria-hidden", "true");
        h.appendChild(copy);
        return h;
      });
      stage.style.visibility = "hidden"; svg.style.visibility = "hidden";
      quake(); cine.impact(1.5); buzz([400]);
      void document.body.offsetWidth;   // 시작 위치를 먼저 그리게 한 뒤 움직임
      halves[0].style.translate = "-22vw 0"; halves[0].style.rotate = "-2deg";
      halves[1].style.translate = "22vw 0";  halves[1].style.rotate = "2deg";
      abyss.querySelector(".beam").classList.add("on");
    });

    /* ---------- 3막: 강림 ---------- */
    let g;
    at(8400, () => {                                                                 // 천천히 올라옴 + 합창
      g = div("gold-btn", BTN_LABEL);
      sfx.legendGold();
      void g.offsetWidth; g.classList.add("peek");
    });
    at(10000, () => {                                                                // 확! 착지
      g.classList.add("rise");
      at(450, () => {
        quake(); cine.impact(1.2); buzz([300]);
        burst(W / 2, H / 2, ["#f6c22b", "#fff6c8", "#d49a00", "#1a1a1a"], 140, [4, 13], 6, [50, 100]);
      });
    });
    at(10800, () => { div("gold-name", tr("최초의 버튼")); sfx.press(); });
    at(11400, () => { div("gold-say", tr("…네가 나를 깨웠구나")); sfx.wake(); });
    at(15300, () => {                                                                // 음성(3.7초)이 끝나면 결과 공개: 전설 도장·폭죽·인증서
      layers.filter((el) => /gold-(say|name)/.test(el.className)).forEach((el) => el.remove());
      res();
    });

    /* ---------- 정리: 황금 버튼이 사라지고 화면이 닫힘 ---------- */
    at(16600, () => {
      g.classList.add("leave");
      halves.forEach((h) => { h.classList.add("closing"); h.style.translate = "0 0"; h.style.rotate = "0deg"; });
      at(330, () => { cine.impact(.7); shake(); });
      at(450, () => {
        layers.forEach((el) => el.remove());
        stage.style.visibility = "";
        screws.forEach((sc) => sc.getAnimations().forEach((an) => an.cancel()));
        btn.innerHTML = BTN_LABEL; btn.classList.remove("awake", "dim");
        document.body.classList.remove("quake", "tremor");
      });
    });
  });
}

// 신화: LED 오작동 → 화면이 브라운관처럼 꺼짐 → 정적 → 고장난 채로 켜짐
function mythicIntro() {
  mythLoad();   // 영화 연출용 효과음을 지금 불러옴 (연출 시작까지 약 2.5초 여유)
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
    later(() => { $("#crt").classList.remove("on"); btn.innerHTML = BTN_LABEL; res(); }, 2500);
  });
}

/* ---- 폭죽: canvas-confetti 라이브러리 사용 (없으면 직접 그림) ---- */
function fireworks(times, colors, at) {
  for (let i = 0; i < times; i++) {
    setTimeout(() => {
      const x = at ? at.x : rand(.15, .85), y = at ? at.y : rand(.15, .5);
      if (window.confetti) confetti({ particleCount: (at && at.small ? 30 : 80) * (PHONE ? .5 : 1), spread: 360, startVelocity: at && at.small ? 18 : 32, ticks: PHONE ? 70 : 90, origin: { x, y }, colors, shapes: ["square"], scalar: 1.1 });
      else burst(x * innerWidth, y * innerHeight, colors);
    }, i * 260);
  }
}
const cv = $("#fx"), ctx = cv.getContext("2d");
let parts = [];
// 폰(터치 기기)은 화면 픽셀이 많아 연출이 버벅임 → canvas 해상도·파편 수를 줄임 (눈으로는 구분 어려움)
const PHONE = matchMedia("(pointer: coarse)").matches;
const FX_DPR = PHONE ? Math.min(devicePixelRatio, 1.5) : devicePixelRatio;
function resize() { cv.width = innerWidth * FX_DPR; cv.height = innerHeight * FX_DPR; ctx.setTransform(FX_DPR, 0, 0, FX_DPR, 0, 0); }
resize(); addEventListener("resize", resize);
let ticking = false;
function burst(x, y, colors, n = 70, speed = [2, 8], size = 5, life = [50, 90]) {
  if (PHONE) { n = Math.round(n * .55); size += 1; }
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

/* 🏅 전체 유저 중 몇 번째 발견인지 세기 (무료 카운터 Abacus: https://abacus.jasoncameron.dev)
   등급이 공개되는 순간 +1, 인증서에 "전체 N번째" 표시. ?admin은 세지 않고 현재 값만 봄.
   실패하거나 4초 넘게 걸리면 줄을 숨김 (게임은 그대로). 6개월 동안 아무도 안 뽑으면 카운터가 사라짐. */
const RANK_API = "https://abacus.jasoncameron.dev";
const RANK_NS = "k06-dontpush";
function countFind(grade) {
  const mode = ADMIN ? "get" : "hit";
  const ctl = new AbortController();
  later(() => ctl.abort(), 4000);
  return fetch(`${RANK_API}/${mode}/${RANK_NS}/${grade}`, { signal: ctl.signal, cache: "no-store" })
    .then(r => r.ok ? r.json() : null)
    .then(d => (d && Number.isFinite(d.value) ? { n: d.value, dry: mode === "get" } : null))
    .catch(() => null);
}

function legendary() {
  const rank = countFind("legend");
  const gold = ["#d49a00", "#f6c22b", "#1a1a1a", "#e03a1e", "#ffffff"];
  document.body.classList.add("festival");
  stamp(GRADES.legend.label, "var(--legend)");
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
    grade: "legend", n: 1000, seal: tr("전설<br>인증"), rank,
  }), 2100);
}

// 신화 결과 공개: 어두운 배경 + 신화 도장 + 폭죽 + 인증서 (영화 연출이 끝난 뒤 부름)
function mythic() {
  const rank = countFind("mythic");
  document.body.classList.add("void");
  stamp(GRADES.mythic.label, "var(--mythic)"); snd("stamp");
  fireworks(16, ["#c2185b", "#ff5fa2", "#ffffff", "#00e5ff", "#f6c22b"]);
  emojiRain("💎", 15);
  setTimeout(() => showCert({
    grade: "mythic", n: 10000, seal: tr("신화<br>인증"), rank,
  }), 1500);
}

/* =========================================================
   🎬 신화 영화 연출 (각 15초 안팎, 건너뛰기 없음)
   이벤트의 run이 이 함수를 돌려주면 끝날 때까지 버튼이 잠기고, 끝나면 mythic()으로 결과 공개.
   ========================================================= */
// 연출 도구 모음: 만든 요소·타이머를 기억했다가 clean()에서 한꺼번에 정리
function cineKit() {
  const layers = [], timers = [];
  const at = (ms, fn) => timers.push(later(fn, ms));
  const add = (el) => { document.body.appendChild(el); layers.push(el); return el; };
  const div = (cls, html = "") => { const d = add(document.createElement("div")); d.className = cls; d.innerHTML = html; return d; };
  const sounds = [];
  const kit = {
    at, add, div,
    // 신화 전용 효과음 (my_ 파일). 정리 때 같이 끔
    s(name, o = {}) { const h = snd("my_" + name, o); sounds.push(h); return h; },
    hush(fade = 200) { sounds.forEach((h) => h.stop(fade)); },
    // 영화관 위아래 검은 띠
    bars() { kit.lb = [div("lb lb-top"), div("lb lb-bot")]; },
    barsOut() { (kit.lb || []).forEach((b) => b.classList.add("out")); },
    // 가운데 자막 (cls: "low" 아래쪽 작게, "huge" 제목 크게)
    title(html, ms = 2200, cls = "") { const t = div("title-card " + cls, tr(html)); t.style.animationDuration = ms + "ms"; later(() => t.remove(), ms); return t; },
    // 충격파 고리
    shock(color = "#fff", x, y, ms = 900, z) {
      const r = btn.getBoundingClientRect();
      const s = div("shock"); if (z) s.style.zIndex = z; s.style.left = (x ?? r.left + r.width / 2) + "px"; s.style.top = (y ?? r.top + r.height / 2) + "px";
      s.style.borderColor = color; s.style.animationDuration = ms + "ms"; later(() => s.remove(), ms);
    },
    quake() { document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); },
    center() { const r = btn.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
    clean() {
      timers.forEach(clearTimeout); layers.forEach((el) => el.remove()); sounds.forEach((h) => h.stop(400));
      $("#stage").style.zIndex = "1"; $("#stage").style.visibility = "";
      document.body.classList.remove("quake", "glitch", "tremor");
      btn.innerHTML = BTN_LABEL; btn.classList.remove("dim", "awake", "ancient"); btn.style.filter = "";
      setHint("");
    },
  };
  return kit;
}

// 신화 1 · 세계 오류 (약 21초, 디지털 스릴러)
//  멈칫 → 터미널 경고 → 현실이 찢어지고 패널 조각이 튐 → 뚝, 완전 정적 → 재부팅 3·2·1 → 복구 → 패치 노트
function mythGlitch() {
  return new Promise((res) => {
    mythLoad();
    const k = cineKit(), { at } = k, panelEl = $(".panel");
    // 1막: 터미널 경고 (꺼진 화면에서 곧바로 시작 — 앞에 지지직·이름 공개 없음)
    let term;
    k.div("m-black"); term = k.div("terminal");
    k.s("drone", { vol: .55 });
    const lines = [tr("> 비정상 입력 감지"), trf("> 누른 횟수: {n}", { n: save.count.toLocaleString() }), tr("> 원인 추적 중… ██████████ 100%"),
      tr("> 경고: 버튼이 현실 밖으로 나가려 합니다"), tr("> reality.exe 응답 없음")];
    let typed = "";
    lines.forEach((ln, i) => at(500 + i * 800, () => {
      const keys = snd("typing", { vol: .4 });
      [...ln].forEach((ch, j) => later(() => { typed += ch; if (term) term.textContent = typed + "█"; }, j * 20));
      later(() => { typed += "\n"; keys.stop(); }, ln.length * 20 + 40);
      tone(1200, .05, { vol: .05 });
    }));
    at(2600, () => k.s("heart", { vol: .5 }));

    // 2막: 현실이 찢어짐
    at(5600 - 680, () => k.s("braam", { vol: .9 }));
    let tearT, slices = [];
    at(5600, () => {
      document.querySelectorAll(".m-black, .terminal").forEach((e) => e.remove());
      document.body.classList.add("glitch"); k.quake();
      cine.rumble(3.8, .6); buzz([40, 30, 40, 30, 40, 30, 300]);
      const tears = Array.from({ length: PHONE ? 5 : 10 }, () => k.div("tear"));
      const inv = PHONE ? k.div("inv-flash") : null;   // 폰: body 전체 필터 대신 차이 블렌드 한 장으로 색상 반전 느낌
      // 패널을 가로 조각으로 잘라 이리저리 튀게
      const r = panelEl.getBoundingClientRect(), n = PHONE ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const sl = k.div("slice"); const copy = panelEl.cloneNode(true); copy.removeAttribute("id");
        Object.assign(sl.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px",
          clipPath: `inset(${i / n * 100}% 0 ${100 - (i + 1) / n * 100}% 0)` });
        sl.appendChild(copy); slices.push(sl);
      }
      panelEl.style.visibility = "hidden";
      const junk = "█▓▒░#@$%&?!";
      let n2 = 0;
      tearT = setInterval(() => {
        tears.forEach((t) => { t.style.top = rand(0, 100) + "vh"; t.style.height = rand(1, 10) + "vh"; t.style.translate = rand(-40, 40) + "px 0"; t.style.display = Math.random() < .7 ? "block" : "none"; });
        if (inv) inv.style.display = Math.random() < .35 ? "block" : "none";
        slices.forEach((sl) => { sl.style.translate = (Math.random() < .5 ? rand(-60, 60) : 0) + "px " + rand(-6, 6) + "px"; sl.style.filter = !PHONE && Math.random() < .3 ? `hue-rotate(${rand(0, 360)}deg) saturate(3)` : ""; });
        setHint(pick(["ERR0R", "NULL", tr("현실 없음"), "0x0000DEAD", tr("버튼.버튼.버튼"), "Ⓔⓡⓡⓞⓡ"]));
        if (++n2 % 6 === 0) k.s(pick(["glitch_burst", "glitch_crush"]), { vol: .55, rate: rand(.8, 1.2) });
      }, 70);
    });
    at(7930, () => k.s("rise_rev", { vol: .8 }));

    // 3막: 뚝. 완전 정적 → 재부팅
    at(9400, () => {
      clearInterval(tearT); document.body.classList.remove("glitch");
      document.querySelectorAll(".tear, .slice, .inv-flash").forEach((t) => t.remove());
      panelEl.style.visibility = "";
      k.hush(60); k.div("m-black"); setHint("");
      k.s("power_down", { vol: .7 });
    });
    at(10700, () => k.title("현실을 재부팅합니다", 1700, "mono"));
    at(12400, () => k.s("rise_drum", { vol: .7 }));
    ["3", "2", "1"].forEach((n, i) => at(12400 + i * 1000, () => { k.title(n, 950, "huge"); k.s("boom_short", { vol: .8 }); cine.heartbeat(); buzz([60]); }));

    // 4막: 복구
    at(15400, () => {
      document.querySelectorAll(".m-black").forEach((b) => b.remove());
      k.s("boom_wide", { vol: .9 }); k.s("sub_fall", { vol: .8 });
      flash(); k.quake(); buzz([400]);
      const [x, y] = k.center();
      k.shock("#00e5ff", x, y, 1200); later(() => k.shock("#ff5fa2", x, y, 1400), 140); if (!PHONE) later(() => k.shock("#76ff03", x, y, 1600), 300);
      burst(x, y, ["#c2185b", "#00e5ff", "#76ff03", "#ffffff"], 200, [3, 13], 5, [50, 110]);
      panelEl.animate(PHONE   // 폰: 매 프레임 blur·contrast를 다시 그리면 버벅임 → 크기·밝기만 (GPU 처리)
        ? [{ scale: ".02", opacity: 0 }, { scale: "1.08", opacity: 1, offset: .7 }, { scale: "1", opacity: 1 }]
        : [{ scale: ".02", filter: "blur(12px) contrast(3)" }, { scale: "1.08", filter: "blur(0) contrast(1)", offset: .7 }, { scale: "1", filter: "none" }],
        { duration: 1000, easing: "steps(10, end)" });
      btn.innerHTML = BTN_LABEL;
    });
    at(16100, () => { k.s("sparkle", { vol: .45 }); k.title("SYSTEM RESTORED", 2000, "low mono"); });
    at(18300, () => { k.title("현실 패치 v2.0.1 적용 완료<br>변경사항: 버튼 1개 추가", 2600, "low mono"); tone(880, .08, { vol: .06 }); tone(1320, .12, { vol: .06, at: .1 }); });
    at(21000, () => { k.clean(); res(); });
  });
}

// 신화 2 · 태초의 버튼 (약 26초, 우주 서사)
//  우주 웅웅 속 한 점 → 빨라지는 심장 → 별들이 빨려 들어감 → 1초 정적 → 빅뱅 → 은하 → 낡은 버튼 탄생 → THE BUTTON
function mythBigBang() {
  return new Promise((res) => {
    mythLoad();
    const k = cineKit(), { at } = k, stage = $("#stage");
    k.div("m-black"); k.bars();
    k.s("space_hum", { vol: .7 }); k.s("drone", { vol: .35 });
    at(1200, () => k.title("태초에,", 2200));
    at(3600, () => k.title("버튼이 있었다", 2400));
    const dot = k.div("singularity");
    at(2500, () => k.s("heart", { vol: .7 }));
    at(5900, () => k.s("heart", { vol: .85, rate: 1.25 }));
    [6500, 7000, 7400, 7700, 7950, 8150, 8320, 8460].forEach((ms, i) => at(ms, () => {
      cine.heartbeat(); buzz([30]);
      dot.animate([{ scale: 1 + i * .5 }, { scale: 1.6 + i * .7 }, { scale: 1 + i * .5 }], { duration: 200, fill: "forwards" });
    }));
    // 별들이 한 점으로 빨려 들어감
    at(5900, () => {
      k.s("riser_tone", { vol: .7 }); cine.riser(3.6);
      for (let i = 0; i < 50; i++) {
        const st = k.div("star-dot"), a = rand(0, Math.PI * 2), d = rand(.4, .8) * Math.max(innerWidth, innerHeight);
        st.animate([{ translate: `${Math.cos(a) * d}px ${Math.sin(a) * d}px`, opacity: 0 }, { opacity: 1, offset: .2 }, { translate: "0 0", opacity: 1 }],
          { duration: rand(1800, 2600), delay: rand(0, 300), easing: "cubic-bezier(.6,0,.9,.4)", fill: "forwards" });
      }
    });
    at(7120, () => k.s("rise_rev", { vol: .8 }));
    at(8600, () => {   // 사라짐 → 1초 정적
      document.querySelectorAll(".star-dot").forEach((e) => e.remove());
      dot.animate([{ scale: 6 }, { scale: 0 }], { duration: 250, easing: "cubic-bezier(.7,0,1,.5)", fill: "forwards" });
      k.hush(80);
    });
    at(9600 - 680, () => k.s("braam", { vol: 1 }));

    // 빅뱅: 확 터지되, 한 점에서 불덩이가 번져 나가며 은하가 열린다 (화면 전체가 갑자기 밝아지지 않게)
    at(9600, () => {
      dot.remove(); flash(); later(flash, 120);
      k.s("explosion_far", { vol: .95 }); k.s("boom_wide", { vol: .85 });
      k.quake(); buzz([600]);
      const [x, y] = [innerWidth / 2, innerHeight / 2];
      [0, 150, 320, 520, 760].forEach((d, i) => later(() => k.shock(["#fff", "#ffd27a", "#ff5fa2", "#7ad3ff", "#b388ff"][i], x, y, 1800), d));
      burst(x, y, ["#ffffff", "#ffd27a", "#ff5fa2", "#7ad3ff", "#b388ff"], 420, [2, 19], 4, [60, 160]);
      later(() => burst(x, y, ["#ffffff", "#ffd27a", "#ff9a3c"], 260, [3, 13], 5, [70, 140]), 380);
      const gal = k.div("galaxy");
      if (PHONE) {   // 폰: 거대한 판의 clip-path·filter를 매 프레임 다시 그리면 버벅임 → 크기(transform)만 키워 같은 모양으로 열림
        gal.style.borderRadius = "50%";
        gal.animate([{ transform: "scale(.02)" }, { transform: "scale(.8)", offset: .5 }, { transform: "scale(1)" }],
          { duration: 5500, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" });
      } else {
        gal.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(60% at 50% 50%)", offset: .5 }, { clipPath: "circle(75% at 50% 50%)" }],
          { duration: 5500, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" });
        gal.animate([{ filter: "brightness(2.6) saturate(.4)" }, { filter: "brightness(1.1) saturate(1.2)", offset: .35 }, { filter: "brightness(.8) saturate(1)" }],
          { duration: 9000, easing: "ease-out", fill: "forwards" });
      }
    });
    at(10300, () => k.s("whoosh_long", { vol: .5 }));
    at(11800, () => k.title("시간도, 빛도 없던 곳에", 2800, "low"));
    at(13000, () => k.s("space_hum", { vol: .55 }));
    at(15000, () => k.s("sub_fall", { vol: .5 }));
    at(16000, () => k.title("긴 침묵이 흘렀다", 2600, "low"));

    // 낡은 태초의 버튼 등장 (먼지 속에서 서서히)
    at(18300, () => k.s("heart", { vol: .5, rate: .8 }));
    at(18800, () => {
      stage.style.zIndex = "46"; btn.classList.add("ancient"); btn.innerHTML = "☉";
      $(".panel").animate([{ opacity: 0, scale: ".7", filter: "brightness(.2) blur(10px)" }, { opacity: 1, scale: "1", filter: "none" }],
        { duration: 3600, easing: "cubic-bezier(.3,.6,.3,1)" });
    });
    at(21300 - 680, () => k.s("braam", { vol: .7 }));
    at(21300, () => { k.s("boom_wide", { vol: .5 }); k.shock("#cfd6e4"); k.title("THE BUTTON", 3400, "huge"); buzz([200]); });
    at(22300, () => k.title("10,000명 중 1명만 목격한 탄생", 2900, "low"));
    at(25400, () => k.barsOut());
    at(26000, () => { k.clean(); res(); });
  });
}

// 신화 3 · 화면 밖의 손가락 (약 20.6초, 스릴러)
//  거대한 그림자가 화면을 스침 → 먼 곳의 손끝이 점점 다가옴·심장이 빨라짐(박동마다 화면이 움찔) → 정적 → 꾹! 액정 금 → 지문만 남음 → "당신이다."
//  소리 맞춤: braam은 앞 0.6초가 무음이라 정적 직후(11030)에 틀어야 11650에 쾅 하고 닿는다 (손가락 닿는 순간 11680).
function mythGodHand() {
  return new Promise((res) => {
    mythLoad();
    const k = cineKit(), { at } = k, stage = $("#stage"), panelEl = $(".panel");
    // 막: 0.7초에 걸쳐 어두워짐 (갑자기 뚝 어두워지지 않게)
    const dim = k.div("m-black"); dim.style.opacity = ".6";
    dim.animate([{ opacity: 0 }, { opacity: .6 }], { duration: 700, easing: "ease-out" });
    k.bars(); k.s("drone", { vol: .55 }); setHint("…누군가 보고 있다");
    at(800, () => k.s("thunder_far", { vol: .55 }));
    at(1200, () => k.title("화면 너머에서 무언가 다가온다", 2800, "low"));

    // 거대한 그림자가 화면 앞을 지나감. 효과음 정점이 그림자가 한가운데 올 때(ms/2)에 오도록 시작 시각을 맞춤
    const pass = (dir, ms, snd2, o = {}) => {
      const sh = k.div("shadow-pass");
      sh.animate([{ translate: `${dir > 0 ? -120 : 120}vw 0` }, { translate: `${dir > 0 ? 120 : -120}vw 0` }], { duration: ms, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" });
      k.s(snd2, { vol: .9, ...o });
      later(() => panelEl.animate([{ rotate: "0deg" }, { rotate: `${dir * 1.5}deg` }, { rotate: "0deg" }], { duration: 600 }), ms * .45);
      later(() => sh.remove(), ms + 50);
    };
    at(2600, () => pass(1, 2000, "whoosh_deep", { at: 500 }));              // 정점 0.5초 → 3600 (그림자 한가운데)
    at(4700, () => pass(-1, 1400, "whoosh_long", { rate: 1.8 }));           // 2.6초짜리를 1.4초로 압축: 정점 ≈ 5510 (그림자 한가운데 5400)

    // 손끝이 다가옴: 처음엔 멀리서 희미하게(느리게), 심장이 빨라질수록 확 가까워짐 (이전엔 8초쯤 이미 다 와서 2초 넘게 가만히 있었음)
    const [cx, cy] = k.center();
    const tip = k.div("fingertip");
    tip.style.left = cx + "px"; tip.style.top = cy + "px";
    const FAR = PHONE ? "blur(16px)" : "blur(40px)", MID = PHONE ? "blur(14px)" : "blur(28px)";
    at(6200, () => {
      tip.animate([
        { scale: ".1", filter: FAR, opacity: 0, easing: "cubic-bezier(.3,0,.5,1)" },
        { scale: ".4", filter: MID, opacity: .4, offset: .69, easing: "cubic-bezier(.55,0,.9,.5)" },   // 9500: 여기서부터 가속
        { scale: ".84", filter: "blur(10px)", opacity: .85 },
      ], { duration: 4800, easing: "linear", fill: "forwards" });
    });
    at(6400, () => k.s("heart", { vol: .75 }));
    at(8200, () => k.s("rise_drum", { vol: .75 }));
    // 박동: 파일 심장소리가 끝난 뒤(≈9400)부터 점점 빨라지는 한 가지 박자만. 박동마다 화면이 움찔
    const pulse = () => {
      dim.animate([{ opacity: .6 }, { opacity: .85, offset: .22 }, { opacity: .6 }], { duration: 300 });
      panelEl.animate([{ scale: "1" }, { scale: "1.014", offset: .22 }, { scale: "1" }], { duration: 300 });
    };
    [9700, 10050, 10350, 10600, 10800].forEach((ms) => at(ms, () => { cine.heartbeat(); buzz([30]); pulse(); }));
    at(11000, () => { k.hush(60); setHint(""); });   // 정적 (rise_drum 정점 10950 직후)

    // 꾹! 액정이 눌림
    at(11030, () => k.s("braam", { vol: 1 }));       // 정적 뒤에 시작해야 안 끊김 (11000에 hush가 먼저 돌기 때문). 정점 0.62초 → 11650
    let cracks = null;
    at(11500, () => {
      tip.getAnimations().forEach((a) => a.cancel());
      tip.animate([{ scale: ".84", filter: "blur(10px)", opacity: .85 }, { scale: "1.06 1", filter: "blur(0)", opacity: .95 }],
        { duration: 180, easing: "cubic-bezier(.7,0,1,.6)", fill: "forwards" });
      later(() => {   // 11680: 닿는 순간
        dim.remove(); stage.style.zIndex = "46";
        k.s("glass_break", { vol: 1 }); k.s("boom_wide", { vol: .85 });
        document.documentElement.animate([{ scale: "1" }, { scale: ".94" }, { scale: ".97", offset: .6 }, { scale: "1" }], { duration: 1800, easing: "ease-out" });
        btn.animate([{ scale: "1" }, { scale: "1.25 .55", offset: .12 }, { scale: "1.25 .55", offset: .6 }, { scale: "1" }], { duration: 1800, easing: "ease-out" });
        flash(); k.quake(); buzz([700]); sfx.press();
        [0, 130, 280, 460].forEach((dl, i) => later(() => k.shock(i % 2 ? "#ff5fa2" : "#ffffff", cx, cy, 1400, 59), dl));   // 손가락(58) 위, 금(60) 아래
        // 금은 손가락보다 앞(유리 쪽)에 있어야 보임. 정리 때 같이 지우지 않고 결과 화면까지 남겼다가 따로 지움
        const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); cracks = svg;
        document.body.appendChild(svg);
        svg.setAttribute("class", "crack-glass"); svg.setAttribute("width", innerWidth); svg.setAttribute("height", innerHeight);
        for (let i = 0; i < 14; i++) {
          let x = cx, y = cy, d = `M${x} ${y}`; const a = (i / 14) * Math.PI * 2 + rand(-.2, .2);
          for (let st = 0; st < 8; st++) { const len = rand(40, 110), b = a + rand(-.35, .35); x += Math.cos(b) * len; y += Math.sin(b) * len; d += ` L${x} ${y}`; }
          const p = document.createElementNS(NS, "path"); p.setAttribute("d", d);
          // 금이 한꺼번에 '짠' 나타나지 않고 가운데에서 뻗어 나감
          p.setAttribute("pathLength", "1"); p.style.strokeDasharray = "1";
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: rand(180, 320), delay: rand(0, 60), easing: "cubic-bezier(.1,.7,.3,1)", fill: "backwards" });
          svg.appendChild(p);
        }
      }, 180);
    });
    // 누르는 중: 손가락이 아주 천천히 더 꾹 눌림 (가만히 멈춰 있지 않게)
    at(11700, () => tip.animate([{ scale: "1.06 1" }, { scale: "1.1 1.02" }], { duration: 2300, easing: "ease-out", fill: "forwards" }));
    at(12300, () => k.title("화면 밖에서 누군가 버튼을 눌렀다", 2800, "high"));
    at(12500, () => k.s("glass_break", { vol: .35, rate: 1.5 }));   // 파편이 떨어지는 잔소리

    // 손가락이 물러나고 지문만 남음
    at(14000, () => {
      tip.getAnimations().forEach((a) => a.cancel());
      tip.animate([{ scale: "1.1 1.02", filter: "blur(0)", opacity: .95 }, { scale: ".2", filter: FAR, opacity: 0 }], { duration: 1400, easing: "ease-in", fill: "forwards" });
      const sm = k.div("smudge"); sm.style.left = cx + "px"; sm.style.top = cy + "px";
      k.s("whoosh_deep", { vol: .7, at: 100 });
    });
    at(15500, () => k.title("누가 눌렀냐고?", 2000, "low"));
    at(17700 - 410, () => k.s("sub_drop", { vol: .9 }));
    at(17600, () => k.div("you-dim"));   // 배경을 어둡게 눌러 글자가 또렷하게 보이도록
    at(17700, () => { k.title("당신이다.", 2300, "you"); k.s("boom_short", { vol: .9 }); buzz([150]); });
    // 끝: 어두운 막이 서서히 걷히고 → 띠가 물러남 → 결과 공개 (막이 뚝 사라지며 갑자기 환해지지 않게)
    at(19800, () => $(".you-dim") && $(".you-dim").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }));
    at(19900, () => k.barsOut());
    at(20600, () => {
      k.clean(); res();
      // "화면에 금이 갔다": 결과 화면 위에 금을 잠깐 남겼다가 걷음
      if (cracks) { const c = cracks; later(() => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, fill: "forwards" }).finished.then(() => c.remove(), () => c.remove()), 3000); }
    });
  });
}

// 전설·신화 공용 인증서 카드
let lastCert = null; // 인증서 이미지로 저장할 때 쓰는 정보
// 인증서 제목: 한국어 "당신은 / 1,000명 중 [1명]", 영어 "You are / [1] in 1,000" (big = 크게 금색으로 쓰는 부분)
function certTitle(n) {
  const N = n.toLocaleString();
  return LANG === "en" ? { l1: "You are", pre: "", big: "1", post: " in " + N } : { l1: "당신은", pre: N + "명 중 ", big: "1명", post: "" };
}
function showCert({ grade, n, seal, rank }) {
  const title = certTitle(n);
  const sheet = $("#legend .sheet");
  const badge = $("#certRank");
  badge.hidden = true;
  lastCert = { grade, title, seal, count: save.count, rank: null, date: new Date() };
  const mine = lastCert;
  if (rank) rank.then(r => {
    if (!r || !$("#legend").classList.contains("open")) return;
    if (!r.dry) mine.rank = r.n;
    $("#certNo").textContent = "No. " + String(r.n).padStart(4, "0");
    badge.innerHTML = r.dry
      ? trf("[테스트] 지금까지 {n}명 발견 · 기록 안 함", { n: r.n.toLocaleString() })
      : trf("전체 유저 중 <b>{n}</b>번째 {g} 발견자", { n: r.n.toLocaleString(), g: GRADES[grade].label });
    badge.hidden = false;
  });
  sheet.style.setProperty("--c", GRADES[grade].color);
  $("#certSub").textContent = certSubLine(grade);
  $("#certNo").textContent = "No. ----";
  $("#certTitle").innerHTML = `${title.l1}<br>${title.pre}<b>${title.big}</b>${title.post}`;
  $("#certSeal").innerHTML = seal;
  $("#legendStat").innerHTML =
    trf("<b>{c}</b>번째 누름에서<br>확률 {p}%를 뚫었습니다.", { c: save.count.toLocaleString(), p: CHANCE[grade] });
  $("#certDate").textContent = certDay(lastCert.date);
  $("#certGradeWord").textContent = trf("{g} 등급", { g: GRADES[grade].label });
  $("#legend").classList.add("open");
  cert3d.open();
}
function closeCert() {
  if (!$("#legend").classList.contains("open")) return;
  $("#legend").classList.remove("open");
  document.body.classList.remove("festival", "void");
  if (pendingMilestone) { const n = pendingMilestone; pendingMilestone = 0; later(() => celebrate(n), 300); }
}

const certDay = d => LANG === "en" ? d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
const CERT_ORG = tr("5분만 버튼확률심의위원회");
// 영어는 등급 이름이 이미 영어라 "MYTHIC GRADE"만, 한국어는 "MYTHIC GRADE · 신화 등급"
const certSubLine = (g) => LANG === "en" ? `${g.toUpperCase()} GRADE` : `${g.toUpperCase()} GRADE · ${GRADES[g].label} 등급`;

/* 📸 인증서를 고급 상장 이미지로 그려서 공유창(폰) 또는 PNG 저장(PC). 모달과 같은 방향(가로/세로) */
function drawCert(c, portrait) {
  const DW = portrait ? 794 : 1123, DH = portrait ? 1123 : 794, S = 1.6, m = portrait ? 1.05 : .86;
  const cv = document.createElement("canvas");
  cv.width = DW * S; cv.height = DH * S;
  const g = cv.getContext("2d"); g.scale(S, S);
  const GOLD = "#b8924a", NAVY = "#14213d", SERIF = LANG === "en" ? '"Cormorant Garamond","Noto Serif KR",serif' : '"Noto Serif KR","Nanum Myeongjo",serif', CG = '"Cormorant Garamond",serif';
  const bg = g.createRadialGradient(DW / 2, DH / 2, 0, DW / 2, DH / 2, Math.hypot(DW, DH) / 2);
  bg.addColorStop(0, "#fffdf6"); bg.addColorStop(1, "#f6efdc");
  g.fillStyle = bg; g.fillRect(0, 0, DW, DH);
  g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(26, 26, DW - 52, DH - 52);
  g.lineWidth = 1; g.strokeRect(40, 40, DW - 80, DH - 80);
  g.textAlign = "center"; g.textBaseline = "middle";
  const T = (txt, y, font, col, ls = "0px", x = DW / 2) => { g.font = font; g.fillStyle = col; g.letterSpacing = ls; g.fillText(txt, x + parseFloat(ls) / 2, y); g.letterSpacing = "0px"; };
  const rule = y => { const l = g.createLinearGradient(DW / 2 - 130, 0, DW / 2 + 130, 0); l.addColorStop(0, "#b8924a00"); l.addColorStop(.5, GOLD); l.addColorStop(1, "#b8924a00"); g.fillStyle = l; g.fillRect(DW / 2 - 130, y, 260, 1); };
  let y = portrait ? 120 : 70;
  T("CERTIFICATE OF DISCOVERY", y, `700 ${20 * m}px ${CG}`, GOLD, "10px");
  y += 80 * m; T(tr("상 장"), y, `900 ${76 * m}px ${SERIF}`, NAVY, LANG === "en" ? "18px" : "26px");
  y += 72 * m; T(certSubLine(c.grade), y, `500 ${22 * m}px ${CG}`, "#14213db3", "6px");
  y += 36 * m; rule(y);
  y += 56 * m; T(c.title.l1, y, `600 ${46 * m}px ${SERIF}`, NAVY);
  y += 68 * m;
  { const [p1, p2, p3] = [c.title.pre, c.title.big, c.title.post];
    g.font = `600 ${46 * m}px ${SERIF}`; const w1 = g.measureText(p1).width, w3 = g.measureText(p3).width;
    g.font = `900 ${64 * m}px ${SERIF}`; const w2 = g.measureText(p2).width;
    let x = DW / 2 - (w1 + w2 + w3) / 2; g.textAlign = "left";
    g.font = `600 ${46 * m}px ${SERIF}`; g.fillStyle = NAVY; g.fillText(p1, x, y); g.fillText(p3, x + w1 + w2, y);
    g.font = `900 ${64 * m}px ${SERIF}`; g.fillStyle = GOLD; g.fillText(p2, x + w1, y - 2 * m);
    g.textAlign = "center"; }
  y += 54 * m;
  if (c.rank) {
    const txt = trf("전체 유저 중 {n}번째 {g} 발견자", { n: c.rank.toLocaleString(), g: GRADES[c.grade].label }).replace(/<\/?b>/g, "");
    g.font = `600 ${20 * m}px ${SERIF}`; const w = g.measureText(txt).width + 36;
    g.fillStyle = NAVY; g.beginPath(); g.roundRect(DW / 2 - w / 2, y - 18 * m, w, 36 * m, 18 * m); g.fill();
    T(txt, y + 1, `600 ${20 * m}px ${SERIF}`, "#f3d98b"); y += 50 * m;
  }
  T(trf("{c}번째 누름에서", { c: c.count.toLocaleString() }), y, `400 ${20 * m}px ${SERIF}`, NAVY);
  T(trf("확률 {p}%를 뚫었습니다.", { p: CHANCE[c.grade] }), y + 34 * m, `400 ${20 * m}px ${SERIF}`, NAVY);
  y += 70 * m; rule(y);
  y += 50 * m;
  const P = [[tr("위 사람은 '누르지 마시오' 버튼을 끈질기게 눌러"), 0], [trf("{g} 등급을 발견하였기에", { g: GRADES[c.grade].label }), 1], [tr("이에 본 증서를 수여합니다."), 0]];
  P.forEach(([t, bold], i) => T(t, y + i * 36 * m, `${bold ? 700 : 400} ${19 * m}px ${SERIF}`, "#14213dd9"));
  // 하단: 번호·날짜 / 수여자 / 금박 인장
  const fy = DH - 50 - 60, sealX = DW - 90 - 60, sigY = portrait ? fy - 120 : fy - 14;
  g.textAlign = "left";
  T(c.rank ? "No. " + String(c.rank).padStart(4, "0") : "No. ----", fy + 14, `500 20px ${CG}`, GOLD, "4px", 90);
  g.textAlign = "left"; T(certDay(c.date), fy + 40, `400 16px ${SERIF}`, NAVY, "0px", 90);
  g.textAlign = "center";
  T(CERT_ORG, sigY - 8, `900 ${22 * (portrait ? 1.1 : 1)}px ${SERIF}`, NAVY, "3px", DW / 2);
  g.fillStyle = NAVY; g.fillRect(DW / 2 - 120, sigY + 12, 240, 1);
  T(tr("위 원 장"), sigY + 36, `400 16px ${SERIF}`, NAVY, "4px", DW / 2);
  g.save(); g.shadowColor = "#0004"; g.shadowBlur = 10; g.shadowOffsetY = 4;
  const sg = g.createRadialGradient(sealX - 20, fy - 22, 4, sealX, fy, 62); sg.addColorStop(0, "#f3d98b"); sg.addColorStop(.6, GOLD); sg.addColorStop(1, "#8a6a2c");
  g.fillStyle = sg; g.beginPath(); g.arc(sealX, fy, 60, 0, Math.PI * 2); g.fill(); g.restore();
  g.strokeStyle = "#fff6"; g.lineWidth = 3; g.beginPath(); g.arc(sealX, fy, 56, 0, Math.PI * 2); g.stroke();
  c.seal.split(/<br\s*\/?>/).forEach((t, i, a) => T(t, fy + (i - (a.length - 1) / 2) * 29, `900 22px ${SERIF}`, "#fff8e0", "0px", sealX));
  T(tr("누르지 마시오") + "  ·  5bunman.kr/dont-push", DH - 52, `400 12px ${SERIF}`, "#14213d80");
  return new Promise(r => cv.toBlob(r, "image/png"));
}
async function shareCert() {
  if (!lastCert) return;
  const btn = $("#legendClose");
  btn.disabled = true;
  try {
    await Promise.all(['900 76px "Noto Serif KR"', '600 46px "Noto Serif KR"', '400 20px "Noto Serif KR"', '700 20px "Cormorant Garamond"', '600 46px "Cormorant Garamond"', '400 20px "Cormorant Garamond"']
      .map(f => document.fonts.load(f, "상장가나다1명ABC").catch(() => 0)));
    const blob = await drawCert(lastCert, $("#legend .sheet").classList.contains("portrait"));
    const name = `dont-push_${lastCert.grade}_certificate.png`;
    const file = new File([blob], name, { type: "image/png" });
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: tr("누르지 마시오 인증서"),
        text: trf("나 {g} 뽑음", { g: GRADES[lastCert.grade].label }) + (lastCert.rank ? trf(" (전체 {n}번째)", { n: lastCert.rank }) : "") + ` → ${location.origin}${location.pathname}` });
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
      later(() => URL.revokeObjectURL(a.href), 2000);
      btn.textContent = tr("저장 완료!"); later(() => (btn.textContent = tr("인증서 저장하기")), 1800);
    }
  } catch (e) { /* 공유창 취소 등 */ }
  btn.disabled = false;
}
$("#legendClose").onclick = shareCert;
$("#legendX").onclick = closeCert;


/* 🎴 인증서 3D 카드: 드래그로 돌리기·두 번 탭하면 뒤집기·휠 확대. 움직일 때만 그림 (가볍게) */
const cert3d = (() => {
  const rot = $("#crot"), sheet = $("#legend .sheet"), shines = [...document.querySelectorAll("#legend .shine")];
  let rx = -6, ry = -10, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, tgt = null, run = false, zoom = 1, base = 1, tapT = 0, moved = 0;
  const W = () => (sheet.classList.contains("portrait") ? 794 : 1123), H = () => (sheet.classList.contains("portrait") ? 1123 : 794);
  function fit() {
    sheet.classList.toggle("portrait", innerWidth < innerHeight);
    const sh = innerHeight - 150;
    sheet.style.setProperty("--sh", sh + "px");
    base = Math.min(1, (innerWidth - 40) / W(), (sh - 30) / H());
    kick();
  }
  function draw() {
    rot.style.transform = `translateZ(0) scale(${base * zoom}) rotateX(${rx}deg) rotateY(${ry}deg)`;
    const sx = Math.sin(ry * Math.PI / 180) * 30 + "%";
    for (const e of shines) e.style.setProperty("--sx", sx);
  }
  function step() {
    if (tgt !== null) { ry += (tgt - ry) * .15; if (Math.abs(tgt - ry) < .3) { ry = tgt; tgt = null; } }
    else if (!drag) { ry += vy; rx += vx; vy *= .93; vx *= .93; rx += (-6 - rx) * .04; }
    rx = Math.max(-60, Math.min(60, rx)); draw();
    const idle = !drag && tgt === null && Math.abs(vy) < .05 && Math.abs(vx) < .05 && Math.abs(rx + 6) < .2;
    if (idle) run = false; else requestAnimationFrame(step);
  }
  function kick() { if (!run) { run = true; requestAnimationFrame(step); } }
  rot.addEventListener("pointerdown", e => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; tgt = null; rot.setPointerCapture(e.pointerId); kick(); });
  rot.addEventListener("pointermove", e => {
    if (!drag) return;
    vy = (e.clientX - lx) * .35; vx = -(e.clientY - ly) * .25; moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
    ry += vy; rx += vx; lx = e.clientX; ly = e.clientY;
  });
  rot.addEventListener("pointerup", () => {
    drag = false;
    if (moved < 8) { const n = Date.now(); if (n - tapT < 350) { tgt = (Math.round(ry / 180) + 1) * 180; tapT = 0; } else tapT = n; }
    kick();
  });
  addEventListener("wheel", e => { if ($("#legend").classList.contains("open")) { zoom = Math.max(.5, Math.min(1.6, zoom * (e.deltaY < 0 ? 1.06 : .94))); kick(); } }, { passive: true });
  addEventListener("resize", () => { if ($("#legend").classList.contains("open")) fit(); });
  return { open() { rx = -6; ry = -10; vx = vy = 0; tgt = null; zoom = 1; fit(); } };
})();
