// Ay gölgelendiricileri. Birim: R (deliğin görünen yarıçapı), köken delik. Her şey t'nin (olay başından geçen saniye) kapalı fonksiyonu.
import { parca } from '../cekirdek/gl.js';
// Zaman çizelgesi (s). GEL: yaklaşma biter, KOP: ilk levha kopar, YAY: önden arkaya yayılma, SONDA: son parça ufukta
export const AN = { gel: 8.6, kop: 9.4, yay: 4.3, halka: 19.3, sonda: 20.9, kapan: 20.2, sus: 22.4 };
parca('ayYol', /* glsl */`
uniform vec4 uAyT;      // t, önceki karedeki t, Ay yarıçapı (R), kod: 0
uniform vec4 uAyM[2];   // merkez (R, deliğe göre), w boş : şimdi, önceki
uniform mat3 uAyF,uAyFe; // Ay ekseni -> dünya
uniform vec4 uAyL;      // Ay'a gelen ışığın yönü, w: şiddet
float ayGer(float t){return .22*smoothstep(3.5,8.8,t)+.46*smoothstep(9.,16.5,t);}
vec3 ayBicim(vec3 q,float t,vec3 g){float s=ayGer(t),x=dot(q,g),on=max(x,0.);vec3 y=q-g*x;return g*(x*(1.+s*.45)+s*on*on*(.55+.75*on))+y*(1.-.20*s-.30*s*on*on);}
float aySoft(float x){return x<=0.?0.:x*x/(x+.6);}
// p0'dan t0 anında kopan maddenin yolu: ırmağa toplanır, disk düzlemine yatar, halkada döner, düşer
vec3 ayYol(vec3 p0,vec3 M,float t0,float t,vec3 z,vec3 A,out float r,out float so){
  float y=max(t-t0,0.),d=min(3.0+1.5*z.x,19.1-t0),s=clamp(y/d,0.,1.),ga=smoothstep(0.,.8,s)*mix(.62,.86,z.y); vec3 q=M+(p0-M)*(1.-ga);
  float z0=dot(q,A); vec3 u=q-A*z0; float r0=max(length(u),1.2); u/=r0; vec3 v=cross(A,u); float rr=2.5+4.6*z.y*z.y+.8*z.z;
  r=rr+(r0-rr)*pow(max(1.-pow(s,1.75),0.),1.45); float L=max(log(r0/r)/log(r0/.88),0.),fi=11.*pow(L,2.2)+1.9*pow(3./rr,1.5)*aySoft(y-.70*d);
  float tp=max(t0+d+.3,mix(14.6,${AN.halka.toFixed(1)},z.z)),s3=clamp((t-tp)/1.5,0.,1.); float k=s3*s3*(1.7-.7*s3); so=s3; r=mix(r,.82,k); fi+=4.6*k;
  float dz=z0*pow(r/r0,1.35)+(fract(z.x*7.3+z.z)-.5)*.055*r*smoothstep(.3,1.,s); return (u*cos(fi)+v*sin(fi))*r+A*dz; }
float ayKopma(vec3 c,vec3 g,float h,float kat){float u=acos(clamp(dot(c,g),-1.,1.))/3.14159265;return ${AN.kop.toFixed(1)}+${AN.yay.toFixed(1)}*pow(u,.82)+(h-.45)*1.15*smoothstep(0.,.12,u)+kat*1.45;}
vec3 ayKoz(float i){i=max(i,0.);return mix(vec3(1.,.30,.055),vec3(1.,.57,.20),smoothstep(.3,1.15,i))*i*i*1.5;} // gri tozla karışınca pembeye dönmeyen kor
vec3 ayKor(float i){i=max(i,0.);return mix(vec3(1.,.15,.018),vec3(1.,.44,.085),smoothstep(.25,.95,i))*(i*i*1.9)+vec3(1.,.74,.34)*max(0.,i-.95)*1.5;}
float ayGoz(vec3 p){return smoothstep(3.6,9.,length(uDelik.xyz+p*uDelik.w-uKam.xyz)/uDelik.w);} // göze çok yaklaşan parça ufalır
// uzaktaki parçalar derinliğe 500 kat uzak yazılır: delik geçişi onları gök gibi pürüzsüz büker (silüet dolgusu ve kesik olmaz); yakındakiler gerçek derinlikte
vec4 ayUzak(vec4 p,float r){
#ifdef TERS_Z
  p.z*=mix(1.,.002,smoothstep(6.5,9.5,r));
#endif
  return p; }
vec3 ayDon(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
`);

