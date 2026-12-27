# Kullanılanlar

## Oyun oyun

| Oyun | Süre | Oyunun içindeki kütüphane | Oyun için üretilen | Kredi | Dosya |
|---|---|---|---|---|---|
| Mavi · Kara Delik | 8 saat | three.js (geometri hesabı) | yalnız başlangıç ve bitiş ekranı: 3 görsel | 62,25 | 2,7 MB |
| Turuncu · Kara Delik | 8 saat | Rapier (fizik), meshoptimizer, earcut | yalnız başlangıç ve bitiş ekranı: 4 görsel | 63 | 26,9 MB |
| Sarı · Yıldız Tozu | 4 saat | three.js | 11 görsel, 5 ses | 25,45 | 13,2 MB |
| Pembe · Tebeşir | 4 saat | three.js | 28 ses ve müzik | 143,17 | 28,1 MB |
| Dem | 4 saat | three.js (geometri hesabı) | hiçbir şey, hepsi kod | 0 | 1,9 MB |

Çizim motorları, gölgelendiriciler, şehir, deniz ve kara delik oyunlarındaki sesler modellerin yazdığı kod. Harita: OpenStreetMap ve Copernicus yükseklik verisi.

## Higgsfield'da kullanılan modeller

| Model | Nerede |
|---|---|
| Nano Banana 3 | Mavi ve turuncunun karakterleri ile arka planları, sarının Ay'ı, yıldızları, gökleri |
| Mirelo Text to SFX 2 | Sarının vapur, balina, martı sesleri; pembenin tebeşir, yağmur, silgi, gök gürültüsü sesleri |
| ElevenLabs Music 2.5 | Pembenin müzikleri |
| Seedance 2.6 Flash | Beş fragmanın ucuz denemeleri, 20 saniye, 30 kredi |
| Seedance 2.6 | Beş fragmanın son hali, 1080p, 20 saniye, 320 kredi |
| Muse Video 2 | Mavi ve turuncunun kendi çektiği ilk fragmanlar (filmde yalnız kısa deneme parçaları var) |

Beş yeni fragman toplam 2.200 kredi: 20 ucuz deneme (600) ve 5 son sürüm (1.600). Tablodaki krediler oyunların kendisi; mavi ve turuncuda bu, oyun bittikten sonra istenen ekran görselleri ve takımların kendi çektiği ilk fragmanlar.

## Yapım araçları

- Fragman taslağı: Higgsfield Motion Guide, C++ ile yazılmış gri film paketi (MIT lisanslı).
- Yapım: esbuild, Node.js, Python, FFmpeg.
- Deneme: oyunu gerçek Chrome'da oynayıp kaydeden bir robot. Takımlar kendi oyununu onun kaydından izledi.
- Yayın: Higgsfield'ın oyun yayınlama aracı.
