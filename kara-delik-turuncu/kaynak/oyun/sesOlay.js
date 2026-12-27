// Oyun olayları -> sesler. Kim, ne zaman, ne kadar öne çıkar: hepsi burada; sesin kendisi kaynak/ses/.
// K.olay türleri: sim olayları (yakalandi, carpma, titreme, gicirti, sokuldu, kirildi, suya, urktu, kapildi, kademe) + serbest: { tip: 'duduk'|'can'|'korna'|'halat'|'kule'|'kopru'|'ay'|'son'|'canli', ad?, boy?, siddet? }.
// Büyük lokmalar (tramvay, vapur, kule, kopru) bir SAHNE'dir: S.olay('tramvay', -1, { konum, boy, sure }) ya da aynı adlı lokma başlatır.
// Eklenti lokması kendi sesini seçebilir: S.besle(e, { ..., ses: { tur: 'duduk', boy: 60 } }) ya da ad: 'vapur' | 'kule' | 'kopru' | 'ay' ...
import * as M from '../cekirdek/mat.js'; import { canlilar } from '../esya/bahce/yerlesim.mjs'; import { AN } from '../ay/glsl.js'; import { BASLANGIC_R } from '../fizik/buyume.js';
const PENCERE = 0.08; // sn: aynı aileden yutulmalar tek zengin seste toplanır
// ad -> ses ailesi (malzemenin üstüne yazar) ve eşlik eden ikinci sesler [tür, tip, boy, güç, gecikme]
const AILE = [[/^bina|kule|cami|minare/, 'bina'], [/kopru|köprü/, 'kopru'], [/^ay$/, 'ayyuzu'], [/araba_(kucuk|station)|taksi|minibus|tramvay|otobus|kamyon|scooter|vapur|^motor$|duba|samandira|konteyner|cop_kovasi|varil/, 'sac'], [/agac|cinar|yaprak/, 'yaprak'], [/^pul_|^zar$/, 'ahsap'], [/halat/, 'halat'], [/kayik|balikci_t|iskele/, 'ahsap']];
const EK = [
  [/^bardak/, [['su', 'darbe', .09, 1, .035], ['kasik', 'darbe', .1, .35, .11]]], [/kolonya|damacana/, [['su', 'darbe', .16, .7, .05]]], [/caydanlik|semaver/, [['su', 'darbe', .3, .8, .09]]],
  [/taksi|araba_(kucuk|station)|minibus|otobus|kamyon/, [['cam', 'kirik', .7, .5, .1], ['korna', 'darbe', 4, .3, .3]]],
  [/^motor|balikci_t/, [['duduk', 'darbe', 9, .5, .05], ['su', 'kirik', 5, .8, .15]]], [/vapur|gemi/, [['duduk', 'darbe', 45, .9, .05], ['su', 'kirik', 14, .9, .2], ['ahsap', 'kirik', 6, .5, .5]]], [/semsiye|bayrak/, [['celik', 'darbe', 1, .4, .12]]], [/tavla/, [['ahsap', 'darbe', .05, .5, .06], ['ahsap', 'darbe', .05, .4, .13]]],
  [/bufe|manav|simit_arabasi|kestane/, [['cam', 'kirik', .4, .5, .13]]], [/cesme/, [['su', 'kirik', 2, .7, .15]]],
];
// Ay olayı (ayEk.js çizelgesi, AN): [an, öne alma sn, tür, tip, şiddet, ek]. Öne alma: sesin vurduğu yer görüntüdeki anla çakışsın. ek(s): s(an) = çizelgedeki o ana kalan sn
// Kopuştan sonra kesintisiz kaya ırmağı (aynehir) kararmaya dek kabarır; üç iri lokma düzensiz aralıkla vurur (AY_IRI); son vuruş ekran kararırken iner ve her şey kesilir
const KARA = .30; // ekran AN.sus'tan bu kadar önce gözle simsiyah olur (sn; kayıttan ölçüldü)
const AY = [[.05, 0, 'aygel', 'darbe', .8, (s) => ({ sure: s(AN.kop) - .22 })], [AN.gel * .55, 0, 'ayyuzu', 'darbe', .35], [AN.gel * .8, 0, 'ayyuzu', 'darbe', .45], [AN.kop + 1.4, .95, 'ayyuzu', 'kirik', 1, () => ({ on: .95 })], [AN.kop + .8, 0, 'aynehir', 'darbe', 1, (s) => ({ sure: s(AN.sus) - KARA })], [AN.sus, .95, 'son', 'darbe', 1, (s) => ({ sure: s(AN.sus) - KARA })]];
const AY_IRI = { 0: [1, 1], 2: [.92, .8], 5: [1, 1.3] }; // ayEk.js LOKMA: yedi lokmadan üçü duyulur, araları eşit değil: sıra -> [şiddet, irilik]
const SUS_PAY = -.08; // bütün ses AN.sus'a göre bu kadar sonra kesilir (sn): son vuruş ve kısacık kuyruğu, ardından tam sessizlik
const SB_KON = .76, SB_HIZ = .52; // son bardak (bardakEk.js KOY, HIZ_): süzülüş süresi ve kırıkların hızlı çıkışı, sn. Kalanı ağır çekimde birleşme
// BÜYÜK LOKMALAR: ad -> [ortam, yan (kısma çarpanları), varsayılan süre, sesler(D, ek)]; her ses [gecikme sn, olay]. İlk 80-100 ms nefes: ortam çekilir, sonra vurur
const SAHNE = {
  // çan ve düdük sahnenin 0. saniyesinde her zaman çalar ve sahibi delikte uzadıkça bükülür (yut: bükülme süresi): yarım saniye tanıdık, sonra iki oktavdan fazla inen boğuk inilti
  tramvay: [.22, .3, 1.8, (D) => [[0, { tur: 'can', tip: 'darbe', boy: 6, siddet: 1, oran: .85, yut: D * .87, kes: true }], [.34, { tur: 'tramvay', tip: 'kirik', boy: 9, sure: D - .15, siddet: 1, oran: .62 }], [Math.max(.3, D - .75), { tur: 'celik', tip: 'yutul', boy: 1.6, siddet: .9, oran: .35 }]]],
  vapur: [.22, .3, 2.4, (D) => [[0, { tur: 'duduk', tip: 'darbe', boy: 60, siddet: 1, oran: 1.15, yut: D * .93, kes: true }], [.55, { tur: 'vapur', tip: 'kirik', boy: 50, sure: D - .45, siddet: 1, oran: .42 }], [.75, { tur: 'cam', tip: 'kirik', boy: .9, siddet: .7, oran: .16 }], [Math.max(.4, D - .7), { tur: 'celik', tip: 'yutul', boy: 3, siddet: 1, oran: .35 }], [D * .9, { tur: 'su', tip: 'kirik', boy: 12, siddet: 1, oran: .16 }]]],
  kule: [.18, .25, 3, (D) => [[.06, { tur: 'kule', tip: 'kirik', boy: 67, sure: D * .92, siddet: 1, oran: 1 }], [D + .3, { tur: 'tas', tip: 'yutul', boy: 4, siddet: 1, oran: .35 }]]],
  kopru: [.2, .25, 3.8, (D) => [[.1, { tur: 'kopru', tip: 'kirik', boy: 300, sure: D, siddet: 1, oran: 1 }]]],
};
// BİRLEŞME DALGASI şehirden geçerken: cephe her mahalleye vardıkça camlar, alarmlar, köpekler, vapur; 4 sn'de söner, Ay'a sessizlik kalır. [birleşmeden sonra sn, olay]
const uzakta = (oran, lp, pan, gon = .6) => ({ oran, lp, pan, gon, guc: .38, dis: true }), DALGA = [
  [.26, { tur: 'cam', tip: 'kirik', boy: 1.1, siddet: .8, ...uzakta(.12, .62, -.55) }], [.40, { tur: 'cam', tip: 'kirik', boy: .5, siddet: .7, ...uzakta(.10, .6, .6) }], [.66, { tur: 'cam', tip: 'kirik', boy: 1.6, siddet: .8, ...uzakta(.09, .5, .15) }], [1.05, { tur: 'cam', tip: 'kirik', boy: .8, siddet: .6, ...uzakta(.06, .42, -.8) }], [1.5, { tur: 'cam', tip: 'kirik', boy: 1.2, siddet: .6, ...uzakta(.045, .36, .8) }],
  [.48, { tur: 'alarm', tip: 'darbe', boy: 4, siddet: 1, kalip: 0, sure: 3.1, ...uzakta(.17, .62, -.72) }], [.74, { tur: 'alarm', tip: 'darbe', boy: 4, siddet: 1, kalip: 1, sure: 3.0, ...uzakta(.13, .55, .68) }], [1.02, { tur: 'alarm', tip: 'darbe', boy: 4, siddet: 1, kalip: 2, sure: 2.7, ...uzakta(.10, .46, -.2) }], [1.34, { tur: 'alarm', tip: 'darbe', boy: 4, siddet: 1, kalip: 3, sure: 2.6, perde: 1.12, ...uzakta(.08, .4, .92) }], [1.62, { tur: 'alarm', tip: 'darbe', boy: 4, siddet: 1, kalip: 0, sure: 2.3, perde: .84, ...uzakta(.06, .34, -.95) }],
  [.92, { tur: 'kopek', tip: 'darbe', boy: .45, siddet: .9, adet: 3, ...uzakta(.13, .6, .38) }], [1.55, { tur: 'kopek', tip: 'darbe', boy: 1.1, siddet: .9, adet: 3, ...uzakta(.13, .5, -.5) }], [2.2, { tur: 'kopek', tip: 'darbe', boy: .5, siddet: .8, adet: 2, ...uzakta(.07, .42, .75) }], [2.75, { tur: 'kopek', tip: 'darbe', boy: .8, siddet: .8, adet: 3, ...uzakta(.05, .36, -.75) }],
  [1.8, { tur: 'duduk', tip: 'darbe', boy: 60, siddet: .3, ...uzakta(.13, .5, -.32) }],
];
const sahneAdi = (ad) => !ad ? null : /tramvay/.test(ad) ? 'tramvay' : /vapur|gemi|feribot/.test(ad) ? 'vapur' : ad === 'kule' ? 'kule' : null;
const bul = (L, ad) => { if (ad) for (const [r, v] of L) if (r.test(ad)) return v; return null; };

