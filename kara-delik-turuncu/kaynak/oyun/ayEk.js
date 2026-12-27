// Büyük ölçek, Ay ve son: çap 900 m olunca Ay deliğe gelir, çatlar, halka olur, yutulur; ekran kararır. Her şey olay başından geçen sürenin fonksiyonu.
import * as M from '../cekirdek/mat.js'; import { gokAyar } from '../gok/gok.js'; import { ayOrgu, kayaOrgu } from '../ay/orgu.js'; import { ayDokuKur } from '../ay/doku.js'; import { buyukKur, egrilikW, sahteYukseklik, ufukEk } from '../ay/buyuk.js';
import { buyut } from '../fizik/buyume.js';
import { AN, AY_VS, AY_FS, KAYA_VS, KAYA_FS, TOZ_VS, TOZ_FS, HALKA_VS, HALKA_FS, SON_FS } from '../ay/glsl.js';
const yum = M.yumusak, DR = Math.PI / 180, YOK = 1e9;
const RM = 10.4, D1 = 32, ELEV = 18.5 * DR, ILKR = 0.0068; // Ay yarıçapı, son uzaklık (R), deliğe göre yükseklik, gökteki ilk açısal yarıçap
const AY0 = (() => { const e = 27 * DR, a = 118 * DR; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; })(); // gökteki yeri (gok.js ile aynı)
export const AY_BASLA = 900, AY_ERKEN = 800, KARANLIK = 1.7; // m çap; şehir tükendiyse erken başlangıç; AN.sus'tan kendiliğinden geri sarmaya (sn)
const DIK = () => innerHeight > innerWidth;
// olayın akışı: çizelge (AN) saniyeye sıkışır. Yaklaşma hızlı, parçalanma ağır; baştan simsiyaha ~9,3 sn
const V1 = 3.5, V2 = 3.05, S0 = 1.8, S1 = 3.2, akis = (s) => { if (s <= 0) return V1 * s; const w = S1 - S0, x = M.sinir((s - S0) / w, 0, 1); return V2 * s + (V1 - V2) * (Math.min(s, S0) + w * (x - x * x * x + x * x * x * x / 2)); }, akisTers = (t) => { let a = 0, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (akis(m) < t) a = m; else b = m; } return (a + b) / 2; }, SUS_S = akisTers(AN.sus);

