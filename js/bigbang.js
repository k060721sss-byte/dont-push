// 신화 · 태초의 버튼 (30초). WebGL로 직접 그림
// 필요: myth-gl.js(그리기 엔진), cinematics.js(cineKit)  ·  부르는 곳: events/mythic.js
//
//  0.0 태초: 어둠 속 빛 한 점
//  5.0 수축: 별빛이 소용돌이치며 빨려 들어감 → 8.8 꺼짐 → 정적
//  9.6 빅뱅: 어둠 속에서 불덩이가 번져 나감 (화면 전체가 하얘지지 않게)
// 12.0 성운을 뚫고 비행 → 16.8 은하 → 20.0 계속 멀어짐
// 22.5 그 우주가 낡은 돌 버튼의 유리알 속이었음
// 27.0 돌 껍데기가 깨지고 지금의 빨간 버튼이 나옴
//
// 소리: assets/sfx/myth/bigbang.mp3 ← tools/bigbang-sound.py (시각을 바꾸면 같이 고칠 것)

/* ---------- 셰이더 ---------- */
// 각도 방향으로 이음매가 없는 잡음 (w = 한 바퀴에 들어가는 칸 수)
const BB_HEAD = MG_HEAD + `
uniform float uA;
float n2w(vec2 p,float w){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float x0=mod(i.x,w),x1=mod(i.x+1.,w);
  return mix(mix(h2(vec2(x0,i.y)),h2(vec2(x1,i.y)),f.x),mix(h2(vec2(x0,i.y+1.)),h2(vec2(x1,i.y+1.)),f.x),f.y); }
float fbmw(vec2 p,float w){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n2w(p,w); p=p*2.+vec2(0.,17.3); w*=2.; a*=.5; } return s; }
vec3 star(vec2 q,float sz,float px){ float d=length(q); float w=max(sz,px); return vec3(exp(-d*d/(w*w))*sz/w); }
`;

// 태초·수축: 로그 극좌표에서 별빛 줄기가 한 점으로 흘러 들어감
const BB_GATHER = BB_HEAD + `
uniform float uFlow,uSpd,uIn,uDot,uTwist,uDust;
void main(){
  vec2 uv=screen(); float r=length(uv)+1e-4,a=atan(uv.y,uv.x)/6.28318+.5,lr=log(r); vec3 col=vec3(0.); float px=2./min(uRes.x,uRes.y);
  // 아주 옅은 어둠의 결
  float sw=a+uTwist*lr*.16; float f=fbmw(vec2(sw*6.,lr*1.1+uFlow*.35),6.); float f2=fbmw(vec2(sw*10.+3.,lr*2.4+uFlow*.8),10.);
  col+=mix(vec3(.05,.035,.12),vec3(.20,.07,.26),f2)*pow(f,2.6)*(uDust*.55+uIn*1.5*smoothstep(1.6,.1,r));
  float fil=pow(1.-abs(2.*fbmw(vec2(sw*12.,lr*1.7+uFlow*1.1),12.)-1.),9.); col+=mix(vec3(.25,.35,1.),vec3(1.,.55,.85),f)*fil*uIn*smoothstep(1.7,.15,r)*(.35+.5/(r*3.+.3));
  // 별빛 줄기 4겹
  for(int i=0;i<4;i++){ float fi=float(i),N=26.+fi*22.,K=1.5+fi*.5; float aa=a+uTwist*lr*(.12+.03*fi)+fi*.13; float ai=floor(aa*N),af=fract(aa*N)-.5; float h=h1(mod(ai,N)+fi*37.);
    float v=lr*K+uFlow*(1.+h*.7)*K*.6+h*31.; float vi=floor(v),vf=fract(v); float on=step(.60-uIn*.22,h2(vec2(mod(ai,N),vi)+fi*5.));
    float len=mix(.035,.75,clamp(uSpd,0.,1.)); float s=smoothstep(len,0.,vf)*smoothstep(0.,.02,vf); float wd=.10+.16*h; float sl=6.28318*uTwist*(.12+.03*fi); float y=af*6.28318*r/N/sqrt(1.+sl*sl); float w2=max(.0013+.0016*h,px*.8);
    float tw=.75+.25*sin(uT*3.+h*40.);
    col+=mix(vec3(.62,.74,1.),vec3(1.,.72,.92),h2(vec2(ai,3.)))*on*s*exp(-y*y/(w2*w2))*(uDust*.9*tw+uIn*1.9)*smoothstep(0.,.06,r); }
  // 한 점
  float c=uDot; col+=vec3(1.,.93,.98)*(.0010*c/(r*r+.00003*c+.00001)); col+=vec3(.62,.42,1.)*.020*c/(r+.03);
  float sp=exp(-abs(uv.y)*(420./(c+.4)))*exp(-abs(uv.x)*(7./(c+.2)))+exp(-abs(uv.x)*(420./(c+.4)))*exp(-abs(uv.y)*(11./(c+.2))); col+=vec3(.85,.8,1.)*sp*min(c,2.)*.8;
  gl_FragColor=finish(col,uA); }
`;

