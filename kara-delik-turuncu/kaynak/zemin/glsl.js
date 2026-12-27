// Zeminin sökülmesi: ortak GLSL. İz haritası (derinlik dokusu, değer = T/4096): her tekselde, o tekselin AİT OLDUĞU taşa deliğin ilk değdiği an.
// Katman 0/1 yakın pay (gevşeme/kopma), 2/3 uzak pay. Her şey T'nin kapalı fonksiyonu: T geri akınca taş yerine döner.
import { parca } from '../cekirdek/gl.js';
export const HZ = 15, GEC = 0.08, YOLW = 256, YOLH = 128, AZAMI_T = 4096, RO_GEV = 2.9, RO_KOP = 2.0, BAHCE_R = 1.4, UZN = 384, UZA = 50;
parca('zeminIz', /* glsl */`
#include <Kare>
uniform highp sampler2DArray uIz;
uniform highp sampler2D uYolT,uYerY,uYerB; // yol: x,y,z,±R (eksi: yerde değil); yerY: yükseklik, kıyı; yerB: bölge no, kot payı
uniform vec4 uIzB[2];  // pay: merkez xz, yarı en (m), teksel
uniform vec4 uZemA;    // açık mı, çukur ızgarasının yarı eni, taş alanının yarıçapı (hücre), şimdiki taş kademesi
uniform vec4 uZemB;    // ızgara merkezi xz, yükseklik ızgarası: köşe sayısı, adım
float zR(vec4 q){return abs(q.w);}
vec4 yolOku(float t){float f=max(t,0.)*${HZ}.;int i=int(f);vec4 a=texelFetch(uYolT,ivec2(i&${YOLW - 1},i/${YOLW}),0),b=texelFetch(uYolT,ivec2((i+1)&${YOLW - 1},(i+1)/${YOLW}),0);float k=f-float(i);return vec4(mix(a.xyz,b.xyz,k),mix(abs(a.w),abs(b.w),k)*(a.w<0.?-1.:1.));}
float yolR(float t){int i=int(max(t,0.)*${HZ}.+.02);return abs(texelFetch(uYolT,ivec2(i&${YOLW - 1},i/${YOLW}),0).w);} // o andaki kaydın boyu (kademe seçimi buna bağlı)
vec2 izOku(vec2 x){ // gevşeme ve kopma anı; hiç değmediyse 1e9
  for(int c=0;c<2;c++){vec2 q=(x-uIzB[c].xy)/uIzB[c].z;if(max(abs(q.x),abs(q.y))<.995){ivec2 p=ivec2((q*.5+.5)*uIzB[c].w);float a=texelFetch(uIz,ivec3(p,c*2),0).r,b=texelFetch(uIz,ivec3(p,c*2+1),0).r;return vec2(a>.9999?1e9:a*${AZAMI_T}.+${GEC},b>.9999?1e9:b*${AZAMI_T}.+${GEC});}}
  return vec2(1e9);}
// --- taş düzenleri
uint zk(uint x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
float zhf(int i,int r,int s){return float(zk(uint(i)^zk((uint(r)+0x9E37U)^zk(uint(s)*0x1F1FU+7U))))*2.3283064365387e-10;}
vec4 zh4(ivec2 i,int s){uint a=zk(uint(i.x)*73856093u^zk(uint(i.y)*19349663u^uint(s+99)));return vec4(a,zk(a+1u),zk(a+2u),zk(a+3u))*2.3283064365387e-10;}
int zmd(int i,int f){return((i%f)+f)%f;}
bool bahcede(vec2 x){float s=x.x*.93969+x.y*.34202,n=x.y*.93969-x.x*.34202;return abs(s)<13.&&n>-10.4&&n<9.2;}
struct Tas{vec2 c,b;ivec2 id;};
// dokudaki örgünün aynısı (doku/tarif.js): m 0 kesme taş (2.4 m, 4x6), 1 Arnavut (2 m, 17x20)
const vec4 ZT[2]=vec4[2](vec4(4.,6.,2.4,.5),vec4(17.,20.,2.,0.)); const vec2 ZJ[2]=vec2[2](vec2(.55,6.),vec2(.46,8.));
float zdrz(int i,int r,int m){return float(i)+ZJ[m].x*(zhf(zmd(i,int(ZT[m].x)),r,int(ZJ[m].y))-.5);}
float zkay(int r,int rr,int m){return m==0?.5*float(r&1):zhf(rr,77,int(ZJ[m].y))*ZT[m].x;}
Tas tasNo(int i,int r,int m){int rr=zmd(r,int(ZT[m].y));float a=zdrz(i,rr,m),b=zdrz(i+1,rr,m),k=ZT[m].z/ZT[m].x,ky=ZT[m].z/ZT[m].y;Tas t;t.id=ivec2(i,r);t.c=vec2((.5*(a+b)-zkay(r,rr,m))*k,(float(r)+.5)*ky);t.b=vec2(.5*(b-a)*k,.5*ky);return t;}
Tas tasBul(vec2 u,int m){vec2 p=u/ZT[m].z*ZT[m].xy;int r=int(floor(p.y)),rr=zmd(r,int(ZT[m].y));float X=p.x+zkay(r,rr,m);int i=int(floor(X));if(X<zdrz(i,rr,m))i--;else if(X>=zdrz(i+1,rr,m))i++;return tasNo(i,r,m);}
// köşeleri oynatılmış dörtgenler: boşluksuz, her kademede aynı kural
vec2 zkose(ivec2 i,float s){vec4 h=zh4(i,3);return(vec2(i)+(h.xy-.5)*.62)*s;}
float zcr(vec2 a,vec2 b,vec2 x){return(b.x-a.x)*(x.y-a.y)-(b.y-a.y)*(x.x-a.x);}
ivec2 hucreBul(vec2 x,float s){ivec2 i=ivec2(floor(x/s));for(int n=0;n<4;n++){vec2 a=zkose(i,s),b=zkose(i+ivec2(1,0),s),c=zkose(i+ivec2(1,1),s),d=zkose(i+ivec2(0,1),s);if(zcr(a,b,x)<0.)i.y--;else if(zcr(b,c,x)<0.)i.x++;else if(zcr(c,d,x)<0.)i.y++;else if(zcr(d,a,x)<0.)i.x--;else break;}return i;}
vec2 hucreOrta(ivec2 i,float s){return .25*(zkose(i,s)+zkose(i+ivec2(1,0),s)+zkose(i+ivec2(1,1),s)+zkose(i+ivec2(0,1),s));}
int zSev(float R){return int(floor(log2(R*.23)));}
// --- yer
float zCr(float a,float b,float c,float d,float t){return b+.5*t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a)));}
vec4 yerKat(vec2 x){return max(abs(x.x),abs(x.y))>3100.?vec4(${UZN}.,${UZA}.,uZemB.z,0.):vec4(uZemB.zw,0.,0.);}
float yerHam(vec2 x){vec4 K=yerKat(x);vec2 g=clamp(x/K.y+K.x*.5,vec2(1.),vec2(K.x-2.01));ivec2 i=ivec2(g);vec2 f=g-vec2(i);i.y+=int(K.z);float r[4];for(int j=0;j<4;j++){vec4 v=vec4(texelFetch(uYerY,i+ivec2(-1,j-1),0).r,texelFetch(uYerY,i+ivec2(0,j-1),0).r,texelFetch(uYerY,i+ivec2(1,j-1),0).r,texelFetch(uYerY,i+ivec2(2,j-1),0).r);r[j]=zCr(v.x,v.y,v.z,v.w,f.x);}return zCr(r[0],r[1],r[2],r[3],f.y);}
float yerKiyi(vec2 x){vec4 K=yerKat(x);vec2 g=clamp(x/K.y+K.x*.5,vec2(0.),vec2(K.x-1.01));ivec2 i=ivec2(g);vec2 f=g-vec2(i);i.y+=int(K.z);return mix(mix(texelFetch(uYerY,i,0).g,texelFetch(uYerY,i+ivec2(1,0),0).g,f.x),mix(texelFetch(uYerY,i+ivec2(0,1),0).g,texelFetch(uYerY,i+ivec2(1,1),0).g,f.x),f.y);}
// bölge: 0 arazi 1 geniş Arnavut 2 sokak 3 kaldırım 4 bahçe taşı 5 rıhtım kuşağı; y: üst yüzün kotu
int yerBolge(vec2 x,out float y){float h=yerHam(x);vec2 q=(x+128.)/256.;if(min(q.x,q.y)<0.||max(q.x,q.y)>=1.){y=h;return 0;}vec4 b=texelFetch(uYerB,ivec2(q*512.),0);int n=int(b.r*255.+.5);y=n==0?h:n==4?-.02:max(0.,h)+b.g-.2;return n;}
float kiyiPay(float k){float R=uDelik.w;return smoothstep(0.,1.,(k-2.)/min(1.5+.9*R,18.+.35*R));} // çukur kıyıya doğru sığlaşır: su içeri yürümez, denizde hiç yoktur
float zAlan(vec2 x,vec2 dl,float RL){float r=RL<${BAHCE_R}&&bahcede(x)?6.2:uZemA.z*exp2(float(zSev(RL)));return 1.-smoothstep(.62,.96,length(x-dl)/r);} // gevşek taşların ayakta durduğu alan
`);
// Kazılmış yer deliğin dibinde: disk ışığının payı ortam ışığına göre sınırlanır (gece patlamaz)
parca('diskKis', /* glsl */`
float diskKis(vec3 P,vec3 N){vec3 d=uDelik.xyz-P;float u=dot(d,d),Ld=parlaklik(uDiskI.rgb)*max(0.,dot(N,d)/sqrt(u))/(u/(uDelik.w*uDelik.w)+4.),Lc=parlaklik(shIsik(uSH,vec3(0,1,0)))+parlaklik(uGunesI.rgb)*max(uGunes.y,0.)*.32,Lm=.8*Lc+.06;return(Lc+Ld*Lm/(Ld+Lm)+1e-4)/(Lc+Ld+1e-4);}
`);
// Zemin yüzeyinin kendisi (şehir ve arazi gölgelendiricileri): -1 at, 0 sağlam, 1 taşın yan yüzü, 2 uzaktaki toprak iz
parca('zeminKes', /* glsl */`
#include <ortak>
#include <zeminIz>
bool zAcik(vec2 c){vec2 z=izOku(c);if(uZaman.x>=z.y)return true;if(uZaman.x<z.x)return false;float R=yolR(z.x-${GEC});return zAlan(c,uDelik.xz,R)>0.&&(R<${BAHCE_R}&&bahcede(c)||zSev(R)>=int(uZemA.w)-1);}
int zeminKes(vec3 P,vec2 uv,vec4 dP,vec4 dU,int m,out vec3 N,out float k,out float ic){ // m: 0 örgüsüz, 1 kesme taş, 2 Arnavut
  N=vec3(0,1,0);k=1.;ic=0.;if(uZemA.x<.5)return 0;vec2 x=P.xz,c=x;mat2 J=mat2(1.);bool or_=m>0;
  if(or_){float d=dU.x*dU.w-dU.y*dU.z;if(abs(d)<1e-14)or_=false;else J=mat2(dP.xy,dP.zw)*(mat2(dU.w,-dU.y,-dU.z,dU.x)/d);}
  if(or_)c=x+J*(tasBul(uv,m-1).c-uv);
  if(!zAcik(c))return 0;
  vec2 z=izOku(c);float R0=yolR(min(z.x,z.y)-${GEC}),h=m==1?.11:m==2?.09:max(.11,.05*R0);if(R0>2.)h=max(h,.05*R0);
  vec3 d=normalize(P-uKam.xyz);d*=h/max(-d.y,.03);mat2 Ji=or_?inverse(J):J;
  for(int i=1;i<=6;i++){float t=(float(i)-.35)/6.;vec2 q=x+d.xz*t,cq=q;if(or_){vec2 u=uv+Ji*(q-x);cq=q+J*(tasBul(u,m-1).c-u);}if(!zAcik(cq)){N=normalize(vec3(-d.x,.22*h,-d.z)+vec3(h12(floor(cq*37.))-.5,0.,h12(floor(cq*53.))-.5)*.7*length(d.xz));k=mix(1.,.38,t)*(.75+.5*h12(floor(cq*31.)));ic=t;return 1;}}
  vec2 g=abs(x-uZemB.xy);if(max(g.x,g.y)<uZemA.y)return -1;return 2;}
`);
