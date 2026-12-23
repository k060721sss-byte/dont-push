"""신화 '지구 전원 버튼' 30초 사운드 만들기 → assets/sfx/myth/earth_on.mp3
   실행: python3 tools/earth-on-sound.py   (numpy, scipy, ffmpeg 필요)
   js/earth-on.js의 시각(3.4 / 10.6 / 16.0 / 17.0 / 18.9 / 24.9 / 29.45초)과 짝이 맞아야 함.
   재료: 코드 합성 + assets/sfx/myth의 기존 효과음. 멜로디 없음 (화음은 바닥에 깔리는 울림으로만)."""
import os, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR, DUR = 44100, 30.6
N = int(SR * DUR)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = os.path.join(ROOT, "assets/sfx/myth")
rng = np.random.default_rng(7)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))   # 원음 / 울림으로 보낼 소리


def put(x, t, vol=1.0, pan=0.0, send=0.3):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.2
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: N - i]
    dry[i:i + len(x)] += x * vol
    wet[i:i + len(x)] += x * vol * send


def load(name, rate=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{SFX}/{name}.mp3", "-f", "f32le", "-ac", "2", "-ar", str(int(SR / rate)), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)


T = lambda d: np.arange(int(d * SR)) / SR
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
low = lambda x, f: sosfilt(butter(2, f, fs=SR, output="sos"), x, axis=0)
noise = lambda d: rng.standard_normal(int(d * SR))
sweep = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)


