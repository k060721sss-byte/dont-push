// 🏆 랭킹판: 닉네임 + 누른 횟수 + 도감 수를 Supabase에 올리고 순위를 보여줌. main 다음에 불러옴
// DB 만들기: supabase/board.sql → supabase/board-2-restore.sql → supabase/board-3-nick.sql 순서로 Supabase SQL Editor에서 실행.
// 아래 두 값이 비어 있으면 랭킹 버튼이 숨겨지고 아무것도 보내지 않음.
const BOARD_URL = "https://ggmfpxghefqoidxmfshr.supabase.co";
const BOARD_KEY = "sb_publishable_gz6UzBNDq4B6FNfLDlUsEg_V0ocdHpn";   // 공개돼도 되는 publishable 키

const BOARD_ON = !!(BOARD_URL && BOARD_KEY);
const BOARD_SAVE = "dont-push-board";
const BOARD_SEND = !ADMIN;   // 운영자 모드 기록은 안 올림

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
const boardIds = () => EVENTS.filter((e) => save.found[e.id]).map((e) => e.id);
const boardEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 기록 올리기: 닉네임이 있을 때만. 누를 때마다가 아니라 몇 초 모아서 한 번
let boardSent = "", boardTimer = 0;
function boardSubmit(keepalive) {
  clearTimeout(boardTimer); boardTimer = 0;
  if (!BOARD_ON || !BOARD_SEND || !boardMe.nick) return Promise.resolve(null);
  const body = { p_id: boardMe.id, p_secret: boardMe.secret, p_nick: boardMe.nick, p_presses: save.count, p_ids: boardIds() };
  const sig = `${body.p_nick}|${body.p_presses}|${body.p_ids.length}`;
  if (sig === boardSent) return Promise.resolve({ ok: true });
  return boardCall("dontpush_save", body, keepalive).then((r) => {
    if (r && r.ok) boardSent = sig;
    // 예전에 등록한 닉네임이 금칙어에 걸리면: 닉네임만 비우고 새로 받음 (기록은 그대로)
    if (r && r.err === "banned" && boardMe.nick === body.p_nick && !keepalive) {
      boardMe.nick = ""; boardPersist(); boardGate();
      $("#gateErr").textContent = tr("지금 닉네임은 쓸 수 없게 됐어요. 새 닉네임을 정해주세요");
    }
    return r;
  });
}
function boardLater() { if (!boardTimer) boardTimer = setTimeout(() => boardSubmit(), 8000); }

// 순위 조회 (누른 횟수 순). 화면 위 내 순위 칩·첫 화면이 같이 씀
function boardTop(by) { return boardCall("dontpush_top", { p_by: by || "presses", p_id: boardMe.id }); }

// 🎲 닉네임 추천 (12글자 이하)
const NICK_A = LANG === "en" ? ["Bored", "Sleepy", "Hungry", "Sneaky", "Dizzy", "Salty", "Itchy", "Jumpy", "Cranky", "Shady", "Lazy", "Angry", "Tipsy", "Sweaty"] : ["참을성없는", "손이빠른", "말안듣는", "심심한", "퇴근못한", "눈치없는", "배고픈", "졸린", "용감한", "수상한", "삐딱한", "중독된", "검지센", "멈출수없는"];
const NICK_B = LANG === "en" ? ["Otter", "Panda", "Potato", "Owl", "Duck", "Mole", "Newt", "Moose", "Llama", "Goat", "Toad", "Squid", "Pigeon", "Moth"] : ["너구리", "고양이", "오리", "감자", "펭귄", "다람쥐", "두더지", "고슴도치", "판다", "햄스터", "수달", "부엉이", "문어", "카피바라"];
const boardRandNick = () => { for (let i = 0; i < 20; i++) { const n = pick(NICK_A) + pick(NICK_B); if (n.length <= 12) return n; } return pick(NICK_B); };

