// 전설 연출 공용 도구: 화면을 덮는 WebGL 캔버스 하나에 셰이더로 그리기 (외부 라이브러리 없음)
// 필요: tools.js, cinematics.js(PHONE)  ·  쓰는 곳: legend-gold.js, legend-hand.js

// 모든 전설 셰이더가 같이 쓰는 앞부분. uC = 화면 중심(uv), uv = 짧은 변 기준 -1~1
const LG_HEAD = `
precision highp float;
uniform vec2 uRes, uC; uniform float uT, uFov, uExp;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ return vec2(h2(p),h2(p+19.7)); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+17.; a*=.5; } return s; }
vec2 screen(){ return (2.*gl_FragCoord.xy-uRes)/min(uRes.x,uRes.y)-uC; }
vec4 finish(vec3 c,float a){
  c=1.-exp(-max(c,0.)*uExp); c=mix(c,c*c*(3.-2.*c),.35);          // 필름처럼 눌러 주고 대비를 살짝
  c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.02;                  // 필름 알갱이 (그라데이션 띠도 없애줌)
  return vec4(clamp(c,0.,1.)*a,a); }
`;

// 셰이더 묶음 하나 = 캔버스 하나. prep()을 룰렛 도는 동안 부르면 컴파일을 미리 끝냄
function lgStage(name, sources) {
  const S = { canvas: null, gl: null, progs: null, tex: {}, raf: 0, name };
  S.build = () => {
    if (S.gl) return;
    const cv = document.createElement("canvas"); cv.className = "lg-canvas";
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    S.progs = {};
    for (const k in sources) {
      const fs = sh(gl.FRAGMENT_SHADER, LG_HEAD + sources[k]), p = gl.createProgram();
      gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
      S.progs[k] = { p, fs, loc: {} };
    }
    S.canvas = cv; S.gl = gl; S.tex = {};
    cv.addEventListener("webglcontextlost", () => { S.gl = null; });   // 다음에 다시 만듦
  };
  // 그림(캔버스·이미지)을 셰이더에서 쓸 텍스처로
  S.texture = (key, img, wrap) => {
    const gl = S.gl, unit = S.tex[key] ? S.tex[key].unit : Object.keys(S.tex).length, t = S.tex[key] ? S.tex[key].t : gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);                                  // 크기가 2의 거듭제곱인 그림만 쓸 것
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    S.tex[key] = { unit, t };
  };
  // 컴파일이 됐는지 확인 + 작은 크기로 한 번씩 그려서 첫 프레임 멈칫을 없앰
  S.ready = () => {
    const gl = S.gl; if (!gl) return false;
    for (const k in S.progs) {
      const P = S.progs[k];
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { console.warn(`[전설 ${name}] 셰이더`, k, gl.getShaderInfoLog(P.fs) || gl.getProgramInfoLog(P.p)); return false; }
    }
    S.canvas.width = S.canvas.height = 8;
    for (const k in S.progs) S.draw(k, {});
    return true;
  };
  S.draw = (prog, U) => {
    const gl = S.gl, P = S.progs[prog], cv = S.canvas;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P.p);
    U = { uRes: [cv.width, cv.height], uC: [0, 0], uT: 0, uFov: 1, uExp: 1.2, ...U };
    const loc = (k) => (k in P.loc ? P.loc[k] : (P.loc[k] = gl.getUniformLocation(P.p, k)));
    for (const k in S.tex) if (loc(k)) gl.uniform1i(loc(k), S.tex[k].unit);
    for (const k in U) {
      const l = loc(k), v = U[k]; if (!l) continue;
      if (typeof v === "number") gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform3fv(l, v);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // 매 프레임 scene(초)이 [셰이더 이름, 유니폼]을 돌려주면 그림. null이면 이번 프레임은 비움.
  // 픽셀 수 상한으로 시작해서, 프레임이 밀리면 단계적으로 화질을 낮춤 (움직이는 장면이라 눈에 잘 안 띔)
  S.run = (now, scene, max = PHONE ? 4.6e5 : 1.0e6) => {
    const cv = S.canvas; let budget = max, ema = 16, last = 0, slow = 0, shown = true;
    const size = () => {
      const s = Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(budget / (innerWidth * innerHeight)));
      cv.width = Math.round(innerWidth * s); cv.height = Math.round(innerHeight * s);
    };
    size();
    const frame = () => {
      if (!cv.isConnected || !S.gl) return;
      const t = now(), dt = (t - last) * 1000; last = t;
      if (dt > 0 && dt < 250) { ema += (dt - ema) * .08; slow = ema > 24 ? slow + 1 : 0; }
      if (slow > 14 && budget > 1.1e5) { budget *= .68; slow = 0; ema = 16; size(); }
      const r = scene(t);
      if (r) { S.draw(r[0], { uT: t, ...r[1] }); if (!shown) { cv.style.visibility = ""; shown = true; } }
      else if (shown) { cv.style.visibility = "hidden"; shown = false; }
      S.raf = requestAnimationFrame(frame);
    };
    frame();
  };
  S.stop = () => cancelAnimationFrame(S.raf);
  return S;
}

/* 계산 도구 */
const lgCl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lgSm = (a, b, x) => { x = lgCl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lgMix = (a, b, t) => a + (b - a) * t;
// 시각표에서 값 읽기: [[시각, 값], …] 사이를 부드럽게 이음
const lgKey = (t, ks) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lgMix(ks[i - 1][1], ks[i][1], lgSm(ks[i - 1][0], ks[i][0], t));
  return ks[ks.length - 1][1];
};
// 소리 파일 하나를 미리 불러옴 (assets/sfx/myth/ 아래)
function lgSound(name) {
  const k = "my_" + name;
  if (!KNOWN.has(k)) { KNOWN.add(k); if (!WEB_OK) { const a = new Audio(sfxUrl(k)); a.preload = "auto"; a.load(); SFX[k] = a; } }
  bufLoad(k);
}
// 소리가 덜 왔으면 최대 2.5초만 기다림
const lgWait = (name) => Promise.race([Promise.resolve(sfxLoading["my_" + name]).catch(() => null), new Promise((r) => later(r, 2500))]);

// 화면 흔들기: 검은 띠·캔버스는 두고 원래 화면(버튼 판·상단바)만 흔듦
function lgQuake(power = 1, ms = 480) {
  const kf = Array.from({ length: 11 }, (_, i) => { const a = 20 * power * (1 - i / 10); return { translate: i % 10 ? `${rand(-a, a)}px ${rand(-a, a)}px` : "0 0" }; });
  [$("#stage"), $("#topbar")].forEach((el) => el.animate(kf, { duration: ms, easing: "steps(1)" }));
}
