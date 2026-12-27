// Engeller: henüz yutulamayacak kadar büyük binalar. Delik cephe boyunca kayar, kamera binanın içine girmez.
import * as M from '../cekirdek/mat.js';
export function engelKur() {
  const L = [], KARE = 24, izgara = new Map(), an = (i, j) => i * 73856093 ^ j * 19349663; const E = { L };
  // cokgen: [[x,z],...], y0: taban, h: yükseklik, boy: yutma boyu, canli(): hâlâ ayakta mı
  E.ekle = (o) => { const xs = o.cokgen.map(p => p[0]), zs = o.cokgen.map(p => p[1]); o.x0 = Math.min(...xs); o.x1 = Math.max(...xs); o.z0 = Math.min(...zs); o.z1 = Math.max(...zs); L.push(o); for (let i = Math.floor(o.x0 / KARE); i <= Math.floor(o.x1 / KARE); i++) for (let j = Math.floor(o.z0 / KARE); j <= Math.floor(o.z1 / KARE); j++) { const k = an(i, j); (izgara.get(k) || izgara.set(k, []).get(k)).push(o); } };
  // çokgene işaretli uzaklık (içeride eksi) ve en yakın kenarın dış normali
  const uzaklik = (P, x, z) => { let e = 1e18, nx = 0, nz = 0, ic = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = M.sinir(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = x - a[0] - dx * t, pz = z - a[1] - dz * t, u = px * px + pz * pz; if (u < e) { e = u; nx = px; nz = pz; } if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ic = !ic; } const l = Math.sqrt(e) || 1e-6; return ic ? [-l, -nx / l, -nz / l] : [l, nx / l, nz / l]; };
  const yakin = (x, z, r, f) => { const g = new Set(); for (let i = Math.floor((x - r) / KARE); i <= Math.floor((x + r) / KARE); i++) for (let j = Math.floor((z - r) / KARE); j <= Math.floor((z + r) / KARE); j++) for (const o of izgara.get(an(i, j)) || []) if (!g.has(o)) { g.add(o); f(o); } };
  // D: [x,y,z,R,vx,vy,vz]: katı binadan dışarı iter, hızın içe bakan payını siler
  E.it = (D) => { const R = D[3], pay = R * 0.9; for (let tur = 0; tur < 3; tur++) { let oldu = false; yakin(D[0], D[2], pay + 1, (o) => { if (o.boy < 1.15 * 2 * R * 1.95 || !o.canli() || D[1] - R > o.y0 + o.h) return; const [u, nx, nz] = uzaklik(o.cokgen, D[0], D[2]); if (u < pay) { const k = Math.min(pay - u, R * 0.6); D[0] += nx * k; D[2] += nz * k; const v = D[4] * nx + D[6] * nz; if (v < 0) { D[4] -= nx * v; D[6] -= nz * v; } oldu = true; } }); if (!oldu) break; } D[0] = Math.fround(D[0]); D[2] = Math.fround(D[2]); D[4] = Math.fround(D[4]); D[6] = Math.fround(D[6]); };
  // kameradan deliğe hat: binanın içine girmeden gidilebilecek pay (0..1)
  E.kamera = (h, g, R) => { const n = 14; for (let i = 3; i <= n; i++) { const t = i / n, x = h[0] + (g[0] - h[0]) * t, y = h[1] + (g[1] - h[1]) * t, z = h[2] + (g[2] - h[2]) * t; let dolu = false; yakin(x, z, 0.5, (o) => { if (!dolu && o.canli() && y < o.y0 + o.h + R * 0.4 && uzaklik(o.cokgen, x, z)[0] < R * 0.35) dolu = true; }); if (dolu) return Math.max(0.3, (i - 1) / n); } return 1; };
  return E;
}
