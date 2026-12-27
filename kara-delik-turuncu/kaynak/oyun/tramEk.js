// Tramvay olayı: rayında bekler, delik yaklaşınca burnundan başlayıp şerit gibi içeri akar. Fizik nesnesi sim'de kalır (adı ve yeri oradan); ne zaman yutulacağına burası karar verir.
import * as M from '../cekirdek/mat.js'; import { donYan } from './kamera.js'; import { seritKur, olayAc, olayPoz, olayUniform, olayKamera, olayTut, diskEkseni } from './serit.js';
const ESIK_R = 1.45, UZAK = 5, SURE = 2.4, YOK = 1e9, BUYUK = 1e6;
export async function tramEk({ Mo, G, D, telefon }) {
  const SR = seritKur(Mo), f32 = Math.fround; let S0 = null, no = -1, N = null, O = null, sesTur = -1, bekleyen = null; // O: olay kaydı
  const kutuUzak = (k) => { const q = S0.Q.subarray(no * 4, no * 4 + 4), d = [k[0] - S0.K[no * 3], 0, k[2] - S0.K[no * 3 + 2]], c = M.qDondur(q, [1, 0, 0]), s = M.qDondur(q, [0, 0, 1]), x = Math.max(0, Math.abs(M.nokta(d, c)) - 4.2), z = Math.max(0, Math.abs(M.nokta(d, s)) - 1.1); return Math.hypot(x, z); };
  const bagla = (S) => { S0 = S; no = S.nesneler.findIndex(n => n.esya.ad === 'tramvay'); N = D.nesneler.find(n => n.E && n.E.ad === 'tramvay'); const e = S.engel; S.engel = (Dz) => { if (e) e(Dz); it(Dz); }; if (no >= 0) S.yutBoy[no] = BUYUK; }; // ürküp kaçmaz, sim kendi başına yutmaz
  const it = (Dz) => { if (O) olayTut(O, S0.T, Dz, S0.delik.k); else if (no >= 0 && !S0.yutulduMu(no) && Dz[3] < ESIK_R && Dz[3] > .16) { // henüz yutulamayan tramvayın içinden geçilmez
    const q = S0.Q.subarray(no * 4, no * 4 + 4), K = [S0.K[no * 3], 0, S0.K[no * 3 + 2]], c = M.qDondur(q, [1, 0, 0]), s = M.qDondur(q, [0, 0, 1]), d = [Dz[0] - K[0], 0, Dz[2] - K[2]], a = M.nokta(d, c), b = M.nokta(d, s), R = Dz[3], ex = 4.25 + R * .9 - Math.abs(a), ez = 1.15 + R * .9 - Math.abs(b); if (ex <= 0 || ez <= 0) return; const n = ex < ez ? M.carp(c, Math.sign(a) || 1) : M.carp(s, Math.sign(b) || 1), k = Math.min(Math.min(ex, ez), R * .6), v = Dz[4] * n[0] + Dz[6] * n[2]; Dz[0] = f32(Dz[0] + n[0] * k); Dz[2] = f32(Dz[2] + n[2] * k); if (v < 0) { Dz[4] = f32(Dz[4] - n[0] * v); Dz[6] = f32(Dz[6] - n[2] * v); } } };
  const ses = (tur, tip, boy, siddet, uzak) => { try { window.SES?.olay({ tur, tip, boy, siddet, pan: 0, uzak }); } catch { } };
  const adim = (S, etkin, C) => {
    if (S0 !== S) bagla(S); if (no < 0) return; const T = S.T, d = S.delik, k3 = no * 3;
    if (bekleyen) { S.K.set(bekleyen, k3); bekleyen = null; if (!S.yutulduMu(no)) S.yutBoy[no] = BUYUK; } // sim kaydı alındı, yeri geri konur
    if (!etkin) return;
    if (O) { const t = T - O.T; if (!O.bes && t > O.D * .55) { O.bes = f32(T); bekleyen = [S.K[k3], S.K[k3 + 1], S.K[k3 + 2]]; S.K[k3] = d.k[0]; S.K[k3 + 1] = d.k[1] - 1.4; S.K[k3 + 2] = d.k[2]; S.yutBoy[no] = .5; } // sim bir sonraki adımda yutar: çap büyür, günlüğe girer
      const n = Math.floor(t / O.D * 9); if (n !== sesTur && t < O.D) { sesTur = n; const u = Math.hypot(d.k[0] - O.konum[0], d.k[2] - O.konum[2]); ses('celik', n & 1 ? 'kirik' : 'darbe', 3 + n * .7, .6 + n * .03, u); if (n > 0 && n < 6) ses('cam', 'kirik', .8, .7, u); } return; }
    if (S.yutulduMu(no) || d.R < ESIK_R || kutuUzak(d.k) > UZAK * d.R || d.R > 14) return;
    O = olayAc({ T: f32(T), D: SURE, K: [...d.k], R: d.R, konum: [S.K[k3], S.K[k3 + 1], S.K[k3 + 2]], donme: [...S.Q.subarray(no * 4, no * 4 + 4)], hiz: [0, 0, 0], L: 8.45, xc: 0, y0: 1.55, tur: 0, sar: .05, kalk: .11, yuk: .10, cek: .46, itHiz: 5, onden: -4.6, ara: 2.5, yari: 1.75, enDon: .5, yan: 1, bes: 0 }); O.yan = O.a[2] * -.34 - O.a[0] * .94 > 0 ? 1 : -1; { const r = M.carp(O.a, -1), c = Math.cos(.34), q = Math.sin(.34), u = 5.2 + 5.4 * O.R, k = 3.4 + .5 * O.R; O.donK = C ? donYan([d.k[0] + r[0] * k - (r[2] * O.yan * c + r[0] * q) * u, 0, d.k[2] + r[2] * k - (-r[0] * O.yan * c + r[2] * q) * u], d.k, C.yon) : 0; } sesTur = -1; S.olay('can', -1, { konum: [...O.konum], boy: 2, siddet: 1 }); S.olay('tramvay', -1, { konum: [...O.konum], boy: 8.45, sure: O.D });
  };
  const buda = (T) => { bekleyen = null; sesTur = -1; if (O && O.T > T) O = null; else if (O && O.bes > T) O.bes = 0; if (no >= 0 && !S0.yutulduMu(no)) S0.yutBoy[no] = BUYUK; };
  const guncelle = ({ T, Te, kam, delik }) => {
    if (!N) return; if (!O || T < O.T) { if (N.gizli || N._olay) { N.gizli = false; N._olay = false; N.tYut = YOK; if (O) { N.konum = [...O.konum]; N.donme = [...O.donme]; } D.yaz(N); } SR.ekle('tramvay', null); return; }
    const p = olayPoz(O, T), bitti = T > O.T + O.D; N._olay = true; N.gizli = true; N.tYut = O.T; N.sure = O.D; N.hasar = 0; N.konum = p.konum; N.donme = p.donme; if (bitti) { SR.ekle('tramvay', null); return; }
    D.yaz(N); SR.ekle('tramvay', { u: olayUniform(O, T, Te, delik, diskEkseni(kam.goz, delik.k)), N: [N], k: N.konum, H: delik.k, say: telefon ? 60 : 170 });
  };
  const kamera = (T, kam, d) => { if (!O || T <= O.T) return null; const u = O.R; return olayKamera(O, T, kam, d, { uz: 5.2 + 5.4 * u, goz: 2.2 + 2.0 * u, fov: .84, az: .34, kay: 3.4 + .5 * u, bak: 1.9, gir: .45, cik: .5 }, Mo.W / Mo.H); };
  if (window.KURU) window.TRAM = { get O() { return O; }, get no() { return no; }, ESIK_R };
  return { programlar: SR.programlar, adim, buda, guncelle, kamera, hedef: (S) => { const cap = 2 * S.delik.R; if (O || no < 0 || cap < 1.1 || cap > 14 || S.yutulduMu(no)) return null; const x = S.K[no * 3], z = S.K[no * 3 + 2]; return Math.hypot(x - S.delik.k[0], z - S.delik.k[2]) < 70 ? { ad: 'tramvay', x: x + 4.6, z: z + 1.7, y: S.K[no * 3 + 1] + 3.4, hazir: S.delik.R >= ESIK_R * .9 } : null; } };
}
