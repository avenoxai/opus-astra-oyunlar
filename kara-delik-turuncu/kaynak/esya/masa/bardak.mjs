// İnce belli bardak + çay hacmi. Profil cam modülüyle ortak (kaynak/cam/profil.js, PROFIL.bardak; düzgün kübik B-eğrisi).
import { dondur, ny, dsil } from './ortak.mjs'; import { PROFIL } from '../../cam/profil.js';
const bEgri = (P, n) => { const o = [], N = P.length, al = (i) => i < 0 ? [-P[-i][0], P[-i][1]] : i >= N ? [-P[2 * N - 2 - i][0], P[2 * N - 2 - i][1]] : P[i]; for (let i = 0; i < N - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6]; o.push([0, 1].map(k => w.reduce((s, x, q) => s + x * al(i - 1 + q)[k], 0))); } o.push([0, (4 * al(N - 1)[1] + 2 * al(N - 2)[1]) / 6]); return o; };
const T = PROFIL.bardak; export const CAY_Y = (T.cay?.seviye ?? 7.0) * 0.01;
export function profil(n = 3) { // {cam, cay}: [r,y] metre, alttan dışa, ağızdan içe
  const E = bEgri([...T.dis, ...T.agiz, ...T.ic].map(([r, y]) => [r * 0.01, y * 0.01]), n), dip = Math.min(...E.map(e => e[1])); for (const e of E) { e[1] -= dip; e[0] = Math.max(0, e[0]); }
  let tepe = 0; E.forEach((e, i) => { if (e[1] > E[tepe][1]) tepe = i; }); const cay = E.slice(tepe).filter(e => e[1] < CAY_Y - 0.0006).reverse().map(([r, y]) => [Math.max(0, r - 0.00005), y + 0.00005]), rs = cay[cay.length - 1][0] + 0.0001;
  cay.push([rs, CAY_Y], [rs + 0.0001, CAY_Y + 0.0006], [rs - 0.0006, CAY_Y + 0.0002], [rs - 0.0018, CAY_Y], [0, CAY_Y]); return { cam: E, cay }; } // kenarda sıvı tırmanışı
export function uret() {
  const p = profil(2), d = ny(36); // yakında kaynak/oyun/bardakEk.js çizer; bu ağ yalnız koca delikte, uzaktan görünür
  const cam = dondur(p.cam, { dilim: d, malzeme: 'duz', tur: 'cam', renk: [0.97, 0.99, 0.98], puruz: 0.02, metal: 0, saydam: 'cam', kir: { adet: 24 }, kirisAci: 60 });
  const cay = dondur(p.cay, { dilim: d, malzeme: 'duz', tur: 'sivi', renk: [0.78, 0.20, 0.03], puruz: 0.02, metal: 0, saydam: 'sivi', kir: { adet: 5 }, kirisAci: 60 });
  return { ad: 'bardak', tur: 'cam', camProfil: 'bardak', parcalar: [cam, cay], kutle: 0.215, carpisma: [dsil(0.0255, 0.036, [0, 0.018, 0]), dsil(0.0215, 0.022, [0, 0.047, 0]), dsil(0.027, 0.028, [0, 0.072, 0])] };
}
