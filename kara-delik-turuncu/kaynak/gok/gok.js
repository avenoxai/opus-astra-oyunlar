// Gökyüzü: atmosfer görünüş tablosu + bulut panoraması + yıldız + ay + güneş diski + hava perspektifi + ortam küpü.
// Dünya birimi metre; atmosfer içi hesap km. Deniz yüzeyi y=-1.6.
import { parca } from '../cekirdek/gl.js';
import '../cekirdek/kare.js';
import * as A from './atmosfer.js';
import { GURULTU3_FS, GURULTU2_FS, PANO_FS } from './bulut.js';
export { gunesIsigi, ayIsigi, gokSH, pozlama, gokOzeti, geceOrani, kazanc } from './atmosfer.js';
const LW = 192, LH = 256;
export const gokAyar = { ek: null }; // büyük ölçek: ek(o) -> { kamYukseklik, ay, ayYaricap, isikCarpan } üstüne yazar (yer eğriliği, yaklaşan Ay)
const ufukAci = h => Math.PI - Math.asin(A.RY / (A.RY + Math.max(h, 0.0005)));

const BLOK = [
  ['uGokG', 'vec4'],   // güneş yönü, w: açısal yarıçap (disk)
  ['uGokE', 'vec4'],   // atmosfer dışı güneş * kazanç, w: gece 0..1
  ['uGokH', 'vec4'],   // kamera yüksekliği km, ufuk açısı, piksel açısı (rad), T
  ['uGokP', 'vec4'],   // pano: katman A, katman B, karışım, en (w<0 değil)
  ['uGokPu', 'vec4'],  // pano: ufuk açısı A, B, alt satır sayısı A, B
  ['uGokAy', 'vec4'],  // ay yönü, w: açısal yarıçap (0: çizme)
  ['uGokAyI', 'vec4'], // aya gelen ışığın yönü, w: ay parlaklığı
  ['uGokYer', 'vec4'], // yerin aydınlığı (ışınım/pi), w: yıldız çarpanı
  ['uGokUz', 'vec4'],  // uzay: Samanyolu'nun geçtiği yön, w: miktar (0: kapalı)
  ['uGokPus', 'vec4'], // pus yoğunluğu 1/km, yükseklik ölçeği km, altın halesi, güneş diski ışığı (E0)
];

