// 💘 유니크 '버튼과 데이트': 눈 오는 거리에서 버튼이 말을 걸고, 손이 없어서 대신 눌러달라고 하고, 네컷 사진을 찍음
//   dateShow(k)      → 이벤트 본체 (events/unique.js의 date)
//   dateInvite       → 초대 링크(?date)로 들어왔으면 true. 첫 번째 누름이 뽑기 없이 바로 데이트가 됨 (js/main.js)
//   datePhotoOpen()  → 네컷 사진 + "애인 없는 친구한테 보내기"
//   친구에게 보내는 주소는 dont-push/date/ (카톡 미리보기용 페이지 date/index.html이 ?date로 넘겨줌)
let dateInvite = new URLSearchParams(location.search).has("date");
const dateUrl = () => new URL("date/", location.origin + location.pathname.replace(/[^/]*$/, "")).href;
const dtRnd = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };   // 늘 같은 자리에 흩뿌리기
const DT_PAL = ["#ffd84a", "#ff5a4a", "#5ac8ff", "#ff8fc0", "#8df08a"];

/* ---------- 그림 ---------- */
// 버튼 얼굴. (x, y) = 가운데, r = 빨간 부분 반지름. o: face happy·shy·coy(눈 피함)·oh·shut·tight·love, hide 목도리로 입 가림(0~1), cap 모자로 눈 가림(0~1), look 눈동자 방향, blush, talk, tilt, sq 눌림(0~1), hat, scarf
function dtButton(g, x, y, r, o = {}) {
  const { face = "happy", look = [0, 0], blush = 0, talk = 0, tilt = 0, sq = 0, hide = 0, cap = 0, hat = true, scarf = true } = o, lw = Math.max(2, r * .035);
  g.save(); g.translate(x, y + r * .10 * sq); g.rotate(tilt); g.scale(1 + sq * .07, 1 - sq * .12);
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = INK_C; g.lineWidth = lw;
  const disc = (cy, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, cy, q, 0, 7); g.fill(); };
  disc(r * .04, r * 1.22, "#2a2a2a"); g.stroke(); disc(r * .13, r * 1.01, INK_C);
  const pr = r * .07 * sq; disc(pr, r, "#9e2210"); g.stroke();
  g.save(); g.beginPath(); g.arc(0, pr, r - lw / 2, 0, 7); g.clip(); disc(pr - r * .09 * (1 - sq * .7), r, "#e03a1e"); g.restore();
  g.save(); g.translate(0, pr); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(-r * .46, -r * .52, r * .17, r * .09, -.55, 0, 7); g.fill();
  if (blush > 0) for (const e of [-1, 1]) {   // 볼. 많이 부끄러우면 커지고 빗금이 생김
    const q = 1 + .5 * Math.max(0, blush - .6) / .4; g.fillStyle = `rgba(255,157,184,${.9 * Math.min(1, blush)})`; g.beginPath(); g.ellipse(e * r * .57, r * .11, r * .13 * q, r * .075 * q, 0, 0, 7); g.fill();
    if (blush > .7) { g.strokeStyle = `rgba(200,30,70,${(blush - .7) / .3})`; g.lineWidth = lw * .8; for (const m of [-1, 0, 1]) { g.beginPath(); g.moveTo(e * r * .57 + (m * .085 + .025) * r, r * .06); g.lineTo(e * r * .57 + (m * .085 - .025) * r, r * .16); g.stroke(); } g.strokeStyle = INK_C; }
  }
  const lx = look[0] * r * (face === "coy" ? .15 : .07), ly = look[1] * r * .07; g.fillStyle = INK_C; g.lineWidth = lw * 1.25;
  for (const e of [-1, 1]) {
    const ex = e * r * .30 + lx, ey = -r * .12 + ly; g.beginPath();
    if (face === "shut") { g.moveTo(ex - e * r * .09, ey - r * .08); g.lineTo(ex + e * -r * -.07, ey); g.lineTo(ex - e * r * .09, ey + r * .08); g.stroke(); }
    else if (face === "tight") { g.moveTo(ex - r * .11, ey - r * .02); g.quadraticCurveTo(ex, ey + r * .09, ex + r * .11, ey - r * .02); g.moveTo(ex + e * r * .10, ey + r * .02); g.lineTo(ex + e * r * .15, ey + r * .07); g.stroke(); }   // 눈 꼭 감고 기다림
    else if (face === "shy") { g.arc(ex, ey + r * .04, r * .10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else if (face === "love") { const q = r * .15; g.moveTo(ex, ey + q); g.bezierCurveTo(ex - q * 1.7, ey - q * .1, ex - q * .8, ey - q * 1.2, ex, ey - q * .35); g.bezierCurveTo(ex + q * .8, ey - q * 1.2, ex + q * 1.7, ey - q * .1, ex, ey + q); g.fillStyle = "#ffd1e2"; g.fill(); g.stroke(); g.fillStyle = INK_C; }
    else { const b = o.blink ? .12 : 1; g.ellipse(ex, ey, r * .08, r * (face === "oh" || face === "coy" ? .15 : .13) * b, 0, 0, 7); g.fill();
      if (!o.blink) { g.fillStyle = "#fff"; g.beginPath(); g.arc(ex + look[0] * r * .02 - r * .02, ey - r * .055, r * .028, 0, 7); g.fill(); g.fillStyle = INK_C; }
      if (face === "coy" && look[1] > .8) { g.beginPath(); g.moveTo(ex - e * r * .10, ey - r * .27); g.lineTo(ex + e * r * .10, ey - r * .20); g.stroke(); } }   // 시무룩할 때만 처진 눈썹
  }
  g.fillStyle = "#7a1608"; g.beginPath();
  if (face === "oh") { g.ellipse(lx, r * .24 + ly, r * .09, r * (.08 + .07 * talk), 0, 0, 7); g.fill(); g.stroke(); }
  else if (face === "tight") { g.ellipse(0, r * .20, r * .045, r * .04, 0, 0, 7); g.stroke(); }
  else if (face === "coy" && look[1] <= .8) { g.arc(lx * .8, r * .17, r * (.075 + .03 * talk), .15, Math.PI - .15); g.stroke(); }   // 조그맣게 웃음
  else if (face === "coy") { const m = r * .095, q = r * (.045 + .05 * talk); g.moveTo(-m + lx, r * .22); g.quadraticCurveTo(-m * .5 + lx, r * .22 - q, lx, r * .22); g.quadraticCurveTo(m * .5 + lx, r * .22 + q, m + lx, r * .22); g.stroke(); }   // 우물쭈물 물결 입
  else if (face === "shy") { g.arc(0, r * .16, r * (.12 + .05 * talk), .1, Math.PI - .1); if (talk > .3) { g.closePath(); g.fill(); } g.stroke(); }
  else { const m = r * .24, d = r * (.17 + .12 * talk); g.moveTo(-m + lx, r * .13 + ly); g.bezierCurveTo(-m + lx, r * .13 + d * 1.35 + ly, m + lx, r * .13 + d * 1.35 + ly, m + lx, r * .13 + ly); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
  const band = (q, w, a, b, c) => { for (const [ww, cc] of [[w + lw * 2, INK_C], [w, c]]) { g.lineWidth = ww; g.strokeStyle = cc; g.beginPath(); g.arc(0, r * .02, q, a, b); g.stroke(); } };
  if (scarf && hide > .02) {   // 목도리를 끌어올려 입을 가림
    const top = r * (1.0 - .93 * hide), low = () => { g.beginPath(); g.moveTo(-r * 1.12, top - r * .06); g.quadraticCurveTo(0, top + r * .16, r * 1.12, top - r * .06); g.lineTo(r * 1.12, r * 1.2); g.lineTo(-r * 1.12, r * 1.2); g.closePath(); };
    g.save(); g.beginPath(); g.arc(0, r * .02, r * 1.10, 0, 7); g.clip(); g.fillStyle = "#2f8f46"; g.strokeStyle = INK_C; g.lineWidth = lw; low(); g.fill(); g.save(); low(); g.clip(); g.strokeStyle = "#f7efdc"; g.lineWidth = r * .10; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * r * .34, top - r * .2); g.lineTo(i * r * .27, r * 1.3); g.stroke(); } g.restore(); low(); g.strokeStyle = INK_C; g.stroke(); g.restore();
  }
  if (scarf) {   // 목도리
    const tail = (a, len, w) => { g.save(); g.rotate(a); g.lineWidth = lw; g.strokeStyle = INK_C; g.fillStyle = "#2f8f46"; g.beginPath(); g.roundRect(-w / 2, 0, w, len, r * .05); g.fill(); g.stroke(); g.fillStyle = "#f7efdc"; for (const p of [.55, .78]) g.fillRect(-w / 2 + lw / 2, len * p, w - lw, len * .10); g.lineWidth = lw * .9; for (let i = 0; i < 4; i++) { const fx = -w / 2 + w * (i + .5) / 4; g.beginPath(); g.moveTo(fx, len); g.lineTo(fx, len + r * .09); g.stroke(); } g.restore(); };
    g.lineCap = "round"; g.save(); g.translate(r * .60, r * .98); tail(-.22, r * .62, r * .28); tail(.10, r * .52, r * .28); g.restore();
    band(r * 1.12, r * .27, .26, Math.PI - .26, "#2f8f46"); g.lineCap = "butt"; g.strokeStyle = "#f7efdc"; g.lineWidth = r * .27;
    for (let i = 0; i < 7; i++) { const a = .42 + i * .36; if (Math.abs(a - 1.02) < .2) continue; g.beginPath(); g.arc(0, r * .02, r * 1.12, a, a + .10); g.stroke(); }
    g.lineCap = "round"; g.fillStyle = "#37a552"; g.strokeStyle = INK_C; g.lineWidth = lw; g.beginPath(); g.ellipse(r * .60, r * .97, r * .20, r * .17, -.5, 0, 7); g.fill(); g.stroke();
  }
  if (hat) {     // 산타 모자. cap이 1이면 눈까지 푹 눌러씀
    const q = g.createLinearGradient(-r * .6, -r * 1.2, r * .7, -r * 1.6), brim = (g2) => { g2.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 8 - 1) * (.62 + .56 * cap); g2.lineTo(r * 1.12 * Math.sin(a), r * (-1.10 + .97 * cap + (1 - Math.cos(a)) * 1.12 * (1 - .75 * cap))); } };
    q.addColorStop(0, "#d42536"); q.addColorStop(1, "#8f0f1c"); g.save(); g.rotate(.13 * (1 - cap * .5)); g.fillStyle = q; g.strokeStyle = INK_C; g.lineWidth = lw;
    if (cap > .02) { g.save(); brim(g); g.lineTo(r * 1.5, -r * 1.6); g.lineTo(-r * 1.5, -r * 1.6); g.closePath(); g.clip(); g.beginPath(); g.arc(0, r * .02, r * 1.25, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.moveTo(-r * .64, -r * .98); g.bezierCurveTo(-r * .50, -r * 1.62, -r * .02, -r * 1.98, r * .42, -r * 1.86); g.bezierCurveTo(r * .78, -r * 1.76, r * .96, -r * 1.52, r * 1.02, -r * 1.30); g.bezierCurveTo(r * .82, -r * 1.42, r * .66, -r * 1.40, r * .64, -r * .98); if (cap < .02) g.closePath(); g.fill(); g.stroke();
    if (cap > .02) { g.beginPath(); g.moveTo(-r * .60, -r * 1.02); g.lineTo(r * .60, -r * 1.02); g.lineWidth = r * .16; g.strokeStyle = q; g.stroke(); g.strokeStyle = INK_C; g.lineWidth = lw; }
    g.beginPath(); g.moveTo(r * .30, -r * 1.62); g.quadraticCurveTo(r * .50, -r * 1.56, r * .62, -r * 1.36); g.stroke();
    for (const [w, c] of [[r * .25 + lw * 2, INK_C], [r * .25, "#fffdf6"]]) { g.lineWidth = w; g.strokeStyle = c; brim(g); g.stroke(); }
    g.fillStyle = "#fffdf6"; g.strokeStyle = INK_C; g.lineWidth = lw; g.beginPath(); g.arc(r * 1.03, -r * 1.22, r * .16, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  g.restore();
}
// '나'의 손 (화면 속에서 나는 손가락뿐이므로). (x, y) = 손가락 끝, s = 손가락 길이. kind: 없음 = 가리키기, "v" = 브이, "hold" = 주먹(위에 물건)
function dtHand(g, x, y, s, ang, kind) {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = g.lineJoin = "round";
  const two = kind === "v", F = two ? [[-.30, .10, -.04, 1.05], [.34, .12, .10, 1.05]] : kind ? [] : [[0, .16, 0, 1.15]], sh = kind ? 0 : .20, lw = s * .055;   // sh: 가리킬 땐 검지가 손 바깥쪽
  g.fillStyle = "#1f5fd6"; g.strokeStyle = INK_C; g.lineWidth = lw; g.beginPath(); g.roundRect(-s * .36, s * 1.72, s * .84, s * 12, s * .1); g.fill(); g.stroke(); g.fillStyle = "#fffdf6"; g.beginPath(); g.roundRect(-s * .42, s * 1.60, s * .96, s * .26, s * .12); g.fill(); g.stroke();
  for (const [e, c] of [[lw * 2, INK_C], [0, "#fff"]]) {
    g.strokeStyle = g.fillStyle = c; g.lineWidth = s * .30 + e; for (const [a, b, m, n] of F) { g.beginPath(); g.moveTo(a * s, b * s); g.lineTo(m * s, n * s); g.stroke(); }
    g.beginPath(); g.roundRect((sh - .32) * s - e / 2, s * .92 - e / 2, s * .76 + e, s * .74 + e, s * .26); g.fill();
    g.lineWidth = s * .24 + e; g.beginPath(); g.moveTo((sh - .26) * s, s * 1.40); g.lineTo((sh - .46) * s, s * 1.06); g.stroke();
  }
  g.strokeStyle = INK_C; g.lineWidth = lw; for (const q of two ? [.22] : kind ? [-.06, .12, .28] : [.20, .36, .50]) { g.beginPath(); g.moveTo(s * q, s * .96); g.lineTo(s * q, s * 1.20); g.stroke(); }
  g.restore();
}
function dtHeart(g, x, y, q, c = "#ff4f7e", rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, q); g.bezierCurveTo(-q * 1.7, -q * .1, -q * .8, -q * 1.2, 0, -q * .35); g.bezierCurveTo(q * .8, -q * 1.2, q * 1.7, -q * .1, 0, q); g.closePath();
  g.fillStyle = c; g.fill(); g.strokeStyle = INK_C; g.lineWidth = Math.max(1.5, q * .13); g.lineJoin = "round"; g.stroke(); g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(-q * .5, -q * .35, q * .18, q * .11, -.6, 0, 7); g.fill(); g.restore();
}
// 큰 트리. lit 0~1 = 불이 아래에서 위로 켜진 정도
const DT_ORN = (() => { const a = []; for (let row = 0; row < 11; row++) { const n = 2 + Math.floor(row * .72); for (let i = 0; i < n; i++) a.push([(row + .8) / 11.4, ((i + .5) / n - .5) * 2 * .80 + ((row * 37 + i * 53) % 11 - 5) * .014, (row * 2 + i * 3) % 5, (row * 7 + i * 13) % 10 / 10]); } return a; })();
function dtTree(g, x, base, h, lit, t) {
  const w = h * .36, top = base - h, lw = Math.max(2, h * .008), T = 5; g.lineJoin = g.lineCap = "round"; g.strokeStyle = INK_C; g.lineWidth = lw;
  g.fillStyle = "#4a2d18"; g.beginPath(); g.rect(x - h * .045, base - h * .08, h * .09, h * .10); g.fill(); g.stroke();
  if (lit > 0) glow(g, x, base - h * .42, w * 2.5, h * .85, "255,190,90", .42 * lit);
  for (let i = T - 1; i >= 0; i--) {
    const y0 = top + h * (.05 + i * .148), y1 = top + h * (.32 + i * .155), q = w * (.34 + i * .165), n = 5 + i, l = Math.max(0, Math.min(1, lit * 1.5 - (T - 1 - i) * .12));
    const gr = g.createLinearGradient(x - q, y1, x + q, y0); const c = (a, b) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * l))})`; gr.addColorStop(0, c([20, 66, 56], [47, 140, 84])); gr.addColorStop(1, c([10, 38, 40], [18, 84, 58]));
    g.fillStyle = gr; g.strokeStyle = INK_C; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y0 - h * .04); g.quadraticCurveTo(x + q * .42, y0 + (y1 - y0) * .55, x + q, y1);
    for (let j = 0; j < n; j++) { const a = x + q - q * 2 * j / n, b = x + q - q * 2 * (j + 1) / n; g.quadraticCurveTo((a + b) / 2, y1 + h * .040, b, y1 - (j === n - 1 ? 0 : h * .006)); } g.quadraticCurveTo(x - q * .42, y0 + (y1 - y0) * .55, x, y0 - h * .04); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = `rgba(240,246,255,${.55 + .4 * l})`; g.lineWidth = h * .014; g.beginPath(); g.moveTo(x - q * .93, y1 - h * .012); g.quadraticCurveTo(x - q * .52, y1 - (y1 - y0) * .22, x - q * .30, y1 - (y1 - y0) * .52); g.stroke();
  }
  for (const [v, u, ci, ph] of DT_ORN) {
    const yy = top + h * (.10 + v * .84), xx = x + u * w * (.10 + v * .84), on = Math.max(0, Math.min(1, (lit * 1.25 - (1 - v)) * 9)), tw = .75 + .25 * Math.sin(t * 5 + ph * 20), q = h * .0135;
    g.fillStyle = on > .5 ? DT_PAL[ci] : "#4b5a60"; g.strokeStyle = INK_C; g.lineWidth = lw * .7; g.beginPath(); g.arc(xx, yy, q * (1 + .5 * on * (1 - Math.min(1, Math.max(0, lit * 1.25 - (1 - v)) * 4))), 0, 7); g.fill(); g.stroke();
    if (on) { const rgb = [[255, 216, 74], [255, 90, 74], [90, 200, 255], [255, 143, 192], [141, 240, 138]][ci].join(); glow(g, xx, yy, q * 4.6, q * 4.6, rgb, .75 * on * tw); g.fillStyle = `rgba(255,255,255,${.85 * on})`; g.beginPath(); g.arc(xx, yy, q * .45, 0, 7); g.fill(); }
  }
  const s = Math.max(0, Math.min(1, (lit - .82) * 6)), R = h * .058, sy = top - h * .005; if (s) glow(g, x, sy, R * 6, R * 6, "255,225,130", .9 * s);
  g.fillStyle = s ? "#fff0a0" : "#66705f"; g.strokeStyle = INK_C; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? R * .46 : R * (1 + .25 * s * Math.max(0, Math.sin(t * 6))); g.lineTo(x + Math.sin(a) * q, sy - Math.cos(a) * q); } g.closePath(); g.fill(); g.stroke();
}
// 밤거리 배경 (한 번만 그려 두고 씀)
function dtStreet(W, H, d = 1) {
  const c = document.createElement("canvas"); c.width = W * d; c.height = H * d; const g = c.getContext("2d"); g.scale(d, d); const gy = H * .635;
  let q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, "#0b1030"); q.addColorStop(.55, "#2a2358"); q.addColorStop(1, "#7a4a78"); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.25 + (i * 7 % 10) / 16})`; g.beginPath(); g.arc(dtRnd(i, 1) * W, dtRnd(i, 2) * gy * .6, .6 + (i % 3) * .45, 0, 7); g.fill(); }
  g.lineWidth = 3; g.strokeStyle = INK_C; g.lineJoin = "round";
  const uw = Math.max(64, Math.min(W * .19, 130));                         // 양옆 가게들 (가운데로 갈수록 낮아짐)
  for (const side of [-1, 1]) for (let i = 2; i >= 0; i--) {
    const w = uw * (1.15 - i * .22), x = side < 0 ? i * uw * .82 - uw * .28 : W - i * uw * .82 + uw * .28 - w, h = H * (.36 - i * .075 + (side > 0 ? .02 : 0)), y = gy - h, wall = [["#4a2c46", "#352252"], ["#2c3560", "#51304a"], ["#3a2a58", "#2a3058"]][i][side < 0 ? 0 : 1];
    g.fillStyle = wall; g.fillRect(x, y, w, h + 8); g.strokeRect(x, y, w, h + 8);
    g.fillStyle = "#eef3ff"; g.beginPath(); g.roundRect(x - 5, y - 9, w + 10, 13, 6); g.fill(); g.stroke();
    const cols = 2, rw = w * .24, rh = rw * 1.25; for (let r = 0; y + 22 + r * rh * 1.6 < gy - h * .42; r++) for (let m = 0; m < cols; m++) { const on = (r * 5 + m * 3 + i * 2 + (side > 0 ? 1 : 0)) % 4 !== 0, wx = x + w * (m + .5) / cols - rw / 2, wy = y + 20 + r * rh * 1.6; if (on) glow(g, wx + rw / 2, wy + rh / 2, rw * 1.6, rh * 1.4, "255,190,90", .35); g.fillStyle = on ? "#ffd27a" : "#1d2144"; g.fillRect(wx, wy, rw, rh); g.lineWidth = 2; g.strokeRect(wx, wy, rw, rh); g.beginPath(); g.moveTo(wx + rw / 2, wy); g.lineTo(wx + rw / 2, wy + rh); g.stroke(); g.lineWidth = 3; }
    const ay = gy - h * .34, aw = w * .92, ax = x + (w - aw) / 2, n = 5; glow(g, x + w / 2, gy - h * .12, w * .8, h * .24, "255,180,80", .5); g.fillStyle = "#ffcf7a"; g.fillRect(ax + 5, ay + 8, aw - 10, h * .34 - 8); g.strokeRect(ax + 5, ay + 8, aw - 10, h * .34 - 8);   // 진열창 + 차양
    for (let m = 0; m < n; m++) { g.fillStyle = m % 2 ? "#fff8ea" : (side < 0 ? "#d63a2a" : "#2f8f46"); g.beginPath(); g.moveTo(ax + aw * m / n, ay - 4); g.lineTo(ax + aw * (m + 1) / n, ay - 4); g.lineTo(ax + aw * (m + 1) / n, ay + 12); g.arc(ax + aw * (m + .5) / n, ay + 12, aw / n / 2, 0, Math.PI); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; }
  }
  q = g.createLinearGradient(0, gy, 0, H); q.addColorStop(0, "#c9cdf0"); q.addColorStop(.35, "#8d93c8"); q.addColorStop(1, "#3c4180"); g.fillStyle = q; g.beginPath(); g.moveTo(0, gy + 6); g.bezierCurveTo(W * .25, gy - 10, W * .7, gy + 14, W, gy); g.lineTo(W + 9, gy); g.lineTo(W + 9, H + 9); g.lineTo(-9, H + 9); g.lineTo(-9, gy + 6); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 3; const x = (i * .37 % 1) * W, y = gy + H * (.07 + (i * .213 % 1) * .27); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + W * .06, y - 6, x + W * .12, y); g.stroke(); }
  return c;
}
// 네컷 중 한 컷
const DT_BG = [["#ffd9e4", "#ff9dbb"], ["#d9ecff", "#8fbdf5"], ["#fff0c2", "#ffcf5c"], ["#ddf5dc", "#8fd19a"]];
function dtCut(g, x, y, w, h, i) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, DT_BG[i][0]); q.addColorStop(1, DT_BG[i][1]); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,.28)"; for (let m = 0; m < 7; m++) { g.beginPath(); g.moveTo(w * m / 6 - w * .03, 0); g.quadraticCurveTo(w * m / 6 + w * .03, h * .5, w * m / 6 - w * .04, h); g.lineTo(w * m / 6 + w * .03, h); g.quadraticCurveTo(w * m / 6 + w * .08, h * .5, w * m / 6 + w * .02, 0); g.fill(); }
  const bw = w, bh = h; w = Math.min(w, h * .955); h = Math.min(h, w * 1.05); g.translate((bw - w) / 2, (bh - h) / 2); const u = Math.min(w, h);   // 화면 전체로 그릴 땐 가운데에 네컷 비율로
  if (i === 0) { dtButton(g, w * .42, h * .64, u * .235, { face: "coy", look: [-1, .3], blush: 1, tilt: -.10 }); dtHand(g, w * .82, h * .42, u * .20, .12, "v"); }                          // 카메라를 못 봄
  if (i === 1) { dtButton(g, w * .43, h * .64, u * .24, { face: "shut", blush: 1, tilt: -.16, sq: .35 }); dtHand(g, w * .655, h * .635, u * .21, -1.12); }                                    // 볼 콕
  if (i === 2) { dtButton(g, w * .40, h * .66, u * .235, { face: "shy", blush: 1, cap: 1, tilt: .07 }); dtHeart(g, w * .14, h * .22, u * .05, "#ff8fb0", -.3); dtHeart(g, w * .62, h * .13, u * .04, "#ff8fb0", .2); dtHand(g, w * .80, h * .34, u * .22, .06, "hold"); dtHeart(g, w * .795, h * .42, u * .14, "#ff4f7e", .10); }   // 하트를 주니까 모자로 숨음
  if (i === 3) { dtButton(g, w * .56, h * .80, u * .40, { face: "shy", blush: 1, hide: 1, tilt: .10 }); dtHand(g, w * .10, h * .46, u * .20, -.10, "v"); }                                     // 목도리로 숨음
  g.restore();
}

