// Gece şehrinin ışık planı (yüklemede bir kez): ilçe yoğunluğu, ana arterler, mahalle yolları, kıyı dizisi, meydanlar. Izgara değil; ilçe merkezleri ve gerçek arterlerin kaba izi.
import * as Y from './yer.js'; import * as M from '../cekirdek/mat.js';
const kh = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const gurJ = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = kh(i, j), q = kh(i + 1, j), r = kh(i, j + 1), s = kh(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; };
const yb = (e, b) => Y.dunya(...Y.enlemBoylam(e, b));
// ilçe merkezleri: enlem, boylam, yarıçap (m), güç
const MERKEZ = [[41.0370, 28.9850, 700, 1], [41.0168, 28.9715, 520, .9], [41.0425, 29.0070, 520, .85], [41.0262, 29.0160, 560, .9], [40.9905, 29.0245, 800, 1], [41.0605, 28.9875, 800, .9], [41.0790, 29.0110, 900, 1], [41.0665, 28.9960, 650, .95], [41.0185, 28.9500, 700, .75], [41.0090, 28.9560, 600, .85], [41.0250, 29.0920, 1000, .85], [41.0225, 29.0450, 650, .7], [41.0325, 28.9690, 420, .7], [41.0475, 29.0262, 300, .7], [41.0400, 28.9130, 1000, .8], [40.9930, 28.9050, 1100, .85], [41.0870, 28.9100, 1000, .7], [41.1090, 29.0200, 900, .8], [40.9780, 29.0750, 1200, .85], [41.0720, 29.0420, 450, .45], [41.0230, 28.9760, 420, .8], [41.0560, 28.9520, 800, .6], [41.0050, 29.0600, 900, .7], [41.1050, 28.8700, 1300, .7]].map(([e, b, r, g]) => [...yb(e, b), r, g]);
// ana arterler: köşe noktaları (enlem, boylam); g güç, l beyaz ışık payı
const ARTER = [
  { g: 1.25, hw: 13, l: .15, p: [[40.985, 28.880], [41.003, 28.905], [41.020, 28.921], [41.036, 28.935], [41.046, 28.945], [41.057, 28.964], [41.0650, 28.985], [41.0675, 29.004], [41.0610, 29.018], [41.0505, 29.0275]] },
  { g: 1.25, hw: 13, l: .15, p: [[41.0405, 29.0395], [41.0320, 29.0440], [41.0215, 29.0475], [41.0090, 29.0480], [40.9960, 29.0560], [40.9840, 29.0720], [40.9700, 29.0950]] },
  { g: 1.1, hw: 12, l: .3, p: [[41.0440, 29.0065], [41.0540, 29.0110], [41.0670, 29.0120], [41.0790, 29.0105], [41.0930, 29.0070], [41.1090, 29.0190], [41.1300, 29.0260]] },
  { g: .95, hw: 9, l: .6, p: [[41.0370, 28.9850], [41.0460, 28.9875], [41.0560, 28.9870], [41.0665, 28.9945], [41.0790, 29.0105]] },
  { g: 1, hw: 10, l: .1, p: [[41.0370, 28.9850], [41.0385, 28.9775], [41.0330, 28.9700], [41.0255, 28.9660], [41.0180, 28.9600], [41.0090, 28.9550], [41.0035, 28.9520]] },
  { g: .95, hw: 9, l: .5, p: [[41.0095, 28.9560], [41.0150, 28.9420], [41.0195, 28.9270], [41.0260, 28.9100], [41.0400, 28.8900]] },
  { g: .9, hw: 8, l: .2, p: [[41.0085, 28.9740], [41.0105, 28.9640], [41.0090, 28.9540], [41.0040, 28.9380], [40.9960, 28.9200], [40.9900, 28.9000]] },
  { g: .9, hw: 9, l: .15, p: [[41.0160, 28.9715], [41.0215, 28.9640], [41.0290, 28.9530], [41.0380, 28.9420], [41.0480, 28.9360]] },
  { g: .85, hw: 8, l: .3, p: [[41.0420, 28.9490], [41.0520, 28.9560], [41.0580, 28.9640], [41.0720, 28.9650], [41.0880, 28.9570], [41.1050, 28.9400]] },
  { g: .9, hw: 9, l: .55, p: [[41.0262, 29.0160], [41.0240, 29.0300], [41.0225, 29.0460], [41.0240, 29.0680], [41.0250, 29.0920], [41.0300, 29.1200]] },
  { g: .9, hw: 9, l: .2, p: [[41.0262, 29.0160], [41.0130, 29.0180], [41.0010, 29.0230], [40.9905, 29.0250]] },
  { g: .95, hw: 9, l: .6, p: [[40.9905, 29.0250], [40.9830, 29.0350], [40.9740, 29.0520], [40.9630, 29.0750]] },
  { g: .8, hw: 8, l: .25, p: [[40.9905, 29.0250], [40.9975, 29.0420], [41.0040, 29.0600], [41.0130, 29.0800], [41.0250, 29.0920]] },
  { g: 1.15, hw: 13, l: .1, p: [[41.0700, 28.8400], [41.0850, 28.8900], [41.0900, 28.9300], [41.0980, 28.9750], [41.0960, 29.0180], [41.0890, 29.0500]] },
  { g: .8, hw: 8, l: .3, p: [[41.0665, 28.9960], [41.0760, 28.9860], [41.0890, 28.9800], [41.1020, 28.9760]] },
  { g: .8, hw: 8, l: .4, p: [[41.0230, 28.9760], [41.0290, 28.9860], [41.0350, 28.9950], [41.0420, 29.0050], [41.0475, 29.0262], [41.0610, 29.0350]] },
];
// köşe dizisi -> 34 m aralıklı, hafif savrulan eğri
function egri(P, z, sal = 46) { const o = [], cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), n = P.length, f = z() * 50; for (let i = 0; i + 1 < n; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 34)); for (let k = 0; k < m; k++) { const t = k / m, x = cr(a[0], b[0], c[0], d[0], t), y = cr(a[1], b[1], c[1], d[1], t); o.push([x + (gurJ(x / 420 + f, y / 420) - .5) * 2 * sal + (gurJ(x / 150, y / 150 + f) - .5) * sal * .7, y + (gurJ(x / 420 + 31, y / 420 + f) - .5) * 2 * sal + (gurJ(x / 150 + f, y / 150 + 9) - .5) * sal * .7]); } } o.push(P[n - 1]); return o; }
export function planKur(V, { telefon = false } = {}) {
  const z = M.zar(5023), S = { arter: [], merkez: MERKEZ };
  // yoğunluk 0..1: merkezler + iki ölçekli gürültü; mezarlık, vadi ve boş yamaçlar karanlık kalır
  const yog = S.yog = (x, y) => { let m = 0; for (const [a, b, r, g] of MERKEZ) { const d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 9) m = Math.max(m, g * Math.exp(-d * .8)); } const n1 = gurJ(x / 1150 + 7.3, y / 1150 + 2.1), n2 = gurJ(x / 380 + 3.7, y / 380 + 11.9), n3 = gurJ(x / 150 + 1.7, y / 150 + 5.3), n = n1 * .5 + n2 * .34 + n3 * .16; let t = M.yumusak(.34, .70, n) * .72 + m * .62; t *= .10 + .90 * M.yumusak(.20, .34, n2 * .7 + n3 * .3 + m * .4); return Math.min(1, t); };
  const kara = (x, y) => V.kiyi(x, y) > 5 && V.yukseklik(x, y) > .15;
  const ekle = (P, g, hw, l, sinif) => { let q = []; const bit = () => { if (q.length > 3) S.arter.push({ P: q, hw, g, l, sinif }); q = []; }; for (const p of P) { if (Math.max(Math.abs(p[0]), Math.abs(p[1])) < 11500 && kara(p[0], p[1]) && Math.hypot(p[0], p[1]) > 760) q.push(p); else bit(); } bit(); };
  for (const a of ARTER) ekle(egri(a.p.map(([e, b]) => yb(e, b)), z), a.g, a.hw, a.l, 2);
  // merkezlerden çıkan mahalle yolları: gürültü alanında yürür, denizden ve dik yamaçtan döner, dallanır
  const yuru = (x, y, a, boy, g, l, derin) => { const P = [[x, y]]; let hiz = 0; const f = z() * 90; for (let s = 0; s < boy; s += 30) { hiz = hiz * .82 + (gurJ(x / 260 + f, y / 260) - .5) * .13 + (z() - .5) * .05; a += hiz; let nx = x + Math.cos(a) * 30, ny = y + Math.sin(a) * 30, k = 0; while (k < 7 && (V.kiyi(nx, ny) < 34 || Math.abs(V.yukseklik(nx, ny) - V.yukseklik(x, y)) > 8.5)) { k++; const b = a + (k & 1 ? 1 : -1) * .32 * ((k + 1) >> 1); nx = x + Math.cos(b) * 30; ny = y + Math.sin(b) * 30; if (k === 7 || (V.kiyi(nx, ny) >= 34 && Math.abs(V.yukseklik(nx, ny) - V.yukseklik(x, y)) <= 8.5)) a = b; } if (k >= 7) break; x = nx; y = ny; P.push([x, y]); if (derin && s > 150 && z() < .035) yuru(x, y, a + (z() < .5 ? -1 : 1) * z.ara(.9, 1.7), z.ara(280, 1000), g * .62, l + z.ara(-.2, .3), derin - 1); } if (P.length > 5) ekle(P, g, 6, l, 1); };
  for (const [x, y, r, g] of MERKEZ) { const n = Math.round((telefon ? 3 : 5) + g * 2), a0 = z() * 6.28; for (let i = 0; i < n; i++) yuru(x, y, a0 + (i + z.ara(-.25, .25)) / n * 6.283, z.ara(1000, 2900), z.ara(.45, .72), z.ara(.1, .8), telefon ? 0 : 1); }
  // yoğunluk ızgarası (harita dokusunun b kanalına basılır)
  S.izgara = (n, en) => { const o = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) o[j * n + i] = 255 * yog(((i + .5) / n * 2 - 1) * en, ((j + .5) / n * 2 - 1) * en); return o; };
  return S;
}
