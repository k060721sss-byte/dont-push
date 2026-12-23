"""신화 '세계 오류' 30초 사운드 만들기 → assets/sfx/myth/world_error.mp3
   실행: python3 tools/world-error-sound.py   (도구: myth_sound.py)
   js/world-error.js의 시각(타자 .35~3.3 / 3.4 / 오류창 3.7~5.7 / 6.1 / 11.3 / 12.9 / 15.0 / 16.4~24.6 / 25.5 / 29.25초)과 짝이 맞아야 함.
   멜로디 없음. 삑 소리는 전부 음 하나짜리 기계음."""
from myth_sound import *

rng = start(30.6, 23)
sq = lambda f, d, k=0: np.sign(np.sin(2 * np.pi * f * T(d))) * np.exp(-T(d) * k) * np.clip(T(d) / .002, 0, 1) * np.clip((d - T(d)) / .004, 0, 1)


def crush(x, hold, bits=4):                                  # 해상도를 떨어뜨린 거친 소리
    y = np.repeat(x[::hold], hold, axis=0)[: len(x)]; q = 2 ** bits; return np.round(y * q) / q


def key():                                                   # 키보드 한 타
    t = T(.05); return filt(rng.standard_normal(len(t)), 1400, 7500) * np.exp(-t * rng.uniform(110, 190)) + np.sin(2 * np.pi * rng.uniform(170, 240) * t) * np.exp(-t * 90) * .7


def ding(f=520):                                             # 오류창 '띵'
    t = T(.4); return (np.tanh(1.6 * np.sin(2 * np.pi * f * t)) + .5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 11) * np.clip(t / .003, 0, 1)


# ---------- 명령창 ----------
put(load("power_down")[: int(.7 * SR)], 0, .5, send=.1); t = T(.05); put(filt(rng.standard_normal(len(t)), 800, 6000) * np.exp(-t * 90), 0.02, .8, send=.1)
t = T(6.05); hum = np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t) + .3 * np.sin(2 * np.pi * 180 * t) + filt(noise(6.05), 1800, 5200) * .07
put(hum * ss(0, .5, t), 0, .10, send=.05)
for b, n in ((.35, 11), (.85, 13), (1.35, 26), (2.05, 8), (2.6, 26), (3.3, 19)):
    st = min(.016, .42 / n)
    for j in range(n):
        if j % 2 == 0: put(key(), b + j * st, rng.uniform(.28, .42), rng.uniform(-.2, .2), .06)
    put(sq(1050, .045), b + n * st + .01, .06, send=.05)
for i in range(3): put(sq(440, .10), 2.62 + i * .16, .11, send=.2)                                  # 경고
put(boom(1.6, 80, 34), 2.05, .4, send=.4)
# ---------- 오류창이 쏟아짐 ----------
put(boom(1.2, 90, 40), 3.4, .5, send=.2)
for i in range(22):
    b = 3.7 + 2.0 * (i / 22) ** .62; put(ding(520 if i % 4 else 392), b, .20 + .008 * i, (-.5, .5, 0)[i % 3], .15); put(key(), b, .5, send=.1)
D = 2.3; t = T(D); u = t / D; put(low(np.tanh(3 * sweep(70 * 2 ** (u * 2.4))), 2600) * u ** 2, 3.8, .22, send=.2)
g = load("glitch_burst"); put(g, 5.55, .55, send=.1)
put(crush(sq(880, .5), 40)[: int(.42 * SR)] * (np.sin(2 * np.pi * 24 * T(.42)) > 0), 5.66, .20, send=0)   # 멈춰서 드르르륵
# ---------- 세계가 부서짐 ----------
put(load("glass_break"), 6.1, .95, send=.5); put(load("explosion_far"), 6.1, .9, send=.5); put(load("boom_wide"), 6.1, .8, send=.5); put(boom(3.5, 130, 28), 6.1, 1.15, send=.4)
for _ in range(230):                                                                               # 조각이 스치는 소리
    b = 6.12 + rng.exponential(.55); d = rng.uniform(.03, .12); t = T(d); f = rng.uniform(1900, 7600)
    if b < 9: put((np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.53 * t)) * np.exp(-t * rng.uniform(30, 80)), b, rng.uniform(.02, .09), rng.uniform(-1, 1), .6)
