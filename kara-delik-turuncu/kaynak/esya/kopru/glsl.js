// Köprü gölgelendiricileri. Kopma dalgası, şerit akışı, askıların kopması: hepsi T'nin ve tek olay kaydının kapalı işlevi.
import { parca } from '../../cekirdek/gl.js'; import '../../sehir/dalgaIsik.js';

// İşlemci ile ortak zamanlama (saniye, olay başından). x = kopma yerinden uzaklık / en uzak uç
export const DALGA = { bas: .34, en: .26, us: .8, kablo: .065, kule: .64, kuleX: .03, kuleBoy: .07, ayak: .025, ayakBoy: .03, yol: .32, kabloYol: .29, kuleYol: .25 };
const f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; }, Z = DALGA;
export const tabliyeAni = (S, x) => S * (Z.bas + Z.en * Math.pow(Math.max(0, x), Z.us));

parca('kopru', /* glsl */`
#include <yutma>
uniform vec4 uYer;  // köprü ortası x,z ve yönü
uniform vec4 uOl;   // yakalanma anı, toplam süre, kopma yeri u0, en uzak uç
uniform vec4 uOkA;  // yakalanma anında delik merkezi ve R
uniform vec4 uPay;  // iki delik köprüyü çekişirken: kopma yeri (u), ötekinin yönü (+1/-1), etkin 0/1, kopma anı (süreye oran). z=0: köprünün tamamı bizim
uniform vec4 uPay2; // kopma yerinden: ötekinin ucuna, bizim deliğe, ötekinin kulesine uzaklık (m); w: göz köprünün hangi yanında (+1/-1)
uniform vec4 uGoz;  // açıklık gerilirken yaylandığı yön (göze doğru, yatay), w: yay payı
uniform vec4 uKb;   // tür (0 asma 1 alçak), yarı boy, kule tepesi y, en
vec4 uOk,kA,kB; bool kO=false; float gG=0.,gH=0.; /* bu parçanın deliği; iki deliğin yeri; öteki deliğe mi gidiyor; gerilme ve kızarma 0..1 */
void kSec(float u,bool once){ bool z=uPay.z>.5; kA=once?uDelikE:uDelik; kB=once?uDelik2E:uDelik2; kO=z&&(u-uPay.x)*uPay.y>0.; uOk=z?(kO?kB:kA):uOkA; }
vec4 kDe(){return kO?kB:kA;}
vec3 kEk(){return kO?uDisk2.xyz:uDisk.xyz;}
vec3 kDun(vec3 l){return vec3(uYer.x+uYer.z*l.x-uYer.w*l.z,l.y,uYer.y+uYer.w*l.x+uYer.z*l.z);}
vec3 kYon(vec3 l){return vec3(uYer.z*l.x-uYer.w*l.z,l.y,uYer.w*l.x+uYer.z*l.z);}
float tabY(float u){float a=abs(u); if(uKb.x>.5) return .2+8.2*(1.-pow(min(1.,a/uKb.y),2.6)); if(a<537.) return 62.4+3.*(1.-a*a/288369.); float d=a-537.; return 62.4-.011*d-4.95e-5*d*d;}
float kabY(float u){float a=abs(u); if(a<=537.) return 71.9+92.9*a*a/288369.; float t=(a-537.)/231.; return 164.8+(tabY(768.)-3.-164.8)*t-5.*t*(1.-t);}
// Sınıf: 0 tabliye 1 ana kablo 2 kule 3 ayak. Kopma dalgası u0'dan iki yana yürür
float kGec(int c,vec3 q){ float S=uOl.y; if(uPay.z>.5){ float u=(q.x-uPay.x)*uPay.y; bool ot=u>0.; if(ot||(q.x-uOl.z)*uPay.y>0.){ /* iki uçtan sökülür, ortadaki açıklık en son */ float x=clamp(ot?1.-u/uPay2.x:1.+u/uPay2.y,0.,1.),b=ot?.13+.58*x:.34+.37*x; if(c==1) b+=.05*(1.-smoothstep(.5,1.,x)); if(c==2) b=.42+.07*(1.-clamp((q.y+8.)/(uKb.z+8.),0.,1.)); if(c==3) b+=.025+.04*h11(floor(q.x*.1)+3.)+.03*(1.-clamp((q.y+12.)/70.,0.,1.)); return S*b; } }
  float x=abs(q.x-uOl.z)/uOl.w; x=min(x,1.)+max(x-1.,0.)*.35; float b=${f(Z.bas)}+${f(Z.en)}*pow(x+1e-5,${f(Z.us)}); if(c==1) b+=${f(Z.kablo)}; if(c==2) b=${f(Z.kule)}+${f(Z.kuleX)}*x+${f(Z.kuleBoy)}*(1.-clamp((q.y+8.)/(uKb.z+8.),0.,1.)); if(c==3) b+=${f(Z.ayak)}+.04*h11(floor(q.x*.1)+3.)+${f(Z.ayakBoy)}*(1.-clamp((q.y+12.)/70.,0.,1.)); return S*b; }
YutN kKur(vec4 delik,vec3 D){ Nesne o; o.konum=uOk.xyz+kYon(vec3(1,0,0))*100.; o.delikK=uOk.xyz; o.delikR=uOk.w; o.tohum=.37; o.olcek=1.; o.donme=vec4(0,0,0,1); o.tYut=uOl.x; o.sure=uOl.y; o.hasar=0.; o.hiz=vec3(0); o.bayrak=0.; o.renk=vec4(1); return yutKur(o,delik,normalize(D+(kO?.10:.55)*normalize(uKam.xyz-delik.xyz))); }
// Kopmadan önce: delik yaklaşınca çelik ona doğru esner ve titrer
vec3 kEsne(vec3 l,vec3 q,int c,float T,vec4 delik){ vec3 k=delik.xyz-q; float L=length(k),R=delik.w,g=exp(-L*L/(R*R*6.5))*smoothstep(4.,45.,R); if(g<.002) return vec3(0);
  float h=c==2?clamp((l.y+2.)/uKb.z,0.,1.):c==3?.15:1.; h*=h; float tit=sin(T*11.+l.x*.05)*.6+sin(T*17.3-l.x*.083)*.4; return k/(L+.4*R)*min(R*.09,7.)*g*h*(c==1?1.4:1.)+vec3(0,tit*g*h*min(.35,R*.006),0); }
float gS=0.; // tabliyenin yol payı (kopuk aralıkları için)
/* İki delik arasında gerilen açıklık: dinlenme yerinden iki ağız arasındaki doğruya kalkar, ortası uzadıkça kızarır, kopunca iki yana kamçılanır */
vec3 kGer(vec3 l,vec3 q,int c,float t){ gG=gH=0.; float S=uOl.y,z=t/S,u=(l.x-uPay.x)*uPay.y,x=u>0.?u/uPay2.z:u/uPay2.y,ax=abs(x); float ag=1.-smoothstep(1.,u>0.?1.6:1.25,ax); gG=smoothstep(.30,.54,z)*ag; if(gG<=0.) return q;
  ax=min(ax,1.); float k=2.4*smoothstep(.42,uPay.w,z),f=ax*(1.+k)/(1.+k*ax),sn=t-uPay.w*S,uc=1.-ax; vec3 e=kB.xyz-kA.xyz; float L=length(e); e/=L; vec3 a=kA.xyz+e*min(kA.w*1.35,L*.3),b=kB.xyz-e*min(kB.w*1.35,L*.3),m=mix(a,b,.5),C=mix(m,x>0.?b:a,f);
  C.y+=(l.y-tabY(l.x))*mix(.85,.36,smoothstep(.36,uPay.w,z))-(1.-f*f)*L*(.012+.05*(1.-smoothstep(.36,.56,z))); C+=uGoz.xyz*(min(L*uGoz.w,430.)*(1.-f*f)); /* göze doğru yaylanır: önde kalır, mercekte ezilmez; ekranda yine dümdüz görünür */ vec3 yn=normalize(cross(e,vec3(0,1,0))); C+=(yn*.4+vec3(0,1,0))*sin(1.5708*(1.+f*sign(x))*3.)*sin(t*43.)*L*.0028*smoothstep(.46,uPay.w,z)*step(sn,0.);
  if(sn>0.){ /* kopan uç: önce geri fırlar, sonra kırbaç gibi savrulur */ float gr=1.-exp(-sn*3.4); C=mix(C,x>0.?b:a,gr*.80); C+=(vec3(0,1,0)*cos(sn*7.-f*3.)+yn*sin(sn*6.-f*4.)*.8)*uc*uc*L*.16*gr*exp(-sn*1.1); }
  gH=gG*(sn<0.?smoothstep(.40,uPay.w-.01,z)*exp(-ax*ax*3.):exp(-ax*ax*(3.+20.*sn))*exp(-sn*1.5)+2.2*exp(-ax*ax*90.)*exp(-sn*8.)); return mix(q,C,gG); }
vec3 kSac(float z,float u,float t){ float on=t-kGec(0,vec3(u,0.,0.))+uOl.y*.05*fract(z*17.3); if(on<=0.||uKb.x>.5) return vec3(0); float k=on/(uOl.y*.36),b=smoothstep(0.,.4,k)*(1.-smoothstep(.6,1.,k)); return (vec3(h11(z*91.7+1.),h11(z*37.3+2.),h11(z*53.1+3.))-vec3(.5,.42,.5))*uOk.w*.7*b-vec3(0,min(4.9*on*on,26.)*b,0); } // araçlar yoldan dökülür
vec3 kNokta(vec3 l,int c,float T,vec4 delik,YutN N,out YutY y,out float s){
  vec3 q=kDun(l); s=0.; y.r=length(q-delik.xyz); y.fi=0.; y.wt=0.; y.t=vec3(0,1,0); q+=kEsne(l,q,c,T,kA); float t=T-uOl.x; if(t<=0.) return q; gG=gH=0.;
  float S=uOl.y,d=kGec(c,l),oa=-.07*S; if(uPay.z>.5){ q+=kEsne(l,q,c,T,kB); if(c<2) q=kGer(l,q,c,t); oa=-S*min(.07,.025+.2*abs(.71-d/S)); } vec3 k=uOk.xyz-q; float L=length(k); vec3 g=k/L; float on=t-d; // önce kalkar, sonra akar
  if(c==0){ float b=smoothstep(oa,.05*S,on); q+=g*min(uOk.w*.32,L*.25)*b*b+vec3(0,uOk.w*.10*b,0); if(uKb.x<.5){ float a=smoothstep(-.26*S,-.01*S,on)*(1.-smoothstep(.0,.16*S,on)); q.y+=a*(1.-gG)*min(uOk.w,140.)*.06*sin(l.x*.034+(l.x>uOl.z?-1.:1.)*t*8.5); } }
  else if(c==1){ float b=smoothstep(uPay.z>.5?oa:-.09*S,.02*S,on); float sal=b*(1.-.5*b); q.y+=-uOk.w*.10*sal+sin(t*5.5-l.x*.021)*uOk.w*.045*sal; q+=g*min(uOk.w*.2,L*.2)*b*b; } // yükü boşalan kablo gevşer, dalgalanır
  else if(c==2){ float h=max(l.y+2.,0.),b=smoothstep(-.24*S,.13*S,t-kGec(2,vec3(l.x,uKb.z,0.))),a=b*b*(.85+.25*h/uKb.z),tit=smoothstep(-.30*S,-.16*S,t-kGec(2,vec3(l.x,uKb.z,0.)))*(1.-b); vec2 yz=normalize(g.xz+1e-4); q.y+=h*(cos(a)-1.); q.xz+=yz*(h*sin(a)+h*.006*tit*sin(t*31.)); } // kule eğilir
  s=clamp(on/(S*(c>=2?${f(Z.kuleYol)}:c==1?${f(Z.kabloYol)}:${f(Z.yol)})),0.,1.); y=yutYol(N,q-N.ck,s,1.75,kO?.72:1.22); return y.m; }
// Kesitli cisim: omurga akar, kesit omurganın teğetine döner, çekilen şerit incelir ve burulur
void kAkis(inout vec3 p,inout vec3 n,vec3 ql,vec3 el,int c,float T,vec4 delik,vec3 D,out float isi,out float yok){
  isi=0.; yok=0.; float t=T-uOl.x; YutN N; YutY y,y2; float s,s2; vec3 lp=kYon(p-ql),e=kYon(el); n=kYon(n); if(t>0.) N=kKur(delik,D);
  float yak=length(kDun(ql)-delik.xyz)/delik.w; if(t<=0.&&(yak>7.||delik.w<4.)){ p=kDun(p); return; }
  if(t>=uOl.y){ yok=1.; p=delik.xyz; return; }
  vec3 m=kNokta(ql,c,T,delik,N,y,s); if(s>=1.){ yok=1.; p=m; return; } float h=1.5; vec3 tg=(kNokta(ql+el*h,c,T,delik,N,y2,s2)-m)/h; float lam=length(tg); tg/=max(lam,1e-5); float gr=gG*(1.-s),ih=gH;
  vec3 e1=e; if(t>0.){ lp=yutDon(N,y,lp); n=yutDon(N,y,n); e1=yutDon(N,y,e); } lp=yArk(lp,e1,tg,1.); n=yArk(n,e1,tg,1.);
  float bur=(c==0?1.5*s+4.2*s*s:2.2*s*s)*(ql.x>uOl.z?1.:-1.); gS=c==0?s:c==2?-s:0.; if(c==0&&uKb.x<.5&&t>0.){ float on=t-kGec(0,ql); bur+=gr*uPay2.w*1.15+smoothstep(-.28*uOl.y,-.02*uOl.y,on)*(1.-s)*(1.-gG)*.30*sin(ql.x*.0195+(ql.x>uOl.z?-1.:1.)*t*6.5); } lp=yDon(lp,tg,bur); n=yDon(n,tg,bur);
  float mu=clamp(pow(max(lam,.3),-.34),.46,1.1),bog=smoothstep(3.2,8.,lam)*.6; mu*=1.-bog*(.5+.5*cos(dot(ql,vec3(.35,.31,0.))))*smoothstep(.1,.4,s); mu*=yAz(.84,1.,s)*mix(1.,min(1.,.42*uOk.w/uKb.w),smoothstep(0.,.45,s)); // enli tabliye küçük deliğe sığsın diye daralır
  p=m+lp*mu; float R=mix(uOk.w,delik.w,s); isi=.72*yAz(1.,1.95,y.r/R)*smoothstep(.3,.85,s); isi=max(max(isi,.24*smoothstep(3.,8.,lam)*smoothstep(.2,.7,s)),ih); }
vec3 kGece(float u,float T){ float b=smoothstep(.62,1.,.5+.5*sin(T*.55+u*.0062)); return mix(vec3(1.,.70,.40),vec3(.20,.60,1.),b*.72); } // kablo ışığının rengi
`);

