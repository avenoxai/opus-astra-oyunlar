// Canlılar: kedi (3 ağ: ayakta, oturan, uyuyan), güvercin ve martı (yerde, uçan). Yüzey işaretli uzaklık alanından örülür, tek iskeletle oynar.
// Ağ = {ad, tur, konum, normal, p0 (ayakta duruş konumu; tüy deseni bunun üstünde), n0, kemik(Uint8 x4), agirlik(Uint8 x4), renk(3f), bolge(Uint8), dizin, tablo}
// bolge: 7 kulak dışı (kabuksuz tüy), 0 tüy, 1 göz, 2 burun/pati altı, 3 bıyık, 4 kulak içi, 5 gaga/ayak, 6 telek
// tablo: {veri Float32Array, w: kemik*3, h: poz*33} -> rgba16f, doğrusal süzme. Satır = poz*33 + faz*32. Her üç teksel bir 3x4 matris.
// Eksen: ileri +x, yukarı +y, sağ +z. Boy metre.
import * as Y from '../yapi.mjs'; import { topla, cikar, carp, birim, boy, nokta, capraz, qEksen, qCarp, qDondur, qTers, qBirim, sinir, yumusak, lerp, zar } from '../../cekirdek/mat.js';
const PI = Math.PI, Q0 = [0, 0, 0, 1], qz = a => qEksen([0, 0, 1], a), qy = a => qEksen([0, 1, 0], a), qx = a => qEksen([1, 0, 0], a), qq = (...l) => l.reduce(qCarp);
const yay = (a, b) => { a = birim(a); b = birim(b); const d = nokta(a, b); if (d < -.9999) return qEksen([0, 0, 1], PI); const c = capraz(a, b); return qBirim([c[0], c[1], c[2], 1 + d]); }; // a'yı b'ye götüren en kısa dönüş
const FAZ = 32, SATIR = FAZ + 1, sn = x => Math.sin(x * PI * 2), cs = x => Math.cos(x * PI * 2);

// ---------- iskelet ----------
// kemikler: [ata, eklem konumu (ayakta)]
export const KEDI_ISKELET = [[-1, [-.14, .228, 0]], [0, [-.02, .232, 0]], [1, [.095, .228, 0]], [2, [.15, .25, 0]], [3, [.2, .292, 0]], [0, [-.182, .238, 0]], [5, [-.25, .238, 0]], [6, [-.318, .238, 0]], [7, [-.386, .238, 0]],
  [2, [.125, .192, .036]], [9, [.085, .127, .038]], [10, [.111, .044, .036]], [2, [.125, .192, -.036]], [12, [.085, .127, -.038]], [13, [.111, .044, -.036]],
  [0, [-.125, .2, .032]], [15, [-.08, .133, .044]], [16, [-.168, .08, .038]], [0, [-.125, .2, -.032]], [18, [-.08, .133, -.044]], [19, [-.168, .08, -.038]]];
const KED_BACAK = [9, 12, 15, 18];
// poz -> kemik matrisleri (dördey + öteleme; öteleme ayakta konumu yeni yere taşır)
function coz(isk, p, bacaklar) {
  const S = isk.map(() => null); const yer = (b) => topla(qDondur(S[b].q, isk[b][1]), S[b].t);
  const koy = (b, q, konum) => { const [a, j] = isk[b]; const w = konum || (a < 0 ? p.kok : topla(qDondur(S[a].q, j), S[a].t)); S[b] = { q, t: cikar(w, qDondur(q, j)), w }; };
  isk.forEach(([a], b) => { if (bacaklar.some(l => b >= l && b < l + 3)) return; koy(b, p.R[b] || (a < 0 ? Q0 : S[a].q)); });
  bacaklar.forEach((l, i) => { // iki kemikli ters çözüm + ayak
    const A = isk[l][0], w = topla(qDondur(S[A].q, isk[l][1]), S[A].t), { hedef, kutup, ayak } = p.bacak[i], d1 = cikar(isk[l + 1][1], isk[l][1]), d2 = cikar(isk[l + 2][1], isk[l + 1][1]), l1 = boy(d1), l2 = boy(d2);
    let v = cikar(hedef, w), L = boy(v); L = sinir(L, Math.abs(l1 - l2) + .004, (l1 + l2) * .997); const y = birim(v), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), k = birim(cikar(kutup, carp(y, nokta(kutup, y)))), diz = topla(w, topla(carp(y, l1 * c), carp(k, l1 * Math.sqrt(Math.max(0, 1 - c * c))))), uc = topla(w, carp(y, L)), pq = S[A].q;
    const q1 = qCarp(yay(qDondur(pq, d1), cikar(diz, w)), pq), q2 = qCarp(yay(qDondur(q1, d2), cikar(uc, diz)), q1); koy(l, q1, w); koy(l + 1, q2, diz); koy(l + 2, ayak || q2, uc);
  });
  return S;
}
const Suyg = (s, v) => topla(qDondur(s.q, v), s.t), Sters = (s, v) => qDondur(qTers(s.q), cikar(v, s.t));

