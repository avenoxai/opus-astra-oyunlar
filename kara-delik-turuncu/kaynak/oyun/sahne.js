// Sahne: paketleri açar, masaları, bahçeyi ve sokağı kurar; çizim nesneleri ile fizik nesnelerini eşler; ölçeğe göre ışık.
import { engelKur } from './engel.js'; import { parseller, snTers } from '../sehir/yer.js'; import { paketAc } from '../cekirdek/paketAc.js'; import * as M from '../cekirdek/mat.js';
import masaBin from '../veri/masa.bin'; import bahceBin from '../veri/bahce.bin'; import { yerlesim as masaYer, MASALAR } from '../esya/masa/yerlesim.mjs'; import * as B from '../esya/bahce/yerlesim.mjs'; import sokakBin from '../veri/sokak.bin'; import { yerlesim as sokakYer } from '../esya/sokak/yerlesim.mjs';
const OZEL = { bardak: 'bardak' }, TUR = { masa_mermer: 'tas', simit: 'toprak', simit_isirik: 'toprak', bufe: 'ahsap', simit_arabasi: 'ahsap', kahvalti_tabagi: 'seramik', semsiye: 'kumas', bank: 'ahsap', manav: 'ahsap', cicekci: 'ahsap', balikci: 'ahsap', el_arabasi: 'ahsap', taksi: 'celik', araba_kucuk: 'celik', araba_station: 'celik', minibus: 'celik', tramvay: 'celik', scooter: 'celik', duvar_1: 'tas', duvar_2: 'tas', rihtim_1: 'tas', rihtim_2: 'tas', baba: 'celik' };
const EK = { masa_mermer: { yutBoy: 0.5, direnc: 0.6 }, masa_ahsap: { yutBoy: 0.42, direnc: 0.7 }, sandalye_ceviz: { yutBoy: 0.6 }, sandalye_bal: { yutBoy: 0.6 }, semaver: { yutBoy: 0.2 }, caydanlik: { yutBoy: 0.14 }, caydanlik_emaye: { yutBoy: 0.17 } }; // yutma boyu ayarı
const USTLUK = { masa_mermer: { y: 0.735, r: 0.35 }, masa_ahsap: { y: 0.745, yari: [0.375, 0.375] } };
const PAKET = [masaBin, bahceBin, sokakBin].map(b => paketAc(b)); PAKET.forEach(p => p.catch(() => { })); // açılışı kısaltmak için sayfa yüklenir yüklenmez başlar
export async function sahneKur(Mo, { telefon, sehir, ek = [] }) {
  const D = Mo.D, S = { simNesneleri: [], cizNesneleri: [], bardaklar: [] }; for (const p of PAKET) { const P = await p; for (const ad of Object.keys(P.esyalar)) if (D.esyaAd[ad]) { P.esyalar[ad + '_b'] = P.esyalar[ad]; delete P.esyalar[ad]; } D.paketEkle(P); }
  const carp = (E) => (E.carpisma || []).map(c => ({ ...c, tur: c.tur && c.tur !== 'undefined' ? c.tur : c.tip, h: c.h ?? (c.yariY ? c.yariY * 2 : undefined), donme: c.donme || c.q }));
  const eks = new Set();
  const koy = (ad, konum, donmeY = 0, ek = {}) => {
    const E = D.esyaAd[ad]; if (!E) { if (!eks.has(ad)) { eks.add(ad); console.warn('eşya yok: ' + ad); } return null; } const donme = M.qEksen([0, 1, 0], donmeY), N = D.nesne(ad, { konum, donme }); const no = S.simNesneleri.length;
    if (OZEL[ad]) { N.ozel = OZEL[ad]; S.bardaklar.push({ N, no }); }
    S.simNesneleri.push({ esya: E.sim || (E.sim = { ad, kutle: E.kutle || 0.1, boy: E.boy, carpisma: carp(E), tur: TUR[ad] || E.tur, ustluk: E.ustluk || USTLUK[ad], ...(EK[ad] || {}), sure: 1, kacar: E.kacar }), konum: [...konum], donme }); S.cizNesneleri.push(N); return N; };
  // masalar: üstündekiler masa kümesinden, yerleri bahçe düzeninden
  const Y = masaYer(), yeni = B.masalar.slice(0, MASALAR.length).map(([x, z, tur, n, c, a], i) => ({ x, z, a: i ? a : 0 }));
  for (const y of Y) { const k = MASALAR.findIndex(m => m.ad === y.masa), m = MASALAR[k], h = yeni[k]; if (!h || !k) { koy(y.esya, y.konum, y.donmeY || 0, y); continue; } const dx = y.konum[0] - m.konum[0], dz = y.konum[2] - m.konum[2], f = h.a - m.donmeY, c = Math.cos(f), s = Math.sin(f); koy(y.esya, [h.x + dx * c + dz * s, y.konum[1], h.z - dx * s + dz * c], (y.donmeY || 0) + f, y); }
  const cinar = [-4.6, 0, 4.2];
  for (const e of B.esyalar) { if (/^masa_/.test(e.ad)) continue; if (Math.hypot(e.konum[0] - cinar[0], e.konum[2] - cinar[2]) < 0.75 && !/duvar|rihtim|ip_lamba/.test(e.ad)) continue; koy(e.ad, e.konum, e.donus || 0); }
  // sokak: araçlar, tezgahlar, direkler
  const zem = sehir ? sehir.V.zemin : () => 0; for (const e of sokakYer({ zemin: zem })) { if (/^ray|elektrik_kablosu/.test(e.ad)) continue; const N = koy(e.ad, e.konum, e.donus || 0); if (N && e.renk) N.renk = N.renk; }
  // sokağın binaları: yere bağlı büyük nesneler; köşe verisi nesne numarasını taşır, parçalanma gölgelendiricide
  S.engel = engelKur(); const parsel = parseller(); if (sehir) sehir.yakin.nesneler.forEach((b, i) => { const N = sehir.nesneler[i]; N.boy = Math.max(b.h, b.r * 1.5); N.merkezY = b.h * 0.45; const en = b.r * 0.62; S.simNesneleri.push({ esya: { ad: 'bina' + i, carpan: 0.1, kutle: 2.2e5 + b.h * b.r * b.r * 90, boy: N.boy, yutBoy: N.boy * 0.62, carpisma: [{ tur: 'kutu', yari: [en, b.h / 2, en], konum: [0, b.h / 2, 0] }], tur: 'tas', bagli: true, sure: 1 }, konum: [b.x, b.y - b.h / 2, b.z], donme: [0, 0, 0, 1] }); S.cizNesneleri.push(N); if (parsel[i]) S.engel.ekle({ cokgen: parsel[i].cokgen, y0: b.y - b.h / 2, h: b.h, boy: N.boy * 0.62, canli: () => S.sim ? S.sim.T < N.tYut : true }); });
  for (const e of ek) for (const x of e.nesneler || []) { S.simNesneleri.push({ esya: x.esya, konum: [...x.konum], donme: x.donme || [0, 0, 0, 1] }); S.cizNesneleri.push(x.N); x.no = S.simNesneleri.length - 1; } // eklentilerin fizik nesneleri
  S.zeminY = sehir ? (x, z) => { const [s, n] = snTers(x, z), d = Math.max(Math.abs(s) - 13, -10.4 - n, n - 12, 0); if (d <= 0) return 0; const ky = sehir.V.kiyi(x, z); return ky < 0 ? -1.6 * M.yumusak(0, 3, -ky) : sehir.V.zemin(x, z) * Math.min(1, d / 5); } : () => 0; // bahçe düz, dışarısı arazi, denizde su yüzü
  S.baslangic = [0.315, 0.0]; S.kameraYon = Math.PI + 0.06;
  // ölçeğe göre güneş: ikindi -> gün batımı -> gece
  const YUK = [[-1.3, 17], [-0.3, 16], [0.5, 13.5], [1.0, 10.5], [1.5, 6], [1.7, 4.2], [1.92, -1.6], [2.35, -5.5], [3.0, -11], [3.6, -17]], AZ = 250;
  S.isik = (l10) => { let e = YUK[YUK.length - 1][1]; if (l10 <= YUK[0][0]) e = YUK[0][1]; else for (let i = 1; i < YUK.length; i++) if (l10 < YUK[i][0]) { const [a, A] = YUK[i - 1], [b, B2] = YUK[i]; e = A + (B2 - A) * (l10 - a) / (b - a); break; } const y = e * Math.PI / 180, a = AZ * Math.PI / 180; return { gunes: [Math.sin(a) * Math.cos(y), Math.sin(y), -Math.cos(a) * Math.cos(y)], diskEksen: M.birim([0.18, 1, 0.1]), pozlama: 1 }; };
  const bv = new Float32Array(16);
  S.guncelle = ({ T, delik, kam, isik, cam }) => { // ince belliler: bütün hâli cam modülüyle
    Mo.camNesneler.length = 0; bv.fill(0); const L = S.bardaklar.filter(b => T < b.N.tYut && !(b.N.hasar > 0)).map(b => ({ b, u: Math.hypot(b.N.konum[0] - kam.goz[0], b.N.konum[1] - kam.goz[1], b.N.konum[2] - kam.goz[2]) })).sort((x, y) => x.u - y.u);
    L.forEach(({ b, u }, i) => { const N = b.N; if (u < delik.R * 400 && u < 40) Mo.camNesneler.push({ profil: N.ozel, konum: N.konum, q: N.donme, olcek: N.olcek, basit: i > 0 && u > 0.9 }); if (i < 4) { const dik = 1 - 2 * (N.donme[0] ** 2 + N.donme[2] ** 2); bv.set([N.konum[0], N.konum[1], N.konum[2], M.yumusak(0.93, 0.995, dik)], i * 4); } });
    Mo.buharlar = isik.gunes[1] > -0.2 ? L.slice(0, telefon ? 1 : 3).filter(x => x.u < 6).map(({ b, u }) => { const N = b.N, dik = 1 - 2 * (N.donme[0] ** 2 + N.donme[2] ** 2); return { k: M.topla(N.konum, M.qDondur(N.donme, [0, 0.0745, 0])), t: 1.7 + b.no * 0.37, s: M.yumusak(0.9, 0.99, dik) * (1 - M.yumusak(3, 6, u)) }; }).filter(b => b.s > 0.02) : [];
    Mo.bardaklar = bv; if (isik.gunes[1] > 0.02) { const K = cam.kostik(isik.gunes); Mo.kostik = K.doku; Mo.kostikB = K.uKostikB; }
  };
  return S;
}
