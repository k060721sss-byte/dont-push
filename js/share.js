// 📸 도감 자랑 카드: 도감 현황을 세로 이미지(1080×1350)로 그려서 공유창(폰) 또는 PNG 저장(PC). board 다음에 불러옴

// 발견 비율에 따른 칭호
const BRAG_TITLES = [
  [100, tr("버튼 그 자체")],
  [90, tr("거의 다 왔다")],
  [75, tr("버튼 박사")],
  [50, tr("버튼 수집가")],
  [25, tr("말 안 듣는 사람")],
  [10, tr("호기심 많은 손가락")],
  [0, tr("버튼 견습생")],
];
const bragUrl = () => `${location.origin}${location.pathname}`;
let bragFile = null, bragImg = "", bragText = "";

function bragStats() {
  const total = EVENTS.length, found = EVENTS.filter((e) => save.found[e.id]).length;
  const pct = total ? Math.floor(found / total * 100) : 0;
  const order = Object.keys(GRADES);
  const best = EVENTS.filter((e) => save.found[e.id]).sort((a, b) => order.indexOf(b.grade) - order.indexOf(a.grade))[0];
  const nick = typeof boardMe !== "undefined" && boardMe.nick ? boardMe.nick : "";
  const rank = typeof boardRank !== "undefined" ? boardRank : 0;
  return { total, found, pct, best, nick, rank, title: BRAG_TITLES.find(([p]) => pct >= p)[1] };
}

