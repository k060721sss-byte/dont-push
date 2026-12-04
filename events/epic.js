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

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "concert", emoji: "🎤", name: "단독 콘서트",    desc: "관객이 열광한다",
    detail: "버튼의 단독 콘서트가 열렸다. 관객은 당신 한 명. 하지만 함성은 만 명 규모였다. 앵콜 요청은 버튼을 한 번 더 누르면 된다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .7 }); snd("clap", { at: 300, vol: .6 }); popUp("🙌", 14, 2000); popUp("🎤", 2, 1800); } },

  { id: "rainbow", emoji: "🌈", name: "무지개",         desc: "화면 가득 무지개",
    detail: "무지개가 떴다. 무지개 끝에는 보물이 있다고 한다. 확인해보니 끝에는 이 버튼이 있었다. 즉, 보물은 버튼이다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); snd("glint", { vol: .7 });
      veil("linear-gradient(160deg, rgba(255,0,0,.35), rgba(255,165,0,.35), rgba(255,255,0,.35), rgba(0,200,0,.35), rgba(0,120,255,.35), rgba(140,0,255,.35))", 3200, 34); } },

  { id: "shower",  emoji: "🌠", name: "유성우",         desc: "별이 비처럼 쏟아진다",
    detail: "유성우가 쏟아졌다. 소원을 열 개 빌 수 있는 기회였다. 다 빌었나? 하나라도 이뤄지면 이 버튼 덕분인 걸로 하자.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); const undo = dimOut(.6);
      for (let i = 0; i < 10; i++) { flyBy("🌠", rand(700, 1200), { y: rand(-5, 30), size: rand(30, 60), dy: 45, dir: -1, delay: i * 220 }); tone(rand(1800, 2800), .5, { type: "sine", vol: .03, at: i * .22, slide: .4 }); }
      later(undo, 3200); } },

  { id: "propose", emoji: "💍", name: "청혼",           desc: "버튼이 무릎을 꿇었다",
    detail: "버튼이 청혼했다. 대답은 하지 않아도 된다. 버튼은 원래 대답을 기대하지 않는다. 눌러주는 것만으로 충분하다고 했다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); talk("나랑… 평생 눌러줄래?"); later(() => { emojiRain("💐", 20); snd("cheer", { vol: .5 }); }, 1400); } },

  { id: "birthday", emoji: "🎂", name: "버튼 생일",     desc: "생일 축하합니다~",
    detail: "오늘은 버튼의 생일이다. 매번 이 이벤트가 나올 때마다 생일이다. 1년에 수백 번 생일을 맞는 버튼, 나이를 세는 건 포기했다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp");
      melody([[392, .2], [392, .1], [440, .3], [392, .3], [523, .3], [494, .6], [0, .1], [392, .2], [392, .1], [440, .3], [392, .3], [587, .3], [523, .6]], { type: "triangle", vol: .1 });
      popUp("🎂", 3, 2400); later(() => fireworks(2, ["#ff5fa2", "#f6c22b", "#7a2fd0"]), 3400); } },

  { id: "dance",   emoji: "🕺", name: "버튼 댄스",      desc: "버튼이 춤을 춘다",
    detail: "버튼이 춤을 췄다. 리듬감이 놀라웠다. 오디션 프로그램에 나가면 1차는 무조건 통과다. 2차는 손발이 없어서 탈락이다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); const m = snd("disco", { vol: .7 });
      btn.animate([{ rotate: "0deg", translate: "0 -8px" }, { rotate: "-18deg", translate: "-20px -20px" }, { rotate: "0deg", translate: "0 -8px" }, { rotate: "18deg", translate: "20px -20px" }, { rotate: "0deg", translate: "0 -8px" }], { duration: 500, iterations: 6 });
      later(() => m.stop(300), 3000); } },

  { id: "money",   emoji: "💸", name: "돈벼락",         desc: "하늘에서 돈이 쏟아진다",
    detail: "돈벼락을 맞았다. 전부 이모지다. 은행에 가져가도 받아주지 않는다. 하지만 '돈벼락 맞아본 사람'이라는 경력은 진짜다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); emojiRain("💸", 30); emojiRain("🪙", 15); for (let i = 0; i < 8; i++) snd("coin", { at: 300 + i * 160, vol: .4, rate: rand(.9, 1.3) }); } },

  { id: "dino",    emoji: "🦖", name: "공룡 등장",      desc: "쿵… 쿵… 쿵…",
    detail: "공룡이 지나갔다. 6,600만 년 전 멸종한 줄 알았지만, 이 버튼 뒤에 숨어 있었다. 당신이 하도 눌러서 시끄러워 나온 것이다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); const d = walkAcross("🦖", 4000, -1); d.style.fontSize = "150px";
      for (let i = 0; i < 6; i++) later(() => { snd("thud", { vol: .9 }); shake(); }, 300 + i * 600); } },

  { id: "timewarp", emoji: "⏳", name: "시간 역행",     desc: "과거로 돌아간다",
    detail: "시간이 거꾸로 흘렀다. 세상이 옛날 사진처럼 변했다. 하지만 버튼 누른 횟수는 돌아가지 않았다. 과거는 바꿀 수 있어도 기록은 못 바꾼다.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); screenFilterFor("sepia(.9) contrast(1.1)", 3000); tone(800, 1.2, { type: "sine", vol: .06, slide: .25 });
      let n = save.count; const t = setInterval(() => { n = Math.max(0, n - Math.ceil(rand(1, 40))); $("#digits").textContent = String(n).padStart(5, "0"); }, 80);
      later(() => { clearInterval(t); renderCounter(); setHint("…기분만 과거로 갔다"); }, 2600); } },

  { id: "fanfare", emoji: "🎺", name: "팡파레",         desc: "빰빠바밤!",
    detail: "팡파레가 울렸다. 왕의 행차나 올림픽 개막식에서만 울리는 그 소리다. 오늘은 당신의 버튼 누름이 그만한 일이었다.",
    run: () => { stamp("브라보!", "var(--epic)", true);
      melody([[523, .12], [523, .12], [523, .12], [659, .45], [0, .05], [587, .12], [659, .12], [784, .7]], { type: "sawtooth", vol: .07 });
      later(() => fireworks(3, ["#7a2fd0", "#f6c22b", "#ffffff"]), 1400); } },

  { id: "space",   emoji: "🌌", name: "우주 유영",      desc: "무중력 상태",
    detail: "패널이 우주로 떠올랐다. 무중력 상태에서 버튼을 누르면 당신이 뒤로 밀려난다. 다행히 여기는 지구다. 아마도.",
    run: () => { stamp("에픽!", "var(--epic)"); snd("stamp"); veil("radial-gradient(#1b1440, #05030f)", 3600, 0);
      popUp("✨", 10, 3000); tone(110, 3, { type: "sine", vol: .06, hold: true }); tone(165, 3, { type: "sine", vol: .04, hold: true });
      panel.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "0 -30px", rotate: "-6deg", offset: .3 }, { translate: "0 10px", rotate: "5deg", offset: .7 }, { translate: "0 0", rotate: "0deg" }], { duration: 3400, easing: "ease-in-out" }); } },
]);

// 말풍선 + 글자 수만큼 "뽀로롱" 웅얼거림
function talk(text) {
  speak(text);
  const n = Math.min(14, Math.ceil(text.length / 1.5));
  for (let i = 0; i < n; i++) snd("babble", { at: i * 75, vol: .45, rate: rand(.85, 1.3) });
}
