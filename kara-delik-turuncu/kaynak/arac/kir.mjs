// KIRMA ARACI. Bir Parca'yı aynı yüzeyi veren ama kırık parçalara ayrılmış ağa çevirir.
//
//   kir(parca, zar, secenek?) -> Kirik
//     parca   : yapi.mjs Parca'sı. İsteğe bağlı `ao: Float32Array(n)` (aoPisir ekler) enterpole edilir.
//     parca.renkK: isteğe bağlı köşe rengi Float32Array(3n), renk ile çarpılır; kesikte enterpole edilir.
//     parca.kir (ya da secenek): { adet, kume, uzat, darbe:[x,y,z], bol } ; `kir:false` ya da adet<=1 -> kırılmaz, tek parça.
//        adet: hedef kırık sayısı. kume: bir kırığı oluşturan alt hücre sayısı (1 = düz kesik, 3-5 = girintili çıkıntılı kesik).
//        uzat: damar yönünde uzama katı (ahşap 8). darbe: cam/seramik çatlak merkezi. bol: çelik/kumaşta en uzun kenar (m).
//        bilesen:(üçgen ortası, normal)->anahtar: hiç kesilmez, aynı anahtarlı üçgenler bir kırık (kakma taşları). hucreler:{S,W,G} -> elle konmuş ağırlıklı hücreler (S konum, W ağırlık m², G öbek), egri:(x)->kayma: çatlağın kıvrımı.
//        veri:(kırık, no)->{merkez?, eksen?, rast?}: hareketi belirleyen değerler elle verilir. parca.icF(merkez, normal): bütünken görünmeyen yüz (yuva, taş yanı) kapak sayılır. parca.aoKat: taşın üst yüzünü karartır (koyu taş göğü daha az yansıtsın).
//   Kirik = { ...parca alanları, konum, normal, uv, dizin, ao:Float32Array(n), ic:Uint8Array(n) (1 = iç kapak köşesi),
//             parcaNo:Uint32Array(n), disSay (dizin'de önce dış yüzey, sonra kapaklar: ilk disSay dizin dış),
//             kiriklar:[{merkez, eksen, boy, hacim, rast:[r0,r1]}], icMalzeme, icRenk }
//   denetle(parca, kirik) -> { hacim0, hacim, hacimHata, alanHata, acikParca, tersUcgen }
//
// Yöntem: afin gerilmiş uzayda Voronoi hücreleri. Yüzey üçgenleri komşu hücrelere taşarak kesilir. Kapaklar, özgün katının
// ikili düzlemle kesitinden (halka + earcut) bir kez üretilip iki yana ters yönlü konur: hacim tam korunur, hata birikmez.
import earcut from 'earcut';
import { zar as zarYap } from '../cekirdek/mat.js';
import { bol } from '../esya/yapi.mjs';
import { MeshoptSimplifier as MS } from 'meshoptimizer/simplifier';
await MS.ready;

const nk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ck = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const br = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const uz2 = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; };

const IC = { tas: 'ic_tas', ahsap: 'ic_ahsap', seramik: 'duz' };
export const VARSAYILAN = { // tür -> varsayılan kırma düzeni
  tas: { adet: 18, kume: 4, uzat: 1 }, ahsap: { adet: 18, kume: 3, uzat: 8 }, cam: { adet: 40, kume: 1, uzat: 1 }, seramik: { adet: 30, kume: 1, uzat: 1 },
  celik: { adet: 5, kume: 3, uzat: 1 }, kumas: { adet: 24, kume: 1, uzat: 1 }, toprak: { adet: 16, kume: 3, uzat: 1 }, sivi: { adet: 16, kume: 2, uzat: 1 }, yaprak: { adet: 1, kume: 1, uzat: 1 }, canli: { adet: 8, kume: 2, uzat: 1 },
};

// Toleranslı kaynak: birbirine eps'ten yakın noktalar tek kimlik alır (ilk gelenin konumu esas).
export class Kaynak {
  constructor(eps) { this.eps = eps; this.h = eps * 8; this.m = new Map(); this.X = []; this.sonraki = []; this.n = 0; }
  _an(i, j, k) { return (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) | 0; }
  _ara(i, j, k, x, y, z) { let c = this.m.get(this._an(i, j, k)); while (c !== undefined && c >= 0) { const o = c * 3, X = this.X; if (Math.abs(X[o] - x) <= this.eps && Math.abs(X[o + 1] - y) <= this.eps && Math.abs(X[o + 2] - z) <= this.eps) return c; c = this.sonraki[c]; } return -1; }
  ver(x, y, z) {
    const { h, eps } = this, i = Math.floor(x / h), j = Math.floor(y / h), k = Math.floor(z / h);
    const i0 = Math.floor((x - eps) / h), i1 = Math.floor((x + eps) / h), j0 = Math.floor((y - eps) / h), j1 = Math.floor((y + eps) / h), k0 = Math.floor((z - eps) / h), k1 = Math.floor((z + eps) / h);
    for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) for (let c = k0; c <= k1; c++) { const r = this._ara(a, b, c, x, y, z); if (r >= 0) return r; }
    const an = this._an(i, j, k), id = this.n++; this.X.push(x, y, z); const e = this.m.get(an); this.sonraki.push(e === undefined ? -1 : e); this.m.set(an, id); return id;
  }
}

export function hacimAlan(K, D, bas = 0, son = D.length) { // işaretli hacim, alan, alan vektörü (kapalıysa ~0)
  let h = 0, al = 0, x = 0, y = 0, z = 0; const o = [K[0], K[1], K[2]];
  for (let t = bas; t < son; t += 3) {
    const a = D[t] * 3, b = D[t + 1] * 3, c = D[t + 2] * 3, ax = K[a] - o[0], ay = K[a + 1] - o[1], az = K[a + 2] - o[2], bx = K[b] - o[0], by = K[b + 1] - o[1], bz = K[b + 2] - o[2], cx = K[c] - o[0], cy = K[c + 1] - o[1], cz = K[c + 2] - o[2];
    h += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; al += Math.hypot(nx, ny, nz) / 2; x += nx / 2; y += ny / 2; z += nz / 2;
  }
  return { hacim: h / 6, alan: al, acik: Math.hypot(x, y, z) / (al || 1) };
}

// Köşeleri kaynaklar, yönü düzeltir, kapalı mı bakar. Dönen: çift duyarlı konumlar + konum kimliği.
export function hazirla(p) {
  const n = p.konum.length / 3; const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30];
  for (let i = 0; i < n * 3; i++) { const k = i % 3, x = p.konum[i]; if (x < mn[k]) mn[k] = x; if (x > mx[k]) mx[k] = x; }
  const L = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1, W = new Kaynak(Math.max(L * 1e-6, 1e-9)), id = new Uint32Array(n);
  for (let i = 0; i < n; i++) id[i] = W.ver(p.konum[i * 3], p.konum[i * 3 + 1], p.konum[i * 3 + 2]);
  const K = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) K[i * 3 + k] = W.X[id[i] * 3 + k];
  const Y = []; for (let t = 0; t < p.dizin.length; t += 3) { const a = p.dizin[t], b = p.dizin[t + 1], c = p.dizin[t + 2]; if (id[a] !== id[b] && id[b] !== id[c] && id[a] !== id[c]) Y.push(a, b, c); }
  let D = new Uint32Array(Y); const N = Float32Array.from(p.normal);
  // kapalılık: yönlü her kenarın tersi eşit sayıda olmalı
  const ken = new Map(), M = W.n; for (let t = 0; t < D.length; t += 3) for (let k = 0; k < 3; k++) { const a = id[D[t + k]], b = id[D[t + (k + 1) % 3]], an = a < b ? a * M + b : b * M + a; ken.set(an, (ken.get(an) || 0) + (a < b ? 1 : -1)); }
  let acik = 0; for (const v of ken.values()) if (v) acik += Math.abs(v);
  const H = hacimAlan(K, D); let kapali = p.kati !== false && acik === 0 && Math.abs(H.hacim) > 1e-12 * L * L * L;
  if (kapali && H.hacim < 0) { for (let t = 0; t < D.length; t += 3) { const x = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = x; } }
  // normaller yüz yönüyle uyuşmuyorsa çevir
  let s = 0; for (let t = 0; t < D.length; t += 3) { const a = D[t] * 3, b = D[t + 1] * 3, c = D[t + 2] * 3; const f = cp([K[b] - K[a], K[b + 1] - K[a + 1], K[b + 2] - K[a + 2]], [K[c] - K[a], K[c + 1] - K[a + 1], K[c + 2] - K[a + 2]]); s += Math.sign(f[0] * N[a] + f[1] * N[a + 1] + f[2] * N[a + 2]); }
  if (s < 0) { if (kapali) for (let i = 0; i < N.length; i++) N[i] = -N[i]; else for (let t = 0; t < D.length; t += 3) { const x = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = x; } }
  return { n, K, N, U: p.uv, A: p.ao || null, C: p.renkK || null, D, id, nId: M, L, mn, mx, kapali, acikKenar: acik, hacim: Math.abs(H.hacim), alan: H.alan };
}

