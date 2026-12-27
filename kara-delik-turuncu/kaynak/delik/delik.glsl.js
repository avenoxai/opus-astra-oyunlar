// Kara delik geçişinin gölgelendiricileri. Uzunluk birimi rs (Schwarzschild yarıçapı); R = 2.598 rs.
// Işın düzlemseldir: x(φ) = r(φ)·(cosφ e1 + sinφ e2), u = 1/r, u'' = -u + 1.5·k·u² (k: etki alanı sönümü).
// Doğrusal kısım (düz uzay) dönme ile KESİN çözülür, kütleçekim itme olarak eklenir; k=0'da görüntü birebir aslıdır.

// --- döşenebilir gaz gürültüsü (bir kez üretilir) ---
// u: açı (1 tur), v: log yarıçap. R: ana lifler, G: ince lifler, B: iri öbekler, A: katkı bandı tülü
export const GURULTU_FS = /* glsl */`
#include <ortak>
in vec2 vUv; out vec4 o;
float pg(vec2 p,vec2 per,uint s){
  vec2 i=floor(p),f=p-i; vec2 w=f*f*f*(f*(f*6.-15.)+10.); float v[4];
  for(int k=0;k<4;k++){ vec2 c=vec2(k&1,k>>1); uvec2 q=uvec2(mod(i+c,per)); uint h=kar(q.x+kar(q.y+kar(s))); float a=float(h)*1.4629181e-9; v[k]=dot(vec2(cos(a),sin(a)),f-c); }
  return mix(mix(v[0],v[1],w.x),mix(v[2],v[3],w.x),w.y)*1.42;
}
float pf(vec2 uv,vec2 per,int n,uint s,float az){ float a=1.,t=0.,k=0.; for(int i=0;i<n;i++){ t+=a*pg(uv*per,per,s+uint(i)*7u); k+=a*a; per*=2.; a*=az; } return t/sqrt(k); }
float sirt(vec2 uv,vec2 per,int n,uint s,float az){ float a=1.,t=0.,k=0.; for(int i=0;i<n;i++){ float g=1.-2.2*abs(pg(uv*per,per,s+uint(i)*13u)); t+=a*g; k+=a; per*=2.; a*=az; } return t/k; }
void main(){
  vec2 p=vUv;
  vec2 b=vec2(pf(p,vec2(3,4),4,11u,.55),pf(p,vec2(4,3),4,23u,.55)); // bükücü alan
  vec2 q=p+vec2(.045,.030)*b;
  float ana=pf(q,vec2(5,13),7,101u,.68), s=sirt(q+vec2(.02,.012)*b.yx,vec2(6,16),6,211u,.64);
  float ince=pf(p+vec2(.02,.010)*b,vec2(12,64),4,307u,.74);
  float iri=pf(p+.05*b.yx,vec2(2,3),4,401u,.6);
  float tul=pf(p+vec2(.05,.05)*b.yx,vec2(4,9),7,503u,.62);
  o=vec4(.5+.30*ana+.22*(s-.35),.5+.36*ince,.5+.42*iri,.5+.36*tul);
}`;

export const DELIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; layout(location=0) out vec4 o; layout(location=1) out vec4 oY; layout(location=2) out vec4 oZ;
// oY: xy geçmişe kayma (uv), z komşuluk adımı (px), w geçmişe güven 0..1. Uzaktaki deliğin geçişinde oY: kendi ışığı + arkasından geçen pay, oZ: xy bükme kayması (uv), zw geçmişe kayma
uniform vec4 uMD[3]; // bu geçişin deliği (iki delik varken her geçiş kendi deliğini çizer)
#define uDelik uMD[0]
#define uDisk uMD[1]
#define uDiskI uMD[2]
uniform sampler2D uSahne,uDerinlik,uGurultu,uKopya,uHiz,uUzak,uUzakY,uUzakZ; uniform samplerCube uKup;
uniform vec4 uUz;     // arkadaki öteki delik: merkez, R (0: yok). Çizilmiş hâli uUzak'ta; diski ve gölgesi kendi uzaklığında bir perde gibi bükülür, arka plana verdiği kayma bizimkine eklenir
uniform vec4 uUzB;    // o çizimin ekran kutusu (uv)
uniform vec4 uKop;    // x: iki gölgenin damla gibi uzanma payı (R), y: araları (R), z: ötekinin görüntüsüne uygulanan bükme (yan yanayken 0: sıra değişince sıçramaz; hizalanınca 1'den çok: halkası öndekinin diskinden ayrılır)
uniform vec4 uCin;    // birleşme çınlaması: x biçim bozulması, y ekran açısı, z parlama
uniform vec4 uHale;   // küçükken yıldız: x çekirdek gücü, y gölge yarıçapı (px), z 1/uzaklık, w güç
uniform vec4 uKil[2]; // [0] merkezin ekran yeri: şimdi, önceki kare; [1] x önceki/şimdiki boy oranı, y biriktirme açık mı, z uzaktaki geçiş mi, w diskin ekrandaki yarıçapı (px)
uniform vec4 uBant[3];
uniform vec4 uDiskRenk; // rgb: taban rengi, w: parlaklık çarpanı
uniform vec4 uDiskB;    // iç yarıçap, dış yarıçap (rs), yarı kalınlık/r, iç kenar açısal hızı (rad/s)
uniform vec4 uKupB;     // kenar pikseli, alfa=1/uzaklık mı, küp ışık çarpanı, zemin y
uniform highp sampler2D uGozD; uniform float uPozD; // o anki pozlama: disk her ışıkta aynı parlaklıkta görünür
uniform vec4 uOdakD;    // alan derinliği (x odak m, y güç, z en çok, w pay); y=0: kapalı
uniform vec4 uEtki;     // sönüm başı, sönüm sonu (R), foton halkası gücü, telin radyal sıklığı (kırpılan diskte lifler de sıkışır; 1: olağan)
#define BK 2.5980762    // eşik çarpma parametresi (= R)
#define SURE 6.         // iki fazlı akışın devri (s)

float sahneTers(vec2 uv){ // sahnenin 1/uzaklığı (gökyüzü 0)
  ivec2 b=textureSize(uDerinlik,0); float d=texelFetch(uDerinlik,clamp(ivec2(uv*vec2(b)),ivec2(0),b-1),0).r;
#ifdef TERS_Z
  return d/uKam.w;
#else
  return d>=1.?0.:1./dogrusal(d);
#endif
}
// ekranın az dışına kaçan ışın kenara yumuşakça sıkışır: küpün kaba görüntüsüne sert geçiş olmaz
float kenar1(float x){ return x<-.35||x>1.35?x:x<.06?.06*exp((x-.06)/.06):x>.94?1.-.06*exp((.94-x)/.06):x; }
// yol parçası: h kadar ilerideki noktanın ekran yeri, 1/uzaklığı ve oradaki sahnenin 1/uzaklığı
vec4 yPc,yP1,yP2; float yU,yW,yK; vec2 yC; // yC: parçanın başındaki açının cos, sin'i
float yol(float h,out vec2 q,out float dm,out float sm){ float c=cos(h),s=sin(h),u=max(yU*c+yW*s+yK*h*h,0.); vec4 Q=u*yPc+(yC.x*c-yC.y*s)*yP1+(yC.y*c+yC.x*s)*yP2; if(Q.w<1e-6){q=vec2(-1);dm=-1.;sm=0.;return 1.;} q=Q.xy/Q.w*.5+.5; q=vec2(kenar1(q.x),kenar1(q.y)); dm=u/Q.w; sm=sahneTers(q); return dm-sm; }
// dolgu adayı mı: ışından daha uzakta ve (zemine değmeyen ışınlarda) zemin düzleminde olmayan piksel
bool arkaPlan(vec2 q,float kdm,bool zeminsiz,float zy,float R){ float s=sahneTers(q); if(s>kdm*1.04)return false;
#ifdef TERS_Z
  if(zeminsiz&&s>0.){ vec3 p=dunyaKonum(q,s*uKam.w); return abs(p.y-zy)>.25*R; }
#endif
  return true; }
