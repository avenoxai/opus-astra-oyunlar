// Büyük parçalar: çaycı büfesi, semaver, simit arabası, sokak feneri, kıyı duvarı, rıhtım, bağlama babası, ip lamba
import { Y, zar, PI, A, D, TAS, CAM, KUMAS, LASTIK, cubuk, K, tasi, birles, esya, kutuC, silC, halka, cember, yazi, bardak } from './yardim.mjs';

// Bakır semaver parçaları (taban y=0, yükseklik ~0.98 baca ile). Musluk +z.
export function semaverParca() {
  const B = { ...D.bakir, dilim: 40 }, P = [], S = { ...D.pirinc, dilim: 40 };
  P.push(Y.torna([[0, 0], [.125, 0], [.13, .006], [.128, .02], [.108, .03], [.098, .045], [.1, .075], [.112, .085], [.112, .1], [.075, .112], [.066, .13]], S));
  P.push(Y.torna([[.066, .13], [.1, .142], [.142, .175], [.158, .22], [.162, .3], [.162, .4], [.156, .44], [.146, .455]], B));
  P.push(halka(.15, .167, .232, .244, .004, S), halka(.15, .167, .395, .407, .004, S));
  P.push(Y.torna([[.146, .455], [.168, .46], [.17, .468], [.15, .478], [.12, .5], [.075, .515], [.07, .53], [.082, .54], [.084, .552], [.07, .56], [.055, .562]], S));
  // demlik (üstte) ve baca
  P.push(tasi(Y.torna([[0, 0], [.055, 0], [.068, .006], [.085, .035], [.088, .062], [.074, .095], [.05, .11], [.046, .118], [.05, .122], [.044, .128], [.026, .142], [.012, .148], [.008, .156], [.014, .166], [.01, .177], [0, .179]], { ...B, dilim: 32 }), [0, .562, 0]));
  P.push(birles([Y.boru([[.08, .605, 0], [.115, .62, 0], [.13, .66, 0], [.15, .678, 0]], t => .015 - .008 * t, { ...B, dilim: 10, bolum: 12 }), Y.boru([[-.078, .59, 0], [-.13, .6, 0], [-.14, .65, 0], [-.105, .675, 0], [-.058, .665, 0]], .0062, { ...D.dokum, dilim: 8, bolum: 18 })]));
  P.push(Y.boru([[-.03, .5, -.075], [-.03, .62, -.11], [-.03, .8, -.115], [-.03, .985, -.115]], .03, { ...D.firca, renk: [.5, .48, .46], dilim: 16, bolum: 14 }), tasi(halka(.028, .034, 0, .014, .003, { ...S, dilim: 18 }), [-.03, .95, -.115]));
  for (const s of [-1, 1]) P.push(birles([cubuk([s * .155, .335, 0], [s * .185, .335, 0], .009, S), Y.boru([[s * .182, .37, 0], [s * .207, .362, 0], [s * .21, .31, 0], [s * .182, .3, 0]], .006, { ...S, dilim: 8, bolum: 12 })]), cubuk([s * .212, .312, -.0], [s * .212, .36, 0], .0125, { ...A.ceviz, dilim: 10 }));
  P.push(birles([Y.boru([[0, .185, .14], [0, .18, .19], [0, .176, .225], [0, .15, .238]], t => .012 - .003 * t, { ...S, dilim: 10, bolum: 10 }), cubuk([0, .178, .2], [0, .222, .2], .006, { ...S, dilim: 8 }), K(.05, .012, .008, [0, .226, .2], { ...S, pah: .003 }), tasi(Y.kure(.014, { ...S, dilim: 12 }), [0, .18, .2])]));
  return P;
}
export const semaver = () => esya('semaver', semaverParca(), 7.5, [silC([0, .28, 0], .165, .56), silC([0, .64, 0], .09, .18)], { buhar: [{ konum: [-.03, .99, -.115], en: .05, boy: .55, guc: 1 }, { konum: [.15, .68, 0], en: .02, boy: .25, guc: .6 }] });

