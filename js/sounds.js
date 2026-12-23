/* =========================================================
   🎧 녹음 질감 효과음 (assets/sfx/*.mp3)

   만든 도구: earshot 1.0.0 (MIT, github.com/Leonxlnx/earshot)
     예) earshot make --sound cat/meow --seed 7 --lufs -16 -o assets/sfx/meow.mp3
   earshot은 오디오를 들고 다니지 않고, 퍼블릭 도메인(CC0 1.0) 녹음에서 배운
   숫자 모델로 소리를 새로 계산한다 (원본 녹음: Freesound·BigSoundBank·VCSL 등의 CC0 자료).
   disco.mp3만 earshot으로 만든 드럼·베이스 조각을 120bpm으로 이어 붙인 것.

   file://로 열어도 되도록 fetch 대신 <audio>로 재생한다.
   전설 연출 소리는 assets/sfx/myth/legend_gold.mp3 · legend_hand.mp3 (tools/legend-sound.py로 만듦).
   ========================================================= */
const SFX_FILES = [
  "appear", "babble", "beep", "bg", "bubble", "cheer", "clap", "coin", "creak", "crickets",
  "deflate", "disco", "dodge", "firework", "flip", "glint", "goat", "grow", "hiccup", "knock",
  "meow", "pfft", "popper", "quake", "rain", "rooster", "scratch", "shrink", "sneeze", "spin",
  "squeak", "stamp", "switch", "thud", "typing", "whistle_fall",
  "g_common", "g_uncommon", "g_rare", "g_epic", "g_unique", "g_mythic",
  "m_glitch", "m_off", "m_scramble", "m_drop",
];
/* 재생 방식: http(s)로 열면 Web Audio (미리 디코딩한 버퍼 → 겹쳐 울려도 버벅임 없고, 폰에서도 볼륨이 먹음).
   file://은 fetch가 막히니 예전처럼 <audio>로 재생. 버퍼가 아직 안 불러와졌을 때도 <audio>로 대신 재생. */
const WEB_OK = /^https?:$/.test(location.protocol);
const SFX = {};                       // <audio> (file:// 용)
const KNOWN = new Set(SFX_FILES);
const SFX_BUF = {}, sfxLoading = {};  // 이름 → 디코딩된 버퍼
const sfxUrl = (n) => n.startsWith("my_") ? `assets/sfx/myth/${n.slice(3)}.mp3` : `assets/sfx/${n}.mp3`;
function bufLoad(name) {
  if (!WEB_OK || SFX_BUF[name] || sfxLoading[name]) return;
  const a = ac(); if (!a) return;
  sfxLoading[name] = fetch(sfxUrl(name)).then((r) => r.arrayBuffer())
    .then((b) => new Promise((ok, no) => a.decodeAudioData(b, ok, no)))
    .then((buf) => { SFX_BUF[name] = buf; }).catch(() => { delete sfxLoading[name]; });
}
if (WEB_OK) later(() => SFX_FILES.forEach(bufLoad), 1200);   // 첫 화면이 뜬 뒤에 천천히 디코딩
else for (const n of SFX_FILES) { const a = new Audio(sfxUrl(n)); a.preload = "auto"; SFX[n] = a; }
const sndPlaying = new Set();

// 파일 하나 재생. vol 0~1, at = 몇 ms 뒤에. 반환값.stop()으로 서서히 끔
function snd(name, { vol = 1, at = 0, rate = 1 } = {}) {
  const h = {
    el: null, src: null, gain: null, dead: false,
    stop(fade = 150) {
      this.dead = true;
      if (this.gain) {
        const t = actx.currentTime, g = this.gain.gain;
        g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade / 1000);
        try { this.src.stop(t + fade / 1000 + .03); } catch (e) {}
      } else sndFade(this.el, fade);
    },
  };
  if (muted || !KNOWN.has(name)) return h;
  const go = () => {
    if (h.dead || muted) return;
    const a = WEB_OK && SFX_BUF[name] && ac();
    if (a) {
      const s = a.createBufferSource(), g = a.createGain();
      s.buffer = SFX_BUF[name]; s.playbackRate.value = rate; g.gain.value = Math.max(0, Math.min(1, vol));
      s.connect(g).connect(master);
      s.onended = () => { sndPlaying.delete(h); g.disconnect(); };
      s.start(); h.src = s; h.gain = g; sndPlaying.add(h);
      return;
    }
    if (WEB_OK) bufLoad(name);   // 아직 준비 안 됨: 이번엔 <audio>로, 다음부터 버퍼로
    const el = SFX[name] ? SFX[name].cloneNode() : new Audio(sfxUrl(name));   // 겹쳐 울려도 서로 끊지 않게 매번 복제
    el.volume = Math.max(0, Math.min(1, vol));
    el.playbackRate = rate; el.preservesPitch = false;
    el.onended = () => sndPlaying.delete(h);
    sndPlaying.add(h); h.el = el;
    el.play().catch(() => sndPlaying.delete(h));
  };
  at ? later(go, at) : go();
  return h;
}
function sndFade(a, ms) {
  if (!a) return;
  const step = a.volume / Math.max(1, ms / 30);
  const t = setInterval(() => {
    a.volume = Math.max(0, a.volume - step);
    if (a.volume <= 0) { clearInterval(t); a.pause(); }
  }, 30);
}
function sndStopAll() { [...sndPlaying].forEach((h) => h.stop(0)); sndPlaying.clear(); }

// 소리를 끄면 재생 중인 파일도 바로 멈춤
$("#soundBtn").addEventListener("click", () => { if (muted) sndStopAll(); });

/* ---- 신화 영화 연출 전용 효과음 (assets/sfx/myth/*.mp3, earshot으로 제작) ----
   평소에는 안 불러오고, 신화가 나오는 순간(mythicIntro) 불러옴 → 평소 로딩은 그대로.
   재생: snd("my_braam") 처럼 앞에 my_ */
const MYTH_FILES = [
  "braam", "boom_wide", "boom_short", "sub_fall", "sub_drop", "rise_drum", "riser_tone", "rise_rev",
  "thunder_far", "drone", "space_hum", "heart", "glitch_burst", "glitch_crush", "power_down",
  "explosion_far", "whoosh_long", "whoosh_deep", "glass_break", "magic_cast", "pad_glass", "sparkle",
];
function mythLoad() {
  for (const n of MYTH_FILES) {
    const k = "my_" + n;
    if (KNOWN.has(k)) { bufLoad(k); continue; }
    KNOWN.add(k);
    if (WEB_OK) bufLoad(k);
    else { const a = new Audio(sfxUrl(k)); a.preload = "auto"; a.load(); SFX[k] = a; }
  }
}

/* ---- 등급 공개음·신화 연출음을 파일로 교체 (전설 공개음은 합성음 유지) ---- */
const GRADE_SND = { common: "g_common", uncommon: "g_uncommon", rare: "g_rare", epic: "g_epic", unique: "g_unique", mythic: "g_mythic" };
const synthGrade = sfx.grade;
sfx.grade = (g) => (GRADE_SND[g] ? snd(GRADE_SND[g], { vol: g === "common" ? .5 : .6 }) : synthGrade(g));
sfx.mythicIntro = () => snd("m_glitch");
sfx.crtOff = () => snd("m_off", { vol: .7 });
