// DSP temel taşları. Fonksiyonlar kendi kendine yeter: toString() ile AudioWorklet'e ve işçiye taşınır (dışarıdan hiçbir şey kullanma).
export function dspKur(fs) {
  const TAU = Math.PI * 2, BLOK = 128;
  const sinir = (x, a, b) => x < a ? a : x > b ? b : x;
  const yumusak = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const db = (x) => Math.pow(10, x / 20);
  const yak = (sn) => 1 - Math.exp(-BLOK / (fs * sn)); // blok başına yaklaşma katsayısı
  // tekrarlanabilir rastgele
  function zar(tohum) { let s = tohum >>> 0 || 1; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.ara = (a, b) => a + (b - a) * f(); f.sec = (d) => d[Math.floor(f() * d.length)]; f.us = (ort) => -Math.log(1 - f() * .99999) * ort; f.isaret = () => f() < .5 ? -1 : 1; return f; }
  // beyaz gürültü: hazır 2^16'lık tablo + kayan başlangıç (çok ucuz)
  const GN = 65536, GUR = new Float32Array(GN); { const z = zar(90210); for (let i = 0; i < GN; i++) GUR[i] = z() * 2 - 1; }
  let gk = 1; const gurBas = () => { gk = Math.imul(gk, 1103515245) + 12345 | 0; return gk >>> 8 & 65535; };
  // pembe tablo (Kellet)
  const PEMBE = new Float32Array(GN); { let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0; const t = GN * 2; for (let i = 0; i < t; i++) { const w = GUR[i & 65535]; a = .99886 * a + w * .0555179; b = .99332 * b + w * .0750759; c = .969 * c + w * .153852; d = .8665 * d + w * .3104856; e = .55 * e + w * .5329522; f = -.7616 * f - w * .016898; if (i >= GN) PEMBE[i - GN] = (a + b + c + d + e + f + g + w * .5362) * .11; g = w * .115926; } }
  // durum değişkenli süzgeç (TPT): blok boyu sabit katsayı
  class Svf {
    constructor() { this.a = 0; this.b = 0; this.g = .1; this.k = 1; this.h = 0; }
    ayar(f, q) { this.g = Math.tan(Math.PI * sinir(f, 12, fs * .46) / fs); this.k = 1 / q; this.h = 1 / (1 + this.g * (this.g + this.k)); return this; }
    lp(x) { const g = this.g, v3 = x - this.b, v1 = this.h * (this.a + g * v3), v2 = this.b + g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return v2; }
    bp(x) { const g = this.g, v3 = x - this.b, v1 = this.h * (this.a + g * v3), v2 = this.b + g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return v1 * this.k; }
    hp(x) { const g = this.g, v3 = x - this.b, v1 = this.h * (this.a + g * v3), v2 = this.b + g * v1; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; return x - this.k * v1 - v2; }
  }
  // yavaş gezen rastgele eğri -1..1 (blok hızında)
  class Gezgin {
    constructor(hiz, tohum) { this.z = zar(tohum); this.h = hiz; this.a = this.z() * 2 - 1; this.b = this.z() * 2 - 1; this.f = this.z(); }
    ileri(k = 1) { this.f += this.h * k * BLOK / fs; while (this.f >= 1) { this.f -= 1; this.a = this.b; this.b = this.z() * 2 - 1; } const t = this.f; return this.a + (this.b - this.a) * t * t * (3 - 2 * t); }
  }
  return { esik: 4e-9, zh: 1, fs, TAU, BLOK, sinir, yumusak, db, yak, zar, GUR, PEMBE, gurBas, Svf, Gezgin };
}
