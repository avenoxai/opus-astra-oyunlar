// Su gölgelendiricileri. Ortak yüzey işlevleri `#include <su>` ile başka modüllerden de çağrılabilir (ıslaklık çizgisi: suIslak).
import { parca } from '../cekirdek/gl.js'; import '../sehir/dalgaIsik.js';

parca('suIslak', /* glsl */`
// Rıhtım/iskele/gövde için: dünya konumu -> 0 kuru .. 1 ıslak; y: yosun kuşağı 0..1. Su düzeyi -1.6.
vec2 suIslak(vec3 p,float T){ float n=gur(vec2(p.x+p.z,p.x-p.z)*1.7)*.6+gur(vec2(p.x+p.z,p.x-p.z)*7.)*.25, y=p.y+1.6;
  float dal=.05*sin(T*.9+(p.x+p.z)*.8)+.03*sin(T*1.7-(p.x-p.z)*1.9); return vec2(1.-smoothstep(.10,.16,y-dal-n*.34),(1.-smoothstep(.0,.30,y-n*.42))); }
`);

parca('su', /* glsl */`
#include <dalgaIsik>
uniform highp sampler2DArray uSuDalga,uEgim,uKiyi; uniform sampler2D uKopukDoku,uKopuk;
uniform vec4 uKas[3];     // 1/L, cos, sin, genlik
uniform vec4 uSuA;        // akıntı xz (m/s), su düzeyi, dalga genliği
uniform vec4 uKiyiK[2],uKopukK; // kutu: x0,z0,1/en,1/boy (en<=0: yok); kıyı: yakın ve uzak kat
uniform vec4 uGir;        // delik etkisi 0..1, tepe yüksekliği (m), girdap çukuru 0..1, dönme evresi (rad)
// IKILI: ikinci delik ya da birleşme dalgası sahnedeyken bağlanan sürüm. Yalın sürümde hepsi sabit sıfır: derleyici ek kodu atar, eski görüntü ve hız aynen kalır
#ifdef IKILI
uniform vec4 uGir2;       // ikinci delik: aynı dizilim (etki 0: yok)
uniform vec4 uOrt;        // iki deliğin ortak girdabı: güç 0..1 (0: yok), çanak yarıçapı (m), derinliği (m), kolların kabartısı (m)
uniform float uOrtY;      // iki delik sahnesinin gücü (disk yansısı, durulmuş pürüz); 0: yok
uniform vec4 uOrt2;       // kolların evresi: yön*1.6*K, yayılma hızı (m/s), birleşmeye kalan süre (sn, işaretli), birleşme anındaki açı (rad)
#define HALKA (uDalga.z>=0.)
#define DALGALI dalgaVar()
#define IKI_DISK (uDisk2I.r+uDisk2I.g+uDisk2I.b>0.)
#else
const vec4 uGir2=vec4(0),uOrt=vec4(0,1,0,0),uOrt2=vec4(0,1,0,0); const float uOrtY=0.;
#define HALKA false
#define DALGALI false
#define IKI_DISK false
#endif
vec2 kasUv(vec2 p,int c){ vec4 k=uKas[c]; return vec2(k.y*p.x+k.z*p.y,-k.z*p.x+k.y*p.y)*k.x; }
vec2 kasGeri(vec2 s,int c){ vec4 k=uKas[c]; return vec2(k.y*s.x-k.z*s.y,k.z*s.x+k.y*s.y); }
// Kıyı: x derinlik (m), y en yakın kıyıya uzaklık (m). Harita dışı: açık deniz
vec2 kiyi(vec2 p){ if(uKiyiK[0].z<=0.)return vec2(30.,500.); vec2 a=(p-uKiyiK[0].xy)*uKiyiK[0].zw,k=abs(a-.5); float m=smoothstep(.44,.49,max(k.x,k.y)); vec2 v=textureLod(uKiyi,vec3(a,0.),0.).xy;
  if(m>0.){ vec2 u=vec2(30.,500.); if(uKiyiK[1].z>0.){ vec2 b=(p-uKiyiK[1].xy)*uKiyiK[1].zw; k=abs(b-.5); u=mix(textureLod(uKiyi,vec3(b,1.),0.).xy,u,smoothstep(.46,.5,max(k.x,k.y))); } v=mix(v,u,m); } return v; }
float duzY(vec3 p){ vec2 d=p.xz-uKam.xz; float y=p.y+dot(d,d)*uAyar.w; if(DALGALI)y-=dalgaHal(p.xz).x; return y; } // yer eğriliği ve birleşme dalgası geri alınmış yükseklik
float kiyiGec(float k){ return smoothstep(0.,mix(clamp(1.1*uDelik.w,min(12.,3.+uDelik.w),170.),170.,uOrtY),k); } // delik kabartısının kıyıda sıfıra inişi; iki delik sahnesinde geniş
float karaIci(){ float R=uDelik.w; return 5.+.14*min(1.5+.9*R,18.+.35*R); } // bu kadar içeride su yok: kazılan çukur kuru kalır (zemin/glsl.js kiyiPay ile eş)
// Esinti kuşakları ve akıntı çizgileri: dalga genliğini yer yer kısar (düz, yağ gibi şeritler) ya da artırır
float esinti(vec2 p){ vec2 a=normalize(uSuA.xy+1e-4),b=vec2(-a.y,a.x); vec2 q=vec2(dot(p,a),dot(p,b));
  vec4 w=textureLod(uKopukDoku,q*vec2(.00061,.0013)+.21,1.); q+=(w.ga-.5)*vec2(60.,46.);
  float s=textureLod(uKopukDoku,q*vec2(.00083,.0061)+.5,1.5).g, s2=textureLod(uKopukDoku,q*vec2(.0031,.0217)+.13,1.5).a, k=textureLod(uKopukDoku,p*.00043+.7,1.).g;
  return clamp(1.02+1.5*(k-.5)-1.25*smoothstep(.50,.72,s)-.45*smoothstep(.5,.78,s2),.22,1.4); }

// --- Delik suyun üstünde: koni + hendek + sarmal kabartı. x=r/R; hepsi T'nin kapalı işlevi (uGir.w)
const float SAR=2.1; // sarmal sıkılığı
float delikYarG(float x,vec4 G,float R){ float A=G.y,D=G.z*R; // yalnız yarıçapa bağlı kesit
  float t=x/.95; return A*(.62*pow(1.+t*t,-1.15)+.38*exp(-x*2.3)) - D*(.85*exp(-kare1((x-3.1)/1.5))+.13*exp(-kare1((x-6.2)/3.))); }
float delikHG(vec2 d,vec4 G,float R){ float x=length(d)/R; if(x>16.)return 0.;
  float h=delikYarG(x,G,R)*(1.-smoothstep(10.,16.,x)); float u=atan(d.y,d.x)+SAR*log(max(x,.02))-G.w;
  float pen=smoothstep(.12,.9,x)*(1.-smoothstep(4.,11.,x)), a=.5+.5*cos(3.*u+.9*sin(2.*u+1.3)), b=.5+.5*cos(8.*u+1.7*sin(3.*u)); 
  h+=R*G.x*pen*(.085*a*a*a+.022*b*b)*(.35+.65*G.z+.3*G.x); return h; }
float delikH1(vec2 p){ return uGir.x<=0.?0.:delikHG(p-uDelik.xz,uGir,uDelik.w); }
// İki delik birbirinin çevresinde dönerken: ortak çanak + iki kol. Kolun evresi geciken zamandan okunur (delikler hızlandıkça kollar sıkışır); çizelge a~tau^1/4
float ortZa(float r){ return uOrt2.z+max(0.,r-.5*uCift2.x)/uOrt2.y; } // bu yarıçaptaki suyun gördüğü an: birleşmeye kalan süre
float ortAci(float r){ return uOrt2.w-uOrt2.x*pow(max(ortZa(r),1e-4),.625); }
float ortKol(float x){ return smoothstep(.10,.55,x)*exp(-x*x*.42); }
float ortH(vec2 p){ vec2 d=p-uCift.xz; float r=length(d),x=r/uOrt.y; if(x>4.)return 0.; float u=atan(d.y,d.x)-ortAci(r),c=.5+.5*cos(2.*u),z=ortKol(x)*smoothstep(0.,.25,ortZa(r));
  return uOrt.x*(uOrt.w*z*(c*c*c-.30+.16*cos(7.*u+3.*sin(2.*u)))-uOrt.z*(exp(-x*x*1.7)+.22*exp(-x*x*.5))); }
float ekH(vec2 p){ float h=0.; if(uGir2.x>0.)h+=delikHG(p-uDelik2.xz,uGir2,uDelik2.w); if(uOrt.x>0.)h+=ortH(p); return h; } // ikinci delik ve ortak girdap
bool ekVar(){ return uGir2.x>0.||uOrt.x>0.; }
float delikH(vec2 p){ float h=delikH1(p); if(ekVar())h+=ekH(p); return h; }
`);

