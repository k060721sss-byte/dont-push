// 고급 이벤트 18종 연출. 규모: 버튼(과 패널)이 진짜 물건처럼 변함, 2~3초, 누르기를 막지 않음
// 필요: low-kit.js  ·  부르는 곳: events/uncommon.js

/* =========================================================
   WebGL로 그리는 것: 염색, 투명, 녹음, 8비트, 스포트라이트, 거울, 메아리, 비눗방울
   ========================================================= */
// 끈적한 액체 표면: 두께(field)에서 기울기를 구해 반질반질하게 칠함. field(q) < 0 이 안쪽
const LO_GOO = `
vec3 goo(vec2 q,float d,vec2 dd,vec3 col,float dep){   // d = field(q), dd = 옆·위 칸의 field
  vec3 k=clamp(-vec3(d,dd)/dep,0.,1.); vec3 h=sqrt(k*(2.-k))*dep; vec3 n=normalize(vec3(-(h.yz-h.x)/.02+q*.30*step(length(q),1.),1.05));
  vec3 L=normalize(vec3(-.45,.75,.62)); float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),90.);
  vec3 r=reflect(vec3(0.,0.,-1.),n); float win=smoothstep(.05,.0,abs(r.x+.42)-.17)*smoothstep(.05,.0,abs(r.y-.55)-.13)*(1.-.5*smoothstep(.02,.0,abs(r.x+.42)-.012));
  float rim=pow(1.-max(n.z,0.),2.5); return col*(.42+.72*df)+col*col*rim*.5+vec3(1.)*(sp*.8+win*.55)+rim*.10; }
`;
LOW.scenes.paint = LO_OVER + LO_GOO + `
uniform float uP,uE,uSeed; uniform vec3 uCol;
float field(vec2 q){ float y0=mix(1.4,-1.3,uP),g=smoothstep(.08,.9,uP),a=(n2(vec2(q.x*1.9+uSeed,3.))-.5)*.55*g;
  float d=-smin(q.y-y0-a,1.-length(q),.06);
  for(int i=0;i<8;i++){ float f=float(i),r=h1(f*3.1+uSeed); float x=-.84+.24*f+(h1(f+uSeed)-.5)*.13; float top=max(y0+(n2(vec2(x*1.9+uSeed,3.))-.5)*.55*g,-sqrt(max(0.,1.-x*x))+.06);
    if(top>.97) continue; float L=(.10+.52*r)*g; vec2 b=vec2(x,max(top-L,-1.62)); d=smin(d,min(seg(q,vec2(x,top+.05),b)-.040-.02*r,length(q-b)-.058-.026*r),.09); }
  float ty=mix(1.6,-2.9,uE)+(n2(vec2(q.x*2.3+uSeed,9.))-.5)*.5; return -smin(-d,ty-q.y,.10); }
void main(){ vec2 q=(screen()-uB.xy)/uB.z; if(abs(q.x)>1.35||abs(q.y)>1.9){ gl_FragColor=vec4(0.); return; } float px=2./min(uRes.x,uRes.y)/uB.z;
  float d=field(q); float sh=.34*smoothstep(.05,-.05,field(q+vec2(-.035,.055))); vec4 o=vec4(0.,0.,0.,sh);
  if(d<px){ vec2 dd=vec2(field(q+vec2(.02,0.)),field(q+vec2(0.,.02))); float em=.030; float t=ink(q),tx=ink(q+vec2(.02,0.)),ty=ink(q+vec2(0.,.02)); 
    dd+=-(vec2(tx,ty)-t)*em*.5; vec3 c=goo(q,d,dd,uCol*(.94+.12*fbm(vec2(q.x*7.,q.y*1.3+uP*2.))),.15); c*=.45+.55*smoothstep(0.,.035,-d); float a=smoothstep(px,-px,d); o=over(vec4(sqrt(clamp(c,0.,1.))*a,a),o); }
  gl_FragColor=o; }
`;
LOW.scenes.melt = LO_OVER + LO_GOO + `
uniform float uM,uD,uPd,uIce,uSeed;
float field(vec2 q){ vec2 c=vec2(0.,-.42*uM); float rx=.985+.12*uM,ry=.985*(1.-.52*uM); float d=(length((q-c)/vec2(rx,ry))-1.)*min(rx,ry);
  if(uD>.001) for(int i=0;i<7;i++){ float f=float(i),r=h1(f*5.3+uSeed); float x=-.80+.265*f+(h1(f+uSeed)-.5)*.14; float top=c.y-ry*sqrt(max(0.,1.-x*x/rx/rx))+.12; float L=uD*(.35+1.25*r); float w=(.055+.040*r)*smoothstep(0.,.2,uD);
    vec2 b=vec2(x,max(top-L,-1.60)); d=smin(d,min(seg(q,vec2(x,top),b)-w*.72,length(q-b)-w*1.15),.13); }
  if(uPd>.001){ vec2 e=vec2(.10+.90*uPd,.03+.085*uPd),p=q-vec2(.04,-1.64); p.x+=.10*(n2(vec2(q.x*3.,uSeed))-.5); d=smin(d,(length(p/e)-1.)*e.y,.10); } return d; }
void main(){ vec2 q=(screen()-uB.xy)/uB.z; if(abs(q.x)>1.5||abs(q.y)>1.95){ gl_FragColor=vec4(0.); return; } float px=2./min(uRes.x,uRes.y)/uB.z;
  if(abs(uM)+uD<.002&&uIce<.01){ gl_FragColor=btx(q); return; }
  float d=field(q),w=smoothstep(0.,.18,abs(uM)); vec4 o=vec4(0.,0.,0.,.38*smoothstep(.06,-.06,field(q+vec2(-.03,.07))));
  if(d<px){ vec2 t=(q-vec2(0.,-.42*uM))/vec2(1.+.12*uM,1.-.52*uM); vec2 tq=t; tq.y+=uD*(.10+.42*n2(vec2(t.x*5.+uSeed,1.)))*smoothstep(-.9,.6,t.y); tq.x+=.06*uM*sin(t.y*9.+uSeed); vec4 b=btx(tq); vec3 flat3=mix(vec3(.88,.227,.118),b.rgb,b.a); flat3=mix(flat3,mix(flat3,vec3(.88,.227,.118),step(1.,length(tq))),w);
    float tm=ink(tq)*(1.-.75*uD); vec3 g=goo(q,d,vec2(field(q+vec2(.02,0.)),field(q+vec2(0.,.02))),mix(vec3(.80,.036,.010),vec3(.95),tm),.24); g*=.5+.5*smoothstep(0.,.03,-d); g=sqrt(clamp(g,0.,1.));
    if(uIce>.001){ float r1=abs(n2(q*5.+uSeed)-.5),r2=abs(n2(q*11.+7.)-.5); float cr=smoothstep(.035,.0,r1)+.6*smoothstep(.03,.0,r2); float fr=fbm(q*9.); g=mix(g,mix(vec3(.45,.78,.98),vec3(.90,.98,1.),fr)*(.62+.75*dot(g,vec3(.33)))+cr*.30,uIce*.95); }
    vec3 c=mix(flat3,g,max(w,uIce)); float a=smoothstep(px,-px,d); o=over(vec4(c*a,a),o); }
  gl_FragColor=o; }
`;
LOW.scenes.glass = LO_OVER + `
uniform sampler2D uNote; uniform float uS,uF,uJ;
vec3 cyl(vec3 c,float v){ float z=sqrt(max(0.,1.-v*v)); return c*(.25+.85*z)+pow(max(0.,z*.8-v*.6),18.)*.7; }
vec3 inside(vec2 q){ float r=length(q),a=atan(q.y,q.x); vec3 c=vec3(.13,.135,.15)*(1.35-.95*r)+.018*sin(r*110.); c*=.75+.25*n2(vec2(a*20.,r*4.)); 
  for(int i=0;i<4;i++){ float f=float(i),t=.6+f*1.65,cs=cos(t),sn=sin(t); vec2 p=vec2(q.x*cs+q.y*sn,-q.x*sn+q.y*cs); float v=(p.y-.10*sin(p.x*6.+f*2.))/.050; float in1=step(.2,p.x);
    c*=1.-.5*in1*smoothstep(2.2,.6,abs(v+.9)); if(abs(v)<1.&&p.x>.2) c=cyl(i==0?vec3(.95,.62,.05):i==1?vec3(.10,.42,.95):i==2?vec3(.12,.70,.30):vec3(.85,.85,.85),v); }
  for(int i=0;i<4;i++){ float f=float(i),R=.40+.065*f+uJ*(.02*f),w=.036+.004*f; vec2 p=q-vec2(.02*sin(f*1.6+uJ*9.),.05-.045*f); float l=length(p),v=(l-R)/w; float an=atan(p.y,p.x);
    c*=1.-.55*smoothstep(2.6,.7,abs(v+.8*sin(an))); if(abs(v)<1.) c=cyl(vec3(.62,.66,.72)*(.55+.5*sin(an*2.+.8)),v); }
  vec2 p=mat2(.985,-.17,.17,.985)*(q-vec2(0.,-.02+uJ*.06)); vec2 h=vec2(.44,.25); vec2 s=abs(p-vec2(.02,-.03))-h; c*=1.-.5*smoothstep(.06,-.03,max(s.x,s.y)); s=abs(p)-h; if(max(s.x,s.y)<0.){ vec3 n=texture2D(uNote,vec2(p.x/h.x,-p.y/h.y)*.5+.5).rgb; c=n*n*(.80+.10*p.y); }
  return c; }
void main(){ vec2 q=(screen()-uB.xy)/uB.z; if(abs(q.x)>1.3||abs(q.y)>1.3){ gl_FragColor=vec4(0.); return; } float px=2./min(uRes.x,uRes.y)/uB.z,r=length(q);
  vec4 red=btx(q); float lv=q.y-uS-.05*sin(q.x*7.+uT*5.)*step(-1.2,uS)*step(uS,1.2),fl=uF+.045*sin(q.x*6.+uT*9.)-q.y; float gl=step(0.,lv)*step(fl,0.);
  vec4 o=red;
  if(gl>.5&&r<1.){ float z=sqrt(max(0.,1.-r*r)); vec2 u=q*(.86+.14*r*r-.30*pow(r,7.)); vec3 c; c.r=inside(u*1.012).r; c.gb=inside(u).gb; c*=1.-.45*smoothstep(.75,1.,r);
    vec3 n=vec3(q,z); float fr=pow(1.-z,2.2); c=c*mix(vec3(1.),vec3(.80,.95,.97),fr)+vec3(.55,.75,.85)*fr*.5; c+=vec3(1.,.45,.3)*.22*smoothstep(.62,.95,r)*smoothstep(.1,-.9,q.y);
    vec2 w=mat2(.86,.5,-.5,.86)*(q-vec2(-.46,.55)); w.y+=w.x*w.x*.5; vec2 b=abs(w)-vec2(.25,.105); float win=smoothstep(.03,0.,max(b.x,b.y))*smoothstep(.0,.014,abs(w.x)-.006); c+=win*.62;
    c+=.55*smoothstep(.03,0.,abs(r-.90))*smoothstep(-.2,.9,dot(normalize(q),normalize(vec2(.7,-.6)))); c+=.9*smoothstep(.02,0.,length(q-vec2(.42,-.46))-.035);
    c=sqrt(clamp(c,0.,1.)); c=mix(c,vec3(.102),smoothstep(.965,.975,r)); o=vec4(c,1.)*smoothstep(1.,1.-px*2.,r)+red*(1.-smoothstep(1.,1.-px*2.,r)); }
  float line=exp(-abs(lv)*26.)*step(r,1.02)*step(-1.15,uS)*step(uS,1.15); o.rgb+=vec3(.75,.95,1.)*line; o.rgb+=vec3(1.,.6,.5)*exp(-abs(fl)*40.)*step(r,.97)*step(-1.1,uF)*step(uF,1.1)*.7;
  gl_FragColor=vec4(min(o.rgb,vec3(1.)),max(o.a,min(1.,line))); }
`;
LOW.scenes.chip = SH_COMMON + `
uniform float uPx,uPal,uCy,uCs,uCa; uniform vec3 uTn;
vec3 pal(vec3 c,float b){ vec3 bc=c; float bd=9.; c+=(b-.5)*.10;
  for(int i=0;i<10;i++){ vec3 p= i==0?vec3(.09,.09,.15): i==1?vec3(.98,.94,.80): i==2?vec3(.90,.24,.16): i==3?vec3(.52,.08,.06): i==4?vec3(.98,.76,.16): i==5?vec3(.74,.72,.66): i==6?vec3(.42,.42,.46): i==7?vec3(1.): i==8?vec3(.96,.55,.42):vec3(.22,.21,.26); vec3 e=c-p; float d=dot(e,e); if(d<bd){ bd=d; bc=p; } } return bc; }
void main(){ vec2 g=floor(gl_FragCoord.xy/uPx),c0=(g+.5)*uPx; vec2 uv=(2.*c0-uRes)/min(uRes.x,uRes.y); vec3 c=page(uv);
  if(uPal>.5){ vec2 m=mod(g,2.); float b=(m.x<.5?(m.y<.5?0.:.75):(m.y<.5?.5:.25))+.125; c=pal(c,b);
    // 버튼은 픽셀 그림답게: 밝은 쪽·어두운 쪽을 계단으로
    vec2 q=(uv-uBt.xy)/uBt.z; float r=length(q); if(r<.96&&c.r>.8&&c.g<.4){ float l=dot(q,normalize(vec2(-.5,.8)))+.10*(b-.5); c= l>.62?vec3(1.,.55,.42): l<-.48?vec3(.66,.12,.09):c; }
    // 동전
    if(uCa>.5){ vec2 k=(uv-vec2(uBt.x,uBt.y+uCy))/(uBt.z*.30); k.x/=max(.12,abs(uCs)); float e=length(k); if(e<1.) c= e>.80?vec3(.52,.28,.02): (abs(k.x)<.16&&abs(k.y)<.5)?vec3(.80,.48,.05): (k.x-k.y<-.35?vec3(1.,.95,.62):vec3(.98,.76,.16)); }
    float ln=mod(gl_FragCoord.y,uPx)/uPx; c*=.90+.16*sin(ln*3.1416); vec2 v=uv/vec2(uRes.x,uRes.y)*min(uRes.x,uRes.y); c*=1.-.22*dot(v,v)*.6; }
  gl_FragColor=vec4(c,1.); }
`;
LOW.scenes.spot = MG_HEAD + `
uniform vec3 uB; uniform vec2 uSp,uSrc; uniform float uSr,uOn,uDk;
void main(){ vec2 uv=screen(); vec2 d=uv-uSp; vec2 ax=uSp-uSrc; float L=length(ax); ax/=L; vec2 p=uv-uSrc; float al=dot(p,ax),pe=abs(p.x*ax.y-p.y*ax.x);
  float el=length(vec2(dot(d,vec2(-ax.y,ax.x)),dot(d,ax)*.94))/uSr; float sp=smoothstep(1.06,.90,el); float hot=.86+.24*smoothstep(1.,.2,el);
  float w=mix(.035,uSr,clamp(al/L,0.,1.)); float cone=step(0.,al)*smoothstep(w,w*.45,pe)*smoothstep(L*1.0,L*.55,al)*(.55+.45*exp(-al*.9)); cone*=.62+.6*fbm(uv*2.2+vec2(uT*.13,-uT*.08));
  float du=0.; for(int i=0;i<2;i++){ vec2 g=uv*(i==0?13.:24.)+vec2(uT*.35,sin(uT*.6)*.5+uT*.16*float(i)),gi=floor(g),gf=fract(g)-.5-(vec2(h2(gi+1.),h2(gi+2.))-.5)*.7; du+=step(.66,h2(gi+4.))*exp(-dot(gf,gf)*(i==0?150.:110.))*(.4+.6*sin(uT*2.+h2(gi)*30.)); }
  float in1=max(cone*1.6,sp*.7); vec3 warm=vec3(1.,.90,.66); vec3 add=warm*(cone*.30+du*in1*.75+exp(-dot(p,p)*90.)*1.1)*uOn; float ring=smoothstep(.10,.0,abs(el-.985))*.10*uOn; add+=warm*ring;
  float dark=uDk*(1.-sp*uOn)*(1.-.0*hot); add+=warm*sp*uOn*(hot-.86)*.55; add+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012*uDk; gl_FragColor=vec4(clamp(add,0.,1.)*(1.-0.*dark),clamp(dark,0.,1.)); }
`;
LOW.scenes.mirror = SH_COMMON + `
uniform float uX,uA,uW2; 
vec3 other(vec2 p){ p.x=2.*uBt.x-p.x; vec3 c=page(p); vec2 q=(p-uBt.xy)/uBt.z; if(length(q)<1.) c=mix(c,vec3(c.b*.75+.05,c.g*.9+c.r*.20,c.r),smoothstep(.1,.4,c.r-c.g)); float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*vec3(.93,1.0,1.08),.38); return c; }   // 거울 속 버튼은 파란색
void main(){ vec2 uv=screen(); float px=2./min(uRes.x,uRes.y); float sl=uv.y*.10,x=uv.x-uX-sl; float w=.045; vec3 c=page(uv);
  c*=1.-.30*smoothstep(.16,0.,x)*step(0.,x)*uA;                                                  // 거울 두께의 그림자
  if(x<0.){ vec2 m=uv; float e=clamp(1.+x/w,0.,1.); m.x+=e*e*.09; c=other(m); float hy=uv.y; 
    float st=smoothstep(.07,0.,abs(fract((uv.x*.8+uv.y*.55-uX*.7)*.62)-.5)-.12)*.10+smoothstep(.02,0.,abs(fract((uv.x*.8+uv.y*.55-uX*.7)*.62+.24)-.5)-.02)*.10; c+=st*vec3(.9,1.,1.08); 
    c=mix(c,c*vec3(.80,.93,1.)+.22*e,step(-w,x)); c+=smoothstep(px*2.5,0.,abs(x+w))*.35; }
  c+=smoothstep(px*3.,0.,abs(x))*vec3(.9,1.,1.)*.9*uA; c+=exp(-abs(x)*22.)*vec3(.6,.85,1.)*.16*uA; gl_FragColor=vec4(min(c,1.),1.); }
`;
LOW.scenes.echo = SH_COMMON + `
uniform vec4 uR[5];
void main(){ vec2 uv=screen(),q=uv-uBt.xy; float r=length(q); vec2 n=q/max(r,.001); vec2 of=vec2(0.); float li=0.,gh=0.; 
  for(int i=0;i<5;i++){ vec4 k=uR[i]; if(k.y<.001) continue; float x=(r-k.x)/k.z; float g=exp(-x*x); of-=n*g*sin(x*2.6)*.055*k.y; li+=g*cos(x*2.6+.7)*k.y*(.5+.5*dot(n,vec2(-.5,.8))); gh+=smoothstep(.012,.0,abs(r-k.x))*k.y; }
  vec3 c=page(uv+of); vec3 c2=page(uv+of*1.35); c=vec3(c2.r,c.g,mix(c.b,page(uv+of*.7).b,.8)); c+=li*vec3(.42,.42,.45); c=mix(c,c*.45,gh*.55); gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
LOW.scenes.soap = MG_HEAD + `
uniform vec4 uBu[14]; uniform float uPop[14];
vec3 film(float t){ return .5+.5*cos(6.2832*(t*vec3(1.,1.22,1.48)+vec3(.0,.33,.62))); }
void main(){ vec2 uv=screen(); vec4 o=vec4(0.); float px=2./min(uRes.x,uRes.y);
  for(int i=0;i<14;i++){ vec4 b=uBu[i]; if(b.z<.004) continue; float sd=b.w; vec2 q=(uv-b.xy)/b.z; float a=atan(q.y,q.x); float pp=uPop[i];
    if(pp>0.){ float r=length(q); float cell=floor(a*2.4+sd*3.),h=h1(cell+sd*17.); float ca=(cell+.5-sd*3.)/2.4; float rr=1.+pp*(.35+.7*h); vec2 c=rr*vec2(cos(ca+.1*h),sin(ca+.1*h))-vec2(0.,pp*pp*.7); float e=smoothstep(.075,.02,length(q-c)/(1.1-pp*.6))*(1.-pp); float ring=smoothstep(.05,.0,abs(r-1.-pp*.25))*(1.-smoothstep(0.,.35,pp))*.8; o.rgb+=(vec3(.75,.9,1.)*e+film(a*.3+sd)*ring)*.9; o.a=max(o.a,e*.5+ring*.4); continue; }
    float wb=1.+.035*sin(a*2.+uT*5.+sd*9.)+.02*sin(a*3.-uT*6.3+sd*5.); float r=length(q)/wb; if(r>1.04) continue; float z=sqrt(max(0.,1.-r*r)),fr=pow(1.-z,1.8); 
    float th=.55+.55*q.y+.45*fbm(q*1.6+vec2(uT*.35+sd*8.,uT*.22))+.35*r*r; vec3 f=film(th*1.25+sd); float m=smoothstep(1.,1.-px*2.5/b.z,r);
    float al=(.05+.62*fr)*m; vec3 c=f*(.10+.95*fr)+vec3(.9,.97,1.)*fr*.22; vec2 w=mat2(.8,.6,-.6,.8)*(q-vec2(-.42,.50)); w.y+=w.x*w.x*.7; vec2 e=abs(w)-vec2(.20,.10); float win=smoothstep(.05,0.,max(e.x,e.y))*smoothstep(0.,.03,abs(w.x)-.005); 
    float w2=smoothstep(.10,.0,abs(r-.86))*smoothstep(.55,1.,dot(normalize(q+.0001),normalize(vec2(.6,-.7)))); c+=win*.85+w2*.55; al=max(al,win*.6); vec4 s=vec4(c*m,al*.75); o=vec4(s.rgb+o.rgb*(1.-s.a),s.a+o.a*(1.-s.a)); }
  gl_FragColor=vec4(min(o.rgb,1.),min(o.a,1.)); }
