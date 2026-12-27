// Kamera: deliğin arkasında ve üstünde; ölçekle birlikte uzaklaşır, yönü harekete yumuşakça uyar. Sabit adımda ilerler, kaydı tutulur.
import * as M from '../cekirdek/mat.js';
// ln çapa göre eğriler: [log10(çap m), değer]
const egri = (E, x) => { if (x <= E[0][0]) return E[0][1]; for (let i = 1; i < E.length; i++) if (x < E[i][0]) { const [a, A] = E[i - 1], [b, B] = E[i], t = (x - a) / (b - a), s = t * t * (3 - 2 * t); return A + (B - A) * s; } return E[E.length - 1][1]; };
export const UZAKLIK = [[-1.3, 12.5], [-0.93, 11.8], [-0.72, 16.4], [-0.25, 16], [0, 10.7], [0.2, 10.4], [1, 10], [2, 9.6], [3, 9], [4, 8.6]]; // R cinsinden
export const EGIM = [[-1.3, 7.5], [-0.93, 9.9], [-0.84, 18], [-0.7, 28], [-0.25, 28], [0, 16], [0.2, 17], [0.8, 19.5], [1.4, 23], [2.2, 24], [3, 23], [4, 25]]; // derece: yerde açılan iz de görünsün
export const FOV = [[-1.3, 36], [-0.3, 42], [0.6, 48], [2, 50], [3.5, 52]];
// Olay kamerasına geçiş: göz deliğin çevresinden yatayda dolanır (yön açısı ve yükseklik açısı ayrı ayrı, uzaklık ln'de ara değer): ne diskin içinden ne tepeden geçer. w 0..1; h.don: +1/-1 ise büyük dönüşte hep o yandan
export const kameraGecis = (kam, d, h, w) => { if (w <= 0) return kam; const k = d.k, a = M.cikar(kam.goz, k), b = M.cikar(h.goz, k), la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, ya = Math.atan2(a[2], a[0]), ea = Math.asin(M.sinir(a[1] / la, -1, 1)), eb = Math.asin(M.sinir(b[1] / lb, -1, 1)); let f = Math.atan2(b[2], b[0]) - ya; f = Math.atan2(Math.sin(f), Math.cos(f)); if (h.don > 0 && f < -1.05) f += 2 * Math.PI; if (h.don < 0 && f > 1.05) f -= 2 * Math.PI;
  const yo = ya + f * w, el = M.lerp(ea, eb, w), y = [Math.cos(yo) * Math.cos(el), Math.sin(el), Math.sin(yo) * Math.cos(el)], l = Math.exp(M.lerp(Math.log(la), Math.log(lb), w)), g = M.ekle(k, y, l);
  // bakış noktası deliğe göre, uzaklığa oranlı ve kameranın kendi eksenlerinde ara değer: delik geçiş boyunca kadrajdan çıkmaz
  const yerel = (v, az) => { const c = Math.cos(az), s = Math.sin(az); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }, dunya = (v, az) => { const c = Math.cos(az), s = Math.sin(az); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; }, ha = yerel(M.carp(M.cikar(kam.hedef, k), 1 / la), ya), hb = yerel(M.carp(M.cikar(h.hedef, k), 1 / lb), ya + f);
  return { goz: g, hedef: M.ekle(k, dunya(M.karis(ha, hb, w), yo), l), fov: M.lerp(kam.fov, h.fov ?? kam.fov, w), yakin: M.lerp(kam.yakin, h.yakin ?? kam.yakin, w), diskK: M.lerp(1, h.diskK ?? 1, w) }; };
