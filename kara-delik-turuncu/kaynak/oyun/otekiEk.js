// Eklenti: Boğaz'ın karşı yakasındaki ikinci kara delik. Doğar, kendi kıyısını yer, büyür; sonra iki delik ortak merkezin çevresinde hızlanarak döner ve birleşir.
// Dolaşırken yolu adım adım kaydedilir; sarmal, birleşme ve şehirden geçen dalga, olay kaydının (E.o) ve T'nin kapalı işlevi. Geri sarma aynı işlevleri okur.
import * as M from '../cekirdek/mat.js'; import { kameraGecis, donYan } from './kamera.js'; import { gazKur } from '../oteki/gaz.js';
const YOK = 1e9, f32 = Math.fround, yum = M.yumusak, KB = 7, DENIZ = -1.6, PI2 = 6.283185307;
export const AYAR = { dogumCap: 64, olayCap: 236, gecCap: 430, tur: 2.6, Dy: 1.55, Ds: 4.0, R1s: 255, oran: 0.93, a0: 2.25, cephe: 1450, tepe: 110, en: 640, ayPay: 1.9, gecikme: 1.45, gelCap: 620, gelSn: 8.8, on: 1.3 };
// Ötekinin boyu bizden bağımsızdır: doğumdan beri geçen saniye -> çap (m), arası ln'de doğrusal. Doğduğu an bizden `on` kat büyüktür, beş saniyede ortak eğriye oturur; `gelSn` dolunca kendisi gelir (köprü çekişmesi sürüyorsa bitmesini bekler, o arada da büyür). Köprüyü yutan oyuncu onu 6-9. saniyede geçer.
// Eğri başta hızlı, ortada yavaştır: köprüyü yutmamış oyuncu baştan sona "senden büyük" görür, gösterge onu yanıltıp son anda dönmez.
export const BOY2 = [[0, 130], [1.2, 185], [3, 226], [7, 287], [8.8, 440], [11, 620]];
export const boy2 = (s) => { const E = BOY2; if (s <= 0) return E[0][1]; for (let i = 1; i < E.length; i++) if (s < E[i][0]) { const [a, A] = E[i - 1], [b, B] = E[i]; return A * Math.pow(B / A, (s - a) / (b - a)); } return E[E.length - 1][1]; };
// ikinci deliğin doğabileceği yerler: Üsküdar, Haydarpaşa, Kuzguncuk, Beylerbeyi | Eminönü, Galata, Beşiktaş, Ortaköy
const ADAY = [[2790, -140, 1600], [3500, 900, 0], [4500, -1250, 300], [5600, -2300, 0], [-500, 1000, 900], [400, -900, 500], [1500, -2500, 300], [3300, -3500, 0]]; // [x, z, öncelik (m)]

