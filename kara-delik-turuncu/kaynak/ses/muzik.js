// Müzik: 53 koma perdeleriyle tek motif, hüseynî (gündüz) ve hicaz (akşam). Tel: Karplus-Strong (kanun, ud); nefes: ney; zemin: yaylı.
// Karar perdesi deliğin uğultusuna akortludur (uğultu x4 kanun, x2 ud): büyüdükçe müzik kendiliğinden alçalır.
export function muzikKur(D) {
  const { fs, TAU, sinir, yumusak, zar, GUR, gurBas, Svf, Gezgin } = D;
  const HUSEYNI = [0, 8, 13, 22, 31, 39, 44], HICAZ = [0, 5, 17, 22, 31, 35, 44];
  const perde = (dizi, i) => { const o = Math.floor(i / 7); return Math.pow(2, (dizi[i - o * 7] + 53 * o) / 53); };
  // [derece, vuruş, süs]  süs: 1 alttan çarpma, 2 üstten çarpma, 4 kayarak
  const MOTIF = { soru: [[4, 1.5, 1], [5, .5], [4, .5], [3, .5], [2, 1, 2], [3, .5], [4, 2.5]], cevap: [[5, 1, 4], [4, .5], [3, .5], [4, .5], [2, .5], [3, .5, 2], [1, 3]] };
  const TEL = 2048;
  class Tel { constructor() { this.b = new Float32Array(TEL); this.acik = false; this.t = 0; } }
  class Muzik {
    constructor(tel = 16) {
      this.tel = Array.from({ length: tel }, () => new Tel()); this.kuy = []; this.z = zar(1453); this.t = 0; this.sonra = 1.4; this.son = -1; this.nef = []; this.govde = [new Svf(), new Svf(), new Svf(), new Svf()]; this.govdeR = [new Svf(), new Svf()]; this.sira = 0;
      this.govde[0].ayar(118, 5); this.govde[1].ayar(231, 5); this.govde[2].ayar(415, 5); this.govde[3].ayar(860, 3); this.x = new Float32Array(128); this.y = new Float32Array(128);
    }
    cek(f, g, { pan = 0, konum = .13, koyu = .3, t60 = 3, kay = 0, gur = .2 } = {}) {
      let v = null, e = 1e9; for (const s of this.tel) { if (!s.acik) { v = s; break; } if (s.e < e) { e = s.e; v = s; } } const N = fs / f - koyu; if (N > TEL - 8) return; const n = Math.ceil(N), b = v.b; b.fill(0); // en sönük tel çalınır
      let lp = 0, dc = 0, gi = gurBas(); const ks = Math.max(2, Math.round(n * konum)), a = 1 - Math.exp(-TAU * (1500 + 9000 * sinir(g * 3.5, 0, 1) * (1 - koyu)) / fs); const T = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = (i === 1 ? 1 : 0) - (i === 1 + ks ? 1 : 0) + (i < ks * 2 ? GUR[gi++ & 65535] * gur * .3 : 0); lp += (x - lp) * a; T[i] = lp; dc += lp; } dc /= n; let en = 0; for (let i = 0; i < n; i++) { T[i] -= dc; en += T[i] * T[i]; } const k = g / Math.sqrt(en / n + 1e-9) * .5; for (let i = 0; i < n; i++) b[i] = T[i] * k;
      v.w = n; v.N = N; v.f = f; v.rho = Math.pow(.001, 1 / (f * t60)); v.S = koyu; v.x1 = 0; v.t = 0; v.kay = kay; v.gl = Math.cos((pan + 1) * Math.PI / 4); v.gr = Math.sin((pan + 1) * Math.PI / 4); v.acik = true; v.e = g; v.gir = 0;
    }
    nota(an, f, g, tur, o = {}) { this.kuy.push({ an, f, g, tur, ...o }); }
    cal(q, P) {
      const ud = q.tur === 'ud', f = q.f, pan = q.pan ?? (ud ? -.12 : .16);
      if (q.tur === 'ney' || q.tur === 'yay') { if (this.nef.length < 9) this.nef.push({ yay: q.tur === 'yay', f, g: q.g, t: 0, D: q.D, faz: 0, s: new Svf(), s2: new Svf(), v: 0, pan: q.pan || 0 }); return; }
      const o = ud ? { pan, konum: .17, koyu: .42, t60: sinir(420 / f, 1.1, 4.5), kay: q.kay || 0, gur: .3 } : { pan, konum: .09, koyu: .2, t60: sinir(900 / f, 1.2, 4), kay: q.kay || 0, gur: .15 };
      this.cek(f * .9994, q.g, o); this.cek(f * 1.0009, q.g * .8, { ...o, pan: pan + .1, konum: o.konum * 1.07 }); if (!ud && q.g > .05) this.cek(f * 2.0004, q.g * .13, { ...o, pan: pan - .1 });
    }
    // Tek motif: bir soru (hiç çözülmez) ve cevabı. Delik büyüdükçe katman eklenir; karar sesi yalnız en sonda, bardağın "tınk"ında duyulur.
    cumle(P) {
      const z = this.z, uz = P.uz, ge = P.gece, B = P.fD0 || P.fD, dizi = P.gunes < .35 && ge < .35 ? HUSEYNI : HICAZ, uzay = uz > .86, soru = this.sira++ % 2 === 0 || uz < .06, m = soru ? MOTIF.soru : MOTIF.cevap;
      const kar = B * 4 * (uz > .55 ? 2 : 1), vur = (.5 + .3 * uz + (uzay ? .5 : 0)) * z.ara(.97, 1.04), g0 = .105 + .015 * uz, t0 = this.t + .05; let t = t0, top = 0; for (const q of m) top += q[1];
      m.forEach(([d, s, sus], k) => {
        const f = kar * perde(dizi, d), g = g0 * (.66 + .34 * Math.sin(Math.PI * (k + .8) / (m.length + .6))) * z.ara(.9, 1.08), an = t + (z() - .5) * .02, uzun = s >= 1.5;
        if (sus && !uzay) this.nota(an - .08, kar * perde(dizi, d + (sus === 1 ? -1 : 1)), g * .45, 'kanun');
        if (!uzay || uzun) this.nota(an, f, g, 'kanun', { kay: sus === 4 ? Math.log2(perde(dizi, d - 1) / perde(dizi, d)) : 0 });
        if (uz > .1 && uzun) this.nota(an + .03, f / 2, g * .55, 'kanun', { pan: 0 });               // 2: alt oktav
        if (uz > .22 && (k === 0 || uzun)) this.nota(an + .01, B * (B < 48 ? 2 : 1) * 2 * perde(dizi, d >= 4 ? 4 : 0) / (d >= 4 ? 2 : 1), g0 * .95, 'ud'); // 3: ud dem
        if (uz > .36 && (uzun || s >= 1)) this.nota(an + .02, f * (f > 700 ? .5 : 1), .013 + .009 * uz, 'ney', { D: s * vur + 1.6, pan: .22 });  // 4: ney ezgiyi uzatır
        if (uz > .7 && !uzay) this.nota(an + vur * .5, f * (f > 500 ? .5 : 1), g * .34, 'kanun', { pan: -.5 }); // 6: gölge ses
        t += s * vur * (k === m.length - 2 ? 1.1 : 1); });
      if (uz > .5) for (const [d, p] of [[0, -.45], [4, .45], [uz > .7 ? 7 : 0, .1]]) this.nota(t0, B * (B < 48 ? 4 : 2) * perde(dizi, d), .0085 + .006 * uz, 'yay', { D: top * vur + 3.5, pan: p }); // 5: yaylı zemin
      this.sonra = t - this.t + (soru && uz > .06 ? z.ara(1.6, 2.6) : z.ara(8, 13) * (uzay ? 1.5 : 1));
    }
    karar(P) { this.kuy = []; this.nef = []; const B = 78, t = this.t; this.nota(t + 1.32, B * 4, .034, 'kanun'); this.nota(t + 1.36, B * 2, .03, 'ud'); this.nota(t + 1.3, B * 4, .011, 'ney', { D: 4.4 }); this.sonra = 9; this.sira = 0; } // "tınk"tan sonra eve dönüş
    isle(L, R, YL, YR, n, P) {
      this.sonra -= n / fs; if (this.sonra <= 0) { if (P.sesli && P.yogun < .27 && !P.sus) this.cumle(P); else this.sonra = .8; }
      const X = this.x, Y = this.y, girA = 1 / (fs * .0022); X.fill(0); Y.fill(0); const ts = this.t; this.t += n / fs;
      for (let i = 0; i < this.kuy.length; i++) if (this.kuy[i].an <= this.t) { if (P.sesli) this.cal(this.kuy[i], P); this.kuy.splice(i--, 1); }
      let var_ = false;
      for (const v of this.tel) { if (!v.acik) continue; var_ = true; const b = v.b, S = v.S, rho = v.rho, gl = v.gl, gr = v.gr; let gir = v.gir, w = v.w, x1 = v.x1, e = 0, N = v.N; if (v.kay) N = (v.N + S) * Math.pow(2, -v.kay * Math.exp(-v.t / .055)) - S; if (v.t > .5) N *= 1 + .0012 * Math.sin(TAU * 5.1 * v.t) * Math.min(1, (v.t - .5) * 1.5); if (N > TEL - 8) N = TEL - 8; v.t += n / fs;
        for (let i = 0; i < n; i++) { const p = w - N, k = Math.floor(p), d = p - k, a = b[k - 1 & 2047], c = b[k & 2047], g = b[k + 1 & 2047], h = b[k + 2 & 2047]; const c1 = d * (d - 1), x = -c1 * (d - 2) / 6 * a + (d * d - 1) * (d - 2) / 2 * c - (d + 1) * d * (d - 2) / 2 * g + c1 * (d + 1) / 6 * h, y = rho * ((1 - S) * x + S * x1); x1 = x; b[w & 2047] = y; w++; if (gir < 1) { gir += girA; const q = y * gir * gir; X[i] += q * gl; Y[i] += q * gr; } else { X[i] += y * gl; Y[i] += y * gr; } e += y * y; }
        v.gir = gir;
        v.w = w >= 1 << 28 ? (w & 2047) + 2048 : w; v.x1 = x1; v.e = Math.sqrt(e / n); if (v.e < 2e-5 && v.t > .1) v.acik = false; }
      if (var_ || this.kuy.length || this.izG > 1e-6) { let e = 0; const G = this.govde; for (let i = 0; i < n; i++) { const m = (X[i] + Y[i]) * .5, q = G[0].bp(m) * .7 + G[1].bp(m) * .55 + G[2].bp(m) * .4 + G[3].bp(m) * .2, l = X[i] * .62 + q, r = Y[i] * .62 + q; L[i] += l; R[i] += r; YL[i] += l * .42; YR[i] += r * .42; e += q * q; } this.izG = e; }
      for (let j = 0; j < this.nef.length; j++) { const N = this.nef[j]; if (N.t > N.D + .1) { this.nef.splice(j--, 1); continue; } const t = N.t, e0 = N.e || 0, gi_ = Math.min(N.yay ? 1.8 : .5, N.D * .4), e1 = yumusak(0, gi_, t) * (1 - yumusak(N.D - (N.yay ? 2.4 : 1.4), N.D, t)), f = N.f * (1 - .02 * Math.exp(-t / .22)) * (1 + .0065 * Math.sin(TAU * 4.7 * t) * yumusak(1.2, 3, t)); N.e = e1; N.s.ayar(f, 9); N.s2.ayar(f * 3, 4); let gi = gurBas(); const pl = .7 * (1 - N.pan), pr = .7 * (1 + N.pan);
        if (N.yay) { N.s.ayar(Math.min(1500, f * 3.2) * (.6 + .4 * e1), .7); N.s2.ayar(420, 1.2); N.v2 = N.v2 || 0; const f2 = f * 1.0035; for (let i = 0; i < n; i++) { N.faz += f / fs; if (N.faz >= 1) N.faz -= 1; N.v2 += f2 / fs; if (N.v2 >= 1) N.v2 -= 1; const x0 = N.faz + N.v2 - 1 + GUR[gi++ & 65535] * .05, e = (e0 + (e1 - e0) * i / n) * N.g, y = N.s.lp(x0) * 1.1, x = (y + N.s2.bp(y) * .5) * e; L[i] += x * pl; R[i] += x * pr; YL[i] += x * pl * .7; YR[i] += x * pr * .7; } N.t += n / fs; continue; }
        for (let i = 0; i < n; i++) { N.faz += f / fs; if (N.faz >= 1) N.faz -= 1; const q = TAU * N.faz, z = GUR[gi++ & 65535], e = e0 + (e1 - e0) * i / n, x = (Math.sin(q) + .34 * e * Math.sin(2 * q + .3) + .24 * e * e * Math.sin(3 * q) + .05 * Math.sin(4 * q) + N.s.bp(z) * 1.6 + N.s2.bp(z) * .45) * e * N.g; L[i] += x * pl * .6; R[i] += x * pr * .6; YL[i] += x * pl; YR[i] += x * pr; }
        N.t += n / fs; }
    }
  }
  // EKRAN SESLERİ: menüden oyuna geçiş, kayıp, kazanç, rekor, ikinci şans; ayrıca kayıptan sonra kalan soğuk tını ve ötekinin yaklaşma nabzı.
  // Ana karışımdan ayrı yoldan gider: geri sarma bandına yazılmaz, olay havuzundan ses harcamaz, Ay sonrası sessizlikte ve sarmada da duyulur. Kanun, ud, ney ve yaylı 'son' motifiyle aynı çalgılardır.
  const yak = (sn) => 1 - Math.exp(-128 / (fs * sn)), us = Math.exp;
  class Ekran {
    constructor(tel) {
      this.az = !!tel; const A = () => new Float32Array(128); this.kul = [0, 1].map(() => { const m = new Muzik(tel ? 8 : 12); m.sonra = 1e9; return { m, kal: 0, g: 0, hed: 0, duz: 1, gon: 1, tur: '' }; }); this.cs = { m: null, kal: 0, g: 0, hed: 0, tur: 'cokus' }; this.kul.push(this.cs); this.P = { sesli: true, yogun: 1, sus: true }; this.ton = []; this.gur = [];
      this.X = A(); this.Y = A(); this.U = A(); this.V = A(); this.a = A(); this.b = A(); this.c = A(); this.d = A();
      this.yb = [0, 1, 2, 3].map(() => new Float32Array(8192)); this.yu = [1559, 2141, 2777, 3491].map(x => Math.min(8100, Math.round(x * fs / 48000))); this.yg = this.yu.map(u => Math.pow(.001, u / (2.7 * fs))); this.yl = new Float64Array(4); this.yw = 0; this.yk = 0;
      this.sg = 0; this.sT = 0; this.sp = new Float64Array(6); this.sz = [new Gezgin(.13, 911), new Gezgin(.21, 937)]; this.sf = [new Svf(), new Svf()];
      this.x = 0; this.xy = 0; this.xT = 9; this.nf = .97; this.nh = 1; this.nv = [0, 1].map(() => ({ t: 9, g: 0, p: 0, f: 60 })); this.dub = -1; this.mesgul = false;
    }
    ekle(q) { if (this.ton.length < 16) this.ton.push({ ...q, t: -(q.d || 0), p: new Float64Array(q.h.length), e: 0 }); }
    esinti(q) { if (this.gur.length < 6) this.gur.push({ ...q, t: -(q.d || 0), s: new Svf(), s2: new Svf(), e: 0 }); }
    // süren kayıp ve kazanç sesleri yumuşakça çekilir (yeniden başlama, geri sarma)
    sondur() { for (const k of this.kul) if (k.tur === 'kayip' || k.tur === 'kazanc' || k === this.cs) k.hed = 0; }
    uyar(x) { this.x = sinir(+x || 0, 0, 1); this.xT = 0; }
    cal(tur, f0) {
      const B = 78; f0 = f0 > 20 ? f0 : B;
      if (tur === 'rekor') { for (const [d, k, g, p] of [[0, 12, .7, -.55], [.085, 16, 1, .45], [.17, 24, .8, -.3], [.27, 32, .55, .6]]) this.ekle({ d: .3 + d, D: 1.5, f: () => B * k, a: (t) => Math.min(1, t / .003) * (us(-t / .3) + .35 * us(-t / .06)) * .042 * g, h: [[1, 1, p], [1.0023, .55, -p], [2.756, .16, p * .5]], gon: .9 }); return; }
      if (tur !== 'oyna' && tur !== 'kayip' && tur !== 'kazanc' && tur !== 'geri') return;
      for (const k of this.kul) if (k.m) k.hed = 0; const k = this.kul[0].kal * this.kul[0].g <= this.kul[1].kal * this.kul[1].g ? this.kul[0] : this.kul[1], m = k.m, t = m.t; m.kuy = []; m.nef = []; for (const s of m.tel) s.acik = false; this.ton = this.ton.filter(q => q.k !== k); this.gur = this.gur.filter(q => q.k !== k); k.g = k.hed = 1; k.tur = tur; k.duz = 2.4; k.gon = 1;
      if (tur === 'oyna') { // beşliden karara iki tel, altında açılan sıcak gövde; ud tam deliğin vuruşunun indiği anda (0,34 sn) basar
        k.kal = 2.6; k.gon = .6; m.nota(t, B * 3, .036, 'kanun', { pan: -.2 }); m.nota(t + .15, B * 4, .044, 'kanun', { pan: .15 }); m.nota(t + .34, B * 2, .05, 'ud'); m.nota(t + .345, B * 6, .016, 'kanun', { pan: .4 });
        this.ekle({ k, D: 1.7, f: (t) => B * Math.pow(2, -.42 * us(-t / .11)), a: (t) => .085 * yumusak(0, .3, t) * us(-Math.max(0, t - .3) / .36) * (1 - yumusak(1.3, 1.7, t)), h: [[2, 1, 0], [3, .5, -.5], [4, .42, .5], [5, .16, -.3], [6, .12, .3]], gon: .35 });
      } else if (tur === 'geri') { // zaman geri çekilir: soğuk beşliden sıcak karara tırmanan ters tel; doruğu motorun sarma vuruşuyla aynı anda (0,46 sn)
        const F = f0 * (f0 < 55 ? 2 : 1), z = .46; k.kal = 3.2; k.gon = .8;
        this.ekle({ k, D: 2.2, f: (t) => F * Math.pow(2, -1.1 * Math.pow(1 - sinir(t / z, 0, 1), 1.7)), a: (t) => .1 * (t < z ? Math.pow(t / z, 2.4) : us(-(t - z) / .3)) * (1 - yumusak(1.7, 2.2, t)), h: [[2, 1, 0], [3, .6, -.55], [4, .55, .55], [6, .26, -.35], [8, .16, .35]], gon: .55 });
        this.esinti({ k, D: 1.1, f: (t) => 500 + 3600 * Math.pow(sinir(t / z, 0, 1), 2.2), q: 1.5, a: (t) => .07 * (t < z ? Math.pow(t / z, 3) : us(-(t - z) / .07)), gon: .5 });
        for (const [d, q, g, p] of [[z + .02, 8, .026, .3], [z + .16, 6, .02, -.3], [z + .32, 4, .028, .1]]) m.nota(t + d, F * q / 2, g, 'kanun', { pan: p }); m.nota(t + z + .32, F, .032, 'ud');
      } else if (tur === 'kayip') { // üç alçalan ses; sonuncusu bizim karar perdemiz ama altında ötekinin beşlisi durur: ev vardır, varılmaz
        const F = f0 * (f0 > 58 ? .5 : 1), C = F * 3; k.kal = 7.5; const S = [[.12, 9.6, 1.6, 1.2], [.86, 9, 1.6, .95], [1.72, 8, 4, 1]]; for (const [d, q, D, g] of S) { m.nota(t + d, F * q, .017 * g, 'ney', { D, pan: .12 }); m.nota(t + d, F * q / 2, .044 * g, 'ud', { pan: -.18 }); }
        m.nota(t + .02, C, .0085, 'yay', { D: 6.4, pan: -.35 }); m.nota(t + .3, C * 2, .0042, 'yay', { D: 6, pan: .4 });
        this.ekle({ k, d: 1.72, D: 4.4, f: (t) => F * 8 * Math.pow(2, -.035 * yumusak(1.2, 4.2, t)), a: (t) => .016 * yumusak(0, .7, t) * (1 - yumusak(2, 4.4, t)), h: [[1, 1, -.4], [1.004, .8, .4], [2, .2, 0]], gon: 1 });
      } else { // kazanç: sessizliğin içinden kökten yukarı açılan doğuşkanlar (1 2 3 4 5 6 8), üstünde kanun ve ney 'son'daki karar sesine iner
        k.kal = 11; k.duz = 2.2; for (const [d, q, g, D, p] of [[0, 1, .012, 8.2, 0], [.1, 2, .013, 8, -.35], [.5, 3, .0105, 7.4, .5], [.95, 4, .0085, 6.8, -.55], [1.4, 5, .0062, 6.2, .3], [1.8, 6, .0045, 5.6, -.15]]) m.nota(t + .02 + d, B * q, g, 'yay', { D, pan: p });
        for (const [d, q, g, c, p] of [[.7, 2, .036, 'ud', -.15], [1.25, 5, .024, 'kanun', .3], [1.72, 5 * Math.pow(2, -12 / 53), .021, 'kanun', .15], [2.3, 4, .034, 'kanun', 0], [2.32, 2, .034, 'ud', -.1], [2.62, 6, .015, 'kanun', -.4], [2.94, 8, .016, 'kanun', .45]]) m.nota(t + d, B * q, g, c, { pan: p }); m.nota(t + 2.26, B * 4, .014, 'ney', { D: 5, pan: .1 });
        this.ekle({ k, D: 9, f: () => B, a: (t) => .06 * yumusak(0, 2.4, t) * (1 - yumusak(4.6, 9, t)), h: [[1, 1, 0], [2, .5, -.2], [3, .22, .3]], gon: .3 });
      }
    }
    // bizim deliğimiz çöker: uğultunun üst sesleri patlamanın ardından aşağı kayar, dönüş ağırlaşır, tını kapanır ve biter
    cokus(f0) {
      const F = Math.max(f0, 30), D = 3, d = .34, fr = (t) => F * Math.pow(2, .18 * us(-t / .12) - 2.5 * Math.pow(sinir(t / D, 0, 1), 1.35)); let faz = 0, son = 0;
      const a = (t) => { faz += (t - son) * (1 + 8 * us(-t / 1.1)); son = t; return .30 * yumusak(0, .12, t) * (1 - yumusak(.9, D, t)) * (.8 + .2 * Math.cos(TAU * faz)); }, L = []; for (let h = 2; h <= (this.az ? 9 : 13); h++) L.push([h, Math.pow(h, -.62) * .6, h % 2 ? -.35 : .35]);
      const k = this.cs; k.kal = 3.6; k.g = k.hed = 1; k.tur = 'cokus'; this.ekle({ k, d, D, f: fr, a, h: L, kap: (t, f) => 1500 * us(-t / 1.05) + 150, gon: .3 }); this.esinti({ k, d, D: 2.6, f: (t) => 160 + 900 * us(-t / .7), q: 1.1, a: (t) => .10 * yumusak(0, .2, t) * (1 - yumusak(.4, 2.6, t)), gon: .3 });
    }
    // o: { canli, soguk, sus, yer: ikinci deliğin sesinden kalan pay, f: uğultunun perdesi, k0, k1: birleşme öncesi tam sessizlik }. Dönen: ses var mı
    isle(L, R, n, o) {
      const dt = n / fs, X = this.X, Y = this.Y, U = this.U, V = this.V; let ses = false; X.fill(0); Y.fill(0); U.fill(0); V.fill(0); this.mesgul = false;
      for (const k of this.kul) { if (k.kal <= 0) continue; ses = this.mesgul = true; k.kal -= dt; const g0 = k.g, { a, b, c, d } = this; k.g += (k.hed - k.g) * yak(.09); if (k.hed === 0 && k.g < 1e-3) { k.kal = 0; k.tur = ''; } if (!k.m) continue; a.fill(0); b.fill(0); c.fill(0); d.fill(0); k.m.isle(a, b, c, d, n, this.P); for (let i = 0; i < n; i++) { const g = (g0 + (k.g - g0) * i / n) * k.duz, w = g * k.gon; X[i] += a[i] * g; Y[i] += b[i] * g; U[i] += c[i] * w; V[i] += d[i] * w; } }
      for (let j = 0; j < this.ton.length; j++) { const q = this.ton[j], t0 = q.t, t1 = q.t += dt; if (t1 <= 0) continue; if (t0 >= q.D || q.k && q.k.kal <= 0) { this.ton.splice(j--, 1); continue; } ses = true; const a0 = q.e, a1 = q.e = t1 >= q.D ? 0 : q.a(t1) * (q.k ? q.k.g : 1), f = q.f(t1), kp = q.kap ? q.kap(t1, f) : 0; for (let h = 0; h < q.h.length; h++) { const [kat, g, pn] = q.h[h], fh = f * kat; if (fh > fs * .4) continue; const x = fh / fs, w = g / (kp ? 1 + Math.pow(fh / kp, 3) : 1), gl = Math.cos((pn + 1) * .7854) * w, gr = Math.sin((pn + 1) * .7854) * w; let p = q.p[h]; for (let i = 0; i < n; i++) { p += x; const y = Math.sin(TAU * p) * (a0 + (a1 - a0) * i / n), l = y * gl, r = y * gr; X[i] += l; Y[i] += r; U[i] += l * q.gon; V[i] += r * q.gon; } q.p[h] = p % 1; } }
      for (let j = 0; j < this.gur.length; j++) { const q = this.gur[j], t0 = q.t, t1 = q.t += dt; if (t1 <= 0) continue; if (t0 >= q.D || q.k && q.k.kal <= 0) { this.gur.splice(j--, 1); continue; } ses = true; const a0 = q.e, a1 = q.e = t1 >= q.D ? 0 : q.a(t1) * (q.k ? q.k.g : 1), f = q.f(t1); q.s.ayar(f, q.q); q.s2.ayar(f * 1.16, q.q); let gi = gurBas(), gj = gurBas(); for (let i = 0; i < n; i++) { const e = a0 + (a1 - a0) * i / n, l = q.s.bp(GUR[gi++ & 65535]) * e, r = q.s2.bp(GUR[gj++ & 65535]) * e; X[i] += l; Y[i] += r; U[i] += l * q.gon; V[i] += r * q.gon; } }
      // geriye kalan soğuk tını: ötekinin uğultusu (içi boş, tek kipli, camın kenarında gezen parmak)
      { const acik = o.soguk && o.canli && !o.sus; this.sT = acik ? this.sT + dt : 0; const g0 = this.sg, hed = acik ? .05 * yumusak(1.1, 3.8, this.sT) : 0; this.sg += (hed - g0) * yak(hed > g0 ? .25 : .11); if (this.sg < 1e-5) this.sg = 0; if (g0 > 0 || this.sg > 0) { ses = true; const p = this.sp, w1 = this.sz[0].ileri(), w2 = this.sz[1].ileri(), c1 = .5 + .5 * w1, c2 = .5 + .5 * w2, k1 = this.c1 ?? c1, k2 = this.c2 ?? c2, x = o.f * 3 * (1 + .004 * w2) / fs, S = this.sf; this.c1 = c1; this.c2 = c2; S[0].ayar(2350 + 260 * w2, 14); S[1].ayar(3650 + 380 * w1, 16); let gi = gurBas();
          for (let i = 0; i < n; i++) { const u = i / n, g = g0 + (this.sg - g0) * u, a = k1 + (c1 - k1) * u, b = k2 + (c2 - k2) * u; p[0] += x; p[1] += x * 1.0043; p[2] += x * 5.02; p[3] += x * 7.53; p[4] += x * .5; const q = TAU * p[0], w = TAU * p[1], z = GUR[gi++ & 65535], s1 = Math.sin(q) + .34 * Math.sin(3 * q) + .16 * Math.sin(5 * q), s2 = Math.sin(w) + .34 * Math.sin(3 * w) + .16 * Math.sin(5 * w), m1 = Math.sin(TAU * p[2]) * a * a * .5, m2 = Math.sin(TAU * p[3]) * b * b * .38, bz = S[0].bp(z) * (.7 + .9 * b) + S[1].bp(z) * (.5 + .7 * a), alt = Math.sin(TAU * p[4]) * .4, l = (s1 * .6 + s2 * .28 + alt + m1 + m2 * .4 + bz) * g, r = (s1 * .28 + s2 * .6 + alt + m1 * .4 + m2 + bz * .8) * g; X[i] += l; Y[i] += r; U[i] += l * .4; V[i] += r * .4; } for (let j = 0; j < 5; j++) p[j] %= 2; } else this.c1 = this.c2 = undefined; }
      // öteki büyük ve yaklaşıyor: alçak çift vuruş, x ile sıklaşır (dakikada 50 -> 104); ötekinin perdesinde. İleti kesilirse kendiliğinden susar
      { this.xT += dt; const hed = this.xT < .4 && o.canli && !o.sus && !o.soguk && !(o.k1 < 1) ? this.x : 0; if (hed > .004 || this.xy > .004) { if (!(this.xy > .004)) { this.nf = .985; this.xy = Math.min(hed, .06); } this.xy += (hed - this.xy) * yak(hed > this.xy ? .5 : .16); this.nf += (50 + 54 * Math.pow(this.xy, 1.2)) / 60 * dt; if (this.nf >= 1) { this.nf -= 1; if (hed > .004) { const g = (.042 + .058 * Math.pow(this.xy, .8)) * yumusak(0, .08, this.xy) * o.yer; Object.assign(this.nv[0], { t: 0, g, p: 0, f: o.f * 1.5 }); this.dub = .27 - .07 * this.xy; this.dg = g * .62; } } } else this.xy = 0; if (this.dub > 0 && (this.dub -= dt) <= 0) Object.assign(this.nv[1], { t: 0, g: hed > .004 ? this.dg : 0, p: 0, f: o.f * 1.68 });
        this.nh += ((hed > .004 ? 1 : 0) - this.nh) * yak(hed > .004 ? .01 : .05); for (const q of this.nv) { if (q.t > .7 || q.g < 1e-5) continue; ses = true; for (let i = 0; i < n; i++) { const t = q.t + i / fs, e = Math.min(1, t / .014); q.p += q.f * (1 + .9 * us(-t / .03)) / fs; const w = TAU * q.p, x = (Math.sin(w) * us(-t / .13) * 1.5 + Math.sin(2 * w) * us(-t / .1) * .95 + Math.sin(3 * w) * us(-t / .07) * .55 + Math.sin(4 * w) * us(-t / .045) * .22) * e * (1 - yumusak(.5, .7, t)), y = x / (1 + .5 * Math.abs(x)) * q.g * this.nh; X[i] += y; Y[i] += y; U[i] += y * .12; V[i] += y * .12; } q.t += dt; } }
      this.yk = ses ? 3.4 : this.yk - dt; if (this.yk <= 0) return false; const Q = this.yb, u = this.yu, G = this.yg, q = this.yl, k0 = o.k0 ?? 1, k1 = o.k1 ?? 1; let w = this.yw;
      for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < 4; j++) { q[j] += (Q[j][w - u[j] & 8191] * G[j] - q[j]) * .55; t += q[j]; } t *= .5; Q[0][w] = q[0] - t + U[i] * .5 + 1e-18; Q[1][w] = q[1] - t + V[i] * .5; Q[2][w] = q[2] - t - U[i] * .5; Q[3][w] = q[3] - t - V[i] * .5; w = w + 1 & 8191; const g = k0 + (k1 - k0) * i / n; L[i] += (X[i] + (q[0] - q[2]) * .55 + q[3] * .2) * g; R[i] += (Y[i] + (q[1] - q[3]) * .55 + q[2] * .2) * g; } this.yw = w; return true;
    }
  }
  return { Muzik, Ekran, perde, HICAZ, HUSEYNI };
}
