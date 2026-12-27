// Bardağın kırılması: ince kabuk cam kırıkları ve serbest damlacıklar (çayın gövdesi: sivi.js). Hepsi T'nin kapalı fonksiyonu.
// İşlemci tarafı yalnız duruşu (uKon, uDon, uDk) verir; hareket köşe gölgelendiricide, yörünge ailesi yutma.js ile ortak.
import { parca } from '../cekirdek/gl.js'; import './sivi.js';

// Diskin önünden geçen saydam parça: disk sonradan çizildiği için arkasındaki ışığı burada kestirilir
parca('diskArka', /* glsl */`
float tersYum(float a,float b,float x){ return 1.-smoothstep(a,b,x); }
// deliğin tam önündeki ince parça bükme geçişinde kara leke olur: orada çizilmez
bool delikOnu(vec3 P){ vec3 k=uDelik.xyz-uKam.xyz; float L=length(k); vec3 e=k/L,v=P-uKam.xyz; float t=dot(v,e); return t<L&&length(v-e*t)*L<1.08*uDelik.w*t; }
vec3 diskArka(vec3 P,vec3 d){ float b=dot(d,uDisk.xyz); b=abs(b)<.02?(b<0.?-.02:.02):b; float t=dot(uDelik.xyz-P,uDisk.xyz)/b; float r=length(P+d*t-uDelik.xyz)/uDelik.w; return t>0.?uDiskI.rgb*.62*smoothstep(1.,1.35,r)*(1.-smoothstep(1.9,2.8,r)):vec3(0); }
`);

parca('kirilma', /* glsl */`
#include <Kare>
#include <ortak>
#include <yutma>
#include <diskArka>
// [0] şimdi, [1] önceki kare. uKon: taban (dünya), ölçek; uDk: sürüklenen delik merkezi, R; uOl: patlamadan beri sn, süre, tohum, patlama anı (sn); uUz: en yakın, en uzak, masa y, yarıçap
uniform vec4 uKon[2],uDon[2],uDk[2],uOl[2],uUz,uEks; uniform vec3 uBar; // uBar: çay üstü y, çay altı y, çayın deliğe eğimi; uEks: gösterinin dönüş ekseni (kameraya göre), w: 0 yok 1 var
Nesne kNesne(int i){ return Nesne(uKon[i].xyz,uKon[i].w,uDon[i],0.,uOl[i].y,1.,uOl[i].z,uDk[i].xyz,uDk[i].w,vec3(0),0.,vec4(1)); }
vec4 kDelik(int i){ return i==0?uDelik:uDelikE; }
// Yörünge: deliğin çevresinde geniş, öne eğik bir halka; önce savrulur, sonra sarmalla iner ve diskin düzlemine oturur. s=0'da yer ve hız kesintisiz.
YutN kKur(Nesne o,vec4 dl){ YutN N; N.ck=o.delikK; N.cs=dl.xyz; N.Rk=o.delikR; N.Rs=dl.w; vec3 D=uDisk.xyz,U=normalize(o.konum-o.delikK+vec3(1e-5,2e-5,1e-5)),d=D+.12*vec3(sin(o.tohum*12.9+1.),0.,cos(o.tohum*7.7)); d=normalize(d-U*dot(d,U)); N.N0=normalize(d-U*.62); if(uEks.w>.5){ vec3 a=uEks.xyz; N.N0=normalize(a-U*dot(a,U)); } vec3 x=cross(N.N0,D); float l=length(x); N.ax=l<1e-4?vec3(1,0,0):x/l; N.eg=atan(l,dot(N.N0,D)); return N; }
YutY kYol(YutN N,vec3 v0,float s,float us,float fk,float kab){
  YutY y; float r0=max(length(v0),1e-6*N.Rk+1e-9),w=smoothstep(0.,.85,s),R=mix(N.Rk,N.Rs,w),rE=min(.88*R,.66*r0),r=rE+(r0-rE)*pow(max(1.-pow(s,us),0.),1.45)+R*kab*pow(max(sin(3.14159*pow(s,.8)),0.),1.3);
  y.fi=8.*fk*pow(s,1.5); y.wt=smoothstep(.5,.95,s); y.r=r; vec3 u0=v0/r0; u0-=N.N0*(dot(u0,N.N0)*.9*smoothstep(0.,.35,s));
  vec3 q=yutDon(N,y,u0); y.n=yDon(N.N0,N.ax,N.eg*y.wt); y.u=normalize(q-y.n*dot(q,y.n)+y.n*1e-6); y.t=cross(y.n,y.u); y.ak=normalize(vec2(-.10-.55*smoothstep(.5,1.,s),1.)); y.m=mix(N.ck,N.cs,w)+q*r; y.m.y+=R*.45*sin(3.14159*s); // halka biraz yukarıda döner: masadan ve diskten ayrı okunur
 
  float yer=uUz.z+N.Rk*.20,a=y.m.y-yer; if(uUz.z>-1e5) y.m.y=yer+.5*(a+sqrt(a*a+N.Rk*N.Rk*.02)); // masanın altına inmez
  return y; }
float sn1(float x){ return smoothstep(0.,1.,x); }
#ifdef GOLGE
uniform mat4 uCizM;
#endif
`);