// 빅뱅: uR = 불덩이 반지름, uAge = 식은 정도 (하양 → 금 → 분홍 → 보라)
const BB_BANG = BB_HEAD + `
uniform float uR,uAge,uFlow;
void main(){
  vec2 uv=screen(); float r=length(uv)+1e-4,a=atan(uv.y,uv.x)/6.28318+.5,x=r/uR,px=2./min(uRes.x,uRes.y); vec3 col=vec3(0.);
  float wob=fbmw(vec2(a*8.,uFlow*.25),8.)-.5; float xs=x*(1.-wob*.30); float lx=log(x+.02);
  float tur=fbmw(vec2(a*14.+fbmw(vec2(a*7.,lx*2.-uFlow*.4),7.)*2.2,lx*3.2-uFlow*.9),14.), fine=fbmw(vec2(a*32.,lx*5.-uFlow*1.6+tur*2.),32.);
  float in1=smoothstep(1.02,.90,xs); float heat=clamp(1.35-uAge*1.25-xs*.55+(tur-.5)*1.1,0.,1.4);
  vec3 c0=mix(vec3(.13,.03,.32),vec3(.85,.10,.45),smoothstep(.05,.42,heat)); c0=mix(c0,vec3(1.,.42,.10),smoothstep(.38,.72,heat)); c0=mix(c0,vec3(1.,.90,.66),smoothstep(.75,1.15,heat));
  float hole=smoothstep(.30,.62,fbmw(vec2(a*9.+uFlow*.1,lx*2.2-uFlow*.55+5.),9.)+.22*(1.-smoothstep(.0,.35,uAge))+.25*smoothstep(.5,.1,x)); float dens=pow(tur*1.35,2.6)*(.6+1.1*fine)*mix(.10,1.,hole); float fil=pow(1.-abs(2.*fine-1.),7.);
  col+=c0*in1*(dens*2.4+fil*1.3*(1.-uAge*.5))*(1.25-uAge*.72)*mix(vec3(1.),vec3(.62,.62,.85),smoothstep(.1,.6,uAge)*smoothstep(.15,.7,r));
  // 충격파 앞면: 얇고 날카로운 고리 + 뻗어 나가는 빛살
  float fr=exp(-abs(xs-.97)*(34.+uAge*20.)); col+=mix(vec3(1.,.82,.55),vec3(.75,.5,1.),uAge)*fr*(.7+1.6*fine)*(1.7-uAge*1.1);
  float ray=pow(fbmw(vec2(a*44.,3.),44.),4.)*smoothstep(1.,1.12,xs)*exp(-(x-1.)*2.6); col+=vec3(.9,.62,1.)*ray*3.2*(1.-uAge);
  // 튀어 나가는 불씨
  for(int i=0;i<4;i++){ float fi=float(i),N=34.+fi*30.; float ai=floor(a*N),af=fract(a*N)-.5,h=h1(ai+fi*71.); float v=log(r)*(1.5+.4*fi)-uFlow*(1.1+.7*h)+h*19.; float vf=1.-fract(v);
    float on=step(.42,h2(vec2(ai,floor(v))+fi)); float y=(af+(h-.5)*.4)*6.28318*r/N,w=max(.002+.004*h*r,px); float s=smoothstep(.5,0.,vf)*smoothstep(0.,.03,vf);
    col+=mix(vec3(1.,.78,.45),vec3(1.,.45,.8),h)*on*s*exp(-y*y/(w*w))*smoothstep(1.25,.9,x)*smoothstep(.03,.25,r)*2.6*(1.-uAge*.55); }
  float cr=exp(-r*r*9./(uR*uR*.35+.02)); col+=mix(vec3(1.,.93,.8),vec3(1.,.4,.6),uAge)*cr*(1.8-uAge*1.7);
  gl_FragColor=finish(col,uA); }
`;

// 구워 두는 잡음: 가로·세로 32칸마다 이어지는 구름 무늬 (R = 구름, G = 다른 구름, B = 부드러운 얼룩)
const BB_NOISE = BB_HEAD + `
float t2(vec2 p,float w){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,w),b=mod(i+1.,w); return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y); }
float tf(vec2 p){ float s=0.,a=.5,w=32.; for(int i=0;i<4;i++){ s+=a*t2(p+float(i)*3.,w); p*=2.; w*=2.; a*=.5; } return s; }
void main(){ vec2 p=gl_FragCoord.xy/uRes*32.; gl_FragColor=vec4(tf(p),tf(p+vec2(11.3,5.7)),t2(p,32.),1.); }
`;

