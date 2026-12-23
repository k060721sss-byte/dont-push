// WebGL로 그리는 유니크 이벤트: 외계인 침공, 화면 깨짐, 보스전
// 필요: myth-gl.js, shows.js(showGL, SH_COMMON, SH_BUTTON3)  ·  부르는 곳: events/unique.js

/* =========================================================
   👽 외계인 침공 (9.4초): 하늘을 덮는 모선 → 3.2 빛줄기로 버튼 납치 → 한 입 → 6.4 돌려줌(베어 문 자국) → 별점
   ========================================================= */
const IV_FS = SH_COMMON + SH_BUTTON3 + `
uniform float uN,uBeam,uHub,uA3,uSpin; uniform vec4 uShip; uniform vec2 uHubP;
// 모선: 돌려 만든 원반. 아래에서 올려다봄. p는 모선 중심 기준, 반지름 1
float ship(vec3 p){ float r=length(p.xz),y=p.y; float d=max(length(vec2(r,y-4.6))-4.72,y-.10); d=min(d,length(vec2(r-.97,y-.02))-.055);
  d=min(d,max(abs(r-.60)-.035,abs(y+.085)-.030)); d=min(d,max(r-.165,abs(y+.135)-.045)); d=max(d,-max(r-.115,-y-.6)); d=min(d,length(vec2(r-.142,y+.18))-.022); return d; }
vec3 nShip(vec3 p){ vec2 e=vec2(.004,-.004); return normalize(e.xyy*ship(p+e.xyy)+e.yyx*ship(p+e.yyx)+e.yxy*ship(p+e.yxy)+e.xxx*ship(p+e.xxx)); }
void main(){ vec2 uv=screen(); float px=2./min(uRes.x,uRes.y); vec3 raw=page(uv); float hy=uRes.y/min(uRes.x,uRes.y);
  // 하늘: 낮게 깔린 구름, 모선 불빛이 번짐
  vec2 cp=vec2(uv.x,uv.y*1.7)*1.3+vec2(uT*.05,-uT*.02); float cl=fbm(cp+fbm(cp*1.7+3.)*1.1); vec3 col=mix(vec3(.012,.022,.024),vec3(.075,.115,.105),cl*smoothstep(-1.2,1.,uv.y/hy)+.1); float near=uShip.w/max(uShip.z,.1);
  col+=vec3(.10,.42,.24)*cl*exp(-length((uv-uHubP)*vec2(.7,1.3))*1.5)*(.35+uHub)*min(1.,near); 
  // 게임기 패널: 모선 그림자 + 초록 불빛
  float in1=pmask(uv); vec3 pg=page(uv); float sh=min(1.,near); vec3 n=vec3(0.,0.,1.); vec3 lit=vec3(.20,.25,.26)*(1.-.35*sh)+vec3(.12,.55,.30)*sh*(.25+.5*uHub)*smoothstep(-hy,hy,uv.y)*1.2; float bw=length((uv-uBt.xy)/(uBt.z*1.5)); lit+=vec3(.18,.72,.38)*uBeam*exp(-bw*bw*bw*bw); 
  vec3 wall=pg*pg*lit*1.25+pg*lit*.25; col=mix(col,wall,in1);
  col*=1.-.55*min(1.,near)*smoothstep(uHubP.y-.42,uHubP.y+.1,uv.y);
  // 모선
  vec3 rd=normalize(vec3(uv,1.6)); vec3 ro=-uShip.xyz/uShip.w; float glow=0.; float hit=0.;
  { float b=dot(ro,rd),c=dot(ro,ro)-1.12,ds=b*b-c; if(ds>0.&&uShip.w>0.){ float t=max(0.,-b-sqrt(ds)),te=-b+sqrt(ds); float s=1.; for(int i=0;i<56;i++){ s=ship(ro+rd*t); if(s<.0015*(1.+t)||t>te) break; t+=s*.85; }
    if(t<te&&s<.012){ hit=1.; vec3 p=ro+rd*t,n=nShip(p); float r=length(p.xz),a=atan(p.z,p.x)/6.28318+uSpin; float ri=floor(r*17.),seg=floor(6.+ri*5.); vec2 g=vec2(fract(r*17.),fract(a*seg)); float id=h2(vec2(ri,floor(a*seg)));
      float gr=smoothstep(.0,.07,min(g.x,1.-g.x))*smoothstep(0.,.045*seg*.06,min(g.y,1.-g.y)*r*6.); vec2 g2=vec2(fract(r*51.),fract(a*seg*4.)); float id2=h2(vec2(floor(r*51.),floor(a*seg*4.))+7.); float df=max(dot(n,normalize(vec3(-.3,-.5,-.75))),0.);
      vec3 m=vec3(.105,.125,.13)*(.45+.85*id)*(.35+.65*gr)*(.8+.4*step(.6,id2)); m*=(.25+1.0*df); float dHub=max(0.,1.-r*1.05); m+=vec3(.10,.95,.42)*dHub*dHub*(.22+uHub*.75)*(.4+.6*id)*gr*.6;
      float wn=step(.86,id2)*step(.3,g2.x)*step(g2.x,.7)*step(.3,g2.y)*step(g2.y,.75)*step(.28,r)*step(r,.93); m+=mix(vec3(1.,.82,.45),vec3(.5,1.,.8),step(.95,id2))*wn*1.1;
      float l1=step(.925,r); float la=fract(a*36.); m+=mix(vec3(.25,1.,.55),vec3(1.,.95,.8),step(.5,fract(a*6.-uT*.9)))*l1*smoothstep(.22,.08,abs(la-.5))*(.7+2.2*pow(fract(a*3.-uT*.8),4.));
      if(abs(r-.60)<.04){ float lb=fract(a*20.); m+=vec3(.95,.30,.15)*smoothstep(.2,.05,abs(lb-.5))*(.4+1.3*step(.5,sin(uT*9.+floor(a*20.)*1.57))); }
      if(r<.125) m=vec3(.35,1.,.6)*(.25+uHub*2.4)*(1.-r*2.5); if(abs(r-.142)<.03) m+=vec3(.3,1.,.55)*(.3+uHub);
      float fog=clamp(1.-near*1.15,0.,.9); col=mix(1.-exp(-m*1.7),col,fog*fog); } } }
  // 빛줄기: 모선 구멍 → 버튼 자리
  if(uBeam>.001){ float h=clamp((uHubP.y-uv.y)/(uHubP.y-uBt.y+uBt.z*.4),0.,1.3); float cx=mix(uHubP.x,uBt.x,h),w=mix(.06,uBt.z*1.35,h); float x=(uv.x-cx)/w; float in2=smoothstep(1.,.86,abs(x))*step(uv.y,uHubP.y)*smoothstep(1.16,1.0,h+.10*x*x); float ring=.5+.5*sin(h*46.+uT*20.+x*x*3.); float du=n2(vec2(x*9.,h*13.+uT*4.)); 
    col+=vec3(.16,.85,.42)*in2*uBeam*(.24+.30*ring*ring+.40*pow(abs(x),6.)+.18*du)*(1.15-.35*h); vec2 dg=vec2(x*5.,h*9.+uT*3.2); vec2 di=floor(dg); vec2 df=fract(dg)-.5-(vec2(h2(di),h2(di+5.))-.5)*.6; col+=in2*uBeam*vec3(.7,1.,.8)*step(.6,h2(di+2.))*exp(-dot(df,df)*160.); }
  vec4 b=btn3(uv,normalize(vec3(.05,.85,.5)),vec3(.55,.85,.68)+vec3(.35,1.3,.7)*uBeam,vec3(.16,.20,.20)+vec3(.05,.20,.10)*uBeam); col=mix(col,1.-exp(-b.rgb*1.7),b.a*uA3*uN); col+=vec3(.25,1.,.5)*uHub*.0045/(dot(uv-uHubP,uv-uHubP)+.012)*min(1.,near);
  col+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014; col=mix(raw,clamp(col,0.,1.),uN);
  float nb=(1.-uA3*uN); if(nb>0.){ vec2 q=(uv-uBt.xy)/uBt.z; float m=smoothstep(1.,1.-px*1.5/uBt.z,length(q)); vec3 sp=texture2D(uFull,tx(uv)).rgb; vec4 b2=vec4(0.); col=mix(col,mix(sp,sp*sp*(vec3(.3,.36,.37)*1.6),uN),m*nb); }
  gl_FragColor=vec4(col,1.); }
`;
const IV = mgEngine("외계인 침공", null, { ship: IV_FS });
const invasionPrep = () => { IV.prep(); showSounds("my_sub_drop", "my_riser_tone", "my_whoosh_long", "my_boom_wide"); };
function invasionShow(k) {
  const P = shPlace(), [bx, by] = P.b, hub = by + P.br * 2.2, BEAM = 3.2, EAT = 5.3, SPIT = 6.35, LAND = 7.0, GO = 7.35, Z = 6, R = P.hx * (P.land ? 1.15 : 1.25) / 1.6 * Z;
  const ok = showGL(k, IV, () => { IV.texture("uFull", showPage()); IV.texture("uPage", showPage({ noBtn: true })); }, (t) => {
    if (t > 9.15) return null;
    const a = mgSm(.35, 2.9, t), e = 1 - Math.pow(1 - a, 2.2), g = Math.max(0, t - GO), out = g * g * 26, z = mgMix(46, Z, e) + out, chew = t > EAT + .15 && t < SPIT - .1 ? .12 * Math.abs(Math.sin((t - EAT) * 10.5)) : 0;
    const yc = mgMix(P.hy * 1.06 / 1.6, hub / 1.6, e) * z + R * .17 * e + chew * 1.2 + out * .10, xc = out * .28, hubP = [xc / z * 1.6, (yc - R * .17) / z * 1.6];
    const beam = mgSm(BEAM, BEAM + .15, t) * (1 - mgSm(EAT - .1, EAT, t)) * (.85 + .15 * Math.sin(t * 40)) + mgSm(SPIT - .1, SPIT, t) * (1 - mgSm(LAND + .1, LAND + .3, t)) * .8;
    let p = [bx, by, P.br], r = [0, 0, 0], on = 1;
    if (t > BEAM + .3 && t < EAT + .4) {
      const q = mgCl((t - BEAM - .3) / (EAT - BEAM - .3)), w = Math.pow(q, 1.9), s = q * q; p = [mgMix(bx, hubP[0], w) + .05 * Math.sin(t * 6) * q * (1 - q) * 4, mgMix(by, hubP[1], w), P.br * mgMix(1, .10, Math.pow(q, 1.4))]; r = [-1.0 * mgSm(0, .5, q) + .2 * Math.sin(t * 5) * q, 1.1 * Math.sin(q * 7) * mgSm(0, .4, q), s * 7]; on = 1 - mgSm(EAT - .05, EAT, t);
    } else if (t >= EAT && t < SPIT) on = 0;
    else if (t >= SPIT) { const q = mgCl((t - SPIT) / (LAND - SPIT)), w = q * q; p = [mgMix(hubP[0] * (t < GO ? 1 : 0), bx, w), mgMix(t < GO ? hubP[1] : by, by, w), P.br * mgMix(.10, 1, q)]; r = [2.6 * (1 - q), -1.5 * (1 - q), -6.283 * (1 - q)]; const h = t - LAND; if (h > 0) p[1] += Math.abs(Math.sin(h * 13)) * .06 * Math.exp(-h * 7); }
    const heal = 1 - mgSm(8.72, 8.8, t) , bite = t > EAT ? heal : 0;
    return [["ship", { ...P.U, uN: mgSm(0, .7, t) * (1 - mgSm(8.35, 8.75, t) * .999 - .001 * mgSm(8.75, 9.05, t)), uShip: [xc, yc, z, R], uHubP: hubP, uHub: .25 + .75 * Math.max(beam, chew * 6) * 1, uBeam: beam, uSpin: t * .02, uA3: on === 0 ? 0 : (t < BEAM + .3 ? mgSm(BEAM, BEAM + .25, t) : on), uP3: on ? p : [0, 9, .01], uM: shRot(...r), uBite: bite, uBare: 0, uGone: 0, uHole: 0 }]];
  });
  if (!ok) fxDim(k, .5, { color: "0,40,14", ms: 700 });
  k.at(300, () => { k.snd("my_sub_drop", { vol: .7 }); cine.rumble(3, .6); });
  k.at(700, () => { k.snd("my_riser_tone", { vol: .35 }); tone(62, 6.6, { type: "sawtooth", vol: .06, hold: true }); tone(93, 6.6, { type: "sawtooth", vol: .035, hold: true }); });
  [1300, 1850, 2400].forEach((ms, i) => k.at(ms, () => { tone([392, 494, 330][i], .42, { type: "square", vol: .07 }); tone([196, 247, 165][i], .42, { type: "sawtooth", vol: .06 }); buzz([40]); }));
  k.at(BEAM * 1000, () => { snd("glint", { vol: .8, rate: .6 }); noiseF(2.1, { type: "bandpass", freq: 500, to: 2600, vol: .16 }); tone(210, 2.1, { type: "sine", vol: .10, slide: 3.4 }); tone(217, 2.1, { type: "sine", vol: .08, slide: 3.4 }); setHint("…빨려 올라간다"); buzz([200]); });
  k.at(EAT * 1000, () => { snd("bubble", { vol: .9, rate: .6 }); setHint("…버튼이 사라졌다"); revealNow(); });
  [EAT + .25, EAT + .55, EAT + .85].forEach((s, i) => k.at(s * 1000, () => { snd("knock", { vol: .8, rate: .7 + i * .08 }); noise(.09, { vol: .25, hp: 900 }); buzz([30]); if (i !== 1) shCap(k, i ? "…음?" : "와그작", .5, 520, 40); }));
  k.at(SPIT * 1000, () => { snd("pfft", { vol: .9 }); snd("whistle_fall", { vol: .5, rate: 1.7 }); });
  k.at(LAND * 1000, () => { snd("thud", { vol: 1 }); cine.impact(.7); shake(); buzz([90]); });
  k.at(GO * 1000, () => { k.snd("my_whoosh_long", { vol: .8 }); tone(300, 1, { type: "sine", vol: .06, slide: 4 }); });
  k.at(7650, () => { const q = popBox(`<h4>👽 ${tr("외계인 후기")}</h4><div style="font-size:28px;letter-spacing:4px;color:#e8a400">★★★★<span style="opacity:.25">★</span></div><div>${tr("\"먹을 만했음\"")}</div>`, "top"); k.on(q.close); snd("glint", { vol: .6 }); setHint("👽 별점 4점 \"먹을 만했음\""); });
  k.at(8760, () => snd("bubble", { vol: .7, rate: 1.4 }));
  k.at(9200, () => { btnFace(k, "scared"); speak("…한 입 먹혔어", 1100); snd("babble", { vol: .5 }); });
  k.at(10400, k.end);
}

