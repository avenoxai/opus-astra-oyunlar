// Dünya: eşya geometrileri + nesne kayıtları (doku satırı) + görünürlük ayıklama + örneklemeli çizim listesi.
import { MALZEME_NO, TUR_NO } from '../doku/liste.js';
export const NT = 8; // nesne başına teksel
const EN = 1024, BIN = EN / NT;

export function dunyaKur(G, enCok = 12288) {
  const gl = G.gl, sat = Math.ceil(enCok / BIN);
  const D = { esyalar: [], esyaAd: {}, n: 0, enCok, veri: new Float32Array(EN * sat * 4), nesneler: [] };
  D.doku = G.doku({ w: EN, h: sat, bicim: 'rgba32f', filtre: 'en_yakin' });
  const kirli = new Uint8Array(sat);
  const isaretle = (i) => { kirli[(i / BIN) | 0] = 1; };

  // --- geometri: tek büyük köşe/dizin tamponu yerine paket başına VAO ---------------
  // paket: {kose, dizin, adim, bicim, esyalar}
  D.paketEkle = (P) => {
    const vao = gl.createVertexArray(); G.vao(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, P.kose, gl.STATIC_DRAW);
    for (const b of P.bicim) { gl.enableVertexAttribArray(b.konum); if (b.tam) gl.vertexAttribIPointer(b.konum, b.boyut, gl[b.tip], P.adim, b.ofset); else gl.vertexAttribPointer(b.konum, b.boyut, gl[b.tip], !!b.normalize, P.adim, b.ofset); }
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.dizin, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, D.idTampon); gl.enableVertexAttribArray(7); gl.vertexAttribIPointer(7, 1, gl.UNSIGNED_INT, 0, 0); gl.vertexAttribDivisor(7, 1); G.vao(null);
    for (const [ad, e] of Object.entries(P.esyalar)) { const E = { ad, vao, no: D.esyalar.length, ...e, yaricap: 0 }; const b = e.kutu; E.kutuMin = b.min; E.kutuBoy = b.max.map((x, i) => x - b.min[i]); E.merkez = b.max.map((x, i) => (x + b.min[i]) / 2); E.yaricap = Math.hypot(...E.kutuBoy) / 2; E.boy = Math.max(...E.kutuBoy); D.esyalar.push(E); D.esyaAd[ad] = E; }
  };
  D.idVeri = new Uint32Array(enCok * 12); D.idTampon = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, D.idTampon); gl.bufferData(gl.ARRAY_BUFFER, D.idVeri.byteLength, gl.DYNAMIC_DRAW);

  // --- nesneler -------------------------------------------------------------------
  D.nesne = (ad, { konum = [0, 0, 0], donme = [0, 0, 0, 1], olcek = 1, renk = [1, 1, 1], tohum = null } = {}) => {
    const E = D.esyaAd[ad]; if (!E) throw new Error('eşya yok: ' + ad); const i = D.n++; if (i >= enCok) throw new Error('nesne sınırı');
    const N = { i, E, konum: [...konum], donme: [...donme], olcek, tYut: 1e9, sure: 1, hasar: 0, tohum: tohum ?? ((i * 0.61803398875) % 1), delikK: [0, 0, 0], delikR: 0, hiz: [0, 0, 0], bayrak: 0, renk: [...renk], gizli: false }; D.nesneler.push(N); D.yaz(N, true); return N;
  };
  // çizim listesine girmeyen kayıt (şehir binaları köşe verisindeki numarayla okur)
  D.hamNesne = (konum) => { const i = D.n++; if (i >= enCok) throw new Error('nesne sınırı'); const N = { i, konum: [...konum], donme: [0, 0, 0, 1], olcek: 1, tYut: 1e9, sure: 1, hasar: 0, tohum: (i * 0.61803398875) % 1, delikK: [0, 0, 0], delikR: 0, hiz: [0, 0, 0], bayrak: 0, renk: [1, 1, 1] }; D.yaz(N, true); return N; };
  D.yaz = (N, ilk = false) => { // nesnenin bütün satırını yazar; eski dönüşüm "önceki kare" alanına taşınır
    const v = D.veri, o = N.i * NT * 4;
    if (ilk) { v.set(N.konum, o + 24); v.set(N.donme, o + 28); } else { for (let k = 0; k < 3; k++) v[o + 24 + k] = v[o + k]; for (let k = 0; k < 4; k++) v[o + 28 + k] = v[o + 4 + k]; }
    v[o] = N.konum[0]; v[o + 1] = N.konum[1]; v[o + 2] = N.konum[2]; v[o + 3] = N.olcek; v.set(N.donme, o + 4);
    v[o + 8] = N.tYut; v[o + 9] = N.sure; v[o + 10] = N.hasar; v[o + 11] = N.tohum; v.set(N.delikK, o + 12); v[o + 15] = N.delikR; v.set(N.hiz, o + 16); v[o + 19] = N.bayrak; v.set(N.renk, o + 20); v[o + 23] = N.menzil || 0; N.oynadi = 2; isaretle(N.i);
  };
  // hareketi biten nesnenin "önceki" dönüşümü şimdikine eşitlenir (hız sıfırlansın)
  D.kareSonu = () => { for (const N of D.nesneler) if (N.oynadi && --N.oynadi === 0) { const v = D.veri, o = N.i * NT * 4; for (let k = 0; k < 3; k++) v[o + 24 + k] = v[o + k]; for (let k = 0; k < 4; k++) v[o + 28 + k] = v[o + 4 + k]; isaretle(N.i); } };
  D.yukle = () => { let a = -1, b = -1; for (let r = 0; r < sat; r++) if (kirli[r]) { if (a < 0) a = r; b = r; kirli[r] = 0; } if (a >= 0) G.dokuYaz(D.doku, D.veri.subarray(a * EN * 4, (b + 1) * EN * 4), 0, a, EN, b + 1 - a); }; // tek yükleme

  // --- ayıklama -------------------------------------------------------------------
  // gorunur(merkez, yaricap, N) -> LOD no ya da -1. Dönen liste: [{E, lod, bas, say}] ; kimlikler idTampon'a yazılır.
  let idUc = 0;
  D.kareBasi = () => { idUc = 0; };
  const m = [0, 0, 0];
  D.T = 0;
  // grup: 'kati' | 'cam'. Kırılmış/hasarlı nesneler kapaklarıyla (say), bütünler yalnız dış yüzüyle (disSay) çizilir.
  D.listele = (gorunur, grup = 'kati') => {
    const kova = new Map(), T = D.T;
    for (const N of D.nesneler) { if (N.gizli) continue; const E = N.E; if (E.lodlar && !E.lodlar[0][grup].say) continue; if (!E.lodlar && grup === 'cam') continue; const q = N.donme, c = E.merkez, s = N.olcek; // q * c
      const tx = 2 * (q[1] * c[2] - q[2] * c[1]), ty = 2 * (q[2] * c[0] - q[0] * c[2]), tz = 2 * (q[0] * c[1] - q[1] * c[0]);
      m[0] = N.konum[0] + s * (c[0] + q[3] * tx + q[1] * tz - q[2] * ty); m[1] = N.konum[1] + s * (c[1] + q[3] * ty + q[2] * tx - q[0] * tz); m[2] = N.konum[2] + s * (c[2] + q[3] * tz + q[0] * ty - q[1] * tx);
      const lod = gorunur(m, E.yaricap * s, N); if (lod < 0) continue; const kirik = T >= N.tYut || N.hasar > 0; if (N.ozel && !kirik && grup === 'cam') continue; // bütün hâli özel çizilir (ince belli)
      const k = E.no * 8 + (kirik ? 4 : 0) + Math.min(lod, (E.lodlar ? E.lodlar.length : 1) - 1); let L = kova.get(k); if (!L) kova.set(k, L = []); L.push(N.i); }
    const cikti = []; const bas0 = idUc;
    for (const [k, L] of kova) { const E = D.esyalar[k >> 3], g = E.lodlar ? E.lodlar[k & 3][grup] : { bas: E.bas, say: E.say, disSay: E.say }, a = { bas: g.bas, say: k & 4 ? g.say : g.disSay }; if (!a.say) continue; cikti.push({ E, a, bas: idUc, say: L.length }); D.idVeri.set(L, idUc); idUc += L.length; }
    if (idUc > bas0) { gl.bindBuffer(gl.ARRAY_BUFFER, D.idTampon); gl.bufferSubData(gl.ARRAY_BUFFER, bas0 * 4, D.idVeri, bas0, idUc - bas0); }
    return cikti;
  };
  D.cizListe = (P, liste) => {
    let v = null; gl.bindBuffer(gl.ARRAY_BUFFER, D.idTampon);
    for (const L of liste) { if (L.E.vao !== v) { G.vao(v = L.E.vao); gl.bindBuffer(gl.ARRAY_BUFFER, D.idTampon); } gl.vertexAttribIPointer(7, 1, gl.UNSIGNED_INT, 0, L.bas * 4); gl.uniform3fv(P.u.uKutuMin.konum, L.E.kutuMin); gl.uniform3fv(P.u.uKutuBoy.konum, L.E.kutuBoy); gl.drawElementsInstanced(gl.TRIANGLES, L.a.say, gl.UNSIGNED_INT, L.a.bas * 4, L.say); D.ucgen += L.a.say / 3 * L.say; D.cizim++; }
  };
  D.ucgen = 0; D.cizim = 0;
  return D;
}

