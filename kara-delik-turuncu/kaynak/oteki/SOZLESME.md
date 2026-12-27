# İkinci delik: ortak sözleşme (KART.md)

İstek (kelimesi kelimesine): "Boğaz'ın karşı yakasında ikinci bir kara delik belirsin. O da yutsun, o da büyüsün, şehri seninle paylaşsın. İkiniz yeterince büyüyünce birbirinizin çevresinde dönmeye başlayın, hızlanın, çarpışıp birleşin. Birleşme anı bütün şehirden dalga gibi geçsin. Zamanı geri sarma bunun için de çalışsın. Var olan hiçbir şey bozulmasın, akıcılık düşmesin."

## Akış (oyun saati T; gösterideki yaklaşık yeri)
1. DOĞUM (T≈26, çap ~66 m, Galata Kulesi biter bitmez, akşam): karşı kıyıda (Üsküdar) mavi-ak bir yıldız gibi açılır. Bizim disk turuncu, onunki BUZ MAVİSİ. Geri sararken renkler yer değiştirir (bizimki mavi, onunki turuncu).
2. PAYLAŞMA (26-34): o da kıyıda binaları söküp yutar, zeminde iz bırakır, büyür (bizim çapımızın önce %15'i, sonra ~%86'sı); biz köprüye giderken sağımızda koşut ilerler.
3. YAKLAŞMA (T0, köprüden hemen sonra, çap ~280 m, gece; ~1,6 sn): ikisi Boğaz'ın ortasına çekilir, yan kamera ikisini de alır.
4. SARMAL (~4,2 sn, 2,6 tur): gerçek kütleçekim dalgası çizelgesi. tau=(tB-T)/Ds; ara uzaklık a=a0·tau^(1/4), açısal hız om=om0·tau^(-3/8). a0≈1100 m, R'ler ~140->250 m. İki yakadan binalar, ışıklar, su yukarı sökülüp aralarına akar.
5. BİRLEŞME (tB): kısa ak parlama, tek delik R≈0,95·(R1+R2)≈465 m (çap ~930 m); çınlama: yarıçap ve disk sönümlenerek titreşir (~1,2 sn).
6. DALGA (tB..tB+5): cephe ~1500 m/sn ile bütün şehirden geçer: yer, deniz, binalar kabarıp iner; ışıklar cephede patlar, arkasında bir an kararıp titreyerek geri gelir.
7. AY olayı tB+2,4'te başlar (var olan ayEk). Sonra karanlık, geri sarma: dalga içine toplanır, delik ikiye ayrılır, sarmal açılır, Üsküdar yerine döner, mavi yıldız söner.

## Zaman kuralı
Her şey f(T, kayıt). Geri sarma aynı işlevleri T geri akarken çağırır. Kareden kareye biriken durum yok (varsa T'den yeniden kurulabilmeli).

## Ortak blok alanları (kaynak/cekirdek/kare.js, `#include <Kare>`; hepsi eklendi, her kare dolduruluyor)
- `uDelik2` xyz merkez, w R (0: ikinci delik yok). `uDelik2E` önceki kare. Birleşmeden sonra uDelik ile AYNI değer (ona yakalanmış, hâlâ uçan parçalar birleşik deliğe akar).
- `uDisk2` xyz eksen, w güç. `uDisk2I` rgb çevreye verdiği ışık (uDiskI ile aynı birim), w beslenme parlaması.
- `uCift` xyz ortak merkez, w sarmal ağırlığı 0..1 (yaklaşırken 0->1, birleşmeden sonra ~1 sn'de 0). `uCift2` x ara uzaklık (m), y açı (rad; 1. delikten 2.'ye, xz düzleminde atan2(dz,dx)), z açısal hız (rad/sn), w birleşmeye kalan süre (sn; birleşince eksi; olay yoksa 1e9).
- `uDalga` xy dalga merkezi (dünya x,z), z cephe yarıçapı (m; eksi: dalga yok), w tepe yüksekliği (m). `uDalga2` x dalga boyu (m), y ışık patlaması gücü, z birleşmeden beri süre (sn), w cephe hızı.
- GLSL parçası `dalga`: `vec3 dalgaHal(vec2 xz)` -> x yer yükselmesi (m), y cephe parıltısı 0..1, z cephe geçtikten beri süre (sn, önündeyken eksi). `yerEgri(p)` bunu zaten y'ye ekliyor (yerEgri kullanan her katman kendiliğinden kabarır).

## JS tarafı
- `Mo.oteki` = otekiEk nesnesi. `Mo.oteki.hal(T)` saf işlev, her T için: `{ var, dog, faz, k:[x,y,z], R, hiz:[..], t, tb, w, a, fi, om, m:[x,y,z], dalga:{ yas, m, ro, genlik, en, hiz, isik } }`.
  - `faz` 0 yok, 1 geziyor, 2 yaklaşma+sarmal, 3 birleşti. `dog` doğumdan beri sn (-1: yok). `t` olay başından beri, `tb` = T - tB (birleşmeden önce eksi).
- `k.oteki` (Mo.ciz'e verilen kare bilgisi): aynı hal + `eksen2`, `renk2` (disk rengi, geri sarmada değişir), `guc2`, `cinla` (çınlama 0..1).
- Bina yutulması: `sehir.yut.adim(D, T, 1, geri, true)` ikinci delik adına yutar; gölgelendirici kaydın bayrağından uDelik/uDelik2 seçer. Zemin izi: `I.ekle2`.

## Dosya sahipliği (başkasının dosyasına dokunma; gerekiyorsa raporda istek satırı yaz)
- lider: oyun/otekiEk.js, oyun/ana.js, oyun/arayuz.js, oyun/sehirYut.js, oyun/ayEk.js, zemin/iz.js, cekirdek/kare.js, cekirdek/motor.js (10. adım dışında)
- mercek: delik/*, cekirdek/motor.js yalnız "10) kara delik" adımı ve hedef dokuları, cekirdek/isik.js (ikinci disk ışığı)
- dalga: sehir/harita.js, sehir/isiklar.js, sehir/duman.js, su/*, oyun/sehirKatman.js (yalnız GLSL dizgileri), esya/kopru/glsl.js
- gaz: oteki/gaz.js (yeni; sarmal kollar, parlama, sökülen kıyı)
- ses: ses/*, oyun/sesOlay.js

## Araçlar
- Derleme: `node kaynak/derle.mjs kaynak/oyun/ana.js deneme/<adın>1.html`. Kuru koşu (JS+GLSL hatası, saniyeler): `node kaynak/arac/kuru.mjs deneme/<adın>1.html --saniye 45 --her 2 --girdi deneme/yokla/gos38.json`; `--degerlendir "js"` sonda ifade yazdırır; `--kadraj .25` deliğin ekrandaki yerini yazar.
- Robot kaydı (tek gerçek görüntü): `node arac/test.mjs --sayfa deneme/<adın>1.html --sure 48 --girdi deneme/yokla/gos38.json --ad <adın>` (ortak kuyruk, 1-10 dk; aynı anda en çok 1 iş). ZAMAN KAZAN: `window.ATLA=<sn>` denemesi: `kaynak/deneme/atla.js` sayfası oyunu gösteri girdisiyle o ana kadar hızla ileri sarıp oradan canlı oynatır; böylece 36. saniyedeki sahne 5 saniyelik kayıtla görülür (kullanımı dosyanın başında).
- Tek satırlık JS/GLSL içinde satır ortasına `//` yorum koyma, `/* */` kullan. Dosya silme, ps/pkill, git, tarayıcı, yükleme yok. Kodda ve notlarda görev metninin yasakladığı adlar geçmez.
