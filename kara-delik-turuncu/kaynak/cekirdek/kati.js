// Tek "katı" gölgelendirici: G-tamponu, gölge ve küp (ucuz ileri) türevleri.
import { parca, parcaVar } from './gl.js'; import '../zemin/glsl.js'; import { MALZEME_NO } from '../doku/liste.js';

parca('nesne', /* glsl */`
#include <yutma>
uniform sampler2D uNesne;
vec3 normalNesne(vec4 a){ return normalize(a.xyz+1e-6); }
Nesne nesneOku(uint id,out vec3 konumE,out vec4 donmeE){ ivec2 t=ivec2(int(id&127u)*8,int(id>>7u)); vec4 a=texelFetch(uNesne,t,0),b=texelFetch(uNesne,t+ivec2(1,0),0),c=texelFetch(uNesne,t+ivec2(2,0),0),d=texelFetch(uNesne,t+ivec2(3,0),0),e=texelFetch(uNesne,t+ivec2(4,0),0),f=texelFetch(uNesne,t+ivec2(5,0),0);
  konumE=texelFetch(uNesne,t+ivec2(6,0),0).xyz; donmeE=texelFetch(uNesne,t+ivec2(7,0),0);
  return Nesne(a.xyz,a.w,b,c.x,c.y,c.z,c.w,d.xyz,d.w,e.xyz,e.w,f); }
`);

// Kamera ile delik arasına giren her şey seyrelir: delik hep görünür. Geçiş kuşağı dar; tek parça eşyada karar bütün cisim için birdir
parca('onuAc', /* glsl */`
uniform vec4 uSil; // x: kamera-delik uzaklığı, y: açık mı
bool onuAcK(vec3 P,float a,float b){ if(uSil.y<.5) return false; vec3 k=uDelik.xyz-uKam.xyz; float L=length(k); vec3 e=k/L; float t=dot(P-uKam.xyz,e); if(t>L*b) return false; float r=length(P-uKam.xyz-e*t); float kon=smoothstep(.095,.125,(r-uDelik.w*.5)/max(t,1e-4)), on=smoothstep(a,b,t/L); float g=max(kon,on); g=min(g,smoothstep(.14,.20,t/L)); return g<.999&&g<=ign(gl_FragCoord.xy,uZaman.w); }
bool onuAc(vec3 P){ return onuAcK(P,.745,.795); }
`);
// cismin tamamı için görünürlük (0 yok, 1 var; 3: çok büyük cisim, karar piksel piksel): çevreleyen küresi kamera-delik konisine girerse şemsiye, tente, sandalye bütün olarak çekilir
parca('onuAcBut', /* glsl */`
uniform vec4 uSil;
float onuAcBut(vec3 m,float ya){ if(uSil.y<.5) return 1.; vec3 k=uDelik.xyz-uKam.xyz; float L=length(k); if(ya>L*.45) return 3.; vec3 e=k/L; float t=dot(m-uKam.xyz,e); if(t<-ya||t>L*.84) return 1.; float r=length(m-uKam.xyz-e*t),tt=max(t,ya*.5); return max(smoothstep(0.,.05,(r-ya*.72-uDelik.w*1.12*tt/L)/tt),smoothstep(.76,.83,t/L)); }
`);

// Yutma ve doku parçaları kendi modüllerinden gelir; yoksa bu yedekler kullanılır.
export const YEDEK_YUTMA = `struct Nesne { vec3 konum; float olcek; vec4 donme; float tYut; float sure; float hasar; float tohum; vec3 delikK; float delikR; vec3 hiz; float bayrak; vec4 renk; };
void yut(inout vec3 p,inout vec3 n,vec3 c,vec3 e,vec4 z,int tur,Nesne o,float T,vec4 delik,vec3 de,out float isi,out float yok){isi=0.;yok=0.;if(T<o.tYut)return;float s=clamp((T-o.tYut)/max(o.sure,1e-3),0.,1.);p=mix(p,delik.xyz,s*s);if(s>=1.)yok=1.;}`;

