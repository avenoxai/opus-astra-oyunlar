// Birleşme dalgası şehirden geçerken: ışıkların patlayıp kararması, yerin eğimi, cephe sırtının parlaması, sokaklardan kalkan toz.
// Hepsi uDalga/uDalga2 (yani T) ile kapalı işlev; dalga yokken ilk satırda döner. Kullanan gölgelendirici önce Kare ve ortak parçalarını almalı.
import { parca } from '../cekirdek/gl.js';
parca('dalgaIsik', /* glsl */`
#include <dalga>
bool dalgaVar(){return uDalga.z>=0.||uCift.w>0.;} // birleşme halkası ya da ondan önceki sarmal dalgacık
// cepheden beri süre (sn; önündeyken eksi). Dalga yokken -9
float dalgaYas(vec2 x){return uDalga.z<0.?-9.:(uDalga.z-length(x-uDalga.xy))/uDalga2.w;}
// yer yükselmesinin eğimi (dh/dx, dh/dz): dalgaHal ile aynı biçimin türevi
vec2 dalgaEgim(vec2 x){if(uDalga.z<0.)return vec2(0);vec2 r=x-uDalga.xy;float u=max(length(r),1.),L=uDalga2.x,k=(u-uDalga.z)/L,f;if(k>0.)f=-44.4*k*exp(-min(k*k*22.2,60.));else{float a=6.2832*k;f=exp(k*.87)*((cos(a)+.22*cos(2.*a))*.87-6.2832*(sin(a)+.44*sin(2.*a)))/1.22;}return r/u*(uDalga.w*f/L*smoothstep(0.,1.2*L,u));}
// önceki karedeki yükselme: hız tamponu için (cephe bir karede ~25 m yürür)
float dalgaOnce(vec2 x){if(uDalga.z<0.)return dalgaHal(x).x;float g=uDalga2.w*(uZaman.x-uZaman.y);return dalgaHal(uDalga.xy+(x-uDalga.xy)*(1.+g/max(length(x-uDalga.xy),1.))).x;}
// yerEgri'nin aynısı, yükselmesi hazır verilen: şimdiki ve önceki kare için dalga birer kez hesaplanır
vec3 dalgaEgri(vec3 p,float h){vec2 d=p.xz-uKam.xz;p.y+=h-dot(d,d)*uAyar.w;return p;}
// mahalle: kıvrılmış hücre; aynı mahallenin ışıkları birlikte kesilir, birlikte gelir
vec2 dalgaMah(vec2 x){vec2 q=x+vec2(sin(x.y*.0131+x.x*.0047),sin(x.x*.0117-x.y*.0053))*70.;q=vec2(.891*q.x+.454*q.y,.891*q.y-.454*q.x);return floor(q/vec2(300.,230.))+.5;}
// Bir ışığın hâli. x: yer, z: ışığın kendi tohumu 0..1 -> x: çarpan, y: renk (artı: aşırı gerilimde mavi-ak, eksi: sönerken kızıl)
vec2 dalgaGuc(vec2 x,float z){if(uDalga.z<0.){float y=uCift.w>0.?dalgaHal(x).y:0.;return vec2(1.+2.1*y,y*.55);}float K=min(uDalga2.y,1.),s=dalgaYas(x);if(K<=0.||s<-.35||s>2.7)return vec2(1,0);
 vec2 id=dalgaMah(x);float m=h12(id),m2=h12(id+37.),t0=.05+.10*m2+.04*z,t1=.50+.50*m,t2=t1+.26+.26*z,p=s<0.?exp(-s*s*24.)*(.62+.38*step(.42,h12(vec2(floor(uZaman.x*27.+z*9.),z*5.)))):exp(-s*s*150.);
 float a=s<t0?1.:s<t1?mix(1.,.02,smoothstep(t0,t0+.07,s)):s<t2?step(h12(vec2(floor(uZaman.x*21.+z*13.),z*7.+m)),.10+.80*(s-t1)/(t2-t1))*(.35+.75*z)+.02:1.+.5*exp(-(s-t2)*6.);
 return vec2(mix(1.,a,K)*(1.+6.4*K*p),K*(p*(s<0.?.40:1.)-1.1*smoothstep(t0-.06,t0+.02,s)*(1.-smoothstep(t0+.03,t0+.20,s))));}
vec3 dalgaRenk(vec3 c,float y){float l=dot(c,vec3(.34,.50,.16));return y>0.?mix(c,l*vec3(.90,1.02,1.26),min(y,1.)*.62):mix(c,l*vec3(1.7,.50,.12),min(-y,1.)*.7);}
// birleşen deliğin ardıl ışığı: cephenin içe bakan yüzünü yalar (renk; uzaklıkla ve zamanla söner)
vec3 dalgaIsi(vec2 x){float t=uDalga2.z,u=length(x-uDalga.xy);return mix(vec3(.80,.74,.72),vec3(.64,.86,1.26),exp(-t*.35))*(2.6*exp(-t*1.15)+.62)*min(uDalga2.y,1.)/(1.+u*u*7e-8);}
// Cephenin ışığı: önü bıçak gibi, arkası sönen bir kuyruk. s: cepheden beri süre (sn)
vec3 dalgaCizgi(float s){float a=s<0.?exp(-s*s*9000.):.70*exp(-s*s*1600.)+.30*exp(-s*13.);return mix(vec3(1.05,.62,.34),vec3(.58,.80,1.16),exp(-max(s,0.)*9.))*a;}
// Yüzeye uygula. x: dinlenme yeri, h: yerden yükseklik, z: ışık tohumu
void dalgaYuz(vec3 P,vec2 x,float h,float z,float ortam,inout vec3 N,inout vec3 alb,inout vec3 isik){
 if(uDalga.z<0.){vec2 g=dalgaGuc(x,z);isik=dalgaRenk(isik*g.x,g.y);return;}float s=dalgaYas(x);if(s<-.6||s>4.5)return;vec2 g=dalgaGuc(x,z),e=dalgaEgim(x);isik=dalgaRenk(isik*g.x,g.y);
 vec3 l=normalize(vec3(uDalga.x-P.x,760.-P.y,uDalga.y-P.z)),N0=N;N=normalize(vec3(N.x-e.x*N.y,N.y,N.z-e.y*N.y));vec3 L=dalgaIsi(x);
 isik+=mix(vec3(dot(alb,vec3(.333))),alb,.45)*L*max(0.,dot(N,l)-max(0.,dot(N0,l)))*1.8; /* yalnız dalganın eklediği eğim: dalga yokken sıfır */
 float K=min(uDalga2.y,1.);vec3 c=vec3(0);if(s>-.035&&s<.45){c=dalgaCizgi(s)*K;float n=smoothstep(.22,.80,gur(x*.0062)*.55+gur(x*.021)*.45);isik+=(alb*1.5+.02)*c*(.25+1.2*n);}
 /* toz: cephenin dibinden dışa doğru savrulur, ışığını cepheden alır, çabuk seyrelir */
 float d=smoothstep(0.,.07,s)*exp(-max(s,0.)*3.6)*K;if(d>.03){vec2 r=x-uDalga.xy;float u=length(r),th=atan(r.y,r.x),b=gur(vec2(th*46.+3.,u*.0042-s*1.2))*.50+gur(vec2(th*121.,u*.010-s*2.))*.30+gur(x*.043)*.20;float v=max(normalize(uKam.xyz-P).y,.12),dl=exp(-max(h,0.)/(22.+50.*s));
  float a=1.-exp(-d*(.05+1.5*smoothstep(.42,.78,b))*dl*.40/v);isik=mix(isik,vec3(.40,.37,.35)*(vec3(ortam)*vec3(.7,.8,1.1)*.45+L*.012+c*.62)+isik*.45,a);alb*=1.-a;}}
`);