export const KIRIK_VS = /* glsl */`
#include <kirilma>
layout(location=0) in vec4 aK; layout(location=1) in vec3 aN; layout(location=2) in vec4 aM; // konum+kenar, normal, merkez+no
out vec3 vP; out vec3 vN; out vec4 vS; out vec4 vO; out float vKe; flat out vec4 vZ; out float vIsi; out vec3 vYer;
bool parcaYol(int i,out vec3 p,out vec3 n,out float isi){
  Nesne o=kNesne(i); vec4 dl=kDelik(i); float t=max(uOl[i].x,0.),sure=uOl[i].y,Rk=o.delikR,ol=o.olcek; vec3 dk=o.delikK; isi=0.;
  vec4 z=vec4(h12(vec2(aM.w,uOl[i].z)),h12(vec2(aM.w+.5,uOl[i].z*3.)),h12(vec2(aM.w+.25,uOl[i].z*7.)),h12(vec2(aM.w+.75,uOl[i].z*11.)));
  vec3 c=o.konum+qdon(o.donme,aM.xyz*ol),l=qdon(o.donme,(aK.xyz-aM.xyz)*ol),orta=o.konum+qdon(o.donme,vec3(0,.045,0)*ol),ek=normalize(z.xyz-.5+vec3(1e-3,2e-3,3e-3)); n=qdon(o.donme,aN);
  vec3 g=normalize(dk-c),dis=c-orta; dis.y*=.55; float yak=1.-smoothstep(.02,.07,length(aM.xyz-vec3(.024,.047,0)));
  dis=normalize(normalize(dis+1e-5)+(z.wzy-.5)*.75+vec3(0,.22,0)+g*.25*yak);
  float yak2=0.,onde=0.; if(uEks.w>.5){ vec3 bk=normalize(vec3(uEks.x,0.,uEks.z)); float b=dot(normalize(c-orta),bk); yak2=b*b; onde=smoothstep(.1,.8,b*(uEks.y>0.?-1.:1.)); /* kayıttaki bakış yönü: geri sarınca aynı */ dis=normalize(dis-g*(max(dot(dis,g),0.)*.9)-bk*(dot(dis,bk)*.80)+vec3(0,(c.y>orta.y?.35:-.30)*yak2,0)+1e-5); } float A=ol*uUz.w*(.80+1.45*z.x*z.x+.55*yak*z.y+.55*yak2+1.5*yak2*onde),u=1.-exp(-t/.060),td=min(t,.30*sure); vec3 q=c+dis*(A*(u+.35*td/sure)); q.y-=.16*td*td*(.3+z.z); // sert patlama, sonra asılı kalış
  q.y=max(q.y,uUz.z+.002*ol);
  float x=clamp((length(c-dk)-uUz.x)/(uUz.y-uUz.x),0.,1.),d=sure*(.145+.09*x+.18*z.w),yol=sure*(.44+.13*z.z),s=(t-d)/yol; if(s>=1.) return false; s=max(s,0.);
  YutN N=kKur(o,dl); YutY y=kYol(N,q-dk,s,1.8,(.85+.30*z.w)*mix(1.,.62,uEks.w),(.75+1.35*z.y)*mix(1.,.75,uEks.w)); vec3 m=y.m+y.n*(sin(3.1416*s)*Rk*1.1*(z.x-.5));
  float hz=(2.2+6.5*z.y)*(z.z<.5?-1.:1.)*(1.-.45*smoothstep(.006,.02,length(l)+length(aK.xyz-aM.xyz)*.5)),a=hz*(t+.05*(1.-exp(-t/.05))); l=yDon(l,ek,a); n=yDon(n,ek,a); l=yutDon(N,y,l); n=yutDon(N,y,n);
  float R=mix(Rk,dl.w,smoothstep(0.,.85,s)),ge=2.1*R/y.r; ge*=ge; float gir=yAz(.88,1.,s),lam=1.+.8*ge*smoothstep(.08,.6,s),mu=inversesqrt(lam)*gir; // gelgitte akış boyunca uzar
  vec3 f=y.u*y.ak.x+y.t*y.ak.y,b=cross(y.n,f); vec3 k=vec3(dot(l,f)*lam,dot(l,b)*mu,dot(l,y.n)*mu); p=m+f*k.x+b*k.y+y.n*k.z; n=normalize(f*(dot(n,f)/lam)+b*(dot(n,b)*sqrt(lam))+y.n*(dot(n,y.n)*sqrt(lam))+1e-6);
  isi=.45*yAz(1.1,2.2,y.r/R)*smoothstep(.3,.8,s); return true;
}
void main(){
  float i2; vec3 p2,n2; vKe=aK.w; vYer=aK.xyz; vZ=vec4(h11(aM.w+3.),h11(aM.w+7.),h11(aM.w+13.),exp(-max(uOl[0].x,0.)/.07)); // w: patlama çakması
  if(!parcaYol(0,vP,vN,vIsi)){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef GOLGE
  gl_Position=uCizM*vec4(vP,1.); return;
#endif
  if(!parcaYol(1,p2,n2,i2)) p2=vP;
  gl_Position=uGI*vec4(vP,1.); vS=uGI0*vec4(vP,1.); vO=uGIe*vec4(p2,1.);
}`;

