// Bozuk para: tırtıllı kenar, silik kabartma. uret({tip:0|1|2}) 0: çift renkli 26 mm, 1: beyaz 24 mm, 2: sarı 21 mm
import { dondur, yuvarla, ny, dsil, gur, fbm, boya } from './ortak.mjs';
export function uret({ tip = 0 } = {}) {
  const R = [0.0131, 0.0120, 0.0104][tip], h = 0.0019, S = { malzeme: 'pirinc', renk: [0.86, 0.80, 0.72], puruz: 0.33, metal: 1, tur: 'celik', kir: { adet: 3 } }, B = { malzeme: 'celik_firca', renk: [0.92, 0.90, 0.86], puruz: 0.30, metal: 1, tur: 'celik', kir: { adet: 3 } };
  const kab = (r, a) => { const q = r / R; if (q > 0.86) return 0; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (q > 0.70) return 0.00010 * Math.max(0, Math.sign(Math.sin(a * 34)) * (gur(a * 9, tip) > -0.3 ? 1 : 0)) * (Math.abs(q - 0.78) < 0.05 ? 1 : 0); return 0.00026 * Math.max(0, fbm(x * 330 + tip * 7, y * 330, 2, 2) + 0.15) * Math.min(1, (0.68 - q) * 9); };
  const halka = (ic) => { const u = [[R - 0.0002, h], [R * 0.955, h], [R * 0.935, h - 0.00022]]; for (let q = 0.90; q > (ic || 0.04); q -= 0.065) u.push([R * q, h - 0.00022]); if (ic) u.push([R * ic, h - 0.00022], [R * ic, h * 0.3], [0, h * 0.3]); else u.push([0, h - 0.0002]); return u; };
  const boz = (r, y, a, j) => [r > R * 0.985 && y > 0.0003 && y < h - 0.0003 ? r - (j & 1 ? 0.00013 : 0) : r, y > h * 0.7 ? y + kab(r, a) : y];
  const o = { dilim: ny(108, 20), kirisAci: 42, bozF: boz }, P = []; const g = tip === 1 ? B : S;
  P.push(dondur([[0, 0], [R - 0.0003, 0], [R, 0.0003], [R, h - 0.0003], ...halka(tip === 0 ? 0.66 : 0)], { ...g, ...o })); if (tip === 0) { const u = [[0, h * 0.35], [R * 0.655, h * 0.35], [R * 0.665, h - 0.00015], [R * 0.64, h - 0.00012]]; for (let q = 0.6; q > 0.04; q -= 0.055) u.push([R * q, h - 0.00020]); u.push([0, h - 0.0002]); P.push(dondur(u, { ...B, ...o })); }
  for (const p of P) boya(p, (k) => { const v = 0.74 + 0.26 * Math.min(1, Math.max(0, (k[1] - h + 0.0003) / 0.0003)) + 0.08 * fbm(k[0] * 300, 1, k[2] * 300, 2); return [v, v * 0.985, v * 0.96]; });
  return { ad: 'para_' + tip, parcalar: P, kutle: [0.0082, 0.0068, 0.0052][tip], carpisma: [dsil(R, h)] };
}
