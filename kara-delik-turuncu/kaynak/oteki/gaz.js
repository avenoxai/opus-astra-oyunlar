// Gaz: iki deliğin sarmal kolları ve aralarındaki köprü, iki yakadan kalkan akıntılar, ikinci deliğin doğum yıldızı, birleşme parlaması, dolaşırken savrulan toz.
// Görünen her şey T'nin ve olay kaydının kapalı işlevi. Gaz diskten koptuğu anın (etiket: T - yaş) yerini taşır; kollar bu yüzden kendiliğinden sarılır, geri sararken çözülür.
import * as M from '../cekirdek/mat.js'; import { GURULTU_FS } from '../delik/delik.glsl.js';
const yum = M.yumusak, NK = 30, NI = 12, SEN = 2.7, IZS = 2.6; // NK: kol ekseninin örnek sayısı, SEN: en yaşlı gaz (sn), IZS: toz izinin yaşı

const YOL = (NS) => /* glsl */`
#define NK ${NK}
#define NS ${NS}
#define NI ${NI}
uniform vec4 uKA[NK],uKB[NK],uKC[NK]; // kol eksenleri: yarıçap, açı, yükseklik, R | açısal hız, ilk yarıçap, güç, ısı
uniform vec4 uAk[NS],uAk2[NS];        // akıntı: yarıçap, açı, yer y, başlangıç | su mu, sarım, tohum, yutan delik
uniform vec4 uIz[NI];                 // ikinci deliğin geçtiği yerler (yaşa göre) ve R
uniform vec4 uKol;  // en genç ve en yaşlı gaz (sn), dönüş yönü, olay saati
uniform vec4 uGz;   // ara uzaklık, eğim, eğim açısı, birleşmeden beri süre
uniform vec4 uMr;   // ortak merkez, ortalama R
uniform vec4 uGrup; // grup, kalın şerit sayısı, ağarma, güç
uniform vec3 uC1,uC2; // iki diskin rengi
uniform highp sampler2D uGozD; uniform float uPozD;
vec4 hs(int i,uint s){ uint h=kar(uint(i)*7919u+s*104729u+17u); return vec4(h,kar(h+1u),kar(h+2u),kar(h+3u))*2.3283064365387e-10; }
vec4 crm(vec4 a,vec4 b,vec4 c,vec4 d,float t){ return .5*(2.*b+t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a)))); }
void kolOku(int k,float s,out vec4 q,out vec4 c){ float f=pow(clamp((s-uKol.x)/max(uKol.y-uKol.x,1e-3),0.,1.),.66667)*float(NK-1); int i=int(min(floor(f),float(NK-2))),a=max(i-1,0),b=min(i+2,NK-1); float t=f-float(i);
  q=k==0?crm(uKA[a],uKA[i],uKA[i+1],uKA[b],t):crm(uKB[a],uKB[i],uKB[i+1],uKB[b],t); c=mix(uKC[i],uKC[i+1],t); }
// kolun içindeki bir telin yeri: eksenin çevresinde burulur, genişler; salınımı gazın etiketine bağlı, akışla taşınır
vec3 kolYer(int k,float s,vec4 h,vec4 g,float ro,out vec4 q,out vec4 c){ kolOku(k,s,q,c); float et=uZaman.x-s,W=q.w*(.24+.40*smoothstep(0.,1.6,s)),H=q.w*(.15+.30*smoothstep(0.,1.7,s)),th=6.2832*g.y+uKol.z*1.9*s+1.2*sin(et*2.1+g.w*6.28);
  float sa=smoothstep(.08,1.,s),dr=ro*cos(th)*W+q.w*sa*(.10*sin(et*5.3+h.x*50.)+.045*sin(et*12.7+h.y*70.)),dy=ro*sin(th)*H+q.w*sa*.07*sin(et*7.9+h.z*60.),r=q.x+dr; return uMr.xyz+vec3(cos(q.y)*r,q.z+dy,sin(q.y)*r); }
float egim(float r,float f){ return uGz.y*r*sin(f-uGz.z); }
// kıyıdan kalkan akıntının ekseni: önce yükselir, sonra dönüş yönünde kıvrılıp diske karışır
vec3 akYer(int j,float q,out float R){ vec4 a=uAk[j],b=uAk2[j]; R=uMr.w; float re=uGz.x*.5+R*1.30,r=mix(a.x,re,mix(q,q*q*(3.-2.*q),.6)),f=a.y+uKol.z*b.y*q*(.50+.60*q),y1=uMr.y+egim(r,f),y=mix(a.z,y1,1.-pow(1.-q,2.1))+R*mix(.10,.62,fract(b.z*7.31))*sin(3.1416*q); r+=R*.13*sin(q*5.+b.z*30.+uZaman.x*.7)*q*(1.-q)*4.; return vec3(uMr.x+cos(f)*r,y,uMr.z+sin(f)*r); }
vec3 izOku(float s,out float R){ float f=clamp(s/${IZS.toFixed(1)},0.,1.)*float(NI-1); int i=int(min(floor(f),float(NI-2))); vec4 a=mix(uIz[i],uIz[i+1],f-float(i)); R=a.w; return a.xyz; }
float disP(){ return 1./max(texelFetch(uGozD,ivec2(0),0).r*uPozD,.02); }
vec3 isit(vec3 c,float t){ return pow(max(c,vec3(1e-3)),vec3(1./clamp(t,.38,3.2))); }
// tozun aldığı ışık: iki disk ve ortam
vec3 tozIsik(vec3 p){ vec3 a=p-uDelik.xyz,b=p-uDelik2.xyz; float w1=uDelik.w*uDelik.w,w2=uDelik2.w*uDelik2.w; return shIsik(uSH,vec3(0,1,0))+.9*uDiskI.rgb*w1/(dot(a,a)+w1)+(uDelik2.w>0.?.9*uDisk2I.rgb*w2/(dot(b,b)+w2):vec3(0)); }
`;

