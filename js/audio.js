// 효과음: 마스터·리미터, 합성음(tone·noise·cine·sfx), 전설용 음원 파일, 소리 켜기/끄기 버튼, 진동(buzz)
// 필요: tools.js($)  ·  다음에 불러오는 sounds.js가 sfx 일부를 파일 재생으로 바꿔 끼움

/* =========================================================
   🔊 효과음 (파일 없이 브라우저가 직접 합성)
   ========================================================= */
const SOUND_KEY = "mystery-button-sound";
let muted = false;
try { muted = localStorage.getItem(SOUND_KEY) === "off"; } catch (e) {}
let actx, master;
const TOUCH_DEV = matchMedia("(pointer: coarse)").matches;   // 폰·태블릿: 작은 스피커는 저음이 거의 안 들림 → 중음 겹쳐 쌓음
function ac() {
  if (!actx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    // 폰은 스피커가 작아 같은 소리도 작게 들림 → 마스터를 키움 (아래 리미터가 찢어짐을 막음)
    const phone = TOUCH_DEV;
    try { if (navigator.audioSession) navigator.audioSession.type = muted ? "ambient" : "playback"; } catch (e) {}   // iOS: 무음 스위치·벨소리 볼륨 대신 미디어 볼륨으로 재생
    actx = new C(); master = actx.createGain(); master.gain.value = phone ? .95 : .6;
    // 리미터: 큰 소리가 겹쳐도 찢어지지 않게 꼭대기만 눌러줌
    const lim = actx.createDynamicsCompressor();
    lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25;
    master.connect(lim).connect(actx.destination); master.lim = lim;
  }
  if (actx.state !== "running" && actx.state !== "closed") actx.resume();   // iOS는 잠금·전화 뒤 "interrupted"가 됨
  return actx;
}
// 아이폰 무음 스위치를 켜도 소리 나게. iOS 16.4+는 audioSession을 "playback"으로 두면 미디어 채널로 나감.
// 그보다 옛 iOS만 소리 없는 <audio>를 계속 틀어 같은 효과를 냄 (잠금 화면 재생 위젯이 뜨므로 꼭 필요할 때만).
// 게임 안에서 소리를 끄면 "ambient"로 내려 다른 앱 음악을 끊지 않음. 첫 터치·소리 버튼 때 맞춤, 탭을 숨기면 멈춤.
const IOS_DEV = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let iosKeepAlive = null;
function iosMediaChannel() {
  if (!IOS_DEV || document.hidden) return;
  if (navigator.audioSession) {
    try { navigator.audioSession.type = muted ? "ambient" : "playback"; } catch (e) {}
    return;
  }
  if (muted) { if (iosKeepAlive) iosKeepAlive.pause(); return; }
  if (!iosKeepAlive) {
    // 0.5초짜리 무음 WAV(8kHz·8bit)를 코드로 만들어 씀 (파일 불러오기 없음 → file://에서도 동작)
    const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); b.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, "data"); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
    iosKeepAlive = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/wav" })));
    iosKeepAlive.loop = true; iosKeepAlive.setAttribute("playsinline", ""); iosKeepAlive.setAttribute("x-webkit-airplay", "deny");
  }
  if (iosKeepAlive.paused) iosKeepAlive.play().catch(() => {});
}
["touchend", "pointerdown", "keydown"].forEach((t) => addEventListener(t, iosMediaChannel, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => { if (document.hidden && iosKeepAlive) iosKeepAlive.pause(); });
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
      if (TOUCH_DEV) {   // 폰 스피커용: 저음 위에 '툭' 하는 중음을 얹음
        const o2 = a.createOscillator(), g2 = a.createGain();
        o2.type = "triangle"; o2.frequency.setValueAtTime(i ? 150 : 175, t); o2.frequency.exponentialRampToValueAtTime(70, t + .16);
        g2.gain.setValueAtTime(.0001, t); g2.gain.exponentialRampToValueAtTime(i ? .3 : .42, t + .01); g2.gain.exponentialRampToValueAtTime(.0001, t + .2);
        o2.connect(g2).connect(master); o2.start(t); o2.stop(t + .22);
      }
    });
  },
  // 폭발 직전 차오르는 소리 (폰에서도 들리는 중·고음 위주): 위로 쓸어 올라가는 잡음 + 음정
  riser(dur = 3.6, vol = 1) {
    if (muted) return; const a = ac(); if (!a) return;
    const k = TOUCH_DEV ? 1 : .45;
    noiseF(dur, { type: "bandpass", freq: 300, to: 5200, vol: .32 * k * vol });
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(1500, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09 * k * vol, t + dur * .9); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .05);
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(5000, t + dur);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + dur + .1);
  },
  // 비상 사이렌: 왼쪽엔 치솟았다가 "요요요" 미친 듯 떠는 옐프, 오른쪽엔 "삐뽀삐뽀" 하이-로,
  // 위에는 다급한 경보 비프까지 겹쳐 정신없게. 반환값.stop()으로 끔(음이 떨어지며 꺼짐)
  siren() {
    if (muted) return { stop() {} }; const a = ac(); if (!a) return { stop() {} };
    const t = a.currentTime, total = 10;
    const out = a.createGain(), f = a.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 3200;
    out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(.13, t + .25);
    f.connect(out); toRoom(out, .9);
    const oscs = [];
    const voice = (type, vol, pan, sched) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; g.gain.value = vol; sched(o.frequency, g.gain);
      o.connect(g);
      if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(f); } else g.connect(f);
      o.start(t); o.stop(t + total); oscs.push(o);
    };
    const yelp = (m) => (fr) => {                                   // 웨일로 치솟았다가 → 빠른 옐프
      fr.setValueAtTime(500 * m, t);
      fr.exponentialRampToValueAtTime(1450 * m, t + .7);
      fr.exponentialRampToValueAtTime(700 * m, t + 1.05);
      for (let s = t + 1.05; s < t + total; s += .17) {
        fr.exponentialRampToValueAtTime(1500 * m, s + .12);
        fr.exponentialRampToValueAtTime(700 * m, s + .17);
      }
    };
    voice("sawtooth", .45, -.55, yelp(1));
    voice("square", .16, -.55, yelp(1.007));
    voice("square", .28, .6, (fr) => {                            // 다른 차: 삐-뽀-삐-뽀
      for (let k = 0, s = t; s < t + total; k++, s += .3) fr.setValueAtTime(k % 2 ? 660 : 880, s);
    });
    voice("square", .12, 0, (fr, g) => {                          // 경보 비프: 삐삐삐삐
      fr.setValueAtTime(2100, t); g.setValueAtTime(0, t);
      for (let s = t + .6; s < t + total; s += .14) { g.setValueAtTime(.12, s); g.setValueAtTime(0, s + .07); }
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
  // 묵직한 "쿵" 충격음: 초저음 낙하 + 타격 잡음, 큰 잔향 ("브아앙" 금관 화음은 사용자 요청으로 뺌)
  impact(power = 1) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const sub = a.createOscillator(), sg = a.createGain();
    sub.type = "sine"; sub.frequency.setValueAtTime(70, t); sub.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    sg.gain.setValueAtTime(.5 * Math.min(power, 1.2), t); sg.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
    sub.connect(sg).connect(master); sub.start(t); sub.stop(t + 1.35);
    const n = noiseSrc(.5, t), nf = a.createBiquadFilter(), ng = a.createGain();
    nf.type = "lowpass"; nf.frequency.setValueAtTime(3000, t); nf.frequency.exponentialRampToValueAtTime(200, t + .5);
    ng.gain.setValueAtTime(.4 * power, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .5);
    n.connect(nf).connect(ng); toRoom(ng, .7);
  },
  /* ---- 신화 영화 연출용 ---- */
  // 낮게 깔리는 웅장한 화음 (합창 느낌). notes = 주파수들, 잔향 크게
  drone(dur, notes = [55, 82.4, 110, 164.8], vol = .07) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const out = a.createGain(), f = a.createBiquadFilter();
    f.type = "lowpass"; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + dur * .7);
    out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(vol, t + dur * .35);
    out.gain.setValueAtTime(vol, t + dur * .8); out.gain.exponentialRampToValueAtTime(.0001, t + dur);
    f.connect(out); toRoom(out, 1);
    notes.forEach((fr) => [-7, 7].forEach((cents) => {
      const o = a.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr; o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + dur + .05);
    }));
  },
  // 점점 차오르는 긴장음: 올라가는 잡음 + 음, 끝에서 뚝 끊김 (드롭 직전용)
  riser(dur) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const n = noiseSrc(dur, t), f = a.createBiquadFilter(), g = a.createGain();
    f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + dur * .97); g.gain.setValueAtTime(.0001, t + dur);
    n.connect(f).connect(g); toRoom(g, .5);
    const o = a.createOscillator(), og = a.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + dur);
    og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.06, t + dur * .97); og.gain.setValueAtTime(.0001, t + dur);
    o.connect(og).connect(master); o.start(t); o.stop(t + dur);
  },
  // 천둥: 찢어지는 소리 + 길게 구르는 저음
  thunder(power = 1) {
    if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime;
    const c = noiseSrc(.25, t), cf = a.createBiquadFilter(), cg = a.createGain();
    cf.type = "highpass"; cf.frequency.value = 1200;
    cg.gain.setValueAtTime(.5 * power, t); cg.gain.exponentialRampToValueAtTime(.0001, t + .25);
    c.connect(cf).connect(cg); toRoom(cg, .8);
    const r = noiseSrc(3, t + .05), rf = a.createBiquadFilter(), rg = a.createGain();
    rf.type = "lowpass"; rf.frequency.setValueAtTime(900, t); rf.frequency.exponentialRampToValueAtTime(90, t + 3);
    rg.gain.setValueAtTime(.0001, t); rg.gain.exponentialRampToValueAtTime(.6 * power, t + .12); rg.gain.exponentialRampToValueAtTime(.0001, t + 3);
    r.connect(rf).connect(rg); toRoom(rg, .6);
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
  // 전설 지진 연출용 파일 효과음 (LEGEND_SFX 참고)
  legendCrack(k, vol) { playFile(LEGEND_SFX.crack[k], vol); },   // 금 갈 때 k = 0·1·2
  legendSplit() { playFile(LEGEND_SFX.split, .9); },              // 7.7초 쩍 → 0.9초 앞서 재생
  legendGold() { playFile(LEGEND_SFX.gold, .85); },               // 착지 2.05초 앞서 재생
  legendWake() { playFile(LEGEND_SFX.wake, 1); },                 // "깨어났다" 0.72초 앞서 재생
  // "…네가 나를 깨웠구나" — assets/legend-voice.mp3가 있으면 그 파일, 없으면 브라우저 음성(낮고 느리게)
  wake() {
    if (muted) return;
    const line = LANG === "en" ? "You… woke… me." : "네가… 나를… 깨웠구나.";
    const tts = () => {
      try {
        const u = new SpeechSynthesisUtterance(line);
        u.lang = LANG === "en" ? "en-US" : "ko-KR"; u.pitch = 0.1; u.rate = 0.7; u.volume = 1;
        const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith(LANG === "en" ? "en" : "ko"));
        if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) {}
    };
    if (playBuf("assets/legend-voice.mp3", 1.4)) return;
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
// 전설 지진 연출 효과음: earshot 1.0.0(github.com/Leonxlnx/earshot, MIT — 렌더한 소리는 출처 표기 없이 자유 이용)으로 만듦
//  legend-crack-1~3: break/rock (seed 7)
//  legend-split: impact/suck + thunder/clap + break/rock 을 0.9초 지점의 쩍에 맞춰 섞음
//  legend-gold: pad/strings + sparkle/magic → gong/hit + logo/bloom 을 2.05초 착지에 맞춰 섞음
const sfxFile = (src) => { const au = new Audio(src); au.preload = "auto"; au.dataset.u = src; return au; };
const LEGEND_SFX = {
  crack: [1, 2, 3].map((k) => sfxFile(`assets/legend-crack-${k}.mp3`)),
  split: sfxFile("assets/legend-split.mp3"),
  gold: sfxFile("assets/legend-gold.mp3"),
  wake: sfxFile("assets/legend-wake.mp3"),   // sting/reveal (seed 7): 차오르는 숨 → 0.72초에 낮은 쿵
};
// 전설 음원은 Web Audio로 재생 (폰은 사용자가 누른 지 한참 뒤에 <audio>를 틀면 막혀서 소리가 안 났음)
const FILE_BUF = {};
function fileBuf(url) {
  if (!/^https?:$/.test(location.protocol) || FILE_BUF[url]) return;
  const a = ac(); if (!a) return;
  FILE_BUF[url] = "loading";
  fetch(url).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => a.decodeAudioData(b, ok, no)))
    .then((buf) => { FILE_BUF[url] = buf; }).catch(() => { delete FILE_BUF[url]; });
}
function playBuf(url, vol = 1) {
  const buf = FILE_BUF[url]; if (!buf || buf === "loading") return false;
  const a = ac(); if (!a) return false;
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = vol;
  s.connect(g).connect(master); s.start(); return true;
}
function playFile(au, vol = 1) {
  if (muted) return;
  if (au.dataset.u && playBuf(au.dataset.u, vol)) return;
  try { au.currentTime = 0; au.volume = vol; au.play().catch(() => {}); } catch (e) {}
}
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

const soundBtn = $("#soundBtn");
function renderSound() { soundBtn.textContent = muted ? "🔇" : "🔊"; }
soundBtn.onclick = () => { muted = !muted; try { localStorage.setItem(SOUND_KEY, muted ? "off" : "on"); } catch (e) {} renderSound(); iosMediaChannel(); if (!muted) sfx.press(); };
renderSound();

// 전설 음원을 미리 디코딩 (첫 화면이 뜬 뒤에)
later(() => { ["assets/legend-voice.mp3", "assets/legend-wake.mp3", "assets/legend-split.mp3", "assets/legend-gold.mp3",
  "assets/legend-crack-1.mp3", "assets/legend-crack-2.mp3", "assets/legend-crack-3.mp3"].forEach(fileBuf); }, 1500);
