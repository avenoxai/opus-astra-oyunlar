// Parçacıklar: her yutulma olayından toz, kıvılcım, kırıntı, damla. Durumsuz: konum = f(olay, no, T); T geri akınca geri döner.
import { parca } from '../cekirdek/gl.js';
const KOSE = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <yutma>
uniform sampler2D uOlay; uniform int uKat; uniform float uTozK; out vec2 vQ; out vec4 vRenk; flat out vec4 vTip; out float vUz;
// tür başına: x toz payı, y parlak kırıntı payı, z toz boyu (R), w kırıntı boyu (R)
const vec4 PT[10]=vec4[10](vec4(.12,.88,.30,.020),vec4(.45,.55,.42,.030),vec4(.70,.30,.62,.034),vec4(.12,.88,.30,.014),vec4(.40,.60,.36,.022),vec4(.6,.4,.4,.02),vec4(.10,.90,.25,.040),vec4(.3,.7,.3,.05),vec4(.85,.15,.7,.03),vec4(.5,.5,.3,.02));
const vec3 PR[10]=vec3[10](vec3(.80,.92,.88),vec3(.50,.30,.15),vec3(.62,.57,.50),vec3(.62,.60,.58),vec3(.86,.84,.80),vec3(.7,.66,.6),vec3(.75,.22,.04),vec3(.6,.35,.1),vec3(.42,.33,.24),vec3(.5));
vec3 yol(int i,vec4 a,vec4 b,vec4 c,vec4 d,vec4 z,vec4 z2,int tur,float T,vec4 dl,bool toz,out float s,out float rr){
  Nesne o; o.konum=b.xyz; o.olcek=1.; o.donme=vec4(0,0,0,1); o.tYut=a.x; o.sure=a.y; o.hasar=1.; o.tohum=a.w; o.delikK=c.xyz; o.delikR=c.w; o.hiz=vec3(0); o.bayrak=0.; o.renk=vec4(1,1,1,0);
  YutN N=yutKur(o,dl,uDisk.xyz); float t=T-a.x, bas=a.y*(toz?.02+.55*z.x:.04+.5*z.x*z.x), sur=a.y*(toz?.75+.5*z2.x:.42+.35*z2.x); s=clamp((t-bas)/sur,0.,1.);
  vec3 v=(z.yzw*2.-1.); v=mix(v,normalize(v+1e-4)*pow(z2.y,.33),.5); vec3 p=b.xyz+v*d.xyz;
  vec3 dis=normalize(z2.xyz-.5+vec3(0,.35,0)); float tp=max(t-bas,0.); p+=dis*c.w*(toz?.55:1.1)*(1.-exp(-tp*3./a.y))*(.3+z2.w);
  YutY y=yutYol(N,p-c.xyz,s,toz?1.55:1.9,1.+(z2.z-.5)*.5); rr=y.r; return y.m+y.n*(sin(3.1416*s)*c.w*(toz?.5:.3)*(z.w-.5)*2.);
}
void main(){
  int oi=gl_InstanceID/uKat,i=gl_InstanceID-oi*uKat; vec4 a=texelFetch(uOlay,ivec2(0,oi),0),b=texelFetch(uOlay,ivec2(1,oi),0),c=texelFetch(uOlay,ivec2(2,oi),0),d=texelFetch(uOlay,ivec2(3,oi),0);
  uint h=kar(uint(i)*7919u+floatBitsToUint(a.w)); vec4 z=vec4(h,kar(h+1u),kar(h+2u),kar(h+3u))*2.3283064365387e-10,z2=vec4(kar(h+4u),kar(h+5u),kar(h+6u),kar(h+7u))*2.3283064365387e-10;
  int tur=int(a.z+.5); vec4 pt=PT[tur]; bool toz=fract(z.x*13.7+z2.w)<pt.x; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; gl_Position=vec4(0,0,-2,1); vTip=vec4(0); vRenk=vec4(0); vUz=0.;
  if(float(i)>=d.w*float(uKat)) return; float s,r; vec3 p=yol(i,a,b,c,d,z,z2,tur,uZaman.x,uDelik,toz,s,r); if(s<=0.||s>=1.) return;
  float R=mix(c.w,uDelik.w,s); vec3 V=uKam.xyz-p; float uz=length(V); V/=uz; vec3 sag=normalize(cross(vec3(0,1,0),V)),ust=cross(V,sag);
  float gir=smoothstep(0.,.08,s)*smoothstep(1.,.9,s),ob=min(c.w,b.w*2.2); /* toz yutulanın boyunda: küçük tekne dev duman çıkarmaz */ float par=clamp(1.-abs(s*2.-1.),0.,1.);
  if(toz){ float b0=pt.z*ob*(.35+z2.y)*(.5+1.2*s)*mix(1.,.4,smoothstep(.6,1.,s)); p+=(sag*q.x+ust*q.y)*b0; vRenk=vec4(PR[tur],.11*gir*(.4+z2.z)*uTozK); vTip=vec4(0.,0.,z.x,b0); }
  else { float s1,r1; float dt=max(1./90.,abs(uZaman.x-uZaman.y)); vec3 p0=yol(i,a,b,c,d,z,z2,tur,uZaman.x-dt*.6,uDelikE,toz,s1,r1); vec3 hz=p-p0; float pk=uz*uKamE.w*2.*uEkran.w, en=pt.w*ob*(.22+z2.y*z2.y*z2.y*z2.y*1.25); en=clamp(en,pk*.6,pk*uEkran.y*.0085); vec3 y=hz-V*dot(hz,V); float hb=length(y); vec3 yo=hb>1e-7?y/hb:ust; vec3 yn=normalize(cross(yo,V)); float bo=en+min(hb*.5,en*9.); p+=yn*q.x*en+yo*q.y*bo;
    // renk: ışık alan kırıntı + güneş çakması (cam, porselen) + kıvılcım (çelik) + ufka yaklaşınca kor
    float isi=smoothstep(2.6,1.05,r/R); float par2=pow(max(0.,sin(uZaman.x*(9.+z.y*17.)+z.z*40.)),6.); float dn=abs(sin(uZaman.x*(7.+z.w*13.)+z.y*40.)); vec3 kr=PR[tur]*(.7+.5*z2.z)*(uGunesI.rgb*.26*dn*dn+shIsik(uSH,vec3(0,1,0))*(.45+.4*dn)),em=vec3(0); // dönerek ışığı alıp verir
    if(tur==0||tur==4) em=uGunesI.rgb*(.05+.42*par2)*(tur==0?1.:.6); if(tur==3) em=mix(vec3(1.7,.50,.09),vec3(3.6,1.7,.55),z.z)*(1.-s*.5)*(.5+z2.w); if(tur==6) em=uGunesI.rgb*vec3(.16,.045,.008)*(.4+par2);
    em+=isi*isi*vec3(6.5,2.1,.42)*(tur==1||tur==7||tur==3||tur==2?1.:.35); vRenk=vec4(kr+em,gir*min(1.,en/(en+hb*.18))*1.2); vTip=vec4(1.,max(em.r,em.g)>kr.g?1.:0.,z.x,en); }
  vUz=uz; gl_Position=uGI0*vec4(p,1.);
}`;
const PARCA = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vQ; in vec4 vRenk; flat in vec4 vTip; in float vUz; out vec4 o; uniform sampler2D uDer;
void main(){ vec2 uv=gl_FragCoord.xy*uEkran.zw; float z=dogrusal(textureLod(uDer,uv,0.).r)/max(.2,dot(pikselYon(uv),-vec3(uG[0][2],uG[1][2],uG[2][2]))); if(z<vUz-vTip.w) discard; float r=dot(vQ,vQ); if(r>1.) discard; float yum=clamp((z-vUz)/vTip.w+.5,0.,1.);
  vec3 y=normalize(pikselYon(uv)); float g=max(0.,dot(y,uGunes.xyz));
  if(vTip.x<.5){ float n=gur(vQ*2.2+vTip.z*50.)*.6+gur(vQ*5.+vTip.z*90.)*.4; float a=vRenk.a*(1.-r)*(1.-r)*smoothstep(.15,.75,n)*2.2*yum; vec3 L=uGunesI.rgb*(.10+.55*pow(g,5.))+shIsik(uSH,vec3(0,1,0))*.9+uDiskI.rgb*mix(.05,.012,uGunesI.w); a*=mix(1.,.45,uGunesI.w); o=vec4(vRenk.rgb*L*a,a); }
  else { float m=-1.; for(int k=0;k<5;k++){ vec2 hs=fract(sin(vec2(vTip.z*91.7+float(k)*3.1,vTip.z*47.3+float(k)*7.7))*43758.5); float aa=(float(k)+hs.x*.8)*1.2566; m=max(m,dot(vQ,vec2(cos(aa),sin(aa)))-(.34+.42*hs.y)); } // köşeli kırıntı
    float a=vRenk.a*smoothstep(fwidth(m)*.7+.02,-fwidth(m)*.7-.02,m)*yum; o=vec4(vRenk.rgb*a,a*(vTip.y>.6?.25:.9)); } }`;

