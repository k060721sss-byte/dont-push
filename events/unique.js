/* 유니크 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("unique", [
  { id: "clones",  emoji: "👯", name: "버튼 대량 복제",  desc: "어느 게 진짜일까",
    detail: "버튼이 복제됐다. 현대 과학이 아직 못 한 걸 이 버튼은 해냈다. 진짜를 찾았다면 당신은 탐정의 재능이 있다.",
    run: () => { stamp("유니크", "var(--unique)"); snd("stamp"); cloneButtons(8); } },

  { id: "gravity", emoji: "🪂", name: "중력 고장",       desc: "패널이 떨어진다",
    detail: "패널이 떨어졌다. 뉴턴은 사과를 보고 중력을 발견했다. 당신은 패널을 보고 아무것도 발견하지 못했다. 그래도 괜찮다.",
    run: () => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      snd("whistle_fall", { vol: .7 }); snd("thud", { at: 650 });   // 휘이익— 쿵 (화면 밖 바닥에 떨어짐)
      panel.classList.add("drop");
      later(() => { panel.classList.remove("drop"); snd("grow", { rate: .9 }); }, 1600);
    } },

  { id: "confess", emoji: "💌", name: "버튼의 고백",     desc: "버튼이 속마음을 털어놓는다",
    detail: "버튼이 속마음을 털어놓았다. 이 고백을 들은 건 지구상에 당신뿐이다. 무거운 비밀을 짊어지게 된 걸 축하한다.",
    run: () => typeText(pick([
      "사실 나는 아무 기능도 없어.\n그냥 네가 눌러주는 게 좋았어.",
      "지금까지 누른 횟수: " + save.count + "\n…기억하고 있었어.",
      "이 버튼은 원래 회사 엘리베이터 버튼이었어.\n아무한테도 말하지 마.",
      "10년 뒤의 너에게서 편지가 왔어.\n…아직도 누르고 있대. 후회는 없대.",
      "미래의 네가 그러는데\n다음 이벤트는… 말하면 안 된대.",
    ])) },

  // 레어처럼 룰렛이 돌다가 결과 대신 바로 점프스케어. disguise = 룰렛을 흉내 낼 등급
  { id: "peek",    emoji: "👁️", name: "문틈 사이",       desc: "레어인 줄 알았지?",
    detail: "레어인 줄 알았다. 평범한 레어인 줄 알았다. 하지만 그것은 처음부터 문틈에서 당신을 보고 있었다. 심장이 아직 붙어 있다면 축하한다. 당신은 유니크를 견뎌낸 몇 안 되는 생존자다.",
    disguise: { grade: "rare", wait: 1100 },  // wait: 룰렛 도는 시간(밀리초), 다른 유니크와 같게
    run: ({ isNew }) =>
      jumpscare(SCARE_IMG.src, 1800)
        .then(() => {
          stamp("유니크", "var(--unique)"); snd("stamp");
          const ev = EVENTS.find((e) => e.id === "peek");
          showResult(ev, isNew, false);
          sfx.grade("unique");
        }) },

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "glass",   emoji: "💥", name: "화면 깨짐",       desc: "쩍! 액정이 깨졌다 (가짜)",
    detail: "화면이 깨졌다. 심장이 철렁했을 것이다. 수리비를 계산하던 그 2초, 당신은 인생에서 가장 진지했다. 걱정 마라, 가짜다.",
    run: () => {
      stamp("유니크", "var(--unique)"); snd("stamp"); noise(.5, { vol: .5, hp: 2500 }); snd("thud"); shake();
      const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "crack-glass"); svg.setAttribute("width", innerWidth); svg.setAttribute("height", innerHeight);
      for (let i = 0; i < 11; i++) {
        let x = cx, y = cy, d = `M${x} ${y}`; const a = (i / 11) * Math.PI * 2 + rand(-.2, .2);
        for (let s = 0; s < 6; s++) { const len = rand(40, 120), b = a + rand(-.35, .35); x += Math.cos(b) * len; y += Math.sin(b) * len; d += ` L${x} ${y}`; }
        const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); svg.appendChild(p);
      }
      document.body.appendChild(svg);
      later(() => { setHint("…가짜야. 진정해"); svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).finished.then(() => svg.remove(), () => svg.remove()); }, 2200);
    } },

  { id: "boss",    emoji: "⚔️", name: "보스전",          desc: "5초 안에 연타로 쓰러뜨려라",
    detail: "보스가 나타났다. 보스의 정체는 버튼이었다. 자기 자신과 싸운 버튼, 그리고 그걸 도운 당신. 이 싸움은 승패와 상관없이 전설로 남는다.",
    run: () => new Promise((done) => {
      stamp("보스전!", "var(--unique)", true); snd("stamp");
      const HP = 25; let hp = HP, left = 5;
      const { box, close } = popBox(`<h4>⚔️ 보스: 진짜 버튼</h4><div class="hpbar"><i></i></div><div class="t">버튼을 연타하라! 남은 시간 5초</div>`, "top");
      const bar = box.querySelector("i"), info = box.querySelector(".t");
      const hit = () => {
        if (hp <= 0) return;
        hp--; bar.style.width = (hp / HP * 100) + "%"; sfx.press();
        btn.animate([{ scale: "1" }, { scale: ".9" }, { scale: "1" }], { duration: 120 });
        if (hp <= 0) end(true);
      };
      const tick = setInterval(() => { left--; info.textContent = `버튼을 연타하라! 남은 시간 ${left}초`; if (left <= 0) end(false); }, 1000);
      let over = false;
      function end(win) {
        if (over) return; over = true;
        clearInterval(tick); btn.removeEventListener("click", hit);
        info.textContent = win ? "보스 처치! 🏆" : "보스가 도망갔다… 💨";
        if (win) { fireworks(3, ["#e0661b", "#f6c22b", "#ffffff"]); snd("cheer", { vol: .6 }); } else snd("pfft");
        later(() => { close(); done(); }, 1400);
      }
      btn.addEventListener("click", hit);
    }) },

  { id: "quiz",    emoji: "❓", name: "버튼 퀴즈",       desc: "정답을 맞혀라",
    detail: "버튼이 퀴즈를 냈다. 정답을 맞혔든 틀렸든, 버튼과 지적인 대화를 나눈 최초의 인류가 당신이다. 노벨상 위원회의 연락을 기다려라.",
    run: () => new Promise((done) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      const q = pick([
        { q: "이 버튼의 이름은?", a: ["누르지 마시오", "눌러 주시오"], ok: 0 },
        { q: "버튼이 가장 싫어하는 것은?", a: ["눌리는 것", "안 눌리는 것"], ok: 1 },
        { q: "신화 등급 확률은?", a: ["1%", "0.01%"], ok: 1 },
        { q: "버튼 색깔은?", a: ["파란색", "빨간색"], ok: 1 },
      ]);
      const { box, close } = popBox(`<h4>❓ ${q.q}</h4><div class="opts">${q.a.map((t, i) => `<button data-i="${i}">${t}</button>`).join("")}</div>`);
      let over = false;
      const finish = (txt, good) => {
        if (over) return; over = true; clearTimeout(timer);
        box.innerHTML = `<h4>${txt}</h4>`; good ? snd("cheer", { vol: .5 }) : snd("pfft");
        later(() => { close(); done(); }, 1200);
      };
      box.querySelectorAll("button").forEach((b) => b.onclick = () => finish(+b.dataset.i === q.ok ? "정답! 🎉" : "땡! 😜", +b.dataset.i === q.ok));
      const timer = later(() => finish("시간 초과 ⏰", false), 6000);
    }) },

  { id: "blackhole", emoji: "🕳️", name: "블랙홀",        desc: "모든 게 빨려 들어간다",
    detail: "블랙홀이 생겼다. 패널이 빨려 들어갔다가 뱉어졌다. 블랙홀도 이 버튼은 소화하지 못했다. 그만큼 이 버튼은 특별하다.",
    run: () => { stamp("유니크", "var(--unique)"); snd("stamp"); veil("radial-gradient(circle, #000 0 20%, rgba(0,0,0,.6) 45%, transparent 75%)", 2600, 0);
      noiseF(1.6, { type: "lowpass", freq: 2000, to: 80, vol: .35 }); tone(400, 1.5, { type: "sawtooth", vol: .06, slide: .1 });
      panel.animate([{ scale: "1", rotate: "0deg" }, { scale: "0", rotate: "540deg", offset: .55 }, { scale: "0", rotate: "540deg", offset: .7 }, { scale: "1.1", rotate: "0deg", offset: .88 }, { scale: "1", rotate: "0deg" }], { duration: 2400, easing: "ease-in" });
      snd("popper", { at: 1750 }); } },

  { id: "invasion", emoji: "👽", name: "외계인 침공",    desc: "그들이 왔다",
    detail: "외계인들이 왔다. 지구 정복이 목적이었지만 버튼을 보고 마음을 바꿨다. '이 행성엔 이미 중독된 존재가 있다.' 그들은 조용히 떠났다.",
    run: () => { stamp("유니크", "var(--unique)"); snd("stamp");
      for (let i = 0; i < 5; i++) flyBy("🛸", rand(1600, 2600), { y: rand(5, 40), size: rand(40, 70), dir: i % 2 ? -1 : 1, delay: i * 250 });
      later(() => popUp("👽", 10, 1800), 900); for (let i = 0; i < 5; i++) tone(600 + i * 120, .3, { type: "sine", vol: .05, at: i * .25, slide: 1.5 }); } },

  { id: "timestop", emoji: "⏸️", name: "시간 정지",      desc: "떨어지던 것들이 공중에서 멈췄다",
    detail: "시간이 멈췄다. 떨어지던 이모지들이 공중에 그대로 떠 있었다. 이 2.5초 동안 전 세계 사람들은 움직이지 않았다. 당신만 빼고. 그런데 그 시간에 한 일이 버튼 보기였다.",
    run: () => new Promise((done) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      emojiRain(pick(["🍎", "⚽", "🎈", "🍩"]), 30);
      later(() => {
        snd("scratch"); buzz([80]);
        const frozen = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.classList && a.effect.target.classList.contains("rain"));
        document.querySelectorAll(".rain").forEach((el) => el.style.animationPlayState = "paused");
        frozen.forEach((a) => a.pause());
        screenFilterFor("grayscale(1)", 2500);
        const icon = document.createElement("div"); icon.className = "pause-icon"; icon.textContent = "⏸"; document.body.appendChild(icon);
        setHint("ㅡ 시간이 멈췄다 ㅡ");
        later(() => {
          icon.remove();
          document.querySelectorAll(".rain").forEach((el) => el.style.animationPlayState = "");
          frozen.forEach((a) => a.play());
          tone(300, .4, { type: "triangle", vol: .08, slide: 3 }); setHint("…다시 흐른다");
          later(done, 600);
        }, 2500);
      }, 1100);
    }) },

  { id: "dice",    emoji: "🎲", name: "주사위 대결",     desc: "버튼과 한판 승부",
    detail: "버튼과 주사위 대결을 했다. 결과와 상관없이 버튼은 기뻐했다. 그동안 버튼과 놀아준 사람이 없었기 때문이다.",
    run: () => new Promise((done) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      const F = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
      const { box, close } = popBox(`<h4>🎲 주사위 대결</h4><div class="dice"><div><span class="me">⚀</span><small>나</small></div><div><span class="bt">⚀</span><small>버튼</small></div></div><div class="res">…</div>`);
      const me = box.querySelector(".me"), bt = box.querySelector(".bt"), res = box.querySelector(".res");
      let n = 0, a = 0, b = 0;
      const t = setInterval(() => {
        a = Math.floor(rand(0, 6)); b = Math.floor(rand(0, 6)); me.textContent = F[a]; bt.textContent = F[b]; sfx.tick(n / 16);
        if (++n > 16) {
          clearInterval(t);
          res.textContent = a > b ? "내가 이겼다! 🏆" : a < b ? "버튼이 이겼다… 😤" : "무승부 🤝";
          a > b ? snd("cheer", { vol: .5 }) : snd(a < b ? "pfft" : "appear");
          later(() => { close(); done(); }, 1500);
        }
      }, 90);
    }) },
]);

// 점프스케어 사진은 미리 불러둠 (튀어나올 때 바로 보이도록)
const SCARE_IMG = new Image();
SCARE_IMG.src = "assets/scare.png";
