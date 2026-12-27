// Etiketsiz kolonya şişesi: yassı dikdörtgen cam, kalın dip, limon sarısı kolonya, yaldızlı kapak. 17.6 cm.
import { sar, dondur, donustur, kosegen, yuvarla, ny, dkutu, dsil } from './ortak.mjs';
const kes = (w, h, r, y, m = 5) => kosegen(w, h, r, m).map(([x, z]) => [x, y, -z]);
export function uret() {
  const W = 0.062, D = 0.034, R = 0.007, dis = [], gecis = (y, k) => { // omuzdan boyuna yuvarlaklaşma
    const w = W + (0.0190 - W) * k, d = D + (0.0190 - D) * k, r = R + (0.0094 - R) * k; return kes(w, d, Math.min(r, d / 2 - 1e-4, w / 2 - 1e-4), y); };
  dis.push(kes(0.002, 0.001, 0.0002, 0.0012), kes(W - 0.016, D - 0.012, 0.004, 0.0010), kes(W - 0.006, D - 0.006, 0.0055, 0), kes(W - 0.002, D - 0.002, 0.0065, 0.0006), kes(W, D, R, 0.0030)); for (const y of [0.02, 0.05, 0.08, 0.108]) dis.push(kes(W, D, R, y)); for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; dis.push(gecis(0.108 + 0.0235 * Math.sin(a) ** 1.0, (1 - Math.cos(a)) ** 1.15)); } dis.push(gecis(0.1420, 1), gecis(0.1425, 1).map(([x, y, z]) => [x * 0.94, y, z * 0.94]));
  const ic = []; for (const [w, d, r, y] of [[0.0150, 0.0150, 0.0074, 0.1425], [0.0150, 0.0150, 0.0074, 0.1330], [0.030, 0.022, 0.008, 0.1290], [0.047, 0.027, 0.007, 0.1200], [W - 0.0060, D - 0.0060, 0.0045, 0.107], [W - 0.0060, D - 0.0060, 0.0045, 0.013], [W - 0.0085, D - 0.0085, 0.0035, 0.0098], [0.002, 0.001, 0.0002, 0.0108]]) ic.push(kes(w, d, r, y));
  const cam = sar([...dis, ...ic], { malzeme: 'duz', tur: 'cam', saydam: 'cam', renk: [0.965, 0.985, 0.975], puruz: 0.02, metal: 0, kir: { adet: 100 }, kirisAci: 48 });
  const s = 0.00005, L = [[0.002, 0.001, 0.0002, 0.0109], [W - 0.0086, D - 0.0086, 0.0034, 0.0099], [W - 0.0061, D - 0.0061, 0.0044, 0.0131], [W - 0.0061, D - 0.0061, 0.0044, 0.0880], [W - 0.0063, D - 0.0063, 0.0043, 0.0886], [W - 0.0090, D - 0.0090, 0.0033, 0.0880], [0.002, 0.001, 0.0002, 0.0880]]; void s;
  const sivi = sar(L.map(a => kes(...a)), { malzeme: 'duz', tur: 'sivi', saydam: 'sivi', renk: [0.90, 0.80, 0.30], puruz: 0.02, metal: 0, kir: { adet: 20 }, kirisAci: 48 });
  const n = ny(72, 24), kapak = donustur(dondur(yuvarla([[0, 0], [0.0122, 0, .0006], [0.0125, 0.0040, .0004], [0.0118, 0.0046, .0004], [0.0121, 0.0056, .0004], [0.0121, 0.0290, .0018], [0, 0.0300]], 0.0008, 3), { malzeme: 'pirinc', renk: [1, 0.95, 0.86], puruz: 0.22, metal: 1, tur: 'celik', dilim: n, kir: { adet: 8 }, bozF: (r, y, a, j) => [r - (y > 0.0058 && y < 0.0275 && r > 0.011 ? (j & 1 ? 0.0004 : 0) : 0), y] }), { konum: [0, 0.1360, 0] });
  return { tur: 'cam', ad: 'kolonya', parcalar: [cam, sivi, kapak], kutle: 0.41, carpisma: [dkutu([0, 0.060, 0], [0.031, 0.060, 0.017]), dsil(0.0125, 0.050, [0, 0.142, 0])] };
}
