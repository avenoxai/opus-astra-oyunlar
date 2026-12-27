// Yutulma denemesi (yutma.js normal hız, yutma_yavas.js ağır çekim, yutma_olcum.js süreklilik): cam vazo, ahşap sandalye, taş sütun, çelik tabure. Delik sırayla yutar, sonra zaman geri akar.
import { denemeKur } from './deneme_ciz.js'; import { camKabuk, sandalye, sutun, celikTabure } from './deneme_geo.js'; import * as M from '../cekirdek/mat.js';
export function baslat({ hiz = 1, T0 = 0, T1 = 11.6, geri = 2.4, olcum = false } = {}) { try {
  const vazo = camKabuk([[0.001, 0.0], [0.09, 0.0], [0.105, 0.012], [0.10, 0.05], [0.085, 0.12], [0.088, 0.2], [0.115, 0.30], [0.145, 0.40], [0.16, 0.50], [0.165, 0.56]], 0.007, 150, 11);
  const A = [[0, [-2.9, 1.75, 0.5], 0.13], [1.1, [-1.72, 1.02, 0.22], 0.15], [2.3, [-1.3, 1.0, 0.25], 0.17], [3.3, [-0.75, 1.35, 0.22], 0.2], [5.0, [-0.1, 1.2, 0.3], 0.23], [6.0, [0.42, 1.42, 0.2], 0.25], [8.0, [0.95, 1.25, 0.28], 0.28], [9.1, [1.3, 1.15, 0.2], 0.3], [11.6, [1.2, 1.1, 0.3], 0.32]];
  const yol = (T) => { let i = 0; while (i < A.length - 2 && A[i + 1][0] < T) i++; const t = M.sinir((T - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1), P = (k) => { const a = A[M.sinir(k, 0, A.length - 1)]; return [...a[1], a[2]]; }, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return a.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
  const SON = (T1 - T0) / hiz;
  denemeKur({ olcum,
    sahne: [
      { ad: 'cam', yapi: vazo, konum: [-1.55, 0, 0], tYut: 1.2, tohum: 1.3 }, { ad: 'ahsap', yapi: sandalye(5), konum: [-0.6, 0, 0], don: 0.5, tYut: 3.1, tohum: 2.1 },
      { ad: 'tas', yapi: sutun(8), konum: [0.45, 0, 0], tYut: 5.7, tohum: 3.3 }, { ad: 'celik', yapi: celikTabure(4), konum: [1.5, 0, 0], tYut: 8.9, tohum: 4.2 }],
    delikYolu: yol, disk: M.birim([0.22, 0.93, 0.32]), suT: (s) => s < SON ? T0 + s * hiz : Math.max(T0, T1 - (s - SON) * geri * hiz),
    kam: (T) => [[0.1, 1.25, 4.6], [0, 0.72, 0], 36],
  });
} catch (e) { console.error(e.stack || e); window.hazir = true; } }