const KOSE = /* glsl */`
#include <Kare>
#include <ortak>
#include <nesne>
#ifdef SEHIR
layout(location=0) in vec3 aKonum; layout(location=1) in vec2 aUv; layout(location=2) in vec3 aMerkez; layout(location=3) in vec4 aNormal; layout(location=4) in vec4 aRenk; layout(location=5) in vec3 aEksen; layout(location=6) in float aRast; layout(location=7) in vec2 aMalzeme; layout(location=8) in float aNesne;
#include <zeminIz>
uniform float uZeminNo; // zemin nesneleri: uZeminNo..+2, direk ve teller +3
#else
layout(location=0) in vec4 aKonum; layout(location=1) in vec4 aNormal; layout(location=2) in vec2 aUv; layout(location=3) in vec4 aMalz; layout(location=4) in vec4 aRenk; layout(location=5) in vec4 aMerkez; layout(location=6) in vec4 aEksen; layout(location=7) in uint aNesne;
uniform vec3 uKutuMin,uKutuBoy;
#endif
#ifdef GOLGE
uniform mat4 uCizM; out vec2 vUv; flat out int vMalz;
#else
#ifdef KUP
uniform mat4 uCizM;
#endif
out vec3 vP; out vec3 vN; out vec2 vUv; out vec4 vRenk; flat out vec4 vMalz; out float vIsi; out vec4 vSimdi; out vec4 vOnce; flat out vec4 vZar; out vec3 vYerel; out float vIsima;
#if !defined(SEHIR)&&!defined(KUP)
flat out float vBut;
#include <onuAcBut>
#endif
#ifdef SEHIR
flat out float vBayrak; flat out float vZem;
#endif
#endif
void main(){
  vec3 kE; vec4 qE;
#ifdef SEHIR
  Nesne o=nesneOku(uint(aNesne+.5),kE,qE); vec3 p=aKonum,cc=aMerkez,n=normalize(aNormal.xyz),ee=normalize(aEksen+vec3(0,1e-3,0)),y=aKonum; int tur=int(aNormal.w+.5); float r0=aRast/255.;
  vec4 z=vec4(r0,fract(r0*37.31+aMerkez.x*.137),fract(r0*91.7+aMerkez.y*.731),fract(r0*53.1+aMerkez.z*.413)); vec4 malz=vec4(aMalzeme.x,127.,127.,float(tur)); float isima=0.;
  if(uZemA.x>.5&&aNesne>uZeminNo+2.5&&aNesne<uZeminNo+3.5){ vec2 zz=izOku(aMerkez.xz); if(uZaman.x>=zz.y&&yolR(zz.y-.08)>.8){ vec4 dk=yolOku(zz.y-.08); o.konum=aMerkez; o.tYut=zz.y; o.sure=1.7; o.delikK=dk.xyz; o.delikR=abs(dk.w); o.tohum=.3; float kk=ceil(64.*log2(1e3*(length(aMerkez-dk.xyz)+4.))); o.renk.w=kk+.05; } } // direk ve tel: altı sökülünce gider
  bool acik=uZaman.x>=o.tYut||o.hasar>0.; vec3 pE=p,cE=cc,eE=ee;
#else
  Nesne o=nesneOku(aNesne,kE,qE); vec3 y=uKutuMin+aKonum.xyz*uKutuBoy, m=uKutuMin+aMerkez.xyz*uKutuBoy; vec3 nY=normalNesne(aNormal),eY=normalize(aEksen.xyz*2.-1.+1e-5);
  vec4 z=vec4(aMerkez.w,aEksen.w,fract(aMerkez.w*37.31+aEksen.w*11.7),fract(aMerkez.w*91.7+aEksen.w*53.1)); int tur=int(aMalz.w+.5); vec4 malz=aMalz; float isima=aNormal.w*aNormal.w*64.;
  bool ic=aKonum.w>.5; bool acik=uZaman.x>=o.tYut||o.hasar>0.; // iç kapak: yalnız parçalanınca görünür
  if(ic&&!acik){ gl_Position=vec4(0,0,-2,1); return; }
  vec3 p=o.konum+qdon(o.donme,y*o.olcek), n=qdon(o.donme,nY), cc=o.konum+qdon(o.donme,m*o.olcek), ee=qdon(o.donme,eY); vec3 pE=kE+qdon(qE,y*o.olcek),cE=kE+qdon(qE,m*o.olcek),eE=qdon(qE,eY);
#endif
  float isi=0.,yok=0.; if(acik) yut(p,n,cc,ee,z,tur,o,uZaman.x,uDelik,uDisk.xyz,isi,yok);
  if(yok>.5){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef GOLGE
  gl_Position=uCizM*vec4(p,1.); vUv=aUv; vMalz=int(malz.x+.5);
#else
  vec3 nE=n; float i2,y2; if(acik) yut(pE,nE,cE,eE,z,tur,o,uZaman.y,uDelikE,uDisk.xyz,i2,y2);
  vP=p; vN=n; vUv=aUv*o.olcek; vRenk=vec4(aRenk.rgb*aRenk.rgb*o.renk.rgb,aRenk.a); vMalz=malz; vIsi=isi; vZar=z; vYerel=y; vIsima=isima;
#ifdef SEHIR
  vBayrak=aMalzeme.y; vZem=aNesne>uZeminNo-.5&&aNesne<uZeminNo+2.5?1.:0.;
#endif
#ifdef KUP
  gl_Position=uCizM*vec4(p,1.); vSimdi=vOnce=vec4(1);
#else
  gl_Position=uGI*vec4(p,1.); vSimdi=uGI0*vec4(p,1.); vOnce=uGIe*vec4(pE,1.);
#ifndef SEHIR
  vBut=acik?2.:onuAcBut(o.konum+qdon(o.donme,(uKutuMin+.5*uKutuBoy)*o.olcek),.5*length(uKutuBoy)*o.olcek);
#endif
#endif
#endif
}`;

