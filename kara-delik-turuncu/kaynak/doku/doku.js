// Yordamsal malzeme dokuları. dokuKur(G,{boyut}) -> iki doku dizisi + tablolar. GLSL: `#include <doku>`.
import { parca } from '../cekirdek/gl.js';
import './gurultu.js';
import { KUMELER } from './tarif.js';
import { MALZEME, MALZEME_NO } from './liste.js';

export const AYRINTI = 4, KATMAN = MALZEME.length + AYRINTI; // son 4 katman yakın plan ayrıntısı
const AYRINTI_BOY = 0.12;
// yuk: yükseklik kanalının metre karşılığı. kir: tekrar kırma (0 yapılı desen, 1 kaydırmalı okuma). boya: renk çarpanı biçimi
// (0 düz çarpım, 1 yalnız nötr boyalı yeri boyar: pas/tahta/tuğla kendi renginde kalır, 2 pötikare: yalnız koyu ipliği boyar). ay: ayrıntı katmanı, ag: gücü
const EK = {
  duz: [2e-4, 1, 0, 2, .3], porselen: [1.5e-4, 1, 0, 2, .25], celik_parlak: [2e-5, 1, 0, 2, .7], celik_firca: [3e-5, 0, 0, 2, .4], demir_dokum: [1.6e-3, 1, 0, 0, .35],
  pirinc: [6e-4, 1, 0, 2, .7], bakir: [1.4e-3, 1, 0, 2, .7], ahsap_cilali: [5e-4, 0, 0, 1, .75], ahsap_ham: [4e-3, 0, 0, 1, 1], ahsap_boyali: [3.5e-3, 0, 1, 1, .5],
  mermer: [5e-5, 0, 0, 3, .35], tas_kesme: [.018, 0, 0, 0, 1], tas_moloz: [.075, 0, 0, 0, 1], arnavut: [.035, 0, 0, 0, .9], asfalt: [8e-3, 1, 0, 0, 1], beton: [.010, 0, 0, 0, .8],
  tugla: [.012, 0, 0, 0, 1], siva: [.010, 1, 0, 0, .8], siva_eski: [.035, 0, 1, 0, .8], kiremit: [.11, 0, 0, 0, .8], potikare: [6e-4, 0, 2, -1, 0], kumas: [8e-4, 0, 0, -1, 0],
  hasir: [5e-3, 0, 0, 1, .6], kabuk: [4.5e-3, 1, 0, 0, .8], toprak: [.03, 1, 0, 0, 1], cimen: [.022, 1, 0, 1, .4], kursun: [.045, 0, 0, 2, .5], boya_metal: [8e-5, 1, 0, 2, .3],
  lastik: [4e-3, 0, 0, 0, .5], simit: [3e-3, 0, 0, -1, 0], gazete: [2e-4, 0, 0, 1, .3], kaya: [.30, 1, 0, 0, 1], ic_tas: [.09, 1, 0, 3, 1], ic_ahsap: [6e-3, 0, 0, 1, 1], pas: [3e-3, 1, 0, 0, .9], gemi_boya: [.02, 0, 1, 2, .3],
};
const YUK = MALZEME.map(m => EK[m.ad][0]).concat([4e-4, 3e-4, 2e-5, 6e-6]), BOY = MALZEME.map(m => m.boy).concat(Array(AYRINTI).fill(AYRINTI_BOY));
const ORTAK_FS = (glsl) => `#include <dokuGurultu>
${glsl}
uniform int uKat,uOrnek;uniform float uPx;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec4 a=vec4(0),b=vec4(0);
  for(int y=0;y<uOrnek;y++)for(int x=0;x<uOrnek;x++){Y t=yap(uKat,fract((gl_FragCoord.xy-.5+(vec2(x,y)+.5)/float(uOrnek))*uPx));a+=vec4(clamp(t.c,0.,1.),clamp(t.h,0.,1.));b+=vec4(clamp(t.r,.03,1.),t.ao,0.,1.);}
  a/=b.w;b/=b.w;float h=a.w*65535.;float u=floor(h/256.);o0=vec4(sqrt(a.rgb),a.w);o1=vec4(u/255.,floor(h-u*256.)/255.,b.x,b.y);}`;