/* ---------- 이벤트 ---------- */
// 오르골 소리로 징글벨 (1857년 곡, 저작권 없음). 불이 켜지면(warm) 한 겹 더 두꺼워짐
const DT_TUNE = [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, .5], [659, 4], [698, 1], [698, 1], [698, 1.5], [698, .5], [698, 1], [659, 1], [659, 1], [659, .5], [659, .5], [784, 1], [784, 1], [698, 1], [587, 1], [523, 4]];
function dtTune(k, warm) {
  const beat = 290, bars = [[262, 330], [262, 330], [262, 330], [262, 330], [175, 440], [262, 330], [196, 494], [262, 330]];   // 반주: 마디마다 [낮은음, 화음], 4박씩
  const play = (i) => { const [f, n] = DT_TUNE[i % DT_TUNE.length]; tone(f * 2, .9, { type: "sine", vol: .08 }); tone(f * 4, .35, { type: "sine", vol: .022 }); if (warm()) tone(f, .8, { type: "triangle", vol: .035 }); k.at(n * beat, () => play(i + 1)); };
  const pad = (i) => { const [lo, hi] = bars[(i >> 2) % 8]; tone(i % 2 ? hi : lo, .7, { type: "triangle", vol: i % 2 ? .03 : .05 }); if (i % 2) tone(392, .6, { type: "sine", vol: .025 }); k.at(beat, () => pad(i + 1)); };
  k.at(250, () => { play(0); pad(0); });
}
// 눈에 꽂힌 "누르지 마시오" 팻말. (x, y) = 땅에 꽂힌 자리, s = 판 너비, down = 눈 속으로 숨은 정도(0~1)
function dtSign(g, x, y, s, down) {
  g.save(); g.beginPath(); g.rect(x - s, y - s * 2, s * 2, s * 2.02); g.clip(); g.translate(x, y + s * 1.2 * down); g.rotate(-.07 + Math.sin(down * 9) * .05); g.lineJoin = "round"; g.strokeStyle = INK_C; g.lineWidth = s * .035;
  g.fillStyle = "#a9713f"; g.beginPath(); g.rect(-s * .05, -s * .55, s * .10, s * .60); g.fill(); g.stroke();
  g.fillStyle = "#fffdf6"; g.beginPath(); g.rect(-s / 2, -s * 1.05, s, s * .58); g.fill(); g.stroke(); g.fillStyle = INK_C; g.textAlign = "center"; g.textBaseline = "middle";
  const w = tr("누르지 마시오").split(" "), l = [w.slice(0, Math.ceil(w.length / 2)).join(" "), w.slice(Math.ceil(w.length / 2)).join(" ")]; g.font = `700 ${s * (l[0].length > 4 ? .17 : .23)}px Galmuri11,"Do Hyeon","Malgun Gothic",sans-serif`;
  l.forEach((q, i) => g.fillText(q, 0, s * (-.89 + i * .25))); g.restore();
}
const dtNear = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function dateShow(k) {
  const S = { t: 0, face: "happy", look: [0, 0], blush: 0, bl: 0, talkUntil: 0, lit: -1, press: -9, flash: -9, cut: -1, wait: false, wig: -9, hearts: [], sink: 0, sinkTo: 0, hide: 0, hideTo: 0, lean: 0, leanTo: 0, shake: 0, cap: 0, capTo: 0, fall: -1, puff: -9 };   // sink 눈 속으로 숨음(0~1)
  const geo = (W, H) => { const r = Math.min(W * .215, H * .125); return { x: W / 2, y: H * .60, r }; };
  let street = null, sw = 0, sh = 0;
  const flakes = Array.from({ length: PHONE ? 60 : 90 }, (_, i) => ({ x: dtRnd(i, 3), y: dtRnd(i, 4), r: 1.2 + (i * 7 % 10) / 4.5, v: .035 + (i * 13 % 10) * .006, p: i }));
  const snow = (g, t, W, H, front) => { g.fillStyle = "#fff"; for (const f of flakes) { if ((f.r > 2.4) !== front) continue; const fx = ((f.x + Math.sin(t * .7 + f.p) * .02 + t * .006) % 1 + 1) % 1 * W, fy = ((f.y + f.v * t * (front ? 1.7 : 1)) % 1.04 - .02) * H, G = geo(W, H); g.globalAlpha = front ? .9 * Math.max(0, Math.min(1, (Math.hypot(fx - G.x, fy - G.y) / G.r - 1) * 4)) : .6; g.beginPath(); g.arc(fx, fy, f.r * (front ? 1.25 : .9), 0, 7); g.fill(); } g.globalAlpha = 1; };
  const hit = document.createElement("button"); hit.className = "dt-hit"; hit.setAttribute("aria-label", tr("버튼 누르기")); hit.hidden = true; k.add(hit);
  const bub = k.div("dt-bubble"), opts = k.div("dt-opts"); bub.hidden = opts.hidden = true;
  const cv = fxStage(k, 60, (g, t, W, H) => {
    S.t = t; const { x, y, r } = geo(W, H); if (sw !== W || sh !== H) { street = dtStreet(W, H, Math.min(2, devicePixelRatio || 1)); sw = W; sh = H; place(); }
    const lit = S.lit < 0 ? 0 : dtNear(0, 1.5, t - S.lit); g.drawImage(street, 0, 0, W, H);
    snow(g, t, W, H, false); dtTree(g, x, H * .665, Math.min(H * .50, W * 1.15), lit, t);
    if (lit) { glow(g, x, H * .72, W * .75, H * .16, "255,200,110", .55 * lit); glow(g, x, H * .68, W * .4, H * .08, "255,240,190", .4 * lit); }
    // 전구 줄
    for (const [y0, sag, off] of [[.045, .045, 0], [.10, .055, .5]]) { const f = (u) => H * (y0 + sag * 4 * u * (1 - u)); g.strokeStyle = "#0b0d1e"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, f(0)); for (let i = 1; i <= 16; i++) g.lineTo(W * i / 16, f(i / 16)); g.stroke(); for (let i = 0; i < 9; i++) { const u = (i + off) / 8.5, bx = W * u, by = f(Math.min(1, u)) + 6, a = .45 + .55 * lit * (.7 + .3 * Math.sin(t * 6 + i * 2)); glow(g, bx, by, 20, 20, "255,205,110", a * .8); g.fillStyle = "#ffe6a0"; g.beginPath(); g.arc(bx, by, 4.5, 0, 7); g.fill(); } }
    // 눈더미 위의 버튼
    S.bl += ((S.blushTo || 0) - S.bl) * .08; for (const q of ["sink", "hide", "cap", "lean"]) S[q] += (S[q + "To"] - S[q]) * .13; bub.style.top = y - r * (2.12 - S.sink * 1.25) + "px"; const p = t - S.press, sq = p < .5 ? Math.max(0, Math.sin(Math.min(1, p / .12) * Math.PI / 2)) * Math.max(0, 1 - Math.max(0, p - .12) / .3) : 0, talk = t < S.talkUntil ? .5 + .5 * Math.sin(t * 34) : 0, wig = t - S.wig < .7 ? Math.sin((t - S.wig) * 26) * .10 * (1 - (t - S.wig) / .7) : 0;
    g.fillStyle = "rgba(20,22,60,.45)"; g.beginPath(); g.ellipse(x, y + r * 1.36, r * 1.5, r * .24, 0, 0, 7); g.fill();
    g.fillStyle = lit ? "#fff3dc" : "#dfe4fb"; g.strokeStyle = INK_C; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r * 1.9, y + r * 1.52); g.bezierCurveTo(x - r * 1.5, y + r * .98, x - r * .7, y + r * 1.02, x, y + r * 1.02); g.bezierCurveTo(x + r * .8, y + r * 1.0, x + r * 1.5, y + r * 1.0, x + r * 1.95, y + r * 1.52); g.quadraticCurveTo(x, y + r * 1.78, x - r * 1.9, y + r * 1.52); g.fill(); g.stroke();
    if (S.wait) { const q = (t * 1.1) % 1; g.strokeStyle = `rgba(255,255,255,${.9 * (1 - q)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r * (1.25 + q * .45), 0, 7); g.stroke(); }
    const deep = Math.min(1, Math.max(0, S.sink) * 5), fid = S.wait ? Math.sin(t * 5) * .035 : Math.sin(t * 2.6) * .06, shk = S.shake ? Math.sin(t * 60) * r * .012 : 0;   // fid: 몸을 배배 꼼, lean: 옆으로 몸을 뺌
    g.save(); if (deep > .01) { g.beginPath(); g.rect(0, 0, W, y + r * (1.95 - .62 * deep)); g.clip(); }
    dtButton(g, x + fid * r * .7 + S.lean * r * .30 + shk, y + r * 1.6 * S.sink + Math.sin(t * 2.2) * r * .02, r, { face: S.face, look: S.look, blush: S.bl, talk, tilt: wig + fid + S.lean * .20, sq, hide: S.hide, cap: S.cap, blink: (t % 3.3) > 3.18 }); g.restore();
    if (deep > .01) { const Y = y + r * (1.62 - .60 * deep); g.fillStyle = lit ? "#fff3dc" : "#dfe4fb"; g.strokeStyle = INK_C; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r * 1.9, y + r * 1.52); g.bezierCurveTo(x - r * 1.7, Y, x - r * 1.2, Y - r * .02, x - r * .5, Y + r * .04); g.bezierCurveTo(x, Y + r * .10, x + r * .4, Y - r * .02, x + r * .9, Y); g.bezierCurveTo(x + r * 1.5, Y, x + r * 1.75, y + r * 1.3, x + r * 1.95, y + r * 1.52); g.quadraticCurveTo(x, y + r * 1.78, x - r * 1.9, y + r * 1.52); g.fill(); g.stroke(); }   // 앞쪽 눈더미
    const fa = S.fall < 0 ? 0 : dtNear(0, .55, t - S.fall), px = x - r * 1.40, py = y + r * 1.66; if (fa < 1) dtSign(g, px, py, r * .98, fa);   // 눌러달라고 할 땐 팻말을 눈 속에 슬쩍 숨김
    g.fillStyle = lit ? "#fff3dc" : "#dfe4fb"; g.strokeStyle = INK_C; g.lineWidth = 2.5; g.beginPath(); g.ellipse(px, py + r * .02, r * .24, r * .10, 0, Math.PI, 0); g.fill(); g.stroke();
    if (t - S.puff < 1.4) for (let i = 0; i < 5; i++) { const a = t - S.puff - i * .09, sd = i % 2 ? 1 : -1; if (a < 0 || a > .9) continue; g.globalAlpha = Math.min(1, (1 - a / .9) * 2.2); g.fillStyle = "#fff"; g.strokeStyle = INK_C; g.lineWidth = 2; g.beginPath(); g.arc(x + sd * r * (1.15 + a * .7), y - r * (.55 + a * .9 + i * .08), r * (.10 + a * .16), 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }   // 김이 폭폭
    for (const h of S.hearts) { const a = t - h.t; if (a < 0 || a > 2.2) continue; g.globalAlpha = Math.min(1, a * 6) * (1 - dtNear(1.4, 2.2, a)); dtHeart(g, x + h.x * r + Math.sin(a * 3 + h.x * 5) * r * .12, y - r * (1.0 + a * 1.15), r * h.s * dtNear(-.1, .25, a), h.c, Math.sin(a * 2 + h.x) * .3); g.globalAlpha = 1; }
    snow(g, t, W, H, true);
    if (S.cut >= 0) dtCut(g, 0, 0, W, H, S.cut);   // 찰칵 할 때마다 찍힌 사진이 화면 가득
    if (S.flash > 0 && t - S.flash < .4) { g.fillStyle = `rgba(255,255,255,${.95 * (1 - (t - S.flash) / .4)})`; g.fillRect(0, 0, W, H); }
  });
  k.anim(cv, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: "both" });
  function place() { const { x, y, r } = geo(innerWidth, innerHeight); Object.assign(hit.style, { left: x - r * 1.25 + "px", top: y - r * 1.25 + "px", width: r * 2.5 + "px", height: r * 2.5 + "px" }); bub.style.top = y - r * 2.12 + "px"; opts.style.top = y + r * 1.95 + "px"; }
  place();
  const say = (text, face, o = {}) => {
    text = tr(text); bub.textContent = text; bub.hidden = false; bub.getAnimations().forEach((a) => a.cancel()); k.anim(bub, [{ scale: ".3", opacity: 0 }, { scale: "1.06", opacity: 1, offset: .7 }, { scale: "1", opacity: 1 }], { duration: 260, easing: "ease-out" });
    if (face) S.face = face; S.look = o.look || [0, 0]; S.blushTo = o.blush ?? .8; S.sinkTo = o.sink || 0; S.hideTo = o.hide || 0; S.capTo = o.cap || 0; S.leanTo = o.lean || 0; S.shake = 0; if (S.blushTo >= 1) S.puff = S.t; S.talkUntil = S.t + Math.min(1.1, .25 + text.length * .06); snd("babble", { vol: o.vol || .3, rate: rand(1.3, 1.5) });
  };
  const track = (n) => { try { typeof gtag === "function" && gtag("event", n); } catch (e) {} };
  const peek = (x, ms) => k.at(ms, () => { S.look = [x, .3]; });   // 눈치 보기
  // 1막: 콕 눌리자 깜짝 놀라 눈 속으로 숨었다가, 눈만 내밀고
  noiseF(3, { type: "lowpass", freq: 500, to: 260, vol: .05 }); track("date_start"); S.face = "coy";
  k.at(300, () => { S.press = S.t; say("앗…!", "shut", { blush: 1 }); snd("squeak", { vol: .5 }); });
  k.at(950, () => { bub.hidden = true; S.sinkTo = .95; S.face = "tight"; });
  dtTune(k, () => S.lit >= 0);
  k.at(1600, () => say("저기… 오늘 뭐 해?", "coy", { sink: .50, look: [-1, 0], blush: 1 })); peek(1, 2150);
  k.at(2300, () => {
    opts.innerHTML = `<button class="a">${tr("약속 없음")}</button><button class="b">${tr("바쁨")}</button>`; opts.hidden = false; k.anim(opts, [{ opacity: 0, translate: "-50% 20px" }, { opacity: 1, translate: "-50% 0" }], { duration: 260, easing: "ease-out" });
    let done = false; const ans = (f) => { if (done) return; done = true; clearTimeout(idle); opts.hidden = true; f(); };
    const idle = k.at(8000, () => ans(() => { say("…좋다는 걸로 알게", "shy", { hide: 1, blush: 1 }); k.at(2000, hold); }));
    opts.querySelector(".a").onclick = () => { snd("bubble", { vol: .5 }); ans(() => { say("지, 진짜…?", "happy", { blush: 1 }); S.wig = S.t; k.at(1000, () => { S.face = "shy"; S.hideTo = 1; }); k.at(2000, hold); }); };
    opts.querySelector(".b").onclick = () => { snd("bubble", { vol: .5 }); ans(() => { say("아… 응…", "coy", { look: [0, 1], sink: .95, blush: .3 }); snd("scratch", { vol: .25 }); k.at(1300, () => { say("…바쁜데 버튼은 왜 눌렀어?", "coy", { sink: .46, look: [-1, .2], blush: 1 }); peek(1, 700); }); k.at(3300, hold); }); };
  });
  // 2막: 손이 없는 버튼
  function hold() {
    say("손… 잡아도 돼?", "coy", { look: [-1, .3], hide: .8, lean: -1, blush: 1 }); peek(1, 700); peek(-1, 1100);
    k.at(1500, () => { say("…아", "oh", { look: [-1, .7], blush: .5 }); snd("scratch", { vol: .35 }); }); k.at(2050, () => { S.look = [1, .7]; });
    k.at(2700, () => say("나 손이 없네…", "coy", { cap: 1, sink: .12, blush: 1, look: [0, 1] }));   // 민망해서 모자를 눌러씀
    k.at(4300, () => {
      say("그럼… 살짝만 눌러줘", "coy", { look: [-1, .4], hide: .45, blush: 1 }); k.at(800, () => { if (S.wait) { S.face = "tight"; S.hideTo = 0; S.shake = 1; } }); S.wait = true; k.at(450, () => { S.fall = S.t; }); k.at(500, () => noiseF(.4, { type: "lowpass", freq: 900, to: 300, vol: .12 })); hit.hidden = false; let done = false;
      const push = (real) => { if (done) return; done = true; clearTimeout(n1); clearTimeout(n2); hit.hidden = true; S.wait = false; S.shake = 0; if (real) { S.press = S.puff = S.t; S.face = "shut"; sfx.press(); buzz([20, 60, 30]); } k.at(real ? 420 : 900, lights); };
      const n1 = k.at(7000, () => { say("…나만 부끄러워?", "coy", { hide: 1, blush: 1, look: [-1, 0] }); S.wig = S.t; }), n2 = k.at(13000, () => { say("괘, 괜찮아. 마음만 받을게", "shy", { blush: 1 }); push(false); });
      hit.onpointerdown = (e) => { e.preventDefault(); push(true); }; hit.onclick = () => push(true);
    });
  }
  // 3막: 불이 켜지고, 네컷 사진
  function lights() {
    bub.hidden = true; S.face = "love"; S.blushTo = 1; S.hideTo = S.capTo = S.sinkTo = S.leanTo = 0; S.lit = S.t; snd("switch", { vol: .7 }); [523, 659, 784, 988, 1175, 1319, 1568, 2093].forEach((f, i) => tone(f, .7, { type: "sine", vol: .075, at: i * .15 }));
    k.at(1250, () => { snd("glint", { vol: .8 }); [523, 659, 784, 1047].forEach((f) => tone(f, 1.8, { type: "triangle", vol: .05 })); });
    for (let i = 0; i < 9; i++) S.hearts.push({ t: S.t + .15 + i * .17, x: ((i * .618) % 1 - .5) * 2.1, s: .16 + (i * 3 % 5) * .035, c: ["#ff4f7e", "#ff8fb0", "#ffd84a"][i % 3] });
    k.at(1700, () => { say("…심장까지 눌렸어", "shy", { hide: 1, lean: -.6, blush: 1 }); revealNow(); });
    k.at(3400, () => say("사, 사진 찍을래…?", "coy", { look: [1, .2], blush: 1 }));
    [4500, 4950, 5400, 5850].forEach((ms, i) => k.at(ms, () => { bub.hidden = true; S.flash = S.t; S.cut = i; noise(.05, { vol: .6, hp: 2500 }); noise(.08, { vol: .45, hp: 1500, at: .08 }); }));
    k.at(6300, () => { datePhotoOpen(); track("date_done"); });
    k.at(6700, k.end);
  }
}

/* ---------- 네컷 사진 ---------- */
let datePhotoUrl = "", datePhotoThen = null;   // datePhotoThen: 사진을 닫으면 한 번 실행 (업적 배너가 사진을 가리지 않게)
function datePhotoDraw() {   // 1080×1350 (인스타 세로 피드 크기)
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = "#1a1a1a"; g.fillRect(0, 0, W, H); const m = 40, gap = 22, w = (W - m * 2 - gap) / 2, h = 512;
  for (let i = 0; i < 4; i++) dtCut(g, m + (i % 2) * (w + gap), m + Math.floor(i / 2) * (h + gap), w, h, i);
  const F = (z, b = 700) => `${b} ${z}px "Galmuri11","Do Hyeon","Malgun Gothic",sans-serif`, D = new Date(), y = m * 2 + h * 2 + gap; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  const cap = tr("버튼이랑 데이트함"); let z = 66; do { g.font = F(z); } while (g.measureText(cap).width > W - 120 && --z > 30); g.fillText(cap, W / 2, y + 50);
  g.font = '700 32px "Space Mono",monospace'; g.fillStyle = "#ffffffb0"; g.fillText(`${D.getFullYear()}.${String(D.getMonth() + 1).padStart(2, "0")}.${String(D.getDate()).padStart(2, "0")}`, W / 2, y + 116);
  g.font = '700 42px "Space Mono",monospace'; g.fillStyle = "#ffd84a"; g.fillText("5bunman.kr/dont-push/date", W / 2, y + 170);
  return c;
}
const datePhotoDone = () => { const f = datePhotoThen; datePhotoThen = null; if (f) f(); };
async function datePhotoOpen() {
  let ov = $("#datePhoto");
  if (!ov) {
    ov = document.createElement("div"); ov.id = "datePhoto"; ov.className = "overlay";
    ov.innerHTML = `<div class="dt-card"><button class="x-btn" aria-label="${tr("닫기")}">✕</button><img alt="${tr("버튼이랑 데이트함")}"><button class="box-btn dt-send">${tr("애인 없는 친구한테 보내기")}</button><button class="dt-save">${tr("사진 저장")}</button></div>`;
    document.body.appendChild(ov); const close = () => { ov.classList.remove("open"); datePhotoDone(); };
    ov.querySelector(".x-btn").onclick = close; ov.addEventListener("click", (e) => { if (e.target === ov) close(); });
    ov.querySelector(".dt-send").onclick = dateSend;
    ov.querySelector(".dt-save").onclick = () => { const a = document.createElement("a"); a.href = datePhotoUrl; a.download = "button_date.png"; a.click(); };
  }
  await Promise.all(["700 40px Galmuri11", '700 30px "Space Mono"'].map((f) => document.fonts.load(f, "버튼이랑데1").catch(() => 0)));
  const blob = await new Promise((r) => datePhotoDraw().toBlob(r, "image/png")); if (!blob) return datePhotoDone();
  if (datePhotoUrl) URL.revokeObjectURL(datePhotoUrl); datePhotoUrl = URL.createObjectURL(blob);
  ov.querySelector("img").src = datePhotoUrl; ov.querySelector(".dt-send").textContent = tr("애인 없는 친구한테 보내기"); ov.classList.add("open"); snd("flip", { vol: .7 });
}
async function dateSend() {
  const b = $("#datePhoto .dt-send"), url = dateUrl(), text = tr("너 오늘 약속 없지? 얘가 기다린대"); try { typeof gtag === "function" && gtag("event", "date_share"); } catch (e) {}
  if (matchMedia("(pointer: coarse)").matches && navigator.share) { try { await navigator.share({ title: tr("애인 있으면 누르지 마시오"), text, url }); } catch (e) { /* 공유창 취소 */ } return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); b.textContent = tr("링크 복사됨! 친구한테 붙여넣기"); } catch (e) { prompt(tr("이 링크를 친구한테 보내세요"), url); }
}

// 초대 링크로 들어온 첫 화면: 안내판이 바뀌고, 누르면 바로 데이트
if (dateInvite) {
  $(".plate-label").textContent = "애인 있으면 누르지 마시오"; $(".plate-label").classList.add("dt-label"); btn.classList.add("dt-invite");
  later(() => { if (dateInvite) speak("약속 없으면 눌러", 60000); }, 900);
}
function dateInviteUsed() {
  dateInvite = false; btn.querySelector(".bubble")?.remove(); $(".plate-label").textContent = tr("누르지 마시오"); $(".plate-label").classList.remove("dt-label"); btn.classList.remove("dt-invite");
  try { history.replaceState(null, "", location.pathname); } catch (e) {}
}
