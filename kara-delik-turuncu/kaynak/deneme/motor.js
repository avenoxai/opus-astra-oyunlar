// Motor denemesi: mermer masa üstünde basit cisimler.
import { motorKur } from '../cekirdek/motor.js'; import { hamPaket } from '../cekirdek/dunya.js'; import { MALZEME } from '../doku/liste.js'; import * as Y from '../esya/yapi.mjs'; import * as M from '../cekirdek/mat.js';
try {
  const c = document.getElementById('tuval'), Mo = motorKur(c); Mo.G.olcAcik = true; const O = { mermer: [.72, .71, .68], porselen: [.85, .84, .8], celik_parlak: [.62, .6, .57], ahsap_cilali: [.42, .2, .085], tas_kesme: [.5, .45, .38], arnavut: [.2, .19, .18], duz: [.8, .8, .8] }; Mo.malzemeYaz(MALZEME.map(m => ({ ...m, ornek: O[m.ad] })));
  const E = [
    { ad: 'tabla', parcalar: [Y.torna([[0, 0], [.345, 0], [.35, .005], [.35, .019], [.345, .024], [0, .024]], { malzeme: 'mermer', dilim: 96 })] },
    { ad: 'zemin', parcalar: [Y.kutu(30, .1, 30, { malzeme: 'arnavut', pah: .01 })] },
    { ad: 'top', parcalar: [Y.kure(.02, { malzeme: 'celik_parlak', dilim: 48 })] }, { ad: 'topP', parcalar: [Y.kure(.02, { malzeme: 'porselen', dilim: 48 })] },
    { ad: 'seker', parcalar: [Y.kutu(.016, .011, .016, { malzeme: 'porselen', pah: .001 })] }, { ad: 'tahta', parcalar: [Y.kutu(.12, .03, .05, { malzeme: 'ahsap_cilali', pah: .003 })] }, { ad: 'tabak', parcalar: [Y.torna([[0, 0], [.028, 0], [.03, .002], [.055, .012], [.056, .0135], [.054, .0135], [.03, .005], [0, .004]], { malzeme: 'porselen', dilim: 72 })] }, { ad: 'sutun', parcalar: [Y.kutu(.4, 3, .4, { malzeme: 'tas_kesme', pah: .02 })] },
  ];
  Mo.D.paketEkle(hamPaket(E)); const N = (a, x, y, z, r = 0) => Mo.D.nesne(a, { konum: [x, y, z], donme: M.qEksen([0, 1, 0], r) });
  N('tabla', 0, .711, 0); N('zemin', 0, -.1, 0); N('tabak', 0, .735, 0); N('top', .06, .755, .05); N('topP', -.05, .755, .06); N('seker', .09, .735, -.02, .4); N('seker', .1, .735, .01, 1.1); N('tahta', -.08, .735, -.08, .7); N('sutun', -3, 0, -2); N('sutun', -4, 0, 1.5, .3); N('top', .16, .755, -.05);
  const sh = new Float32Array(36); const koy = (i, r) => sh.set(r, i * 4); koy(0, [2.6, 2.7, 3.1, 0]); koy(1, [.5, .7, 1.1, 0]); koy(3, [-.7, -.45, -.2, 0]); koy(2, [.25, .15, .08, 0]);
  const G0 = M.birim([-.912, .242, .332]); let ilk = performance.now(), onceT = 0;
  Mo.poz.odak = .4; Mo.poz.odakGuc = 22; Mo.poz.odakEn = 22; Mo.poz.pozlama = .55;
  const kare = (t) => {
    try {
      Mo.boyutla(innerWidth * devicePixelRatio, innerHeight * devicePixelRatio); const T = (t - ilk) / 1000, a = Math.sin(T * .4) * .5; const hed = [0, .75, 0], goz = [Math.cos(a) * .42, .75 + .16, Math.sin(a) * .42]; Mo.poz.odak = Math.hypot(...M.cikar(goz, [0, .75, .0])) - .02;
      Mo.ciz({ T, Te: onceT, gercek: T, kam: { goz, hedef: hed, fov: 32 * Math.PI / 180, yakin: .01 }, delik: { k: [.03, .79, .0], R: .02 }, zeminY: .735, gunes: { yon: G0, isik: [9, 6.6, 4.1], gece: 0 }, sh }); onceT = T;
      if (Mo.kareNo % 30 === 0) console.warn(Object.entries(Mo.G.sureler).map(([k, v]) => k + ':' + v.en_az.toFixed(2) + '/' + v.ort.toFixed(2)).join(' ') + ' üçgen ' + (Mo.D.ucgen | 0) + ' çizim ' + Mo.D.cizim); window.durum = { cap_m: .04, yutulan: 0 };
    } catch (e) { console.error(e.stack || e); window.hazir = true; return; } window.hazir = true; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
