// 신화 · 세계 오류 (30초). WebGL로 직접 그림
// 필요: myth-gl.js(그리기 엔진), cinematics.js(cineKit)  ·  부르는 곳: events/mythic.js
//
//  0.0 오류창: 꺼진 화면에서 바로 명령창 → 3.4 게임 화면이 돌아오고 오류창이 쏟아짐 → 5.8 멈춤
//  6.1 게임 화면이 3D 조각으로 부서짐 → 그 뒤에 똑같은 화면 수천 개가 떠 있음
// 11.2 그중 하나가 고장 → 전부 빨갛게 번짐 → 15.0 뚝 꺼짐, 정적
// 16.4 재부팅: 점 1개 → 흑백 → 8비트 → 뼈대 → 진짜 화면
// 24.6 진짜 화면으로 이어짐 + 패치 노트 창
//
// 소리: assets/sfx/myth/world_error.mp3 ← tools/world-error-sound.py (시각을 바꾸면 같이 고칠 것)

/* ---------- 셰이더 ---------- */
// 끝없이 늘어선 게임 화면들. 카메라 길(path) 둘레는 비워서 부딪히지 않게 함
const WE_LATTICE = MG_HEAD + `
uniform sampler2D uCard; uniform float uZ,uInf,uHero,uRoll,uSpd,uFall,uAsp; uniform vec2 uLook;
vec2 path(float z){ return vec2(sin(z*.16)*1.5,cos(z*.13)*1.1); }
void main(){
  vec2 uv=screen(); uv.y*=1.+uFall*uFall*90.; float lim=uRes.y/min(uRes.x,uRes.y); if(abs(uv.y)>lim){ float q=abs(uv.y)-lim; gl_FragColor=vec4(vec3(.9,.25,.2)*exp(-q*.35)*uFall*.5,1.); return; } float cr=cos(uRoll),sr=sin(uRoll); uv=mat2(cr,-sr,sr,cr)*uv;
  vec3 o=vec3(path(uZ),uZ),d=vec3((uv+uLook)*uFov,1.); vec3 col=vec3(0.); float S=1.9; vec2 C=vec2(1.55,1.55/uAsp*1.12); vec2 hw=vec2(.5,.5/uAsp);
  float k0=ceil((uZ+.12)/S),best=1e4; vec2 bu=vec2(0.); float bid=0.,binf=0.,bz=0.; vec2 bc=vec2(0.); bool hit=false; vec3 glow=vec3(0.);
  for(int i=0;i<16;i++){ float z=(k0+float(i))*S; if(z>uHero-.4) { if(z-S<uHero-.4){ float t=uHero-uZ; vec2 p=(o+d*t).xy-path(uHero); if(abs(p.x)<hw.x&&abs(p.y)<hw.y){ best=t; bu=p; bid=777.; bz=uHero; bc=path(uHero); hit=true; break; } } }
    float t=z-uZ; vec2 p=(o+d*t).xy; float ky=mod(k0+float(i),97.); vec2 off=vec2(h1(ky+.3),h1(ky+.7))*C; vec2 q=p+off,id=floor(q/C); vec2 l=q-(id+.5)*C; float h=h2(id+ky*3.1); vec2 cc=(id+.5)*C-off;
    l-=(vec2(h1(h*91.),h1(h*37.))-.5)*(C-hw*2.)*.9; vec2 pc=abs(cc-path(z))-hw; if(h<.36||max(pc.x,pc.y)<.42) continue;
    vec2 e=abs(l)-hw; float ed=max(e.x,e.y); float dist=length(vec3(cc,z)-vec3(path(uHero),uHero)); float inf=smoothstep(uInf,uInf-1.2,dist)*step(.01,uInf);
    if(ed<0.){ best=t; bu=l; bid=h*50.+ky; binf=inf; bz=z; bc=cc; hit=true; break; }
    glow+=mix(vec3(.12,.35,.75),vec3(1.2,.10,.12),inf)*exp(-ed*26.)*exp(-t*.13)*.30; }
  // 멀리: 푸른 안개
  float r=length(uv); vec3 fog=mix(vec3(.015,.03,.075),vec3(.15,.012,.02),smoothstep(0.,22.,uInf)); vec3 far=fog*(1.+2.6*exp(-r*2.2)); col=far;
  float hero=step(776.,bid)*step(bid,778.); if(hero>.5) binf=smoothstep(.0,.25,uInf);
  vec2 g=vec2(0.); float tk=floor(uT*14.); float jit=step(.965,h1(bid+floor(uT*5.)))+binf*step(.62,h2(vec2(tk,bid)));
  vec2 cu=bu/hw*.5+.5; float row=floor(cu.y*22.); cu.x+=jit*(h2(vec2(row,tk+bid))-.5)*.30; cu.x=clamp(cu.x,.003,.997); cu.y=clamp(cu.y,.003,.997);
  vec3 tx=texture2D(uCard,vec2(cu.x,1.-cu.y)).rgb; float cshift=.012+.03*jit; tx.r=mix(tx.r,texture2D(uCard,vec2(clamp(cu.x+cshift,.003,.997),1.-cu.y)).r,jit);
  if(hit){ float px=2./min(uRes.x,uRes.y)*uFov*best; vec2 e=hw-abs(bu); float ed=min(e.x,e.y); float lum=dot(tx,vec3(.3,.6,.1)); float sc=.88+.12*sin(cu.y*420.)*smoothstep(.004,.001,px);
    float fl=.75+.5*h1(bid+3.)+.35*step(.97,h1(bid+floor(uT*9.))); vec3 c=tx*tx*vec3(.70,.88,1.18)*1.25*fl*sc*(.35+.65*exp(-best*.07));
    // 고장: 빨갛게 + 큰 X
    vec2 xq=bu/hw.x; float xx=min(abs(xq.x-xq.y),abs(xq.x+xq.y)); float X=smoothstep(.13,.10,xx)*step(max(abs(xq.x),abs(xq.y)),.52); vec3 rd=vec3(1.5,.045,.05)*(.10+.75*lum*lum)*(.7+.5*h2(vec2(row,tk)))+vec3(1.9,.35,.30)*X*(.65+.35*step(.5,fract(uT*3.+bid)));
    c=mix(c,rd,binf); c+=mix(vec3(.25,.65,1.3),vec3(2.2,.25,.2),binf)*exp(-ed*70.)*.55;
    float front=binf*(1.-binf)*4.; c+=vec3(2.,.6,.4)*front;
    col=mix(far,c,exp(-best*mix(.115,.085,step(.01,uInf)))); }
  col+=glow;
  // 스쳐 가는 데이터 줄기
  float a=atan(uv.y,uv.x)/6.28318+.5; for(int i=0;i<2;i++){ float N=60.+float(i)*50.; float ai=floor(a*N),af=fract(a*N)-.5,h=h1(ai+float(i)*9.); float st=(.25+.8*h)/max(r*uFov,.001); if(st>best) continue; float v=(uZ+st)*.22+h*9.; float s=smoothstep(1.-clamp(uSpd*.09,.03,.5),1.,fract(v))*step(.62,h1(ai+floor(v)*3.7));
    col+=mix(vec3(.35,.75,1.4),vec3(1.6,.25,.2),smoothstep(0.,14.,uInf))*s*exp(-af*af*40.)*exp(-st*.14)*clamp(uSpd*.13,0.,.9); }
  col+=vec3(1.4,.9,.85)*uFall*uFall*1.6;
  gl_FragColor=finish(col,1.); }
`;

