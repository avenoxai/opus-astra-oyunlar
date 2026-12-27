# Başlangıç ve bitiş ekranının görselleri

Üç resim, dört yer. Resimler yalnız bu iki ekranda görünür; oynanan dünya bütünüyle kodla çizilir. Dosya yoksa ya da açılmazsa yeri görünmez, ekran canlı oyunla bitmiş durur.

| Dosya | Yer |
|---|---|
| `arka-1.webp` | Başlangıç: çay masası ve arkasında İstanbul. Mermerin ortasındaki yumuşak pencereden canlı oyunun deliği görünür. Dikey ekranda ufka kadar iner, altında canlı masa kalır. |
| `arka-2.webp` | Bitiş: yutulan şehir. Ortadaki boşlukta kazanınca canlı ışık halkası, kaybedince canlı öteki delik durur. |
| `karakter.webp` | Martı, saydam zeminli. Başlangıçta sağda masanın üstünde, bitişte solda önde; dikey ekranda başlığın üstünde. |

- Ham resimler `fragman/yanit/` içinde (1: arka-1, 3: martı, 2 ve 5: arka-2). `python3 kaynak/gorsel/hazirla.py` onları oyunun ikindi ışığına çeker, araçların üstündeki yazı ve amblemleri siler, martının gölgesini ekler.
- Derleme: `node kaynak/derle.mjs kaynak/oyun/ana.js oyun/index.html` (görseller dosyanın içine gömülür, oyun tek HTML kalır).
