// Genç at kestanesi / çınar: gerçek dal iskeleti (uzay sömürgeleştirme) + kıvrık yapraklar. Yapraklar arkadan ışık geçirir.
import { Y, zar, birim, esya, silC, PI } from './ortak.mjs'; import { cinarUret, GENC } from '../../agac/cinar.js';
const cap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function agac({ ad = 'agac_genc', tohum = 5, yaprak = 3800, boy = [.18, .31], tac = 2.4, H = 6.6, renk = [[.52, .36, .07], [.62, .24, .035], [.24, .27, .05], [.60, .44, .10]], sade = true, cekici = 760 } = {}) {
  const a = cinarUret({ ...GENC, tohum, boy: H, tac, cekici, yaprak, yaprakBoy: boy, sade, govdeR: .11 }), d = a.dal, kalin = Math.floor(d.kalinSon / 3) * 3, z = zar(tohum * 7 + 1);
  const govde = { malzeme: 'kabuk', renk: [.62, .55, .46], tur: 'ahsap', damar: [0, 1, 0], kati: false, kir: { adet: 40 }, uvSabit: true, konum: Float32Array.from(d.konum), normal: Float32Array.from(d.normal), uv: Float32Array.from(d.uv), dizin: Uint32Array.from(d.dizin.subarray(0, kalin || d.dalSon)) };
  // kullanılmayan köşeleri at
  { const h = new Map(), S = []; govde.dizin = govde.dizin.map(i => { let k = h.get(i); if (k === undefined) { k = S.length; h.set(i, k); S.push(i); } return k; }); for (const [q, n] of [['konum', 3], ['normal', 3], ['uv', 2]]) { const s = govde[q], o = new Float32Array(S.length * n); S.forEach((i, j) => { for (let e = 0; e < n; e++) o[j * n + e] = s[i * n + e]; }); govde[q] = o; } for (let i = 1; i < govde.konum.length; i += 3) govde.konum[i] = Math.max(0, govde.konum[i]); }
  const B = a.yaprak, F = new Float32Array(B.buffer || B, B.byteOffset || 0, (B.byteLength) >> 2), n = a.yaprakSay, G = renk.map(() => ({ K: [], N: [], U: [], D: [] }));
  for (let i = 0; i < n; i++) { const x = F[i * 8], y = F[i * 8 + 1], zz = F[i * 8 + 2], b = F[i * 8 + 3]; const g = G[Math.min(3, (z() * .55 + (Math.sin(x * 1.3 + tohum) * Math.cos(zz * 1.7 + y) * .5 + .5) * .45) * 4 | 0)], dis = birim([x + z.ara(-.8, .8), z.ara(-.9, .25), zz + z.ara(-.8, .8)]), ust = birim([z.ara(-.6, .6) + x * .15, 1, z.ara(-.6, .6) + zz * .15]), yan = birim(cap(dis, ust)), nn = cap(yan, dis);
    const p = (u, v, h) => [x + dis[0] * u * b + yan[0] * v * b + nn[0] * h * b, y + dis[1] * u * b + yan[1] * v * b + nn[1] * h * b, zz + dis[2] * u * b + yan[2] * v * b + nn[2] * h * b], o = g.K.length / 3;
    // beş köşeli çınar yaprağı: iki yan dilim, sivri orta dilim
    g.K.push(...p(0, 0, 0), ...p(.62, -.60, .12), ...p(.56, -.20, .03), ...p(1, z.ara(-.08, .08), -.15), ...p(.56, .20, .03), ...p(.62, .60, .12)); const nr = birim([nn[0] * .7 + x * .2, nn[1] * .7 + (y - H * .55) * .15 + .3, nn[2] * .7 + zz * .2]); for (let k = 0; k < 6; k++) g.N.push(...nr); g.U.push(0, 0, .1, .08, .1, .03, .2, 0, .1, -.03, .1, -.08); g.D.push(o, o + 2, o + 1, o, o + 3, o + 2, o, o + 4, o + 3, o, o + 5, o + 4); }
  const L = G.map((g, i) => ({ malzeme: 'kumas', renk: renk[i], tur: 'yaprak', damar: [0, 1, 0], puruz: .6, kati: false, kir: { adet: 44 }, uvSabit: true, konum: new Float32Array(g.K), normal: new Float32Array(g.N), uv: new Float32Array(g.U), dizin: new Uint32Array(g.D) }));
  return esya(ad, [govde, ...L.filter(p => p.dizin.length)], 260, [silC([0, 1.3, 0], .12, 2.6), silC([0, H * .62, 0], tac * .5, H * .5)], { kirik: 230, tur: 'yaprak' });
}
export const uret = () => agac();