// Çaycı büfesi: ön yüz +z. 2.6 x 1.7 x 2.5 m
export function bufe() {
  const z = zar(23), P = [], W = A.yesil, E = 2.6, B = 1.7, H = 2.34, krem = [.84, .76, .6], ham = { ...A.ham, renk: [.6, .42, .28] };
  const V = (c, a) => c.map(x => x * z.ara(1 - a, 1 + a));
  for (const x of [-1, 1]) for (const zz of [-1, 1]) P.push(K(.09, H + (zz > 0 ? .1 : -.04), .09, [x * (E / 2 - .045), (H + (zz > 0 ? .1 : -.04)) / 2, zz * (B / 2 - .045)], { ...W, pah: .008 }));
  // ön, yan, arka tahtaları (dik lambri; her biri ayrı parça)
  for (let i = 0; i < 20; i++) { const g = (E - .18) / 20; P.push(K(g - .004, .9, .022, [-E / 2 + .09 + g * (i + .5), .49, B / 2 - .055 + z.ara(-.0015, .0015)], { ...W, renk: V(W.renk, .12), pah: .006 })); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const g = (B - .18) / 9; P.push(K(.022, H - .1, g - .004, [s * (E / 2 - .05), H / 2, -B / 2 + .09 + g * (i + .5)], { ...W, renk: V(W.renk, .12), pah: .006 })); }
  for (let i = 0; i < 14; i++) { const g = (E - .18) / 14; P.push(K(g - .003, H - .1, .02, [-E / 2 + .09 + g * (i + .5), H / 2, -B / 2 + .05], { ...A.ham, damar: [0, 1, 0], renk: V([.75, .6, .45], .15), pah: .003 })); }
  // süpürgelik, kuşak, tezgah
  P.push(K(E + .02, .1, .03, [0, .055, B / 2 - .03], { ...W, damar: [1, 0, 0], pah: .006 }), K(E + .02, .07, .035, [0, .915, B / 2 - .028], { ...W, damar: [1, 0, 0], pah: .006 }));
  P.push(K(E + .12, .045, .3, [0, .975, B / 2 + .02], { ...A.bal, renk: [.62, .54, .46], damar: [1, 0, 0], pah: .01 }), K(E - .2, .035, .36, [0, .97, B / 2 - .315], { ...A.bal, renk: [.55, .48, .42], damar: [1, 0, 0], pah: .006 }));
  // çatı: saç ve kirişler
  P.push(Y.donustur(Y.yuzey((u, v) => { const x = (u - .5) * (E + .36); return [x, .014 * Math.sin(u * PI * 2 * 38) + v * -.16, (.5 - v) * (B + .3)]; }, 190, 1, { malzeme: 'pas', renk: [.62, .58, .55], tur: 'celik', kalinlik: .0015, enM: E + .36, boyM: B + .3, damar: [0, 0, 1], kir: { adet: 20 } }), { konum: [0, H + .2, 0] }));
  for (const zz of [-.78, 0, .78]) P.push(K(E + .2, .08, .05, [0, H + .075 + zz * .08, zz], { ...ham, pah: .006 }));
  P.push(K(E, .2, .025, [0, H - .03, B / 2 - .02], { ...W, damar: [1, 0, 0], pah: .006 }));
  // tente: 13 şerit, krem-bordo; alınlığı dalgalı
  const N = 13, tx = u => (u - .5) * (E + .16), ty = (u, v) => H + .02 - .36 * v - .05 * Math.sin(v * PI) - .012 * Math.sin(u * PI * 6) * v;
  for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, o = { ...KUMAS, renk: i % 2 ? krem : [.17, .014, .02], enM: .21, boyM: 1.1, damar: [0, -.3, 1] };
    const p = Y.yuzey((u, v) => { const q = u0 + (u1 - u0) * u; return [tx(q), ty(q, v), B / 2 + .0 + v * .98]; }, 4, 10, o), q2 = Y.yuzey((u, v) => { const q = u0 + (u1 - u0) * u; return [tx(q), ty(q, 1) - v * (.12 + .05 * Math.sin(u * PI)), B / 2 + .98 + .01 * v + .008 * Math.sin(q * 40) * v]; }, 8, 3, { ...o, boyM: .17 });
    p.ruzgar = Float32Array.from({ length: p.konum.length / 3 }, (_, k) => Math.floor(k / 5) / 10 * .25); q2.ruzgar = Float32Array.from({ length: q2.konum.length / 3 }, (_, k) => .25 + Math.floor(k / 9) / 3 * .75); P.push(p, q2); }
  P.push(cubuk([-E / 2 - .08, H - .345, B / 2 + .975], [E / 2 + .08, H - .345, B / 2 + .975], .011, { ...D.firca, dilim: 8 })); for (const s of [-1, 1]) P.push(cubuk([s * (E / 2 + .03), H - .62, B / 2 - .02], [s * (E / 2 + .05), H - .35, B / 2 + .96], .008, { ...D.dokum, dilim: 6 }));
  // tabela (tentenin üstünde, hafif öne eğik)
  const tab = [K(1.5, .46, .03, [0, 0, 0], { ...A.yesil, renk: [.05, .105, .16], damar: [1, 0, 0], pah: .006 }), ...[-1, 1].flatMap(s => [K(1.56, .035, .045, [0, s * .23, .004], { ...A.bal, renk: [.8, .7, .52], damar: [1, 0, 0], pah: .006 }), K(.035, .49, .045, [s * .765, 0, .004], { ...A.bal, renk: [.8, .7, .52], pah: .006 })]), tasi(yazi('ÇAY', .148, .021, .0035, { renk: [.92, .84, .64], titrek: .006, puruz: .5, ara: .34, dilim: 8 }), [0, -.095, .0165]),
    tasi(yazi('ÇAY', .148, .0265, .0015, { renk: [.42, .03, .02], titrek: .006, puruz: .6, ara: .34 }), [.007, -.102, .0152])]; P.push(...tasi(tab, [0, H + .37, B / 2 + .05], [.1, 0, 0])); for (const s of [-1, 1]) P.push(cubuk([s * .55, H + .1, B / 2 + .02], [s * .55, H + .55, B / 2 - .0], .012, { ...D.dokum, dilim: 6 }));
  // raflar ve ters dizili bardaklar
  for (let r = 0; r < 3; r++) { const y = 1.3 + r * .3; P.push(K(E - .24, .024, .24, [0, y, -B / 2 + .185], { ...ham, renk: [.5, .33, .2], pah: .004 })); for (const s of [-.85, 0, .85]) P.push(K(.02, .1, .16, [s, y - .06, -B / 2 + .15], { ...ham, pah: .004 }));
    if (r < 2) { const b = []; for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { if (r && i > 17) continue; b.push(tasi(bardak({ ters: true, dilim: 10 }), [-1.08 + i * .066 + z.ara(-.004, .004), y + .0125, -B / 2 + .14 + j * .075 + z.ara(-.004, .004)])); } for (let i = 0; i < b.length; i += 8) P.push(birles(b.slice(i, i + 8))); }
    if (r < 2) for (let i = 0; i < 4 + r * 4; i++) { const t = bardak({ tabak: true })[0]; P.push(birles(Array.from({ length: 9 }, (_, k) => tasi(t, [r ? .3 + i * .125 - (i > 5 ? .0 : 0) : .75 + i * .118 - .0, y + .013 + k * .0062, -B / 2 + .17 + z.ara(-.01, .01)])))); }
    else for (let i = 0; i < 14; i++) { const x = -1.05 + i * .16, h = z.ara(.13, .2), c = z.sec([[.5, .05, .03], [.62, .42, .1], [.05, .16, .1], [.7, .66, .56], [.04, .08, .2]]); P.push(i % 3 ? tasi(Y.torna([[0, 0], [.05, 0], [.053, .004], [.053, h - .02], [.05, h - .015], [.05, h], [0, h + .003]], { malzeme: 'duz', renk: c, tur: 'celik', puruz: .35, metal: 0, dilim: 20, damar: [0, 1, 0] }), [x, y + .013, -B / 2 + .17]) : K(.11, h, .08, [x, y + .013 + h / 2, -B / 2 + .17], { malzeme: 'duz', renk: c, tur: 'ahsap', puruz: .6, pah: .003 })); } }
  // tezgah üstü: semaver, tepsi, şeker, sayaç gözü
  P.push(...tasi(semaverParca(), [-.72, .9875, B / 2 - .33], [0, .25, 0]));
  P.push(...tasi(tepsiParca(6, false), [.05, .9975, B / 2 + .0], [0, .3, 0]));
  P.push(...tasi([...kavanoz([.75, .7, .62]), ...tasi(kavanoz([.2, .07, .03]), [.14, 0, .01])], [.62, .9975, B / 2 - .02]));
  for (let i = 0; i < 5; i++) P.push(...tasi(bardak({ dilim: 12, ters: true }), [.45 + (i % 3) * .07, .988, B / 2 - .22 - (i / 3 | 0) * .07]));
  // iç lamba
  P.push(cubuk([0, H - .02, .1], [0, H - .28, .1], .003, D.tel), tasi(Y.torna([[.02, .1], [.03, .095], [.13, .02], [.135, 0], [.131, 0], [.125, .02], [.02, .09]], { ...D.dokum, renk: [.06, .14, .1], dilim: 24 }), [0, H - .38, .1]), tasi(Y.kure(.032, { malzeme: 'duz', renk: [1, .8, .5], tur: 'cam', isik: [14, 7.2, 2.4], dilim: 14 }), [0, H - .37, .1]));
  return esya('bufe', P, 420, [kutuC([0, .5, B / 2 - .1], [E / 2, .5, .25]), kutuC([-E / 2 + .05, H / 2, 0], [.05, H / 2, B / 2]), kutuC([E / 2 - .05, H / 2, 0], [.05, H / 2, B / 2]), kutuC([0, H / 2, -B / 2 + .1], [E / 2, H / 2, .12]), kutuC([0, H + .15, .1], [E / 2 + .15, .1, B / 2 + .2])], { buhar: [{ konum: [-.72 - .057, 1.98, B / 2 - .33 - .1], en: .06, boy: .8, guc: 1 }], isiklar: [{ konum: [0, H - .4, .1], renk: [1, .62, .28], guc: 6, uzak: 4 }] });
}
export function kavanoz(renk) { return [Y.torna([[0, 0], [.05, 0], [.055, .005], [.055, .12], [.044, .135], [.044, .15], [.041, .15], [.041, .133], [.052, .118], [.052, .007], [0, .004]], { ...CAM, dilim: 24 }), Y.torna([[0, .005], [.05, .006], [.0505, .09], [.03, .1], [0, .104]], { malzeme: 'duz', renk, tur: 'toprak', puruz: .9, dilim: 20, damar: [0, 1, 0] }), Y.torna([[0, .148], [.046, .148], [.047, .152], [.047, .166], [.044, .17], [0, .17]], { ...D.firca, renk: [.7, .1, .06], metal: .2, dilim: 24 })]; }

