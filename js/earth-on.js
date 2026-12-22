// 신화 3 · 지구 전원 버튼 (30초). WebGL로 직접 그림 (외부 라이브러리 없음)
// 필요: tools.js, audio.js, sounds.js, cinematics.js(cineKit, PHONE, flash)  ·  부르는 곳: events/mythic.js
//
//  0.0 뚜껑: 어둠 속 버튼, 잠금 3개가 풀림 → 버튼이 아래로 떨어짐
//  3.4 추락: 버튼 밑 수직 통로로 지구 중심까지
// 10.6 심장: 멈춰 있던 고리 5개가 하나씩 맞물림 → 16.0 꺼짐 → 정적
// 17.0 점화: 빛기둥과 함께 통로를 거꾸로 솟구침
// 18.9 켜짐: 깜깜한 지구에 한국부터 불이 번짐 → 고리 + 빛기둥 = 전원 기호 → 버튼으로 돌아옴
//
// 소리는 assets/sfx/myth/earth_on.mp3 한 파일에 전부 들어 있음 (30초, 위 시각에 맞춰 만듦).
// 시각을 바꾸면 소리와 어긋나므로 같이 고칠 것 → 만드는 스크립트: tools/earth-on-sound.py

const EO = { gl: null, canvas: null, progs: null, tex: null, map: null };
const EO_SND = "my_earth_on";

/* ---------- 셰이더 ---------- */
// 공통: uC = 화면 중심(uv), uv = 짧은 변 기준 -1~1
const EO_HEAD = `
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

// 통로: 원통을 수식으로 바로 계산 (광선 행진 없음 → 폰에서도 가벼움)
const EO_SHAFT = EO_HEAD + `
uniform float uZ,uV,uP,uRoll,uBeam,uLid,uEnd; uniform vec2 uOff,uTilt;
void main(){
  vec2 uv=screen(); float cr=cos(uRoll),sr=sin(uRoll); uv=mat2(cr,-sr,sr,cr)*uv;
  vec3 o=vec3(uOff,uZ), d=vec3(uv*uFov,1.);
  float A=dot(d.xy,d.xy)+1e-6,B=dot(o.xy,d.xy),C=dot(o.xy,o.xy)-1.;
  float t=(-B+sqrt(max(B*B-A*C,0.)))/A; vec3 p=o+d*t;
  if(uZ<0.){ vec2 m=o.xy+d.xy*(-uZ); if(dot(m,m)>1.){ gl_FragColor=vec4(0.); return; } }   // 입구 바깥은 투명 (뒤의 어둠이 보임)
  float a=atan(p.y,p.x)/6.28318+.5, z=p.z;
  float px=2./min(uRes.x,uRes.y)*uFov, blur=uV*.011+px*t*t*1.2;
  // 색: 차가운 강철 → 달궈진 주황 → 하얀 금빛
  vec3 lamp=mix(vec3(.45,.8,1.),vec3(1.,.36,.08),smoothstep(.25,.75,uP)); lamp=mix(lamp,vec3(1.,.82,.5),max(uBeam,smoothstep(.85,1.,uP)*.6));
  vec3 steel=mix(vec3(.10,.12,.15),vec3(.16,.09,.06),uP);
  // 벽판
  float L=3.,zi=floor(z/L),zf=z/L-zi; float near=exp(-t*.055);
  vec2 cell=vec2(floor(a*24.),floor(z/1.5)); float r=h2(cell+3.7),det=exp(-blur*2.2);
  float seam=min(abs(fract(a*24.)-.5),abs(fract(z/1.5)-.5)*1.4); seam=smoothstep(.5,.46,seam)*smoothstep(.36,.46,1.-seam);
  vec3 col=steel*(.35+.65*mix(.5,r,det));
  col*=mix(1.,.45+.55*seam,det);
  float pipe=pow(abs(sin(a*6.28318*9.)),14.); col+=steel*pipe*.9;
  float dz=abs(zf-.5)*L, w=.045+blur*.5;
  float ring=exp(-dz*dz/(w*w))*.045/w*(.25+.75*step(.12,fract(a*8.+h1(zi))));
  float spill=1./(1.+dz*dz*5.);
  col*=.3+2.6*spill; col+=lamp*steel*spill*5.;
  col+=lamp*ring*3.6;
  // 세로로 뻗은 레일 불빛 4줄
  float ra=abs(fract(a*4.+.12)-.5)/4.*6.28318, rw=.012+px*t*.7; float rail=exp(-ra*ra/(rw*rw))*.012/rw;
  col+=lamp*rail*(1.6+1.4*step(.5,fract(z*.08-uT*1.5)));
  // 작은 창문들
  vec2 wc=vec2(a*96.,z*2.6),wi=floor(wc),wf=abs(fract(wc)-.5);
  col+=vec3(1.,.75,.4)*step(.93,h2(wi+9.))*step(wf.x,.28)*step(wf.y,.3)*det*1.6;
  col*=near;
  // 가로지르는 칸막이 테 (앞에서부터 6장)
  float k0=ceil((uZ+.3)/14.);
  for(int i=0;i<6;i++){ float pz=(k0+float(i))*14.; if(pz<7.) continue; float tt=pz-uZ; if(tt>t) break; vec2 q=o.xy+d.xy*tt; float rr=length(q);
    float qa=atan(q.y,q.x)/6.28318+h1(pz)+uT*.02*(h1(pz+2.)-.5); float tooth=.80+.05*step(.5,fract(qa*18.));
    float arm=step(abs(fract(qa*3.)-.5),.028/max(rr,.05))*step(.34,rr)+step(abs(rr-.34),.03);
    float open=smoothstep(0.,1.,1.-uBeam);
    if(rr>tooth||(arm>.5&&open>.5&&h1(pz+5.)>.45)){ float f=exp(-tt*.05); float e=exp(-abs(rr-tooth)*38.)+.5*exp(-abs(rr-.34)*50.);
      col=(steel*.5*(.6+.4*h2(floor(vec2(qa*36.,rr*14.))))+lamp*e*1.1)*f; t=tt; break; } }
  // 스쳐 가는 먼지 줄기
  float sa=atan(uv.y,uv.x)/6.28318*70.,si=floor(sa); float sr1=.3+.55*h1(si+1.); float st=sr1/max(length(uv)*uFov,.001);
  if(st<t){ float sz=(uZ+st)*.12+h1(si)*7.; float len=clamp(uV*.012,.03,.5);
    col+=lamp*smoothstep(1.-len,1.,fract(sz))*step(.55,h1(si+floor(sz)*3.1))*exp(-pow(fract(sa)-.5,2.)*50.)*exp(-st*.12)*clamp(uV*.035,0.,1.2); }
  // 먼저 떨어지는 버튼(뚜껑)
  if(uLid>0.){ vec3 n=normalize(vec3(uTilt,1.)); float lt=dot(vec3(0,0,uLid)-o,n)/dot(d,n); vec3 q=o+d*lt-vec3(0,0,uLid); float lr=length(q);
    if(lt>0.&&lt<t&&lr<.93){ vec3 red=vec3(.75,.042,.013)*(1.05+.3*dot(q.xy,vec2(-.5,.8))); red*=mix(1.,.45,smoothstep(.80,.83,lr));
      red*=.45+.55*exp(-uZ*.02); red+=lamp*.3*smoothstep(.87,.93,lr); red+=vec3(1.)*.5*smoothstep(.2,.13,length((q.xy-vec2(-.42,.5))*vec2(1.,1.7)));
      col=red*exp(-max(lt-3.,0.)*.03); t=lt; } }
  // 끝에서 올라오는 빛
  float rc=length(d.xy); col+=lamp*(.05+uP*.35)*exp(-rc*(7.-uP*3.))+vec3(1.,.8,.5)*uEnd*exp(-rc*(9.-8.*uEnd))*4.;
  // 솟구치는 빛기둥 (통로 한가운데)
  if(uBeam>0.){ vec2 c=cross(vec3(o.xy,0.),vec3(d.xy,1.)).xy; float bd=abs(o.x*d.y-o.y*d.x)/max(length(d.xy),.02);
    float along=dot(-o.xy,d.xy)/A; float vis=smoothstep(-.5,.5,along); bd=mix(length(o.xy),bd,vis);
    float fl=.75+.5*n2(vec2(along*.5-uT*24.,1.)); col+=(vec3(1.,.72,.32)*.03/(bd*bd+.012)+vec3(1.,.95,.85)*.006/(bd*bd+.0012))*fl*uBeam*.6;
    col+=vec3(1.,.62,.25)*near*uBeam*.35*(.5+r*.5); }
  gl_FragColor=finish(col,1.); }
