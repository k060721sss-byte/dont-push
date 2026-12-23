// 전설 · 황금 버튼 강림 (20.6초). WebGL로 직접 그림
// 필요: legend-gl.js, cinematics.js(cineKit)  ·  부르는 곳: events/legend.js
//
//  0.0 조짐: 화면이 어두워지고 0.9 / 1.8 / 2.7초에 땅이 갈라짐 → 틈에서 녹은 금이 차오름
//  4.6 황금 바다: 위에서 내려다보던 시점이 수평선까지 누움
//  8.4 강림: 바다가 부풀다 거대한 버튼이 금을 쏟으며 솟음 → 12.0 눈을 뜸(글씨에 불)
// 14.6 "…네가 나를 깨웠구나" → 17.9 "5분만 더 잘게" → 다시 가라앉음
// 19.3 금이 틈으로 빠지고 원래 화면으로
//
// 소리는 assets/sfx/myth/legend_gold.mp3 한 파일 (위 시각에 맞춰 만듦) + 대사 assets/legend-voice.mp3.
// 시각을 바꾸면 소리와 어긋나므로 같이 고칠 것 → 만드는 스크립트: tools/legend-sound.py

const LEGEND_GOLD = lgStage("황금 버튼", { sea: `
uniform vec3 uCam,uTgt,uKeyL; uniform float uKey; uniform float uY,uSwell,uCollar,uWave,uWaveA,uWet,uLit,uGlow,uTop,uFlood,uSolid,uShow,uPole,uDrops,uSeaA,uSpray; uniform sampler2D uText;
const vec3 GOLD=vec3(1.,.72,.31);
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }

// 끈적하게 일렁이는 금 표면 (사인파를 서로 휘게 겹침)
float ripple(vec2 p,int oct){ float h=0.,a=1.; float T=uT*.55;
  for(int i=0;i<4;i++){ if(i>=oct) break; p+=vec2(sin(p.y*1.15+T),cos(p.x*1.05-T*.8))*.62; h+=a*sin(p.x+T*.6)*cos(p.y*.8-T*.4); p=mat2(1.25,.95,-.95,1.25)*p; a*=.42; T*=1.25; }
  return h; }
float sea(vec2 p,int oct,float far){ float r=length(p);
  float h=ripple(p*.8,oct)*uSeaA*far;
  h+=uSwell*exp(-r*r*.42)*(1.+.10*sin(r*7.-uT*5.));                      // 솟기 전 부풀어 오름
  h+=uCollar*smoothstep(.2,1.1,r)*exp(-max(r-1.2,0.)*2.6)*(.75+.25*sin(atan(p.y,p.x)*9.+uT*3.));   // 기둥을 타고 끌려 올라온 금
  h+=uCollar*.10*sin(r*5.-uT*9.)*exp(-max(r-1.2,0.)*.45);
  float w=r-uWave; h+=uWaveA*exp(-w*w*1.6)*cos(w*3.2);                    // 충격파
  return h; }

float box2(vec2 q,vec2 b,float r){ q=abs(q)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float drape(float a,float y){ float s=n2(vec2(a*5.1+sin(y*1.7)*.35,y*.9+uT*2.6)); return s*s*(.6+.4*n2(vec2(a*17.,y*2.2+uT*5.))); }
// 버튼: x=거리, y=재질 (1 뚜껑, 2 검은 테, 3 전구, 4 금테)
vec2 obj(vec3 p){ p.y-=uY; float r=length(p.xz),a=atan(p.z,p.x);
  float cap=box2(vec2(r,p.y-.10+.13*r*r),vec2(1.,.40),.17);
  float hs=box2(vec2(r,p.y+.24),vec2(1.46,.27),.10);
  float cl=box2(vec2(r-.05*smoothstep(-.2,.2,sin(p.y*7.)),p.y+3.4),vec2(1.24,3.),.06);
  hs=min(hs,cl);
  float side=smoothstep(.2,-.3,p.y)*uWet; if(side>.01) hs-=.16*side*drape(a,p.y);
  cap-=uWet*.05*n2(vec2(a*4.,p.y*3.+uT*3.))*smoothstep(.35,.1,p.y);
  vec2 d=vec2(cap,1.); if(hs<d.x) d=vec2(hs,2.);
  float tr=length(vec2(r-1.10,p.y-.045))-.045; if(tr<d.x) d=vec2(tr,4.);
  float k=6.28318/16.,aa=mod(a+k*.5,k)-k*.5; vec3 b=vec3(r*cos(aa)-1.29,p.y-.045,r*sin(aa)); float bd=length(b)-.062; if(bd<d.x) d=vec2(bd,3.);
  return d; }
vec3 objN(vec3 p,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*obj(p+k.xyy*e).x+k.yyx*obj(p+k.yyx*e).x+k.yxy*obj(p+k.yxy*e).x+k.xxx*obj(p+k.xxx*e).x); }

// 금속에 비치는 가상의 조명 (금은 비치는 것이 전부라 여기가 색을 결정함)
vec3 env(vec3 d){ vec3 c=vec3(.016,.011,.008)+vec3(.24,.125,.05)*exp(-abs(d.y)*4.5)*(.35+uGlow);
  float s=max(dot(d,normalize(vec3(.0,.16,-1.))),0.); c+=uGlow*(vec3(1.,.55,.2)*pow(s,7.)*.9+vec3(1.,.8,.5)*pow(s,60.)*3.);
  if(d.y>.02){ vec2 q=d.xz/d.y; float f=smoothstep(.02,.25,d.y);
    float x1=q.x+.40+q.y*.12,x2=q.x-.55+q.y*.10,x3=length(q-vec2(1.7,-1.1)); float y1=smoothstep(2.8,.6,abs(q.y)),y2=smoothstep(2.2,.3,abs(q.y+.3));
    float b=(.75*exp(-x1*x1*7.)+1.5*smoothstep(.13,.05,abs(x1)))*y1+(.35*exp(-x2*x2*16.)+.8*smoothstep(.07,.03,abs(x2)))*y2+.5*exp(-x3*x3*3.);
    c+=vec3(1.,.93,.80)*b*f*uTop*1.7; c+=vec3(.42,.30,.18)*f*uTop*.55; }
  // 카메라 쪽 앞조명: 버튼 앞면이 새까맣게 죽지 않게
  float fr=max(dot(d,uKeyL),0.); c+=vec3(1.,.86,.66)*uKey*(.32*pow(fr,3.)+1.5*smoothstep(.90,.97,fr));
  return c; }
vec3 metal(vec3 r,float ndv){ vec3 F=GOLD+(1.-GOLD)*pow(1.-ndv,5.)*.7; vec3 c=env(r); return c*F+c*c*vec3(.10,.05,.01); }

vec3 sky(vec3 d,vec2 uv){ float s=max(dot(d,normalize(vec3(0.,.10,-1.))),0.);
  vec3 c=vec3(.010,.006,.005)+uGlow*(vec3(.85,.34,.09)*exp(-abs(d.y-.02)*5.)*pow(s,3.)*.55+vec3(1.,.66,.28)*pow(s,26.)*.75+vec3(1.,.86,.6)*pow(s,300.)*1.2);
  float cl=fbm(vec2(atan(d.x,-d.z)*3.,d.y*7.)+vec2(uT*.03,0.)); c*=.45+1.1*cl;
  vec2 v=uv-vec2(0.,.05); float an=atan(v.y,v.x); float ray=n2(vec2(an*7.,uT*.25))*n2(vec2(an*17.+3.,-uT*.35));    // 뒤에서 새는 빛살
  c+=vec3(1.,.62,.24)*ray*ray*exp(-length(v)*1.1)*uGlow*uGlow*.9*smoothstep(-.02,.12,d.y);
  return c; }

// 갈라진 틈: 가장 가까운 두 조각의 경계까지 거리
vec2 crack(vec2 x){ x+=(vec2(n2(x*3.),n2(x*3.+9.))-.5)*.28; vec2 n=floor(x),f=x-n,mg,mr; float md=8.; float id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=h22(n+g)*.86+.07,r=g+o-f; float d=dot(r,r); if(d<md){ md=d;mr=r;mg=g;id=h2(n+g+3.); } }
  md=8.; for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(float(i),float(j)),o=h22(n+g)*.86+.07,r=g+o-f; vec2 e=mr-r; if(dot(e,e)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); }
  return vec2(md,id); }

void main(){
  vec2 uv=screen(); vec3 f=normalize(uTgt-uCam); vec3 up0=mix(vec3(0,1,0),vec3(0,0,-1),uPole); vec3 r=normalize(cross(f,up0)),u=cross(r,f);
  vec3 o=uCam,d=normalize(f+(uv.x*r+uv.y*u)*uFov); float px=2./min(uRes.x,uRes.y)*uFov;
  float alpha=1.,shade=1.,edge=0.;
  if(uSolid<.5){                                                         // 아직 바닥(원래 화면)이 남아 있음: 틈에서만 금이 보임
    vec2 p=(o+d*(-o.y/d.y)).xz; float R=length(p); vec2 c=crack(p*.62+3.1);
    float ring=abs(R-1.27); c.x=min(c.x,ring*.62+.004);                    // 버튼 테두리를 따라서도 갈라짐
    float g=uFlood-R*.42+c.y*.10; float w=g<0.?-.01:.012+.030*min(g,1.)+.55*pow(max(g-1.15,0.),1.6);
    float aa=px*o.y*.75; float in1=smoothstep(w+aa,w-aa,c.x);
    float lip=smoothstep(w+.05+w*.4,w,c.x)*smoothstep(-.02,.06,g);          // 틈 가장자리 그늘
    alpha=max(in1,lip*.72); shade=in1; edge=smoothstep(w*.35,w,c.x)*in1*smoothstep(1.4,.6,g);
    if(alpha<.004){ gl_FragColor=vec4(0.); return; } }

  // 광선 따라가기 (바다는 높이만 보고 성큼성큼, 버튼은 거리 함수로)
  float top=uShow>.5?max(uY+.5,uSwell+.6):.5+uSwell; float t=o.y>top?(d.y<0.?(top-o.y)/d.y:-1.):0.; float hit=0.,mat=0.;
  if(t>=0.){
    for(int i=0;i<72;i++){ vec3 p=o+d*t; float hh=p.y-sea(p.xz,2,exp(-t*.045)); float ds=hh/(max(-d.y,0.)+.42); float s=ds,m=0.;
      if(uShow>.5){ float bc=length(p.xz)-1.75; if(bc>.4){ s=min(s,bc*.95); m=0.; if(s<ds) m=9.; } else { vec2 ob=obj(p); if(ob.x*.85<s){ s=ob.x*.85;m=ob.y; } } }
      if(s<max(.0012,px*t*.5)){ hit=1.;mat=m;break; } t+=s; if(t>70.||(d.y>0.&&p.y>top)) break; }
    if(hit<.5&&d.y<-.002){ t=-o.y/d.y; hit=t<400.?1.:0.; mat=0.; }
    if(mat>8.) mat=0.; }

  vec3 col; float tm=hit>.5?t:1e4;
  if(hit<.5) col=sky(d,uv);
  else { vec3 p=o+d*t,n;
    if(mat<.5){ float e=max(.01,px*t*1.5),far=exp(-t*.045); float h0=sea(p.xz,4,far);
      n=normalize(vec3(h0-sea(p.xz+vec2(e,0.),4,far),e,h0-sea(p.xz+vec2(0.,e),4,far)));
      float ndv=max(dot(n,-d),.02); vec3 rr=reflect(d,n); rr.y=abs(rr.y); vec3 rc=metal(rr,ndv);
      // 바다에 비친 버튼
      if(uShow>.5&&uY>.3){ float b=dot(p.xz,rr.xz),aa=dot(rr.xz,rr.xz),c=dot(p.xz,p.xz)-2.9; if(b*b>aa*c&&(b<0.||c<0.)){ float s=max((-b-sqrt(max(b*b-aa*c,0.)))/aa,.05); 
        for(int i=0;i<22;i++){ vec3 q=p+rr*s; vec2 ob=obj(q); if(ob.x<.012){ vec3 rc0=rc,nn=uWet>.05?normalize(vec3(q.x,.12,q.z)):objN(q,.01); vec3 r2=reflect(rr,nn); rc=(ob.y==1.||ob.y==4.||uWet>.6?metal(r2,.6):env(r2)*.12)*GOLD; if(ob.y==3.) rc=vec3(1.,.7,.3)*uLit*3.; if(ob.y==1.) rc+=vec3(1.,.5,.12)*uLit*.12; rc=mix(rc0,rc,smoothstep(.3,1.5,uY)*.82); break; } s+=ob.x; if(s>9.||q.y>uY+.6) break; } } }
      col=rc; float R=length(p.xz); col+=GOLD*vec3(1.,.8,.5)*uLit*.50/(1.+max(R-1.4,0.)*max(R-1.4,0.)*2.2)*step(uSolid,2.);
      float w=R-uWave; col+=vec3(1.,.7,.3)*uWaveA*exp(-w*w*3.)*1.6;
      col=mix(col,sky(normalize(vec3(d.x,.012,d.z)),uv),1.-exp(-t*t*.0011));
      col=mix(col,col*.4+vec3(1.,.40,.07)*.55,edge);                         // 틈 가장자리: 덜 식은 주황
    } else { n=objN(p,max(.0015,px*t)); vec3 q=p; q.y-=uY; float R=length(q.xz),an=atan(q.z,q.x); float txt=0.;
      if(mat==1.&&q.y>.2&&R<.95){ vec2 tc=vec2(.5+q.x/1.72,.5+q.z/1.72); float e=1.5/512.; float l=1.2; txt=texture2D(uText,tc).r;
        vec2 g=vec2(texture2D(uText,tc+vec2(e,0.)).r-texture2D(uText,tc-vec2(e,0.)).r,texture2D(uText,tc+vec2(0.,e)).r-texture2D(uText,tc-vec2(0.,e)).r); n=normalize(n+vec3(g.x,0.,g.y)*l); }
      if(mat==1.) { float br=sin(R*190.)*.012*smoothstep(.95,.7,R)*(1.-txt); n=normalize(n+vec3(q.x,0.,q.z)/max(R,.05)*br); }    // 둥글게 깎은 결
      float ndv=max(dot(n,-d),.02); vec3 rr=reflect(d,n); vec3 e1; 
      if(rr.y<0.){ vec3 m2=rr; m2.y=-m2.y; e1=env(m2)*GOLD*.75; } else e1=env(rr);
      vec3 F=GOLD+(1.-GOLD)*pow(1.-ndv,5.)*.7; float ao=clamp(.35+obj(p+n*.22).x/.22*.65,0.,1.);
      vec3 gold=(e1*F+vec3(.055,.030,.009)*(.4+uGlow))*ao;
      float band=mat==2.?smoothstep(.25,.6,sin(q.y*7.))*step(q.y,-.62):0.; float wet=mat==2.?smoothstep(.50,.62,n2(vec2(an*6.,q.y*1.6+uT*.9))*.55+uWet*.75):1.; wet=max(wet,band);
      vec3 black=e1*(.05+.75*pow(1.-ndv,5.))*ao+vec3(.010,.008,.008);
      col=mat==2.?mix(black,gold,wet):gold;
      if(mat==1.){ col*=1.-.72*txt; col+=vec3(1.,.42,.08)*txt*uLit*2.6+vec3(1.,.8,.5)*txt*txt*uLit*uLit*1.2; col+=vec3(1.,.40,.08)*uLit*.10*smoothstep(1.05,.2,R); }
      if(mat==3.){ float k=fract(an/6.28318+.28); float on=smoothstep(k,k+.04,uLit*1.05); col=mix(gold*.35,vec3(1.,.66,.26)*2.6,on*min(uLit*1.5,1.)); }
      if(mat==2.||mat==4.) col+=vec3(1.,.55,.18)*uLit*.35*exp(-abs(R-1.29)*9.)*smoothstep(-.25,.05,q.y);
      col*=1.-.55*smoothstep(-.6,-2.6,q.y)*(1.-uWet*.5); }
  }
  // 떠오르는 금 방울 (uSpray: 솟는 순간 사방으로 튀는 금 덩어리)
  if(uDrops>0.) for(int i=0;i<14;i++){ float k=float(i),q1=h1(k+1.),q2=h1(k+21.); float a=k*2.4+uT*(.10+.12*q1),rad=1.75+q2*2.1; float cyc=fract(uT*(.05+.05*q1)+q2);
    vec3 c=vec3(cos(a)*rad,cyc*3.4-.2,sin(a)*rad); float R=(.035+.085*q1*q1)*uDrops*smoothstep(0.,.1,cyc)*smoothstep(1.,.75,cyc);
    if(uSpray>0.){ a=k*2.4; float s=uSpray; c=vec3(cos(a)*(1.1+s*(.5+1.5*q1)),.25+s*(2.1+2.3*q2)-s*s*2.1,sin(a)*(1.1+s*(.5+1.5*q1))); R=(.05+.20*q1*q2)*step(-.1,c.y)*(1.-.12*sin(uT*17.+k)); }
    vec3 oc=o-c; float b=dot(oc,d),D=b*b-dot(oc,oc)+R*R;
    if(D>0.&&-b>.3){ float s=-b-sqrt(D); if(s<tm){ tm=s; vec3 n=(oc+d*s)/R; vec3 rr=reflect(d,n); float aa=smoothstep(0.,1.,sqrt(D)/(R*.35)); vec3 dc=metal(vec3(rr.x,abs(rr.y),rr.z),max(dot(n,-d),0.))+vec3(1.,.55,.15)*uLit*.12+GOLD*(uSpray>0.?.34:.10)*(.35+.65*max(n.y*.6+.4,0.)); col=mix(col,dc,aa); } } }
  // 불티
  for(int i=0;i<2;i++){ float s=i==0?7.:13.; vec2 g=uv*s+vec2(sin(uT*.4+float(i))*.6,-uT*(.7+float(i)*.5)),c=floor(g),fr=fract(g)-.5-(h22(c)-.5)*.7; float k=h2(c+5.);
    col+=vec3(1.,.55,.16)*step(.86,k)*exp(-dot(fr,fr)*(i==0?500.:380.))*(.5+.5*sin(uT*5.+k*40.))*uGlow*1.1; }
  if(uSolid>.5) col*=1.-.16*dot(uv,uv)*.5;
  vec4 F=finish(col*shade,1.); gl_FragColor=vec4(F.rgb,1.)*alpha;
  if(uSolid<.5) gl_FragColor=vec4(F.rgb*shade*alpha,alpha);
}
` });

