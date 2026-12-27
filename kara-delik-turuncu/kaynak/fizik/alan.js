// Kuvvet alanı ve delik hareketi. Bütün uzaklıklar R cinsinden; hızlar R/sn. Alan bir "hedef hız" alanıdır:
// cisim önce ağırlığını yitirir (sürtünme düşer, kayar), sonra sarmala uydurulur. Doğrudan merkeze düşmez.
import { sinir, yumusak } from '../cekirdek/mat.js';
import { YUTMA, azamiHiz } from './buyume.js';
export const DONUS = -1; // sarmal yönü: teğet = DONUS * (yukarı x deliğe doğru); -1 = +y ekseni çevresinde artı dönüş (yutma.js ve diskle aynı)
export const ALAN = { son: 8, titrer: 6.2, kayar: 4.4, ucar: 2.15, teget: 7.2, ice: 2.5, tepki: 9 };

// q = yutBoy / (esik*cap). Ağırlık kaybı 0..1
export const tutus = (q) => q < 0.6 ? 1 : q < 1 ? 1 - 0.3 * (q - 0.6) / 0.4 : 0.7 * Math.pow(q, -1.7);
export const hafifle = (u) => yumusak(ALAN.kayar, ALAN.ucar, u) * 1.06;

export function hedefHiz(ex, ey, ez, u, R, hiz, w, c) { // e: cisimden deliğe birim; c: çıktı m/s
  const yat = Math.hypot(ex, ez) || 1e-6, tx = ez / yat * DONUS, tz = -ex / yat * DONUS, t = ALAN.teget * Math.sqrt(1.7 / Math.max(u, 1)) * Math.min(1, yat * 1.5) * R, r = ALAN.ice * (0.75 + 0.9 / Math.max(u, 0.8)) * R;
  c[0] = tx * t + ex * r + hiz[0] * w; c[1] = ey * r * 1.25 + hiz[1] * w; c[2] = tz * t + ez * r + hiz[2] * w; return c;
}

// Delik hareketi. D: [x,y,z,R,vx,vy,vz,hedefR,vlnR,sure]  girdi: {yon:[x,z] (0..1)} ya da {hedef:[x,z]} (yerdeki nokta)
export function delikYurut(D, girdi, h, yuzeyY, nisan) {
  let R = D[3]; const vm = azamiHiz(R) * (girdi.hiz || 1); let vx = 0, vz = 0;
  if (girdi.hedef) { const dx = girdi.hedef[0] - D[0], dz = girdi.hedef[1] - D[2], m = Math.hypot(dx, dz), v = Math.min(vm, Math.max(0, m - R * 0.12) * 6.5); if (m > 1e-9) { vx = dx / m * v; vz = dz / m * v; } }
  else if (girdi.yon) { const m = Math.hypot(girdi.yon[0], girdi.yon[1]), k = m > 1 ? 1 / m : 1; vx = girdi.yon[0] * k * vm; vz = girdi.yon[1] * k * vm; }
  const iv = Math.hypot(vx, vz); if (iv > vm * 0.02) { D[9] += h; if (nisan) { vx += nisan[0] * iv; vz += nisan[1] * iv; } }
  const k = 1 - Math.exp(-h * (iv > vm * 0.02 ? 6.5 : 4.2)); D[4] += (vx - D[4]) * k; D[6] += (vz - D[6]) * k; // kalkış çevik, duruş biraz kayar
  D[0] += D[4] * h; D[2] += D[6] * h;
  // R: ln uzayında kritik sönümlü
  const w = 5.5, x = Math.log(D[3] / D[7]), e = Math.exp(-w * h), j = D[8] + w * x; D[8] = (D[8] - w * j * h) * e; D[3] = D[7] * Math.exp((x + j * h) * e); R = D[3];
  // yükseklik: yüzeyden 1.15R, gidiş yönüne az bakar; kritik sönümlü, inişte daha ağır
  const one = 0.35 * R / vm, y0 = Math.max(yuzeyY(D[0], D[2], R, D[1]), yuzeyY(D[0] + D[4] * one, D[2] + D[6] * one, R, D[1])), hy = y0 + 1.15 * R, dy = D[1] - hy, wy = dy > R * 0.5 ? 5.2 : 10, je = D[5] + wy * dy, ey = Math.exp(-wy * h);
  D[1] = hy + (dy + je * h) * ey; D[5] = (D[5] - wy * je * h) * ey;
  for (let i = 0; i < 10; i++) D[i] = Math.fround(D[i]);
}
export const yutulur = (yutBoy, R) => yutBoy < YUTMA.esik * 2 * R;
export { sinir, yumusak };