// Çaycı tepsisi: askılı (üç kol, halka) ya da düz
export function tepsiParca(n = 6, aski = true, dolu = true) {
  const T = { ...D.celik, puruz: .24, dilim: 56 }, P = [Y.torna([[0, 0], [.168, 0], [.178, .004], [.185, .016], [.188, .022], [.186, .0235], [.182, .017], [.175, .0065], [.166, .0035], [0, .0035]], T)];
  if (aski) { const k = []; for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .5, c = Math.cos(a), s = Math.sin(a); k.push(Y.boru([[c * .181, .012, s * .181], [c * .186, .08, s * .186], [c * .15, .2, s * .15], [c * .07, .3, s * .07], [c * .012, .345, s * .012]], .0032, { ...T, dilim: 6, bolum: 20, ezik: 1.8 })); } k.push(tasi(Y.kure(.011, { ...T, dilim: 12 }), [0, .348, 0]), tasi(cember(.02, .003, { ...T, dilim: 6 }, 20), [0, .376, 0], [PI / 2, 0, 0])); P.push(birles(k)); }
  const z = zar(3); for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + z.ara(-.08, .08), r = n > 5 ? .118 : .1; P.push(...tasi(bardak({ dolu, tabak: true, dilim: 20 }), [Math.cos(a) * r, .0036, Math.sin(a) * r])); }
  return P;
}
export const tepsi = () => esya('tepsi_askili', tepsiParca(), 1.9, [silC([0, .012, 0], .188, .024), silC([0, .06, 0], .16, .1)]);