// --- tohum noktaları ---------------------------------------------------------------
function yuzeyHavuz(h, z, adet) {
  const { K, N, D } = h, T = D.length / 3, cdf = new Float64Array(T); let s = 0;
  for (let t = 0; t < T; t++) { const a = D[t * 3] * 3, b = D[t * 3 + 1] * 3, c = D[t * 3 + 2] * 3; const f = cp([K[b] - K[a], K[b + 1] - K[a + 1], K[b + 2] - K[a + 2]], [K[c] - K[a], K[c + 1] - K[a + 1], K[c + 2] - K[a + 2]]); cdf[t] = s += Math.hypot(...f); }
  const r = []; for (let i = 0; i < adet; i++) { const u = (i + z()) / adet * s; let lo = 0, hi = T - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < u) lo = m + 1; else hi = m; } let a = z(), b = z(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = [1 - a - b, a, b], p = [0, 0, 0], n = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) { p[e] += w[k] * K[D[lo * 3 + k] * 3 + e]; n[e] += w[k] * N[D[lo * 3 + k] * 3 + e]; } p.n = br(n); r.push(p); }
  return r;
}
// Hacim içinde düzgün dağılmış noktalar: kısa eksen boyunca ışınlarla iç aralıklar bulunur (ince kabukta da çalışır).
function hacimHavuz(h, z, adet) {
  const { K, D, mn, mx } = h, en = ck(mx, mn), e = en[0] <= en[1] && en[0] <= en[2] ? 0 : en[1] <= en[2] ? 1 : 2, u = (e + 1) % 3, v = (e + 2) % 3;
  const is = Math.ceil(Math.sqrt(Math.max(196, Math.min(900, adet / 2)) * Math.max(0.05, en[u] / en[v]))), js = Math.max(3, Math.ceil(Math.max(196, Math.min(900, adet / 2)) / is)), hat = Array.from({ length: is * js }, () => []);
  const pu = [], pv = []; for (let i = 0; i < is; i++) for (let j = 0; j < js; j++) { pu.push(mn[u] + (i + 0.1 + 0.8 * z()) / is * en[u]); pv.push(mn[v] + (j + 0.1 + 0.8 * z()) / js * en[v]); }
  for (let t = 0; t < D.length; t += 3) {
    const a = D[t] * 3, b = D[t + 1] * 3, c = D[t + 2] * 3, au = K[a + u], av = K[a + v], bu = K[b + u], bv = K[b + v], cu = K[c + u], cv = K[c + v], det = (bu - au) * (cv - av) - (cu - au) * (bv - av); if (Math.abs(det) < 1e-30) continue;
    const i0 = Math.max(0, Math.floor((Math.min(au, bu, cu) - mn[u]) / en[u] * is)), i1 = Math.min(is - 1, Math.floor((Math.max(au, bu, cu) - mn[u]) / en[u] * is)), j0 = Math.max(0, Math.floor((Math.min(av, bv, cv) - mn[v]) / en[v] * js)), j1 = Math.min(js - 1, Math.floor((Math.max(av, bv, cv) - mn[v]) / en[v] * js));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = i * js + j, x = pu[q] - au, y = pv[q] - av, w1 = (x * (cv - av) - (cu - au) * y) / det, w2 = ((bu - au) * y - x * (bv - av)) / det; if (w1 >= 0 && w2 >= 0 && w1 + w2 <= 1) hat[q].push([K[a + e] + w1 * (K[b + e] - K[a + e]) + w2 * (K[c + e] - K[a + e]), Math.sign(det)]); }
  }
  const ara = []; let s = 0; hat.forEach((H, q) => { H.sort((a, b) => a[0] - b[0]); let d = 0; for (let i = 0; i + 1 < H.length; i++) { d -= H[i][1]; if (d > 0 && H[i + 1][0] > H[i][0]) { s += H[i + 1][0] - H[i][0]; ara.push([q, H[i][0], H[i + 1][0], s]); } } });
  if (!ara.length) return yuzeyHavuz(h, z, adet);
  const r = []; let k = 0; for (let i = 0; i < adet; i++) { const x = (i + z()) / adet * s; while (k < ara.length - 1 && ara[k][3] < x) k++; const [q, a, b] = ara[k], p = [0, 0, 0]; p[e] = a + (b - a) * (0.08 + 0.84 * z()); const g = z() * 0 + 1; p[u] = pu[q] * g; p[v] = pv[q]; r.push(p); }
  return r;
}
// En iyi aday örneklemesi: havuzdan birbirine uzak n nokta
function secUzak(havuz, n, z, k = 8, T = (p) => p) { const S = [], Q = []; for (let i = 0; i < n; i++) { let en = -1, e = null, eq = null; for (let j = 0; j < k; j++) { const p = havuz[(z() * havuz.length) | 0], q = T(p); let m = 1e30; for (const s of Q) { const d = uz2(s, q); if (d < m) m = d; } if (m > en) { en = m; e = p; eq = q; } } if (en > 0) { S.push(e); Q.push(eq); } } return S; }

// --- Voronoi komşulukları: her (i<j) ortak yüzünün dışbükey çokgeni -------------------------
function kesDuzlem(P, nx, ny, nz, c) { // n·x<=c yanı kalır; hiç kesmezse aynı dizi döner
  const n = P.length, d = new Array(n); let ic = 0; for (let i = 0; i < n; i++) { d[i] = P[i][0] * nx + P[i][1] * ny + P[i][2] * nz - c; if (d[i] <= 0) ic++; } if (ic === n) return P; if (!ic) return [];
  const r = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = d[i], b = d[j]; if (a <= 0) r.push(P[i]); if ((a <= 0) !== (b <= 0)) { const A = P[i], B = P[j], t = a / (a - b), o = new Array(A.length); for (let k = 0; k < A.length; k++) o[k] = A[k] + (B[k] - A[k]) * t; r.push(o); } } return r;
}
function voronoi(S, mn, mx) {
  const n = S.length, kom = S.map(() => []), en = ck(mx, mn), dg = Math.hypot(...en), pay = dg * 0.02;
  const kut = []; for (let k = 0; k < 3; k++) { const a = [0, 0, 0], b = [0, 0, 0]; a[k] = 1; b[k] = -1; kut.push([...a, mx[k] + pay], [...b, -(mn[k] - pay)]); }
  for (let i = 0; i < n; i++) {
    const s = S[i], sira = []; for (let j = 0; j < n; j++) if (j !== i) sira.push([uz2(s, S[j]), j]); sira.sort((a, b) => a[0] - b[0]);
    for (const [, j] of sira) {
      if (j < i) continue; const N = ck(S[j], s), m = [(s[0] + S[j][0]) / 2, (s[1] + S[j][1]) / 2, (s[2] + S[j][2]) / 2], nb = br(N), t = br(Math.abs(nb[1]) < 0.9 ? cp(nb, [0, 1, 0]) : cp(nb, [1, 0, 0])), b = cp(nb, t), q = dg * 1.5; if (nk(N, N) < 1e-24 * dg * dg) continue;
      let P = [[-q, -q], [q, -q], [q, q], [-q, q]].map(([x, y]) => [m[0] + t[0] * x + b[0] * y, m[1] + t[1] * x + b[1] * y, m[2] + t[2] * x + b[2] * y]);
      for (const c of kut) { P = kesDuzlem(P, c[0], c[1], c[2], c[3]); if (!P.length) break; } if (!P.length) continue; let r2 = Math.max(...P.map(p => uz2(p, s)));
      for (const [d2, k] of sira) { if (k === j) continue; if (d2 > 4 * r2) break; const o = S[k], P2 = kesDuzlem(P, o[0] - s[0], o[1] - s[1], o[2] - s[2], (nk(o, o) - nk(s, s)) / 2); if (P2 !== P) { P = P2; if (P.length < 3) break; r2 = Math.max(...P.map(p => uz2(p, s))); } }
      if (P.length < 3) continue; const f = { i, j, N, c: (nk(S[j], S[j]) - nk(s, s)) / 2, P, t, b, nb, m }; kom[i].push({ j, f, y: 1 }); kom[j].push({ j: i, f, y: -1 });
    }
  }
  return kom;
}