export const GOVDE_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <kopru>
layout(location=0) in vec3 aK; layout(location=1) in vec3 aQ; layout(location=2) in vec4 aN; layout(location=3) in vec4 aE; layout(location=4) in vec2 aUv; layout(location=5) in vec4 aRenk;
#ifdef ARAC
layout(location=6) in vec4 aO; // şerit v, başlangıç, hız (işaretli), tohum
uniform vec4 uTr; // yol yarı boyu, _, frenlenmiş saat şimdi / önce
#endif
#ifdef CIZM
uniform mat4 uCizM;
#endif
#ifndef GOLGE
out vec3 vP; out vec3 vN; out vec3 vYer; out vec2 vUv; out vec4 vRenk; flat out int vMal; out float vIsi; out vec4 vSimdi; out vec4 vOnce; flat out float vToh; out float vKs;
#endif
void main(){ vec3 p=aK,n=aN.xyz/127.,q=aQ,e=aE.xyz/127.; int c=int(aE.w+.5),mal=int(aN.w+.5); vec3 renk=aRenk.rgb*aRenk.rgb; float toh=0.; vec3 pE=p,qE=q;
#ifdef ARAC
  float L=uTr.x*2.,uu=mod(aO.y+aO.z*uTr.z,L)-uTr.x,uE=mod(aO.y+aO.z*uTr.w,L)-uTr.x; if(abs(uu-uE)>40.) uE=uu; float yn=sign(aO.z),bo=smoothstep(uTr.x,uTr.x-25.,abs(uu)); vec3 k=aK*bo*vec3(1.,mix(.94,1.08,aO.w),1.); float eg=(tabY(uu+1.)-tabY(uu-1.))*.5;
  p=vec3(uu+k.x*yn,tabY(uu)+k.y+k.x*yn*eg,aO.x+k.z*yn); q=vec3(p.x,tabY(uu)+k.x*yn*eg,0.); pE=vec3(uE+k.x*yn,tabY(uE)+k.y+k.x*yn*eg,aO.x+k.z*yn); qE=vec3(pE.x,tabY(uE)+k.x*yn*eg,0.); n.xz*=yn; toh=aO.w;
  if(mal==5){ float r=fract(aO.w*7.31); renk=r<.34?vec3(.62,.63,.63):r<.52?vec3(.028,.03,.033):r<.68?vec3(.24,.25,.26):r<.78?vec3(.36,.03,.025):r<.88?vec3(.03,.07,.2):vec3(.75,.47,.03); }
#endif
  vec3 yer=p; float isi=0.,yok=0.; kSec(q.x,false); kAkis(p,n,q,e,c,uZaman.x,kDe(),kEk(),isi,yok); if(yok>.5){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef ARAC
  p+=kSac(toh,q.x,uZaman.x-uOl.x);
#endif
#ifdef GOLGE
  gl_Position=uCizM*vec4(p,1.);
#else
  vP=p; vN=n; vYer=yer; vUv=aUv; vRenk=vec4(renk,aRenk.a); vMal=mal; vIsi=isi; vToh=toh; vKs=gS;
#ifdef CIZM
  gl_Position=uCizM*vec4(p,1.); vSimdi=vOnce=vec4(1);
#else
  vec3 n2=vec3(0,1,0); float i2,y2; kSec(qE.x,true); kAkis(pE,n2,qE,e,c,uZaman.y,kDe(),kEk(),i2,y2);
#ifdef ARAC
  pE+=kSac(toh,qE.x,uZaman.y-uOl.x);
#endif
  p=yerEgri(p); vP=p; gl_Position=uGI*vec4(p,1.); vSimdi=uGI0*vec4(p,1.); vOnce=uGIe*vec4(yerEgri(pE),1.);
#endif
#endif
}`;

const YUZEY = /* glsl */`
#include <Kare>
#include <ortak>
#include <dalgaIsik>
uniform vec4 uKb,uOl,uPay; uniform float uIsik; // uIsik: gece ışıkları 0..1
in vec3 vP; in vec3 vN; in vec3 vYer; in vec2 vUv; in vec4 vRenk; flat in int vMal; in float vIsi; in vec4 vSimdi; in vec4 vOnce; flat in float vToh; in float vKs;
vec3 kGeceR(float u,float T){ float b=smoothstep(.62,1.,.5+.5*sin(T*.55+u*.0062)); return mix(vec3(1.,.70,.40),vec3(.20,.60,1.),b*.72); }
float tabYc(float u){ float a=abs(u); if(uKb.x>.5) return .2+8.2*(1.-pow(min(1.,a/uKb.y),2.6)); return a<537.?62.4:62.4-.011*(a-537.)-4.95e-5*(a-537.)*(a-537.); }
float cz(float x,float per,float en,float fw){ float a=abs(fract(x/per+.5)-.5)*per,w=max(fw,1e-4); return clamp((en*.5+w*.5-a)/w,0.,1.)*min(1.,en/w+step(w,en)); } // süzülmüş tekrar çizgisi
float bz(float x,float m,float en,float fw){ float w=max(fw,1e-4); return clamp((en*.5+w*.5-abs(x-m))/w,0.,1.)*min(1.,en/w+step(w,en)); }
void kYuzey(out vec3 N,out vec3 alb,out float pu,out float me,out vec3 isik,out float ao){
  N=normalize(vN); alb=vRenk.rgb; pu=.5; me=0.; isik=vec3(0); ao=vRenk.a; vec2 u=vUv,fw=fwidth(vUv); float uz=length(vP-uKam.xyz),gece=uIsik; if(uDalga.z>=0.){ gece*=dalgaGuc(vP.xz,.4).x; vec2 de=dalgaEgim(vP.xz); N=normalize(vec3(N.x-de.x*N.y,N.y,N.z-de.y*N.y)); }
  if(vMal==0){ // boyalı çelik: levha derzleri, akıntı izleri
    float d=max(cz(u.y,uKb.x>.5?4.:7.5,.05,fw.y),cz(u.x,abs(N.y)<.4?3.1:17.9,.05,fw.x)); float ak=gur(vec2(u.x*1.7,u.y*.055))*.6+gur(vec2(u.x*5.,u.y*.16))*.4; alb*=mix(.74,1.10,ak); alb=mix(alb,vec3(.20,.10,.05),smoothstep(.73,.92,ak)*.35*(1.-smoothstep(200.,900.,uz))); alb*=1.-.42*d; pu=.42+.2*ak; N=normalize(N+.03*(vec3(gur(vYer*.31),gur(vYer*.29+7.),gur(vYer*.33+3.))-.5));
    if(uKb.x<.5){ float ku=smoothstep(12.,4.,abs(abs(vYer.x)-537.)),y=vYer.y,ts=uZaman.x-uOl.x; vec3 r=kGeceR(vYer.x,uZaman.x); if(ts>0.&&ku>0.) gece*=mix(1.,.45+.75*step(.42,h11(floor(uZaman.x*14.)+(vYer.x>0.?7.:0.))),smoothstep(.36,.5,ts/uOl.y))*(1.-.9*smoothstep(.3,.7,-vKs)); // kule alttan ve tabliyeden yıkanır
      isik+=.74*gece*ku*r*(.62*exp(-max(0.,y-62.)/26.)*step(60.,y)+.42*exp(-abs(y-112.)/9.)*step(y,113.)+.42*exp(-abs(y-166.)/13.)+.30*exp(-max(0.,y)/20.)*step(y,62.)+.15)*(.35+.65*abs(N.z))*(.7+.5*ak); if(abs(N.z)>.8&&ku<.01) isik+=gece*r*.42; if(N.y<-.8&&ku<.01) isik+=gece*r*.07; } }
  else if(vMal==1){ // asfalt: şerit çizgileri, tekerlek izi, yama
    float v=u.y,a=abs(v),l=0.; bool al=uKb.x>.5; float ba=al?3.75:.85,so=al?13.25:13.8; l=max(bz(a,ba,.16,fw.y),bz(a,so,.16,fw.y)); float ke=step(fract(u.x/9.),.45); ke=mix(ke,.45,smoothstep(1.,5.,fw.x)); l=max(l,(al?max(bz(a,7.15,.14,fw.y),bz(a,10.5,.14,fw.y)):max(max(bz(a,4.2,.14,fw.y),bz(a,7.8,.14,fw.y)),bz(a,11.1,.14,fw.y)))*ke);
    float iz=.5+.5*cos((a-(al?5.4:2.4))*6.2832/1.75),no=gur(vec2(u.x*.09,v*.5))*.6+gur(vec2(u.x*.8,v*3.))*.25+gur(u*9.)*.15*(1.-smoothstep(.05,.3,fw.x)); alb*=mix(.72,1.3,no)*(1.-.16*iz); alb=mix(alb,vec3(.03),cz(u.x,al?22.6:35.8,.4,fw.x)*.8); alb=mix(alb,vec3(.62,.61,.57)*(.6+.5*no),l*.86); pu=mix(.86,.62,l)-.12*iz;
    float la=al?24.:35.8,x=(fract(vYer.x/la+(al?.25:.0774))-.5)*la; vec2 q=vec2(x,a-(al?11.:11.6)); isik+=alb*vec3(1.,.72,.40)*gece*2.1*mix(1./(1.+dot(q,q)*.03),.36,smoothstep(350.,1100.,uz)); } // lamba havuzları (uzaktan kesiksiz bir ışık şeridi)
  else if(vMal==2){ float no=fbm(vYer*vec3(.4,.13,.4),3); alb*=mix(.62,1.22,no); alb*=1.-.25*cz(u.y,2.4,.04,fw.y); alb*=mix(.45,1.,smoothstep(-1.4,1.6,vYer.y)); pu=.85; if(vYer.y>tabYc(vYer.x)-.5) isik+=alb*vec3(1.,.72,.40)*gece*.35; else isik+=alb*vec3(1.,.7,.42)*gece*.03; }
  else if(vMal==3){ // camekân: doğramalar, içerinin ışığı
    float d=max(cz(u.x,2.1,.09,fw.x),max(bz(u.y,2.25,.09,fw.y),bz(u.y,.35,.7,fw.y))); float oda=h11(floor(u.x/8.4)+floor(vYer.z)*3.); alb=mix(vec3(.02,.024,.027),vec3(.12,.085,.055),d); pu=mix(.27,.5,d); ao*=mix(.55,1.,d); vec3 ic=mix(vec3(1.,.56,.22),vec3(1.,.78,.5),oda)*(.35+.65*gur(vec2(u.x*1.3,u.y*2.)+oda*40.))*mix(1.25,.35,smoothstep(0.,3.,abs(u.y-2.5)*.5)); isik+=ic*(1.-d)*(gece*step(.12,oda)*.62+.012); if(vToh>0.){ isik=vec3(0); pu=.06; } }
  else if(vMal==4){ alb*=(.8+.35*gur(u*2.3))*(1.-.3*max(cz(u.x,.6,.02,fw.x),cz(u.y,.6,.02,fw.y))); pu=.82; isik+=alb*vec3(1.,.72,.40)*gece*.42; }
  else if(vMal==5){ pu=.22; me=.15; isik+=alb*vec3(1.,.72,.4)*gece*.28*max(0.,N.y); }
  else { alb*=(.75+.5*gur(u*vec2(3.,.6))); pu=.7; isik+=alb*vec3(1.,.72,.40)*gece*.5; }
  if(uKb.x>.5) isik*=.6; else isik*=1.-.82*smoothstep(0.,.2,max(vKs,0.));
  { vec3 kz=uPay.z>.5?mix(vec3(1.,.17,.02),vec3(1.,.64,.29),smoothstep(.30,1.02,vIsi)):mix(vec3(1.,.30,.045),vec3(1.,.70,.36),smoothstep(.35,1.,vIsi)); if(uPay.z>.5) alb*=1.-.88*smoothstep(.04,.34,vIsi); if(uPay.z>.5&&(vYer.x-uPay.x)*uPay.y>0.) kz=mix(kz,vec3(.24,.33,.44),smoothstep(.12,.55,abs(vKs))); /* öteki deliğe yaklaşan parça mavi parlar */ vec3 ky=kz*smoothstep(0.,.25,vIsi)*vIsi*vIsi*14.; if(uPay.z>.5&&vIsi>.01){ float ca=abs(gur(vec2(u.x*.13+3.,u.y*.20))-.5),cb=abs(gur(vec2(u.x*.33,u.y*.09+9.))-.5),ce=max(smoothstep(.11,.0,ca),smoothstep(.08,.0,cb)),h2=vIsi*vIsi; /* gerilen açıklık: koyu kor, akkor çatlaklar, koparken ak uç */ ky=mix(vec3(1.,.075,.006)*1.05*smoothstep(0.,.75,vIsi)+mix(vec3(1.,.24,.03),vec3(1.,.50,.14),smoothstep(.5,1.,vIsi))*h2*(ce*4.2+.9*smoothstep(.80,1.,vIsi)+2.4*smoothstep(1.02,1.5,vIsi)),ky,smoothstep(.15,.5,abs(vKs))); } isik+=ky; } vec3 dx=dFdx(N),dy=dFdy(N); pu=sqrt(clamp(pu*pu+min(dot(dx,dx)+dot(dy,dy),.5)*.35,0.,1.)); }
`;
export const GOVDE_G = `${YUZEY}
#include <gpaket>
#include <onuAc>
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
void main(){ if(onuAc(vP)) discard; if(uPay.z>.5){ float ts=uZaman.x-uOl.x; if(ts>uPay.w*uOl.y&&abs(vYer.x-uPay.x)<3.9||ts>.34*uOl.y&&abs(vYer.x-uOl.z)<3.9) discard; } float kor=0.; if(vKs>.01&&uKb.x<.5&&vMal<5&&vMal!=3){ float n=floor(vYer.x/17.9),e=abs(fract(vYer.x/17.9)-.5)*17.9+(gur(vec2(vYer.z*.55,n*3.7))-.5)*2.2,ge=smoothstep(.02,.32,vKs)*(.5+3.6*h11(n*1.7+.3)); if(h11(n+.5)>.45){ if(e<ge) discard; kor=exp(-(e-ge)*.75)*smoothstep(.0,.08,vKs)*(1.-.6*smoothstep(.3,.8,vKs)); } } vec3 N,a,i; float p,m,ao; kYuzey(N,a,p,m,i,ao); i+=vec3(1.,.36,.09)*kor*3.2; o0=vec4(sqrt(clamp(a,0.,1.)),ao); o1=gPaketB(N,p,m,0.); o2=i; o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;
export const GOVDE_KUP = `${YUZEY}
#include <golge>
#include <gok>
out vec4 o; uniform vec4 uKupMerkez;
void main(){ vec3 N,a,i; float p,m,ao; kYuzey(N,a,p,m,i,ao); vec3 V=normalize(uKupMerkez.xyz-vP); vec3 r=isikla(N,V,uGunes.xyz,a,vec3(.04),max(p,.4))*uGunesI.rgb*golgeUcuz(vP,N)+a*shIsik(uSH,N)*ao+i; o=vec4(hava(r,uKupMerkez.xyz,vP),1.); }`;

// ---- Teller: kameraya dönük ince şerit, kapsama payı çözümlü. Alt pikselde titremez, solar.
export const TEL_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <kopru>
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aZ;
uniform float uBol; out vec2 vX; out vec3 vP; out vec3 vT; flat out vec4 vTr; out float vIsi; out float vUz; out float vL; out float vKop; out float vHb; out float vUc; out float vS;
YutN gN; float gA=0.;
// kopan askının parçası: bağlı ucundan savrulur, sonra sarkar; ucu akarsa ardından sürüklenir
vec3 kirbac(vec3 bag,vec3 d0,float l,float lm,float t,vec4 z,float s,float yon){ float x=l/lm; vec3 en=kYon(vec3(0,0,1)),bo=kYon(vec3(1,0,0)); float psi=z.x*6.2832,g=smoothstep(0.,.10,t);
  float fi=g*(exp(-1.15*t)*1.9*sin(7.5*t-4.2*x+z.y*2.)+exp(-.5*t)*.35*sin(3.1*t+z.z*6.))*(.25+.75*x); vec3 ser=normalize(vec3(0,yon,0)*(yon>0.?.25:1.)+(en*cos(psi)+bo*sin(psi))*(yon>0.?.9:.12)); vec3 d=normalize(mix(d0,ser,smoothstep(.0,1.3,t))+1e-4); vec3 k=normalize(bag-kDe().xyz); d=normalize(mix(d,k,smoothstep(.0,.35,s)*.85));
  vec3 yan=normalize(cross(d,bo*.8+en*.6)); return bag+normalize(d+(yan*cos(psi)+cross(d,yan)*sin(psi))*fi)*l*(1.-.10*g*exp(-2.*t)*(.5+.5*sin(t*19.)))*yAz(.6,1.,s); }
vec3 telYer(float w,float T,vec4 delik,out float isi,out float yok,out float kop){ isi=yok=kop=0.; int tip=int(aB.w+.5); vec3 l=mix(aA.xyz,aB.xyz,w); float t=T-uOl.x,s,s2; YutY y;
  if(tip==1){ l.y=kabY(l.x); vec3 m=kNokta(l,1,T,delik,gN,y,s); gA=s; if(s>=1.) yok=1.; isi=max(yAz(1.05,2.2,y.r/mix(uOk.w,delik.w,s))*smoothstep(.2,.8,s),gH*1.3); return m; }
  if(tip>=2){ int c=tip==3?2:0; vec3 q=c==2?vec3(aA.x,l.y,0.):vec3(l.x,tabY(l.x),0.),n=vec3(0,1,0); kAkis(l,n,q,c==2?vec3(0,1,0):vec3(1,0,0),c,T,delik,kEk(),isi,yok); if(aZ.w>.5) l.y+=sin(T*2.1+aA.x*3.)*.05*w; if(c==0&&aA.w>1.2) gA=max(gS,0.); if(c==0&&t>0.&&aA.w<1.2){ vec3 k=kNokta(q,0,T,delik,gN,y,s); l=mix(l,k,.8*smoothstep(.08,.5,s)); } return l; } // direkler şeritle birlikte ezilir
  vec3 a=kNokta(vec3(aA.x,tabY(aA.x),0.),0,T,delik,gN,y,s); float ra=y.r; vec3 kena=kYon(vec3(0,aA.y-tabY(aA.x),aA.z)); if(t>0.){ vec3 n=vec3(0,1,0); a=aA.xyz; float i1; kAkis(a,n,vec3(aA.x,tabY(aA.x),0.),vec3(1,0,0),0,T,delik,kEk(),i1,yok); } else a+=kena;
  YutY yb; vec3 b=kNokta(aB.xyz,1,T,delik,gN,yb,s2); float tb=max(.02*uOl.y*aZ.x,kGec(0,aA.xyz)-uOl.y*(.02+.045*aZ.x)),tk=t-tb; // askı, tabliye kalkmadan az önce kopar
  if(tk<=0.){ vec3 p=mix(a,b,w); float R=delik.w,L=length(p-delik.xyz),g=exp(-L*L/(R*R*9.))*smoothstep(3.,35.,R)+(t>0.?smoothstep(-.8,0.,tk)*1.2:0.); vec3 en=kYon(vec3(0,0,1)); return p+en*sin(3.14159*w)*sin(6.2832*w*floor(1.+aZ.y*2.)*.5+T*(31.+aZ.z*17.)+aZ.x*6.)*g*.42; } // gerilen tel titrer
  float fb=.28+.5*aZ.y,len=length(aB.xyz-aA.xyz); vec3 d0=normalize(kYon(aB.xyz-aA.xyz)); kop=exp(-tk*2.2);
  gA=w<fb?s:s2; if(w<fb){ if(s>=1.) yok=1.; isi=.6*smoothstep(.4,.9,s); return kirbac(a,d0,w*len,fb*len,tk,aZ.xyzw,s,1.); }
  if(s2>=1.) yok=1.; isi=.6*smoothstep(.4,.9,s2); return kirbac(b,-d0,(1.-w)*len,(1.-fb)*len,tk,aZ.yzxw,s2,-1.); }
void main(){ gl_Position=vec4(0,0,-2,1); vX=vec2(0); vP=vT=vec3(0); vTr=vec4(0); vIsi=vUz=vL=vKop=0.; vHb=.5; vUc=vS=0.; float T=uZaman.x; if(T>=uOl.x+uOl.y) return; kSec(aB.w<.5||aB.w>2.5?aA.x:.5*(aA.x+aB.x),false); if(T>uOl.x) gN=kKur(kDe(),kEk());
  int i=gl_VertexID>>1; float sd=float(gl_VertexID&1)*2.-1.,w=float(i)/uBol,fb=.28+.5*aZ.y; bool aski=aB.w<.5; if(aski&&T>uOl.x){ float j=floor(fb*uBol); w=float(i)<=j?float(i)/j*(fb-.002):fb+.002+(float(i)-j-1.)/(uBol-j-1.)*(1.-fb-.002); } // kopma yeri köşeler arasında
  float is,yok,kop,i2,y2,k2; gA=0.; vec3 p=telYer(w,T,kDe(),is,yok,kop); vS=gA; if(yok>.5) return; float dw=aski?(w<fb?(w>fb*.5?-.01:.01):(w>.5+fb*.5?-.01:.01)):(w>.5?-.02:.02); vec3 pb=telYer(w+dw,T,kDe(),i2,y2,k2); vec3 tg=normalize((pb-p)*sign(dw)+1e-6);
  if(aski&&kop>0.&&abs(w-fb)<.0021&&float(i)>floor(fb*uBol)+.5&&float(i)<floor(fb*uBol)+1.5) kop=kop; p=yerEgri(p); pb=p+tg*.5; vec4 c=uGI0*vec4(p,1.),d=uGI0*vec4(pb,1.); if(c.w<uKam.w) return; vec2 e=(d.xy/d.w-c.xy/c.w)*uEkran.xy; float el=length(e); e=el>1e-5?e/el:vec2(1,0); float px=c.w*uKamE.w*2.*uEkran.w,rp=aA.w/px; if(uKb.x<.5){ if(aski) rp=max(rp,(.27+.4*smoothstep(0.,.05,kop))*smoothstep(3600.,1500.,c.w)); else if(aB.w<1.5) rp=max(rp,1.25*smoothstep(9000.,4000.,c.w)); else if(aB.w>2.5&&aA.w<1.) rp=max(rp,.6*smoothstep(4000.,1500.,c.w)); else if(aB.w<2.5&&aA.w>1.2) rp=clamp(aA.w/px,.62*smoothstep(9000.,5000.,c.w),1.15); } vec2 nr=vec2(-e.y,e.x); vec4 oc=uGIe*vec4(p,1.); float hb=oc.w>uKam.w?min(24.,.25*abs(dot((c.xy/c.w-oc.xy/oc.w)*.5*uEkran.xy,nr))):0.,g=max(rp,.5)+.75+hb; vHb=.5+hb; // hızlı bakışta sahneyle birlikte bulanır
  c.xy+=nr*sd*g*2.*uEkran.zw*c.w; gl_Position=c; vX=vec2(sd*g,rp); vP=p; vT=tg; vIsi=is; vUz=length(p-uKam.xyz); vL=mix(aA.x,aB.x,w); vKop=kop; vTr=vec4(aB.w,aA.w,aZ.x,step(w,fb)); vUc=aski&&kop>0.?pow(w<fb?w/fb:(1.-w)/(1.-fb),5.)*exp(-(1./max(kop,1e-3)-1.)*.12):0.; }`;
export const TEL_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <gok>
#include <dalgaIsik>
in vec2 vX; in vec3 vP; in vec3 vT; flat in vec4 vTr; in float vIsi; in float vUz; in float vL; in float vKop; in float vHb; in float vUc; in float vS; out vec4 o; uniform sampler2D uDer; uniform float uIsik; uniform vec4 uKb,uPay;
vec3 kGeceR(float u,float T){ float b=smoothstep(.62,1.,.5+.5*sin(T*.55+u*.0062)); return mix(vec3(1.,.70,.40),vec3(.20,.60,1.),b*.72); }
void main(){ float ik=uIsik; if(dalgaVar())ik*=dalgaGuc(vP.xz,.4).x; vec2 uv=gl_FragCoord.xy*uEkran.zw; vec3 yb=pikselYon(uv); float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(yb,-vec3(uG[0][2],uG[1][2],uG[2][2]))); if(z<vUz*.9985-.35) discard;
  float x=vX.x,r=vX.y,k=clamp((min(x+vHb,r)-max(x-vHb,-r))/(2.*vHb),0.,1.); if(vTr.x<.5) k=min(1.,k*1.6)*(vKop>0.?mix(.35,1.,smoothstep(.02,.3,vKop)):1.)*(1.-.8*smoothstep(.12,.5,vS)); if(k<.004) discard; // askılar gerçekte 5 cm; gözün seçtiği kadar koyult
  vec3 T=normalize(vT),V=-yb,S=normalize(cross(T,V)),U=cross(S,T); float q=clamp(x/max(r,.8),-.95,.95); vec3 N=normalize(S*q+U*sqrt(1.-q*q)); vec3 a=vTr.x<.5?vec3(.33,.345,.36):vTr.x<1.5?vec3(.40,.42,.43):vec3(.20,.21,.215); if(vTr.y<.03) a=vec3(.05,.045,.04); bool ser=vTr.y>1.2&&vTr.x<2.5&&uKb.x<.5; if(vTr.y>1.2){ a=vec3(.40,.425,.44); k*=ser?smoothstep(420.,800.,vUz)*(1.-smoothstep(.02,.16,vS)):smoothstep(1500.,2600.,vUz); } /* ser: tabliye kenarının ışık şeridi */
  vec3 L=uGunes.xyz; vec3 re=isikla(N,V,L,a,vec3(.05),.42)*uGunesI.rgb+a*shIsik(uSH,N)*.9; vec3 gc=kGeceR(vL,uZaman.x)*ik; if(vTr.x<.5) re+=gc*((uKb.x<.5?.42:.85)*(1.-smoothstep(.0,.6,1.-vKop)*step(1e-4,vKop)))*(vKop>0.?vKop:1.); else if(vTr.x<1.5) re+=gc*.8*(1.-.75*smoothstep(0.,.25,vS)); else if(ser) re+=mix(vec3(1.,.70,.40)*ik,gc,.22)*.62; else if(vTr.y>1.2) re+=gc*.12; else re+=a*vec3(1.,.72,.4)*ik*.5;
  if(vTr.x<.5&&vKop>0.) re+=vec3(1.,.72,.44)*ik*.10; { vec3 kz=mix(vec3(1.,.42,.12),vec3(1.,.74,.42),smoothstep(.5,1.2,vIsi)); if(uPay.z>.5&&(vL-uPay.x)*uPay.y>0.) kz=mix(kz,vec3(.26,.36,.48),smoothstep(.10,.5,vS)); re+=kz*(vIsi*vIsi*4.+vUc*7.); } re=hava(re,uKam.xyz,vP); // delik ile kamera arasını kapatmasın
  vec3 dk=uDelik.xyz-uKam.xyz; float Ld=length(dk); vec3 e=dk/Ld; float t=dot(vP-uKam.xyz,e),rr=length(vP-uKam.xyz-e*t); if(t<Ld*.86) k*=mix(1.,smoothstep(.02,.24,(rr-uDelik.w*.5)/max(t,1e-3)),1.-smoothstep(.66,.84,t/Ld)); o=vec4(re*k,k); }`;

// ---- Korkuluk: direk ve çubuklar çözümlü süzülür, uzakta ince bir tül olur
export const KORK_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <kopru>
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; uniform float uBol; out vec2 vX; out vec3 vP; out vec3 vN; flat out float vTip; out float vUz; out float vIsi;
void main(){ int i=gl_VertexID>>1; float w=float(i)/uBol,h=float(gl_VertexID&1)*aA.w; vec3 p=vec3(mix(aA.xyz,aB.xyz,w)),q=vec3(p.x,tabY(p.x),0.),n=vec3(0,0,sign(aA.z)); p.y+=h; vX=vec2(p.x,h); vTip=aB.w; float is,yok; kSec(.5*(aA.x+aB.x),false); kAkis(p,n,q,vec3(1,0,0),0,uZaman.x,kDe(),kEk(),is,yok); p=yerEgri(p); vP=p; vN=n; vIsi=is; vUz=length(p-uKam.xyz); gl_Position=yok>.5?vec4(0,0,-2,1):uGI0*vec4(p,1.); }`;
export const KORK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <gok>
#include <dalgaIsik>
in vec2 vX; in vec3 vP; in vec3 vN; flat in float vTip; in float vUz; in float vIsi; out vec4 o; uniform sampler2D uDer; uniform float uIsik; uniform vec4 uKb;
float dz(float x,float per,float en,float w){ float a=(x-.5*w)/per,b=(x+.5*w)/per,d=en/per; return clamp((floor(b)-floor(a)+min(fract(b)/d,1.)*d/d*0.+min(fract(b),d)/d*1.-min(fract(a),d)/d)*en/w,0.,1.); } // kutu süzgeçli tekrar
void main(){ float ik=uIsik; if(dalgaVar())ik*=dalgaGuc(vP.xz,.4).x; vec2 uv=gl_FragCoord.xy*uEkran.zw; vec3 yb=pikselYon(uv); float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(yb,-vec3(uG[0][2],uG[1][2],uG[2][2]))); if(z<vUz*.9988-.3) discard; vec2 w=max(fwidth(vX),vec2(1e-3)); float k;
  if(vTip>.5) k=max(dz(vX.y-.18,.42,.17,w.y),dz(vX.x,4.,.12,w.x)*step(.02,vX.y)); else { float ust=clamp((vX.y-1.02)/w.y+.5,0.,1.); k=1.-(1.-dz(vX.x,2.2,.09,w.x))*(1.-dz(vX.x+.05,.2,.022,w.x))*(1.-dz(vX.y-.10,.98,.05,w.y))*(1.-ust); }
  if(k<.01) discard; vec3 a=vTip>.5?vec3(.42,.43,.43):vec3(.17,.19,.20),N=normalize(vN),V=-yb; if(dot(N,V)<0.) N=-N; vec3 r=a*(shIsik(uSH,N)+uGunesI.rgb*(.12+.3*max(0.,dot(N,uGunes.xyz))))+a*vec3(1.,.72,.4)*ik*.7+vec3(1.,.42,.12)*vIsi*vIsi*7.; r=hava(r,uKam.xyz,vP);
  vec3 dk=uDelik.xyz-uKam.xyz; float L=length(dk); vec3 e=dk/L; float t=dot(vP-uKam.xyz,e),rr=length(vP-uKam.xyz-e*t); if(t<L*.86) k*=mix(1.,smoothstep(.02,.24,(rr-uDelik.w*.5)/max(t,1e-3)),1.-smoothstep(.66,.84,t/L)); o=vec4(r*k,k); }`;

// ---- Işıklar: lambalar, kablo ışıkları, farlar, kopma kıvılcımları; sudaki uzun yansımaları ayrı geçişte
export const ISIK_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <dalgaIsik>
#include <kopru>
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; uniform vec4 uTr; uniform float uIsik,uYansi; uniform int uCins; uniform vec4 uKop; // 0 sabit ışık 1 far 2 kıvılcım; uKop: açıklığın koptuğu yer
out vec2 vQ; out vec3 vR; out float vUz; flat out vec4 vSu;
void main(){ gl_Position=vec4(0,0,-2,1); vQ=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vR=vec3(0); vUz=0.; vSu=vec4(0); float T=uZaman.x,t=T-uOl.x; if(t>=uOl.y) return; vec3 p,c,n=vec3(0,1,0); float b=.4,is=0.,yok=0.,g=uIsik,I=1.; vec3 uzat=vec3(0); kSec(aA.x,false);
  if(uCins>=2){ // askı koptuğunda sıçrayan kıvılcımlar (aA: askı tabliye ucu, aB: kablo ucu)
    if(t<=0.) return; int no=gl_InstanceID%7; vec4 z=vec4(h11(aA.x+float(no)*3.1),h11(aA.x*1.7+float(no)),h11(aB.x*.7+float(no)*9.),h11(aA.z+aB.x+float(no)*5.)); float r1=h11(aA.x*2.3+aB.x),r2=h11(aA.x+aA.z); YutN N=kKur(kDe(),kEk()); YutY y; float s; 
    bool ky=uPay.z>.5&&abs(aA.x-uPay.x)<95.; if(ky!=(uCins==3)) return; float tb=ky?uPay.w*uOl.y:kGec(0,aA.xyz)-uOl.y*.03*r1,k=t-tb-z.w*(ky?.12:.05); if(ky&&k>=0.&&k<1.15){ if(no==0&&abs(aA.x-uPay.x)<10.&&aA.z>0.&&aB.x>aA.x){ p=uKop.xyz; c=vec3(1.,.60,.27); b=21.; I=3.4*exp(-k*10.); g=1.; } else { vec3 v=((z.xyz-.5)*vec3(1.,.9,1.)*(1.+2.*z.w*z.w))*560.; p=uKop.xyz+v*(1.-exp(-k*2.2))/2.2+vec3(0,-14.*k*k,0); uzat=v*exp(-k*2.2)*.05; c=mix(vec3(1.,.34,.06),vec3(1.,.72,.38),z.x); b=1.15; I=(5.+9.*z.y)*exp(-k*2.6)*smoothstep(1.15,.7,k); g=1.; } } else {
    if(k<0.||k>1.15) return; vec3 m=kDun(mix(aA.xyz,aB.xyz,.1+.8*r2)); float bk=clamp(uOk.w/65.,1.,2.6); vec3 v=((z.xyz-.5)*vec3(34.,26.,34.)+normalize(uOk.xyz-m)*18.)*bk; vec3 em=normalize(uOk.xyz-m)*uOk.w*(.7+.8*z.y); p=m+v*k+vec3(0,-4.9*k*k,0)+em*k*k; uzat=(v+vec3(0,-9.8*k,0)+em*2.*k)*.06; c=mix(vec3(1.,.34,.07),vec3(1.,.66,.30),z.x); b=(no==0?1.3:.5)*bk; I=no==0?16.*exp(-k*12.):18.*exp(-k*2.6)*smoothstep(1.15,.8,k); g=1.; } }
  else if(uCins==1){ // farlar: önden beyaz, arkadan kırmızı
    float L=uTr.x*2.,u=mod(aA.y+aA.z*uTr.z,L)-uTr.x,yn=sign(aA.z),arka=aB.x,yan=aB.y; vec3 l=vec3(u+yn*(arka>.5?-2.25:2.2),tabY(u)+.72,aA.x+yan*.68); p=l; kSec(u,false); kAkis(p,n,vec3(l.x,tabY(u),0.),vec3(1,0,0),0,T,kDe(),kEk(),is,yok); if(t>0.) p+=kSac(aA.w,u,t); vec3 V=normalize(uKam.xyz-p); float d=dot(V,kYon(vec3(yn*(arka>.5?-1.:1.),0.,0.))); I=arka>.5?1.6+5.*smoothstep(-.1,.4,d):2.0+13.*pow(max(0.,d),1.4); c=arka>.5?vec3(1.,.045,.02):vec3(1.,.90,.72); b=arka>.5?.34:.42; I*=smoothstep(uTr.x,uTr.x-25.,abs(u)); if(t>0.){ float dk=smoothstep(-.02,.06,(t-kGec(0,vec3(u,0.,0.)))/uOl.y); if(uKb.x<.5) I=mix(I,arka>.5?7.:12.,dk); } }
  else { int tip=int(aA.w+.5); p=aA.xyz; vec3 q=vec3(p.x,tabY(p.x),0.); if(tip==1){ if(t>0.){ YutN N=kKur(kDe(),kEk()); YutY y; float s; p=kNokta(aA.xyz,1,T,kDe(),N,y,s); if(s>=1.) return; I*=1.-.8*step(.5,h11(aA.x+floor(T*14.)))*smoothstep(0.,.1,s); } else p=kDun(p); c=kGece(aA.x,T); I*=3.4; } else { int cs=tip==3?2:0; if(cs==2) q=vec3(p.x>0.?537.:-537.,p.y,0.); kAkis(p,n,q,cs==2?vec3(0,1,0):vec3(1,0,0),cs,T,kDe(),kEk(),is,yok); c=aB.rgb; I=tip==3?14.*(.25+.75*smoothstep(-.2,.8,sin(T*2.2))):9.; if(t>0.&&tip==0) I*=step(.35,h11(aA.x+floor(T*11.)))*yAz(.05,.5,is); } b=aB.w; }
  if(uYansi>.5&&uCins==0&&t>0.) I*=1.-smoothstep(.04,.30,length(p-kDun(aA.xyz))/uOk.w); // yerinden kopan ışığın düzenli yansıması olmaz
  if(dalgaVar()){ vec2 dg=dalgaGuc(p.xz,fract(aA.x*.37)); g*=dg.x; c=dalgaRenk(c,dg.y); }
  if(yok>.5||g*I<.01) return; p=yerEgri(p); vec3 ay=p; if(uYansi>.5){ ay.y=-3.2-p.y; vSu=vec4(1.,p.xyz); }
  vec4 k=uGI0*vec4(ay,1.); if(k.w<uKam.w) return; float px=k.w*uKamE.w*2.*uEkran.w,r=b/px; vUz=length(ay-uKam.xyz); float rc=max(r,.85); I*=min(1.,(r*r)/(rc*rc)*(uYansi>.5?1.:1.9)); float hl=uYansi>.5?1.:2.6; vec2 yc=vec2(rc*hl); // küçük ışık: enerji korunur, pikselden dar olmaz
  if(uYansi>.5){ float al=max(uKam.y+1.6,1.),uf=length(p.xz-uKam.xz); yc=vec2(max(1.2,rc*1.2)+uEkran.y*.0016,clamp((p.y+1.6)*1.15*al/(uf*px)+uEkran.y*.022,3.,uEkran.y*.11)); if(int(aA.w+.5)==1){ yc.x=clamp(10.5/px,yc.x,60.); yc.y*=1.5; I*=.05+.15*h11(aA.x*1.3+aA.z); } I*=min(1.,2.2*pow(1.-al/length(vec2(al,uf)),3.4)); if(int(aA.w+.5)==3) I*=.4; I*=smoothstep(.15,.45,uf/max(al,1.)); rc=min(rc,14.); I*=1.5*rc*rc/(yc.x*yc.y)*(4.+yc.y*.06); }
  vec2 of=vQ*yc; if(dot(uzat,uzat)>0.){ vec4 k2=uGI0*vec4(ay+uzat,1.); vec2 e=(k2.xy/k2.w-k.xy/k.w)*uEkran.xy*.5; float el=length(e); vec2 ey=el>1e-4?e/el:vec2(0,1); of=ey*vQ.y*(yc.y+el)+vec2(-ey.y,ey.x)*vQ.x*yc.x; I*=yc.y/(yc.y+el)*1.5; }
  k.xy+=of*2.*uEkran.zw*k.w; gl_Position=k; vR=c*g*I; }`;
export const ISIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vQ; in vec3 vR; in float vUz; flat in vec4 vSu; out vec4 o; uniform sampler2D uDer;
void main(){ float r=dot(vQ,vQ); if(r>1.) discard; vec2 uv=gl_FragCoord.xy*uEkran.zw; float d=textureLod(uDer,uv,0.).r; vec3 yb=pikselYon(uv); float a;
  if(vSu.x>.5){ if(d<=0.) discard; vec3 P=dunyaKonum(uv,d); if(P.y>-.9||length(P.xz-uKam.xz)>length(vSu.yw-uKam.xz)) discard; float u=length(P-uKam.xyz); float n=gur(P.xz*.11+uZaman.x*vec2(.35,.22))*.6+gur(P.xz*.37-uZaman.x*vec2(.6,.4))*.4; n=mix(n,gur(vec2(gl_FragCoord.x*.05+P.x*.01,gl_FragCoord.y*.24+uZaman.x*4.)),smoothstep(400.,1800.,u)); a=smoothstep(3.2,8.,length(P.xz-uDelik.xz)/uDelik.w)*exp(-vQ.x*vQ.x*4.5)*(1.-vQ.x*vQ.x)*pow(1.-abs(vQ.y),1.6)*(.25+.95*smoothstep(.18,.82,n))*1.5; }
  else { float z=dogrusal(d)/max(.2,dot(yb,-vec3(uG[0][2],uG[1][2],uG[2][2]))); if(z<vUz*.998-1.2) discard; float g=1.-r; a=exp(-r*9.)*1.25+.075*g*g; }
  vec3 dk=uDelik.xyz-uKam.xyz; float L=length(dk); if(vUz<L*.8){ float rr=length(cross(yb,dk/L))*vUz; a*=mix(1.,smoothstep(.02,.24,(rr-uDelik.w*.5)/vUz),1.-smoothstep(.62,.8,vUz/L)); }
  o=vec4(vR*a*exp(-vUz*.00009),0.); }`;
