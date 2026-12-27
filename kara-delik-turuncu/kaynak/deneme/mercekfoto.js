// Deneme: atla.js gibi, ama verilen oyun anlarında zaman durur ve ayarlar sırayla denenir (aynı kare, iki ayar). Liste: deneme/gecici/mercek/duraklar.json
// [{"T":34.4,"sure":0.6,"js":"O.Mo.A.mercekBirik=false"}, ...]  T'si aynı olanlar art arda, zaman durmuşken uygulanır; sonunda zaman akar
import L from '../../deneme/gecici/mercek/duraklar.json'; window.KURU = true;
const raf = window.requestAnimationFrame.bind(window), yazi = document.createElement('div'); yazi.style.cssText = 'position:fixed;left:8px;top:6px;font:13px monospace;color:#fff;text-shadow:0 0 3px #000;z-index:99'; document.body.append(yazi);
let kay = 0, son = 0, i = 0, bit = 0, durdu = false;
window.requestAnimationFrame = (f) => raf((an) => { const d = son ? an - son : 0; son = an;
  if (window.hazir && window.OYUN) { const T = window.durum.T || 0, O = window.OYUN; if (durdu && an >= bit) { i++; durdu = i < L.length && L[i].T === L[i - 1].T; if (durdu) bas(an, O); else yazi.textContent = ''; } else if (!durdu && i < L.length && T >= L[i].T) { durdu = true; bas(an, O); } }
  if (durdu) kay += d; f(an - kay); });
const bas = (an, O) => { bit = an + (L[i].sure || 0.6) * 1000; if (L[i].js) (0, eval)('(O)=>{' + L[i].js + '}')(O); yazi.textContent = i + ' T' + L[i].T + ' ' + (L[i].js || ''); };
import './atla.js';
