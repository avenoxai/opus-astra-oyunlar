// Küçük toprak saksı (fesleğen kabı) + altlık + toprak. Bitki, toprak yüzeyine (y=0.098) bitki modülünden konur.
import { dondur, yuvarla, ny, dsil, gur, fbm, boya, donustur, zar, kr } from './ortak.mjs';
export const TOPRAK_Y = 0.098;
export function uret() {
  const T = { malzeme: 'duz', tur: 'seramik', renk: [0.47, 0.185, 0.085], puruz: 0.82, metal: 0, kir: { adet: 42 } }, n = ny(72, 20), oyna = (r, y, a) => [r * (1 + 0.006 * Math.sin(2 * a + y * 9) + 0.0035 * fbm(Math.cos(a) * 3, y * 60, Math.sin(a) * 3, 2)) + (r > 0.03 ? 0.0002 * Math.sin(y * 1700) : 0), y];
  const leke = (p, N, e) => { const k = 0.5 + 0.5 * fbm(p[0] * 45, p[1] * 30, p[2] * 45, 3), kirec = Math.max(0, fbm(p[0] * 70 + 5, p[1] * 90, p[2] * 70, 3)) * Math.max(0, 1 - p[1] / 0.06); const c = [0.78 + 0.35 * k, 0.76 + 0.36 * k, 0.74 + 0.38 * k]; return kr(c, [1.55, 3.4, 6.0], Math.min(0.55, kirec * 1.1)); };
  const saksi = boya(dondur(yuvarla([[0, 0.0065], [0.032, 0.0060], [0.0395, 0.0060, .003], [0.0520, 0.0830, .002], [0.0525, 0.0850, .001], [0.0585, 0.0860, .002], [0.0605, 0.1090, .0025], [0.0545, 0.1100, .002], [0.0525, 0.0960], [0.0510, 0.0930], [0, 0.0925]], 0.002, 4), { ...T, dilim: n, bozF: oyna, kirisAci: 48 }), leke);
  const alt = boya(dondur(yuvarla([[0, 0.0004], [0.046, 0, .002], [0.0530, 0.0030, .003], [0.0600, 0.0160, .0018], [0.0565, 0.0165, .0015], [0.0500, 0.0065, .003], [0, 0.0060]], 0.002, 4), { ...T, dilim: n, bozF: oyna, kirisAci: 48 }), leke);
  const top = boya(dondur([[0.0536, 0.0935], [0.0528, 0.0962], [0.050, 0.0972], [0.045, 0.0978], [0.040, 0.098], [0.034, 0.098], [0.028, 0.098], [0.022, 0.0985], [0.016, 0.099], [0.010, 0.099], [0.005, 0.099], [0, 0.099]], { malzeme: 'toprak', tur: 'toprak', renk: [0.55, 0.45, 0.38], puruz: 0.95, metal: 0, dilim: n, kati: false, kir: { adet: 30 }, kirisAci: 85, bozF: (r, y, a) => [r, y + 0.0022 * fbm(Math.cos(a) * r * 230, 1, Math.sin(a) * r * 230, 3) - 0.0005] }), (p) => { const k = 0.75 + 0.35 * gur(p[0] * 500, 2, p[2] * 500); return [k, k, k]; });
  return { ad: 'saksi', parcalar: [saksi, alt, top], kutle: 0.75, carpisma: [dsil(0.056, 0.110)] };
}
