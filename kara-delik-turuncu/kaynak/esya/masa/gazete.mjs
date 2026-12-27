// Katlı gazete: iç içe 5 yaprak, kat yeri yuvarlak, köşeleri hafif kalkık. 29 x 20 cm.
import { sar, ny, dkutu, gur, oturt, sarKutu } from './ortak.mjs';
export function uret() {
  const P = [], B = 0.285, E = 0.205, KN = 5, kal = 0.00016, ara = 0.00072;
  for (let q = 0; q < KN; q++) { // q=0 dış yaprak
    const R = 0.0009 + (KN - 1 - q) * ara, L = E - R - 0.0015 * q, nu = ny(26, 8), kat = 8, nv = ny(22, 6), C = []; // kesit yolu: alt uç -> kat -> üst uç
    for (let i = 0; i <= nu; i++) C.push([E / 2 - (i / nu) * L, 0, 1 - i / nu]); for (let i = 1; i < kat; i++) { const a = i / kat * Math.PI; C.push([E / 2 - L - Math.sin(a) * R * 1.2, 1 - Math.cos(a), 0]); } for (let i = 0; i <= nu; i++) C.push([E / 2 - L + (i / nu) * (L - 0.002 * (KN - q)), 2, i / nu]);
    const H = C.map(([x, k, u]) => Array.from({ length: nv + 1 }, (_, j) => { const v = j / nv, z = (v - 0.5) * (B - 0.0012 * q); const ust = k / 2; const y0 = (KN - 1 - q) * -ara + (KN - 1) * ara, yA = q * ara * 0.95 + 0.0003, yU = (2 * KN - 1 - q) * ara; void y0;
      const kalk = u ** 3 * (0.0045 + 0.010 * v ** 4 + 0.003 * gur(v * 3, q)) * (KN - q) / KN + 0.0016 * Math.sin(v * 5 + q * 0.4) * u ** 1.5 + 0.0007 * gur(u * 5 + q, v * 6, 3); const orta = -0.0011 * Math.exp(-(((v - 0.5) / 0.03) ** 2)) * Math.min(1, u * 3);
      return [x + 0.0012 * Math.sin(v * 7 + q) * u, yA + (yU - yA) * ust + ust * (Math.max(0, kalk) + orta + 0.0012), z + 0.0006 * gur(u * 3, q * 2)]; }));
    const f = sar(H, { malzeme: 'gazete', tur: 'kumas', renk: q === 0 ? [0.93, 0.90, 0.83] : [0.97, 0.94, 0.88], puruz: 0.86, metal: 0, acik: true, kati: false, kir: { adet: 14 }, kirisAci: 100, uvUV: false, ters: true, damar: [0, 0, 1] });
    const g = sar(H.map((h, i) => h.map((p, j) => { const a = H[Math.max(0, i - 1)][j], b = H[Math.min(H.length - 1, i + 1)][j]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * kal, p[1] + dx / l * kal, p[2]]; })), { malzeme: 'gazete', tur: 'kumas', renk: [0.9, 0.87, 0.80], puruz: 0.86, metal: 0, acik: true, kati: false, kir: { adet: 14 }, kirisAci: 100, uvUV: false, uvKay: 0.19 });
    P.push(f, g);
  }
  const S = oturt(P); return { ad: 'gazete', parcalar: S, kutle: 0.11, carpisma: [dkutu([0, 0.004, 0], [0.102, 0.004, 0.142])] };
}
