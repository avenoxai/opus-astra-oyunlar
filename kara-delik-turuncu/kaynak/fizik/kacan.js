// Kaçanlar: 0 sakin, 1 kaçıyor, 2 kapıldı (fiziğe geçti). Yolları ortak kayda yazılır; durum değişimleri `log`da.
import { sinir } from '../cekirdek/mat.js'; import { azamiHiz } from './buyume.js'; // kaçan, delikten hep biraz yavaştır: ısrar eden yakalar
export const KACAN = {
  kedi: { hiz: 4.6, ivme: 14, urk: 1.1, urkR: 7, kopar: 3.1, don: 9, uzak: 5 },
  kus: { hiz: 6.5, ivme: 0, urk: 1.4, urkR: 8, kopar: 2.6, don: 0, uzak: 12 },
  araba: { hiz: 11, ivme: 3.4, urk: 5, urkR: 5.5, kopar: 2.7, don: 1.4, uzak: 45 },
};
KACAN.guvercin = KACAN.marti = KACAN.kus; KACAN.taksi = KACAN.araba;
const ADI = { sokak: 'araba', dolmus: 'araba', scooter: 'araba', tramvay: 'araba' };
export const kacanKur = (i, esya, on) => ({ i, on: Math.atan2(-on[2], on[0]), ...(() => { const t = typeof esya.kacar === 'string' ? esya.kacar : esya.kacar.tip || esya.kacar.tur || 'araba'; return { tip: KACAN[t] ? t : ADI[t] || 'araba' }; })(), a: { ...KACAN[typeof esya.kacar === 'string' ? esya.kacar : esya.kacar.tip || esya.kacar.tur] || KACAN.araba, ...(typeof esya.kacar === 'object' ? esya.kacar : {}) }, durum: 0, v: 0, yon: 0, ucus: null, log: [{ adim: 0, durum: 0, v: 0, ucus: null }] });
export const kacanGeri = (o, k) => { while (o.log.length > 1 && o.log[o.log.length - 1].adim > k) o.log.pop(); const s = o.log[o.log.length - 1]; o.durum = s.durum; o.ucus = s.ucus; };
const gec = (o, adim, durum) => { o.durum = durum; o.log.push({ adim, durum, ucus: o.ucus }); };

// Bir adım: true dönerse konum değişti. S.K, S.Q doğrudan yazılır (gövde kinematik ya da yok).
export function kacanAdim(S, o, h, zeminY, rast) {
  if (o.durum === 2) return false;
  const { K, Q, V, adimNo } = S, i = o.i, k = i * 3, q = i * 4, d = S.delik, R = d.R, dx = K[k] - d.k[0], dz = K[k + 2] - d.k[2], dy = K[k + 1] - d.k[1], uz = Math.hypot(dx, dz), a = o.a, u = Math.max(0, Math.hypot(uz, dy) - S.boy[i] * 0.4) / R;
  if (u < a.kopar && S.yutBoy[i] < 2.3 * R * 1.3) { gec(o, adimNo, 2); S.olay('kapildi', i); return 'kapildi'; }
  const esik = Math.max(a.urk, a.urkR * R);
  if (o.durum === 0) {
    if (uz > esik || S.yutBoy[i] > R * 40) return false;
    o.v = 0; o.isaret = 0; o.yon = 2 * Math.atan2(Q[q + 1], Q[q + 3]) + o.on; // dünyadaki gidiş açısı (esya.on: ön yönü, yoksa +x)
    if (o.tip === 'kus' || o.tip === 'guvercin' || o.tip === 'marti') {
      const aci = Math.atan2(dz, dx) + (rast(i, 1) - 0.5) * 1.6, m = Math.max(a.uzak, 14 * R) * (0.8 + 0.6 * rast(i, 2)), x1 = K[k] + Math.cos(aci) * m, z1 = K[k + 2] + Math.sin(aci) * m;
      o.ucus = { a: adimNo, A: [K[k], K[k + 1], K[k + 2]], B: [x1, zeminY(x1, z1), z1], n: Math.round(m / a.hiz / h), tepe: 1.2 + m * (0.16 + 0.1 * rast(i, 3)) };
    }
    gec(o, adimNo, 1); S.olay('urktu', i, { cins: o.tip });
  }
  const x0 = K[k], y0 = K[k + 1], z0 = K[k + 2];
  if (o.ucus) {
    const f = o.ucus, s = sinir((adimNo - f.a) / f.n, 0, 1), e = s * s * (3 - 2 * s) * 0.35 + s * 0.65, yay = Math.sin(Math.PI * Math.pow(s, 0.62));
    K[k] = f.A[0] + (f.B[0] - f.A[0]) * e; K[k + 2] = f.A[2] + (f.B[2] - f.A[2]) * e; K[k + 1] = f.A[1] + (f.B[1] - f.A[1]) * e + yay * f.tepe;
    const yaw = Math.atan2(-(f.B[2] - f.A[2]), f.B[0] - f.A[0]), y = (yaw - o.on) / 2; Q[q] = 0; Q[q + 1] = Math.sin(y); Q[q + 2] = 0; Q[q + 3] = Math.cos(y);
    if (s >= 1) { o.ucus = null; gec(o, adimNo, 0); }
  } else {
    const rahat = uz > Math.max(a.uzak, esik * 1.7);
    o.v = rahat ? Math.max(0, o.v - a.ivme * 0.7 * h) : Math.max(o.v - a.ivme * h, Math.min(Math.min(a.hiz * 1.5, Math.max(a.hiz * 0.35, azamiHiz(R) * 0.78)), o.v + a.ivme * h));
    if (o.tip === 'araba' || o.tip === 'taksi') { // yolunda ileri ya da geri kaçar, hafif direksiyon kırar
      const c = Math.cos(o.yon), s = -Math.sin(o.yon), is = o.isaret || (o.isaret = dx * c + dz * s >= -0.2 * uz ? 1 : -1), yan = (dx * -s + dz * c) / (uz || 1);
      o.yon -= sinir(yan * is, -1, 1) * a.don * h * Math.min(1, o.v / 6) * (uz < esik ? 0.35 : 0.0); K[k] += Math.cos(o.yon) * o.v * is * h; K[k + 2] += -Math.sin(o.yon) * o.v * is * h;
    } else {
      const zig = Math.sin(adimNo * 0.09 + i) * 0.5, hedef = Math.atan2(-dz, dx) + zig; let f = hedef - o.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); o.yon += sinir(f, -a.don * h, a.don * h);
      K[k] += Math.cos(o.yon) * o.v * h; K[k + 2] += -Math.sin(o.yon) * o.v * h;
    }
    K[k + 1] = zeminY(K[k], K[k + 2]); Q[q] = 0; Q[q + 2] = 0; Q[q + 1] = Math.sin((o.yon - o.on) / 2); Q[q + 3] = Math.cos((o.yon - o.on) / 2);
    if (rahat && o.v === 0) gec(o, adimNo, 0);
  }
  V[k] = (K[k] - x0) / h; V[k + 1] = (K[k + 1] - y0) / h; V[k + 2] = (K[k + 2] - z0) / h;
  return true;
}
