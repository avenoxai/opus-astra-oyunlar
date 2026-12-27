// Sürekli sesler: kara deliğin uğultusu ve ölçeğe göre çapraz geçen ortam (bahçe, sokak, şehir, yüksek rüzgar, uzay).
export function ortamKur(D) {
  const { fs, TAU, BLOK, sinir, yumusak, db, yak, zar, GUR, PEMBE, gurBas, Svf, Gezgin } = D;
  const L10 = (r) => Math.log10(Math.max(r, 1e-3));
  // --- kara delik ---
  class Delik {
    constructor() { this.f = 82; this.p = new Float64Array(8); this.lfo = new Float64Array(4); this.g = 0; this.d = 0; this.w = 0; this.s = [new Svf(), new Svf(), new Svf(), new Svf(), new Svf()]; this.gz = [new Gezgin(.11, 3), new Gezgin(.17, 5), new Gezgin(.7, 9), new Gezgin(1.9, 11)]; this.lpA = 0; this.bes = 0; this.vu = -1; this.vk = 0; this.vf = 0; this.vg = 0; this.vh = new Svf(); }
    vuuum(g, lr) { this.vu = 0; this.vg = g; this.vk = 0; this.vb = 100 * Math.pow(2, -(lr + 1.6) * .14); }
    isle(L, R, YL, YR, n, P) {
      const lr = L10(P.R), hedefF = 78 * Math.pow(2, -(lr + 1.6) * .22); this.f += (hedefF - this.f) * yak(.5);   // Ay'da ~35 Hz
      const uz = sinir((lr + 1.6) / 5.2, 0, 1), yok = P.sus || !P.var || P.soguk, hg = yok ? 0 : (.034 + .043 * uz) * (1 + .5 * P.bes), hd = yok ? 0 : (.012 + .02 * uz) * (.6 + 1.5 * P.bes), v = P.hiz / Math.max(P.R, .01), hw = yok ? 0 : .10 * (1 - Math.exp(-v * .16)) * (.55 + .45 * uz);
      const k = yak(.18), g0 = this.g, d0 = this.d, w0 = this.w; this.g += (hg - g0) * k; this.d += (hd - d0) * k; this.w += (hw - w0) * yak(hw > w0 ? .12 : .3);
      this.bes += (P.bes - this.bes) * yak(.22); const bes = this.bes, u0 = this.u || 0; this.u = u0 + (hg * (.2 + 1.05 * bes) * (1 - .1 * uz) * (.72 + .28 * this.gz[2].ileri(0)) * (1 + .7 * (1 - Math.exp(-v * .2))) - u0) * k; const f = this.f * (1 + .012 * this.gz[0].ileri() + .14 * bes), p = this.p, a1 = f / fs, a2 = f * 1.4983 / fs, a3 = f * 2.0062 / fs, a4 = f * .5012 / fs, a5 = f * 3.011 / fs, surus = 1.6 + 1.4 * P.bes + .5 * this.gz[1].ileri(), donme = (2.4 * Math.pow(2, -(lr + 1.6) * .62) + .1) * (1 + P.bes), al = donme / fs, S = this.s;
      const fb = sinir(f * 9, 180, 1100); S[0].ayar(fb, 6); S[1].ayar(fb * 1.68, 7); const fw = (210 + 520 * (1 - Math.exp(-v * .12)) + 120 * this.gz[2].ileri()) * (1.5 - .75 * uz); S[2].ayar(fw, .9); S[3].ayar(fw * 1.23, .9); S[4].ayar(fw * 2.7, 3.5);
      const hK = Math.max(4, 312 / f * (1 - .18 * uz)); let gi = gurBas(), gj = gurBas(), l0 = this.lfo[0], vS = 0; const es = .75 + .25 * this.gz[3].ileri();
      for (let i = 0; i < n; i++) {
        const u = i / n, g = g0 + (this.g - g0) * u, d = d0 + (this.d - d0) * u, w = (w0 + (this.w - w0) * u) * es;
        p[0] += a1; p[1] += a2; p[2] += a3; p[3] += a4; p[4] += a5; p[5] += a1 * 1.0021; p[6] += a1 * hK; p[7] += a1 * hK * 1.25; if (p[6] >= 2) p[6] -= 2; if (p[7] >= 1) p[7] -= 1; l0 += al; for (let j = 0; j < 6; j++) if (p[j] >= 1) p[j] -= 1; if (l0 >= 1) l0 -= 1;
        const lf = Math.sin(TAU * l0), t = Math.sin(TAU * p[0]) + .32 * Math.sin(TAU * p[1] + lf * .6) + .4 * Math.sin(TAU * p[2] + .9 * lf) + .55 * Math.sin(TAU * p[3]) + .12 * Math.sin(TAU * p[4]), t2 = .72 * Math.sin(TAU * p[0]) + .28 * Math.sin(TAU * p[5] + .7) + .4 * Math.sin(TAU * p[2] - .9 * lf) + .55 * Math.sin(TAU * p[3] + .5) + .32 * Math.sin(TAU * p[1] - lf * .6);
        const x = t * surus * .5, y = t2 * surus * .5, dl = x / (1 + Math.abs(x)) * g, dr = y / (1 + Math.abs(y)) * g;
        const nz = GUR[gi++ & 65535], dn = (S[0].bp(nz) * 2.2 + S[1].bp(nz) * 1.4) * d * 2.2, am = .5 + .5 * lf, am2 = 1 - am; // dönen disk: yaklaşan yan parlak
        const q = PEMBE[gj++ & 65535], wl = S[2].bp(q) * w * 2.6, wr = S[3].bp(PEMBE[gj + 9999 & 65535]) * w * 2.6, wh = S[4].bp(q) * w * .5;
        const gu = u0 + (this.u - u0) * u, ua = Math.sin(TAU * p[6] + lf) * .5 + Math.sin(TAU * p[6] * 1.5 + 1.7 * lf) * .4, ub = Math.sin(TAU * p[7]) * .34 + Math.sin(2 * TAU * p[6] - lf) * .24; // üst sesler 260-620 Hz'te kalır: küçük hoparlörde de duyulan gövde
        const l = dl + dn * (.25 + am) + wl + wh + (ua * (.4 + .8 * am) + ub * .6) * gu, r = dr + dn * (.25 + am2) + wr + wh + (ua * (.4 + .8 * am2) + ub * .6) * gu; L[i] += l; R[i] += r; YL[i] += l * .12 + dn * .3; YR[i] += r * .12 + dn * .3;
      }
      this.lfo[0] = l0;
      if (this.vu >= 0) { // evre atlama: içe çekilen soluk, sonra göğse vuran alçak iniş
        const g = this.vg, on = .34; this.vh.ayar(170 + 500 * yumusak(0, on, this.vu) - 380 * yumusak(on, on + .5, this.vu), .8);
        for (let i = 0; i < n; i++) { const t = this.vu + i / fs, s = t - on; let x = this.vh.bp(PEMBE[gi++ & 65535]) * (t < on ? t / on * (t / on) : Math.exp(-s * 5)) * .9; if (s > 0) { this.vf += (this.vb * (.6 + .95 * Math.exp(-s / .13)) + 0) / fs; if (this.vf >= 1) this.vf -= 1; const e = Math.min(1, s / .012) * (Math.exp(-s / .36) * .8 + Math.exp(-s / .08) * .6), q = TAU * this.vf, o = Math.sin(q) * e * 1.3 + Math.sin(q * 2) * e * .8 * Math.exp(-s / .5) + (Math.sin(q * 3) * .5 + Math.sin(q * 5) * .25) * e * Math.exp(-s / .3); x += o / (1 + Math.abs(o)) * 1.25; } x *= g; L[i] += x; R[i] += x; YL[i] += x * .16; YR[i] += x * .16; }
        this.vu += n / fs; if (this.vu > 5) this.vu = -1;
      }
    }
  }
  // --- ortam ---
  class Ortam {
    constructor(olay) {
      this.olay = olay; this.z = zar(4711); this.g = { bahce: 0, sokak: 0, sehir: 0, ruzgar: 0, uzay: 0 }; this.s = Array.from({ length: 14 }, () => new Svf()); this.gz = Array.from({ length: 12 }, (_, i) => new Gezgin([.16, .23, .31, .12, .4, .09, .5, .7, .21, .13, 1.7, 2.3][i], 100 + i * 7));
      this.dal = 0; this.dalP = 5; this.sonra = { kasik: 1.1, marti: 2.6, duduk: 9, tavla: 4.5, serce: 3, araba: 2, can: 14, karga: 20 }; this.kus = null; this.dud = null; this.kon = [[118, .55, .7], [205, -.6, .55], [148, .1, .45]].map(([f, pan, g], i) => ({ f, pan, g, p: 0, a: new Svf(), b: new Svf(), t: i * 1.3, D: 0, bekle: .4 + i * 1.7, h: 0, hD: .2, h0: 0, e: 0, F: [500, 1500], ton: 1, l: 0 })); this.arb = null; this.can = null; this.e = new Float64Array(16); this.lz = 0; this.rz = 0; this.fz = 0; this.fz2 = 0;
    }
    isle(L, R, YL, YR, n, P) {
      const lr = L10(P.R), G = this.g, k = yak(.7), sus = P.sus ? 0 : 1, ge = P.gece, onc = { ...G };
      const H = { bahce: 1 - yumusak(-.1, .95, lr), sokak: yumusak(-.7, .25, lr) * (1 - yumusak(1.1, 2.1, lr)), sehir: yumusak(.7, 1.6, lr) * (1 - yumusak(2.5, 3.5, lr)), ruzgar: yumusak(1.2, 2.3, lr) * (1 - yumusak(2.95, 3.6, lr)), uzay: yumusak(2.9, 3.7, lr) };
      for (const a in G) G[a] += (H[a] * sus - G[a]) * k;
      const S = this.s, gz = this.gz, dt = n / fs, z = this.z; let a = gurBas(), b = gurBas(), c = gurBas();
      const esinti = Math.pow(sinir(.5 + .75 * gz[0].ileri(), .02, 1), 1.5), kabar = gz[10].ileri() * .22 + gz[11].ileri() * .14;
      const de0 = Math.max(onc.bahce, onc.sokak * .75, onc.sehir * .55), de1 = Math.max(G.bahce, G.sokak * .75, G.sehir * .55);
      if (de1 > .001) { // çınar yaprağı + dalga
        const g0 = onc.bahce, y = (.2 + .8 * esinti) * (1 + kabar * 1.6) * .034; S[0].ayar(3300 + 1500 * esinti, .55); S[1].ayar(3700 + 1300 * esinti, .55); S[2].ayar(900, .6);
        this.dal += dt; if (this.dal > this.dalP) { this.dal = 0; this.dalP = z.ara(2.7, 5.2); this.dk = z.ara(.5, 1); if (P.sesli) for (let i = 0, m = 2 + z() * 4 | 0; i < m; i++) this.olay({ tur: 'su', tip: 'darbe', boy: z.ara(.12, .4), siddet: z.ara(.1, .4), pan: z.ara(-.9, -.2) }, de1 * .13, z.ara(.25, 1.2), .5); }
        const du = this.dal / this.dalP, de = Math.pow(Math.sin(Math.PI * Math.pow(du, .6)), 2) * (this.dk || .7); S[3].ayar(520 + 900 * de, .6); S[4].ayar(2600, .5); const y0 = this.e[0] || y, d0 = this.e[1], dh = de * .085; this.e[0] = y; this.e[1] = dh;
        for (let i = 0; i < n; i++) { const u = i / n, g = g0 + (G.bahce - g0) * u, yy = (y0 + (y - y0) * u) * g, q = PEMBE[c++ & 65535], dd = (d0 + (dh - d0) * u) * (de0 + (de1 - de0) * u), w = S[3].bp(q) * dd * 1.5 + S[4].bp(q) * dd * .35, m = S[2].bp(PEMBE[c + 30000 & 65535]) * yy * .8, l = S[0].bp(GUR[a++ & 65535]) * yy * 1.7 + m + w * .95, r = S[1].bp(GUR[b++ & 65535]) * yy * 1.7 + m + w * .4; L[i] += l; R[i] += r; YL[i] += l * .1; YR[i] += r * .1; }
      }
      if (G.sokak + G.sehir > .001) { // uzak trafik ve şehir uğultusu
        const g0 = onc.sokak * .05 + onc.sehir * .055, g1 = G.sokak * .05 + G.sehir * .055, m = 1 + .3 * gz[3].ileri() + .12 * gz[4].ileri(); S[5].ayar(260 + 70 * gz[5].ileri(), .6); S[6].ayar(280 + 70 * gz[8].ileri(), .6); S[7].ayar(1150, .7); const gh = G.sokak * .010 + G.sehir * .012;
        for (let i = 0; i < n; i++) { const g = (g0 + (g1 - g0) * i / n) * m, h = S[7].bp(PEMBE[c++ & 65535]) * gh * 3; L[i] += S[5].lp(PEMBE[a++ & 65535]) * g * 1.5 + h; R[i] += S[6].lp(PEMBE[b++ & 65535]) * g * 1.5 + h; }
      }
      if (G.ruzgar > .001) { // yüksekte rüzgar: iki yana kayan ıslıklı bantlar
        const f = 300 + 130 * gz[1].ileri() + 90 * gz[6].ileri(), f2 = 360 + 150 * gz[2].ileri() + 80 * gz[7].ileri(), e = .5 + .5 * gz[9].ileri(), g0 = onc.ruzgar * .08, g1 = G.ruzgar * .08; S[8].ayar(f, 1.3); S[9].ayar(f2, 1.3); S[10].ayar(f * 2.6, 9); S[11].ayar(f2 * 2.35, 9); const w1 = .5 + e * .8, w0 = this.e[2] || w1; this.e[2] = w1;
        for (let i = 0; i < n; i++) { const u = i / n, g = (g0 + (g1 - g0) * u) * (w0 + (w1 - w0) * u), x = PEMBE[a++ & 65535], y = PEMBE[b++ & 65535], l = (S[8].bp(x) * 1.6 + S[10].bp(x) * .5 * e) * g, r = (S[9].bp(y) * 1.6 + S[11].bp(y) * .5 * e) * g; L[i] += l + r * .15; R[i] += r + l * .15; YL[i] += l * .2; YR[i] += r * .2; }
      }
      if (G.uzay > .001) { // neredeyse sessizlik: çok ince, donuk ışıltı
        S[12].ayar(1480 + 60 * gz[1].ileri(), 40); S[13].ayar(2217 + 70 * gz[2].ileri(), 40); const g = G.uzay * .010 * (.5 + .5 * gz[9].ileri()); for (let i = 0; i < n; i++) { const l = S[12].bp(GUR[a++ & 65535]) * g * 6, r = S[13].bp(GUR[b++ & 65535]) * g * 6; YL[i] += l; YR[i] += r; L[i] += l * .3; R[i] += r * .3; }
      }
      if (G.bahce > .02) this.konusma(L, R, YL, YR, n, onc.bahce, G.bahce, dt, z);
      if (P.sesli) this.serpistir(dt, G, ge, z);
      if (this.kus) this.marti(L, R, YL, YR, n); if (this.dud) this.duduk(L, R, YL, YR, n); if (this.arb) this.araba(L, R, n, dt); if (this.can) this.canCal(L, R, YL, YR, n);
    }
    konusma(L, R, YL, YR, n, g0, g1, dt, z) { // yan masalardan uzak konuşma: sözü seçilmeyen üç ses, hece hece
      for (const K of this.kon) {
        K.bekle -= dt; if (K.D <= 0) { if (K.bekle > 0 && K.e < 1e-4) continue; if (K.bekle <= 0) { K.D = z.ara(1.1, 3.4); K.ton = z.ara(.94, 1.1); K.h = 0; K.hD = 0; } } else { K.D -= dt; if (K.D <= 0) K.bekle = z.ara(.7, 3.2); }
        K.h += dt; if (K.h >= K.hD && K.D > 0) { K.h = 0; K.hD = z.ara(.11, .27); K.gu = z() < .16 ? .12 : z.ara(.5, 1); K.F = z.sec([[690, 1180], [470, 1750], [320, 2050], [430, 900], [350, 760], [560, 1450]]); K.ton *= z.ara(.965, 1.03); if (K.ton < .84 || K.ton > 1.2) K.ton = 1; }
        const u = K.h / (K.hD || .2), he = K.D > 0 ? K.gu * Math.sin(Math.PI * sinir(u, 0, 1)) ** .7 : 0, e0 = K.e; K.e += (he - K.e) * yak(.022); K.a.ayar(K.F[0], 5); K.b.ayar(K.F[1], 7); const df = K.f * K.ton * (1.06 - .12 * u) / fs, G0 = e0 * g0 * K.g * .105, G1 = K.e * g1 * K.g * .105, pl = .6 * (1 - K.pan), pr = .6 * (1 + K.pan); let gi = gurBas(), l = K.l, p = K.p;
        for (let i = 0; i < n; i++) { p += df; if (p >= 1) p -= 1; const x = (p < .35 ? p * 5.7 - 1 : (1 - p) * 3.08 - 1) + GUR[gi++ & 65535] * .12, y = K.a.bp(x) * 1.5 + K.b.bp(x) * .7; l += (y - l) * .22; const q = l * (G0 + (G1 - G0) * i / n); L[i] += q * pl; R[i] += q * pr; YL[i] += q * pl * 1.1; YR[i] += q * pr * 1.1; } K.l = l; K.p = p;
      }
    }
    serpistir(dt, G, ge, z) { // seyrek olaylar
      const s = this.sonra, gun = 1 - ge; for (const a in s) s[a] -= dt;
      if (s.kasik <= 0) { s.kasik = z.ara(4, 11); if (G.bahce > .1) { const kar = z() < .55; this.olay({ tur: 'kasik', tip: 'darbe', boy: .1, siddet: z.ara(.12, .4), pan: z.isaret() * z.ara(.3, .9), adet: kar ? z.ara(5, 11) | 0 : z.ara(1, 3) | 0, aralik: kar ? z.ara(.19, .27) : .4 }, G.bahce * z.ara(.42, .8), 0, .42, .75); } }
      if (s.tavla <= 0) { s.tavla = z.ara(6, 15); if (G.bahce > .1) { const p = z.ara(.25, .8), m = z.ara(1, 5) | 0; for (let i = 0; i < m; i++) this.olay({ tur: 'ahsap', tip: 'darbe', boy: z.ara(.1, .16), siddet: z.ara(.35, .8), pan: p }, G.bahce * .15, i * .26 * z.ara(.8, 1.3), .5, .3); if (z() < .5) for (let i = 0; i < 7; i++) this.olay({ tur: 'tas', tip: 'darbe', boy: .05, siddet: .3 / (1 + i * .3), pan: p, sade: 1 }, G.bahce * .05, 1.6 + .32 * (1 - Math.pow(.72, i)), .5, .4); } }
      if (s.serce <= 0) { s.serce = z.ara(1.6, 6.5); const g = Math.max(G.bahce, G.sokak * .5) * gun; if (g > .08) { const p = z.ara(-.95, .95), c = z() < .35; this.olay({ tur: 'serce', tip: 'darbe', boy: .1, siddet: z.ara(.4, 1), pan: p }, g * z.ara(.11, .26), 0, .6, .9); if (c) this.olay({ tur: 'serce', tip: 'darbe', boy: .1, siddet: .8, pan: -p * .8 }, g * z.ara(.08, .16), z.ara(.35, .8), .6, .75); } }
      if (s.marti <= 0) { const g = Math.max(G.bahce, G.sokak * .7, G.sehir * .45) * (1 - .85 * ge); s.marti = z.ara(6, 17); if (g > .05 && !this.kus) this.kus = { t: 0, i: 0, m: z.ara(2, 7) | 0, g: g * z.ara(.016, .04), pan: z.ara(-.9, .9), dp: z.ara(-.12, .12), k: z.ara(.86, 1.16), bek: 0, faz: 0, uz: z.ara(1500, 4200), l: 0, uzun: z() < .35 }; }
      if (s.duduk <= 0) { s.duduk = z.ara(38, 75); const g = Math.max(G.bahce, G.sokak, G.sehir * .8) * (1 - .4 * ge); if (g > .05) this.dud = { t: 0, g: g * .042, f: z.sec([146, 155, 131]), pan: z.ara(-.7, -.2), a: 0, b: 0, l: 0, l2: 0, iki: z() < .4 }; }
      if (s.araba <= 0) { s.araba = z.ara(5, 13); const g = Math.max(G.sokak, G.bahce * .25); if (g > .08) this.arb = { t: 0, D: z.ara(3.2, 5.5), y: z.isaret(), g: g * z.ara(.03, .06), a: new Svf(), b: new Svf(), f: 0, h: z.ara(62, 90) }; }
      if (s.can <= 0) { s.can = z.ara(15, 32); const g = G.sokak * gun; if (g > .15) this.can = { t: 0, g: g * .02, pan: z.ara(-.6, .6), f: 1420, n: z.ara(2, 4) | 0, p: new Float64Array(5) }; }
    }
    marti(L, R, YL, YR, n) { // "kyaaa": yükselip düşen, çatallı sesli çağrı
      const K = this.kus, D1 = K.uzun && K.i === 0 ? .85 : .34, a = 1 - Math.exp(-TAU * K.uz / fs); for (let i = 0; i < n; i++) {
        if (K.bek > 0) { K.bek -= 1 / fs; K.l *= .995; } else { K.t += 1 / fs; const u = K.t / D1; if (u >= 1) { K.i++; K.t = 0; K.bek = .07 + .05 * (K.i % 3); if (K.i >= K.m) { this.kus = null; return; } continue; }
          const f = K.k * (1 - .035 * K.i) * (780 + 640 * yumusak(0, .2, u) - 520 * yumusak(.3, 1, u)) * (1 + .02 * Math.sin(TAU * 31 * K.t) * u); K.faz += f / fs; if (K.faz >= 1) K.faz -= 1; const e = Math.sin(Math.PI * Math.pow(u, .55)), q = TAU * K.faz, r = .78 + .22 * Math.sin(TAU * 74 * K.t);
          const x = (Math.sin(q) * .5 + Math.sin(2 * q + .4) + .85 * Math.sin(3 * q + 1.1) + .4 * Math.sin(4 * q) + .18 * Math.sin(5 * q)) * e * r * K.g; K.l += (x - K.l) * a; }
        const p = sinir(K.pan + K.dp * K.i, -1, 1), l = K.l * (1 - p) * .7, r2 = K.l * (1 + p) * .7; L[i] += l; R[i] += r2; YL[i] += l * .7; YR[i] += r2 * .7;
      }
    }
    duduk(L, R, YL, YR, n) { // uzakta vapur düdüğü
      const K = this.dud, A = 2.3, B = K.iki ? 1.1 : 0, T = A + (B ? .5 + B : 0), kk = 1 - Math.exp(-TAU * 620 / fs); for (let i = 0; i < n; i++) {
        const t = K.t; K.t += 1 / fs; const e = (yumusak(0, .28, t) * (1 - yumusak(A - .18, A + .12, t)) + (B ? yumusak(A + .5, A + .7, t) * (1 - yumusak(T - .15, T + .12, t)) : 0)), f = K.f * (.965 + .035 * yumusak(0, .35, t)); K.a += f / fs; K.b += f * 1.262 / fs; if (K.a >= 1) K.a -= 1; if (K.b >= 1) K.b -= 1;
        const x = ((K.a < .5 ? K.a * 4 - 1 : 3 - K.a * 4) + (K.a * 2 - 1) * .5 + ((K.b < .5 ? K.b * 4 - 1 : 3 - K.b * 4) + (K.b * 2 - 1) * .4) * .7) * e; K.l += (x - K.l) * kk; K.l2 += (K.l - K.l2) * kk; const y = K.l2 * K.g, l = y * (1 - K.pan) * .6, r = y * (1 + K.pan) * .6; L[i] += l * .7; R[i] += r * .7; YL[i] += l; YR[i] += r; if (t > T + .6) { this.dud = null; return; }
      }
    }
    araba(L, R, n, dt) { const K = this.arb, u = K.t / K.D, x = (u - .5) * 6, y = 1 / (1 + x * x), g = y * K.g * Math.sin(Math.PI * u) ** .5, p = sinir(x * .5, -1, 1) * K.y, g0 = K.g0 || 0; K.g0 = g; const dop = 1 - .06 * x / Math.sqrt(1 + x * x); K.a.ayar(620 * dop * (1 + y * .7), .6); K.b.ayar(150 * dop, 1); let gi = gurBas(); for (let i = 0; i < n; i++) { K.f += K.h * dop / fs; if (K.f >= 1) K.f -= 1; const q = PEMBE[gi++ & 65535], v = (K.a.bp(q) * 1.7 + K.b.bp(q + (K.f * 2 - 1) * .3) * 1.3) * (g0 + (g - g0) * i / n); L[i] += v * (1 - p * .7); R[i] += v * (1 + p * .7); } K.t += dt; if (K.t >= K.D) this.arb = null; }
    canCal(L, R, YL, YR, n) { const K = this.can, o = [1, 2.02, 2.74, 4.1, 5.43]; for (let i = 0; i < n; i++) { const t = K.t; K.t += 1 / fs; const j = Math.min(K.n - 1, t / .3 | 0), u = t - j * .3, e = Math.min(1, u / .0015) * Math.exp(-u / .34) + (j ? Math.exp(-(u + .3) / .34) * (1 - Math.min(1, u / .0015)) : 0); let x = 0; for (let m = 0; m < 5; m++) { K.p[m] += K.f * o[m] / fs; if (K.p[m] >= 1) K.p[m] -= 1; x += Math.sin(TAU * K.p[m]) * [.7, .5, .6, .2, .15][m] * Math.exp(-u * m * 3); } x *= e * K.g; const l = x * (1 - K.pan) * .6, r = x * (1 + K.pan) * .6; L[i] += l; R[i] += r; YL[i] += l; YR[i] += r; if (t > K.n * .3 + 2.2) { this.can = null; return; } } }
  }
  return { Delik, Ortam };
}
