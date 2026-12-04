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
      btn.innerHTML = `<span class="wake">깨어<br>났다</span>`;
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
      g = div("gold-btn", "누르지<br>마시오");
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
    at(10800, () => { div("gold-name", "최초의 버튼"); sfx.press(); });
    at(11400, () => { div("gold-say", "…네가 나를 깨웠구나"); sfx.wake(); });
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
        btn.innerHTML = "누르지<br>마시오"; btn.classList.remove("awake", "dim");
        document.body.classList.remove("quake", "tremor");
      });
    });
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
  }), 2100);
}

// 신화 결과 공개: 어두운 배경 + 신화 도장 + 폭죽 + 인증서 (영화 연출이 끝난 뒤 부름)
function mythic() {
  document.body.classList.add("void");
  stamp("신화", "var(--mythic)"); snd("stamp");
  fireworks(16, ["#c2185b", "#ff5fa2", "#ffffff", "#00e5ff", "#f6c22b"]);
  emojiRain("💎", 15);
  setTimeout(() => showCert({
    grade: "mythic", title: "당신은<br>10,000명 중 1명", seal: "신화<br>인증",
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
  const kit = {
    at, add, div,
    // 영화관 위아래 검은 띠
    bars() { kit.lb = [div("lb lb-top"), div("lb lb-bot")]; },
    barsOut() { (kit.lb || []).forEach((b) => b.classList.add("out")); },
    // 가운데 자막 (cls: "low" 아래쪽 작게, "huge" 제목 크게)
    title(html, ms = 2200, cls = "") { const t = div("title-card " + cls, html); t.style.animationDuration = ms + "ms"; later(() => t.remove(), ms); return t; },
    // 충격파 고리
    shock(color = "#fff", x, y, ms = 900) {
      const r = btn.getBoundingClientRect();
      const s = div("shock"); s.style.left = (x ?? r.left + r.width / 2) + "px"; s.style.top = (y ?? r.top + r.height / 2) + "px";
      s.style.borderColor = color; s.style.animationDuration = ms + "ms"; later(() => s.remove(), ms);
    },
    quake() { document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); },
    center() { const r = btn.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
    clean() {
      timers.forEach(clearTimeout); layers.forEach((el) => el.remove());
      $("#stage").style.zIndex = "1"; $("#stage").style.visibility = "";
      document.body.classList.remove("quake", "glitch", "tremor");
      btn.innerHTML = "누르지<br>마시오"; btn.classList.remove("dim", "awake"); btn.style.filter = "";
      setHint("");
    },
  };
  return kit;
}

// 신화 1 · 세계 오류: 터미널 경고 → 현실이 찢어짐 → 정적 → 재부팅 카운트다운 → 복구
function mythGlitch() {
  return new Promise((res) => {
    const k = cineKit(), { at } = k;
    const black = k.div("m-black");
    const term = k.div("terminal");
    const lines = ["> 비정상 입력 감지", `> 누른 횟수: ${save.count.toLocaleString()}`, "> 경고: 버튼이 현실 밖으로 나가려 합니다", "> reality.exe 응답 없음…"];
    let typed = "";
    lines.forEach((ln, i) => at(300 + i * 750, () => {
      const keys = snd("typing", { vol: .45 });
      [...ln].forEach((ch, j) => later(() => { typed += ch; term.textContent = typed + "█"; }, j * 22));
      later(() => { typed += "\n"; keys.stop(); }, ln.length * 22 + 40);
      tone(1200, .05, { vol: .05 });
    }));

    // 2막: 현실이 찢어짐
    let tearT;
    at(3500, () => {
      term.remove(); black.remove();
      document.body.classList.add("glitch");
      snd("m_scramble"); snd("m_scramble", { at: 900, rate: .8 }); snd("m_glitch", { at: 1700 });
      cine.rumble(3, .7); buzz([40, 30, 40, 30, 40, 30, 200]);
      const tears = Array.from({ length: 9 }, () => k.div("tear"));
      const junk = "█▓▒░#@$%&?!";
      tearT = setInterval(() => {
        tears.forEach((t) => { t.style.top = rand(0, 100) + "vh"; t.style.height = rand(1, 9) + "vh"; t.style.translate = rand(-30, 30) + "px 0"; t.style.display = Math.random() < .7 ? "block" : "none"; });
        btn.innerHTML = [0, 0, 0, 0].map(() => pick([...junk])).join("") + "<br>" + [0, 0, 0].map(() => pick([...junk])).join("");
        setHint(pick(["ERR0R", "NULL", "현실 없음", "0x0000DEAD", "버튼.버튼.버튼", "Ⓔⓡⓡⓞⓡ"]));
        if (Math.random() < .25) noise(.06, { vol: .25, hp: 2000 });
      }, 70);
    });

    // 3막: 뚝. 정적 → 재부팅
    at(6600, () => {
      clearInterval(tearT); document.body.classList.remove("glitch");
      document.querySelectorAll(".tear").forEach((t) => t.remove());
      sndStopAll(); cine.powerDown();
      k.div("m-black");
      setHint(""); btn.innerHTML = "";
    });
    at(7400, () => k.title("현실을 재부팅합니다", 1500, "mono"));
    at(8600, () => cine.riser(3.4));
    ["3", "2", "1"].forEach((n, i) => at(9000 + i * 1000, () => { k.title(n, 950, "huge"); cine.heartbeat(); buzz([60]); }));

    // 4막: 복구
    at(12000, () => {
      document.querySelectorAll(".m-black").forEach((b) => b.remove());
      flash(); cine.impact(1.5); k.quake(); buzz([400]);
      const [x, y] = k.center();
      k.shock("#00e5ff", x, y, 1100); later(() => k.shock("#ff5fa2", x, y, 1300), 120);
      burst(x, y, ["#c2185b", "#00e5ff", "#76ff03", "#ffffff"], 160, [3, 12], 5, [50, 100]);
      $(".panel").animate([{ scale: ".02", filter: "blur(12px) contrast(3)" }, { scale: "1.08", filter: "blur(0) contrast(1)", offset: .7 }, { scale: "1", filter: "none" }],
        { duration: 900, easing: "steps(9, end)" });
      btn.innerHTML = "누르지<br>마시오";
      k.title("SYSTEM RESTORED", 2000, "low mono");
    });
    at(13800, () => { k.clean(); res(); });
  });
}

// 신화 2 · 태초의 버튼: 암흑 속 한 점 → 심장 박동 → 빅뱅 → 은하 → 버튼 탄생
function mythBigBang() {
  return new Promise((res) => {
    const k = cineKit(), { at } = k, stage = $("#stage");
    k.div("m-black"); k.bars();
    cine.drone(13, [41.2, 61.7, 82.4, 123.5], .06);
    at(700, () => k.title("태초에,", 2000));
    at(2900, () => k.title("버튼이 있었다", 2200));
    const dot = k.div("singularity");
    [1500, 2700, 3600, 4300, 4800, 5150, 5400, 5600].forEach((ms, i) => at(ms, () => {
      cine.heartbeat(); buzz([30]);
      dot.animate([{ scale: 1 + i * .5 }, { scale: 1.6 + i * .7 }, { scale: 1 + i * .5 }], { duration: 260, fill: "forwards" });
    }));
    at(5000, () => cine.riser(1.1));
    at(5750, () => dot.animate([{ scale: 6 }, { scale: 0 }], { duration: 350, easing: "cubic-bezier(.7,0,1,.5)", fill: "forwards" }));

    // 빅뱅
    at(6100, () => {
      dot.remove(); flash(); flash();
      cine.impact(1.6); cine.thunder(.8); k.quake(); buzz([500]);
      const [x, y] = [innerWidth / 2, innerHeight / 2];
      [0, 150, 320].forEach((d, i) => later(() => k.shock(["#fff", "#ffd27a", "#ff5fa2"][i], x, y, 1400), d));
      burst(x, y, ["#ffffff", "#ffd27a", "#ff5fa2", "#7ad3ff", "#b388ff"], 320, [2, 16], 4, [60, 140]);
      k.div("galaxy");
      ["🪐", "🌍", "🌕", "☄️", "⭐", "🌑", "🌟"].forEach((p, i) => {
        const el = k.div("planet", p), a = (i / 7) * Math.PI * 2 + rand(-.3, .3), dist = Math.max(innerWidth, innerHeight) * .75;
        el.animate([{ translate: "-50% -50%", scale: 0 }, { translate: `calc(-50% + ${Math.cos(a) * dist}px) calc(-50% + ${Math.sin(a) * dist}px)`, scale: 3.2 }],
          { duration: rand(2000, 3200), delay: i * 90, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" });
      });
    });

    // 버튼 탄생
    at(8600, () => {
      stage.style.zIndex = "46";
      $(".panel").animate([{ scale: "0", rotate: "-540deg", filter: "brightness(6) blur(8px)" }, { scale: "1.1", rotate: "0deg", filter: "brightness(1.6) blur(0)", offset: .8 }, { scale: "1", rotate: "0deg", filter: "none" }],
        { duration: 1800, easing: "cubic-bezier(.2,.7,.3,1)" });
      tone(523, 2.6, { type: "triangle", vol: .08, at: .4, hold: true }); tone(659, 2.6, { type: "triangle", vol: .07, at: .55, hold: true });
      tone(784, 2.6, { type: "triangle", vol: .07, at: .7, hold: true }); tone(1047, 2.4, { type: "sine", vol: .06, at: .9, hold: true });
    });
    at(10500, () => { cine.impact(.8); k.shock("#ffd27a"); k.title("THE BUTTON", 3000, "huge"); });
    at(11300, () => k.title("10,000명 중 1명만 목격한 탄생", 2400, "low"));
    at(13600, () => { k.barsOut(); });
    at(14200, () => { k.clean(); res(); });
  });
}

// 신화 3 · 화면 밖의 손가락: 화면 너머에서 거대한 손가락이 다가와 액정을 꾹 → 금·지문 → "당신이다"
function mythGodHand() {
  return new Promise((res) => {
    const k = cineKit(), { at } = k, stage = $("#stage");
    const dim = k.div("m-black"); dim.style.opacity = ".6";
    k.bars(); cine.rumble(5.5, .55); setHint("…누군가 보고 있다");
    at(900, () => k.title("화면 너머에서 무언가 다가온다", 2600, "low"));

    // 손가락 끝이 렌즈 쪽으로 다가옴 (처음엔 흐릿)
    const [cx, cy] = k.center();
    const tip = k.div("fingertip");
    tip.style.left = cx + "px"; tip.style.top = cy + "px";
    at(1500, () => {
      cine.drone(6, [49, 73.4, 98, 146.8], .06);
      tip.animate([{ scale: ".12", filter: "blur(40px)", opacity: 0 }, { scale: ".9", filter: "blur(16px)", opacity: .85 }],
        { duration: 4000, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
      [2200, 3300, 4100, 4700, 5100].forEach((ms) => later(() => { cine.heartbeat(); buzz([30]); }, ms - 1500));
    });
    at(4600, () => { setHint(""); cine.riser(1); });

    // 꾹! 액정이 눌림
    at(5600, () => {
      tip.getAnimations().forEach((a) => a.cancel());
      tip.animate([{ scale: ".9", filter: "blur(16px)", opacity: .85 }, { scale: "1.06 1", filter: "blur(0)", opacity: .92 }],
        { duration: 180, easing: "cubic-bezier(.7,0,1,.6)", fill: "forwards" });
      later(() => {
        dim.remove(); stage.style.zIndex = "46";
        document.documentElement.animate([{ scale: "1" }, { scale: ".95" }, { scale: ".97", offset: .6 }, { scale: "1" }], { duration: 1600, easing: "ease-out" });
        btn.animate([{ scale: "1" }, { scale: "1.25 .55", offset: .12 }, { scale: "1.25 .55", offset: .6 }, { scale: "1" }], { duration: 1600, easing: "ease-out" });
        flash(); cine.impact(1.8); noise(.4, { vol: .5, hp: 2500 }); k.quake(); buzz([600]); sfx.press();
        [0, 130, 280].forEach((dl, i) => later(() => k.shock(i % 2 ? "#ff5fa2" : "#ffffff", cx, cy, 1300), dl));
        // 액정 금
        const NS = "http://www.w3.org/2000/svg", svg = k.add(document.createElementNS(NS, "svg"));
        svg.setAttribute("class", "crack-glass"); svg.setAttribute("width", innerWidth); svg.setAttribute("height", innerHeight);
        for (let i = 0; i < 13; i++) {
          let x = cx, y = cy, d = `M${x} ${y}`; const a = (i / 13) * Math.PI * 2 + rand(-.2, .2);
          for (let st = 0; st < 7; st++) { const len = rand(40, 110), b = a + rand(-.35, .35); x += Math.cos(b) * len; y += Math.sin(b) * len; d += ` L${x} ${y}`; }
          const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); svg.appendChild(p);
        }
      }, 170);
    });
    at(6500, () => k.title("화면 밖에서 누군가 버튼을 눌렀다", 2600, "high"));

    // 손가락이 물러나고 지문만 남음
    at(8800, () => {
      tip.getAnimations().forEach((a) => a.cancel());
      tip.animate([{ scale: "1.06 1", filter: "blur(0)", opacity: .92 }, { scale: ".2", filter: "blur(40px)", opacity: 0 }], { duration: 1300, easing: "ease-in", fill: "forwards" });
      const sm = k.div("smudge"); sm.style.left = cx + "px"; sm.style.top = cy + "px";
      noiseF(1, { type: "lowpass", freq: 1500, to: 200, vol: .2 });
    });
    at(10000, () => k.title("누가 눌렀냐고?", 1800, "low"));
    at(11900, () => { k.title("당신이다.", 2000, "huge"); cine.impact(.9); buzz([120]); });
    at(13600, () => k.barsOut());
    at(14200, () => { k.clean(); res(); });
  });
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
function closeCert() {
  if (!$("#legend").classList.contains("open")) return;
  $("#legend").classList.remove("open");
  document.body.classList.remove("festival", "void");
  if (pendingMilestone) { const n = pendingMilestone; pendingMilestone = 0; later(() => celebrate(n), 300); }
}
$("#legendClose").onclick = closeCert;
$("#legendX").onclick = closeCert;
