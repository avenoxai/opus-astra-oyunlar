// Yutulma hareketi: köşe gölgelendiricide durumsuz (T'nin kapalı fonksiyonu) kırılma, uzama, sarmal.
// GLSL: `#include <yutma>` -> struct Nesne, yut(...), yutK(...). İşlemci tarafı: süre, menzil, giriş anları.
import { parca } from '../cekirdek/gl.js';

// Tür sırası: 0 cam 1 ahşap 2 taş 3 çelik 4 seramik 5 kumaş 6 sıvı 7 yaprak 8 toprak 9 canlı
// Zaman payları (süreye oranla): [direnme, uçtan uca gecikme, rastgele gecikme, yol, yol çeşitliliği]. Toplamları <= 1.
export const YUTMA_PAY = [
  [0.13, 0.10, 0.05, 0.50, 0.40], // cam: direnir, sonra hepsi bir anda
  [0.03, 0.42, 0.06, 0.44, 0.10], // ahşap: uçtan uca sökülür
  [0.05, 0.46, 0.05, 0.44, 0.00], // taş: blok blok, sıralı
  [0.22, 0.34, 0.00, 0.44, 0.00], // çelik: önce bütün hâlde eğilir, sonra tek şerit
  [0.17, 0.24, 0.05, 0.45, 0.16], // seramik: dilimler ayrılıp asılı kalır, sonra kenardan sırayla
  [0.00, 0.44, 0.00, 0.56, 0.00], // kumaş
  [0.00, 0.46, 0.00, 0.54, 0.00], // sıvı
  [0.00, 0.16, 0.24, 0.48, 0.22], // yaprak
  [0.00, 0.32, 0.14, 0.48, 0.10], // toprak
  [0.04, 0.34, 0.00, 0.62, 0.00], // canlı
];
// Davranış: [takla (radyan), hizalanma 0..1, gelgit uzaması, kızarma], [düşüş üssü, patlama itişi (R), yayılma, eğilme]
const YUTMA_HUY = [
  [[15, 0, 0.55, 0.45], [1.7, 1.25, 1.0, 0.0]],
  [[2.4, 1, 1.25, 0.9], [2.0, 0.16, 0.55, 0.22]],
  [[2.4, 0, 0.14, 0.6], [2.4, 0.06, 0.35, 0.02]],
  [[0, 1, 1, 1], [2.0, 0, 0, 0.5]],
  [[6, 0, 0.20, 0.16], [1.9, 0.25, 0.7, 0.02]],
  [[0, 1, 1, 0.55], [1.9, 0, 0, 0.4]],
  [[0, 1, 1, 0.3], [1.8, 0, 0, 0.35]],
  [[17, 0, 0.8, 0.7], [1.7, 0.25, 1.6, 0.0]],
  [[5, 0, 0.6, 0.5], [2.1, 0.12, 0.9, 0.0]],
  [[0, 1, 1, 0.2], [2.0, 0, 0, 0.2]],
];
const f1 = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
const v4 = (a) => `vec4(${a.map(f1).join(',')})`;