// 성운 비행: 겹겹의 구름을 끝없이 확대하며 지나감. 부드러운 구름은 절반 해상도로 따로 그리고(BB_CLOUD), 별만 제 해상도로 얹음
const BB_CLOUD = BB_HEAD + `
uniform float uRoll,uHeat; uniform vec4 uLy[21];   // 겹마다 셋: (배율, 진하기, 위치) (회전 cos·sin, 번호, 깊이) (색, 별 위치)
uniform sampler2D uNoise;
vec3 nz(vec2 p){ return texture2D(uNoise,p/32.).rgb; }
void main(){
  vec2 uv=screen(); float c0=cos(uRoll),s0=sin(uRoll); uv=mat2(c0,-s0,s0,c0)*uv; vec3 col=vec3(.006,.004,.016);
  float r0=length(uv); vec3 acc=vec3(0.);
  // 멀리 있는 빛
  float bg=nz(uv*1.1+3.).r; acc+=mix(vec3(.03,.05,.16),vec3(.28,.06,.24),bg)*bg*.8+vec3(1.,.62,.45)*(exp(-r0*r0*7.)*.55+exp(-r0*2.2)*.25)*(1.+uHeat);
  col+=acc; float lit=exp(-r0*1.5)*1.5+.35; vec3 rimc=vec3(1.,.66,.45); float warm=exp(-r0*1.6);
  for(int i=0;i<7;i++){ vec4 A=uLy[i*3],B=uLy[i*3+1],C=uLy[i*3+2]; float sc=A.x,fade=A.y,k=B.z,z=B.w; if(fade<.01) continue;   // 먼 겹부터. z 0=멀리 1=바로 앞
    vec2 q=mat2(B.x,-B.y,B.y,B.x)*(uv*sc*1.35+A.zw); vec3 tint=C.rgb;
    float w=nz(q*1.3+k).b; float d=nz(q*1.2+w*1.5).r; float rd=1.-abs(2.*nz(q*1.9+d*1.4+9.).g-1.); float hole=smoothstep(.10,.75,r0/(.35+z*.9));     // 가운데는 비워 길을 냄
    float cl=smoothstep(.46,.72,d+hole*.17-.05)*fade; float edge=pow(rd,8.)*smoothstep(.40,.60,d+hole*.12)*smoothstep(.85,.5,z)*fade;
    vec3 dust=mix(vec3(.022,.008,.022),tint*mix(1.,.10,smoothstep(.35,.9,z)),.22+.6*pow(rd,2.5))*lit;
    col=mix(col,dust*(.25+.9*rd),cl*.88); float rim=smoothstep(.40,.50,d+hole*.17-.05)*smoothstep(.62,.50,d+hole*.17-.05)*fade; col+=tint*edge*lit*.36+mix(tint,rimc,warm)*rim*rim*lit*.42; }
  gl_FragColor=vec4(sqrt(clamp(col*(1.+uHeat*.6)*.4,0.,1.)),1.); }
`;
const BB_NEBULA = BB_HEAD + `
uniform float uRoll,uHeat; uniform vec4 uLy[21];   // 겹마다 셋: (배율, 진하기, 위치) (회전 cos·sin, 번호, 깊이) (색, 별 위치)
uniform sampler2D uCloud;
void main(){
  vec3 col=texture2D(uCloud,gl_FragCoord.xy/uRes).rgb; col*=col*2.5; vec2 uv=screen(); float c0=cos(uRoll),s0=sin(uRoll); uv=mat2(c0,-s0,s0,c0)*uv; float px=2./min(uRes.x,uRes.y); vec3 st=vec3(0.);
  for(int i=0;i<7;i++){ vec4 A=uLy[i*3],B=uLy[i*3+1],C=uLy[i*3+2]; float sc=A.x,fade=A.y,k=B.z,z=B.w; if(fade<.01) continue;   // 가까운 것일수록 크고 번짐
    vec2 sq=uv*sc*3.4+C.w,si=floor(sq); float hs=h2(si+k); if(hs<.74) continue; vec2 sf=fract(sq)-.5-(vec2(h2(si+1.),h2(si+2.))-.5)*.7; float sd=length(sf)/sc/3.4; float ss=(.0022+.012*z*z)*(.4+hs*.8);
    float on=fade; float g=exp(-sd*sd/(ss*ss+px*px*.5)); float cross2=exp(-abs(sf.x)/sc*90.)*exp(-abs(sf.y)/sc*5.)+exp(-abs(sf.y)/sc*90.)*exp(-abs(sf.x)/sc*5.);
    st=st*.93+mix(vec3(.65,.78,1.),vec3(1.,.8,.62),h2(si+4.))*on*(g*2.6+ss*ss*.35/(sd*sd+ss*ss*3.)*2.+cross2*step(.955,hs)*.7); }
  gl_FragColor=finish(col+st*(.55+.45*smoothstep(.0,.25,col.b)),uA); }
`;