// Ağırlıklı (güç) hücreler: sınır iki tohumun ortasında değil, ağırlıkla istenen çizgide durur. Az tohum içindir, kısayolsuz.
function voronoiGuc(S, W, mn, mx) {
  const n = S.length, kom = S.map(() => []), en = ck(mx, mn), dg = Math.hypot(...en), pay = dg * 0.02, kut = []; for (let k = 0; k < 3; k++) { const a = [0, 0, 0], b = [0, 0, 0]; a[k] = 1; b[k] = -1; kut.push([...a, mx[k] + pay], [...b, -(mn[k] - pay)]); }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = S[i], o = S[j], N = ck(o, s), l2 = nk(N, N); if (l2 < 1e-24 * dg * dg) continue; const c = (nk(o, o) - W[j] - nk(s, s) + W[i]) / 2, u = (c - nk(N, s)) / l2, m = [s[0] + N[0] * u, s[1] + N[1] * u, s[2] + N[2] * u], nb = br(N), t = br(Math.abs(nb[1]) < 0.9 ? cp(nb, [0, 1, 0]) : cp(nb, [1, 0, 0])), b = cp(nb, t), q = dg * 1.5;
    let P = [[-q, -q], [q, -q], [q, q], [-q, q]].map(([x, y]) => [m[0] + t[0] * x + b[0] * y, m[1] + t[1] * x + b[1] * y, m[2] + t[2] * x + b[2] * y]); for (const k of kut) { P = kesDuzlem(P, k[0], k[1], k[2], k[3]); if (!P.length) break; }
    for (let k = 0; k < n && P.length > 2; k++) { if (k === i || k === j) continue; const r = S[k]; P = kesDuzlem(P, r[0] - s[0], r[1] - s[1], r[2] - s[2], (nk(r, r) - W[k] - nk(s, s) + W[i]) / 2); } if (P.length < 3) continue; const f = { i, j, N, c, P, t, b, nb, m }; kom[i].push({ j, f, y: 1 }); kom[j].push({ j: i, f, y: -1 }); }
  return kom;
}

// --- kesit: kapalı ağın düzlemle kesiti, 2B halkalar -> üçgenler ------------------------------
function kesit(Q, K, D, id, nId, f, kut) { // nokta: [u, v (düzlem içi), x, y, z (gerçek uzay)]
  const { N, c, t, b, m, nb } = f, bas = new Map(); const L = Math.hypot(...N);
  const dS = kut.d; for (let i = 0; i < Q.length / 3; i++) dS[i] = (Q[i * 3] * N[0] + Q[i * 3 + 1] * N[1] + Q[i * 3 + 2] * N[2] - c) / L;
  const nokta = (a, e) => { if (id[a] > id[e]) { const x = a; a = e; e = x; } const u = dS[a] / (dS[a] - dS[e]); const x = Q[a * 3] + (Q[e * 3] - Q[a * 3]) * u - m[0], y = Q[a * 3 + 1] + (Q[e * 3 + 1] - Q[a * 3 + 1]) * u - m[1], z = Q[a * 3 + 2] + (Q[e * 3 + 2] - Q[a * 3 + 2]) * u - m[2]; return [x * t[0] + y * t[1] + z * t[2], x * b[0] + y * b[1] + z * b[2], K[a * 3] + (K[e * 3] - K[a * 3]) * u, K[a * 3 + 1] + (K[e * 3 + 1] - K[a * 3 + 1]) * u, K[a * 3 + 2] + (K[e * 3 + 2] - K[a * 3 + 2]) * u]; };
  const an = (a, e) => id[a] < id[e] ? id[a] * nId + id[e] : id[e] * nId + id[a]; let sy = 0;
  for (let q = 0; q < D.length; q += 3) { const a = D[q], e = D[q + 1], g = D[q + 2], sa = dS[a] <= 0, se = dS[e] <= 0, sg = dS[g] <= 0; if (sa === se && se === sg) continue; const v = [a, e, g], s = [sa, se, sg]; let gi = null, ci = null; for (let k = 0; k < 3; k++) { const l = (k + 1) % 3; if (s[k] && !s[l]) ci = [v[k], v[l]]; else if (!s[k] && s[l]) gi = [v[k], v[l]]; }
    // yön: iç (<=0) taraf solda kalsın diye çıkıştan girişe
    const kb = an(...ci), ks = an(...gi); const o = { p: nokta(...ci), ks, kul: false }; const l = bas.get(kb); if (l) l.push(o); else bas.set(kb, [o]); sy++; }
  if (!sy) return null; const halkalar = [];
  for (const [k0, l0] of bas) for (const s0 of l0) { if (s0.kul) continue; const H = []; let s = s0, tam = false; while (s && !s.kul) { s.kul = true; H.push(s.p); if (s.ks === k0) { tam = true; break; } const l = bas.get(s.ks); s = l && l.find(x => !x.kul); } if (!tam) kut.acik++; if (H.length > 2) halkalar.push(H); }
  // yakın kopyaları at, alan işareti
  const eps = kut.eps, al = []; for (const H of halkalar) { const R = []; for (const p of H) { const o = R[R.length - 1]; if (!o || Math.hypot(o[0] - p[0], o[1] - p[1]) > eps) R.push(p); } while (R.length > 1 && Math.hypot(R[0][0] - R[R.length - 1][0], R[0][1] - R[R.length - 1][1]) <= eps) R.pop(); if (R.length < 3) continue; let s = 0; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; s += p[0] * q[1] - p[1] * q[0]; } al.push({ R, s: s / 2 }); }
  if (!al.length) return null; const top = al.reduce((s, x) => s + x.s, 0), yon = top < 0 ? -1 : 1; const dis = al.filter(x => x.s * yon > 0), del = al.filter(x => x.s * yon < 0); for (const d of dis) d.del = [];
  const ice = (p, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > p[1]) !== (R[j][1] > p[1]) && p[0] < (R[j][0] - R[i][0]) * (p[1] - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
  for (const d of del) { let e = null; for (const o of dis) if (Math.abs(o.s) > Math.abs(d.s) && (!e || Math.abs(o.s) < Math.abs(e.s)) && ice(d.R[0], o.R)) e = o; if (e) e.del.push(d.R); }
  const uc = []; for (const o of dis) { const Y = [...o.R], dl = []; for (const d of o.del) { dl.push(Y.length); Y.push(...d); } const I = earcut(Y.flatMap(p => [p[0], p[1]]), dl); for (let i = 0; i < I.length; i += 3) uc.push([Y[I[i]], Y[I[i + 1]], Y[I[i + 2]]]); }
  return uc;
}

