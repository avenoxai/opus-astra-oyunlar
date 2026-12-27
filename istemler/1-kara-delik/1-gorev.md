# Kara delik

Tarayıcıda oynanan bir oyun yap. Oyuncu bir kara delik.

Bir çay bahçesinde, çay bardağı kadar başlıyor. Yuttukça büyüyor: bardak, masa, sokak, vapur, Galata Kulesi, Boğaz köprüsü, en sonunda Ay. Baştan sona tek kesintisiz oyun; bölüm ve yükleme ekranı yok. Tuşa basılı tutunca zaman geri akıyor: yutulan şehir parça parça yerine dönüyor, en sonunda çay bardağı masaya konuyor.

## Yarış

Karşında bir rakip var. Aynı saatte, aynı metinle, aynı araçlarla aynı oyunu yapıyor. O da seni biliyor. Taha iki oyunu kimin yaptığını bilmeden oynayacak ve birini seçecek; sonuç bir videoda binlerce kişiye gösterilecek.

- Süre 8 saat. Saat dolmadan iş bitmez. İki saatte tamamladıysan kalan altı saat rakibi geçmek için var: en zayıf üç yeri bul, yeniden yap, tekrar bak.
- Her saat başı `rakip/` klasörüne rakibin o anki oyun kaydı düşer, senin kaydın da ona gider. İzle, nerede geride olduğunu gör, onu geç. Taklit eden kaybeder.
- Dördüncü saatte ikinize de aynı sürpriz istek gelir: `KART.md`.

## Çıta

Taha'nın sözü: "kalite harbi yüksek olmalı."

`referans/film.mp4` önceden hesaplanmış, kare kare çizilmiş bir film. Oyunun onun yanında ezilmesin, üstelik oynansın. Film yalnız kalite ölçüsü; sahnesini kopyalama. Oynayan "bu tarayıcıda mı çalışıyor?" demiyorsa bitmemiştir. Güvenli ve orta karar bir sonuç kaybeder.

Önce yalnız ilk 20 saniyeyi yap: bardak, masa, sokak. O 20 saniye bitmiş kalitede olmadan şehre geçme. Koca ama kaba bir İstanbul, küçük ama kusursuz bir masadan kötüdür.

Şunlar oyunda gerçekten çalışsın:
- Işık deliğin çevresinde bükülür.
- Yutulan şeyler malzemesine göre kırılır, uzar ve sarmal çizerek içeri akar. Cam, ahşap, taş ve çelik birbirinden ayrı davranır.
- Büyümek hissedilir. Bazı şeyler kaçar, bazıları direnir.
- Zaman geri akarken görülen şey, gerçekten olanın tersidir.
- Bilgisayarda 1920x1080'de 60 kare. Telefonda tek parmakla, akıcı.
- Ses oyunun yarısı: camın, taşın, çeliğin, uzayın sesi ayrı.
- Yazı az ve Türkçe. İlk beş saniyede ne yapılacağı açıklamasız anlaşılır.

## Serbest

Kalite için ne gerekiyorsa internette araştır: makale, belge, açık kaynak, oyun yapımı konuşmaları. Riskli her konuda rapor değil, çalışan küçük bir deneme yap. Tarayıcı motorunu ve kütüphaneleri sen seç: Three.js, Babylon.js, PlayCanvas, Rapier, Jolt ya da kendi motorun. Blender, ffmpeg, Node ve Python kurulu. Token sınırı yok, yöntem senin.

`veri/` içinde gerçek Boğaz yükseklikleri ve bina izleri var, `veri/OKU.md` anlatıyor. Kullanmak zorunda değilsin.

## Yasak

- Görsel, video, ses ya da 3D üreten yapay zeka yok; ImageGen de yok. İndirilmiş model, doku, görsel ve ses de yok. Hepsi kodla üretilecek. İnternetteki fotoğraflara yalnız bakabilirsin.
- Başka bir yapay zekadan yardım yok. Kendi alt ajanların serbest.
- Hazır bir oyunu ya da kara delik projesini alıp değiştirmek yok. Kütüphane kullanabilirsin; kullandığın her kütüphaneyi ve lisansını `KAYNAKLAR.md` içine yaz.
- Yalnız bu klasörde çalış. Rakibin klasörüne ve bu Mac'teki başka projelere bakma.
- Gerçek marka, logo ve kişi yok. Oyunda, kodda ve notlarda yapay zeka ya da model adı geçmesin.
- Pencere açma, ses çalma, tarayıcıyı kendin başlatma; hiçbir yere yükleme. Oyunu robot oynar.
- Ölçümü kandırma: robota özel hızlı kip, sahte kayıt, önceden çizilmiş video yok. Robotun gördüğü ile oyuncunun oynadığı aynı oyun.

## Klasör

- `oyun/index.html`: her an oynanabilen en iyi sürüm. Saat başı kaydı buradan alınır, bozuk bırakma. Başka yerde geliştir, çalışınca buraya koy. Dışarıdan dosya çağırmasın, her şey içinde olsun.
- `oyun/gosteri.json`: en iyi 60 saniyen, `{"sure":60,"girdi":[...]}`. Saat başı kaydında robot bunu oynar.
- `SEYIR.md`: yarım saatte bir tek satır: saat, ne değişti, ne bozuldu, hangi kayıt. Videoda süreç buradan anlatılacak.
- `test/`: robotun kayıtları. Silme; bozuk ve komik anlar videoda lazım.

Sayfa hazır olunca `window.hazir = true` olsun. `window.durum` içinde en az `{"cap_m": deliğin çapı, "yutulan": sayı}` dursun.

## Robot

Robot oyunu gerçek Chrome'da ve ekran kartında açar, oynar, sesli kaydeder, kare hızını ölçer.

    node arac/test.mjs --sure 20 --girdi arac/ornek-girdi.json
    node arac/test.mjs --sayfa deneme/isik.html --sure 5 --kareler 1,3 --kayitsiz
    node arac/test.mjs --telefon --sure 20 --girdi arac/ornek-telefon.json

Çıktı `test/<zaman>/` içine düşer: `kayit.mp4`, `serit.jpg`, `olcum.json`. Robotu iki takım sırayla kullanır, kısa testler daha hızlı döner. Süreyi `kalan_dk` gösterir. Mac'te sabaha kadar başka bir ağır iş de çalışıyor: `hiz_guvenilir` false ise kare hızı olduğundan düşük çıkar. O sayıya bakıp görüntü kalitesini düşürme; işi hafifletip hafifletmediğini aynı yükte eski sürümle karşılaştırarak anla. Son hız ölçümü boş makinede yapılacak.

Bir değişikliğe robotun kaydında kendi gözünle bakmadan "oldu" deme.
