"""전설 20초 연출 두 편의 소리 만들기 → assets/sfx/myth/legend_gold.mp3, legend_hand.mp3
   실행: python3 tools/legend-sound.py [gold|hand]   (numpy, scipy, ffmpeg 필요)
   js/legend-gold.js, js/legend-hand.js의 시각과 짝이 맞아야 함.
   재료: 코드 합성 + assets/의 기존 효과음. 멜로디 있는 배경음악은 쓰지 않음 (화음은 울림으로만)."""
import os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 44100
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
low = lambda x, f: sosfilt(butter(2, f, fs=SR, output="sos"), x, axis=0)
noise = lambda d: rng.standard_normal(int(d * SR))
sweep = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)


def load(name, rate=1.0, skip=0.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ROOT}/{name}.mp3", "-f", "f32le", "-ac", "2", "-ar", str(int(SR / rate)), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)[int(skip * SR):]


class Mix:
    def __init__(s, dur):
        s.n, s.dur = int(SR * dur), dur
        s.dry, s.wet = np.zeros((s.n, 2)), np.zeros((s.n, 2))

    def put(s, x, t, vol=1.0, pan=0.0, send=0.3):
        if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.2
        i = int(t * SR)
        if i < 0: x, i = x[-i:], 0
        x = x[: s.n - i]
        s.dry[i:i + len(x)] += x * vol; s.wet[i:i + len(x)] += x * vol * send

    def end(s, x, t, vol=1.0, send=0.3): s.put(x, t - len(x) / SR, vol, 0, send)      # 끝나는 시각에 맞춰 놓기

    # silent: (a, b) 사이는 울림까지 완전히 끊음
    def save(s, name, silent=None):
        L = int(3.0 * SR); ir = rng.standard_normal((L, 2)) * (np.exp(-T(3) * 2.0) * np.clip(T(3) / .02, 0, 1))[:, None]
        ir = low(ir, 5400) - low(ir, 150); ir /= np.sqrt((ir ** 2).sum(0)); tt = T(s.dur)[: s.n]
        if silent:
            a, b = silent; w1 = s.wet.copy(); w1[int(a * SR):] = 0
            gate = (1 - ss(a - .05, a + .12, tt) * (tt < b))[:, None]
            rv = fftconvolve(w1, ir, axes=0)[: s.n] * (1 - ss(a, a + .25, tt))[:, None] + fftconvolve(s.wet - w1, ir, axes=0)[: s.n]; mix = s.dry * gate + rv * .5
        else: mix = s.dry + fftconvolve(s.wet, ir, axes=0)[: s.n] * .5
        mix = mix - low(mix, 28); mix -= .38 * low(mix, 130)                               # 저음을 덜어 타격음이 또렷하게
        env = np.maximum(np.abs(mix).max(1), 1e-6); k = int(.006 * SR)                      # 부드러운 리미터
        g = np.minimum(1, .80 / maximum_filter1d(env, k * 2)); g = uniform_filter1d(np.minimum(g, uniform_filter1d(g, int(.09 * SR))), k)
        mix = np.tanh(mix * g[:, None] * 1.05) * np.clip((s.dur - .05 - tt) / .4, 0, 1)[:, None]
        out = f"{ROOT}/sfx/myth/{name}.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "volume=-1dB", "-b:a", "112k", out], input=mix.astype(np.float32).tobytes(), check=True)
        lv = [np.sqrt((mix[int(i * .5 * SR):int((i + 1) * .5 * SR)] ** 2).mean()) for i in range(int(s.dur * 2))]
        print(name, os.path.getsize(out) // 1024, "KB  0.5초마다 크기(dB):", " ".join(f"{20 * np.log10(v + 1e-6):.0f}" for v in lv))


def boom(d=2.6, f0=95, f1=30):
    t = T(d); x = sweep(f1 + (f0 - f1) * np.exp(-t * 7)) * np.exp(-t * 1.9)
    x += np.tanh(3 * sweep(2 * f1 + (2.4 * f0 - 2 * f1) * np.exp(-t * 9))) * np.exp(-t * 5) * .35       # 폰 스피커에서도 들리는 중음
    return x + low(noise(d), 1400) * np.exp(-t * 7) * .9


def gong(base, d=4.0, k=1.0):
    t = T(d); x = np.zeros_like(t)
    for r, a, q in [(1, 1, .9), (1.48, .8, 1.2), (2.09, .7, 1.6), (2.56, .5, 2), (3.4, .4, 2.8), (4.27, .3, 4), (5.9, .2, 6)]:
        for det in (-.0016, .0019): x += a * .5 * np.sin(2 * np.pi * base * r * (1 + det) * t + rng.uniform(0, 6)) * np.exp(-t * q * k) * np.clip(t / (.004 + .02 * (r > 2)), 0, 1)
    return (x + filt(noise(d), 900, 5000) * np.exp(-t * 40) * .8) * .35


def pad(freqs, d, a, r, bright=1400):
    t = T(d); out = np.zeros((len(t), 2))
    for f in freqs:
        for c in range(2):
            for cents in (-9, -3, 4, 10):
                ff = f * 2 ** ((cents + rng.uniform(-2, 2)) / 1200)
                ph = rng.uniform(0, 1) + ff * t + .0016 * ff / 5 * np.sin(2 * np.pi * (4.6 + rng.uniform(-.5, .5)) * t); out[:, c] += 2 * (ph % 1) - 1
    out = low(low(out, bright), bright * 1.6) / (len(freqs) * 2.2)
    return out * (np.clip(t / a, 0, 1) ** 1.6 * np.clip((d - t) / r, 0, 1) ** 1.3)[:, None]


def glug(f, d=.16):
    """끈적한 액체 방울: 아래에서 위로 튀는 음"""
    t = T(d); return sweep(f * (1 + 1.5 * (t / d) ** 2)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5


def heart(m, t, v):
    for d, g in ((0, 1), (.2, .65)):
        x = T(.5); m.put((sweep(38 + 60 * np.exp(-x * 26)) + .45 * np.tanh(2 * sweep(90 + 110 * np.exp(-x * 30))) * np.exp(-x * 9)) * np.exp(-x * 9), t + d, v * g, send=.25)


def gold():
    m = Mix(21.2); put = m.put
    put(load("sfx/myth/drone")[: int(4.8 * SR)] * ss(0, 1.2, T(4.8))[:, None], 0, .42)
    for i in range(16): put(filt(noise(.03), 1500, 6000) * np.exp(-T(.03) * 160), .12 + i * .045, .35, (i % 5 - 2) / 3, .2)     # LED가 하나씩 꺼짐
    for i, t in enumerate((.9, 1.8, 2.7)):                                                                                       # 땅이 갈라짐
        put(load(f"legend-crack-{i + 1}"), t, .75 + .15 * i, send=.4); put(boom(2, 85 + 10 * i, 30), t, .55 + .18 * i, send=.35)
        h = noise(.9); put(filt(h, 1800, 8000) * ss(0, .05, T(.9)) * np.exp(-T(.9) * 4), t + .05, .10 + .03 * i, (-.4, .4, 0)[i], .5)     # 뜨거운 김
    for _ in range(80): u = rng.beta(2.6, 1.2); put(glug(rng.uniform(70, 260), rng.uniform(.09, .24)), 1.1 + u * 3.7, rng.uniform(.10, .30), rng.uniform(-.8, .8), .35)
    t = T(3.0); put(filt(noise(3.0), 70, 700) * (t / 3) ** 1.8 * np.clip((3 - t) / .5, 0, 1), 2.0, .85, -.2, .3); put(filt(noise(3.0), 90, 1100) * (t / 3) ** 2 * np.clip((3 - t) / .5, 0, 1), 2.0, .6, .3, .3)
    # 황금 바다
    put(load("sfx/myth/whoosh_long"), 4.3, .55, send=.5); put(load("sfx/myth/space_hum")[: int(4.6 * SR)], 4.7, .26)
    put(pad([55, 82.4, 110, 164.8], 4.4, 1.6, 1.2, 700), 4.7, .30, send=.7); put(load("sfx/myth/sparkle") * .6, 5.0, .35, send=.7)
    t = T(4.4); put(filt(noise(4.4), 120, 520) * (.5 + .5 * np.sin(2 * np.pi * .45 * t)) * np.sin(np.pi * t / 4.4), 4.6, .40, send=.4)
    # 부풀다가 솟음
    m.end(load("sfx/myth/rise_drum"), 8.75, .7); t = T(2.0); put(sweep(30 + 34 * (t / 2) ** 2) * (t / 2) ** 2 + .5 * np.tanh(2 * sweep(62 + 90 * (t / 2) ** 2)) * (t / 2) ** 3, 6.8, .55, send=.2)
    put(load("sfx/myth/explosion_far"), 8.75, .85, send=.5); put(load("sfx/myth/boom_wide"), 8.75, .8, send=.5); put(boom(3.4, 110, 27), 8.75, .9, send=.4)
    t = T(4.2); pour = np.clip(t / .25, 0, 1) * np.exp(-np.maximum(t - 1.6, 0) * 1.15)                                              # 금이 쏟아져 내림
    for p, lo, hi, v in ((-.5, 110, 900, .55), (.5, 140, 1300, .5), (0, 700, 3600, .16)): put(filt(noise(4.2), lo, hi) * pour * (.7 + .3 * np.sin(2 * np.pi * rng.uniform(3, 7) * t)), 8.8, v, p, .35)
    for _ in range(90): u = rng.beta(1.6, 2.0); put(glug(rng.uniform(90, 520), rng.uniform(.06, .2)), 9.0 + u * 3.6, rng.uniform(.08, .24), rng.uniform(-.8, .8), .5)
    t = T(2.7); gr = np.tanh(3 * sweep(44 + 16 * np.sin(t * 2.1) + 9 * t) * (.6 + .4 * np.sin(2 * np.pi * 13 * t))); put(low(gr, 900) * np.sin(np.pi * t / 2.7), 8.9, .32, send=.6)       # 거대한 쇳덩이가 끌려 올라오는 신음
    # 눈을 뜸
    put(gong(65.4, 5.5, .8), 12.0, 1.5, send=.9); put(boom(3, 120, 30), 12.0, 1.0, send=.4); put(load("sfx/myth/braam", skip=.6), 12.0, .55, send=.6)
    for i in range(16): put(gong(520 + 46 * i, .5, 6), 12.02 + i * .034, .22, np.sin(i * .8) * .8, .7)
    put(pad([65.4, 98, 130.8, 196, 261.6, 329.6, 392], 3.4, .25, 2.2, 2100), 12.0, .75, send=.8)
    t = T(1.9); put(filt(noise(1.9), 180, 1600) * np.sin(np.pi * np.clip(t / 1.9, 0, 1) ** .6) ** 2, 12.1, .55, send=.4)
    put(load("sfx/myth/sparkle"), 12.8, .30, send=.7)
    # 대사가 들리도록 바닥만 낮게
    t = T(5.4); put(low(np.tanh(2 * sweep(65.4 + 0 * t)), 400) * np.clip(t / .8, 0, 1) * np.clip((5.4 - t) / .7, 0, 1) * (.8 + .2 * np.sin(2 * np.pi * 5 * t)), 12.9, .16, send=.3)
    # 다시 잠 (불이 꺼지는 한숨 → 가라앉음)
    t = T(1.3); yawn = filt(noise(1.3), 260, 1100) * np.sin(np.pi * (t / 1.3) ** .7) ** 1.4; put(yawn, 17.65, .42, send=.7)
    put(np.tanh(1.6 * sweep(150 * 2 ** (-t * 1.35))) * np.sin(np.pi * (t / 1.3) ** .6), 17.65, .26, send=.6)
    for i in range(16): put(gong(1180 - 46 * i, .3, 9), 17.75 + i * .05, .10, np.sin(i * .8) * .8, .5)
    t = T(1.1); put(filt(noise(1.1), 90, 800) * np.sin(np.pi * t / 1.1), 17.95, .7, send=.35)
    put(boom(1.4, 70, 34), 18.85, .75, send=.4)
    for i in range(26): put(glug(rng.uniform(80, 300), .15), 18.3 + rng.beta(2, 1.5) * 1.2, rng.uniform(.12, .3), rng.uniform(-.7, .7), .45)
    t = T(1.25); put(filt(noise(1.25), 200, 2600) * (1 - t / 1.25) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * (9 + 12 * t) * t)), 19.2, .42, send=.2)           # 배수구로 빠지듯
    for i in range(14): put(glug(150 + 32 * i, .07), 19.35 + 1.0 * (i / 14) ** .8, .26, (-.3, .3)[i % 2], .25)
    put(gong(1318, .9, 3), 20.5, .16, send=.5)
    m.save("legend_gold")