// ---------- kedi pozları: f = faz 0..1 ----------
export const KEDI_POZ = { dur: 0, yuru: 1, kos: 2, otur: 3, uyu: 4 };
export const KEDI_ADIM = { yuru: .40, kos: 1.05 }; // bir döngüde alınan yol (m): faz = yol / adım
const pencere = (f, a, b) => { f = ((f % 1) + 1) % 1; return yumusak(a, a + (b - a) * .35, f) * (1 - yumusak(b - (b - a) * .35, b, f)); };
function kediPoz(ad, f) {
  const z = [.036, -.036, .036, -.036], P = { R: {}, bacak: [] };
  const kuyruk = (l) => l.forEach((q, i) => P.R[5 + i] = q);
  if (ad === 'dur') { const n = .0015 * sn(f); P.kok = [-.14, .228 + n, 0]; P.R[0] = Q0; P.R[1] = qz(.02); P.R[2] = qz(-.02); P.R[3] = qz(.05); P.R[4] = qCarp(qy(.25 * sn(f)), qz(-.03)); kuyruk([qz(-.35), qz(-.75), qq(qy(.12 * sn(f)), qz(-1.15)), qq(qy(.35 * sn(f + .1)), qz(-1.5))]); [[.111, .044], [.103, .044], [-.168, .08], [-.15, .08]].forEach(([x, y], i) => P.bacak.push({ hedef: [x, y, z[i]], kutup: i < 2 ? [-1, 0, 0] : [1, .1, 0], ayak: Q0 })); return P; }
  if (ad === 'yuru') { P.kok = [-.14, .222 + .004 * cs(f * 2), .004 * sn(f)]; P.R[0] = qq(qy(.07 * sn(f)), qz(.02)); P.R[1] = qz(0); P.R[2] = qq(qy(-.07 * sn(f)), qz(-.05)); P.R[3] = qz(-.18); P.R[4] = qz(-.05 + .03 * sn(f * 2)); kuyruk([qq(qy(.1 * sn(f)), qz(-.1)), qq(qy(.2 * sn(f - .1)), qz(-.45)), qq(qy(.3 * sn(f - .2)), qz(-.9)), qq(qy(.4 * sn(f - .3)), qz(-1.2))]);
    [.25, .75, 0, .5].forEach((o, i) => { const g = ((f + o) % 1 + 1) % 1, on = i < 2, A = .085, x0 = on ? .108 : -.15, y0 = on ? .044 : .08; let dx, dy, a; if (g < .62) { const t = g / .62; dx = lerp(A, -A, t); dy = on ? 0 : -.012 * t * 0 + .02 * yumusak(.65, 1, t); a = on ? -.55 * yumusak(.7, 1, t) : -.6 * yumusak(.6, 1, t); } else { const t = (g - .62) / .38; dx = lerp(-A, A, yumusak(0, 1, t)); dy = (on ? .042 : .035) * Math.sin(PI * Math.min(1, t * 1.05)) + (on ? 0 : .02 * (1 - t)); a = (on ? -1.1 : -.7) * Math.sin(PI * (.25 + t * .75)) * (1 - t * .3) + (t > .8 ? .15 : 0); }
      P.bacak.push({ hedef: [x0 + dx, y0 + dy, z[i] * .8], kutup: on ? [-1, 0, 0] : [1, .1, 0], ayak: qz(a) }); }); return P; }
  if (ad === 'kos') { // dörtnal: toplanma (f~.25) ve gerilme (f~.75)
    const top = .5 + .5 * sn(f), ger = 1 - top; P.kok = [-.14 + .035 * top, .205 + .022 * sn(f * 1 + .62) + .012 * ger, 0]; const pi = .13 * sn(f + .08); P.R[0] = qz(pi + .5 * top - .1 * ger); P.R[1] = qz(pi - .02 * top); P.R[2] = qz(pi - .46 * top + .1 * ger); P.R[3] = qz(-.32 - .15 * top + .05 * ger); P.R[4] = qz(-.08 + .05 * sn(f)); kuyruk([qz(-.1 + .3 * top), qz(-.12 + .12 * sn(f - .1)), qz(-.1 + .3 * sn(f - .22)), qz(-.05 + .45 * sn(f - .32))]);
    [[.0, 1], [.1, 1], [.5, 0], [.57, 0]].forEach(([o, on], i) => { const g = ((f - .62 - o) % 1 + 1) % 1, x0 = on ? .13 : -.115, y0 = on ? .044 : .07, d = .3; let dx, dy, a; if (g < d) { const t = g / d; dx = lerp(.125, -.125, t); dy = .035 * yumusak(.7, 1, t); a = lerp(.25, -.9, t); } else { const t = (g - d) / (1 - d), e = yumusak(0, 1, t); dx = lerp(-.125, .125, e) - .035 * Math.sin(PI * 2 * t); dy = .035 * (1 - t) + .095 * Math.sin(PI * t); a = lerp(-.9, .25, e) - 1.1 * Math.sin(PI * t); }
      P.bacak.push({ hedef: [x0 + dx, y0 + dy, z[i] * .75], kutup: on ? [-1, 0, 0] : [1, .15, 0], ayak: qz(a) }); }); return P; }
  if (ad === 'otur') { const n = .0018 * sn(f * 3), bak = .55 * pencere(f, .1, .45) - .7 * pencere(f, .55, .92), vur = pencere(f, .3, .5) * sn(f * 10); P.kok = [-.085, .069 + n * .4, 0]; P.R[0] = qz(.98); P.R[1] = qz(.82 + n); P.R[2] = qz(.52 + n); P.R[3] = qq(qy(bak * .35), qz(.22)); P.R[4] = qq(qy(bak), qx(.05 * bak), qz(-.06 + .05 * sn(f)));
    kuyruk([qq(qy(-.5), qz(.18)), qq(qy(-1.25), qz(.03)), qq(qy(-2.05), qz(.0)), qq(qy(-2.7 + .3 * vur), qz(-.06 - .12 * Math.abs(vur)))]);
    P.bacak.push({ hedef: [.093, .044, .026], kutup: [-1, 0, 0], ayak: Q0 }, { hedef: [.087, .044, -.026], kutup: [-1, 0, 0], ayak: Q0 }, { hedef: [-.082, .02, .05], kutup: [1, .55, .12], ayak: qq(qy(-.12), qz(1.02)) }, { hedef: [-.082, .02, -.05], kutup: [1, .55, -.12], ayak: qq(qy(.12), qz(1.02)) }); return P; }
  // uyu: halka biçiminde kıvrılmış; soluk alıp verir
  const n = .003 * sn(f), h = a => qq(qy(a), qx(-.28)); P.kok = [-.075, .066 + n, .075]; P.R[0] = h(-.35); P.R[1] = qq(qy(.55), qx(-.3)); P.R[2] = qq(qy(1.45), qx(-.25), qz(-.03)); P.R[3] = qq(qy(2.35), qz(-.62)); P.R[4] = qq(qy(2.95), qx(.42), qz(-.42)); // baş kuyruğun üstüne döner
  kuyruk([qq(qy(-1.2), qz(.42)), qq(qy(-2.05), qz(.12)), qq(qy(-2.75), qz(.02)), qq(qy(-3.4), qz(-.02))]);
  P.bacak.push({ hedef: [.03, .03, -.02], kutup: [.4, 0, -1], ayak: qq(qy(2.7), qz(1.2)) }, { hedef: [.0, .03, -.035], kutup: [.4, 0, -1], ayak: qq(qy(2.9), qz(1.2)) }, { hedef: [-.045, .028, -.012], kutup: [1, .2, .2], ayak: qq(qy(.3), qz(1.05)) }, { hedef: [-.06, .028, -.028], kutup: [1, .1, -.2], ayak: qq(qy(.5), qz(1.05)) }); return P;
}

