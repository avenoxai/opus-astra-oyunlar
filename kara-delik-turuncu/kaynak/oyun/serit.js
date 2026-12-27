// Uzun taşıtın yutulması (tramvay, vapur): gövde burnundan başlayıp kıvrılan bir yol boyunca deliğe akar. Yol işlemcide kurulur, her şey T'nin ve olay kaydının kapalı fonksiyonu.
import * as M from '../cekirdek/mat.js'; import { kameraGecis } from './kamera.js'; import { katiKur } from '../cekirdek/kati.js';
const SN = 28, kos = Math.cos, sin = Math.sin, yum = M.yumusak;
export const GPAY = { bas: .41, kat: .078, govde: .235, ust: .17, yol: .35, us: 2.2 }; // vapur: gövde burnunun kopuşu, kat başına öncelik, burundan kıça gecikme (gövde, üst katlar), bir noktanın yolu
export const PAY = { bas: .11, sira: .49, yol: .40, us: 2.1 }; // süreye oranla: burnun kopuşu, burundan kuyruğa gecikme, bir noktanın yolu
const SERIT = /* glsl */`
#define SN ${SN}
uniform vec4 uSK[${SN * 2}],uSU[${SN * 2}],uSA,uSB,uSC,uSD; // uSA: boy, burun yönü, orta x, omurga y | uSB: ts, tsE, yol boyu, yol boyuE | uSC: tür, R, süre, lamba
void seritNokta(float e,int k,out vec3 C,out vec3 T,out vec3 U,out float mu){ float LT=k==0?uSB.z:uSB.w,f=clamp(e/LT,0.,1.)*float(SN-1); int i=int(min(floor(f),float(SN-2))),b=k*SN; float t=f-float(i); vec4 p1=uSK[b+i],p2=uSK[b+i+1]; vec3 p0=i>0?uSK[b+i-1].xyz:2.*p1.xyz-p2.xyz,p3=i<SN-2?uSK[b+i+2].xyz:2.*p2.xyz-p1.xyz;
  vec3 a=p2.xyz-p0,c=2.*p0-5.*p1.xyz+4.*p2.xyz-p3,d=3.*(p1.xyz-p2.xyz)+p3-p0; C=.5*(2.*p1.xyz+t*(a+t*(c+t*d))); T=normalize(a+t*(2.*c+3.*t*d)); C+=T*min(e,0.); U=mix(uSU[b+i].xyz,uSU[b+i+1].xyz,t); U=normalize(U-T*dot(U,T)); mu=mix(p1.w,p2.w,t); }
float seritBas(float w){ return ${PAY.bas}+${PAY.sira}*(1.-clamp(w/uSA.x,0.,1.)); }
float seritE(float w,float ts,float LT){ float x=clamp((ts-seritBas(w))/${PAY.yol.toFixed(2)},0.,1.); return w+(LT-w)*pow(x,${PAY.us}); }
vec3 seritDon(vec3 v,vec3 e,float a){ float c=cos(a),s=sin(a); return v*c+cross(e,v)*s+e*(dot(e,v)*(1.-c)); }
// VAPUR: önce burnu kalkar ve katları yelpaze gibi aralanır; en üst kat en önce, gövde en son kopar. Her kat delik çevresinde kendi yörüngesine sarılır
float gSon=1.; // ışık ağı: kat kopunca lambaları söner
float gemiBas(float w,float kat){ return ${GPAY.bas}-${GPAY.kat}*kat+(kat<.5?${GPAY.govde}:${GPAY.ust})*(1.-clamp(w/uSA.x,0.,1.)); }
float gemiE(float w,float kat,float ts,float LT){ float x=clamp((ts-gemiBas(w,kat))/${GPAY.yol},0.,1.); return w+(LT-w)*pow(x,${GPAY.us}); }
void gemiYut(inout vec3 p,inout vec3 n,vec3 y,vec3 m,vec3 nY,vec4 z,int tur,int k,out float isi,out float yok){
  isi=0.;yok=0.; float s=uSA.y,L=uSA.x,ts=k==0?uSB.x:uSB.y,LT=k==0?uSB.z:uSB.w,R=uSC.y,D=uSC.z,yn=m.z<0.?-1.:1.; vec3 q=y,nq=nY;
  float gv=1.75+1.35*pow(max(m.x-12.,0.)/19.,2.)+.3*pow(max(-16.-m.x,0.)/15.,2.),kat=m.y<gv+.03||(m.x>20.7&&m.y<3.9)||m.x>24.||(m.x<-15.8&&m.y<4.)?0.:m.y<4.26?1.:m.y<6.72?2.:3.,kz=kat,grup=0.;
  // bütün kalan parçalar: baca dibinden devrilir (1), sandallar mataforasıyla (2), can simitleri tek tek (3) savrulur
  vec3 pv=m; if(tur==9){ grup=3.; kz=3.3; } else if(m.y>6.9&&abs(m.x+2.6)<3.1&&abs(m.z)<1.7){ grup=1.; pv=vec3(-2.3,6.85,0.); kz=4.8; } else if(m.y>6.95&&m.y<9.6&&abs(m.z)>3.15&&min(abs(m.x+11.2),abs(m.x-3.4))<3.5){ grup=2.; pv=vec3(m.x<-4.?-11.2:3.4,8.03,yn*4.25); kz=3.9; }
  float w=L*.5+s*(q.x-uSA.z),wc=clamp(L*.5+s*(pv.x-uSA.z),0.,L),b0=gemiBas(wc,kz),xc=clamp((ts-b0)/${GPAY.yol},0.,1.),hh=L*.012; float ec=gemiE(wc,kz,ts,LT); if(ec>=LT*.996){ yok=1.; p=uDelik.xyz; return; }
  float ac=smoothstep(.05,.34,ts+.03*kat)*(1.-smoothstep(.0,.6,xc)),aralik=kat*(ac*(.35+2.35*wc/L)+.27*R*smoothstep(0.,.6,xc))+kat*.09*sin(ts*150.+w*.5+kat*2.1)*ac; vec3 C,T,U; float mu;
  if(grup>.5){ vec3 h=fract(sin(vec3(dot(pv,vec3(12.99,78.23,37.72)),dot(pv,vec3(39.35,11.14,83.16)),dot(pv,vec3(73.16,52.24,9.15))))*43758.55),dq=q-pv,ek=normalize(h-.5+vec3(1e-3,2e-3,3e-3));
    seritNokta(ec,k,C,T,U,mu); vec3 S=cross(T,U)*s; float mg=mix(1.,mu,.5),xs=clamp((ts-b0+.11)/${(GPAY.yol + .11).toFixed(3)},0.,1.),yy=sin(3.1416*pow(xs,.72)),a;
    if(grup<1.5){ a=.95*smoothstep(b0-.12,b0+.03,ts)+2.4*xc; float c=cos(a),d=sin(a)*s; dq=vec3(dq.x*c+dq.y*d,dq.y*c-dq.x*d,dq.z); nq=vec3(nq.x*c+nq.y*d,nq.y*c-nq.x*d,nq.z); p=U*(4.6*yy)+S*(s*(uSC.x>1.5?-1.:1.)*3.4*yy); }
    else { a=(grup<2.5?3.2:9.)*(.6+.8*h.y)*xs*xs*(3.-2.*xs)*(h.x<.5?-1.:1.); dq=seritDon(dq,ek,a); nq=seritDon(nq,ek,a); p=(S*yn*(grup<2.5?5.+4.*h.x:5.+9.*h.x)+U*(grup<2.5?3.5+4.*h.z:3.+8.*h.z)+T*(h.y-.5)*(grup<2.5?5.:13.))*yy*min(1.,R/7.); }
    p+=C+(U*(pv.y-uSA.w)+S*pv.z)*mix(1.,mu,.9)+U*aralik+(T*(s*dq.x)+U*dq.y+S*dq.z)*mg; n=normalize(T*(s*nq.x)+U*nq.y+S*nq.z+1e-5); isi=.3*smoothstep(.80,1.,ec/LT); return; }
  float lc=max((gemiE(wc+hh,kz,ts,LT)-gemiE(wc-hh,kz,ts,LT))/(2.*hh),.2),e=gemiE(w,kz,ts,LT),la=max((gemiE(w+hh,kz,ts,LT)-e)/hh,.2),kop=smoothstep(kat>.5?1.22:1.9,kat>.5?2.1:3.6,lc)*(tur==5?.24:kat<.5?.85:1.); e=mix(e,ec+(w-wc)*min(lc,1.5),kop); la=mix(la,min(lc,1.5),kop);
  seritNokta(e,k,C,T,U,mu); vec3 S=cross(T,U)*s; float mk=mu*pow(la,-.2); float dar=mix(1.,abs(nY.y)>.75?.16:.55,smoothstep(.04,.45,xc)); p=C+(U*(q.y-uSA.w)+S*(q.z*dar))*mk+U*aralik; n=normalize(T*(s*nq.x/la)+U*nq.y+S*nq.z+1e-5);
  { vec3 dk=T*(s*(q.x-m.x)*min(la,1.5))+(U*(q.y-m.y)+S*((q.z-m.z)*dar))*mk,ek=normalize(z.xyz-.5+vec3(1e-3,2e-3,3e-3)); float a=(z.y-.5)*kop*kop*3.*xc; vec3 iv=(U*(z.w-.36)+S*(z.x-.5))*(R*(kat<.5?.34:.62)*kop*sin(3.1416*min(xc*1.05,1.)));
    if(tur==0){ float tb=max(0.,(ts-b0+.10+.05*z.x)*D),sn=sign(m.z+1e-3)*step(.4,abs(m.z)); a+=(z.y-.5)*17.*tb; iv+=(S*sn*(.5+z.x)+U*(z.z-.2)-T*(z.w-.5))*(R*.8*(1.-exp(-3.6*tb)))*(1.-smoothstep(.75,1.,xc))-vec3(0.,min(2.2*tb*tb,R*.5),0.)*(1.-xc); }
    p+=iv+seritDon(dk,ek,a)-dk; n=seritDon(n,ek,a); }
  isi=(tur==1?.5:.35)*smoothstep(.78,1.,e/LT)*smoothstep(.2,.7,xc); if(k==0) gSon=1.-smoothstep(.02,.42,xc);
}
void seritYut(inout vec3 p,inout vec3 n,vec3 y,vec3 m,vec3 nY,vec4 z,int tur,int k,out float isi,out float yok){ if(uSC.x>.5){ gemiYut(p,n,y,m,nY,z,tur,k,isi,yok); return; }
  isi=0.;yok=0.; float s=uSA.y,L=uSA.x,ts=k==0?uSB.x:uSB.y,LT=k==0?uSB.z:uSB.w,R=uSC.y; const bool gemi=false; vec3 q=y,nq=nY,qm=m; float kat,hiz=1.,grup=0.;
  if(gemi) kat=m.y<1.72?0.:m.y<4.26?1.:m.y<6.72?2.:3.; else kat=m.y<.52?-1.:m.y<2.52?0.:1.;
  // baca, direk, tavan boynuzu: dibinden devrilir, bütün kalır
  vec3 pv=vec3(0); float dv=0.; if(gemi&&m.y>6.95&&abs(m.x+2.4)<2.3&&abs(m.z)<1.4){ pv=vec3(-2.3,6.85,0.); dv=1.25*smoothstep(.10,.46,ts); grup=1.; hiz=1.08; } else if(!gemi&&m.y>3.06&&abs(m.z)<.62&&m.x<.4){ pv=vec3(.1,3.08,0.); dv=1.2*smoothstep(.02,.30,ts)+.28*sin(ts*34.)*smoothstep(.02,.12,ts)*(1.-ts); grup=1.; hiz=1.06; }
  if(grup>.5){ float c=cos(dv),d=sin(dv)*s; q-=pv; q=vec3(q.x*c+q.y*d,q.y*c-q.x*d,q.z)+pv; nq=vec3(nq.x*c+nq.y*d,nq.y*c-nq.x*d,nq.z); qm=pv; }
  float th=clamp(ts*hiz*(1.+.012*max(kat,0.)),0.,1.2), w=L*.5+s*(q.x-uSA.z), wc=clamp(L*.5+s*(qm.x-uSA.z),0.,L), hh=L*.012;
  float ec=seritE(wc,th,LT), lc=max((seritE(wc+hh,th,LT)-seritE(wc-hh,th,LT))/(2.*hh),.2), e=seritE(w,th,LT), la=max((seritE(w+hh,th,LT)-e)/hh,.2), xc=clamp((th-seritBas(wc))/${PAY.yol.toFixed(2)},0.,1.);
  float kop=grup>.5?1.:smoothstep(3.,6.5,lc)*(tur==3?.88:1.), cam=tur==0?1.:0.; e=mix(e,ec+(w-wc)*min(lc,1.55),kop); la=mix(la,min(lc,1.55),kop);
  if(ec>=LT*.996){ if(kop>.5){ yok=1.; p=uDelik.xyz; return; } if(seritE(w,th,LT)>=LT*.996){ p=uDelik.xyz; return; } } /* boydan boya uzanan levha: her köşe kendi vardığında içeride; ortası vardı diye kuyruğu yok olmaz */
  vec3 C,T,U; float mu; seritNokta(e,k,C,T,U,mu); vec3 S=cross(T,U)*s; float mk=mu*pow(la,-.24);
  p=C+(U*(q.y-uSA.w)+S*q.z)*mk; n=normalize(T*(s*nq.x/la)+U*nq.y+S*nq.z+1e-5);
  // katlar birbirinden ayrılır, kopan parça kendi çevresinde döner
  float ay=smoothstep(0.,.34,xc)*(1.-.75*smoothstep(.6,1.,xc)); p+=U*(kat*ay*R*(gemi?.17:.24)*mix(1.,mu,.5)+grup*ay*R*.45);
  if(grup<.5){ vec3 dk=(T*(s*(q.x-m.x)*min(la,1.55))+(U*(q.y-m.y)+S*(q.z-m.z))*mk), ek=normalize(z.xyz-.5+vec3(1e-3,2e-3,3e-3)); float a=(z.y-.5)*kop*kop*(gemi?3.4:4.2)*xc; vec3 iv=(U*(z.w-.42)+S*(z.x-.5))*(R*.5*kop*sin(3.1416*min(xc*1.05,1.)));
    if(cam>.5){ float tb=max(0.,(ts-seritBas(wc)+.07)*uSC.z); float yn=sign(m.z+1e-3)*step(.4,abs(m.z)); a+=(z.y-.5)*16.*tb; iv+=(S*yn*(.5+z.x)+U*(z.z-.25)-T*(z.w-.5))*(R*.95*(1.-exp(-4.5*tb)))*(1.-smoothstep(.75,1.,xc))-vec3(0.,min(2.6*tb*tb,R*.6),0.)*(1.-xc); }
    p+=iv+seritDon(dk,ek,a)-dk; n=seritDon(n,ek,a); }
  float us=clamp(e/LT,0.,1.); isi=(tur==3?.62:tur==1?.55:.25)*smoothstep(.72,.98,us)*smoothstep(.2,.7,xc);
}
`;
const PAR_VS = `#include <Kare>
#include <ortak>
${SERIT}
out vec2 vQ;out vec3 vR;out float vA,vUz,vB;flat out float vS;
float h1(float i,float s){ return fract(sin(i*12.9898+s*78.233)*43758.5453); }
void main(){ float i=float(gl_InstanceID),D=uSC.z,t=uSB.x*D,R=uSC.y; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec3 P,Y,C,T,U; float en,by,mu; vA=0.; vS=uSC.x; vR=vec3(0); bool gemi=uSC.x>.5;
  float r1=h1(i,1.),r2=h1(i,2.),r3=h1(i,3.),r4=h1(i,4.),r5=h1(i,5.);
  if(gemi){ float L=uSA.x,ts=uSB.x,LT=uSB.z,yn=r4<.5?-1.:1.,sira=i/uSD.x,SU=uSD.y; // uSD: parçacık sayısı, deniz yüzü, gövdenin suyu kestiği yer (boyuna), dökülen su miktarı
    vS=sira<.56?1.:sira<.80?2.:3.;
    if(sira<.56){ // perde: karinadan ve bordadan boşalan su, serbest düşer
      float om=1.05+.75*r3,j=floor(r2+t/om),a=fract(r2+t/om)*om,g1=h1(i,7.+j),g2=h1(i,9.+j),w=L*(.05+.93*g1),nw=w/L*2.-1.,hb=4.9*(1.-pow(abs(nw),3.5)); if(t<a){ gl_Position=vec4(0,0,-2,1); return; } float e=gemiE(w,0.,ts,LT); seritNokta(e,0,C,T,U,mu); vec3 S=cross(T,U); float yl=mix(-2.1,1.5,g2*g2); P=C+(U*(yl-uSA.w)+S*yn*hb*mix(.35,1.,smoothstep(-2.3,-.2,yl)))*mu; float yuks=P.y-SU,cik=smoothstep(.6,3.2,yuks); P+=S*yn*(.35+1.3*r3)*a; P.y-=.9*a+5.4*a*a; if(P.y<SU-.1||cik<=0.){ gl_Position=vec4(0,0,-2,1); return; }
      Y=normalize(vec3(0,-1,0)*(1.+6.*a)+S*yn*(.35+1.3*r3)); en=(.10+.42*r5*r5)*(1.+.8*a); by=.35+2.3*a; vA=(.20+.42*r4)*cik*uSD.w*smoothstep(0.,.10,a)*(1.-smoothstep(.55,1.,a/om))*(1.-smoothstep(LT*.55,LT*.8,e)); }
    else if(sira<.80){ // gövdenin suyu yardığı yer: köpük ve serpinti
      float om=.60+.70*r3,j=floor(r2+t/om),a=fract(r2+t/om)*om,g1=h1(i,7.+j),g2=h1(i,9.+j),wk=clamp(uSD.z,0.,L); if(t<a||uSD.z<=.5){ gl_Position=vec4(0,0,-2,1); return; } float w=wk*(g1<.45?1.-.12*g2:g2); seritNokta(w,0,C,T,U,mu); vec3 S=cross(T,U); S.y=0.; S=normalize(S+1e-4); P=C+S*yn*(3.2+2.6*r5); P.y=SU; vec3 v=S*yn*(1.5+5.*r3)+T*(g2-.5)*3.+vec3(0.,3.5+7.5*r1*r1,0.); P+=v*a; P.y+=-4.9*a*a; if(P.y<SU-.4){ gl_Position=vec4(0,0,-2,1); return; } Y=normalize(v-vec3(0,9.8*a,0)); en=.22+.55*r5; by=.5+.10*length(v)+.8*a; vA=(.26+.40*r4)*smoothstep(0.,.10,a)*(1.-smoothstep(.4,1.,a/om))*smoothstep(.02,.14,ts)*(1.-smoothstep(.80,1.,ts)); }
    else { float w=L*(r1*1.08-.02),b=gemiBas(w,0.)-.10+.05*r2,x=(ts-b)/(.34+.22*r3); if(x<=0.||x>=1.){ gl_Position=vec4(0,0,-2,1); return; } float e=w+(LT-w)*pow(x,1.9); seritNokta(e,0,C,T,U,mu); vec3 S=cross(T,U); float kk=sin(3.1416*min(1.,x*1.1));
      P=C+S*(yn*(4.4+6.*r5*r5+R*.35*kk)*mix(1.,mu,.8))+U*((-3.6-R*.25*kk*r2)*mix(1.,mu,.8)); P.y=mix(max(P.y-2.,SU),P.y,smoothstep(.02,.4,x)); Y=normalize(T+vec3(0,.4*(r2-.3),0)); en=(.10+.34*r3*r3)*mix(1.,mu,.4); by=1.2+(3.+7.*r2)*x; vA=(.12+.22*r4)*smoothstep(0.,.10,x)*(1.-smoothstep(.70,1.,x)); } }
  else { // kıvılcım: tekerlek dibinden, rayın üstünden
    float b=r1*D*.82,y=t-b,om=.28+.5*r2; if(y<=0.||y>=om){ gl_Position=vec4(0,0,-2,1); return; } float w=uSA.x*clamp((r3<.5?.37:.63)+.02*(r4-.5),0.,1.),bb=b/D; float e=seritE(w,bb,uSB.z); if(bb>seritBas(w)+.12){ gl_Position=vec4(0,0,-2,1); return; } seritNokta(e,0,C,T,U,mu); vec3 S=cross(T,U); vec3 v=(T*(.5-1.8*r2)*2.6+S*((r5-.5)*3.4)+vec3(0,1.2+3.2*r4,0))*sqrt(max(R,.5)); P=C-U*(uSA.w-.06)+S*((r4<.5?-.5:.5))+v*y-vec3(0,4.9*y*y,0); vec3 vv=v-vec3(0,9.8*y,0); P.y=max(P.y,.05); vec3 g=uDelik.xyz-P; float dg=length(g); P+=g*min(.7,pow(1.5*R/dg,2.)*y); Y=normalize(vv); en=.011+.012*r5; by=.05+.022*length(vv); vA=(1.-y/om); vR=mix(vec3(1.,.36,.08),vec3(1.,.78,.42),vA)*(14.+22.*r2); }
  vec3 V=normalize(uKam.xyz-P); vec3 X=normalize(cross(Y,V)); vec3 W=P+X*(q.x*en)+Y*(q.y*by); vQ=q; vB=r3; vUz=length(W-uKam.xyz); gl_Position=uGI0*vec4(W,1.); }`;