// Geliştirme paketleyicisi: Parca listelerini kırmadan, kayan noktalı köşe biçimiyle tamponlar (kır aracı hazır olmadan bakmak için).
export function hamPaket(esyalar) {
  const ADIM = 18, tn = esyalar.reduce((s, e) => s + e.parcalar.reduce((a, p) => a + p.konum.length / 3, 0), 0), ti = esyalar.reduce((s, e) => s + e.parcalar.reduce((a, p) => a + p.dizin.length, 0), 0);
  const kose = new ArrayBuffer(tn * ADIM * 4), F = new Float32Array(kose), B = new Uint8Array(kose), dizin = new Uint32Array(ti), cikti = {}; let v = 0, d = 0;
  for (const e of esyalar) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (const p of e.parcalar) for (let i = 0; i < p.konum.length; i++) { const k = i % 3; min[k] = Math.min(min[k], p.konum[i]); max[k] = Math.max(max[k], p.konum[i]); }
    const boy = max.map((x, i) => Math.max(1e-6, x - min[i])), bas = d;
    for (const p of e.parcalar) { const n = p.konum.length / 3, r = (p.renk || [1, 1, 1]).map(x => Math.round(Math.sqrt(Math.min(1, x)) * 255)), no = MALZEME_NO[p.malzeme] ?? 0; const m = [0, 0, 0]; for (let i = 0; i < n * 3; i++) m[i % 3] += p.konum[i] / n;
      for (let i = 0; i < n; i++) { const o = (v + i) * ADIM; for (let k = 0; k < 3; k++) { F[o + k] = (p.konum[i * 3 + k] - min[k]) / boy[k]; F[o + 4 + k] = p.normal[i * 3 + k]; F[o + 12 + k] = (m[k] - min[k]) / boy[k]; } F[o + 3] = 0; F[o + 8] = p.uv[i * 2]; F[o + 9] = p.uv[i * 2 + 1]; const b = (o + 10) * 4; B[b] = no; B[b + 1] = Math.round((p.puruz ?? 1) * 127); B[b + 2] = Math.round((p.metal ?? 1) * 127); B[b + 3] = TUR_NO[p.tur] ?? 2; B[b + 4] = r[0]; B[b + 5] = r[1]; B[b + 6] = r[2]; B[b + 7] = 255; F[o + 15] = 0.5; const dm = p.damar || [1, 0, 0]; const q = (o + 16) * 4; for (let k = 0; k < 3; k++) B[q + k] = Math.round((dm[k] * 0.5 + 0.5) * 255); B[q + 3] = 128; }
      for (let i = 0; i < p.dizin.length; i++) dizin[d + i] = p.dizin[i] + v; d += p.dizin.length; v += n; }
    cikti[e.ad] = { kutu: { min, max: max.map((x, i) => Math.max(x, min[i] + 1e-6)) }, bas, say: d - bas, kutle: e.kutle, carpisma: e.carpisma };
  }
  return { kose, dizin, adim: ADIM * 4, esyalar: cikti, bicim: [{ konum: 0, boyut: 4, tip: 'FLOAT', ofset: 0 }, { konum: 1, boyut: 4, tip: 'FLOAT', ofset: 16 }, { konum: 2, boyut: 2, tip: 'FLOAT', ofset: 32 }, { konum: 3, boyut: 4, tip: 'UNSIGNED_BYTE', ofset: 40 }, { konum: 4, boyut: 4, tip: 'UNSIGNED_BYTE', normalize: true, ofset: 44 }, { konum: 5, boyut: 4, tip: 'FLOAT', ofset: 48 }, { konum: 6, boyut: 4, tip: 'UNSIGNED_BYTE', normalize: true, ofset: 64 }] };
}
