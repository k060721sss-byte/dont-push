// 🔑 5분만 구글 로그인과 이어 주는 곳. 로그인·저장은 5분만 홈의 account.js가 하고 (index.html 맨 아래에서 불러옴),
// 다른 기기의 기록을 받아 오면 localStorage를 바꾼 뒤 "acct:changed"를 보낸다. 여기서는 그걸 다시 읽어 화면을 고친다. 맨 마지막에 불러옴
document.addEventListener("acct:changed", () => {
  if (ADMIN) return;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  save = Object.assign({ count: 0, found: {} }, read(SAVE_KEY));
  const a = read(ACH_KEY);
  ach = { got: (a && a.got) || {}, st: (a && a.st) || {} };
  const me = read(BOARD_SAVE);
  if (me && me.id) boardMe = me;
  else { boardMe = { id: boardUuid(), secret: boardUuid(), nick: "" }; boardPersist(); }   // 로그아웃: 새 사람
  prevDigits = ""; render(); achRender();
  boardSent = ""; boardRank = 0;
  if (!BOARD_ON) return;
  if (boardMe.nick) { $("#gate").classList.remove("open"); boardChipLater(0); }
  else if (!dateInvite) boardGate();
});
