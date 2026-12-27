// Masa eşyalarının ortak takımı: halka dizisinden kabuk (sar), renkli torna, süpürme, profil yuvarlama, gürültü.
// Ek alan: Parca.renkK = Float32Array(3n), köşe başına renk çarpanı (renk ile çarpılır). Olmayan parçada yalnız `renk` geçerli.
import { zar } from '../../cekirdek/mat.js';
import { boru as boruY, kutu as kutuY, kaldir as kaldirY, donustur, kutuOlc } from '../yapi.mjs';
export { zar, donustur, kutuOlc };
export const AY = { kalite: 1 }; // üretim ayrıntısı (uzak masalar için düşürülür)
export const ny = (x, en = 6) => Math.max(en, Math.round(x * AY.kalite)); // dilim sayısı
const VARS = { malzeme: 'duz', renk: [1, 1, 1], tur: 'tas', damar: [1, 0, 0], kati: true, kir: { adet: 12 } };
const TAU = Math.PI * 2;
export const boru = (yol, r, o = {}) => { const k = AY.kalite; return boruY(yol, r, k < 1 ? { ...o, dilim: Math.max(5, Math.round((o.dilim ?? 12) * k)), bolum: o.bolum && Math.max(4, Math.round(o.bolum * k)) } : o); };
export const kutu = kutuY, kaldir = kaldirY;

// --- gürültü (tekrarlanabilir) ---
const kar3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export function gur(x, y = 0, z = 0) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z), L = (p, q, t) => p + (q - p) * t, k = (i, j, l) => kar3(X + i, Y + j, Z + l); return L(L(L(k(0, 0, 0), k(1, 0, 0), a), L(k(0, 1, 0), k(1, 1, 0), a), b), L(L(k(0, 0, 1), k(1, 0, 1), a), L(k(0, 1, 1), k(1, 1, 1), a), b), c) * 2 - 1; }
export const fbm = (x, y, z, n = 3) => { let s = 0, a = 0.55; for (let i = 0; i < n; i++) { s += a * gur(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.3; z = z * 2.03 + 5.7; a *= 0.5; } return s; };
export const sinir = (x, a, b) => Math.min(b, Math.max(a, x)); export const yum = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; export const lerp = (a, b, t) => a + (b - a) * t;
export const kr = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// tablo: [[t,v],...] arasında yumuşak ara değer (tekdüze kübik)
export function tablo(T) { const n = T.length, x = T.map(p => p[0]), y = T.map(p => p[1]), d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); return (t) => { if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1]; let i = 0; while (t > x[i + 1]) i++; const h = x[i + 1] - x[i], s = (t - x[i]) / h, s2 = s * s, s3 = s2 * s; return y[i] * (2 * s3 - 3 * s2 + 1) + m[i] * h * (s3 - 2 * s2 + s) + y[i + 1] * (3 * s2 - 2 * s3) + m[i + 1] * h * (s3 - s2); }; }

// Köşeleri yaylı yuvarlanmış çokçizgi. Nokta: [x,y,yarıçap?]
export function yuvarla(P, r = 0.001, seg = 3, kapali = false) {
  const o = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n], R = p[2] ?? r;
    if ((!kapali && (i === 0 || i === n - 1)) || R <= 0) { o.push([p[0], p[1]]); continue; }
    const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), c = sinir((u[0] * v[0] + u[1] * v[1]) / (lu * lv), -1, 1), ya = Math.acos(c) / 2;
    if (ya > 1.5) { o.push([p[0], p[1]]); continue; }
    const d = Math.min(R / Math.tan(ya), lu * 0.48, lv * 0.48), A = [p[0] + u[0] / lu * d, p[1] + u[1] / lu * d], B = [p[0] + v[0] / lv * d, p[1] + v[1] / lv * d];
    for (let k = 0; k <= seg; k++) { const t = k / seg, w = Math.sin(ya) || 1e-3, q = (1 - t) ** 2, e = 2 * t * (1 - t) * w, f = t * t, s = q + e + f; o.push([(A[0] * q + p[0] * e + B[0] * f) / s, (A[1] * q + p[1] * e + B[1] * f) / s]); } // oransal bezier: tam yay
  }
  return o;
}
// Noktalardan geçen yumuşak eğri (Catmull-Rom); her aralık n parça
export function egri(P, n = 6) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i].map((x, k) => 2 * x - P[i + 1][k]), b = P[i], c = P[i + 1], d = P[i + 2] || c.map((x, k) => 2 * x - b[k]); for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } o.push([...P[P.length - 1]]); return o; }