// 게임 화면을 자른 조각들: 정점 셰이더가 한 장씩 3D로 날려 보냄
const WE_TILES = {
  mesh() {
    const land = innerWidth > innerHeight, nx = land ? 34 : 18, ny = land ? 19 : 38, d = [];
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const r = [Math.random(), Math.random(), Math.random()];
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) d.push((x + a) / nx, (y + b) / ny, (x + .5) / nx, (y + .5) / ny, ...r);
    }
    return { attrs: [["aP", 2], ["aC", 2], ["aR", 3]], data: new Float32Array(d), count: nx * ny * 6 };
  },
  vs: `
attribute vec2 aP,aC; attribute vec3 aR; uniform vec2 uRes,uHit; uniform float uS; varying vec2 vU; varying float vL,vF; varying vec3 vR;
void main(){ vec2 as=uRes/min(uRes.x,uRes.y); vec2 c=(aC*2.-1.)*vec2(1.,-1.)*as,l=(aP-aC)*2.*vec2(1.,-1.)*as; vec2 h=c-uHit; float dl=length(h); float t=max(0.,uS-dl*.34-aR.x*.10);
  float e=t*t; vec3 ax=normalize(vec3(aR.y-.5,aR.z-.5,(aR.x-.5)*.6)+.001); float an=t*(2.5+5.*aR.x); float s=sin(an),co=cos(an); vec3 q=vec3(l,0.); q=q*co+cross(ax,q)*s+ax*dot(ax,q)*(1.-co); vec3 n=vec3(0.,0.,1.); n=n*co+cross(ax,n)*s+ax*ax.z*(1.-co);
  float dir=aR.y<.45?-1.:1.; vec3 p=vec3(c+normalize(h+.001)*(t*(.25+.5*aR.z)+e*.35)+vec2(0.,-e*.55),0.)+q; p.z=dir*(t*.35+e*(dir<0.?.75+aR.z:2.4+3.*aR.z))+q.z;
  float w=1.+p.z*.75; vU=aP; vL=abs(n.z)*.75+.25+.45*pow(abs(n.x*.6+n.y*.8),6.); vF=smoothstep(9.,2.5,p.z)*smoothstep(.12,.35,w); vR=vec3(n.z,aR.x,t);
  gl_Position=vec4(p.xy/as,clamp(p.z*.05,-.9,.95)*w,w); }`,
  fs: `
precision highp float; uniform sampler2D uPage; uniform float uGl,uT; varying vec2 vU; varying float vL,vF; varying vec3 vR;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
void main(){ if(vF<.02) discard; float tk=floor(uT*30.); float row=floor(vU.y*40.); float j=step(1.-uGl*.55,h1(row+tk*3.1))*(h1(row*1.7+tk)-.5)*.22*uGl; vec2 u=vec2(clamp(vU.x+j,0.,1.),vU.y); float s=uGl*.02;
  vec3 c=vec3(texture2D(uPage,u+vec2(s,0.)).r,texture2D(uPage,u).g,texture2D(uPage,u-vec2(s,0.)).b); c=mix(c,1.-c,step(1.-uGl*.12,h1(tk+row*.1)));
  if(vR.x<0.) c=vec3(.03,.05,.09)+vec3(.15,.5,1.)*step(.86,fract(vU.x*60.))*.4;                       // 뒷면은 회로
  c*=mix(1.,vL,min(vR.z*3.,1.)); c+=vec3(.3,.7,1.)*min(vR.z*2.,1.)*.05; gl_FragColor=vec4(c*vF,vF); }`,
};

