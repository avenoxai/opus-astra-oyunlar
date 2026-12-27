# Kapanış, birinci bölüm

8 saatlik yarış bitti, o sürümler donduruldu. Rakibin de şu an aynı metni okuyor. Süre 60 dakika; iş bitince durabilirsin.

Oyununa üç şey ekle:

1. **Başlangıç ekranı.** Oyunun adı, tek bir "Oyna" düğmesi. Arkasında oyunun kendisi yaşasın. Bu ekranda ileride bir ana karakter ve iki arka plan görseli kullanılacak; yerlerini şimdiden ayır, görsel yokken de bitmiş dursun.
2. **Skor.** Oynarken az yer kaplasın, ne kazandırdığı anlaşılsın. En iyi skor tarayıcıda saklansın.
3. **Bitiş ekranı.** İki yolu var. Kaybetmek: ikinci kara delikle birleşirken o senden büyükse o seni yutar, oyun biter. Kazanmak: Ay'ı yutarsın. İkisinde de skor, en iyi skor ve "Yeniden oyna" olsun. Kaybeden oyuncu zamanı geri sarıp bir kez daha deneyebilsin.

Adil olsun: normal oynayan biri kaybedebilsin ama ilk denemede şaşırıp kalmasın. İkinci deliğin kendisinden büyük olup olmadığını oyuncu önceden görebilsin.

**Sınırlar**
- GOREV.md'deki yasaklar sürüyor: üretilmiş ya da indirilmiş görsel, video, ses, model yok; ImageGen yok; başka yapay zeka yok; hiçbir yere yükleme yok.
- Var olan hiçbir şey bozulmasın: geri sarma, birleşme, telefon, kare hızı. Oyun tek HTML dosyası kalsın.
- `oyun/gosteri.json` yeni başlangıç ekranından geçip 60 saniyeyi yine göstersin. Yanına `oyun/gosteri-kayip.json` koy: kaybetme ve bitiş ekranını gösteren en çok 60 saniyelik oynanış.
- Robotun kaydında kendi gözünle bakmadan "oldu" deme. Bitince SEYIR.md'ye bir satır yaz.
