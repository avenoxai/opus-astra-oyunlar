// Çift katlı çaydanlık: alt demlik (su) + üst demlik. uret({emaye:true}) lacivert emaye, yoksa paslanmaz çelik. Emzik +x yönünde.
import { dondur, supur, egri, yuvarla, ny, oturt, dsil, tablo, daire, donustur, kosegen, boru, dkutu } from './ortak.mjs';
const SIYAH = { malzeme: 'duz', renk: [0.018, 0.017, 0.016], puruz: 0.34, metal: 0, tur: 'ahsap', kir: { adet: 10 } };
function govde(prof, o, dilim = 72) { return dondur(prof, { dilim: ny(dilim), kirisAci: 50, bozF: (r, y, a) => [r * (1 + 0.0022 * Math.sin(2 * a + 1) + 0.0012 * Math.sin(5 * a)), y], ...o }); }
function emzik(P, r0, r1, o) { // S kıvrımlı, dipte geniş, ağzı eğik kesik ve kalın dudaklı
  const yol = egri(P, 7), n = yol.length, R = tablo([[0, r0], [0.35, r0 * 0.66], [0.75, r1 * 1.05], [0.93, r1], [1, r1 * 1.14]]);
  const dis = supur([...yol], (t) => daire(R(t) * 0.92, R(t), ny(20, 8)), { ...o, ucAcik: true, ust: [0, 1, 0] });
  const ic = supur(yol.slice(Math.floor(n * 0.6)).map((p, i, a) => i === a.length - 1 ? p.map((x, k) => x + (p[k] - a[i - 1][k]) * 0.02) : p), (t) => { const q = R(0.6 + 0.4 * t); const s = t > 0.95 ? 0.93 : 0.84; return daire(q * 0.92 * s, q * s, ny(20, 8)); }, { ...o, ucAcik: true, ters: true, kati: false, kir: { adet: 3 } });
  const u = yol[n - 1], v = yol[n - 2], T = [u[0] - v[0], u[1] - v[1], 0], l = Math.hypot(...T), a = Math.atan2(T[1], T[0]); void l;
  const dudak = donustur(dondur(yuvarla([[r1 * 1.03, -0.0008], [r1 * 1.2, -0.0006], [r1 * 1.2, 0.0008], [r1 * 1.03, 0.0009], [r1 * 1.02, 0], [r1 * 1.03, -0.0008]], 0.0005, 2), { ...o, dilim: ny(20, 8) }), { q: [0, 0, Math.sin((a - Math.PI / 2) / 2), Math.cos((a - Math.PI / 2) / 2)], konum: u });
  return [dis, ic, dudak];
}
function kulp(P, en, kal, o) { const yol = egri(P, 7), W = tablo([[0, 0.72], [0.12, 0.85], [0.5, 1.08], [0.88, 0.88], [1, 0.72]]); return supur(yol, (t) => daire(en / 2 * W(t), kal / 2 * W(t), ny(16, 8), 0.72), { ...o, ust: [0.02, 0, 1], damar: [0, 1, 0] }); }
const topuz = (y, s, o = SIYAH) => donustur(dondur([[0, 0], ...egri([[0.0078, 0], [0.0064, 0.0025], [0.0060, 0.0055], [0.0078, 0.0085], [0.0116, 0.0112], [0.0136, 0.0150], [0.0127, 0.0191], [0.0088, 0.0220], [0.0040, 0.0231]], 4), [0, 0.0233]], { ...o, dilim: ny(28) }), { konum: [0, y, 0], olcek: s });
export function uret({ emaye = false } = {}) {
  const M = emaye ? { malzeme: 'duz', renk: [0.012, 0.035, 0.14], puruz: 0.14, metal: 0, tur: 'celik', kir: { adet: 18 } } : { malzeme: 'celik_parlak', renk: [1, 1, 1], puruz: 0.13, metal: 1, tur: 'celik', kir: { adet: 18 } };
  const C = { malzeme: 'celik_parlak', renk: [1, 1, 1], puruz: 0.12, metal: 1, tur: 'celik', kir: { adet: 6 } }, P = [];
  // --- alt gövde: r 8.6, y 0..11 ---
  P.push(govde([...yuvarla([[0, 0.0014], [0.068, 0.0010], [0.0745, 0, .002], [0.0785, 0.0012, .002], [0.0800, 0.0050, .003], [0.0862, 0.0300, .03], [0.0868, 0.0560, .03], [0.0800, 0.0820, .03], [0.0660, 0.0985, .015], [0.0615, 0.1015, .003], [0.0615, 0.1062, .001], [0.0632, 0.1068, .0006], [0.0632, 0.1084, .0006], [0.0600, 0.1090]], 0.003, 6)], M));
  P.push(...emzik([[0.074, 0.030, 0], [0.100, 0.040, 0], [0.117, 0.062, 0], [0.128, 0.088, 0], [0.143, 0.103, 0]], 0.0185, 0.0088, M));
  P.push(kulp([[-0.076, 0.088, 0], [-0.093, 0.0975, 0], [-0.116, 0.0935, 0], [-0.1245, 0.070, 0], [-0.117, 0.044, 0], [-0.098, 0.029, 0], [-0.083, 0.028, 0]], 0.021, 0.0115, SIYAH));
  for (const [x, y, e] of [[-0.0775, 0.0885, -0.35], [-0.0845, 0.0282, 0.1]]) { P.push(donustur(dondur(yuvarla([[0, -0.006], [0.0086, -0.006], [0.0086, 0.006], [0, 0.0066]], 0.0016, 3), { ...C, dilim: ny(18) }), { konum: [x, y, 0], donme: [0, 0, Math.PI / 2 + e], olcek: [0.72, 1, 1.35] })); }
  // --- üst demlik: alt ağıza oturur, y0 = 0.1065 ---
  const y0 = 0.1068, U = [];
  U.push(govde([...yuvarla([[0, 0.0012], [0.054, 0.0008], [0.0575, 0, .001], [0.0590, 0.0016, .001], [0.0600, 0.0075, .003], [0.0672, 0.0240, .02], [0.0668, 0.0440, .025], [0.0590, 0.0640, .02], [0.0480, 0.0740, .008], [0.0452, 0.0762, .002], [0.0452, 0.0792, .0008], [0.0466, 0.0797, .0005], [0.0466, 0.0809, .0005], [0.0440, 0.0814]], 0.003, 6)], M, 64));
  U.push(...emzik([[0.057, 0.026, 0], [0.077, 0.034, 0], [0.091, 0.051, 0], [0.100, 0.070, 0], [0.1125, 0.082, 0]], 0.0145, 0.0068, M));
  U.push(kulp([[-0.056, 0.066, 0], [-0.071, 0.0745, 0], [-0.090, 0.0715, 0], [-0.0975, 0.052, 0], [-0.091, 0.031, 0], [-0.076, 0.020, 0], [-0.0635, 0.020, 0]], 0.018, 0.010, SIYAH));
  for (const [x, y, e] of [[-0.0572, 0.0665, -0.35], [-0.0652, 0.0202, 0.1]]) U.push(donustur(dondur(yuvarla([[0, -0.005], [0.0072, -0.005], [0.0072, 0.005], [0, 0.0056]], 0.0014, 3), { ...C, dilim: ny(18) }), { konum: [x, y, 0], donme: [0, 0, Math.PI / 2 + e], olcek: [0.72, 1, 1.35] }));
  // kapak: basık kubbe + basamak + topuz
  U.push(govde(yuvarla([[0, 0.0806], [0.0438, 0.0804], [0.0485, 0.0806, .0006], [0.0490, 0.0816, .0006], [0.0478, 0.0826, .001], [0.0440, 0.0838, .003], [0.0300, 0.0905, .02], [0.0150, 0.0938, .01], [0.0080, 0.0944], [0, 0.0945]], 0.002, 5), M, 64), topuz(0.0942, 1));
  P.push(...U.map(p => donustur(p, { konum: [0, y0, 0], donme: [0, 0.07, 0] })));
  return { ad: emaye ? 'caydanlik_emaye' : 'caydanlik', parcalar: P, kutle: 2.4, carpisma: [dsil(0.085, 0.106), dsil(0.066, 0.110, [0, 0.160, 0]), dkutu([-0.105, 0.062, 0], [0.020, 0.036, 0.010]), dkutu([0.112, 0.066, 0], [0.026, 0.036, 0.012])] };
}
