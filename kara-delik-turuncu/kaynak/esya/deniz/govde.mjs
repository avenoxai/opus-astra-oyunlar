// Tekne gövdesi: enine kesit x boyuna plan. Su çizgisi y=0, baş +x.
import { Ag, ara, kar, sin01, adim, yol, PI } from './ag.mjs';
// o: { L yarı boylar [kıç, baş], B yarı en, su (omurga y), guv(x) güverte y, bas: baş eğimi, kic: kıç eğimi, dolu: başın dolgunluğu }
export function govde(o) {
  const { kic, bas, B, su } = o, xs = (y) => kic[0] + (kic[1] - kic[0]) * Math.pow(sin01((y - su) / (0 - su)), .6) + (y > 0 ? (kic[2] - kic[1]) * sin01(y / 2) : 0), xb = (y) => bas[0] + (bas[1] - bas[0]) * Math.pow(sin01((y - su) / (0 - su)), .7) + Math.max(0, y) * bas[2];
  // yarı en: x ve y'ye göre
  const en = (x, y) => { const a = xs(y), b = xb(y), t = sin01((y - su) / (o.guv(x) - su)), f = kar(o.ince ?? 1.35, o.dolu ?? 2.3, t); const kb = sin01((x - o.orta[1]) / (b - o.orta[1])), ka = sin01((o.orta[0] - x) / (o.orta[0] - a)); const p = Math.pow(Math.max(0, 1 - Math.pow(kb, f)), o.basUs ?? .95) * Math.pow(Math.max(0, 1 - Math.pow(ka, kar(1.7, o.kicDolu ?? 3.4, t))), o.kicUs ?? .55); const alt = Math.pow(sin01((y - su) / ((o.karin ?? .55) * -su)), .42); return B * p * kar(alt, Math.min(alt, Math.pow(t, .75)), Math.max(kb * .9, ka * .6)); };
  const T = o.dilim || 44, X = (y, i) => { const u = i / T, v = .5 - .5 * Math.cos(u * PI), w = kar(u, v, .7); return kar(xs(y), xb(y), w); };
  // iki yan, y sıraları arasında levha; yS: x -> y fonksiyonları
  const serit = (ag, ys, d = 0, i0 = 0, i1 = T) => { for (const s of [1, -1]) { const P = ys.map(f => { const r = []; for (let i = i0; i <= i1; i++) { let y = typeof f === 'function' ? 0 : f; let x = X(y, i); if (typeof f === 'function') { y = f(x); x = X(y, i); y = f(x); } r.push([x, y, s * (en(x, Math.min(y, o.guv(x))) + d + Math.max(0, y - o.guv(x)) * (o.acil ?? .06))]); } return r; }); ag.izgara(P, (i, j, p) => [p[0], p[1]], s < 0); } };
  return { en, xs, xb, X, serit, T, hb: (x) => en(x, o.guv(x)) };
}