`;

// 심장: 구 + 두께 있는 고리 5개 (전부 수식 교차)
const EO_CORE = EO_HEAD + `
uniform vec3 uCam; uniform float uCore,uHeat,uWave; uniform mat3 uRot[5]; uniform float uLit[5];
void main(){
  vec2 uv=screen(); vec3 o=uCam,f=normalize(-o),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 d=normalize(f+(uv.x*r+uv.y*u)*uFov);
  float px=2./min(uRes.x,uRes.y)*uFov;
  vec3 hot=mix(vec3(1.,.25,.06),vec3(1.,.78,.42),uHeat);
  // 먼 벽: 안쪽에서 본 거대한 공 모양 구조물
  float wb=dot(o,d),wt=-wb+sqrt(wb*wb-dot(o,o)+900.); vec3 wp=(o+d*wt)/30.;
  vec2 sp=vec2(atan(wp.x,wp.z)*14.,wp.y*18.),si=floor(sp),sf=abs(fract(sp)-.5);
  float g=max(smoothstep(.44,.5,sf.x),smoothstep(.44,.5,sf.y));
  vec3 col=hot*(.014+.075*uCore*uCore)*(.4+.6*h2(si))+hot*g*.02*uCore;
  vec2 lp=sp*5.; vec2 lf=fract(lp)-.5; col+=vec3(1.,.7,.4)*step(.9,h2(floor(lp)+5.))*exp(-dot(lf,lf)*30.)*.35*(.25+uCore);
  float tm=1e4; vec3 hit=vec3(0.);
  // 심장
  float R=.95*sqrt(clamp(uCore*1.2,0.,1.)); float b=dot(o,d),c=dot(o,o)-R*R,D=b*b-c; vec3 cl=o-d*b; float cd=length(cl);
  if(D>0.&&R>.02){ tm=-b-sqrt(D); vec3 n=(o+d*tm)/R; vec2 q=vec2(atan(n.x,n.z)*2.,n.y*3.); float s=fbm(q*2.2+vec2(uT*.35,-uT*.2)); s=fbm(q*2.+s*2.5);
    float rim=1.-max(dot(n,-d),0.); hit=hot*(.35+2.6*pow(s,1.6)*1.8+rim*1.6)*(.25+uCore*1.5); }
  // 고리
  for(int i=0;i<5;i++){ float fi=float(i); mat3 M=uRot[i]; vec3 ro=o*M,rd=d*M;    // 고리 기준 좌표로
    float r0=1.55+fi*.62+fi*fi*.025, r1=r0+.40+.03*fi, h=.10+.02*fi; float best=tm; vec3 bn; vec3 bp; bool ok=false;
    for(int s=0;s<2;s++){ float sg=s==0?1.:-1.; float t=(sg*h-ro.z)/rd.z; vec3 q=ro+rd*t; float l=length(q.xy); if(t>0.&&t<best&&l>r0&&l<r1){ best=t;bp=q;bn=vec3(0,0,sg);ok=true; } }
    float a=dot(rd.xy,rd.xy),bb=dot(ro.xy,rd.xy),cc=dot(ro.xy,ro.xy);
    float e=bb*bb-a*(cc-r1*r1); if(e>0.){ float t=(-bb-sqrt(e))/a; vec3 q=ro+rd*t; if(t>0.&&t<best&&abs(q.z)<h){ best=t;bp=q;bn=vec3(q.xy/r1,0);ok=true; } }
    e=bb*bb-a*(cc-r0*r0); if(e>0.){ float t=(-bb+sqrt(e))/a; vec3 q=ro+rd*t; if(t>0.&&t<best&&abs(q.z)<h){ best=t;bp=q;bn=vec3(-q.xy/r0,0);ok=true; } }
    if(ok){ tm=best; float l=length(bp.xy),x=(l-r0)/(r1-r0),an=atan(bp.y,bp.x)/6.28318; float N=24.+fi*12.;
      vec2 ce=vec2(floor(an*N),floor(x*3.)); float pa=h2(ce+fi*7.); float gr=smoothstep(.47,.5,abs(fract(an*N)-.5));
      vec3 L=-bp/length(bp); float dif=max(dot(bn,L),0.),fall=13./(3.+dot(bp,bp)); 
      vec3 m=vec3(.20,.19,.205)*(.45+.8*pa)*(1.-.7*gr); float inner=step(.5,-dot(bn,bp)/l);
      hit=m*(.16+hot*uCore*fall*(dif*3.4+.75)); hit+=hot*inner*uCore*fall*.7;
      vec3 vv=normalize(ro-bp); float sp2=pow(max(dot(reflect(-L,bn),vv),0.),20.); hit+=hot*sp2*uCore*fall*1.3;
      hit+=vec3(.25,.42,.7)*(.05*(.4+pa)+.22*pow(1.-abs(dot(bn,vv)),3.))*step(.05,uCore);                                        // 차가운 테두리 빛
      if(abs(bn.z)>.5){ float tk=step(.72,x)*step(x,.86)*step(abs(fract(an*N*3.)-.5),.2+.12*step(.5,h1(ce.x+fi))); 
        float ln=exp(-pow((x-.13)*22.,2.)); float sw=step(fract(an+.25),uLit[i]*1.001);
        hit+=(vec3(1.,.86,.6)*(ln*2.4+tk*1.5)*sw)*min(uLit[i]*4.,1.)+hot*tk*.10*uCore; }
    } }
  col=mix(col,hit,step(tm,9e3));
  // 심장 둘레의 빛 (고리에 가리면 약하게)
  float occ=step(-b,tm+.3)*.72+.28; occ=max(occ,step(D,0.)*0.);
  float gl=uCore*uCore*(.55/(cd*cd+.16)+.34/(cd+.3)); float ang=atan(uv.y,uv.x); float ray=.7+.6*n2(vec2(ang*5.,uT*.5))*n2(vec2(ang*13.+4.,-uT*.7));
  col+=hot*gl*occ*ray*1.25;
  col+=vec3(1.,.9,.7)*exp(-pow((length(uv)-uWave)*9.,2.))*step(.001,uWave)*exp(-uWave*1.3)*1.1;     // 맞물릴 때 충격파
  col*=1.-.35*dot(uv,uv)*.3;
  gl_FragColor=finish(col,1.); }
