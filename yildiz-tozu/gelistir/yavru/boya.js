import {ODAK} from './eklem.js';

// Önce küçük bir tahta parçası büyüklüğünde, kendi derinliğine çiz.
// Yüzey ve vuruşlar hedefin derinliği ve renginden bağımsız kalır.
export const EN=832,YUK=640,CETVEL=600;
const temel=/* glsl */`
uniform float uT,uBoy,uIsik;
uniform highp sampler2D uUn;
const vec3 TEB=vec3(.996,.971,.885);
const vec3 KARA=vec3(.049,.081,.068);
const vec3 BAL=vec3(1.,.767,.312);
const float L=${CETVEL.toFixed(1)};
const vec2 RES=vec2(${EN.toFixed(1)},${YUK.toFixed(1)});
float kis(float a){return clamp(a,0.,1.);}
float yum(float a,float b,float y){return 1.-smoothstep(a,b,y);}
float kare(float a){return a*a;}
float ufak(){return 1.-smoothstep(64.,243.,uBoy);}
`;
const kemik=temel+/* glsl */`
uniform vec3 uMercek;
uniform highp sampler2D uKemik;
in float omur;
const float ODAK=${ODAK.toFixed(3)};
vec4 satir(int s,float u){
  ivec2 a=ivec2(int(u),s);
  return mix(texelFetch(uKemik,a,0),texelFetch(uKemik,a+ivec2(1,0),0),fract(u));
}
vec3 aktar(vec4 p,float u){
  u=clamp(u,0.,float(textureSize(uKemik,0).x)-1.00001);
  return vec3(dot(satir(0,u),p),dot(satir(1,u),p),dot(satir(2,u),p));
}
vec3 gor(vec3 p){return vec3(p.xy*ODAK/(ODAK-p.z),p.z);}
vec4 tuval(vec3 p){
  return vec4((p.xy-uMercek.xy)*uMercek.z*(2.*L)/RES,-p.z*1.16,1.);
}
`;

export const tenVS=kemik+/* glsl */`
in vec3 bolge;
out vec3 vN,vP,vYer,vB;
void main(){
  vB=bolge;
  vYer=position;
  vP=aktar(vec4(position,1.),omur);
  vN=aktar(vec4(normal,0.),omur);
  gl_Position=tuval(gor(vP));
}
`;
export const tenFS=temel+/* glsl */`
in vec3 vN,vP,vYer,vB;
out vec4 yaz;
void main(){
  vec3 goz=normalize(vec3(-vP.xy,${ODAK.toFixed(3)}-vP.z));
  vec3 n=normalize(vN+1.e-8);
  if(dot(n,goz)<0.)n=-n;
  float govde=1.-step(.5,vB.z);
  float isik=smoothstep(-.41,.93,dot(n,vec3(.257,.83,.476)));
  float silme=1.-kis(dot(n,goz));
  float etek=govde*yum(-.73,-.13,vB.y)*yum(.54,.69,vB.x);
  float palet=(1.-govde)*smoothstep(.04,.86,vB.x);
  vec2 p=vYer.xy+vYer.zz*vec2(.249,.133);
  vec4 a=texture(uUn,vec2(.61,.13)+p*vec2(.088,.277));
  vec4 b=texture(uUn,p*vec2(.207,.739)+.024*a.rb);
  vec4 c=texture(uUn,p*vec2(.437,1.757)+.013*b.ag);
  vec4 f=textureLod(uUn,(gl_FragCoord.xy+.25)/256.,0.);
  float kd=.33*a.r+.33*b.g+.34*c.r;
  float k=smoothstep(.36,.73,kd+.21*(f.r-.5));
  float cizgi=smoothstep(.43,.86,c.g*.82+b.r*.21);
  float sirt=govde*smoothstep(.385,.88,vB.y);
  float uf=ufak();
  float boya=.026+.051*isik+.235*etek+.12*palet+.23*sirt;
  boya+=.139*silme+.246*silme*silme+.074*cizgi;
  boya*=.31+.74*k+.64*pow(f.r,2.4);
  boya+=k*(.036+.079*sirt+.068*palet)+.152*pow(f.b,5.);
  boya+=uf*(.026+.065*palet+.037*etek);
  float a0=kis(.63+.29*silme+.105*k+.10*palet+.105*uIsik);
  vec3 renk=mix(KARA,TEB,kis(boya));
  renk=mix(renk,mix(vec3(.082,.191,.197),vec3(.812,.924,.873),kis(boya+.10)),.63*uIsik);
  yaz=vec4(renk*a0,a0);
}
`;

