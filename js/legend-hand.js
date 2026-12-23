// 전설 · 화면 밖의 손가락 (20.4초). WebGL로 직접 그림
// 필요: legend-gl.js, cinematics.js(cineKit)  ·  부르는 곳: events/legend.js
//
//  0.0 입김: 누가 화면 바로 앞에서 숨을 쉬어 유리에 김이 서림 (0.7 / 2.5초)
//  4.4 강하: 작은 버튼 위로 건물만 한 손가락이 구름을 뚫고 내려옴 → 9.9 닿기 직전에 멈춤, 정적
// 10.9 꾹: 유리 안쪽에서 본 손가락. 유리가 깨지고 지문이 눌림 → 13.6 손가락이 물러나고 지문만 남음
// 15.0 대조: 두 지문이 겹쳐짐 → 17.3 "당신이다." → 18.7 지문이 버튼 위로 돌아오고 원래 화면으로
//
// 소리는 assets/sfx/myth/legend_hand.mp3 한 파일 (위 시각에 맞춰 만듦). 시각을 바꾸면 소리와 어긋나므로
// 같이 고칠 것 → 만드는 스크립트: tools/legend-sound.py. 지문 그림: tools/legend-print.py

const LEGEND_HAND_SDF = `
uniform sampler2D uPrint; uniform vec3 uPos,uA,uZd;
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
vec3 loc(vec3 p){ p-=uPos; return vec3(dot(p,cross(uA,uZd)),dot(p,uA),dot(p,uZd)); }        // 손가락 기준 좌표: y=손목 쪽, -z=지문 쪽
vec2 ptc(vec3 q){ return vec2(.5+q.x/1.12,.5+(q.y-.10)/1.12); }
float fing(vec3 q){ vec3 s=vec3(q.x,q.y,q.z*1.12);
  float d=cone(s,vec3(0.,.02,0.),vec3(0.,1.25,.05),.425,.50);
  vec3 e=vec3(.41,.52,.40),w=q-vec3(0.,.17,-.10); float k0=length(w/e),k1=length(w/(e*e)); d=smin(d,k0*(k0-1.)/k1,.16);
  d=smin(d,cone(s,vec3(0.,1.36,.07),vec3(0.,3.2,.75),.52,.60),.20);
  d=smin(d,cone(s,vec3(0.,3.3,.8),vec3(0.,6.4,2.9),.62,.80),.25);
  float pad=smoothstep(.25,-.15,q.z);
  d+=pad*(.022*exp(-pow((q.y-1.28)*15.,2.))+.016*exp(-pow((q.y-1.42)*17.,2.))+.012*exp(-pow((q.y-3.2)*9.,2.)));
  float nl=smoothstep(.0,.03,.33-abs(q.x))*smoothstep(0.,.03,q.y+.36)*smoothstep(0.,.04,.42-q.y)*smoothstep(.05,.2,q.z); d+=.018*nl;
  return d; }
vec3 fingN(vec3 q,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*fing(q+k.xyy*e)+k.yyx*fing(q+k.yyx*e)+k.yxy*fing(q+k.yxy*e)+k.xxx*fing(q+k.xxx*e)); }
// 피부: 지문 골을 따라 법선을 꺾고, 빛의 경계에 붉은 기를 섞음
float ridge(vec3 q,vec3 n,out vec3 nn,float lod){ float w=smoothstep(.0,.55,-n.z)*smoothstep(.62,.50,q.y); vec2 tc=ptc(q); float e=1.6/512.; float t=texture2D(uPrint,tc,lod).r;
  vec2 g=vec2(texture2D(uPrint,tc+vec2(e,0.),lod).r-t,texture2D(uPrint,tc+vec2(0.,e),lod).r-t); nn=normalize(n-vec3(g.x,g.y,0.)*1.1*w); float ln=smoothstep(.45,.62,q.y)*smoothstep(-.2,.5,-n.z); float s=q.y*74.+sin(q.x*7.+q.y*3.)*1.6+n2(q.xy*6.)*3.;   // 첫 마디 아래는 가로 잔주름
  nn=normalize(nn+vec3(0.,cos(s)*.07*ln,0.)); return mix(mix(.75,.66+.15*sin(s),ln),t,w); }
vec3 skin(vec3 q,vec3 n,vec3 v,vec3 L,vec3 lc,float rd){ float nl=dot(n,L); vec3 dif=lc*(smoothstep(-.35,1.,nl)*vec3(1.,.55,.42)*.45+max(nl,0.)*.75); vec3 h=normalize(L+v);
  float sp=pow(max(dot(n,h),0.),46.)*.55+pow(max(dot(n,h),0.),9.)*.10; vec3 alb=vec3(.80,.55,.45)*(.52+.55*rd); return alb*dif+lc*sp*(.35+.65*rd); }
`;

