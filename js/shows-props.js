// 직접 그린 소품으로 꾸민 에픽·유니크 이벤트 (2D 캔버스). 도구는 js/props.js, 부르는 곳은 events/epic.js·unique.js
const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const beatAt = (t, bpm) => Math.pow(1 - (t * bpm / 60) % 1, 2);
const DISCO_RGB = ["255,80,160", "255,196,50", "0,214,255", "150,240,90", "176,110,255"];

/* 🪩 디스코 (5.5초): 불이 꺼지고 미러볼 빛 점이 벽을 돎. 꼬마 버튼들이 춤춤 */
function discoShow(k) {
  const m = k.snd("disco", { vol: .8 }), N = 16, dots = [], tiles = [];
  for (let r = -4; r <= 5; r++) for (let i = 0; i < N; i++) dots.push([(i + (r % 2 ? .5 : 0)) / N * Math.PI * 2, r / 5, (i * 3 + r * 7 + 50) % 5]);
  for (let r = 0; r < 14; r++) { const n = Math.max(5, Math.round(Math.sin((r + .5) / 14 * Math.PI) * 30)); for (let i = 0; i < n; i++) tiles.push([(r + .5) / 14 * Math.PI, i / n * Math.PI * 2, n, rand(.5, 1)]); }
  fxStage(k, 44, (g, t, W, H) => {
    const on = ease(0, .4, t) * (1 - ease(5, 5.45, t)), M = Math.min(W, H), [bx, by] = btnCenter(), bt = beatAt(t, 120), R = M * .10, down = ease(.05, .7, t) * (1 - ease(4.85, 5.35, t)), X = W / 2, Y = -R * 1.5 + down * (H * .035 + R * 2.4), beat = Math.floor(t * 2);
    litRoom(g, W, H, "9,4,28", .84 * on);
    const c1 = DISCO_RGB[beat % 5]; pool(g, bx, by, M * .62, M * .62, c1, on * (.72 + .28 * bt), .42);
    // 바닥: 원근 타일
    const fy = H * .80, rows = 4, cols = W < 600 ? 8 : 14;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const p = (q) => Math.pow(q / rows, 1.5), y0 = fy + (H - fy) * p(r), y1 = fy + (H - fy) * p(r + 1), s = (y) => 1 + (y - fy) / (H - fy) * .9, x = (q, y) => W / 2 + (q / cols - .5) * W * 1.15 * s(y), v = .5 + .5 * Math.sin(c * 1.1 + r * 2.3 - t * 7.5), rgb = DISCO_RGB[(c * 2 + r * 3 + beat) % 5];
      g.beginPath(); g.moveTo(x(c, y0), y0); g.lineTo(x(c + 1, y0), y0); g.lineTo(x(c + 1, y1), y1); g.lineTo(x(c, y1), y1); g.closePath(); g.fillStyle = `rgba(14,8,34,${on})`; g.fill(); g.fillStyle = `rgba(${rgb},${on * (.18 + .75 * v * v)})`; g.fill(); g.strokeStyle = `rgba(6,2,18,${on})`; g.lineWidth = 3; g.stroke(); }
    // 미러볼이 뿌리는 빛 점
    for (const [az, la, ci] of dots) { const a = az + t * .75, c = Math.cos(a); if (c < .16) continue; const x = X + Math.tan(a) * W * .34, y = Y + la / c * H * .55 + H * .12; if (x < -60 || x > W + 60 || y < 0 || y > H) continue; const s = M * .030, sx = s / Math.max(.35, c); pool(g, x, y, sx * 1.4, s * 1.4, DISCO_RGB[ci], on * down * .95, .85); }
    for (let i = 0; i < 4; i++) { const a = Math.sin(t * 1.9 + i * 1.7) * .5 + (i - 1.5) * .28; beam(g, X, Y, X + Math.sin(a) * H * 1.3, Y + Math.cos(a) * H * 1.15, R * .25, M * .13, DISCO_RGB[(i + beat) % 5], on * down * .75); }
    // 춤추는 꼬마 버튼
    const n = W < 600 ? 4 : 6, s = Math.min(M * .17, W / n * .8); for (let i = 0; i < n; i++) { const p = t * Math.PI * 2 + i * 1.3, sw = Math.sin(p), up = Math.abs(Math.sin(p)), x = W * (i + .5) / n, y = H * .925 - up * s * .16, st = i % 3; if (!on) break;
      const q = ease(0, .35, t - .25 - i * .07) * (1 - ease(4.95, 5.3, t)); glow(g, x, H * .93, s * .5, s * .12, "0,0,0", .8 * q);
      buttonGuy(g, x, y + (1 - q) * s * 1.9, s, { lean: sw * .16, legs: [Math.max(0, sw), Math.max(0, -sw)], arms: st === 0 ? [[-.95, .9 * sw], [.8, 1.15]] : st === 1 ? [[-.9, 1 + .15 * sw], [.9, 1 - .15 * sw]] : [[-1, .5 * sw], [1, -.5 * sw]] }); }
    // 미러볼
    if (down > 0) { g.strokeStyle = "#8a8f9c"; g.lineWidth = 3; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, Y - R); g.stroke(); glow(g, X, Y, R * 2.6, R * 2.6, "255,255,255", .28 * on); g.fillStyle = "#1b1e2a"; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill();
      for (const [th, ph, cn, br] of tiles) { const a = ph + t * 1.3, z = Math.sin(th) * Math.cos(a); if (z < .06) continue; const x = Math.sin(th) * Math.sin(a), y = -Math.cos(th), w = R * Math.PI / 14 * .82, sp = Math.pow(Math.max(0, .5 + .5 * Math.sin(ph * 5 + th * 9 + t * 5)), 10), L = Math.min(95, 26 + 34 * z * br + 14 * (x * -.4 - y) + sp * 60), hue = [330, 45, 190, 100, 265][(Math.floor(ph * 3) + Math.floor(th * 4) + beat) % 5];
        g.save(); g.translate(X + x * R, Y + y * R); g.rotate(Math.atan2(y, x)); g.scale(Math.max(.15, z), 1); g.rotate(-Math.atan2(y, x)); g.fillStyle = `hsl(${hue} ${sp > .4 ? 30 : 46}% ${L}%)`; g.fillRect(-w / 2, -w / 2, w, w); g.restore(); }
      for (let i = 0; i < 3; i++) { const q = (t * 1.7 + i / 3) % 1, a = i * 2.4 + Math.floor(t * 1.7 + i / 3) * 1.9; star4(g, X + Math.cos(a) * R * .6, Y + Math.sin(a) * R * .6, R * .55 * Math.sin(q * Math.PI), `rgba(255,255,255,${on})`); } }
  });
  let c = 0; const cols = ["#ff5fa2", "#f6c22b", "#00e5ff", "#b8f27a", "#b36bff"]; k.every(250, () => ledsAll(cols[c++ % cols.length])); k.on(() => { ledsOff(); ledsShow(false); });
  btnFace(k, "happy"); k.anim(btn, [{ scale: "1", rotate: "-6deg" }, { scale: "1.09", rotate: "6deg" }, { scale: "1", rotate: "-6deg" }], { duration: 1000, iterations: 6 });
  k.at(4800, () => m.stop(500)); k.at(5550, k.end);
}

