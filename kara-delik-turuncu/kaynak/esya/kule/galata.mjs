// Galata Kulesi: taş taş örgü. Her örnek bir taş/tuğla/kiriş/levha; konum silindirik (açı, yarıçap, yükseklik), taban merkezi 0.
// Örnek = [a, r, y, tohum | yarım açı, yarım boy, derinlik, eğim dr/dy | renk rgb, malzeme | tip, grup, z, -]
// tip: 0 kabuk taşı 1 çekirdek 2 iç duvar 3 ahşap (düz: a=dönüş, r=x) 4 kurşun levha 5 demir 6 cam 7 altın 8 tuğla 9 kesme taş
import { zar } from '../../cekirdek/mat.js'; import { MALZEME_NO as M } from '../../doku/liste.js';
export const OLCU = { r0: 8.23, r1: 8.0, govde: 41.4, balkon: 43, kasnak: 6.6, sacak: 47.7, kulah: 48.5, tepe: 62.6, alem: 67.3, ic: 4.48 };
const O = OLCU, TAU = Math.PI * 2; export const govdeR = (y) => O.r0 + (O.r1 - O.r0) * Math.min(1, Math.max(0, y / O.govde));
const TAS = [[.44, .38, .29], [.40, .345, .27], [.36, .32, .26], [.47, .42, .33], [.33, .30, .255], [.42, .35, .25], [.38, .355, .31], [.29, .26, .22], [.50, .45, .37], [.41, .33, .235]], TUGLA = [[.33, .17, .115], [.37, .205, .14], [.29, .15, .10], [.40, .245, .17]];
export function galataUret({ kapiAci = 1.2 } = {}) {
  const z = zar(1348), L = { tas: [], kutu: [], ic: [], levha: [], cam: [], demir: [], alem: [] };
  const koy = (g, a, r, y, da, h, d, eg, c, m, tip, grup = 0, zz = 0) => L[g].push(a, r, y, z(), da, h, d, eg, c[0], c[1], c[2], m, tip, grup, zz, 0);
  const ton = (c, k = .16) => { const v = 1 + (z() - .5) * 2 * k, s = (z() - .5) * .05; return [c[0] * v * (1 + s), c[1] * v, c[2] * v * (1 - s)]; }, tas = () => ton(z.sec(TAS)), tugla = () => ton(z.sec(TUGLA), .2);
  // --- açıklıklar: a, y0 (denizlik), hw (yarım en), yk (üzengi yüksekliği), kemer mi, r (duvar yüzü), t (söve kalınlığı), cins
  const AC = []; const ac = (a, y0, hw, yk, kemer, t, cins, r = 0) => AC.push({ a, y0, hw, yk, kemer, t, cins, r: r || govdeR(y0) });
  ac(kapiAci, 1.9, .85, 4.2, true, .55, 'kapi');
  [[9.4, 5, .3], [14.6, 4, 1.05], [20.2, 6, .1], [25.0, 5, .75], [29.8, 6, .52]].forEach(([y, n, f], k) => { for (let i = 0; i < n; i++) ac(f + i / n * TAU + (z() - .5) * .16, y + (z() - .5) * .5, k > 2 ? .5 : .42, y + (k > 2 ? 1.75 : 1.4), true, .34, 'kucuk'); });
  for (let i = 0; i < 7; i++) { const a = kapiAci + .9 + i * .83, y = 5.6 + i * 3.7; if (!AC.some(o => Math.abs(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a))) < .2 && y < o.yk + 1.2 && y + 1.4 > o.y0)) ac(a, y, .17, y + 1.1, false, .22, 'yarik'); } // merdiven yarıkları
  for (let i = 0; i < 14; i++) ac(i / 14 * TAU + .1, 35.7, .92, 38.15, true, .5, 'buyuk'); for (let i = 0; i < 14; i++) ac(i / 14 * TAU + .1, 43.35, .82, 45.75, true, .42, 'buyuk', O.kasnak);
  const fark = (a, b) => { const d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); };
  // bir sıranın açıklıklarca kesilen açı aralıkları
  const kesik = (y0, y1, ust) => { const K = []; for (const o of AC) { if (ust !== (o.r === O.kasnak)) continue; const tepe = o.yk + (o.kemer ? o.hw : 0); if (y1 < o.y0 + .02 || y0 > tepe - .02) continue; let w = o.hw + .06; if (o.kemer && y0 > o.yk) w = Math.sqrt(Math.max(0, (o.hw + .1) ** 2 - (y0 - o.yk) ** 2)); if (w > .03) K.push([o.a, w / o.r]); } return K; };
  // sıra: [y0,y1] yüksekliğinde bir halka; boy: ortalama taş boyu, f(a, da, y, h) taşı koyar
  const sira = (y0, y1, r, boy, sac, K, f) => {
    const kes = K.map(([a, w]) => [((a - w) % TAU + TAU) % TAU, w * 2]).sort((p, q) => p[0] - q[0]); const araliklar = []; if (!kes.length) { const b = z() * TAU; araliklar.push([b, b + TAU]); } else for (let i = 0; i < kes.length; i++) { const [s, w] = kes[i], n = i + 1 < kes.length ? kes[i + 1][0] : kes[0][0] + TAU; if (n > s + w + .004) araliklar.push([s + w, n]); }
    for (const [b, s] of araliklar) { const uz = (s - b) * r, n = Math.max(1, Math.round(uz / boy)), p = []; let t = 0; for (let i = 0; i < n; i++) { const w = 1 + (z() - .5) * 2 * sac; p.push(w); t += w; } let a = b; for (const w of p) { const g = (s - b) * w / t; f(a + g / 2, g / 2, (y0 + y1) / 2, (y1 - y0) / 2); a += g; } }
  };
  // açıklığın altında ve üstünde kalan sıra parçaları (denizlik altı, kemer sırtı) düz taşla kapanır
  const dolgu = (y0, y1, ust) => { for (const o of AC) { if (ust !== (o.r === O.kasnak)) continue; const tepe = o.yk + (o.kemer ? o.hw : .3), w = o.hw + .1; if (y1 < o.y0 + .02 || y0 > tepe - .02) continue; if (y0 < o.y0 - .04) koy('kutu', o.a, o.r + .03, (y0 + o.y0) / 2, w / o.r, (o.y0 - y0) / 2, .9, 0, tas(), M.kaya, 9); if (y1 > tepe + .04) koy('kutu', o.a, o.r + .03, (y1 + tepe) / 2, w / o.r, (y1 - tepe) / 2, .9, 0, tas(), M.kaya, 9); } };
  // --- temel ve gövde kabuğu
  let y = -3; const kusak = [13.2, 17.17]; let ks = 0;
  while (y < O.govde - .2) {
    if (ks < 2 && y >= kusak[ks]) { for (let k = 0; k < 3; k++) { sira(y, y + .24, O.r0, .62, .15, kesik(y, y + .24, false), (a, da, ym, h) => koy('kutu', a, govdeR(ym) + .035, ym, da * .975, h * .9, .8, -.0055, tugla(), M.tugla, 8)); y += .24; } ks++; continue; }
    let h = y < 1.1 ? .78 : z.ara(.5, .76); if (y + h > O.govde - .35) h = O.govde - y; if (ks < 2 && y + h > kusak[ks] - .3) h = kusak[ks] - y + .001; const kal = y < 1.05 ? .36 : 0, r = govdeR(y) + kal, K = kesik(y, y + h, false); dolgu(y, y + h, false);
    sira(y, y + h, r, kal ? 1.35 : 1.02, .5, K, (a, da, ym, hh) => { const d = z.ara(.95, 1.35); if (!kal && z() < .13 && hh > .27) { const p = z.ara(.42, .58) * 2 * hh, c = tas(); koy('tas', a, r, ym - hh + p / 2, da, p / 2, d, -.0055, c, M.kaya, 0); koy('tas', a, r, ym - hh + p + (2 * hh - p) / 2, da, hh - p / 2, d, -.0055, tas(), M.kaya, 0); } else koy('tas', a, r, ym, da, hh, d, -.0055, tas(), M.kaya, 0); }); y += h;
  }
  // çekirdek ve iç duvar (kopunca görünür)
  for (let q = -1; q < O.govde - .5; q += 1.3) { const K = kesik(q, q + 1.3, false).map(([a, w]) => [a, w * 1.25]); sira(q, q + 1.3, 6.4, 1.5, .4, K, (a, da, ym, h) => koy('ic', a, 7.1 + z() * .15, ym, da * .97, h * .97, 1.4, 0, ton(z.sec(TAS), .1), M.ic_tas, 1)); sira(q, q + 1.3, 5, 1.35, .3, K, (a, da, ym, h) => koy('ic', a, 5.68, ym, da * .985, h * .985, 1.2, 0, ton([.46, .42, .35], .12), M.ic_tas, 2)); }
  // ahşap katlar: kirişler + döşeme tahtaları (düz örnek: a=dönüş, r=x, zz=z; yarım boy, yarım kalınlık, en)
  for (let k = 0; k < 10; k++) { const yy = k < 9 ? 4.6 + k * 4.25 : 42.6, a0 = z() * 3.1, c = Math.cos(a0), s = Math.sin(a0), R = k < 9 ? 4.42 : 5.4; for (let i = -4; i <= 4; i++) { const u = i * R / 4.6, w = Math.sqrt(R * R - u * u); koy('ic', a0, -s * u, yy, w, .15, .24, 0, ton([.33, .19, .10], .2), M.ahsap_ham, 3, 0, c * u); } const n = 13, a1 = a0 + Math.PI / 2, c1 = Math.cos(a1), s1 = Math.sin(a1); for (let i = 0; i < n; i++) { const u = ((i + .5) / n * 2 - 1) * R, w = Math.sqrt(R * R - u * u); for (const q of [-1, 1]) koy('ic', a1, -s1 * u + c1 * w / 2 * q, yy + .19, w / 2 - .01, .035, R / n * 1.92, 0, ton([.46, .29, .16], .25), M.ahsap_ham, 3, 0, c1 * u + s1 * w / 2 * q); } }
  // --- söveler ve kemerler (tuğla; kapıda mermer), camlar
  for (const o of AC) {
    const kapi = o.cins === 'kapi', c = () => kapi ? ton([.62, .59, .53], .08) : o.cins === 'yarik' ? tas() : tugla(), m = kapi ? M.mermer : o.cins === 'yarik' ? M.kaya : M.tugla, tip = kapi || o.cins === 'yarik' ? 9 : 8, R = o.r + (kapi ? .16 : .045), hj = kapi ? .55 : .3, n = Math.max(1, Math.round((o.yk - o.y0) / hj));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const h = (o.yk - o.y0) / n, t = o.t * (i & 1 ? 1 : .72); koy('kutu', o.a + s * (o.hw + t / 2) / o.r, R, o.y0 + (i + .5) * h, t / 2 / o.r, h / 2 * .95, 1.15, 0, c(), m, tip); }
    if (o.kemer) { const q = Math.max(7, Math.round(Math.PI * (o.hw + o.t / 2) / (kapi ? .42 : .24))) | 1; for (let i = 0; i < q; i++) { const f = (i + .5) / q * Math.PI, rr = o.hw + o.t / 2; koy('kutu', o.a + Math.cos(f) * rr / o.r, R + .02, o.yk + Math.sin(f) * rr, (Math.PI * rr / q / 2 * .94) / o.r, o.t / 2, 1.15, 0, c(), m, tip, 0, f - Math.PI / 2 + 10); } } else koy('kutu', o.a, R, o.yk + .16, (o.hw + .3) / o.r, .16, 1.15, 0, c(), m, tip);
    koy('kutu', o.a, R + .07, o.y0 - .1, (o.hw + o.t * .8) / o.r, .1, 1.2, 0, ton([.5, .46, .39], .08), M.kaya, 9); // denizlik
    const tepe = o.yk + (o.kemer ? o.hw : 0); koy('cam', o.a, o.r - (kapi ? .55 : .62), (o.y0 + tepe) / 2, (o.hw + .04) / (o.r - .6), (tepe - o.y0) / 2 + .02, .02, 0, kapi ? [.10, .055, .03] : [.02, .022, .025], M.duz, 6, 0, o.cins === 'kapi' ? 3 : o.cins === 'buyuk' ? 2 : 1);
  }
  // --- silmeler: gövde üstü bilezik, balkon konsolları, döşeme, kasnak saçağı
  const bilezik = (yy, h, r, d, n, c = [.47, .43, .35]) => { const b = z(); for (let i = 0; i < n; i++) koy('kutu', (i + b) / n * TAU, r, yy + h / 2, Math.PI / n * .99, h / 2 * .97, d, 0, ton(c, .1), M.kaya, 9); };
  bilezik(.99, .2, 8.72, .8, 44); bilezik(33.7, .22, 8.2, .6, 46); bilezik(33.92, .3, 8.36, .7, 46); bilezik(34.22, .16, 8.24, .6, 46); bilezik(O.govde, .24, 8.12, 1.1, 48);
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; koy('kutu', a, 8.42, 41.93, .024, .16, .6, 0, ton([.45, .41, .34], .1), M.kaya, 9); koy('kutu', a, 8.76, 42.24, .024, .17, .95, 0, ton([.45, .41, .34], .1), M.kaya, 9); koy('kutu', a, 9.06, 42.55, .024, .15, 1.3, 0, ton([.45, .41, .34], .1), M.kaya, 9); }
  sira(41.64, 42.7, 8.02, 1.0, .3, [], (a, da, ym, h) => koy('tas', a, 8.02, ym, da, h, 1.1, 0, tas(), M.kaya, 0)); bilezik(42.7, .16, 9.16, 2.8, 44); bilezik(42.86, .14, 9.3, 2.9, 40, [.42, .39, .34]);
  for (let i = 0; i < 40; i++) koy('demir', (i + .5) / 40 * TAU, 9.12, 43, Math.PI / 40, .575, .04, 0, [.035, .036, .04], M.demir_dokum, 5);
  // kasnak (galeri katı)
  y = 43; while (y < O.sacak - .1) { let h = z.ara(.4, .55); if (y + h > O.sacak - .3) h = O.sacak - y; dolgu(y, y + h, true); sira(y, y + h, O.kasnak, .82, .4, kesik(y, y + h, true), (a, da, ym, hh) => koy('tas', a, O.kasnak, ym, da, hh, 1.05, 0, ton(z.sec([[.50, .45, .36], [.46, .41, .33], [.43, .38, .31], [.53, .48, .40]]), .12), M.kaya, 0)); y += h; }
  bilezik(47.7, .24, 6.82, 1, 40); bilezik(47.94, .26, 7.12, 1.2, 40); bilezik(48.2, .22, 7.46, 1.5, 40);
  // --- külah: kurşun levhalar (ayrı devrilen grup 1), ahşap makas, alem
  const KP = [[48.42, 7.72], [49.3, 6.98], [50.9, 6.02], [52.6, 5.08], [54.3, 4.2], [56, 3.36], [57.7, 2.55], [59.4, 1.76], [61.1, .98], [62.6, .3]], v = z(); for (let k = 0; k + 1 < KP.length; k++) { const [y0, r0] = KP[k], [y1, r1] = KP[k + 1], n = k < 4 ? 28 : k < 7 ? 14 : 7; for (let i = 0; i < n; i++) koy('levha', (i + .5 + (k < 4 ? 0 : .0)) / n * TAU + v, (r0 + r1) / 2, (y0 + y1) / 2, Math.PI / n, (y1 - y0) / 2, .02, (r1 - r0) / (y1 - y0), ton([.21, .225, .24], .14), M.kursun, 4, 1); }
  for (let i = 0; i < 14; i++) koy('ic', i / 14 * TAU, 3.35, 55.2, .10 / 3.35, 6.2, .22, -.52, ton([.25, .14, .07], .2), M.ahsap_ham, 10, 1); for (let k = 0; k < 4; k++) for (let i = 0; i < 14; i++) koy('ic', (i + .5) / 14 * TAU, 6.1 - k * 1.55, 49.8 + k * 2.9, Math.PI / 14, .11, .2, 0, ton([.25, .14, .07], .2), M.ahsap_ham, 10, 1);
  koy('alem', 0, 0, O.tepe - .35, 1, 1, 1, 0, [.72, .45, .13], M.pirinc, 7, 1);
  const c = {}; for (const k in L) c[k] = Float32Array.from(L[k]); return { ornek: c, AC, KP };
}
// Uzak hâlin dokusu: dış örneklerin açı x yükseklik açılımı. rgb = karekök renk, a = cam payı
export function acilimDokusu(U, W = 1024, H = 1024, Y0 = -2, Y1 = 63) {
  const T = new Uint8Array(W * H * 4), D = new Float32Array(W * H).fill(-99), py = H / (Y1 - Y0); const sq = (x) => Math.max(0, Math.min(255, Math.sqrt(Math.max(0, x)) * 255)); for (let i = 0; i < W * H; i++) { T[i * 4] = T[i * 4 + 1] = sq(.17); T[i * 4 + 2] = sq(.14); }
  const boya = (g, pay) => { const L = U.ornek[g]; for (let i = 0; i < L.length; i += 16) { const [a, r, y, t, da, h, , , cr, cg, cb, , tip, , f] = L.subarray(i, i + 16); if (y > 42.6 && r > 7.9 && r < 9.4 && tip === 9) continue; let hh = h, dd = da; if (f > 5) { const q = f - 10, c = Math.abs(Math.cos(q)), s = Math.abs(Math.sin(q)); dd = (da * r * c + h * s) / r; hh = h * c + da * r * s; } const u0 = (a - dd) / TAU * W, u1 = (a + dd) / TAU * W, v0 = (y - hh - Y0) * py, v1 = (y + hh - Y0) * py, der = tip === 6 ? -5 : r;
    for (let v = Math.max(0, Math.round(v0)); v < Math.min(H, Math.round(v1)); v++) for (let u = Math.round(u0); u < Math.round(u1); u++) { const x = ((u % W) + W) % W, o = v * W + x; if (D[o] > der + .02) continue; const kx = Math.min(u - u0 + .5, u1 - u - .5) * TAU * r / W, ky = Math.min(v - v0 + .5, v1 - v - .5) / py, k = pay ? Math.max(.42, Math.min(1, (Math.min(kx, ky) + .02) / .06)) : 1, n = .92 + .16 * (((u * 73856093 ^ v * 19349663) >>> 7) % 97) / 97; D[o] = der; const q = o * 4; T[q] = sq(cr * k * n); T[q + 1] = sq(cg * k * n); T[q + 2] = sq(cb * k * n); T[q + 3] = tip === 6 && f < 3 ? 255 : 0; } } };
  boya('cam', false); boya('tas', true); boya('levha', false); boya('kutu', false); return { w: W, h: H, veri: T, y0: Y0, y1: Y1 };
}
