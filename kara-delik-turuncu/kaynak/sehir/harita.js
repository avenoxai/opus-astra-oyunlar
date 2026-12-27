// Şehir haritası (yüklemede bir kez, ekran kartında): sokak uzaklığı, yeşil, cadde + sokak lambalarının yere düşen ışığı. Üç katmanlı pay.
// Gece ışıkları: lambalar, uzak ışık halısı, akan araçlar. Hepsi T'nin kapalı fonksiyonu; deliğin geçtiği yerdeki ışık sarılıp içeri akar.
import { parca } from '../cekirdek/gl.js'; import * as M from '../cekirdek/mat.js'; import '../zemin/glsl.js'; import { aracKur } from './arac.js'; import { planKur, gurJ } from './isiklar.js'; import './dalgaIsik.js';
export const HE = [640, 3200, 8400], HS = [16, 48, 120]; // yarı en (m), uzaklık ölçeği (m)
parca('sehirHarita', /* glsl */`
uniform sampler2DArray uHarA,uHarI; // A: r sokak uzaklığı, g yeşil (ters), b ilçe yoğunluğu, a cadde; I: yere düşen lamba ışığı
float harYog(vec2 x){return textureLod(uHarA,vec3(clamp(x/16800.+.5,.002,.998),2.),0.).b;}
vec4 harYer(vec2 x){float m=max(abs(x.x),abs(x.y));return m<${(HE[0] * 0.985).toFixed(1)}?vec4(x/${2 * HE[0]}.+.5,0.,${2 * HE[0]}.):m<${(HE[1] * 0.985).toFixed(1)}?vec4(x/${2 * HE[1]}.+.5,1.,${2 * HE[1]}.):vec4(x/${2 * HE[2]}.+.5,2.,${2 * HE[2]}.);}
vec4 harOku(vec2 x,vec2 dx,vec2 dy,out float d){vec4 h=harYer(x);vec4 a=textureGrad(uHarA,h.xyz,dx/h.w,dy/h.w);d=(a.r*2.-1.)*(h.z<.5?${HS[0]}.:h.z<1.5?${HS[1]}.:${HS[2]}.);return a;}
vec3 harIsik(vec2 x,vec2 dx,vec2 dy){float px=max(length(dx),length(dy)),m=max(abs(x.x),abs(x.y));vec4 h=harYer(x);vec3 c=textureGrad(uHarI,h.xyz,dx/h.w,dy/h.w).rgb;if(m>7000.){float b=gur(x/900.),y=b*b*smoothstep(.30,.75,gur(x/310.+7.)),k=mix(.17,smoothstep(.66,.95,gur(x/37.))*1.2+.02,1.-smoothstep(18.,70.,px));c=mix(c,vec3(1.,.62,.30)*y*k*1.35,smoothstep(7000.,8300.,m));}c*=mix(1.,.16+.62*harYog(x),smoothstep(1.6,6.,px));return c/(1.+.42*max(c.r,c.g));}
float isikGuc(){return mix(.30,1.,smoothstep(-.03,-.17,uGunes.y));} // gök hâlâ aydınlıkken lamba zayıf görünür
float aksamI(){return smoothstep(.055,-.045,uGunes.y);} // pencere ve lambaların yanma oranı: gün batımıyla başlar
`);
const YOL_VS = `layout(location=0) in vec4 aA;layout(location=1) in vec2 aB;uniform vec4 uK;out vec2 vX;flat out vec4 vA;flat out vec2 vB; // uK: yarı en, ölçek
void main(){vec2 a=aA.xy,b=aA.zw,d=b-a;float l=max(length(d),1e-3);d/=l;vec2 n=vec2(-d.y,d.x);float g=aB.x+uK.y;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 x=a+d*mix(-g,l+g,q.x)+n*mix(-g,g,q.y);vX=x;vA=aA;vB=aB;gl_Position=vec4(x/uK.x,0.,1.);}`;
const YOL_FS = `in vec2 vX;flat in vec4 vA;flat in vec2 vB;uniform vec4 uK;out vec4 o;void main(){vec2 e=vA.zw-vA.xy,p=vX-vA.xy;float d=length(p-e*clamp(dot(p,e)/max(dot(e,e),1e-4),0.,1.))-vB.x;o=vec4(clamp(d/uK.y*.5+.5,0.,1.),1.,1.,vB.y>.5?1.-smoothstep(-uK.z,uK.z,d):0.);}`;
const BENEK_VS = `layout(location=0) in vec4 aL;layout(location=1) in vec4 aR;uniform vec4 uK;flat out vec4 vR;void main(){gl_Position=vec4(aL.xz/uK.x,0.,1.);float s=max(aR.w,uK.z*1.1);gl_PointSize=min(s*5./uK.z,200.);vR=vec4(aR.rgb*aR.w*aR.w/(s*s),1.);}`;
const BENEK_FS = `flat in vec4 vR;out vec4 o;uniform float uYesil;void main(){vec2 p=gl_PointCoord*2.-1.;float g=exp(-dot(p,p)*3.1)-.045;if(g<=0.)discard;o=uYesil>.5?vec4(1.,1.-g*1.05,1.,0.):vec4(vR.rgb*g,1.);}`;
const NOKTA_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <zeminIz>
#include <dalgaIsik>
layout(location=0) in vec4 aL;layout(location=1) in vec4 aR;uniform vec4 uN;uniform float uEn;flat out vec3 vC;flat out float vK; // aR: renk, yarıçap (m); aL.w: güç (eksi: yanıp söner)
void main(){vec3 p=aL.xyz;float g=abs(aL.w),h=fract(p.x*.317+p.z*.731);gl_Position=vec4(0,0,2,1);gl_PointSize=1.;vC=vec3(0);vK=3.;if(h>uN.x*1.15)return;float h2=fract(p.x*.0713+p.z*.2391+h*7.);
 float tk=uZemA.x>.5?izOku(p.xz).y:1e9,T=uZaman.x;if(T>=tk){float s=(T-tk)/(1.+.7*h);if(s>=1.)return;vec4 dk=yolOku(tk);vec3 q=p-dk.xyz,m0=dk.xyz,m1=uDelik.xyz;if(dot(q.xz,q.xz)>25.*dk.w*dk.w){if(uDelik2.w<=0.)return;m0=m1=uDelik2.xyz;q=p-m0;if(dot(q.xz,q.xz)>64.*uDelik2.w*uDelik2.w)return;}float f=s*s*(3.+3.*h);q.xz=don(f)*q.xz;p=mix(m0,m1,s)+q*(1.-s*s)*(1.+.12*sin(s*3.1));g*=1.+3.*s;}
 p=yerEgri(p);vec3 v=uKam.xyz-p;float d=length(v);p+=v/d*min(uN.z,d*.12);if(aL.w<0.)g*=smoothstep(.2,.9,sin(T*2.4+h*6.28));
 if(aR.w<1.3){float kal=clamp(1500./d,.16,1.),f=clamp((kal-h2)*9.+.5,0.,1.);if(f<=0.)return;g*=f*mix(1.55,1.,kal);} float dy=distance(aL.xz,uDelik.xz)/uDelik.w;if(T<tk&&uDelik.w>12.){float so=smoothstep(1.35,2.5+h2,dy);g*=max(so,step(.72,h12(vec2(floor(T*17.+h*9.),h)))*step(1.5,dy)*.8);if(g<=.002)return;}
 if(uDelik2.w>0.&&T<tk){float d2=distance(aL.xz,uDelik2.xz)/max(uDelik2.w,12.);if(d2<3.6){float so=smoothstep(1.35,2.5+h2,d2);g*=max(so,step(.72,h12(vec2(floor(T*17.+h*9.),h+3.)))*step(1.5,d2)*.8);if(g<=.002)return;}}
 vec2 dg=vec2(1,0);float tr=0.;if(dalgaVar()){dg=dalgaGuc(aL.xz,h);g*=dg.x;if(h2>.982&&aR.w>1.&&uDalga.z>=0.){float st=dalgaYas(aL.xz)-.05-.55*fract(h2*913.);tr=st>0.?exp(-st*15.)*(.55+.45*step(.45,h12(vec2(floor(T*30.),h))))*min(uDalga2.y,1.):0.;g+=tr*16.;}if(g<=.002)return;} /* tr: cephe geçerken atan trafolar, mahallede bir iki tane */
 vec4 c=uGI*vec4(p,1.);if(c.w<=0.)return;float pk=uEkran.y/(2.*uKamE.w),r=aR.w*pk/d*clamp(sqrt(d/420.),.32,1.)*(1.+1.5*max(dg.y,0.)+3.5*tr),e=uEn;float k=r<e?pow(r/e,uN.w):1.;r=clamp(r,e*(1.+min(max(dg.x-1.,0.)*.26,1.5)),46.);gl_Position=c;gl_PointSize=r*2.+1.;vK=min(3.2,(r+.5)*(r+.5)*.9);
 vC=aR.rgb*g*k*uN.y*exp(-d*vec3(3.2e-5,4.6e-5,7.5e-5))*smoothstep(uKam.w,uKam.w*4.,d);if(dalgaVar())vC=mix(dalgaRenk(vC,dg.y),vec3(.42,.95,1.05)*parlaklik(vC)*1.3,min(tr*3.,1.));}`;
const NOKTA_FS = `flat in vec3 vC;flat in float vK;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(vC*(exp(-r*vK)-exp(-vK))*(1.+2.5*exp(-r*vK*7.)),0.);}`;
// Birleşme dalgasının dibindeki perde: karada savrulan toz, denizde serpinti. Cepheyle yürüyen birkaç halka; boyu ve deseni gürültüden, ışığı cepheden
const PERDE_VS = /* glsl */`
#include <Kare>
#include <ortak>
#include <yerEgri>
#include <zeminIz>
#include <dalgaIsik>
uniform vec4 uTz;out vec3 vE;out vec4 vD;out vec3 vP; // uTz: dilim, katman; vE: yön xy, boy 0..1; vD: katman, deniz mi, saydamlık, kabarma
void main(){gl_Position=vec4(0,0,-2,1);vE=vP=vec3(0);vD=vec4(0);float K=min(uDalga2.y,1.);if(uDalga.z<150.||K<=0.)return;int i=gl_VertexID>>1;float us=float(gl_VertexID&1),ka=float(gl_InstanceID),th=6.2831853*float(i)/uTz.x,ro=uDalga.z;vec2 e=vec2(cos(th),sin(th));
 float n=gur(e*26.+ka*19.),n2=gur(e*71.+ka*31.+uZaman.x*.8),kb=n*.62+n2*.38,r=max(ro-14.-ka*74.+(kb-.5)*90.,1.);vec2 x=uDalga.xy+e*r;float ky=yerKiyi(x),su=1.-smoothstep(-20.,12.,ky);r=mix(r,max(ro-4.-ka*15.+(kb-.5)*16.,1.),su);x=uDalga.xy+e*r;float y0=mix(max(yerHam(x),0.),-1.6,step(.5,su));
 float H=mix(74.,40.,su)*(.30+1.25*kb*kb*1.6)*(1.+mix(.40,.18,su)*ka)*smoothstep(150.,1100.,ro);vec3 p=vec3(x.x,y0-5.,x.y);p.y+=us*H;p.xz-=e*us*H*(.35+.25*ka);p=yerEgri(p);vE=vec3(e,us);vP=p;vD=vec4(ka,su,K*smoothstep(150.,700.,ro)/(1.+mix(.45,.9,su)*ka),kb);gl_Position=uGI0*vec4(p,1.);}`;
const PERDE_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <dalgaIsik>
in vec3 vE;in vec4 vD;in vec3 vP;out vec4 o;uniform sampler2D uDer;
void main(){float zs=dogrusal(texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r),z=1./gl_FragCoord.w,yum=smoothstep(-6.,55.,zs-z);if(yum<=0.)discard;float h=vE.z,t=uZaman.x;vec2 e=normalize(vE.xy);
 float n=gur(vec3(e*30.+vD.x*7.,h*1.8-t*1.7))*.60+gur(vec3(e*95.,h*4.2-t*3.))*.40,a=smoothstep(.0,mix(.25,.50,vD.y),h)*(1.-smoothstep(.05+.8*n,.38+.8*n,h))*smoothstep(.30,.68,n)*vD.z*yum;if(a<.004)discard;
 vec3 L=dalgaIsi(vP.xz),c=mix(vec3(1.,.66,.40),vec3(.62,.82,1.12),mix(.55,.95,vD.y))*(1.9*exp(-h*4.2)+.10)*exp(-vD.x*.95),al=mix(vec3(.44,.37,.30),vec3(.70,.78,.86),vD.y);
 vec3 r=al*(shIsik(uSH,vec3(0,1,0))*.5+L*.045+c*.50);a*=mix(.46,.66,vD.y);o=vec4(r*a,a);}`;
