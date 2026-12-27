# Üretim: 1.500 kredi

    node arac/uret.mjs kredi                      # kalan kredi ve yapılan işler
    node arac/uret.mjs fiyat istek/a.json         # ücretsiz, fiyatı söyler
    node arac/uret.mjs yap istek/a.json           # üretir, bitince dosyaları indirir
    node arac/uret.mjs sor models_explore '{"action":"list","type":"3d"}'
    node arac/uret.mjs sor models_explore '{"action":"get","model_id":"auto","type":"3d","use_case":"low_poly"}'
    node arac/uret.mjs sor animation_actions '{"query":"walk","limit":10}'
    node arac/uret.mjs yukle dosya.glb            # media_id ve url verir

`yap` iş bitene kadar bekler: görsel yarım dakika, ses yarım dakika, 3D iki ile beş dakika, video beş ile on dakika. Uzun işleri arka planda çalıştır; aynı anda dört iş yürür, fazlası sıraya girer. Sonuç `uretim/<n>/` içine düşer, `istek.json` ne istediğini ve kaç kredi tuttuğunu yazar. Kalan krediyi aşan istek gönderilmez. Olmayan iş krediden düşmez, ama beğenmediğin iş düşer.

İstek dosyası:

    {"arac": "generate_image", "params": {"model": "nano_banana_3", "use_case": "product", "resolution": "2k", "aspect_ratio": "1:1", "output_format": "png", "prompt": "..."}}
    {"arac": "generate_3d", "params": {"model": "auto", "use_case": "low_poly", "medias": [{"role": "image", "value": "dosya:uretim/001/0.png"}]}}
    {"arac": "generate_audio", "params": {"model": "mirelo_text_to_sfx_2", "duration": 2, "prompt": "..."}}

`"dosya:<yol>"` kendi klasöründeki dosyayı yükler ve yerine kimliğini koyar. Adres isteyen alanlarda (`model_url`) `"dosyaurl:<yol>"` yaz ya da önceki işin `url` değerini ver.

## GPU kutusu (27 Aralık 01:20'de eklendi, iki takımda da var)

Ekran kartlı bir Linux bilgisayar kiralayabilirsin. Ücreti aynı 1.500 krediden düşer. Kullanmak zorunlu değil: oyunu gözle görülür biçimde iyileştirecek bir şey varsa kirala.

    node arac/uret.mjs kutu kirala L40S 30 blender     # kart, dakika, tür (blender | compute | desktop)
    node arac/uret.mjs kutu gonder istek/paket.zip paket.zip
    node arac/uret.mjs kutu calistir 'python3 -m zipfile -e paket.zip . && (setsid nohup blender -b --python sahne.py > log.txt 2>&1 &)'
    node arac/uret.mjs kutu calistir @istek/komut.sh --sn 60
    node arac/uret.mjs kutu calistir 'tail -5 log.txt'
    node arac/uret.mjs kutu al sonuc.zip uretim/kutu/sonuc.zip
    node arac/uret.mjs kutu uzat 15
    node arac/uret.mjs kutu durum
    node arac/uret.mjs kutu kapat

- Saatlik kredi: L40S 71, RTX-PRO-6000 98, H100 120, H200 134, B200 176, B300 197. Saniyesi saniyesine işler; `kapat` deyince kullanmadığın süre geri gelir. Süre dolunca kutu kendiliğinden kapanır ve içindekiler silinir, sonucu önce al. Aynı anda en çok iki kutu; ikisi açıkken `--kutu 2` diye numarasını yaz.
- `blender` türünde Blender 5.2 kurulu gelir: OptiX ile Cycles, gürültü giderici `OPENIMAGEDENOISE`. `compute` boş Ubuntu 24.04'tür. İkisinde de yönetici yetkin ve internet var, `apt-get` ve `pip` çalışır, kendi açık modelini ya da programını kurabilirsin.
- Komut en çok 85 saniye sürer, her çağrı 10 saniye kadar gecikir. Uzun işi yukarıdaki gibi arka planda başlat, sonra günlüğüne bak. Klasörün `/root/is`.
- İşe yaradığı yerler: ışık ve gölgeyi dokuya pişirmek, ağır simülasyonu (su, toz, kumaş, kalabalık) önceden hesaplayıp küçük veriye çevirmek, yüksek ayrıntılı modelden normal haritası çıkarmak, toplu kare almak.
- Oyunun kuralı değişmedi: tek dosya, internetsiz, tarayıcıda canlı oynanır. Önceden alınmış film oyunun yerine geçmez.
- Unreal Engine bu yarışta kurulamıyor: indirmesi kişisel Epic hesabı istiyor. Hesap açma, link arama.

Araçlar: `generate_image`, `generate_3d`, `generate_audio`, `generate_video`, `upscale_image`.

Bugünkü fiyatlar:

| Ne | Kredi |
|---|---|
| 2K görsel (`nano_banana_3`) | 0,75 |
| Görselden ya da yazıdan hafif 3D (`low_poly`, `fast`) | 19,75 |
| Görselden dokulu 3D (`image`) | 38 |
| Yazıdan yoğun 3D (`high_poly`, `face_limit` 500000) | 10 |
| Ses efekti (`mirelo_text_to_sfx_2`, 2-3 saniye) | 1 ile 1,4 |
| Müzik, 60 saniye (`elevenlabs_music_v2_5`, `duration` zorunlu) | 8,7 |
| Video, 30 saniye (`muse_video_2_0`) | 30 |

Görsel ve modelin ham hali büyüktür (görsel 6 MB, hafif model 3 MB). Oyuna koymadan küçült.
