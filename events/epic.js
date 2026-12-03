/* 에픽 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("epic", [
  { id: "fireworks", emoji: "🎆", name: "폭죽 쇼",        desc: "에픽! 하늘이 터진다",
    detail: "폭죽이 터졌다. 국가 행사급이다. 정부는 이 행사를 공식 승인하지 않았지만, 당신은 승인했다. 그걸로 충분하다.",
    run: () => {
      fireworks(5, ["#7a2fd0", "#ff5fa2", "#1f5fd6", "#f6c22b"]); stamp("에픽!", "var(--epic)"); snd("stamp");
      for (let i = 0; i < 5; i++) snd("firework", { at: i * 260 + 40, vol: rand(.45, .8), rate: rand(.85, 1.15) });   // fireworks() 간격(260ms)에 맞춤
      snd("cheer", { at: 700, vol: .5 });
    } },

  { id: "talk",      emoji: "💬", name: "말하는 버튼",    desc: "버튼이 말을 걸어온다",
    detail: "버튼이 말을 했다. 전 세계 버튼 중 말을 할 줄 아는 건 이 버튼 하나뿐이다(확인 안 해봄). 대화를 나눈 당신은 선택받은 자다.",
    run: () => talk(pick([
      "저기… 나 아파요", "너 오늘 몇 번째인지 알아?", "사실 나 원래 파란색이었어",
      "누를 거면 좀 살살…", "나랑 친구할래?", "솔직히 나도 내가 뭐 하는지 몰라",
    ])) },

  { id: "disco",     emoji: "🪩", name: "디스코 타임",    desc: "5초간 파티 모드",
    detail: "5초간의 디스코. 짧지만 인생에서 가장 신나는 5초였다고 훗날 회고하게 될 것이다. 춤을 안 췄다면 지금이라도 춰라.",
    run: () => { const m = snd("disco", { vol: .8 }); document.body.classList.add("festival"); emojiRain("🪩", 15); later(() => { m.stop(300); document.body.classList.remove("festival"); }, 5000); } },
]);

// 말풍선 + 글자 수만큼 "뽀로롱" 웅얼거림
function talk(text) {
  speak(text);
  const n = Math.min(14, Math.ceil(text.length / 1.5));
  for (let i = 0; i < n; i++) snd("babble", { at: i * 75, vol: .45, rate: rand(.85, 1.3) });
}
