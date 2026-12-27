# Kapanış, ikinci bölüm: fragman

Oyunun bitti, şimdi onu dünyaya sen tanıtacaksın. Rakibin de şu an aynı metni okuyor. Süre 50 dakika; iş bitince durabilirsin. İki fragman yan yana gösterilecek, sonra Taha iki oyunu oynayacak. Fragmanı izleyip oyunu açan biri kandırılmış hissetmesin.

## İş

1. **Üç görsel (Nano Banana 3).** Bir ana karakter, iki arka plan. Üçü tek bir oyunun aynı elden çıkmış resimleri gibi dursun ve senin oyununa benzesin. Sonra bunları oyununun başlangıç ve bitiş ekranına yerleştir.
2. **30 saniyelik sesli fragman (Muse Video 2, 1280x720).** Yönetmen sensin: fikri, çekimleri, ritmi, sesi sen kurarsın. Oyunundan kareler ve en çok 30 saniyelik kendi oynanış kaydın referans olabilir.

Önce düşün, sonra iste: hakkın sınırlı. En çok **5 görsel** ve **2 fragman** isteği. Gelen her sonuca kendi gözünle bak (videoyu karelere ayır); beğenmediğini neden beğenmediğini yazıp hakkın varsa yeniden iste.

## Nasıl istenir

Üretimi hakem yapar, ikinize aynı yoldan. İstemine dokunmaz. `fragman/istek/1.json`, `2.json` ... yaz (dosyayı bitmiş halde koy: önce `.tmp`, sonra adını değiştir). Birkaç isteği birden bırakabilirsin.

    {"tur": "gorsel", "ad": "karakter", "prompt": "...", "referans": ["test/.../kare.png"], "oran": "16:9", "saydam": false}
    {"tur": "fragman", "ad": "fragman-1", "prompt": "...", "referans": ["fragman/yanit/1.png", "fragman/oynanis.mp4"], "sure": 30}

Yanıt `fragman/yanit/1.png` ya da `.mp4` olarak düşer, sorun olursa `1.hata.txt`. Görsel 1-3, fragman 5-10 dakika sürebilir; beklerken oyununla ilgilen. Referans: png, jpg, mp4 (4-30 sn), wav. İstem İngilizce olabilir; ekranda ya da seste yazı ve söz olacaksa Türkçe.

## Teslim

- `oyun/index.html`: görseller içine gömülü, tek dosya. Görsel yüklenmese de oyun açılsın.
- `oyun/fragman.mp4`: seçtiğin fragman, olduğu gibi (kesme, hızlandırma, üstüne oyun görüntüsü koyma yok).
- `SEYIR.md`'ye iki satır: görsellerde neyi neden seçtin, fragmanın fikri neydi ve ilk denemede ne yanlıştı.

## Sınırlar

- GOREV.md'deki öteki yasaklar sürüyor. Üretilmiş görüntü yalnız bu yoldan gelir ve yalnız başlangıç ile bitiş ekranında kullanılır; oynanan dünya kodla kalır.
- Oyunda, istemde ve notlarda yapay zeka ya da model adı, gerçek marka, gerçek kişi geçmesin.
- Var olan hiçbir şey bozulmasın. Robotun kaydında kendi gözünle bakmadan "oldu" deme.