function drawBrag(s) {
  const W = 1080, H = 1350, S = 1;
  const cv = document.createElement("canvas");
  cv.width = W * S; cv.height = H * S;
  const g = cv.getContext("2d"); g.scale(S, S);
  const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim();
  const INK = "#1a1a1a", PAPER = "#efe9dc", PAPER2 = "#e4dccb", RED = "#e03a1e", YEL = "#f6c22b";
  const PX = '"Galmuri11","Do Hyeon","Malgun Gothic",sans-serif', MONO = '"Space Mono",ui-monospace,monospace';
  const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const T = (txt, x, y, font, col, align = "left") => { g.font = font; g.fillStyle = col; g.textAlign = align; g.fillText(txt, x, y); };
  const fit = (txt, max, size, weight = "") => { let z = size; do { g.font = `${weight} ${z}px ${PX}`; } while (g.measureText(txt).width > max && --z > 20); return z; };
  const stripes = (x, y, w, h, a, b, step) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = a; g.fillRect(x, y, w, h); g.fillStyle = b;
    for (let i = -h; i < w + h; i += step * 2) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + step, y + h); g.lineTo(x + i + step + h, y); g.lineTo(x + i + h, y); g.fill(); }
    g.restore();
  };
  const box = (x, y, w, h, fill, lw = 4) => { g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = lw; g.strokeRect(x, y, w, h); };
  g.textBaseline = "middle";

  // 배경: 종이 + 옅은 격자
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(0,0,0,.04)";
  for (let i = 0; i < W; i += 36) g.fillRect(i, 0, 1.5, H);
  for (let i = 0; i < H; i += 36) g.fillRect(0, i, W, 1.5);

  // 패널 (그림자 + 테두리 + 위아래 경고 테이프)
  const PXL = 60, PY = 56, PW = W - 120, PH = H - 112 - 14;
  g.fillStyle = INK; g.fillRect(PXL + 16, PY + 16, PW, PH);
  box(PXL, PY, PW, PH, PAPER, 6);
  stripes(PXL + 3, PY + 3, PW - 6, 34, YEL, INK, 20); g.fillStyle = INK; g.fillRect(PXL, PY + 37, PW, 5);
  stripes(PXL + 3, PY + PH - 25, PW - 6, 22, YEL, INK, 20); g.fillRect(PXL, PY + PH - 29, PW, 5);

  const L = PXL + 50, R = PXL + PW - 50, CW = R - L;
  let y = PY + 92;
  T("MODEL NO. DONT-PUSH-01 · EVENT DEX", L, y, `700 22px ${MONO}`, "#1a1a1a99");
  y += 66;
  const head = s.nick ? trf("{n}의 도감", { n: s.nick }) : tr("나의 이벤트 도감");
  T(head, L, y, `700 ${fit(head, CW, 64, 700)}px ${PX}`, INK);
  y += 64;
  g.font = `700 30px ${PX}`; const tw = g.measureText(s.title).width + 36;
  box(L, y - 24, tw, 48, RED, 3.5); T(s.title, L + 18, y + 1, `700 30px ${PX}`, "#fff");
  if (typeof ACHS !== "undefined") {   // 숨은 업적 수 (js/achievements.js)
    const at = "🏅 " + trf("업적 {a}/{b}", { a: achCount(), b: ACHS.length });
    g.font = `700 28px ${PX},${EMO}`; const aw = g.measureText(at).width + 32;
    box(L + tw + 14, y - 24, aw, 48, YEL, 3.5); T(at, L + tw + 30, y + 1, `700 28px ${PX},${EMO}`, INK);
  }

  // 발견 수 + 퍼센트 + 게이지
  y += 104;
  T(`${s.found}`, L, y, `700 120px ${PX}`, INK);
  g.font = `700 120px ${PX}`; const nw = g.measureText(`${s.found}`).width;
  T(` / ${s.total}`, L + nw, y + 22, `700 52px ${PX}`, "#1a1a1aa0");
  T(`${s.pct}%`, R, y + 10, `700 72px ${MONO}`, RED, "right");
  y += 82;
  box(L, y, CW, 34, "#fff", 4);
  if (s.found) stripes(L + 2, y + 2, (CW - 4) * s.found / s.total, 30, INK, "#444", 9);

  // 이벤트 칸 (등급 순서, 등급 색 테두리 / 미발견은 빗금 + ?)
  y += 66;
  const list = Object.keys(GRADES).flatMap((gr) => EVENTS.filter((e) => e.grade === gr));
  const cols = 13, rows = Math.ceil(list.length / cols), gap = 7, gridH = 440;
  const cell = Math.min((CW - gap * (cols - 1)) / cols, (gridH - gap * (rows - 1)) / rows);
  const gx = L + (CW - (cell * cols + gap * (cols - 1))) / 2;
  list.forEach((e, i) => {
    const x = gx + (i % cols) * (cell + gap), cy = y + Math.floor(i / cols) * (cell + gap);
    if (save.found[e.id]) {
      box(x, cy, cell, cell, "#fff", 3);
      g.strokeStyle = v(`--${e.grade}`) || INK; g.lineWidth = 5; g.strokeRect(x + 5, cy + 5, cell - 10, cell - 10);
      T(e.emoji, x + cell / 2, cy + cell / 2 + 2, `${cell * .5}px ${EMO}`, INK, "center");
    } else {
      stripes(x, cy, cell, cell, PAPER, PAPER2, 6); g.strokeStyle = "#1a1a1a55"; g.lineWidth = 2.5; g.strokeRect(x, cy, cell, cell);
      T("?", x + cell / 2, cy + cell / 2 + 2, `${cell * .42}px ${PX}`, "#a39d8f", "center");
    }
  });
  y += rows * cell + (rows - 1) * gap + 28;

  // 등급별 발견 수
  const gs = Object.entries(GRADES), cgap = 8, chipW = (CW - cgap * (gs.length - 1)) / gs.length;
  gs.forEach(([gr, info], i) => {
    const x = L + i * (chipW + cgap), all = EVENTS.filter((e) => e.grade === gr), got = all.filter((e) => save.found[e.id]).length;
    const col = v(`--${gr}`) || INK, done = all.length && got === all.length;
    box(x, y, chipW, 76, done ? col : "#fff", 3);
    g.fillStyle = col; if (!done) g.fillRect(x + 1.5, y + 1.5, chipW - 3, 8);
    T(info.label, x + chipW / 2, y + 30, `700 ${fit(info.label, chipW - 14, 24, 700)}px ${PX}`, done ? "#fff" : col, "center");
    T(`${got}/${all.length}`, x + chipW / 2, y + 56, `700 21px ${MONO}`, done ? "#fff" : INK, "center");
  });

  // 누른 횟수 · 랭킹 · 최고 발견
  y += 100;
  const stats = [
    [tr("누른 횟수"), trf("{n}번", { n: save.count.toLocaleString() })],
    [tr("랭킹"), s.rank ? trf("{n}위", { n: s.rank.toLocaleString() }) : "—"],
    [tr("최고 발견"), s.best ? `${s.best.emoji} ${GRADES[s.best.grade].label}` : tr("아직 없음")],
  ];
  const sw = (CW - 16) / 3;
  stats.forEach(([k, val], i) => {
    const x = L + i * (sw + 8);
    box(x, y, sw, 100, "#fff", 3.5);
    T(k, x + sw / 2, y + 30, `22px ${PX}`, "#1a1a1a99", "center");
    g.font = `700 40px ${PX}`;
    const z = Math.min(40, Math.floor(40 * (sw - 24) / Math.max(1, g.measureText(val).width)));
    T(val, x + sw / 2, y + 68, `700 ${z}px ${PX},${EMO}`, INK, "center");
  });

  // 하단: 초대 문구
  y += 126;
  T(tr("너도 눌러봐 →"), L, y, `700 32px ${PX}`, INK);
  T("5bunman.kr/dont-push", R, y, `700 30px ${MONO}`, RED, "right");
  return new Promise((r) => cv.toBlob(r, "image/png"));
}

