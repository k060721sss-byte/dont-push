// WebGL로 그리는 에픽 이벤트: 유성우, 우주 유영, 공룡 등장
// 필요: myth-gl.js, shows.js(showGL, SH_COMMON, SH_BUTTON3)  ·  부르는 곳: events/epic.js

/* =========================================================
   🌠 유성우 (7.8초): 밤하늘에 별똥별 → 4.3 제일 큰 하나가 버튼에 꽂힘 → 연기 → 7.1 툭 털어냄
   ========================================================= */
const MS_FS = SH_COMMON + `
uniform float uN,uImp,uHeat,uSmoke,uRock,uDent; uniform vec4 uMt[10]; uniform vec2 uMd[10]; uniform vec4 uBig; uniform vec3 uRc;
void main(){
  vec2 uv=screen(),pv=uv; float px=2./min(uRes.x,uRes.y);
  if(uImp>0.){ vec2 q=uv-uRc.xy; float r=length(q),R=uImp*2.2; pv-=q/max(r,.01)*.075*exp(-pow((r-R)/.10,2.))*exp(-uImp*2.6); }
  vec3 pg=page(pv); float in1=pmask(pv),hy=uv.y*min(uRes.x,uRes.y)/uRes.y; vec3 n=bump(pv);
  // 하늘: 은하수 한 줄기 + 별
  vec3 sky=mix(vec3(.10,.085,.17),vec3(.008,.012,.045),smoothstep(-1.1,.75,hy)); vec2 mw=mat2(.82,-.57,.57,.82)*uv; float band=exp(-mw.y*mw.y*5.)*fbm(mw*vec2(1.6,3.2)+3.); sky+=vec3(.20,.17,.34)*band*band*1.7;
  for(int i=0;i<2;i++){ vec2 g=uv*(i==0?21.:43.),gi=floor(g),gf=fract(g)-.5-(vec2(h2(gi+1.),h2(gi+2.))-.5)*.7; sky+=mix(vec3(.7,.82,1.),vec3(1.,.86,.7),h2(gi+7.))*step(.80-.12*band,h2(gi+4.))*exp(-dot(gf,gf)*(i==0?300.:140.))*(.35+.55*sin(uT*2.6+h2(gi)*40.)); }
  vec3 lit=vec3(.075,.085,.18),tr=vec3(0.); float sp=0.;
  for(int i=0;i<10;i++){ vec4 m=uMt[i]; if(m.w<.01) continue; vec2 q=uv-m.xy; float al0=-dot(q,uMd[i]),al=max(al0,0.),pe=abs(q.x*uMd[i].y-q.y*uMd[i].x); float w=.0032*(1.-clamp(al/m.z,0.,1.))+px*.5;
    float s=step(0.,al0)*exp(-al/m.z*3.6)*exp(-pe*pe/(w*w)); float hd=.00012/(dot(q,q)+.00010); tr+=mix(vec3(.45,.72,1.),vec3(1.,.97,.9),exp(-al/m.z*7.))*(s*1.5+hd)*m.w; lit+=vec3(.35,.52,.9)*m.w*.16*exp(-dot(q,q)*.7); }
  // 제일 큰 별똥별
  if(uBig.w>.001){ vec2 bd=normalize(vec2(-.72,-.69)); if(uImp<=0.) bd=normalize(uRc.xy-uBig.xy+vec2(-.0001)); vec2 q=uv-uBig.xy; float al=-dot(q,bd),pe=q.x*bd.y-q.y*bd.x,L=.95; float w=uBig.z*(.75+.5*al)*(1.-.5*smoothstep(0.,L,al)); float tb=fbm(vec2(al*7.-uT*16.,pe*22.));
    float s=step(0.,al)*exp(-al*2.6)*exp(-pe*pe/(w*w)*(1.+tb*1.6)); tr+=(vec3(1.,.42,.10)*s*(1.2+tb)+vec3(1.,.85,.6)*s*s*1.7+vec3(1.,.78,.5)*uBig.z*uBig.z*.40/(dot(q,q)+uBig.z*uBig.z*.16))*uBig.w;
    lit+=lamp(pv,n,vec3(uBig.xy,.42),vec3(1.,.55,.22)*3.6*uBig.w); sp+=gloss(pv,n,vec3(uBig.xy,.42))*uBig.w*2.; }
  if(uRock>.001){ lit+=lamp(pv,n,vec3(uRc.xy,uRc.z*1.7),vec3(1.,.36,.08)*uHeat*2.6); }
  vec3 wall=pg*pg*lit*1.3+pg*lit*.32+vec3(1.,.8,.55)*sp*.8; vec3 col=mix(sky,wall,in1);
  if(uImp>0.) { float r=length(uv-uRc.xy); col+=vec3(1.,.62,.28)*(exp(-pow((r-uImp*2.2)*16.,2.))*exp(-uImp*3.4)*1.3+exp(-r*5.)*exp(-uImp*7.)*5.); }
  col=mix(col,vec3(0.),0.)+tr; col=1.-exp(-col*1.35); col=mix(pg,clamp(col,0.,1.),uN);
  // 꽂힌 돌: 울퉁불퉁한 검은 돌 + 식어 가는 금
  if(uRock>.001){ vec2 q=(uv-uRc.xy)/(uRc.z*uRock); float r=length(q); 
    float dent=smoothstep(1.75,.9,r); col*=1.-.55*dent*uDent; float an=atan(q.y,q.x); float ed=1.+.09*sin(an*3.+1.)+.06*sin(an*5.+2.)+.025*sin(an*11.);
    if(r<ed){ vec3 rn=vec3(q/ed,sqrt(max(0.,1.-r*r/ed/ed))); vec2 sp2=q*(1.+.4*(1.-rn.z))*2.1; float f1=fbm(sp2*2.+9.),f2=abs(n2(sp2*1.1+4.)-.5)*2.; rn=normalize(rn+vec3(n2(sp2*4.)-.5,n2(sp2*4.+8.)-.5,0.)*.9);
      vec3 st=vec3(.17,.15,.17)*(.35+f1)*(.35+1.15*max(dot(rn,normalize(vec3(-.4,.7,.6))),0.))*mix(1.8,1.1,uN); float cr=smoothstep(.13,.0,f2); st+=mix(vec3(.9,.10,.01),vec3(1.,.75,.35),uHeat)*cr*(uHeat*2.4+.12)+vec3(1.,.35,.08)*uHeat*uHeat*.8; float aa=smoothstep(ed,ed-px*2./uRc.z,r); col=mix(col,min(st,1.),aa); }
    col+=vec3(1.,.4,.1)*uHeat*exp(-max(r-.9,0.)*2.6)*.35*uN; }
  // 연기
  if(uSmoke>.001){ vec2 q=uv-uRc.xy-vec2(0.,uRc.z*.5); float h=q.y; if(h>-.05){ float w=.05+max(h,0.)*.30; float x=q.x-.10*h-(fbm(vec2(h*2.6-uT*1.1,3.))-.5)*h*1.1; float f=fbm(vec2(q.x*5.,h*4.2-uT*1.7)); float den=exp(-x*x/(w*w))*smoothstep(-.05,.05,h)*exp(-max(h,0.)*1.5)*smoothstep(.22,.75,f+.18)*uSmoke; 
      vec3 sc=mix(vec3(.62,.60,.58),vec3(.24,.23,.29),uN)*(.7+.6*f)+vec3(1.,.4,.1)*uHeat*exp(-h*5.)*.6; col=mix(col,sc,clamp(den*1.15,0.,.92)); } }
  col+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014*uN; gl_FragColor=vec4(col,1.); }
`;
const MS = mgEngine("유성우", null, { night: MS_FS });
const meteorPrep = () => { MS.prep(); showSounds("my_explosion_far", "my_whoosh_long", "my_boom_wide"); };
function meteorShow(k) {
  const P = shPlace(), HIT = 4.3, rc0 = [P.b[0] + P.br * .30, P.b[1] + P.br * .42], rr = P.br * .34, from = [rc0[0] + 1.55 * Math.max(.8, P.hx * .8), P.hy + .5];
  const M = [];
  for (let i = 0; i < 22; i++) { const a = -.76 + rand(-.10, .10) - Math.PI / 2 - .1, d = [Math.cos(a), Math.sin(a)]; M.push({ t: .45 + i * .165 + rand(-.06, .06), x: rand(-.7, 1.7) * P.hx, y: P.hy * rand(.45, 1.15), d, v: rand(1.7, 3), l: rand(.35, .8), n: rand(.55, .95), w: rand(.5, 1.1) }); }
  const ok = showGL(k, MS, () => MS.texture("uPage", showPage()), (t) => {
    if (t > 7.62) return null;
    const mt = [], md = [];
    for (const m of M) { const a = t - m.t; if (a < 0 || a > m.n || mt.length >= 40) continue; mt.push(m.x + m.d[0] * m.v * a, m.y + m.d[1] * m.v * a, m.l, m.w * Math.sin(Math.PI * Math.pow(a / m.n, .7))); md.push(...m.d); }
    while (mt.length < 40) { mt.push(0, 0, 1, 0); md.push(0, -1); }
    const p = mgCl((t - 3.35) / (HIT - 3.35)), e = Math.pow(p, 1.7), im = t - HIT, off = Math.max(0, t - 7.05);
    const big = t < 3.35 || im > .12 ? [0, 0, .05, 0] : [mgMix(from[0], rc0[0], e), mgMix(from[1], rc0[1], e), mgMix(.018, .075, e), im > 0 ? 1 - im / .12 : mgSm(0, .25, p)];
    const wob = shPeak(t, 6.85, .1) * .012 * Math.sin(t * 90), rc = [rc0[0] + off * .95 + wob, rc0[1] + (off * 1.5 - off * off * 11) * Math.max(1, P.hy), rr];
    return [["night", { ...P.U, uN: mgSm(0, .45, t) * (1 - mgSm(6.2, 6.85, t)), uImp: im > 0 ? im : 0, uMt: mt, uMd: md, uBig: big, uRc: rc, uRock: im > 0 ? 1 : 0, uDent: im > 0 ? 1 - mgSm(0, .12, off) : 0, uHeat: im > 0 ? Math.exp(-im * .95) : 0, uSmoke: im > 0 ? mgSm(.05, .5, im) * (1 - mgSm(6.5, 7.1, t)) : 0 }]];
  });
  if (!ok) { fxSky(k, { n: 50, bg: "linear-gradient(rgba(4,6,22,.8), rgba(14,26,62,.6))" }); for (let i = 0; i < 13; i++) fxMeteor(k, 500 + i * 230); fxMeteor(k, 3700, { big: true }); }
  M.forEach((m, i) => { if (i % 2 === 0) k.at(m.t * 1000, () => { tone(rand(1700, 2700), .5, { type: "sine", vol: .035, slide: .35 }); noiseF(.45, { type: "bandpass", freq: 5200, to: 1500, vol: .05 }); }); });
  [900, 1900, 2800].forEach((ms) => k.at(ms, () => snd("glint", { vol: .3, rate: rand(.9, 1.3) })));
  k.at(3350, () => { k.snd("my_whoosh_long", { vol: .7 }); noiseF(.95, { type: "bandpass", freq: 400, to: 3400, vol: .4 }); tone(900, .95, { type: "sawtooth", vol: .05, slide: .25 }); });
  k.at(HIT * 1000, () => { k.snd("my_boom_wide", { vol: .9 }); cine.impact(1); snd("thud", { vol: 1, rate: .7 }); noise(.25, { vol: .4, hp: 1200 }); buzz([180]); shake(); revealNow(); });
  k.at(4650, () => noiseF(2.2, { type: "highpass", freq: 5200, to: 2600, vol: .10 }));     // 치이익
  k.at(5000, () => shCap(k, "소원: 아프지 않게 해주세요", .84, 1700, 30));
  k.at(7050, () => { snd("bubble", { vol: .8, rate: .7 }); tone(300, .12, { type: "sine", vol: .2, slide: 2 }); });
  k.at(7500, () => snd("knock", { vol: .6 }));
  k.at(7650, () => { btnFace(k, "sad"); speak("…소원 접수됐대", 1300); snd("babble", { vol: .5 }); });
  k.at(8900, k.end);
}

