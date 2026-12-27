// Meydan ve kıyı eşya kümesi: URET[ad]() -> Esya
import { bitir } from './ortak.mjs';
const adlar = ['agac_genc', 'agac_uzak', 'agac_izgara', 'kestane_arabasi', 'kayik', 'ag_yigini', 'varil', 'balik_kasasi', 'bayrak_diregi', 'iskele_babasi', 'halat_kangali', 'cesme', 'direk_saat', 'otobus_duragi', 'ahsap_iskele', 'kum_yigini', 'insaat_iskelesi', 'konteyner', 'otobus', 'kamyon', 'vinc', 'doseme_1', 'doseme_2', 'cim_ada', 'palet_torba'];
const M = Object.fromEntries(await Promise.all(adlar.map(async a => [a, await import('./' + a.replace(/_\d$/, '') + '.mjs')])));
export const URET = Object.fromEntries(adlar.map(a => [a, () => bitir({ ...M[a].uret(/_\d$/.test(a) ? +a.slice(-1) : undefined), ad: a }, BUTCE[a])]));
export const uretBir = (ad) => URET[ad]();
// LOD0 üçgen bütçesi: paket küçük kalsın
export const BUTCE = { agac_genc: 17000, agac_uzak: 6500, agac_izgara: 4200, kestane_arabasi: 11000, kayik: 13000, ag_yigini: 11000, varil: 2400, balik_kasasi: 3200, bayrak_diregi: 2800, iskele_babasi: 4000, halat_kangali: 4200, cesme: 20000, direk_saat: 9000, otobus_duragi: 7000, ahsap_iskele: 7000, kum_yigini: 5000, insaat_iskelesi: 5500, konteyner: 6000, otobus: 11000, kamyon: 7500, vinc: 8000, doseme_1: 1200, doseme_2: 1200, cim_ada: 7000, palet_torba: 6000 };
