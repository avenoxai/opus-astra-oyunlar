// Bahçe eşyaları ortak yardımcıları. Ek köşe dizileri (isteğe bağlı): ruzgar (0..1 salınım ağırlığı), koseRenk (çarpan, rgb).
import * as Y from '../yapi.mjs'; import { zar } from '../../cekirdek/mat.js'; import { MALZEME, MALZEME_NO } from '../../doku/liste.js';
export { Y, zar };
export const PI = Math.PI;
// Malzeme kalıpları (renk doğrusal çarpan)
export const A = { // ahşap
  ceviz: { malzeme: 'ahsap_cilali', renk: [0.34, 0.28, 0.25], tur: 'ahsap', damar: [0, 1, 0], kir: { adet: 14 } },
  bal: { malzeme: 'ahsap_cilali', renk: [1.0, 0.92, 0.78], tur: 'ahsap', damar: [0, 1, 0], kir: { adet: 14 } },
  ham: { malzeme: 'ahsap_ham', renk: [0.95, 0.86, 0.76], tur: 'ahsap', damar: [1, 0, 0], kir: { adet: 14 } },
  yesil: { malzeme: 'ahsap_boyali', renk: [0.075, 0.17, 0.135], tur: 'ahsap', damar: [0, 1, 0], kir: { adet: 14 } },
  kirmizi: { malzeme: 'ahsap_boyali', renk: [0.52, 0.045, 0.03], tur: 'ahsap', damar: [1, 0, 0], kir: { adet: 14 } },
};
export const D = { // maden
  dokum: { malzeme: 'demir_dokum', renk: [0.055, 0.06, 0.06], tur: 'celik', damar: [0, 1, 0], puruz: 0.5, metal: 0.3, kir: { adet: 8 } },
  celik: { malzeme: 'celik_parlak', renk: [0.82, 0.82, 0.8], tur: 'celik', damar: [0, 1, 0], puruz: 0.2, metal: 1, kir: { adet: 6 } },
  firca: { malzeme: 'celik_firca', renk: [0.72, 0.72, 0.7], tur: 'celik', damar: [0, 1, 0], puruz: 0.35, metal: 1, kir: { adet: 6 } },
  pirinc: { malzeme: 'pirinc', renk: [0.86, 0.6, 0.24], tur: 'celik', damar: [0, 1, 0], puruz: 0.25, metal: 1, kir: { adet: 6 } },
  bakir: { malzeme: 'bakir', renk: [0.86, 0.42, 0.24], tur: 'celik', damar: [0, 1, 0], puruz: 0.26, metal: 1, kir: { adet: 8 } },
  tel: { malzeme: 'duz', renk: [0.02, 0.02, 0.02], tur: 'celik', damar: [1, 0, 0], puruz: 0.6, metal: 0, kir: { adet: 4 } },
};
export const TAS = { malzeme: 'tas_kesme', renk: [0.9, 0.86, 0.78], tur: 'tas', damar: [1, 0, 0], kir: { adet: 16 } };
export const CAM = { malzeme: 'duz', renk: [0.95, 0.98, 0.97], tur: 'cam', damar: [0, 1, 0], puruz: 0.04, metal: 0, saydam: 0.85, kir: { adet: 14 } };
export const KUMAS = { malzeme: 'kumas', renk: [1, 1, 1], tur: 'kumas', damar: [1, 0, 0], kati: false, kir: { adet: 10 } };
export const LASTIK = { malzeme: 'lastik', renk: [0.03, 0.03, 0.03], tur: 'celik', damar: [1, 0, 0], puruz: 0.8, metal: 0, kir: { adet: 6 } };

