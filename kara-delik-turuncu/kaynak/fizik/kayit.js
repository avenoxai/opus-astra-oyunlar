// Yol kaydı: gövde başına parçalı Float32 dizi. Bir örnek = [x,y,z,qx,qy,qz,qw], adım başına (60 Hz), yalnız kıpırdarken.
const PARCA = 65, EN = 7; // 65 = seyreltince uçlar korunur
export class Yol {
  constructor(K, k, Q, q, sayac) { this.b = [{ a: 0, n: 1, s: 1, d: new Float32Array([K[k], K[k + 1], K[k + 2], Q[q], Q[q + 1], Q[q + 2], Q[q + 3]]) }]; this.sayac = sayac; sayac.bayt += 28; }
  get son() { const p = this.b[this.b.length - 1]; return p.a + (p.n - 1) * p.s; } // son yazılan adım
  yaz(adim, K, k, Q, q) {
    let p = this.b[this.b.length - 1];
    if (p.s !== 1 || p.a + p.n !== adim || p.n >= PARCA || (this.b.length === 1)) { p = { a: adim, n: 0, s: 1, d: new Float32Array(EN * 8) }; this.b.push(p); this.sayac.bayt += p.d.byteLength; }
    if (p.n * EN >= p.d.length) { const y = new Float32Array(Math.min(PARCA, p.n * 2) * EN); y.set(p.d); this.sayac.bayt += y.byteLength - p.d.byteLength; p.d = y; }
    const o = p.n++ * EN, d = p.d; d[o] = K[k]; d[o + 1] = K[k + 1]; d[o + 2] = K[k + 2]; d[o + 3] = Q[q]; d[o + 4] = Q[q + 1]; d[o + 5] = Q[q + 2]; d[o + 6] = Q[q + 3];
  }
  bul(adim) { const b = this.b; let l = 0, h = b.length - 1; while (l < h) { const m = (l + h + 1) >> 1; if (b[m].a <= adim) l = m; else h = m - 1; } return b[l]; }
  // tam adımdaki değer: duruyorsa son değer tutulur
  ornek(adim, c) {
    const p = this.bul(adim), j = (adim - p.a) / p.s, i = Math.min(p.n - 1, Math.floor(j)), o = i * EN, d = p.d;
    if (j === i || i === p.n - 1) { for (let e = 0; e < EN; e++) c[e] = d[o + e]; return c; }
    return kat(d, o, d, o + EN, j - i, c);
  }
  oku(f, K, k, Q, q) { // kesirli adım
    const a = Math.floor(f), t = f - a; this.ornek(a, A);
    if (t > 1e-7) { this.ornek(a + 1, B); kat(A, 0, B, 0, t, A); }
    K[k] = A[0]; K[k + 1] = A[1]; K[k + 2] = A[2]; Q[q] = A[3]; Q[q + 1] = A[4]; Q[q + 2] = A[5]; Q[q + 3] = A[6];
  }
  kes(adim) { // adim'dan sonrasını sil
    const b = this.b; while (b.length > 1 && b[b.length - 1].a > adim) this.sayac.bayt -= b.pop().d.byteLength;
    const p = b[b.length - 1]; const n = Math.floor((adim - p.a) / p.s) + 1; if (p.n > n && b.length > 1) p.n = Math.max(1, n);
  }
  seyrelt(once) { // eski dolu parçaları 60 -> 30 Hz (yalnız bellek sınırı aşılınca)
    for (const p of this.b) { if (p.a > once) break; if (p.s !== 1 || p.n !== PARCA) continue; const y = new Float32Array(33 * EN); for (let i = 0; i < 33; i++) y.set(p.d.subarray(i * 2 * EN, (i * 2 + 1) * EN), i * EN); this.sayac.bayt += y.byteLength - p.d.byteLength; p.d = y; p.n = 33; p.s = 2; }
  }
}
const A = new Float32Array(7), B = new Float32Array(7);
function kat(a, i, b, j, t, c) {
  const s = a[i + 3] * b[j + 3] + a[i + 4] * b[j + 4] + a[i + 5] * b[j + 5] + a[i + 6] * b[j + 6] < 0 ? -1 : 1, u = 1 - t;
  for (let e = 0; e < 3; e++) c[e] = a[i + e] * u + b[j + e] * t;
  const x = a[i + 3] * u + s * b[j + 3] * t, y = a[i + 4] * u + s * b[j + 4] * t, z = a[i + 5] * u + s * b[j + 5] * t, w = a[i + 6] * u + s * b[j + 6] * t, l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1);
  c[3] = x * l; c[4] = y * l; c[5] = z * l; c[6] = w * l; return c;
}
// Sabit enli adım günlüğü (delik yolu): her adımda bir satır
export class Gunluk {
  constructor(en) { this.en = en; this.n = 0; this.d = new Float32Array(en * 1024); }
  yaz(satir) { if ((this.n + 1) * this.en > this.d.length) { const y = new Float32Array(this.d.length * 2); y.set(this.d); this.d = y; } this.d.set(satir, this.n++ * this.en); }
  oku(f, c) { const a = Math.min(this.n - 1, Math.floor(f)), b = Math.min(this.n - 1, a + 1), t = Math.min(1, Math.max(0, f - a)), en = this.en, d = this.d; for (let i = 0; i < en; i++) c[i] = t === 0 ? d[a * en + i] : d[a * en + i] * (1 - t) + d[b * en + i] * t; return c; }
  get bayt() { return this.d.byteLength; }
}
// Seyrek sayı izi: [adım, değer] çiftleri, arası doğrusal
export class Iz {
  constructor() { this.a = [0]; this.v = [0]; }
  yaz(adim, v) { const n = this.a.length; if (this.a[n - 1] < adim - 1) { this.a.push(adim - 1); this.v.push(this.v[n - 1]); } this.a.push(adim); this.v.push(v); }
  oku(f) { const a = this.a; let l = 0, h = a.length - 1; while (l < h) { const m = (l + h + 1) >> 1; if (a[m] <= f) l = m; else h = m - 1; } return l === a.length - 1 ? this.v[l] : this.v[l] + (this.v[l + 1] - this.v[l]) * (f - a[l]) / (a[l + 1] - a[l]); }
  kes(k) { while (this.a.length > 1 && this.a[this.a.length - 1] > k) { this.a.pop(); this.v.pop(); } }
}
