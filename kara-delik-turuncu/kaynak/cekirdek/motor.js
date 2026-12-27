// Çizim motoru: kare akışı. Katmanlar (su, cam, ağaç, parçacık...) kancalarla eklenir.
import { glKur, parca, parcaVar } from './gl.js'; import { kareKur } from './kare.js'; import { dunyaKur } from './dunya.js';
import { katiKur, YEDEK_YUTMA } from './kati.js'; import { AO_FS, AO_BULANIK_FS, ISIK_FS } from './isik.js'; import * as S from './son.js'; import * as M from './mat.js'; import { mercekKur } from '../delik/mercek.js';

export const YEDEK_GOK = `vec3 gokRengi(vec3 y){ float h=max(y.y,0.); float g=max(0.,dot(y,uGunes.xyz)); vec3 c=mix(vec3(1.5,1.02,.62),vec3(.28,.46,.86),pow(h,.42)); c+=vec3(1.6,.75,.25)*pow(g,8.)+vec3(30.,20.,10.)*pow(g,900.)+vec3(3000.,2200.,1400.)*smoothstep(.99996,.99998,g); if(y.y<0.) c=mix(c,vec3(.25,.2,.16),smoothstep(0.,-.04,y.y)); return c; }
vec3 hava(vec3 c,vec3 k,vec3 p){ float d=length(p-k); float f=1.-exp(-d*.00012); vec3 y=(p-k)/max(d,1e-3); float g=max(0.,dot(y,uGunes.xyz)); return mix(c,mix(vec3(.85,.72,.62),vec3(1.9,1.2,.6),pow(g,6.)),f); }`;