parca('yutma', /* glsl */`
struct Nesne { vec3 konum; float olcek; vec4 donme; float tYut; float sure; float hasar; float tohum; vec3 delikK; float delikR; vec3 hiz; float bayrak; vec4 renk; }; // renk.w: menzil paketi (yutma.js/menzil), 0 ise kestirilir
const vec4 YUT_P[10]=vec4[10](${YUTMA_PAY.map(p => v4(p.slice(0, 4))).join(',')}); // direnme, sıra, rastgele, yol
const float YUT_C[10]=float[10](${YUTMA_PAY.map(p => f1(p[4])).join(',')});         // yol çeşitliliği
const vec4 YUT_H[10]=vec4[10](${YUTMA_HUY.map(h => v4(h[0])).join(',')});           // takla, hizalanma, uzama, kızarma
const vec4 YUT_I[10]=vec4[10](${YUTMA_HUY.map(h => v4(h[1])).join(',')});           // düşüş üssü, patlama, yayılma, eğilme

float yAz(float a,float b,float x){return 1.-smoothstep(a,b,x);} // a'dan b'ye 1 -> 0
vec3 yDon(vec3 v,vec3 e,float a){float c=cos(a),s=sin(a);return v*c+cross(e,v)*s+e*(dot(e,v)*(1.-c));}
vec3 yArk(vec3 v,vec3 a,vec3 b,float w){vec3 x=cross(a,b);float s=length(x);return s<1e-5?v:yDon(v,x/s,atan(s,dot(a,b))*w);} // a'yı b'ye en kısa yaydan w kadar çeviren dönüş

// Nesnenin ortak yörünge bilgisi: bütün parçalar aynı dönüş ailesini paylaşır, cisim yırtılmadan akar.
struct YutN { vec3 N0,ax; float eg; vec3 ck,cs; float Rk,Rs,ge; }; // ge: disk düzlemine geç yatma (yutUst)
struct YutY { vec3 m; float r,fi,wt; vec3 u,t,n; vec2 ak; }; // m: konum, u/t/n: dışa, dönüş yönüne, eksene; ak: akış yönü (u,t)

YutN yutKur(Nesne o,vec4 delik,vec3 D){
  YutN N; N.ck=o.delikK; N.cs=delik.xyz; N.Rk=o.delikR; N.Rs=delik.w; N.ge=0.;
  vec3 U=normalize(o.konum-o.delikK+vec3(1e-5,2e-5,1e-5));
  vec3 s=vec3(sin(o.tohum*12.9+1.),0.,cos(o.tohum*7.7)), d=D+.22*s; // cisim tam eksendeyse düzlemi tohum seçer
  N.N0=normalize(d-U*dot(d,U)); vec3 x=cross(N.N0,D); float l=length(x); N.ax=l<1e-4?vec3(1,0,0):x/l; N.eg=atan(l,dot(N.N0,D)); return N;
}
// Küçük delikte (masa, bahçe) seramik ve metal: dönüş düzlemi, cismin kameraya göre yanına bakıp eğilir; parça deliğin önünden değil tepesinden aşar, kara daire hep açık kalır
YutN yutUst(YutN N,Nesne o,vec4 delik,vec3 D){ float w=1.-smoothstep(.22,.50,o.delikR); if(w<=0.) return N; vec3 f=delik.xyz-uKam.xyz; f.y=0.; f=normalize(f+1e-6); vec3 U=normalize(o.konum-o.delikK+vec3(1e-5,2e-5,1e-5)); float yn=clamp(dot(U,vec3(-f.z,0.,f.x))*2.2-.6,-1.,1.); N.ge=w*abs(yn); vec3 a=mix(N.N0,normalize(D*mix(.55,-.12,step(0.,yn))-f*(.85*yn)),N.ge); N.N0=normalize(a-U*dot(a,U)); vec3 x=cross(N.N0,D); float l=length(x); N.ax=l<1e-4?vec3(1,0,0):x/l; N.eg=atan(l,dot(N.N0,D)); return N; }
// Kara dairenin önüne giren parça küçülüp yok olur (yutuldu); 1: dokunma
float yutOn(vec3 m,vec4 delik,float w){ if(w<=0.) return 1.; vec3 k=delik.xyz-uKam.xyz; float L=length(k); vec3 e=k/max(L,1e-6),v=m-uKam.xyz; float t=dot(v,e),b=length(v-e*t)*L/max(t*delik.w,1e-6); return mix(1.,smoothstep(.62,1.18,b),smoothstep(-.1,.45,(L-t)/delik.w)*w); }
vec3 yutDon(YutN N,YutY y,vec3 v){return yDon(yDon(v,N.N0,y.fi),N.ax,N.eg*y.wt);}

// v0: yakalanma anındaki delik merkezine göre yer, s: 0..1 yol payı. s=0'da konum ve hız kesintisiz.
YutY yutYol(YutN N,vec3 v0,float s,float us,float fk){
  YutY y; float r0=max(length(v0),1e-6*N.Rk+1e-9), w=smoothstep(0.,.85,s), R=mix(N.Rk,N.Rs,w);
  float rE=min(.88*R,.66*r0), lt=log(r0/rE), r=rE+(r0-rE)*pow(max(1.-pow(s,us),0.),1.45), L=clamp(log(r0/r)/lt,0.,1.);
  float Fi=(4.2+1.7*min(lt,3.))*fk, L7=pow(L,.7);
  y.fi=Fi*L*L7; y.wt=smoothstep(.1+.45*N.ge,.8+.40*N.ge,y.fi/3.1416); y.r=r;
  vec3 u0=v0/r0; float h=dot(u0,N.N0); u0-=N.N0*(h*.82*y.wt); // düzlem dışı pay diske doğru basılır
  vec3 q=yutDon(N,y,u0); y.n=yDon(N.N0,N.ax,N.eg*y.wt); y.u=normalize(q-y.n*dot(q,y.n)+y.n*1e-6); y.t=cross(y.n,y.u);
  y.ak=normalize(vec2(-lt,Fi*1.7*L7)+vec2(-1e-4,0)); y.m=mix(N.ck,N.cs,w)+q*r; return y;
}
float yutTitre(float R){return 34.*exp2(-.35*max(0.,floor(log2(max(R,1e-4)/.05))));} // titreme sıklığı: büyük delikte ağır
float yutYakin(vec3 q,vec3 d,float R){float x=min(1.,1.5*R/(length(q-d)+1e-9));return x*x;}
vec2 yutMenzil(Nesne o){ if(o.renk.w>1.){float k=floor(o.renk.w),u=1e-3*exp2(k/64.);return vec2(fract(o.renk.w)*u,u);} float d=length(o.konum-o.delikK);return vec2(max(d*.5,o.delikR*.8),d*1.5); }

// Masa üstünde iri metal (semaver, çaydanlık, kaşık): bükülmeden önce bütün hâlde deliğin yanına ve öne süzülür, ne olduğu okunur
vec3 yutGos(Nesne o,YutN N,float t,float B){ float w=(1.-smoothstep(.16,.30,N.Rk))*smoothstep(.8,1.6,B/N.Rk)*smoothstep(0.,.21*o.sure,t); if(w<=0.) return vec3(0); vec3 f=N.cs-uKam.xyz; f.y=0.; f=normalize(f+1e-6); vec3 sg=vec3(-f.z,0.,f.x),v=o.konum-N.cs; float x=dot(v,sg); return (sg*(clamp(x*4./N.Rk,-1.,1.)*max(2.1*N.Rs-abs(x),0.))-f*(max(dot(v,f),0.)+.45*N.Rk)+vec3(0.,.35*N.Rk,0.))*w; }
// Akan malzemede (çelik, kumaş, sıvı) tek noktanın yolu
vec3 yutAk(vec3 q,Nesne o,YutN N,float T,float t,vec3 dk,float Rk,float hs,vec2 mz,int tur,out YutY y,out float s){
  float ya=yutYakin(q,dk,Rk), fr=yutTitre(Rk); vec3 g=normalize(dk-q);
  vec3 a=q+g*(Rk*YUT_I[tur].w*.55*hs*hs*ya)+sin(T*fr*vec3(1.,1.17,.9)+vec3(0,2,4)+dot(q-o.konum,vec3(3.,5.,4.))/max(Rk,1e-6)*.3)*(Rk*.009*hs*hs*ya);
  s=0.; y.r=length(q-dk); if(t<=0.) return a; if(tur==3) a+=yutGos(o,N,t,mz.y-mz.x);
  vec4 P=YUT_P[tur]; vec3 kay=cross(N.N0,normalize(o.konum-N.ck))*(.45*(mz.y-mz.x)); // sıra kaynağı yana kaydırılır: bir uç hep önden gider
  float x=clamp((length(q-N.ck-kay)-mz.x)/(mz.y-mz.x),0.,1.), d=o.sure*(P.x+P.y*x); s=clamp((t-d)/(o.sure*P.w),0.,1.);
  float pr=smoothstep(0.,1.,t/(d+.02*o.sure)); a+=g*(min(Rk,y.r*.4)*YUT_I[tur].w*pr*(1.-.6*x));
  if(tur==5){float f=dot(q-o.konum,vec3(1.,.7,1.3))/(mz.y-mz.x)*14.-T*9.;a+=normalize(kay+vec3(0,1e-3,0))*(sin(f)*.07*(mz.y-mz.x)*smoothstep(0.,.25,t/o.sure)*(1.-s*.6));}
  float th=.3*o.sure; a+=o.hiz*(th*(1.-exp(-t/th))*(1.-s));
  y=yutYol(N,a-N.ck,s,YUT_I[tur].x,1.); return y.m;
}

void yut(inout vec3 p,inout vec3 n,vec3 c,vec3 e,vec4 z,int tur,Nesne o,float T,vec4 delik,vec3 D,out float isi,out float yok){
  isi=0.;yok=0.; float t=T-o.tYut; if(t<=0.&&o.hasar<=0.) return;
  if(t>=o.sure&&t>0.){yok=1.;p=delik.xyz;return;}
  tur=clamp(tur,0,9); vec4 P=YUT_P[tur],H=YUT_H[tur],I=YUT_I[tur]; bool son=t>0.;
  vec3 dk=son?o.delikK:delik.xyz; float Rk=son?o.delikR:delik.w, ts=son?t/o.sure:0.;
  float hs=son?mix(o.hasar,1.,smoothstep(0.,max(P.x,.06),ts)):o.hasar; vec2 mz=son?yutMenzil(o):vec2(0,1);
  YutN N; YutY y; float s; if(son){ N=yutKur(o,delik,D); if(tur==3||tur==4||tur==5) N=yutUst(N,o,delik,D); }

  if(tur==3||tur==5||tur==6||tur==9){ // ---- AKANLAR: her nokta kendi yarıçapıyla düşer
    float B=son?mz.y-mz.x:Rk*2.; vec3 l=p-c, lp=l-e*dot(l,e); float kp=tur==5?0.:1.-smoothstep(.12,.34,length(lp)/B); lp*=kp; vec3 q=p-lp; // ince kesit eksene bağlı kalır
    vec3 m=yutAk(q,o,N,T,t,dk,Rk,hs,mz,tur,y,s); if(!son){p=m+lp;return;}
    float h=B*.012, s2; YutY y2; vec3 tg=(yutAk(q+e*h,o,N,T,t,dk,Rk,hs,mz,tur,y2,s2)-m)/h; float lam=length(tg); tg=lam>1e-4?tg/lam:y.t;
    vec3 e1=yutDon(N,y,e); lp=yArk(yutDon(N,y,lp),e1,tg,1.); n=yutDon(N,y,n);
    n=yArk(n,e1,tg,1.); float bur=2.6*s*s; lp=yDon(lp,tg,bur); n=yDon(n,tg,bur); // burulma
    float mu=clamp(pow(max(lam,.2),-.32),.40,1.12), gir=yAz(.86,1.,s);
    float x=dot(q-o.konum,vec3(1.,1.3,.8))/B, bog=tur==6?smoothstep(1.3,3.,lam)*.92:tur==3?smoothstep(4.5,9.,lam)*.8*smoothstep(.55,.8,ts):0.; /* çelik ancak son üçte birde kopar */
    mu*=1.-bog*(.5+.5*cos(x*(tur==6?70.:26.)+o.tohum*6.)); // boğum: sıvı damlalara, çelik kopuk parçalara
    if(tur==3) gir*=yutOn(m,delik,(1.-smoothstep(.22,.50,Rk))*smoothstep(.02,.15,s));
    p=m+lp*(mu*gir); isi=H.w*yAz(1.15,3.2,y.r/mix(Rk,delik.w,s))*smoothstep(.12,.7,s); isi=max(isi,H.w*.42*smoothstep(1.5,4.,lam)*smoothstep(.1,.6,s)); return;
  }

  // ---- KIRILANLAR: parça bütün kalır, taklaya ve gelgite uğrar
  vec3 g=normalize(dk-c), ek=normalize(z.xyz-.5+vec3(1e-3,2e-3,3e-3)); float ya=yutYakin(c,dk,Rk), fr=yutTitre(Rk), h2=hs*hs, sek=son?1.-smoothstep(.0,.5,ts):1.;
  float ac=tur==2?.03:tur==0?.045:.04; vec3 l=p-c;
  vec3 q=c+(c-o.konum)*(ac*h2*(.3+z.x))+sin(T*fr*vec3(1.,1.17,.9)+z.xyz*40.)*(Rk*(tur==2?.008:.013)*h2*sek)+g*(Rk*(tur==2?.03:.09)*h2*ya);
  float a0=(z.y-.5)*(tur==2?.10:.24)*h2; l=yDon(l,ek,a0); n=yDon(n,ek,a0);
  if(!son){p=q+l;return;}
  float x=clamp((length(c-dk)-mz.x)/(mz.y-mz.x),0.,1.), d=o.sure*(P.x+P.y*x+P.z*z.w); s=(t-d)/(o.sure*P.w*(1.+YUT_C[tur]*z.z)); if(s>=1.){yok=1.;p=delik.xyz;return;} s=max(s,0.);
  if(tur==4){ float B=mz.y-mz.x,ay=smoothstep(.02,P.x,ts),do4=1.35*smoothstep(0.,P.x+.22,ts)*(1.-smoothstep(.18,.40,B)); vec3 ust=vec3(0,1,0),rv=yDon(q-o.konum,ust,do4); l=yDon(yDon(l,ust,do4),ek,(z.y-.5)*.75*ay); n=yDon(yDon(n,ust,do4),ek,(z.y-.5)*.75*ay); q=o.konum+rv+vec3(rv.x,0.,rv.z)*(mix(.30,.42,smoothstep(.3,.7,B))*ay)+ust*(min(Rk,B)*(.06+.16*z.x)*ay); } // tabak dönerken, mermer yerinde çatlar: dilimler ayrılır
  float pr=smoothstep(0.,1.,t/(d+.02*o.sure)); q+=g*(min(Rk,length(c-dk)*.4)*I.w*pr*(1.-.7*x)); if(tur==1) l+=e*(dot(l,e)*.10*pr*(1.-x)); // ahşap önce esner
  float th=.3*o.sure; q+=o.hiz*(th*(1.-exp(-t/th))*(1.-min(s*1.5,1.)));
  float tp=max(t-d,0.)/o.sure; vec3 dis=normalize(c-o.konum-vec3(0,.3,0)*(mz.y-mz.x)+(z.wzy-.5)*(mz.y-mz.x)*.5); q+=dis*(I.y*min(Rk,mz.y-mz.x)*(.25+z.y)*(1.-exp(-tp/.09))); // patlama itişi
  y=yutYol(N,q-dk,s,I.x,1.+(z.w-.5)*.22*I.z); vec3 m=y.m+y.n*(sin(3.1416*s)*Rk*.34*I.z*(z.x-.5));
  if(tur==7) m+=(y.n*sin(s*19.+z.x*6.)+y.u*cos(s*15.+z.y*6.))*(Rk*.16*s*(1.-s));
  float tk=H.x*(z.y-.5)*2.*(tur==0||tur==7||tur==4?s:s*s*(1.5-.5*s)); if(H.y>0.) tk*=yAz(.1,.55,s); vec3 ek2=normalize(ek+vec3(.3,-.2,.25)); l=yDon(l,ek2,tk); n=yDon(n,ek2,tk);
  if(H.y>0.){ vec3 v0=q-dk,u0=normalize(v0),t0=normalize(cross(N.N0,u0)+1e-6),f0=t0*y.ak.y+u0*y.ak.x; vec3 uc=-g,tc=normalize(cross(N.N0,uc)+1e-6); float yn=dot(e,tc-uc*.3)<0.?-1.:1.; /* işaret dinlenme yerinden: yolda değişmez */ vec3 a=yDon(e,ek2,tk)*yn; float w=smoothstep(0.,.42,s), yu=(z.x-.5)*9.*s*s; l=yDon(yArk(l,a,f0,w),f0,yu); n=yDon(yArk(n,a,f0,w),f0,yu); } // kıymık akışa döner
  l=yutDon(N,y,l); n=yutDon(N,y,n);
  float R=mix(Rk,delik.w,smoothstep(0.,.85,s)), ge=min(2.1*R/y.r,3.2); ge*=ge; float gir=yAz(.88,1.,s), lam=1.+H.z*ge*smoothstep(.05,.5,s), mu=inversesqrt(lam)*gir; // gelgit
  if(tur==4) l*=yutOn(m,delik,(1.-smoothstep(.22,.50,Rk))*smoothstep(.02,.15,s));
  vec3 f=y.u*y.ak.x+y.t*y.ak.y, b=y.u*y.ak.y-y.t*y.ak.x; vec3 k=vec3(dot(l,f)*lam,dot(l,b)*mu,dot(l,y.n)*mu), nk=normalize(vec3(dot(n,f)/lam,dot(n,b)*sqrt(lam),dot(n,y.n)*sqrt(lam))+1e-6);
  float de=2.1*tanh(k.x*y.ak.y/(y.r*2.1)), bw=smoothstep(.12,.55,s)*(tur==2||tur==4?.15+.85*smoothstep(.87,1.,s):1.); vec3 u1=y.u*cos(de)+y.t*sin(de), t1=cross(y.n,u1); // uzun parça sarmala sarılır
  vec3 duz=f*k.x+b*k.y, eg=u1*(y.r*exp(de*y.ak.x/max(y.ak.y,.25)*bw)+k.y*y.ak.y)-t1*(k.y*y.ak.x)-y.u*y.r;
  p=m+mix(duz,eg,bw)+y.n*k.z; n=normalize(mix(f*nk.x+b*nk.y,(u1*y.ak.x+t1*y.ak.y)*nk.x+(u1*y.ak.y-t1*y.ak.x)*nk.y,bw)+y.n*nk.z);
  isi=H.w*yAz(1.1,tur==1?3.4:2.8,y.r/R)*smoothstep(.12,.6,s)*(.65+.35*z.x);
}
// Yalnız konum (hız tamponu ve gölge için)
vec3 yutK(vec3 p,vec3 c,vec3 e,vec4 z,int tur,Nesne o,float T,vec4 delik,vec3 D){vec3 n=vec3(0,1,0);float a,b;yut(p,n,c,e,z,tur,o,T,delik,D,a,b);return p;}
`);

