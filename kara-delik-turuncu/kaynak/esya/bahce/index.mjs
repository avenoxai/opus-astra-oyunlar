// Bahçe eşyaları: uretHepsi() -> [{ad, parcalar, kutle, carpisma, ...}]
import * as M from './mobilya.mjs'; import * as B from './yapilar.mjs'; import * as U from './ufak.mjs'; import { isikIpleri } from './yerlesim.mjs';
export const URET = {
  sandalye_ceviz: () => M.sandalye('ceviz'), sandalye_bal: () => M.sandalye('bal'), kursu: M.kursu, masa_kare: M.masaKare, masa_mermer_bahce: M.masaMermer, bank: M.bank, semsiye: M.semsiye,
  semaver: B.semaver, bufe: B.bufe, tepsi_askili: B.tepsi, simit_arabasi: B.simitArabasi, fener: B.fener, duvar_1: () => B.duvar(1), duvar_2: () => B.duvar(2), rihtim_1: () => B.rihtim(1), rihtim_2: () => B.rihtim(2), baba: B.baba,
  cop_kovasi: U.copKovasi, saksi_dizisi: U.saksilar, kara_tahta: U.karaTahta, bisiklet: U.bisiklet, damacana: U.damacana, kasa: U.kasa, supurge_kova: U.supurge, direk: U.direk,
  ...Object.fromEntries(isikIpleri.map((s, i) => ['ip_lamba_' + (i + 1), () => B.ipLamba(s.a, s.b, s.sarkma, s.adet, i + 1, 'ip_lamba_' + (i + 1))])),
};
export * from './canlilar.mjs'; export * as yerlesim from './yerlesim.mjs';
export const uret = (ad) => URET[ad]();
export const uretBir = uret; // paketleyici tek tek ister
export const uretHepsi = () => Object.keys(URET).map(uret);
// LOD0 dış üçgen bütçesi (paketle.mjs): kahramanlar ayrıntılı, ekranda küçük kalan az
export const BUTCE = { sandalye_ceviz: 16000, sandalye_bal: 16000, kursu: 9500, masa_kare: 9000, masa_mermer_bahce: 12000, bank: 10000, semsiye: 13500, semaver: 16000, bufe: 51500, tepsi_askili: 11000, simit_arabasi: 43000, fener: 10000, duvar_1: 12000, duvar_2: 12000, rihtim_1: 9500, rihtim_2: 9500, baba: 6000, cop_kovasi: 7000, saksi_dizisi: 24500, kara_tahta: 8000, bisiklet: 20000, damacana: 5500, kasa: 6000, supurge_kova: 7500, direk: 4500, ip_lamba_1: 6000, ip_lamba_2: 6000, ip_lamba_3: 9000 };