// Simit: burgulu iki sarım hissi, susamlı
export const simitGeo = (o = {}) => { const n = 40; return Y.buk(Y.boru(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * PI * 2) * .058, .0125, Math.sin(i / 16 * PI * 2) * .058]), .0125, { malzeme: 'simit', renk: [1, .92, .8], tur: 'toprak', kapali: true, dilim: 8, bolum: n, damar: [1, 0, 0], kir: { adet: 10 }, ...o }), p => { const f = Math.atan2(p[2], p[0]), r = Math.hypot(p[0], p[2]), d = r - .058, y = p[1] - .0125, k = 1 + .16 * Math.cos(2 * Math.atan2(y, d) + f * 9), rr = .058 + d * k; return [Math.cos(f) * rr, .0125 + y * k, Math.sin(f) * rr]; }, 80); };

// Simit arabası: kırmızı kasa, cam camekan, iki büyük tekerlek. Ön +z (satış yüzü), itme kolu -x
export function simitArabasi() {
  const z = zar(77), P = [], L = 1.15, B = .58, y0 = .56, y1 = .9, y2 = 1.42, W = A.kirmizi, sari = [.85, .55, .1];
  for (const s of [-1, 1]) P.push(K(L, y1 - y0, .02, [0, (y0 + y1) / 2, s * (B / 2 - .01)], { ...W, pah: .004 }), K(.02, y1 - y0, B - .04, [s * (L / 2 - .01), (y0 + y1) / 2, 0], { ...W, damar: [0, 0, 1], pah: .004 }), K(L + .03, .022, .03, [0, y0 + .01, s * B / 2], { ...W, renk: sari, pah: .006 }), K(L + .03, .022, .03, [0, y1, s * B / 2], { ...W, renk: sari, pah: .006 }));
  P.push(K(L, .02, B, [0, y0 + .01, 0], { ...A.ham, pah: .003 }), K(L + .04, .02, B + .04, [0, y1 + .012, 0], { ...D.firca, damar: [1, 0, 0], pah: .006 }));
  const yz = (g) => tasi(yazi('SİMİT', .105, .0135, .002, { renk: g, titrek: .006, puruz: .4, ara: .26, dilim: 6 }), [0, 0, 0]); P.push(tasi(yz([.92, .8, .5]), [0, y0 + .085, B / 2 + .0008])); P.push(...[-1, 1].map(s => tasi(birles([.05, .034].map((r, i) => tasi(cember(r, .003, { ...W, malzeme: 'duz', renk: sari, dilim: 6 }, 24), [0, 0, 0], [PI / 2, 0, 0]))), [s * .47, (y0 + y1) / 2, B / 2 + .001])));
  // camekan çerçevesi, cam, çatı
  for (const x of [-1, 1]) for (const zz of [-1, 1]) P.push(K(.024, y2 - y1, .024, [x * (L / 2 - .015), (y1 + y2) / 2 + .02, zz * (B / 2 - .015)], { ...W, damar: [0, 1, 0], pah: .004 }));
  P.push(K(.018, y2 - y1, .018, [0, (y1 + y2) / 2 + .02, B / 2 - .015], { ...W, damar: [0, 1, 0], pah: .004 }), K(L - .05, .008, B - .06, [0, 1.17, 0], { ...CAM, pah: .002 }));
  for (const s of [-1, 1]) { P.push(K(.004, y2 - y1 - .03, B - .05, [s * (L / 2 - .015), (y1 + y2) / 2 + .02, 0], { ...CAM, pah: .001 })); P.push(K(L, .026, .026, [0, y2 + .02, s * (B / 2 - .015)], { ...W, pah: .004 }), K(.026, .026, B - .05, [s * (L / 2 - .015), y2 + .02, 0], { ...W, damar: [0, 0, 1], pah: .004 })); } for (const s of [-1, 1]) P.push(K(L / 2 - .035, y2 - y1 - .03, .004, [s * (L / 4 - .004), (y1 + y2) / 2 + .02, B / 2 - .015], { ...CAM, pah: .001 }));
  P.push(Y.donustur(Y.yuzey((u, v) => { const x = (u - .5) * (L + .16), q = (v - .5) * 2; return [x, .13 * Math.cos(q * PI / 2 * .86), q * (B / 2 + .07)]; }, 2, 16, { malzeme: 'boya_metal', renk: [.5, .035, .025], tur: 'celik', kalinlik: .004, enM: L, boyM: B, damar: [1, 0, 0], kir: { adet: 14 } }), { konum: [0, y2 + .015, 0] }));
  for (const s of [-1, 1]) P.push(tasi(Y.kaldir([...Array.from({ length: 13 }, (_, i) => { const q = 1 - i / 6; return [q * (B / 2 + .05), -.115 * Math.cos(q * PI / 2 * .86)]; }), [-B / 2 - .05, .012], [B / 2 + .05, .012]].reverse(), .012, { ...W, damar: [0, 0, 1], pah: .002 }), [s * (L / 2 - .006), y2 + .02, 0], [PI / 2, 0, PI / 2])); for (let i = 0; i < 9; i++) P.push(tasi(cember(.022, .0028, { ...W, malzeme: 'duz', renk: sari, dilim: 5 }, 14), [-L / 2 + .06 + i * (L - .12) / 8, y2 + .008, B / 2 + .062], [PI / 2, 0, 0]));
  // simitler: iki katta yığın
  const g = simitGeo(), yer = []; for (const [y, sat] of [[y1 + .024, 5], [1.176, 3]]) for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const kat = Math.max(1, sat - (z() * 2 | 0) - (i === 5 ? 2 : 0)); for (let k = 0; k < kat; k++) yer.push([-L / 2 + .12 + i * .15 + z.ara(-.008, .008), y + k * .0235, -B / 2 + .11 + j * .165 + z.ara(-.008, .008), z() * 6]); }
  const S = yer.map(([x, y, zz, a]) => tasi({ ...g, renk: [z.ara(.85, 1), z.ara(.78, .98), z.ara(.65, .92)] }, [x, y, zz], [z.ara(-.07, .07), a, z.ara(-.07, .07)])); P.push(...S);
  // tekerlekler: ahşap parmaklı, demir çember
  for (const s of [-1, 1]) { const r = .33, T = [], R2 = { ...W, renk: sari, damar: [0, 1, 0] }; T.push(halka(r - .045, r - .008, -.016, .016, .004, { ...R2, dilim: 40 }), halka(r - .009, r, -.018, .018, .003, { ...LASTIK, dilim: 40 }), tasi(Y.torna([[0, -.05], [.03, -.05], [.036, -.044], [.045, -.02], [.045, .02], [.036, .044], [.03, .05], [0, .05]], { ...W, dilim: 18 }), [0, 0, 0]));
    const pk = Array.from({ length: 12 }, (_, i) => { const a = i * PI / 6; return cubuk([Math.cos(a) * .04, 0, Math.sin(a) * .04], [Math.cos(a) * (r - .04), 0, Math.sin(a) * (r - .04)], t => .0125 - .003 * Math.sin(t * PI), { ...R2, dilim: 6, bolum: 3 }); }); T.push(birles(pk)); P.push(...tasi(T, [.16, r, s * (B / 2 + .055)], [PI / 2, .1, 0])); }
  P.push(cubuk([.16, .33, -B / 2 - .08], [.16, .33, B / 2 + .08], .014, D.dokum)); for (const s of [-1, 1]) { P.push(K(.04, .26, .05, [.16, .45, s * .2], { ...W, damar: [0, 1, 0] }), K(.05, y0, .05, [-L / 2 + .06, y0 / 2, s * (B / 2 - .05)], { ...W, damar: [0, 1, 0], pah: .006 }), Y.boru([[-L / 2 + .02, y1 - .06, s * (B / 2 - .04)], [-L / 2 - .16, y1 - .02, s * (B / 2 - .04)], [-L / 2 - .3, y1 + .03, s * (B / 2 - .04)]], .014, { ...D.dokum, dilim: 8, bolum: 6 })); } P.push(cubuk([-L / 2 - .29, y1 + .027, -B / 2 + .0], [-L / 2 - .29, y1 + .027, B / 2 - .0], .017, { ...A.bal, dilim: 10 }));
  return esya('simit_arabasi', P, 85, [kutuC([0, .74, 0], [L / 2, .19, B / 2]), kutuC([0, 1.2, 0], [L / 2, .32, B / 2]), silC([.16, .33, 0], .33, .7)]);
}