// 🚫 닉네임 금칙어. 서버(supabase/board-3-nick.sql의 dontpush_banned)에도 같은 목록이 있음. 고치면 둘 다 고칠 것
// PART: 정리한 닉네임 안에 들어 있으면 차단 / EXACT: 정리한 닉네임 전체가 똑같을 때만 / OK: 지우고 검사(정상 단어)
const NICK_PART = `시발 씨발 씨바 시바 싸발 씹 씨팔 시팔 개새 개색 개세 새끼 색기 새기 병신 븅신 빙신 좆 존나 졸라 지랄 염병 엠병 니미 느금 느개비
 니애미 니엄 애미 애비 엄창 꺼져 닥쳐 미친년 미친놈 또라이 썅 쌍년 쌍놈 걸레 창녀 창놈 후레자식 등신 머저리
 ㅅㅂ ㅆㅂ ㅄ ㅂㅅ ㅈㄹ ㅈㄴ ㄱㅅㄲ ㅅㄲ ㅆㄹㄱ ㄴㄱㅁ ㅁㅊ
 섹스 쎅스 섹쓰 섹시 쎅시 자지 보지 잦이 딸딸 딸치 자위 야동 오랄 펠라 사까시 섹파 조건만남 원나잇 노콘 질싸 얼싸 입싸 강간 윤간 몰카 성노예
 애널 풀발 꼴리 꼴림 젖꼭 유두 음경 음란 변태 69
 김치녀 된장녀 맘충 틀딱 급식충 짱깨 쪽바리 깜둥 흑형 똥남아 애자 정신병자 일베 메갈 운지 홍어 전라디언 개쌍도 화냥 페미년
 fuck fuk fck shit bitch btch cunt dick pussy porn sex slut whore nigg fag penis vagina boob tits horny milf hentai xxx
 asshole bastard retard nazi hitler twat wank jizz dildo boner nude naked moderator official
 운영자 관리자 개발자 admin 공식 오분만 5분만`.split(/\s+/).filter(Boolean);