// Kırılma yüzü (KENAR): opak, ışık içeride döner. Yüz: ince kabuk, arkası görünür; yalnız yansıma ve ince yeşil peçe eklenir.
export const KIRIK_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <diskArka>
#include <delikGor>
uniform samplerCube uKup; uniform vec4 uKupB; vec3 kupO(vec3 d,float iz){return textureLod(uKup,d,clamp(log2(max(iz,1e-5)*uKupB.x*.64),0.,uKupB.y)).rgb;}
in vec3 vP; in vec3 vN; in vec4 vS; in vec4 vO; in float vKe; flat in vec4 vZ; in float vIsi; in vec3 vYer;
layout(location=0) out vec4 o0;
#ifdef KENAR
uniform sampler2D uSahneKopya; layout(location=1) out vec2 o1;
#endif
vec3 gunesC(vec3 r,float s){ float k=max(dot(r,uGunes.xyz),0.); return uGunesI.rgb*exp((k-1.)/(s*s))*.16/(s*s); }
vec3 kupD(vec3 P,vec3 d,float iz){ vec4 g=delikGor(P,d,.06+iz*.5); return min(kupO(d,iz),vec3(30.))*g.a+g.rgb; } // çevre + önündeki delik
void main(){
  vec3 V=normalize(uKam.xyz-vP),N=normalize(vN); float uz=length(uKam.xyz-vP);
#ifdef KENAR
  vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,N),r2=cross(N,px); float kx=dFdx(vKe),ky=dFdy(vKe),dt=dot(px,r1); vec3 S=normalize((r1*kx+r2*ky)*(dt<0.?-1.:1.)+1e-9); // S: camın kalınlık yönü
  if(delikOnu(vP)) discard;
  vec3 w=vYer*vec3(620.,800.,710.); N=normalize(N+.15*vec3(sin(w.y+1.3*sin(w.x*.6)),sin(w.z+1.7*sin(w.y*.5)),sin(w.x+1.5*sin(w.z*.7)))+.07*sin(w.zxy*3.1+vZ.xyz*9.)); // midye kabuğu dalgası
  if(dot(N,V)<0.) N=-N; float nv=clamp(dot(N,V),.03,1.),F=.04+.96*pow(1.-nv,5.); vec3 R=reflect(-V,N),T=refract(-V,N,1./1.52);
  // ışın camın iki yüzü arasında sekerek ilerler: kalınlık boyunca kaçıncı sekmede olduğu bant bant görünür
  float yp=.5+.5*sin(w.x*.31+1.9*sin(w.y*.17+vZ.x*6.)+1.3*sin(w.z*.23)),yol=.004+.011*vZ.y+.006*yp,v=dot(T,S),k=vKe+v*yol/.0021+.25*vZ.x,m=floor(k),f=k-m; vec3 D=mod(m,2.)<.5?T:T-2.*v*S; float sn=smoothstep(0.,.10,min(f,1.-f)); vec3 sg=exp(-vec3(27.,5.,16.)*(yol+.003)); // yeşil: demirli camın içinde uzun yol
  vec2 kr=(mat3(uG)*(D+V)).xy; vec3 Z=textureLod(uSahneKopya,clamp(gl_FragCoord.xy*uEkran.zw+kr*vec2(uEkran.y*uEkran.z,1.)*.085,0.,1.),0.).rgb; // arkadaki sahne ve çay
  vec3 E=kupD(vP,normalize(D+.35*dot(D,V)*N),.03),ln_=vec3(pow(.5+.5*cos(6.2832*(vKe*1.7+vZ.z+.5*yp)),5.)),c=mix(min(Z,vec3(9.))*sg*vec3(.46,.64,.55),E*sg*1.55,clamp(.10+.90*ln_,0.,1.))*(.62+.38*sn)*mix(.55,1.3,yp)*(1.-F)+gunesC(D,.11)*sg*.6*sn;
  // iki kenarın pahı: her biri kendi yönünde yansıtır
  float ra=smoothstep(.70,.96,abs(vKe*2.-1.)); vec3 B=normalize(N+S*(vKe>.5?1.1:-1.1)); if(dot(B,V)<0.) B=reflect(B,V); vec3 Rb=reflect(-V,B); c=mix(c,kupD(vP,Rb,.05)*vec3(.93,1.,.96)*.80+gunesC(Rb,.13)*.5,ra*.62);
  c+=kupD(vP,R,.03)*F+min(gunesC(R,.06)*(F+.05),vec3(90.)); c+=uGunesI.rgb*vZ.w*(.04+.10*ra)*vZ.y; c+=vec3(1.,.42,.12)*vIsi*vIsi*4.; o0=vec4(min(c,vec3(110.)),uz); o1=(vS.xy/vS.w-vO.xy/vO.w)*.32;
