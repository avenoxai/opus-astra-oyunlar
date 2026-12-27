// Metal peçetelik: bükme sac U gövde, delik desenli yanaklar yerine yarım ay kesim; 16 kat kağıt peçete.
import { sar, supur, kosegen, kutu, donustur, boru, ny, dkutu, zar, gur, yuvarla, kaldir } from './ortak.mjs';
export function uret() {
  const z = zar(6), P = [], M = { malzeme: 'celik_firca', renk: [1, 1, 1], puruz: 0.28, metal: 1, tur: 'celik', damar: [1, 0, 0], kir: { adet: 10 } }, EN = 0.108, YUK = 0.074, G = 0.036;
  // yanak: üst köşeleri yuvarlak, ortası yarım ay kesik levha
  const dis = yuvarla([[-EN / 2, 0, 0], [EN / 2, 0, 0], [EN / 2, YUK, 0.020], [-EN / 2, YUK, 0.020]].map(([a, b, r]) => [a, -b, r]), 0.002, 8, true), ay = Array.from({ length: 22 }, (_, i) => { const a = i / 21 * Math.PI; return [Math.cos(a) * 0.027, -(0.028 + Math.sin(a) * 0.026)]; });
  for (const s of [1, -1]) { const p = kaldir(dis, 0.0011, { ...M, pah: 0.0003, pahDilim: 2, delikler: [ay] }); P.push(donustur(donustur(p, { donme: [Math.PI / 2, 0, 0] }), { konum: [0, 0.0045, s * (G / 2) + 0.0005], donme: [s * 0.045, 0, 0] })); }
  P.push(donustur(kutu(EN, 0.0013, G + 0.0012, { ...M, pah: 0.0005 }), { konum: [0, 0.0045, 0] })); for (const x of [-1, 1]) for (const y of [-1, 1]) P.push(donustur(kutu(0.012, 0.0045, 0.006, { malzeme: 'lastik', renk: [0.6, 0.6, 0.6], tur: 'kumas', puruz: 0.8, metal: 0, pah: 0.0012, kir: { adet: 2 } }), { konum: [x * 0.042, 0.00225, y * 0.013] }));
  for (let q = 0; q < 14; q++) { const k = (q - 6.5) / 6.5, W = 0.098 + z.ara(-.002, .002), Hh = 0.093 + z.ara(-.003, .003), n = ny(12, 5), m = 9, e = z.ara(-.003, .003), H = []; // katlı peçete: kenarı yuvarlak dönen ince kapalı kabuk
    const kal = 0.0017, yol = (v) => { const y = 0.0053 + v * Hh, a = Math.max(0, (v - 0.55) / 0.45); return [y - a * a * Math.abs(k) * 0.008, k * 0.0145 + k * a ** 2 * 0.013 + 0.0016 * gur(v * 3 + q, q) * v]; };
    for (let j = 0; j <= m; j++) { const v = j / m, [y, zz] = yol(v), h = []; for (let i = 0; i <= n; i++) { const u = i / n; h.push([(u - 0.5) * W + e, y + 0.0015 * gur(u * 3 + q, 5) * v, zz + kal * 0.45 + 0.0022 * gur(u * 2.5 + q * 3, v * 2, q) * v ** 2]); } for (let i = n; i >= 0; i--) { const u = i / n; h.push([(u - 0.5) * W + e, y + 0.0015 * gur(u * 3 + q, 5) * v, zz - kal * 0.45 + 0.0022 * gur(u * 2.5 + q * 3, v * 2, q) * v ** 2]); } H.push(h); }
    const c = (h, d) => { const N = h.length; return h.map((p, i) => { const o = h[N - 1 - i]; return [p[0], (p[1] + o[1]) / 2 + d, (p[2] + o[2]) / 2]; }); }; H.push(c(H[H.length - 1], 0.0006)); H.unshift(c(H[0], 0));
    P.push(sar(H, { malzeme: 'duz', tur: 'kumas', renk: [1, 0.995, 0.97], puruz: 0.9, metal: 0, kir: { adet: 3 }, kirisAci: 75 })); }
  return { tur: 'celik', ad: 'pecetelik', parcalar: P, kutle: 0.21, carpisma: [dkutu([0, 0.047, 0], [0.054, 0.047, 0.021])] };
}
