// 신화 영화 연출 공용 엔진 (WebGL, 외부 라이브러리 없음)
// 필요: tools.js, audio.js, sounds.js, cinematics.js(cineKit, PHONE)  ·  쓰는 곳: earth-on.js, bigbang.js, world-error.js, shows.js
//
//   const X = mgEngine("이름", "소리파일", { 장면: 조각셰이더 | { vs, fs, mesh } })
//   X.prep()                 룰렛이 도는 동안 부름: 소리 받기 + 셰이더 만들기
//   X.start(준비, 연출)      필요한 것이 다 오면(최대 2.5초) 연출(ok) 호출. ok = false면 WebGL을 못 쓰는 기기
//   X.run(k, now, 그리기)    매 프레임 그리기(t) 호출 → [장면, 유니폼] 목록을 돌려주면 그림.
//                            [장면, 유니폼, { to: 텍스처, scale: .5 }]이면 화면 대신 낮은 해상도 텍스처에 그림
//   X.stop()
//   소리파일이 null이면 소리 없이 그림만 (에픽·유니크). 이때는 start 대신 X.open(준비) → X.run → X.free()
//   X.bakes = () => X.bake(…)   (선택) 시작 직전에 한 번 구워 둘 텍스처
//   장면을 나중에 더하고 싶으면 X.scenes.이름 = … 뒤 X.need("이름") → X.open(준비, ["이름"]) (고급·레어: low-kit.js)
// 소리는 30초짜리 파일 하나 (assets/sfx/myth/<소리파일>.mp3). 그 신화가 나올 때만 불러옴.

// 모든 조각 셰이더 앞에 붙는 공통 부분. uC = 화면 중심(uv), screen() = 짧은 변 기준 -1~1
const MG_HEAD = `
precision highp float;
uniform vec2 uRes, uC; uniform float uT, uFlash, uFov;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2(p); p=p*2.03+17.; a*=.5; } return s; }
vec2 screen(){ return (2.*gl_FragCoord.xy-uRes)/min(uRes.x,uRes.y)-uC; }
vec4 finish(vec3 c,float a){
  c+=uFlash*vec3(1.,.86,.64); c=1.-exp(-c*1.25);
  c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022;            // 필름 알갱이 (그라데이션 띠도 없애줌)
  return vec4(clamp(c,0.,1.)*a,a); }
`;
const MG_VS = "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }";

