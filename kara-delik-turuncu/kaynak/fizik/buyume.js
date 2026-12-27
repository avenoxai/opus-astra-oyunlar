// Büyüme ve his ayarları: hepsi bu dosyadan. R = görünen yarıçap (m).
export const BASLANGIC_R = 0.025;
// R'ye göre: k = besin çarpanı, hiz = azami hız (R/sn), g = yerçekimi (m/s², küçükken hafifçe yavaş: okunur olsun)
export const KADEME = [
  { ad: 'bardak', R: 0.025, k: 9, hiz: 7.2, g: 6.8 },
  { ad: 'tabak', R: 0.05, k: 4, hiz: 7.4, g: 7.6 },
  { ad: 'masa', R: 0.12, k: 5, hiz: 7.6, g: 9.0 },
  { ad: 'sandalye', R: 0.35, k: 8, hiz: 7.9, g: 9.8 },
  { ad: 'bahçe', R: 0.8, k: 16, hiz: 8.2, g: 9.8 },
  { ad: 'sokak', R: 2.2, k: 15, hiz: 7.8, g: 10.5 },
  { ad: 'mahalle', R: 8, k: 9, hiz: 7.4, g: 16 },
  { ad: 'kule', R: 30, k: 7, hiz: 7.2, g: 40 },
  { ad: 'köprü', R: 120, k: 8, hiz: 7, g: 130 },
  { ad: 'şehir', R: 600, k: 9, hiz: 7, g: 600 },
  { ad: 'gök', R: 5000, k: 9, hiz: 7, g: 5000 },
];
// Beklenen gidiş (oynanan saniye -> R). Geride kalan daha çok, önde giden daha az büyür; oyuncu sezmez.
export const GIDIS = [[0, 0.025], [2, 0.034], [4, 0.057], [6, 0.13], [7.2, 0.3], [8.6, 0.74], [10, 1.65], [11.7, 2.8], [13.3, 5.8], [14.9, 9.5], [16.6, 15.5], [18.3, 22], [20, 34], [21.7, 50], [23.4, 70], [25.2, 98], [27.2, 145], [29.4, 240], [31.6, 420], [34, 700], [37, 1300], [60, 5000]];
export const LASTIK = { enAz: 0.4, enCok: 5, guc: 1.6 };
export const EN_COK_ADIM = Math.log(1.7); // tek lokmada en çok bu kadar (ln R)
const enCokAdim = (R) => { const x = Math.log(R / 1.6) / Math.log(2.2); return EN_COK_ADIM * (1 - 0.42 * Math.exp(-x * x)); }; // sokakta sıçramadan büyür: ölçek kopmasın
export const YUTMA = {
  esik: 1.15,       // yutma boyu < esik * çap ise yutulur
  yaricap: 1.55,    // merkez uzaklığı < bu * R + pay: yakalandı
  yakin: 0.8,       // cismin en yakın noktası < bu * R: yakalandı
  hasarHizi: 1.9,  // sn^-1, tam eşikte
  hasarSon: 4,      // eşiğin bu katından büyükler hasar almaz, yalnız titrer
};
export const TUR = { // sürtünme, sekme, yutulma süresi çarpanı, dayanıklılık
  cam: { surt: 0.34, sek: 0.12, sure: 0.95, day: 0.6 }, seramik: { surt: 0.36, sek: 0.1, sure: 0.95, day: 0.7 }, ahsap: { surt: 0.48, sek: 0.18, sure: 1.1, day: 1 },
  tas: { surt: 0.55, sek: 0.05, sure: 1.2, day: 1.5 }, celik: { surt: 0.32, sek: 0.1, sure: 1.15, day: 1.7 }, kumas: { surt: 0.7, sek: 0, sure: 1, day: 0.6 }, canli: { surt: 0.6, sek: 0, sure: 0.9, day: 0.5 },
};
TUR.yaprak = { surt: 0.6, sek: 0, sure: 0.8, day: 0.3 }; TUR.toprak = { surt: 0.8, sek: 0, sure: 1, day: 0.6 }; TUR.sivi = TUR.toprak; TUR.kedi = TUR.kus = TUR.guvercin = TUR.marti = TUR.canli; TUR.metal = TUR.celik; TUR.mermer = TUR.tas; TUR.duz = TUR.ahsap;

const araLn = (T, x, al) => { // ln R'de doğrusal ara değer
  if (x <= T[0].R) return T[0][al];
  for (let i = 1; i < T.length; i++) if (x < T[i].R) { const a = T[i - 1], b = T[i], t = Math.log(x / a.R) / Math.log(b.R / a.R); return a[al] + (b[al] - a[al]) * t; }
  return T[T.length - 1][al];
};
export const azamiHiz = (R) => araLn(KADEME, R, 'hiz') * R;
export const yercekimi = (R) => araLn(KADEME, R, 'g');
export const kademeNo = (R) => { let n = 0; while (n < KADEME.length - 1 && R >= KADEME[n + 1].R) n++; return n; };
export function gidisR(t) { for (let i = 1; i < GIDIS.length; i++) if (t < GIDIS[i][0]) { const [a, A] = GIDIS[i - 1], [b, B] = GIDIS[i]; return A * Math.pow(B / A, (t - a) / (b - a)); } return GIDIS[GIDIS.length - 1][1]; }
// besin: kütlenin su hacmi ile zarf hacminin geometrik ortası (m³): içi boş sandalye de dolu taş da hakkını verir
export const besin = (e) => (e.carpan ?? 1) * Math.sqrt((e.kutle / 1200) * Math.max(0.12 * e.boy ** 3, e.hacim || 0));
// Bina lokması: küçükken doyurucu değil (yüzlercesi var), büyüdükçe her biri daha çok sayılır
export const binaCarpan = (R) => 0.07 * Math.min(60, Math.max(0.6, R / 8));
// Büyük delik yürürken toprağı ve denizi de yutar: saniyede ln R artışı
// Küçükken de söktüğü taş toprak biraz besler; geride kalan oyuncuda daha çok: kimse küçük kalıp takılmaz.
export const zeminLokma = (R, sure) => { const a = Math.min(1, Math.max(0, Math.log(R / 35) / 1.4)), fark = Math.log(gidisR(sure) / R), kucuk = R > 0.18 && fark > 0.25 ? (0.03 + 0.03 * Math.max(0, 1 - R / 3)) * Math.min(6, Math.exp(fark * 0.95)) : 0; return Math.max(kucuk * (1 - a), a * 0.2 * Math.min(2.6, Math.max(0.5, Math.exp(fark * 0.9)))); };
// 0..1: beklenen gidişin ne kadar gerisinde. Aç delik kendinden biraz büyüğünü de koparabilir.
export const aclik = (R, sure) => Math.min(1, Math.max(0, (Math.log(gidisR(sure) / R) - 0.3) / 1.3));
export function buyut(hedefR, e, sure) { // yeni hedef R
  const fark = Math.log(gidisR(sure) / hedefR), az = 0.22 + (LASTIK.enAz - 0.22) * Math.min(1, Math.max(0, Math.log(hedefR / 0.25) / 2.3)), las = Math.min(LASTIK.enCok, Math.max(az, Math.exp(fark * LASTIK.guc))); // masa başında hızlı oyuncuyu biraz tutar
  const V = 4.18879 * hedefR ** 3, d = Math.log(1 + besin(e) * araLn(KADEME, hedefR, 'k') * las / V) / 3;
  const ec = enCokAdim(hedefR); return hedefR * Math.exp(ec * (1 - Math.exp(-d / ec)));
}