const SERIT_VS = (NS) => /* glsl */`
#include <Kare>
#include <ortak>
${YOL(NS)}
uniform vec2 uSeg; // dilim sayısı, ilk örnek
out vec2 vU; out vec4 vI; out vec3 vC; flat out vec4 vS; // vI: ısı, güç, örtme, yumuşak kesişme (m) | vS: tohum, enine ölçek, tür (0 tül, 1 tel, 2 toz)
void yok(){ gl_Position=vec4(0,0,-2,1); vU=vec2(0); vI=vec4(1); vC=vec3(0); vS=vec4(0); }
void main(){ int i=gl_InstanceID+int(uSeg.y+.5),gr=int(uGrup.x+.5); float yak=.9,x=float(gl_VertexID>>1)/uSeg.x,yan=float(gl_VertexID&1)*2.-1.,e=x>.99?-.012:.012,R=uMr.w,en=0.,isi=1.,guc=1.,ort=.4,boya=0.; vec4 h=hs(i,1u),g=hs(i,2u); vec3 P,P2,c; float tur=0.;
  if(gr==0){ // sarmal kollar
    int k=i&1,n=i>>1; bool tel=n>=int(uGrup.y+.5); vec4 q,cc,q2,c2; float s,s2,ro;
    if(!tel){ float s1=mix(uKol.x,uKol.y,mix(.55,1.,h.x)); s=mix(uKol.x,s1,pow(x,1.35)); s2=mix(uKol.x,s1,pow(max(x+e,0.),1.35)); ro=.10+.82*sqrt(h.y); en=mix(.10,.26,h.z*h.z)*(1.+.8*smoothstep(.2,2.,s)); guc=mix(.9,2.0,g.x); ort=.40; if(n<2){ ro*=.35; en=mix(.40,.56,h.z)*(1.+.5*smoothstep(.2,2.,s)); guc=.95; ort=.20; tur=3.; } else if(n<4){ ro*=.22; en=mix(.045,.085,h.z)*(1.+.6*smoothstep(.2,2.,s)); guc=3.2; ort=.35; tur=4.; } else if(g.x<.22){ guc=.22; ort=.72; } }
    else { float ph=fract(uZaman.x/2.5+h.x),s0=ph*2.5-.30; kolOku(k,clamp(s0,uKol.x,uKol.y),q,cc); float l=mix(.22,.95,h.w*h.w)*min(1.,3./max(cc.x,3.)); s=s0+l*x; s2=s0+l*(x+e); ro=pow(h.y,.55)*1.08; en=mix(.006,.026,g.x*g.x)*(1.+smoothstep(.3,2.,s)); guc=mix(.7,5.5,g.z*g.z*g.z)*sin(3.1416*x); ort=.2; tur=1.; if(s<uKol.x-.02||s>uKol.y){ s=clamp(s,uKol.x,uKol.y); s2=s+e; guc=0.; } }
    P=kolYer(k,s,h,g,ro,q,cc); P2=kolYer(k,s2,h,g,ro,q2,c2); R=q.w; en*=R; guc*=cc.z*smoothstep(uKol.x-.03,uKol.x+.10,s); isi=cc.w*mix(.80,1.25,g.w); yak=.30*exp(-max(s-uKol.x,0.)*2.6); guc*=1.+1.7*uGrup.z*exp(-max(s-uKol.x,0.)*1.3); c=k==0?uC1:uC2; /* birleşmeye yakın: renk değil ışık artar, ağarmayı ton eşleme yapar */ vU.x=(uZaman.x-s)*.42+h.w*7.;
    { vec3 d1=P-uDelik.xyz,d2=P-uDelik2.xyz; isi+=.25*exp(-min(dot(d1,d1)/(uDelik.w*uDelik.w),dot(d2,d2)/max(uDelik2.w*uDelik2.w,1.))*.16); }
  } else if(gr==1){ // köprü: iki disk arasında S biçimli alışveriş
    bool tel=i>=int(uGrup.y+.5); vec3 ek=uDelik2.xyz-uDelik.xyz; float a=length(ek); ek/=max(a,1.); vec3 yn=normalize(cross(vec3(0,1,0),ek))*-uKol.z,us=cross(ek,yn); float R1=uDelik.w,R2=uDelik2.w,ro=tel?pow(h.y,.6):.8*sqrt(h.y),bk=mix(1.25,2.05,h.x);
    float sg=h.w<.5?1.:-1.; for(int j=0;j<2;j++){ float q=clamp(x+(j==0?0.:e),0.,1.),u=1.-q; vec3 p0=uDelik.xyz+yn*sg*R1*bk-ek*R1*.35,p1=uDelik.xyz+yn*sg*R1*(bk-.15)+ek*R1*1.25,p2=uDelik2.xyz-yn*sg*R2*(bk-.15)-ek*R2*1.25,p3=uDelik2.xyz-yn*sg*R2*bk+ek*R2*.35;
      float w=.10+.55*sin(3.1416*q),th=6.2832*g.y+4.*q+uZaman.x*1.3; vec3 p=u*u*u*p0+3.*u*u*q*p1+3.*u*q*q*p2+q*q*q*p3+(yn*cos(th)*.42+us*sin(th)*.30)*ro*w*R; if(j==0)P=p; else P2=p; }
    en=tel?R*mix(.006,.022,g.x*g.x):R*mix(.10,.26,h.z); tur=tel?1.:0.; guc=(tel?mix(.7,4.5,g.z*g.z*g.z):mix(.7,1.5,g.x))*sin(3.1416*x); isi=mix(.75,1.35,g.w); float yo=g.z<.5?1.:-1.; c=mix(uC1,uC2,smoothstep(.25,.75,x)); vU.x=x*.75-yo*uZaman.x*.55+h.w*7.; ort=.35;
  } else if(gr==2){ // kıyıdan yükselen akıntılar
    int j=i%NS,n=i/NS; vec4 a=uAk[j],b=uAk2[j]; bool tel=n>=int(uGrup.y+.5); float t=uZaman.x-a.w,on=1.-exp(-max(t,0.)*1.25),x1=on*mix(.82,1.,h.x),x0=smoothstep(-.05,.55,uGz.w)*.9; if(t<=0.||x1<=x0+.01){ yok(); return; }
    float q0=tel?mix(x0,x1*.5,g.z*g.z):x0,q1=tel?min(q0+mix(.35,.75,h.w),x1):x1,q=mix(q0,q1,x),q2=mix(q0,q1,x+e),Ra,Rb,ro=n==0?.12:tel?pow(h.y,.6):.25+.75*sqrt(h.y); vec3 A=akYer(j,q,Ra),B=akYer(j,q2,Rb),T=normalize(B-A)*sign(e),S=normalize(cross(T,vec3(.01,1,.02))),U=cross(S,T);
    #define SAP(Q) ((S*cos(6.2832*g.y+Q*3.2+uZaman.x*.5)+U*sin(6.2832*g.y+Q*3.2+uZaman.x*.5)*.7)*ro*R*(.10+.26*(1.-Q)))
    P=A+SAP(q); P2=B+SAP(q2); float su=b.x,kor=smoothstep(.30,1.,q); vec3 kd=b.w<.5?uC1:uC2,sic=mix(mix(vec3(1.,.46,.14),vec3(.46,.70,1.),su),kd,smoothstep(.20,.85,q)); c=sic; isi=mix(.62,.92,g.w)+.30*kor; guc=smoothstep(0.,.14,x)*(1.-smoothstep(.74,1.,x)); ort=.32;
    if(tel){ tur=1.; en=R*mix(.003,.009,g.x*g.x); guc*=mix(.3,1.5,g.z*g.z)*(.45+1.1*kor); ort=.12; } else if(n==0){ tur=4.; en=R*mix(.010,.026,h.z); guc*=mix(.7,1.6,g.x)*(.40+1.3*kor); }
    else if(n==1){ tur=2.; en=R*mix(.10,.20,h.z)*(1.3-.6*q); c=mix(mix(vec3(.50,.39,.28),vec3(.40,.35,.31),h.w),vec3(.62,.74,.86),su)*tozIsik(P)*.8+sic*disP()*.10*(.4+1.6*kor); isi=1.; guc*=1.-.6*su; ort=.40; boya=1.; } // kıyının tozu: diskin ışığını alır
    else { en=R*mix(.05,.14,h.z)*(1.25-.45*q); guc*=mix(.55,1.35,g.x)*(.35+1.25*kor); }
    vU.x=q*(a.x+600.)/1700.-uZaman.x*(.55+.35*h.w)+h.w*7.;
  } else { // ikinci deliğin ardında kalkan toz
    float t0=uGz.w,Ra,Rb,s1=min(${IZS.toFixed(1)},uGrup.w)*mix(.55,1.,h.x),s=x*s1,s2=(x+e)*s1; vec3 A=izOku(s,Ra),B=izOku(s2,Rb),T=normalize(B-A+vec3(1e-3,0,1e-3)),S=normalize(vec3(-T.z,0,T.x)); float ya=(h.y-.5)*2.; R=Ra;
    #define KAL(Q) (S*ya*Ra*(1.1+1.5*Q)+vec3(0.,Ra*(-.75+(.35+1.9*g.x)*(1.-exp(-1.1*Q))+.25*sin((uZaman.x-Q)*4.+h.w*30.)*min(Q,1.)),0.))
    P=A+KAL(s); P2=B+KAL(s2); en=R*mix(.30,.95,h.z)*(.55+.8*s); vec3 L=tozIsik(P); c=mix(vec3(.46,.37,.29),vec3(.38,.34,.31),h.w)*L*.8+uC2*disP()*.10*exp(-s*2.2); tur=2.; guc=smoothstep(0.,.10,x)*pow(1.-x,1.2)*uGrup.z; ort=.55; boya=1.; vU.x=(uZaman.x-s)*.33+h.w*7.;
  }
  vec3 V=uKam.xyz-P; float uz=length(V); V/=uz; vec3 T=(P2-P)*sign(e),X=cross(T,V); float l=length(X),sn=l/max(length(T),1e-4); X/=max(l,1e-5); float px=uz*uKamE.w*2.*uEkran.w,w0=en; en=max(en,tur==1.?px*(gr==2?1.5:.95):px*2.); guc*=min(1.,w0/en*1.15); P+=X*yan*en;
  if(gr!=3) guc*=smoothstep(2.4,5.6,uz/uMr.w); guc*=smoothstep(.015,.16,sn);
  /* görünmeyen köşe yerinde kalır, gücü sıfırlanır: kırpma dışına atılırsa şerit ekran ortasına uzar */ vU.y=yan; if(boya<.5){ c=mix(c,vec3(1.,.90,.74),uGrup.z*yak); guc*=uGrup.w*disP(); } vC=c; vI=vec4(isi,guc,ort*min(1.,w0/en),gr<2?-.55*uMr.w:max(.25*uMr.w*(tur==1.?.25:1.),4.)); vS=vec4(h.x*3.7+g.y*5.1,en/max(R,1.)*mix(.55,.85,h.y),tur,0.); gl_Position=uGI0*vec4(P,1.); }`;

