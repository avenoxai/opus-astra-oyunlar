// Taneler bellekte saklanmıyor. Her birinin tohumu çizimde sabit kalıyor.
// Mercek diskteki integralin tersini okur, zor görünür arka yüzü de gösterir.
import {ortak} from './yuzey.js';
import {gurultu} from '../../referans/tebesir/src/cekirdek/glsl.js';

export const taneVS=/* glsl */`
uniform highp sampler2D uTers;
uniform int uTur;
uniform vec4 uDarbe[32];
uniform float uSerbest;
out vec3 renk;
flat out vec3 bice;
${gurultu}
${ortak}
vec3 rast(uint id,uint no){
  return vec3(pcg3(uvec3(id,no,2873u)))*(1./4294967295.);
}
float normalTane(vec2 p){return sqrt(-2.*log(max(1.e-6,p.x)))*cos(TUR*p.y);}
void yok(){
  renk=vec3(0.);bice=vec3(0.);
  gl_Position=vec4(-2.,-2.,-2.,1.);gl_PointSize=0.;
}
void main(){
  uint id=uint(gl_VertexID);
  bool iki=uTur==1,kivilcim=uTur==2;
  vec3 a=rast(id,0u),b=rast(id,1u),c=rast(id,2u),v=rast(id,3u);
  if(uTur==3){
    // Bir önceki adımda çembere gerçekten değen tanenin ekran konumu.
    // Toz önce dışa savrulur, sonra açısal momentumla içeri kıvrılır.
    vec4 darbe=uDarbe[id%32u];
    float t=uT-darbe.z;
    if(t<0.||t>.55){yok();return;}
    vec2 yer=(darbe.xy-uOrt)*vec2(uEn,1.)/uR;
    vec2 n=length(yer)<.02?vec2(1.,0.):normalize(yer);
    float k=t*(1.8+.4*v.y);
    float hiz0=.51+1.44*b.z;
    float ara=clamp(length(yer),.977,1.22)+k*(hiz0-k*1.66);
    float aci0=k*(1.13-.3*k+normalTane(a.xy)*.44);
    vec2 d=cevir(n,vec2(cos(aci0),sin(aci0)))*ara;
    vec2 uv=uOrt+d*uR/vec2(uEn,1.);
    float ciz=1.-smoothstep(.046,.91,k);
    float parlak=ciz*smoothstep(.92,1.04,ara)*(.2+pow(c.z,5.)*2.63);
    float R=.6+min(4.,.0049*uPx*uR*pow(max(c.x,.001),-.28)*ciz);
    renk=parlak*mix(vec3(1.,.33,.045),vec3(1.,.786,.34),v.x);
    bice=vec3(b.x*TUR+t*3.3,R,1.);
    gl_PointSize=2.*R+.75;
    gl_Position=vec4(uv*2.-1.,0.,1.);
    return;
  }
  float l=a.x*2.019-.026;
  float r=3.*exp(l), teta=a.y*TUR+uT*hiz(l);
  float pus=pow(v.x,5.);
  float z=normalTane(b.xy)*(.018+.154*pus)*r;
  float var=1.,guc=1.,olcek=1.;
  if(kivilcim){
    // Yutulan yıldızın sıcak tozu aynı yörüngede bir süre yükselip geri düşer.
    float grup=float(id%11u);
    float evre=uT*.78+grup*.4182+c.y*.042;
    float yas=fract(evre);
    float itme=.35+1.5*b.z;
    r=3.087+yas*(itme*(4.+4.6*c.z)-yas*8.);
    if(r<2.44){yok();return;}
    l=log(r/3.);
    teta=2.4*grup+2.78*floor(evre)+yas*(1.18+.46*normalTane(a.xy))-.98;
    z=(normalTane(b.xy)*1.278+1.64)*yas*(1.52-yas);
    var=smoothstep(.003,.068,yas)*(1.-smoothstep(.14,.99,yas));
    olcek=1.62+1.14*b.z;
    guc=(.29+3.15*pow(c.x,4.))*uYut*uSerbest;
  }else{
    vec4 desenToz=textureLod(uPerde,desen(l,teta),1.);
    float y=yogunluk(desenToz,l);
    var=1.-smoothstep(y*.765,y*.825+.002,a.z);
    var*=smoothstep(2.868,3.26,r)*(1.-smoothstep(14.,23.,r));
    if(var<.002){yok();return;}
    float yuz=mix(.56,1.,smoothstep(-.055,.028,z));
    guc=yuz*(.119+.79*pow(b.z,3.))*(.48+desenToz.g+desenToz.a);
    guc*=exp(-.935*l)*(.89+4.83*pus);
    olcek=1.08+.69*pus;
  }

  vec3 p=vec3(r*vec2(cos(teta),sin(teta)),z);
  vec3 goz=vec3(0.,-uBak.y,uBak.x);
  float uzak=length(p);
  vec3 h=p/uzak;
  float cs=dot(h,goz);
  vec3 e=h-cs*goz;
  float sn=max(length(e),.000001);
  e/=sn;
  float a0=atan(sn,cs),duz=atan(uzak*sn,D-uzak*cs);
  vec4 ters=textureLod(uTers,(vec2(uzak/(uzak+D),a0/3.14159265)*255.+.5)/256.,0.);
  float aci=iki?ters.y:duz+ters.x;
  float buyut=iki?ters.w:ters.z;
  if(iki){e=-e;a0=TUR-a0;}
  vec2 yon=vec2(e.x,e.y*uBak.x+e.z*uBak.y);
  vec2 perde=cevir(yon,uDon*vec2(1.,-1.))*tan(aci)/kritik();
  vec2 uv=uOrt+perde*uR/vec2(uEn,1.);
  if(any(greaterThan(abs(uv-.5),vec2(.53)))){yok();return;}
  float denk=D*sin(aci)/sqrt(1.-1./D);
  float g=dopler(r,h,-sin(a0)*goz+cos(a0)*e,denk);
  float boy=max(.001,c.x);
  float agirlik=min(9.,pow(boy,-.343));
  float parlak=pow(g,2.32)*var*guc*(.84+.16*sin(uT*(1.6+v.z*1.9)+v.y*TUR));
  float oran=uR*uPx/kritik()/distance(p,D*goz);
  float px=olcek*.001076*r*sqrt(max(.012,buyut))*oran*agirlik;
  float R=sqrt(px*px+.366);
  float enerji=parlak*min(1.,2.36*px*px/(R*R));
  if(enerji<.0014){yok();return;}
  vec3 kum=mix(akkiz(l,g),ALTIN,smoothstep(.958,.978,v.y)*(.44+.5*uYut));
  if(kivilcim)kum=mix(ALTIN,vec3(1.,.732,.22),v.y)*vec3(2.14,1.66,1.34);
  renk=kum*enerji;
  bice=vec3(c.y*TUR+uT*c.z*1.23,R,kivilcim?1.:0.);
  gl_PointSize=min(2.08*R+.51,41.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}
`;

export const taneFS=/* glsl */`
in vec3 renk; flat in vec3 bice;
out vec4 yaz;
void main(){
  vec2 u=gl_PointCoord*2.-1.;
  float d=length(u);
  float f;
  if(bice.y<1.5)f=1.-smoothstep(.21,.995,d);
  else{
    float a=atan(u.y,u.x)+bice.x;
    float r=.745+.121*cos(a*2.)+.116*sin(a*3.+bice.x)+.054*cos(8.*a);
    float k=.1+.72/bice.y;
    f=(1.-smoothstep(r-k,r+.18*k,d))*(.76+.24*sin(a+.31)*d);
    f=mix(f,1.25*exp(-5.*d*d)+.3*max(1.-d,0.),bice.z);
  }
  yaz=vec4(renk*f,0.);
}
`;
