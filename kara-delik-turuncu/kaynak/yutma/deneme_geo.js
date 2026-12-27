// Deneme için eşya ve parçalama: cam torna (Voronoi kabuk), ahşap kıymık, taş dışbükey Voronoi, çelik boru.
import { zar, topla, cikar, carp, ekle, nokta, capraz, birim, boy } from '../cekirdek/mat.js';
import { boru, bol, torna } from '../esya/yapi.mjs';
// Köşe düzeni: p3 n3 c3 e3 z4 r3 m1 = 20 kayan
export class Yapi {
  constructor(tur) { this.tur = tur; this.v = []; this.min = [1e9, 1e9, 1e9]; this.max = [-1e9, -1e9, -1e9]; }
  kose(p, n, c, e, z, r, m) { this.v.push(...p, ...n, ...c, ...e, ...z, ...r, m); for (let k = 0; k < 3; k++) { this.min[k] = Math.min(this.min[k], p[k]); this.max[k] = Math.max(this.max[k], p[k]); } }
  uc(P, N, c, e, z, r, m) { for (let k = 0; k < 3; k++) this.kose(P[k], N[k], c, e, z, r, m); }
}
const kirp2 = (A, n, d) => { const o = []; for (let i = 0; i < A.length; i++) { const a = A[i], b = A[(i + 1) % A.length], x = a[0] * n[0] + a[1] * n[1] - d, y = b[0] * n[0] + b[1] * n[1] - d; if (x <= 0) o.push(a); if ((x < 0 && y > 0) || (x > 0 && y < 0)) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
// Cam: profil [[r,y],...] dış yüzey, et kalınlığı h. Parçalar (açı, boy) düzleminde Voronoi.
export function camKabuk(profil, h, adet, tohum, tur = 0, mz = [0, 1]) {
  const Y = new Yapi(tur), R = zar(tohum), L = [0]; for (let i = 1; i < profil.length; i++) L.push(L[i - 1] + Math.hypot(profil[i][0] - profil[i - 1][0], profil[i][1] - profil[i - 1][1]));
  const H = L[L.length - 1], ro = Math.max(...profil.map(a => a[0])), C = 2 * Math.PI * ro;
  const prof = (s) => { s = Math.min(H, Math.max(0, s)); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = profil[i - 1], b = profil[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx * t, a[1] + dy * t, dy / l, -dx / l]; };
  const nor = (s) => { const a = prof(s - H * 0.02), b = prof(s + H * 0.02), x = a[2] + b[2], y = a[3] + b[3], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const nk = (u, s, ic) => { const f = u / ro, [r, y] = prof(s), [nr, ny] = nor(s), rr = Math.max(0, r - nr * ic), yy = y - ny * ic; return [[rr * Math.cos(f), yy, rr * Math.sin(f)], [nr * Math.cos(f), ny, nr * Math.sin(f)]]; };
  const S = []; for (let i = 0; i < adet; i++) S.push([R() * C, H * Math.pow(R(), 0.9)]);
  S.forEach((s, i) => {
    let A = [[s[0] - C * 0.32, 0], [s[0] + C * 0.32, 0], [s[0] + C * 0.32, H], [s[0] - C * 0.32, H]];
    S.forEach((q, j) => { for (const k of [-C, 0, C]) { if (i === j && !k) continue; const b = [q[0] + k, q[1]], n = [b[0] - s[0], b[1] - s[1]]; A = kirp2(A, n, (b[0] * b[0] + b[1] * b[1] - s[0] * s[0] - s[1] * s[1]) / 2); } });
    if (A.length < 3) return; const K = []; const en = H / 26; A.forEach((a, m) => { const b = A[(m + 1) % A.length], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / en)); for (let t = 0; t < n; t++) K.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); });
    const o = [K.reduce((x, a) => x + a[0], 0) / K.length, K.reduce((x, a) => x + a[1], 0) / K.length], c = nk(o[0], o[1], h / 2)[0], z = [R(), R(), R(), R()], e = birim(cikar(nk(K[0][0], K[0][1], h / 2)[0], c)), r = [1, 1, 1];
    const hal = 3, nokt = (f, m) => { const a = K[m % K.length]; return [o[0] + (a[0] - o[0]) * f, o[1] + (a[1] - o[1]) * f]; };
    for (let m = 0; m < K.length; m++) for (let g = 0; g < hal; g++) for (const [ic, yon] of [[0, 1], [h, -1]]) {
      const q = [nokt(g / hal, m), nokt((g + 1) / hal, m), nokt((g + 1) / hal, m + 1), nokt(g / hal, m + 1)].map(a => nk(a[0], a[1], ic)).map(([p, n]) => [p, carp(n, yon)]);
      const uc = (a, b, d) => { if (yon > 0) [b, d] = [d, b]; Y.uc([q[a][0], q[b][0], q[d][0]], [q[a][1], q[b][1], q[d][1]], c, e, z, r, mz[0]); }; uc(0, 1, 2); if (g) uc(0, 2, 3);
    }
    for (let m = 0; m < K.length; m++) { const a = K[m], b = K[(m + 1) % K.length], q = [nk(a[0], a[1], 0)[0], nk(b[0], b[1], 0)[0], nk(b[0], b[1], h)[0], nk(a[0], a[1], h)[0]], n = birim(capraz(cikar(q[1], q[0]), cikar(q[3], q[0]))), dis = (a[1] > H * 0.995 && b[1] > H * 0.995) ? mz[0] : mz[1]; const nn = nokta(n, cikar(q[0], c)) < 0 ? carp(n, -1) : n; Y.uc([q[0], q[1], q[2]], [nn, nn, nn], c, e, z, r, dis); Y.uc([q[0], q[2], q[3]], [nn, nn, nn], c, e, z, r, dis); }
  });
  return Y;
}
// Ahşap: eğik eksenli çıta (a->b), kesit w x d; lif boyunca kıymıklara ayrılır. Kırık ağızları ortak ve dişli.
export function ahsapCita(Y, a, b, w, d, yanIp, R, nw, nd, nl, renk) {
  const e = birim(cikar(b, a)), L = boy(cikar(b, a)), x = birim(capraz(yanIp, e)), y = capraz(e, x), cz = (n, W) => { const o = [-W / 2]; for (let i = 1; i < n; i++) o.push(-W / 2 + W * (i + R.ara(-0.28, 0.28)) / n); o.push(W / 2); return o; };
  const X = cz(nw, w), Z = cz(nd, d), nok = (i, j, t) => topla(topla(topla(a, carp(e, t)), carp(x, X[i])), carp(y, Z[j]));
  for (let i = 0; i < nw; i++) for (let j = 0; j < nd; j++) {
    const kes = [[0, 0, 0, 0]]; const n = Math.max(1, nl + R.tam(-1, 1)); for (let k = 1; k < n; k++) { const t = L * (k + R.ara(-0.35, 0.35)) / n; kes.push([0, 1, 2, 3].map(() => t + R.ara(-1, 1) * L / n * 0.42)); } kes.push([L, L, L, L]);
    for (let k = 0; k < n; k++) {
      const A = kes[k], B = kes[k + 1], z = [R(), R(), R(), R()], IJ = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], bolum = Math.max(2, Math.ceil(L / n / (w * 0.5 + 0.02))), P = (m, t) => nok(...IJ[m], A[m] + (B[m] - A[m]) * t);
      let c = [0, 0, 0]; for (let m = 0; m < 4; m++) c = topla(c, topla(P(m, 0), P(m, 1))); c = carp(c, 1 / 8); const ton = 0.88 + 0.24 * R(), r = renk.map(v => v * (0.96 + 0.08 * ton));
      const nn = [carp(y, -1), x, y, carp(x, -1)], dis = [j === 0, i === nw - 1, j === nd - 1, i === 0];
      for (let m = 0; m < 4; m++) for (let g = 0; g < bolum; g++) { const m2 = (m + 1) % 4, q = [P(m, g / bolum), P(m2, g / bolum), P(m2, (g + 1) / bolum), P(m, (g + 1) / bolum)], N = nn[m], mm = dis[m] ? 2 : 3, C = nokta(capraz(cikar(q[1], q[0]), cikar(q[2], q[0])), N) > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; Y.uc(C.slice(0, 3).map(v => q[v]), [N, N, N], c, e, z, r, mm); Y.uc(C.slice(3).map(v => q[v]), [N, N, N], c, e, z, r, mm); }
      for (const [t, yon, uc] of [[0, -1, k === 0], [1, 1, k === n - 1]]) { const q = [0, 1, 2, 3].map(m => P(m, t)); for (const I of [[0, 1, 2], [0, 2, 3]]) { const s = I.map(v => q[v]); let N = birim(capraz(cikar(s[1], s[0]), cikar(s[2], s[0]))); if (nokta(N, e) * yon < 0) { N = carp(N, -1); s.reverse(); } Y.uc(s, [N, N, N], c, e, z, r, uc ? 2 : 3); } }
    }
  }
}
export function sandalye(tohum) {
  const Y = new Yapi(1), R = zar(tohum), r = [0.40, 0.185, 0.075], u = [0, 0, 1];
  for (const [x, z] of [[-1, 1], [1, 1]]) ahsapCita(Y, [x * 0.205, 0, z * 0.2], [x * 0.185, 0.44, z * 0.18], 0.038, 0.038, u, R, 2, 2, 3, r);
  for (const x of [-1, 1]) { ahsapCita(Y, [x * 0.2, 0, -0.23], [x * 0.18, 0.46, -0.185], 0.036, 0.04, u, R, 2, 2, 3, r); ahsapCita(Y, [x * 0.18, 0.46, -0.185], [x * 0.175, 0.92, -0.265], 0.034, 0.036, u, R, 2, 2, 3, r); }
  for (let i = 0; i < 5; i++) ahsapCita(Y, [-0.21, 0.452, -0.17 + i * 0.09], [0.21, 0.452, -0.17 + i * 0.09], 0.082, 0.024, [0, 1, 0], R, 4, 2, 3, r); // oturak tahtaları
  for (const y of [0.62, 0.74, 0.86]) ahsapCita(Y, [-0.17, y, -0.212 - (y - 0.46) * 0.17], [0.17, y, -0.212 - (y - 0.46) * 0.17], 0.065, 0.018, [0, 0, 1], R, 3, 1, 3, r);
  for (const z of [-0.2, 0.185]) ahsapCita(Y, [-0.18, 0.2, z], [0.18, 0.2, z], 0.028, 0.02, u, R, 2, 1, 3, r);
  for (const x of [-1, 1]) { ahsapCita(Y, [x * 0.19, 0.15, -0.2], [x * 0.19, 0.15, 0.185], 0.028, 0.02, [0, 1, 0], R, 2, 1, 3, r); ahsapCita(Y, [x * 0.18, 0.415, -0.18], [x * 0.18, 0.415, 0.18], 0.045, 0.022, [1, 0, 0], R, 2, 1, 3, r); }
  return Y;
}
// Taş: dışbükey gövde Voronoi ile bloklara. Yüz = {n, d, P, dis, sil}
function kirp3(F, n, d) {
  const o = [], kes = []; for (const f of F) { const Q = [], P = f.P; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], x = nokta(a, n) - d, y = nokta(b, n) - d; if (x <= 1e-9) Q.push(a); if ((x < -1e-9 && y > 1e-9) || (x > 1e-9 && y < -1e-9)) { const t = x / (x - y), q = ekle(a, cikar(b, a), t); Q.push(q); kes.push(q); } else if (Math.abs(x) <= 1e-9) kes.push(a); } if (Q.length > 2) o.push({ ...f, P: Q }); }
  if (kes.length > 2) { const m = carp(kes.reduce(topla, [0, 0, 0]), 1 / kes.length), t = birim(capraz(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), b = capraz(n, t); const S = kes.map(p => [Math.atan2(nokta(cikar(p, m), b), nokta(cikar(p, m), t)), p]).sort((a, b) => a[0] - b[0]).map(a => a[1]).filter((p, i, A) => boy(cikar(p, A[(i + 1) % A.length])) > 1e-6); if (S.length > 2) o.push({ n, P: S, dis: 0 }); }
  return o;
}
export function tasGovde(Y, r0, r1, y0, y1, adet, R, renk, kare = 0) {
  const N = kare ? 4 : 40, P = (i, y, r) => { const f = (i + (kare ? 0.5 : 0)) / N * Math.PI * 2; return [Math.cos(f) * r, y, Math.sin(f) * r]; }, G = [], ustN = [0, 1, 0]; const k = kare ? Math.SQRT2 : 1;
  G.push({ n: ustN, dis: 1, P: Array.from({ length: N }, (_, i) => P(N - 1 - i, y1, r1 * k)) }, { n: [0, -1, 0], dis: 1, P: Array.from({ length: N }, (_, i) => P(i, y0, r0 * k)) });
  for (let i = 0; i < N; i++) { const q = [P(i, y0, r0 * k), P(i, y1, r1 * k), P(i + 1, y1, r1 * k), P(i + 1, y0, r0 * k)]; G.push({ n: birim(capraz(cikar(q[1], q[0]), cikar(q[2], q[0]))), dis: kare ? 1 : 2, P: q }); }
  const S = Array.from({ length: adet }, () => { const f = R() * 6.283, q = Math.sqrt(R()) * r0 * 0.95; return [Math.cos(f) * q, R.ara(y0, y1), Math.sin(f) * q]; });
  S.forEach((s, i) => {
    let F = G; S.forEach((q, j) => { if (i !== j && F.length) { const n = birim(cikar(q, s)); F = kirp3(F, n, nokta(n, carp(topla(q, s), 0.5))); } }); if (F.length < 4) return;
    let c = [0, 0, 0], m = 0; for (const f of F) for (const p of f.P) { c = topla(c, p); m++; } c = carp(c, 1 / m); const z = [R(), R(), R(), R()], e = birim([R() - 0.5, R() - 0.5, R() - 0.5]);
    for (const f of F) { const o = carp(f.P.reduce(topla, [0, 0, 0]), 1 / f.P.length); for (let k2 = 0; k2 < f.P.length; k2++) { const T = [o, f.P[k2], f.P[(k2 + 1) % f.P.length]], nn = nokta(capraz(cikar(T[1], T[0]), cikar(T[2], T[0])), f.n) < 0; if (nn) T.reverse(); Y.uc(T, T.map(p => f.dis === 2 ? birim([p[0], (r0 - r1) / (y1 - y0) * r0, p[2]]) : f.n), c, e, z, renk, f.dis ? 4 : 5); } }
  });
}
export function sutun(tohum) { const Y = new Yapi(2), R = zar(tohum), r = [0.62, 0.58, 0.51]; tasGovde(Y, 0.21, 0.21, 0, 0.13, 10, R, r, 1); tasGovde(Y, 0.175, 0.165, 0.13, 0.19, 7, R, r); tasGovde(Y, 0.145, 0.122, 0.19, 0.93, 34, R, r); tasGovde(Y, 0.15, 0.17, 0.93, 0.99, 7, R, r); tasGovde(Y, 0.2, 0.2, 0.99, 1.08, 9, R, r, 1); return Y; }
// Çelik: boru parçaları; e boru ekseni boyunca değişir (köşe başına), c eksen üstünde.
function boruEkle(Y, yol, r, o, R) {
  const p = bol(boru(yol, r, o), o.enUzun ?? 0.03), z = [R(), R(), R(), R()], K = p.konum, N = p.normal; const s = []; // eksen: yolun sık örneklenmesi
  const cr = (t) => { const n = yol.length, u = (o.kapali ? t * n : t * (n - 1)), i = Math.min(Math.floor(u), o.kapali ? n - 1 : n - 2), f = u - i, g = (k) => o.kapali ? yol[(k + n) % n] : yol[Math.max(0, Math.min(n - 1, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
  const M = 160; for (let i = 0; i <= M; i++) s.push(cr(i / M)); const tg = s.map((_, i) => birim(cikar(s[Math.min(M, i + 1)], s[Math.max(0, i - 1)])));
  const at = (q) => { let b = 0, d = 1e9; for (let i = 0; i <= M; i++) { const k = (q[0] - s[i][0]) ** 2 + (q[1] - s[i][1]) ** 2 + (q[2] - s[i][2]) ** 2; if (k < d) { d = k; b = i; } } return b; };
  const D = p.dizin; for (let t = 0; t < D.length; t++) { const i = D[t], q = [K[i * 3], K[i * 3 + 1], K[i * 3 + 2]], b = at(q); Y.kose(q, [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], s[b], tg[b], z, [0.60, 0.59, 0.57], 6); }
}
export function celikTabure(tohum) {
  const Y = new Yapi(3), R = zar(tohum), cem = (r, y, n = 12) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, y, Math.sin(i / n * 6.2832) * r]);
  boruEkle(Y, cem(0.19, 0.66), 0.014, { kapali: true, dilim: 10, bolum: 90 }, R); boruEkle(Y, cem(0.12, 0.665), 0.008, { kapali: true, dilim: 8, bolum: 60 }, R); boruEkle(Y, cem(0.225, 0.25), 0.010, { kapali: true, dilim: 8, bolum: 90 }, R);
  for (let i = 0; i < 4; i++) { const f = i * Math.PI / 2 + 0.5, c = Math.cos(f), s = Math.sin(f); boruEkle(Y, [[c * 0.27, 0.012, s * 0.27], [c * 0.245, 0.14, s * 0.245], [c * 0.21, 0.4, s * 0.21], [c * 0.185, 0.62, s * 0.185], [c * 0.13, 0.672, s * 0.13], [c * 0.02, 0.672, s * 0.02]], 0.0125, { dilim: 10, bolum: 60 }, R); }
  return Y;
}
// Kaşık: eksen +x, sap yassı, çanak oyuk
export function kasik(L, tohum) {
  const Y = new Yapi(3), R = zar(tohum), z = [R(), R(), R(), R()], nl = 90, nk = 20, P = (i, j) => { const t = i / nl, f = j / nk * Math.PI * 2, ca = Math.max(0, 1 - ((t - 0.86) / 0.142) ** 2), w = L * (0.022 + 0.022 * Math.max(0, 1 - t / 0.25) ** 0.8 * Math.min(1, t * 30) + 0.13 * Math.sqrt(ca) * (t > 0.7 ? 1 : 0)) * Math.min(1, Math.sqrt(t * 60), Math.sqrt((1.0005 - t) * 60)), h = L * 0.011 * Math.min(1, Math.sqrt(t * 60), Math.sqrt((1.0005 - t) * 60)), u = Math.cos(f), v = Math.sin(f); const oy = -L * 0.065 * ca * (1 - u * u) * (t > 0.7 ? 1 : 0) + L * 0.05 * Math.sin(t * 2.6); return [(t - 0.5) * L, oy + v * h * (1 - 0.5 * ca) + L * 0.03, u * w * 0.5]; };
  const V = []; for (let i = 0; i <= nl; i++) { V.push([]); for (let j = 0; j <= nk; j++) V[i].push(P(i, j)); }
  const N = (i, j) => { const a = V[Math.min(nl, i + 1)][j], b = V[Math.max(0, i - 1)][j], c = V[i][(j + 1) % nk], d = V[i][(j - 1 + nk) % nk]; return birim(capraz(cikar(a, b), cikar(c, d))); };
  const ko = (i, j) => { const y = carp(V[i].slice(0, nk).reduce(topla, [0, 0, 0]), 1 / nk); return [V[i][j], N(i, j), y, [1, 0, 0], z, [0.66, 0.64, 0.6], 6]; };
  for (let i = 0; i < nl; i++) for (let j = 0; j < nk; j++) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) Y.kose(...ko(i + a, j + b));
  return Y;
}

// Bardaktaki çay: kapalı dönel gövde, ekseni düşey
export function cayGovde(profil, tohum) {
  const Y = new Yapi(6), p = bol(torna(profil, { dilim: 28 }), 0.006), z = [0.3, 0.6, 0.2, 0.8]; for (const i of p.dizin) { const q = [p.konum[i * 3], p.konum[i * 3 + 1], p.konum[i * 3 + 2]]; Y.kose(q, [p.normal[i * 3], p.normal[i * 3 + 1], p.normal[i * 3 + 2]], [0, q[1], 0], [0, 1, 0], z, [1, 1, 1], 9); } return Y;
}
// Kareli peçete: hafif kırışık ızgara
export function pecete(L, tohum) {
  const Y = new Yapi(5), n = 56, f = (i, j) => { const x = (i / n - 0.5) * L, z = (j / n - 0.5) * L; return [x, 0.0015 + L * 0.018 * (1 + Math.sin(x / L * 9 + z / L * 5)) * (0.5 + 0.5 * Math.sin(z / L * 7 - 1)), z]; };
  const N = (i, j) => birim(capraz(cikar(f(i, j + 1), f(i, j - 1)), cikar(f(i + 1, j), f(i - 1, j)))); const k = (i, j) => Y.kose(f(i, j), N(i, j), [0, 0, 0], [1, 0, 0], [0.5, 0.5, 0.5, 0.5], [1, 1, 1], 8);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) k(i + a, j + b); return Y;
}
// Çınar yaprakları: her yaprak tek parça, beş dilimli
export function yapraklar(adet, W, D, b, tohum) {
  const Y = new Yapi(7), R = zar(tohum); for (let a = 0; a < adet; a++) {
    const o = [R.ara(-W, W), 0.002 + b * 0.12, R.ara(-D, D)], f = R() * 6.28, s = b * R.ara(0.7, 1.1), z = [R(), R(), R(), R()], r = R() < 0.5 ? [0.62, 0.26, 0.05] : [0.55, 0.36, 0.08], kv = R.ara(0.15, 0.5), e = [Math.cos(f), 0, Math.sin(f)], m = 40, h = 4;
    const nk = (i, j) => { const t = i / m * 6.2832, q = j / h * s * 0.5 * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(t * 2.5)), 0.7)) * (1 + 0.05 * Math.sin(t * 23)), x = Math.cos(t + f) * q, zz = Math.sin(t + f) * q; return [o[0] + x, o[1] + kv * (q * q / s) * (1 + 0.6 * Math.sin(t * 5)) - b * 0.05, o[2] + zz]; };
    const N = (i, j) => { const q = nk(i, j), n = birim([-(q[0] - o[0]) * kv * 3 / s, 1, -(q[2] - o[2]) * kv * 3 / s]); return n; };
    for (let i = 0; i < m; i++) for (let j = 0; j < h; j++) for (const [x, y] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) Y.kose(nk(i + x, j + y), N(i + x, j + y), o, e, z, r, 10);
  } return Y;
}