const SERIT_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vU; in vec4 vI; in vec3 vC; flat in vec4 vS; out vec4 o; uniform sampler2D uDer,uGur;
void main(){ if(vI.y<.003) discard; float z=dogrusal(texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r),w=1./gl_FragCoord.w,ke=vI.w<0.?mix(.40,1.,smoothstep(vI.w,-vI.w,z-w)):clamp((z-w)/vI.w,0.,1.); if(ke<=0.) discard; float e=1.-vU.y*vU.y;
  vec4 n=texture(uGur,vec2(vU.x,vS.x+vU.y*vS.y));
  if(vS.z>.5&&vS.z<1.5){ float a=e*e*(.30+1.15*smoothstep(.36,.74,n.r))*ke; vec3 c=pow(max(vC,vec3(1e-3)),vec3(1./clamp(vI.x*(.8+.7*n.r),.38,3.2))); o=vec4(c*vI.y*a,a*vI.z*min(vI.y,1.)); return; }
  vec4 m=texture(uGur,vec2(vU.x*2.6+vS.x,vS.x*2.3+vU.y*vS.y*2.7)); float f=n.r*.52+m.r*.26+m.g*.22;
  if(vS.z>1.5&&vS.z<2.5){ float es=mix(.74,.38,e)+(.5-n.b)*.34,d=smoothstep(es,es+.26,f)*e,k=.45+1.15*smoothstep(.40,.74,m.r*.6+n.a*.4); o=vec4(vC*k*d*vI.z*1.25,d*vI.z)*vI.y*ke; return; } // toz: örten, ışık alan
  if(vS.z>3.5){ float a=e*e*(.55+.75*smoothstep(.34,.70,n.r))*(.75+.5*n.b)*ke; vec3 c=pow(max(vC,vec3(1e-3)),vec3(1./clamp(vI.x*(.95+.75*n.r*e),.38,3.2))); o=vec4(c*vI.y*a,a*vI.z*min(vI.y,1.)); return; } // omurga: kolu baştan sona çizen kesiksiz ışık
  if(vS.z>2.5){ float a=e*e*smoothstep(.24,.72,n.b*.5+f*.5)*ke; o=vec4(pow(max(vC,vec3(1e-3)),vec3(1./clamp(vI.x*.80,.38,3.2)))*vI.y*a*.34,a*vI.z*min(vI.y,1.)); return; } // pus: kolun kendi ışığıyla aydınlanan ince örtü
  float es=mix(.78,.40,e)+(.5-n.b)*.32,d=smoothstep(es,es+.25,f)*e,t=smoothstep(.46,.80,m.g*.45+n.r*.55); // tül: kenarı kemirilir, içinde parlak teller akar
  vec3 c=pow(max(vC,vec3(1e-3)),vec3(1./clamp(vI.x*(.55+.40*f+.75*t),.38,3.2))); o=vec4(c*vI.y*d*(.30+2.3*t*t),d*vI.z)*ke; }`;

const KIV_VS = (NS) => /* glsl */`
#include <Kare>
#include <ortak>
${YOL(NS)}
out vec2 vU; out vec4 vR; out float vZ; // kıvılcım, ışık kırıntısı, su damlası: hız yönünde uzayan ince çizgi
void main(){ int i=gl_InstanceID,gr=int(uGrup.x+.5); vec4 h=hs(i,5u),g=hs(i,6u); vU=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; gl_Position=vec4(0,0,-2,1); vR=vec4(0); vZ=0.; vec3 P,Hz,c; float en,guc=1.,D=disP(),R=uMr.w;
  if(gr==0){ int k=i&1; float s=fract(uZaman.x/${SEN.toFixed(1)}+h.x)*${SEN.toFixed(1)}; if(s<uKol.x||s>uKol.y) return; vec4 q,cc; float ro=pow(h.y,.5)*mix(1.,1.7,g.x*g.x); P=kolYer(k,s,h,g,ro,q,cc); vec3 rr=vec3(cos(q.y),0.,sin(q.y)),tt=vec3(-rr.z,0.,rr.x)*uKol.z; Hz=rr*1.35*q.w+tt*cc.x*cc.y*cc.y/max(q.x,1.); en=R*mix(.0035,.017,pow(g.y,6.)); guc=cc.z*mix(1.,7.,g.z*g.z*g.z)*(.55+.45*sin(uZaman.x*(9.+20.*g.w)+h.w*40.)); c=isit(mix(k==0?uC1:uC2,vec3(1.,.93,.82),uGrup.z*.8),cc.w*mix(.9,1.8,g.z))*D; }
  else if(gr==2){ int j=i%NS; float PR=mix(1.5,2.3,h.w),ph=fract(uZaman.x/PR+h.x),dog=uZaman.x-ph*PR; vec4 a=uAk[j],b=uAk2[j]; if(dog<a.w||uGz.w>.12) return; float Ra,q=pow(ph,1.45),q2=pow(max(ph-.02,0.),1.45); vec3 A=akYer(j,q,Ra),B=akYer(j,q2,Ra); float th=6.2832*h.z+ph*7.,ro=sqrt(h.y)*R*(.10+.30*(1.-q)),r2=sqrt(h.y)*R*(.10+.30*(1.-q2)); P=A+vec3(cos(th),.35*sin(th*1.7),sin(th))*ro; B+=vec3(cos(th-.14),.35*sin((th-.14)*1.7),sin(th-.14))*r2; Hz=(P-B)/(.02*PR); P.y=max(P.y,a.z);
    en=R*mix(.0026,.0085,pow(g.y,5.)); float su=b.x; vec3 sic=g.x<.72?vec3(1.,.70,.34):g.x<.93?vec3(.95,.97,1.):vec3(1.,.22,.12); vec3 kd=b.w<.5?uC1:uC2; c=mix(mix(sic,vec3(.55,.75,1.),su*.85),isit(kd,1.3),smoothstep(.35,.95,q))*D*mix(1.2,9.,g.z*g.z*g.z)*mix(1.,.7,su); guc=smoothstep(0.,.08,ph)*(1.-smoothstep(.86,1.,ph))*(1.-smoothstep(-.02,.12,uGz.w)); }
  else { float PR=mix(.7,1.5,h.w),ph=fract(uZaman.x/PR+h.x); if(ph*PR>uGrup.w) return; vec3 C=uDelik2.xyz; R=uDelik2.w; float r0=mix(2.2,6.5,h.y),r=mix(r0,.95,pow(ph,1.7)),f=6.2832*h.z+uKol.z*(1.2*ph+3.4*ph*ph*ph),y=mix(-1.0+.1*g.x,.25*(g.x-.5),smoothstep(.1,.8,ph)),f2=f-uKol.z*.05,r2=r+.10; P=C+vec3(cos(f)*r,y,sin(f)*r)*R; Hz=(vec3(cos(f)*r,y,sin(f)*r)-vec3(cos(f2)*r2,y-.02,sin(f2)*r2))*R*30.; en=R*mix(.006,.026,g.y*g.y); guc=smoothstep(0.,.15,ph)*(1.-smoothstep(.9,1.,ph))*uGrup.z; c=mix(vec3(1.,.72,.38),isit(uC2,1.4),smoothstep(.2,.8,ph))*D*mix(.3,1.6,g.z*g.z); }
  if(guc<=.003) return; vec3 V=uKam.xyz-P; float uz=length(V); V/=uz; float px=uz*uKamE.w*2.*uEkran.w,e0=en; en=max(en,px*.95); vec3 yy=Hz-V*dot(Hz,V); float hb=length(yy); vec3 Y=hb>1e-4?yy/hb:vec3(0,1,0),X=normalize(cross(Y,V)); float bo=en+min(hb*.013,en*11.); if(gr!=3) guc*=smoothstep(2.0,4.6,uz/uMr.w);
  P+=X*vU.x*en+Y*vU.y*bo; vR=vec4(c*guc*min(1.,e0/en*1.6)*min(1.,2.6*en/bo+.25),0.); vZ=uz; gl_Position=uGI0*vec4(P,1.); }`;
const KIV_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vU; in vec4 vR; in float vZ; out vec4 o; uniform sampler2D uDer;
void main(){ float z=dogrusal(texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r); if(z<1./gl_FragCoord.w) discard; float a=(1.-vU.x*vU.x)*(1.-vU.y*vU.y); o=vec4(vR.rgb*a*a*1.4,0.); }`;

