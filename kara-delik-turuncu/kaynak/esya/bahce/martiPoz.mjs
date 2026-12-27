// Martının duruşları: her poz sayılardan oluşan düz bir kayıt (karıştırılabilir), coz() onu 46 kemiğe çevirir. Hepsi zamanın kapalı fonksiyonu.
import { topla, cikar, carp, birim, nokta, capraz, qEksen, qCarp, qDondur, qTers, qBirim, sinir, yumusak, lerp, zar } from '../../cekirdek/mat.js'; import { KB, ISKELET, TEL } from './marti.mjs';
const PI = Math.PI, qz = a => qEksen([0, 0, 1], a), qy = a => qEksen([0, 1, 0], a), qx = a => qEksen([1, 0, 0], a), qq = (...l) => l.reduce(qCarp), J = ISKELET.map(x => x[1]);
const yay = (a, b) => { a = birim(a); b = birim(b); const d = nokta(a, b); if (d < -.9999) return qz(PI); const c = capraz(a, b); return qBirim([c[0], c[1], c[2], 1 + d]); };
export const GAGA = [.1520, .1955, 0]; // simidin tutulduğu yer (baş kemiği, bağlama uzayı)
export const SIFIR = { kx: 0, ky: 0, kz: 0, eg: .17, ya: 0, b1: .05, b2: .02, uz: 0, hy: 0, hp: 0, hr: 0, ce: 0, kr: 0, ka: 1, ac: 0, kl: .2, k2: -.12, k3: -.18, sp: .2, dr: .45, bl: .5, bu: 0, fn: .95, as: 0, te: .4, tp: 0, ba: 0, bs: 0 };
export const karis = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
// poz -> kemik satırları (3x4). V verilirse yazar; başın dönüşünü ve yerini döndürür
export function coz(p, V, of = 0) {
  const q = new Array(KB.say), w = new Array(KB.say), s = new Array(KB.say).fill(1), koy = (b, qb, a, ol = 1) => { q[b] = qb; w[b] = topla(w[a], qDondur(q[a], carp(cikar(J[b], J[a]), s[a]))); s[b] = ol; };
  const G = qq(qx(p.ya), qz(p.eg)); q[0] = G; w[0] = [J[0][0] + p.kx, J[0][1] + p.ky, J[0][2] + p.kz];
  const bas = qq(qy(p.hy), qz(p.hp), qx(p.hr)), up = [0, 1, 0]; koy(1, qq(qy(p.hy * .12), qz(p.b1 + p.eg * .4)), 0); koy(2, qq(qy(p.hy * .5), qz(p.b2)), 1); w[2] = topla(w[2], [p.uz * .25, p.uz * .45, 0]); koy(3, bas, 2); w[3] = topla(w[3], [p.uz * .25, p.uz * .55, 0]); koy(4, qCarp(bas, qz(-p.ce)), 3); koy(5, bas, 3, lerp(.80, 1.04, p.kr)); koy(6, bas, 3, lerp(.80, 1.04, p.kr));
  koy(7, qCarp(G, qz(p.tp)), 0); koy(8, qq(G, qz(p.tp), qy(p.te)), 0); koy(9, qq(G, qz(p.tp), qy(-p.te)), 0);
  for (const [B, T, e] of [[KB.R, KB.telR, 1], [KB.L, KB.telL, -1]]) { const kl = p.kl + e * p.as, ac = Math.max(1e-4, p.ac);
    koy(B, qq(G, qx(-e * kl), qy(-e * p.sp), qz(p.bu)), 0, ac); koy(B + 1, qq(q[B], qy(e * p.dr), qx(-e * p.k2)), B, ac); koy(B + 2, qq(q[B + 1], qy(-e * p.bl), qx(-e * p.k3)), B + 1, ac); for (let i = 0; i < 10; i++) koy(T + i, qCarp(q[B + 2], qy(e * TEL[i].a * (p.fn - 1))), B + 2, ac);
    koy(B + 3, qq(G, qx(-e * .5 * (1 - p.ka)), qz(-.2 * (1 - p.ka))), 0, Math.max(1e-4, p.ka)); koy(B + 7, G, 0);
    // bacak: yerde iki kemikli çözüm (bs: ayağın yerden kalkışı), havada geriye toplanır
    const kal = topla(w[0], qDondur(G, cikar(J[B + 4], J[0]))), d1 = cikar(J[B + 5], J[B + 4]), d2 = cikar(J[B + 6], J[B + 5]), l1 = Math.hypot(...d1), l2 = Math.hypot(...d2), hd = topla(J[B + 6], [0, p.bs, 0]); let v = cikar(hd, kal), L = Math.hypot(...v); L = sinir(L, .02, (l1 + l2) * .998); const y = birim(v), c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), ku = [-1, 0, 0], k = birim(cikar(ku, carp(y, nokta(ku, y)))), diz = topla(kal, topla(carp(y, l1 * c), carp(k, l1 * Math.sqrt(Math.max(0, 1 - c * c)))));
    const yon1 = birim(lerp3(cikar(diz, kal), qDondur(G, [-.026, -.030, 0]), p.ba)), a = topla(kal, carp(yon1, l1)), yon2 = birim(lerp3(cikar(topla(kal, carp(y, L)), diz), qDondur(G, [-.05, .004, 0]), p.ba));
    q[B + 4] = yay(d1, yon1); w[B + 4] = kal; q[B + 5] = yay(d2, yon2); w[B + 5] = a; q[B + 6] = qq(qz(-1.9 * p.ba)); w[B + 6] = topla(a, carp(yon2, l2)); }
  if (V) for (let b = 0; b < KB.say; b++) { const Q = q[b], X = carp(qDondur(Q, [1, 0, 0]), s[b]), Yy = carp(qDondur(Q, [0, 1, 0]), s[b]), Z = carp(qDondur(Q, [0, 0, 1]), s[b]), t = J[b]; for (let r = 0; r < 3; r++) { const o = of + b * 12 + r * 4; V[o] = X[r]; V[o + 1] = Yy[r]; V[o + 2] = Z[r]; V[o + 3] = w[b][r] - X[r] * t[0] - Yy[r] * t[1] - Z[r] * t[2]; } }
  return { q: q[3], yer: (n) => topla(w[3], qDondur(q[3], cikar(n, J[3]))) };
}
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const dar = (t, a, b, c, d) => yumusak(a, b, t) * (1 - yumusak(c, d, t));

