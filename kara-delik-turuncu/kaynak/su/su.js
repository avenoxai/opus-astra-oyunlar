// DENİZ: suKur(G) -> { guncelle, yansiHazirla, ciz, yukseklikte, ... }. Görünen her şey T'nin ve delik durumunun kapalı işlevi.
import { dalgaKur, KASKAD } from './dalga.js';
import { IZ_FS, SU_VS, SU_KUP_VS, DIP_FS, SU_FS, KOR_VS, KOR_FS, DAM_VS, DAM_FS, YAN_FS, DOK_FS } from './glsl.js';
import { sinir, yumusak } from '../cekirdek/mat.js';
export const SU_Y = -1.6;

// Kıyı haritası: derinlikFn(x,z) -> su derinliği m (karada <= 0). Kanal: r derinlik, g kıyıya uzaklık (m, karada eksi).
// uzak: { kutu, fn(x,z) -> [derinlik, uzaklık] } ikinci, kaba kat
export function kiyiYap(G, derinlikFn, kutu, n = 512, uzak = null) {
  const [x0, z0, x1, z1] = kutu, d = new Float32Array(n * n), en = (x1 - x0) / n, boy = (z1 - z0) / n, BUY = 1e12;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = derinlikFn(x0 + (i + 0.5) * en, z0 + (j + 0.5) * boy);
  const edt = (ic) => { // iki yönlü kesin uzaklık dönüşümü
    const f = new Float64Array(n * n); for (let i = 0; i < n * n; i++) f[i] = ic(d[i]) ? 0 : BUY;
    const v = new Int32Array(n), z = new Float64Array(n + 1), s = new Float64Array(n), bir = (o, a, h) => {
      let k = 0; for (let q = 0; q < n; q++) s[q] = f[o + q * a]; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
      for (let q = 1; q < n; q++) { let t; do { const r = v[k]; t = ((s[q] + q * q * h) - (s[r] + r * r * h)) / (2 * h * (q - r)); } while (t <= z[k] && --k >= 0); k++; v[k] = q; z[k] = t; z[k + 1] = 1e20; }
      k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[o + q * a] = (q - v[k]) ** 2 * h + s[v[k]]; }
    };
    for (let i = 0; i < n; i++) bir(i, n, boy * boy); for (let j = 0; j < n; j++) bir(j * n, 1, en * en); return f;
  };
  const a = edt(x => x <= 0), b = edt(x => x > 0), o = new Float32Array(n * n * 2), yarim = 0.5 * Math.min(en, boy);
  for (let i = 0; i < n * n; i++) { o[i * 2] = d[i]; o[i * 2 + 1] = d[i] > 0 ? Math.min(900, Math.sqrt(a[i]) - yarim) : -Math.min(900, Math.sqrt(b[i]) - yarim); }
  const doku = G.doku({ tur: 'dizi', w: n, h: n, k: 2, bicim: 'rg16f' }), { gl } = G, yukle = (k, v) => { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D_ARRAY, doku.d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, n, n, 1, gl.RG, gl.FLOAT, v); };
  yukle(0, o); if (uzak) { const [a0, b0, a1, b1] = uzak.kutu, u = new Float32Array(n * n * 2); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = uzak.fn(a0 + (i + 0.5) * (a1 - a0) / n, b0 + (j + 0.5) * (b1 - b0) / n); u[(j * n + i) * 2] = r[0]; u[(j * n + i) * 2 + 1] = r[1]; } yukle(1, u); }
  return { doku, kutu, uzakKutu: uzak && uzak.kutu, uzaklik: uzak && ((x, z) => uzak.fn(x, z)[1]), derinlikFn };
}

