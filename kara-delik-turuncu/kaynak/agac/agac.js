// Çınarın ekran kartı tarafı: tamponlar, çizimler, ışık kurabiyesi. Bkz. dosya sonundaki kullanım.
import { parca } from '../cekirdek/gl.js'; import { zar, birim, sinir } from '../cekirdek/mat.js';
import { cinarUret, CINAR, GENC, yaprakPaket } from './cinar.js'; import { yaprakGeo } from './yaprak.js'; import { menzil } from '../yutma/yutma.js';
export { CINAR, GENC };

// --- kabuk: çınarın pul pul kamuflajı (yordamsal; dinlenme konumunda) ---------------------------
parca('kabukYuz', /* glsl */`
float kabukGur(vec3 p,int n){ return fbm(p,n); }
void kabukYuzey(vec3 q,float yr,float px,out vec3 al,out float pu,out float yuk){
  vec3 s=q*vec3(1.,.66,1.); float ince=smoothstep(.05,.012,yr); vec3 b=vec3(gur(s*11.),gur(s*11.+31.),gur(s*11.+67.))-.5; float olc=mix(5.6,9.5,smoothstep(.3,.06,yr)); s+=(b*.055+(vec3(gur(s*37.),gur(s*37.+31.),gur(s*37.+67.))-.5)*.022*(1.-smoothstep(.006,.03,px)));
  float n1=fbm(s*olc,3),n2=fbm(s*olc*1.6+19.,3),n4=fbm(s*olc*2.3+47.,2),n3=px<.02?fbm(q*52.,2):.5; float e=max(.010,px*olc*.6);
  float A=smoothstep(.50-e,.50+e,n1),B=smoothstep(.55-e,.55+e,n2),C2=smoothstep(.60-e,.60+e,n4); float yasli=smoothstep(1.5,.0,q.y+(n1-.5)*3.0)*smoothstep(.2,.4,yr);
  vec3 krem=mix(vec3(.60,.55,.42),vec3(.44,.42,.29),n4),zey=mix(vec3(.275,.265,.155),vec3(.20,.21,.11),n2),gri=vec3(.205,.168,.122),koyu=vec3(.115,.088,.062);
  al=mix(krem,zey,A); al=mix(al,gri,B); al=mix(al,mix(gri,krem,.5),C2*.6); yuk=A*.45+B*.55+C2*.4; float gol=.45*smoothstep(.030,.0,abs(n1-.485))*(1.-B)+.40*smoothstep(.030,.0,abs(n2-.535)); al*=1.-gol*n3*1.5*(1.-smoothstep(.004,.03,px)); // pul gölgesi yalnız kalkan kenarda
  if(yasli>0.){ float ct=fbm(q*vec3(17.,5.2,17.)+b*2.4,4),c2=smoothstep(.0,.14,abs(ct-.5)); vec3 yb=mix(koyu*.55,mix(koyu*1.2,gri*1.15,n2),c2); al=mix(al,yb,yasli*.82); yuk=mix(yuk,c2*1.5,yasli); }
  al*=.72+.56*n3; al=mix(al,vec3(.13,.095,.06)*(.7+.6*n1),ince*.85); yuk+=(n3-.5)*.35; pu=.82; al*=mix(1.,.75,smoothstep(.2,-.1,q.y));
}`);