// 뼈대 선: 화면의 테두리만 뽑아 한 번 구워 둠
const WE_EDGE = MG_HEAD + `
uniform sampler2D uPage; uniform vec2 uTexel;
float lum(vec2 u){ return dot(texture2D(uPage,u).rgb,vec3(.3,.6,.1)); }
void main(){ vec2 u=gl_FragCoord.xy/uRes,e=uTexel*1.6; float a=lum(u+vec2(e.x,0.))-lum(u-vec2(e.x,0.)),b=lum(u+vec2(0.,e.y))-lum(u-vec2(0.,e.y)); gl_FragColor=vec4(vec3(smoothstep(.12,.5,abs(a)+abs(b))),1.); }
`;

// 재부팅: 같은 게임 화면을 점 1개 → 흑백 → 8비트 → 뼈대 → 진짜 순서로 그림
const WE_BOOT = MG_HEAD + `
uniform sampler2D uPage,uEdge; uniform float uN,uBit,uWire,uSweep,uKick,uDot,uReal; uniform vec2 uTilt,uDotC;
void main(){
  vec2 as=uRes/min(uRes.x,uRes.y),uv=(2.*gl_FragCoord.xy-uRes)/min(uRes.x,uRes.y); vec2 u0=gl_FragCoord.xy/uRes; u0.y=1.-u0.y; vec3 col=vec3(0.);
  if(uDot>0.){ vec2 q=abs(uv-uDotC); float s=.016*uDot; col=vec3(.75,1.,.55)*step(max(q.x,q.y),s)+vec3(.35,.9,.15)*.0022*uDot/(dot(q,q)+.002); gl_FragColor=vec4(col,1.); return; }
  if(uWire<.5){                                                                                   // 도트 단계: 짧은 변을 uN칸으로
    vec2 g=as*uN*.5; vec2 cu=(floor((uv-uDotC)*uN*.5)+.5)/(uN*.5)+uDotC; vec2 u=(cu/as)*.5+.5; u.y=1.-u.y; vec3 c=vec3(0.); for(int y=0;y<3;y++) for(int x=0;x<3;x++) c+=texture2D(uPage,clamp(u+(vec2(float(x),float(y))-1.)/g*.33*.5,0.,1.)).rgb/9.;
    vec2 cell=floor((uv-uDotC)*uN*.5); float by=mod(cell.x+2.*mod(cell.y,2.)+3.*mod(cell.x*cell.y,2.),4.)/4.; float l=dot(c,vec3(.3,.6,.1));
    float redness=smoothstep(.12,.3,c.r-c.g); vec3 one=vec3(.46,1.,.10)*step(.30+by*.36,mix(1.-l,1.,redness*.85)*.95); float q=(floor(l*6.+by*.55)+.35)/6.; vec3 pal=min(mix(vec3(l),c,1.2)*q/max(l,.04),1.);
    col=mix(one,pal,uBit); vec2 f=abs(fract((uv-uDotC)*uN*.5)-.5); col*=1.-.42*smoothstep(.40,.5,max(f.x,f.y))*smoothstep(260.,60.,uN); col*=.92+.08*sin(gl_FragCoord.y*2.1); col+=uKick*vec3(.35,.5,.25)*(.3+col); gl_FragColor=vec4(col,1.); return; }
  // 뼈대: 기울어진 판을 여러 겹으로 쌓아 두께를 줌
  float F=.62; vec3 o=vec3(0.,0.,-1./F),d=normalize(vec3(uv*F,1.)); float cx=cos(uTilt.x),sx=sin(uTilt.x),cy=cos(uTilt.y),sy=sin(uTilt.y); mat3 M=mat3(cy,0.,-sy, sx*sy,cx,sx*cy, cx*sy,-sx,cx*cy); o=M*o; d=M*d; float ti=min(1.,length(uTilt)*3.);
  float sw=1.-uSweep; vec3 lime=vec3(.40,1.,.12),cy2=vec3(.05,.75,1.);
  for(int i=0;i<9;i++){ float z=.26*ti*(1.-float(i)/4.)*.5; if(d.z<.05) break; float t=(z-o.z)/d.z; vec2 p=(o+d*t).xy; vec2 u=p/as*.5+.5; u.y=1.-u.y; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) continue; float w=i==8?1.7:.20; float ed=texture2D(uEdge,u).r; col+=mix(cy2,lime,float(i)/8.)*ed*w*.8*step(u.y,1.-0.);
    if(i==0){ vec2 g=abs(fract(p*9.)-.5); float ln=smoothstep(.485,.5,max(g.x,g.y)); col+=cy2*ln*.38*ti; }
    if(i==8){ float fr=u.y-uSweep*1.08+.04; float in1=smoothstep(.004,-.004,fr); vec3 tx=texture2D(uPage,u).rgb; col=mix(col,tx,in1); col+=lime*(exp(-abs(fr)*90.)*2.2+exp(-max(fr,0.)*9.)*.25*step(0.,fr))*step(.001,uSweep)*(1.-uReal); } }
  col+=uKick*lime*.12; if(uReal<.5) col+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.03;
  gl_FragColor=vec4(col,1.); }
`;