// Doğum yıldızı ve birleşme parlaması: kameraya bakan tek dörtgen
const PAR_VS = /* glsl */`
#include <Kare>
uniform vec4 uPy,uPb; out vec2 vP; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 b=mix(uPb.xy,uPb.zw,q); vec3 F=normalize(uPy.xyz-uKam.xyz),X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F); vP=b; gl_Position=uGI0*vec4(uPy.xyz+X*b.x+Y*b.y,1.); }`;
const PAR_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vP; out vec4 o; uniform vec4 uPy; uniform vec4 uPz; // y: R | z: tür (0 doğum, 1 birleşme), saat, tohum, güç
uniform vec3 uPr; uniform vec2 uPe; uniform float uPk; uniform sampler2D uDer,uGur; uniform highp sampler2D uGozD; uniform float uPozD; // uPe: disk ekseninin ekrandaki yönü
float cz(float x,float w){ return exp(-x*x/(w*w)); }
void main(){ float D=1./max(texelFetch(uGozD,ivec2(0),0).r*uPozD,.02),ham=texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r,z=dogrusal(ham),w=1./gl_FragCoord.w,px=w*uKamE.w*2.*uEkran.w,t=uPz.y,R=uPy.w,r=length(vP); vec3 c=vec3(0),ak=mix(uPr,vec3(1),.62); float ort=0.;
  if(uPz.x<.5){ float on=smoothstep(-.02*w,.02*w,z-w),ic=smoothstep(0.,.12,t)*(1.-smoothstep(.36,.46,t)),pat=smoothstep(.34,.42,t)*exp(-max(t-.44,0.)/.85)*(1.-smoothstep(2.2,3.,t)),sac=exp(-max(t-.44,0.)/.17)*smoothstep(.34,.42,t);
    if(ic>0.){ float ro=mix(420.,60.,smoothstep(0.,.40,t)); ort=.86*ic*exp(-r*r/(ro*ro)); float a=atan(vP.y,vP.x); vec4 n=texture(uGur,vec2(a*.3183*2.,log2(r+8.)*.22+t*1.2)); c+=uPr*D*ic*.9*smoothstep(.60,.84,n.g*.6+n.r*.4)*exp(-r/(ro*1.1))*smoothstep(8.,60.,r); }
    float hz=max(3.4,px*1.15),kir=.85+.15*sin(t*70.),yu=max(vP.y,0.); // ince dikey huzme: yukarı doğru incelip söner
    c+=ak*D*pat*on*kir*(7.*cz(vP.x,hz*(1.-.0004*yu))*exp(-yu/1100.)+1.0*cz(vP.x,hz*4.5)*exp(-yu/520.)+.20*cz(vP.x,hz*20.)*exp(-yu/300.))*smoothstep(-26.,4.,vP.y)*smoothstep(uPb1,uPb1*.62,vP.y);
    c+=ak*D*sac*on*(5.*cz(vP.y,hz*.9)*exp(-abs(vP.x)/230.)+.6*cz(vP.y,hz*4.5)*exp(-abs(vP.x)/130.)); // yatay çapraz ışın
    c+=mix(uPr,vec3(1),.35)*D*(pat*.55*exp(-r/70.)+sac*2.2*exp(-r*r/3600.));
    if(ham>0.&&z<1e8){ vec3 p=dunyaKonum(gl_FragCoord.xy*uEkran.zw,ham); vec2 q=p.xz-uPy.xz; float u=length(q),ro=620.*(1.-exp(-max(t-.38,0.)*2.3)),en=16.+.09*ro,a=atan(q.y,q.x); vec4 n=texture(uGur,vec2(a*.4775,u*.004)); float hl=exp(-pow((u-ro)/en,2.))*(.45+1.1*n.r)+.22*smoothstep(ro+en,ro*.3,u)*exp(-u/200.); c+=mix(uPr,vec3(1),.25)*D*hl*smoothstep(.36,.44,t)*exp(-max(t-.42,0.)/.40)*(1.-smoothstep(1.15,1.45,t))*2.4; }
  } else { float b=r/R,ac=atan(vP.y,vP.x); // soğudukça ak -> altın -> kor: önce mavi, sonra yeşil sönsün diye üs renge göre (gri pus kalmaz)
    if(uPz.x<1.5){ // değme: iki gölgenin ardında tan gibi ağaran ışık. Mercekten önce çizilir, gölgeler önünde simsiyah durur
      float on=smoothstep(-.4*R,.4*R,z-w),yk=smoothstep(-.27,0.,t),tl=textureLod(uGur,vec2(ac*.6366,log2(b+.5)*.07-t*.6),1.).g,x=pow(b/(.95+1.5*tl),1.25)*1.15+2.7*(1.-yk*yk);
      c=D*11.*smoothstep(-.32,-.20,t)*exp(-x*vec3(1.,1.45,2.4))*mix(on,1.,.35)*smoothstep(4.9,2.8,b); }
    else { // mercekten sonra, her şeyin üstünde
      if(t<0.){ // tırmanış: birbirine uzanan iki siyah damlanın kenarını yalayan ışık
        vec2 yo=normalize(uPr.xy-uPe+vec2(1e-4,0.)),qf=vP/R-uPr.xy; float e1=length(vP/R-uPe)/uPz.z-1.,e2=length(vec2(dot(qf,yo)/uPr.z,dot(qf,vec2(-yo.y,yo.x))/uPk))-1.,kk=max(uPz.w,1e-3),hh=max(kk-abs(e1-e2),0.)/kk,e=min(e1,e2)-hh*hh*kk*.25,yk=smoothstep(-.19,-.01,t);
        c+=D*16.*exp(-(max(e,0.)*2.3+2.8*(1.-yk))*vec3(1.,1.42,2.3))*smoothstep(-.02,.04,e)*smoothstep(-.17,-.09,t); }
      if(t>-.012){ // patlama: üç karede doğar, soğurken içinden simsiyah tek delik açılır
        float s=max(t,0.),n1=textureLod(uGur,vec2(ac*.6366+.13,log2(b+.6)*.06-t*.5),1.).g,n2=textureLod(uGur,vec2(ac*1.9099+.37,log2(b+.6)*.09-t*1.1),1.).r,ro=mix(.6,3.7,1.-exp(-max(t+.012,0.)/.009))+6.*s;
        float x=pow(b/(ro*(.60+.84*n1)),1.3)+s/.05+pow(s/.088,2.3)-.8*smoothstep(.55,.85,n2)*smoothstep(1.6,3.,b)*(1.-smoothstep(.02,.08,t))+22.*(1.-smoothstep(-.08,0.,b-1.03*smoothstep(.004,.034,t)));
        c+=D*smoothstep(-.012,.002,t)*36.*exp(-x*vec3(1.,1.33,2.05)); } } }
  if(!(dot(c,c)+ort>1e-7)) discard; o=vec4(c,ort); }`;
// Birleşmenin ışık halkası: disk düzleminde hızla açılan, telli ince çember
const HAL_VS = /* glsl */`
#include <Kare>
uniform vec4 uHm,uHr; uniform vec3 uHx,uHz; out vec2 vH; out float vW; void main(){ int i=gl_VertexID>>1; float a=float(i)/128.*6.2831853,j=float(gl_VertexID&1)*2.-1.; vec3 d=uHx*cos(a)+uHz*sin(a),P=uHm.xyz+d*uHr.x; float en=min(uHr.y,length(uKam.xyz-P)*.085); P+=d*(j*en); vec3 V=uKam.xyz-P; vW=length(V); vec3 N=normalize(cross(uHx,uHz)); float yt=abs(dot(V/vW,N)); P+=N*(j*en*.12*(1.-yt)); /* çok yandan bakınca çizgi kaybolmasın */ vH=vec2(a,j); gl_Position=uGI0*vec4(P,1.); }`;
const HAL_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vH; in float vW; out vec4 o; uniform vec4 uHr,uHm; uniform vec3 uC1,uC2; uniform sampler2D uDer,uGur; uniform highp sampler2D uGozD; uniform float uPozD;
void main(){ float z=dogrusal(texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r); if(z<1./gl_FragCoord.w) discard; float D=1./max(texelFetch(uGozD,ivec2(0),0).r*uPozD,.02),x=vH.y; vec4 n=texture(uGur,vec2(vH.x*.4775+uHr.w*.3,x*.10+.3)),m=texture(uGur,vec2(vH.x*.9549,x*.30+uHr.w));
  float on=exp(-pow((x-.62)/.045,2.))*(.35+1.3*n.r*n.r*1.6),dis=exp(-max(x-.62,0.)/.10)*step(.62,x)*.16,ar=smoothstep(-1.,.60,x)*smoothstep(.66,.60,x)*pow(max(.5+.5*x,0.),2.2),tl=smoothstep(.46,.78,m.r*.45+m.g*.55); float ya=smoothstep(1.2,3.,vW/uHm.w); // ince ak cephe, ardında iki kolun renginde teller
  vec3 iz=mix(uC1,uC2,.5+.5*sin(vH.x+uHr.w*3.)),c=vec3(1.,.93,.80)*(on*1.25+dis)+pow(iz,vec3(1.25))*ar*(.10+1.05*tl); o=vec4(c*D*uHr.z*ya,(on*.3+ar*tl*.12)*ya*min(uHr.z,1.)); }`;

