// 직접 그린 소품과 무대 조명 (에픽·유니크가 이모지 대신 씀)
//   prop("apple")            → 이모지 자리에 그대로 넣는 그림(<img> 문자열, 크기는 글자 크기를 따름). emojiRain·popUp에도 넣을 수 있음
//   fxStage(k, z, draw)      → 화면 전체 캔버스에 매 프레임 draw(g, t초, W, H). k가 끝나면 사라짐
//   litRoom / pool / beam    → 어두운 방 + 빛 웅덩이 + 빛줄기
//   buttonGuy(g, x, y, s, o) → 팔다리 달린 꼬마 버튼
const PROP_SVG = (() => {
  const S = `stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const lg = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c || b}"/></linearGradient>`;
  const rg = (id, a, b, c) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>`;
  return {
    apple: rg("a", "#ff8a6a", "#e0301e", "#8a0f0c") + `<path d="M50 30C36 18 12 26 12 54c0 24 18 40 28 38 6-1 14-1 20 0 10 2 28-14 28-38 0-28-24-36-38-24z" fill="url(#a)" ${S}/><path d="M50 30c-1-9 2-16 8-21" fill="none" ${S}/><path d="M56 20c8-12 20-12 28-9-4 11-16 16-28 9z" fill="#5fbf3a" ${S}/>` + shine("M25 46c2-7 6-10 11-12"),
    ball: rg("a", "#ffc07a", "#ee7a1f", "#a04208") + `<circle cx="50" cy="50" r="42" fill="url(#a)" ${S}/><g fill="none" stroke="#1a1a1a" stroke-width="3.5"><path d="M8 50h84M50 8v84M20 21c18 16 18 42 0 58M80 21c-18 16-18 42 0 58"/></g>` + shine("M27 33c4-6 8-9 14-11"),
    pencil: lg("a", "#ffe07a", "#f2b21c", "#c98408") + `<g transform="rotate(45 50 50)"><path d="M38 14h24v56H38z" fill="url(#a)" ${S}/><path d="M46 14v56M54 14v56" stroke="#a86a00" stroke-width="2"/><path d="M38 70l12 24 12-24z" fill="#f4d9a8" ${S}/><path d="M46 86l4 8 4-8z" fill="#1a1a1a"/><path d="M38 4h24v12H38z" fill="#ff9db8" ${S}/><path d="M38 14h24v7H38z" fill="#c9ccd1" ${S}/></g>`,
    mug: lg("a", "#ffffff", "#e9e4d8", "#b8b0a0") + `<path d="M68 38c26-6 28 32 0 30" fill="none" stroke="#1a1a1a" stroke-width="15"/><path d="M68 38c26-6 28 32 0 30" fill="none" stroke="#e2dccd" stroke-width="7"/><path d="M16 28h54v50c0 8-6 12-12 12H28c-7 0-12-4-12-12z" fill="url(#a)" ${S}/><ellipse cx="43" cy="28" rx="27" ry="8" fill="#5a2d12" ${S}/><circle cx="43" cy="60" r="13" fill="#e0331c" ${S}/><path d="M36 54c2-3 4-4 7-4" stroke="#fff" stroke-opacity=".7" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    book: lg("a", "#6a8dff", "#2f55d4", "#1b327e") + `<path d="M16 20c0-6 4-10 10-10h56v66H28c-7 0-12 4-12 10z" fill="url(#a)" ${S}/><path d="M16 84c0-6 5-10 12-10h54v16H28c-7 0-12-2-12-6z" fill="#fff8e6" ${S}/><path d="M30 80h50M30 85h50" stroke="#c9bfa5" stroke-width="2"/><rect x="34" y="24" width="36" height="22" fill="#ffd84a" ${S}/><path d="M41 32h22M44 39h16" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round"/>`,
    key: lg("a", "#fff0a8", "#f0b520", "#a87208") + `<g transform="rotate(-40 50 50)"><path d="M46 42h42v14h-8v12h-9V56h-7v9h-9v-9h-9z" fill="url(#a)" ${S}/><circle cx="28" cy="49" r="22" fill="url(#a)" ${S}/><circle cx="24" cy="49" r="9" fill="#fff8e6" ${S}/></g>`,
    sock: lg("a", "#ff9a8a", "#e0402c", "#a01c10") + `<path d="M36 10h34v44c0 8-3 13-9 18L42 87c-12 9-30-3-24-17 3-7 18-9 18-20z" fill="url(#a)" ${S}/><path d="M36 10h34v14H36z" fill="#fff" ${S}/><path d="M36 33h34M36 43h34" stroke="#fff" stroke-width="5"/><path d="M19 69c8 2 17 9 19 20" fill="none" stroke="#fff" stroke-width="5"/>`,
    donut: rg("a", "#ffd1e4", "#ff7fb2", "#c43a78") + `<circle cx="50" cy="52" r="42" fill="#c98a45" ${S}/><path d="M50 12c26 0 40 18 39 38-1 9-9 7-12 14-4 9-12 5-19 11-8 7-15 0-24 1-10 1-10-9-16-14C5 49 20 12 50 12z" fill="url(#a)" ${S}/><circle cx="50" cy="48" r="13" fill="#fff3df" ${S}/><g stroke-width="5" stroke-linecap="round"><path d="M27 35l5-5" stroke="#fff"/><path d="M66 26l7 3" stroke="#ffe14a"/><path d="M75 47l3 7" stroke="#59d0ff"/><path d="M29 58l6 5" stroke="#ffe14a"/><path d="M48 24l5-2" stroke="#59d0ff"/><path d="M58 67l7-2" stroke="#fff"/></g>`,
    cookie: rg("a", "#f6cf8e", "#cf944a", "#85521c") + `<path d="M50 8c8 0 10 6 17 7s14 7 13 15 9 13 11 21c2 24-18 41-41 41S8 74 8 50 26 8 50 8z" fill="url(#a)" ${S}/><g fill="#4a2410" stroke="#1a1a1a" stroke-width="2"><circle cx="34" cy="34" r="6"/><circle cx="58" cy="42" r="7"/><circle cx="38" cy="62" r="7"/><circle cx="67" cy="66" r="6"/><circle cx="22" cy="51" r="4"/><circle cx="54" cy="79" r="4"/></g>`,
    balloon: rg("a", "#ffb0a0", "#ef3b2a", "#a3150b") + `<path d="M50 74c-3 8 5 12 0 24" fill="none" stroke="#1a1a1a" stroke-width="3"/><path d="M50 4c22 0 33 17 31 34-2 18-17 32-31 32S21 56 19 38C17 21 28 4 50 4z" fill="url(#a)" ${S}/><path d="M43 77l7-8 7 8z" fill="#c9261a" ${S}/>` + shine("M31 31c1-8 5-13 11-15"),
    note: `<path d="M34 22l46-12v52" fill="none" stroke="#1a1a1a" stroke-width="9" stroke-linejoin="round"/><path d="M34 34l46-12" stroke="#1a1a1a" stroke-width="9"/><path d="M34 22v54" stroke="#1a1a1a" stroke-width="9" stroke-linecap="round"/><g fill="#f6c22b" ${S}><ellipse cx="24" cy="78" rx="15" ry="11" transform="rotate(-18 24 78)"/><ellipse cx="70" cy="65" rx="15" ry="11" transform="rotate(-18 70 65)"/></g>`,
    crown: lg("a", "#fff3b0", "#f6bd1e", "#a86a04") + `<path d="M8 28l22 22L50 14l20 36 22-22-9 54H17z" fill="url(#a)" ${S}/><path d="M17 72h66l-2 13H19z" fill="#c8182b" ${S}/><g ${S}><circle cx="8" cy="26" r="6" fill="#fff0a0"/><circle cx="50" cy="12" r="7" fill="#fff0a0"/><circle cx="92" cy="26" r="6" fill="#fff0a0"/><circle cx="50" cy="58" r="7" fill="#e0301e"/><circle cx="29" cy="62" r="4.5" fill="#3aa0ff"/><circle cx="71" cy="62" r="4.5" fill="#3aa0ff"/></g>` + shine("M24 60l3-8"),
    die: lg("a", "#ffffff", "#f1ede2") + `<path d="M50 6l38 20v46L50 94 12 72V26z" fill="#d9d2c2" ${S}/><path d="M50 6l38 20-38 20-38-20z" fill="url(#a)" ${S}/><path d="M50 46v48L12 72V26z" fill="#ece6d8" ${S}/><g fill="#1a1a1a"><ellipse cx="50" cy="26" rx="7" ry="4.5" fill="#e0301e"/><ellipse cx="24" cy="44" rx="4" ry="6"/><ellipse cx="38" cy="76" rx="4" ry="6"/><ellipse cx="60" cy="56" rx="4" ry="6"/><ellipse cx="78" cy="68" rx="4" ry="6"/><ellipse cx="78" cy="46" rx="4" ry="6"/><ellipse cx="60" cy="78" rx="4" ry="6"/></g>`,
  };
})();
const propURL = (n) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">${PROP_SVG[n]}</svg>`);
const PROP_IMG = {};
function prop(n) { return `<img class="prop" alt="" draggable="false" src="${PROP_IMG[n] || (PROP_IMG[n] = propURL(n))}">`; }
// 글자면 글자로, prop()이면 그림으로 넣음 (목록을 주면 하나 고름)
function putProp(el, v) { v = Array.isArray(v) ? pick(v) : v; if (v[0] === "<") el.innerHTML = v; else el.textContent = v; }