export const cubuk = (a, b, r, o = {}) => Y.boru([a, b], r, { dilim: 8, bolum: 1, ...o, damar: birim([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) });
export const birim = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
export const K = (en, yuk, boy, konum, o = {}, donme = [0, 0, 0]) => Y.donustur(Y.kutu(en, yuk, boy, { ...o, dilim: o.kutuDilim ?? 1 }), { konum, donme });
export const tasi = (p, konum, donme, olcek) => { const r = Y.donustur(p, { konum, donme, olcek }); return r; };
// Birleştirme: ruzgar ve koseRenk dizilerini de taşır
export function birles(liste, o = {}) {
  liste = liste.flat(9); const r = Y.birlestir(liste, o);
  for (const [a, w, v] of [['ruzgar', 1, 0], ['koseRenk', 3, 1]]) { delete r[a]; if (!liste.some(p => p[a])) continue; const d = new Float32Array(r.konum.length / 3 * w).fill(v); let k = 0; for (const p of liste) { if (p[a]) d.set(p[a], k); k += p.konum.length / 3 * w; } r[a] = d; }
  return r;
}
export function esya(ad, parcalar, kutle, carpisma, ek = {}) {
  parcalar = parcalar.flat(9).filter(Boolean);
  // Modül içinde puruz/metal mutlak yazılır; katı gölgelendirici doku ortalamasıyla ÇARPAR, burada çarpana çevrilir (0..2).
  for (const p of parcalar) { p.kir = { ...p.kir }; p.damar = p.damar || [0, 1, 0]; const m = MALZEME[MALZEME_NO[p.malzeme]]; if (!m) throw new Error('malzeme yok: ' + p.malzeme); if (p.puruz != null && !p.carpanli) p.puruz = Math.min(2, Math.max(.02, p.puruz / m.puruz)); if (p.metal != null && !p.carpanli) p.metal = m.metal > 0 ? Math.min(2, p.metal / m.metal) : 0; p.carpanli = true; }
  // Kırık bütçesi: eşya başına toplam ~50-140 kırık, parçalara boylarıyla orantılı dağılır (parçadaki adet üst sınırdır)
  const capi = (L) => Math.hypot(...Y.kutuOlc(L).en), boylar = parcalar.map(p => capi([p])), top = boylar.reduce((x, y) => x + y, 0), but = ek.kirik ?? Math.min(140, 40 + 30 * capi(parcalar));
  parcalar.forEach((p, i) => { const k = p.tur === 'celik' ? .5 : p.malzeme === 'hasir' ? .35 : 1; p.kir.adet = Math.max(1, Math.min(p.kir.adet || 12, Math.round(but * k * boylar[i] / top))); });
  // Aynı boydaki tahtalarda desen tekrarlamasın: her parçaya kendi uv kayması
  const kz = zar(ad.length * 977 + parcalar.length); for (const p of parcalar) if ((p.tur === 'ahsap' || p.tur === 'tas') && !p.uvSabit) { const a = kz.ara(0, 5), b = kz.ara(0, 5); p.uv = p.uv.map((x, i) => x + (i % 2 ? b : a)); }
  if (!carpisma) { const o = Y.kutuOlc(parcalar); carpisma = [kutuC([(o.min[0] + o.max[0]) / 2, (o.min[1] + o.max[1]) / 2, (o.min[2] + o.max[2]) / 2], [o.en[0] / 2, o.en[1] / 2, o.en[2] / 2])]; }
  return { ad, parcalar, kutle, carpisma, ...ek };
}
export const kutuC = (konum, yari, q) => ({ tip: 'kutu', konum, yari, ...(q ? { q } : {}) }); // yarı boylar
export const silC = (konum, r, h) => ({ tip: 'silindir', konum, r, h }); // konum: orta nokta, eksen y
// Halka: dik kesitli yuvarlatılmış çember (oturak kasnağı, jant)
export const halka = (r0, r1, y0, y1, pah, o) => Y.torna([[r0 + pah, y0], [r1 - pah, y0], [r1 - pah * .3, y0 + pah * .3], [r1, y0 + pah], [r1, y1 - pah], [r1 - pah * .3, y1 - pah * .3], [r1 - pah, y1], [r0 + pah, y1], [r0 + pah * .3, y1 - pah * .3], [r0, y1 - pah], [r0, y0 + pah], [r0 + pah * .3, y0 + pah * .3], [r0 + pah, y0]], { kirisAci: 70, ...o });
// Simit: çember boru
export const cember = (r, kesit, o = {}, n = 32) => Y.boru(Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * PI * 2) * r, 0, Math.sin(i / 12 * PI * 2) * r]), kesit, { kapali: true, dilim: 8, bolum: n, ...o });