// yükseklikten normal ve ortam kapanması (ufuk açısı, 10 yön x 5 yarıçap; döşeme sarar)
const NORMAL_FS = `uniform sampler2D uH;uniform float uEgim;uniform int uN;in vec2 vUv;out vec4 o;
float H(ivec2 p){vec2 t=texelFetch(uH,p&(uN-1),0).xy;return(t.x*65280.+t.y*255.)/65535.;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);float c=H(p),l=H(p+ivec2(-1,0)),r=H(p+ivec2(1,0)),a=H(p+ivec2(0,-1)),u=H(p+ivec2(0,1)),la=H(p+ivec2(-1,-1)),ra=H(p+ivec2(1,-1)),lu=H(p+ivec2(-1,1)),ru=H(p+ivec2(1,1));
  vec2 g=vec2((r-l)*2.+(ra-la)+(ru-lu),(u-a)*2.+(lu-la)+(ru-ra))*.125*uEgim;vec3 n=normalize(vec3(-g,1.));
  float t=0.;for(int i=0;i<10;i++){float w=float(i)*.62831853+.3,m=0.;vec2 e=vec2(cos(w),sin(w));float R=1.5;for(int j=0;j<5;j++){m=max(m,(H(p+ivec2(round(e*R)))-c)*uEgim/R);R*=2.1;}t+=m/sqrt(1.+m*m);}
  vec4 s=texelFetch(uH,p,0);o=vec4(n.xy*.5+.5,s.z,s.w*pow(max(0.,1.-t*.1),1.25));}`;
// mip: normal ortalaması; kaybolan eğim dağılımı pürüze eklenir (uzakta kum gibi parlama olmaz)
const MIP_FS = `uniform sampler2DArray uD;uniform int uKat,uSv;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;vec3 n=vec3(0);float a2=0.,k=0.;for(int i=0;i<4;i++){vec4 t=texelFetch(uD,ivec3(p+ivec2(i&1,i>>1),uKat),uSv);vec2 x=t.xy*2.-1.;n+=vec3(x,sqrt(max(0.,1.-dot(x,x))));float a=t.z*t.z;a2+=a*a;k+=t.w;}
  n*=.25;float L=length(n);a2=a2*.25+min(.18,.9*(1.-L)/max(L,.2));o=vec4(n.xy/L*.5+.5,sqrt(sqrt(min(1.,a2))),k*.25);}`;