const PAR_FS = `#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vQ;in vec3 vR;in float vA,vUz,vB;flat in float vS;uniform sampler2D uDer;out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy*uEkran.zw; vec3 pk=pikselYon(uv); float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(normalize(pk),-vec3(uG[0][2],uG[1][2],uG[2][2]))); if(z<vUz) discard;
  if(vS<.5){ float a=vA*(1.-vQ.x*vQ.x)*(1.-smoothstep(.3,1.,abs(vQ.y))); o=vec4(vR*a,a*.35); return; }
  float rr=(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y),n,a; vec2 q=vQ+vec2(vB*41.,vB*17.); if(vS>1.5&&vS<2.5){ n=gur(q*4.)*.45+gur(q*11.)*.55; a=vA*smoothstep(.40,.62,n+.30*rr-.14)*min(1.,rr*2.2); } else { n=gur(q*vec2(4.2,1.3))*.55+gur(q*vec2(11.,3.6))*.45; a=vA*rr*smoothstep(.36,.62,n+.04); }
  float g=max(0.,dot(normalize(pk),uGunes.xyz)); vec3 L=uGunesI.rgb*(.035+.30*pow(g,6.))+shIsik(uSH,vec3(0,1,0))*1.15; o=vec4(L*vec3(.86,.95,1.)*a,a); }`;
