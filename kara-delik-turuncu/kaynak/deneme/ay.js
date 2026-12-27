// Ay olayının akış denemesi: delik 2,5 km çaptan başlar, kendi büyümesiyle olayı başlatır; durum her saniye yazılır
window.KURU = true; import '../oyun/ana.js';
let ilk = true, son = -1; const kare = () => { const O = window.OYUN; if (window.hazir && O) { if (ilk) { ilk = false; O.S.atla(200, -300, 1260); O.oynat(true); O.Mo.goz.ilk = true; O.Mo.ilk = true; }
  const s = Math.round((performance.now()) / 1000); if (s !== son) { son = s; const d = O.Mo.ay.durum; console.log('ay', JSON.stringify({ T: +window.durum.T, cap: window.durum.cap_m, geri: window.durum.geri, t: +d.t.toFixed(2), bas: d.ayBasladi, bit: d.ayBitti, son: +d.son.toFixed(2), zorla: O.Mo.ay.zorlaGeri })); } }
  requestAnimationFrame(kare); }; kare();
