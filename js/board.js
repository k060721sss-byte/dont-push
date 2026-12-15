// 🏆 랭킹판: 닉네임 + 누른 횟수 + 도감 수를 Supabase에 올리고 순위를 보여줌. main 다음에 불러옴
// DB 만들기: supabase/board.sql 을 Supabase SQL Editor에서 실행.
// 아래 두 값이 비어 있으면 랭킹 버튼이 숨겨지고 아무것도 보내지 않음.
const BOARD_URL = "https://ggmfpxghefqoidxmfshr.supabase.co";
const BOARD_KEY = "sb_publishable_gz6UzBNDq4B6FNfLDlUsEg_V0ocdHpn";   // 공개돼도 되는 publishable 키

const BOARD_ON = !!(BOARD_URL && BOARD_KEY);
const BOARD_SAVE = "dont-push-board";
const BOARD_SEND = !ADMIN && !TEST_GRADE;   // 운영자·테스트 모드 기록은 안 올림

const boardUuid = () => (crypto.randomUUID ? crypto.randomUUID()
  : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
let boardMe = null;
try { boardMe = JSON.parse(localStorage.getItem(BOARD_SAVE)); } catch (e) {}
if (!boardMe || !boardMe.id) boardMe = { id: boardUuid(), secret: boardUuid(), nick: "" };
function boardPersist() { try { localStorage.setItem(BOARD_SAVE, JSON.stringify(boardMe)); } catch (e) {} }
boardPersist();

function boardCall(fn, body, keepalive) {
  return fetch(`${BOARD_URL}/rest/v1/rpc/${fn}`, {
    method: "POST", keepalive, cache: "no-store",
    headers: { apikey: BOARD_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
}
const boardFound = () => EVENTS.filter((e) => save.found[e.id]).length;
const boardEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 기록 올리기: 닉네임이 있을 때만. 누를 때마다가 아니라 몇 초 모아서 한 번
let boardSent = "", boardTimer = 0;
function boardSubmit(keepalive) {
  clearTimeout(boardTimer); boardTimer = 0;
  if (!BOARD_ON || !BOARD_SEND || !boardMe.nick) return Promise.resolve(null);
  const body = { p_id: boardMe.id, p_secret: boardMe.secret, p_nick: boardMe.nick, p_presses: save.count, p_found: boardFound() };
  const sig = `${body.p_nick}|${body.p_presses}|${body.p_found}`;
  if (sig === boardSent) return Promise.resolve({ ok: true });
  return boardCall("dontpush_submit", body, keepalive).then((r) => { if (r && r.ok) boardSent = sig; return r; });
}
function boardLater() { if (!boardTimer) boardTimer = setTimeout(() => boardSubmit(), 8000); }

// 화면
let boardBy = "presses";
function boardRow(r, total) {
  const medal = ["🥇", "🥈", "🥉"][r.rank - 1] || r.rank;
  return `<li class="${r.me ? "me" : ""}"><span class="rk">${medal}</span><span class="nk">${boardEsc(r.nick)}</span>
    <span class="pr">${r.presses.toLocaleString()}번</span><span class="fd">${r.found}/${total}</span></li>`;
}
function boardRender() {
  const total = EVENTS.length;
  $("#boardForm").hidden = !!boardMe.nick && !$("#boardForm").dataset.edit;
  $("#boardMine").hidden = !boardMe.nick || !$("#boardForm").hidden;
  $("#boardNickNow").textContent = boardMe.nick;
  document.querySelectorAll("#board .tab").forEach((t) => t.classList.toggle("on", t.dataset.by === boardBy));
  $("#boardList").innerHTML = `<li class="msg">불러오는 중…</li>`;
  const by = boardBy;
  boardSubmit().then(() => boardCall("dontpush_top", { p_by: by, p_id: boardMe.id })).then((d) => {
    if (by !== boardBy) return;
    if (!d) { $("#boardList").innerHTML = `<li class="msg">순위를 못 불러왔어요. 잠시 뒤 다시.</li>`; return; }
    const rows = d.top.map((r) => boardRow(r, total)).join("");
    const mine = d.me && !d.top.some((r) => r.me) ? `<li class="gap">⋯</li>` + boardRow({ ...d.me, me: true }, total) : "";
    $("#boardList").innerHTML = rows + mine || `<li class="msg">아직 아무도 없어요. 1등 자리 비어 있음.</li>`;
    $("#boardTotal").textContent = `참가 ${d.total.toLocaleString()}명`;
  });
}
function boardOpen() { $("#boardForm").dataset.edit = ""; $("#boardNick").value = boardMe.nick; $("#boardErr").textContent = ""; $("#board").classList.add("open"); boardRender(); }

$("#boardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nick = $("#boardNick").value.replace(/\s+/g, " ").trim();
  if (nick.length < 1 || nick.length > 12) { $("#boardErr").textContent = "닉네임은 1~12글자"; return; }
  if (!BOARD_SEND) { $("#boardErr").textContent = "테스트·운영자 모드에선 등록 안 돼요"; return; }
  const old = boardMe.nick;
  boardMe.nick = nick; boardSent = "";
  $("#boardErr").textContent = "등록 중…";
  boardSubmit().then((r) => {
    if (r && r.ok) { boardPersist(); $("#boardErr").textContent = ""; $("#boardForm").dataset.edit = ""; boardRender(); return; }
    boardMe.nick = old;
    $("#boardErr").textContent = !r ? "연결이 안 돼요. 잠시 뒤 다시." : r.err === "taken" ? "이미 누가 쓰는 닉네임이에요" : "지금은 등록이 안 돼요. 잠시 뒤 다시.";
  });
});
$("#boardEdit").onclick = () => { $("#boardForm").dataset.edit = "1"; $("#boardNick").value = boardMe.nick; boardRender(); $("#boardNick").focus(); };
document.querySelectorAll("#board .tab").forEach((t) => (t.onclick = () => { boardBy = t.dataset.by; boardRender(); }));
$("#boardBtn").onclick = boardOpen;
$("#boardClose").onclick = () => $("#board").classList.remove("open");
$("#board").addEventListener("click", (ev) => { if (ev.target.id === "board") $("#board").classList.remove("open"); });
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $("#board").classList.remove("open"); });

if (BOARD_ON) {
  $("#boardBtn").hidden = false;
  btn.addEventListener("click", boardLater);
  $("#resetBtn").addEventListener("click", boardLater);
  document.addEventListener("visibilitychange", () => { if (document.hidden) boardSubmit(true); });
  boardSubmit();
}
