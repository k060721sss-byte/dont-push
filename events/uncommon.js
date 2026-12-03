/* 고급 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("uncommon", [
  { id: "label",   emoji: "🏷️", name: "이름표 바뀜",   desc: "버튼 글씨가 바뀐다",
    detail: "버튼이 스스로 이름을 바꿨다. 정체성을 고민하는 버튼. 이것은 단순한 글자 변경이 아니라 한 버튼의 성장 서사다.",
    run: () => { snd("appear", { vol: .7 }); btn.innerHTML = pick(["제발<br>누르세요", "그만<br>좀..", "아야", "한 번만<br>더?", "PUSH<br>ME"]); later(() => btn.innerHTML = "누르지<br>마시오", 2500); } },

  { id: "hue",     emoji: "🎨", name: "버튼 염색",     desc: "빨간 버튼이 아니게 된다",
    detail: "빨간 버튼이 빨간색을 포기했다. 수십 년간 이어진 '누르지 마시오 버튼은 빨간색' 전통을 깬 역사적 순간이다.",
    run: () => { snd("glint", { vol: .6 }); btn.style.filter = `hue-rotate(${rand(60, 300)}deg)`; later(() => btn.style.filter = "", 2500); } },

  { id: "tilt",    emoji: "📐", name: "삐딱해짐",      desc: "패널이 기울어진다",
    detail: "패널이 기울었다. 피사의 사탑 이후 가장 유명한 기울기. 관광객 유치가 기대된다.",
    run: () => { snd("creak"); panel.style.transform = `rotate(${pick([-1, 1]) * rand(6, 14)}deg)`; later(() => panel.style.transform = "", 2000); } },

  { id: "pop",     emoji: "✨", name: "반짝",          desc: "버튼에서 뭔가 튀어나온다",
    detail: "버튼에서 반짝이가 튀어나왔다. 어디서 나왔는지는 묻지 말자. 버튼에게도 사생활이 있다.",
    run: () => { snd("popper"); const r = btn.getBoundingClientRect(); fireworks(1, ["#2f8f46", "#f6c22b", "#1a1a1a"], { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, small: true }); } },
]);
