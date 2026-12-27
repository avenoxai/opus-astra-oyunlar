// Dönel cam eşyayı kırıklara böler: (açı, kesit boyu) düzleminde Voronoi; her kırık dış yüz + iç yüz + kırılma yüzü.
// Bütün kırıklar bir araya gelince bardağın kendisi olur (geri sarma için). Saf JS.
import { zar } from '../cekirdek/mat.js';

// P: profilPisir çıktısı (ya da C.profil('bardak')). vurus: {aci, y} darbe yeri; oraya yakın kırıklar küçük.
// Dönen: { konum, normal, kenar(0 yüz,1 kırılma yüzü), merkez(3n), no(n), dizin, kiriklar:[{merkez, yaricap, hacim, ilk, adet}] }
export function kirikUret(P, { adet = 60, tohum = 5, vurus = { aci: 0, y: P.yuk * .55 }, aralik = .0035, kalin = .0017 } = {}) {
  const z = zar(tohum), E = P.egri, A = P.agizI, rO = P.rEnBuyuk * .86, W = 2 * Math.PI * rO;
  const kes = (E) => { const s = [0]; for (let i = 1; i < E.length; i++) s.push(s[i - 1] + Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1])); const L = s[s.length - 1]; return { L, al: (u) => { const h = Math.min(1, Math.max(0, u)) * L; let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= h) a = m; else b = m; } const t = (h - s[a]) / (s[b] - s[a] || 1); return E[a].map((x, k) => x + (E[b][k] - x) * t); } }; };
  const dis = kes(E.slice(0, A + 1)), ic = kes(E.slice(A).reverse()), H = dis.L; // u=0 eksen, u=1 ağız
  let vs = 0, en = 9; for (let i = 0; i <= 60; i++) { const e = dis.al(i / 60), m = Math.abs(e[1] - vurus.y) + (i < 14 ? 1 : 0); if (m < en) { en = m; vs = i / 60 * H; } }
  const vx = ((vurus.aci / (2 * Math.PI)) % 1 + 1) % 1 * W, S = [];
  // darbenin çevresinde örümcek ağı: ışınsal ve halkasal kırıklar; arkada seyrek, iri parçalar
  const kol = 8, hal = Math.max(3, Math.round(adet * .42 / kol)); for (let h = 0; h < hal; h++) for (let k = 0; k < kol; k++) { const r = .0055 * 1.62 ** (h + (z() - .5) * .55), a = (k + (z() - .5) * .62) / kol * 6.2832 + .3, y = vs + Math.sin(a) * r * 1.15; if (y < H * .10 || y > H * .985 || S.length >= adet) continue; S.push([((vx + Math.cos(a) * r) % W + W) % W, y]); }
  while (S.length < adet) { let en = null, eu = -1; for (let d = 0; d < 5; d++) { const q = [z() * W, H * (.04 + .95 * z())]; let u = 1e9; for (const o of S) { let x = Math.abs(o[0] - q[0]); x = Math.min(x, W - x); u = Math.min(u, Math.hypot(x, o[1] - q[1])); } if (u > eu) { eu = u; en = q; } } S.push(en); }
  const nokta = (x, s, yuz) => { let e = (yuz ? ic : dis).al(s / H); if (yuz) { const o = dis.al(s / H), u = Math.hypot(e[0] - o[0], e[1] - o[1]), t = Math.min(1, kalin / (u || 1)); e = [o[0] + (e[0] - o[0]) * t, o[1] + (e[1] - o[1]) * t, e[2], e[3]]; } const a = x / rO, c = Math.cos(a), n = Math.sin(a); return [e[0] * c, e[1], e[0] * n, e[2] * c, e[3], e[2] * n]; };
  const K = [], N = [], KE = [], ME = [], NO = [], KL = [], D = [], kiriklar = [];
  S.forEach((o, no) => {
    let C = [[o[0] - W / 2, 0], [o[0] + W / 2, 0], [o[0] + W / 2, H], [o[0] - W / 2, H]];
    for (let j = 0; j < S.length; j++) for (const k of [-W, 0, W]) { if (j === no && !k) continue; const q = [S[j][0] + k, S[j][1]], nx = q[0] - o[0], ny = q[1] - o[1], d = (q[0] * q[0] + q[1] * q[1] - o[0] * o[0] - o[1] * o[1]) / 2, Y = [];
      for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], fa = a[0] * nx + a[1] * ny - d, fb = b[0] * nx + b[1] * ny - d; if (fa <= 0) Y.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); Y.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } C = Y; if (C.length < 3) break; }
    if (C.length < 3) return;
    // kenarları böl + çentikle, merkezden halkalarla doldur
    const B = []; C.forEach((a, i) => { const b = C[(i + 1) % C.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / aralik)); for (let k = 0; k < n; k++) B.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
    const m = B.length, mx = C.reduce((s, c) => s + c[0], 0) / C.length, my = C.reduce((s, c) => s + c[1], 0) / C.length, R = Math.max(...B.map(b => Math.hypot(b[0] - mx, b[1] - my))), halka = Math.max(1, Math.ceil(R / aralik / 1.2)), ilk = K.length / 3, dilk = D.length;
    const ekle = (p, ke, kl = 0) => { KL.push(kl); K.push(p[0], p[1], p[2]); N.push(p[3], p[4], p[5]); KE.push(ke); NO.push(no); return K.length / 3 - 1; };
    for (const yuz of [0, 1]) { const mer = ekle(nokta(mx, my, yuz), 0); let on = null; for (let h = 1; h <= halka; h++) { const t = h / halka, sat = B.map(b => ekle(nokta(mx + (b[0] - mx) * t, my + (b[1] - my) * t, yuz), 0)); for (let i = 0; i < m; i++) { const j = (i + 1) % m; const u = on ? [[on[i], sat[i], sat[j]], [on[i], sat[j], on[j]]] : [[mer, sat[i], sat[j]]]; for (const [a, b, c] of u) yuz ? D.push(a, b, c) : D.push(a, c, b); } on = sat; } }
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, a = nokta(...B[i], 0), b = nokta(...B[j], 0), c = nokta(...B[i], 1), d = nokta(...B[j], 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); const q = [a, b, c, d].map((p, k) => ekle([p[0], p[1], p[2], ...n], 1, k >> 1)); D.push(q[0], q[1], q[2], q[1], q[3], q[2]); }
    const son = K.length / 3, c = [0, 0, 0]; for (let i = ilk; i < son; i++) for (let k = 0; k < 3; k++) c[k] += K[i * 3 + k] / (son - ilk); let yr = 0; for (let i = ilk; i < son; i++) { yr = Math.max(yr, Math.hypot(K[i * 3] - c[0], K[i * 3 + 1] - c[1], K[i * 3 + 2] - c[2])); ME.push(...c); }
    kiriklar.push({ merkez: c, yaricap: yr, ilk: dilk, adet: D.length - dilk });
  });
  return { konum: new Float32Array(K), normal: new Float32Array(N), kenar: new Float32Array(KE), kal: new Float32Array(KL), /* kırılma yüzünde dış(0)-iç(1) */ merkez: new Float32Array(ME), no: new Float32Array(NO), dizin: new Uint32Array(D), kiriklar, S, W, H, rO, dis, vur: [vx, vs] };
}