def clank(base, d=2.2, bright=1.0):
    """큰 쇳덩이가 맞물리는 소리: 어긋난 배음 + 타격 잡음"""
    t = T(d); x = np.zeros_like(t)
    for r, a, k in [(1, 1, 2.2), (1.51, .7, 3), (2.33, .6, 4.2), (3.17, .45, 6), (4.61, .35, 9), (6.23, .25, 14), (8.9, .18, 20)]:
        x += a * np.sin(2 * np.pi * base * r * t + rng.uniform(0, 6)) * np.exp(-t * k * 1.3)
    x += filt(noise(d), 1200, 7000) * np.exp(-t * 55) * 1.5 * bright
    x += np.sin(2 * np.pi * (45 * t + 30 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 6) * 1.6
    return x * .3


def boom(d=2.6, f0=95, f1=30):
    t = T(d)
    x = sweep(f1 + (f0 - f1) * np.exp(-t * 7)) * np.exp(-t * 1.9)
    x += np.tanh(3 * sweep(2 * f1 + (2.4 * f0 - 2 * f1) * np.exp(-t * 9))) * np.exp(-t * 5) * .35   # 폰 스피커에서도 들리는 중음
    return x + low(noise(d), 1400) * np.exp(-t * 7) * .9


def pad(freqs, d, a, r, bright=1400):
    """현악·합창 느낌의 바닥 화음: 살짝 어긋난 톱니파를 겹쳐 부드럽게 깎음"""
    t = T(d); out = np.zeros((len(t), 2))
    for f in freqs:
        for c in range(2):
            for cents in (-9, -3, 4, 10):
                ff = f * 2 ** ((cents + rng.uniform(-2, 2)) / 1200); ph = rng.uniform(0, 1) + ff * t + .0016 * ff / 5 * np.sin(2 * np.pi * (4.6 + rng.uniform(-.5, .5)) * t)
                out[:, c] += 2 * (ph % 1) - 1
    out = low(low(out, bright), bright * 1.6) / (len(freqs) * 2.2)
    return out * (np.clip(t / a, 0, 1) ** 1.6 * np.clip((d - t) / r, 0, 1) ** 1.3)[:, None]


# ---------- 1막: 뚜껑 ----------
put(load("drone")[: int(3.6 * SR)] * ss(0, 1.2, T(3.6))[:, None], 0, .5)
for i, t in enumerate((1.2, 1.9, 2.6)):
    put(clank(118 + i * 14, 1.6), t, .95, (-.35, .35, 0)[i], .45)
    n = noise(.35); put(filt(n, 2500, 9000) * np.exp(-T(.35) * 13), t + .05, .10, send=.4)      # 김 빠지는 소리
put(clank(74, 2.2), 3.4, 1.1, send=.6); put(boom(2, 80, 34), 3.4, .55, send=.4)
h = noise(1.3); put(filt(h, 900, 8000) * ss(0, .06, T(1.3)) * np.exp(-T(1.3) * 3.2), 3.42, .20, send=.5)

# ---------- 2막: 추락 (불빛 고리를 지날 때마다 '훙', 점점 빨라져 하나의 음이 됨) ----------
F = lambda s: np.maximum(0, s - .25)
Zf = lambda s: F(s) ** 2 * 1.1 + .62 * F(s) ** 2.85
s = T(7.2); v = 2.2 * F(s) + 1.77 * F(s) ** 1.85; vn = v / v.max()
phase = Zf(s) / 3.0
puls = np.exp(-((phase % 1) - .5) ** 2 * 60)
wind = noise(7.2); w2 = noise(7.2)
air = filt(wind, 120, 700) * .8 + filt(w2, 700, 4200) * vn * .7
put(air * (vn ** .7) * (.35 + .9 * puls), 3.4, .70, -.25, .3)
put(np.roll(air, 900) * (vn ** .7) * (.35 + .9 * np.roll(puls, 1300)), 3.4, .70, .25, .3)
eng = sweep(38 + 60 * vn) + .5 * np.tanh(2.5 * sweep(76 + 190 * vn ** 1.3)) * vn
put(eng * vn ** .6 * (.5 + .5 * puls), 3.4, .30, send=.15)
hi = sweep(260 * 2 ** (vn * 2.1)) + sweep(263 * 2 ** (vn * 2.12)); put(low(hi, 2500) * vn ** 2.4, 3.4, .10, send=.6)
r = load("riser_tone"); put(r, 10.55 - len(r) / SR, .55, send=.3)

# ---------- 3막: 심장 ----------
put(load("braam"), 10.6 - .62, .7, send=.7); put(load("boom_wide"), 10.6, .9, send=.5); put(boom(3.4, 100, 27), 10.6, .6, send=.4)
put(pad([36.7, 73.4, 110], 5.75, 1.0, .35, 420), 10.6, .26, send=.4)
beats = np.arange(np.ceil(10.9 * 1.35), 16 * 1.35) / 1.35
for b in beats:
    for d, g in ((0, 1), (.2, .65)):
        t = T(.5); put((sweep(38 + 60 * np.exp(-t * 26)) + .35 * np.tanh(2 * sweep(90 + 110 * np.exp(-t * 30))) * np.exp(-t * 9)) * np.exp(-t * 9), b + d, .34 * g, send=.25)
for i, (t, f) in enumerate(zip((12.8, 13.5, 14.15, 14.75, 15.3), (62, 70, 78, 88, 104))):          # 고리 5개
    w = load("whoosh_deep"); put(w, t - .5, .45 + .05 * i, (-.5, .5, -.3, .3, 0)[i], .3)
    put(clank(f, 3.2, 1.2), t, 1.5 + .1 * i, (-.4, .4, -.2, .2, 0)[i], .75); put(boom(2, 90, 32), t, .30 + .07 * i, send=.3)
    put(pad([(146.8,), (220,), (293.7,), (349.2,), (440, 587.3)][i], 16.12 - t, .5, .15, 1500 + 300 * i), t, .20 + .02 * i, send=.7)   # 하나 맞물릴 때마다 울림이 한 겹씩
sw = noise(1.0); put(filt(sw, 500, 6000) * T(1.0) ** 3, 15.1, .30, send=.2)
put(load("power_down"), 16.0, .55, send=.1)

# 16.35~17.0 완전한 정적 (아래에서 잘라냄)
# ---------- 4막: 점화 ----------
D2 = 1.9; s = T(D2); v2 = (18 + 62 * s) / 136
ph = (40 + 18 * s + 31 * s * s) / 3; pl = np.exp(-((ph % 1) - .5) ** 2 * 40)
put(load("explosion_far"), 17.0, 1.0, send=.5); put(load("boom_wide"), 17.0, .9, send=.4); put(boom(3, 130, 30), 17.0, 1.1, send=.3)
roar = filt(noise(D2), 90, 900) + filt(noise(D2), 900, 6000) * .55
put(roar * (.45 + .6 * pl) * (.5 + v2), 17.0, .50, -.2, .25); put(np.roll(roar, 700) * (.45 + .6 * pl) * (.5 + v2), 17.0, .50, .2, .25)
put(np.tanh(2 * sweep(55 + 165 * v2 ** 1.4)) * v2, 17.0, .30, send=.3)
put(pad([146.8, 220, 293.7, 440], D2 + .1, .3, .12, 3200), 17.0, .42, send=.5)
r = load("rise_rev"); put(r, 18.9 - len(r) / SR, .7)

# ---------- 5막: 켜짐 ----------
put(boom(4, 80, 26), 18.9, 1.0, send=.6); put(load("whoosh_long"), 18.75, .5, send=.5)
put(load("space_hum")[: int(6 * SR)], 18.9, .28)
put(pad([58.3, 116.5, 174.6, 233.1, 293.7], 3.6, .9, 1.1, 1300), 18.95, .46, send=.7)          # 넓게 열리는 화음
put(pad([65.4, 130.8, 196, 261.6, 329.6, 392], 3.3, 1.1, .9, 1900), 21.7, .52, send=.7)
t = T(5.6)                                                                                     # 빛기둥 웅웅
put((np.tanh(2 * sweep(73.4 + 0 * t)) * .5 + low(noise(5.6), 300) * .5) * (.75 + .25 * np.sin(2 * np.pi * 7 * t)) * np.clip((5.9 - t) / 3, 0, 1), 19.2, .22, send=.2)
for _ in range(900):                                                                           # 도시가 하나씩 켜지는 전기 불꽃
    u = rng.beta(2.2, 1.7); d = rng.uniform(.012, .05); tt = T(d); f = rng.uniform(1600, 6500)
    put((np.sin(2 * np.pi * f * tt) * .6 + rng.standard_normal(len(tt)) * .5) * np.exp(-tt * 130), 19.4 + u * 5.2, rng.uniform(.02, .085), rng.uniform(-.9, .9), .5)
for i in range(26):                                                                            # 스위치가 켜지는 둔탁한 '텅'
    u = (i / 26) ** .75; put(clank(rng.uniform(150, 330), .5, .8), 19.5 + u * 4.8, .10 + .07 * u, rng.uniform(-.8, .8), .7)
for i in range(7):                                                                             # 고리가 도는 바람 소리, 점점 빨라짐
    c = 22.4 + 2.35 * (i / 7) ** .75; d = .75 - i * .06; tt = T(d); put(filt(noise(d), 180 + 60 * i, 1500 + 350 * i) * np.sin(np.pi * tt / d) ** 2, c, .30 + .03 * i, (-.7, .7)[i % 2], .35)
r = load("rise_drum"); put(r, 24.85 - len(r) / SR, .55)
put(load("braam"), 24.9 - .62, .75, send=.6); put(load("boom_wide"), 24.9, .9, send=.5); put(boom(4, 110, 28), 24.9, 1.1, send=.5); put(clank(73, 3.5, 1.3), 24.9, 1.2, send=.9)
put(pad([36.7, 73.4, 146.8, 220, 293.7, 370, 440, 587.3], 3.9, .12, 2.2, 2300), 24.9, .80, send=.8)   # 지구, 켜짐
# 버튼으로 돌아옴
sh = noise(1.05); tt = T(1.05); put(filt(sh, 400, 5000) * (tt / 1.05) ** 3, 28.4, .30, send=.1)
put(sweep(220 * 2 ** (tt * 1.6)) * (tt / 1.05) ** 3, 28.4, .10, send=.1)
tt = T(.06); ck = filt(rng.standard_normal(len(tt)), 1500, 8000) * np.exp(-tt * 160)
put(ck, 29.45, 1.1, send=.08); put(ck[::-1] * .4 + ck * .5, 29.53, .6, send=.08); tt = T(.22); put(sweep(70 + 140 * np.exp(-tt * 40)) * np.exp(-tt * 20), 29.45, .7, send=.05)

# ---------- 울림 + 정적 + 마무리 ----------
L = int(3.4 * SR); ir = rng.standard_normal((L, 2)) * (np.exp(-T(3.4) * 1.9) * np.clip(T(3.4) / .02, 0, 1))[:, None]
ir = low(ir, 5200) - low(ir, 140); ir /= np.sqrt((ir ** 2).sum(0))
gate = lambda x, a, b, f: x * (1 - ss(a, a + f, T(DUR)[:N]) * (T(DUR)[:N] < b))[:, None]
W1 = wet.copy(); W1[int(16.9 * SR):] = 0; W2 = wet - W1                    # 정적 앞의 울림이 뒤로 새지 않게 둘로 나눔
rv = gate(fftconvolve(W1, ir, axes=0)[:N], 15.95, 99, .4) + fftconvolve(W2, ir, axes=0)[:N]
mix = gate(dry, 16.05, 16.98, .3) + rv * .55
mix = mix - low(mix, 28)
mix -= .38 * low(mix, 130)                                              # 저음을 조금 덜어 타격음이 또렷하게
env = np.maximum(np.abs(mix).max(1), 1e-6)                                # 부드러운 리미터
k = int(.006 * SR)
g = np.minimum(1, .80 / maximum_filter1d(env, k * 2)); g = uniform_filter1d(np.minimum(g, uniform_filter1d(g, int(.09 * SR))), k)
mix = np.tanh(mix * g[:, None] * 1.05)
mix *= np.clip((DUR - .05 - T(DUR)[:N]) / .45, 0, 1)[:, None]
out = os.path.join(SFX, "earth_on.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "volume=-1dB", "-b:a", "112k", out],
               input=mix.astype(np.float32).tobytes(), check=True)
print(out, os.path.getsize(out) // 1024, "KB")