`;

// 지구: uKor = 한국 방향. uWave = 불이 번진 각도(0~π)
const EO_EARTH = EO_HEAD + `
uniform sampler2D uMap; uniform vec3 uCam,uUp,uKor,uE1,uE2,uSun; uniform float uWave,uSunI,uBeamL,uBeamI,uRingR,uGap,uEarth,uRingI,uLock; uniform vec3 uRN[3];
vec2 ll(vec3 n){ return vec2(atan(n.x,n.z)/6.28318+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159); }
void main(){
  vec2 uv=screen(); vec3 o=uCam,f=normalize(-o),r=normalize(cross(f,uUp)),u=cross(r,f);
  vec3 d=normalize(f+(uv.x*r+uv.y*u)*uFov); float px=2./min(uRes.x,uRes.y)*uFov;
  vec3 col=vec3(0.),gold=vec3(1.,.70,.30);
  // 별
  vec3 ad=abs(d); vec2 sq=ad.x>ad.y&&ad.x>ad.z?d.yz/d.x:(ad.y>ad.z?d.xz/d.y+7.:d.xy/d.z+13.);
  for(int i=0;i<2;i++){ float s=i==0?46.:95.; vec2 q=sq*s,ii=floor(q); float h=h2(ii+3.); vec2 ff=fract(q)-.5-(vec2(h2(ii+1.),h2(ii+2.))-.5)*.6;
    float w=max(.045,px*s*.8); col+=mix(vec3(.7,.82,1.),vec3(1.,.85,.7),h2(ii+8.))*step(.9,h)*exp(-dot(ff,ff)/(w*w))*(h-.88)*8.; }
  col+=vec3(.02,.03,.06)*fbm(sq*3.);
  float b=dot(o,d),c=dot(o,o)-1.,D=b*b-c,tm=1e4; vec3 cp=o-d*b; float cd=length(cp); float all=smoothstep(2.,3.1,uWave);
  if(D>0.){ tm=-b-sqrt(D); vec3 n=o+d*tm; vec2 m=ll(n);
    float sd=(texture2D(uMap,vec2(m.x,m.y*.4985+.0005)).r*255.-128.)/8.; float land=smoothstep(-.35,.35,sd);
    vec2 tp=vec2(m.x*46.,m.y*23.); float ter=fbm(tp*2.); float g=acos(clamp(dot(n,uKor),-1.,1.)); float fr=max(dot(n,-d),0.);
    vec3 e=mix(vec3(.006,.012,.026),vec3(.026,.032,.042)*(.45+1.2*ter),land);
    e+=vec3(.02,.05,.11)*pow(1.-fr,3.);
    // 낮 쪽
    float sun=dot(n,uSun),day=smoothstep(-.12,.4,sun)*uSunI; vec3 dayc=mix(vec3(.015,.07,.19),mix(vec3(.08,.15,.05),vec3(.34,.26,.15),smoothstep(.35,.62,ter)),land);
    float cl=smoothstep(.52,.78,fbm(tp*1.3+vec2(uT*.02,ter*1.5))); dayc=mix(dayc,vec3(.75),cl*.75); e+=dayc*day*1.5+vec3(1.,.35,.1)*smoothstep(.16,0.,abs(sun-.02))*uSunI*.16;
    // 번지는 불빛
    float on=smoothstep(uWave,uWave-.10,g),front=exp(-abs(g-uWave)*mix(30.,14.,min(uWave,1.)))*step(.002,uWave)*(1.-smoothstep(2.7,3.1,uWave)); float back=exp(-max(uWave-g,0.)*3.)*on;
    float br=atan(dot(n,uE2),dot(n,uE1))/6.28318; float jit=n2(vec2(br*40.,g*9.)); 
    float ct=texture2D(uMap,vec2(m.x,.5015+m.y*.4980)).r;
    e+=gold*ct*on*(3.4+back*4.)*(1.-day*.85);  e+=vec3(1.,.9,.7)*pow(ct,3.)*on*1.4*(1.-day);
    e+=gold*exp(-abs(sd)*1.5)*(front*2.2+back*.55+on*.16)*(1.-day*.7);
    e+=gold*land*(back*.12+on*.035);
    float bz=abs(fract(br*36.+(jit-.5)*.8*g)-.5); float seg=smoothstep(.10,.0,bz*max(sin(g),.05))*step(.35,h1(floor(br*36.)));
    e+=vec3(1.,.8,.48)*seg*(front*1.8+back*.32*step(.4,fract(g*5.-uT*2.5)));
    float gr=abs(fract(g*14.)-.5); e+=gold*smoothstep(.47,.5,gr)*back*.22;
    e+=vec3(1.,.82,.5)*front*(.55+.8*jit);
    e+=(vec3(1.,.85,.6)*.0009/(g*g+.0003)+gold*.006/(g*g+.02))*uBeamI;
    col=e*uEarth; } else col*=uEarth;
  // 대기
  float hh=max(cd-1.,0.); vec3 lim=normalize(cp); float ls=smoothstep(-.35,.8,dot(lim,uSun))*uSunI;
  float at=D>0.?pow(1.-sqrt(max(D,0.)),6.)*.5:exp(-hh*26.); vec3 ac=mix(vec3(.10,.24,.55),vec3(.55,.42,.24),all*.35);
  if(b<0.) col+=ac*at*(.35+.55*all+3.4*ls)*uEarth+gold*exp(-hh*7.)*step(D,0.)*all*.10*uEarth;
  // 해
  float sdn=max(dot(d,uSun),0.); if(D<0.) col+=uSunI*uEarth*vec3(1.,.85,.6)*(pow(sdn,9000.)*8.+pow(sdn,700.)*.5+pow(sdn,50.)*.22);
  // 고리 (전원 기호의 동그라미)
  vec3 kp=uKor-f*dot(uKor,f); vec3 up=normalize(kp);
  for(int i=0;i<3;i++){ vec3 n=uRN[i]; float dn=dot(d,n); float t=-dot(o,n)/dn; if(t<0.||abs(dn)<.004) continue; vec3 q=o+d*t; float l=length(q),x=l-uRingR;
    float w=.034,aa=px*t/max(abs(dn),.15); float body=smoothstep(w+aa,w-aa,abs(x)); float gp=acos(clamp(dot(q/l,up),-1.,1.)); float open=smoothstep(uGap-.012,uGap+.012,gp);
    float vis=step(t,tm)*open*uRingI; vec3 sd2=cross(n,up); float an=atan(dot(q,sd2),dot(q,up))/6.28318;
    float tk=.55+.45*step(.18,fract(an*120.+uT*float(i-1)*.4)); float core=mix(tk*.9,1.6,uLock);
    col+=(vec3(1.,.84,.56)*body*core+gold*(.012/(x*x*6.+.012))*.22*(.5+uLock*1.2)*open)*vis*(i==0?1.:1.-uLock)*(1.+uLock*.5); }
  // 빛기둥
  float kd=dot(uKor,d); vec3 w0=o; float bk=dot(w0,uKor),s=(bk-b*kd)/(1.-kd*kd+1e-5); s=clamp(s,1.,1.+uBeamL); vec3 bp=uKor*s; float bt=dot(bp-o,d); float bd=length(o+d*bt-bp);
  if(bt>0.&&(bt<tm||s<1.02)){ float wd=.010+px*bt*.8; float fl=.8+.4*n2(vec2(s*6.-uT*14.,3.)); fl=mix(fl,1.,uLock);
    float bar=smoothstep(.034+px*bt,.034-px*bt,bd)*uLock; float end=mix(exp(-(s-1.)*.09),1.,uLock);
    col+=(vec3(1.,.95,.85)*exp(-bd*bd/(wd*wd))*2.6*(1.-uLock)+vec3(1.,.84,.56)*bar*3.+gold*.0016/(bd*bd+.0016)*(.55+uLock*.25))*fl*uBeamI*end; }
  float a=max(uEarth,clamp(max(col.r,max(col.g,col.b))*1.3,0.,1.));
  gl_FragColor=finish(col,1.); if(uEarth<1.) gl_FragColor=vec4(gl_FragColor.rgb,a); }