export function dokuKur(G, { boyut = 1024, ornek = 2, bekle = true } = {}) {
  const { gl } = G, N = boyut, sv = Math.log2(N) + 1, P = {}, t0 = performance.now();
  const dizi = () => G.doku({ tur: 'dizi', w: N, h: N, k: KATMAN, bicim: 'rgba8', sarma: 'tekrar', mip: true, aniso: 8 });
  const albedo = dizi(), normal = dizi(), H = G.doku({ w: N, h: N, bicim: 'rgba8', filtre: 'yakin', sarma: 'tekrar' });
  const isler = KUMELER.map(K => ({ K, P: G.program({ ad: 'doku-' + K.ad, fs: ORTAK_FS(K.glsl) }), bitti: false }));
  const pN = G.program({ ad: 'doku-normal', fs: NORMAL_FS }), pM = G.program({ ad: 'doku-mip', fs: MIP_FS });
  const f1 = gl.createFramebuffer(), f2 = gl.createFramebuffer(), FB = gl.FRAMEBUFFER, C0 = gl.COLOR_ATTACHMENT0;
  const D = { albedo, normal, boyut: N, katman: KATMAN, hazir: false, ilerleme: 0, sure: { derle: 0, cizim: 0, toplam: 0 },
    malzemeTablosu: new Float32Array(KATMAN * 4), malzemeTablosu2: new Float32Array(KATMAN * 4) };
  // tablo1: 1/boy, yükseklik (m), pürüz, metal   tablo2: tekrar kırma, boya biçimi, ayrıntı katmanı (-1 yok), ayrıntı gücü
  for (let i = 0; i < KATMAN; i++) { const m = MALZEME[i], e = m && EK[m.ad]; D.malzemeTablosu.set([1 / BOY[i], YUK[i], m ? m.puruz : .5, m ? m.metal : 0], i * 4); D.malzemeTablosu2.set(m ? [e[1], e[2], e[3] < 0 ? -1 : MALZEME.length + e[3], e[4]] : [0, 0, -1, 0], i * 4); }
  D.uniform = { uDokuA: albedo, uDokuN: normal, uMalzeme: D.malzemeTablosu, uMalzeme2: D.malzemeTablosu2 };
  const katmanCiz = (I, k) => {
    gl.bindFramebuffer(FB, f1); gl.framebufferTextureLayer(FB, C0, albedo.d, 0, k); gl.framebufferTexture2D(FB, C0 + 1, gl.TEXTURE_2D, H.d, 0); gl.drawBuffers([C0, C0 + 1]);
    gl.viewport(0, 0, N, N); G.gecis(I.P, { uKat: k, uOrnek: ornek, uPx: 1 / N });
    gl.bindFramebuffer(FB, f2); gl.framebufferTextureLayer(FB, C0, normal.d, 0, k); G.gecis(pN, { uH: H, uEgim: YUK[k] / (BOY[k] / N), uN: N });
  };
  const mipler = () => {
    G.mipYap(albedo); G.kullan(pM); const T = normal.tur, ayar = (p, v) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, normal.d); gl.texParameteri(T, p, v); };
    for (let m = 1; m < sv; m++) { // okunan seviye bağlı seviyeden ayrı: geri besleme yok
      ayar(gl.TEXTURE_BASE_LEVEL, m - 1); ayar(gl.TEXTURE_MAX_LEVEL, m - 1); gl.bindFramebuffer(FB, f2); const w = Math.max(1, N >> m); gl.viewport(0, 0, w, w);
      for (let k = 0; k < KATMAN; k++) { gl.framebufferTextureLayer(FB, C0, normal.d, m, k); G.gecis(pM, { uD: normal, uKat: k, uSv: 0 }); }
    }
    ayar(gl.TEXTURE_BASE_LEVEL, 0); ayar(gl.TEXTURE_MAX_LEVEL, 1000); // değişmez dokuda kendi son seviyesine kırpılır
  };
  const sirada = isler.flatMap(I => I.K.k.map(k => [I, k])); let sayac = 0;
  // Kareye bölünmüş üretim: her çağrıda derlemesi bitmiş kümelerden en çok `adet` katman çizer. Bitince true.
  D.ilerle = (adet = 3) => {
    if (D.hazir) return true; if (!pN.bitti() || !pM.bitti()) return false;
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
    for (let i = 0; i < sirada.length && adet > 0;) { if (!sirada[i][0].P.bitti()) { i++; continue; } const [I, k] = sirada.splice(i, 1)[0]; G.olc(`doku ${k} ${I.K.ad}`, () => katmanCiz(I, k)); sayac++; adet--; }
    D.ilerleme = sayac / (KATMAN + 1);
    if (!sirada.length) { G.olc('doku-mip', mipler); D.hazir = true; D.ilerleme = 1; D.sure.toplam = performance.now() - t0; gl.deleteFramebuffer(f1); gl.deleteFramebuffer(f2); G.sil(H); for (const I of isler) gl.deleteProgram(I.P.p); gl.bindFramebuffer(FB, null); }
    return D.hazir;
  };
  D.bitir = () => { const t = performance.now(); isler.forEach(I => I.P.kur()); pN.kur(); pM.kur(); const t2 = performance.now(); D.sure.derle = t2 - t0; pN.bitti = pM.bitti = () => true; isler.forEach(I => { I.P.bitti = () => true; }); D.ilerle(1e3); D.sure.cizim = performance.now() - t2; return D; };
  if (bekle) D.bitir();
  return D;
}

