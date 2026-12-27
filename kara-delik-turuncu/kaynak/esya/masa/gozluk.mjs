// Tel çerçeve gözlük, sapları açık duruyor. Genişlik 13.6 cm, camlar +x'e bakar.
import { sar, boru, egri, ny, oturt, dondur, donustur, kutu, supur, daire, yuvarla, dkutu, tablo } from './ortak.mjs';
export function uret() {
  const P = [], M = { malzeme: 'pirinc', renk: [1, 0.93, 0.85], puruz: 0.16, metal: 1, tur: 'celik', kir: { adet: 6 } }, cer = (a) => { const c = Math.cos(a), s = Math.sin(a); const w = 0.0245 + 0.0006 * c, h = s < 0 ? 0.0225 : 0.0205; return [Math.sign(c) * Math.abs(c) ** 0.88 * w, Math.sign(s) * Math.abs(s) ** 0.9 * h]; };
  const egim = 0.10;
  for (const s of [1, -1]) {
    const zc = s * 0.0335, n = ny(48, 20), yol = Array.from({ length: n }, (_, i) => { const [u, v] = cer(i / n * Math.PI * 2); return [-((zc + s * u) ** 2) * 1.3 - v * egim, v, zc + s * u]; });
    P.push(supur(yol, () => daire(0.0009, 0.0011, 10), { ...M, kapaliYol: true, ust: [1, 0, 0] }));
    // cam: hafif bombeli mercek
    const H = []; for (const [r, k] of [[0.0001, 1], [0.35, 1], [0.7, 1], [0.985, 1], [0.985, -1], [0.7, -1], [0.35, -1], [0.0001, -1]]) H.push(Array.from({ length: n }, (_, i) => { const [u, v] = cer(i / n * Math.PI * 2), z = zc + s * u * r, y = v * r; return [-(z ** 2) * 1.3 - y * egim + 0.0016 * (1 - r * r) + k * 0.0007, y, z]; }));
    P.push(sar(H, { malzeme: 'duz', tur: 'cam', renk: [0.97, 0.985, 0.975], puruz: 0.02, metal: 0, saydam: 'cam', kir: { adet: 36 }, kirisAci: 50, ters: s < 0 }));
    // burun yastığı
    P.push(boru([[-0.0010, 0.002, s * 0.0110], [-0.0055, 0.000, s * 0.0092], [-0.0085, -0.003, s * 0.0084]], 0.0005, { ...M, dilim: 6 })); P.push(donustur(dondur(yuvarla([[0, -0.0006], [0.0034, -0.0004, .0004], [0.0034, 0.0004, .0004], [0, 0.0008]], 0.0004, 2), { malzeme: 'duz', tur: 'cam', renk: [0.8, 0.78, 0.7], puruz: 0.2, metal: 0, dilim: 16, kir: { adet: 4 } }), { konum: [-0.0092, -0.0035, s * 0.0084], donme: [s * 1.25, 0, 0.2], olcek: [1, 1, 1.8] }));
    // menteşe ve sap; uç asetat, kulağa doğru kıvrık
    const x0 = -((0.0590) ** 2) * 1.3, zm = s * 0.0625; P.push(boru([[x0 + 0.0003, 0.0085, s * 0.0572], [x0 + 0.001, 0.0092, s * 0.0605], [x0 - 0.002, 0.0092, zm + s * 0.0004], [x0 - 0.006, 0.0092, zm + s * 0.0006]], 0.0012, { ...M, dilim: 8 }));
    P.push(donustur(dondur([[0, -0.0024], [0.0013, -0.0024], [0.0013, 0.0024], [0, 0.0024]], { ...M, dilim: 10 }), { konum: [x0 - 0.0045, 0.0092, zm - s * 0.0008] }));
    const sap = [[x0 - 0.005, 0.0092, zm + s * 0.0004], [-0.045, 0.0088, s * 0.0650], [-0.082, 0.0070, s * 0.0655], [-0.104, 0.0020, s * 0.0645], [-0.120, -0.0085, s * 0.0628], [-0.131, -0.0205, s * 0.0610]];
    P.push(supur(egri(sap.slice(0, 4), 8), () => daire(0.0006, 0.0010, 8), { ...M, ust: [0, 1, 0] })); const W = tablo([[0, 0.0014], [0.25, 0.0021], [0.75, 0.0027], [1, 0.0022]]); P.push(supur(egri(sap.slice(2), 7), (t) => daire(0.0013, W(t), 12), { malzeme: 'duz', tur: 'ahsap', renk: [0.10, 0.035, 0.012], puruz: 0.18, metal: 0, kir: { adet: 6 }, ust: [0.3, 1, 0] }));
  }
  P.push(boru([[-0.0004, 0.0040, -0.0098], [0.0016, 0.0078, -0.0060], [0.0022, 0.0090, 0], [0.0016, 0.0078, 0.0060], [-0.0004, 0.0040, 0.0098]], 0.0011, { ...M, dilim: 10, bolum: 20 }));
  return { tur: 'celik', ad: 'gozluk', parcalar: oturt(P), kutle: 0.024, carpisma: [dkutu([0.055, 0.022, 0], [0.008, 0.022, 0.066]), dkutu([-0.010, 0.026, 0.064], [0.06, 0.012, 0.003]), dkutu([-0.010, 0.026, -0.064], [0.06, 0.012, 0.003])] };
}
