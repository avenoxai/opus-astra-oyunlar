// Gövde takımı: örtük yüzeyden ağ, eğriliğe göre inceltme, pürüzsüz çizgi boyunca kesme, derz ve pah.
// Ağ = {K:[x,y,z..], N:[..], D:[a,b,c..]}  (düz JS dizileri)
import { uvKutu } from '../yapi.mjs';
export const AYAR = { kaba: 1 }; // >1: uzak LOD (ızgara ve inceltme kabalaşır)
export const kisit = (x, a, b) => x < a ? a : x > b ? b : x;
export const adim = (a, b, x) => { const t = kisit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// C2 yumuşak en büyük / en küçük (k: karışım genişliği, metre)
export const ymax = (a, b, k) => { const d = a > b ? a - b : b - a; if (d >= k) return a > b ? a : b; const h = (k - d) / k; return (a > b ? a : b) + h * h * h * k / 6; };
export const ymin = (a, b, k) => -ymax(-a, -b, k);
// Doğal kübik eğri: [[x,y],...] x artan; uçlarda doğrusal devam
export function egri(P) {
  const n = P.length, X = P.map(p => p[0]), Y = P.map(p => p[1]), M = new Array(n).fill(0), c = new Array(n).fill(0), d = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { const a = X[i] - X[i - 1], b = X[i + 1] - X[i], s = 2 * (a + b) - a * c[i - 1]; c[i] = b / s; d[i] = (6 * ((Y[i + 1] - Y[i]) / b - (Y[i] - Y[i - 1]) / a) - a * d[i - 1]) / s; }
  for (let i = n - 2; i > 0; i--) M[i] = d[i] - c[i] * M[i + 1];
  const e0 = (Y[1] - Y[0]) / (X[1] - X[0]) - (X[1] - X[0]) * M[1] / 6, e1 = (Y[n - 1] - Y[n - 2]) / (X[n - 1] - X[n - 2]) + (X[n - 1] - X[n - 2]) * M[n - 2] / 6;
  return (x) => { if (x <= X[0]) return Y[0] + e0 * (x - X[0]); if (x >= X[n - 1]) return Y[n - 1] + e1 * (x - X[n - 1]); let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], a = (X[i + 1] - x) / h, b = 1 - a; return a * Y[i] + b * Y[i + 1] + ((a * a * a - a) * M[i] + (b * b * b - b) * M[i + 1]) * h * h / 6; };
}
const E = 1.2e-3;
export function egim(f, x, y, z) { const a = f(x + E, y, z) - f(x - E, y, z), b = f(x, y + E, z) - f(x, y - E, z), c = f(x, y, z + E) - f(x, y, z - E), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * E)]; }
// Noktayı yüzeye indirir; dönen [x,y,z,nx,ny,nz]
export const izdusur = (f) => (x, y, z) => { let g; for (let i = 0; i < 4; i++) { g = egim(f, x, y, z); const d = f(x, y, z) / g[3]; const s = kisit(d, -0.05, 0.05); x -= g[0] * s; y -= g[1] * s; z -= g[2] * s; if (d < 2e-5 && d > -2e-5) break; } return [x, y, z, g[0], g[1], g[2]]; };
export const isin = (f, o, d, uz = 6) => { let t = 0; for (let i = 0; i < 160 && t < uz; i++) { const v = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (v < 2e-4) break; t += v * 0.8; } const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t, g = egim(f, x, y, z); return [x, y, z, g[0], g[1], g[2]]; };