// ---------------------------------------------------------------- işlemci tarafı
const sin01 = (x) => Math.min(1, Math.max(0, x));
const AGIRLIK = [0.95, 1.3, 1.65, 1.4, 1.1, 1.25, 1.0, 1.35, 1.2, 1.2];
// Nesnenin tamamının yutulma süresi (sn). boy: en uzun kenar (m), R: yakalanma anındaki delik yarıçapı
export function yutmaSuresi(tur, boy, R) { return AGIRLIK[tur] * 1.12 * Math.pow(Math.max(boy, R, 0.01) / 0.1, 0.17) * (1 + 0.22 * sin01((boy / Math.max(R, 1e-6) - 2) / 4)); }
// Yakalanma anında en yakın/en uzak uzaklık (dünya kutusundan) -> Nesne.renk.w
export function menzil(kutuMin, kutuMax, delikK) {
  let yk = 0, uz = 0; for (let k = 0; k < 3; k++) { const a = kutuMin[k] - delikK[k], b = kutuMax[k] - delikK[k]; const n = a > 0 ? a : b < 0 ? -b : 0; yk += n * n; uz += Math.max(a * a, b * b); }
  return menzilPaketle(Math.sqrt(yk), Math.sqrt(uz));
}
export function menzilPaketle(yakin, uzak) { const k = Math.max(1, Math.ceil(64 * Math.log2(Math.max(uzak, 1.02e-3) / 1e-3))), u = 1e-3 * 2 ** (k / 64); return k + Math.min(0.98, yakin / u); }
export function menzilAc(w) { const k = Math.floor(w), u = 1e-3 * 2 ** (k / 64); return [(w - k) * u, u]; }
export const ilkKopma = (tur, tYut, sure) => tYut + YUTMA_PAY[tur][0] * sure;                                // çatırtı, şıngırtı sesi
export const ilkGiris = (tur, tYut, sure) => tYut + (YUTMA_PAY[tur][0] + YUTMA_PAY[tur][3]) * sure;        // ilk parça ufukta
export const tamYutulma = (tYut, sure) => tYut + sure;                                                   // son parça ufukta
export function yutulanOran(tur, tYut, sure, T) { const a = ilkGiris(tur, tYut, sure), b = tamYutulma(tYut, sure); const x = sin01((T - a) / (b - a)); return x * x * (3 - 2 * x); } // büyüme için 0..1
// Ses için: n parçanın kopma ve ufka giriş anları (yakından uzağa, küçük düzensizlikle)
export function parcaAnlari(tur, tYut, sure, n) { const [b, s, r, y, c] = YUTMA_PAY[tur]; return Array.from({ length: n }, (_, i) => { const x = n > 1 ? i / (n - 1) : 0, z = (i * 0.618034) % 1, z2 = (i * 0.754878) % 1, k = b + s * x + r * z; return { kopma: tYut + k * sure, giris: tYut + (k + y * (1 + c * z2)) * sure }; }); }