parca('gok', /* glsl */`
#include <ortak>
#include <gok_atm>
#include <Gok>
uniform sampler2D uGokLut,uGokYildiz;uniform sampler2DArray uGokPano;
const vec3 GECE_TEPE=vec3(${A.GECE_TEPE}),GECE_UFUK=vec3(${A.GECE_UFUK});
// atmosfer tablosu: rgb saçılma, a yeşil geçirgenlik
vec4 gokLut(vec3 yon){
 float th=acos(clamp(yon.y,-1.,1.)),uf=uGokH.y,sat;
 if(th<=uf)sat=${LH / 2}.5+sqrt(clamp(1.-th/uf,0.,1.))*${LH / 2 - 1}.;else sat=${LH / 2 - 1}.5-sqrt(clamp((th-uf)/(PI-uf),0.,1.))*${LH / 2 - 1}.;
 vec2 a=yon.xz,b=uGokG.xz;float c=dot(a,b)/max(1e-6,length(a)*length(b));float u=sqrt(clamp(.5-.5*c,0.,1.));
 return textureLod(uGokLut,vec2((u*${LW - 1}.+.5)/${LW}.,sat/${LH}.),0.);
}
vec3 gokGecir(float g){return pow(vec3(max(g,1e-5)),vec3(.50,1.,2.05));} // yeşilden renkli geçirgenlik
vec3 geceGok(float y){return mix(GECE_TEPE,GECE_UFUK,exp(-max(0.,y)*6.5))*uGokE.w/(1.+uGokH.x*.25);}
vec3 gokHale(vec3 yon,float gg){float c=dot(yon,uGokG.xyz);vec3 T=gokGecir(gg);return uGokE.rgb*vec3(1.08,.93,.72)*T*(1.-smoothstep(15.,60.,uGokH.x))*(gHG(c,.962)*.013+gHG(c,.90)*.018)*uGokPus.z*min(1.6*(1.-gg),1.)*smoothstep(-.035,.012,uGokH.y-acos(clamp(uGokG.y,-1.,1.)));} // güneş, gözün gerçek ufkunun altına inince hale de söner
#define G_PH float(textureSize(uGokPano,0).y)
vec2 gPanoUV(vec3 yon,float uf,float alt){
 float th=acos(clamp(yon.y,-1.,1.)),ust=G_PH-alt,s;
 if(th<=uf)s=alt+.5+sqrt(clamp(1.-th/uf,0.,1.))*(ust-1.);else s=alt-.5-sqrt(clamp((th-uf)/(PI-uf),0.,1.))*(alt-1.);
 return vec2(atan(yon.z,yon.x)/6.2831853+.5,s/G_PH);
}
vec4 gBic(vec2 uv,float k){ // B-spline: büyütmede kare izi bırakmaz
 vec2 S=vec2(uGokP.w,G_PH),x=uv*S-.5,f=fract(x);x-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(x-.5+w1/g0)/S,b=(x+1.5+w3/g1)/S;
 return (textureLod(uGokPano,vec3(a,k),0.)*g0.x+textureLod(uGokPano,vec3(b.x,a.y,k),0.)*g1.x)*g0.y+(textureLod(uGokPano,vec3(a.x,b.y,k),0.)*g0.x+textureLod(uGokPano,vec3(b,k),0.)*g1.x)*g1.y;
}
vec4 gokBulut(vec3 yon){vec4 a=gBic(gPanoUV(yon,uGokPu.x,uGokPu.z),uGokP.x);if(uGokP.z<=0.)return a;return mix(a,gBic(gPanoUV(yon,uGokPu.y,uGokPu.w),uGokP.y),uGokP.z);}
vec4 gokBulutKaba(vec3 yon){return textureLod(uGokPano,vec3(gPanoUV(yon,uGokPu.y,uGokPu.w),uGokP.y),0.);}
// --- yıldızlar ---
vec3 gYildizKat(vec3 d,float n,float tohum,float dol,float f0,float ust){
 vec3 a=abs(d);vec2 q;float yz;if(a.x>=a.y&&a.x>=a.z){q=d.yz/a.x;yz=d.x>0.?0.:1.;}else if(a.y>=a.z){q=d.zx/a.y;yz=d.y>0.?2.:3.;}else{q=d.xy/a.z;yz=d.z>0.?4.:5.;}
 q=atan(q)*1.27323954*.5+.5;vec2 g=q*n,i=floor(g);vec3 r=h33(vec3(i,yz*17.+tohum)),r2=h33(vec3(i.yx+91.,yz*13.+tohum));if(r.x>dol)return vec3(0);
 vec2 c=(i+.2+.6*r.yz)/n;vec2 e=tan((c*2.-1.)*.78539816);vec3 s=yz<2.?vec3(yz<.5?1.:-1.,e):yz<4.?vec3(e.y,yz<2.5?1.:-1.,e.x):vec3(e,yz<4.5?1.:-1.);s=normalize(s);
 float sg=max(uGokH.z*.62,2.4e-4),dd=dot(d-s,d-s)/(sg*sg);if(dd>40.)return vec3(0);
 float f=min(f0*pow(max(r2.x,1e-4),-.82),ust);float t=r2.y;vec3 rk=t<.35?vec3(.72,.84,1.25):t<.72?vec3(1.,1.,1.04):t<.9?vec3(1.15,.97,.72):vec3(1.3,.82,.5);
 float tit=1.+.35*sin(uGokH.w*(5.+7.*r2.z)+r2.y*40.)*exp(-max(0.,d.y)*3.)/(1.+uGokH.x);
 return rk*f*tit*(exp(-dd*.5)+.02*min(f,3.)/(1.+dd*.8));
}
/* uzay sahnesi: Samanyolu Ay'ın arkasından çapraz geçer; mavi gaz, altın çekirdek, koyu toz şeritleri */
vec3 gokUzay(vec3 yon){
 vec3 m=uGokUz.xyz,s=normalize(cross(m,vec3(0,1,0))),u=cross(s,m),q=s*.866+u*.5,n=u*.866-s*.5,c=m*.951+q*.309;vec3 e=vec3(dot(yon,c),dot(yon,cross(n,c)),dot(yon,n));
 float b=asin(clamp(e.z,-1.,1.));vec3 r=textureLod(uGokYildiz,vec2(atan(e.y,e.x)/6.2831853+.5,b/PI+.5),0.).rgb;
 float w=fbm(e*5.+3.,2)-.5,f=fbm(e*13.+w*2.2,5),h=fbm(e*31.+9.,3),l=dot(r,vec3(.3333)),d=l*(.22+2.9*smoothstep(.36,.74,f)*(.5+h));
 return d*mix(vec3(.46,.76,1.62),vec3(1.30,.77,.63),smoothstep(.011,.030,d))*.21+vec3(.9,.16,.50)*.0018*smoothstep(.02,.26,w)*exp(-b*b*8.)+vec3(.0004,.0008,.0023)*(.4+1.2*f);
}
vec3 gokYildiz(vec3 yon){
 const mat3 M=mat3(.5547,.5883,-.5884,-.8321,.3922,-.3922,0.,.7071,.7071);vec3 d=M*yon; // gök ekseni eğik
 float b=asin(clamp(d.z,-1.,1.)),l=atan(d.y,d.x);vec4 sy=textureLod(uGokYildiz,vec2(l/6.2831853+.5,b/PI+.5),0.);
 if(uGokUz.w>0.)sy.rgb=mix(sy.rgb,gokUzay(yon),uGokUz.w);return sy.rgb+gYildizKat(d,15.,3.,.32,.055,2.4)+gYildizKat(d,46.,11.,.42,.013,.3)+gYildizKat(d,120.,29.,.16+.75*sy.a,.0045,.04);
}
// --- ay ---
float gLeke(vec2 p,vec3 k){return 1.-smoothstep(k.z*.62,k.z*1.12,length(p-k.xy));}
float ayAlbedo(vec2 q){
 vec2 w=vec2(gur(q*5.+3.),gur(q*5.+31.))-.5,p=q+w*.22+(vec2(gur(q*13.+9.),gur(q*13.+77.))-.5)*.08;float m=0.;
 m=max(m,gLeke(p,vec3(-.27,.52,.33)));m=max(m,gLeke(p,vec3(.27,.46,.2)));m=max(m,gLeke(p,vec3(.46,.14,.23)));m=max(m,gLeke(p,vec3(.80,.28,.105)));m=max(m,gLeke(p,vec3(.72,-.1,.16)));m=max(m,gLeke(p,vec3(.52,-.27,.10)));
 m=max(m,gLeke(p,vec3(-.2,-.34,.2))*.85);m=max(m,gLeke(p,vec3(-.58,-.4,.12)));m=max(m,gLeke(p,vec3(-.62,.2,.34))*.9);m=max(m,gLeke(p,vec3(-.3,-.1,.2))*.8);m=max(m,gLeke(p,vec3(.02,.8,.09))*.5);
 vec2 t=q-vec2(-.12,-.68);float r=length(t),isin=pow(gur(vec2(atan(t.y,t.x)*5.,3.)),2.)*exp(-r*2.4)*.35+exp(-r*r*260.)*.3;
 float kr=(gur(q*9.)*.5+gur(q*21.)*.3+gur(q*47.)*.2-.5)*.22;return .82*(1.-.52*m)+isin*(1.-.5*m)+kr*(1.-.4*m)+.25*exp(-dot(q-vec2(-.33,.16),q-vec2(-.33,.16))*230.);
}
vec4 gokAy(vec3 yon){ // rgb radyans, a örtme
 float R=uGokAy.w;if(R<=0.||dot(yon,uGokAy.xyz)<cos(R*1.2))return vec4(0);
 vec3 z=uGokAy.xyz,x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);x=-x;vec2 p=vec2(dot(yon,x),dot(yon,y))/R;float r2=dot(p,p),kn=max(uGokH.z/R,.02);
 float ort=1.-smoothstep(1.-kn,1.+kn,sqrt(r2));if(ort<=0.)return vec4(0);
 vec3 n=vec3(p,sqrt(max(0.,1.-r2)));n=normalize(n);vec3 N=n.x*x+n.y*y-n.z*z;float m0=dot(N,uGokAyI.xyz);
 float is=m0<=0.?0.:2.*m0/(m0+max(n.z,.08));vec2 q=don(.42)*p;is*=smoothstep(0.,.12,m0);
 return vec4(vec3(1.,.955,.88)*(ayAlbedo(q)*is+.0015)*uGokAyI.w*ort,ort);
}
// --- güneş diski: ayrı çağrılır (parıltı geçişine girer) ---
vec3 gunesDiski(vec3 yon){
 float R=uGokG.w;vec3 z=uGokG.xyz;if(R<=0.||dot(yon,z)<.99)return vec3(0);
 vec3 x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);float bas=mix(.84,1.,smoothstep(0.,.09,z.y+uGokH.x*.01)); // ufukta basıklaşır
 vec2 p=vec2(dot(yon,x),dot(yon,y)/bas)/R;float r=length(p),k=max(uGokH.z/R,.01),o=1.-smoothstep(1.-k,1.+k,r);if(o<=0.)return vec3(0);
 float m=sqrt(max(0.,1.-r*r));vec3 kar=pow(vec3(max(m,.04)),vec3(.32,.45,.62)); // kenar kararması
 vec4 l=gokLut(yon);float uz=acos(clamp(yon.y,-1.,1.))>uGokH.y?0.:1.;
 vec3 T=gokGecir(l.a);T/=max(T.r,1e-4);T=max(T,vec3(0.,.16,.012)); // rengi korunur, şiddeti pozlamaya sığar
 return uGokPus.w*mix(.055,1.,smoothstep(.01,.24,yon.y+uGokH.x*.03))*T*kar*o*uz;
}
// yer/deniz rengi: ufkun altına bakan ışın (yansıma ve uzay için)
vec3 gYer(vec3 yon,vec4 l){
 vec3 org=vec3(0,RY+max(uGokH.x,.002),0);float t=gKure(org,yon,RY).x;vec3 n=t>0.?normalize(org+yon*t):vec3(0,1,0);
 float mu=dot(n,uGokG.xyz),cv=clamp(-dot(n,yon),0.,1.);float am=1./(max(mu,0.)+.025);
 vec3 gs=uGokE.rgb*exp(-am*vec3(.075,.15,.31))*smoothstep(-.03,.09,mu)*max(mu,0.);
 vec3 gok=mix(uGokYer.rgb*.8,vec3(.03,.055,.11)*gs*.9+uGokYer.rgb*.05,smoothstep(2.,60.,uGokH.x));
 float F=.02+.98*pow(1.-cv,5.);F=min(F,.55);vec3 L=vec3(.012,.030,.045)*(gs*.32+gok)+gok*F*.6;
 vec3 H=normalize(uGokG.xyz-yon);float nh=max(dot(n,H),0.);L+=gs*D_ggx(nh,.10)*(.02+.98*pow(1.-max(dot(H,uGokG.xyz),0.),5.))*.26*smoothstep(1.,20.,uGokH.x);
 return L*gokGecir(l.a);
}
// Tam gökyüzü (güneş diski hariç)
vec3 gokRengi(vec3 yon){
 float gk=0.;{float t=acos(clamp(yon.y,-1.,1.)),e=uGokH.y-.006,k=(1.-smoothstep(.06,.12,t-uGokH.y))*smoothstep(.2,.4,uGokH.x)*(1.-smoothstep(5.,9.,uGokH.x));if(t>e&&k>0.){gk=k*smoothstep(-.006,.026,t-uGokH.y);t=mix(t,e,k);yon=vec3(normalize(yon.xz)*sin(t),cos(t)).xzy;}} /* yüksekten bakınca deniz ağının bittiği yerle ufuk arasındaki ince kuşak karanlık yer değil, ufkun pusa karışan ışığıdır */
 vec4 l=gokLut(yon);bool yer=acos(clamp(yon.y,-1.,1.))>uGokH.y;if(!yer&&uGokH.x>15.)l.rgb=mix(l.rgb,vec3(.30,.60,1.)*dot(l.rgb,vec3(.2,.4,.4)),.55*smoothstep(15.,80.,uGokH.x));vec3 r=l.rgb+geceGok(yon.y)+gokHale(yon,l.a);vec4 b=gokBulut(yon);
 if(yer)r+=gYer(yon,l);
 else{vec3 T=gokGecir(l.a);vec4 ay=gokAy(yon);if(uGokYer.w>0.)r+=gokYildiz(yon)*uGokYer.w*T*(1.-ay.a);r+=ay.rgb*T;
  if(uGokAy.w>0.){float c=dot(yon,uGokAy.xyz);r+=uGokAyI.w*T*uGokE.w*vec3(.7,.85,1.1)*(gHG(c,.93)*2.2e-4+gHG(c,.985)*.6e-4);}}
 r=r*b.a+b.rgb;return gk>0.?mix(r,dot(r,vec3(.3,.5,.2))*vec3(1.1,.86,.78),gk*.9):r;
}
// Ucuz sürüm: pürüzlü yansıma, küp haritası, su (yıldız ve ay yok)
vec3 gokRengiYalin(vec3 yon){vec4 l=gokLut(yon);vec3 r=l.rgb+geceGok(yon.y)+gokHale(yon,l.a);if(acos(clamp(yon.y,-1.,1.))>uGokH.y)r+=gYer(yon,l);vec4 b=gokBulutKaba(yon);return r*b.a+b.rgb;}
// --- hava perspektifi --- kam ve nokta metre (dünya)
vec4 havaPus(vec3 kam,vec3 nokta){ // rgb eklenen ışık, a: yeşil geçirgenlik
 vec3 v=nokta-kam;float d=length(v)*1e-3;v=normalize(v);float h0=max(kam.y,0.)*1e-3,h1=max(nokta.y,0.)*1e-3,dh=h1-h0,Hp=uGokPus.y;
 float m=abs(dh)<.002?exp(-h0/Hp):(exp(-h0/Hp)-exp(-h1/Hp))*Hp/dh,r=abs(dh)<.02?exp(-h0/8.):(exp(-h0/8.)-exp(-h1/8.))*8./dh;
 float tr=d*r,tm=d*m;vec3 tau=G_BR*1.6*tr+uGokPus.x*vec3(.92,1.,1.12)*tm,T=exp(-tau);
 vec3 yf=normalize(vec3(v.x,max(v.y,.012),v.z));vec4 l=gokLut(yf);vec3 S=l.rgb+geceGok(yf.y)+gokHale(v,l.a)*.8;S*=mix(vec3(1),vec3(.62,.86,1.35),exp(-(tau.r+tau.g)*2.2)*.55); // yakın pus daha mavi
 float bt=smoothstep(.03,-.07,uGokG.y)*exp(-(tau.r+tau.g)*1.1);S=mix(S,vec3(.46,.74,1.28)*dot(S,vec3(.30,.50,.20))*.62,bt*.85); // batımdan sonra aradaki hava yerin gölgesinde: soluk mavi
 vec3 I=S*(1.-T);float yk=smoothstep(2.,14.,h0);if(yk>0.){vec4 g=gokLut(v);vec3 tg=gokGecir(g.a);float k=clamp((1.-T.g)/max(1.-tg.g,.02),0.,1.);I=mix(I,g.rgb*k,yk);T=mix(T,mix(vec3(1),tg,k),yk);}
 return vec4(I,T.g);
}
vec3 hava(vec3 renk,vec3 kam,vec3 nokta){vec4 p=havaPus(kam,nokta);return renk*pow(vec3(p.a),vec3(.80,1.,1.28))+p.rgb;}
`);
parca('gokkup', /* glsl */`
uniform samplerCube uGokKup; // puruz 0..1 -> bulanık gök yansıması
vec3 gokKup(vec3 yon,float puruz){return textureLod(uGokKup,yon,clamp(puruz,0.,1.)*5.).rgb;}
`);