// 은하 → 은하 무리 → 유리알 → 돌 버튼. uD = 카메라 거리(유리알 반지름 기준, 지수적으로 멀어짐)
const BB_RELIC = BB_HEAD + `
uniform float uD,uIncl,uSpin,uGlass,uStone,uLight,uRune,uCrack,uBreak,uDim; uniform vec2 uTilt; uniform sampler2D uNoise;
vec3 nz(vec2 p){ return texture2D(uNoise,p/32.).rgb; }
const float ZU=70.;     // 유리알 반지름 = 은하 반지름의 70배
vec3 galaxy(vec2 v,float Z){                                   // v = 화면 방향, Z = 거리
  float ci=cos(uIncl),si=sin(uIncl); vec3 o=vec3(0.,-Z*si,-Z*ci)*1.25,d=normalize(vec3(v.x*.8,v.y*.8*ci+si,ci-v.y*.8*si)); vec3 c=vec3(0.); float px=2./min(uRes.x,uRes.y)*Z;
  for(int i=0;i<3;i++){ float h=(float(i)-1.)*.022; float t=(h-o.z)/d.z; if(t<0.) continue; vec2 p=(o+d*t).xy; float r=length(p); if(r>1.7) continue; float a=atan(p.y,p.x);
    float sp=a*2.+log(r+.03)*5.6+uSpin; float w=nz(p*5.5+7.).r; float arm=pow(.5+.5*cos(sp+w*2.1),2.4); float arm2=pow(.5+.5*cos(sp+1.0+w*2.4),7.);
    float den=exp(-r*2.7)*smoothstep(1.7,.8,r); float cl=nz(p*15.+w*3.).g; float mid=i==1?1.:.45;
    vec3 tint=mix(vec3(1.,.74,.48),vec3(.42,.56,1.),smoothstep(.10,.55,r)); c+=tint*den*(.16+arm*(.5+1.9*cl*cl))*2.5*mid;
    c*=1.-.55*arm2*smoothstep(.08,.2,r)*smoothstep(.38,.62,cl)*mid;                                               // 먼지 띠
    vec2 kq=mat2(.6,.8,-.8,.6)*p*20.+w*2.,ki=floor(kq); float kh=h2(ki); vec2 kf=fract(kq)-.5-(vec2(h2(ki+1.),h2(ki+2.))-.5)*.5; float kd=length(kf);
    c+=mix(vec3(1.,.22,.48),vec3(.6,.8,1.),step(.9,kh))*step(.74,kh)*arm*(exp(-kd*kd*40.)+.35*exp(-kd*9.))*smoothstep(1.2,.25,r)*mid*1.1;          // 분홍 별 탄생 구역
    if(i==1){ vec2 q=mat2(.8,.6,-.6,.8)*p*80.+w*3.; vec2 qi=floor(q); float sh=h2(qi); vec2 qf=fract(q)-.5-(vec2(h2(qi+1.),h2(qi+2.))-.5)*.7; float sw=smoothstep(.02,.004,px); c+=vec3(.9,.92,1.)*step(.80,sh)*exp(-dot(qf,qf)*70.)*(sh-.7)*4.*(.25+arm)*smoothstep(1.6,.4,r)*sw*1.5; } }
  float b=dot(o,d); vec3 q=o-d*b; q.z*=1.5; float r2=dot(q,q); c+=vec3(1.,.80,.55)*(.030/(r2+.012)*exp(-r2*9.))*1.15+vec3(.55,.45,1.)*exp(-r2*1.4)*.05; return c; }
vec3 field(vec2 q,float Z){                                    // 배경 은하들 (멀어질수록 큰 격자로 바꿔 가며)
  vec3 c=vec3(0.); float px=2./min(uRes.x,uRes.y)*Z,wb=nz(q*.055+2.).r;
  for(int i=0;i<4;i++){ float S=i==0?.42:(i==1?1.7:(i==2?5.2:15.)); float vis=smoothstep(S*.22,S*.7,Z)*smoothstep(S*26.,S*8.,Z); if(vis<.01) continue;
    vec2 p=mat2(.83,.56,-.56,.83)*q/S+float(i)*13.7,id=floor(p); vec2 f=fract(p)-.5; float win=smoothstep(.5,.36,max(abs(f.x),abs(f.y))); f-=(vec2(h2(id+1.),h2(id+2.))-.5)*.7; float h=h2(id+5.); float web=smoothstep(.36,.60,wb+.10*step(Z,12.)); 
    float an=h*31.; f=mat2(cos(an),-sin(an),sin(an),cos(an))*f; f.y*=1.4+2.8*h1(h*9.); float d=length(f)*S; float sz=S*(.030+.05*h1(h*5.)); float s2=max(sz,px*.9); float sw=.65+.35*cos(2.*atan(f.y,f.x)+d/sz*3.);
    float far=smoothstep(.8,1.6,length(q)); vec3 t=mix(vec3(1.,.72,.50),vec3(.55,.68,1.),h1(h*7.)); t=mix(t,vec3(1.,.5,.8),step(.8,h1(h*3.))*.6);
    c+=t*step(.50-.25*web,h)*(.25+web)*vis*far*win*(exp(-d*d/(s2*s2))*sw*1.5+.22*exp(-d/(s2*2.2)))*min(1.,sz/s2*1.6)*1.5; }
  float fb=1.-abs(2.*nz(q*.13+wb*2.).r-1.),fi=.45*pow(fb,16.)+.42*pow(fb,5.),fg=n2(q*.9); vec3 wc=mix(vec3(.20,.24,.95),vec3(.95,.22,.60),smoothstep(.35,.65,n2(q*.05+8.))); float dz=smoothstep(9.,45.,Z); c+=(wc*fi*(.35+1.2*fg*fg)*1.1+mix(vec3(.05,.05,.20),vec3(.22,.05,.20),wb)*wb*wb*1.3)*dz;
  vec2 nq=q*.62,ni=floor(nq),nf=fract(nq)-.5-(vec2(h2(ni+1.),h2(ni+2.))-.5)*.8; float nh=h2(ni+4.); c+=mix(vec3(1.,.8,.6),vec3(.7,.8,1.),nh)*step(.55,nh)*(exp(-dot(nf,nf)*260.)*1.6+.10*exp(-length(nf)*11.))*(.3+fi*1.6)*dz; return c; }
vec3 universe(vec2 v,float Z){ return galaxy(v,Z)+field(v*Z,Z); }
// 문양: 3x3 점을 잇는 선 3개
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-4),0.,1.)); }
vec2 dot3(float h){ float n=floor(h*8.999); return vec2(mod(n,3.)-1.,floor(n/3.)-1.)*.26; }
float glyph(vec2 p,float id){ float d=1.; vec2 a=dot3(h1(id+.1)),b=dot3(h1(id+.2)); d=min(d,seg(p,a,b)); vec2 c=dot3(h1(id+.3)); d=min(d,seg(p,b,c)); d=min(d,seg(p,dot3(h1(id+.4)),vec2(-.26,.26)*sign(h1(id+.6)-.5))); d=min(d,abs(length(p-dot3(h1(id+.5))*.6)-.13)); return d; }
float runes(vec2 P){ float r=length(P),a=atan(P.y,P.x)/6.28318+.5; float N=16.; float id=floor(a*N); vec2 g=vec2((fract(a*N)-.5)*6.28318*1.62/N,r-1.62); return glyph(g*1.45,id+3.); }
float edgeR(float a){ return 2.12+.16*(n2w(vec2(a*9.,1.),9.)-.5)+.07*(n2w(vec2(a*31.,4.),31.)-.5); }
float height(vec2 P){ float r=length(P); float h=fbm(P*3.1)*.10+fbm(P*11.+4.)*.030; h-=.055*smoothstep(.030,.012,abs(r-1.34))+.055*smoothstep(.030,.012,abs(r-1.90)); 
  h-=.075*smoothstep(.055,.020,runes(P)/1.45)*step(1.36,r)*step(r,1.88); float cr=abs(fbm(P*1.7+20.)-.5); h-=.06*smoothstep(.012,.0,cr); h-=.10*smoothstep(1.95,2.2,r); return h; }
vec2 cell(vec2 P){ vec2 i=floor(P*2.1),f=fract(P*2.1); float b=9.,b2=9.; vec2 id=i; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 c=g+.5+(vec2(h2(i+g+7.),h2(i+g+8.))-.5)*.85-f; float d=dot(c,c); if(d<b){ b2=b; b=d; id=i+g; } else if(d<b2) b2=d; } return vec2(h2(id+2.),sqrt(b2)-sqrt(b)); }
void main(){
  vec2 uv=screen(); vec3 col=vec3(0.); float al=1.; vec2 q=uv*uD; float Z=uD*ZU;
  float cx=cos(uTilt.x),sx=sin(uTilt.x),cy=cos(uTilt.y),sy=sin(uTilt.y);
  if(uStone<.001) col=universe(uv,Z);
  else {
    // 물체를 기울이는 대신 광선을 돌림. 카메라는 -z 쪽
    float F=.42,D=uD/F; vec3 o=vec3(0.,0.,-D),d=normalize(vec3(uv*F,1.)); mat3 M=mat3(cy,0.,-sy, sx*sy,cx,sx*cy, cx*sy,-sx,cx*cy); o=M*o; d=M*d;
    float t=-o.z/d.z; vec2 P=(o+d*t).xy; float r=length(P),a=atan(P.y,P.x)/6.28318+.5;
    vec3 lp=vec3(cos(uLight)*2.6,sin(uLight)*2.6,-1.5);
    // 부서질 때: 조각마다 다른 속도로 바깥으로
    vec2 vc=vec2(0.,1.); if(uBreak>0.){ vec2 P0=P/(1.+uBreak*1.1); vec2 c1=cell(P0); P=P/(1.+uBreak*(.6+1.5*c1.x)); vc=cell(P); r=length(P); a=atan(P.y,P.x)/6.28318+.5; }
    float R=edgeR(a);
    if(r<R){
      if(r>1.17){                                                                                   // 돌
        float e=.012,h=height(P); vec2 g=vec2(height(P+vec2(e,0.))-h,height(P+vec2(0.,e))-h)/e; vec3 n=normalize(vec3(-g*1.25,-1.)); vec3 L=lp-vec3(P,0.); float ld=length(L); L/=ld;
        float grain=fbm(P*7.+3.); vec3 st=mix(vec3(.20,.185,.175),vec3(.40,.365,.32),grain); st=mix(st,vec3(.15,.20,.10),smoothstep(.56,.74,fbm(P*2.3+30.))*.75);
        float dif=max(dot(n,L),0.); float ao=smoothstep(-.10,.10,h+.02); col=st*(dif*6.5/(1.+ld*ld*.55)*vec3(1.,.90,.78)+.05)*(.35+.65*ao);
        vec3 gl=vec3(.42,.26,1.)*max(dot(n,normalize(vec3(-P*.9,-.25))),0.)*1.4/(r*r*r); col+=st*gl*2.;                                          // 유리알에서 새어 나온 빛
        float ru=runes(P)/1.45,band=step(1.36,r)*step(r,1.88); float idn=mod(floor(a*16.)+4.,16.)/16.; float lit=smoothstep(idn,idn+.05,uRune);
        col+=band*lit*(vec3(.75,.55,1.)*smoothstep(.026,.006,ru)*2.3+vec3(.40,.20,1.)*.006/(ru*ru+.008)*.42);
        col*=smoothstep(R,R-.10,r)*.6+.4;
      } else if(r>1.){                                                                              // 청동 테
        float x=(r-1.085)/.085; vec3 n=normalize(vec3(P/r*x*.95,-sqrt(max(1.-x*x*.9,.05)))); vec3 L=normalize(lp-vec3(P,0.)); vec3 H=normalize(L-d); float w=fbm(vec2(a*60.,r*40.))*.5+fbm(P*6.)*.5;
        vec3 br=mix(vec3(.42,.25,.10),vec3(.12,.30,.24),smoothstep(.50,.68,w)); float sp=pow(max(dot(n,H),0.),26.); col=br*(max(dot(n,L),0.)*1.5+.08)+vec3(1.,.8,.5)*sp*1.5*(1.-w*.8)+vec3(.45,.3,1.)*br*smoothstep(.2,-1.,x)*2.2;
      }
      if(uCrack>0.&&r>1.){ vec2 c1=uBreak>0.?vc:cell(P); float reach=smoothstep(uCrack*2.4,uCrack*2.4-.5,r-.7); col+=vec3(1.,.42,.22)*(smoothstep(.055,.0,c1.y)*3.5+.012/(c1.y*c1.y+.02)*.5)*reach*(1.-uBreak); }
      if(uBreak>0.){ al=smoothstep(.0,.03+uBreak*.12,vc.y)*smoothstep(1.,.45,uBreak+vc.x*.25); col*=1.+vc.x*.6; }
    } else { col=vec3(.012,.010,.022)*exp(-(r-2.)*1.1); vec2 dq=uv*9.+vec2(uT*.10,uT*.16); vec2 di=floor(dq),df=fract(dq)-.5-(vec2(h2(di+1.),h2(di+2.))-.5)*.8; col+=vec3(.6,.5,.45)*step(.88,h2(di))*exp(-dot(df,df)*260.)*.5; if(uBreak>0.) al=1.-smoothstep(0.,.35,uBreak); }
    if(r>=1.17||uBreak<=0.) col*=uStone;
    // 유리알: 볼록한 구면 안쪽에 우주가 보임
    vec3 sc=vec3(0.,0.,.75); vec3 oc=o-sc; float sb=dot(oc,d),sD=sb*sb-(dot(oc,oc)-1.5625); 
    if(r<1.||(uBreak<=0.&&sD>0.&&(o+d*(-sb-sqrt(max(sD,0.)))).z<0.)){ if(sD>0.){ vec3 hp=o+d*(-sb-sqrt(sD)),n=(hp-sc)/1.25; vec3 rf=refract(d,n,.72); vec2 ip=(hp+rf*max(.55-hp.z,0.)/max(rf.z,.2)).xy;
        vec2 w=mix(q,ip*(1.+.12*dot(ip,ip)),uGlass); vec3 un=universe(w/uD,Z); float fr=pow(1.-max(dot(-d,n),0.),3.); vec3 L=normalize(lp-hp),H=normalize(L-d); float sp=pow(max(dot(n,H),0.),900.)*4.+pow(max(dot(n,H),0.),22.)*.16;
        un*=1.+uGlass*.9; un*=1.-.65*uGlass*smoothstep(.72,1.,length(hp.xy)); vec3 g=un+uGlass*(vec3(.35,.4,.6)*fr*.8+vec3(1.,.95,.88)*sp);
        vec2 cd=hp.xy-vec2(-.42,.46); g+=uGlass*vec3(.8,.85,1.)*smoothstep(.17,.05,length(cd*mat2(.8,.6,-.6,.8)*vec2(1.,1.9)))*.16; col=g; al=1.; } 
      if(uCrack>0.){ float gw=smoothstep(.0,1.,uCrack); float ls=max(max(col.r,col.g),col.b); col=mix(col,vec3(1.25,.07,.03)*(.55+.7*(1.-r*r*.7))+vec3(1.,.45,.25)*ls*.55,gw*.95); }
      if(uBreak>0.) al=1.-smoothstep(0.,.22,uBreak); }
  }
  gl_FragColor=finish(col*uDim,uA*al); }
`;

