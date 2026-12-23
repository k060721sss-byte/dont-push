// 레어 이벤트 17종 연출. 규모: 화면에 사건이 하나 터지고 조명도 바뀜, 3.5~5초
// 필요: low-kit.js, shows.js(SH_COMMON, SH_BUTTON3, shPlace, showPage)  ·  부르는 곳: events/rare.js
// k.free() = 하이라이트가 지나서 다시 눌러도 되는 때, revealNow() = 이름 공개
//   첫 프레임과 마지막 프레임은 진짜 화면과 같아야 이음새가 안 보임 (uN = 0이면 화면 그대로)

/* =========================================================
   장면 (WebGL)
   ========================================================= */
// ❄️ 눈: 화면이 겨울이 되고 패널·버튼 위에 쌓임
LOW.scenes.snow = SH_COMMON + `
uniform float uN,uAcc,uDrop,uWind;
float cap(float x,float w,float s){ float e=1.-pow(abs(x)/w,6.); return e<=0.?0.:e*(.65+.35*n2(vec2(x*7.+s,s))+.22*n2(vec2(x*23.,s))); }
vec4 pile(vec2 p,float base,float w,float h,float s){ float t=cap(p.x,w,s)*h; float y=p.y-base; float a=smoothstep(.006,-.004,y-t)*smoothstep(-.022,-.010,y+.02*n2(vec2(p.x*16.,s+3.))*step(.02,h)); float l=clamp(y/max(t,.001),0.,1.); vec3 c=mix(vec3(.60,.72,.92),vec3(1.),smoothstep(.0,.75,l)); c+=.25*step(.965,h2(floor(p*160.)))*l; return vec4(c,a*step(.004,h)); }
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float in1=pmask(uv),hy=uRes.y/min(uRes.x,uRes.y); vec2 q=(uv-uBt.xy)/uBt.z;
  float l=dot(pg,vec3(.3,.6,.1)); vec3 c=mix(vec3(l),pg,.62)*vec3(.70,.82,1.02); if(in1<.5){ c*=mix(.62,.95,smoothstep(-hy,hy,uv.y)); c+=vec3(.03,.05,.09)*fbm(uv*2.+vec2(uT*.2,uT*.1)); } c*=1.-.18*length(uv*.6);
  c+=vec3(.25,.45,.7)*.35*smoothstep(.75,1.25,length(uv/vec2(uRes.x/min(uRes.x,uRes.y),hy)))*fbm(uv*7.);       // 가장자리 성에
  float d=uDrop; vec2 pc=vec2((uPan.x+uPan.z)*.5,uPan.w); vec4 s=pile(uv-vec2(pc.x,0.),pc.y-d*d*6.,(uPan.z-uPan.x)*.5+.012,uAcc*.125,2.); s.a*=1.-smoothstep(.2,.5,d); c=mix(c,s.rgb,s.a);
  { float a=atan(q.x,q.y),r=length(q)+d*d*6.*step(0.,q.y); float th=cap(a,1.02,7.)*uAcc*.27; float y=r-.955; float m=smoothstep(.02,-.01,y-th)*smoothstep(-.10,-.05,y+.06*n2(vec2(a*9.,1.)))*step(.004,uAcc)*step(abs(a),1.02)*(1.-smoothstep(.2,.5,d)); float sh=clamp(y/max(th,.001),0.,1.); c=mix(c,mix(vec3(.62,.74,.94),vec3(1.),smoothstep(0.,.7,sh)),m); }
  vec4 f=pile(uv,-hy,9.,uAcc*.16,11.); c=mix(c,f.rgb,f.a);
  float fl=0.; for(int i=0;i<6;i++){ float z=float(i),sc=mix(17.,3.2,z/5.),sp=mix(.22,.95,z/5.); vec2 g=uv*sc+vec2((uT*uWind+sin(uT*.8+z)*.12)*sc*.6+z*7.,uT*sp*sc+z*3.); g.x+=.25*sin(g.y*.7+z); vec2 gi=floor(g),gf=fract(g)-.5-(vec2(h2(gi+1.+z),h2(gi+2.+z))-.5)*.6; float r=mix(.10,.17,h2(gi+5.)); float bl=mix(.05,.13,z/5.); fl+=step(mix(.62,.72,z/5.),h2(gi+z*9.))*smoothstep(r+bl,r-bl*.6,length(gf))*mix(.55,.85,z/5.); }
  c=mix(c,vec3(1.),clamp(fl,0.,1.)*.93); gl_FragColor=vec4(mix(pg,clamp(c,0.,1.),uN),1.); }
`;
// 🟩 매트릭스: 화면이 통째로 글자로 바뀜. uGl = 글자표 8x4
LOW.scenes.matrix = SH_COMMON + `
uniform sampler2D uGl; uniform float uSw,uSo,uCell;
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float mn=min(uRes.x,uRes.y),hy=uRes.y/mn; vec2 g=uv/uCell,gi=floor(g),gf=fract(g); vec2 cc=(gi+.5)*uCell; vec3 pc=page(cc); float in1=pmask(cc);
  float l=dot(pc,vec3(.5,.4,.1)); vec2 e=vec2(uCell,0.); float ed=length(vec2(dot(page(cc+e.xy)-page(cc-e.xy),vec3(.33)),dot(page(cc+e.yx)-page(cc-e.yx),vec3(.33)))); vec2 q=(cc-uBt.xy)/uBt.z; float rb=length(q);
  float col=h1(gi.x*1.7+3.),sp=mix(7.,17.,col),off=col*90.; float hd=(gi.y+uT*sp+off)/mix(16.,30.,h1(gi.x+9.)); float tr=fract(hd); float tail=pow(tr,3.2),head=smoothstep(.955,.985,tr);
  float ch=floor(h2(gi+floor(uT*mix(1.,7.,h2(gi+3.))+h2(gi)*9.))*31.99); vec2 a=(vec2(mod(ch,8.),floor(ch/8.))+vec2(gf.x,1.-gf.y))/vec2(8.,4.); float gl=texture2D(uGl,a).r;
  float body=in1*(.20+.95*ed)+smoothstep(1.,.96,rb)*(.55+.45*dot(q,vec2(-.4,.7)))+(1.-in1)*ed*.8; float br=tail*(.75-.35*in1)+body*(.75+.25*sin(uT*3.+gi.y*.6)); vec3 gr=mix(vec3(.02,.55,.14),vec3(.25,1.,.45),br); if(rb<1.) gr=mix(gr,vec3(1.,.28,.20)*1.05,.92);
  vec3 c=gr*gl*min(br*1.25,1.3)+vec3(.75,1.,.85)*gl*head; c+=vec3(.0,.055,.018)*(1.+tail)+ (rb<1.?vec3(.10,.0,.0):vec3(0.)); 
  float w=.09*(n2(vec2(gi.x*.9,1.))*3.); float on=step(uv.y+w,mix(-hy-.5,hy+.5,1.-uSw)+0.),ln=exp(-abs(uv.y+w-mix(-hy-.5,hy+.5,1.-uSw))*22.); on=1.-on; float off2=step(uv.y+w,mix(-hy-.5,hy+.5,1.-uSo)); float ln2=exp(-abs(uv.y+w-mix(-hy-.5,hy+.5,1.-uSo))*22.);
  vec3 o=mix(pg,c,on*off2); o+=vec3(.4,1.,.55)*(ln*step(.001,uSw)*step(uSw,.999)+ln2*step(.001,uSo)*step(uSo,.999))*.9; gl_FragColor=vec4(min(o,1.),1.); }
`;
// 🙃 세상 뒤집기: 화면이 두꺼운 판이었고, 뒤집으니 뒷면이 나옴. uBack = 뒷면 그림
LOW.scenes.flip = SH_COMMON + `
uniform sampler2D uBack; uniform vec2 uHx; uniform float uAx,uAy,uCam,uN,uLb;
void main(){ vec2 uv=screen(); if(uN<.001){ gl_FragColor=vec4(page(uv),1.); return; }
  float D=3.4; vec3 o=vec3(0.,0.,D+uCam),d=vec3(uv,-D); float ca=cos(uAx),sa=sin(uAx),cb=cos(uAy),sb=sin(uAy);
  o=vec3(o.x,ca*o.y+sa*o.z,-sa*o.y+ca*o.z); d=vec3(d.x,ca*d.y+sa*d.z,-sa*d.y+ca*d.z); o=vec3(cb*o.x-sb*o.z,o.y,sb*o.x+cb*o.z); d=vec3(cb*d.x-sb*d.z,d.y,sb*d.x+cb*d.z);
  float T=.075; vec3 h=vec3(uHx,T); vec3 c0=o+vec3(0.,0.,T); vec3 iv=1./d,t1=(-h-c0)*iv,t2=(h-c0)*iv,mn=min(t1,t2),mx=max(t1,t2); float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);
  vec2 v=uv*.55; vec3 bg=vec3(.085,.075,.095)*(1.3-.7*length(v))+vec3(.12,.08,.05)*exp(-dot(v-vec2(0.,.6),v-vec2(0.,.6))*2.2); bg+=(h2(floor(uv*90.))-.5)*.008;
  vec3 c=bg; if(tn<tf&&tf>0.){ vec3 p=c0+d*tn; vec3 n; vec3 al;
    if(mn.z>=mn.x&&mn.z>=mn.y){ if(d.z<0.){ n=vec3(0.,0.,1.); al=page(p.xy); al=al*al; } else { n=vec3(0.,0.,-1.); vec2 u=vec2(p.x,p.y)/uHx*.5+.5; al=texture2D(uBack,u).rgb; al=al*al; float lb=length((p.xy-uBt.xy)*vec2(1.,1.)-vec2(0.))/uBt.z; al+=vec3(1.,.25,.1)*uLb*exp(-lb*2.2)*.35; } }
    else { float s=mn.x>mn.y?p.y:p.x; n=mn.x>mn.y?vec3(-sign(d.x),0.,0.):vec3(0.,-sign(d.y),0.); al=mix(vec3(.52,.36,.20),vec3(.70,.52,.32),step(.5,fract(p.z*26.+.1*n2(vec2(s*6.,2.)))))*(.8+.3*n2(vec2(s*30.,p.z*60.))); al*=al; }
    n=vec3(cb*n.x+sb*n.z,n.y,-sb*n.x+cb*n.z); n=vec3(n.x,ca*n.y-sa*n.z,sa*n.y+ca*n.z); vec3 L=normalize(vec3(.15,.75,.95)); float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),30.); c=al*(.16+.95*df)+sp*.10; c=sqrt(clamp(c,0.,1.)); }
  vec3 pg=page(uv); gl_FragColor=vec4(mix(pg,c,uN),1.); }
`;
// 💣 폭발 3초 전: 붉은 경광등이 돌고 심지가 타들어 감. uFu = 심지 점들
LOW.scenes.bomb = SH_COMMON + `
uniform float uN,uBl,uRot,uSpk,uHt; uniform vec2 uKp; uniform vec3 uFu[16];   // uKp = 불꽃 자리
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float in1=pmask(uv),mn=min(uRes.x,uRes.y),hy=uRes.y/mn; vec3 n=bump(uv); vec3 lit=vec3(.10,.085,.095); float sp=0.;
  vec2 bc=vec2(0.,hy+.10); vec2 d=uv-bc; float a=atan(d.x,-d.y); for(int i=0;i<2;i++){ float an=uRot+float(i)*3.14159; float fc=cos(an),x=sin(an)*1.9; float w=exp(-pow((a-x)/.36,2.))*smoothstep(-.1,.5,fc); lit+=vec3(1.7,.10,.05)*w*(1.15-.25*length(d)); sp+=w*.0; }
  lit+=vec3(.30,.02,.01)*(.6+.4*sin(uRot*2.)); vec3 bg=in1>.5?pg*pg:pg*pg*.55; vec3 c=bg*lit*1.25+pg*lit*.12;
  vec2 q=(uv-uBt.xy)/uBt.z; c+=vec3(1.,.14,.02)*uHt*smoothstep(1.,.2,length(q))*step(length(q),1.)*.55;
  // 심지
  float bd=9.,bs=0.; vec2 tg=vec2(0.,1.); if(length(q-vec2(.95,1.25))<1.7) for(int i=0;i<15;i++){ vec2 p=uFu[i].xy,e=uFu[i+1].xy-p; float h=clamp(dot(uv-p,e)/dot(e,e),0.,1.),dd=length(uv-p-e*h); if(dd<bd){ bd=dd; bs=(float(i)+h)/15.; tg=normalize(e); } }
  vec2 k=uKp;
  vec2 r=uv-k; float dk=length(r); vec3 lc=vec3(1.,.72,.34)*uSpk*(1.+.35*sin(uT*71.)+.25*sin(uT*113.)); vec3 lp=vec3(k,.16); c+=(bg*1.4+pg*.1)*lamp(uv,n,lp,lc*1.9)+gloss(uv,n,lp)*lc*.9;
  float w=.019; float sh=smoothstep(w*2.2,w*.3,length(vec2(bd,0.))); c*=1.-.45*sh*step(bs,uBl); if(bs<uBl+.004){ float v=clamp(bd/w,0.,1.); float z=sqrt(1.-v*v); float tw=.5+.5*sin(bs*150.+(bd/w)*2.2*sign(dot(uv-k,vec2(-tg.y,tg.x)))); vec3 cd=mix(vec3(.28,.20,.13),vec3(.72,.58,.40),tw)*(.18+.55*z)*(lit+lc*exp(-dk*5.)*2.+.12); cd=mix(cd,vec3(1.,.35,.06)*1.4,smoothstep(.06,.0,uBl-bs)*step(.01,uSpk)); c=mix(c,cd,smoothstep(w,w*.82,bd)); }
  if(uSpk>.01&&dk<1.1){ float an=atan(r.y,r.x); float st=0.; for(int i=0;i<3;i++){ float f=float(i); float seed=floor(uT*26.+f*.33); float cell=floor(an*5.+h1(seed)*20.); float len=.05+.20*h1(cell+seed*3.); float aw=abs(fract(an*5.+h1(seed)*20.)-.5); st+=smoothstep(.5,.0,aw*(1.+dk*30.))*smoothstep(len,len*.2,dk)*step(.45,h1(cell*2.+seed)); } c+=(vec3(1.,.75,.35)*st*1.5+vec3(1.,.9,.7)*.0011/(dk*dk+.0004)+vec3(1.,.45,.12)*exp(-dk*11.)*.7)*uSpk;
    float sm=fbm(vec2(r.x*7.,r.y*5.-uT*2.4))*smoothstep(.0,.12,r.y)*exp(-r.y*3.)*exp(-pow(r.x/(.05+r.y*.35),2.)); c=mix(c,vec3(.34,.28,.27)*(.5+lit*.4),clamp(sm*1.0,0.,.6)); }
  c=1.-exp(-c*1.9); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014*uN; gl_FragColor=vec4(mix(pg,clamp(c,0.,1.),uN),1.); }
`;
// 🌗 색 반전: 버튼에서 퍼진 파동이 지나간 곳은 필름 네거티브가 됨
LOW.scenes.invert = SH_COMMON + `
uniform float uR1,uR2,uG;
void main(){ vec2 uv=screen(),q=uv-uBt.xy; float r=length(q),wob=.035*(fbm(vec2(atan(q.y,q.x)*2.,uT*1.6))-.5); vec2 n=q/max(r,.001); float a=r+wob-uR1,b=r+wob-uR2; float w1=exp(-a*a*110.)*step(.001,uR1),w2=exp(-b*b*110.)*step(.001,uR2); vec2 of=-n*(w1*sin(a*22.)+w2*sin(b*22.))*.07;
  float inv=step(a,0.)*step(0.,b)*step(.001,uR1); float ca=(w1+w2)*.020+inv*.0025; vec3 c=vec3(page(uv+of+n*ca).r,page(uv+of).g,page(uv+of-n*ca).b); 
  if(inv>.5){ vec3 g=1.-c; float l=dot(g,vec3(.3,.59,.11)); g=mix(vec3(l),g,1.12); g=pow(max(g,0.),vec3(1.12))*vec3(1.05,.97,.93)+vec3(.035,.012,.02); vec2 e=uv/vec2(uRes.x,uRes.y)*min(uRes.x,uRes.y); g+=(h2(floor(gl_FragCoord.xy/1.5)+floor(uT*18.))-.5)*.10*uG; float sc=step(.9965,h2(vec2(floor(uv.x*180.),floor(uT*9.))))*n2(vec2(uv.y*5.,floor(uT*9.))); g+=sc*.35*uG; g*=1.-.30*dot(e,e)*.6; g+=vec3(.20,.42,1.)*exp(-r/uBt.z*1.3)*.16*(1.+.3*sin(uT*9.)); c=g; }
  c+=vec3(.55,.75,1.)*(w1*1.1)+vec3(1.,.85,.6)*w2*1.1; gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
// 🛸 UFO 납치 미수: 작은 접시가 버튼을 들어 올리려다 지쳐 떨어짐
LOW.scenes.ufo = SH_COMMON + SH_BUTTON3 + `
uniform float uN,uBm,uA3,uHot,uSmk; uniform vec4 uSh2; uniform float uTi,uSq;   // uSh2 = 접시 x, y, 크기, 기울기
float dish(vec3 p){ float r=length(p.xz); vec2 a=vec2(r,p.y); float top=length(vec2(max(r-.55,0.),p.y+.02))-.0; float d=length(vec2(r/1.0,p.y/.26))-1.; d*=.24; d=min(d,length(p-vec3(0.,.10,0.))-.40); d=min(d,max(length(vec2(r-.42,p.y+.20))-.07,-1.)); return d; }
vec4 ship(vec2 uv,vec3 am){ vec2 q=(uv-uSh2.xy)/uSh2.z; float c=cos(uSh2.w),s=sin(uSh2.w); q=mat2(c,-s,s,c)*q; q.y/=uSq; if(dot(q,q)>1.5) return vec4(0.); float tl=.22; mat3 m=mat3(1.,0.,0.,0.,cos(tl),-sin(tl),0.,sin(tl),cos(tl)); vec3 o=m*vec3(q,2.4),d=m*vec3(0.,0.,-1.); float t=1.,h=1.; for(int i=0;i<30;i++){ h=dish(o+d*t); if(h<.004||t>4.) break; t+=h*.9; } if(h>.03) return vec4(0.);
  vec3 p=o+d*t; vec2 e=vec2(.006,0.); vec3 n=normalize(vec3(dish(p+e.xyy)-dish(p-e.xyy),dish(p+e.yxy)-dish(p-e.yxy),dish(p+e.yyx)-dish(p-e.yyx))); float r=length(p.xz),a=atan(p.z,p.x)+uT*2.2; vec3 L=normalize(vec3(-.4,.8,.5)); float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L-d)),0.),40.),fr=pow(1.-max(dot(n,-d),0.),3.);
  vec3 cl=vec3(.52,.56,.62)*(.8+.2*sin(r*60.)); vec3 em=vec3(0.); float dm=step(length(p-vec3(0.,.10,0.))-.41,0.)*step(.16,p.y); if(dm>.5){ cl=mix(vec3(.10,.45,.32),vec3(.35,.95,.70),.5+.5*n.y)*.6; em+=vec3(.2,1.,.6)*fr*.5; vec2 g=(p.xy-vec2(0.,.30))*vec2(1.,1.); float al=smoothstep(.13,.11,length(g*vec2(1.,.85)))*step(0.,p.z); cl=mix(cl,vec3(.45,.85,.25)*.55,al*.85); vec2 ey=vec2(abs(g.x)-.055,g.y-.0); float ye=smoothstep(.034,.026,length(ey*vec2(1.,.75))); cl*=1.-ye*al; }
  float bl=smoothstep(.055,.03,length(vec2(fract(a/6.2832*12.)-.5,(r-.80)*2.2))*.42)*step(r,.95)*step(dm,.5); vec3 lc=mix(vec3(.3,1.,.55),vec3(1.,.25,.1),uHot); float bi=.5+.5*sin(floor(a/6.2832*12.)*2.1+uT*14.); em+=lc*bl*(1.+2.2*bi); if(p.y<-.16&&r<.42) em+=mix(vec3(.6,1.,.75),vec3(1.,.5,.25),uHot)*1.5*uBm;
  vec3 c2=cl*(am+df*.95)+sp*.8+fr*.18+em; return vec4(c2,smoothstep(.03,.008,h)); }
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float in1=pmask(uv); vec3 n=bump(uv); vec3 bc=mix(vec3(.35,1.,.62),vec3(1.,.45,.25),uHot); vec3 lit=vec3(.115,.12,.20); vec2 s0=uSh2.xy-vec2(0.,uSh2.z*.2);
  float al=(s0.y-uv.y),L=s0.y-uBt.y+uBt.z*.8,w=mix(uSh2.z*.30,uBt.z*1.25,clamp(al/L,0.,1.)); float fl=.86+.14*sin(uT*47.)*uHot; float bx=uv.x-mix(s0.x,uBt.x,clamp(al/L,0.,1.)); float be=step(0.,al)*smoothstep(w,w*.80,abs(bx))*smoothstep(L*1.12,L*.95,al)*uBm*fl; float ring=.5+.5*sin(al*34.+uT*16.); 
  lit+=bc*be*(.85+.25*ring)*.9+lamp(uv,n,vec3(uSh2.xy,.35),bc*1.5*(.35+.65*uBm)); vec3 c=pg*pg*lit*1.4+pg*lit*.18+gloss(uv,n,vec3(uSh2.xy,.5))*bc*.5*(1.-uA3);
  vec2 qs=(uv-uP3.xy-vec2(.02,-.10))/uP3.z; c*=1.-.6*uA3*smoothstep(1.2,.6,length(qs)); vec4 b=btn3(uv,normalize(vec3((uSh2.xy-uP3.xy)*1.2,.75)),bc*1.25*(.4+.6*uBm)+vec3(.45,.45,.5),vec3(.20,.20,.28)); c=mix(c,b.rgb*1.15,b.a*uA3); 
  c+=bc*be*(.13+.10*ring); vec4 s=ship(uv,vec3(.20,.21,.28)); c=mix(c,s.rgb,s.a); c+=bc*exp(-length((uv-s0)/vec2(1.6,.8))*7.)*.35*(1.-s.a);
  if(uSmk>.01){ vec2 r=uv-uSh2.xy-vec2(0.,uSh2.z*.2); float f=fbm(vec2(r.x*6.+1.,r.y*4.-uT*2.2)); float dn=smoothstep(.0,.08,r.y)*exp(-r.y*2.2)*exp(-pow((r.x-(f-.5)*.3)/(.07+r.y*.4),2.))*smoothstep(.25,.7,f); c=mix(c,vec3(.17,.16,.18),clamp(dn*1.7,0.,.85)*uSmk); }
  c=1.-exp(-c*1.75); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014*uN; gl_FragColor=vec4(mix(texture2D(uFull,tx(uv)).rgb,clamp(c,0.,1.),uN),1.); }
