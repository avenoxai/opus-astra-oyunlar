// Kareli masa örtüsü: 112 cm, kare masaya serilmiş; kumaş benzetimi (konum tabanlı) ortu_pisir.mjs ile bir kez koşar, sonucu ortu_veri.mjs içindedir.
import { sar, zar, gur, dkutu, AY } from './ortak.mjs'; import { UST_Y, YARI } from './masa_ahsap.mjs'; import { VERI } from './ortu_veri.mjs';
const N = 64, E = 1.12; export const KALIN = 0.0026; let bellek = null;
export function benzet() {
  if (bellek) return bellek; const n = N + 1, h = E / N, P = new Float64Array(n * n * 3), Q = new Float64Array(n * n * 3), z = zar(21), ust = UST_Y + KALIN, yari = YARI + 0.0050, r = 0.006, a0 = 0.055, ca = Math.cos(a0), sa = Math.sin(a0);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / N - 0.5) * E, w = (j / N - 0.5) * E, q = (j * n + i) * 3; P[q] = x * ca - w * sa + 0.012; P[q + 1] = ust + 0.004 + 0.003 * z(); P[q + 2] = x * sa + w * ca - 0.008; Q[q] = P[q]; Q[q + 1] = P[q + 1]; Q[q + 2] = P[q + 2]; }
  const B = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * n + i; for (const [u, v, k] of [[1, 0, 1], [0, 1, 1], [1, 1, 0.5], [1, -1, 0.5], [2, 0, 0.18], [0, 2, 0.18]]) if (i + u < n && j + v < n && j + v >= 0) B.push(a * 3, ((j + v) * n + i + u) * 3, h * Math.hypot(u, v), k); }
  const adim = 360, dt = 1 / 90, g = -9.8 * dt * dt;
  for (let s = 0; s < adim; s++) {
    const son = s > adim * 0.8 ? 0.90 : 0.985; for (let q = 0; q < P.length; q += 3) { const alt = P[q + 1] < ust - 0.01 ? 1 : 0; for (let k = 0; k < 3; k++) { const v = (P[q + k] - Q[q + k]) * son; Q[q + k] = P[q + k]; P[q + k] += v; } P[q + 1] += g; if (alt && s < adim * 0.7) { P[q] += 0.000004 * gur(P[q] * 5, s * 0.03, P[q + 2] * 5); P[q + 2] += 0.000004 * gur(P[q] * 5, s * 0.03 + 9, P[q + 2] * 5); } }
    for (let it = 0; it < 16; it++) {
      for (let b = 0; b < B.length; b += 4) { const i = B[b], j = B[b + 1], dx = P[j] - P[i], dy = P[j + 1] - P[i + 1], dz = P[j + 2] - P[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, f = (l - B[b + 2]) / l * 0.5 * B[b + 3]; P[i] += dx * f; P[i + 1] += dy * f; P[i + 2] += dz * f; P[j] -= dx * f; P[j + 1] -= dy * f; P[j + 2] -= dz * f; }
      for (let q = 0; q < P.length; q += 3) { // yuvarlatılmış masa kenarı: kutu + r
        const x = P[q], y = P[q + 1], w = P[q + 2], cx = Math.min(yari - r, Math.max(r - yari, x)), cz = Math.min(yari - r, Math.max(r - yari, w)), cy = Math.min(ust - r, Math.max(ust - 0.11, y)), dx = x - cx, dy = y - cy, dz = w - cz, d = Math.hypot(dx, dy, dz);
        if (d < 1e-9) { const ix = yari - Math.abs(x), iz = yari - Math.abs(w), iy = ust - y; if (y < ust - 0.1099 && iy > 0.12) continue; if (iy <= ix && iy <= iz) P[q + 1] = ust; else if (ix < iz) P[q] = Math.sign(x) * yari; else P[q + 2] = Math.sign(w) * yari; continue; } if (d < r) { const k = r / d; P[q] = cx + dx * k; P[q + 1] = cy + dy * k; P[q + 2] = cz + dz * k; const su = dy > 0.7 * d ? 0.6 : 0.25; Q[q] += (P[q] - Q[q]) * su; Q[q + 2] += (P[q + 2] - Q[q + 2]) * su; } }
    }
  }
  return bellek = P;
}
function ac() { const s = atob(VERI), b = Uint8Array.from(s, c => c.charCodeAt(0)), d = new Int16Array(b.buffer); return Float64Array.from(d, (x, i) => x / 40000 + (i % 3 === 1 ? 0.5 : 0)); } // 25 mikron adım
// Masa kenarına en yakın sıra tam kenara oturtulur (yoksa kiriş kenarı keser); kayma uv'ye de yazılır
function kenarla(P) {
  const n = N + 1, y = YARI + 0.0052, t = UST_Y + KALIN, k = new Float64Array(n * n * 2), ustte = (q) => P[q * 3 + 1] > t - 0.004, S = new Map();
  const uz = (q, e) => ustte(q) ? Math.abs(y - Math.abs(P[q * 3 + e])) : t - P[q * 3 + 1]; // yüzey boyunca kenara uzaklık
  const ekle = (q, e, s) => { const o = S.get(q) || S.set(q, {}).get(q); o[e] = s; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [u, v] of [[1, 0], [0, 1]]) { if (i + u >= n || j + v >= n) continue; const a = j * n + i, b = (j + v) * n + i + u; if (ustte(a) === ustte(b)) continue; const yan = ustte(a) ? b : a, e = Math.abs(P[yan * 3]) > Math.abs(P[yan * 3 + 2]) ? 0 : 2; ekle(uz(a, e) <= uz(b, e) ? a : b, e, Math.sign(P[yan * 3 + e])); /* hangi kenardan sarktığını yan köşe söyler */ }
  for (const sx of [1, -1]) for (const sz of [1, -1]) { let en = 1e9, m = 0; for (let q = 0; q < n * n; q++) { const d = Math.hypot(P[q * 3] - sx * y, P[q * 3 + 1] - t, P[q * 3 + 2] - sz * y); if (d < en) { en = d; m = q; } } S.set(m, { 0: sx, 2: sz }); }
  for (const [q, o] of S) { const u = ustte(q); for (const e of [0, 2]) if (o[e]) { const d = uz(q, e); k[q * 2 + e / 2] = o[e] * (u ? d : -d); } for (const e of [0, 2]) if (o[e]) P[q * 3 + e] = o[e] * y; P[q * 3 + 1] = t - 0.0005; for (const e of [0, 2]) if (!o[e]) P[q * 3 + e] = Math.max(-y, Math.min(y, P[q * 3 + e])); }
  return k;
}
export function uret() {
  const P = ac(), kay = kenarla(P), n = N + 1, H = []; const ad = AY.kalite < 0.8 ? 2 : 1; for (let j = 0; j < n; j += ad) { const h = []; for (let i = 0; i < n; i += ad) { const q = (j * n + i) * 3; h.push([P[q], P[q + 1], P[q + 2]]); } H.push(h); }
  const o = { malzeme: 'potikare', tur: 'kumas', renk: [0.62, 0.035, 0.035], puruz: 0.85, metal: 0, acik: true, kati: false, kir: { adet: 40 }, kirisAci: 120, damar: [1, 0, 0] }, u = sar(H, o); const m = H[0].length; if (u.normal[(Math.floor(H.length / 2) * m + (m >> 1)) * 3 + 1] < 0) Object.assign(u, sar(H, { ...o, ters: true }));
  for (let i = 0; i < u.uv.length / 2; i++) { const j = Math.floor(i / m), k = i % m; const q = (j * n + k) * ad * 2; u.uv[i * 2] = k * ad / N * E + kay[q]; u.uv[i * 2 + 1] = j * ad / N * E + kay[q + 1]; }
  const a = { ...u, konum: u.konum.map((x, i) => x - u.normal[i] * 0.0008), normal: u.normal.map(x => -x), dizin: Uint32Array.from(u.dizin) }; for (let t = 0; t < a.dizin.length; t += 3) { const x = a.dizin[t + 1]; a.dizin[t + 1] = a.dizin[t + 2]; a.dizin[t + 2] = x; }
  return { ad: 'ortu', parcalar: [u, a], kutle: 0.32, dunyaTabanli: true, carpisma: [dkutu([0, UST_Y, 0], [YARI, 0.001, YARI])] }; // y ekseni masanın ayağına göre: masayla aynı konuma konur
}
