// Yer: harita <-> dünya, bahçe, sokaklar, kıyı. Dünya: x doğu, z güney, y yukarı. Harita: x doğu, y kuzey (metre).
export const KOK = { x: -3462, y: -1668 };
export const DENIZ = -1.6;
export const dunya = (hx, hy) => [hx - KOK.x, KOK.y - hy];       // harita -> [X, Z]
export const harita = (X, Z) => [X + KOK.x, KOK.y - Z];          // dünya -> [hx, hy]
export const enlemBoylam = (e, b) => [(b - 29.018) * 83976, (e - 41.036) * 111050]; // -> harita

// Kıyı çatkısı: N denize doğru (azimut 200), T kıyı boyunca doğuya (azimut 110).
export const N = [-0.34202, 0.93969], T = [0.93969, 0.34202];
export const sn = (s, n) => [T[0] * s + N[0] * n, T[1] * s + N[1] * n];   // (kıyı boyu, denize doğru) -> [X, Z]
export const snTers = (x, z) => [x * T[0] + z * T[1], x * N[0] + z * N[1]];

// Çay bahçesi: masa merkezde. s -13..13, n -10.4 (sokak) .. 11.2 (rıhtım taşı), su n=12
export const BAHCE = { s0: -13, s1: 13, n0: -10.4, n1: 11.2, kiyi: 12 };

const yon = (az) => [Math.sin(az * Math.PI / 180), -Math.cos(az * Math.PI / 180)];
export const YOKUS_YON = yon(336.6), KDOGU_YON = yon(42);
export const CEPHE_N = -19;                       // ön sıra cephe çizgisi
export const YOL = { yari: 2.75, kaldirimBina: 2, kaldirimBahce: 1 }; // yol yarı genişliği, kaldırımlar
const ek = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
export const KOSE = { // cephe köşeleri
  bati: sn(-23.2, CEPHE_N), yokusDogu: sn(-13.2, CEPHE_N), kdogu: sn(12.6, CEPHE_N),
};
// Köşeyi yayla yuvarla
function yayla(P, r, adim = 1.5) {
  const o = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * 0.45, lc * 0.45);
    const p = ek(b, [(a[0] - b[0]) / la, (a[1] - b[1]) / la], k), q = ek(b, [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc], k), n = Math.max(3, Math.ceil(k * 1.6 / adim));
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; o.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  o.push(P[P.length - 1]); return o;
}
// Yol eksenleri [X,Z]: ana sokak kıyıya koşut gelir, bahçeyi geçince kuzeydoğuya döner. Tramvay ana sokakta.
const eksenN = CEPHE_N + YOL.kaldirimBina + YOL.yari;  // -14.25
const donus = (() => { // cephe köşesinden KDOGU yönünde giden cephenin yol ekseni ile ana eksenin kesişimi
  const sag = [-KDOGU_YON[1], KDOGU_YON[0]], p = ek(KOSE.kdogu, sag, YOL.kaldirimBina + YOL.yari), q = sn(0, eksenN);
  const d = T[0] * KDOGU_YON[1] - T[1] * KDOGU_YON[0], u = ((p[0] - q[0]) * KDOGU_YON[1] - (p[1] - q[1]) * KDOGU_YON[0]) / d; return ek(q, T, u);
})();
export const SOKAK = yayla([sn(-92, eksenN), donus, ek(donus, KDOGU_YON, 118)], 9);
const agiz = (() => { const m = [(KOSE.bati[0] + KOSE.yokusDogu[0]) / 2, (KOSE.bati[1] + KOSE.yokusDogu[1]) / 2]; return m; })();
export const YOKUS = [ek(agiz, YOKUS_YON, -5.2), ek(agiz, YOKUS_YON, 98)];  // Galata Kulesi'ne bakan yan sokak
export const YOKUS_YARI = { yol: 2.2, kaldirim: 1.35 };
export const KULE = { ...ad(-3654.7, -1235), h: 62.6, r: 8.2 };
function ad(hx, hy) { const [x, z] = dunya(hx, hy); return { x, z }; }
export const KOPRU = { ...ad(1346.1, 1064.3), uz: 1560, aciklik: 1074, ayak: 165, tabliye: 64, az: 121 };
export const KIZ_KULESI = ad(-1130.5, -1678.9);

export function parcaUzak(px, pz, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); }
export function yolUzak(px, pz, yol) { let m = 1e9; for (let i = 0; i + 1 < yol.length; i++) m = Math.min(m, parcaUzak(px, pz, yol[i], yol[i + 1])); return m; }