// Aynı düzlemdeki çokgen parçalarını dış sınırlarına indirger, doğrudaş noktaları atar, yeniden üçgenler (kapak üçgeni 5-10 kat azalır).
export const SAYAC = { yedek: 0, yeniden: 0 };
function cokgenBirlestir(L, boy, F) {
  // F kenarı üstündeki ara noktalar atılır: hücre kenarı iki kapakta da aynı düz çizgi olsun
  const duz = (L) => L.map(P => isa(P) < 0 ? [...P].reverse() : P); // yedek: birleştirmeden, yönü düzgün
  const FN = F.map((q, k) => { const w = F[(k + 1) % F.length], x = w[1] - q[1], y = q[0] - w[0], l = Math.hypot(x, y) || 1; return [x / l, y / l, (x * q[0] + y * q[1]) / l]; }), ke = boy * 2e-7, maske = (p) => { let m = 0; for (let k = 0; k < FN.length && k < 30; k++) if (Math.abs(p[0] * FN[k][0] + p[1] * FN[k][1] - FN[k][2]) < ke) m |= 1 << k; return m; };
  const ayikla = (H) => { const M = H.map(maske), n = H.length; return H.filter((_, i) => !(M[i] & M[(i + 1) % n] & M[(i + n - 1) % n])); }; const W = new Kaynak(boy * 1e-7), N = [], ken = new Map(), M = 1e7; let alan0 = 0; const isa = (R) => { let s = 0; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; s += p[0] * q[1] - p[1] * q[0]; } return s / 2; };
  for (const P0 of L) { const P = isa(P0) < 0 ? [...P0].reverse() : P0; alan0 += isa(P); const I = P.map(p => { const w = W.ver(p[0], p[1], 0); if (!N[w]) N[w] = p; return w; }); for (let i = 0; i < I.length; i++) { const a = I[i], b = I[(i + 1) % I.length]; if (a === b) continue; const t = b * M + a; if (ken.get(t)) { const v = ken.get(t) - 1; if (v) ken.set(t, v); else ken.delete(t); } else ken.set(a * M + b, (ken.get(a * M + b) || 0) + 1); } }
  const git = new Map(); for (const [k, v] of ken) for (let i = 0; i < v; i++) { const a = Math.floor(k / M), b = k % M, l = git.get(a); if (l) l.push(b); else git.set(a, [b]); }
  const P = (i) => N[i], dis = [], del = [], tol = boy * 1.2e-4;
  for (const [a0, l0] of git) while (l0.length) { const H = [a0]; let b = l0.pop(), tam = false; for (;;) { if (b === a0) { tam = true; break; } H.push(b); const l = git.get(b); if (!l || !l.length) break; b = l.pop(); } if (!tam) { SAYAC.yedek++; return duz(L); } if (H.length < 3) continue; const H2 = ayikla(H.map(P)); if (H2.length < 3) continue; const R = rdpHalka(H2, tol); if (R.length < 3) continue; const s = isa(R); (s > 0 ? dis : del).push({ R, s }); }
  const ice = (p, R) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > p[1]) !== (R[j][1] > p[1]) && p[0] < (R[j][0] - R[i][0]) * (p[1] - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; };
  for (const d of dis) d.del = []; for (const d of del) { let e = null; for (const o of dis) if (o.s > -d.s && (!e || o.s < e.s) && ice(d.R[0], o.R)) e = o; if (e) e.del.push(d.R); }
  const C = []; for (const o of dis) {
    const Y = [...o.R], dl = []; for (const d of o.del) { dl.push(Y.length); Y.push(...d); }
    // eğri kapak: gerçek uzaydaki en uygun düzlemde üçgenle (kesme uzayında üçgenlemek katlanma yapar); olmazsa kesme uzayına dön
    let nx = 0, ny = 0, nz = 0; for (const H of [o.R, ...o.del]) for (let i = 0; i < H.length; i++) { const p = H[i], q = H[(i + 1) % H.length]; nx += (p[3] - q[3]) * (p[4] + q[4]); ny += (p[4] - q[4]) * (p[2] + q[2]); nz += (p[2] - q[2]) * (p[3] + q[3]); }
    const n = br([nx, ny, nz]), t = br(Math.abs(n[1]) < 0.9 ? cp(n, [0, 1, 0]) : cp(n, [1, 0, 0])), b = cp(n, t), c = Y[0], Z = Y.map(p => { const r = [p[2] - c[2], p[3] - c[3], p[4] - c[4]]; return [nk(r, t), nk(r, b)]; }), dene = (E) => { const I = earcut(E.flatMap(p => [p[0], p[1]]), dl); let s = 0; for (let i = 0; i < I.length; i += 3) s += Math.abs(isa([E[I[i]], E[I[i + 1]], E[I[i + 2]]])); return [I, s]; };
    let hd = 0, k0 = 0; for (const k of [...dl, Y.length]) { hd += isa(Z.slice(k0, k)); k0 = k; } let [I, sz] = dene(Z), kay = Math.abs(sz - hd) < 1e-5 * hd ? Z : Y; if (kay === Y) I = dene(Y)[0];
    for (let i = 0; i < I.length; i += 3) { let u = [Y[I[i]], Y[I[i + 1]], Y[I[i + 2]]]; const w = isa([kay[I[i]], kay[I[i + 1]], kay[I[i + 2]]]); if (w < 0) u.reverse(); C.push(u); }
  }
  return !C.length && alan0 > tol * tol * 4 ? (SAYAC.yedek++, duz(L)) : C;
}
function rdpHalka(H, tol) { // sadeleştirme gerçek uzaydaki sapmaya göre
  const u3 = (p, q) => Math.hypot(p[2] - q[2], p[3] - q[3], p[4] - q[4]); let a = 0, en = -1; for (let i = 1; i < H.length; i++) { const d = u3(H[i], H[0]); if (d > en) { en = d; a = i; } }
  const kal = new Uint8Array(H.length); kal[0] = kal[a] = 1; const n = H.length, y = [[0, a], [a, n]];
  while (y.length) { const [i, j] = y.pop(), p = H[i], q = H[j % n], dx = q[2] - p[2], dy = q[3] - p[3], dz = q[4] - p[4], l2 = dx * dx + dy * dy + dz * dz || 1e-30; let m = tol, e = -1; for (let k = i + 1; k < j; k++) { const x = H[k][2] - p[2], y2 = H[k][3] - p[3], z = H[k][4] - p[4], t = Math.max(0, Math.min(1, (x * dx + y2 * dy + z * dz) / l2)), d = Math.hypot(x - dx * t, y2 - dy * t, z - dz * t); if (d > m) { m = d; e = k; } } if (e > 0) { kal[e] = 1; y.push([i, e], [e, j]); } }
  return H.filter((_, i) => kal[i]);
}