`;
// 🚀 버튼 발사: 받침에서 불을 뿜으며 솟구쳤다가 떨어져 꽂힘
LOW.scenes.rocket = SH_COMMON + SH_BUTTON3 + `
uniform float uN,uFl,uSm,uSmT,uA3,uDst,uBurn; uniform vec2 uSk;
void main(){ vec2 uv=screen()+uSk; vec3 pg=page(uv),pg0=texture2D(uFull,tx(screen())).rgb; float in1=pmask(uv); vec3 n=bump(uv); vec3 fc=vec3(1.,.55,.18); vec2 e=uP3.xy-vec2(0.,uP3.z*.9); vec3 lit=vec3(.13,.135,.19); float fk=1.+.12*sin(uT*61.)+.1*sin(uT*37.); lit+=lamp(uv,vec3(0.,0.,1.),vec3(e,.22),fc*uFl*3.4*fk); vec3 c=pg*pg*lit*1.35+pg*lit*.22;
  vec2 bq=(uv-uBt.xy)/uBt.z; float hole=smoothstep(1.,.6,length(bq)); c+=fc*uFl*hole*exp(-length(uv-e)*2.)*.8*step(length(bq),1.); c*=1.-.45*uBurn*smoothstep(1.9,.9,length(bq))*(.5+.8*fbm(uv*9.));
  // 불기둥
  vec2 r=uv-e; r.y=-r.y; float L=uP3.z*(2.4+.5*sin(uT*53.))*min(uFl*1.4,1.3); if(uFl>.01&&r.y>-.05){ float k=r.y/L; float w=uP3.z*(.46*(1.-.55*k)+.10*sin(k*14.-uT*40.)*k); float nz=fbm(vec2(r.x*9.,r.y*5.-uT*13.)); float x=(r.x+(nz-.5)*.10*k)/w; float b=exp(-x*x*2.2)*smoothstep(1.05,.1,k+.45*(nz-.4))*smoothstep(-.05,.02,r.y); vec3 f=mix(vec3(1.,.26,.03),vec3(1.,.80,.36),smoothstep(.25,.85,b)); f=mix(f,vec3(.75,.88,1.),smoothstep(.35,.0,k)*smoothstep(.6,1.,b)); c+=f*b*3.*uFl; float dd=exp(-pow(x*2.6,2.))*(.5+.5*cos(k*26.))*smoothstep(1.,.2,k); c+=vec3(1.,.9,.7)*dd*uFl*.9; }
  vec4 b=btn3(uv,normalize(vec3(-.3,.8,.6)),vec3(1.15,1.12,1.1),vec3(.22,.21,.24)+fc*uFl*.10); vec3 bc=b.rgb+fc*uFl*.7*smoothstep(-.2,-1.,(uv.y-uP3.y)/uP3.z); c=mix(c,bc*1.1,b.a*uA3);
  // 연기: 아래로 깔려 옆으로 번짐
  if(uSm>.01){ vec2 g=uv-vec2(uBt.x,uBt.y-uBt.z*1.35); float sp=.25+1.25*(1.-exp(-uSmT*1.5)); vec2 q=g/vec2(sp,.22+.30*uSmT); float f=fbm(vec2(g.x*4.6/(.7+uSmT*.55),g.y*4.2-uSmT*.8)),f2=fbm(vec2(g.x*10./(.7+uSmT*.55),g.y*8.-uSmT*1.4)+7.); float d=smoothstep(1.15,.25,length(q)+(.5-f)*1.15); 
    vec2 t=uv-vec2(uBt.x,uBt.y); float tw=uBt.z*(.45+.25*uSmT)+.10*(f-.5); float tr=smoothstep(tw,tw*.2,abs(t.x+(f2-.5)*.25))*smoothstep(-.3,.1,t.y+.6)*smoothstep(uP3.y+.1,uP3.y-.5,uv.y)*smoothstep(.2,.65,f+.18); d=max(d,tr*uDst); d=clamp(d*1.3*uSm,0.,.97); float sh=.42+.75*smoothstep(.25,.8,f*.6+f2*.4+g.y*.35); vec3 sc=vec3(.80,.77,.74)*sh*.62+fc*uFl*exp(-length(uv-e)*1.9)*1.3; c=mix(c,sc,d); }
  c=1.-exp(-c*1.75); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012*uN; gl_FragColor=vec4(mix(pg0,clamp(c,0.,1.),uN),1.); }
`;
// 🔎 확대: 버튼 표면으로 끝없이 들어가면 그 안에 똑같은 화면이 또 있음. uS = 배율의 역수
LOW.scenes.zoom = SH_COMMON + `
uniform float uS,uS0,uLens; uniform vec2 uF,uN0,uHx;
float bumpn(vec2 p,float px){ float s=0.,a=1.,f=14.; for(int i=0;i<9;i++){ float vis=smoothstep(.55,.16,f*px)*smoothstep(.0012,.010,f*px); s+=a*vis*(n2(p*f+float(i)*3.7)-.5); f*=2.15; a*=.93; } return s; }
void main(){ vec2 uv=screen(); float mn=min(uRes.x,uRes.y),px=2./mn*uS; vec2 p=uF+(uv-uF)*uS; vec3 c=page(p); float m=smoothstep(.35,.10,uS)*step(length((p-uBt.xy)/uBt.z),1.);
  if(m>0.){ float e=px*2.5; vec2 k=p-uN0; float h=bumpn(k,px),hx=bumpn(k+vec2(e,0.),px),hy=bumpn(k+vec2(0.,e),px); vec3 n=normalize(vec3(-(vec2(hx,hy)-h)*1.6,1.)); vec3 L=normalize(vec3(-.55,.65,.62)); float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),26.); vec3 r=vec3(.80,.085,.035)*(.25+1.0*df)*(1.+.7*h)+sp*vec3(1.,.72,.62)*.55;
    // 긁힌 자국·먼지·반짝이
    vec2 sq=mat2(.8,.6,-.6,.8)*k/(uS*1.); float se=floor(log2(uS)*.9); r=sqrt(clamp(r,0.,1.)); c=mix(c,r,m); }
  // 그 안의 화면
  vec2 q=(p-uN0)/uS0; vec2 b=abs(q)-uHx; float d=max(b.x,b.y); float pw=px/uS0; if(uS<.4){ float sh=smoothstep(.55,0.,max(length(max(b+vec2(-.10,.12),0.)),0.)); c*=1.-.6*sh*step(0.,d); float fr=.10; if(d<fr&&d>0.){ float bv=d/fr; c=mix(vec3(.93,.90,.84),vec3(.42,.38,.34),bv)*(.75+.25*step(0.,q.y+q.x)); } if(d<=0.) c=page(q); }
  if(uLens>.001){ vec2 v=uv; float r=length(v)/(1.0+.9*(1.-uLens)); float hx=uRes.x/mn; float g=smoothstep(.97,.985,r); c*=1.-.35*smoothstep(.6,.97,r)*uLens; vec3 rim=vec3(.035)+vec3(.5,.52,.56)*exp(-pow((r-1.03)*38.,2.))*(.5+.5*v.y); c=mix(c,rim,g*uLens); c+=smoothstep(.12,.0,abs(length(v-vec2(-.1,.1))-.80))*smoothstep(.35,1.,dot(normalize(v+.0001),normalize(vec2(-.6,.75))))*.12*uLens*(1.-g); }
  gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