// Cephenin ışığı: keskinliği bozulmasın diye TAA'dan sonra, derinlikten dünya yerine dönülerek. rgb eklenir, a sahneyi çarpar (ışıklar cephede patlar)
const CEPHE_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <dalgaIsik>
in vec2 vUv;out vec4 o;uniform sampler2D uDer;
void main(){float d=texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r;
#ifdef TERS_Z
 if(d<=0.)discard;
#else
 if(d>=1.)discard;
#endif
 vec3 P=dunyaKonum(vUv,d);vec2 r=P.xz-uDalga.xy;float u=length(r),s=(uDalga.z-u)/uDalga2.w;if(s<-.16||s>.42)discard;float K=min(uDalga2.y,1.)*smoothstep(120.,520.,u),uz=length(P-uKam.xyz);
 float n=gur(P.xz*.0075)*.6+gur(P.xz*.031)*.4,ge=1.+uz*4e-5,cz=s<0.?exp(-s*s*15000./ge):exp(-s*s*3600./ge),on=s<0.?exp(s*26.):0.,ar=s>0.?exp(-s*11.):0.;
 vec3 c=vec3(1.05,1.42,1.95)*cz*(.45+1.25*n*n)*.62+vec3(.30,.55,1.05)*on*.060+mix(vec3(.34,.46,1.),vec3(1.,.44,.16),smoothstep(.03,.20,s))*ar*(.35+.9*n)*.085;
 o=vec4(c*K*mix(1.75,1.,uGunesI.w),1.+K*(2.2*exp(-s*s*(s<0.?700.:380.))));}`;
const KUBBE_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv;out vec4 o;uniform sampler2D uDer;uniform float uGuc; // şehrin göğe vuran ışığı: ufka yakın sıcak pus
void main(){float d=texelFetch(uDer,ivec2(gl_FragCoord.xy),0).r;
#ifdef TERS_Z
 if(d>0.)discard;
#else
 if(d<1.)discard;
#endif
 vec3 y=pikselYon(vUv);float H=max(uKam.y,0.),h=max(y.y+sin(atan(2.*sqrt(H*(uAyar.w+7.9e-8)))),0.),a=atan(y.z,y.x),n=.55+.6*gur(vec2(a*2.3+4.,2.))+.35*gur(vec2(a*7.+9.,5.));o=vec4((vec3(.017,.0078,.0030)*exp(-h*17.)+vec3(.0030,.0018,.0017)*exp(-h*4.5))*n*uGuc*(uDalga.z<0.?1.:1.+min(uDalga2.y,1.)*(1.1*exp(-uDalga2.z*3.)-.62*smoothstep(.25,1.3,uDalga2.z)*(1.-smoothstep(3.2,5.6,uDalga2.z))))/(1.+H*4e-4),0.);}`;
