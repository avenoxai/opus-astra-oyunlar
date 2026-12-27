// Bardağın yutulması: titreme, çatlak ağı, patlama, sıvı çay (cam/sivi.js). Hepsi T'nin kapalı fonksiyonu; geri akınca bardak yeniden birleşir.
import * as M from '../cekirdek/mat.js'; import { kirikTampon, kure, KIRIK_VS, KIRIK_FS, DAMLA_VS, SEKER_VS, SEKER_FS } from '../cam/kirilma.js'; import { siviKur, BETA, SIVI_VS, SIVI_FS, SIVI_GOLGE_VS, DAMLA_FS } from '../cam/sivi.js'; import { CAY_SONUM } from '../cam/cam.js';
const dikMi = (N) => 1 - 2 * (N.donme[0] ** 2 + N.donme[2] ** 2) > .3; // devrik yakalanan bardak boştur
const YOK = 1e8, ORTA = 0.045, BUYUK = 0.7; // BUYUK: bu yarıçaptan iri delikte bardak nokta kadar kalır, paket ağı yeter
export async function bardakEk({ Mo, G, D, telefon }) {
  const gl = G.gl, cam = Mo.camModul, P = cam.kirikAl('bardak'), ag = kirikTampon(P.kirik), sv = siviKur(P, { telefon }), kr = kure(telefon ? 12 : 22, telefon ? 8 : 14), DAMLA = telefon ? 30 : 110;
  const vao = (veri, dizin, yer, adim) => { const v = gl.createVertexArray(); G.vao(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, veri, gl.STATIC_DRAW); let o = 0; yer.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, adim * 4, o * 4); o += n; }); const d = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, dizin, gl.STATIC_DRAW); G.vao(null); return v; };
  const vK = vao(ag.kose, ag.dizin, [4, 3, 4], 11), vD = vao(kr.kose, kr.dizin, [3], 3);
  const pr = (ad, vs, fs, tanim) => G.program({ ad: 'bardak ' + ad, vs, fs, tanim }), pK = pr('kenar', KIRIK_VS, KIRIK_FS, { KENAR: true }), pY = pr('yüz', KIRIK_VS, KIRIK_FS), ST = { DN: sv.N, AN: telefon ? 11 : 22, ADIM: telefon ? 9 : 14, CADIM: telefon ? 6 : 8, SEK: telefon ? 2 : 3, SAHNE_ADIM: telefon ? 5 : 10, BETA }, pC = pr('çay', SIVI_VS, SIVI_FS, ST), pD = pr('damla', DAMLA_VS, DAMLA_FS, { SAHNE_ADIM: 6 }), pS = pr('şeker', SEKER_VS, SEKER_FS), GB = 'void main(){}', gC = pr('çay gölge', SIVI_GOLGE_VS, GB, ST), gS = pr('şeker gölge', SEKER_VS, GB, { GOLGE: true });
  const SAY = telefon ? [4, 3, 4] : [6, 4, 6], TANE = SAY[0] * SAY[1] * SAY[2]; let sekerler = [], seker = [];
  let liste = null, etkin = [], onceDl = null, Cm = null, Sm = null, agirlar = []; const f32 = Math.fround;
  const kur = () => { liste = D.nesneler.filter(N => N.E && N.E.ad === 'bardak').map((N, i) => ({ N, i, aci: null })); sekerler = D.nesneler.filter(N => N.E && /^kup_seker/.test(N.E.ad)); };
  // --- duruş ---
  const orta = (N) => M.topla(N.konum, M.qDondur(N.donme, [0, ORTA * N.olcek, 0])), gos = (N) => 1 - M.yumusak(.11, .24, N.delikR), kopus = (N) => N.sure * M.lerp(.12, .25, gos(N)); // patlamaya kadar (sn); gos: küçük delikte bardak yana süzülüp gösterilir
  const yonAl = (T) => Cm && Cm.n ? Cm.oku(T * 60)[0] : 0, yanAl = (y) => [-Math.sin(y), 0, Math.cos(y)]; // kameranın kayıttaki yönü: geri sararken aynı
  const yakin = (u, R) => M.yumusak(5.2, 1.9, u / R);
  const aciBul = (N, dk) => { const d = M.qDondur(M.qTers(N.donme), M.cikar(dk, orta(N))); return Math.atan2(-d[2], d[0]); };
  function durus(b, T, dl) { // -> bütün hâlin duruşu + kırıkların başlangıç duruşu
    const N = b.N, t = T - N.tYut, tut = t >= 0, dk0 = tut ? N.delikK : dl.k, R = tut ? N.delikR : dl.R, m = orta(N), g = M.birim(M.cikar(dk0, m)), u = Math.hypot(...M.cikar(dk0, m)), tb = kopus(N), h = tut ? M.yumusak(0, tb, t) : 0, gs = tut ? gos(N) : 0; let eks = [0, 0, 0, 0], gy = g;
    const ya = yakin(u, R), on = Math.max(N.hasar || 0, .30 * M.yumusak(2.5, 1.75, u / R)), sar = (tut ? M.lerp(.35 + .65 * on, 1, h) * (1 - M.yumusak(tb, tb + .12, t)) : on) * R * .010 * M.sinir(.03 / R, .2, 1), f = 1 + 1.4 * h; let k = [...N.konum], q = N.donme, kay = [0, 0, 0];
    if (sar > 0) k = M.topla(k, [Math.sin(T * 71 + b.i) * sar + Math.sin(T * 113) * sar * .5, Math.abs(Math.sin(T * 93 + 2)) * sar * .6, Math.sin(T * 83 + 4) * sar + Math.sin(T * 127 + 1) * sar * .5]);
    if (tut) { kay = M.carp(M.cikar(dl.k, N.delikK), .93 * M.yumusak(-.02, .13 * N.sure, t) * (N.sonYon === undefined ? 1 : M.yumusak(0, .05, t))); const th = .07; k = M.topla(M.topla(k, kay), M.topla(M.carp(N.hiz, th * (1 - Math.exp(-t / th))), [g[0] * R * .10 * h * h, R * .16 * h * h, g[2] * R * .10 * h * h])); 
      if (gs > 0) { // gösteri: delikle bardak yan yana dursun diye kameranın sağına ya da soluna, siluetin dışına süzülür
        const sy = N.sonYon, y0 = yanAl(sy ?? yonAl(N.tYut)), x0 = M.nokta(M.cikar(m, sy === undefined ? N.delikK : dl.k), y0), yn = x0 > .3 * R ? 1 : -1, yw = sy ?? yonAl(Math.min(T, N.tYut + tb)), yan = yanAl(yw), on3 = [Math.cos(yw), 0, Math.sin(yw)], Rs = dl.R, ol = N.olcek, he = M.yumusak(0, tb * .92, t) * gs;
        gy = M.birim(M.karis(g, M.carp(yan, -yn), .9 * he)); const e = M.capraz([0, 1, 0], gy); q = M.qCarp(M.qEksen(e, M.lerp(.20 * h * h, .40 * he, gs)), q);
        const hd = M.topla(M.topla(N.delikK, kay), M.topla(M.carp(yan, yn * Math.max(1.6 * Rs, 1.15 * Rs + .040 * ol)), M.topla([0, Math.max(.8 * Rs, .45 * Rs + .020 * ol), 0], M.carp(on3, -.75 * Rs))));
        k = M.karis(k, M.cikar(hd, M.qDondur(q, [0, ORTA * ol, 0])), he); eks = [-.85 * yn * on3[0], yn < 0 ? .5 : -.12, -.85 * yn * on3[2], gs > .5 ? 1 : 0]; // soldaki de sağdaki de deliğin tepesinden aşar
      } else { const e = M.capraz([0, 1, 0], g); q = M.qCarp(M.qEksen(e, .20 * h * h), q); } }
    return { k, q, kay, g: gy, eks, R, tb, t, on: tut ? M.lerp(on, 1.08, M.yumusak(-.05 * tb, tb * .85, t)) : on, ya: Math.max(ya, h), h };
  }
  // --- son bardak: geri sararken ilk yutulan bardağın tabağı boş kalır; delik masanın başına varınca onu kendisi geri koyar (oyunun ilk lokması son hareket olur)
  const SB = { r: null, aktif: false, bitti: false, Tg: 0, TgE: 0, an: 0, N: null, b: null, basladi: false }, BEK = .16, HIZ_ = .52, AGIR_ = .72, SK = .165, TOP = HIZ_ + AGIR_, KOY = .76; // son bardak: bekleyiş, delikten çıkış (hızlı), birleşme (ağır çekim, son SK saniyelik oyun süresi), yerine konuş
  SB.koy = KOY; SB.hizli = HIZ_; // ses aynı süreleri buradan okur
  const son = ({ dt, sarma, basta, T, basT, yon }) => {
    if (!liste) return SB; if (!sarma) { SB.aktif = SB.bitti = false; let e = null; for (const b of liste) { const N = b.N; if (N.tYut > YOK || N.delikR > .11 || 1 - 2 * (N.donme[0] ** 2 + N.donme[2] ** 2) < .3) continue; if (!e || N.tYut < e.N.tYut) e = b; } SB.r = e ? { b: e, tYut: e.N.tYut, sure: e.N.sure, delikK: [...e.N.delikK], delikR: e.N.delikR, hiz: [...(e.N.hiz || [0, 0, 0])], hasar: e.N.hasar || 0, konum: [...e.N.konum], donme: [...e.N.donme] } : null; return SB; }
    const r = SB.r; if (!r) return SB; if (!SB.aktif) { if (SB.bitti || basT < r.tYut + r.sure + 4 /* ilk saniyelerde kısa geri sarış bardağı kendi anında birleştirir */ || T >= r.tYut + r.sure) return SB; const N = r.b.N; SB.aktif = true; SB.basladi = false; SB.an = 0; SB.Tg = SB.TgE = r.tYut + r.sure; SB.N = Object.assign(Object.create(Object.getPrototypeOf(N)), N, { tYut: r.tYut, sure: r.sure, delikK: r.delikK, delikR: r.delikR, hiz: r.hiz, hasar: r.hasar, gizli: false }); SB.b = { N: SB.N, i: r.b.i, aci: null, once: null }; }
    if (!basta) return SB; SB.N.sonYon = yon; SB.N.konum = r.b.N.konum; SB.N.donme = r.b.N.donme; SB.an += Math.min(dt, .05); const tb = kopus(SB.N), a = SB.an - BEK; let t = r.sure; if (a > 0) { SB.basladi = true; if (a < TOP) { const x = a / HIZ_, u = r.sure - tb, v = SK / AGIR_ * HIZ_; t = tb + (a > HIZ_ ? SK * (1 - (a - HIZ_) / AGIR_) : u * (2 * x ** 3 - 3 * x * x + 1) - 1.5 * (u - SK) * (x ** 3 - 2 * x * x + x) + SK * (3 * x * x - 2 * x ** 3) - v * (x ** 3 - x * x)); } else { const x = Math.min(1, (a - TOP) / KOY), y = 1 - x; t = tb * y * (.35 + .65 * y); if (x >= 1) { SB.bitti = true; SB.aktif = false; t = 0; } } } SB.TgE = SB.Tg; SB.Tg = r.tYut + Math.max(t, 1e-4); SB.kala = Math.max(0, TOP + KOY - a); return SB; };
  const guncelle = ({ T: T0, Te: Te0, kam, delik, S }) => { let T = T0, Te = Te0;
    if (!liste) kur(); etkin.length = 0; const dlE = onceDl || delik; onceDl = { k: [...delik.k], R: delik.R };
    if (SB.aktif) { const N0 = SB.r.b.N, k0 = N0.konum, yok = !SB.basladi, sa = yok ? 0 : 1 - M.yumusak(0, .5 * kopus(SB.N), SB.Tg - SB.r.tYut), Q = Mo.bardaklar; for (let i = Mo.camNesneler.length - 1; i >= 0; i--) if (Mo.camNesneler[i].konum === k0) Mo.camNesneler.splice(i, 1); for (let i = 0; i < 4; i++) if (Q[i * 4 + 3] > 0 && Math.hypot(Q[i * 4] - k0[0], Q[i * 4 + 2] - k0[2]) < .002) Q[i * 4 + 3] = 0; if (Mo.buharlar) Mo.buharlar = Mo.buharlar.filter(h => Math.hypot(h.k[0] - k0[0], h.k[2] - k0[2]) > .03 || ((h.s *= M.yumusak(.75, 1, sa)) > .02)); }
    for (const b0 of SB.aktif && SB.basladi ? [...liste, SB.b] : liste) { const b = b0, sb = b === SB.b, N = b.N; if (SB.aktif && b === SB.r.b) { N.gizli = true; SB.gizledi = N; continue; } if (SB.gizledi === N) { N.gizli = false; SB.gizledi = null; } if (sb) { T = SB.Tg; Te = SB.TgE; } const t = T - N.tYut; let giz = false;
      if (t >= N.sure || (N.tYut < YOK && N.delikR > BUYUK) || (t < 0 && delik.R > BUYUK)) { N.gizli = false; continue; }
      const uz = Math.hypot(...M.cikar(N.konum, kam.goz)), u = Math.hypot(...M.cikar(orta(N), delik.k)); if (t < 0 && u > 6 * delik.R && !(N.hasar > 0)) { if (N.tYut > YOK) b.aci = null; N.gizli = false; continue; }
      if (b.aci === null) b.aci = aciBul(N, t >= 0 ? N.delikK : delik.k);
      const d = durus(b, T, delik); giz = N.hasar > 0 || t >= 0; N.gizli = giz;
      if (t < d.tb) { // bütün ama çatlayan bardak: ışın izlemeli cam
        let e = Mo.camNesneler.find(x => x.konum === N.konum); if (!e) { e = { profil: 'bardak', olcek: N.olcek, basit: uz > 1.2 }; Mo.camNesneler.push(e); }
        const o = b.once && Math.abs(b.once.T - Te) < 1e-4 ? b.once : null; Object.assign(e, { konum: d.k, q: d.q, onceki: o && { konum: o.k, q: o.q, olcek: N.olcek }, cekim: [...d.g, .34 * d.ya], calkanti: .0012 + .007 * d.ya * d.ya + .012 * d.h, catlak: d.on > .01 ? [d.on, b.aci] : null }); b.once = { T, k: d.k, q: d.q };
        if (giz) { const s = 1 - M.yumusak(0, .55 * d.tb, t), B = Mo.bardaklar; for (let i = 0; i < 4; i++) if (B[i * 4 + 3] <= 0) { B.set([...N.konum, s], i * 4); break; } }
      } else if (uz < 40 * delik.R) { const e = durus(b, Math.max(Te, N.tYut + d.tb), dlE); etkin.push({ b, d, e, tE: Math.max(Te - N.tYut - d.tb, 0), uz }); }
    }
    etkin.sort((a, b) => a.uz - b.uz); if (etkin.length > 5) etkin.length = 5; for (const x of etkin) x.u = uni(x);
    // küp şekerler: yakalanınca paket ağı gizlenir, taneler çizilir
    seker.length = 0; for (const N of sekerler) { const t = T - N.tYut, b = t >= 0 && t < N.sure && N.delikR < BUYUK && seker.length < 10; N.gizli = b; if (!b) continue; const kay = (dl, tt) => M.carp(M.cikar(dl.k, N.delikK), .9 * M.yumusak(0, .2 * N.sure, tt)), a = kay(delik, t), tE = Math.max(Te - N.tYut, 0), c = kay(dlE, tE), K = N.E.kutuBoy, m = M.topla(N.konum, M.qDondur(N.donme, [0, K[1] / 2, 0])), u = Math.hypot(...M.cikar(m, N.delikK));
      seker.push({ uKon: [...M.topla(N.konum, a), N.olcek, ...M.topla(N.konum, c), N.olcek], uDon: [...N.donme, ...N.donme], uDk: [...M.topla(N.delikK, a), N.delikR, ...M.topla(N.delikK, c), N.delikR], uOl: [t, N.sure, N.tohum, 0, tE, N.sure, N.tohum, 0], uUz: [Math.max(0, u - .011), u + .011, N.konum[1] - .004, 0], uKup3: K, uSay: SAY, uEks: [0, 0, 0, 0] }); }
  };
  const uni = ({ b, d, e, tE }) => { const N = b.N, qa = M.qEksen([0, 1, 0], b.aci), dk = (x) => M.topla(N.delikK, x.kay), mer = M.topla(d.k, M.qDondur(d.q, [0, ORTA * N.olcek, 0])), u = Math.hypot(...M.cikar(mer, dk(d))), kal = N.sure - d.tb;
    const y = (x) => M.qCarp(x.q, qa); return { uKon: [...d.k, N.olcek, ...e.k, N.olcek], uDon: [...y(d), ...y(e)], uDk: [...dk(d), N.delikR, ...dk(e), N.delikR], uOl: [d.t - d.tb, kal, N.tohum, d.tb, tE, kal, N.tohum, d.tb], uUz: [Math.max(0, u - .046 * N.olcek), u + .046 * N.olcek, N.konum[1] - .0046, .027], uBar: [sv.ust, sv.alt, .34], uEks: d.eks }; };
  // bu karenin damlaları: ilk isteyen kanca hesaplar
  const sivi = (x) => { if (x.s === undefined) { const q = x.u.uDon.slice(0, 4), m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap(e => [...M.qDondur(q, e), 0]); x.s = dikMi(x.b.N) ? sv.hesapla(x.u, Mo.K, etkin.indexOf(x), cam.cayU(P, { cekim: [...x.d.g, .34 * x.d.ya + .30 * M.yumusak(.03, .16, x.d.t - x.d.tb)], calkanti: .02 }, m)) : null; } return x.s; };
  // ilk karede (perde kapalıyken) her program bir kez boş çizilir: ekran kartı derlemesi patlama anına kalmaz
  let isindi = false; const isit = (cu) => { isindi = true; const H = Mo.hedefler; cayliKopya(H); const o = { uSahneKopya: cu.sahneKopya, uDerinlik: cu.derinlik, uKup: cu.kup, uProfil: P.doku, uKutu: [3, 3, 3, 3], uDn: 0, uGov: [0, 0, 1, 1], uOl: [9, 1, 0, 0, 9, 1, 0, 0], uKon: [0, 0, 0, 1, 0, 0, 0, 1], uDon: [0, 0, 0, 1, 0, 0, 0, 1], uDk: [0, 1, 0, 1, 0, 1, 0, 1], uUz: [0, 1, 0, 1], uEks: [0, 0, 0, 0], uSay: SAY, uKup3: [1, 1, 1] }; G.bagla(H.ileri); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    G.ata(pC, o); G.vao(G.bosVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); G.ata(pD, o); G.vao(vD); gl.drawElementsInstanced(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0, 1); G.ata(pK, o); G.vao(vK); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_INT, 0);
    G.bagla(H.ileriT); gl.enable(gl.BLEND); gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); gl.blendFunc(gl.ONE, gl.CONSTANT_ALPHA); G.ata(pY, o); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_INT, ag.kenar * 4); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); G.vao(null); G.bagla(H.ileri); };
  let kop = null; const cayliKopya = (H) => { if (!kop || kop.w !== Mo.W || kop.h !== Mo.H) { if (kop) { G.sil(kop); G.sil(kop.doku); } kop = G.hedef({ renkler: [G.doku({ w: Mo.W, h: Mo.H, bicim: 'rgba16f' })] }); } gl.bindFramebuffer(gl.READ_FRAMEBUFFER, H.isik.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, kop.f); gl.blitFramebuffer(0, 0, Mo.W, Mo.H, 0, 0, Mo.W, Mo.H, gl.COLOR_BUFFER_BIT, gl.NEAREST); G.bagla(H.ileri); return kop.doku; };
  const katman = {
    golge(_, k, i, c) { if (i > 1) return; for (const x of etkin) { const s = sivi(x); if (!s || !s.uDn) continue; G.ata(gC, { uDa: s.uDa, uDf: s.uDf, uCizM: c.cm }); G.vao(vD); gl.drawElementsInstanced(gl.TRIANGLES, kr.dizin.length, gl.UNSIGNED_SHORT, 0, s.uDn); }
      for (const u of seker) { G.ata(gS, { ...u, uCizM: c.cm }); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, TANE); } },
    gtampon() { for (const u of seker) { G.ata(pS, u); G.vao(G.bosVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, TANE); } },
    cam(_, k, cu) {
    if (!isindi) isit(cu); if (!etkin.length) return; const H = Mo.hedefler, kup = cu.kup, ort = { uKup: kup, uKupB: [kup.w, kup.seviye - 1, 0, 0] };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(G.tersZ ? gl.GREATER : gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); G.bagla(H.ileri);
    const sB = { ...ort, uSahneKopya: cu.sahneKopya, uDerinlik: cu.derinlik, uSahneB: [cu.sahneKopya.seviye - 1, kup.w, kup.seviye - 1, 1] }; let islak = false;
    for (const x of etkin) { const s = sivi(x); if (!dikMi(x.b.N) || !s) continue; const cay = { ...sB, ...x.u, uCayS: [...CAY_SONUM, 1], uMasaY: x.u.uUz[2] }; islak = true;
      if (!s.bos) { G.ata(pC, { ...cay, ...s, uProfil: P.doku, uPB: P.uPB, uPN: P.uPN }); G.vao(G.bosVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      G.ata(pD, { ...cay, uDamla: DAMLA }); G.vao(vD); gl.drawElementsInstanced(gl.TRIANGLES, kr.dizin.length, gl.UNSIGNED_SHORT, 0, DAMLA); }
    // kırılma yüzleri arkadaki çayı da görsün: çaylı sahnenin kopyası
    const ky = islak ? cayliKopya(H) : cu.sahneKopya; for (const x of etkin) { G.ata(pK, { ...sB, ...x.u, uSahneKopya: ky }); G.vao(vK); gl.drawElements(gl.TRIANGLES, ag.kenar, gl.UNSIGNED_INT, 0); }
    // cam yüzleri: arkasını gösterir, yansımayı ekler; alfa (uzaklık) en küçük olanı tutar
    G.bagla(H.ileriT); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquationSeparate(gl.FUNC_ADD, gl.MIN); gl.blendFunc(gl.ONE, gl.CONSTANT_ALPHA); gl.blendColor(0, 0, 0, .935);
    for (const x of etkin) { G.ata(pY, { ...ort, ...x.u }); G.vao(vK); gl.drawElements(gl.TRIANGLES, ag.yuz, gl.UNSIGNED_INT, ag.kenar * 4); }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.depthMask(true); G.vao(null); G.bagla(H.ileri); Mo.D.cizim += 4 * etkin.length; Mo.D.ucgen += (ag.dizin.length + kr.dizin.length * DAMLA) / 3 * etkin.length;
  } };
  // ağırlaşma: gösteri sürerken delik yavaşlar (durmaz), olay kadrajda okunur; yalnız masa üstündeki küçük delikte
  const AGIR = [[/^bardak$/, .055, .085, 1.15, 1.55, 1, 1.1], [/^(semaver|caydanlik)/, .15, .24, .75, 1.15, 1, 1.1], [/^masa_mermer$/, .24, .36, .7, 1.1, .75, 1.6]]; // ad, R sınırları, süre (tam, biter), güç, hız sınırı (R/sn)
  const it = (Dz) => {
    let w = 0, v = 9; for (const { n, a } of agirlar) { if (n.tYut > YOK) continue; const t = Sm.T - n.tYut; if (t < 0 || t > a[4]) continue; const x = (1 - M.yumusak(a[1], a[2], n.delikR)) * a[5] * M.yumusak(0, .14, t) * (1 - M.yumusak(a[3], a[4], t)); if (x > w) { w = x; v = a[6]; } } if (w <= 0) return;
    const hz = Math.hypot(Dz[4], Dz[6]), k = 1 - w + w * Math.min(1, v * Dz[3] / (hz || 1e-9)), o = Sm.delik.k; if (k >= 1) return; Dz[0] = f32(o[0] + (Dz[0] - o[0]) * k); Dz[2] = f32(o[2] + (Dz[2] - o[2]) * k); Dz[4] = f32(Dz[4] * k); Dz[6] = f32(Dz[6] * k); };
  // ağır çekim: kara deliğin yanında zaman yavaşlar. Oyunun ilk bardağı patlarken oyun saati beşte bire iner, göz bardağa sokulur, odak kırıklara kayar. Hepsi T'nin kapalı işlevi: geri sararken de aynı yerde ağırlaşır
  const ilkB = () => { let e = null; if (liste) for (const b of liste) if (b.N.tYut < YOK && (!e || b.N.tYut < e.N.tYut)) e = b; return e && e.N.delikR < .11 && dikMi(e.N) ? e : null; };
  const pen = (t, a, b, c, d) => M.yumusak(a, b, t) * (1 - M.yumusak(c, d, t)), zaman = (T) => { const e = SB.aktif ? null : ilkB(); return e ? 1 - .8 * pen(T - e.N.tYut - kopus(e.N), -.035, .002, .135, .215) : 1; };
  const makro = (T, kam, dl) => { const sb = SB.aktif && SB.basladi, b = sb ? SB.b : SB.aktif ? null : ilkB(); if (!b) return null; const Ts = sb ? SB.Tg : T, t = Ts - b.N.tYut - kopus(b.N), w = pen(t, -.27, .02, .17, .52); if (w <= 0) return null;
    const d = durus(b, Ts, dl), o = M.topla(d.k, M.qDondur(d.q, [0, ORTA * b.N.olcek, 0])), y = M.yumusak(-.10, .24, t), g0 = M.karis(kam.goz, o, (.25 + .08 * y) * w), g = M.topla(o, M.qDondur(M.qEksen([0, 1, 0], .17 * (y - .5) * w), M.cikar(g0, o)));
    return { ...kam, goz: g, hedef: M.karis(kam.hedef, M.topla(M.karis(o, dl.k, .25), [0, .010, 0]), .85 * w), fov: kam.fov * (1 - .12 * w), odak: [o, w] }; };
  const adim = (S, etkin, C) => { Cm = C || Cm; if (Sm !== S) { Sm = S; const e = S.engel; S.engel = (Dz) => { if (e) e(Dz); it(Dz); }; agirlar = S.nesneler.map(n => ({ n, a: AGIR.find(a => a[0].test(n.esya.ad)) })).filter(x => x.a); } };
  const E = { son, sb: SB, zaman, makro, katman, adim, programlar: [pK, pY, pC, pD, pS, gC, gS], guncelle, durus, get etkin() { return etkin; } }; if (window.KURU) window.BARDAK = E; return E;
}