const BB = mgEngine("태초의 버튼", "bigbang", { gather: BB_GATHER, bang: BB_BANG, cloud: BB_CLOUD, nebula: BB_NEBULA, relic: BB_RELIC, noise: BB_NOISE });
BB.bakes = () => BB.bake("uNoise", "noise", 1024, 1024);

function mythBigBang() { return BB.start(null, () => {}, bbPlay); }

/* ---------- 연출 ---------- */
function bbPlay(webgl, res) {
  const k = cineKit(), { at } = k, B = mgBtn(), T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
  const black = k.div("m-black"); k.bars(); setHint("");
  k.s("bigbang");
  if (webgl) bbRun(k, now, B);
  else {   // WebGL이 안 되는 기기: 소리·자막에 맞춰 단순한 빛만
    const g = k.div("mg-plain bb"); g.animate([{ opacity: 0 }, { opacity: 0, offset: .355 }, { opacity: 1, offset: .36 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 27000, fill: "both" });
  }
  at(900, () => k.title("태초에,", 2100, "mg-line"));
  at(3100, () => k.title("버튼이 있었다", 2500, "mg-line"));
  [5400, 6150, 6800, 7350, 7800, 8150, 8420, 8620].forEach((ms) => at(ms, () => buzz([30])));
  at(9600, () => buzz([600]));
  at(12900, () => k.title("별이 생기고", 2300, "low eo-line"));
  at(17200, () => k.title("은하가 생기고", 2400, "low eo-line"));
  at(23700, () => k.title("우주는 버튼 안에 있었다", 2900, "low eo-line"));
  at(26300, () => buzz([30, 60, 30, 60, 30, 60, 60]));

  /* 27.0 돌이 깨지고 지금의 버튼이 나옴 */
  at(26900, () => {
    const dark = k.div("mg-dark"); dark.style.setProperty("--x", B.x + "px"); dark.style.setProperty("--y", B.y + 6 + "px"); dark.style.setProperty("--r", B.r * 1.27 + "px");
    black.remove(); btn.style.color = "transparent"; btn.classList.add("bb-new");
    at(1900, () => dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: "ease-in-out", fill: "forwards" }));
  });
  at(27000, () => {
    buzz([400]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; burst(B.x + Math.cos(a) * B.r * 1.35, B.y + Math.sin(a) * B.r * 1.35, ["#8a8178", "#5d564f", "#b7ab9c", "#ffb27a"], 12, [2, 8], 5, [40, 90]); }
    btn.animate([{ scale: ".9" }, { scale: "1.12", offset: .3 }, { scale: ".97", offset: .6 }, { scale: "1" }], { duration: 620, easing: "ease-out" });
  });
  at(27350, () => { k.title("방금 당신이 누른 그것", 2250, "low eo-line"); });
  at(28500, () => k.barsOut());
  at(29300, () => { btn.style.transition = "color .5s"; btn.style.color = ""; });
  at(30000, () => { BB.stop(); k.clean(); btn.classList.remove("bb-new"); btn.style.transition = btn.style.color = ""; res(); });
}