const LEGEND_HAND = lgStage("손가락", {
  // 1막: 유리에 서리는 입김 (원래 화면 위에 반투명하게)
  fog: `
uniform float uB1,uB2,uDark;
float puff(vec2 p,float s){ float n=fbm(p*2.2+s*7.)*.38+fbm(p*7.+s)*.14; return smoothstep(.60,.05,length(p*vec2(1.,1.25))*.66+n-.32); }
void main(){ vec2 uv=screen(); float a=puff((uv-vec2(-.10,-.05))/(.60+uB1*.50),1.)*uB1,b=puff((uv-vec2(.12,.08))/(.75+uB2*.80),2.)*uB2;
  float f=1.-(1.-a)*(1.-b); vec2 g=uv*95.,c=floor(g),q=fract(g)-.5-(h22(c)-.5)*.6; float dr=smoothstep(.34,.12,length(q))*step(.45,h2(c+2.));    // 잔물방울
  vec2 g2=uv*30.,c2=floor(g2),q2=fract(g2)-.5-(h22(c2+4.)-.5)*.5; float big=smoothstep(.22,.16,length(q2))*step(.93,h2(c2+7.))*smoothstep(.5,.8,f);
  float fa=clamp(f*(.90+.14*dr)-big*.6,0.,.96)*(1.-smoothstep(.72,1.,uDark)); vec3 fc=vec3(.74,.82,.88)*(.72+.22*dr+.22*fbm(uv*3.))*(1.-uDark*.55);
  float hi=big*smoothstep(.12,.02,length(q2-vec2(-.05,.06))); fc+=hi;
  float A=1.-(1.-fa)*(1.-uDark); gl_FragColor=vec4(mix(vec3(0.),fc,fa)*1.,A); }
`,
  // 2막: 작은 버튼 위로 내려오는 거대한 손가락
  wide: LEGEND_HAND_SDF + `
uniform vec3 uCam,uTgt; uniform float uBtn,uDust,uFade;
// 가리키는 손 전체: 검지(마디마다 굽음) + 손톱 + 접힌 손가락 셋 + 엄지 + 손등 + 손목. HS = 손 크기
// 손가락 하나만 보이면 다른 것으로 오해받을 수 있어서, 손톱과 접힌 손가락이 화면에 꼭 같이 보이게 둘 것
const float HS=.52;
float fist(vec3 q){ float d=1e3; 
  for(int i=0;i<3;i++){ float k=float(i),x=-.92-k*.86,r=.45-.035*k,y=3.55+k*.10; vec3 a=vec3(x,y,.10),b=vec3(x+.04,y-.95+k*.10,-1.02),c=vec3(x+.06,y+.10,-1.62),e=vec3(x+.08,y+.62,-.95);
    float f=smin(cone(q,a,b,r+.08,r+.01),cone(q,b,c,r,r-.05),.12); f=smin(f,cone(q,c,e,r-.05,r-.10),.08); d=smin(d,f,.07); }
  vec3 p=abs(q-vec3(-.95,4.75,-.12))-vec3(1.22,.95,.22); float palm=length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.)-.42; d=smin(d,palm,.30);
  float th=smin(cone(q,vec3(.45,5.2,-.45),vec3(.80,4.05,-1.05),.62,.47),cone(q,vec3(.80,4.05,-1.05),vec3(.10,3.05,-1.50),.45,.36),.16); d=smin(d,th,.14);
  return smin(d,cone(q,vec3(-.95,5.4,-.1),vec3(-.95,17.,.6),1.0,1.6),.6); }
float index(vec3 q){ float d=cone(q,vec3(0.,.02,0.),vec3(0.,.98,.13),.345,.375); vec3 e=vec3(.345,.44,.33),w=q-vec3(0.,.16,-.08); float k0=length(w/e),k1=length(w/(e*e)); d=smin(d,k0*(k0-1.)/k1,.14);
  d=smin(d,cone(q,vec3(0.,1.02,.14),vec3(0.,2.08,.42),.375,.42),.10); d=smin(d,length(q-vec3(0.,2.12,.47))-.45,.12); d=smin(d,cone(q,vec3(0.,2.12,.42),vec3(-.04,3.62,.02),.42,.54),.12);
  d+=.020*exp(-pow((q.y-1.0)*16.,2.))*smoothstep(.2,-.2,q.z)+.026*exp(-pow((q.y-2.0)*13.,2.))*smoothstep(.5,0.,q.z);                                        // 마디 접히는 자리
  d+=smoothstep(.35,.6,q.z)*(.010*sin(q.y*42.)*exp(-pow((q.y-2.12)*4.,2.))+.007*sin(q.y*50.)*exp(-pow((q.y-1.0)*6.,2.))); return d; }          // 마디 등 주름
float nail(vec3 q){ vec3 w=q-vec3(0.,-.03,.275); w.z+=w.y*.10; vec3 e=vec3(.275,.46,.105); float k0=length(w/e),k1=length(w/(e*e)); return k0*(k0-1.)/k1; }
float hand(vec3 p){ vec3 q=loc(p)/HS; float a=length(q-vec3(0.,1.6,.1))-2.65,b=cone(q,vec3(-.95,3.6,-.4),vec3(-.95,17.,.5),2.75,2.3);      // 멀리 있을 땐 둘러싼 도형까지의 거리만 (폰 부담 줄이기)
  float d=a>.5?a:min(index(q),nail(q)); return (b>.5?min(d,b):smin(d,fist(q),.16))*HS; }
float bt(vec3 p,out float m){ float r=length(p.xz); vec2 q=abs(vec2(r,p.y-.030))-vec2(.150,.030)+.012; float h=length(max(q,0.))+min(max(q.x,q.y),0.)-.012;
  q=abs(vec2(r,p.y-.070+r*r*1.3))-vec2(.105,.040)+.018; float c=length(max(q,0.))+min(max(q.x,q.y),0.)-.018; m=c<h?1.:2.; return min(c,h); }
vec3 sky(vec3 d){ vec3 c=mix(vec3(.030,.050,.075),vec3(.006,.010,.018),smoothstep(-.05,.8,d.y)); float s=max(dot(d,normalize(vec3(-.35,.33,-1.))),0.);
  vec2 cp=vec2(atan(d.x,-d.z)*2.2,d.y*3.6)+vec2(uT*.03,0.); float n=fbm(cp*1.6+fbm(cp*1.3)*1.8); n=smoothstep(.25,.75,n)*1.25; c+=vec3(.20,.34,.48)*(pow(s,5.)*.55+pow(s,40.)*.5)*(.12+n); return c; }
vec3 lit(vec3 p,vec3 d,float t,float sh){ vec3 q=loc(p)/HS; float e=max(.0012,.0006*t); vec2 k=vec2(1.,-1.); vec3 n=normalize(k.xyy*hand(p+k.xyy*e)+k.yyx*hand(p+k.yyx*e)+k.yxy*hand(p+k.yxy*e)+k.xxx*hand(p+k.xxx*e));
  mat3 M=mat3(cross(uA,uZd),uA,uZd); vec3 v=-d,nn; float isN=step(nail(q),min(index(q),.02)+.004)*step(q.y,.6);
  float rd=.86; if(q.y<.62&&isN<.5&&length(q.xy)<1.2){ rd=ridge(q,n*M,nn,0.); n=M*nn; } else if(isN<.5){ rd=.80+.12*n2(q.xy*9.+q.z*7.); }
  vec3 tint=mix(vec3(1.),vec3(1.28,1.12,1.10),isN); if(isN>.5){ tint=mix(tint,vec3(1.45,1.50,1.42),smoothstep(-.33,-.37,q.y)); rd=1.; tint*=1.-.45*smoothstep(.34,.42,q.y); }        // 손톱 끝은 하얗게, 뿌리는 어둡게
  float ao=clamp(.30+hand(p+n*.16)/.16*.70,0.,1.);
  vec3 bl=vec3(0.,.14,0.)-p; float bd=dot(bl,bl); vec3 c=skin(q,n,v,normalize(bl),vec3(1.,.20,.09)*uBtn*.55/(bd+.12),rd);          // 버튼의 붉은 빛
  c+=skin(q,n,v,normalize(vec3(-.70,.50,.50)),vec3(.72,.80,.92)*.80,rd);                                                          // 앞에서 비추는 달빛 (손 모양이 또렷하게)
  c+=skin(q,n,v,normalize(vec3(.55,.40,-.75)),vec3(.36,.62,.95)*1.5,rd); c+=vec3(.80,.55,.45)*vec3(.050,.060,.078);
  c=c*tint*ao; if(isN>.5) c+=vec3(.7,.82,1.)*pow(max(dot(reflect(d,n),normalize(vec3(-.55,.55,.62))),0.),24.)*.55;
  return c+vec3(.22,.38,.56)*pow(1.-max(dot(n,v),0.),3.)*.26*ao; }
void main(){ vec2 uv=screen(); vec3 f=normalize(uTgt-uCam),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f),o=uCam,d=normalize(f+(uv.x*r+uv.y*u)*uFov); float px=2./min(uRes.x,uRes.y)*uFov;
  float tf=d.y<0.?-o.y/d.y:1e4,t=.02,m=0.,mm; 
  for(int i=0;i<70;i++){ vec3 p=o+d*t; float a=hand(p)*.88,b=bt(p,mm); float s=min(a,b); if(s<max(.0006,px*t*.5)){ m=a<b?3.:mm; break; } t+=s; if(t>min(tf,16.)) break; }
  vec3 col; float T=t;
  if(m<.5&&tf<60.){ T=tf; vec3 p=o+d*tf; float sh=1.; float ao=clamp(hand(p+vec3(0.,.02,0.))/1.1,0.,1.); ao=ao*ao*(3.-2.*ao);
    float R=length(p.xz); vec2 g=abs(fract(p.xz*3.2)-.5); float line=smoothstep(.485-px*tf*2.,.497,max(g.x,g.y))*exp(-tf*.35);
    float gr=fbm(p.xz*9.)*.5+.5*n2(p.xz*60.); col=vec3(.030,.038,.046)*(.6+.7*gr)*(.15+.85*ao)+vec3(.05,.06,.07)*line*(.2+.8*ao);
    col+=vec3(1.,.13,.05)*uBtn*(.020/(R*R+.02))*(.6+.6*gr)*.5;
    vec3 n=normalize(vec3((n2(p.xz*24.)-.5)*.05,1.,(n2(p.xz*24.+9.)-.5)*.05)),rr=reflect(d,n); float s=.03; vec3 rc=sky(rr); 
    for(int i=0;i<34;i++){ vec3 w=p+rr*s; float a=hand(w)*.9,b=bt(w,mm); if(min(a,b)<.004){ rc=a<b?lit(w,rr,s+tf,1.):(mm<1.5?vec3(1.,.10,.04)*uBtn*.9:vec3(.01)); break; } s+=min(a,b); if(s>9.) break; }
    float fr=.10+.75*pow(1.-max(dot(n,-d),0.),4.); col+=rc*fr*(.75+.4*gr);
  } else if(m>2.5) col=lit(o+d*t,d,t,1.);
  else if(m>.5){ vec3 p=o+d*t; vec2 e=vec2(.0015,0.); float z; vec3 n=normalize(vec3(bt(p+e.xyy,z)-bt(p-e.xyy,z),bt(p+e.yxy,z)-bt(p-e.yxy,z),bt(p+e.yyx,z)-bt(p-e.yyx,z)));
    vec3 v=-d,rr=reflect(d,n); float fr=pow(1.-max(dot(n,v),0.),4.); float ao=clamp(hand(p+vec3(0.,.02,0.))/.8,.12,1.);
    if(m<1.5) col=vec3(.75,.045,.018)*(.22+.55*uBtn+.4*max(n.y,0.)*ao)+vec3(.8,.9,1.)*(pow(max(dot(rr,normalize(vec3(-.35,.5,-.8))),0.),30.)*.8+fr*.25)*ao;
    else col=vec3(.014,.015,.017)+sky(rr)*(.12+fr)*ao+vec3(1.,.12,.05)*uBtn*.10*smoothstep(.16,.10,length(p.xz)); }
  else col=sky(d);
  // 구름과 안개: 높을수록 짙어서 손가락이 구름을 뚫고 나오는 것처럼 보임
  vec3 P=o+d*min(T,12.); float cl=fbm(P.xz*.55+vec2(uT*.10,0.)+P.y*.3); float h=smoothstep(3.3,6.4,P.y+cl*1.8-.6);
  vec3 fc=sky(d)*1.25+vec3(.035,.055,.075)*cl; col=mix(col,fc,clamp(h,0.,1.)*.94); col=mix(col,sky(d),1.-exp(-T*T*.006));
  // 버튼 불빛이 공기 중에 번짐
  float bb=dot(vec3(0.,.12,0.)-o,d); float bd=length(o+d*bb-vec3(0.,.12,0.)); if(bb<T+.2) col+=vec3(1.,.12,.05)*uBtn*.006/(bd*bd+.012);
  // 먼지
  for(int i=0;i<2;i++){ float s=i==0?5.:10.; vec2 g=uv*s+vec2(sin(uT*.3)*.5+uT*.12,uT*(.25+float(i)*.2)*(1.+uDust*4.)),c=floor(g),fr=fract(g)-.5-(h22(c)-.5)*.7; float k=h2(c+5.); col+=vec3(.6,.7,.8)*step(.80,k)*exp(-dot(fr,fr)*(i==0?420.:300.))*.30; }
  col*=1.-.22*dot(uv,uv)*.6; gl_FragColor=finish(col*uFade,1.); }
`,
  // 3막~: 유리 안쪽에서 본 화면
  glass: LEGEND_HAND_SDF + `
uniform float uShow,uCrack,uCrackA,uFlat,uPrintA,uPS,uScan,uDup,uDupA,uMin,uLock,uAlpha,uBack,uLight; uniform vec2 uPC,uHit;
// 깨진 유리: x=금까지 거리, yz=조각마다 다른 어긋남, w=중심 가까이 부서진 정도
vec4 shards(vec2 p){ float r=length(p),a=atan(p.y,p.x)/6.28318+.5; a+=(n2(p*2.3+4.)-.5)*.035; float N=13.;
  float x=a*N,i=floor(x),fr=x-i,j0=(h1(mod(i,N)+3.)-.5)*.6,j1=(h1(mod(i+1.,N)+3.)-.5)*.6; float id=i; if(fr<j0){ id=i-1.; } else if(fr>1.+j1){ id=i+1.; }
  float jl=(h1(mod(id,N)+3.)-.5)*.6,jr=(h1(mod(id+1.,N)+3.)-.5)*.6; float da=min(abs(x-id-jl),abs(id+1.+jr-x))/N*6.28318*r;
  float lr=log(r*4.+.35)*1.55+h1(mod(id,N)+11.)*1.3+(fr-.5)*.35*(h1(mod(id,N)+17.)-.5); float ri=floor(lr); float keep=step(.30,h1(mod(id,N)*3.1+ri*7.3)); float dr=min(fract(lr),1.-fract(lr))*r*.62+(1.-keep)*.2;
  float k=mod(id,N)*5.7+ri*2.3; vec2 of=(vec2(h1(k),h1(k+31.))-.5); return vec4(min(da,dr),of,smoothstep(.16,.03,r)); }
vec3 col2(float v){ return mix(vec3(.25,.85,1.),vec3(1.),v); }
void main(){ vec2 uv=screen(); vec2 cp=uv-uHit; vec4 sh=shards(cp*uFov); float cr=length(cp)*uFov,grow=step(cr,uCrack); vec2 off=sh.yz*.055*uCrackA*grow*smoothstep(1.8,.1,cr);
  vec2 w=uv+off; vec3 o=vec3(0.,0.,-2.2),d=normalize(vec3(w*uFov,2.2)); vec3 col=vec3(.004,.006,.010)+vec3(.012,.020,.030)*exp(-dot(uv,uv)*.8); float px=2./min(uRes.x,uRes.y)*uFov;
  vec3 g0=o+d*(2.2/d.z); vec2 pp=(g0.xy-uPC)/uPS;
  if(uShow>0.){ vec3 q0=loc(vec3(g0.xy,0.)); float c0=fing(q0);
    float edge=.0; if(c0<0.){                                                     // 유리에 눌린 부분: 지문이 하얗게 또렷
      float t=texture2D(uPrint,ptc(q0)).r; float dep=clamp(-c0/.16,0.,1.); float red=exp(-dep*7.); 
      vec3 k=mix(vec3(.50,.17,.11),vec3(.98,.74,.62),t*(.35+.65*dep)); k=mix(k,vec3(.80,.22,.14)*(.5+.5*t),red*.75); col=k*(.42+.55*uLight)*(1.-.25*length(g0.xy)); col+=vec3(.5,.6,.65)*t*dep*.10; col*=smoothstep(.78,.30,q0.y); }   // 손끝만 빛을 받고 아래 마디는 어둠에 묻힘 (기둥처럼 보이지 않게)
    else { float t=2.2/d.z,m=0.; for(int i=0;i<60;i++){ float s=fing(loc(o+d*t))*.9; if(s<max(.0008,px*t*.4)){ m=1.;break; } t+=s; if(t>14.) break; }
      if(m>.5){ vec3 p=o+d*t,q=loc(p),nl=fingN(q,.002),nn; float rd=ridge(q,nl,nn,0.); vec3 n=mat3(cross(uA,uZd),uA,uZd)*nn,v=-d;
        float near=exp(-p.z*1.05); vec3 c=skin(q,n,v,normalize(vec3(.15,.25,-1.)),vec3(1.,.93,.88)*(.95*near*uLight+.02),rd);
        c+=skin(q,n,v,normalize(vec3(-.8,.5,.35)),vec3(.35,.60,.90)*.95,rd)+skin(q,n,v,normalize(vec3(.9,-.2,.4)),vec3(.9,.30,.16)*.30,rd);
        col=mix(c,vec3(.006,.010,.016),1.-exp(-max(p.z-.2,0.)*.34)); col=mix(vec3(.004,.006,.010),col,smoothstep(.78,.30,q.y)); }
      col*=1.-.45*exp(-max(c0,0.)*16.)*uFlat; } }
  // 유리에 남은 지문
  float pa=0.; if(uPrintA>0.){ vec2 q=vec2(-pp.x,-pp.y)-vec2(0.,.02); vec2 tc=vec2(.5+q.x/1.12,.5+q.y/1.12); float el=length(q/vec2(.375,.47)); float body=smoothstep(1.03,.80,el+(fbm(q*7.)-.45)*.30)*(.72+.5*fbm(q*5.+3.));
    float t=texture2D(uPrint,tc).r; float sc=uScan<1.5?smoothstep(uScan,uScan-.02,.5-pp.y):1.; vec3 a=mix(vec3(.55,.62,.66),vec3(.10,.72,.95),sc*step(0.,uScan)); 
    vec3 c=a*smoothstep(.35,.75,t)*body*(.55+.65*sc*step(0.,uScan)); pa=smoothstep(.35,.75,t)*body;
    if(uDupA>0.){ vec2 q2=q+vec2(uDup,0.); vec2 t2=vec2(.5+q2.x/1.12,.5+q2.y/1.12); float el2=length(q2/vec2(.375,.47)); float b2=smoothstep(1.03,.80,el2+(fbm(q2*7.)-.45)*.30)*.95; float v=smoothstep(.35,.75,texture2D(uPrint,t2).r)*b2;
      c+=vec3(1.,.20,.10)*v*uDupA*1.0; pa=max(pa,v*uDupA); }
    c=mix(c,vec3(1.,.90,.84)*pa*1.25,uLock); col+=c*uPrintA*1.25;
    if(uScan>0.&&uScan<1.1) col+=vec3(.25,.85,1.)*exp(-abs(.5-pp.y-uScan)*90.)*smoothstep(.62,.5,abs(pp.x))*.9+vec3(.1,.5,.7)*exp(-max(uScan-(.5-pp.y),0.)*9.)*step(.5-pp.y,uScan)*smoothstep(.62,.5,abs(pp.x))*.16;
    // 특징점 표시
    if(uMin>0.) { vec2 prev=vec2(0.); for(int i=0;i<9;i++){ float k=float(i),an=k*2.4+.6,ra=.10+.028*k; vec2 c1=vec2(cos(an)*ra*.86,sin(an)*ra*1.12); float on=smoothstep(k/9.,k/9.+.05,uMin); vec2 e=pp-c1; float ap=2.2*px/uPS;
      float s=.026*(1.+2.*(1.-on)); float bx=max(abs(e.x),abs(e.y)); float fr=smoothstep(ap,0.,abs(bx-s))*step(s*.45,min(abs(e.x),abs(e.y))); float dt=smoothstep(.006+ap,.006,length(e));
      float ln=0.; if(i>0){ vec2 ba=prev-c1; float hh=clamp(dot(e,ba)/dot(ba,ba),0.,1.); ln=smoothstep(ap*.8,0.,length(e-ba*hh))*step(hh,on)*.45; } prev=c1; col+=mix(vec3(1.,.82,.35),vec3(1.),uLock)*(fr+dt+ln)*on*uPrintA*(1.-uBack); } }
  }
  // 금: 하얀 모서리 + 조각마다 다른 번들거림
  if(uCrackA>0.){ float wd=.0022+.0035*sh.w+px*.55; float l=smoothstep(wd,wd*.2,sh.x)*grow*smoothstep(uCrack,uCrack-.25,cr); float gl=grow*smoothstep(1.5,.2,cr)*pow(max(sh.y+.5,0.),4.)*.10;
    col=mix(col,col*.35,smoothstep(wd*4.,wd,sh.x)*grow*uCrackA*.6*(1.-uBack)); col+=(vec3(.86,.95,1.)*l*(.55+.6*h1(floor(cr*22.)+floor(sh.y*50.)))+vec3(.5,.65,.75)*gl*(1.-uBack)+vec3(.8,.9,1.)*sh.w*(.12+.5*step(.55,h2(floor(cp*90.))))*grow*.6)*uCrackA; pa=max(pa,l*uCrackA); }
  col*=1.-.10*dot(uv,uv); vec4 F=finish(col,1.); float a=mix(1.,clamp(max(pa*max(uPrintA,uCrackA),0.)*1.05,0.,1.),uAlpha); gl_FragColor=vec4(F.rgb*mix(1.,a,uAlpha),a); }
`,
});

