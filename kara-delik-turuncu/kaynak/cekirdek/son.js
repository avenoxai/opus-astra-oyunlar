// Son işlemler: TAA, hareket bulanıklığı, alan derinliği, parıltı, ton eşleme ve renk.
export const TAA_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; out vec4 o; uniform sampler2D uSimdi,uGecmis,uHiz,uDer; uniform float uIlk;
vec3 yk(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0,-.5)),dot(c,vec3(-.25,.5,-.25)));} vec3 ky(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 ton(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));} vec3 tonT(vec3 c){return c/max(1e-4,1.-max(c.r,max(c.g,c.b)));}
vec4 kat(sampler2D t,vec2 uv){ vec2 b=vec2(textureSize(t,0)),p=uv*b,q=floor(p-.5)+.5,f=p-q; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2; vec2 t0=(q-1.)/b,t3=(q+2.)/b,t12=(q+w2/w12)/b;
  vec4 r=textureLod(t,vec2(t12.x,t0.y),0.)*w12.x*w0.y+textureLod(t,vec2(t0.x,t12.y),0.)*w0.x*w12.y+textureLod(t,t12,0.)*w12.x*w12.y+textureLod(t,vec2(t3.x,t12.y),0.)*w3.x*w12.y+textureLod(t,vec2(t12.x,t3.y),0.)*w12.x*w3.y; return r/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),B=ivec2(uEkran.xy)-1; vec4 c0=texelFetch(uSimdi,p,0); vec3 m1=vec3(0),m2=vec3(0),mn=vec3(1e9),mx=vec3(-1e9),kes=vec3(0); float kw=0.,ez=-1.; ivec2 ep=p;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 q=clamp(p+ivec2(i,j),ivec2(0),B); vec3 c=yk(ton(max(texelFetch(uSimdi,q,0).rgb,0.))); m1+=c; m2+=c*c; mn=min(mn,c); mx=max(mx,c); float w=exp(-1.9*float(i*i+j*j)*.5); kes+=c*w; kw+=w; float d=texelFetch(uDer,q,0).r;
#ifndef TERS_Z
  d=1.-d;