`;

/* ---------- 준비: 룰렛이 도는 동안 미리 (소리·지도 받기, 셰이더 만들기) ---------- */
function earthOnPrep() {
  if (!KNOWN.has(EO_SND)) {
    KNOWN.add(EO_SND);
    if (!WEB_OK) { const a = new Audio(sfxUrl(EO_SND)); a.preload = "auto"; a.load(); SFX[EO_SND] = a; }
  }
  bufLoad(EO_SND);
  if (!EO.map) EO.map = new Promise((ok) => {
    const s = document.createElement("script"); s.src = "assets/myth/earth-map.js";
    s.onload = () => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = window.EARTH_MAP; };
    s.onerror = () => { EO.map = null; ok(null); };
    document.head.appendChild(s);
  });
  if (!EO.gl) try { eoBuild(); } catch (e) { console.warn("[지구 전원 버튼] WebGL 준비 실패", e); EO.gl = null; }
}
function eoBuild() {
  const cv = document.createElement("canvas"); cv.className = "eo-canvas";
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }");
  const make = (src) => {
    const fs = sh(gl.FRAGMENT_SHADER, src), p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    return { p, fs, loc: {} };
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  EO.progs = { shaft: make(EO_SHAFT), core: make(EO_CORE), earth: make(EO_EARTH) };
  EO.canvas = cv; EO.gl = gl; EO.tex = null;
  cv.addEventListener("webglcontextlost", () => { EO.gl = null; });   // 다음에 다시 만듦
}
// 연출 시작 직전: 컴파일이 끝났는지 확인 + 한 번씩 그려서 첫 프레임 멈칫을 없앰
function eoReady(map) {
  const gl = EO.gl; if (!gl || !map) return false;
  for (const k in EO.progs) {
    const P = EO.progs[k];
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { console.warn("[지구 전원 버튼] 셰이더", k, gl.getShaderInfoLog(P.fs) || gl.getProgramInfoLog(P.p)); return false; }
  }
  if (!EO.tex) {
    EO.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, EO.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  EO.canvas.width = EO.canvas.height = 8;
  for (const k in EO.progs) eoDraw(k, {});
  return true;
}
function eoDraw(name, U) {
  const gl = EO.gl, P = EO.progs[name], cv = EO.canvas;
  gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P.p);
  U = { uRes: [cv.width, cv.height], uC: [0, 0], uFlash: 0, ...U };
  for (const k in U) {
    if (!(k in P.loc)) P.loc[k] = gl.getUniformLocation(P.p, k);
    const l = P.loc[k], v = U[k]; if (!l) continue;
    if (typeof v === "number") gl.uniform1f(l, v);
    else if (k === "uRot") gl.uniformMatrix3fv(l, false, v);
    else if (k === "uLit") gl.uniform1fv(l, v);
    else if (k === "uRN") gl.uniform3fv(l, v);
    else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform3fv(l, v);
  }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ---------- 계산 도구 ---------- */
const eoCl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eoSm = (a, b, x) => { x = eoCl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const eoMix = (a, b, t) => a + (b - a) * t;
const eoV = {
  add: (a, b, k = 1) => a.map((x, i) => x + b[i] * k),
  mul: (a, k) => a.map((x) => x * k),
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); },
};
// x축으로 ax, y축으로 ay 돌린 행렬 (열 우선)
function eoRot(ax, ay) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay);
  return [c, 0, -d, d * b, a, c * b, d * a, -b, c * a];
}

/* ---------- 연출 ---------- */
function mythEarthOn() {
  earthOnPrep();
  const k0 = cineKit(); k0.div("m-black");
  // 소리·지도가 덜 왔으면 검은 화면에서 최대 2.5초만 기다림
  const wait = (p) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => later(() => r(null), 2500))]);
  return Promise.all([wait(EO.map), wait(sfxLoading[EO_SND])]).then(([map]) => new Promise((res) => {
    let ok = false;
    try { ok = eoReady(map); } catch (e) { console.warn("[지구 전원 버튼]", e); }
    k0.clean();
    eoPlay(ok, res);
  }));
}
function eoPlay(webgl, res) {
  const k = cineKit(), { at } = k;
  const rb = btn.getBoundingClientRect(), bx = rb.left + rb.width / 2, by = rb.top + rb.height / 2, br = rb.width / 2;
  const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
  k.bars(); setHint("");
  k.s("earth_on");

  /* 1막: 어둠 속 버튼 + 잠금 3개 */
  const dark = k.div("eo-dark");
  dark.style.setProperty("--x", bx + "px"); dark.style.setProperty("--y", by + "px"); dark.style.setProperty("--r", br * 1.03 + "px");
  dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
  const lock = k.div("eo-lock", `<svg viewBox="-100 -100 200 200">${[0, 1, 2].map((i) =>
    `<g transform="rotate(${i * 120})"><path d="M-62 -36 A72 72 0 0 1 62 -36" pathLength="1"/><rect x="-7" y="-88" width="14" height="22" rx="2"/></g>`).join("")}</svg>`);
  Object.assign(lock.style, { left: bx + "px", top: by + "px", width: br * 2.9 + "px", height: br * 2.9 + "px" });
  at(700, () => k.title("버튼인 줄 알았겠지만", 2300, "low eo-line"));
  const bolts = [...lock.querySelectorAll("g")];
  [1200, 1900, 2600].forEach((ms, i) => at(ms, () => {
    bolts[i].classList.add("open"); buzz([50]);
    btn.animate([{ rotate: i * 40 + "deg" }, { rotate: i * 40 + 46 + "deg", offset: .6 }, { rotate: (i + 1) * 40 + "deg" }], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1)", fill: "forwards" });
    dark.animate([{ filter: "none", scale: 1 }, { scale: 1.012 }, { scale: 1 }], { duration: 220 });
  }));
  at(2600, () => { btn.innerHTML = ""; });
  at(3250, () => k.title("뚜껑이었다", 2100, "high eo-title"));
  at(3400, () => { buzz([120]); lock.remove(); if (webgl) $("#stage").style.visibility = "hidden"; });

  /* 화면 그리기 (WebGL이 안 되는 기기는 소리·자막·번쩍임만) */
  const meter = k.div("eo-meter"); meter.hidden = true;
  if (webgl) eoRun(k.add(EO.canvas), now, { bx, by, br, meter });
  else { const g = k.div("eo-plain"); g.style.opacity = 0; at(3400, () => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, fill: "forwards" })); }

  at(10600, () => { meter.hidden = true; buzz([200]); });
  at(11900, () => k.title("지구는 아직", 2000, "low eo-line"));
  at(13900, () => k.title("켜진 적이 없다", 2200, "low eo-line"));
  [12800, 13500, 14150, 14750, 15300].forEach((ms) => at(ms, () => buzz([60])));
  at(17000, () => { buzz([500]); });
  at(18900, () => buzz([300]));
  at(24900, () => { buzz([400]); });
  at(25100, () => k.title("지구, 켜짐", 2700, "eo-title eo-end"));
  at(27000, () => k.title("전기요금은 당신 앞으로 청구됩니다", 2200, "low eo-bill"));

  /* 버튼으로 돌아옴 */
  at(28300, () => {
    k.barsOut(); document.querySelectorAll(".eo-plain").forEach((e) => e.remove());
    $("#stage").style.visibility = ""; btn.classList.add("eo-on");
    btn.getAnimations().forEach((a) => a.cancel());
    btn.innerHTML = `<svg class="eo-power" viewBox="-50 -50 100 100"><path d="M-13.9 -34.4 A37.1 37.1 0 1 0 13.9 -34.4 M0 -56 V-18"/></svg>`;
  });
  at(28500, () => dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: "ease-in", fill: "forwards" }));
  at(29450, () => { btn.classList.add("lit"); buzz([40]); btn.animate([{ scale: "1" }, { scale: "1.1 .86" }, { scale: ".96 1.05" }, { scale: "1" }], { duration: 380, delay: 60, easing: "ease-out" }); });
  at(30000, () => {
    cancelAnimationFrame(EO.raf); k.clean(); btn.classList.remove("eo-on", "lit"); res();
  });
}

function eoRun(cv, now, { bx, by, br, meter }) {
  // 해상도: 픽셀 수 상한으로 시작 → 프레임이 밀리면 단계적으로 낮춤 (움직이는 장면이라 눈에 잘 안 띔)
  let budget = PHONE ? 6.5e5 : 1.5e6, ema = 16, lastT = 0, slow = 0;
  const size = () => {
    const s = Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(budget / (innerWidth * innerHeight)));
    cv.width = Math.round(innerWidth * s); cv.height = Math.round(innerHeight * s);
  };
  size();
  const FOV = .9, m = () => Math.min(innerWidth, innerHeight) / 2;
  const toUv = (x, y) => [(x - innerWidth / 2) / m(), -(y - innerHeight / 2) / m()];
  const c0 = toUv(bx, by), rb = br / m(), H = .93 / (rb * FOV);   // 통로 입구가 버튼 크기와 딱 겹치는 거리
  // 한국(37.5N 127.5E) 기준 방향
  const la = 37.5 * Math.PI / 180, lo = (127.5) * Math.PI / 180;
  const geo = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const kor = geo(la, lo), east = eoV.norm(eoV.cross([0, 1, 0], kor)), north = eoV.cross(kor, east);
  const locks = [15.3, 14.75, 14.15, 13.5, 12.8];                 // 바깥 고리부터 맞물림
  const land = innerWidth > innerHeight;
  let last = "";

  const frame = () => {
    if (!cv.isConnected || !EO.gl) return;
    const t = now(); let U, scene;
    if (t < 3.4) { EO.raf = requestAnimationFrame(frame); lastT = t; return; }

    if (t < 10.6) {                                                                     // 추락
      const s = t - 3.4, F = Math.max(0, s - .25), z = -H + F * F * 1.1 + .62 * Math.pow(F, 2.85), v = 2.2 * F + 1.77 * Math.pow(F, 1.85), p = eoCl(s / 7.2);
      const off = eoSm(.3, 1.6, s), sw = eoSm(1.5, 4, s);
      scene = "shaft";
      U = { uC: eoV.mul(c0, 1 - off), uZ: z, uV: v, uP: p, uFov: eoMix(FOV, 1.25, eoSm(2, 7, s)), uRoll: .5 * sw * Math.sin(s * .55) + s * .06 * sw,
        uOff: [.22 * sw * Math.sin(s * 1.3), .18 * sw * Math.cos(s * 1.05)], uBeam: 0, uLid: z + H + .02 + 3.2 * eoSm(0, 2.2, s) + F * .8 + Math.pow(F, 3) * .10,
        uTilt: [.5 * Math.sin(s * 1.7) * eoCl(s * .5), .45 * Math.sin(s * 2.3) * eoCl(s * .4)], uEnd: Math.pow(eoCl((s - 5.2) / 2), 3), uFlash: Math.pow(eoSm(6.95, 7.2, s), 2) * 2 };
      const km = 6371 * Math.pow(eoCl((s - .4) / 6.6), 3);
      const txt = s < .5 ? "" : km < 1 ? `-${Math.round(km * 1000)} m` : `-${Math.round(km).toLocaleString()} km`;
      if (txt !== last) { meter.hidden = !txt; meter.textContent = last = txt; }
    } else if (t < 17) {                                                                // 심장
      const s = t - 10.6, off = eoSm(15.95, 16.3, t), D = eoMix(land ? 5.6 : 5.2, land ? 9.6 : 7, eoSm(.8, 4.7, s)) - .9 * eoSm(4.7, 5.4, s) + 30 * Math.pow(1 - eoCl(s / 1.7), 4);
      const yaw = eoMix(.9, 0, eoSm(.5, 4.8, s)), pit = eoMix(.42, 0, eoSm(.5, 4.8, s));
      const rot = [], lit = []; let wave = 0, kick = 0;
      for (let i = 0; i < 5; i++) {
        const L = locks[i], q = 1 - Math.pow(eoCl((t - (L - .75)) / .75), 3), dir = i % 2 ? 1 : -1;   // 맞물리기 직전에 확 빨라짐
        rot.push(...eoRot(q * (dir * (1.15 + i * .13) + s * .16 * dir), q * (.75 * Math.sin(i * 2.1 + 1) + s * .22)));
        lit.push(t > L ? eoCl((t - L) / .45) * (1 - off) : 0);
        if (t > L && t - L < 1) { wave = (t - L) * 2.6 + .05; kick = Math.exp(-(t - L) * 9); }
      }
      const beat = Math.exp(-((t * 1.35) % 1) * 5), n = locks.filter((L) => t > L).length;
      scene = "core";
      U = { uCam: [Math.sin(yaw) * Math.cos(pit) * D, Math.sin(pit) * D, -Math.cos(yaw) * Math.cos(pit) * D], uFov: .9, uRot: rot, uLit: lit, uWave: off > 0 ? 0 : wave,
        uCore: (.62 + .07 * n + beat * .10 + kick * .12) * (1 - off), uHeat: eoCl(n / 5 * .9 + kick * .1), uC: [kick * .012 * Math.sin(t * 90), kick * .015 * Math.cos(t * 80) + (land ? .1 : .05)],
        uFlash: Math.max(0, 1 - s / .4) ** 3 * 3 };
      if (t > 16.32) { U.uCore = 0; U.uFlash = -.4; }                                   // 완전한 어둠
    } else if (t < 18.9) {                                                              // 점화: 거꾸로 솟구침
      const s = t - 17, v = 18 + 62 * s;
      scene = "shaft";
      U = { uZ: 40 + 18 * s + 31 * s * s, uV: v, uP: 1 - s * .3, uFov: 1.15 + .35 * eoSm(0, 1.6, s), uRoll: -s * .55, uOff: [.42 * Math.cos(s * 1.1), -.42 * Math.sin(s * 1.1) - .05],
        uBeam: eoCl(s / .12), uLid: 0, uTilt: [0, 0], uEnd: Math.pow(eoCl((s - 1.1) / .8), 3), uFlash: 3 * Math.exp(-s * 7) + 3 * Math.pow(eoSm(1.6, 1.9, s), 2),
        uC: [.045 * Math.exp(-s * 1.2) * Math.sin(t * 71), .045 * Math.exp(-s * 1.2) * Math.cos(t * 63)] };
    } else {                                                                            // 지구
      const s = t - 18.9, e = eoSm(-.8, 5.9, s) * .85 + .15 * eoCl(s / 5.9), D1 = land ? 6.4 : 3.95, D = eoMix(1.62, D1, e), th = eoMix(.42, 1.0, eoSm(0, 6, s)), brg = eoMix(4.55, 5.2, eoSm(0, 9, s));
      const tan = eoV.add(eoV.mul(north, Math.cos(brg)), east, Math.sin(brg));
      const cam = eoV.mul(eoV.add(eoV.mul(kor, Math.cos(th)), tan, Math.sin(th)), D), vw = eoV.norm(cam);
      const up = eoV.norm(eoV.add(kor, vw, -eoV.dot(kor, vw))), rt = eoV.cross(up, vw);   // 화면 위·오른쪽
      // 고리 3개: 제각각 돌다가 24.9초에 화면을 보며 한 줄로
      const rn = [], lk = eoCl((t - 23.9) / 1), q = 1 - lk * lk * lk;
      for (let i = 0; i < 3; i++) { const a = [1.15, -.95, 1.35][i] * q + (t - 22) * .35 * q * (i - 1), b2 = [.5, 1.05, -.8][i] * q;
        rn.push(...eoV.norm(eoV.add(eoV.add(eoV.mul(vw, Math.cos(a) * Math.cos(b2)), up, Math.sin(a)), rt, Math.cos(a) * Math.sin(b2)))); }
      const lock = t > 24.9 ? 1 : 0, hit = lock ? Math.exp(-(t - 24.9) * 3.5) : 0;
      const fade = eoSm(27.9, 28.7, t), g = eoSm(28.4, 29.5, t), back = g * g;                   // 기호가 작아지며 버튼 위로
      const F2 = .5, ringUv = 1.5 / (D1 * F2), z = eoMix(1, (br * .742) / m() / ringUv, back);
      const c1 = [0, land ? .11 : .10], c = [eoMix(c1[0] * eoSm(0, 4, s), c0[0], back), eoMix(eoMix(land ? -.45 : 0, c1[1], eoSm(0, 4, s)), c0[1], back)];
      const sd = eoV.norm(eoV.add(eoV.add(eoV.mul(vw, -.80), rt, .62), up, -.12));
      scene = "earth";
      U = { uC: c, uFov: F2 / z, uCam: cam, uUp: up, uKor: kor, uE1: north, uE2: east, uSun: sd, uSunI: eoSm(22.4, 25.5, t),
        uWave: 3.25 * Math.pow(eoCl((t - 19.3) / 5.2), 1.55), uBeamL: t < 24.9 ? 60 : eoMix(.66, 60, Math.exp(-(t - 24.9) * 9)), uBeamI: eoMix(1, .62, lock) + hit * .5,
        uRingR: 1.5 * eoMix(1.35, 1, eoSm(22.2, 23.6, t)), uGap: lock ? .38 * (1 - Math.exp(-(t - 24.9) * 9)) : 0, uRingI: eoSm(22.2, 23.2, t) * (.7 + .3 * lock + hit), uLock: lock ? 1 - Math.exp(-(t - 24.9) * 10) : 0,
        uRN: rn, uEarth: 1 - fade, uFlash: 4 * Math.exp(-s * 8) + hit * .35 };
      cv.style.opacity = 1 - eoSm(29.44, 29.52, t);
    }
    U.uT = t % 60;
    eoDraw(scene, U);

    const dt = (t - lastT) * 1000; lastT = t;
    if (dt < 250) ema += (dt - ema) * .1;
    if (ema > 24 && ++slow > 12 && budget > 1.6e5) { budget *= .62; slow = 0; ema = 16; size(); }
    EO.raf = requestAnimationFrame(frame);
  };
  EO.raf = requestAnimationFrame(frame);
}