// --- bakış: kuşça, ani sıçramalarla. B: { delik, kamera, simit } martının kendi ekseninde yönler. Dönen: [yön, eğim, yatış]
const hedefe = (d, goz, yat) => { const u = Math.hypot(d[0], d[2]), y = Math.atan2(-d[2], d[0]); return [sinir(y + goz, -2.4, 2.4), sinir(Math.atan2(d[1], u), -.9, .6) * Math.cos(goz), yat]; }; // goz: tek gözle bakmak için yana çevirir
const ACILIS = [[.62, 'yan'], [1.05, 'delikYat'], [.75, 'kamera'], [1.1, 'delikGoz'], [.5, 'simit'], [.9, 'delikYat2']], TURLER = ['delikYat', 'yan', 'delikGoz', 'kamera', 'simit', 'delikYat2', 'yan2', 'delik'];
const DILIM = [], BAS = [0]; for (let i = 0; i < 160; i++) { const z = zar(i * 97 + 13); z(); DILIM.push(ACILIS[i] || [.5 + 1.1 * z(), TURLER[Math.floor(z() * TURLER.length)]]); BAS.push(BAS[i] + DILIM[i][0]); }
const yonu = (ad, B) => ad === 'delik' ? hedefe(B.delik, 0, 0) : ad === 'delikYat' ? hedefe(B.delik, .22, .52) : ad === 'delikYat2' ? hedefe(B.delik, -.30, -.46) : ad === 'delikGoz' ? hedefe(B.delik, .80, -.16) : ad === 'kamera' ? hedefe(B.kamera, .12, .10) : ad === 'simit' ? hedefe(B.simit, .15, .1) : ad === 'yan' ? [.95, .06, 0] : [-.75, .10, 0];
export function bakis(t, B) { const n = DILIM.length, m = ACILIS.length; if (t >= BAS[n]) t = BAS[m] + (t - BAS[m]) % (BAS[n] - BAS[m]); let i = 0; while (i < n - 1 && t >= BAS[i + 1]) i++; const a = BAS[i], ad = DILIM[i][1], o = i ? DILIM[i - 1][1] : 'yan2', e = yumusak(0, .085, t - a), y0 = yonu(o, B), y1 = yonu(ad, B); return { y: y0.map((x, k) => lerp(x, y1[k], e)), kirp: Math.max(i % 2 ? dar(t - a, -.01, .03, .06, .13) : 0, i % 3 === 1 ? 0 : dar(t - a, .55, .575, .59, .65)), i }; }