export const AY_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayYol>
layout(location=0) in vec3 aKonum; layout(location=1) in float aHucre; layout(location=2) in vec4 aBilgi;
uniform sampler2D uHucre;
#ifdef KUP
uniform mat4 uCizM;
#endif
out vec3 vQ; out vec3 vP; out vec2 vE; out vec4 vSimdi; out vec4 vOnce; flat out vec4 vDon; flat out vec4 vZ; flat out float vTur; out vec3 vIsi; // ısı: kopmadan beri, r, çatlak ilerlemesi
vec3 yer(vec3 q,vec4 a,vec4 b,vec4 c,float t,vec3 M,mat3 F,vec3 A,out vec4 dn,out float r,out float yas,out float son){
  float Rm=uAyT.z; vec3 g=normalize(-M); dn=vec4(0,0,0,1); r=1e3; yas=-1.; son=0.;
  if(c.x>1.5){ float k=1.-smoothstep(12.6,17.2,t); vec3 w=F*q*k; float s=ayGer(t)*1.6; float x=dot(w,g),on=max(x,0.); yas=t-10.; son=k<=.01?1.:0.; r=1e3; return M+g*(Rm*.55*(1.-k))+Rm*(w+g*s*(x*.6+on*on*2.2)-(w-g*x)*on*.9); }
  vec3 mk=F*b.xyz; float tb=ayKopma(mk,g,b.w,c.x); yas=t-tb; if(yas<=0.) return M+Rm*ayBicim(F*q,t,g);
  vec3 p=M+Rm*ayBicim(F*q,tb,g),lm=M+Rm*ayBicim(mk*c.y,tb,g),cm=M+Rm*ayBicim(F*a.xyz*c.y,tb,g); float r1,r2,s1,s2;
  vec3 zl=fract(vec3(b.w,b.w*7.31,b.w*13.7)),zc=fract(vec3(a.w,a.w*5.17+b.w,a.w*11.3)); zc=mix(zl,zc,.75);
  vec3 P1=ayYol(lm,M,tb,t,zl,A,r1,s1),P2=ayYol(cm,M,tb,t,zc,A,r2,s2); float w=smoothstep(1.2,4.0,yas);
  vec3 ek=normalize(fract(vec3(b.w*17.,b.w*29.,b.w*43.))-.5+.01); float ac=(b.w-.5)*1.1*pow(yas,1.35)*(1.+w*1.6*(a.w-.2)); dn=vec4(ek*sin(ac*.5),cos(ac*.5));
  r=mix(r1,r2,w); son=mix(s1,s2,w); float kc=mix(.045,1.,pow(smoothstep(2.6,19.,r),1.30))*mix(1.,.72,smoothstep(1.4,4.2,yas))*(1.-smoothstep(.55,1.,son))*ayGoz(mix(P1,P2,w));
  return mix(P1+ayDon(dn,p-lm)*mix(kc,smoothstep(3.,13.,r1),.5*(1.-w)),P2+ayDon(dn,p-cm)*kc,w); }