// --- Elle yazı: vuruş listeleri (x-yüksekliği 1). 'e' eğri, 'd' düz çizgi.
const YY = (x, y, r, a0, a1, n = 9, ry = r) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
const HARF = {
  a: [.95, [YY(.4, .5, .4, 50, 390, 11, .5), [[.8, 1], [.78, .3], [.98, .02]]]], c: [.8, [YY(.45, .5, .42, 45, 315, 9, .5)]], 'ç': [.8, [YY(.45, .5, .42, 45, 315, 9, .5), [[.48, -.02], [.42, -.17], [.6, -.26], [.42, -.42], [.3, -.38]]]],
  y: [.85, [[[.05, 1], [.12, .4], [.4, .12], [.68, .4], [.75, 1]], [[.75, 1], [.68, .1], [.5, -.5], [.15, -.6]]]], k: [.8, [[[.1, 1.7], [.08, .8], [.1, 0]], [[.68, .98], [.14, .45]], [[.26, .55], [.72, .02]]]],
  h: [.85, [[[.1, 1.7], [.08, .8], [.1, 0]], [[.1, .6], [.35, .98], [.65, .8], [.68, .3], [.72, 0]]]], v: [.8, [[[.04, 1], [.36, .02]], [[.36, .02], [.72, 1.05]]]], e: [.85, [[[.08, .5], [.74, .58], [.62, .93], [.3, .95], [.06, .55], [.18, .1], [.5, .02], [.78, .2]]]],
  t: [.65, [[[.3, 1.5], [.26, .7], [.34, .1], [.56, .06]], [[.02, 1.02], [.58, 1.06]]]], o: [.9, [YY(.43, .5, .39, 80, 445, 12, .5)]], s: [.7, [[[.6, .9], [.32, 1.02], [.1, .8], [.34, .52], [.6, .28], [.34, 0], [.05, .1]]]], i: [.35, [[[.15, 1], [.14, .4], [.22, 0]], [[.11, 1.42], [.2, 1.42]]]], m: [1.3, [[[.1, 1], [.1, 0]], [[.1, .6], [.35, .98], [.58, .75], [.6, 0]], [[.6, .6], [.85, .98], [1.08, .75], [1.12, 0]]]], l: [.35, [[[.12, 1.7], [.1, .7], [.2, 0]]]],
  'Ç': [1.35, [YY(.68, .85, .6, 48, 312, 12, .85), [[.72, 0], [.66, -.14], [.86, -.24], [.72, -.42], [.5, -.4]]]], A: [1.4, [[[.05, 0], [.68, 1.7]], [[.68, 1.7], [1.3, 0]], [[.3, .58], [1.06, .58]]]], Y: [1.25, [[[.03, 1.7], [.62, .82]], [[1.2, 1.7], [.62, .82]], [[.62, .82], [.62, 0]]]],
  S: [1.1, [[[1, 1.42], [.72, 1.7], [.3, 1.66], [.1, 1.3], [.36, .95], [.76, .74], [.98, .4], [.74, .04], [.3, .02], [.06, .3]]]], 'İ': [.5, [[[.22, 1.7], [.22, 0]], [[.17, 2.08], [.28, 2.08]]]], M: [1.6, [[[.1, 0], [.14, 1.7]], [[.14, 1.7], [.75, .5]], [[.75, .5], [1.36, 1.7]], [[1.36, 1.7], [1.42, 0]]]], T: [1.2, [[[.04, 1.7], [1.12, 1.7]], [[.58, 1.7], [.58, 0]]]],
  1: [.6, [[[.1, 1.3], [.36, 1.6]], [[.36, 1.6], [.34, 0]]]], 2: [.9, [[[.08, 1.25], [.3, 1.6], [.66, 1.45], [.6, 1], [.1, .04]], [[.1, .04], [.78, .06]]]], 5: [.9, [[[.7, 1.6], [.2, 1.58]], [[.2, 1.58], [.14, .95]], [[.14, .95], [.5, 1.02], [.74, .6], [.5, .06], [.08, .14]]]], 0: [.9, [YY(.42, .8, .34, 80, 445, 12, .8)]], ' ': [.6, []],
};
// xy düzleminde, z=0'da yazı; orta noktası x=0. boy: x-yüksekliği (m), en: vuruş genişliği yarısı, kal: kabarıklık
export function yazi(metin, boy, en, kal, o = {}, tohum = 5) {
  const z = zar(tohum), P = []; let x = 0; const ara = o.ara ?? .16;
  for (const h of metin) { const [g, v] = HARF[h] || HARF[' ']; for (const c of v) { const s = o.titrek ?? 0.03, n = c.length === 2 ? [c[0], [(c[0][0] + c[1][0]) / 2 + z.ara(-s, s), (c[0][1] + c[1][1]) / 2 + z.ara(-s, s)], c[1]] : c; P.push(Y.boru(n.map(q => [(x + q[0] + z.ara(-s, s)) * boy, (q[1] + z.ara(-s, s)) * boy, 0]), kal, { dilim: 6, bolum: c.length === 2 ? 5 : 16, ezik: en / kal, malzeme: 'duz', tur: 'tas', puruz: .95, kati: false, kir: { adet: 4 }, ...o })); } x += g + ara; }
  const p = birles(P), k = (x - ara) * boy / 2; for (let i = 0; i < p.konum.length; i += 3) p.konum[i] -= k; p.damar = [1, 0, 0]; return p;
}
// Uzaktan ince belli bardak (y=0 taban). ters: ağzı aşağı. Dolu ise çay sıvısı ayrı parça.
export function bardak({ dolu = false, tabak = false, ters = false, dilim = 16 } = {}) {
  const dis = [[0, 0], [.0195, 0], [.0215, .002], [.022, .006], [.0265, .022], [.0262, .034], [.0225, .052], [.0215, .062], [.0232, .076], [.0268, .0905]], ic = [[.0254, .0905], [.0218, .076], [.02, .062], [.021, .052], [.0246, .034], [.0246, .022], [.0195, .011], [0, .010]];
  const c = Y.torna([...dis, ...ic], { ...CAM, dilim, kirisAci: 80 }), P = [ters ? tasi(c, [0, .0905, 0], [PI, 0, 0]) : c];
  if (dolu) P.push(Y.torna([[0, .0112], [.019, .0118], [.0238, .022], [.0238, .034], [.0204, .052], [.0195, .062], [.0212, .075], [0, .0752]], { malzeme: 'duz', renk: [.42, .075, .012], tur: 'sivi', puruz: .05, metal: 0, saydam: .6, dilim, kir: { adet: 6 }, damar: [0, 1, 0] }));
  if (!tabak) return P;
  const t = Y.torna([[0, 0], [.03, 0], [.034, .002], [.054, .011], [.0555, .0125], [.054, .0135], [.034, .0055], [.027, .004], [0, .004]], { malzeme: 'porselen', renk: [.9, .88, .84], tur: 'seramik', dilim: dilim + 8, puruz: .12, metal: 0, kir: { adet: 10 }, damar: [1, 0, 0] });
  return [t, ...tasi(P, [0, .0045, 0])];
}
