// Dönel cam eşya, kostik, buhar, kırık cam. Kullanım: const C = camKur(G); C.ciz({...}); C.kostik(L); C.buharCiz({...})
import { mTers, qBirim } from '../cekirdek/mat.js';
import { zar } from '../cekirdek/mat.js';
import { PROFIL, profilPisir } from './profil.js';
import { CAM_VS, CAM_FS, KOSTIK_VS, KOSTIK_FS, KGOLGE_FS, BUHAR_VS, BUHAR_FS } from './glsl.js';

export const CAY_SONUM = [9, 45, 170]; // 1/m; tavşan kanı (dem=1)
const mKur = (k, q = [0, 0, 0, 1], s = 1) => { const [x, y, z, w] = qBirim(q); return [(1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0, 2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0, 2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0, k[0], k[1], k[2], 1]; };

import './sivi.js'; import { kirikUret, catlakPisir } from './kirik.js'; export { kirikUret };

export function camKur(G, ayar = {}) {
  const { gl } = G, telefon = !!ayar.telefon, profiller = {}, dalga = ayar.dalga ?? .0035;
  const cp = (ad, tanim) => G.program({ ad, vs: CAM_VS, fs: CAM_FS, tanim });
  const TAM = telefon ? { YUZEY: 6, KOL: 2, ADIM: 16, SAHNE_ADIM: 8, SADE: true } : { YUZEY: 10, KOL: 5, ADIM: 22 }, AZ = { YUZEY: 6, KOL: 2, ADIM: 14, SAHNE_ADIM: 5, SADE: true };
  const prog = { tam: cp('cam', { ...TAM, HIZ: true }), az: cp('cam-az', { ...AZ, HIZ: true }) };

  const profilAl = (ad) => {
    if (profiller[ad]) return profiller[ad];
    const P = profilPisir(typeof ad === 'string' ? PROFIL[ad] : ad, telefon ? { w: 160, h: 400, dilim: 48 } : {});
    P.doku = G.doku({ w: P.w, h: P.h, bicim: G.ek.OES_texture_float_linear ? 'rgba32f' : 'rgba16f', veri: G.ek.OES_texture_float_linear ? P.veri : yarim(P.veri) });
    P.vao = gl.createVertexArray(); G.vao(P.vao);
    const kb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kb); gl.bufferData(gl.ARRAY_BUFFER, P.konum, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const db = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, db); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, P.dizin, gl.STATIC_DRAW); G.vao(null);
    P.uPB = [P.rM, P.y0, P.y1, dalga]; P.uPN = [1 / P.w, 1 / P.h, P.w, P.h]; delete P.veri;
    return profiller[ad] = P;
  };
  const bosD = G.doku({ w: 1, bicim: 'rgba8', veri: new Uint8Array([255, 255, 0, 255]) });
  // kırık ağı ve ona uyan çatlak dokusu (profil başına bir kez)
  const kirikAl = (ad = 'bardak', adet = telefon ? 44 : 56) => { const P = profilAl(ad); if (!P.kirik) { P.kirik = kirikUret(P, { adet }); const c = catlakPisir(P, P.kirik); P.catlakD = G.doku({ w: c.w, h: c.h, bicim: 'rgba8', sarma: ['tekrar', 'kenar'], veri: c.veri }); } return P; };
  const cayU = (P, n, M) => { // çay uniformları; bardak eğilince yüzey yatay kalır
    const c = n.cay === undefined ? P.cay : n.cay; if (!c) return { uCay: [0, 0, 1, 0], uCayN: [0, 1, 0, 0], uCaySonum: [0, 0, 0, 0] };
    const dem = c.dem ?? 1, ck = n.cekim, yd = ck ? [-ck[0] * ck[3], 1 - ck[1] * ck[3], -ck[2] * ck[3]] : [0, 1, 0], yk = M ? [0, 1, 2].map(i => M[i * 4] * yd[0] + M[i * 4 + 1] * yd[1] + M[i * 4 + 2] * yd[2]) : [0, 1, 0], l = Math.hypot(...yk) || 1, N = yk.map(x => x / l); let sev = c.seviye * (ck ? 1 - .55 * (1 - N[1]) : .55 + .45 * N[1]);
    { const h = Math.hypot(N[0], N[2]); if (N[1] < .76 && h > 1e-6) { const k = Math.sqrt(1 - .76 ** 2) / h; N[0] *= k; N[1] = .76; N[2] *= k; } const h2 = Math.hypot(N[0], N[2]); if (h2 > .02) sev = Math.min(sev, (P.yuk - .0012) * N[1] - (P.icR(P.yuk - .002)) * h2); } // yan yatan bardakta çay ağızdan taşıp havada durmaz
    return { uCay: [sev, .0011, .0011, 1], uCayN: [...N, n.calkanti ?? c.calkanti ?? .0012], uCaySonum: [...CAY_SONUM.map(x => x * dem), 1.6 * dem] };
  };

  // catlak: [ne kadar 0..1.1, darbe açısı], cekim: [yön xyz, güç]: çay yüzeyi bu yöne kalkar, calkanti: yüzey titreşimi
  // nesneler: [{ profil:'bardak', konum, q, olcek | matris (mat4), onceki:{konum,q,olcek|matris}, cay:{seviye(m),dem,calkanti}|null, renk:[1,1,1], bugu:0..1, masaY (bastığı masanın y'si), basit }]
  // sahneKopya + derinlik: opak sahnenin kopyaları (çizilen hedefe bağlı OLMAYAN dokular). kup: samplerCube, mip'li.
  function ciz({ nesneler, sahneKopya, derinlik, kup, kupSiddet = 1, kopyaMip = null, kup_yuz = null }) {
    if (!nesneler.length) return;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
    const uSahneB = [kopyaMip ?? (sahneKopya.mip ? sahneKopya.seviye - 1 : 0), kup.w, kup.mip ? kup.seviye - 1 : 0, kupSiddet];
    for (const n of nesneler) {
      const P = profilAl(n.profil || 'bardak'), M = n.matris || mKur(n.konum, n.q, n.olcek), o = n.onceki, Me = o ? (o.matris || mKur(o.konum, o.q, o.olcek)) : M;
      G.ata(n.basit ? prog.az : prog.tam, { uM: M, uMe: Me, uMt: mTers(M), uProfil: P.doku, uPB: P.uPB, uPN: P.uPN, ...cayU(P, n, M), uCatlak: n.catlak ? [n.catlak[0], n.catlak[1], 0, 0] : [0, 0, 0, 0], uCatlakD: P.catlakD || bosD, uCamR: [...(n.renk || [1, 1, 1]), n.bugu ?? .6], uSahneKopya: sahneKopya, uDerinlik: derinlik, uKup: kup, uSahneB, uMasaY: n.masaY ?? M[13] - .003 });
      G.vao(P.vao); gl.drawElements(gl.TRIANGLES, P.dizin.length, gl.UNSIGNED_SHORT, 0);
    }
    G.vao(null); gl.disable(gl.CULL_FACE);
  }

  // --- kostik ----------------------------------------------------------------------
  const kp = G.program({ ad: 'kostik', vs: KOSTIK_VS, fs: KOSTIK_FS, tanim: { ADIM: 26, SADE: true } }), kg = G.program({ ad: 'kostik-golge', fs: KGOLGE_FS, tanim: { ADIM: 24, SADE: true } });
  const kdok = {};
  // gunesYonu: güneşe doğru birim yön. Desen yalnız yüksekliğe bağlı (eşya dönel); azimut okurken uygulanır.
  // guc: camdan geçen ışığın gösteriş çarpanı (1 = fiziksel). Dönen: { doku, uKostikB:[başlangıç, uzunluk, en, mip], foton }. Yükseklik 0.25 dereceden az değiştiyse yeniden hesaplanmaz.
  function kostik(gunesYonu, { profil = 'bardak', cay, foton = telefon ? 300000 : 1200000, zorla = false, guc = 1.5 } = {}) {
    const P = profilAl(profil), yuk = Math.max(.07, Math.asin(Math.min(1, Math.max(-1, gunesYonu[1])))), W = telefon ? 640 : 1024, H = telefon ? 320 : 512;
    const K = kdok[profil] || (kdok[profil] = (() => { const doku = G.doku({ w: W, h: H, bicim: 'rgba16f', mip: true, aniso: 8 }); return { doku, hedef: G.hedef({ renkler: [doku] }), yuk: 9 }; })());
    const anahtar = cay === undefined ? 'v' : JSON.stringify(cay); if (!zorla && Math.abs(K.yuk - yuk) < .0044 && K.anahtar === anahtar) return K;
    if (K.foton && !zorla) foton *= .4; // güneş kayarken ucuz tazeleme
    const cek0 = K.foton && !zorla ? 7 : 5; K.yuk = yuk; K.anahtar = anahtar;
    const boy = Math.min(.62, P.yuk / Math.tan(yuk) * 1.12 + P.rM * 2 + .05), en = P.rM * 2 + .15, L = [Math.cos(yuk), Math.sin(yuk), 0];
    K.uKostikB = [-P.rM - .02, boy, en, 0]; const uKB = [K.uKostikB[0], boy, en, telefon ? Math.min(cek0, 5) : cek0];
    const cu = cayU(P, { cay }, null); cu.uCaySonum = cu.uCaySonum.map(x => x * .62); // masadaki kehribar biraz daha açık: göz alışması
    const ort = { uProfil: P.doku, uPB: [P.rM, P.y0, P.y1, dalga * 1.6], uPN: P.uPN, ...cu, uL: [...L, .0055], uKB };
    G.bagla(K.hedef); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false);
    G.gecis(kg, ort);
    const gx = Math.round(Math.sqrt(foton * .55)), gy = Math.round(foton / gx), eY = P.rM * .96, yY = P.y1 * .5 * L[0] + eY * L[1];
    const alan = (2 * eY) * (2 * yY) / (gx * gy) / L[1], teksel = boy / W * en / H, cek = Math.PI / 4 * uKB[3] ** 2 / 3; // çekirdek toplamı (teksel)
    gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE);
    G.ata(kp, { ...ort, uKI: [gx, gy, 1, guc * alan / teksel / cek] }); G.vao(G.bosVao); gl.drawArrays(gl.POINTS, 0, gx * gy);
    gl.disable(gl.BLEND); gl.depthMask(true); G.mipYap(K.doku); K.foton = gx * gy; return K;
  }

  // --- buhar --------------------------------------------------------------------------
  const bp = G.program({ ad: 'buhar', vs: BUHAR_VS, fs: BUHAR_FS, tanim: { BADIM: telefon ? 9 : 22 } });
  const z = zar(77), g3 = G.doku({ tur: '3d', w: 32, h: 32, k: 32, bicim: 'r8', sarma: 'tekrar', veri: Uint8Array.from({ length: 32768 }, () => z() * 256) });
  // taban: çay yüzeyinin ortası (dünya). cekim: {yon:[x,y,z] birim, guc: metre/metre}. Harmanlı çizilir; cam çiziminden sonra, HDR hedefe.
  function buharCiz({ taban, derinlik, yaricap = .021, boy = .17, hiz = .075, siddet = 60, tohum = 1.7, cekim = null }) {
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    G.ata(bp, { uB: [...taban, tohum], uBk: [yaricap, boy, hiz, siddet], uCek: cekim ? [...cekim.yon, cekim.guc] : [0, 0, 0, 0], uDerinlik: derinlik, uGur3: g3 });
    G.vao(G.bosVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.depthMask(true);
  }
  // derlemeyi önceden başlat; hepsi bitti mi?
  const hepsi = [prog.tam, prog.az, kp, kg, bp];
  return { ciz, cayU, kirikAl, kostik, buharCiz, profil: profilAl, PROFIL, CAY_SONUM, gurultu3: g3, hazir: () => hepsi.every(p => p.bitti()), kostikUniform: (K) => ({ uKostik: K.doku, uKostikB: K.uKostikB }) };
}
// float32 -> half (doğrusal süzgeçli 32F yoksa)
function yarim(a) { const o = new Uint16Array(a.length), f = new Float32Array(1), u = new Uint32Array(f.buffer); for (let i = 0; i < a.length; i++) { f[0] = a[i]; const x = u[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; o[i] = e <= 0 ? (e < -10 ? s : s | ((m | 0x800000) >> (14 - e))) : e > 30 ? s | 0x7bff : s | (e << 10) | (m >> 13); } return o; }
