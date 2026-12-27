# Gerçek İstanbul verisi

Koordinatlar metre. Başlangıç noktası 41.036 K, 29.018 D; x doğu, y kuzey.

- `yukseklik_d20.bin`: 1025 x 1025 Float32 (little endian), 20.480 m kenar, 20 m aralık. İlk satır en kuzey, satırlar batıdan doğuya, merkez başlangıç noktası. Deniz sıfıra yakın, yer yer eksi.
- `yukseklik_d80.bin`: aynı düzen, 81.920 m kenar, 80 m aralık.
- `binalar.json`: Galata, Karaköy ve Eminönü çevresinde bina izleri. `n` köşeler, `kat` ya da `yukseklik` yalnız az sayıda binada var, gerisini sen belirlersin.
- `yerler.json`: bilinen yapıların yeri.

Oyunda künye görünsün: "Harita verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik: Copernicus DEM, © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, COPERNICUS programı, Avrupa Birliği ve ESA."
