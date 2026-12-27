# Kapanış 1: ortak sözleşme (KAPANIS-1.md)

Saat 11:56'da her şey yayında olmalı. Kendi dosyan dışına dokunma. git, ps/pkill, tarayıcı açma, ses çalma, yükleme, dosya silme yok. Görsel/ses üreten araç yok, indirilen dosya yok: her şey kodla. GOREV.md'deki yasaklı adlar hiçbir yerde geçmez. Kodda satır ortasına `//` yorum koyma, `/* */` kullan.

## Oyunun akışı
1. MENÜ: başlangıç ekranı. Arkada oyunun kendisi oynar: delik masada bardağı yutar, zaman geri akar, döngü. "Oyna" basılınca masa bir anda yerine döner ve oyun başlar.
2. OYUN: sağ üstte skor. Çap 64 m olunca karşı kıyıda ikinci (buz mavisi) delik doğar; ARTIK BİZDEN BAĞIMSIZ büyür ve başta bizden büyüktür. Üst ortada iki deliğin kıyası durur. Buluşunca büyük olan küçüğü yutar.
3. KAYIP: öteki büyükse birleşmede bizi yutar (geriye mavi delik kalır). Bitiş ekranı. "Zamanı geri sar" (oyun başına bir kez): ikinci deliğin doğduğu ana döner, oyun sürer. "Yeniden oyna": masaya döner.
4. KAZANÇ: Ay yutulur, ekran simsiyah olur, ortada ince ışık halkası kalır (çapı ekran yüksekliğinin ~%25'i, tam ortada). Bitiş ekranı halkanın ALTINA yazılır. "Yeniden oyna": bütün şehir geri dizilir, bardak masaya konur, yeni oyun başlar.
Skor da T'nin işlevidir: zaman geri akarken azalır.

## kaynak/oyun/ekranlar.js (arayüz kulvarı)
`export function ekranKur({ kok, telefon, sec })` -> nesne. `kok` = `#ust` öğesi (position:fixed; inset:0; pointer-events:none; yazı tipi ve renk oradan gelir, bkz. arayuz.js). Düğmeye basılınca `sec('oyna' | 'geri' | 'bastan')` çağrılır.
- `baslangic(acik)` aç/kapat. Kapanış ~0,45 sn; pointer-events hemen kalkar.
- `bitis(d)` / `bitis(null)`. d = `{ tur: 'kazandi' | 'kaybetti', skor, enIyi, rekor, geriHakki, ben: '268 m', o: '352 m' }`.
- `skor({ puan, enIyi, gor })` her karede çağrılır (ucuz olsun: değişmediyse DOM'a dokunma).
- `kazanc(ad, puan, buyuk)` yeni kazanç satırı: "çay bardağı +10". Aynı ad 0,9 sn içinde yinelenirse satır birleşir ("bina ×24 +120"). En çok 3 satır, ~1,4 sn sonra söner. buyuk=true (tramvay, vapur, Galata Kulesi, köprü, ikinci delik, Ay) daha iri ve uzun durur.
- `kiyas(d)` / `kiyas(null)` her karede çağrılır. d = `{ ben: çap_m, o: çap_m, kalan: buluşmaya sn ya da null }`.
- `haber(metin, sn)` üst ortada, kıyasın altında kısa tek cümle.
- `birincil()` ekranda duran birincil düğmeyi seçer (Enter/Boşluk bunu çağırır); ekran yoksa false döner.
- `acik` -> 'baslangic' | 'bitis' | null.
Dokunma notu: girdi.js `touchstart`/`touchmove` olaylarını iptal ediyor, dokunmatikte `click` GELMEZ. Düğmeler `pointerup` ile çalışsın (aynı öğede `pointerdown` görülmüşse), klavye için ayrıca `click`; iki kez tetiklenmesin. `pointerdown` düğmede `stopPropagation` yapma (ses kilidi window'da dinliyor).
Kuru koşuda (window.KURU) DOM sahte: `querySelector` boş vekil döndürür, `classList`/`style`/`setAttribute` var, `dataset`, `animate`, `getBoundingClientRect().width` güvenilmez. Kodun orada da hata vermeden çalışmalı.

## Görsel yerleri
Üç yer: `arka1` (uzak arka plan), `arka2` (yakın arka plan), `karakter`. Kaynak: `window.GORSEL = { arka1:'', arka2:'', karakter:'' }` (data URI). Dosyalar `kaynak/gorsel/arka-1.(jpg|png|webp)`, `arka-2.*`, `karakter.*` konursa derleme kendisi gömer (derle.mjs, lider yapar). Boşken yer hiç belli olmaz, ekran bitmiş durur.

## Olaylar
`S.olay('birlesti', -1, { konum, boy, kayip })`: kayip=true ise öteki bizi yuttu. `S.olay('otekiSarmal', ..., { kayip })`.

## Ses (ses kulvarı): sesOlay.js'e eklenen kapılar
`so.ekran?.(tur)` tur: 'oyna' (başlama), 'kayip' (kayıp ekranı gelirken), 'kazanc' (kazanma ekranı gelirken), 'rekor', 'geri' (ikinci şans). `so.uyari?.(x)` her karede, x 0..1: öteki büyük ve yaklaşıyor.