const SU_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <su>
uniform sampler2D uYay; uniform ivec2 uBoy;
out vec3 vP; out vec2 vQ; out float vGen;
void main(){ int i=gl_VertexID%uBoy.x,j=gl_VertexID/uBoy.x; float a=texelFetch(uYay,ivec2(i,0),0).r,r=texelFetch(uYay,ivec2(j,1),0).r,r1=texelFetch(uYay,ivec2(min(j+1,uBoy.y-1),1),0).r,a1=texelFetch(uYay,ivec2(i>0?i-1:1,0),0).r;
  vec2 p=uKam.xz+r*vec2(cos(a),sin(a)); float px=r/(uEkran.y*.5/uKamE.w); float ara=max(r1-r,.6*r*abs(a1-a))+.01; vec2 q=p-uSuA.xy*uZaman.x; float e=mix(1.,esinti(p),.6*(1.-smoothstep(1500.,9000.,r)))*uSuA.w; vec3 d=vec3(0);
  float kd=uGir.x>0.?smoothstep(.0,2.2,length(p-uDelik.xz)/uDelik.w):1.;
  for(int c=0;c<2;c++){ float l=log2(max(ara*uKas[c].x*256.,1.)); vec4 t=textureLod(uSuDalga,vec3(kasUv(q,c),c),l); vec2 y=kasGeri(t.xz,c); d+=vec3(y.x,t.y,y.y)*uKas[c].w*(1.-smoothstep(.05,.22,px)); } // pikselden küçük kabarma söner
  d*=e*mix(.35,1.,kd); float h=uSuA.z+d.y; vec2 k=kiyi(p); h+=delikH(p)*kiyiGec(k.y);
  vP=yerEgri(vec3(p.x+d.x,h,p.y+d.z)); vQ=p; vGen=e; gl_Position=uGI*vec4(vP,1.); }`; // büyük ölçekte yer yuvarlak

const SU_KUP_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <su>
uniform mat4 uCizM; uniform ivec2 uBoy; uniform vec4 uKupMerkez; uniform float uKupR;
out vec3 vP; out vec2 vQ; out float vGen;
void main(){ int i=gl_VertexID%uBoy.x,j=gl_VertexID/uBoy.x; float a=6.2831853*float(i)/float(uBoy.x-1),r=uDelik.w*.03*(exp(uKupR*float(j)/float(uBoy.y-1))-1.);
  vec2 p=uKupMerkez.xz+r*vec2(cos(a),sin(a)); vQ=p; vGen=1.; vP=vec3(p.x,uSuA.z+delikH(p)*kiyiGec(kiyi(p).y),p.y); gl_Position=uCizM*vec4(vP,1.); }`;

// Yüzey ışığı. KUPE: deliğin çevre küpüne çizilen yalın sürüm (sahne yansısı yok, alfa = 1/uzaklık)
const SU_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <su>
#ifdef HAVA
#include <gok>
#endif
in vec3 vP; in vec2 vQ; in float vGen;
layout(location=0) out vec4 o0;
#ifdef HIZ
layout(location=1) out vec4 o1;
#endif
uniform samplerCube uGokKup;
#ifdef KUPE
uniform vec4 uKupMerkez;
#define GOZ uKupMerkez.xyz
#else
#define GOZ uKam.xyz
#endif
// Suda deliğin yansısı (iki delik birlikteyken): yansıyan ışın disk düzlemini nerede kesiyor, foton halkasına ne kadar yakın
vec3 diskYan(vec3 P,vec3 r,vec4 C,vec4 n,vec3 renk){ renk=renk*mix(vec3(1),renk/max(max(renk.r,renk.g),max(renk.b,1e-3)),.65); vec3 m=C.xyz-P; float b=dot(m,r); if(b<=0.||n.w<=0.)return vec3(0); float e=length(m-b*r)/C.w,nr=dot(n.xyz,r); nr=abs(nr)<.02?.02:nr; float t=dot(m,n.xyz)/nr; vec3 I=renk*1.6*exp(-kare1((e-1.05)/.06)); if(t>0.){ vec3 v=P+r*t-C.xyz; float q=length(v)/C.w; I+=renk*3.6*smoothstep(1.02,1.30,q)*(1.-smoothstep(1.7,2.6,q))*pow(max(q,1.)/1.25,-2.4)*pow(1.+.45*dot(normalize(cross(n.xyz,v)),-r),2.); } return I; }
uniform sampler2D uSahne,uDerin,uYansi; uniform vec4 uGokA; // küp en üst mip, küp çarpanı, yansı mip sayısı, güneş engel açık mı
uniform vec4 uPus;  // pus rengi çarpanı (rgb), 1/uzaklık
uniform vec4 uHata; // yalnız inceleme: x yansı yok, y titreşim yok, z normal göster
vec3 gok(vec3 r,float l){ return textureLod(uGokKup,r,l).rgb*uGokA.y; }
// Denizin gördüğü gök: tepeden gelen mavi, güneşin altında dar altın, karşı ufukta pembe
vec3 gokSu(vec3 r,float l){ vec3 c=gok(r,l); float y=parlaklik(c),on=dot(normalize(r.xz+1e-5),normalize(uGunes.xz+1e-5)),ak=1.-smoothstep(-.02,.34,uGunes.y),ge=uGunesI.w;
  float sic=pow(max(on,0.),18.)*(1.-smoothstep(.05,.40,r.y))*(1.-ge); vec3 mv=mix(vec3(.42,.86,1.40),vec3(1.24,.82,1.12),ak*(1.-smoothstep(.03,.36,r.y))*smoothstep(.55,-.7,on)*.85);
  return mix(mix(y*mv,c,.16),c*vec3(1.10,.96,.80),sic)*mix(1.,mix(.66,.50,ge),ak*(1.-sic)); }
#ifdef HAVA
// Hava pusu, aşağı bakan ışın için: güneş halesi ışının gerçek yönüyle ölçülür (ufka yatırılınca güneşin altındaki bütün sütun turuncuya boyanıyordu)
vec3 suHava(vec3 renk,vec3 kam,vec3 p){ vec3 v=p-kam; float D=length(v),d=D*1e-3; v/=max(D,1e-3); float h0=max(kam.y,0.)*1e-3,Hp=uGokPus.y,m=h0<.002?1.:(1.-exp(-h0/Hp))*Hp/h0,r=h0<.02?1.:(1.-exp(-h0/8.))*8./h0;
  vec3 tau=G_BR*1.6*d*r+uGokPus.x*vec3(.92,1.,1.12)*d*m,T=exp(-tau); vec3 yf=normalize(vec3(v.x,.012,v.z)),L=uGokG.xyz; float eg=max(0.,.012-v.y),on=dot(normalize(yf.xz),normalize(L.xz+1e-5)); 
  vec2 yn=normalize(L.xz+1e-5); vec2 yz=yn*.75+vec2(-yn.y,yn.x)*.66; vec3 yo=normalize(vec3(yz.x,.016,yz.y)); vec4 l=gokLut(yf),l2=gokLut(yo); float k=smoothstep(.70,.98,on)*(1.-exp(-eg*9.)); vec3 S=mix(l.rgb,min(l.rgb,l2.rgb),k)+geceGok(.012)+gokHale(v,l.a)*.8; S*=mix(vec3(1),vec3(.62,.86,1.35),exp(-(tau.r+tau.g)*2.2)*.55);
  float ak=smoothstep(.05,-.05,L.y),yk=1.-smoothstep(9e3,6e4,D); S=mix(S,vec3(.42,.72,1.25)*parlaklik(S),ak*mix(.35,.88,yk)); // güneş batınca aradaki hava mavidir; kızıllık yalnız ufuk çizgisinde kalır
  return renk*T+S*(1.-T)*mix(.28,1.,smoothstep(600.,9000.,D))*mix(1.,mix(.55,.16,yk),ak); } // yakındaki su kendi rengini korur
#endif
vec3 izd(vec3 p){ vec4 c=uGI*vec4(p,1.); return vec3(c.xy/c.w*.5+.5,c.w); }
float uzak(vec2 uv){ return dogrusal(textureLod(uDerin,uv,0.).r); }
float kopukOrt(float c,vec2 q){ vec4 a=texture(uKopukDoku,q*.29+.1),b=texture(uKopukDoku,q.yx*.83+.4),e=texture(uKopukDoku,q*2.9+.7); float d=a.r*.42+b.r*.36+e.r*.22; float t=1.-c*1.05; return smoothstep(t,t+.42,d+.12)*smoothstep(0.,.08,c)*(.62+.38*smoothstep(.15,.7,e.r+b.r*.4)); }

