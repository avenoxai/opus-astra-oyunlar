// Mercek adımı (motorun 10. adımı): bir ya da iki deliğin bükme geçişi ve çıktının zamansal biriktirmesi.
// İki delik varken kameraya uzak olan önce kendi kutusuna çizilir; yakındaki, onu kendi uzaklığında duran bir perde gibi büker. Böylece biri ötekinin arkasından geçerken çevresine halka gibi sarılır.
import * as M from '../cekirdek/mat.js';
const BK = 2.5980762, DIS = 9, yum = M.yumusak;

export function mercekKur(Mo) {
  Mo.ikiMercek = true;
  const { G } = Mo, gl = G.gl; let D = null, sira = 0, ilk = true; const DL = new Map(); Mo.mercekSil = () => { for (const x of DL.values()) for (const t of x.sil) { if (t.f) gl.deleteFramebuffer(t.f); else if (t.d) gl.deleteTexture(t.d); } DL.clear(); D = null; };
  const doku = (bicim = 'rgba16f', filtre = 'dogrusal') => G.doku({ w: Mo.W, h: Mo.H, bicim, filtre });
  // hedefler: ekran boyu değişince yeniden kurulur; uzaktaki deliğinkiler ancak ikinci delik doğunca
  const hedefler = (iki, birik) => {
    if (D && D.s0 === Mo.H_.dokular.s0 && (!birik || D.y) && (!iki || D.u)) return D; const s0 = Mo.H_.dokular.s0; if (!D || D.s0 !== s0) { D = DL.get(s0) || null; ilk = true; if (!D) DL.set(s0, D = { s0, sil: [] }); if ((!birik || D.y) && (!iki || D.u)) return D; } /* her çözünürlük kademesinin takımı ayrı durur: geçişte silme ve ayırma yok */ const ek = (t) => (D.sil.push(t), t), hed = (...r) => ek(G.hedef({ renkler: r }));
    if (birik && !D.y) { D.y = ek(doku('rgba16f', 'en_yakin')); D.c = hed(ek(doku('rgba16f', 'en_yakin')), D.y); D.g = [0, 1].map(() => ek(doku())); D.gh = [Mo.H_.dokular.s0, Mo.H_.dokular.s1].map(x => D.g.map(g => hed(x, g))); ilk = true; }
    if (iki && !D.u) { D.u = ek(doku('rgba16f', 'en_yakin')); D.uy = ek(doku()); D.uz = ek(doku()); D.uh = hed(D.u, D.uy, D.uz); }
    return D;
  };
  Mo.mercekAyir = () => hedefler(true, !Mo.telefon && Mo.A.taa && Mo.A.mercekBirik !== false); /* açılışta ikinci kademenin takımı */
  const yer = (GI, p) => { const h = M.mUygula(GI, p); return [h[0] / h[3] * 0.5 + 0.5, h[1] / h[3] * 0.5 + 0.5, h[3]]; };
  // geçmişin yeri: merkezin şimdiki ve önceki ekran yeri, boy oranı
  const kilit = (o, k, R, e, birik, uzak) => { const a = yer(o.GI, k), b = e ? yer(o.GIe, e) : a, on = a[2] > 0 && b[2] > 0; const s = on && e && R > 0 ? M.sinir((e[3] / b[2]) / (R / a[2]), 0.5, 2) : 1; return [a[0], a[1], on ? b[0] : a[0], on ? b[1] : a[1], s, birik ? 1 : 0, uzak ? 1 : 0, 0]; };
  // bükülen bölgenin ekran kutusu (uv): küre izdüşümünün teğetleri. Kamera içindeyse bütün ekran
  const kutu = (o, k, ro, payPx) => { const v = M.mUygula(o.uG, k), z = -v[2], f = [o.I[0], o.I[5]], r = []; if (Math.hypot(v[0], v[1], v[2]) < ro * 1.05) return [0, 0, 1, 1]; for (let i = 0; i < 2; i++) { const l = Math.hypot(v[i], z), a = Math.atan2(v[i], z), t = Math.asin(Math.min(1, ro / Math.max(l, 1e-6))); if (l <= ro || a + t > 1.5 && a - t < -1.5) { r.push([0, 1]); continue; } const n = a - t > -1.5 ? Math.tan(Math.max(-1.5, a - t)) : -1e3, x = a + t < 1.5 ? Math.tan(Math.min(1.5, a + t)) : 1e3; if (a - t > 1.5 || a + t < -1.5) return null; r.push([n * f[i] * 0.5 + 0.5, x * f[i] * 0.5 + 0.5]); }
    const W = Mo.W, H = Mo.H, x0 = Math.max(0, Math.floor(r[0][0] * W - payPx)), y0 = Math.max(0, Math.floor(r[1][0] * H - payPx)), x1 = Math.min(W, Math.ceil(r[0][1] * W + payPx)), y1 = Math.min(H, Math.ceil(r[1][1] * H + payPx)); return x1 - x0 < 1 || y1 - y0 < 1 ? null : [x0 / W, y0 / H, x1 / W, y1 / H]; };
  // etki yarıçapı (m): gölgelendiricideki sönümün bittiği yer
  const etkiR = (k, R, goz, alan) => { const r0 = Math.hypot(k[0] - goz[0], k[1] - goz[1], k[2] - goz[2]) / (R / BK); return 5.2 * alan * Math.max(1, Math.sqrt(r0 * 0.055)) * R; };

  // k: kare bilgisi; o: { son, ortak (geçişin dokuları), GI, GIe (titreşimsiz şimdi/önce), uG, I, onceD (birinci deliğin önceki karesi) }. Dönen: sonuç dokusu
  return (k, o) => {
    const X = Mo.H_.dokular, tele = !!Mo.telefon, birik = !tele && Mo.A.taa && Mo.A.mercekBirik !== false, d = k.delik, q = k.oteki, goz = k.kam.goz, iki = !!(q && q.var && q.R > 0 && d.R > 0), W = Mo.W, Y = Mo.H;
    const T = hedefler(true, birik) /* ikinci deliğin dokuları açılışta ayrılır: doğum anında bellek ayırma takılması olmaz */, cs = o.son === X.s0 ? 1 : 0, cik = cs ? Mo.H_.s1 : Mo.H_.s0, h = birik ? T.c : cik; /* sonuç hep s0/s1'de kalır: sonraki kancalar (Ay'ın kararması) üstüne çizebilsin */ if (Mo.ilk || Mo.ilkE || !birik) ilk = true;
    const uz = (p) => Math.hypot(p[0] - goz[0], p[1] - goz[1], p[2] - goz[2]), tb = q && q.faz >= 2 ? q.tb : -1e9;
    const bir = { md: [...d.k, d.R, ...(k.disk?.eksen || [0, 1, 0]), k.disk?.guc || 0, ...(k.disk?.isik || [0, 0, 0]), k.disk?.parlama || 0], hizD: X.hiz, kil: birik ? kilit(o, d.k, d.R, o.onceD, birik) : null };
    // birleşince: kısa parlama, bozulan halka ve sönen iki kutuplu titreşim (yalnız T'nin işlevi)
    if (tb >= 0 && tb < 1.5) { const e = Math.exp(-tb / 0.36); bir.cin = [0.045 * e * Math.cos(tb * 6.2832 * 2.9) * yum(1.5, 1.0, tb), ekranAci(o, q.m, q.fi) + 2.2 * tb, 0.8 * Math.exp(-tb / 0.05), 0]; if (tb >= 0 && tb < 1.5) bir.md[7] *= 0.05 + 0.95 * yum(0.08, 0.62, tb); }
    if (tb >= 0 && tb < 1.5) { bir.disY = M.lerp(5, DIS, yum(0, 0.9, tb)); bir.bantK = 0.25 + 0.75 * yum(5, DIS, bir.disY); bir.zeminY = Math.max(k.zeminY ?? -1.6, -1.6); } // disk yeniden toplanır
    let R = null; if (!iki) { R = Mo.delikCiz(Mo, k, { ...o.ortak, sahne: o.son, hedef: h, ez: bir }); }
    else {
      const u1 = uz(d.k), u2 = uz(q.k), S = d.R + q.R, a = Math.hypot(d.k[0] - q.k[0], d.k[1] - q.k[1], d.k[2] - q.k[2]), px = q.R / Math.max(u2, 1e-6) * o.I[5] * 0.5 * Y;
      const rs1 = d.R / BK, rs2 = q.R / BK, kes = (rs) => M.sinir(0.62 * a / rs, 5, DIS); // yaklaşınca diskler birbirinin çekiminde kırpılır
      const kil2 = kilit(o, q.k, q.R, q.onceK, birik), zy2 = q.faz === 1 ? q.k[1] - 1.08 * q.R : -1.6;
      const ikinci = { md: [...q.k, q.R, ...q.eksen2, q.guc2, ...(q.isik2 || [0, 0, 0]), q.bes || 0], hizD: X.hiz, kil: birik ? kil2 : [...kil2.slice(0, 4), 1, 0, 0, 0], diskRenk: q.renk2, bantlar: null, kupUzak: false, zeminY: zy2, alan: 1, disY: kes(rs2),
        hale: [1 - yum(4, 10, px), px, M.nokta(M.cikar(q.k, goz), M.birim(M.cikar(k.kam.hedef, goz))) > 0 ? 1.002 / (-M.mUygula(o.uG, q.k)[2]) + 1e-9 : -1, (1 - yum(26, 72, px)) * (1 - (q.w || 0)) * (0.7 + 0.8 * (q.bes || 0))] };
      if (ikinci.hale[2] < 0) ikinci.hale[0] = ikinci.hale[3] = 0;
      bir.disY = kes(rs1); bir.bantK = 0.25 + 0.75 * yum(5, DIS, bir.disY); if (q.faz >= 2) bir.zeminY = M.lerp(k.zeminY ?? -1.6, -1.6, yum(0, 1.5, q.t));
      const ikiOnde = u2 < u1, A = ikiOnde ? { p: bir, k: d.k, R: d.R, alan: 1 } : { p: ikinci, k: q.k, R: q.R, alan: 1 }, B = ikiOnde ? { p: ikinci, k: q.k, R: q.R } : { p: bir, k: d.k, R: d.R };
      const ku = kutu(o, A.k, etkiR(A.k, A.R, goz, 1), !ikiOnde ? ikinci.hale[3] > 0 ? 5 * (3.2 * px + 6) : 2 : 2);
      if (ku) {
        const x0 = Math.round(ku[0] * W), y0 = Math.round(ku[1] * Y), x1 = Math.round(ku[2] * W), y1 = Math.round(ku[3] * Y); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0);
        const kl = [...A.p.kil || kilit(o, A.k, A.R, null, false)]; kl[6] = 1; Mo.delikCiz(Mo, k, { ...o.ortak, sahne: o.son, hedef: T.uh, ez: { ...A.p, kil: kl } }); gl.disable(gl.SCISSOR_TEST);
        const ileri = M.birim(M.cikar(k.kam.hedef, goz)), dz = Math.abs(M.nokta(M.cikar(A.k, B.k), ileri)) / Math.max(a, 1e-6), x = a / S;
        Object.assign(B.p, { uz: [...A.k, A.R], uzB: ku, uzD: T.u, uzY: T.uy, uzZ: T.uz, kop: [q.faz >= 2 ? 1.45 * yum(2.2, 1.15, x) * S / Math.max(d.R, q.R) * 0.5 : 0, x, yum(0, 0.35, dz) * (1 + 0.75 * yum(0.3, 0.9, dz) * (q.w || 0)), 0] });
      }
      R = Mo.delikCiz(Mo, k, { ...o.ortak, sahne: o.son, hedef: h, ez: B.p });
    }
    if (birik) { R.birik({ uHam: o.son, uSimdi: h.doku, uYan: T.y, uGecmis: T.g[sira ^ 1], uKutu: [0, 0, W, Y], uIlk: ilk ? 1 : 0, uGozD: o.ortak.goz, uPozD: o.ortak.pozlama }, T.gh[cs][sira]); sira ^= 1; ilk = false; }
    return cik.doku;
  };
  // yatay düzlemdeki açının ekrandaki karşılığı (rad)
  function ekranAci(o, m, fi) { const a = yer(o.GI, m), b = yer(o.GI, [m[0] + Math.cos(fi) * 50, m[1], m[2] + Math.sin(fi) * 50]); return Math.atan2((b[1] - a[1]) * Mo.H, (b[0] - a[0]) * Mo.W); }
}