// Kesme uzayı. Düz hücre sınırı bu uzayda düzdür, gerçek uzayda türe göre bükülür.
//   cam/seramik: darbe noktasından ışınsal kuvvet eşlemesi (q = d + yön*R*(r/R)^alfa) -> darbede ufak, dışa doğru uzun sivri kırıklar
//   tas/toprak/celik: gürültüyle bükülmüş yüzey -> eğri, düzensiz kesik ; ahşap/diğer: damar boyunca gerilmiş afin uzay
function uzayKur(p, h, a, z, g, dm, o, kat = 1) {
  if (a.hucreler) { const K = a.egri || (() => [0, 0, 0]), T = (x) => { const b = K(x); return [x[0] + b[0] * kat, x[1] + b[1] * kat, x[2] + b[2] * kat]; }; return { T, TT: (y) => { let q = y; for (let i = 0; i < 14; i++) { const b = K(q); q = [y[0] - b[0] * kat, y[1] - b[1] * kat, y[2] - b[2] * kat]; } return q; }, egri: true }; }
  if ((p.tur === 'cam' || p.tur === 'seramik') && a.adet >= 4) {
    const hv = yuzeyHavuz(h, z, 1500), y = (q) => Math.abs((q[1] - h.mn[1]) / (h.mx[1] - h.mn[1] || 1) - 0.6), d = a.darbe ? hv.reduce((u, v) => uz2(v, a.darbe) < uz2(u, a.darbe) ? v : u) : secUzak(hv, 10, z).sort((u, v) => y(u) - y(v))[1];
    const d0 = [d[0] + d.n[0] * h.L * 0.004, d[1] + d.n[1] * h.L * 0.004, d[2] + d.n[2] * h.L * 0.004], al = 1 - (1 - (a.isinsal ?? 0.3)) * kat, R = h.L * 0.6, f = (x, us) => { const q = ck(x, d0), r = Math.hypot(...q) || 1e-12, k = Math.pow(r / R, us - 1); return [q[0] * k, q[1] * k, q[2] * k]; };
    return { T: (x) => f(x, al), TT: (q) => { const r = Math.hypot(...q) || 1e-12, k = Math.pow(r / R, 1 / al - 1); return [q[0] * k + d0[0], q[1] * k + d0[1], q[2] * k + d0[2]]; }, egri: true };
  }
  const A = (x) => { const q = [x[0] - o[0], x[1] - o[1], x[2] - o[2]], s = nk(q, dm) * (1 / g - 1); return [q[0] + dm[0] * s, q[1] + dm[1] * s, q[2] + dm[2] * s]; }, AT = (q) => { const s = nk(q, dm) * (g - 1); return [q[0] + dm[0] * s + o[0], q[1] + dm[1] * s + o[1], q[2] + dm[2] * s + o[2]]; };
  const pr = (a.puruz ?? { tas: 0.13, toprak: 0.12, celik: 0.13 }[p.tur] ?? 0) * kat; if (!pr || a.adet < 2) return { T: A, TT: AT };
  const c = p.hucre, tb = Math.floor(z() * 1e6), lam = c * 0.7, gen = c * pr, G = (q, e) => gurultu(q[0] / lam, q[1] / lam, q[2] / lam, tb + e * 77), B = (q) => [gen * G(q, 0), gen * G(q, 1), gen * G(q, 2)];
  return { T: (x) => { const q = A(x), b = B(q); return [q[0] + b[0], q[1] + b[1], q[2] + b[2]]; }, TT: (y) => { let q = y; for (let i = 0; i < 12; i++) { const b = B(q); q = [y[0] - b[0], y[1] - b[1], y[2] - b[2]]; } return AT(q); }, egri: true };
}
function gurultu(x, y, z, t) { // değer gürültüsü, -1..1
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (f) => f * f * (3 - 2 * f), u = s(x - i), v = s(y - j), w = s(z - k), H = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683) ^ Math.imul(t, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; }, l = (a, b, f) => a + (b - a) * f;
  return l(l(l(H(i, j, k), H(i + 1, j, k), u), l(H(i, j + 1, k), H(i + 1, j + 1, k), u), v), l(l(H(i, j, k + 1), H(i + 1, j, k + 1), u), l(H(i, j + 1, k + 1), H(i + 1, j + 1, k + 1), u), v), w);
}

function tohumUret(h, p, z, a, T) {
  const adet = Math.max(1, Math.round(a.adet)), kume = Math.max(1, a.kume | 0), n = Math.min(900, adet * kume); let S;
  if ((p.tur === 'cam' || p.tur === 'seramik') && adet >= 4) S = secUzak(yuzeyHavuz(h, z, Math.max(3000, n * 40)), n, z, 10, T);
  else if (p.tur === 'kumas') { // en uzun iki eksende ızgara
    const en = ck(h.mx, h.mn), s = [0, 1, 2].sort((x, y) => en[y] - en[x]), nu = Math.max(1, Math.round(Math.sqrt(n * en[s[0]] / (en[s[1]] || 1)))), nv = Math.max(1, Math.round(n / nu)), hv = yuzeyHavuz(h, z, 4000); S = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = h.mn[s[0]] + (i + 0.5 + (z() - 0.5) * 0.5) / nu * en[s[0]], v = h.mn[s[1]] + (j + 0.5 + (z() - 0.5) * 0.5) / nv * en[s[1]]; let e = null, m = 1e30; for (const q of hv) { const d = (q[s[0]] - u) ** 2 + (q[s[1]] - v) ** 2; if (d < m) { m = d; e = q; } } if (!S.includes(e)) S.push(e); }
  } else S = secUzak(h.kapali ? hacimHavuz(h, z, n * 24) : yuzeyHavuz(h, z, n * 24), n, z, p.tur === 'tas' ? 5 : 9, T);
  // alt hücreleri kırıklara topla: ağırlıklı en yakın (taşta birkaç küçük kopuk)
  const SQ = S.map(T); let G;
  if (kume > 1 && S.length > adet) { const M = secUzak(SQ, adet, z, 12), w = M.map((_, i) => p.tur === 'tas' || p.tur === 'toprak' ? (i % 3 === 2 ? z.ara(0.35, 0.6) : z.ara(0.9, 1.35)) : z.ara(0.8, 1.2)); G = SQ.map(q => { let e = 0, m = 1e30; M.forEach((s, i) => { const d = uz2(s, q) / (w[i] * w[i]); if (d < m) { m = d; e = i; } }); return e; }); } else G = S.map((_, i) => i);
  return { SQ, G };
}

// Köşe tekilleştirme (öznitelik eşitliği)
function tekille(o, D) {
  const n = o.konum.length / 3, m = new Map(), y = new Int32Array(n).fill(-1), F = []; const L = o.L || 1;
  for (const i of D) { if (y[i] >= 0) continue; const an = o.id[i] + '|' + o.parcaNo[i] + '|' + o.ic[i] + '|' + Math.round(o.normal[i * 3] * 4000) + ',' + Math.round(o.normal[i * 3 + 1] * 4000) + ',' + Math.round(o.normal[i * 3 + 2] * 4000) + '|' + Math.round(o.uv[i * 2] / L * 5e5) + ',' + Math.round(o.uv[i * 2 + 1] / L * 5e5) + '|' + ((Math.round(o.renkK[i * 3] * 200) * 400 + Math.round(o.renkK[i * 3 + 1] * 200)) * 400 + Math.round(o.renkK[i * 3 + 2] * 200)); let k = m.get(an); if (k === undefined) { k = F.length; m.set(an, k); F.push(i); } y[i] = k; }
  const al = (a, b, T) => { const r = new T(F.length * b); for (let i = 0; i < F.length; i++) for (let k = 0; k < b; k++) r[i * b + k] = a[F[i] * b + k]; return r; };
  return { konum: al(o.konum, 3, Float64Array), normal: al(o.normal, 3, Float32Array), uv: al(o.uv, 2, Float32Array), ao: al(o.ao, 1, Float32Array), renkK: al(o.renkK, 3, Float32Array), ic: al(o.ic, 1, Uint8Array), parcaNo: al(o.parcaNo, 1, Uint32Array), id: al(o.id, 1, Uint32Array), dizin: Uint32Array.from(D, i => y[i]) };
}

