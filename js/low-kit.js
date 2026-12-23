// 고급·레어 연출이 같이 쓰는 틀 (고급: shows-uncommon.js, 레어: shows-rare.js)
// 필요: tools.js(fxKit), myth-gl.js(mgEngine), shows.js(showPage, SH_COMMON)  ·  이름은 전부 low / LOW / LO_ 로 시작
//
// 등급마다 규모가 다르다 (새로 만들 때 지킬 것)
//   고급 2~3초: 버튼(과 패널)이 진짜 물건처럼 변함. 누르기를 막지 않음 → 도중에 다시 누르면 바로 치우고 다음으로
//   레어 3.5~5초: 화면에 사건이 하나 터지고 조명도 바뀜. 하이라이트까지만 잠금 (k.free()로 풀어 줌)
//   에픽부터는 장소가 바뀜 (shows.js)
//
//   run: () => lowRun(함수)            고급
//   run: () => lowRun(함수, true)      레어. Promise를 돌려줌
//   k.loop((t, dt) => …)  매 프레임   ·  k.cv() 2D 그림판   ·  나머지 k.*는 fxKit과 같음 (끝나면 알아서 치움)

/* =========================================================
   틀
   ========================================================= */
let lowNow = null;                                // 지금 도는 고급·레어를 바로 치우는 함수 (main.js가 다음 이벤트 전에 부름)
function lowStop() { if (lowNow) lowNow(); }
function lowRun(build, lock = false, maxMs = 16000) {
  lowStop();
  let open; const locked = new Promise((r) => { open = r; });
  const k = fxKit(); let over = false;
  k.free = open;                                  // 여기서부터는 다시 눌러도 됨 (연출은 계속)
  k.end = () => { if (over) return; over = true; clearTimeout(guard); if (lowNow === k.end) lowNow = null; k.clean(); open(); };
  k.over = () => over;
  const guard = setTimeout(k.end, maxMs);
  // 매 프레임 f(지난 초, 이번 프레임 길이). 탭을 숨겼다 돌아와도 한 번에 크게 튀지 않게 길이를 자름
  k.loop = (f) => {
    const T0 = performance.now(); let last = 0, id;
    const step = () => { if (over) return; const t = (performance.now() - T0) / 1000, dt = Math.min(.05, t - last); last = t; try { f(t, dt); } catch (e) { console.error(e); k.end(); return; } id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); k.on(() => cancelAnimationFrame(id));
  };
  // 화면 전체 2D 그림판. g는 CSS 픽셀 좌표로 그림
  k.cv = (z = 40) => {
    const c = document.createElement("canvas"), s = Math.min(devicePixelRatio, PHONE ? 1.75 : 2), g = c.getContext("2d");
    c.className = "low-cv"; c.width = innerWidth * s; c.height = innerHeight * s; c.style.zIndex = z; g.scale(s, s);
    g.clear = () => g.clearRect(0, 0, innerWidth, innerHeight); k.add(c); return g;
  };
  lowNow = k.end;
  try { build(k); } catch (e) { console.error(e); k.end(); }
  if (lock) return locked;
}

const lowCss = (el, o) => { for (const p in o) p.startsWith("--") ? el.style.setProperty(p, o[p]) : (el.style[p] = o[p]); return el; };   // --변수까지 넣는 스타일

/* ---------- 등급 등장: 고급 = 초록 고리(기다리지 않음), 레어 = 파란 파동 0.34초 ---------- */
function lowPulse(grade) {
  const rare = grade === "rare", B = lowBtn(), D = rare ? 620 : 460, c = rare ? "60,130,255" : "70,190,95";
  const el = (cls, style, kf, o) => { const d = document.createElement("div"); d.className = cls; lowCss(d, { left: B.x + "px", top: B.y + "px", ...style }); document.body.appendChild(d); d.animate(kf, { fill: "forwards", ...o }).finished.then(() => d.remove(), () => d.remove()); };
  const size = B.r * 2 + "px";
  el("low-ring", { width: size, height: size, "--c": c }, [{ scale: ".9", opacity: rare ? 1 : .85 }, { scale: rare ? "3.4" : "1.85", opacity: 0 }], { duration: D, easing: "cubic-bezier(.1,.7,.3,1)" });
  if (!rare) return Promise.resolve();
  el("low-ring thin", { width: size, height: size, "--c": "190,220,255" }, [{ scale: ".9", opacity: 1 }, { scale: "2.5", opacity: 0 }], { duration: 480, delay: 90, easing: "cubic-bezier(.1,.7,.3,1)" });
  for (let i = 0; i < 12; i++) {                                                // 짧은 빛줄기
    const a = i / 12 * 360 + rand(-8, 8), d = B.r * rand(1.5, 2.5);
    el("low-ray", { "--c": c, height: rand(18, 42) + "px" }, [{ transform: `rotate(${a}deg) translateY(${-B.r}px) scaleY(.3)`, opacity: 1 }, { transform: `rotate(${a}deg) translateY(${-d}px) scaleY(1)`, opacity: 0 }], { duration: rand(320, 520), easing: "ease-out" });
  }
  btn.animate([{ scale: "1" }, { scale: ".93", offset: .3 }, { scale: "1.07", offset: .6 }, { scale: "1" }], { duration: 340, easing: "ease-out" });
  noiseF(.3, { type: "bandpass", freq: 700, to: 3000, vol: .14 }); tone(520, .28, { type: "triangle", vol: .09, slide: 1.5 }); buzz([15, 20, 25]);
  return new Promise((r) => later(r, 340));
}

