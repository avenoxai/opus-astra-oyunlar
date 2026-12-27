// Ses denemesi: tıkla/tuşa bas -> katalog çalar, sonra 5 sn geri sarar. Ekranda canlı spektrogram. Adres sonunda #isci ya da #ana: worklet'siz yol.
import { sesKur } from '../ses/ses.js';
export function sesDenemesi(secenek = {}) {
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio, x = c.getContext('2d'), S = sesKur(secenek); window.S = S; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  const MAL = [['cam', .1], ['seramik', .12], ['ahsap', .5], ['tas', .8], ['celik', .14], ['sac', 3], ['halat', 30], ['kumas', 1.5], ['su', .1], ['yaprak', 4], ['tas', 40]], O = [[1, { tur: 'kasik', tip: 'darbe', boy: .1, siddet: .5, adet: 3 }]]; let t = 2.2;
  for (const [tur, boy] of MAL) { const g = boy > 2 ? .8 : .55; O.push([t, { tur, tip: 'kirik', boy, siddet: .9, oran: 1 }], [t + g, { tur, tip: 'yutul', boy, siddet: .8, oran: 1 }]); t += g * 2 + .15; }
  const TI = ['cam', 'ahsap', 'tas', 'celik'].map((tur, i) => [t + i * .9, tur]), tV = t + 3.8, tG = tV + 1.8, tI = tG + 5; let i = 0, T = 0, son = 0, ad = 'dokun', once = 0, basla = 0, sx = 0, an = null, veri = null, ev = 0;
  const kare = (g) => {
    const dt = Math.min(.3, (g - once) / 1000); once = g;
    if (S.calisiyor && !basla) { basla = 1; an = S.ctx.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0; S.cikis.connect(an); veri = new Float32Array(2048); }
    if (basla) {
      const gercek = son += dt; if (gercek < tG || gercek > tI) { if (gercek > tI && !ev) { ev = 1; S.ileri(T); ad = 'ileri'; } T += dt; S.durum({ T, R: gercek > tV ? 2 : .05, hizR: gercek > 1.2 && gercek < 2 ? .3 : 0, evre: gercek > tV ? 1 : 0, gece: 0, beslenme: 0 }); } else { const h = gercek - tG < 3 ? 1 : 4; T = Math.max(0, T - dt * h); S.geriSar(T, h); ad = 'geri ' + h + 'x'; }
      while (i < O.length && gercek < tG && O[i][0] <= gercek) { S.olay(O[i][1]); ad = O[i][1].tur + ' ' + O[i][1].tip; i++; }
      for (const [b, tur] of TI) if (gercek > b && gercek < b + .8 && gercek < tG) { S.olay({ tur, tip: 'titre', boy: tur === 'celik' ? 4 : .4, siddet: (gercek - b) / .8, oran: 1 }); ad = tur + ' titre'; }
      if (gercek > tV && gercek < tG) ad = 'evre: vuuum';
      an.getFloatFrequencyData(veri); const w = Math.max(1, Math.round(W * dt / 34)), h = H * .82; for (let y = 0; y < h; y += 3) { const f = 30 * Math.pow(600, 1 - y / h), k = f / S.ctx.sampleRate * 4096, a = k | 0, d = veri[a] + (veri[a + 1] - veri[a]) * (k - a), v = Math.max(0, Math.min(1, (d + 105) / 75)); x.fillStyle = `rgb(${255 * Math.min(1, v * 1.6) | 0},${255 * v * v | 0},${150 * Math.sin(v * 3.1) | 0})`; x.fillRect(sx, y, w, 3); } sx = (sx + w) % W;
    }
    x.fillStyle = '#000'; x.fillRect(0, H * .83, W, H * .17); x.fillStyle = '#fc9'; x.font = `${H * .035}px sans-serif`; x.fillText(`${ad}   T ${T.toFixed(1)}   ${S.yol}   yük %${((S.olcum.yuk || 0) * 100).toFixed(0)}   ses ${S.olcum.ses || 0}   tepe ${(S.olcum.tepe || 0).toFixed(2)}   kopuş ${S.olcum.kopus || 0}`, W * .02, H * .92);
    window.durum = { cap_m: .05, yutulan: i, ses: S.olcum, yol: S.yol }; window.hazir = true; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
}
try { sesDenemesi({ yol: location.hash.slice(1) || window.SES_YOL }); } catch (e) { console.error(e.stack || e); window.hazir = true; }