export function motorKur(canvas, ayar = {}) {
  const A = { golge: 2048, golgeOrnek: 20, aoDilim: 2, aoAdim: 6, kup: 512, kupYuz: 2, hbOrnek: 12, dofOrnek: 48, olcek: 1, taa: true, ...ayar };
  const G = glKur(canvas), gl = G.gl; if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const K = kareKur(G), D = dunyaKur(G); const Mo = { G, K, D, A, katmanlar: [], ek: {}, W: 0, H: 0, kareNo: 0, poz: { pozlama: 1, parilti: 0.05, keskin: 0.28, doygun: 1.3, kontrast: 1.16, sicak: 0.35, karart: 0, odak: 1, odakGuc: 0, odakEn: 20, hb: 0.5 } };
  if (!parcaVar('yutma')) parca('yutma', YEDEK_YUTMA); if (!parcaVar('doku')) throw new Error('doku modülü yüklenmedi'); if (!parcaVar('gok')) parca('gok', YEDEK_GOK);
  const kup1 = Math.floor(Math.log2(A.kup)); let P = null;
  const programlar = () => { if (P) return; P = { ...katiKur(G),
    isik: G.program({ ad: 'ışık', fs: ISIK_FS, tanim: { GOLGE_ORNEK: A.golgeOrnek, KUP_SEVIYE: (kup1 - 1).toFixed(1) } }), ao: G.program({ ad: 'ao', fs: AO_FS, tanim: { AO_DILIM: A.aoDilim, AO_ADIM: A.aoAdim } }), aoB: G.program({ ad: 'ao bulanık', fs: AO_BULANIK_FS }),
    taa: G.program({ ad: 'taa', fs: S.TAA_FS }), karo: G.program({ ad: 'karo', fs: S.HIZ_KARO_FS }), komsu: G.program({ ad: 'komşu', fs: S.HIZ_KOMSU_FS }), hb: G.program({ ad: 'hareket', fs: S.HAREKET_FS, tanim: { HB_ORNEK: A.hbOrnek } }),
    ayir: G.program({ ad: 'dof ayır', fs: S.BULANIK_AYIR_FS }), topla: G.program({ ad: 'dof topla', fs: S.BULANIK_TOPLA_FS, tanim: { DOF_ORNEK: A.dofOrnek } }), dolgu: G.program({ ad: 'dof dolgu', fs: S.BULANIK_DOLGU_FS }),
    goz: G.program({ ad: 'göz', fs: S.GOZ_FS }), fxaa: G.program({ ad: 'kenar', fs: S.FXAA_FS }), dofKat: G.program({ ad: 'dof kat', fs: S.DOF_KAT_FS }), pIn: G.program({ ad: 'parıltı in', fs: S.PARILTI_IN_FS }), pCik: G.program({ ad: 'parıltı çık', fs: S.PARILTI_CIK_FS }), bitis: G.program({ ad: 'bitiş', fs: S.BITIS_FS }), gokKup: G.program({ ad: 'gök küp', fs: '#include <Kare>\n#include <ortak>\n#include <gok>\nin vec2 vUv; out vec4 o; uniform mat4 uTersM; uniform vec4 uKupMerkez; void main(){ vec4 a=uTersM*vec4(vUv*2.-1.,.5,1.); vec3 y=normalize(a.xyz/a.w-uKupMerkez.xyz); o=vec4(min(gokRengi(y),vec3(60.)),0.); }' }) }; Mo.P = P; };
  // --- sabit dokular ---
  const beyaz = G.doku({ w: 1, bicim: 'rgba8', veri: new Uint8Array([255, 255, 255, 255]) }); Mo.beyaz = beyaz;
  Mo.kostik = beyaz; Mo.uSil = [0, 0, 0, 0]; Mo.camNesneler = []; Mo.kurabiye = beyaz; Mo.kurabiyeM = M.mBirim(); Mo.kurabiyeB = [0, 0, 0, 0]; Mo.kurabiyeK = [0, 0, 0, 0]; Mo.bardaklar = new Float32Array(16); Mo.kostikB = [0, 1, 1, 0]; Mo.lambalar = new Float32Array(64); Mo.lambaR = new Float32Array(64); Mo.lambaN = 0;
  Mo.goz = { guc: 0.72, en: [0.45, 3.4], an: 0, ilk: true, s: 0, h: null, doku: null };
  Mo.uDoku = {}; Mo.uGok = {}; // modüllerin dokuları (her geçişe eklenir)
  
  Mo.malzemeYaz = (L) => { const a = new Float32Array(256); L.forEach((m, i) => a.set([0, 0, 0, m.gecir || 0], i * 4)); Mo.malzeme = G.doku({ w: 64, h: 1, bicim: 'rgba32f', filtre: 'en_yakin', veri: a }); };
  // --- gölge ---
  const golgeD = G.doku({ tur: 'dizi', w: A.golge, k: 4, bicim: 'd32f', filtre: 'dogrusal', kiyas: true }), golgeH = [0, 1, 2, 3].map(k => G.hedef({ derinlik: { doku: golgeD, katman: k } })), golgeHam = G.ornekle(golgeD);
  // --- küp ---
  const kup = G.doku({ tur: 'kup', w: A.kup, bicim: 'rgba16f', mip: true }), kupD = G.doku({ w: A.kup, bicim: 'd32f', filtre: 'en_yakin' }), kupH = [0, 1, 2, 3, 4, 5].map(y => G.hedef({ renkler: [{ doku: kup, yuz: y }], derinlik: kupD })); Mo.kup = kup; let kupSira = 0; Mo.kupMerkez = [0, 0, 0, 0];
  const YUZ = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
  // --- ekran hedefleri ---
  let H = null; const HS = new Map(); // boyut -> hedef takımı: çözünürlük kademesi değişirken yeniden bellek ayrılmaz
  Mo.boyutla = (w, h) => {
    if (w === Mo.tW && h === Mo.tH && A.olcek === Mo.tO) return; const yeniTuval = w !== Mo.tW || h !== Mo.tH || Mo.telefon; Mo.tW = w; Mo.tH = h; Mo.tO = A.olcek; if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; const W = Mo.W = Math.max(2, Math.round(w * A.olcek)), Y = Mo.H = Math.max(2, Math.round(h * A.olcek));
    if (yeniTuval) { for (const q of HS.values()) for (const x of Object.values(q.dokular)) G.sil(x); HS.clear(); Mo.mercekSil?.(); } const an = W + 'x' + Y; if (HS.has(an)) { H = Mo.H_ = HS.get(an); Mo.ilkE = true; return; } const d = {}; const yw = W >> 1, yh = Y >> 1;
    d.g0 = G.doku({ w: W, h: Y, bicim: 'rgba8', filtre: 'en_yakin' }); d.g1 = G.doku({ w: W, h: Y, bicim: 'rgba16f', filtre: 'en_yakin' }); d.g2 = G.doku({ w: W, h: Y, bicim: 'r11f', filtre: 'en_yakin' }); d.hiz = G.doku({ w: W, h: Y, bicim: 'rg16f', filtre: 'en_yakin' }); d.der = G.doku({ w: W, h: Y, bicim: 'd32f', filtre: 'en_yakin' });
    d.isik = G.doku({ w: W, h: Y, bicim: 'rgba16f' }); d.kopya = G.doku({ w: W, h: Y, bicim: 'rgba16f', mip: true, seviye: 6 }); d.derK = G.doku({ w: W, h: Y, bicim: 'd32f', filtre: 'en_yakin' }); d.t0 = G.doku({ w: W, h: Y, bicim: 'rgba16f' }); d.t1 = G.doku({ w: W, h: Y, bicim: 'rgba16f' }); d.s0 = G.doku({ w: W, h: Y, bicim: 'rgba16f' }); d.s1 = G.doku({ w: W, h: Y, bicim: 'rgba16f' });
    for (const k of ['ao0', 'ao1', 'ao2']) d[k] = G.doku({ w: yw, h: yh, bicim: 'rgba16f' }); for (const k of ['y0', 'y1', 'y2']) d[k] = G.doku({ w: yw, h: yh, bicim: 'rgba16f' });
    d.ldr = G.doku({ w: W, h: Y, bicim: 'rgba8' }); d.karo = G.doku({ w: Math.ceil(W / 16), h: Math.ceil(Y / 16), bicim: 'rg16f', filtre: 'en_yakin' }); d.komsu = G.doku({ w: d.karo.w, h: d.karo.h, bicim: 'rg16f', filtre: 'dogrusal' });
    const pz = []; let pw = yw, ph = yh; for (let i = 0; i < 7 && Math.min(pw, ph) > 6; i++) { d['p' + i] = G.doku({ w: pw, h: ph, bicim: 'r11f' }); d['q' + i] = G.doku({ w: pw, h: ph, bicim: 'r11f' }); pz.push(i); pw >>= 1; ph >>= 1; }
    const tek = (x, der) => G.hedef({ renkler: [x], derinlik: der }); H = { dokular: d, pz, g: G.hedef({ renkler: [d.g0, d.g1, d.g2, d.hiz], derinlik: d.der }), isik: tek(d.isik), ileri: G.hedef({ renkler: [d.isik, d.hiz], derinlik: d.der }), ileriT: tek(d.isik, d.der), kopya: tek(d.kopya, d.derK) };
    for (const k in d) if (!['g0', 'g1', 'g2', 'hiz', 'der', 'isik', 'kopya', 'derK'].includes(k)) H[k] = tek(d[k]); Mo.H_ = H; Mo.ilk = true; HS.set(an, H);
  };
  let oncekiGI = null, oncekiKam = null, oncekiDelik = null, gecis = 0;
  const HAL = Array.from({ length: 16 }, (_, i) => { const h = (n, b) => { let f = 1, r = 0; while (n > 0) { f /= b; r += f * (n % b); n = Math.floor(n / b); } return r; }; return [h(i + 1, 2) - 0.5, h(i + 1, 3) - 0.5]; });
  const duzlemler = (m) => { const r = (i) => [m[i], m[4 + i], m[8 + i], m[12 + i]], w = r(3), d = []; for (const i of [0, 1]) { const a = r(i); d.push(w.map((x, k) => x + a[k]), w.map((x, k) => x - a[k])); } return d.map(p => { const l = Math.hypot(p[0], p[1], p[2]); return p.map(x => x / l); }); };
  // zaman dalgası: deliğin ekrandaki yerinden yayılan halka
  const dalga = (k, G0) => { const w = k.dalga; if (!w) return [0, 0, 0, 0]; const p = k.delik.k, h = [0, 1, 3].map(i => G0[i] * p[0] + G0[4 + i] * p[1] + G0[8 + i] * p[2] + G0[12 + i]); return [h[0] / h[2] * 0.5 + 0.5, h[1] / h[2] * 0.5 + 0.5, w[0], w[1]]; };
  const omur = (N, T) => T >= N.tYut + N.sure || (N.tDog !== undefined && T < N.tDog); // tamamen yutulmuş

  // --- kare --------------------------------------------------------------------------
  // k: {T, Te, gercek, kam:{goz,hedef,yukari,fov,yakin}, delik:{k,R}, disk:{eksen,guc,isik,parlama}, gunes:{yon,aci,isik,gece}, sh:Float32Array(36), ruzgar}
  Mo.ciz = (k) => {
    const W = Mo.W, Y = Mo.H, T = k.T, no = Mo.kareNo++; if (!P) programlar(); G.olcTopla();
    const kam = k.kam, uG = M.mBak(kam.goz, kam.hedef, kam.yukari || [0, 1, 0]), I0 = M.mBakis(kam.fov, W / Y, kam.yakin, G.tersZ, kam.uzak || 1e5), J = A.taa ? HAL[no % 16] : [0, 0], I = [...I0]; I[8] += J[0] * 2 / W; I[9] += J[1] * 2 / Y;
    const GI = M.mCarp(I, uG), GI0 = M.mCarp(I0, uG), d = k.delik; if (!oncekiGI || k.kesme) { oncekiGI = GI0; oncekiKam = kam.goz; oncekiDelik = [...d.k, d.R]; Mo.ilk = true; }
    K.ata('uG', uG).ata('uI', I).ata('uGI', GI).ata('uGIt', M.mTers(GI)).ata('uGI0', GI0).ata('uGIe', oncekiGI).ata('uKam', [...kam.goz, kam.yakin]).ata('uKamE', [...oncekiKam, Math.tan(kam.fov / 2)]).ata('uEkran', [W, Y, 1 / W, 1 / Y]).ata('uZaman', [T, k.Te, k.gercek, no % 4096]);
    K.ata('uGunes', [...k.gunes.yon, k.gunes.aci ?? 0.0065]).ata('uGunesI', [...k.gunes.isik, k.gunes.gece || 0]).ata('uDelik', [...d.k, d.R]).ata('uDelikE', oncekiDelik).ata('uDisk', [...(k.disk?.eksen || [0, 1, 0]), k.disk?.guc || 0]).ata('uDiskI', [...(k.disk?.isik || [0, 0, 0]), k.disk?.parlama || 0]).ata('uSH', k.sh).ata('uRuzgar', k.ruzgar || [1, 0, 2, 0.4]).ata('uAyar', [A.golgeOrnek, 1, 0, k.egrilik || 0]);
    { const o = k.oteki, v = o && o.var && o.R > 0, b = o && o.dalga, d2 = v ? [...o.k, o.R] : o && o.faz === 3 ? [...d.k, d.R] : [0, 0, 0, 0]; // ikinci delik ve birleşme dalgası
      K.ata('uDelik2', d2).ata('uDelik2E', v && o.onceK ? o.onceK : o && o.faz === 3 ? oncekiDelik : d2).ata('uDisk2', v ? [...o.eksen2, o.guc2] : o && o.faz === 3 ? [...(k.disk?.eksen || [0, 1, 0]), k.disk?.guc || 0] : [0, 1, 0, 0]).ata('uDisk2I', v ? [...o.isik2, o.bes || 0] : [0, 0, 0, 0]).ata('uCift', o && o.w > 0 ? [...o.m, o.w] : [0, 0, 0, 0]).ata('uCift2', o && o.faz >= 2 ? [o.a, o.fi, o.om, -o.tb] : [0, 0, 0, 1e9]).ata('uDalga', b ? [...b.m, b.ro, b.genlik] : [0, 0, -1, 0]).ata('uDalga2', b ? [b.en, b.isik, b.yas, b.hiz] : [1, 0, 0, 1]); }
    // kaskadlar
    const L = k.gunes.yon, sag = M.birim(M.capraz(Math.abs(L[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], L)), ust = M.capraz(L, sag), odak = k.golgeOdak || M.karis(d.k, kam.hedef, 0.3), R0 = Math.max(k.golgeR0 || 0.35, d.R * 14), oranK = Math.max(4, Math.pow(Math.max(R0 * 64, 350) / R0, 1 / 3)); const kas = [], ESKI = Mo.kasE || [];
    for (let i = 0; i < 4; i++) { const r = R0 * Math.pow(oranK, i); if (i && !Mo.ilk && !k.golgeHep && ESKI[i] && (no + i) % [1, 2, 3, 4][i] && Math.abs(r / ESKI[i].r - 1) < 0.45) { const c = ESKI[i]; c.yeni = false; kas.push(c); K.ata('uGolgeM', c.mm, i * 16).ata('uGolgeB', c.b, i * 4); continue; } // uzak kaskadlar sırayla yenilenir
      const tx = 2 * r / A.golge, yakinM = Math.max(3 * r, Math.min(90, r * 60)), uzM = 2.5 * r; let sx = M.nokta(odak, sag), sy = M.nokta(odak, ust); const sz = M.nokta(odak, L); sx = Math.round(sx / tx) * tx; sy = Math.round(sy / tx) * tx; const goz = M.topla(M.topla(M.carp(sag, sx), M.carp(ust, sy)), M.carp(L, sz + yakinM));
      const gm = [sag[0], ust[0], L[0], 0, sag[1], ust[1], L[1], 0, sag[2], ust[2], L[2], 0, -M.nokta(sag, goz), -M.nokta(ust, goz), -M.nokta(L, goz), 1], ip = M.mDik(-r, r, -r, r, 0, yakinM + uzM, G.tersZ), cm = M.mCarp(ip, gm), on = G.tersZ ? [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 1, 0, 0.5, 0.5, 0, 1] : [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1];
      const mm = M.mCarp(on, cm), gb = [r, tx, yakinM + uzM, 1]; kas.push({ r, tx, cm, sx, sy, gm, mm, b: gb, yeni: true }); K.ata('uGolgeM', mm, i * 16).ata('uGolgeB', gb, i * 4); } Mo.kasE = kas;
    K.yukle(); if (k.onHazirlik) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); k.onHazirlik(); } D.yukle(); D.T = T; D.kareBasi(); D.ucgen = D.cizim = 0; Mo.kas = kas;
    const ortak = { uNesne: D.doku, uMTablo: Mo.malzeme, ...Mo.uDoku, ...Mo.uGok }, golgeU = { uGolgeK: golgeD, uGolgeH: golgeHam, uKurabiye: Mo.kurabiye, uKurabiyeM: Mo.kurabiyeM, uKurabiyeB: Mo.kurabiyeB, uKurabiyeK: Mo.kurabiyeK }; Mo.ortak = ortak; Mo.golgeU = golgeU;
    const say = Mo.say = {}, saydir = (ad, once) => { if (globalThis.OLC) say[ad] = (say[ad] || 0) + D.ucgen - once; }; // katman başına üçgen (ölçüm)
    const kanca = (ad, ...x) => { Mo.katmanlar.forEach((q, i) => { if (q[ad]) { const u = D.ucgen; q[ad](Mo, k, ...x); G.sifirla?.(); saydir(ad + ' ' + (q.ad || i), u); } }); };
    const yut = (N) => T >= N.tYut, yutLod = (N, r) => r > N.delikR * 0.16 ? 0 : r > N.delikR * 0.05 ? 1 : 2; // yutulan parça deliğe göre küçükse kaba ağ yeter
    // 1) gölge
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LESS); gl.clearDepth(1); if (G.ek.EXT_depth_clamp) gl.enable(G.ek.EXT_depth_clamp.DEPTH_CLAMP_EXT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 2);
    const isiksiz = k.gunes.isik[0] + k.gunes.isik[1] < 5e-4; /* güneş batınca gölge haritasını hiçbir şey okumaz: yalnız ilk kaskadın kancaları çalışır (katmanlar kare hazırlığını orada yapar) */ G.olc('gölge', () => { for (let i = 0; i < (isiksiz ? 1 : 4); i++) { const c = kas[i]; if (!c.yeni) continue; G.bagla(golgeH[i]); gl.clear(gl.DEPTH_BUFFER_BIT);
      const li = isiksiz ? [] : D.listele((m, r, N) => { if (N.golgesiz || omur(N, T)) return -1; if (yut(N)) { return Math.hypot(m[0] - d.k[0], m[1] - d.k[1], m[2] - d.k[2]) + r > c.r * 6 ? -1 : yutLod(N, r); } if (r < c.tx * 1.5) return -1; const x = c.gm[0] * m[0] + c.gm[4] * m[1] + c.gm[8] * m[2] + c.gm[12], y = c.gm[1] * m[0] + c.gm[5] * m[1] + c.gm[9] * m[2] + c.gm[13]; if (Math.abs(x) > c.r + r || Math.abs(y) > c.r + r) return -1; return r / c.tx > 220 ? 0 : r / c.tx > 60 ? 1 : r / c.tx > 14 ? 2 : 3; });
      G.ata(P.golge, { ...ortak, uCizM: c.cm }); { const u = D.ucgen; D.cizListe(P.golge, li); saydir('golge katı', u); } kanca('golge', i, c); } });
    gl.disable(gl.POLYGON_OFFSET_FILL); if (G.ek.EXT_depth_clamp) gl.disable(G.ek.EXT_depth_clamp.DEPTH_CLAMP_EXT);
    const zAcik = () => { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.clearDepth(G.tersZ ? 0 : 1); };
    // 2) küp (deliğin gözünden çevre)
    G.olc('küp', () => { const n = Mo.ilk ? 6 : (Mo.yuk || 0) > 0.5 ? 1 : A.kupYuz; for (let s = 0; s < n; s++) { const y = kupSira++ % 6, m = d.k, V = M.mBak(m, M.topla(m, YUZ[y][0]), YUZ[y][1]), pr = M.mBakis(Math.PI / 2, 1, Math.max(d.R * 0.85, 1e-3), G.tersZ, 1e5), cm = M.mCarp(pr, V), mk = [...m, k.zeminY ?? 0]; Mo.kupMerkez = mk;
      zAcik(); G.bagla(kupH[y]); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); G.gecis(P.gokKup, { ...Mo.uGok, uTersM: M.mTers(cm), uKupMerkez: mk }); zAcik();
      const a = YUZ[y][0], li = D.listele((q, r, N) => { if (omur(N, T) || yut(N)) return -1; const x = [q[0] - m[0], q[1] - m[1], q[2] - m[2]], z = M.nokta(x, a), l = Math.hypot(...x); if (z < -r || l < r * 0.2) return z < -r ? -1 : 1; const yan = Math.sqrt(Math.max(0, l * l - z * z)); if (yan > z * 1.5 + r * 1.8) return -1; return r / Math.max(l, 1e-6) < 0.012 ? -1 : r / l > 0.35 ? 1 : 2; });
      G.ata(P.kup, { ...ortak, ...golgeU, uCizM: cm, uKupMerkez: mk }); { const u = D.ucgen; D.cizListe(P.kup, li); saydir('kup katı', u); } kanca('kup', cm, mk, kupH[y], a); } G.mipYap(kup); });
    // 3) G-tamponu
    G.olc('G', () => { zAcik(); G.bagla(H.g); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 1, 0]); gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 3, [0, 0, 0, 0]); gl.clear(gl.DEPTH_BUFFER_BIT);
      const dz = Mo.duzlem = duzlemler(GI0), pk = Y / (2 * Math.tan(kam.fov / 2)); const li = D.listele((m, r, N) => { if (omur(N, T)) return -1; const l = Math.hypot(m[0] - kam.goz[0], m[1] - kam.goz[1], m[2] - kam.goz[2]); if (!yut(N)) for (const p of dz) if (p[0] * m[0] + p[1] * m[1] + p[2] * m[2] + p[3] < -r) return -1; const px = r / Math.max(l - r, kam.yakin) * pk; return yut(N) ? yutLod(N, r) : px < 0.6 ? -1 : px > (N.hasar > 0 ? 40 : 110) ? 0 : px > 28 ? 1 : 2; });
      G.ata(P.g, { ...ortak, uSil: Mo.uSil }); { const u = D.ucgen; D.cizListe(P.g, li); saydir('gtampon katı', u); } kanca('gtampon'); });
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); const X = H.dokular;
    // 4) AO + sekme
    const gec = X['t' + (gecis ^ 1)], aoG = X[no % 2 ? 'ao1' : 'ao2'], aoH = H[no % 2 ? 'ao2' : 'ao1'];
    G.olc('AO', () => { const aR = Math.max(0.02, d.R * 5); G.gecis(P.ao, { uDer: X.der, uG1: X.g1, uOnceki: Mo.ilk || Mo.ilkE ? X.g2 : gec, uAo: [k.aoR || aR, 1, Mo.ilk || Mo.ilkE ? 0 : 1, 0] }, H.ao0); G.gecis(P.aoB, { uAO: X.ao0, uDer: X.der, uG1: X.g1, uGecmis: aoG, uHiz: X.hiz, uYon: [1, 0], uKaris: Mo.ilk || Mo.ilkE ? 0 : 0.85 }, aoH); });
    // 5) ışık
    G.olc('ışık', () => G.gecis(P.isik, { ...golgeU, ...Mo.uGok, uG0: X.g0, uG1: X.g1, uG2: X.g2, uDer: X.der, uAO: aoH.doku, uKup: kup, uKupMerkez: Mo.kupMerkez, uKostik: Mo.kostik, uBardak: Mo.bardaklar, uKostikB: Mo.kostikB, uLamba: Mo.lambalar, uLambaR: Mo.lambaR, uLambaN: Mo.lambaN }, H.isik));
    // 6) ileri katmanlar: su, cam (kendi kırılmasını hesaplar, harmanlama kapalı, hız yazar), sonra parçacıklar
    const kopyala = (mip = true) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H.isik.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, H.kopya.f); gl.blitFramebuffer(0, 0, W, Y, 0, 0, W, Y, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H.g.f); gl.blitFramebuffer(0, 0, W, Y, 0, 0, W, Y, gl.DEPTH_BUFFER_BIT, gl.NEAREST); if (mip) G.mipYap(X.kopya); };
    Mo.hedefler = H; Mo.kopyala = kopyala; Mo.zAcik = zAcik;
    G.olc('ileri', () => { if (Mo.katmanlar.some(q => q.su)) { kopyala(); zAcik(); G.bagla(H.ileri); kanca('su'); }
      const dz = duzlemler(GI0), camL = P.cam ? D.listele((m, r, N) => { if (omur(N, T)) return -1; if (!yut(N)) for (const p of dz) if (p[0] * m[0] + p[1] * m[1] + p[2] * m[2] + p[3] < -r) return -1; const px = r / Math.max(Math.hypot(m[0] - kam.goz[0], m[1] - kam.goz[1], m[2] - kam.goz[2]) - r, kam.yakin) * Y; return yut(N) ? yutLod(N, r) : px < 1.5 ? -1 : px > 220 ? 0 : px > 56 ? 1 : 2; }, 'cam') : [];
      if (camL.length || Mo.camNesneler.length || Mo.katmanlar.some(q => q.cam)) { kopyala(); zAcik(); G.bagla(H.ileri); const cu = { sahneKopya: X.kopya, derinlik: X.derK, kup }; if (camL.length) { G.ata(P.cam, { ...ortak, uSahneKopya: X.kopya, uDerinlik: X.derK, uKup: kup, uSahneB: [5, kup.w, kup.seviye - 1, 1] }); D.cizListe(P.cam, camL); } if (Mo.camModul && Mo.camNesneler.length) { Mo.camModul.ciz({ nesneler: Mo.camNesneler, ...cu }); gl.disable(gl.CULL_FACE); } kanca('cam', cu); } }); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND);
    // 7) TAA
    const tH = H['t' + gecis]; G.olc('TAA', () => G.gecis(P.taa, { uSimdi: X.isik, uGecmis: gec, uHiz: X.hiz, uDer: X.der, uIlk: Mo.ilk || Mo.ilkE || !A.taa ? 1 : 0 }, tH)); let son = tH.doku; gecis ^= 1;
    // 8) hareket bulanıklığı
    if (Mo.poz.hb > 0) G.olc('hareket', () => { G.gecis(P.karo, { uHiz: X.hiz, uAdim: [16, 16] }, H.karo); G.gecis(P.komsu, { uHiz: X.karo }, H.komsu); G.gecis(P.hb, { uSahne: son, uHiz: X.hiz, uKaro: X.komsu, uGuc: Mo.poz.hb }, H.s0); son = X.s0; });
    else { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H['t' + (gecis ^ 1)].f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, H.s0.f); gl.blitFramebuffer(0, 0, W, Y, 0, 0, W, Y, gl.COLOR_BUFFER_BIT, gl.NEAREST); son = X.s0; }
    // 8b) parçacıklar: TAA geçmişine karışmasın diye kopyanın üstüne; delik bunları da büker
    G.olc('parçacık', () => { for (const q of Mo.katmanlar) if (q.parcacik) q.parcacik(Mo, k, H.s0); }); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND);
    // 9) alan derinliği (delikten önce: bükülen görüntü zaten odaklanmış olur, delik ve disk hep net kalır)
    const p = Mo.poz, od = [p.odak, p.odakGuc * Y / 1080, p.odakEn * Y / 1080, p.odakPay ?? 0.18], dof = p.odakGuc > 0.6; if (dof) G.olc('dof', () => { G.gecis(P.ayir, { uSahne: son, uOdak: od }, H.y0); G.gecis(P.topla, { uYari: X.y0, uEnCok: od[2] }, H.y1); G.gecis(P.dolgu, { uYari: X.y1, uEnCok: od[2] }, H.y2); const h = son === X.s0 ? H.s1 : H.s0; G.gecis(P.dofKat, { uSahne: son, uBulanik: X.y2, uYariK: X.y0, uOdak: od }, h); son = h.doku; });
    // 10) kara delik: bir ya da iki deliğin bükme geçişi ve zamansal biriktirme (kaynak/delik/mercek.js)
    if (Mo.delikCiz) G.olc('delik', () => { if (!Mo.mercek) Mo.mercek = mercekKur(Mo); son = Mo.mercek(k, { son, uG, I, GI: GI0, GIe: oncekiGI, onceD: oncekiDelik, ortak: { kopya: X.kopya, derinlik: X.der, kup, goz: Mo.goz.doku || beyaz, pozlama: Mo.poz.pozlama, odak: dof ? od : null } }); });
    kanca('son', son);
    // 11) parıltı
    G.olc('parıltı', () => { const n = H.pz.length; G.gecis(P.pIn, { uK: son, uIlk: 1 }, H.p0); for (let i = 1; i < n; i++) G.gecis(P.pIn, { uK: X['p' + (i - 1)], uIlk: 0 }, H['p' + i]); let ust = X['p' + (n - 1)]; for (let i = n - 2; i >= 0; i--) { G.gecis(P.pCik, { uK: ust, uAlt: X['p' + i], uKar: 0.72 }, H['q' + i]); ust = X['q' + i]; } Mo.pUst = ust; });
    // 11b) göz uyumu: küçük parıltı katının ortalama ışığından pozlama; 1x1 dokuda yumuşar, geri okuma yok
    { const z = Mo.goz, n = H.pz.length - 1; if (!z.h) z.h = [0, 1].map(() => G.hedef({ renkler: [G.doku({ w: 1, h: 1, bicim: 'rgba32f', filtre: 'en_yakin' })] })); const dt = M.sinir(k.gercek - z.an, 0, 0.1); z.an = k.gercek; G.gecis(P.goz, { uK: X['p' + n], uOnce: z.h[z.s ^ 1].doku, uGoz: [k.pozHedef ?? 0.17, p.pozlama, z.guc, z.ilk ? -1 : dt], uGozEn: z.en }, z.h[z.s]); z.doku = z.h[z.s].doku; z.s ^= 1; z.ilk = false; }
    // 12) bitiş
    G.olc('bitiş', () => G.gecis(P.bitis, { uSahne: son, uParilti: Mo.pUst, uGoz: Mo.goz.doku, uPoz: [p.pozlama, p.parilti, 0, p.keskin], uRenk: [p.doygun, p.kontrast, p.sicak, p.karart], uZDalga: dalga(k, GI0) }, H.ldr)); G.olc('kenar', () => G.gecis(P.fxaa, { uK: X.ldr }, null));
    D.kareSonu(); oncekiGI = GI0; oncekiKam = [...kam.goz]; oncekiDelik = [...d.k, d.R]; Mo.ilk = Mo.ilkE = false;
  };
  Mo.programlar = programlar; Mo.hazirMi = () => { if (!P) programlar(); return Object.values(P).every(p => p.bitti()); };
  return Mo;
}
