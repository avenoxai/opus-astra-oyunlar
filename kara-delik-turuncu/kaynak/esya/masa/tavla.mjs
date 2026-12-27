// Açık tavla 34x27 cm (kahvehane boyu): cilalı kutu, kakma haneler, pirinç menteşe. Pullar ve zarlar ayrı eşya; dizilim DIZI.
import { sar, dondur, yuvarla, kutu, birlestir, donustur, boru, ny, dkutu, dsil, zar, sarKutu, renkAyir, AY } from './ortak.mjs';
export const EN = 0.34, BOY = 0.27, DUV = 0.0085, YUK = 0.031, TABAN = 0.0065; const YARIM = EN / 2, IC = YARIM - 2 * DUV, HANE = IC / 6, UCB = 0.104;
const ACIK = [0.86, 0.66, 0.38], KOYU = [0.060, 0.028, 0.017], KIZIL = [0.95, 0.80, 0.54], ZEMIN = [1, 1, 1], LAKE = { malzeme: 'duz', tur: 'ahsap', renk: [1, 1, 1], puruz: 0.26, metal: 0 }, AH = { malzeme: 'ahsap_cilali', tur: 'ahsap', renk: [1, 1, 1], puruz: 0.27, metal: 0 };
const haneX = (h) => { const s = h < 6 ? -1 : 1, k = h % 6; return s * YARIM / 2 + (k - 2.5) * HANE; }; // h: 0..11 soldan sağa
export function haneYeri(h, sira, uzak) { const r = 0.0234; return [haneX(h), TABAN, (uzak ? -1 : 1) * (BOY / 2 - DUV - 0.0126 - sira * (r + 0.0003))]; }
// iki yarı: kakmalı taban tek kapalı levha, üst yüz tam renk sınırlı üçgenlerden
function taban(s) {
  const K = [], N = [], U = [], R = [], D = [], x0 = s * YARIM / 2 - IC / 2 - 0.001, x1 = s * YARIM / 2 + IC / 2 + 0.001, zb = BOY / 2 - DUV + 0.001, y = TABAN, bol = Math.max(3, Math.round(10 * AY.kalite));
  const uc = (a, b, c, r) => { const t = K.length / 3; for (const p of [a, b, c]) { K.push(p[0], y, p[1]); N.push(0, 1, 0); U.push(p[1], p[0]); R.push(...r); } const cr = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]); cr > 0 ? D.push(t, t + 1, t + 2) : D.push(t, t + 2, t + 1); };
  const dort = (a, b, c, d, r) => { uc(a, b, c, r); uc(a, c, d, r); }; const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const y2 of [1, -1]) for (let k = 0; k < 6; k++) {
    const xa = haneX((s > 0 ? 6 : 0) + k) - HANE / 2, xb = xa + HANE, xm = (xa + xb) / 2, z0 = y2 * (BOY / 2 - DUV), z1 = z0 - y2 * UCB, renk = (k + (y2 > 0 ? 0 : 1)) & 1 ? KOYU : KIZIL, kon = 0.0009;
    for (let i = 0; i < bol; i++) { const t0 = i / bol, t1 = (i + 1) / bol, h = (t) => (HANE / 2 - 0.0007) * (1 - t); const zt = (t) => z0 + (z1 - z0) * t; // açık renk fileto + dolgu
      const f = (t, k2) => [xm + k2 * Math.max(0, h(t) - kon), zt(Math.min(t, 1))], e = (t, k2) => [xm + k2 * h(t), zt(t)];
      dort(f(t0, -1), f(t0, 1), f(t1, 1), f(t1, -1), renk); for (const q of [-1, 1]) { dort(f(t0, q), e(t0, q), e(t1, q), f(t1, q), renk === KOYU ? ACIK : KOYU); dort(e(t0, q), [q < 0 ? xa : xb, zt(t0)], [q < 0 ? xa : xb, zt(t1)], e(t1, q), ZEMIN); } }
  }
  const zi = BOY / 2 - DUV - UCB, sX = haneX(s > 0 ? 6 : 0) - HANE / 2, eX = sX + 6 * HANE; // orta şerit ve göbek kakması
  const m = 12; dort([sX, -zi], [eX, -zi], [eX, zi], [sX, zi], ZEMIN); for (const q of [-1, 1]) { dort([sX, q * zi], [eX, q * zi], [eX, q * zb], [eX, q * zb], ZEMIN); }
  void m; void x0; void x1;
  const ust = { ...AH, renkK: new Float32Array(R), konum: new Float32Array(K), normal: new Float32Array(N), uv: new Float32Array(U), dizin: new Uint32Array(D), damar: [0, 0, 1], kati: false, kir: { adet: 16 } };
  const [zem, ...ka] = renkAyir(ust).sort((a, b) => b.renk[2] - a.renk[2]); return [zem, ...ka.map(p => ({ ...p, ...LAKE, renk: p.renk, kir: { adet: 6 } }))]; // zemin cilalı ahşap, kakmalar lake
}
function yildiz(cx) { // sekiz köşeli göbek kakması
  const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 0.0065 : 0.0125; P.push([Math.cos(a) * r, Math.sin(a) * r]); } const K = [cx, 0, 0], N = [0, 1, 0], U = [0, 0], D = [], R = [...ACIK]; const RK = [];
  const k2 = [], n2 = [], u2 = [], d2 = []; for (let i = 0; i < 16; i++) { const a = P[i], b = P[(i + 1) % 16], t = k2.length / 3; k2.push(cx, TABAN + 0.00025, 0, cx + a[0], TABAN + 0.0001, a[1], cx + b[0], TABAN + 0.0001, b[1]); n2.push(0, 1, 0, 0, 1, 0, 0, 1, 0); u2.push(0, 0, a[0], a[1], b[0], b[1]); d2.push(t, t + 2, t + 1); for (let q = 0; q < 3; q++) RK.push(...(i & 1 ? KOYU : ACIK)); } void K; void N; void U; void D; void R;
  return { ...AH, konum: new Float32Array(k2), normal: new Float32Array(n2), uv: new Float32Array(u2), dizin: new Uint32Array(d2), renkK: new Float32Array(RK), damar: [1, 0, 0], kati: false, kir: { adet: 1 } };
}
export function uret() {
  const P = [], z = zar(4), KUTU = [0.62, 0.40, 0.27];
  for (const s of [-1, 1]) {
    const cx = s * YARIM / 2, d = 2 + 0;
    P.push(kutu(YARIM - 0.0012, TABAN - 0.0006, BOY - 0.001, { ...AH, renk: KUTU, damar: [0, 0, 1], pah: 0.0008, dilim: d, kir: { adet: 16 } })); P[P.length - 1] = donustur(P[P.length - 1], { konum: [cx, (TABAN - 0.0006) / 2, 0] });
    P.push(...taban(s), ...renkAyir(yildiz(cx)).map(p => ({ ...p, ...LAKE, renk: p.renk })));
    const y = YUK / 2 + 0.0003, r = () => KUTU.map(x => x * z.ara(0.92, 1.08));
    for (const q of [-1, 1]) P.push(donustur(kutu(YARIM - 0.0008, YUK, DUV, { ...AH, renk: r(), damar: [1, 0, 0], pah: 0.0016, dilim: 3, kir: { adet: 12 } }), { konum: [cx, y, q * (BOY / 2 - DUV / 2)] }));
    for (const q of [-1, 1]) P.push(donustur(kutu(DUV, YUK - 0.0002, BOY - 2 * DUV + 0.0004, { ...AH, renk: r(), damar: [0, 0, 1], pah: 0.0016, dilim: 3, kir: { adet: 12 } }), { konum: [cx + q * (YARIM / 2 - DUV / 2 - 0.0004), y, 0] }));
    // üst kenarda açık renk fileto
    for (const q of [-1, 1]) { P.push(donustur(kutu(YARIM - 0.012, 0.0006, 0.0016, { ...LAKE, renk: ACIK, pah: 0.0002, dilim: 1, kir: { adet: 6 } }), { konum: [cx, YUK + 0.0003, q * (BOY / 2 - DUV / 2)] })); P.push(donustur(kutu(0.0016, 0.0006, BOY - 0.012, { ...LAKE, renk: ACIK, damar: [0, 0, 1], pah: 0.0002, dilim: 1, kir: { adet: 6 } }), { konum: [cx + q * (YARIM / 2 - DUV / 2 - 0.0004), YUK + 0.0003, 0] })); }
  }
  const PR = { malzeme: 'pirinc', renk: [0.9, 0.85, 0.8], puruz: 0.3, metal: 1, tur: 'celik', kir: { adet: 4 } };
  for (const q of [-1, 1]) { P.push(boru([[0, YUK + 0.0012, q * 0.072 - 0.013], [0, YUK + 0.0012, q * 0.072 + 0.013]], 0.0017, { ...PR, dilim: 12, bolum: 6 })); for (const s of [-1, 1]) { P.push(donustur(kutu(0.0062, 0.0007, 0.025, { ...PR, pah: 0.0003, dilim: 1 }), { konum: [s * 0.0045, YUK + 0.0007, q * 0.072] })); for (const w of [-0.008, 0.008]) P.push(donustur(dondur([[0, 0], [0.0014, 0], [0.0010, 0.0004], [0, 0.0005]], { ...PR, dilim: 10 }), { konum: [s * 0.0052, YUK + 0.0010, q * 0.072 + w] })); } }
  const h = BOY / 2, c = [dkutu([0, TABAN / 2, 0], [EN / 2, TABAN / 2, h])]; for (const q of [-1, 1]) { c.push(dkutu([0, YUK / 2, q * (h - DUV / 2)], [EN / 2, YUK / 2, DUV / 2]), dkutu([q * (EN / 2 - DUV / 2), YUK / 2, 0], [DUV / 2, YUK / 2, h])); } c.push(dkutu([0, YUK / 2, 0], [DUV, YUK / 2, h]));
  return { ad: 'tavla', parcalar: P, kutle: 1.6, carpisma: c };
}
export function uretPul({ koyu = false } = {}) { // pul: çap 23.2 mm, yivli
  const p = dondur(yuvarla([[0, 0], [0.0104, 0], [0.0116, 0.0009, .0009], [0.0116, 0.0060, .0010], [0.0106, 0.0069, .0006], [0.0092, 0.0069, .0004], [0.0086, 0.0062, .0004], [0.0079, 0.0062, .0004], [0.0073, 0.0069, .0004], [0.0052, 0.0067, .001], [0.0040, 0.0058, .001], [0, 0.0056]], 0.0005, 3), { ...LAKE, dilim: ny(44, 14), renk: koyu ? [0.050, 0.022, 0.014] : [0.84, 0.70, 0.46], puruz: 0.22, kir: { adet: 14 }, kirisAci: 55, damar: [1, 0, 0] });
  // damar yönünde düz izdüşüm: torna uv'si yerine
  for (let i = 0; i < p.uv.length / 2; i++) { p.uv[i * 2] = p.konum[i * 3] + p.konum[i * 3 + 1] * 0.3; p.uv[i * 2 + 1] = p.konum[i * 3 + 2] + p.konum[i * 3 + 1]; }
  return { ad: koyu ? 'pul_koyu' : 'pul_acik', parcalar: [p], kutle: 0.0042, carpisma: [dsil(0.0116, 0.0069)] };
}
export function uretZar() { // 10.5 mm zar; benekler gömük çanak
  const a = 0.0105, h = a / 2, g = kutu(a, a, a, { malzeme: 'duz', renk: [0.80, 0.77, 0.68], puruz: 0.22, metal: 0, tur: 'seramik', pah: 0.0014, dilim: 4, kir: { adet: 10 } }), B = [], k = 0.0026;
  const YER = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  const YUZ = [[6, [0, 0, 0]], [1, [Math.PI, 0, 0]], [5, [Math.PI / 2, 0, 0]], [2, [-Math.PI / 2, 0, 0]], [4, [0, 0, Math.PI / 2]], [3, [0, 0, -Math.PI / 2]]];
  for (const [n, d] of YUZ) for (const [x, y] of YER[n]) B.push(donustur(donustur(dondur([[0.00098, -0.0001], [0.00098, 0.00003], [0.0006, 0.00002], [0, 0.00001]], { malzeme: 'duz', renk: n === 1 ? [0.45, 0.015, 0.015] : [0.012, 0.012, 0.014], puruz: 0.45, metal: 0, tur: 'seramik', dilim: 14, kir: { adet: 1 } }), { konum: [x * k, h, y * k] }), { donme: d }));
  const P = [g, birlestir(B)].map(p => donustur(p, { konum: [0, h, 0] })); return { ad: 'zar', parcalar: P, kutle: 0.0016, carpisma: [sarKutu(P)] };
}
// Oyun ortası dizilim: [eşya, x, y, z, dönme] tavla merkezine göre
export function dizi(tohum = 9) {
  const z = zar(tohum), o = []; const koy = (ad, h, n, uzak) => { for (let i = 0; i < n; i++) { const p = haneYeri(h, i, uzak); o.push({ esya: ad, konum: [p[0] + z.ara(-.0005, .0005), p[1] + 0.0001, p[2] + (uzak ? 1 : -1) * z.ara(0, .0004)], donmeY: z.ara(0, 6.28) }); } };
  koy('pul_acik', 6, 5, false); koy('pul_acik', 4, 3, false); koy('pul_acik', 7, 1, false); koy('pul_acik', 0, 4, true); koy('pul_acik', 11, 1, true); koy('pul_acik', 5, 1, true);
  koy('pul_koyu', 6, 5, true); koy('pul_koyu', 4, 3, true); koy('pul_koyu', 0, 4, false); koy('pul_koyu', 11, 2, false); koy('pul_koyu', 8, 1, true);
  o.push({ esya: 'zar', konum: [0.082, TABAN + 0.0001, 0.007], donmeY: 0.5 }, { esya: 'zar', konum: [0.103, TABAN + 0.0001, -0.009], donmeY: 1.2 }); return o;
}
