// Çınar iskeleti: elle kurulan gövde + ana dallar, üstüne uzay sömürgeleştirme; da Vinci kalınlıkları; sürgün ve yapraklar.
// Saf JS (Node ve tarayıcı). Ağaç yerel ekseninde üretilir: kök (0,0,0), y yukarı.
import { zar, sinir, yumusak, birim, capraz, nokta } from '../cekirdek/mat.js';

export const CINAR = { tohum: 11, boy: 14.2, tac: 8.2, govdeR: 0.56, ilkDal: 3.3, anaDal: 6, cekici: 3400, adim: 0.34, etki: 2.7, oldur: 0.62, yaprak: 43000, yaprakBoy: [0.13, 0.225], sade: false, etek: 2.95, altOrta: 5.6, yakinOlcut: null, aciklik: null, sarkik: null, ton: 0.58 };
export const GENC = { tohum: 5, boy: 7.4, tac: 2.5, govdeR: 0.095, ilkDal: 2.3, anaDal: 5, cekici: 620, adim: 0.24, etki: 1.7, oldur: 0.45, yaprak: 4200, yaprakBoy: [0.10, 0.17], etek: 2.6, altOrta: 2.9, ton: 0.5 };

// Ucuz 3B değer gürültüsü (0..1)
const kr = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function gur3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const L = (p, q, t) => p + (q - p) * t; return L(L(L(kr(i, j, k), kr(i + 1, j, k), a), L(kr(i, j + 1, k), kr(i + 1, j + 1, k), a), b), L(L(kr(i, j, k + 1), kr(i + 1, j, k + 1), a), L(kr(i, j + 1, k + 1), kr(i + 1, j + 1, k + 1), a), b), c); }