// 앞줄 관객 (뒷모습). sticks = 응원봉
function crowdLayer(k, { sticks = true, hype = () => 0, from = .1, to = 99 } = {}) {
  const P = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) P.push({ x: (i + (r ? .5 : 0) + rand(-.15, .15)) / 14.5, r, s: rand(.85, 1.15), p: rand(0, 6), h: Math.floor(rand(0, 5)), arm: Math.random() < .75 });
  return fxStage(k, 47, (g, t, W, H) => {
    const u = Math.min(W / 9, H * .11, 92), q = ease(from, from + .6, t) * (1 - ease(to, to + .5, t)), wide = Math.max(1, 520 / W);
    for (const c of P) { const s = u * c.s * (c.r ? 1.12 : .86), hy = hype(t), x = (c.x - .5) * W * wide * 1.06 + W / 2, y = H - s * (c.r ? .42 : .95) + (1 - q) * u * 3 - Math.abs(Math.sin(t * Math.PI * 2 + c.p * .25)) * s * (.08 + .28 * hy), a = Math.sin(t * Math.PI + c.p * .3) * .42 - .05; if (x < -s || x > W + s) continue;
      const col = c.r ? "#07040f" : "#140c26"; g.fillStyle = col; g.strokeStyle = c.r ? "rgba(255,214,150,.30)" : "rgba(255,214,150,.42)"; g.lineWidth = 2;
      if (c.arm && sticks) { const ax = x + s * .42, ay = y + s * .45, L = s * 1.15, ex = ax + Math.sin(a) * L, ey = ay - Math.cos(a) * L; g.save(); g.lineCap = "round"; g.strokeStyle = col; g.lineWidth = s * .2; g.beginPath(); g.moveTo(ax, ay + s * .3); g.lineTo(ex, ey); g.stroke();
        const sx = ex + Math.sin(a) * s * .62, sy = ey - Math.cos(a) * s * .62, rgb = DISCO_RGB[c.h]; glow(g, (ex + sx) / 2, (ey + sy) / 2, s * .75, s * .75, rgb, .55 * q); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = s * .13; g.beginPath(); g.moveTo(ex, ey); g.lineTo(sx, sy); g.stroke(); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = s * .05; g.stroke(); g.restore(); }
      g.beginPath(); g.arc(x, y, s * .30, 0, 7); g.fill(); g.beginPath(); g.arc(x, y, s * .30, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.beginPath(); g.moveTo(x - s * .62, H + 9); g.bezierCurveTo(x - s * .60, y + s * .30, x - s * .2, y + s * .34, x, y + s * .28); g.bezierCurveTo(x + s * .2, y + s * .34, x + s * .60, y + s * .30, x + s * .62, H + 9); g.fill(); }
  });
}

/* 🎤 콘서트 조명 + 마이크 */
function concertStage(k) {
  fxStage(k, 44, (g, t, W, H) => {
    const on = ease(0, .5, t) * (1 - ease(6.4, 6.95, t)), M = Math.min(W, H), [bx, by] = btnCenter(), R = btn.offsetWidth / 2, end = ease(5.4, 5.6, t), bt = beatAt(t + .1, 120);
    litRoom(g, W, H, "7,4,18", .87 * on); pool(g, bx, by, R * 2.5, R * 2.3, "255,232,180", on, .05 + .05 * bt);
    [[.04, 1], [.96, -1]].forEach(([x, d]) => beam(g, W * x, -20, bx + Math.sin(t * 1.6) * R * .25 * d, by + R * .6, M * .02, R * .95, "255,236,190", on * .8));
    for (let i = 0; i < 5; i++) { const a = Math.sin(t * (1.1 + end) + i * 1.25) * .55, x = W * (i + .5) / 5; beam(g, x, -10, x + Math.sin(a) * H * .9, H * .86, 5, M * .09, DISCO_RGB[(i + Math.floor(t)) % 5], on * (.75 + .5 * bt + .5 * end)); g.fillStyle = `rgba(255,255,255,${on})`; g.beginPath(); g.arc(x, 0, 7, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = ((i * .377 + t * .012 * (1 + i % 3)) % 1) * W, y = ((i * .619 - t * .03 + 9) % 1) * H * .85; glow(g, x, y, 3, 3, "255,240,210", .5 * on * (.4 + .6 * Math.sin(t * 2 + i))); }
  });
  fxStage(k, 48, (g, t, W, H) => {                                               // 스탠드 마이크
    const [x, y] = btnCenter(), R = btn.offsetWidth / 2, q = ease(.2, .7, t) * (1 - ease(6.3, 6.8, t)), mx = x + R * .42, my = y + R * .52 + (1 - q) * H, sw = Math.sin(t * 6.28) * R * .02;
    for (const [w, c] of [[11, INK_C], [6, "#8d93a0"]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x + R * .75, H + 20 + (1 - q) * H); g.lineTo(x + R * .75, my + R * .5); g.lineTo(mx + sw, my); g.stroke(); }
    g.save(); g.translate(mx + sw, my); g.rotate(-.75); const s = R * .17, gr = g.createRadialGradient(-s * .3, -s * 1.3, 1, 0, -s, s * 1.2); gr.addColorStop(0, "#fff"); gr.addColorStop(.5, "#a4aab6"); gr.addColorStop(1, "#4b505c");
    g.lineWidth = 3; g.strokeStyle = INK_C; g.fillStyle = "#2b2e38"; g.beginPath(); g.roundRect(-s * .5, -s * .5, s, s * 2.2, s * .3); g.fill(); g.stroke(); g.fillStyle = gr; g.beginPath(); g.arc(0, -s, s, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "rgba(26,26,26,.45)"; g.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .36, -s * 1.85); g.lineTo(i * s * .36, -s * .15); g.moveTo(-s * .9, -s + i * s * .34); g.lineTo(s * .9, -s + i * s * .34); g.stroke(); } g.restore();
  });
  crowdLayer(k, { hype: (t) => ease(5.3, 5.6, t), from: .15, to: 6.4 });
}
const paperPop = (n = 90) => { const c = ["#7a2fd0", "#f6c22b", "#ffffff", "#e03a1e", "#2fa8ff"]; if (window.confetti) for (const [a, x] of [[60, 0], [120, 1]]) confetti({ particleCount: PHONE ? n / 2 : n, angle: a, spread: 70, startVelocity: 55, origin: { x, y: 1 }, colors: c, scalar: 1.1 }); else for (const x of [0, 1]) burst(x * innerWidth, innerHeight * .8, c, n, [4, 13], 6, [40, 80]); };