export function yolAc(V) { // paket -> [{P:[[x,z]], hw, s}]
  const D = V.D, u = D.yolK, m = u.length / 4, z = (i) => { const v = u[i] | u[m * 2 + i] << 8; return v & 1 ? -(v + 1) / 2 : v / 2; }, L = []; let k = 0, x = 0, y = 0; for (let i = 0; i < D.yolN.length; i++) { const P = []; for (let q = 0; q < D.yolN[i]; q++, k++) { x += z(k); y += z(m + k); P.push([x / 2, y / 2]); } L.push({ P, hw: D.yolO[i * 2] / 16, s: D.yolO[i * 2 + 1] }); } return L;
}
export function haritaKur(G, V, { telefon = false } = {}) {
  const gl = G.gl, W = telefon ? 768 : 1536, S = {}, yol = V.yol = yolAc(V), z = M.zar(4711), yer = (x, y) => Math.max(0, V.yukseklik(x, y));
  // --- lambalar: [x,y,z,güç | r,g,b,yarıçap]; yerdeki havuzlar ayrı listede
  const N = [], H = [], RL = [[1, .46, .105], [1, .58, .22], [1, .79, .54]], dal = (x, y) => Math.sin(x * .0021 + 1.3) * Math.sin(y * .0017 + .4) + .5 * Math.sin(x * .006 + y * .004); let nokta = 0;
  const plan = S.plan = planKur(V, { telefon }), LED = [[1, .84, .62], [.86, .94, 1.08]], SOD = [[1, .46, .115], [1, .56, .20]], agirKuyruk = () => .42 + 1.5 * z() ** 3; // birkaç lamba çok parlak, çoğu cılız
  for (const y of yol) { let t = z() * 20; const p0 = y.P[0], r0 = Math.max(Math.abs(p0[0]), Math.abs(p0[1])), orta = y.P[y.P.length >> 1], uz = r0 > 3900 ? 2.1 : r0 > 2150 ? 1.5 : 1, oyun = r0 < 900; let s = y.s; if (s === 1 && r0 > 1500 && z() > .20) s = 0; // düzgün aralıklı caddelerin çoğu sıradan sokağa iner
    y.isik = s; const yo = plan.yog(orta[0], orta[1]), canli = yo * 1.25 + (z() - .5) * .75; if (!s && !oyun && canli < .22) continue; const guc = oyun ? 1 : s ? 1 : M.sinir(.35 + canli, .35, 1.35), led = z(), ad = (s ? 27 : 31) * uz * (telefon ? 1.8 : 1), esik = oyun ? -1 : .60 - .42 * yo; let yan = 1;
    for (let q = 0; q + 1 < y.P.length; q++) { const a = y.P[q], b = y.P[q + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; while (t < L) { const mx = a[0] + dx * t, mz = a[1] + dz * t; if (s || gurJ(mx / 95 + 5, mz / 95) > esik) for (const w of s === 1 ? [-1, 1] : [yan]) { const o = w * (y.hw + .5) + (oyun ? 0 : (z() - .5) * 5), X = mx - dz * o, Z = mz + dx * o, h = dal(X, Z), c = s === 2 ? LED[0] : s ? SOD[z() < .85 ? 0 : 1] : led < .30 ? LED[z() < .75 ? 0 : 1] : led < .62 ? SOD[1] : SOD[0], ak = oyun ? z.ara(.75, 1.2) : agirKuyruk(), g = (s === 2 ? 1.6 : s ? 1.5 : .8) * ak * guc * Math.sqrt(uz), Y = yer(X, Z); N.push(X, Y + (s ? 9 : 5.6), Z, g, ...c, s ? 1.7 : 1.15); const k = (s === 2 ? 1.1 : s ? (oyun ? 2.5 : 1.6) : 1.25) * (z() < .05 ? 0 : 1) * (s ? 1 : uz) * guc * (oyun ? 1 : Math.min(s ? 1.25 : 1.7, ak)); H.push(X - w * dz * -1.5, 0, Z + w * dx * -1.5, 1, c[0] * k, c[1] * k, c[2] * k, (s && !oyun ? 8 : s ? 11.5 : 8) * Math.sqrt(uz)); nokta++; }
        if (!s && r0 < 1700 && z() < .34) { const c = [[1, .72, .4], [1, .86, .7], [1, .3, .22], [.3, .8, 1], [1, .45, .7], [.45, 1, .6]][Math.min(5, z() * z() * 8.5 | 0)], u = t + ad * z(), X = a[0] + dx * u - dz * y.hw, Z = a[1] + dz * u + dx * y.hw; H.push(X, 0, Z, 1, c[0] * 1.5, c[1] * 1.5, c[2] * 1.5, 4.5); if (z() < .6) N.push(X, yer(X, Z) + 3.1, Z, .5, ...c, .7); } // dükkân ışığı
        yan = -yan; t += ad * (oyun ? z.ara(.85, 1.15) : z.ara(.6, 1.6)); } t -= L; } }
  // arterler ve mahalle yolları: çift sıra, biri sarı biri beyaz kesimler
  for (const A of plan.arter) { const ana = A.sinif === 2, R2 = Math.max(Math.abs(A.P[0][0]), Math.abs(A.P[0][1])), sey = (telefon ? 1.8 : 1) * (R2 > 6000 ? 1.5 : 1); let u = 0, son = -99, yan = 1; const fz = z() * 40; for (let q = 0; q + 1 < A.P.length; q++) { const a = A.P[q], b = A.P[q + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; const ad = (ana ? 33 : 30) * sey; for (let t = 0; t < L; t += 3) { u += 3; if (u - son < ad) continue; son = u; yan = -yan; const by = gurJ(u / 700 + fz, 3.3) < A.l, c = by ? LED[z() < .7 ? 0 : 1] : SOD[ana ? 0 : z() < .5 ? 0 : 1], kes = ana ? 1 : M.yumusak(.22, .45, gurJ(u / 210 + fz, 8.1)); if (kes < .1) continue; for (const w of ana ? [-1, 1] : [yan]) { const X = a[0] + dx * t - dz * w * A.hw, Z = a[1] + dz * t + dx * w * A.hw, g = A.g * kes * (ana ? 1.5 : 1.35) * z.ara(.7, 1.3); N.push(X, yer(X, Z) + (ana ? 15 : 12), Z, g, ...c, ana ? 1.9 : 1.6); const hk = 1.35 * A.g * kes; H.push(X + dz * w * A.hw * .4, 0, Z - dx * w * A.hw * .4, 1, c[0] * hk, c[1] * hk, c[2] * hk, ana ? 8.5 : 6.5); nokta++; } } } }
  // meydanlar, camiler, stadyum gibi odaklar: beyaz yıkama + çevresinde küme
  const odak = (X, Z, r, g, c) => { H.push(X, 0, Z, 1, c[0] * g * 1.7, c[1] * g * 1.7, c[2] * g * 1.7, r * .8); for (let i = 0; i < 7; i++) { const a = z() * 6.283, d = r * z.ara(.2, .9), x = X + Math.cos(a) * d, y = Z + Math.sin(a) * d; if (V.kiyi(x, y) > 3) N.push(x, yer(x, y) + 14, y, g * z.ara(.7, 1.6), ...c, 2.2); } };
  for (const [x, y, r, g] of plan.merkez) if (V.kiyi(x, y) > 5) { odak(x, y, 46 + r * .03, 1.1 * g, [1, .88, .70]); for (let i = 0; i < 9 * g; i++) { const a = z() * 6.283, d = r * Math.sqrt(z()) * .9, X = x + Math.cos(a) * d, Z = y + Math.sin(a) * d; if (V.kiyi(X, Z) > 12 && Math.hypot(X, Z) > 700) odak(X, Z, z.ara(14, 30), z.ara(.5, 1), z() < .6 ? [1, .84, .60] : z() < .7 ? [.85, .94, 1.1] : [1, .55, .22]); } }
  for (let i = 0; i < V.D.cami.length; i += 4) { const x = V.D.cami[i], y = V.D.cami[i + 1]; H.push(x, 0, y, 1, 2.6, 1.8, .95, 19); N.push(x, yer(x, y) + 24, y, 1.3, 1, .80, .50, 1.9); }
  // kıyı boyu ışık dizisi: rıhtımın hemen içinde seyrek, sıcak beyaz
  { let k = 0; for (const n of V.D.kiyiN) { let t = 0; for (let i = 0; i < n; i++, k++) { if (i + 1 >= n) continue; const a = [V.D.kiyi[k * 2] / 8, V.D.kiyi[k * 2 + 1] / 8], b = [V.D.kiyi[k * 2 + 2] / 8, V.D.kiyi[k * 2 + 3] / 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]); t += L; if (t < (telefon ? 62 : 34) || Math.hypot(...a) < 260) continue; t = 0; if (gurJ(a[0] / 330 + 2, a[1] / 330) < .30) continue; N.push(a[0], 5.5, a[1], z.ara(.8, 1.9), ...(z() < .72 ? [1, .74, .42] : [1, .90, .74]), 1.6); H.push(a[0], 0, a[1], 1, .75, .54, .31, 8); } } }
  // park eden araçlar: sokak kenarı boyunca, seyrek boşluklarla
  const PK = [], zp = M.zar(907); for (const y of yol) { if (y.hw < 1.9 || Math.max(Math.abs(y.P[0][0]), Math.abs(y.P[0][1])) > 1900 || telefon) continue; for (const w of y.s || y.hw > 3.4 ? [-1, 1] : [1]) { let t = 5 + zp() * 4; const ol = y.s ? .34 : .58; for (let q = 0; q + 1 < y.P.length; q++) { const a = y.P[q], b = y.P[q + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; while (t < L - 2) { if (zp() < ol) { const o = w * (y.hw - 1.0) + (zp() - .5) * .2, X = a[0] + dx * t - dz * o, Z = a[1] + dz * t + dx * o; if (Math.hypot(X, Z) > 95 && V.kiyi(X, Z) > 5) { const h1 = yer(X + dx * 1.6, Z + dz * 1.6), h0 = yer(X - dx * 1.6, Z - dz * 1.6), yn = zp() < .8 ? 1 : -1; PK.push(X, (h0 + h1) / 2 + .02, Z, Math.atan2(dz * yn, dx * yn) + (zp() - .5) * .05, zp(), Math.atan((h1 - h0) / 3.2) * yn); } } t += zp.ara(5.2, 6.4); } t -= L; } } }
  const AC = S.araclar = aracKur(G, PK);
  // uzak ışık halısı: haritanın ötesi, kara üstünde kümeli noktalar
  // caddeler boyunca dizili noktalar + aralarında mahalle ışıkları; ilçe merkezleri sık, kırlar boş
  { const mz = telefon ? 90 : 300, koy = (X, Z, g, c, r = 2.2) => { if (Math.max(Math.abs(X), Math.abs(Z)) < 6900) return false; const h = V.yukseklik(X, Z); if (h < .4) return false; N.push(X, h + 8, Z, g, ...c, r); return true; };
    const kent = []; for (let i = 0; i < mz; i++) { const f = z() * 6.2832, r = 7000 + 15000 * Math.pow(z(), 1.25), X = Math.cos(f) * r, Z = Math.sin(f) * r, n = gurJ(X / 2600 + 4, Z / 2600); if (n < .40 || V.yukseklik(X, Z) < .4) continue; const g = n * z.ara(.5, 1.25), R = z.ara(180, 620) * (.6 + g); kent.push([X, Z, g]); const m = Math.round(R * R / 7200 * g) + 8; for (let q = 0; q < Math.min(m, telefon ? 18 : 46); q++) { const a = z() * 6.2832, d = R * Math.sqrt(-Math.log(1 - z() * .97)) * .62, s = 1 + (r - 7000) / 15000; koy(X + Math.cos(a) * d * 1.5, Z + Math.sin(a) * d, (.25 + 1.5 * z() ** 4) * s, z() < .42 ? SOD[1] : z() < .75 ? LED[0] : z() < .5 ? SOD[0] : LED[1]); } }
    // komşu yerleşimleri bağlayan yollar
    for (const [x, y, g] of kent) { let e = null, en = 1e9; for (const q of kent) { const d = Math.hypot(q[0] - x, q[1] - y); if (d > 400 && d < en && (q[0] - x) * x + (q[1] - y) * y > 0) { en = d; e = q; } } if (!e || en > 4200) continue; const m = Math.round(en / 62), f = z() * 40, ana = z() < .4, c = z() < .6 ? SOD[0] : LED[0], nx = -(e[1] - y) / en, ny = (e[0] - x) / en; for (let q = 0; q < m; q++) { const t = q / m, w = ((gurJ(t * en / 900 + f, 2) - .5) * 620 + (gurJ(t * en / 240 + f, 7) - .5) * 120) * Math.min(1, t * 6, (1 - t) * 6); if (!ana && gurJ(t * en / 300 + f, 5) < .42) continue; koy(x + (e[0] - x) * t + nx * w, y + (e[1] - y) * t + ny * w, (ana ? 1.25 : .7) * z.ara(.6, 1.4), c); } } }
  // yüksek yapıların kırmızı ikaz ışıkları
  if (V.tepeler) for (const [x, y, t] of V.tepeler) N.push(x, y, t, -2.2, 1, .06, .03, 2);
  S.say = N.length / 8; const tampon = (veri, kul) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, veri, kul || gl.STATIC_DRAW); return b; }, vao8 = (b) => { const v = gl.createVertexArray(); G.vao(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16); } G.vao(null); return v; };
  const vN = vao8(tampon(new Float32Array(N))), vH = vao8(tampon(new Float32Array(H))), hSay = H.length / 8;
  const yS = []; for (const y of yol) for (let q = 0; q + 1 < y.P.length; q++) yS.push(...y.P[q], ...y.P[q + 1], y.hw, y.s); const vY = gl.createVertexArray(); G.vao(vY); tampon(new Float32Array(yS)); for (const [k, n, o] of [[0, 4, 0], [1, 2, 16]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 24, o); gl.vertexAttribDivisor(k, 1); } G.vao(null);
  const aS = []; for (let i = 0; i < V.D.agacK.length / 2; i++) aS.push(V.D.agacK[i * 2] / 5, 0, V.D.agacK[i * 2 + 1] / 5, 1, 1, 1, 1, 7 + V.D.agacO[i * 3] / 20); const vA = vao8(tampon(new Float32Array(aS)));
  // --- araçlar: cadde ve sahil yolunda gidiş geliş
  const hat = yol.filter(y => y.isik && y.P.length > 3).concat(plan.arter.map(a => ({ P: a.P, hw: a.hw, ust: a.sinif * 5 + 2, yuk: a.sinif === 2 ? 3.2 : .9 }))).map(y => { const u = [0]; for (let q = 1; q < y.P.length; q++) u.push(u[q - 1] + Math.hypot(y.P[q][0] - y.P[q - 1][0], y.P[q][1] - y.P[q - 1][1])); return { P: y.P, u, L: u[u.length - 1], Y: y.P.map(p => yer(p[0], p[1]) + (y.ust || 0)), hw: y.hw, ust: y.ust || 0, yuk: y.yuk || 1 }; }).filter(h => h.L > 90), AR = telefon ? 1100 : 4600, arac = [], topL = hat.reduce((a, h) => a + h.L * h.yuk, 0);
  for (const h of hat) { const n = Math.max(1, Math.round(AR * h.L * h.yuk / topL)); for (let i = 0; i < n; i++) arac.push({ h, s0: z() * h.L, v: z.ara(8, 17), y: z() < .5 ? 1 : -1, g: z.ara(.7, 1.25), se: (.25 + .5 * z()) * h.hw }); }
  const aV = new Float32Array(arac.length * 8), aB = tampon(aV.byteLength, gl.DYNAMIC_DRAW), vC = vao8(aB); S.arac = arac.length;
  const YO = 384, dY = G.doku({ w: YO, h: YO, bicim: 'r8', filtre: 'dogrusal', veri: plan.izgara(YO, HE[2]) });
  const P = { yog: G.program({ ad: 'harita yoğunluk', fs: `in vec2 vUv;out vec4 o;uniform sampler2D uY;uniform vec2 uE;void main(){o=vec4(texture(uY,(vUv-.5)*uE.x+.5).r);}` }), yol: G.program({ ad: 'harita yol', vs: YOL_VS, fs: YOL_FS }), benek: G.program({ ad: 'harita benek', vs: BENEK_VS, fs: BENEK_FS }), nokta: G.program({ ad: 'gece noktası', vs: NOKTA_VS, fs: NOKTA_FS }), kubbe: G.program({ ad: 'şehir ışıması', fs: KUBBE_FS }), perde: G.program({ ad: 'dalga perdesi', vs: PERDE_VS, fs: PERDE_FS }), cephe: G.program({ ad: 'dalga cephesi', fs: CEPHE_FS }) }; S.programlar = [...Object.values(P), ...AC.programlar];
  const dA = G.doku({ tur: 'dizi', w: W, k: 3, bicim: 'rgba8', mip: true, aniso: 8 }), dI = G.doku({ tur: 'dizi', w: W, k: 3, bicim: 'r11f', mip: true, aniso: 4 }); S.uniform = { uHarA: dA, uHarI: dI }; let hazir = false;
  S.pisir = () => { if (hazir) return; hazir = true; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);
    for (let k = 0; k < 3; k++) { const tk = 2 * HE[k] / W, uK = [HE[k], HS[k], tk, 0]; let h = G.hedef({ renkler: [{ doku: dA, katman: k }] }); G.bagla(h); gl.clearColor(1, 1, 1, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquationSeparate(gl.MIN, gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); G.ata(P.yol, { uK }); G.vao(vY); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, yS.length / 6); G.ata(P.benek, { uK, uYesil: 1 }); G.vao(vA); gl.drawArrays(gl.POINTS, 0, aS.length / 8); gl.disable(gl.BLEND); gl.colorMask(false, false, true, false); G.gecis(P.yog, { uY: dY, uE: [HE[k] / HE[2], 0] }); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.deleteFramebuffer(h.f);
      h = G.hedef({ renkler: [{ doku: dI, katman: k }] }); G.bagla(h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquation(gl.FUNC_ADD); G.ata(P.benek, { uK, uYesil: 0 }); G.vao(vH); gl.drawArrays(gl.POINTS, 0, hSay); gl.deleteFramebuffer(h.f); }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); G.vao(null); G.mipYap(dA); G.mipYap(dI); };
  const YK = []; let YUZ = 700;
  const aracYaz = (T, kam, gece) => { let o = 0, hn = 0; YK.length = 0; for (const a of arac) { const h = a.h, L = h.L; let s = (a.s0 + a.v * T) % L; const kn = Math.min(1, s / 25, (L - s) / 25); if (a.y < 0) s = L - s; const u = h.u; let i = 0, j = u.length - 1; while (j - i > 1) { const m = (i + j) >> 1; if (u[m] <= s) i = m; else j = m; } const p = h.P[i], q = h.P[j], t = (s - u[i]) / (u[j] - u[i] || 1), dx = (q[0] - p[0]) / (u[j] - u[i] || 1) * a.y, dz = (q[1] - p[1]) / (u[j] - u[i] || 1) * a.y, x = p[0] + (q[0] - p[0]) * t - dz * a.se, y = h.Y[i] + (h.Y[j] - h.Y[i]) * t + 1.4, w = p[1] + (q[1] - p[1]) * t + dx * a.se, on = dx * (kam[0] - x) + dz * (kam[2] - w) > 0; if (hn < 640 && kn > .5 && !h.ust && Math.abs(x - kam[0]) + Math.abs(w - kam[2]) < YUZ) { hn++; YK.push(x, y - 1.38, w, Math.atan2(dz, dx), a.g % .7 / .7, Math.atan((h.Y[j] - h.Y[i]) / (u[j] - u[i] || 1)) * a.y); } aV[o] = x + dx * (on ? 2 : -2); aV[o + 1] = y; aV[o + 2] = w + dz * (on ? 2 : -2); aV[o + 3] = a.g * kn * (on ? 1.7 : 1.25); aV[o + 4] = 1; aV[o + 5] = on ? .93 : .07; aV[o + 6] = on ? .78 : .03; aV[o + 7] = on ? 1.35 : 1.05; o += 8; } AC.gidenYaz((d, m) => { d.set(YK); return YK.length / 6; }); if (gece) gl.bindBuffer(gl.ARRAY_BUFFER, aB); if (gece) gl.bufferSubData(gl.ARRAY_BUFFER, 0, aV); };
  S.kare = (k) => { const R = k.delik.R; if (k.gunes.yon[1] < .06 || (R > 2.5 && R < 260)) aracYaz(k.T, k.kam.goz, k.gunes.yon[1] < .06); else AC.hSay = 0; };
  // su kancasında, sudan önce: ışıklar suya da yansısın
  let kayitli = false; S.ciz = (Mo, k) => { if (!kayitli) { kayitli = true; Promise.resolve().then(() => Mo.katmanlar.unshift({ ad: 'dalga perdesi', parcacik: (m, q, h) => S.perde(m, q, h) })); /* en başa: gaz ve toz cephenin önünde kalsın */ } const y = k.gunes.yon[1], ak = M.yumusak(.055, -.045, y); if (ak < .01) return false; const Hd = Mo.H_, en = Math.max(1.15, 1.35 * Mo.H / 1080), pk = Mo.H / (2 * Math.tan(k.kam.fov / 2));
    G.bagla(Hd.ileriT); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); gl.depthMask(false);
    gl.disable(gl.DEPTH_TEST); G.bagla(Hd.isik); G.gecis(P.kubbe, { uDer: Hd.dokular.der, uGuc: M.yumusak(-.02, -.13, y) }); G.bagla(Hd.ileriT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS);
    const u = { ...(Mo.uZemin || {}), uEn: en, uN: [ak, S.guc, 3, .62] }; G.ata(P.nokta, u); G.vao(vN); gl.drawArrays(gl.POINTS, 0, S.say); G.vao(vC); gl.drawArrays(gl.POINTS, 0, arac.length); G.vao(null); gl.disable(gl.BLEND); gl.depthMask(true); Mo.D.cizim += 2; return true; };
  // cephenin perdesi: sudan sonra, mercekten önce. Dalga yokken çizilmez (ilk gece karesinde bir kez boş çizilir: program ekran kartında hazır beklesin)
  let isindi = false; S.perde = (Mo, k, h) => { const v = Mo.K.veri, o = Mo.K.yer.uDalga.o, var_ = v[o + 2] >= 0 && v[Mo.K.yer.uDalga2.o + 1] > 0; if (!var_ && isindi) return; isindi = true; const N = telefon ? 360 : 960, kat = var_ ? (telefon ? 2 : 3) : 1; G.bagla(h); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    G.ata(P.perde, { ...(Mo.uZemin || {}), uDer: Mo.H_.dokular.der, uTz: [N, kat, 0, 0] }); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (N + 1) * 2, kat); gl.blendFuncSeparate(gl.ONE, gl.SRC_ALPHA, gl.ZERO, gl.ONE); G.gecis(P.cephe, { uDer: Mo.H_.dokular.der }); G.vao(null); gl.disable(gl.BLEND); };
  S.guc = 2.4; return S;
}
