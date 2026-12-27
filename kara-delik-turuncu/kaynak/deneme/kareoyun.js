// Ölçüm kopyası: oyunun aynısı; 26 ms'den uzun kareleri (an, süre, işlemci payı, oyun saati) ve her 5 sn'nin özetini konsola yazar
const raf = window.requestAnimationFrame.bind(window); let U = [], once = 0, bas = 0, son = 0, n = 0, js = 0, enJs = 0; window.OLC = false;
window.requestAnimationFrame = (f) => raf((an) => { const s = performance.now(); f(an); const b = performance.now() - s; if (!window.hazir) return; if (!bas) { bas = once = an; console.warn('hazır ' + an.toFixed(0) + ' ms'); return; } const d = an - once; once = an; n++; js += b; enJs = Math.max(enJs, b); if (d > 26 || b > 14) U.push(((an - bas) / 1000).toFixed(2) + ':' + Math.round(d) + '/' + b.toFixed(0) + '@' + (window.durum?.T ?? 0).toFixed(1));
  if (an - bas > son + 5000) { son += 5000; console.warn('sn ' + son / 1000 + ' kare ' + n + ' js ' + (js / n).toFixed(1) + '/' + enJs.toFixed(0) + ' uzun ' + U.length + ': ' + U.slice(0, 26).join(' ')); U = []; n = 0; js = 0; enJs = 0; } });
import('../oyun/ana.js');