/* =========================================================
   💥 화면 깨짐 (8.6초): 톡 → 1.5 쩍! 액정 번짐 → 견적서 → 4.7 테이프로 수리 → 7.3 테이프를 떼면 멀쩡
   ========================================================= */
const GL_FS = SH_COMMON + `
uniform sampler2D uC1,uC2; uniform vec4 uH1,uH2; uniform float uInk,uGl,uLine,uKeep; uniform vec4 uTp[4]; uniform vec4 uTq[4]; uniform vec4 uSd[6]; uniform vec2 uSe[6];
vec3 crk(sampler2D s,vec2 p,vec4 h){ if(h.z<=0.) return vec3(0.); float r=length(p-h.xy),a=atan(p.y-h.y,p.x-h.x); float g=h.z*(.75+.5*n2(vec2(a*3.+h.w,h.w))); float m=smoothstep(g,g-.05,r); vec3 c=texture2D(s,tx(p)).rgb; return vec3(c.r,(c.gb-.5)*2.*step(.02,c.g+c.b))*m; }
void main(){ vec2 uv=screen(); float px=2./min(uRes.x,uRes.y); float hy=uRes.y/min(uRes.x,uRes.y),hx=uRes.x/min(uRes.x,uRes.y);
  float kp=uKeep; vec3 a=crk(uC1,uv,uH1),b=crk(uC2,uv,uH2); vec2 fc=(a.yz+b.yz)*kp; float ln=max(a.x,b.x)*kp; vec2 pv=uv+fc*.022;
  // 신호 깨짐: 가로 띠가 밀림
  float bd=floor(uv.y*14.+floor(uT*22.)*3.); pv.x+=uGl*(h2(vec2(bd,floor(uT*22.)))-.5)*.28*step(.55,h2(vec2(bd,floor(uT*22.)+9.)));
  float ca=.0025*length(fc)+uGl*.02; vec3 c=vec3(page(pv+vec2(ca,0.)).r,page(pv).g,page(pv-vec2(ca,0.)).b);
  c*=1.+dot(fc,vec2(-.5,.8))*.10; c+=.05*max(0.,dot(fc,vec2(-.6,.7)));
  // 고장 난 세로줄
  float cx=floor((uv.x+hx)*min(uRes.x,uRes.y)*.5/3.); float cr=h2(vec2(cx,3.)),zone=exp(-pow((uv.x-uH2.x)/.55,2.)); float on=step(1.-.13*zone,cr)*uLine*step(.12,h2(vec2(cx,floor(uT*9.)))+.55); float hc=h2(vec2(cx,8.)); vec3 lc=hc<.25?vec3(1.,.05,.75):hc<.5?vec3(.05,1.,.45):hc<.72?vec3(.1,.75,1.):hc<.9?vec3(1.):vec3(.02); c=mix(c,lc,on*.88);
  // 액정 번짐: 새까만 잉크 + 보라·흰 테두리
  if(uInk>0.){ vec2 q=uv-uH2.xy; float an=atan(q.y,q.x); float r=length(q)+(fbm(q*4.+5.)-.5)*.34+(n2(q*16.)-.5)*.045; float R=uInk*.40; float r2=length(uv-vec2(hx*.95,-hy*.9))+(fbm(q*3.+9.)-.5)*.5; float d=min(r-R,r2-uInk*.55); c=mix(c,c*vec3(.72,.62,.95),smoothstep(.16,.0,d)*.8); c=mix(c,vec3(.36,.10,.62),smoothstep(.035,.0,d)*.8); c+=vec3(.75,.85,1.)*exp(-pow((d-.012)*110.,2.))*.35; c=mix(c,vec3(.004,.002,.010),smoothstep(.006,-.012,d)); }
  // 금: 흰 선 + 어두운 그늘 + 부딪힌 자리의 가루
  vec2 o=vec2(px*1.6,-px*1.6); float sh=max(crk(uC1,uv-o,uH1).x,crk(uC2,uv-o,uH2).x)*kp; c*=1.-.55*sh; float gl=.55+.45*sin(atan(fc.y,fc.x)*3.+uv.x*7.+uv.y*5.); c=mix(c,vec3(.93,.96,1.),ln*(.45+.5*gl));
  for(int i=0;i<2;i++){ vec4 h=i==0?uH1:uH2; if(h.z>0.){ float r=length(uv-h.xy)/(i==0?.045:.085); float w=smoothstep(1.,.2,r+.7*(n2(uv*60.)-.5)); vec2 fi=floor(uv*150.); c=mix(c,vec3(.35+.65*h2(fi)),w*.85*kp); } }
  // 떨어지는 유리 조각
  for(int i=0;i<6;i++){ vec4 s=uSd[i]; if(s.z<.001) continue; vec2 q=uv-s.xy; float cs=cos(s.w),sn=sin(s.w); q=mat2(cs,-sn,sn,cs)*q; q.x/=max(.15,abs(uSe[i].x)); q/=s.z; float d=max(max(dot(q,vec2(0.,-1.))-.45,dot(q,vec2(.86,.42))-.42),dot(q,vec2(-.80,.62))-.38); if(d<0.){ vec3 g=page(uv+q*.05+.06*uSe[i].x)*(.72+.45*uSe[i].x)+.12; c=mix(g,vec3(.95,.98,1.),smoothstep(-.07,-.02,d)); } }
  // 테이프 3줄 + 반창고. uTp = 가운데·각도·길이, uTq = 폭·붙은 정도·뗀 정도·종류
  for(int i=0;i<4;i++){ vec4 t=uTp[i],k=uTq[i]; if(k.y<=0.) continue; float cs=cos(t.z),sn=sin(t.z); vec2 q0=mat2(cs,-sn,sn,cs)*(uv-t.xy); float pl=k.z; vec2 q=q0; float L=t.w,W=k.x; float z=1.+(1.-k.y)*1.3; q/=z;
    float cut=mix(-L-.05,L+.35,pl); if(q.x<cut-.10) continue; float curl=smoothstep(cut+.12,cut-.10,q.x)*step(.001,pl); 
    float jag=.012*abs(fract(q.y*26.)-.5)*2.; float ex=k.w>.5?length(max(abs(q)-vec2(L-W,0.),0.))-W:max(abs(q.x)-L+jag,abs(q.y)-W); vec2 qs=q-vec2(.010,.014)*0.+mat2(cs,-sn,sn,cs)*vec2(-.010,.014)*(1.+curl*3.+(z-1.)*4.); float es=max(abs(qs.x)-L,abs(qs.y)-W); c*=1.-.38*smoothstep(.022*z,-.02,es)*step(0.,ex)*k.y;
    if(ex<0.){ float al=k.y*smoothstep(0.,-px*1.5,ex); vec3 tc; if(k.w>.5){ tc=vec3(.90,.66,.47)*(.93+.10*n2(q*vec2(90.,90.))); vec2 hp=fract(q*22.)-.5; tc*=1.-.30*smoothstep(.17,.10,length(hp)); float pd=max(abs(q.x)-W*.95,abs(q.y)-W*.72); tc=mix(tc,vec3(.96,.86,.74),smoothstep(.004,-.004,pd)); tc*=1.-.18*smoothstep(.012,0.,abs(pd)); tc*=.82+.25*(q.y/W*.5+.5); tc*=1.-.25*smoothstep(-.02,0.,ex); c=mix(c,tc,al); }
      else { float wr=fbm(vec2(q.x*9.+float(i)*7.,q.y*30.)); float st=n2(vec2(q.x*2.,q.y*90.+float(i)*9.)); tc=vec3(.80,.62,.34)*(.80+.30*st+.25*wr); c=mix(c*vec3(.95,.80,.52),tc,.62*al+.0); c+=al*(.22*smoothstep(.62,.75,wr)+.16*pow(max(0.,1.-abs(q.y/W-.45)*3.),2.)); c*=1.-.20*al*smoothstep(-.014,0.,ex); }
      c=mix(c,c*.6+vec3(.85,.78,.62)*.4*(.4+sin(curl*3.1)),curl); } }
  gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
// 금 지도: R = 금, GB = 조각마다 다른 굴절 방향. 부딪힌 곳(ix, iy)에서 거미줄처럼 뻗음
function crackMap(ix, iy, rays, rings, step) {
  const s = Math.min(1, 1400 / Math.max(innerWidth, innerHeight) * Math.min(1.6, devicePixelRatio || 1)), c = document.createElement("canvas"); c.width = Math.round(innerWidth * s); c.height = Math.round(innerHeight * s);
  const g = c.getContext("2d"); g.scale(s, s); g.fillStyle = "#000"; g.fillRect(0, 0, innerWidth, innerHeight); g.lineJoin = "round";
  const as = Array.from({ length: rays }, (_, i) => (i + rand(-.33, .33)) / rays * Math.PI * 2), pts = as.map((a) => { let x = ix, y = iy, r = step, b = a; const o = [[x, y]]; for (let j = 0; j < rings; j++) { b = a + (b - a) * .55 + rand(-.17, .17); x += Math.cos(b) * r; y += Math.sin(b) * r; r *= 1.34; o.push([x, y]); } return o; });
  const cell = () => `rgb(0,${Math.round(rand(10, 245))},${Math.round(rand(10, 245))})`, poly = (ps) => { g.fillStyle = cell(); g.beginPath(); ps.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
  const lines = [];
  for (let i = 0; i < rays; i++) { const A = pts[i], B = pts[(i + 1) % rays]; for (let j = 0; j < rings; j++) {
    poly(j ? [A[j], A[j + 1], B[j + 1], B[j]] : [A[0], A[1], B[1]]); if (j > 1 && Math.random() < .55) { poly([A[j], A[j + 1], B[j + 1]]); lines.push([A[j], B[j + 1], .6]); }
    lines.push([A[j], A[j + 1], Math.max(.7, 2.1 - j * .16)]); if (Math.random() < (j < 4 ? .9 : .55)) { const m = [(A[j + 1][0] + B[j + 1][0]) / 2, (A[j + 1][1] + B[j + 1][1]) / 2], f = rand(.03, .10); lines.push([A[j + 1], [m[0] + (ix - m[0]) * f, m[1] + (iy - m[1]) * f], .9], [[m[0] + (ix - m[0]) * f, m[1] + (iy - m[1]) * f], B[j + 1], .9]); } } }
  g.globalCompositeOperation = "lighter"; g.strokeStyle = "#f00"; g.lineCap = "round"; for (const [a, b, w] of lines) { g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  return c;
}
const GL = mgEngine("화면 깨짐", null, { glass: GL_FS });
const glassPrep = () => { GL.prep(); showSounds("my_boom_short", "my_glass_break"); };
function glassShow(k) {
  const P = shPlace(), W = innerWidth, H = innerHeight, p1 = [W * .5 + Math.min(W * .3, 210), H * .30], p2 = [W * .5 - Math.min(W * .22, 170), H * .56], u1 = mgUv(...p1), u2 = mgUv(...p2), HIT = 1.5, big = Math.hypot(P.hx, P.hy) * 2;
  const TP = [[u2[0] + .02, u2[1] + .02, .62, .62, 4.7], [u2[0] + .10, u2[1] - .04, -.70, .58, 5.05], [mgMix(u1[0], 0, .35), u1[1] - .10, -.18, .72, 5.4], [u1[0], u1[1], .5, .24, 5.85]];
  const SD = Array.from({ length: 6 }, (_, i) => ({ x: u2[0] + rand(-.35, .5), y: u2[1] + rand(-.1, .45), s: rand(.07, .15), vx: rand(-.35, .35), vy: rand(0, .7), w: rand(-5, 5), a: rand(0, 6), f: rand(4, 9) }));
  const ok = showGL(k, GL, () => { GL.texture("uPage", showPage()); GL.texture("uC1", crackMap(...p1, 9, 9, 9)); GL.texture("uC2", crackMap(...p2, 15, 13, 11)); }, (t) => {
    if (t > 8.05) return null;
    const a = t - .15, b = t - HIT, off = mgSm(7.0, 7.7, t);
    const g1 = a > 0 ? .16 * mgSm(0, .05, a) + .10 * mgSm(.45, .5, a) + .16 * mgSm(.85, .9, a) + (b > 0 ? .5 * mgSm(0, .2, b) : 0) : 0, g2 = b > 0 ? big * (.42 * mgSm(0, .07, b) + .58 * mgSm(.1, .5, b)) : 0;
    const sd = SD.flatMap((s) => { const q = b - .05; return q > 0 && q < 1.6 ? [s.x + s.vx * q, s.y + s.vy * q - 3.2 * q * q, s.s, s.a + s.w * q] : [0, 9, 0, 0]; });
    return [["glass", { ...P.U, uH1: [...u1, g1, 3], uH2: [...u2, g2, 8], uInk: b > 0 ? (.45 * mgSm(0, .25, b) + .55 * mgSm(.2, 3, b)) * (1 - off) : 0, uGl: b > 0 ? Math.exp(-b * 4) + .5 * shPeak(t, 2.15, .06) + .35 * shPeak(t, 3.4, .05) : 0, uLine: b > 0 ? mgSm(0, .1, b) * (1 - mgSm(7.0, 7.4, t)) : 0, uKeep: 1 - off,
      uTp: TP.flatMap((p) => [p[0], p[1], p[2], p[3]]), uTq: TP.flatMap((p, i) => [i === 3 ? .085 : .095, mgSm(p[4], p[4] + .10, t), mgSm(6.95 + i * .1, 7.45 + i * .15, t), i === 3 ? 1 : 0]), uSd: sd, uSe: SD.flatMap((s) => [Math.cos(s.f * b), 0]) }]];
  });
  const crack = (v) => { noise(.12, { vol: .5 * v, hp: 3200 }); tone(3100, .05, { type: "square", vol: .07 * v }); tone(1900, .06, { type: "square", vol: .05 * v, at: .03 }); };
  if (!ok) screenFilterFor("contrast(1.3) saturate(.7)", 800);
  k.at(150, () => { crack(.9); snd("knock", { vol: .8 }); buzz([30]); });
  k.at(600, () => crack(.45)); k.at(1000, () => { crack(.55); buzz([15]); });
  k.at(HIT * 1000, () => { noise(.7, { vol: .55, hp: 2300 }); crack(1.2); snd("thud", { vol: 1 }); k.snd("my_glass_break", { vol: .8 }); k.snd("my_boom_short", { vol: .6 }); shake(); buzz([140]); [.12, .2, .31, .45, .6, .8].forEach((at) => tone(rand(2800, 5200), .16, { type: "triangle", vol: .06, at })); revealNow(); });
  k.at(1700, () => { noiseF(.5, { type: "bandpass", freq: 120, vol: .25 }); tone(100, .9, { type: "sawtooth", vol: .05 }); });
  k.at(2600, () => {
    const q = popBox(`<h4>⚠ ${tr("액정 파손")}</h4><div>${tr("수리비 예상 <b>187,000원</b>")}</div><div class="t" style="font-size:12px;opacity:.6;margin-top:6px">${tr("데이터는 무사합니다(아마도)")}</div>`);
    k.on(q.close); k.at(1850, q.close); snd("beep", { vol: .5 });
  });
  TP.forEach((p, i) => k.at(p[4] * 1000 - 260, () => { if (i < 3) noiseF(.28, { type: "bandpass", freq: 1500, to: 3800, vol: .32 }); }));   // 테이프 뜯는 소리
  TP.forEach((p, i) => k.at(p[4] * 1000 + 90, () => { snd("knock", { vol: .9, rate: .8 + i * .1 }); noise(.06, { vol: .3, hp: 700 }); buzz([35]); }));
  k.at(6100, () => { shCap(k, "수리 완료", .84, 1000, 34); snd("glint", { vol: .7 }); });
  k.at(6950, () => noiseF(.85, { type: "bandpass", freq: 900, to: 4200, vol: .35 }));
  k.at(7750, () => snd("glint", { vol: .8, rate: 1.2 }));
  k.at(8080, () => { btnFace(k, "happy"); speak("…가짜야. 진정해", 1300); snd("babble", { vol: .5 }); });
  k.at(9400, k.end);
}

/* =========================================================
   ⚔️ 보스전: 버튼에 뿔이 나고 눈을 뜸. 6초 연타, 맞을수록 용암 금이 감, 40% 아래면 격노
   ========================================================= */
const BO_FS = SH_COMMON + "#define HORNS\n" + SH_BUTTON3 + `
uniform float uN,uRage,uA3;
void main(){ vec2 uv=screen(); vec3 raw=page(uv); float hy=uRes.y/min(uRes.x,uRes.y); 
  float hz=(uv.y+hy)/(2.*hy); vec2 sp=vec2(uv.x*1.6,uv.y*1.1-uT*.35); float sm=fbm(sp+fbm(sp*1.8+uT*.1)*1.2); vec3 col=vec3(.020,.008,.012)+vec3(.30,.05,.018)*sm*sm*(1.25-hz)*(1.+uRage*.9); 
  float fl=fbm(vec2(uv.x*3.2,uv.y*1.5-uT*1.5)+fbm(vec2(uv.x*5.,uv.y*2.-uT*2.1))*.7); float fh=(1.-hz)*(1.5+.7*uRage)-.55+.0; float f=clamp((fl-.40)*2.3+fh*.62,0.,1.); f*=f; col+=mix(vec3(.80,.07,.008),vec3(1.7,.66,.12),f*f)*f*(.50+.45*uRage)*(.35+.9*fl);
  float in1=pmask(uv); vec3 pg=page(uv); vec3 n=vec3(0.,0.,1.); vec3 lit=vec3(.10,.055,.06)+lamp(uv,n,vec3(uP3.xy,.45),vec3(1.,.26,.07)*(.62+.7*uRage+uHit*2.)*(.9+.1*sin(uT*13.)))+vec3(.50,.11,.025)*(1.-hz)*(.6+.5*uRage); vec3 w=pg*pg*lit*1.45+pg*lit*.22; col=mix(col,w,in1);
  // 불티
  for(int i=0;i<2;i++){ float s=i==0?7.:12.; vec2 g=vec2(uv.x+.12*sin(uv.y*3.+uT+float(i)),uv.y-uT*(.35+.22*float(i))*(1.+uRage*.7))*s,gi=floor(g),gf=fract(g)-.5-(vec2(h2(gi+1.),h2(gi+2.))-.5)*.7; col+=vec3(1.4,.55,.12)*step(.72,h2(gi+5.))*exp(-dot(gf,gf)*(i==0?230.:140.))*(.5+.5*sin(uT*9.+h2(gi)*30.))*(1.-hz*.55); }
  col+=vec3(1.,.30,.06)*exp(-length(uv-uP3.xy)/uP3.z*1.5)*(.10+.22*uRage+uHit*.5)+vec3(1.,.72,.35)*uDie*.10;
  vec4 b=btn3(uv,normalize(vec3(-.35,.75,.55)),vec3(1.15,.95,.85),vec3(.20,.10,.10)+vec3(.55,.14,.03)*max(0.,.3+uRage*.5)); vec3 bc=1.-exp(-b.rgb*1.5);
  vec2 q=(uv-uBt.xy)/uBt.z; float px=2./min(uRes.x,uRes.y); vec3 nb=texture2D(uFull,tx(uv)).rgb; float m=smoothstep(1.,1.-px*1.5/uBt.z,length(q)); col=1.-exp(-col*1.25);
  if(uDie>0.||uA3<1.) col=mix(col,mix(nb,nb*nb*.8,uN),m); col=mix(col,bc,b.a*uA3); col+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014; vec3 o=mix(raw,clamp(col,0.,1.),uN); o=mix(o,nb,m*(1.-uN)*(1.-uA3)); gl_FragColor=vec4(o,1.); }