// ekrandaki piksel de o düzlemin (yer ya da su) parçası mı: sığ açıda uzaklık farkı büyür, yükseklik farkı büyümez
bool zeminMi(vec2 q,float sm){
#ifdef TERS_Z
  if(sm<=0.)return false; vec3 p=dunyaKonum(q,sm*uKam.w); float t=.08*uDelik.w+.035/sm; return min(abs(p.y-uKupB.w),abs(p.y+1.6))<t; // ikincisi deniz yüzü
#else
  return false;
#endif
}
float artik(float a,float b){ return abs(1./max(a,1e-7)-1./max(b,1e-7)); }
float erfY(float x){ float a=abs(x),t=1.+a*(.278393+a*(.230389+a*(.000972+a*.078108))); t*=t; t*=t; return sign(x)*(1.-1./t); }

float disP=1.;
// Disk gazı. dr,da: örneğin radyal (rs) ve açısal (rad) ayak izi. Dönen: yayınım rengi, a: yoğunluk 0..1
vec4 gaz(float r,float psi,float z,float dr,float da,float g,float rd,float guc){
  float om=uDiskB.w*pow(uDiskB.x/r,1.5), q=uZaman.x/SURE, V=(log2(uDiskB.x)+log2(r/uDiskB.x)*uEtki.w)*.80+z*.075, tw=0.;
  vec2 gx=vec2(da*.15915494,0.), gy=vec2(0.,dr/r*1.1541*uEtki.w); vec4 n=vec4(0);
  for(int k=0;k<2;k++){ // iki faz: her biri kendi devrinde baştan başlar, ağırlığı uçlarda sıfır
    float a=q+.5*float(k),c=floor(a),p=a-c,w=1.-abs(2.*p-1.); w=w*w*(3.-2.*w)+1e-4; vec2 s=h22(vec2(c+.25,float(k)+.5));
    n+=w*(textureGrad(uGurultu,vec2((psi-om*SURE*(p+.30))*.15915494+s.x,V+s.y),gx,gy)-.5); tw+=w*w;
  }
  n=n/sqrt(tw)+.5;
  float ri=uDiskB.x, x=(r-ri)/(rd-ri);
  float ic=smoothstep(ri*.97,ri*1.18,r), dis=1.-smoothstep(.05,1.,x+(n.b-.5)*.45);
  float f=clamp(n.r*.72+n.g*.28,0.,1.);
  float es=mix(.84,.29,sqrt(ic*dis))+(.5-n.b)*.28;                 // eşik: kenarlarda gaz tel tel çözülür
  float d=smoothstep(es-.06,es+.26,f); d=d*(.25+.75*d)*ic*smoothstep(0.,.10,dis);
  // sıcaklık: içeride ak, dışarıda kızıl; g: Doppler + kütleçekim kayması
  float Ts=1.36*pow(ri*1.12/r,.90)*(.74+.50*f), Tg=Ts*pow(g,1.3);
  vec3 renk=pow(uDiskRenk.rgb,vec3(1./clamp(Tg,.44,3.)));
  float ak=smoothstep(es,.92,f), B=pow(Ts,2.4)*(.08+1.0*ak*ak+2.0*ak*ak*ak*ak); B=1.15*B/(1.+.70*B)*pow(g,2.5)*(1.+.9*exp(-kare1((r/ri-1.13)/.09))); // tepe ışık sıkışır: lifler ağarıp yumak olmaz
  vec3 S=renk*B*uDiskRenk.w*disP*guc*(1.+1.6*uDiskI.w);
  // katkı bantları: yutulan malzemenin kendi renginde tüller, içeri indikçe diskin ısısını alır
  vec3 bS=vec3(0); float bd=0.;
  for(int i=0;i<3;i++){ float m=min(uBant[i].w,1.5); if(m<=.001)continue; float fi=float(i);
    float e=(x-(.80-.17*fi))/(.20+.07*fi), t=i==0?n.a*.62+n.g*.38:i==1?(1.-n.a)*.62+n.r*.38:n.b*.45+(1.-n.g)*.55;
    float y=exp(-e*e)*smoothstep(.56-.10*m,.86-.08*m,t)*smoothstep(0.,.25,m); bS+=uBant[i].rgb*y*(.35+1.5*y); bd+=y; }
  if(bd>0.){ float ss=1.-smoothstep(.72,1.,x+(n.b-.5)*.35); float is=pow(ri*1.7/r,1.1)*pow(g,1.7); bS=mix(bS/bd,renk,.40)*is*uDiskRenk.w*disP*.34*guc*(1.+1.2*uDiskI.w); float k=bd*.27*ss; S=(S*d+bS*k)/(d+k+1e-4); d=min(1.,d+k*(1.-.5*d)); }
  return vec4(S,d);
}

// küpten okunan arka plan da ekrandaki kadar odak dışı olsun: z uzaklığındaki noktanın bulanıklık yarıçapı (rad, delikten bakınca)
float bulanik(float ters){ if(uOdakD.y<=0.)return 0.; float t=min(1./max(ters,1e-5),1e4),z=length(uKam.xyz-uDelik.xyz)+t; float k=max(0.,1.-uOdakD.x/z-uOdakD.w)/(1.-uOdakD.w); return min(k*uOdakD.y,uOdakD.z)*4./(uI[1][1]*uEkran.y)*min(z/t,3.); }
vec3 kupOku(vec3 d,vec3 dik,float acR,float acT,float bul){ // dik: ışın düzleminde d'ye dik; acR/acT: radyal/teğet ayak izi (rad)
  float ps=uKupB.x*.6366; float yar=min(acR,1.6); vec3 c=vec3(0);
  if(bul*ps>1.2){ vec3 y2=cross(d,dik); float lo=log2(max(max(acT,yar*.25)*ps,max(bul*ps*.62,1.))),don=ign(gl_FragCoord.xy,0.)*.9,k=0.; for(int i=0;i<14;i++){ float r=sqrt((float(i)+.5)/14.),a=float(i)*2.39996323+don; vec3 y=d+(dik*cos(a)*max(bul,yar*.5)+y2*sin(a)*bul)*r; vec3 s=min(textureLod(uKup,y,lo).rgb,vec3(40.)); float w=1./(1.+max(s.r,max(s.g,s.b))*.08); c+=s*w; k+=w; } return c/k*uKupB.z; }
  float lod=max(log2(max(max(acT,yar*.25)*ps,1.)),.45);
  for(int i=0;i<4;i++){ float a=(float(i)-1.5)*.25*yar; c+=textureLod(uKup,d*cos(a)+dik*sin(a),lod).rgb; }
  return c*.25*uKupB.z;
}