// 🌪️ 회오리: 깔때기가 패널을 집어삼켜 돌림
LOW.scenes.tornado = SH_COMMON + `
uniform float uN,uTx2,uTo,uPa,uHasP; uniform vec4 uPp; uniform vec3 uDb[14];   // uPp = 패널 x,y 이동, 크기, 옆으로 도는 각
float cx(float y){ return uTx2+.09*sin(y*2.6-uT*3.1)+.05*sin(y*5.1+uT*4.3); }
vec4 fun(vec2 uv,float side){ float hy=uRes.y/min(uRes.x,uRes.y),k=(uv.y+hy)/(2.*hy); float w=(.13+.62*pow(k,1.55))*uTo; float x=(uv.x-cx(uv.y))/w; if(abs(x)>1.25) return vec4(0.); float a=asin(clamp(x,-1.,1.))*side; float rot=uT*(7.5-4.*k); vec2 s=vec2(cos(a+rot),sin(a+rot)); float f=fbm(s*1.9+vec2(uv.y*3.2-uT*1.1,uv.y*1.3)),g=n2(s*5.5+vec2(uv.y*11.-uT*3.,3.)); float st=.5+.5*sin((a+rot)*3.+uv.y*17.+f*5.); float e=smoothstep(1.22+.10*(f-.5),.55,abs(x)); float d=e*(.46+.55*smoothstep(.25,.72,f)+.25*g*st); float l=.35+.5*smoothstep(1.,-1.,x)+.35*(f-.5); vec3 c=mix(vec3(.24,.24,.25),vec3(.74,.72,.68),clamp(l*.8+st*.15,0.,1.)); return vec4(c,clamp(d*(side>0.?.85:1.),0.,.96)); }
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float mn=min(uRes.x,uRes.y),hy=uRes.y/mn; vec2 pc=(uPan.xy+uPan.zw)*.5,hf=(uPan.zw-uPan.xy)*.5;
  vec2 sw=uv; float dx=uv.x-cx(uv.y); sw.x+=.05*exp(-dx*dx*3.)*sin(uv.y*9.-uT*14.)*uTo*uN; vec3 raw=page(sw); vec2 oc=abs(sw-pc)-hf-.02; vec3 bg=max(oc.x,oc.y)<0.?page(vec2(uPan.x-.06,sw.y)):raw; float cl=fbm(uv*vec2(1.4,2.6)+vec2(uT*.5,3.)); vec3 storm=bg*mix(vec3(.22,.25,.27),vec3(.56,.58,.50),smoothstep(hy,-hy,uv.y))*(.75+.5*cl); vec3 c=storm; float rn=smoothstep(.985,1.,n2(vec2(uv.x*90.+uv.y*26.,uv.y*5.+uT*42.)))*.22; c+=rn;
  vec4 b=fun(uv,-1.); c=mix(c,b.rgb*.72,b.a*uTo);
  // 패널 (옆으로 도는 판)
  { float cs=cos(uPp.w); vec2 q=(uv-pc-uPp.xy)/uPp.z; float per=1.+q.x*sin(uPp.w)*.28; q.x/=(abs(cs)<.03?.03:cs); q.y*=per; vec2 a=abs(q)-hf; if(max(a.x,a.y)<0.){ vec2 u=pc+q; float m=pmask(u); vec3 t=page(u); if(cs<0.){ vec2 g=abs(fract(q*vec2(3.,3.))-.5); t=vec3(.46,.44,.41)*(.9+.2*n2(vec2(q.x*4.,q.y*60.))); t*=1.-.35*step(.46,max(g.x,g.y)); m=1.; } t*=mix(1.,.55+.5*abs(cs),uN); t=mix(t,t*vec3(.80,.84,.84),uN); c=mix(c,t,m); } }
  vec4 fr=vec4(0.); for(int i=0;i<14;i++){ vec3 d=uDb[i]; if(abs(d.z)<.001) continue; vec2 q=(uv-d.xy)/abs(d.z); if(dot(q,q)>2.) continue; float a=uT*6.5+float(i)*2.; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q.x/=.35+.65*abs(sin(a*1.3)); float m=step(max(abs(q.x),abs(q.y)),1.); vec3 k=mod(float(i),3.)<.5?vec3(.96,.76,.17):mod(float(i),3.)<1.5?vec3(.12):vec3(.90,.88,.82); if(d.z<0.) c=mix(c,k,m); else fr=mix(fr,vec4(k,1.),m); }
  vec4 f=fun(uv,1.); c=mix(c,f.rgb,f.a*uTo*mix(.62,.9,smoothstep(.2,-.6,uv.y)));
  c=mix(c,fr.rgb,fr.a);
  if(uv.y<.5-hy){ vec2 g=vec2((uv.x-cx(-hy))/(.55*uTo+.01),(uv.y+hy)/.34); float d=smoothstep(1.2,.1,length(g)+(.5-fbm(uv*5.+vec2(uT*2.2,-uT)))*1.1)*uTo; c=mix(c,vec3(.60,.56,.50)*(.7+.5*fbm(uv*8.-uT)),clamp(d,0.,.9)); }
  gl_FragColor=vec4(mix(pg,clamp(c,0.,1.),uN),1.); }
`;
// 👻 유령: 반투명한 천이 화면을 지나가다 당신을 봄
LOW.scenes.ghost = SH_COMMON + `
uniform float uN,uAl,uEye,uSq2; uniform vec4 uG4; uniform vec2 uLk2;      // uG4 = x, y, 크기, 기울기
vec2 gho(vec2 p){ p.y/=uSq2; float hem=.10*sin(p.x*7.+uT*5.)+.05*sin(p.x*13.-uT*7.); float r=length(p-vec2(0.,.30)); float hd=r-.62; float w=.62+.16*smoothstep(.3,-1.,p.y)+.05*sin(p.y*7.+uT*4.); float bd=max(abs(p.x)-w,max(p.y-.30,-1.05+hem-p.y)); float d=min(hd,bd); vec2 a=vec2(abs(p.x)-.74-.05*sin(uT*4.),p.y+.02-.10*sin(uT*4.+sign(p.x))); a=mat2(.8,.6,-.6,.8)*a; float h=length(a/vec2(.30,.15))-1.; h*=.15; float k=.12,m=clamp(.5+.5*(h-d)/k,0.,1.); return vec2(mix(h,d,m)-k*m*(1.-m),hem); }
void main(){ vec2 uv=screen(); vec3 pg0=page(uv); vec2 q=(uv-uG4.xy)/uG4.z; float c0=cos(uG4.w),s0=sin(uG4.w); q=mat2(c0,-s0,s0,c0)*q; float d=gho(q).x; float px=2./min(uRes.x,uRes.y)/uG4.z; float m=smoothstep(px*2.,-px*2.,d)*uAl;
  float th=clamp(-d/.5,0.,1.); vec2 dg=vec2(gho(q+vec2(.03,0.)).x,gho(q+vec2(0.,.03)).x)-d; float fold=sin(q.x*11.+1.6*sin(q.y*3.+uT*2.)+uT*1.6)*smoothstep(.45,-.7,q.y); vec3 n=normalize(vec3(dg/.03*(1.-th)*1.6+vec2(cos(q.x*11.+uT*1.6)*.42*smoothstep(.45,-.7,q.y),0.),1.)); 
  vec2 rf=uv+m*vec2(.010*sin(uv.y*21.+uT*3.),.008*sin(uv.x*17.-uT*2.4)); vec3 pg=page(rf); vec3 bn=bump(uv); vec3 gl=vec3(.52,.80,1.); vec3 lp=vec3(uG4.xy,.42); vec3 lit=vec3(.085,.095,.17)+lamp(uv,bn,lp,gl*.80*uAl); float mist=fbm(uv*2.1+vec2(uT*.22,-uT*.1)); float hy=uRes.y/min(uRes.x,uRes.y); vec3 c=pg*pg*lit*1.4+pg*lit*.22+gloss(uv,bn,lp)*gl*.35*uAl; c+=vec3(.16,.22,.36)*mist*mist*smoothstep(.5,-hy,uv.y)*.9;
  c+=gl*exp(-max(d,0.)*4.2)*.20*uAl*(1.-m);
  if(m>.001){ float rim=pow(1.-th,2.6); vec3 g=gl*(.16+.62*rim)+vec3(.85,.95,1.)*(.17+.16*fold)*(.35+.65*smoothstep(-1.,.7,q.y)); g+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.5,.7,.6))),0.),14.)*.30; float fa=smoothstep(-1.1,-.35,q.y); 
    vec2 e=vec2(abs(q.x-uLk2.x)-.21,q.y-.36-uLk2.y); float es=mix(.095,.150,uEye); float ey=smoothstep(.02,-.02,length(e/vec2(.85,1.25))-es); float gt=smoothstep(.02,-.01,length(e-vec2(-.03,.05))-.030-.02*uEye); float mo=smoothstep(.02,-.02,length((q-vec2(uLk2.x,.07+uLk2.y))/vec2(1.,1.+.5*uEye))-mix(.055,.115,uEye)); g=mix(g,vec3(.02,.03,.08),max(ey,mo)*.95); g+=gt*.95+vec3(1.,.45,.55)*smoothstep(.10,.02,length((vec2(abs(q.x-uLk2.x)-.36,q.y-.17-uLk2.y))/vec2(1.3,.8)))*.22; c=mix(c,c*.30+g*1.35,m*mix(.42,1.,fa)); }
  c=1.-exp(-c*1.75); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014*uN; gl_FragColor=vec4(mix(pg0,clamp(c,0.,1.),uN),1.); }
`;
// 🐟 수족관: 물이 차오르고 물고기가 지나감. uFi = 물고기 x, y, 크기(+오른쪽/-왼쪽), 종류
LOW.scenes.water = SH_COMMON + SH_BUTTON3 + `
uniform float uLv,uA3,uN; uniform vec4 uFi[7]; uniform vec4 uBb[12];
float wav(float x){ return .030*sin(x*5.+uT*3.4)+.018*sin(x*11.-uT*4.7)+.010*sin(x*23.+uT*6.); }
float caus(vec2 p){ p*=3.4; vec2 w=vec2(n2(p*.8+uT*.5),n2(p*.8+9.-uT*.45)); float a=1.-abs(2.*n2(p+w*1.7+uT*.35)-1.),b=1.-abs(2.*n2(p*1.35-w*1.5-uT*.30+4.)-1.); return pow(min(a,b),5.)*2.1+pow(a*b,9.)*1.4; }
vec4 fish(vec2 uv,vec4 f){ float s=abs(f.z); vec2 q=(uv-f.xy)/s; q.x*=sign(f.z); if(abs(q.x)>1.5||abs(q.y)>1.) return vec4(0.); float ph=uT*9.+f.w*3.; q.y+=.07*sin(q.x*2.6-ph)*(1.-q.x)*.6; float bh=f.w<.5?.52:f.w<1.5?.34:f.w<2.5?.60:.26; float x=q.x/.86; float bd=abs(q.y)-bh*sqrt(max(0.,1.-x*x))*(1.-.28*smoothstep(.2,-1.,x)); if(abs(x)>1.) bd=1.;
  float tx=(-q.x-.70)/.52; float sw=.16*sin(ph-2.); float tl=(tx>0.&&tx<1.)?abs(q.y-sw*tx)-(.07+.40*tx-.18*tx*tx*(1.-abs(q.y-sw*tx)*1.6)):1.; float fx=(q.x+.32)/.62; float fn=(fx>0.&&fx<1.)?abs(q.y-0.)-bh*1.0-.20*sin(fx*3.1416)*(1.-.3*fx):1.; 
  float d=min(bd,min(tl,fn)); float px=2.5/min(uRes.x,uRes.y)/s; float a=smoothstep(px,-px,d*.8); if(a<.01) return vec4(0.);
  vec3 c1,c2; float st; if(f.w<.5){ c1=vec3(1.,.42,.06); c2=vec3(1.,.97,.92); st=smoothstep(.10,.07,min(abs(x-.38),min(abs(x+.12),abs(x+.62)))); } else if(f.w<1.5){ c1=vec3(.10,.38,.98); c2=vec3(1.,.85,.12); st=smoothstep(.05,-.05,q.y+.10*sin(x*3.))+step(1.,-x*1.08); } else if(f.w<2.5){ c1=vec3(1.,.84,.16); c2=vec3(.08,.09,.14); st=smoothstep(.09,.06,min(abs(x-.45),abs(x+.02))); } else { c1=vec3(.78,.86,.92); c2=vec3(.95,.24,.30); st=smoothstep(.09,.05,abs(q.y)); }
  vec3 c=mix(c1,c2,clamp(st,0.,1.)); if(bd>0.) c=mix(c,c1*.75,.55)*(.75+.25*sin((q.x*8.+abs(q.y)*20.))); float z=clamp(-bd/bh,0.,1.); vec3 n=normalize(vec3(x*.6,q.y/bh,.35+z)); float df=max(dot(n,normalize(vec3(.2,.8,.5))),0.); c*=.38+.80*df; if(bd<0.){ float sc=sin(q.x*42.+sin(q.y*42.)*1.2)*sin(q.y*42.); c+=pow(max(dot(n,normalize(vec3(.1,.75,.65))),0.),16.)*.5+sc*.035; vec2 g=q-vec2(.18,-.04); c*=1.-.35*smoothstep(.03,.0,abs(length(g*vec2(1.,.8))-.20)-.004)*step(0.,g.x); }
  c*=.45+.55*smoothstep(0.,-.05,d); vec2 e=q-vec2(.52,.08*bh/.4); float el=length(e); c=mix(c,vec3(1.),smoothstep(.095,.08,el)); c=mix(c,vec3(.02),smoothstep(.062,.05,el)); c+=smoothstep(.026,.016,length(e-vec2(.018,.022))); return vec4(c,a); }
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float hy=uRes.y/min(uRes.x,uRes.y); float sf=uLv+wav(uv.x),y=uv.y-sf; float px=2./min(uRes.x,uRes.y); vec3 full=texture2D(uFull,tx(uv)).rgb;
  float dp=max(-y,0.),up=step(0.,y),cs=y>0.?0.:caus(uv*vec2(1.,1.2)); vec4 b=btn3(uv,normalize(mix(vec3(-.1,.9,.45),vec3(-.3,.8,.6),up)),mix((vec3(.75,1.05,1.1)+cs*.7)*(.5+.6*exp(-dp*.6)),vec3(1.1),up),mix(vec3(.08,.20,.28),vec3(.35),up));
  if(y>0.){ vec3 c=pg; c*=1.-.25*exp(-y*16.); c=mix(c,sqrt(clamp(b.rgb*1.2,0.,1.)),b.a*uA3); c=mix(c,vec3(.95,1.,1.),smoothstep(px*3.,0.,y)*.8); gl_FragColor=vec4(mix(full,c,uN),1.); return; }
  vec2 rf=uv+vec2(.011*sin(uv.y*13.+uT*2.6),.008*sin(uv.x*11.+uT*2.1))*smoothstep(0.,.2,dp); vec3 p2=page(rf); float in1=pmask(rf); vec3 ab=exp(-vec3(1.6,.60,.30)*(.30+dp*.80)); float ray=pow(n2(vec2(uv.x*3.+uv.y*.8,uT*.4))*.62+n2(vec2(uv.x*7.+uv.y*1.9,uT*.6+5.))*.30,2.)*exp(-dp*.9); vec3 c=p2*p2*ab*.86; c+=ab*cs*(in1*.32+.16)*exp(-dp*.55); c+=vec3(.006,.05,.11)*(1.-exp(-dp*1.1))+vec3(.35,.75,.85)*ray*.42;
  vec2 bs=(uv-uP3.xy-vec2(.02,-.09))/uP3.z; c*=1.-.55*uA3*smoothstep(1.15,.7,length(bs)); c=mix(c,b.rgb*mix(vec3(1.),ab,.35),b.a*uA3);
  vec4 fi=vec4(0.); for(int i=0;i<7;i++){ vec4 k=uFi[i]; vec2 q=abs(uv-k.xy)/max(abs(k.z),.001); if(abs(k.z)>.002&&q.x<1.35&&q.y<.8) fi=k; }   // 픽셀마다 물고기는 한 마리만 그림
  if(abs(fi.z)>.002){ vec4 f=fish(uv,fi); c=mix(c,f.rgb*f.rgb*(mix(vec3(1.),ab,.55)*1.25+cs*.22),f.a); }
  vec3 bb=vec3(0.); for(int i=0;i<12;i++){ vec3 k=uBb[i].xyz; vec2 q=uv-k.xy; if(dot(q,q)<k.z*k.z) bb=k; }
  if(bb.z>.002){ vec2 q=(uv-bb.xy)/bb.z; float r=length(q),fr=pow(r,4.); c=mix(c,c*1.18+vec3(.6,.9,1.)*fr*.75,.85*smoothstep(1.,.9,r)); c+=smoothstep(.26,.14,length(q-vec2(-.38,.42))); }
  c=sqrt(clamp(1.-exp(-c*1.55),0.,1.)); c+=vec3(.8,1.,1.)*(smoothstep(px*4.,0.,dp)*.75+exp(-dp*34.)*.20); gl_FragColor=vec4(clamp(c,0.,1.),1.); }
`;
// ✨ 순간이동: 버튼이 빛 조각으로 흩어졌다 다른 곳에서 다시 모임. uTe = 버튼 x, y, 흩어진 정도, 방향
LOW.scenes.tele = SH_COMMON + `
uniform sampler2D uFull; uniform float uN; uniform vec4 uTe; uniform vec3 uFz[4]; uniform float uRo;
void main(){ vec2 uv=screen(); vec3 pg0=texture2D(uFull,clamp(tx(uv),0.,1.)).rgb,pg=page(uv); vec3 bc=vec3(.35,.85,1.); vec3 lit=vec3(.115,.12,.20); vec3 fx=vec3(0.); 
  for(int i=0;i<4;i++){ vec3 f=uFz[i]; if(f.z<.004) continue; vec2 d=uv-f.xy; float r=length(d); lit+=bc*f.z*.85/(1.+r*r*6.); float R=(1.-f.z)*1.15+.06; fx+=bc*(exp(-pow((r-R)*16.,2.))*f.z*f.z*.85+exp(-r*9.)*f.z*f.z*1.4); float cl=exp(-pow(d.x/(uBt.z*(.25+.75*f.z)),2.)*2.)*f.z*f.z; fx+=bc*cl*.38*(.7+.5*sin(uv.y*70.+uT*30.)); }
  vec3 c=pg*pg*lit*1.35+pg*lit*.25;
  // 버튼: 네모 조각으로 나눠 조각마다 다른 때에 떠오르며 사라짐
  float cs=uBt.z*.115; vec2 hit=vec2(0.); vec3 bcx=vec3(0.); float ba=0.; float dz=uTe.z;
  if(dz<=.001){ vec2 q=(uv-uTe.xy)/uBt.z; float cr=cos(uRo),sr=sin(uRo); q=mat2(cr,-sr,sr,cr)*q; if(length(q)<1.){ vec3 t=texture2D(uFull,tx(uBt.xy+q*uBt.z*.995)).rgb; bcx=t*t*(lit*.6+.85); ba=smoothstep(1.,.985,length(q)); } vec2 sq=q-vec2(.05,-.09); if(ba<.5&&length(sq)<1.) c*=.45; }
  else for(int j=0;j<7;j++){ float up=float(j)*cs*1.35; vec2 p=uv-uTe.xy; vec2 g0=vec2(p.x,p.y-up*uTe.w); vec2 gi=floor(g0/cs); float h=h2(gi+3.7),k=clamp(dz*1.9-h*.9-.12*(gi.y*cs/uBt.z+1.)*.5,0.,1.); float lift=k*k*7.*cs*1.35*(.6+.8*h2(gi+9.)); vec2 cc=(gi+.5)*cs; vec2 ps=cc+vec2((h2(gi+5.)-.5)*k*.18,lift*uTe.w); vec2 l=(p-ps)/cs; float sz=.5*(1.-k*.85); if(max(abs(l.x),abs(l.y))<sz&&k<.99){ vec2 q=(cc+l*cs*(k<.02?1.:1.))/uBt.z; if(length(q)<1.){ vec3 t=texture2D(uFull,tx(uBt.xy+q*uBt.z*.995)).rgb; bcx=mix(t*t*(lit*.6+.75),bc*2.4,smoothstep(0.,.55,k)); ba=1.-smoothstep(.7,1.,k); } } }
  c=mix(c,bcx,ba); c+=fx; c=1.-exp(-c*1.8); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012*uN; gl_FragColor=vec4(mix(pg0,clamp(c,0.,1.),uN),1.); }
`;
// 📸 파파라치: 어둠 속 카메라들이 터뜨리는 플래시. uFs = x, y, 세기
LOW.scenes.flash = SH_COMMON + `
uniform float uN; uniform vec3 uFs[7];
void main(){ vec2 uv=screen(); vec3 pg=page(uv); float in1=pmask(uv); vec3 n=bump(uv); vec3 lit=vec3(.050,.055,.095); vec3 sp=vec3(0.),fx=vec3(0.); vec2 q=(uv-uBt.xy)/uBt.z;
  for(int i=0;i<7;i++){ vec3 f=uFs[i]; vec2 d=uv-f.xy; float r=length(d); fx+=vec3(.10,.12,.17)*smoothstep(.052,.045,abs(r-.0)-.0)*step(r,.05)*.35; fx+=vec3(.5,.6,.8)*smoothstep(.010,.0,length(d-vec2(-.015,.018)))*.5;
    if(f.z<.004) continue; vec3 lp=vec3(f.xy,.42); vec2 off=(uv-f.xy)*.17; float sh=smoothstep(.98,1.03,length((uv-off-uBt.xy)/(uBt.z*1.02))); sh=mix(1.,sh,step(1.,length(q)))*.85+.15; lit+=lamp(uv,n,lp,vec3(1.,1.02,1.1)*f.z*2.3)*sh; sp+=gloss(uv,n,vec3(f.xy,1.1))*f.z*3.; 
    float a=atan(d.y,d.x); float st=pow(abs(cos(a*3.+float(i))),40.)+pow(abs(cos(a*3.+float(i)+.52)),90.)*.6; fx+=vec3(.92,.96,1.)*f.z*(.010/(r*r+.0025)+st*.09/(r+.05)+exp(-r*3.4)*.75); vec2 g=uv+(f.xy)*.45; fx+=vec3(.25,.55,.35)*f.z*smoothstep(.13,.12,length(g))*.10; g=uv+f.xy*.18; fx+=vec3(.5,.35,.2)*f.z*smoothstep(.07,.065,length(g))*.14; }
  vec3 c=pg*pg*lit*1.35+pg*lit*.12+sp*.7+fx; c=1.-exp(-c*1.6); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.016*uN; gl_FragColor=vec4(mix(pg,clamp(c,0.,1.),uN),1.); }
`;
// 💓 심장 박동: 버튼 속에서 빛이 뛰고, 심전도가 지나가다 마지막에 하트를 그림
LOW.scenes.heart = SH_COMMON + `
uniform float uN,uB2,uX2,uHe,uFr; 
float ecg(float x){ float p=fract(x)-.5; return .035*exp(-pow((p+.17)/.030,2.))-.05*exp(-pow((p+.035)/.010,2.))+.30*exp(-pow(p/.013,2.))-.10*exp(-pow((p-.036)/.013,2.))+.065*exp(-pow((p-.18)/.042,2.)); }
// 하트 선까지의 거리: 위쪽 원 두 개 + 아래 꼭짓점으로 모이는 접선 두 개
float hrt(vec2 p){ p.x=abs(p.x); vec2 v=p-vec2(.5,.35); float l=length(v),d=min(length(p-vec2(0.,.6022)),1e3); if(dot(v,vec2(.5846,.8113))>-.1561*l) d=min(d,abs(l-.56)); vec2 a=vec2(0.,-.95),b=vec2(.8977,-.0442)-a; float t=clamp(dot(p-a,b)/dot(b,b),0.,1.); return min(d,length(p-a-b*t)); }
void main(){ vec2 uv=screen(); vec3 pg0=page(uv); vec2 q=(uv-uBt.xy)/uBt.z; float r=length(q); float bl=.13*uB2*smoothstep(1.7,.0,r); vec2 p2=uv-(uv-uBt.xy)*bl; vec3 pg=page(p2); float in1=pmask(p2); vec2 qb=(p2-uBt.xy)/uBt.z; float rb=length(qb);
  vec3 lit=vec3(.085,.05,.07)+vec3(1.,.13,.09)*uB2*1.05/(1.+r*r*.75); vec3 c=pg*pg*lit*1.4+pg*lit*.22;
  if(rb<1.){ float a=atan(qb.y,qb.x); vec2 w=qb*2.4+.35*vec2(fbm(qb*3.),fbm(qb*3.+5.)); float v1=abs(n2(w*1.2+3.)-.5),v2=abs(n2(w*2.7+9.)-.5); float ve=smoothstep(.060,.0,v1)+.55*smoothstep(.05,.0,v2); float dome=sqrt(max(0.,1.-rb*rb)); vec3 fl=mix(vec3(.30,.012,.010),vec3(.95,.10,.05),dome*(.35+.65*uB2)); fl+=vec3(1.,.42,.18)*exp(-rb*rb*3.2)*uB2*1.25; fl*=1.-.55*ve*(.6+.4*dome); fl+=vec3(1.,.16,.07)*ve*uB2*smoothstep(-.4,.6,sin(rb*6.-uT*16.))*.5; vec3 n=vec3(qb,dome); float sp=pow(max(dot(n,normalize(vec3(-.42,.62,.75))),0.),46.); fl+=sp*.65; fl+=vec3(1.,.3,.25)*pow(1.-dome,3.)*.18; float tx2=smoothstep(.55,.9,min(pg.g,pg.b)); fl=mix(fl,vec3(1.,.72,.62)*(.35+.75*uB2),tx2*.85); float red=smoothstep(.30,.5,pg.r-pg.g)+smoothstep(.93,.88,rb); c=mix(c,fl,clamp(red,0.,1.)*smoothstep(1.,.97,rb)); }
  // 심전도
  float hx=uRes.x/min(uRes.x,uRes.y); float yc=uBt.y; float e=ecg(uv.x*uFr); float e2=ecg((uv.x+.004)*uFr); float dd=abs(uv.y-yc-e)/sqrt(1.+pow((e2-e)/.004,2.)); float age=(uX2-uv.x)/(2.*hx+.4); float vis=step(0.,age)*exp(-age*2.1)*(1.-uHe); float gl=exp(-dd*95.)*.75+smoothstep(.008,.003,dd)*1.6; c+=vec3(.25,1.,.55)*gl*vis; vec2 hd=uv-vec2(uX2,yc+ecg(uX2*uFr)); c+=vec3(.6,1.,.75)*(.0009/(dot(hd,hd)+.0003))*(1.-uHe)*step(uX2,hx+.3);
  if(uHe>.001){ vec2 h=(uv-uBt.xy)/(uBt.z*1.62*(1.+.08*uB2)); h.y-=.02; float a=hrt(h); float an=atan(uv.x-uBt.x,-(uv.y-uBt.y)-0.); float pr=(abs(an)/3.1416); float on=smoothstep(uHe*1.08,uHe*1.08-.04,1.-(1.-pr)*1.); float l=a*uBt.z*1.62; c+=mix(vec3(.25,1.,.55),vec3(1.,.35,.50),smoothstep(.6,1.,uHe))*(exp(-l*60.)*.75+smoothstep(.011,.005,l)*1.8)*on; }
  c+=vec3(.02,.05,.035)*step(.965,max(fract(uv.x*7.),fract(uv.y*7.)))*(1.-in1)*uN; c=1.-exp(-c*1.75); c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014*uN; gl_FragColor=vec4(mix(pg0,clamp(c,0.,1.),uN),1.); }
`;

