# Kaynaklar

Oyundaki bütün görüntü, model, doku, ses ve müzik bu klasördeki kodla üretiliyor. Dışarıdan ya da bir üretim aracından yeni hiçbir görsel, model, doku ve ses alınmadı.

## Nereden geldi

- **Dünya ve çizim motoru:** `kaynaklar/a` (Dem). Çizim motoru, gölgelendiriciler, şehir, tramvay, vapur, kule, köprü, Ay ve malzeme sesleri oradan kopyalandı (`kaynak/`). Açılıştaki tekir de oradaki `perde/tekir.webp`.
- **Yeni yazılanlar:** oyunun kuralları (`oyun.js`, `ayar.js`), sabit ölçekli kamera (`kamera.js`), girdi (`girdi.js`), sahne (`sahne.js`), yeni yemler (`av.js`, `av-model.js`, `yemek.js`), göstergeler ve paylaşma kartı (`gosterge.js`, `kart.js`), dünya üstü işaretler (`ustcizim.js`), oyunun ses ve müzik katmanı (`oyunses.js`, `sesbag.js`), sahte oyuncular ve ölçüm betikleri (`arac2/`).
- `kaynaklar/b` yalnız fikir için okundu (sahte belgeyle kuru çalıştırma yöntemi).

## Kütüphaneler

| Ad | Sürüm | Lisans | Nerede |
|---|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) | 0.179.1 | MIT, © 2010-2025 three.js authors | Oyunun içinde: geometri ve matris hesapları (çizim motoru değil) |
| [esbuild](https://github.com/evanw/esbuild) | 0.25.9 | MIT, © 2020 Evan Wallace | Yalnız yapım sırasında: tek HTML dosyasına toplama |

three.js lisans metninin tamamı `oyun/index.html` içinde, kodun başında duruyor.

## Veri

Harita verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik: Copernicus DEM, © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, COPERNICUS programı, Avrupa Birliği ve ESA.

Bina izleri ve yükselti `veri/` altındaki paketten hesaplanıyor (`kaynak/veri.mjs`). Kıyının küçük bir parçası oyun için düzleştirildi, yüksekliği bilinmeyen binaların katları çeşitlendirildi.

## Fizik

Kara deliğin ışığı bükmesi Schwarzschild alanındaki ışın yörüngelerinden hesaplanan tabloyla çiziliyor. Küçük kara deliğin daha hızlı buharlaşması gerçek (Hawking ışıması); oyundaki hızlar, zamanı geri sarma ve yankı oyun kuralıdır.

## Yalnız denetimde kullanılan araçlar

Node.js (MIT), FFmpeg (GPL, kayıtlardan kare ve ses ölçümü), glslc (Apache-2.0, gölgelendirici denetimi). Oyuna dahil değiller.
