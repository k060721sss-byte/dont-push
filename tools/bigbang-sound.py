"""신화 '태초의 버튼' 30초 사운드 만들기 → assets/sfx/myth/bigbang.mp3
   실행: python3 tools/bigbang-sound.py   (도구: myth_sound.py)
   js/bigbang.js의 시각(심장박동 5.4~8.62 / 9.6 / 17.2 / 19.2~23.7 / 26.2 / 27.0초)과 짝이 맞아야 함.
   멜로디 없음 (화음은 바닥에 깔리는 울림으로만)."""
from myth_sound import *

rng = start(30.6, 11)


def tick(f, d=.35, k=16):                                    # 유리·별이 톡 켜지는 소리
    t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 20) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 40)) * np.exp(-t * k)


def rock(d=.5, f=300):                                       # 돌이 쩍 갈라지는 소리: 짧은 잡음 여러 개
    t = T(d); x = np.zeros_like(t)
    for _ in range(9):
        u = rng.exponential(d * .16)
        if u < d * .8:
            i = int(u * SR); m = len(t) - i; x[i:] += filt(rng.standard_normal(m), f, f * 14) * np.exp(-t[:m] * rng.uniform(35, 90)) * rng.uniform(.4, 1)
    return x + np.sin(2 * np.pi * (f * .33) * t) * np.exp(-t * 16) * .8


# ---------- 태초: 빛 한 점 ----------
put(load("drone")[: int(6 * SR)] * ss(0, 1.5, T(6))[:, None], 0, .42)
put(tick(880, 2.6, 1.8), .55, .16, send=1.2); put(tick(587, 3, 1.5), 3.1, .14, send=1.2)
t = T(8.6); put(filt(noise(8.6), 300, 1500) * (.5 + .5 * np.sin(2 * np.pi * .23 * t)) * ss(0, 2, t), 0, .045, send=.8)

# ---------- 수축: 별빛이 빨려 듦 (폰에서도 들리게 중음 위주) ----------
D = 3.95; t = T(D); u = t / D                                                                      # 5.0 → 8.95
sw = sweep(3 + 15 * u ** 2)                                                                        # 소용돌이가 도는 웅웅거림, 점점 빨라짐
air = filt(noise(D), 350, 1600) * (1 - u) + filt(noise(D), 1200, 6500) * u
put(air * u ** 1.5 * (.62 + .38 * sw), 5.0, .44, -.45, .3); put(np.roll(air, 1500) * u ** 1.5 * (.62 - .38 * sw), 5.0, .44, .45, .3)
put(low(np.tanh(2.2 * sweep(150 * 2 ** (u * 2.6))) + np.tanh(2 * sweep(151.5 * 2 ** (u * 2.62))), 3200) * u ** 2.2, 5.0, .13, send=.5)
put(sweep(44 * 2 ** (u * 1.2)) * u ** 1.2, 5.0, .26, send=.1)
r = load("riser_tone"); put(r, 8.92 - len(r) / SR, .36, send=.3)
for _ in range(170):                                                                               # 별이 하나씩 스쳐 들어옴
    v = rng.beta(2.6, 1.3); d = .16; tt = T(d); f = rng.uniform(1500, 4200)
    put(sweep(f * 2 ** (tt / d * .9)) * (tt / d) ** 2, 5.0 + v * 3.7, .025 + .05 * v, rng.uniform(-.9, .9), .5)
for i, b in enumerate((5.4, 6.15, 6.8, 7.35, 7.8, 8.15, 8.42, 8.62)):
    for d, g in ((0, 1), (.13, .55)):
        tt = T(.45); put((sweep(42 + 75 * np.exp(-tt * 26)) + .7 * np.tanh(2.4 * sweep(120 + 170 * np.exp(-tt * 30))) * np.exp(-tt * 11)) * np.exp(-tt * 9), b + d, (.42 + .035 * i) * g, send=.3)

# 8.95~9.58 완전한 정적
# ---------- 빅뱅 ----------
put(load("explosion_far"), 9.6, 1.1, send=.5); put(load("boom_wide"), 9.6, 1.0, send=.5); put(boom(4.5, 140, 26), 9.6, 1.25, send=.5)
t = T(3.4); put((filt(noise(3.4), 90, 900) + filt(noise(3.4), 900, 7000) * .6 * np.exp(-t * 1.6)) * np.exp(-t * 1.25) * ss(0, .01, t), 9.6, .75, -.3, .4)
put((filt(noise(3.4), 90, 900) + filt(noise(3.4), 900, 7000) * .6 * np.exp(-t * 1.6)) * np.exp(-t * 1.25) * ss(0, .01, t), 9.6, .75, .3, .4)
put(load("thunder_far"), 9.9, .5, send=.5)
t = T(1.6); put(filt(noise(1.6), 300, 5000) * np.sin(np.pi * t / 1.6) ** 2, 10.3, .34, -.5, .4); put(filt(noise(1.6), 300, 5000) * np.sin(np.pi * t / 1.6) ** 2, 10.75, .30, .5, .4)