/* =========================================================
   움직임과 소리
   ========================================================= */
const LO_B3 = 1.135;   // 3D 버튼은 멀리 있어 조금 작게 보임: 화면 속 버튼과 같은 크기로 맞추는 배율
// 화면 그림을 준비하고 장면 하나를 돌림. full = 버튼이 따로 움직이는 장면 (uFull = 버튼 있는 화면, uPage = 버튼 뺀 화면)
function lowScene(k, key, P, frame, { full = false, more } = {}) {
  return lowGL(k, [key], () => { LOW.texture("uPage", showPage(full ? { noBtn: true } : {})); if (full) LOW.texture("uFull", showPage()); if (more) more(); }, (t) => { const u = frame(t); return u ? [[key, { ...P.U, ...u }]] : null; });
}
const lowFar = (P) => Math.hypot(P.hx + Math.abs(P.b[0]), P.hy + Math.abs(P.b[1]));
const LOW_RAIN = { emoji: ["🍕", "🐸", "💩", "🍌", "👀", "🦆"] };

// 🌧️ 이모지 비 (4.8초): 진짜로 떨어져 튕기고 쌓이다가 바닥이 열림. 누르면 터짐. 가끔 첫눈, 가끔 0과 1
function lowRain(k) { pick([lowRainEmoji, lowRainEmoji, lowRainSnow, lowRainCode])(k); }
function lowRainEmoji(k) {
  const g = k.cv(40), e = pick(LOW_RAIN.emoji), W = innerWidth, H = innerHeight, r = lowRect(), B = lowBtn(), N = PHONE ? 54 : 92, box = [{ l: r.left + 6, r: r.right + 2, t: r.top + 6, b: r.bottom }], ball = { x: B.x, y: B.y, r: B.r }, L = [], bits = [];
  const sp = document.createElement("canvas"); sp.width = sp.height = 128; const s = sp.getContext("2d"); s.font = "100px sans-serif"; s.textAlign = "center"; s.textBaseline = "middle"; s.fillText(e, 64, 70);
  const add = (i) => { const R = rand(15, 27), front = i % (PHONE ? 2 : 4) === 0; L.push({ x: front ? B.x + rand(-1.1, 1.1) * B.r : rand(R, W - R), y: -R - rand(0, 60), vx: rand(-80, 80), vy: rand(200, 700), r: R, rot: rand(0, 6), w: rand(-5, 5), front }); };
  let made = 0, open = false, heard = 0;
  const tap = (ev) => { const i = L.findIndex((a) => Math.hypot(a.x - ev.clientX, a.y - ev.clientY) < a.r + 10); if (i < 0) return; const a = L.splice(i, 1)[0]; snd("bubble", { vol: .5, rate: rand(.9, 1.4) }); for (let j = 0; j < 7; j++) { const q = j / 7 * 6.28 + rand(-.3, .3), v = rand(120, 300); bits.push({ x: a.x, y: a.y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: a.r * .42, t: 0 }); } };
  addEventListener("pointerdown", tap); k.on(() => removeEventListener("pointerdown", tap));
  k.loop((t, dt) => {
    const want = Math.min(N, Math.floor(Math.pow(mgCl(t / 2.2), 1.25) * N)); while (made < want) add(made++);
    if (t > 3.75 && !open) { open = true; for (const a of L) a.vy -= rand(120, 420); }
    lowPhysics(L.filter((a) => !a.front), dt, { boxes: box, floor: open ? null : H, bounce: .42 }); const F = L.filter((a) => a.front);
    for (const a of F) { const dx = a.x - ball.x, dy = a.y - ball.y, d = Math.hypot(dx, dy) || 1, m = ball.r + a.r; if (d < m) { const nx = dx / d, ny = dy / d, v = a.vx * nx + a.vy * ny; a.x = ball.x + nx * m; a.y = ball.y + ny * m; if (v < 0) { a.vx -= 1.5 * v * nx; a.vy -= 1.5 * v * ny; a.hit = -v; } } }
    lowPhysics(F, dt, { floor: open ? null : H, bounce: .42 });
    g.clear();
    for (const a of L) { if (a.hit > 380 && t - heard > .05) { heard = t; snd("bubble", { vol: Math.min(.4, a.hit / 2600), rate: rand(.6, 1.1) }); } a.hit = 0; if (a.y - a.r > H + 10) continue; g.save(); g.translate(a.x, a.y); g.globalAlpha = .22; g.fillStyle = "#000"; g.beginPath(); g.ellipse(4, 6, a.r * .92, a.r * .92, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.rotate(a.rot); g.drawImage(sp, -a.r * 1.16, -a.r * 1.16, a.r * 2.32, a.r * 2.32); g.restore(); }
    for (const b of bits) { b.t += dt; if (b.t > .45) continue; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = 1 - b.t / .45; g.drawImage(sp, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } g.globalAlpha = 1;
  });
  snd("rain", { vol: .6 }); k.at(1500, () => { revealNow(); k.free(); }); k.at(1700, () => setHint("눌러서 터뜨려도 됨"));
  k.at(3750, () => { setHint(""); snd("creak", { vol: .5 }); noiseF(.7, { type: "bandpass", freq: 900, to: 200, vol: .25 }); shake(); }); k.at(4800, k.end);
}
function lowRainSnow(k) {
  const P = lowPagePlace(), ok = lowScene(k, "snow", P, (t) => t > 4.75 ? null : { uN: mgSm(0, .5, t) * (1 - mgSm(4.2, 4.7, t)), uAcc: mgSm(.5, 3.4, t) * (1 - mgSm(4.2, 4.6, t)), uDrop: Math.max(0, t - 3.95), uWind: .22 });
  if (!ok) { emojiRain("❄️", 36); screenFilterFor("saturate(.6) brightness(1.05)", 3000); }
  noiseF(4.4, { type: "bandpass", freq: 420, to: 700, vol: .10 }); [0, .5, 1.05, 1.6, 2.2, 2.8].forEach((a, i) => { tone([1319, 1568, 1976, 1760, 1568, 2093][i], 1.1, { type: "sine", vol: .045, at: .3 + a }); tone([1319, 1568, 1976, 1760, 1568, 2093][i] * 2, .5, { type: "sine", vol: .015, at: .3 + a }); });
  k.at(1700, () => { revealNow(); lowSay(k, "첫눈이다", lowBtn().y - lowBtn().r * 1.55 - 30, 1200); });
  k.at(3500, () => { lowSay(k, "에취", lowBtn().y - lowBtn().r * 1.55 - 30, 900); snd("sneeze", { vol: .7 }); });
  k.at(3950, () => { snd("thud", { vol: .8, rate: .9 }); noiseF(.6, { type: "lowpass", freq: 1600, to: 200, vol: .3 }); buzz(50); k.free(); }); k.at(4800, k.end);
}
function lowRainCode(k) {
  const P = lowPagePlace(), at = document.createElement("canvas"); at.width = 256; at.height = 128; const g = at.getContext("2d"); g.fillStyle = "#fff"; g.font = '26px "Galmuri11",monospace'; g.textAlign = "center"; g.textBaseline = "middle"; [..."0101누르지마시오버튼01ㅋㅎ?!#<>=+*10ㅇㅁㅅ0"].slice(0, 32).forEach((c, i) => g.fillText(c, i % 8 * 32 + 16, (i >> 3) * 32 + 17));
  const ok = lowScene(k, "matrix", P, (t) => t > 4.1 ? null : { uSw: mgSm(.05, .95, t), uSo: mgSm(3.1, 3.95, t), uCell: (innerWidth < 600 ? 13 : 15) / mgHalf() }, { more: () => LOW.texture("uGl", at) });
  if (!ok) { veil("rgba(0,20,0,.82)", 3000, 34); emojiRain("0", 22); emojiRain("1", 22); }
  noiseF(.9, { type: "bandpass", freq: 4200, to: 300, vol: .2 }); tone(70, 3.6, { type: "sawtooth", vol: .05, hold: true }); for (let i = 0; i < 26; i++) tone(rand(700, 2400), .035, { vol: .035, at: .2 + i * .13 });
  k.at(1300, revealNow); k.at(1500, () => { const e = k.div("low-code", ""), s = tr("일어나, 버튼을 누르는 자여…"); let i = 0; k.every(55, () => { if (i < s.length) { e.textContent = s.slice(0, ++i) + "▌"; tone(1200, .02, { vol: .04 }); } }); k.at(1700, () => e.remove()); });
  k.at(3100, () => noiseF(.9, { type: "bandpass", freq: 300, to: 4200, vol: .2 })); k.at(3600, k.free); k.at(4300, k.end);
}

// 🙃 세상 뒤집기 (4.6초): 화면이 두꺼운 판이었다. 뒤집으니 아직 안 만든 뒷면이 나옴
function lowBackside() {
  const W = innerWidth, H = innerHeight, s = Math.min(2, 1600 / Math.max(W, H)), cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.width = W * s; cv.height = H * s; g.scale(s, s);
  g.fillStyle = "#c79a5e"; g.fillRect(0, 0, W, H); const pw = Math.max(110, W / 6);
  for (let x = 0; x < W; x += pw) { g.fillStyle = `rgba(${pick(["90,50,15", "255,225,170"])},${rand(.05, .16)})`; g.fillRect(x, 0, pw, H); g.lineWidth = 1.2; for (let i = 0; i < 15; i++) { const x0 = x + rand(4, pw - 4), a = rand(2, 9), f = rand(.004, .012), p = rand(0, 6); g.strokeStyle = `rgba(95,55,20,${rand(.10, .34)})`; g.beginPath(); for (let y = 0; y <= H; y += 14) g.lineTo(mgCl(x0 + Math.sin(y * f + p) * a, x + 2, x + pw - 2), y); g.stroke(); }
    if (Math.random() < .8) { const kx = x + rand(26, pw - 26), ky = rand(60, H - 60); for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(80,42,14,${.55 - q * .08})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, q * 3.4, q * 6.5, 0, 0, 7); g.stroke(); } } g.fillStyle = "rgba(50,25,5,.55)"; g.fillRect(x, 0, 2.5, H); }
  const B = lowBtn(), bx = B.x, by = H - B.y, R = B.r;                              // 버튼의 뒷모습
  const wire = (c, w, ...p) => { for (const [col, lw, o] of [["rgba(0,0,0,.35)", w, 5], ["#1a1a1a", w + 3, 0], [c, w, 0], ["rgba(255,255,255,.45)", w * .28, -w * .2]]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(p[0] + o * .5, p[1] + o); g.bezierCurveTo(p[2], p[3] + o, p[4], p[5] + o, p[6] + o * .5, p[7] + o); g.stroke(); } };
  wire("#e23b2a", 8, bx - R * .3, by, bx - R * 2, by + R * 1.6, bx - R * .6, H - 80, 70, H - 24); wire("#f6c22b", 8, bx + R * .3, by, bx + R * 2.2, by + R * .6, bx + R * 1.1, H - 120, W - 90, H - 24); wire("#2f7de0", 8, bx, by - R * .2, bx + R * 1.7, by - R * 1.9, bx - R * 1.8, by - R * 1.4, bx - R * 2.2, -10);
  g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.arc(bx + 5, by + 9, R * 1.12, 0, 7); g.fill(); for (const [r, c] of [[1.12, "#1a1a1a"], [1.08, "#8f9299"], [.98, "#b9bcc3"], [.66, "#1a1a1a"], [.62, "#6f737b"]]) { g.fillStyle = c; g.beginPath(); g.arc(bx, by, R * r, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3, x = bx + Math.cos(a) * R * .83, y = by + Math.sin(a) * R * .83; g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x, y, R * .085, 0, 7); g.fill(); g.fillStyle = "#d8dbe0"; g.beginPath(); g.arc(x, y, R * .06, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - R * .04, y - R * .02); g.lineTo(x + R * .04, y + R * .02); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? "#e9ecf1" : "#9da1a9"; g.lineWidth = 5; g.beginPath(); g.arc(bx, by, R * (.52 - i * .09), 0, 7); g.stroke(); }
  const note = (x, y, w, h, rot, c, lines, fs) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); lowText(g, lines.map((l) => tr(l)), 0, 2, fs, "#1a1a1a", 1.35); g.fillStyle = "rgba(235,225,190,.75)"; g.fillRect(-26, -h / 2 - 11, 52, 20); g.restore(); };
  const w = Math.min(290, W * .74); note(mgCl(bx, w / 2, W - w / 2), Math.max(74, by - R * 1.12 - 78), w, 86, -.045, "#fff27a", ["뒷면은 아직", "안 만들었음"], 25);
  note(mgCl(bx + R * 1.55, 0, W - 74), Math.min(H - 70, by + R * 1.35), 128, 54, .09, "#ffffff", ["구경 금지"], 21);
  g.save(); g.translate(mgCl(bx - R * 1.9, 70, W), Math.min(H - 60, by + R * 1.5)); g.rotate(-.12); lowText(g, [tr("메모: 버튼에"), tr("다리 달기?")], 0, 0, 16, "rgba(50,30,15,.8)", 1.4); g.restore(); return cv;
}
function lowFlip(k) {
  const P = lowPagePlace(); let ang = 0;
  const ok = lowScene(k, "flip", P, (t) => {
    if (t > 4.15) return null;
    const a = t < 2.4 ? Math.PI * lowBack((t - .2) / .85, 1.25) : Math.PI * (1 + lowBack((t - 3.05) / .85, 1.1)); ang = t < .2 ? 0 : t > 2.4 && t < 3.05 ? Math.PI + .05 * Math.sin((t - 2.4) * 9) * mgSm(2.4, 2.6, t) : a;
    const s = Math.abs(Math.sin(ang)), on = t > .02 ? 1 : 0, hold = mgSm(.9, 1.2, t) * (1 - mgSm(2.9, 3.1, t));
    return { uHx: [P.hx, P.hy], uAx: ang, uAy: .10 * hold * Math.sin(t * 1.9), uCam: .75 * mgSm(.05, .5, t) * (1 - mgSm(3.4, 4.0, t)) + s * .6, uN: mgSm(.02, .14, t) * (1 - mgSm(3.98, 4.12, t)) * on, uLb: .6 + .4 * Math.sin(t * 7) };
  }, { more: () => LOW.texture("uBack", lowBackside()) });
  if (!ok) { document.body.classList.add("flipped"); k.on(() => document.body.classList.remove("flipped")); }
  const whoosh = () => { noiseF(.6, { type: "bandpass", freq: 300, to: 1500, vol: .32 }); snd("flip", { vol: .6, rate: .75 }); };
  k.at(200, () => { snd("creak", { vol: .7 }); whoosh(); }); k.at(860, () => { snd("thud", { vol: 1, rate: .7 }); buzz(60); cine.impact(.45); });
  k.at(1000, () => { revealNow(); tone(100, 1.7, { type: "sawtooth", vol: .025, hold: true }); }); k.at(1500, () => snd("squeak", { vol: .25, rate: .6 }));
  k.at(3050, whoosh); k.at(3700, () => { snd("thud", { vol: 1, rate: .85 }); buzz(60); k.free(); }); k.at(4150, () => { btnFace(k, "sad"); speak("…못 본 걸로 해줘", 1100); snd("babble", { vol: .5 }); });
  k.at(5200, k.end);
}