// Yakın parseller: elle dizilen bitişik nizam sıra. Her parsel: cokgen [X,Z][] (ilk `on`+1 köşe sokak cephesi, soldan sağa dışarıdan bakınca)
export function parseller() {
  const L = []; const sol = (d) => [d[1], -d[0]]; // yön d ile giderken solu
  // Cephe çizgisi a noktasından d yönünde, bina solda; w genişlik, der derinlik
  const sira = (a, d, ws, der, grup) => { let p = a; for (const w of ws) { const q = ek(p, d, w), l = sol(d); L.push({ grup, cokgen: [p, q, ek(q, l, der), ek(p, l, der)], on: 1 }); p = q; } return p; };
  const pah = (k, a, b, r) => { const la = Math.hypot(a[0] - k[0], a[1] - k[1]), lb = Math.hypot(b[0] - k[0], b[1] - k[1]); return [ek(k, [(a[0] - k[0]) / la, (a[1] - k[1]) / la], r), ek(k, [(b[0] - k[0]) / lb, (b[1] - k[1]) / lb], r)]; };
  const ters = [-YOKUS_YON[0], -YOKUS_YON[1]], NK = [-N[0], -N[1]];
  // batı sırası (s -92 .. -34.2) sonra sivri köşe
  sira(sn(-88, CEPHE_N), T, [9.2, 7.4, 10.6, 8.2, 9.4, 8.6], 10, 'bati');       // -88 .. -34.6
  { const w = sn(-34.6, CEPHE_N), k = KOSE.bati, u = ek(k, YOKUS_YON, 21), [p, q] = pah(k, w, u, 2.1); L.push({ grup: 'kose', cokgen: [w, p, q, u, ek(w, NK, 10)], on: 3 }); }
  // yokuşun batı yakası (bina, yukarı çıkarken solda)
  sira(ek(KOSE.bati, YOKUS_YON, 21), YOKUS_YON, [7.2, 8.4, 6.6, 9.0, 7.6, 8.2, 7.4], 9, 'yokus');
  // yokuşun doğu yakası: aşağı inerken solda
  { const ws = [7.8, 6.8, 9.2, 7.4, 8.6, 7.0, 8.6, 6.4], top = ws.reduce((a, b) => a + b); sira(ek(KOSE.yokusDogu, YOKUS_YON, 14 + top), ters, ws, 9, 'yokus'); }
  { const e = sn(-4.4, CEPHE_N), k = KOSE.yokusDogu, u = ek(k, YOKUS_YON, 14), [q, p] = pah(k, e, u, 1.6); L.push({ grup: 'on', cokgen: [u, p, q, e, ek(e, NK, 10)], on: 3 }); }
  sira(sn(-4.4, CEPHE_N), T, [7.6], 10, 'on');                                   // -4.4 .. 3.2
  { const w = sn(3.2, CEPHE_N), k = KOSE.kdogu, u = ek(k, KDOGU_YON, 11.6), [p, q] = pah(k, w, u, 2.0); L.push({ grup: 'on', cokgen: [w, p, q, u, ek(w, NK, 10)], on: 3 }); }
  sira(ek(KOSE.kdogu, KDOGU_YON, 11.6), KDOGU_YON, [8.2, 9.6, 7.0, 10.4, 8.0, 9.0, 7.6, 10.2, 8.4, 9.2, 8.0], 10, 'kdogu');
  return L;
}
// Büyük camiler: harita konumu, kubbe çapı, kubbe tepesi yüksekliği, minare sayısı/boyu, gövde kenarı, kıble açısı (azimut)
const C = (e, b, o) => { const [x, y] = enlemBoylam(e, b); return { x, y, ...o }; };
export const CAMILER = [
  C(41.01619, 28.96390, { ad: 'Süleymaniye', cap: 27, tepe: 53, min: 4, boy: 72, en: 60, uz: 58, az: 137, avlu: 50 }),
  C(41.01685, 28.97135, { ad: 'Yeni Cami', cap: 18, tepe: 36, min: 2, boy: 52, en: 41, uz: 41, az: 137, avlu: 36 }),
  { x: -3111, y: -3117, ad: 'Ayasofya', cap: 32, tepe: 55, min: 4, boy: 60, en: 70, uz: 74, az: 123, avlu: 0, kizil: 1 },
  { x: -3384.8, y: -3475.3, ad: 'Sultanahmet', cap: 24, tepe: 43, min: 6, boy: 64, en: 64, uz: 72, az: 137, avlu: 60 },
  C(41.01750, 28.96861, { ad: 'Rüstem Paşa', cap: 15, tepe: 26, min: 1, boy: 36, en: 27, uz: 27, az: 137, avlu: 0 }),
  C(41.01028, 28.97056, { ad: 'Nuruosmaniye', cap: 25, tepe: 43, min: 2, boy: 58, en: 34, uz: 34, az: 137, avlu: 28 }),
  C(41.01010, 28.96515, { ad: 'Beyazıt', cap: 17, tepe: 36, min: 2, boy: 48, en: 50, uz: 42, az: 137, avlu: 42 }),
  C(41.01361, 28.95722, { ad: 'Şehzade', cap: 19, tepe: 37, min: 2, boy: 55, en: 42, uz: 42, az: 137, avlu: 42 }),
  C(41.01970, 28.94970, { ad: 'Fatih', cap: 26, tepe: 44, min: 2, boy: 62, en: 55, uz: 55, az: 137, avlu: 50 }),
  C(41.02670, 28.95140, { ad: 'Yavuz Selim', cap: 24, tepe: 33, min: 2, boy: 45, en: 32, uz: 32, az: 137, avlu: 32 }),
  C(41.02639, 28.98105, { ad: 'Kılıç Ali Paşa', cap: 13, tepe: 25, min: 1, boy: 38, en: 30, uz: 32, az: 137, avlu: 0 }),
  C(41.02720, 28.98330, { ad: 'Nusretiye', cap: 8, tepe: 28, min: 2, boy: 44, en: 18, uz: 20, az: 137, avlu: 0 }),
  C(41.03690, 28.99530, { ad: 'Dolmabahçe', cap: 14, tepe: 29, min: 2, boy: 40, en: 25, uz: 25, az: 137, avlu: 0 }),
  C(41.02680, 29.01630, { ad: 'Mihrimah', cap: 11, tepe: 25, min: 2, boy: 40, en: 27, uz: 22, az: 137, avlu: 0 }),
  C(41.02430, 29.01540, { ad: 'Yeni Valide', cap: 13, tepe: 26, min: 2, boy: 44, en: 26, uz: 26, az: 137, avlu: 24 }),
  C(41.02050, 29.01340, { ad: 'Şemsi Paşa', cap: 8, tepe: 15, min: 1, boy: 26, en: 14, uz: 14, az: 137, avlu: 0 }),
];