// Halkalar -> kabuk. H[i][j]=[x,y,z]; halka j yönünde kapalı (o.acik değilse), i yönünde o.kapaliV ise kapalı.
// Normaller alan ağırlıklı; ardışık şeritler kirisAci'dan sert dönerse o halkada kırılır. o.renkF(i,j,[x,y,z])->[r,g,b] dörtgen rengi.
export function sar(H, o = {}) {
  if (!o.acik && !o.kapaliV) { H = [...H]; for (const i of [0, H.length - 1]) { const h = H[i], c = [0, 1, 2].map(k => h.reduce((s, p) => s + p[k], 0) / h.length), r = Math.max(...h.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))); if (r > 1e-8 && r < 0.0021 && !o.ucAcik) H[i] = h.map(() => c); } } // ufak uç halkasını noktada kapat
  const m = H.length, n = H[0].length, halkaN = o.acik ? n - 1 : n, sat = o.kapaliV ? m : m - 1, kos = Math.cos((o.kirisAci ?? 42) * Math.PI / 180);
  const P = (i, j) => H[(i + m) % m][(j + n) % n], fn = new Float64Array(sat * halkaN * 3), F = (i, j, k) => fn[(i * halkaN + j) * 3 + k];
  for (let i = 0; i < sat; i++) for (let j = 0; j < halkaN; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j), d = P(i + 1, j + 1), u = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], v = [c[0] - b[0], c[1] - b[1], c[2] - b[2]]; const q = (i * halkaN + j) * 3; fn[q] = (u[1] * v[2] - u[2] * v[1]) / 2; fn[q + 1] = (u[2] * v[0] - u[0] * v[2]) / 2; fn[q + 2] = (u[0] * v[1] - u[1] * v[0]) / 2; }
  const ters = o.ters ? -1 : 1;
  const serit = (i, j) => { // şerit i'deki, köşe j çevresi toplam normal
    if (i < 0 || i >= sat) { if (!o.kapaliV) return null; i = (i + sat) % sat; } const s = [0, 0, 0];
    for (const jj of [j - 1, j]) { let q = jj; if (o.acik) { if (q < 0 || q >= halkaN) continue; } else q = (q + halkaN) % halkaN; for (let k = 0; k < 3; k++) s[k] += F(i, q, k); } return s; };
  const bir = (v) => { const l = Math.hypot(...v); return l > 1e-16 ? [v[0] / l, v[1] / l, v[2] / l] : null; };
  const kirik = []; for (let i = 0; i < m; i++) { let k = false; if (o.kapaliV || (i > 0 && i < m - 1)) { let s = 0, t = 0; for (let j = 0; j < halkaN; j += Math.max(1, halkaN >> 3)) { const a = bir(serit(i - 1, j)), b = bir(serit(i, j)); if (a && b) { t++; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < kos) s++; } } k = t > 0 && s > t * 0.5; } kirik.push(k); }
  // uv: v boyunca ortalama uzunluk, u boyunca en uzun halkanın çevresi (metre)
  const vv = [0]; for (let i = 0; i < sat; i++) { let l = 0, c = 0; for (let j = 0; j < halkaN; j += Math.max(1, halkaN >> 3)) { const a = P(i, j), b = P(i + 1, j); l += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); c++; } vv.push(vv[i] + l / c); }
  let enU = 0, enI = 0; for (let i = 0; i < m; i++) { let l = 0; for (let j = 0; j < halkaN; j++) { const a = P(i, j), b = P(i, j + 1); l += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } if (l > enU) { enU = l; enI = i; } }
  const uu = [0]; for (let j = 0; j < halkaN; j++) { const a = P(enI, j), b = P(enI, j + 1); uu.push(uu[j] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const K = [], N = [], U = [], R = [], D = [], har = new Map(), ek = o.uvKay ?? 0;
  const kose = (i, j, ust, renk) => { const an = i + ',' + j + ',' + (kirik[i % m] ? ust : 0) + ',' + (renk ? renk.join() : ''); let q = har.get(an); if (q !== undefined) return q; q = K.length / 3; har.set(an, q); const p = P(i, j); K.push(p[0], p[1], p[2]);
    const alt = serit(i - 1, j), us = serit(i, j); let v = kirik[i % m] ? (ust ? alt : us) : [0, 1, 2].map(k => (alt ? alt[k] : 0) + (us ? us[k] : 0)); v = bir(v);
    if (!v) { let s = [0, 0, 0]; const ii = i === 0 ? 0 : sat - 1; for (let q2 = 0; q2 < halkaN; q2++) for (let k = 0; k < 3; k++) s[k] += F(ii, q2, k); v = bir(s) || [0, 1, 0]; }
    N.push(v[0] * ters, v[1] * ters, v[2] * ters); o.uvUV ? U.push(vv[i] + ek, uu[j]) : U.push(uu[j] + ek, vv[i]); if (renk) R.push(...renk); return q; };
  const al = (a, b, c) => { const e = Math.hypot(K[a * 3] - K[b * 3], K[a * 3 + 1] - K[b * 3 + 1], K[a * 3 + 2] - K[b * 3 + 2]), f = Math.hypot(K[c * 3] - K[b * 3], K[c * 3 + 1] - K[b * 3 + 1], K[c * 3 + 2] - K[b * 3 + 2]), g = Math.hypot(K[c * 3] - K[a * 3], K[c * 3 + 1] - K[a * 3 + 1], K[c * 3 + 2] - K[a * 3 + 2]); if (e < 1e-8 || f < 1e-8 || g < 1e-8) return; ters > 0 ? D.push(a, b, c) : D.push(a, c, b); };
  for (let i = 0; i < sat; i++) for (let j = 0; j < halkaN; j++) { let c = null; if (o.renkF) { const p = P(i, j), q = P(i + 1, j + 1); c = o.renkF(i, j, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]); } const a = kose(i, j, 0, c), b = kose(i, j + 1, 0, c), e = kose(i + 1, j, 1, c), f = kose(i + 1, j + 1, 1, c); al(a, b, f); al(a, f, e); }
  const r = { ...VARS, ...o, konum: new Float32Array(K), normal: new Float32Array(N), uv: new Float32Array(U), dizin: new Uint32Array(D) }; if (o.renkF) r.renkK = new Float32Array(R);
  for (const k of ['renkF', 'kapaliV', 'acik', 'ters', 'kirisAci', 'uvKay', 'uvUV', 'dilim', 'bozF', 'ust', 'ustF', 'tasi', 'kapaliYol', 'ucAcik']) delete r[k]; return r;
}
// Köşe başına yumuşak renk: f([x,y,z],[nx,ny,nz],eskiRenk)->[r,g,b]
export function boya(p, f) { const n = p.konum.length / 3, R = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const e = p.renkK ? [p.renkK[i * 3], p.renkK[i * 3 + 1], p.renkK[i * 3 + 2]] : [1, 1, 1]; R.set(f([p.konum[i * 3], p.konum[i * 3 + 1], p.konum[i * 3 + 2]], [p.normal[i * 3], p.normal[i * 3 + 1], p.normal[i * 3 + 2]], e), i * 3); } p.renkK = R; return p; }
// Torna: profil [[r,y],...] alttan üste dış yüzey. o.bozF(r,y,açı)->[r,y,açı?] kesit bozma; renkF(r,y,açı,j)->renk
export function dondur(profil, o = {}) {
  const n = o.dilim ?? ny(48), H = profil.map(([r, y]) => Array.from({ length: n }, (_, j) => { let a = -j / n * TAU, R = r, Y = y; if (o.bozF) { const q = o.bozF(r, y, a, j); R = q[0]; Y = q[1]; if (q[2] !== undefined) a = q[2]; } return [Math.cos(a) * R, Y, Math.sin(a) * R]; }));
  return sar(H, { ...o, renkF: o.renkF && ((i, j) => o.renkF((profil[i][0] + profil[i + 1][0]) / 2, (profil[i][1] + profil[i + 1][1]) / 2, -(j + 0.5) / n * TAU, j, i)) });
}
// Süpürme: yol [[x,y,z],..] (egri uygulanmış örnekler), kesit(t,i)->[[x,y],..] saat yönü tersi; x = yan, y = üst. ust: başvuru yukarı yönü
export function supur(yol, kesit, o = {}) {
  const n = yol.length, H = []; let U = o.ust || [0, 1, 0]; const kap = o.kapaliYol;
  for (let i = 0; i < n; i++) { const a = kap ? yol[(i - 1 + n) % n] : yol[Math.max(0, i - 1)], b = kap ? yol[(i + 1) % n] : yol[Math.min(n - 1, i + 1)]; const T = bir3(b.map((x, k) => x - a[k])); const u0 = o.ustF ? o.ustF(i / (n - 1), i) : U; const S = bir3(cap(T, u0)), W = cap(S, T); if (o.tasi) U = W; const t = i / (n - 1); H.push(kesit(t, i).map(([x, y]) => [0, 1, 2].map(k => yol[i][k] + S[k] * x + W[k] * y))); }
  if (!kap && !o.ucAcik) { for (const [i, yer] of [[0, 'unshift'], [H.length - 1, 'push']]) { const h = H[i], c = [0, 1, 2].map(k => h.reduce((s, p) => s + p[k], 0) / h.length); H[yer](h.map(() => c)); } }
  return sar(H, { ...o, kapaliV: kap, uvUV: o.uvUV ?? true, ters: !o.ters });
}
export const cap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; export const bir3 = (a) => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
export const daire = (rx, ry = rx, n = 12, us = 1) => Array.from({ length: n }, (_, j) => { const a = j / n * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** us * rx, Math.sign(s) * Math.abs(s) ** us * ry]; }); // us<1: köşeli elips
export const kosegen = (w, h, r, seg = 3) => yuvarla([[w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]], r, seg, true);

