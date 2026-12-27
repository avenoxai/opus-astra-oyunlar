// Kare ahşap masa: 75 cm, h 74.5; beş tahta tabla, kayıtlar, sivrilen ayaklar. Aşınmış turkuaz boya.
import { kutu, donustur, dkutu, zar, sar, kosegen, boya, fbm, gur, kr, dondur } from './ortak.mjs';
export const UST_Y = 0.745, YARI = 0.375;
export function uret() {
  const z = zar(12), P = [], T = { malzeme: 'ahsap_boyali', tur: 'ahsap', puruz: 0.55, metal: 0, renk: [1, 1, 1] }, TU = [0.055, 0.36, 0.36], HAM = [0.40, 0.27, 0.17];
  // kenarı aşınmış boya: pahta ve lekelerde ham ahşap
  const as = (h) => (p, N, e) => { const enb = Math.max(...N.map(Math.abs)), pah = 1 - Math.min(1, Math.max(0, (enb - 0.72) / 0.26)); const l = fbm(p[0] * 26 * (h[0] ? 0.25 : 1), p[1] * 26 * (h[1] ? 0.25 : 1), p[2] * 26 * (h[2] ? 0.25 : 1), 3); const k = Math.min(1, Math.max(0, (pah * 0.95 + l * 1.25 - 0.55) * 3)); const r = 0.88 + 0.16 * gur(p[0] * 9, p[1] * 9, p[2] * 9); return kr(TU.map(x => x * r), HAM, k); };
  const tahta = (en, y, bo, damar, adet = 28) => { const uz = damar[0] ? en : damar[1] ? y : bo, p = kutu(en, y, bo, { ...T, damar, pah: 0.0032, dilim: 3, kir: { adet, kiymik: true } }); void uz; return p; };
  const w = 2 * YARI / 5; for (let i = 0; i < 5; i++) { const p = tahta(2 * YARI + z.ara(-.003, .002), 0.022, w - 0.0022, [1, 0, 0], 40); P.push(boya(donustur(p, { konum: [z.ara(-.001, .001), UST_Y - 0.011 - z.ara(0, .0008), (i - 2) * w], donme: [z.ara(-.004, .004), 0, 0] }), as([1, 0, 0]))); }
  const a = YARI - 0.045; for (const s of [-1, 1]) { P.push(boya(donustur(tahta(2 * a - 0.05, 0.082, 0.021, [1, 0, 0]), { konum: [0, UST_Y - 0.022 - 0.0415, s * (a - 0.006)] }), as([1, 0, 0]))); P.push(boya(donustur(tahta(0.021, 0.082, 2 * a - 0.05, [0, 0, 1]), { konum: [s * (a - 0.006), UST_Y - 0.022 - 0.0415, 0] }), as([0, 0, 1]))); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) { const L = [[0.001, 0], [0.0300, 0], [0.0330, 0.002], [0.0360, 0.12], [0.0430, 0.36], [0.0500, 0.60], [0.0500, UST_Y - 0.0235], [0.001, UST_Y - 0.0232]]; const p = sar(L.map(([q, h]) => kosegen(q, q, 0.004 * Math.min(1, q * 40), 3).map(([u, v]) => [u + x * (a - 0.003) - x * (0.05 - q) * 0.4, h, -v + y * (a - 0.003) - y * (0.05 - q) * 0.4])), { ...T, damar: [0, 1, 0], uvUV: true, kir: { adet: 26, kiymik: true }, kirisAci: 48 }); P.push(boya(p, as([0, 1, 0]))); }
  const c = [dkutu([0, UST_Y - 0.011, 0], [YARI, 0.011, YARI])]; for (const x of [-1, 1]) for (const y of [-1, 1]) c.push(dkutu([x * (a - 0.006), 0.36, y * (a - 0.006)], [0.023, 0.36, 0.023]));
  return { ad: 'masa_ahsap', parcalar: P, kutle: 14, carpisma: c };
}
