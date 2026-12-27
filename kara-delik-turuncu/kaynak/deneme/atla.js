// Deneme: oyunun aynısı, gösterinin istenen anından başlar. Kullanım: ATLA_SN=34 node kaynak/derle.mjs kaynak/deneme/atla.js deneme/<ad>.html
// sonra kısa kayıt: node arac/test.mjs --sayfa deneme/<ad>.html --sure 14 --ad <ad>   (yön girdisi gösteriden sürer; geri sarmak için girdi dosyasına {"t":8,"bas":"KeyR"} yaz)
import G from '../../deneme/yokla/gosteri-atla.json';
window.ATLA = { t: +(new URLSearchParams(location.search).get('sn') || ATLA_SN), girdi: G.girdi }; import('../oyun/ana.js');
