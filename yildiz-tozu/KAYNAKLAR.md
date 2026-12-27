# Yıldız tozu

## Verilen film

`referans/film.mp4` sahne, kadraj ve hareket incelemesinde kullanıldı. Oyunda film karesi veya video bulunmuyor. Aşağıdaki dosyalar görevin beraberinde gelen `referans/tebesir/` dizininden. MIT lisansı ve telif bildirimi `referans/tebesir/LICENSE` içinde ve oyunun tek dosyasına gömülü.

- Sınıfın geometrisi ve ışığı için `varlik/sinif.bin`, `sinif_isik.bin` ve `sonda.bin`. Işık haritasını küçük belleğe sığdıran dönüşüm `gelistir/sinif/isik-kucult.mjs` içinde.
- Odanın malzemesi, ışığı, tahta ve ufuk için `src/cekirdek/{dunya,isik,glsl,motor,dil}.js`, `src/nesne/tahta/{cerceve,vurus,yuzey}.js`, `src/sahne/sinif.js` ve `src/sahne/sinif/{kure,doku,yukle,malzeme}.js`. El yazısı için `src/yazi/{egri,harfler,yazi}.js`.
- Boğaz, arazi, şehir aydınlatması, su, köprü, gökyüzü ve tekneler için `src/sahne/bogaz.js`, `src/sahne/bogaz/` altındaki yordamlar ve `src/sahne/gok.js` içindeki gürültü işlevleri.
- Tebeşirin gövdesi, gölgesi, tozu ve silginin davranışında `src/nesne/tebesir/` altındaki ilgili çizim yöntemlerinden yararlanıldı. Oyuncu hareketine yanıt veren malzeme, aşınmış uç, hacim, aydınlatma ve kırıntılar oyun için yazıldı.
- Kara delikte ışığın bükülmesi için `src/sahne/galaksi/{isin,doku}.js` ve `src/cekirdek/glsl.js`. Yörünge halkası ve ışık taneleri için aynı bölümün `disk.js` ve `tane.js` dosyaları uyarlandı.
- Tebeşir dokunuşları, sınıf, saat, geçişler, uzay ve zil için `varlik/ses/` içindeki `el`, `saat`, `yatak_bos`, `yatak_delik`, `yatak_suru`, `gecis_soru`, `gecis_arpa`, `gecis_donus`, `gecis_delik` ve `gecis_zil` seslerinden kesitler. Çarpma seslerini süzerken `ses/orkestra.py` içindeki çubuk katsayıları, dalga ve vapurda `ses/ortam.py` içindeki akustik özellikler kullanıldı.

## Kütüphaneler

| Ad | Sürüm | Lisans | Kullanım |
| --- | --- | --- | --- |
| three.js | 0.188.0 | MIT | Tek oyun bağımlılığı. Lisans metni HTML dosyasında. |
| esbuild | 0.28.2 | MIT | Kod ve kaynakları tek HTML dosyasında toplama. |
| Pillow | 13.0.0 | HPND | Üretilen resimleri kırpma, saydamlık ve sıkıştırma. |
| NumPy | 2.5.5 | BSD-3-Clause | Ton, eşik ve maske hesapları. |
| SciPy | 1.18.1 | BSD-3-Clause | Kıyı çizimindeki kapalı pencere bölgelerini bulma. |

Node.js ve Python betikleri geliştirme içindir. FFmpeg ses kırpma ve kayıt inceleme, ImageMagick kontrol karelerini boyutlandırma için kullanıldı. Bunlar oyuna paketlenmedi. Görüntü, ses ve girdi için tarayıcının WebGL 2, Canvas 2D, Web Audio ve Pointer Events arayüzleri kullanılıyor.

## Üretilen varlıklar

Bütün dış üretimler görevin verdiği `arac/uret.mjs` üzerinden yapıldı. Numaralar `uretim/` altındaki işlem dizinlerine karşılık gelir. Araç çıktıları proje için üretildi. Dışarıdan hazır çizim, model, doku, ses, oyun veya yazı tipi alınmadı.

