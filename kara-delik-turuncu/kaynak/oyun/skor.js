// Skor: yutulan her şeyin puanı, yutulduğu oyun saatiyle birlikte yazılır. Gösterilen skor T'nin işlevidir: zaman geri akınca puan da geri verilir.
import { adi } from './puan.js';
const YER = 'kara-delik.en-iyi', OTEKI = 50000;
export function skorKur() {
  const Z = [-1], P = [0]; let enIyi = 0, basta = 0; /* basta: bu oyunun başındaki rekor */
  try { enIyi = Math.max(0, Math.floor(+localStorage.getItem(YER) || 0)); } catch { } basta = enIyi;
  const K = {
    get enIyi() { return enIyi; }, get rekor() { return basta; }, get son() { return P[P.length - 1]; },
    ekle(T, p) { const n = Z.length - 1; if (T <= Z[n]) P[n] += p; else { Z.push(T); P.push(P[n] + p); } },
    // yutma olayı -> { ad, puan, buyuk } ya da null
    olay(o, n) { let e = null; if (o.tip === 'yakalandi') { e = adi({ ...o, ad: o.ad ?? n?.esya?.ad, tur: o.tur ?? n?.esya?.tur }); } else if (o.tip === 'birlesti' && !o.kayip) e = { ad: 'ikinci kara delik', puan: OTEKI, buyuk: true }; if (e) K.ekle(o.T, e.puan); return e; },
    buda(T) { while (Z.length > 1 && Z[Z.length - 1] > T) { Z.pop(); P.pop(); } },
    oku(T) { let a = 0, b = Z.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (Z[m] <= T) a = m; else b = m - 1; } return P[a]; },
    // oyunun ulaştığı skoru rekorla karşılaştırır ve saklar; yeni rekorsa true
    sakla(p) { p = Math.floor(p); if (p <= enIyi) return p === enIyi && p > basta; enIyi = p; try { localStorage.setItem(YER, String(p)); } catch { } return p > basta; },
    yeniOyun() { basta = enIyi; },
  };
  return K;
}