// olay başında hangi yandan dolanılacağı: göz (olay) ile takip kamerasının (yön açısı yon) yatay açı farkının işareti; olay boyunca sabit kalır
export const donYan = (goz, k, yon) => { const f = Math.atan2(goz[2] - k[2], goz[0] - k[0]) - yon - Math.PI; return Math.sin(f) < 0 ? -1 : 1; };
export const KN = 9; // kayıt: yön, eğim, uzaklık, fov, bakış xyz, yakınlık, yumuşak R
export function kameraKur({ yon = Math.PI, dik = false } = {}) {
  const C = { yon, yonHiz: 0, R: 0.025, eg: 0, zoom: 1, bak: null, kayit: new Float32Array(KN * 60 * 60 * 12), n: 0, dik };
  // büyük lokmada kısa bir sarsıntı ve açı genişlemesi (kayda girer, geri sararken de oynar)
  C.guc = 0; C.vur = (oran) => { C.guc = Math.max(C.guc, M.sinir((oran - 0.9) / 3.2, 0, 1)); };
  C.sik = 1; C.adim = (dt, delik, istek, teker, engel) => {
    const l10 = Math.log10(Math.max(2 * delik.R, 1e-3)); C.zoom = M.sinir(C.zoom * Math.exp(teker * 0.12), 0.7, 1.6);
    const oran = delik.R / (C.R || delik.R), k = 1 - Math.exp(-dt * (1.9 - 0.5 * M.yumusak(0.05, 0.3, l10) * M.yumusak(1.0, 0.75, l10) + 9 * Math.max(0, oran - 1.22))); C.R = C.R ? C.R * Math.pow(delik.R / C.R, k) : delik.R;
    const hz = Math.hypot(delik.hiz[0], delik.hiz[2]), en = delik.R * 8; // yön: hız vektörüne doğru dön
    if (hz > delik.R * 0.5) { const h = Math.atan2(delik.hiz[2], delik.hiz[0]); let f = h - C.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); const geride = Math.abs(f) > 2.3 ? 0.15 : 1; const ol = Math.sign(f) * Math.max(0, Math.abs(f) - 0.09), by = M.yumusak(1.1, 1.6, l10); C.yonHiz += ((M.sinir(ol, -1.1 + 0.25 * by, 1.1 - 0.25 * by) * (1.05 - 0.3 * by) * Math.min(1, hz / en) * geride) - C.yonHiz) * (1 - Math.exp(-dt * 3)); } else C.yonHiz *= Math.exp(-dt * 3);
    C.yon += C.yonHiz * dt; if (C.cek != null && hz > delik.R) { let f = C.cek - C.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); C.yon += M.sinir(f, -0.6, 0.6) * dt; } /* sıradaki durak yavaşça 'ileri' olur */ const eg = (egri(EGIM, l10) + (C.dik ? 15 * (1 - M.yumusak(-0.35, 0.7, l10)) : 0)) * Math.PI / 180, /* dikey ekranda masaya biraz daha yukarıdan bakılır: alt yarı boş yere değil tablaya düşer */ uz = egri(UZAKLIK, l10) * C.R * C.zoom * (C.dik ? 1.45 : 1), fv = egri(FOV, l10) * Math.PI / 180, fov = C.dik ? Math.min(1.19, Math.max(fv * 1.25, 2 * Math.atan(Math.tan(0.31) / Math.max(0.3, C.oran || 0.46)))) : fv;
    const ileri = [Math.cos(C.yon), 0, Math.sin(C.yon)], on = 1.6 + 0.12 * Math.min(1, hz / en) * 8; const b = [delik.k[0] + ileri[0] * C.R * on, delik.k[1] + C.R * 1.45, delik.k[2] + ileri[2] * C.R * on];
    if (!C.bak) C.bak = b; const q = 1 - Math.exp(-dt * 7); C.bak = C.bak.map((x, i) => x + (b[i] - x) * q);
    let ez = uz, egs = eg; if (engel) { /* göz bir duvara gelecekse önce yükselir, ancak sonra sokulur */ let en = 0, ek = 0; for (const a of [0, 0.16, 0.32, 0.48, 0.64]) { const c = Math.cos(eg + a), g = [C.bak[0] - Math.cos(C.yon) * c * uz, C.bak[1] + Math.sin(eg + a) * uz, C.bak[2] - Math.sin(C.yon) * c * uz], t = engel(C.bak, g, C.R); if (t > en + 0.05) { en = t; ek = a; } if (t >= 1) break; } en = Math.max(0.62, en); const e0 = C.egK || 0; C.egK = e0 + (ek - e0) * (1 - Math.exp(-dt * (ek > e0 ? 5 : 1.1))); C.sik += (en - C.sik) * (1 - Math.exp(-dt * (en < C.sik ? 5 : 1.4))); } ez = uz * C.sik; egs = eg + (C.egK || 0); C.guc *= Math.exp(-dt * 3.4); C.sar = (C.sar || 0) + dt; const g2 = C.guc * C.guc, a = C.R * 0.16 * g2, w = C.sar * 6.283, sal = [a * Math.sin(w * 7.3 + 1), a * Math.sin(w * 8.9), a * Math.sin(w * 6.1 + 2)]; C.simdi = [C.yon, egs, ez * (1 - 0.05 * C.guc), fov * (1 + 0.075 * C.guc), C.bak[0] + sal[0], C.bak[1] + sal[1], C.bak[2] + sal[2], C.zoom, C.R];
  };
  C.yaz = (i) => { if ((i + 1) * KN > C.kayit.length) { const y = new Float32Array(C.kayit.length * 2); y.set(C.kayit); C.kayit = y; } C.kayit.set(C.simdi, i * KN); C.n = i + 1; };
  C.oku = (f) => { const i = M.sinir(Math.floor(f), 0, C.n - 1), j = Math.min(i + 1, C.n - 1), t = f - i, o = []; for (let k = 0; k < KN; k++) o.push(C.kayit[i * KN + k] + (C.kayit[j * KN + k] - C.kayit[i * KN + k]) * t); return o; };
  C.don = (i) => { const s = C.oku(i); C.yon = s[0]; C.yonHiz = 0; C.bak = [s[4], s[5], s[6]]; C.zoom = s[7]; C.R = s[8]; C.sik = 1; C.egK = 0; C.guc = 0; C.simdi = s; }; // kayıttan sür
  // disk ekseni: bakışa göre neredeyse tam yandan (4,5°) ve çok hafif yatık: bant gölgenin ortasından geçer, kanatlar iki yana uzanır (kısa ve eğik disk göze benziyordu)
  C.eksen = (kam, dk) => { const d = M.birim(M.cikar(dk, kam.goz)), h = Math.hypot(d[0], d[2]) || 1e-6, p = Math.atan2(-d[1], h), t = p - 4.5 * Math.PI / 180, y = [d[0] / h * Math.sin(t), Math.cos(t), d[2] / h * Math.sin(t)]; return M.birim(M.qDondur(M.qEksen(d, -0.08), y)); };
  C.goz = (s, yerY = () => -1e9) => { const [yon, eg, uz, fov, bx, by, bz] = s, c = Math.cos(eg); let g = [bx - Math.cos(yon) * c * uz, by + Math.sin(eg) * uz, bz - Math.sin(yon) * c * uz]; const y = yerY(g[0], g[2]) + uz * 0.06; if (g[1] < y) g = [g[0], y, g[2]]; return { goz: g, hedef: [bx, by, bz], fov, yakin: Math.max(uz * 0.03, 0.004) }; };
  return C;
}