// yapi.bol + ek köşe kanalları (ao, renkK): bol uv'yi doğrusal taşıdığı için ek kanallar uv yerine konup ikişer ikişer bölünür
export function bolEk(p, e) {
  const q = bol(p, e), n = p.konum.length / 3; if (q.konum.length === p.konum.length) return q; const gec = (al) => { const U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = al(i, 0); U[i * 2 + 1] = al(i, 1); } return bol({ ...p, uv: U }, e).uv; };
  if (p.ao) { const y = gec((i, k) => k ? 0 : p.ao[i]); q.ao = Float32Array.from({ length: y.length / 2 }, (_, i) => y[i * 2]); }
  if (p.renkK) { const a = gec((i, k) => p.renkK[i * 3 + k]), b = gec((i, k) => k ? 0 : p.renkK[i * 3 + 2]); q.renkK = new Float32Array(a.length / 2 * 3); for (let i = 0; i < a.length / 2; i++) { q.renkK[i * 3] = a[i * 2]; q.renkK[i * 3 + 1] = a[i * 2 + 1]; q.renkK[i * 3 + 2] = b[i * 2]; } } return q;
}
// Eğri kesme uzayı kaba ağda katlanabilir; açık parça çıkarsa bükülme azaltılıp yeniden kırılır (son basamak düz hücre: her zaman kapalı).
export function kir(p0, z = zarYap(1), sec = {}) {
  let r; for (const kat of [1, 0.5, 0.2, 0]) { r = kirBir(p0, z, sec, kat); if (!r.kapali || !r.egri) break; const L = r.kiriklar.map(() => []); for (let t = 0; t < r.dizin.length; t += 3) L[r.parcaNo[r.dizin[t]]].push(r.dizin[t], r.dizin[t + 1], r.dizin[t + 2]); const top = r.kiriklar.reduce((s, k) => s + k.alan, 0) / r.kiriklar.length; if (!L.some(q => { const x = hacimAlan(r.konum, q); return x.acik * x.alan > 1.5e-3 * Math.max(x.alan, top * 0.3) || x.hacim < 0; })) break; SAYAC.yeniden++; } return r;
}
function kirBir(p0, z, sec, kat) {
  const v = VARSAYILAN[p0.tur] || VARSAYILAN.tas; p0 = { ...p0 }; const a = p0.kir === false ? { ...v, adet: 1 } : { ...v, ...p0.kir, ...sec }; if (a.bilesen) return bilesenKir(p0, z); let p = p0; if (a.bol && !p.bolundu) p = { ...bolEk(p, a.bol), bolundu: true };
  let h = hazirla(p); if (h.alan < 1e-14) a.adet = 1;
  if (a.adet > 1) { // eğri kesik için yüzeyi hücre boyuna göre böl (sonra disSade geri toplar)
    const c = p.hucre = Math.max(Math.cbrt((h.kapali ? h.hacim : 0) / a.adet), Math.sqrt(h.alan / 2 / a.adet)), pr = a.puruz ?? (p.tur === 'tas' || p.tur === 'toprak' || p.tur === 'celik'); let e = 0; if (p.tur === 'cam' || p.tur === 'seramik') e = Math.sqrt(h.alan / a.adet) * 0.4; else if (pr) e = c * 0.42; if (p.tur === 'celik') e = Math.max(e, a.bol || 0);
    if (e) { e = Math.max(e, Math.sqrt(h.alan / (a.enBol || 9000) * 2.3)); const hc = p.hucre; p = { ...bolEk({ ...p, konum: Float32Array.from(h.K), normal: h.N, dizin: h.D }, e), hucre: hc }; h = hazirla(p); }
  } const { K, N, U, D, id } = h;
  const g = a.uzat || 1, dm = br(p.damar || [1, 0, 0]), o = [(h.mn[0] + h.mx[0]) / 2, (h.mn[1] + h.mx[1]) / 2, (h.mn[2] + h.mx[2]) / 2];
  const uzay = uzayKur(p, h, a, z, g, dm, o, kat), T = uzay.T, TT = uzay.TT; // kesme uzayı ve tersi
  const cK = [], cN = [], cU = [], cA = [], cI = [], cP = [], cD = [], cC = []; const W = new Kaynak(h.L * 2e-6), cW = []; // çıktı (indekssiz)
  const it = (x, y, zz, n0, n1, n2, u0, u1, ao, ic, pn, c0 = 1, c1 = 1, c2 = 1) => { cC.push(c0, c1, c2); const w = W.ver(x, y, zz); cW.push(w); cK.push(W.X[w * 3], W.X[w * 3 + 1], W.X[w * 3 + 2]); const l = Math.hypot(n0, n1, n2) || 1; cN.push(n0 / l, n1 / l, n2 / l); cU.push(u0, u1); cA.push(ao); cI.push(ic); cP.push(pn); return cW.length - 1; };
  let S = [[0, 0, 0]], G = [0], Wg = null; if (a.hucreler) { S = a.hucreler.S; G = a.hucreler.G || S.map((_, i) => i); Wg = a.hucreler.W || S.map(() => 0); } else if (a.adet > 1) { const r = tohumUret(h, p, z, a, T); S = r.SQ; G = r.G; } const tek = S.length < 2;
  // özgün köşeler önce kaynağa girsin: konumlar birebir korunur
  for (let i = 0; i < h.n; i++) W.ver(K[i * 3], K[i * 3 + 1], K[i * 3 + 2]);
  const n = h.n, Q = new Float64Array(n * 3); const qn = [1e30, 1e30, 1e30], qx = [-1e30, -1e30, -1e30]; for (let i = 0; i < n; i++) { const q = T([K[i * 3], K[i * 3 + 1], K[i * 3 + 2]]); for (let k = 0; k < 3; k++) { Q[i * 3 + k] = q[k]; qn[k] = Math.min(qn[k], q[k]); qx[k] = Math.max(qx[k], q[k]); } }
  const kom = tek ? [[]] : Wg ? voronoiGuc(S, Wg, qn, qx) : voronoi(S, qn, qx), yak = Wg ? (k, o) => uz2(S[k], o) - Wg[k] : (k, o) => uz2(S[k], o), damga = new Int32Array(S.length).fill(-1), hucre = []; // hucre: çıktı üçgeni -> alt hücre
  const ek = (P, a0, b0, c0, ic, hc) => { const i0 = P.length; for (let k = 1; k + 1 < i0; k++) { const x = P[0], y = P[k], w = P[k + 1]; if (cW[x] === cW[y] || cW[y] === cW[w] || cW[x] === cW[w]) continue; cD.push(x, y, w); hucre.push(hc); } };
  let son = 0, disIc = -1; const ao = (i) => h.A ? h.A[i] : 1;
  for (let t = 0; t < D.length; t += 3) {
    const i = [D[t], D[t + 1], D[t + 2]], X = i.map(q => [Q[q * 3], Q[q * 3 + 1], Q[q * 3 + 2]]), ob = [0, 1, 2].map(k => (X[0][k] + X[1][k] + X[2][k]) / 3);
    let e = son, m = yak(son, ob); for (let s = 0; s < S.length; s++) { const d = yak(s, ob); if (d < m) { m = d; e = s; } } son = e; const kuy = [e]; damga[e] = t;
    while (kuy.length) {
      const hc = kuy.pop(); let P = [[...X[0], 1, 0, 0], [...X[1], 0, 1, 0], [...X[2], 0, 0, 1]]; const kes = [];
      for (const k of kom[hc]) { const f = k.f, P2 = kesDuzlem(P, f.N[0] * k.y, f.N[1] * k.y, f.N[2] * k.y, f.c * k.y); if (P2 !== P) { kes.push(k.j); P = P2; if (P.length < 3) break; } }
      if (P.length < 3) continue; for (const j of kes) if (damga[j] !== t) { damga[j] = t; kuy.push(j); }
      const V = P.map(q => { const w = [q[3], q[4], q[5]], r = new Array(12).fill(0); for (let k = 0; k < 3; k++) { const c = i[k]; for (let l = 0; l < 3; l++) { r[l] += w[k] * K[c * 3 + l]; r[3 + l] += w[k] * N[c * 3 + l]; } r[6] += w[k] * U[c * 2]; r[7] += w[k] * U[c * 2 + 1]; r[8] += w[k] * ao(c); for (let l = 0; l < 3; l++) r[9 + l] += w[k] * (h.C ? h.C[c * 3 + l] : 1); } return it(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], 0, hc, r[9], r[10], r[11]); }); ek(V, 0, 0, 0, 0, hc);
    }
  }
  if (p.icF) { const A = [], B = [], hA = [], hB = []; for (let t = 0; t < cD.length; t += 3) { const u = [cD[t], cD[t + 1], cD[t + 2]], ic = p.icF([0, 1, 2].map(k => (cK[u[0] * 3 + k] + cK[u[1] * 3 + k] + cK[u[2] * 3 + k]) / 3), [cN[u[0] * 3], cN[u[0] * 3 + 1], cN[u[0] * 3 + 2]]); (ic ? B : A).push(...u); (ic ? hB : hA).push(hucre[t / 3]); if (ic) for (const i of u) { cI[i] = 1; cA[i] = 1; } } cD.length = 0; hucre.length = 0; for (const i of A) cD.push(i); disIc = cD.length; for (const i of B) cD.push(i); for (const i of hA) hucre.push(i); for (const i of hB) hucre.push(i); } // yuva yüzleri: yalnız parçalanınca görünür
  const disT = disIc < 0 ? cD.length : disIc; const kut = { d: new Float64Array(n), eps: h.L * 1e-7, acik: 0 };
  // --- kapaklar ---
  if (h.kapali && !tek) {
    const uKay = [z(), z()];
    for (let i = 0; i < S.length; i++) for (const { f, y } of kom[i]) {
      if (y < 0 || G[f.i] === G[f.j]) continue; const uc = kesit(Q, K, D, id, h.nId, f, kut); if (!uc) continue;
      const F = f.P.map(q => { const r = ck(q, f.m); return [nk(r, f.t), nk(r, f.b)]; }); let s = 0; for (let k = 0; k < F.length; k++) { const q = F[k], w = F[(k + 1) % F.length]; s += q[0] * w[1] - q[1] * w[0]; } if (s < 0) F.reverse();
      const kes = []; for (const u of uc) { let P = u; for (let k = 0; k < F.length && P.length > 2; k++) { const q = F[k], w = F[(k + 1) % F.length], nx = w[1] - q[1], ny = -(w[0] - q[0]); P = kesDuzlem2(P, nx, ny, nx * q[0] + ny * q[1]); } if (P.length > 2) kes.push(P); }
      if (!kes.length) continue; const kose = F.map(q => TT([f.m[0] + f.t[0] * q[0] + f.b[0] * q[1], f.m[1] + f.t[1] * q[0] + f.b[1] * q[1], f.m[2] + f.t[2] * q[0] + f.b[2] * q[1]])), ke = h.L * 1e-7; // hücre köşeleri: üç kapağın ortak noktası, tek yerden hesaplanır
      if (uzay.egri) for (const P of kes) for (let k = 0; k < P.length; k++) for (let l = 0; l < F.length; l++) if (Math.abs(P[k][0] - F[l][0]) < ke && Math.abs(P[k][1] - F[l][1]) < ke) P[k] = [P[k][0], P[k][1], ...kose[l]];
      const cg = cokgenBirlestir(kes, h.L, F).map(P => P.map(q => [q[2], q[3], q[4]]));
      let np = [0, 0, 0]; for (const R of cg) for (let k = 1; k + 1 < R.length; k++) { const q = cp(ck(R[k], R[0]), ck(R[k + 1], R[0])); np = [np[0] + q[0], np[1] + q[1], np[2] + q[2]]; } if (Math.hypot(...np) < 1e-16 * h.L * h.L) continue; np = br(np); // (t,b,nb) sağ el: 2B saat yönü tersi = i'den j'ye bakan yüz
      let tu = ck(dm, [np[0] * nk(dm, np), np[1] * nk(dm, np), np[2] * nk(dm, np)]); tu = Math.hypot(...tu) < 0.15 ? br(cp(np, Math.abs(np[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])) : br(tu); const tv = cp(np, tu);
      for (const R of cg) {
        const uvs = R.map(r => [nk(r, tu) + uKay[0], nk(r, tv) + uKay[1]]);
        ek(R.map((r, k) => it(r[0], r[1], r[2], np[0], np[1], np[2], uvs[k][0], uvs[k][1], 1, 1, f.i)), 0, 0, 0, 1, f.i);
        ek(R.map((r, k) => it(r[0], r[1], r[2], -np[0], -np[1], -np[2], uvs[k][0], uvs[k][1], 1, 1, f.j)).reverse(), 0, 0, 0, 1, f.j);
      }
    }
  }
  // --- bağlı bileşenler: aynı kırıkta kopuk adalar ayrı parça olur ---
  const TS = cD.length / 3, no = new Int32Array(TS), ust = []; const bul = (x) => { while (ust[x] !== x) x = ust[x] = ust[ust[x]]; return x; };
  if (tek) no.fill(0); else { const dg = new Map(), wn = W.n; const kim = (w, gr) => { const an = gr * wn + w; let x = dg.get(an); if (x === undefined) { x = ust.length; ust.push(x); dg.set(an, x); } return x; }; for (let t = 0; t < TS; t++) { const gr = G[hucre[t]], x = bul(kim(cW[cD[t * 3]], gr)), y = bul(kim(cW[cD[t * 3 + 1]], gr)), w = bul(kim(cW[cD[t * 3 + 2]], gr)); ust[y] = x; ust[bul(w)] = x; no[t] = x; } const ad = new Map(); for (let t = 0; t < TS; t++) { const r = bul(no[t]); let q = ad.get(r); if (q === undefined) ad.set(r, q = ad.size); no[t] = q; } }
  for (let t = 0; t < TS; t++) for (let k = 0; k < 3; k++) cP[cD[t * 3 + k]] = no[t];
  // (indekssiz köşe her çokgende ayrı; numara ataması çakışmaz)
  let r = tekille({ konum: cK, normal: cN, uv: cU, ao: cA, renkK: cC, ic: cI, parcaNo: cP, id: cW, L: h.L }, cD); r = { ...p, ...r, egri: !!uzay.egri && kat > 0, disSay: disT, kapali: h.kapali, acikKenar: h.acikKenar, acikHalka: kut.acik, L: h.L };
  r.icMalzeme = IC[p.tur] && !(p.icMalzeme) ? IC[p.tur] : p.icMalzeme || p.malzeme; r.icRenk = p.icRenk || (p.tur === 'seramik' ? [0.86, 0.84, 0.8] : p.tur === 'ahsap' ? p.renk.map(x => 0.35 + 0.65 * Math.min(1, x)) : p.renk);
  if (!tek && p.tur !== 'celik' && p.tur !== 'kumas') disSade(r, Math.max(3e-4, a.disHata || 0)); kirikOzet(r, z, p, dm); return r;
}
// Kakma: parça zaten ayrı katı taşlardan oluşur. Kesmeden, her bileşene bir kırık numarası verir; gizli yüzler kapak olur.
function bilesenKir(p, z) {
  const h = hazirla(p), { K, N, U, D, id } = h, kim = p.kir.bilesen; // kim(üçgen ortası, normal) -> taşın anahtarı (köşeleri değen taşlar ağdan ayırt edilemez)
  const o = { konum: [], normal: [], uv: [], ao: [], renkK: [], ic: [], parcaNo: [], id: [], L: h.L }, dis = [], ic_ = [], ad = new Map();
  for (let t = 0; t < D.length; t += 3) { const c = [D[t], D[t + 1], D[t + 2]], m = [0, 1, 2].map(k => (K[c[0] * 3 + k] + K[c[1] * 3 + k] + K[c[2] * 3 + k]) / 3), nn = [N[c[0] * 3], N[c[0] * 3 + 1], N[c[0] * 3 + 2]], r = kim(m, nn); let no = ad.get(r); if (no === undefined) ad.set(r, no = ad.size); const ic = p.icF && p.icF(m, nn) ? 1 : 0;
    for (const i of c) { (ic ? ic_ : dis).push(o.id.length); for (let k = 0; k < 3; k++) { o.konum.push(K[i * 3 + k]); o.normal.push(N[i * 3 + k]); o.renkK.push(h.C ? h.C[i * 3 + k] : 1); } o.uv.push(U[i * 2], U[i * 2 + 1]); o.ao.push(ic ? 1 : (h.A ? h.A[i] : 1) * (p.aoKat ?? 1)); o.ic.push(ic); o.parcaNo.push(no); o.id.push(id[i]); } }
  const r = { ...p, ...tekille(o, dis.concat(ic_)), egri: false, disSay: dis.length, kapali: h.kapali, acikKenar: h.acikKenar, acikHalka: 0, L: h.L, icMalzeme: p.icMalzeme || IC[p.tur] || p.malzeme, icRenk: p.icRenk || p.renk }; kirikOzet(r, z, p, br(p.damar || [1, 0, 0])); return r;
}
// Gereksiz üçgenleri siler. Dış yüzey tek ağ olarak sadeleşir: kırık sınırındaki çift köşeler iki yanda birlikte kayar, dikiş açılmaz.
// hata: parça boyuna oran; dizinin yalnız dış bölümü değişir.
export function disSade(r, hata = 3e-4) {
  const { L } = r, n = r.parcaNo.length, X = Float32Array.from(r.konum, x => x / L), A = new Float32Array(n * 9); for (let i = 0; i < n; i++) { A.set(r.normal.subarray(i * 3, i * 3 + 3), i * 9); A[i * 9 + 3] = r.uv[i * 2] / L; A[i * 9 + 4] = r.uv[i * 2 + 1] / L; A[i * 9 + 5] = r.ao[i]; for (let k = 0; k < 3; k++) A[i * 9 + 6 + k] = r.renkK[i * 3 + k]; }
  const [C] = MS.simplifyWithAttributes(r.dizin.slice(0, r.disSay), X, 3, A, 9, [0.15, 0.15, 0.15, 0.6, 0.6, 0.03, 0.02, 0.02, 0.02], null, 0, hata, ['ErrorAbsolute']);
  const D = new Uint32Array(C.length + r.dizin.length - r.disSay); D.set(C); D.set(r.dizin.subarray(r.disSay), C.length); r.dizin = D; r.disSay = C.length;
}
function kesDuzlem2(P, nx, ny, c) { const n = P.length, d = new Array(n); let ic = 0; for (let i = 0; i < n; i++) { d[i] = P[i][0] * nx + P[i][1] * ny - c; if (d[i] <= 0) ic++; } if (ic === n) return P; if (!ic) return []; const r = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = d[i], b = d[j]; if (a <= 0) r.push(P[i]); if ((a <= 0) !== (b <= 0)) { const t = a / (a - b); r.push(P[i].map((x, k) => x + (P[j][k] - x) * t)); } } return r; }