// ---------- uzaklık alanı ----------
// parça: [grup, a, ra, kemikA, b, rb, kemikB, k]; grup 0 gövde, ötekiler gövdeyle ayrı ayrı kaynar
const ayna = (l) => l.flatMap(p => { const m = v => [v[0], v[1], -v[2]], L = p[0] % 2 ? p[0] + 1 : p[0], k = b => b >= 9 ? b + 3 : b; return p[0] === 0 ? [p, [0, m(p[1]), p[2], p[3], m(p[4]), p[5], p[6], p[7]]] : [p, [L, m(p[1]), p[2], k(p[3]), m(p[4]), p[5], k(p[6]), p[7]]]; });
const KEDI_SDF = [
  [0, [-.142, .213, 0], .05, 0, [-.02, .21, 0], .0585, 1, .03], [0, [-.02, .21, 0], .0585, 1, [.085, .21, 0], .055, 2, .03], [0, [.085, .207, 0], .056, 2, [.15, .227, 0], .046, 2, .03], [0, [.14, .24, 0], .041, 2, [.196, .283, 0], .0365, 3, .03],
  [0, [.212, .305, 0], .0405, 4, [.222, .305, 0], .0385, 4, .012], [0, [.243, .295, 0], .024, 4, [.263, .2885, 0], .0118, 4, .012], [0, [.24, .281, 0], .0165, 4, [.256, .2765, 0], .009, 4, .008],
  ...ayna([[0, [.216, .2935, .0235], .0262, 4, [.231, .291, .019], .0195, 4, .012], [0, [.2635, .2832, .0072], .0098, 4, [.2565, .283, .0098], .0105, 4, .004], [0, [.236, .3195, .0165], .0125, 4, [.246, .315, .0135], .008, 4, .01],
    [1, [.115, .222, .022], .034, 2, [.125, .19, .034], .027, 9, .022], [1, [.125, .19, .034], .0255, 9, [.086, .127, .037], .0165, 10, .02], [1, [.086, .127, .037], .0155, 10, [.111, .046, .036], .0108, 11, .01], [1, [.111, .046, .036], .0108, 11, [.121, .018, .036], .0125, 11, .008], [1, [.128, .0135, .0305], .0115, 11, [.139, .011, .0295], .0092, 11, .006], [1, [.128, .0135, .0405], .0115, 11, [.139, .011, .0425], .0092, 11, .006],
    [3, [-.125, .198, .026], .043, 0, [-.103, .165, .036], .037, 15, .025], [3, [-.103, .165, .036], .036, 15, [-.082, .135, .043], .0245, 16, .022], [3, [-.085, .133, .043], .0215, 16, [-.166, .082, .038], .0112, 17, .014], [3, [-.168, .08, .038], .0112, 17, [-.15, .02, .037], .0112, 17, .008], [3, [-.146, .0135, .032], .0115, 17, [-.126, .011, .0305], .0094, 17, .006], [3, [-.146, .0135, .042], .0115, 17, [-.126, .011, .0435], .0094, 17, .006]]),
  [5, [-.165, .235, 0], .021, 0, [-.2, .238, 0], .0165, 5, .018], [5, [-.2, .238, 0], .0165, 5, [-.25, .238, 0], .0152, 6, .008], [5, [-.25, .238, 0], .0152, 6, [-.318, .238, 0], .0145, 7, .008], [5, [-.318, .238, 0], .0145, 7, [-.386, .238, 0], .0135, 8, .008], [5, [-.386, .238, 0], .0135, 8, [-.45, .238, 0], .0085, 8, .006]];
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function alanKur(parcalar, S) {
  const L = parcalar.map(([g, a, ra, ka, b, rb, kb, k]) => { const A = S ? Suyg(S[ka], a) : a, B = S ? Suyg(S[kb], b) : b, d = cikar(B, A), l2 = Math.max(1e-9, nokta(d, d)), rr = ra - rb; return { g, A, B, d, l2, rr, a2: Math.max(1e-9, l2 - rr * rr), il2: 1 / l2, ra, rb, ka, kb, k }; });
  const rc = (p, x, y, z) => { const px = x - p.A[0], py = y - p.A[1], pz = z - p.A[2], Yy = px * p.d[0] + py * p.d[1] + pz * p.d[2], zz = Yy - p.l2, qx = px * p.l2 - p.d[0] * Yy, qy = py * p.l2 - p.d[1] * Yy, qz = pz * p.l2 - p.d[2] * Yy, x2 = qx * qx + qy * qy + qz * qz, y2 = Yy * Yy * p.l2, z2 = zz * zz * p.l2, k = Math.sign(p.rr) * p.rr * p.rr * x2; if (Math.sign(zz) * p.a2 * z2 > k) return Math.sqrt(x2 + z2) * p.il2 - p.rb; if (Math.sign(Yy) * p.a2 * y2 < k) return Math.sqrt(x2 + y2) * p.il2 - p.ra; return (Math.sqrt(x2 * p.a2 * p.il2) + Yy * p.rr) * p.il2 - p.ra; };
  const G = [...new Set(L.map(p => p.g))].filter(g => g), gv = L.filter(p => !p.g), gr = G.map(g => L.filter(p => p.g === g));
  const f = (x, y, z) => { let d = 1e9; for (const p of gv) d = smin(d, rc(p, x, y, z), p.k); let e = d; for (const g of gr) { let q = d; for (const p of g) q = smin(q, rc(p, x, y, z), p.k); if (q < e) e = q; } return e; };
  return { L, rc, f };
}
// yüzey ağı (naif yüzey ağları) + Newton ile yüzeye oturtma
function agOr({ L, rc, f }, h, isk, S) {
  const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of L) for (const [c, r] of [[p.A, p.ra], [p.B, p.rb]]) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], c[i] - r - h * 3); b[i] = Math.max(b[i], c[i] + r + h * 3); }
  const n = a.map((x, i) => Math.ceil((b[i] - x) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), B = 4, id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { const c = f(a[0] + (i + 1.5) * h, a[1] + (j + 1.5) * h, a[2] + (k + 1.5) * h), uz = Math.abs(c) > h * 4.4; for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++) D[id(ii, jj, kk)] = uz ? c : f(a[0] + ii * h, a[1] + jj * h, a[2] + kk * h); }
  const no = new Int32Array(D.length).fill(-1), K = [], T = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0, x = 0, y = 0, z = 0, s = 0; const v = []; for (let c = 0; c < 8; c++) { v[c] = D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    for (let e = 0; e < 3; e++) for (let c = 0; c < 8; c++) if (!(c >> e & 1)) { const d = c | 1 << e; if ((v[c] < 0) !== (v[d] < 0)) { const t = v[c] / (v[c] - v[d]); x += (c & 1) + (e === 0 ? t : 0); y += (c >> 1 & 1) + (e === 1 ? t : 0); z += (c >> 2) + (e === 2 ? t : 0); s++; } } no[id(i, j, k)] = K.length / 3; K.push(a[0] + (i + x / s) * h, a[1] + (j + y / s) * h, a[2] + (k + z / s) * h); }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = D[id(i, j, k)] < 0; const q = (e, p0, p1, p2, p3) => { if (o === (D[e] < 0)) return; const [A, C, E, F] = [no[p0], no[p1], no[p2], no[p3]]; if (o) T.push(A, C, E, A, E, F); else T.push(A, E, C, A, F, E); };
    q(id(i + 1, j, k), id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k)); q(id(i, j + 1, k), id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1)); q(id(i, j, k + 1), id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k)); }
  const N = new Float32Array(K.length), e = .0012, nk = isk.length, kemik = new Uint8Array(K.length / 3 * 4), ag = new Uint8Array(K.length / 3 * 4), p0 = new Float32Array(K.length), n0 = new Float32Array(K.length), w = new Float64Array(nk);
  for (let v = 0; v < K.length / 3; v++) { let [x, y, z] = [K[v * 3], K[v * 3 + 1], K[v * 3 + 2]], g; for (let t = 0; t < 2; t++) { const d = f(x, y, z); g = birim([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]); const m = sinir(d, -h, h) * .9; x -= g[0] * m; y -= g[1] * m; z -= g[2] * m; } K[v * 3] = x; K[v * 3 + 1] = y; K[v * 3 + 2] = z; N.set(g, v * 3);
    // ağırlık: yakın parçaların kemikleri, uzunluk boyunca paylaşım
    w.fill(0); for (const p of L) { const d = Math.max(0, rc(p, x, y, z)), s = Math.exp(-d / .0055); if (s < 1e-5) continue; const t = yumusak(.15, .85, ((x - p.A[0]) * p.d[0] + (y - p.A[1]) * p.d[1] + (z - p.A[2]) * p.d[2]) * p.il2); w[p.ka] += s * (1 - t); w[p.kb] += s * t; }
    const sr = [...w.keys()].sort((q, r) => w[r] - w[q]).slice(0, 4), tp = sr.reduce((q, r) => q + w[r], 0) || 1; let kal = 255; sr.forEach((q, i) => { const u = i < 3 ? Math.round(w[q] / tp * 255) : kal; kemik[v * 4 + i] = q; ag[v * 4 + i] = Math.max(0, Math.min(kal, u)); kal -= ag[v * 4 + i]; }); ag[v * 4] += Math.max(0, kal);
    const c = [0, 0, 0], cn = [0, 0, 0]; sr.forEach((q, i) => { const u = ag[v * 4 + i] / 255, r = S ? Sters(S[q], [x, y, z]) : [x, y, z], rn = S ? qDondur(qTers(S[q].q), g) : g; for (let t = 0; t < 3; t++) { c[t] += r[t] * u; cn[t] += rn[t] * u; } }); p0.set(c, v * 3); n0.set(birim(cn), v * 3); }
  return { konum: new Float32Array(K), normal: N, p0, n0, kemik, agirlik: ag, dizin: new Uint32Array(T) };
}
// yapi.mjs parçasını tek kemiğe bağlı ağa çevirir
const katiAg = (p, kemik, bolge, S, renk = [1, 1, 1]) => { const n = p.konum.length / 3, r = { konum: new Float32Array(n * 3), normal: new Float32Array(n * 3), p0: Float32Array.from(p.konum), n0: Float32Array.from(p.normal), kemik: new Uint8Array(n * 4), agirlik: new Uint8Array(n * 4), bolge: new Uint8Array(n).fill(bolge), renk: p.koseRenk ? p.koseRenk : Float32Array.from({ length: n * 3 }, (_, i) => renk[i % 3]), dizin: p.dizin, uv: p.uv }; for (let i = 0; i < n; i++) { r.kemik[i * 4] = kemik; r.agirlik[i * 4] = 255; const v = [p.konum[i * 3], p.konum[i * 3 + 1], p.konum[i * 3 + 2]], q = [p.normal[i * 3], p.normal[i * 3 + 1], p.normal[i * 3 + 2]]; r.konum.set(S ? Suyg(S[kemik], v) : v, i * 3); r.normal.set(S ? qDondur(S[kemik].q, q) : q, i * 3); } return r; };
function agBirles(L) { const t = {}; for (const [k, T, w] of [['konum', Float32Array, 3], ['normal', Float32Array, 3], ['p0', Float32Array, 3], ['n0', Float32Array, 3], ['renk', Float32Array, 3], ['uv', Float32Array, 2], ['kemik', Uint8Array, 4], ['agirlik', Uint8Array, 4], ['bolge', Uint8Array, 1]]) { const n = L.reduce((s, a) => s + a.konum.length / 3, 0); t[k] = new T(n * w); let o = 0; for (const a of L) { if (a[k]) t[k].set(a[k], o); else if (k === 'renk') t[k].fill(1, o, o + a.konum.length); o += a.konum.length / 3 * w; } } const d = []; let o = 0; for (const a of L) { for (const i of a.dizin) d.push(i + o); o += a.konum.length / 3; } t.dizin = new Uint32Array(d); return t; }
// poz tablosu: S(poz) * S(bağlama)^-1, 3x4 matris satırları
function tabloYap(isk, bag, pozlar, cozFn) {
  const nk = isk.length, w = nk * 3, h = pozlar.length * SATIR, V = new Float32Array(w * h * 4);
  pozlar.forEach((ad, pi) => { for (let s = 0; s < SATIR; s++) { const S = cozFn(ad, (s % FAZ) / FAZ); for (let b = 0; b < nk; b++) { const qi = bag ? qTers(bag[b].q) : Q0, q = qCarp(S[b].q, qi), t = cikar(S[b].t, bag ? qDondur(q, bag[b].t) : [0, 0, 0]), X = qDondur(q, [1, 0, 0]), Yy = qDondur(q, [0, 1, 0]), Z = qDondur(q, [0, 0, 1]); for (let r = 0; r < 3; r++) V.set([X[r], Yy[r], Z[r], t[r]], ((pi * SATIR + s) * w + b * 3 + r) * 4); } } });
  return { veri: V, w, h, poz: pozlar.length };
}

