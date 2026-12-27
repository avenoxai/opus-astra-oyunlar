// node kaynak/sehir/hazirla.mjs -> kaynak/veri/sehir.bin (yükseklik, kıyı, bina izleri, dolgu binalar, ağaçlar; deflate)
import { sokakBul } from './yol.mjs'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import * as Y from './yer.js'; import { zar, yumusak, sinir, lerp } from '../cekirdek/mat.js';
const kok = path.resolve(import.meta.dirname, '../..'), oku = (a) => { const b = fs.readFileSync(path.join(kok, 'veri', a)); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const NV = 1025, d20 = oku('yukseklik_d20.bin'), d80 = oku('yukseklik_d80.bin');
const ornek = (a, adim, hx, hy) => { const gx = sinir(hx / adim + 512, 0, NV - 1.001), gy = sinir(512 - hy / adim, 0, NV - 1.001), i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j; return lerp(lerp(a[j * NV + i], a[j * NV + i + 1], fx), lerp(a[(j + 1) * NV + i], a[(j + 1) * NV + i + 1], fx), fy); };
// Ayrılabilir gauss
function bulanik(a, n, sigma) { const r = Math.ceil(sigma * 2.6), k = []; let t = 0; for (let i = -r; i <= r; i++) { const w = Math.exp(-i * i / (2 * sigma * sigma)); k.push(w); t += w; } const b = new Float32Array(n * n), c = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let q = -r; q <= r; q++) s += k[q + r] * a[j * n + sinir(i + q, 0, n - 1)]; b[j * n + i] = s / t; } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let q = -r; q <= r; q++) s += k[q + r] * b[sinir(j + q, 0, n - 1) * n + i]; c[j * n + i] = s / t; } return c; }
// d20 üstünde deniz maskesi: küçük gölcük/adacık gürültüsü bulanıklıkla erir
const izgara = []; let kiyiYol = [];
function seviye(n, adim, kaynak, kAdim, sigmaM, niceleme) {
  const maske = new Float32Array(n * n), h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const X = (i - n / 2) * adim, Z = (j - n / 2) * adim, [hx, hy] = Y.harita(X, Z); let v = 0, m = 0;
    const q = Math.max(1, Math.round(adim / kAdim)); for (let b = 0; b < q; b++) for (let a = 0; a < q; a++) { const w = ornek(kaynak, kAdim, hx + ((a + .5) / q - .5) * adim, hy + ((b + .5) / q - .5) * adim); v += w; m += w > 0.45 ? 1 : 0; }
    h[j * n + i] = v / q / q; maske[j * n + i] = m / q / q;
  }
  const mb = bulanik(maske, n, sigmaM / adim), hb = bulanik(h, n, Math.max(0.7, 16 / adim * 0.9));
  // kıyı çizgisi: mb=0.5 eş eğrisi -> parçalar
  const sg = []; const P = (i, j) => [(i - n / 2) * adim, (j - n / 2) * adim];
  const kes = (i0, j0, i1, j1) => { const a = mb[j0 * n + i0] - .5, b = mb[j1 * n + i1] - .5, t = a / (a - b), p = P(i0, j0), q = P(i1, j1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = k.map(([a, b]) => mb[b * n + a] > .5); const e = []; for (let q = 0; q < 4; q++) if (v[q] !== v[(q + 1) & 3]) e.push(kes(...k[q], ...k[(q + 1) & 3])); if (e.length >= 2) sg.push([e[0], e[1]]); if (e.length === 4) sg.push([e[2], e[3]]); }
  const sd = new Float32Array(n * n).fill(1e9), R = Math.ceil(130 / adim) + 1;
  for (const [a, b] of sg) { const ci = Math.round(a[0] / adim + n / 2), cj = Math.round(a[1] / adim + n / 2); for (let j = Math.max(0, cj - R); j <= Math.min(n - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(n - 1, ci + R); i++) { const p = P(i, j), d = Y.parcaUzak(p[0], p[1], a, b); if (d < sd[j * n + i]) sd[j * n + i] = d; } }
  const y = new Float32Array(n * n);
  for (let q = 0; q < n * n; q++) {
    const [X, Z] = P(q % n, (q / n) | 0); let s = Math.min(130, sd[q]) * (mb[q] > .5 ? 1 : -1);
    const r = Math.hypot(X, Z), [ss, nn] = Y.snTers(X, Z), w = yumusak(105, 58, Math.hypot(ss * .8, nn)); s = lerp(s, Y.BAHCE.kiyi - nn, w); sd[q] = s; // bahçe önü düz rıhtım
    let g = Math.max(0, hb[q] * .86 - 1.6); // DEM çatıları da ölçüyor: %14 indir
    g *= yumusak(60, 150, r - 40 * yumusak(0, -120, Z)); // bahçe çevresi düz
    y[q] = s <= 0 ? Y.DENIZ + Math.max(-9, s * .12 - .0) : Y.DENIZ + Math.min(1.6, s * .22) + g * yumusak(4, 70, s);
  }
  izgara.push({ n, adim, niceleme, y, sd }); return izgara[izgara.length - 1];
}
const A = seviye(320, 20, d20, 20, 17, .1), B = seviye(256, 50, d20, 20, 40, .25), Cg = seviye(256, 160, d80, 80, 130, 1);
const alan = (g, a, X, Z) => { const n = g.n, gx = sinir(X / g.adim + n / 2, 0, n - 1.001), gy = sinir(Z / g.adim + n / 2, 0, n - 1.001), i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j; return lerp(lerp(a[j * n + i], a[j * n + i + 1], fx), lerp(a[(j + 1) * n + i], a[(j + 1) * n + i + 1], fx), fy); };
const sec = (X, Z) => { const r = Math.max(Math.abs(X), Math.abs(Z)); return r < 3150 ? A : r < 6300 ? B : Cg; };
const yer = (X, Z) => { const g = sec(X, Z); return alan(g, g.y, X, Z); }, kiyi = (X, Z) => { const g = sec(X, Z); return alan(g, g.sd, X, Z); };

// --- binalar ---
const z = zar(1907), bin = JSON.parse(fs.readFileSync(path.join(kok, 'veri/binalar.json'))); const parsel = Y.parseller();
const icinde = (p, C) => { let k = false; for (let i = 0, j = C.length - 1; i < C.length; j = i++) if ((C[i][1] > p[1]) !== (C[j][1] > p[1]) && p[0] < (C[j][0] - C[i][0]) * (p[1] - C[i][1]) / (C[j][1] - C[i][1]) + C[i][0]) k = !k; return k; };
const kenarNokta = (C) => C.flatMap((a, i) => { const b = C[(i + 1) % C.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
const parselN = parsel.map(p => kenarNokta(p.cokgen));
function sadelestir(C) { // hizalı ve çok yakın köşeleri at (0.45 m)
  let P = C.slice(), d = true; while (d && P.length > 4) { d = false; let en = 1e9, k = -1; for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length], u = Y.parcaUzak(b[0], b[1], a, c); if (u < en) { en = u; k = i; } } if (en < .45) { P.splice(k, 1); d = true; } } return P; }
const alanH = (C) => C.reduce((s, a, i) => { const b = C[(i + 1) % C.length]; return s + (a[0] * b[1] - b[0] * a[1]) / 2; }, 0);
const kuleP = [Y.KULE.x, Y.KULE.z], kuleR = Math.hypot(...kuleP), kuleAz = Math.atan2(kuleP[0], -kuleP[1]);
function katSinir(X, Z, y0, kat, kh) { // masadan kuleye bakış açık kalsın
  const r = Math.hypot(X, Z); if (r > kuleR + 12) return kat; let da = Math.abs(Math.atan2(X, -Z) - kuleAz) * 180 / Math.PI; if (da > 180) da = 360 - da; if (da > 9) return kat;
  const aci = 4.7 + Math.max(0, da - 3) * .9, ust = 1.1 + r * Math.tan(aci * Math.PI / 180) - y0 - 1.5; return Math.max(1, Math.min(kat, Math.floor(ust / kh)));
}
const dolu = new Set(), H = (x, zz) => Math.floor(x / 45) + ',' + Math.floor(zz / 45); const kayit = [], cami = []; let silinen = 0;
for (const c of Y.CAMILER) { const [x, zz] = Y.dunya(c.x, c.y); for (let a = -60; a <= 60; a += 30) for (let b = -60; b <= 60; b += 30) dolu.add(H(x + a, zz + b)); }
for (const b of bin) {
  let C = sadelestir(b.n.map(([x, y]) => Y.dunya(x, y))); const m = C.reduce((s, p) => [s[0] + p[0] / C.length, s[1] + p[1] / C.length], [0, 0]); let al = alanH(C); if (al < 0) { C.reverse(); al = -al; }
  for (const p of kenarNokta(C)) dolu.add(H(p[0], p[1]));
  if (b.ad === 'Galata Kulesi' || al < 9) continue;
  if (Y.CAMILER.some(c => { const [x, zz] = Y.dunya(c.x, c.y); return Math.hypot(m[0] - x, m[1] - zz) < Math.max(c.en, c.avlu) * .62 + 8; })) { silinen++; continue; }
  if (Math.hypot(...m) < 420) { // yakın: parsel, sokak ve bahçeyle çakışanı at
    const K = kenarNokta(C); K.push(m); const [ms] = Y.snTers(...m);
    const c = K.some(p => { const [s, n] = Y.snTers(p[0], p[1]); return (s > -62 && s < 45 && n > -19 && n < 40) || Y.yolUzak(p[0], p[1], Y.SOKAK) < 5.2 || Y.yolUzak(p[0], p[1], Y.YOKUS) < 4.2 || kiyi(p[0], p[1]) < 4 || parsel.some(q => icinde(p, q.cokgen)); }) || parselN.some(q => q.some(p => icinde(p, C)));
    if (c) { silinen++; continue; }
  }
  if (kiyi(...m) < 2) { silinen++; continue; }
  const y0 = Math.min(...C.map(p => yer(p[0], p[1])));
  if (b.tur === 'mosque' && al > 60) { cami.push([m[0], m[1], Math.min(34, Math.sqrt(al)), y0]); continue; }
  const [hx, hy] = Y.harita(...m), galata = hy > -1750, kh = z.ara(2.95, 3.6); let kat = b.kat || (b.yukseklik ? Math.round(b.yukseklik / kh) : 0);
  if (!kat) { const t = z(); kat = al < 35 ? z.tam(1, 3) : al > 2500 ? z.tam(2, 4) : galata ? (t < .12 ? 3 : t < .4 ? 4 : t < .75 ? 5 : t < .95 ? 6 : 7) : (t < .2 ? 2 : t < .55 ? 3 : t < .85 ? 4 : 5); if (al < 80) kat = Math.min(kat, 5); if (hx > -3300 && hy > -1650 && hy < -1000 && al > 1200) kat = 3; if (hx > -3200 && hy < -2150) kat = Math.min(kat, 2); }
  if (!galata) kat = Math.min(kat, al > 1500 ? 3 : 6); kat = katSinir(m[0], m[1], y0, kat, kh);
  kayit.push({ C, kat, kh, catiT: al > 900 ? 1 : z() < (galata ? .62 : .7) ? 0 : 1, renk: z.tam(0, 15), tohum: z.tam(0, 255) });
}
// --- veri dışı karalara yordamsal dolgu ---
const gur = (x, y) => { const h = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
const PARK = [[-2830, -2420, 330, 330, 1], [-2620, -2620, 150, 420, .9], [-2950, -2300, 170, 130, .8], [350, 1750, 330, 380, .9], [-1150, 700, 260, 240, .6], [-1950, 780, 170, 330, .7], [330, -3300, 330, 500, 1], [-160, -520, 170, 230, .9], [2900, -900, 380, 420, .9], [1750, 520, 200, 260, .8], [2300, 1500, 300, 280, .7]]; // harita x,y,yarı en,boy,yoğunluk
const park = (hx, hy) => { let m = 0; for (const [x, y, a, b, g] of PARK) { const d = Math.hypot((hx - x) / a, (hy - y) / b) + (gur(hx / 60, hy / 60) - .5) * .5; m = Math.max(m, g * yumusak(1.1, .8, d)); } return m; };
const dolgu = [], agac = [], yol = []; // yol: { P:[[x,z]..], hw: yarı en, s: 0 sokak 1 cadde 2 sahil }

// Eğri sokak ağı: (u,v) ızgarası gürültüyle bükülür; yapı adaları sokak boyunca bitişik sıra, ortada avlu
const KULELIK = [[1531, -4888, 620], [2790, -6554, 800], [7200, -1200, 700]]; // uzak gökdelen kümeleri
const bukum = (u, v, o) => { const a = .32, c = Math.cos(a), s = Math.sin(a), x = u * c - v * s, y = u * s + v * c; return [x + (gur(x / 620 + 3, y / 620) - .5) * 190 * o + (gur(x / 240 + 13, y / 240 + 5) - .5) * 44, y + (gur(x / 620 + 31, y / 620 + 9) - .5) * 190 * o + (gur(x / 240 + 71, y / 240 + 15) - .5) * 44]; };
const egim = (X, Z, e = 12) => Math.hypot(yer(X + e, Z) - yer(X - e, Z), yer(X, Z + e) - yer(X, Z - e)) / 2 / e;
const doluMu = (X, Z) => dolu.has(H(X, Z)); let kulesay = 0;
for (let hal = 0; hal < 3; hal++) {
  const ol = [1.2, 2.2, 4.4][hal], BU = 76 * ol, BV = 47 * ol, r0 = [0, 2150, 3900][hal], r1 = [2150, 3900, 7200][hal], N = Math.ceil(r1 * 1.25 / BV), ic = (X, Z) => { const r = Math.max(Math.abs(X), Math.abs(Z)); return r >= r0 && r < r1; }, P = (k, l) => bukum(k * BU, l * BV, Math.min(ol, 1.5));
  const cadde = (k, ad) => ((k % ad) + ad) % ad === 0; const uygun = (X, Z) => { if (!ic(X, Z) || kiyi(X, Z) < 22 || doluMu(X, Z)) return false; const [hx, hy] = Y.harita(X, Z); return egim(X, Z) < .62 && park(hx, hy) < .55; };
  const hat = (nokta, hw, s) => { let q = []; const bit = () => { if (q.length > 1) yol.push({ P: q, hw, s }); q = []; }; for (const p of nokta) { if (uygun(p[0], p[1])) q.push(p); else bit(); } bit(); };
  for (let l = -N; l <= N; l++) { const c = cadde(l, 7), L = []; for (let k = -N; k <= N; k++) for (const t of [0, .5]) L.push(P(k + t, l)); hat(L, c ? 6.5 : 2.9, c ? 1 : 0); }
  for (let k = -N; k <= N; k++) { const c = cadde(k, 5), L = []; for (let l = -N; l <= N; l++) for (const t of [0, .5]) L.push(P(k, l + t)); hat(L, c ? 7.5 : 2.6, c ? 1 : 0); }
  for (let l = -N; l < N; l++) for (let k = -N; k < N; k++) {
    const [mx, mz] = P(k + .5, l + .5); if (!ic(mx, mz) || kiyi(mx, mz) < 8) continue; const [hx, hy] = Y.harita(mx, mz), g = gur(hx / 170, hy / 170); const kule = KULELIK.some(([x, zz, r]) => Math.hypot(mx - x, mz - zz) < r);
    const bosluk = g > .84 ? .75 : (hal === 2 ? .22 : .06), derin = [15.5, 28, 56][hal], pay = (c, w) => (c ? 7.5 : 2.9) + 1.9 * Math.min(ol, 1.6);
    for (const yan of [0, 1]) { // iki uzun kenar boyunca sıra
      const kc = cadde(l + yan, 7), A = P(k, l + yan), B = P(k + 1, l + yan), uz = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / uz, dz = (B[1] - A[1]) / uz, y1 = yan ? 1 : -1, C2 = P(k + .5, l + .5), nx0 = -dz, nz0 = dx, is = (C2[0] - (A[0] + B[0]) / 2) * nx0 + (C2[1] - (A[1] + B[1]) / 2) * nz0 > 0 ? 1 : -1, nx = nx0 * is, nz = nz0 * is;
      let t = pay(cadde(k, 5)), son = uz - pay(cadde(k + 1, 5)); const yk = z(); while (t < son - 6 * ol) { let w = z.ara(10.5, 19) * ol; if (son - t - w < 7 * ol) w = son - t; if (w > 28 * ol) w = z.ara(12, 16) * ol; const d = derin * z.ara(.82, 1.12), of = pay(kc) + d / 2 + (z() < .1 ? 2.5 : 0), X = A[0] + dx * (t + w / 2) + nx * of, Z = A[1] + dz * (t + w / 2) + nz * of; t += w + (z() < .07 ? 3.5 : 0);
        if (z() < bosluk) continue; const s = kiyi(X, Z); if (s < 24 || doluMu(X, Z) || Math.hypot(X, Z) < 640) continue; const [bx, by] = Y.harita(X, Z); if (z() < park(bx, by) * 1.1) continue; const y0 = yer(X, Z); if (egim(X, Z) > .6 || y0 > 215) continue; if (bx > -3080 && bx < -2480 && by < -2100 && by > -3300) continue;
        let kat = sinir(Math.round((s < 90 ? 3.2 : 4.6) + (gur(bx / 420 + 7, by / 420) - .5) * 5 + (z() - .5) * 2.6 + (hal ? .7 : 0)), 2, 10), ww = w - .25, dd = d; if (kule && z() < .16) { kat = z.tam(16, 44); ww = dd = z.ara(28, 42); kulesay++; }
        dolgu.push([X, Z, ww, dd, Math.atan2(dz, dx), kat, z.tam(0, 255)]); } }
    if (hal < 2 && z() < (hal ? .3 : .5)) { const p = P(k + z.ara(.25, .75), l + .5); if (kiyi(p[0], p[1]) > 24 && !doluMu(p[0], p[1]) && Math.hypot(p[0], p[1]) > 640) agac.push([p[0], p[1], z.ara(2.6, 4.6), z.ara(6, 11), 0]); } } // avlu ağacı
}
// sahil yolu: kıyıya 21 m koşut eğri, eski dokunun dışında
for (const [g, r0, r1] of [[A, 0, 3150], [B, 3150, 6200]]) { const esik = 21, n = g.n, sg = new Map(), bas = [], an = (p) => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10), K = (i, j) => [(i - n / 2) * g.adim, (j - n / 2) * g.adim]; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = k.map(([a, b]) => g.sd[b * n + a] - esik), e = []; for (let q = 0; q < 4; q++) { const a = v[q], b = v[(q + 1) & 3]; if ((a > 0) !== (b > 0)) { const t = a / (a - b), p = K(...k[q]), r = K(...k[(q + 1) & 3]); e.push([[p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t], a > 0]); } } if (e.length === 2) bas.push(e[0][1] ? [e[0][0], e[1][0]] : [e[1][0], e[0][0]]); }
  for (const s of bas) sg.set(an(s[0]), s); const gez = new Set(), sonu = new Set(bas.map(s => an(s[1]))); const yuru = (s) => { let q = [s[0]]; while (s && !gez.has(s)) { gez.add(s); q.push(s[1]); s = sg.get(an(s[1])); } if (q.length < 12) return; for (let t = 0; t < 3; t++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + p[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + p[1] * 2 + q[i + 1][1]) / 4] : p); let o = []; const bit = () => { if (o.length > 3) yol.push({ P: o, hw: 6, s: 2 }); o = []; }; for (const p of q) { const r = Math.max(Math.abs(p[0]), Math.abs(p[1])); if (r >= r0 && r < r1 && !doluMu(p[0], p[1]) && Math.hypot(...p) > 330) o.push(p); else bit(); } bit(); }; for (const s of bas) if (!sonu.has(an(s[0]))) yuru(s); for (const s of bas) if (!gez.has(s)) yuru(s); }
