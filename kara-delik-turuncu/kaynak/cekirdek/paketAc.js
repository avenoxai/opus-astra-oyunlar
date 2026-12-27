// PAKET AÇICI (biçim: kaynak/arac/paket.mjs başlığı). KDP2 (sıkı, yeni) ve KDP1 (eski) dosyalarını açar; ikisi de aynı 44 baytlık köşeyi verir.
//   const P = await paketAc(u8)          -> { kose:ArrayBuffer, dizin:Uint32Array, adim, bicim, esyalar:{ad:{kutu, bas, say, lodlar, kutle, carpisma, ...}} }
//   const V = paketVao(G, P)             -> { vao, vb, ib } ; D.paketEkle(P) (dunya.js) da aynı P'yi alır
//   paketCiz(G, V, P.esyalar.masa, { lod:0, grup:'kati'|'cam', kirik:false, ornek:1 })
//   GLSL: `#include <paketKose>`          -> öznitelik tanımları + normalNesne, koseKonum, koseMerkez, koseEksen
// paketAc hemen işe başlar ve köşeleri ayrı iş parçacığında açar: birkaç paket Promise.all ile birlikte açılabilir.
import { MeshoptDecoder as MD } from 'meshoptimizer/decoder';
import { parca } from './gl.js';

const sisir = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());