// ortak programlar ve çizim
export function seritKur(Mo) {
  if (Mo.serit) return Mo.serit; const G = Mo.G, gl = G.gl, D = Mo.D, W = (o) => { // katı gölgelendiricinin yutma çağrısı şerit akışıyla değişir
    if (o.tanim?.KUP) return null; const a = 'yut(p,n,cc,ee,z,tur,o,uZaman.x,uDelik,uDisk.xyz,isi,yok);', b = 'yut(pE,nE,cE,eE,z,tur,o,uZaman.y,uDelikE,uDisk.xyz,i2,y2);'; if (!o.vs.includes(a) || !o.vs.includes(b)) throw new Error('şerit: katı gölgelendirici değişmiş');
    return G.program({ ...o, ad: 'şerit ' + o.ad, vs: o.vs.replace('void main(){', () => SERIT + '\nvoid main(){').replace(a, () => '{ vec3 mk=uSC.x>.5&&isima>0.?vec3(y.x,y.y<1.5?1.:y.y<4.2?4.1:y.y<6.7?5.5:8.5,0.):m; seritYut(p,n,y,mk,nY,z,tur,0,isi,yok); isima=uSC.x>.5?(isima>0.?isima*gSon:uSC.w):isima*uSC.w; }').replace(b, () => 'seritYut(pE,nE,y,uSC.x>.5&&isima>0.?vec3(y.x,y.y<1.5?1.:y.y<4.2?4.1:y.y<6.7?5.5:8.5,0.):m,nY,z,tur,1,i2,y2);') }); };
  const P = katiKur({ program: W }), PP = G.program({ ad: 'şerit parçacık', vs: PAR_VS, fs: PAR_FS }); delete P.kup; const idler = new Map();
  const idAl = (N) => { let b = idler.get(N.i); if (!b) { b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Uint32Array([N.i]), gl.STATIC_DRAW); idler.set(N.i, b); } return b; };
  const ciz = (Pr, N, lod, grup) => { const E = N.E, g = E.lodlar[Math.min(lod, E.lodlar.length - 1)][grup]; if (!g || !g.say) return; G.vao(E.vao); gl.bindBuffer(gl.ARRAY_BUFFER, idAl(N)); gl.vertexAttribIPointer(7, 1, gl.UNSIGNED_INT, 0, 0); gl.uniform3fv(Pr.u.uKutuMin.konum, E.kutuMin); gl.uniform3fv(Pr.u.uKutuBoy.konum, E.kutuBoy); gl.drawElementsInstanced(gl.TRIANGLES, g.say, gl.UNSIGNED_INT, g.bas * 4, 1); D.ucgen += g.say / 3; D.cizim++; };
  // etkin olaylar: { u: uniformlar, N: [nesneler], lod }
  const S = { L: [], programlar: [...Object.values(P), PP].filter(Boolean) };
  S.golge = (c, i) => { if (!S.L.length) return; gl.disable(gl.CULL_FACE); for (const o of S.L) { if (Math.hypot(o.k[0] - o.H[0], 0, o.k[2] - o.H[2]) > c.r * 6) continue; G.ata(P.golge, { ...Mo.ortak, ...o.u, uCizM: c.cm }); ciz(P.golge, o.N[0], i ? 1 : 0, 'kati'); } };
  S.gtampon = () => { if (!S.L.length) return; gl.disable(gl.CULL_FACE); for (const o of S.L) { G.ata(P.g, { ...Mo.ortak, ...o.u, uSil: [0, 0, 0, 0] }); for (const N of o.N) if (!N.sonuk) ciz(P.g, N, 0, 'kati'); } };
  S.cam = (cu) => { if (!P.cam) return; gl.disable(gl.CULL_FACE); for (const o of S.L) { G.ata(P.cam, { ...Mo.ortak, ...o.u, uSahneKopya: cu.sahneKopya, uDerinlik: cu.derinlik, uKup: cu.kup, uSahneB: [5, cu.kup.w, cu.kup.seviye - 1, 1] }); ciz(P.cam, o.N[0], 0, 'cam'); } };
  S.parcacik = (h) => { if (!S.L.length) return; G.bagla(h); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); for (const o of S.L) { G.ata(PP, { ...o.u, uDer: Mo.H_.dokular.der }); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.say); } gl.disable(gl.BLEND); };
  // tek katman yeter: ilk kuran eklenti taşır. cam kancası yalnız olay sürerken görünür (boşuna sahne kopyası olmasın)
  const K = S.katman = { golge: (m, k, i, c) => S.golge(c, i), gtampon: () => S.gtampon(), parcacik: (m, k, h) => S.parcacik(h) }, camF = (m, k, cu) => S.cam(cu); S.hazirla = () => { if (S.L.length && !K.cam) K.cam = camF; else if (!S.L.length && K.cam) delete K.cam; };
  S.ekle = (ad, o) => { S.L = S.L.filter(x => x.ad !== ad); if (o) S.L.push({ ...o, ad }); S.hazirla(); };
  K.ad = 'şerit'; Mo.katmanlar.push(K); return Mo.serit = S;
}
export const diskEkseni = (goz, k) => { const d = M.birim(M.cikar(k, goz)), h = Math.hypot(d[0], d[2]) || 1e-6, t = Math.atan2(-d[1], h) - Math.PI / 18, y = [d[0] / h * sin(t), kos(t), d[2] / h * sin(t)]; return M.birim(M.qDondur(M.qEksen(d, -.21), y)); }; // kamera.js ile aynı
// Olay kaydı. o: { T, D, K, R, konum, donme, hiz:[x,y,z], L, xc, y0, tur }
export function olayAc(o) {
  const c = M.qDondur(o.donme, [1, 0, 0]), m = M.topla(o.konum, M.qDondur(o.donme, [o.xc, 0, 0])), h = M.cikar(o.K, m); o.s = M.nokta(c, h) >= (o.onden || 0) ? 1 : -1; let a = M.carp(c, o.s); a[1] = 0; o.a0 = a = M.birim(a);
  let f = Math.atan2(h[2], h[0]) - Math.atan2(a[2], a[0]); f = Math.atan2(sin(f), kos(f)); for (const k of [.8 * f, .4 * f, 0, .8 * f + .3, .8 * f - .3, .8 * f + .6, .8 * f - .6, .8 * f]) { o.don = M.sinir(k, -o.enDon, o.enDon); const g = Math.atan2(a[2], a[0]) + o.don; o.a = [kos(g), 0, sin(g)]; o.H = M.ekle(m, o.a, o.L / 2 + o.ara * o.R); o.H[1] = o.K[1]; if (!o.uygun || o.uygun(o.H)) break; } // burun deliğe döner (uygun: delik suda kalsın)
  o.yan = o.yan || 1; return o; }