/* 🌈 무지개 하늘: 구름 사이로 무지개가 서고, 뿔 난 꼬마 버튼이 달려감 */
function rainbowStage(k) {
  const RGB = [[255, 60, 60], [255, 150, 40], [255, 226, 60], [80, 214, 90], [60, 160, 255], [90, 80, 240], [176, 90, 245]];
  const cloudImg = (() => { const c = document.createElement("canvas"); c.width = 420; c.height = 240; const g = c.getContext("2d"), B = [[90, 150, 58], [150, 104, 74], [232, 92, 82], [308, 128, 66], [350, 164, 48], [210, 160, 70], [140, 168, 54], [280, 172, 52]];
    g.fillStyle = INK_C; for (const [x, y, r] of B) { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); } for (const [x, y, r] of B) { const q = g.createRadialGradient(x - r * .3, y - r * .5, r * .1, x, y, r); q.addColorStop(0, "#fff"); q.addColorStop(.6, "#f3f7ff"); q.addColorStop(1, "#cfdcf5"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return c; })();
  let bow = null, key = "";
  const cloud = (g, x, y, w) => g.drawImage(cloudImg, x - w / 2, y - w * .30, w, w * 240 / 420);
  fxStage(k, 36, (g, t, W, H) => {
    const on = ease(0, .4, t) * (1 - ease(4.2, 4.6, t)), cx = W / 2, cy = H * .90, R = Math.min(W * .62, H * .86), M = Math.min(W, H), ky = H > W * 1.2 ? H * .76 / R : 1;   // 세로 화면은 길쭉한 무지개
    const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, `rgba(96,184,255,${.62 * on})`); sk.addColorStop(1, `rgba(255,244,206,${.45 * on})`); g.fillStyle = sk; g.fillRect(0, 0, W, H); const [px, py] = btnCenter(), pr = btn.offsetWidth; g.globalCompositeOperation = "destination-out"; glow(g, px, py, pr * 1.25, pr * 1.25, "0,0,0", .85 * on); g.globalCompositeOperation = "source-over";
    // 해와 햇살
    g.save(); g.translate(W * .12, H * .16); g.rotate(t * .16); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); const q = g.createLinearGradient(0, 0, M * .9, 0); q.addColorStop(0, `rgba(255,240,170,${.42 * on})`); q.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(M * .9, -M * .07); g.lineTo(M * .9, M * .07); g.fill(); } g.restore(); glow(g, W * .12, H * .16, M * .22, M * .22, "255,236,150", on);
    if (key !== W + "x" + H) { key = W + "x" + H; bow = document.createElement("canvas"); bow.width = W; bow.height = H; const b = bow.getContext("2d"), q = b.createRadialGradient(cx, cy, R * .62, cx, cy, R); RGB.slice().reverse().forEach((c, i) => q.addColorStop(.08 + i / 6 * .84, `rgba(${c},.88)`)); q.addColorStop(0, "rgba(176,90,245,0)"); q.addColorStop(1, "rgba(255,60,60,0)"); b.translate(0, cy * (1 - ky)); b.scale(1, ky); b.fillStyle = q; b.beginPath(); b.arc(cx, cy, R, Math.PI, 0); b.arc(cx, cy, R * .62, 0, Math.PI, true); b.fill(); b.lineWidth = 3; b.strokeStyle = "rgba(255,255,255,.35)"; b.beginPath(); b.arc(cx, cy, R * .93, Math.PI, 0); b.stroke(); }
    const sw = ease(.15, 1.6, t), a = Math.PI + Math.PI * sw; g.save(); g.globalAlpha = on; g.beginPath(); g.moveTo(cx, cy); g.ellipse(cx, cy, R * 1.3, R * 1.3 * ky, 0, Math.PI, a); g.closePath(); g.clip(); g.drawImage(bow, 0, 0, W, H); g.restore();
    if (sw < 1) { for (const r of [.68, .81, .94]) glow(g, cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r * ky, M * .10, M * .10, "255,255,240", .9 * on); }
    for (let i = 0; i < 16; i++) { const q = (i + .5) / 16; if (sw < q) continue; const an = Math.PI + Math.PI * q, rr = R * (.64 + .34 * ((i * .618) % 1)), tw = Math.max(0, Math.sin(t * 4 + i * 2)); star4(g, cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * ky, M * .028 * tw, `rgba(255,255,255,${on})`); }
    const cw = Math.min(W * .42, M * .52), bob = Math.sin(t * 2.4) * 6, cq = ease(.05, .6, t) * (1 - ease(4.45, 4.88, t)); g.globalAlpha = 1; cloud(g, cx - R * .81 - (1 - cq) * W * .7, cy + bob, cw); cloud(g, cx + R * .81 + (1 - cq) * W * .7, cy - bob, cw * 1.05);
  });
  fxStage(k, 48, (g, t, W, H) => {                                               // 버튼 유니콘
    const q = (t - 1.55) / 2.7; if (q < 0 || q > 1) return; const s = Math.min(W, H) * .24, x = -s + (W + s * 2) * q, hop = Math.abs(Math.sin(t * 9)), y = H * .84 - hop * s * .28, st = Math.sin(t * 9);
    for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(${RGB[i]},.92)`; g.lineWidth = s * .055; g.beginPath(); for (let j = 0; j <= 16; j++) { const xx = x - s * .34 - j * s * .13, yy = y - s * (.92 - i * .055) + Math.sin(t * 9 - j * .55) * s * .05 * (1 + j * .08); j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
    buttonGuy(g, x, y, s, { lean: .12 + st * .05, legs: [hop * .8 + .3 * st, hop * .8 - .3 * st], stride: st, arms: [[-.75, -.1 + st * .4], [.95, .1 - st * .4]], extra: (g, r) => { const hq = g.createLinearGradient(0, -r * 1.75, 0, -r * .75); hq.addColorStop(0, "#fff7c8"); hq.addColorStop(1, "#f0a81c"); g.fillStyle = hq; g.strokeStyle = INK_C; g.lineWidth = 3; g.beginPath(); g.moveTo(r * .02, -r * .84); g.lineTo(r * .42, -r * 1.85); g.lineTo(r * .42, -r * .74); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(r * (.02 + .10 * i), -r * (.86 + .24 * i)); g.lineTo(r * .42, -r * (.78 + .22 * i)); g.stroke(); }
      for (let i = 0; i < 5; i++) { g.fillStyle = `rgb(${RGB[i + 1]})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(-r * (.30 + i * .17), -r * (1.0 - i * i * .055) + Math.sin(t * 9 + i) * 2, r * .22, r * .15, -.7 - i * .15, 0, 7); g.fill(); g.stroke(); } } });
    for (let i = 0; i < 5; i++) star4(g, x - s * (.7 + i * .32), y - s * (1.05 - (i * .37) % .8), s * .09 * Math.max(0, Math.sin(t * 8 + i * 2)), "#fff");
  });
}