const LUT_FS = /* glsl */`
#define GOK_TABLO 1
#include <ortak>
#include <gok_atm>
uniform vec4 uL;uniform vec3 uLE,uLR;uniform vec4 uLU;in vec2 vUv;out vec4 o; // uL: güneş y, yükseklik km, ufuk açısı
void main(){vec2 px=gl_FragCoord.xy-.5;float u=px.x/${LW - 1}.,ph=2.*asin(clamp(u,0.,1.)),th;
 if(px.y>=${LH / 2}.){float v=(px.y-${LH / 2}.)/${LH / 2 - 1}.;th=uL.z*(1.-v*v);}else{float v=(${LH / 2 - 1}.-px.y)/${LH / 2 - 1}.;th=uL.z+v*v*(PI-uL.z)+1e-4;}
 vec3 d=vec3(sin(th)*cos(ph),cos(th),sin(th)*sin(ph)),s=vec3(sqrt(max(0.,1.-uL.x*uL.x)),uL.x,0.),org=vec3(0,RY+uL.y,0);
 vec2 tp=gKure(org,d,RT),yr=gKure(org,d,RY);if(tp.y<=0.){o=vec4(0,0,0,1);return;}
 float t0=max(tp.x,0.),t1=(px.y<${LH / 2}.&&yr.x>0.)?yr.x:tp.y;float c=dot(d,s),pr=.05968310*(1.+c*c),pm=gCS(c,${A.GM});
 vec3 L=vec3(0),T=vec3(1);const int N=44;bool ic=tp.x<=0.;
 for(int i=0;i<N;i++){float a=float(i)/float(N),b=float(i+1)/float(N);if(ic){a*=a;b*=b;}float t=t0+(t1-t0)*(a+b)*.5,dt=(t1-t0)*(b-a);vec3 p=org+d*t;float r=length(p),h=max(0.,r-RY),mu=dot(p,s)/r;
  float R=exp(-h/8.),M=exp(-h/1.2),O=max(0.,1.-abs(h-25.)/15.);vec3 sr=G_BR*R,sm=G_MS*M,ex=sr+G_ME*M+G_OZ*O+1e-9,U=exp(-ex*dt),S=(sr*pr+sm*pm)*gGecir(h,mu)+(sr+sm)*gCoklu(h,mu);L+=T*S*(1.-U)/ex;T*=U;}
  vec3 rn=mix(uLU.rgb,uLR,smoothstep(.03,.5,d.y));
 float ters=smoothstep(.25,-.75,cos(ph))*uLU.a;L*=uLE*rn;float pl=dot(L,vec3(.3,.4,.3));L=mix(L,pl*vec3(.98,.98,1.42),ters*.86*smoothstep(.16,.02,d.y));L=mix(L,pl*vec3(1.72,1.02,1.18),ters*.62*exp(-pow((d.y-.20)/.11,2.))); // yerin gölgesi ve Venüs kuşağı
 o=vec4(L,T.g);}`;