export function dur(t, B) { const b = bakis(Math.max(0, t), B), n = Math.sin(t * 2.6), ag = Math.sin(t * .83 + .4), kuy = dar((t % 5.3) - 2.2, 0, .05, .06, .14) + dar((t % 5.3) - 2.36, 0, .05, .06, .14);
  return { ...SIFIR, ky: -.006 + .0011 * n, kz: .0035 * ag, ya: .035 * ag, eg: .17 + .012 * n, hy: b.y[0], hp: b.y[1], hr: b.y[2], kr: b.kirp, uz: .004 + .006 * Math.sin(b.i * 2.1), b1: .05 + .02 * n, te: .02 + .16 * kuy, tp: -.03 * kuy }; }
// --- uçuş: f kanat evresi (0 yukarıda, .5 aşağıda), g güç
export function cirp(f, g = 1) { const c = Math.cos(f * 2 * PI), s = Math.sin(f * 2 * PI), kat = Math.max(0, -Math.sin((f - .04) * 2 * PI)); return { ...SIFIR, ka: 0, ac: 1, ky: -.014 * g * c, eg: .10, b1: -.55, b2: -.35, hp: .02, uz: .008, kl: .20 + .80 * g * c, k2: -.05 + .22 * g * s - .10 * kat, k3: -.12 + .52 * g * s - .18 * kat, sp: .16 + .42 * g * kat, dr: .42 + .78 * g * kat, bl: .42 + .95 * g * kat, bu: -.24 * g * s, fn: .98 - .40 * g * kat, te: .34, tp: -.04 + .05 * s, ba: 1 }; }
export const suzul = (t) => ({ ...SIFIR, ka: 0, ac: 1, eg: .04, b1: -.6, b2: -.4, hp: 0, uz: .006, kl: .26 + .03 * Math.sin(t * 2.1), k2: -.16, k3: -.20 + .05 * Math.sin(t * 2.7 + 1), sp: .20, dr: .46, bl: .50, bu: .02 * Math.sin(t * 3.1), fn: .96, as: .05 * Math.sin(t * 1.7), te: .22, ba: 1 });
// --- kaçış: irkilme, simide uzanma, kapma, çömelme, sıçrama. t: irkilmeden beri sn. simit: alacak mı
export const KAP = .40, SICRA = .64; // sn: gaga kapanır; ayak yerden kesilir
export function kalk(t, B, simit) { const irk = yumusak(0, .07, t), uz = simit ? yumusak(.15, KAP - .03, t) * (1 - yumusak(KAP + .03, KAP + .17, t)) : 0, com = yumusak(.40, .55, t) * (1 - yumusak(.56, SICRA, t)), dh = hedefe(B.delik, 0, 0), sh = hedefe(B.simit, 0, 0);
  const T = SICRA - .14, a = yumusak(T, T + .07, t); let p = { ...SIFIR, eg: .17 + .10 * irk - 1.16 * uz - .10 * com, ky: .010 * irk - .030 * uz - .030 * com + .020 * yumusak(.56, SICRA, t), kx: .020 * uz - .010 * com + .012 * yumusak(.55, SICRA, t), uz: .030 * irk * (1 - com * .5) * (1 - uz) + .034 * uz, b1: .05 - 1.0 * uz - .1 * com, b2: .02 - 1.25 * uz - .15 * com, hy: lerp(dh[0], sh[0], yumusak(.10, .20, t)) * (1 - yumusak(KAP, KAP + .12, t) * .4), hp: lerp(dh[1], -1.02, uz), hr: .1 * (1 - uz), ce: simit ? .42 * yumusak(.20, .30, t) * (1 - yumusak(KAP - .05, KAP, t)) + .16 * yumusak(KAP - .05, KAP, t) : .3 * dar(t, .02, .06, .3, .4), kr: dar(t, .0, .03, .05, .10), te: .05 + .45 * a, tp: -.10 * a };
  if (t < T) return p; const f = -.10 + (t - T) * 4.6, u = cirp(f, 1.12), w = yumusak(SICRA - .02, SICRA + .22, t); // kanat açılır: kapalı kabuk küçülürken açık kanat katlı hâlden büyür
  const k0 = { kl: .55, k2: .1, k3: .1, sp: 1.15, dr: 2.0, bl: 2.1, bu: 0, fn: .22 }, ac = yumusak(T, T + .13, t); for (const k in k0) p[k] = lerp(k0[k], u[k], ac); p.ac = lerp(.55, 1, a) * yumusak(T, T + .03, t); p.ka = 1 - yumusak(T, T + .07, t);
  const bacak = yumusak(SICRA + .10, SICRA + .42, t), h = karis(p, { ...u, hy: p.hy * .3, ce: p.ce, eg: .42 }, w); return { ...h, ba: bacak, te: lerp(.6, .3, w) }; }