// 지문 그림 (소리와 함께 룰렛 도는 동안 불러옴)
let legendPrintImg = null;
function legendHandPrep() {
  lgSound("legend_hand");
  if (!legendPrintImg) legendPrintImg = new Promise((ok) => {
    const s = document.createElement("script"); s.src = "assets/legend/print.js";
    s.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = window.LEGEND_PRINT; };
    s.onerror = () => { legendPrintImg = null; ok(null); };
    document.head.appendChild(s);
  });
  try { LEGEND_HAND.build(); } catch (e) { console.warn("[손가락] WebGL 준비 실패", e); LEGEND_HAND.gl = null; }
}
function legendHand() {
  legendHandPrep();
  const img = Promise.race([legendPrintImg, new Promise((r) => later(() => r(null), 2500))]);
  return Promise.all([img, lgWait("legend_hand")]).then(([im]) => new Promise((res) => {
    let ok = false;
    try { if (LEGEND_HAND.gl && im) { LEGEND_HAND.texture("uPrint", im); ok = LEGEND_HAND.ready(); } } catch (e) { console.warn("[손가락]", e); }
    handPlay(ok, res);
  }));
}
function handPlay(webgl, res) {
  const k = cineKit(), { at } = k, rb = btn.getBoundingClientRect(), cv = LEGEND_HAND.canvas;
  const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
  setHint(""); k.bars(); k.s("legend_hand");

  if (webgl) {
    cv.getAnimations().forEach((a) => a.cancel()); document.body.appendChild(cv);   // 끝나고 금이 잠깐 남아 있어야 해서 정리 목록에 넣지 않음
    handScene(now, { bx: rb.left + rb.width / 2, by: rb.top + rb.height / 2, br: rb.width / 2 });
  } else { const g = k.div("lg-plain hand"); g.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 20000, fill: "both" }); }

  at(1500, () => k.title("화면 앞에", 1500, "low lg-line"));
  at(3000, () => k.title("누가 있다", 1700, "low lg-line"));
  [700, 2500].forEach((ms) => at(ms, () => buzz([200])));
  at(4500, () => { if (webgl) $("#stage").style.visibility = "hidden"; });
  [6600, 7700, 8600, 9300, 9800].forEach((ms) => at(ms, () => buzz([40])));
  at(10900, () => buzz([700]));
  at(11900, () => k.title("화면 밖에서 버튼을 눌렀다", 2100, "low lg-line"));
  const pct = k.div("lg-pct"); pct.hidden = true;
  at(15300, () => { pct.hidden = false; const t0 = now(); (function tick() { const p = lgCl((now() - t0) / 1.9); if (p < 1) pct.textContent = trf("지문 대조 {n}%", { n: Math.floor(100 * (1 - Math.pow(1 - p, 2.2))) }); if (p < 1 && pct.isConnected) requestAnimationFrame(tick); })(); });
  at(17300, () => { pct.classList.add("ok"); pct.textContent = tr("일치율 100%"); buzz([200]); k.title("당신이다.", 1650, "lg-title lg-you"); });
  at(18600, () => { pct.remove(); if (webgl) k.barsOut(); });
  at(18750, () => {
    $("#stage").style.visibility = "";
    k.div("lg-dark cold").animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 1650, fill: "forwards" });   // 자막이 읽히도록 조금 늦게 밝아짐
  });
  at(18900, () => k.title("다음엔 손 씻고 누르세요", 1700, "low lg-line"));
  at(20400, () => {
    LEGEND_HAND.stop(); k.clean(); res();
    // "화면에 금이 갔다": 결과 화면 위에 금과 지문을 잠깐 남겼다가 걷음
    if (webgl) cv.animate([{ opacity: 1 }, { opacity: 1, offset: .65 }, { opacity: 0 }], { duration: 3400, fill: "forwards" }).finished.then(() => cv.remove(), () => {});
  });
}

