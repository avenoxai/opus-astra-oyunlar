// Oturma takımı: kahve sandalyesi, hasır kürsü, masalar, bank, şemsiye
import { Y, zar, PI, A, D, TAS, KUMAS, cubuk, K, tasi, birles, esya, kutuC, silC, halka, cember } from './yardim.mjs';

// Bükme kahve sandalyesi. Ön +z. renk: 'ceviz' (hasır oturak) ya da 'bal' (kontrplak oturak)
export function sandalye(cesit = 'ceviz') {
  const W = A[cesit], egik = { ...W, dilim: 10 }, P = [];
  const ay = [[-.205, 0, -.245], [-.192, .1, -.222], [-.178, .25, -.197], [-.168, .42, -.184], [-.172, .52, -.19], [-.19, .66, -.212], [-.186, .77, -.238], [-.142, .855, -.26], [-.07, .892, -.27], [0, .9, -.273]];
  P.push(Y.boru([...ay, ...ay.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])], t => .0135 + .0025 * Math.cos((t - .5) * PI * 2) * -1 + .001, { ...egik, bolum: 44 }));
  const ic = [[-.078, .455, -.186], [-.098, .55, -.193], [-.112, .65, -.208], [-.098, .745, -.23], [-.052, .8, -.244], [0, .815, -.248]];
  P.push(Y.boru([...ic, ...ic.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])], .0095, { ...egik, dilim: 8, bolum: 28 }));
  for (const s of [-1, 1]) P.push(Y.boru([[s * .122, .435, .14], [s * .128, .36, .148], [s * .14, .2, .164], [s * .158, 0, .188]], t => .0185 - .0065 * Math.pow(t, .8) + .002 * Math.exp(-Math.pow((t - .13) / .04, 2)), { ...egik, bolum: 10 }));
  // oturak kasnağı ve taban çemberi
  P.push(halka(.163, .207, .425, .461, .008, { ...W, dilim: 40, damar: [1, 0, 0] }));
  P.push(Y.boru([[0, .19, .192], [.1, .19, .166], [.142, .19, .128], [.175, .19, 0], [.163, .19, -.14], [.12, .19, -.185], [0, .19, -.205], [-.12, .19, -.185], [-.163, .19, -.14], [-.175, .19, 0], [-.142, .19, .128], [-.1, .19, .166]], .0088, { ...egik, dilim: 8, kapali: true, bolum: 40 }));
  if (cesit === 'ceviz') P.push(Y.torna([[0, .4475], [.1, .4495], [.155, .4545], [.168, .4575], [.168, .4625], [.155, .461], [.1, .456], [0, .454]], { malzeme: 'hasir', renk: [.95, .78, .5], tur: 'ahsap', damar: [1, 0, 0], dilim: 40, kir: { adet: 12 } }), tasi(cember(.1655, .0035, { malzeme: 'hasir', renk: [.8, .62, .38], tur: 'ahsap', dilim: 6 }, 40), [0, .4625, 0]));
  else P.push(Y.uvKutu(Y.torna([[0, .447], [.166, .447], [.17, .45], [.17, .4635], [.166, .4655], [.142, .462], [.138, .4605], [.134, .4618], [.08, .4592], [.077, .458], [.074, .459], [0, .4578]], { ...W, dilim: 40, damar: [1, 0, 0], kirisAci: 60 })));
  // vida başları ve iki yan payanda
  P.push(birles([[-.171, .443, -.2, 0], [.171, .443, -.2, 0]].map(([x, y, z]) => tasi(Y.silindir(.0065, .0055, .004, { ...D.pirinc, dilim: 10 }), [x, y, z - .001], [-PI / 2, 0, 0]))));
  for (const s of [-1, 1]) P.push(Y.boru([[s * .176, .33, -.192], [s * .168, .4, -.12], [s * .158, .422, -.06]], .0055, { ...D.dokum, dilim: 6, bolum: 6 }));
  return esya('sandalye_' + cesit, tasi(P, [0, .0145, 0]), 3.6, [silC([0, .442, 0], .205, .04), kutuC([0, .68, -.23], [.19, .22, .035]), kutuC([0, .21, 0], [.16, .21, .19])], { oturak: .46 });
}

