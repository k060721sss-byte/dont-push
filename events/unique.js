/* 유니크 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고)
   유니크 = 에픽(3~8초 쇼)보다 한 단계 위. 6~12초짜리 미니 연출이거나, 직접 조작하는 미니 게임이고, 반드시 '반전'이 있다.
   (peek는 룰렛을 속이는 점프스케어. 나머지는 showRun((k) => …) 틀 — js/tools.js 참고) */
addEvents("unique", [
  { id: "clones",  emoji: "👯", name: "버튼 대량 복제",  desc: "어느 게 진짜일까",
    detail: "버튼이 복제됐다. 그것도 눈앞에서 뒤섞였다. 어느 게 진짜인지 맞히는 건 세계 최고의 야바위 게임이다. 진짜를 찾았다면 당신은 탐정의 재능이 있고, 못 찾았다면 버튼이 오늘도 한 수 위였다.",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      btn.classList.remove("glow");
      const W = innerWidth, H = innerHeight, size = btn.getBoundingClientRect().width, S = .34, vis = size * S, N = W < 600 ? 6 : 8;
      const [cx, cy] = btnCenter();
      // 겹치지 않는 자리 N+1곳
      const spots = [];
      for (let tries = 0; spots.length < N + 1 && tries < 4000; tries++) {
        const p = { x: rand(vis / 2 + 12, W - vis / 2 - 12), y: rand(110 + vis / 2, H - vis / 2 - 24) };
        if (spots.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > vis * 1.15)) spots.push(p);
      }
      while (spots.length < N + 1) spots.push({ x: rand(60, W - 60), y: rand(130, H - 60) });
      // 가짜: 진짜 버튼을 그대로 복사한 모양 (진짜와 똑같이 작아짐)
      const items = [{ el: btn, real: true, pos: { x: cx, y: cy }, tr: (p) => `${p.x - cx}px ${p.y - cy - 8}px` }];
      for (let i = 0; i < N; i++) {
        const c = btn.cloneNode(true); c.removeAttribute("class"); c.removeAttribute("style");
        Object.assign(c.style, { position: "fixed", left: "0", top: "0", margin: "0", zIndex: 35, scale: S, translate: `${cx - size / 2}px ${cy - size / 2}px` });
        k.add(c);
        items.push({ el: c, real: false, pos: { x: cx, y: cy }, tr: (p) => `${p.x - size / 2}px ${p.y - size / 2}px` });
      }
      const move = (it, p, ms, arc = 0, ease = "ease-in-out", delay = 0) => {
        const from = it.pos; it.pos = p;
        const kf = [{ translate: it.tr(from) }];
        if (arc) kf.push({ translate: it.tr({ x: (from.x + p.x) / 2, y: (from.y + p.y) / 2 + arc }), offset: .5 });
        kf.push({ translate: it.tr(p) });
        return k.anim(it.el, kf, { duration: ms, delay, easing: ease, fill: "both" });
      };
      k.anim(btn, [{ scale: "1" }, { scale: String(S) }], { duration: 350, easing: "ease-out", fill: "forwards" });
      // 1막: 펑! 사방으로 흩어짐
      const order = items.map((_, i) => i).sort(() => Math.random() - .5);
      items.forEach((it, i) => { move(it, spots[order[i]], 700, 0, "cubic-bezier(.2,1.5,.4,1)", i * 35); snd("appear", { at: i * 70, vol: .5, rate: rand(.9, 1.25) }); });
      shake(); setHint("어느 게 진짜일까?");
      // 2막: 섞기 (점점 빨라짐)
      let t = 1300;
      for (let r = 0; r < 9; r++) {
        const gap = 560 - r * 38, at = t, ms = Math.max(220, gap - 80);
        k.at(at, () => {
          const idx = items.map((_, i) => i).sort(() => Math.random() - .5), pairs = Math.min(Math.floor(items.length / 2), 2 + Math.floor(r / 3));
          for (let q = 0; q < pairs; q++) { const a = items[idx[q * 2]], b = items[idx[q * 2 + 1]], pa = a.pos, pb = b.pos; move(a, pb, ms, rand(-50, 50)); move(b, pa, ms, rand(-50, 50)); }
          snd("dodge", { vol: .3, rate: 1 + r * .06 }); sfx.tick(r / 9);
        });
        t += gap;
      }
      // 3막: 진짜를 눌러라
      let over = false, left = 5;
      const real = items[0], fakes = items.slice(1);
      const restore = () => {                     // 진짜가 제자리로 돌아오고 가짜는 사라짐
        const p = real.pos;
        k.anim(btn, [{ translate: real.tr(p), scale: String(S) }, { translate: "0 -8px", scale: "1" }], { duration: 500, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "forwards" });
        fakes.forEach((f) => { if (f.el.isConnected) { const r = f.el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, ["#e03a1e", "#ffffff", "#1a1a1a"], 8, [2, 6], 4, [20, 40]); f.el.remove(); } });
        k.at(900, k.end);
      };
      const onReal = () => {
        if (over) return; over = true;
        fireworks(2, ["#e0661b", "#f6c22b", "#ffffff"]); snd("cheer", { vol: .6 }); snd("popper", { vol: .6 }); setHint("찾았다! 🎉"); buzz([30, 30, 80]);
        restore();
      };
      k.at(t + 200, () => {
        setHint(trf("진짜 버튼을 눌러라! ({n})", { n: left })); snd("glint", { vol: .5 });
        btn.addEventListener("click", onReal); k.on(() => btn.removeEventListener("click", onReal));
        fakes.forEach((f) => {
          f.el.onclick = () => {
            if (over || !f.el.isConnected) return;
            const r = f.el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
            fxFloat(k, "가짜!", x, y - 20, { color: "#ffd84a", size: 24 }); burst(x, y, ["#e03a1e", "#ffffff"], 10, [2, 6], 4, [20, 40]);
            snd("pfft", { vol: .6, rate: rand(.9, 1.3) }); shake(); f.el.remove();
          };
        });
        const tm = k.every(1000, () => {
          if (over) return;
          if (--left > 0) return setHint(trf("진짜 버튼을 눌러라! ({n})", { n: left }));
          over = true; clearInterval(tm);
          setHint("…여기였는데 😜"); btn.classList.add("glow"); btn.style.setProperty("--gc", "var(--unique)");
          k.on(() => btn.classList.remove("glow"));
          const [x, y] = [real.pos.x, real.pos.y]; fxRing(k, x, y, "#e0661b", 900); snd("pfft", { vol: .6 }); snd("glint", { vol: .7 });
          k.at(900, restore);
        });
      });
    }, 40000) },

  { id: "gravity", emoji: "🪂", name: "중력 고장",       desc: "패널이 떨어진다",
    detail: "중력이 고장 났다. 먼저 모든 게 둥둥 떠올랐다가, 중력이 열 배로 돌아오며 전부 바닥에 처박혔다. 상단바 숫자도 같이 떨어져 굴러다녔다. 뉴턴은 사과를 보고 중력을 발견했다. 당신은 패널을 보고 아무것도 발견하지 못했다. 그래도 괜찮다.",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      const W = innerWidth, H = innerHeight;
      const bar = k.div("fx-hazard", `<span>${tr("⚠ 중력 이상 감지 ⚠")}</span>`);
      k.anim(bar, [{ translate: "0 -120%" }, { translate: "0 0" }], { duration: 350, easing: "ease-out", fill: "forwards" });
      [0, 350, 700].forEach((ms) => snd("beep", { at: ms, vol: .5, rate: 1 + ms / 2000 }));
      const tops = [...document.querySelectorAll("#topbar > *")].map((el) => ({ el, r: el.getBoundingClientRect() }));
      const fl = tops.map(({ r }) => ({ x: rand(-16, 16), y: rand(-70, -35), rot: rand(-10, 10) }));
      const junk = [];
      // 1막: 둥둥 — 모든 게 떠오름
      k.at(800, () => {
        setHint("…몸이 가벼워진다"); tone(180, 1.6, { type: "sine", vol: .06, slide: 3.5 }); noiseF(1.6, { type: "bandpass", freq: 300, to: 1400, vol: .1 });
        k.anim(panel, [{ translate: "0 0", rotate: "0deg" }, { translate: "6px -46px", rotate: "-5deg" }], { duration: 1500, easing: "ease-out", fill: "forwards" });
        tops.forEach(({ el }, i) => k.anim(el, [{ translate: "0 0", rotate: "0deg" }, { translate: `${fl[i].x}px ${fl[i].y}px`, rotate: fl[i].rot + "deg" }], { duration: 1500, easing: "ease-out", fill: "forwards" }));
        for (let i = 0; i < 11; i++) {
          const up = rand(.28, .85) * H, el = k.div("fx-junk", pick(["🍎", "⚽", "✏️", "🪑", "🧦", "🍕", "📎", "🧸", "🔑", "🍌"]), { left: rand(4, 92) + "vw" });
          k.anim(el, [{ translate: "0 0", rotate: "0deg" }, { translate: `${rand(-40, 40)}px ${-up}px`, rotate: rand(-200, 200) + "deg" }], { duration: rand(1500, 2400), delay: i * 90, easing: "ease-out", fill: "forwards" });
          junk.push({ el, up });
        }
      });
      // 2막: 중력 ×10 — 전부 바닥으로
      k.at(3000, () => {
        setHint("⚠ 중력 ×10"); shake(); cine.impact(.8); snd("whistle_fall", { vol: .6 }); snd("quake", { at: 600, vol: .8 }); buzz([200]);
        panel.classList.add("drop");
        tops.forEach(({ el, r }, i) => {
          const dy = H - r.bottom - 10, f = fl[i];
          k.anim(el, [{ translate: `${f.x}px ${f.y}px`, rotate: f.rot + "deg" }, { translate: `${f.x}px ${dy}px`, rotate: f.rot * 3 + "deg", offset: .55, easing: "cubic-bezier(.5,0,1,.7)" },
            { translate: `${f.x}px ${dy - 40}px`, rotate: f.rot * 2 + "deg", offset: .75, easing: "ease-out" }, { translate: `${f.x}px ${dy}px`, rotate: f.rot * 3 + "deg" }], { duration: 900, delay: i * 120, fill: "forwards" });
          snd("thud", { at: 550 + i * 120, vol: .6 }); snd("thud", { at: 880 + i * 120, vol: .35, rate: 1.3 });
        });
        junk.forEach(({ el, up }, i) => {
          const rest = rand(54, 150), fx = rand(-30, 30);
          k.anim(el, [{ translate: `${fx * .3}px ${-up}px` }, { translate: `${fx}px ${-rest}px`, offset: .55, easing: "cubic-bezier(.5,0,1,.7)" }, { translate: `${fx}px ${-rest - 50}px`, offset: .75, easing: "ease-out" }, { translate: `${fx}px ${-rest}px` }], { duration: 900, delay: i * 50, fill: "forwards" });
          if (i % 3 === 0) snd("thud", { at: 560 + i * 50, vol: .3, rate: rand(1, 1.5) });
        });
      });
      k.at(4300, () => setHint("…다 떨어졌다"));
      // 3막: 중력 복구
      k.at(5200, () => {
        setHint("…중력 복구"); snd("grow", { rate: .9, vol: .8 });
        panel.getAnimations().forEach((a) => a.cancel()); panel.classList.remove("drop");                         // 용수철처럼 제자리로
        tops.forEach(({ el }) => { el.getAnimations().forEach((a) => a.cancel()); el.animate([{ translate: `0 ${H * .8}px`, rotate: "30deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" }); });
        junk.forEach(({ el }) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }));
        k.anim(bar, [{ translate: "0 0" }, { translate: "0 -120%" }], { duration: 400, fill: "forwards" });
      });
      k.at(6200, k.end);
    }) },

  { id: "confess", emoji: "💌", name: "버튼의 고백",     desc: "버튼이 속마음을 털어놓는다",
    detail: "버튼이 편지를 써서 속마음을 털어놓았다. 불이 꺼지고, 편지가 도착하고, 한 글자씩 천천히 적혔다. 이 고백을 들은 건 지구상에 당신뿐이다. 무거운 비밀을 짊어지게 된 걸 축하한다.",
    run: () => showRun((k) => {
      const text = tr(pick([
        "사실 나는 아무 기능도 없어.\n그냥 네가 눌러주는 게 좋았어.",
        trf("지금까지 누른 횟수: {n}\n…전부 기억하고 있었어.", { n: save.count }),
        "이 버튼은 원래 회사\n엘리베이터 버튼이었어.\n아무한테도 말하지 마.",
        "10년 뒤의 너에게서 편지가 왔어.\n…아직도 누르고 있대.\n후회는 없대.",
        "미래의 네가 그러는데\n다음 이벤트는…\n말하면 안 된대.",
        "네가 안 누르는 밤엔\n나 혼자 꺼진 화면을\n보고 있어.",
        "다른 버튼들이 그러더라.\n'너는 참 많이 눌리는구나'\n…난 그게 좋았어.",
      ]));
      const dark = fxDim(k, .84, { color: "28,6,20", ms: 800 });
      const env = k.div("fx-envelope", "💌");
      k.anim(env, [{ translate: "-50% 60vh", rotate: "-25deg", scale: ".5" }, { translate: "-50% 0", rotate: "0deg", scale: "1" }], { duration: 1000, easing: "cubic-bezier(.2,1.2,.4,1)", fill: "forwards" });
      snd("appear", { at: 300, vol: .5 });
      // 잔잔한 피아노 (A단조)
      [440, 523, 659, 523, 440, 392, 523, 659].forEach((f, i) => { tone(f, .9, { type: "sine", vol: .06, at: .4 + i * .55 }); tone(f / 2, 1.2, { type: "sine", vol: .04, at: .4 + i * .55 }); });
      k.at(1500, () => {
        k.anim(env, [{ translate: "-50% 0", scale: "1", opacity: 1 }, { translate: "-50% -26vh", scale: ".4", opacity: 0 }], { duration: 500, easing: "ease-in", fill: "forwards" });
        const card = k.div("fx-letter", `<span class="seal">💌</span><div class="txt"></div>`);
        k.anim(card, [{ scale: "1 0", opacity: 0 }, { scale: "1 1", opacity: 1 }], { duration: 450, easing: "ease-out", fill: "forwards" });
        const txt = card.querySelector(".txt"), keys = k.snd("typing", { vol: .35 });
        let i = 0;
        k.at(600, () => {
          const t = k.every(80, () => {
            txt.textContent = text.slice(0, ++i) + (i < text.length ? "▍" : "");
            if (i >= text.length) { clearInterval(t); keys.stop(); }
          });
        });
        k.at(600 + text.length * 80 + 1900, () => {
          k.anim(card, [{ scale: "1 1", opacity: 1 }, { scale: "1 0", opacity: 0 }], { duration: 400, easing: "ease-in", fill: "forwards" });
          dark.off(); popUp("💗", 9, 2400); btnFace(k, "love"); snd("glint", { vol: .6 });
          k.at(500, () => { speak("…다 들었어?", 2200); snd("babble", { vol: .5 }); });
          k.at(3000, k.end);
        });
      });
    }) },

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
    detail: "화면이 깨졌다. 거미줄처럼 금이 가고, 파편이 떨어지고, 액정이 번졌고, 수리비 견적까지 떴다. 심장이 철렁했을 것이다. 수리비를 계산하던 그 순간, 당신은 인생에서 가장 진지했다. 걱정 마라, 가짜다.",
    run: () => showRun((k) => {
      const W = innerWidth, H = innerHeight, ix = rand(W * .3, W * .7), iy = rand(H * .3, H * .6), NS = "http://www.w3.org/2000/svg";
      noise(.5, { vol: .55, hp: 2500 }); snd("thud"); shake(); tone(2600, .08, { type: "square", vol: .08 }); tone(1800, .1, { type: "square", vol: .06, at: .05 }); buzz([100]);
      screenFilterFor("contrast(1.3) saturate(.7)", 800);
      // 거미줄 균열: 중심에서 뻗는 금 + 그 금들을 잇는 동심원 금
      const svg = k.add(document.createElementNS(NS, "svg")); svg.setAttribute("class", "crack-glass"); svg.setAttribute("width", W); svg.setAttribute("height", H);
      const rays = [], R = 14;
      for (let i = 0; i < R; i++) {
        let x = ix, y = iy; const a = i / R * Math.PI * 2 + rand(-.15, .15), pts = [[x, y]];
        for (let s = 0; s < 8; s++) { const len = rand(40, 110) * (1 + s * .12), b = a + rand(-.3, .3); x += Math.cos(b) * len; y += Math.sin(b) * len; pts.push([x, y]); }
        rays.push(pts);
      }
      const draw = (d, delay, ms) => {
        for (const cls of ["d", ""]) {
          const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); if (cls) p.setAttribute("class", cls); svg.appendChild(p);
          const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
          k.anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: "ease-out", fill: "forwards" });
        }
      };
      rays.forEach((pts) => draw("M" + pts.map((p) => p.join(" ")).join(" L"), 0, 380));
      [2, 4, 6].forEach((j, n) => draw("M" + rays.map((pts) => pts[j].join(" ")).join(" L") + " Z", 120 + n * 140, 500));
      // 액정 번짐 + 줄무늬
      const lcd = k.div("fx-lcd", "", { transformOrigin: `${ix}px ${iy}px`, background: `radial-gradient(circle at ${ix}px ${iy}px, rgba(0,0,0,.94) 0 34px, rgba(40,0,70,.6) 90px, transparent 160px)` });
      k.anim(lcd, [{ scale: ".2", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 1800, easing: "ease-out", fill: "forwards" });
      for (let i = 0; i < 12; i++) lcd.insertAdjacentHTML("beforeend", `<i style="left:${rand(0, 100)}%;width:${rand(2, 6)}px;background:${pick(["#ff00d4", "#00ff6a", "#111", "#00d5ff", "#fff"])};animation-delay:${rand(0, .4)}s"></i>`);
      // 파편이 떨어짐
      for (let i = 0; i < 10; i++) {
        const w = rand(50, 120), s = k.div("fx-shard", "", { left: ix + rand(-170, 170) + "px", top: iy + rand(-130, 130) + "px", width: w + "px", height: w * rand(.6, 1.1) + "px",
          clipPath: `polygon(${rand(0, 40)}% 0, 100% ${rand(0, 50)}%, ${rand(30, 90)}% 100%)` });
        k.anim(s, [{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: `${rand(-60, 60)}px ${H}px`, rotate: rand(-300, 300) + "deg", opacity: 1 }], { duration: rand(900, 1500), delay: 700 + rand(0, 700), easing: "cubic-bezier(.5,0,1,.7)", fill: "forwards" });
      }
      k.at(250, () => { stamp("유니크", "var(--unique)"); snd("stamp"); });
      k.at(1500, () => {                                     // 가짜 수리비 견적
        const q = popBox(`<h4>⚠ ${tr("액정 파손")}</h4><div>${tr("수리비 예상 <b>187,000원</b>")}</div><div class="t" style="font-size:12px;opacity:.6;margin-top:6px">${tr("데이터는 무사합니다(아마도)")}</div>`);
        k.on(q.close); snd("beep", { vol: .5 });
      });
      k.at(3900, () => { setHint("…가짜야. 진정해"); [svg, lcd].forEach((el) => k.anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: "forwards" })); });
      k.at(4600, k.end);
    }) },

  { id: "boss",    emoji: "⚔️", name: "보스전",          desc: "6초 안에 연타로 쓰러뜨려라",
    detail: "보스가 나타났다. 보스의 정체는 버튼이었다. 사이렌이 울리고, 체력 게이지가 뜨고, 후반엔 격노까지 했다. 자기 자신과 싸운 버튼, 그리고 그걸 도운 당신. 이 싸움은 승패와 상관없이 전설로 남는다.",
    run: () => showRun((k) => {
      btn.classList.remove("glow");
      const HP = 100; let hp = HP, left = 6, over = false, phase = 1, rage = null;
      const vig = k.div("fx-vig");
      const warn = k.div("fx-warning", `<b>⚠ WARNING ⚠</b><small>${tr("보스가 나타났다")}</small>`);
      const siren = cine.siren(); k.on(() => siren.stop());
      shake(); buzz([60, 40, 60]);
      k.at(1400, () => {
        siren.stop(); warn.remove();
        const { box, close } = popBox(`<h4>👹 ${tr("보스: 진짜 버튼")} <small>Lv.99</small></h4><div class="hpbar big"><i></i></div><div class="t">${trf("버튼을 연타하라! 남은 시간 {n}초", { n: left })}</div>`, "top");
        k.on(close);
        const bar = box.querySelector("i"), info = box.querySelector(".t");
        snd("appear", { vol: .6 }); setHint("연타! 연타!");
        const finish = (win) => {
          if (over) return; over = true; rage && rage.cancel(); vig.classList.remove("rage");
          info.textContent = tr(win ? "보스 처치! 🏆" : "보스가 도망갔다… 💨");
          if (win) {
            stamp("K.O.!", "var(--unique)", true); snd("stamp"); fireworks(3, ["#e0661b", "#f6c22b", "#ffffff"]); snd("cheer", { vol: .7 }); buzz([60, 40, 200]);
            melody([[523, .12], [659, .12], [784, .12], [1047, .5]], { type: "square", vol: .08 }); cine.impact(.6);
          } else { snd("pfft"); const [x, y] = btnCenter(); fxFloat(k, "ㅋㅋㅋ 약해~", x, y - 90, { size: 28, color: "#ffd84a" }); }
          k.at(1800, k.end);
        };
        const enrage = () => {
          phase = 2; vig.classList.add("rage"); snd("quake", { vol: .8 }); shake(); cine.impact(.5);
          const [x, y] = btnCenter(); fxFloat(k, "격노!", x, y - 110, { size: 40, color: "#ff5a3a", ms: 1200 });
          rage = k.anim(btn, [{ translate: "-6px -8px" }, { translate: "6px -8px" }], { duration: 60, iterations: Infinity, direction: "alternate" });
          setHint("보스가 격노했다!");
        };
        const hit = () => {
          if (over) return;
          const crit = Math.random() < .12, dmg = Math.round(crit ? rand(9, 14) : rand(2.5, 5));
          hp = Math.max(0, hp - dmg); bar.style.width = hp + "%";
          sfx.press(); if (crit) { snd("thud", { vol: .5 }); shake(); }
          const [x, y] = btnCenter();
          fxFloat(k, crit ? "CRITICAL! -" + dmg : "-" + dmg, x + rand(-70, 70), y + rand(-80, -20), { color: crit ? "#ffd84a" : "#fff", size: crit ? 30 : 22, rise: 70 });
          burst(x + rand(-30, 30), y - 30, crit ? ["#ffd84a", "#ffffff"] : ["#ffffff", "#ff9a1f"], crit ? 14 : 6, [2, 6], 3, [14, 26]);
          btn.animate([{ scale: "1" }, { scale: ".88" }, { scale: "1" }], { duration: 110 });
          if (hp <= 40 && phase === 1) enrage();
          if (hp <= 0) finish(true);
        };
        btn.addEventListener("click", hit); k.on(() => btn.removeEventListener("click", hit));
        k.every(1000, () => { if (over) return; left--; info.textContent = trf("버튼을 연타하라! 남은 시간 {n}초", { n: left }); if (left <= 0) finish(false); });
      });
    }, 40000) },

  { id: "quiz",    emoji: "❓", name: "버튼 퀴즈",       desc: "정답을 맞혀라",
    detail: "버튼이 퀴즈쇼를 열었다. 조명이 켜지고, 제한시간이 흐르고, 점수가 매겨졌다. 정답을 맞혔든 틀렸든, 버튼과 지적인 대화를 나눈 최초의 인류가 당신이다. 노벨상 위원회의 연락을 기다려라.",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      fxDim(k, .7, { color: "12,4,36" }); fxCones(k, { n: 2, color: "190,160,255" });
      const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
      const n0 = save.count, nums = shuffle([n0, n0 + 7, n0 + 13]);
      const pool = [
        { q: "이 버튼의 이름은?", a: ["누르지 마시오", "눌러 주시오", "그냥 버튼"], ok: 0 },
        { q: "버튼이 가장 싫어하는 것은?", a: ["눌리는 것", "안 눌리는 것"], ok: 1 },
        { q: "신화 등급 확률은?", a: ["1%", "0.01%", "0.0001%"], ok: 1 },
        { q: "전설 등급 확률은?", a: ["10%", "1%", "0.1%"], ok: 2 },
        { q: "버튼 색깔은?", a: ["파란색", "빨간색"], ok: 1 },
        { q: "에픽 등급을 알리는 도장 색은?", a: ["보라색", "초록색", "분홍색"], ok: 0 },
        { q: "100번째로 누르면 버튼이 하는 말은?", a: ["100번!! 손가락 괜찮아?", "축하합니다", "…"], ok: 0 },
        { q: "버튼의 취미는?", a: ["눌리기", "요가", "독서"], ok: 0 },
        { q: "내가 지금까지 누른 횟수는?", a: nums.map(String), ok: nums.indexOf(n0) },
      ];
      const qs = shuffle(pool).slice(0, 3);
      const pb = popBox(""); k.on(pb.close);
      let idx = 0, score = 0, timer;
      const ask = () => {
        const q = qs[idx];
        pb.box.innerHTML = `<h4>❓ Q${idx + 1} / 3</h4><div class="qq">${tr(q.q)}</div><div class="qbar"><i></i></div><div class="opts">${q.a.map((t, i) => `<button data-i="${i}">${tr(t)}</button>`).join("")}</div>`;
        const bar = pb.box.querySelector(".qbar i"); bar.style.transition = "width 5s linear";
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = "0%"; }));
        snd("appear", { vol: .5 }); tone(660, .1, { type: "triangle", vol: .08 });
        pb.box.querySelectorAll("button").forEach((b) => b.onclick = () => answer(+b.dataset.i));
        timer = k.at(5000, () => answer(-1));
      };
      const answer = (i) => {
        clearTimeout(timer);
        const q = qs[idx], good = i === q.ok;
        pb.box.querySelectorAll("button").forEach((b, j) => { b.disabled = true; if (j === q.ok) b.classList.add("ok"); else if (j === i) b.classList.add("no"); });
        pb.box.querySelector(".qbar i").style.transition = "none";
        if (good) { score++; tone(1318, .12, { type: "triangle", vol: .1 }); tone(1760, .25, { type: "triangle", vol: .1, at: .1 }); snd("cheer", { vol: .3 }); const r = pb.box.getBoundingClientRect(); fxFloat(k, "정답!", r.left + r.width / 2, r.top, { color: "#7dff9a", size: 30 }); }
        else { tone(140, .4, { type: "sawtooth", vol: .1, slide: .5 }); snd("pfft", { vol: .6 }); const r = pb.box.getBoundingClientRect(); fxFloat(k, i < 0 ? "시간 초과" : "땡!", r.left + r.width / 2, r.top, { color: "#ff7a6a", size: 30 }); }
        k.at(1200, () => (++idx < qs.length ? ask() : result()));
      };
      const result = () => {
        const v = tr(["…찍은 거지? 😤", "버튼이 실망했다 😞", "아쉽다! 다음엔 만점 😮", "만점!! 버튼 박사 🏆"][score]);
        pb.box.innerHTML = `<h4>${score} / 3</h4><div class="qq">${v}</div>`;
        if (score === 3) { stamp("만점!", "var(--unique)"); snd("stamp"); fireworks(3, ["#e0661b", "#f6c22b", "#ffffff"]); snd("cheer", { vol: .7 }); }
        else if (score === 0) { snd("deflate", { vol: .6 }); }
        k.at(2200, k.end);
      };
      k.at(900, ask);
    }, 40000) },

  { id: "blackhole", emoji: "🕳️", name: "블랙홀",        desc: "모든 게 빨려 들어간다", skipIntro: true,   // 연출이 끝난 뒤에 등급·이름 공개
    detail: "블랙홀이 생겼다. 별이 빨려 들어가고, 패널이 국수처럼 길게 늘어나며 사라졌다. 완전한 정적 뒤에, 전부 도로 뱉어졌다. 블랙홀도 이 버튼은 소화하지 못했다. 그만큼 이 버튼은 특별하다.",
    run: () => showRun((k) => {
      const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
      fxDim(k, .55, { color: "2,0,10", ms: 900 });
      const bh = k.div("fx-bh"), disk = k.div("fx-disk", "<i><b></b></i>");
      [bh, disk].forEach((el) => k.anim(el, [{ scale: "0" }, { scale: "1" }], { duration: 1400, delay: 500, easing: "ease-out", fill: "both" }));
      noiseF(1.2, { type: "lowpass", freq: 300, to: 60, vol: .2, at: .4 });
      for (let i = 0; i < (PHONE ? 18 : 30); i++) {                                         // 별이 빨려 들어감
        const a = rand(0, Math.PI * 2), d = rand(.45, .8) * Math.max(W, H), s = k.div("star-dot");
        k.anim(s, [{ translate: `${Math.cos(a) * d}px ${Math.sin(a) * d}px`, opacity: 0, scale: 1 }, { opacity: 1, offset: .15 }, { translate: "0 0", opacity: 0, scale: .2 }],
          { duration: rand(900, 1700), delay: 500 + rand(0, 1600), easing: "ease-in", fill: "both" });
      }
      const pull = [panel, ...document.querySelectorAll("#topbar > *")].map((el) => { const r = el.getBoundingClientRect(); return { el, dx: cx - (r.left + r.width / 2), dy: cy - (r.top + r.height / 2) }; });
      k.at(1500, () => {                                                                   // 끌려 들어감 (국수처럼 늘어남)
        setHint("…끌려간다"); cine.rumble(3, .7); noiseF(2.4, { type: "lowpass", freq: 2000, to: 80, vol: .35 }); tone(400, 2.2, { type: "sawtooth", vol: .06, slide: .08 }); buzz([30, 30, 30, 30, 200]);
        pull.forEach(({ el, dx, dy }, i) => k.anim(el, [{ scale: "1 1", rotate: "0deg", translate: "0 0" }, { scale: ".85 1.18", rotate: "140deg", translate: `${dx * .25}px ${dy * .25}px`, offset: .5 },
          { scale: "0 0", rotate: "720deg", translate: `${dx}px ${dy}px` }], { duration: 1900 + i * 100, easing: "ease-in", fill: "forwards" }));
      });
      k.at(3700, () => { setHint("…"); cine.heartbeat(); });                                  // 정적
      k.at(4500, () => {                                                                   // 화이트홀: 전부 뱉어냄
        flash(); fxRing(k, cx, cy, "#ffd9a0", 1100); fxRing(k, cx, cy, "#ffffff", 800); shake(); cine.impact(.9); snd("popper", { vol: .8 }); buzz([300]);
        burst(cx, cy, ["#ffd9a0", "#ffffff", "#ff8a2a", "#b36bff"], 120, [4, 12], 5, [40, 90]);
        [bh, disk].forEach((el) => k.anim(el, [{ scale: "1" }, { scale: "0" }], { duration: 350, easing: "ease-in", fill: "forwards" }));
        pull.forEach(({ el }, i) => k.anim(el, [{ scale: "0 0", rotate: "-360deg", translate: "0 0" }, { scale: "1.12 1.12", rotate: "10deg", translate: "0 0", offset: .7 }, { scale: "1 1", rotate: "0deg", translate: "0 0" }], { duration: 800 + i * 60, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }));
        setHint("…뱉어졌다"); relabel("@_@", 1600); k.on(() => { clearTimeout(relabelTimer); btn.innerHTML = BTN_LABEL; });
      });
      k.at(5900, () => { stamp("유니크", "var(--unique)"); snd("stamp"); });   // 연출이 끝난 뒤에 딱
      k.at(6700, k.end);
    }) },

  { id: "invasion", emoji: "👽", name: "외계인 침공",    desc: "그들이 왔다",
    detail: "외계인들이 왔다. 레이저를 난사하고, 모선이 내려와 버튼을 납치해 갔다. 지구 정복이 목적이었지만 버튼을 보고 마음을 바꿨다. 잠시 뒤 버튼은 돌려받았고, 별점 4점짜리 후기가 남아 있었다. '먹을 만했음.'",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      const W = innerWidth, H = innerHeight, [bx, by] = btnCenter();
      fxDim(k, .28, { color: "0,40,14", ms: 700 });
      // 1막: 함대가 레이저를 쏨
      for (let i = 0; i < 5; i++) k.add(flyBy("🛸", rand(1800, 2800), { y: rand(5, 36), size: rand(40, 70), dir: i % 2 ? -1 : 1, delay: i * 250 }));
      for (let i = 0; i < 9; i++) k.at(500 + i * 260, () => {
        const x0 = rand(0, W), y0 = rand(40, H * .3), x1 = rand(30, W - 30), y1 = rand(H * .45, H - 30), len = Math.hypot(x1 - x0, y1 - y0);
        const l = k.div("fx-laser", "", { left: x0 + "px", top: y0 + "px", width: len + "px", rotate: Math.atan2(y1 - y0, x1 - x0) + "rad" });
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).finished.then(() => l.remove(), () => l.remove());
        burst(x1, y1, ["#ff4d4d", "#ffffff", "#ffd84a"], 10, [2, 7], 4, [16, 32]); tone(1900, .16, { type: "sawtooth", vol: .05, slide: .12 }); noise(.08, { vol: .12, hp: 3000 });
      });
      k.at(300, () => typeText("📡 지구의 버튼에게\n우리는 평화를 사랑한다"));
      // 2막: 모선 강림 + 납치
      const ship = k.div("fx-mother", "🛸");
      k.anim(ship, [{ translate: "-50% -35vh" }, { translate: "-50% 0" }], { duration: 1100, delay: 2800, easing: "cubic-bezier(.2,1.3,.4,1)", fill: "both" });
      k.at(2800, () => { cine.rumble(2, .5); tone(90, 3, { type: "sawtooth", vol: .06, slide: .8 }); });
      const shipBottom = H * .04 + Math.min(150, H * .2);
      k.at(4000, () => {
        const beam = k.div("fx-tractor", "", { top: shipBottom + "px", height: Math.max(80, by + 60 - shipBottom) + "px" });
        k.anim(beam, [{ opacity: .5 }, { opacity: 1 }], { duration: 120, iterations: Infinity, direction: "alternate" });
        k.anim(ship, [{ rotate: "-3deg" }, { rotate: "3deg" }], { duration: 400, iterations: Infinity, direction: "alternate" });
        noiseF(2, { type: "bandpass", freq: 600, to: 2400, vol: .12 }); tone(220, 1.6, { type: "sine", vol: .07, slide: 3 }); setHint("…빨려 올라간다");
        k.anim(btn, [{ translate: "0 -8px", rotate: "0deg", scale: "1" }, { translate: `0 ${-(by - shipBottom) * .6}px`, rotate: "300deg", scale: ".7", offset: .6 }, { translate: `0 ${-(by - shipBottom) - 10}px`, rotate: "720deg", scale: ".15" }],
          { duration: 1600, easing: "ease-in", fill: "forwards" });
        k.at(1600, () => { btn.style.visibility = "hidden"; k.on(() => { btn.style.visibility = ""; }); beam.remove(); snd("squeak", { vol: .7 }); setHint("…버튼이 사라졌다"); shake(); });
      });
      k.at(5800, () => { snd("glint", { vol: .5 }); k.anim(ship, [{ translate: "-50% 0" }, { translate: "160vw -12vh" }], { duration: 1000, easing: "ease-in", fill: "forwards" }); tone(300, 1, { type: "sine", vol: .06, slide: 4 }); });
      // 3막: 돌려줌 + 별점
      k.at(7200, () => {
        btn.style.visibility = ""; setHint("…");
        k.anim(btn, [{ translate: `${W * .3 - bx}px ${-by - 40}px`, rotate: "0deg", scale: ".6", opacity: 1 }, { translate: "0 -8px", rotate: "540deg", scale: "1", offset: .75, easing: "ease-in" },
          { translate: "0 -60px", rotate: "560deg", scale: "1.1 .9", offset: .88, easing: "ease-out" }, { translate: "0 -8px", rotate: "720deg", scale: "1" }], { duration: 1100, fill: "forwards" });
        snd("whistle_fall", { vol: .6 }); snd("thud", { at: 800, vol: .9 }); k.at(820, () => { shake(); cine.impact(.5); });
      });
      k.at(8400, () => { fxFloat(k, "⭐⭐⭐⭐", bx, by - 90, { size: 46, ms: 2200, rise: 50 }); setHint("👽 별점 4점 \"먹을 만했음\""); snd("glint", { vol: .6 }); snd("cheer", { vol: .3 }); });
      k.at(10200, k.end);
    }, 40000) },

  { id: "timestop", emoji: "⏸️", name: "시간 정지",      desc: "떨어지던 것들이 공중에서 멈췄다",
    detail: "시간이 멈췄다. 떨어지던 이모지들이 공중에 그대로 떠 있었다. 이 3초 동안 전 세계 사람들은 움직이지 않았다. 당신만 빼고. 그런데 그 시간에 한 일이 이모지 터뜨리기였다. 시간이 다시 흐르자 이모지들은 아무 일 없었다는 듯 떨어졌다.",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      emojiRain(pick(["🍎", "⚽", "🎈", "🍩", "🍪"]), 38, 9000);
      for (let i = 0; i < 8; i++) { tone(1300, .03, { vol: .06, at: i * .125 }); tone(950, .03, { vol: .05, at: i * .125 + .0625 }); }      // 똑딱똑딱
      const rain = () => [...document.querySelectorAll(".rain")];
      k.on(() => { rain().forEach((el) => { el.style.animationPlayState = ""; el.remove(); }); });
      k.at(1100, () => {                                                                   // 멈춰!
        snd("scratch"); buzz([80]); tone(220, 1.4, { type: "sine", vol: .08, slide: .3 }); noise(.12, { vol: .3, hp: 500 });
        rain().forEach((el) => { el.style.animationPlayState = "paused"; });
        const f = k.div("inv-flash"); f.style.display = "block"; k.at(150, () => f.remove());
        const [x, y] = btnCenter(); fxRing(k, x, y, "#ffffff", 900); fxRing(k, x, y, "#9ad7ff", 1200);
        screenFilterFor("grayscale(1) contrast(1.15)", 3000);
        k.div("pause-icon", "⏸"); setHint("ㅡ 시간이 멈췄다 ㅡ 이모지를 터뜨려보자");
      });
      k.at(4100, () => {                                                                   // 다시 흐른다
        const f = k.div("inv-flash"); f.style.display = "block"; k.at(120, () => f.remove());
        document.querySelectorAll(".pause-icon").forEach((e) => e.remove());
        rain().forEach((el) => { el.style.animationPlayState = ""; });
        const [x, y] = btnCenter(); fxRing(k, x, y, "#ffffff", 700);
        tone(300, .5, { type: "triangle", vol: .08, slide: 3 }); noiseF(.5, { type: "highpass", freq: 800, to: 3000, vol: .15 }); setHint("…다시 흐른다");
      });
      k.at(6300, k.end);
    }) },

  { id: "dice",    emoji: "🎲", name: "주사위 대결",     desc: "버튼과 3판 2선승",
    detail: "버튼과 주사위 3판 2선승 대결을 했다. 이기면 버튼이 판을 엎고, 지면 버튼이 춤을 춘다. 어느 쪽이든 버튼은 기뻐했다. 그동안 버튼과 놀아준 사람이 없었기 때문이다.",
    run: () => showRun((k) => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      const PAT = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
      const face = (el, n) => { el.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${PAT[n].includes(i + 1) ? "on" : ""}"></i>`).join(""); };
      const pb = popBox(`<h4>🎲 ${tr("주사위 대결")} <small>${tr("먼저 2승")}</small></h4>
        <div class="score"><span>${tr("나")} <b class="s-me">0</b></span><span><b class="s-bt">0</b> ${tr("버튼")}</span></div>
        <div class="dice2"><div class="die me"></div><div class="vs">VS</div><div class="die bt"></div></div>
        <div class="res">${tr("굴려라!")}</div><div class="opts"><button class="roll">${tr("🎲 굴리기")}</button></div>`);
      k.on(pb.close);
      const q = (s) => pb.box.querySelector(s), dMe = q(".me"), dBt = q(".bt"), res = q(".res"), rollBtn = q(".roll");
      face(dMe, 1); face(dBt, 1);
      let me = 0, bt = 0, rolling = false, over = false, idle;
      const roll = () => {
        if (rolling || over) return; rolling = true; clearTimeout(idle);
        res.textContent = "…"; rollBtn.disabled = true; dMe.classList.add("rolling"); dBt.classList.add("rolling");
        let n = 0;
        const t = k.every(80, () => {
          face(dMe, 1 + Math.floor(rand(0, 6))); face(dBt, 1 + Math.floor(rand(0, 6))); sfx.tick(n / 14); if (n % 4 === 0) snd("knock", { vol: .25, rate: rand(1, 1.6) });
          if (++n > 14) { clearInterval(t); settle(); }
        });
      };
      const settle = () => {
        const a = 1 + Math.floor(rand(0, 6)), b = 1 + Math.floor(rand(0, 6));
        face(dMe, a); face(dBt, b); dMe.classList.remove("rolling"); dBt.classList.remove("rolling"); snd("thud", { vol: .4 });
        [dMe, dBt].forEach((d) => d.animate([{ scale: "1.25" }, { scale: "1" }], { duration: 220, easing: "ease-out" }));
        if (a === b) { res.textContent = tr("무승부 🤝 다시!"); snd("appear", { vol: .5 }); }
        else if (a > b) { me++; q(".s-me").textContent = me; res.textContent = tr(pick(["내가 이겼다! 🏆", "한 판 따냈다 👍"])); snd("cheer", { vol: .4 }); }
        else { bt++; q(".s-bt").textContent = bt; res.textContent = tr(pick(["버튼: 이게 실력이지 😏", "버튼: 방심했지? 😤"])); snd("pfft", { vol: .6 }); }
        if (me >= 2 || bt >= 2) return k.at(900, () => finish(me >= 2));
        rolling = false; rollBtn.disabled = false; rollBtn.textContent = tr("🎲 다음 판");
        idle = k.at(4000, roll);                                                          // 안 누르면 알아서 굴림
      };
      const finish = (win) => {
        over = true; rollBtn.remove();
        if (win) {                                                                        // 버튼이 판을 엎음
          res.textContent = tr("…버튼: 이건 무효야!!"); snd("creak", { vol: .6 });
          k.at(700, () => {
            snd("thud", { vol: 1 }); noise(.4, { vol: .4, hp: 600 }); shake(); stamp("엎었다!", "var(--unique)", true); buzz([200]);
            k.anim(pb.box, [{ rotate: "0deg", translate: "0 0" }, { rotate: "-14deg", translate: "-20px -50px", offset: .25 }, { rotate: "80deg", translate: "60px 110vh" }], { duration: 1000, easing: "ease-in", fill: "forwards" });
            popUp("🎲", 10, 1800);
          });
          k.at(2400, k.end);
        } else {
          res.textContent = tr("버튼 승리! 💃"); btnFace(k, "happy"); snd("cheer", { vol: .5 });
          k.anim(btn, [{ translate: "0 -8px", rotate: "0deg" }, { translate: "0 -60px", rotate: "-14deg" }, { translate: "0 -8px", rotate: "14deg" }, { translate: "0 -8px", rotate: "0deg" }], { duration: 600, iterations: 3 });
          k.at(2200, k.end);
        }
      };
      rollBtn.onclick = roll;
      idle = k.at(6000, roll);
    }, 60000) },
]);

// 점프스케어 사진은 미리 불러둠 (튀어나올 때 바로 보이도록)
const SCARE_IMG = new Image();
SCARE_IMG.src = "assets/scare.png";