export function suKur(G, { kalite = 1, hiz = false, ruzgar = 4.6, ruzgarYon = [0.86, -0.51], akinti = [0.42, 0.30], tohum = 7, hava = false } = {}) { // hava: gök modülünün hava perspektifi (oyunda açık)
  const { gl } = G, yari = kalite < 1, dalga = dalgaKur(G, { ruzgar, yon: ruzgarYon, tohum, yari });
  const NA = yari ? 200 : 360, NR = yari ? 260 : 440, KA = yari ? 13 : 19, KS = yari ? 260 : 620, DAMLA = yari ? 2500 : 9000, tanim = { HIZ: hiz };
  const FS = hava ? SU_FS : SU_FS.replace('#include <gok>', ''); // gök modülü olmayan denemelerde yalın pus
  const [PSu, PSu2] = [false, true].map(IKILI => G.program({ ad: IKILI ? 'su ikili' : 'su', vs: SU_VS, fs: FS, tanim: { ...tanim, HAVA: hava, ORNEK: yari ? 3 : 6, IKILI } })), [PKup, PKup2] = [false, true].map(IKILI => G.program({ ad: IKILI ? 'su-küp ikili' : 'su-küp', vs: SU_KUP_VS, fs: FS, tanim: { KUPE: true, HAVA: hava, ORNEK: yari ? 1 : 2, IKILI } })), PDip = G.program({ ad: 'su-dip', fs: DIP_FS, tanim: { IKILI: true } }), PKor = G.program({ ad: 'su-kordon', vs: KOR_VS, fs: KOR_FS, tanim });
  const PDam = G.program({ ad: 'su-damla', vs: DAM_VS, fs: DAM_FS, tanim: { IKILI: true } }), PYan = G.program({ ad: 'su-yansi', fs: YAN_FS }), PDok = G.program({ ad: 'su-doku', fs: DOK_FS }), PIz = G.program({ ad: 'su-iz', fs: IZ_FS });
  const uKopukDoku = G.doku({ w: 512, h: 512, bicim: 'rgba8', mip: true, sarma: 'tekrar', aniso: 8 });
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); G.gecis(PDok, {}, G.hedef({ renkler: [uKopukDoku] })); G.mipYap(uKopukDoku);
  const bos = G.doku({ w: 1, h: 1, bicim: 'rg8', veri: new Uint8Array(2) }), bosD = G.doku({ tur: 'dizi', w: 1, h: 1, k: 2, bicim: 'rg16f' }), KNA = 97, KNR = 72, uYay = G.doku({ w: 512, h: 2, bicim: 'r32f', filtre: 'yakin' }), yay = new Float32Array(1024);
  const izgara = (na, nr) => { const v = gl.createVertexArray(), d = new Uint32Array((na - 1) * (nr - 1) * 6); let o = 0; for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na - 1; i++) { const a = j * na + i, b = a + na; d[o++] = a; d[o++] = b; d[o++] = a + 1; d[o++] = a + 1; d[o++] = b; d[o++] = b + 1; } G.vao(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); G.vao(null); return { v, n: o }; };
  const suAg = izgara(NA, NR), korAg = izgara(KA, KS), kupAg = izgara(KNA, KNR);
  const isindi = [0, 0]; let yansi = null, sonT = 0, kiyi = null, kopukH = null, izH = null;

  // Yoğunluk eğrisinden eşit pay: çizgiler deliğin olduğu yerde sıklaşır
  function dagit(satir, n, a, b, yog) { const M = 600, c = [0]; for (let i = 0; i < M; i++) c.push(c[i] + yog(a + (b - a) * (i + 0.5) / M)); let k = 0; const cikti = []; for (let i = 0; i < n; i++) { const h = c[M] * i / (n - 1); while (k < M - 1 && c[k + 1] < h) k++; cikti.push(a + (b - a) * (k + (h - c[k]) / (c[k + 1] - c[k])) / M); } cikti.forEach((x, i) => { yay[satir * 512 + i] = x; }); }
  function izgaraAyar(kam, bakis, tanY, oran, D, D2) {
    const h = Math.max(0.35, Math.abs(kam[1] - SU_Y)), dx = D.x - kam[0], dz = D.z - kam[2], ud = Math.hypot(dx, dz), R = D.R, etki = D.g > 0, et2 = D2.g > 0, dx2 = D2.x - kam[0], dz2 = D2.z - kam[2], u2 = Math.hypot(dx2, dz2);
    const r0 = h * 0.12, um = (r) => Math.log((r + r0) / r0), ters = (u) => (Math.exp(u) - 1) * r0; // halkalar: yakında sık
    dagit(1, NR, 0, um(80000), (u) => { const r = ters(u); let y = r < h * 2 ? 0.7 : r < 60 * h ? 1.7 : 0.45; if (etki) y += 5.5 * Math.exp(-(((r - ud) / (2.6 * R)) ** 2)) * Math.min(4, (r + r0) / R) ; if (et2) y += 4 * Math.exp(-(((r - u2) / (2.6 * D2.R)) ** 2)) * Math.min(4, (r + r0) / D2.R); return y; });
    for (let i = 0; i < NR; i++) yay[512 + i] = ters(yay[512 + i]);
    const yat = Math.hypot(bakis[0], bakis[2]), az = Math.atan2(bakis[2], bakis[0]), egim = Math.atan2(-bakis[1], yat), yy = Math.atan(tanY);
    let ya = Math.PI; if (egim + yy < 1.25 && egim > -1.2) { const alt = egim + yy; ya = Math.min(Math.PI, Math.atan(tanY * oran * Math.sqrt(1 + tanY * tanY) / Math.max(0.12, Math.cos(alt) / Math.cos(yy))) * 1.12 + 0.06); }
    let da = Math.atan2(dz, dx) - az; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI)); const ga = Math.max(0.02, 2.4 * R / Math.max(ud, R));
    let d2 = Math.atan2(dz2, dx2) - az; d2 -= 2 * Math.PI * Math.round(d2 / (2 * Math.PI)); const g2 = Math.max(0.02, 2.4 * D2.R / Math.max(u2, D2.R));
    dagit(0, NA, -ya, ya, (a) => 1 + (etki ? 2.2 * Math.exp(-(((a - da) / ga) ** 2)) : 0) + (et2 ? 2 * Math.exp(-(((a - d2) / g2) ** 2)) : 0)); for (let i = 0; i < NA; i++) yay[i] += az;
    G.dokuYaz(uYay, yay, 0, 0, 512, 2);
  }
  // Deliğin suya etkisi (CPU'da bir kez): güç, koni boyu, girdap derinliği
  // s: deliğin altı deniz mi (0..1); g: çevrede deniz var mı
  function delikDurum(d, T) {
    const [x, y, z, R] = d, H = y - SU_Y; if (!(R > 0.3) || H < -R) return { g: 0, A: 0, w: 0, s: 0, x, y, z, R, H, evre: 0 };
    const u = kiyi && kiyi.uzaklik ? kiyi.uzaklik(x, z) : 500, s = yumusak(-0.2 * R, 0.8 * R, u);
    const g = yumusak(14, 5.5, H / R) * yumusak(0.3, 1.5, R) * yumusak(-1.6 * R, 0.4 * R, u), w = yumusak(2, 34, R) * g, A = g * s * Math.min(0.40 * Math.max(0, H - 0.6 * R), 1.55 * R);
    return { g, A, w, s, x, y, z, R, H, evre: T * 0.62 };
  }
  // İkinci delik ve iki deliğin ortak girdabı; hepsi ortak bloktan (T'nin işlevi). Yoksa BOS döner ve gölgelendirici hiçbir ek iş yapmaz
  const BOS = { g: 0, A: 0, w: 0, s: 0, x: 0, y: 0, z: 0, R: 1, H: 0, evre: 0 }, K0 = 4.164; let yonS = -1; // K0: sarmal çizelgesinin sabiti (om·tau^3/8), birleşme anında
  function ikili(al, D, T) {
    const d1 = al('uDelik'), d2 = al('uDelik2'), c = al('uCift'), q = al('uCift2'), cw = c[3], var2 = d2[3] > 0 && Math.hypot(d2[0] - d1[0], d2[2] - d1[2]) > 1, D2 = var2 ? delikDurum(d2, T) : BOS, sakin = q[3] > 1e8 ? 0 : q[3] > 0 ? cw : 1 - yumusak(3.5, 7, -q[3]), O = { w: 0, u: [0, 1, 0, 0], v: [0, 1, 0, 0], y: sakin };
    if (D2 !== BOS) D2.evre = T * 0.62 + 2; if (!(cw > 0.002)) return { D, D2, O };
    const ort = kiyi && kiyi.uzaklik ? yumusak(-60, 160, kiyi.uzaklik(c[0], c[2])) : 1, w = cw * ort; if (w < 0.002) return { D: sakin > 0 ? { ...D, w: D.w * (1 - 0.72 * sakin) } : D, D2, O };
    { const a = al('uDelikE'), b = al('uDelik2E'), z = al('uZaman'), ex = b[0] - a[0], ez = b[2] - a[2], nx = d2[0] - d1[0], nz = d2[2] - d1[2], v = (ex * nz - ez * nx) * (z[0] - z[1]); if (q[2] < 0) yonS = -1; else if (q[3] > 0 && b[3] > 0 && Math.abs(v) > 1e-3) yonS = v > 0 ? 1 : -1; }
    const Rm = var2 ? (d1[3] + d2[3]) / 2 : d1[3] * 0.53, ta = q[3], K = ta > 0 ? Math.min(Math.abs(q[2]) * Math.pow(ta, 0.375), K0) : K0, k = 1.6 * K * yonS, son = q[1] + (ta > 0 ? k * Math.pow(ta, 0.625) : 0), ro = 0.5 * q[0] + 2.3 * Rm;
    D = { ...D, w: D.w * (1 - 0.72 * Math.max(w, sakin)), A: D.A * (1 + 0.18 * w) }; if (var2) { D2.w *= 1 - 0.72 * w; D2.A *= 1 + 0.18 * w; }
    O.w = w; O.u = [w, ro, 0.42 * Rm, 0.15 * Rm]; O.v = [k, 760, ta, son]; return { D, D2, O };
  }
  const olayli = (al, I) => I.D2.g > 0 || I.O.y > 0 || al('uCift')[3] > 0 || al('uDalga')[2] >= 0 || al('uDisk2I')[2] > 0; // ikili sürüm gerekli mi
  const kutu = (k) => k ? [k[0], k[1], 1 / (k[2] - k[0]), 1 / (k[3] - k[1])] : [0, 0, 0, 0];
  const yuzeyU = ({ D, D2, O }) => ({ uSuDalga: dalga.uDalga, uEgim: dalga.uEgim, uKopukDoku, uKiyi: kiyi ? kiyi.doku : bosD, uKopuk: kopukH ? kopukH.doku : bos, uKas: KASKAD.flatMap(k => [1 / k.L, Math.cos(k.aci), Math.sin(k.aci), 1]), uSuA: [akinti[0], akinti[1], SU_Y, S.genlik], uKiyiK: [...kutu(kiyi && kiyi.kutu), ...kutu(kiyi && kiyi.uzakKutu)], uKopukK: kutu(kopukH && kopukH.kutu), uGir: [D.g, D.A, D.w, D.evre], uGir2: [D2.g, D2.A, D2.w, D2.evre], uOrt: O.u, uOrt2: O.v, uOrtY: O.y });
  const S = {
    SU_Y, dalga, uKopukDoku, akinti, genlik: 1, hata: [0, 0, 0, 0],
    kiyiAta(k) { kiyi = k; }, // {doku, kutu:[x0,z0,x1,z1]}
    kopukAta(k) { kopukH = k; },
    delikDurum, programlar: [PSu, PSu2, PKup, PKup2, PDip, PKor, PDam, PYan],
    // Vapur izi: tekneler [{x,z,yon (rad, gidiş yönü atan2(dz,dx)),hiz,boy,en,guc}] (en çok 8), kutu [x0,z0,x1,z1]. Haritayı kendisi bağlar.
    izYap(tekneler, kutu, T, n = 1024) {
      if (!izH) { izH = G.hedef({ renkler: [G.doku({ w: n, h: n, bicim: 'rgba16f' })] }); } const a = [], b = [], m = Math.min(8, tekneler.length);
      for (let i = 0; i < 8; i++) { const t = tekneler[i] || { x: 0, z: 0, yon: 0, hiz: 0, boy: 1, en: 1 }; a.push(t.x, t.z, Math.cos(t.yon), Math.sin(t.yon)); b.push(t.hiz, t.boy, t.en, t.guc ?? 1); }
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); G.gecis(PIz, { uKutu: [kutu[0], kutu[1], kutu[2] - kutu[0], kutu[3] - kutu[1]], uTek: a, uTek2: b, uSayi: m, uT: T, uKopukDoku }, izH); return kopukH = { doku: izH.doku, kutu };
    },
    guncelle(T) { sonT = T; dalga.guncelle(T); },
    // Opak sahne bittikten sonra: yarı boy yansı kaynağı (ciz kendisi çağırır)
    yansiHazirla(sahneKopya, derinlik) {
      const w = Math.max(1, sahneKopya.w >> 1), h = Math.max(1, sahneKopya.h >> 1);
      if (!yansi || yansi.w !== w || yansi.h !== h) { if (yansi) { G.sil(yansi); G.sil(yansi.doku); } yansi = G.hedef({ renkler: [G.doku({ w, h, bicim: 'rgba16f', mip: true, seviye: 6 })] }); }
      G.gecis(PYan, { uSahne: sahneKopya, uDerin: derinlik, uSuY: SU_Y }, yansi); G.mipYap(yansi.doku); return yansi.doku;
    },
    // Deliğin çevre küpüne deniz: bükülen ışınlar suyu görsün (yoksa deniz dibini görüp kum rengi çiziyordu). Bağlı küp yüzüne çizer.
    kup({ kare, cm, mk, ek = {}, gokKup, piksel }) {
      const al = (a, n = 4) => kare.veri.subarray(kare.yer[a].o, kare.yer[a].o + n), d = al('uDelik'), I = ikili(al, delikDurum(d, al('uZaman')[0]), al('uZaman')[0]), D = I.D, C = G.ek.EXT_depth_clamp; D.w = Math.min(D.w, 8 / Math.max(D.R, 1)); I.D2.w = Math.min(I.D2.w, 8 / Math.max(I.D2.R, 1)); I.O.u = [0, 1, 0, 0]; // küpte dip silinmez: çukur sığ kalır
      gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); if (C) gl.enable(C.DEPTH_CLAMP_EXT);
      G.ata(olayli(al, I) ? PKup2 : PKup, { ...ek, ...yuzeyU(I), uGokKup: gokKup, uGokA: [Math.max(0, gokKup.seviye - 2), 1, 5, 0], uPus: [1, 1, 1, 1 / 9000], uHata: S.hata, uCizM: cm, uKupMerkez: mk, uBoy: [KNA, KNR], uKupR: Math.log(70000 / (0.03 * d[3]) + 1) });
      G.vao(kupAg.v); if (!isindi[1]) { isindi[1] = 1; const e = G.kullan(PKup2); G.ata(e, { ...ek, ...yuzeyU(I), uGokKup: gokKup, uCizM: cm, uKupMerkez: mk, uBoy: [KNA, KNR], uKupR: 1 }); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_INT, 0); G.kullan(olayli(al, I) ? PKup2 : PKup); } gl.drawElements(gl.TRIANGLES, kupAg.n, gl.UNSIGNED_INT, 0); if (C) gl.disable(C.DEPTH_CLAMP_EXT);
    },
    // kare: Kare bloğu nesnesi (veriler oradan okunur)
    ciz({ kare, sahneKopya, derinlik, gokKup, hedef, gokCarpan = 1, pus = [1, 1, 1, 1 / 9000], gunesEngel = true, kordon = true, damla = true, ek = {} }) {
      const al = (a, n = 4) => kare.veri.subarray(kare.yer[a].o, kare.yer[a].o + n), kam = al('uKam'), uG = al('uG', 16), uI = al('uI', 16), d = al('uDelik'), T = al('uZaman')[0], I = ikili(al, delikDurum(d, T), T), { D, D2, O } = I;
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); S.yansiHazirla(sahneKopya, derinlik);
      izgaraAyar(kam, [-uG[2], -uG[6], -uG[10]], 1 / uI[5], uI[5] / uI[0], D, D2);
      const ort = { ...ek, ...yuzeyU(I),
        uSahne: sahneKopya, uDerin: derinlik, uYansi: yansi.doku, uGokKup: gokKup, uGokA: [Math.max(0, gokKup.seviye - 2), gokCarpan, 5, gunesEngel ? 1 : 0], uPus: pus, uHata: S.hata };
      G.bagla(hedef); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS);
      if (D.w > 0.02 || D2.w > 0.02 || O.w > 0.02) { gl.colorMask(false, false, false, false); gl.depthFunc(gl.ALWAYS); G.gecis(PDip, ort); gl.colorMask(true, true, true, true); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); }
      G.vao(suAg.v); if (!isindi[0]) { isindi[0] = 1; G.ata(PSu2, { ...ort, uYay, uBoy: [NA, NR] }); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_INT, 0); } /* ikili sürüm ekran kartında yüklemede hazırlansın, doğum anında takılmasın */ G.ata(olayli(al, I) ? PSu2 : PSu, { ...ort, uYay, uBoy: [NA, NR] }); gl.drawElements(gl.TRIANGLES, suAg.n, gl.UNSIGNED_INT, 0);
      const kg = D.g * D.s * yumusak(1.4, 2.6, D.H / D.R);
      if (kordon && kg > 0.02) { const uKor = [SU_Y + D.A * 0.35, SU_Y + D.A * 0.93, kg, D.evre * 2.2]; G.ata(PKor, { ...ort, uKor, uBoy: [KA, KS] }); G.vao(korAg.v); gl.drawElementsInstanced(gl.TRIANGLES, korAg.n, gl.UNSIGNED_INT, 0, 3); }
      if (damla && (D.g * D.s > 0.02 || D2.g * D2.s > 0.02)) {
        const cok = hedef && hedef.renkler.length > 1; if (cok) gl.drawBuffers([gl.COLOR_ATTACHMENT0, ...hedef.renkler.slice(1).map(() => gl.NONE)]);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); const iki = D2.g * D2.s > 0.02; [D, D2].forEach((q, i) => { if (q.g * q.s <= 0.02) return; const n = Math.floor(DAMLA * (iki ? 0.6 : 0.3 + 0.7 * q.w)); G.ata(PDam, { ...ort, uKim: i, uDam: [n, T, q.g * q.s, SU_Y + q.A] }); G.vao(G.bosVao); gl.drawArrays(gl.TRIANGLES, 0, n * 6); }); gl.disable(gl.BLEND); gl.depthMask(true);
        if (cok) gl.drawBuffers(hedef.renkler.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
      }
      gl.disable(gl.DEPTH_TEST);
    },
    // Yüzdürme: su yüzeyinin dünya y'si. delik: [x,y,z,R] verilirse koni de katılır.
    yukseklikte(x, z, T, delik = null) {
      let h = SU_Y + dalga.yukseklik(x - akinti[0] * T, z - akinti[1] * T, T) * S.genlik * 0.9;
      if (delik) { const D = delikDurum(delik, T); if (D.g > 0) { const r = Math.hypot(x - D.x, z - D.z) / D.R; if (r < 16) h += (D.A * (0.62 * Math.pow(1 + (r / 0.95) ** 2, -1.15) + 0.38 * Math.exp(-r * 2.3)) - D.w * D.R * (0.85 * Math.exp(-(((r - 3.1) / 1.5) ** 2)) + 0.13 * Math.exp(-(((r - 6.2) / 3) ** 2)))) * (1 - yumusak(10, 16, r)); } }
      return h;
    },
    egimde(x, z, T, delik = null, e = 1) { const a = S.yukseklikte(x, z, T, delik); return [(S.yukseklikte(x + e, z, T, delik) - a) / e, (S.yukseklikte(x, z + e, T, delik) - a) / e]; },
  };
  return S;
}