/* =========================================================
   🌌 우주 유영 (8초): 불이 꺼졌다 켜지면 우주선 안 → 버튼이 받침에서 빠져 둥둥 → 6.3 중력이 돌아와 철컥
   ========================================================= */
const SP_FS = SH_COMMON + SH_BUTTON3 + `
uniform float uN,uL,uA3; uniform vec3 uW1,uW2; uniform vec4 uDr[6]; uniform float uRed;
vec3 outside(vec2 q,float id){ vec3 c=vec3(.006,.009,.022)+vec3(.05,.03,.10)*pow(fbm(q*2.+id*7.+uT*.02),2.); vec2 g=(q+vec2(uT*.035,0.))*9.,gi=floor(g),gf=fract(g)-.5-(vec2(h2(gi+1.),h2(gi+2.))-.5)*.6; c+=step(.72,h2(gi+id*5.))*exp(-dot(gf,gf)*170.)*vec3(.9,.95,1.);
  if(id<.5){ vec2 p=q-vec2(-.12+uT*.022,-.10); float r=length(p)/.52; vec3 L=normalize(vec3(-.6,.5,.45)); if(r<1.){ vec3 n=vec3(p/.52,sqrt(1.-r*r)); float b=fbm(vec2(n.x*1.2,n.y*6.+fbm(n.xy*4.)*1.3)); vec3 pc=mix(vec3(.55,.30,.22),vec3(.95,.74,.52),b); c=pc*(max(dot(n,L),0.)*1.25+.015); } else c+=vec3(.9,.55,.35)*exp(-(r-1.)*16.)*.35*max(0.,.5+dot(normalize(p),L.xy));
    vec2 e=mat2(.94,.34,-.34,.94)*p; float er=length(vec2(e.x,e.y*5.))/.52; float rg=smoothstep(1.28,1.34,er)*smoothstep(2.05,1.95,er)*(.45+.55*n2(vec2(er*26.,1.))); if(!(r<1.&&e.y>0.)) c=mix(c,vec3(.86,.72,.56)*.9,rg*.8); }
  return c; }
vec3 window(vec2 uv,vec3 w,float id,vec3 c){ vec2 q=(uv-w.xy)/w.z; float r=length(q); if(r>1.32) return c; c*=.55+.45*smoothstep(1.2,1.32,r);
  if(r<1.){ vec3 o=outside(q,id); o+=vec3(.6,.75,1.)*.10*smoothstep(.5,1.,r)*smoothstep(-.2,1.,q.y-q.x)+.06*step(abs(q.x+q.y-.55),.06)+.04*step(abs(q.x+q.y-.38),.03); c=mix(o,vec3(.02),smoothstep(.94,1.,r)); }
  else if(r<1.22){ float a=atan(q.y,q.x); float bv=(r-1.11)/.11; vec3 m=vec3(.50,.53,.58)*(.35+.65*(.5+.5*dot(normalize(q),vec2(-.4,.9))*(-bv)))*uL; vec2 bt=vec2(fract(a/6.28318*12.)-.5,(r-1.11)); m*=1.-.65*smoothstep(.035,.02,length(vec2(bt.x*.58,bt.y))); c=m; }
  return c; }
vec3 cabin(vec2 uv){
  float hy=uRes.y/min(uRes.x,uRes.y); vec2 cs=vec2(.46,.40),g=uv/cs+vec2(.5,.13),gi=floor(g),gf=fract(g)-.5; vec2 b=abs(gf)-.36; float d=length(max(b,0.))-.10; vec3 n=normalize(vec3(gf*max(0.,length(gf)-.18)*3.4,1.)); if(d>0.) n=normalize(vec3(-gf*2.,1.));
  vec3 base=mix(vec3(.70,.72,.74),vec3(.60,.63,.68),h2(gi+3.)); base=mix(base,vec3(.86,.87,.88),.45); base*=1.-.50*smoothstep(-.03,.03,d); float quilt=.5+.5*sin(gf.x*50.)*sin(gf.y*44.); base*=.94+.06*quilt; 
  vec3 L=normalize(vec3(.15,.75,.55)); float df=max(dot(n,L),0.); float topl=exp(-abs(uv.y-hy)*1.0),bot=exp(-abs(uv.y+hy)*1.5);
  vec3 c=base*(.16+df*(.35+.9*topl))*mix(vec3(.72,.86,1.),vec3(1.),topl)*uL+base*vec3(.10,.30,.6)*bot*.22*uL;
  float hr=smoothstep(.022,.016,abs(uv.y+hy*.80)); float hs=1.-pow(abs(uv.y+hy*.80)/.022,2.); c=mix(c,vec3(.95,.62,.08)*(.25+.85*hs)*uL,hr*step(.10,abs(fract(uv.x*1.1)-.5)));     // 노란 손잡이
  float st=smoothstep(.05,.035,abs(uv.y-hy+.05)); c=mix(c,vec3(1.6,1.75,1.9)*uL,st); c*=mix(vec3(1.),vec3(1.7,.32,.25),uRed);
  c=window(uv,uW1,0.,c); c=window(uv,uW2,1.,c);
  float in1=pmask(uv); vec2 ps=uv-vec2(.03,-.05); c*=1.-.55*pmask(ps)*(1.-in1); vec3 pg=page(uv); vec3 w=pg*pg*(.22+.85*exp(-abs(uv.y-hy)*.55))*uL*mix(vec3(.9,.95,1.05),vec3(1.7,.3,.22),uRed); c=mix(c,w,in1);
  // 떠다니는 버튼의 그림자
  if(uA3>.01){ float up=clamp(length(uP3.xy-uBt.xy)*1.2+max(uP3.z/uBt.z-1.,0.)*1.5,0.,1.); vec2 s=(uv-uP3.xy-vec2(.03,-.14)*up)/(uP3.z*(1.+.15*up)); c*=1.-.6*uA3*smoothstep(1.05+.35*up,.80-.35*up,length(s))*(1.-.5*up); }
  return c; }
void main(){ vec2 uv=screen(); vec3 raw=page(uv); float px=2./min(uRes.x,uRes.y); vec2 sv=uv; float dm=0.; vec3 dn=vec3(0.,0.,1.); float fr=0.;
  for(int i=0;i<6;i++){ vec4 d=uDr[i]; if(d.z<.001) continue; vec2 q=(uv-d.xy)/d.z; float a=atan(q.y,q.x); float r=length(q)*(1.+.07*sin(a*2.+uT*2.6+d.w)+.05*sin(a*3.-uT*3.3+d.w)); if(r<1.){ dm=smoothstep(1.,1.-px*2./d.z,r); dn=vec3(q,sqrt(max(0.,1.-r*r))); sv=d.xy-q*d.z*(.55+1.4*(1.-dn.z)); fr=pow(1.-dn.z,2.5); } }
  vec3 c=cabin(mix(uv,sv,dm)); vec4 b=btn3(uv,normalize(vec3(.15,.75,.62)),mix(vec3(1.75,1.8,1.9),vec3(2.,.35,.25),uRed)*uL,mix(vec3(.30,.34,.42),vec3(.35,.05,.05),uRed)*uL); 
  if(dm>0.){ c=c*mix(vec3(1.),vec3(.80,.93,1.05),dm)+dm*(fr*vec3(.5,.65,.8)*.6+pow(max(dot(dn,normalize(vec3(-.35,.6,.72))),0.),40.)*1.6)*uL; }
  c=mix(c,b.rgb,b.a*uA3*(1.-dm*.65)); c=1.-exp(-c*1.55); vec3 o=mix(raw,clamp(c,0.,1.),uN); 
  if(uN<1.||uA3<1.){ vec2 q=(uv-uBt.xy)/uBt.z; float m=smoothstep(1.,1.-px*1.5/uBt.z,length(q)); vec3 sp=texture2D(uFull,tx(uv)).rgb; vec3 night=1.-exp(-sp*sp*(.3+.9*uL)*1.5); o=mix(o,mix(sp,night,uN),m*(1.-uA3)); }
  o+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012*uN; gl_FragColor=vec4(o,1.); }
`;
const SP = mgEngine("우주 유영", null, { cabin: SP_FS });
const spacePrep = () => { SP.prep(); showSounds("my_power_down", "my_space_hum"); };
function spaceShow(k) {
  const P = shPlace(), W = P.land ? [[-Math.max(1, P.hx * .72), .18, .36], [Math.max(1, P.hx * .72), -.10, .30]] : [[.30, P.hy - .42, .30], [-.42, -P.hy + .52, .26]];
  const [bx, by] = P.b, sx = P.land ? .95 : .42, sy = P.land ? .34 : .85, FALL = 6.3;
  // 버튼이 떠다니는 길: [시각, x, y, 크기]
  const K = [[1.5, 0, 0, 1], [2.3, .02, .10, 1.10], [3.2, sx * .75, sy * .55, 1.22], [3.75, sx, sy * .8, 1.05], [4.7, sx * .1, sy * .5, 1.5], [5.5, -sx * .7, sy * .15, 1.3], [FALL, -sx * .35, sy * .62, 1.12]];
  const path = (t, j) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], u = mgCl((t - b[0]) / (c[0] - b[0])); return .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); };
  const drops = Array.from({ length: 6 }, (_, i) => ({ x: rand(-.85, .85) * P.hx, y: rand(-.6, .7) * P.hy, r: rand(.035, .10), vx: rand(-.05, .05), vy: rand(-.04, .05), p: i * 1.7 }));
  const ok = showGL(k, SP, () => { SP.texture("uFull", showPage()); SP.texture("uPage", showPage({ noBtn: true })); }, (t) => {
    if (t > 7.75) return null;
    const L = t < .55 ? 1 - mgSm(.12, .2, t) * (1 - .6 * shPeak(t, .3, .03)) : t < 1.15 ? (Math.sin(t * 60) > .2 ? .35 : 0) * mgSm(.6, .7, t) : t > 7.15 ? 1 : 1 - .35 * shPeak(t, FALL - .1, .12);
    const f = t - FALL; let p = [bx, by, P.br], R = [0, 0, 0], a3 = mgSm(1.35, 1.6, t) * (1 - mgSm(6.98, 7.1, t));
    if (t > 1.5 && t < FALL) { const s = t - 1.5, g = mgSm(0, 1.6, s); p = [bx + path(t, 1), by + path(t, 2), P.br * path(t, 3)]; R = [g * (.75 * Math.sin(s * 1.15)), g * (.95 * Math.sin(s * .9 + .3)) - g * .2, -.55 * s * mgSm(0, 2, s)]; }
    else if (f >= 0) {                                                                       // 중력 복귀: 받침 자리로 쑥
      const q = mgCl(f / .5), e = q * q, z = 1 - q, s = FALL - 1.5; p = [bx + K[6][1] * (1 - e), by + K[6][2] * (1 - e), P.br * mgMix(K[6][3], 1, e)];
      if (q >= 1) { const h = f - .5; p[1] += Math.abs(Math.sin(h * 14)) * .05 * Math.exp(-h * 9); }
      const full = -.55 * s; R = [.75 * Math.sin(s * 1.15) * z, (.95 * Math.sin(s * .9 + .3) - .2) * z, full * z];
    }
    const dr = drops.flatMap((d) => [d.x + d.vx * t * 2 + .03 * Math.sin(t + d.p), d.y + d.vy * t * 2 + .04 * Math.sin(t * .8 + d.p) - (f > 0 ? 6 * f * f : 0), t > .7 && t < 7 ? d.r * mgSm(.7, 1.5, t) : 0, d.p]);
    return [["cabin", { ...P.U, uN: mgSm(.1, .22, t) * (1 - mgSm(7.1, 7.6, t)), uL: L, uA3: a3, uP3: p, uM: shRot(...R), uBare: 0, uW1: W[0], uW2: W[1], uDr: dr, uRed: t > FALL - .55 && t < FALL + .3 ? .5 + .5 * Math.sin((t - FALL) * 26) : 0 }]];
  });
  if (!ok) { fxSky(k, { n: 60, z: 0, drift: true, bg: "radial-gradient(#1b1440, #05030f)" }); k.anim(panel, [{ translate: "0 0", rotate: "0deg" }, { translate: "10px -34px", rotate: "-6deg", offset: .4 }, { translate: "-12px 14px", rotate: "5deg", offset: .7 }, { translate: "0 0", rotate: "0deg" }], { duration: 6500, easing: "ease-in-out" }); }
  k.at(120, () => { k.snd("my_power_down", { vol: .6 }); snd("switch", { vol: .8 }); });
  [620, 800, 1000].forEach((ms) => k.at(ms, () => snd("switch", { vol: .5, rate: rand(.9, 1.3) })));
  k.at(1150, () => { k.snd("my_space_hum", { vol: .55 }); tone(118, 5, { type: "sine", vol: .05, hold: true }); });
  k.at(1500, () => { snd("pfft", { vol: .6 }); noiseF(.5, { type: "highpass", freq: 2500, vol: .12 }); shCap(k, "중력: 꺼짐", .88, 1500, 30); revealNow(); });
  k.at(3750, () => { snd("knock", { vol: .7, rate: .8 }); buzz([20]); });
  [2300, 4300, 5300].forEach((ms) => k.at(ms, () => tone(rand(900, 1500), .12, { type: "sine", vol: .05 })));
  k.at(5750, () => { [0, .18, .36].forEach((at) => tone(980, .1, { type: "square", vol: .06, at })); shCap(k, "중력: 켜짐", .88, 1100, 30); });
  k.at(FALL * 1000, () => { snd("whistle_fall", { vol: .4, rate: 1.9 }); [150, 230, 330].forEach((at) => snd("bubble", { at, vol: .4, rate: 1.5 })); });
  k.at(FALL * 1000 + 500, () => { snd("thud", { vol: 1 }); snd("switch", { vol: .9, rate: .7 }); cine.impact(.6); buzz([80]); shake(); });
  k.at(7800, () => { btnFace(k, "scared"); speak("…멀미 나", 1200); snd("babble", { vol: .5 }); });
  k.at(9000, k.end);
}

