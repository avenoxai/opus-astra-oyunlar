// Vektör, dördey ve matris: düz diziler üstünde, sütun öncelikli mat4.
export const topla = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const cikar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const carp = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const ekle = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const boy = (a) => Math.hypot(a[0], a[1], a[2]);
export const birim = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const karis = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
export const sinir = (x, a, b) => Math.min(b, Math.max(a, x));
export const yumusak = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

export const qEksen = (e, a) => { const s = Math.sin(a / 2), n = birim(e); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)]; };
export const qCarp = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qDondur = (q, v) => { const u = [q[0], q[1], q[2]], t = carp(capraz(u, v), 2); return topla(topla(v, carp(t, q[3])), capraz(u, t)); };
export const qBirim = (q) => { const l = Math.hypot(...q) || 1; return q.map(x => x / l); };
export const qTers = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qAra = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; return qBirim(a.map((x, i) => x * (1 - t) + s * b[i] * t)); };

export const mBirim = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function mCarp(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
export function mBak(goz, hedef, yukari) { const z = birim(cikar(goz, hedef)), x = birim(capraz(yukari, z)), y = capraz(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -nokta(x, goz), -nokta(y, goz), -nokta(z, goz), 1]; }
// Ters derinlik, sonsuz uzak düzlem: yakın=1, sonsuz=0 (EXT_clip_control ile 0..1). Uzantı yoksa -1..1 olağan izdüşüm.
export function mBakis(fovY, oran, yakin, ters = true, uzak = 1e6) { const f = 1 / Math.tan(fovY / 2); return ters ? [f / oran, 0, 0, 0, 0, f, 0, 0, 0, 0, 0, -1, 0, 0, yakin, 0] : [f / oran, 0, 0, 0, 0, f, 0, 0, 0, 0, -(uzak + yakin) / (uzak - yakin), -1, 0, 0, -2 * uzak * yakin / (uzak - yakin), 0]; }
export function mDik(l, r, b, t, n, f, sifirBir = true) { const o = [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, 0, 0, -(r + l) / (r - l), -(t + b) / (t - b), 0, 1]; if (sifirBir) { o[10] = -1 / (f - n); o[14] = -n / (f - n); } else { o[10] = -2 / (f - n); o[14] = -(f + n) / (f - n); } return o; }
export const mUygula = (m, v, w = 1) => [0, 1, 2, 3].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i] * w);
export function mTers(m) {
  const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
  return [(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d, (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d, (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d, (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d];
}
// Tekrarlanabilir rastgele sayı üreteci
export function zar(tohum = 1) { let s = tohum >>> 0 || 1; const f = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.ara = (a, b) => a + (b - a) * f(); f.tam = (a, b) => Math.floor(f.ara(a, b + 1)); f.sec = (d) => d[Math.floor(f() * d.length)]; f.isaret = () => f() < 0.5 ? -1 : 1; return f; }