// Kırık başına ağırlık merkezi, uzun eksen (alan ağırlıklı PCA), boy, hacim, rastgeleler
export function kirikOzet(r, z, p, dm) {
  const { konum: K, dizin: D, parcaNo: P } = r; let n = 0; for (let i = 0; i < P.length; i++) if (P[i] >= n) n = P[i] + 1;
  const B = Array.from({ length: n }, () => ({ h: 0, a: 0, m: [0, 0, 0], hm: [0, 0, 0], c: [0, 0, 0, 0, 0, 0], r0: null }));
  for (let t = 0; t < D.length; t += 3) { const b = B[P[D[t]]], x = [0, 1, 2].map(k => [K[D[t + k] * 3], K[D[t + k] * 3 + 1], K[D[t + k] * 3 + 2]]); if (!b.r0) b.r0 = x[0]; const u = ck(x[0], b.r0), v = ck(x[1], b.r0), w = ck(x[2], b.r0), h = nk(u, cp(v, w)) / 6, al = Math.hypot(...cp(ck(x[1], x[0]), ck(x[2], x[0]))) / 2; b.h += h; b.a += al; for (let k = 0; k < 3; k++) { b.hm[k] += h * (u[k] + v[k] + w[k]) / 4; b.m[k] += al * (u[k] + v[k] + w[k]) / 3; } }
  for (const b of B) { b.o = b.m.map((x, k) => x / (b.a || 1) + (b.r0 ? b.r0[k] : 0)); b.kutu = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; }
  for (let t = 0; t < D.length; t += 3) { const b = B[P[D[t]]], x = [0, 1, 2].map(k => [K[D[t + k] * 3] - b.o[0], K[D[t + k] * 3 + 1] - b.o[1], K[D[t + k] * 3 + 2] - b.o[2]]), al = Math.hypot(...cp(ck(x[1], x[0]), ck(x[2], x[0]))) / 6; for (const q of x) { b.c[0] += al * q[0] * q[0]; b.c[1] += al * q[1] * q[1]; b.c[2] += al * q[2] * q[2]; b.c[3] += al * q[0] * q[1]; b.c[4] += al * q[0] * q[2]; b.c[5] += al * q[1] * q[2]; for (let k = 0; k < 3; k++) { b.kutu[k] = Math.min(b.kutu[k], q[k]); b.kutu[k + 3] = Math.max(b.kutu[k + 3], q[k]); } } }
  r.kiriklar = B.map(b => {
    let e = [dm[0] + 0.013, dm[1] + 0.021, dm[2] + 0.017]; const c = b.c; for (let k = 0; k < 40; k++) e = br([c[0] * e[0] + c[3] * e[1] + c[4] * e[2], c[3] * e[0] + c[1] * e[1] + c[5] * e[2], c[4] * e[0] + c[5] * e[1] + c[2] * e[2]]);
    if (p.tur === 'ahsap' && Math.abs(nk(e, dm)) > 0.6) e = [...dm]; if (nk(e, dm) < 0) e = e.map(x => -x);
    let m = b.o; if (r.kapali && b.h > 1e-15) { const q = b.hm.map((x, k) => x / b.h + b.r0[k]); if (q.every((x, k) => x - b.o[k] >= b.kutu[k] && x - b.o[k] <= b.kutu[k + 3])) m = q; }
    return { merkez: m, eksen: e, boy: Math.hypot(b.kutu[3] - b.kutu[0], b.kutu[4] - b.kutu[1], b.kutu[5] - b.kutu[2]), hacim: b.h, alan: b.a, rast: [z(), z()] };
  }); const vr = p.kir && p.kir.veri; if (vr) r.kiriklar.forEach((k, i) => Object.assign(k, vr(k, i))); return r;
}