/* =========================================================
   🦖 공룡 등장 (8초): 쿵, 쿵 → 거대한 머리 그림자가 지나감 → 3.0 화면만 한 눈이 뜸 → 6.0 에취! → 콧물
   ========================================================= */
const DN_FS = SH_COMMON + `
uniform sampler2D uHead,uJaw; uniform float uDk,uSk,uOp,uPu,uSq,uSl,uDrip,uLe,uJa; uniform vec4 uSd; uniform vec2 uLk; uniform vec3 uRip; uniform vec4 uSp[7]; uniform float uBlow;
float shad(sampler2D s,vec2 p){ p=p*.5+.5; if(p.x<0.||p.y<0.||p.x>1.||p.y>1.) return 0.; return texture2D(s,vec2(p.x,1.-p.y)).r; }
// 비늘: 칸마다 다른 볼록한 돌기. x = 경계까지 거리, yz = 기울기
vec3 scale3(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; vec2 g=vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec2 r=o+.5+(vec2(h2(i+o+3.),h2(i+o+9.))-.5)*.75-f; float d=dot(r,r); if(d<a){ b=a; a=d; g=r; } else if(d<b) b=d; } return vec3(sqrt(b)-sqrt(a),g); }
void main(){ vec2 uv=screen(),pv=uv; float px=2./min(uRes.x,uRes.y); 
  if(uRip.z>0.){ vec2 q=uv-uRip.xy; float r=length(q); pv+=q/max(r,.01)*uRip.z*sin(r*20.-uT*34.)*exp(-r*.7); }
  pv+=vec2(uBlow*(.10*sin(uv.y*9.+uT*50.)+.05*n2(uv*6.+uT*20.)),uBlow*.04*sin(uv.x*13.+uT*61.));
  // 콧물: 둥근 덩이 + 흘러내리는 줄기, 뒤 화면이 굴절됨
  float fl=0.; vec2 gd=vec2(0.); if(uSl>.001) for(int i=0;i<7;i++){ vec4 s=uSp[i]; vec2 q=uv-s.xy; q.y+=clamp(-q.y,0.,s.w*uDrip); float h=clamp((s.y-uv.y)/max(s.w*uDrip,.001),0.,1.); float rr=s.z*uSl*(mix(1.,.34,smoothstep(0.,.45,h))+.30*smoothstep(.72,1.,h))*(.86+.28*n2(uv*7.+s.xy*9.)); float d2=dot(q,q)+.0004,v=rr*rr/d2; v*=v; fl+=v; gd+=-2.*q*v/d2; }
  float sm=smoothstep(.85,1.05,fl)*step(.001,uSl); vec3 sn=normalize(vec3(-normalize(gd+1e-5)*1.5*(1.-smoothstep(.9,3.6,fl))+(vec2(n2(uv*5.+3.),n2(uv*5.+8.))-.5)*.5,1.)); pv-=sn.xy*.07*sm;
  vec3 pg=page(pv); float sh=max(shad(uHead,(uv-uSd.xy)/uSd.z),shad(uJaw,mat2(cos(uJa),-sin(uJa),sin(uJa),cos(uJa))*((uv-uSd.xy)/uSd.z-vec2(.36,-.08))+vec2(.36,-.08)));
  vec3 c=pg*mix(vec3(1.),vec3(.62,.52,.46),uDk); c*=1.-(.86-.1*uDk)*sh*uSd.w;
  if(uSk>.001){ // 눈: 어둠 속 비늘 + 세로 동공
    vec2 e=(uv-uLk*.05)/uLe; e.y+=.05*e.x; float ax=abs(e.x); float arch=max(0.,1.-pow(ax/1.18,2.2)); float up=arch*.80*uOp-.02,lo=-arch*.62*uOp-.02; float inE=smoothstep(0.,px*2./uLe,min(up-e.y,e.y-lo))*step(ax,1.18);
    vec2 ip=e-uLk*.34; float r=length(ip),an=atan(ip.y,ip.x); 
    // 살갗
    float ed=max(e.y-up,lo-e.y); ed=max(ed,(ax-1.18)*.8); float ring=ed; vec2 sp=vec2(e.x*(1.+.15*e.y),e.y)*3.6; vec3 s3=scale3(sp*(1.+1.0*exp(-max(ring,0.)*5.))); float hgt=smoothstep(0.,.22,s3.x); vec3 n=normalize(vec3(-s3.yz*1.15*hgt,.75)); float fold=sin((ring-.02)*34.+fbm(e*3.)*2.6)*exp(-max(ring,0.)*4.2); n=normalize(n+vec3(0.,fold*.75*sign(e.y),0.));
    vec3 L=normalize(vec3(-.55,.75,.45)); float df=max(dot(n,L),0.); vec3 sk=mix(vec3(.16,.19,.085),vec3(.25,.17,.08),fbm(e*2.2))*(.35+.65*hgt); vec3 skin=sk*(df*1.5+.10)*exp(-length(e*vec2(.42,.55))*.8)+pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),30.)*.16*vec3(.8,.85,.7)*hgt; skin+=vec3(.95,.42,.06)*.34*exp(-max(ring,0.)*5.5)*uOp*(.4+max(dot(n,normalize(vec3(-e,.4))),0.)); skin*=1.-.55*exp(-max(ring,0.)*26.);
    // 눈알
    float R=.80; float fib=fbm(vec2(an*7.,r*3.-1.))*.6+n2(vec2(an*32.,r*6.))*.5; vec3 iris=mix(vec3(.98,.70,.10),vec3(.62,.20,.02),smoothstep(.12,.76,r+fib*.18-.1)); iris*=.45+1.05*fib; iris=mix(iris,vec3(.95,.85,.25),exp(-pow((r-.24)/.10,2.))*.55); iris*=1.-.85*smoothstep(R-.12,R,r); vec3 ball=mix(iris,vec3(.42,.34,.20)*(.5+.5*fbm(e*8.)),smoothstep(R-.01,R+.02,r));
    float ph=max(0.,1.-pow(abs(ip.y)/.66,2.)); float pu=smoothstep(.012,-.012,abs(ip.x)-uPu*pow(ph,.75)*(1.+.05*sin(ip.y*40.))); ball*=1.-.985*pu;
    ball*=(.45+.75*smoothstep(-.7,.7,e.y*-.6+.4))*(1.-.75*smoothstep(.16,0.,up-e.y)); vec3 bn=normalize(vec3(e*.75,1.));
    // 눈동자에 비친 게임 화면
    vec2 rf=(e-vec2(-.10,.16))/.40; rf*=1.+.22*dot(rf,rf); float as=uRes.y/uRes.x; vec2 ru=vec2(rf.x*max(1.,as),rf.y*max(1.,1./as)); float rm=smoothstep(1.,.94,max(abs(ru.x),abs(ru.y))); vec3 rp=texture2D(uPage,vec2(ru.x*.5+.5,.5-ru.y*.5)).rgb; ball+=rp*rp*rm*(.20+.38*pu); ball+=vec3(1.,.95,.85)*pow(max(dot(bn,normalize(vec3(.42,.55,.7))),0.),90.)*1.0;
    vec3 E=mix(skin,ball,inE); E+=vec3(.9,.8,.6)*exp(-pow((e.y-lo-.012)*70.,2.))*step(ax,1.)*.22*uOp; E=1.-exp(-E*1.75); E*=1.-.25*dot(uv,uv)*.25; c=mix(c,clamp(E,0.,1.),uSk); }
  if(sm>0.){ float r=clamp(fl-.9,0.,1.); c=mix(c,c*vec3(.70,.86,.40)+vec3(.035,.075,.0),sm*.92); c*=1.-.28*sm*(1.-sn.z); c+=sm*(pow(max(dot(sn,normalize(vec3(-.4,.65,.65))),0.),26.)*.85+.12*pow(max(dot(sn,normalize(vec3(.5,-.6,.5))),0.),6.)*vec3(.8,1.,.5)); }
  gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
// 티라노 옆모습 (왼쪽을 봄). part: 0 = 머리·목, 1 = 아래턱
function dinoShape(part) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#fff"; g.filter = "blur(5px)";
  g.beginPath();
  if (!part) {
    g.moveTo(30, 262); g.bezierCurveTo(22, 226, 40, 200, 78, 190); g.bezierCurveTo(118, 178, 150, 172, 178, 152); g.bezierCurveTo(192, 132, 216, 130, 232, 142); g.bezierCurveTo(262, 128, 300, 134, 322, 158); g.bezierCurveTo(372, 176, 420, 232, 512, 262); g.lineTo(512, 512); g.lineTo(420, 512); g.bezierCurveTo(404, 440, 372, 384, 340, 340); g.bezierCurveTo(328, 316, 318, 300, 296, 290);
    for (let i = 0; i < 9; i++) { const x = 286 - i * 27; g.lineTo(x - 9, 290 - i * 2 + (i % 2 ? 20 : 30)); g.lineTo(x - 20, 284 - i * 2); }
    g.closePath(); g.fill();
  } else {
    g.moveTo(352, 300); g.lineTo(290, 306); for (let i = 0; i < 8; i++) { const x = 278 - i * 25; g.lineTo(x - 8, 292 + i * 2); g.lineTo(x - 18, 310 + i * 2); }
    g.bezierCurveTo(66, 336, 78, 358, 112, 360); g.bezierCurveTo(190, 372, 270, 380, 336, 400); g.lineTo(400, 380); g.closePath(); g.fill();
  }
  return c;
}
const DN = mgEngine("공룡 등장", null, { dino: DN_FS });
const dinoPrep = () => { DN.prep(); showSounds("my_sub_drop", "my_boom_short"); };
function dinoShow(k) {
  const P = shPlace(), STEP = [.35, .95, 1.55, 2.15], S = 6, le = P.land ? .92 : .80, sz = Math.max(P.hx, P.hy) * (P.land ? 1 : .95);
  const SN = [[-.50, .55, .17, .75], [.42, .72, .12, 1], [.16, .16, .22, .85], [-.74, .02, .10, .5], [.72, .0, .15, .75], [-.30, .60, .13, .4], [.28, .08, .13, .45]].flatMap(([x, y, r, l]) => [x * P.hx, y * P.hy * .9, r, l]);
  const ok = showGL(k, DN, () => { DN.texture("uPage", showPage()); DN.texture("uHead", dinoShape(0)); DN.texture("uJaw", dinoShape(1)); }, (t) => {
    if (t > 8.2) return null;
    let rip = 0; for (const s of STEP) if (t > s) rip = .030 * Math.exp(-(t - s) * 5);
    const wh = mgSm(.7, 2.75, t), roar = mgSm(2.15, 2.4, t), blink = Math.max(shPeak(t, 3.85, .07), shPeak(t, 4.05, .05) * .7), twitch = mgSm(4.9, 5.9, t);
    const open = mgSm(3, 3.45, t) * (1 - blink) * (1 - .62 * twitch - .3 * twitch * Math.abs(Math.sin(t * 17))) * (1 - mgSm(S - .12, S - .02, t));
    const lk = t < 3.6 ? [-.75, .15] : t < 4.3 ? [mgMix(-.75, .72, mgSm(3.6, 3.75, t)), .1] : [mgMix(.72, 0, mgSm(4.3, 4.45, t)), mgMix(.1, -.05, mgSm(4.3, 4.45, t))], a = t - S;
    return [["dino", { ...P.U, uDk: mgSm(0, .5, t) * (1 - mgSm(S, S + .5, t)), uSd: [mgMix(P.hx + sz * 1.1, sz * .12, wh), .1 * P.hy + .02 * Math.sin(t * 10), sz * 1.05, mgSm(.5, 1, t) * (t < 3 ? 1 : 0)], uJa: .30 * roar, uRip: [P.hx * .4, -P.hy, rip + .02 * roar * (t < 2.9 ? 1 : 0)],
      uSk: t < S ? mgSm(2.72, 2.95, t) : 0, uOp: Math.max(.0, open), uPu: mgMix(.30, .085, mgSm(3.35, 3.8, t)) + .10 * twitch, uSq: 0, uLe: le * (1 + .06 * Math.sin(t * .9)), uLk: lk, uSl: a > 0 ? Math.min(1, mgSm(0, .10, a)) * (1 - mgSm(7.75, 8.1, t)) : 0, uDrip: a > 0 ? 1 - Math.exp(-a * 1.1) : 0, uSp: SN, uBlow: a > 0 ? Math.exp(-a * 3.2) : 0 }]];
  });
  const roarSnd = (v) => { tone(96, 1, { type: "sawtooth", vol: .17 * v, slide: .55 }); tone(143, .95, { type: "sawtooth", vol: .09 * v, slide: .5 }); noiseF(1, { type: "bandpass", freq: 620, to: 210, vol: .5 * v }); };
  if (!ok) { fxDim(k, .8, { ms: 600 }); }
  cine.rumble(2.8, .5);
  STEP.forEach((s, i) => k.at(s * 1000, () => { snd("thud", { vol: .6 + i * .13, rate: .75 }); cine.impact(.35 + i * .17); k.snd("my_boom_short", { vol: .5 + i * .15 }); shake(); buzz([50 + i * 20]); }));
  k.at(2200, () => { roarSnd(1); buzz([300]); });
  k.at(3000, () => { noiseF(.4, { type: "lowpass", freq: 700, to: 200, vol: .3 }); snd("creak", { vol: .35, rate: .6 }); });
  [3620, 4320].forEach((ms) => k.at(ms, () => snd("squeak", { vol: .25, rate: .55 })));
  k.at(4500, () => { shCap(k, "킁킁…", .86, 800, 36); [0, .3].forEach((at) => noiseF(.26, { type: "bandpass", freq: 300, to: 1500, vol: .35, at })); });
  k.at(5200, () => { shCap(k, "에…에…", .86, 800, 40); noiseF(.75, { type: "bandpass", freq: 400, to: 2600, vol: .3 }); tone(150, .75, { type: "sawtooth", vol: .05, slide: 1.9 }); });
  k.at(S * 1000, () => { snd("sneeze", { vol: 1, rate: .7 }); noiseF(.9, { type: "lowpass", freq: 4200, to: 250, vol: .6 }); cine.impact(1); shake(); stamp("에취!", "var(--epic)", true); buzz([300]); revealNow(); });
  k.at(6350, () => { snd("pfft", { vol: .6, rate: .6 }); snd("bubble", { vol: .6, rate: .6 }); });
  k.at(7000, () => shCap(k, "…미안", .9, 1000, 34));
  k.at(7750, () => { noiseF(.35, { type: "bandpass", freq: 900, to: 2600, vol: .25 }); snd("squeak", { vol: .5 }); });
  k.at(8200, () => { btnFace(k, "sad"); speak("…알레르기래", 1300); snd("babble", { vol: .5 }); });
  k.at(9600, k.end);
}