// gerçek dokudaki sokaklar: binaların arasındaki boşluğun iskeleti
yol.push(...sokakBul({ engel: [...kayit.map(b => b.C), ...parsel.map(p => p.cokgen)], daire: Y.CAMILER.map(c => [...Y.dunya(c.x, c.y), Math.max(c.en, c.uz + c.avlu) * .55]).concat(cami.map(c => [c[0], c[1], c[2] * .6])), kapali: (X, Z) => { const [s, n] = Y.snTers(X, Z); return kiyi(X, Z) < 7 || (Math.abs(s) < 24 && n > -10.5); }, acik: doluMu, dolguK: dolgu.filter(d => Math.max(Math.abs(d[0]), Math.abs(d[1])) < 1700) }));
// --- ağaçlar: parklar, kıyı ve bina araları ---
const agac0 = agac.length; for (let i = 0; i < 90000 && agac.length < agac0 + 4600; i++) { let hx, hy; const t = z(); if (t < .72) { const p = PARK[z.tam(0, PARK.length - 1)]; hx = p[0] + (z() - .5) * 2.3 * p[2]; hy = p[1] + (z() - .5) * 2.3 * p[3]; if (z() > park(hx, hy)) continue; } else { const a = z() * 6.283, r = 150 + 4200 * z() ** 1.3; hx = Y.KOK.x + Math.cos(a) * r; hy = Y.KOK.y + Math.sin(a) * r; if (gur(hx / 90 + 9, hy / 90) < .56) continue; }
  const [X, Z] = Y.dunya(hx, hy); if (kiyi(X, Z) < 9 || Math.hypot(X, Z) < 130 || yer(X, Z) > 200) continue; let da = Math.abs(Math.atan2(X, -Z) - kuleAz) * 57.3; if (da < 5 && Math.hypot(X, Z) < 480) continue; const selvi = z() < .16; agac.push([X, Z, selvi ? z.ara(1.4, 2.2) : z.ara(3.2, 7), selvi ? z.ara(10, 17) : z.ara(7, 15), selvi ? 1 : 0]); }