def hand():
    m = Mix(21.0); put = m.put
    put(load("sfx/myth/drone")[: int(4.8 * SR)] * ss(0, 1.5, T(4.8))[:, None], 0, .30)
    def breath(t0, d, v, lo, hi, out=True):                                                                                       # 귀 바로 옆 숨소리
        t = T(d); e = np.sin(np.pi * (t / d) ** (.55 if out else 1.5)) ** 1.3; x = noise(d); y = noise(d)
        put(filt(x, lo, hi) * e + filt(x, 1000, 1350) * e * .7, t0, v, -.35, .12); put(filt(y, lo, hi) * e + filt(y, 1050, 1400) * e * .7, t0, v, .35, .12)
        if out: put(low(noise(d), 180) * e * 1.6, t0, v, 0, .05)
    breath(.05, .6, .16, 1400, 5200, False); breath(.7, 1.35, .50, 350, 2600); breath(2.0, .5, .20, 1400, 5200, False); breath(2.5, 1.6, .62, 300, 2800)
    # 강하
    put(load("sfx/myth/boom_wide"), 4.45, .5, send=.6); put(load("sfx/myth/thunder_far"), 4.6, .5, send=.4)
    d = 5.4; t = T(d); u = t / d; e = np.clip(t / 1.0, 0, 1) * (.25 + .75 * u ** 2)
    put(filt(noise(d), 60, 420) * e, 4.5, .75, -.3, .2); put(filt(noise(d), 60, 520) * e, 4.5, .75, .3, .2)
    put((sweep(34 + 26 * u ** 2) + .45 * np.tanh(2.5 * sweep(70 + 70 * u ** 2))) * e, 4.5, .40, send=.2)
    put(pad([138.6, 146.8, 207.6, 220], d, 3.0, .05, 1500) * (u ** 2)[:, None], 4.5, .55, send=.6)                                  # 조여 오는 불협화음
    put(load("sfx/myth/whoosh_deep"), 5.2, .5, -.3); put(load("sfx/myth/whoosh_deep", .8), 7.0, .55, .3)
    for i, b in enumerate((6.6, 7.7, 8.6, 9.3, 9.8)): heart(m, b, .55 + .09 * i)
    m.end(load("sfx/myth/rise_drum"), 9.95, .55)
    # 9.95~10.9 완전한 정적 → 꾹!
    put(load("sfx/myth/glass_break"), 10.9, 1.25, send=.5); put(load("sfx/myth/glass_break", .7), 10.93, .8, -.4, .5); put(load("legend-crack-3"), 10.9, .8, send=.4)
    put(boom(3.4, 135, 27), 10.9, 1.3, send=.45); put(load("sfx/myth/braam", skip=.6), 10.9, .75, send=.6); put(load("sfx/myth/boom_wide"), 10.9, .9, send=.5)
    for _ in range(70):                                                                                                           # 떨어지는 유리 조각
        x = T(.25); f = rng.uniform(2400, 7600); q = rng.beta(1.2, 3); put((np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 1.57 * x)) * np.exp(-x * rng.uniform(18, 50)), 11.05 + q * 2.6, rng.uniform(.02, .10), rng.uniform(-.9, .9), .6)
    put(load("legend-crack-1", 1.5), 11.95, .5, .4, .3); put(load("legend-crack-2", 1.7), 12.95, .55, -.4, .3)                    # 눌린 채로 금이 더 감
    t = T(2.4); put(low(np.tanh(2 * sweep(48 + 6 * np.sin(t * 9))), 500) * np.sin(np.pi * t / 2.4), 11.2, .26, send=.3)
    put(load("sfx/myth/whoosh_deep"), 13.5, .9, send=.4); t = T(.35); put(filt(noise(.35), 500, 3000) * (t / .35) ** 3, 13.3, .35, send=.2); put(glug(190, .12), 13.64, .5, send=.3)
    # 지문 대조
    t = T(1.1); put((np.sin(2 * np.pi * 620 * t) * .4 + filt(noise(1.1), 2500, 6000) * .5) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 34 * t))) * np.sin(np.pi * t / 1.1) ** .5, 15.0, .13, send=.4)
    put(low(np.tanh(sweep(92 + 0 * T(2.4))), 500) * np.sin(np.pi * T(2.4) / 2.4), 14.9, .22, send=.3)
    for i in range(9): x = T(.07); put(np.sin(2 * np.pi * (1300 + 90 * i) * x) * np.exp(-x * 55), 15.42 + i * .1, .26, (i % 3 - 1) * .5, .5)
    x = T(.02)
    for i in range(26): put(filt(noise(.02), 2500, 9000) * np.exp(-x * 260), 15.3 + 1.95 * (i / 26) ** 1.3, .22, .3, .15)
    t = T(1.2); put(filt(noise(1.2), 300, 2600) * (t / 1.2) ** 2.4, 16.1, .5, send=.2); put(sweep(110 * 2 ** (t * 1.7)) * (t / 1.2) ** 2.5, 16.1, .28, send=.2)
    put(load("sfx/myth/boom_short"), 17.3, 1.0, send=.5); put(boom(2.6, 120, 28), 17.3, 1.05, send=.5); put(gong(73.4, 3, 1.3), 17.3, .8, send=.8); put(pad([73.4, 110, 174.6, 220], 1.9, .05, 1.4, 1700), 17.3, .5, send=.7)
    t = T(.75); put(filt(noise(.75), 400, 4200) * (t / .75) ** 2.5, 18.65, .34, send=.1); put(boom(.5, 120, 60), 19.4, .3, send=.1)
    put(load("sfx/squeak"), 19.55, .55, send=.1); put(load("sfx/squeak", 1.18), 19.85, .5, send=.1)                                # 뽀득뽀득
    m.save("legend_hand", silent=(9.95, 10.88))


for f in (gold, hand):
    if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