// Alçak hasır iskemle: yan yana sarılmış ip oturak (gerçek ip geometrisi)
export function kursu() {
  const z0 = zar(41), W = { ...A.bal, renk: [.72, .64, .54] }, P = [], y = .3, b = .155;
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(Y.boru([[x * (b + .012), 0, z * (b + .012)], [x * b, .15, z * b], [x * b, y + .035, z * b]], t => .0165 + .0025 * Math.sin(Math.min(1, t * 1.15) * PI) - (t > .97 ? .003 : 0), { ...W, dilim: 12, bolum: 14 }));
  for (const [h, r] of [[.1, .0095], [.19, .0095], [y, .012]]) for (let i = 0; i < 4; i++) { const a = i * PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), hh = h + (i % 2 ? .02 * (h < y) : 0); P.push(cubuk([c * b - s * b, hh, s * b + c * b], [c * b + s * b, hh, s * b - c * b], t => r + .002 * Math.sin(t * PI), W)); }
  const ip = [], N = 28, renk = [.92, .74, .44];
  for (let k = 0; k < 4; k++) { const L = [];
    for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1, x = u * (b - .006), ic = Math.abs(x) * .985, r = b * 2 / N * .56, cok = -.012 * (1 - Math.abs(u)), j = z0.ara(-.0012, .0012);
      const yol = [[x, y - .012, b - .002], [x, y - .002, b + .0155], [x + j * .5, y + .0135 + r * .3, b + .004], [x + j, y + .0135 + cok * .5 + j * .5, (b + ic) / 2 + .012], [x + j * .3, y + .012 + cok, ic]];
      L.push(Y.boru(ic > b * .93 ? yol.slice(0, 3) : yol, r, { malzeme: 'hasir', renk, tur: 'ahsap', dilim: 5, bolum: 5, damar: [0, 0, 1], kir: { adet: 3 } })); }
    ip.push(tasi(birles(L), [0, 0, 0], [0, k * PI / 2, 0])); }
  P.push(...ip, K(b * 1.9, .012, b * 1.9, [0, y - .008, 0], { malzeme: 'hasir', renk: [.35, .27, .16], tur: 'ahsap', kir: { adet: 6 } }));
  return esya('kursu', tasi(P, [0, .014, 0]), 1.6, [kutuC([0, y, 0], [.17, .02, .17]), kutuC([0, .15, 0], [.165, .15, .165])], { oturak: .315 });
}