export function cinarUret(secenek = {}) {
  const o = { ...CINAR, ...secenek }, Z = zar(o.tohum), T = o.tac, H = o.boy;
  const X = [], Y = [], Zz = [], ata = []; const ekleN = (x, y, z, a) => { X.push(x); Y.push(y); Zz.push(z); ata.push(a); return X.length - 1; };
  // --- açıklık: bardağa giden güneş huzmesi (yerel eksende nokta + yön), çevresi boş bırakılır
  const A = o.aciklik, huzme = (x, y, z) => { if (!A) return 9; const dx = x - A.nokta[0], dy = y - A.nokta[1], dz = z - A.nokta[2], s = dx * A.yon[0] + dy * A.yon[1] + dz * A.yon[2]; if (s < 0) return 9; return Math.hypot(dx - s * A.yon[0], (dy - s * A.yon[1]) * (A.dikey || 1), dz - s * A.yon[2]) / A.yaricap; };
  // --- gövde
  let n = ekleN(0, -0.25, 0, -1); const ds = o.adim, egik = [Z.ara(-.1, .1), Z.ara(-.1, .1)], govde = [n]; let x = 0, z = 0;
  const gTop = o.ilkDal * 1.42; for (let y = ds - 0.25; y < gTop; y += ds) { const t = y / gTop; x = egik[0] * t * gTop + Math.sin(y * 1.1 + 1) * 0.10 * o.govdeR / .56; z = egik[1] * t * gTop + Math.sin(y * 0.8) * 0.13 * o.govdeR / .56; n = ekleN(x, y, z, n); govde.push(n); }
  // --- ana dallar: kıvrımlı, dışa ve yukarı
  const uclar = []; const donus = Z() * 6.28;
  for (let i = 0; i <= o.anaDal; i++) {
    const tepe = i === o.anaDal, y0 = tepe ? gTop : o.ilkDal + (gTop - o.ilkDal) * (i / o.anaDal) * .95; let g = govde[0]; for (const k of govde) if (Y[k] <= y0 + .01) g = k;
    let az = donus + i * 2.399 + Z.ara(-.25, .25), el = tepe ? 1.3 : Z.ara(.32, .72) + i / o.anaDal * .3; const uz = T * (tepe ? .5 : Z.ara(.5, .7)); let p = [X[g], Y[g], Zz[g]], son = g; const f1 = Z() * 6, f2 = Z() * 6;
    for (let s = ds; s < uz; s += ds) { const a = az + Math.sin(s * 1.25 + f1) * .42, e = el + Math.sin(s * 1.0 + f2) * .34 + (tepe ? 0 : .16 * (1 - s / uz)); p = [p[0] + Math.cos(e) * Math.cos(a) * ds, p[1] + Math.sin(e) * ds, p[2] + Math.cos(e) * Math.sin(a) * ds]; son = ekleN(...p, son); }
    uclar.push(son);
  }
  // --- çekiciler: kubbe zarf, etekleri sarkık, içi boşluklu (kümeli taç)
  const cx = [], cy = [], cz = [], f = 2.9 / T; let dene = 0; const orta = o.ilkDal * 1.25, sek = Z() * 100;
  const zarf = (x, y, z) => { const a = Math.atan2(z, x), kol = 1 + .13 * Math.sin(a * 2 + 1.2) + .09 * Math.sin(a * 5 + .4), r = Math.hypot(x, z) / (T * kol); if (r > 1) return 0; const ust = orta + (H - orta) * Math.pow(1 - r * r, .55), alt = o.altOrta + (o.etek - o.altOrta) * yumusak(.35, .95, r); if (y > ust || y < alt) return 0; return Math.max(.32, yumusak(.35, .95, Math.max(r, (y - orta) / (H - orta)))); };
  while (cx.length < o.cekici && dene++ < o.cekici * 40) { const x = Z.ara(-1.2, 1.2) * T, z = Z.ara(-1.2, 1.2) * T, y = Z.ara(o.etek, H); const w = zarf(x, y, z); if (w <= 0 || Z() > w) continue; if (gur3(x * f + sek, y * f * 1.25, z * f) < .43) continue; if (huzme(x, y, z) < 1.15) continue; cx.push(x); cy.push(y); cz.push(z); }
  // sarkık etek: güneş tarafında alçak dallar; masalara benekli ışığı bunlar düşürür
  if (o.sarkik) { const S = o.sarkik, a0 = Math.atan2(S.yon[2], S.yon[0]); for (let i = 0, d = 0; i < S.adet && d < S.adet * 20; d++) { const a = a0 + Z.ara(-1, 1) * S.aci, r = T * Math.sqrt(Z.ara(.22, 1.12)), x = Math.cos(a) * r, z = Math.sin(a) * r, y = S.alt + (S.ust - S.alt) * Z(); if (gur3(x * .55 + sek, y * .8, z * .55 + 9) < .47 || huzme(x, y, z) < 1.1) continue; cx.push(x); cy.push(y); cz.push(z); i++; } }
  // --- uzay sömürgeleştirme (çekici ızgarası üstünde artımlı en yakın)
  const N = cx.length, E = o.etki, Kc = E, I = new Map(), hc = (a, b, c) => (a + 64) * 16384 + (b + 64) * 128 + (c + 64), yakin = new Int32Array(N).fill(-1), uzk = new Float32Array(N).fill(E * E), olu = new Uint8Array(N), od2 = o.oldur * o.oldur;
  for (let i = 0; i < N; i++) { const h = hc(Math.floor(cx[i] / Kc), Math.floor(cy[i] / Kc), Math.floor(cz[i] / Kc)); (I.get(h) || I.set(h, []).get(h)).push(i); }
  const isle = (k) => { const a = Math.floor(X[k] / Kc), b = Math.floor(Y[k] / Kc), c = Math.floor(Zz[k] / Kc); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (let l = c - 1; l <= c + 1; l++) { const L = I.get(hc(i, j, l)); if (!L) continue; for (let q = 0; q < L.length; q++) { const m = L[q]; if (olu[m]) { L[q] = L[L.length - 1]; L.pop(); q--; continue; } const dx = cx[m] - X[k], dy = cy[m] - Y[k], dz = cz[m] - Zz[k], d = dx * dx + dy * dy + dz * dz; if (d < od2) { olu[m] = 1; continue; } if (d < uzk[m]) { uzk[m] = d; yakin[m] = k; } } } };
  for (let k = Math.floor(o.ilkDal / ds * .9); k < X.length; k++) isle(k);
  const gx = new Float32Array(30000), gy = new Float32Array(30000), gz = new Float32Array(30000), gn = new Uint16Array(30000), denendi = new Uint8Array(30000);
  for (let tur = 0; tur < 90; tur++) {
    const etkin = []; for (let m = 0; m < N; m++) { if (olu[m] || yakin[m] < 0) continue; const k = yakin[m], d = Math.sqrt(uzk[m]) || 1; if (!gn[k]) etkin.push(k); gx[k] += (cx[m] - X[k]) / d; gy[k] += (cy[m] - Y[k]) / d; gz[k] += (cz[m] - Zz[k]) / d; gn[k]++; }
    if (!etkin.length || X.length > 14000) break; let buyudu = 0;
    for (const k of etkin) { const l = Math.hypot(gx[k], gy[k], gz[k]); if (l > .15 && denendi[k] < 3) { denendi[k]++; const a = ata[k], tx = X[k] - X[a], ty = Y[k] - Y[a], tz = Zz[k] - Zz[a]; const v = birim([gx[k] / l + tx / ds * .35 + Z.ara(-.16, .16), gy[k] / l + ty / ds * .35 + Z.ara(-.16, .16) + .04, gz[k] / l + tz / ds * .35 + Z.ara(-.16, .16)]); const y = ekleN(X[k] + v[0] * ds, Y[k] + v[1] * ds, Zz[k] + v[2] * ds, k); isle(y); buyudu++; } gx[k] = gy[k] = gz[k] = 0; gn[k] = 0; }
    if (!buyudu) break;
  }
  // --- uç sayısı, kalınlık (da Vinci), ana çocuk
  const D = X.length, uc = new Float32Array(D), ana = new Int32Array(D).fill(-1), r = new Float32Array(D), derin = new Float32Array(D);
  const cocuk = new Uint8Array(D); for (let k = 1; k < D; k++) cocuk[ata[k]]++;
  for (let k = D - 1; k >= 0; k--) { if (!cocuk[k]) uc[k] = 1; if (k) { const a = ata[k]; uc[a] += uc[k]; if (ana[a] < 0 || uc[k] > uc[ana[a]]) ana[a] = k; } }
  const r0 = o.govdeR > .3 ? .0085 : .006, us = Math.log(o.govdeR / r0) / Math.log(uc[0]);
  for (let k = 0; k < D; k++) r[k] = r0 * Math.pow(uc[k], us); // r^(1/us) toplamı korunur
  for (let k = 1; k < D; k++) { const a = ata[k]; if (ana[a] === k && r[a] > .06 * o.govdeR / .56) r[k] = Math.max(r[k], r[a] * .915); } // ana hat ani incelmesin
  for (let k = D - 1; k > 0; k--) derin[ata[k]] = Math.max(derin[ata[k]], derin[k] + ds);
  for (let k = 0; k < D; k++) r[k] *= .82 + .18 * Math.min(1, derin[k] / 1.5); // uca doğru incelme
  for (let t = 0; t < 2; t++) for (let k = 1; k < D; k++) { const a = ata[k], c = ana[k]; if (c < 0 || r[k] > .3) continue; X[k] += ((X[a] + X[c]) / 2 - X[k]) * .45; Y[k] += ((Y[a] + Y[c]) / 2 - Y[k]) * .45; Zz[k] += ((Zz[a] + Zz[c]) / 2 - Zz[k]) * .45; }
  // --- esneklik: kökten uca biriken sallanma payı (metre ölçeğinde)
  const es = new Float32Array(D); for (let k = 1; k < D; k++) { const a = ata[k]; es[k] = es[a] + ds * .012 / (r[k] + .012) * .5 + ds * .004; }
  // --- zincirler
  const zincir = []; for (let k = 0; k < D; k++) { const a = ata[k]; if (k === 0 || ana[a] !== k) { const L = k === 0 ? [] : [a]; for (let q = k; q >= 0; q = ana[q]) L.push(q); if (L.length > 1) zincir.push(L); } }

  // --- sürgün ve yapraklar
  const yp = [], sg = []; const ince = []; const rs = o.govdeR > .3 ? .021 : .012; for (let k = 1; k < D; k++) if (r[k] < rs && Y[k] > o.etek * .8) ince.push(k);
  const ortYap = 7.2, gerek = o.yaprak / ortYap, oran = gerek / ince.length; const yv = [];
  // sürgün: P'den v yönünde zikzak, almaşık yapraklı. sark: uca doğru eğilme
  const surgun = (P, v, uz, ns, ek, k, sark = .055) => {
      const noktalar = [[...P]];  let kapali = false; let dik = birim(capraz(v, [0, 1, .01])); const kume = gur3(P[0] * .35 + 7, P[1] * .35, P[2] * .35 + 3), rast = Z(); const ilk = yv.length;
      for (let s = 1; s <= ns; s++) {
        const is = s % 2 ? 1 : -1; const zg = .16 * is; v = birim([v[0] + dik[0] * zg, v[1] - sark + Z.ara(-.05, .05), v[2] + dik[2] * zg]); const l = uz / ns; P[0] += v[0] * l; P[1] += v[1] * l; P[2] += v[2] * l; const hz = huzme(P[0], P[1], P[2]); if (hz < 1 + .25 * (gur3(P[0] * 3, P[1] * 3, P[2] * 3) - .5)) { kapali = true; break; } noktalar.push([...P]);
        // yaprak: sap yana-dışa, ayası göğe dönük, ucu sarkık
        const son = s === ns, sap = birim([v[0] * (son ? 1 : .55) + dik[0] * is * .9 + Z.ara(-.3, .3), v[1] * .4 + Z.ara(-.25, .35), v[2] * (son ? 1 : .55) + dik[2] * is * .9 + Z.ara(-.3, .3)]);
        const uy = birim([sap[0], sap[1] - Z.ara(.15, 1.0), sap[2]]); let nr = [Z.ara(-.6, .6) + X[k] * .035, 1.0 + Z.ara(-.4, .2), Z.ara(-.6, .6) + Zz[k] * .035]; const e = nokta(nr, uy); nr = birim([nr[0] - uy[0] * e, nr[1] - uy[1] * e, nr[2] - uy[2] * e]);
        const b = (o.yaprakBoy[0] + (o.yaprakBoy[1] - o.yaprakBoy[0]) * Math.pow(Z(), .8)) * (son ? .72 : 1) * (s === 1 ? .9 : 1);
        const ton = sinir(o.ton + (kume - .5) * 1.0 + (rast - .5) * .22 + Z.ara(-.16, .16) + (Z() < .07 ? .3 : 0) + (P[1] / H - .5) * .16, 0.02, .99);
        yv.push([P[0], P[1], P[2], uy, nr, b, ton, ek + (uz * s / ns) * .8, Z(), Z()]);
      }
      if (noktalar.length > 1) sg.push({ n: noktalar, e: ek, u: uz, r: Math.min(r[k] * .8, .0045 + uz * .003) }); if (kapali && yv.length - ilk < 2) { yv.length = ilk; }
  };
  for (const k of ince) {
    let kac = Math.floor(oran) + (Z() < oran % 1 ? 1 : 0); if (!cocuk[k]) kac += 1; const a = ata[k], tv = birim([X[k] - X[a], Y[k] - Y[a], Zz[k] - Zz[a]]);
    for (let q = 0; q < kac; q++) {
      const ucMu = !cocuk[k] && q === 0, yan = birim(capraz(tv, [Z.ara(-1, 1), Z.ara(-1, 1), Z.ara(-1, 1)])); const ac = ucMu ? .15 : Z.ara(.6, 1.15);
      let v = birim([tv[0] * Math.cos(ac) + yan[0] * Math.sin(ac), tv[1] * Math.cos(ac) + yan[1] * Math.sin(ac) + .12, tv[2] * Math.cos(ac) + yan[2] * Math.sin(ac)]);
      const kt = Z(), P = [X[a] + (X[k] - X[a]) * kt, Y[a] + (Y[k] - Y[a]) * kt, Zz[a] + (Zz[k] - Zz[a]) * kt]; if (ucMu) { P[0] = X[k]; P[1] = Y[k]; P[2] = Zz[k]; }
      surgun(P, v, Z.ara(.32, .78), Z.tam(5, 9), es[a] + (es[k] - es[a]) * kt, k);
    }
  }
  // masanın üstüne yaprak gölgesi: hedef noktaların güneş ışınına en yakın ince daldan birer sürgün uzatılır
  if (A && A.hedef) for (const h of A.hedef) { let en = 1.5, sk = -1, q = 0; for (const k of ince) { const dx = X[k] - h[0], dy = Y[k] - h[1], dz = Zz[k] - h[2], t = dx * A.yon[0] + dy * A.yon[1] + dz * A.yon[2]; if (t < 5 || t > 17) continue; const d = Math.hypot(dx - t * A.yon[0], dy - t * A.yon[1], dz - t * A.yon[2]) + Math.abs(t - 9) * .03; if (d < en) { en = d; sk = k; q = t; } } if (sk < 0) continue; q += .25; const B = [h[0] + A.yon[0] * q, h[1] + A.yon[1] * q, h[2] + A.yon[2] * q], v = [B[0] - X[sk], B[1] - Y[sk], B[2] - Zz[sk]], l = Math.hypot(...v); surgun([X[sk], Y[sk], Zz[sk]], [v[0] / l, v[1] / l + .05, v[2] / l], l + .08, Math.max(4, Math.min(12, Math.round(l / .085))), es[sk], sk, .008); }
  // --- gökyüzü görünürlüğü: yaprak yoğunluğu ızgarasında yukarı/yana kaba yürüyüş
  const hB = .6, gw = Math.ceil(T * 2.8 / hB), gh = Math.ceil((H + 2) / hB), iz = new Float32Array(gw * gw * gh), yk = T * 1.4; const hi = (x, y, z) => { const a = Math.floor((x + yk) / hB), b = Math.floor(y / hB), c = Math.floor((z + yk) / hB); return a < 0 || b < 0 || c < 0 || a >= gw || b >= gh || c >= gw ? -1 : (b * gw + c) * gw + a; };
  for (const v of yv) { const i = hi(v[0], v[1], v[2]); if (i >= 0) iz[i] += v[5] * v[5] * .42; }
  const YON = new Float32Array([0, 1, 0, .7, .7, 0, -.7, .7, 0, 0, .7, .7, 0, .7, -.7, .95, .2, .2, -.95, .2, -.2].map(x => x * 1.35)), us1 = -.9 * 1.12 / (hB * hB);
  const gokGor = (x, y, z) => { const X0 = (x + yk) / hB, Y0 = y / hB, Z0 = (z + yk) / hB; let s = 0; for (let d = 0; d < 21; d += 3) { let t = 0; for (let k = .5; k < 6; k++) { const a = (X0 + YON[d] * k) | 0, b = (Y0 + YON[d + 1] * k) | 0, c = (Z0 + YON[d + 2] * k) | 0; if (a >= 0 && c >= 0 && a < gw && c < gw && b < gh) t += iz[(b * gw + c) * gw + a]; } s += Math.exp(t * us1); } return s / 7; };
  // karıştır: herhangi bir önek düzgün alt kümedir (LOD). Yakın öbek öne.
  for (let i = yv.length - 1; i > 0; i--) { const j = Math.floor(Z() * (i + 1)); const t = yv[i]; yv[i] = yv[j]; yv[j] = t; }
  if (yv.length > o.yaprak) yv.length = o.yaprak;
  let yakinSay = 0; if (o.yakinOlcut) { const a = [], b = []; for (const v of yv) (o.yakinOlcut(v) ? a : b).push(v); yakinSay = a.length; yv.length = 0; for (const v of a) yv.push(v); for (const v of b) yv.push(v); }
  const PK = paketAc(yv.length); for (let i = 0; i < yv.length; i++) { const v = yv[i]; paketYaz(PK, i, v[0], v[1], v[2], v[5], v[3], v[4], v[6], v[8], v[9], gokGor(v[0], v[1], v[2]), v[7], .02 + .42 * v[8], .25 + .4 * v[9], 0); } const ornek = PK.B;
  const dal = dalOrgu(o, { X, Y, Z: Zz, r, es, zincir, ata, sg, gokGor, Zr: Z });
  return { yaprak: ornek, yaprakSay: yv.length, yakinSay, dal, dugum: D, secenek: o, gokGor };
}