const YILDIZ_FS = /* glsl */`
#include <ortak>
in vec2 vUv;out vec4 o; // Samanyolu: gökada koordinatında
void main(){float l=(vUv.x-.5)*2.*PI,b=(vUv.y-.5)*PI;vec3 p=vec3(cos(b)*cos(l),cos(b)*sin(l),sin(b));
 float mrk=exp(-pow(abs(l)/.75,2.)),n1=fbm(p*3.5+4.,5),n2=fbm(p*9.+31.,6),n3=fbm(p*24.+7.,4);
 float en=.13+.13*mrk+.05*(n1-.5),y=b+(n1-.5)*.12;float ban=exp(-pow(abs(y)/en,1.35))*(.42+1.3*mrk)*(.45+1.1*n2);
 float toz=smoothstep(.40,.66,fbm(vec3(p.xy*5.,p.z*13.)+17.,6)*.7+.42*exp(-pow((y+.02*sin(l*3.))/.055,2.)));toz*=exp(-pow(y/.19,2.));
 float k=ban*(1.-.86*toz);vec3 r=mix(vec3(.62,.74,1.1),vec3(1.12,.88,.66),clamp(mrk*.8+toz*.5,0.,1.))*k*(.72+.55*n3);
 r+=vec3(1.,.35,.45)*.10*smoothstep(.70,.82,n2)*ban;o=vec4(r*.018+vec3(.0004,.0005,.0009),clamp(k*.55,0.,1.));}`;