void main(){
  vec3 K=vP-GOZ; float D=length(K); vec3 V=-K/D;
#ifdef KUPE
  float w=D,zs=1e9; vec2 uv=vec2(.5);
#else
  vec2 uv=gl_FragCoord.xy*uEkran.zw; float w=1./gl_FragCoord.w,zs=uzak(uv);
  if(zs<w){ if((uGir.z<=.02&&uGir2.z<=.02&&uOrt.x<=.02)||duzY(GOZ+K*(zs/w))>uSuA.z-.3)discard; zs=w+30.; } // opak sahne önde; girdabın altında kalan deniz dibi engel sayılmaz
#endif
  float T=uZaman.x; vec2 vh=normalize(V.xz+1e-6), kk=kiyi(vQ); if(kk.y<-karaIci())discard;
  // --- eğim ve çözülemeyen eğimin değişintisi (LEAN): uzakta normal, pürüze dönüşür
  float gen=vGen; vec2 q=vQ-uSuA.xy*T,s=vec2(0),var=vec2(0);
  for(int c=0;c<3;c++){ vec4 t=texture(uEgim,vec3(kasUv(q,c),c)); vec2 v=max(t.zw-t.xy*t.xy,0.); float a=uKas[c].w*gen; s+=kasGeri(t.xy,c)*a; vec2 cs=uKas[c].yz*uKas[c].yz; var+=a*a*vec2(v.x*cs.x+v.y*cs.y,v.x*cs.y+v.y*cs.x); }
  { vec4 t=texture(uEgim,vec3(kasUv(q,2).yx*vec2(3.71,-3.71)+T*vec2(.021,.013),2)); vec2 v=max(t.zw-t.xy*t.xy,0.); float a=.5*gen*gen*uSuA.w; s+=t.yx*a; var+=a*a*v.yx; } // kılcal dalgacık
  float iri=0.; // uzaktan bakınca dalga pikselden küçülür: esinti kabartısı göz uzaklığıyla büyüyen, katlar arası eriyen desen olarak sürer
#ifndef KUPE
  { float w2=smoothstep(350.,1600.,D); if(w2>0.){ float u=log2(D*.085),n=floor(u),f=smoothstep(.15,.85,u-n),b=exp2(n),ld=log2(900.*D*uKamE.w*uEkran.w*2./b); vec2 y=vec2(.86,-.51),k=vQ-y*T*5.; k=vec2(dot(k,y),dot(k,vec2(-y.y,y.x))*.45)/b; iri=(mix(textureLod(uKopukDoku,k,ld).a,textureLod(uKopukDoku,k*.5,ld-1.).a,f)-.5)*w2; s+=y*iri*.16; } }
#endif
  float kopuk=0.; vec2 kq=vQ-uSuA.xy*T*.6;
  // --- vapur izi ve başka köpük haritası: r köpük, g çalkantı
  if(uKopukK.z>0.){ vec2 c=(vQ-uKopukK.xy)*uKopukK.zw; if(all(lessThan(abs(c-.5),vec2(.5)))){ vec4 k=textureLod(uKopuk,c,0.); vec2 ke=smoothstep(vec2(.5),vec2(.46),abs(c-.5)); k*=ke.x*ke.y*(uGir.x>0.?mix(1.,smoothstep(4.,11.,length(vQ-uDelik.xz)/uDelik.w),uGir.x):1.); kopuk+=k.r; s=s*(1.-.55*k.g)+k.ba; var+=k.g*.012; } }
  // --- delik: akış çizgileri, koni eğimi
  float ip=0.,girX=99.,girI=0.,cukur=0.;
  if(uGir.x>0.){ vec2 d=vQ-uDelik.xz; float R=uDelik.w,x=length(d)/R; girX=x;
    if(x<16.){ float e=max(R*.012,D*.0015),h0=delikH1(vQ),mk=kiyiGec(kk.y); vec2 ge=vec2(delikH1(vQ+vec2(e,0))-h0,delikH1(vQ+vec2(0,e))-h0)/e*mk; cukur=clamp(-h0*mk/R*2.2,0.,1.);
      float th=atan(d.y,d.x),lx=log(max(x,.02)),u=(th+SAR*lx)/6.2831853,A=uGir.w*.16;
      vec2 g1=vec2(dFdx(th),dFdy(th)); g1-=6.2831853*round(g1/6.2831853); vec2 g2=vec2(dFdx(lx),dFdy(lx)),gu=(g1+SAR*g2)/6.2831853;
      #define AK(a,b,h,f) textureGrad(uKopukDoku,vec2(u*a,lx*b+A*h)+f,vec2(gu.x*a,g2.x*b),vec2(gu.y*a,g2.y*b))
      vec4 a=AK(3.,.35,1.,0.),b=AK(9.,.8,1.35,.37),c=AK(17.,2.6,1.9,.71),c2=AK(40.,5.,2.4,.13);
      girI=uGir.x*(1.-smoothstep(5.,14.,x))*mk; float tel=a.g*.42+b.a*.38+c.g*.20; ip=tel;
      float yakin=exp(-x*.62)*smoothstep(.55,2.3,x); float cov=girI*(.07+.62*yakin+.42*smoothstep(.52,.72,a.g)*(1.-smoothstep(3.,9.,x)))*mix(1.,.66,smoothstep(14.,80.,R)); // büyüdükçe köpük incelir, su görünür kalır
      float dok=.40*tel+.34*c.r+.26*c2.r; ip=dok; kopuk+=smoothstep(1.-cov,1.38-cov*.75,dok+.24)*girI*1.05*(1.-.62*uOrtY);
      vec2 er=d/max(length(d),1e-4),et=vec2(-er.y,er.x),yn=normalize(er*-SAR+et); vec2 kt=vec2(-yn.y,yn.x); // akış çizgisine dik pürüz
      s*=mix(1.,.55,girI); s+=ge; s+=kt*((b.a-.5)*.55+(c.g-.5)*.6+(c2.g-.5)*.35)*girI*smoothstep(.05,.5,x)*(1.-.66*uOrtY); var+=girI*.01; } }
  // --- ikinci delik ve ortak girdap
  float girX2=99.,girK=0.;
  if(ekVar()){ float mk=kiyiGec(kk.y),e=max(uDelik.w*.012,D*.0015),h0=ekH(vQ); s+=vec2(ekH(vQ+vec2(e,0))-h0,ekH(vQ+vec2(0,e))-h0)/e*mk; cukur=max(cukur,clamp(-h0*mk/uDelik.w*2.2,0.,1.));
    #define AT(tx,ty,a,b,h,f) textureGrad(uKopukDoku,vec2(tx*a,ty*b+h)+f,vec2(g1.x*a,g2.x*b),vec2(g1.y*a,g2.y*b))
    if(uGir2.x>0.){ vec2 d=vQ-uDelik2.xz; float R=uDelik2.w,x=length(d)/R; girX2=x; if(x<14.){ float th=atan(d.y,d.x),lx=log(max(x,.02)),u=(th+SAR*lx)/6.2831853,A=uGir2.w*.16; vec2 g1=vec2(dFdx(th),dFdy(th)); g1-=6.2831853*round(g1/6.2831853); vec2 g2=vec2(dFdx(lx),dFdy(lx)); g1=(g1+SAR*g2)/6.2831853;
      vec4 a=AT(u,lx,3.,.35,A,.55),b=AT(u,lx,11.,1.1,A*1.4,.81),c=AT(u,lx,26.,3.6,A*2.1,.17); float gi=uGir2.x*(1.-smoothstep(5.,14.,x))*mk*(1.-.55*uOrt.x),yk=exp(-x*.62)*smoothstep(.55,2.3,x),cov=gi*(.07+.62*yk+.42*smoothstep(.52,.72,a.g)*(1.-smoothstep(3.,9.,x)))*.7,dk=.40*(a.g*.5+b.a*.5)+.60*c.r;
      kopuk+=smoothstep(1.-cov,1.38-cov*.75,dk+.24)*gi*1.05; vec2 er=d/max(length(d),1e-4),et=vec2(-er.y,er.x),yn=normalize(er*-SAR+et); s+=vec2(-yn.y,yn.x)*((b.a-.5)*.7+(c.g-.5)*.6)*gi*smoothstep(.05,.5,x)*(1.-.6*uOrtY); var+=gi*.006; ip=mix(ip,dk,gi/max(gi+girI,1e-3)); girI=max(girI,gi); girX=min(girX,x); } }
    if(uOrt.x>0.){ vec2 d=vQ-uCift.xz; float r=length(d),x=r/uOrt.y; if(x<4.){ float th=atan(d.y,d.x),fr=ortAci(r),u=(th-fr)/6.2831853,lx=log(max(x,.02)); vec2 g1=vec2(dFdx(th),dFdy(th)); g1-=6.2831853*round(g1/6.2831853); vec2 g2=vec2(dFdx(lx),dFdy(lx)); g1=(g1-vec2(dFdx(fr),dFdy(fr)))/6.2831853;
      vec4 a=AT(u,lx,5.,.34,-T*.10,.2),b=AT(u,lx,17.,.9,-T*.19,.6),c=AT(u,lx,44.,2.1,-T*.30,.35); float kol=.5+.5*cos(12.5663706*u),z=uOrt.x*mk*ortKol(x)*smoothstep(0.,.25,ortZa(r)); kol*=kol; girK=z*kol; float tl=.36*b.g+.34*c.g+.30*a.a,dk=.5*tl+.5*(.5*b.r+.5*c.r);
      kopuk+=z*(kol*1.05*smoothstep(.54,.74,tl+.13*kol)*(.35+.95*c.r)+.40*smoothstep(.64,.80,tl)*smoothstep(.4,.7,a.g)); vec2 er=d/max(r,1e-3),et=vec2(-er.y,er.x); s+=er*((b.g-.5)*.30+(c.g-.5)*.22)*z+et*(a.a-.5)*.10*z; var+=z*.004; ip=mix(ip,dk,z/max(z+girI,1e-3)); girI=max(girI,z*.95); } } }
  if(DALGALI&&!HALKA){ float h0=dalgaHal(vQ).x; s+=vec2(dalgaHal(vQ+vec2(12,0)).x-h0,dalgaHal(vQ+vec2(0,12)).x-h0)*.11; }
  // --- birleşme dalgası: cephenin önü dik, tepesi köpüklü, arkasında çizgi çizgi köpük kalır
  float dlK=0.,dlS=-9.,dlT=0.; if(HALKA){ dlS=dalgaYas(vQ); if(dlS>-.6&&dlS<4.){ dlK=min(uDalga2.y,1.)*smoothstep(-2.,8.,kk.y); s=s*(1.+1.5*exp(-dlS*dlS*3.)*dlK)+dalgaEgim(vQ); vec4 a=texture(uKopukDoku,vQ*.0019+.13),b=texture(uKopukDoku,vQ.yx*.0071+.4),c=texture(uKopukDoku,vQ*.031); float tp=exp(-dlS*dlS*(dlS<0.?420.:120.)),ar=step(0.,dlS)*exp(-dlS*3.2),dk=.42*b.r+.33*c.r+.25*a.g;
    dlT=tp+ar*.5; kopuk=kopuk*(1.-dlK*exp(-max(dlS,0.)*.7)*step(0.,dlS)*.75)+dlK*(tp*(.25+.85*smoothstep(.28,.55,dk))+ar*.75*smoothstep(.46,.66,dk+.16*a.a)); var+=dlK*.02*(tp+ar); } }
  // --- kıyı ve rıhtım köpüğü, nesne kenarında temas çizgisi
  float yk=exp(-max(kk.y,0.)*1.5), dal=sin(T*.9+vQ.x*.8+vQ.y*.8+4.*textureLod(uKopukDoku,vQ*.03,1.).g)*.5+.5; kopuk+=yk*(.26+.36*dal)*step(-.5,kk.y);
  float ince=(zs-w)*D/w; float temas=(1.-smoothstep(0.,.10+.12*dal,ince*abs(V.y)+.02*ince)); kopuk+=temas*.42;
  float J=texture(uSuDalga,vec3(kasUv(q,0),0)).w; kopuk+=.25*smoothstep(.42,.15,J)*gen; // tek tük kırılan tepe
  // --- vektörler
  vec3 N=normalize(vec3(-s.x,1.,-s.y)); float c0=dot(N,V); if(c0<.02){ N=normalize(N+V*(.03-c0)); s=-N.xz/max(N.y,.05); c0=dot(N,V); }
  float cv=max(V.y,.004); var+=2.5e-4; float sv=sqrt(dot(var,vh*vh)),sg=sqrt(var.x+var.y);
  float egi=sv*sv*sqrt(1.-cv*cv)/(cv+.8*sv); // ufka yakında yalnız bize dönük yüzler görünür
  float cN=clamp(dot(normalize(vec3(-s.x+vh.x*egi,1.,-s.y+vh.y*egi)),V),.01,1.);
  float Fr=.02+.98*pow(1.-cN,5.*exp(-1.6*sv))/(1.+10.*pow(sv,1.5));
  // --- yansıma: eğim dağılımından örnekler; her biri ekran uzayında sahneye bakar, bulamazsa gök
  float zar=uHata.y>.5?.5:ign(gl_FragCoord.xy,mod(uZaman.w,64.)), dar=sv*mix(1.,.62,smoothstep(.35,.0,cv)),lg=log2(1.+sv*40.),ge=uGunesI.w; vec3 yan=vec3(0);
#ifndef KUPE
  // karşıdaki kıyının uzaklığı: durgun aynanın ışını boyunca; dalgadan bağımsız olduğu için kararlı
  float d0=4000.; { vec3 r=vec3(-V.x,cv,-V.z); float t=max(.35,D*.02); bool bul=false; for(int i=0;i<8;i++){ vec3 u=izd(vP+r*t); if(u.z<uKam.w||any(greaterThan(abs(u.xy-.5),vec2(.5))))break; float z=uzak(u.xy); if(z<u.z&&z>w*.96&&u.z-z<.5*t+1.){ float a=t*.5,b=t; for(int k=0;k<4;k++){ float m=.5*(a+b); vec3 e=izd(vP+r*m); if(uzak(e.xy)<e.z)b=m; else a=m; } d0=b; bul=true; break; } t*=2.; } // çarpma yeri ikiye bölerek kesinleşir: yansı kıyıdan kopmaz
    if(!bul){ vec3 u=izd(vP+r*4000.); if(u.z>uKam.w&&all(lessThan(abs(u.xy-.5),vec2(.5)))){ float z=uzak(u.xy); if(z<1e8&&z>w){ vec3 y=pikselYon(u.xy); d0=clamp(length(uKam.xyz+y*z/max(1e-4,dot(y,-vec3(uG[0].z,uG[1].z,uG[2].z)))-vP),t*.5,4000.); } } } }
  float lk=clamp(log2(1.+dar*uEkran.y/uKamE.w/float(ORNEK)*.55*min(1.,.25+cv*3.))-1.2*ge,0.,uGokA.z);
#endif
  for(int i=0;i<ORNEK;i++){ float k=(float(i)+zar)/float(ORNEK); float g=(k-.5)*(2.1+2.2*abs(k-.5)*abs(k-.5)*4.); // yaklaşık normal dağılım dilimi
    vec3 n=normalize(vec3(-s.x+vh.x*(egi+g*dar),1.,-s.y+vh.y*(egi+g*dar))); vec3 r=reflect(-V,n); r.y=abs(r.y)+.004; r=normalize(r); vec3 c=gokSu(r,min(lg,uGokA.x));
#ifndef KUPE
    if(uGir.x>0.){ vec3 m=uDelik.xyz-vP; float b=dot(m,r),e=length(m-b*r)/uDelik.w; c*=b>0.?smoothstep(.9,1.15,e):1.; }
    if(uGir2.x>0.){ vec3 m=uDelik2.xyz-vP; float b=dot(m,r),e=length(m-b*r)/uDelik2.w; c*=b>0.?smoothstep(.9,1.15,e):1.; }
    if(uOrt2.w<9e8&&uOrtY>0.){ c+=diskYan(vP,r,uDelik,uDisk,uDiskI.rgb)*uOrtY; if(uGir2.x>0.)c+=diskYan(vP,r,uDelik2,uDisk2,uDisk2I.rgb)*uOrtY; }
    vec3 u=izd(vP+r*d0); vec2 e=smoothstep(vec2(.5),vec2(.44),abs(u.xy-.5)); float ke=e.x*e.y*step(uKam.w,u.z)*(1.-uHata.x); if(ke>0.){ ke*=step(w*.96,uzak(u.xy))*(1.-.9*smoothstep(250.,600.,uKam.y)); vec4 y=textureLod(uYansi,u.xy,lk); y.rgb*=mix(vec3(1.),(1.3+2.6*smoothstep(.02,.5,y.rgb))*mix(1.,smoothstep(0.,.26,parlaklik(y.rgb)),.8),ge); c=c*(1.-y.a*ke)+y.rgb*ke; }
#endif
    yan+=c; }
  yan*=(1.-.55*cukur)*(1.+.9*iri)/float(ORNEK); // çukurun duvarları göğün yarısını kapatır
#ifndef KUPE
  if(ge>.02){ // gece: kıyı ışıkları dalgada dikey sütun olur; yana az, bakış boyunca çok yayılır
    vec3 sut=vec3(0); float yn=dot(s,vec2(-vh.y,vh.x)),dl=dot(s,vh); for(int i=0;i<12;i++){ float k=(float(i)+zar)/12.; vec2 u=uv+vec2(yn*26.*(.3+k),2.+k*k*mix(.20,.05,smoothstep(250.,600.,uKam.y))*uEkran.y)*uEkran.zw; if(u.y>.995)break; vec4 y=textureLod(uYansi,u,.6+k*1.6); sut+=max(y.rgb-.06,0.)*smoothstep(.05,.28,parlaklik(y.rgb))*exp(-2.4*k)*(.35+k)*step(w*.98,uzak(u)); }
    yan+=sut*ge*1.5*clamp(1.+7.*dl,.25,2.6)*(1.-.7*girI)*mix(1.,.12,smoothstep(.09,.24,cv)); /* yukarıdan bakınca sütun kısalır: kıyı uçurum gibi görünmez */ }
#endif
  // --- güneş: eğim dağılımının güneşi bize yansıtan yüzü tutturma olasılığı
  vec3 L=uGunes.xyz,Hh=L+V; vec3 gun=vec3(0); float ba=1.-smoothstep(.02,.13,L.y); vec3 gA=mix(uGunesI.rgb,parlaklik(uGunesI.rgb)*vec3(1.16,.95,.74),.85*ba); // ufuktaki kızıl güneş sönükken kan rengi leke yapmasın
  { vec2 h=-Hh.xz/max(Hh.y,1e-3); vec3 H=normalize(Hh); 
    // uzakta her pikselde sayılı ayna yüzü: yön hücresine kilitli, T ile dönen küçük sapma (toplam enerji aynı)
    float px=uKamE.w*2.*uEkran.w; vec2 hc=vec2(atan(K.z,K.x)/(px*1.5),asin(clamp(-V.y,-1.,1.))/(px*1.25)); hc+=s*vec2(9.,14.)+textureLod(uKopukDoku,hc*.013,0.).ga*5.; vec2 id=floor(hc); vec2 z1=h22(id),z2=h22(id+77.7); float hf=.62;
    vec2 sap=sqrt(-2.*log(max(z1,1e-3)))*cos(6.2831853*z2+T*(3.+9.*z1.yx)); vec2 ds=h-s-sap*sqrt(var*hf); vec2 v2=var*(1.-hf)+uGunes.w*uGunes.w*4.+3e-4;
    float p=exp(-.5*dot(ds*ds,1./v2))/(6.2831853*sqrt(v2.x*v2.y)); float F=.02+.98*pow(1.-clamp(dot(H,V),0.,1.),5.), hy=max(H.y,.05);
    float sh=min(1.,1.6*cv/(cv+.4*sv)+.15); // komşu dalga gölgesi
    vec3 gr=uGunesI.rgb*(1.+2.6*(1.-smoothstep(.02,.10,L.y))); { vec3 uf=gok(normalize(vec3(L.x,.05,L.z)),2.); gr=mix(gr,uf*parlaklik(gr)/max(parlaklik(uf),1e-3),.72*ba); gr=mix(gr,parlaklik(gr)*vec3(1.20,.94,.70),.70*ba); } // güneş ufka inince yol göğün rengini alır
    gun=gr*smoothstep(-.02,.03,L.y)*min(F*p/(4.*hy*hy*hy*hy*max(cN,.6*sv+.02))*sh,mix(160.,26.,ba)); 
#ifndef KUPE
    if(uGokA.w>0.){ vec3 u=izd(vP+L*3000.); if(u.z>0.&&all(lessThan(abs(u.xy-.5),vec2(.5))))gun*=1.-textureLod(uYansi,u.xy,1.).a; }
#endif
    if(uGir.x>0.){ vec3 m=uDelik.xyz-vP; float b=dot(m,L); if(b>0.)gun*=smoothstep(.95,1.1,length(m-b*L)/uDelik.w); }
#ifdef HAVA
    if(ge>.02&&uGokAy.y>.01){ vec3 A=uGokAy.xyz,h2=A+V; vec2 da=-h2.xz/max(h2.y,1e-3)-s-sap*sqrt(var*hf),va=var*(1.-hf)+.0012; float pa=exp(-.5*dot(da*da,1./va))/(6.2831853*sqrt(va.x*va.y)); h2=normalize(h2); float Fa=.02+.98*pow(1.-clamp(dot(h2,V),0.,1.),5.); vec3 m=uDelik.xyz-vP; float b=dot(m,A); // ay yolu
      gun+=vec3(.72,.86,1.12)*.13*ge*min(Fa*pa/(4.*pow(max(h2.y,.1),4.)*max(cN,.08))*sh,14.)*(b>0.?smoothstep(.95,1.1,length(m-b*A)/uDelik.w):1.); }
#endif
  }
  // --- diskin suya düşen parıltısı
  if(uDiskI.r+uDiskI.g+uDiskI.b>0.){ vec3 m=uDelik.xyz-vP; float d=length(m); vec3 l=m/d,h=l+V; vec2 ds=-h.xz/max(h.y,1e-3)-s; float ap=uDelik.w*1.9/d; vec2 v2=var+ap*ap*.16; float p=exp(-.5*dot(ds*ds,1./v2))/(6.2831853*sqrt(v2.x*v2.y)); vec3 H=normalize(h); float F=.02+.98*pow(1.-clamp(dot(H,V),0.,1.),5.); gun+=mix(uDiskI.rgb,parlaklik(uDiskI.rgb)*vec3(1.25,.93,.62),.55)*pow(uDelik.w/d,2.)*min(F*p/(4.*pow(max(H.y,.1),4.)*max(cN,.05)),60.)*mix(1.,.03+.75*smoothstep(.46,.78,ip),girI); } // girdapta yalnız kabaran teller parlar
  if(IKI_DISK){ vec3 m=uDelik2.xyz-vP; float d=length(m); vec3 l=m/d,h=l+V; vec2 ds=-h.xz/max(h.y,1e-3)-s; float ap=uDelik2.w*1.9/d; vec2 v2=var+ap*ap*.16; float p=exp(-.5*dot(ds*ds,1./v2))/(6.2831853*sqrt(v2.x*v2.y)); vec3 H=normalize(h); float F=.02+.98*pow(1.-clamp(dot(H,V),0.,1.),5.); gun+=uDisk2I.rgb*pow(uDelik2.w/d,2.)*min(F*p/(4.*pow(max(H.y,.1),4.)*max(cN,.05)),60.)*mix(1.,.03+.75*smoothstep(.46,.78,ip),girI); }
  // --- su gövdesi: koyu petrol; dağılan ışık + dibi görünen sığ kesim
  vec3 ort=shIsik(uSH,vec3(0,1,0)); ort=mix(vec3(parlaklik(ort))*vec3(.86,1.,1.12),ort,.3); vec3 gI=uGunesI.rgb*max(L.y,0.)/PI*.9; float sig=1.-smoothstep(.2,4.5,kk.x);
  vec3 govde=mix(vec3(.0030,.0170,.0300),vec3(.008,.026,.028),sig*sig); govde*=mix(.75,1.25,clamp(gen,0.,1.));
  float bul=textureLod(uKopukDoku,kq*.043,2.).g; vec3 alt=govde*(ort+gI)*2.0*(.78+.44*bul)*clamp(1.+2.1*dot(s,-normalize(L.xz+1e-4)),.45,1.9)*(1.-.6*cukur);
  float ark=pow(max(dot(-V,normalize(L+vec3(0,.12,0))),0.),3.); float tepe=max(0.,duzY(vP)-uSuA.z); float kon=uGir.x*(1.-smoothstep(3.,12.,girX)); alt+=gA*mix(1.,.45,ba)*mix(vec3(.010,.036,.036),vec3(.004,.014,.016)*(.3+1.4*ip)*exp(-girX*.5),kon)*ark*smoothstep(.02,.30,tepe)*max(0.,dot(N,V))*1.4; // tepeden geçen ışık
  alt+=ge*vec3(.0005,.0032,.0085)*(.8+.5*bul); // gece de lacivert: gökten süzülen ışık
  if(girI>0.)alt+=(ort+gI)*vec3(.004,.030,.040)*girI*(.3+ip)*exp(-girX*.35)*1.4*smoothstep(.4,1.8,girX);
#ifndef KUPE
  { vec2 u2=uv+N.xz*vec2(.9,.6)*.10*min(1.,ince)/(1.+w*.12); float z=uzak(u2); if(z<w){u2=uv;z=zs;} if(z<1e8&&cukur<.05){ float yol=max(0.,(z-w)*D/w); vec3 gec=exp(-vec3(1.5,.72,.80)*yol); vec2 dip=q-V.xz*yol; float a1=texture(uSuDalga,vec3(kasUv(dip*1.7,1),1)).w,a2=texture(uSuDalga,vec3(kasUv(dip*1.3,2),2)).w; float ag=pow(clamp(1.9-a1*.75-a2*.45,0.,2.),3.5); alt=mix(alt,textureLod(uSahne,u2,0.).rgb*vec3(.38,.52,.50)*exp(-vec3(.5,.12,.2)*yol*.5)*mix(1.,.62+.62*ag,smoothstep(.05,.5,yol)*(1.-ge)),gec); } }
#endif
  vec3 renk=(alt*(1.-Fr)+yan*Fr)*mix(.66,1.,smoothstep(0.,16.,kk.y))+gun; // kıyının gölgesi
  // --- köpük
  kopuk=clamp(kopuk,0.,1.); if(kopuk>.004){ float f=girI>.02?max(kopuk*step(.02,girI),0.):0.; float kf=kopukOrt(min(kopuk,.95),kq); f=max(f*girI,kf); f=min(f,.93)*mix(1.,(.30+.70*smoothstep(.7,2.4,girX))*mix(1.,.70,smoothstep(14.,80.,uDelik.w)),step(.02,girI)); float ay=max(dot(N,L),0.)*.6+max(L.y,0.)*.4; if(girI>.02)ay*=.45+1.1*smoothstep(.15,.65,ip); vec3 kr=((ort+ge*vec3(.010,.015,.024)+uDiskI.rgb*(.05*ge*exp(-girX*.5)))*mix(1.05,.55+.9*ip,step(.02,girI))+mix(vec3(parlaklik(uGunesI.rgb)),gA,.55)*vec3(.92,.96,1.04)*ay/PI)*vec3(.80,.86,.90); if(IKI_DISK)kr+=uDisk2I.rgb*.05*ge*exp(-girX2*.5); if(uOrt.x>0.)kr+=uOrt.x*(uDiskI.rgb*.050/(1.+.30*kare1(length(vQ-uDelik.xz)/uDelik.w))+uDisk2I.rgb*.060/(1.+.30*min(girX2*girX2,1e4)))*(.25+1.4*ip); if(dlK>0.)kr+=dalgaIsi(vQ)*dlK*dlT*(.05+.30*max(0.,dot(N,normalize(vec3(uDalga.x-vP.x,760.,uDalga.y-vP.z)))))+vec3(.62,.84,1.12)*dlK*.34*exp(-max(dlS,0.)*10.)*step(-.03,dlS); renk=mix(renk,kr,f); }
  if(dlK>0.)renk+=vec3(.50,.74,1.10)*dlK*exp(-dlS*dlS*900.)*.05;
  // --- hava pusu
#ifdef HAVA
  renk=suHava(renk,GOZ,vP);
#else
  if(uPus.w>0.){ float t=1.-exp(-D*uPus.w); vec3 yh=normalize(vec3(-V.x,.02,-V.z)); renk=mix(renk,gok(yh,min(3.,uGokA.x))*uPus.rgb,t); }
#endif
#ifdef KUPE
  o0=vec4(renk,1./max(D,1e-4));
#else
  if(uHata.z>.5)renk=N.xzy*.5+.5; o0=vec4(renk,w); // alfa: bakış uzaklığı
#ifdef HIZ
  // hız: akıntıyla, girdapta akış çizgileri boyunca taşınan yüzeyin önceki karedeki yeri
  float dT=uZaman.x-uZaman.y; vec3 pe=vP; pe.y=duzY(vP); if(DALGALI)pe.y+=dalgaOnce(vP.xz); pe.xz-=uSuA.xy*dT*(1.-girI);
  if(girI>0.&&uOrt.x<=0.){ vec2 d=vQ-uDelik.xz; float c=.119*dT; pe.xz+=(don(-SAR*c)*d*exp(c)*uDelikE.w/uDelik.w+uDelikE.xz-uDelik.xz-d)*girI; }
  { vec2 d=pe.xz-uKamE.xz; pe.y-=dot(d,d)*uAyar.w; } vec4 a=uGI0*vec4(vP,1.),b=uGIe*vec4(pe,1.); o1=vec4((a.xy/a.w-b.xy/b.w)*.5,0.,1.);
#endif
#endif
}`;
// Girdap deniz dibinin altına iner: dibin derinliği silinir ki çukur görünsün
const DIP_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <su>
in vec2 vUv; out vec4 o; uniform sampler2D uDerin;
void main(){ float d=texelFetch(uDerin,ivec2(gl_FragCoord.xy),0).r; if(dogrusal(d)>1e8)discard; vec3 p=dunyaKonum(vUv,d); if(duzY(p)>uSuA.z-.3||((uGir.z<=.02||length(p.xz-uDelik.xz)>15.*uDelik.w)&&(uGir2.z<=.02||length(p.xz-uDelik2.xz)>15.*uDelik2.w)&&(uOrt.x<=.02||length(p.xz-uCift.xz)>3.6*uOrt.y))||kiyi(p.xz).y<-karaIci())discard; o=vec4(0);
#ifdef TERS_Z
  gl_FragDepth=0.;
#else
  gl_FragDepth=1.;
#endif
}`;