// --- kıyı çizgisi (A seviyesi, sd=0): bahçe düzeltmesi dahil; tarayıcı duvarı bununla örer
{ const g = A, n = g.n, sg = new Map(), an = (p) => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10), bas = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = k.map(([a, b]) => g.sd[b * n + a]), e = []; for (let q = 0; q < 4; q++) { const a = v[q], b = v[(q + 1) & 3]; if ((a > 0) !== (b > 0)) { const t = a / (a - b), p = k[q], r = k[(q + 1) & 3]; e.push([[(p[0] + (r[0] - p[0]) * t - n / 2) * 20, (p[1] + (r[1] - p[1]) * t - n / 2) * 20], a > 0]); } } if (e.length === 2) { const [a, b] = e[0][1] ? [e[0][0], e[1][0]] : [e[1][0], e[0][0]]; bas.push([a, b]); } }
  for (const s of bas) sg.set(an(s[0]), s); const son = new Set(bas.map(s => an(s[1]))); const gez = new Set();
  const yuru = (s) => { const yol = [s[0]]; while (s && !gez.has(s)) { gez.add(s); yol.push(s[1]); s = sg.get(an(s[1])); } if (yol.length > 8) kiyiYol.push(yol); };
  for (const s of bas) if (!son.has(an(s[0]))) yuru(s); for (const s of bas) if (!gez.has(s)) yuru(s); }

