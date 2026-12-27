// Masa ölçeğinde aynı fonksiyon: çay bardağı (cam), tabağı (seramik), çay (sıvı), kaşık (çelik), peçete (kumaş), yapraklar. R = 2-5 cm.
import { denemeKur } from '../yutma/deneme_ciz.js'; import { camKabuk, cayGovde, kasik, pecete, yapraklar } from '../yutma/deneme_geo.js'; import * as M from '../cekirdek/mat.js';
const HIZ = globalThis.YUTMA_HIZ || 1;
try {
  const B = [[0.0005, 0], [0.0185, 0], [0.0215, 0.003], [0.0225, 0.010], [0.0215, 0.022], [0.0185, 0.036], [0.0180, 0.046], [0.0205, 0.062], [0.0245, 0.078], [0.0268, 0.086]];
  const bardak = camKabuk(B, 0.0016, 110, 5), cay = cayGovde([[0, 0.004], [0.016, 0.004], [0.0198, 0.011], [0.0190, 0.022], [0.0163, 0.036], [0.0158, 0.046], [0.0182, 0.062], [0.0200, 0.069], [0, 0.069]], 3);
  const tabak = camKabuk([[0.0005, 0.0], [0.026, 0.0], [0.030, 0.003], [0.040, 0.007], [0.050, 0.011], [0.0545, 0.0135]], 0.0028, 44, 9, 4, [7, 7]);
  const A = [[0, [-0.26, 0.17, 0.05], 0.018], [0.9, [-0.135, 0.128, 0.02], 0.021], [2.4, [-0.09, 0.115, 0.03], 0.026], [3.1, [-0.01, 0.085, 0.05], 0.028], [4.4, [0.06, 0.085, 0.04], 0.032], [6.4, [0.10, 0.095, 0.02], 0.037], [8, [0.10, 0.10, 0.02], 0.038]];
  const yol = (T) => { let i = 0; while (i < A.length - 2 && A[i + 1][0] < T) i++; const t = M.sinir((T - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1), P = (k) => { const a = A[M.sinir(k, 0, A.length - 1)]; return [...a[1], a[2]]; }, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return a.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
  const SON = 6.8 / HIZ, x0 = -0.115;
  denemeKur({ olcek: 0.1, zemin: 'mermer', delikYolu: yol, disk: M.birim([0.22, 0.93, 0.32]), suT: (s) => { s += globalThis.YUTMA_BAS || 0; return s < SON ? s * HIZ : Math.max(0, SON - (s - SON) * 1.7) * HIZ; }, kam: () => [[0.02, 0.17, 0.47], [0, 0.062, 0], 34],
    sahne: [
      { ad: 'cay', yapi: cay, konum: [x0, 0.0042, 0], tYut: 1.05, tohum: 1.3 }, { ad: 'bardak', yapi: bardak, konum: [x0, 0.004, 0], tYut: 0.95, tohum: 1.3 }, { ad: 'tabak', yapi: tabak, konum: [x0, 0, 0], tYut: 1.6, tohum: 1.3 },
      { ad: 'kasik', yapi: kasik(0.135, 2), konum: [0.005, 0, 0.055], don: 0.5, tYut: 3.0, tohum: 2 }, { ad: 'pecete', yapi: pecete(0.10, 3), konum: [0.115, 0, 0.005], don: 0.3, tYut: 4.3, tohum: 4 }, { ad: 'yaprak', yapi: yapraklar(16, 0.18, 0.06, 0.03, 6), konum: [0.02, 0, -0.06], tYut: 4.9, tohum: 5 }] });
} catch (e) { console.error(e.stack || e); window.hazir = true; }