// 뚜껑에 새길 글씨
function goldText() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 512;
  const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = BTN_LABEL.split(/<br\s*\/?>/), fam = getComputedStyle(btn).fontFamily;
  let size = 150; g.font = `${size}px ${fam}`;
  size = Math.min(size, size * 350 / Math.max(...lines.map((l) => g.measureText(l).width))); g.font = `${size}px ${fam}`;
  lines.forEach((l, i) => g.fillText(l, 256, 256 + (i - (lines.length - 1) / 2) * size * 1.12));
  return cv;
}
function legendGoldPrep() {
  lgSound("legend_gold");
  try { LEGEND_GOLD.build(); } catch (e) { console.warn("[황금 버튼] WebGL 준비 실패", e); LEGEND_GOLD.gl = null; }
}
function legendGold() {
  legendGoldPrep();
  return lgWait("legend_gold").then(() => new Promise((res) => {
    let ok = false;
    try { if (LEGEND_GOLD.gl) { LEGEND_GOLD.texture("uText", goldText()); ok = LEGEND_GOLD.ready(); } } catch (e) { console.warn("[황금 버튼]", e); }
    goldPlay(ok, res);
  }));
}
function goldPlay(webgl, res) {
  const k = cineKit(), { at } = k, rb = btn.getBoundingClientRect();
  const bx = rb.left + rb.width / 2, by = rb.top + rb.height / 2, br = rb.width / 2;
  const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
  setHint(""); k.bars(); k.s("legend_gold");

  // 1막: 화면이 어두워지고 땅이 갈라짐
  const dark = k.div("lg-dark");
  dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-out", fill: "forwards" });
  ledsAll("var(--legend)"); leds.forEach((l, i) => at(120 + i * 45, () => l.classList.remove("on")));
  [900, 1800, 2700].forEach((ms, i) => at(ms, () => { lgQuake(1 + i * .5); buzz([90 + i * 60]); }));
  [3300, 3500, 3700, 3900, 4100, 4300].forEach((ms) => at(ms, () => { lgQuake(.35, 200); buzz([30]); }));
  at(4600, () => { if (webgl) $("#stage").style.visibility = "hidden"; });

  if (webgl) goldScene(k.add(LEGEND_GOLD.canvas), now, { bx, by, br });
  else { const g = k.div("lg-plain gold"); g.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .92 }, { opacity: 0 }], { duration: 17000, delay: 2700, fill: "both" }); }

  at(5000, () => k.title("3억 년 동안 아무도", 1700, "low lg-line"));
  at(6700, () => k.title("깨우지 않은 것이 있다", 2000, "low lg-line"));
  at(8400, () => buzz([400]));
  at(12000, () => buzz([60, 40, 300]));
  at(12300, () => k.title("최초의 버튼", 2300, "lg-title"));
  at(14700, () => { k.title("…네가 나를 깨웠구나", 3000, "low lg-line lg-say"); sfx.wake(); });
  at(17800, () => k.title("5분만 더 잘게", 2000, "low lg-line lg-say"));
  at(19000, () => { if (webgl) k.barsOut(); });
  at(19250, () => { $("#stage").style.visibility = ""; btn.classList.add("lg-gilded"); dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1300, easing: "ease-in", fill: "forwards" }); });
  at(20600, () => {
    LEGEND_GOLD.stop(); k.clean(); ledsShow(false); res();
    btn.classList.add("lg-fade"); btn.classList.remove("lg-gilded"); later(() => btn.classList.remove("lg-fade"), 1500);   // 금빛이 빠지며 원래 빨강으로
  });
}