function mgEngine(name, sound, scenes, { lazy = false } = {}) {   // lazy: 장면을 한꺼번에 만들지 않고 X.need로 부른 것만
  let make = null;
  const X = { scenes, gl: null, canvas: null, progs: null, tex: {}, raf: 0, snd: "my_" + sound };
  const SETTERS = { 5126: "uniform1fv", 35664: "uniform2fv", 35665: "uniform3fv", 35666: "uniform4fv", 5124: "uniform1iv", 35678: "uniform1iv" };

  function build() {
    const cv = document.createElement("canvas"); cv.className = "mg-canvas";
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: true, powerPreference: "high-performance" });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const buffer = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    const full = { attrs: [["p", 2]], buf: buffer(new Float32Array([-1, -1, 3, -1, -1, 3])), count: 3 };
    X.progs = {};
    make = (key) => {
      const sc = typeof scenes[key] === "string" ? { fs: scenes[key] } : scenes[key];
      const mesh = sc.mesh ? sc.mesh() : null, fs = sh(gl.FRAGMENT_SHADER, sc.fs), p = gl.createProgram();
      const m = mesh ? { attrs: mesh.attrs, buf: buffer(mesh.data), count: mesh.count, depth: mesh.depth !== false } : full;
      gl.attachShader(p, sh(gl.VERTEX_SHADER, sc.vs || MG_VS)); gl.attachShader(p, fs);
      m.attrs.forEach(([a], i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      X.progs[key] = { p, fs, m, u: null };
    };
    for (const key in scenes) if (!lazy) make(key);
    X.canvas = cv; X.gl = gl; X.tex = {}; X.fb = null;
    cv.addEventListener("webglcontextlost", () => { if (X.canvas === cv) X.gl = null; });   // 다음에 다시 만듦
  }

  X.prep = () => {
    if (sound && !KNOWN.has(X.snd)) {
      KNOWN.add(X.snd);
      if (!WEB_OK) { const a = new Audio(sfxUrl(X.snd)); a.preload = "auto"; a.load(); SFX[X.snd] = a; }
    }
    if (sound) bufLoad(X.snd);
    if (!X.gl) try { build(); } catch (e) { console.warn(`[${name}] WebGL 준비 실패`, e); X.gl = null; }
  };

  X.need = (...keys) => { X.prep(); if (X.gl) for (const key of keys) if (!X.progs[key]) make(key); };

  // 그림(이미지·canvas)을 텍스처로. 같은 이름으로 다시 부르면 바꿔 끼움. 가로·세로는 2의 거듭제곱일 때만 repeat 가능
  X.texture = (key, src, { gray = false, repeat = false, mip = false, size = null } = {}) => {
    const gl = X.gl, f = gray ? gl.LUMINANCE : gl.RGBA;
    const t = X.tex[key] = X.tex[key] || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (size) gl.texImage2D(gl.TEXTURE_2D, 0, f, size[0], size[1], 0, f, gl.UNSIGNED_BYTE, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  };

  // 화면 대신 텍스처에 그리기 (아래 bake와, 부드러운 장면을 낮은 해상도로 그릴 때 씀)
  X.into = (key, scene, w, h, U, repeat = false) => {
    const gl = X.gl, t = X.tex[key];
    if (!t || t.w !== w || t.h !== h) { X.texture(key, null, { size: [w, h], repeat }); X.tex[key].w = w; X.tex[key].h = h; }
    X.fb = X.fb || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, X.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, X.tex[key], 0);
    gl.viewport(0, 0, w, h); X.draw(scene, { ...U, uRes: [w, h] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, X.canvas.width, X.canvas.height);
  };
  // 장면 하나를 미리 구워 둠 (무거운 잡음 계산을 매 프레임 하지 않으려고). 크기는 2의 거듭제곱
  X.bake = (key, scene, w, h, U = {}) => X.into(key, scene, w, h, U, true);

  // 셰이더가 다 만들어졌는지 확인 + 한 번씩 그려서 첫 프레임 멈칫을 없앰
  function ready(keys = Object.keys(X.progs)) {
    const gl = X.gl; if (!gl) return false;
    for (const key of keys) {
      const P = X.progs[key]; if (P.u) continue;
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { console.warn(`[${name}] 셰이더`, key, gl.getShaderInfoLog(P.fs) || gl.getProgramInfoLog(P.p)); return false; }
      P.u = {};
      for (let i = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
        const a = gl.getActiveUniform(P.p, i);
        P.u[a.name.replace("[0]", "")] = { loc: gl.getUniformLocation(P.p, a.name), type: a.type };
      }
    }
    X.canvas.width = X.canvas.height = 8;
    if (X.bakes) X.bakes();
    for (const key of keys) X.draw(key, {});
    return true;
  }

  X.clear = () => { const gl = X.gl; gl.viewport(0, 0, X.canvas.width, X.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
  // U의 값: 숫자 · 배열 · (sampler2D는) 텍스처 이름
  X.draw = (key, U) => {
    const gl = X.gl, P = X.progs[key], cv = X.canvas;
    gl.useProgram(P.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, P.m.buf);
    const stride = P.m.attrs.reduce((s, a) => s + a[1], 0) * 4;
    let off = 0;
    P.m.attrs.forEach(([, n], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, off); off += n * 4; });
    P.m.depth ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    U = { uRes: [cv.width, cv.height], uC: [0, 0], uFlash: 0, ...U };
    let unit = 0;
    for (const n in P.u) {
      const { loc, type } = P.u[n]; let v = U[n];
      if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, X.tex[v || n] || null); gl.uniform1i(loc, unit++); continue; }
      if (v === undefined) continue;
      if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, v);
      else gl[SETTERS[type]](loc, typeof v === "number" ? [v] : v);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, P.m.count);
  };

  // 소리·재료가 덜 왔으면 검은 화면에서 최대 2.5초만 기다림. setup(재료) = 텍스처 만들기 (false를 돌려주면 WebGL 없이 진행)
  X.start = (need, setup, play) => {
    X.prep();
    const k0 = cineKit(); k0.div("m-black").style.zIndex = 60;
    const wait = (p) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => later(() => r(null), 2500))]);
    return Promise.all([wait(need), wait(sfxLoading[X.snd])]).then(([got]) => new Promise((res) => {
      let ok = false;
      try { ok = !!X.gl && setup(got) !== false && ready(); } catch (e) { console.warn(`[${name}]`, e); }
      play(ok, res);
      k0.clean();
    }));
  };

  X.run = (k, now, frame) => {
    const cv = k.add(X.canvas);
    // 해상도: 픽셀 수 상한으로 시작 → 프레임이 밀리면 단계적으로 낮춤 (움직이는 장면이라 눈에 잘 안 띔)
    const full = PHONE ? 6.5e5 : 1.5e6; let budget = full, ema = 16, lastT = 0, slow = 0, resize = false; const past = [];
    const size = () => {
      const s = Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(budget / (innerWidth * innerHeight)));
      cv.width = Math.round(innerWidth * s); cv.height = Math.round(innerHeight * s);
    };
    size(); cv.style.opacity = 1;
    const step = () => {
      if (!cv.isConnected || !X.gl) return;
      if (resize) { resize = false; size(); }                 // 크기를 바꾸면 화면이 지워지므로 반드시 그리기 직전에
      const t = now(), list = frame(t, cv);
      X.clear();
      if (list) for (const [key, u, off] of list) {
        const U = { uT: t % 60, ...u };
        if (off) X.into(off.to, key, Math.ceil(cv.width * off.scale), Math.ceil(cv.height * off.scale), U); else X.draw(key, U);
      }
      const dt = (t - lastT) * 1000; lastT = t;
      if (list && dt < 250) ema += (dt - ema) * .1;
      if (ema > 24 && ++slow > 12 && budget > 1.6e5) {
        past.push(ema); const n = past.length;
        if (n > 2 && ema > past[n - 3] * .9) budget = full, ema = -1e9;   // 두 번 줄여도 그대로면 기기가 30프레임으로 묶인 것(절전 모드) → 화질을 되돌리고 그만 조절
        else budget *= .62, ema = 16;
        slow = 0; resize = true;
      }
      X.raf = requestAnimationFrame(step);
    };
    X.raf = requestAnimationFrame(step);
  };
  X.stop = () => cancelAnimationFrame(X.raf);
  // 에픽·유니크용(shows.js): 기다림 없이 바로 시작. 못 쓰면 false
  X.open = (setup, keys) => { X.need(...(keys || [])); try { return !!X.gl && setup() !== false && ready(keys); } catch (e) { console.warn(`[${name}]`, e); return false; } };
  // 그래픽 메모리 돌려주기 (다음 prep에서 다시 만듦). 자주 나오는 이벤트가 쌓여 브라우저 한도를 넘지 않게
  X.free = () => { const gl = X.gl; if (!gl) return; X.gl = null; const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); X.canvas.remove(); };
  return X;
}

/* ---------- 계산 도구 ---------- */
const mgCl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mgSm = (a, b, x) => { x = mgCl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mgMix = (a, b, t) => a + (b - a) * t;
// 화면 좌표(px) → 셰이더 uv, 버튼의 위치·크기
const mgHalf = () => Math.min(innerWidth, innerHeight) / 2;
const mgUv = (x, y) => [(x - innerWidth / 2) / mgHalf(), -(y - innerHeight / 2) / mgHalf()];
function mgBtn() { const r = btn.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }
const mgV = {
  add: (a, b, k = 1) => a.map((x, i) => x + b[i] * k),
  mul: (a, k) => a.map((x) => x * k),
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); },
};