const NICK_EXACT = ["미친", "개", "똥", "고자", "성기", "한남", "cock", "rape", "anal", "cum", "ass", "kys"];
const NICK_OK = ["시발점", "시발역"];
// 정리한 모양 여러 개: 원래 / 숫자 뺀 것(ㅅ1ㅂ) / 숫자·기호를 영어로(sh1t, $ex) / 각각 같은 글자 반복 줄인 것(fuuuck → fuck, ㅅㅅㅂ → ㅅㅂ)
function nickForms(nick) {
  const low = String(nick).toLowerCase().normalize("NFC");
  const strip = (t) => t.replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");
  const leet = low.replace(/[013457@$!|]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i", "|": "i" }[c]));
  const base = [strip(low), strip(low).replace(/[0-9]/g, ""), strip(leet)];
  const forms = new Set();
  for (let f of base) { NICK_OK.forEach((w) => (f = f.split(w).join(""))); forms.add(f); forms.add(f.replace(/(.)\1+/g, "$1")); }
  return [...forms];
}
const nickBad = (nick) => nickForms(nick).some((f) => NICK_PART.some((w) => f.includes(w)) || NICK_EXACT.includes(f));

// 닉네임 등록 (랭킹판·첫 화면 공용). 결과: { ok } 또는 { err: 문구 }
function boardRegister(nick) {
  nick = String(nick).replace(/\s+/g, " ").trim();
  if (nick.length < 1 || nick.length > 12) return Promise.resolve({ err: tr("닉네임은 1~12글자") });
  if (nickBad(nick)) return Promise.resolve({ err: tr("쓸 수 없는 말이 들어 있어요. 다른 닉네임을 써주세요") });
  if (!BOARD_SEND) return Promise.resolve({ err: tr("테스트·운영자 모드에선 등록 안 돼요") });
  const old = boardMe.nick;
  boardMe.nick = nick; boardSent = "";
  return boardSubmit().then((r) => {
    if (r && r.ok) { boardPersist(); boardChipLater(0); return { ok: true }; }
    boardMe.nick = old;
    return { err: tr(!r ? "연결이 안 돼요. 잠시 뒤 다시." : r.err === "banned" ? "쓸 수 없는 말이 들어 있어요. 다른 닉네임을 써주세요" : r.err === "taken" ? "이미 있는 닉네임이에요. 내 거면 원래 기기의 랭킹 → '다른 기기에서 이어하기' 링크로 열어주세요" : "지금은 등록이 안 돼요. 잠시 뒤 다시."), net: !r };
  });
}

// 🏆 순위 감시: 순위가 오르면 오른 뒤의 순위에 맞춰 알림 (51위 아래 없음 / 50~11위 한 줄 / 10위 안 축하 / 1등 금색)
const CHEER_TOP = 10, NOTE_TOP = 50;
let boardRank = 0, boardChipT = 0, boardChipAt = 0;
function boardChip() {
  boardChipT = 0; boardChipAt = Date.now();
  if (!boardMe.nick) return;
  boardTop("presses").then((d) => {
    if (!d || !d.me) return;
    const rank = d.me.rank;
    if (boardRank && rank < boardRank && rank <= NOTE_TOP) {
      const passed = d.top.find((r) => r.rank > rank && !r.me);   // 방금 제친 사람 (바로 아래)
      if (rank <= CHEER_TOP) boardCheer(boardRank, rank, passed && passed.nick);
      else boardNote(boardRank, rank);
    }
    boardRank = rank;
  });
}
// 너무 자주 묻지 않게 최소 12초 간격
function boardChipLater(ms) {
  if (boardChipT) return;
  const wait = ms != null ? ms : Math.max(0, 12000 - (Date.now() - boardChipAt));
  boardChipT = setTimeout(() => boardSubmit().then(boardChip), wait);
}

// 50~11위: 상단바 아래 작은 한 줄 (연출·업적 배너가 끝난 뒤에)
function boardNote(from, to) {
  if (busy || $("#legend").classList.contains("open") || document.querySelector(".ach-toast")) return later(() => boardNote(from, to), 500);
  document.querySelectorAll(".rank-note").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.className = "rank-note";
  const n = (r) => trf("{n}위", { n: r.toLocaleString() });
  el.innerHTML = `${tr("순위 상승!")} <s>${n(from)}</s> <b>${n(to)}</b>`;
  document.body.appendChild(el);
  later(() => el.remove(), 2400);
}

// 🎉 10위 안 순위 상승 축하: 이벤트·인증서가 끝난 뒤에 화면 가득
function boardCheer(from, to, passed) {
  if (busy || $("#legend").classList.contains("open")) return later(() => boardCheer(from, to, passed), 500);
  const top = to === 1;
  const el = document.createElement("div");
  el.className = "rank-up" + (top ? " first" : "");
  el.innerHTML = `<div class="ru-card"><div class="ru-k">RANK UP</div>
    <div class="ru-n"><s>${trf("{n}위", { n: from.toLocaleString() })}</s><b>${trf("{n}위", { n: to.toLocaleString() })}</b></div>
    <div class="ru-t">${top ? tr("👑 1등 등극. 이제 당신이 쫓기는 쪽") : passed ? trf("'{who}' 제치고 올라왔다!", { who: boardEsc(passed) }) : tr("순위 상승!")}</div></div>`;
  document.body.appendChild(el);
  const colors = top ? ["#d49a00", "#f6c22b", "#ffffff", "#1a1a1a"] : ["#e03a1e", "#f6c22b", "#1a1a1a", "#ffffff", "#1f5fd6"];
  fireworks(top ? 16 : 10, colors);
  if (window.confetti) {   // 가운데 한 방 + 양옆에서 계속 뿌리기
    confetti({ particleCount: top ? 260 : 160, spread: 110, startVelocity: 45, origin: { y: .6 }, colors });
    const end = Date.now() + (top ? 2400 : 1600);
    (function side() {
      confetti({ particleCount: 7, angle: 60, spread: 60, origin: { x: 0, y: .8 }, colors });
      confetti({ particleCount: 7, angle: 120, spread: 60, origin: { x: 1, y: .8 }, colors });
      if (Date.now() < end) requestAnimationFrame(side);
    })();
  }
  sfx.milestone(); snd("cheer"); buzz([40, 40, 40, 40, 160]);
  later(() => el.remove(), 2800);
}

// 🏆 시상대: 1·2·3등 (가운데 1등이 제일 높음). 빈자리는 '비어 있음'
function boardPodium(list, by) {
  const val = (r) => (by === "found" ? trf("도감 {n}", { n: r.found }) : trf("{n}번", { n: r.presses.toLocaleString() }));
  const spot = (r, i) => {
    const cls = ["p1", "p2", "p3"][i];
    if (!r) return `<div class="pod ${cls} empty"><div class="who"><div class="nk">${tr("비어 있음")}</div><div class="v">${trf("지금 오면 {n}등", { n: i + 1 })}</div></div><div class="step">${i + 1}</div></div>`;
    return `<div class="pod ${cls}${r.me ? " me" : ""}"><div class="who">${i === 0 ? `<div class="crown">👑</div>` : ""}
      <div class="nk">${boardEsc(r.nick)}</div><div class="v">${val(r)}</div></div><div class="step">${i + 1}</div></div>`;
  };
  return spot(list[1], 1) + spot(list[0], 0) + spot(list[2], 2);
}

// 🚪 첫 화면: 닉네임 없으면 랭킹(시상대 + 아래로 내려 전체) 보여주고 닉네임 받기 (연결 안 되면 그냥 시작 허용)
function boardGateRow(r) {
  const medal = r.rank;
  return `<li><span class="rk">${medal}</span><span class="nk">${boardEsc(r.nick)}</span><span class="pr">${trf("{n}번", { n: r.presses.toLocaleString() })}</span></li>`;
}
function boardGate() {
  $("#gateNick").value = boardRandNick();
  $("#gate").classList.add("open");
  boardTop("presses").then((d) => {
    if (!d) { $("#gatePodium").innerHTML = ""; $("#gateList").innerHTML = `<li class="msg">${tr("랭킹 서버가 졸고 있어요")}</li>`; $("#gateSkip").hidden = false; return; }
    $("#gatePodium").innerHTML = boardPodium(d.top, "presses");
    const rest = d.top.slice(3);
    $("#gateList").innerHTML = rest.map(boardGateRow).join("") + (d.top.length >= 3 ? `<li class="empty"><span class="rk">${d.top.length + 1}</span><span class="nk">${trf("← 비어 있음. 지금 들어오면 {n}등", { n: d.top.length + 1 })}</span></li>` : "");
    $("#gateList").hidden = d.top.length < 3;
    $("#gateTotal").textContent = d.total ? trf("지금 {n}명이 누르는 중", { n: d.total.toLocaleString() }) : "";
  });
}
$("#gateDice").onclick = () => { $("#gateNick").value = boardRandNick(); $("#gateErr").textContent = ""; };
$("#gateForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const typed = $("#gateNick").value;
  $("#gateErr").textContent = tr("등록 중…");
  boardRegister(typed).then((r) => {
    if (r.ok) { $("#gate").classList.remove("open"); setHint(trf("{n}, 이제 눌러봐", { n: boardMe.nick })); return; }
    $("#gateErr").textContent = r.err;
    if (r.net) $("#gateSkip").hidden = false;
  });
});
$("#gateSkip").onclick = () => $("#gate").classList.remove("open");