// 🏃 도망치는 버튼 (최대 5.5초): 다리가 생겨서 뜀. 잡으면 끌려 돌아옴
function lowRunaway(k) {
  const r = btn.getBoundingClientRect(), g = k.cv(29), D = []; let last = performance.now(), done = false;
  btnFace(k, "scared"); btn.insertAdjacentHTML("beforeend", `<svg class="low-legs" viewBox="-60 0 120 70"><g class="a"><path d="M-22-6Q-26 22-20 34L-22 54H-42" /></g><g class="b"><path d="M22-6Q18 22 24 34L22 54H2"/></g></svg><i class="low-sweat"></i>`);
  btn.before(k.div("low-out", tr("잠깐<br>외출 중")));   // 빈자리 쪽지: 버튼 뒤에 깔리게 버튼 바로 앞에 끼움
  runawayUntil = Date.now() + 5200; btn.classList.add("runaway", "low-run"); btn.style.left = r.left + "px"; btn.style.top = r.top + "px";
  const home = () => { runawayUntil = 0; btn.classList.remove("runaway", "low-run"); btn.style.left = btn.style.top = btn.style.transition = ""; }; k.on(home);
  const steps = k.every(130, () => { if (done) return; tone(rand(150, 210), .03, { type: "triangle", vol: .13 }); const q = btn.getBoundingClientRect(); for (let i = 0; i < 2; i++) D.push({ x: q.left + q.width / 2 + rand(-24, 24), y: q.bottom + 34, vx: rand(-60, 60), vy: rand(-50, -10), r: rand(5, 12), t: 0 }); });
  k.every(90, () => { if (!done && performance.now() - last > 640) { last = performance.now(); dodge(); } });
  k.loop((t, dt) => { g.clear(); for (const d of D) { d.t += dt; if (d.t > .5) continue; d.x += d.vx * dt; d.y += d.vy * dt; g.globalAlpha = .5 * (1 - d.t * 2); g.fillStyle = "#b9ad94"; g.beginPath(); g.arc(d.x, d.y, d.r * (.6 + d.t * 2.4), 0, 7); g.fill(); } g.globalAlpha = 1; });
  const back = (won) => {
    if (done) return; done = true; clearInterval(steps); runawayUntil = 0; snd(won ? "squeak" : "deflate", { vol: .7 }); btn.classList.remove("scared"); btn.classList.add("sad", "low-stop"); speak(won ? "…들켰네" : "헥헥… 힘들어", 900); setHint(won ? "잡았다!" : "제 발로 돌아왔다"); if (won) { stamp("체포", "var(--rare)"); snd("stamp"); }
    revealNow(); k.on(() => btn.classList.remove("low-stop"));
    k.at(850, () => { btn.style.transition = "left .5s cubic-bezier(.5,0,.3,1), top .5s cubic-bezier(.5,0,.3,1)"; btn.style.left = r.left + "px"; btn.style.top = r.top + "px"; btn.classList.remove("low-stop"); noiseF(.5, { type: "bandpass", freq: 700, to: 1500, vol: .12 }); });
    k.at(1380, () => { snd("thud", { vol: .8 }); buzz(30); k.end(); });
  };
  const hit = () => { if (!dodged && !done) k.at(0, () => back(true)); }; btn.addEventListener("click", hit, true); k.on(() => btn.removeEventListener("click", hit, true));   // 업적(탈주범 검거) 검사가 먼저 지나가게 한 박자 뒤에
  snd("popper", { vol: .4, rate: 1.4 }); k.at(120, () => { speak("난 자유다!", 1100); snd("babble", { vol: .6, rate: 1.4 }); dodge(); last = performance.now(); setHint("잡을 수 있으면 잡아봐"); });
  k.at(5200, () => back(false));
}

// 💣 폭발 3초 전 (5.2초): 경광등, 타들어 가는 심지, 시한장치 → 암전 → 뻥 깃발
function lowBomb(k) {
  const P = lowPagePlace(), B = lowBtn(), br = P.br, sc = Math.min(1, (P.hx - P.b[0]) / (br * 2.0)), fu = [], T0 = .5;
  for (let i = 0; i < 16; i++) { const s = i / 15; fu.push(P.b[0] + br * sc * (.18 + 1.55 * s + .20 * Math.sin(s * 7)), P.b[1] + br * (.90 + .95 * Math.sin(s * 2.5) - .25 * s * s), 0); }
  const left = (t) => mgCl(1 - (t - T0) / 3), spark = (b) => { const f = Math.min(b * 15, 14.999), i = Math.floor(f) * 3; return [mgMix(fu[i], fu[i + 3], f % 1), mgMix(fu[i + 1], fu[i + 4], f % 1)]; };
  const tm = k.div("low-timer", "<b>3.00</b>", { left: B.x + "px", top: B.y + "px" }); tm.style.fontSize = B.r * .40 + "px"; const num = tm.firstChild;
  k.anim(tm, [{ scale: "0" }, { scale: "1" }], { duration: 260, delay: 120, easing: "cubic-bezier(.3,1.6,.5,1)", fill: "both" });
  const ok = lowScene(k, "bomb", P, (t) => t > 4.0 ? null : { uN: mgSm(0, .4, t), uFu: fu, uBl: left(t), uKp: spark(left(t)), uRot: t * (4 + t * 1.1), uSpk: t > .25 && t < 3.5 ? 1 : 0, uHt: mgSm(1.5, 3.5, t) * (.55 + .45 * Math.sin(t * t * 9)) });
  if (!ok) fxDim(k, .6, { color: "60,0,0" });
  k.loop((t) => { if (t > 4) return; const v = mgCl(3 - (t - T0), 0, 3); num.textContent = v.toFixed(2); if (v < 1) tm.style.translate = `calc(-50% + ${rand(-3, 3)}px) calc(-50% + ${rand(-3, 3)}px)`; });
  noiseF(3.2, { type: "highpass", freq: 3800, to: 6500, vol: .10 }); [.5, 1.5, 2.5].forEach((s) => k.at(s * 1000, () => { snd("beep", { vol: .7, rate: 1 + s * .08 }); buzz(30); })); [2.9, 3.1, 3.25, 3.36, 3.44].forEach((s) => k.at(s * 1000, () => snd("beep", { vol: .6, rate: 1.4 })));
  k.at(800, () => { cine.rumble(2.8, .5); const e = k.div("low-warn", tr("버튼 과열 감지")); k.at(2600, () => e.remove()); });
  k.at(3500, () => { const b = k.div("low-dark"); b.style.opacity = 1; b.style.zIndex = 61; tm.remove(); buzz(200); k.at(560, () => { b.remove(); if (ok) LOW.canvas.remove(); snd("pfft", { vol: 1 }); revealNow(); k.free(); buzz(20);
    const w = B.r * 1.5, f = lowSvg(k, w, w, "-20 -150 170 170", `<path d="M0 14V-140" stroke="#1a1a1a" stroke-width="11" stroke-linecap="round"/><path d="M0 14V-140" stroke="#c9975a" stroke-width="5" stroke-linecap="round"/><g class="low-flag"><path d="M4-138Q40-152 76-138T146-136L138-98L146-58Q110-46 74-60T4-60Z" fill="#fff" stroke="#1a1a1a" stroke-width="6" stroke-linejoin="round"/><text x="74" y="-82" text-anchor="middle" font-family="Do Hyeon,sans-serif" font-size="${LANG === "en" ? 40 : 52}" fill="#e03a1e" stroke="#1a1a1a" stroke-width="1.5">${tr("뻥!")}</text></g>`, B.x + w * .36, B.y - B.r * .62 - w * .36, 42);
    f.style.transformOrigin = "12% 92%"; k.anim(f, [{ scale: "0", rotate: "-40deg" }, { scale: "1.1", rotate: "12deg", offset: .45 }, { scale: ".97", rotate: "-6deg", offset: .7 }, { scale: "1", rotate: "0deg" }], { duration: 480, easing: "ease-out", fill: "both" });
    burst(B.x, B.y - B.r * .4, ["#f6c22b", "#2f8f46", "#1f5fd6", "#ffffff"], 14, [2, 5], 6, [30, 50]); }); });
  k.at(5500, k.end);
}

// 🌗 색 반전 (3.9초): 파동이 지나간 자리는 필름 네거티브
function lowInvert(k) {
  const P = lowPagePlace(), far = lowFar(P) + .4, V1 = far / .95, V2 = far / .85;
  const ok = lowScene(k, "invert", P, (t) => t > 3.75 ? null : { uR1: Math.max(0, (t - .15) * V1), uR2: Math.max(0, (t - 2.75) * V2), uG: 1 });
  if (!ok) { document.documentElement.style.filter = "invert(1)"; k.on(() => { document.documentElement.style.filter = ""; }); }
  const wave = (up) => { tone(up ? 90 : 700, .9, { type: "sawtooth", vol: .06, slide: up ? 6 : .12 }); noiseF(.9, { type: "bandpass", freq: up ? 300 : 3000, to: up ? 3200 : 300, vol: .28 }); snd("thud", { vol: .8, rate: .7 }); buzz(40); };
  k.at(150, () => wave(true)); k.at(1100, revealNow); k.at(700, () => { tone(58, 2, { type: "sine", vol: .14, hold: true }); noiseF(2, { type: "highpass", freq: 5000, vol: .02 }); for (let i = 0; i < 14; i++) noise(.012, { vol: .06, hp: 2600, at: i * .14 }); });
  k.at(2750, () => wave(false)); k.at(3300, k.free); k.at(3900, k.end);
}

