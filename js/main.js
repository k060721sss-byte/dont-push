/* =========================================================
   💾 저장 (새로고침해도 유지)
   ========================================================= */
const SAVE_KEY = "mystery-button-v1";
let save = { count: 0, found: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* =========================================================
   🔊 효과음 (파일 없이 브라우저가 직접 합성)
   ========================================================= */
const SOUND_KEY = "mystery-button-sound";
let muted = false;
try { muted = localStorage.getItem(SOUND_KEY) === "off"; } catch (e) {}
let actx, master;
function ac() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    actx = new C(); master = actx.createGain(); master.gain.value = .6;
    // 리미터: 큰 소리가 겹쳐도 찢어지지 않게 꼭대기만 눌러줌
    const lim = actx.createDynamicsCompressor();
    lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25;
    master.connect(lim).connect(actx.destination); master.lim = lim;
  }
  if (actx.state === "suspended") actx.resume();
  return actx;
}
// 음 하나: freq(Hz), dur(초). slide = 끝 주파수 배율, hold = 끝까지 크게 유지
function tone(freq, dur, { type = "square", vol = .1, at = 0, slide = 0, hold = false } = {}) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .008);
  if (hold) g.gain.setValueAtTime(vol, t + Math.max(.01, dur - .08));
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, { vol = .2, at = 0, hp = 1000 } = {}) {
  if (muted) return; const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
  s.buffer = buf; f.type = "highpass"; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t);
}
// 걸러진 잡음: type = lowpass/highpass/bandpass, to = 끝 주파수(쓸고 지나가는 소리)
function noiseF(dur, { type = "lowpass", freq = 500, to = 0, vol = .3, at = 0 } = {}) {
  if (muted) return; const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
  s.buffer = buf; f.type = type; f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t);
}
/* ---- 영화 같은 소리용: 큰 공간 울림(리버브) + 헬퍼 ---- */
let verb;
function reverb() {             // 2.8초 동안 잦아드는 잔향을 직접 만들어 씀 (파일 없음)
  const a = ac(); if (!a) return null;
  if (verb) return verb;
  const len = Math.ceil(a.sampleRate * 2.8), ir = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const conv = a.createConvolver(); conv.buffer = ir;
  const wet = a.createGain(); wet.gain.value = .45;
  conv.connect(wet).connect(master);
  return (verb = conv);
}
// 노드 하나를 원음(master) + 잔향(reverb)에 같이 연결
function toRoom(node, wet = 1) {
  node.connect(master);
  const r = reverb(); if (!r) return;
  const g = ac().createGain(); g.gain.value = wet; node.connect(g).connect(r);
}
// 걸러진 잡음 버퍼 소스 (반환: 끝 노드)
function noiseSrc(dur, t) {
  const a = ac(), buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf; s.start(t); return s;
}