/* 🎂 생일: 촛불이 방을 비춤. blow = 끄는 시각(초) */
function birthdayStage(k, blow, back) {
  const cake = (() => { const c = document.createElement("canvas"); c.width = 720; c.height = 480; const g = c.getContext("2d"); g.strokeStyle = INK_C; g.lineWidth = 6; g.lineJoin = "round";
    const grad = (x, w, a, b, d) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, a); q.addColorStop(.35, b); q.addColorStop(1, d); return q; };
    const tier = (cx, y, rx, h, body, cream, ry) => { g.fillStyle = body; g.beginPath(); g.moveTo(cx - rx, y); g.lineTo(cx - rx, y + h); g.ellipse(cx, y + h, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, y); g.fill(); g.stroke();
      g.fillStyle = grad(cx - rx, rx * 2, "#ffe9d6", "#fffdf6", "#e6c9b4"); g.beginPath(); g.moveTo(cx - rx, y); const n = Math.round(rx / 22); for (let i = 0; i < n; i++) { const a0 = Math.PI - i / n * Math.PI, a1 = Math.PI - (i + 1) / n * Math.PI, x1 = cx + Math.cos(a1) * rx, xm = cx + Math.cos((a0 + a1) / 2) * rx, d = 26 + (i * 37 % 34), ym = y + Math.sin((a0 + a1) / 2) * ry + d, y1 = y + Math.sin(a1) * ry + 8; g.quadraticCurveTo(xm - rx / n * .75, ym, xm, ym); g.quadraticCurveTo(xm + rx / n * .75, ym, x1, y1); } g.lineTo(cx + rx, y); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI, true); g.fill(); g.stroke(); g.fillStyle = "#fffaf0"; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); };
    g.fillStyle = grad(40, 640, "#e9edf5", "#ffffff", "#aab2c2"); g.beginPath(); g.ellipse(360, 424, 330, 46, 0, 0, 7); g.fill(); g.stroke();
    tier(360, 270, 250, 140, grad(110, 500, "#ff9fc0", "#ff86ae", "#c24a78"), 0, 40); tier(360, 150, 165, 104, grad(195, 330, "#ffc46a", "#ffb04a", "#c4741c"), 0, 28);
    const berry = (x, y, r) => { g.lineWidth = 4; g.fillStyle = "#e0301e"; g.beginPath(); g.moveTo(x - r, y - r * .3); g.bezierCurveTo(x - r, y - r * 1.1, x + r, y - r * 1.1, x + r, y - r * .3); g.quadraticCurveTo(x + r * .7, y + r, x, y + r * 1.2); g.quadraticCurveTo(x - r * .7, y + r, x - r, y - r * .3); g.fill(); g.stroke(); g.fillStyle = "#ffe9a0"; for (const [a, b] of [[-.4, 0], [.4, 0], [0, .5], [0, -.3]]) g.fillRect(x + a * r - 1.5, y + b * r, 3, 5); g.fillStyle = "#4faf3a"; g.beginPath(); g.ellipse(x, y - r * .85, r * .6, r * .25, 0, 0, 7); g.fill(); g.stroke(); };
    for (let i = 0; i < 6; i++) { const a = Math.PI * (.08 + i * .168); berry(360 + Math.cos(a) * 212, 262 + Math.sin(a) * 30, 17); } g.lineWidth = 5; g.fillStyle = "#e23a1f"; g.beginPath(); g.arc(360, 352, 34, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(348, 338, 10, 5, -.5, 0, 7); g.fill();
    for (let i = 0; i < 5; i++) { const x = 250 + i * 55, y = 150 + [0, 10, 14, 10, 0][i]; g.fillStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.rect(x - 8, y - 74, 16, 74); g.fill(); g.save(); g.clip(); g.strokeStyle = ["#e0301e", "#2f7de0", "#38a84a", "#8a3fd0", "#e08a1e"][i]; g.lineWidth = 7; for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(x - 14, y - j * 18); g.lineTo(x + 14, y - 14 - j * 18); g.stroke(); } g.restore(); g.strokeStyle = INK_C; g.lineWidth = 4; g.strokeRect(x - 8, y - 74, 16, 74); g.beginPath(); g.moveTo(x, y - 74); g.lineTo(x, y - 84); g.stroke(); }
    return c; })();
  const geo = (t, W, H) => { const w = Math.min(W * .74, H * .52, 420), h = w * 2 / 3, q = ease(0, .8, t), over = 1 + Math.sin(q * Math.PI) * .06; return { w, h, x: W / 2, y: H * .955 + (1 - q) * H * .7, s: over }; };
  const candle = (G, i) => [G.x + (250 + i * 55 - 360) / 720 * G.w, G.y - G.h + (64 + [0, 10, 14, 10, 0][i]) / 480 * G.h];
  fxStage(k, 44, (g, t, W, H) => {
    const on = ease(0, .6, t) * (1 - ease(back, back + .4, t)), G = geo(t, W, H), M = Math.min(W, H), out = ease(blow, blow + .3, t), fl = (.92 + .05 * Math.sin(t * 23) + .03 * Math.sin(t * 37)) * (1 - out), [cx, cy] = candle(G, 2);
    litRoom(g, W, H, "12,6,4", .90 * on); pool(g, cx, cy - H * .06, Math.max(M * .85, H * .5) * fl + 1, Math.max(M * .80, H * .52) * fl + 1, "255,160,60", .97 * on * (1 - out), .24); pool(g, cx, cy, M * .30, M * .26, "255,214,130", .8 * on * (1 - out), .35);
  });
  fxStage(k, 46, (g, t, W, H) => {
    const G = geo(t, W, H), gone = ease(back + 1.0, back + 1.4, t), lit = (1 - ease(blow, blow + .3, t)); g.globalAlpha = 1 - gone; g.save(); if (t < back) g.filter = ""; g.drawImage(cake, G.x - G.w / 2, G.y - G.h, G.w, G.h); g.restore();
    if (t < back + .4) { g.globalCompositeOperation = "source-atop"; const d = (1 - ease(back, back + .4, t)), sh = g.createLinearGradient(0, G.y - G.h, 0, G.y); sh.addColorStop(0, `rgba(18,6,10,${d * (.12 + .7 * (1 - lit))})`); sh.addColorStop(1, `rgba(18,6,10,${d * (.62 + .2 * (1 - lit))})`); g.fillStyle = sh; g.fillRect(G.x - G.w / 2, G.y - G.h, G.w, G.h); g.globalCompositeOperation = "source-over"; }
    for (let i = 0; i < 5; i++) { const [x, y] = candle(G, i), at = blow + .06 * i, L = 1 - ease(at + .1, at + .28, t), f = G.w * .036, bend = ease(at - .15, at + .1, t) * 1.0 + Math.sin(t * 13 + i * 2) * .10;
      if (L > 0) { glow(g, x, y - f, f * 4.6, f * 4.6, "255,170,70", .55 * L); g.save(); g.translate(x, y); g.rotate(bend); const h = f * 2.5 * L * (1 + .10 * Math.sin(t * 19 + i)); for (const [m, c] of [[1, "#ff8a1e"], [.68, "#ffd04a"], [.36, "#fffbe0"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(f * .85 * m, -h * .2 * m, f * .45 * m, -h * .6 * m, 0, -h * m); g.bezierCurveTo(-f * .45 * m, -h * .6 * m, -f * .85 * m, -h * .2 * m, 0, 0); g.fill(); } g.restore(); }
      const st = t - at - .2; if (st > 0 && st < 1.7) { g.strokeStyle = `rgba(210,205,200,${.55 * (1 - st / 1.7)})`; g.lineWidth = f * (.35 + st * .5); g.lineCap = "round"; g.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, yy = y - u * st * G.h * .75, xx = x + Math.sin(u * 7 - t * 4 + i) * f * 1.3 * u + u * u * f * 2; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
  });
}

/* 💸 돈벼락: 버튼이 그려진 지폐가 팔랑거리고 동전이 튀어 쌓임 */
function moneyStage(k) {
  const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
  const face = (g, x, y, r) => { g.fillStyle = "#2a2a2a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#e23a1f"; g.beginPath(); g.arc(x, y - r * .05, r * .8, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(x - r * .32, y - r * .45, r * .18, r * .1, -.6, 0, 7); g.fill(); };
  const bill = mk(240, 112, (g) => { const q = g.createLinearGradient(0, 0, 240, 112); q.addColorStop(0, "#cfeec0"); q.addColorStop(1, "#7fc48a"); g.fillStyle = q; g.fillRect(2, 2, 236, 108); g.strokeStyle = INK_C; g.lineWidth = 4; g.strokeRect(2, 2, 236, 108); g.strokeStyle = "#2f7a48"; g.lineWidth = 2; g.strokeRect(11, 11, 218, 90); g.globalAlpha = .35; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = 14; x < 228; x += 4) g.lineTo(x, 56 + Math.sin(x * .06 + i * .7) * 30); g.stroke(); } g.globalAlpha = 1; g.fillStyle = "#e6f7dc"; g.beginPath(); g.ellipse(120, 56, 42, 41, 0, 0, 7); g.fill(); g.stroke(); face(g, 120, 57, 31); g.fillStyle = "#1f5a34"; g.font = "bold 25px sans-serif"; g.textAlign = "center"; g.fillText(CUR, 38, 42); g.fillText(CUR, 202, 42); g.font = "bold 15px sans-serif"; g.fillText("10억".replace("10억", LANG === "en" ? "1B" : "10억"), 38, 88); g.fillText(LANG === "en" ? "1B" : "10억", 202, 88); });
  const coin = mk(96, 96, (g) => { const q = g.createLinearGradient(10, 5, 80, 92); q.addColorStop(0, "#fff6bd"); q.addColorStop(.45, "#f6c22b"); q.addColorStop(1, "#b87808"); g.fillStyle = q; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.strokeStyle = INK_C; g.lineWidth = 4; g.stroke(); g.strokeStyle = "#a86a04"; g.lineWidth = 3; g.beginPath(); g.arc(48, 48, 34, 0, 7); g.stroke(); face(g, 48, 49, 21); });
  const N = PHONE ? 30 : 46, B = Array.from({ length: N }, (_, i) => ({ x: rand(-.02, 1.02), t0: rand(-.1, 3.4), v: rand(.24, .40), p: rand(0, 6), f: rand(2.4, 4.6), s: rand(.75, 1.25), z: i / N })), C = Array.from({ length: 26 }, () => ({ x: rand(.02, .98), t0: rand(.3, 3.3), f: rand(7, 13), s: rand(.8, 1.2), vx: rand(-.05, .05) })), pile = [];
  for (let i = 0; i < 190; i++) { const u = (i * .61803) % 1, x = u * 2 - 1; pile.push({ x, h: Math.pow(Math.random(), .7), r: rand(-.5, .5), sq: rand(.35, .9), bill: Math.random() < .09, a: rand(-.5, .5) }); } pile.sort((a, b) => b.h - a.h);
  const paint = (front) => (g, t, W, H) => {
    const u = Math.min(W, H) * .15 + 18, out = 1 - ease(4.95, 5.55, t), sink = 1 - out;
    if (!front) { glow(g, W / 2, H, W * .75, H * .34, "255,210,80", .55 * ease(.5, 3.4, t) * out); }
    g.translate(0, sink * H * .5);
    for (const b of B) { if ((b.z > .5) !== front) continue; const a = t - b.t0; if (a < 0) continue; const y = -u + a * b.v * H * 1.15, x = b.x * W + Math.sin(a * 1.9 + b.p) * u * .6; if (y > H + u || (sink && y < 0)) continue; const fl = Math.cos(a * b.f + b.p), s = b.s * u / 112 * (front ? .72 : .5); g.save(); g.translate(x, y); g.rotate(Math.sin(a * 1.9 + b.p) * .5); g.transform(1, Math.sin(a * b.f) * .18, 0, Math.max(.06, Math.abs(fl)), 0, 0); g.scale(s, s); g.drawImage(bill, -120, -56); g.fillStyle = fl < 0 ? "rgba(20,60,30,.28)" : `rgba(255,255,255,${.28 * Math.pow(fl, 6)})`; g.fillRect(-120, -56, 240, 112); g.restore(); }
    if (!front) return;
    const gr = ease(.6, 3.7, t), ph = Math.min(H * .24, W * .42) * gr * (1 + .06 * Math.sin(Math.min(1, Math.max(0, (t - 3.7) / .3)) * Math.PI)), cs = Math.min(W, H) * .075;
    for (const p of pile) { const top = (1 - p.x * p.x * .72) * ph, y = H + cs * .5 - top * (p.h * 1.0) - 2, x = W / 2 + p.x * W * .54; if (gr < .05) break; g.save(); g.translate(x, y); g.rotate(p.r * .6); if (p.bill) { g.rotate(p.a); g.scale(cs / 95, cs / 95 * .7); g.drawImage(bill, -120, -56); } else { const w = cs, h = cs * p.sq; g.fillStyle = INK_C; g.beginPath(); g.ellipse(0, h * .5 + cs * .03, w * .5 + 1, h * .5 + 1, 0, 0, 7); g.fill(); g.fillStyle = "#b87808"; g.beginPath(); g.ellipse(0, h * .5 + cs * .01, w * .48, h * .48, 0, 0, 7); g.fill(); g.drawImage(coin, -w / 2, -cs * .06, w, h); } g.restore(); }
    for (const c of C) { const a = t - c.t0, land = H - ph * .6 - cs * .3; if (a < 0) continue; let y = -cs + 1.5 * H * a * a; const tl = Math.sqrt((land + cs) / (1.5 * H)); if (a > tl) { const q = a - tl; if (q > .5) continue; y = land - Math.sin(q / .5 * Math.PI) * cs * 1.6; } const w = Math.cos(a * c.f), s = cs * c.s; g.save(); g.translate((c.x + c.vx * a) * W, y); g.fillStyle = INK_C; g.fillRect(-Math.max(4, s * .07), -s / 2, Math.max(8, s * .14), s); g.scale(Math.max(.05, Math.abs(w)), 1); g.drawImage(coin, -s / 2, -s / 2, s, s); g.restore(); }
    for (let i = 0; i < 9; i++) star4(g, W * ((i * .37 + .08) % 1), H - ph * (.25 + (i * .23 % .6)), cs * .5 * gr * Math.max(0, Math.sin(t * 4 + i * 1.9)), "#fffbe0");
  };
  fxStage(k, 40, paint(false)); fxStage(k, 48, paint(true));
}

/* ⏳ 시간 역행: 해와 달이 거꾸로 돌고, 큰 회중시계가 감김 */
function rewindStage(k, len = 2.8) {
  const spin = (t) => { const x = Math.min(1, t / len); return x * x * (3 - 2 * x); };
  fxStage(k, 44, (g, t, W, H) => { const s = spin(t) * 3, on = ease(0, .25, t) * (1 - ease(len, len + .45, t)), a = -s * Math.PI * 2 + .6, day = .5 + .5 * Math.sin(a), M = Math.min(W, H); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, `rgba(${day > .5 ? "255,170,80" : "10,14,52"},${on * (.86 - .60 * day)})`); q.addColorStop(1, `rgba(${day > .5 ? "255,120,60" : "30,20,70"},${on * (.80 - .55 * day)})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
    const p = (o) => [W / 2 + Math.cos(a + o) * W * .46, H * .52 - Math.sin(a + o) * H * .42]; const [sx, sy] = p(0), [mx, my] = p(Math.PI); for (let i = 5; i > 0; i--) { const b = a + i * .10; glow(g, W / 2 + Math.cos(b) * W * .46, H * .52 - Math.sin(b) * H * .42, M * .06, M * .06, "255,200,90", .16 * on * (6 - i) / 5); }
    glow(g, sx, sy, M * .24, M * .24, "255,214,110", on); g.globalAlpha = on; g.strokeStyle = INK_C; g.lineWidth = 3; g.fillStyle = "#ffb52e"; g.beginPath(); for (let i = 0; i < 24; i++) { const b = i * Math.PI / 12 + t, q = M * (i % 2 ? .060 : .088); g.lineTo(sx + Math.cos(b) * q, sy + Math.sin(b) * q); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ffdc5a"; g.beginPath(); g.arc(sx, sy, M * .050, 0, 7); g.fill(); g.stroke(); glow(g, mx, my, M * .18, M * .18, "190,205,255", .8 * on); g.globalAlpha = on; g.fillStyle = "#eef1ff"; g.beginPath(); g.arc(mx, my, M * .048, .9, 5.4); g.arc(mx + M * .026, my, M * .042, 4.9, 1.35, true); g.closePath(); g.fill(); g.stroke(); });
  fxStage(k, 62, (g, t, W, H) => { const on = ease(0, .35, t) * (1 - ease(len + .3, len + .65, t)), R = Math.min(W * .24, H * .17, 118) * (.6 + .4 * on), x = W / 2, y = H * .235, s = spin(t), jit = t < len ? Math.sin(t * 70) * 1.5 : 0; if (!on) return; g.globalAlpha = on; g.translate(x + jit, y); g.rotate(Math.sin(t * 5) * .05);
    const gold = g.createLinearGradient(-R, -R, R, R); gold.addColorStop(0, "#fff3b8"); gold.addColorStop(.45, "#e8ae28"); gold.addColorStop(1, "#8a5606"); g.strokeStyle = INK_C; g.lineWidth = 4; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.arc(9, 11, R * 1.16, 0, 7); g.fill();
    g.fillStyle = gold; g.beginPath(); g.roundRect(-R * .12, -R * 1.42, R * .24, R * .34, 5); g.fill(); g.stroke(); g.lineWidth = 9; g.beginPath(); g.arc(0, -R * 1.52, R * .20, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = "#e8ae28"; g.beginPath(); g.arc(0, -R * 1.52, R * .20, 0, 7); g.stroke(); g.strokeStyle = INK_C; g.beginPath(); g.arc(0, 0, R * 1.15, 0, 7); g.fill(); g.stroke();
    const dial = g.createRadialGradient(-R * .3, -R * .4, 0, 0, 0, R); dial.addColorStop(0, "#fffef6"); dial.addColorStop(1, "#ecdcb4"); g.fillStyle = dial; g.beginPath(); g.arc(0, 0, R * .96, 0, 7); g.fill(); g.lineWidth = 3; g.stroke();
    g.fillStyle = INK_C; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${R * .19}px serif`; ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = i * Math.PI / 6; g.save(); g.rotate(a); g.fillText(n, 0, -R * .74); g.restore(); }); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-1, -R * .93, 2, i % 5 ? R * .04 : R * .07); g.restore(); }
    const hand = (a, L, w, trail) => { if (trail && t < len) for (let i = 1; i < 14; i++) { g.save(); g.rotate(a + i * .11 * trail); g.fillStyle = `rgba(224,58,30,${.20 * (1 - i / 14)})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w, -L); g.lineTo(w * 2, -L); g.fill(); g.restore(); } g.save(); g.rotate(a); g.fillStyle = INK_C; g.beginPath(); g.moveTo(-w, R * .14); g.lineTo(-w * .7, -L * .6); g.lineTo(-w * 1.5, -L * .7); g.lineTo(0, -L); g.lineTo(w * 1.5, -L * .7); g.lineTo(w * .7, -L * .6); g.lineTo(w, R * .14); g.fill(); g.restore(); };
    hand(.9 - s * 5.2, R * .50, R * .045, 0); hand(.3 - s * 62, R * .80, R * .03, Math.min(1.6, 2.4 * Math.sin(Math.min(1, t / len) * Math.PI))); g.fillStyle = "#e0301e"; g.beginPath(); g.arc(0, 0, R * .075, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.30)"; g.beginPath(); g.ellipse(-R * .32, -R * .42, R * .42, R * .20, -.7, 0, 7); g.fill(); });
}

/* 🎺 팡파레: 나팔 부는 꼬마 버튼 + 버튼에 내리는 금빛 */
function fanfareStage(k, toots) {
  fxStage(k, 44, (g, t, W, H) => { const on = ease(0, .5, t) * (1 - ease(5, 5.5, t)), [x, y] = btnCenter(), R = btn.offsetWidth / 2, M = Math.min(W, H), big = ease(1.85, 2.1, t); litRoom(g, W, H, "28,8,20", .62 * on); pool(g, x, y, R * 2.7, R * 2.7, "255,222,130", on, .18 + .10 * big); pool(g, W * .1, H * .86, M * .34, M * .34, "255,214,130", .95 * on, .2); pool(g, W * .9, H * .86, M * .34, M * .34, "255,214,130", .95 * on, .2); pool(g, x, H, W * .4, H * .3, "255,190,120", .85 * on, .12);
    g.save(); g.translate(x, y); g.rotate(t * .25); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); beam(g, 0, -R * 1.05, 0, -M * 1.0, R * .10, R * .42, "255,226,140", on * big * .8); } g.restore();
    beam(g, x, -30, x, y + R, R * .4, R * 1.35, "255,240,190", on); });
  fxStage(k, 47, (g, t, W, H) => { const s = Math.min(W * .34, H * .30, 210), q = ease(.1, .5, t) * (1 - ease(5, 5.4, t)); if (!q) return; let p = 0; for (const o of toots) if (t > o) p = Math.max(p, 1 - (t - o) / (o > 1.8 ? 1.5 : .22)); p = Math.max(0, p);
    for (const d of [1, -1]) { const x = d > 0 ? s * .42 : W - s * .42, y = H * .985 + (1 - q) * s * 1.6; glow(g, x, H * .985, s * .45, s * .07, "0,0,0", .7 * q);
      buttonGuy(g, x, y, s, { flip: d, happy: false, open: .3 + p, shut: p > .1, lean: -.10 - p * .10, legs: [p * .25, 0], arms: [[-.42, .30], [.92, .50]], extra: (g, r) => { g.save(); g.translate(r * .10, r * .22); g.rotate(-.42); const L = r * 2.05 * (1 + p * .05), br = g.createLinearGradient(0, -r * .4, 0, r * .4); br.addColorStop(0, "#fff6c0"); br.addColorStop(.5, "#f3b61f"); br.addColorStop(1, "#9c6206"); g.strokeStyle = INK_C; g.lineWidth = 3.5; g.lineJoin = "round";
        g.fillStyle = "#c8182b"; g.beginPath(); g.moveTo(r * .75, r * .04); g.lineTo(r * 1.45, r * .04); g.lineTo(r * 1.45 + Math.sin(t * 5) * 4, r * .82); g.lineTo(r * 1.10, r * .66); g.lineTo(r * .75 + Math.sin(t * 5 + 1) * 4, r * .82); g.closePath(); g.fill(); g.stroke(); star4(g, r * 1.10, r * .36, r * .17, "#ffd84a");
        g.fillStyle = br; g.beginPath(); g.moveTo(0, -r * .055); g.lineTo(L * .70, -r * .07); g.quadraticCurveTo(L * .92, -r * .10, L, -r * .38 * (1 + p * .15)); g.lineTo(L, r * .38 * (1 + p * .15)); g.quadraticCurveTo(L * .92, r * .10, L * .70, r * .07); g.lineTo(0, r * .055); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#6a3c02"; g.beginPath(); g.ellipse(L, 0, r * .10, r * .38 * (1 + p * .15), 0, 0, 7); g.fill(); g.stroke();
        if (p > 0) { g.strokeStyle = `rgba(255,244,190,${p})`; g.lineWidth = 5; for (let i = 0; i < 3; i++) { const e = r * (.35 + i * .28 + (1 - p) * .5); g.beginPath(); g.arc(L, 0, e, -.7, .7); g.stroke(); } } g.restore(); } }); } });
}

/* 👯 야바위 탁자: 초록 천 + 전등 + 버튼 그림자. items = [{ el }] */
function tableStage(k, items) {
  let felt = null, key = ""; const S = { out: 0 };
  fxStage(k, 34, (g, t, W, H) => { const M = Math.min(W, H), on = ease(0, .4, t) * (S.out ? 1 - ease(S.out, S.out + .45, t) : 1); S.t = t;
    if (key !== W + "x" + H) { key = W + "x" + H; felt = document.createElement("canvas"); felt.width = W; felt.height = H; const f = felt.getContext("2d"), q = f.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, Math.hypot(W, H) * .56); q.addColorStop(0, "#3fae6a"); q.addColorStop(.5, "#1c7442"); q.addColorStop(1, "#08301b"); f.fillStyle = q; f.fillRect(0, 0, W, H); f.globalAlpha = .10; for (let i = 0; i < W * H / 90; i++) { f.fillStyle = i % 2 ? "#000" : "#dfffe6"; f.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6); } f.globalAlpha = 1; const b = Math.max(14, M * .03); f.lineWidth = b * 2; f.strokeStyle = INK_C; f.strokeRect(0, 0, W, H); const w = f.createLinearGradient(0, 0, W, H); w.addColorStop(0, "#c07a3a"); w.addColorStop(.5, "#8a4c1c"); w.addColorStop(1, "#5a2d0e"); f.lineWidth = b * 2 - 7; f.strokeStyle = w; f.strokeRect(0, 0, W, H); f.lineWidth = 3; f.strokeStyle = "rgba(255,236,170,.55)"; f.strokeRect(b * 2.1, b * 2.1, W - b * 4.2, H - b * 4.2); }
    g.globalAlpha = on; g.drawImage(felt, 0, 0, W, H); const lx = W / 2 + Math.sin(t * 1.3) * W * .05; glow(g, lx, H * .44, M * .75, M * .62, "255,244,190", .30 * on);
    for (const it of items) { if (!it.el.isConnected) continue; const r = it.el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; glow(g, x + (x - lx) * .035 + 4, y + r.height * .20 + 5, r.width * .72, r.height * .66, "0,0,0", .75 * on); }
    g.globalAlpha = 1; });
  return S;
}

/* ⏸️ 멈춘 시간: 파란 공기 + 얼어붙은 시계 눈금 */
function frozenStage(k, len) {
  const M0 = Array.from({ length: 60 }, () => [Math.random(), Math.random(), rand(1.5, 4)]);
  return fxStage(k, 39, (g, t, W, H) => { const on = ease(0, .12, t) * (1 - ease(len, len + .3, t)), M = Math.min(W, H), [x, y] = btnCenter(), R = Math.hypot(W, H) * .5; if (!on) return; const q = g.createRadialGradient(x, y, M * .2, x, y, R * 1.2); q.addColorStop(0, `rgba(30,60,110,${.18 * on})`); q.addColorStop(1, `rgba(4,10,34,${.86 * on})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.save(); g.translate(x, y); const jit = Math.sin(t * 60) * .004; g.strokeStyle = `rgba(210,235,255,${.55 * on})`; for (const [r, n, L] of [[.62, 60, .03], [.88, 12, .09], [1.12, 120, .02]]) { g.lineWidth = 2; g.beginPath(); g.arc(0, 0, M * r, 0, 7); g.stroke(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (r > 1 ? -t * .02 : 0), l = M * L * (i % 5 ? 1 : 1.8); g.lineWidth = i % 5 ? 1.5 : 3.5; g.beginPath(); g.moveTo(Math.cos(a) * M * r, Math.sin(a) * M * r); g.lineTo(Math.cos(a) * (M * r - l), Math.sin(a) * (M * r - l)); g.stroke(); } }
    g.lineCap = "round"; g.lineWidth = 7; g.rotate(-.9 + jit); g.beginPath(); g.moveTo(0, -M * .46); g.lineTo(0, -M * .84); g.stroke(); g.rotate(2.1); g.lineWidth = 10; g.beginPath(); g.moveTo(0, -M * .46); g.lineTo(0, -M * .62); g.stroke(); g.restore();
    for (const [a, b, s] of M0) glow(g, a * W, b * H, s * 2, s * 2, "220,240,255", .8 * on); });
}