| No | Varlık | Kullanım | Kredi |
| --- | --- | --- | ---: |
| 001 | Tebeşir kıyı çizimi | Tahta, pencere konumları ve tekne | 0,75 |
| 002 | Dört tebeşir bulutu | Kırpılmış üç parça | 0,75 |
| 003 | Hilal | İlk ışık evresi | 0,75 |
| 004 | Dört tebeşir yıldızı | Kaynak ve toplanan yıldız | 0,75 |
| 005 | Dolunay | Ay yüzeyi ve evreleri | 0,75 |
| 006 | Vapur düdüğü | Kıyı sesi | 2,90 |
| 007 | Derin balina çağrısı | Alt frekanslar | 3,80 |
| 008 | Rıhtım suyu | Dalga sesleri | 4,80 |
| 009 | Martı | Kıyı sesi | 2,40 |
| 010 | İnce balina çağrısı | Orta frekanslar | 3,30 |
| 011 | Koyu fırtına bulutu | Görünüm denemesi, oyuna konmadı | 0,75 |
| 012 | Kızıl şimşekli bulut | Çizgiden kayan tozu yutan engel | 0,75 |
| 013 | Gece göğü ve bulut denizi | Boğaz’dan yükselme | 0,75 |
| 014 | Savrulan tebeşir tozu | Sahne geçişinin dağılma maskesi | 0,75 |
| 015 | Mavi yıldız tülü | Balinanın arkasındaki gök | 0,75 |
| 016 | Uzak bulutsu | Gezegen, kara delik ve silginin açtığı gök | 0,75 |

Resim işleme betikleri `gelistir/isle.py`, `gelistir/pencere.py`, `gelistir/ayir.py` ve `gelistir/uzay-doku.py`. Ses kesitleri `gelistir/ses/duzenle.mjs` ile hazırlandı. Çizginin çarpışma yüzeyi, yıldızların hareketi, yazı katmanı, pencerelerdeki ışıklar, çizgiden doğan geçit ve parçacıklar oyun sırasında hesaplanıyor.

Balinanın biçimi, hareketi ve nefesi oyun için yazıldı. Gaz devinin yüzeyi, fırtınaları, halkaları ve buzlu kayaları matematiksel olarak hesaplanıyor. Kara deliğe çarpan taneciklerin ısısı, silginin açtığı pencere ve oyuncunun çizgilerinden kurulan takımyıldızlar da oyun sırasında çiziliyor.

Oyuncunun çizgisinden üretilen asma köprünün kulesi, tabliyesi, askı telleri ve lambaları `gelistir/oyna/kopru.js` içinde hesaplanıyor. Martıların gövdeleri, tüyleri, omuz, dirsek ve bilek hareketleri ile çizginin etrafında toplanan sürünün hareketi `gelistir/marti/` altında. Hazır model veya kaplama kullanılmadı.

Küçük balinanın gövdesi, gözü, yüzgeçleri ve nefesini `gelistir/yavru/` çiziyor. `gelistir/oyna/izle.js` aya varmış toz tanelerinden birinin yolunu saklayıp yavruyu bu yol boyunca yüzdürüyor. Vapur buharı, güverte ışıkları ve ışıktan bir dalganın 3B köprüyü dolaşması `gelistir/kiyi/` içinde. Finaldeki gök haritası `gelistir/oyna/defter.js` ve `gelistir/oyna/donus.js` ile oyuncunun vuruşlarından oluşturuluyor.

Silginin açtığı alan, kenarın savurduğu ışık ve balinaların oyuncuya verdiği karşılık `gelistir/oyna/pencere.js` içinde hesaplanıyor. Tebeşirin kırılma sesi aynı tahta kayıtlarından kesilmiş darbelerden oluşuyor.

Gece dersi için yedi yeni yol düzeni ve kısalan tebeşir göstergesi `gelistir/oyna/gece.js` ve `gelistir/oyna/parca.js` içinde. Sınıfın ay ışığı ve küre lambası, Boğaz’da iki ayın yakamozu, ışık sütunları, yıldızlı gökte kutup ışıkları, halkalı gezegenin gece renkleri ve hareketli kara delik oyun sırasında hesaplanıyor. Bunlar için yeni bir dış varlık alınmadı.

Kara deliğin içinden görünen sınıf, oyunun kendi kamerasından alınan görüntünün `gelistir/delik/mercek.js` ile bükülmüş hali. Son cümle için harflerin zamanları `gelistir/oyna/kalem.js` içinde işleniyor. Aynı hareket tebeşirin konumunu, temas sesini ve her çizginin tahtaya ne zaman yazılacağını belirliyor. Silgi takımyıldızların üzerinden geçerse aynı şekiller gökte mavi ışıkla beliriyor.

