"""신화 연출 30초 사운드 공용 도구 (earth-on-sound.py, bigbang-sound.py, world-error-sound.py가 씀)
   흐름: start(길이, 씨앗) → put(소리, 시각, 크기, 좌우, 울림) 여러 번 → finish(파일 이름, 정적 구간)
   재료: 코드 합성 + assets/sfx/myth의 기존 효과음(load). 필요: numpy, scipy, ffmpeg"""
import os, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX = os.path.join(ROOT, "assets/sfx/myth")


class S:   # 지금 만들고 있는 소리
    N, DUR, rng, dry, wet = 0, 0, None, None, None


def start(dur, seed=7):
    S.DUR, S.N, S.rng = dur, int(SR * dur), np.random.default_rng(seed)
    S.dry, S.wet = np.zeros((S.N, 2)), np.zeros((S.N, 2))   # 원음 / 울림으로 보낼 소리
    return S.rng


def put(x, t, vol=1.0, pan=0.0, send=0.3):
    if x.ndim == 1:
        x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.2
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: S.N - i]
    S.dry[i:i + len(x)] += x * vol
    S.wet[i:i + len(x)] += x * vol * send


def load(name, rate=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{SFX}/{name}.mp3", "-f", "f32le", "-ac", "2", "-ar", str(int(SR / rate)), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)


T = lambda d: np.arange(int(d * SR)) / SR
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
low = lambda x, f: sosfilt(butter(2, f, fs=SR, output="sos"), x, axis=0)
noise = lambda d: S.rng.standard_normal(int(d * SR))
sweep = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)


def clank(base, d=2.2, bright=1.0):
    """큰 쇳덩이가 맞물리는 소리: 어긋난 배음 + 타격 잡음"""
    t = T(d); x = np.zeros_like(t)
    for r, a, k in [(1, 1, 2.2), (1.51, .7, 3), (2.33, .6, 4.2), (3.17, .45, 6), (4.61, .35, 9), (6.23, .25, 14), (8.9, .18, 20)]:
        x += a * np.sin(2 * np.pi * base * r * t + S.rng.uniform(0, 6)) * np.exp(-t * k * 1.3)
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
                ff = f * 2 ** ((cents + S.rng.uniform(-2, 2)) / 1200); ph = S.rng.uniform(0, 1) + ff * t + .0016 * ff / 5 * np.sin(2 * np.pi * (4.6 + S.rng.uniform(-.5, .5)) * t)
                out[:, c] += 2 * (ph % 1) - 1
    out = low(low(out, bright), bright * 1.6) / (len(freqs) * 2.2)
    return out * (np.clip(t / a, 0, 1) ** 1.6 * np.clip((d - t) / r, 0, 1) ** 1.3)[:, None]


def finish(name, silence=(16.05, 16.98), bass_cut=.38, tail=.45):
    """울림을 입히고, 정적 구간을 완전히 비우고, 크기를 맞춰 mp3로 저장"""
    q0, q1 = silence; DUR, N, wet = S.DUR, S.N, S.wet
    L = int(3.4 * SR); ir = S.rng.standard_normal((L, 2)) * (np.exp(-T(3.4) * 1.9) * np.clip(T(3.4) / .02, 0, 1))[:, None]
    ir = low(ir, 5200) - low(ir, 140); ir /= np.sqrt((ir ** 2).sum(0))
    gate = lambda x, a, b, f: x * (1 - ss(a, a + f, T(DUR)[:N]) * (T(DUR)[:N] < b))[:, None]
    W1 = wet.copy(); W1[int((q1 - .08) * SR):] = 0; W2 = wet - W1                    # 정적 앞의 울림이 뒤로 새지 않게 둘로 나눔
    rv = gate(fftconvolve(W1, ir, axes=0)[:N], q0 - .1, 99, .4) + fftconvolve(W2, ir, axes=0)[:N]
    mix = gate(S.dry, q0, q1, .3) + rv * .55
    mix = mix - low(mix, 28)
    mix -= bass_cut * low(mix, 130)                                              # 저음을 조금 덜어 타격음이 또렷하게
    env = np.maximum(np.abs(mix).max(1), 1e-6)                                # 부드러운 리미터
    k = int(.006 * SR)
    g = np.minimum(1, .80 / maximum_filter1d(env, k * 2)); g = uniform_filter1d(np.minimum(g, uniform_filter1d(g, int(.09 * SR))), k)
    mix = np.tanh(mix * g[:, None] * 1.05)
    mix *= np.clip((DUR - .05 - T(DUR)[:N]) / tail, 0, 1)[:, None]
    out = os.path.join(SFX, name + ".mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "volume=-1dB", "-b:a", "112k", out],
                   input=mix.astype(np.float32).tobytes(), check=True)
    print(out, os.path.getsize(out) // 1024, "KB")