export const hatVS=kemik+/* glsl */`
in vec4 yon,oz;
out vec4 v;
out float vA;
void main(){
  vec3 p=gor(aktar(vec4(position,1.),omur));
  vec3 q=gor(aktar(vec4(position+yon.xyz,1.),omur+yon.w));
  vec2 ileri=normalize(q.xy-p.xy+vec2(.0000001));
  vec2 yan=vec2(-ileri.y,ileri.x);
  float uf=ufak();
  float w=abs(oz.x)*.5*(1.+.72*uf)+.29;
  float t=oz.y;
  float bos=.31*sin(.51*t)+.225*sin(1.326*t+1.)+.22*cos(.162*t);
  vec4 h=tuval(p);
  h.xy+=2.*yan*(sign(oz.x)*(w+.68)+bos)/RES;
  h.z-=.0054;
  gl_Position=h;
  v=vec4(sign(oz.x),t,oz.w,w);
  vA=oz.z;
  if(oz.w>.5&&oz.w<1.5)vA*=1.-.36*uf;
}
`;
export const hatFS=temel+/* glsl */`
in vec4 v; in float vA;
out vec4 yaz;
void main(){
  vec4 f=textureLod(uUn,gl_FragCoord.xy/256.,0.);
  float n=textureLod(uUn,vec2(v.y*.0026,.283+v.x*.012),0.).g;
  float k=v.w+.08-abs(v.x)*(v.w+.68);
  float a=smoothstep(-.73,.62,k+.64*(f.g-.5)+.66*(n-.5));
  float kuru=mix(.26,1.,smoothstep(.06,.45,f.r*.67+n*.33));
  vec3 d=TEB;
  if(v.z>1.5&&v.z<2.5){d=KARA;kuru=.93;}
  if(v.z>2.5)d=vec3(.966,.943,.878);
  yaz=vec4(d,kis(a*vA*kuru*(.841+.28*f.b)));
}
`;

export const tozVS=kemik+/* glsl */`
in vec4 oz;
uniform vec2 uSoluk;
out vec4 v;
void main(){
  vec3 p=gor(aktar(vec4(position,1.),omur));
  float w=oz.x,al=oz.y,tur=oz.z,r=oz.w;
  float parlak=.61+.39*sin(r*37.73+uT*(1.4+1.84*r));
  if(tur<.5){
    al*=.87+.33*parlak;
  }else if(tur<1.5){
    al*=.67+.41*parlak;
    w*=1.19;
  }else if(tur<2.5){
    float yas=fract(r*43.05+uT*(.32+.29*r));
    p.xy+=vec2(-.069-.122*r,.035+.085*cos(124.46*r))*yas*uIsik;
    al*=sin(yas*3.14159)*(.34+.72*uIsik);
    w*=1.+.75*uIsik;
  }else if(tur<3.5){
    w*=27.+19.*parlak+13.*ufak();
    al*=(.21+.93*parlak)*uIsik;
    p.z+=.009;
  }else{
    // Üstte iki kola ayrılan, sonra nokta nokta geri düşen soluk.
    float yon=r<.53?1.:-1.;
    float gec=.427*fract(r*41.7);
    float yas=(uSoluk.x-gec)*(1.475+.214*fract(27.4*r));
    if(yas<0.||yas>1.||uSoluk.y<=.0){
      gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;v=vec4(0.);return;
    }
    float ikinci=smoothstep(.69,.881,fract(38.04*r));
    float yukseklik=(.628+.063*fract(r*113.38)+.142*ikinci)*( .36+.64*uSoluk.y);
    yukseklik*=1.-.54*smoothstep(.279,.427,gec);
    float acilma=(.112+.034*fract(r*89.71)+.047*ikinci)*(.58+.42*uSoluk.y);
    float y=yukseklik*yas*(1.-yas);
    float x=yon*acilma*yas*(.099+1.09*smoothstep(.167,.788,yas));
    p.xy+=vec2(x+(r-.5)*.012,y);
    p.z=.59;
    al*=uSoluk.y*smoothstep(.0,.033,yas)*yum(.49,.97,yas);
    w*=1.31+.92*ufak()+.41*ikinci;
  }
  gl_Position=tuval(p);
  gl_Position.z-=.004;
  gl_PointSize=max(1.,w*(1.+.31*ufak()));
  v=vec4(tur,r,al,parlak);
}
`;
export const tozFS=temel+/* glsl */`
in vec4 v;
out vec4 yaz;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float r=length(q);
  float a=yum(.38,1.,r);
  vec3 c=TEB;
  if(v.x>.5&&v.x<3.5)c=mix(TEB,BAL,uIsik);
  if(v.x>2.5&&v.x<3.5){
    float y=abs(q.y),x=abs(q.x);
    float kol=exp(-27.*sqrt(max(x*y,0.)))*yum(.17,1.,r);
    a=kis(.48*exp(-5.*r*r)+exp(-91.*r*r)+1.83*kol);
    c=mix(BAL,vec3(1.,1.,.957),yum(.091,.43,r));
  }
  if(v.x>3.5)c=mix(TEB,BAL,smoothstep(.782,.921,v.y)*uIsik);
  yaz=vec4(c,kis(a*v.z));
}
`;