export function kediAgi(ag = 'ayakta', h = .0058) {
  const isk = KEDI_ISKELET, bag = coz(isk, kediPoz({ ayakta: 'dur', otur: 'otur', uyu: 'uyu' }[ag], 0), KED_BACAK), S = bag;
  const g = agOr(alanKur(KEDI_SDF, S), h, isk, S); g.bolge = new Uint8Array(g.konum.length / 3); g.uv = new Float32Array(g.konum.length / 3 * 2);
  const P = [g], uyku = ag === 'uyu';
  for (const s of [-1, 1]) { // kulak: içbükey kabuk
    const kab = Y.yuzey((u, v) => { const w = .0182 * Math.pow(1 - v, .66) * (1 + .25 * Math.sin(v * PI)), x = (u - .5) * 2, yy = v * .035, cuk = .0125 * (1 - x * x) * (1 - v * .7); return [.2035 - cuk + .004 - v * .004 + Math.abs(x) * .001, .328 + yy - x * s * .004, s * (.0268 + v * .0095) + x * w]; }, 8, 9, { kalinlik: .0016 }); const n = kab.konum.length / 3, ic = katiAg(kab, 4, 7, S); for (let i = 0; i < n; i++) ic.renk[i * 3] = kab.normal[i * 3] > .1 ? 1 : 0; /* renk.r: iç yüz oranı */ P.push(ic);
    if (!uyku) { const goz = Y.donustur(Y.kure(.0094, { dilim: 22 }), { konum: [.2487, .3078, s * .0214] }); P.push(katiAg(goz, 4, 1, S)); }
    else P.push(katiAg(Y.boru([[.2475, .3045, s * .029], [.2535, .3015, s * .0225], [.2555, .3015, s * .0145]], .0011, { dilim: 5, bolum: 8 }), 4, 3, S, [.03, .02, .015]));
    for (let i = 0; i < 6; i++) { const e = (i % 3 - 1), k = i < 3 ? 1 : .82; P.push(katiAg(Y.boru([[.2635 - (i > 2 ? .003 : 0), .2845 + e * .0024, s * .0105], [.272, .2865 + e * .008, s * .034 * k], [.264, .281 + e * .016, s * .066 * k]], t => .00042 * (1.05 - t), { dilim: 3, bolum: 6 }), 4, 3, S, [.9, .88, .82])); } }
  P.push(katiAg(Y.buk(Y.kure(.0052, { dilim: 14 }), ([x, y, z]) => [.2738 + x * .62, .2915 + y * .72, z * (1 + y * 90)], 60), 4, 2, S));
  const t = agBirles(P); return { ad: 'kedi_' + ag, tur: 'kedi', ...t, tablo: tabloYap(isk, bag, Object.keys(KEDI_POZ), (a, f) => coz(isk, kediPoz(a, f), KED_BACAK)), kemikSay: isk.length };
}

