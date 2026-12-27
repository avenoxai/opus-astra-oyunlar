// Ayaklı kesme cam şekerlik, içinde 14 küp şeker. Çap 11 cm, yükseklik 7.4 cm.
import { dondur, yuvarla, ny, dsil, donustur, birlestir, AY } from './ortak.mjs'; import { sekerParca } from './kup_seker.mjs'; import { YIGIN } from './seker_yigin.mjs';
export const ICPROFIL = [[0.0505, 0.0735], [0.0492, 0.060], [0.0452, 0.043], [0.036, 0.030], [0.018, 0.0245], [0, 0.0240]]; // fizik yığını da bunu kullanır
export function uret() {
  const dis = yuvarla([[0, 0.0015], [0.024, 0.0010], [0.028, 0, .001], [0.0315, 0.0004, .002], [0.030, 0.0045, .003], [0.0125, 0.0088, .006], [0.0125, 0.0135, .004], [0.020, 0.0170, .006], [0.040, 0.0265, .012], [0.0500, 0.0430, .02], [0.0540, 0.0600, .02], [0.0552, 0.0725, .003], [0.0540, 0.0745, .001], [0.0512, 0.0745, .001], ...ICPROFIL], 0.004, 4);
  const cam = dondur(dis, { dilim: ny(144, 48), malzeme: 'duz', tur: 'cam', renk: [0.96, 0.985, 0.98], puruz: 0.03, metal: 0, saydam: 'cam', kir: { adet: 110 }, kirisAci: 60,
    bozF: (r, y, a) => { const dista = r > 0.03 && y > 0.022 && y < 0.071; const s = Math.max(0, Math.sin((y - 0.022) / 0.049 * Math.PI)); return dista && r > 0.0505 - (0.0735 - y) * 0.35 ? [r - 0.0016 * s * (1 - Math.abs(Math.cos(a * 12)) ** 0.9), y] : [r, y]; } });
  const b = Math.max(3, Math.round(11 * AY.kalite)), S = YIGIN.map(([x, y, z, ...q], i) => donustur(sekerParca(31 + i, b), { konum: [x, y, z], q }));
  return { ad: 'sekerlik', parcalar: [cam, ...S], kutle: 0.42, carpisma: [dsil(0.030, 0.012), dsil(0.052, 0.050, [0, 0.0485, 0])] };
}