export async function otekiEk({ Mo, G, sehir, telefon }) {
  const V = sehir.V, Yu = sehir.yut, A = AYAR;
  const E = { tBak: YOK /* kamera karşı kıyıya dönmeye başlar */, yer: null, tDog: YOK, nDog: 0, n: 0, yaka: 1, o: null, yavas: 1 /* ikinci şansta öteki biraz ağır büyür */, kat: 1 /* doğumdaki çapımıza göre: öteki hep aynı oranda önde başlar */, kayit: new Float32Array(KB * 60 * 60 * 4), programlar: [], etkinMi: true };
  // Boğaz'ın ortası: z -> [x, yarı genişlik]; hangi yakada olduğumuz buradan
  const orta = []; { let on = 1800; for (let z = 2200; z >= -5200; z -= 100) { let e = null, b = null; for (let x = 200; x <= 7600; x += 80) { const su = V.kiyi(x, z) < -20; if (su && b === null) b = x; if ((!su || x > 7500) && b !== null) { const g = x - b, m = (x + b) / 2, p = g - 1.1 * Math.abs(m - on); if (g > 300 && (!e || p > e.p)) e = { p, m, g }; b = null; } } if (e) on = e.m; orta.push([on, e ? e.g / 2 : 300]); } }
  const kesit = (z) => { const f = M.sinir((2200 - z) / 100, 0, orta.length - 1.001), i = Math.floor(f), t = f - i, a = orta[i], b = orta[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }, yakasi = (x, z) => x > kesit(z)[0] ? 1 : -1;
  E.kesit = kesit; E.yakasi = yakasi;

  // --- dolaşma durumu (son adım) ve kaydı ---
  const s2 = { x: 0, y: 0, z: 0, R: 0, vx: 0, vz: 0, bes: 0, yon: null }; let lokT = -1;
  const yaz = () => { const i = E.n * KB; if (i + KB > E.kayit.length) { const y = new Float32Array(E.kayit.length * 2); y.set(E.kayit); E.kayit = y; } E.kayit.set([s2.x, s2.y, s2.z, s2.R, s2.vx, s2.vz, s2.bes], i); E.n++; };
  const oku = (T) => { const f = M.sinir((T - E.tDog) * 60, 0, E.n - 1), i = Math.floor(f), j = Math.min(i + 1, E.n - 1), t = f - i, r = []; for (let k = 0; k < KB; k++) { const a = E.kayit[i * KB + k]; r.push(a + (E.kayit[j * KB + k] - a) * t); } return r; };
  const mesgul = (T) => (Mo.ekler || []).some(e => e !== E && e.mesgul?.(T));

  const yerSec = (S, C) => { const k = S.delik.k, ya = yakasi(k[0], k[2]); let e = null, u = 1e9; for (const [x, z, on] of ADAY) { if (yakasi(x, z) === ya) continue; const d = Math.abs(Math.hypot(x - k[0], z - k[2]) - 3200) - on; if (d < u) { u = d; e = [x, z]; } } if (!e) return; E.tBak = f32(S.T); E.yaka = -ya; E.yer = [e[0], Math.max(0, V.yukseklik(e[0], e[1])) + 12, e[1]]; E.don = C ? donYan(M.topla(k, M.cikar(k, E.yer)), k, C.yon) : 0; };
  const dogur = (S) => { E.tDog = f32(S.T); E.n = 0; E.kat = A.on * 2 * S.delik.R / boy2(0); Object.assign(s2, { x: E.yer[0], z: E.yer[2], R: E.kat * boy2(0) / 2, vx: 0, vz: 0, bes: 1, yon: null }); s2.y = E.yer[1] - 12 + 1.08 * s2.R; yaz(); S.olay('otekiDogdu', -1, { konum: [s2.x, s2.y, s2.z], boy: 20 }); };

  // --- dolaşma: kendi yakasında en sık mahalleye, oyuncunun hizasını kollayarak ---
  // köprü iki deliğin arasında çekilirken öteki de oyalanır: saati %35 ağır işler (kayıttan okunur, geri sarınca aynı). İpucunu görünce köprüye giden yetişir.
  const oyalan = (T) => { const k = E.kopru?.kopruler.find(q => !q.B.no); return k && k.tYut < T && k.tYut >= E.tDog ? 0.35 * Math.min(T - k.tYut, k.sure) : 0; };
  const gez = (S) => {
    const T = S.T, d = S.delik, s = T - E.tDog, dt = 1 / 60; const hR = Math.min(Math.pow(E.kat, 1 - yum(0, 5, s)) * boy2((s - oyalan(T)) * E.yavas), A.gelCap) / 2; if (hR > s2.R) s2.R *= Math.exp(Math.log(hR / s2.R) * (1 - Math.exp(-dt * 1.8)));
    const R = s2.R, hz = M.sinir(d.k[2] + 850, -2250, 700), [mx, yg] = kesit(hz), hx = mx + E.yaka * (yg + 280 + R), hd = Math.hypot(hx - s2.x, hz - s2.z);
    if (S.adimNo % 24 === 0 || s2.yon === null) { const P = new Float32Array(24), men = Math.max(14 * R, 420); Yu.gez(s2.x, s2.z, men, (i) => { if (Yu.tYut[i] < YOK) return; const q = Yu.yer(i), dx = q[0] - s2.x, dz = q[2] - s2.z, u = Math.hypot(dx, dz); if (u > men || u < 0.4 * R) return; P[Math.floor((Math.atan2(dz, dx) / PI2 + 1) * 24) % 24] += Yu.boyu(i) / (u + 3 * R); });
      let e = -1, yn = 0; const ha = Math.atan2(hz - s2.z, hx - s2.x), hw = yum(250, 1300, hd); for (let a = 0; a < 24; a++) { const f = (a + 0.5) / 24 * PI2, c = Math.cos(f), n = Math.sin(f); let v = 0.02 + P[a] + 0.6 * (P[(a + 1) % 24] + P[(a + 23) % 24]); v *= 1 + 1.5 * hw * Math.cos(f - ha); if (s2.yon !== null) v *= 1 + 0.45 * Math.cos(f - s2.yon); for (const u of [2.5 * R + 60, 7 * R + 140]) { const x = s2.x + c * u, z = s2.z + n * u; if (V.kiyi(x, z) < 15) v *= 0.22; if (yakasi(x, z) !== E.yaka) v *= 0.02; } if (v > e) { e = v; yn = f; } } s2.yon = yn; }
    const hiz = R * M.lerp(8.5, 4.4, yum(15, 130, R)) * (1 + Math.min(1.1, Math.max(0, hd - 700) / 1100)) * yum(0.15, 0.9, s), k = 1 - Math.exp(-dt * 2.1); s2.vx += (Math.cos(s2.yon) * hiz - s2.vx) * k; s2.vz += (Math.sin(s2.yon) * hiz - s2.vz) * k; s2.x += s2.vx * dt; s2.z += s2.vz * dt; s2.y += (Math.max(0, V.yukseklik(s2.x, s2.z)) + 1.08 * R - s2.y) * (1 - Math.exp(-dt * 6)); s2.bes *= Math.exp(-dt * 1.8);
    Yu.adim({ k: [s2.x, s2.y, s2.z], R }, T, 1, (i, e) => { s2.bes = Math.min(1, s2.bes + 0.12); if (T - lokT > 0.09 || T < lokT) { lokT = T; S.olay('otekiLokma', -1, { konum: e.konum, boy: e.boy, tur: e.tur }); } }, true); E.iz?.ekle2?.({ k: [s2.x, s2.y, s2.z], R }, S.adimNo); yaz();
  };

  // --- olay kaydı ---
  const basla = (S, C) => {
    const d = S.delik, T = S.T, k1 = [...d.k], k2 = [s2.x, s2.y, s2.z], dx = k2[0] - k1[0], dz = k2[2] - k1[2], as = Math.hypot(dx, dz) || 1, kayip = s2.R > d.R, or = kayip ? M.sinir(d.R / s2.R, 0.6, 0.86) : M.sinir(s2.R / d.R, 0.66, A.oran) /* küçüğün büyüğe oranı: sarmalda da hangisinin büyük olduğu görünür */, Rb = Math.max(A.R1s, 1.14 * Math.max(d.R, s2.R)), R1s = kayip ? Math.max(Rb * or, d.R) : Rb, R2s = kayip ? Rb : Math.max(Rb * or, Math.min(s2.R, 0.96 * Rb)), q1 = R1s / (R1s + R2s), q2 = 1 - q1, Dy = A.Dy + M.sinir((as - 1500) / 2500, 0, 1) * 1.1;
    const L = dx * (s2.vz - d.hiz[2]) - dz * (s2.vx - d.hiz[0]), yn = L < 0 ? -1 : 1, ms = k1.map((v, i) => v * q1 + k2[i] * q2), mz = M.sinir(ms[2], -2750, 1500), tx = kesit(mz)[0] - ms[0], tz = mz - ms[2], tl = Math.hypot(tx, tz) || 1, tk = Math.min(1, 950 / tl), mt = [ms[0] + tx * tk, ms[2] + tz * tk];
    // kamera: iki deliğe yandan, arkada en sık şehir (eski yarımada, Galata) kalacak yandan
    const sx = 100 - mt[0], sz = -200 - mt[1], sl = Math.hypot(sx, sz) || 1, px = -dz / as, pz = dx / as, yo = (px * sx + pz * sz) / sl < 0 ? -1 : 1; let az = Math.atan2(pz * yo, px * yo), hs = Math.atan2(sz, sx) - az; hs = Math.atan2(Math.sin(hs), Math.cos(hs)); az += M.sinir(hs, -0.45, 0.45);
    const fs = Math.atan2(dz, dx), th0 = A.tur * PI2 * 5 / (8 * A.Ds) * (Dy / 3 + 1.6 * A.Ds * (1 - Math.pow(0.07 / A.Ds, 0.625))), sap = yn * (az + 0.055 + Math.PI / 2 - fs) - th0, tur = A.tur * (1 + (sap - Math.PI * Math.round(sap / Math.PI)) / th0); // değerken eksen bakışa dik
    E.o = { kayip, cap1: 2 * d.R, cap2: 2 * s2.R, T0: f32(S.T), Dy, Ds: A.Ds, tB: f32(f32(S.T) + Dy + A.Ds), k1, k2, v1: [d.hiz[0], d.hiz[2]], v2: [s2.vx, s2.vz], R1: d.R, R2: s2.R, R1s, R2s, Rf: 0.95 * (R1s + R2s), q1, q2, as, a0: A.a0 * (R1s + R2s), tur, fs, yn, ms, mt, yO: DENIZ + 1.45 * R1s, az, bes: 0, don: 0 }; { let q = C && C.goz(C.simdi); if (q) { for (const e of Mo.ekler || []) { const r = e !== E && e.kamera?.(T, q, d); if (r) q = { ...q, ...r }; } const f = az - Math.atan2(k1[2] - q.goz[2], k1[0] - q.goz[0]); if (Math.cos(f) < 0.2) E.o.don = Math.sin(f) < 0 ? -1 : 1; } } S.olay('otekiSarmal', -1, { konum: [mt[0], 300, mt[1]], boy: 400, kayip });
  };
  // sarmal: gerçek kütleçekim dalgası çizelgesi (a ~ tau^1/4, om ~ tau^-3/8). Dönen: iki deliğin yeri, R'leri, ara uzaklık, açı
  const yol = (o, T) => {
    const t = T - o.T0, tb = T - o.tB, om0 = o.tur * PI2 * 5 / (8 * o.Ds), e2 = yum(0, o.Dy + 1.2, t), m = [M.lerp(o.ms[0], o.mt[0], e2), M.lerp(o.ms[1], o.yO, yum(0, o.Dy, t)), M.lerp(o.ms[2], o.mt[1], e2)]; let a, fi, om;
    if (t < o.Dy) { const x = t / o.Dy; a = o.as * Math.pow(o.a0 / o.as, x * x * (3 - 2 * x)); om = om0 * x * x; fi = om0 * o.Dy * x * x * x / 3; } else { const u = Math.max(-tb / o.Ds, 0); a = o.a0 * Math.pow(u, 0.25); om = om0 * Math.min(Math.pow(Math.max(u, 1e-6), -0.375), 14); fi = om0 * o.Dy / 3 + 1.6 * om0 * o.Ds * (1 - Math.pow(u, 0.625)); }
    fi = o.fs + o.yn * fi; const c = Math.cos(fi), s = Math.sin(fi), eg = 0.13 * yum(0, o.Dy, t) * a * Math.sin(fi - o.az), buy = yum(0, o.Dy + o.Ds * 0.86, t), son = yum(-0.10, 0.07, tb), R1b = o.R1 * Math.pow(o.R1s / o.R1, buy), R1 = o.kayip ? (tb < 0 ? R1b * (1 - 0.72 * yum(-0.34, 0, tb)) : o.Rf) : M.lerp(R1b, o.Rf, son), R2 = M.lerp(o.R2 * Math.pow(o.R2s / o.R2, buy), o.Rf, o.kayip ? 0.8 * yum(-0.22, 0, tb) : 0);
    const th = 0.45, sn = th * (1 - Math.exp(-t / th)) * (1 - yum(0, o.Dy * 0.9, t)), k1 = [m[0] - c * a * o.q2 + o.v1[0] * sn, m[1] - eg * o.q2 + (o.k1[1] - o.ms[1]) * (1 - yum(0, o.Dy, t)), m[2] - s * a * o.q2 + o.v1[1] * sn], k2 = [m[0] + c * a * o.q1 + o.v2[0] * sn, m[1] + eg * o.q1 + (o.k2[1] - o.ms[1]) * (1 - yum(0, o.Dy, t)), m[2] + s * a * o.q1 + o.v2[1] * sn];
    return { t, tb, a: tb >= 0 ? 0 : a, fi, om: tb >= 0 ? 0 : om, m, k1, k2, R1, R2, buy };
  };
  const cinla = (tb) => tb < 0 ? 0 : Math.exp(-tb / 0.36) * Math.cos(tb * PI2 * 2.3);
  E.yol = yol;

  // --- oyuncunun deliğini olay boyunca yörüngede tut ---
  const tut = (D, T) => { const o = E.o; if (!o || T < o.T0) { // öteki doğarken bizimki yavaşlar, ona bakar
      const s = T - E.tBak, w = E.tBak < YOK && s >= 0 ? yum(0, 0.35, s) * (1 - yum(2.0, 2.8, s)) : 0; if (w <= 0 || !S0) return; const R = D[3], v = Math.hypot(D[4], D[6]) || 1, k = Math.min(1, 1.3 * R / v), p = S0.delik.k; D[4] = f32(D[4] * (1 + (k - 1) * w)); D[6] = f32(D[6] * (1 + (k - 1) * w)); D[0] = f32(D[0] + (p[0] + D[4] / 60 - D[0]) * w); D[2] = f32(D[2] + (p[2] + D[6] / 60 - D[2]) * w); return; } const y = yol(o, T), w = 1 - yum(0.75, 1.35, y.tb); if (w <= 0) return; const R = y.tb >= 0 ? o.Rf : y.R1; for (let i = 0; i < 3; i++) D[i] = f32(D[i] + ((y.tb >= 0 ? y.m[i] : y.k1[i]) - D[i]) * w); D[4] *= 1 - w; D[5] *= 1 - w; D[6] *= 1 - w; if (y.tb < 0.2) D[3] = D[7] = f32(R); };
  let S0 = null;
  E.adim = (S, etkin, C) => {
    if (S0 !== S) { S0 = S; E.iz = (Mo.ekler || []).find(e => e.I && e.C)?.I; E.kopru = (Mo.ekler || []).find(e => e.kopruler); const e0 = S.engel; S.engel = (D) => { e0?.(D); tut(D, S.T + (S.engelPay || 0)); }; } if (!E.etkinMi) return;
    const T = S.T, d = S.delik, cap = 2 * d.R; if (E.tDog === YOK) { if (E.tBak === YOK) { if (!etkin || cap < A.dogumCap || Mo.ay?.durum.ayBasladi || mesgul(T)) return; yerSec(S, C); return; } if (T >= E.tBak + A.gecikme) dogur(S); return; }
    const o = E.o; if (!o) { gez(S); const kb = E.kopru?.kopruler.find(q => !q.B.no); if (T - E.tDog > 4.6 && !mesgul(T) && etkin && ((d.R > s2.R * 1.04 && (cap >= A.gecCap || (cap >= A.olayCap && (!kb || kb.tYut < T)))) || T >= E.gelis())) basla(S, C); return; }
    const y = yol(o, T); if (y.tb < 0) { // iki yakadan binalar sökülüp aralarına akar: her yaka kendi deliğine
      const x = M.sinir(y.t / (o.Dy + o.Ds), 0, 1), men = M.lerp(260, 1650, Math.pow(x, 1.25)), ak = yakasi(o.k1[0], o.k1[2]); if (S.adimNo % 2 === 0) { Yu.adim({ k: y.k1, R: y.R1, m: [y.m[0], y.m[2]], men, suz: (bx, bz) => yakasi(bx, bz) !== E.yaka }, T, 1, (i, e) => S.besle({ ...e, carpan: 0 }, { sure: e.sure, konum: e.konum, bina: i })); }
      else Yu.adim({ k: y.k2, R: y.R2, m: [y.m[0], y.m[2]], men, suz: (bx, bz) => yakasi(bx, bz) === E.yaka }, T, 1, (i, e) => { if (T - lokT > 0.07 || T < lokT) { lokT = T; S.olay('otekiLokma', -1, { konum: e.konum, boy: e.boy, tur: e.tur }); } }, true); }
    if (y.tb >= 0 && !o.bes) { o.bes = f32(T); S.olay('birlesti', -1, { konum: y.m, boy: 2 * o.Rf, kayip: o.kayip }); }
  };
  E.buda = (T) => { if (E.o && T < E.o.T0) E.o = null; else if (E.o && E.o.bes > T) E.o.bes = 0; if (T < E.tBak) E.tBak = YOK; if (T < E.tDog) { E.tDog = YOK; E.n = 0; return; } if (E.tDog < YOK && !E.o) { E.n = Math.min(E.n, Math.max(1, Math.floor((T - E.tDog) * 60 + 1e-4) + 1)); const i = (E.n - 1) * KB, q = E.kayit; Object.assign(s2, { x: q[i], y: q[i + 1], z: q[i + 2], R: q[i + 3], vx: q[i + 4], vz: q[i + 5], bes: q[i + 6], yon: null }); } };

  // --- her T için saf işlev ---
  const YOKHAL = { var: 0, dog: -1, faz: 0, k: [0, 0, 0], R: 0, hiz: [0, 0, 0], t: -1, tb: -YOK, w: 0, a: 0, fi: 0, om: 0, m: [0, 0, 0], bes: 0, dalga: null };
  E.hal = (T) => {
    if (T < E.tDog || E.tDog === YOK) return YOKHAL; const s = T - E.tDog, o = E.o, pop = 1 - Math.exp(-7 * s) * Math.cos(9 * s);
    if (!o || T < o.T0) { const r = oku(T); return { ...YOKHAL, var: 1, dog: s, faz: 1, k: [r[0], r[1], r[2]], R: r[3] * pop, hiz: [r[4], 0, r[5]], bes: Math.max(r[6], Math.exp(-s * 1.5)) }; }
    const y = yol(o, T), h = { dog: s, t: y.t, tb: y.tb, w: yum(0, o.Dy, y.t) * (1 - yum(0.1, 1.1, y.tb)), a: y.a, fi: y.fi, om: y.om, m: y.m, bes: 0.35 + 0.65 * y.buy, k1: y.k1, R1: y.R1 }; if (y.tb < 0) return { ...h, var: 1, faz: 2, k: y.k2, R: y.R2, hiz: [0, 0, 0], dalga: null };
    const ro = 0.85 * o.Rf + A.cephe * y.tb * (1 + 0.35 * y.tb); return { ...h, var: 0, faz: 3, k: y.m, R: 0, hiz: [0, 0, 0], cinla: cinla(y.tb), dalga: y.tb < 7 ? { yas: y.tb, m: [y.m[0], y.m[2]], ro, genlik: A.tepe * yum(0, 0.22, y.tb) / Math.sqrt(1 + ro / 1700) * (1 - yum(4.4, 6.8, y.tb)), en: A.en, hiz: A.cephe * (1 + 0.70 * y.tb), isik: 1 - yum(1.5, 2.35, y.tb) } : null };
  };
  // oyuncunun deliği çizimde de aynı işlevden okunur (iki delik arası tam eş zamanlı); birleşince yarıçap çınlar
  E.birinci = (T, dl) => { const o = E.o; if (!o || T < o.T0) return dl; const y = yol(o, T); if (y.tb < 0) return { ...dl, k: y.k1, R: y.R1 }; if (o.kayip && y.tb < 0.2) dl = { ...dl, k: [...y.m], R: o.Rf }; /* kaybederken küçülen deliğimizden ötekine tek karede geçilir */ const c = cinla(y.tb); return y.tb < 2.2 && Math.abs(c) > 1e-3 ? { ...dl, R: dl.R * (1 + 0.055 * c) } : dl; };
  const eksen = (goz, k) => { const d = M.birim(M.cikar(k, goz)), h = Math.hypot(d[0], d[2]) || 1e-6, t = Math.atan2(-d[1], h) - 5.5 * Math.PI / 180, y = [d[0] / h * Math.sin(t), Math.cos(t), d[2] / h * Math.sin(t)]; return M.birim(M.qDondur(M.qEksen(d, -0.06), y)); };
  // çizim bilgisi: ortak bloğa ve merceğe gider
  E.kare = (T, Te, kam, sarK, gece) => { const h = E.hal(T); if (!h.faz) return h; const e = E.hal(Math.min(Te, T)), renk = [0.36, 0.66, 1], guc = h.var ? (0.55 + 0.45 * yum(0, 5, h.dog)) : 0; return { ...h, onceK: e.var ? [...e.k, e.R] : null, eksen2: h.var ? eksen(kam.goz, h.k) : [0, 1, 0], renk2: renk, guc2: guc, isik2: M.carp([0.26, 0.55, 1], 5 * guc * (1 - 0.62 * gece)) }; };
  // ışığın (günün saatinin) baktığı çap: birleşince çap bir anda büyür, gece ise üç saniyede iner
  E.isikL = (T, l10) => { const o = E.o; if (!o || T < o.T0) return l10; const tb = T - o.tB, L0 = Math.log10(2 * o.R1s); return tb < 0 ? Math.min(l10, L0) : tb < 3.4 ? M.lerp(L0, l10, yum(0.15, 3.4, tb)) : l10; };
  // göğün ve yer eğriliğinin baktığı göz yüksekliği: dalga geçerken alacakaranlık kalsın, gök ancak sonra kararsın
  E.yukL = (T, h) => { const o = E.o; if (!o || T < o.T0) return h; const tb = T - o.tB; return tb > 5 ? h : M.lerp(Math.min(h, 900 + 0.12 * Math.max(0, h - 900)), h, yum(1.6, 5, tb)); };
  E.dogumda = (T) => E.tDog < YOK && T >= E.tDog && T < E.tBak + 4.7;
  E.ayBekle = (T) => E.etkinMi && E.tDog < YOK && (!E.o || E.o.kayip || T < E.o.tB + A.ayPay);
  // kaybedince geriye kalan delik ötekidir: birleşme patlamasının içinde bizim turuncumuz söner, delik mavi kalır (0..1)
  E.kayipK = (T) => { const o = E.o; return o && o.kayip ? yum(o.tB - 0.03, o.tB + 0.02, T) : 0; };
  // ötekinin kendiliğinden geleceği oyun saati; kıyas göstergesi buluşmaya kalanı buradan sayar
  E.gelis = () => E.tDog === YOK ? YOK : E.tDog + A.gelSn / E.yavas;
  // değme anında zaman ağırlaşır: iki gölge birbirine uzanırken saat dörtte bire iner, patlama sönerken açılır (toplam 0,7 sn)
  E.zaman = (T) => { const o = E.o; if (!o) return 1; const tb = T - o.tB; return 1 - 0.76 * yum(-0.25, -0.15, tb) * (1 - yum(0.008, 0.10, tb)); };
  // ikinci delik sahnedeyken 1: geri sararken bizimki turuncu, öteki mavi kalır; birleşince 0'a iner
  E.kimlik = (T) => E.tDog === YOK ? 0 : yum(E.tDog - 0.6, E.tDog, T) * (E.o ? 1 - yum(E.o.tB, E.o.tB + 0.8, T) : 1);
  // birleşmenin şehre ve denize vuran ışığı: değerken tırmanır, patlayınca çakar, hızla söner
  E.parla = (T) => { const o = E.o; if (!o) return 0; const tb = T - o.tB; return tb < -0.3 || tb > 0.8 ? 0 : tb < 0 ? 0.16 * yum(-0.28, 0, tb) ** 2 + 0.84 * yum(-0.012, 0.0, tb) : Math.exp(-tb / 0.13) * (1 - yum(0.55, 0.8, tb)); };
  E.mesgul = (T) => !!E.o && T >= E.o.T0 && T < E.o.tB + 1.5;

  // --- kamera: doğarken göz ucuyla karşı kıyıya bakar; sarmalda iki deliğe yandan, alçaktan; birleşince yükselip dalgayı izler ---
  E.kamera = (T, kam, d) => {
    if (T < E.tBak || E.tBak === YOK) return null; const o = E.o, s = T - E.tBak; if (!o || T < o.T0) { // doğum: omuz üstünden karşı kıyıya bakış; bizimki solda, mavi yıldız sağda
      const tk = E.kopru?.kopruler.find(q => !q.B.no)?.tYut ?? YOK, w = yum(0, 1.7, s) * (1 - yum(4.4, 5.7, Math.min(s, tk - E.tBak))) * (1 - yum(0, 1.9, T - tk)); if (w <= 0) return null; const h = T >= E.tDog ? oku(T) : E.yer, dik = Mo.W < Mo.H, dx = h[0] - d.k[0], dz = h[2] - d.k[2], u = Math.hypot(dx, dz) || 1, ux = dx / u, uz = dz / u, R = d.R, g = (dik ? 13 : 12) * R, yn = dik ? 1.2 : 4.4, goz = [d.k[0] - ux * g - uz * yn * R, d.k[1] + 3.1 * R, d.k[2] - uz * g + ux * yn * R], v = M.birim(M.cikar([h[0], h[1], h[2]], goz)), v1 = M.birim(M.cikar(d.k, goz)), b = M.birim(M.karis(v, v1, dik ? 0.5 : 0.42)); return kameraGecis(kam, d, { goz, hedef: M.ekle(goz, b, g), fov: dik ? 0.92 : 0.47, yakin: Math.max(0.5, 0.2 * R), diskK: 0.85, don: E.don }, w); }
    const y = yol(o, T), tB = o.Dy + o.Ds, uzk = E.kopru?.kopruler.some(q => !q.B.no && o.T0 > q.tYut && o.T0 < q.tYut + q.sure + 1) ? 0 : yum(1450, 2000, o.as), /* uzaktan başlarsa göz oyuncunun deliğinden ortaya kayar: delik kadrajdan çıkmaz */ w = yum(0, 1.5 + 0.8 * uzk, y.t) * (1 - yum(tB + 2.6, tB + 5.2, y.t)); if (w <= 0) return null; const oran = Mo.W / Mo.H, dik = oran < 1, son = yum(-0.05, 2.1, y.tb), Rm = y.tb >= 0 ? d.R : Math.max(y.R1, y.R2), ku = y.tb >= 0 ? d.k : y.m, L = Math.max(10.2 * Rm * (1 - 0.42 * yum(-0.2, 0.3, y.tb)), (y.a / 2 + 2.9 * Rm) / 0.64) * (1 + 1.15 * son) * (dik ? 1.55 : 1), el = M.lerp(M.lerp(0.20, 0.135, yum(0, o.Dy + 0.6, y.t)) + 0.22 * yum(0.1, 1.3, y.t) * (1 - yum(o.Dy + 0.3, o.Dy + 1.5, y.t)), 0.50, son), az = o.az + 0.11 * (y.t / tB - 0.5) + 0.05 * son, sar = y.tb >= 0 ? 0.010 * L * Math.exp(-y.tb / 0.45) : 0.0011 * L * yum(-1.6, -0.1, y.tb);
    const c = Math.cos(az), n = Math.sin(az), ce = Math.cos(el), dal = y.tb > 0 ? 0.35 * dalgaY(T, [ku[0] - c * ce * L, ku[2] - n * ce * L]) : 0, goz = [ku[0] - c * ce * L + sar * Math.sin(T * 47), ku[1] + Math.sin(el) * L + sar * Math.sin(T * 61 + 1) + dal, ku[2] - n * ce * L + sar * Math.sin(T * 53 + 2)];
    return kameraGecis(kam, { k: y.tb >= 0 ? ku : y.k1, R: Rm }, { goz, hedef: [ku[0], ku[1] + (0.045 + 0.02 * son) * L, ku[2]], fov: dik ? 1.12 : 0.90, yakin: 8, diskK: 0.8, don: o.don }, w);
  };
  const dalgaY = (T, x) => { const h = E.hal(T).dalga; if (!h) return 0; const u = Math.hypot(x[0] - h.m[0], x[1] - h.m[1]), d = u - h.ro, L = h.en, e = d > 0 ? Math.exp(-22.2 * (d / L) ** 2) : Math.exp(0.87 * d / L) * (Math.cos(PI2 * d / L) + 0.22 * Math.cos(2 * PI2 * d / L)) / 1.22; return h.genlik * e * yum(0, 1.2 * L, u); }; E.dalgaY = dalgaY;
  E.hedef = (S) => { if (E.tDog === YOK || E.o) return null; return null; };
  { const gaz = gazKur(Mo, G, { telefon, sehir }); E.katman = gaz.katman; E.programlar.push(...gaz.programlar); E.guncelle = (x) => { const p = E.parla(x.T), B = G.bloklar.Kare; if (p > 0.004 && B) { const v = B.veri, s = B.yer.uSH.o, d = B.yer.uDisk2I.o, C = [11, 5.2, 1.2]; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) v[s + i * 4 + j] *= 1 + p * C[j]; for (let j = 0; j < 3; j++) v[d + j] += p * [40, 21, 7][j]; B.yukle(); } gaz.guncelle({ ...x, hal: E.hal(x.T) }); }; } // sarmal kollar, doğum yıldızı, birleşme parlaması
  Mo.oteki = E; if (window.KURU) window.OTEKI = E; return E;
}
