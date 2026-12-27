// Çay bahçesi düzeni. x doğu, z güney, metre. donus: y ekseni (rad); eşyanın önü +z -> (sin, 0, cos).
import { zar } from '../../cekirdek/mat.js';
const PI = Math.PI, z = zar(2024);
export const BATI = [-.94, 0, .3412]; // bakış hattı: deniz ve güneş
export const CINAR = [-4.6, 0, 4.2];
export const KIYI = { normal: BATI, duvar: 8.7, kenar: 11.6 }; // kökten uzaklık (m)
const T = [-BATI[2], 0, BATI[0]], kiyida = (d, s) => [BATI[0] * d + T[0] * s, 0, BATI[2] * d + T[2] * s], yonB = Math.atan2(BATI[0], BATI[2]);
export const direkler = [[-6.6, 0, -4.9], [3.2, 0, 8.7], [7.9, 0, -4.4]];
export const isikIpleri = [ // çınardan direklere; toplam 45 ampul
  { a: [-4.76, 3.75, 3.95], b: [-6.6, 3.3, -4.9], sarkma: .55, adet: 12 }, { a: [-4.32, 3.8, 4.4], b: [3.2, 3.3, 8.7], sarkma: .6, adet: 12 }, { a: [-4.3, 3.85, 4.05], b: [7.9, 3.3, -4.4], sarkma: .95, adet: 21 }];
// [x, z, tür, sandalye sayısı, çeşit, başlangıç açısı, şemsiye]
export const masalar = [[0, 0, 'mermer', 3, 'ceviz', 0, 0], [-3.5, -3.3, 'kare', 4, 'bal', .3, 1], [-1.9, 6.3, 'mermer', 3, 'ceviz', 1.1, 1], [2.7, 2.9, 'kare', 4, 'bal', .15, 0], [.1, -5.3, 'mermer', 4, 'ceviz', .6, 0], [6.3, 4.2, 'kare', 4, 'bal', .5, 1], [5.6, -.9, 'mermer', 3, 'ceviz', 2, 0], [.2, 7.1, 'kare', 3, 'bal', .9, 0]];
export const esyalar = [], ekle = (ad, konum, donus = 0, ek = {}) => esyalar.push({ ad, konum, donus, ...ek });
masalar.forEach(([x, zz, tur, n, cesit, a0, sem], m) => {
  ekle(tur === 'kare' ? 'masa_kare' : 'masa_mermer_bahce', [x, 0, zz], tur === 'kare' ? a0 : z() * 6, m ? {} : { merkez: true });
  const bk = Math.atan2(BATI[2], BATI[0]), aci = m ? null : [bk + 1.25, bk - 1.2, bk + 2.75]; // başlangıç masasında batı açık
  for (let i = 0; i < n; i++) { const a = aci ? aci[i] : tur === 'kare' ? -a0 + i * PI / 2 : a0 + i * PI * 2 / n, d = z.ara(.6, .74), dx = Math.cos(a) * d, dz = Math.sin(a) * d; ekle('sandalye_' + cesit, [x + dx, 0, zz + dz], Math.atan2(-dx, -dz) + z.ara(-.28, .28), { masa: m }); }
  if (sem) { const s = [[], [-.55, -.95], [-.75, .8], , , [.95, .7]][m]; ekle('semsiye', [x + s[0], 0, zz + s[1]], z() * 6); }
});
for (let i = -4; i <= 4; i++) { if (i === 3) continue; ekle('duvar_' + (1 + (i & 1)), kiyida(KIYI.duvar, i * 2.4), yonB); } // i=3: rıhtıma çıkış
for (let i = -5; i <= 5; i++) ekle('rihtim_' + (1 + (i & 1)), kiyida(KIYI.kenar - .28, i * 2.4), yonB);
for (const s of [-7.5, -1.9, 4.2]) ekle('baba', kiyida(KIYI.kenar - .62, s), yonB + z.ara(-.4, .4));
ekle('bufe', [9.7, 0, -.9], -PI / 2); ekle('kara_tahta', [7.0, 0, 1.15], -PI / 2 + .35); ekle('damacana', [8.35, 0, .85], 1); ekle('damacana', [8.38, 0, 1.18], 2.4); ekle('kasa', [8.3, 0, -2.75], -1.4); ekle('kasa', [8.32, .272, -2.72], -1.62); ekle('supurge_kova', [8.7, 0, 1.75], 0);
ekle('saksi_dizisi', kiyida(KIYI.duvar - .42, -4.2), yonB + PI); ekle('saksi_dizisi', [7.75, 0, 2.3], -PI / 2); ekle('saksi_dizisi', kiyida(KIYI.duvar - .42, 6.2), yonB + PI);
ekle('bank', kiyida(KIYI.duvar - .75, -7.6), yonB); ekle('bank', kiyida(KIYI.duvar + 1.0, 3.4), yonB);
ekle('cop_kovasi', [-1.6, 0, -8.1], .4); ekle('fener', [-7.2, 0, 7.4], .2); ekle('fener', [-2.6, 0, -8.6], .5); ekle('fener', [9.6, 0, 6.8], 0); ekle('simit_arabasi', [2.6, 0, -8.5], PI - .25); ekle('bisiklet', [5.5, 0, -7.9], .25, { yatik: .07 });
for (const [x, zz, d] of [[-3.45, 2.95, .4], [-4.25, 2.5, 1.2], [-3.1, 4.9, 4.4]]) ekle('kursu', [x, 0, zz], d); ekle('kasa', [-3.5, 0, 3.62], .3); ekle('tepsi_askili', [-3.55, .272, 3.62], .8); ekle('semaver', [9.05 - .1, .99, .1], 0, { atla: true });
direkler.forEach((p, i) => ekle('direk', p, i)); isikIpleri.forEach((s, i) => ekle('ip_lamba_' + (i + 1), [(s.a[0] + s.b[0]) / 2, 0, (s.a[2] + s.b[2]) / 2]));
for (let i = esyalar.length - 1; i >= 0; i--) if (esyalar[i].atla) esyalar.splice(i, 1);