export function parcacikKur(G, { kat = 420, enCokOlay = 96 } = {}) {
  const gl = G.gl, P = G.program({ ad: 'parçacık', vs: KOSE, fs: PARCA }), doku = G.doku({ w: 4, h: enCokOlay, bicim: 'rgba32f', filtre: 'en_yakin' }), veri = new Float32Array(enCokOlay * 16);
  const TOZ = [.12, .45, .70, .12, .40, .6, .10, .3, .85, .5]; /* türün toz payı: gölgelendiricideki PT.x */ const S = { olaylar: [], P }; // olay: {t, sure, tur, tohum, merkez, yari:[x,y,z], delikK, delikR, oran}; t'ye göre sıralı
  const AZ = { 0: .10, 8: .22, 4: .35, 2: .6 }; // camın, simitin, tabağın gerçek parçaları var: toz onların önüne geçmesin
  S.ekle = (o) => { const k = Math.min(1, Math.max(0, (o.delikR - .12) / .25)), a = AZ[o.tur] ?? .6; S.olaylar.push({ ...o, oran: o.oran * (a + (1 - a) * k) }); };
  S.buda = (T) => { while (S.olaylar.length && S.olaylar[S.olaylar.length - 1].t > T) S.olaylar.pop(); }; // geri sarma bırakılınca
  S.ciz = (Mo, k, hedef) => {
    let n = 0, topak = 0; const T = k.T; for (let i = S.olaylar.length - 1; i >= 0 && n < enCokOlay; i--) { const o = S.olaylar[i]; if (o.t > T) continue; if (o.t + o.sure * 2 < T) { if (o.t + 40 < T) break; continue; } const r = Math.hypot(...o.yari); if (T < o.t + o.sure * 1.3) topak += kat * Math.min(1, o.oran) * (TOZ[o.tur | 0] ?? .4); veri.set([o.t, o.sure, o.tur, o.tohum, ...o.merkez, r, ...o.delikK, o.delikR, ...o.yari, o.oran], n * 16); n++; }
    S.etkin = n; if (!n) return; G.dokuYaz(doku, veri, 0, 0, 4, enCokOlay);
    G.bagla(hedef); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); G.ata(P, { uOlay: doku, uKat: kat, uTozK: Math.min(1, 650 / Math.max(1, topak)), uDer: Mo.H_.dokular.der }); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n * kat); gl.disable(gl.BLEND);
  };
  return S;
}
