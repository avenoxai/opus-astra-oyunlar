// Kare bloğu: bütün gölgelendiricilerin ortak sabitleri. Kullanım: const K = kareKur(G); K.ata('uKam',[...]); K.yukle();
// GLSL'de `#include <Kare>` (blok) ve `#include <ortak>` (gürültü, derinlik, G-tamponu, ışık fonksiyonları).
import { parca } from './gl.js';
export const KARE = [
  ['uG', 'mat4'],       // görüş matrisi
  ['uI', 'mat4'],       // izdüşüm (TAA titreşimli)
  ['uGI', 'mat4'],      // izdüşüm*görüş (titreşimli) -> gl_Position
  ['uGIt', 'mat4'],     // uGI tersi
  ['uGI0', 'mat4'],     // titreşimsiz şimdiki
  ['uGIe', 'mat4'],     // titreşimsiz önceki kare
  ['uKam', 'vec4'],     // kamera konumu, w: yakın düzlem
  ['uKamE', 'vec4'],    // önceki kare kamera konumu, w: tan(fov/2)
  ['uEkran', 'vec4'],   // w, h, 1/w, 1/h
  ['uZaman', 'vec4'],   // T (oyun saati), önceki karedeki T, gerçek saniye, kare no
  ['uGunes', 'vec4'],   // güneşe doğru yön, w: açısal yarıçap (rad)
  ['uGunesI', 'vec4'],  // güneş ışığı (doğrusal HDR), w: gece oranı 0..1
  ['uDelik', 'vec4'],   // delik merkezi, w: R (görünen yarıçap)
  ['uDelikE', 'vec4'],  // önceki karede
  ['uDisk', 'vec4'],    // disk ekseni (birim), w: disk gücü 0..1
  ['uDiskI', 'vec4'],   // diskin çevreye verdiği ışık (renk*şiddet, R=1 uzaklıkta), w: beslenme parlaması 0..1
  ['uSH', 'vec4', 9],   // ortam ışığı, küresel harmonik (irradiance / pi)
  ['uGolgeM', 'mat4', 4], // dünya -> gölge kaskadı (xy 0..1, z 0..1)
  ['uGolgeB', 'vec4', 4], // kaskad: dünya yarıçapı, metre/teksel, derinlik aralığı (m), etkin mi
  ['uRuzgar', 'vec4'],  // rüzgar yönü xz (birim), hız m/s, esinti 0..1
  ['uAyar', 'vec4'],    // kalite: x gölge örneği, y ayrıntı 0..1, z ıslaklık, w yer eğriliği 1/(2·yarıçap)
  ['uDelik2', 'vec4'],  // ikinci delik: merkez, w: R (0: yok). Birleştikten sonra uDelik ile aynı
  ['uDelik2E', 'vec4'], // önceki karede
  ['uDisk2', 'vec4'],   // ikinci diskin ekseni, w: gücü
  ['uDisk2I', 'vec4'],  // ikinci diskin çevreye verdiği ışık, w: beslenme parlaması
  ['uCift', 'vec4'],    // iki deliğin ortak merkezi, w: sarmal ağırlığı 0..1 (0: ayrı dolaşıyorlar)
  ['uCift2', 'vec4'],   // x: ara uzaklık (m), y: açı (rad), z: açısal hız (rad/s), w: birleşmeye kalan süre (sn; birleşince eksi)
  ['uDalga', 'vec4'],   // birleşme dalgası: merkez x, z, cephe yarıçapı (m; <0: yok), tepe yüksekliği (m)
  ['uDalga2', 'vec4'],  // x: dalga boyu (m), y: ışık patlaması gücü, z: birleşmeden beri geçen süre (sn), w: cephe hızı (m/sn)
];
// büyük ölçekte yer yuvarlaklaşır (uAyar.w=0 iken düz); köşe gölgelendiricide son konuma uygulanır
// Birleşme dalgası (iki delik birleşince bütün şehirden geçen halka). dalgaHal(xz): x: yer yükselmesi (m), y: cephe parıltısı 0..1, z: cephe geçtikten beri süre (sn; önündeyken eksi)
parca('dalga', `#ifndef DALGA_VAR
#define DALGA_VAR
vec3 dalgaHal(vec2 x){ if(uDalga.z<0.){ if(uCift.w<=0.||uCift2.w<=.02)return vec3(0,0,-1); /* birleşmeden önce: dönen iki deliğin yaydığı alçak, iki kollu dalga. Evre geciken zamandan (a~tau^1/4), hızlandıkça sıkışır; son anda durulur */
  vec2 d=x-uCift.xz+.01,a=uDelik2.xz-uDelik.xz,b=uDelik2E.xz-uDelikE.xz; float r=length(d),t=uCift2.w,s=t+max(0.,r-.5*uCift2.x)/1450.,g=uCift2.z<0.||(b.x*a.y-b.y*a.x)*(uZaman.x-uZaman.y)<0.?-1.:1.,c=cos(2.*(atan(d.y,d.x)-uCift2.y+g*1.6*abs(uCift2.z)*t*(pow(s/t,.625)-1.))),w=uCift.w*smoothstep(.02,.32,t)*smoothstep(.30,1.1,r/max(uCift2.x,300.))/(1.+r/3000.);
  return vec3(10.*w*pow(s,-.25)*c,w*max(c,0.)*c*c,-1); }
 float u=length(x-uDalga.xy),d=u-uDalga.z,L=uDalga2.x,k=d/L,a=6.2832*k,h=k>0.?exp(-min(k*k*22.2,60.)):exp(k*.87)*(cos(a)+.22*cos(2.*a))/1.22; /* önü dik, tepesi sivri, arkasında sönen halkalar; türevi: sehir/dalgaIsik.js dalgaEgim */ return vec3(uDalga.w*h*smoothstep(0.,1.2*L,u),exp(-d*d/(.05*L*L)),-d/uDalga2.w); }
#endif
`);
parca('yerEgri', `#include <dalga>
vec3 yerEgri(vec3 p){vec2 d=p.xz-uKam.xz;p.y+=dalgaHal(p.xz).x;p.y-=dot(d,d)*uAyar.w;return p;}`);
parca('ortak', /* glsl */`
#define PI 3.14159265359
float kare1(float x){return x*x;}
// --- rastgele ve gürültü ---
uint kar(uint x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
float h11(float p){return float(kar(floatBitsToUint(p)))*2.3283064365387e-10;}
float h12(vec2 p){return float(kar(floatBitsToUint(p.x)^kar(floatBitsToUint(p.y))))*2.3283064365387e-10;}
float h13(vec3 p){return float(kar(floatBitsToUint(p.x)^kar(floatBitsToUint(p.y)^kar(floatBitsToUint(p.z)))))*2.3283064365387e-10;}
vec2 h22(vec2 p){uint a=kar(floatBitsToUint(p.x)^kar(floatBitsToUint(p.y)));return vec2(a,kar(a+1u))*2.3283064365387e-10;}
vec3 h33(vec3 p){uint a=kar(floatBitsToUint(p.x)^kar(floatBitsToUint(p.y)^kar(floatBitsToUint(p.z))));return vec3(a,kar(a+1u),kar(a+2u))*2.3283064365387e-10;}
float ign(vec2 px,float kareNo){px+=5.588238*mod(kareNo,64.);return fract(52.9829189*fract(dot(px,vec2(0.06711056,0.00583715))));} // iç içe gradyan gürültüsü
float gur(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);i+=.5;return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float gur(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);i+=.5;vec2 e=vec2(0,1);return mix(mix(mix(h13(i),h13(i+e.yxx),f.x),mix(h13(i+e.xyx),h13(i+e.yyx),f.x),f.y),mix(mix(h13(i+e.xxy),h13(i+e.yxy),f.x),mix(h13(i+e.xyy),h13(i+1.),f.x),f.y),f.z);}
float fbm(vec2 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*gur(p);t+=a;p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s/t;}
float fbm(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*gur(p);t+=a;p=mat3(0.,1.6,1.2,-1.6,.72,-.96,-1.2,-.96,1.28)*p+11.7;a*=.5;}return s/t;}
mat2 don(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 qdon(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
mat3 eksenDon(vec3 e,float a){float c=cos(a),s=sin(a),o=1.-c;return mat3(o*e.x*e.x+c,o*e.x*e.y+e.z*s,o*e.x*e.z-e.y*s,o*e.x*e.y-e.z*s,o*e.y*e.y+c,o*e.y*e.z+e.x*s,o*e.x*e.z+e.y*s,o*e.y*e.z-e.x*s,o*e.z*e.z+c);}
void taban(vec3 n,out vec3 t,out vec3 b){float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),c=n.x*n.y*a;t=vec3(1.+s*n.x*n.x*a,s*c,-s*n.x);b=vec3(c,s+n.y*n.y*a,-n.y);}
// --- sekizyüzlü normal ---
vec2 sekiz(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);return n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);}
vec3 sekizAc(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
// --- ışık ---
float D_ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_smith(float nv,float nl,float a){float a2=a*a;return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-5);}
vec3 F_schlick(float u,vec3 f0){float f=pow(1.-u,5.);return f+f0*(1.-f);}
vec3 ortamBRDF(vec3 f0,float puruz,float nv){vec4 r=puruz*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 k=vec2(-1.04,1.04)*a+r.zw;return f0*k.x+k.y;} // yansımanın ortam çarpanı
// Güneş/nokta ışığı: dönen değer radyans (ışık rengi ile çarpılmamış, nl dahil). f0 ve yayınım rengi ayrı.
vec3 isikla(vec3 N,vec3 V,vec3 L,vec3 yayinim,vec3 f0,float puruz){float nl=dot(N,L);if(nl<=0.)return vec3(0);vec3 H=normalize(V+L);float nv=abs(dot(N,V))+1e-4,nh=clamp(dot(N,H),0.,1.),vh=clamp(dot(V,H),0.,1.),a=max(puruz*puruz,.002);vec3 F=F_schlick(vh,f0);return((1.-F)*yayinim/PI+F*D_ggx(nh,a)*V_smith(nv,nl,a))*nl;}
vec3 shIsik(vec4 sh[9],vec3 n){return max(vec3(0),sh[0].rgb*.282095+sh[1].rgb*.488603*n.y+sh[2].rgb*.488603*n.z+sh[3].rgb*.488603*n.x+sh[4].rgb*1.092548*n.x*n.y+sh[5].rgb*1.092548*n.y*n.z+sh[6].rgb*.315392*(3.*n.z*n.z-1.)+sh[7].rgb*1.092548*n.x*n.z+sh[8].rgb*.546274*(n.x*n.x-n.y*n.y));}
float parlaklik(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`);
parca('derinlik', /* glsl */`
// Ters-Z: yakın=1, sonsuz=0 (TERS_Z). d: derinlik tamponu değeri. Dönen: kameradan ileri uzaklık (metre); gökyüzünde 1e9.
float dogrusal(float d){
#ifdef TERS_Z
  return d<=0.?1e9:uKam.w/d;
#else
  float f=1e6;return d>=1.?1e9:2.*f*uKam.w/(f+uKam.w-(d*2.-1.)*(f-uKam.w));
#endif
}
vec3 pikselYon(vec2 uv){vec4 a=uGIt*vec4(uv*2.-1.,1.,1.);return normalize(a.xyz/a.w-uKam.xyz);} // titreşimli kamera ışını
vec3 dunyaKonum(vec2 uv,float d){
#ifdef TERS_Z
  vec4 p=uGIt*vec4(uv*2.-1.,d,1.);
#else
  vec4 p=uGIt*vec4(uv*2.-1.,d*2.-1.,1.);
#endif
  return p.xyz/p.w;
}
`);
export const kareKur = (G) => G.blok('Kare', KARE);
