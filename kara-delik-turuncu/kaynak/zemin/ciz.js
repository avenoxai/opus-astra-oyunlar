// Zeminin sökülmesi: çukur (gerçek köşe çökmesi), kopan taşlar (örneklemeli, köşede yutma yolu), içeri akan toz ve kum.
import '../cekirdek/kati.js'; import '../yutma/yutma.js'; import { MALZEME_NO as MN } from '../doku/liste.js'; import { GEC, BAHCE_R, HZ } from './glsl.js';

// --- çukur ------------------------------------------------------------------------------
const CUKUR = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <zeminIz>
// kopan alanın bulanık ortalaması x o andaki R: kenarda sığ, ortada derin
float cukur(vec2 x,float T,float o){float D=0.;for(int i=0;i<5;i++){vec2 q=x+(i==0?vec2(0):vec2(i<3?-1.:1.,(i&1)==0?-1.:1.)*o);float z=izOku(q).y,t=T-z;if(t>0.)D+=yolR(z-${GEC})*(1.-exp(-t*4.))*(i==0?1.:.75);}return D*.155;}
float cukurY(vec2 x,float T,float o,out float D){D=cukur(x,T,o);if(D<=0.)return 0.;float k=max(o*3.4,.05),s=kiyiPay(yerKiyi(x));if(s<=0.)return 0.;return s*(D*(.72+.62*gur(x/k)+.30*gur(x/k*2.7+9.))+.05*k*gur(x/k*6.3));}
float cukurTaban(vec2 x){return bahcede(x)?-.02:yerHam(x);}
`;
const VS_CUKUR = /* glsl */`
${CUKUR}
layout(location=0) in vec2 aX; uniform vec4 uIzgara; // başlangıç xz, adım, -
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP; out vec3 vN; out vec4 vD; out vec4 vSimdi; out vec4 vOnce;
void main(){vec2 x=uIzgara.xy+aX*uIzgara.z;float o=uDelik.w*.23,D,D1,e=uIzgara.z,T=uZaman.x,y0=cukurTaban(x),kiyi=yerKiyi(x);
  float d=cukurY(x,T,o,D);vec3 n=vec3(0,1,0);
#ifndef CIZM
  if(D>0.||cukur(x+e,T,o)>0.||cukur(x-e,T,o)>0.){float a=cukurY(x+vec2(e,0),T,o,D1),b=cukurY(x+vec2(0,e),T,o,D1),a2=cukurY(x-vec2(e,0),T,o,D1),b2=cukurY(x-vec2(0,e),T,o,D1);n=normalize(vec3(a-a2,2.*e,b-b2));}
#endif
  float pay=.05+.022*uDelik.w;vec3 p=vec3(x.x,y0-pay-d-smoothstep(1.,-20.,kiyi)*(6.+.3*uDelik.w),x.y);vP=p;vN=n;vD=vec4(d,D,y0,kiyi);
#ifdef CIZM
  gl_Position=uCizM*vec4(p,1.);vSimdi=vOnce=vec4(1);
#else
  {vec3 pg=yerEgri(p);gl_Position=uGI*vec4(pg,1.);vSimdi=uGI0*vec4(pg,1.);vOnce=uGIe*vec4(yerEgri(p+vec3(0,d-cukurY(x,uZaman.y,uDelikE.w*.23,D1),0)),1.);}
#endif
}`;
const FS_CUKUR = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <doku>
#include <onuAc>
#include <diskKis>
in vec3 vP; in vec3 vN; in vec4 vD; in vec4 vSimdi; in vec4 vOnce;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
const vec2 SOK=vec2(.93969,.34202); // sokağın yönü: temeller buna koşut
// S boyunda toprak: kesitte katmanlar, gömülü kırık taş ve tuğla. k: derinlik / yarım R
void toprak(float S,vec3 N,float k,float dik,float px,out vec3 c,out vec3 n,out float ao,out float pu){
  vec3 a;float r,h;dokuOkuUc(${MN.toprak},vP/S,N,a,n,r,ao,h);float la=(a.r+a.g+a.b)/3.,g=gur(vP.xz/(.5*S))*.6+gur(vP.xz/(.17*S))*.4;
  float y=vP.y/(.105*S)+1.1*(gur(vP.xz/(1.3*S)+3.)-.5)+.5*(g-.5),kn=floor(y),kf=y-kn;vec2 kz=h22(vec2(kn,S)); // katman no ve rengi
  vec3 kr=mix(vec3(.105,.070,.044),vec3(.062,.045,.033),smoothstep(.15,.9,k+(g-.5)*.4));kr=mix(kr,kz.x<.36?vec3(.120,.105,.086):kz.x<.62?vec3(.112,.062,.036):vec3(.040,.033,.028),dik*(.35+.5*kz.y));kr*=1.-.45*dik*smoothstep(.16,.0,min(kf,1.-kf));
  kr=mix(kr,vec3(.088,.083,.076),(1.-smoothstep(.03,.16,k+(g-.5)*.12))*.8); // en üstte asfalt altı kırma taş
  c=kr*(.55+la*2.1);pu=mix(.95,.5,smoothstep(.55,1.2,k)*smoothstep(.52,.74,g)); // dipte sızan su
  c*=mix(1.,.6,smoothstep(.55,1.2,k)*smoothstep(.45,.70,g));
  float cs=.085*S,tz=1.-smoothstep(.25,.7,px/cs);if(tz>.01){vec2 q=vP.xz/cs+N.xz*vP.y/(.6*cs),hu=floor(q),f=q-hu-.5;vec4 hz=vec4(h22(hu),h22(hu+31.));vec2 cm=don(hz.x*6.28)*(f-(hz.xy-.5)*.42);float cr=.13+.25*hz.z*hz.z,cd=1.-max(abs(cm.x)*(1.+.5*hz.y),abs(cm.x)*.45+abs(cm.y))/cr;
    if(cd>0.&&hz.w>.50){float cw=smoothstep(0.,.18,cd)*tz,t=fract(hz.z*17.);c=mix(c,(t<.30?vec3(.165,.062,.034):t<.72?vec3(.150,.142,.128):vec3(.072,.066,.060))*(.6+la*1.5),cw);n=normalize(mix(n,normalize(N*sqrt(max(.05,cd))*1.6+vec3(cm.x,0.,cm.y)/cr),cw*.7));}else if(hz.w>.50)c*=mix(1.,.72,smoothstep(-.35,0.,cd)*tz);}
}
void main(){ if(vD.w<0.||onuAc(vP)) discard; float R=max(uDelik.w,.2),lg=max(log2(R/.9),-1.),kt=floor(lg),kf=smoothstep(.45,1.,lg-kt),S=exp2(kt);vec3 N=normalize(vN),c,n;float ao,pu,k=vD.x/max(.50*R,.02),dik=smoothstep(.985,.80,N.y),px=max(length(dFdx(vP)),length(dFdy(vP)));
  toprak(S,N,k,dik,px,c,n,ao,pu);if(kf>0.){vec3 c2,n2;float a2,p2;toprak(S*2.,N,k,dik,px,c2,n2,a2,p2);c=mix(c,c2,kf);n=normalize(mix(n,n2,kf));ao=mix(ao,a2,kf);pu=mix(pu,p2,kf);} // boy büyürken doku iki kat arasında erir, sıçramaz
  // gerçek boyda izler: temel duvarları, bodrum döşemesi, borular
  float iz=smoothstep(2.5,4.5,R)*(1.-smoothstep(.35,1.1,px));if(iz>.01){vec2 q=vec2(dot(vP.xz,SOK),dot(vP.xz,vec2(-SOK.y,SOK.x))),h=vec2(11.,14.);q.x+=5.*h11(floor(q.y/h.y)*3.7+.5);vec2 hu=floor(q/h),f=q-hu*h;vec4 z=vec4(h22(hu),h22(hu+9.));
    float w=.24+px*.5,dx=min(f.x,abs(f.x-h.x*(.35+.3*z.x))),d=min(dx,f.y),us=1.-smoothstep(1.4,3.8,vD.x+3.*(gur(vP.xz*.35)-.5)),du=(1.-smoothstep(w,w+px+.05,d))*us*step(.25,z.y)*step(.30,gur(vP.xz*.55+z.zw*9.));
    c=mix(c,vec3(.120,.108,.094)*(.55+.9*gur(vP.xz*1.7)),us*step(.62,z.w)*.45*iz);c*=1.-.45*us*(1.-smoothstep(w,w+.9,d))*(1.-du)*step(.25,z.y)*iz; // döşeme ve duvar dibinin gölgesi
    vec3 dr=mix(vec3(.20,.185,.165),vec3(.17,.070,.042),step(.55,z.z))*(.65+.6*gur(vP.xz*vec2(2.3,3.1)));c=mix(c,dr,du*iz);n=normalize(mix(n,vec3(0,1,0)+.8*(dx<f.y?vec3(SOK.x,0,SOK.y)*sign(f.x-w*.5):vec3(-SOK.y,0,SOK.x)*sign(f.y-w*.5))*smoothstep(w*.3,w,d),du*.8*iz));ao=mix(ao,1.,du*iz);
    vec2 b=don(.5+z.x*2.2)*(f-h*vec2(.5,.45));float br=.10+.16*z.y,bd=abs(b.y)/br,bo=step(abs(b.x),2.+3.5*z.z)*step(.45,z.x)*(1.-smoothstep(1.,1.+px/br,bd));if(bo>0.&&k<.8){c=mix(c,mix(vec3(.115,.050,.026),vec3(.07,.07,.072),step(.6,z.w))*(.7+.6*gur(vP.xz*4.)),bo*iz);vec2 e=vec2(-sin(.5+z.x*2.2),cos(.5+z.x*2.2));n=normalize(mix(n,vec3(0,1,0)*sqrt(max(0.,1.-bd*bd))+vec3(SOK.x*e.x-SOK.y*e.y,0,SOK.y*e.x+SOK.x*e.y)*clamp(b.y/br,-1.,1.),bo*iz*.8));pu=mix(pu,.6,bo*iz);} }
  float kap=mix(1.,.42,smoothstep(.1,1.1,k))*ao;c*=diskKis(vP,n);
  o0=vec4(sqrt(clamp(c,0.,1.)),kap);o1=gPaketB(normalize(n+N*.15),pu,0.,0.);o2=vec3(0);o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;

// --- taşlar -----------------------------------------------------------------------------
const VS_TAS = /* glsl */`
${CUKUR}
#include <yutma>
uniform ivec4 uBlok; // N, tür (0 dörtgen, 1 bahçe taşı), kademe, -
#ifdef CIZM
uniform mat4 uCizM;
#endif
out vec3 vP; out vec3 vN; out vec3 vK; out vec3 vL; flat out ivec2 vBol; flat out vec4 vH; out float vIsi; out float vKat; out vec4 vSimdi; out vec4 vOnce;
struct Yer { vec2 m; vec3 c; vec3 l; vec3 n; float kal,kb,RL,yb; vec4 h,h2; vec2 z; }; // m: gevşeme merkezi, c: parça merkezi
void durus(Yer y,float T,vec4 dl,out vec3 p,out vec3 n,out float isi,out float yok){
  isi=0.;yok=0.;vec2 e=dl.xz-y.m;float u=length(e),ud=u/dl.w,yak=smoothstep(5.,1.1,ud),w=zAlan(y.m,dl.xz,y.RL),q=smoothstep(0.,.32,T-y.z.x)*w;
  vec3 g=vec3(e.x,0.,e.y)/max(u,1e-4),ax=normalize(vec3(-g.z,0.,g.x)+(y.h.xyz-.5)*vec3(1.1,.5,1.1)); // deliğe bakan kenar kalkar
  float ac=(.10+.90*yak)*(.18+.55*y.h.y)*q,ky=(.10+.90*yak)*(.2+.8*y.h.x)*min(.20*y.RL,y.kal*1.1)*q;
  vec3 r=y.c-vec3(y.m.x,y.c.y,y.m.y)+y.l;float fr=26.*exp2(-.35*max(0.,log2(max(dl.w,.05)/.05)));
  float tk=y.z.y+.16*y.h2.x;bool git=T>=tk;float tt=yak*q*(git?1.-smoothstep(0.,.3,T-tk):1.);
  r=yDon(r,ax,ac);n=yDon(y.n,ax,ac);vec3 c0=yDon(y.c-vec3(y.m.x,y.c.y,y.m.y),ax,ac);
  vec3 kay=vec3(y.m.x,y.c.y+ky+.5*ac*min(y.kb,.5*y.RL),y.m.y)+g*(ac*.12*y.kb)+sin(T*fr*vec3(1.,1.17,.9)+y.h2.yzw*40.)*(.012*min(dl.w,y.kb*2.)*tt);p=kay+r;
  if(!git)return;
  if(y.h2.w<.13){ // bir kısmı oyuğa yuvarlanır, moloz olur
    float D,f=smoothstep(0.,.55,T-tk);vec2 x=y.c.xz+(y.h2.xy-.5)*y.kb*.8;float d=cukurY(x,T,dl.w*.23,D);vec3 a2=normalize(y.h2.zxy-.5+1e-3),l=(p-kay-c0)*.78;l=yDon(l,a2,f*(1.+2.5*y.h2.z));n=yDon(n,a2,f*(1.+2.5*y.h2.z));p=mix(kay+c0,vec3(x.x,y.yb-d-.04-.02*dl.w+y.kal*.25,x.y),f*f)+l;return;}
  vec4 dk=yolOku(tk-${GEC});dk.w=abs(dk.w);vec3 c=kay+c0;float d=length(c-dk.xyz);Nesne o;o.konum=c;o.olcek=1.;o.donme=vec4(0,0,0,1);o.tYut=tk;o.sure=1.42*pow(max(dk.w,.1)/.1,.17)*(.85+.55*y.h2.y);o.hasar=0.;o.tohum=fract(y.h2.z*.13+.2);o.delikK=dk.xyz;o.delikR=dk.w;o.hiz=vec3(0);o.bayrak=0.;
  float kk=ceil(64.*log2(1.8*d*1e3)),U=1e-3*exp2(kk/64.);o.renk=vec4(1,1,1,kk+min(.98,1.35*d/U));
  yut(p,n,c,vec3(0,1,0),y.h2,2,o,T,dl,uDisk.xyz,isi,yok);
}
void main(){
  gl_Position=vec4(0,0,-2,1);vP=vN=vK=vL=vec3(0);vBol=ivec2(0);vH=vec4(0);vIsi=vKat=0.;vSimdi=vOnce=vec4(1);
  int N=uBlok.x,id=gl_InstanceID,cey=0;if(uBlok.y==1){cey=id&3;id>>=2;}ivec2 ij=ivec2(id%N,id/N)-N/2;float T=uZaman.x;Yer y;vec2 A,B,C,Dd;ivec2 no;
  if(uBlok.y==1){Tas h0=tasBul(uDelik.xz,0);int r=h0.id.y+ij.y;Tas o=tasBul(vec2(uDelik.x,(float(r)+.5)*.4),0),t=tasNo(o.id.x+ij.x,r,0);no=t.id;y.m=t.c;if(!bahcede(t.c))return;y.h=zh4(no,5);
    vec2 b=t.b-.004,k=(y.h.zw-.5)*vec2(.5,.36)*b*2.*vec2(.6,.6);A=t.c-b;C=t.c+b;vec2 o2=t.c+k; // taş dört parçaya çatlar
    if(cey==0){C=o2;}else if(cey==1){A.x=o2.x;C.y=o2.y;}else if(cey==2){A=o2;}else{A.y=o2.y;C.x=o2.x;}B=vec2(C.x,A.y);Dd=vec2(A.x,C.y);y.kal=.115;y.kb=.5;}
  else{float s=exp2(float(uBlok.z));no=ivec2(floor(uDelik.xz/s))+ij;y.m=hucreOrta(no,s);y.h=zh4(no,5);A=zkose(no,s);B=zkose(no+ivec2(1,0),s);C=zkose(no+ivec2(1,1),s);Dd=zkose(no+ivec2(0,1),s);y.kal=s*(.34+.22*y.h.z);y.kb=s;}
  y.z=izOku(y.m);if(T<y.z.x)return;y.RL=yolR(y.z.x-${GEC});float w=zAlan(y.m,uDelik.xz,y.RL);if(w<=0.&&T<y.z.y)return;if(T>y.z.y+6.&&zh4(no*4+cey,uBlok.z).w>=.13)return;
  if(uBlok.y==1){if(y.RL>=${BAHCE_R})return;}else if(zSev(y.RL)!=uBlok.z||y.RL<${BAHCE_R}&&bahcede(y.m))return;
  y.h2=zh4(no*4+cey,uBlok.z+40);y.h2.w=zh4(no*4+cey,uBlok.z).w;
  // 24 köşe: köşe biti (3) x yüz ekseni (3); pah için iki yana içeri
  int v=gl_VertexID/3,ek=gl_VertexID%3;vec3 b=vec3(v&1,(v>>1)&1,(v>>2)&1),sg=b*2.-1.,en=vec3(length(B-A)+length(C-Dd),2.*y.kal,length(Dd-A)+length(C-B))*.5;float ph=min(min(en.x,en.z),en.y)*.16;
  vec3 ic=vec3(ph)*(1.-vec3(ek==0,ek==1,ek==2))/max(en,1e-4),t=mix(ic,1.-ic,b);if(b.y<.5)t.xz=mix(vec2(.5),t.xz,.86+.1*zh4(no,v).x);
  vec2 x=mix(mix(A,B,t.x),mix(Dd,C,t.x),t.z);vec3 nY=vec3(ek==0,ek==1,ek==2)*sg;float yt;int bol=yerBolge(y.m,yt);y.yb=cukurTaban(y.m);if(uBlok.y==1){yt=-.02;bol=4;}
  if(b.y<.5)yt+=(zh4(no,v+9).y-.5)*y.kal*.5;y.c=vec3(.25*(A+B+C+Dd),0.).xzy;y.c.y=yt-.5*y.kal;y.l=vec3(x.x-y.c.x,(t.y-.5)*y.kal,x.y-y.c.z);if(b.y<.5)y.l.y=(t.y-.5)*y.kal-(zh4(no,v+9).y-.2)*y.kal*.3;y.n=nY;y.c.y=yt-.5*y.kal;
  float yk=cukurTaban(y.m);if(b.y<.5){float t0;yerBolge(y.m,t0);y.c.y=(uBlok.y==1?-.02:t0)-.5*y.kal;}
  vec3 p,n;float isi,yok;durus(y,T,uDelik,p,n,isi,yok);if(yok>.5)return;vP=p;vN=n;vK=vec3(x.x,yt+y.l.y,x.y);vL=nY;vBol=ivec2(bol,uBlok.y);vH=vec4(y.h2.xyz,y.kb);vIsi=isi;vKat=t.y;
#ifdef CIZM
  gl_Position=uCizM*vec4(p,1.);
#else
  vec3 p2,n2;float i2,y2;durus(y,uZaman.y,uDelikE,p2,n2,i2,y2);if(uZaman.y<y.z.x)p2=p;{vec3 pg=yerEgri(p);gl_Position=uGI*vec4(pg,1.);vSimdi=uGI0*vec4(pg,1.);vOnce=uGIe*vec4(yerEgri(p2),1.);}
#endif
}`;
const FS_TAS = /* glsl */`
#include <Kare>
#include <ortak>
#include <gpaket>
#include <yuzey>
#include <onuAc>
#include <diskKis>
in vec3 vP; in vec3 vN; in vec3 vK; in vec3 vL; flat in ivec2 vBol; flat in vec4 vH; in float vIsi; in float vKat; in vec4 vSimdi; in vec4 vOnce;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
void main(){ if(onuAc(vP)) discard; vec3 N=normalize(vN);vec3 L=normalize(vL+1e-5);bool ust=L.y>.55;int b=vBol.x;vec2 uv=ust?vK.xz:abs(L.x)>abs(L.z)?vec2(vK.z,vK.y):vec2(vK.x,vK.y);
  int m=ust?(b==4||b==5?${MN.tas_kesme}:b==1||b==2?${MN.arnavut}:b==3?${MN.beton}:${MN.toprak}):${MN.ic_tas};vec3 rk=ust?(b==4||b==5?vec3(.55,.52,.47):b==1?vec3(.62,.6,.57):b==2?vec3(.52,.50,.48):b==3?vec3(.62,.6,.56):vec3(1)):b==4?vec3(.62,.55,.45):b==0?vec3(.55,.42,.30):vec3(.50,.47,.43);
  if(!ust&&vH.w>1.2)uv/=max(1.,vH.w*.7);
  Yuzey s=yuzeyOku(vP,N,uv,vec4(rk,1.),vec4(float(m),127.,127.,2.),vIsi*.5,vec4(vH.xyz,.5));
  if(b==0&&ust)s.renk=mix(vec3(.105,.100,.094),vec3(.13,.105,.075),smoothstep(.45,.6,fbm(vK.xz*.03,3)))*(.6+.8*gur(vK.xz*3.));
  float leke=gur(vK.xz*.9)*.6+gur(vK*4.3)*.4;s.renk*=mix(.88,1.08,leke);if(!ust){float al=smoothstep(.0,-.9,L.y),kt=vKat+.10*(gur(vK.xz*9./max(1.,vH.w))-.5),ls=(s.renk.r+s.renk.g+s.renk.b)/3.;if(b!=4)s.renk=mix(s.renk,mix(vec3(.088,.060,.038),kt>.84?vec3(.052):vec3(.125,.115,.100),smoothstep(.52,.62,kt))*(.6+1.6*ls),.85);s.renk=mix(s.renk,vec3(.085,.058,.037)*(.6+.7*gur(vK.xz*23.)),al*.8);s.ao*=.8;} // kesit: üstte asfalt, altında kırma taş, sonra toprak
  s.isima*=ust?0.:.55*smoothstep(.56,.74,gur(vK*7./max(vH.w,.05))); // yalnız çatlaklarda kor
  s.renk*=diskKis(vP,s.n);o0=vec4(sqrt(clamp(s.renk,0.,1.)),s.ao);o1=gPaketB(s.n,s.puruz,s.metal,0.);o2=s.isima;o3=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; }`;

// --- toz ve kum -------------------------------------------------------------------------
const VS_TOZ = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <zeminIz>
uniform float uSay; out vec2 vQ; out vec4 vC; flat out vec3 vTip; out float vUz;
vec3 yol(vec4 h,vec4 Y,vec3 p0,float s,vec4 dl){vec3 v=p0-Y.xyz;v.y=0.;float r0=length(v),a=-(1.2*s+4.6*pow(s,3.2)),r=mix(.55*dl.w,r0,pow(1.-pow(s,1.7),1.15));vec3 m=mix(Y.xyz,dl.xyz,smoothstep(0.,.75,s)),e=v/r0;e=vec3(e.x*cos(a)-e.z*sin(a),0.,e.x*sin(a)+e.z*cos(a));
  float y=mix(p0.y,m.y+(h.z-.5)*.35*dl.w,smoothstep(.12,.95,s))+.10*dl.w*sin(3.1416*min(1.,s*1.6))*(.3+h.w);return vec3(m.x,y,m.z)+e*r;}
void main(){vQ=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vC=vec4(0);vTip=vec3(0);vUz=0.;gl_Position=vec4(0,0,-2,1);uint i=uint(gl_InstanceID);vec4 z=vec4(kar(i*7919u+3u),kar(i*7919u+4u),kar(i*7919u+5u),kar(i*7919u+6u))*2.3283064365387e-10;
  float T=uZaman.x,tau=(.75+1.0*z.x)*pow(max(uDelik.w,.2)/.2,.0),ph=T/tau+z.y,n=floor(ph),tb=(n-z.y)*tau,s=(T-tb)/tau;if(tb<.1)return;uint q=kar(i^kar(uint(int(n))+77u));vec4 h=vec4(q,kar(q+1u),kar(q+2u),kar(q+3u))*2.3283064365387e-10;
  vec4 Y=yolOku(tb);if(Y.w<=0.)return;float R=Y.w,gu=smoothstep(.13,.3,R);if(h.x>gu)return;float an=h.y*6.2831853,r=R*(1.3+3.2*h.w*h.w);vec3 p0=vec3(Y.x+cos(an)*r,0.,Y.z+sin(an)*r);if(yerKiyi(p0.xz)<.3)return;int b=yerBolge(p0.xz,p0.y);
  vec3 p=yol(h,Y,p0,s,uDelik);vec3 V=uKam.xyz-p;float uz=length(V);V/=uz;bool toz=z.w>.93;float gir=smoothstep(.09,.2,s)*smoothstep(1.,.9,s);vec3 kr=mix(vec3(.23,.165,.105),vec3(.34,.30,.25),z.z);
  if(toz){vec3 sag=normalize(cross(vec3(0,1,0),V)),ust=cross(V,sag);float bb=R*(.16+.34*h.z)*(.6+.9*s)*mix(1.,.35,smoothstep(.6,1.,s));p+=(sag*vQ.x+ust*vQ.y)*bb+vec3(0,bb*.35,0);vC=vec4(kr*.8,.032*gir);vTip=vec3(0.,h.x,bb);}
  else{float dt=max(1./90.,abs(T-uZaman.y)),s1=max(0.,s-dt*.6/tau);vec3 hz=p-yol(h,Y,p0,s1,uDelikE),y=hz-V*dot(hz,V);float hb=length(y),en=R*mix(.0035,.011,h.z*h.z*h.z),e2=max(en,uz*uKamE.w*1.0*uEkran.w);vec3 yo=hb>1e-7?y/hb:vec3(0,1,0),yn=normalize(cross(yo,V));float bo=e2+min(hb*.5,e2*8.);p+=yn*vQ.x*e2+yo*vQ.y*bo;vC=vec4(kr*mix(1.,.45,step(.7,z.z)),gir*min(1.,e2/(e2+hb*.2))*min(1.,en/e2*1.4));vTip=vec3(1.,smoothstep(3.,1.05,length(p-uDelik.xyz)/uDelik.w),e2);}
  vUz=uz;gl_Position=uGI0*vec4(yerEgri(p),1.);}`;
