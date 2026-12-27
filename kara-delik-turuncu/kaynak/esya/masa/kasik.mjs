// Çay kaşığı: paslanmaz, 13.4 cm. +x sap ucu. Çukur ve sap tek kapalı kabuk; sapta basık kabartma çizgisi.
import { sar, tablo, ny, oturt, sarKutu, dkutu } from './ortak.mjs';
export function uret() {
  const L = 0.134, m = ny(72), n = 28; // t: 0 çukur ucu, 1 sap ucu
  const en = tablo([[0, 0], [0.012, 0.0046], [0.04, 0.0083], [0.09, 0.0117], [0.15, 0.0133], [0.20, 0.0129], [0.25, 0.0107], [0.29, 0.0073], [0.325, 0.0044], [0.37, 0.0029], [0.45, 0.0026], [0.62, 0.0034], [0.78, 0.0049], [0.90, 0.0062], [0.955, 0.0060], [0.985, 0.0042], [1, 0]]);
  const orta = tablo([[0, 0.0066], [0.08, 0.0062], [0.16, 0.0062], [0.25, 0.0070], [0.32, 0.0096], [0.38, 0.0128], [0.46, 0.0152], [0.58, 0.0158], [0.74, 0.0128], [0.88, 0.0068], [0.96, 0.0030], [1, 0.0021]]);
  const derin = tablo([[0, 0], [0.03, 0.0019], [0.08, 0.0043], [0.15, 0.0060], [0.21, 0.0054], [0.27, 0.0030], [0.32, 0.0008], [0.36, 0], [1, 0]]);
  const kal = tablo([[0, 0.0008], [0.05, 0.0010], [0.22, 0.0012], [0.33, 0.0021], [0.42, 0.0024], [0.7, 0.0018], [0.95, 0.0015], [1, 0.0010]]);
  const H = [];
  for (let i = 0; i <= m; i++) {
    const s = i / m, t = s < 0.5 ? 0.5 * (1 - Math.cos(Math.PI * s)) * 0.9 + s * 0.1 : 1 - (0.5 * (1 - Math.cos(Math.PI * (1 - s))) * 0.9 + (1 - s) * 0.1);
    const w = Math.max(en(t), 1e-6), d = derin(t), k = kal(t) * Math.min(1, 0.45 + w * 130), y0 = orta(t), x = (t - 0.5) * L, h = [];
    const kabar = t > 0.42 && t < 0.965 ? 0.00022 : 0;
    for (let j = 0; j < n; j++) { // yarısı üst, yarısı alt; kenar yarım daire
      const a = j / n * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), u = Math.sign(c) * Math.abs(c) ** 0.8; const cuk = -d * (1 - u * u) ** 0.85, kub = sn * (Math.abs(sn) ** -0.35 || 1) * k / 2; const kb = sn > 0 && Math.abs(Math.abs(u) - 0.72) < 0.14 ? kabar : 0;
      h.push([x, y0 + cuk + (Number.isFinite(kub) ? kub : 0) * (1 + (w > 0.004 ? 0 : 0.25)) + kb + 0.0002 * Math.sin(t * 9), u * w + 0.0004 * Math.sin(t * 3.1)]);
    }
    H.push(h);
  }
  for (const [i, e] of [[0, 'unshift'], [H.length - 1, 'push']]) { const c = [0, 1, 2].map(k => H[i].reduce((q, v) => q + v[k], 0) / n); H[e](H[i].map(() => c)); }
  const p = sar(H, { malzeme: 'celik_parlak', tur: 'celik', damar: [1, 0, 0], uvUV: true, puruz: 0.14, metal: 1, kir: { adet: 6 }, kirisAci: 80, ters: true });
  const P = oturt([p]);
  return { ad: 'kasik', parcalar: P, kutle: 0.018, carpisma: [dkutu([-0.045, 0.0035, 0], [0.013, 0.0035, 0.010]), dkutu([0.014, 0.0145, 0], [0.036, 0.0022, 0.004]), dkutu([0.064, 0.0041, 0], [0.006, 0.0022, 0.005])] }; // çanağın dibi, kemerli sap, sapın ucu: mermere gömülmez
}