// --- yazım: başlık JSON + diziler, hepsi deflate ---
const parca = [], baslik = { dizi: {} }; let of = 0; const yaz = (ad, a) => { while (of & 3) { parca.push(Buffer.alloc(1)); of++; } baslik.dizi[ad] = [a.constructor.name, of, a.length]; const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); parca.push(b); of += b.length; };
const fark = (q, n) => { const o = new Int16Array(q.length); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, a = i ? q[k - 1] : 0, b = j ? q[k - n] : 0, c = i && j ? q[k - n - 1] : 0; o[k] = q[k] - (i && j ? a + b - c : i ? a : b); } return o; };
const bol8 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), n = a.length, o = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { const v = a[i] < 0 ? -a[i] * 2 - 1 : a[i] * 2; o[i] = v & 255; o[n + i] = v >> 8; } return o; };
baslik.izgara = [A, B, Cg].map((g, i) => { const q = Int16Array.from(g.y, v => Math.round(v / g.niceleme)); yaz('y' + i, bol8(fark(q, g.n))); if (!i) yaz('sd', bol8(fark(Int16Array.from(g.sd, v => Math.round(v * 4)), g.n))); return { n: g.n, adim: g.adim, nic: g.niceleme }; });
const kose = [], sayi = [], ozel = []; let ox = 0, oz = 0; for (const b of kayit) { sayi.push(b.C.length); for (const p of b.C) { const x = Math.round(p[0] * 10), zz = Math.round(p[1] * 10); kose.push(x - ox, zz - oz); ox = x; oz = zz; } ozel.push(b.kat | b.catiT << 4, Math.round((b.kh - 2.5) * 100), b.renk, b.tohum); }
yaz('kose', bol8(Int16Array.from([...kose.filter((_, i) => !(i & 1)), ...kose.filter((_, i) => i & 1)]))); yaz('sayi', Uint8Array.from(sayi)); yaz('ozel', Uint8Array.from([0, 1, 2, 3].flatMap(k => ozel.filter((_, i) => i % 4 === k))));
yaz('dolguK', Int16Array.from(dolgu.flatMap(d => [Math.round(d[0] * 3), Math.round(d[1] * 3)]))); yaz('dolguO', Uint8Array.from(dolgu.flatMap(d => [Math.min(255, Math.round(d[2] * 3)), Math.min(255, Math.round(d[3] * 3)), Math.round(((d[4] / Math.PI % 1) + 1) % 1 * 256) & 255, d[5], d[6]])));
yaz('yolN', Uint16Array.from(yol.map(y => y.P.length))); yaz('yolO', Uint8Array.from(yol.flatMap(y => [Math.min(255, Math.round(y.hw * 16)), y.s]))); { const k = []; let ox = 0, oz = 0; for (const y of yol) for (const p of y.P) { const x = Math.round(p[0] * 2), zz = Math.round(p[1] * 2); k.push(x - ox, zz - oz); ox = x; oz = zz; } yaz('yolK', bol8(Int16Array.from([...k.filter((_, i) => !(i & 1)), ...k.filter((_, i) => i & 1)]))); }
yaz('agacK', Int16Array.from(agac.flatMap(d => [Math.round(d[0] * 5), Math.round(d[1] * 5)]))); yaz('agacO', Uint8Array.from(agac.flatMap(d => [d[2] * 20, d[3] * 10, d[4]])));
yaz('cami', Float32Array.from(cami.flat())); yaz('kiyiN', Uint16Array.from(kiyiYol.map(k => k.length))); yaz('kiyi', Int16Array.from(kiyiYol.flat(2).map(v => Math.round(v * 8))));
const bj = Buffer.from(JSON.stringify(baslik)), bas = Buffer.alloc(4); bas.writeUInt32LE(bj.length); const dolgun = Buffer.alloc((4 - (bj.length & 3)) & 3); const ham = Buffer.concat([bas, bj, dolgun, ...parca]);
const son = zlib.deflateRawSync(ham, { level: 9 }); fs.writeFileSync(path.join(kok, 'kaynak/veri/sehir.bin'), son);
console.log('halka', [0, 2150, 3900].map((a, i, L) => dolgu.filter(d => { const r = Math.max(Math.abs(d[0]), Math.abs(d[1])); return r >= a && r < (L[i + 1] || 1e9); }).length).join('/')); console.log('bina', kayit.length, 'silinen', silinen, 'dolgu', dolgu.length, 'ağaç', agac.length, 'cami', cami.length, 'kule', kulesay, 'yol', yol.length, 'nokta', yol.reduce((a, y) => a + y.P.length, 0), 'km', [0, 1, 2].map(k => (yol.filter(y => y.s === k).reduce((a, y) => a + y.P.slice(1).reduce((b, p, i) => b + Math.hypot(p[0] - y.P[i][0], p[1] - y.P[i][1]), 0), 0) / 1000).toFixed(0)).join('/'), 'kıyı', kiyiYol.map(k => k.length).join(','), 'ham', ham.length, 'sıkışık', (son.length / 1024).toFixed(0) + ' KB'); 
console.log('kule zemini', yer(Y.KULE.x, Y.KULE.z).toFixed(1), 'yokuş ucu', yer(...Y.YOKUS[1]).toFixed(1), 'kuş', yer(0, 0).toFixed(2), 'KD', yer(...Y.SOKAK.at(-1)).toFixed(1), 'kıyı', kiyi(0, 0).toFixed(1), kiyi(...Y.SOKAK.at(-1)).toFixed(1), 'süleymaniye', yer(...Y.dunya(Y.CAMILER[0].x, Y.CAMILER[0].y)));
for (let a = 100; a <= 140; a += 4) { const s = [Math.sin(a / 57.296), -Math.cos(a / 57.296)]; console.log('köprü az', a, [-1, 1].map(k => { let r = 200; while (r < 1500 && kiyi(Y.KOPRU.x + s[0] * k * r, Y.KOPRU.z + s[1] * k * r) < 0) r += 10; return r; }).join(' ')); }