const cine = {
  // 전원이 꺼지듯 뚝 떨어지는 소리
  powerDown() {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(440, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.1);
    f.type = "lowpass"; f.frequency.setValueAtTime(2500, t); f.frequency.exponentialRampToValueAtTime(120, t + 1.1);
    g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
    o.connect(f).connect(g); toRoom(g, .6); o.start(t); o.stop(t + 1.25);
  },
  // 쿵…쿵 심장 박동
  heartbeat(at = 0) {
    if (muted) return; const a = ac(); if (!a) return;
    [0, .28].forEach((d, i) => {
      const t = a.currentTime + at + d, o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(i ? 52 : 60, t); o.frequency.exponentialRampToValueAtTime(32, t + .25);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(i ? .55 : .75, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
      o.connect(g); toRoom(g, .4); o.start(t); o.stop(t + .32);
    });
  },
  // 공습 사이렌: 오르내리는 두 겹 음 + 멀리서 들리는 울림. 반환값.stop()으로 끔(음이 떨어지며 꺼짐)
  siren() {
    if (muted) return { stop() {} }; const a = ac(); if (!a) return { stop() {} };
    const t = a.currentTime, period = 2.6, total = 12;
    const out = a.createGain(), f = a.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 1800;
    out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(.16, t + 1.5);
    f.connect(out); toRoom(out, 1.2);
    const oscs = [[1, "sawtooth"], [1.5, "square"], [1.004, "sawtooth"]].map(([m, type]) => {
      const o = a.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(300 * m, t);
      for (let k = 0; k * period < total; k++) {                  // 천천히 올라갔다가 내려옴
        o.frequency.exponentialRampToValueAtTime(820 * m, t + k * period + period * .55);
        o.frequency.exponentialRampToValueAtTime(420 * m, t + (k + 1) * period);
      }
      const g = a.createGain(); g.gain.value = type === "square" ? .25 : .5;
      o.connect(g).connect(f); o.start(t); o.stop(t + total);
      return o;
    });
    return {
      stop() {
        const n = a.currentTime;
        oscs.forEach((o) => { o.frequency.cancelScheduledValues(n); o.frequency.setValueAtTime(o.frequency.value, n); o.frequency.exponentialRampToValueAtTime(60, n + .7); o.stop(n + .8); });
        out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n); out.gain.exponentialRampToValueAtTime(.0001, n + .75);
      },
    };
  },
  // 깊은 땅울림: 초저음 + 천천히 출렁이는 저역 잡음, 점점 커짐
  rumble(dur, vol = .8) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const n = noiseSrc(dur, t), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    f.type = "lowpass"; f.frequency.value = 140;
    lfo.frequency.value = 3.5; lg.gain.value = vol * .35; lfo.connect(lg).connect(g.gain); lfo.start(t); lfo.stop(t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .8); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    n.connect(f).connect(g); toRoom(g, .5);
    const sub = a.createOscillator(), sg = a.createGain();
    sub.type = "sine"; sub.frequency.setValueAtTime(34, t); sub.frequency.linearRampToValueAtTime(42, t + dur);
    sg.gain.setValueAtTime(.0001, t); sg.gain.exponentialRampToValueAtTime(vol * .6, t + dur * .8); sg.gain.exponentialRampToValueAtTime(.0001, t + dur);
    sub.connect(sg).connect(master); sub.start(t); sub.stop(t + dur);
  },
  // 영화 예고편식 "브아앙" 충격음: 저음 금관 화음 + 초저음 낙하 + 타격 잡음, 큰 잔향
  braam(power = 1) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime, dur = 1.6 + power * .6;
    const f = a.createBiquadFilter(), g = a.createGain();
    f.type = "lowpass"; f.Q.value = 4;
    f.frequency.setValueAtTime(150, t); f.frequency.exponentialRampToValueAtTime(700 + power * 500, t + .12); f.frequency.exponentialRampToValueAtTime(140, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2 * power, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    f.connect(g); toRoom(g, .9);
    [55, 82.4, 110].forEach((fr) => [-7, 0, 7].forEach((cents) => {
      const o = a.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr; o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + dur);
    }));
    const sub = a.createOscillator(), sg = a.createGain();
    sub.type = "sine"; sub.frequency.setValueAtTime(70, t); sub.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    sg.gain.setValueAtTime(.5 * Math.min(power, 1.2), t); sg.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
    sub.connect(sg).connect(master); sub.start(t); sub.stop(t + 1.35);
    const n = noiseSrc(.5, t), nf = a.createBiquadFilter(), ng = a.createGain();
    nf.type = "lowpass"; nf.frequency.setValueAtTime(3000, t); nf.frequency.exponentialRampToValueAtTime(200, t + .5);
    ng.gain.setValueAtTime(.4 * power, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .5);
    n.connect(nf).connect(ng); toRoom(ng, .7);
  },
  // 바위가 쩍 갈라지는 소리: 날카로운 파열음 여러 개 + 낮은 신음
  crack(power = 1) {
    if (muted) return; const a = ac(); if (!a) return;
    const k = Math.round(5 + power * 5);
    for (let i = 0; i < k; i++) {
      const t = a.currentTime + i * .045 + Math.random() * .03, n = noiseSrc(.06, t), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "bandpass"; f.frequency.value = rand(1500, 4500); f.Q.value = 2;
      g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06);
      n.connect(f).connect(g); toRoom(g, .5);
    }
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(45, t + .7);
    g.gain.setValueAtTime(.12 * power, t); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    o.connect(g); toRoom(g, .6); o.start(t); o.stop(t + .72);
  },
};

const arp = (notes, step, o = {}) => notes.forEach((n, i) => tone(n, step * 1.6, { ...o, at: (o.at || 0) + i * step }));
const chord = (notes, dur, o = {}) => notes.forEach((n) => tone(n, dur, o));