void main(){
  int h=int(aHucre+.5)*3; ivec2 T=ivec2(h&255,h>>8); vec4 a=texelFetch(uHucre,T,0),b=texelFetch(uHucre,ivec2((h+1)&255,(h+1)>>8),0),c=texelFetch(uHucre,ivec2((h+2)&255,(h+2)>>8),0);
  float r,yas,son,r2,y2,s2; vec4 d2; vec3 p=yer(aKonum,a,b,c,uAyT.x,uAyM[0].xyz,uAyF,uDisk.xyz,vDon,r,yas,son); vZ=vec4(a.w,b.w,c.x,c.y); vTur=aBilgi.z; vQ=aKonum; vE=aBilgi.xy;
  if(son>=.999||(c.x<1.5&&aBilgi.z>.5&&yas<=0.)||(c.x>.5&&uAyT.x<8.8)){ gl_Position=vec4(0,0,-2,1); return; }
  
#ifdef KUP
  p=uAyM[0].xyz+(p-uAyM[0].xyz)*mix(.80,1.,smoothstep(0.,1.2,yas)); // küp delikten bakar: Ay gözden göründüğü açıda kalsın
#endif
  vec3 P=uDelik.xyz+p*uDelik.w; vP=P; vIsi=vec3(yas,r,smoothstep(-2.3,-.1,yas));
#ifdef KUP
  gl_Position=uCizM*vec4(P,1.); vSimdi=vOnce=vec4(1);
#else
  vec3 pe=yer(aKonum,a,b,c,uAyT.y,uAyM[1].xyz,uAyFe,uDisk.xyz,d2,r2,y2,s2); gl_Position=ayUzak(uGI*vec4(P,1.),r); vSimdi=uGI0*vec4(P,1.); vOnce=uGIe*vec4(uDelikE.xyz+pe*uDelikE.w,1.);
#endif
}`;

export const AY_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayKod>
#include <ayYol>
in vec3 vQ; in vec3 vP; in vec2 vE; in vec4 vSimdi; in vec4 vOnce; flat in vec4 vDon; flat in vec4 vZ; flat in float vTur; in vec3 vIsi;
uniform samplerCube uAyRenk,uAyYuk; layout(location=0) out vec4 o0;
#ifndef KUP
layout(location=1) out vec2 o1;
#endif
// ince ayrıntı: haritanın çözemediği küçük kraterler
float ufak(vec3 p,float f){ vec3 q=p*f,g=floor(q-.5); float s=0.; for(int i=0;i<8;i++){ vec3 c=g+vec3(i&1,(i>>1)&1,i>>2),r=h33(c+3.7); if(r.x>.6) continue; float rr=mix(.12,.36,pow(r.y,2.5)),d=length(q-c-.27-.46*h33(c+9.1))/rr; if(d<2.) s+=rr*((d<1.?max(d*d-1.,-.7):0.)+.4*exp(-pow((d-1.)/.22,2.))); } return s/f; }
void main(){
  vec3 V=normalize(uKam.xyz-vP),L=uAyL.xyz,q=normalize(vQ); float yas=vIsi.x,r=vIsi.y,kat=vZ.z; vec3 kol,isi=vec3(0),N; vec3 dl=normalize(uDelik.xyz-vP);
  float yakin=smoothstep(7.,1.4,r), gurz=gur(q*38.+vZ.x*9.);
  if(vTur<.5&&kat<.5){ // bütün yüz
    vec4 c=texture(uAyRenk,q); vec3 no=normalize(q+ayAc(c.rgb)*1.25); float px=length(fwidth(q));
#ifndef KUP
    if(px<.0040){ float e=.0011,k=smoothstep(.0040,.0016,px)*.32,h0=ufak(q,520.)+(fbm(q*900.,2)-.5)*.0010; vec3 t,b; taban(q,t,b); float hx=ufak(q+t*e,520.)+(fbm((q+t*e)*900.,2)-.5)*.0010,hy=ufak(q+b*e,520.)+(fbm((q+b*e)*900.,2)-.5)*.0010; no=normalize(no-(t*(hx-h0)+b*(hy-h0))/e*k); }
#endif
    N=ayDon(vDon,uAyF*no); vec3 N0=ayDon(vDon,uAyF*q); float mu0=dot(N,L),mu=max(dot(N,V),.0),m0=dot(N0,L); float g=1.;
    if(m0<.42&&m0>-.12&&yas<=.6){ // terminatörde uzun gölge: yükseklik haritasında ışığa doğru yürü
      vec3 Lo=normalize(transpose(uAyF)*L),lt=Lo-q*dot(Lo,q); float ll=length(lt),eg=dot(Lo,q)/ll; lt/=ll; float h0=textureLod(uAyYuk,q,0.).r/16.*1.25,d=.0022;
      for(int i=0;i<11;i++){ float h=textureLod(uAyYuk,q+lt*d,float(i)*.28).r/16.*1.25; float is=h0+d*eg+d*d*.5; g=min(g,clamp((is-h)/(d*.030)+.55,0.,1.)); d*=1.52; } }
    float al=pow(c.a,1.55)*1.02; float f=mix(mu0,2.*mu0/(mu0+mu+.04),.62); kol=al*max(f,0.)*g*smoothstep(-.02,.05,m0+mu0*.25)*uAyL.w*vec3(1.,.968,.915);
    kol+=mix(al,.20,.62)*(vec3(.0165,.0205,.0290)*(.4+.6*dot(N,-uAyM[0].xyz/length(uAyM[0].xyz)))+vec3(1.,.52,.20)*.012*smoothstep(60.,18.,length(uAyM[0].xyz))*max(dot(N,dl),0.));
    // çatlaklar: levha kenarında, içi kızıl
    float pr=vIsi.z,zr=(gur(q*70.)-.5)*.34+(gur(q*190.)-.5)*.16,e1=vE.x*vE.y+zr*vE.y,g1=mix(.04,.30,pr*pr); float ck=smoothstep(1.-g1,1.-g1*.35,e1)*smoothstep(0.,.25,pr),ck2=smoothstep(.93,1.02,vE.x+zr*.5)*smoothstep(.55,1.,pr)*.55; ck=max(ck,ck2);
    float hale=smoothstep(.45,1.,e1)*pr*pr; kol*=1.-.80*smoothstep(0.,.5,ck); isi+=ayKor(ck*(.55+.75*pr)*(.55+.9*gur(q*23.+uAyT.x*.35)))*mix(1.,.25,smoothstep(.2,2.6,yas)); isi+=vec3(1.,.16,.03)*hale*.05*exp(-max(yas,0.)*.8);
  } else {
    vec3 fx=dFdx(vP),fy=dFdy(vP); N=normalize(cross(fx,fy)); if(dot(N,V)<0.) N=-N; float R1=length(vQ),n1=fbm(vQ*34.+vZ.x*7.,4),n2=gur(vQ*120.); N=normalize(N+(vec3(gur(vQ*60.),gur(vQ*60.+9.),gur(vQ*60.+21.))-.5)*.75);
    float al=mix(.16,.34,n1)*(.75+.5*n2); float mu0=max(dot(N,L),0.); kol=al*mu0*uAyL.w*vec3(1.,.95,.88)+al*(vec3(.004,.005,.008)+vec3(1.,.5,.2)*.04*max(dot(N,dl),0.));
    float so=exp(-max(yas,0.)*.62), dam=1.-smoothstep(.0,.075,abs(fbm(vQ*13.+vZ.x*1.5,5)-.5));
    if(kat<.5){ float de=smoothstep(1.,.90,R1); isi+=ayKor(de*(.15+1.0*n1)*so*1.05); }
    else if(kat<1.5){ float s2=.25+.75*exp(-max(yas,0.)*.30); isi+=ayKor((dam*(.62+.85*n2)+.34*n1+.42*smoothstep(.90,.66,R1))*s2); kol*=.45; }
    else { float h=fbm(vQ*11.+vec3(0.,uAyT.x*.22,0.),5); isi+=ayKor(.30+1.05*smoothstep(.34,.66,h)); kol*=.3; }
  }
  isi+=ayKor(yakin*(.25+.55*gurz)); o0=vec4(kol+isi,length(vP-uKam.xyz));
#ifndef KUP
  o1=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5;
#endif
}`;