`;
const BO = mgEngine("보스전", null, { boss: BO_FS });
const bossPrep = () => { BO.prep(); showSounds("my_sub_drop", "my_boom_short", "my_boom_wide"); };
function bossShow(k) {
  btn.classList.remove("glow");
  const P = shPlace(), HP = 100, FIGHT = 1.9, S = { t: 0, hit: -9, dx: 0, dy: 0, crit: 0, rage: -1, over: -1, win: false };
  let hp = HP, left = 6, over = false;
  const now = () => S.t;
  const ok = showGL(k, BO, () => { BO.texture("uFull", showPage()); BO.texture("uPage", showPage({ noBtn: true })); }, (t) => {
    S.t = t; const o = S.over < 0 ? -1 : t - S.over; if (o > 2.05) return null;
    const h = t - S.hit, hv = Math.exp(-h * 9), kick = Math.exp(-h * 11) * Math.cos(h * 38) * (1 + S.crit), rg = S.rage < 0 ? 0 : mgSm(0, .5, t - S.rage) * (o < 0 ? 1 : 1 - mgSm(0, .8, o)), wake = mgSm(.55, 1.35, t), lose = o >= 0 && !S.win, win = o >= 0 && S.win;
    const back = o >= 0 ? mgSm(1.3, 1.75, o) : 0, wk = wake * (1 - back), die = win ? mgSm(.45, 1.2, o) : 0, laugh = lose ? (1 - back) * Math.abs(Math.sin(o * 13)) : 0;
    const shk = (t > .35 && t < 1.3 ? .02 * Math.sin(t * 95) : 0) + rg * .010 * Math.sin(t * 90) + (win ? .03 * Math.sin(o * 110) * (1 - die) : 0), sc = P.br * (1 + .10 * wk + .025 * Math.sin(t * 3.2) * wk + .10 * rg - .13 * Math.max(0, kick) + (win ? .12 * mgSm(0, .5, o) : 0) + .06 * laugh);
    return [["boss", { ...P.U, uN: mgSm(0, .5, t) * (o >= 0 ? 1 - mgSm(1.55, 2, o) : 1), uRage: rg, uHit: Math.max(hv * (.45 + .55 * S.crit), win ? 1.2 * mgSm(0, .5, o) * (1 - die) : 0), uDmg: win ? 1.15 : (1 - hp / HP) * (1 - back), uWake: wk, uJaw: Math.max(.35 * wk + .15 * Math.sin(t * 2.3) * wk, rg * .75, laugh, hv * .8), uDie: die, uKO: win ? 1 : 0, uLk: [.10 * Math.sin(t * 1.4) + S.dx * hv, .04 * Math.sin(t * 2.1)],
      uA3: mgSm(.35, .55, t) * (win ? 1 - mgSm(1.2, 1.25, o) : 1 - mgSm(1.75, 2, Math.max(0, o))), uP3: [P.b[0] + shk + S.dx * kick * .05, P.b[1] + shk * .6 + laugh * .05, sc], uM: shRot(.13 * Math.sin(t * 1.7) * wk - S.dy * kick * .35, .20 * Math.sin(t * 1.15) * wk + S.dx * kick * .4, .05 * Math.sin(t * 2.2) * wk + (win ? .12 * Math.sin(o * 60) * (1 - die) : 0)), uBare: 0, uBite: 0 }]];
  });
  const vig = ok ? null : k.div("fx-vig"), pz = cv.style.zIndex; cv.style.zIndex = 53; k.on(() => { cv.style.zIndex = pz; });   // 파편이 연출 위에 보이게
  const warn = k.div("fx-warning", `<b>⚠ WARNING ⚠</b><small>${tr("보스가 나타났다")}</small>`), siren = cine.siren(); k.on(() => siren.stop());
  shake(); buzz([60, 40, 60]); k.snd("my_sub_drop", { vol: .7 }); cine.rumble(1.8, .6);
  const growl = (v, l = .8) => { tone(88, l, { type: "sawtooth", vol: .16 * v, slide: .6 }); tone(131, l, { type: "sawtooth", vol: .09 * v, slide: .55 }); noiseF(l, { type: "bandpass", freq: 700, to: 230, vol: .42 * v }); };
  k.at(700, () => { snd("creak", { vol: .7, rate: .7 }); }); k.at(1250, () => { growl(1); snd("appear", { vol: .6 }); buzz([200]); });
  k.at(FIGHT * 1000, () => {
    siren.stop(); warn.remove();
    const { box, close } = popBox(`<h4>👹 ${tr("보스: 진짜 버튼")} <small>Lv.99</small></h4><div class="hpbar big"><i></i></div><div class="t">${trf("버튼을 연타하라! 남은 시간 {n}초", { n: left })}</div>`, "top");
    k.on(close);
    const bar = box.querySelector("i"), info = box.querySelector(".t"); setHint("연타! 연타!");
    const finish = (win) => {
      if (over) return; over = true; S.over = now(); S.win = win; vig && vig.classList.remove("rage");
      info.textContent = tr(win ? "보스 처치! 🏆" : "보스가 도망갔다… 💨"); revealNow();
      if (win) {
        growl(.8, 1.1); noiseF(.6, { type: "bandpass", freq: 300, to: 3000, vol: .3 });
        k.at(520, () => { close(); const [x, y] = btnCenter(); stamp("K.O.!", "var(--unique)", true); snd("stamp"); k.snd("my_boom_wide", { vol: .8 }); cine.impact(.9); shake(); buzz([60, 40, 200]); burst(x, y, ["#ffd84a", "#ff7a1f", "#d8361b", "#ffffff"], 46, [4, 13], 5, [26, 52]); melody([[523, .12], [659, .12], [784, .12], [1047, .5]], { type: "square", vol: .08 }); });
        k.at(900, () => { fireworks(3, ["#e0661b", "#f6c22b", "#ffffff"]); snd("cheer", { vol: .7 }); });
        k.at(2100, () => { btnFace(k, "happy"); speak("…내가 왜 그랬지", 1200); });
      } else { snd("pfft"); [0, .24, .48, .72].forEach((at, i) => { tone(150 - i * 8, .18, { type: "sawtooth", vol: .13, slide: .7, at }); noiseF(.16, { type: "bandpass", freq: 600, vol: .2, at }); }); const [x, y] = btnCenter(); fxFloat(k, "ㅋㅋㅋ 약해~", x, y - 90, { size: 28, color: "#ffd84a", ms: 1500 }); k.at(1500, close); }
      k.at(win ? 3400 : 2300, k.end);
    };
    const hit = (e) => {
      if (over) return;
      const crit = Math.random() < .12, dmg = Math.round(crit ? rand(9, 14) : rand(2.5, 5)), [x, y] = btnCenter(), r = P.br * mgHalf();
      hp = Math.max(0, hp - dmg); bar.style.width = hp + "%";
      S.hit = now(); S.crit = crit ? 1 : 0; S.dx = e && e.clientX ? mgCl((e.clientX - x) / r / 2 + .5) * 2 - 1 : rand(-.8, .8); S.dy = e && e.clientY ? mgCl((y - e.clientY) / r / 2 + .5) * 2 - 1 : rand(-.8, .8);
      sfx.press(); if (crit) { snd("thud", { vol: .5 }); shake(); }
      fxFloat(k, crit ? "CRITICAL! -" + dmg : "-" + dmg, x + rand(-70, 70), y + rand(-80, -20), { color: crit ? "#ffd84a" : "#fff", size: crit ? 30 : 22, rise: 70 });
      burst(x + S.dx * r * .6, y - S.dy * r * .6, crit ? ["#ffd84a", "#ffffff", "#ff7a1f"] : ["#ffb04a", "#ff6a1f"], crit ? 16 : 7, [2, 7], 3, [14, 26]);
      if (hp <= 40 && S.rage < 0) { S.rage = now(); vig && vig.classList.add("rage"); growl(1.2, 1); snd("quake", { vol: .7 }); shake(); cine.impact(.6); fxFloat(k, "격노!", x, y - 110, { size: 40, color: "#ff5a3a", ms: 1200 }); setHint("보스가 격노했다!"); }
      if (hp <= 0) finish(true);
    };
    btn.addEventListener("click", hit); k.on(() => btn.removeEventListener("click", hit));
    k.every(1000, () => { if (over) return; left--; info.textContent = trf("버튼을 연타하라! 남은 시간 {n}초", { n: left }); if (left <= 0) finish(false); });
  });
}