// taşıtın duruşu: deliğe doğru kayar, burnu kalkar, sarsılır
// Vapurun duruşu: önce direnir (titrer, kıçı suya gömülür, burnu kalkar), sonra bütün gövde sudan kopar ve deliğe kayar. dn: deniz yüzü
function gemiPoz(o, T) {
  const t = Math.max(0, T - o.T), x = M.sinir(t / o.D, 0, 1), th = .5, kay = o.cek * o.L * Math.pow(x, 2.1), r = yum(0, .16, x), sars = o.sar * r * (1 - .6 * yum(.45, .9, x)), yy = M.qDondur(o.donme, [0, 0, 1]), v = o.hiz || [0, 0, 0], e = th * (1 - Math.exp(-t / th));
  const kalk = o.kalk * (.78 * yum(.01, .33, x) + .22 * yum(.30, .62, x) + .07 * Math.exp(-t * 2.2) * sin(t * 8)) + sars * .45 * sin(t * 12.7), yat = -o.yan * o.yatik * yum(.03, .42, x) + sars * (sin(t * 9.3) * .5 + sin(t * 15.1 + 1) * .3), yuk = o.yuk * yum(.02, .38, x) + o.yuk2 * yum(.44, .95, x);
  const q = M.qCarp(M.qEksen([0, 1, 0], -o.don * yum(0, .36, x)), M.qCarp(M.qEksen(yy, kalk * o.s), M.qCarp(M.qEksen(o.a0, yat), o.donme))), mr = [o.xc, o.y0, 0], m0 = M.topla(o.konum, M.qDondur(o.donme, mr)), m = [m0[0] + v[0] * e + o.a[0] * kay, m0[1] + yuk, m0[2] + v[2] * e + o.a[2] * kay];
  return { konum: M.cikar(m, M.qDondur(q, mr)), donme: q, m, a: M.carp(M.qDondur(q, [1, 0, 0]), o.s), y: M.qDondur(q, [0, 1, 0]) };
}
// Vapurun yolu: güverte ekseninden çıkar, deliğin ÜSTÜNDEN ve önünden aşıp arkasına sarılır. Yörünge düzlemi kameraya açıktır (yalnız olay kaydından gelir); katlar dışa doğru yelpazelenir
function gemiYol(o, T, H, R) {
  const p = gemiPoz(o, T), x = M.sinir((T - o.T) / o.D, 0, 1), L = o.L, al = o.acik, n = M.carp([o.f[0] * sin(al), kos(al), o.f[2] * sin(al)], -o.yan), Q = M.ekle(p.m, p.a, -L / 2), sb = L * (.04 + .50 * yum(.12, .70, x)), B = M.ekle(Q, p.a, L - sb), dB = M.cikar(B, H); let u0 = M.ekle(dB, n, -M.nokta(dB, n)); const l0 = Math.hypot(...u0) || 1; u0 = M.carp(u0, 1 / l0);
  const t0 = M.capraz(n, u0), r1 = M.sinir(.85 * l0, 1.6 * R, 1.9 * R), be = o.be || 1.2, eg = .235, yer = (f, r) => M.topla(H, M.topla(M.carp(u0, r * kos(f)), M.carp(t0, r * sin(f)))), E = yer(be, r1), uE = M.topla(M.carp(u0, kos(be)), M.carp(t0, sin(be))), dE = M.birim(M.topla(M.carp(M.capraz(n, uE), .97), M.carp(uE, -eg))), mE = Math.hypot(...M.cikar(E, B)), P = [], ince = Math.min(1, .55 * R / o.yari);
  const ekle = (k, w, mu) => P.push({ k, w, mu }); ekle(Q, 0, 1); for (let i = 1; i < 6; i++) ekle(M.karis(Q, B, i / 6), 0, 1); for (let i = 0; i <= 22; i++) { const t = i / 22, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2; ekle([0, 1, 2].map(k => a * B[k] + b * mE * p.a[k] + c * E[k] + d * mE * dE[k]), yum(.05, .95, t), M.lerp(1, ince, yum(.1, 1, t))); }
  const son = Math.log(r1 / (.80 * R)) / eg; for (let i = 1; i <= 34; i++) { const k = i / 34, f = son * k; ekle(yer(be + f, r1 * Math.exp(-eg * f)), 1, ince * M.lerp(1, .22, Math.pow(k, 1.1))); }
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(...M.cikar(P[i].k, P[i - 1].k))); const LT = S[S.length - 1], K = new Float32Array(SN * 4), U = new Float32Array(SN * 4); let j = 0;
  for (let i = 0; i < SN; i++) { const s = LT * i / (SN - 1); while (j < P.length - 2 && S[j + 1] < s) j++; const t = M.sinir((s - S[j]) / (S[j + 1] - S[j] || 1), 0, 1), a = P[j], b = P[j + 1], k = M.karis(a.k, b.k, t); K.set([...k, M.lerp(a.mu, b.mu, t)], i * 4); const w = M.lerp(a.w, b.w, t), dis = M.birim(M.cikar(k, H)); U.set([...M.birim(M.karis(p.y, dis, w)), 0], i * 4); }
  // gövdenin suyu kestiği yer: omurga çizgisinin deniz yüzüne indiği boyuna konum (gövde sudan koptuysa 0)
  const y0 = Q[1] - 2.2 * p.y[1], eg2 = Math.max(p.a[1], .02), wk = M.sinir((o.dn - y0) / eg2, 0, L); return { K, U, LT, T, wk };
}
export function olayPoz(o, T) {
  if (o.tur) return gemiPoz(o, T);
  const t = Math.max(0, T - o.T), x = t / o.D, th = .5, kay = o.cek * o.L * Math.pow(M.sinir(x, 0, 1), 1.8), r = yum(0, .25, x), q0 = o.donme, yy = M.qDondur(o.donme, [0, 0, 1]);
  const yat = o.sar * r * (sin(t * 9.3) * .5 + sin(t * 15.1 + 1) * .3), kalk = o.kalk * yum(0, .5, x) + o.sar * .35 * r * sin(t * 12.7), q = M.qCarp(M.qEksen([0, 1, 0], -o.don * yum(0, .42, x)), M.qCarp(M.qEksen(yy, kalk * o.s), M.qCarp(M.qEksen(o.a0, yat), q0))), v = o.hiz || [0, 0, 0], e = th * (1 - Math.exp(-t / th));
  const mr = [o.xc, o.y0, 0], m0 = M.topla(o.konum, M.qDondur(o.donme, mr)), m = [m0[0] + v[0] * e + o.a[0] * kay, m0[1] + (o.yuk || 0) * yum(.1, .7, x), m0[2] + v[2] * e + o.a[2] * kay]; return { konum: M.cikar(m, M.qDondur(q, mr)), donme: q, m, a: M.carp(M.qDondur(q, [1, 0, 0]), o.s), y: M.qDondur(q, [0, 1, 0]) };
}
export function olayYol(o, T, H, R, n) { // -> { K, U, LT }
  if (o.tur) return gemiYol(o, T, H, R);
  const p = olayPoz(o, T), x = M.sinir((T - o.T) / o.D, 0, 1), L = o.L, Q = M.ekle(p.m, p.a, -L / 2), sb = L * (.06 + .50 * yum(0, .62, x)), B = M.ekle(Q, p.a, L - sb), dB = M.cikar(B, H); let u0 = M.ekle(dB, n, -M.nokta(dB, n)); const l0 = Math.hypot(...u0) || 1; u0 = M.carp(u0, 1 / l0); const t0 = M.capraz(n, u0), r1 = Math.min(1.95 * R, .72 * l0), be = .95, eg = M.lerp(.24, .56, M.sinir((R / L - .18) / .2, 0, 1));
  const yer = (f, r) => M.topla(H, M.topla(M.carp(u0, r * kos(f)), M.carp(t0, r * sin(f)))), E = yer(be, r1), uE = M.topla(M.carp(u0, kos(be)), M.carp(t0, sin(be))), tE = M.capraz(n, uE), dE = M.birim(M.topla(M.carp(tE, .97), M.carp(uE, -eg))), mE = Math.hypot(...M.cikar(E, B)), mB = Math.min(mE * 1.05, mE), P = [], ince = Math.min(1, .40 * R / o.yari);
  const ekle = (k, w, mu) => P.push({ k, w, mu }); ekle(Q, 0, 1); for (let i = 1; i < 6; i++) ekle(M.karis(Q, B, i / 6), 0, 1); for (let i = 0; i <= 22; i++) { const t = i / 22, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2; ekle([0, 1, 2].map(k => a * B[k] + b * mB * p.a[k] + c * E[k] + d * mE * dE[k]), yum(.1, .95, t), M.lerp(1, ince, yum(0, .9, t))); }
  const son = Math.log(r1 / (.80 * R)) / eg; for (let i = 1; i <= 34; i++) { const k = i / 34, f = son * k; ekle(yer(be + f, r1 * Math.exp(-eg * f)), 1, ince * M.lerp(1, .22, Math.pow(k, .8))); }
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(...M.cikar(P[i].k, P[i - 1].k))); const LT = S[S.length - 1], K = new Float32Array(SN * 4), U = new Float32Array(SN * 4); let j = 0;
  for (let i = 0; i < SN; i++) { const s = LT * i / (SN - 1); while (j < P.length - 2 && S[j + 1] < s) j++; const t = M.sinir((s - S[j]) / (S[j + 1] - S[j] || 1), 0, 1), a = P[j], b = P[j + 1]; K.set([...M.karis(a.k, b.k, t), M.lerp(a.mu, b.mu, t)], i * 4); const w = M.lerp(a.w, b.w, t); U.set([...M.birim(M.karis(p.y, n, w)), 0], i * 4); }
  return { K, U, LT, T };
}
// her karede: uniformlar (şimdiki ve önceki kare)
export function olayUniform(o, T, Te, d, n) {
  const Y = olayYol(o, T, d.k, d.R, n), e = o._e && Math.abs(o._e.T - Te) < 1e-6 ? o._e : Y; const K = new Float32Array(SN * 8), U = new Float32Array(SN * 8); K.set(Y.K); K.set(e.K, SN * 4); U.set(Y.U); U.set(e.U, SN * 4); o._e = Y; const tit = o.tur ? (o.dolgu || 0) * yum(0, .16, (T - o.T) / o.D) : 3.2 * (.35 + .65 * Math.max(0, Math.sign(sin((T - o.T) * 41) + .45 * sin((T - o.T) * 97)))) * (1 - yum(.5, .9, (T - o.T) / o.D));
  return { uSK: K, uSU: U, uSA: [o.L, o.s, o.xc, o.y0], uSB: [(T - o.T) / o.D, (e.T - o.T) / o.D, Y.LT, e.LT], uSC: [o.tur && o.yan > 0 ? 2 : o.tur, d.R, o.D, tit], uSD: o.tur ? [o.say || 240, o.dn, Y.wk, 1 - .75 * yum(.55, 1, (T - o.T) / o.D)] : [0, 0, 0, 0] };
}
// olay kamerası: taşıt eksenine yandan, delik üçte birde, taşıt öbür yanda. az: eksene dik bakıştan deliğin arkasına doğru kayma (rad)
export function olayKamera(o, T, kam, d, { uz, goz, fov, az = 0, kay, bak, gir = .5, cik = .5 }, oran = 16 / 9) {
  const t = T - o.T; if (t <= 0 || t > o.D + cik * 1.8) return null; const r = M.carp(o.a, -1), y = o.yan, f0 = [r[2] * y, 0, -r[0] * y], f = [f0[0] * kos(az) + r[0] * sin(az), 0, f0[2] * kos(az) + r[2] * sin(az)], b = oran < 1 ? 1.9 : 1, x = M.sinir(t / o.D, 0, 1);
  const k0 = Math.min(1, 2.2 * o.R / (Math.hypot(d.k[0] - o.H[0], d.k[2] - o.H[2]) || 1)), H = [o.H[0] + (d.k[0] - o.H[0]) * k0, d.k[1], o.H[2] + (d.k[2] - o.H[2]) * k0], ky = kay * (1 - .45 * yum(.45, 1, x)), c = [H[0] + r[0] * ky, bak, H[2] + r[2] * ky], u = uz * b * (1 - .10 * x) * Math.max(1, d.R / (1.5 * o.R)), g = [c[0] - f[0] * u, goz * b, c[2] - f[2] * u];
  const ac = Math.atan2(g[2] - d.k[2], g[0] - d.k[0]) - Math.atan2(kam.goz[2] - d.k[2], kam.goz[0] - d.k[0]), uz2 = 1 + .8 * yum(.9, 2.3, Math.abs(Math.atan2(Math.sin(ac), Math.cos(ac)))), w = yum(0, gir * uz2, t) * (1 - yum(o.D * .85, o.D * .85 + cik * uz2, t)); if (w <= 0) return null; /* büyük dönüşte geçiş uzar: göz savrulmaz */
  return kameraGecis(kam, d, { goz: g, hedef: c, fov, yakin: uz * .02, diskK: .6, don: o.donK || 0 }, w);
}
// olay süresince deliği taşıtın burnunun önünde tutar (S.engel zincirine)
export function olayTut(o, T, Dz, once) { const t = T - o.T; if (t < 0) return;
  { const x = t / o.D, f = Math.fround; if (x < .97) { const tavan = o.R * (1.10 + .34 * yum(.45, .97, x)); if (Dz[7] > tavan) { o.artan = Math.min(o.enArtan || 1.9, (o.artan || 1) * Dz[7] / tavan); Dz[7] = f(tavan); } } else if (o.artan > 1) { Dz[7] = f(Dz[7] * o.artan); o.artan = 1; } } // gösteri sürerken delik boyunu korur; biriken büyüme sonunda gelir
  if (t > o.D) return; const w = yum(0, .22, t) * (1 - yum(.84, 1, t / o.D)); if (w <= 0) return; const R = Dz[3], dx = o.H[0] - once[0], dz = o.H[2] - once[2], u = Math.hypot(dx, dz) || 1, v = Math.min(o.itHiz * R, u * 4.2), vx = dx / u * v, vz = dz / u * v, f = Math.fround; Dz[4] = f(Dz[4] + (vx - Dz[4]) * w); Dz[6] = f(Dz[6] + (vz - Dz[6]) * w); Dz[0] = f(Dz[0] + (once[0] + vx / 60 - Dz[0]) * w); Dz[2] = f(Dz[2] + (once[2] + vz / 60 - Dz[2]) * w); }
