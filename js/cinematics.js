// 전설·신화 등장 연출, 폭죽(canvas-confetti / 직접 그리는 파편), 인증서 모달
// 필요: tools.js, audio.js, leds.js  ·  main.js의 save, pendingMilestone, celebrate를 실행 중에 씀

/* =========================================================
   👑 전설 · 신화 전용 등장 연출
   ========================================================= */
function flash() { const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f); later(() => f.remove(), 900); }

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
      document.body.classList.remove("quake", "tremor");
      btn.innerHTML = BTN_LABEL; btn.classList.remove("dim", "awake"); btn.style.filter = "";
      setHint("");
    },
  };
  return kit;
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
