// Ağaç dibi: dökme demir ızgara, taş çerçeve
import { Y, D, TAS, kutuC, esya, birles, K, PI, kopya, cubuk } from './ortak.mjs';
export function uret() { const h = .035, P = [], kare = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]], de = { ...D.dokum, renk: [.05, .052, .05], damar: [1, 0, 0] };
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); P.push(K(c ? .16 : 1.52, .05, c ? 1.84 : .16, [c * .84, .014, s * .84], { ...TAS, pah: .008 })); }
  const hk = (a, b, y0, y1, n) => Y.torna([[a, y0], [a, y1], [b, y1], [b, y0]], { ...de, dilim: n, kati: false }); P.push(hk(.27, .315, 0, h, 24)); for (const r of [.40, .52, .64]) P.push(hk(r, r + .022, .006, h - .003, 28));
  P.push(birles(kopya(i => { const a = i / 24 * PI * 2, u = Math.min(.755 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 1.02); return cubuk([Math.cos(a) * .3, h * .55, Math.sin(a) * .3], [Math.cos(a) * u, h * .55, Math.sin(a) * u], .010, { ...de, dilim: 5 }); }, 24))); for (const s of [-1, 1]) P.push(K(1.52, .03, .03, [0, .017, s * .745], de), K(.03, .03, 1.52, [s * .745, .017, 0], de));
  P.push(K(1.5, .008, 1.5, [0, .004, 0], { malzeme: 'toprak', renk: [.35, .27, .2], tur: 'toprak', pah: .001, kir: { adet: 8 } })); return esya('agac_izgara', P, 90, [kutuC([0, .02, 0], [.92, .02, .92])], { tur: 'celik' }); }