// 🔗 내 기록 링크: 다른 기기에서 열면 이 기록(닉네임·누른 횟수·도감)으로 이어짐
const boardLink = () => `${location.origin}${location.pathname}#me=${boardMe.id}.${boardMe.secret}`;
function boardFromLink() {
  const m = location.hash.match(/^#me=([0-9a-f-]{36})\.([0-9a-f-]{36})$/i);
  if (!m) return null;
  history.replaceState(null, "", location.pathname + location.search);   // 주소창에서 열쇠 지우기
  return boardCall("dontpush_load", { p_id: m[1], p_secret: m[2] }).then((r) => {
    if (!r || !r.ok) { setHint(r ? tr("링크가 맞지 않아요") : tr("기록을 못 불러왔어요. 잠시 뒤 링크를 다시 열어주세요")); return false; }
    boardMe = { id: m[1], secret: m[2], nick: r.nick }; boardPersist();
    save.count = Math.max(save.count, r.presses);
    (r.ids || []).forEach((id) => { if (EVENTS.some((e) => e.id === id)) save.found[id] = true; });
    persist(); prevDigits = ""; render();
    boardSent = ""; boardRank = 0;
    setHint(trf("{n}, 다시 왔구나", { n: r.nick }));
    return true;
  });
}
$("#boardMove").onclick = () => { $("#boardLinkBox").hidden = !$("#boardLinkBox").hidden; $("#boardLink").value = boardLink(); $("#boardCopied").textContent = ""; };
$("#boardCopy").onclick = () => {
  const url = boardLink(), done = (t) => ($("#boardCopied").textContent = t);
  if (navigator.share && matchMedia("(pointer: coarse)").matches) return navigator.share({ title: tr("누르지 마시오 · 내 기록"), url }).catch(() => {});
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
    .then(() => done(tr("복사됐어요. 다른 기기에서 열어주세요")))
    .catch(() => { $("#boardLink").select(); done(tr("위 주소를 길게 눌러 복사하세요")); });
};

// 화면
let boardBy = "presses";
function boardRow(r, total) {
  const medal = r.rank;
  return `<li class="${r.me ? "me" : ""}"><span class="rk">${medal}</span><span class="nk">${boardEsc(r.nick)}</span>
    <span class="pr">${trf("{n}번", { n: r.presses.toLocaleString() })}</span><span class="fd">${r.found}/${total}</span></li>`;
}
function boardRender() {
  const total = EVENTS.length;
  $("#boardForm").hidden = !!boardMe.nick && !$("#boardForm").dataset.edit;
  $("#boardMine").hidden = !boardMe.nick || !$("#boardForm").hidden;
  $("#boardNickNow").textContent = boardMe.nick;
  document.querySelectorAll("#board .tab").forEach((t) => t.classList.toggle("on", t.dataset.by === boardBy));
  $("#boardList").innerHTML = `<li class="msg">${tr("불러오는 중…")}</li>`; $("#boardPodium").innerHTML = "";
  const by = boardBy;
  boardSubmit().then(() => boardCall("dontpush_top", { p_by: by, p_id: boardMe.id })).then((d) => {
    if (by !== boardBy) return;
    if (!d) { $("#boardPodium").innerHTML = ""; $("#boardList").innerHTML = `<li class="msg">${tr("순위를 못 불러왔어요. 잠시 뒤 다시.")}</li>`; return; }
    $("#boardPodium").innerHTML = boardPodium(d.top, by);
    const rows = d.top.slice(3).map((r) => boardRow(r, total)).join("");
    const mine = d.me && !d.top.some((r) => r.me) ? `<li class="gap">⋯</li>` + boardRow({ ...d.me, me: true }, total) : "";
    $("#boardList").innerHTML = rows + mine;
    $(".board-head").hidden = !(rows + mine);
    $("#boardTotal").textContent = trf("참가 {n}명", { n: d.total.toLocaleString() });
  });
}
function boardOpen() { $("#boardLinkBox").hidden = true; $("#boardForm").dataset.edit = ""; $("#boardNick").value = boardMe.nick; $("#boardErr").textContent = ""; $("#board").classList.add("open"); boardRender(); }

$("#boardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#boardErr").textContent = tr("등록 중…");
  boardRegister($("#boardNick").value).then((r) => {
    if (r.ok) { $("#boardErr").textContent = ""; $("#boardForm").dataset.edit = ""; boardRender(); }
    else $("#boardErr").textContent = r.err;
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
  btn.addEventListener("click", () => { boardLater(); boardChipLater(); });
  $("#resetBtn").addEventListener("click", () => { boardLater(); boardRank = 0; boardChipLater(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) boardSubmit(true); });
  const fromLink = BOARD_SEND && boardFromLink();
  (fromLink || Promise.resolve(false)).then(() => {
    boardSubmit().then(boardChip);
    if (!boardMe.nick && BOARD_SEND && !dateInvite) boardGate();   // 데이트 초대 링크면 닉네임은 다음에 (js/date.js)
  });
}