`;
const LOW_UNCOMMON = ["paint", "melt", "glass", "chip", "spot", "mirror", "echo", "soap"];

const lowLin = (hex) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2));
const lowPagePlace = () => { const P = shPlace(), B = lowBtn(), c = mgUv(B.x, B.y); P.b = c; P.br = (B.r - .5) / mgHalf(); P.U.uBt = [...c, P.br]; return P; };   // 누르는 중이라도 제자리 값으로

// 🎨 버튼 염색 (2.7초): 위에서 페인트가 흘러내려 버튼을 통째로 덮음
function lowPaint(k) {
  const col = pick(["#1f8fff", "#16b364", "#ffb400", "#a04dff", "#ff5fa8"]), U = { ...lowOverU(), uCol: lowLin(col), uSeed: rand(1, 60) };
  const ok = lowGL(k, ["paint"], () => LOW.texture("uTx", lowBtnPic(lowLabel())), (t) => t > 2.65 ? null : [["paint", { ...U, uP: Math.pow(mgCl((t - .12) / 1.15), .85), uE: Math.pow(mgCl((t - 1.55) / 1.05), 1.35) }]], 20);
  if (!ok) { btn.style.filter = `hue-rotate(${rand(60, 300)}deg)`; k.on(() => { btn.style.filter = ""; }); }
  noiseF(1.1, { type: "lowpass", freq: 900, to: 260, vol: .28 });
  for (let i = 0; i < 9; i++) snd("bubble", { at: 120 + i * 115, vol: .32 - i * .02, rate: rand(.45, .75) });   // 꿀럭꿀럭
  k.at(1250, () => { snd("pfft", { vol: .3, rate: .7 }); buzz(20); });
  k.at(1500, () => { snd("glint", { vol: .45 }); speak(pick(["이 색 어때?", "퍼스널 컬러래", "염색 망했다"]), 1100); });
  k.at(2700, k.end);
}
// 🫠 녹아내림 (2.9초): 줄줄 흘러 웅덩이가 됨 → 쨍! 얼어붙으며 제자리로
function lowMelt(k) {
  const U = { ...lowOverU(), uSeed: rand(1, 60) }, sp = lowSpring(1, { k: 520, c: 17 }); let last = 0;
  const ok = lowGL(k, ["melt"], () => { LOW.texture("uTx", lowBtnPic(lowLabel())); }, (t) => {
    if (t < .34) return [["melt", { ...U, uM: 0, uD: 0, uPd: 0, uIce: 0, uB: [9, 9, .1] }]];
    const s = t - .34, dt = Math.min(.05, t - last); last = t; let m, d, p; const FZ = 1.85;
    if (t < FZ) { m = mgSm(0, 1.15, s); d = Math.pow(mgCl((s - .25) / 1.2), 1.3); p = mgSm(.95, 1.5, s); }
    else if (t < FZ + .14) { m = d = p = 1; } else { sp.to = 0; for (let i = 0; i < 3; i++) sp.step(dt / 3); m = sp.x; d = mgCl(sp.x); p = mgCl(sp.x); }
    return [["melt", { ...U, uM: m, uD: d, uPd: p, uIce: t < FZ ? 0 : mgSm(FZ, FZ + .06, t) * (1 - mgSm(FZ + .2, FZ + .6, t)) }]];
  }, 20);
  if (ok) k.at(340, () => lowHide(k));
  else btn.animate([{ scale: "1", translate: "0 -8px" }, { scale: "1.3 .45", translate: "0 50px", offset: .5 }, { scale: "1.3 .45", translate: "0 50px", offset: .7 }, { scale: "1", translate: "0 -8px" }], { duration: 1800, easing: "ease-in-out" });
  k.at(300, () => { snd("deflate", { rate: .55, vol: .7 }); noiseF(1.4, { type: "lowpass", freq: 500, to: 180, vol: .25 }); });
  for (let i = 0; i < 6; i++) k.at(850 + i * 140 + rand(0, 60), () => tone(rand(240, 420), .09, { type: "sine", vol: .12, slide: 1.9 }));  // 똑똑 떨어짐
  k.at(1200, () => setHint("앗 뜨거"));
  k.at(1850, () => { setHint(""); noise(.12, { vol: .3, hp: 5000 }); [2100, 2800, 3700].forEach((f, i) => tone(f, .35, { type: "sine", vol: .07, at: i * .03 })); buzz(30); });
  k.at(2010, () => { snd("popper", { vol: .4, rate: 1.4 }); tone(260, .2, { type: "sine", vol: .2, slide: 2.2 }); });
  k.at(2900, k.end);
}
// 🫥 투명 버튼 (2.9초): 유리가 되어 속(용수철·전선·쪽지)이 보임 → 빨간 물이 차오르며 원래대로
function lowGlass(k) {
  const U = lowOverU(), note = pick([["구경", "금지"], ["속은", "비어 있음"], ["뭘 봐"]]).map((s) => tr(s));
  const nt = document.createElement("canvas"); nt.width = 256; nt.height = 146; const g = nt.getContext("2d"); g.fillStyle = "#fff3b8"; g.fillRect(0, 0, 256, 146); g.fillStyle = "rgba(0,0,0,.07)"; for (let y = 28; y < 146; y += 26) g.fillRect(0, y, 256, 2);
  lowText(g, note, 128, 76, note.length > 1 ? 52 : 62, "#1a1a1a", 1.1);
  const ok = lowGL(k, ["glass"], () => { LOW.texture("uTx", lowBtnPic(lowLabel())); LOW.texture("uNote", nt); }, (t) => t > 2.85 ? null : [["glass", { ...U, uB: t < .34 ? [9, 9, .1] : U.uB, uS: mgMix(1.25, -1.25, mgSm(.34, .95, t)), uF: t < 2.2 ? -1.4 : mgMix(-1.25, 1.25, mgSm(2.2, 2.75, t)), uJ: Math.exp(-Math.max(0, t - .95) * 3) * Math.sin(t * 26) * mgSm(.6, .95, t) }]], 20);
  if (!ok) btnStyleFor({ opacity: ".12", transition: "opacity .4s" }, 2200);
  k.at(340, () => { if (ok) lowHide(k); snd("glint", { vol: .6, rate: 1.1 }); noiseF(.6, { type: "highpass", freq: 3000, to: 8000, vol: .07 }); [1300, 1950, 2600].forEach((f, i) => tone(f, .5, { type: "sine", vol: .045, at: .12 + i * .12 })); });
  k.at(950, () => { snd("squeak", { vol: .25, rate: 2 }); setHint("속이 다 보인다"); });
  k.at(2200, () => { setHint(""); for (let i = 0; i < 5; i++) snd("bubble", { at: i * 90, vol: .4, rate: .7 + i * .14 }); });
  k.at(2870, k.end);
}
// 👾 8비트 모드 (2.9초): 화면 전체가 게임기 화면이 되고, 버튼에서 동전이 튀어나옴
function lowChip(k) {
  k.at(330, () => {
    const P = lowPagePlace(), dpr = () => LOW.canvas.width / innerWidth, big = innerWidth < 600 ? 5 : 6;
    const ok = lowGL(k, ["chip"], () => LOW.texture("uPage", showPage()), (t) => {
      if (t > 2.45) return null;
      const st = t < .08 ? 2 : t < .16 ? 4 : t > 2.37 ? 2 : t > 2.29 ? 4 : big, c = t - .62;
      return [["chip", { ...P.U, uPx: Math.max(1, Math.round(st * dpr())), uPal: st >= 4 ? 1 : 0, uCa: c > 0 && c < .8 ? 1 : 0, uCy: P.br * (.8 + 5.2 * c - 6.6 * c * c), uCs: Math.cos(Math.floor(c * 24) / 24 * 19) }]];
    });
    if (!ok) relabel("PRESS<br>START", 1800);
    melody([[523, .07], [659, .07], [784, .07], [1047, .13], [0, .04], [988, .06], [1319, .34]], { vol: .06 });
    if (!ok) return;
    k.at(620, () => { tone(988, .07, { vol: .07 }); tone(1319, .4, { vol: .07, at: .07 }); buzz(20); });
    k.at(850, () => { const e = k.div("low-press", tr("PRESS START")); e.style.top = Math.min(innerHeight - 60, lowRect().bottom - 74) + "px"; k.at(1420, () => e.remove()); });
    [900, 1130, 1360, 1590, 1820].forEach((ms, i) => k.at(ms, () => tone([262, 330, 392, 330, 523][i], .09, { vol: .05 })));
  });
  k.at(2850, k.end);
}
// 🔦 스포트라이트 (3초): 두리번거리던 조명이 버튼을 찾아냄
function lowSpot(k) {
  const U = lowOverU(), [bx, by, br] = U.uB, hx = innerWidth / 2 / mgHalf(), hy = innerHeight / 2 / mgHalf(), src = [hx * .55, hy + .25];
  const P = [[.15, hx * .7, hy * .1], [.6, -hx * .62, hy * .45], [1.0, hx * .30, -hy * .55], [1.35, bx, by]];
  const ok = lowGL(k, ["spot"], () => true, (t) => {
    if (t > 2.95) return null;
    let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], e = mgSm(a[0], b[0], t), lock = Math.exp(-Math.max(0, t - 1.35) * 7) * Math.sin((t - 1.35) * 34) * (t > 1.35 ? .05 : 0);
    return [["spot", { ...U, uSp: [mgMix(a[1], b[1], e) + lock, mgMix(a[2], b[2], e)], uSrc: src, uSr: br * mgMix(1.05, 1.42, mgSm(1.3, 1.5, t)), uOn: t < .15 ? 0 : 1 - mgSm(2.72, 2.8, t), uDk: .84 * mgSm(0, .12, t) * (1 - mgSm(2.74, 2.94, t)) }]];
  });
  if (!ok) veil("radial-gradient(circle at 50% 52%, transparent 0 130px, rgba(0,0,0,.85) 190px)", 2400);
  snd("switch"); k.at(150, () => { snd("switch", { rate: 1.2, vol: .7 }); noiseF(1.1, { type: "bandpass", freq: 500, to: 900, vol: .05 }); });
  k.at(1350, () => { snd("thud", { vol: .5, rate: 1.4 }); snd("glint", { at: 80, vol: .6 }); btnFace(k, "happy"); });
  k.at(1650, () => { snd("clap", { vol: .4 }); k.anim(btn, [{ rotate: "0deg", scale: "1" }, { rotate: "0deg", scale: "1.08 .84", offset: .3 }, { scale: ".97 1.05", offset: .7 }, { scale: "1" }], { duration: 650, easing: "ease-in-out" }); lowSay(k, "감사합니다", lowBtn().y - lowBtn().r * 1.55 - 30, 950); });   // 꾸벅
  k.at(2720, () => snd("switch", { rate: .9 }));
  k.at(2960, k.end);
}
// 🪞 거울 나라 (3초): 거울이 화면을 밀고 지나가면 좌우가 바뀐 세계 (거기선 버튼이 파란색)
function lowMirror(k) {
  k.at(330, () => {
    const P = lowPagePlace(), X = P.hx + .35;
    const ok = lowGL(k, ["mirror"], () => LOW.texture("uPage", showPage()), (t) => t > 2.6 ? null : [["mirror", { ...P.U, uX: t < 1.4 ? mgMix(-X, X, mgSm(0, .7, t)) : mgMix(X, -X, mgSm(1.85, 2.55, t)), uA: 1 }]]);
    if (!ok) panel.animate([{ scale: "1 1" }, { scale: "-1 1", offset: .15 }, { scale: "-1 1", offset: .85 }, { scale: "1 1" }], { duration: 2500 });
    const slide = () => { noiseF(.7, { type: "bandpass", freq: 1800, to: 5200, vol: .13 }); snd("glint", { at: 120, vol: .5, rate: 1.2 }); tone(1600, .7, { type: "sine", vol: .035, slide: 1.5 }); };
    slide(); k.at(1850, slide);
    k.at(850, () => { tone(880, .5, { type: "sine", vol: .06 }); tone(1320, .7, { type: "sine", vol: .05, at: .1 }); const B = lowBtn(); lowSay(k, "여기선 파란색", B.y - B.r * 1.55 - 26, 950).style.transform = "scaleX(-1)"; });
  });
  k.at(2960, k.end);
}
// 📢 메아리 (3.1초): 소리가 물결처럼 화면을 밀고 지나가고, 말이 점점 멀어짐
function lowEcho(k) {
  k.at(330, () => {
    const P = lowPagePlace(), T = [0, .55, 1.05, 1.5], A = [1, .62, .36, .18];
    const ok = lowGL(k, ["echo"], () => LOW.texture("uPage", showPage()), (t) => t > 2.7 ? null : [["echo", { ...P.U, uR: [0, 1, 2, 3, 4].flatMap((i) => { const s = t - T[i]; return i < 4 && s > 0 ? [P.br * .9 + s * 2.1, A[i] * Math.exp(-s * 1.5) * mgSm(0, .08, s), .11 + s * .05, 0] : [0, 0, 1, 0]; }) }]], 20);
    const B = lowBtn(), say = LANG === "en" ? ["DO NOT PUSH!", "NOT PUSH…", "PUSH…", "USH…"] : ["누르지 마시오!", "마시오…", "시오…", "오…"], pos = [[0, -1.5], [1.3, -2.05], [-1.35, -2.4], [.6, -2.75]];
    T.forEach((s, i) => k.at(s * 1000, () => {
      const e = k.div("low-echo", tr(say[i]), { left: mgCl(B.x + pos[i][0] * B.r, 80, innerWidth - 80) + "px", top: Math.max(70, B.y + pos[i][1] * B.r) + "px", fontSize: [46, 36, 27, 19][i] + "px" });
      k.anim(e, [{ scale: ".6", opacity: 0, filter: "blur(0px)" }, { scale: "1", opacity: 1, offset: .16 }, { scale: 1.08 + "", opacity: 1 - i * .15, filter: "blur(0px)", offset: .6 }, { scale: 1.25 + i * .1 + "", opacity: 0, filter: "blur(5px)", translate: "-50% -90%" }], { duration: 1150, easing: "ease-out", fill: "forwards" });
      const v = A[i]; [330, 440].forEach((f, j) => tone(f * (i ? 1 : 1), .32, { type: "sawtooth", vol: .055 * v, slide: .8, at: j * .12 })); snd("babble", { vol: .7 * v, rate: .7 }); noiseF(.5, { type: "bandpass", freq: 700, to: 300, vol: .16 * v }); if (i < 2) buzz(25);
      btn.animate([{ scale: "1" }, { scale: `${1 + .12 * v} ${1 - .1 * v}`, offset: .3 }, { scale: "1" }], { duration: 260 });
    }));
    if (!ok) shake();
  });
  k.at(3050, k.end);
}
// 🫧 비눗방울 (3.1초): 버튼에서 큰 방울이 부풀어 떨어져 나오고, 작은 방울들이 무지갯빛으로 떠오름
function lowSoap(k) {
  const [bx, by, br] = lowOverU().uB, hx = innerWidth / 2 / mgHalf(), hy = innerHeight / 2 / mgHalf();
  const list = Array.from({ length: 14 }, (_, i) => i === 0 ? { t: .12, x: bx, y: by, r: br * 1.22, vx: .04, vy: .42, s: .3, pop: 2.45, blow: .75 }
    : { t: .55 + i * .11, x: bx + rand(-1, 1) * br, y: by + rand(-.5, .7) * br, r: rand(.05, .15), vx: rand(-.45, .45) * Math.max(.6, hx * .7), vy: rand(.35, .75), s: Math.random(), pop: rand(1.7, 2.75), blow: .3 });
  const ok = lowGL(k, ["soap"], () => true, (t) => {
    if (t > 3) return null; const b = [], p = [];
    for (const o of list) { const s = t - o.t; if (s < 0 || t > o.pop + .4) { b.push(0, 0, 0, 0); p.push(0); continue; } const g = lowBack(s / o.blow, 1.2), f = Math.max(0, Math.min(t, o.pop) - o.t - o.blow), e = f + .25 * f * f;
      b.push(o.x + o.vx * f + .05 * Math.sin(s * 3 + o.s * 9) * mgCl(f), o.y + o.vy * e, o.r * Math.max(.05, g), o.s); p.push(Math.max(0, (t - o.pop) / .4)); }
    return [["soap", { uBu: b, uPop: p }]];
  }, 40);
  if (!ok) popUp("🫧", 10, 2200);
  noiseF(.7, { type: "bandpass", freq: 900, to: 1700, vol: .10 }); for (let i = 0; i < 9; i++) snd("bubble", { at: 500 + i * 120, vol: .35, rate: rand(1, 1.7) });
  if (ok) list.forEach((o, i) => k.at(o.pop * 1000, () => { tone(i ? rand(1400, 2200) : 900, .07, { type: "sine", vol: i ? .05 : .16, slide: 1.6 }); if (!i) { noise(.06, { vol: .2, hp: 3500 }); buzz(15); setHint("뽁"); } }));
  k.at(3050, k.end);
}

/* =========================================================
   직접 그린 소품으로 만드는 것 (SVG · 2D 그림판)
   ========================================================= */
// 🏷️ 이름표 바뀜 (2.9초): 라벨기가 한 글자씩 찍어 낸 테이프가 버튼에 철썩 붙음
function lowLabelTape(k) {
  const text = tr(pick(["제발 누르세요", "그만 좀", "아야", "한 번만 더?", "PUSH ME", "누르지 맛이오", "느르지 마시오", "비매품"])), B = lowBtn(), n = [...text].length;
  const fs = Math.min(B.r * .40, innerWidth * .86 / (n * .98 + 1)), el = k.div("low-dymo", [...text].map((c) => `<b>${c === " " ? "&nbsp;" : c}</b>`).join(""), { left: B.x + "px", top: B.y + "px", fontSize: fs + "px" });
  el.style.setProperty("--tc", pick(["#15161a", "#0b3f9e", "#0a6b3c"]));
  const cs = [...el.children], a = rand(5, 9) * pick([-1, 1]); let i = 0;
  cs.forEach((c) => { c.style.display = "none"; });
  k.anim(el, [{ translate: "-50% -118%", rotate: "0deg", scale: "1.16" }, { translate: "-50% -118%", rotate: "0deg", scale: "1.16" }], { duration: 10, fill: "forwards" });
  const step = Math.min(110, 800 / n);
  k.at(150, function next() { if (i >= n) return; const c = cs[i++]; c.style.display = ""; noise(.035, { vol: .22, hp: 2400 }); tone(150, .04, { vol: .08 }); k.at(step, next); });
  const HIT = 150 + n * step + 260;
  k.at(HIT - 130, () => k.anim(el, [{ translate: "-50% -118%", rotate: "0deg", scale: "1.16" }, { translate: "-50% -135%", rotate: a * .4 + "deg", scale: "1.24", offset: .5 }, { translate: "-50% -50%", rotate: a + "deg", scale: "1" }], { duration: 130, easing: "ease-in", fill: "forwards" }));
  k.at(HIT, () => { el.classList.add("on"); snd("stamp", { vol: .7, rate: 1.2 }); noise(.05, { vol: .3, hp: 1500 }); buzz(25); btn.animate([{ scale: "1" }, { scale: "1.1 .88", offset: .25 }, { scale: ".97 1.03", offset: .6 }, { scale: "1" }], { duration: 300 }); });
  k.at(2350, () => { noiseF(.35, { type: "bandpass", freq: 1500, to: 4200, vol: .2 }); el.classList.remove("on"); el.style.transformOrigin = "0% 50%";      // 찌익 떨어짐
    k.anim(el, [{ translate: "-50% -50%", rotate: a + "deg" }, { translate: "-50% -50%", rotate: a + 26 + "deg", offset: .35 }, { translate: "-46% 60vh", rotate: a + 80 + "deg" }], { duration: 620, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }); });
  k.at(2980, k.end);
}
// 📐 삐딱해짐 (2.7초): 나사 하나가 빠져서 패널이 매달려 흔들리다가, 나사가 돌아와 제자리로
function lowTilt(k) {
  const s2 = panel.querySelector(".s2"), r = s2.getBoundingClientRect(), x0 = r.left + 6, y0 = r.top + 6, H = innerHeight;
  const sc = lowSvg(k, 26, 26, "-13 -13 26 26", `<circle r="11" fill="#1a1a1a"/><circle r="8" fill="#c9c3b5"/><path d="M-7-3a8 8 0 0 1 11-3" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><path d="M-6 0H6" stroke="#1a1a1a" stroke-width="3" transform="rotate(35)"/>`, x0, y0, 44);
  s2.style.opacity = 0; panel.style.transition = "none"; panel.style.transformOrigin = "16px 40px";
  k.on(() => { s2.style.opacity = ""; panel.style.transform = panel.style.transformOrigin = ""; panel.style.transition = ""; });
  const flip = 1, th = lowSpring(0, { k: 46, c: 2.6 }), S = { x: 0, y: 0, vx: 210, vy: -620, r: 0 }; let back = null, landed = 0;
  const eq = innerWidth < 600 ? 11 : 17;
  k.loop((t, dt) => {
    if (t < .30) { S.r += dt * 1500; sc.style.transform = `translate(${rand(-1, 1)}px,${-t * 12}px) scale(${1 + t * .8}) rotate(${S.r}deg)`; return; }
    if (t < 1.95) {
      th.to = eq; for (let i = 0; i < 3; i++) th.step(dt / 3);
      S.vy += 2300 * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.r += S.vx * 3 * dt;
      if (S.y > H - y0 - 16 && S.vy > 0) { S.y = H - y0 - 16; S.vy *= -.45; S.vx *= .7; if (landed++ < 3) { tone(2300 + landed * 300, .22, { type: "triangle", vol: .12 / landed }); tone(3700, .12, { type: "sine", vol: .06 / landed }); } }
      if (x0 + S.x > innerWidth - 16) { S.x = innerWidth - 16 - x0; S.vx *= -.6; }
    } else {
      if (!back) back = { x: S.x, y: S.y }; const p = mgCl((t - 1.95) / .36), e = p * p * (3 - 2 * p); S.x = back.x * (1 - e); S.y = back.y * (1 - e) - Math.sin(p * 3.1416) * 90; S.r += dt * 1700;
      th.to = 0; th.k = 1; if (p > .25) { const q = lowBack((t - 2.05) / .32, 2.4); th.x = eq * (1 - q); th.v = 0; }
    }
    panel.style.transform = `rotate(${th.x * flip}deg)`; sc.style.transform = `translate(${S.x}px,${S.y}px) scale(1.24) rotate(${S.r}deg)`;
  });
  noiseF(.3, { type: "bandpass", freq: 2600, to: 4200, vol: .14 }); for (let i = 0; i < 5; i++) tone(700 + i * 90, .03, { vol: .05, at: i * .055 });   // 끼릭끼릭
  k.at(300, () => { snd("popper", { vol: .3, rate: 1.7 }); snd("creak", { vol: .9 }); }); k.at(900, () => snd("creak", { vol: .4, rate: 1.25 }));
  k.at(800, () => setHint("나사 하나 빠졌다"));
  k.at(1950, () => { noiseF(.35, { type: "bandpass", freq: 900, to: 3800, vol: .15 }); });
  k.at(2320, () => { setHint(""); snd("thud", { vol: .8, rate: 1.2 }); tone(1900, .1, { type: "triangle", vol: .1 }); buzz(35); });
  k.at(2700, k.end);
}
// 네 갈래 별빛
function lowStar(g, x, y, r, a, color = "255,255,255") {
  g.save(); g.translate(x, y); g.globalCompositeOperation = "lighter";
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r * .55); q.addColorStop(0, `rgba(${color},${a})`); q.addColorStop(1, `rgba(${color},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * .55, 0, 7); g.fill();
  g.fillStyle = `rgba(${color},${a})`; for (const rot of [0, Math.PI / 2]) { g.save(); g.rotate(rot); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, r * .045, r, 0); g.quadraticCurveTo(0, -r * .045, -r, 0); g.fill(); g.restore(); } g.restore();
}
// ✨ 반짝 (2.5초): 광이 한 번 쓱 지나간 뒤, 금박·은박이 뒤집히며 번쩍번쩍 흩날림
function lowGlitter(k) {
  const g = k.cv(20), B = lowBtn(), H = innerHeight, C = [[255, 206, 70], [255, 206, 70], [226, 232, 240], [86, 214, 130], [255, 120, 90]], N = PHONE ? 90 : 170, M = [], dim = k.div("low-hush");
  k.anim(dim, [{ opacity: 0 }, { opacity: 1, offset: .16 }, { opacity: 1, offset: .72 }, { opacity: 0 }], { duration: 2300, delay: 150, fill: "both" });
  for (let i = 0; i < N; i++) { const a = rand(-2.9, -.25), v = rand(260, 980); M.push({ x: B.x + Math.cos(a) * B.r * .5, y: B.y + Math.sin(a) * B.r * .3, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v, w: rand(8, 17), h: rand(6, 11), p: rand(0, 6), q: rand(0, 6), wp: rand(5, 13), wq: rand(3, 9), c: pick(C), t: .42 + Math.random() * .10 }); }
  const S = Array.from({ length: 11 }, () => ({ a: rand(0, 6.28), d: rand(.5, 1.9), t: rand(.5, 1.7), r: rand(30, 74) }));
  k.loop((t, dt) => {
    g.clear();
    const p = mgCl((t - .05) / .42);                                             // 버튼 위로 지나가는 광
    if (p > 0 && p < 1) { g.save(); g.beginPath(); g.arc(B.x, B.y - 2, B.r - 4, 0, 7); g.clip(); g.translate(B.x + (p * 2.8 - 1.4) * B.r, B.y); g.rotate(.45); const q = g.createLinearGradient(-B.r * .3, 0, B.r * .3, 0); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.5, "rgba(255,255,255,.75)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(-B.r * .3, -B.r * 2, B.r * .6, B.r * 4); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(B.r * .36, -B.r * 2, B.r * .06, B.r * 4); g.restore(); }
    const f = shPeak(t, .44, .10); if (f > .01) lowStar(g, B.x - B.r * .42, B.y - B.r * .55, B.r * 1.5 * f, f);
    for (const m of M) {
      if (t < m.t) continue; const age = t - m.t; m.vy += 620 * dt; const dr = Math.exp(-1.9 * dt); m.vx *= dr; m.vy *= m.vy > 0 ? Math.exp(-3.1 * dt) : dr; m.p += m.wp * dt; m.q += m.wq * dt; m.x += (m.vx + Math.sin(m.p * .6) * 46) * dt; m.y += m.vy * dt; if (m.y > H + 20) continue;
      const nx = Math.cos(m.p), ny = Math.cos(m.q), l = Math.pow(Math.abs(nx * ny), 6), d = .42 + .5 * Math.abs(nx), al = 1 - mgSm(1.45, 2.0, age);
      g.save(); g.translate(m.x, m.y); g.rotate(m.q * .5); g.scale(Math.max(.10, Math.abs(nx)), Math.max(.25, Math.abs(ny))); g.globalAlpha = al; g.fillStyle = `rgb(${m.c.map((v) => Math.min(255, v * d + 255 * l) | 0)})`; g.fillRect(-m.w / 2, -m.h / 2, m.w, m.h); g.restore();
      if (l > .82 && al > .5) lowStar(g, m.x, m.y, 26, Math.min(1, (l - .7) * 3.6));
    }
    for (const s of S) { const f = shPeak(t, s.t, .11); if (f > .02) lowStar(g, B.x + Math.cos(s.a) * s.d * B.r, B.y + Math.sin(s.a) * s.d * B.r, s.r * f, f, "255,236,170"); }
  });
  snd("glint", { vol: .7 }); k.at(420, () => { snd("popper", { vol: .8 }); buzz(20); });
  for (let i = 0; i < 12; i++) tone(rand(2200, 4600), .22, { type: "sine", vol: .03, at: .55 + i * .11 });
  k.at(2500, k.end);
}
// 😎 선글라스 (2.9초)
function lowShades(k) {
  const B = lowBtn(), w = B.r * 1.72, h = w * .40, ey = B.y - B.r * .20;
  const lens = (x) => `<g transform="translate(${x},0)"><path d="M-62-34H62Q66-34 65-26Q60 34 18 38Q-14 41-38 28Q-62 14-66-24Q-67-34-62-34Z" fill="url(#lg)" stroke="#0c0c0e" stroke-width="9"/><path d="M-54-26H54Q50 4 40 10Q0-6-50 4Q-56-12-54-26Z" fill="#8fc7ff" opacity=".20"/><g clip-path="url(#lc)"><g class="low-sweep"><path d="M-30-60L6-60L-40 60L-76 60Z" fill="#fff" opacity=".55"/><path d="M18-60L28-60L-18 60L-28 60Z" fill="#fff" opacity=".45"/></g></g></g>`;
  btnFace(k, "low-cool"); btn.classList.add("low-cool"); k.on(() => btn.classList.remove("low-cool"));
  const el = lowSvg(k, w, h, "-172 -48 344 96", `<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060a"/><stop offset=".55" stop-color="#1c2233"/><stop offset="1" stop-color="#5a3d63"/></linearGradient><clipPath id="lc"><path d="M-62-34H62Q66-34 65-26Q60 34 18 38Q-14 41-38 28Q-62 14-66-24Q-67-34-62-34Z"/></clipPath></defs>
    <path d="M-150-22L-172-14M150-22L172-14" stroke="#0c0c0e" stroke-width="13" stroke-linecap="round"/><path d="M-20-22Q0-34 20-22" stroke="#0c0c0e" stroke-width="13" fill="none"/>${lens(-84)}${lens(84)}<path d="M-142-30H-28M28-30H142" stroke="#fff" stroke-width="2.5" opacity=".35"/>`, B.x, ey, 41);
  el.style.filter = "drop-shadow(0 6px 0 rgba(0,0,0,.35))";
  k.anim(el, [{ translate: `0 ${-ey - h}px`, rotate: "-24deg" }, { translate: "0 0", rotate: "0deg", offset: .62, easing: "ease-out" }, { translate: "0 -16px", rotate: "3deg", offset: .78, easing: "ease-in" }, { translate: "0 0", rotate: "0deg" }], { duration: 620, delay: 150, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" });
  const g = k.cv(42);
  k.loop((t) => { g.clear(); const f = shPeak(t, 1.32, .13); if (f > .01) lowStar(g, B.x + w * .40, ey - h * .30, B.r * 1.15 * f, f); });
  k.at(150, () => noiseF(.4, { type: "bandpass", freq: 2400, to: 700, vol: .12 }));
  k.at(535, () => { snd("thud", { vol: .55, rate: 1.7 }); buzz(20); btn.animate([{ scale: "1" }, { scale: "1.06 .92", offset: .3 }, { scale: "1" }], { duration: 260 }); });
  k.at(1000, () => { el.classList.add("sweep"); snd("glint", { at: 230, vol: .8 }); });
  k.at(1000, () => { [[110, 0], [110, .24], [131, .48], [98, .72]].forEach(([f, at]) => { tone(f, .16, { type: "triangle", vol: .16, at }); tone(f * 2, .1, { vol: .03, at }); }); [.12, .36, .6, .84].forEach((at) => noise(.03, { vol: .08, hp: 6000, at })); });
  k.at(1450, () => { speak("난 원래 멋졌어", 1100); snd("babble", { vol: .5, rate: .7 }); k.anim(btn, [{ rotate: "0deg" }, { rotate: "-7deg", offset: .3 }, { rotate: "-7deg", offset: .8 }, { rotate: "0deg" }], { duration: 1050, easing: "ease-in-out" }); k.anim(el, [{ rotate: "0deg" }, { rotate: "-7deg", offset: .3 }, { rotate: "-7deg", offset: .8 }, { rotate: "0deg" }], { duration: 1050, easing: "ease-in-out" }); });
  k.at(2540, () => { k.anim(el, [{ translate: "0 0" }, { translate: "0 12px", offset: .25 }, { translate: `0 ${-ey - h}px` }], { duration: 360, easing: "ease-in", fill: "forwards" }); snd("dodge", { vol: .4 }); });
  k.at(2920, k.end);
}
// 💤 버튼 수면 (3.2초): 수면 모자, 콧물 풍선이 부풀었다 줄었다 → 퐁 터지면 화들짝
function lowSleep(k) {
  const B = lowBtn(), dim = k.div("fx-dim"); dim.style.cssText = `z-index:19;opacity:0;transition:opacity .5s;background:radial-gradient(circle at ${B.x}px ${B.y}px, rgba(14,18,52,.18) 0, rgba(14,18,52,.62) ${B.r * 3.2}px)`; requestAnimationFrame(() => requestAnimationFrame(() => { dim.style.opacity = 1; }));
  btnFace(k, "low-asleep"); btn.classList.add("low-asleep"); k.on(() => btn.classList.remove("low-asleep", "low-wake"));
  const cap = lowSvg(k, B.r * 1.5, B.r * 1.35, "-100 -120 200 180", `<path d="M-74 34C-70-50-20-108 34-104C74-100 104-58 104-6" fill="none" stroke="#1a1a1a" stroke-width="0"/><path d="M-72 36C-66-46-24-106 36-100C78-94 100-56 98-14C84-34 66-40 52-34C66-8 72 16 72 36Z" fill="#3558c9" stroke="#1a1a1a" stroke-width="7" stroke-linejoin="round"/><path d="M-60-4C-20-22 30-20 62-2L68 14C30-6-24-6-66 12ZM-36-54C-4-66 36-62 64-36L52-34C30-50-14-48-46-36Z" fill="#fff" opacity=".85"/><circle cx="97" cy="0" r="17" fill="#fff" stroke="#1a1a1a" stroke-width="6"/><path d="M-84 32Q0 8 84 32Q92 52 76 58Q0 34-76 58Q-92 52-84 32Z" fill="#fff" stroke="#1a1a1a" stroke-width="7" stroke-linejoin="round"/>`, B.x - B.r * .10, B.y - B.r * 1.02, 41);
  cap.classList.add("low-cap2"); k.anim(cap, [{ translate: "0 -70px", scale: ".4", opacity: 0, rotate: "-20deg" }, { translate: "0 0", scale: "1", opacity: 1, rotate: "-9deg" }], { duration: 380, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "both" });
  const bub = k.div("low-snot", "", { left: B.x + B.r * .10 + "px", top: B.y + B.r * .02 + "px", width: B.r * .72 + "px", height: B.r * .72 + "px" });
  k.anim(bub, [{ scale: "0" }, { scale: "1", offset: .24 }, { scale: ".42", offset: .46 }, { scale: "1.12", offset: .74 }, { scale: ".85", offset: .84 }, { scale: "1.3" }], { duration: 2050, delay: 380, easing: "ease-in-out", fill: "both" });
  k.anim(btn, [{ scale: "1" }, { scale: "1.035 1.05", offset: .24 }, { scale: "1 .97", offset: .46 }, { scale: "1.04 1.06", offset: .74 }, { scale: "1" }], { duration: 2050, delay: 380, easing: "ease-in-out" });
  [0, 1, 2, 3].forEach((i) => k.at(620 + i * 430, () => { const z = lowSvg(k, 26 + i * 7, 26 + i * 7, "0 0 40 40", `<path d="M6 7H34L14 32H35" fill="none" stroke="#1a1a1a" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 7H34L14 32H35" fill="none" stroke="#cfe0ff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`, B.x + B.r * .75, B.y - B.r * .7, 42);
    k.anim(z, [{ translate: "0 0", opacity: 0, scale: ".4", rotate: "-14deg" }, { translate: "22px -34px", opacity: 1, scale: "1", rotate: "10deg", offset: .35 }, { translate: `${46 + i * 6}px ${-B.r * 1.25}px`, opacity: 0, scale: "1.2", rotate: "-8deg" }], { duration: 1500, easing: "ease-out", fill: "forwards" }); }));
  const snore = (at, up) => k.at(at, () => { noiseF(.55, { type: "bandpass", freq: up ? 220 : 420, to: up ? 420 : 200, vol: up ? .30 : .18 }); tone(up ? 88 : 120, .5, { type: "sawtooth", vol: up ? .05 : .02, slide: up ? 1.25 : .7 }); });
  snore(420, true); snore(980, false); snore(1450, true); snore(2020, false);
  k.at(2430, () => {                                                            // 퐁!
    bub.remove(); snd("bubble", { vol: .9, rate: 1.1 }); noise(.05, { vol: .25, hp: 3000 }); buzz(25); dim.style.transition = "opacity .15s"; dim.style.opacity = 0;
    btn.classList.remove("low-asleep"); btn.classList.add("low-wake"); burst(B.x + B.r * .3, B.y + B.r * .2, ["#d8ecff", "#ffffff", "#a8d2ff"], 22, [2, 6], 4, [14, 26]);
    k.anim(btn, [{ translate: "0 -8px", scale: "1" }, { translate: "0 -40px", scale: ".94 1.08", offset: .35 }, { translate: "0 -8px", scale: "1.05 .94", offset: .75 }, { translate: "0 -8px", scale: "1" }], { duration: 380 });
    k.anim(cap, [{ translate: "0 0", rotate: "-9deg" }, { translate: "30px -130px", rotate: "40deg", offset: .5 }, { translate: "70px 60vh", rotate: "160deg" }], { duration: 800, easing: "ease-in", fill: "forwards" });
    speak("안 잤어요", 760); snd("babble", { vol: .6, rate: 1.3 });
  });
  k.at(3230, k.end);
}
// 풍선 하나를 그림. (x, y) = 가운데, r = 반지름, 색은 [밝은, 중간, 어두운]
function lowBalloon(g, x, y, r, rot, sq, c, face) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1 + sq, 1 - sq);
  g.beginPath(); g.moveTo(0, r * 1.24); g.lineTo(-r * .13, r * 1.40); g.lineTo(r * .13, r * 1.40); g.closePath(); g.fillStyle = c[2]; g.strokeStyle = "#1a1a1a"; g.lineWidth = 3; g.lineJoin = "round"; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, r * 1.26); g.bezierCurveTo(-r * .55, r * 1.02, -r, r * .52, -r, -r * .08); g.bezierCurveTo(-r, -r * .74, -r * .55, -r * 1.1, 0, -r * 1.1); g.bezierCurveTo(r * .55, -r * 1.1, r, -r * .74, r, -r * .08); g.bezierCurveTo(r, r * .52, r * .55, r * 1.02, 0, r * 1.26); g.closePath();
  const q = g.createRadialGradient(-r * .35, -r * .45, r * .08, 0, 0, r * 1.35); q.addColorStop(0, c[0]); q.addColorStop(.45, c[1]); q.addColorStop(1, c[2]); g.fillStyle = q; g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.75)"; g.save(); g.translate(-r * .42, -r * .55); g.rotate(-.65); g.beginPath(); g.ellipse(0, 0, r * .26, r * .11, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(-r * .66, -r * .18, r * .06, 0, 7); g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .86, .35, 1.15); g.stroke(); g.restore();
  if (face) { g.fillStyle = "#1a1a1a"; const bl = face.blink ? .15 : 1; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .28 + face.look * r * .12, r * .02, r * .075, r * .12 * bl, 0, 0, 7); g.fill(); } g.strokeStyle = "#1a1a1a"; g.lineWidth = r * .06; g.lineCap = "round"; g.beginPath(); g.arc(face.look * r * .12, r * .22, r * .15, .25, 2.9); g.stroke(); }
  g.restore();
}
// 🎈 풍선 놀러옴 (3.4초): 옆 동네 풍선이 떠올라 와서 버튼을 톡톡 치고 감
function lowVisit(k) {
  const g = k.cv(40), B = lowBtn(), W = innerWidth, H = innerHeight, r = B.r * .62, C = [["#ffb3a6", "#ff4b3a", "#b3150c"], ["#fff0a8", "#ffc21f", "#b97800"], ["#b5e2ff", "#2f9bff", "#0f4fae"]];
  const side = B.x - B.r * 1.15, big = { x: side - r * .2, y: H + r * 1.6, vx: 0, vy: 0, sq: 0, rot: 0, str: Array.from({ length: 9 }, (_, i) => ({ x: side, y: H + r * 3 + i * 14, px: side, py: H + r * 3 + i * 14 })) };
  const kids = [0, 1, 2, 3].map((i) => ({ x: B.x + [1.5, 1.95, -2.1, .9][i] * B.r, t: .5 + i * .32, r: r * rand(.34, .5), c: C[(i + 1) % 3], p: rand(0, 6), v: rand(300, 390) }));
  const string = (S, x, y, dt, len) => { S[0].x = x; S[0].y = y; for (let i = 1; i < S.length; i++) { const p = S[i], vx = (p.x - p.px) * .96, vy = (p.y - p.py) * .96; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 900 * dt * dt; } for (let n = 0; n < 4; n++) for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - len) / d * (i === 1 ? 1 : .5); b.x -= dx * e; b.y -= dy * e; if (i > 1) { a.x += dx * e; a.y += dy * e; } } g.beginPath(); g.moveTo(S[0].x, S[0].y); for (let i = 1; i < S.length - 1; i++) g.quadraticCurveTo(S[i].x, S[i].y, (S[i].x + S[i + 1].x) / 2, (S[i].y + S[i + 1].y) / 2); g.strokeStyle = "#1a1a1a"; g.lineWidth = 2.5; g.stroke(); };
  const bump = [1.15, 1.62];
  k.loop((t, dt) => {
    g.clear();
    for (const o of kids) { const a = t - o.t; if (a < 0) continue; const y = H + o.r * 2 - o.v * a - 40 * a * a, x = o.x + Math.sin(a * 2.2 + o.p) * 18; g.strokeStyle = "#1a1a1a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + o.r * 1.4); g.bezierCurveTo(x + 8 * Math.sin(a * 4), y + o.r * 2.2, x - 8 * Math.sin(a * 4 + 1), y + o.r * 3, x, y + o.r * 3.8); g.stroke(); lowBalloon(g, x, y, o.r, Math.sin(a * 2.2 + o.p) * .12, 0, o.c); }
    const near = bump.reduce((m, b) => Math.max(m, shPeak(t, b, .10)), 0), out = Math.max(0, t - 2.35), tx = t < 2.35 ? side + (B.r * .42) * near : side - out * out * 90, ty = t < 2.35 ? mgMix(H + r * 1.6, B.y - B.r * .28, lowEase(t / .95)) + Math.sin(t * 3.2) * 5 : B.y - B.r * .28 - out * out * 900;
    big.vx = (tx - big.x) / Math.max(dt, .001); big.x += (tx - big.x) * Math.min(1, dt * 22); big.y = ty; big.rot += ((near * .28 + big.vx * .00008) - big.rot) * Math.min(1, dt * 12);
    string(big.str, big.x - Math.sin(big.rot) * r * 1.4, big.y + Math.cos(big.rot) * r * 1.4, dt, r * .24);
    lowBalloon(g, big.x, big.y, r, big.rot, -near * .10, C[0], { look: t < 2.35 ? 1 : -.4, blink: shPeak(t, .8, .05) > .3 || shPeak(t, 2.05, .05) > .3 });
  });
  snd("grow", { vol: .5, rate: 1.2 });
  bump.forEach((b) => k.at(b * 1000, () => { snd("squeak", { vol: .45, rate: .8 }); tone(180, .08, { type: "sine", vol: .2 }); buzz(15); k.anim(btn, [{ translate: "0 -8px", rotate: "0deg" }, { translate: "10px -8px", rotate: "7deg", offset: .3 }, { translate: "-3px -8px", rotate: "-2deg", offset: .65 }, { translate: "0 -8px", rotate: "0deg" }], { duration: 380 }); }));
  k.at(1150, () => btnFace(k, "happy"));
  k.at(1750, () => { speak("어, 왔어?", 1000); snd("babble", { vol: .6, rate: 1.1 }); });
  k.at(2350, () => { setHint("옆 게임 풍선이 놀러 왔다"); noiseF(.7, { type: "bandpass", freq: 500, to: 1500, vol: .1 }); });
  k.at(3350, k.end);
}
// 🛌 드러눕기 (2.9초): 패널이 뒤로 벌러덩 → 먼지 → 귀찮은 듯 일어남
function lowLie(k) {
  const st = $("#stage"), g = k.cv(20), r = lowRect(), y0 = r.bottom, D = []; let th = 0, v = 0, hit = 0;
  st.style.perspective = "1100px"; st.style.perspectiveOrigin = `50% ${Math.round(r.top + r.height * .25)}px`; panel.style.transition = "none"; panel.style.transformOrigin = "50% 100%";
  const sh = k.div("low-lie-sh", "", { left: r.left - 10 + "px", top: y0 - 14 + "px", width: r.width + 28 + "px", height: "30px" });
  k.on(() => { st.style.perspective = st.style.perspectiveOrigin = ""; panel.style.transform = panel.style.transformOrigin = panel.style.transition = ""; });
  const MAX = 74, puff = (n, s) => { for (let i = 0; i < n; i++) { const a = rand(0, 1), dir = pick([-1, 1]); D.push({ x: r.left + r.width * a, y: y0 - rand(0, 26), vx: dir * rand(40, 330) * s, vy: -rand(10, 130) * s, r: rand(8, 24), t: 0, l: rand(.5, 1.05), c: rand(190, 226) }); } };
  k.loop((t, dt) => {
    if (t < .32) th = -5 * mgSm(0, .3, t);                                         // 앞으로 살짝 숙였다가
    else if (t < 1.95) { if (hit < 3) { v += (60 + Math.max(0, th) * 13) * dt * 6; th += v * dt; if (th > MAX) { th = MAX; v *= -.24; hit++; puff(hit === 1 ? (PHONE ? 26 : 44) : 10, hit === 1 ? 1 : .4); if (hit === 1) { snd("thud", { vol: 1, rate: .8 }); noiseF(.4, { type: "lowpass", freq: 900, to: 120, vol: .4 }); buzz(60); } else snd("thud", { vol: .35, rate: 1.2 }); } } else th = MAX; }
    else { const p = mgCl((t - 1.95) / .8), e = p < .3 ? .10 * mgSm(0, .3, p) - (p > .2 ? .06 * mgSm(.2, .3, p) : 0) : mgMix(.04, 1, lowBack((p - .3) / .7, 1.3)); th = MAX * (1 - e); }
    panel.style.transform = `rotateX(${th}deg)`; sh.style.opacity = mgCl(th / 40); sh.style.transform = `scaleY(${.5 + th / 60})`;
    g.clear(); for (const d of D) { d.t += dt; if (d.t > d.l) continue; const q = d.t / d.l; d.vx *= Math.exp(-3.4 * dt); d.vy *= Math.exp(-2.5 * dt); d.x += d.vx * dt; d.y += d.vy * dt; g.globalAlpha = .55 * (1 - q); g.fillStyle = `rgb(${d.c},${d.c - 10},${d.c - 28})`; g.beginPath(); g.arc(d.x, d.y, d.r * (.6 + 1.3 * q), 0, 7); g.fill(); } g.globalAlpha = 1;
  });
  snd("creak"); k.at(320, () => noiseF(.35, { type: "bandpass", freq: 400, to: 1400, vol: .14 }));
  k.at(950, () => { lowSay(k, pick(["아이고 허리야", "5분만 누워 있을게", "퇴근했습니다"]), y0 - r.height * .34 - 104); snd("babble", { vol: .6, rate: .7 }); });
  k.at(1960, () => snd("creak", { vol: .7, rate: 1.2 })); k.at(2560, () => { snd("thud", { vol: .5, rate: 1.4 }); buzz(20); });
  k.at(2900, k.end);
}
// 🥚 알 낳기 (3.4초): 끙… 뽁. 알이 떨어져 흔들리다 깨지고 병아리가 나옴
function lowEgg(k) {
  const B = lowBtn(), h = B.r * .84, w = h * .8, x = B.x, y1 = B.y + B.r * 1.28, cut = "M-40 4L-27-8L-16 6L-4-9L8 6L19-8L30 5L40-4";
  btnFace(k, "low-strain"); btn.classList.add("low-strain"); k.on(() => btn.classList.remove("low-strain", "low-wow"));
  const shell = `<radialGradient id="eg" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fffdf4"/><stop offset=".6" stop-color="#f7e3c2"/><stop offset="1" stop-color="#c99f6b"/></radialGradient>`, E = "M0-52C26-52 40-10 40 12C40 38 22 52 0 52C-22 52-40 38-40 12C-40-10-26-52 0-52Z", sp = `<g fill="#b98b57" opacity=".55"><circle cx="-14" cy="-20" r="3"/><circle cx="16" cy="-8" r="2.4"/><circle cx="-20" cy="16" r="2.6"/><circle cx="10" cy="28" r="3.2"/><circle cx="24" cy="20" r="2"/></g>`;
  const half = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  const chick = `<g class="low-chick"><ellipse cx="0" cy="14" rx="31" ry="29" fill="#ffd93b" stroke="#1a1a1a" stroke-width="5"/><circle cx="0" cy="-16" r="25" fill="#ffe15a" stroke="#1a1a1a" stroke-width="5"/><path d="M-24 8Q0 22 24 8" fill="#ffd93b"/><path d="M-4-40Q-10-54-2-56Q0-46 2-41Q8-52 13-48Q10-42 5-39" fill="#ffd93b" stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round"/><g class="low-ceye" fill="#1a1a1a"><circle cx="-10" cy="-18" r="4"/><circle cx="10" cy="-18" r="4"/></g><circle cx="-8.6" cy="-19.5" r="1.3" fill="#fff"/><circle cx="11.4" cy="-19.5" r="1.3" fill="#fff"/><path d="M-6-10L6-10L0-2Z" fill="#ff8a1f" stroke="#1a1a1a" stroke-width="3" stroke-linejoin="round"/><g class="low-wing"><path d="M-30 6Q-46 10-40 24Q-30 24-24 16Z" fill="#f7c21c" stroke="#1a1a1a" stroke-width="4"/><path d="M30 6Q46 10 40 24Q30 24 24 16Z" fill="#f7c21c" stroke="#1a1a1a" stroke-width="4"/></g></g>`;
  const el = lowSvg(k, w, h, "-44 -56 88 112", `<defs>${shell}${half("et", cut + "V-60H-40Z")}${half("eb", cut + "V60H-40Z")}</defs><ellipse cx="0" cy="54" rx="32" ry="6" fill="#000" opacity=".28"/>${chick}<g class="low-top"><g clip-path="url(#et)"><path d="${E}" fill="url(#eg)" stroke="#1a1a1a" stroke-width="5"/>${sp}</g><path d="${cut}" fill="none" stroke="#1a1a1a" stroke-width="4" class="low-crk"/></g><g class="low-bot"><g clip-path="url(#eb)"><path d="${E}" fill="url(#eg)" stroke="#1a1a1a" stroke-width="5"/>${sp}</g><path d="${cut}" fill="none" stroke="#1a1a1a" stroke-width="4" class="low-crk" stroke-linejoin="round"/></g>`, x, y1, 41);
  el.style.transformOrigin = "50% 92%";
  k.anim(btn, [{ scale: "1", translate: "0 -8px" }, { scale: "1.07 .90", offset: .2 }, { scale: "1.09 .88", translate: "2px -8px", offset: .4 }, { scale: "1.07 .90", translate: "-2px -8px", offset: .6 }, { scale: "1.13 .82", translate: "0 -2px", offset: .85 }, { scale: "1", translate: "0 -8px" }], { duration: 700 });
  k.anim(el, [{ translate: `0 ${-B.r * .75}px`, scale: ".35 .2", opacity: 0 }, { translate: `0 ${-B.r * .55}px`, scale: ".8 .9", opacity: 1, offset: .25 }, { translate: "0 0", scale: "1.12 .85", opacity: 1, offset: .55, easing: "ease-out" }, { translate: "0 -22px", scale: ".97 1.05", offset: .75, easing: "ease-in" }, { translate: "0 0", scale: "1" }], { duration: 640, delay: 620, easing: "ease-in", fill: "both" });
  k.at(0, () => { tone(190, .6, { type: "sawtooth", vol: .05, slide: 1.5 }); snd("squeak", { vol: .3, rate: .5 }); });
  k.at(640, () => { snd("bubble", { vol: .9, rate: .75 }); btn.classList.remove("low-strain"); btn.classList.add("low-wow"); buzz(20); }); k.at(970, () => snd("knock", { vol: .35, rate: 1.5 }));
  [1420, 1750].forEach((ms, i) => k.at(ms, () => { k.anim(el, [{ rotate: "0deg" }, { rotate: "-13deg" }, { rotate: "11deg" }, { rotate: "-6deg" }, { rotate: "0deg" }], { duration: 260 }); noise(.04, { vol: .2, hp: 2500 }); tone(900 + i * 300, .04, { vol: .06 }); el.querySelectorAll(".low-crk").forEach((c) => { c.style.strokeDashoffset = i ? 0 : 60; c.style.opacity = 1; }); }));
  k.at(2050, () => { el.classList.add("open"); snd("popper", { vol: .4, rate: 1.6 }); burst(x, y1 - 6, ["#f7e3c2", "#fffdf4", "#c99f6b"], 16, [1.5, 4.5], 4, [16, 28]); buzz(20); });
  [2150, 2480, 2700].forEach((ms) => k.at(ms, () => { snd("squeak", { vol: .5, rate: 1.9 }); tone(2300, .09, { type: "sine", vol: .07, slide: 1.4 }); }));
  k.at(2150, () => { speak("…내 새끼", 1100); });
  k.at(3120, () => k.anim(el, [{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".7", translate: "0 14px" }], { duration: 260, fill: "forwards" }));
  k.at(3400, k.end);
}
// 💡 정전 (2.8초): 지지직, 툭. 어둠 속에서 눈만 껌뻑. 하나가 아니었다
function lowBlackout(k) {
  const B = lowBtn(), d = k.div("low-dark"), g = k.div("low-dark glow", "", { background: `radial-gradient(circle at ${B.x}px ${B.y - B.r * 1.5}px, rgba(255,190,110,.55), transparent ${B.r * 2.2}px)` });
  k.anim(d, [0, .7, .1, .85, .05, .4, .985].map((o, i) => ({ opacity: o, offset: [0, .12, .24, .42, .58, .80, 1][i], easing: "steps(1,end)" })), { duration: 420, fill: "forwards" });
  k.anim(g, [{ opacity: 0 }, { opacity: 0, offset: .28 }, { opacity: 1, offset: .29 }, { opacity: 0 }], { duration: 1150, easing: "ease-out", fill: "forwards" });
  [0, 90, 200, 300].forEach((ms) => k.at(ms, () => { noise(.05, { vol: .22, hp: 2500 }); tone(120, .06, { type: "sawtooth", vol: .06 }); }));
  k.at(420, () => { snd("switch", { vol: .9 }); snd("m_off", { vol: .45 }); });
  const eyes = (x, y, s, at, end, tint) => { const e = lowCss(k.div("low-eyes", "<i></i><i></i>"), { left: x + "px", top: y + "px", "--s": s + "px" }); if (tint) e.style.setProperty("--ec", tint); e.style.opacity = 0; k.at(at, () => { e.style.opacity = 1; }); k.at(end, () => e.remove()); return e; };
  const me = eyes(B.x, B.y - B.r * .12, B.r * .30, 900, 2330); k.at(900, () => snd("bubble", { vol: .35, rate: 1.6 }));
  k.at(1420, () => me.classList.add("left"));
  const W = innerWidth, far = [[mgCl(B.x - B.r * 2.1, 34, W), B.y - B.r * .9, 15, 1500], [mgCl(B.x - B.r * 1.75, 60, W), B.y + B.r * 1.3, 10, 1640], [mgCl(B.x + B.r * 1.9, 0, W - 34), B.y - B.r * 1.6, 12, 1720], [mgCl(B.x + B.r * 2.2, 0, W - 40), B.y + B.r * .8, 18, 1800]];
  far.forEach(([x, y, s, at]) => { eyes(x, y, s, at, 2330, "#ffe27a"); k.at(at, () => tone(rand(500, 800), .06, { type: "sine", vol: .08, slide: 1.5 })); });
  k.at(1900, () => { me.classList.remove("left"); me.classList.add("wide"); tone(700, .25, { type: "sine", vol: .1, slide: 1.8 }); });
  k.at(2330, () => { snd("switch", { rate: 1.1 }); k.anim(d, [{ opacity: 0 }, { opacity: .6, offset: .3 }, { opacity: 0 }], { duration: 160, fill: "forwards" }); btnFace(k, "scared"); setHint("…방금 누구였어?"); });
  k.at(2900, k.end);
}
// 🩹 반창고 (3.1초): 버튼에 금이 가고 눈물 찔끔 → 반창고 두 장이 철썩철썩 → 호~
function lowBandage(k) {
  const B = lowBtn(), S = B.r * 2; btnFace(k, "sad");
  const hurt = k.div("low-hurt", `<svg viewBox="-100 -100 200 200" width="${S}" height="${S}"><radialGradient id="bh"><stop offset="0" stop-color="#ff9a7a"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient><circle cx="40" cy="-46" r="34" fill="url(#bh)"/><path pathLength="100" d="M66-74L52-58L58-48L40-42L44-28L26-22L28-10M52-58L36-62M44-28L58-22" fill="none" stroke="#1a1a1a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`, { left: B.x - B.r + "px", top: B.y - B.r + "px" });
  k.at(80, () => { hurt.classList.add("on"); noise(.09, { vol: .3, hp: 2200 }); snd("knock", { vol: .5, rate: 1.6 }); buzz(25); });
  k.at(350, () => { speak("아야…", 900); snd("squeak", { vol: .35, rate: .7 }); });
  const T = k.div("low-tear", "", { left: B.x - B.r * .36 + "px", top: B.y - B.r * .16 + "px" }); k.anim(T, [{ translate: "0 0", scale: "0" }, { translate: "0 2px", scale: "1", offset: .3 }, { translate: `-6px ${B.r * .75}px`, scale: ".9", opacity: 1, offset: .9 }, { opacity: 0, translate: `-6px ${B.r * .85}px` }], { duration: 900, delay: 420, easing: "ease-in", fill: "both" });
  const aid = (rot, at) => {
    const w = B.r * 1.05, h = w * .36, d = lowSvg(k, w, h, "-105 -38 210 76", `<defs><linearGradient id="ba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7cf9f"/><stop offset=".5" stop-color="#ecb67c"/><stop offset="1" stop-color="#cf9257"/></linearGradient></defs><rect x="-101" y="-34" width="202" height="68" rx="34" fill="url(#ba)" stroke="#1a1a1a" stroke-width="6"/><g fill="#a86f3a" opacity=".6">${[-80, -64, -48, 48, 64, 80].map((x) => [-15, 0, 15].map((y) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")).join("")}</g><rect x="-33" y="-31" width="66" height="62" fill="#ffe6c6" stroke="#a86f3a" stroke-width="2.5"/><path d="M-22-20L22 20M-22 0L4 22M0-22L22-2M22-20L-22 20M22 0L-4 22M0-22L-22-2" stroke="#d9ab78" stroke-width="2" opacity=".8"/><path d="M-84-25H84" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round"/>`, B.x + B.r * .40, B.y - B.r * .46, 42);
    k.anim(d, [{ translate: "60px -46vh", rotate: rot + 220 + "deg", scale: "1.9", opacity: 0 }, { opacity: 1, offset: .12 }, { translate: "0 0", rotate: rot + "deg", scale: "1" }], { duration: 300, delay: at - 300, easing: "ease-in", fill: "both" });
    k.at(at, () => { d.classList.add("stuck"); snd("stamp", { vol: .55, rate: 1.35 }); noise(.05, { vol: .25, hp: 1800 }); buzz(20); btn.animate([{ scale: "1" }, { scale: "1.07 .90", offset: .3 }, { scale: "1" }], { duration: 240 }); });
    k.at(2820, () => k.anim(d, [{ opacity: 1 }, { opacity: 0, scale: ".9" }], { duration: 240, fill: "forwards" }));
  };
  aid(38, 1250); aid(-42, 1560);
  k.at(1850, () => { noiseF(.55, { type: "bandpass", freq: 1100, to: 700, vol: .14 }); setHint("호~"); k.at(650, () => setHint("")); });
  k.at(2150, () => { hurt.classList.remove("on"); btnFace(k, "happy love"); snd("glint", { vol: .5 }); speak("다 나았다", 850); });
  k.at(3100, k.end);
}

lowWarm([...LOW_UNCOMMON]);