function handScene(now, { bx, by, br }) {
  const m = Math.min(innerWidth, innerHeight) / 2, wide = innerWidth > innerHeight;
  const c0 = [(bx - innerWidth / 2) / m, -(by - innerHeight / 2) / m];
  const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  // 내려오는 손가락의 방향: uA=손목 쪽, uZd=손등 쪽
  const A = norm([.40, .88, -.14]), B = [-.86, 0, .51], dp = A[0] * B[0] + A[2] * B[2], Zd = norm(B.map((v, i) => v - A[i] * dp));   // 옆모습: 손톱·접힌 손가락이 같이 보이게
  const tilt = 34 * Math.PI / 180, GA = [0, -Math.cos(tilt), Math.sin(tilt)], GZ = [0, Math.sin(tilt), Math.cos(tilt)];
  const beat = (t) => [6.6, 7.7, 8.6, 9.3, 9.8].reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 6) : 0), 0);
  LEGEND_HAND.run(now, (t) => {
    if (t < 4.5) {                                                                     // 입김
      return ["fog", { uC: c0, uB1: lgKey(t, [[.6, 0], [1.6, 1], [2.4, .72], [4.2, .5]]), uB2: lgKey(t, [[2.4, 0], [3.4, 1], [4.4, .95]]), uDark: lgKey(t, [[0, 0], [.9, .52], [3.4, .68], [4.4, 1]]) }];
    }
    if (t < 10.9) {                                                                    // 강하
      const gap = t < 9.9 ? lgKey(t, [[4.4, 2.6], [6.2, 1.55], [8.2, .70], [9.9, .07]]) : .10 - .012 * lgSm(9.9, 10.9, t);
      const s = lgSm(4.4, 9.9, t), p = beat(t);
      const cam = wide ? [lgMix(-.7, -.30, s), lgMix(.30, .26, s), lgMix(4.4, 2.7, s)] : [lgMix(-.5, -.25, s), lgMix(.35, .30, s), lgMix(5.0, 2.9, s)];
      return ["wide", { uCam: [cam[0], cam[1], cam[2]], uTgt: [lgMix(.45, wide ? .30 : .38, s), lgMix(wide ? 1.7 : 2.0, wide ? .92 : 1.05, s), 0], uFov: wide ? .72 : .62, uPos: [-.03, .110 + gap + .205, 0], uA: A, uZd: Zd,
        uBtn: lgKey(t, [[4.4, .7], [9.9, 1.0]]) * (t > 9.95 ? 1 - .75 * lgSm(9.95, 10.5, t) : 1) + p * .35, uDust: lgSm(7, 9.9, t), uFade: lgSm(4.4, 5.3, t) * (t > 10.82 ? 0 : 1), uExp: 1.55, uC: [Math.sin(t * 60) * p * .004, Math.cos(t * 53) * p * .004] }];
    }
    // 유리 안쪽
    const s = t - 10.9, hit = Math.exp(-s * 5), out = lgSm(13.6, 15.0, t), an = lgSm(14.7, 15.5, t), back = lgSm(18.6, 19.5, t);
    const press = lgKey(t, [[10.9, .06], [11.02, .20], [13.4, .235]]);
    const ps = lgMix(lgMix(1, wide ? 1.12 : 1.22, an), (br / m) * 1.45, back);
    const pc = [lgMix(0, c0[0], back), lgMix(lgMix(0, .06, an), c0[1], back)];
    return ["glass", {
      uFov: lgMix(lgMix(wide ? .56 : .40, wide ? .52 : .36, lgSm(0, 2.6, s)) - .04 * hit, 1, lgSm(13.6, 15, t)), uC: [hit * .05 * Math.sin(t * 77), hit * .05 * Math.cos(t * 69)], uShow: t < 15.1 ? 1 : 0, uHit: [0, 0], uA: GA, uZd: GZ, uPos: [0, -.02 - out * .5, .505 - press + 5.5 * out * out], uFlat: 1 - out,
      uLight: lgKey(t, [[10.9, 1.35], [11.4, 1.0], [13.6, .92], [14.8, .5]]), uCrack: s < .02 ? 0 : .3 + 2.6 * (1 - Math.exp(-s * 9)) + .25 * lgSm(11.9, 12.1, t) + .3 * lgSm(12.9, 13.1, t),
      uCrackA: lgKey(t, [[14.6, 1], [15.4, .30], [18.6, .30], [19.5, .8]]), uPrintA: lgSm(13.6, 14.3, t) * lgKey(t, [[17.36, 1], [17.52, .16], [18.6, .16], [19.2, 1]]), uPS: ps, uPC: pc,
      uScan: t < 15.0 ? -1 : t < 16.1 ? lgMix(-.02, 1.05, (t - 15) / 1.1) : 2, uMin: lgCl((t - 15.4) / .9), uDup: t < 16.1 ? 1.4 : 1.4 * Math.pow(1 - lgSm(16.1, 17.3, t), 2), uDupA: lgSm(16.1, 16.4, t),
      uLock: lgSm(17.27, 17.36, t), uAlpha: lgSm(18.75, 19.1, t), uBack: back, uExp: 1.35 + (t > 17.3 ? .9 * Math.exp(-(t - 17.3) * 5) : 0),
    }];
  });
}