// Döküm sokak feneri, 3.7 m
export function fener() {
  const G = { ...D.dokum, renk: [.04, .055, .05] }, P = [], pr = [[.17, .0], [.175, .008], [.175, .09], [.16, .11], [.15, .13], [.145, .42], [.15, .44], [.158, .46], [.15, .485], [.115, .52], [.085, .56], [.08, .6], [.092, .615], [.092, .64], [.072, .66], [.062, .72], [.058, .9], [.054, 1.3], [.05, 1.7], [.046, 2.1], [.043, 2.42], [.055, 2.44], [.06, 2.46], [.055, 2.48], [.04, 2.5], [.036, 2.7], [.04, 2.72], [.07, 2.76], [.085, 2.79], [.085, 2.805]];
  P.push(Y.buk(Y.torna([[0, 0], ...pr], { ...G, dilim: 64 }), p => { const y = p[1], f = Math.atan2(p[2], p[0]), oluk = (y > .7 && y < 2.41 ? .055 : 0) + (y > .13 && y < .43 ? .05 : 0), n = y < .5 ? 8 : 12, k = 1 + oluk * (Math.pow(Math.abs(Math.cos(f * n / 2)), .6) - .8) ; return [p[0] * k, y, p[2] * k]; }, 55));
  P.push(K(.4, .05, .4, [0, .012, 0], { ...TAS, pah: .012 })); for (let i = 0; i < 4; i++) P.push(tasi(Y.torna([[0, 0], [.015, 0], [.015, .012], [.011, .018], [0, .02]], { ...G, dilim: 6 }), [Math.cos(i * PI / 2 + PI / 4) * .2, .036, Math.sin(i * PI / 2 + PI / 4) * .2]));
  // merdiven kolu + kıvrımlar
  P.push(cubuk([-.26, 2.6, 0], [.26, 2.6, 0], .011, { ...G, dilim: 8 })); for (const s of [-1, 1]) P.push(tasi(Y.kure(.02, { ...G, dilim: 12 }), [s * .265, 2.6, 0]), Y.boru([[s * .045, 2.3, 0], [s * .1, 2.36, 0], [s * .17, 2.5, 0], [s * .14, 2.57, 0], [s * .095, 2.53, 0], [s * .12, 2.49, 0]], .0075, { ...G, dilim: 6, bolum: 20 }));
  // dört yüzlü camlı fener
  const a0 = .1, a1 = .19, y0 = 2.83, y1 = 3.27, kose = (i, a, y) => [Math.cos(i * PI / 2 + PI / 4) * a * 1.414, y, Math.sin(i * PI / 2 + PI / 4) * a * 1.414];
  for (let i = 0; i < 4; i++) { P.push(birles([cubuk(kose(i, a0, y0), kose(i, a1, y1), .009, { ...G, dilim: 6 }), cubuk(kose(i, a0, y0), kose(i + 1, a0, y0), .011, { ...G, dilim: 6 }), cubuk(kose(i, a1, y1), kose(i + 1, a1, y1), .012, { ...G, dilim: 6 })]));
    P.push(Y.yuzey((u, v) => { const a = kose(i, a0, y0), b = kose(i + 1, a0, y0), c = kose(i, a1, y1), d = kose(i + 1, a1, y1); return [0, 1, 2].map(k => ((a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v) * (k === 1 ? 1 : .985)); }, 1, 1, { ...CAM, renk: [.95, .9, .8], enM: .3, boyM: .44, kalinlik: .003, saydam: .8 })); }
  const dort = (pro, o) => Y.normalYumusat(Y.torna(pro, { ...o, dilim: 4, kirisAci: 5 }), 20); P.push(tasi(dort([[0, 2.8], [.13, 2.8], [.142, 2.815], [.142, 2.832], [0, 2.832]], G), [0, 0, 0], [0, PI / 4, 0]), tasi(dort([[0, 3.275], [.3, 3.275], [.305, 3.29], [.22, 3.36], [.14, 3.43], [.1, 3.44], [.1, 3.5], [.115, 3.505], [.05, 3.56], [0, 3.565]], G), [0, 0, 0], [0, PI / 4, 0]));
  P.push(tasi(Y.torna([[0, 0], [.02, 0], [.012, .02], [.024, .04], [.018, .065], [.004, .11], [0, .112]], { ...G, dilim: 14 }), [0, 3.56, 0]), tasi(Y.torna([[0, -.02], [.018, -.02], [.018, .03], [.034, .06], [.042, .1], [.034, .14], [.014, .16], [0, .163]], { malzeme: 'duz', renk: [1, .85, .6], tur: 'cam', isik: [16, 9, 3.6], dilim: 18, puruz: .4 }), [0, 2.93, 0]), tasi(Y.silindir(.02, .02, .08, { ...D.pirinc, dilim: 12 }), [0, 2.832, 0]));
  return esya('fener', P, 145, [silC([0, .3, 0], .17, .6), silC([0, 1.65, 0], .055, 2.2), kutuC([0, 3.15, 0], [.2, .4, .2])], { isiklar: [{ konum: [0, 3.02, 0], renk: [1, .66, .32], guc: 14, uzak: 9 }] });
}

// Kıyı duvarı modülü: 2.4 m (x boyunca), taş örgü + harpuşta + döküm parmaklık
export function duvar(tohum = 1, parmaklik = true) {
  const z = zar(300 + tohum), P = [], L = 2.4, en = .34, h = .42;
  for (let s = 0, y = 0; s < 2; s++) { const hh = h / 2; for (let x = -L / 2 + (s ? 0 : 0); x < L / 2 - .01;) { let g = z.ara(.3, .62); if (x + g > L / 2 - .22) g = L / 2 - x; const r = z.ara(.82, 1.12), p = Y.kutu(g - .008, hh - .008, en + z.ara(-.014, .014), { ...TAS, malzeme: 'tas_kesme', renk: [.86 * r, .8 * r, .7 * r], pah: .016, dilim: 2 }); P.push(tasi(p, [x + g / 2, y + hh / 2, z.ara(-.004, .004)], [z.ara(-.006, .006), z.ara(-.006, .006), z.ara(-.006, .006)])); x += g; } y += hh; }
  P.push(K(L - .01, h - .03, en - .05, [0, h / 2 - .01, 0], { malzeme: 'beton', renk: [.5, .47, .42], tur: 'tas', pah: .004, kir: { adet: 20 } }));
  for (let i = 0; i < 3; i++) P.push(tasi(Y.kutu(L / 3 - .006, .075, en + .1, { ...TAS, renk: [.92, .88, .8].map(c => c * z.ara(.88, 1.08)), pah: .02, dilim: 3 }), [-L / 2 + L / 6 + i * L / 3, h + .037, 0], [z.ara(-.006, .006), 0, z.ara(-.005, .005)]));
  if (parmaklik) { const G = { ...D.dokum, renk: [.03, .045, .04] }, y0 = h + .075, y1 = y0 + .56, ust = [];
    for (const x of [-L / 2, 0]) P.push(tasi(Y.torna([[0, 0], [.036, 0], [.038, .006], [.036, .02], [.02, .035], [.0165, .06], [.0165, .5], [.024, .515], [.024, .535], [.016, .55], [.022, .575], [.024, .6], [.014, .625], [0, .632]], { ...G, dilim: 14 }), [x + .001, y0 - .002, 0]));
    ust.push(K(L, .012, .042, [0, y1 - .02, 0], { ...G, damar: [1, 0, 0], pah: .004 }), K(L, .012, .026, [0, y1 - .13, 0], { ...G, pah: .003 }), K(L, .012, .03, [0, y0 + .07, 0], { ...G, damar: [1, 0, 0], pah: .003 })); P.push(birles(ust, { damar: [1, 0, 0] }));
    for (const b of [-1, 1]) { const c = []; for (let i = 0; i < 9; i++) { const x = b * L / 4 + (i - 4) * .128; c.push(cubuk([x, y0 + .07, 0], [x, y1 - .13, 0], .0062, { ...G, dilim: 6 }), tasi(Y.kure(.0125, { ...G, dilim: 8 }), [x, y0 + .25, 0], [0, 0, 0], [1, .8, 1])); if (i < 8) c.push(tasi(cember(.045, .0052, { ...G, dilim: 5 }, 16), [x + .064, y1 - .075, 0], [PI / 2, 0, 0])); } P.push(birles(c)); } }
  return esya('duvar_' + tohum + (parmaklik ? '' : '_yalin'), P, 640, [kutuC([0, (h + .075) / 2, 0], [L / 2, (h + .075) / 2, en / 2 + .05]), ...(parmaklik ? [kutuC([0, h + .075 + .29, 0], [L / 2, .29, .03])] : [])], { modul: L });
}
// Rıhtım kenarı modülü: 2.4 m, üst yüzey y=0.06; deniz +z tarafında, yüz y=-1.9'a iner
export function rihtim(tohum = 1) {
  const z = zar(500 + tohum), P = [], L = 2.4, ay = [0, .02]; let x = -L / 2;
  while (x < L / 2 - .01) { let g = z.ara(.7, .95); if (x + g > L / 2 - .4) g = L / 2 - x; const r = z.ara(.85, 1.1); const p = Y.kutu(g - .012, .34, .55, { ...TAS, renk: [.72 * r, .71 * r, .68 * r], pah: .032, dilim: 4, malzeme: 'beton' }); P.push(tasi(Y.buk(Y.bol(p, .13), q => { const n = Math.sin(q[0] * 31 + tohum) * Math.sin(q[2] * 23 + q[1] * 17); const k = q[1] > .1 ? .006 : .004; return [q[0], q[1] + n * k, q[2] + (q[2] > .2 ? n * .007 : 0)]; }, 60), [x + g / 2, -.11, -.02 + z.ara(-.006, .006)], [z.ara(-.006, .006), z.ara(-.004, .004), z.ara(-.005, .005)])); x += g; }
  for (let s = 0; s < 4; s++) for (let i = 0; i < 3; i++) { const g = L / 3, r = z.ara(.6, .8) * (1 - s * .09), k = (s % 2) * .5 - .25; P.push(tasi(Y.kutu(g - .014, .4, .5, { ...TAS, renk: [.75 * r, .76 * r, .68 * r], pah: .028, dilim: 2 }), [-L / 2 + g * (i + .5), -.485 - s * .406, -.06 + z.ara(-.01, .01)])); }
  return esya('rihtim_' + tohum, P, 3200, [kutuC([0, -.9, -.05], [L / 2, .96, .28])], { modul: L });
}
export function baba() {
  const G = { ...D.dokum, renk: [.045, .045, .048], puruz: .45 }, P = [Y.torna([[0, 0], [.21, 0], [.215, .008], [.21, .03], [.17, .045], [.135, .075], [.115, .13], [.108, .2], [.112, .27], [.13, .32], [.165, .35], [.178, .375], [.175, .405], [.15, .43], [.1, .447], [0, .455]], { ...G, dilim: 40 })];
  P.push(birles(Array.from({ length: 6 }, (_, i) => tasi(Y.torna([[0, 0], [.018, 0], [.018, .012], [.013, .018], [0, .02]], { ...G, dilim: 6 }), [Math.cos(i * PI / 3) * .185, .03, Math.sin(i * PI / 3) * .185], [0, i, 0]))));
  // dolanmış halat
  const y = []; for (let i = 0; i <= 74; i++) { const a = i / 74 * PI * 2 * 3.2; y.push([Math.cos(a) * (.13 + .005 * Math.sin(i * 1.7)), .1 + i / 74 * .1 + .004 * Math.sin(i * 2.3), Math.sin(a) * (.13 + .005 * Math.cos(i * 1.3))]); } const s = y[y.length - 1]; y.unshift([.42, .015, -.32], [.3, .016, -.2], [.22, .035, -.1]); y.push([s[0] - .07, .17, s[2] + .06], [s[0] - .15, .02, s[2] + .17], [s[0] - .28, .015, s[2] + .2], [s[0] - .34, .015, s[2] + .08], [s[0] - .26, .015, s[2] + .02]);
  P.push(Y.boru(y, .0135, { malzeme: 'hasir', renk: [.62, .52, .38], tur: 'kumas', damar: [1, 0, 0], dilim: 8, bolum: 260, kir: { adet: 12 } }));
  return esya('baba', P, 95, [silC([0, .22, 0], .16, .44)]);
}

// İp lamba: a ile b (dünya) arasında zincir eğrisi. Kök nokta a'nın yerdeki izi değil, orta nokta; çıktı yerelde.
export function ipLamba(a, b, sarkma = .5, adet = 14, tohum = 1, ad = 'ip_lamba') {
  const z = zar(900 + tohum), orta = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], q = t => [a[0] + (b[0] - a[0]) * t - orta[0], a[1] + (b[1] - a[1]) * t - sarkma * (1 - Math.pow(2 * t - 1, 2)), a[2] + (b[2] - a[2]) * t - orta[2]];
  const tel = Y.boru(Array.from({ length: 25 }, (_, i) => q(i / 24)), .0032, { ...D.tel, dilim: 5, bolum: 96 }), P = [tel], isiklar = [], ag = p => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); return Math.sin(PI * Math.min(1, Math.max(0, Math.hypot(p[0] + orta[0] - a[0], p[2] + orta[2] - a[2]) / L))); };
  tel.ruzgar = Float32Array.from({ length: tel.konum.length / 3 }, (_, i) => ag([tel.konum[i * 3], 0, tel.konum[i * 3 + 2]]));
  const duy = [], S = { ...D.tel, dilim: 10 }; const c = Y.torna([[0, -.072], [.008, -.0715], [.0165, -.066], [.0215, -.056], [.0225, -.046], [.019, -.03], [.0125, -.016], [.0115, -.008]], { ...CAM, renk: [1, .72, .34], isik: [5.5, 2.6, .7], dilim: 14, kir: { adet: 8 } });
  const tel2 = Y.boru([[-.004, -.022, 0], [-.006, -.05, 0], [-.002, -.034, 0], [.002, -.05, 0], [.006, -.034, 0], [.004, -.022, 0]], .0011, { malzeme: 'duz', renk: [1, .7, .3], tur: 'celik', isik: [60, 30, 9], dilim: 4, bolum: 12, kir: { adet: 1 } });
  for (let i = 0; i < adet; i++) { const t = (i + .5) / adet, p = q(t), e = [z.ara(-.12, .12), z() * 6, z.ara(-.12, .12)], w = ag(p), g = z.ara(.75, 1.15); const sar = x => { const r = tasi(x, [p[0], p[1] - .034, p[2]], e); r.ruzgar = new Float32Array(r.konum.length / 3).fill(w); return r; }; const s = sar(Y.torna([[.0125, -.012], [.0145, -.008], [.0145, .022], [.008, .032], [.004, .034]], S)); duy.push(s); const cc = sar(c); cc.isik = c.isik.map(x => x * g); P.push(cc, sar({ ...tel2, isik: tel2.isik.map(x => x * g) })); if (i % 3 === 1) isiklar.push({ konum: [p[0], p[1] - .08, p[2]], renk: [1, .6, .25], guc: 1.6, uzak: 3 }); }
  P.push(birles(duy)); return esya(ad, P, 1.2 + adet * .05, [kutuC(q(.5), [Math.abs(b[0] - a[0]) / 2, .1, Math.abs(b[2] - a[2]) / 2 + .02])], { isiklar, kok: orta, asili: true });
}
