// Boyanmakta olan ahşap sandal, kızak üstünde. Bindirme kaplamalı tekne; altı astar kırmızı, borda beyaz, küpeşte mavi.
import { Y, zar, PI, D, K, tasi, cubuk, birles, esya, kutuC, boyaA, kopya, TAHTA, HALAT } from './ortak.mjs';
const L2 = 2.35, bEn = (t) => .8 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.5)), .72), us = (t) => .66 + .27 * t * t + .05 * t, al = (t) => .02 + .16 * Math.pow(Math.abs(t), 5);
const nokta = (t, v, yan, ic = 0) => { const a = v * PI / 2, b = Math.max(0, bEn(t) - ic) + .012, y0 = al(t) + ic, y = y0 + (us(t) - y0) * Math.pow(1 - Math.cos(a), .82), k = 7, s = (v * k) % 1; return [t * L2 * (1 + .03 * v) - ic * t, y, yan * (b * Math.pow(Math.sin(a), .62) + (ic ? 0 : .010 * (1 - s)))]; };
export function govde(P, { alt = [.33, .05, .035], borda = [.8, .78, .7], serit = [.04, .16, .3] } = {}) {
  for (const s of [-1, 1]) for (const [v0, v1, renk, n] of [[0, 3 / 7, alt, 12], [3 / 7, 6 / 7, borda, 12], [6 / 7, 1, serit, 4]]) P.push(Y.yuzey((u, v) => nokta((u * 2 - 1) * .999, Math.min(.9999, v0 + (v1 - v0) * v), s), 20, n, { ...boyaA(renk, { puruz: .42 }), enM: 4.8, boyM: .5, kalinlik: s * -.016, kir: { adet: 12 } }));
  P.push(...[-1, 1].map(s => Y.boru(Array.from({ length: 15 }, (_, i) => { const p = nokta(i / 7 - 1, 1, s); return [p[0] * .998, p[1] + .008, p[2]]; }), .024, { ...boyaA([.5, .3, .13]), malzeme: 'ahsap_cilali', dilim: 6, bolum: 18, kir: { adet: 6 } })));
  // omurga, bodoslamalar
  P.push(Y.boru([[-L2 * 1.035, us(-1) + .1, 0], [-L2 * 1.02, .45, 0], [-L2 * .93, .13, 0], [-L2 * .7, .015, 0], [0, -.01, 0], [L2 * .7, .015, 0], [L2 * .93, .13, 0], [L2 * 1.02, .45, 0], [L2 * 1.04, us(1) + .14, 0]], .032, { ...boyaA(alt), dilim: 6, bolum: 26, ezik: 1.3, kir: { adet: 10 } }));
  for (let i = -5; i <= 5; i++) { const t = i / 6.3; P.push(Y.boru([-1, -.75, -.45, 0, .45, .75, 1].map(v => nokta(t, Math.min(.97, Math.abs(v)), Math.sign(v) || 1, .024)), .013, { ...boyaA([.5, .42, .3]), dilim: 4, bolum: 8, kir: { adet: 2 } })); }
  for (const t of [-.55, -.02, .5]) { const y = us(t) - .2, b = bEn(t) * .93; P.push(K(.23, .03, b * 2, [t * L2, y, 0], { ...boyaA([.62, .42, .2]), malzeme: 'ahsap_cilali', damar: [0, 0, 1], pah: .008 })); }
  for (const s of [-1, 1]) P.push(K(2.3, .018, .16, [0, .13, s * .15], { ...TAHTA, pah: .004 }), K(2.3, .018, .15, [.05, .12, s * .33], { ...TAHTA, pah: .004 }));
  return P; }
export function uret() { const z = zar(5), T = govde([]), P = tasi(T, [0, .43, 0]);
  // kızak: iki sehpa + yan ray
  for (const x of [-1.25, 1.25]) { P.push(K(.14, .14, 1.7, [x, .16, 0], { ...TAHTA, damar: [0, 0, 1], pah: .012 }), K(.12, .2, .3, [x, .33, 0], { ...TAHTA, damar: [0, 0, 1], pah: .01 })); for (const s of [-1, 1]) P.push(cubuk([x, .2, s * .75], [x, .86, s * .6], .038, { ...TAHTA, dilim: 6 }), K(.1, .1, .16, [x, .82, s * .585], { ...D.dokum, malzeme: 'kumas', renk: [.1, .1, .1], tur: 'kumas', pah: .02 })); }
  for (const s of [-1, 1]) P.push(K(4.1, .1, .14, [0, .05, s * .62], { ...TAHTA, renk: [.4, .32, .25], pah: .012 }));
  // boya tenekeleri, fırça, kürekler
  for (const [x, zz, r] of [[.5, 1.0, [.04, .16, .3]], [.72, 1.12, [.8, .78, .7]], [-.4, 1.05, [.33, .05, .035]]]) P.push(tasi(Y.torna([[0, 0], [.083, 0], [.086, .004], [.086, .17], [.09, .174], [.088, .18], [.078, .178], [.078, .15], [0, .15]], { malzeme: 'duz', renk: r, tur: 'celik', puruz: .3, metal: 0, dilim: 18, kir: { adet: 2 } }), [x, 0, zz]));
  P.push(cubuk([.43, .175, .98], [.62, .2, 1.03], .011, TAHTA)); for (const s of [-1, 1]) P.push(cubuk([-1.35, 1.0, s * .2], [.95, .93, s * .26], .019, { ...TAHTA, renk: [.75, .56, .32], dilim: 8 }), K(.62, .016, .13, [1.2, .925, s * .27], { ...TAHTA, renk: [.75, .56, .32], pah: .006 }));
  P.push(tasi(Y.boru(kopya(i => [[Math.cos(i * .7) * (.17 - i * .001), i * .0045, Math.sin(i * .7) * (.17 - i * .001)]], 30).reduce((o, v, i, A) => { if (i % 3 === 0) o.push([A[i], A[i + 1], A[i + 2]]); return o; }, []), .012, { ...HALAT, dilim: 4, bolum: 60 }), [-1.75, .95, 0]));
  return esya('kayik', P, 240, [kutuC([0, .8, 0], [2.2, .34, .62]), kutuC([0, .2, 0], [2.05, .2, .75])], { tur: 'ahsap', kirik: 170 }); }