export function gazKur(Mo, G, { telefon = false, sehir = null } = {}) {
  const gl = G.gl, NS = telefon ? 8 : 14, SEG = telefon ? [48, 22] : [96, 40]; // dilim: uzun şerit, tel. SAY grup: [kalın şerit, ince tel] sayıları
  const SAY = telefon ? { kol: [8, 38], kopru: [6, 24], ak: [4, 1], iz: 10, kk: 380, ka: 460, kd: 70 } : { kol: [19, 100], kopru: [14, 60], ak: [7, 4], iz: 26, kk: 1500, ka: 2600, kd: 220 };
  const gur = G.doku({ w: telefon ? 512 : 1024, h: telefon ? 256 : 512, bicim: 'rgba8', sarma: 'tekrar', mip: true, aniso: telefon ? 2 : 4 }), gH = G.hedef({ renkler: [gur] }), PG = G.program({ ad: 'gaz gürültüsü', fs: GURULTU_FS }); let gurHazir = false;
  const PS = G.program({ ad: 'gaz şeridi', vs: SERIT_VS(NS), fs: SERIT_FS }), PK = G.program({ ad: 'gaz kıvılcımı', vs: KIV_VS(NS), fs: KIV_FS }), PP = G.program({ ad: 'parlama', vs: PAR_VS, fs: PAR_FS.replace(/uPb1/g, '1500.') }), PH = G.program({ ad: 'ışık halkası', vs: HAL_VS, fs: HAL_FS });
  const kA = new Float32Array(NK * 4), kB = new Float32Array(NK * 4), kC = new Float32Array(NK * 4), aA = new Float32Array(NS * 4), aB = new Float32Array(NS * 4), iz = new Float32Array(NI * 4); let kayO = null;
  const u = { uKA: kA, uKB: kB, uKC: kC, uAk: aA, uAk2: aB, uIz: iz, uKol: [0, 1, 1, 0], uGz: [0, 0, 0, -9], uMr: [0, 0, 0, 1], uC1: [1, .5, .2], uC2: [.4, .7, 1] }, S = { kol: false, iz: false, dog: -1, tb: -9, kuv: 0, m: [0, 0, 0], k: [0, 0, 0], R: 1 };
  // akıntıların kaynakları: olay başlarken bir kez, kameranın iki yanında ve önünde; denize düşen su spreyi, karaya düşen toz taşır
  const kaynak = (E, o) => { const z = M.zar(4177), R = o.R1s, V = sehir?.V; for (let j = 0; j < NS; j++) { const yan = j & 1 ? 1 : -1, s = (j >> 1) / Math.max(1, NS / 2 - 1), f = o.az + yan * M.lerp(.95, 2.55, s) + z.ara(-.16, .16), r = R * z.ara(4.6, 7.4) * (1 - .20 * s), x = o.mt[0] + Math.cos(f) * r, y = o.mt[1] + Math.sin(f) * r, [mx, yg] = E.kesit ? E.kesit(y) : [o.mt[0], 500], su = V?.kiyi ? V.kiyi(x, y) < -4 : Math.abs(x - mx) < yg; aA.set([r, f, su ? -1.6 : (V?.yukseklik ? Math.max(0, V.yukseklik(x, y)) : 8) + 3, o.T0 + o.Dy * z.ara(.22, .8) + s * .35], j * 4); aB.set([su ? 1 : 0, z.ara(1.5, 2.5), z(), Math.cos(f - o.az - Math.PI / 2) * o.yn > 0 ? 0 : 1], j * 4); } };
  const kolYaz = (E, o, T) => { const t = T - o.T0, tb = T - o.tB, s0 = Math.max(0, tb), s1 = Math.min(SEN, t); if (s1 - s0 < .03 || tb > .95) return false; const m = E.yol(o, T).m, eg = .13 * yum(0, o.Dy, t), as = tb > 0 ? 1 - Math.exp(-tb * 2.6) : 0, sonra = tb > 0 ? Math.exp(-tb / .34) * (1 - yum(.7, .95, tb)) : 1; // birleşince kollar dışa savrulup söner
    for (let j = 0; j < NK; j++) { const s = s0 + (s1 - s0) * Math.pow(j / (NK - 1), 1.5), te = Math.min(T - s, o.tB - 1e-3), y = E.yol(o, te), isi = M.lerp(.98, .46, yum(0, 1.6, s)) + .14 * yum(-.6, 0, tb) * (1 - yum(.05, .5, tb)), guc = yum(.05 * o.Dy, .60 * o.Dy, te - o.T0) * Math.exp(-s / 1.7) * (1 - yum(s1 * .62, s1, s)) * sonra; let om = y.om, r00 = 0;
      for (const [A, k, R, f0] of [[kA, y.k1, y.R1, y.fi + Math.PI], [kB, y.k2, y.R2, y.fi]]) { const dx = k[0] - m[0], dz = k[2] - m[2], ro = Math.hypot(dx, dz), Rn = tb < 0 ? R : Math.min(R, o.R1s); let d = Math.atan2(dz, dx) - f0; d = ro > 1 ? Math.atan2(Math.sin(d), Math.cos(d)) : 0; const r0 = ro + 1.7 * Rn, r = r0 + 1.75 * Rn * s + as * 2.1 * o.Rf * (1 + .4 * s), f = f0 + d + o.yn * om * s * (r0 / r) * .92; r00 = r0; A.set([r, f, eg * r * Math.sin(f - o.az), Rn], j * 4); } kC.set([om, r00, guc, isi], j * 4); }
    u.uKol = [s0, s1, o.yn, t]; S.m = m; return true; };
  const guncelle = ({ T, hal, kam }) => { S.kol = S.iz = false; S.dog = -1; S.tb = -9; if (!hal || !hal.faz) return; const E = Mo.oteki, o = E?.o; S.dog = hal.dog; S.tb = hal.tb;
    if (hal.faz >= 2 && o && E.yol && hal.tb < 1.0) { if (kayO !== o) { kayO = o; kaynak(E, o); } const y = E.yol(o, T); S.kol = kolYaz(E, o, T); u.uMr = [...y.m, hal.tb < 0 ? (y.R1 + y.R2) / 2 : o.R1s]; u.uGz = [y.a, .13 * yum(0, o.Dy, y.t), o.az, y.tb]; S.m = y.m; }
    if (hal.faz === 1 || (hal.faz === 2 && hal.t < 1.2)) { for (let j = 0; j < NI; j++) { const h0 = E.hal(Math.max(T - IZS * j / (NI - 1), T - hal.dog + 2e-3)), h = h0.faz === 1 || h0.faz === 2 ? h0 : hal; iz.set([...h.k, Math.max(h.R, 1)], j * 4); } S.iz = true; S.izG = hal.faz === 1 ? 1 : 1 - yum(0, 1.2, hal.t); if (hal.faz === 1) { u.uMr = [...hal.k, Math.max(hal.R, 1)]; u.uGz = [0, 0, 0, -9]; u.uKol = [0, 1, 1, 0]; } }
    S.k = hal.k; S.R = hal.R; };
  // --- çizim: mercekten önce, sahnenin üstüne ---
  const parcacik = (Mo, k, H) => { const dogum = S.dog >= 0 && S.dog < 3.02, par = S.tb > -.32 && S.tb < .95; if (!S.kol && !S.iz && !dogum && !par) return; const ot = k.oteki || {}, r1 = k.disk?.isik || [1, .5, .2], rm = Math.max(...r1, 1e-6); u.uC1 = r1.map(x => x / rm); u.uC2 = ot.renk2 || u.uC2; { const c = u.uC1, w = M.sinir((c[0] - c[2]) * .5 + .5, 0, 1); u.uC1 = M.karis([.36, .64, 1], [1, .47, .15], w); }
    if (!gurHazir) { gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); G.gecis(PG, {}, gH); G.mipYap(gur); gurHazir = true; }
    G.bagla(H); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const ortak = { ...u, uDer: Mo.H_.dokular.der, uGur: gur, uGozD: Mo.goz.doku || Mo.beyaz, uPozD: Mo.poz.pozlama }, ak = yum(-.55, .05, S.tb) * (1 - yum(.02, .35, S.tb)), D = Mo.D; G.vao(G.bosVao);
    const ser = (gr, kalin, ince, carp, guc, z = ak) => { G.ata(PS, { ...ortak, uGrup: [gr, kalin, z, guc] }); [kalin * carp, ince * carp].forEach((n, i) => { if (!n) return; G.ata(PS, { uSeg: [SEG[i], i ? kalin * carp : 0] }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG[i] + 1) * 2, n); D.ucgen += n * SEG[i] * 2; D.cizim++; }); }, kiv = (gr, n, guc, z = ak) => { G.ata(PK, { ...ortak, uGrup: [gr, 0, z, guc] }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); D.ucgen += n * 2; D.cizim++; };
    if (S.iz) { ser(3, SAY.iz, 0, 1, Math.max(.05, S.dog), S.izG); kiv(3, SAY.kd, S.dog, S.izG); } // z: sarmal başlarken iz yumuşakça söner
    if (S.kol && !(S.tb > -.003 && S.tb < .046)) { /* patlama kadrajı örterken altındaki gaz görünmez: ekran kartı tam dorukta nefes alır */ ser(2, ...SAY.ak, NS, 1); ser(0, ...SAY.kol, 2, 1); if (S.tb < -.14) ser(1, ...SAY.kopru, 1, yum(.35, 1, ot.w || 0) * (1 + .8 * ak) * (1 - yum(-.24, -.14, S.tb))); /* gölgeler değince aradaki köprü kalmaz */ kiv(0, SAY.kk, 1); if (S.tb < .12) kiv(2, SAY.ka, 1); }
    if (dogum) { G.ata(PP, { ...ortak, uPy: [...S.k, S.R], uPb: [-760, -190, 760, 1500], uPz: [0, S.dog, 0, 1], uPr: u.uC2, uPe: [0, 1] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (par) { const o = Mo.oteki.o, Rf = o.Rf, m = S.m, t = S.tb, pr = M.karis(u.uC1, u.uC2, .35), b = 5 * Rf; if (t < .01) { G.ata(PP, { ...ortak, uPy: [...m, Rf], uPb: [-b, -b, b, b], uPz: [1, t, .37, 1], uPr: pr, uPe: [0, 1] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (t > -.02) { const x = M.birim(M.capraz([0, 1, 0], [Math.cos(o.az), 0, Math.sin(o.az)])), n = M.birim([-Math.sin(o.az) * -.13, 1, Math.cos(o.az) * -.13]), hx = M.birim(M.capraz(n, x)), hz = M.capraz(n, hx), ro = Rf * (1.5 + 7 * (1 - Math.exp(-Math.max(t, 0) * 1.8))); G.ata(PH, { ...ortak, uHm: [...m, Rf], uHr: [ro, Rf * (.42 + .10 * ro / Rf), 13 * yum(-.01, .03, t) * Math.exp(-Math.max(t, 0) / .34) * (1 - yum(.65, .95, t)), t], uHx: hx, uHz: hz, uPr: pr }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 258); } }
    gl.disable(gl.BLEND); };
  // mercekten sonra: patlama iki gölgenin de önündedir, kadrajı doldurur (aynı program ve karışım: açılışta ısıtılmış)
  const son = (Mo, k, d) => { const o = Mo.oteki?.o, t = S.tb; if (!o || t <= -.17 || t > .40) return; const H = Mo.H_, m = S.m, L = Math.hypot(...M.cikar(m, k.kam.goz)), b = 2.1 * L * Math.tan(k.kam.fov / 2) * Math.hypot(1, Mo.W / Mo.H); G.bagla(H.s0.doku === d ? H.s0 : H.s1); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); G.vao(G.bosVao);
    const F = M.birim(M.cikar(m, k.kam.goz)), X = M.birim(M.capraz(F, [0, 1, 0])), Y = M.capraz(X, F), R = k.delik.R, iz = (p, r) => { const v = M.cikar(p, k.kam.goz), w = L / Math.max(M.nokta(v, F), 1), c = M.cikar(M.ekle(k.kam.goz, v, w), m); return [M.nokta(c, X) / R, M.nokta(c, Y) / R, r * w / R]; }, q = k.oteki, iki = t < 0 && q && q.var; let on = iz(k.delik.k, R), ar = [99, 0, 1], art = 1, kop = 0;
    if (iki) { ar = iz(q.k, q.R); let z = M.nokta(M.cikar(q.k, k.delik.k), F) / R; if (z < 0) { [on, ar] = [ar, on]; z = -z; } // arkadaki gölge öndekinin merceğinden görünür: dışa kayar, teğet boyunca uzar
      const dz = z * R / Math.max(q.a, 1), bu = yum(0, .35, dz) * (1 + .75 * yum(.3, .9, dz) * (q.w || 0)), ay = yum(.55, .95, q.a / (R + q.R)) /* iç içe geçtikçe tek gölgeye yuvarlanır */, E2 = 4 * bu * ay * 2 * on[2] / 2.598 * z, dx = ar[0] - on[0], dy = ar[1] - on[1], u = Math.max(Math.hypot(dx, dy), .02), gor = (x) => (x + Math.sign(x || 1) * Math.sqrt(x * x + E2)) / 2, d1 = gor(u + ar[2]), d0 = u - ar[2] > 0 ? gor(u - ar[2]) : M.lerp(u - ar[2], on[2] * .9, ay), or = (d0 + d1) / 2; art = ar[2] * Math.min(or / u, 1 + .7 * ay); ar = [on[0] + dx / u * or, on[1] + dy / u * or, Math.max((d1 - d0) / 2, .2)]; kop = 1.45 * yum(2.2, 1.15, q.a / (R + q.R)) * (R + q.R) / Math.max(R, q.R) * .5; }
    G.ata(PP, { uDer: Mo.H_.dokular.der, uGur: gur, uGozD: Mo.goz.doku || Mo.beyaz, uPozD: Mo.poz.pozlama, uPy: [...m, R], uPb: [-b, -b, b, b], uPz: [2, t, on[2], kop], uPr: ar, uPe: [on[0], on[1]], uPk: art }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); };
  const Z = { katman: { ad: 'gaz', parcacik, son }, programlar: [PG, PS, PK, PP, PH], guncelle, S, SAY }; if (window.KURU) Mo.gaz = Z; return Z;
}