// Yüzey: doku dizilerinden malzeme okuma. Teğet tabanı ekran türevlerinden.
parca('yuzey', /* glsl */`
#include <doku>
uniform sampler2D uMTablo; // malzeme başına: [_, _, _, yarı saydamlık]
struct Yuzey { vec3 renk; vec3 n; float puruz; float metal; float ao; float gecir; vec3 isima; };
mat3 tegetTaban(vec3 N,vec3 dp1,vec3 dp2,vec2 d1,vec2 d2){ vec3 a=cross(dp2,N),b=cross(N,dp1); vec3 T=a*d1.x+b*d2.x,B=a*d1.y+b*d2.y; float s=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); return mat3(T*s,B*s,N); }
vec3 korlasma(float i,vec2 uv){ if(i<=0.) return vec3(0); vec2 q=uv/uDelik.w; float d=.65*gur(q*vec2(9.,1.6))+.35*gur(q*vec2(31.,5.)); i=clamp(i*(.15+1.2*d),0.,1.); return mix(vec3(1.,.11,.01),vec3(1.,.36,.06),smoothstep(.35,1.,i))*i*i*.95; }
Yuzey yuzeyOku(vec3 P,vec3 N0,vec2 uv,vec4 renk,vec4 malz,float isi,vec4 z){
  Yuzey s; int m=int(malz.x+.5); vec3 al,nt; float pu,ao,yk; vec2 dx=dFdx(uv),dy=dFdy(uv); vec3 px=dFdx(P),py=dFdy(P);
  dokuOkuR(m,uv,al,nt,pu,ao,yk); dokuAyrinti(m,uv,dx,dy,al,nt,pu);
  mat3 T=tegetTaban(N0,px,py,dx,dy); s.n=normalize(T*nt); s.renk=dokuBoya(m,al,renk.rgb); s.puruz=clamp(pu*(malz.y/127.),.03,1.); s.metal=clamp(uMalzeme[m].w*(malz.z/127.),0.,1.); s.ao=mix(ao,1.,.25)*mix(.22,1.,renk.a); s.gecir=texelFetch(uMTablo,ivec2(m,0),0).w; s.isima=korlasma(isi,uv);
  s.renk*=1.-.85*smoothstep(.15,.70,isi); return s; }
`);
// Mermer tablaya kakma dama tahtası ve ince pirinç çerçeve: düz çizgileri deliğin çevresinde ışığın nasıl büküldüğünü gösterir
parca('dama', /* glsl */`
void dama(vec3 y,vec2 fw,inout Yuzey s){
  vec2 p=mat2(.9553,.2955,-.2955,.9553)*y.xz/.040,w=max(fw/.040*1.25,vec2(1e-4)); float wk=max(w.x,w.y),k=max(abs(p.x),abs(p.y)); if(k>4.9) return;
  vec2 i=2.*(abs(fract((p-.5*w)*.5)-.5)-abs(fract((p+.5*w)*.5)-.5))/w; float c=.5-.5*i.x*i.y,ic=smoothstep(4.+wk*.6,4.-wk*.6,k),l=dot(s.renk,vec3(.333));
  vec3 koyu=mix(vec3(.040,.066,.054),vec3(.17,.22,.19),smoothstep(.74,.52,l)); s.renk=mix(s.renk,koyu,ic*c); s.puruz=mix(s.puruz,s.puruz*.8,ic*c);
  float dz=min(abs(p.x-round(p.x)),abs(p.y-round(p.y))),dr=ic*smoothstep(.014+wk*.7,.004,dz)*min(1.,.02/wk); s.renk*=1.-.55*dr;
  float pr=smoothstep(.055+wk*.6,max(.055-wk*.6,0.),abs(k-4.16))*min(1.,.11/wk+.25); s.renk=mix(s.renk,vec3(.80,.58,.27),pr); s.metal=mix(s.metal,1.,pr); s.puruz=mix(s.puruz,.26,pr);
  float ce=smoothstep(.06+wk*.6,max(.06-wk*.6,0.),abs(k-4.55))*min(1.,.12/wk+.2); s.renk=mix(s.renk,koyu,ce);
}
`);
parca('gpaket', /* glsl */`
// G-tamponu: 0 rgba8 (karekök albedo, ao) 1 rgba16f (sekizyüzlü n, pürüz, metal+2*geçirgen) 2 r11f ışıma 3 rg16f hız (uv)
struct GVeri { vec3 renk; float ao; vec3 n; float puruz; float metal; float gecir; vec3 isima; };
GVeri gAc(vec4 a,vec4 b,vec3 c){ GVeri g; g.renk=a.rgb*a.rgb; g.ao=a.a; g.n=sekizAc(b.xy); g.puruz=b.z; g.gecir=floor(b.w*.5+.001)/4.; g.metal=b.w-floor(b.w*.5+.001)*2.; g.isima=c; return g; }
vec4 gPaketB(vec3 n,float puruz,float metal,float gecir){ return vec4(sekiz(n),puruz,clamp(metal,0.,1.)+2.*floor(clamp(gecir,0.,1.)*4.+.5)); }
`);