const yb = (s, v) => s.replace('YUTBAS', v ? '#include <yutma>' : ''); // yutma parçaları yalnız istenirse eklenir
const VS_DAL = /* glsl */`
#include <Kare>
#include <ortak>
YUTBAS
#include <agacHareket>
layout(location=0) in vec3 aK; layout(location=1) in vec4 aN; layout(location=2) in vec4 aO; layout(location=3) in vec2 aUv; layout(location=4) in vec4 aM;
uniform mat4 uCizM;
out vec3 vP; out vec3 vN; out vec3 vQ; out vec2 vUv; out float vGok; out float vYr; out float vIsi; out vec4 vSimdi; out vec4 vOnce;
void yer(float T,vec4 delik,out vec3 p,out vec3 n,out float isi,out float yok){ vec3 w=uAgac.xyz+agacDon(aK); n=agacDon(normalize(aN.xyz)); float e=aO.x*4.,k; p=w+agacSalla(w,e,T)+agacCekim(w,e,delik,k); isi=0.; yok=0.;
#ifdef YUTMA
  if(uAgacYut.x<1e8||uAgacYut.z>0.){ Nesne o=agacNesne(aO.z); yut(p,n,uAgac.xyz+agacDon(aM.xyz*327.67),vec3(0,1,0),vec4(aO.w,fract(aO.w*37.3),fract(aO.w*91.7),fract(aO.w*11.3)),1,o,T,delik,uDisk.xyz,isi,yok); }
#endif
}
void main(){ float y; yer(uZaman.x,uDelik,vP,vN,vIsi,y); vQ=aK; vUv=aUv*327.67; vGok=aO.y; vYr=aM.w*32.767*.1; if(y>.5){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef CIZM
  gl_Position=uCizM*vec4(vP,1.); vSimdi=vOnce=vec4(1);
#else
  vec3 pE,nE; float i2,y2; yer(uZaman.y,uDelikE,pE,nE,i2,y2); gl_Position=uGI*vec4(vP,1.); vSimdi=uGI0*vec4(vP,1.); vOnce=uGIe*vec4(pE,1.);
#endif
}`;
const VS_YAP = /* glsl */`
#include <Kare>
#include <ortak>
YUTBAS
#include <yaprakKose>
uniform mat4 uCizM;
out vec3 vP; out vec3 vN; out vec2 vU; flat out vec4 vV; out float vIsi; out vec4 vSimdi; out vec4 vOnce;
void main(){ float y; yaprakTam(uZaman.x,uDelik,vP,vN,vIsi,y); vU=aY.xy; vV=iV; if(y>.5){ gl_Position=vec4(0,0,-2,1); return; }
#ifdef CIZM
  gl_Position=uCizM*vec4(vP,1.); vSimdi=vOnce=vec4(1);
#else
  vec3 pE,nE; float i2,y2; yaprakTam(uZaman.y,uDelikE,pE,nE,i2,y2); gl_Position=uGI*vec4(vP,1.); vSimdi=uGI0*vec4(vP,1.); vOnce=uGIe*vec4(pE,1.);
#endif
}`;
// Ortak yüzey: agacYuzey(...) sonunda ASon çağrılır (G-tamponu ya da ileri ışık).
const FS_YAP = /* glsl */`
#include <Kare>
#include <ortak>
#include <yaprakYuz>
in vec3 vP; in vec3 vN; in vec2 vU; flat in vec4 vV; in float vIsi; in vec4 vSimdi; in vec4 vOnce;
struct AYuz { vec3 P,N,renk,gecRenk; float puruz,gok,gecir,isi; vec2 hiz; };
#include <SON>
void main(){ AYuz s; vec3 e; vec2 eg; yaprakYuzey(vU,vV,gl_FrontFacing,s.renk,s.gecRenk,s.puruz,eg); s.P=vP; s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; vec3 t,b; taban(s.N,t,b); s.N=normalize(s.N+t*eg.x+b*eg.y); s.gok=vV.w; s.gecir=vU.y<-.09?0.:1.; s.isi=vIsi; s.hiz=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; agacSon(s); }`;
const FS_DAL = /* glsl */`
#include <Kare>
#include <ortak>
#include <kabukYuz>
in vec3 vP; in vec3 vN; in vec3 vQ; in vec2 vUv; in float vGok; in float vYr; in float vIsi; in vec4 vSimdi; in vec4 vOnce;
struct AYuz { vec3 P,N,renk,gecRenk; float puruz,gok,gecir,isi; vec2 hiz; };
#include <SON>
void main(){ AYuz s; float yk; float px=max(length(dFdx(vQ)),length(dFdy(vQ))); kabukYuzey(vQ,vYr,px,s.renk,s.puruz,yk); vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx); float d=dot(dx,r1),h=yk*.007*(1.-smoothstep(.004,.02,px))*smoothstep(.15,.45,abs(dot(N,normalize(uKam.xyz-vP)))); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); s.N=normalize(max(abs(d),1e-9)*N-clamp(g,-abs(d)*.8,abs(d)*.8));
  s.P=vP; s.gecRenk=vec3(0); s.gok=vGok; s.gecir=0.; s.isi=vIsi; s.hiz=(vSimdi.xy/vSimdi.w-vOnce.xy/vOnce.w)*.5; agacSon(s); }`;
