// Malzeme listesi. Sıra = doku dizisindeki katman. boy: bir döşemenin metre karşılığı.
// puruz/metal: dokunun ortalaması; doku kanalı bunun çevresinde değişir.
export const MALZEME = [
  { ad: 'duz', boy: 0.5, puruz: 0.45, metal: 0 },              // düz boya, emaye; çok hafif leke
  { ad: 'porselen', boy: 0.25, puruz: 0.12, metal: 0 },        // sırlı seramik
  { ad: 'celik_parlak', boy: 0.2, puruz: 0.12, metal: 1 },     // paslanmaz çay kaşığı; ince çizikler
  { ad: 'celik_firca', boy: 0.4, puruz: 0.32, metal: 1 },
  { ad: 'demir_dokum', boy: 0.6, puruz: 0.55, metal: 0 },    // boyalı döküm demir, kenarı aşınmış
  { ad: 'pirinc', boy: 0.4, puruz: 0.25, metal: 1 },           // semaver
  { ad: 'bakir', boy: 0.4, puruz: 0.3, metal: 1 },             // dövme bakır
  { ad: 'ahsap_cilali', boy: 0.6, puruz: 0.32, metal: 0 },     // cilalı kayın/ceviz, damar U boyunca
  { ad: 'ahsap_ham', boy: 1.2, puruz: 0.75, metal: 0 },        // yıpranmış tahta, damar U boyunca
  { ad: 'ahsap_boyali', boy: 1.2, puruz: 0.55, metal: 0 },     // boyası kavlamış tahta
  { ad: 'mermer', boy: 0.8, puruz: 0.16, metal: 0 },           // beyaz-gri damarlı mermer, hafif çizik
  { ad: 'tas_kesme', boy: 2.4, puruz: 0.8, metal: 0 },         // kesme küfeki taşı, derzli
  { ad: 'tas_moloz', boy: 3.0, puruz: 0.88, metal: 0 },        // Galata Kulesi örgüsü: kaba sıralı moloz
  { ad: 'arnavut', boy: 2.0, puruz: 0.62, metal: 0 },          // Arnavut kaldırımı, granit
  { ad: 'asfalt', boy: 2.0, puruz: 0.85, metal: 0 },
  { ad: 'beton', boy: 2.5, puruz: 0.82, metal: 0 },
  { ad: 'tugla', boy: 1.2, puruz: 0.85, metal: 0 },
  { ad: 'siva', boy: 4.0, puruz: 0.86, metal: 0 },             // boyalı sıva, akıntı lekeli
  { ad: 'siva_eski', boy: 4.0, puruz: 0.9, metal: 0 },         // dökülmüş sıva, altı tuğla
  { ad: 'kiremit', boy: 2.0, puruz: 0.8, metal: 0 },           // alaturka kiremit
  { ad: 'potikare', boy: 0.2, puruz: 0.8, metal: 0 },          // kareli örtü (renk çarpanı koyu kareyi boyar)
  { ad: 'kumas', boy: 0.15, puruz: 0.88, metal: 0 },            // branda, tente, bayrak dokuması
  { ad: 'hasir', boy: 0.3, puruz: 0.7, metal: 0 },             // hasır iskemle oturağı
  { ad: 'kabuk', boy: 1.2, puruz: 0.85, metal: 0 },            // çınar kabuğu, pul pul kamuflaj
  { ad: 'toprak', boy: 2.5, puruz: 0.95, metal: 0 },           // sıkışmış toprak, ince çakıl
  { ad: 'cimen', boy: 1.3, puruz: 0.9, metal: 0 },
  { ad: 'kursun', boy: 3.0, puruz: 0.5, metal: 0.6 },          // kubbe kurşunu, dikişli
  { ad: 'boya_metal', boy: 0.5, puruz: 0.22, metal: 0.1 },     // araba boyası
  { ad: 'lastik', boy: 0.4, puruz: 0.8, metal: 0 },
  { ad: 'simit', boy: 0.12, puruz: 0.55, metal: 0 },           // susamlı kabuk
  { ad: 'gazete', boy: 0.4, puruz: 0.9, metal: 0 },            // okunmayan sütunlar, gri kutular
  { ad: 'kaya', boy: 3.0, puruz: 0.92, metal: 0 },             // doğal kaya, kopmuş zemin
  { ad: 'ic_tas', boy: 1.0, puruz: 0.95, metal: 0 },           // kırık taşın içi
  { ad: 'ic_ahsap', boy: 0.4, puruz: 0.85, metal: 0 },         // kıymıklı ahşap içi, damar U boyunca
  { ad: 'pas', boy: 1.0, puruz: 0.85, metal: 0 },            // paslı saç
  { ad: 'gemi_boya', boy: 2.0, puruz: 0.4, metal: 0 },         // vapur boyası, perçin ve akıntı
];
export const MALZEME_NO = Object.fromEntries(MALZEME.map((m, i) => [m.ad, i]));
// Yutulma türleri (köşede tam sayı)
export const TUR = ['cam', 'ahsap', 'tas', 'celik', 'seramik', 'kumas', 'sivi', 'yaprak', 'toprak', 'canli'];
export const TUR_NO = Object.fromEntries(TUR.map((t, i) => [t, i]));