// Yüzey ağı: ızgara adımı h; z ekseninde simetrik alan varsayılır (yarısı hesaplanır)
export function ag(f, a, b, h, simetrik = true) {
  h *= 1 + (AYAR.kaba - 1) * 0.6;
  const n = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / h) + 1); if (simetrik) { n[2] = 2 * Math.ceil(b[2] / h) + 1; a = [a[0], a[1], -(n[2] - 1) / 2 * h]; }
  const [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) { const kk = nz - 1 - k; if (simetrik && k > (nz - 1) / 2) { V.copyWithin(k * nx * ny, kk * nx * ny, (kk + 1) * nx * ny); continue; } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f(a[0] + i * h, a[1] + j * h, a[2] + k * h); }
  const K = [], N = [], D = [], no = new Int32Array(nx * ny * nz).fill(-1), pr = izdusur(f);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0; const v = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (let q = 0; q < 8; q++) for (let e = 1; e < 8; e <<= 1) if (!(q & e)) { const r = q | e; if ((v[q] < 0) !== (v[r] < 0)) { const t = v[q] / (v[q] - v[r]); c++; x += (q & 1) + (e === 1 ? t : 0); y += (q >> 1 & 1) + (e === 2 ? t : 0); z += (q >> 2) + (e === 4 ? t : 0); } }
    if (!c) continue; const p = pr(a[0] + (i + x / c) * h, a[1] + (j + y / c) * h, a[2] + (k + z / c) * h); no[id(i, j, k)] = K.length / 3; K.push(p[0], p[1], p[2]); N.push(p[3], p[4], p[5]);
  }
  const dort = (p, q, r, s, ters) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (ters) [q, s] = [s, q]; const L = (u, v) => Math.hypot(K[u * 3] - K[v * 3], K[u * 3 + 1] - K[v * 3 + 1], K[u * 3 + 2] - K[v * 3 + 2]); if (L(p, r) < L(q, s)) D.push(p, q, r, p, r, s); else D.push(p, q, s, q, r, s); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[id(i, j, k)] < 0;
    if (v !== V[id(i + 1, j, k)] < 0) dort(no[id(i, j - 1, k - 1)], no[id(i, j, k - 1)], no[id(i, j, k)], no[id(i, j - 1, k)], !v);
    if (v !== V[id(i, j + 1, k)] < 0) dort(no[id(i - 1, j, k - 1)], no[id(i - 1, j, k)], no[id(i, j, k)], no[id(i, j, k - 1)], !v);
    if (v !== V[id(i, j, k + 1)] < 0) dort(no[id(i - 1, j - 1, k)], no[id(i, j - 1, k)], no[id(i, j, k)], no[id(i - 1, j, k)], !v);
  }
  return { K, N, D, pr };
}
const uz = (m, a, b) => Math.hypot(m.K[a * 3] - m.K[b * 3], m.K[a * 3 + 1] - m.K[b * 3 + 1], m.K[a * 3 + 2] - m.K[b * 3 + 2]);
const ortaNokta = (m, a, b, t = 0.5) => { const K = m.K, N = m.N, s = 1 - t, p = [0, 1, 2].map(i => K[a * 3 + i] * s + K[b * 3 + i] * t); if (m.pr) return m.pr(...p); const n = [0, 1, 2].map(i => N[a * 3 + i] * s + N[b * 3 + i] * t), l = Math.hypot(...n) || 1; return [...p, n[0] / l, n[1] / l, n[2] / l]; };
// Kenar bölme: test(a,b) doğruysa kenar ikiye bölünür (uyumlu, çatlaksız)
export function bolKenar(m, test, turSay = 3, yeni = null) {
  for (let t0 = 0; t0 < turSay; t0++) {
    const orta = new Map(), Y = [], D = m.D; let n = 0;
    const o = (a, b) => { if (a > b) [a, b] = [b, a]; if (!test(a, b)) return -1; const h = a * 1048576 + b; let i = orta.get(h); if (i !== undefined) return i; const p = ortaNokta(m, a, b); i = m.K.length / 3; m.K.push(p[0], p[1], p[2]); m.N.push(p[3], p[4], p[5]); if (yeni) yeni(i, p); orta.set(h, i); n++; return i; };
    for (let t = 0; t < D.length; t += 3) {
      const a = D[t], b = D[t + 1], c = D[t + 2], ab = o(a, b), bc = o(b, c), ca = o(c, a), s = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!s) Y.push(a, b, c); else if (s === 3) Y.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else if (s === 2) { if (ab < 0) Y.push(c, ca, bc, a, b, bc, a, bc, ca); else if (bc < 0) Y.push(a, ab, ca, b, c, ca, b, ca, ab); else Y.push(b, bc, ab, c, a, ab, c, ab, bc); }
      else if (ab >= 0) Y.push(a, ab, c, ab, b, c); else if (bc >= 0) Y.push(b, bc, a, bc, c, a); else Y.push(c, ca, b, ca, a, b);
    }
    if (!n) break; m.D = Y;
  }
  return m;
}
// Eğriliğe göre inceltme: komşu normaller arasında 'derece'den fazla açı varsa
export const incelt = (m, derece = 14, enKisa = 0.014, tur = 3) => { const kb = AYAR.kaba; enKisa *= kb; tur = kb > 1.4 ? Math.min(tur, 2) : tur; const c = Math.cos(derece * (0.5 + kb * 0.5) * Math.PI / 180), N = m.N; return bolKenar(m, (a, b) => N[a * 3] * N[b * 3] + N[a * 3 + 1] * N[b * 3 + 1] + N[a * 3 + 2] * N[b * 3 + 2] < c && uz(m, a, b) > enKisa, tur); };
const sikistir = (m, D) => { const h = new Map(), K = [], N = [], Y = []; for (const i of D) { let y = h.get(i); if (y === undefined) { y = K.length / 3; h.set(i, y); K.push(m.K[i * 3], m.K[i * 3 + 1], m.K[i * 3 + 2]); N.push(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]); } Y.push(y); } return { K, N, D: Y, pr: m.pr }; };
export const ayir = (m, sec) => { const A = [], B = [], K = m.K; for (let t = 0; t < m.D.length; t += 3) { const [a, b, c] = [m.D[t] * 3, m.D[t + 1] * 3, m.D[t + 2] * 3]; (sec((K[a] + K[b] + K[c]) / 3, (K[a + 1] + K[b + 1] + K[c + 1]) / 3, (K[a + 2] + K[b + 2] + K[c + 2]) / 3) ? A : B).push(m.D[t], m.D[t + 1], m.D[t + 2]); } return [sikistir(m, A), sikistir(m, B)]; };
// g(x,y,z)=0 çizgisi boyunca ikiye keser: [g<0, g>0]. duyarlik: çizginin izin verilen sapması (m)
export function kes(m, g, { kosul = null, duyarlik = 0.0025, tur = 4, enKisa = 0.018 } = {}) {
  duyarlik *= AYAR.kaba ** 1.5; enKisa *= AYAR.kaba;
  if (kosul) { const g0 = g; g = (x, y, z) => kosul(x, y, z) ? g0(x, y, z) : Math.max(0.05, g0(x, y, z)); }
  if (!m.D.length) return [m, m];
  m = { K: m.K.slice(), N: m.N.slice(), D: m.D.slice(), pr: m.pr };
  const G = []; const K = m.K; for (let i = 0; i < K.length; i += 3) G.push(g(K[i], K[i + 1], K[i + 2]));
  bolKenar(m, (a, b) => { const l = uz(m, a, b); if (l < enKisa || Math.min(Math.abs(G[a]), Math.abs(G[b])) > l) return false; const o = g((K[a * 3] + K[b * 3]) / 2, (K[a * 3 + 1] + K[b * 3 + 1]) / 2, (K[a * 3 + 2] + K[b * 3 + 2]) / 2); return Math.abs(o - (G[a] + G[b]) / 2) > duyarlik && (Math.min(G[a], G[b], o) < duyarlik && Math.max(G[a], G[b], o) > -duyarlik); }, tur, (i, p) => { G[i] = g(p[0], p[1], p[2]); });
  const kok = (a, b) => { let s = 0, e = 1, p, ga = G[a]; for (let i = 0; i < 7; i++) { const t = i < 1 ? ga / (ga - G[b]) : (s + e) / 2; p = ortaNokta(m, a, b, t); const v = g(p[0], p[1], p[2]); if (Math.abs(v) < 1e-4) break; if ((v < 0) === (ga < 0)) s = t; else e = t; } return p; };
  // çizgiye çok yakın köşeleri çizgiye oturt
  const en = new Map(); for (let t = 0; t < m.D.length; t += 3) for (let q = 0; q < 3; q++) { const a = m.D[t + q], b = m.D[t + (q + 1) % 3]; if ((G[a] < 0) === (G[b] < 0)) continue; const f = G[a] / (G[a] - G[b]); const [v, w, u] = f < 0.5 ? [a, b, f] : [b, a, 1 - f]; if (u < 0.22 && (!en.has(v) || en.get(v)[1] > u)) en.set(v, [w, u]); }
  const tasi = []; for (const [v, [w]] of en) tasi.push([v, kok(v, w)]); for (const [v, p] of tasi) { for (let i = 0; i < 3; i++) { m.K[v * 3 + i] = p[i]; m.N[v * 3 + i] = p[3 + i]; } G[v] = 0; }
  const A = [], B = [], kesik = new Map(), kn = (a, b) => { const h = a < b ? a * 1048576 + b : b * 1048576 + a; let i = kesik.get(h); if (i === undefined) { const p = kok(a, b); i = m.K.length / 3; m.K.push(p[0], p[1], p[2]); m.N.push(p[3], p[4], p[5]); G[i] = 0; kesik.set(h, i); } return i; };
  for (let t = 0; t < m.D.length; t += 3) {
    let a = m.D[t], b = m.D[t + 1], c = m.D[t + 2]; const s = (i) => Math.sign(G[i]); const mn = Math.min(s(a), s(b), s(c)), mx = Math.max(s(a), s(b), s(c));
    if (mx <= 0 && mn < 0) { A.push(a, b, c); continue; } if (mn >= 0) { B.push(a, b, c); continue; }
    if (s(a) === 0 || s(b) === 0 || s(c) === 0) { while (s(a) !== 0) [a, b, c] = [b, c, a]; const k = kn(b, c); (s(b) < 0 ? A : B).push(a, b, k); (s(c) < 0 ? A : B).push(a, k, c); continue; }
    while (!(s(a) !== s(b) && s(a) !== s(c))) [a, b, c] = [b, c, a]; const p = kn(a, b), q = kn(a, c); (s(a) < 0 ? A : B).push(a, p, q); (s(b) < 0 ? A : B).push(p, b, c, p, c, q);
  }
  const ic = sikistir(m, A), dis = sikistir(m, B); return [ic, dis];
}
export const ekleAg = (...L) => { const K = [], N = [], D = []; let pr = null; for (const m of L) { const o = K.length / 3; for (const v of m.K) K.push(v); for (const v of m.N) N.push(v); for (const d of m.D) D.push(d + o); pr = pr || m.pr; } return { K, N, D, pr }; };
export const kaydirAg = (m, d) => ({ K: m.K.map((v, i) => v + m.N[i] * d), N: m.N.slice(), D: m.D.slice(), pr: null });
export const tersAg = (m) => { const D = m.D.slice(); for (let t = 0; t < D.length; t += 3) [D[t + 1], D[t + 2]] = [D[t + 2], D[t + 1]]; return { K: m.K.slice(), N: m.N.map(v => -v), D, pr: null }; };
// Keskin karakter çizgisi: keser, iki yanın normalini ayrı hesaplar, yeniden birleştirir
export function kirisim(m, g, kosul) { const L = kes(m, g, { kosul }); const ks = (q) => { const s = sinirKenar(q), v = new Set(s.flat()); for (const i of v) { const o = q.K.slice(i * 3, i * 3 + 3), e = egim(g, ...o), y = Math.abs(g(...o)) < 2e-3 ? (q === L[0] ? -1 : 1) : 0; if (y) { const p = m.pr(o[0] + e[0] * y * 0.006, o[1] + e[1] * y * 0.006, o[2] + e[2] * y * 0.006); q.N[i * 3] = p[3]; q.N[i * 3 + 1] = p[4]; q.N[i * 3 + 2] = p[5]; } } }; const r = L; for (const q of r) ks(q); return ekleAg(...r); }
export function sinirKenar(m) { const S = new Map(); for (let t = 0; t < m.D.length; t += 3) for (let q = 0; q < 3; q++) { const a = m.D[t + q], b = m.D[t + (q + 1) % 3], h = a < b ? a * 1048576 + b : b * 1048576 + a; S.has(h) ? S.set(h, null) : S.set(h, [a, b]); } return [...S.values()].filter(Boolean); }
// Panel kenarı: geri çekilir (derz payı), pahlanır, içe kıvrılır. {panel, derz}
export function kabuk(m, { geri = 0.003, pah = 0.002, derin = 0.018, kapa = true } = {}) {
  const S = sinirKenar(m); // aynı konumdaki sınır köşelerini birleştir (çizgi kesikleri)
  const an = (i) => Math.round(m.K[i * 3] * 5e3) + ',' + Math.round(m.K[i * 3 + 1] * 5e3) + ',' + Math.round(m.K[i * 3 + 2] * 5e3); const sayi = new Map(); for (const [a, b] of S) { const x = an(a), y = an(b), h = x < y ? x + '|' + y : y + '|' + x; sayi.set(h, (sayi.get(h) || 0) + 1); }
  const gercek = S.filter(([a, b]) => { const x = an(a), y = an(b); return x !== y && sayi.get(x < y ? x + '|' + y : y + '|' + x) === 1; });
  const O = new Map(); for (const [a, b] of gercek) { const t = [0, 1, 2].map(i => m.K[b * 3 + i] - m.K[a * 3 + i]), n = [0, 1, 2].map(i => m.N[a * 3 + i] + m.N[b * 3 + i]); const o = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]], l = Math.hypot(...o) || 1; for (const i of [a, b]) { const h = an(i); const v = O.get(h) || O.set(h, [0, 0, 0]).get(h); for (let k = 0; k < 3; k++) v[k] += o[k] / l; } }
  for (const v of O.values()) { const l = Math.hypot(...v) || 1; for (let k = 0; k < 3; k++) v[k] /= l; }
  const p = { K: m.K.slice(), N: m.N.slice(), D: m.D.slice() }, d = { K: [], N: [], D: [] }, ph = new Map(), dh = new Map();
  for (let i = 0; i < m.K.length / 3; i++) { const o = O.get(an(i)); if (o) for (let k = 0; k < 3; k++) p.K[i * 3 + k] -= o[k] * (geri + pah); }
  const pk = (i) => { let y = ph.get(i); if (y === undefined) { const o = O.get(an(i)); y = p.K.length / 3; ph.set(i, y); for (let k = 0; k < 3; k++) { p.K.push(m.K[i * 3 + k] - o[k] * (geri + pah * 0.25) - m.N[i * 3 + k] * pah * 0.3); p.N.push(m.N[i * 3 + k] * 0.8 + o[k] * 0.6); } for (let k = 0; k < 3; k++) { p.K.push(m.K[i * 3 + k] - o[k] * geri - m.N[i * 3 + k] * pah); p.N.push(m.N[i * 3 + k] * 0.1 + o[k] * 0.995); } } return y; };
  const dk = (i) => { let y = dh.get(i); if (y === undefined) { const o = O.get(an(i)); y = d.K.length / 3; dh.set(i, y); for (let q = 0; q < 2; q++) for (let k = 0; k < 3; k++) { d.K.push(m.K[i * 3 + k] - o[k] * (q && kapa ? -0.0005 : geri) - m.N[i * 3 + k] * (q ? derin : pah)); d.N.push(o[k]); } } return y; };
  for (const [a, b] of gercek) { const x = pk(a), y = pk(b); p.D.push(b, a, x, b, x, y, y, x, x + 1, y, x + 1, y + 1); const u = dk(a), v = dk(b); d.D.push(v, u, u + 1, v, u + 1, v + 1); }
  return { panel: p, derz: d };
}
// Parca'ya çevir (kutu izdüşümlü uv)
export function parcaAg(m, o = {}) { const p = { malzeme: 'duz', renk: [1, 1, 1], tur: 'celik', damar: [1, 0, 0], kati: false, kir: { adet: 8 }, ...o, konum: new Float32Array(m.K), normal: new Float32Array(m.N), uv: new Float32Array(m.K.length / 3 * 2), dizin: new Uint32Array(m.D) }; return uvKutu(p); }
// Yüzeye yapışan şerit: yol noktaları yüzeye indirilir. en: genişlik, kal: kabarıklık
export function serit(pr, yol, en, kal, o = {}) {
  const P = yol.map(p => pr ? pr(...p) : p), K = [], N = [], D = [], kes_ = o.kesit || [[-1, -0.6, -1, 0], [-1, 0.45, -0.85, 0.5], [-0.72, 1, -0.25, 1], [0.72, 1, 0.25, 1], [1, 0.45, 0.85, 0.5], [1, -0.6, 1, 0]], n = P.length, m = kes_.length;
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], u = P[i].slice(3), t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1; let B = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]].map(v => v / l); const lb = Math.hypot(...B) || 1; B = B.map(v => v / lb); const uc = o.kapali ? 1 : (i === 0 || i === n - 1) ? 0.7 : 1; for (const [x, y, nx, ny] of kes_) { const ln = Math.hypot(nx, ny); for (let k = 0; k < 3; k++) { K.push(P[i][k] + B[k] * x * en / 2 * uc + u[k] * y * kal * uc); N.push((B[k] * nx + u[k] * ny) / ln); } } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; D.push(a, b, a + 1, a + 1, b, b + 1); }
  if (!o.kapali) for (let j = 1; j < m - 1; j++) { D.push(0, j, j + 1); const s = (n - 1) * m; D.push(s, s + j + 1, s + j); }
  const q = { K, N, D }; yonAg(q); return q;
}
export function yonAg(m) { const { K, N, D } = m; let s = 0; for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3]; const u = [0, 1, 2].map(i => K[b + i] - K[a + i]), v = [0, 1, 2].map(i => K[c + i] - K[a + i]); s += (u[1] * v[2] - u[2] * v[1]) * N[a] + (u[2] * v[0] - u[0] * v[2]) * N[a + 1] + (u[0] * v[1] - u[1] * v[0]) * N[a + 2]; } if (s < 0) for (let t = 0; t < D.length; t += 3) [D[t + 1], D[t + 2]] = [D[t + 2], D[t + 1]]; return m; }
// Yazı: çizgi harfler, kabartma. Harf yüksekliği h, xy düzleminde, +z'ye bakar, ortalı.
const H = { A: [[[0, 0], [.3, 1], [.6, 0]], [[.11, .34], [.49, .34]]], B: [[[0, 0], [0, 1], [.38, 1], [.52, .88], [.52, .66], [.38, .54], [0, .54]], [[.38, .54], [.58, .4], [.58, .14], [.42, 0], [0, 0]]], C: [[[.58, .82], [.42, 1], [.18, 1], [0, .8], [0, .2], [.18, 0], [.42, 0], [.58, .18]]], D: [[[0, 0], [0, 1], [.34, 1], [.58, .76], [.58, .24], [.34, 0], [0, 0]]], E: [[[.52, 1], [0, 1], [0, 0], [.52, 0]], [[0, .52], [.44, .52]]], F: [[[.52, 1], [0, 1], [0, 0]], [[0, .52], [.42, .52]]], G: [[[.58, .82], [.42, 1], [.18, 1], [0, .8], [0, .2], [.18, 0], [.42, 0], [.58, .16], [.58, .46], [.34, .46]]], H: [[[0, 0], [0, 1]], [[.58, 0], [.58, 1]], [[0, .52], [.58, .52]]], I: [[[0, 0], [0, 1]]], K: [[[0, 0], [0, 1]], [[.56, 1], [.03, .46]], [[.2, .6], [.58, 0]]], L: [[[0, 1], [0, 0], [.5, 0]]], M: [[[0, 0], [0, 1], [.35, .3], [.7, 1], [.7, 0]]], N: [[[0, 0], [0, 1], [.58, 0], [.58, 1]]], O: [[[.18, 0], [.42, 0], [.6, .2], [.6, .8], [.42, 1], [.18, 1], [0, .8], [0, .2], [.18, 0]]], P: [[[0, 0], [0, 1], [.4, 1], [.56, .86], [.56, .6], [.4, .46], [0, .46]]], R: [[[0, 0], [0, 1], [.4, 1], [.56, .86], [.56, .62], [.4, .5], [0, .5]], [[.3, .5], [.58, 0]]], S: [[[.54, .84], [.4, 1], [.16, 1], [.02, .86], [.02, .66], [.16, .54], [.42, .47], [.56, .34], [.56, .14], [.42, 0], [.14, 0], [0, .16]]], T: [[[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]], U: [[[0, 1], [0, .2], [.18, 0], [.42, 0], [.6, .2], [.6, 1]]], V: [[[0, 1], [.3, 0], [.6, 1]]], Y: [[[0, 1], [.3, .5], [.6, 1]], [[.3, .5], [.3, 0]]], Z: [[[0, 1], [.56, 1], [0, 0], [.56, 0]]], 0: [[[.16, 0], [.38, 0], [.54, .2], [.54, .8], [.38, 1], [.16, 1], [0, .8], [0, .2], [.16, 0]]], 1: [[[.02, .8], [.24, 1], [.24, 0]]], 2: [[[0, .8], [.16, 1], [.38, 1], [.54, .84], [.54, .62], [0, 0], [.56, 0]]], 3: [[[0, .86], [.16, 1], [.38, 1], [.52, .86], [.52, .66], [.36, .54], [.2, .54]], [[.36, .54], [.55, .4], [.55, .14], [.38, 0], [.16, 0], [0, .14]]], 4: [[[.42, 0], [.42, 1], [0, .3], [.58, .3]]], 5: [[[.5, 1], [.06, 1], [.02, .55], [.36, .6], [.54, .44], [.54, .16], [.38, 0], [.14, 0], [0, .14]]], 6: [[[.5, .9], [.36, 1], [.16, 1], [0, .8], [0, .18], [.16, 0], [.38, 0], [.54, .16], [.54, .4], [.38, .56], [.16, .56], [0, .4]]], 7: [[[0, 1], [.56, 1], [.2, 0]]], 8: [[[.16, .54], [.02, .68], [.02, .86], [.16, 1], [.38, 1], [.52, .86], [.52, .68], [.38, .54], [.16, .54], [0, .38], [0, .16], [.16, 0], [.38, 0], [.54, .16], [.54, .38], [.38, .54]]], 9: [[[.04, .1], [.18, 0], [.38, 0], [.54, .2], [.54, .82], [.38, 1], [.16, 1], [0, .84], [0, .6], [.16, .44], [.38, .44], [.54, .6]]], '-': [[[0, .5], [.4, .5]]], '.': [[[0, 0], [0.01, .06]]] };
const EK = { 'İ': ['I', [[[0, 1.33], [0.01, 1.36]]]], 'Ö': ['O', [[[.16, 1.33], [.17, 1.36]], [[.43, 1.33], [.44, 1.36]]]], 'Ü': ['U', [[[.16, 1.33], [.17, 1.36]], [[.43, 1.33], [.44, 1.36]]]], 'Ç': ['C', [[[.3, 0], [.3, -.12], [.2, -.22]]]], 'Ş': ['S', [[[.28, 0], [.28, -.12], [.18, -.22]]]], 'Ğ': ['G', [[[.14, 1.26], [.3, 1.16], [.46, 1.26]]]] };
export function yazi(s, h, kalin = 0.16, kab = 0.003) {
  const K = [], N = [], D = []; let x = 0; const w = kalin / 2, cizgi = (L, sira = 0) => {
    const n = L.length, kabS = kab * (1 + 0.1 * (sira % 4)), kap = Math.hypot(L[0][0] - L[n - 1][0], L[0][1] - L[n - 1][1]) < 1e-6, ust = [], b0 = K.length / 3;
    for (let i = 0; i < n; i++) { const a = L[i ? i - 1 : kap ? n - 2 : 0], c = L[i < n - 1 ? i + 1 : kap ? 1 : n - 1], q = L[i]; const y = (u, v) => { const X = v[0] - u[0], Y = v[1] - u[1], l = Math.hypot(X, Y); return l ? [X / l, Y / l] : null; }; const t0 = y(a, q) || y(q, c), t1 = y(q, c) || t0; let nx = -(t0[1] + t1[1]), ny = t0[0] + t1[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const mt = Math.min(1.8, 1 / Math.max(0.35, -t0[1] * nx + t0[0] * ny)); const uc = kap ? 0 : i === 0 ? -w : i === n - 1 ? w : 0; ust.push([q[0] + nx * w * mt + t0[0] * uc, q[1] + ny * w * mt + t0[1] * uc, q[0] - nx * w * mt + t0[0] * uc, q[1] - ny * w * mt + t0[1] * uc, nx, ny]); }
    for (const u of ust) for (const [X, Y, Z, nx, ny, nz] of [[u[0], u[1], 0, u[4], u[5], 0], [u[0], u[1], kabS, 0, 0, 1], [u[2], u[3], kabS, 0, 0, 1], [u[2], u[3], 0, -u[4], -u[5], 0]]) { K.push((X + x) * h, Y * h, Z); N.push(nx, ny, nz); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const a = b0 + i * 4 + j, c = a + 4; D.push(a, a + 1, c, a + 1, c + 1, c); }
    if (!kap) { const e = b0 + (n - 1) * 4; D.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2, e, e + 1, e + 2, e, e + 2, e + 3); }
  };
  for (const c of s) { if (c === ' ') { x += .45; continue; } const e = EK[c], L = e ? [...H[e[0]], ...e[1]] : H[c]; if (!L) continue; L.forEach((l, i) => cizgi(l, i)); x += Math.max(...L.flat().map(p => p[0])) + kalin * 1.0 + .13; }
  const en = (x - kalin - .13) * h; for (let i = 0; i < K.length; i += 3) { K[i] -= en / 2; K[i + 1] -= h / 2; } const m = { K, N, D, en }; yonAg(m); return m;
}