const sfx = {
  press() { noise(.035, { vol: .35, hp: 2500 }); tone(150, .09, { type: "triangle", vol: .5, slide: .45 }); },
  tick(p) { tone(900 + p * 900, .03, { vol: .05 }); },
  grade(g) {
    const sq = { type: "square", vol: .08 };
    if (g === "common")   tone(520, .06, { type: "triangle", vol: .12, at: .04 });
    if (g === "uncommon") arp([660, 880], .06, sq);
    if (g === "rare")     arp([523, 659, 784], .07, sq);
    if (g === "epic")   { arp([523, 659, 784, 1047], .07, sq); tone(2093, .6, { type: "sine", vol: .06, at: .28 }); }
    if (g === "unique") { arp([392, 494, 587, 784, 988], .06, sq); chord([392, 494, 587], .8, { type: "triangle", vol: .08, at: .3 }); }
    if (g === "legend") { arp([392, 523, 659, 784], .1, { type: "square", vol: .1 }); chord([523, 659, 784, 1047], 1.6, { type: "triangle", vol: .09, at: .4, hold: true }); tone(1568, 1.4, { type: "sine", vol: .05, at: .4 }); }
    if (g === "mythic") { tone(55, 1.6, { type: "sawtooth", vol: .14, slide: 2 }); arp([1047, 988, 1319, 1568, 2093], .09, { type: "square", vol: .07, at: .2 }); chord([466, 587, 698, 932], 1.8, { type: "triangle", vol: .08, at: .7, hold: true }); }
  },
  milestone() { arp([784, 988, 1175, 1568], .08, { type: "square", vol: .1 }); tone(1568, .5, { type: "triangle", vol: .1, at: .32 }); },
  // 전설 지진 연출용
  split() { noiseF(.6, { type: "bandpass", freq: 300, vol: .6, to: 120 }); tone(55, .6, { type: "sawtooth", vol: .15, slide: .6 }); },
  rise() { noiseF(.75, { type: "bandpass", freq: 300, vol: .45, to: 4000 }); tone(220, .75, { type: "triangle", vol: .12, slide: 4 }); },
  // 장엄한 합창 느낌: 천천히 차오르는 화음 + 떨림
  choir(dur = 3) {
    if (muted) return; const a = ac(); if (!a) return;
    const t = a.currentTime;
    [220, 277.2, 329.6, 440, 554.4, 659.3].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), v = a.createOscillator(), vg = a.createGain();
      o.type = i < 3 ? "triangle" : "sine"; o.frequency.value = f;
      v.frequency.value = 5 + i * .3; vg.gain.value = f * .012; v.connect(vg).connect(o.frequency);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.06, t + dur * .6);
      g.gain.setValueAtTime(.06, t + dur * .85);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + .05); v.start(t); v.stop(t + dur + .05);
    });
  },
  // "…네가 나를 깨웠구나" — assets/legend-voice.mp3가 있으면 그 파일, 없으면 브라우저 음성(낮고 느리게)
  wake() {
    if (muted) return;
    const line = "네가… 나를… 깨웠구나.";
    const tts = () => {
      try {
        const u = new SpeechSynthesisUtterance(line);
        u.lang = "ko-KR"; u.pitch = 0.1; u.rate = 0.7; u.volume = 1;
        const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith("ko"));
        if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) {}
    };
    if (LEGEND_VOICE.ok === false) return tts();
    LEGEND_VOICE.currentTime = 0;
    LEGEND_VOICE.play().catch(tts);
  },
  legendIntro(sec) { tone(110, sec, { type: "sawtooth", vol: .1, slide: 8, hold: true }); tone(165, sec, { type: "triangle", vol: .08, slide: 8, hold: true }); },
  mythicIntro() { tone(880, .9, { type: "sawtooth", vol: .09, slide: .06 }); noise(.9, { vol: .12, hp: 300 }); },
  // 점프스케어용 비명: 실제 녹음 파일 (assets/scream.wav, CC0 — OpenGameArt "Girly Scream" by Ferk)
  scream() {
    if (muted) return;
    try { SCREAM.currentTime = 0; SCREAM.volume = 1; SCREAM.play().catch(() => {}); } catch (e) {}
  },
  crtOff() { tone(5000, .5, { type: "sine", vol: .05, slide: .15 }); noise(.08, { vol: .3, hp: 800 }); },
};
// 전설 대사 녹음 파일 (없으면 브라우저 음성으로 대체)
const LEGEND_VOICE = new Audio("assets/legend-voice.mp3");
LEGEND_VOICE.preload = "auto";
LEGEND_VOICE.onerror = () => { LEGEND_VOICE.ok = false; };
try { speechSynthesis.getVoices(); } catch (e) {}   // 음성 목록 미리 불러두기
const SCREAM = new Audio("assets/scream.wav"); // 미리 불러둠 (바로 재생되도록)
SCREAM.preload = "auto";
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

const soundBtn = $("#soundBtn");
function renderSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; }
soundBtn.onclick = () => { muted = !muted; try { localStorage.setItem(SOUND_KEY, muted ? "off" : "on"); } catch (e) {} renderSound(); if (!muted) sfx.press(); };
renderSound();

/* =========================================================
   💡 버튼 둘레 LED
   ========================================================= */
const LED_N = 16;
const leds = Array.from({ length: LED_N }, (_, i) => {
  const l = document.createElement("i");
  l.className = "led"; l.style.setProperty("--a", (i * 360 / LED_N) + "deg");
  $("#leds").appendChild(l); return l;
});
let ledTimer;
function ledsOff() { clearTimeout(ledTimer); leds.forEach((l) => l.classList.remove("on")); }
// LED 링은 평소엔 숨어 있다가 레어 이상일 때만 나타남
function ledsShow(on) { $("#leds").classList.toggle("show", on); }
function ledsAll(color, ms) {
  ledsOff(); ledsShow(true);
  leds.forEach((l) => { l.style.setProperty("--lc", color); l.classList.add("on"); });
  if (ms) ledTimer = later(() => { ledsOff(); ledsShow(false); }, ms);
}
// 룰렛처럼 빙글 돌다가 점점 느려짐
function ledSpin(ms) {
  ledsShow(true);
  return new Promise((res) => {
    const start = performance.now(); let i = 0;
    (function step() {
      const p = (performance.now() - start) / ms;
      if (p >= 1) { ledsOff(); return res(); }
      ledsOff();
      for (let k = 0; k < 3; k++) { const l = leds[(i - k + LED_N) % LED_N]; l.style.setProperty("--lc", "#fff6c8"); l.classList.add("on"); }
      sfx.tick(p); i++;
      setTimeout(step, 28 + p * p * 150);
    })();
  });
}

