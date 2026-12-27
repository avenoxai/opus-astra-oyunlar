# Kaynaklar

- [Three.js 0.179.1](https://github.com/mrdoob/three.js/tree/r179) · MIT. Geometri, renk ve üç boyutlu dönüşüm hesapları.
- [esbuild 0.25.9](https://github.com/evanw/esbuild/tree/v0.25.9) · MIT. Derleme sırasında kodu tek HTML dosyasına paketler. Platforma özgü yürütücü aynı dağıtımın parçasıdır.

## Three.js

The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## esbuild

MIT License

Copyright (c) 2020 Evan Wallace

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Işık hesabı

- [Approximating Light Rays in the Schwarzschild Field](https://iopscience.iop.org/article/10.1088/0004-637X/800/1/77) ve [Null Geodesics and the Bending of Light](https://www.ariel.ac.il/wp/gilbert-weinstein/wp-content/uploads/sites/292/2017/11/geo.pdf) ile ışın yörüngesinin denklemini ve kritik uzaklığı kontrol ettim. Yörünge tablosu oyun açılırken Runge–Kutta yöntemiyle hesaplanır. Diskin parlaklığı, rengi ve arka plan örneklemesi görsel tercihlerdir.

## İstanbul

Harita verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik: Copernicus DEM, © DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018, COPERNICUS programı, Avrupa Birliği ve ESA.

- `veri/` altındaki paketle gelen iki yükselti ızgarası ve bina izlerinden yükseklik dokuları ve yönlendirilmiş bina tabanları hesaplanıyor. `kaynak/veri.mjs` dönüşümün tamamını içerir. Bina yüksekliği bilinmeyen yerlerde kat sayıları ve çatı biçimleri çeşitlendirildi. Kafeye açılan oyun sokağı ve rıhtım için kıyının küçük bir parçası düzleştirildi.
- Evlerin cepheleri, kıyıdaki iskeleler, ince ayrıntılarıyla kuleler ve tepelerdeki silüetler ölçü ve konumları yaklaşık tutularak kodla çizildi. Mahalle ışıkları, pencereler ve ağaçlar her turda aynı başlangıç değerlerinden üretiliyor.
- Köprüler için [Karayolları Genel Müdürlüğü teknik föyü](https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Bolgeler/1Bolge/BogaziciKoprusuProjeBilgileri.pdf) ve [İBB'nin Galata Köprüsü bilgileri](https://uym.ibb.gov.tr/kurumsal/haberler-ve-duyurular/galata-k%C3%B6pr%C3%BCs%C3%BC-ndeki-%C3%A7al%C4%B1%C5%9Fma-planlanandan-%C3%B6nce-bitirildi) kullanıldı. Uzaktan seçilebilmeleri için askılar kalınlaştırıldı.

## Yörünge

- İkinci kara delik de aynı yapı listesinden besleniyor. Oyunda kütle çapın karesiyle orantılı. Ortak merkezin hareketine oyuncu yön veriyor. Yakınlaşma, iki merceğin birleşik etkisi ve mahallelerden geçen dalga, görünürlük ve oynanış için tasarlanmış yaklaşık hesaplar.
- [Ay hakkında sayısal bilgiler](https://science.nasa.gov/moon/facts/) ile [Dünya hakkında sayısal bilgiler](https://science.nasa.gov/earth/facts/) kullanılarak gökcisimlerinin boyut oranı belirlendi. İki gökcismi arasındaki yolculuk oyun için kısaltıldı. Uydular oyuncunun görebileceği ölçekte gösteriliyor.
- Ay denizleri, kraterler, ışın çizgileri, kıtalar ve bulut örtüsü kodla üretildi. Yüzey ayrıntıları ve coğrafya yaklaşık çizimlerdir.
- Ay parçalanırken kor hâlinde parlayan çatlaklar ve sonrasında kutuplardan yükselen plazma, oyunun görsel anlatımı için tasarlandı. Ses efektleri dalga biçimlerinden, gürültüden ve malzemeye göre ayarlanan titreşimlerden hesaplanıyor.

## Yerel doğrulama araçları

- [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) ve yerleşik `node:zlib` sıkıştırma yordamları. Node.js MIT, zlib zlib lisansı.
- [Pillow](https://python-pillow.org/) MIT-CMU ve [NumPy](https://numpy.org/) BSD-3-Clause. Geometri ve yükseklik önizlemeleriyle robot kaydındaki karelerin incelenmesinde kullanıldı.
- [FFmpeg](https://ffmpeg.org/legal.html) ve FFprobe, yerel dağıtımda GPL-3.0-or-later. Kayıtlardan kare çıkarıp ses seviyesini ölçmekte kullanıldı. Oyuna dahil edilmediler.
- GLSL kodunu denetlemek için yerel `glslc` derleyicisi kullanıldı. [Shaderc](https://github.com/google/shaderc/blob/main/LICENSE) ve [SPIRV-Tools](https://github.com/KhronosGroup/SPIRV-Tools/blob/main/LICENSE) Apache-2.0 lisanslı. [glslang](https://github.com/KhronosGroup/glslang/blob/main/LICENSE.txt) bileşenleri BSD-3-Clause, BSD-2-Clause, MIT ve Apache-2.0 lisanslarını kullanıyor. Bu araçlar oyuna dahil edilmedi.