// küçük ve uzak delik: titremeyen buz mavisi yıldız. Çekirdek (çok küçükken), gölgenin çevresinde ışık halkası, geniş hale, ince yıldız çizgileri; öndeki yapılar örter
vec3 hale(){ vec2 q=(vUv-uKil[0].xy)*uEkran.xy; float P=max(uHale.y,.6),G=3.2*P+6.,r2=dot(q,q),r=sqrt(r2); if(r2>25.*G*G)return vec3(0); float gor=0.;
  for(int i=0;i<9;i++){ float a=float(i)*2.39996323,l=sqrt(float(i)/8.)*max(1.8*P,2.); gor+=step(sahneTers(uKil[0].xy+vec2(cos(a),sin(a))*l*uEkran.zw),uHale.z); }
  float yer=step(sahneTers(vUv),uHale.z),goz=mix(1.,smoothstep(.55*P,1.25*P,r),smoothstep(4.,8.,P)),h=1./(1.+r2/(G*G)); h=h*h*(1.-r2/(25.*G*G))*goz; vec3 k=uDiskRenk.rgb/max(uDiskRenk.r,max(uDiskRenk.g,uDiskRenk.b)),ak=mix(k,vec3(1),.34);
  float hk=exp(-kare1((r-1.75*P)/(.7*P+1.3)))*goz*yer,ce=exp(-r2/(2.2+.5*P*P))*uHale.x,ci=(exp(-abs(q.x)/(G*1.5)-q.y*q.y/1.7)+.7*exp(-abs(q.y)/(G*1.1)-q.x*q.x/1.7))*smoothstep(.6*P,1.6*P+1.,r);
  return (ak*(ce*6.+hk*1.35+ci*1.1)+k*sqrt(k)*h*.9)*uHale.w*gor/9.*disP; }
bool kutuda(vec2 q){ return all(greaterThan(q,uUzB.xy))&&all(lessThan(q,uUzB.zw)); }