// Canlılar: canlilar.mjs canliDurum() kayıtları. kac: kaçarken döneceği yön (t'yi oyun doldurur)
const sn = m => esyalar.filter(e => e.masa === m), otur = (m, i) => sn(m)[i].konum, K = kiyida;
export const canlilar = [
  { tur: 'kedi', cins: 0, konum: [-1.35, 0, -.95], yon: 2.9, poz: 'otur', tohum: 3, kacYon: 2.2 }, { tur: 'kedi', cins: 1, konum: [otur(1, 0)[0], .462, otur(1, 0)[2]], yon: .8, poz: 'uyu', tohum: 5, kacYon: 1.9 },
  { tur: 'kedi', cins: 2, konum: [K(KIYI.duvar - .1, -3.3)[0], .495, K(KIYI.duvar - .1, -3.3)[2]], yon: 1.2, poz: 'otur', tohum: 8, kacYon: 1.35 }, { tur: 'kedi', cins: 1, konum: [7.3, 0, -1.9], yon: 3.4, poz: 'otur', tohum: 11, kacYon: 1.2 }, { tur: 'kedi', cins: 0, konum: [4.35, 0, -2.75], yon: 4, poz: 'uyu', tohum: 13, kacYon: .8 },
  ...Array.from({ length: 11 }, (_, i) => ({ tur: 'guvercin', cins: 0, konum: [-4.2 + z.ara(-1.6, 1.6), 0, 1.6 + z.ara(-1.4, 1.4)], yon: z() * 6, poz: 'yuru', tohum: 20 + i, kacYon: 2.6 + z.ara(-.5, .5) })),
  ...Array.from({ length: 5 }, (_, i) => ({ tur: 'guvercin', cins: 0, konum: [1.2 + z.ara(-1.4, 1.4), 0, -7.2 + z.ara(-.5, .5)], yon: z() * 6, poz: 'yuru', tohum: 40 + i, kacYon: 1.4 })),
  { tur: 'marti', cins: 0, konum: [K(KIYI.kenar - .62, -1.9)[0], .455, K(KIYI.kenar - .62, -1.9)[2]], yon: 3.6, poz: 'dur', tohum: 51, kacYon: 3.3 }, { tur: 'marti', cins: 0, konum: [K(KIYI.kenar - .5, 2)[0], .06, K(KIYI.kenar - .5, 2)[2]], yon: 1.9, poz: 'dur', tohum: 52, kacYon: 3.5 },
  ...[[-24, 7, 6, 13, 8], [-30, 10, -8, 18, 9], [-19, 5.2, 14, 10, 7.5], [-40, 14, 4, 24, 10]].map(([x, y, zz, r, h], i) => ({ tur: 'marti', cins: 0, konum: [x, y, zz], yon: 0, poz: 'suzul', yaricap: r, hiz: h, ters: i % 2, tohum: 60 + i })),
];