// Yaprak örneği 32 bayt: f32x4 konum+boy | i16x4 dördey | u8x4 (ton, r1, r2, gök) | u8x4 (esneklik/4 m, kopma sırası, kıvrım, tür)
const b8 = (x) => x <= 0 ? 0 : x >= 1 ? 255 : (x * 255 + .5) | 0;
export function yaprakPaket(L) { const P = paketAc(L.length); for (let i = 0; i < L.length; i++) { const y = L[i], k = y.k; paketYaz(P, i, k[0], k[1], k[2], y.boy, y.uc, y.n, y.ton, y.r1, y.r2, y.gok, y.esnek || 0, y.kopma ?? .3, y.kivrim ?? (.25 + .4 * y.r2), y.tur || 0); } return P.B; }
const paketAc = (n) => { const B = new ArrayBuffer(n * 32); return { B, F: new Float32Array(B), S: new Int16Array(B), U: new Uint8Array(B) }; };
function paketYaz({ F, S, U }, i, x, y, z, boy, v, n, ton, r1, r2, gok, esnek, kopma, kivrim, tur) {
  const f = i * 8, s = i * 16 + 8, u = i * 32 + 24, c0 = n[0], c1 = n[1], c2 = n[2], b0 = v[0], b1 = v[1], b2 = v[2], a0 = b1 * c2 - b2 * c1, a1 = b2 * c0 - b0 * c2, a2 = b0 * c1 - b1 * c0, t = a0 + b1 + c2; let X, Y, Z, W;
  if (t > 0) { X = b2 - c1; Y = c0 - a2; Z = a1 - b0; W = 1 + t; } else if (a0 > b1 && a0 > c2) { X = 1 + a0 - b1 - c2; Y = b0 + a1; Z = c0 + a2; W = b2 - c1; } else if (b1 > c2) { X = b0 + a1; Y = 1 + b1 - a0 - c2; Z = c1 + b2; W = c0 - a2; } else { X = c0 + a2; Y = c1 + b2; Z = 1 + c2 - a0 - b1; W = a1 - b0; }
  const l = 32767 / Math.hypot(X, Y, Z, W); F[f] = x; F[f + 1] = y; F[f + 2] = z; F[f + 3] = boy; S[s] = X * l; S[s + 1] = Y * l; S[s + 2] = Z * l; S[s + 3] = W * l;
  U[u] = b8(ton); U[u + 1] = b8(r1); U[u + 2] = b8(r2); U[u + 3] = b8(gok); U[u + 4] = b8(esnek / 4); U[u + 5] = b8(kopma); U[u + 6] = b8(kivrim); U[u + 7] = tur;
}

