# Opus 5.6 ve Astra 6.3: beş tarayıcı oyunu

İki yapay zeka modeline aynı istemi verdim, aynı anda başlattım, aynı süreyi tanıdım. Bu depoda çıkan oyunların kodu var. Yarışın tamamı ve oyunları oynayışım Avenox YouTube kanalındaki videoda.

| | Oyun | Süre | Oyna | Kod |
|---|---|---|---|---|
| ![](gorsel/mavi.jpg) | **Kara Delik (Mavi)** | 8 saat | [aç](https://kara-delik-mavi.higgsfield.app) | [`kara-delik-mavi/`](kara-delik-mavi) |
| ![](gorsel/turuncu.jpg) | **Kara Delik (Turuncu)** | 8 saat | [aç](https://kara-delik-turuncu.higgsfield.app) | [`kara-delik-turuncu/`](kara-delik-turuncu) |
| ![](gorsel/sari.jpg) | **Yıldız Tozu (Sarı)** | 4 saat | [aç](https://yildiz-tozu.higgsfield.app) | [`yildiz-tozu/`](yildiz-tozu) |
| ![](gorsel/pembe.jpg) | **Tebeşir (Pembe)** | 4 saat | [aç](https://tebesir-oyunu.higgsfield.app) | [`tebesir-oyunu/`](tebesir-oyunu) |
| ![](gorsel/dem.jpg) | **Dem** (yarıştan ayrı) | 4 saat | [aç](https://dem-oyunu.higgsfield.app) | [`dem-oyunu/`](dem-oyunu) |

<details>
<summary><b>Hangisini kim yaptı?</b> (önce oynayıp tahmin edin)</summary>

- Mavi: Astra 6.3, Turuncu: Opus 5.6
- Sarı: Astra 6.3, Pembe: Opus 5.6

</details>

## İstemler ve taslak paketi

- [`istemler/`](istemler): iki yarışın ve fragmanların bütün istemleri, çıkardığımız dersler.
- [`taslak-paketi/`](taslak-paketi): fragmanların gri taslağını çıkaran ücretsiz C++ paketi (Higgsfield Motion Guide, MIT).

## Hemen aç

Her klasördeki `index.html` oyunun tamamı. İndirip Chrome'da açın, internet gerekmez.

## Kaynaktan derle

Node.js 22 ile denendi. Komutları oyunun kendi klasöründe çalıştırın.

| Oyun | Komut | Çıktı |
|---|---|---|
| Kara Delik (Mavi) | `npm ci && node kaynak/derle.mjs` | `deneme/index.html` |
| Kara Delik (Turuncu) | `npm ci && node kaynak/derle.mjs kaynak/oyun/ana.js cikti/index.html` | `cikti/index.html` |
| Yıldız Tozu | `npm ci && node gelistir/derle.mjs gelistir/ana.js cikti/index.html` | `cikti/index.html` |
| Tebeşir | `(cd gelistirme && npm ci) && node gelistirme/derle.mjs gelistirme/src/oyun/giris.js cikti/index.html --kucult` | `cikti/index.html` |
| Dem | `npm ci && node kaynak/derle.mjs cikti/index.html` | `cikti/index.html` |

## Neyle yapıldı

- **Kara delik oyunları:** görüntü, model, doku ve sesler kod. Yalnız başlangıç ve bitiş ekranındaki resimler yarıştan sonra üretildi.
- **Yıldız Tozu ve Tebeşir:** [tebeşir filminin](https://github.com/avenoxai/tebesir) kodu üstüne kuruldu. Üretilen görsel ve seslerin listesi klasörlerindeki `KAYNAKLAR.md` içinde.
- **Dem:** kara delik fikrinin yarıştan sonra 4 saat daha çalışılmış hali. Hepsi kod.

Kod dosyalarındaki geliştirme ve deneme betiklerinin bir bölümü yarışın düzeneğine göre yazıldı, tek başına çalışmayabilir. Oyunu derlemek için gerekmiyorlar.

## Lisans

Kod [MIT](LICENSE). Kütüphanelerin lisansları her oyunun `KAYNAKLAR.md` dosyasında.

Kara delik oyunlarındaki harita verisi (`veri/`) MIT değil: © OpenStreetMap katkıcıları, [ODbL](https://opendatacommons.org/licenses/odbl/). Yükseklik: Copernicus DEM, © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, COPERNICUS programı, Avrupa Birliği ve ESA.