const PARCA_G = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <yuzey>
#include <dama>
#ifdef SEHIR
#include <sehirCam>
#include <zeminKes>
flat in float vBayrak; flat in float vZem;
#endif
in vec3 vP; in vec3 vN; in vec2 vUv; in vec4 vRenk; flat in vec4 vMalz; in float vIsi; in vec4 vSimdi; in vec4 vOnce; flat in vec4 vZar; in vec3 vYerel; in float vIsima;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
#include <onuAc>
#ifndef SEHIR
flat in float vBut;
#endif
void main(){
#ifdef SEHIR
  if(onuAc(vP)) discard;
#else
  if(vBut>2.5?onuAc(vP):vBut>1.5?onuAcK(vP,.40,.45):vBut<.999&&vBut<=ign(gl_FragCoord.xy,uZaman.w)) discard; // 2: yutulan parça deliğin önünden bütün geçer
#endif
#ifdef SEHIR
  vec3 zN; float zK=1.,zI=0.; int zH=0,zM=int(vMalz.x+.5); { vec4 a=vec4(dFdx(vP.xz),dFdy(vP.xz)),b=vec4(dFdx(vUv),dFdy(vUv)); if(vZem>.5){ zH=zeminKes(vP,vUv,a,b,zM==11?1:zM==13?2:0,zN,zK,zI); if(zH<0) discard; } }
#endif
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  Yuzey s=yuzeyOku(vP,N,vUv,vRenk,vMalz,vIsi,vZar);
  // büyük ölçek leke: döşeme tekrarını kırar
  float leke=gur(vYerel.xz*.9+vYerel.y*1.7)*.6+gur(vYerel*4.3)*.4; s.renk*=mix(.88,1.08,leke);
#ifndef SEHIR
  { vec2 fw=fwidth(vYerel.xz); if(int(vMalz.x+.5)==MERMER&&vYerel.y>.7346) dama(vYerel,fw,s); }
#endif
#ifdef SEHIR
  if(vMalz.w<.5){ vec3 V=normalize(uKam.xyz-vP),T0=abs(N.y)>.7?vec3(1,0,0):normalize(vec3(N.z,0.,-N.x)),B0=cross(N,T0),Vt=vec3(dot(V,T0),V.y,dot(V,N)),alb,isik; float gece=uGunesI.w; sehirCam(vUv,vZar.x,vBayrak,Vt,gece,alb,isik); s.renk=alb; s.puruz=.07; s.metal=0.; s.ao=vRenk.a; s.n=normalize(N+(T0*(gur(vUv*vec2(2.,1.7)+vZar.x*90.)-.5)+vec3(0,1,0)*(gur(vUv*1.6+vZar.x*33.)-.5))*.05); s.isima=isik*(vBayrak>2.5?.35:gece<.5?0.:vBayrak>1.5?.25:1.)*smoothstep(.02,.5,gece); }
#endif
#ifdef SEHIR
  if(zH==1){ s.renk=mix(zM==11?vec3(.36,.32,.25):vec3(.20,.19,.18),vec3(.15,.10,.065),zI*zI)*zK; s.n=zN; s.puruz=.92; s.metal=0.; s.ao=mix(.9,.45,zI); } else if(zH==2){ s.renk=vec3(.15,.10,.065)*(.7+.6*gur(vP.xz*2.)); s.puruz=.95; s.metal=0.; s.ao*=.7; } // taşın yan yüzü / uzaktaki toprak iz
#endif
  // özgül kenar yumuşatma: normal değişimini pürüzlülüğe kat
  vec3 dx=dFdx(s.n),dy=dFdy(s.n); float v=min(dot(dx,dx)+dot(dy,dy),.5); s.puruz=sqrt(clamp(s.puruz*s.puruz+v*.35,0.,1.));
  o0=vec4(sqrt(clamp(s.renk,0.,1.)),s.ao); o1=gPaketB(s.n,s.puruz,s.metal,s.gecir); o2=s.isima+vIsima*s.renk; o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;
}`;

const PARCA_KUP = /* glsl */`
#include <Kare>
#include <ortak>
#include <yuzey>
#include <dama>
#include <golge>
in vec3 vP; in vec3 vN; in vec2 vUv; in vec4 vRenk; flat in vec4 vMalz; in float vIsi; in vec4 vSimdi; in vec4 vOnce; flat in vec4 vZar; in vec3 vYerel; in float vIsima;
uniform vec4 uKupMerkez; out vec4 o;
#ifdef SEHIR
#include <zeminIz>
flat in float vZem;
#endif
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; Yuzey s=yuzeyOku(vP,N,vUv,vRenk,vMalz,vIsi,vZar);
#ifndef SEHIR
  { vec2 fw=fwidth(vYerel.xz); if(int(vMalz.x+.5)==MERMER&&vYerel.y>.7346) dama(vYerel,fw,s); }