// 🛸 UFO 납치 미수 (4.9초): 들어 올리려다 지쳐서 추락, 버튼에 머리 박고 도망
function lowUfo(k) {
  const P = lowPagePlace(), [bx, by] = P.b, br = P.br, Z = Math.min(.36, br * 1.15), top = Math.min(P.hy - Z * .62, by + br * 2.75), DROP = 2.75, BONK = 3.22;
  const ok = lowScene(k, "ufo", P, (t) => {
    if (t > 4.45) return null;
    const lift = br * .62 * mgSm(1.05, 2.0, t) * (t < DROP ? 1 : 0), hot = mgSm(1.6, 2.5, t) * (1 - mgSm(3.0, 3.4, t)), sh = hot * .012, fall = t > DROP ? Math.max(0, 1 - Math.pow((t - DROP) / .16, 2)) * br * .62 : lift;
    let x = mgMix(P.hx + .5, bx, lowEase(t / .8)), y = top + .35 * Math.pow(1 - mgCl(t / .8), 2) - br * .42 * mgSm(1.6, 2.6, t) + .02 * Math.sin(t * 5), rot = -.5 * (1 - lowEase(t / .9)) + hot * .06 * Math.sin(t * 40), sq = 1;
    if (t > DROP + .12) { const f = t - DROP - .12, H0 = top - br * .42, hit = by + br * .86 + Z * .20; if (t < BONK) y = mgMix(H0, hit, Math.pow(f / (BONK - DROP - .12), 2)); else { const u = t - BONK; y = hit + Math.abs(Math.sin(u * 8)) * .16 * Math.exp(-u * 3.2); sq = 1 - .45 * Math.exp(-u * 11) * Math.cos(u * 26); rot = .28 * Math.sin(u * 13) * Math.exp(-u * 1.5); } }
    if (t > 3.72) { const u = t - 3.72; x = bx - u * u * 7 + .08 * Math.sin(u * 22); y += u * u * 3.4; rot = .35 + .3 * Math.sin(u * 20); }
    return { uN: mgSm(0, .35, t) * (1 - mgSm(4.1, 4.4, t)), uBm: t > .85 && t < DROP ? (t < 1 ? (Math.sin(t * 90) > 0 ? 1 : .2) : 1 - .5 * hot * (Math.sin(t * 57) > .5 ? 1 : 0)) : 0, uA3: 1, uHot: hot, uSmk: mgSm(2.2, 2.8, t) * (1 - mgSm(4, 4.3, t)),
      uSh2: [x + rand(-sh, sh), y + rand(-sh, sh), Z, rot], uTi: 0, uSq: sq, uP3: [bx + sh * 1.2 * Math.sin(t * 61), by + (t < DROP ? lift : fall), br * LO_B3 * (1 + .10 * lift / br)], uM: shRot(.35 * lift / br * Math.sin(t * 3), .3 * lift / br * Math.sin(t * 2.3), .10 * lift / br * Math.sin(t * 17)), uBare: 0, uBite: 0 };
  }, { full: true });
  if (!ok) { flyBy("🛸", 2600, { y: 6, size: 70 }); later(() => btn.animate([{ translate: "0 -8px" }, { translate: "0 -90px", offset: .5 }, { translate: "0 -8px" }], { duration: 1200, easing: "ease-in-out" }), 700); }
  const hum = (f, d, at, s = 1) => { for (const m of [1, 1.02, 1.5]) tone(f * m, d, { type: "sine", vol: .05, at, slide: s, hold: true }); };
  hum(260, .8, 0, 1.6); hum(330, 1.0, .85, 1.1); k.at(860, () => { snd("switch", { vol: .6 }); noiseF(1.9, { type: "bandpass", freq: 900, to: 2200, vol: .12 }); });
  k.at(1600, () => { hum(300, 1.1, 0, 2.3); tone(80, 1.1, { type: "sawtooth", vol: .07, slide: 2.4 }); snd("creak", { vol: .5 }); buzz([20, 30, 20, 30, 40, 20, 60]); }); k.at(2150, () => { for (let i = 0; i < 5; i++) snd("beep", { at: i * 110, vol: .3, rate: 1.7 }); });
  k.at(DROP * 1000, () => { snd("m_off", { vol: .5 }); tone(700, .4, { type: "sawtooth", vol: .06, slide: .12 }); }); k.at(DROP * 1000 + 160, () => { snd("thud", { vol: 1 }); buzz(70); shake(); });
  k.at(BONK * 1000, () => { snd("knock", { vol: .8, rate: .8 }); tone(1250, .5, { type: "triangle", vol: .16, slide: .97 }); tone(1870, .4, { type: "sine", vol: .1 }); revealNow(); buzz(40); });
  k.at(3720, () => { hum(420, .6, 0, 2.2); snd("dodge", { vol: .6 }); k.free(); }); k.at(4400, () => { setHint("…너무 무거워서 포기했다"); speak("나 무거워?", 1000); snd("babble", { vol: .5 }); }); k.at(5450, k.end);
}

// 🚀 버튼 발사 (4.9초)
function lowRocket(k) {
  const P = lowPagePlace(), [bx, by] = P.b, br = P.br, UP = .95, DN = 2.55, HIT = 2.88;
  const ok = lowScene(k, "rocket", P, (t) => {
    if (t > 4.05) return null;
    const a = Math.max(0, t - UP), y = t < DN ? by + 2.6 * a * a * Math.max(1, P.hy * .8) : t < HIT ? mgMix(P.hy + br * 1.5, by, Math.pow((t - DN) / (HIT - DN), 1.4)) : by, sk = .012 * mgSm(.3, .9, t) * (1 - mgSm(1.3, 1.9, t)) + .035 * Math.exp(-Math.max(0, t - HIT) * 9) * (t > HIT ? 1 : 0), land = t - HIT, vis = t < UP + 1.25 || t > DN;
    return { uN: mgSm(0, .3, t) * (1 - mgSm(3.6, 4.0, t)), uSk: [rand(-sk, sk), rand(-sk, sk)], uFl: mgSm(.25, .5, t) * (t < 1.0 ? .55 + .45 * mgSm(.6, .95, t) : 1) * (1 - mgSm(1.75, 2.1, t)), uSm: mgSm(.3, .8, t) * (1 - mgSm(2.0, 2.8, t)) + (land > 0 ? .8 * mgSm(0, .08, land) * (1 - mgSm(.2, .75, land)) : 0), uSmT: land > 0 ? land * 1.3 + .1 : Math.max(0, t - .3), uDst: land > 0 ? 0 : 1, uA3: vis ? 1 : 0, uBurn: mgSm(.4, 1, t) * (1 - mgSm(3.4, 3.9, t)),
      uP3: [bx + rand(-sk, sk) * .8, y, br * LO_B3], uM: t < DN ? shRot(.12 * a, 0, a * 2.2) : shRot(0, 0, (HIT - Math.min(t, HIT)) * 14), uBare: 0, uBite: 0 };
  }, { full: true });
  if (!ok) btn.animate([{ translate: "0 -8px" }, { translate: "0 4px", offset: .1 }, { translate: "0 -120vh", offset: .45 }, { translate: "0 120vh", offset: .46 }, { translate: "0 -8px" }], { duration: 2800, easing: "ease-in-out" });
  [["3", 0], ["2", .3], ["1", .6]].forEach(([n, a]) => { k.at(a * 1000, () => snd("beep", { vol: .5, rate: 1 + a * .5 })); });
  k.at(250, () => { noiseF(1.9, { type: "lowpass", freq: 260, to: 2600, vol: .55 }); cine.rumble(2, .9); buzz([60, 20, 80, 20, 100, 20, 160]); }); k.at(UP * 1000, () => { noiseF(1.1, { type: "bandpass", freq: 500, to: 3600, vol: .4 }); snd("firework", { vol: .6, rate: .7 }); });
  k.at(2050, () => { snd("whistle_fall", { vol: .6 }); lowCap(k, "…", .3, 600, 44); }); k.at(HIT * 1000, () => { snd("thud", { vol: 1, rate: .75 }); cine.impact(.8); buzz(120); revealNow(); });
  k.at(3450, k.free); k.at(4050, () => { btnFace(k, "sad"); speak("우주 춥더라", 1000); snd("babble", { vol: .5 }); }); k.at(5100, k.end);
}

// 🔎 확대 (4.4초): 버튼 표면을 끝없이 파고들면 그 안에 똑같은 화면이 또 있음
function lowZoom(k) {
  const P = lowPagePlace(), s0 = Math.min(.022, P.br * .34 / P.hx), n0 = [P.b[0], P.b[1] - P.br * .58], F = n0.map((v) => v / (1 - s0)), cap = k.div("low-mag", "×1"); let S = 1;
  const at = (t) => Math.pow(s0, mgSm(.15, 3.35, t) * .5 + .5 * mgCl((t - .15) / 3.2));
  const ok = lowScene(k, "zoom", P, (t) => { if (t > 3.4) return null; S = at(t); return { uS: S, uS0: s0, uF: F, uN0: n0, uHx: [P.hx, P.hy], uLens: mgSm(.3, .8, t) * (1 - mgSm(2.7, 3.2, t)) }; });
  if (!ok) panel.animate([{ scale: "1" }, { scale: "2.2", offset: .3 }, { scale: "2.2", offset: .7 }, { scale: "1" }], { duration: 2600, easing: "ease-in-out" });
  k.loop((t) => { if (t < 3.35) cap.textContent = "×" + Math.round(Math.pow(1 / at(t), 2.4)).toLocaleString(); });
  tone(180, 3.2, { type: "sine", vol: .10, slide: 5 }); noiseF(3.2, { type: "bandpass", freq: 260, to: 2400, vol: .14 }); for (let i = 0; i < 12; i++) k.at(300 + i * 250, () => tone(900 + i * 60, .025, { vol: .05 }));   // 초점 맞추는 소리
  k.at(2500, () => { tone(520, .3, { type: "sine", vol: .12, slide: 1.5 }); }); k.at(3350, () => { cap.remove(); snd("popper", { vol: .35, rate: 1.3 }); snd("glint", { vol: .6 }); revealNow(); k.free(); buzz(30); btn.animate([{ scale: "1" }, { scale: "1.08", offset: .4 }, { scale: "1" }], { duration: 260 }); });
  k.at(3500, () => { speak("…여기 또 있네?", 1200); snd("babble", { vol: .5 }); }); k.at(4750, k.end);
}

// 🌪️ 회오리 (4.6초)
function lowTornado(k) {
  const P = lowPagePlace(), DB = Array.from({ length: 14 }, (_, i) => ({ a: rand(0, 6), y: rand(-.9, .9), v: rand(4, 7), r: rand(.9, 1.35), s: rand(.012, .03) })), LAND = 3.3; let spin = 0, last = 0;
  const ok = lowScene(k, "tornado", P, (t) => {
    if (t > 4.35) return null; const dt = Math.min(.05, t - last); last = t;
    const x = t < 1.1 ? mgMix(P.hx + .9, .05, mgSm(0, 1.1, t)) : t < 2.7 ? .05 - .10 * Math.sin((t - 1.1) * 2) : mgMix(-.02, -P.hx - 1.1, Math.pow(mgCl((t - 2.7) / 1.1), 1.5)), hold = mgSm(.9, 1.5, t) * (1 - mgSm(LAND - .55, LAND, t));
    spin = t > 2.5 && t < LAND ? spin : spin + hold * 11 * dt; const w = t < 2.75 ? spin : mgMix(spin, Math.round(spin / 6.2832) * 6.2832, lowBack((t - 2.75) / (LAND - 2.75), 1)), up = hold * (.16 + .07 * Math.sin(t * 9));
    const land = t > LAND ? .03 * Math.exp(-(t - LAND) * 9) * Math.abs(Math.sin((t - LAND) * 24)) : 0, lean = .05 * mgSm(.3, .9, t) * Math.sin(t * 38) * (1 - mgSm(1, 1.4, t)) * .4;
    const db = DB.flatMap((d) => { const a = d.a + t * d.v, kk = (d.y * P.hy + P.hy) / (2 * P.hy), wd = .13 + .62 * Math.pow(kk, 1.55), yy = d.y * P.hy; return [x + .09 * Math.sin(yy * 2.6 - t * 3.1) + Math.cos(a) * wd * d.r, yy + .06 * Math.sin(a * 2), d.s * (Math.sin(a) > 0 ? 1 : -1) * mgSm(.3, .9, t) * (1 - mgSm(3.5, 3.9, t))]; });
    return { uN: mgSm(0, .5, t) * (1 - mgSm(3.85, 4.3, t)), uTx2: x, uTo: 1, uPa: 0, uHasP: 1, uPp: [(x * .6 + .10 * Math.sin(t * 6)) * hold + lean, up + land, 1 - .18 * hold, w], uDb: db };
  });
  if (!ok) panel.animate([{ rotate: "0deg", scale: "1" }, { rotate: "720deg", scale: ".35", offset: .6 }, { rotate: "720deg", scale: "1" }], { duration: 2500, easing: "ease-in-out" });
  noiseF(2.2, { type: "bandpass", freq: 260, to: 1100, vol: .45 }); k.at(1900, () => noiseF(2.1, { type: "bandpass", freq: 1100, to: 180, vol: .42 })); cine.rumble(3.8, .7); [900, 1250, 1600, 1950, 2300].forEach((ms, i) => k.at(ms, () => { snd("spin", { vol: .55, rate: .9 + i * .09 }); buzz(25); })); [700, 1500, 2100].forEach((ms) => k.at(ms, () => snd("creak", { vol: .4, rate: rand(.8, 1.3) })));
  k.at(LAND * 1000, () => { snd("thud", { vol: 1, rate: .8 }); buzz(90); revealNow(); shake(); }); k.at(3800, k.free); k.at(4350, () => { btnFace(k, "low-dizzy"); btn.classList.add("low-dizzy"); k.on(() => btn.classList.remove("low-dizzy")); setHint("어지러워…"); }); k.at(5300, k.end);
}

// 👻 유령 (4.7초): 스윽 지나가다 눈이 마주침. 유령이 더 놀람
function lowGhost(k) {
  const P = lowPagePlace(), [bx, by] = P.b, Z = Math.max(.32, P.br * 1.15), SEE = 2.35;
  const ok = lowScene(k, "ghost", P, (t) => {
    if (t > 4.4) return null; let x, y = by + .10 + .05 * Math.sin(t * 2.6), rot = .10 * Math.sin(t * 1.9), sq = 1, eye = 0, al = mgSm(.1, .7, t), lx = .10, z = Z;
    x = mgMix(-P.hx - Z, bx + P.br * .35, mgSm(0, 2.0, t)); if (t > 1.95) lx = mgMix(.10, 0, mgSm(1.95, 2.2, t));
    if (t > SEE) { const u = t - SEE; eye = mgSm(0, .08, u); y += .16 * Math.exp(-u * 5) * Math.sin(mgCl(u * 9, 0, 3.14)); sq = 1 + .22 * Math.exp(-u * 6) * Math.cos(u * 22); rot = .05 * Math.sin(u * 50) * (1 - mgSm(.5, .7, u)); z = Z * (1 + .18 * mgSm(0, .1, u)); }
    if (t > 3.25) { const u = t - 3.25; y += -.10 * mgSm(0, .16, u) + 5 * Math.pow(Math.max(0, u - .14), 2); x += .25 * u * Math.sin(u * 16); sq = 1 + 1.3 * mgSm(.12, .5, u); al *= 1 - mgSm(.35, .7, u); }
    return { uN: mgSm(0, .5, t) * (1 - mgSm(3.85, 4.35, t)), uG4: [x, y, z, rot], uAl: al, uEye: eye, uSq2: sq, uLk2: [lx, t < 1.95 ? .0 : .01] };
  });
  if (!ok) { const u = dimOut(.55); k.on(u); flyBy("👻", 2400, { y: 35, size: 80, opacity: .75, dy: -10 }); }
  noiseF(2.4, { type: "bandpass", freq: 300, to: 620, vol: .13 }); [[330, 0], [392, .7], [311, 1.4]].forEach(([f, a]) => { tone(f, .9, { type: "sine", vol: .075, slide: 1.12, at: a }); tone(f * 1.01, .9, { type: "sine", vol: .05, slide: 1.1, at: a }); }); snd("creak", { at: 300, vol: .3, rate: .6 });
  k.at(1950, () => tone(120, .35, { type: "sine", vol: .16 })); k.at(SEE * 1000, () => { [660, 932, 1319].forEach((f) => tone(f, .28, { type: "sawtooth", vol: .06, slide: 1.25 })); buzz([60, 30, 60]); revealNow(); lowSay(k, "꺅!", lowBtn().y - lowBtn().r * 2 - 40, 800, innerWidth / 2 + lowBtn().r); });
  k.at(3250, () => { snd("whistle_fall", { vol: .35, rate: 2.2 }); noiseF(.6, { type: "bandpass", freq: 500, to: 3200, vol: .22 }); k.free(); }); k.at(4000, () => setHint("…유령이 더 놀랐다")); k.at(4900, k.end);
}

