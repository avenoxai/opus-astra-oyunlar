# İlk saat kaydı ve tam tur, 02.25

Kayıtlar: `test/2026-12-27-02-18-21-saat-1` (161 sn) ve `test/2026-12-27-02-13-25-tam-tur` (161 sn). İkisi de gerçek tarayıcıda, gerçek fareyle.

## Tutan

- "Geçmişin döndü", "Seni geçti", "Kendini yuttun ×2". Bu üçü artık bir hikaye anlatıyor, yazıyı okumadan da renkten anlaşılıyor.
- Begonvili yuttuğun an (pembe yapraklar deliğin çevresinde dönüyor) iki kayıtta da en güzel kare. Masa ölçeğinde de böyle bir an var, sokakta ve suda da olmalı.
- Güç yıldızlarının dünyada durması, oyunu kesmemesi.

## Sorun: iki kayıtta da oyun çay bahçesinden çıkmıyor

Toplam 322 saniyelik kayıtta sokak ölçeği, vapur, kule, köprü, deniz ve Ay hiç görünmedi. İkisinde de tur ortada bitti ve masadan yeniden başladı. Oyunu açan insan ilk iki dakikada yalnız masa ve bahçe görecek, oysa "vay" dedirtecek şeylerin çoğu ondan sonra.

- Bahçede geçen süre: `tam-tur` ikinci turda 50 saniyeden sona kadar, 105 saniye civarı. Aynı masa, aynı sandalye, aynı bank.
- Botların tablosunda bahçe 23 ile 57 saniye arası. Gerçek kayıtta bunun iki katı. Hesap ile tarayıcı arasındaki sapma yalnız gösteri turunun derdi değil; botlarla yapılan bütün denge ayarı insana olduğundan kolay görünüyor olabilir. Girdiyi 80 ile 120 ms geciktirip botları öyle oynat, sayılar ne diyor?
- Bir hedef: ilk turunda ortalama bir insan 75 saniye dolmadan sokağa çıkmış olsun, ölse bile oradan ölsün. İkinci turda denizi görsün.

## Küçük

- Yankı mor olup kadrajın kenarına gidince (tam-tur 147. ve 154. saniye) oyuncu küçülerek bekliyor, iki kayıtta da son bu. Kaçmak dışında yapabileceği akıllıca bir şey var mı? Varsa göster.
- Bir tur bittiğinde neden bittiğini ve nereye kadar geldiğini gördüğüm ekranı kayıtlarda yakalayamadım, çok hızlı geçiyor olabilir. "Bir tur daha" isteği o ekrandan doğacak.
- Saat kaydı için `gosteri.json` güvenilir olsun: süreye bağlı girdi yerine oyunun o anki haline bakıp fareyi oynatan bir şey robota sığmıyorsa, sapmaya dayanıklı kısa ve sade bir tur kaydet.