/* =========================================================
   👑 전설 · 신화 전용 등장 연출
   ========================================================= */
function flash() { const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f); later(() => f.remove(), 900); }

// 전설 (약 15초, 건너뛰기 없음)
//  1막 불길한 조짐: LED가 하나씩 꺼짐 → 버튼 글씨가 바뀜 → 나사가 튕겨 나감 → 우르릉
//  2막 대지진: 쾅 · 쾅 · 쾅 (금이 점점 커짐) → 1초 정적 → 쩍! 화면이 갈라짐
//  3막 강림: 틈에서 황금 버튼이 천천히 → 확! 착지 → "최초의 버튼" → "…네가 나를 깨웠구나"
// 결과 공개(전설 도장·폭죽)는 대사 뒤에 resolve 하면서 일어남. 정리는 알아서 함
function legendIntro() {
  return new Promise((res) => {
    const stage = $("#stage"), panelEl = $(".panel");
    const W = innerWidth, H = innerHeight;
    const layers = [], at = (ms, fn) => later(fn, ms);
    const add = (el) => { document.body.appendChild(el); layers.push(el); return el; };
    const div = (cls, html = "") => { const d = add(document.createElement("div")); d.className = cls; d.innerHTML = html; return d; };
    const quake = () => { document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); };
    const jitters = [...document.querySelectorAll("#topbar > *")];
    const screws = [...panelEl.querySelectorAll(".screw")];

    // 균열 모양: 가운데에서 위·아래로 뻗는 지그재그 (화면 비율 %)
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push([50 + (k === 0 || k === 12 ? rand(-4, 4) : rand(-9, 9)), k / 12 * 100]);
    const px = ([x, y]) => `${x / 100 * W},${y / 100 * H}`;
    const poly = (side) => side === "L"
      ? ["0% 0%", ...pts.map(([x, y]) => `${x}% ${y}%`), "0% 100%"].join(",")
      : [...pts.map(([x, y]) => `${x}% ${y}%`), "100% 100%", "100% 0%"].join(",");
    let svg, cracks = [];
    const growCrack = (frac, ms) => cracks.forEach((p) => {
      const len = p.getTotalLength();
      p.animate([{ strokeDashoffset: p._off ?? len }, { strokeDashoffset: len * (1 - frac) }], { duration: ms, easing: "ease-out", fill: "forwards" });
      p._off = len * (1 - frac);
    });
    const debris = (n) => { for (let k = 0; k < n; k++) { const [x, y] = pts[Math.floor(rand(2, 11))]; burst(x / 100 * W, y / 100 * H, ["#1a1a1a", "#7d7a73", "#b9b3a5", "#f6c22b"], 14, [2, 7], 5, [30, 60]); } };

    /* ---------- 1막: 불길한 조짐 ---------- */
    ledsAll("var(--legend)");
    setHint("");
    cine.powerDown();
    leds.forEach((l, k) => at(k * 65, () => l.classList.remove("on")));            // LED가 하나씩 꺼짐
    at(1100, () => { btn.innerHTML = "……"; cine.heartbeat(); });
    at(1600, () => { btn.innerHTML = "깨어<br>났다"; cine.heartbeat(); cine.heartbeat(.75); cine.rumble(1.6, .45); });
    let siren;
    at(2100, () => {                                                                 // 주변이 떨리기 시작
      siren = cine.siren();                                                          // 사이렌 (땅이 갈라지기 직전 정적에서 꺼짐)
      jitters.forEach((el) => el.classList.add("jitter"));
      document.body.classList.add("tremor");
      screws.forEach((sc, k) => at(k * 230, () => {                                 // 나사가 튕겨 나감
        sc.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `${rand(-160, 160)}px ${rand(-220, -80)}px`, rotate: `${rand(-720, 720)}deg`, opacity: 0 }],
          { duration: 600, easing: "cubic-bezier(.2,.8,.4,1)", fill: "forwards" });
        tone(rand(1800, 2600), .05, { type: "square", vol: .08 });
      }));
    });
    at(3000, () => { setHint("…땅이 울린다"); cine.rumble(3.4, .9); buzz([20, 20, 20, 20, 20, 20, 20, 20, 20, 20]); });

    /* ---------- 2막: 대지진 ---------- */
    at(3900, () => {                                                                 // 쾅!
      setHint("");
      document.body.classList.remove("tremor");
      quake(); cine.braam(.8); buzz([150]);
      svg = add(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
      svg.setAttribute("class", "crack"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const up = "M" + pts.slice(0, 7).reverse().map(px).join(" L");               // 가운데 → 위
      const down = "M" + pts.slice(6).map(px).join(" L");                          // 가운데 → 아래
      svg.innerHTML = `<path class="glow" d="${up}"/><path class="glow" d="${down}"/><path class="line" d="${up}"/><path class="line" d="${down}"/>`;
      cracks = [...svg.querySelectorAll("path")];
      cracks.forEach((p) => { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
      growCrack(.2, 200); cine.crack(.6); debris(1);
    });
    at(4800, () => { quake(); cine.braam(1); flash(); buzz([200]); growCrack(.6, 250); cine.crack(.9); svg.classList.add("lit"); debris(3); });   // 쾅!!
    at(5700, () => {                                                                                                                  // 쾅!!!
      quake(); cine.braam(1.3); flash(); buzz([300]); growCrack(1, 250); cine.crack(1.3); debris(6);
      const br = [3, 5, 8, 10].map((k) => { const [x, y] = pts[k], dir = pick([-1, 1]);
        return `M${px(pts[k])} l${dir * rand(30, 80)},${rand(15, 45)} l${dir * rand(15, 40)},${rand(-10, 25)}`; }).join(" ");
      const b = document.createElementNS("http://www.w3.org/2000/svg", "path");
      b.setAttribute("class", "line"); b.setAttribute("d", br); svg.appendChild(b);
    });
    at(6300, () => { siren && siren.stop(); svg.classList.add("pulse"); jitters.forEach((el) => el.classList.remove("jitter")); });   // 1.4초 정적, 균열만 맥박

    let halves, abyss;
    at(7700, () => {                                                                 // 쩍!
      svg.classList.remove("pulse");
      abyss = div("abyss", `<div class="beam"></div>`);
      const bg = getComputedStyle(document.body).backgroundColor;
      halves = ["L", "R"].map((side) => {
        const h = div("half");
        h.style.setProperty("--half-bg", bg);
        h.style.clipPath = `polygon(${poly(side)})`;
        const copy = stage.cloneNode(true);   // id를 지우면 #stage·#btn 스타일이 빠지므로 그대로 둠 (원본이 문서에서 먼저라 $()는 원본을 찾음)
        copy.setAttribute("aria-hidden", "true");
        h.appendChild(copy);
        return h;
      });
      stage.style.visibility = "hidden"; svg.style.visibility = "hidden";
      quake(); sfx.split(); cine.braam(1.5); cine.crack(1.5); buzz([400]);
      void document.body.offsetWidth;   // 시작 위치를 먼저 그리게 한 뒤 움직임
      halves[0].style.translate = "-22vw 0"; halves[0].style.rotate = "-2deg";
      halves[1].style.translate = "22vw 0";  halves[1].style.rotate = "2deg";
      abyss.querySelector(".beam").classList.add("on");
    });

    /* ---------- 3막: 강림 ---------- */
    let g;
    at(8400, () => {                                                                 // 천천히 올라옴 + 합창
      g = div("gold-btn", "누르지<br>마시오");
      sfx.choir(4.2); cine.rumble(1.6, .6);
      void g.offsetWidth; g.classList.add("peek");
    });
    at(10000, () => {                                                                // 확! 착지
      g.classList.add("rise"); sfx.rise();
      at(450, () => {
        quake(); cine.braam(1.2); buzz([300]);
        burst(W / 2, H / 2, ["#f6c22b", "#fff6c8", "#d49a00", "#1a1a1a"], 140, [4, 13], 6, [50, 100]);
      });
    });
    at(10800, () => { div("gold-name", "최초의 버튼"); sfx.press(); });
    at(11400, () => { div("gold-say", "…네가 나를 깨웠구나"); sfx.wake(); });
    at(15300, () => {                                                                // 음성(3.7초)이 끝나면 결과 공개: 전설 도장·폭죽·인증서
      layers.filter((el) => /gold-(say|name)/.test(el.className)).forEach((el) => el.remove());
      res();
    });

    /* ---------- 정리: 황금 버튼이 사라지고 화면이 닫힘 ---------- */
    at(16600, () => {
      g.classList.add("leave");
      halves.forEach((h) => { h.classList.add("closing"); h.style.translate = "0 0"; h.style.rotate = "0deg"; });
      at(330, () => { cine.braam(.7); shake(); });
      at(450, () => {
        layers.forEach((el) => el.remove());
        stage.style.visibility = "";
        screws.forEach((sc) => sc.getAnimations().forEach((an) => an.cancel()));
        btn.innerHTML = "누르지<br>마시오";
        document.body.classList.remove("quake", "tremor");
      });
    });
  });
}

// 신화: LED 오작동 → 화면이 브라운관처럼 꺼짐 → 정적 → 고장난 채로 켜짐
function mythicIntro() {
  return new Promise((res) => {
    const pal = ["#c2185b", "#00e5ff", "#76ff03", "#ffffff", "#ff1744"];
    btn.innerHTML = "?<br>?"; setHint("ERR…");
    sfx.mythicIntro(); buzz([20, 30, 20, 30, 20, 30, 20, 30, 400]);
    const t = setInterval(() => {
      ledsOff();
      for (let k = 0; k < 5; k++) { const l = pick(leds); l.style.setProperty("--lc", pick(pal)); l.classList.add("on"); }
      if (Math.random() < .3) shake();
    }, 55);
    later(() => { clearInterval(t); ledsOff(); $("#crt").classList.add("on"); sfx.crtOff(); }, 1000);
    later(() => { $("#crt").classList.remove("on"); btn.innerHTML = "누르지<br>마시오"; res(); }, 2500);
  });
}

/* ---- 폭죽: canvas-confetti 라이브러리 사용 (없으면 직접 그림) ---- */
function fireworks(times, colors, at) {
  for (let i = 0; i < times; i++) {
    setTimeout(() => {
      const x = at ? at.x : rand(.15, .85), y = at ? at.y : rand(.15, .5);
      if (window.confetti) confetti({ particleCount: at && at.small ? 30 : 80, spread: 360, startVelocity: at && at.small ? 18 : 32, ticks: 90, origin: { x, y }, colors, shapes: ["square"], scalar: 1.1 });
      else burst(x * innerWidth, y * innerHeight, colors);
    }, i * 260);
  }
}
const cv = $("#fx"), ctx = cv.getContext("2d");
let parts = [];
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
resize(); addEventListener("resize", resize);
let ticking = false;
function burst(x, y, colors, n = 70, speed = [2, 8], size = 5, life = [50, 90]) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(speed[0], speed[1]);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: rand(life[0], life[1]), c: pick(colors), s: size });
  }
  if (!ticking) { ticking = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life-- > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.98;
    ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
  }
  if (parts.length) requestAnimationFrame(tick);
  else { ctx.clearRect(0, 0, innerWidth, innerHeight); ticking = false; }
}