function goldScene(cv, now, { bx, by, br }) {
  const m = Math.min(innerWidth, innerHeight) / 2, FOV = .8;
  const c0 = [(bx - innerWidth / 2) / m, -(by - innerHeight / 2) / m], H = 1 / (br / m * FOV);   // 위에서 볼 때 3D 버튼과 진짜 버튼의 크기·자리가 겹치는 높이
  const wide = innerWidth > innerHeight, far = wide ? 1 : .98;
  LEGEND_GOLD.run(now, (t) => {
    if (t < .85) return null;
    const kick = [.9, 1.8, 2.7].reduce((a, q, i) => a + (t > q ? (1 + i * .5) * Math.exp(-(t - q) * 9) : 0), 0) * .035;   // 땅이 흔들릴 때 금도 같이
    const down = t > 19.25;                                                                         // 끝: 금이 틈으로 빠짐
    // 카메라: 각도(위 90° → 수평선), 거리, 도는 각도
    const pit = lgKey(t, [[4.4, 90], [7.2, 5], [8.6, -5], [11.6, -9], [12.0, -9], [14.4, 46], [17.6, 41], [19.25, 90]]) * Math.PI / 180;
    const dist = lgKey(t, [[4.4, H], [7.2, 8 * far], [8.6, 6.2 * far], [11.8, 4.9 * far], [12.0, 4.8 * far], [14.4, 3.9 * far], [17.6, 3.4 * far], [19.25, H]]);
    const az = lgKey(t, [[12.0, 0], [14.6, .30], [17.6, -.10], [19.25, 0]]);
    const ty = lgKey(t, [[4.4, 0], [7.2, .9], [8.6, .95], [11.8, 1.45], [14.4, 1.9], [17.8, 1.85], [19.25, 0]]);
    const flat = Math.cos(pit), pole = lgSm(1.05, 1.5, pit);
    const sh = t < 8.4 ? 0 : (Math.exp(-Math.abs(t - 8.7) * 1.6) + 1.3 * Math.exp(-Math.max(0, t - 12) * 4) * (t > 12 ? 1 : 0)) * .02;
    const cam = [Math.sin(az) * flat * dist, ty + Math.sin(pit) * dist, Math.cos(az) * flat * dist + .0001];
    const cc = down || t < 4.4 ? 1 : pit > 1.05 ? pole : 0;
    const rise = t < 17.9 ? lgMix(-1.5, 2.0, 1 - Math.pow(1 - lgCl((t - 8.55) / 3.3), 2.3)) : lgMix(2.0, -1.6, Math.pow(lgCl((t - 17.95) / 1.15), 1.7));
    const swell = 1.25 * Math.pow(lgSm(6.9, 8.9, t), 1.6) * (1 - lgSm(8.9, 9.9, t)) + .5 * lgSm(18.7, 18.95, t) * (1 - lgSm(18.95, 19.25, t));
    const lit = t < 12 ? 0 : (t < 17.6 ? lgSm(12, 12.55, t) * (.82 + .18 * Math.sin(t * 2.2)) : 1 - lgSm(17.7, 18.6, t));
    const talk = t > 14.9 && t < 17.7 ? .28 * Math.abs(Math.sin(t * 9.3) * Math.sin(t * 5.1)) : 0;    // 말할 때 글씨 불빛이 떨림
    return ["sea", {
      uFov: lgMix(FOV, wide ? .62 : .66, 1 - pole), uC: [c0[0] * cc + (sh + kick) * Math.sin(t * 71), c0[1] * cc + (sh + kick) * Math.cos(t * 63) - (wide ? 0 : -.06) * (1 - cc)], uCam: cam, uTgt: [0, ty * (1 - pole), 0], uPole: pole,
      uFlood: down ? lgMix(5.4, -.4, Math.pow(lgCl((t - 19.25) / 1.2), .55)) : .42 * lgSm(.88, 1.02, t) + .50 * lgSm(1.78, 1.94, t) + .55 * lgSm(2.68, 2.86, t) + 3.9 * Math.pow(lgCl((t - 2.9) / 1.7), 2),
      uSolid: t > 4.6 && !down ? 1 : 0, uShow: t > 8 && t < 19.2 ? 1 : 0, uSeaA: lgKey(t, [[0, .10], [4.6, .13], [7, .11], [9, .15], [13, .09], [18.6, .14]]),
      uY: rise, uSwell: swell, uCollar: t < 8.3 ? 0 : .55 * lgSm(8.8, 9.6, t) * (1 - .8 * lgSm(11.4, 13.2, t)) * (1 - lgSm(18.3, 18.75, t)),
      uWave: t < 12 ? 0 : (t - 12) * 6.5 + 1.2, uWaveA: t < 12 ? 0 : .42 * Math.exp(-(t - 12) * 1.1), uWet: 1 - lgSm(10.6, 13, t) + lgSm(17.9, 18.6, t),
      uLit: lit + talk * lit, uDrops: t < 11 ? (t > 8.72 ? 1 : 0) : lgSm(12.2, 13.4, t) * (1 - lgSm(17.6, 18.3, t)), uSpray: t < 11 ? Math.max(0, t - 8.72) : 0,
      uGlow: lgKey(t, [[4.4, .15], [7.2, .8], [9.4, 1.15], [11.2, 1.0], [11.9, .5], [12.0, .5], [12.4, 1.15], [14.6, .85], [17.6, .7], [19.1, .2]]),
      uKeyL: [Math.sin(az + .5) * .75, .42, Math.cos(az + .5) * .75].map((v, i, a) => v / Math.hypot(...a)), uKey: lgKey(t, [[8.4, .3], [10, .62], [11.3, .5], [11.9, .22], [12.5, .8], [17.6, .7], [18.8, .2]]),
      uTop: lgKey(t, [[.8, .8], [4.4, .85], [6.8, .32], [11.8, .28], [12.6, .62], [17.6, .55], [19.2, .8]]), uExp: 1.25,
    }];
  });
}
