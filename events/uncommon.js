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

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "cool",    emoji: "😎", name: "선글라스",      desc: "버튼이 멋을 부린다",
    detail: "버튼이 선글라스를 썼다. 실내에서 선글라스를 쓰는 건 연예인과 이 버튼뿐이다. 버튼의 데뷔가 머지않았다.",
    run: () => { snd("glint"); relabel("😎", 2200); speak("난 원래 멋졌어"); } },

  { id: "ghostbtn", emoji: "🫥", name: "투명 버튼",    desc: "버튼이 사라졌…다?",
    detail: "버튼이 투명해졌다. 아무도 보지 못하는 버튼. 하지만 당신은 그 자리에 버튼이 있다는 걸 알고 있었다. 이것이 믿음이다.",
    run: () => { snd("pfft", { vol: .5 }); btnStyleFor({ opacity: ".12", transition: "opacity .4s" }, 2200); } },

  { id: "melt",    emoji: "🫠", name: "녹아내림",      desc: "버튼이 녹는다",
    detail: "버튼이 녹았다. 지구 온난화의 영향일 수도, 당신의 뜨거운 손가락 때문일 수도 있다. 다행히 1.8초 만에 다시 얼었다.",
    run: () => { snd("deflate", { rate: .8 }); btn.animate([{ scale: "1", translate: "0 -8px" }, { scale: "1.3 .45", translate: "0 50px", offset: .5 }, { scale: "1.3 .45", translate: "0 50px", offset: .7 }, { scale: "1", translate: "0 -8px" }], { duration: 1800, easing: "ease-in-out" }); } },

  { id: "jelly",   emoji: "🍮", name: "젤리 버튼",     desc: "말랑말랑 흔들린다",
    detail: "버튼이 젤리처럼 흔들렸다. 먹으면 안 된다. 먹어도 맛은 없다. 이건 경험에서 우러나온 조언이 아니다(진짜로).",
    run: () => { snd("bubble"); btn.animate([{ skew: "0deg 0deg" }, { skew: "14deg 4deg" }, { skew: "-11deg -3deg" }, { skew: "8deg 2deg" }, { skew: "-5deg 0deg" }, { skew: "0deg 0deg" }], { duration: 900, easing: "ease-out" }); } },

  { id: "chip",    emoji: "👾", name: "8비트 모드",    desc: "삐빅 뾰로롱",
    detail: "버튼이 1985년으로 돌아갔다. 8비트 음악이 흘렀다. 이 시절을 모르는 사람도 왠지 그리워지는 그 소리. 동전 넣는 곳은 없다.",
    run: () => { melody([[523, .08], [659, .08], [784, .08], [1047, .16], [0, .05], [784, .08], [1047, .25]]); relabel("PRESS<br>START", 1800); } },

  { id: "typo",    emoji: "📝", name: "오타",          desc: "버튼 글씨가 이상하다",
    detail: "버튼에 오타가 났다. 인쇄소 담당자는 이미 퇴사했다. 이 오타를 발견한 당신은 교정 능력을 인정받아 버튼 편집장에 임명되었다(무급).",
    run: () => { const k = snd("typing", { vol: .4 }); later(() => k.stop(), 600); relabel(pick(["누르지<br>마시오오", "누르지<br>맛이오", "느르지<br>마시오", "누루지<br>마시요"]), 2000); later(() => setHint("…오타 아님"), 700); } },

  { id: "sleep",   emoji: "💤", name: "버튼 수면",     desc: "버튼이 잠들었다",
    detail: "버튼이 잠들었다. 깨우지 마라. 이 버튼은 하루 평균 수천 번 눌린다. 잠깐의 휴식 정도는 허락해주자.",
    run: () => { btn.classList.add("dim"); speak("쿨… 쿨…"); popUp("💤", 3, 2000); later(() => btn.classList.remove("dim"), 2400); } },

  { id: "balloon", emoji: "🎈", name: "풍선 놀러옴",   desc: "옆 동네 게임에서 풍선이 왔다",
    detail: "옆 동네 '풍선 게임'에서 풍선이 놀러 왔다. 이 버튼과 풍선은 사실 오랜 친구다. 버튼은 눌리고, 풍선은 불리는 운명을 함께 나눈다.",
    run: () => { snd("grow", { rate: 1.2 }); popUp("🎈", 6, 2600); setHint("옆 게임 풍선이 놀러 왔다"); } },

  { id: "spotlight", emoji: "🔦", name: "스포트라이트", desc: "주인공은 버튼",
    detail: "조명이 버튼만 비췄다. 오늘의 주인공은 버튼이다. 당신은 조연이다. 하지만 조연 없는 주인공은 없다. 기운 내라.",
    run: () => { snd("switch"); veil("radial-gradient(circle at 50% 52%, transparent 0 130px, rgba(0,0,0,.85) 190px)", 2400); later(() => snd("switch", { rate: .9 }), 2200); } },

  { id: "tiny",    emoji: "🔍", name: "개미 글씨",     desc: "버튼이 뭐라고 속삭인다",
    detail: "버튼에 개미만 한 글씨가 나타났다. '살려줘'라고 적혀 있었다. 무슨 뜻인지 알아내려 하지 마라. 모르는 게 약일 때가 있다.",
    run: () => { snd("squeak", { vol: .3, rate: 1.8 }); relabel(`<span style="font-size:.28em">${pick(["살려줘", "그만 눌러", "여기 사람 있어요", "도와주세요"])}</span>`, 2200); } },

  { id: "lie",     emoji: "🛌", name: "드러눕기",      desc: "패널이 옆으로 눕는다",
    detail: "패널이 누웠다. 매일 서서 일하던 패널의 첫 휴가다. 2초 만에 다시 일어났다. 휴가가 너무 짧았다며 노조에 항의할 예정이다.",
    run: () => { snd("creak"); panel.animate([{ rotate: "0deg" }, { rotate: "90deg", offset: .25 }, { rotate: "90deg", offset: .75 }, { rotate: "0deg" }], { duration: 2000, easing: "ease-in-out" }); } },

  { id: "mirror",  emoji: "🪞", name: "거울 나라",     desc: "좌우가 바뀐다",
    detail: "좌우가 바뀌었다. 거울 나라에서는 이 버튼의 이름이 '오시마 지르누'다. 그쪽 세계의 당신도 지금 버튼을 누르고 있다.",
    run: () => { snd("flip", { vol: .5, rate: 1.2 }); panel.animate([{ scale: "1 1" }, { scale: "-1 1", offset: .15 }, { scale: "-1 1", offset: .85 }, { scale: "1 1" }], { duration: 2500 }); } },

  { id: "echo",    emoji: "📢", name: "메아리",        desc: "마시오… 시오… 오…",
    detail: "메아리가 돌아왔다. 버튼은 산이 아닌데도 메아리가 쳤다. 아마 버튼 속이 비어 있어서일 것이다. 굳이 확인하지는 말자.",
    run: () => { speak("누르지 마시오!"); ["누르지 마시오…", "…마시오…", "…시오…", "…오"].forEach((t, i) => later(() => { setHint(t); tone(440, .25, { type: "triangle", vol: .08 / (i + 1) }); }, 500 + i * 450)); } },

  { id: "counter", emoji: "🔢", name: "계기판 고장",   desc: "누른 횟수가 이상하다",
    detail: "계기판이 잠깐 고장 났다. 당신의 기록은 안전하다. 다만 0.8초 동안 당신은 '?????번 누른 사람'이었다. 아무도 모르는 신비한 존재.",
    run: () => { snd("switch", { rate: 1.3 }); $("#digits").innerHTML = [..."?????"].map((d) => `<span class="flip">${d}</span>`).join(""); later(renderCounter, 1500); } },

  { id: "egg",     emoji: "🥚", name: "알 낳기",       desc: "버튼이 알을 낳았다",
    detail: "버튼이 알을 낳았다. 그리고 그 알에서 병아리가 나왔다. 닭이 먼저냐 알이 먼저냐는 오래된 질문에, 정답은 '버튼이 먼저'였다.",
    run: () => { snd("pfft", { vol: .5 }); const e = dropFromBtn("🥚", 2200); later(() => { e.textContent = "🐣"; snd("squeak", { rate: 1.6, vol: .5 }); }, 1100); } },

  { id: "bubbles", emoji: "🫧", name: "비눗방울",      desc: "몽글몽글 떠오른다",
    detail: "비눗방울이 떠올랐다. 하나하나가 당신이 지금까지 누른 버튼의 추억이다(아님). 그래도 예쁘니까 넘어가자.",
    run: () => { popUp("🫧", 10, 2200); for (let i = 0; i < 6; i++) snd("bubble", { at: i * 180, vol: .4, rate: rand(.9, 1.5) }); } },

  { id: "blackout", emoji: "💡", name: "정전",         desc: "잠깐 불이 나갔다",
    detail: "정전이 됐다. 1.2초 동안 세상은 어둠에 잠겼다. 그 짧은 어둠 속에서 당신은 무엇을 생각했나. 아마 '어?'였을 것이다.",
    run: () => { snd("switch"); veil("rgba(0,0,0,.92)", 1400, 60); later(() => snd("switch", { rate: 1.1 }), 1250); } },

  { id: "bandage", emoji: "🩹", name: "반창고",        desc: "너무 많이 눌러서 다쳤다",
    detail: "버튼이 다쳤다. 반창고를 붙였다. 상처 원인은 '과도한 누름'으로 기록되었다. 범인은 당신이지만 버튼은 고소하지 않기로 했다.",
    run: () => { snd("stamp", { vol: .4 }); const p = document.createElement("span"); p.className = "patch"; p.textContent = "🩹";
      Object.assign(p.style, { top: "18%", right: "16%", rotate: "20deg" }); btn.appendChild(p); speak("아야…"); later(() => p.remove(), 3000); } },
]);
