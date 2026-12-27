// Masaların düzeni. yerlesim() -> [{esya, kimlik, konum:[x,y,z] (dünya, eşyanın tabanı), donmeY, q:[x,y,z,w] (tam dönme; donmeY + eğim), ust, masa}]
// ust: üstünde durduğu şey ('masa0' ya da 'tavla0' gibi bir eşya kimliği); o yutulunca/devrilince üstündekiler de gider.
import { dizi } from './tavla.mjs';
export const MASALAR = [ // başlangıç masası + 6 komşu; x doğu, z güney. Kamera doğudan batıya bakar.
  { ad: 'masa0', esya: 'masa_mermer', konum: [0, 0, 0], donmeY: 0.0, ust: 0.735 },
  { ad: 'masa1', esya: 'masa_ahsap', konum: [-2.15, 0, -1.25], donmeY: 0.22, ust: 0.745, ortu: true },
  { ad: 'masa2', esya: 'masa_mermer', konum: [-2.45, 0, 1.30], donmeY: 1.1, ust: 0.735 },
  { ad: 'masa3', esya: 'masa_ahsap', konum: [0.35, 0, -2.35], donmeY: -0.12, ust: 0.745 },
  { ad: 'masa4', esya: 'masa_mermer', konum: [0.20, 0, 2.40], donmeY: 2.0, ust: 0.735 },
  { ad: 'masa5', esya: 'masa_ahsap', konum: [2.40, 0, -0.95], donmeY: 0.4, ust: 0.745, ortu: true },
  { ad: 'masa6', esya: 'masa_mermer', konum: [2.25, 0, 1.55], donmeY: 0.7, ust: 0.735 },
];
export const KAMERA_ILK = { goz: [0.545, 0.915, 0.080], hedef: [0.0, 0.758, 0.0], fov: 40 }; // batıya, güneşe karşı
// yerel düzen: [eşya, x, z, dönme, y?, eğim?] eğim: yerel z ekseni çevresinde (rad), dönmeden önce
const tabakSeker = (ad, x, z, a) => [ad, x + Math.cos(a) * 0.0340, z + Math.sin(a) * 0.0340, -a, 0.0118, 0.30]; // tabağın içinde, bardağın dibinde küp şeker (kenardan taşmaz)
const M0 = [ // kamera doğudan batıya bakar: ortası deniz ve gök için boş, bardak solda güneşin önünde, bakır ve çelik sağda
  ['cay_tabagi', 0.150, 0.108, 0.3], ['bardak', 0.150, 0.108, 0.2, 0.0048], ['kasik', 0.226, 0.112, 1.35],
  ['kup_seker', 0.228, -0.124, 0.55], // bardağın tabağında ve yolunda şeker yok: kırılırken araya toz girmesin
  ['cay_tabagi', 0.130, -0.112, 1.1], ['bardak', 0.130, -0.112, 1.2, 0.0048], ['kup_seker', 0.192, -0.171, 0.35], ['kup_seker_2', 0.177, -0.190, 1.2], /* tabağın içine konan küp ince tabağın altına düşüyordu: yanında dursun */ ['simit', 0.012, 0.238, 0.4], ['caydanlik', -0.030, -0.200, 2.45], ['semaver', -0.200, -0.140, 0.35],
  ['gozluk', -0.160, 0.120, 1.2],
  ['para_0', 0.292, -0.092, 0.4], ['para_1', 0.309, -0.113, 1.9], ['para_2', 0.272, -0.118, 2.6], ['tesbih', 0.215, 0.205, 0.9], ['zar', 0.236, -0.070, 0.4], ['zar', 0.216, -0.054, 1.1],
];
const D = {
  masa1: [['semaver', -0.12, -0.10, 0.5], ['cay_tabagi', 0.16, 0.06, 1], ['bardak', 0.16, 0.06, 0, 0.0048], ['cay_tabagi', -0.10, 0.21, 2], ['bardak', -0.10, 0.21, 0, 0.0048], ['sekerlik', 0.06, -0.12, 0.3], ['kahvalti_tabagi', 0.065, 0.225, 0.7], ['kasik', 0.25, 0.15, 1.3]],
  masa2: [['caydanlik_emaye', -0.08, -0.06, 0.6], ['cay_tabagi', 0.17, 0.05, 0], ['bardak', 0.17, 0.05, 0, 0.0048], ['cay_tabagi', 0.02, 0.21, 0], ['bardak', 0.02, 0.21, 0, 0.0048], ['simit_isirik', 0.14, -0.15, 1.2], ['pecetelik', -0.20, 0.13, 0.9], ['gozluk', -0.03, 0.09, 0.3]],
  masa3: [['gazete', -0.12, 0.08, 0.35], ['gozluk', -0.11, 0.07, 1.2, 0.0145], ['cay_tabagi', 0.16, 0.12, 0], ['bardak', 0.16, 0.12, 0, 0.0048], ['kolonya', 0.20, -0.16, 0.4], ['saksi', -0.02, -0.22, 0], ['tuzluk', 0.08, -0.14, 0], ['biberlik', 0.035, -0.125, 0], ['anahtar', 0.05, 0.25, 0.8]],
  masa4: [['saksi', 0.02, -0.02, 0], ['kahvalti_tabagi', 0.10, -0.19, 0.4], ['cay_tabagi', -0.14, -0.15, 0], ['bardak', -0.14, -0.15, 0, 0.0048], ['kasik', -0.13, -0.075, 0.3], ['simit', -0.17, 0.08, 2], ['pecetelik', 0.17, 0.06, 1.3], ['tuzluk', 0.09, 0.14, 0], ['biberlik', 0.05, 0.16, 0], ['anahtar', -0.02, 0.26, 2]],
  masa5: [['tavla', -0.10, 0.02, 1.5708], ['cay_tabagi', 0.19, 0.13, 0], ['bardak', 0.19, 0.13, 0, 0.0048], ['cay_tabagi', 0.15, -0.20, 0], ['bardak', 0.15, -0.20, 0, 0.0048], ['tesbih', 0.21, -0.03, 1.7], ['kolonya', 0.30, 0.28, 0.2]],
  masa6: [['gazete', 0.08, 0.08, -0.5], ['cay_tabagi', -0.13, -0.10, 0], ['bardak', -0.13, -0.10, 0, 0.0048], ['sekerlik', 0.08, -0.17, 0], ['para_0', -0.13, 0.05, 0], ['para_2', -0.155, 0.067, 1], ['anahtar', -0.16, 0.18, 1.1]],
};
const dq = (y, e = 0) => { const a = Math.sin(y / 2), b = Math.cos(y / 2), c = Math.sin(e / 2), d = Math.cos(e / 2); return [a * c, a * d, b * c, b * d]; }; // önce eğim (z), sonra dönme (y)
export function yerlesim({ masalar = MASALAR.length, tohum = 9 } = {}) {
  const o = [];
  for (const m of MASALAR.slice(0, masalar)) {
    o.push({ esya: m.esya, kimlik: m.ad, konum: [...m.konum], donmeY: m.donmeY, q: dq(m.donmeY), ust: 'zemin', masa: m.ad }); if (m.ortu) o.push({ esya: 'ortu', kimlik: m.ad + '_ortu', konum: [...m.konum], donmeY: m.donmeY, q: dq(m.donmeY), ust: m.ad, masa: m.ad });
    const y0 = m.ust + (m.ortu ? 0.0027 : 0), don = m.ad === 'masa0' ? 0 : m.donmeY, c = Math.cos(don), s = Math.sin(don); let tabak = null;
    (m.ad === 'masa0' ? M0 : D[m.ad] || []).forEach(([esya, x, w, r, y = 0, egim = 0], i) => {
      const k = [m.konum[0] + x * c + w * s, y0 + y, m.konum[2] - x * s + w * c], kimlik = `${m.ad}_${esya}_${i}`; const ustu = (esya === 'bardak' || (y > 0 && esya !== 'gozluk')) && tabak ? tabak : m.ad; if (esya === 'cay_tabagi') tabak = kimlik;
      o.push({ esya, kimlik, konum: k, donmeY: r + don, q: dq(r + don, egim), ust: ustu, masa: m.ad });
      if (esya === 'tavla') { const a = r + don, ca = Math.cos(a), sa = Math.sin(a); dizi(tohum + i).forEach((d, q) => { const [p, h, v] = d.konum; o.push({ esya: d.esya, kimlik: `${kimlik}_${q}`, konum: [k[0] + p * ca + v * sa, k[1] + h, k[2] - p * sa + v * ca], donmeY: d.donmeY + a, q: dq(d.donmeY + a), ust: kimlik, masa: m.ad }); }); }
    });
  }
  return o;
}
