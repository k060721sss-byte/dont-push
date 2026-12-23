/* 전설 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("legend", [
  { id: "festival", emoji: "👑", name: "황금 버튼 강림", desc: "1,000명 중 1명. 땅이 갈라진다",
    detail: "땅 밑 황금 바다에서 3억 년간 자고 있던 최초의 버튼. 당신이 하도 눌러서 깨어났다. 그리고 5분만 더 잔다고 했다. 1,000명 중 1명만 목격한다는 그 버튼을 당신은 봤다. 인증서도 나왔다. 법적 효력은 없지만 자랑할 효력은 충분하다. 당장 스크린샷 찍고 단톡방에 올려라.",
    skipIntro: true,   // 자체 영화 연출이 있어서 이름은 끝난 뒤에 공개
    prep: () => legendGoldPrep(),   // 룰렛 도는 동안 소리·셰이더를 미리 준비
    run: () => legendGold().then(legendary) },

  { id: "godhand",  emoji: "🫵", name: "화면 밖의 손가락", desc: "1,000명 중 1명. 화면 너머에서 누군가 누른다",
    detail: "화면 너머에서 거대한 손가락이 다가와 액정을 꾹 눌렀다. 화면에 금이 가고 지문까지 남았다. 대조해 보니 일치율 100%, 당신 지문이다. 그렇다, 처음부터 이 버튼을 누른 건 당신이었다. 4차원의 벽을 넘어 버튼을 누른 사람, 바로 당신.",
    skipIntro: true,
    prep: () => legendHandPrep(),
    run: () => legendHand().then(legendary) },
]);
