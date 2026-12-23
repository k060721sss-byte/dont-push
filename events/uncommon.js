/* 고급 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("uncommon", [
  { id: "label",   emoji: "🏷️", name: "이름표 바뀜",   desc: "버튼 글씨가 바뀐다",
    detail: "버튼이 스스로 이름을 바꿨다. 정체성을 고민하는 버튼. 이것은 단순한 글자 변경이 아니라 한 버튼의 성장 서사다.",
    run: () => lowRun(lowLabelTape) },

  { id: "hue",     emoji: "🎨", name: "버튼 염색",     desc: "빨간 버튼이 아니게 된다",
    detail: "빨간 버튼이 빨간색을 포기했다. 수십 년간 이어진 '누르지 마시오 버튼은 빨간색' 전통을 깬 역사적 순간이다.",
    run: () => lowRun(lowPaint) },

  { id: "tilt",    emoji: "📐", name: "삐딱해짐",      desc: "패널이 기울어진다",
    detail: "패널이 기울었다. 피사의 사탑 이후 가장 유명한 기울기. 관광객 유치가 기대된다.",
    run: () => lowRun(lowTilt) },

  { id: "pop",     emoji: "✨", name: "반짝",          desc: "버튼에서 뭔가 튀어나온다",
    detail: "버튼에서 반짝이가 튀어나왔다. 어디서 나왔는지는 묻지 말자. 버튼에게도 사생활이 있다.",
    run: () => lowRun(lowGlitter) },

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "cool",    emoji: "😎", name: "선글라스",      desc: "버튼이 멋을 부린다",
    detail: "버튼이 선글라스를 썼다. 실내에서 선글라스를 쓰는 건 연예인과 이 버튼뿐이다. 버튼의 데뷔가 머지않았다.",
    run: () => lowRun(lowShades) },

  { id: "ghostbtn", emoji: "🫥", name: "투명 버튼",    desc: "버튼이 사라졌…다?",
    detail: "버튼이 투명해졌다. 그 바람에 버튼의 속마음까지 들여다보고 말았다. 버튼은 이 일을 문제 삼지 않기로 했다. 아주 투명한 버튼이다.",
    run: () => lowRun(lowGlass) },

  { id: "melt",    emoji: "🫠", name: "녹아내림",      desc: "버튼이 녹는다",
    detail: "버튼이 녹았다. 지구 온난화의 영향일 수도, 당신의 뜨거운 손가락 때문일 수도 있다. 다행히 3초 만에 다시 굳었다.",
    run: () => lowRun(lowMelt) },

  { id: "chip",    emoji: "👾", name: "8비트 모드",    desc: "삐빅 뾰로롱",
    detail: "버튼이 1985년으로 돌아갔다. 동전도 하나 나왔다. 이 시절을 모르는 사람도 왠지 그리워지는 그 소리. 동전을 쓸 곳은 없다.",
    run: () => lowRun(lowChip) },

  { id: "sleep",   emoji: "💤", name: "버튼 수면",     desc: "버튼이 잠들었다",
    detail: "버튼이 잠들었다. 깨우지 마라. 이 버튼은 하루 평균 수천 번 눌린다. 잠깐의 휴식 정도는 허락해주자.",
    run: () => lowRun(lowSleep) },

  { id: "balloon", emoji: "🎈", name: "풍선 놀러옴",   desc: "옆 동네 게임에서 풍선이 왔다",
    detail: "옆 동네 '풍선 게임'에서 풍선이 놀러 왔다. 이 버튼과 풍선은 사실 오랜 친구다. 버튼은 눌리고, 풍선은 불리는 운명을 함께 나눈다.",
    run: () => lowRun(lowVisit) },

  { id: "spotlight", emoji: "🔦", name: "스포트라이트", desc: "주인공은 버튼",
    detail: "조명이 버튼만 비췄다. 오늘의 주인공은 버튼이다. 당신은 조연이다. 하지만 조연 없는 주인공은 없다. 기운 내라.",
    run: () => lowRun(lowSpot) },

  { id: "lie",     emoji: "🛌", name: "드러눕기",      desc: "패널이 옆으로 눕는다",
    detail: "패널이 누웠다. 매일 서서 일하던 패널의 첫 휴가다. 2초 만에 다시 일어났다. 휴가가 너무 짧았다며 노조에 항의할 예정이다.",
    run: () => lowRun(lowLie) },

  { id: "mirror",  emoji: "🪞", name: "거울 나라",     desc: "좌우가 바뀐다",
    detail: "좌우가 바뀌었다. 거울 나라에서는 이 버튼의 이름이 '오시마 지르누'다. 그쪽 세계의 당신도 지금 버튼을 누르고 있다.",
    run: () => lowRun(lowMirror) },

  { id: "echo",    emoji: "📢", name: "메아리",        desc: "마시오… 시오… 오…",
    detail: "메아리가 돌아왔다. 버튼은 산이 아닌데도 메아리가 쳤다. 아마 버튼 속이 비어 있어서일 것이다. 굳이 확인하지는 말자.",
    run: () => lowRun(lowEcho) },

  { id: "egg",     emoji: "🥚", name: "알 낳기",       desc: "버튼이 알을 낳았다",
    detail: "버튼이 알을 낳았다. 그리고 그 알에서 병아리가 나왔다. 닭이 먼저냐 알이 먼저냐는 오래된 질문에, 정답은 '버튼이 먼저'였다.",
    run: () => lowRun(lowEgg) },

  { id: "bubbles", emoji: "🫧", name: "비눗방울",      desc: "몽글몽글 떠오른다",
    detail: "비눗방울이 떠올랐다. 하나하나가 당신이 지금까지 누른 버튼의 추억이다(아님). 그래도 예쁘니까 넘어가자.",
    run: () => lowRun(lowSoap) },

  { id: "blackout", emoji: "💡", name: "정전",         desc: "잠깐 불이 나갔다",
    detail: "정전이 됐다. 약 2초 동안 세상은 어둠에 잠겼다. 그 짧은 어둠 속에서 당신은 무엇을 생각했나. 아마 '어?'였을 것이다.",
    run: () => lowRun(lowBlackout) },

  { id: "bandage", emoji: "🩹", name: "반창고",        desc: "너무 많이 눌러서 다쳤다",
    detail: "버튼이 다쳤다. 반창고를 붙였다. 상처 원인은 '과도한 누름'으로 기록되었다. 범인은 당신이지만 버튼은 고소하지 않기로 했다.",
    run: () => lowRun(lowBandage) },
]);