parca('ayTozYol', /* glsl */`
vec3 tozYer(vec4 z,vec4 y,float t,vec3 M,vec3 A,out float r,out float s,out float t0){
  vec3 g=normalize(-M); float a=pow(z.x,.80); t0=8.7+8.0*a; float u=min(1.,pow(max(t0-${(AN.kop - 0.5).toFixed(1)},0.)/${AN.yay.toFixed(1)},1.2)*.95+.05); float c=mix(1.,cos(u*3.14159),pow(z.y,.75)),q=sqrt(max(0.,1.-c*c)); vec3 e,b; taban(g,e,b); float f=z.z*6.2831853; vec3 n=g*c+(e*cos(f)+b*sin(f))*q;
  float ic=1.-.35*smoothstep(12.5,17.,t0); vec3 p0=M+uAyT.z*ayBicim(n*ic,t0,g); float yy=t-t0; vec3 p=ayYol(p0,M,t0,t,vec3(z.w,y.x,y.y),A,r,s); float dl=max(yy,0.);
  p+=(sin(vec3(1.3,1.7,1.1)*(dl*(.6+y.z))+z.wzy*40.)*.5)*(.08+.040*r)*smoothstep(0.,1.2,dl); p+=n*(1.-exp(-dl*1.4))*1.6*y.w*smoothstep(4.,16.,r); return p; }
`);
// Kaya parçaları: aynı ırmakta, gerçek örgü (derinlik yazar, ışık alır)
export const KAYA_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayYol>
#include <ayTozYol>
layout(location=0) in vec3 aKonum; uniform vec4 uKaya; // ilk no, en küçük, en büyük, üs
out vec3 vP; out vec3 vQ; out vec4 vSimdi; out vec4 vOnce; flat out vec2 vZ; out float vR;
void main(){ uint h=kar(uint(gl_InstanceID)*7919u+uint(uKaya.x)); vec4 z=vec4(h,kar(h+1u),kar(h+2u),kar(h+3u))*2.3283064365387e-10,y=vec4(kar(h+4u),kar(h+5u),kar(h+6u),kar(h+7u))*2.3283064365387e-10;
  float r,s,t0,r2,s2,t2; vec3 p=tozYer(z,y,uAyT.x,uAyM[0].xyz,uDisk.xyz,r,s,t0); float yas=uAyT.x-t0; gl_Position=vec4(0,0,-2,1); vP=vQ=vec3(0); vZ=z.yw; vR=r; vSimdi=vOnce=vec4(1); if(yas<=0.||s>=1.) return;
  float b=mix(uKaya.y,uKaya.z,pow(y.y,uKaya.w))*mix(.22,1.,smoothstep(2.5,16.,r))*smoothstep(0.,.3,yas)*(1.-smoothstep(.5,1.,s))*ayGoz(p); vec3 q=aKonum*(.62+.75*gur(aKonum*1.25+z.xyz*37.)); q*=vec3(1.,.55+.5*z.y,.65+.4*z.z); vQ=q;
  vec3 ek=normalize(z.yzw-.5+.01); float a=yas*(1.+3.*y.x)*(y.z>.5?1.:-1.),dt=uAyT.x-uAyT.y; vec4 d=vec4(ek*sin(a*.5),cos(a*.5)); vec3 P=uDelik.xyz+(p+ayDon(d,q)*b)*uDelik.w; vP=P;
  vec3 pe=tozYer(z,y,uAyT.y,uAyM[1].xyz,uDisk.xyz,r2,s2,t2); a-=dt*(1.+3.*y.x)*(y.z>.5?1.:-1.); d=vec4(ek*sin(a*.5),cos(a*.5)); gl_Position=ayUzak(uGI*vec4(P,1.),r); vSimdi=uGI0*vec4(P,1.); vOnce=uGIe*vec4(uDelikE.xyz+(pe+ayDon(d,q)*b)*uDelikE.w,1.); }`;
export const KAYA_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayYol>
in vec3 vP; in vec3 vQ; in vec4 vSimdi; in vec4 vOnce; flat in vec2 vZ; in float vR; layout(location=0) out vec4 o0; layout(location=1) out vec2 o1;
void main(){ vec3 V=normalize(uKam.xyz-vP),N=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(N,V)<0.) N=-N; vec3 q=vQ*3.+vZ.x*40.; N=normalize(N+(vec3(gur(q),gur(q+9.),gur(q+21.))-.5)*.9); float n=fbm(q*2.,3),m0=max(dot(N,uAyL.xyz),0.);
  vec3 al=vec3(.44,.425,.40)*(.55+.8*n)*(.7+.6*vZ.y); vec3 c=al*m0*uAyL.w*vec3(1.,.965,.91)*1.15+al*(vec3(.010,.012,.017)+vec3(1.,.5,.2)*.05*max(dot(N,normalize(uDelik.xyz-vP)),0.)); c+=ayKoz(smoothstep(5.5,1.3,vR)*(.30+.60*n)); { float on=step(0.,dot(vP-uDelik.xyz,uKam.xyz-uDelik.xyz))*smoothstep(8.,4.,vR),ke=1.-max(dot(N,V),0.); c+=vec3(1.,.52,.20)*on*(ke*ke*1.5+.03); } o0=vec4(c,length(vP-uKam.xyz)); o1=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;

// Taş ve toz ırmağı: durumsuz parçacıklar. uYari: -1 deliğin arkasındakiler, +1 önündekiler (bükmeden sonra)
export const TOZ_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayYol>
uniform vec4 uToz; // toz payı, yarı, -, -
out vec2 vU; out vec4 vR; flat out vec2 vT; out float vUz; flat out vec4 vLb;
#include <ayTozYol>
void main(){
  uint h=kar(uint(gl_InstanceID)*7919u+17u); vec4 z=vec4(h,kar(h+1u),kar(h+2u),kar(h+3u))*2.3283064365387e-10,y=vec4(kar(h+4u),kar(h+5u),kar(h+6u),kar(h+7u))*2.3283064365387e-10; bool toz=fract(z.w*31.7+y.z)<uToz.x;
  vU=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; gl_Position=vec4(0,0,-2,1); vR=vec4(0); vT=vec2(0); vUz=0.; vLb=vec4(0); float r,s,t0; vec3 p=tozYer(z,y,uAyT.x,uAyM[0].xyz,uDisk.xyz,r,s,t0); float yas=uAyT.x-t0; if(yas<=0.||s>=1.) return;
  float R=uDelik.w; vec3 P=uDelik.xyz+p*R; bool on=dot(P-uDelik.xyz,uKam.xyz-uDelik.xyz)>0.&&r<9.; if(on!=(uToz.y>0.)) return; vec3 V=uKam.xyz-P; float uz=length(V); V/=uz; if(uz<2.*R) return; float gir=smoothstep(0.,.35,yas)*(1.-smoothstep(.6,1.,s));
  vec3 sg=normalize(cross(vec3(0,1,0),V)),us=cross(V,sg); vLb=vec4(dot(uAyL.xyz,sg),dot(uAyL.xyz,us),dot(uAyL.xyz,V),smoothstep(5.,1.2,r)); float fz=dot(V,-uAyL.xyz); vec3 gun=vec3(1.,.965,.91)*uAyL.w*(.55+.6*pow(max(0.,fz),4.)); float isi=smoothstep(5.2,1.2,r);
  if(toz){ float b=(.22+.75*y.y)*mix(.42,1.55,smoothstep(2.,17.,r))*(.55+.45*smoothstep(0.,1.5,yas)); P+=(sg*vU.x+us*vU.y)*b*R; vR=vec4(vec3(.60,.575,.54)*gun,0.058*gir*mix(1.35,1.,smoothstep(2.,9.,r))*smoothstep(4.,10.,uz/R)); vT=vec2(0.,z.y); }
  else { float r2,s2,t2,dt=max(1./90.,abs(uAyT.x-uAyT.y))*.6; vec3 pe=tozYer(z,y,uAyT.x-dt,uAyM[0].xyz,uDisk.xyz,r2,s2,t2); vec3 hz=(p-pe)*R,yy=hz-V*dot(hz,V); float hb=length(yy); vec3 yo=hb>1e-6?yy/hb:us,yn=normalize(cross(yo,V)); float en=(.005+.020*pow(y.y,4.))*R*mix(.45,1.,smoothstep(2.,14.,r)),e0=en; en=max(en,uz*uKamE.w*1.15*uEkran.w); float bo=en+min(hb*.5,en*4.);
    P+=yn*vU.x*en+yo*vU.y*bo; float pa=.45+.75*fract(y.y*91.); vR=vec4(vec3(.66,.63,.59)*gun*1.25*pa+ayKor(isi*.55),gir*min(1.,e0/en*1.5)*min(1.,en/(en+hb*.12)*1.3)*smoothstep(2.5,8.5,uz/R)); vT=vec2(1.,z.y); }
  vUz=uz; gl_Position=uGI0*vec4(P,1.);
}`;
export const TOZ_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vU; in vec4 vR; flat in vec2 vT; in float vUz; flat in vec4 vLb; out vec4 o; uniform sampler2D uDer; uniform vec4 uToz;
float ayKaranlik(vec2 uv){vec3 K=uDelik.xyz-uKam.xyz;float b=length(cross(pikselYon(uv),K))/uDelik.w;return smoothstep(.98,1.30,b);}
void main(){ float r=dot(vU,vU); if(r>1.) discard; vec2 uv=gl_FragCoord.xy*uEkran.zw; float yum=1.; float d=textureLod(uDer,uv,0.).r; 
#ifdef TERS_Z
  if(d<1e-4)d*=500.;
#endif
  if(d>0.){ float z=dogrusal(d)/max(.2,dot(pikselYon(uv),-vec3(uG[0][2],uG[1][2],uG[2][2]))); yum=clamp((z-vUz)/(.6*uDelik.w)+.5,0.,1.); if(yum<=0.) discard; }
  if(uToz.y>0.) yum*=ayKaranlik(uv); // önden geçen toz gölgeyi örtmez
  if(vT.x<.5){ float n=gur(vU*2.1+vT.y*50.)*.6+gur(vU*5.3+vT.y*90.)*.4; float a=vR.a*(1.-r)*(1.-r)*smoothstep(.18,.75,n)*2.3*yum; vec3 nn=vec3(vU,sqrt(max(0.,1.-r)))+vec3(n-.5,.5-n,0.)*.9; float wl=clamp(dot(nn,vLb.xyz)*.62+.42,.10,1.2); vec3 c=vR.rgb*wl+vec3(1.,.42,.10)*vLb.w*(.05+.20*n); o=vec4(c*a,a); }
  else { float a=vR.a*smoothstep(1.,.25,r)*yum; o=vec4(vR.rgb*a,a*.85); } }`;

// Gri-beyaz halka: disk düzleminde ince toz örtüsü, iki fazlı akış (sarım birikmez)
export const HALKA_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <ayYol>
out vec2 vH; out vec3 vP; void main(){ int i=gl_VertexID/2,j=gl_VertexID&1; float a=float(i)/160.*6.2831853,r=j==0?2.35:9.5; vec3 A=uDisk.xyz,x,y; taban(A,x,y); vec3 p=(x*cos(a)+y*sin(a))*r; vP=uDelik.xyz+p*uDelik.w; vH=p.xz; gl_Position=uGI0*vec4(vP,1.); }`;
export const HALKA_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <ayYol>
in vec2 vH; in vec3 vP; out vec4 o; uniform vec4 uToz; uniform sampler2D uDer; // z: halka miktarı
void main(){ vec3 A=uDisk.xyz,x,y; taban(A,x,y); vec3 p=(vP-uDelik.xyz)/uDelik.w; float r=length(p),a=atan(dot(p,y),dot(p,x)); bool on=dot(p,uKam.xyz-uDelik.xyz)>0.; if(on!=(uToz.y>0.)) discard;
  float d=textureLod(uDer,gl_FragCoord.xy*uEkran.zw,0.).r; if(d>0.&&dogrusal(d)<1./gl_FragCoord.w) discard;
  float om=1.9*pow(3./max(r,2.),1.5),n=0.,tw=0.; for(int k=0;k<2;k++){ float f=uAyT.x/5.+.5*float(k),c=floor(f),q=f-c,w=1.-abs(2.*q-1.); w*=w; float b=a-om*5.*(q-.5); vec3 s=vec3(cos(b)*1.7,sin(b)*1.7,r*2.3)+c*3.7+float(k)*9.; n+=w*(fbm(s,3)*.55+gur(vec3(cos(b)*4.,sin(b)*4.,r*8.)+c)*.45); tw+=w; } n/=tw;
  float bes=uToz.w,ic=smoothstep(2.4,3.0,r)*(1.-smoothstep(2.9+1.2*bes,4.8+3.6*bes,r+(n-.5)*(2.5+3.*bes))); float ln=fbm(vec3(cos(a)*2.,sin(a)*2.,r*13.)+7.,3); float al=ic*smoothstep(.37,.70,n*.70+ln*.30)*uToz.z; float isi=smoothstep(3.6+4.2*bes,2.3,r);
  vec3 c=vec3(.64,.51,.38)*uAyL.w*(.18+.46*n*ln*2.)*(1.-.80*isi)+ayKoz(isi*(.26+1.10*n)*(.76+.32*bes))*(.66+.40*bes); al*=(on?.50+.18*bes:.75)*(.55+.9*gur(vec3(cos(a)*r*5.,sin(a)*r*5.,uAyT.x*.4))); if(on){vec3 K=uDelik.xyz-uKam.xyz;al*=smoothstep(.98,1.30,length(cross(pikselYon(gl_FragCoord.xy*uEkran.zw),K))/uDelik.w);} o=vec4(c*al,al); }`;

// Son: yıldızlar sarmal çizerek söner, geriye yalnız ince foton halkası kalır (delik geçişinden sonra)
export const SON_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne; uniform vec4 uSon; // son 0..1, halka gücü, t, -
void main(){ vec4 ham=textureLod(uSahne,vUv,0.); vec4 h=uGI0*vec4(uDelik.xyz,1.); vec2 mk=h.xy/h.w*.5+.5,or=vec2(uEkran.x*uEkran.w,1.); vec3 V=pikselYon(vUv),K=uDelik.xyz-uKam.xyz; float D=length(K),c=dot(V,K/D),b=c>0.?D*sqrt(max(0.,1.-c*c))/sqrt(1.-pow(uDelik.w/D,2.)*.0)/uDelik.w:1e3;
  float k=uSon.x; vec2 p=(vUv-mk)*or; float ro=length(p),Rp=ro/max(b,1e-3); vec3 s=vec3(0); float w=0.;
  float zr=ign(gl_FragCoord.xy,uZaman.w); for(int i=0;i<10;i++){ float t=(float(i)+zr)/10.,kk=k*(.62+.38*t); float bi=smoothstep(1.,1.5,b); float g=1.+bi*(2.4*kk*kk*kk+.10*kk),ac=bi*kk*kk*(2.6/(.35+.22*b)); vec2 q=don(ac)*p*g; vec2 uv=mk+q/or; vec2 kn=smoothstep(vec2(-.02),vec2(.22),min(uv,1.-uv)); float ice=mix(1.,kn.x*kn.y,smoothstep(0.,.25,k)); s+=textureLod(uSahne,clamp(uv,0.,1.),0.).rgb*ice; w+=1.; } s/=w; s=mix(ham.rgb,s,smoothstep(0.,.06,k));
  float son=1.-smoothstep(.45,.98,k+.18*smoothstep(3.,14.,b)*k); s*=son*son; if(b<1.) s*=1.-k;
  // foton halkası: bir pikselden biraz kalın, dönen yanı parlak
  float px=1./max(Rp*uEkran.y,1e-4),hw=max(.0048,px*.70),x=(b-1.012)/hw,hl=exp(-x*x)+.16*exp(-pow((b-1.036)/(hw*2.2),2.))+.014*exp(-max(b-1.,0.)*9.)*step(1.,b); float ta=dot(normalize(p+1e-5),don(.30*max(uSon.z-20.2,0.))*vec2(-.987,.158)); vec3 rk=mix(vec3(1.,.72,.46),vec3(1.,.93,.84),.5+.5*ta);
  s+=rk*hl*uSon.y*(.55+.60*smoothstep(-1.,1.,ta))*(1.+.05*sin(uSon.z*2.1)); o=vec4(s,ham.a); }`;