/* 🪂 중력: 떠오를 때 푸른 줄기, 떨어질 때 먼지 */
function gravityStage(k, up, hit, land) {
  const L = Array.from({ length: 46 }, () => [Math.random(), Math.random(), rand(.3, 1), rand(.05, .16)]), D = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), t: land + (i % 6) * .09 + rand(0, .08), s: rand(.6, 1.4), d: rand(-1, 1) }));
  fxStage(k, 41, (g, t, W, H) => { const a = ease(up, up + .4, t) * (1 - ease(hit - .15, hit, t)), M = Math.min(W, H); if (a) { const q = g.createLinearGradient(0, H, 0, 0); q.addColorStop(0, `rgba(80,190,255,${.42 * a})`); q.addColorStop(1, "rgba(80,190,255,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); for (const [x, y, v, l] of L) { const yy = (1.2 - ((y + t * v * .7) % 1.35)) * H; const s = g.createLinearGradient(0, yy, 0, yy + l * H); s.addColorStop(0, `rgba(230,250,255,${.8 * a})`); s.addColorStop(1, "rgba(120,210,255,0)"); g.fillStyle = s; g.fillRect(x * W, yy, 2.5, l * H); } }
    const f = ease(hit, hit + .1, t) * (1 - ease(land, land + .1, t)); if (f) for (const [x, y, v, l] of L) { const yy = ((y + t * v * 6) % 1.3 - .15) * H; g.fillStyle = `rgba(26,26,26,${.35 * f})`; g.fillRect(x * W, yy, 3, l * H * 1.6); }
    for (const d of D) { const q = (t - d.t) / 1.3; if (q < 0 || q > 1) continue; const e = 1 - Math.pow(1 - q, 3), r = M * .085 * d.s * (.4 + e); for (let j = 0; j < 3; j++) glow(g, d.x * W + d.d * e * M * .18 + (j - 1) * r * .7, H - r * .25 - e * M * .05 * d.s - (j === 1 ? r * .4 : 0), r, r * .85, "168,150,124", .85 * (1 - q)); } });
}

/* ❓ 퀴즈쇼: 막 + 조명 + 전구 테두리. S.mood = "" | "ok" | "no" */
function quizStage(k, box) {
  const S = { mood: "", at: 0, t: 0, out: 0 };
  fxStage(k, 44, (g, t, W, H) => { S.t = t; const on = ease(0, .5, t) * (S.out ? 1 - ease(S.out, S.out + .4, t) : 1), M = Math.min(W, H), cw = Math.min(W * .30, M * .55), op = ease(.15, 1.1, t); litRoom(g, W, H, "16,6,44", .82 * on); const tint = S.mood === "ok" ? "120,255,150" : S.mood === "no" ? "255,90,80" : "190,160,255"; pool(g, W / 2, H * .55, M * .75, M * .72, tint, .92 * on, .22); for (let i = 0; i < 6; i++) { const a = Math.sin(t * 1.3 + i) * .4, x = W * (i + .5) / 6; beam(g, x, -10, x + Math.sin(a) * H * .8, H, 5, M * .10, i % 2 ? "255,214,120" : tint, on * .8); }
    for (const d of [-1, 1]) { const edge = d < 0 ? 0 : W, w = cw + (W / 2 - cw) * (1 - op) + 12; for (let i = 0; i < 9; i++) { const x0 = edge - d * w * i / 9, x1 = edge - d * w * (i + 1) / 9, sw = Math.sin(t * 1.6 + i * .8) * 4 * i / 9, q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, `rgba(84,8,22,${on})`); q.addColorStop(.45, `rgba(206,32,52,${on})`); q.addColorStop(1, `rgba(98,10,26,${on})`); g.fillStyle = q; g.beginPath(); g.moveTo(x0, -5); g.lineTo(x1, -5); g.lineTo(x1 + sw, H + 5); g.lineTo(x0 + sw, H + 5); g.fill(); } }
    const n = Math.max(4, Math.round(W / 150)), vh = Math.min(70, H * .10); for (let i = 0; i < n; i++) { const x0 = W * i / n, x1 = W * (i + 1) / n, q = g.createLinearGradient(0, 0, 0, vh); q.addColorStop(0, `rgba(150,16,34,${on})`); q.addColorStop(1, `rgba(214,40,58,${on})`); g.fillStyle = q; g.strokeStyle = `rgba(246,194,43,${on})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, -5); g.lineTo(x0, vh * .4); g.quadraticCurveTo((x0 + x1) / 2, vh * 1.7, x1, vh * .4); g.lineTo(x1, -5); g.fill(); g.stroke(); } });
  crowdLayer(k, { sticks: false, hype: () => (S.mood === "ok" ? 1 : 0), from: .3 });
  fxStage(k, 64, (g, t, W, H) => { const r = box.getBoundingClientRect(); if (r.height < 70 || S.out) return; const p = 15, x0 = r.left - p, y0 = r.top - p, w = r.width + p * 2, h = r.height + p * 2; g.fillStyle = INK_C; g.beginPath(); g.roundRect(x0 - 11, y0 - 11, w + 22, h + 22, 18); g.fill(); g.fillStyle = "#c8182b"; g.beginPath(); g.roundRect(x0 - 7, y0 - 7, w + 14, h + 14, 15); g.fill();
    const L = 2 * (w + h), n = Math.round(L / 26), sp = S.mood ? 14 : 5; for (let i = 0; i < n; i++) { let d = i / n * L, x, y; if (d < w) { x = x0 + d; y = y0; } else if ((d -= w) < h) { x = x0 + w; y = y0 + d; } else if ((d -= h) < w) { x = x0 + w - d; y = y0 + h; } else { x = x0; y = y0 + h - (d - w); } const on = S.mood ? Math.sin(t * sp * 2) > 0 : (i + Math.floor(t * sp)) % 3 === 0, rgb = S.mood === "ok" ? "120,255,140" : S.mood === "no" ? "255,110,90" : "255,226,130"; if (on) glow(g, x, y, 17, 17, rgb, .85); g.fillStyle = on ? "#fffdf0" : "#8a5a1a"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
  return S;
}

/* 🎲 주사위 도박장: 어두운 방에 전등 하나 */
function gambleStage(k, box) {
  fxStage(k, 44, (g, t, W, H) => { const on = ease(0, .5, t), M = Math.min(W, H), x = W / 2 + Math.sin(t * 1.5) * M * .03, r = box.getBoundingClientRect(), y = Math.max(H * .10, r.top - M * .13); litRoom(g, W, H, "20,9,6", .80 * on); pool(g, W / 2 + (x - W / 2) * 3, H * .56, M * .74, M * .66, "255,206,120", .92 * on, .20);
    beam(g, x, y, W / 2 + (x - W / 2) * 3, H * .98, M * .05, M * .46, "255,224,150", on * .8); g.strokeStyle = INK_C; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(x, y - M * .05); g.stroke(); glow(g, x, y + 4, M * .10, M * .07, "255,240,180", on);
    const w = M * .10, q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, "#5fae6a"); q.addColorStop(.4, "#2f8a4a"); q.addColorStop(1, "#114a24"); g.globalAlpha = on; g.fillStyle = q; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - w * .28, y - w * .62); g.lineTo(x + w * .28, y - w * .62); g.quadraticCurveTo(x + w * .5, y - w * .15, x + w, y); g.lineTo(x - w, y); g.quadraticCurveTo(x - w * .5, y - w * .15, x - w * .28, y - w * .62); g.fill(); g.stroke(); g.fillStyle = "#fff6cf"; g.beginPath(); g.ellipse(x, y, w, w * .14, 0, 0, 7); g.fill(); g.stroke(); });
}
/* 🎲 굴러가는 3D 주사위: die = .die 요소. setDie(die, 눈, 굴림) */
const DIE_ROT = [null, [0, 0], [0, -90], [90, 0], [-90, 0], [0, 90], [0, 180]];   // 눈이 앞으로 오는 회전 [x, y]
function makeDie(die) {
  const PAT = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
  die.innerHTML = `<div class="cube">${[1, 2, 3, 4, 5, 6].map((n) => `<div class="f f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PAT[n].includes(i + 1) ? "on" : ""}"></i>`).join("")}</div>`).join("")}</div><b class="sh"></b>`;
  die.rx = die.ry = 0; setDie(die, 1);
}
function setDie(die, n, spins = 0, ms = 0) {
  const c = die.querySelector(".cube"), [x, y] = DIE_ROT[n], near = (v, to) => to + 360 * Math.round((v - to) / 360), sgn = die.classList.contains("bt") ? -1 : 1;
  die.rx = near(die.rx, x) + 360 * spins * sgn; die.ry = near(die.ry, y) + 360 * spins; c.style.transition = ms ? `transform ${ms}ms cubic-bezier(.15,.6,.25,1)` : "none"; c.style.transform = `rotateX(${-22 + die.rx}deg) rotateY(${(sgn * 26) + die.ry}deg)`;
}