// Çatlak dokusu: aynı Voronoi'nin (açı, yükseklik) haritası. r: en yakın kenara uzaklık (0..4 mm), g: darbe yerinden uzaklık (0..1), b: kenar rastgelesi. K: kirikUret çıktısı
export function catlakPisir(P, K, w = 384, h = 216) {
  const { S, W, H, dis, vur } = K, o = new Uint8Array(w * h * 4), n = S.length, X = S.map(s => s[0]), Y = S.map(s => s[1]), sY = new Float32Array(h), sar = (d) => d - W * Math.round(d / W); let enU = 0;
  { let i = 60; for (let j = 0; j < h; j++) { const y = j / (h - 1) * P.yuk; while (i < 800 && dis.al(i / 800)[1] < y) i++; sY[j] = i / 800 * H; } }
  const B = 12, L = new Int32Array(24), uz = new Float64Array(n), sr = Array.from({ length: n }, (_, k) => k); // öbek başına en yakın 24 aday
  for (let J = 0; J < h; J += B) for (let I = 0; I < w; I += B) { const mx = (I + B / 2) / w * W, ms = sY[Math.min(h - 1, J + B / 2)]; for (let k = 0; k < n; k++) { const dx = sar(X[k] - mx), dy = Y[k] - ms; uz[k] = dx * dx + dy * dy; } sr.sort((a, b) => uz[a] - uz[b]); const nl = Math.min(n, 24); for (let k = 0; k < nl; k++) L[k] = sr[k];
    for (let j = J; j < Math.min(h, J + B); j++) for (let i = I; i < Math.min(w, I + B); i++) { const x = i / w * W, s = sY[j]; let e = 1e9, a = 0; for (let q = 0; q < nl; q++) { const k = L[q], dx = sar(X[k] - x), dy = Y[k] - s, m = dx * dx + dy * dy; if (m < e) { e = m; a = k; } }
      const ax = sar(X[a] - x), ay = Y[a] - s; let en = 1e9, c = 0; for (let q = 0; q < nl; q++) { const k = L[q]; if (k === a) continue; const bx = sar(X[k] - x), by = Y[k] - s, ux = bx - ax, uy = by - ay, l = Math.sqrt(ux * ux + uy * uy) || 1e-6, m = ((bx * bx + by * by) - e) / (2 * l); if (m < en) { en = m; c = k; } }
      const vx = sar(vur[0] - x), vy = vur[1] - s, u = Math.sqrt(vx * vx + vy * vy), q = (j * w + i) * 4; o[q] = Math.min(255, en / .004 * 255); o[q + 1] = Math.min(255, u / .095 * 255); o[q + 2] = ((Math.min(a, c) * 0.618034 + Math.max(a, c) * 0.381) % 1) * 255; o[q + 3] = 255; if (u > enU) enU = u; } }
  return { w, h, veri: o, enU };
}