// --- Su kordonu: burularak yükselen saydam ip -------------------------------------------------
parca('kordon', /* glsl */`
uniform vec4 uKor; // taban y, tepe y (koni ucu), kalınlık çarpanı, dönme evresi
// s: 0 taban .. 1 deliğin kıyısı. Eksen: önce sarmal salınan dik ip, sonra deliğin çevresine dolanır
vec3 korEksen(float s){ float R=uDelik.w; const float S1=.42; vec3 C=uDelik.xyz; float ust=C.y-2.05*R;
  if(s<S1){ float q=s/S1,y=mix(uKor.x,ust,q),u=q*6.5+uKor.w*.55; float qt=clamp((uKor.y-uKor.x)/max(ust-uKor.x,.1),0.,.6); float g=R*.26*smoothstep(qt*.95,qt+.42,q)*(1.-smoothstep(.72,1.,q)); return vec3(C.x+g*cos(u),y,C.z+g*sin(u)); }
  float q=(s-S1)/(1.-S1); vec3 e=normalize(uDisk.xyz+vec3(0,1e-3,0)); e*=e.y<0.?-1.:1.; float a=q*6.4+.8,fi=1.5708*smoothstep(0.,.62,q); vec3 h=vec3(cos(a),0,sin(a)); h.y=clamp(-dot(h.xz,e.xz)/max(e.y,.3),-1.6,1.6);
  vec3 d=normalize(vec3(0,-1,0)*cos(fi)+normalize(h)*sin(fi)); return C+d*R*mix(2.05,1.02,smoothstep(0.,1.,q)); }
float korKalin(float s){ float R=uDelik.w,ys=(uKor.y-uKor.x)/max(uDelik.y-2.05*R-uKor.x,.1)*.42; float q=max(0.,(s-ys)/(1.-ys)); 
  return R*uKor.z*(.150*exp(-max(0.,s-ys*.6)*16.)+.098*(1.-.35*smoothstep(0.,.5,q))*mix(1.,.16,smoothstep(.45,1.,s))); }
float ysK(){ return (uKor.y-uKor.x)/max(uDelik.y-2.05*uDelik.w-uKor.x,.1)*.42; } // koni ucunun s'i
vec3 korYuz(float s,float a,float tel){ float e=.004; vec3 c=korEksen(s),t=normalize(korEksen(min(s+e,1.))-korEksen(max(s-e,0.))); vec3 x=normalize(cross(t,vec3(.31,.02,.95))),y=cross(t,x);
  float k=korKalin(s),f=tel*2.0944+s*62.-uKor.w*1.7, ac=smoothstep(-.02,.12,s-ysK())*mix(.62,1.25,.5+.5*sin(s*24.-uKor.w*.9+1.))*(1.+.35*sin(tel*2.+s*9.)); // üç tel, açılıp kapanan örgü
  float r=k*(tel<.5?.74:tel<1.5?.60:.48)*(1.+.24*sin(s*105.-uKor.w*4.+tel*2.)+.12*sin(s*231.-uKor.w*7.+tel*4.)), b=a-s*40.+uKor.w*2.+tel; r*=1.+.17*cos(2.*b)+.07*cos(5.*b+s*80.-uKor.w*5.);
  return c+(x*cos(f)+y*sin(f))*k*ac+(x*cos(a)+y*sin(a))*r; }
`);
const KOR_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <kordon>
uniform ivec2 uBoy; out vec3 vP; out vec3 vN; out vec2 vS; out float vR;
void main(){ int i=gl_VertexID%uBoy.x,j=gl_VertexID/uBoy.x; float a=6.2831853*float(i)/float(uBoy.x-1),s=float(j)/float(uBoy.y-1); float tl=float(gl_InstanceID); vec3 p=korYuz(s,a,tl); float s2=min(s+.0012,1.),s0=max(s-.0012,0.); 
  vec3 n=cross(korYuz(s,a+.02,tl)-korYuz(s,a-.02,tl),korYuz(s2,a,tl)-korYuz(s0,a,tl)); vP=p; vN=n; vS=vec2(a+tl*1.7,s+tl*.013); vR=korKalin(s)*.65; gl_Position=uGI*vec4(p,1.); }`;
const KOR_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <su>
#include <kordon>
in vec3 vP,vN; in vec2 vS; in float vR; layout(location=0) out vec4 o0;
#ifdef HIZ
layout(location=1) out vec4 o1;
#endif
uniform sampler2D uSahne,uDerin; uniform samplerCube uGokKup; uniform vec4 uGokA;
vec3 bak(vec3 p,vec3 r,float D){ // kırılan ışının gördüğü: sahne kopyası, yoksa gök; ufkun altında deniz
  if(r.y<-.01){ float t=(uSuA.z-p.y)/r.y; vec3 y=r; y.y=-y.y; float F=.03+.6*pow(1.-min(1.,-r.y),4.); return min(textureLod(uGokKup,normalize(y+vec3(0,.12,0)),2.).rgb,vec3(20.))*uGokA.y*F+vec3(.008,.035,.042)*shIsik(uSH,vec3(0,1,0)); }
  vec3 c=textureLod(uGokKup,r,0.).rgb*uGokA.y; vec4 q=uGI*vec4(p+r*max(D*1.5,30.),1.); vec2 u=q.xy/q.w*.5+.5; vec2 k=smoothstep(vec2(.5),vec2(.42),abs(u-.5)); float e=q.w>0.?k.x*k.y:0.; if(e>0.){ vec3 a=min(textureLod(uSahne,u,0.).rgb,vec3(14.)); c=mix(c,a,e); } return c; }
void main(){ vec2 uv=gl_FragCoord.xy*uEkran.zw; if(dogrusal(textureLod(uDerin,uv,0.).r)<1./gl_FragCoord.w)discard; vec3 K=vP-uKam.xyz; float D=length(K); vec3 V=-K/D,N=normalize(vN); if(dot(N,V)<0.)N=-N;
  float ak=uKor.w; vec2 tq=vec2(vS.x/6.2831853,vS.y); vec4 a=texture(uKopukDoku,vec2(tq.x*2.+tq.y*4.,tq.y*3.-ak*.07)),b=texture(uKopukDoku,vec2(tq.x*4.+tq.y*9.,tq.y*9.-ak*.16)),c=texture(uKopukDoku,vec2(tq.x*7.+tq.y*16.,tq.y*30.-ak*.35)); // yukarı akan pürüz
  vec3 t,bt; taban(N,t,bt); N=normalize(N+(t*(a.g+b.a*.7-.85)+bt*(b.g+c.a*.5-.75))*.42); float nv=max(dot(N,V),.03); 
  vec3 r=reflect(-V,N); float F=.02+.98*pow(1.-nv,5.); vec3 yan=textureLod(uGokKup,r,1.).rgb*uGokA.y; if(r.y<0.)yan=bak(vP,r,D);
  // silindir mercek: giriş kırılması, karşı yüzden çıkış; renk ayrışması için üç ışın
  float yol=2.*vR*nv; vec3 kir; for(int i=0;i<3;i++){ float e=1.320+float(i)*.014; vec3 r1=refract(-V,N,1./e),n2=normalize(N-2.*dot(N,r1)*r1); vec3 r2=refract(r1,-n2*sign(dot(n2,r1)),e); if(dot(r2,r2)<.1)r2=reflect(r1,n2); kir[i]=bak(vP,normalize(r2),D)[i]; }
  vec3 ort=shIsik(uSH,vec3(0,1,0)); float opt=yol/max(uDelik.w*.16,.01); kir*=exp(-vec3(.40,.13,.10)*opt); kir+=vec3(.010,.032,.038)*(ort+uGunesI.rgb*.08)*opt*.7;
  float ic=pow(max(dot(-V,uGunes.xyz),0.),5.); kir+=uGunesI.rgb*vec3(.20,.29,.27)*ic*(1.-nv)*.55; // arkadan gelen güneş
  vec3 H=normalize(uGunes.xyz+V); float nh=max(dot(N,H),0.); vec3 gun=uGunesI.rgb*min(D_ggx(nh,.035)*.012+D_ggx(nh,.16)*.03,6.);
  if(uDiskI.r>0.){ vec3 l=normalize(uDelik.xyz-vP),h=normalize(l+V); gun+=uDiskI.rgb*pow(uDelik.w/max(length(uDelik.xyz-vP),uDelik.w),2.)*(D_ggx(max(dot(N,h),0.),.12)*.05+.05*pow(1.-nv,2.)); }
  vec3 renk=mix(kir,yan,F)+gun; float kp=smoothstep(.60,.80,b.r*.5+c.r*.3+a.g*.35)*.55; kp=max(kp,smoothstep(.10,-.02,vS.y-ysK())*smoothstep(.25,.6,b.r*.5+c.r*.35+a.g*.3)); kp*=mix(1.,.5,smoothstep(.1,.5,vS.y)); renk=mix(renk,(ort+uGunesI.rgb*(.2+.8*max(dot(N,uGunes.xyz),0.))/PI)*.8,kp); 
  o0=vec4(renk,1./gl_FragCoord.w); // alfa: bakış uzaklığı
#ifdef HIZ
  vec4 q=uGI0*vec4(vP,1.),z=uGIe*vec4(vP,1.); o1=vec4((q.xy/q.w-z.xy/z.w)*.5,0.,1.);
#endif
}`;

