// Sokak düzeni. u: ana sokak boyunca (u=0 bahçenin tam karşısı, + doğuya; köşeden sonra eğriyi izler), d: eksenden yana (+ deniz/bahçe yanı).
// Kayıt: {ad, konum:[x,y,z], donus, u, d, tip:'yol'|'kaldirim'}; donus y ekseni: araçların önü +x, tezgahların önü +z.
import { SOKAK, YOKUS, YOKUS_YON } from '../../sehir/yer.js'; import { zar } from '../../cekirdek/mat.js';
const B = []; { let s = -92; SOKAK.forEach((p, i) => { if (i) s += Math.hypot(p[0] - SOKAK[i - 1][0], p[1] - SOKAK[i - 1][1]); B.push(s); }); }
// (u,d) -> [x, z, doğrultu açısı]
export function sokakta(u, d) { let i = 0; while (i < B.length - 2 && u > B[i + 1]) i++; const a = SOKAK[i], b = SOKAK[i + 1], l = B[i + 1] - B[i], t = (u - B[i]) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return [a[0] + dx * l * t - dz * d, a[1] + dz * l * t + dx * d, Math.atan2(-dz, dx)]; }
export const YUZ = { yol: 0.045, kaldirim: 0.135 }; // yol ve kaldırım üst yüzü (kaynak/sehir/yakin.js)
const PI = Math.PI;
function liste() {
  const L = [], z = zar(2611), yol = (ad, u, d, a = 0, ek = {}) => L.push({ ad, u, d, a, tip: 'yol', ...ek }), kal = (ad, u, d, a = 0, ek = {}) => L.push({ ad, u, d, a, tip: 'kaldirim', ...ek });
  // araçlar: sağdan akış; d>0 şeridi doğuya (+u), d<0 batıya bakar
  yol('taksi', -6.2, 1.86, 0.02); yol('araba_kucuk', -0.6, 1.88, -0.015); yol('tramvay', -12.17, 0); yol('minibus', -18.5, -1.72, PI + 0.01); yol('araba_station', 13.4, -1.82, PI - 0.02); yol('taksi', 22.5, 1.8, 0.03); yol('araba_kucuk', 31, -1.85, PI); yol('araba_station', -41, 1.85, 0); yol('taksi', -49, -1.85, PI); yol('minibus', 42, 1.8, 0);
  yol('el_arabasi', 7.8, 1.75, 0.35); yol('parke_1x1', 4.4, 1.6, 0); yol('parke_1x1', 9.6, -1.6, 0.0); yol('rogar_kapagi', 5.9, 1.6, 0.4); yol('rogar_kapagi', -13, -1.7, 1.1);
  // bina yanı kaldırımı (-2.75 .. -4.75)
  kal('manav', -0.4, -4.05); kal('cicekci', -4.3, -4.15); kal('balikci', 4.1, -4.1); kal('bufe', 8.6, -3.95); kal('saksilar', 2.35, -4.45, 0.2); kal('saksilar', -6.3, -4.4, -0.5); kal('saksilar', 11.0, -4.45, 2.4); kal('posta_kutusu', 10.45, -3.25); kal('cop_konteyneri', 17.2, -3.55, 0.04); kal('cop_konteyneri', -25.4, -3.6, -0.05);
  kal('scooter', 2.3, -3.2, 1.25); kal('scooter_krem', 3.0, -3.25, 1.32); kal('scooter', 19.4, -3.4, 1.4); kal('bank', 13.2, -4.4); kal('bank', 21.5, -4.4); kal('trafik_levhasi', -12.4, -3.0, PI / 2); kal('trafik_levhasi', 11.9, -3.0, -PI / 2);
  for (const u of [-36.9, -12.9, 26, 50]) kal('elektrik_diregi', u, -4.45, 0); for (const u of [-24.9, 38]) kal('elektrik_kablosu', u, -4.45, 0); // 24 m aralık
  // bahçe yanı kaldırımı (2.75 .. 3.75)
  for (const u of [-28, -15, -2.6, 9.5, 21, 34]) kal('sokak_lambasi', u, 3.2, 0); for (const u of [-36, -22, 17, 29]) kal('bank', u, 3.35, PI); for (let i = 0; i < 9; i++) kal('mantar_bariyer', -12.2 + i * 1.45, 3.0, z() * 6); for (let i = 0; i < 6; i++) kal('mantar_bariyer', 5.2 + i * 1.5, -2.98, z() * 6);
  return L;
}
// yokuş (Galata'ya çıkan yan sokak): t metre yukarı
const yokus = [['araba_kucuk', 17, 1.25, 'yol', 0], ['scooter', 10.5, -2.75, 'kaldirim', 0.3], ['parke_3x3', 6.2, 0, 'yol', 0], ['saksilar', 12.5, 2.9, 'kaldirim', 1], ['cop_konteyneri', 24, -2.95, 'kaldirim', PI / 2], ['taksi', 33, 1.2, 'yol', PI], ['sokak_lambasi', 15, 2.6, 'kaldirim', PI / 2], ['sokak_lambasi', 36, -2.6, 'kaldirim', PI / 2]];
// zemin: (x,z)->y (kaynak/sehir V.zemin). yerel:true -> düz eksen (x=u, z=d), deneme için
export function yerlesim({ zemin = () => 0, yerel = false } = {}) {
  const L = liste().map(e => { const [x, zz, a] = yerel ? [e.u, e.d, 0] : sokakta(e.u, e.d); return { ...e, konum: [x, (yerel ? 0 : zemin(x, zz)) + YUZ[e.tip], zz], donus: a + e.a }; });
  if (!yerel) { const a0 = Math.atan2(-YOKUS_YON[1], YOKUS_YON[0]); for (const [ad, t, d, tip, a] of yokus) { const x = YOKUS[0][0] + YOKUS_YON[0] * t - YOKUS_YON[1] * d, zz = YOKUS[0][1] + YOKUS_YON[1] * t + YOKUS_YON[0] * d, egim = (zemin(x + YOKUS_YON[0], zz + YOKUS_YON[1]) - zemin(x - YOKUS_YON[0], zz - YOKUS_YON[1])) / 2; L.push({ ad, u: null, tip, konum: [x, zemin(x, zz) + YUZ[tip], zz], donus: a0 + a, egim: Math.atan(egim) }); } }
  return L;
}