// Çekirdeğin G-tamponuna yazar (kaynak/cekirdek/kati.js 'gpaket' düzeni). Arkadan ışıkta geçirgen renk albedoya geçer.
export const SON_G = /* glsl */`
#include <gpaket>
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec3 o2; layout(location=3) out vec2 o3;
void agacSon(AYuz s){ float ar=smoothstep(.1,-.25,dot(s.N,uGunes.xyz))*s.gecir; vec3 r=mix(s.renk,s.gecRenk,ar); o0=vec4(sqrt(clamp(r,0.,1.)),mix(.35,1.,s.gok)); o1=gPaketB(s.N,s.puruz,0.,s.gecir); o2=vec3(1.,.35,.08)*s.isi*s.isi*6.; o3=s.hiz; }`;

// ilk masanın üstüne düşecek yaprak gölgeleri: [güneşe dik, güneşe doğru] m, masa merkezine göre
const MASA_GOLGE = [[-.31, .12], [.33, -.16], [.26, .30]];
export function agacKur(G, secenek = {}) {
  const gl = G.gl, tel = !!secenek.telefon, konum = secenek.konum || [-4.6, 0, 4.2], aci = secenek.aci || 0, yut = !!secenek.yutma;
  const gunes = birim(secenek.gunes || [-0.912, 0.242, 0.332]), bardak = secenek.bardak || [0, 0.8, 0]; const cR = (v, a) => { const c = Math.cos(-a), s = Math.sin(-a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; };
  const masa = secenek.masa || [0, 0, 0]; const temel = secenek.genc ? GENC : CINAR; const bak = secenek.bakis || bardak;
  const V = secenek.veri || cinarUret({ ...temel, ...(tel ? { sade: true, yaprak: secenek.genc ? 1500 : 8600, yaprakBoy: temel.yaprakBoy.map(x => x * 1.7), ...(secenek.genc ? {} : { cekici: 2100, adim: .42, oldur: .78 }) } : {}), ...(secenek.genc ? {} : { aciklik: { nokta: cR([bardak[0] - konum[0], bardak[1] - konum[1], bardak[2] - konum[2]], aci), yon: cR(gunes, aci), yaricap: .22, dikey: 1.4, hedef: (secenek.masaGolge || MASA_GOLGE).map(q => { const l = Math.hypot(gunes[0], gunes[2]), vx = gunes[0] / l, vz = gunes[2] / l; return cR([masa[0] - vz * q[0] + vx * q[1] - konum[0], bardak[1] - .03 - konum[1], masa[2] + vx * q[0] + vz * q[1] - konum[2]], aci); }) }, sarkik: { yon: cR(gunes, aci), aci: 1.0, alt: 2.15, ust: 4.6, adet: 620 } }), yakinOlcut: tel ? null : (v) => { const p = [v[0] + konum[0], v[1] + konum[1], v[2] + konum[2]]; return Math.hypot(p[0] - bak[0], (p[1] - bak[1]) * 1.1, p[2] - bak[2]) < (secenek.yakinR ?? 6.6); }, ...secenek.uret });
  const geo = { yakin: yaprakGeo(1), uzak: yaprakGeo(0, !tel), kahraman: yaprakGeo(3) };
  for (const g of Object.values(geo)) { g.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bufferData(gl.ARRAY_BUFFER, g.kose, gl.STATIC_DRAW); g.ib = gl.createBuffer(); G.vao(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.dizin, gl.STATIC_DRAW); }
  const obek = (veri, g, bas, adet) => { // yaprak öbeği: VAO + sayım
    let tb = veri; if (veri instanceof ArrayBuffer) { tb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, veri, gl.STATIC_DRAW); } const v = gl.createVertexArray(); G.vao(v); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, tb); const o = bas * 32; [[2, 4, gl.FLOAT, false, 0], [3, 4, gl.SHORT, true, 16], [4, 4, gl.UNSIGNED_BYTE, true, 24], [5, 4, gl.UNSIGNED_BYTE, true, 28]].forEach(([k, n, t, no, of]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, t, no, 32, o + of); gl.vertexAttribDivisor(k, 1); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); G.vao(null); return { v, g, adet, tb };
  };
  // dal tamponu: 32 bayt
  const d = V.dal, n = d.konum.length / 3, B = new ArrayBuffer(n * 32), F = new Float32Array(B), S8 = new Int8Array(B), U8 = new Uint8Array(B), S16 = new Int16Array(B); const b8 = (x) => Math.round(sinir(x, 0, 1) * 255);
  for (let i = 0; i < n; i++) { F[i * 8] = d.konum[i * 3]; F[i * 8 + 1] = d.konum[i * 3 + 1]; F[i * 8 + 2] = d.konum[i * 3 + 2]; for (let k = 0; k < 3; k++) S8[i * 32 + 12 + k] = d.normal[i * 3 + k] * 127; U8[i * 32 + 16] = b8(d.ozel[i * 4] / 4); U8[i * 32 + 17] = b8(d.ozel[i * 4 + 1]); U8[i * 32 + 18] = b8(d.ozel[i * 4 + 2]); U8[i * 32 + 19] = b8(d.merkez[i * 4 + 3]); S16[i * 16 + 10] = d.uv[i * 2] * 100; S16[i * 16 + 11] = d.uv[i * 2 + 1] * 100; for (let k = 0; k < 3; k++) S16[i * 16 + 12 + k] = d.merkez[i * 4 + k] * 100; S16[i * 16 + 15] = Math.min(32767, d.ozel[i * 4 + 3] * 10000); }
  const dv = gl.createVertexArray(), dvb = gl.createBuffer(), dib = gl.createBuffer(); G.vao(dv); gl.bindBuffer(gl.ARRAY_BUFFER, dvb); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16], [3, 2, gl.SHORT, true, 20], [4, 4, gl.SHORT, true, 24]].forEach(([k, m, t, no, of]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, m, t, no, 32, of); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.dizin, gl.STATIC_DRAW); G.vao(null);

  const yTb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, yTb); gl.bufferData(gl.ARRAY_BUFFER, V.yaprak, gl.STATIC_DRAW);
  const A = { veri: V, konum, aci, yut: [1e9, 1, 0, 0], yutDelik: [0, 0, 0, 0], yutHiz: [0, 0, 0, 0], obek: { yakin: obek(yTb, geo.yakin, 0, V.yakinSay), uzak: obek(yTb, geo.uzak, V.yakinSay, V.yaprakSay - V.yakinSay), hepsiUzak: obek(yTb, geo.uzak, 0, V.yaprakSay), hepsiYakin: obek(yTb, geo.yakin, 0, V.yaprakSay) } };
  A.ucgen = { yakin: V.yakinSay * geo.yakin.ucgen, uzak: (V.yaprakSay - V.yakinSay) * geo.uzak.ucgen, dal: d.dizin.length / 3 };
  const orn = secenek.genc ? 0 : tel ? 8 : 22; const Zu = zar(77); A.obek.ucan = orn ? obek(yaprakPaket(Array.from({ length: orn }, () => ({ k: [0, 5, 0], uc: [0, 0, 1], n: [0, 1, 0], boy: Zu.ara(.13, .2), ton: Zu.ara(.35, .9), r1: Zu(), r2: Zu(), gok: 1, esnek: 0, kopma: 0, kivrim: Zu.ara(.3, .7) }))), geo.yakin, 0, orn) : null;
  A.yaprakObegi = (L, ayrinti = 'yakin') => obek(yaprakPaket(L), geo[ayrinti], 0, L.length); // yer/masa yaprakları

  // --- programlar. son: GLSL (agacSon(AYuz)); ciz: uCizM ile (gölge/küp)
  A.programlar = (son, tanim = {}, bagYut = yut) => { const t = { ...tanim, YUTMA: bagYut }, f = (s) => s.replace('#include <SON>', () => son); return { dal: G.program({ ad: 'çınar dal', vs: yb(VS_DAL, bagYut), fs: f(FS_DAL), tanim: t }), yaprak: G.program({ ad: 'çınar yaprak', vs: yb(VS_YAP, bagYut), fs: f(FS_YAP), tanim: t }), ucan: G.program({ ad: 'uçan yaprak', vs: yb(VS_YAP, bagYut), fs: f(FS_YAP), tanim: { ...t, UCAN: true } }) }; };
  const bosFs = 'void main(){}'; A.golgeProgram = (bagYut = yut) => { const t = { CIZM: true, YUTMA: bagYut }; return { dal: G.program({ ad: 'dal gölge', vs: yb(VS_DAL, bagYut), fs: bosFs, tanim: t }), yaprak: G.program({ ad: 'yaprak gölge', vs: yb(VS_YAP, bagYut), fs: bosFs, tanim: t }), ucan: G.program({ ad: 'uçan gölge', vs: yb(VS_YAP, bagYut), fs: bosFs, tanim: { ...t, UCAN: true } }) }; };
  const ort = (o) => ({ uAgac: [...A.konum, A.aci], uAgacYut: A.yut, uAgacDelik: A.yutDelik, uAgacHiz: A.yutHiz, uYapOlcek: 1, uUcan: [secenek.yerY ?? 0.0, V.secenek.tac, V.secenek.altOrta * .8, V.secenek.boy * .7], ...o });
  const cizObek = (P, ob, o, adet) => { const nn = Math.min(ob.adet, adet ?? ob.adet); if (!nn) return; G.ata(P, ort(o)); G.vao(ob.v); gl.drawElementsInstanced(gl.TRIANGLES, ob.g.dizin.length, gl.UNSIGNED_SHORT, 0, nn); };
  A.cizObek = cizObek;
  // hepsi: bütün yapraklar yakın geometriyle (sokak çınarına yaklaşınca). oran: 0..1 yaprak payı; azaldıkça yapraklar büyür (kaplama alanı korunur). surgun: ince sürgünler
  A.ciz = (P, { u = {}, oran = 1, surgun = true, yakin = true, ucan = true, dal = true, yaprak = true, hepsi = false } = {}) => {
    if (dal) { G.ata(P.dal, ort(u)); G.vao(dv); gl.drawElements(gl.TRIANGLES, oran < .35 ? d.kalinSon : surgun ? d.dizin.length : d.dalSon, gl.UNSIGNED_INT, 0); }
    if (yaprak) { const o = { ...u, uYapOlcek: 1 / Math.sqrt(Math.max(.02, oran)) }; if (hepsi) cizObek(P.yaprak, A.obek.hepsiYakin, o, Math.ceil(V.yaprakSay * oran)); else if (yakin && oran > .7 && V.yakinSay) { cizObek(P.yaprak, A.obek.yakin, o, Math.ceil(V.yakinSay * oran)); cizObek(P.yaprak, A.obek.uzak, o, Math.ceil(A.obek.uzak.adet * oran)); } else if (V.yakinSay) { cizObek(P.yaprak, A.obek.hepsiUzak, o, Math.ceil(V.yakinSay * oran)); cizObek(P.yaprak, A.obek.uzak, o, Math.ceil(A.obek.uzak.adet * oran)); } else cizObek(P.yaprak, A.obek.uzak, o, Math.ceil(V.yaprakSay * oran)); }
    if (ucan && A.obek.ucan && P.ucan) cizObek(P.ucan, A.obek.ucan, u);
  };
  // Yakalanma kaydı: yapraklar önce, dallar sonra, gövde en son (toplam sure saniye). null = yerinde. hasar 0..1: kopmadan önce titreme.
  A.yutul = (o) => { if (!o) { A.yut = [1e9, 1, 0, 0]; return; } const t = V.secenek.tac * 1.2, k = A.konum; A.yut = [o.tYut, o.sure, o.hasar || 0, o.tohum ?? .37]; A.yutDelik = [...o.delikK, o.delikR]; A.yutHiz = [...(o.hiz || [0, 0, 0]), menzil([k[0] - t, k[1], k[2] - t], [k[0] + t, k[1] + V.secenek.boy, k[2] + t], o.delikK)]; };
  A.kurabiyeKur = (o = {}) => kurabiyeKur(G, A, o, { VS_DAL, VS_YAP, ort });
  return A;
}