// --- Serpinti: koniden kopup sarmal çizerek deliğe çıkan ve yanlara savrulan damlalar ------------
const DAM_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <su>
uniform vec4 uDam; // sayı, evre (s), güç, koni ucu y
uniform float uKim; // 1: ikinci delik
vec4 DL,GR;
out vec2 vU; out vec4 vC; out float vTip;
vec3 yol(float i,float f,vec4 z,vec4 y){ float R=DL.w; vec3 C=DL.xyz;
  if(z.x<.74){ float x0=mix(.07,1.7,z.y*z.y),x=x0*mix(1.,.30,smoothstep(0.,.75,f)); float a=6.2831853*z.z-SAR*log(max(x,.02))+GR.w*.4+f*(3.+3.*y.x); float yb=uSuA.z+delikYarG(x0,GR,DL.w),yu=C.y-R*.55; float e=f*f*(1.6-.6*f); vec3 p=vec3(C.x+x*R*cos(a),mix(yb,yu,e),C.z+x*R*sin(a)); 
    vec3 m=p-C; float l=length(m)/R; float s=smoothstep(2.4,1.2,l); p=C+normalize(m+vec3(cos(a),0,sin(a))*s*R*1.1)*max(l,1.02)*R; return p; }
  float a=6.2831853*z.z+GR.w*.4,v=R*(.5+1.6*y.x),t=f; float r=R*.12+v*t*.75; return vec3(C.x+r*cos(a+t*1.2),uDam.w+R*(1.9*y.y*t-2.6*t*t)-R*.1,C.z+r*sin(a+t*1.2)); }
