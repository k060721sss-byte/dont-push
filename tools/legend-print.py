"""전설 '화면 밖의 손가락'에 쓰는 지문 그림 만들기 → assets/legend/print.js
   실행: python3 tools/legend-print.py   (numpy, scipy, pillow 필요)
   실제 사람 지문이 아니라 계산으로 만든 가짜 지문 (소용돌이 무늬 방향장 + 방향 필터를 되풀이).
   file://로 열어도 WebGL에서 읽을 수 있게 그림을 글자(data URL)로 담는다."""
import base64, io, os
import numpy as np
from PIL import Image
from scipy.signal import fftconvolve
from scipy.ndimage import gaussian_filter

N, PERIOD = 512, 11.5
rng = np.random.default_rng(11)
y, x = np.mgrid[0:N, 0:N].astype(float)
z = (x - N / 2) + 1j * (N / 2 - y)
cores = [complex(-6, 44), complex(10, -14)]
deltas = [complex(-190, -190), complex(205, -170)]
th = .5 * (sum(np.angle(z - d) for d in deltas) - sum(np.angle(z - c) for c in cores))
th = -th
# 방향을 두 배 각도로 부드럽게 흔들어 자연스럽게
wob = gaussian_filter(rng.standard_normal((N, N)), 42); wob = wob / wob.std() * .10
th = th + wob
K, R = 24, 13
v, u = np.mgrid[-R:R + 1, -R:R + 1].astype(float)
def gab(a):
    c, s = np.cos(a), np.sin(a)
    across = -u * s - v * c            # 줄무늬를 가로지르는 방향 (그림의 y축은 아래로)
    g = np.exp(-(u * u + v * v) / (2 * 4.6 ** 2)) * np.cos(2 * np.pi * across / PERIOD)
    return (g - g.mean()) / np.abs(g).sum()
bank = [gab(k * np.pi / K) for k in range(K)]
f = (th % np.pi) / np.pi * K
k0 = np.floor(f).astype(int); w = f - k0; k1 = (k0 + 1) % K; k0 %= K
im = gaussian_filter(rng.standard_normal((N, N)), 2) * 3
for it in range(34):
    resp = np.stack([fftconvolve(im, g, mode="same") for g in bank])
    a = np.take_along_axis(resp, k0[None], 0)[0]; b = np.take_along_axis(resp, k1[None], 0)[0]
    im = np.tanh((a * (1 - w) + b * w) * 7)
# 땀구멍과 끊긴 자국
pores = gaussian_filter((rng.random((N, N)) < .0016).astype(float), 1.3); pores /= pores.max()
out = np.clip((im * .5 + .5) - (im > .4) * pores * .8, 0, 1)
buf = io.BytesIO(); Image.fromarray((gaussian_filter(out, .6) * 255).astype(np.uint8)).save(buf, "JPEG", quality=62)
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets/legend/print.js")
open(p, "w").write("// 계산으로 만든 가짜 지문 (tools/legend-print.py)\nwindow.LEGEND_PRINT = \"data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode() + "\";\n")
Image.open(buf).save("/tmp/print.png"); print(p, len(buf.getvalue()) // 1024, "KB")
