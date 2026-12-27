// Doğa katmanı: çınar (gövde, yaprak, ışık benekleri), yerdeki yapraklar, deniz.
import * as M from '../cekirdek/mat.js'; import { agacKur, yerYapragi, masaYapragi, SON_G } from '../agac/agac.js'; import { suKur, kiyiYap, SU_Y } from '../su/su.js'; import * as Y from '../sehir/yer.js';
const SON_GS = SON_G.replace('void agacSon(AYuz s){', '#include <onuAc>\nvoid agacSon(AYuz s){ if(onuAc(s.P)) discard;');
const SON_KUP = `#include <golge>
uniform vec4 uKupMerkez; out vec4 o;
void agacSon(AYuz s){ vec3 V=normalize(uKupMerkez.xyz-s.P); vec3 r=isikla(s.N,V,uGunes.xyz,s.renk,vec3(.04),max(s.puruz,.4))*uGunesI.rgb*golgeUcuz(s.P,s.N)+s.renk*shIsik(uSH,s.N)*mix(.35,1.,s.gok)+s.gecRenk*s.gecir*max(0.,dot(-s.N,uGunes.xyz))*uGunesI.rgb*.35; o=vec4(r,1./max(distance(s.P,uKupMerkez.xyz),1e-4)); }`;
export function agacKatmanKur(Mo, { telefon, konum, gunes, zeminY = () => 0, masalar = [] }) {
  const { G } = Mo, gl = G.gl, A = agacKur(G, { telefon, gunes, konum, yutma: true, bardak: [0.150, 0.78, 0.108] });
  const PG = A.programlar(SON_GS), PK = A.programlar(SON_KUP, { CIZM: true }), PS = A.golgeProgram(), kur = A.kurabiyeKur({ coz: telefon ? 1024 : 2048 }), S = { A, kur, programlar: [...Object.values(PG), ...Object.values(PK), ...Object.values(PS)] };
  const kutu = [Y.sn(-13, -10), Y.sn(13, -10), Y.sn(13, 11), Y.sn(-13, 11)], xs = kutu.map(p => p[0]), zs = kutu.map(p => p[1]);
  const yer = yerYapragi({ alan: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], govde: [konum[0], konum[2], 8.2], adet: telefon ? 1200 : 3600, y: zeminY }).filter(l => { const [s, n] = Y.snTers(l.k[0], l.k[2]); return n < 11.4 && n > -17; });
  const yerO = A.yaprakObegi(yer, 'yakin'), masaO = masalar.length ? A.yaprakObegi(masaYapragi(masalar), 'kahraman') : null; const goster = { yer: true };
  const BIRAK = 20; // bu yarıçaptan küçük kaskadlarda ağaç gölgesi ışık deseninden gelir
  S.katman = {
    golge(Mo, k, i, c) { if (c.r > BIRAK) A.ciz(PS, { u: { uCizM: c.cm }, oran: c.r > 200 ? 0.35 : 1 }); },
    gtampon() { const u = { uSil: Mo.uSil }; A.ciz(PG, { u }); if (goster.yer) A.cizObek(PG.yaprak, yerO, u); if (masaO) A.cizObek(PG.yaprak, masaO, u); gl.disable(gl.CULL_FACE); },
    kup(Mo, k, cm, mk) { A.ciz(PK, { u: { ...Mo.golgeU, uCizM: cm, uKupMerkez: mk }, oran: 0.3, yakin: false }); },
  };
  S.guncelle = (T, isik, ruzgar) => { kur.guncelle(isik.gunes, 0.0065); const kk = kur.ruzgar(T, ruzgar); Mo.kurabiye = kur.doku; Mo.kurabiyeM = kur.m || Mo.kurabiyeM; Mo.kurabiyeB = [kur.b[0], 0, 0, BIRAK]; Mo.kurabiyeK = kk || kur.kaydirma; };
  return S;
}
export function suKatmanKur(Mo, { telefon, kiyi }) {
  const { G, K } = Mo, su = suKur(G, { kalite: telefon ? 0.5 : 1, hiz: true, hava: true }), S = { su, programlar: su.programlar };
  const f = (x, z) => { const d = -kiyi(x, z); return d > 0 ? 0.35 + Math.min(9, d * 0.12) : d * 0.2; }; // V.kiyi: karada +, denizde -; dip haritadakiyle aynı eğimde
  su.kiyiAta(kiyiYap(G, f, [-900, -700, 900, 1100], telefon ? 256 : 512, { kutu: [-7600, -7600, 7600, 7600], fn: (x, z) => [f(x, z), -kiyi(x, z)] }));
  // delik denizin üstündeyken bükme geçişinin yer düzlemi deniz yüzeyidir (y=0 kalırsa ışın suya varmadan küpe düşüyordu)
  const yer = (k) => { const d = su.delikDurum([...k.delik.k, k.delik.R], k.T); if (d.s > 0) k.zeminY += (SU_Y - (0.04 + 0.75 * d.w) * d.R - k.zeminY) * Math.min(1, d.s * 1.5); if (k.egrilik > 0) k.zeminY -= k.egrilik * (14 * k.delik.R) ** 2; }; // yer eğriyken düzlem ufuktaki denizin altında kalsın
  S.katman = { golge(Mo, k, i) { if (!i) yer(k); }, kup(Mo, k, cm, mk) { su.kup({ kare: K, cm, mk, ek: Mo.uGok, gokKup: Mo.uGok.uGokKup }); }, su(Mo, k) { const X = Mo.H_.dokular; su.ciz({ kare: K, sahneKopya: X.kopya, derinlik: X.derK, gokKup: Mo.uGok.uGokKup, hedef: Mo.H_.ileri, ek: Mo.uGok, kordon: false }); } }; S.guncelle = (T) => su.guncelle(T); Mo.su = su; return S;
}