Boğaz’da tebeşir ucunun ve denize düşen tanelerin oluşturduğu dalgalar, yansımalar, köpük ve damlalar `gelistir/kiyi/temas.js` ve `gelistir/kiyi/su.js` içinde hesaplanıyor. Suyun temas sesi 008 numaralı rıhtım kaydından. Ayın dolma sesinin yönünü o anda taneciklerin ulaştığı ay belirliyor.

Silinen cümlenin ötesindeki gökte serbest çizim için yıldız kümeleri `gelistir/gok/taneler.js` içinde oyuncunun her dokunuşundan doğuyor. `gelistir/gok/defter.js` silinen noktaları ayırıyor ve kalan son vuruşta yavrunun izleyeceği mesafeyi hesaplıyor.

Boğaz’da ikinci çizgiden kalkan martıları ve kanat uçlarında dağılan tebeşir tozunu `gelistir/marti/kalkis.js` hesaplıyor. Sürünün sesi 009 numaralı martı kesiti, 008 numaralı su ve filmin tebeşir sesinden süzüldü. Geçitlerin iki yanında çizilen yolları `gelistir/gezegen/fosil.js` halkadan ayrılan iki kayanın yüzeyine işliyor.

Son iki bölümde oyuncunun ayı dolduran vuruşları, kendi uzunluklarına göre ışık tanelerine ayrılıp kara deliğin çevresinde dönüyor. Bu hareketi `gelistir/delik/hatira.js` hesaplıyor. Silinmiş tahtadan görünen imza da oyuncunun serbest çizimindeki aynı noktalardan oluşuyor.

Vuruşu tutup bükme işlemi `gelistir/oyna/buk.js` içinde. Çizgi boyunca uzaklık, deformasyonun nerede biteceğini belirliyor. Aynı yeni noktalar çarpışma ızgarası, gece dersinde kalan tebeşir ve bitiş tahtasındaki şekil için kullanılıyor. Kavrama sesi eldeki tebeşir ve cam tınısından.

Yavrunun gökte izlediği yolu ve kapı geçişlerini `gelistir/oyna/yoldas.js` ile `gelistir/oyna/izle.js` hesaplıyor. Kuyruğunda bıraktığı ışık `gelistir/yavru/iz.js` içinde. Sesinin kaynağı 010 numaralı çağrı. Göğe çizilen işareti büyük balinanın gövdesine aktaran doku `gelistir/balina/benek.js` ile oyunun içinde yapılıyor. İlk tahtadaki kişisel takımyıldız ve balinadaki işaret yalnız sayfa açıkken korunuyor.

İki dersteki yıldızların tamamı toplandığında birleşen iki renkli sürüyü `gelistir/gok/otuzalti.js` hesaplıyor. Göğe yeni bir iz bırakınca yıldızlar da oyuncunun çizgisinde yüzüyor.

Silginin geçtiği hücreleri `gelistir/oyna/pencere.js` sayıyor. Çizimin en boy oranını koruyarak sığacağı en büyük açık yeri buluyor. Göğe çizilen yıldızları aynı konuma geri getiren geçiş `gelistir/oyna/donus.js` ve `gelistir/gok/defter.js` içinde.

## Derleme ve sınama

Oynamak için yalnız `oyun/index.html` yeterli. Kaynaktan yeniden derlemek için proje dizininde `node gelistir/derle.mjs` çalıştırılır. Çıktı `deneme/index.html` olur. Oyun dosyası değiştirilmez.

`node gelistir/sonsoz.mjs --buk` masaüstü gösterisinin hareketlerini `deneme/dugum.json` dosyasına yazar. Sonuna `--dik` eklenince telefon hareketleri `deneme/dugum-dik.json` dosyasına yazılır. Bunlar görüntü içermez. Oyun, hareketleri alan aynı çizim ve parçacık koduyla çalışır.

`node gelistir/denetle.mjs` tek dosyayı, lisans metinlerini ve gösteri girdisini denetler. `npm run sina` çizgi, bükme, geri alma, silgi, ekran dönüşü ve iki dersin çözümlerini sınar. Son olarak gösteri hareketlerini beş farklı kare hızında parçacık hesabından geçirir. `node gelistir/sinama/gosteri.mjs --genis` ile aynı hareketler 24 ile 165 Hz arasında 21 farklı hızda sınanır. Gerçek görüntü ve kare süreleri için görevin verdiği robot kullanılır.
