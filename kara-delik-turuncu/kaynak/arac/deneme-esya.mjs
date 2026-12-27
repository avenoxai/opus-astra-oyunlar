// Kırma aracının deneme eşyaları.
import * as Y from '../esya/yapi.mjs';
export function uretHepsi() {
  const kase = Y.torna([[0, 0], [.03, 0], [.034, .004], [.05, .03], [.06, .06], [.0615, .0615], [.059, .061], [.047, .031], [.03, .007], [0, .006]], { tur: 'cam', malzeme: 'duz', renk: [.75, .9, .85], kir: { adet: 60 }, dilim: 64 });
  const bacak = [Y.kutu(.04, .42, .04, { tur: 'ahsap', damar: [0, 1, 0], malzeme: 'ahsap_cilali', renk: [.5, .26, .12], kir: { adet: 26 } }), Y.donustur(Y.kutu(.3, .03, .022, { tur: 'ahsap', damar: [1, 0, 0], malzeme: 'ahsap_cilali', renk: [.5, .26, .12], kir: { adet: 16 } }), { konum: [.15, .1, 0] })];
  const tas = Y.kutu(.6, .3, .4, { tur: 'tas', malzeme: 'tas_kesme', renk: [.62, .56, .47], pah: .012, kir: { adet: 22 } });
  const boru = Y.boru([[0, .02, 0], [.2, .02, 0], [.4, .15, .1], [.5, .4, .1]], .02, { tur: 'celik', malzeme: 'celik_firca', renk: [.6, .6, .62], kir: { adet: 5, bol: .02 } });
  const tabak = Y.torna([[0, 0], [.045, 0], [.05, .003], [.08, .014], [.085, .018], [.084, .0195], [.078, .017], [.048, .006], [0, .005]], { tur: 'seramik', malzeme: 'porselen', renk: [.8, .82, .88], kir: { adet: 40 }, dilim: 72 });
  const ortu = Y.yuzey((u, v) => [u - .5, .3 + .03 * Math.sin(u * 14 + v * 5), v - .5], 32, 32, { tur: 'kumas', malzeme: 'potikare', renk: [.6, .1, .08], kir: { adet: 36 }, kalinlik: .003 });
  const pano = Y.kaldir([[-.3, -.2], [.3, -.2], [.3, .2], [0, .05], [-.3, .2]], .03, { tur: 'ahsap', damar: [1, 0, 0], malzeme: 'ahsap_ham', renk: [.55, .4, .27], delikler: [[[-.05, -.1], [-.05, -.05], [.05, -.05], [.05, -.1]]] });
  return Object.entries({ kase: [kase], bacak, tas: [tas], boru: [boru], tabak: [tabak], ortu: [ortu], pano: [pano] }).map(([ad, parcalar]) => ({ ad, parcalar, kutle: 1, carpisma: [] }));
}