const FS_TOZ = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vQ; in vec4 vC; flat in vec3 vTip; in float vUz; out vec4 o; uniform sampler2D uDer;
void main(){float r=dot(vQ,vQ);if(r>1.)discard;vec2 uv=gl_FragCoord.xy*uEkran.zw;vec3 y=pikselYon(uv);float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(y,-vec3(uG[0][2],uG[1][2],uG[2][2])));if(z<vUz-vTip.z)discard;float yum=clamp((z-vUz)/vTip.z+.5,0.,1.),g=max(0.,dot(y,uGunes.xyz));
  if(vTip.x<.5){float n=gur(vQ*2.1+vTip.y*50.)*.6+gur(vQ*5.+vTip.y*90.)*.4,a=vC.a*(1.-r)*(1.-r)*smoothstep(.15,.75,n)*2.2*yum;o=vec4(vC.rgb*(uGunesI.rgb*(.10+.34*pow(g,5.))+shIsik(uSH,vec3(0,1,0))*.8)*a,a);}
  else{float a=vC.a*smoothstep(1.,.25,r)*yum;o=vec4((vC.rgb*(uGunesI.rgb*(.20+.5*pow(g,4.))+shIsik(uSH,vec3(0,1,0)))+vTip.y*vTip.y*vec3(3.4,1.2,.3))*a,a*.9);}}`;

export function zeminCizKur(G, { telefon = false } = {}) {
  const gl = G.gl, S = {}; const cu = { CIZM: true };
  S.P = { cukur: G.program({ ad: 'çukur G', vs: VS_CUKUR, fs: FS_CUKUR }), cukurG: G.program({ ad: 'çukur gölge', vs: VS_CUKUR, fs: 'void main(){}', tanim: cu }), tas: G.program({ ad: 'zemin taşı G', vs: VS_TAS, fs: FS_TAS }), tasG: G.program({ ad: 'zemin taşı gölge', vs: VS_TAS, fs: 'void main(){}', tanim: cu }), toz: G.program({ ad: 'zemin tozu', vs: VS_TOZ, fs: FS_TOZ }) };
  // çukur ızgarası: içte sık, dışta seyrek (ortası boş) iki halka
  const M = telefon ? 72 : 144, izg = (n, bos) => { const v = new Float32Array((n + 1) * (n + 1) * 2), d = []; for (let j = 0, k = 0; j <= n; j++) for (let i = 0; i <= n; i++) { v[k++] = i - n / 2; v[k++] = j - n / 2; } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (Math.abs(i - n / 2 + 0.5) < bos && Math.abs(j - n / 2 + 0.5) < bos) continue; const a = j * (n + 1) + i; d.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const vao = gl.createVertexArray(); G.vao(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(d), gl.STATIC_DRAW); G.vao(null); return { vao, n: d.length }; };
  const ic = izg(M, 0), dis = izg(M, M / 8 - 1); S.M = M;
  // taş: 24 köşeli pahlı kutu (dizin)
  const kutu = (() => { const d = [], k = (x, y, z, e) => (x + y * 2 + z * 4) * 3 + e, dort = (a, b, c, e) => d.push(a, b, c, a, c, e), q = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const s of [0, 1]) { dort(...q.map(([a, b]) => k(s, a, b, 0))); dort(...q.map(([a, b]) => k(a, s, b, 1))); dort(...q.map(([a, b]) => k(a, b, s, 2))); }
    for (const a of [0, 1]) for (const b of [0, 1]) { dort(k(a, b, 0, 0), k(a, b, 1, 0), k(a, b, 1, 1), k(a, b, 0, 1)); dort(k(a, 0, b, 0), k(a, 1, b, 0), k(a, 1, b, 2), k(a, 0, b, 2)); dort(k(0, a, b, 1), k(1, a, b, 1), k(1, a, b, 2), k(0, a, b, 2)); for (const c of [0, 1]) d.push(k(a, b, c, 0), k(a, b, c, 1), k(a, b, c, 2)); }
    const vao = gl.createVertexArray(); G.vao(vao); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(d), gl.STATIC_DRAW); G.vao(null); return { vao, n: d.length }; })();
  const N0 = telefon ? 48 : 70, NB = telefon ? 24 : 34; S.ucgen = 0; S.N0 = N0;
  S.cukur = (gol, u, d) => { const P = gol ? S.P.cukurG : S.P.cukur; gl.disable(gl.CULL_FACE); const e = d.adim; for (const [o, k] of [[ic, 1], [dis, 4]]) { if (gol && k > 1) continue; G.ata(P, { ...u, uIzgara: [d.cx, d.cz, e * k, 0] }); G.vao(o.vao); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0); S.ucgen += o.n / 3; } };
  S.tas = (gol, u, d) => { const kare = !d.icerde; const P = gol ? S.P.tasG : S.P.tas; G.ata(P, u); G.vao(kutu.vao); const at = (n, tur, kad, kat) => { gl.uniform4iv(P.u.uBlok.konum, [n, tur, kad, 0]); gl.drawElementsInstanced(gl.TRIANGLES, kutu.n, gl.UNSIGNED_BYTE, 0, n * n * kat); S.ucgen += n * n * kat * kutu.n / 3; }; if (kare) { at(N0, 0, d.kad, 1); at(N0, 0, d.kad - 1, 1); } if (d.bahce) at(NB, 1, 0, 4); };
  const TOZ = telefon ? 500 : 2200; S.toz = (u) => { G.ata(S.P.toz, u); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, TOZ); };
  return S;
}
