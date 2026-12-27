// Çay tabağı: beyaz porselen, kenarda eğik kırmızı dilimler, iki ince kırmızı çizgi, altın ağız çizgisi. Çap 11.2 cm.
// Desen, sırın üstünde 0.04 mm kalın kapalı kabartma parçalardır (fırın çıkartması): köşe rengi desteği gerekmez.
import { dondur, sar, birlestir, yuvarla, tablo, ny, AY } from './ortak.mjs';
const BEYAZ = [1, 0.99, 0.965], KIRMIZI = [0.60, 0.016, 0.018], DILIM = 26, R0 = 0.0388, R1 = 0.0512, TAU = Math.PI * 2;
const UST = [[0, 0.0047], [0.008, 0.0047], [0.018, 0.0048], [0.0255, 0.0050], [0.0268, 0.0054], [0.0278, 0.0064], [0.0288, 0.0068], [0.0298, 0.0066], [0.0310, 0.0060], [0.0335, 0.0063], [0.0360, 0.0070], [0.0400, 0.0086], [0.0440, 0.0106], [0.0480, 0.0129], [0.0512, 0.0149], [0.0532, 0.0162], [0.0545, 0.0170], [0.0556, 0.01745], [0.0562, 0.0172]];
const Y = tablo(UST), oval = (r, a) => r * (1 + 0.0035 * Math.sin(2 * a + 0.6)), boz = (r, y, a) => [oval(r, a), y + 0.00022 * Math.sin(2 * a) * (y / 0.017)];
// çarpışma: ince taban + kutulardan halka. Bardak tabana oturur (dolu disk onu 12 mm havada tutuyordu)
const CARP = [{ tur: 'silindir', r: 0.030, h: 0.0051, konum: [0, 0.00255, 0] }, ...Array.from({ length: 10 }, (_, i) => { const f = i * Math.PI / 5; return { tur: 'kutu', yari: [0.0045, 0.0045, 0.0165], konum: [Math.cos(f) * 0.050, 0.0125, Math.sin(f) * 0.050], donme: [0, Math.sin(-f / 2), 0, Math.cos(-f / 2)] }; })];
export function uret() {
  const alt = [[0, 0.0020], [0.0205, 0.0018], [0.0215, 0.0003], [0.0222, 0], [0.0236, 0], [0.0243, 0.0004], [0.0252, 0.0022], [0.030, 0.0030], [0.036, 0.0042], [0.042, 0.0066], [0.048, 0.0101], [0.053, 0.0136], [0.0558, 0.0162]];
  const ust = []; for (let r = 0.0562; r > 0.0258; r -= 0.0014) ust.push([r, Y(r)]); ust.push([0.0250, Y(0.025)], [0.018, 0.0048], [0.008, 0.0047], [0, 0.0047]);
  const govde = dondur([...alt, ...ust], { dilim: ny(120, 24), malzeme: 'porselen', tur: 'seramik', renk: BEYAZ, puruz: 0.12, metal: 0, kir: { adet: 40, darbe: [-0.050, 0.014, 0.012] }, kirisAci: 70, bozF: boz });
  const nr = ny(10, 4), na = AY.kalite < 0.7 ? 2 : 4, L = [], SIR = { malzeme: 'porselen', tur: 'seramik', renk: KIRMIZI, puruz: 0.13, metal: 0, kir: { adet: 26 } }, kal = 0.00005;
  for (let d = 0; d < DILIM; d++) { // yaprak: dipte sivri, dışta dolgun, saat yönünde yatık
    const H = []; for (let i = 0; i <= nr; i++) { const t = i / nr, r = R0 + (R1 - R0) * t, gen = 0.40 * Math.sin(Math.min(1, t * 1.25 + 0.10) * Math.PI / 2) * (t > 0.88 ? Math.sqrt(Math.max(0.02, 1 - ((t - 0.88) / 0.125) ** 2)) : 1), orta = (d + 0.5) / DILIM * TAU + 0.30 * t + 0.05 * Math.sin(t * Math.PI), h = [];
      for (const k of [1, -1]) for (let j = 0; j <= na; j++) { const s = k > 0 ? j / na * 2 - 1 : 1 - j / na * 2, a = orta + s * gen * TAU / DILIM; const [q, y] = boz(r, Y(r), a); h.push([Math.cos(a) * q, y + (k > 0 ? kal : -0.00025), Math.sin(a) * q]); } H.push(h); }
    const kap = (h) => { const m = h.length; return h.map((p, i) => { const o = h[m - 1 - i]; return p.map((x, k) => (x + o[k]) / 2); }); }; H.unshift(kap(H[0])); H.push(kap(H[H.length - 1])); L.push(sar(H, { ...SIR, kirisAci: 60 })); }
  const cizgi = (a, b) => dondur([[a, Y(a) - 0.0002], [b, Y(b) - 0.0002], [b, Y(b) + kal], [a, Y(a) + kal], [a, Y(a) - 0.0002]], { ...SIR, dilim: ny(120, 24), bozF: boz, kir: { adet: 14 } });
  const altin = dondur(yuvarla([[0.0550, Y(0.0550) - 0.0002], [0.0562, 0.01665, .0001], [0.05655, 0.01700, .0003], [0.05640, 0.01755, .0003], [0.0556, 0.01762, .0002], [0.0550, Y(0.0550) + kal, .0001], [0.0550, Y(0.0550) - 0.0002]], 0.0002, 2), { dilim: ny(96, 24), malzeme: 'pirinc', tur: 'seramik', renk: [1, 0.96, 0.85], puruz: 0.15, metal: 1, kir: { adet: 20 }, bozF: boz });
  return { ad: 'cay_tabagi', parcalar: [govde, birlestir(L), cizgi(0.0370, 0.0376), cizgi(0.0524, 0.0530), altin], kutle: 0.085, carpisma: CARP };
}
