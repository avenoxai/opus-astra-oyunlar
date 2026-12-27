// Meydan, kıyı ve bahçe çevresi: yakın kümeler fizik nesnesi; döşeme, iskele ve uzak kıyı ucuz kayıt (yakalanma anı + kapalı fonksiyon).
import bin from '../veri/meydan.bin'; import { paketAc } from '../cekirdek/paketAc.js'; import * as M from '../cekirdek/mat.js'; import { menzilPaketle } from '../yutma/yutma.js';
import { yakin, uzak, engelKur } from '../esya/meydan/yerlesim.mjs';
const BESIN = .28; // meydan sık dolu: büyüme temposu bozulmasın diye besin payı kısılır
const YOK = 1e9, TUR = { bufe: 'ahsap', bufe_b: 'ahsap', simit_arabasi: 'ahsap', semsiye: 'kumas', bank: 'ahsap', manav: 'ahsap', cicekci: 'ahsap', balikci: 'ahsap', el_arabasi: 'ahsap', taksi: 'celik', araba_kucuk: 'celik', araba_station: 'celik', minibus: 'celik', scooter: 'celik', scooter_krem: 'celik', masa_mermer_bahce: 'tas', baba: 'celik' };
const YUTBOY = { agac_genc: 4.2, bayrak_diregi: 5.2, direk_saat: 2.9, fener: 2.7, insaat_iskelesi: 4.6, sandalye_ceviz: .6, sandalye_bal: .6, masa_kare: .5, masa_mermer_bahce: .5, cesme: 3.9, semsiye: 2 };
const UCUZ = { agac_uzak: { kutle: 700, k: .62 }, vinc: { k: .62 }, ahsap_iskele: { k: .6 }, doseme_1: { k: .9 }, doseme_2: { k: .9 }, agac_izgara: { k: .9 } };

export async function meydanKur({ D, sehir, telefon }) {
  D.paketEkle(await paketAc(bin));
  const S = { ucuz: [], olay: [] }, V = sehir.V, eng = engelKur(sehir.uzak.nesne, sehir.uzak.nesneSay); let liste = null;
  const cizim = (e) => D.nesne(e.ad, { konum: e.konum, donme: M.qEksen([0, 1, 0], e.donus), olcek: e.olcek || 1, renk: e.renk || [1, 1, 1] });
  const kurHepsi = () => { // sahne kurulurken çağrılır: öbür paketler o zaman yüklü olur
    const L = [], ortak = new Map(), hepsi = [...yakin(V.zemin), ...uzak(V, eng)], eksik = new Set();
    hepsi.forEach((e, sira) => {
      const E = D.esyaAd[e.ad]; if (!E) { if (!eksik.has(e.ad)) { eksik.add(e.ad); console.warn('meydan, eşya yok: ' + e.ad); } return; } if (telefon && e.tip === 'ucuz' && !e.yer && sira % 2) return;
      const o = e.olcek || 1, N = cizim(e);
      if (e.tip === 'ucuz') { const u = UCUZ[e.ad] || {}, k = E.merkez, m = M.topla(N.konum, M.qDondur(N.donme, M.carp(k, o))), en = E.kutuBoy; S.ucuz.push({ N, m, r: e.rEn || Math.max(en[0], en[2]) * .5 * o, h: en[1] * o, boy: E.boy * o, yutBoy: (e.yer ? 1.1 : E.yutBoy || E.boy) * (u.k || .7) * o, kutle: (u.kutle || E.kutle || 100) * o ** 3, hacim: en[0] * en[1] * en[2] * .5 * o ** 3, tur: TUR[e.ad] || E.tur || 'tas', yarim: E.yaricap * o, yer: !!e.yer }); return; }
      const an = e.ad + '|' + o + '|' + !!e.bagli; let s = ortak.get(an); if (!s) { s = { ad: e.ad, kutle: ((m) => m > 60 ? 60 * Math.pow(m / 60, .72) : m)((E.kutle || 1) * o ** 3), boy: E.boy * o, carpisma: (E.carpisma || []).map(c => { const h = c.h ?? (c.yariY ? c.yariY * 2 : undefined); return { ...c, tur: c.tur && c.tur !== 'undefined' ? c.tur : c.tip, konum: c.konum && M.carp(c.konum, o), yari: c.yari && M.carp(c.yari, o), r: c.r && c.r * o, h: h && h * o, yariY: undefined, donme: c.donme || c.q }; }), tur: TUR[e.ad] || E.tur, ustluk: o === 1 ? E.ustluk : undefined, sure: 1, kacar: E.kacar, bagli: e.bagli || e.ad === 'agac_genc' || undefined }; const y = YUTBOY[e.ad]; if (y) s.yutBoy = y * o; ortak.set(an, s); }
      L.push({ esya: s, konum: [...e.konum], donme: N.donme, N });
    });
    S.ucuz.sort((a, b) => Math.hypot(a.m[0], a.m[2]) - Math.hypot(b.m[0], b.m[2])); return L;
  };
  const ek = {
    get nesneler() { return liste || (liste = kurHepsi()); }, S,
    adim(O, etkin) {
      const d = O.delik, R = d.R; if (!etkin || R < 0.4) return; const [x, y, z] = d.k, cap = 2 * R, T = Math.fround(O.T);
      for (const u of S.ucuz) { const N = u.N; if (N.tYut < YOK || u.yutBoy > 1.15 * cap) continue; const dx = u.m[0] - x, dz = u.m[2] - z, q = Math.hypot(dx, dz); if (u.yer ? q > R * 1.75 + .4 : q - u.r * .6 > 1.3 * R) continue; const dy = u.m[1] - y; if (Math.abs(dy) > R * 1.6 + u.h * .5) continue; const uz = Math.hypot(q, dy), sure = 1.15 * (.62 + .5 * Math.min(1.6, u.yutBoy / cap)) * Math.pow(Math.max(1, R / 3), .2);
        Object.assign(N, { tYut: T, sure, delikK: [x, y, z], delikR: R, hiz: [0, 0, 0], menzil: menzilPaketle(Math.max(0, uz - u.yarim * .8), uz + u.yarim) }); D.yaz(N); S.olay.push({ u, T }); O.besle({ tur: u.tur, boy: u.boy, kutle: u.kutle * BESIN, hacim: u.hacim * BESIN }, { sure, konum: [...u.m] }); }
    },
    buda(T) { while (S.olay.length && S.olay[S.olay.length - 1].T > T) { const N = S.olay.pop().u.N; N.tYut = YOK; N.menzil = 0; D.yaz(N); } },
  }; if (window.KURU) window.MEYDAN = ek; return ek;
}