// --- ışık kurabiyesi ---------------------------------------------------------------------------
// Yaprak ve dal gölgeleri masa düzlemine güneş doğrultusunda izdüşürülür; uzaklığa göre 4 katman, her biri güneş
// diskinin o uzaklıktaki yarı gölgesiyle (elips) yumuşatılır. Çıktı: r hepsi, g yakın iki katman, b uzak iki katman.
function kurabiyeKur(G, A, { boy = 24, coz = 2048, merkez = [0, 0], y0 = 0.75, tavan = 2.4, disk = 1.15, gecirgen = 0.05 } = {}, { VS_DAL, VS_YAP, ort }) {
  const gl = G.gl, fs = 'in vec3 vP; uniform vec4 uKat; uniform vec4 uDz; out vec4 o; void main(){ float d=(vP.y-uDz.x)*uDz.y; if(d<0.) discard; vec4 k=vec4(d<uKat.x,d>=uKat.x&&d<uKat.y,d>=uKat.y&&d<uKat.z,d>=uKat.z); o=vec4(1.-k*uDz.z); }'; // çarpımsal
  const t = { CIZM: true, YUTMA: false }, P = { dal: G.program({ ad: 'kurabiye dal', vs: yb(VS_DAL, false), fs, tanim: t }), yaprak: G.program({ ad: 'kurabiye yaprak', vs: yb(VS_YAP, false), fs, tanim: t }) };
  const B = G.program({ ad: 'kurabiye bulanık', fs: /* glsl */`in vec2 vUv; out vec4 o; uniform sampler2D uD; uniform vec4 uYr; uniform vec4 uE; uniform float uTaban;
    float yum(int k,float r){ vec2 e=vec2(r,r*uE.y)/uE.x; float bm=max(e.x,e.y)*uE.z; float lod=max(0.,log2(max(1.,min(e.x,e.y)*uE.z*.30))); float s=0.; for(int i=0;i<72;i++){ float a=float(i)*2.39996323,q=sqrt((float(i)+.5)/72.); s+=textureLod(uD,vUv+vec2(cos(a),sin(a))*q*e,lod)[k]; } return s/72.; }
    void main(){ vec4 a=vec4(yum(0,uYr.x),yum(1,uYr.y),yum(2,uYr.z),yum(3,uYr.w)); vec2 g=vec2(a.x*a.y,a.z*a.w); g=mix(vec2(uTaban),vec2(1),g); vec2 d=abs(vUv-.5)*2.; float k=smoothstep(1.,.9,max(d.x,d.y)); o=vec4(mix(vec3(1),vec3(g.x*g.y,g),k),1.); }` });
  const N = coz, ham = G.doku({ w: N, bicim: 'rgba8', mip: true }), son = G.doku({ w: N, bicim: 'rgba8', mip: true, aniso: 8 }), hH = G.hedef({ renkler: [ham] }), hS = G.hedef({ renkler: [son] });
  const K = { doku: son, m: null, b: [1, 0, 0, 0], kaydirma: [0, 0, 0, 0], gunes: null, coz: N, tavan };
  // Güneş yarım dereceden çok oynadıysa yeniler. uKare yüklendikten sonra çağır. Çizim durumunu geri almak çağıranın işi.
  K.guncelle = (gunes, yaricap = 0.00465, zorla = false) => {
    const s = birim(gunes); if (s[1] < 0.05) { K.b[0] = 0; return false; } K.b[0] = sinir((s[1] - .05) / .05, 0, 1);
    if (!zorla && K.gunes && s[0] * K.gunes[0] + s[1] * K.gunes[1] + s[2] * K.gunes[2] > Math.cos(.006)) return false; K.gunes = s;
    const l = Math.hypot(s[0], s[2]) || 1, vx = s[0] / l, vz = s[2] / l, ux = -vz, uz = vx, ky = l / s[1], cu = ux * merkez[0] + uz * merkez[1], cv = vx * merkez[0] + vz * merkez[1], q = 1 / boy; // v güneşe doğru, u dik
    K.m = [ux * q, vx * q, 0, 0, 0, -ky * q, 1 / tavan, 0, uz * q, vz * q, 0, 0, .5 - cu * q, .5 - (cv - ky * y0) * q, 0, 1];
    const M = K.m.slice(); M[2] = M[6] = M[10] = 0; for (const c of [0, 4, 8, 12]) { M[c] = 2 * K.m[c] - (c === 12 ? 1 : 0); M[c + 1] = 2 * K.m[c + 1] - (c === 12 ? 1 : 0); } M[14] = .5;
    const kat = [11, 19, 31]; G.bagla(hH); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
    A.ciz(P, { u: { uCizM: M, uKat: [...kat, 0], uDz: [y0, 1 / s[1], 1, 0] }, ucan: false, surgun: true }); gl.disable(gl.BLEND); G.mipYap(ham);
    const yr = [7, 15, 25, 42].map(x => x * yaricap * disk); G.gecis(B, { uD: ham, uYr: yr, uE: [boy, 1 / s[1], N, 0], uTaban: gecirgen }, hS); G.mipYap(son); return true;
  };
  // rüzgarla iki katmanın kayması (uv): T'nin kapalı fonksiyonu. [yakın xy, uzak xy]
  K.ruzgar = (T, ruz) => { const g = .5 + .35 * Math.sin(T * .41) + .2 * Math.sin(T * .83 + 2), a = (.35 + .15 * ruz[2]) / boy; K.kaydirma = [a * (.05 * g + .03 * Math.sin(T * 1.25)), a * (.09 * g + .05 * Math.sin(T * 1.6 + 1)), a * (.16 * g + .05 * Math.sin(T * 1.05 + 2)), a * (.22 * g + .07 * Math.sin(T * .9))]; K.b[1] = K.kaydirma[0]; K.b[2] = K.kaydirma[1]; return K.kaydirma; };
  return K;
}
// İki katmanlı okuma (benekler ayrı ayrı kayar): çekirdekteki kurabiye() yerine kullanılabilir.
parca('agacKurabiye', /* glsl */`
uniform vec4 uKurabiyeK; float agacBenek(sampler2D k,mat4 m,vec3 p){ vec3 q=(m*vec4(p,1.)).xyz; if(q.z>1.||abs(q.x-.5)>.5||abs(q.y-.5)>.5) return 1.; return texture(k,q.xy+uKurabiyeK.xy).g*texture(k,q.xy+uKurabiyeK.zw).b; }`);

