import { ortak,hareket } from './hareket.js';

export const taneVS=ortak+hareket+/* glsl */`
in vec4 oz;
out vec4 tono;
flat out vec2 gor;
void main(){
  float k=oz.z,g=oz.w;
  vec3 h=fract(g*vec3(83.239,1207.374,3145.226));
  vec3 f=fract(g*vec3(117.255,723.145,472.1401));
  float a=oz.y;
  float cap=oz.x;
  float t=saat;
  float yas=fract(g+.296*saat);
  bool iz=k>7.5&&k<8.5;
  bool goz=k>4.5&&k<7.5;
  if(iz) t-=yas*.883;
  vec3 madde=position;
  float su=sin(1.8*t+14.*madde.x+g*6.28);
  if(!goz&&!iz){
    float ucus=(k>3.5?.0068:k>1.5?.0036:.00122)*(1.+.41*su);
    madde+=ucus*(h-.5);
    if(g>.945)madde+=(f-.5)*(.007+.04*yas)*sin(yas*3.14);
  }
  vec3 s=yuz(madde,eklem,t);
  vec3 p=izdusen(s);
  float skala=max(.38,pow(boy/1170.,.70));
  float yaldiz=step(1.5,k)*step(k,3.5);
  float titreme=.5+.5*sin(g*146.3+saat*(1.4+4.6*f.y));
  vec3 el=vec3(.939,.99,.947);
  vec3 gok=vec3(.38,.738,.811);
  vec3 ates=vec3(1.,.746,.292);
  vec3 c=mix(gok,el,.4+.6*h.x);
  c=mix(c,ates,yaldiz);
  vec2 can=dalga(position);
  float ayr=smoothstep(.007+.145*(1.-g)+.075*(.54-madde.x),.74+.254*h.y,dagil);
  float dag=sin(3.1415926*ayr);
  float yerles=smoothstep(.64,.99,ayr);
  float yay=smoothstep(.02,.58,ayr)*(1.-yerles);
  if(iz){
    float a1=6.28*h.x+yas*(1.+2.*f.y);
    p.xy+=vec2(-yon*yas*(.082+.19*f.x),yas*(.045+.137*(f.z-.465))) *boy;
    p.xy+=vec2(sin(a1),cos(a1))*(.018+.065*h.z)*yas*boy;
    p.z+=yas*(h.y-.5)*.31;
    a*=smoothstep(0.,.122,yas)*belli(.24,1.,yas);
    c=mix(el,ates,step(.76,f.x));
  }
  if(k>3.5&&k<4.5){
    cap=24.+63.*g;
    a*=.38;
    c=mix(vec3(.156,.729,.748),vec3(.68,.89,.83),g);
  }
  if(goz){
    c=ates;
    if(k>6.5)cap*=.88+.24*sin(t*2.4);
    if(k<5.5)c=vec3(1.,1.,.97);
    a*=1.-ayrilma(position);
  }else{
    a*=.68+.53*titreme;
    if(k>2.5&&k<3.5){
      cap*=.49+1.07*titreme*titreme;
      a*=.28+2.21*kare(kare(titreme));
    }
    float aile=1.-.33*sat(-s.z*1.9);
    a*=aile;
  }
  c=mix(c,vec3(1.,.797,.352),sat(.88*can.x));
  a*=1.+.86*can.x+.24*can.y;
  cap*=1.+.47*can.x;
  p.z+=goz?.0043:.0026;
  if(dagil>.0001&&!goz){
    float sec=sat(.5+position.x*.87+.23*(h.y-.5));
    float sol=yon>0.?sec:1.-sec;
    vec2 hedef=textureLod(yol,vec2((.5+sol*511.)/512.,.5),0.).xy;
    vec2 yeri=ekran*hedef;
    vec2 kisayol=p.xy+boy*vec2((h.x-.5)*1.63,(h.z-.44)*1.26);
    yeri=mix(kisayol,yeri,yolVar);
    float gec=1.-kare(1.-ayr);
    // Her tane önce gövdeden ayrılır, ortak bir yayda savrulur, kendi çizgi parçasına döner.
    vec2 d=vec2(.118*sin(6.28*sol+.9-.6*t)+.076*(f.y-.5),
                .12+.084*sin(.55*t-4.89*sol)+.052*cos(9.346*sol));
    float ac=g*6.28+11.84*gec+3.79*sol+t*.8;
    float bul=.011+.117*pow(f.x,2.42);
    float cizgi=floor(h.z*3.);
    d+=vec2(.071*cos(4.8*sol+t*.7+2.*cizgi),.055*sin(6.3*sol+.46*t+2.*cizgi));
    d+=bul*vec2(.77*cos(ac),sin(ac));
    p.xy=mix(p.xy,yeri,ayr)+boy*dag*d;
    p.xy+=vec2(h.x-.5,h.z-.5)*(4.+8.*f.x)*yerles*skala;
    p.z=mix(p.z,.47+.1*f.z,smoothstep(.05,.29,ayr));
    c=mix(c,mix(ates,el,.118+.73*f.z),sat(.81*dag+.88*yerles));
    a*=mix(1.,1.056,dag)*mix(1.,.39,yerles)*mix(belli(.64,.99,ayr),1.,yolVar);
    if(k>3.5&&k<4.5) a*=1.-.63*dag;
    cap*=1.+(.57+f.x*.63)*yay;
  }
#ifdef PARLAMA
  if(k<3.5){
    a*=.29;
    cap*=2.71;
    c=vec3(1.,.631,.167);
  }else if(k<4.5){
    cap*=1.22;
    a*=.44+.37*can.y;
    c=mix(vec3(.12,.73,.81),vec3(1.,.61,.143),max(can.y,dag));
  }else if(k<7.5){
    cap*=1.27;
    a*=.44;
    c=vec3(1.,.662,.175);
  }else{
    c=mix(vec3(.287,.685,.753),vec3(1.,.69,.213),sat(can.y+.71*dag+.84*yerles));
  }
  p.z+=.031;
#endif
  float en=cap*skala*MERCEK/(MERCEK-s.z);
  if(en<1.2)a*=pow(max(.12,en/1.2),1.25);
  gl_PointSize=clamp(en,1.15,145.);
  tono=vec4(c,sat(a*alfa));
  gor=vec2(k,g);
  gl_Position=perde(p);
}`;

export const taneFS=/* glsl */`
in vec4 tono;
flat in vec2 gor;
out vec4 renk;
void main(){
  vec2 q=2.*gl_PointCoord-1.;
  float h=dot(q,q);
  if(h>1.)discard;
  float k=gor.x, a=tono.a;
  vec3 c=tono.rgb;
#ifdef PARLAMA
  a*=exp(-4.73*h)*(1.-h);
#else
  if(k>2.5&&k<3.5){
    float cap=max(0.,1.-13.5*abs(q.x*q.y)-sqrt(h));
    a*=min(1.,cap*cap*cap*2.67+.33*exp(-11.*h));
    c+=.27*cap;
  }else if((k>3.5&&k<4.5)||(k>6.5&&k<7.5)){
    a*=exp(-4.2*h)*(1.-h);
  }else if(k>5.5&&k<6.5){
    a*=1.-smoothstep(.57,1.,h);
    c=mix(vec3(.018,.074,.087),vec3(1.,.765,.266),smoothstep(.027,.29,h));
    c+=vec3(.26,.17,.24)*max(q.y,0.);
  }else{
    a*=1.-smoothstep(.087,1.,h);
  }
#endif
  if(a<.002)discard;
  renk=vec4(c,a);
}`;