/* ---------- 무대 ---------- */
function fxStage(k, z, draw) {
  const c = document.createElement("canvas"); let d = Math.min(1.5, devicePixelRatio || 1), last = 0, slow = 0; c.className = "fx-stage"; c.style.zIndex = z; k.add(c);
  const g = c.getContext("2d"), t0 = performance.now(); let on = true, W = 0, H = 0; k.on(() => { on = false; });
  const loop = () => {
    if (!on) return; requestAnimationFrame(loop);
    const now = performance.now(); slow = last && now - last > 36 ? slow + 1 : Math.max(0, slow - 1); last = now; if (slow > 12 && d > .55) { d *= .75; W = slow = 0; }   // 버벅이면 해상도를 낮춤
    if (W !== innerWidth || H !== innerHeight) { W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; draw(g, (performance.now() - t0) / 1000, W, H);
  };
  loop(); return c;
}
// 부드러운 빛 도장 (색마다 한 번만 그려 둠)
const GLOWS = {};
function glowImg(rgb) {
  if (GLOWS[rgb]) return GLOWS[rgb];
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [.25, .82], [.5, .42], [.75, .12], [1, 0]].forEach(([p, a]) => r.addColorStop(p, `rgba(${rgb},${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (GLOWS[rgb] = c);
}
function glow(g, x, y, rx, ry, rgb, a) { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(glowImg(rgb), x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; }
// 빛이 닿은 자리는 어둠이 걷히고 색이 살짝 얹힘
function pool(g, x, y, rx, ry, rgb, a, tint = .3) { g.globalCompositeOperation = "destination-out"; glow(g, x, y, rx, ry, "0,0,0", a); g.globalCompositeOperation = "source-over"; glow(g, x, y, rx, ry, rgb, a * tint); }
function litRoom(g, W, H, rgb, a) { g.fillStyle = `rgba(${rgb},${a})`; g.fillRect(0, 0, W, H); }
// 빛줄기 (x0,y0) → (x1,y1), 폭 w0 → w1. 여러 겹으로 가장자리를 부드럽게
function beam(g, x0, y0, x1, y1, w0, w1, rgb, a) {
  const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, `rgba(${rgb},${a / 4})`); gr.addColorStop(.7, `rgba(${rgb},${a / 9})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr;
  for (const m of [1, .78, .56, .34]) { const a0 = w0 * m, a1 = w1 * m; g.beginPath(); g.moveTo(x0 + nx * a0, y0 + ny * a0); g.lineTo(x1 + nx * a1, y1 + ny * a1); g.lineTo(x1 - nx * a1, y1 - ny * a1); g.lineTo(x0 - nx * a0, y0 - ny * a0); g.fill(); }
}
function star4(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .2 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); }
const INK_C = "#1a1a1a";
function limb(g, pts, w, col) { for (const [ww, c] of [[w + 5, INK_C], [w, col]]) { g.lineWidth = ww; g.strokeStyle = c; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); if (pts.length > 2) g.quadraticCurveTo(...pts[1], ...pts[2]); else g.lineTo(...pts[1]); g.stroke(); } }
// 꼬마 버튼: (x, y) = 발바닥, s = 몸 크기. o: arms [왼손, 오른손] 위치(몸 기준 -1~1), legs [왼발 들기, 오른발 들기], lean, face, flip, dark
function buttonGuy(g, x, y, s, o = {}) {
  const { arms = [[-.9, .2], [.9, .2]], legs = [0, 0], lean = 0, happy = true, flip = 1, open = 0, extra, behind } = o, r = s * .42, by = -s * .72;
  g.save(); g.translate(x, y); g.scale(flip, 1);
  const w = s * .07;
  legs.forEach((l, i) => { const sx = (i ? 1 : -1) * r * .42, fx = sx * 1.35 + (o.stride || 0) * (i ? 1 : -1) * s * .16, fy = -l * s * .16; limb(g, [[sx, by + r * .8], [sx * 1.7, (by + r) * .5 + fy * .5], [fx, fy - s * .04]], w, "#2a2a2a"); g.fillStyle = "#fff"; g.strokeStyle = INK_C; g.lineWidth = 2.5; g.beginPath(); g.ellipse(fx + s * .035, fy - s * .035, s * .085, s * .05, 0, 0, 7); g.fill(); g.stroke(); });
  g.translate(0, by); g.rotate(lean); if (behind) behind(g, r);
  arms.forEach(([ax, ay], i) => { const sx = (i ? 1 : -1) * r * .9; limb(g, [[sx, 0], [(sx + ax * s * .5) * .55 + (i ? 1 : -1) * r * .35, (ay * -s * .5) * .35 + r * .2], [ax * s * .5, -ay * s * .5]], w, "#2a2a2a"); g.fillStyle = "#fff"; g.strokeStyle = INK_C; g.lineWidth = 2.5; g.beginPath(); g.arc(ax * s * .5, -ay * s * .5, s * .065, 0, 7); g.fill(); g.stroke(); });
  g.fillStyle = "#2a2a2a"; g.strokeStyle = INK_C; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  const q = r * .8, gr = g.createRadialGradient(-q * .35, -q * .45, q * .1, 0, 0, q * 1.1); gr.addColorStop(0, "#ff7358"); gr.addColorStop(.45, "#e23a1f"); gr.addColorStop(1, "#9e2210"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(-q * .42, -q * .55, q * .2, q * .11, -.6, 0, 7); g.fill();
  g.fillStyle = INK_C; for (const e of [-1, 1]) { g.beginPath(); if (o.shut) { g.lineWidth = 3; g.arc(e * q * .34, -q * .02, q * .13, Math.PI, 0); g.stroke(); } else { g.ellipse(e * q * .34, -q * .08, q * .09, q * .15, 0, 0, 7); g.fill(); } }
  g.fillStyle = "#7a1608"; g.lineWidth = 2.5; g.beginPath(); if (happy) { g.arc(0, q * .22, q * .28, 0, Math.PI); g.closePath(); } else g.ellipse(0, q * .35, q * .1, q * (.06 + .1 * open), 0, 0, 7); g.fill(); g.stroke();
  if (extra) extra(g, r); g.restore();
}