#endif
#ifdef SEHIR
  if(vZem>.5&&uZemA.x>.5&&uZaman.x>=izOku(vP.xz).y){ s.renk=vec3(.11,.075,.048); s.ao=.6; }
#endif
  vec3 V=normalize(uKupMerkez.xyz-vP);
  float g=golgeUcuz(vP,N); vec3 f0=mix(vec3(.04),s.renk,s.metal),y=s.renk*(1.-s.metal);
  vec3 r=isikla(s.n,V,uGunes.xyz,y,f0,max(s.puruz,.3))*uGunesI.rgb*g + y*shIsik(uSH,s.n)*s.ao + f0*shIsik(uSH,reflect(-V,s.n))*.8 + s.isima + vIsima*s.renk;
  r+=s.gecir*s.renk*max(0.,dot(-s.n,uGunes.xyz))*uGunesI.rgb*g/PI;
  o=vec4(r,1./max(distance(vP,uKupMerkez.xyz),1e-4));
}`;

const PARCA_CAM = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <kirikCam>
in vec3 vP; in vec3 vN; in vec2 vUv; in vec4 vRenk; flat in vec4 vMalz; in float vIsi; in vec4 vSimdi; in vec4 vOnce; flat in vec4 vZar; in vec3 vYerel; in float vIsima;
layout(location=0) out vec4 o0; layout(location=1) out vec2 o1;
void main(){ vec3 N=normalize(vN),V=normalize(uKam.xyz-vP); if(dot(N,V)<0.) N=-N; vec2 uv=gl_FragCoord.xy*uEkran.zw; int tur=int(vMalz.w+.5); vec3 c;
  if(tur==6){ // sıvı: renkli kırılma + parlak yüz
    vec2 k=(mat3(uG)*N).xy; float nv=max(dot(N,V),.03),F=.02+.98*pow(1.-nv,5.); vec3 A=textureLod(uSahneKopya,clamp(uv-k*vec2(uEkran.y*uEkran.z,1.)*.05,0.,1.),1.).rgb; vec3 son=vRenk.rgb/max(max(vRenk.r,max(vRenk.g,vRenk.b)),1e-3); A*=mix(vec3(1),son,.35+.6*nv); vec3 R=reflect(-V,N); vec3 H=normalize(V+uGunes.xyz); c=A*(1.-F)+kupOku(R,.02)*F+uGunesI.rgb*D_ggx(max(dot(N,H),0.),.004)*F*.2+son*uGunesI.rgb*.10*pow(max(dot(-V,uGunes.xyz),0.),3.)+son*shIsik(uSH,-N)*.18; }
  else c=kirikCam(vP,N,V,uv,.0016+.004*(1.-step(.5,vMalz.y/255.)),smoothstep(.75,.95,vZar.z)*.6,0.)*mix(vec3(1),vRenk.rgb,.65);
  c+=vRenk.rgb*vec3(1.,.45,.15)*vIsi*vIsi*6.; o0=vec4(c,length(vP-uKam.xyz)); o1=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;

export function katiKur(G, { dokuParcasi = true } = {}) {
  const ek = { DOKU: dokuParcasi, MERMER: MALZEME_NO.mermer };
  return {
    g: G.program({ ad: 'katı G', vs: KOSE, fs: PARCA_G, tanim: ek }),
    golge: G.program({ ad: 'katı gölge', vs: KOSE, fs: 'in vec2 vUv; flat in int vMalz; void main(){}', tanim: { GOLGE: true } }),
    cam: parcaVar('kirikCam') ? G.program({ ad: 'katı cam', vs: KOSE, fs: PARCA_CAM, tanim: ek }) : null,
    kup: G.program({ ad: 'katı küp', vs: KOSE, fs: PARCA_KUP, tanim: { ...ek, KUP: true } }),
  };
}

// Şehrin yakın binaları (48 baytlık köşe): aynı gölgelendiricinin SEHIR türevi
export function katiSehirKur(G) { const t = { SEHIR: true, MERMER: MALZEME_NO.mermer }; return { g: G.program({ ad: 'şehir G', vs: KOSE, fs: PARCA_G, tanim: t }), golge: G.program({ ad: 'şehir gölge', vs: KOSE, fs: 'in vec2 vUv; flat in int vMalz; void main(){}', tanim: { ...t, GOLGE: true } }), kup: G.program({ ad: 'şehir küp', vs: KOSE, fs: PARCA_KUP, tanim: { ...t, KUP: true } }) }; }