// Dal örgüsü: zincir başına boru; kalın olanlar budaklı, tabanda kök payandası, birleşimde etekli.
// Köşe: konum3 normal3 uv2 (u: boy, v: çevre, m) | esnek, gok | merkez3, rastgele | kopma, yaricap
function dalOrgu(o, S) {
  const { X, Y, Z, r, es, zincir, sg, gokGor, Zr } = S; const NK = sg.length * 16 + zincir.reduce((t, L) => t + (L.length * 5 + 2) * (r[L[1]] > .14 || L[0] === 0 ? 46 : r[L[1]] > .06 ? 15 : 9), 0) + 4096, K = new Float32Array(NK * 3), Nn = new Float32Array(NK * 3), U = new Float32Array(NK * 2), E = new Float32Array(NK * 4), C = new Float32Array(NK * 4), Dz = new Uint32Array(NK * 6); let koseSay = 0, dn = 0;
  const kose = (p, n, u, v, e, g, c, rs, kp, yr) => { const i = koseSay++, a = i * 3, b = i * 4; K[a] = p[0]; K[a + 1] = p[1]; K[a + 2] = p[2]; Nn[a] = n[0]; Nn[a + 1] = n[1]; Nn[a + 2] = n[2]; U[i * 2] = u; U[i * 2 + 1] = v; E[b] = e; E[b + 1] = g; E[b + 2] = kp; E[b + 3] = yr; C[b] = c[0]; C[b + 1] = c[1]; C[b + 2] = c[2]; C[b + 3] = rs; return i; };
  const bud = []; for (let i = 0; i < 16; i++) bud.push([Zr() * 6.28, Zr.ara(.3, o.ilkDal * 1.3), 0, Zr.ara(.13, .34)]); for (const q of bud) q[2] = q[3] * Zr.ara(.22, .42) * o.govdeR / .56; const s1 = Zr() * 50; const inceEsik = o.govdeR > .3 ? .0 : .0;
  const boru = (P, R, Es, kenar, kaba, govdeMi, Rp, kopUst) => { // P: [[x,y,z]], R, Es dizileri
    const n = P.length; let d = birim([P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]]); let a = birim(capraz(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); let s = 0; const ilk = koseSay, grup = [];
    const ras = Zr(); let parca = 0, merkez = P[0]; const halkaP = [];
    for (let i = 0; i < n; i++) {
      const q = P[i], t = birim([P[Math.min(n - 1, i + 1)][0] - P[Math.max(0, i - 1)][0], P[Math.min(n - 1, i + 1)][1] - P[Math.max(0, i - 1)][1], P[Math.min(n - 1, i + 1)][2] - P[Math.max(0, i - 1)][2]]); const e = nokta(a, t); a = birim([a[0] - t[0] * e, a[1] - t[1] * e, a[2] - t[2] * e]); const b = capraz(t, a); if (i) s += Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1], q[2] - P[i - 1][2]);
      if (i % 4 === 0) { merkez = P[Math.min(n - 1, i + 2)]; parca = kr(i, Math.floor(ras * 1e6), 7); }
      let rr = R[i]; if (Rp) rr = Math.min(Math.max(rr, Rp * .96), rr * (1 + .95 * Math.exp(-Math.max(0, s - Rp * .62) / (rr * 1.35 + .004)))); const g = kenar > 4 ? gokGor(q[0], q[1], q[2]) : gokGor(q[0], q[1], q[2]); const kop = sinir(.45 + kopUst * Math.pow(R[i] / o.govdeR, .4) * .55, 0, 1), sat = [];
      for (let j = 0; j <= kenar; j++) {
        const f = j / kenar * Math.PI * 2, c = Math.cos(f), w = Math.sin(f), nn = [a[0] * c + b[0] * w, a[1] * c + b[1] * w, a[2] * c + b[2] * w]; let R2 = rr;
        if (kaba) { const px = q[0] + nn[0] * rr, py = q[1] + nn[1] * rr, pz = q[2] + nn[2] * rr, fr = .85 / Math.max(.12, rr); R2 *= 1 + (gur3(px * fr + s1, py * fr * .55, pz * fr) - .5) * .34 + (gur3(px * fr * 2.7, py * fr * 1.5 + s1, pz * fr * 2.7) - .5) * .13; }
        if (govdeMi) { const y = q[1], fl = Math.exp(-Math.max(0, y + .05) / .42); R2 *= 1 + fl * (.38 + .5 * Math.pow(.5 + .5 * Math.sin(f * 3 + 1 + Math.sin(f * 2) * .8), 1.6)) + .10 * Math.exp(-y / 2.4) * Math.sin(f * 5 + y * .5 + Math.sin(y * 1.3)); for (const B of bud) { const da = Math.atan2(Math.sin(f - B[0]), Math.cos(f - B[0])) * rr, dy = y - B[1]; R2 += B[2] * Math.exp(-(da * da + dy * dy) / (B[3] * B[3])); } }
        sat.push([q[0] + nn[0] * R2, q[1] + nn[1] * R2, q[2] + nn[2] * R2, nn]);
      }
      halkaP.push({ sat, s, rr, e: Es[i], g, kop, merkez, parca });
    }
    for (let i = 0; i < n; i++) { const h = halkaP[i]; for (let j = 0; j <= kenar; j++) { let nn = h.sat[j][3]; if (kenar > 5) { const u = halkaP[Math.min(n - 1, i + 1)].sat[j], v = halkaP[Math.max(0, i - 1)].sat[j], jj = j % kenar, p = h.sat[(jj + 1) % kenar], m = h.sat[(jj + kenar - 1) % kenar]; const c = birim(capraz([p[0] - m[0], p[1] - m[1], p[2] - m[2]], [u[0] - v[0], u[1] - v[1], u[2] - v[2]])); nn = nokta(c, nn) < 0 ? [-c[0], -c[1], -c[2]] : c; } kose(h.sat[j], nn, h.s, j / kenar * 6.2832 * Math.max(.01, h.rr), h.e, h.g, h.merkez, h.parca, h.kop, h.rr); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < kenar; j++) { const p = ilk + i * (kenar + 1) + j, q = p + kenar + 1; Dz[dn++] = p; Dz[dn++] = p + 1; Dz[dn++] = q; Dz[dn++] = p + 1; Dz[dn++] = q + 1; Dz[dn++] = q; }
  };
  const yy = [0, 0, 0], nv = [0, 0, 0], ince = (P, R, Es, kenar, Rp, kopUst) => { // köşe başına nesne üretmeden ince boru
    const n = P.length, ilk = koseSay, ras = Zr(), m = P[n >> 1], g0 = gokGor(m[0], m[1], m[2]); let ax = 0, ay = 0, az = 0, s = 0; const d0 = Math.abs(P[1][1] - P[0][1]) > .9 * Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]); if (d0) ax = 1; else ay = 1;
    for (let i = 0; i < n; i++) {
      const u = P[Math.min(n - 1, i + 1)], w = P[Math.max(0, i - 1)], q = P[i]; let tx = u[0] - w[0], ty = u[1] - w[1], tz = u[2] - w[2], l = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; const e = ax * tx + ay * ty + az * tz; ax -= tx * e; ay -= ty * e; az -= tz * e; l = 1 / (Math.hypot(ax, ay, az) || 1); ax *= l; ay *= l; az *= l; const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
      if (i) s += Math.hypot(q[0] - w[0], q[1] - w[1], q[2] - w[2]); let rr = R[i]; if (Rp) rr *= 1 + .8 * Math.exp(-Math.max(0, s - Rp * .62) / (rr * 1.35 + .004)); const kop = sinir(.45 + kopUst * Math.pow(R[i] / o.govdeR, .4) * .55, 0, 1);
      for (let j = 0; j <= kenar; j++) { const f = j / kenar * Math.PI * 2, c = Math.cos(f), h = Math.sin(f); nv[0] = ax * c + bx * h; nv[1] = ay * c + by * h; nv[2] = az * c + bz * h; yy[0] = q[0] + nv[0] * rr; yy[1] = q[1] + nv[1] * rr; yy[2] = q[2] + nv[2] * rr; kose(yy, nv, s, f * .012, Es[i], g0, m, ras, kop, rr); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < kenar; j++) { const p = ilk + i * (kenar + 1) + j, q = p + kenar + 1; Dz[dn++] = p; Dz[dn++] = p + 1; Dz[dn++] = q; Dz[dn++] = p + 1; Dz[dn++] = q + 1; Dz[dn++] = q; }
  };
  zincir.sort((a, b) => r[b[1]] - r[a[1]]); const sinirI = [];
  for (const L of zincir) {
    const govdeMi = L[0] === 0, m = L.length, rb = r[L[1]], Rp = govdeMi ? 0 : r[L[0]]; const kenar = o.sade ? (govdeMi ? (o.govdeR > .3 ? 26 : 8) : rb > .14 ? 12 : rb > .06 ? 8 : rb > .03 ? 6 : 3) : govdeMi ? (o.govdeR > .3 ? 44 : 12) : rb > .14 ? 22 : rb > .06 ? 14 : rb > .03 ? 8 : rb > .014 ? 5 : 4; let P = L.map(k => [X[k], Y[k], Z[k]]), R = L.map((k, i) => i === 0 && !govdeMi ? rb : r[k]), Es = L.map(k => es[k]);
    if (rb > .03) { // Catmull-Rom ile sıklaştır
      const P2 = [], R2 = [], E2 = []; for (let i = 0; i < m - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(m - 1, i + 2)], kac = govdeMi ? (o.govdeR > .3 ? (o.sade ? 3 : 5) : 2) : o.sade ? 2 : rb > .14 ? 4 : rb > .06 ? 3 : 2; for (let q = 0; q < kac; q++) { const t = q / kac; P2.push([0, 1, 2].map(c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t))); R2.push(R[i] + (R[i + 1] - R[i]) * t); E2.push(Es[i] + (Es[i + 1] - Es[i]) * t); } } P2.push(P[m - 1]); R2.push(R[m - 1]); E2.push(Es[m - 1]); P = P2; R = R2; Es = E2;
    }
    R[R.length - 1] *= .45; if (kenar > 5) boru(P, R, Es, kenar, rb > .03, govdeMi, Rp, 1); else ince(P, R, Es, kenar, Rp, 1); if (rb <= .014 && sinirI[0] == null) sinirI[0] = dn;
  }
  const dalSon = dn;
  for (const s of sg) { const n = s.n, m = n.length, sec = m > 4 ? [n[0], n[Math.floor(m / 3)], n[Math.floor(m * 2 / 3)], n[m - 1]] : m > 2 ? [n[0], n[m >> 1], n[m - 1]] : n; ince(sec, sec.map((_, i) => s.r * (1 - .72 * i / (sec.length - 1))), sec.map((_, i) => s.e + s.u * .8 * i / (sec.length - 1)), 3, 0, .1); }
  return { konum: K.subarray(0, koseSay * 3), normal: Nn.subarray(0, koseSay * 3), uv: U.subarray(0, koseSay * 2), ozel: E.subarray(0, koseSay * 4), merkez: C.subarray(0, koseSay * 4), dizin: Dz.subarray(0, dn), dalSon, kalinSon: sinirI[0] ?? dalSon, malzeme: 'kabuk', tur: 'ahsap', damar: [1, 0, 0] };
}