void main(){ DL=uKim>.5?uDelik2:uDelik; GR=uKim>.5?uGir2:uGir; vec3 dIs=uKim>.5?uDisk2I.rgb:uDiskI.rgb; int id=gl_VertexID/6,k=gl_VertexID%6; float i=float(id); vec4 z=vec4(h22(vec2(i,1.3)),h22(vec2(i,7.7))),y=vec4(h22(vec2(i,3.1)),h22(vec2(i,9.4))); float sr=mix(2.4,5.2,z.w); float f=fract(uDam.y/sr+y.z);
  vec3 p=yol(i,f,z,y),p2=yol(i,min(f+.012,1.),z,y); vec2 c=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); 
  float R=DL.w,b=R*mix(.0035,.021,pow(y.w,5.)); vec4 q=uGI*vec4(p,1.),q2=uGI*vec4(p2,1.); float pk=b/max(q.w,1e-3)/uKamE.w*uEkran.y*.5; float al=min(1.,pk*pk/.6+.08); float bp=max(pk,.85);
  bool sis=y.w>.965&&z.x<.74; if(sis){ bp=R*(.12+.16*z.w)/max(q.w,1e-3)/uKamE.w*uEkran.y*.5; al=.035; }
  vec2 h=(q2.xy/q2.w-q.xy/q.w)*uEkran.xy*.5; float hb=length(h); vec2 e=hb>1e-3?h/hb:vec2(0,1); float uz=sis?1.:clamp(1.+hb*.10/bp,1.,3.5); vec2 o=(e*c.y*uz+vec2(-e.y,e.x)*c.x)*bp;
  al*=smoothstep(0.,.06,f)*(1.-smoothstep(.90,1.,f))*uDam.z; al*=smoothstep(1.03,1.45,length(p-DL.xyz)/R); if(q.w<uKam.w*2.||p.y<uSuA.z-R)al=0.; q.xy+=o*2.*uEkran.zw*q.w; gl_Position=al>0.?q:vec4(2,2,2,1); vU=c; vTip=sis?1.:0.;
  vec3 V=normalize(uKam.xyz-p); float ark=max(dot(-V,uGunes.xyz),0.); vec3 r=(shIsik(uSH,vec3(0,1,0))*.75+uGunesI.rgb*(.07+.9*pow(ark,10.)+.12*ark*ark)); if(dIs.r>0.)r+=dIs*.05*pow(R/max(length(DL.xyz-p),R),2.); vC=vec4(r,al); }`;
const DAM_FS = /* glsl */`
#include <Kare>
#include <derinlik>
in vec2 vU; in vec4 vC; in float vTip; layout(location=0) out vec4 o0; uniform sampler2D uDerin;
void main(){ float r=dot(vU,vU); if(r>1.)discard; if(dogrusal(texelFetch(uDerin,ivec2(gl_FragCoord.xy),0).r)<1./gl_FragCoord.w)discard; float a=vTip>.5?(1.-r)*(1.-r):smoothstep(1.,.35,r); a*=vC.a; float ic=vTip>.5?1.:.55+.9*smoothstep(.5,.0,length(vU-vec2(-.25,.35))); o0=vec4(vC.rgb*ic*a,a); }`;

// Yansı kaynağı: yarı boy, opak ve suyun üstündeki pikseller (önçarpımlı); mip ile yumuşar
const YAN_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <dalgaIsik>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne,uDerin; uniform float uSuY;
void main(){ vec4 t=vec4(0); vec2 e=uEkran.zw*.5; for(int i=0;i<4;i++){ vec2 u=vUv+e*vec2((i&1)==1?1.:-1.,i>1?1.:-1.); float d=textureLod(uDerin,u,0.).r; if(dogrusal(d)<1e8){ vec3 p=dunyaKonum(u,d); vec2 k=p.xz-uKam.xz; if(p.y+dot(k,k)*uAyar.w-(dalgaVar()?dalgaHal(p.xz).x:0.)>uSuY-.06){ vec3 c=min(textureLod(uSahne,u,0.).rgb,vec3(400.)); t+=vec4(c,1.); } } } o=t*.25; }`;