function legendary() {
  const gold = ["#d49a00", "#f6c22b", "#1a1a1a", "#e03a1e", "#ffffff"];
  document.body.classList.add("festival");
  stamp("전설", "var(--legend)");
  fireworks(12, gold);
  if (window.confetti) {
    const end = Date.now() + 2500;
    (function side() {
      confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: .8 }, colors: gold });
      confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: .8 }, colors: gold });
      if (Date.now() < end) requestAnimationFrame(side);
    })();
  }
  emojiRain("👑", 15);
  setTimeout(() => showCert({
    grade: "legend", title: "당신은<br>1,000명 중 1명", seal: "전설<br>인증",
  }), 2100);
}

function mythic() {
  // 1) 화면이 고장난 척 → 2) 암전 → 3) 인증서
  document.body.classList.add("glitch");
  setHint("ERR0R: 버튼이 현실을 벗어났습니다");
  setTimeout(() => {
    document.body.classList.remove("glitch");
    document.body.classList.add("void");
    stamp("신화", "var(--mythic)");
    fireworks(16, ["#c2185b", "#ff5fa2", "#ffffff", "#1a1a1a", "#f6c22b"]);
    emojiRain("🌀", 20); emojiRain("💎", 15);
  }, 1500);
  setTimeout(() => showCert({
    grade: "mythic", title: "당신은<br>10,000명 중 1명", seal: "신화<br>인증",
  }), 2900);
}