export function masaKare() {
  const W = { ...A.bal, renk: [.5, .44, .38] }, P = [], h = .74, z = zar(9);
  for (let i = 0; i < 6; i++) P.push(K(.612, .021, .1, [0, h - .0115 + z.ara(-.0006, .0006), -.2552 + i * .1021], { ...W, damar: [1, 0, 0], pah: .0025, renk: W.renk.map(c => c * z.ara(.86, 1.12)) }));
  for (const s of [-1, 1]) P.push(K(.046, .024, .7, [s * .33, h - .012, 0], { ...W, damar: [0, 0, 1], pah: .005 }), K(.614, .024, .044, [0, h - .012, s * .33], { ...W, damar: [1, 0, 0], pah: .005 }));
  for (const s of [-1, 1]) P.push(K(.56, .08, .02, [0, h - .066, s * .295], { ...W, damar: [1, 0, 0] }), K(.02, .08, .56, [s * .295, h - .066, 0], { ...W, damar: [0, 0, 1] }));
  for (const [x, zz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(Y.buk(K(.05, h - .026, .05, [x * .295, (h - .026) / 2, zz * .295], { ...W, damar: [0, 1, 0], pah: .006 }), p => { const k = .68 + .32 * Math.min(1, p[1] / .5); return [x * .295 + (p[0] - x * .295) * k + x * .012 * (1 - p[1] / h), p[1], zz * .295 + (p[2] - zz * .295) * k + zz * .012 * (1 - p[1] / h)]; }));
  return esya('masa_kare', P, 11, [kutuC([0, h - .012, 0], [.35, .012, .35]), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => kutuC([x * .295, h / 2, z * .295], [.025, h / 2, .025]))], { ustu: h });
}
export function masaMermer() {
  const h = .74, P = [Y.uvKutu(Y.torna([[0, h - .02], [.294, h - .02], [.3, h - .017], [.303, h - .01], [.3, h - .003], [.294, h], [0, h]], { malzeme: 'mermer', renk: [.95, .94, .92], tur: 'tas', dilim: 72, damar: [1, 0, 0], kir: { adet: 26 } }))];
  P.push(Y.torna([[0, h - .042], [.05, h - .042], [.13, h - .028], [.14, h - .0205], [0, h - .0205]], { ...D.dokum, dilim: 24 }));
  P.push(Y.torna([[.024, .12], [.034, .125], [.04, .15], [.036, .18], [.022, .2], [.02, .24], [.026, .27], [.028, .3], [.022, .34], [.0185, .42], [.018, .56], [.024, .6], [.032, .615], [.032, .63], [.022, .645], [.022, .7]], { ...D.dokum, dilim: 20 }));
  for (let i = 0; i < 3; i++) P.push(tasi(birles([Y.boru([[.02, .17, 0], [.09, .185, 0], [.16, .13, 0], [.22, .06, 0], [.27, .028, 0], [.285, .012, 0]], t => .015 - .004 * t, { ...D.dokum, dilim: 8, bolum: 18, ezik: 1.35 }), Y.boru([[.05, .175, 0], [.075, .11, 0], [.115, .1, 0], [.12, .13, 0], [.1, .135, 0]], .006, { ...D.dokum, dilim: 6, bolum: 14 }), tasi(Y.silindir(.02, .016, .014, { ...D.dokum, dilim: 12 }), [.283, 0, 0])]), [0, 0, 0], [0, i * PI * 2 / 3 + .4, 0]));
  return esya('masa_mermer_bahce', P, 24, [silC([0, h - .01, 0], .3, .02), silC([0, .36, 0], .035, .7), silC([0, .03, 0], .26, .06)], { ustu: h });
}

// Döküm ayaklı ahşap bank, ön +z
export function bank() {
  const W = { ...A.ham, renk: [.72, .47, .3], damar: [1, 0, 0] }, P = [], z = zar(17), L = 1.6;
  const lat = (y, zz, eg) => P.push(K(L, .024, .058, [z.ara(-.003, .003), y, zz], { ...W, pah: .005, renk: W.renk.map(c => c * z.ara(.82, 1.15)) }, [eg, 0, 0]));
  for (let i = 0; i < 6; i++) lat(.43 - .018 * Math.sin(i / 5 * PI) - .006 * (5 - i), -.17 + i * .07, 0);
  for (let i = 0; i < 4; i++) lat(.545 + i * .087, -.232 - i * .024, PI / 2 - .27);
  for (const s of [-1, 0, 1]) { const x = s * .66, G = { ...D.dokum, dilim: 8 };
    P.push(birles([Y.boru([[x, .012, .24], [x, .12, .2], [x, .25, .19], [x, .39, .215], [x, .41, .17], [x, .39, 0], [x, .4, -.17], [x, .52, -.245], [x, .7, -.292], [x, .85, -.335]], .0145, { ...G, bolum: 36, ezik: 1.3 }), Y.boru([[x, .012, -.27], [x, .13, -.21], [x, .27, -.17], [x, .39, -.16]], .014, { ...G, bolum: 12, ezik: 1.3 }), Y.boru([[x, .2, .19], [x, .235, .08], [x, .18, 0], [x, .23, -.09], [x, .2, -.185]], .009, { ...G, bolum: 20 }),
      ...(s ? [Y.boru([[x, .57, -.265], [x, .62, -.12], [x, .625, .08], [x, .6, .19], [x, .55, .21], [x, .53, .17], [x, .56, .14]], .012, { ...G, bolum: 26, ezik: 1.4 }), Y.boru([[x, .4, .19], [x, .5, .17], [x, .6, .13]], .01, { ...G, bolum: 8 })] : []), K(.05, .016, .07, [x, .008, .245], G), K(.05, .016, .07, [x, .008, -.275], G)])); }
  P.push(birles([-.66, 0, .66].flatMap(x => Array.from({ length: 6 }, (_, i) => tasi(Y.kure(.0055, { ...D.dokum, dilim: 8 }), [x, .4435 - .018 * Math.sin(i / 5 * PI) - .006 * (5 - i), -.17 + i * .07], [0, 0, 0], [1, .5, 1])))));
  return esya('bank', P, 34, [kutuC([0, .42, 0], [.8, .03, .22]), kutuC([0, .67, -.27], [.8, .18, .05]), kutuC([-.66, .2, 0], [.03, .2, .26]), kutuC([.66, .2, 0], [.03, .2, .26])], { oturak: .435 });
}

// Bahçe şemsiyesi: 8 dilim krem-lacivert, sarkık bez, dalgalı saçak, tepe havalığı
export function semsiye() {
  const R = 1.55, T = 2.72, dus = .56, P = [], W = { ...A.bal, renk: [.8, .7, .58], damar: [0, 1, 0] }, krem = [.86, .78, .62], laci = [.022, .042, .115];
  const nokta = (i, v) => { const a = i * PI / 4 + .13, r = .05 + v * (R - .05); return [Math.cos(a) * r, T - dus * (v * .94 + .06 * v * v), Math.sin(a) * r]; };
  const yuz = (i, u, v) => { const a = nokta(i, v), b = nokta(i + 1, v), s = Math.sin(u * PI), g = s * (.052 * Math.sin(v * PI * .92) + .012 * v), k = 1 - .045 * s * v; return [(a[0] + (b[0] - a[0]) * u) * k, a[1] + (b[1] - a[1]) * u - g, (a[2] + (b[2] - a[2]) * u) * k]; };
  const agir = (p, nu, nv, f) => { p.ruzgar = new Float32Array(p.konum.length / 3); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.ruzgar[j * (nu + 1) + i] = f(i / nu, j / nv); return p; };
  for (let i = 0; i < 8; i++) { const o = { ...KUMAS, renk: i % 2 ? laci : krem, damar: [Math.cos(i * PI / 4 + .5), -.3, Math.sin(i * PI / 4 + .5)], boyM: 1.5, enM: 1.15 };
    P.push(agir(Y.yuzey((u, v) => yuz(i, 1 - u, .06 + v * .94), 12, 16, o), 12, 16, (u, v) => Math.sin(u * PI) * v * .45));
    // saçak: kenardan sarkan, dilimli
    P.push(agir(Y.yuzey((u, v) => { const p = yuz(i, 1 - u, 1), d = Math.hypot(p[0], p[2]), n = .165 + .035 * Math.abs(Math.sin(u * PI * 3)), w = .014 * Math.sin(u * PI * 6 + i * 2.1) * v; return [p[0] * (1 + (w - .012 * v) / d), p[1] - v * n, p[2] * (1 + (w - .012 * v) / d)]; }, 36, 5, { ...o, boyM: .19, enM: 1.15 }), 36, 5, (u, v) => .25 + v * .75));
    // tepe havalığı
    P.push(agir(Y.yuzey((u, v) => { const p = yuz(i, 1 - u, .02 + v * .19); return [p[0] * 1.02, p[1] + .045 + .02 * Math.sin(u * PI) * v, p[2] * 1.02]; }, 6, 3, { ...o, renk: i % 2 ? laci : krem, boyM: .3, enM: .25 }), 6, 3, (u, v) => v * .4));
    // püskül ipleri
    const B = 34, k = new Float32Array(B * 12), n = new Float32Array(B * 12), uv = new Float32Array(B * 8), d = [], rz = new Float32Array(B * 4).fill(1);
    for (let q = 0; q < B; q++) { const u = (q + .5) / B, p = yuz(i, 1 - u, 1), dd = Math.hypot(p[0], p[2]), h = .165 + .035 * Math.abs(Math.sin(u * PI * 3)) - .004, t = [-p[2] / dd, p[0] / dd], w = .014 * Math.sin(u * PI * 6 + i * 2.1) - .012, e = .0045 + .002 * Math.sin(q * 7.3), L = .045 + .006 * Math.sin(q * 3.1);
      [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([s, a], c) => { const o3 = (q * 4 + c) * 3; k[o3] = p[0] * (1 + w / dd) + t[0] * e * s * (a ? 1 : .5); k[o3 + 1] = p[1] - h - a * L; k[o3 + 2] = p[2] * (1 + w / dd) + t[1] * e * s * (a ? 1 : .5); n[o3] = p[0] / dd; n[o3 + 2] = p[2] / dd; uv[(q * 4 + c) * 2] = s * e; uv[(q * 4 + c) * 2 + 1] = a * L; }); d.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); }
    P.push({ ...KUMAS, renk: krem, konum: k, normal: n, uv, dizin: new Uint32Array(d), ruzgar: rz, kir: { adet: 4 } }); }
  const cita = [], pay = []; for (let i = 0; i < 8; i++) { const a = nokta(i, .03), b = nokta(i, .995), m = nokta(i, .5), alt = p => [p[0], p[1] - .016, p[2]]; cita.push(Y.boru([alt(a), alt(m), alt(b)], .0095, { ...W, dilim: 6, bolum: 4 })); const an = i * PI / 4 + .13; pay.push(cubuk([Math.cos(an) * .055, T - .78, Math.sin(an) * .055], alt(nokta(i, .47)), .008, { ...W, dilim: 6 })); }
  P.push(...cita, birles(pay, { damar: [1, 0, 0] }));
  P.push(cubuk([0, .3, 0], [0, T + .03, 0], .0235, { ...W, dilim: 18, bolum: 6 }), Y.donustur(Y.torna([[0, 0], [.05, 0], [.055, .006], [.055, .05], [.045, .062], [.0245, .064]], { ...W, dilim: 20 }), { konum: [0, T - .82, 0] }), Y.donustur(Y.torna([[.02, 0], [.042, .002], [.045, .03], [.03, .045], [.018, .055], [.026, .075], [.022, .1], [.008, .118], [0, .12]], { ...W, dilim: 16 }), { konum: [0, T + .02, 0] }));
  P.push(tasi(birles([cubuk([-.045, 0, 0], [.045, 0, 0], .004, { ...D.pirinc, dilim: 6 }), cember(.03, .002, { ...D.pirinc, dilim: 5 }, 14)]), [0, T - .86, 0]), Y.boru([[.03, T - .8, 0], [.036, 1.7, .01], [.03, 1.3, .004], [.034, 1.25, .02]], .003, { malzeme: 'kumas', renk: [.8, .74, .6], tur: 'kumas', dilim: 5, bolum: 14 }));
  // beton taban + boru
  P.push(Y.uvKutu(Y.torna([[0, 0], [.268, 0], [.278, .008], [.28, .02], [.272, .078], [.262, .09], [.07, .098], [0, .098]], { malzeme: 'beton', renk: [.78, .76, .72], tur: 'tas', dilim: 40, kir: { adet: 26 }, damar: [1, 0, 0] })), Y.torna([[.028, .09], [.034, .094], [.034, .395], [.03, .4], [.025, .4]], { ...D.dokum, dilim: 18 }), tasi(cubuk([0, 0, 0], [.055, 0, 0], .006, { ...D.firca, dilim: 8 }), [.025, .33, 0]));
  return esya('semsiye', P, 42, [silC([0, .05, 0], .28, .1), silC([0, 1.4, 0], .03, 2.7), silC([0, 2.35, 0], 1.4, .5)], { golgelik: { y: 2.2, r: R } });
}