// Pişen doku (karo, 512): r köpük ağı, g yumuşak gürültü, b ince kabarcık, a ikinci gürültü
const DOK_FS = /* glsl */`
#include <ortak>
in vec2 vUv; out vec4 o;
float g(vec2 p,float n,float t){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); vec2 a=mod(i,n)+t,b=mod(i+1.,n)+t; return mix(mix(h12(a),h12(vec2(b.x,a.y)),f.x),mix(h12(vec2(a.x,b.y)),h12(b),f.x),f.y); }
float fb(vec2 u,float n,float t){ float s=0.,a=.5,w=0.; for(int i=0;i<6;i++){ s+=a*g(u*n,n,t+float(i)*13.); w+=a; a*=.55; n*=2.; } return s/w; }
vec2 hu(vec2 u,float n,float t){ vec2 p=u*n,i=floor(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=i+vec2(x,y); vec2 q=c+.12+.76*h22(mod(c,n)+t)-p; float d=dot(q,q); if(d<a){b=a;a=d;}else if(d<b)b=d; } return sqrt(vec2(a,b)); }
void main(){ vec2 k=vec2(fb(vUv,4.,3.),fb(vUv,4.,51.))-.5; vec2 u=vUv+k*.11; vec2 a=hu(u,7.,5.),b=hu(u+k*.03,17.,9.),c=hu(vUv,61.,4.); float ag=1.-smoothstep(.0,.34,a.y-a.x),ag2=1.-smoothstep(.0,.42,b.y-b.x); float n=fb(vUv+k*.05,5.,20.),n2=fb(vUv,3.,90.);
  float r=clamp(.62*ag*smoothstep(.3,.62,n)+.45*ag2*smoothstep(.36,.6,n2)+.55*smoothstep(.45,.80,fb(vUv,9.,33.))+.1*(1.-c.x),0.,1.); o=vec4(r,clamp((n-.5)*1.7+.5,0.,1.),clamp(1.-c.x*1.3,0.,1.),clamp((fb(vUv+k*.04,8.,70.)-.5)*1.7+.5,0.,1.)); }`;