// 전설·신화 공용 인증서 카드
function showCert({ grade, title, seal }) {
  const sheet = $("#legend .sheet");
  sheet.style.setProperty("--c", GRADES[grade].color);
  $("#certKicker").textContent = `CERTIFICATE · ${GRADES[grade].label} 등급`;
  $("#certTitle").innerHTML = title;
  $("#certSeal").innerHTML = seal;
  $("#legendStat").innerHTML =
    `<b>${save.count.toLocaleString()}</b>번째 누름에서<br>확률 ${CHANCE[grade]}%를 뚫었습니다.<br>스크린샷으로 남겨두세요.`;
  $("#legend").classList.add("open");
}
$("#legendClose").onclick = () => {
  $("#legend").classList.remove("open");
  document.body.classList.remove("festival", "void");
  if (pendingMilestone) { const n = pendingMilestone; pendingMilestone = 0; later(() => celebrate(n), 300); }
};

/* =========================================================
   🎲 뽑기 로직
   ========================================================= */
function rollGrade() {
  if (TEST_GRADE && GRADES[TEST_GRADE]) return TEST_GRADE;
  const total = Object.values(CHANCE).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const [g, w] of Object.entries(CHANCE)) { if ((r -= w) < 0) return g; }
  return "common";
}

// 레어 이상은 LED 룰렛이 돈 뒤에 결과 공개 (밀리초)
const SUSPENSE = { rare: 500, epic: 800, unique: 1100, legend: 1300, mythic: 1300 };
const HOT_GRADES = ["rare", "epic", "unique", "legend", "mythic"];