void main(){
  oY=vec4(0); oZ=vec4(0); disP=1./max(texelFetch(uGozD,ivec2(0),0).r*uPozD,.02);
  vec3 C=uDelik.xyz; float rs=uDelik.w/BK;
  vec4 ham=textureLod(uSahne,vUv,0.); bool uVar=uUz.w>0.; if(uVar&&kutuda(vUv)){ ivec2 pk=ivec2(gl_FragCoord.xy); ham.rgb=texelFetch(uUzak,pk,0).rgb; vec4 z=texelFetch(uUzakZ,pk,0); float p=texelFetch(uUzakY,pk,0).a; oY=vec4(z.zw,2.,p<.999||z.x!=0.?mix(.80,1.,p):0.); }
  vec3 hl=uHale.w>0.?hale():vec3(0); bool uzakMi=uKil[1].z>.5; if(uzakMi)oY=vec4(hl,1.); o=vec4(ham.rgb+hl,ham.a); if(uDelik.w<=0.)return;
  vec3 V=pikselYon(vUv), O=(uKam.xyz-C)/rs; float r0=length(O); vec3 e1=O/r0;
  float ct=dot(V,e1); vec3 yan=V-e1*ct; float st=max(length(yan),1e-5); vec3 e2=yan/st, e3=cross(e1,e2);
  if(uCin.x!=0.){ vec2 q=vec2(dot(e2,vec3(uG[0][0],uG[1][0],uG[2][0])),dot(e2,vec3(uG[0][1],uG[1][1],uG[2][1]))); st*=1.-uCin.x*((q.x*q.x-q.y*q.y)*cos(2.*uCin.y)+2.*q.x*q.y*sin(2.*uCin.y))*exp(-max(r0*st/BK-1.,0.)*.42); } // çınlayan delik: iki kutuplu titreşim
  float u0=1./r0, w=-ct/(r0*st), bd=r0*st; // bd: düz uzaydaki en yakın geçiş (rs)
  float pay=max(1.,sqrt(r0*.055)); // uzaktan bakınca Einstein halkası büyür, sönüm onunla açılır
  float son=1.-smoothstep(uEtki.x*pay*BK,uEtki.y*pay*BK,bd); son*=smoothstep(.15,-.25,ct);
  if(son<=.012)return;
  float inv=w*w+u0*u0-son*u0*u0*u0; float b=1./sqrt(max(inv,1e-8));
  ivec2 boy=textureSize(uSahne,0); float px=2./(uI[1][1]*float(boy.y))*r0; // bir pikselin b cinsinden boyu
  // gölge kenarı: çözümlemeli örtme; kenar pikselleri eşiğin hemen dışındaki ışını izler
  float ort=clamp((b-BK)/px+.5,0.,1.), bi=b; if(ort>0.)bi=max(b,BK*1.0004+px*.02);
  if(bi!=b){ b=bi; w=sqrt(max(1./(b*b)-u0*u0+son*u0*u0*u0,0.)); }
  float hk=1.-smoothstep(1.15,mix(2.9,3.5,smoothstep(300.,1200.,uDelik.w)),b/BK), syE=smoothstep(0.,.5,hk); // halka: deliğe yakın geçip arkaya giden ışın yumuşak görüntü alır
  float du=0.,dw=-1./(b*b*b*max(abs(w),.02))*sign(w); // ∂u/∂b, ∂w/∂b (ayak izi için)

  yPc=uGI*vec4(C,1.);yP1=uGI*vec4(e1*rs,0.);yP2=uGI*vec4(e2*rs,0.); // türdeş izdüşüm: Q(φ)=u·Pc+cosφ·P1+sinφ·P2
  float zy=(uKupB.w-C.y)/rs; bool zemin=zy<0.&&O.y>zy;
  // disk düzlemi: enlem sin = S·sin(φ-φd)
  vec3 A=uDisk.xyz; float a1=dot(e1,A),a2=dot(e2,A),S=max(sqrt(a1*a1+a2*a2),1e-4),fd=atan(-a1,a2),a3=dot(e3,A);
  float guc=uDisk.w, H=uDiskB.z, rd=mix(uDiskB.x*1.35,uDiskB.y,pow(clamp(guc,0.,1.),.7)); bool disk=guc>.002;
  float gucI=smoothstep(0.,.5,guc), uD=disk?1./(rd*1.02):1e9, D=asin(min(2.3*H/S,1.)), yarim=(2.3*H/S>=1.)?1.7:D;
  vec3 X1,X2; taban(A,X1,X2);
  vec3 isik=vec3(0),gK=vec3(0); float gec=1.,gP=0.,gR=1.; // gK: en çok görünen gaz diliminin yeri (biriktirme onu dönüşüyle birlikte geri götürür)
  float f=0.,u=u0; bool onde=true,vur=false,yut=false; vec2 vuv=vUv; vec3 kd=vec3(0); int nerede=0; // 1: ekran, 2: zemin(küp), 3: sonsuz(küp)
  float zf=e1.y-zy*u0;

  float cl=1e9; // yerin (suyun) üstünden geçerken en az açıklık
  float fv=0.,wv=0.,uv=1.; // çarpma anı: açı, dönüş hızı, 1/r
  // arkadaki öteki delik: ışının onun durduğu düzlemi deldiği yer
  vec3 uP=vec3(0),uN=vec3(0); float uA=0.,uC=0.,uD0=0.,ug=0.,uDm=0.,uAc=1e3; vec2 uq=vUv; bool uGec=false;
  if(uVar){ uP=(uUz.xyz-C)/rs; uN=normalize(uUz.xyz-uKam.xyz); uA=dot(uN,e1); uC=dot(uN,e2); uD0=dot(uN,uP); ug=uA-uD0*u0; }
  float onUz=max(dot(uKam.xyz-C,vec3(uG[0].z,uG[1].z,uG[2].z)),1e-6); // deliğin kameradan ileri uzaklığı
  float don=uKil[1].y>0.?ign(gl_FragCoord.xy,uZaman.w)-.5:0.; // örnek yerleri her karede kayar, biriktirme bunları düzgün kenara çevirir
  float don2=uKil[1].y>0.?ign(gl_FragCoord.yx+31.7,uZaman.w+23.)-.5:0.,dar=0.; // dar: iki yüzey arasındaki incecik dolgu payı
  vec2 kq=vec2(-1); float kdm=0.; bool engel=false; vec2 qo=vUv;
  vec2 cf=vec2(1,0); float genis=smoothstep(4.2,6.5,b),h0=mix(.13,.20,genis),hc=mix(.10,.20,genis),hg=mix(.17,.24,genis); // uzaktan geçen ışın az bükülür, adımı büyür
  for(int i=0;i<ADIM;i++){
    // --- adım seçimi ---
    float h=h0+(w<0.?hc:.24)*exp(-7.*u); h=min(h,hg/max(w,.3)); // merkeze dik giden ışın adımı kısa: önündeki parçayı atlamaz
    float xx=f-fd; xx-=PI*round(xx/PI); bool dilim=false;
    if(disk){
      if(u<uD*.9995){ if(w>0.){ float a2=u*u+w*w; if(a2>uD*uD)h=min(h,max(atan(w,u)-acos(uD/sqrt(a2)),8e-4)); } } // diske giriş yeri kesin: dilimlerin yeri pikselden piksele sıçramaz, bantta kırık olmaz
      else if(abs(xx)<yarim-1e-4){ h=min(h,min(2.*D/float(DISK_ADIM),yarim-xx+2e-4)); if(DISK_ADIM>4)h=min(h,max(.24*u/max(abs(w),.02),min(.03,.02*b))); dilim=true; }
      else h=min(h,max((xx<0.?-xx:PI-xx)-yarim,0.)+2e-4);
    }
    float c=cos(h),s=sin(h);
    // --- yarım itme, kesin dönme, yarım itme ---
    float wa=w+.75*son*u*u*h, dwa=dw+1.5*son*u*du*h;
    float u1=u*c+wa*s, w1=wa*c-u*s, du1=du*c+dwa*s, dw1=dwa*c-du*s;
    bool bitti=false;
    if(u1<=0.&&w1<0.){ h=atan(u,-wa); c=cos(h); s=sin(h); u1=0.; w1=wa*c-u*s; du1=du*c+dwa*s; dw1=dwa*c-du*s; bitti=true; }
    else { w1+=.75*son*u1*u1*h; dw1+=1.5*son*u1*du1*h; }
    if(u1>1.)yut=true;
    float f1=f+h; vec2 cs=vec2(cf.x*c-cf.y*s,cf.y*c+cf.x*s);
    // --- zemin düzlemi: kesişme çözümlemeli ---
    yC=cf;yU=u;yW=w;yK=(u1-(u*c+w*s))/(h*h);
    float sinirH=h, zf1=e1.y*cs.x+e2.y*cs.y-zy*u1, he=h; bool duz=false;
    if(!yut&&zemin&&zf>0.&&zf1<=0.){ duz=true; float x0=0.,x1=h,g0=zf,g1=zf1; for(int j=0;j<3;j++){ he=x0+(x1-x0)*g0/(g0-g1); float gm=e1.y*cos(f+he)+e2.y*sin(f+he)-zy*(u*cos(he)+w*sin(he)+yK*he*he); if(gm>0.){x0=he;g0=gm;}else{x1=he;g1=gm;} } }
    // --- ekran derinliğine karşı ---
    if(!yut&&!(syE>.995&&(w*b<-.55||f>2.05))){
      vec2 q; float dm,sm,F=yol(he,q,dm,sm); bool ekranda=dm>0.||bitti;
      if(all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)))&&ekranda){
        // varış: görünen zemin ya da gök. Değilse F<=0 iken yolda bir yüzey geçilmiştir.
        bool varis=(bitti&&!duz&&sm<=0.)||(duz&&(sm<=0.||artik(dm,sm)<max((uAyar.w>0.?.45:.02)/max(sm,1e-7),.10*uDelik.w)||zeminMi(q,sm))); vec2 qm; float dA=1e9,sA=0.,dB=dm,sB=sm,hb=he,ha=0.,Fa=1.,Fb=F; bool ara=onde&&F<=0.&&!varis;
        if(onde){ // ara örnekler: ekranda her ~7 pikselde bir, ince cisimler atlanmasın
          int n=clamp(int(length((q-qo)*vec2(boy))/ARA_PX),varis?1:0,ARA_ENCOK); float x,y;
          for(int j=1;j<=n;j++){ float hm=he*(float(j)+don)/float(n+1),Fm=yol(hm,qm,x,y); if(Fm<-1e-3*y){ ara=true; hb=hm; dB=x; sB=y; Fb=Fm; break; } ha=hm; Fa=Fm; dA=x; sA=y; }
        }
        if(ara){ // ilk kesişme: ikiye böl; sahne derinliği yolunkinden çok daha hızlı değişiyorsa kenardır, arkasından geçmişizdir
          float x,y; for(int j=0;j<8;j++){ float hm=.5*(ha+hb),Fm=yol(hm,qm,x,y); if(Fm>0.){ha=hm;Fa=Fm;dA=x;sA=y;}else{hb=hm;Fb=Fm;dB=x;sB=y;} }
          if(abs(sA-sB)<4.*abs(dA-dB)+.007*sB){ float hm=mix(ha,hb,clamp(Fa/(Fa-Fb+1e-12),0.,1.)); yol(hm,vuv,x,y); vur=true; nerede=1; sinirH=hm; }
          else if((bitti||duz)&&sB*onUz<.8){ yol(hb,qm,x,y); if(length((q-qm)*vec2(boy))<(bitti?9.:5.)){ vur=true; nerede=1; vuv=q; sinirH=he; } } // uzaktaki ince yapı (parmaklık, dal): kalan yol birkaç pikselse varılan yer orasıdır, delik deşik görünmez
        }
        if(!vur&&varis){ vur=true; nerede=1; vuv=q; sinirH=he; }
        if(!vur&&(duz||(F<=0.&&kdm<=0.))){ kq=q; kdm=max(dm,1e-7); } // yolun ilk gizlendiği yer (dolgu için)
        onde=F>0.; qo=q;
      } else onde=false;
    }
    if(!vur&&duz){
      float uz=u*cos(he)+w*sin(he)+yK*he*he; vec3 yn=e1*cos(f+he)+e2*sin(f+he); bool tamam=true;
      if(uKupB.y>.5){ float ters=textureLod(uKup,yn,0.).a; tamam=ters*rs>uz*.80; engel=ters*rs>uz*1.10; if(!tamam)zemin=false; }
      if(tamam){ vur=true; nerede=2; kd=yn; sinirH=he; }
    }
    if(zemin&&!duz&&syE>0.&&f1<2.6){ float hm=.5*h; cl=min(cl,min(zf1/max(u1,.05),(e1.y*cos(f+hm)+e2.y*sin(f+hm)-zy*(u*cos(hm)+w*sin(hm)+yK*hm*hm))/max(.5*(u+u1),.05))); }
    if(uVar&&!uGec){ float g1=uA*cs.x+uC*cs.y-uD0*u1; if(g1>0.&&ug<=0.){ float x0=0.,x1=h,g0=ug,gb=g1,hm=h,um=u1; for(int j=0;j<4;j++){ hm=x0+(x1-x0)*g0/(g0-gb); um=max(u*cos(hm)+w*sin(hm)+yK*hm*hm,1e-7); float gm=uA*cos(f+hm)+uC*sin(f+hm)-uD0*um; if(gm>0.){x1=hm;gb=gm;}else{x0=hm;g0=gm;} }
        vec4 Q=um*yPc+cos(f+hm)*yP1+sin(f+hm)*yP2; if(Q.w>1e-6&&(!vur||hm<=sinirH)){ uGec=true; uq=Q.xy/Q.w*.5+.5; uDm=um/Q.w; uAc=length((e1*cos(f+hm)+e2*sin(f+hm))/um-uP)/BK*length(uKam.xyz-C)/length(uKam.xyz-uUz.xyz); uq=vUv+(uq-vUv)*uKop.z; } } ug=g1; }
    zf=zf1; if(vur){ fv=f+sinirH; wv=mix(w,w1,sinirH/h); uv=max(u*cos(sinirH)+w*sin(sinirH)+yK*sinirH*sinirH,1e-7); }
    // --- disk hacmi: dikey Gauss parçada çözümlemeli tümlenir ---
    if(dilim&&!(yut&&u>.9)){
      float hh=min(sinirH,h), fm=f+hh*.5, um=mix(u,u1,.5*hh/h), r=1./um;
      if(r<rd*1.02&&r>uDiskB.x*.95){
        float z0=S*sin(f-fd)/H,z1=S*sin(f+hh-fd)/H,dz=z1-z0, G=abs(dz)>1e-3?.8862*(erfY(z1)-erfY(z0))/dz:exp(-z0*z0);
        vec3 n=e1*cos(fm)+e2*sin(fm); float psi=atan(dot(n,X2),dot(n,X1));
        float wm=.5*(w+w1), dum=.5*(du+du1), ds=length(vec2(wm*r*r,r))*hh;
        float iz1=abs(dum)*r*r*px, iz2=abs(wm)*r*r*abs(a1*a3)/(S*S)*px/b; float dr=length(vec3(iz1,iz2,.38*abs(wm)*r*r*hh)), da=max(px/b*abs(sin(fm))*mix(1.,1./max(S,.1),.5),.16*hh); if(b<BK*1.05&&fm<1.9)dr=min(dr,length(vec2(1.6*px/max(abs(dot(V,A)),.03),.38*abs(wm)*r*r*hh)));
        float g=sqrt(max(1.-1.5*um,.02))/max(1.+sqrt(.5*um*um*um)*b*a3,.2);
        vec4 m=gaz(r,psi,.5*(z0+z1),dr,da,g,rd,gucI);
        float tau=m.a*G*ds*DISK_KOYU/(H*r)*1.2*pow(min(uDiskB.x*1.15/r,1.),2.4); float al=1.-exp(-tau); if(gec*al>gP){ gP=gec*al; gR=r; gK=n*r; } isik+=gec*al*m.rgb*(1.+.75*(1.-smoothstep(BK*.75,BK*1.15,b))*step(fm,1.9)); gec*=1.-al; /* gölgenin önünden geçen bant kor hâlinde */
      }
    }
    f=f1;cf=cs;u=u1;w=w1;du=du1;dw=dw1;
    if(vur||yut)break;
    if(bitti){ nerede=3; break; }
    if(gec<.004)break;
  }

  // --- bükülen ışının gördüğü ---
  float acR=abs(du/min(w,-1e-4))*px, acT=px/b*abs(sin(f)); // son yönün ayak izi
  // on: ışın deliğe varmadan (ya da yanından geçerken) bir yüzeye çarptı; onK: o yüzey yerden yüksekte, deliğin önünden geçen parça
  float on=nerede==1?smoothstep(-.55,-.10,wv*b)*(1.-(ort<1.?smoothstep(1.20,1.60,fv):smoothstep(1.55,2.05,fv))):0., onK=on*smoothstep(2.5,4.2,1./uv)*(zy<0.?smoothstep(.28,.58,((e1.y*cos(fv)+e2.y*sin(fv))/uv-zy)/BK):1.), sy=syE*(1.-on);
  vec3 arka=vec3(0); float ekranPay=0.;
  if(nerede==1){ vec2 k=min(vuv,1.-vuv); ekranPay=bd>uEtki.y*BK*.8?1.:smoothstep(0.,.0035,min(k.x,k.y)); }
  vec2 ux=dFdx(uq)*vec2(boy),uy=dFdy(uq)*vec2(boy); vec4 uzk=vec4(0,0,0,1); // öteki deliğin ışığı ve arkasından geçen pay
  if(uGec&&kutuda(uq)&&sahneTers(uq)<uDm*1.03){ float lx=dot(ux,ux),ly=dot(uy,uy),l=sqrt(max(lx,ly)),k=0.; vec2 g=lx>ly?ux:uy; int n=l>1.3?clamp(int(l*.8)+4,5,15):1; g*=min(1.,24./max(l,1e-3))/vec2(boy); vec4 t=vec4(0); for(int i=0;i<n;i++){ vec2 q=uq+g*((float(i)+.5+don*.9)/float(n)-.5)*step(1.5,float(n))+vec2(don,don2)*smoothstep(.95,.45,sqrt(min(lx,ly)))/vec2(boy); if(kutuda(q)){ t+=textureLod(uUzakY,q,0.); k+=1.; } } if(k>0.)uzk=t/k;
    if(nerede==1){ vuv+=textureLod(uUzakZ,uq,0.).xy; vuv=clamp(vuv,vec2(.001),vec2(.999)); } }
  vec2 gx=dFdx(vuv)*vec2(boy),gy=dFdy(vuv)*vec2(boy); vec3 ekr=vec3(0); float pb=ekranPay*(1.-sy); // pb: sonuçta ekrandan okunan arka planın payı
  if(ekranPay>0.&&sy<.995){
    float lx=dot(gx,gx),ly=dot(gy,gy); vec2 g=lx>ly?gx:gy,sc=vec2(don,don2)*smoothstep(.95,.45,sqrt(min(lx,ly)))/vec2(boy); float l=sqrt(max(lx,ly)); // sc: büyüten yerde okuma yeri yarım teksel içinde gezer, biriktirme basamağı yumuşatır
    if(l>1.4){ g*=min(1.,7./l)/vec2(boy); if(l>24.)g*=0.; for(int i=0;i<5;i++)arka+=textureLod(uSahne,vuv+sc+g*(float(i)-2.)*.2,0.).rgb; arka*=.2; }
    else arka=textureLod(uSahne,vuv+sc,0.).rgb;
    arka/=1.+max(parlaklik(arka)/disP-.38,0.)*1.35*smoothstep(4.5,1.5,1./(uv*BK)); // diskin dibindeki parça ışıklıdır ama ağarmaz
    ekr=arka;
  }
  if(ekranPay<1.&&!yut&&gec>.004&&sy<.995){ // ekranda görünmeyen yer: komşu piksel, küp ve bulanık kopya arasında yumuşak karışım
    vec3 kv=e1*cos(f)+e2*sin(f); float bos=length((vUv-kq)*vec2(boy))/float(boy.y), wk=kdm>0.?1.-smoothstep(.020,.090,bos):0., xk=0.; // xk: küpte bulunan yüzeyin 1/uzaklığı
    if(nerede==2)kv=kd; else if(wk>.996)engel=true; else if(uKupB.y>.5){ // küpün uzaklığına karşı giden kol boyunca yürü: r = 1/u, φ = φson - asin(b·u)
      float ub=min(.92/b,.30),ua=ub,ta=0.; bool on2=true; engel=false;
      for(int i=1;i<=9;i++){ float v=ub*(1.-float(i)/9.),ff=f-asin(b*v),t=textureLod(uKup,e1*cos(ff)+e2*sin(ff),0.).a*rs;
        if(v<=t){ if(on2){ float x0=ua,x1=v,t0=ta,t1=t; for(int k=0;k<5;k++){ float m=.5*(x0+x1),fm=f-asin(b*m),tm=textureLod(uKup,e1*cos(fm)+e2*sin(fm),0.).a*rs; if(m<tm){x1=m;t1=tm;}else{x0=m;t0=tm;} }
            if((t1<x1*1.12&&t0>t1*.75)||t1<.003){ float fk=f-asin(b*x1); kv=e1*cos(fk)+e2*sin(fk); xk=x1; engel=false; break; } }
          else if(t<ta*.7){ // engelin arkasından çıkarken yüzeyi de geçmiş: çıkış anını bul
            float x0=ua,x1=v,t1=t,te=ta*.7; for(int k=0;k<5;k++){ float m=.5*(x0+x1),fm=f-asin(b*m),tm=textureLod(uKup,e1*cos(fm)+e2*sin(fm),0.).a*rs; if(m<tm&&tm<te){x1=m;t1=tm;}else x0=m; }
            if(t1<x1*1.4+.002){ float fk=f-asin(b*x1); kv=e1*cos(fk)+e2*sin(fk); xk=x1; engel=false; break; } }
          engel=t>v*1.12+.002; on2=false; } else { on2=true; engel=false; }
        ua=v; ta=t; }
    } else engel=kdm>0.;
    if(engel&&kdm>0.)wk=max(wk,.72);
    vec3 N=vec3(0),Q=vec3(0);
    if(wk>.004){
      float kb=smoothstep(.012,.030,bos); bool kucuk=bos<.075; dar=(1.-kb)*wk*(1.-ekranPay)*(1.-sy);
      if(kb>0.){
        vec2 qa=kq,qb=kq,qe=kq; float se=1e9; bool doldu=false; for(int i=1;i<=9;i++){ qb=mix(kq,vUv,float(i)/6.); float sq=sahneTers(qb); if(sq<se){se=sq;qe=qb;} if(arkaPlan(qb,kdm,nerede==3&&!kucuk,uKupB.w,uDelik.w)){doldu=true;break;} qa=qb; }
        if(doldu){ for(int i=0;i<4;i++){ vec2 m=.5*(qa+qb); if(arkaPlan(m,kdm,nerede==3&&!kucuk,uKupB.w,uDelik.w))qb=m; else qa=m; } } else qb=qe;
        vec2 y=normalize((vUv-kq)*vec2(boy)+1e-4)/vec2(boy),yy=vec2(-y.y*float(boy.y)/float(boy.x),y.x*float(boy.x)/float(boy.y)); float lf=clamp(log2(length((qb-kq)*vec2(boy))*.16+1.),kucuk?0.:1.,4.6),gg=exp2(lf); for(int i=0;i<4;i++){ float fi=float(i); vec2 qy=qb+y*gg*(1.5+.8*fi)+yy*gg*(fract(fi*.618)-.35)*1.4; N+=(uOdakD.y>0.&&lf<2.5?textureLod(uSahne,qy,0.).rgb:textureLod(uKopya,qy,uOdakD.y>0.?max(lf,3.4):lf).rgb)*.25; }
      }
      if(kb<1.)N=mix(textureLod(uSahne,kq,0.).rgb,N,kb); // incecik açıklık: öndeki cismin kenarı biraz uzar
    }
    if(wk<.996){ vec3 dik=normalize(cross(e3,kv)); Q=kupOku(kv,dik,acR,acT,bulanik(textureLod(uKup,kv,1.).a)); vec3 Kr=textureLod(uKopya,vUv,5.).rgb; if(nerede==2)Q*=mix(1.,clamp(parlaklik(Kr)/max(parlaklik(Q),1e-5),.35,1.4),.8); Q=max(Q,min(Kr*.38,Kr/(1.+40.*parlaklik(Kr)*uGunesI.w))*pow(1.-uGunesI.w,2.)); } // küpte cismin içi çıkarsa siyah yarık kalmaz
    if(wk<.996&&xk>.003){ // o yüzey ekranda bir cismin arkasındaysa renk ekrandaki yerinin bulanığından gelir: yanındaki keskin görüntüyle tonu tutar
      vec4 E=uGI*vec4(C+kv*(rs/xk),1.); if(E.w>1e-5){ vec2 q=E.xy/E.w*.5+.5,k=min(q,1.-q); float ke=.8*smoothstep(0.,.07,min(k.x,k.y))*(1.-smoothstep(nerede==2?1.03:1.12,nerede==2?1.12:1.5,sahneTers(q)*E.w)); if(ke>0.){ float le=uOdakD.y>0.?3.6:2.3; vec2 a=exp2(le)*.62/vec2(boy); vec3 K=vec3(0); for(int i=0;i<4;i++)K+=min(textureLod(uKopya,q+vec2((i&1)*2-1,(i&2)-1)*a,le).rgb,vec3(40.))*.25; Q=mix(Q,K,ke); } } }
    arka=mix(mix(Q,N,wk),arka,ekranPay);
  }
  if(sy>.005&&!yut){ // deliğin yakınından arkaya dolanan kalabalık görüntü: küpten, içe doğru artan bulanıklıkla; hep sürekli
    float fk=nerede==3?f:fv; vec3 kv=e1*cos(fk)+e2*sin(fk),dik=normalize(cross(e3,kv)); float ps=uKupB.x*.6366,pr=uI[1][1]*.5*float(boy.y);
    float lo=max(mix(1.4,4.0,hk)+log2(uKupB.x/512.),log2(max(max(min(acR,.7)*.35,bulanik(textureLod(uKup,kv,2.).a)*.9)*ps,1.))),g=exp2(lo)/ps*.62; vec3 y=vec3(0);
    for(int i=0;i<4;i++)y+=min(textureLod(uKup,kv+(dik*float((i&1)*2-1)+e3*float((i&2)-1))*g,lo).rgb,vec3(40.));
    // aynı yer ekranda da varsa rengi oradan: keskin bölgeyle arada ton farkı kalmaz
    vec4 E=nerede==3?uGI*vec4(kv,0.):uGI*vec4(C+kv*(rs/uv),1.); if(E.w>1e-5){ vec2 q=E.xy/E.w*.5+.5,k=min(q,1.-q); float ke=1.4*smoothstep(0.,.09,min(k.x,k.y))*(nerede==3?1.:smoothstep(1.0,2.6,1./(uv*BK))); if(ke>0.){ float le=clamp(lo+log2(pr/ps),0.,5.); vec2 a=exp2(le)*.62/vec2(boy); vec3 K=vec3(0); for(int i=0;i<4;i++)K+=min(textureLod(uKopya,q+vec2((i&1)*2-1,(i&2)-1)*a,le).rgb,vec3(40.)); K*=.25/max(uKupB.z,1e-3); vec3 yc=y*.25; float lc=ke*(parlaklik(yc)+1e-4); y=mix(y,K*4.,lc/(lc+parlaklik(K)+1e-4)); } } // ikisinden koyu olan ağır basar: diskin aydınlattığı moloz halkada ak leke olmaz
    y=max(y*.25,textureLod(uKup,kv,6.).rgb*.45)*uKupB.z; y/=1.+max(parlaklik(y)/disP-.6,0.)*.9; arka=mix(arka,y*mix(.52,1.,smoothstep(1.06,1.90,b/BK)),sy);
  }
  if(!yut&&cl<.17*BK){ float t=.92*(1.-smoothstep(0.,.17*BK,cl))*syE*(1.-on); if(t>.01){ vec2 a=2.6/vec2(boy); vec3 K=vec3(0); for(int i=0;i<4;i++)K+=min(textureLod(uKopya,vUv+vec2((i&1)*2-1,(i&2)-1)*a,2.4).rgb,vec3(40.))*.25; arka=mix(arka,K,t); pb*=1.-t; } } // halkanın su ve yer çizgisi yumuşak kapanır
  arka=uzk.rgb+uzk.a*arka; // öteki delik, diski ve halkası: hizalanınca bu deliğin çevresine halka gibi sarılır
  float kopI=0.,kopH=0.,kopR=0.; if(uKop.x>0.){ // iki gölge birbirine uzanan iki damla gibi köprülenir
    vec3 z2=normalize(uUz.xyz-uKam.xyz); float cz=-dot(z2,e1); vec3 p1=(V/-ct+e1)*r0,p2=(z2/cz+e1)*r0; float R2=uUz.w/uDelik.w*length(uKam.xyz-C)/length(uKam.xyz-uUz.xyz), d1=b/BK-1.,d2=mix(length(p1-p2)/BK,uAc,smoothstep(.0,1.,d1))-R2, kk=uKop.x, hh=max(kk-abs(d1-d2),0.)/kk, dd=min(d1,d2)-hh*hh*kk*.25, pp=px/BK; kopR=smoothstep(.02,-.05,d2)*smoothstep(0.,.5,kk);
    kopI=(1.-smoothstep(-pp,pp,dd))*smoothstep(-.09,-.02,d2); float gd=clamp(length(vec2(dFdx(dd),dFdy(dd)))/pp,.35,1.4); kopH=.9*smoothstep(0.,.85,hh)*exp(-kare1(dd/(max(.010,pp*.75)*gd))); arka*=1.-kopI; }
  if(yut){ arka=vec3(0); pb=0.; }
  arka*=mix(ort,1.,onK); pb*=mix(ort,1.,onK); // gölge yalnız gerçekten ufka düşen ışına: önden geçen parça ışıklı kalır
  float sk=son<.25?smoothstep(.012,nerede==1?.06:.22,son):1.; if(sk<1.)arka=mix(ham.rgb,arka,sk); // etki alanının kenarı hiçbir koşulda çizgi vermez
  // --- ince foton halkası: çok dolanan ışınların toplamı, piksel genişliğine göre yumuşatılır ---
  float hw=max(.010*BK,px*.75), hx=(b-BK*1.004)/hw, hal=exp(-hx*hx)*min(1.,.010*BK/hw*1.6);
  vec3 cev=textureLod(uKup,e1*-1.,9.).rgb*uKupB.z; float gd=1./max(1.+.21*b*a3,.3);
  vec3 hr=cev*.55+(disk?pow(uDiskRenk.rgb,vec3(1./clamp(1.25*gd,.4,3.)))*uDiskRenk.w*disP*gucI*1.1*pow(gd,2.):vec3(0));
  hal=max(hal*(1.-max(kopI,kopR)),kopH); if(uCin.z>0.){ float x=max(b/BK-1.,0.); hal=hal*(1.+5.*uCin.z)+uCin.z*(.9*exp(-x*7.)+.22*exp(-x*1.6))*step(BK,b); hr=mix(hr,vec3(1.,.90,.72)*uDiskRenk.w*disP*1.6,min(uCin.z,1.)); }
  arka+=hr*hal*uEtki.z*(1.-max(onK,on*smoothstep(1.2,2.2,1./uv)))*.8*clamp(pow(gd,2.5),.05,2.2);
  vec2 kayma=vec2(0),gq=vec2(dot(gK,X1),dot(gK,X2)),ga=dFdx(gq),gb=dFdy(gq); if(uKil[1].y>0.){ // geçmişin yeri: disk ve gölge delikle taşınır; bükülen arka plan, kaynağının hareketinin mercekten geçmiş hâliyle
    vec2 ks=uKil[0].zw+(vUv-uKil[0].xy)*uKil[1].x, B=vec2(boy); float mg=1.;
    vec2 kay=vec2(0),kq2=vuv,hz=vec2(0),ja=gx,jb=gy; bool var2=false;
    if(uzk.a<.5&&gec>.35){ kq2=uq; ja=ux; jb=uy; hz=texelFetch(uUzakZ,ivec2(uq*B),0).zw; var2=true; }
    else if(nerede==1&&ekranPay>.5&&gec>.35&&sy<.6){ var2=true;
#ifdef TERS_Z
      bool gk=texelFetch(uDerinlik,ivec2(vuv*B),0).r<=0.;
#else
      bool gk=texelFetch(uDerinlik,ivec2(vuv*B),0).r>=1.;
#endif
      if(gk){ vec3 y=pikselYon(vuv); vec4 a=uGI0*vec4(uKam.xyz+y*1e5,1.),c=uGIe*vec4(uKam.xyz+y*1e5,1.); hz=(a.xy/a.w-c.xy/c.w)*.5; } else hz=texelFetch(uHiz,ivec2(vuv*B),0).xy; }
    if(var2){ vec2 dq=(kq2-hz-(uKil[0].zw+(kq2-uKil[0].xy)*uKil[1].x))*B; float lx=dot(ja,ja),ly=dot(jb,jb),c=dot(ja,jb); if(max(lx,ly)<25.){ float a=lx+.03,e=ly+.03,dt=a*e-c*c; vec2 r=vec2(dot(ja,dq),dot(jb,dq)); kay=vec2(e*r.x-c*r.y,a*r.y-c*r.x)/max(dt,1e-4); float l=length(kay); kay*=min(1.,60./max(l,1e-3)); mg=1./sqrt(max(min(lx,ly),.05)); } }
    if(gec<=.35&&gP>.05){ vec2 dq=-uDiskB.w*pow(uDiskB.x/gR,1.5)*(uZaman.x-uZaman.y)*vec2(-gq.y,gq.x); float lx=dot(ga,ga),ly=dot(gb,gb),c=dot(ga,gb),k=.05*px*px; if(max(lx,ly)<90.*px*px){ float a=lx+k,e=ly+k,dt=a*e-c*c; vec2 r=vec2(dot(ga,dq),dot(gb,dq)); kay=vec2(e*r.x-c*r.y,a*r.y-c*r.x)/max(dt,1e-9); float l=length(kay); kay*=min(1.,16./max(l,1e-3)); } }
    kayma=vUv-ks-kay/B; if(!uzakMi)oY=vec4(kayma,clamp(mg,1.,4.)*(dar>.5&&gec>.3?-1.:1.),smoothstep(.012,.10,son)*mix(1.,.80,1.-gec)); }
  o=vec4(isik+gec*arka+hl,yut||gec<.6?dot(uDelik.xyz-uKam.xyz,-vec3(uG[0].z,uG[1].z,uG[2].z)):ham.a); // alan derinliği deliği ve diski net tutsun
  if(uzakMi){ oY=vec4(max(o.rgb-gec*(sk*pb*ekr+(1.-sk)*ham.rgb),0.),gec*(sk*pb+1.-sk)); oZ=vec4((nerede==1?vuv-vUv:vec2(0))*sk,kayma); }