# ---------- 끝없는 화면들 사이 비행 ----------
put(pad([61.7, 92.5, 123.5, 185, 277.2], 6.4, 1.4, .6, 1500), 6.7, .62, send=.9); put(load("space_hum")[: int(6 * SR)], 6.8, .22)
D = 6.5; t = T(D); v = np.clip(t / 4.6, 0, 1) ** 1.3 * (1 - .85 * ss(4.6, 6.4, t))
put((filt(noise(D), 150, 900) + filt(noise(D), 900, 5000) * v * .8) * v, 6.1, .70, -.4, .3); put((filt(noise(D), 150, 900) + filt(noise(D), 900, 5000) * v * .8) * v, 6.1, .70, .4, .3)
put(sweep(48 + 60 * v) * v, 6.1, .32, send=.1)
s, b = 0, 0
for i in range(19):                                                                                # 화면을 하나 지나칠 때마다 '슉'
    b = 7.0 + 4.9 * (i / 19) ** .72; d = .55 - .015 * i; t = T(d); m = 1100 + 60 * i
    put(filt(noise(d), 260, m * 2.4) * np.exp(-((t / d - .5) / .17) ** 2), b, .30 + .012 * i, (-.85, .85, -.5, .6)[i % 4], .25)
    if i % 2: put(key(), b + d * .5, .20, (-.7, .7)[i // 2 % 2], .8)                                  # 옆 세계에서도 누가 누르고 있음
# ---------- 하나가 고장 ----------
for b in (11.32, 11.5, 11.78, 11.98, 12.2, 12.32, 12.5, 12.62, 12.74): put(crush(filt(noise(.09), 300, 6000), 9), b, .34, rng.uniform(-.3, .3), .25); put(sq(233, .08), b, .10, send=.3)
put(load("drone")[: int(1.7 * SR)], 11.3, .5); put(boom(2, 75, 30), 11.3, .7, send=.5)
D = 2.12; t = T(D); u = t / D                                                                      # 12.9 → 15.0 번짐
put(boom(1.5, 120, 34), 12.9, .9, send=.3); put(sq(311, .16), 12.9, .16, send=.4)
n = 90
for i in range(n):
    b = 12.95 + 2.0 * (i / n) ** .55; f = 311 * 2 ** (rng.integers(0, 3) * .5 - .5); put(sq(f, .05), b, .05 + .035 * i / n, rng.uniform(-1, 1), .3); put(key(), b, .20 + .2 * i / n, rng.uniform(-1, 1), .3)
al = np.sin(2 * np.pi * 3.2 * t) > 0; put(low(np.tanh(3 * sweep(np.where(al, 466, 370) * (1 + .12 * u))), 3000) * u ** .8, 12.9, .24, send=.4)   # 사이렌
put(low(np.tanh(3 * sweep(60 * 2 ** (u * 2.2))), 1800) * u ** 1.5, 12.9, .42, send=.2); put(filt(noise(D), 400, 7000) * u ** 2.4, 12.9, .5, send=.2)
g = load("glitch_crush"); put(g, 14.3, .5, send=.1)
t = T(.42); put(sweep(2600 * 2 ** (-t * 13)) * np.exp(-t * 5), 15.0, .55, send=0); t = T(.06); put(filt(rng.standard_normal(len(t)), 500, 7000) * np.exp(-t * 70), 15.0, 1.4, send=0)   # 브라운관 '픽-'

# 15.45~16.38 완전한 정적
# ---------- 재부팅: 세대가 바뀔 때마다 소리의 해상도도 같이 올라감 ----------
for b in (16.4, 17.0): put(sq(980, .09), b, .20, send=.35)
for b, h, lv in ((17.5, 90, .34), (18.1, 60, .36), (18.7, 40, .38), (19.3, 26, .40)):
    t = T(.55); put(crush(sweep(60 + 170 * np.exp(-t * 16)) * np.exp(-t * 6) + filt(noise(.55), 300, 5000) * np.exp(-t * 14) * .8, h, 3), b, lv * 1.7, send=.12)
    for j in range(7): put(crush(sq(rng.choice([392, 523, 784]), .03), 8), b + .16 + j * .052, .07, rng.uniform(-.4, .4), .1)
t = T(.7); put(crush(boom(.7, 130, 44), 14, 4), 19.9, 1.0, send=.2); put(crush(filt(noise(.7), 500, 7000) * np.exp(-t * 6), 10, 4), 19.9, .5, send=.2)
for j in range(14): put(sq(rng.choice([523, 659, 784, 1046]), .035), 20.05 + j * .05, .06, rng.uniform(-.6, .6), .2)
put(boom(3, 105, 30), 20.8, 1.0, send=.6); put(load("whoosh_long"), 20.7, .4, send=.4)                   # 3D로 일어섬
D = 3.75; t = T(D); put((sweep(110 + 0 * t) + .6 * np.tanh(2 * sweep(220 + 3 * np.sin(2 * np.pi * .7 * t))) + .35 * sweep(331 + 0 * t)) * ss(0, .4, t) * (.8 + .2 * np.sin(2 * np.pi * 8 * t)), 20.8, .10, send=.6)
for _ in range(130): b = 20.85 + 3.4 * rng.random(); d = .03; t = T(d); put(np.sin(2 * np.pi * rng.uniform(1800, 5200) * t) * np.exp(-t * 110), b, rng.uniform(.03, .09), rng.uniform(-.9, .9), .5)
D = 1.75; t = T(D); u = t / D; put(filt(noise(D), 700, 6500) * np.sin(np.pi * u) ** .8 * (.7 + .3 * np.sign(np.sin(2 * np.pi * 38 * t))), 22.5, .34, send=.3); put(sweep(240 * 2 ** (u * 1.9)) * np.sin(np.pi * u) ** .6, 22.5, .15, send=.5)   # 색을 스캔
r = load("rise_rev"); put(r, 24.56 - len(r) / SR, .5)
put(load("boom_wide"), 24.6, .75, send=.4); put(boom(2.6, 120, 32), 24.6, 1.1, send=.4); put(clank(92, 1.8, 1.2), 24.6, .75, send=.5)
put(pad([61.7, 123.5, 185, 246.9, 370], 3.6, .1, 2.6, 1500), 24.62, .52, send=.8)
# ---------- 패치 노트 ----------
put(ding(660), 25.5, .32, send=.25); put(ding(880), 25.62, .28, send=.25)
for b in (26.0, 27.2): put(key(), b, .7, send=.1); put(sq(1050, .05), b, .07, send=.1)
put(boom(1.2, 85, 38), 27.2, .42, send=.3)
t = T(.05); ck = filt(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 160); put(ck, 29.25, .9, send=.06); put(ck[::-1] * .4 + ck * .5, 29.34, .5, send=.06)
t = T(.2); put(sweep(75 + 130 * np.exp(-t * 40)) * np.exp(-t * 22), 29.25, .45, send=.05)

finish("world_error", silence=(15.45, 16.38), bass_cut=.42)