async function bragOpen() {
  if (bragImg) { URL.revokeObjectURL(bragImg); bragImg = ""; }
  bragFile = null;
  $("#bragImg").removeAttribute("src");
  $("#bragShare").disabled = true; $("#bragShare").textContent = tr("그리는 중…");
  $("#brag").classList.add("open");
  await Promise.all(["40px Galmuri11", "700 40px Galmuri11", '700 30px "Space Mono"'].map((f) => document.fonts.load(f, "도감가1").catch(() => 0)));
  const s = bragStats(), blob = await drawBrag(s);
  if (!blob) { $("#bragShare").textContent = tr("이미지를 못 만들었어요"); return; }
  bragFile = new File([blob], "dont-push_dex.png", { type: "image/png" });
  bragText = trf("누르지 마시오 도감 {a}/{b} ({p}%) · {t}. 너도 눌러봐 → {u}", { a: s.found, b: s.total, p: s.pct, t: s.title, u: bragUrl() });
  bragImg = URL.createObjectURL(blob);
  $("#bragImg").src = bragImg;
  $("#bragShare").disabled = false; $("#bragShare").textContent = bragCanShare() ? tr("공유하기") : tr("이미지 저장");
}
const bragCanShare = () => matchMedia("(pointer: coarse)").matches && navigator.canShare && bragFile && navigator.canShare({ files: [bragFile] });

async function bragShare() {
  if (!bragFile) return;
  const b = $("#bragShare");
  try { typeof gtag === "function" && gtag("event", "dex_brag"); } catch (e) {}
  if (bragCanShare()) {
    try { await navigator.share({ files: [bragFile], title: tr("누르지 마시오 · 내 도감"), text: bragText }); } catch (e) { /* 공유창 취소 */ }
    return;
  }
  const a = document.createElement("a");
  a.href = bragImg; a.download = bragFile.name; a.click();
  b.textContent = tr("저장 완료!"); later(() => (b.textContent = tr("이미지 저장")), 1800);
}

$("#bragBtn").onclick = bragOpen;
$("#bragShare").onclick = bragShare;
$("#bragClose").onclick = () => $("#brag").classList.remove("open");
$("#brag").addEventListener("click", (ev) => { if (ev.target.id === "brag") $("#brag").classList.remove("open"); });
