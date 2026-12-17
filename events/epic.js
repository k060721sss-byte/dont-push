/* 에픽 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고)
   에픽 = 3~8초짜리 작은 쇼. 조명·무대·소품이 있고, 끝나면 화면이 말끔히 돌아온다.
   전부 showRun((k) => …) 틀을 쓴다 (js/tools.js): k가 만든 요소·타이머·소리·애니메이션을 기억했다가 끝날 때 한꺼번에 치움.
   → 새 에픽을 만들 때도 k.div / k.at / k.anim / k.on 으로 만들면 뒷정리 걱정이 없다. */
addEvents("epic", [
  { id: "fireworks", emoji: "🎆", name: "폭죽 쇼",        desc: "에픽! 하늘이 터진다",
    detail: "폭죽이 터졌다. 국가 행사급이다. 정부는 이 행사를 공식 승인하지 않았지만, 당신은 승인했다. 그걸로 충분하다. 마지막 대형 연발은 예산을 아끼지 않았다(예산 0원).",
    run: () => showRun((k) => {
      const sets = [["#ff5fa2", "#ffd1e8", "#ffffff"], ["#f6c22b", "#fff6c8", "#ff8a00"], ["#00e5ff", "#b8f4ff", "#ffffff"], ["#b36bff", "#e6d0ff", "#ffffff"], ["#76ff03", "#e1ffb8", "#ffffff"]];
      const night = fxDim(k, .8, { color: "4,6,30", ms: 600 });          // 밤하늘
      [300, 800, 1300, 1750, 2150].forEach((ms) => fxRocket(k, rand(.14, .86), rand(.16, .42), pick(sets), ms));   // 한 발씩
      fxRocket(k, .22, .30, sets[0], 2900); fxRocket(k, .50, .18, sets[1], 3000); fxRocket(k, .78, .30, sets[2], 3100);   // 대형 피날레
      fxRocket(k, .36, .42, sets[3], 3500); fxRocket(k, .64, .42, sets[4], 3600);
      k.at(3300, () => { stamp("에픽!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .55 }); });
      k.at(5200, () => night.off());
      k.at(5800, k.end);
    }) },

  { id: "talk",      emoji: "💬", name: "말하는 버튼",    desc: "버튼이 말을 걸어온다",
    detail: "버튼이 말을 했다. 전 세계 버튼 중 말을 할 줄 아는 건 이 버튼 하나뿐이다(확인 안 해봄). 눈도 깜빡이고 입도 뻐끔거렸다. 대화를 나눈 당신은 선택받은 자다.",
    run: () => showRun((k) => {
      btnFace(k, "happy");
      const lines = pick([
        ["안녕? 나 말할 줄 알아", "지금까지 " + save.count + "번 눌렀더라", "…나 좀 어지러워", "그래도 계속 눌러줘"],
        ["저기… 나 아파요", "농담이야 ㅎㅎ", "근데 진짜 살살 눌러줘", "…고마워"],
        ["사실 나 원래 파란색이었어", "너무 많이 눌려서", "빨갛게 달아올랐어", "책임져"],
        ["너 오늘 몇 번째인지 알아?", "…나는 알아", "세고 있었거든", "다음엔 뭐가 나올까?"],
        ["솔직히 나도 내가", "뭐 하는지 몰라", "그냥 누르면 나오는 거지", "너도 그렇잖아? 우리 닮았다"],
      ]);
      k.at(500, () => { snd("appear", { vol: .5 }); btn.animate([{ scale: "1" }, { scale: "1.15" }, { scale: "1" }], { duration: 350 }); });
      let t = 1000;
      lines.forEach((ln) => { const at = t; k.at(at, () => talk(ln)); t += Math.max(1500, 700 + ln.length * 110); });
      k.at(t + 200, k.end);
    }) },

  { id: "disco",     emoji: "🪩", name: "디스코 타임",    desc: "5초간 파티 모드",
    detail: "5초간의 디스코. 미러볼이 내려오고, 댄스 플로어가 깜빡이고, 어디선가 누가 춤을 췄다. 짧지만 인생에서 가장 신나는 5초였다고 훗날 회고하게 될 것이다. 춤을 안 췄다면 지금이라도 춰라.",
    run: () => showRun((k) => {
      document.body.classList.add("festival"); k.on(() => document.body.classList.remove("festival"));
      const m = k.snd("disco", { vol: .8 });
      const spots = k.div("fx-spots"), cols = ["#ff5fa2", "#f6c22b", "#00e5ff", "#b8f27a", "#b36bff"];
      for (let i = 0; i < 16; i++) { const d = document.createElement("i"), a = i / 16 * 360; d.style.cssText = `--a:${a}deg;--r:${rand(20, 46)}vmax;background:${cols[i % cols.length]};width:${rand(30, 70)}px;height:${rand(30, 70)}px`; spots.appendChild(d); }
      const floor = k.div("fx-floor");
      for (let i = 0; i < 24; i++) floor.insertAdjacentHTML("beforeend", `<i style="animation-delay:${(i % 6) * -.17}s;background:${cols[(i * 3) % cols.length]}"></i>`);
      k.div("fx-dancers", "<i>🕺</i><i>💃</i><i>🪩</i><i>💃</i><i>🕺</i>");
      const ball = k.div("fx-ball", "<span>🪩</span>");
      k.anim(ball, [{ translate: "-50% -46vh" }, { translate: "-50% 0" }], { duration: 700, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "forwards" });
      let c = 0; k.every(250, () => ledsAll(cols[c++ % cols.length])); k.on(() => { ledsOff(); ledsShow(false); });
      k.anim(btn, [{ scale: "1", rotate: "-5deg" }, { scale: "1.1", rotate: "5deg" }, { scale: "1", rotate: "-5deg" }], { duration: 500, iterations: 11 });
      emojiRain("🪩", 8);
      k.at(4800, () => { m.stop(500); k.anim(ball, [{ translate: "-50% 0" }, { translate: "-50% -46vh" }], { duration: 600, easing: "ease-in", fill: "forwards" }); });
      k.at(5500, k.end);
    }) },

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "concert", emoji: "🎤", name: "단독 콘서트",    desc: "관객이 열광한다",
    detail: "버튼의 단독 콘서트가 열렸다. 관객은 당신 한 명. 하지만 응원봉은 만 개 규모였다. 노래 제목은 '누르지 마시오(그래도 누르는 당신에게)'. 앵콜 요청은 버튼을 한 번 더 누르면 된다.",
    run: () => showRun((k) => {
      fxSpot(k, { dark: .8 });
      fxCones(k, { n: 2, color: "255,230,160" });
      const crowd = k.div("fx-crowd");
      for (let i = 0; i < 18; i++) crowd.insertAdjacentHTML("beforeend", `<i style="--d:${(i * .13 % 1).toFixed(2)}s;--h:${(i * 47) % 360};left:${i / 18 * 100 + 1}%"></i>`);
      btnFace(k, "happy");
      const sing = (on) => btn.classList.toggle("talking", on);
      // 박자: 쿵-짝
      for (let i = 0; i < 10; i++) { k.at(400 + i * 500, () => { tone(95, .14, { type: "sine", vol: .3, slide: .5 }); if (i % 2) snd("clap", { vol: .3 }); }); }
      k.at(700, () => { sing(true); fxLyric(k, "누르~ 지~ 마~ 시오~", 2300); melody([[523, .25], [587, .25], [659, .25], [784, .6], [0, .08], [659, .22], [587, .22], [523, .45]], { type: "triangle", vol: .11 }); });
      k.at(3200, () => { sing(false); snd("cheer", { vol: .5 }); });
      k.at(3300, () => { sing(true); fxLyric(k, "그래도 누를~ 거잖아~", 2000); melody([[784, .25], [659, .25], [587, .25], [523, .4], [659, .25], [784, .6]], { type: "triangle", vol: .11 }); });
      k.at(5500, () => { sing(false); stamp("앵콜!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .8 }); popUp("🙌", 14, 2000); [0, 250, 500, 750].forEach((d) => snd("clap", { at: d, vol: .5 })); });
      k.at(7000, k.end);
    }) },

  { id: "rainbow", emoji: "🌈", name: "무지개",         desc: "화면 가득 무지개",
    detail: "무지개가 떴다. 무지개 끝에는 보물이 있다고 한다. 확인해보니 끝에는 이 버튼이 있었다. 즉, 보물은 버튼이다. 지나가던 유니콘이 증인이다.",
    run: () => showRun((k) => {
      k.add(veil("linear-gradient(rgba(150,215,255,.5), rgba(255,244,200,.4))", 4800, 33));
      const bow = k.div("fx-rainbow");
      k.anim(bow, [{ clipPath: "inset(0 100% 50% 0)" }, { clipPath: "inset(0 0 50% 0)" }], { duration: 1500, delay: 150, easing: "ease-out", fill: "forwards" });
      [523, 587, 659, 784, 880, 1047, 1175].forEach((f, i) => tone(f, .55, { type: "sine", vol: .07, at: .15 + i * .2 }));     // 도레미솔라시도 한 칸씩
      snd("glint", { at: 300, vol: .7 }); snd("glint", { at: 1400, vol: .5, rate: 1.3 });
      k.div("fx-cloud l", "☁️"); k.div("fx-cloud r", "☁️");
      const rs = Math.min(innerWidth * 1.5, innerHeight * 1.7), cx = innerWidth / 2;
      for (let i = 0; i <= 11; i++) {                                                       // 무지개 위에 반짝이
        const a = Math.PI + i / 11 * Math.PI, R = rs * .35;
        const s = k.div("fx-spark", "✨", { left: cx + R * Math.cos(a) + "px", top: innerHeight + R * Math.sin(a) + "px" });
        s.style.animationDelay = 150 + i / 11 * 1500 + "ms";
      }
      k.add(flyBy("🦄", 3000, { y: 56, size: 72, delay: 1300 }));
      k.at(1900, () => { stamp("에픽!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .35 }); });
      k.at(3100, () => setHint("무지개 끝엔… 역시 버튼이 있었다"));
      k.at(4900, k.end);
    }) },

  { id: "shower",  emoji: "🌠", name: "유성우",         desc: "별이 비처럼 쏟아진다",
    detail: "유성우가 쏟아졌다. 소원을 열 개 넘게 빌 수 있는 기회였다. 다 빌었나? 하나라도 이뤄지면 이 버튼 덕분인 걸로 하자. 마지막의 큰 별은 소원 접수 마감을 알리는 종소리였다.",
    run: () => showRun((k) => {
      fxSky(k, { n: 50, bg: "linear-gradient(rgba(4,6,22,.8), rgba(14,26,62,.6))" });
      let n = 0;
      for (let i = 0; i < 13; i++) { const at = 500 + i * 230 + rand(-60, 60); fxMeteor(k, at); k.at(at + 250, () => setHint("🌠 소원 " + (++n) + "개 빌었다")); }
      fxMeteor(k, 3700, { big: true });
      k.at(3750, () => snd("glint", { vol: .8 }));
      k.at(4650, () => { fxRing(k, ...btnCenter(), "#bfe3ff", 900); shake(); cine.impact(.5); stamp("에픽!", "var(--epic)"); snd("stamp"); setHint("소원 " + (n + 1) + "개… 너무 욕심 아니야?"); });
      k.at(6000, k.end);
    }) },

  { id: "propose", emoji: "💍", name: "청혼",           desc: "버튼이 무릎을 꿇었다",
    detail: "버튼이 청혼했다. 조명이 꺼지고, 반지 상자가 열리고, 버튼은 한쪽 무릎을 꿇었다(무릎은 없다). 거절 버튼은 도망치도록 설계되어 있다. 이 청혼의 성공률은 100%다.",
    run: () => showRun((k) => {
      fxSpot(k, { dark: .82 });
      const r = btn.getBoundingClientRect();
      btnFace(k, "love");
      k.anim(btn, [{ rotate: "0deg", translate: "0 -8px" }, { rotate: "-16deg", translate: "-14px 6px" }], { duration: 700, delay: 300, easing: "ease-out", fill: "forwards" });   // 한쪽 무릎
      const box = k.div("fx-ringbox", "💍<i>✨</i><i>✨</i><i>✨</i>", { left: r.right - 30 + "px", top: r.top - 6 + "px" });
      k.anim(box, [{ scale: "0", rotate: "-30deg" }, { scale: "1.2", rotate: "8deg", offset: .7 }, { scale: "1", rotate: "0deg" }], { duration: 600, delay: 1100, easing: "ease-out", fill: "both" });
      k.at(1100, () => snd("glint", { vol: .8 }));
      k.at(300, () => melody([[587, .3], [740, .3], [880, .3], [1175, .7], [0, .1], [988, .3], [880, .3], [740, .8]], { type: "sine", vol: .08 }));
      k.at(2000, () => {
        const q = popBox(`<h4>💍 버튼의 청혼</h4><div>"나랑 평생 눌러줄래?"</div><div class="opts"><button class="yes">응 💖</button><button class="no">싫어</button></div>`, "low");
        k.on(q.close);
        let over = false, noCount = 0, idle;
        const finish = (yes) => {
          if (over) return; over = true; clearTimeout(idle);
          if (yes) {
            q.box.innerHTML = `<h4>💖 사귀는 중</h4><div>…평생 눌러줘</div>`;
            stamp("에픽!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .7 });
            emojiRain("💖", 26, 3500); emojiRain("💐", 10, 3500); fireworks(3, ["#ff5fa2", "#ffd1e8", "#ffffff"]);
            k.anim(btn, [{ rotate: "-16deg", translate: "-14px 6px" }, { rotate: "0deg", translate: "0 -50px", offset: .5 }, { rotate: "0deg", translate: "0 -8px" }], { duration: 700, easing: "ease-out", fill: "forwards" });
          } else { btn.classList.add("sad"); q.box.innerHTML = `<h4>😢</h4><div>…기다릴게</div>`; snd("deflate", { vol: .6 }); }
          k.at(2800, k.end);
        };
        q.box.querySelector(".yes").onclick = () => finish(true);
        const no = q.box.querySelector(".no");
        no.onclick = () => {                                              // 거절은 도망가다가 결국 승낙으로 바뀜
          noCount++; snd("dodge", { vol: .6 });
          if (noCount >= 3) { no.textContent = "응 💖"; no.onclick = () => finish(true); speak("거절은 없어 ㅎㅎ", 1600); return; }
          no.style.translate = `${rand(-80, 80)}px ${rand(-22, 22)}px`; speak(["잠깐, 다시 생각해봐", "선택지는 하나야"][noCount - 1], 1400);
        };
        idle = k.at(7000, () => finish(false));
      });
    }, 40000) },

  { id: "birthday", emoji: "🎂", name: "버튼 생일",     desc: "생일 축하합니다~",
    detail: "오늘은 버튼의 생일이다. 불이 꺼지고, 케이크가 올라오고, 노래가 불렸다. 매번 이 이벤트가 나올 때마다 생일이다. 1년에 수백 번 생일을 맞는 버튼, 나이를 세는 건 포기했다. 촛불은 당신이 껐다(내가 껐다).",
    run: () => showRun((k) => {
      const dark = fxDim(k, .82, { color: "14,6,2" });
      const glow = k.div("fx-glow");
      const cake = k.div("fx-cake", "🎂");
      k.anim(cake, [{ translate: "-50% 60vh", scale: ".6" }, { translate: "-50% 0", scale: "1" }], { duration: 800, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "forwards" });
      snd("appear", { vol: .6 });
      const s = .8, N = (a) => a.map(([f, d]) => [f, d * s]);
      k.at(900, () => {
        melody(N([[392, .2], [392, .12], [440, .4], [392, .4], [523, .4], [494, .8], [0, .15], [392, .2], [392, .12], [440, .4], [392, .4], [587, .4], [523, .9]]), { type: "triangle", vol: .12 });
        fxLyric(k, "생일 축하합니다~", 1900, "56vh");
        k.at(2000, () => fxLyric(k, "생일 축하합니다~", 2000, "56vh"));
      });
      k.at(5100, () => { noiseF(.7, { type: "bandpass", freq: 900, to: 400, vol: .28 }); glow.style.opacity = 0; cake.classList.add("out"); k.div("fx-smoke", "💨"); });   // 후~
      k.at(5900, () => {
        dark.off(); snd("popper", { vol: .8 }); snd("cheer", { vol: .6 });
        fireworks(2, ["#ff5fa2", "#f6c22b", "#ffffff"]); popUp("🎈", 8, 2000); setHint("소원 빌었어?");
      });
      k.at(7200, k.end);
    }) },

  { id: "dance",   emoji: "🕺", name: "버튼 댄스",      desc: "버튼이 춤을 춘다",
    detail: "버튼이 춤을 췄다. 흔들고, 점프하고, 돌고, 문워크까지 했다. 리듬감이 놀라웠다. 오디션 프로그램에 나가면 1차는 무조건 통과다. 2차는 손발이 없어서 탈락이다. 바닥 조명은 신경 안 써도 알아서 깜빡인다.",
    run: () => showRun((k) => {
      const B = 500, base = "0 -8px", cols = ["#ff5fa2", "#f6c22b", "#00e5ff", "#b8f27a", "#b36bff"];
      k.snd("disco", { vol: .75 }); k.at(5000, () => k.snd("disco", { vol: .75 }));   // 음원이 5초라 한 번 더 이어 붙임
      btnFace(k, "happy"); btn.classList.add("talking");
      fxDim(k, .4, { color: "30,0,60" });
      const floor = k.div("fx-floor");
      for (let i = 0; i < 24; i++) floor.insertAdjacentHTML("beforeend", `<i style="animation-delay:${(i % 6) * -.17}s;background:${cols[(i * 3) % cols.length]}"></i>`);
      k.div("fx-dancers", "<i>💃</i><i>🕺</i><i>💃</i><i>🕺</i><i>💃</i>");
      let c = 0; k.every(B / 2, () => ledsAll(cols[c++ % cols.length])); k.on(() => { ledsOff(); ledsShow(false); });
      const go = (at, kf, o) => k.at(at, () => k.anim(btn, kf, { easing: "ease-in-out", ...o }));
      go(0, [{ rotate: "0deg", translate: base }, { rotate: "-14deg", translate: "-26px -8px", offset: .25 }, { rotate: "0deg", translate: base, offset: .5 }, { rotate: "14deg", translate: "26px -8px", offset: .75 }, { rotate: "0deg", translate: base }], { duration: 2 * B, iterations: 2 });     // 흔들흔들
      go(4 * B, [{ translate: base, scale: "1.12 .88" }, { translate: "0 -80px", scale: ".92 1.1", offset: .5 }, { translate: base, scale: "1.12 .88" }], { duration: B, iterations: 4 });                       // 점프 ×4
      go(8 * B, [{ rotate: "0deg", translate: base, scale: "1" }, { rotate: "360deg", translate: "0 -60px", scale: "1.2", offset: .5 }, { rotate: "720deg", translate: base, scale: "1" }], { duration: 2 * B });   // 회전
      go(10 * B, [{ translate: base, rotate: "-8deg" }, { translate: "-110px -8px", rotate: "-8deg", offset: .5 }, { translate: base, rotate: "0deg" }], { duration: 2 * B });                                    // 문워크
      k.at(12 * B, () => { btn.classList.remove("talking"); k.anim(btn, [{ scale: "1" }, { scale: "1.3", rotate: "-6deg" }, { scale: "1.2", rotate: "-6deg" }], { duration: 500, fill: "forwards" }); stamp("짠!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .6 }); });
      k.at(12 * B + 1100, k.end);
    }) },

  { id: "money",   emoji: "💸", name: "돈벼락",         desc: "하늘에서 돈이 쏟아진다",
    detail: "돈벼락을 맞았다. 잔액은 순식간에 수십억이 됐다. 전부 이모지다. 은행에 가져가도 받아주지 않는다. 하지만 '돈벼락 맞아본 사람'이라는 경력은 진짜다.",
    run: () => showRun((k) => {
      btnFace(k, "rich");
      const hud = k.div("fx-cash", "₩ 0"), goal = Math.floor(rand(3, 9.9) * 1e9), t0 = performance.now();
      k.every(50, () => { const p = Math.min(1, (performance.now() - t0) / 3600); hud.textContent = "₩ " + Math.floor(goal * p * p).toLocaleString(); });
      emojiRain("💸", 30, 5000); emojiRain("💵", 16, 5000); k.at(600, () => emojiRain("🪙", 24, 4600));
      const pile = k.div("fx-pile");
      k.anim(pile, [{ scale: "1 0" }, { scale: "1 1" }], { duration: 3600, easing: "ease-out", fill: "forwards" });
      for (let i = 0; i < 18; i++) snd("coin", { at: 200 + i * 180, vol: .35, rate: rand(.9, 1.4) });
      k.anim(btn, [{ rotate: "-6deg" }, { rotate: "6deg" }, { rotate: "-6deg" }], { duration: 260, iterations: 14 });
      k.at(3700, () => {
        hud.classList.add("done"); stamp("돈벼락!", "var(--epic)"); snd("stamp"); snd("cheer", { vol: .5 });
        tone(1568, .5, { type: "triangle", vol: .12 }); tone(2093, .8, { type: "triangle", vol: .1, at: .12 });   // 짤랑!
        k.anim(pile, [{ scale: "1 1" }, { scale: "1 1.12" }, { scale: "1 1" }], { duration: 300 });
      });
      k.at(5600, k.end);
    }) },

  { id: "dino",    emoji: "🦖", name: "공룡 등장",      desc: "쿵… 쿵… 쿵…",
    detail: "공룡이 나타났다. 6,600만 년 전 멸종한 줄 알았지만, 이 버튼 뒤에 숨어 있었다. 포효하고, 킁킁거리고, 에취 한 번에 버튼을 날려버린 뒤 민망해서 돌아갔다. 알레르기였다.",
    run: () => showRun((k) => {
      const W = innerWidth, [bx] = btnCenter(), tx = Math.max(W * .42, Math.min(bx + 70, W - 170));   // 공룡이 서는 자리
      const d = k.div("fx-dino", "🦖");
      k.anim(d, [{ translate: `${W + 30}px 0` }, { translate: `${tx}px 0` }], { duration: 2400, delay: 400, easing: "linear", fill: "both" });
      k.anim(d, [{ marginBottom: "0px" }, { marginBottom: "12px" }, { marginBottom: "0px" }], { duration: 400, delay: 400, iterations: 6 });
      cine.rumble(2.6, .5); document.body.classList.add("tremor"); k.on(() => document.body.classList.remove("tremor")); k.at(900, () => document.body.classList.remove("tremor"));
      for (let i = 0; i < 5; i++) k.at(700 + i * 480, () => { snd("thud", { vol: .8, rate: .85 }); shake(); btn.animate([{ translate: "0 -8px" }, { translate: "0 -26px" }, { translate: "0 -8px" }], { duration: 300 }); });
      k.at(2900, () => { stamp("RAWR!", "var(--epic)", true); snd("stamp"); tone(110, 1.1, { type: "sawtooth", vol: .16, slide: .55 }); tone(165, 1, { type: "sawtooth", vol: .08, slide: .5 }); noiseF(1.1, { type: "bandpass", freq: 700, to: 250, vol: .4 }); cine.impact(.6); shake();
        k.anim(d, [{ scale: "1" }, { scale: "1.35" }, { scale: "1.2" }, { scale: "1.35" }, { scale: "1" }], { duration: 1100 });
        btnFace(k, "scared"); k.anim(btn, [{ translate: "-5px -8px" }, { translate: "5px -8px" }], { duration: 70, iterations: 14, direction: "alternate" }); });
      k.at(4200, () => { fxSay(k, d, "킁킁…"); noiseF(.35, { type: "bandpass", freq: 300, to: 1500, vol: .25 }); noiseF(.35, { type: "bandpass", freq: 300, to: 1500, vol: .25, at: .5 }); });
      k.at(5000, () => { fxSay(k, d, "에…에…"); k.anim(d, [{ scale: "1" }, { scale: "1.15" }], { duration: 900, fill: "forwards" }); });
      k.at(5900, () => {                                                                                   // 에에에취!
        snd("sneeze", { vol: .9 }); noiseF(.6, { type: "lowpass", freq: 3000, to: 300, vol: .4 }); shake(); cine.impact(.5);
        k.anim(d, [{ scale: "1.15" }, { scale: "1.45" }, { scale: "1" }], { duration: 400 });
        for (let i = 0; i < 5; i++) k.anim(k.div("fx-wind", "💨", { left: tx + "px", top: 34 + i * 8 + "vh" }), [{ translate: "0 0", opacity: 1 }, { translate: `${-tx - 120}px ${rand(-30, 30)}px`, opacity: 0 }], { duration: 750, delay: i * 40, easing: "ease-out", fill: "both" });
        const blow = k.anim(btn, [{ translate: "0 -8px", rotate: "0deg" }, { translate: "-70vw -60px", rotate: "-540deg", offset: .35 }, { translate: "-70vw -8px", rotate: "-540deg", offset: .45 }, { translate: "0 -8px", rotate: "0deg" }], { duration: 1500, easing: "ease-out" });
        k.at(1400, () => { snd("pfft", { vol: .6 }); btn.classList.remove("scared"); btn.classList.add("sad"); speak("…알레르기래", 1600); });
      });
      k.at(7600, () => { fxSay(k, d, "…미안"); k.anim(d, [{ translate: `${tx}px 0` }, { translate: `${W + 30}px 0` }], { duration: 1500, easing: "ease-in", fill: "forwards" }); for (let i = 0; i < 3; i++) k.at(i * 450, () => snd("thud", { vol: .5 - i * .1, rate: .9 })); });
      k.at(9300, k.end);
    }) },

  { id: "timewarp", emoji: "⏳", name: "시간 역행",     desc: "과거로 돌아간다",
    detail: "시간이 거꾸로 흘렀다. 시계가 미친 듯이 반대로 돌고, 세상은 옛날 비디오테이프처럼 지지직거렸다. 하지만 버튼 누른 횟수는 돌아가지 않았다. 과거는 바꿀 수 있어도 기록은 못 바꾼다.",
    run: () => showRun((k) => {
      screenFilterFor("sepia(.9) contrast(1.1)", 3200);
      k.div("fx-vhs"); k.div("fx-rew", "◀◀ REW");
      const clock = k.div("fx-clock", `<i class="h"></i><i class="m"></i>`);
      k.anim(clock, [{ scale: ".3", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 400, easing: "ease-out", fill: "forwards" });
      k.anim(clock.querySelector(".m"), [{ rotate: "0deg" }, { rotate: "-1800deg" }], { duration: 2800, easing: "cubic-bezier(.3,0,.6,1)", fill: "forwards" });
      k.anim(clock.querySelector(".h"), [{ rotate: "0deg" }, { rotate: "-150deg" }], { duration: 2800, easing: "cubic-bezier(.3,0,.6,1)", fill: "forwards" });
      noiseF(2.8, { type: "bandpass", freq: 3200, to: 500, vol: .22 }); tone(800, 1.4, { type: "sine", vol: .06, slide: .25 }); tone(500, 2.4, { type: "sawtooth", vol: .025, slide: .2 });
      for (let i = 0; i < 22; i++) tone(1400, .025, { vol: .05, at: i * .12 - i * i * .0018 });                 // 똑딱 소리가 점점 빨라짐
      let n = save.count; const digits = $("#digits");
      k.every(80, () => { n = Math.max(0, n - Math.ceil(rand(1, 40))); digits.textContent = String(n).padStart(5, "0"); });
      k.on(() => renderCounter());
      k.at(2800, () => { stamp("▶ PLAY", "var(--epic)", true); snd("stamp"); noise(.2, { vol: .25, hp: 600 }); });
      k.at(3300, () => setHint("…기분만 과거로 갔다"));
      k.at(3600, k.end);
    }) },

  { id: "fanfare", emoji: "🎺", name: "팡파레",         desc: "빰빠바밤!",
    detail: "팡파레가 울렸다. 레드카펫이 깔리고, 나팔수가 등장하고, 버튼은 왕관을 썼다. 왕의 행차나 올림픽 개막식에서만 울리는 그 소리다. 오늘은 당신의 버튼 누름이 그만한 일이었다.",
    run: () => showRun((k) => {
      btnFace(k, "happy");
      k.div("fx-carpet");
      const hornL = k.div("fx-horn l", "🎺"), hornR = k.div("fx-horn r", "🎺");
      [hornL, hornR].forEach((h) => k.anim(h, [{ translate: "0 120px" }, { translate: "0 0" }], { duration: 400, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "both" }));
      const toot = (at) => k.at(at, () => { [hornL, hornR].forEach((h) => h.animate([{ scale: "1" }, { scale: "1.25" }, { scale: "1" }], { duration: 220 })); popUp("🎵", 4, 1400); });
      [500, 700, 900, 1100].forEach(toot);
      k.at(500, () => { melody([[523, .12], [523, .12], [523, .12], [659, .45], [0, .05], [587, .12], [659, .12], [784, .7]], { type: "sawtooth", vol: .06 }); melody([[262, .12], [262, .12], [262, .12], [330, .45], [0, .05], [294, .12], [330, .12], [392, .7]], { type: "square", vol: .04 }); });
      k.at(1900, () => { chord([523, 659, 784, 1047], 1.5, { type: "sawtooth", vol: .035, hold: true }); chord([262, 392], 1.5, { type: "square", vol: .04, hold: true });
        stamp("브라보!", "var(--epic)", true); snd("stamp"); snd("cheer", { vol: .7 });
        for (const [ang, ox] of [[60, 0], [120, 1]]) if (window.confetti) confetti({ particleCount: PHONE ? 50 : 100, angle: ang, spread: 70, startVelocity: 55, origin: { x: ox, y: 1 }, colors: ["#7a2fd0", "#f6c22b", "#ffffff", "#e03a1e"], scalar: 1.1 }); else burst(ox * innerWidth, innerHeight, ["#7a2fd0", "#f6c22b", "#ffffff"], 90, [4, 12]);
        toot(0); });
      k.at(2500, () => { const [x, y] = btnCenter(), r = btn.getBoundingClientRect(); const c = k.div("fx-crown", "👑", { left: x + "px", top: r.top + "px" });   // 왕관이 머리에 쏙
        k.anim(c, [{ translate: "-50% -70vh", rotate: "-30deg" }, { translate: "-50% -58%", rotate: "8deg", offset: .75 }, { translate: "-50% -65%", rotate: "0deg" }], { duration: 700, easing: "cubic-bezier(.3,1.3,.5,1)", fill: "forwards" }); snd("glint", { at: 600, vol: .6 }); });
      k.at(3000, () => { fireworks(3, ["#7a2fd0", "#f6c22b", "#ffffff"]); });
      k.at(5600, k.end);
    }) },

  { id: "space",   emoji: "🌌", name: "우주 유영",      desc: "무중력 상태",
    detail: "패널이 우주로 떠올랐다. 별이 흘러가고, 행성이 지나가고, 우주비행사가 손을 흔들었다. 무중력 상태에서 버튼을 누르면 당신이 뒤로 밀려난다. 다행히 여기는 지구다. 아마도.",
    run: () => showRun((k) => {
      const sky = fxSky(k, { n: 60, z: 0, drift: true, bg: "radial-gradient(#1b1440, #05030f)" });
      sky.insertAdjacentHTML("beforeend", `<span class="fx-planet a">🪐</span><span class="fx-planet b">🌕</span>`);
      stamp("에픽!", "var(--epic)"); snd("stamp");
      tone(110, 4.2, { type: "sine", vol: .06, hold: true }); tone(165, 4.2, { type: "sine", vol: .04, hold: true }); noiseF(1.2, { type: "lowpass", freq: 400, to: 1800, vol: .12 });
      k.anim(panel, [{ translate: "0 0", rotate: "0deg" }, { translate: "10px -34px", rotate: "-6deg", offset: .3 }, { translate: "-12px 14px", rotate: "5deg", offset: .65 }, { translate: "6px -20px", rotate: "-3deg", offset: .85 }, { translate: "0 0", rotate: "0deg" }], { duration: 4600, easing: "ease-in-out" });
      document.querySelectorAll("#topbar > *").forEach((el, i) => k.anim(el, [{ translate: "0 0", rotate: "0deg" }, { translate: `${rand(-20, 20)}px ${rand(14, 40)}px`, rotate: `${rand(-8, 8)}deg`, offset: .5 }, { translate: "0 0", rotate: "0deg" }], { duration: 4200 + i * 300, easing: "ease-in-out" }));
      const man = k.add(flyBy("🧑‍🚀", 4400, { y: 62, size: 64, delay: 400 })); k.anim(man, [{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 4400 });
      k.at(1300, () => tone(1400, .15, { type: "sine", vol: .05 })); k.at(3000, () => tone(1400, .15, { type: "sine", vol: .05 }));
      k.at(1800, () => setHint("…버튼이 둥둥 떠다닌다"));
      k.at(4800, k.end);
    }) },
]);

// 말풍선 + 글자 수만큼 "뽀로롱" 웅얼거림 (버튼이 입을 뻐끔거림). 말풍선이 떠 있는 시간(ms)을 돌려줌
function talk(text) {
  const ms = Math.max(1300, 700 + text.length * 100);
  speak(text, ms);
  btn.classList.add("talking"); later(() => btn.classList.remove("talking"), Math.min(ms - 300, text.length * 75 + 300));
  const n = Math.min(14, Math.ceil(text.length / 1.5));
  for (let i = 0; i < n; i++) snd("babble", { at: i * 75, vol: .45, rate: rand(.85, 1.3) });
  return ms;
}
// 화면 속 물체(이모지) 머리 위에 뜨는 말풍선 (공룡 대사 등)
function fxSay(k, target, text, ms = 1300) {
  const r = target.getBoundingClientRect();
  const b = k.div("fx-say", text, { left: r.left + r.width / 2 + "px", top: Math.max(70, r.top - 6) + "px" });
  k.at(ms, () => b.remove());
}