#else
  if(delikOnu(vP)) discard;
  if(dot(N,V)<0.) N=-N; vec3 w=vYer*150.; N=normalize(N+.012*vec3(sin(w.y+w.z),sin(w.z*1.3+w.x),sin(w.x*1.1-w.y))); float nv=clamp(dot(N,V),.03,1.),F=.04+.96*pow(1.-nv,5.); vec3 R=reflect(-V,N);
  vec3 c=kupD(vP,R,.018)*min(F*1.45,.30)+min((gunesC(R,.035)+gunesC(R,.15)*.5)*(F+.02),vec3(130.)); // yalnız yansıma: cam yüzü saydam, güneşi yakalayınca çakar
  float ark=pow(max(dot(-V,uGunes.xyz),0.),6.); c+=uGunesI.rgb*ark*.006*(1.+2.*vZ.x)+shIsik(uSH,vec3(0,1,0))*vec3(.005,.009,.007)*(1.+2.*(1.-nv)); c+=vec3(1.,.42,.12)*vIsi*vIsi*1.6; float l=max(c.r,max(c.g,c.b)); o0=vec4(c,l>.35?uz:1e6); // parlak yer kendi uzaklığında net kalır
#endif
}`;

parca('cayYol', /* glsl */`
#include <kirilma>
// eksen noktası (eşya y'si) -> dünya
vec3 cayEksen(Nesne o,float yl){ return o.konum+qdon(o.donme,vec3(0,yl,0)*o.olcek); }
`);

// Damlalar: örneklemeli küre. İlk bölüm kopan uç ve sıçrama, son bölüm masaya düşmeye çalışıp geri çekilenler.
export const DAMLA_VS = /* glsl */`
#include <cayYol>
layout(location=0) in vec3 aB; uniform float uDamla; out vec3 vP; out vec3 vN; out vec3 vTg; out vec4 vS; out vec4 vO; out vec4 vB;
bool dYol(int i,float t,out vec3 p,out float r,out float yas,out float s,out float bas){
  float no=float(gl_InstanceID); Nesne o=kNesne(i); vec4 dl=kDelik(i); float sure=uOl[i].y,ol=o.olcek; vec4 z=vec4(h12(vec2(no,3.1+o.tohum)),h12(vec2(no,5.7)),h12(vec2(no,9.2)),h12(vec2(no,12.9))); bool dus=no>uDamla*.62;
  float a=6.2831853*z.x; vec3 g=normalize(o.delikK-o.konum); g.y=0.; vec3 y0=vec3(cos(a),0.,sin(a)); float yl=mix(uBar.x,mix(uBar.x,uBar.y,.65),dus?z.y:z.y*z.y); vec3 q=cayEksen(o,yl)+y0*(uUz.w*ol*(dus?.92:.55*sqrt(z.z)));
  r=ol*.6*(dus?.0011+.0021*z.w*z.w:.0009+.0030*z.w*z.w*z.w); yas=0.; float d,yol;
  if(dus){ vec3 v=normalize(y0-g*.35+vec3(0,.25+z.z*.9,0))*(.22+.34*z.w); float tt=min(t,sure*.62); q+=v*(tt*exp(-tt*1.3)); q.y-=2.3*tt*tt; float yer=uUz.z+r*.55; yas=tersYum(0.,r*2.2,q.y-yer); q.y=max(q.y,yer); d=sure*(.30+.14*z.x); yol=sure*(.40+.10*z.z); }
  else { vec3 v=normalize(y0*.8+g*.5+vec3(0,.7+z.z,0))*(.25+.75*z.x*z.w+.15); q+=v*.060*(1.-exp(-t/.09)); q.y-=.9*t*t; d=sure*(.02+.20*z.x); yol=sure*(.40+.16*z.y); }
  s=clamp((t-d)/yol,0.,1.); if(s>=1.) return false; r*=smoothstep(0.,.02,t)*yAz(.85,1.,s); YutN N=kKur(o,dl); YutY y=kYol(N,q-o.delikK,s,1.8,.95+.25*(z.y-.5),1.1+.8*z.w); p=y.m+y.n*(sin(3.1416*s)*o.delikR*.4*(z.w-.5)); yas*=1.-smoothstep(0.,.12,s); bas=y.r/mix(o.delikR,dl.w,s); return true;
}
void main(){ float r,yas,s,b,r2,y2,s2,b2; vec3 p,q; float t=max(uOl[0].x,0.); if(!dYol(0,t,p,r,yas,s,b)){ gl_Position=vec4(0,0,-2,1); return; } dYol(0,t+.012,q,r2,y2,s2,b2);
  vec3 v=(q-p)/.012; float hz=length(v); vec3 e=hz>1e-4?v/hz:vec3(0,1,0); float uz=1.+min(hz*.55,2.2)*(1.-yas); vec3 l=aB*r; float x=dot(l,e); l+=e*(x*(uz-1.)); l-=(l-e*dot(l,e))*(1.-inversesqrt(uz)); vec3 n=normalize(aB-e*(dot(aB,e)*(1.-1./uz)));
  l=mix(l,aB*r*vec3(1.75,.38,1.75),yas); n=normalize(mix(n,aB*vec3(.57,2.6,.57),yas)); vP=p+l; vN=n; vTg=e; vB=vec4(r,s,tersYum(1.05,2.1,b)*smoothstep(.4,.9,s),uz); vec3 p2; float a1,a2,a3,a4; if(!dYol(1,max(uOl[1].x,0.),p2,a1,a2,a3,a4)) p2=p; vec3 q2=p2+l; gl_Position=uGI*vec4(vP,1.); vS=uGI0*vec4(vP,1.); vO=uGIe*vec4(q2,1.); }`;

// Kırık örgüsü: köşe tamponu + önce kırılma yüzleri, sonra cam yüzleri gelecek biçimde ayrılmış dizin
export function kirikTampon(K) {
  const n = K.kenar.length, v = new Float32Array(n * 11), a = [], b = []; for (let i = 0; i < n; i++) { v.set([K.konum[i * 3], K.konum[i * 3 + 1], K.konum[i * 3 + 2], K.kal[i], K.normal[i * 3], K.normal[i * 3 + 1], K.normal[i * 3 + 2], K.merkez[i * 3], K.merkez[i * 3 + 1], K.merkez[i * 3 + 2], K.no[i]], i * 11); }
  for (let i = 0; i < K.dizin.length; i += 3) (K.kenar[K.dizin[i]] > .5 ? a : b).push(K.dizin[i], K.dizin[i + 1], K.dizin[i + 2]);
  return { kose: v, dizin: new Uint32Array([...a, ...b]), kenar: a.length, yuz: b.length };
}
export function kure(a = 12, b = 8) { const v = [], D = []; for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const t = i / b * Math.PI, f = j / a * Math.PI * 2; v.push(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)); } for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const p = i * (a + 1) + j, q = p + a + 1; D.push(p, q, p + 1, p + 1, q, q + 1); } return { kose: new Float32Array(v), dizin: new Uint16Array(D) }; }

// Küp şeker: 1.7 cm'lik küp, kristal taneciklere çözülür (deliğe bakan yüzden başlayarak). G-tamponuna yazar.
export const SEKER_VS = /* glsl */`
#include <kirilma>
uniform vec3 uKup3,uSay; out vec3 vP; out vec3 vN; out vec4 vS; out vec4 vO; flat out float vZ; out float vIsi;
bool taneYol(int i,vec3 kose,vec3 nor,out vec3 p,out vec3 n,out float isi){
  int k=gl_InstanceID,nx=int(uSay.x),ny=int(uSay.y); vec3 h=vec3(k%nx,(k/nx)%ny,k/(nx*ny)); vec4 z=vec4(h12(vec2(k,1.7)),h12(vec2(k,4.1)),h12(vec2(k,8.3)),h12(vec2(k,15.9)));
  Nesne o=kNesne(i); vec4 dl=kDelik(i); float t=max(uOl[i].x,0.),sure=uOl[i].y; vec3 b=uKup3/uSay,y=vec3(0,uKup3.y*.5,0)+(h+.5-uSay*.5)*b,c=o.konum+qdon(o.donme,y*o.olcek),dk=o.delikK; isi=0.;
  float x=clamp((length(c-dk)-uUz.x)/(uUz.y-uUz.x),0.,1.),d=sure*(.03+.40*x+.09*z.x),yol=sure*(.36+.10*z.y),tp=max(t-d*.75,0.),ac=1.-exp(-tp/.12); vec3 l=qdon(o.donme,kose*b*o.olcek*mix(1.02,.35+.75*z.w,ac)),ek=normalize(z.xyz-.5+vec3(1e-3)); n=qdon(o.donme,nor);
  vec3 q=c+(normalize(c-o.konum-vec3(0,uKup3.y*.4,0)+(z.wzy-.5)*.012)*.010*(.3+z.z)+vec3(0,.004,0))*ac; float s=clamp((t-d)/yol,0.,1.); if(s>=1.) return false;
  YutN N=kKur(o,dl); YutY v=kYol(N,q-dk,s,1.8,.9+(z.w-.5)*.3,.5+1.3*z.x); float a=(z.y-.5)*26.*tp; l=yDon(l,ek,a); n=yDon(n,ek,a); p=v.m+v.n*(sin(3.1416*s)*o.delikR*.45*(z.x-.5))+l*yAz(.85,1.,s); isi=.6*tersYum(1.1,2.4,v.r/mix(o.delikR,dl.w,s))*smoothstep(.3,.8,s); return true; }
