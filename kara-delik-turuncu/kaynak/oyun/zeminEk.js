// Eklenti: delik geçtiği yerde zemini söker (taş, kaldırım, arazi). Durum: yalnız deliğin yol kaydı; görüntü T'nin kapalı fonksiyonu.
import { izKur } from '../zemin/iz.js'; import { zeminCizKur } from '../zemin/ciz.js'; import { boruKur } from '../zemin/boru.js'; import { yaprakKur } from '../zemin/yaprak.js'; import * as Y from '../sehir/yer.js';
export async function zeminEk({ Mo, G, sehir, agac, telefon }) {
  const gl = G.gl, V = sehir.V, I = izKur(G, V, { telefon }), C = zeminCizKur(G, { telefon }), A = new Float32Array(4), B = new Float32Array(4), d = { cx: 0, cz: 0, adim: 1, kad: 0, bahce: false, acik: false };
  Mo.uZemin = { ...I.uniform, uZemA: A, uZemB: B, uZeminNo: sehir.nesneler[sehir.yakin.nesneSay - 4].i }; Object.assign(Mo.uDoku, Mo.uZemin); const Br = boruKur(G, V), yp = yaprakKur(G, agac, Mo.uZemin); // şehir gölgelendiricisi bunları ortak kümeden alır
  const h = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }; let R0 = 0; const ek = {
    I, C, d, programlar: [I.P, ...Object.values(C.P), ...Object.values(Br.P), yp],
    adim(S, etkin) { I.ekle(S.delik, S.adimNo); // ses: sökülme gürlemesi + tek tek taş; kaydı ses modülü tersten çalar
      const D = S.delik, R = D.R, v = Math.hypot(D.hiz[0], D.hiz[2]) / R, ses = window.SES; if (!etkin || !ses || !I.surer || R < 0.2 || R > 60 || v < 0.6) return; const g = Math.min(1, v / 6), a = S.adimNo;
      if (a % 9 === 0) ses.olay({ tur: 'tas', tip: 'titre', id: 'zemin', boy: 0.7 * R, siddet: 0.22 + 0.33 * g, taze: 0.24, pan: 0, uzak: 0 }); if (a % 13 === 0 && h(a) < 0.35 + 0.5 * g) ses.olay({ tur: 'tas', tip: h(a + 3) < 0.2 ? 'kirik' : 'darbe', boy: R * (0.12 + 0.22 * h(a + 1)), siddet: 0.25 + 0.3 * g * h(a + 2), pan: h(a + 5) * 1.2 - 0.6, uzak: 0 }); },
    buda(T) { I.buda(T); },
    guncelle({ T, delik, R }) {
      const k = delik.k; d.acik = I.seg > 0 && !ek.kapali; A[0] = d.acik ? 1 : 0; if (!d.acik) return; I.hazirla(k, R);
      d.adim = Math.pow(2, Math.ceil(Math.log2(R / 11))); const q = d.adim * 4; d.cx = Math.round(k[0] / q) * q; d.cz = Math.round(k[2] / q) * q; d.kad = Math.floor(Math.log2(R * 0.23)); const [s, n] = Y.snTers(k[0], k[2]); d.bahce = R < 4 && Math.abs(s) < 13 + 8 * R && n > -10.4 - 8 * R && n < 9.2 + 8 * R; d.icerde = R < 1.2 && Math.abs(s) < 13 - 8 * R && n > -10.4 + 8 * R && n < 9.2 - 8 * R; // bahçenin içi: yalnız kendi taşları
      A[1] = d.adim * 4 * (C.M / 2 - 1); A[2] = C.N0 / 2 - 2; R0 = R; A[3] = d.kad; B.set([d.cx, d.cz, ...I.yerN]);
    },
    katman: {
      golge(Mo, k, i, c) { if (!d.acik || i > 1) return; const u = { ...Mo.uZemin, uCizM: c.cm }; if (!i) C.cukur(true, u, d); C.tas(true, u, d); if (R0 < 40) Br.ciz(true, u); },
      gtampon(Mo, k) { C.ucgen = 0; if (!d.acik) return; const u = { ...Mo.ortak, uSil: Mo.uSil }; C.cukur(false, u, d); C.tas(false, u, d); if (R0 < 40) C.ucgen += Br.ciz(false, u); Mo.D.ucgen += C.ucgen; },
      parcacik(Mo, k, h) { if (!d.acik) return; G.bagla(h); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); C.toz({ ...Mo.uZemin, uDer: Mo.H_.dokular.der }); gl.disable(gl.BLEND); },
    },
  }; if (window.KURU) window.ZEMIN = ek; return ek;
}
