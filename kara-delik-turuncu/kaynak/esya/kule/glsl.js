// Kule gölgelendiricileri. Hareket: her taşın kopma anı sarmal boyunca ilerleyen dalgadan; hepsi T'nin kapalı fonksiyonu.
import { parca } from '../../cekirdek/gl.js'; import '../../yutma/yutma.js';
parca('kuleHareket', /* glsl */`
#include <yutma>
uniform vec4 uYer;    // taban merkezi, w: çözülen toplam yükseklik
uniform vec4 uYut;    // tYut, çözülme süresi, yol süresi, deliğe bakan açı
uniform vec4 uYutK;   // yakalanma anında delik, R
uniform vec4 uSars,uSarsE; // sarsıntı: xyz salınım (tepede, m), w şiddet
uniform vec4 uOlay[16]; uniform float uOlayR[16]; // direnme olayları: delik xyz, T; R
uniform vec4 uAgir;   // ağır çekimde T'ye eklenen gerçek süre: x şimdi, y önceki kare, z toplamı
uniform vec2 uAgirP;  // ağır çekimin T aralığı
const float BANT=5.2; // sarmal şeridin eni (m)
const float KULAH=.20,SERIT=.22; // külahın kopması ve taş şeridinin başlaması (çözülme süresinin payı)
float gE=0.; // bu T'deki ek süre: saat yavaşken taş dönmeyi ve süzülmeyi sürdürür
vec3 kYon(float a){return vec3(cos(a),0.,sin(a));}
float kPay(float a){return fract((uYut.w-a)/6.2831853);} // 0: deliğe bakan yüz, dalganın gidişi boyunca 0..1
float kSarmal(float a,float y){float f=kPay(a);return (floor((uYer.w-y)/BANT-f+1.)+f)*BANT;} // ip boyunca tepeden aşağı uzaklık; sıradan sıraya kesintisiz
float kAn(float u){return uYut.y*(SERIT+(1.-SERIT)*max(u,0.)/(uYer.w+BANT));}   // tepeden uzaklık -> kopma anı
// Kopmamış kütlenin duruşu: gövde ayakta kalır, deliğe doğru bükülür. grup 1: külah; bütün hâlde fırlar, tepe noktasında asılı kalır, sonra levha levha dağılır.
void kDurus(inout vec3 p,inout vec3 n,inout vec3 b,float t,float grup,vec4 sars,float T){
  float h2=clamp(p.y/62.,0.,1.1); p+=sars.xyz*h2*h2;
  if(t<=0.) return; float x=clamp(t/uYut.y,0.,1.3); vec3 h=kYon(uYut.w),k=cross(vec3(0,1,0),h);
  float a=.27*pow(x,1.3)*(.25+.75*min(p.y,48.)/48.); vec3 m=h*5.,uc=vec3(0);
  if(grup>.5){ float u=t-KULAH*uYut.y; if(u>0.){ vec3 o=vec3(0,54.,0),ku=vec3(0,1,0); float e=1.-exp(-u*2.6),q=.12*e+.20*u+.20*u*u+.34*gE; p=o+yDon(yDon(p-o,ku,1.1*u+.35*gE),k,q); n=yDon(yDon(n,ku,1.1*u+.35*gE),k,q); b=yDon(yDon(b,ku,1.1*u+.35*gE),k,q); uc=vec3(0,1,0)*(23.*u-10.*u*u)+h*(3.*u+5.*u*u)+vec3(h.z,0.,-h.x)*(4.*u); } }
  p=m+yDon(p-m,k,a)+uc; n=yDon(n,k,a); b=yDon(b,k,a);
  p+=vec3(sin(t*31.),sin(t*37.+1.),sin(t*29.+2.))*(.10*smoothstep(0.,.25,t)*(1.-.6*x));
}
// Taş ipliğinin yolu: kuleden kalkar, deliğin üstünden aşan yatık büyük halkayı dolanır, sonunda disk düzlemine oturup düşer.
struct KYol{ vec3 m,u,t,n; float r; vec2 ak; vec3 N0,ax; float fi,ew; };
KYol kYol(vec3 K,float Rk,vec4 delik,vec3 v0,float s,float z){
  KYol y; vec3 D=vec3(.0498,.9938,.0996),U=uYer.xyz+vec3(0,30,0)-K; U.y*=.3; U=normalize(U); vec3 d=D*.7193+cross(U,vec3(0,1,0))*.6947; y.N0=normalize(d-U*dot(d,U)); vec3 x=cross(y.N0,D); float l=length(x); y.ax=l<1e-4?vec3(1,0,0):x/l;
  float r0=max(length(v0),1e-3),w=smoothstep(0.,.9,s),R=mix(Rk,delik.w,w),rE=min(.88*R,.66*r0),q=max(1.-pow(s,1.7),0.); y.r=rE+(r0-rE)*pow(q,1.3); y.fi=8.168*pow(s,1.5)*(1.+(z-.5)*.10); y.ew=atan(l,dot(y.N0,D))*smoothstep(3.,6.4,y.fi);
  vec3 u0=v0/r0; u0-=y.N0*(dot(u0,y.N0)*.75*smoothstep(0.,.75,s)); vec3 qq=yDon(yDon(u0,y.N0,y.fi),y.ax,y.ew); y.n=yDon(y.N0,y.ax,y.ew); y.u=normalize(qq-y.n*dot(qq,y.n)); y.t=cross(y.n,y.u);
  y.ak=normalize(vec2(-(r0-rE)*2.21*pow(max(q,1e-3),.3)*pow(s,.7),y.r*12.25*sqrt(s))+vec2(-1e-3,0)); y.m=mix(K,delik.xyz,w)+qq*y.r; return y; }
vec3 kDon(KYol y,vec3 v){return yDon(yDon(v,y.N0,y.fi),y.ax,y.ew);}
struct KSon{ vec3 p,n,b; float isi,yok,s,kop; };
// c: taş merkezi, l: merkeze göre köşe (yerel eksende), a: açı, y: kopma yüksekliği, kat: tür
KSon kuleHareket(vec3 c,vec3 l,vec3 n,vec3 b,float a,vec2 ry,vec4 z,int kat,float grup,float olay,float T,vec4 delik,vec4 sars){
  KSon o; o.isi=0.;o.yok=0.;o.s=0.;o.kop=0.; gE=T==uZaman.x?uAgir.x:uAgir.y; float t=T-uYut.x; vec4 K=uYutK; float t0,sure=uYut.z,faz=kPay(a),don=1.;
  t0=kAn(kSarmal(a,ry.y))+uYut.x+(z.x-.5)*.05*uYut.y/4.;
  if(kat==1) t0+=.035*uYut.y; else if(kat==2) t0+=.06*uYut.y; else if(kat==3){t0=uYut.x+kAn(uYer.w-ry.y+BANT*.8+z.x*7.);don=0.;} else if(kat==5) t0+=.02*uYut.y;
  if(grup>.5){ t0=uYut.x+uYut.y*(.61+.20*clamp((ry.y-48.)/15.,0.,1.)+.07*faz+(kat==10?.03:0.)); don=0.; }
  if(olay>=0.){ int i=int(olay); float te=uOlay[i].w+fract(olay)*1.6; if(te<t0){ t0=te; K=vec4(uOlay[i].xyz,uOlayR[i]); don=0.; sure=1.9; if(T>=t0) t=-1.; } }
  float ta=T-t0,eT=gE-uAgir.z*smoothstep(uAgirP.x,uAgirP.y,t0); vec3 lp=l,nn=n,bb=b,q=c; /* eT: kopuşundan beri eklenen gerçek süre */
  float uc=t>0.?.12+.30*z.y*z.y:0.; /* sökülen kuşağın ucu kızarır */
  if(ta<=0.){ vec3 p=c+l; kDurus(p,nn,bb,t,grup,sars,T); o.isi=uc*smoothstep(-.20,0.,ta); o.p=uYer.xyz+p; o.n=nn; o.b=bb; return o; }
  o.kop=ta;
  // 1) şerit kabarır ve kulenin çevresinde kayarak deliğe bakan yüze gelir
  float ol=uYut.y/4.4, tc=(.28+.85*faz)*ol, w=ta/tc; w=w<1.?w*w*(2.-w):1.+(w-1.)*.15; float D=don*6.2831853*faz*.80*min(w,1.3); float cs=cos(D),sn=sin(D); mat3 M=mat3(cs,0,sn,0,1,0,-sn,0,cs);
  float kab=(kat<3||kat>7?1.:.6)*(1.-exp(-ta/(.30*ol))); vec3 dy=kYon(a); q+=dy*(kab*(2.6+2.2*faz+z.y*1.1*min(ta/ol,1.5))); q.y+=(z.z-.5)*1.6*kab*min(ta/ol,1.5); if(don>.5) q=M*q,lp=M*lp,nn=M*nn,bb=M*bb;
  { vec3 p=q+lp,e=q; float g=grup; vec3 n0=nn,b0=bb; float tp=t0-uYut.x; kDurus(e,nn,bb,tp,g,sars*0.,T); vec3 n1=n0,b1=b0; kDurus(p,n1,b1,tp,g,sars*0.,T); q=e; lp=p-e; }
  // 2) sarmal düşüş
  float s=(ta-.05*ol)/(sure*(.86+.42*faz*don+.22*z.w)); if(s>=1.){o.yok=1.;o.p=delik.xyz;o.n=n;o.b=b;o.s=1.;return o;} s=max(s,0.); o.s=s;
  KYol y=kYol(K.xyz,K.w,delik,uYer.xyz+q-K.xyz,s,z.w); vec3 m=y.m+y.n*(sin(3.1416*s)*K.w*.10*(z.x-.5))+y.u*(sin(3.1416*s)*K.w*.07*(z.y-.5))+(z.wxy-.5)*(1.5*eT*(1.-smoothstep(.55,.95,s)));
  // takla: önce örgüdeki komşularıyla birlikte, sonra ayrı ayrı
  vec3 ek=normalize(z.xyz-.5+vec3(1e-3,2e-3,3e-3)); float tk=(z.y-.5)*(kat==4?3.:kat==3||kat==10?6.:9.)*(smoothstep(.04,.9,s)*(ta/ol)*.7+.34*eT*smoothstep(0.,.12,s)); lp=yDon(lp,ek,tk); nn=yDon(nn,ek,tk); bb=yDon(bb,ek,tk);
  lp=kDon(y,lp); nn=kDon(y,nn); bb=kDon(y,bb);
  float R=mix(K.w,delik.w,smoothstep(0.,.85,s)),ge=2.1*R/y.r; ge*=ge; float gir=yAz(.9,1.,s),lam=1.+(kat==4||kat==7?3.2:kat==3||kat==10?1.5:.7)*ge*smoothstep(.1,.6,s),mu=inversesqrt(lam)*gir;
  vec3 f=y.u*y.ak.x+y.t*y.ak.y,e2=y.u*y.ak.y-y.t*y.ak.x; o.p=m+f*(dot(lp,f)*lam)+e2*(dot(lp,e2)*mu)+y.n*(dot(lp,y.n)*mu); o.n=nn; o.b=bb;
  o.isi=max(.66*yAz(1.1,2.6,y.r/R)*smoothstep(.15,.6,s),mix(.27,.62,smoothstep(.10,.70,s))*smoothstep(0.,.12,s))*(.62+.38*z.x)*(.86+.20*sin(s*24.-(t+gE)*5.+z.y*2.))*(z.w>.86?1.45:1.); o.isi=max(o.isi,uc*(1.-smoothstep(0.,.35,ta))); return o; /* her yedi taştan biri kor gibi parlar */
}
`);
parca('kuleGece', /* glsl */`
uniform vec4 uGeceK; // x: projektör gücü, y: pencere gücü, z: kule anı 0..1 (kenar ışığı)
// Projektörler: dipte 8, balkonda 8; taşı yalayarak aşağıdan yukarı
vec3 projektor(vec3 q,vec3 N){ if(uGeceK.x<=0.) return vec3(0); vec3 s=vec3(0); float a=atan(q.z,q.x),k0=floor(a/.7853982+.5); bool ust=q.y>43.2; float y0=ust?43.3:1.,r0=ust?8.7:14.5;
  for(int i=-1;i<=1;i++){ float k=(k0+float(i))*.7853982; vec3 l=vec3(cos(k)*r0,y0,sin(k)*r0)-q; float d=length(l); vec3 L=l/d; float yk=max(q.y-y0,0.); s+=max(dot(N,L)*.85+.15*max(-N.y,0.)+.04,0.)*exp(-d*(ust?.10:.036))*(ust?1.5:2.2)*(1.+yk*.012); }
  return s*(ust?vec3(1.,.64,.28):vec3(1.,.55,.20))*uGeceK.x; }
`);
const GIRIS = `layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec4 aE;layout(location=3) in vec4 iA;layout(location=4) in vec4 iB;layout(location=5) in vec4 iC;layout(location=6) in vec4 iD;layout(location=7) in float iO;`;
export const KULE_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <kuleHareket>
${GIRIS}
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP,vN,vT,vQ,vR,vYN;out vec2 vUv;flat out vec4 vM;out vec4 vSimdi,vOnce;out vec3 vI;
float hz(float s,float k){return fract(sin(s*127.1+k*311.7)*43758.547);}
void main(){
  float a=iA.x,r=iA.y,yy=iA.z,th=iA.w; int tip=int(iD.x+.5); vec3 c,l,n,b; vec2 uv; vec4 z=vec4(th,hz(th,1.),hz(th,2.),hz(th,3.)); vec3 k=aK; float w=iB.x*r,h=iB.y,cikik=0.;
  if(tip==3){ // düz tahta/kiriş: a dönüş, r=x, iD.z=z
    vec3 ex=kYon(a),ez=vec3(-ex.z,0.,ex.x); c=vec3(r,yy,iD.z); l=ex*k.x*iB.x+vec3(0,k.y*h,0)+ez*(k.z-.5)*iB.z; n=ex*aN.x+vec3(0,aN.y,0)+ez*aN.z; b=ex; uv=abs(aN.y)>.5?vec2(k.x*iB.x,k.z*iB.z):vec2(k.x*iB.x,k.y*h);
  } else if(tip==7){ c=vec3(0,yy+2.2,0); l=vec3(k.x,k.y-2.2,k.z); n=aN; b=vec3(1,0,0); uv=vec2(atan(k.z,k.x),k.y); }
  else {
    float lx=k.x*w,ly=k.y*h,lz=0.;
    if(aE.w>.5&&aE.w<1.5){ // yontulmamış yüz: her taşın köşeleri başka
      float kn=abs(k.x*13.+k.y*7.+aE.y*3.),sk=mix(.62,.97,sqrt(z.y)),x=abs(k.x)<.99?sign(k.x)*sk*step(.01,abs(k.x)):k.x,yk=abs(k.y)<.99?sign(k.y)*mix(.55,.95,z.z)*step(.01,abs(k.y)):k.y; float ic=min(aE.x*.055,min(w,h)*.35); vec2 oy=(vec2(hz(th,kn+5.),hz(th,kn+9.))-.5)*aE.z*min(.13,h*.30);
      lx=x*(w-ic)+oy.x; ly=yk*(h-ic)+oy.y; lz=aE.y*(.035+.075*z.w)+aE.y*(x*(z.x-.5)*.07+yk*(z.y-.5)*.05); cikik=aE.y; }
    else if(tip==5){ float px=length(uYer.xyz+kYon(a)*r+vec3(0,yy,0)-uKam.xyz)*uKamE.w*2.*uEkran.w; bool yat=aE.w>.5; float g=max(1.,px*1.1/(yat?.03:.018)); // uzakta çubuk en az bir piksel, araları seyrelir
      if(aE.z>.5&&((px>.045&&mod(aE.z,2.)>.5)||(px>.09&&mod(aE.z,4.)>.5)||px>.2)) g=0.; if(yat) k.y=aE.y+(k.y-aE.y)*g; else k.x=aE.x+(k.x-aE.x)*g; k.z=.5+(k.z-.5)*max(g,.01); lx=k.x*w; ly=k.y*h; }
    else lz=aE.y*(tip==4?.05:1.);
    float don=iD.z>5.?iD.z-10.:0.; if(don!=0.){ float cd=cos(don),sd=sin(don); vec2 g=vec2(lx*cd-ly*sd,lx*sd+ly*cd); lx=g.x; ly=g.y; }
    float da=lx/r; if(tip==4) da=k.x*iB.x; vec3 d=kYon(a),d2=kYon(a+da),t2=vec3(-d2.z,0.,d2.x); float R=r+lz+iB.w*ly-k.z*iB.z; c=d*(r-iB.z*.5)+vec3(0,yy,0); l=d2*R+vec3(0,yy+ly,0)-c;
    vec3 nl=aN; if(don!=0.){float cd=cos(don),sd=sin(don);nl.xy=vec2(nl.x*cd-nl.y*sd,nl.x*sd+nl.y*cd);} if(iB.w!=0.&&tip==4) nl=normalize(nl+vec3(0,-iB.w*nl.z,0)); n=normalize(t2*nl.x+vec3(0,nl.y,0)+d2*nl.z); b=t2;
    uv=abs(aN.x)>.8?vec2(k.z*iB.z,ly):abs(aN.y)>.8?vec2(lx,k.z*iB.z):vec2(lx,ly); if(abs(aN.x)>.8) b=d2;
  }
  float kat=float(tip); KSon s=kuleHareket(c,l,n,b,tip==3?atan(c.z,c.x):a,vec2(r,yy),z,tip,iD.y,iO,uZaman.x,uDelik,uSars);
  if(s.yok>.5||(tip>6&&tip==99)){ gl_Position=vec4(0,0,-2,1); vP=vN=vT=vQ=vR=vYN=vI=vec3(0);vUv=vec2(0);vM=vec4(0);vSimdi=vOnce=vec4(1); return; }
  vP=s.p; vN=s.n; vT=s.b; vQ=c+l; vR=iC.rgb; vYN=n; vUv=uv; vM=vec4(iC.w,kat,th,iD.z); vI=vec3(s.isi,s.kop,aE.w);
#ifdef CIZM
  gl_Position=uCizM*vec4(s.p,1.); vSimdi=vOnce=vec4(1);
#else
  KSon e=kuleHareket(c,l,n,b,tip==3?atan(c.z,c.x):a,vec2(r,yy),z,tip,iD.y,iO,uZaman.y,uDelikE,uSarsE); gl_Position=uGI*vec4(s.p,1.); vSimdi=uGI0*vec4(s.p,1.); vOnce=uGIe*vec4(e.yok>.5?s.p:e.p,1.);
#endif
}`;
// Yüzey: malzeme dokusu yalnız ayrıntı verir, rengi taşın kendisi taşır
const YUZEY = /* glsl */`
#include <doku>
#include <kuleGece>
vec3 korKule(float i){return mix(vec3(0),mix(vec3(1.,.38,.075),vec3(1.,.62,.25),smoothstep(.35,.9,i)),smoothstep(0.,.25,i))*i*i*14.;}
// kenar ışığı: alacakaranlıkta silüet arka plandan ayrılsın; güneşin yanı altın, öteki yan göğün mavisi
vec3 kenarKule(vec3 P,vec3 N){ if(uGeceK.z<=0.) return vec3(0); vec3 V=normalize(uKam.xyz-P); float k=1.-max(dot(N,V),0.),g=dot(N,normalize(vec3(uGunes.x,.15,uGunes.z)))*.5+.5; k*=k; return (uGunesI.rgb*(.16*g*g)+vec3(1.,.62,.28)*.10*g+shIsik(uSH,N)*.35*(1.-g))*k*uGeceK.z; }
// yaşlanma: silme altı akıntı, dipte nem, bakıya göre is
float kir(vec3 q){ float a=atan(q.z,q.x)*8.; float y=q.y; float ak=smoothstep(.45,.8,gur(vec2(a*2.6,y*.10+3.)))*(smoothstep(20.,33.,y)*step(y,33.8)+smoothstep(36.,41.,y)*step(y,42.7)*.9+.25); float n=fbm(vec3(q.xz*.22,y*.16),3); return clamp(1.12-.30*ak-.5*(1.-smoothstep(-1.,5.,y+3.*n))*.55-.42*smoothstep(.45,.75,n),.4,1.15); }
void kuleYuzey(vec3 vP,vec3 N0,vec3 T0,vec3 q,vec3 yN,vec3 renk,vec2 uv,vec4 M,vec3 I,float gece,out vec3 al,out vec3 N,out float pu,out float me,out float ao,out vec3 isik){
  int k=int(M.x+.5),tip=int(M.y+.5); N=normalize(N0); vec3 T=normalize(T0-N*dot(T0,N)+vec3(1e-5,0,0)),B=cross(N,T); if(dot(B,vec3(0,1,0))<0.&&I.y<=0.) B=-B; isik=vec3(0); ao=1.; me=0.; vec2 u=uv+M.z*vec2(37.,91.),dx=dFdx(uv),dy=dFdy(uv); vec3 c,nt; float r,o,y;
  if(tip==6){ // pencere: doğrama + koyu cam
    vec2 p=fract(uv/vec2(M.w>1.5?.60:.42,.58)+vec2(.5,0.)); float ln=max(step(abs(p.x-.5),.055),step(abs(p.y-.5),.05)); if(M.w>2.5){ln=0.;al=renk*(.7+.5*gur(vec2(uv.x*9.,uv.y*.6)));pu=.6;} else {al=mix(renk,vec3(.16,.13,.10),ln);pu=mix(.07,.6,ln); N=normalize(N+(T*(gur(uv*1.9+M.z*40.)-.5)+B*(gur(uv*1.7+M.z*77.)-.5))*.06*(1.-ln));
      float ac=step(.30,fract(M.z*17.3)); vec3 oda=mix(vec3(1.,.56,.24),vec3(1.,.72,.42),fract(M.z*5.7))*(.55+.6*gur(uv*2.4+M.z*9.))*(1.-.35*smoothstep(0.,1.4,uv.y)); isik=oda*(1.-ln)*ac*uGeceK.y*(M.w>1.5?1.5:.9); } ao=.75; return; }
  dokuOkuT(k,u,dx,dy,c,nt,r,o,y); float s=uMalzeme[k].x; vec3 or=textureLod(uDokuA,vec3(u*s,float(k)),7.).rgb; or*=or; vec3 det=clamp(c/max(or,vec3(.01)),.35,2.2); pu=r; ao=mix(1.,o,.8);
  if(tip==4){ me=.35; pu=clamp(.42+.2*(r-.5),.25,.7); al=renk*mix(vec3(1),det,.45)*(.80+.4*fbm(vec3(q.xz*.9,q.y*.35),3)); float ak=gur(vec2(atan(q.z,q.x)*22.,q.y*.25)); al=mix(al,vec3(.33,.35,.36),.35*smoothstep(.62,.9,ak)); N=normalize(N+T*nt.x*.25+B*nt.y*.25); }
  else if(tip==7){ me=1.; pu=.24; al=vec3(.86,.60,.22); }
  else if(tip==5){ al=renk; pu=.5; me=.2; }
  else { float yuz=step(.5,I.z)*step(I.z,1.5); al=renk*mix(vec3(1),det,tip==3||tip==10?.9:.62); N=normalize(N+(T*nt.x+B*nt.y)*.8); if(tip==0&&I.z<.5){ al=vec3(.40,.365,.30)*mix(vec3(1),det,.5)*.62; pu=.95; ao*=.62; } if(I.z>1.5){ al*=.86; ao*=I.y>0.?.9:.6; }
    if(tip!=1&&tip!=2&&tip!=3&&tip!=10){ al*=kir(q); float yos=smoothstep(.52,.72,fbm(q*.7,3))*smoothstep(9.,0.,q.y); al=mix(al,vec3(.13,.145,.07),.45*yos); } else if(I.y<=0.) ao*=.5; }
  if(tip!=4&&tip!=7&&q.y>40.4&&q.y<42.7&&I.y<=0.) ao*=mix(1.,.45,smoothstep(40.4,42.4,q.y)); if(q.y>46.6&&q.y<47.8&&I.y<=0.) ao*=.7;
  vec3 qd=vP-uKuleTaban; isik=al*projektor(qd,N)*(1.-me*.6)*ao+korKule(I.x)*(.22+1.15*max(dot(N,normalize(uDelik.xyz-vP)),0.))+kenarKule(vP,normalize(N0))*(1.-.6*smoothstep(.1,.4,I.x)); al*=1.-.75*smoothstep(.15,.6,I.x);
}`;
const FBAS = `#include <Kare>
#include <ortak>
uniform vec3 uKuleTaban;
${YUZEY}
`;
const FVAR = `in vec3 vP,vN,vT,vQ,vR,vYN;in vec2 vUv;flat in vec4 vM;in vec4 vSimdi,vOnce;in vec3 vI;`;
export const KULE_FS_G = `${FBAS}
#include <gpaket>
#include <onuAc>
${FVAR}
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
void main(){ if(onuAc(vP)) discard; vec3 al,N,is;float pu,me,ao; vec3 N0=vN; kuleYuzey(vP,N0,vT,vQ,vYN,vR,vUv,vM,vI,uGunesI.w,al,N,pu,me,ao,is); if(dot(N,uKam.xyz-vP)<0.&&int(vM.y+.5)==4) N=-N;
  vec3 dx=dFdx(N),dy=dFdy(N); pu=sqrt(clamp(pu*pu+min(dot(dx,dx)+dot(dy,dy),.5)*.35,0.,1.)); o0=vec4(sqrt(clamp(al,0.,1.)),ao); o1=gPaketB(N,pu,me,0.); o2=is; o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;
// --- uzak hâl: torna yüzey + açılım dokusu
export const UZAK_VS = /* glsl */`
#include <Kare>
#include <ortak>
layout(location=0) in vec3 aK;layout(location=1) in vec3 aN;layout(location=2) in vec2 aUv;
uniform vec3 uKuleTaban;uniform vec4 uSars,uSarsE;uniform float uDar;
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP,vN,vQ;out vec2 vUv;out vec4 vSimdi,vOnce;
void main(){ vec3 q=aK; q.xz*=1.-uDar/max(length(q.xz),.2); float h=clamp(q.y/62.,0.,1.1); vec3 p=uKuleTaban+q+uSars.xyz*h*h,e=uKuleTaban+q+uSarsE.xyz*h*h; vP=p;vN=aN;vQ=q;vUv=aUv;
#ifdef CIZM
 gl_Position=uCizM*vec4(p,1.);vSimdi=vOnce=vec4(1);
#else
 gl_Position=uGI*vec4(p,1.);vSimdi=uGI0*vec4(p,1.);vOnce=uGIe*vec4(e,1.);
#endif
}`;
const UYUZ = /* glsl */`
uniform sampler2D uAcilim;
void uzakYuz(vec3 vP,vec3 vN,vec3 q,vec2 uv,out vec3 al,out vec3 N,out float pu,out float me,out float ao,out vec3 isik){
  vec4 t=texture(uAcilim,uv); al=t.rgb*t.rgb; N=normalize(vN); float cam=t.a; vec3 T=normalize(vec3(-N.z,0.,N.x)+1e-5); vec2 e=1./vec2(textureSize(uAcilim,0)); float l0=parlaklik(t.rgb),lx=parlaklik(texture(uAcilim,uv+vec2(e.x,0)).rgb),ly=parlaklik(texture(uAcilim,uv+vec2(0,e.y)).rgb); N=normalize(N-T*(lx-l0)*1.1-vec3(0,1,0)*(ly-l0)*1.1);
  bool kursun=q.y>48.45; me=kursun?.35:0.; pu=kursun?.45:mix(.88,.1,cam); if(q.y>62.5){al=vec3(.86,.6,.22);me=1.;pu=.24;} ao=1.; if(!kursun) al*=mix(kir(q),1.,cam); if(q.y>40.4&&q.y<42.7) ao*=mix(1.,.45,smoothstep(40.4,42.4,q.y)); if(q.y>42.95&&length(q.xz)>8.9&&abs(vN.y)<.5) al=vec3(.05);
  float o=floor(uv.x*14.-.22),ac=step(.30,h12(vec2(o,floor(q.y/5.)))); isik=al*projektor(vP-uKuleTaban,N)*ao+vec3(1.,.62,.30)*cam*ac*uGeceK.y; }`;
export const UZAK_FS_G = `${FBAS}${UYUZ}
#include <gpaket>
#include <onuAc>
in vec3 vP,vN,vQ;in vec2 vUv;in vec4 vSimdi,vOnce;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec3 o2;layout(location=3) out vec2 o3;
void main(){ if(onuAc(vP)) discard; vec3 al,N,is;float pu,me,ao; uzakYuz(vP,vN,vQ,vUv,al,N,pu,me,ao,is); o0=vec4(sqrt(clamp(al,0.,1.)),ao);o1=gPaketB(N,pu,me,0.);o2=is;o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;
const KUPSON = `#include <golge>
#include <gok>
uniform vec4 uKupMerkez;out vec4 o;
void kupYaz(vec3 P,vec3 al,vec3 N,float pu,float me,float ao,vec3 is){vec3 V=normalize(uKupMerkez.xyz-P),f0=mix(vec3(.04),al,me),y=al*(1.-me);vec3 r=isikla(N,V,uGunes.xyz,y,f0,max(pu,.4))*uGunesI.rgb*golgeUcuz(P,N)+y*shIsik(uSH,N)*ao+f0*shIsik(uSH,reflect(-V,N))*.8+is;o=vec4(hava(r,uKupMerkez.xyz,P),1.);}`;
export const UZAK_FS_KUP = `${FBAS}${UYUZ}
${KUPSON}
in vec3 vP,vN,vQ;in vec2 vUv;in vec4 vSimdi,vOnce;
void main(){ vec3 al,N,is;float pu,me,ao; uzakYuz(vP,vN,vQ,vUv,al,N,pu,me,ao,is); kupYaz(vP,al,N,pu,me,ao,is); }`;
export const KULE_FS_KUP = `${FBAS}
${KUPSON}
${FVAR}
void main(){ vec3 N=normalize(vN),al=vR; if(int(vM.y+.5)==4&&dot(N,uKupMerkez.xyz-vP)<0.) N=-N; kupYaz(vP,al,N,.8,0.,.8,al*projektor(vP-uKuleTaban,N)+korKule(vI.x)); }`;
export const GOLGE_FS = 'void main(){}';
// --- toz: dalganın ucundan ve direnme olaylarından kalkan yumuşak bulutlar (durumsuz)
export const TOZ_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <kuleHareket>
uniform vec4 uToz; // x: çözülme bulutu sayısı, y: olay başına, z: olay sayısı
out vec2 vQ;out vec4 vR;flat out vec3 vT;out float vUz;
void main(){ int i=gl_InstanceID,nc=int(uToz.x),ne=int(uToz.y); uint h=kar(uint(i)*7919u+17u); vec4 z=vec4(h,kar(h+1u),kar(h+2u),kar(h+3u))*2.3283064365387e-10,z2=vec4(kar(h+4u),kar(h+5u),kar(h+6u),kar(h+7u))*2.3283064365387e-10;
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; vR=vec4(0); vT=vec3(0); vUz=0.; gl_Position=vec4(0,0,-2,1); gE=uAgir.x;
  float t0,om,b0,al; vec4 K=uYutK; vec3 p; float a=z.x*6.2831853; bool coz=i<nc; vec3 dy=kYon(a);
  if(coz){ float y=z.y*(uYer.w-1.); t0=uYut.x+kAn(kSarmal(a,y)); vec3 n=dy,b=dy; p=dy*(8.4+z.z*1.5)+vec3(0,y,0); kDurus(p,n,b,t0-uYut.x,0.,vec4(0),uZaman.x); om=uYut.z*(.55+.6*z.w); b0=(.9+1.5*z2.x)*mix(1.,uYutK.w/19.,.3); al=.026; }
  else { int e=(i-nc)/ne; if(e>=int(uToz.z)) return; t0=uOlay[e].w+z.w*.5; K=vec4(uOlay[e].xyz,uOlayR[e]); a=uYut.w; vec3 d=K.xyz-uYer.xyz; a=atan(d.z,d.x)+(z.x-.5)*2.6; dy=kYon(a); p=dy*8.4+vec3(0,2.+z.y*40.,0); om=1.6+1.6*z2.y; b0=.8+1.9*z2.x; al=.15; }
  float ta=uZaman.x-t0; if(ta<=0.||ta>=om) return; float s=ta/om; p+=uYer.xyz+dy*(5.*(1.-exp(-ta*1.6)))+vec3(0,-1.6*ta*ta*(coz?.2:1.),0)+(z2.yzw-.5)*3.*min(ta,1.);
KYol y=kYol(K.xyz,K.w,uDelik,p-K.xyz,s*.97,.5); p=y.m;
  vec3 V=uKam.xyz-p; float uz=length(V); V/=uz; vec3 sg=normalize(cross(vec3(0,1,0),V)),us=cross(V,sg); float bo=b0*(.6+2.1*sqrt(s))*mix(1.,.5,smoothstep(.7,1.,s)); p+=(sg*q.x+us*q.y)*bo; vec3 dk=uDelik.xyz-uKam.xyz; float dl=length(dk); vec3 de=dk/dl,dv=p-uKam.xyz; float dt=max(dot(dv,de),1e-3),db=length(dv-de*dt)*dl/(dt*uDelik.w); /* delikle göz arasındaki toz mercekte kesik verir: orada söner */ vR=vec4(.56,.49,.39,al*smoothstep(0.,.10,s)*(1.-smoothstep(.55,1.,s))*(.5+z2.z)*smoothstep(1.35,2.1,db)); vT=vec3(z.x,bo,yAz(1.1,2.4,y.r/uDelik.w)); vUz=uz; gl_Position=uGI0*vec4(p,1.); }`;
export const TOZ_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vQ;in vec4 vR;flat in vec3 vT;in float vUz;out vec4 o;uniform sampler2D uDer;uniform vec4 uGeceK;
void main(){ float r=dot(vQ,vQ); if(r>1.) discard; vec2 uv=gl_FragCoord.xy*uEkran.zw; vec3 yn=pikselYon(uv); float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(yn,-vec3(uG[0][2],uG[1][2],uG[2][2]))),yum=clamp((z-vUz)/vT.y+.6,0.,1.); if(yum<=0.) discard;
  float n=gur(vQ*1.9+vT.x*50.)*.55+gur(vQ*4.3+vT.x*90.)*.3+gur(vQ*9.+vT.x*20.)*.15,a=vR.a*(1.-r)*(1.-r)*smoothstep(.22,.72,n)*2.4*yum; float g=max(0.,dot(yn,uGunes.xyz)); vec3 L=mix(uGunesI.rgb,vec3(dot(uGunesI.rgb,vec3(.33))),.45)*(.13+.5*pow(g,5.))*(.55+.6*n)+shIsik(uSH,vec3(0,1,0))*.9+uDiskI.rgb*(.02+.10*vT.z)+vec3(1.,.6,.26)*uGeceK.x*.25; o=vec4(vR.rgb*L*a,a); }`;
