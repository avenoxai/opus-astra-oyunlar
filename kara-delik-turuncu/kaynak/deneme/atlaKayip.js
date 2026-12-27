// Deneme: kaybetme gösterisinin istenen anından başlar (kullanımı atla.js ile aynı). ATLA_SN=30 node kaynak/derle.mjs kaynak/deneme/atlaKayip.js deneme/<ad>.html
import G from '../../oyun/gosteri-kayip.json';
window.ATLA = { t: +(new URLSearchParams(location.search).get('sn') || ATLA_SN), girdi: G.girdi }; import('../oyun/ana.js');