export function denetle(p, r) {
  const h = hazirla(p), d = hacimAlan(r.konum, r.dizin), dis = hacimAlan(r.konum, r.dizin, 0, r.disSay), m = r.kiriklar.length, L = Array.from({ length: m }, () => []); let ters = 0;
  for (let t = 0; t < r.dizin.length; t += 3) { L[r.parcaNo[r.dizin[t]]].push(r.dizin[t], r.dizin[t + 1], r.dizin[t + 2]); const a = r.dizin[t] * 3, b = r.dizin[t + 1] * 3, c = r.dizin[t + 2] * 3, K = r.konum, f = cp([K[b] - K[a], K[b + 1] - K[a + 1], K[b + 2] - K[a + 2]], [K[c] - K[a], K[c + 1] - K[a + 1], K[c + 2] - K[a + 2]]); const l = Math.hypot(...f), s = f[0] * r.normal[a] + f[1] * r.normal[a + 1] + f[2] * r.normal[a + 2]; if (l > 1e-9 * r.L * r.L && s < -0.2 * l) ters++; }
  let acik = 0, eksi = 0, top = 0; if (h.kapali) for (const q of L) { const x = hacimAlan(r.konum, q); top += x.hacim; if (x.acik > 2e-3) acik++; if (x.hacim < -1e-9 * h.hacim) eksi++; }
  return { kapali: h.kapali, parca: m, ucgen: r.dizin.length / 3, dis: r.disSay / 3, hacimHata: h.kapali ? Math.abs(top - h.hacim) / h.hacim : 0, alanHata: Math.abs(dis.alan - h.alan) / h.alan, acikParca: acik, eksiHacim: eksi, tersUcgen: ters, acikHalka: r.acikHalka };
}