// Köşe çözücü. Dışarıdan hiçbir ada bağlı değildir (işçiye metin olarak gider). q: { E:[{kose,dizin,satir,konA,uvA,norm}], dizin, tablo, D:[düzlemler], adim }
// Köşeler üçgen gezintisinde ilk görülme sırasıyla gelir; konum ve uv paralelkenar kestirimine göre fark, ikizler (kırık dikişi, kapak) geri başvurudur.
export function koseCoz(q) {
  const { E, dizin: I, D } = q, adim = q.adim, nk = E.reduce((s, e) => s + e.kose, 0), cik = new ArrayBuffer(nk * adim), U8 = new Uint8Array(cik), U16 = new Uint16Array(cik), I16 = new Int16Array(cik), F32 = new Float32Array(cik), T8 = q.tablo, T16 = new Uint16Array(T8.buffer, T8.byteOffset, T8.byteLength >> 1);
  let enK = 0; for (const e of E) if (e.kose > enK) enK = e.kose;
  const P = new Int32Array(enK * 9), gor = new Uint8Array(enK), sira = new Int32Array(enK); // P: x y z u v nx ny satır ao
  const [bay, ik0, ik1, ik2, p0, p1, u0, u1, u2, n0, n1, s0, s1, a0, r0] = D; let ib = 0, ii = 0, ip = 0, iu = 0, iN = 0, is = 0, ia = 0, ir = 0, kb = 0, db = 0, tb = 0;
  const zz = (x) => (x >>> 1) ^ -(x & 1), sh = adim >> 1, fl = adim >> 2;
  for (const e of E) {
    gor.fill(0, 0, e.kose); const son = db + e.dizin, Q = (1 << e.norm) - 1, kA = e.konA, uA = e.uvA; let n = 0, ikS = 0, sonK = -1;
    for (let t = db; t < son && n < e.kose; t += 3) for (let k = 0; k < 3; k++) {
      const v = I[t + k]; if (gor[v]) continue; let a = I[t + (k + 1) % 3], b = I[t + (k + 2) % 3]; if (!gor[a]) a = -1; if (!gor[b]) b = -1; if (a < 0) { a = b; b = -1; } let c = -1;
      if (b >= 0) for (let g = t - 3, m = Math.max(db, t - 48); g >= m; g -= 3) { const x = I[g], y = I[g + 1], w = I[g + 2]; if (x === a) { if (y === b) { c = w; break; } if (w === b) { c = y; break; } } else if (y === a) { if (x === b) { c = w; break; } if (w === b) { c = x; break; } } else if (w === a) { if (x === b) { c = y; break; } if (y === b) { c = x; break; } } }
      if (a < 0) a = sonK; const o = v * 9, A = a * 9, B = b * 9, C = c * 9, f = bay[ib++]; let r, g, bl, st;
      if (f) { ikS += zz(ik0[ii] | ik1[ii] << 8 | ik2[ii] << 16); ii++; const w = sira[ikS] * 9; P[o] = P[w]; P[o + 1] = P[w + 1]; P[o + 2] = P[w + 2]; if (f > 1) { P[o + 3] = P[w + 3]; P[o + 4] = P[w + 4]; P[o + 8] = P[w + 8]; if (f === 2) { P[o + 5] = P[w + 5]; P[o + 6] = P[w + 6]; } else { const x = P[w + 5], y = P[w + 6], ax = x < 0 ? -x : x, ay = y < 0 ? -y : y; P[o + 5] = x > 0 ? ay - Q : Q - ay; P[o + 6] = y > 0 ? ax - Q : Q - ax; /* ters normal */ } } }
      else for (let i = 0; i < 3; i++) { const kes = a < 0 ? 0 : b < 0 ? P[A + i] : c < 0 ? (P[A + i] + P[B + i]) >> 1 : P[A + i] + P[B + i] - P[C + i]; P[o + i] = (kes + zz(p0[ip] | p1[ip] << 8)) & 65535; ip++; }
      if (f < 2) { for (let i = 3; i < 5; i++) { const kes = a < 0 ? 0 : b < 0 ? P[A + i] : c < 0 ? (P[A + i] + P[B + i]) >> 1 : P[A + i] + P[B + i] - P[C + i]; P[o + i] = (kes + zz(u0[iu] | u1[iu] << 8 | u2[iu] << 16)) << 8 >> 8; iu++; } for (let i = 5; i < 7; i++) { const kes = a < 0 ? 0 : b < 0 ? P[A + i] : (P[A + i] + P[B + i]) >> 1; P[o + i] = kes + zz(n0[iN] | n1[iN] << 8); iN++; } P[o + 8] = ((a < 0 ? 255 : b < 0 ? P[A + 8] : (P[A + 8] + P[B + 8]) >> 1) + a0[ia++]) & 255; }
      st = P[o + 7] = (a < 0 ? 0 : P[A + 7]) + zz(s0[is] | s1[is] << 8); is++;
      const y = (kb + v) * adim, h = (kb + v) * sh, l = (kb + v) * fl, T = tb + st * 24, M = T >> 1; const px = P[o] * kA[0], py = P[o + 1] * kA[1], pz = P[o + 2] * kA[2]; U16[h] = px > 65535 ? 65535 : px; U16[h + 1] = py > 65535 ? 65535 : py; U16[h + 2] = pz > 65535 ? 65535 : pz; U16[h + 3] = T16[M];
      let x = P[o + 5] / Q, yy = P[o + 6] / Q, zn = 1 - Math.abs(x) - Math.abs(yy); if (zn < 0) { const xx = x; x = (1 - Math.abs(yy)) * (x < 0 ? -1 : 1); yy = (1 - Math.abs(xx)) * (yy < 0 ? -1 : 1); } const nn = 32767 / Math.sqrt(x * x + yy * yy + zn * zn); I16[h + 4] = Math.round(x * nn); I16[h + 5] = Math.round(yy * nn); I16[h + 6] = Math.round(zn * nn); I16[h + 7] = T16[M + 1];
      F32[l + 4] = P[o + 3] * uA; F32[l + 5] = P[o + 4] * uA; for (let i = 0; i < 4; i++) U8[y + 24 + i] = T8[T + 4 + i];
      if (T8[T + 23]) { const w = a < 0 ? -1 : (kb + a) * adim + 28; r = ((w < 0 ? 0 : U8[w]) + r0[ir++]) & 255; g = ((w < 0 ? 0 : U8[w + 1]) + r0[ir++]) & 255; bl = ((w < 0 ? 0 : U8[w + 2]) + r0[ir++]) & 255; } else { r = T8[T + 20]; g = T8[T + 21]; bl = T8[T + 22]; }
      U8[y + 28] = r; U8[y + 29] = g; U8[y + 30] = bl; U8[y + 31] = P[o + 8]; U16[h + 16] = T16[M + 4]; U16[h + 17] = T16[M + 5]; U16[h + 18] = T16[M + 6]; U16[h + 19] = T16[M + 7]; for (let i = 0; i < 4; i++) U8[y + 40 + i] = T8[T + 16 + i];
      gor[v] = 1; sira[n++] = v; sonK = v;
    }
    kb += e.kose; db = son; tb += e.satir * 24;
  }
  return cik;
}
// İşçide çalıştır; kurulamazsa (eski tarayıcı, işçi yasağı) aynı iş burada yapılır.
const isciyle = (q) => new Promise((ver) => {
  let w, url; const burada = () => { try { w && w.terminate(); } catch { } ver(koseCoz(q)); };
  try { if (typeof Worker === 'undefined' || typeof URL.createObjectURL !== 'function') return burada(); url = URL.createObjectURL(new Blob([`const f=${koseCoz.toString()};onmessage=(e)=>{const c=f(e.data);postMessage(c,[c]);}`], { type: 'text/javascript' })); w = new Worker(url); w.onmessage = (e) => { ver(e.data); w.terminate(); URL.revokeObjectURL(url); }; w.onerror = (e) => { e.preventDefault?.(); burada(); }; w.postMessage(q); } catch { burada(); }
});
// Aynı dosya için ikinci çağrı ilk işin sonucunu bekler: modül yüklenirken başlatılıp sonra beklenebilir.
const suren = new WeakMap(); export function paketAc(u8) { let p = suren.get(u8); if (!p) suren.set(u8, p = ac(u8)); return p; }
async function ac(u8) {
  const im = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]); if (im === 'KDP1') return eskiAc(u8); if (im !== 'KDP2') throw new Error('paket imzası yanlış');
  const g = new DataView(u8.buffer, u8.byteOffset), n = g.getUint32(4, true); let o = 8 + n * 4; const S = Array.from({ length: n }, (_, i) => { const l = g.getUint32(8 + i * 4, true), p = u8.subarray(o, o + l); o += l; return sisir(p); }); const [, jb, xb, tablo, ...D] = await Promise.all([MD.ready, ...S]);
  const J = JSON.parse(new TextDecoder().decode(jb)), nd = J.esyalar.reduce((s, e) => s + e.dizin, 0), dizin = new Uint32Array(nd), DB = new Uint8Array(dizin.buffer), esyalar = {}; let x = 0, d = 0, k = 0;
  for (const e of J.esyalar) { MD.decodeIndexBuffer(DB.subarray(d * 4, (d + e.dizin) * 4), e.dizin, 4, xb.subarray(x, x += e.db)); d += e.dizin; }
  const kose = await isciyle({ E: J.esyalar.map(e => ({ kose: e.kose, dizin: e.dizin, satir: e.satir, konA: e.konA, uvA: e.uvA, norm: e.norm })), dizin, tablo, D, adim: J.adim }); d = 0;
  for (const e of J.esyalar) { if (k) for (let i = d, s = d + e.dizin; i < s; i++) dizin[i] += k; const kay = (l) => ({ ...l, bas: l.bas + d }), { db, satir, konA, uvA, norm, ...oz } = e, lodlar = e.lodlar.map(l => ({ ...kay(l), kati: kay(l.kati), cam: kay(l.cam) })); esyalar[e.ad] = { ...oz, koseBas: k, koseSay: e.kose, bas: lodlar[0].bas, say: lodlar[0].say, lodlar }; k += e.kose; d += e.dizin; }
  return { kose, dizin, adim: J.adim, bicim: J.bicim, esyalar };
}
async function eskiAc(u8) {
  await MD.ready; const B = await sisir(u8.subarray(4)), jb = new DataView(B.buffer).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + jb))), adim = J.adim; let nk = 0, nd = 0; for (const e of J.esyalar) { nk += e.kose; nd += e.dizin; }
  const kose = new ArrayBuffer(nk * adim), K = new Uint8Array(kose), dizin = new Uint32Array(nd), DB = new Uint8Array(dizin.buffer), esyalar = {}; let o = 4 + jb, k = 0, d = 0;
  for (const e of J.esyalar) {
    MD.decodeVertexBuffer(K.subarray(k * adim, (k + e.kose) * adim), e.kose, adim, B.subarray(o, o += e.kb)); MD.decodeIndexBuffer(DB.subarray(d * 4, (d + e.dizin) * 4), e.dizin, 4, B.subarray(o, o += e.db));
    if (k) for (let i = d, s = d + e.dizin; i < s; i++) dizin[i] += k; const kay = (g) => ({ ...g, bas: g.bas + d });
    const { kb, db, ...oz } = e, lodlar = e.lodlar.map(l => ({ ...kay(l), kati: kay(l.kati), cam: kay(l.cam) })); esyalar[e.ad] = { ...oz, koseBas: k, koseSay: e.kose, bas: lodlar[0].bas, say: lodlar[0].say, lodlar }; k += e.kose; d += e.dizin;
  }
  return { kose, dizin, adim, bicim: J.bicim, esyalar };
}
export function paketVao(G, P) {
  const gl = G.gl, vao = gl.createVertexArray(); G.vao(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, P.kose, gl.STATIC_DRAW);
  for (const b of P.bicim) { gl.enableVertexAttribArray(b.konum); gl.vertexAttribPointer(b.konum, b.boyut, gl[b.tip], b.normalize, P.adim, b.ofset); }
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.dizin, gl.STATIC_DRAW); G.vao(null); return { vao, vb, ib };
}
export function paketCiz(G, V, E, { lod = 0, grup = 'kati', kirik = false, ornek = 1 } = {}) { const g = E.lodlar[Math.min(lod, E.lodlar.length - 1)][grup], n = kirik ? g.say : g.disSay; if (!n) return; G.vao(V.vao); G.gl.drawElementsInstanced(G.gl.TRIANGLES, n, G.gl.UNSIGNED_INT, g.bas * 4, ornek); }
parca('paketKose', /* glsl */`
layout(location=0) in vec4 aKonum; layout(location=1) in vec4 aNormal; layout(location=2) in vec2 aUv; layout(location=3) in vec4 aMalz; layout(location=4) in vec4 aRenk; layout(location=5) in vec4 aMerkez; layout(location=6) in vec4 aEksen;
vec3 normalNesne(vec4 a){return normalize(a.xyz);}
vec3 koseKonum(vec3 mn,vec3 boy){return mn+aKonum.xyz*boy;}
vec3 koseMerkez(vec3 mn,vec3 boy){return mn+aMerkez.xyz*boy;}
vec3 koseEksen(){return normalize(aEksen.xyz*2.-1.+1e-5);}
`);
