// Simit: iki kollu burgu halka, dış çap 13.4 cm, yüzlerce susam. uret({isirik:true}) ısırılmış.
import { sar, birlestir, zar, ny, oturt, dsil, dkutu, fbm, gur, kr, yum, sinir, AY } from './ortak.mjs';
const TAU = Math.PI * 2, RH = 0.0545, BUR = 7; // burgu: tur başına 5 yarım dönüş -> iki kol
const KAB = [1, 0.86, 0.66], KOYU = [0.70, 0.48, 0.30], ACIK = [1, 0.94, 0.80], ICI = [0.74, 0.60, 0.40];
// kesit: iki yuvarlağın birleşimi (yumuşak), burguyla döner
const kr_ = 0.0108;
function yaricap(th, f) { const a = f - th * BUR; const d = 0.0046 * (1 + 0.25 * Math.sin(th * 2 + 1)), k = kr_ * (1 + 0.07 * Math.sin(th * 3 + 0.5)); const c = Math.abs(Math.cos(a)), s2 = 1 - c * c; const q = d * c + Math.sqrt(Math.max(0, k * k - d * d * s2)); return q; }
function yuz(th, f, ek = 0) { let r = yaricap(th, f); const c = Math.cos(f), s = Math.sin(f); const B = RH * (1 + 0.035 * Math.sin(th + 0.8) + 0.018 * Math.sin(3 * th)); let x = B + c * r, y = s * r; const taban = -0.0092; if (y < taban) y = taban + (y - taban) * 0.12; const p = [Math.cos(th) * x, y, Math.sin(th) * x]; const g = 0.0009 * fbm(p[0] * 70, p[1] * 70, p[2] * 70, 3) + 0.0003 * gur(p[0] * 600, p[1] * 600, p[2] * 600); const e = g + ek; p[0] += Math.cos(th) * c * e; p[2] += Math.sin(th) * c * e; p[1] += s * e; return p; }
function pisme(th, f, p) { const a = f - th * BUR, vadi = 1 - Math.abs(Math.cos(a)); const ust = Math.sin(f) * 0.5 + 0.5; const leke = fbm(p[0] * 60 + 9, p[1] * 60, p[2] * 60, 3) * 0.5 + 0.5; let c = kr(KAB, KOYU, sinir(ust * 0.75 * leke * 1.3 + 0.05, 0, 1)); c = kr(c, ACIK, sinir(vadi ** 5 * 0.85 + (1 - ust) * 0.12 * leke, 0, 1)); if (p[1] < -0.0087) c = kr(c, KOYU, 0.4); return c; }
export function uret({ isirik = false } = {}) {
  const z = zar(isirik ? 77 : 11), nt = ny(isirik ? 120 : 144), nf = ny(28, 12), a0 = isirik ? 0.55 : 0, a1 = isirik ? TAU - 0.62 : TAU, P = [];
  // ısırık yüzeyi: diş izli çanak; kesit noktasına göre açı kayması
  const diz = (f, r, uc) => { const x = Math.cos(f) * r, y = Math.sin(f) * r; return uc * (0.10 + 0.13 * Math.exp(-((y - 0.004) ** 2) / 0.00012)) * (1 - 0.6 * (x / 0.018)) + 0.028 * Math.abs(Math.sin(x * 420 + 0.6)) * uc + 0.02 * gur(x * 300, y * 300, uc * 5); };
  const H = [], TH = []; for (let i = 0; i < nt + (isirik ? 1 : 0); i++) { const h = [], T = []; for (let j = 0; j < nf; j++) { const f = j / nf * TAU, t = i / nt; let th = a0 + (a1 - a0) * t; if (isirik) { const r = yaricap(th, f); th += Math.max(0, 1 - t * 14) * (diz(f, r, 1) - 0.1) * 1 - Math.max(0, 1 - (1 - t) * 14) * (diz(f, r, 1.1) - 0.1); } h.push(yuz(th, f)); T.push([th, f]); } H.push(h); TH.push(T); }
  const g = sar(H, { malzeme: 'simit', tur: 'toprak', renk: [1, 1, 1], puruz: 0.42, metal: 0, kir: { adet: 15, kume: 3 }, kapaliV: !isirik, kirisAci: 90 });
  // yumuşak pişme rengi: sar köşeleri konumla eşler, renk konumdan bulunur
  const har = new Map(); H.forEach((h, i) => h.forEach((p, j) => har.set(p.map(x => Math.fround(x)).join(), pisme(...TH[i][j], p)))); g.renkK = new Float32Array(g.konum.length); for (let i = 0; i < g.konum.length; i += 3) g.renkK.set(har.get([g.konum[i], g.konum[i + 1], g.konum[i + 2]].join()) || KAB, i);
  P.push(g);
  if (isirik) for (const uc of [0, 1]) { // ekmek içi
    const k0 = H[uc ? H.length - 1 : 0], c = [0, 1, 2].map(k => k0.reduce((s, p) => s + p[k], 0) / nf), n = 9, th = uc ? a1 : a0, ic = [-Math.sin(th), 0, Math.cos(th)], HH = []; // ic: +açı yönü
    for (let i = 0; i <= n; i++) { const s = 1 - i / n; HH.push(k0.map((p) => { const q = p.map((x, k) => c[k] + (x - c[k]) * s); const m = (1 - s ** 4) * (0.0022 * fbm(q[0] * 260, q[1] * 260, q[2] * 260 + uc * 9, 3) + 0.0012) * (uc ? -1 : 1) + 0; return q.map((x, k) => x + ic[k] * m); })); }
    const cc = HH[n].reduce((s, p) => s.map((x, k) => x + p[k] / nf), [0, 0, 0]); HH[n] = HH[n].map(() => cc);
    P.push(sar(HH, { malzeme: 'duz', puruz: 0.85, metal: 0, tur: 'toprak', kir: { adet: 12 }, ters: !!uc === false, kirisAci: 95, renkF: (i, j, p) => { const k = 0.82 + 0.3 * gur(p[0] * 380, p[1] * 380, p[2] * 380); return i < 1 ? kr(ICI, KAB, 0.6) : ICI.map((x, q) => x * k ** (1 + q * 0.4)); } }));
  }
  // susamlar: damla biçimli tanecik; üstte sık, altta seyrek
  const adet = Math.round((isirik ? 860 : 1050) * AY.kalite), T = []; const bir = [[1.25, 0, 0]]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; bir.push([0.15, 0.52 * Math.cos(a), Math.sin(a)]); } bir.push([-1, 0, 0]);
  const Dz = []; for (let i = 0; i < 5; i++) { const b = 1 + i, c = 1 + (i + 1) % 5; Dz.push(0, b, c, 6, c, b); }
  const sK = [], sN = [], sU = [], sD = [], sR = []; let kon = 0, den = 0;
  while (kon < adet && den++ < adet * 9) {
    const hi = Math.min(nt - 1, Math.floor(z.ara(isirik ? 0.03 : 0, isirik ? 0.97 : 1) * nt)), hj = Math.floor(z() * nf), [th, f] = TH[hi][hj], s = Math.sin(f); if (z() > 0.25 + 0.75 * yum(-0.5, 0.4, s)) continue; if (gur(Math.cos(th) * 4 + 3, Math.sin(th) * 4, f * 1.2) < z.ara(-0.75, -0.1)) continue; if (s < -0.75) continue;
    if (T[hi * nf + hj]) continue; T[hi * nf + hj] = 1; const e = 0.004, p = H[hi][hj], p1 = yuz(th + e * 6, f), p2 = yuz(th, f + e * 40), u = p1.map((x, k) => x - p[k]), v = p2.map((x, k) => x - p[k]); let N = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]; let l = Math.hypot(...N); N = N.map(x => x / l); const dis = [Math.cos(th) * Math.cos(f), s, Math.sin(th) * Math.cos(f)]; if (N[0] * dis[0] + N[1] * dis[1] + N[2] * dis[2] < 0) N = N.map(x => -x);
    N = N.map(x => x + z.ara(-0.22, 0.22)); l = Math.hypot(...N); N = N.map(x => x / l); let A = [z.ara(-1, 1), z.ara(-1, 1), z.ara(-1, 1)]; const d = A[0] * N[0] + A[1] * N[1] + A[2] * N[2]; A = A.map((x, k) => x - N[k] * d); l = Math.hypot(...A); A = A.map(x => x / l); const B = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]];
    const by = z.ara(0.00135, 0.00175), en = by * z.ara(0.56, 0.66), ka = 0.00062, koy = z() ** 2, ren = kr([0.95, 0.74, 0.42], [0.62, 0.34, 0.12], koy * (0.35 + 0.65 * yum(0, 1, s))); const t0 = sK.length / 3;
    for (const [x, y, w] of bir) { sK.push(...[0, 1, 2].map(k => p[k] + (x === -1 ? 0 : N[k] * (ka * 0.55 + y / 0.52 * ka) + A[k] * (x + 1) * by + B[k] * w * en))); let n = [0, 1, 2].map(k => N[k] * y * 2.6 + A[k] * x * 0.55 + B[k] * w * 0.9); const q = Math.hypot(...n) || 1; sN.push(...n.map(x => x / q)); sU.push(x * by + kon * 0.0131, w * en); sR.push(...ren); }
    for (const i of Dz) sD.push(t0 + i); kon++;
  }
  P.push({ malzeme: isirik ? 'duz' : 'simit', puruz: 0.38, metal: 0, renk: [1, 1, 1], renkK: new Float32Array(sR), tur: 'toprak', damar: [1, 0, 0], kati: true, kir: { adet: 1 }, konum: new Float32Array(sK), normal: new Float32Array(sN), uv: new Float32Array(sU), dizin: new Uint32Array(sD) });
  for (const t of [P[P.length - 1]]) { const { konum: K, normal: N, dizin: D } = t; for (let i = 0; i < D.length; i += 3) { const [a, b, c] = [D[i] * 3, D[i + 1] * 3, D[i + 2] * 3], u = [0, 1, 2].map(k => K[b + k] - K[a + k]), v = [0, 1, 2].map(k => K[c + k] - K[a + k]); const d = (u[1] * v[2] - u[2] * v[1]) * (N[a] + N[b] + N[c]) + (u[2] * v[0] - u[0] * v[2]) * (N[a + 1] + N[b + 1] + N[c + 1]) + (u[0] * v[1] - u[1] * v[0]) * (N[a + 2] + N[b + 2] + N[c + 2]); if (d < 0) { const x = D[i + 1]; D[i + 1] = D[i + 2]; D[i + 2] = x; } } }
  if (!isirik) { const t = P.pop(); P[0] = { ...birlestir([P[0], t]), malzeme: 'simit', puruz: 0.42, kir: { adet: 15, kume: 3 } }; } // susam hamurun lokmasıyla birlikte kopar
  const S = oturt(P, !isirik); const c = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; if (isirik && (a < 0.5 || a > TAU - 0.5)) continue; c.push(dkutu([Math.cos(a) * RH, 0.0115, Math.sin(a) * RH], [0.0135, 0.0115, 0.021], [0, Math.sin(-a / 2), 0, Math.cos(-a / 2)])); }
  return { ad: isirik ? 'simit_isirik' : 'simit', parcalar: S, kutle: isirik ? 0.075 : 0.1, carpisma: c };
}