#ifdef AYIKLA
  o.rgb=o.rgb*.35+(yut?vec3(0):nerede==1?vec3(0,.5,0)*ekranPay:nerede==2?vec3(.6,0,0):vec3(0,0,.8));
#endif
}`;


// Mercek çıktısının zamansal biriktirmesi. Işınlar her karede piksel altı kayar; geçmiş, yan çıktıdaki kaymayla taşınır ve komşuluğa kırpılır.
export const BIRIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
in vec2 vUv; layout(location=0) out vec4 o; layout(location=1) out vec4 oG; uniform sampler2D uHam,uSimdi,uYan,uGecmis; /* o: karenin kendisi, oG: gelecek karenin geçmişi (üstüne sonradan bir şey çizilmesin diye ayrı) */ uniform vec4 uKutu; uniform float uIlk; // kutu: bükülen bölge (piksel)
vec3 yk(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0,-.5)),dot(c,vec3(-.25,.5,-.25)));} vec3 ky(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
uniform highp sampler2D uGozD; uniform float uPozD; float pz=1.; // parlaklıklar o anki pozlamaya göre sıkıştırılır
vec3 ton(vec3 c){c*=pz;return c/(1.+max(c.r,max(c.g,c.b)));} vec3 tonT(vec3 c){return c/max(1e-4,1.-max(c.r,max(c.g,c.b)))/pz;}
vec3 kat(sampler2D t,vec2 uv){ vec2 b=vec2(textureSize(t,0)),p=uv*b,q=floor(p-.5)+.5,f=p-q; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2; vec2 t0=(q-1.)/b,t3=(q+2.)/b,t12=(q+w2/w12)/b;
  vec4 r=vec4(ton(textureLod(t,vec2(t12.x,t0.y),0.).rgb),1.)*w12.x*w0.y+vec4(ton(textureLod(t,vec2(t0.x,t12.y),0.).rgb),1.)*w0.x*w12.y+vec4(ton(textureLod(t,t12,0.).rgb),1.)*w12.x*w12.y+vec4(ton(textureLod(t,vec2(t3.x,t12.y),0.).rgb),1.)*w3.x*w12.y+vec4(ton(textureLod(t,vec2(t12.x,t3.y),0.).rgb),1.)*w12.x*w3.y; return max(r.rgb/r.a,vec3(0)); }
void coz(){
  ivec2 p=ivec2(gl_FragCoord.xy),a0=ivec2(uKutu.xy),a1=ivec2(uKutu.zw)-1; if(any(lessThan(p,a0))||any(greaterThan(p,a1))){ o=texelFetch(uHam,p,0); return; }
  pz=max(texelFetch(uGozD,ivec2(0),0).r*uPozD,.02); vec4 c0=texelFetch(uSimdi,p,0),y=texelFetch(uYan,p,0); o=c0; if(y.w<=.004||uIlk>.5)return; vec2 u2=vUv-y.xy; if(any(lessThan(u2,vec2(0)))||any(greaterThan(u2,vec2(1))))return;
  vec3 m1=vec3(0),m2=vec3(0),mn=vec3(1e9),mx=vec3(-1e9),kes=vec3(0); float kw=0.,n=0.; bool dar=y.z<0.; int s=int(abs(y.z)+.5); if(dar)s=max(s,2); // dar: iki yüzey arasında kalan incecik dolgu; rengini işaretsiz komşulardan alır
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ ivec2 q=clamp(p+ivec2(i,j),a0,a1); if(dar&&texelFetch(uYan,q,0).z<0.)continue; vec3 c=yk(ton(max(texelFetch(uSimdi,q,0).rgb,0.))); m1+=c; m2+=c*c; n+=1.; mn=min(mn,c); mx=max(mx,c); float w=exp((dar?-.3:-1.6)*float(i*i+j*j)); kes+=c*w; kw+=w; }
  if(s>1){ s=s+1; for(int k=0;k<8;k++){ ivec2 e=ivec2(k<3?-1:k<5?0:1,k==0||k==3||k==5?-1:k==1||k==6?0:1),q=clamp(p+e*s,a0,a1); if(dar&&texelFetch(uYan,q,0).z<0.)continue; vec3 c=yk(ton(max(texelFetch(uSimdi,q,0).rgb,0.))); m1+=c; m2+=c*c; n+=1.; mn=min(mn,c); mx=max(mx,c); if(dar){ kes+=c*.08; kw+=.08; } } } // büyüten yerde diş daha iri: komşuluk da genişler
  if(n<1.)return;
  vec3 sim=kes/kw; m1/=n; m2/=n; vec3 sg=sqrt(max(m2-m1*m1,0.)); float hz=length(y.xy*uEkran.xy),gm=mix(1.35,.95,clamp(hz*.06,0.,1.)); vec3 lo=max(mn,m1-gm*sg),hi=min(mx,m1+gm*sg);
  vec3 g=yk(kat(uGecmis,u2)),me=(lo+hi)*.5,ya=(hi-lo)*.5+1e-4,f=g-me; vec3 bf=abs(f/ya); float t=max(bf.x,max(bf.y,bf.z)); if(t>1.)g=me+f/t;
  float a=mix(.09,.24,clamp(hz*.03,0.,1.)); a=mix(a,.4,clamp((t-1.)*.12,0.,.5)); a=1.-(1.-a)*y.w; o=vec4(tonT(ky(mix(g,sim,a))),c0.a);
}
void main(){ coz(); oG=o; }`;