// ---------- kuşlar ----------
// kemik: 0 gövde 1 boyun 2 baş 3 kuyruk 4 iç kanat sağ 5 el kanadı sağ 6-7 sol, 8-9 bacak/ayak sağ, 10-11 sol
export const KUS_POZ = { dur: 0, yuru: 1, cirp: 2, suzul: 3 };
export const KUS = {
  guvercin: { boy: .1, B: .32, kol: .145, el: .19, veter: .125, adim: .16, govde: [.27, .3, .35], cirpHz: 7.5 },
  marti: { boy: .15, B: .6, kol: .29, el: .4, veter: .165, adim: .24, govde: [.88, .88, .87], cirpHz: 2.9 },
};
function kusIskelet(c, m) { const k = m ? 1.85 : 1, y = m ? .2 : .128, K = m ? .29 : .145; return [[-1, [0, y, 0]], [0, [.075 * k, y + .022 * k, 0]], [1, [.112 * k, y + .072 * k, 0]], [0, [-.09 * k, y + .004 * k, 0]], [0, [.045 * k, y + .026 * k, .032 * k]], [4, [.055 * k, y + .026 * k, .032 * k + K]], [0, [.045 * k, y + .026 * k, -.032 * k]], [6, [.055 * k, y + .026 * k, -.032 * k - K]], [0, [.005 * k, y - .045 * k, .022 * k]], [8, [.0, .012, .022 * k]], [0, [.005 * k, y - .045 * k, -.022 * k]], [10, [.0, .012, -.022 * k]]]; }
function kusPoz(c, m, isk, ad, f) {
  const P = { R: {}, kok: [...isk[0][1]] }, uc = ad === 'cirp' || ad === 'suzul', egim = m ? 0 : 0;
  if (ad === 'dur') { const b = pencere(f, .2, .42) - pencere(f, .5, .8), e = m ? 0 : pencere(f, .82, .98); P.R[0] = qz(.1 - .55 * e); P.R[1] = qq(qy(b * .5), qz(.1 - 1.2 * e)); P.R[2] = qq(qy(b * .9), qz(-.02 - 1.1 * e)); P.R[3] = qz(.04 + .5 * -e); }
  if (ad === 'yuru') { const g = (f * 2) % 1, kay = .016 * (g < .62 ? 1 - 2 * g / .62 : -1 + 2 * yumusak(.62, 1, g)); P.R[0] = qz(.04 + .03 * cs(f * 2)); P.kok[1] += .003 * cs(f * 2); P.R[1] = qz(-.1 - kay * 9); P.R[2] = qz(0); P.R[3] = qz(-.02); }
  if (uc) { const s = ad === 'cirp', A = s ? (m ? .62 : 1.05) : 0, ic = A * cs(f) + (m ? .12 : .1), dis = s ? A * .95 * cs(f - .13) - (m ? .22 : .1) : (m ? -.13 : .02) + .02 * sn(f), don = s ? .35 * sn(f - .02) : 0, kir = s ? .5 * Math.max(0, -sn(f - .05)) : (m ? .16 : .1); P.kok[1] += s ? -.018 * (m ? 1.6 : 1) * cs(f - .06) : 0; P.R[0] = qz(m ? .02 : .06); P.R[1] = qz(-.42); P.R[2] = qq(qy(.0), qz(-.12)); P.R[3] = qz(-.02 + (s ? .06 * sn(f) : 0));
    for (const [b, i] of [[4, 1], [6, -1]]) { P.R[b] = qq(qx(-ic * i), qy(kir * .55 * i), qz(don)); P.R[b + 1] = qq(qx(-dis * i), qy(-kir * i), qz(don * 1.3)); } P.R[8] = P.R[10] = qz(-1.5); P.R[9] = P.R[11] = qz(-1.9); }
  else for (const [b, o] of [[8, 0], [10, .5]]) { const g = ((f + o) % 1), y = isk[b][1][1] - isk[b + 1][1][1], A = c.adim * .28; let dx = 0, dy = 0, a = 0; if (ad === 'yuru') { if (g < .6) dx = lerp(A, -A, g / .6); else { const t = (g - .6) / .4; dx = lerp(-A, A, yumusak(0, 1, t)); dy = .02 * Math.sin(PI * t) * (m ? 1.6 : 1); a = -.7 * Math.sin(PI * t); } } P.R[b] = qz(Math.atan2(dx, y - dy)); P.R[b + 1] = qz(a); P['ay' + b] = dy; }
  return P;
}
const kusCoz = (c, m, isk) => (ad, f) => coz(isk, kusPoz(c, m, isk, ad, f), []);
export function kusAgi(cins = 'guvercin', ucan = false, h) {
  const c = KUS[cins], m = cins === 'marti', k = m ? 1.85 : 1, isk = kusIskelet(c, m), y = isk[0][1][1], q = (x, yy, z = 0) => [x * k, y + yy * k, z * k], P = [], z = zar(m ? 5 : 9);
  const alan = [[0, q(.035, .0), .05 * k, 0, q(-.045, .002), .038 * k, 0, .03 * k], [0, q(-.045, .002), .037 * k, 0, q(-.105, .004), .013 * k, 3, .02 * k], [0, q(.05, .004), .046 * k, 0, q(.078, .026), (m ? .034 : .03) * k, 1, .025 * k], [0, q(.078, .026), (m ? .032 : .029) * k, 1, q(.11, .073), (m ? .0215 : .0185) * k, 2, .015 * k], [0, q(.112, .079), (m ? .023 : .0185) * k, 2, q(.122, .078), (m ? .0195 : .0155) * k, 2, .008 * k], ...ayna([[1, q(0, -.03, .02), .017 * k, 0, q(.004, -.052, .022), .008 * k, 8, .012 * k]]).map(p => { p = [...p]; if (p[6] === 11) p[6] = 10; return p; })];
  const g = agOr(alanKur(alan, null), h || (m ? .0095 : .0052), isk, null), n = g.konum.length / 3; g.bolge = new Uint8Array(n); g.uv = new Float32Array(n * 2); g.renk = new Float32Array(n * 3);
  const tuy = (x, yy, zz) => { x /= k; yy = (yy - y) / k; if (m) { const s = yumusak(.028, .04, yy + .004 * Math.sin(x * 90)) * (x < .055 ? 1 : 0); return [lerp(.7, .3, s), lerp(.7, .325, s), lerp(.69, .36, s)]; } const by = yumusak(.05, .078, x + yy * .35) * (1 - yumusak(.052, .066, yy)), bas = yumusak(.05, .064, yy) * (x > .07 ? 1 : 0), t = yumusak(.03, .062, yy + x * .1); let r = [.25, .275, .32]; r = r.map((v, i) => lerp(v, [lerp(.15, .045, t), lerp(.075, .17, t), lerp(.16, .12, t)][i], by * .85)); r = r.map((v, i) => lerp(v, [.13, .15, .19][i], bas)); const kc = yumusak(-.05, -.065, x) * yumusak(-.095, -.08, x) * (yy > 0 ? 1 : .3); return r.map(v => lerp(v, .7, kc * .8)); };
  for (let i = 0; i < n; i++) g.renk.set(tuy(g.p0[i * 3], g.p0[i * 3 + 1], g.p0[i * 3 + 2]), i * 3); P.push(g);
  // telek: uzun, uca doğru yuvarlak, hafif bombeli yüzey. kök, yön (birim), boy, en, renk kökten uca
  const telek = (kok, yon, up, L, en, kem, r0, r1, uc, bom = .06) => { const yan = birim(capraz(up, yon)); const p = Y.yuzey((u, v) => { const x = (u - .5) * 2, w = en * (v < .1 ? .4 + v * 6 : 1) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (v - .72) / .28), 2.4))) , a = x * w * .5, e = -bom * L * v * v + .05 * en * (1 - x * x); return [0, 1, 2].map(i => kok[i] + yon[i] * L * v + yan[i] * a + up[i] * e); }, 2, 7, {}); const nn = p.konum.length / 3; p.koseRenk = new Float32Array(nn * 3); for (let i = 0; i < nn; i++) { const v = Math.floor(i / 3) / 7, e = i % 3 === 1 ? .82 : 1.05; let r = r0.map((a, j) => lerp(a, r1[j], v)); if (uc && v > uc[0]) r = uc[1]; if (uc && uc[2] && v > .93) r = [.85, .85, .83]; p.koseRenk.set(r.map(a => a * e), i * 3); } p.uv = p.uv.map((v, i) => i % 2 ? v * L : v * en); return katiAg(p, kem, 6, null); };
  const gri = m ? [.27, .295, .33] : [.3, .33, .38], acik = m ? [.38, .405, .435] : [.42, .45, .5], koyu = m ? [.02, .02, .022] : [.1, .11, .125];
  const N = m ? 12 : 12; for (let i = 0; i < N; i++) { const t = (i / (N - 1) - .5) * 2, a = t * (ucan ? (m ? .42 : .5) : .13), L = (m ? .085 : .115) * k; P.push(telek(q(-.092, .006 - Math.abs(t) * .002, t * .011), birim([-Math.cos(a), -.03, Math.sin(a)]), [0, 1, 0], L, (m ? .021 : .022) * k, 3, m ? [.7, .7, .69] : gri, m ? [.7, .7, .7] : gri, m ? null : [.72, [.05, .055, .065]], .02)); }
  for (const s of [1, -1]) { const ki = s > 0 ? 4 : 6, ke = ki + 1, om = isk[ki][1], bl = isk[ke][1];
    if (ucan) { // açık kanat: 11 el teleği + 12 kol teleği + örtü
      const V = c.veter; for (let i = 0; i < 13; i++) { const t = i / 12, kk = [lerp(om[0], bl[0], t) - .012 * k, om[1] - .001 * i * .2, lerp(om[2], bl[2], t)]; P.push(telek(kk, birim([-1, -.02, s * lerp(-.05, .1, t)]), [0, 1, 0], V * lerp(1, 1.02, t), V * .3, ki, gri, acik, m ? [.86, [.66, .66, .66]] : [.55, i > 1 ? (t < .9 ? [.07, .075, .085] : gri) : gri], .05)); }
      const NE = 10; for (let i = 0; i < NE; i++) { const t = i / (NE - 1), a = lerp(.14, 1.36, Math.pow(t, .9)), L = c.el * lerp(.6, m ? .98 : .94, Math.sin(Math.min(1, t * 1.12) * PI / 2)), kk = [bl[0] - .006 * k + t * .006 * k, bl[1] + .0006 * i, bl[2] + s * t * c.el * .24]; P.push(telek(kk, birim([-Math.cos(a), 0, s * Math.sin(a)]), [0, 1, 0], L, V * lerp(.27, .17, t), ke, m ? gri : gri, m ? acik : koyu, m ? [lerp(.98, .52, t), koyu, t > .4] : [.8, koyu], .035)); }
      for (const [b0, x0, x1, z0, z1, v0, v1] of [[ki, om[0] + .02 * k, bl[0] + .012 * k, om[2] - s * .02 * k, bl[2], V * .72, V * .62], [ke, bl[0] + .012 * k, bl[0] - .012 * k, bl[2], bl[2] + s * c.el * .5, V * .62, V * .2]]) { const ort = Y.yuzey((u, v) => { const t = u, x = (v - .28), kal = .012 * k * (1 - .6 * t * (b0 === ke ? 1 : .3)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / (x < 0 ? .28 : .72)), 2))); return [lerp(x0, x1, t) - v * lerp(v0, v1, t) + .008 * k * Math.sin(t * PI), om[1] + .002 * k + kal * .8, lerp(z0, z1, t)]; }, 10, 8, {}), alt = Y.yuzey((u, v) => [lerp(x0, x1, u) - v * lerp(v0, v1, u) + .008 * k * Math.sin(u * PI), om[1] - .003 * k - .002 * k * Math.sin(v * PI), lerp(z0, z1, u)], 10, 4, {}); for (const [o, r] of [[ort, gri], [alt, m ? [.66, .66, .66] : [.55, .57, .6]]]) P.push(katiAg(o, b0, 6, null, r)); } }
    else { // kapalı kanat: gövdeye yatmış kabuk + kuyruğa uzanan el telekleri
      const F = alanKur(alan, null).f, kb = Y.yuzey((u, v) => { const o = Math.pow(1 - u, 2.2), a = lerp(lerp(-.62, .1, Math.pow(u, .8)), 1.22 - .1 * o, v), x = lerp(.068 - .02 * Math.abs(v - .45), -.105 - .03 * (1 - v), u) * k, cy = y + .004 * k * (1 + u); let r = .085 * k; const yy = Math.sin(a), zz = Math.cos(a) * s; for (let i = 0; i < 30; i++) { const d = F(x, cy + yy * r, zz * r); r = Math.max(.003 * k, r - d * .95); if (d < 1e-5) break; } const kn = Math.min(1, Math.min(u * 5, (1 - u) * 3 + .35, v * 5, 1)), kal = (.0062 * Math.sqrt(Math.max(0, kn)) + .009 * u * u - .0015) * k; return [x, cy + yy * (r + kal), zz * (r + kal)]; }, 22, 14, {}); const nn = kb.konum.length / 3; kb.koseRenk = new Float32Array(nn * 3); for (let i = 0; i < nn; i++) { const u = i % 23 / 22, v = Math.floor(i / 23) / 14; let r = m ? gri : [.36, .39, .44]; if (!m) for (const b of [.52, .74]) { const d = Math.abs(u + v * .22 - b - .08); if (d < .045 && v < .72) r = [.045, .05, .06]; } kb.koseRenk.set(r, i * 3); } P.push(katiAg(kb, 0, 6, null));
      for (let i = 0; i < 6; i++) P.push(telek(q(-.055 - i * .004, .012 + i * .0032, s * (.029 - i * .0028)), birim([-1, -.06 + i * .012, -s * (.17 - i * .012)]), birim([0, .75, s * .66]), (.075 + i * .0085 + (m ? .02 : 0)) * k, .017 * k, 0, m ? koyu : [.2, .22, .26], koyu, m ? [.8, koyu, 1] : null, .01)); }
    // göz, bacak
    P.push(katiAg(Y.donustur(Y.kure((m ? .0032 : .0034) * k, { dilim: 12 }), { konum: q(.1235, .083, s * (m ? .0165 : .0138)) }), 2, 5, null, m ? [.75, .6, .12] : [.75, .16, .02]), katiAg(Y.donustur(Y.kure((m ? .0021 : .0021) * k, { dilim: 10 }), { konum: q(.1245, .083, s * (m ? .0184 : .0156)) }), 2, 5, null, [.005, .005, .005]));
    const kb = s > 0 ? 8 : 10, e = isk[kb][1], a = isk[kb + 1][1], rb = m ? [.75, .5, .06] : [.5, .07, .07]; P.push(katiAg(Y.boru([e, [e[0] - .004 * k, (e[1] + a[1]) / 2, e[2]], a], .0026 * k, { dilim: 6, bolum: 5 }), kb, 5, null, rb)); for (const [u, L] of [[0, .026], [.5, .022], [-.5, .022], [PI, .013]]) P.push(katiAg(Y.boru([[a[0], .0065, a[2]], [a[0] + Math.cos(u) * L * .5 * k, .0062, a[2] + Math.sin(u) * L * .5 * k], [a[0] + Math.cos(u) * L * k, .0022, a[2] + Math.sin(u) * L * k]], t => .0022 * k * (1 - t * .5), { dilim: 5, bolum: 5 }), kb + 1, 5, null, rb));
    if (m) P.push(katiAg(Y.yuzey((u, v) => { const an = (u - .5) * 1; return [a[0] + Math.cos(an) * v * .023 * k, .0045 - v * .002, a[2] + Math.sin(an) * v * .023 * k]; }, 4, 2, {}), kb + 1, 5, null, rb)); }
  // gaga
  const gg = m ? [.8, .56, .08] : [.12, .1, .1]; P.push(katiAg(Y.boru([q(.134, .078), q(m ? .15 : .146, .076), q(m ? .163 : .1545, .071), q(m ? .166 : .1555, .068)], t => (m ? .0062 : .0042) * k * (1 - t * .78), { dilim: 8, bolum: 10 }), 2, 5, null, gg)); if (m) P.push(katiAg(Y.donustur(Y.kure(.0022 * k, { dilim: 8 }), { konum: q(.157, .0702) }), 2, 5, null, [.6, .05, .02])); else P.push(katiAg(Y.donustur(Y.kure(.0036, { dilim: 10 }), { konum: q(.1385, .0815) }), 2, 5, null, [.7, .68, .64]));
  const t = agBirles(P); return { ad: cins + (ucan ? '_ucan' : '_yerde'), tur: cins, ...t, tablo: tabloYap(isk, null, Object.keys(KUS_POZ), kusCoz(c, m, isk)), kemikSay: isk.length };
}
export const canliUret = () => [kediAgi('ayakta'), kediAgi('otur'), kediAgi('uyu'), kusAgi('guvercin'), kusAgi('guvercin', true), kusAgi('marti'), kusAgi('marti', true)];
export const CANLI_AG = { kedi_ayakta: () => kediAgi('ayakta'), kedi_otur: () => kediAgi('otur'), kedi_uyu: () => kediAgi('uyu'), guvercin_yerde: () => kusAgi('guvercin'), guvercin_ucan: () => kusAgi('guvercin', true), marti_yerde: () => kusAgi('marti'), marti_ucan: () => kusAgi('marti', true) };

