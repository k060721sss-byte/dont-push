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

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "ufo",     emoji: "🛸", name: "UFO 납치 미수", desc: "버튼이 끌려 올라간다",
    detail: "UFO가 버튼을 납치하려 했다. 하지만 버튼이 너무 무거웠다(당신이 하도 눌러서 단단해졌다). 외계인들은 빈손으로 돌아갔다.",
    run: () => {
      flyBy("🛸", 2600, { y: 6, size: 70 });
      tone(300, 2, { type: "sine", vol: .06, slide: 1.6 }); tone(305, 2, { type: "sine", vol: .05, slide: 1.62 });
      later(() => btn.animate([{ translate: "0 -8px" }, { translate: "0 -90px", offset: .5 }, { translate: "0 -8px" }], { duration: 1200, easing: "ease-in-out" }), 700);
      later(() => setHint("…너무 무거워서 포기했다"), 1900);
    } },

  { id: "rocket",  emoji: "🚀", name: "버튼 발사",     desc: "버튼이 우주로 날아간다",
    detail: "버튼이 우주로 발사됐다. 그리고 1초 만에 돌아왔다. 세계에서 가장 짧은 우주 여행 기록. NASA는 아직 이 기록을 모른다.",
    run: () => {
      noiseF(1.2, { type: "lowpass", freq: 300, to: 3000, vol: .3 }); shake();
      btn.animate([{ translate: "0 -8px" }, { translate: "0 4px", offset: .1 }, { translate: "0 -120vh", offset: .45 },
        { translate: "0 120vh", offset: .46 }, { translate: "0 -8px" }], { duration: 2000, easing: "ease-in-out" });
      snd("whistle_fall", { at: 1000, vol: .6 }); snd("thud", { at: 1950 });
    } },

  { id: "snow",    emoji: "❄️", name: "첫눈",           desc: "펑펑 눈이 온다",
    detail: "눈이 내렸다. 계절과 상관없이 내렸다. 이 첫눈을 같이 본 사람과 이어진다는 전설이 있다. 지금 옆에 누가 있는지 확인해보라.",
    run: () => { snd("glint", { vol: .4, rate: .8 }); emojiRain("❄️", 36); screenFilterFor("saturate(.6) brightness(1.05)", 3000); } },

  { id: "matrix",  emoji: "💚", name: "매트릭스",       desc: "세상이 코드로 보인다",
    detail: "세상이 0과 1로 보였다. 당신은 깨달았다. 이 버튼도, 이 화면도, 사실은 다 코드였다는 것을(실제로 그렇다).",
    run: () => { veil("rgba(0,20,0,.82)", 3000, 34); emojiRain("0", 22); emojiRain("1", 22); for (let i = 0; i < 8; i++) tone(rand(800, 1600), .04, { vol: .04, at: i * .15 }); } },

  { id: "zoom",    emoji: "🔎", name: "확대",           desc: "버튼이 화면을 가득 채운다",
    detail: "버튼이 화면을 가득 채웠다. 이렇게 가까이서 본 건 처음일 것이다. 모공이 보였다면 착각이다. 버튼에는 모공이 없다.",
    run: () => { snd("grow", { rate: .8 }); panel.animate([{ scale: "1" }, { scale: "2.2", offset: .3 }, { scale: "2.2", offset: .7 }, { scale: "1" }], { duration: 2000, easing: "ease-in-out" }); } },

  { id: "tornado", emoji: "🌪️", name: "회오리",         desc: "패널이 빙글빙글",
    detail: "회오리가 패널을 휘감았다. 패널은 두 바퀴 돌고 제자리에 돌아왔다. 어지러움은 패널 몫이고, 감동은 당신 몫이다.",
    run: () => { [0, 300, 600].forEach((at) => snd("spin", { at, rate: 1 + at / 1000 })); noiseF(1.4, { type: "bandpass", freq: 400, to: 1600, vol: .2 });
      panel.animate([{ rotate: "0deg", scale: "1" }, { rotate: "720deg", scale: ".35", offset: .6 }, { rotate: "720deg", scale: "1" }], { duration: 1500, easing: "ease-in-out" }); } },

  { id: "ghost",   emoji: "👻", name: "유령",           desc: "뭔가 스윽 지나갔다",
    detail: "유령이 지나갔다. 무섭지 않은 척했지만 당신은 0.3초 정도 움찔했다. 괜찮다. 유령도 당신을 보고 움찔했다.",
    run: () => { const undo = dimOut(.55); flyBy("👻", 2400, { y: 35, size: 80, opacity: .75, dy: -10 }); tone(220, 1.6, { type: "sine", vol: .06, slide: .6 }); later(undo, 2300); } },

  { id: "pinata",  emoji: "🪅", name: "피냐타",         desc: "버튼을 때렸더니 사탕이",
    detail: "버튼이 피냐타였다. 사탕이 쏟아졌다. 충치 걱정은 하지 마라. 이모지 사탕은 칼로리도 설탕도 없다. 대신 영양가도 없다.",
    run: () => { shake(); snd("popper"); later(() => emojiRain(pick(["🍬", "🍭", "🍫"]), 30), 200); snd("cheer", { at: 300, vol: .35 }); } },

  { id: "aquarium", emoji: "🐟", name: "수족관",        desc: "화면이 물에 잠겼다",
    detail: "화면이 물에 잠겼다. 물고기들이 지나갔다. 버튼은 방수다(확인 안 해봄). 당신의 기기는 방수가 아닐 수 있으니 진짜 물은 붓지 말 것.",
    run: () => { veil("linear-gradient(rgba(60,150,230,.35), rgba(20,70,160,.55))", 3200, 34);
      ["🐟", "🐠", "🐡"].forEach((f, i) => flyBy(f, 2600, { y: 25 + i * 22, dir: i % 2 ? -1 : 1, delay: i * 300, size: 50 }));
      for (let i = 0; i < 6; i++) snd("bubble", { at: i * 380, vol: .35, rate: rand(.7, 1.1) }); } },

  { id: "slowmo",  emoji: "🐢", name: "슬로모션",       desc: "모든 게 느려진다",
    detail: "시간이 느려졌다. 영화 속 주인공처럼 총알을 피할 수 있을 것 같은 기분. 하지만 피할 총알이 없다. 다행이다.",
    run: () => { setHint("스… 로… 모… 션…"); tone(200, 2.2, { type: "sawtooth", vol: .05, slide: .3 });
      btn.animate([{ scale: "1" }, { scale: "1.15 .8", offset: .4 }, { scale: ".95 1.05", offset: .75 }, { scale: "1" }], { duration: 2400, easing: "ease-in-out" }); } },

  { id: "teleport", emoji: "✨", name: "순간이동",      desc: "버튼이 사라졌다 나타났다",
    detail: "버튼이 순간이동했다. 3번이나. 물리학자들은 이 현상을 '양자 버튼 도약'이라 부르기로 했다(지금 막 지어냄).",
    run: () => { const pts = [[-110, -40], [100, 50], [-60, 90], [0, -8]];
      pts.forEach(([x, y], i) => later(() => { snd("dodge", { vol: .5, rate: 1 + i * .1 }); btn.style.translate = `${x}px ${y}px`; }, i * 350));
      later(() => { btn.style.translate = ""; }, pts.length * 350); } },

  { id: "lottery", emoji: "🎰", name: "복권 긁기",      desc: "두근두근 당첨 결과는?",
    detail: "복권을 긁었다. 꽝이었다. 하지만 꽝을 뽑을 확률도 레어 등급이다. 당신은 '희귀한 꽝'에 당첨됐다. 축하한다(?).",
    run: () => new Promise((done) => {
      let n = 0;
      const t = setInterval(() => { setHint("🎰 " + [0, 0, 0].map(() => pick(["7", "🍒", "🔔", "⭐", "🍋"])).join(" ")); sfx.tick(n / 14); if (++n > 14) {
        clearInterval(t); setHint("🎰 7 7 🍋 … 꽝"); snd("pfft"); later(done, 600); } }, 90);
    }) },

  { id: "meteor",  emoji: "☄️", name: "별똥별",         desc: "소원을 빌어라, 빨리!",
    detail: "별똥별이 떨어졌다. 0.9초 안에 소원을 빌어야 했다. 빌었나? 못 빌었다면 버튼을 다시 눌러라. 또 나올 확률은 낮지만.",
    run: () => { flyBy("☄️", 900, { y: 5, size: 60, dy: 40, dir: -1 }); tone(2400, .8, { type: "sine", vol: .06, slide: .3 }); setHint("소원 빌었어?"); } },

  { id: "paparazzi", emoji: "📸", name: "파파라치",     desc: "찰칵찰칵 플래시 세례",
    detail: "파파라치가 버튼을 찍어 갔다. 내일 연예 뉴스 1면은 '누르지 마시오, 또 눌렸다'가 될 것이다. 당신 손가락도 찍혔다.",
    run: () => { [0, 220, 380, 700].forEach((ms) => later(() => { flash(); noise(.05, { vol: .35, hp: 3000 }); }, ms)); setHint("찰칵! 찰칵!"); } },

  { id: "heartbeat", emoji: "💓", name: "심장 박동",    desc: "버튼이 두근거린다",
    detail: "버튼이 두근거렸다. 버튼에게 심장이 있었다. 당신을 볼 때만 뛰는 심장이다. 책임질 준비가 되었는가.",
    run: () => { for (let i = 0; i < 4; i++) { tone(60, .14, { type: "sine", vol: .35, at: i * .7 }); tone(55, .14, { type: "sine", vol: .25, at: i * .7 + .2 }); }
      btn.animate([{ scale: "1" }, { scale: "1.12", offset: .1 }, { scale: "1", offset: .2 }, { scale: "1.07", offset: .3 }, { scale: "1", offset: .45 }, { scale: "1" }], { duration: 700, iterations: 4 }); } },
]);