export const DOKU_GLSL = parca('doku', /* glsl */`
#ifndef DOKU_VAR
#define DOKU_VAR
uniform sampler2DArray uDokuA,uDokuN;uniform vec4 uMalzeme[${KATMAN}],uMalzeme2[${KATMAN}];
vec3 dokuNorm(vec2 e){e=e*2.-1.;return vec3(e,sqrt(max(.0,1.-dot(e,e))));}
// Türevli okuma: döngü/dal içinde güvenli. uvM metre; V yukarı.
void dokuOkuT(int k,vec2 uvM,vec2 dx,vec2 dy,out vec3 albedo,out vec3 nTS,out float puruz,out float ao,out float yuk){
  float s=uMalzeme[k].x;vec3 u=vec3(uvM*s,float(k));vec4 a=textureGrad(uDokuA,u,dx*s,dy*s),n=textureGrad(uDokuN,u,dx*s,dy*s);albedo=a.rgb*a.rgb;yuk=a.a;nTS=dokuNorm(n.xy);puruz=n.z;ao=n.w;}
void dokuOku(int k,vec2 uvM,out vec3 albedo,out vec3 nTS,out float puruz,out float ao,out float yuk){dokuOkuT(k,uvM,dFdx(uvM),dFdy(uvM),albedo,nTS,puruz,ao,yuk);}
float dokuHs(vec2 i){uvec2 q=uvec2(ivec2(i))*uvec2(1597334673U,3812015801U);uint n=(q.x^q.y)*1597334673U;return float(n>>8)*5.9604645e-8;}
float dokuGr(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(dokuHs(i),dokuHs(i+vec2(1,0)),f.x),mix(dokuHs(i+vec2(0,1)),dokuHs(i+vec2(1,1)),f.x),f.y);}
// Tekrarı kıran okuma: iki rastgele kaydırma, yükseklik ağırlıklı geçiş. Yapılı desenlerde (örgü, tahta, kiremit...) düz okur.
void dokuOkuR(int k,vec2 uvM,out vec3 albedo,out vec3 nTS,out float puruz,out float ao,out float yuk){
  vec2 dx=dFdx(uvM),dy=dFdy(uvM);if(uMalzeme2[k].x<.5){dokuOkuT(k,uvM,dx,dy,albedo,nTS,puruz,ao,yuk);return;}
  float s=uMalzeme[k].x,g=dokuGr(uvM*s*1.35)*8.,i=floor(g),f=g-i;vec2 a=vec2(dokuHs(vec2(i,3.)),dokuHs(vec2(i,7.)))/s,b=vec2(dokuHs(vec2(i+1.,3.)),dokuHs(vec2(i+1.,7.)))/s;
  vec3 c2,n2;float p2,o2,h2;dokuOkuT(k,uvM+a,dx,dy,albedo,nTS,puruz,ao,yuk);dokuOkuT(k,uvM+b,dx,dy,c2,n2,p2,o2,h2);
  float w=smoothstep(.2,.8,f+.7*(h2-yuk)*(1.-abs(2.*f-1.)));albedo=mix(albedo,c2,w);nTS=normalize(mix(nTS,n2,w));puruz=mix(puruz,p2,w);ao=mix(ao,o2,w);yuk=mix(yuk,h2,w);}
// Yakın plan: doku tekseli ekranda büyüyünce ince tane/lif/çizik ekler. Uzakta bedava sayılır (erken çıkar).
void dokuAyrinti(int k,vec2 uvM,vec2 dx,vec2 dy,inout vec3 albedo,inout vec3 nTS,inout float puruz){
  vec4 m=uMalzeme2[k];if(m.z<0.)return;float px=max(length(dx),length(dy)),g=m.w*(1.-smoothstep(2.5e-4,1.1e-3,px));if(g<=.01)return;int d=int(m.z+.5);float s=uMalzeme[d].x;
  vec3 u=vec3(uvM*s,float(d));vec3 c=textureGrad(uDokuA,u,dx*s,dy*s).rgb;vec4 n=textureGrad(uDokuN,u,dx*s,dy*s);albedo=clamp(albedo*mix(1.,c.g*c.g*2.,g),0.,1.);vec2 e=(n.xy*2.-1.)*g;nTS=normalize(vec3(nTS.xy+e*nTS.z,nTS.z));puruz=clamp(puruz*(1.+(n.z-.5)*g*1.2),.04,1.);}
// Üç düzlemli okuma. p dünya/nesne konumu (m), N birim normal; çıkan N2 aynı uzayda. Yan yüzlerde V=y, üstte U=x V=-z.
void dokuOkuUc(int k,vec3 p,vec3 N,out vec3 albedo,out vec3 N2,out float puruz,out float ao,out float yuk){
  vec3 dx=dFdx(p),dy=dFdy(p),w=pow(abs(N),vec3(6.));w/=w.x+w.y+w.z;w=max(w-.03,0.);w/=w.x+w.y+w.z;vec3 s=vec3(N.x<0.?-1.:1.,N.y<0.?-1.:1.,N.z<0.?-1.:1.),c,n;float r,o,h;albedo=vec3(0);N2=vec3(0);puruz=ao=yuk=0.;
  if(w.x>0.){dokuOkuT(k,vec2(-p.z*s.x,p.y),vec2(-dx.z*s.x,dx.y),vec2(-dy.z*s.x,dy.y),c,n,r,o,h);albedo+=w.x*c;N2+=w.x*vec3(n.z*s.x+N.x-s.x*1.,n.y+N.y,-n.x*s.x+N.z);puruz+=w.x*r;ao+=w.x*o;yuk+=w.x*h;}
  if(w.y>0.){dokuOkuT(k,vec2(p.x,-p.z*s.y),vec2(dx.x,-dx.z*s.y),vec2(dy.x,-dy.z*s.y),c,n,r,o,h);albedo+=w.y*c;N2+=w.y*vec3(n.x+N.x,n.z*s.y+N.y-s.y*1.,-n.y*s.y+N.z);puruz+=w.y*r;ao+=w.y*o;yuk+=w.y*h;}
  if(w.z>0.){dokuOkuT(k,vec2(p.x*s.z,p.y),vec2(dx.x*s.z,dx.y),vec2(dy.x*s.z,dy.y),c,n,r,o,h);albedo+=w.z*c;N2+=w.z*vec3(n.x*s.z+N.x,n.y+N.y,n.z*s.z+N.z-s.z*1.);puruz+=w.z*r;ao+=w.z*o;yuk+=w.z*h;}
  N2=normalize(N2+1e-6*N);}
// Renk çarpanı: boyanan malzemelerde yalnız boyayı (nötr alanı) renklendirir; pas, çıplak tahta, tuğla kendi renginde kalır.
vec3 dokuBoya(int k,vec3 albedo,vec3 renk){float t=uMalzeme2[k].y;if(t<.5)return albedo*renk;float mx=max(albedo.r,max(albedo.g,albedo.b)),mn=min(albedo.r,min(albedo.g,albedo.b));
  if(t<1.5)return albedo*mix(renk,vec3(1),smoothstep(.22,.42,(mx-mn)/max(mx,1e-3)));
  return mix(albedo*renk*3.2,albedo,smoothstep(.30,.44,mx));}
#endif
`);
export { MALZEME, MALZEME_NO };