// Vapur izi haritası: r köpük, g çalkantı, ba eğim (Kelvin kolları). Teknenin o anki yeri, yönü ve hızından kapalı işlev
const IZ_FS = /* glsl */`
#include <ortak>
in vec2 vUv; out vec4 o; uniform vec4 uKutu,uTek[8],uTek2[8]; uniform int uSayi; uniform float uT; uniform sampler2D uKopukDoku;
void main(){ vec2 p=uKutu.xy+vUv*uKutu.zw; o=vec4(0); vec4 n=texture(uKopukDoku,p*.021),m=texture(uKopukDoku,p*.093+.3);
  for(int i=0;i<uSayi;i++){ vec4 t=uTek[i]; vec2 e=t.zw,q=p-t.xy; float U=uTek2[i].x,L=uTek2[i].y,B=uTek2[i].z,g=uTek2[i].w; if(U<.2)continue; vec2 f=vec2(-e.y,e.x); float x=-dot(q,e),y=dot(q,f),ay=abs(y); // x: kıçtan geriye
    float xk=x-L*.46,yas=xk/U; float en=B*.42+.55*sqrt(max(xk,0.)*B*.16); float ser=smoothstep(-1.,1.5,xk)*(1.-smoothstep(en*.6,en*1.15,ay+(n.g-.5)*en*.7));
    o.r+=g*ser*(.95*exp(-max(yas,0.)/5.)+.52*exp(-max(yas,0.)/34.))*(.55+.9*m.r); o.g=max(o.g,g*ser*exp(-max(yas,0.)/55.));
    float bx=x+L*.5; float bas=smoothstep(0.,2.,bx)*exp(-max(bx,0.)/(L*.5)); o.r+=g*bas*.8*smoothstep(1.3+bx*.05,0.,abs(ay-(B*.5*min(1.,bx/(L*.3))+bx*.12)))*(.4+m.r); // baş dalgası
    float k0=9.81/(U*U),kol=bx*.3535,w=1.+.9*pow(max(bx,0.)/k0,.3333)*.6; float bp=max(bx,0.),zarf=smoothstep(0.,4.,bx)*exp(-min(kare1((ay-kol)/w),60.))*pow(1.+bp*k0*.15,-.45)*exp(-bp/(U*70.)); vec2 kd=vec2(.816,.577)*k0*1.5; float fz=bx*kd.x+ay*kd.y; 
    float a=min(.12*U*U/9.81,.55)*g; vec2 s=vec2(kd.x,kd.y*sign(y))*a*cos(fz)*zarf; float ic=smoothstep(kol,kol*.6,ay)*smoothstep(4.,14.,bx)*pow(1.+max(bx,0.)*k0*.2,-.6); s.x+=k0*a*.5*cos(bx*k0)*ic; o.ba+=-e*s.x+f*s.y; o.r+=g*.45*zarf*smoothstep(.6,1.,sin(fz))*exp(-bp/(U*9.)); } o.r=min(o.r,1.); }`;
export { IZ_FS, SU_VS, SU_KUP_VS, DIP_FS, SU_FS, KOR_VS, KOR_FS, DAM_VS, DAM_FS, YAN_FS, DOK_FS };