// Birleştirme (renkK korunur)
export function birlestir(L, o = {}) { L = L.flat(); const t = (a) => L.reduce((s, p) => s + p[a].length, 0), rk = L.some(p => p.renkK) || new Set(L.map(p => p.renk.join())).size > 1, r = { ...L[0], ...o, konum: new Float32Array(t('konum')), normal: new Float32Array(t('normal')), uv: new Float32Array(t('uv')), dizin: new Uint32Array(t('dizin')) }; delete r.renkK; if (rk) { r.renkK = new Float32Array(r.konum.length); r.renk = [1, 1, 1]; } let k = 0, u = 0, d = 0; for (const p of L) { r.konum.set(p.konum, k); r.normal.set(p.normal, k); r.uv.set(p.uv, u); if (rk) for (let i = 0; i < p.konum.length; i++) r.renkK[k + i] = p.renk[i % 3] * (p.renkK ? p.renkK[i] : 1); for (let i = 0; i < p.dizin.length; i++) r.dizin[d + i] = p.dizin[i] + k / 3; k += p.konum.length; u += p.uv.length; d += p.dizin.length; } return r; }
// Taban y=0, merkez x=z=0
export function oturt(parcalar, merkez = true) { const b = kutuOlc(parcalar), d = [merkez ? -(b.min[0] + b.max[0]) / 2 : 0, -b.min[1], merkez ? -(b.min[2] + b.max[2]) / 2 : 0]; return parcalar.map(p => donustur(p, { konum: d })); }
export const dkutu = (konum, yari, q) => ({ tip: 'kutu', tur: 'kutu', konum, yari, ...(q ? { q, donme: q } : {}) }); export const dsil = (r, h, konum = [0, h / 2, 0]) => ({ tip: 'silindir', tur: 'silindir', r, h, konum });
export const sarKutu = (P) => { const b = kutuOlc(P); return dkutu(b.min.map((x, i) => (x + b.max[i]) / 2), b.en.map(x => Math.max(0.0006, x / 2))); };
// Dışbükey nokta bulutu: uç noktalar (26 yön)
export function dbuk(P) { const Y = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) Y.push([x, y, z]); const S = new Set(), o = []; for (const y of Y) { let en = -1e9, e = null; for (const p of P) for (let i = 0; i < p.konum.length; i += 3) { const d = p.konum[i] * y[0] + p.konum[i + 1] * y[1] + p.konum[i + 2] * y[2]; if (d > en) { en = d; e = [p.konum[i], p.konum[i + 1], p.konum[i + 2]]; } } const a = e.join(); if (!S.has(a)) { S.add(a); o.push(...e); } } return { tip: 'disbukey', tur: 'disbukey', konum: [0, 0, 0], noktalar: new Float32Array(o) }; }
// renkK desteklemeyen okuyucu için: parçayı renge göre böler (yumuşak geçişler 24 basamağa yuvarlanır)
export function renkAyir(p) { if (!p.renkK) return [p]; const G = new Map(); for (let t = 0; t < p.dizin.length; t += 3) { const c = [0, 1, 2].map(k => Math.round((p.renkK[p.dizin[t] * 3 + k] + p.renkK[p.dizin[t + 1] * 3 + k] + p.renkK[p.dizin[t + 2] * 3 + k]) * 8) / 24); const a = c.join(); (G.get(a) || G.set(a, { c, d: [] }).get(a)).d.push(p.dizin[t], p.dizin[t + 1], p.dizin[t + 2]); } return [...G.values()].map(({ c, d }) => { const h = new Map(), K = [], N = [], U = [], D = d.map(i => { let q = h.get(i); if (q === undefined) { q = K.length / 3; h.set(i, q); K.push(...p.konum.subarray(i * 3, i * 3 + 3)); N.push(...p.normal.subarray(i * 3, i * 3 + 3)); U.push(p.uv[i * 2], p.uv[i * 2 + 1]); } return q; }); const r = { ...p, renk: p.renk.map((x, k) => x * c[k]), konum: new Float32Array(K), normal: new Float32Array(N), uv: new Float32Array(U), dizin: new Uint32Array(D) }; delete r.renkK; return r; }); }
// Izgara kutu: E kenarları (m), adim ~üçgen boyu, r köşe yuvarlaklığı; bozF([x,y,z] merkezli, kenarYakin 0..1)-> kayma (dışa, m). Kapalı ağ.
export function izgaraKutu(E, adim, r, bozF, o = {}) {
  const h = E.map(x => x / 2), ad = E.map(x => Math.max(3, Math.round(x / adim * AY.kalite))), K = [], D = [], har = new Map();
  const nokta = (i) => { const an = i.join(); let q = har.get(an); if (q !== undefined) return q; q = K.length / 3; har.set(an, q); let p = i.map((x, a) => { let t = x / ad[a] * 2 - 1; t = Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.0); return t * h[a]; }); const R = Math.min(r, ...h.map(x => x * 0.9)), ic = p.map((x, a) => Math.min(h[a] - R, Math.max(R - h[a], x))), f = p.map((x, a) => x - ic[a]), l = Math.hypot(...f) || 1; const n = f.map(x => x / l); p = ic.map((x, a) => x + n[a] * R); const kx = h.map((x, a) => x - Math.abs(p[a])).sort((a, b) => a - b)[1]; const g = bozF(p, 1 - Math.min(1, kx / (R * 2.5)), n); K.push(p[0] + n[0] * g, p[1] + n[1] * g, p[2] + n[2] * g); return q; };
  for (let e = 0; e < 3; e++) { const a = (e + 1) % 3, b = (e + 2) % 3; for (const s of [0, 1]) for (let i = 0; i < ad[a]; i++) for (let j = 0; j < ad[b]; j++) { const f = (u, v) => { const c = [0, 0, 0]; c[e] = s * ad[e]; c[a] = u; c[b] = v; return nokta(c); }, q = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], t = (i + j) & 1 ? [0, 1, 2, 0, 2, 3] : [0, 1, 3, 1, 2, 3]; for (let k = 0; k < 6; k += 3) s ? D.push(q[t[k]], q[t[k + 1]], q[t[k + 2]]) : D.push(q[t[k]], q[t[k + 2]], q[t[k + 1]]); } }
  return agKur(K, D, o);
}
// Ham ağdan parça: yumuşak normal + kutu benzeri uv
export function agKur(K, D, o = {}) { const n = K.length / 3, N = new Float32Array(n * 3), U = new Float32Array(n * 2); for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3], u = [0, 1, 2].map(k => K[b + k] - K[a + k]), v = [0, 1, 2].map(k => K[c + k] - K[a + k]), x = cap(u, v); for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i + k] += x[k]; } for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) N[i * 3 + k] /= l; U[i * 2] = K[i * 3] + K[i * 3 + 1] * 0.7; U[i * 2 + 1] = K[i * 3 + 2] + K[i * 3 + 1] * 0.7; } return { malzeme: 'duz', tur: 'tas', renk: [1, 1, 1], damar: [1, 0, 0], kati: true, kir: { adet: 12 }, ...o, konum: new Float32Array(K), normal: N, uv: U, dizin: new Uint32Array(D) }; }
// Çekirdek/tane serpme: yer = [{p, n(dış normal), a(uzun eksen)}], yarı eksenler [boy,en,kal]
export function taneler(yer, olcu, o = {}, renkF = null) { const K = [], N = [], D = [], R = [], bir = [[1.2, 0, 0]]; const m = 6; for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; bir.push([0.12, Math.sin(a), Math.cos(a)]); } bir.push([-1, 0, 0]); yer.forEach(({ p, n, a }, q) => { const b = cap(n, a), t = K.length / 3, c = renkF && renkF(q); for (const [x, y, w] of bir) { K.push(...[0, 1, 2].map(k => p[k] + n[k] * (y + 0.35) * olcu[2] + a[k] * x * olcu[0] + b[k] * w * olcu[1])); N.push(...bir3([0, 1, 2].map(k => n[k] * y * 1.4 + a[k] * x * 0.5 + b[k] * w * 0.8))); if (c) R.push(...c); } for (let i = 0; i < m; i++) { const u = 1 + i, v = 1 + (i + 1) % m; D.push(t, t + v, t + u, t + m + 1, t + u, t + v); } }); let s = 0; for (let t = 0; t < 18; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3], x = cap([0, 1, 2].map(k => K[b + k] - K[a + k]), [0, 1, 2].map(k => K[c + k] - K[a + k])); s += x[0] * N[a] + x[1] * N[a + 1] + x[2] * N[a + 2]; } if (s < 0) for (let t = 0; t < D.length; t += 3) { const x = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = x; } const r = { malzeme: 'duz', tur: 'toprak', renk: [1, 1, 1], damar: [1, 0, 0], kati: true, kir: { adet: 1, tane: true }, ...o, konum: new Float32Array(K), normal: new Float32Array(N), uv: new Float32Array(K.length / 3 * 2).map((_, i) => K[(i >> 1) * 3 + (i & 1) * 2]), dizin: new Uint32Array(D) }; if (renkF) r.renkK = new Float32Array(R); return r; }