export function sesOlayKur(ses, S) {
  const sira = [], grup = new Map(), titrer = new Map(), son = {}, K = {}; let yuk = 0, tE = 0, sifirda = false, enT = 0, adim = 0, kusSay = 0, kusT = -9, ayE = -1, halatT = -9, sahT = -99, sahS = 0, sahAd = '', nefA = -1, nefB = -1, akis = 0, akisS = 0, sirada = 0, gT = -1, sbAd = 0, sbKon = false, kayipT = -1; const bukulen = [], ekAn = {}; /* kayipT: ötekinin bizi yuttuğu an, yoksa -1 */
  const L = canlilar.filter(k => k.poz !== 'suzul').map(k => ({ tur: k.tur, k: k.konum, t: 1e9 }));
  const BAS = { T: 0, R: BASLANGIC_R, hizR: 0, evre: 0, gece: 0, beslenme: 0 }; // başa dönülünce bahçe geri gelir
  const cal = (e, gec = 0) => { if (gec > 0) sira.push({ T: S.T + gec, e }); else ses.olay(e); };
  const ara = (a, sn) => { if (S.T - (son[a] ?? -9) < sn) return false; son[a] = S.T; return true; };
  // nefes: vuruştan hemen önce ve vururken başka hiçbir kırılma başlamaz; o aralığa düşenler vuruşun ardına kayar (nefA..nefB)
  const sahnede = (ad) => S.T >= sahT && S.T < sahT + sahS + 1.2 && (!ad || ad === sahAd);
  // büyük an başlar; lokmanın sesi sahnededir, ayrıca çalınmaz
  const sahne = (ad, yer, sure) => { const [ortam, yan, D0, sesler] = SAHNE[ad]; if (sahnede(ad) || S.T - (son['sahne' + ad] ?? -99) < 5) return; son['sahne' + ad] = S.T; const D = M.sinir(sure || D0, D0 * .7, 5); sahT = S.T; sahS = D; sahAd = ad; ses.kis?.({ ortam, yan, sure: D + .5, gir: .025, don: .8, zorla: true });
    if (ad === 'tramvay') son.can = S.T; if (ad === 'vapur') son.duduk = S.T; const ses_ = sesler(D); nefA = S.T; nefB = S.T + ses_.find(q => q[1].tur === ad)[0] + .12; for (const [gec, e] of ses_) { const q = { ana: true, ...e, pan: M.sinir((yer?.pan || 0) * .6, -.6, .6), uzak: 0 }; if (e.yut) { q.bantsiz = true; bukulen.push({ T: S.T + gec, y: e.yut, e: q, cal: false }); } cal(q, gec); } yuk += .8; };
  // kule ve tramvay eklentileri vuruşlarını doğrudan motora yollar: sahne sürerken onların yerine sahnenin sesi çalar (kulede ilk vuruş sahneyi başlatır)
  if (!ses.sahneli) { const ham = ses.olay; ses.sahneli = true; ses.olay = (e) => { if (!e.ana && !e.zorla && e.tip !== 'titre' && S.T >= nefA && S.T < nefB) { sira.push({ T: nefB, e }); return; } if (e.tur === 'tas' && e.uzak > 0 && e.pan === 0 && e.oran == null) { if (e.boy === 6 && e.siddet === .55) return sahne('kule', { pan: 0 }, Math.max(2.5, 3.1 * Math.pow(15 / S.delik.R, .42))); if (sahnede('kule') && e.boy > 4) return; } if (sahnede('tramvay') && (e.tur === 'celik' || e.tur === 'cam') && e.pan === 0 && e.uzak > 0 && e.oran == null) return; if (e.id === 'zemin' && S.delik.R > 1) e.oran = .05; ham(e); }; } // yerin sürekli gümbürtüsü geride kalır
  // çay bardağı: çatlak sesi, 80 ms nefes, sonra tek patlama (bardakEk.js 'kopus' ile aynı an), çay, kaşık
  // İlk yutulan bardağın kırılışı geri sarma bandına yazılmaz: geri dönerken tabağı boş kalır, onu en sonda delik kendisi verir (K.sonBardak). Seçim bardakEk.js 'son' ile aynı
  const dik = (i) => { const q = S.gQ || S.Q, k = i * 4; return 1 - 2 * (q[k] ** 2 + q[k + 2] ** 2) >= .3; }, ilkMi = (n) => { const no = S.nesneler.indexOf(n); return no >= 0 && n.delikR <= .11 && dik(no) && !S.nesneler.some((m, i) => i !== no && /^bardak/.test(m.esya.ad) && m.tYut < n.tYut && m.delikR <= .11 && dik(i)); };
  const bardak = (n, yer) => { const ilk = ilkMi(n), t = M.sinir((n?.sure || 1) * M.lerp(.25, .12, M.yumusak(.11, .24, n?.delikR ?? S.delik.R)), 0, .9), y = { pan: yer.pan, uzak: 0, ...(ilk ? { bantsiz: true } : null) }; if (t > .14) cal({ tur: 'cam', tip: 'titre', id: 'catla', boy: .1, siddet: .8, taze: t - .1, oran: .5, ...y }); nefA = S.T + t - .1; nefB = S.T + t + .1; sira.push({ T: S.T + Math.max(0, t - .09), kis: ilk ? { ortam: .3, yan: .4, sure: .16, gir: .014, don: .12 } : { ortam: .28, yan: .28, sure: .5, gir: .014, don: .5 } });
    cal({ tur: 'cam', tip: 'kirik', boy: .1, siddet: 1, oran: 1, ana: true, ...y }, t); cal({ tur: 'su', tip: 'darbe', boy: .09, siddet: .75, oran: .4, ...y }, t + .09); cal({ tur: 'kasik', tip: 'darbe', boy: .1, siddet: .6, oran: .12, ...y }, t + .34); cal({ tur: 'su', tip: 'yutul', boy: .09, siddet: .6, oran: .3, ...y }, t + .3); };
  // mermer tabla: ilk çatırtı, sonra görüntüdeki dilimlerle birlikte üç kuru çatlak (0,38 / 0,62 / 0,85), en sonda döküm ayak
  const mermer = (yer) => { const y = { ana: true, pan: yer.pan, uzak: 0 }; ses.kis?.({ ortam: .3, yan: .35, sure: 1.25, gir: .02, don: .6 }); for (const [t, b, o] of [[.06, .74, 1], [.38, .6, 1.05], [.62, .45, .9], [.85, .32, .8]]) cal({ tur: 'catlak', tip: 'darbe', boy: b, siddet: 1, oran: o, ...y }, t); cal({ tur: 'tas', tip: 'kirik', boy: .74, kuru: 1, siddet: .8, oran: .22, ...y }, .4); cal({ tur: 'celik', tip: 'darbe', boy: .9, siddet: .8, oran: .5, ...y }, 1.02); cal({ tur: 'tas', tip: 'yutul', boy: .74, siddet: .7, oran: .5, ...y }, .95); };
  const yerden = (k) => { const d = S.delik, u = Math.hypot(k[0] - d.k[0], k[2] - d.k[2]); return { pan: M.sinir((k[0] - d.k[0]) / (u + 4 * d.R) * .8, -1, 1), uzak: u }; };

  // İKİNCİ DELİK: sürekli sesi (çan, soğuk uğultu, cıvıltı, sessizlik, vuruş, dalga) motor kendi saatiyle üretir (ses/oteki.js). Buradan yalnız olayların mutlak anları, ekrandaki yanları ve yakınlığı gider; geri sararken de aynısı.
  let oPan = .5, oSay = 0, oF = 48.6, cB = -9, cN = 5.2, cC = 0; const dalgaKur = (yas) => { for (const [t, e] of DALGA) if (t > yas) sira.push({ T: S.T + t - yas, e }); };
  const ikinci = (T) => { const O = K.oteki, h = O?.hal ? O.hal(T) : null; if (!h || !(h.dog >= 0) || h.tb > 9.5) return undefined; const o = O.o, Ds = o?.Ds || 4.2, b = h.faz >= 2 ? T - h.tb : null; let p2 = oPan, p1 = 0, y2 = 0; if (b !== null && Math.abs(b - cB) > .01) { cB = b; const q = O.hal(b - Ds / 2), w = Math.pow(.5, .625); cN = q.om ? .8 * Math.abs(q.om) * Ds / Math.PI / w : 5.2; const x = (o?.yn || 1) * (q.fi - (o?.az ?? 0)) / Math.PI + cN * w; cC = x - Math.floor(x); } /* sarmaldaki yarım tur sayısı ve biri ötekinin önünden geçerkenki pay: ağır nabız tam o an vurur */
    if (h.faz === 1) { if (K.yer) p2 = M.sinir(K.yer(h.k).pan, -.85, .85); }
    else if (h.tb < 0) { const w = M.yumusak(0, 1.4, h.t), y = Math.sin(h.fi - (o?.az ?? 0)) * .9; p2 = M.lerp(oPan, y, w); p1 = -y * w; y2 = Math.cos(h.fi - (o?.az ?? 0)) * w; } else p2 = 0; if (h.faz === 1) oPan += (p2 - oPan) * .1;
    const u = h.faz === 1 ? Math.hypot(h.k[0] - S.delik.k[0], h.k[2] - S.delik.k[2]) || 1 : 1; return { d: T - h.dog, b, D: Ds, Y: o?.Dy || 1.7, n: cN, c: cC, p1, p2, y2, f: oF, R: h.R || S.delik.R, g: h.faz === 1 ? M.sinir(.4 + .6 * Math.sqrt(h.R / u / .05), 0, 1) : 1 }; };

  const yakalandi = (o, tur, boy, yer, ad, sure) => {
    const R = S.delik.R, k = boy / (2 * R), g = grup.get(tur), sh = sahneAdi(ad); // k: deliğe göre boy = önem
    if (sh && (k > .3 || sahnede(sh))) return sahne(sh, yer, Math.min(sure || 2, 3)); if (k > .5 && /^bardak/.test(ad) && ara('bardak', .8)) return bardak(o.i >= 0 ? S.nesneler[o.i] : null, yer); if (k > .8 && /^masa_mermer/.test(ad) && ara('mermer', 2)) return mermer(yer);
    akisS++; if (g && S.T - g.T < g.pay && (k < (tur === 'bina' ? 2.2 : .7) || S.T - g.T < PENCERE)) { g.n++; g.boy = Math.max(g.boy, boy); g.k += k; g.pan = yer.pan; g.uzak = Math.min(g.uzak, yer.uzak); return; } // pencere kapanınca tek ses
    // sel gibi yutarken (şehir) olaylar birer saniyelik dalgalara toplanır: tek tek çöküşler seçilsin, gürültü duvarı olmasın
    const sel = M.yumusak(3, 9, akis), pay = (tur === 'bina' ? .42 : PENCERE) + sel * (1.1 + .9 * ((++sirada * .618) % 1)) * (tur === 'bina' ? 1 : 2.2); grup.set(tur, { T: S.T, pay, sel, n: 0, boy: 0, k: 0, pan: yer.pan, uzak: yer.uzak });
    if (sel > .5 && k < .7) { const q = grup.get(tur); q.n = 1; q.boy = boy; q.k = k; return; }
    if (yuk > 1.5 && k < (yuk - 1.1) * .3 && !ara('t' + tur, .7)) return; son['t' + tur] = S.T; // kalabalıkta küçükler susar; her malzeme yine de arada duyulur
    yuk += .22 + Math.min(1, k) * .5;
    ses.olay({ tur, tip: 'kirik', boy, siddet: M.sinir(.4 + k * .4, .35, 1), kuru: /mermer/.test(ad), ...yer });
    const e = bul(EK, ad); if (e && yuk < 3.2) for (const [t, tip, b, guc, gec] of e) if (ara('ek' + (t === 'duduk' || t === 'can' || t === 'korna' ? t : t + gec), t === 'duduk' ? 5 : t === 'can' || t === 'korna' ? 2 : .1)) cal({ tur: t, tip, boy: b, siddet: .75, guc, ...(t === 'korna' || t === 'can' ? { oran: .18, guc: 1 } : null), pan: yer.pan, uzak: yer.uzak }, gec);
    if (k > .22 && ara('yut', boy > 4 ? .5 : k > .8 ? .05 : .16)) sira.push({ T: S.T + (sure || 1) * .55, e: { tur: tur === 'bina' ? 'tas' : tur === 'kopru' ? 'celik' : tur, tip: 'yutul', boy, siddet: .6, pan: yer.pan * .4, uzak: 0 } });
  };

  // o: oyun olayı (sim.js S.olay), n: fizik nesnesi (uzak bina ve eklenti lokmalarında null), yer: { pan, uzak }
  K.olay = (o, n, yer) => {
    if (o.geri) return; yer = yer || { pan: 0, uzak: 0 }; const R = S.delik.R;
    if (o.tip === 'kademe') return; // evre atlama vuruşunu motor, durum iletisindeki evreden kendisi çalar
   
    const ad = o.ad || n?.esya.ad, boy = (n ? S.boy[o.i] : o.boy) || .1, ham = n ? n.esya.tur : o.tur; let tur = bul(AILE, ad) || (ham === 'ay' ? 'ayyuzu' : ham) || 'tas'; if (tur === 'tas' && boy > 4) tur = 'bina'; else if (tur === 'celik' && boy > 90) tur = 'kopru';
    switch (o.tip) {
      case 'yakalandi': if (o.ay) { const q = AY_IRI[Math.round(((K.ay?.t(S.T) ?? 0) - 11.2) / 1.44)]; if (q) ses.olay({ tur: 'ayyuzu', tip: 'darbe', boy: 1000, siddet: q[0], kat: q[1], oran: 1, ana: true, pan: yer.pan * .5 }); break; }
        if (!n && ham === 'celik' && boy > 25 && !o.ad) { halatT = S.T; if (boy > 90) sahne('kopru', yer, o.sure ? o.sure * 2.8 : 0); if (ara('halatY', .16) && (boy <= 90 || !sahnede('kopru'))) ses.olay({ tur: 'halat', tip: 'kirik', boy: 30, siddet: .8, oran: .4, pan: yer.pan, uzak: yer.uzak * .5 }); if (ara('kopY', .5)) sira.push({ T: S.T + .25, e: { tur: 'celik', tip: 'yutul', boy: 14, siddet: .7, oran: .5, pan: yer.pan * .4 } }); break; } // köprü: önce bütün, sonra halat halat
        if (o.ses) ses.olay({ tip: 'kirik', boy, siddet: .9, ...yer, ...o.ses }); else yakalandi(o, tur, boy, yer, ad, n ? n.sure : o.sure); break;
      case 'carpma': { const k = boy / (2 * R), s = o.siddet ?? .4; if (s < .1 || k < .05 || yuk > 1.6 && k < .5 || !ara('c' + tur, boy > 1.5 ? .3 : .05)) break; yuk += .06; ses.olay({ tur, tip: 'darbe', boy, siddet: M.sinir(s, .05, 1), ...yer }); break; }
      case 'titreme': case 'gicirti': { // en belirgin dört direnen
        const s = o.tip === 'gicirti' ? .35 + .6 * (o.duzey ?? .3) : o.duzey, w = s * Math.min(1, boy / R); let ust = 0; for (const [i, q] of titrer) if (S.T - q.T > .3) titrer.delete(i); else if (i !== o.i && q.w > w) ust++; if (ust >= (R > 3 ? 2 : 4)) break; titrer.set(o.i, { T: S.T, w }); ses.olay({ tur, tip: 'titre', boy, id: o.i, siddet: s, guc: R > 3 ? .55 : 1, taze: o.tip === 'gicirti' ? .34 : .2, ...yer }); break; }
      case 'sokuldu': ses.olay({ tur, tip: 'darbe', boy, siddet: .8, ...yer }); break;
      case 'kirildi': if (/^(bardak|masa_mermer)/.test(ad) && boy > R) break; yuk += .5; ses.olay({ tur, tip: 'kirik', boy, siddet: .95, ...yer }); break;
      case 'suya': ses.olay({ tur: 'su', tip: boy > 2 ? 'kirik' : 'darbe', boy, siddet: .8, ...yer }); break;
      case 'urktu': { const c = o.cins; if (c === 'araba' || c === 'taksi') { if (ara('korna', .9)) { const can = /tramvay/.test(ad); if (!can || ara('can', 5)) ses.olay({ tur: can ? 'can' : 'korna', tip: 'darbe', boy, siddet: .7, oran: can ? .3 : .18, pan: yer.pan, uzak: yer.uzak * (can ? .6 : 1.5) }); } } else K.canli(c === 'kus' ? 'guvercin' : c, yer); break; }
      case 'canli': K.canli(o.ad, yer); break;
      case 'marti': K.canli('marti', yer); break;
      case 'ay': ses.olay({ tur: 'ayyuzu', tip: 'kirik', boy: o.boy || 3000, siddet: 1, oran: 1.2, pan: 0 }); break;
      case 'son': ses.olay({ tur: 'son', tip: 'darbe', boy: 1, siddet: 1, oran: 1, pan: 0 }); break;
      case 'otekiDogdu': oF = 78 * Math.pow(2, -(Math.log10(S.delik.R) + 1.6) * .22); oPan = M.sinir(yer.pan, -.8, .8); nefA = S.T; nefB = S.T + .4; break; // karşı kıyıda çan: çekilişi sürerken başka kırılma başlamaz
      case 'otekiLokma': oPan += (M.sinir(yer.pan, -.85, .85) - oPan) * .15; if (!ara('oL', (sahnede('sarmal') ? .3 : .38) + .55 * ((++oSay * .618) % 1))) break; ses.olay({ tur: 'bina', tip: 'kirik', boy: M.sinir(boy * 1.4, 8, 40), kisa: .4, siddet: .7, oran: M.sinir(.035 + .5 * boy / Math.max(yer.uzak, 200), .035, .14), pan: yer.pan * .9, lp: .26, gon: .5 }); break; // onun lokmaları: uzak gümbürtü
      case 'otekiSarmal': sahT = S.T; sahS = (K.oteki?.o?.Dy || 1.7) + (K.oteki?.o?.Ds || 4.2) - 1.2; sahAd = 'sarmal'; break;
      case 'birlesti': sahT = S.T; sahS = 2; sahAd = 'dalga'; dalgaKur(0); kayipT = o.kayip ? S.T : -1; break; // patlama iki sonda da aynı; kayıpta ardından uğultumuz çöker, soğuk tını kalır (motor 'soguk')
      case 'tramvay': case 'vapur': case 'kule': case 'kopru': if (boy > .5 * R) sahne(o.tip, yer, o.sure); break;
      case 'halat': if (R > 20 && !sahnede()) sahne('kopru', yer, 0); if (o.boy === 60) { ses.kis?.({ ortam: .1, yan: .12, sure: .6, gir: .012, don: .8, zorla: true }); ses.olay({ tur: 'kopru', tip: 'darbe', boy: 40, siddet: 1, oran: 1, ana: true, kes: true, pan: yer.pan, uzak: 0 }); } /* açıklık koptu: inilti kesilir, tek çelik vuruş */ if (ara('halat', .1)) ses.olay({ tur: 'halat', tip: 'kirik', boy: o.boy || 25, siddet: o.siddet ?? .9, oran: 1, ana: true, pan: yer.pan, uzak: 0 }); break;
      case 'duduk': { if (boy > 40 && o.guc === 1 && o.konum && o.konum[1] < 5 && R > 3 && boy > .6 * R) { sahne('vapur', yer, 3); break; } if (R > 45 || !ara('duduk', 10)) break; const k = Math.min(.36, boy / (2 * R)); ses.kis?.({ ortam: .45, yan: .5, sure: 1.4, gir: .1, don: 1 }); ses.olay({ tur: 'duduk', tip: 'darbe', boy, siddet: o.siddet ?? .5, oran: k * (o.guc ?? 1), ana: true, pan: yer.pan * .7, uzak: Math.min(yer.uzak, 6 * R) }); break; } // vapur düdüğü bir kez, öne çıkar; koca delik düdük çaldırmaz
      case 'can': case 'korna': if (o.tip === 'can' && o.boy === 2 && o.siddet === 1) { sahne('tramvay', yer, 2.3); break; } if (ara(o.tip, 2)) ses.olay({ tur: o.tip, tip: 'darbe', boy: o.boy || 5, siddet: o.siddet ?? .7, oran: o.oran ?? .2, pan: yer.pan, uzak: yer.uzak * 1.5 }); break;
    }
  };
  K.canli = (ad, yer) => { if (ad === 'guvercin') { if (S.T - kusT > .5) kusSay = 0; if (kusSay++ > 2) return; kusT = S.T; } else if (!ara('canli' + ad, .35)) return; ses.olay({ tur: ad, tip: 'darbe', boy: .4, siddet: .85, oran: .9, pan: yer.pan, uzak: yer.uzak * .35 }); };

  K.adim = () => {
    const T = S.T, d = S.delik, R = d.R; yuk *= Math.exp(-Math.max(0, T - tE) / .4); tE = T; enT = Math.max(enT, T); if (T > .5) sifirda = false;
    for (let i = sira.length - 1; i >= 0; i--) if (sira[i].T <= T) { const q = sira.splice(i, 1)[0]; if (q.kis) ses.kis?.(q.kis); else ses.olay(q.e); } // zamanı gelenler
    for (const [tur, g] of grup) if (T - g.T >= g.pay) { grup.delete(tur); if (g.n) { yuk += .2; const c = 1 + .35 * Math.log2(g.n), yuksek = M.yumusak(2.1, 3.3, Math.log10(R)), v = (sirada % 3 ? .5 : 1) * (1 - .85 * yuksek); /* yükseldikçe şehir uzaklaşır, geriye deliğin sesi kalır */ ses.olay({ tur, tip: 'kirik', boy: g.boy * (g.sel ? c : 1), kisa: g.sel, siddet: M.sinir(.4 + .12 * g.n, .4, 1), oran: g.sel > .5 ? M.sinir(Math.max(.14 + .12 * Math.log2(1 + g.n), g.k / g.n * .6), .14, 1.1) * v * v : Math.min(1.2, g.k * .8), pan: M.sinir(g.pan * 1.3, -1, 1), uzak: g.sel > .5 ? 0 : g.uzak });
        if (g.sel > .5 && v > .6) sira.push({ T: T + .3, e: { tur: tur === 'bina' ? 'tas' : tur, tip: 'yutul', boy: g.boy * c, siddet: .6, oran: .3, pan: g.pan * .4, uzak: 0 } }); } } // toplananlar
    if (adim % 6 === 0) { akis += (akisS * 10 - akis) * .16; akisS = 0; if (akis > 5 && !sahnede() && !grup.size && !(K.ay?.t(T) > 0)) ses.olay({ tur: 'bina', tip: 'titre', id: 'akis', boy: M.sinir(R * .25, 3, 40), siddet: M.sinir(Math.log10(akis) * .32, .1, .8), taze: .3, oran: (.015 + .05 * Math.sin(T * .7) ** 2) * (1 - .8 * M.yumusak(2.3, 3.3, Math.log10(R))), pan: .5 * Math.sin(T * .41), uzak: 0 }); } // ufalanan şehrin alt sesi
    { const f = K.ay && K.ay.t, t = f ? f(T) : -1; if (t > 0) { const kac = (h) => { let a = 0, b = 20; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(T + m) < h) a = m; else b = m; } return b; }; // Ay olayı kendi saatiyle: f(T + pay) öne bakar
      if (ayE < 0) ayE = T - 1 / 60; for (const [a, pay, tur, tip, s, ek] of AY) if (f(T + pay) >= a && f(ayE + pay) < a) { if (tip === 'kirik') ses.kis?.({ ortam: .12, yan: .2, sure: 2.2, gir: .2, don: 1.5, zorla: true }); ses.olay({ tur, tip, boy: 1000, siddet: s, oran: 1, pan: 0, ana: true, ...(ek ? ek(kac) : null) }); } ayE = T; } else ayE = -1; }
    // canlılar: ürkme anı canlı katmanındaki eşikle aynı
    if (++adim % 2 === 0) { let ku = 9, kd = null; for (const o of L) { const u = Math.hypot(o.k[0] - d.k[0], o.k[2] - d.k[2]), es = o.tur === 'kedi' ? Math.max(.75, R * 7) : Math.max(1, R * 9); if (o.t < 1e9) continue; if (u < es && d.k[1] - R < o.k[1] + .8 + R * 3) { o.t = T; K.canli(o.tur, yerden(o.k)); } else if (o.tur === 'kedi' && u - es < ku) { ku = u - es; kd = o; } }
      if (kd && ku < 1.3 && R < .3 && adim % 8 === 0) ses.olay({ tur: 'kedi', tip: 'titre', id: 'kedi', boy: .4, siddet: .55 * (1 - ku / 1.3), taze: .3, oran: .35, pan: yerden(kd.k).pan, uzak: 0 }); } // yakındaki kedi mırlar
  };
  // bükülen düdük ve çan banda yazılmaz: geri sararken oyun saatinden yeniden üretilir, boğuk iniltiden tanıdık perdesine tırmanır
  const tirman = (T, hiz) => { for (let i = bukulen.length - 1; i >= 0; i--) { const b = bukulen[i], t = T - b.T; if (t < 0) { bukulen.splice(i, 1); continue; } if (b.cal || !(hiz > 0) || t > b.y * .97 || t < b.y * .3) continue; b.cal = true; ses.olay({ ...b.e, zorla: true, kes: true, asil: b.y, bas: t / b.y, yut: Math.max(.12, t / hiz) }); } };
  // geri sarma: bant tersten akar; ana düzey deliğin boyuyla iner. Zaman masanın başında durunca bant da durur
  K.geri = (T, hiz) => { if (T < kayipT - .02) kayipT = -1; sira.length = 0; grup.clear(); titrer.clear(); yuk = 0; akis = akisS = 0; tE = T; for (const a in son) if (son[a] > T) delete son[a]; for (const o of L) if (o.t > T) o.t = 1e9; ayE = K.ay && K.ay.t(T) > 0 ? Math.min(ayE, T) : -1; if (sahT > T) sahT = -99; nefA = nefB = -1; if (sifirda) { ses.durum(BAS); return; } if (T <= .02 && enT > 1) { K.bitis(); return; } const dur = gT >= 0 && T > gT - 1e-6; gT = T; tirman(T, dur ? 0 : hiz); ses.geriSar(T, dur ? 0 : hiz, ikinci(T), S.g?.delik?.R || S.delik.R); };
  // SON BARDAK (bardakEk.js SB): delik masanın başında bekler (nefes gibi bir uğultu), kırıklar tersine şıkırdayıp toplanır ve susar, bardak incecik çınlayarak süzülür. Tabağa değdiği karede K.bitis
  K.sonBardak = (sb) => { if (!sb || !sb.aktif || !(sb.an > 0)) { if (!sb?.aktif) sbAd = 0; return; } const y = { ana: true, zorla: true, bantsiz: true, uzak: 0, boy: .1, siddet: 1 }, kala = sb.kala, kon = sb.koy ?? SB_KON;
    if (sbAd < 1) { sbAd = 1; ses.olay({ ...y, tur: 'incel', tip: 'darbe', sure: kala + .3, oran: 1, pan: 0 }); }
    if (sbAd < 2 && sb.basladi) { sbAd = 2; sbKon = true; if (kala > kon + .15) ses.olay({ ...y, tur: 'cam', tip: 'topla', sure: kala - kon, hizli: sb.hizli ?? SB_HIZ, oran: 1, pan: -.12, gon: .3 }); }
    if (sbAd < 3 && sb.basladi && kala <= kon) { sbAd = 3; if (kala > .3) ses.olay({ ...y, tur: 'cam', tip: 'suzul', sure: kala, oran: 1, pan: .08, gon: .5 }); } };
  // son: bardak tabağa değer, tek "tınk" (gecikmesiz); delik kapanırken uğultusu incelip söner, bahçe arkadan geri gelir, bir nefes sonra karar notası. Hiç bardak yutulmadıysa tınk yok; oyun yeni başlamışsa (boy: varılan en uzak saat <= 2 sn, ana.js) delik açık kalır, uğultusu sürer
  K.bitis = (boy = 9) => { kayipT = -1; const kon = sbKon, son_ = boy > 2; sifirda = true; enT = 0; gT = -1; sbAd = 0; sbKon = false; bukulen.length = 0; ses.ileri(0, true); ses.durum(son_ ? BAS : { ...BAS, beslenme: .31 }); ses.kis?.(kon ? { ortam: 0, yan: 1, muzik: 1, sure: .55, gir: .01, don: .85, zorla: true } : { ortam: .4, yan: 1, muzik: 1, sure: .2, gir: .01, don: .5, zorla: true }); const y = { ana: true, zorla: true, bantsiz: true, uzak: 0, boy: .1, siddet: 1, pan: 0 };
    if (kon) ses.olay({ ...y, tur: 'cam', tip: 'konma', oran: 1, gon: .42 }); if (son_) { ses.olay({ ...y, tur: 'incel', tip: 'darbe', kes: true, kapan: 1, sure: .95, oran: 1 }); ses.motif?.('son'); } };
  K.basa = (boy) => { if (!sifirda) K.bitis(boy); }; // ana döngü başa varınca, bardağın konduğu karede çağırır
  K.ileri = (T) => { gT = -1; sbAd = 0; sbKon = false; for (let i = bukulen.length - 1; i >= 0; i--) if (bukulen[i].T > T) bukulen.splice(i, 1); else bukulen[i].cal = false; if (!sifirda) ses.ileri(T); enT = T; const h = K.oteki?.hal?.(T); if (h && h.tb >= 0 && h.tb < 3) dalgaKur(h.tb); };
  // EKRANLAR: 'oyna' | 'kayip' | 'kazanc' | 'rekor' | 'geri'. Sesleri muzik.js Ekran üretir: banda yazılmaz, olay havuzuna girmez, her durumda (menü, sarma, Ay sonrası sessizlik) çağrılabilir. Aynı ekran üst üste çağrılırsa bir kez çalar
  K.ekran = (tur) => { const an = performance.now(); if (an - (ekAn[tur] ?? -1e9) < 350) return; ekAn[tur] = an; if (tur === 'oyna') { kayipT = -1; ses.kis?.({ ortam: .6, yan: .5, muzik: .15, sure: .5, gir: .02, don: .7 }); } else if (tur === 'kayip') ses.kis?.({ ortam: .5, yan: .6, muzik: 0, sure: 3.4, gir: .3, don: 1.6 }); ses.ekran?.(tur); };
  K.uyari = (x) => { ses.uyari?.(S.T < kayipT || kayipT < 0 ? x : 0); }; // her karede 0..1: öteki büyük ve yaklaşıyor
  K.kare = (d) => { if (d.T < kayipT - .02) kayipT = -1; if (kayipT >= 0) d = { ...d, soguk: Math.max(.001, d.T - kayipT) }; const o2 = ikinci(d.T), e = o2 ? { ...d, o2 } : d; ses.durum(K.ay && K.ay.t(d.T - SUS_PAY) > AN.sus ? { ...e, sus: true } : e); }; // {T, R, hizR, evre, gece, beslenme}
  return K;
}
