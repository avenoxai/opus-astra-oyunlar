// Ay örgüsü: jeodezik kürenin ikizinden düzensiz hücreler. Bütünken kusursuz küre; koparken her hücre kalın bir kaya parçası.
// Köşe: konum (Ay yarıçapı birimi), hücre no, [kenar 0..1, levha kenarı, tür (0 yüz, 1 kırık)]. Hücre bilgisi dokuda.
import { zar } from '../cekirdek/mat.js';
const bir = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, car = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kar = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function ikosa(sv) {
  const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(bir);
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < sv; s++) { const o = new Map(), or = (a, b) => { const k = Math.min(a, b) * 1e6 + Math.max(a, b); let i = o.get(k); if (i === undefined) { i = V.length; V.push(bir(kar(V[a], V[b], 0.5))); o.set(k, i); } return i; }, N = []; for (const [a, b, c] of F) { const x = or(a, b), y = or(b, c), z = or(c, a); N.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); } F = N; }
  return { V, F };
}
// katlar: [{ seviye, ust, alt, levha (0: hücre başına), kat }]
export function ayOrgu(katlar, tohum = 11) {
  const z = zar(tohum), K = [], H = [], E = [], D = [], hucre = []; let nk = 0;
  const kose = (p, h, e, l, t) => { K.push(p[0], p[1], p[2]); H.push(h); E.push(Math.round(e * 255), Math.round(l * 255), t * 255, 0); return nk++; };
  for (const { seviye, ust, alt, levha, kat } of katlar) {
    const { V, F } = ikosa(seviye), n = V.length, a = Math.sqrt(4 * Math.PI / n), taban = hucre.length;
    const J = V.map(v => bir([0, 1, 2].map(k => v[k] + (z() - 0.5) * a * 0.62)));                      // hücre merkezleri
    const C = F.map(f => bir([0, 1, 2].map(k => (J[f[0]][k] + J[f[1]][k] + J[f[2]][k]) / 3 + (z() - 0.5) * a * 0.10))); // köşeler
    const kom = V.map(() => []); F.forEach((f, i) => { for (let k = 0; k < 3; k++) kom[f[k]].push([i, f[(k + 1) % 3], f[(k + 2) % 3]]); });
    // levhalar: ağırlıklı en yakın tohum (iri ve ufak plakalar bir arada)
    const T = Array.from({ length: levha || 0 }, () => { const y = 1 - 2 * z(), q = Math.sqrt(1 - y * y), f = z() * 6.2832; return { p: [q * Math.cos(f), y, q * Math.sin(f)], w: 0.55 + 1.1 * z() * z(), z: z() }; });
    const L = J.map((p, i) => { if (!levha) return i; let e = 0, d = 1e9; for (let k = 0; k < T.length; k++) { const u = Math.sqrt(Math.max(0, 2 - 2 * nok(p, T[k].p))) / T[k].w; if (u < d) { d = u; e = k; } } return e; });
    const LM = T.map(t => ({ p: [0, 0, 0], z: t.z })); if (levha) J.forEach((p, i) => { for (let k = 0; k < 3; k++) LM[L[i]].p[k] += p[k]; });
    J.forEach((p, i) => { const h = z(), m = levha ? bir(LM[L[i]].p) : p; hucre.push([...p, h, ...m, levha ? LM[L[i]].z : h, kat, ust, alt, z()]); });
    const KN = new Map(), kenar = (fa, fb) => { // iki hücrenin paylaştığı kırık çizgi: ikisi de aynı noktaları okur
      const t = fa < fb, x = t ? fa : fb, y = t ? fb : fa, k = x * 1e6 + y; let s = KN.get(k); if (!s) { const A = C[x], B = C[y], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d), yn = bir(car(A, d)); s = [0.3 + z() * 0.1, 0.62 + z() * 0.12].map(u => { const s2 = (z() - 0.5) * 0.42 * l; return bir([0, 1, 2].map(q => A[q] + d[q] * u + yn[q] * s2)); }); KN.set(k, s); } return t ? s : [s[1], s[0]]; };
    for (let i = 0; i < n; i++) {
      // çevredeki üçgenleri sırala
      const Q = kom[i].slice(), sira = [Q[0]]; while (sira.length < Q.length) { const s = sira[sira.length - 1][2], q = Q.find(x => x[1] === s); if (!q) break; sira.push(q); }
      const no = taban + i, m = J[i], pts = []; sira.forEach((q, k) => { const r = sira[(k + 1) % sira.length], j = q[2], lv = levha ? (L[i] !== L[j] ? 1 : 0) : 1; const q0 = sira[(k + sira.length - 1) % sira.length], lv0 = levha ? (L[i] !== L[q0[2]] ? 1 : 0) : 1; const [a1, a2] = kenar(q[0], r[0]); pts.push([C[q[0]], Math.max(lv, lv0)], [a1, lv], [a2, lv]); });
      const N = pts.length, h = hucre[no][3], kal = ust - alt, dd = alt + kal * 0.35 * h;
      const o0 = pts.map(([p, l]) => kose(p.map(x => x * ust), no, 1, l, 0)), i0 = pts.map(([p]) => kose(bir(kar(m, p, 0.6)).map(x => x * ust), no, 0, 0, 0)), c0 = kose(m.map(x => x * ust), no, 0, 0, 0);
      const s0 = pts.map(([p]) => kose(p.map(x => x * ust), no, 1, 1, 1)), s1 = pts.map(([p]) => { const g = 0.80 + 0.20 * z(), y = ust - kal * (0.35 + 0.3 * z()); return kose(bir(kar(m, p, g)).map(x => x * y), no, 0.5, 1, 1); }), s2 = pts.map(([p]) => kose(bir(kar(m, p, 0.42 + 0.25 * z())).map(x => x * (dd + kal * 0.15 * z())), no, 0, 1, 1)), c1 = kose(m.map(x => x * dd * 0.985), no, 0, 1, 1);
      for (let k = 0; k < N; k++) { const q = (k + 1) % N; D.push(o0[k], o0[q], i0[k], o0[q], i0[q], i0[k], i0[k], i0[q], c0, s0[k], s1[k], s0[q], s0[q], s1[k], s1[q], s1[k], s2[k], s1[q], s1[q], s2[k], s2[q], s2[k], c1, s2[q]); }
    }
  }
  const kn = new Float32Array(nk * 5), b = new Uint8Array(kn.buffer); for (let i = 0; i < nk; i++) { kn[i * 5] = K[i * 3]; kn[i * 5 + 1] = K[i * 3 + 1]; kn[i * 5 + 2] = K[i * 3 + 2]; kn[i * 5 + 3] = H[i]; b.set([E[i * 4], E[i * 4 + 1], E[i * 4 + 2], E[i * 4 + 3]], i * 20 + 16); }
  const en = 256, sat = Math.ceil(hucre.length * 3 / en), HV = new Float32Array(en * sat * 4); hucre.forEach((h, i) => HV.set(h, i * 12));
  return { kose: kn, dizin: new Uint32Array(D), koseSay: nk, hucre: HV, en, sat, hucreSay: hucre.length };
}
// Kaya parçası: bölünmüş ikosahedron, dizinsiz (biçimi gölgelendirici bozar)
export function kayaOrgu(sv) { const { V, F } = ikosa(sv), o = new Float32Array(F.length * 9); F.forEach((f, i) => f.forEach((v, k) => o.set(V[v], i * 9 + k * 3))); return o; }
