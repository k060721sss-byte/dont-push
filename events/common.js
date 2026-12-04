/* 일반 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고)
   소리는 js/sounds.js의 snd("이름") — 파일은 assets/sfx/ */
addEvents("common", [
  { id: "bg",      emoji: "🎨", name: "배경색 변경",    desc: "세상이 조금 달라 보인다",
    detail: "인류 역사상 배경색을 바꾼 버튼은 많지 않다. 아마 몇억 개쯤. 그중 하나를 당신이 눌렀다. 이 색은 다시는 똑같이 나오지 않을 수도 있고, 바로 다음에 또 나올 수도 있다.",
    run: () => { snd("bg", { vol: .7 }); document.body.style.backgroundColor = `hsl(${rand(0,360)} 60% 85%)`; } },

  { id: "shake",   emoji: "📳", name: "지진",           desc: "화면이 흔들린다",
    detail: "진도 0.0001. 기상청에는 기록되지 않았지만 당신의 모니터는 분명히 기억한다. 손가락 하나로 지각을 움직인 사람, 그게 당신이다.",
    run: () => { snd("quake", { vol: .8 }); shake(); } },

  { id: "grow",    emoji: "🎈", name: "버튼 성장",      desc: "버튼이 커졌다…?",
    detail: "버튼이 1.3배로 커졌다. 과학자들은 이 현상을 아직 설명하지 못했다. 사실 설명할 생각도 없다.",
    run: () => { snd("grow"); setScale(1.3); } },

  { id: "shrink",  emoji: "🐜", name: "버튼 축소",      desc: "버튼이 작아졌다",
    detail: "버튼이 작아졌다. 겸손을 배운 것이다. 당신도 이 버튼에게서 배울 점이 있을지 모른다.",
    run: () => { snd("shrink"); setScale(0.55); } },

  { id: "again",   emoji: "🙄", name: "또 눌렀네?",     desc: "버튼이 한숨을 쉰다",
    detail: "버튼이 당신에게 직접 말을 걸었다. 버튼이 감정을 가졌다는 학계 최초의 증거다. 논문은 아직 안 썼다.",
    run: () => { snd("deflate"); setHint(pick(["또 눌렀네?", "손가락 안 아파?", "하지 말라니까", "진짜 끈질기다"])); } },

  { id: "nothing", emoji: "🫥", name: "아무 일도 없음", desc: "정말로 아무 일도 없었다",
    detail: "아무 일도 일어나지 않았다. 하지만 그걸 '발견'한 건 당신이다. 무(無)를 수집한 사람, 철학계가 당신을 주목하고 있다. 멀리서 귀뚜라미만 박수를 쳤다.",
    run: () => { snd("crickets", { vol: .6 }); } },

  { id: "spin",    emoji: "🌀", name: "한 바퀴",        desc: "버튼이 빙글 돈다",
    detail: "정확히 360도. 1도의 오차도 없다. 올림픽 체조 심판들이 이 회전을 보고 10점을 들었다는 소문이 있다(없다).",
    run: () => { snd("spin"); btn.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 600 }); } },

  // ---- 2차 추가 ----
  { id: "sneeze",  emoji: "🤧", name: "에취!",          desc: "버튼이 재채기를 했다",
    detail: "버튼이 재채기를 했다. 옛말에 누가 내 얘기를 하면 재채기가 난다고 했다. 지금 이 버튼 얘기를 하는 사람은 전 세계에 당신 하나뿐이다.",
    run: () => {
      snd("sneeze");
      speak("에취!");
      btn.animate([{ scale: "1" }, { scale: "1.06 .9", offset: .25 }, { scale: ".9 1.12", offset: .45 }, { scale: "1" }], { duration: 500, easing: "ease-out" });
      const r = btn.getBoundingClientRect();
      later(() => burst(r.left + r.width / 2, r.top + r.height * .45, ["#bfe3ff", "#e6f4ff", "#ffffff"], 26, [2, 6], 4, [25, 45]), 120);
    } },

  { id: "goat",    emoji: "🐐", name: "염소 난입",      desc: "어디선가 염소가 지나간다",
    detail: "염소가 지나갔다. 왜 왔는지, 어디로 가는지 아무도 모른다. 염소 자신도 모른다. 이것이 바로 인생이다.",
    run: () => { walkAcross("🐐", 2600, 1); snd("goat", { at: 700 }); } },

  { id: "cat",     emoji: "🐈", name: "고양이 출몰",    desc: "고양이가 슬쩍 지나간다",
    detail: "고양이가 화면을 가로질렀다. 버튼에는 관심도 없었다. 당신이 수백 번 누른 버튼을 고양이는 한 번 쳐다보지도 않았다. 이것이 고양이다.",
    run: () => { walkAcross("🐈", 3000, -1); snd("meow", { at: 900 }); } },

  { id: "squeak",  emoji: "🧸", name: "삑삑이",         desc: "버튼에서 장난감 소리가 난다",
    detail: "버튼이 '삑' 소리를 냈다. 수십 년간 버튼 공학자들이 숨겨온 비밀, 이 버튼의 진짜 정체는 강아지 장난감이었다.",
    run: () => {
      snd("squeak");
      btn.animate([{ scale: "1" }, { scale: "1.25 .7", offset: .3 }, { scale: ".92 1.1", offset: .6 }, { scale: "1" }], { duration: 450, easing: "ease-out" });
    } },

  { id: "coin",    emoji: "🪙", name: "동전 발견",      desc: "버튼에서 동전이 떨어졌다",
    detail: "버튼 밑에서 동전이 나왔다. 1원이다. 요즘 1원으로 살 수 있는 건 없다. 하지만 '버튼으로 돈을 번 사람'이라는 타이틀은 평생 간다.",
    run: () => {
      const r = btn.getBoundingClientRect();
      const c = document.createElement("div");
      c.textContent = "🪙";
      Object.assign(c.style, { position: "fixed", left: r.left + r.width / 2 - 20 + "px", top: r.bottom - 30 + "px",
        fontSize: "40px", zIndex: 40, pointerEvents: "none" });
      document.body.appendChild(c);
      c.animate([
        { translate: "0 -40px", rotate: "0deg" },
        { translate: "0 40px", rotate: "360deg", offset: .35 },
        { translate: "0 22px", rotate: "380deg", offset: .5 },
        { translate: "0 40px", rotate: "360deg", offset: .62 },
        { translate: "0 40px", rotate: "360deg", opacity: 1, offset: .85 },
        { translate: "0 40px", rotate: "360deg", opacity: 0 },
      ], { duration: 1800 }).finished.then(() => c.remove(), () => c.remove());
      snd("coin", { at: 230 });
      setHint("1원을 주웠다. 쓸 데는 없다.");
    } },

  { id: "scratch", emoji: "💿", name: "분위기 깨짐",    desc: "끼익— 갑자기 정적",
    detail: "레코드판이 긁혔다. 모든 것이 멈췄다. 영화에서 주인공이 파티장에 잘못 들어갔을 때 나는 바로 그 소리다. 축하한다, 오늘의 주인공은 당신이다.",
    run: () => {
      snd("scratch");
      btn.innerHTML = "어…";
      setHint("……");
      later(() => { btn.innerHTML = "누르지<br>마시오"; }, 1600);
    } },

  { id: "clap",    emoji: "👏", name: "기립박수",       desc: "이유 없이 박수를 받는다",
    detail: "아무것도 안 했는데 박수를 받았다. 버튼을 눌렀을 뿐인데 관객이 일어섰다. 노력 없이 인정받는 법, 당신은 그 비밀을 알아냈다.",
    run: () => { snd("clap", { vol: .8 }); popUp("👏", 10, 1600); } },

  { id: "rooster", emoji: "🐓", name: "꼬끼오",         desc: "아침이 왔다 (아님)",
    detail: "닭이 울었다. 지금이 몇 시든 상관없다. 이 버튼 세계에서는 닭이 울면 아침이다. 오늘 하루도 힘내라. 버튼은 안 눌러도 된다.",
    run: () => {
      snd("rooster");
      const s = document.createElement("div");
      s.textContent = "🌅";
      Object.assign(s.style, { position: "fixed", left: "50%", bottom: "-90px", translate: "-50% 0", fontSize: "90px",
        zIndex: 40, pointerEvents: "none" });
      document.body.appendChild(s);
      s.animate([{ bottom: "-90px", opacity: 1 }, { bottom: "8vh", opacity: 1, offset: .6 }, { bottom: "8vh", opacity: 0 }],
        { duration: 2400, easing: "ease-out" }).finished.then(() => s.remove(), () => s.remove());
      setHint("좋은 아침입니다 (아님)");
    } },

  { id: "knock",   emoji: "🚪", name: "똑똑똑",         desc: "누가 버튼을 두드린다",
    detail: "버튼 안쪽에서 누군가 노크를 했다. 문을 열어주고 싶었지만 버튼에는 문이 없다. 그 안에 누가 사는지는 영원한 미스터리로 남았다.",
    run: () => {
      snd("knock");
      [0, 260, 520].forEach((ms) => later(() => panel.animate([{ translate: "0 0" }, { translate: "3px 0" }, { translate: "0 0" }], { duration: 90 }), ms + 30));
      setHint("똑똑똑… 누구세요?");
      later(() => setHint("…아무도 없다"), 1800);
    } },

  { id: "hiccup",  emoji: "🫢", name: "딸꾹질",         desc: "버튼이 딸꾹질을 한다",
    detail: "버튼이 딸꾹질을 했다. 놀라게 하면 멈춘다는데, 이미 당신이 수백 번 눌러서 놀랄 일이 남아 있지 않다. 평생 이대로 살아야 할지도 모른다.",
    run: () => {
      snd("hiccup");
      later(() => btn.animate([{ translate: "0 0" }, { translate: "0 -18px" }, { translate: "0 0" }], { duration: 220, easing: "ease-out" }), 430);
      later(() => speak("딸꾹"), 430);
    } },

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "yawn",    emoji: "🥱", name: "하품",           desc: "버튼이 졸리다",
    detail: "버튼이 하품을 했다. 하품은 전염된다고 한다. 지금 당신 입이 살짝 벌어졌다면, 버튼과 영혼이 연결된 것이다.",
    run: () => {
      snd("deflate", { rate: .6, vol: .7 }); speak("하아아암…");
      btn.animate([{ scale: "1" }, { scale: ".96 1.12", offset: .5 }, { scale: "1" }], { duration: 1400, easing: "ease-in-out" });
    } },

  { id: "blush",   emoji: "😳", name: "부끄럼",         desc: "버튼 얼굴이 빨개졌다 (원래 빨갛다)",
    detail: "버튼이 부끄러워했다. 원래 빨간 버튼이 더 빨개졌다. 과학적으로 불가능한 일이지만 사랑 앞에서는 과학도 고개를 숙인다.",
    run: () => { snd("glint", { vol: .5 }); speak("그, 그만 봐…"); btnStyleFor({ filter: "saturate(1.8) brightness(1.15) hue-rotate(-12deg)" }, 2200); } },

  { id: "fortune", emoji: "🥠", name: "오늘의 운세",    desc: "버튼이 점을 봐준다",
    detail: "버튼이 당신의 운세를 봤다. 적중률은 정확히 50%다. 맞거나, 틀리거나. 점술 역사상 가장 정직한 점괘다.",
    run: () => { snd("appear", { vol: .6 }); setHint("🥠 " + pick([
      "오늘은 버튼을 덜 누르면 행운이 온다", "동쪽에서 귀인이 온다 (택배 기사님)", "점심 메뉴 선택에 신중할 것",
      "오늘의 행운의 숫자: " + rand(1, 100).toFixed(0), "생각보다 잘하고 있다", "물을 한 잔 마셔라",
    ])); } },

  { id: "bird",    emoji: "🐦", name: "새 한 마리",     desc: "짹짹, 지나간다",
    detail: "새가 날아갔다. 당신 머리 위로 지나갔지만 다행히 아무것도 떨어뜨리지 않았다. 오늘 운을 여기서 다 쓴 것 같다.",
    run: () => { flyBy("🐦", 2200, { y: rand(12, 30), dy: -6 }); [0, .18, .5].forEach((at) => tone(3200, .07, { type: "sine", vol: .06, at, slide: 1.4 })); } },

  { id: "ducks",   emoji: "🦆", name: "오리 행진",      desc: "꽥꽥꽥 줄지어 간다",
    detail: "오리 세 마리가 줄지어 지나갔다. 엄마 오리는 맨 앞, 막내는 맨 뒤. 이 행진을 본 당신은 이제 오리 가족의 명예 구성원이다.",
    run: () => { [0, 350, 700].forEach((ms, i) => later(() => { walkAcross("🦆", 3000, 1).style.fontSize = (64 - i * 14) + "px"; snd("squeak", { vol: .5, rate: 1.2 + i * .15 }); }, ms)); } },

  { id: "snail",   emoji: "🐌", name: "달팽이",         desc: "아주… 천천히… 지나간다",
    detail: "달팽이가 화면을 건넜다. 6초 걸렸다. 달팽이 세계에서는 음속 돌파 수준이다. 당신은 역사적인 기록의 증인이다.",
    run: () => { walkAcross("🐌", 6000, -1); setHint("…천천히 가도 괜찮아"); } },

  { id: "dust",    emoji: "💨", name: "먼지 풀풀",      desc: "오래된 버튼에서 먼지가 난다",
    detail: "버튼에서 먼지가 피어올랐다. 이 먼지는 3년 전부터 거기 있었다. 당신이 처음으로 이 먼지를 세상에 내보냈다.",
    run: () => { noiseF(.6, { type: "bandpass", freq: 900, to: 300, vol: .25 }); const r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, ["#bdb6a8", "#d8d2c4", "#8f897c"], 40, [1, 4], 7, [40, 70]); later(() => snd("sneeze", { vol: .4, rate: 1.3 }), 700); } },

  { id: "wink",    emoji: "😉", name: "윙크",           desc: "버튼이 윙크를 했다",
    detail: "버튼이 당신에게 윙크를 보냈다. 이 의미가 무엇인지는 아무도 모른다. 하지만 오늘 밤 잠들기 전에 계속 생각날 것이다.",
    run: () => { snd("glint", { vol: .6, rate: 1.2 }); relabel("😉", 1300); } },

  { id: "math",    emoji: "🧮", name: "수학 문제",      desc: "갑자기 시험이 시작된다",
    detail: "버튼이 수학 문제를 냈다. 정답은 버튼이 스스로 말했다. 당신은 아무것도 안 했지만 수학 시험에서 만점을 받은 기분을 느꼈다.",
    run: () => { const a = Math.floor(rand(2, 20)), b = Math.floor(rand(2, 20));
      snd("beep", { vol: .4 }); setHint(`문제: ${a} + ${b} = ?`); later(() => { snd("appear", { vol: .5 }); setHint(`정답: ${a + b}. 참 잘했어요 💯`); }, 1800); } },

  { id: "cloud",   emoji: "☁️", name: "구름 지나감",    desc: "구름이 느긋하게 흘러간다",
    detail: "구름이 지나갔다. 무엇을 닮았는지는 보는 사람마다 다르다. 당신에게는 버튼처럼 보였다면, 이제 중독이 꽤 진행된 것이다.",
    run: () => { flyBy("☁️", 5000, { y: rand(8, 20), size: 110, opacity: .9 }); noiseF(2.5, { type: "lowpass", freq: 400, vol: .08 }); } },

  { id: "ding",    emoji: "🛎️", name: "띵동",           desc: "누가 벨을 눌렀다",
    detail: "띵동. 택배는 오지 않았다. 피자도 오지 않았다. 그래도 벨 소리를 듣는 순간 설렌 당신, 그 설렘이 바로 선물이다.",
    run: () => { tone(880, .5, { type: "sine", vol: .14 }); tone(698, .7, { type: "sine", vol: .14, at: .35 }); setHint("택배 왔습니다 (안 왔습니다)"); } },

  { id: "heart",   emoji: "💗", name: "하트 뿅뿅",      desc: "버튼이 당신을 좋아한다",
    detail: "하트가 솟아올랐다. 버튼이 당신을 좋아한다는 공식 증거다. 증거는 1.5초 뒤 사라졌지만, 마음은 남는다(버튼 쪽은 모름).",
    run: () => { snd("bubble", { vol: .6, rate: 1.3 }); popUp("💗", 7, 1500); } },

  { id: "bounce",  emoji: "🏀", name: "통통",           desc: "버튼이 공처럼 튄다",
    detail: "버튼이 세 번 튀었다. 농구공으로 전직을 고민하는 것 같다. 그래도 버튼으로 남아준 것에 감사하자.",
    run: () => {
      btn.animate([{ translate: "0 -8px" }, { translate: "0 -60px", offset: .17 }, { translate: "0 -8px", offset: .34 },
        { translate: "0 -36px", offset: .5 }, { translate: "0 -8px", offset: .66 }, { translate: "0 -18px", offset: .8 }, { translate: "0 -8px" }],
        { duration: 1100, easing: "ease-in" });
      [370, 730, 1000].forEach((at, i) => snd("thud", { at, vol: .7 - i * .2 }));
    } },
]);
