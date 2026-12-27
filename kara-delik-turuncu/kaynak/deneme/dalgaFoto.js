// Dalga ve deniz denemesi: oyunu ATLA_SN anından canlı oynatıp her karenin çizim bilgisini saklar; sonra listedeki anlara dönüp dondurur ya da ağır çekim oynatır.
// Her durumda ekran kartı süresi konsola yazılır. Liste: deneme/gecici/dalga/liste.json { son, foto: [{ ad, T, sure, hiz, kam, ata, f }] }
// ata: ortak blok alanını ezer (ör. dalgayı kapat), kam: göz/hedef/açı ezer, f: "(k,K)=>{}" çizimden hemen önce
import A from '../../deneme/yokla/gosteri-atla.json'; import L from '../../deneme/gecici/dalga/liste.json';
window.KURU = true; window.OLC = true; window.ATLA = { t: ATLA_SN, girdi: A.girdi }; import('../oyun/ana.js');
const yazi = document.createElement('div'); yazi.style.cssText = 'position:fixed;right:10px;top:6px;font:15px monospace;color:#fff;text-shadow:0 0 3px #000;z-index:99'; document.body.append(yazi);
const kopya = (k) => ({ ...k, sh: k.sh.slice(), kam: { ...k.kam }, disk: k.disk && { ...k.disk }, delik: { ...k.delik }, gunes: { ...k.gunes }, oteki: k.oteki && { ...k.oteki } });
const kur = () => {
  const O = window.OYUN; if (!window.hazir || !O) return requestAnimationFrame(kur); const Mo = O.Mo, G = Mo.G, K = Mo.K, c0 = Mo.ciz, y0 = K.yukle, D = []; let kip = 0, t0 = 0, i = -1, o = null;
  const bul = (T) => { let e = D[0], u = 1e9; for (const k of D) { const d = Math.abs(k.T - T); if (d < u) { u = d; e = k; } } return e; };
  const sifir = () => { for (const k of Object.keys(G.sureler)) delete G.sureler[k]; }, dok = () => { let t = 0; const s = Object.entries(G.sureler).map(([k, v]) => { t += v.en_az; return k + ':' + v.en_az.toFixed(2) + '/' + v.ort.toFixed(2); }).join(' '); console.warn('[' + (o ? o.ad : 'canlı') + '] toplam ' + t.toFixed(2) + ' ms | ' + s); };
  K.yukle = () => { if (o && o.ata) for (const [ad, v] of Object.entries(o.ata)) K.ata(ad, v); return y0(); };
  const fn = {}; Mo.ciz = (k) => {
    if (!kip) { D.push(kopya(k)); yazi.textContent = 'T ' + k.T.toFixed(2); if (k.T >= L.son) { dok(); kip = 1; t0 = performance.now(); } return c0(k); }
    let t = (performance.now() - t0) / 1000, j = 0; while (j < L.foto.length - 1 && t > (L.foto[j].sure || 1)) { t -= L.foto[j].sure || 1; j++; } if (j !== i) { if (i >= 0) dok(); i = j; o = L.foto[j]; sifir(); Mo.ilk = !o.devam; yazi.textContent = j + ' ' + o.ad + ' T ' + o.T; }
    const q = kopya(bul(o.T + (o.hiz ? t * o.hiz : 0))); if (o.kam) Object.assign(q.kam, o.kam); if (!o.hiz) q.Te = q.T - 1 / 60; if (o.f) (fn[o.ad] = fn[o.ad] || (0, eval)(o.f))(q, K, Mo); return c0(q); };
}; kur();
