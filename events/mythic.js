/* 신화 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("mythic", [
  { id: "glitch",   emoji: "🌀", name: "세계 오류",     desc: "10,000명 중 1명. 화면이 고장난다",
    detail: "10,000명 중 1명. 세계가 고장 났다. 그리고 그걸 고장 낸 게 바로 당신이다. 이 정도면 이력서에 써도 된다. '세계 오류 유발 경력 1회'.",
    run: () => { snd("m_scramble"); snd("m_scramble", { at: 600, rate: .8 }); snd("m_drop", { at: 1500 }); snd("stamp", { at: 1500 }); mythic(); } },
]);