// 🪅 피냐타 (4.8초): 종이 술을 두른 버튼을 세 번 때리면 사탕이 쏟아짐
function lowPinata(k) {
  const g = k.cv(41), B = lowBtn(), W = innerWidth, H = innerHeight, COL = ["#ff4f8b", "#ffc62b", "#1fb8a6", "#8a5cf0", "#ff7a2b", "#3f9bff"], HITS = [.75, 1.35, 2.0], L = [], bits = []; let hp = 3, kick = 0, heard = 0;
  const sprite = (draw) => { const c = document.createElement("canvas"); c.width = c.height = 96; const q = c.getContext("2d"); q.translate(48, 48); q.lineWidth = 4; q.strokeStyle = "#1a1a1a"; q.lineJoin = "round"; draw(q); return c; };
  const wrap = (c1, c2) => sprite((q) => { q.fillStyle = c1; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 18, 0); q.lineTo(s * 42, -17); q.lineTo(s * 36, 0); q.lineTo(s * 42, 17); q.closePath(); q.fill(); q.stroke(); } const r = q.createRadialGradient(-8, -8, 2, 0, 0, 26); r.addColorStop(0, "#fff"); r.addColorStop(.3, c2); r.addColorStop(1, c1); q.fillStyle = r; q.beginPath(); q.arc(0, 0, 22, 0, 7); q.fill(); q.stroke(); q.strokeStyle = "rgba(255,255,255,.8)"; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 13, 2.6, 4.6); q.stroke(); });
  const swirl = (c1) => sprite((q) => { q.fillStyle = "#fff"; q.beginPath(); q.arc(0, 0, 30, 0, 7); q.fill(); for (let i = 0; i < 6; i++) { q.fillStyle = c1; q.beginPath(); q.moveTo(0, 0); for (let r = 0; r <= 30; r += 3) q.lineTo(Math.cos(i / 6 * 6.28 + r * .05) * r, Math.sin(i / 6 * 6.28 + r * .05) * r); for (let r = 30; r >= 0; r -= 3) q.lineTo(Math.cos((i + .5) / 6 * 6.28 + r * .05) * r, Math.sin((i + .5) / 6 * 6.28 + r * .05) * r); q.fill(); } q.beginPath(); q.arc(0, 0, 30, 0, 7); q.stroke(); q.fillStyle = "rgba(255,255,255,.65)"; q.beginPath(); q.ellipse(-11, -13, 9, 5, -.7, 0, 7); q.fill(); });
  const SP = [wrap("#ff3f7f", "#ff9dc0"), wrap("#19a08f", "#86e8da"), wrap("#f29a00", "#ffe08a"), swirl("#ff4a4a"), swirl("#8a5cf0"), swirl("#25a5ff")];
  const hung = (t) => {                                                         // 버튼을 덮은 종이 술 (맞을수록 듬성듬성)
    const R = B.r * 1.04, rows = 9, sway = kick * 16; g.save(); g.translate(B.x + sway * .5, B.y); g.rotate(kick * .16);
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = "#b51f55"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#1a1a1a"; g.stroke();
    for (let r = 0; r < rows; r++) { const y0 = -R + r * (2 * R / rows) - 2, h = 2 * R / rows * 1.55, ym = mgCl((y0 + h * .35) / R, -1, 1), hw = Math.sqrt(Math.max(.02, 1 - ym * ym)) * R * 1.03, n = Math.max(4, Math.round(hw * 2 / (R * .115))), w = hw * 2 / n; g.fillStyle = COL[r % COL.length]; g.beginPath(); g.rect(-hw, y0, hw * 2, h * .45); g.fill();
      for (let i = 0; i < n; i++) { if (((i * 7 + r * 13) % 10) < (3 - hp) * 2.6) continue; const x = -hw + i * w, s = Math.sin(t * 7 + i * .9 + r) * 2 + sway * .35 * (r / rows); g.fillStyle = COL[r % COL.length]; g.beginPath(); g.moveTo(x, y0 + h * .3); g.lineTo(x + w * .92, y0 + h * .3); g.lineTo(x + w * .86 + s, y0 + h); g.lineTo(x + w * .10 + s, y0 + h); g.fill(); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(x + w * .84, y0 + h * .3, w * .14, h * .6); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x + w * .1, y0 + h * .3, w * .2, h * .5); } }
    for (const s of [-1, 1]) { g.fillStyle = "#fff"; g.strokeStyle = "#1a1a1a"; g.lineWidth = 4; g.beginPath(); g.arc(s * R * .30, -R * .12, R * .15, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(s * R * .30 + R * .03, -R * .10, R * .06, 0, 7); g.fill(); } g.lineWidth = 5; g.beginPath(); g.arc(0, R * .36, R * .13, 3.5, 5.9); g.stroke(); g.restore();
  };
  const stick = (t) => { const i = HITS.findIndex((h) => t < h + .26); if (i < 0) return; const u = t - HITS[i], s = i % 2 ? -1 : 1, a = u < 0 ? mgMix(1.25, 0, Math.pow(mgCl(1 + u / .20), 2)) : .9 * lowEase(u / .24), len = B.r * 2.5; g.save(); g.translate(B.x + s * B.r * 2.35, B.y + B.r * 1.35); g.rotate(s * (-1.02 + a)); g.globalAlpha = i === 0 ? mgSm(HITS[0] - .5, HITS[0] - .3, t) : 1; g.scale(s, 1);
    const L0 = g.createLinearGradient(0, -11, 0, 11); L0.addColorStop(0, "#f2c98a"); L0.addColorStop(.5, "#c98d48"); L0.addColorStop(1, "#7d4d1e"); g.fillStyle = L0; g.strokeStyle = "#1a1a1a"; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(-len * .85, -11, len, 22, 11) : g.rect(-len * .85, -11, len, 22); g.fill(); g.stroke(); for (let j = 0; j < 4; j++) { g.fillStyle = COL[j]; g.fillRect(-len * .75 + j * 26, -9, 13, 18); } g.restore(); };
  const boom = () => { for (let i = 0; i < (PHONE ? 38 : 62); i++) { const a = rand(-3.0, -.14), v = rand(350, 1250); L.push({ x: B.x + rand(-.5, .5) * B.r, y: B.y + rand(-.5, .5) * B.r, vx: Math.cos(a) * v * .75, vy: Math.sin(a) * v, r: rand(13, 21), rot: rand(0, 6), w: rand(-12, 12), s: pick(SP) }); } };
  const paper = (n, v) => { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), q = rand(.3, 1) * v; bits.push({ x: B.x + Math.cos(a) * B.r * .7, y: B.y + Math.sin(a) * B.r * .7, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 160, w: rand(6, 11), h: rand(14, 26), p: rand(0, 6), c: pick(COL), t: 0 }); } };
  let next = 0, open = false;
  k.loop((t, dt) => {
    g.clear(); kick += (0 - kick) * Math.min(1, dt * 7);
    if (next < 3 && t >= HITS[next]) { kick = next % 2 ? 1 : -1; hp--; next++; paper(next === 3 ? 60 : 16, next === 3 ? 620 : 330); snd("thud", { vol: .9, rate: 1.1 - next * .08 }); noise(.10, { vol: .3, hp: 1400 }); buzz(next === 3 ? 120 : 45); if (next === 3) { boom(); snd("popper", { vol: 1 }); snd("cheer", { vol: .5, at: 120 }); shake(); revealNow(); k.free(); } else speak(["아야!", "악!"][next - 1], 420); }
    if (hp > 0) { const p = lowBack(t / .35, 1.5); g.save(); g.translate(B.x, B.y); g.scale(p, p); g.translate(-B.x, -B.y); hung(t); g.restore(); }
    if (t > 4.0 && !open) { open = true; for (const a of L) a.vy -= rand(80, 320); }
    lowPhysics(L, dt, { floor: open ? null : H, bounce: .45 });
    for (const a of L) { if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * .5; } if (a.x > W - a.r) { a.x = W - a.r; a.vx = -Math.abs(a.vx) * .5; } if (a.hit > 420 && t - heard > .045) { heard = t; tone(rand(900, 1700), .035, { type: "triangle", vol: Math.min(.12, a.hit / 9000) }); } a.hit = 0; g.save(); g.translate(a.x, a.y); g.globalAlpha = .22; g.fillStyle = "#000"; g.beginPath(); g.arc(4, 6, a.r * .8, 0, 7); g.fill(); g.globalAlpha = 1; g.rotate(a.rot); g.drawImage(a.s, -a.r * 1.5, -a.r * 1.5, a.r * 3, a.r * 3); g.restore(); }
    for (const b of bits) { b.t += dt; if (b.t > 1.7) continue; const e = Math.exp(-2.6 * dt); b.vx *= e; b.vy = b.vy * e + 520 * dt; b.x += (b.vx + Math.sin(b.t * 7 + b.p) * 40) * dt; b.y += b.vy * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.p + b.t * 4); g.scale(Math.cos(b.t * 9 + b.p), 1); g.globalAlpha = 1 - mgSm(1.2, 1.7, b.t); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
    stick(t);
  });
  noiseF(.3, { type: "bandpass", freq: 3000, to: 1500, vol: .12 }); HITS.forEach((h) => k.at((h - .18) * 1000, () => noiseF(.18, { type: "bandpass", freq: 500, to: 2400, vol: .22 }))); k.at(4000, () => { snd("creak", { vol: .4 }); }); k.at(4850, k.end);
}

// 🐟 수족관 (4.9초)
function lowWater(k) {
  const P = lowPagePlace(), [bx, by] = P.b, br = P.br, F = [[.9, 1, .30, 0, .30], [1.15, -1, -.42, 1, .24], [1.35, 1, -.10, 2, .20], [1.6, -1, .62, 0, .16], [1.75, 1, -.72, 3, .17], [1.95, -1, .12, 3, .13], [1.3, -1, -.86, 2, .13]].map(([t, d, y, w, s]) => ({ t, d, y: y * P.hy, w, s: s * Math.min(1, .62 + P.hx * .22), v: rand(.95, 1.25) * Math.max(.9, P.hx * .72) }));
  const BB = Array.from({ length: 12 }, (_, i) => ({ t: rand(.4, 2.6), x: i < 5 ? bx + rand(-.7, .7) * br : rand(-.9, .9) * P.hx, r: rand(.012, .04), v: rand(.7, 1.2), p: rand(0, 6) })), full = P.hy + .12, bot = -P.hy - .1;
  const ok = lowScene(k, "water", P, (t) => {
    if (t > 4.6) return null; const lv = t < 3.35 ? mgMix(bot, full, lowEase((t - .15) / 1.35) * .75 + .25 * mgSm(.15, 1.5, t)) : mgMix(full, bot, Math.pow(mgCl((t - 3.35) / .75), 1.6)), wet = mgSm(by - .1, by + br, lv), f = wet * mgSm(1.0, 1.7, t) * (t > 3.35 ? wet : 1), a3 = 1;
    return { uN: mgSm(.05, .3, t) * (1 - mgSm(4.15, 4.5, t)), uLv: lv, uA3: a3, uP3: [bx + .05 * f * Math.sin(t * 1.7), by + f * (.09 + .035 * Math.sin(t * 2.6)), br * LO_B3 * (1 + .03 * f)], uM: shRot(.18 * f * Math.sin(t * 1.9), .22 * f * Math.sin(t * 1.4 + 1), .14 * f * Math.sin(t * 1.6)), uBare: 0, uBite: 0,
      uFi: F.flatMap((o) => { const a = t - o.t; return a < 0 || t > 3.9 ? [0, 0, 0, 0] : [(-P.hx - .5 + o.v * 2 * a) * o.d, o.y + .04 * Math.sin(a * 3 + o.w) - (t > 3.35 ? 4 * Math.pow(t - 3.35, 2) : 0), o.s * o.d, o.w]; }),
      uBb: BB.flatMap((b) => { const a = t - b.t, y = (b.x === bx ? by : -P.hy * .3) - .35 + b.v * a + .2 * a * a; return a < 0 || y > lv - .03 ? [0, 0, 0, 0] : [b.x + .03 * Math.sin(a * 6 + b.p), y, b.r * mgSm(0, .2, a), 0]; }) };
  }, { full: true });
  if (!ok) { veil("linear-gradient(rgba(60,150,230,.35), rgba(20,70,160,.55))", 3200, 34); ["🐟", "🐠", "🐡"].forEach((f, i) => flyBy(f, 2600, { y: 25 + i * 22, dir: i % 2 ? -1 : 1, delay: i * 300, size: 50 })); }
  noiseF(1.5, { type: "lowpass", freq: 500, to: 1500, vol: .4 }); snd("rain", { vol: .3 }); for (let i = 0; i < 9; i++) snd("bubble", { at: 500 + i * 230, vol: .38, rate: rand(.55, 1.1) }); k.at(1400, () => { tone(110, 1.9, { type: "sine", vol: .12, hold: true }); noiseF(1.9, { type: "lowpass", freq: 320, vol: .16 }); });
  k.at(1700, () => { revealNow(); lowSay(k, "꼬르륵", lowBtn().y - lowBtn().r * 1.55 - 40, 1000); snd("babble", { vol: .6, rate: .5 }); }); k.at(3350, () => { noiseF(.9, { type: "bandpass", freq: 1400, to: 260, vol: .4 }); tone(420, .8, { type: "sine", vol: .14, slide: .3 }); for (let i = 0; i < 6; i++) snd("bubble", { at: i * 90, vol: .5, rate: .5 + i * .07 }); buzz([30, 30, 30]); });
  k.at(4100, () => { snd("thud", { vol: .7 }); k.free(); }); k.at(4600, () => { setHint("방수 확인 완료"); btn.animate([{ rotate: "0deg" }, { rotate: "-6deg" }, { rotate: "6deg" }, { rotate: "-5deg" }, { rotate: "5deg" }, { rotate: "0deg" }], { duration: 380 }); burst(lowBtn().x, lowBtn().y, ["#bfe3ff", "#e6f4ff", "#8fd0ff"], 26, [3, 8], 4, [18, 32]); noise(.2, { vol: .15, hp: 3000 }); }); k.at(5300, k.end);
}

// ✨ 순간이동 (4.3초): 조각조각 흩어졌다 다른 곳에 나타남. 세 번째는 거꾸로 도착
function lowTele(k) {
  const P = lowPagePlace(), [bx, by] = P.b, br = P.br, m = (v, l) => mgCl(v, -l, l), S = [[bx, by], [m(bx - Math.max(br * 1.5, P.hx * .55), P.hx - br * 1.05), m(by + P.hy * .42, P.hy - br * 1.2)], [m(bx + Math.max(br * 1.5, P.hx * .55), P.hx - br * 1.05), m(by - P.hy * .45, P.hy - br * 1.1)], [bx, by]], G = [.25, 1.15, 2.05], OUT = .34, IN = .36;
  const ok = lowScene(k, "tele", P, (t) => {
    if (t > 3.95) return null; let i = 0, dz = 0, dir = 1; for (let j = 0; j < 3; j++) { if (t >= G[j]) { const u = t - G[j]; if (u < OUT) { i = j; dz = u / OUT; } else if (u < OUT + IN) { i = j + 1; dz = 1 - (u - OUT) / IN; dir = -1; } else { i = j + 1; dz = 0; } } }
    const fz = []; for (let j = 0; j < 3; j++) { const u = t - G[j]; if (fz.length < 12) { if (u > 0 && u < .7) fz.push(...S[j], Math.max(0, 1 - u / .7)); if (u > OUT && u < OUT + .75) fz.push(...S[j + 1], Math.max(0, 1 - (u - OUT) / .75)); } } while (fz.length < 12) fz.push(0, 0, 0);
    const ro = t > G[2] + OUT ? Math.PI * (1 - lowBack((t - 3.1) / .4, 1.6)) : 0;
    return { uN: mgSm(0, .22, t) * (1 - mgSm(3.6, 3.9, t)), uTe: [...S[i], dz, dir], uFz: fz, uRo: ro };
  }, { full: true });
  if (!ok) [[-110, -40], [100, 50], [0, -8]].forEach(([x, y], i) => k.at(G[i] * 1000, () => { btn.style.translate = `${x}px ${y}px`; })); k.on(() => { btn.style.translate = ""; });
  G.forEach((s, i) => { k.at(s * 1000, () => { tone(300, OUT, { type: "sawtooth", vol: .06, slide: 7 }); for (let j = 0; j < 9; j++) tone(rand(900, 3400), .05, { vol: .035, at: j * .034 }); noiseF(OUT, { type: "bandpass", freq: 600, to: 5200, vol: .2 }); buzz(20); }); k.at((s + OUT) * 1000, () => { tone(2300, IN, { type: "sawtooth", vol: .05, slide: .15 }); snd("dodge", { vol: .6, rate: 1 + i * .1 }); noiseF(.3, { type: "bandpass", freq: 4800, to: 400, vol: .2 }); tone(90, .25, { type: "sine", vol: .3, slide: .5 }); buzz(35); }); });
  k.at(2800, () => { revealNow(); lowSay(k, "…거꾸로 왔네", lowBtn().y - lowBtn().r * 1.55 - 30, 700); }); k.at(3100, () => { snd("spin", { vol: .7 }); }); k.at(3450, () => { snd("thud", { vol: .6 }); k.free(); }); k.at(4300, k.end);
}

