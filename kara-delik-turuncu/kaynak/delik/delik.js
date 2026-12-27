// Kara delik geçişi: ışığı büker, birikim diskini ve foton halkasını çizer. Kullanım kaynak/deneme/delik.js içinde; oyunda sırayı kaynak/delik/mercek.js kurar.
import { GURULTU_FS, DELIK_FS, BIRIK_FS } from './delik.glsl.js';

// Hazır kalite düzeyleri
export const DELIK_KALITE = { yuksek: { adim: 56, diskAdim: 5, gurultu: 2048, aniso: 6 }, masaustu: { adim: 44, diskAdim: 4, gurultu: 2048, aniso: 4 }, telefon: { adim: 36, diskAdim: 3, gurultu: 1024, aniso: 2 } };

export function delikKur(G, { adim = 44, diskAdim = 4, gurultu = 2048, icYaricap = 2.9, disYaricap = 8.8, kalinlik = 0.045, aniso = 4, hiz = 1.5, etki = [4.5, 11], tanim = {} } = {}) {
  const { gl } = G;
  // gaz gürültüsü: açı x log-yarıçap, bir kez çizilir
  const gur = G.doku({ w: gurultu, h: gurultu >> 1, bicim: 'rgba8', sarma: 'tekrar', mip: true, aniso }), gH = G.hedef({ renkler: [gur] });
  const bos = G.doku({ w: 1, h: 1, bicim: 'rgba16f', filtre: 'en_yakin' });
  const Pg = G.program({ ad: 'delik-gurultu', fs: GURULTU_FS });
  const P = G.program({ ad: 'delik', fs: DELIK_FS, tanim: { ADIM: adim, DISK_ADIM: diskAdim, DISK_KOYU: '3.8', ARA_PX: '7.', ARA_ENCOK: adim > 40 ? 5 : 2, ...(globalThis.MERCEK_AYIKLA ? { AYIKLA: 1 } : {}), ...tanim } }), Pb = G.program({ ad: 'mercek-birik', fs: BIRIK_FS });
  let gurHazir = false;
  const gurYap = () => { const b = gl.isEnabled(gl.BLEND), d = gl.isEnabled(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); G.gecis(Pg, {}, gH); G.mipYap(gur); if (b) gl.enable(gl.BLEND); if (d) gl.enable(gl.DEPTH_TEST); gurHazir = true; };
  const bant = new Float32Array(12), renk = new Float32Array(4), md = new Float32Array(12), kil = new Float32Array(8), SIFIR = [0, 0, 0, 0], alan1 = (ad, o) => { const B = G.bloklar.Kare, y = B.yer[ad].o; for (let i = 0; i < 4; i++) md[o + i] = B.veri[y + i]; };
  const Q = {
    program: P, gurultu: gur, etki, disYaricap, icYaricap,
    bitti: () => P.bitti() && Pg.bitti() && Pb.bitti(),
    // sahne: HDR doku; derinlik: ters-Z (filtre:'yakin'); kup: mip'li HDR küp; kupUzak: küpün alfası 1/uzaklık (m) mı
    // bantlar: [{renk:[r,g,b], miktar}] en çok 3; diskRenk: doğrusal rgb; parlaklik: diskin HDR şiddeti; halka: foton halkası gücü
    // ez: bu geçişe özel değerler (iki delik varken): md delik+disk+diskI, disY disk dış yarıçapı (rs), uz/uzB/uzD/uzY arkadaki delik, kop, cin, hale, kil
    ciz(a) {
      if (a.ez) a = { ...a, ...a.ez }; const { sahne, kopya, derinlik, kup, kupUzak = false, kupCarpan = 1, zeminY = -1e6, bantlar = null, diskRenk = [1, 0.47, 0.15], parlaklik = 6, halka = 1, hedef, goz, pozlama = 1, alan = 1, odak = null } = a;
      if (!gurHazir) gurYap();
      bant.fill(0); if (bantlar) for (let i = 0; i < Math.min(3, bantlar.length); i++) if (bantlar[i]) { bant.set(bantlar[i].renk, i * 4); bant[i * 4 + 3] = bantlar[i].miktar * (a.bantK ?? 1); }
      renk.set(diskRenk); renk[3] = parlaklik; if (a.md) md.set(a.md); else { alan1('uDelik', 0); alan1('uDisk', 4); alan1('uDiskI', 8); } kil.fill(0); if (a.kil) kil.set(a.kil);
      G.gecis(P, { uMD: md, uSahne: sahne, uKopya: kopya || sahne, uGozD: goz, uPozD: pozlama, uDerinlik: derinlik, uGurultu: gur, uKup: kup, uBant: bant, uDiskRenk: renk, uDiskB: [icYaricap, a.disY || disYaricap, kalinlik, hiz], uKupB: [kup.w, kupUzak ? 1 : 0, kupCarpan, zeminY], uOdakD: odak || [1, 0, 0, 0], uEtki: [etki[0] * alan, etki[1] * alan, halka, a.disY && a.disY < disYaricap ? Math.log2(disYaricap / icYaricap) / Math.log2(a.disY / icYaricap) : 1],
        uHiz: a.hizD || bos, uUzak: a.uzD || bos, uUzakY: a.uzY || bos, uUzakZ: a.uzZ || bos, uUz: a.uz || SIFIR, uUzB: a.uzB || SIFIR, uKop: a.kop || SIFIR, uCin: a.cin || SIFIR, uHale: a.hale || SIFIR, uKil: kil }, hedef);
      return Q;
    },
    // bükülen görüntünün zamansal biriktirmesi (yalnız kutu içinde; dışı uHam'dan geçer)
    birik(o, hedef) { G.gecis(Pb, o, hedef); },
    sil() { G.sil(gur); gl.deleteFramebuffer(gH.f); gl.deleteProgram(P.p); gl.deleteProgram(Pg.p); gl.deleteProgram(Pb.p); },
  };
  return Q;
}
