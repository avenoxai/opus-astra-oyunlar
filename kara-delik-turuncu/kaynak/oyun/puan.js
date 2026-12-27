/* Eşya adları ve puanlar. Saf işlev, bağımlılık yok. */

const ADLAR = {
  masa_mermer: 'mermer masa', cay_tabagi: 'çay tabağı', bardak: 'çay bardağı', kasik: 'çay kaşığı', kup_seker: 'kesme şeker',
  simit: 'simit', caydanlik: 'çaydanlık', semaver: 'semaver', gozluk: 'gözlük', para: 'bozuk para', tesbih: 'tespih', zar: 'zar',
  masa_ahsap: 'ahşap masa', ortu: 'masa örtüsü', sekerlik: 'şekerlik', kahvalti_tabagi: 'kahvaltı tabağı',
  caydanlik_emaye: 'emaye çaydanlık', simit_isirik: 'ısırılmış simit', pecetelik: 'peçetelik', gazete: 'gazete', kolonya: 'kolonya',
  saksi: 'saksı', tuzluk: 'tuzluk', biberlik: 'biberlik', anahtar: 'anahtar', tavla: 'tavla', pul_acik: 'açık tavla pulu',
  pul_koyu: 'koyu tavla pulu', sandalye_ceviz: 'ceviz sandalye', sandalye_bal: 'bal rengi sandalye', semsiye: 'şemsiye',
  duvar: 'duvar', rihtim: 'rıhtım', baba: 'iskele babası', bufe: 'büfe', kara_tahta: 'kara tahta', damacana: 'damacana', kasa: 'kasa',
  supurge_kova: 'süpürge ve kova', saksi_dizisi: 'saksı dizisi', bank: 'bank', cop_kovasi: 'çöp kovası', fener: 'fener',
  simit_arabasi: 'simit arabası', bisiklet: 'bisiklet', kursu: 'kürsü', tepsi_askili: 'askılı tepsi', direk: 'direk',
  ip_lamba: 'ampul dizisi', taksi: 'taksi', araba_kucuk: 'küçük araba', tramvay: 'nostaljik tramvay', minibus: 'minibüs',
  araba_station: 'steyşın araba', el_arabasi: 'el arabası', parke_1x: 'parke taşı', rogar_kapagi: 'rögar kapağı',
  manav: 'manav tezgâhı', cicekci: 'çiçekçi tezgâhı', balikci: 'balıkçı tezgâhı', saksilar: 'saksılar',
  posta_kutusu: 'posta kutusu', cop_konteyneri: 'çöp konteyneri', scooter: 'skuter', scooter_krem: 'krem rengi skuter',
  trafik_levhasi: 'trafik levhası', elektrik_diregi: 'elektrik direği', sokak_lambasi: 'sokak lambası',
  mantar_bariyer: 'mantar bariyer', parke_3x: 'parke öbeği', bina: 'apartman', iskele_bina: 'iskele binası',
  kestane_arabasi: 'kestane arabası', direk_saat: 'sokak saati', masa_kare: 'kare masa', masa_mermer_bahce: 'mermer bahçe masası',
  cesme: 'çeşme', agac_genc: 'genç ağaç', bank_b: 'bank', kayik: 'kayık', ag_yigini: 'ağ yığını', balik_kasasi: 'balık kasası',
  varil: 'varil', halat_kangali: 'halat kangalı', iskele_babasi: 'iskele babası', bayrak_diregi: 'bayrak direği',
  insaat_iskelesi: 'inşaat iskelesi', kum_yigini: 'kum yığını', palet_torba: 'torbalı palet', konteyner: 'konteyner',
  kamyon: 'kamyon', otobus_duragi: 'otobüs durağı', cim_ada: 'çim ada', bufe_b: 'büfe', vapur: 'vapur', motor: 'yolcu motoru',
  balikci_teknesi: 'balıkçı teknesi', kayik_turkuaz: 'turkuaz kayık', kayik_beyaz: 'beyaz kayık', samandira: 'şamandıra',
  duba: 'duba', kule: 'Galata Kulesi', 'köprü': 'Boğaz Köprüsü',
  kedi: 'kedi', 'güvercin': 'güvercin', guvercin: 'güvercin', 'martı': 'martı', marti: 'martı',
};

/* meydandaki toplu eşyanın adı kayıtta yok: türü ve boyu söyler */
const BOYLU = { yaprak: [2.5, 'ağaç'], celik: [3, 'direk'], tas: [2, 'taş blok'], ahsap: [3, 'sundurma'] };
const GENEL = {
  cam: 'cam parça', tas: 'taş', celik: 'metal parça', ahsap: 'ahşap parça', seramik: 'seramik parça',
  kumas: 'kumaş parça', yaprak: 'yaprak', toprak: 'toprak', canli: 'canlı',
};

const SABIT = {
  tramvay: 1000, motor: 400, balikci_teknesi: 400, kayik: 150, kayik_turkuaz: 150, kayik_beyaz: 150,
  vapur: 5000, kule: 10000, 'köprü': 2500, semaver: 100, bina: 250,
};

const BUYUK = ['tramvay', 'vapur', 'kule', 'köprü'];

const bul = (s) => (typeof s === 'string' && Object.prototype.hasOwnProperty.call(ADLAR, s) ? s : null);

export const adi = (o) => {
  if (o.ay) return { ad: 'Ay', tur: o.tur, puan: 10000, buyuk: true };
  const anahtar = bul(o.ad) || bul(String(o.ad || '').replace(/(_?\d+)+$/, ''));
  if (o.bina >= 0 && !(anahtar && BUYUK.includes(anahtar))) return { ad: 'bina', tur: o.tur, puan: 5, buyuk: false };
  const ad = anahtar ? ADLAR[anahtar] : BOYLU[o.tur] && o.boy > BOYLU[o.tur][0] ? BOYLU[o.tur][1] : GENEL[o.tur] || 'eşya';
  /* büyük eşya daha çok kazandırır ama boyu kadar değil: bardak 10, sandalye 35, araba 100, ağaç 140. Asıl puan simgelerde. */
  const boyPuani = Math.min(250, Math.max(5, Math.round(2.2 * Math.pow((o.boy || 0) * 100, 0.62) / 5) * 5));
  return { ad, tur: o.tur, puan: SABIT[anahtar] || boyPuani, buyuk: BUYUK.includes(anahtar) };
};

export const bicim = (n) => String(Math.round(n) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