export async function ayEk({ Mo, G, sehir, telefon }) {
  const gl = G.gl, bk = buyukKur(Mo), doku = ayDokuKur(G, { boy: telefon ? 768 : 1536 });
  const o = ayOrgu(telefon ? [{ seviye: 3, ust: 1, alt: 0.88, levha: 56, kat: 0 }, { seviye: 2, ust: 0.9, alt: 0.6, levha: 0, kat: 1 }, { seviye: 2, ust: 0.66, alt: 0.5, levha: 0, kat: 2 }] : [{ seviye: 4, ust: 1, alt: 0.90, levha: 150, kat: 0 }, { seviye: 3, ust: 0.915, alt: 0.62, levha: 0, kat: 1 }, { seviye: 3, ust: 0.66, alt: 0.5, levha: 0, kat: 2 }]);
  const hucre = G.doku({ w: o.en, h: o.sat, bicim: 'rgba32f', filtre: 'en_yakin', veri: o.hucre });
  const vao = gl.createVertexArray(); G.vao(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, o.kose, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.dizin, gl.STATIC_DRAW); G.vao(null);
  const PA = G.program({ ad: 'ay', vs: AY_VS, fs: AY_FS }), PK = G.program({ ad: 'ay küp', vs: AY_VS, fs: AY_FS, tanim: { KUP: true } }), PT = G.program({ ad: 'ay tozu', vs: TOZ_VS, fs: TOZ_FS }), PH = G.program({ ad: 'ay halkası', vs: HALKA_VS, fs: HALKA_FS }), PS = G.program({ ad: 'son', fs: SON_FS }), PY = G.program({ ad: 'ay kayası', vs: KAYA_VS, fs: KAYA_FS });
  const kaya = [1, 0].map(sv => { const g = kayaOrgu(sv), v = gl.createVertexArray(); G.vao(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); G.vao(null); return { v, n: g.length / 3 }; }), KAYA = telefon ? [[250, 0.10, 0.42, 3], [1500, 0.02, 0.10, 2]] : [[1300, 0.09, 0.50, 3.4], [9000, 0.018, 0.10, 2]];
  const TOZ = telefon ? 6000 : 30000, E = { T0: YOK, T1: YOK, yon: 0, Te: null, kamYon: 0, zorla: false, durum: { ayBasladi: false, ayBitti: false, son: 0, t: -1 }, zorlaGeri: false, programlar: [PA, PK, PT, PH, PS, PY, ...bk.programlar, ...doku.programlar], ucgen: o.dizin.length / 3 };

  // --- kapalı fonksiyonlar: t = olay başından geçen süre ---
  const hedefYon = () => { const y = E.yon + (DIK() ? 3.5 : 14) * DR; return [Math.cos(y) * Math.cos(ELEV), Math.sin(ELEV), Math.sin(y) * Math.cos(ELEV)]; };
  const merkez = (t) => { const h = hedefYon(), w = yum(0, AN.gel * 0.62, t); let y = M.birim(M.karis(AY0, h, w)); const a0 = Math.atan2(AY0[2], AY0[0]); let da = Math.atan2(h[2], h[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); const az = a0 + da * w, el = Math.asin(AY0[1]) + (ELEV - Math.asin(AY0[1])) * w + 0.20 * Math.sin(Math.PI * w); y = [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)];
    const x0 = M.sinir(t / AN.gel, 0, 1), x = x0 * x0 / (x0 + 0.12 * (1 - x0) + 1e-9), u = 1 - Math.pow(1 - x, 1.45), D = D1 * Math.pow(RM / ILKR / D1, 1 - u); return M.carp(y, Math.max(D, D1)); };
  const eksenler = (m, t) => { const d = M.birim(m), X = M.birim(M.capraz(d, [0, 1, 0])), Y = M.capraz(X, d), Z = M.carp(d, -1), a = 0.10 - 0.012 * Math.min(t, AN.kop), c = Math.cos(a), s = Math.sin(a), X2 = M.topla(M.carp(X, c), M.carp(Z, -s)), Z2 = M.topla(M.carp(X, s), M.carp(Z, c)); return [...X2, ...Y, ...Z2]; };
  const sonDeg = (t) => yum(AN.kapan, AN.sus, t);
  const kamAgir = (t) => yum(0.2, 5.6, t); // kamera Ay'a kalkar
  E.t = (T) => E.T0 < YOK ? akis(T - E.T0) : -1; const susT = () => E.T0 < YOK ? E.T0 + SUS_S + KARANLIK : YOK;
  // olay küçük delikle de başlasa yer aynı yuvarlaklıkta görünür: göz yüksekliği ve çap olay içinde büyütülmüş sayılır
  const yukS = (h, t) => t > 0 ? Math.max(h, h + (5200 - h) * yum(0, 6.5, t)) : h, capS = (c, t) => t > 0 ? Math.max(c, c + (2700 - c) * yum(0, 6.5, t)) : c;
  // kadraj: delik solda ve bütün, Ay sağ üstte; kamera ağır ağır sokulur ve yana kayar; sonda halka ortaya gelir
  const kadraj = (t) => { const x = M.sinir((t - 1.5) / 19, 0, 1), s = 0.6 * x + 0.4 * (0.5 - 0.5 * Math.cos(Math.PI * x)), q = yum(AN.kapan - 2.4, AN.sus, t), L = M.lerp; return DIK() ? { yon: (s - 0.5) * 5 * DR, uz: 10.8 - 1.4 * s, el: 25 * DR, p: L(-6, -21, q) * DR, sap: 2 * DR * (1 - q), fov: 74 * DR } : { yon: (s - 0.5) * 7.5 * DR, uz: 9.3 - 1.6 * s, el: 18.5 * DR, p: L(-0.9, -14.5, q) * DR, sap: 6.5 * DR * (1 - q), fov: 57 * DR }; };

  const LOKMA = [11.2, 12.8, 14.2, 15.6, 17, 18.4, 19.8]; // Ay yedi lokmada yutulur; her biri deliği aynı oranda büyütür, son lokmada çap ~4,8 km olur
  let hD = null; let yenen = 0;
  E.basla = (T) => { if (E.T0 < YOK) return; E.T0 = Math.fround(T); let da = Math.atan2(AY0[2], AY0[0]) - E.kamYon; da = Math.atan2(Math.sin(da), Math.cos(da)); E.yon = E.kamYon + M.sinir(da, -0.6, 0.6); }; // bakış, gökteki Ay'a doğru biraz döner
  E.dene = (T, t, yon) => { E.T0 = T - akisTers(t); E.yon = yon ?? E.kamYon; yenen = LOKMA.filter(x => x <= t).length; }; // yalnız denemeler: olayın t anına atla
  // büyüme: Ay parça parça yutulurken verilen lokmalar
    // büyük delik haritadan çıkmasın, ağırlaşsın; Ay gelirken neredeyse dursun (hız durumunu değiştirir, yol kaydı bunun sonucudur)
  const HAR = 6200, fren = (D, T) => { hD = D; const R = D[3]; if (R < 120) return; const t = E.t(T), w = yum(120, 500, R), ag = t > 0 ? kamAgir(t) : 0, en = R * (7.5 + (2.6 - 7.5) * yum(180, 1100, R)) * (1 - 0.93 * ag), v = Math.hypot(D[4], D[6]); if (v > en) { const k = 1 + (en / v - 1) * (0.35 + 0.6 * ag); D[4] *= k; D[6] *= k; }
    const u = Math.hypot(D[0], D[2]), sn = HAR; if (u > sn) { const nx = D[0] / u, nz = D[2] / u, vn = D[4] * nx + D[6] * nz, k = w * 0.12; D[0] -= nx * (u - sn) * k; D[2] -= nz * (u - sn) * k; if (vn > 0) { D[4] -= nx * vn * w; D[6] -= nz * vn * w; } } };
  // olay 900 m'de başlar; şehir tükenirse beklemeden
  E.adim = (S, etkin, C) => {
    if (!S.ayFren) { const e0 = S.engel; S.ayFren = true; S.engel = (D) => { e0?.(D); fren(D, S.T); }; }
    if (E.T0 >= YOK) { const c = 2 * S.delik.R, Yu = sehir.yut; if (c > AY_ERKEN && E.T1 >= YOK) E.T1 = S.T; if (etkin && !Mo.oteki?.ayBekle(S.T) && (c > AY_BASLA || (c > AY_ERKEN && (Yu.say > Yu.n * 0.6 || S.T - E.T1 > 6)))) E.basla(S.T); return; } const t = E.t(S.T); if (t < 0) return;
    if (C && C.yon !== undefined && t < AN.sus) { let f = E.yon - C.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); C.yon += f * (1 - Math.exp(-1.4 / 60 * kamAgir(t) * 2)); }
    while (yenen < LOKMA.length && t >= LOKMA[yenen]) { const R = S.delik.R, boy = 2.2 * R, e = { kutle: 1200 * R ** 3, boy, hacim: R ** 3, tur: 'tas', carpan: 1 }; if (hD) { const buy = M.sinir(Math.pow(2400 / hD[7], 1 / (LOKMA.length - yenen)), 1.07, 1.3); let a = -9, b = 9; for (let i = 0; i < 30; i++) { e.carpan = Math.exp((a + b) / 2); if (buyut(hD[7], e, hD[9]) < hD[7] * buy) a = (a + b) / 2; else b = (a + b) / 2; } } yenen++; S.besle(e, { sure: 1.3, konum: M.topla(S.delik.k, M.carp(M.birim(merkez(t)), 3 * R)), ay: true }); }
    if (S.T > susT()) E.zorla = true;
  };
  E.buda = (T) => { if (T < E.T1) E.T1 = YOK; if (T < E.T0) { E.T0 = YOK; yenen = 0; } else yenen = LOKMA.filter(x => x <= E.t(T)).length; if (T < susT()) E.zorla = false; };

  // gök: ufuk eğrilikle alçalır; olay başlayınca gökteki küçük Ay'ın yerini bizimki alır
  gokAyar.ek = (g) => { const t = E.t(g.T), hs = yukS(Mo.oteki ? Mo.oteki.yukL(g.T, g.kamYukseklik || 0) : g.kamYukseklik || 0, t), r = { kamYukseklik: sahteYukseklik(hs) }, eg = ufukEk(hs); if (eg > 1e-4) r.isikCarpan = Math.pow(0.035, M.sinir(eg / 0.275, 0, 1)); { const w = 1 - yum(450, 900, hs); if (w < 1) r.bulut = [0.62 * w, 0.75 * w, 0.78 * w]; } if (t > 0) { r.ay = M.birim(merkez(t)); r.ayYaricap = 0; r.uzay = [...hedefYon(), telefon ? 0 : yum(1.2, 5.5, t)]; const y = g.gunes[1], y2 = Math.min(y, M.lerp(y, -0.25, yum(0, 6, t))), c = Math.sqrt((1 - y2 * y2) / Math.max(1 - y * y, 1e-6)); r.gunes = [g.gunes[0] * c, y2, g.gunes[2] * c]; } return r; };

  // kamera ve ışık: çizimden önce kare bilgisini değiştirir
  const ciz0 = Mo.ciz, u = {}; let hazirlik = false;
  Mo.ciz = (k) => {
    const T = k.T, t = E.t(T), R = k.delik.R, dk = k.delik.k; const h0 = yukS(Mo.oteki ? Mo.oteki.yukL(T, k.kam.goz[1] + 1.6) : k.kam.goz[1] + 1.6, t); k.egrilik = 0; k.capS = capS(2 * R, t); const kn = k.kam;
    if (t > 0) { // göz alçalır, bakış ufka ve Ay'a kalkar
      const w = kamAgir(t), y0 = Math.atan2(kn.hedef[2] - kn.goz[2], kn.hedef[0] - kn.goz[0]); let dy = E.yon - y0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const q = kadraj(t), y = y0 + (dy + q.yon) * w, uz = q.uz, el = q.el, sal = Math.sin(t * 0.55) * 0.012 * w;
      const g1 = M.topla(dk, M.carp([-Math.cos(y) * Math.cos(el), Math.sin(el), -Math.sin(y) * Math.cos(el)], uz * R)), d0 = M.birim(M.cikar(kn.hedef, kn.goz)), p = q.p + sal, yb = y + q.sap, d1 = [Math.cos(yb) * Math.cos(p), Math.sin(p), Math.sin(yb) * Math.cos(p)];
      const titre = 0.0016 * yum(7.5, 10, t) * (1 - yum(17, 20, t)); d1[1] += titre * (Math.sin(t * 31) + Math.sin(t * 47.3 + 1)); const goz = M.karis(kn.goz, g1, w), d = M.birim(M.karis(d0, d1, w)); k.kam = { ...kn, goz, hedef: M.topla(goz, M.carp(d, 9 * R)), fov: M.lerp(kn.fov, q.fov, w) };
      const kd = M.birim(M.cikar(dk, goz)), hh = Math.hypot(kd[0], kd[2]) || 1e-6, pp = Math.atan2(-kd[1], hh), tt = pp - 4.5 * DR, yy = [kd[0] / hh * Math.sin(tt), Math.cos(tt), kd[2] / hh * Math.sin(tt)]; const son = sonDeg(t); if (k.disk) k.disk = { ...k.disk, eksen: M.birim(M.qDondur(M.qEksen(kd, -0.08), yy)), guc: k.disk.guc * (1 - yum(0.1, 0.8, son)), parlama: (k.disk.parlama || 0) + 0.75 * yum(10.5, 17, t) * (1 - yum(0, 0.5, son)) };
    }
    { const w = egrilikW(h0); if (w > 0) k.egrilik = w * h0 / Math.max(k.kam.goz[1] + 1.6, 1); }
    // ay ışığı: gece ortam ışığına Ay yönünden yumuşak pay (uGunes'e dokunmaz, gece ışıkları güneşin yüksekliğine bakıyor)
    const m = t > 0 ? merkez(t) : null, ay = m ? M.birim(m) : AY0, gece = k.gunes.gece || 0, yak = m ? yum(1, 8, t) * (1 - 0.92 * yum(AN.kop + 1, 18, t)) : 0, ai = 0.10 * yum(0.45, 0.95, gece) * (1 + 2.6 * yak); bk.ay = ay; bk.ayI = ai;
    if (ai > 1e-4) { const c = [0.70, 0.84, 1.08], b = ai / Math.PI, q = k.sh; for (let e = 0; e < 3; e++) { q[e] += 0.886 * b * c[e]; q[4 + e] += 1.023 * b * c[e] * ay[1]; q[8 + e] += 1.023 * b * c[e] * ay[2]; q[12 + e] += 1.023 * b * c[e] * ay[0]; } }
    const hb = Mo.poz.hb; if (t > 0) Mo.poz.hb = hb * (1 - 0.75 * yum(8, 10, t)); // parçalar net okunsun, karo izi kalmasın
    ciz0(k); Mo.poz.hb = hb;
  };

  const uAy = (k) => ({ ...u, uHucre: hucre, uAyRenk: doku.renk, uAyYuk: doku.yuk });
  E.guncelle = ({ T, Te, kam, R }) => {
    E.kamYon = Math.atan2(kam.hedef[2] - kam.goz[2], kam.hedef[0] - kam.goz[0]); const t = E.t(T), te = E.t(Te); E.durum.t = t; E.durum.ayBasladi = t > 0; E.durum.ayBitti = t > AN.sonda; E.durum.son = t > 0 ? sonDeg(t) : 0; if (T < susT()) E.zorla = false; E.zorlaGeri = E.zorla;
    bk.son = E.durum.son; { const w = yum(500, 2400, capS(2 * R, t)), b = G.bloklar.Gok; if (w > 0 && b) { b.veri[b.yer.uGokYer.o + 3] *= 1 + 0.15 * w; b.yukle(); } } // yıldızlar ve Samanyolu belirginleşir
    if (!doku.bitti && (2 * R > 220 || t > 0)) { do doku.ilerle(); while (!doku.bitti && t > 0); }
    if (t <= 0) return; const m = merkez(t), me = merkez(Math.max(te, 0)), F = eksenler(m, t), Fe = eksenler(me, Math.max(te, 0)); // Ay'a ışık soldan ve biraz önden: terminatör ekranda sağda
    const d = M.birim(hedefYon()), X = M.birim(M.capraz(d, [0, 1, 0])), L = M.birim(M.topla(M.topla(M.carp(X, -0.74), M.carp(d, -0.40)), [0, 0.40, 0])); const L0 = M.birim(M.karis(M.carp(M.birim(m), -1), L, yum(1, 6, t)));
    Object.assign(u, { uAyT: [t, Math.max(te, 0), RM, 0], uAyM: [...m, 0, ...me, 0], uAyF: F, uAyFe: Fe, uAyL: [...L0, 0.80] });
  };
  const acik = (k) => { const t = E.t(k.T); return t > 0 && t < AN.sonda && doku.bitti; };
  const ciz = (P, x) => { gl.disable(gl.CULL_FACE); G.ata(P, { ...uAy(), ...x }); G.vao(vao); gl.drawElements(gl.TRIANGLES, o.dizin.length, gl.UNSIGNED_INT, 0); Mo.D.ucgen += E.ucgen; Mo.D.cizim++; };
  const kayalar = (k) => { const t = E.t(k.T); if (t < 8.6) return; kaya.forEach((g, i) => { const [n, a, b, us] = KAYA[i]; gl.depthMask(i === 0); G.ata(PY, { ...u, uKaya: [101 + i * 50000, a, b, us] }); G.vao(g.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, n); Mo.D.ucgen += g.n / 3 * n; }); gl.depthMask(true); };
  const toz = (k, yari, H) => { const t = E.t(k.T); if (t < 8.6 || t > AN.sonda) return; G.bagla(H); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); const z = [0.13, yari, yum(11, 15, t) * (1 - yum(19, 20.8, t)), yum(11, 17.5, t)], x = { ...u, uDer: Mo.H_.dokular.der, uToz: z };
    if (z[2] > 0.01) { G.ata(PH, x); G.vao(G.bosVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 322); } G.ata(PT, x); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, TOZ); gl.disable(gl.BLEND); };
  E.katman = {
    su(Mo, k) { if (acik(k)) { Mo.zAcik(); G.bagla(Mo.H_.ileri); ciz(PA); kayalar(k); gl.disable(gl.DEPTH_TEST); } bk.su(k); },
    kup(Mo, k, cm) { if (acik(k) && E.t(k.T) < 3.6) { Mo.zAcik(); ciz(PK, { uCizM: cm }); } },
    parcacik(Mo, k, H) { if (E.t(k.T) > 0.6 && k.egrilik > 0) k.zeminY = k.delik.k[1] + k.delik.R; /* yer uzayda yuvarlak: bükme geçişinin düz yer düzlemi ufkun üstünde hayalet harita çiziyordu, bu sahnede kapalı */ if (acik(k)) toz(k, -1, H); },
    son(Mo, k, d) { const t = E.t(k.T); if (t <= 0) return; const H = Mo.H_, a = H.s0.doku === d ? H.s0 : H.s1, b = a === H.s0 ? H.s1 : H.s0; if (acik(k)) toz(k, 1, a); const s = sonDeg(t); if (s <= 0) return;
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); G.gecis(PS, { uSahne: d, uSon: [s, 1.5 * yum(0.35, 0.9, s), t, 0] }, b); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a.f); gl.blitFramebuffer(0, 0, Mo.W, Mo.H, 0, 0, Mo.W, Mo.H, gl.COLOR_BUFFER_BIT, gl.NEAREST); },
  };
  E.AN = AN; E.bk = bk; Mo.ay = E; return E;
}