#endif
  if(d>ez){ez=d;ep=q;} }
  vec2 h=texelFetch(uHiz,ep,0).xy; if(ez<=0.){ vec3 y=pikselYon(vUv); vec4 a=uGI0*vec4(uKam.xyz+y*1e5,1.),b=uGIe*vec4(uKam.xyz+y*1e5,1.); h=(a.xy/a.w-b.xy/b.w)*.5; }
  vec2 u2=vUv-h; vec3 sim=kes/kw; if(uIlk>.5||u2.x<0.||u2.y<0.||u2.x>1.||u2.y>1.){ o=vec4(tonT(ky(sim)),c0.a); return; }
  m1/=9.; m2/=9.; vec3 s=sqrt(max(m2-m1*m1,0.)); float hz=length(h*uEkran.xy); float gam=mix(1.25,.85,clamp(hz*.05,0.,1.)); vec3 lo=max(mn,m1-gam*s),hi=min(mx,m1+gam*s);
  vec3 g=yk(ton(max(kat(uGecmis,u2).rgb,0.))); vec3 mer=(lo+hi)*.5,yar=(hi-lo)*.5+1e-4,f=g-mer; vec3 bf=abs(f/yar); float t=max(bf.x,max(bf.y,bf.z)); if(t>1.) g=mer+f/t;
  float a=mix(.075,.22,clamp(hz*.03,0.,1.)); a=mix(a,.35,clamp((t-1.)*.15,0.,.6)); o=vec4(tonT(ky(mix(g,sim,a))),c0.a);
}`;

export const HIZ_KARO_FS = `in vec2 vUv; out vec2 o; uniform sampler2D uHiz; uniform ivec2 uAdim; void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*uAdim; vec2 m=vec2(0); float l=0.; for(int j=0;j<uAdim.y;j+=2) for(int i=0;i<uAdim.x;i+=2){ vec2 h=texelFetch(uHiz,min(b+ivec2(i,j),textureSize(uHiz,0)-1),0).xy; float k=dot(h,h); if(k>l){l=k;m=h;} } o=m; }`;
export const HIZ_KOMSU_FS = `out vec2 o; uniform sampler2D uHiz; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),b=textureSize(uHiz,0)-1; vec2 m=vec2(0); float l=-1.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 h=texelFetch(uHiz,clamp(p+ivec2(i,j),ivec2(0),b),0).xy; float k=dot(h,h); if(k>l){l=k;m=h;} } o=m; }`;
export const HAREKET_FS = /* glsl */`
#include <Kare>
#include <ortak>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne,uHiz,uKaro; uniform float uGuc;
void main(){ vec4 c=textureLod(uSahne,vUv,0.); float n=ign(gl_FragCoord.xy,0.); vec2 v=textureLod(uKaro,vUv+(vec2(n,fract(n*7.13))-.5)*uEkran.zw*16.,0.).xy*uGuc; float L=length(v*uEkran.xy); if(L<1.){o=c;return;} float en=20.; if(L>en) v*=en/L; L=min(L,en);
  vec2 v0=textureLod(uHiz,vUv,0.).xy*uGuc; float l0=length(v0*uEkran.xy),z0=c.a; float w=1./max(l0,1.); vec3 s=c.rgb*w; const int K=HB_ORNEK;
  for(int i=0;i<K;i++){ float t=mix(-1.,1.,(float(i)+n)/float(K))*.5; vec2 u=vUv+v*t; vec4 q=textureLod(uSahne,u,0.); float lq=length(textureLod(uHiz,u,0.).xy*uGuc*uEkran.xy),ds=abs(t)*L; float on=clamp(1.-(q.a-z0)/(z0*.05+1e-4),0.,1.),ar=clamp(1.-(z0-q.a)/(z0*.05+1e-4),0.,1.); float a=on*clamp(1.-ds/max(lq,.5)*.5,0.,1.)*step(ds,lq)+ar*clamp(1.-ds/max(l0,.5)*.5,0.,1.)*step(ds,l0)+(1.-smoothstep(.95*lq,1.05*lq+.01,ds))*(1.-smoothstep(.95*l0,1.05*l0+.01,ds))*2.; s+=q.rgb*a; w+=a; }
  o=vec4(s/w,c.a); }`;

// Alan derinliği: yarı çözünürlük; a = işaretli bulanıklık yarıçapı (yarı piksel; eksi: önde)
export const BULANIK_AYIR_FS = /* glsl */`
#include <Kare>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne; uniform vec4 uOdak; // x: odak uzaklığı m, y: güç (yarı piksel), z: en çok
float yc(float z){ float k=1.-uOdak.x/max(z,1e-4); k=k>0.?max(0.,k-uOdak.w)/(1.-uOdak.w):min(0.,k+uOdak.w*1.4); return clamp(k*uOdak.y,-uOdak.z*.6,uOdak.z); }
void main(){ vec2 e=uEkran.zw; vec3 s=vec3(0); float w=0.,c=0.,mn=1e9; for(int j=0;j<2;j++) for(int i=0;i<2;i++){ vec4 q=textureLod(uSahne,vUv+(vec2(i,j)-.5)*e,0.); float z=q.a<=0.?1e6:q.a; float k=yc(z); float a=1./(1.+max(q.r,max(q.g,q.b))*.15); s+=q.rgb*a; w+=a; c+=k*.25; mn=min(mn,k); } o=vec4(s/w,mn<-1.?mn:c); }`;
export const BULANIK_TOPLA_FS = /* glsl */`
#include <Kare>
#include <ortak>
in vec2 vUv; layout(location=0) out vec4 o; uniform sampler2D uYari; uniform float uEnCok;
void main(){ vec2 e=1./vec2(textureSize(uYari,0)); vec4 c0=textureLod(uYari,vUv,0.); float k0=c0.a,n=ign(gl_FragCoord.xy,0.)*6.2831853; vec3 s=c0.rgb; float w=1.,on=max(0.,-k0)/uEnCok; const int K=DOF_ORNEK;
  for(int i=0;i<K;i++){ float r=sqrt((float(i)+.7)/float(K)),a=float(i)*2.39996323+n; vec2 y=vec2(cos(a),sin(a))*r*uEnCok; vec4 q=textureLod(uYari,vUv+y*e,0.); float ds=r*uEnCok; float kq=q.a<0.?-q.a:min(q.a,max(k0,0.)*1.0+.0); float g=smoothstep(ds-1.2,ds+1.2,kq); s+=q.rgb*g; w+=g; on+=q.a<-1.?g/float(K)*2.2:0.; }
  o=vec4(s/w,k0<0.?-max(on,-k0/uEnCok):k0>1.?max(k0/uEnCok,on):on>0.02?-on:k0/uEnCok); }`;
export const BULANIK_DOLGU_FS = /* glsl */`
in vec2 vUv; out vec4 o; uniform sampler2D uYari; uniform float uEnCok; void main(){ vec2 e=1./vec2(textureSize(uYari,0)); vec4 c=textureLod(uYari,vUv,0.); float r=clamp(abs(c.a)*uEnCok*.16,0.,2.2); vec4 s=c; float w=1.; for(int i=0;i<12;i++){ float a=float(i)*2.39996323,q=sqrt((float(i)+.5)/12.)*r; vec4 t=textureLod(uYari,vUv+vec2(cos(a),sin(a))*q*e,0.); float g=1.-step(.12,abs(abs(t.a)-abs(c.a))); s+=t*g; w+=g; } o=vec4(s.rgb/w,c.a); }`;

// Göz uyumu: ağırlıklı log ortalama -> hedef pozlama çarpanı, zamanla yumuşar (parlağa çabuk, karanlığa yavaş)
export const GOZ_FS = /* glsl */`
out vec4 o; uniform sampler2D uK,uOnce; uniform vec4 uGoz; uniform vec2 uGozEn; // hedef, pozlama, güç, dt (eksi: hemen)
void main(){ ivec2 b=textureSize(uK,0); float t=0.,q=0.; for(int j=0;j<b.y&&j<24;j++) for(int i=0;i<b.x&&i<24;i++){ vec2 u=(vec2(i,j)+.5)/vec2(b)-vec2(.5,.42); float g=exp(-(u.x*u.x*5.+u.y*u.y*9.)),l=dot(texelFetch(uK,ivec2(i,j),0).rgb,vec3(.2126,.7152,.0722)); if(l<.0015) continue; t+=g*log(l); q+=g; }
  float once=texelFetch(uOnce,ivec2(0),0).r; if(q<=0.){ o=vec4(max(once,.01)); return; } float he=clamp(pow(uGoz.x/(exp(t/q)*uGoz.y),uGoz.z),uGozEn.x,uGozEn.y); if(uGoz.w<0.||once<=0.){ o=vec4(he); return; } o=vec4(once*pow(he/once,1.-exp(-uGoz.w*(he<once?3.2:1.7)))); }`;
// Net görüntü ile bulanık katı birleştirir; alfadaki uzaklık korunur
export const DOF_KAT_FS = /* glsl */`
#include <Kare>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne,uBulanik,uYariK; uniform vec4 uOdak;
void main(){ vec4 s=textureLod(uSahne,vUv,0.),b=textureLod(uBulanik,vUv,0.); vec2 e=uEkran.zw; float k=(textureLod(uYariK,vUv+e*vec2(.7,.3),0.).a+textureLod(uYariK,vUv+e*vec2(-.3,.7),0.).a+textureLod(uYariK,vUv+e*vec2(-.7,-.3),0.).a+textureLod(uYariK,vUv+e*vec2(.3,-.7),0.).a)*.5; float m=max(smoothstep(.8,2.6,k),b.a<0.?smoothstep(.02,.18,-b.a):0.); o=vec4(mix(s.rgb,b.rgb,m),s.a); }`;

export const PARILTI_IN_FS = `in vec2 vUv; out vec3 o; uniform sampler2D uK; uniform float uIlk; vec3 t(vec2 u){return min(textureLod(uK,u,0.).rgb,vec3(600.));} float kw(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b))*uIlk);} void main(){ vec2 e=1./vec2(textureSize(uK,0)); vec3 a=t(vUv+e*vec2(-2,2)),b=t(vUv+e*vec2(0,2)),c=t(vUv+e*vec2(2,2)),d=t(vUv+e*vec2(-2,0)),m=t(vUv),f=t(vUv+e*vec2(2,0)),g=t(vUv+e*vec2(-2,-2)),h=t(vUv+e*vec2(0,-2)),i=t(vUv+e*vec2(2,-2)),j=t(vUv+e*vec2(-1,1)),k=t(vUv+e*vec2(1,1)),l=t(vUv+e*vec2(-1,-1)),n=t(vUv+e*vec2(1,-1)); vec3 q0=(j+k+l+n)*.25,q1=(a+b+d+m)*.25,q2=(b+c+m+f)*.25,q3=(d+m+g+h)*.25,q4=(m+f+h+i)*.25; float w0=kw(q0)*.5,w1=kw(q1)*.125,w2=kw(q2)*.125,w3=kw(q3)*.125,w4=kw(q4)*.125; o=(q0*w0+q1*w1+q2*w2+q3*w3+q4*w4)/(w0+w1+w2+w3+w4); }`;
export const PARILTI_CIK_FS = `in vec2 vUv; out vec3 o; uniform sampler2D uK,uAlt; uniform float uKar; vec3 t(vec2 u){return textureLod(uK,u,0.).rgb;} void main(){ vec2 e=1./vec2(textureSize(uK,0)); vec3 s=t(vUv)*4.; s+=(t(vUv+e*vec2(-1,0))+t(vUv+e*vec2(1,0))+t(vUv+e*vec2(0,-1))+t(vUv+e*vec2(0,1)))*2.; s+=t(vUv+e*vec2(-1,-1))+t(vUv+e*vec2(1,-1))+t(vUv+e*vec2(-1,1))+t(vUv+e*vec2(1,1)); o=mix(textureLod(uAlt,vUv,0.).rgb,s/16.,uKar); }`;

export const BITIS_FS = /* glsl */`
#include <Kare>
#include <ortak>
in vec2 vUv; out vec4 o; uniform sampler2D uSahne,uParilti,uGoz; uniform vec4 uPoz; // x pozlama, y parıltı, w keskinlik
uniform vec4 uRenk; // x doygunluk, y kontrast, z sıcaklık, w karartma 0..1
uniform vec4 uZDalga; // zaman dalgası: xy merkez, z yarıçap (ekran boyu), w güç
// AgX yaklaşığı (Sobotka eğrisi, 6. derece çok terimli) + hafif "punch"
vec3 agx(vec3 c){ const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); c=M*c; c=clamp(log2(max(c,1e-10)),-12.47393,4.026069); c=(c+12.47393)/16.5; vec3 x=c,x2=x*x,x4=x2*x2; return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; }
vec3 agxT(vec3 c){ const mat3 M=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); c=M*c; return pow(max(c,0.),vec3(2.2)); }
void main(){
  vec2 q=vUv-.5,uv=vUv; vec3 c; float dal=0.; if(abs(uZDalga.w)>.001){ vec2 y=(vUv-uZDalga.xy)*vec2(uEkran.x*uEkran.w,1.); float l=length(y),x=(l-uZDalga.z)/(.05+.10*uZDalga.z); dal=exp(-x*x); vec2 ke=min(vUv,1.-vUv); dal*=smoothstep(0.,.1,min(ke.x,ke.y)); uv-=y/max(l,1e-4)*vec2(uEkran.y*uEkran.z,1.)*dal*x*uZDalga.w*.045; }
  vec4 s=textureLod(uSahne,uv,0.); if(dal>.01){ vec2 kay=(vUv-uZDalga.xy)*dal*uZDalga.w*.004; s.r=textureLod(uSahne,uv+kay,0.).r; s.b=textureLod(uSahne,uv-kay,0.).b; }
  { vec2 e=uEkran.zw; vec3 a=textureLod(uSahne,uv+vec2(e.x,0),0.).rgb,b=textureLod(uSahne,uv-vec2(e.x,0),0.).rgb,d=textureLod(uSahne,uv+vec2(0,e.y),0.).rgb,f=textureLod(uSahne,uv-vec2(0,e.y),0.).rgb; vec3 mn=min(s.rgb,min(min(a,b),min(d,f))),mx=max(s.rgb,max(max(a,b),max(d,f))); vec3 kk=s.rgb+(s.rgb*4.-a-b-d-f)*uPoz.w*(1.-min(1.,dal*2.)); c=clamp(kk,mn*.92,mx*1.08); }
  c=mix(c,textureLod(uParilti,uv,0.).rgb,uPoz.y); c*=1.+dal*abs(uZDalga.w)*.22;
  float vg=1.-dot(q*vec2(1.,uEkran.y*uEkran.z*1.1),q*vec2(1.,uEkran.y*uEkran.z*1.1))*.95; c*=uPoz.x*texelFetch(uGoz,ivec2(0),0).r*mix(1.,vg,.55);
  c*=mix(vec3(1),vec3(1.06,1.,.9),uRenk.z); c=agx(max(c,0.));
  float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(uRenk.y)); c=l+(c-l)*uRenk.x; c=agxT(c);
  { float y=pow(max(dot(c,vec3(.2126,.7152,.0722)),0.),1./2.2); c*=mix(vec3(1),vec3(.70,.98,1.66),(1.-smoothstep(.10,.60,y))*(1.-uGunesI.w)); } /* gündüz gölgeler göğün mavisini taşır, sıcak ışık ve disk zeminden ayrılır */
  c*=1.-uRenk.w; c=pow(clamp(c,0.,1.),vec3(1./2.2)); // çıkış sRGB'ye yakın
  o=vec4(c,dot(c,vec3(.299,.587,.114)));
}`;

// Son yumuşatma (FXAA) ve ince film taneciği: bükülme ve alan derinliği kenarlarındaki basamaklar burada erir
export const FXAA_FS = /* glsl */`
#include <Kare>
#include <ortak>
in vec2 vUv; out vec4 o; uniform sampler2D uK;
void main(){
  vec2 e=1./vec2(textureSize(uK,0)); vec4 m=textureLod(uK,vUv,0.); float N=textureLod(uK,vUv+vec2(0,e.y),0.).a,S=textureLod(uK,vUv-vec2(0,e.y),0.).a,W=textureLod(uK,vUv-vec2(e.x,0),0.).a,E=textureLod(uK,vUv+vec2(e.x,0),0.).a,M=m.a; vec3 c=m.rgb;
  float mn=min(M,min(min(N,S),min(W,E))),mx=max(M,max(max(N,S),max(W,E))),k=mx-mn;
  if(k>max(.035,mx*.11)){
    float nw=textureLod(uK,vUv+vec2(-e.x,e.y),0.).a,ne=textureLod(uK,vUv+e,0.).a,sw=textureLod(uK,vUv-e,0.).a,se=textureLod(uK,vUv+vec2(e.x,-e.y),0.).a;
    float dik=abs(nw+ne-2.*N)+2.*abs(W+E-2.*M)+abs(sw+se-2.*S),yat=abs(nw+sw-2.*W)+2.*abs(N+S-2.*M)+abs(ne+se-2.*E); bool y=dik<yat; // y: kenar yatay
    float a=y?S:W,b=y?N:E,ga=abs(a-M),gb=abs(b-M); vec2 d=y?vec2(0,e.y):vec2(e.x,0); float lk=gb>=ga?(d=d,.5*(b+M)):(d=-d,.5*(a+M)),g=max(ga,gb)*.25; vec2 u=vUv+d*.5,t=y?vec2(e.x,0):vec2(0,e.y);
    float s1=0.,s2=0.,l1=0.,l2=0.; bool b1=false,b2=false; for(int i=1;i<=10;i++){ float q=float(i)<5.?float(i):4.+float(i-4)*2.; if(!b1){ s1=q; l1=textureLod(uK,u-t*q,0.).a-lk; b1=abs(l1)>=g; } if(!b2){ s2=q; l2=textureLod(uK,u+t*q,0.).a-lk; b2=abs(l2)>=g; } if(b1&&b2) break; }
    float s=min(s1,s2),l=s1<s2?l1:l2; float of=((M-lk)<0.)!=(l<0.)?.5-s/(s1+s2):0.; float or=(2.*(N+S+W+E)+nw+ne+sw+se)/12.,al=smoothstep(0.,1.,abs(or-M)/k); of=max(of,al*al*.7); c=textureLod(uK,vUv+d*of,0.).rgb;
  }
  float l=dot(c,vec3(.2126,.7152,.0722)),gr=h13(vec3(gl_FragCoord.xy,uZaman.w))+h13(vec3(gl_FragCoord.yx+9.1,uZaman.w))-1.; c+=gr*(.010*(1.-l*.6)+1./255.); o=vec4(c,1.);
}`;
