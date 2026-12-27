// İz kaydı (işlemci): deliğin yolu 15 Hz tabloya, yolun kapsülleri iz haritasına. Harita yalnız kayıt değişince ya da delik uzaklaşınca yeniden çizilir.
import { HZ, YOLW, YOLH, AZAMI_T, RO_GEV, RO_KOP, BAHCE_R, UZN, UZA } from './glsl.js'; import * as Y from '../sehir/yer.js';
const VS = /* glsl */`
#include <zeminIz>
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; uniform vec4 uPay; uniform float uRo; out vec2 vX; flat out vec4 vA; flat out vec4 vB;
void main(){float pay=max(aA.w,aB.w)*uRo*1.24+max(.30*aB.w,.46);vec2 a=min(aA.xy,aB.xy)-pay,b=max(aA.xy,aB.xy)+pay;vec2 x=mix(a,b,vec2(gl_VertexID&1,gl_VertexID>>1));vX=x;vA=aA;vB=aB;gl_Position=vec4((x-uPay.xy)/uPay.z,.5,1.);}`;
const FS = /* glsl */`
#include <zeminIz>
uniform float uRo; in vec2 vX; flat in vec4 vA; flat in vec4 vB;
void main(){float R=vA.w,s,h;vec2 c;if(R<${BAHCE_R}&&bahcede(vX)){Tas t=tasBul(vX,0);c=t.c;h=zh4(t.id,5).x;}else{s=exp2(float(zSev(R)));ivec2 i=hucreBul(vX,s);c=hucreOrta(i,s);h=zh4(i,5).x;}
  if(yerKiyi(c)<.4)discard;float r=uRo*R*(.80+.42*h)*smoothstep(.15,.34,R);
  vec2 d=vB.xy-vA.xy,m=vA.xy-c;float A=dot(d,d),B=dot(m,d),C=dot(m,m)-r*r,t=0.;if(C>0.){float D=B*B-A*C;if(A<1e-12||D<0.)discard;t=(-B-sqrt(D))/A;if(t<0.||t>1.)discard;}
  gl_FragDepth=mix(vA.z,vB.z,t)/${AZAMI_T}.;}`;