// --- yere düşmüş yapraklar ------------------------------------------------------------------------
// Bütün konumlar dünya eksenindedir (ağacın yerinden bağımsız). alan [x0,z0,x1,z1]; govde [x,z,taç yarıçapı]; yigin [[x,z,yarıçap,adet],...] duvar dibi/rüzgar altı; engel(x,z)=>true boş bırakır; y(x,z) zemin
export function yerYapragi({ alan = [-10, -10, 10, 10], adet = 3200, govde = [-4.6, 4.2, 8.2], yigin = [], engel = null, y = () => 0, tohum = 31 } = {}) {
  const Z = zar(tohum), L = []; const koy = (x, z, h, egim) => { const a = Z() * 6.2832, ters = Z() < .38 ? -1 : 1, e1 = Z.ara(-egim, egim), e2 = Z.ara(-egim, egim); const n = birim([e1, ters, e2]); let uc = [Math.cos(a), 0, Math.sin(a)]; const k = uc[0] * n[0] + uc[2] * n[2]; uc = birim([uc[0] - n[0] * k, -n[1] * k, uc[2] - n[2] * k]); const boy = Z.ara(.115, .2), kuru = Z(); L.push({ k: [x, y(x, z) + h + .006 + boy * (ters < 0 ? .05 : .01) + boy * .7 * Math.max(-uc[1], uc[1] * .25, Math.abs(uc[2] * n[0] - uc[0] * n[2]) * .55), z], uc, n, boy, ton: sinir(.44 + .56 * Math.pow(kuru, .65) + Z.ara(-.1, .1), 0, 1), r1: Z(), r2: Z(), gok: sinir(.75 + h * 4, 0, 1), esnek: 0, kopma: .05 + .25 * Z(), kivrim: ters > 0 ? Z.ara(.25, .95) : Z.ara(.0, .3), tur: 1 }); };
  const kume = Array.from({ length: 46 }, () => { const a = Z() * 6.2832, r = Math.sqrt(Z()) * govde[2] * 1.15; return [govde[0] + Math.cos(a) * r, govde[1] + Math.sin(a) * r, Z.ara(.3, 1.3), Z()]; });
  for (const [x, z, r, m] of yigin) for (let i = 0; i < m; i++) { const a = Z() * 6.2832, q = r * Math.pow(Z(), .75), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (engel && engel(px, pz)) continue; koy(px, pz, Z() * .16 * (1 - q / r) * Math.min(1, m / 260), .5); }
  let dn = 0; const hedef = L.length + adet; while (L.length < hedef && dn++ < adet * 12) { let x, z; if (Z() < .5) { const c = kume[Math.floor(Z() * kume.length)], a = Z() * 6.2832, q = c[2] * Math.sqrt(-Math.log(1 - Z() * .98)) * .7; x = c[0] + Math.cos(a) * q * 1.5; z = c[1] + Math.sin(a) * q; } else { x = Z.ara(alan[0], alan[2]); z = Z.ara(alan[1], alan[3]); const u = Math.hypot(x - govde[0], z - govde[1]) / govde[2]; if (Z() > Math.exp(-u * u * .55)) continue; } if (x < alan[0] || x > alan[2] || z < alan[1] || z > alan[3] || (engel && engel(x, z))) continue; koy(x, z, Z() * .012, .22); }
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Z() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L;
}
// Masa üstü: yer [[x,y,z,açı?,ton?],...] dünya konumu; her noktaya bir yaprak. ayrinti 'kahraman' ile çiz.
export function masaYapragi(yer, tohum = 9) { const Z = zar(tohum); return yer.map(([x, y, z, aci, ton]) => { const a = aci ?? Z() * 6.2832, n = birim([Z.ara(-.08, .08), 1, Z.ara(-.08, .08)]); let uc = [Math.cos(a), 0, Math.sin(a)]; const k = uc[0] * n[0] + uc[2] * n[2]; uc = birim([uc[0] - n[0] * k, -n[1] * k, uc[2] - n[2] * k]); const boy = Z.ara(.10, .15); return { k: [x, y + .003 + boy * .02 + boy * .7 * Math.max(-uc[1], uc[1] * .25, Math.abs(uc[2] * n[0] - uc[0] * n[2]) * .55), z], uc, n, boy, ton: ton ?? Z.ara(.4, .85), r1: Z(), r2: Z(), gok: 1, esnek: 0, kopma: .1 * Z(), kivrim: Z.ara(.35, .6), tur: 2 }; }); }