const WE = mgEngine("세계 오류", "world_error", { lattice: WE_LATTICE, tiles: WE_TILES, boot: WE_BOOT, edge: WE_EDGE });
WE.bakes = () => { const land = innerWidth > innerHeight; WE.bake("uEdge", "edge", land ? 2048 : 1024, land ? 1024 : 2048, { uTexel: [1 / innerWidth, 1 / innerHeight] }); };

/* ---------- 지금 게임 화면을 그림으로 옮기기 (외부 라이브러리 없이, 보이는 요소를 하나씩 그림) ---------- */
function wePage(scale, { noBtn = false } = {}) {   // noBtn: 버튼만 빼고 (블랙홀)
  const cv = document.createElement("canvas"), W = innerWidth, H = innerHeight;
  cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
  const g = cv.getContext("2d"); g.scale(cv.width / W, cv.height / H);
  g.fillStyle = getComputedStyle(document.body).backgroundColor; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(0,0,0,.035)";
  for (let x = 0; x < W; x += 24) g.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 24) g.fillRect(0, y, W, 1);
  const INK = "#1a1a1a", box = (el) => el.getBoundingClientRect();
  const rect = (el, sh) => {   // 바탕·테두리·딱딱한 그림자가 있는 네모
    const r = box(el), c = getComputedStyle(el), b = parseFloat(c.borderTopWidth) || 0;
    if (!r.width) return;
    if (sh) { g.fillStyle = INK; g.fillRect(r.left + sh, r.top + sh, r.width, r.height); }
    if (b) { g.fillStyle = INK; g.fillRect(r.left, r.top, r.width, r.height); }
    g.fillStyle = c.backgroundColor; g.fillRect(r.left + b, r.top + b, r.width - b * 2, r.height - b * 2);
  };
  const circle = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tape = (el, line) => {
    const r = box(el); g.save(); g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip();
    g.fillStyle = "#f6c22b"; g.fillRect(r.left, r.top, r.width, r.height); g.fillStyle = INK;
    const p = 28 * Math.SQRT2, y1 = r.bottom, h = r.height;
    for (let x = -h - p; x < r.width + p; x += p) { const a = r.left + x + p / 2; g.beginPath(); g.moveTo(a, r.top); g.lineTo(a + p / 2, r.top); g.lineTo(a + p / 2 + h, y1); g.lineTo(a + h, y1); g.fill(); }
    g.fillRect(r.left, line === "top" ? r.top : r.bottom - 3, r.width, 3); g.restore();
  };
  document.querySelectorAll("#topbar .digits span").forEach((e) => rect(e));
  document.querySelectorAll("#topbar .box-btn").forEach((e) => { if (!e.hidden) rect(e, 3); });
  rect(panel, 8);
  const [t1, t2] = panel.querySelectorAll(".tape"); tape(t1, "bottom"); tape(t2, "top");
  panel.querySelectorAll(".screw").forEach((e) => { const r = box(e), x = r.left + 6, y = r.top + 6; circle(x, y, 6, INK); circle(x, y, 4, "#b9b3a5"); g.save(); g.translate(x, y); g.rotate(.61); g.fillStyle = INK; g.fillRect(-3.5, -1, 7, 2); g.restore(); });
  rect(panel.querySelector(".plate-label"));
  { const r = box(panel.querySelector(".housing")), x = r.left + r.width / 2, y = r.top + r.height / 2; circle(x, y, r.width / 2, INK); circle(x, y, r.width / 2 - 3, "#2a2a2a"); }
  if (!noBtn) { const r = box(btn), x = r.left + r.width / 2, y = r.top + r.height / 2, R = r.width / 2;
    circle(x, y + 8, R, INK); circle(x, y, R, INK); circle(x, y, R - 3, "#9e2210");
    g.save(); g.beginPath(); g.arc(x, y, R - 3, 0, 7); g.clip(); circle(x, y - 10, R - 3, "#e03a1e"); g.restore();
    const iw = r.width - 6; g.save(); g.translate(r.left + 3 + iw * .29, r.top + 3 + iw * .19); g.rotate(-Math.PI / 6); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(0, 0, iw * .09, iw * .05, 0, 0, 7); g.fill(); g.restore(); }
  // 글자: 화면에 놓인 자리 그대로
  for (const root of [$("#topbar"), panel]) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      const el = n.parentElement, c = getComputedStyle(el); if (c.visibility === "hidden" || (noBtn && btn.contains(el))) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (!r.width) continue;
      g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; g.fillStyle = c.color; g.globalAlpha = +c.opacity; g.textBaseline = "alphabetic"; g.textAlign = "left";
      if ("letterSpacing" in g) g.letterSpacing = c.letterSpacing === "normal" ? "0px" : c.letterSpacing;
      // 좁은 화면에서 줄이 바뀐 글자는 줄마다 따로 그림
      const lines = [];
      if (rg.getClientRects().length > 1) for (let i = 0; i < n.nodeValue.length; i++) {
        rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getBoundingClientRect(), last = lines[lines.length - 1]; if (!q.width) continue;
        if (last && Math.abs(last.r.top - q.top) < 2) last.t += n.nodeValue[i]; else lines.push({ t: n.nodeValue[i], r: q });
      } else lines.push({ t: n.nodeValue.trim(), r });
      for (const { t, r } of lines) {
        const m = g.measureText(t), asc = m.fontBoundingBoxAscent || r.height * .8, des = m.fontBoundingBoxDescent || r.height * .2;
        g.fillText(t, r.left, r.top + (r.height - asc - des) / 2 + asc);
      }
      g.globalAlpha = 1;
    }
  }
  return cv;
}
// 멀리서 작게 보일 카드용(가로 화면은 가운데만 잘라 버튼을 크게): 2의 거듭제곱 크기로 줄인 판 (작아져도 자글거리지 않게 밉맵을 씀)
function weCard(page) {
  const land = page.width > page.height, sw = land ? Math.min(page.width, page.height * 1.3) : page.width, cv = document.createElement("canvas"); cv.width = land ? 1024 : 512; cv.height = 1024;
  cv.getContext("2d").drawImage(page, (page.width - sw) / 2, 0, sw, page.height, 0, 0, cv.width, cv.height); return cv;
}