const KUP_FS = /* glsl */`
#include <gok>
uniform int uYuz;in vec2 vUv;out vec4 o;
vec3 kupYon(vec2 u,int f){u=u*2.-1.;return normalize(f==0?vec3(1,-u.y,-u.x):f==1?vec3(-1,-u.y,u.x):f==2?vec3(u.x,1,u.y):f==3?vec3(u.x,-1,-u.y):f==4?vec3(u.x,-u.y,1):vec3(-u.x,-u.y,-1));}
void main(){o=vec4(min(gokRengiYalin(kupYon(vUv,uYuz)),vec3(400.)),1.);}`;
const SUZ_FS = /* glsl */`
#include <ortak>
uniform samplerCube uK;uniform int uYuz;uniform float uP;in vec2 vUv;out vec4 o;
vec3 kupYon(vec2 u,int f){u=u*2.-1.;return normalize(f==0?vec3(1,-u.y,-u.x):f==1?vec3(-1,-u.y,u.x):f==2?vec3(u.x,1,u.y):f==3?vec3(u.x,-1,-u.y):f==4?vec3(u.x,-u.y,1):vec3(-u.x,-u.y,-1));}
void main(){vec3 N=kupYon(vUv,uYuz),t,b;if(uP<=0.){o=textureLod(uK,N,0.);return;}taban(N,t,b);float a=uP*uP,w=0.;vec3 s=vec3(0);const int n=40;
 for(int i=0;i<n;i++){float u=(float(i)+.5)/float(n),v=fract(float(i)*.61803399)*6.2831853,c2=(1.-u)/(1.+(a*a-1.)*u),c=sqrt(c2),q=sqrt(1.-c2);vec3 H=t*cos(v)*q+b*sin(v)*q+N*c,L=2.*c*H-N;float nl=dot(N,L);if(nl>0.){float pdf=D_ggx(c,a)*.25,lod=.5*log2(1./(float(n)*pdf)/(4.*PI/(6.*128.*128.)))+1.;s+=textureLod(uK,L,clamp(lod,0.,7.)).rgb*nl;w+=nl;}}
 o=vec4(s/w,1.);}`;

