# Tebeşir: oyun

`referans/film.mp4`, X'te 5,1 milyon kez izlenen üç dakikalık bir film. Sıradan bir sınıfta tebeşir kendi kendine yazmaya başlıyor, çizgisi pencereden sokağa ve denize, tozu galaksiye varıyor. Sonunda sessiz sınıftayız, tahtada tek cümle: "Silgi hala sende."

Bunu tarayıcıda oynanan bir oyuna çevir.

Düğme eklenmiş film istemiyoruz. Filmi izleyen oyunu açınca "bunu ben mi yapıyorum?" demeli: tebeşir onun elinde, çizdiği şey dünyada gerçekten bir işe yarıyor, sonucu o belirliyor. Fikir, kurallar, bölümler ve zorluk senin. Filmin sahnelerini sırayla geçmek zorunda değilsin; daha iyi bir oyun için hikayeyi değiştir.

Filmden kalması gerekenler: tek nesne tebeşir, tebeşir el yazısı, sınıftan çok daha büyük bir yere açılan ölçek, sonda silginin oyuncuda olması.

## Yarış

Karşında bir rakip var. Aynı saatte, aynı metinle, aynı araçlar ve aynı krediyle aynı işi yapıyor. O da seni biliyor. Taha iki oyunu kimin yaptığını bilmeden oynayacak ve birini seçecek; sonuç binlerce kişinin izleyeceği bir videoda gösterilecek.

- Süre 4 saat. Saat dolmadan iş bitmez. Erken tamamladıysan kalan zaman rakibi geçmek için var: en zayıf üç yeri bul, yeniden yap, tekrar bak.
- Her saat başı `rakip/` klasörüne rakibin o anki oyun kaydı düşer, senin kaydın da ona gider. İzle, nerede geride olduğunu gör, onu geç. Taklit eden kaybeder.

## Çıta

Film oyunun yanında daha iyi durmasın, üstelik bu oynansın. Oynayan "bu tarayıcıda mı çalışıyor?" demiyorsa bitmemiştir. Güvenli ve orta karar bir sonuç kaybeder.

Önce yalnız ilk 30 saniyeyi yap: eline tebeşiri aldığın ve ilk çizgini çektiğin an. O an tek başına keyif vermeden büyütme. Koca ama kaba bir dünya, küçük ama kusursuz bir tahtadan kötüdür.

Şunlar gerçekten çalışsın:
- İlk beş saniyede ne yapılacağı açıklamasız anlaşılır. İlk dakikada insanı şaşırtan bir şey olur.
- Çizgi oyuncunun çizdiği çizgidir; hazır bir animasyonu tetiklemez.
- Baştan sona oynanan, başı ve sonu olan bir oyun: başlangıç ekranı, kaybetme ya da kazanma, yeniden oynama isteği veren bir sonuç.
- Bilgisayarda 1920x1080'de 60 kare. Telefonda tek parmakla, akıcı.
- Ses oyunun yarısı: tebeşirin, tahtanın, sınıfın sesi.
- Yazı az, Türkçe ve doğru. Şapkalı a ve uzun tire yok.

## Elindekiler

- `referans/tebesir/`: filmin bütün kaynak kodu (Three.js, sınıfın modeli, ışık haritası, el yazısı, sesler). İstediğini al, değiştir, at. Hiç kullanmadan sıfırdan da yapabilirsin.
- **1.500 Higgsfield kredisi.** Görsel, doku, 3D model, hareket, ses, müzik, video üretebilirsin; neye harcayacağın sana kalmış, hiç harcamamak da serbest. Nasıl kullanıldığı ve fiyatlar `arac/URETIM.md` içinde. Üretilen şey oyuna girmek zorunda değil; oyunu daha iyi yapmıyorsa koyma.
- İnternette araştırma, Three.js ya da başka bir motor, Blender, ffmpeg, Node, Python. Token sınırı yok, yöntem senin. Riskli her konuda rapor değil, çalışan küçük bir deneme yap.

## Yasak

- Üretim yalnız `arac/uret.mjs` ile. Başka bir üretim aracı, ImageGen ya da başka bir yapay zekadan yardım yok. Kendi alt ajanların serbest.
- İnternetten indirilmiş hazır model, doku, görsel, ses ve hazır oyun yok. Kütüphane kullanabilirsin; kullandığın her kütüphaneyi, lisansını ve ürettiğin her varlığı `KAYNAKLAR.md` içine yaz.
- Yalnız bu klasörde çalış. Rakibin klasörüne ve bu Mac'teki başka projelere bakma.
- Gerçek marka, logo ve kişi yok. Oyunda, kodda ve notlarda yapay zeka modeli ya da şirket adı geçmesin.
- Pencere açma, ses çalma, tarayıcıyı kendin başlatma; hiçbir yere yayınlama. Oyunu robot oynar.
- Ölçümü kandırma: robota özel hızlı kip, sahte kayıt, oynanış diye önceden çekilmiş video yok. Robotun gördüğü ile oyuncunun oynadığı aynı oyun.

## Klasör

- `oyun/index.html`: her an oynanabilen en iyi sürüm. Saat başı kaydı buradan alınır, bozuk bırakma. Başka yerde geliştir, çalışınca buraya koy. Tek dosya, internetsiz çift tıkla açılır, her şey içinde, en çok 60 MB.
- `oyun/gosteri.json`: en iyi 75 saniyen, `{"sure":75,"girdi":[...]}`. Saat başı kaydında robot bunu oynar. Oyunun en güzel anları görünsün.
- `SEYIR.md`: yarım saatte bir tek satır: saat, ne değişti, ne bozuldu, hangi kayıt, kaç kredi. Videoda süreç buradan anlatılacak.
- `test/`: robotun kayıtları. Silme; bozuk ve komik anlar videoda lazım.

Sayfa hazır olunca `window.hazir = true` olsun. `window.durum` içinde oyunun nerede olduğunu anlatan birkaç alan dursun.

## Robot

Robot oyunu gerçek Chrome'da ve ekran kartında açar, oynar, sesli kaydeder, kare hızını ölçer.

    node arac/test.mjs --sure 20 --girdi arac/ornek-girdi.json
    node arac/test.mjs --sayfa deneme/cizgi.html --sure 5 --kareler 1,3 --kayitsiz
    node arac/test.mjs --telefon --sure 20 --girdi arac/ornek-telefon.json

Girdi, saniyesi yazılı hareketlerdir: `fare` ve `dokun` 0 ile 1 arasında ekran yeri, `basili` fare tuşu, `bas` ve `birak` klavye. Bir çizgi çekmek için art arda çok sayıda `fare` noktası ver.

Çıktı `test/<zaman>/` içine düşer: `kayit.mp4`, `serit.jpg`, `olcum.json`. Robotu iki takım sırayla kullanır, kısa testler daha hızlı döner. Süreyi `kalan_dk` gösterir. Mac'te başka ağır işler de çalışıyor: `hiz_guvenilir` false ise kare hızı olduğundan düşük çıkar; o sayıya bakıp görüntü kalitesini düşürme.

Bir değişikliğe robotun kaydında kendi gözünle bakmadan "oldu" deme.