// 🎉 이 횟수를 돌파하면 축하 폭죽 + 버튼 한마디
const MILESTONES = {
  10: "벌써 10번… 말 안 듣는구나",
  30: "30번. 슬슬 중독이지?",
  50: "50번째. 이제 좀 무섭다",
  100: "100번!! 손가락 괜찮아?",
  200: "200번. 우리 이제 친구야",
  300: "300번… 할 일 없지?",
  500: "500번. 존경합니다",
  777: "777! 오늘 운 좋은 날",
  1000: "1,000번. 당신은 진짜다",
  2000: "2,000번. 버튼도 지쳤어",
  5000: "5,000번. 전설의 손가락",
  10000: "10,000번. 이 버튼은 이제 당신 거야",
};

// 결과는 패널 안에 한 줄로, 기계가 담담하게 기록하듯 출력
let readTimer;
function showResult(ev, isNew, nearMiss) {
  const r = $("#readout"), g = GRADES[ev.grade], hot = HOT_GRADES.includes(ev.grade);
  r.style.setProperty("--c", g.color);
  const text = `${ev.emoji} ${ev.name}`;
  const head = hot ? `<b>[${g.label}]</b> ` : "";
  const tail = (isNew ? ` <span class="new">· 처음 봄</span>` : "") +
               (nearMiss ? `<span class="miss">(전설까지 아깝게 놓침)</span>` : "");
  clearInterval(readTimer);
  let i = 0;
  readTimer = setInterval(() => {   // 한 글자씩 타닥타닥
    r.innerHTML = head + [...text].slice(0, ++i).join("");
    if (i >= [...text].length) { clearInterval(readTimer); r.innerHTML += tail; }
  }, 28);
}
function clearResult() { clearInterval(readTimer); $("#readout").innerHTML = ""; }

// 누를 때마다: 딸깍 소리 + 진동 + 찌그러짐 + 작은 파편
function pressFeel() {
  sfx.press(); buzz(12);
  btn.animate([{ scale: "1" }, { scale: "1.12 .82" }, { scale: ".94 1.08" }, { scale: "1" }], { duration: 340, easing: "ease-out" });
  const r = btn.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * .4, ["#1a1a1a", "#e03a1e", "#f6c22b", "#ffffff"], 10, [2, 5], 4, [20, 40]);
}

// 결과 공개 순간: 등급 색으로 LED·버튼이 빛나고 등급별 효과음
function revealFx(grade) {
  const c = GRADES[grade].color;
  sfx.grade(grade);
  if (!HOT_GRADES.includes(grade)) return; // 일반·고급은 LED 없음
  ledsAll(c, 1500);
  btn.style.setProperty("--gc", c); btn.classList.add("glow");
  later(() => btn.classList.remove("glow"), 1300);
  buzz({ rare: [30, 40, 30], epic: [30, 40, 30, 40, 60], unique: [40, 40, 40, 40, 120], legend: [80, 60, 80, 60, 300], mythic: [100, 50, 100, 50, 500] }[grade]);
}

let pendingMilestone = 0;
function celebrate(n) {
  stamp(`${n.toLocaleString()}번 돌파!`, "var(--red)", true);
  const big = n >= 1000 ? 10 : n >= 100 ? 6 : 3;
  fireworks(big, ["#e03a1e", "#f6c22b", "#1a1a1a", "#ffffff", "#1f5fd6"]);
  sfx.milestone(); buzz([30, 40, 30, 40, 100]);
  later(() => setHint(MILESTONES[n]), 400);
}
function checkMilestone(grade) {
  const n = save.count;
  if (!MILESTONES[n]) return;
  if (TOP_GRADES.includes(grade)) { pendingMilestone = n; return; } // 인증서 닫은 뒤에
  later(() => celebrate(n), ["epic", "unique"].includes(grade) ? 1600 : 250);
}

btn.addEventListener("pointerdown", (e) => {
  if (Date.now() < runawayUntil && e.pointerType !== "mouse" && Math.random() < 0.5) { dodge(); e.preventDefault(); }
});

let busy = false; // 룰렛 도는 동안은 추가 입력 무시
btn.addEventListener("click", () => {
  if (busy) return;
  save.count++;
  persist();
  btn.style.transform = "";   // 이전 크기 변화는 원래대로
  setHint("");
  clearResult();
  pressFeel();
  renderCounter();

  const grade = rollGrade();
  const ev = pick(EVENTS.filter((e) => e.grade === grade));

  // disguise: 룰렛을 다른 등급처럼 돌려서 속이는 이벤트 (진짜 결과는 run 안에서 공개)
  const shown = ev.disguise ? ev.disguise.grade : grade;

  const reveal = () => {
    const isNew = !save.found[ev.id];
    save.found[ev.id] = true;
    persist();
    const running = ev.run({ isNew });
    // 위장 이벤트는 룰렛만 그 등급처럼 돌고, 결과 공개는 run이 직접 함
    if (!ev.disguise) {
      revealFx(grade);
      showResult(ev, isNew, !TOP_GRADES.includes(grade) && Math.random() < NEAR_MISS_CHANCE);
    }
    renderDex();
    // run이 Promise를 돌려주면 끝날 때까지 버튼 잠금
    if (running && running.then) running.finally(() => { busy = false; checkMilestone(grade); });
    else { busy = false; checkMilestone(grade); }
  };

  const wait = (ev.disguise && ev.disguise.wait) || SUSPENSE[shown];
  busy = true;
  if (!wait) return reveal();
  busy = true;
  setHint("두구두구…");
  ledSpin(wait)
    .then(() => grade === "legend" ? legendIntro() : grade === "mythic" ? mythicIntro() : null)
    .then(() => { setHint(""); reveal(); });
});