void main(){ int f=gl_VertexID/6,v=gl_VertexID-f*6,e=f/2; float s=f%2==0?1.:-1.; vec2 q=v==0?vec2(-1,-1):v==1||v==3?vec2(1,-1):v==2||v==4?vec2(-1,1):vec2(1,1); vec3 k=vec3(0),n=vec3(0); k[e]=s; n[e]=s; k[(e+1)%3]=q.x; k[(e+2)%3]=q.y; vec3 p,p2,n2; float i2; vZ=h12(vec2(gl_InstanceID,21.3)); vN=n; vIsi=0.;
  if(!taneYol(0,k*.5,n,p,vN,vIsi)){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef GOLGE
  gl_Position=uCizM*vec4(p,1.); return;
#endif
  if(!taneYol(1,k*.5,n,p2,n2,i2)) p2=p; vP=p; gl_Position=uGI*vec4(p,1.); vS=uGI0*vec4(p,1.); vO=uGIe*vec4(p2,1.); }`;
export const SEKER_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <diskArka>
in vec3 vP; in vec3 vN; in vec4 vS; in vec4 vO; flat in float vZ; in float vIsi; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
void main(){ if(delikOnu(vP)) discard; vec3 r=vec3(.93,.92,.88)*(.88+.12*vZ); o0=vec4(sqrt(r),.95); o1=gPaketB(normalize(vN),.22+.4*vZ,0.,.5); o2=r*(shIsik(uSH,vec3(0,1,0))*.40+uGunesI.rgb*.10)+diskArka(vP,normalize(vP-uKam.xyz))*.7+uDiskI.rgb*vec3(1.,.8,.6)*.7*tersYum(1.2,3.2,length(vP-uDelik.xyz)/uDelik.w)+vec3(1.,.42,.12)*vIsi*vIsi*3.; o3=(vS.xy/vS.w-vO.xy/vO.w)*.5; }`;
