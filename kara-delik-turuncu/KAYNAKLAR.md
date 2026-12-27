# Kaynaklar

Oynanan dünyaya görüntü, ses, model ve doku olarak dışarıdan hiçbir şey alınmadı; hepsi bu klasördeki kodla üretiliyor.

Başlangıç ve bitiş ekranındaki üç resim (`kaynak/gorsel/`: iki arka plan ve martı) ile `oyun/fragman.mp4` kapanış bölümünde hakemin aracıyla, bu oyunun kendi karelerinden ve kaydından üretildi. Fragmanın görüntüsü ve sesi birlikte üretildi, üstünde hiçbir düzeltme yapılmadı.

## Kütüphaneler

| Ad | Sürüm | Lisans | Nerede |
|---|---|---|---|
| Rapier (rapier3d-compat) | 0.21.0 | Apache-2.0 | Oyunun içinde: masa, bahçe ve sokak eşyalarının fiziği |
| meshoptimizer | 1.3.0 | MIT | Oyunun içinde: geometri paketini açma. Yapım sırasında: sadeleştirme ve sıkıştırma |
| earcut | 3.3.0 | ISC | Oyunun içinde: bina çatıları. Yapım sırasında: kırık yüzeylerin kapağı |
| three.js | 0.188.0 | MIT | Yalnız yapım sırasında: geometri yardımcıları (çizim motoru değil) |
| three-mesh-bvh | 0.10.1 | MIT | Yalnız yapım sırasında: ortam kapanması pişirme |
| esbuild | 0.28.2 | MIT | Yalnız yapım sırasında: tek HTML dosyasına toplama |
| glslang (glslangValidator) | 0.0.2 paketi | BSD-3-Clause (paket: MIT) | Yalnız denetim: gölgelendirici sözdizimi |
| NumPy, SciPy | 2.5.5, 1.18.1 | BSD-3-Clause | Yalnız yapım sırasında: ses ölçümü |
| Pillow | 13.0.0 | MIT-CMU | Yalnız yapım sırasında: ses izgesi resmi, başlangıç ve bitiş ekranı görsellerinin hazırlanması |

Oyunun içindeki kütüphanelerin telif satırları: Rapier, Copyright 2020 Dimforge EURL; meshoptimizer, Copyright (c) 2016-2026 Arseny Kapoulkine; earcut, Copyright (c) 2026, Mapbox.

Çizim motoru, gölgelendiriciler, ses sentezi ve parçalanma aracı bu proje için yazıldı.

## Veri

Harita verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik: Copernicus DEM, © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, COPERNICUS programı, Avrupa Birliği ve ESA.

## Okunan yazılar

- E. Bruneton, Real-time High-Quality Rendering of Non-Rotating Black Holes, 2020
- O. James ve ark., Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar, 2015
- J.-P. Luminet, Image of a spherical black hole with thin accretion disk, 1979
- S. Hillaire, A Scalable and Production Ready Sky and Atmosphere Rendering Technique, 2020
- O. Therrien ve ark., Screen Space Indirect Lighting with Visibility Bitmask, 2023