function mythGlitch() {
  return WE.start(document.fonts.ready, () => {
    const page = wePage(Math.min(devicePixelRatio, 2, 2048 / Math.max(innerWidth, innerHeight)));
    WE.texture("uPage", page); WE.texture("uCard", weCard(page), { mip: true });
  }, wePlay);
}

/* ---------- 연출 ---------- */
function wePlay(webgl, res) {
  const k = cineKit(), { at } = k, T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
  const black = k.div("m-black"); black.style.zIndex = 60; setHint("");   // 상단바까지 덮어야 "꺼진 화면"
  k.s("world_error");

  /* 명령창 */
  const term = k.div("we-win we-term", `<header>C:\\${tr("현실")}\\reality.exe<i>_ □ ✕</i></header><pre></pre>`), pre = term.lastChild;
  term.animate([{ scale: ".9 .02", opacity: 1 }, { scale: "1 1" }], { duration: 160, easing: "ease-out" });
  const lines = [tr("> 비정상 입력 감지"), trf("> 누른 횟수: {n}", { n: save.count.toLocaleString() }), tr("> 원인 추적 중… ██████████ 100%"), tr("> 원인: 당신"), tr("> 경고: 버튼이 현실 밖으로 나가려 합니다"), tr("> reality.exe 응답 없음")];
  let typed = "";
  [350, 850, 1350, 2050, 2600, 3300].forEach((ms, i) => at(ms, () => {
    const ln = lines[i], step = Math.min(16, 420 / ln.length);
    [...ln].forEach((ch, j) => at(j * step, () => { typed += ch; pre.textContent = typed + "█"; }));
    at(ln.length * step + 8, () => { typed += "\n"; });
  }));

  /* 게임 화면이 돌아오고 오류창이 쏟아짐 */
  at(3400, () => { black.remove(); buzz([40]); });
  const errs = [], N = 22, cols = Math.max(1, Math.round(innerWidth / 420));
  for (let i = 0; i < N; i++) at(3700 + 2000 * Math.pow(i / N, .62), () => {
    const w = k.div("we-win we-err", `<header>${tr("오류")}<i>✕</i></header><p>${tr(pick(["현실이 응답하지 않습니다.", "버튼을 찾을 수 없습니다. 방금까지 있었는데요.", "오류를 표시하는 중 오류가 발생했습니다.", "누르지 말라고 했습니다."]))}</p><span class="ok">${tr("확인")}</span>`);
    const run = i % 8, col = Math.floor(i / 8) % cols, W = Math.min(innerWidth * .68, 290);
    w.style.left = Math.min(innerWidth - W - 4, 10 + run * 15 + col * W * .9 + (cols === 1 ? Math.floor(i / 8) * innerWidth * .11 : 0)) + "px";
    w.style.top = 70 + run * innerHeight * .055 + Math.floor(i / 8) * innerHeight * .15 + "px";
    w.animate([{ scale: .85 }, { scale: 1.03 }, { scale: 1 }], { duration: 110 });
    errs.push(w); if (i % 3 === 0) buzz([20]);
  });

  /* 부서짐 */
  let load = null;
  if (webgl) weRun(k, now, () => load); else at(6100, () => { const p = k.div("mg-plain we"); at(8900, () => p.remove()); });
  at(6100, () => {
    buzz([500]);
    [term, ...errs].forEach((w) => {
      const r = w.getBoundingClientRect(), dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2;
      w.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 2.2 + rand(-120, 120)}px,${dy * 2 + rand(-60, 260)}px) rotate(${rand(-140, 140)}deg) scale(${rand(.3, 2)})`, opacity: 0 }], { duration: rand(500, 900), easing: "cubic-bezier(.1,.6,.4,1)", fill: "forwards" }).finished.then(() => w.remove(), () => {});
    });
    k.bars();
  });
  at(8500, () => k.title("세계는 하나가 아니었다", 2500, "low eo-line"));
  at(11300, () => { buzz([60, 40, 60]); k.title("그중 하나가 고장 났다", 2300, "low eo-line"); });
  at(13400, () => buzz([30, 30, 30, 30, 30, 30, 30, 30, 200]));
  if (!webgl) at(15000, () => k.div("m-black"));

  /* 재부팅 */
  at(16700, () => k.title("현실을 재부팅합니다", 2000, "low mono"));
  at(18600, () => {
    load = k.div("we-load", `<span></span><div><i></i></div>`);
    if (!webgl) { const t = setInterval(() => { weLoad(load, now()); if (now() > 24.6 || !load.isConnected) clearInterval(t); }, 100); }
  });
  [17500, 18100, 18700, 19300, 20800, 22600].forEach((ms) => at(ms, () => buzz([25])));
  at(24600, () => {
    WE.stop(); if (WE.canvas) WE.canvas.remove(); load.remove(); document.querySelectorAll(".m-black").forEach((e) => e.remove());
    k.barsOut(); buzz([300]);
    const B = mgBtn(); [["#00e5ff", 1000], ["#ff5fa2", 1250]].forEach(([c, ms], i) => at(i * 110, () => k.shock(c, B.x, B.y, ms)));
    btn.animate([{ scale: "1" }, { scale: "1.14 .86" }, { scale: ".95 1.07" }, { scale: "1" }], { duration: 420, easing: "ease-out" });
  });

  /* 패치 노트 */
  at(25500, () => {
    const w = k.div("we-win we-patch", `<header>${tr("현실 패치 v2.0.1 적용 완료")}<i>✕</i></header><p><span></span><span></span></p><span class="ok">${tr("확인")}</span>`), [a, b] = w.querySelectorAll("p span"), ok = w.querySelector(".ok");
    w.animate([{ scale: ".7", opacity: 0 }, { scale: "1.04", opacity: 1 }, { scale: "1" }], { duration: 200, easing: "ease-out" });
    at(500, () => { a.textContent = tr("변경사항: 버튼 1개 추가"); });
    at(1700, () => { b.innerHTML = tr("알려진 문제: <b>당신</b>"); });
    const cur = k.div("we-cursor", `<svg viewBox="0 0 12 18"><path d="M1 1v13l3-3 2.2 5 2-1L6 10.500h4.500z" fill="#fff" stroke="#1a1a1a" stroke-width="1.200"/></svg>`);
    const r = ok.getBoundingClientRect(), x = r.left + r.width * .6, y = r.top + r.height * .55;
    cur.style.left = x + "px"; cur.style.top = y + "px";
    cur.animate([{ transform: `translate(${innerWidth * .3}px,${innerHeight * .4}px)` }, { transform: `translate(${innerWidth * .3}px,${innerHeight * .4}px)`, offset: .55 }, { transform: "none" }], { duration: 3500, easing: "cubic-bezier(.4,0,.2,1)" });
    at(3750, () => { ok.classList.add("down"); buzz([20]); });
    at(3950, () => { cur.remove(); w.animate([{ scale: "1", opacity: 1 }, { scale: ".8", opacity: 0 }], { duration: 140, fill: "forwards" }); });
  });
  at(30000, () => { WE.stop(); k.clean(); res(); });
}
function weLoad(el, t) {
  const p = mgCl((t - 18.6) / 5.7), q = Math.min(100, Math.round(100 * (p < .8 ? p * 1.22 : .976 + (p - .8) * .12)));   // 거의 다 와서 잠깐 뜸 들임
  el.firstChild.textContent = trf("현실 로딩 중… {n}%", { n: t > 24.35 ? 100 : Math.min(99, q) });
  el.querySelector("i").style.width = (t > 24.35 ? 100 : Math.min(99, q)) + "%";
}

function weRun(k, now, loadEl) {
  const land = innerWidth > innerHeight, asp = innerWidth / innerHeight, B = mgBtn(), c0 = mgUv(B.x, B.y);
  const near = land ? 1.15 : 1.2, HERO = 46 + near;
  const Z = (t) => {                                          // 앞으로 날아가다 12.6초에 고장 난 화면 앞에 멈춤 → 번지는 동안 뒤로 빠짐
    const s = Math.max(0, t - 6.1); let z = s < 4.6 ? 1.1 * s + .78 * s * s : 21.56 + 24.44 * (1 - Math.pow(1 - mgCl((s - 4.6) / 1.95), 2.1));
    if (t > 12.9) z -= 13 * Math.pow(mgCl((t - 12.9) / 2.4), 1.9);
    return z;
  };
  const steps = [[17.5, 5], [18.1, 13], [18.7, 27], [19.3, 48]];   // 재부팅: [시각, 짧은 변의 칸 수]
  WE.run(k, now, (t) => {
    if (t < 6.02 || t >= 24.6) return null;
    if (t < 15.45) {
      const z = Z(t), v = (Z(t + .02) - Z(t - .02)) / .04, inf = t < 11.3 ? 0 : t > 12.25 && t < 12.9 ? .24 : t < 12.9 ? .02 + .22 * (Math.sin(t * 31) * Math.sin(t * 17) > -.35 ? 1 : 0) : .5 + 5 * (t - 12.9) + 14 * Math.pow(t - 12.9, 2), fall = mgSm(14.98, 15.3, t), out = [];
      const sh = t > 14 ? .012 * mgSm(14, 15, t) : 0;
      if (t > 6.1) out.push(["lattice", { uZ: z, uInf: inf, uHero: HERO, uRoll: .22 * Math.sin((t - 6.1) * .62) * (1 - mgSm(10.8, 12.4, t)), uSpd: Math.abs(v), uAsp: Math.min(1.3, Math.max(.45, asp)), uFov: mgMix(1.15, .95, mgSm(10.6, 12.4, t)),
        uLook: [.18 * Math.sin((t - 6.1) * .9) * (1 - mgSm(10.4, 12.2, t)), .12 * Math.cos((t - 6.1) * .7) * (1 - mgSm(10.4, 12.2, t))], uFall: fall, uC: [sh * Math.sin(t * 91), sh * Math.cos(t * 83)],
        uFlash: t > 15.3 ? -3 * mgSm(15.3, 15.45, t) : 0 }]);
      if (t < 9.6) out.push(["tiles", { uS: Math.max(0, t - 6.1) * 1.05, uHit: c0, uGl: t < 6.1 ? 1 : Math.exp(-(t - 6.1) * 1.4) }]);
      return out;
    }
    if (t < 16.4) return [["boot", { uDot: .001, uDotC: [9, 9] }]];   // 정적: 완전히 검은 화면
    if (loadEl()) weLoad(loadEl(), t);
    const U = { uDotC: c0, uDot: 0, uWire: 0, uBit: 0, uN: 5, uSweep: 0, uKick: 0, uReal: 0, uTilt: [0, 0], uFov: 1 };
    if (t < 17.5) U.uDot = .4 + .6 * Math.exp(-(t - 16.4) * 5) * 3 + (Math.floor(t * 3) % 2 ? .6 : .2);
    else if (t < 20.8) {
      for (const [st, n] of steps) if (t >= st) { U.uN = n; U.uKick = Math.exp(-(t - st) * 7); }
      if (t >= 19.9) { U.uBit = 1; U.uN = 64; U.uKick = Math.exp(-(t - 19.9) * 7); }
    } else {
      const s = t - 20.8, inT = mgSm(0, .7, s) * (1 - mgSm(2.3, 3.5, s));
      U.uWire = 1; U.uTilt = [-.62 * inT, (.75 * Math.cos(s * .9)) * inT]; U.uSweep = mgSm(1.7, 3.35, s); U.uKick = Math.exp(-s * 6); U.uReal = t > 24.35 ? 1 : 0;
    }
    return [["boot", U]];
  });
}