/* =========================================================
   📖 도감 / 화면 갱신
   ========================================================= */
let prevDigits = "";
function renderCounter() {
  const digits = String(save.count).padStart(5, "0");
  $("#digits").innerHTML = [...digits].map((d, i) =>
    `<span class="${prevDigits && prevDigits[i] !== d ? "flip" : ""}">${d}</span>`).join("");
  prevDigits = digits;
}
function render() { renderCounter(); renderDex(); }
function renderDex() {
  const found = EVENTS.filter((e) => save.found[e.id]).length;
  $("#dexBtn").textContent = `도감 ${found}/${EVENTS.length}`;
  $("#dexProgress").textContent = `발견 ${found} / 전체 ${EVENTS.length}`;
  $("#dexPct").textContent = Math.round(found / EVENTS.length * 100) + "%";
  $("#dexBar").style.width = (found / EVENTS.length * 100) + "%";

  let no = 0;
  $("#dexList").innerHTML = Object.entries(GRADES).map(([g, info]) => {
    const list = EVENTS.filter((e) => e.grade === g);
    const items = list.map((e) => {
      no++;
      const ok = save.found[e.id];
      return `<div class="dex-item ${ok ? "" : "locked"}" data-id="${e.id}" data-no="${no}" role="button" tabindex="0">
        <div class="no">No.${String(no).padStart(2, "0")}</div>
        <div class="em">${ok ? e.emoji : "?"}</div>
        <div class="nm">${ok ? e.name : "???"}</div>
        <div class="ds">${ok ? e.desc : "미발견"}</div>
      </div>`;
    }).join("");
    const got = list.filter((e) => save.found[e.id]).length;
    return `<div class="dex-group" style="--c:${info.color}">
      <h3>${info.label} <small>${got}/${list.length} · 확률 ${CHANCE[g]}%</small></h3>
      <div class="dex-grid">${items}</div></div>`;
  }).join("");
}

function openCard(id, no) {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) return;
  const ok = save.found[e.id];
  const info = GRADES[e.grade];
  const each = CHANCE[e.grade] / EVENTS.filter((x) => x.grade === e.grade).length;
  const pct = (v) => (v >= 1 ? +v.toFixed(2) : +v.toPrecision(2)) + "%";
  const one = Math.round(100 / each).toLocaleString();
  $("#cardNo").textContent = `No.${String(no).padStart(2, "0")}`;
  $("#cardBody").innerHTML = `
    <div class="card-top ${ok ? "" : "locked"}" style="--c:${info.color}">
      <div class="em">${ok ? e.emoji : "?"}</div>
      <h2>${ok ? e.name : "???"}</h2>
      <span class="grade-chip">${info.label}</span>
      <div class="ds">${ok ? e.desc : "아직 발견하지 못한 이벤트"}</div>
    </div>
    <div class="sheet-body">
      <div class="card-detail">
        <p>${ok ? (e.detail || e.desc) : "버튼을 계속 누르다 보면 언젠가 만날 수 있다."}</p>
      </div>
      <div class="card-meta">
        확률 ${pct(each)} (약 ${one}번에 1번) · ${info.label} 등급 ${CHANCE[e.grade]}%
      </div>
    </div>`;
  $("#card").classList.add("open");
}
$("#dexList").addEventListener("click", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (item) openCard(item.dataset.id, +item.dataset.no);
});
$("#dexList").addEventListener("keydown", (ev) => {
  const item = ev.target.closest(".dex-item");
  if (item && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openCard(item.dataset.id, +item.dataset.no); }
});
$("#cardClose").onclick = () => $("#card").classList.remove("open");
$("#card").addEventListener("click", (ev) => { if (ev.target.id === "card") $("#card").classList.remove("open"); });
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $("#card").classList.remove("open"); });

$("#dexBtn").onclick = () => $("#dex").classList.add("open");
$("#dexClose").onclick = () => $("#dex").classList.remove("open");
$("#resetBtn").onclick = () => {
  if (confirm("누른 횟수와 도감을 전부 지울까요?")) { save = { count: 0, found: {} }; persist(); render(); }
};

if (TEST_GRADE) setHint(`[테스트 모드: ${TEST_GRADE}]`);
render();