export function gokKur(G, secenek = {}) {
  const gl = G.gl, S = { kalite: 1, bulut: [0.62, 0.75, 0.78], pus: 0.075, pusYukseklik: 0.55, hale: 1, gunesYaricap: 0.0056, ayYaricap: 0.0068, ...secenek };
  const PW = S.kalite >= 1 ? 3072 : 1536, PU = S.kalite >= 1 ? 736 : 384, PA = S.kalite >= 1 ? 192 : 96, PH = PU + PA, DILIM = S.kalite >= 1 ? 32 : 24;
  const { gT, cT } = A.tablolar(); A.isit(-18, 17);
  const dGecir = G.doku({ w: A.GW, h: A.GH, bicim: 'rgba16f', veri: A.yariya(gT) }), dCoklu = G.doku({ w: A.CW, h: A.CH, bicim: 'rgba16f', veri: A.yariya(cT) });
  const B = G.bloklar.Gok || G.blok('Gok', BLOK);
  const dLut = G.doku({ w: LW, h: LH, bicim: 'rgba16f' }), hLut = G.hedef({ renkler: [dLut] });
  const dPano = G.doku({ tur: 'dizi', w: PW, h: PA + PU, k: 3, bicim: 'rgba16f', sarma: ['tekrar', 'kenar'] }), hPano = [0, 1, 2].map(k => G.hedef({ renkler: [{ doku: dPano, katman: k }] }));
  const N3 = S.kalite >= 1 ? 128 : 96, dG3 = G.doku({ tur: '3d', w: N3, h: N3, k: N3, bicim: 'rgba8', sarma: 'tekrar', mip: true }), dG3i = G.doku({ tur: '3d', w: 32, h: 32, k: 32, bicim: 'rgba8', sarma: 'tekrar', mip: true });
  const dG2 = G.doku({ w: 1024, h: 1024, bicim: 'rgba8', sarma: 'tekrar', mip: true }), dYil = G.doku({ w: 1024, h: 512, bicim: 'rgba16f', sarma: ['tekrar', 'kenar'] });
  const dKupK = G.doku({ tur: 'kup', w: 128, h: 128, bicim: 'rgba16f', mip: true }), dKup = [0, 1].map(() => G.doku({ tur: 'kup', w: 128, h: 128, bicim: 'rgba16f', mip: true, seviye: 6 }));
  const hKupK = [0, 1, 2, 3, 4, 5].map(y => G.hedef({ renkler: [{ doku: dKupK, yuz: y }] })), hKup = dKup.map(d => [0, 1, 2, 3, 4, 5].map(s => [0, 1, 2, 3, 4, 5].map(y => G.hedef({ renkler: [{ doku: d, yuz: y, seviye: s }] }))));
  const pG3 = G.program({ ad: 'gok-gurultu3', fs: GURULTU3_FS }), pG2 = G.program({ ad: 'gok-gurultu2', fs: GURULTU2_FS }), pYil = G.program({ ad: 'gok-samanyolu', fs: YILDIZ_FS });
  const pLut = G.program({ ad: 'gok-lut', fs: LUT_FS }), pPano = G.program({ ad: 'gok-pano', fs: PANO_FS, tanim: { GOK_TABLO: 1 } }), pKup = G.program({ ad: 'gok-kup', fs: KUP_FS }), pSuz = G.program({ ad: 'gok-suz', fs: SUZ_FS });
  const programlar = [pG3, pG2, pYil, pLut, pPano, pKup, pSuz];
  const altSatir = yuk => yuk > 3 ? Math.round(PH * 0.64) : PA; // yüksekte aşağısı daha önemli
  let hazir = false, satir = [PA, PA, PA];
  function dokuKur() { // bir kez: gürültü dokuları
    const kat = (D, n, tur) => { for (let k = 0; k < n; k++) { const h = G.hedef({ renkler: [{ doku: D, katman: k }] }); G.gecis(pG3, { uZ: (k + 0.5) / n, uTur: tur }, h); gl.deleteFramebuffer(h.f); } G.mipYap(D); };
    kat(dG3, N3, 0); kat(dG3i, 32, 1);
    let h = G.hedef({ renkler: [dG2] }); G.gecis(pG2, {}, h); gl.deleteFramebuffer(h.f); G.mipYap(dG2); h = G.hedef({ renkler: [dYil] }); G.gecis(pYil, {}, h); gl.deleteFramebuffer(h.f); hazir = true;
  }
  let on = 0, arka = 1, yapim = 2, dilim = -1, karisim = 1, anlik = null, ufuk = [1.57, 1.57, 1.57], sonLut = '', kupNo = 0, kupAdim = 0, sonT = null, sonGun = null, sonYuk = 0, piksel = 6e-4;
  const isik = { gunes: [0, 0, 0], ay: [0, 0, 0], sh: null, gece: 0, pozlama: 1, kazanc: 1 };
  const varsayilanAy = (() => { const e = 27 * Math.PI / 180, a = 118 * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; })();

  function panoAnlik(o, yuk, O) { // pano bir bütün olarak tek ana ait olsun
    const e = O.E, sR = O.gece, dr = A.yukseklikDer(o.gunes), al = A.yum(4, -1.5, dr) * A.yum(-13, -7, dr), ak = [1 + 0.5 * al, 1 + 0.42 * al, 1 + 0.5 * al]; anlik = {
      uPB: [PW, altSatir(yuk), PH - altSatir(yuk), ufukAci(yuk)], uYuk: Math.max(yuk, 0.0005), uT: o.T, uGun: o.gunes, uGunE: A.E0.map(x => x * A.kazanc(A.yukseklikDer(o.gunes), yuk) * (o.isikCarpan ?? 1)), uAyY: o.ay, uAyE: A.ayIsigi(o.ay, o.gunes).map(x => x * 1.6),
      uOrtU: O.ort.map((x, i) => (x * 0.55 + e[i] / Math.PI * 0.45) * O.kr[i] * ak[i]), uOrtA: O.yer.map((x, i) => (x * [0.3, 0.27, 0.24][i] + O.ort[i] * 0.22) * O.kr[i] * ak[i]), uSehir: [0.0135 * sR, 0.0093 * sR, 0.0072 * sR], uBulut: [...(o.bulut || S.bulut), S.kalite >= 1 ? 1 : 1.5],
      uG3: dG3, uG3i: dG3i, uG2: dG2, uGecir: dGecir, uCoklu: dCoklu,
    };
  }
  function panoDilim(i, n = DILIM) { gl.enable(gl.SCISSOR_TEST); const a = Math.floor(PW * i / n), b = Math.floor(PW * (i + 1) / n); gl.scissor(a, 0, b - a, PA + PU); G.gecis(pPano, anlik, hPano[yapim]); gl.disable(gl.SCISSOR_TEST); }
  function kupIslet(tam) { // 6 yüz, mip, 6 süzme -> takas
    const adim = () => {
      const hd = hKup[1 - kupNo];
      if (kupAdim < 6) G.gecis(pKup, { ...dokuU(), uYuz: kupAdim }, hKupK[kupAdim]);
      else if (kupAdim === 6) G.mipYap(dKupK);
      else for (let s = 0, y = kupAdim - 7; s < 6; s++) G.gecis(pSuz, { uK: dKupK, uYuz: y, uP: s / 5 }, hd[s][y]);
      if (++kupAdim === 13) { kupAdim = 0; kupNo = 1 - kupNo; }
    };
    if (tam) { kupAdim = 0; for (let i = 0; i < 13; i++) adim(); } else adim();
  }
  const dokuU = () => ({ uGokLut: dLut, uGokPano: dPano, uGokYildiz: dYil });
  const uniformlar = () => ({ uGokLut: dLut, uGokPano: dPano, uGokYildiz: dYil, uGokKup: dKup[kupNo] });

  // o: { T, gunes:[x,y,z] (güneşe doğru birim), kamYukseklik (m, deniz üstü), ay?, ayYaricap?, ayIsik?, piksel? (rad), bulut?, hemen? }
  function guncelle(o) {
    const onceDerinlik = gl.isEnabled(gl.DEPTH_TEST), onceKar = gl.isEnabled(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    if (!hazir) dokuKur();
    o = { ay: varsayilanAy, ...o }; if (gokAyar.ek) Object.assign(o, gokAyar.ek(o)); const yuk = Math.max(0.0005, (o.kamYukseklik || 0) / 1000), der = A.yukseklikDer(o.gunes); piksel = o.piksel || piksel;
    const O = A.gokOzeti(o.gunes), kz = A.kazanc(der, yuk), gece = A.geceOrani(der), uz = A.yum(25, 90, yuk);
    isik.gunes = O.gunes; isik.ay = A.ayIsigi(o.ay, o.gunes); isik.gece = gece; isik.kazanc = kz; isik.pozlama = A.pozlama(o.gunes); isik.sh = A.gokSH(o.gunes);
    // görünüş tablosu yalnız değişince
    const kr = A.kazRenk(der).map(x => 1 + (x - 1) * (1 - A.yum(5, 30, yuk))), E = A.E0.map(x => x * kz * (o.isikCarpan ?? 1)), im = o.gunes[1].toFixed(5) + '|' + yuk.toPrecision(4) + '|' + (o.isikCarpan ?? 1).toPrecision(3);
    if (im !== sonLut) { G.olc('gok-lut', () => G.gecis(pLut, { uL: [o.gunes[1], yuk, ufukAci(yuk), 0], uLE: E, uLR: kr, uLU: [...A.ufukRenk(der + yuk * 0.4), A.yum(5, 0, der) * A.yum(-7, -2.5, der) * (1 - A.yum(3, 20, yuk))], uGecir: dGecir, uCoklu: dCoklu }, hLut)); sonLut = im; }
    // büyük sıçrama: panoyu hemen yenile
    const fark = sonGun ? Math.hypot(o.gunes[0] - sonGun[0], o.gunes[1] - sonGun[1], o.gunes[2] - sonGun[2]) : 9;
    const hemen = o.hemen || sonT === null || Math.abs(o.T - sonT) > 20 || fark > 0.3; sonT = o.T; sonGun = o.gunes.slice();
    if (hemen) { panoAnlik(o, yuk, O); for (let i = 0; i < 8; i++) panoDilim(i, 8); ufuk[yapim] = anlik.uPB[3]; satir[yapim] = anlik.uPB[1]; arka = yapim; on = (arka + 1) % 3; yapim = (arka + 2) % 3; karisim = 1; dilim = 0; anlik = null; on = arka; sonYuk = yuk; }
    else {
      const hiz = Math.abs(yuk - sonYuk) / Math.max(0.3, yuk), n = o.dilim || Math.min((o.yuk || 0) > 0.5 ? 2 : 4, 1 + Math.floor(hiz * 40)); // hızlı yükselişte daha sık yenile
      G.olc('gok-pano', () => { for (let q = 0; q < n; q++) {
        if (!anlik) { panoAnlik(o, yuk, O); dilim = 0; sonYuk = yuk; }
        panoDilim(dilim++); karisim = Math.min(1, dilim / DILIM);
        if (dilim >= DILIM) { ufuk[yapim] = anlik.uPB[3]; satir[yapim] = anlik.uPB[1]; const y = yapim; yapim = on === arka ? [0, 1, 2].find(k => k !== arka && k !== y) : on; on = arka; arka = y; dilim = 0; karisim = 0; anlik = null; }
      } });
    }
    const kar = on === arka ? 0 : karisim;
    B.ata('uGokG', [...o.gunes, o.gunesYaricap ?? S.gunesYaricap]).ata('uGokE', [...E, gece]).ata('uGokH', [yuk, ufukAci(yuk), piksel, o.T])
      .ata('uGokP', [on, arka, kar, PW]).ata('uGokPu', [ufuk[on], ufuk[arka], satir[on], satir[arka]]).ata('uGokAy', [...o.ay, o.ayYaricap ?? S.ayYaricap]).ata('uGokAyI', [...(o.ayIsik || o.gunes), 0.85])
      .ata('uGokYer', [...O.yer, Math.max(gece, uz * 2.2)]).ata('uGokPus', [o.pus ?? S.pus, S.pusYukseklik, S.hale, 130]).ata('uGokUz', o.uzay || [0, 0, 1, 0]).yukle();
    G.olc('gok-kup', () => kupIslet(hemen)); if (onceDerinlik) gl.enable(gl.DEPTH_TEST); if (onceKar) gl.enable(gl.BLEND);
    return isik;
  }
  return { guncelle, uniformlar, isik, programlar, dokular: { lut: dLut, pano: dPano, yildiz: dYil, get kup() { return dKup[kupNo]; }, gecir: dGecir, g2: dG2, g3: dG3 }, gunesIsigi: A.gunesIsigi, ayIsigi: A.ayIsigi, gokSH: A.gokSH, pozlama: A.pozlama, blok: B };
}