# ---------- 성운 ----------
put(load("space_hum")[: int(8 * SR)], 11.2, .22)
put(pad([73.4, 146.8, 220, 329.6], 6.8, 2.0, 2.0, 1300), 11.0, .56, send=.9)
for i in range(6):                                                                                 # 구름 덩어리를 지나갈 때마다 '후웅'
    d = 1.5; t = T(d); put(filt(noise(d), 140 + 25 * i, 1000 + 260 * i) * np.sin(np.pi * t / d) ** 3, 11.6 + i * .92, .42, (-.75, .75)[i % 2], .4)
for _ in range(110):
    put(tick(rng.choice([1174.7, 1760, 2349.3, 2637, 3520, 3951]) * rng.uniform(.997, 1.003), .5, 12), 12.9 + 4.4 * rng.beta(1.5, 1.3), rng.uniform(.012, .05), rng.uniform(-.9, .9), 1.0)

# ---------- 은하 → 끝없이 멀어짐 ----------
put(pad([58.3, 116.5, 174.6, 293.7, 440], 4.4, 1.3, 1.8, 1700), 16.4, .62, send=.9)
put(load("whoosh_long"), 16.6, .45, send=.5)
D = 4.9; t = T(D); u = t / D                                                                       # 19.1 → 24.0 줌아웃
put(filt(noise(D), 200, 2600) * np.sin(np.pi * u ** .8) ** 1.3 * (.7 + .3 * sweep(2 + 5 * np.sin(np.pi * u))), 19.0, .38, -.3, .4)
put(filt(noise(D), 200, 2600) * np.sin(np.pi * u ** .8) ** 1.3 * (.7 - .3 * sweep(2 + 5 * np.sin(np.pi * u))), 19.0, .38, .3, .4)
put(sweep(170 * 2 ** (-u * 1.7)) * np.sin(np.pi * u) ** .8, 19.0, .24, send=.4)
put(low(np.tanh(2 * sweep(340 * 2 ** (-u * 1.7))), 1600) * np.sin(np.pi * u) ** 1.2, 19.0, .10, send=.6)
for i in range(5): put(load("whoosh_deep"), 19.3 + i * .62, .30 + .03 * i, (-.6, .6)[i % 2], .35)
# 유리 뚜껑 밖으로 나옴 → 거대한 돌 버튼
put(tick(740, 3, 1.6) + .7 * tick(1109, 3, 2), 22.45, .34, send=1.0); put(boom(4, 85, 27), 22.6, .95, send=.6)
put(load("braam"), 23.0 - .62, .42, send=.8)
t = T(1.5); put(low(noise(1.5), 420) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 13 * t))) * np.exp(-t * 2.2), 22.7, .5, send=.4)   # 돌이 끌리는 그르렁
put(pad([55, 82.4, 110, 164.8], 3.8, .8, .5, 700), 22.8, .60, send=.8)
for i, b in enumerate(np.linspace(24.1, 25.9, 9)):                                                 # 글자가 하나씩 켜짐
    put(clank(210 + 9 * i, .9, .5), b, .20 + .018 * i, (-.5, .5)[i % 2], .8); put(tick(1318 + 60 * i, .6, 9), b, .055, (-.5, .5)[i % 2], 1)
# ---------- 껍데기가 깨짐 ----------
for i, b in enumerate((26.2, 26.42, 26.6, 26.75, 26.87, 26.95)):
    put(rock(.5, 260 + 40 * i), b, .55 + .1 * i, (-.5, .4, -.2, .5, -.4, .1)[i], .35); put(boom(.8, 100, 40), b, .16 + .03 * i, send=.2)
D = .9; t = T(D); put(filt(noise(D), 250, 3500) * (t / D) ** 3, 26.1, .34, send=.1)
put(load("boom_short"), 27.0, .9, send=.4); put(boom(3, 125, 30), 27.0, 1.15, send=.5); put(load("glass_break"), 27.0, .38, send=.5)
for i in range(4): put(rock(.8, 200 + 70 * i), 27.0 + .02 * i, .8, (-.6, .6, -.2, .3)[i], .5)
for _ in range(46):                                                                                # 돌조각이 떨어지는 소리
    b = 27.15 + rng.exponential(.42); put(rock(.16, rng.uniform(300, 900)), b, .22 * np.exp(-(b - 27.15) * 1.3), rng.uniform(-.9, .9), .5)
put(pad([73.4, 146.8, 220, 293.7, 440], 2.7, .1, 1.8, 1500), 27.05, .50, send=.8)
t = T(.05); ck = filt(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 160)                     # 글씨가 돌아오며 '딸깍'
put(ck, 29.35, .7, send=.08); t = T(.2); put(sweep(75 + 130 * np.exp(-t * 40)) * np.exp(-t * 22), 29.35, .45, send=.05)

finish("bigbang", silence=(8.95, 9.58), bass_cut=.42)