/* =========================================================
   자리와 그림
   ========================================================= */
// 버튼이 가만히 있을 때의 자리. 누르는 순간엔 버튼이 찌그러져 있어서 받침을 기준으로 잼
function lowBtn() { const r = panel.querySelector(".housing").getBoundingClientRect(), R = btn.offsetWidth / 2; return { x: r.left + r.width / 2, y: r.top + r.height / 2 - 8, r: R, hr: r.width / 2 }; }
const lowRect = () => panel.getBoundingClientRect();
// 버튼만 그린 그림 (한 변이 버튼 반지름의 2.6배, 바탕 투명). lines = 글씨 줄들, null이면 글씨 없음
function lowBtnPic(lines) {
  const S = 512, cv = document.createElement("canvas"), g = cv.getContext("2d"), B = lowBtn(), R = B.r; cv.width = cv.height = S;
  g.scale(S / (2.6 * R), S / (2.6 * R)); g.translate(1.3 * R, 1.3 * R);
  const dot = (y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, y, r, 0, 7); g.fill(); };
  dot(8, R, "#1a1a1a"); dot(0, R, "#1a1a1a"); dot(0, R - 3, "#9e2210"); g.save(); g.beginPath(); g.arc(0, 0, R - 3, 0, 7); g.clip(); dot(-10, R - 3, "#e03a1e"); g.restore();
  const w = R * 2 - 6; g.save(); g.translate(-R + 3 + w * .29, -R + 3 + w * .19); g.rotate(-Math.PI / 6); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(0, 0, w * .09, w * .05, 0, 0, 7); g.fill(); g.restore();
  if (lines) lowText(g, lines, 0, 0, R * .26, "#fff");
  return cv;
}
// 가운데 정렬 글씨 여러 줄 (버튼과 같은 글꼴)
function lowText(g, lines, x, y, size, color, lh = 1.15) {
  g.font = `${size}px "Galmuri11","Do Hyeon",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * lh));
}
const lowLabel = () => BTN_LABEL.split("<br>");
// SVG 소품을 화면에 놓음. (x, y) = 가운데
function lowSvg(k, w, h, box, body, x, y, z = 41) {
  const d = k.div("low-prop", `<svg viewBox="${box}" width="${w}" height="${h}">${body}</svg>`);
  Object.assign(d.style, { left: x - w / 2 + "px", top: y - h / 2 + "px", width: w + "px", height: h + "px", zIndex: z });
  return d;
}
// 용수철처럼 목표로 따라가는 값
function lowSpring(x = 0, { k = 180, c = 14 } = {}) { const s = { x, v: 0, to: x, step(dt) { s.v += ((s.to - s.x) * k - s.v * c) * dt; s.x += s.v * dt; return s.x; } }; return s; }
const lowEase = (p) => 1 - Math.pow(1 - mgCl(p), 3);
const lowBack = (p, s = 1.9) => { p = mgCl(p) - 1; return p * p * ((s + 1) * p + s) + 1; };      // 살짝 넘쳤다 돌아옴
// 화면에 잠깐 뜨는 말
const lowCap = (k, text, y, ms = 1000, size = 34) => { const e = shCap(k, text, y, ms, size); e.classList.add("low-cap"); return e; };

// 화면 위에 뜨는 하얀 말풍선 (어두운 막 위에서도 보임). y = 화면 px
const lowSay = (k, text, y, ms = 1000, x = innerWidth / 2) => { const e = k.div("low-say", tr(text)); Object.assign(e.style, { left: x + "px", top: y + "px" }); k.at(ms, () => e.remove()); return e; };

/* ---------- 부딪히고 쌓이는 공 (이모지 비, 피냐타 사탕) ----------
   a = {x, y, vx, vy, r, rot, w}. boxes = 막는 네모들, floor = 바닥 y (null이면 없음) */
function lowPhysics(list, dt, { g = 2200, boxes = [], floor = null, bounce = .35 } = {}) {
  const n = 2; dt /= n;
  for (let s = 0; s < n; s++) {
    for (const a of list) {
      if (a.rest) continue;
      a.vy += g * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.w * dt;
      for (const b of boxes) {                                                 // 네모의 가장 가까운 점으로 밀어냄
        const cx = mgCl(a.x, b.l, b.r), cy = mgCl(a.y, b.t, b.b), dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy);
        if (d >= a.r) continue;
        if (d === 0) { a.y = b.t - a.r; a.vy = -Math.abs(a.vy) * bounce; continue; }
        const nx = dx / d, ny = dy / d, vn = a.vx * nx + a.vy * ny; a.x = cx + nx * a.r; a.y = cy + ny * a.r;
        if (vn < 0) { a.vx -= (1 + bounce) * vn * nx; a.vy -= (1 + bounce) * vn * ny; a.hit = Math.max(a.hit || 0, -vn); }
        a.vx *= 1 - 2.2 * dt; a.w = mgMix(a.w, a.vx / a.r, .2);
      }
      if (floor !== null && a.y > floor - a.r) { a.y = floor - a.r; if (a.vy > 0) { a.hit = Math.max(a.hit || 0, a.vy); a.vy *= -bounce; } a.vx *= 1 - 3 * dt; a.w = mgMix(a.w, a.vx / a.r, .3); }
    }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, R = (a.r + b.r) * .92, d2 = dx * dx + dy * dy; if (d2 >= R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, p = (R - d) * .5; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = v * .6; a.vx += q * nx; a.vy += q * ny; b.vx -= q * nx; b.vy -= q * ny; }
    }
  }
}

/* =========================================================
   WebGL: 엔진 하나를 고급·레어가 전부 같이 씀 (자주 나오므로 매번 만들고 버리지 않음)
   장면은 LOW.scenes에 넣어 두고 쓸 때 하나씩 만듦. 레어는 룰렛 동안(prep), 고급은 한가할 때 미리.
   ========================================================= */
const LOW = mgEngine("고급·레어", null, {}, { lazy: true });
const lowPrep = (...keys) => () => LOW.need(...keys);
// keys = 쓸 장면들, setup = 텍스처 준비, frame(t) = [장면, 유니폼] 목록 (null이면 걷음). 못 쓰는 기기면 false
function lowGL(k, keys, setup, frame, z = 52) {
  if (!LOW.open(setup, keys)) return false;
  const T0 = performance.now(), cv = LOW.canvas; LOW.on = true;
  k.on(() => { LOW.stop(); LOW.on = false; cv.remove(); cv.width = cv.height = 8; });
  LOW.run(k, () => (performance.now() - T0) / 1000, (t) => { if (k.over()) return null; const l = frame(t); if (!l) { LOW.stop(); cv.remove(); } return l; });
  cv.style.zIndex = z;
  return true;
}
// 고급은 룰렛이 없어서 누르는 순간 바로 나와야 함 → 첫 화면이 뜬 뒤 한가할 때 하나씩 만들어 둠
function lowWarm(keys) {
  const idle = window.requestIdleCallback || ((f) => later(f, 200));
  const next = () => { if (!keys.length) return; if (LOW.on || busy || document.hidden) return later(next, 1500);
    const key = keys.shift(); LOW.need(key); later(() => { if (!LOW.on && LOW.gl) LOW.open(() => true, [key]); idle(next); }, 350); };
  later(() => idle(next), 3500);
}

// 버튼 위에 덧그리는 장면 (바탕 투명, 아래 진짜 화면이 비침). q = 버튼 반지름을 1로 본 좌표
const LO_OVER = MG_HEAD + `
uniform vec3 uB; uniform sampler2D uTx;
vec4 btx(vec2 q){ vec2 u=q/2.6+.5; u.y=1.-u.y; vec2 e=step(vec2(0.),u)*step(u,vec2(1.)); return texture2D(uTx,u)*e.x*e.y; }
float ink(vec2 q){ vec4 c=btx(q); return smoothstep(.55,.9,min(c.g,c.b))*c.a; }                // 하얀 글씨 자리
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
vec4 over(vec4 a,vec4 b){ return a+b*(1.-a.a); }                                               // a가 위 (둘 다 알파를 곱한 색)
`;
const lowOverU = () => { const B = lowBtn(), c = mgUv(B.x, B.y); return { uB: [c[0], c[1], B.r / mgHalf()] }; };
// 진짜 버튼을 숨기고 그림으로 대신함 (누르기는 그대로 됨)
function lowHide(k) { btn.style.opacity = 0; k.on(() => { btn.style.opacity = ""; }); }