// 🎰 복권 긁기 (최대 7초): 직접 긁을 수 있음. 가만히 두면 동전이 알아서 긁음
function lowLotto(k) {
  const W = Math.min(330, innerWidth * .88), H = W * .64, s = 2, d = k.div("low-lotto", `<h4>${tr("누르지 마시오 복권")}</h4><canvas></canvas><p>${tr("긁어 보세요")}</p>`); d.style.width = W + "px";
  const cv = d.querySelector("canvas"), g = cv.getContext("2d"), w = W - 32, h = H * .52; cv.width = w * s; cv.height = h * s; cv.style.width = w + "px"; cv.style.height = h + "px"; g.scale(s, s);
  const base = document.createElement("canvas"), b = base.getContext("2d"); base.width = cv.width; base.height = cv.height; b.scale(s, s); b.fillStyle = "#fffdf0"; b.fillRect(0, 0, w, h);
  const cell = w / 3, seven = (x) => { b.save(); b.translate(x, h / 2); b.font = `900 ${h * .72}px "Do Hyeon",sans-serif`; b.textAlign = "center"; b.textBaseline = "middle"; b.lineWidth = 9; b.strokeStyle = "#1a1a1a"; b.strokeText("7", 0, 4); const q = b.createLinearGradient(0, -h * .3, 0, h * .3); q.addColorStop(0, "#ff8a6b"); q.addColorStop(1, "#d3200a"); b.fillStyle = q; b.fillText("7", 0, 4); b.restore(); };
  seven(cell * .5); seven(cell * 1.5); b.save(); b.translate(cell * 2.5, h / 2); b.lineWidth = 5; b.strokeStyle = "#1a1a1a"; const q = b.createRadialGradient(-8, -8, 2, 0, 0, h * .3); q.addColorStop(0, "#fff7a8"); q.addColorStop(1, "#f2b400"); b.fillStyle = q; b.rotate(-.35); b.beginPath(); b.ellipse(0, 0, h * .31, h * .23, 0, 0, 7); b.fill(); b.stroke(); b.fillStyle = "#1a1a1a"; b.beginPath(); b.arc(-9, -4, 3.4, 0, 7); b.arc(9, -4, 3.4, 0, 7); b.fill(); b.beginPath(); b.arc(0, 9, 6, 3.5, 5.9); b.lineWidth = 3; b.stroke(); b.restore();
  b.strokeStyle = "rgba(0,0,0,.18)"; b.lineWidth = 2; [1, 2].forEach((i) => { b.beginPath(); b.moveTo(cell * i, 8); b.lineTo(cell * i, h - 8); b.stroke(); });
  const foil = document.createElement("canvas"), f = foil.getContext("2d"); foil.width = cv.width; foil.height = cv.height; f.scale(s, s); const fg = f.createLinearGradient(0, 0, w, h); ["#9ba1aa", "#d9dde3", "#a5abb4", "#e6e9ee", "#969ca6"].forEach((c, i) => fg.addColorStop(i / 4, c)); f.fillStyle = fg; f.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { f.fillStyle = `rgba(${pick(["255,255,255", "60,65,75"])},${rand(.05, .22)})`; f.fillRect(rand(0, w), rand(0, h), 1.6, 1.6); } f.font = '15px "Galmuri11",sans-serif'; f.fillStyle = "rgba(70,75,85,.55)"; f.textAlign = "center"; f.save(); f.rotate(-.3); for (let y = -40; y < h + 120; y += 27) for (let x = -20; x < w + 60; x += 92) f.fillText(tr("누르지 마시오"), x + y % 2 * 30, y); f.restore();
  const crumbs = k.cv(56), C = []; let sum = 0, done = false, mine = false, lastP = null, hot = 0; const seen = new Set();
  const paint = () => { g.globalCompositeOperation = "source-over"; g.drawImage(base, 0, 0, w, h); g.save(); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 5; g.shadowOffsetY = 3; g.drawImage(foil, 0, 0, w, h); g.restore(); }; paint();
  const scratch = (x, y) => {
    f.globalCompositeOperation = "destination-out"; f.lineCap = "round"; f.lineJoin = "round"; f.lineWidth = h * .30; f.strokeStyle = "#000"; f.beginPath(); const a = lastP || [x - .1, y]; f.moveTo(a[0], a[1]); f.lineTo(x, y); f.stroke(); const dist = Math.hypot(x - a[0], y - a[1]); lastP = [x, y]; paint(); sum += dist;
    const r = cv.getBoundingClientRect(); for (let i = 0; i < Math.min(4, dist / 6); i++) C.push({ x: r.left + x * r.width / w + rand(-14, 14), y: r.top + y * r.height / h + rand(-12, 12), vx: rand(-70, 70), vy: rand(-120, 10), s: rand(2, 5), t: 0 });
    if (performance.now() - hot > 55 && dist > 2) { hot = performance.now(); noise(.05, { vol: .14, hp: rand(2200, 3800) }); }
    for (let i = 0; i <= 4; i++) { const t = i / 4; seen.add(Math.floor(mgMix(a[0], x, t) / (w / 9)) + "," + Math.floor(mgMix(a[1], y, t) / (h / 3))); } if (seen.size >= 19) finish();
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; };
  let down = false; cv.addEventListener("pointerdown", (e) => { e.preventDefault(); mine = down = true; coin.style.opacity = 0; lastP = null; scratch(...pos(e)); }); const mv = (e) => { if (down && !done) scratch(...pos(e)); }, up = () => { down = false; lastP = null; }; addEventListener("pointermove", mv); addEventListener("pointerup", up); k.on(() => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); });
  k.loop((t, dt) => { crumbs.clear(); for (const c of C) { c.t += dt; if (c.t > .9) continue; c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; crumbs.globalAlpha = 1 - c.t / .9; crumbs.fillStyle = "#9da3ad"; crumbs.fillRect(c.x, c.y, c.s, c.s * .7); } crumbs.globalAlpha = 1;
    if (!mine && !done && t > 1.25) { const p = mgCl((t - 1.25) / 2.1), n = p * 13, i = Math.floor(n), u = n - i, x = w * (.04 + .92 * p), y = h * (i % 2 ? .90 - .80 * u : .10 + .80 * u); scratch(x, y); const r = cv.getBoundingClientRect(); coin.style.left = r.left + x + "px"; coin.style.top = r.top + y + "px"; coin.style.opacity = done ? 0 : 1; if (p >= 1) finish(); } });
  const coin = lowSvg(k, 62, 62, "-32 -32 64 64", `<circle r="29" fill="#f3b61f" stroke="#1a1a1a" stroke-width="4"/><circle r="21" fill="none" stroke="#a86f00" stroke-width="3"/><path d="M-20-14A25 25 0 0 1 4-24" stroke="#fff6c9" stroke-width="5" fill="none" stroke-linecap="round"/><text y="8" text-anchor="middle" font-family="Do Hyeon,sans-serif" font-size="24" fill="#7a4d00">1</text>`, 0, 0, 57); coin.style.opacity = 0; coin.style.translate = "31px 31px"; coin.style.margin = "-31px";
  const finish = () => {
    if (done) return; done = true; coin.style.opacity = 0; f.globalCompositeOperation = "source-over"; f.clearRect(0, 0, w, h); paint(); d.querySelector("p").textContent = tr("7 · 7 · … 레몬");
    tone(523, .12, { type: "triangle", vol: .12 }); tone(659, .12, { type: "triangle", vol: .12, at: .13 }); k.at(330, () => { snd("deflate", { vol: .7 }); });
    k.at(480, () => { const m = k.div("low-lose", tr("꽝")); m.style.fontSize = W * .34 + "px"; snd("stamp"); buzz(60); revealNow(); setHint("희귀한 꽝에 당첨됐다"); k.free(); k.anim(d, [{ rotate: "-2deg" }, { rotate: "1deg" }, { rotate: "-2deg" }], { duration: 160 }); });
    k.at(1750, () => { document.querySelectorAll(".low-lose").forEach((m) => k.anim(m, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" })); k.anim(d, [{ translate: "-50% -50%", rotate: "-2deg" }, { translate: "-50% 80vh", rotate: "24deg" }], { duration: 480, easing: "ease-in", fill: "forwards" }); noiseF(.4, { type: "bandpass", freq: 1200, to: 400, vol: .15 }); }); k.at(2300, k.end);
  };
  k.anim(d, [{ translate: "-50% 90vh", rotate: "18deg" }, { translate: "-50% -54%", rotate: "-4deg", offset: .7 }, { translate: "-50% -50%", rotate: "-2deg" }], { duration: 560, easing: "ease-out", fill: "forwards" }); noiseF(.4, { type: "bandpass", freq: 500, to: 1500, vol: .16 }); k.at(420, () => snd("stamp", { vol: .4, rate: 1.4 })); k.at(9000, finish);
}

// ☄️ 별똥별 (4.4초): 딱 하나. 가장 밝은 순간 시간이 느려지고, 소원 빌 시간 0.9초를 줌
function lowWish(k) {
  const P = lowPagePlace(), tall = P.hy > P.hx * 1.4, a = tall ? [1.35, P.hy * .97] : [P.hx + .25, P.hy * .95], b = tall ? [-1.7, P.hy * .97 - .95] : [-P.hx * .75, -P.hy * .55 + .1], S0 = 1.05, S1 = 2.35, at = (t) => t < S0 ? mgMix(0, .24, Math.pow(mgCl((t - .45) / (S0 - .45)), .85)) : t < S1 ? mgMix(.24, .33, (t - S0) / (S1 - S0)) : mgMix(.33, 1.05, Math.pow(mgCl((t - S1) / .42), 1.3));
  const zero = Array(40).fill(0), md = Array(20).fill(0).map((_, i) => i % 2 ? -1 : 0);
  const ok = showGL(k, MS, () => MS.texture("uPage", showPage()), (t) => { if (t > 3.65) return null; const e = at(t), slow = mgSm(S0 - .1, S0 + .15, t) * (1 - mgSm(S1, S1 + .1, t)), pos = [mgMix(a[0], b[0], e), mgMix(a[1], b[1], e) + (tall ? 0 : .16) * Math.sin(e * 3.14)];
    return [["night", { ...P.U, uN: mgSm(0, .45, t) * (1 - mgSm(3.05, 3.6, t)), uImp: 0, uMt: zero, uMd: md, uBig: [...pos, .045 + .035 * slow, t > .45 && t < S1 + .5 ? mgSm(.45, .6, t) * (1 - mgSm(S1 + .3, S1 + .5, t)) : 0], uRc: [b[0] - 1, b[1] - .75, .1], uRock: 0, uDent: 0, uHeat: 0, uSmoke: 0 }]]; });
  if (!ok) { const u = dimOut(.55); k.on(u); flyBy("☄️", 1700, { y: 2, size: 110, dy: 55, dir: -1 }); }
  k.at(450, () => { noiseF(.7, { type: "bandpass", freq: 700, to: 4600, vol: .25 }); tone(2600, .6, { type: "sine", vol: .06, slide: .6 }); });
  k.at(S0 * 1000, () => { tone(880, 1.35, { type: "sine", vol: .06, hold: true }); tone(1318, 1.35, { type: "sine", vol: .045, hold: true }); tone(70, .5, { type: "sine", vol: .25, slide: .6 }); snd("glint", { vol: .7, rate: .7 }); buzz(30);
    const e = k.div("low-wish", `<small>${tr("소원 접수 중")}</small><b>0.90</b><i></i>`), n = e.querySelector("b"), bar = e.querySelector("i"), t0 = performance.now(); k.every(33, () => { const v = Math.max(0, .9 - (performance.now() - t0) / 1300 * .9); n.textContent = v.toFixed(2); bar.style.scale = v / .9 + " 1"; }); [0, .32, .6, .8, .95, 1.08, 1.18].forEach((s) => tone(1100, .03, { vol: .06, at: s })); k.at(1310, () => e.remove()); });
  k.at(S1 * 1000, () => { noiseF(.5, { type: "bandpass", freq: 4200, to: 500, vol: .3 }); tone(1600, .5, { type: "sine", vol: .07, slide: .3 }); }); k.at(S1 * 1000 + 420, () => { revealNow(); const e = k.div("low-lose late", tr("접수 마감")); snd("stamp"); buzz(40); k.at(900, () => k.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" })); });
  k.at(3300, k.free); k.at(3650, () => { speak(pick(["못 빌었지?", "난 빌었는데", "너무 길게 빌었다"]), 1000); snd("babble", { vol: .5 }); }); k.at(4700, k.end);
}

// 📸 파파라치 (4.9초): 어둠 속 플래시 세례 → 내일 신문 1면
function lowPaparazzi(k) {
  const P = lowPagePlace(), hx = P.hx, hy = P.hy, C = [[-hx * .86, -hy * .55], [hx * .88, hy * .30], [-hx * .80, hy * .52], [hx * .80, -hy * .62], [0.05, hy * .90], [-hx * .30, -hy * .93], [hx * .35, -hy * .90]], SH = [[.45, 0], [.72, 1], [.95, 3], [1.08, 2], [1.28, 5], [1.36, 1], [1.52, 4], [1.62, 0], [1.72, 6], [1.80, 3]];
  const ok = lowScene(k, "flash", P, (t) => t > 4.35 ? null : { uN: mgSm(0, .3, t) * (1 - mgSm(3.9, 4.3, t)), uFs: C.flatMap((c, i) => [...c, SH.reduce((m, [s, j]) => j === i && t >= s ? Math.max(m, Math.exp(-(t - s) * 12)) : m, 0)]) });
  if (!ok) [0, 220, 380, 700].forEach((ms) => k.at(ms, flash));
  SH.forEach(([s]) => k.at(s * 1000, () => { noise(.03, { vol: .3, hp: 2600 }); k.at(45, () => noise(.04, { vol: .22, hp: 1800 })); tone(rand(5200, 7600), .28, { type: "sine", vol: .018, slide: 1.3 }); })); [450, 1080, 1520].forEach((ms) => k.at(ms, () => buzz(20))); snd("babble", { vol: .35, at: 250, rate: .8 }); snd("babble", { vol: .3, at: 700, rate: 1.1 });
  k.at(150, () => { btnFace(k, "happy"); }); k.at(700, () => lowSay(k, "여기 봐주세요!", 96, 700, innerWidth * .28)); k.at(1200, () => lowSay(k, "또 눌렸다면서요?", innerHeight - 120, 800, innerWidth * .68));
  k.at(2050, () => {
    const w = Math.min(380, innerWidth * .88), d = k.div("low-news", `<div class="nm">${tr("버튼일보")}</div><div class="ln"><span>${tr("제 1면")}</span><span>${tr("호외")}</span><span>${tr("값 1원")}</span></div><h3>${tr("누르지 마시오, 또 눌렸다")}</h3><div class="row"><div class="ph"></div><div class="tx">${"<i></i>".repeat(9)}</div></div><div class="cp">${tr("범인은 \"손가락이 미끄러졌다\" 주장")}</div>`); d.style.width = w + "px"; const c = lowBtnPic(lowLabel()); d.querySelector(".ph").appendChild(c);
    k.anim(d, [{ scale: ".02", rotate: "-1080deg" }, { scale: "1.06", rotate: "-3deg", offset: .86 }, { scale: "1", rotate: "-4deg" }], { duration: 720, easing: "cubic-bezier(.3,.1,.5,1)", fill: "forwards" }); noiseF(.7, { type: "bandpass", freq: 600, to: 2600, vol: .22 }); for (let i = 0; i < 6; i++) tone(180, .04, { type: "triangle", vol: .12, at: i * .11 });
    k.at(700, () => { snd("stamp", { vol: 1 }); snd("thud", { vol: .6 }); buzz(70); revealNow(); }); k.at(1900, () => { k.free(); k.anim(d, [{ translate: "-50% -50%", rotate: "-4deg" }, { translate: "-50% 90vh", rotate: "14deg" }], { duration: 420, easing: "ease-in", fill: "forwards" }); snd("dodge", { vol: .4 }); }); });
  k.at(4950, k.end);
}

// 💓 심장 박동 (4.9초): 버튼 속에서 심장이 뛰고 심전도가 하트를 그림
function lowHeart(k) {
  const P = lowPagePlace(), GAP = .56, T0 = .3, T1 = 2.85, v = (2 * P.hx + .3) / (T1 - T0), fr = 1 / (v * GAP), x = (t) => -P.hx - .15 + (t - T0) * v, beats = []; for (let n = -9; n < 10; n++) { const t = ((n + .5) / fr + P.hx + .15) / v + T0; if (t > .35 && t < T1 - .1) beats.push(t); } beats.push(3.42, 3.95);
  const ok = lowScene(k, "heart", P, (t) => t > 4.75 ? null : { uN: mgSm(0, .4, t) * (1 - mgSm(4.35, 4.7, t)), uB2: beats.reduce((m, b) => { const u = t - b; return u < 0 ? m : m + Math.exp(-u * 8) * (b > 3 ? 1.15 : .9) + (u > .16 ? .5 * Math.exp(-(u - .16) * 8) : 0); }, 0), uX2: x(t), uHe: mgSm(2.85, 3.42, t), uFr: fr });
  if (!ok) btn.animate([{ scale: "1" }, { scale: "1.12", offset: .1 }, { scale: "1", offset: .2 }, { scale: "1.07", offset: .3 }, { scale: "1", offset: .45 }, { scale: "1" }], { duration: 700, iterations: 5 });
  beats.forEach((b) => { cine.heartbeat(b); k.at(b * 1000, () => { buzz([30, 90, 20]); if (b < 3) tone(1050, .07, { type: "sine", vol: .09 }); }); });
  k.at(2850, () => { [523, 659, 784].forEach((f, i) => tone(f, .7, { type: "sine", vol: .07, at: i * .13 })); }); k.at(3420, () => { revealNow(); snd("glint", { vol: .7 }); tone(1047, .9, { type: "sine", vol: .08 }); }); k.at(4000, k.free); k.at(4720, () => { btnFace(k, "love"); speak("책임져", 1000); snd("babble", { vol: .5 }); }); k.at(5700, k.end);
}
