// Kazanma ekranına kısa yoldan bakmak için: gösteri girdisiyle 43. saniyeye atlar (yalnız deneme sayfası)
import gosteri from '../../oyun/gosteri.json';
window.ATLA = { t: +(new URLSearchParams(location.search).get('sn') || 43.0), girdi: gosteri.girdi };
import('../oyun/ana.js');