// ---------- hareket: T'nin kapalı fonksiyonu ----------
// kayit: {tur, cins, konum:[x,y,z], yon (rad, 0=+x, -z'ye doğru artar), poz, tohum, kac?:{t, yon, hiz?, zemin?}, tur2?}
// dönen: {ag, konum, yon, yatis, egim, pozA, fazA, pozB, fazB, karis, olcek}
export function canliDurum(k, T) {
  const o = (k.tohum || 1) * .377 % 1, ileri = a => [Math.cos(a), 0, -Math.sin(a)], S = { ag: '', konum: [...k.konum], yon: k.yon, yatis: 0, egim: 0, pozA: 0, fazA: 0, pozB: 0, fazB: 0, karis: 0, olcek: k.olcek || 1 };
  const t = k.kac ? T - k.kac.t : -1, fr = x => ((x % 1) + 1) % 1;
  if (k.tur === 'kedi') { const P = KEDI_POZ, bos = k.poz === 'uyu' ? [P.uyu, fr(T / 3.4 + o)] : k.poz === 'otur' ? [P.otur, fr(T / 9 + o)] : [P.dur, fr(T / 3 + o)], ad = k.poz === 'uyu' ? 'kedi_uyu' : k.poz === 'otur' ? 'kedi_otur' : 'kedi_ayakta';
    S.ag = ad; S.pozA = S.pozB = bos[0]; S.fazA = S.fazB = bos[1]; if (t <= 0) return S;
    const v = k.kac.hiz || 6.2, ta = .22, g = Math.max(0, t - .09), s = v * (g - ta * (1 - Math.exp(-g / ta))), d = ileri(k.kac.yon), y = k.kac.zemin ?? 0, kv = .35 * Math.sin(s * .55) * yumusak(0, 3, s); S.konum = [k.konum[0] + d[0] * s - d[2] * kv, Math.max(y, k.konum[1] + (g > 0 ? 1.15 * g - 4.9 * g * g : 0)), k.konum[2] + d[2] * s + d[0] * kv];
    let dy = ((k.kac.yon - k.yon + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; S.yon = k.yon + dy * yumusak(0, .2, t); S.yatis = -.25 * dy * pencere(t / .4, 0, 1); S.pozB = P.kos; S.fazB = fr(s / KEDI_ADIM.kos + .55); S.karis = yumusak(0, .13, t); if (t > .13) S.ag = 'kedi_ayakta'; return S; }
  const P = KUS_POZ, c = KUS[k.tur];
  if (k.poz === 'suzul') { // geniş daire çizen kuş
    const r = k.yaricap || 14, w = (k.hiz || 8) / r * (k.ters ? -1 : 1), a = w * T + o * 6.28, ac = [k.konum[0] + Math.cos(a) * r, k.konum[1] + 1.4 * Math.sin(a * .7 + o * 9), k.konum[2] - Math.sin(a) * r], cp = pencere(T / 7.3 + o, .1, .5); Object.assign(S, { ag: k.tur + '_ucan', konum: ac, yon: a + (w > 0 ? PI / 2 : -PI / 2), yatis: (w > 0 ? -1 : 1) * Math.atan((k.hiz || 8) ** 2 / r / 9.8), egim: .05, pozA: P.suzul, fazA: fr(T / 4), pozB: P.cirp, fazB: fr(T * c.cirpHz * .8 + o), karis: cp }); return S; }
  S.ag = k.tur + '_yerde'; if (k.poz === 'yuru') { // durup yürüyerek gezinir
    const D = 5 + o * 3, n = Math.floor(T / D + o), u = fr(T / D + o), z = i => { const q = zar((k.tohum || 1) * 131 + i * 17 + 7); return [k.konum[0] + q.ara(-.8, .8), k.konum[2] + q.ara(-.8, .8)]; }, A = z(n), B = z(n + 1), C = z(n - 1), e = yumusak(.3, .95, u), L = Math.hypot(B[0] - A[0], B[1] - A[1]), y1 = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), y0 = Math.atan2(-(A[1] - C[1]), A[0] - C[0]), dy = ((y1 - y0 + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; S.konum = [lerp(A[0], B[0], e), k.konum[1], lerp(A[1], B[1], e)]; S.yon = y0 + dy * yumusak(.2, .34, u); S.pozA = P.dur; S.fazA = fr(T / 3.7 + o); S.pozB = P.yuru; S.fazB = fr(L * e / c.adim); S.karis = yumusak(.24, .32, u) * (1 - yumusak(.9, .97, u)); }
  else { S.pozA = S.pozB = P.dur; S.fazA = S.fazB = fr(T / 5 + o); }
  if (t > 0) { const b = canliDurum({ ...k, kac: null }, k.kac.t), g = Math.max(0, t - .06), v = k.kac.hiz || 7, s = v * (g - .5 * (1 - Math.exp(-g / .5))), d = ileri(k.kac.yon + (o - .5) * .9), yk = 3.2 * g + 1.1 * Math.min(g, 2) * g; let dy = ((k.kac.yon + (o - .5) * .9 - b.yon + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI; Object.assign(S, b, { konum: [b.konum[0] + d[0] * s, b.konum[1] + yk, b.konum[2] + d[2] * s], yon: b.yon + dy * yumusak(0, .35, t), yatis: -.5 * dy * pencere(t / .7, 0, 1), egim: .55 * Math.exp(-t * 1.1), pozA: P.suzul, fazA: 0, pozB: P.cirp, fazB: fr(t * c.cirpHz + .02), karis: 1 - .6 * yumusak(2.5, 4, t) }); if (t > .05) S.ag = k.tur + '_ucan'; }
  return S;
}
// Durum -> köşe gölgelendirici sabitleri: uCanliM (mat4), uCanliP (pozA, fazA, pozB, fazB), uCanliK (karis, tohum, cins, tüy katı)
export function canliMatris(S) { const q = qq(qy(S.yon), qz(S.egim), qx(S.yatis)), X = qDondur(q, [S.olcek, 0, 0]), Yy = qDondur(q, [0, S.olcek, 0]), Z = qDondur(q, [0, 0, S.olcek]); return [...X, 0, ...Yy, 0, ...Z, 0, ...S.konum, 1]; }

export const CANLI_GLSL = {
  kose: /* glsl */`
// Kemik karışımı: tablo dokusu (rgba16f, doğrusal süzme). p: pozA,fazA,pozB,fazB
mat4x3 canliKemik(sampler2D tb,uvec4 b,vec4 w,vec4 p,float k){vec2 s=1./vec2(textureSize(tb,0));vec2 y=(vec2(p.x,p.z)*33.+vec2(p.y,p.w)*32.+.5)*s.y;vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0);
 for(int i=0;i<4;i++){if(w[i]<=0.)continue;float x=(float(b[i])*3.+.5)*s.x;for(int j=0;j<2;j++){float a=w[i]*(j==0?1.-k:k);if(a<=0.)continue;float v=y[j];r0+=a*textureLod(tb,vec2(x,v),0.);r1+=a*textureLod(tb,vec2(x+s.x,v),0.);r2+=a*textureLod(tb,vec2(x+2.*s.x,v),0.);}}
 return transpose(mat3x4(r0,r1,r2));}
// Tüyün yatış yönü (ayakta duruş uzayında): sırtta geriye, bacakta aşağı, yüzde burundan geriye
vec3 tuyYon(vec3 p){vec3 d=vec3(-1.,-.25,0.);float bacak=smoothstep(.16,.1,p.y);d=mix(d,vec3(-.15,-1.,0.),bacak);if(p.x>.2)d=mix(d,normalize(p-vec3(.285,.29,0.)),.8);return normalize(d);}
float tuyBoy(vec3 p){float b=.0085;b=mix(b,.0035,smoothstep(.1,.03,p.y));b=mix(b,.0032,smoothstep(.2,.25,p.x));b=mix(b,.0125,smoothstep(-.18,-.24,p.x));b*=smoothstep(.0085,.0135,length(p-vec3(.2505,.308,.0222*sign(p.z))))*smoothstep(.005,.009,length(p-vec3(.274,.2915,0.)));b*=1.+.6*smoothstep(.2,.17,p.y)*smoothstep(.14,.17,p.y)*step(p.x,.16);return b;}
`,
  parca: /* glsl */`
// Kuş tüyü pulları: üst üste binen yuvarlak kenarlar. Dönen: x yükseklik 0..1, y kenar gölgesi. bas: pul boyu (m)
vec2 kusPul(vec3 p,float bas){vec2 u=vec2(p.x,p.y+abs(p.z)*.35)/bas;float h=0.,g=1.;for(int i=0;i<3;i++){float r=floor(u.x*1.6)+float(1-i);vec2 c=vec2((r+.5)/1.6,floor(u.y+.5*mod(r,2.))+.5-.5*mod(r,2.));vec2 d=(u-c)*vec2(1.15,1.75);float l=length(d);if(l<1.){h=1.-l*l*.5;g=smoothstep(1.,.78,l);break;}}return vec2(h,g);}
float kediSerit(vec3 p){ // tekir çizgileri: gövdede dikey, bacak ve kuyrukta halka, alında M
  float b=gur(p*vec3(16.,22.,16.)),b3=gur(p*vec3(48.,34.,48.)),s;float gv=p.x*150.+3.2*sin(p.y*21.+b*2.4)+b*8.+b3*2.2;s=smoothstep(.0,.75,sin(gv))*smoothstep(.165,.2,p.y+b*.02)*mix(.35,1.,smoothstep(.25,.55,b3));
  float sirt=smoothstep(.016,.007,abs(p.z)+(b-.5)*.006)*smoothstep(.245,.26,p.y);s=max(s*smoothstep(.0,.02,abs(p.z)+.008),sirt);
  float hl=smoothstep(.0,.6,sin(p.y*175.+b*5.));s=mix(s,hl*.85,smoothstep(.16,.13,p.y));float ky=smoothstep(-.1,.5,sin(p.x*112.+b*1.5));s=mix(s,ky,smoothstep(-.19,-.21,p.x));s=mix(s,1.,smoothstep(-.42,-.435,p.x));
  if(p.x>.19){float al=smoothstep(.15,.75,sin(abs(p.z)*430.+1.2+b*1.5+(p.x-.22)*30.))*smoothstep(.316,.326,p.y);float yn=smoothstep(.2,.8,sin(p.y*330.+abs(p.z)*90.+b*3.))*smoothstep(.012,.02,abs(p.z))*smoothstep(.252,.235,p.x);s=max(al,yn*.8)*(.9);}
  return s;}
// cins: 0 tekir, 1 sarman, 2 siyah-beyaz. bolge: bkz. canlilar.mjs. Dönen: yayınım rengi; pr: pürüz
vec3 kediRenk(vec3 p,vec3 n,float cins,int bolge,vec3 tepe,out float pr){pr=.78;if(bolge==3){pr=.4;return tepe;}
  if(bolge==1){vec3 q=normalize(p-vec3(.2487,.3078,.0214*sign(p.z)));float a=q.z*sign(p.z)*.8+q.x*.0,yy=q.y;vec3 b=normalize(vec3(.83,.06,.55*sign(p.z)));vec3 u=normalize(cross(vec3(0,1,0),b)),w=cross(b,u);vec2 e=vec2(dot(q,u),dot(q,w));float r=length(e);vec3 ir=cins>1.5?vec3(.36,.29,.05):cins>.5?vec3(.4,.2,.03):vec3(.2,.23,.065);ir*=.6+.8*gur(vec2(atan(e.y,e.x)*9.,r*6.));ir*=mix(1.35,.35,smoothstep(.5,.86,r));float ya=smoothstep(.02,-.02,length(vec2(e.x*3.1,e.y*.95))-.52);e.x*=sign(p.z);float kp=max(smoothstep(-.03,.03,e.y-(.47-.36*e.x-.42*e.x*e.x)),smoothstep(-.03,.03,-e.y-(.68+.12*e.x-.35*e.x*e.x)));pr=mix(.05,.6,kp);return mix(mix(ir,vec3(.003),max(ya,smoothstep(.84,.9,r))),mix(vec3(.02,.016,.013),cins<.5?vec3(.27,.21,.145):cins<1.5?vec3(.5,.29,.13):vec3(.018),smoothstep(.62,.84,abs(e.y)+.25*abs(e.x))),kp);}
  if(bolge==2){pr=.35;return cins>1.5?vec3(.02,.015,.015):vec3(.42,.15,.12);}
  float b=gur(p*60.),b2=gur(p*vec3(9.));vec3 c;
  if(cins<.5){float s=kediSerit(p);vec3 a=mix(vec3(.27,.2,.13),vec3(.36,.29,.2),b2);c=mix(a,vec3(.04,.03,.022),s*.88);float ak=smoothstep(.1,-.55,n.y)*step(p.x,.2)*step(.13,p.y)+smoothstep(.283,.277,p.y)*smoothstep(.225,.24,p.x);c=mix(c,vec3(.55,.47,.36),clamp(ak,0.,1.)*.75);if(p.x>.2)c=mix(c,vec3(.6,.53,.42),smoothstep(.016,.006,length(p-vec3(.262,.283,.009*sign(p.z))))*.9);}
  else if(cins<1.5){float s=kediSerit(p);c=mix(vec3(.5,.255,.1),vec3(.31,.125,.04),s*.75);c=mix(c,vec3(.7,.56,.39),clamp(smoothstep(.1,-.55,n.y)*step(.13,p.y)+smoothstep(.02,.008,length(p-vec3(.262,.28,.008*sign(p.z)))),0.,1.)*.85);c=mix(c,vec3(.8,.72,.58),smoothstep(.04,.03,p.y+.01*b));}
  else{float ak=smoothstep(.0,.012,.185+.03*(b2-.4)-p.y)*step(p.y,.19)*smoothstep(-.09,-.03,p.x);ak=max(ak,smoothstep(.06,.045,p.y+.02*b2));ak=max(ak,smoothstep(.0,.01,p.x-.143-.05*b2-max(0.,p.y-.23)*.9)*step(p.x,.205));if(p.x>.19)ak=smoothstep(.0,.004,(.2965+(p.x-.2)*.42-abs(p.z)*1.15)-p.y+.004*b);ak=max(ak,smoothstep(-.425,-.44,p.x));c=mix(vec3(.013,.012,.012),vec3(.8,.77,.7),clamp(ak,0.,1.));}
  if(bolge==7){float ic=smoothstep(.45,.95,tepe.r);c=mix(c,mix(vec3(.46,.24,.19),c*1.1+.05,.3+.2*gur(p*vec3(90.,260.,420.))),ic);}
  if(bolge!=7&&p.x>.225&&abs(p.z)>.006){vec3 e=p-vec3(.2495,.3078,.0215*sign(p.z));float g=length(e*vec3(.6,1.12,1.));c=mix(c,vec3(.014),smoothstep(.0108,.0094,g)*.9);if(cins<1.5)c=mix(c,vec3(.62,.52,.38),smoothstep(.0155,.0125,g)*smoothstep(.0098,.0118,g)*.5);}
  return c*(.82+.36*b);}
// Tüy ışığı: sarma yayınım + kenar tüylenmesi (arkadan ışık)
vec3 tuyIsik(vec3 N,vec3 V,vec3 L,vec3 c){float w=.35,d=max(0.,(dot(N,L)+w)/((1.+w)*(1.+w)));float kn=pow(1.-max(0.,dot(N,V)),3.);return c/3.14159*d+(c*.6+.04)*kn*(.25+.75*pow(max(0.,dot(-V,L)),2.))*smoothstep(-.6,.3,dot(N,L));}
// Kabuk katmanı deliği: true ise parça atılır. t: katman 0..1
bool tuyBos(vec3 p,vec3 f,float t){if(t<=0.)return false;vec3 q=p*820.;q-=f*dot(q,f)*.55;vec3 i=floor(q);vec3 h=h33(i+.5);float r=length(fract(q)-.5-(h-.5)*.3);return r>mix(.72,.12,t)*(.55+.6*h.x);}
`,
};
export { alanKur, agOr }; // martı (marti.mjs) aynı örgüyü kullanır
