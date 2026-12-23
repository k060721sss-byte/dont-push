// 에픽·유니크 등장 연출(gradeIntro)과 WebGL로 그리는 에픽·유니크 이벤트
// 필요: myth-gl.js(그리기 엔진), world-error.js(wePage = 지금 화면을 그림으로 옮김)  ·  부르는 곳: main.js, events/epic.js, events/unique.js
//
// 새로 만들 때: const X = mgEngine("이름", null, { 장면 }) → 이벤트에 prep: () => X.prep()
//   run 안에서 showGL(k, X, 준비, 그리기(t)). 그리는 동안 화면 전체를 덮고, 끝나면 그래픽 메모리를 돌려줌.
//   첫 프레임과 마지막 프레임은 진짜 화면과 똑같아야 이음새가 안 보임.

/* =========================================================
   ✨ 등급 등장 연출: 룰렛이 멈춘 직후, 이벤트 시작 전에
   에픽 0.5초 = 버튼에서 보라색 빛이 터짐  ·  유니크 1초 = 어두워지고 주황색 금이 번쩍 감
   ========================================================= */
function gradeIntro(grade) {
  const uniq = grade === "unique", D = uniq ? 1000 : 520;
  return new Promise((res) => {
    const cv = document.createElement("canvas"), g = cv.getContext("2d"), W = innerWidth, H = innerHeight;
    const s = Math.min(devicePixelRatio, PHONE ? 1.25 : 1.5), B = mgBtn(), far = Math.hypot(W, H);
    cv.className = "grade-intro"; cv.width = W * s; cv.height = H * s; document.body.appendChild(cv);
    const cracks = uniq ? introCracks(B, far) : null;
    const rays = Array.from({ length: 18 }, (_, i) => ({ a: (i + rand(-.3, .3)) / 18 * 6.283, w: rand(.03, .11), l: rand(.55, 1) }));
    const sparks = Array.from({ length: PHONE ? 26 : 44 }, () => ({ a: rand(0, 6.283), v: rand(.25, 1), w: rand(1.5, 4) }));
    const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    if (uniq) {
      noiseF(.3, { type: "lowpass", freq: 900, to: 120, vol: .2 }); tone(70, .35, { type: "sine", vol: .2 });
      later(() => { noise(.16, { vol: .4, hp: 1800 }); snd("thud", { vol: .9, rate: .8 }); cine.impact(.55); buzz([70]); }, 330);
      later(() => { noise(.1, { vol: .25, hp: 2600 }); buzz([30]); }, 520);
    } else { noiseF(.4, { type: "bandpass", freq: 500, to: 4200, vol: .25 }); arp([392, 587, 880], .06, { type: "triangle", vol: .09 }); buzz([25, 20, 45]); }
    btn.animate(uniq ? [{ scale: "1" }, { scale: ".94", offset: .3 }, { scale: "1.06", offset: .4 }, { scale: "1" }] : [{ scale: "1" }, { scale: ".9", offset: .2 }, { scale: "1.12", offset: .45 }, { scale: "1" }], { duration: D, easing: "ease-out" });
    const T0 = performance.now();
    const step = () => {
      const p = Math.min(1, (performance.now() - T0) / D);
      g.setTransform(s, 0, 0, s, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
      const dark = uniq ? .84 * mgSm(0, .28, p) * (1 - mgSm(.84, 1, p)) : .62 * mgSm(0, .18, p) * (1 - mgSm(.55, 1, p));
      g.fillStyle = uniq ? `rgba(16,6,2,${dark})` : `rgba(20,6,44,${dark})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      if (uniq) {
        const on = mgSm(.3, .34, p) * (1 - mgSm(.82, 1, p)), hit = Math.exp(-Math.max(0, p - .33) * 14) * on, grow = mgSm(.31, .6, p);
        glow(B.x, B.y, B.r * (1.7 + .9 * hit), "255,110,30", (.3 + .3 * hit) * on);
        for (const [w, c] of [[26, `rgba(255,80,10,${.10 * on})`], [11, `rgba(255,120,30,${.28 * on})`], [3.2, `rgba(255,214,150,${.95 * on})`]]) {
          g.strokeStyle = c; g.lineJoin = "round"; g.lineCap = "round";
          for (const k of cracks) {
            const n = mgCl((grow - k.t0) / (1 - k.t0)) * (k.p.length - 1); if (n <= 0) continue;
            for (let i = 0; i < n; i++) {
              const [x0, y0] = k.p[i], [x1, y1] = k.p[i + 1], f = Math.min(1, n - i);
              g.lineWidth = w * k.w * (1 - .75 * i / k.p.length) * (.8 + .6 * hit);
              g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); g.stroke();
            }
          }
        }
      } else {
        const q = mgSm(.12, .9, p), a = mgSm(.1, .22, p) * (1 - mgSm(.45, 1, p));
        glow(B.x, B.y, B.r * (1.6 + 3 * q), "150,70,255", .85 * a); glow(B.x, B.y, B.r * 1.5, "235,205,255", .6 * a);
        for (const r of rays) {                                    // 빛줄기
          const L = far * .75 * r.l * (.25 + .75 * q), an = r.a + q * .22, gr = g.createLinearGradient(B.x, B.y, B.x + Math.cos(an) * L, B.y + Math.sin(an) * L);
          gr.addColorStop(0, `rgba(190,130,255,${.5 * a})`); gr.addColorStop(1, "rgba(120,40,230,0)"); g.fillStyle = gr;
          g.beginPath(); g.moveTo(B.x, B.y); g.lineTo(B.x + Math.cos(an - r.w) * L, B.y + Math.sin(an - r.w) * L); g.lineTo(B.x + Math.cos(an + r.w) * L, B.y + Math.sin(an + r.w) * L); g.fill();
        }
        g.strokeStyle = `rgba(215,175,255,${.9 * a})`; g.lineWidth = 10 * (1 - q) + 1; g.beginPath(); g.arc(B.x, B.y, B.r * (1 + 3.2 * q), 0, 7); g.stroke();
        g.lineCap = "round";
        for (const k of sparks) {
          const e = 1 - Math.pow(1 - q, 2), d = B.r + far * .42 * k.v * e, l = 34 * k.v * (1 - q), c = Math.cos(k.a), n = Math.sin(k.a);
          g.strokeStyle = `rgba(235,210,255,${a})`; g.lineWidth = k.w; g.beginPath(); g.moveTo(B.x + c * (d - l), B.y + n * (d - l)); g.lineTo(B.x + c * d, B.y + n * d); g.stroke();
        }
      }
      if (p < 1) requestAnimationFrame(step); else { cv.remove(); res(); }
    };
    requestAnimationFrame(step);
  });
}
// 버튼 가장자리에서 화면 끝까지 뻗는 금 + 잔가지
function introCracks(B, far) {
  const out = [], N = 7, turn = rand(0, 6.28);
  const run = (x, y, a, len, w, t0, kids) => {
    const p = [[x, y]]; let left = len;
    while (left > 0) {
      const l = rand(.05, .11) * far * .6; const b = a + rand(-.55, .55); x += Math.cos(b) * l; y += Math.sin(b) * l; left -= l; p.push([x, y]);
      if (kids && Math.random() < .55) run(x, y, a + pick([-1, 1]) * rand(.5, 1), len * rand(.12, .28), w * .55, mgCl(t0 + (1 - left / len) * .7, 0, .9), false);
    }
    out.push({ p, w, t0 });
  };
  for (let i = 0; i < N; i++) { const a = turn + (i + rand(-.25, .25)) / N * 6.283; run(B.x + Math.cos(a) * B.r, B.y + Math.sin(a) * B.r, a, far * rand(.4, .75), rand(.7, 1.2), 0, true); }
  return out;
}

/* ---------- WebGL 이벤트 공통 ---------- */
// 신화용 음원 몇 개만 골라 미리 받기 (평소 로딩에는 영향 없음)
function showSounds(...names) {
  for (const n of names) if (!KNOWN.has(n)) { KNOWN.add(n); if (!WEB_OK) { const a = new Audio(sfxUrl(n)); a.preload = "auto"; SFX[n] = a; } }
  names.forEach(bufLoad);
}
// setup() = 텍스처 준비, frame(t) = [장면, 유니폼] 목록 (null이면 그만 그리고 캔버스를 걷음). WebGL이 안 되면 false
function showGL(k, X, setup, frame) {
  if (!X.open(setup)) return false;
  const T0 = performance.now();
  k.on(() => { X.stop(); X.free(); });
  X.run(k, () => (performance.now() - T0) / 1000, (t, cv) => { const l = frame(t); if (!l) { X.stop(); cv.remove(); } return l; });
  X.canvas.style.zIndex = 52;                                     // 상단바까지 덮음 (상단바도 그림 안에 있음)
  return true;
}
const showPage = (o) => wePage(Math.min(devicePixelRatio, 2, 2048 / Math.max(innerWidth, innerHeight)), o);

/* =========================================================
   🕳️ 블랙홀 (유니크, 9.6초): 화면 자체가 휘어지며 빨려 들어감
   0.0 구석에 까만 점 → 1.0 화면이 소용돌이치며 흘러 들어감 → 3.6 버티던 버튼까지 → 5.6 꿀꺽, 정적
   6.7 체했는지 전부 뱉음 → 7.9 버튼이 마지막으로 툭
   ========================================================= */
const BH_FS = MG_HEAD + `
uniform sampler2D uPage,uFull; uniform vec2 uH,uB0,uBp,uBs; uniform float uR,uA,uW,uBl,uBr,uBa,uD,uShow;
vec2 tx(vec2 p){ vec2 u=p*min(uRes.x,uRes.y)/uRes*.5+.5; return vec2(u.x,1.-u.y); }
void main(){
  vec2 uv=screen(),q=uv-uH; float r=length(q),px=2./min(uRes.x,uRes.y),R=uR;
  float th=atan(q.y,q.x);
  // 넓이를 지키며 흐르는 물처럼: 지금 r에 있는 것은 원래 s에 있던 것
  float s=sqrt(max(r*r-R*R,0.)+uA), tw=uW/(r*1.5+.32);
  float near=clamp((R*3.2-r)/(R*2.2+.001),0.,1.);
  float bl=uBl*(.10+.5*near)/(r+.25), jt=h2(gl_FragCoord.xy+uT)-.5;
  vec3 c=vec3(0.); float in1=0.;
  for(int i=0;i<10;i++){ float f=(float(i)+.5+jt)/10.-.5; float a=th+tw+f*bl; float ss=s*(1.+f*bl*.35); vec2 u=tx(uH+ss*vec2(cos(a),sin(a)));
    float ok=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); c+=texture2D(uPage,u).rgb*ok; in1+=ok; }
  c/=10.; in1/=10.;
  if(uBl<.001&&uA<.0001&&R<.001&&abs(uW)<.001){ c=texture2D(uPage,gl_FragCoord.xy/uRes*vec2(1.,-1.)+vec2(0.,1.)).rgb; in1=1.; }
  // 빨려 들어갈수록 붉고 어둡게
  float fall=smoothstep(R*1.02,R*2.6+.02,r); c*=mix(vec3(.55,.16,.05),vec3(1.),mix(1.,fall,step(.001,R)));
  c*=1.-.45*uD*smoothstep(1.6,.2,s-r);
  // 다 빨려 나간 빈자리: 안쪽으로 흐르는 결
  float lr=log(r+.02),sw=th+lr*1.3; vec2 dr=vec2(cos(sw),sin(sw)); float fl=fbm(dr*2.6+lr*.8+uT*.9); float fl2=n2(dr*7.+lr*1.5+uT*1.7);   // 방향을 cos·sin으로 (각도를 그대로 쓰면 왼쪽에 이음새가 생김)
  vec3 v=vec3(.030,.018,.022)+vec3(.30,.10,.04)*pow(fl,3.)*exp(-r*1.1)*1.3+vec3(.5,.22,.1)*pow(fl2,9.)*exp(-r*.9)*.5;
  c+=v*(1.-in1);
  // 버튼
  if(uBa>.5){ vec2 d=uv-uBp, ax=uH-uBp; float al=length(ax); ax=al>.001?ax/al:vec2(0.,1.); vec2 l=vec2(dot(d,ax),dot(d,vec2(-ax.y,ax.x)))/uBs; 
    vec2 w0=l.x*ax+l.y*vec2(-ax.y,ax.x); float cr=cos(uShow),sr=sin(uShow); w0=mat2(cr,-sr,sr,cr)*w0; float bl2=length(w0);
    float e=smoothstep(uBr,uBr-px*1.5/min(uBs.x,uBs.y),bl2); c=mix(c,texture2D(uFull,tx(uB0+w0)).rgb*mix(1.,fall,step(.001,R)*.8),e); }
  // 빛의 고리 + 기울어진 원반 (뒤쪽 빛이 위로 휘어 보임)
  vec3 g=vec3(0.);
  if(R>.0005){ float o=r-R; float ph=exp(-pow((r-R*1.07)/(R*.045+px),2.)); g+=vec3(1.,.72,.42)*ph*(1.1+.5*sin(th*2.+uT*3.));
    g+=vec3(1.,.42,.12)*exp(-max(o,0.)/(R*.55))*.45;
    float ti=.32,ct=cos(ti),st=sin(ti); vec2 e=mat2(ct,-st,st,ct)*q/R; float el=length(vec2(e.x,e.y*5.2)); float an=atan(e.y*5.2,e.x);
    float band=smoothstep(1.35,1.75,el)*smoothstep(4.4,2.,el); float str=.45+1.1*pow(n2(vec2(el*7.,0.)+vec2(cos(an-uT*4.5/el),sin(an-uT*4.5/el))*1.6),1.6); float dop=1.+.65*e.x/max(el,.001);
    float front=step(e.y,0.)+step(1.,r/R)*step(0.,e.y); vec3 dc=mix(vec3(1.,.34,.07),vec3(1.,.86,.62),smoothstep(3.6,1.6,el));
    g+=dc*band*str*dop*min(front,1.)*uD*1.7;
    float arc=smoothstep(1.12,1.25,r/R)*smoothstep(2.,1.3,r/R)*(.35+.65*smoothstep(-.4,.9,e.y)); g+=dc*arc*(.5+.8*n2(vec2(cos(th),sin(th))*5.+vec2(-uT*2.,r/R*9.)))*uD*1.1*dop; 
    float hole=smoothstep(R-px,R+px,r); c*=hole; g*=mix(hole,1.,step(e.y,0.)*band*uD); }
  g=1.-exp(-g*1.5); c=1.-(1.-clamp(c,0.,1.))*(1.-g);
  c+=uFlash*exp(-r*2.2)*vec3(1.,.7,.4);
  c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.018*uD;
  gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
const BH = mgEngine("블랙홀", null, { hole: BH_FS });
const blackholePrep = () => { BH.prep(); showSounds("my_sub_fall", "my_whoosh_deep", "my_sub_drop", "my_whoosh_long"); };
function blackholeShow(k) {
  const land = innerWidth > innerHeight, B = mgBtn(), b0 = mgUv(B.x, B.y), br = (B.r - .5) / mgHalf();
  const h0 = land ? [.74, .42] : [.42, Math.min(1.15, innerHeight / innerWidth * .62)], h1 = [0, land ? .02 : .1];
  const TS = 2.75, holeAt = (t) => { const m = mgSm(2.2, 4.6, t); return [mgMix(h0[0], h1[0], m), mgMix(h0[1], h1[1], m)]; };   // TS = 버튼이 끌려가기 시작하는 때
  const hs = holeAt(TS), dl = Math.hypot(b0[0] - hs[0], b0[1] - hs[1]), a0 = Math.atan2(b0[1] - hs[1], b0[0] - hs[0]);
  const ok = showGL(k, BH, () => { BH.texture("uFull", showPage()); BH.texture("uPage", showPage({ noBtn: true })); }, (t) => {
    if (t > 8) return null;
    const out = mgSm(6.72, 7.45, t), eo = 1 - Math.pow(1 - mgCl((t - 6.72) / .85), 3), H = holeAt(t);
    const gulp = Math.exp(-Math.pow((t - 5.72) * 6, 2)), sick = mgSm(6.05, 6.7, t) * (1 - out);
    let R = .055 * mgSm(.1, .5, t) + .05 * mgSm(1, 2.2, t) + .17 * mgSm(2.6, 4.8, t) + .07 * gulp;
    R *= 1 + sick * (.10 * Math.sin(t * 43) + .18 * mgSm(6.4, 6.7, t)); R *= 1 - eo;
    const s = Math.max(0, t - .9), A = (.02 * s + .035 * s * s * s + .0006 * Math.pow(s, 6.4)) * (t < 6.72 ? 1 : 0), Am = Math.min(A, 14);
    const back = t >= 6.72 ? 9 * Math.pow(1 - mgCl((t - 6.72) / .9), 4) : 0;                       // 뱉을 때: 바깥에서 제자리로
    const W = t < 6.72 ? .10 * mgSm(.4, 1.6, t) + .11 * s * s * .55 : -1.9 * Math.pow(1 - mgCl((t - 6.72) / 1.05), 3);
    // 버튼: 버티다가 → 끌려가 한 바퀴 반 돌고 → 꿀꺽 → 마지막에 튀어나옴
    let bp = b0, bs = [1, 1], rot = 0, on = 1;
    if (t < TS) { const j = .012 * mgSm(1.4, TS, t); bp = [b0[0] + j * Math.sin(t * 71), b0[1] + j * Math.cos(t * 83)]; const p = mgSm(1.8, TS, t) * .1; bs = [1 + p, 1 - p * .6]; }
    else if (t < 5.65) {
      const p = (t - TS) / (5.65 - TS), away = land ? .66 : .72, d = mgMix(dl, away, mgSm(0, .4, p)) * (1 - Math.pow(mgSm(.4, 1, p), 1.5)), an = a0 - 3 * p - 7.5 * p * p * p;
      const sz = 1 - .55 * mgSm(.1, 1, p), st = 1.1 + 1.5 * Math.pow(p, 3);
      bp = [H[0] + d * Math.cos(an), H[1] + d * Math.sin(an)]; bs = [sz * st, sz / Math.pow(st, .8)]; rot = -5 * p * p;
    } else if (t < 7.05) on = 0;
    else {
      const p = mgCl((t - 7.05) / .8), e = p < .62 ? Math.pow(p / .62, .7) : 1, hop = p < .62 ? Math.sin(p / .62 * 3.1416) * .55 : Math.abs(Math.sin((p - .62) / .38 * 6.2832)) * .07 * (1 - (p - .62) / .38), sz = mgMix(.25, 1, e);
      bp = [mgMix(H[0], b0[0], e), mgMix(H[1], b0[1], e) + hop]; const q = p > .62 ? Math.exp(-(p - .62) * 16) * .16 : 0; bs = [sz * (1 - q * (p < 1)), sz * (1 + q * (p < 1))]; rot = 12.566 * (1 - e);
    }
    const D = mgSm(3.4, 5, t) * (1 - out);
    return [["hole", { uH: H, uR: Math.max(0, R), uA: Math.max(0, Am + back), uW: Math.abs(W) < .002 ? 0 : W, uBl: t < .9 ? 0 : t > 7.7 ? 0 : Math.min(1, s * .25) * (1 - out * .9), uB0: b0, uBp: bp, uBs: bs, uShow: rot, uBr: br, uBa: on, uD: D,
      uFlash: .8 * Math.exp(-Math.pow((t - 6.8) * 9, 2)) }]];
  });
  const at = k.at;
  if (!ok) {                                                      // WebGL이 안 되는 기기
    fxDim(k, .8, { color: "2,0,10", ms: 900 });
    k.anim(panel, [{ scale: "1", rotate: "0deg" }, { scale: "0", rotate: "720deg" }], { duration: 3600, delay: 1200, easing: "ease-in", fill: "forwards" });
    at(6720, () => k.anim(panel, [{ scale: "0", rotate: "-360deg" }, { scale: "1", rotate: "0deg" }], { duration: 800, easing: "ease-out", fill: "forwards" }));
  }
  // 소리
  tone(520, .5, { type: "sine", vol: .07, slide: .3 }); noiseF(1.2, { type: "lowpass", freq: 300, to: 70, vol: .25 });
  at(900, () => { cine.rumble(4.8, .75); k.snd("my_whoosh_deep", { vol: .7 }); });
  at(2000, () => { noiseF(3.6, { type: "bandpass", freq: 260, to: 2600, vol: .3 }); buzz([30, 60, 30, 50, 30, 40, 30, 30, 40, 20, 60]); });
  at(2600, () => { tone(150, 3, { type: "sawtooth", vol: .035, slide: 3.2 }); snd("creak", { vol: .6, rate: .8 }); });
  at(2750, () => { snd("squeak", { vol: .7 }); k.snd("my_whoosh_long", { vol: .7 }); });
  at(5650, () => { tone(230, .22, { type: "sine", vol: .4, slide: .3 }); snd("bubble", { vol: .9, rate: .55 }); k.snd("my_sub_drop", { vol: .8 }); buzz([120]); });
  at(6050, () => { tone(82, .6, { type: "sine", vol: .22, slide: 1.5 }); snd("babble", { vol: .6, rate: .5 }); });
  at(6250, () => fxFloat(k, "…욱", innerWidth / 2, innerHeight * .28, { size: 44, ms: 700, rise: 14 }).style.zIndex = 60);
  at(6720, () => { cine.impact(1); snd("popper", { vol: .8, rate: .7 }); noiseF(.9, { type: "lowpass", freq: 5000, to: 200, vol: .5 }); buzz([250]); });
  at(7050, () => snd("whistle_fall", { vol: .4, rate: 1.7 }));
  at(7550, () => { snd("thud", { vol: 1 }); buzz([60]); });
  at(7760, () => snd("thud", { vol: .4, rate: 1.3 }));
  at(8050, () => { btnFace(k, "sad"); speak("…나 맛없대", 1500); snd("babble", { vol: .5 }); });
  at(9600, k.end);
}

/* =========================================================
   🎆 폭죽 쇼 (에픽, 7.8초): 화면이 밤이 되고, 터질 때마다 버튼과 패널이 그 색으로 물듦
   마지막 한 발은 하늘에 글자를 쓴다: "누르지 마시오"
   ========================================================= */
const FW_NIGHT = MG_HEAD + `
uniform sampler2D uPage; uniform float uN,uSh; uniform vec4 uPan; uniform vec3 uBt; uniform vec3 uLp[10]; uniform vec3 uLc[10]; uniform vec4 uRk[6];
void main(){
  vec2 uv=screen(),u=gl_FragCoord.xy/uRes; u.y=1.-u.y; vec3 page=texture2D(uPage,u).rgb; float px=2./min(uRes.x,uRes.y);
  float in1=step(uPan.x,uv.x)*step(uv.x,uPan.z)*step(uPan.y,uv.y)*step(uv.y,uPan.w); vec2 sh=vec2(uSh,-uSh); vec2 pa=abs(uv-(uPan.xy+uPan.zw)*.5+sh*.5),pb=abs(uv-(uPan.xy+uPan.zw)*.5-sh*.5),hf=(uPan.zw-uPan.xy-uSh)*.5; in1*=max(step(pa.x,hf.x)*step(pa.y,hf.y),step(pb.x,hf.x)*step(pb.y,hf.y));   // 패널 + 그림자 (모서리 빈칸 제외)
  float hy=uv.y*min(uRes.x,uRes.y)/uRes.y;
  vec3 sky=mix(vec3(.075,.070,.155),vec3(.010,.014,.050),smoothstep(-1.,.7,hy));
  vec2 sg=uv*26.,si=floor(sg),sf=fract(sg)-.5-(vec2(h2(si+1.),h2(si+2.))-.5)*.7; sky+=vec3(.8,.88,1.)*step(.90,h2(si+4.))*exp(-dot(sf,sf)*420.)*(.4+.5*sin(uT*3.+h2(si)*40.));
  // 불빛에 비친 연기
  float smoke=fbm(uv*1.7+vec2(uT*.06,-uT*.03)); smoke*=smoke;
  vec2 nb=(uv-uBt.xy)/uBt.z; float rb=length(nb); float dome=step(rb,1.); vec3 n=normalize(vec3(nb*dome*.85,1.05-dome*.35*rb));
  vec3 lit=vec3(.055,.065,.15),spec=vec3(0.),air=vec3(0.);
  for(int i=0;i<10;i++){ vec3 c=uLc[i]; if(c.r+c.g+c.b<.004) continue; vec2 d=uLp[i].xy-uv; float d2=dot(d,d);
    vec3 L=normalize(vec3(d,.55)); lit+=c*max(dot(n,L),0.)*1.15/(1.+d2*1.1); float sp=pow(max(dot(reflect(vec3(0.,0.,-1.),n),L),0.),26.); spec+=c*sp*dome*1.5;
    air+=c*(.07*exp(-d2*1.6)+smoke*.75*exp(-d2*2.6)); }
  vec3 wall=page*page*lit*1.25+page*lit*.35+spec*.8;
  vec3 col=mix(sky+air,wall+air*.12,in1);
  // 올라가는 불꽃 꼬리
  for(int i=0;i<6;i++){ vec4 k=uRk[i]; if(k.w<.01) continue; vec2 d=uv-k.xy; float dn=-d.y; float w=.004+.010*clamp(dn/.5,0.,1.); float x=d.x+.006*sin(d.y*60.+uT*40.)*clamp(dn*3.,0.,1.);
    float tr=step(0.,dn)*exp(-dn*5.)*exp(-x*x/(w*w))*(.5+.8*h2(floor(vec2(d.x*220.,d.y*150.-uT*30.)))); col+=vec3(1.,.66,.28)*k.w*(tr*1.1+.00022/(dot(d,d)+.0002)); }
  col=1.-exp(-col*1.35); col+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.016;
  gl_FragColor=vec4(mix(page,clamp(col,0.,1.),uN),1.); }
`;
const FW_FRAG = `precision mediump float; varying vec4 vC; varying float vS; void main(){ gl_FragColor=vec4(vC.rgb*vC.a*exp(-vS*vS*3.2),0.); }`;   // 알파 0 = 빛을 더하기만 함
const FW_RIBBON = `
attribute vec3 aD; attribute vec2 aR,aG; uniform vec2 uRes,uP; uniform float uAge,uLife,uTail,uSpd,uGrav,uW,uTw,uRing; uniform vec3 uC1,uC2; varying vec4 vC; varying float vS;
vec2 at(float t){ float e=(1.-exp(-2.3*t))/2.3; vec3 d=aD; if(uRing>.5) d=normalize(vec3(d.x,d.y*.45+d.x*.25,d.z*.2)+.0001); d*=uSpd*(uRing>.5?1.:(.55+.45*aR.x));
  return uP+d.xy*e/(1.-d.z*e*.22)-vec2(0.,uGrav*(t-e)); }
void main(){ float life=uLife*(.65+.35*aR.y),g=aG.x; float t=max(0.,uAge-g*uTail*min(1.,uAge*1.6)); vec2 p=at(t),v=at(t+.02)-p; v=normalize(v+vec2(1e-5,0.)); 
  float k=clamp(uAge/life,0.,1.),br=pow(1.-g,1.7)*(1.-k*k)*step(uAge,life); br*=mix(1.,.35+1.3*step(.5,fract(sin(aR.x*91.+floor(uAge*22.))*917.)),uTw*smoothstep(.35,.6,k));
  vec3 c=mix(vec3(1.,.96,.88),uC1,smoothstep(.0,.13,k+g*.25)); c=mix(c,uC2,smoothstep(.35,.85,k+g*.3)); vC=vec4(c*(1.+2.*exp(-uAge*7.)),br); vS=aG.y;
  p+=vec2(-v.y,v.x)*aG.y*uW*(1.-.6*g); vec2 as=uRes/min(uRes.x,uRes.y); gl_Position=vec4(p/as,0.,1.); }
`;
const FW_WORD = `
attribute vec2 aT,aR,aG; uniform vec2 uRes,uP; uniform float uAge,uScale; varying vec4 vC; varying float vS;
vec2 at(float t){ float e=1.-exp(-t*(3.4+aR.x*1.4)); float f=max(0.,t-1.55-aR.y*.25); vec2 q=aT*uScale; return uP+q*e+vec2(sin(aR.x*40.+t*2.)*.004,.10*sin(min(e,1.)*3.14)*(1.-e))-vec2(-q.x*.12*f,.42*f*f); }
void main(){ float g=aG.x,t=max(0.,uAge-g*(.10+.16*smoothstep(1.5,1.9,uAge))); vec2 p=at(t),v=at(t+.02)-p; v=normalize(v+vec2(0.,.0012)); p-=v*(g-.35)*.030*uScale;   // 멈춰 있어도 점으로 보이게
  float br=pow(1.-g,1.2)*(1.-smoothstep(1.55+aR.x*.25,2.0+aR.x*.2,uAge))*mix(.006,1.,smoothstep(.1,.7,uAge)); br*=.85+.3*step(.4,fract(sin(aR.x*91.+floor(uAge*18.))*917.));
  vec3 c=mix(vec3(1.,.95,.85),vec3(1.,.70,.25),smoothstep(.1,.5,uAge)); c=mix(c,vec3(1.,.30,.10),smoothstep(1.6,2.2,uAge)); vC=vec4(c*(1.1+2.*exp(-uAge*6.)),br); vS=aG.y;
  p+=vec2(-v.y,v.x)*aG.y*.0150*uScale; vec2 as=uRes/min(uRes.x,uRes.y); gl_Position=vec4(p/as,0.,1.); }
`;
// 불꽃 하나 = 꼬리 달린 띠. pts(i) = 그 불꽃의 고유 값들
function fwMesh(n, seg, attrs, pts) {
  const d = [];
  for (let i = 0; i < n; i++) { const a = pts(i); for (let j = 0; j < seg; j++) for (const [u, v] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) d.push(...a, (j + u) / seg, v); }
  return { attrs, data: new Float32Array(d), count: n * seg * 6, depth: false };
}
const FW = mgEngine("폭죽 쇼", null, {
  night: FW_NIGHT,
  shell: { vs: FW_RIBBON, fs: FW_FRAG, mesh: () => fwMesh(PHONE ? 110 : 170, 12, [["aD", 3], ["aR", 2], ["aG", 2]], () => {
    const z = rand(-1, 1), a = rand(0, 6.2832), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z, Math.random(), Math.random()];
  }) },
  word: { vs: FW_WORD, fs: FW_FRAG, mesh: () => {                 // 글자를 점으로 찍어 불꽃 자리로 씀
    const cv = document.createElement("canvas"), W = cv.width = 720, H = cv.height = 150, g = cv.getContext("2d"), text = tr("누르지 마시오"); let fs = 130;
    const font = () => { g.font = `${fs}px "Do Hyeon", sans-serif`; }; font(); while (g.measureText(text).width > W - 10 && fs > 20) { fs -= 4; font(); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, H / 2);
    const px = g.getImageData(0, 0, W, H).data, p = [], st = 4;
    for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) if (px[(y * W + x) * 4 + 3] > 120) p.push([(x + rand(-1, 1)) / W * 2 - 1, -((y + rand(-1, 1)) - H / 2) / W * 2]);
    return fwMesh(p.length, 6, [["aT", 2], ["aR", 2], ["aG", 2]], (i) => [...p[i], Math.random(), Math.random()]);
  } },
});
const fireworksPrep = () => { FW.prep(); showSounds("my_explosion_far", "my_boom_wide", "my_sparkle"); };
const FW_END = 7.8;
function fireworksShow(k) {
  const hy = innerHeight / Math.min(innerWidth, innerHeight), hx = innerWidth / Math.min(innerWidth, innerHeight), rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1.5));
  const PINK = ["#ff4f9a", "#ff9ad0"], GOLD = ["#ffc53a", "#ff7a1a"], CYAN = ["#22d8ff", "#4a7bff"], VIO = ["#b06bff", "#ff5fd0"], LIME = ["#8dff3a", "#22e0a0"], RED = ["#ff4a2a", "#ffb03a"];
  // [터지는 시각, x, y(화면 비율 -1~1), 색, 크기, 종류]. 종류: 0 국화 · 1 버드나무(길게 늘어짐) · 2 고리
  const S = [[1.05, -.55, .5, PINK, 1, 0], [1.7, .58, .62, CYAN, 1.05, 0], [2.3, -.1, .55, GOLD, 1.15, 1], [2.85, .62, .28, VIO, .95, 2], [3.05, -.66, .3, LIME, .95, 0],
    [3.7, -.36, .66, RED, 1, 0], [3.9, .4, .6, PINK, 1, 2], [4.1, -.72, .45, VIO, 1, 0], [4.25, .74, .55, LIME, 1, 0], [4.4, 0, .45, GOLD, 1.35, 1]]
    .map(([t, x, y, c, z, kind], i) => ({ t, x: x * hx * .86, y: y * hy, c: c.map(rgb), z, kind, up: i < 5 ? .8 : .55 }));
  const LAST = 5.2, pr = panel.getBoundingClientRect(), p0 = mgUv(pr.left, pr.bottom + 8), p1 = mgUv(pr.right + 8, pr.top), B = mgBtn(), bc = mgUv(B.x, B.y);
  const wide = Math.min(hx * .92, 1.5, Math.max(.7, (hy - p1[1]) / .34)), wy = Math.max(.5 * hy, Math.min(hy - .21 * wide, p1[1] + .22 * wide));   // 글자는 패널 바로 위 하늘에
  const ok = showGL(k, FW, () => FW.texture("uPage", showPage()), (t) => {
    if (t > 7.55) return null;
    const lp = [], lc = [], rk = [], out = [];
    const light = (x, y, c, i) => { if (lp.length < 30) { lp.push(x, y, 0); lc.push(...c.map((v) => v * i)); } };
    if (t > LAST) light(0, wy, [1, .62, .24], 1.1 * Math.exp(-(t - LAST) * 1.1) * (1 + .12 * Math.sin(t * 37)));
    for (const s of S.slice().reverse()) {
      const a = t - s.t;
      if (a < 0 && a > -s.up) { const p = 1 + a / s.up, e = 1 - Math.pow(1 - p, 2); rk.push(s.x * (.9 + .1 * e), mgMix(-hy - .1, s.y, e), 0, 1); }
      if (a >= 0 && a < 2.6) {
        const w = s.kind === 1; light(s.x, s.y - a * .1, s.c[0], 1.9 * s.z * Math.exp(-a * (w ? 1.6 : 2.6)));
        out.push(["shell", { uP: [s.x, s.y], uAge: a, uLife: w ? 2.5 : 1.7, uTail: w ? .85 : .34, uSpd: (s.kind === 2 ? 1.25 : 1.75) * s.z, uGrav: w ? .30 : .16, uW: PHONE ? .0085 : .0062, uTw: s.kind === 2 ? 0 : 1, uRing: s.kind === 2 ? 1 : 0, uC1: s.c[0], uC2: s.c[1] }]);
      }
    }
    if (t > 4.45 && t < LAST) { const p = (t - 4.45) / (LAST - 4.45), e = 1 - Math.pow(1 - p, 2); rk.unshift(0, mgMix(-hy - .1, wy, e), 0, 2.2); }
    if (t >= LAST) out.push(["word", { uP: [0, wy], uAge: t - LAST, uScale: wide }]);
    while (lp.length < 30) { lp.push(0, 0, 0); lc.push(0, 0, 0); } while (rk.length < 24) rk.push(0, 0, 0, 0);
    return [["night", { uN: mgSm(0, .45, t) * (1 - mgSm(7.05, 7.5, t)), uSh: 8 / mgHalf(), uPan: [p0[0], p0[1], p1[0], p1[1]], uBt: [bc[0], bc[1], B.r / mgHalf()], uLp: lp, uLc: lc, uRk: rk.slice(0, 24) }], ...out];
  });
  if (!ok) { fxDim(k, .8, { color: "4,6,30", ms: 500 }); S.forEach((s) => fxRocket(k, .5 + s.x / hx / 2, .5 - s.y / hy / 2, ["#ff5fa2", "#f6c22b", "#00e5ff", "#ffffff"], s.t * 1000 - 620)); }
  // 소리: 쉬익 → 펑 → 타닥타닥
  const boom = (z, x) => { snd("firework", { vol: Math.min(1, .6 * z), rate: rand(.8, 1.05) }); tone(95, .5, { type: "sine", vol: .3 * z, slide: .35 }); noiseF(.55, { type: "lowpass", freq: 2600, to: 160, vol: .3 * z }); buzz([25]); };
  if (ok) S.forEach((s) => {
    k.at((s.t - s.up) * 1000, () => { tone(rand(480, 620), s.up, { type: "sine", vol: .03, slide: 2.6 }); noiseF(s.up, { type: "bandpass", freq: 1400, to: 3600, vol: .05 }); });
    k.at(s.t * 1000, () => boom(s.z));
    for (let i = 0; i < (s.kind === 1 ? 12 : 6); i++) k.at(s.t * 1000 + 450 + rand(0, 700), () => noise(.025, { vol: rand(.05, .14), hp: 3500 }));
  });
  k.at(4450, () => { tone(300, .75, { type: "sine", vol: .07, slide: 4 }); noiseF(.75, { type: "bandpass", freq: 700, to: 4200, vol: .14 }); });
  k.at(LAST * 1000, () => { k.snd("my_boom_wide", { vol: .9 }); boom(1.4); cine.impact(.8); snd("my_sparkle", { vol: .6, at: 250 }); buzz([120, 40, 60]); revealNow(); });
  k.at(6100, () => snd("cheer", { vol: .55 }));
  k.at(7450, () => setHint("하늘에도 적혀 있었다"));
  k.at(FW_END * 1000, k.end);
}

/* =========================================================
   🧩 shows-epic.js·shows-unique.js가 같이 쓰는 셰이더 조각
   ========================================================= */
// 화면 그림(uPage), 패널 자리(uPan·uSh), 버튼 자리(uBt = 중심·반지름). lit() = 어두운 방에서 빛 하나를 받은 패널
const SH_COMMON = MG_HEAD + `
uniform sampler2D uPage; uniform vec4 uPan; uniform vec3 uBt; uniform float uSh;
vec2 tx(vec2 p){ vec2 u=p*min(uRes.x,uRes.y)/uRes*.5+.5; return vec2(u.x,1.-u.y); }
vec3 page(vec2 p){ return texture2D(uPage,clamp(tx(p),0.,1.)).rgb; }
float pmask(vec2 p){ vec2 c=(uPan.xy+uPan.zw)*.5,s=vec2(uSh,-uSh)*.5,h=(uPan.zw-uPan.xy-uSh)*.5; vec2 a=abs(p-c+s),b=abs(p-c-s); return max(step(a.x,h.x)*step(a.y,h.y),step(b.x,h.x)*step(b.y,h.y)); }
vec3 bump(vec2 p){ vec2 q=(p-uBt.xy)/uBt.z; float d=step(dot(q,q),1.); return normalize(vec3(q*d*.85,1.05-d*.35*length(q))); }
vec3 lamp(vec2 p,vec3 n,vec3 lp,vec3 lc){ vec3 L=vec3(lp.xy-p,lp.z); float d2=dot(L,L); L/=sqrt(d2); float g=step(length(p-uBt.xy),uBt.z); return lc*(max(dot(n,L),0.)*1.2/(1.+d2)); }
float gloss(vec2 p,vec3 n,vec3 lp){ vec3 L=normalize(vec3(lp.xy-p,lp.z)); return pow(max(dot(reflect(vec3(0.,0.,-1.),n),L),0.),26.)*step(length(p-uBt.xy),uBt.z); }
`;
// 3D 버튼: 까만 받침 + 빨간 덮개. 앞면은 진짜 버튼 그림을 입힘. uM = 회전, uP3 = 화면 위치·크기
const SH_BUTTON3 = `
uniform sampler2D uFull; uniform mat3 uM; uniform vec3 uP3; uniform float uBare,uBite;
float sdBtn(vec3 p){ float r=length(p.xy); vec2 a=abs(vec2(r,p.z+.30))-vec2(.92,.10); float b=length(max(a,0.))+min(max(a.x,a.y),0.)-.05;
  vec2 c=abs(vec2(r,p.z-.02-.10*(1.-r*r)))-vec2(.86,.16); float d=min(b,length(max(c,0.))+min(max(c.x,c.y),0.)-.13);
  if(uBite>0.){ vec2 k=p.xy-vec2(.86,.62); float a=atan(k.y,k.x); d=max(d,(.60+.045*abs(sin(a*7.)))*uBite-length(k)); } return d; }
#ifdef HORNS
// 보스전: 뿔, 화난 눈, 이빨 난 입, 용암 금 (js/shows-unique.js)
uniform float uDmg,uWake,uJaw,uHit,uDie,uKO; uniform vec2 uLk;
float seg(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h)-mix(r1,r2,h); }
float horn(vec3 p){ p.x=abs(p.x); float w=max(uWake,.001); p=(p-vec3(.60,.62,-.05))/w; float d=min(seg(p,vec3(-.1,-.1,0.),vec3(.30,.30,.05),.22,.165),min(seg(p,vec3(.30,.30,.05),vec3(.42,.70,.14),.165,.095),seg(p,vec3(.42,.70,.14),vec3(.26,1.06,.30),.095,.008))); return d*w+(1.-step(.02,uWake)); }
float sdAll(vec3 p){ return min(sdBtn(p),horn(p)); }
vec2 lava(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec2 r=o+.5+(vec2(h2(i+o+3.),h2(i+o+9.))-.5)*.85-f; float d=dot(r,r); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return vec2(sqrt(b)-sqrt(a),0.); }
#else
float sdAll(vec3 p){ return sdBtn(p); }
#endif
vec3 nBtn(vec3 p){ vec2 e=vec2(.004,-.004); return normalize(e.xyy*sdAll(p+e.xyy)+e.yyx*sdAll(p+e.yyx)+e.yxy*sdAll(p+e.yxy)+e.xxx*sdAll(p+e.xxx)); }
// L = 빛 방향(화면 기준), lc = 빛 색, am = 둘레 빛. 돌려주는 값의 a = 가려짐
vec4 btn3(vec2 uv,vec3 L,vec3 lc,vec3 am){ vec2 q=(uv-uP3.xy)/uP3.z; 
#ifdef HORNS
  if(dot(q,q)>4.4) return vec4(0.);
#else
  if(dot(q,q)>1.9) return vec4(0.);
#endif
 
  vec3 o=vec3(q*1.0,3.)*uM,d=normalize(vec3(q*.05,-1.))*uM; float t=1.4; float s=1.; for(int i=0;i<34;i++){ s=sdAll(o+d*t); if(s<.003||t>5.) break; t+=s*.92; }
  if(s>.03) return vec4(0.); vec3 p=o+d*t,n=nBtn(p); float red=step(-.19,p.z); float fr=smoothstep(.55,.85,n.z)*red*(1.-uBare);
  vec3 c=mix(vec3(.022),vec3(.62,.035,.015),red); vec3 tex=texture2D(uFull,tx(uBt.xy+p.xy*uBt.z*.985)).rgb; c=mix(c,tex*tex,fr); vec3 em=vec3(0.);
#ifdef HORNS
  float hn=step(horn(p),sdBtn(p)); vec2 f=p.xy; vec3 plain=vec3(.50,.022,.012); c=mix(c,plain,fr*smoothstep(.1,.5,uWake)); c=mix(c,mix(vec3(.30,.24,.17),vec3(.05,.035,.03),smoothstep(1.5,.75,length(p.xy)))*(.75+.35*sin(length(p.xy-vec2(sign(p.x)*.6,.6))*44.)),hn);
  float dead=1.; if(uDie>0.){ float bn=fbm(p.xy*2.6+4.)*.75+.25*length(p.xy)*.6; float th=uDie*1.05; if(bn<th-.02) return vec4(0.); em+=vec3(2.6,1.0,.25)*smoothstep(th+.10,th,bn); }
  float ew=smoothstep(.3,.9,uWake); vec2 lk=uLk; vec2 e=vec2(abs(f.x)-.36,f.y-.17); float brow=.075+.52*e.x; float ey=max(length(e/vec2(.25,.19))-1.,(e.y-brow*ew)*6.); if(uKO>.5) ey=min(abs(e.x-e.y),abs(e.x+e.y))*7.-.32+step(.17,length(e))*9.; float eo=smoothstep(.06,-.06,ey)*ew*(1.-hn)*step(0.,n.z);
  float ring=smoothstep(.55,.0,ey)*ew*(1.-hn); c*=1.-.75*ring*step(0.,n.z); em+=eo*mix(vec3(1.7,1.05,.22),vec3(2.4,.55,.10),smoothstep(-1.,0.,ey)); vec2 pu=vec2(f.x-sign(f.x)*.33-lk.x,f.y-.14-lk.y); if(uKO<.5) em*=1.-eo*smoothstep(.055,.035,length(pu*vec2(1.7,.8)));
  // 입
  float my=-.36+.55*f.x*f.x,mh=.03+.15*uJaw; float zu=abs(fract(f.x*4.+.5)-.5)*2.,zl=abs(fract(f.x*4.)-.5)*2.; float up=my+mh-zu*mh*.85,lo=my-mh+zl*mh*.85; float mi=smoothstep(0.,.02,min(up-f.y,f.y-lo))*smoothstep(.52,.46,abs(f.x))*ew*step(0.,n.z)*(1.-hn); float mo=smoothstep(.05,0.,abs(f.y-my)-mh)*smoothstep(.58,.50,abs(f.x))*ew*step(0.,n.z)*(1.-hn); c=mix(c,vec3(.75,.66,.48),mo*step(.2,uJaw)); c*=1.-.6*mo*(1.-step(.2,uJaw)); c*=1.-mi; em+=mi*vec3(1.6,.42,.06)*(.6+.6*n2(f*9.-vec2(0.,uT*3.)));
  // 용암 금
  if(uDmg>.01){ float v=lava(p.xy*2.7+vec2(0.,p.z*1.3)).x; float gate=smoothstep(1.-uDmg,1.02-uDmg*.9,n2(p.xy*2.1+11.)*.75+.25*n2(p.xy*5.)+.12); float w=.02+.085*uDmg; float k=smoothstep(w,w*.25,v)*gate*(1.-eo)*(1.-mi); c*=1.-.8*smoothstep(w*2.4,w,v)*gate; em+=k*vec3(2.2,.62,.09)*(.7+.5*sin(uT*7.+p.x*5.)*.5+uHit); }
  em+=c*uHit*2.2;
#endif
  vec3 nw=uM*n,h=normalize(L+vec3(0.,0.,1.)); float df=max(dot(nw,L),0.),sp=pow(max(dot(nw,h),0.),48.); float rim=pow(1.-max(nw.z,0.),3.);
  c=c*(am+lc*df)+lc*sp*.55*(.35+.65*red)+(am*.6+lc*.10)*rim+em; return vec4(c,smoothstep(.03,.006,s)); }
`;
// 3D 회전 행렬 (x → y → z 순서, WebGL 열 우선)
function shRot(x, y, z) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
}
// 화면 자리 값 묶음
function shPlace() {
  const m = mgHalf(), r = panel.getBoundingClientRect(), a = mgUv(r.left, r.bottom + 8), b = mgUv(r.right + 8, r.top), B = mgBtn(), c = mgUv(B.x, B.y);
  return { U: { uPan: [...a, ...b], uSh: 8 / m, uBt: [c[0], c[1], (B.r - .5) / m] }, B, b: c, br: (B.r - .5) / m, hx: innerWidth / 2 / m, hy: innerHeight / 2 / m, land: innerWidth > innerHeight };
}
const shPeak = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
const shCap = (k, text, y, ms = 900, size = 40) => fxFloat(k, text, innerWidth / 2, innerHeight * y, { size: Math.min(size, innerWidth * .1), ms, rise: 14 });
