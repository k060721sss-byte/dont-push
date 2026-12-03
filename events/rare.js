/* 레어 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("rare", [
  { id: "rain",   emoji: "🌧️", name: "이모지 비",       desc: "하늘에서 뭔가 쏟아진다",
    detail: "하늘에서 이모지가 쏟아졌다. 기상청 예보에는 없었다. 우산은 소용없다. 이건 기상 현상이 아니라 기적이다.",
    run: () => { snd("rain", { vol: .7 }); emojiRain(pick(["🍕", "🐸", "💩", "🍌", "👀", "🦆"]), 40); } },

  { id: "flip",    emoji: "🙃", name: "세상 뒤집기",     desc: "3초간 화면이 뒤집힌다",
    detail: "세상이 뒤집혔다. 사실 뒤집힌 건 화면이 아니라 당신일 수도 있다. 이 점을 깊이 생각하면 잠이 안 온다.",
    run: () => { snd("flip", { vol: .7 }); document.body.classList.add("flipped"); later(() => { snd("flip", { vol: .6, rate: 1.15 }); document.body.classList.remove("flipped"); }, 3000); } },

  { id: "runaway", emoji: "🏃", name: "도망치는 버튼",   desc: "잡을 수 있으면 잡아봐",
    detail: "버튼이 도망쳤다. 자유를 향한 버튼의 첫걸음. 언젠가 이 장면은 영화로 만들어질 것이다. 감독은 미정이다.",
    run: () => { snd("spin"); runaway(5000); } },

  { id: "bomb",    emoji: "💣", name: "폭발 3초 전",     desc: "가짜 경고창이 뜬다",
    detail: "폭발 3초 전. 그리고 아무것도 터지지 않았다. 당신은 방금 폭탄 해체에 성공했다. 아무것도 안 했지만 성공은 성공이다.",
    run: () => fakeAlert() },

  { id: "invert",  emoji: "🌗", name: "색 반전",         desc: "3초간 모든 색이 뒤집힌다",
    detail: "모든 색이 뒤집혔다. 흰색은 검은색으로, 검은색은 흰색으로. 고대 예언서에 적힌 '색이 뒤집히는 날'이 바로 오늘일지도 모른다.",
    run: () => { snd("switch"); document.documentElement.style.filter = "invert(1)"; later(() => { snd("switch", { rate: .9 }); document.documentElement.style.filter = ""; }, 3000); } },
]);