export function izKur(G, V, { telefon = false } = {}) {
  const gl = G.gl, W = telefon ? 512 : 1024, EN = YOLW * YOLH, yol = new Float32Array(EN * 4), I = { n: 0, seg: 0, W, kirli: true, bas: 0, yolVeri: yol };
  I.doku = G.doku({ tur: 'dizi', w: W, k: 4, bicim: 'd32f', filtre: 'en_yakin' }); const H = [0, 1, 2, 3].map(k => G.hedef({ derinlik: { doku: I.doku, katman: k } }));
  I.yolDoku = G.doku({ w: YOLW, h: YOLH, bicim: 'rgba32f', filtre: 'en_yakin', veri: yol });
  // yükseklik + kıyı ızgarası (20 m) ve bölge haritası (0,5 m)
  const g = V.izgara[0], yw = Math.max(g.n, UZN), yv = new Float32Array(yw * (g.n + UZN) * 2); for (let j = 0; j < g.n; j++) for (let i = 0; i < g.n; i++) { const o = (j * yw + i) * 2; yv[o] = g.y[j * g.n + i]; yv[o + 1] = V.sd[j * g.n + i]; }
  for (let j = 0; j < UZN; j++) for (let i = 0; i < UZN; i++) { const x = (i - UZN / 2) * UZA, z = (j - UZN / 2) * UZA, o = ((g.n + j) * yw + i) * 2; yv[o] = V.yukseklik(x, z); yv[o + 1] = V.kiyi(x, z); } // alttaki kat: köprü 4,8 km doğuda; tek kat iken kenar değeri uzayıp denizin üstüne toprak çiziliyordu
  I.yerY = G.doku({ w: yw, h: g.n + UZN, bicim: 'rg32f', filtre: 'en_yakin', veri: yv }); I.yerN = [g.n, g.adim];
  const bv = new Uint8Array(512 * 512 * 4), kot = (v) => Math.round((v + 0.2) * 255), t = Y.YOL.yari, yk = [[Y.YOKUS[0][0] + Y.YOKUS_YON[0] * 2.4, Y.YOKUS[0][1] + Y.YOKUS_YON[1] * 2.4], Y.YOKUS[1]], yk2 = [[Y.YOKUS[0][0] + Y.YOKUS_YON[0] * 5.6, Y.YOKUS[0][1] + Y.YOKUS_YON[1] * 5.6], Y.YOKUS[1]];
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = -128 + (i + 0.5) / 2, z = -128 + (j + 0.5) / 2, [s, n] = Y.snTers(x, z); let b = 0, k = 0; if (Math.abs(s) < 92 && n > -84 && n < 12 && V.kiyi(x, z) > 1.5) { b = 1; k = -0.035; }
    if (Math.abs(s) < 13 && n > -10.4 && n < 9.2) { b = 4; k = -0.02; } else if (Math.abs(s) < 48 && n >= 8.8 && n < 12) { b = 5; k = -0.01; }
    else { const ds = Y.yolUzak(x, z, Y.SOKAK), dy = Y.yolUzak(x, z, yk), sag = n > -14.25 ? 1 : 2.05; if (ds < t) { b = 2; k = 0.045 * Math.min(1, (t - ds) / 0.8); } else if (dy < Y.YOKUS_YARI.yol) { b = 2; k = 0.03; } else if (ds < t + sag || Y.yolUzak(x, z, yk2) < Y.YOKUS_YARI.yol + 1.95) { b = 3; k = 0.13; } }
    const o = (j * 512 + i) * 4; bv[o] = b; bv[o + 1] = kot(k); }
  I.yerB = G.doku({ w: 512, h: 512, bicim: 'rgba8', filtre: 'en_yakin', veri: bv });
  // kapsül örnekleri: [x,z,T,R] x2
  let kap = 2048, sv = new Float32Array(kap * 8); const vb = gl.createBuffer(), vao = gl.createVertexArray(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, EN * 32, gl.DYNAMIC_DRAW); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(k, 1); } G.vao(null);
  I.P = G.program({ ad: 'zemin izi', vs: VS, fs: FS }); I.B = new Float32Array([0, 0, 1, W, 0, 0, 4, W]); I.anahtar = ['', '']; let ciz = 0, yuklu = 0;
  I.uniform = { uIz: I.doku, uYolT: I.yolDoku, uYerY: I.yerY, uYerB: I.yerB, uIzB: I.B };
  I.ekle = (D, adimNo) => { // her oyun adımında; 4 adımda bir kayıt
    if (adimNo % (60 / HZ)) return; const i = adimNo / (60 / HZ); if (i >= EN) return; const R = D.R, [x, y, z] = D.k, yer = y - 1.15 * R, zem = V.kiyi(x, z) > 0 ? Math.max(0, V.yukseklik(x, z)) : 1e9, etkin = R > 0.14 && Math.min(yer, yer - zem) < 0.35 * R && V.kiyi(x, z) > -2 * R, o = i * 4;
    yol[o] = x; yol[o + 1] = y; yol[o + 2] = z; yol[o + 3] = etkin ? R : -R; for (let k = I.n; k < i; k++) if (k >= 0) yol.copyWithin(k * 4, o, o + 4); G.dokuYaz(I.yolDoku, yol.subarray(o, o + 4), i % YOLW, (i / YOLW) | 0, 1, 1);
    if (i && I.n === i) { const p = o - 4, u = Math.hypot(x - yol[p], z - yol[p + 2]), Rp = Math.abs(yol[p + 3]); if (etkin && yol[p + 3] > 0 && u < 5 * R && (u > 1e-4 * R || Math.abs(R / Rp - 1) > 1e-4 || !I.surer)) { if (I.seg === kap) { const e = sv; sv = new Float32Array((kap *= 2) * 8); sv.set(e); } sv.set([yol[p], yol[p + 2], (i - 1) / HZ, Rp, x, z, i / HZ, R], I.seg++ * 8); } I.surer = etkin && yol[p + 3] > 0 && u < 5 * R; }
    I.n = i + 1; };
  let on2 = null; I.ekle2 = (D, adimNo) => { // ikinci deliğin izi: aynı kapsül listesine (T sırası korunur)
    if (adimNo % (60 / HZ)) return; const i = adimNo / (60 / HZ), R = D.R, [x, y, z] = D.k, et = V.kiyi(x, z) > -2 * R; if (on2 && on2.i === i - 1 && et && on2.et && Math.hypot(x - on2.x, z - on2.z) < 6 * R) { if (I.seg === kap) { const e = sv; sv = new Float32Array((kap *= 2) * 8); sv.set(e); } sv.set([on2.x, on2.z, (i - 1) / HZ, on2.R, x, z, i / HZ, R], I.seg++ * 8); } on2 = { i, x, z, R, et }; };
  I.buda = (T) => { I.n = Math.min(I.n, Math.floor(T * HZ + 1e-4) + 1); while (I.seg && sv[(I.seg - 1) * 8 + 6] > T + 1e-4) I.seg--; yuklu = Math.min(yuklu, I.seg); I.kirli = true; };
  // çizimden önce: payların yerini seç, eksik kapsülleri çiz
  I.hazirla = (dk, R) => {
    if (yuklu < I.seg) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, yuklu * 32, sv, yuklu * 8, (I.seg - yuklu) * 8); yuklu = I.seg; }
    const E0 = Math.pow(2, Math.ceil(Math.log2(Math.max(R, 0.1) * 9))); let hepsi = I.kirli; I.kirli = false; const yeni = [];
    for (const c of [0, 1]) { const E = E0 * (c ? 4 : 1), a = E / 4, cx = Math.round(dk[0] / a) * a, cz = Math.round(dk[2] / a) * a, an = E + '_' + cx + '_' + cz; yeni.push(hepsi || an !== I.anahtar[c]); I.anahtar[c] = an; I.B.set([cx, cz, E, W], c * 4); }
    if (!yeni[0] && !yeni[1] && ciz === I.seg) return; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.clearDepth(1); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); if (hepsi) ciz = Math.min(ciz, I.seg);
    for (const c of [0, 1]) { const bas = yeni[c] ? 0 : ciz, say = I.seg - bas; for (const k of [0, 1]) { if (!yeni[c] && !say) continue; G.bagla(H[c * 2 + k]); if (yeni[c]) gl.clear(gl.DEPTH_BUFFER_BIT); if (say < 1) continue; G.ata(I.P, { uYerY: I.yerY, uZemB: [0, 0, ...I.yerN], uPay: I.B.subarray(c * 4, c * 4 + 4), uRo: k ? RO_KOP : RO_GEV }); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (const q of [0, 1]) gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 32, bas * 32 + q * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, say); } }
    ciz = I.seg; G.vao(null); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); };
  return I;
}