// 성운 7겹의 자리·색 (화면 전체에서 같은 값이라 셰이더 대신 여기서 한 번만 계산)
function bbLayers(Z) {
  const h = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, mix3 = (a, b, t) => a.map((x, i) => mgMix(x, b[i], t)), L = [];
  for (let i = 0; i < 7; i++) {
    const zi = Z + i / 7, z = zi - Math.floor(zi), n = Math.floor(zi) * 7 + i * 3.7, ro = h(n + 2) * 6.28;
    const c = mix3(mix3([.16, .20, .85], [.95, .16, .48], h(n + 4)), [.10, .65, .72], h(n + 5) > .72 ? .7 : 0);
    L.push([z, mgMix(3.6, .10, z), mgSm(0, .35, z) * (1 - mgSm(.78, 1, z)), h(n) * 20, h(n + 1) * 20, Math.cos(ro), Math.sin(ro), n % 97, z, ...c, h(n + 6) * 30]);
  }
  return L.sort((a, b) => a[0] - b[0]).flatMap((l) => l.slice(1));
}

function bbRun(k, now, B) {
  const land = innerWidth > innerHeight, c0 = mgUv(B.x, B.y), rb = B.r / mgHalf();
  const beats = [5.4, 6.15, 6.8, 7.35, 7.8, 8.15, 8.42, 8.62];
  const D0 = .5 / 70, D1 = 1.17 / rb;       // 청동 테 바깥(1.17)이 빨간 버튼 크기와 딱 겹침
  // 은하 앞에서 천천히 → 확 멀어짐 → 돌 버튼 앞에서 부드럽게 멈춤 (거리의 로그를 이어 붙인 것)
  const L = [Math.log(D0), Math.log((land ? 1.55 : 1.75) / 70), Math.log(D1 * .72), Math.log(D1)];
  const curve = (t) => { const a = mgMix(L[0], L[1], mgSm(15.6, 20.4, t)); return a + (L[2] - L[1]) * mgSm(19.2, 23.9, t) + (L[3] - L[2]) * mgSm(22.6, 26.2, t); };

  BB.run(k, now, (t) => {
    const out = [];
    if (t < 9.0) {                                                                       // 태초·수축
      const s = Math.max(0, t - 5), p = mgCl(s / 3.8), flow = t * .10 + .9 * Math.pow(p, 2.2) * 6, end = mgSm(8.62, 8.85, t);
      let beat = 0; beats.forEach((b) => { if (t >= b) beat = Math.max(beat, Math.exp(-(t - b) * 9)); });
      out.push(["gather", { uA: 1, uFov: 1, uFlow: flow, uSpd: mgSm(.1, 1, p) * 1.05, uIn: mgSm(0, .75, p) * (1 - end), uTwist: 1 + 2.2 * p, uDust: mgSm(.3, 2.5, t) * (1 - mgSm(0, .6, p)) + .15 * (1 - end),
        uDot: (mgSm(.2, 1.6, t) * (.32 + .07 * Math.sin(t * 2.2)) + p * p * 2.2 + beat * (.4 + p)) * (1 - end), uC: [.006 * p * Math.sin(t * 60), .006 * p * Math.cos(t * 53)] }]);
    } else if (t >= 9.6 && t < 13) {                                                     // 빅뱅
      const s = t - 9.6, sh = .05 * Math.exp(-s * 2);
      out.push(["bang", { uA: 1, uFov: 1, uR: .02 + 1.05 * Math.pow(s, .62) + .55 * s * s, uAge: mgCl(s / 2.9), uFlow: s * 1.6 + .8 * (1 - Math.exp(-s * 3)), uC: [sh * Math.sin(t * 77), sh * Math.cos(t * 69)] }]);
    }
    if (t >= 11.7 && t < 17.2) {                                                         // 성운
      const s = t - 11.3;
      const L = { uFov: 1, uLy: bbLayers(s * .10 + .045 * Math.exp(-s) + mgSm(3.8, 6.2, s) * .22), uRoll: .10 * s, uHeat: .7 * Math.exp(-s * .9) };
      out.push(["cloud", { ...L, uA: 1 }, { to: "uCloud", scale: t < 13 || t > 16 ? .36 : .5 }], ["nebula", { ...L, uA: mgSm(.4, 1.6, s) }]);
    }
    if (t >= 16) {                                                                       // 은하 → 유리알 → 돌 버튼
      const D = Math.exp(curve(t)), st = mgSm(.55, 1.0, D * (land ? 1 : 1)), sh = mgSm(26.2, 26.95, t), br = mgCl((t - 26.98) / .85), jit = sh * (1 - br) * .010;
      const set = mgSm(22.4, 26, t), move = mgSm(21.5, 25.5, t);
      out.push(["relic", { uA: mgSm(16, 17.2, t), uFov: 1, uD: D, uIncl: mgMix(1.30, .78, mgSm(16, 21, t)), uSpin: -t * .10, uGlass: mgSm(.55, 1.15, D), uStone: st, uLight: 2.3 - 1.5 * mgSm(22, 26.6, t) , uRune: 1.1 * mgSm(24.1, 25.9, t),
        uCrack: sh, uBreak: Math.pow(br, .8), uDim: 1, uTilt: [(1 - set) * .62, (1 - set) * -.5], 
        uC: [c0[0] * move + jit * Math.sin(t * 90), c0[1] * move + jit * Math.cos(t * 83)] }]);
      if (br >= 1) return null;
    }
    return out;
  });
}