export const gozVS=kemik+/* glsl */`
uniform vec3 uGoz;
void main(){
  gl_Position=tuval(uGoz);
  gl_PointSize=L*(.098+.041*ufak());
}
`;
export const gozFS=temel+/* glsl */`
uniform vec2 uYon;
out vec4 yaz;
void main(){
  vec2 p=(gl_PointCoord.xy-.5)*vec2(4.,-4.);
  p=vec2(dot(p,uYon),dot(p,vec2(-uYon.y,uYon.x)));
  float t=mod(uT+.31*sin(.72*uT)+1.12,4.78);
  float kapan=exp(-kare(min(t,4.78-t)/.103));
  float acik=1.-.973*kapan;
  float r=length(vec2(p.x*.905,p.y));
  vec2 q=vec2(p.x*.948,p.y/(.13+.83*acik));
  float ay=length(q);
  vec2 ir=p-vec2(.117+.095*sin(.91*uT),-.014+.054*sin(2.42*uT));
  float d=length(ir);
  vec3 koyu=vec3(.017,.039,.033);
  vec3 iris=mix(vec3(.52,.478,.321),vec3(1.,.639,.208),uIsik);
  vec3 ton=mix(koyu,iris,smoothstep(.43,.647,d)*yum(.72,.853,d)*(.64-.27*p.y));
  float doku=textureLod(uUn,gl_FragCoord.xy/256.,0.).b;
  float ceper=exp(-kare((ay-.949)/.108))*(.668-.166*p.y)*(.77+.46*doku);
  ton=mix(ton,mix(TEB,BAL,uIsik),kis(ceper));
  // Göz kırpıldığında yansımalar kapakla birlikte gizlenir.
  float parlak=yum(.254,.327,length(ir-vec2(.214,.269)))+
               .92*yum(.103,.157,length(ir+vec2(.309,.256)));
  ton=mix(ton,vec3(1.,.992,.962),kis(parlak)*yum(.70,.91,ay));
  float agiz=yum(1.03,1.132,ay);
  float cevre=yum(1.14,1.34,r)*(.64+.36*acik);
  vec3 renk=mix(KARA,ton,agiz);
  float kapak=sqrt(max(.0,1.-kare(p.x*.79)))*acik;
  float h=p.y-kapak-.106;
  float iz=exp(-kare(h/.102))*yum(.96,1.327,abs(p.x));
  float alt=exp(-kare((p.y+.92*kapak+.17)/.069))*yum(.75,1.14,abs(p.x));
  renk=mix(renk,TEB,kis(.86*iz+.55*alt)*(.83+.17*doku));
  yaz=vec4(renk,kis(max(max(cevre,agiz),iz+alt)));
}
`;

export const perdeVS=temel+/* glsl */`
uniform vec2 uEkran,uMerkez,uDon;
uniform float uTaraf;
out vec2 vUv;
void main(){
  vUv=position.xy*.5+.5;
  vec2 k=position.xy*vec2(uTaraf,1.)*RES*uBoy/(2.*L);
  k=vec2(k.x*uDon.x+k.y*uDon.y,k.y*uDon.x-k.x*uDon.y);
  gl_Position=vec4((uMerkez+k)*2./uEkran-1.,0.,1.);
}
`;
export const perdeFS=temel+/* glsl */`
uniform highp sampler2D uYuz,uZ;
uniform float uAlfa;
in vec2 vUv;
out vec4 yaz;
float mesafe(vec2 uv){return textureLod(uZ,uv,0.).r;}
float sinir(float a,float b){
  return smoothstep(.032,.089,abs(a-b));
}
void main(){
  vec4 c=texture(uYuz,vUv);
  vec4 f=textureLod(uUn,vUv*RES/256.,.27);
  vec4 b=textureLod(uUn,vUv*RES/1548.,0.);
  float z=mesafe(vUv);
  float r=clamp(.00458*uBoy+.672,.84,3.14)*(L/max(uBoy,2.));
  vec2 k=r*(.83+.272*b.g+.103*f.r)/RES;
  float a=0.,a2=0.;
  for(int i=0;i<8;i++){
    float w=float(i)*.785398;
    vec2 p=k*vec2(cos(w),sin(w));
    a+=sinir(z,mesafe(vUv+p));
    a2+=sinir(z,mesafe(vUv+1.37*p));
  }
  // Dış izde bastırılan kısımlar ve çok hafif sürtme payı.
  float un=.69+.26*f.x+.265*b.x;
  float ciz=smoothstep(.106,3.42,a)*(.66+.32*un)+.18*smoothstep(.04,3.831,a2);
  float seyrek=.58+.41*smoothstep(.09,.54,f.g*.69+b.y*.31);
  ciz=kis(ciz*seyrek*(.8+.225*un));
  vec3 beyaz=mix(TEB,vec3(.993,.975,.772),.53*uIsik);
  c=mix(c,vec4(beyaz,1.),ciz);
  if(uIsik>.001){
    // Köprüden geçerken parlak tellerin önünde sıcak tozun ışığı yayılır.
    float hale=.67*textureLod(uYuz,vUv,3.76).a+.74*textureLod(uYuz,vUv,5.16).a;
    c.rgb+=vec3(.219,.139,.045)*hale*uIsik*(1.-.975*c.a);
  }
  yaz=c*uAlfa;
}
`;
