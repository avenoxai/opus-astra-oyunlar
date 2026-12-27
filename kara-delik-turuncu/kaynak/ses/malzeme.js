// Malzeme sesleri: kip (modal) bankası + vuruş listesi + gürültü katmanları. Boy büyüdükçe kipler boy^-1 ile iner, sönüm Q/(pi f) ile kendiliğinden uzar.
export function malzemeKur(D) {
  const { fs, TAU, BLOK, sinir, yumusak, zar, GUR, PEMBE, gurBas, Svf } = D;
  const KIP = 96, VUR = 320;
  const vb = new Float32Array(BLOK), xb = new Float32Array(BLOK); // ortak karalama
  class Ses {
    constructor() {
      for (const a of ['f', 're', 'im', 'c', 's', 'q', 'gL', 'gR', 'kay', 'kz', 'xg']) this[a] = new Float64Array(KIP);
      this.uyku = new Uint8Array(KIP); this.kt = new Int32Array(VUR); this.ka = new Uint8Array(VUR); this.kb = new Uint8Array(VUR); this.kg = new Float32Array(VUR); this.kf = new Float32Array(VUR); this.kc = new Float32Array(VUR);
      this.catS = new Svf(); this.catS2 = new Svf(); this.lpL = 0; this.lpR = 0; this.dolu = false; this.L = new Float32Array(BLOK); this.R = new Float32Array(BLOK); this.sifir();
    }
    sifir() {
      this.n = 0; this.nk = 0; this.ki = 0; this.t = 0; this.sure = 1; this.kat = []; this.perde = null; this.zarf = null; this.sar = null; this.surekli = false; this.uret = null; this.uyar = 0; this.re.fill(0); this.im.fill(0); this.uyku.fill(1); this.xg.fill(0); this.kay.fill(0);
      this.kazanc = 1; this.pan = 0; this.lpf = 1; this.gon = .25; this.gonHedef = 1; this.kapan = 0; this.cat = 0; this.catG = 0; this.catR = .99; this.seviye = 0; this.hedef = 0; this.taze = 0; this.yol = 0; this.enerji = 0; this.lpL = this.lpR = 0; this.sonG = -1; this.p = 1; this.net = 0; this.serbest = false; this.yasa = 0; this.canli = 0; this.bus = 0; this.anahtar = '';
      this.catS.a = this.catS.b = this.catS2.a = this.catS2.b = 0;
    }
    // kip ekle: frekans, Q, genlik, pan(-1..1)
    kip(f, Q, g, pan = 0, tavan = 2.6) {
      if (this.n >= KIP || f > fs * .42 || f > 17500) return this; const i = this.n++; this.f[i] = f; const tau = Math.min(tavan, Q / (Math.PI * f)); this.q[i] = Math.exp(-1 / (tau * fs)); const a = (pan + 1) * Math.PI / 4; this.gL[i] = g * Math.cos(a) * 1.414; this.gR[i] = g * Math.sin(a) * 1.414; const w = TAU * f / fs; this.c[i] = this.q[i] * Math.cos(w); this.s[i] = this.q[i] * Math.sin(w); this.uyku[i] = 1; return this;
    }
    // vuruş: an (sn), genlik, sertlik (temas süresi köşe frekansı), kip aralığı, temas çıtırtısı
    vur(t, g, fc = 8000, a = 0, b = this.n, cat = 1) {
      if (this.nk >= VUR || t < 0) return this; let i = this.nk++; const T = this.surekli ? this.t + t * fs | 0 : t * fs | 0;
      while (i > this.ki && this.kt[i - 1] > T) { this.kt[i] = this.kt[i - 1]; this.ka[i] = this.ka[i - 1]; this.kb[i] = this.kb[i - 1]; this.kg[i] = this.kg[i - 1]; this.kf[i] = this.kf[i - 1]; this.kc[i] = this.kc[i - 1]; i--; }
      this.kt[i] = T; this.ka[i] = a; this.kb[i] = b; this.kg[i] = g; this.kf[i] = fc; this.kc[i] = cat; return this;
    }
    temas(g, tauMs, f, q) { this.catG = g; this.catR = Math.exp(-1 / (tauMs * .001 * fs)); this.catS.ayar(f, q); return this; }
    // gürültü katmanı: zarf (gir, dur, sön), süzgeç kayması f0->f1, tane: saniyedeki tanecik (0: sürekli), titre: [Hz, derinlik]
    gur(o) { this.kat.push({ t: 0, gir: .002, dur: 0, son: .1, tip: 'bp', f0: 1000, f1: 0, q: 1, g: 1, tane: 0, tane1: 0, titre: null, pembe: false, pan: 0, us: 1, faz: 0, z: 0, dal: 0, dh: 0, svf: new Svf(), i: gurBas(), ...o }); return this; }
    vurus(o) { this.kat.push({ alt: true, t: 0, f0: 90, f1: 40, tau: .05, gir: .004, son: .2, g: 1, sur: 1.5, faz: 0, ...o }); return this; }   // göğse vuran alçak vuruş
    cirp(o) { this.kat.push({ cirpi: true, t: 0, t0: .02, fU: 9000, fA: 120, g: 1, faz: 0, ...o }); return this; }   // dağılımlı çelik halat: w ~ (t0/t)^2
    // ton: harmonik toplamı. f(u) Hz, a(u) genlik, w(harmonik, Hz, u) tını; u = 0..1
    ton(o) { this.kat.push({ ton: true, t: 0, sure: .5, faz: 0, hs: 10, pan: 0, g: 1, titrek: 0, ws: null, ...o }); return this; }
    // --- bir blok üret ---
    isle(n) {
      const L = this.L, R = this.R, t0 = this.t, ts = t0 / fs, hz = this.surekli || this.serbest || ts < this.net ? 1 : D.zh, nz = n * hz; /* ağır çekimde ses de ağır yaşar: vuruşlar seyrelir */ L.fill(0); R.fill(0); const kal = this.surekli ? 1 : this.sure - ts;
      if (this.uret) this.uret(this, ts, n);
      const p = (this.perde ? this.perde(ts, this) : 1) * (hz < .999 ? Math.pow(hz, .3) : 1), pd = Math.abs(p - this.p) > 1e-4; if (pd) this.p = p;
      let kE = this.ki; while (kE < this.nk && this.kt[kE] < t0 + nz) kE++;
      const uy = this.uyar, X = this.xb; let say = 0;
      for (let m = 0; m < this.n; m++) {
        let var_ = !this.uyku[m] || uy > 0 && this.xg[m] > 0; if (!var_) for (let k = this.ki; k < kE; k++) if (m >= this.ka[k] && m < this.kb[k]) { var_ = true; break; }
        if (!var_) continue;
        const f = this.f[m];
        if (pd || this.kay[m]) { const w = TAU * Math.min(f * p * (this.kay[m] ? Math.exp(this.kay[m] * sinir(ts - this.kz[m], 0, .16)) : 1), fs * .45) / fs, q = this.q[m]; this.c[m] = q * Math.cos(w); this.s[m] = q * Math.sin(w); }
        const c = this.c[m], s = this.s[m], gL = this.gL[m], gR = this.gR[m], xg = uy > 0 ? this.xg[m] : 0; let re = this.re[m], im = this.im[m], i = 0;
        for (let k = this.ki; k <= kE; k++) {
          let son = n, ek = 0;
          if (k < kE) { if (m < this.ka[k] || m >= this.kb[k]) continue; son = sinir((this.kt[k] - t0) / hz | 0, 0, n - 1); const o = f / this.kf[k]; ek = this.kg[k] / (1 + o * o); if (this.uyku[m]) this.kz[m] = ts; }
          if (xg > 0) for (; i < son; i++) { const r2 = re * c - im * s + X[i] * xg; im = re * s + im * c; re = r2; L[i] += im * gL; R[i] += im * gR; }
          else for (; i < son; i++) { const r2 = re * c - im * s; im = re * s + im * c; re = r2; L[i] += im * gL; R[i] += im * gR; }
          re += ek;
        }
        if (xg === 0 && re * re + im * im < D.esik) { this.uyku[m] = 1; re = im = 0; } else { this.uyku[m] = 0; say++; } this.re[m] = re; this.im[m] = im;
      }
      this.canli = say;
      // temas çıtırtısı
      if (this.catG > 0 && (kE > this.ki || this.cat > 1e-5)) { let k = this.ki, e = this.cat, g = this.catG, gi = gurBas(); const r = this.catR, S = this.catS; for (let i = 0; i < n; i++) { while (k < kE && this.kt[k] - t0 <= i * hz) { e += Math.abs(this.kg[k]) * this.kc[k]; k++; } const y = S.bp(GUR[gi++ & 65535] * e) * g; e *= r; L[i] += y; R[i] += y; } this.cat = e; }
      this.ki = kE; if (this.surekli && this.ki === this.nk) this.ki = this.nk = 0;
      for (const K of this.kat) this.katman(K, ts, n, L, R, p, hz);
      // sarmal: kapanan süzgeç, hızlanan genlik titremesi, dönen pan
      if (this.sar) this.sarmal(ts, n, L, R);
      if (this.zarf) { const a = this.zarf(ts), b = this.zarf(ts + nz / fs); for (let i = 0; i < n; i++) { const g = a + (b - a) * i / n; L[i] *= g; R[i] *= g; } }
      if (this.vurusK) this.katman(this.vurusK, ts, n, L, R, 1, hz);
      if (kal < .09) { const a = sinir(kal / .08, 0, 1), b = sinir((kal - nz / fs) / .08, 0, 1); for (let i = 0; i < n; i++) { const g = a + (b - a) * i / n; L[i] *= g * g; R[i] *= g * g; } } // son yumuşak kapanış
      this.t += nz;
    }
    katman(K, ts, n, L, R, p, hz = 1) {
      const t = ts - K.t, dt = hz / fs; if (t + n * dt <= 0) return;
      if (K.alt) { if (t > K.son * 7 + K.gir) return; let f = K.faz; for (let i = 0; i < n; i++) { const u = t + i * dt; if (u < 0) continue; f += (K.f1 + (K.f0 - K.f1) * Math.exp(-u / K.tau)) * dt; const e = Math.min(1, u / K.gir) * Math.exp(-Math.max(0, u - K.gir) / K.son), x = Math.sin(TAU * f) * e * K.sur, y = x / (1 + Math.abs(x)) * (1 + 1 / K.sur) * K.g; L[i] += y; R[i] += y; } K.faz = f - Math.floor(f); return; }
      if (K.cirpi) { // yankılar: (2k+1) t0
        const a = (K.pan || 0), gl = Math.cos((a + 1) * Math.PI / 4) * 1.4, gr = Math.sin((a + 1) * Math.PI / 4) * 1.4;
        for (let i = 0; i < n; i++) { const u = t + i * dt; if (u <= 0) continue; const o = K.t0 / u, f = K.fU * o * o; if (f > K.fU) continue; if (f < K.fA * .4) return; K.faz += f * dt; const e = yumusak(0, .15, 1 - o) * sinir(f / K.fA - .4, 0, 1) * Math.exp(-u * 2.2), y = Math.sin(TAU * K.faz) * e * K.g * Math.min(1, .35 + 900 / f); L[i] += y * gl; R[i] += y * gr; } return; }
      if (K.ton) {
        const u0 = sinir(t / K.sure, 0, 1), u1 = sinir((t + n * dt) / K.sure, 0, 1); if (u0 >= 1) return; const f0 = K.f(u0), f1 = K.f(u1), a0 = K.a(u0), a1 = K.a(u1), N = Math.min(K.hs, fs * .42 / Math.max(f0, f1) | 0), W = new Float64Array(K.hs + 1), V = K.ws, gl = Math.cos((K.pan + 1) * Math.PI / 4) * 1.414 * K.g, gr = Math.sin((K.pan + 1) * Math.PI / 4) * 1.414 * K.g; for (let h = 1; h <= N; h++) W[h] = K.w(h, h * f1, u1); K.ws = W; const V0 = V || W; let fz = K.faz, tk = K.tk || 0;
        for (let i = 0; i < n; i++) { const q = i / n; if (t + i * dt < 0) continue; fz += (f0 + (f1 - f0) * q) * dt; const F = TAU * (fz % 1), c2 = 2 * Math.cos(F); let s0 = 0, s1 = Math.sin(F), x = 0; for (let h = 1; h <= N; h++) { x += (V0[h] + (W[h] - V0[h]) * q) * s1; const s2 = c2 * s1 - s0; s0 = s1; s1 = s2; } if (K.titrek) { tk += K.titrek * dt; x *= .72 + .28 * Math.sin(TAU * tk); } x *= a0 + (a1 - a0) * q; L[i] += x * gl; R[i] += x * gr; }
        K.faz = fz % 1; K.tk = tk % 1; return;
      }
      const top = K.gir + K.dur + K.son * 7; if (t > top) return; const u = sinir(t / (K.gir + K.dur + K.son * 3), 0, 1), f = K.f1 ? K.f0 * Math.pow(K.f1 / K.f0, Math.pow(u, K.us)) : K.f0;
      const S = K.svf.ayar(f * (K.perdeli ? p : 1), K.q), G = K.pembe ? PEMBE : GUR, a = (K.pan + 1) * Math.PI / 4, tan = K.tane ? (K.tane1 ? K.tane * Math.pow(K.tane1 / K.tane, u) : K.tane) * hz / fs : 0; let gi = K.i;
      const env = (x) => x <= 0 ? 0 : x < K.gir ? (x / K.gir) * (x / K.gir) * (3 - 2 * x / K.gir) : x < K.gir + K.dur ? 1 : Math.exp(-(x - K.gir - K.dur) / K.son);
      let g0, g1, kisa = K.gir < .006 && t < K.gir * 2 + .003; g0 = env(t); g1 = env(t + n * dt); if (K.titre) { const ti = (x) => 1 - K.titre[1] * (.5 + .5 * Math.sin(TAU * x)); if (K.dur > 1e6) { K.gz = K.gz || new D.Gezgin(K.titre[0] * .6, K.i + 1); g0 *= ti(K.tf || 0); K.tf = (K.tf || 0) + K.titre[0] * n * dt * (1 + .85 * K.gz.ileri()); K.ga = K.ga ?? 1; const gb = .62 + .38 * K.gz.ileri(0); g0 *= K.ga; g1 *= ti(K.tf) * gb; K.ga = gb; } else { const a = K.titre[2] || 0; g0 *= ti(K.titre[0] * t + a * t * t); g1 *= ti(K.titre[0] * (t + n * dt) + a * (t + n * dt) * (t + n * dt)); } }
      const seg = this.surekli ? this.seviye : 1, gl = K.g * Math.cos(a) * 1.414 * seg, gr = K.g * Math.sin(a) * 1.414 * seg, tip = K.tip;
      for (let i = 0; i < n; i++) {
        let x = G[gi++ & 65535]; if (tan) { K.z *= .82; if ((GUR[gi * 7 & 65535] * .5 + .5) < tan) K.z += (GUR[gi * 13 & 65535]) * 3.2; x = K.z; }
        const y = tip === 'bp' ? S.bp(x) : tip === 'lp' ? S.lp(x) : S.hp(x), e = kisa ? env(t + i * dt) : g0 + (g1 - g0) * i / n; L[i] += y * e * gl; R[i] += y * e * gr;
      }
      K.i = gi & 65535; if (K.z < 1e-9 && K.z > -1e-9) K.z = 0;
    }
    sarmal(ts, n, L, R) {
      const o = this.sar, u = sinir(ts / o.D, 0, 1), k = 1 - u, fc = o.f1 + (o.f0 - o.f1) * Math.pow(k, 1.7), a = 1 - Math.exp(-TAU * Math.min(fc, fs * .4) / fs), hz = o.hz * Math.pow(k + .02, -.72); let l = this.lpL, r = this.lpR, f = this.yol;
      for (let i = 0; i < n; i++) { f += hz / fs; const s = Math.sin(TAU * f), am = 1 - o.am * (.5 - .5 * s), pn = o.pan * k * Math.cos(TAU * f); l += (L[i] - l) * a; r += (R[i] - r) * a; const m = l * am, q = r * am; L[i] = m * (1 - pn) + q * pn * .3; R[i] = q * (1 + pn) - m * pn * .3; }
      this.lpL = l; this.lpR = r; this.yol = f - Math.floor(f);
    }
  }

  // --- malzeme sabitleri: [f1*boy, kip oranları, Q, Q eğimi, genlikler] ---
  const M = {
    cam: { k: 238, o: [1, 1.63, 2.32, 2.94, 3.47, 4.25, 5.12, 6.63, 9.38], Q: 1150, qe: -.05, g: [.8, .22, 1, .3, .24, .8, .26, .55, .4], cift: .0045 },   // ince belli bardak: ikiz halka kipleri
    seramik: { k: 200, o: [1, 1.73, 2.33, 3.91, 4.11, 6.3, 8.2], Q: 175, qe: -.1, g: [1, .6, .8, .5, .4, .3, .2], cift: .011 },
    ahsap: { k: 135, o: [1, 1.38, 2.57, 3.1, 4.64, 6.98, 9.7, 12], Q: 34, qe: -.25, g: [1, .6, .8, .5, .5, .35, .2, .14], cift: 0 },
    tas: { k: 235, o: [1, 1.41, 1.9, 2.55, 3.1, 3.9, 4.8, 6.1, 7.7], Q: 62, qe: -.2, g: [1, .8, .75, .6, .5, .42, .3, .22, .15], cift: 0 },
    celik: { k: 195, o: [1, 2.756, 5.404, 8.933, 13.34, 18.64], Q: 1500, qe: 0, g: [.8, 1, .8, .55, .35, .2], cift: .0018 },
    sac: { k: 330, o: [1, 1.52, 1.93, 2.41, 3.02, 3.36, 4.1, 4.77, 5.6, 6.35, 7.4, 8.8], Q: 700, qe: -.1, g: [.8, 1, .9, .8, .8, .7, .6, .5, .45, .4, .3, .22], cift: .003 },
  };
  const UST = { cam: 6800, seramik: 3800, ahsap: 1500, tas: 1700, celik: 5200, sac: 4600 };
  const AD = { cam: 'cam', bardak: 'cam', seramik: 'seramik', porselen: 'seramik', ahsap: 'ahsap', tas: 'tas', mermer: 'tas', beton: 'tas', tugla: 'tas', ay: 'tas', celik: 'celik', metal: 'celik', demir: 'celik', sac: 'sac', araba: 'sac', gemi: 'sac', kumas: 'kumas', kagit: 'kumas', canli: 'canli', su: 'su', sivi: 'su', yaprak: 'yaprak', agac: 'yaprak', kasik: 'kasik', halat: 'halat', toprak: 'toprak', bina: 'bina', kule: 'kule', tramvay: 'tramvay', vapur: 'vapur', catlak: 'catlak', kopru: 'kopru', kedi: 'kedi', guvercin: 'guvercin', kus: 'guvercin', marti: 'marti', duduk: 'duduk', korna: 'korna', can: 'can', ayyuzu: 'ayyuzu', aygel: 'aygel', aynehir: 'aynehir', serce: 'serce', incel: 'incel', son: 'son', alarm: 'alarm', kopek: 'kopek' };
  // gövde kipleri: taban 30 Hz altına inen kipler katlanıp yoğunlaşır (kule, köprü)
  function govde(v, ad, b, z, { Qk = 1, genis = .5, g = 1, enCok = 99 } = {}) {
    const m = M[ad], a0 = v.n; let f1 = m.k / b; const N = Math.min(enCok, m.o.length), alt = ad === 'celik' || ad === 'sac' ? 52 : 36;
    const cok = f1 < alt ? Math.min(3, 1 + Math.floor(Math.log2(alt / f1) * .7)) : 1; if (f1 < alt) f1 = alt * (1 + .12 * z());
    for (let j = 0; j < cok; j++) for (let i = 0; i < N; i++) {
      const f = f1 * m.o[i] * (1 + (z() - .5) * .07) * (j ? 1 + j * .37 : 1), Q = m.Q * Qk * Math.pow(m.o[i], m.qe) * z.ara(.8, 1.2), gg = g * m.g[i] * z.ara(.75, 1.15) / Math.sqrt(cok), p = (z() * 2 - 1) * genis;
      v.kip(f, Q, gg, p); if (m.cift) v.kip(f * (1 + m.cift * z.ara(.6, 1.5)), Q * .93, gg * .7, -p);
    }
    const ust = UST[ad], tepe = f1 * m.o[N - 1]; // iri nesnede üst kipler: cam cam gibi, çelik çelik gibi kalsın
    if (tepe < ust) { const U = Math.min(12, 4 + Math.ceil(Math.log2(ust / tepe) * 2)), kis = Math.pow(tepe / ust, .12); for (let j = 0; j < U; j++) { const f = tepe * Math.pow(ust / tepe, (j + z()) / U) * 1.05; v.kip(f, m.Q * Qk * z.ara(.6, 1.1) * Math.min(1, Math.pow(f / 700, .35)), g * kis * z.ara(.3, .75) * Math.pow(1 - .55 * j / U, 1), (z() * 2 - 1) * .9); } for (let i = a0; i < a0 + N * cok; i++) { const k = Math.pow(tepe / ust, .28); v.gL[i] *= k; v.gR[i] *= k; } }
    return [a0, v.n];
  }
  // parçacıklar: her biri kendi kipleriyle düşer ve seker (cam kırığı, çakıl, kıymık)
  function kirik(v, b, z, s, { adet, fA, fU, oran, Q, g, dusus, sek = .55, aralik = [.03, .11], enCok = 5, kipSay = 3, fc = 14000, cat = 1, gec = 0 }) {
    for (let j = 0; j < adet; j++) {
      const a = v.n, f = fA * Math.pow(fU / fA, z()), p = (z() * 2 - 1) * .85, kg = Math.pow(fA / f, .35); for (let k = 0; k < kipSay; k++) v.kip(f * (k ? oran[k - 1] * z.ara(.88, 1.14) : 1), Q * z.ara(.6, 1.4), g * kg * (k ? .6 / k : 1), p); if (v.n === a) continue;
      let t = gec + dusus * (j % 7 === 6 ? z.ara(1.6, 3) : z() < .3 ? z.ara(.05, .5) : z.ara(.45, 1.5)), d = z.ara(aralik[0], aralik[1]), h = z.ara(.35, 1) * (.5 + .5 * s); const N = 1 + Math.floor(z() * enCok);
      for (let k = 0; k < N && h > .02; k++) { v.vur(t, h, fc * z.ara(.6, 1.2), a, v.n, cat); t += d * z.ara(.85, 1.15); d *= sek + .12; h *= sek; }
    }
  }
  const Dg = D.Gezgin; let surt = null;
  const TARIF = {
    cam: {
      darbe(v, b, s, z) { govde(v, 'cam', b, z, { g: .3 }); v.vur(.001, .35 + .75 * s, 4200 + 9000 * s); if (s > .3) v.vur(.001 + z.ara(.035, .07), .16 * s, 6000); v.temas(.16, .9, 7200, .8); return 2.6; },
      kirik(v, b, s, z) { v.net = .03; /* ağır çekimde de ilk çatlak net */ const n0 = v.n; govde(v, 'cam', b, z, { Qk: .2 * Math.min(1, .35 / b), g: .3 * Math.min(1, Math.pow(.12 / b, .38)) }); const n1 = v.n, bs = Math.pow(.1 / b, .3), T = Math.pow(b / .1, .42);
        v.vur(.001, 1.2, 16000, n0, n1, 1.1); const c = 5 + Math.floor(5 * s + Math.min(8, T * 2)); for (let i = 0; i < c; i++) v.vur(.002 + z.us(.018 * T), z.ara(.2, .7) * z.isaret(), 15000, n0, n1, 1);
        kirik(v, b, z, s, { adet: 18 + Math.round(8 * s), fA: 2700 * Math.pow(bs, .7), fU: 13500 * Math.pow(bs, .35), oran: [1.73, 2.6], Q: 900, g: .16 * Math.min(1.5, Math.pow(b / .1, .15)), dusus: Math.sqrt(2 * Math.min(b, 40) / 9.8) * 1.7, aralik: [.028 * Math.pow(T, .5), .13 * Math.pow(T, .5)], enCok: 7, sek: .6, cat: .5 });
        v.temas(.38, 1.6, 8200, .7); v.gur({ gir: .0004, dur: .012 * T, son: .03 * Math.pow(T, .5), tip: 'hp', f0: 3000 * bs, q: .7, g: 1 }); v.gur({ gir: .0004, dur: .008 * T, son: .02 * T, f0: 1700 * bs, q: .8, g: 1.2 }); v.gur({ t: .004, gir: .004, son: .13 * T, f0: 8200 * Math.pow(bs, .35), q: .8, g: .42, tane: 3200, tane1: 130 });
        if (b > .5) v.vurus({ f0: 150 * Math.pow(b, -.3), f1: 52 * Math.pow(b, -.2), tau: .03, son: .09 * Math.pow(b, .3), g: .4 }); return 1.5 + 2.1 * T;
      },
      titre(v) { v.kural = { hz: [15, 38], g: .32, fc: [5000, 12000], Qk: .3 }; v.temas(.2, .8, 7600, .8); },
    },
    seramik: {
      darbe(v, b, s, z) { govde(v, 'seramik', b, z, { g: .42 }); v.vur(.001, .4 + .7 * s, 3000 + 6000 * s); if (s > .25) { v.vur(.05 + .03 * z(), .25 * s, 5000); v.vur(.095 + .04 * z(), .12 * s, 5000); } v.temas(.3, 1.1, 4200, .7); return .9; },
      kirik(v, b, s, z) {
        const n0 = v.n; govde(v, 'seramik', b, z, { Qk: .5, g: .4 }); const n1 = v.n, T = Math.pow(b / .12, .4), bs = Math.pow(.12 / b, .35); v.vur(.001, 1.2, 9000, n0, n1, 1.5); for (let i = 0; i < 6; i++) v.vur(.002 + z.us(.014 * T), z.ara(.2, .7) * z.isaret(), 8000, n0, n1);
        kirik(v, b, z, s, { adet: 12 + Math.round(5 * s), fA: 1250 * bs, fU: 5200 * bs, oran: [1.73, 2.6], Q: 115, g: .3, dusus: Math.sqrt(2 * Math.min(b, 30) / 9.8), aralik: [.03 * T, .1 * T], enCok: 5, fc: 9000, cat: .7 });
        v.temas(.5, 2, 3600, .6); v.gur({ gir: .0005, son: .016 * T, f0: 2600 * bs, q: .6, g: .55 }); v.gur({ t: .02, gir: .01, son: .09 * T, f0: 4200 * bs, q: .8, g: .22, tane: 900, tane1: 90 }); return 1 + 1.2 * T;
      },
      titre(v) { v.kural = { hz: [14, 34], g: .5, fc: [3500, 8000], Qk: .55 }; v.temas(.3, 1, 4200, .7); },
    },
    ahsap: {
      darbe(v, b, s, z) { govde(v, 'ahsap', b, z, { g: .9 }); v.vur(.001, .4 + .8 * s, 1300 + 3200 * s); v.temas(.5, 2.2, 1500, .6); if (s > .5) v.vur(.06 + .05 * z(), .3 * s, 2200); return .5 + .3 * Math.sqrt(b); },
      kirik(v, b, s, z) { // lif lif kopma: sıklaşan çıtırtı, ana kırılma, kıymık yağmuru
        const n0 = v.n; govde(v, 'ahsap', b, z, { Qk: .8, g: .7 }); const n1 = v.n, T = Math.pow(b / .5, .38), D = .17 * T * z.ara(.8, 1.3), N = 9 + Math.round(12 * s);
        for (let i = 0; i < N; i++) { const u = 1 - Math.pow(z(), 1.8), a = n0 + Math.floor(z() * (n1 - n0) * .6); v.vur(.002 + D * u, z.ara(.12, .5) * (.5 + u), 3500 + 6000 * z(), a, n1, z.ara(.6, 1.4)); }
        v.vur(D, 1.5, 7000, n0, n1, 2.6); v.vur(D + .007 * T, .9, 5000, n0, n1, 1.6); v.vur(D + .019 * T, .6, 4000, n0, n1, 1.2);
        for (let i = 0; i < 10 + 10 * s; i++) v.vur(D + .02 + z.us(.13 * T), z.ara(.08, .4), 7000 * z.ara(.5, 1.2), n0 + Math.floor(z() * (n1 - n0) * .7), n1, z.ara(.6, 1.5));
        kirik(v, b, z, s, { adet: 9, fA: 620 * Math.pow(.5 / b, .4), fU: 2600 * Math.pow(.5 / b, .3), oran: [2.57, 4.6], Q: 24, g: .5, dusus: D + Math.sqrt(2 * Math.min(b, 25) / 9.8), aralik: [.05 * T, .12 * T], enCok: 4, sek: .45, fc: 4500, cat: .5 });
        v.temas(.85, 1.7, 2700, .5); v.gur({ t: D, gir: .001, son: .03 * T, f0: 1500 * Math.pow(.5 / b, .3), q: .5, g: .6 }); v.gur({ t: D * .3, gir: D * .5, dur: D * .2, son: .07 * T, f0: 3600, f1: 1900, q: .7, g: .5, tane: 420, tane1: 120 });
        if (b > .6) v.vurus({ t: D, f0: 170 * Math.pow(b, -.35), f1: 60 * Math.pow(b, -.3), tau: .025, son: .07 * Math.pow(b, .35), g: .45 }); return .8 + 1.5 * T;
      },
      titre(v) { v.kural = { gicir: true, g: .55, fc: [1800, 4500], Qk: 1.3 }; v.temas(.3, 1.2, 2400, .7); },
    },
    tas: {
      darbe(v, b, s, z) { govde(v, 'tas', b, z, { g: .62 }); v.vur(.001, .5 + .8 * s, 1500 + 4000 * s); v.vur(.018 + .03 * z(), .35 * s, 1800); v.temas(.5, 2, 1900, .6); kirik(v, b, z, s, { adet: 3, fA: 1300, fU: 3600, oran: [1.6, 2.7], Q: 38, g: .16, dusus: .14, enCok: 5 }); if (b > .3) v.vurus({ f0: 120 * Math.pow(b, -.3), f1: 46 * Math.pow(b, -.15), tau: .03, son: .1 * Math.pow(b, .3), g: .5 * s }); return .8 + .6 * Math.sqrt(b); },
      kirik(v, b, s, z, o) { const ku = o?.kuru ? .3 : 1; // çat + gümbürtü + çakıl yuvarlanması (kuru: iri masif taş, gümbürtüsüz)
        const n0 = v.n; govde(v, 'tas', b, z, { g: .6 }); const n1 = v.n, T = Math.pow(b / .4, .36), bs = Math.pow(.4 / b, .3); v.vur(.001, 1.4, 6500, n0, n1, 2.2); for (let i = 0; i < 7 + 6 * s; i++) v.vur(.004 + z.us(.05 * T), z.ara(.2, .9) * z.isaret(), 3500, n0, n1, 1.2);
        const iri = Math.min(26, 6 + Math.round(4 * T)); for (let i = 0; i < iri; i++) v.vur(.08 * T + z.us(.34 * T), z.ara(.15, .7), 1600 * z.ara(.6, 1.6), n0 + Math.floor(z() * (n1 - n0) * .5), n1, z.ara(.5, 1.2));
        kirik(v, b, z, s, { adet: 14, fA: 620 * bs, fU: 3400 * bs, oran: [1.55, 2.6], Q: 34, g: .34, dusus: .1 + Math.sqrt(2 * Math.min(b, 60) / 9.8) * .9, aralik: [.05 * Math.sqrt(T), .15 * Math.sqrt(T)], enCok: 8, sek: .68, fc: 6000, cat: .5 });
        v.temas(.75, 2.6, 1700 * bs, .5); v.gur({ gir: .001, son: .03 * T, f0: 900 * bs, q: .5, g: .7, pembe: true }); v.gur({ t: .02, gir: .03 * T, dur: .1 * T, son: .24 * T, tip: 'lp', f0: 340 * bs, f1: 110 * bs, q: .8, g: 1.5 * ku, pembe: true, titre: [9 / T, .5] });
        v.gur({ t: .05, gir: .06 * T, dur: .1 * T, son: .3 * T, f0: 1500 * bs, f1: 800 * bs, q: .6, g: .8, tane: 700, tane1: 70 }); v.vurus({ f0: 130 * Math.pow(.4 / b, .25), f1: 44 * Math.pow(.4 / b, .12), tau: .035 * T, son: .11 * T, g: .75 }); return 1 + 2.2 * T;
      },
      titre(v) { v.kural = { ov: true, g: .5, fc: [900, 2600], Qk: 1.4 }; v.temas(.4, 2.2, 1500, .6); v.gur({ dur: 1e9, gir: .05, tip: 'lp', f0: 170, q: .9, g: 1.3, pembe: true, titre: [7.3, .55] }); v.gur({ dur: 1e9, gir: .05, f0: 760, q: .8, g: .55, tane: 900 }); },
    },
    celik: {
      darbe(v, b, s, z) { govde(v, b > 1.2 ? 'sac' : 'celik', b, z, { g: .3, Qk: b > .3 && b < 1.2 ? Math.pow(.3 / b, 2) : 1 }); v.vur(.001, .4 + .8 * s, 3500 + 8000 * s); if (s > .3) { v.vur(.07 + .05 * z(), .3 * s, 5000); v.vur(.16 + .05 * z(), .14 * s, 5000); } v.temas(.16, 1, 5200, .8); return b > 1.2 ? 4.5 : 3; },
      kirik(v, b, s, z) { // yırtılma çığlığı + ağır çınlama
        const n0 = v.n; const kis = Math.sqrt(Math.min(1, 2 / b)); govde(v, 'sac', b, z, { g: .3, Qk: .8 * kis }); govde(v, 'celik', b * .55, z, { g: .2, Qk: .7 * kis }); const n1 = v.n, T = Math.pow(b / .3, .35), D = .14 * T; let t = .001, dt = .0035 * Math.pow(T, .5);
        while (t < D && v.nk < 90) { v.vur(t, z.ara(.15, .4) * (.4 + t / D), 9000, n0 + (z() * (n1 - n0) * .5 | 0), n1, .7); t += dt * z.ara(.6, 1.5); } // yırtılma: sık yapış-kay
        v.vur(D, 1.3, 7000, n0, n1, 2); v.vur(D + .03 * T, .5, 5000, n0, n1); v.vur(D + .11 * T, .35, 4000, n0, n1); v.vur(D + .24 * T, .2, 4000, n0, n1);
        kirik(v, b, z, s, { adet: 7, fA: 1600 * Math.pow(.3 / b, .3), fU: 6500 * Math.pow(.3 / b, .2), oran: [2.756, 5.4], Q: 700, g: .12, dusus: D + Math.sqrt(2 * Math.min(b, 40) / 9.8), aralik: [.05, .16], enCok: 6, fc: 9000 });
        v.temas(.3, 2.2, 3600, .6); v.gur({ gir: .01, dur: D * .6, son: .05 * T, f0: 2600 * Math.pow(.3 / b, .2), f1: 1100 * Math.pow(.3 / b, .2), q: 1.4, g: .5, tane: 1600, tane1: 300 }); if (b > .5) v.vurus({ t: D, f0: 120 * Math.pow(b, -.3), f1: 42 * Math.pow(b, -.1), tau: .04, son: .16 * Math.pow(b, .25), g: .6 }); return 2.5 + 1.8 * T;
      },
      titre(v) { v.kural = { inil: true, g: .5, Qk: .22 }; },
    },
    halat: { // çelik halat, köprü askısı
      darbe(v, b, s, z) { halatKip(v, b, z, .12); v.vur(.001, .5 + .6 * s, 5000); for (let k = 0; k < 3; k++) v.cirp({ t0: .012 * (2 * k + 1) * Math.pow(b / 10, .4), fU: 9000, fA: 260, g: .3 * Math.pow(.5, k) * s, pan: k % 2 ? .5 : -.5 }); return 3; },
      kirik(v, b, s, z) { halatKip(v, b * .32, z, .3, .34); const a = .6 + .2 * z(); v.perde = (t) => a + (1 - a) * Math.exp(-t / .22); v.vur(.001, 1.5, 9000, 0, v.n, 2.5); v.vur(.24, .4, 3000); const t0 = .016 * Math.pow(b / 10, .35); for (let k = 0; k < 2; k++) v.cirp({ t: .001, t0: t0 * (2 * k + 1), fU: 9000 * Math.pow(.8, k), fA: 190, g: .28 * Math.pow(.62, k), pan: (k % 2 ? 1 : -1) * .6 }); v.temas(.7, 2.2, 3800, .6); v.gur({ gir: .0006, son: .012, f0: 2600, q: .6, g: 1.3 }); v.gur({ t: .02, gir: .05, son: .1, f0: 1900, f1: 420, q: 1.3, g: .35, titre: [13, .7, 8] }); v.vurus({ f0: 170, f1: 60, tau: .03, son: .09, g: .5 }); return 2.6; },
      titre(v) { v.kural = { inil: true, tel: true, g: .4 }; },
    },
    kumas: {
      darbe(v, b, s, z) { const T = Math.pow(b, .3); v.gur({ gir: .03 * T, son: .06 * T, f0: 900 / T, f1: 380 / T, q: .7, g: 1.1, pembe: true }); v.gur({ t: .035 * T, gir: .003, son: .018, f0: 2100, q: .6, g: .4 * s }); return .8 * T + .2; },
      kirik(v, b, s, z) { const T = Math.pow(b, .3); v.gur({ gir: .02, dur: .16 * T, son: .05 * T, f0: 1700, f1: 4300, q: 1, g: 2, tane: 260, tane1: 1500 }); v.gur({ gir: .03, dur: .14 * T, son: .06 * T, f0: 700, f1: 1500, q: .8, g: .7, titre: [46, .5, 40] }); v.gur({ t: .22 * T, gir: .05, son: .12 * T, f0: 620, f1: 260, q: .8, g: 1.3, pembe: true, titre: [11, .8, 6] }); return 1.4 * T + .3; },
      titre(v, b) { const T = Math.pow(Math.max(b, .1), .25); v.gur({ dur: 1e9, gir: .05, f0: 520 / T, q: .7, g: 1.7, pembe: true, titre: [9.5 / T, .85] }); v.gur({ dur: 1e9, gir: .05, f0: 1900 / T, q: .7, g: .6, titre: [19 / T, .9] }); },
    },
    su: {
      darbe(v, b, s, z) { const T = Math.pow(b / .1, .35); v.gur({ gir: .002, son: .02 * T, f0: 2300 / T, f1: 1100 / T, q: .6, g: .7 }); v.gur({ t: .03, gir: .02 * T, son: .09 * T, f0: 4200 / Math.sqrt(T), q: .7, g: .3 * s, tane: 1400, tane1: 200 }); kabarcik(v, z, 14 + 12 * s, .012 * T, .13 * T, T, .34); return .8 + T * .5; },
      kirik(v, b, s, z) { TARIF.su.darbe(v, b * 1.5, s, z); v.vurus({ f0: 150 * Math.pow(.1 / b, .25), f1: 60 * Math.pow(.1 / b, .2), tau: .04, son: .08 * Math.pow(b / .1, .3), g: .4 }); return 1 + Math.pow(b / .1, .35) * .7; },
      titre(v) { v.kural = { fokur: true, g: .34 }; v.gur({ dur: 1e9, gir: .08, f0: 620, q: .7, g: .5, pembe: true, titre: [3.1, .5] }); v.gur({ dur: 1e9, gir: .08, f0: 2700, q: .6, g: .12, titre: [4.7, .5] }); },
    },
    yaprak: {
      darbe(v, b, s, z) { const T = Math.pow(b, .25); v.gur({ gir: .05 * T, son: .1 * T, f0: 4300, f1: 3000, q: .6, g: 1.4, tane: 1500, tane1: 300 }); v.gur({ gir: .06 * T, son: .09 * T, tip: 'hp', f0: 3200, q: .6, g: .2 }); return 1.2 * T; },
      kirik(v, b, s, z) { TARIF.yaprak.darbe(v, b, s, z); TARIF.ahsap.kirik(v, b, s * .8, z); return 1.2 + 1.6 * Math.pow(b / .5, .38); },
      titre(v) { v.gur({ dur: 1e9, gir: .08, f0: 4100, q: .6, g: 1.3, tane: 1700, titre: [2.3, .6] }); v.gur({ dur: 1e9, gir: .08, tip: 'hp', f0: 2900, q: .6, g: .2, titre: [3.7, .6] }); },
    },
    toprak: {
      darbe(v, b, s, z) { v.vurus({ f0: 130, f1: 58, tau: .02, son: .05, g: .6 }); v.gur({ gir: .003, son: .05, f0: 700, q: .5, g: .8, pembe: true }); v.gur({ t: .02, gir: .02, son: .12, f0: 1700, q: .7, g: .6, tane: 600, tane1: 60 }); return .9; },
      kirik(v, b, s, z) { const T = Math.pow(Math.max(b, .1), .3); v.vurus({ f0: 110 / T, f1: 46 / T, tau: .03, son: .1 * T, g: .8 }); v.gur({ gir: .01, dur: .05 * T, son: .16 * T, tip: 'lp', f0: 480 / T, f1: 160 / T, q: .7, g: 1.3, pembe: true }); v.gur({ t: .03, gir: .05, dur: .1, son: .25 * T, f0: 1500, f1: 900, q: .6, g: .8, tane: 900, tane1: 60 }); return .8 + 1.6 * T; },
      titre(v) { v.gur({ dur: 1e9, gir: .05, tip: 'lp', f0: 260, q: .7, g: 1.2, pembe: true, titre: [6.1, .5] }); v.gur({ dur: 1e9, gir: .05, f0: 1300, q: .7, g: .6, tane: 500 }); },
    },
    kasik: { // kaşığın bardağa değmesi: cam gövde + çelik sap
      darbe(v, b, s, z, o) { const a = v.n; govde(v, 'cam', .098, z, { g: .3, Qk: .55 }); govde(v, 'celik', .135, z, { g: .07, Qk: .4 }); const N = o.adet || 1; let t = .001; for (let i = 0; i < N; i++) { v.vur(t, (.35 + .6 * s) * z.ara(.55, 1.1), 5000 + 8000 * s * z(), a, v.n); t += (o.aralik || .27) * z.ara(.82, 1.2); } v.temas(.12, .8, 6800, .9); return t + 1.6; },
      kirik(v, b, s, z, o) { return TARIF.kasik.darbe(v, b, s, z, o); }, titre(v) { TARIF.cam.titre(v); },
    },
    canli: {
      darbe(v, b, s, z) { return TARIF.kumas.darbe(v, b, s, z); }, kirik(v, b, s, z) { return TARIF.kumas.darbe(v, b, s, z); }, titre(v, b) { TARIF.kumas.titre(v, b); },
    },
  };
  TARIF.sac = { ...TARIF.celik, darbe(v, b, s, z) { const n = v.n; govde(v, 'sac', b * 1.4, z, { g: .3, Qk: .5 }); v.vur(.001, .4 + .8 * s, 3000 + 7000 * s); if (s > .3) v.vur(.05 + .05 * z(), .35 * s, 4000); v.temas(.22, 1.4, 3800, .7); if (b > .4) v.vurus({ f0: 130 * Math.pow(b, -.3), f1: 55 * Math.pow(b, -.2), tau: .03, son: .09, g: .3 * s }); return 3; } };
  // --- büyük olaylar ve canlılar ---
  const form = (F) => (h, f) => { let a = .02; for (const [m, e, g] of F) { const d = (f - m) / e; a += g / (1 + d * d); } return a / Math.pow(h, .35); };
  const yay3 = (u, a, b) => yumusak(0, a, u) * (1 - yumusak(b, 1, u));
  TARIF.bina = { // çatırdayan duvar, boşalan camlar, inen katlar, yuvarlanan moloz, toz
    darbe(v, b, s, z) { return TARIF.tas.darbe(v, b, s, z); },
    kirik(v, b, s, z, o) {
      const T = sinir(Math.pow(b / 12, .4), .7, 3.2 - 1.2 * (o.kisa || 0)) * (1 - .42 * (o.kisa || 0)), tz = 1 - .6 * (o.kisa || 0), n0 = v.n; govde(v, 'tas', Math.min(b * .14, 3.2), z, { g: .6, enCok: 8 }); const n1 = v.n, D = .16 * T;
      for (let i = 0, t = .001; i < 9; i++) { v.vur(t, z.ara(.35, .8) * (1 + i * .06), 5200 * z.ara(.7, 1.3), n0, n1, z.ara(1.4, 2.4)); t += D * z.ara(.08, .3) * (1.15 - i * .06); } // duvar çatlakları: seyrekten sıka
      v.vur(D, 1.5, 6000, n0, n1, 3); const kat = Math.min(6, 2 + Math.round(b / 7)); for (let k = 0; k < kat; k++) { const t = D + .11 * T + k * .19 * T * z.ara(.8, 1.2); v.vur(t, 1.1 - .1 * k, 2400, n0, n1, 1.6); v.vurus({ t, f0: 150 - 8 * k, f1: 66 - 3 * k, tau: .03, son: .042 * T, g: .17 * Math.pow(.88, k), sur: 3.6 }); } // katlar üst üste iner
      kirik(v, b, z, s, { adet: 9, fA: 2300, fU: 8200, oran: [1.73, 2.6], Q: 420, g: .24, dusus: D + .3 * T, aralik: [.05, .16], enCok: 6, sek: .6, cat: .22, kipSay: 2 }); // pencereler
      kirik(v, b, z, s, { adet: 11, fA: 210, fU: 1500, oran: [1.55, 2.6], Q: 26, g: .8, dusus: D + .55 * T, aralik: [.08 * T, .22 * T], enCok: 8, sek: .72, fc: 3800, cat: .6 }); // iri taşlar yuvarlanır
      v.temas(.8, 3.2, 1500, .45); v.gur({ t: D, gir: .002, son: .05 * T, f0: 620, q: .5, g: .9, pembe: true }); v.gur({ t: D * .6, gir: .07 * T, dur: .12 * T, son: .24 * T, tip: 'bp', f0: 420, f1: 190, q: .5, g: 1.05, pembe: true, titre: [7.5 / T, .7] });
      v.gur({ t: D, gir: .03 * T, dur: .1 * T, son: .24 * T, f0: 1500, f1: 620, q: .5, g: 1.8 * tz, tane: 620, tane1: 45 }); v.gur({ t: D + .1 * T, gir: .2 * T, dur: .1 * T, son: .4 * T, f0: 3400, f1: 1500, q: .5, g: .16 * tz * tz }); return D + 2.6 * T;
    },
    titre(v, b) { TARIF.tas.titre(v, b); },
  };
  TARIF.kopru = { // ana halat kopar, tabliye burularak uzun uzun inler; askılar ayrı olay ('halat')
    darbe(v, b, s, z) { return TARIF.celik.darbe(v, Math.min(b, 40), s, z); },
    kirik(v, b, s, z, o) {
      const Us = sinir(o?.sure || 3.2, 2, 6); govde(v, 'sac', 30, z, { g: .4, Qk: .55 }); const n1 = v.n; for (let i = 0; i < n1; i++) { const k = .35 + .65 * yumusak(60, 240, v.f[i]); v.gL[i] *= k; v.gR[i] *= k; } /* gövdenin dibi hafif: küçük hoparlörde çığlık öne çıkar */ halatKip(v, 40, z, .16); let t = .02; for (let k = 0; k < 3; k++) { v.vur(t, z.ara(.8, 1.3), 8000, n1, v.n, 2); if (!k) v.cirp({ t, t0: .03, fU: 9000, fA: 170, g: .4, pan: z.ara(-.6, .6) }); v.vurus({ t, f0: 170, f1: 64, tau: .04, son: .14, g: .34 }); t += .5 * Math.pow(.74, k) * z.ara(.8, 1.2); }
      const D = t + .1; for (let u = .3, d = .02; u < D; u += d * z.ara(.6, 1.5)) v.vur(u, z.ara(.1, .3) * u / D, 6000, 0, n1, .5); v.vur(D, 1.5, 6000, 0, n1, 2.4);
      const c = z.ara(.94, 1.06), Ut = Us + 1.6, egri = (u) => 1 + .85 * yumusak(0, .3, u) - .55 * yumusak(.3, .52, u) + .7 * yumusak(.52, .74, u) - 1.15 * yumusak(.76, 1, u), nef = (u) => yumusak(0, .1, u) * (.06 + .94 * Math.sin(Math.PI * (u * 2.6 + .15)) ** 2) * (1 - yumusak(.72, 1, u));
      const jt = new Dg(8, z() * 1e9); surt(v, z, { t: .12, D: Ut, f: (u) => c * 59 * egri(u), a: nef, a0: 0, b0: n1, g: .085, oran: 1.44 }); v.gur({ gir: .0005, dur: .012, son: .03, f0: 2300, q: .5, g: 4 }); v.gur({ t: .01, gir: .01, dur: .12, son: .3, f0: 1900, f1: 900, q: .5, g: 1.5, tane: 2400, tane1: 300 }); v.vur(.004, 3.2, 7000, 0, n1, 3); v.vurus({ f0: 180, f1: 60, tau: .035, son: .12, g: .55, sur: 3 });
      v.ton({ t: .12, sure: Ut, hs: 14, g: .82, pan: -.25, titrek: 13, f: (u) => c * 118 * egri(u) * (1 + .025 * jt.ileri()), a: nef, w: form([[460, 130, 1], [1180, 240, .85], [2500, 420, .4]]) }); v.ton({ t: .2, sure: Ut * .94, hs: 12, g: .58, pan: .35, titrek: 19, f: (u) => c * 167 * egri(Math.min(1, u * .93 + .03)) * (1 + .025 * jt.ileri()), a: nef, w: form([[640, 150, 1], [1550, 280, .7], [3100, 500, .3]]) }); // iki uyumsuz çelik çığlığı
      for (let k = 0; k < 7; k++) v.vur(D + .3 + (Us - D) * (k + z()) / 7, z.ara(.25, .6), 5000, 0, n1, .8); // tabliye boğum boğum oynar
      v.temas(.5, 2.4, 3600, .6); v.vurus({ t: D, f0: 130, f1: 44, tau: .06, son: .34, g: .4, sur: 3.4 }); v.gur({ t: D * .4, gir: D * .5, dur: .3, son: .5, tip: 'bp', f0: 420, f1: 170, q: .6, g: .8, pembe: true, titre: [6, .5] }); return Ut + 1.2;
    },
    titre(v, b) { TARIF.celik.titre(v, b); v.kural = { inil: true, tel: true, g: .4 }; },
  };
  TARIF.kedi = {
    darbe(v, b, s, z) { // ürkek kaçış: kısa tıslama + "mırrav!"
      const c = z.ara(.88, 1.18), D = z.ara(.34, .5); v.gur({ gir: .012, dur: .09, son: .05, f0: 5200, f1: 3800, q: .8, g: .35 * s }); v.gur({ t: .02, gir: .02, dur: .08, son: .04, f0: 1900, q: 1, g: .16 * s });
      v.ton({ t: .1, sure: D, hs: 12, g: .42, titrek: 27, f: (u) => c * (470 + 420 * yumusak(0, .3, u) - 330 * yumusak(.4, 1, u)), a: (u) => yay3(u, .12, .55), w: (h, f, u) => form([[850 + 700 * yumusak(.05, .4, u) - 500 * yumusak(.5, 1, u), 240, 1], [2300 - 500 * yumusak(.5, 1, u), 380, .5], [3900, 700, .2]])(h, f) }); return .1 + D + .15;
    },
    kirik(v, b, s, z) { return TARIF.kedi.darbe(v, b, s, z); },
    titre(v) { v.gur({ dur: 1e9, gir: .2, f0: 210, q: 1.1, g: 1.6, pembe: true, titre: [25, 1] }); v.gur({ dur: 1e9, gir: .2, f0: 900, q: .8, g: .35, pembe: true, titre: [25, 1] }); }, // mırlama
  };
  TARIF.guvercin = { // kanat: sıkı ilk çırpışlar, uzaklaştıkça seyrelir ve söner
    darbe(v, b, s, z) { let t = .004, d = .062 * z.ara(.9, 1.15); const N = 9 + z() * 6 | 0; for (let i = 0; i < N; i++) { const g = Math.pow(1 - i / (N + 1), 1.3) * z.ara(.7, 1.1), p = sinir((z() - .5) * .5 + i * .05, -1, 1); v.gur({ t, gir: .006, son: .016, f0: 1500 * z.ara(.8, 1.2), f1: 700, q: .8, g: 1.5 * g, pembe: true, pan: p }); v.gur({ t: t + .004, gir: .003, son: .007, f0: 3600, q: .9, g: .4 * g, pan: p }); if (i < 4) v.gur({ t, gir: .0006, son: .004, f0: 2100, q: .7, g: .8 * g, pan: p }); t += d; d *= 1.045; } return t + .15; },
    kirik(v, b, s, z) { return TARIF.guvercin.darbe(v, b, s, z); }, titre(v) { v.gur({ dur: 1e9, gir: .1, f0: 420, q: 4, g: .8, pembe: true, titre: [14, .9] }); },
  };
  TARIF.marti = {
    darbe(v, b, s, z) { const N = 2 + z() * 3 | 0, c = z.ara(.88, 1.14); let t = .01; for (let i = 0; i < N; i++) { const D = i ? .26 : .5, k = c * (1 - .04 * i); v.ton({ t, sure: D, hs: 7, g: .34, titrek: 71, f: (u) => k * (760 + 650 * yumusak(0, .2, u) - 520 * yumusak(.3, 1, u)), a: (u) => Math.sin(Math.PI * Math.pow(u, .55)), w: form([[1500, 420, .8], [2900, 600, 1], [4300, 700, .35]]) }); t += D + .06; } return t + .3; },
    kirik(v, b, s, z) { return TARIF.marti.darbe(v, b, s, z); }, titre(v) { TARIF.guvercin.titre(v); },
  };
  TARIF.duduk = { // vapur düdüğü: üç borulu, buharlı
    // o.yut (sn): sahibi delikte uzarken bükülen düdük. İlk yarım saniye tanıdık perde; sonra kızıla kayar: kalınlaşır, dalgası yavaşlar, boğulur. Üç boru ayrı uzaklıkta: birbirinden de kopar
    darbe(v, b, s, z, o_) { const D = 1.1 + 1.5 * s, f = sinir(190 * Math.pow(20 / Math.max(b, 4), .25), 82, 260); if (o_?.yut) { const Y = o_.asil || o_.yut, U = o_.yut, bs = .5 / Y, us = o_.asil ? (u) => (o_.bas ?? 1) * (1 - u) : (u) => u, x = (u) => Math.max(0, (u - bs) / (1 - bs)), dal = (u) => Math.sin(TAU * Y * 6.4 * (u < bs ? u : bs + (1 - bs) * (1 - Math.pow(2, -1.7 * x(u))) / (1.7 * Math.LN2))); /* o.asil: geri sarmada tersi, asıl süresiyle; o.bas: nereden başladığı (0..1) */
      [1, 1.262, 1.498].forEach((k, i) => { const F = (u) => f * k * (.955 + .045 * yumusak(0, .05, u)) * Math.pow(2, -2.6 * Math.pow(x(u), 1.25) * (1 + .07 * (i - 1))) * (1 + .018 * Math.sqrt(x(u)) * dal(u)), A = (u) => yumusak(0, .03, u) * (1 - yumusak(.86, 1, u)) * (1 - .5 * yumusak(.08, .6, x(u)) * (.5 + .5 * dal(u))) * (1 + .5 * x(u)), W = (h, q, u) => Math.pow(h, -.58) / (1 + Math.pow(q / (2500 - 1400 * yumusak(0, .8, x(u))), 2)) * q * q / (q * q + 14400); v.ton({ sure: U, hs: 30, g: [.34, .27, .22][i], pan: (i - 1) * .4, f: (u) => F(us(u)), a: (u) => A(us(u)) * (o_.asil ? yumusak(0, .08, u) : 1), w: (h, q, u) => W(h, q, us(u)) }); }); if (o_.asil) v.serbest = true; else v.gur({ gir: .04, dur: .5, son: U * .16, f0: 2500, f1: 320, q: .5, g: .12 }); return U + .1; } [1, 1.262, 1.498].forEach((o, i) => v.ton({ sure: D + i * .04, hs: 14, g: [.24, .19, .15][i], pan: (i - 1) * .35, f: (u) => f * o * (.955 + .045 * yumusak(0, .12, u) - .03 * yumusak(.9, 1, u)), a: (u) => yay3(u, .09, .88), w: (h, q) => Math.pow(h, -.85) / (1 + Math.pow(q / 1900, 2)) })); v.gur({ gir: .05, dur: D - .15, son: .1, f0: 2400, q: .5, g: .07 }); return D + .4; },
    kirik(v, b, s, z) { return TARIF.duduk.darbe(v, b, s, z); }, titre(v, b) { TARIF.celik.titre(v, b); },
  };
  TARIF.korna = { // araba kornası: çift perde, kısa; ardından lastik
    darbe(v, b, s, z) { const f = z.ara(380, 460), N = z() < .5 ? 2 : 1; let t = 0; for (let k = 0; k < N; k++) { const D = k || N === 1 ? z.ara(.28, .5) : .13; for (const o of [1, 1.26]) v.ton({ t, sure: D, hs: 16, g: .16, f: () => f * o, a: (u) => yay3(u, .06, .9), w: form([[900, 500, .7], [2500, 700, 1]]) }); t += D + .07; } v.gur({ t: .08, gir: .05, dur: .22, son: .12, f0: 1250, f1: 900, q: 7, g: .55 * s, titre: [38, .4] }); return t + .6; },
    kirik(v, b, s, z) { return TARIF.korna.darbe(v, b, s, z); }, titre(v, b) { TARIF.celik.titre(v, b); },
  };
  TARIF.can = { darbe(v, b, s, z, o_) { /* o.yut: tramvay uzarken çanı da uzar; vuruşlar seyrelir, perde iki oktavdan fazla iner */ for (const [o, g, q] of [[1, .5, 1500], [2.02, .4, 1300], [2.74, .42, 1100], [4.1, .16, 900], [5.43, .1, 800]]) v.kip(1420 * o, q, g, (z() - .5) * .3); if (o_?.yut) { const Y = o_.asil || o_.yut, U = o_.yut, V = [], okt = (t) => Math.pow(2, -2.3 * Math.pow(sinir((t - .42) / (Y - .42), 0, 1), 1.3)); for (let t = .002, a = .21; t < Y * .95; t += a, a *= 1.4) V.push(t);
      if (o_.asil) { const ku = (u) => (o_.bas ?? 1) * (1 - u) * Y, zarf = (t) => { let e = 0; for (const q of V) if (t >= q) e += Math.exp(-(t - q) / .42); return e; }; v.n = 0; [[710, .2, -.1], [1420, .4, .1], [2868, .3, -.25], [3891, .26, .25], [5822, .1, 0]].forEach(([f, g, p]) => v.ton({ sure: U, hs: 1, g, pan: p, f: (u) => f * okt(ku(u)), a: (u) => zarf(ku(u)) * yumusak(0, .08, u) * (1 - yumusak(.985, 1, u)), w: () => 1 })); v.serbest = true; return U + .03; } /* geri sarmada tersi: her vuruş kabararak gelir, sıklaşır, perdesi tanıdık çana tırmanır */
      for (const [f, g] of [[710, .26], [2130, .15]]) v.kip(f, 900, g, 0); for (const t of V) v.vur(t, .85 - .2 * t / U, 12000 - 7000 * t / U, 0, v.n, 1 - .8 * t / U); v.perde = okt; v.temas(.1, .7, 6000, .8); return U + .9; } const N = o_?.adet || 2 + z() * 3 | 0; for (let i = 0; i < N; i++) v.vur(.002 + i * .21, .8 * z.ara(.8, 1.1), 12000); v.temas(.1, .7, 6000, .8); return N * .21 + 1.8; }, kirik(v, b, s, z) { return TARIF.can.darbe(v, b, s, z); }, titre(v, b) { TARIF.celik.titre(v, b); } }; // tramvay çanı
  TARIF.ayyuzu = { // Ay: havasız, kemikten duyulan gümbürtü; donuk kristal parıltısı
    darbe(v, b, s, z, o) { const kt = 1 / (o?.kat || 1); // kopan bir parça: tok vuruş, kaya çatırtısı, donuk parıltı (kat: irilik)
      for (let i = 0; i < 5; i++) v.kip(56 * kt * [1, 1.41, 1.92, 2.6, 3.35][i] * z.ara(.9, 1.15), 18, .2 / (1 + i * .3), z.ara(-.7, .7), 1.4); const n1 = v.n; for (let i = 0; i < 9; i++) v.kip(280 * kt * Math.pow(4.6, (i + z()) / 9), 38, .2, z.ara(-.8, .8), 1.2); const n2 = v.n; for (let i = 0; i < 8; i++) v.kip(1300 * Math.pow(2, z() * 1.8), 420, .03, z.ara(-1, 1), 1.4);
      v.vur(.012, 1.2 * s, 900, 0, n1, .4); for (let k = 0, t = .01; k < 6; k++) { v.vur(t, s * (k ? z.ara(.25, .7) : 1.3), 2600, n1, n2, 1.4); t += z.ara(.012, .07); } v.vur(.02, .8 * s, 9000, n2, v.n, 0); v.temas(.6, 3, 1500, .5);
      v.vurus({ t: .01, f0: 190, f1: 60, tau: .06, son: .16, g: .34 * s, sur: 4 }); v.gur({ t: .02, gir: .03, dur: .06, son: .28, f0: 620, f1: 260, q: .6, g: 1.1 * s, pembe: true, titre: [9, .5] }); return 2.6; },
    kirik(v, b, s, z, o) { // ana kopuş: on sn boyunca sıklaşan çatırtı, sonra ikiye ayrılma
      const on = sinir(o?.on ?? 1.7, .1, 3); for (let i = 0; i < 7; i++) v.kip(41 * [1, 1.41, 1.92, 2.6, 3.35, 4.4, 5.9][i] * z.ara(.97, 1.03), 24, .2 / (1 + i * .3), z.ara(-.6, .6), 2.4); const n1 = v.n; for (let i = 0; i < 14; i++) v.kip(250 * Math.pow(5.8, (i + z()) / 14), 44, .2, z.ara(-.8, .8), 1.6); const n2 = v.n; for (let i = 0; i < 14; i++) v.kip(1300 * Math.pow(2, z() * 2.2), 520, .032, z.ara(-1, 1), 1.8);
      for (let t = .01, a = on * .16, say = 0; t < on - .16 && say < 26; t += a * z.ara(.5, 1.4), a = Math.max(a * .84, .022), say++) { const g = .25 + .6 * t / on; v.vur(t, g * z.ara(.6, 1.1), 1400, 0, n1, .3); for (let k = 0; k < 3; k++) v.vur(t + z() * .03, g * z.ara(.3, .8), 3000, n1, n2, 1.1); }
      v.vur(on, 1.7, 1200, 0, n1, .5); v.vur(on, 2, 2800, n1, n2, 3); for (let k = 0; k < 16; k++) v.vur(on + .012 + z.us(.24), z.ara(.25, .9), 2400, n1 + (z() * 6 | 0), n2, 1.4); v.vur(on + .01, .9, 9000, n2, v.n, 0); for (let k = 0; k < 10; k++) v.vur(on + .1 + z.us(.6), z.ara(.1, .4), 7000, n2 + (z() * 8 | 0), v.n, 0);
      v.vurus({ t: on, f0: 170, f1: 44, tau: .1, son: .5, g: .5, sur: 4.5 }); v.gur({ t: on, gir: .001, dur: .05, son: .14, f0: 1500, f1: 800, q: .5, g: 2.2 }); v.gur({ t: on, gir: .02, dur: .25, son: .6, f0: 520, f1: 200, q: .6, g: 1.7, pembe: true, titre: [7, .55] }); v.gur({ t: on + .05, gir: .1, dur: .3, son: .6, f0: 1900, f1: 900, q: .6, g: .9, tane: 1200, tane1: 700 }); v.gur({ gir: on * .94, dur: .01, son: .02, tip: 'bp', f0: 300, f1: 900, q: 1, us: 2, g: .7, pembe: true }); v.temas(.6, 3.2, 1500, .5); return on + 4.2; },
    titre(v, b) { TARIF.tas.titre(v, b); },
  };
  TARIF.aygel = { darbe(v, b, s, z, o) { // Ay yaklaşırken: sessizliğin içinde yükselen inilti, kopuştan hemen önce kesilir (nefes)
      const Us = sinir(o?.sure || 9.4, 2, 12); [[1, 0, .26], [1.5, -.5, .24], [2.01, .5, .24], [3.02, 0, .2], [4.24, .2, .12]].forEach(([k, p, g], i) => v.ton({ sure: Us, hs: 6, g, pan: p, titrek: 1.7 + i * .6, f: (u) => 58 * k * Math.pow(2, 1.05 * u * u), a: (u) => .05 + .95 * Math.pow(yumusak(0, .98, u), 2.4) * (1 - yumusak(.975, 1, u)), w: (h, f) => Math.pow(h, -.9) / (1 + f / 1600) })); v.gur({ gir: Us * .94, dur: .02, son: .03, f0: 300, f1: 1500, q: 1.4, us: 2, g: .8, pembe: true }); return Us + .1; }, kirik(v, b, s, z, o) { return TARIF.aygel.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.tas.titre(v, b); } };
  TARIF.aynehir = { darbe(v, b, s, z, o) { // Ay'ın parçaları halka olurken: kesintisiz kaya ırmağı, kararmaya doğru kabarır
      const U = sinir(o?.sure || 4.6, 1.5, 9); kirik(v, b, z, 1, { adet: 30, fA: 240, fU: 2100, oran: [1.55, 2.6], Q: 30, g: 1.05, dusus: U * .42, aralik: [.05, .17], enCok: 9, sek: .74, fc: 4200, cat: .5, kipSay: 2 }); v.temas(.6, 3, 1700, .5); v.gur({ gir: U * .72, dur: U * .24, son: .12, f0: 420, f1: 1300, q: .5, g: .5, pembe: true, titre: [3.1, .5] }); v.gur({ gir: U * .72, dur: U * .24, son: .12, f0: 1700, f1: 3200, q: .55, g: .2, tane: 900, tane1: 3000, titre: [2.3, .4] }); return U + .3; }, kirik(v, b, s, z, o) { return TARIF.aynehir.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.tas.titre(v, b); } };
  TARIF.son = { darbe(v, b, s, z, o) { // son ışık da içeri çekilir: tersine kabaran soluk, tek tok kapanış (tam o.sure anında, ekran kararırken), sonra hiçbir şey
      const Us = sinir(o?.sure || 1.2, .5, 4); v.ton({ sure: Us, hs: 8, g: .4, f: (u) => 330 * Math.pow(2, -2.3 * u * u), a: (u) => u * u * u * (1 - yumusak(.97, 1, u)), w: (h) => 1 / h }); v.gur({ t: Us * .3, gir: Us * .68, dur: .01, son: .008, f0: 2600, f1: 260, q: 1.1, us: 1.6, g: 1.1 }); v.vurus({ t: Us, f0: 170, f1: 44, tau: .035, son: .062, g: 1, sur: 3.4 }); v.vurus({ t: Us, f0: 460, f1: 150, tau: .018, son: .03, g: .4, sur: 2.6 }); v.gur({ t: Us, gir: .0006, son: .026, f0: 1000, f1: 340, q: .5, g: 1.3, pembe: true }); return Us + .5; }, kirik(v, b, s, z, o) { return TARIF.son.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.tas.titre(v, b); } };
  // --- büyük lokmalar: her biri tek ses, o.sure kadar sürer ---
  TARIF.catlak = { // mermer çatlağı: kuru, kısa, 700-3500 Hz
    darbe(v, b, s, z) { const k = Math.pow(.6 / b, .3); for (let i = 0; i < 12; i++) v.kip(520 * k * Math.pow(7, (i + z() * .8) / 12), 26, .34 / (1 + i * .06), z.ara(-.5, .5), .5); let t = .001; for (let i = 0; i < 5; i++) { v.vur(t, i === 4 ? 1.7 : z.ara(.3, .8), 9000, 0, v.n, i === 4 ? 2.4 : 1.2); t += .011 * Math.pow(.7, i) * z.ara(.8, 1.3); } for (let i = 0; i < 6; i++) v.vur(t + z.us(.05), z.ara(.08, .3), 5000, z() * 6 | 0, v.n, 1); v.temas(.7, 1.6, 2300, .6); v.gur({ t: t - .004, gir: .0006, son: .02, f0: 1500 * k, q: .6, g: 1.1 }); v.vurus({ t: t - .004, f0: 190 * k, f1: 92 * k, tau: .02, son: .035, g: .4 }); return .7; },
    kirik(v, b, s, z) { return TARIF.catlak.darbe(v, b, s, z); }, titre(v, b) { TARIF.tas.titre(v, b); } };
  // sürtünen çelik: yapış-kay kaynağı (iki uyumsuz testere + gürültü) gövde kiplerini öttürür; perde ve genlik düzensiz gezer
  surt = (v, z, { t, D: Us, f, a, a0, b0, g = 1, oran = 1.414 }) => { const X = v.xb = v.xb || new Float32Array(BLOK), g1 = new D.Gezgin(11, z() * 1e9), g2 = new D.Gezgin(5, z() * 1e9); let p = 0, q = 0, lp = 0, e0 = 0, kur_ = false; v.uret = (o, ts, n) => { const u = (ts - t) / Us; if (u < 0 || u >= 1) { o.uyar = 0; return; } if (!kur_) { kur_ = true; for (let m = a0; m < b0; m++) o.xg[m] = (1 - o.q[m]) * (1 + 5 * o.f[m] / (500 + o.f[m])) * 26; } o.uyar = 1; const fr = f(u) * (1 + .035 * g1.ileri()) / fs, e1 = a(u) * g * (.72 + .42 * g2.ileri()); let gi = gurBas(); for (let i = 0; i < n; i++) { p += fr; if (p >= 1) p -= 1; q += fr * oran; if (q >= 1) q -= 1; const x = (p < .88 ? p * 1.136 - .5 : (1 - p) * 8.33 - .5) + .6 * (q < .88 ? q * 1.136 - .5 : (1 - q) * 8.33 - .5) + GUR[gi++ & 65535] * .22; lp += (x - lp) * .5; X[i] = lp * (e0 + (e1 - e0) * i / n); } e0 = e1; }; };
  const buruk = (v, z, D, n0, n1, N, fc, cat) => { for (let i = 0; i < N; i++) { const u = (i + z() * .8) / N; v.vur(.03 + D * u, z.ara(.25, .6) * (.55 + .9 * Math.sin(Math.PI * Math.min(1, u * .8 + .12))), fc * z.ara(.7, 1.3), n0 + (z() * (n1 - n0) * .5 | 0), n1, cat); } };
  TARIF.tramvay = { // vagon burulur: çelik gövde iner çıkar inler, camlar yağmur gibi boşalır
    kirik(v, b, s, z, o) {
      const D = sinir(o?.sure || 1.8, .9, 3.2); govde(v, 'sac', 3.6, z, { g: .26, Qk: .55 }); const n1 = v.n; v.vur(.001, 1.5, 7000, 0, n1, 2.4); buruk(v, z, D * .9, 0, n1, 11, 5200, 1.2); v.vur(D * .52, 1.3, 7000, 0, n1, 2);
      const eg = (u) => 1 + .75 * yumusak(0, .28, u) - .45 * yumusak(.3, .48, u) + .5 * yumusak(.5, .68, u) - 1.15 * yumusak(.72, 1, u), nf = (u) => yumusak(0, .06, u) * (.12 + .88 * Math.sin(Math.PI * (u * 2.1 + .2)) ** 2) * (1 - yumusak(.82, 1, u));
      const jt = new Dg(13, z() * 1e9); surt(v, z, { t: .05, D, f: (u) => 98 * eg(u), a: nf, a0: 0, b0: n1, g: .11 });
      v.ton({ t: .05, sure: D, hs: 12, g: .29, pan: -.2, titrek: 17, f: (u) => 196 * eg(u) * (1 + .03 * jt.ileri()), a: nf, w: form([[620, 160, 1], [1500, 260, .85], [2900, 450, .35]]) }); v.ton({ t: .1, sure: D * .92, hs: 10, g: .19, pan: .3, titrek: 23, f: (u) => 277 * eg(u * .95) * (1 + .03 * jt.ileri()), a: nf, w: form([[840, 170, 1], [2050, 320, .7]]) });
      kirik(v, 2.4, z, s, { adet: 15, fA: 2600, fU: 9500, oran: [1.73, 2.6], Q: 620, g: .13, dusus: .12 + D * .42, aralik: [.04, .14], enCok: 6, sek: .6, cat: .4, kipSay: 2 }); v.gur({ t: .02, gir: .0005, son: .03, tip: 'hp', f0: 2600, q: .7, g: .9 }); v.gur({ t: .04, gir: .02, dur: D * .5, son: .16, f0: 6800, f1: 5200, q: .8, g: .5, tane: 1500, tane1: 160 }); v.gur({ t: D * .5, gir: .001, son: .035, tip: 'hp', f0: 3000, q: .7, g: .6 });
      v.temas(.45, 2.4, 3300, .6); v.vurus({ f0: 150, f1: 60, tau: .035, son: .12, g: .5 }); v.vurus({ t: D * .52, f0: 130, f1: 54, tau: .035, son: .12, g: .4 }); return D + .7; },
    darbe(v, b, s, z) { return TARIF.sac.darbe(v, Math.min(b, 4), s, z); }, titre(v, b) { TARIF.celik.titre(v, b); } };
  TARIF.vapur = { // teknenin gövdesi inler, saçlar tek tek gümler, su boşluğa dolar
    kirik(v, b, s, z, o) {
      const D = sinir(o?.sure || 2.4, 1.2, 4); for (let i = 0; i < 22; i++) v.kip(74 * Math.pow(15, (i + z() * .7) / 22), i < 8 ? 60 : 95, .3 / (1 + i * .05), z.ara(-.7, .7), 1.6); const n1 = v.n; v.vur(.001, 1.6, 3800, 0, n1, 2.2); buruk(v, z, D * .92, 0, n1, 9, 3000, 1.1); v.vur(D * .6, 1.4, 3600, 0, n1, 2);
      const eg = (u) => 1 + .6 * yumusak(0, .35, u) - .42 * yumusak(.36, .55, u) + .35 * yumusak(.56, .72, u) - .95 * yumusak(.74, 1, u), nf = (u) => yumusak(0, .1, u) * (.06 + .94 * Math.sin(Math.PI * (u * 1.8 + .22)) ** 2) * (1 - yumusak(.84, 1, u));
      const jt = new Dg(9, z() * 1e9); surt(v, z, { t: .06, D: D + .3, f: (u) => 62 * eg(u), a: nf, a0: 0, b0: n1, g: .2, oran: 1.47 });
      v.ton({ t: .06, sure: D + .3, hs: 14, g: .24, pan: -.2, titrek: 9, f: (u) => 88 * eg(u) * (1 + .03 * jt.ileri()), a: nf, w: form([[300, 90, 1], [720, 170, .95], [1500, 300, .5]]) }); v.ton({ t: .14, sure: D + .2, hs: 12, g: .15, pan: .3, titrek: 12, f: (u) => 129 * eg(u * .96) * (1 + .03 * jt.ileri()), a: nf, w: form([[430, 110, 1], [980, 210, .8], [2100, 380, .3]]) });
      for (let i = 0; i < 26; i++) v.vur(D * Math.pow(z(), .8), z.ara(.1, .35), 9000, n1 - 6, n1, 2.4); // perçinler
      v.temas(.5, 2.2, 2600, .6); v.gur({ t: D * .12, gir: D * .5, dur: D * .3, son: .3, f0: 420, f1: 1100, q: .6, g: 1.1, pembe: true, titre: [3.1, .4, 1] }); v.gur({ t: D * .3, gir: D * .4, dur: D * .25, son: .35, f0: 2600, f1: 3800, q: .5, g: .28, tane: 1600, tane1: 500 }); kabarcik(v, z, 26, D * .55, D * .22, 2.6, .3);
      v.vurus({ f0: 130, f1: 48, tau: .05, son: .2, g: .55 }); v.vurus({ t: D * .6, f0: 120, f1: 46, tau: .05, son: .18, g: .45 }); return D + 1.1; },
    darbe(v, b, s, z) { return TARIF.sac.darbe(v, b, s, z); }, titre(v, b) { TARIF.celik.titre(v, b); } };
  TARIF.kule = { // irili ufaklı göçük: dört iri kopuş, aralarında ufak düşüşler, altta sıklaşan moloz; en sonda külah ve alem
    kirik(v, b, s, z, o) {
      const D = sinir(o?.sure || 3, 1.2, 5), G = 4, M_ = 9; for (let q = 0; q < G; q++) for (let i = 0; i < M_; i++) v.kip([210, 178, 150, 124][q] * [1, 1.44, 1.93, 2.6, 3.4, 4.7, 6.4, 9, 13][i] * z.ara(.94, 1.07), i < 4 ? 16 : 30, .42 * [.9, .9, .95, .95, .85, .7, .5, .34, .22][i], (q % 2 ? 1 : -1) * z.ara(.1, .5), .7); const n1 = v.n;
      v.gur({ t: .1, gir: D * .8, dur: D * .06, son: .3, f0: 420, f1: 900, q: .45, us: 1.2, g: .62, pembe: true, titre: [5, .5] }); v.gur({ t: .1, gir: D * .8, dur: D * .06, son: .35, f0: 1300, f1: 2100, q: .5, g: .42, tane: 700, tane1: 2600 }); /* altta büyüyen moloz ırmağı */ for (let k = 0; k < 10; k++) { const iri = k === 0 || k === 3 || k === 6 || k === 9, t = .002 + D * (Math.pow(k / 10.3, 1 / 1.35) + (k && !iri ? (z() - .5) * .05 : 0)), a = (k * 3 % 4) * M_, g = (iri ? 1 : .32) + .05 * k; if (iri) v.gur({ t: t + .02, gir: .03, dur: .07 + .012 * k, son: .1 + .012 * k, f0: 1500, f1: 700, q: .45, g: 1.25 + .09 * k, tane: 2600, tane1: 260, pan: (k % 2 ? 1 : -1) * .3 }); /* her iri kopuşun ardından taş boşalır */ v.vur(t, 1.5 * g, 3600, a, a + M_, 2.6); v.vur(t + z.ara(.012, .03), .8 * g, 2600, a, a + M_, 1.6); for (let j = 0; j < 4; j++) v.vur(t + .03 + z.us(.05), z.ara(.15, .5), 2200, a + 3, a + M_, 1.2); v.vurus({ t, f0: 165 - 6 * k, f1: 66 - 2 * k, tau: .025, son: .05 + .004 * k, g: .34, sur: 3 }); v.gur({ t: t + .015, gir: .004, son: .05, f0: 1300, f1: 700, q: .6, g: .75, tane: 900, tane1: 200 }); }
      const e = D * .97; v.vur(e, 2.6, 4200, 27, n1, 4); v.gur({ t: e, gir: .001, dur: .05, son: .16, f0: 1100, f1: 500, q: .45, g: 1.9 }); v.vur(e + .02, 1.2, 2600, 0, M_, 2); v.vurus({ t: e, f0: 150, f1: 42, tau: .05, son: .22, g: .7, sur: 3.4 }); const c = v.n; for (const [f, g] of [[610, .16], [1230, .13], [1990, .1], [2870, .06]]) v.kip(f, 420, g, .2, 1.5); v.vur(e + .16, .9, 7000, c, v.n, .4);
      kirik(v, 30, z, s, { adet: 10, fA: 260, fU: 1900, oran: [1.55, 2.6], Q: 26, g: .42, dusus: e + .5, aralik: [.08, .2], enCok: 6, sek: .66, fc: 3800, cat: .6, kipSay: 2 }); v.temas(.75, 2.8, 1700, .5); return e + 1.9; },
    darbe(v, b, s, z) { return TARIF.tas.darbe(v, b, s, z); }, titre(v, b) { TARIF.tas.titre(v, b); } };
  // --- dalga şehirden geçerken uyanan mahalleler: hepsi uzaktan, yankıyla duyulur (olayda lp ve gon verilir) ---
  TARIF.alarm = { // araba alarmı. kalip 0: kesik kesik yükselen ötüş, 1: iki perdeli, 2: aralıklı korna, 3: gezen siren
    darbe(v, b, s, z, o) {
      const K = (o?.kalip ?? z() * 4) | 0, Us = sinir(o?.sure || 3, .6, 6), c = (o?.perde || 1) * z.ara(.97, 1.03), son = (u) => yumusak(0, .02, u) * (1 - yumusak(.62, 1, u)), kes = (x, d) => { const q = x - Math.floor(x); return yumusak(0, .05, q) * (1 - yumusak(d - .07, d, q)); }, boru = form([[1450, 520, 1], [2900, 700, .7]]);
      if (K === 0) v.ton({ sure: Us, hs: 8, g: .42, f: (u) => { const q = u * Us * 3.1; return c * (690 + 880 * Math.pow(q - Math.floor(q), .8)); }, a: (u) => son(u) * kes(u * Us * 3.1, .9), w: boru });
      else if (K === 1) v.ton({ sure: Us, hs: 9, g: .36, f: (u) => c * (Math.floor(u * Us / .36) % 2 ? 622 : 831), a: (u) => son(u) * kes(u * Us / .36, .97), w: boru });
      else if (K === 2) for (const q of [1, 1.26]) v.ton({ sure: Us, hs: 14, g: .24, f: () => c * 409 * q, a: (u) => son(u) * kes(u * Us / .62, .56), w: form([[900, 500, .7], [2500, 700, 1]]) });
      else v.ton({ sure: Us, hs: 7, g: .36, f: (u) => c * (940 + 360 * Math.sin(TAU * u * Us * 1.15)), a: son, w: boru }); return Us + .1; },
    kirik(v, b, s, z, o) { return TARIF.alarm.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.celik.titre(v, b); } };
  TARIF.kopek = { // havlama: kısa, çatlak, sonu düşen; b büyüdükçe kalınlaşır
    darbe(v, b, s, z, o) { const N = o?.adet || 2 + (z() * 3 | 0), c = Math.pow(.5 / Math.max(b, .15), .4) * z.ara(.95, 1.06); let t = .004; for (let i = 0; i < N; i++) { const Us = .125 * Math.pow(c, -.5) * z.ara(.88, 1.15), k = c * z.ara(.95, 1.05); v.ton({ t, sure: Us, hs: 15, g: .55, titrek: 0, f: (u) => k * (290 + 330 * yumusak(0, .22, u) - 270 * yumusak(.32, 1, u)), a: (u) => yumusak(0, .07, u) * (1 - yumusak(.3, 1, u)), w: form([[640 * c, 190, 1], [1380 * c, 360, .85], [2700, 600, .3]]) }); v.gur({ t, gir: .005, dur: Us * .22, son: .022, f0: 1450 * c, q: .8, g: .7 }); t += Us + z.ara(.1, .19) + (z() < .3 ? .22 : 0); } return t + .25; },
    kirik(v, b, s, z, o) { return TARIF.kopek.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.kedi.titre(v, b); } };
  // --- son bardak: delik ilk yuttuğu bardağı geri verir. topla -> suzul -> konma; üçü de aynı kökte (ÇIN, uğultunun on altı katı: karar notasının iki oktav üstü)
  const CIN = 1248;
  // kırılmanın tersi: her kırık sönmek yerine kabarır, kopar gibi susar. Önce delikten hızla çıkıp sıklaşırlar (o.hizli sn), sonra ağır çekimde tek tük, kalın ve uzun; en sonda çatlaklar bir anda kapanır
  TARIF.cam.topla = (v, b, s, z, o) => {
    const U = sinir(o?.sure || .72, .3, 3), H = U > (o?.hizli ?? .58) + .2 ? o?.hizli ?? .58 : U, K = [], ekle = (t, f, tau, g, p) => { for (const [k, h] of [[1, 1], [1.73 * z.ara(.94, 1.06), .5]]) if (f * k < 15000) K.push({ t, t0: t - 4.5 * tau, r: Math.exp(1 / (tau * fs)), w: TAU * f * k / fs, gl: g * h * Math.cos((p + 1) * Math.PI / 4) * 1.4, gr: g * h * Math.sin((p + 1) * Math.PI / 4) * 1.4, re: .0111, im: 0, bit: false }); };
    for (let i = 0; i < 34; i++) { const q = Math.pow((i + z()) / 34, H < U ? .7 : .46), f = 2400 * Math.pow(4.6, z()); ekle((H < U ? .96 : .985) * H * q, f, z.ara(.012, .042) * Math.pow(2400 / f, .3), .13 * Math.pow(2400 / f, .3) * (.3 + .7 * q) * z.ara(.45, 1), (z() * 2 - 1) * (1 - .6 * q)); }
    if (H < U) { let t = H + .05; for (let i = 0; i < 10 && t < U - .12; i++) { const q = (t - H) / (U - H), f = 1500 * Math.pow(3.4, z()) * (1 + .25 * q); ekle(t, f, z.ara(.05, .11) * Math.pow(1500 / f, .3), .1 * z.ara(.5, 1), (z() * 2 - 1) * .5 * (1 - q)); t += z.ara(.05, .13) * (1.25 - .7 * q); } } for (let i = 0; i < 9; i++) { const f = 2100 * Math.pow(4.4, z()); ekle(U - .003 - .016 * z() * z(), f, z.ara(.012, .03), .11 * z.ara(.6, 1), (z() - .5) * .5); } // çatlak kapanır
    for (const k of K) { k.c = k.r * Math.cos(k.w); k.s = k.r * Math.sin(k.w); }
    v.uret = (o_, ts, n) => { const L = o_.L, R = o_.R; for (const k of K) { if (k.bit || ts + n / fs < k.t0) continue; let re = k.re, im = k.im; const c = k.c, sn = k.s, gl = k.gl, gr = k.gr, i0 = Math.max(0, Math.ceil((k.t0 - ts) * fs)); for (let i = i0; i < n; i++) { const d = ts + i / fs - k.t, a = d <= 0 ? 1 : 1 - d * 620; if (a <= 0) { k.bit = true; break; } const r2 = re * c - im * sn; im = re * sn + im * c; re = r2; const x = im * a; L[i] += x * gl; R[i] += x * gr; } k.re = re; k.im = im; } };
    v.gur({ gir: H * .97, dur: .003, son: .03, f0: 4200, f1: 7600, q: .7, g: .14, tane: 260, tane1: 2600 }); v.gur({ t: U - .06, gir: .057, dur: .001, son: .0015, tip: 'hp', f0: 3400, q: .7, g: .15 }); v.serbest = true; v.yasa = U; return U + .1; };
  // havada: parmakla ovulan cam kenarı gibi incecik; konmadan hemen önce susar ki değiş tek başına kalsın
  TARIF.cam.suzul = (v, b, s, z, o) => { const U = sinir(o?.sure || .92, .3, 3); for (const [k, g, p] of [[2, .042, -.15], [2.0011, .024, .2], [3.0, .011, .4], [4.64, .006, -.4]]) v.ton({ sure: U, hs: 1, g, pan: p, f: (u) => CIN * k * (1 - .022 * (1 - u) * (1 - u)) * (1 + .0021 * Math.sin(TAU * 5.3 * u * U)), a: (u) => yumusak(0, .55, u) * (1 - yumusak(.66, .95, u)), w: () => 1 }); v.serbest = true; return U + .02; };
  // "tınk": tek değiş. Camın iki ikiz kipi (ağır vuru), tabağın kısa porseleni, mermerin ufak toku; şıkırtı yok
  TARIF.cam.konma = (v, b, s, z) => { const kip = (f, tau, g, p) => v.kip(f, Math.PI * f * tau, g, p); [[1, .33, 1, -.12], [1.0015, .3, .28, .3], [2.32, .19, .46, .15], [2.3247, .17, .28, -.25], [4.25, .085, .19, .1], [6.63, .045, .08, -.1]].forEach(([k, tau, g, p]) => kip(CIN * k, tau, g * .36, p)); const c = v.n; for (const [f, tau, g] of [[655, .032, .32], [930, .036, .36], [1610, .026, .22], [2380, .02, .14]]) kip(f, tau, g * .6, 0); v.vur(.0005, 1, 5200, 0, v.n, 1); v.vur(.026, .1, 3600, 0, c, .3); v.temas(.05, .5, 4600, .7); v.vurus({ f0: 250, f1: 138, tau: .012, son: .024, gir: .0015, g: .2, sur: 1.6 }); v.serbest = true; return 3.4; };
  // deliğin kendi soluğu, boş masada tek başına; kapan: küçülürken önce gövdesi erir, geriye incecik üst sesi kalır, o da söner
  TARIF.incel = { darbe(v, b, s, z, o) { const U = o?.sure || 1, F = 78, k = !!o?.kapan; v.ton({ sure: U, hs: k ? 14 : 9, g: k ? .034 : .0075, f: k ? (u) => F * Math.pow(2, .55 * u * u) : (u) => F * (1 + .004 * Math.sin(TAU * 1.1 * u * U)), a: k ? (u) => yumusak(0, .2, u) * Math.pow(1 - u, 1.5) : (u) => yumusak(0, .1, u) * (.8 + .2 * Math.sin(TAU * .9 * u * U)), w: k ? (h, f, u) => Math.pow(h, -.6) * Math.pow(h / (h + 14 * u * u), 2) : (h) => Math.pow(h, -.75) }); if (k) v.gur({ t: .03, gir: .09, dur: .02, son: U * .16, f0: 420, f1: 3200, q: 1.8, g: .035, pembe: true }); v.serbest = true; return U + .02; }, kirik(v, b, s, z, o) { return TARIF.incel.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.kumas.titre(v, b); } };
  // serçe: birkaç kısa "cik"; her biri yükselip düşen ince ıslık
  TARIF.serce = { darbe(v, b, s, z, o) { const N = o?.adet || 2 + (z() * 6 | 0), c = z.ara(.88, 1.12); let t = .004; for (let i = 0; i < N; i++) { const U = z.ara(.045, .085), k = c * z.ara(.94, 1.07), y = z() < .6 ? 1 : -1; v.ton({ t, sure: U, hs: 2, g: .3 * z.ara(.6, 1), pan: 0, f: (u) => k * (4300 + y * 1100 * Math.cos(Math.PI * u * 1.25) + 500 * Math.sin(TAU * u * 1.6)), a: (u) => Math.pow(Math.sin(Math.PI * Math.pow(u, .7)), 1.2), w: (h) => h === 1 ? 1 : .14 }); t += U + (z() < .25 ? z.ara(.14, .3) : z.ara(.035, .1)); } return t + .1; }, kirik(v, b, s, z, o) { return TARIF.serce.darbe(v, b, s, z, o); }, titre(v, b) { TARIF.kumas.titre(v, b); } };
  function halatKip(v, b, z, g, tavan = 1.6) { const f0 = sinir(620 / b, 46, 420); for (let i = 1; i <= 14; i++) v.kip(f0 * i * Math.sqrt(1 + .0011 * i * i) * (1 + (z() - .5) * .006), 420 + 60 * i, g * Math.pow(i, -.45) * z.ara(.6, 1.2), (z() * 2 - 1) * .6, tavan); }
  function kabarcik(v, z, adet, t0, yay, T, g) { for (let i = 0; i < adet; i++) { const r = .0011 * T * Math.pow(6, z()), f = 3.26 / r, a = v.n; if (f > 7000) continue; v.kip(f, 34 + 9 * z(), g * Math.pow(r / .003 / T, .55), (z() * 2 - 1) * .6); if (v.n > a) { v.kay[a] = z.ara(.3, 2.4); v.vur(t0 + z.us(yay), z.ara(.4, 1), 9000, a, a + 1, 0); } } } // Minnaert: f = 3.26/r

  // --- yutulma: sarmal hızlanır, perde kızıla kayar, süzgeç kapanır, sonunda tok vuruş ---
  function yutul(v, ad, b, s, z) {
    const kipli = M[ad === 'kasik' || ad === 'halat' ? 'celik' : ad] ? (ad === 'kasik' || ad === 'halat' ? 'celik' : ad) : null, T = Math.pow(b / .1, .26), Du = sinir(.62 * T * z.ara(.84, 1.2), .4, 3.6), us = z.ara(.42, .7), ilk = z.ara(.94, 1.12), k = Math.pow(.1 / b, .22), son = Du * .9;
    if (kipli) { govde(v, kipli, b, z, { Qk: ({ cam: .35, seramik: .8, celik: .3, sac: .3 })[kipli] || 1.5, g: ({ cam: .3, seramik: .4, celik: .26, sac: .22, ahsap: .8, tas: .6 })[kipli], enCok: 9 }); v.temas(({ cam: .16, seramik: .25, ahsap: .5, tas: .5 })[kipli] || .14, 1.4, ({ cam: 6500, seramik: 4000, ahsap: 1900, tas: 1400 })[kipli] || 4200, .7);
      let u = .004, hz = 8.5 * Math.pow(k, .8); while (u < .93 && v.nk < 80) { v.vur(u * Du, (.3 + .7 * (1 - u)) * (.45 + .4 * s) * z.ara(.55, 1.1), 7000, 0, v.n); u += 1 / (hz * Math.pow(1.03 - u, -.95) * Du) * z.ara(.8, 1.2); } }
    else if (ad === 'su') { for (let i = 0; i < 34; i++) { const u = Math.pow(z(), .7), r = .0012 * Math.pow(b / .1, .3) * Math.pow(5, z()), a = v.n; v.kip(3.26 / r, 40, .36, z() * 2 - 1); if (v.n > a) { v.kay[a] = z.ara(.2, 1.4); v.vur(u * Du * .92, z.ara(.4, 1), 9000, a, a + 1, 0); } } }
    else if (ad === 'yaprak') v.gur({ gir: .04, dur: son * .7, son: .05, f0: 4600, f1: 900, q: .7, g: 1.5, tane: 700, tane1: 2600 });
    else v.gur({ gir: .04, dur: son * .7, son: .05, f0: 1100 * k, f1: 240 * k, q: .7, g: 1.3, pembe: true, titre: [10 * k, .8, 14 * k] });
    v.perde = (t) => .15 + ilk * Math.pow(Math.max(0, 1 - t / Du), us) + .05 * Math.max(0, 1 - t / Du) * Math.sin(TAU * v.yol);
    v.gur({ gir: Du * .5, dur: Du * .3, son: Du * .035, f0: 2600 * k, f1: 190 * k, q: 2.4, us: 2.2, g: 1.9, pembe: true }); // emilen hava
    v.gur({ gir: Du * .7, dur: Du * .14, son: Du * .03, f0: 860 * k, f1: 80 * k, q: 3.2, us: 1.8, g: 1.5, pembe: true });
    v.sar = { D: Du, f0: 15000, f1: 170, hz: 2.6 * Math.pow(k, .7) * z.ara(.8, 1.3), am: .55, pan: .55 }; v.zarf = (t) => t < Du * .93 ? 1 : 1 - yumusak(Du * .93, Du, t);
    const f0 = 118 * Math.pow(k, 1.1); return { sure: Du + .02, vurus: { t: Du * .92, f0, f1: f0 * .42, tau: .035 * T, son: .085 * Math.pow(T, 1.2), gir: .006, g: (.2 + .09 * s) * z.ara(.85, 1.1), sur: 2.2 } };
  }

  // --- sürekli direnç: her blokta küçük vuruşlar üretir ---
  function titreKur(v, ad, b, z) {
    v.surekli = true; const kipAd = { kasik: 'cam', halat: 'celik' }[ad] || ad; (TARIF[ad] || TARIF.tas).titre(v, b); const K = v.kural; v.kural = null;
    if (!K) { v.uret = sev; return; }
    if (K.tel) halatKip(v, b, z, .16); else if (M[kipAd]) govde(v, kipAd === 'celik' && b > .8 ? 'sac' : kipAd, b, z, { Qk: K.Qk, g: K.g });
    let sonra = 0, hiz = 0, f = 60, faz = 0, acik = 0, sayac = 0, lp = 0; const g1 = new D.Gezgin(K.inil ? .55 : .9, z() * 1e9), g2 = new D.Gezgin(2.3, z() * 1e9), g3 = new D.Gezgin(6, z() * 1e9), bk = Math.pow(.4 / Math.max(b, .1), .3);
    v.uret = (o, ts, n) => {
      sev(o, ts, n); const s = o.seviye, dt = n / fs; if (s < .004) { o.uyar = 0; return; }
      if (K.hz) { sonra -= dt; while (sonra <= 0) { const hz = K.hz[0] + (K.hz[1] - K.hz[0]) * s; o.vur(Math.max(0, sonra + dt) * z(), s * (.12 + .88 * z() * z()) * (.6 + .5 * g2.ileri(8)), K.fc[0] + (K.fc[1] - K.fc[0]) * s * z(), 0, o.n); sonra += z.ara(.55, 1.45) / hz; } }
      else if (K.gicir) { // yapış-kay: perdesi gezen dizi + ara ara lif
        sayac -= dt; if (sayac <= 0) { acik = acik ? 0 : 1; sayac = acik ? z.ara(.12, .5) : z.ara(.05, .35) * (1.3 - s); f = z.ara(26, 62) * bk * (1 + s * .9); } f *= 1 + g3.ileri() * .012 + dt * s * .5; sonra -= dt; if (acik) while (sonra <= 0) { o.vur(Math.max(0, sonra + dt), s * z.ara(.25, .5), 2600 + 2500 * s, 0, o.n, .5); sonra += z.ara(.9, 1.1) / f; } else sonra = 0;
        if (z() < dt * (2 + 16 * s * s)) o.vur(0, s * z.ara(.4, 1.2), 6000, z() * o.n * .5 | 0, o.n, 1.8);
      } else if (K.ov) { sonra -= dt; while (sonra <= 0) { o.vur(Math.max(0, sonra + dt) * z(), s * z() * z() * 1.1, 900 + 2200 * z(), z() * o.n * .6 | 0, o.n, z.ara(.3, 1)); sonra += z.us(1 / (10 + 46 * s)); } }
      else if (K.inil) { // gerilme iniltisi: yay gibi sürtünen dolgun testere -> perdesi kayan kipler
        const sz = Math.pow(1.5 / Math.max(b, .2), .28); f = (58 + 46 * s + 26 * g1.ileri()) * sz * (1 + .05 * g3.ileri(1.6)); const ac = sinir(.55 + .6 * g2.ileri(.5), 0, 1); hiz += (ac * s - hiz) * .06; const X = o.xb || (o.xb = new Float32Array(BLOK)); let gi = gurBas(); for (let i = 0; i < n; i++) { faz += f / fs; if (faz >= 1) faz -= 1; const x = (faz < .86 ? faz * 1.163 - .5 : (1 - faz) * 7.14 - .5) + GUR[gi++ & 65535] * .35; lp += (x - lp) * .35; X[i] = lp * hiz * .085; } o.uyar = 1; for (let m = 0; m < o.n; m++) o.xg[m] = (1 - o.q[m]) * (1 + 5 * o.f[m] / (500 + o.f[m])) * 26; o.hedefPerde = (1 + .34 * g1.ileri(0) + .1 * g3.ileri(0)) * (.82 + .36 * s); if (z() < dt * 1.3 * s) o.vur(0, s * z.ara(.04, .2), 5000);
      } else if (K.fokur) { sonra -= dt; while (sonra <= 0) { if (o.n < 40) { const r = .0014 * Math.pow(Math.max(b, .05) / .1, .3) * Math.pow(6, z()); o.kip(3.26 / r, 36, K.g * Math.pow(r / .004, .4), (z() * 2 - 1) * .5); } const a = z() * o.n | 0; o.kay[a] = 0; if (o.uyku[a]) o.vur(Math.max(0, sonra + dt) * z(), s * z.ara(.3, 1), 9000, a, a + 1, 0); sonra += z.us(1 / (9 + 40 * s)); } }
    };
    if (K.inil) v.perde = (t, o) => o.hedefPerde || 1;
  }
  function sev(o, ts, n) { const dt = n / fs; o.taze -= dt; if (o.taze <= 0) o.hedef = 0; o.seviye += (o.hedef - o.seviye) * (1 - Math.exp(-dt / (o.hedef > o.seviye ? .07 : .11))); if (o.hedef === 0 && o.seviye < .002) o.bitir = true; }

  // olayı sese çevir. Ölçülü düzeyler (çevrimdışı ölçümle ayarlandı).
  const DUZEY = {cam:{darbe:[1.289,1.528,2.017,1.526],kirik:[1.05,1.3,1.6,1.45],yutul:[2.669,1.564,1.6,1.349],titre:[2.055,1.555,1.284,0.683]},seramik:{darbe:[0.875,0.798,1.808,1.048],kirik:[1.995,0.727,2.898,1.507],yutul:[2.621,1.827,1.839,1.63],titre:[1.037,0.457,1.081,0.54]},ahsap:{darbe:[0.7,0.474,1.292,0.932],kirik:[1.187,0.703,2.01,1.491],yutul:[2.446,1.241,2.311,2.126],titre:[1.216,0.512,1.02,0.922]},tas:{darbe:[1.253,0.639,1.496,1.346],kirik:[1.257,1.031,1.622,1.488],yutul:[2.631,1.52,2.393,1.728],titre:[1.034,0.85,0.761,0.74]},celik:{darbe:[1.091,1.007,0.894,0.613],kirik:[1.487,0.683,0.924,0.734],yutul:[2.518,1.112,1.576,1.558],titre:[5.0,2.21,3.394,2.421]},sac:{darbe:[0.64,0.594,0.929,0.576],kirik:[1.487,0.683,0.924,0.734],yutul:[2.989,2.003,1.801,1.369],titre:[4.449,2.21,3.394,2.421]},halat:{darbe:[3.157,2.69,3.033,2.836],kirik:[.65,.6,.63,.66],yutul:[2.518,1.112,1.576,1.558],titre:[5.0,5.0,5.0,5.0]},kumas:{darbe:[3.192,3.839,4.013,4.299],kirik:[1.042,1.017,1.048,1.074],yutul:[2.753,3.054,3.289,2.819],titre:[1.46,1.755,2.149,2.819]},su:{darbe:[1.46,1.49,1.514,1.832],kirik:[2.161,2.724,2.62,4.164],yutul:[2.021,2.167,2.132,1.98],titre:[1.399,0.73,0.439,0.496]},yaprak:{darbe:[0.64,0.691,0.62,0.656],kirik:[1.02,0.776,1.584,1.16],yutul:[0.603,0.638,0.576,0.484],titre:[0.679,0.679,0.679,0.679]},toprak:{darbe:[1.282,1.282,1.282,1.282],kirik:[1.181,1.846,2.087,2.179],yutul:[2.753,3.054,3.289,2.819],titre:[1.156,1.156,1.156,1.156]},kasik:{darbe:[1.757,1.757,1.757,1.757],kirik:[2.343,2.343,2.343,2.343],yutul:[2.518,1.112,1.576,1.558],titre:[2.055,1.555,1.284,0.683]},canli:{darbe:[3.192,3.839,4.013,4.299],kirik:[5.0,5.0,5.0,5.0],yutul:[2.753,3.054,3.289,2.819],titre:[1.46,1.755,2.149,2.819]}};
  Object.assign(DUZEY.cam, { konma: [1, 1, 1, 1], topla: [1, 1, 1, 1], suzul: [1, 1, 1, 1] }); Object.assign(DUZEY, {bina: {kirik: [0.754, 0.754, 0.766, 0.865]}, kopru: {kirik: [.36, .36, .36, .36]}, kedi: {darbe: [0.887, 0.887, 0.887, 0.887], titre: [1.305, 1.305, 1.305, 1.305]}, guvercin: {darbe: [2.228, 2.228, 2.228, 2.228]}, marti: {darbe: [0.687, 0.687, 0.687, 0.687]}, duduk: {darbe: [0.813, 0.813, 0.813, 0.813]}, korna: {darbe: [0.635, 0.635, 0.635, 0.635]}, can: {darbe: [0.575, 0.575, 0.575, 0.575]}, ayyuzu: {kirik: [1, 1, 1, 1], darbe: [1.2, 1.2, 1.2, 1.2]}, aygel: {darbe: [.5, .5, .5, .5]}, son: {darbe: [.75, .75, .75, .75]}}); DUZEY.bina.darbe = DUZEY.tas.darbe; DUZEY.bina.titre = DUZEY.tas.titre; DUZEY.kopru.titre = DUZEY.celik.titre; for (const a of ['tramvay', 'vapur']) DUZEY[a] = { kirik: [.5, .5, .5, .5], darbe: DUZEY.sac.darbe, titre: DUZEY.celik.titre }; DUZEY.kule = { kirik: [.72, .72, .72, .72], darbe: DUZEY.tas.darbe, titre: DUZEY.tas.titre }; DUZEY.catlak = { darbe: [.7, .7, .7, .7], titre: DUZEY.tas.titre }; DUZEY.alarm = { darbe: [1, 1, 1, 1] }; DUZEY.kopek = { darbe: [1, 1, 1, 1] }; DUZEY.aynehir = { darbe: [1, 1, 1, 1] }; DUZEY.serce = { darbe: [1, 1, 1, 1] };
  function kur(v, o, tohum) {
    const ad = AD[o.tur] === 'tas' && o.tip === 'kirik' && o.boy > 5 ? 'bina' : AD[o.tur] || 'tas', b0 = sinir(+o.boy || .1, .02, 4000), s = sinir(o.siddet ?? .7, 0, 1), z = zar(tohum), b = /yaprak|ahsap|kumas|toprak|seramik|cam/.test(ad) ? Math.min(b0, 12) : b0, tip = o.tip === 'kir' ? 'kirik' : TARIF[ad][o.tip] || o.tip === 'yutul' ? o.tip : 'darbe'; v.sifir(); v.bitir = false; v.vurusK = null; v.hedefPerde = 0;
    if (tip === 'titre') { titreKur(v, ad, b, z); v.sure = 1e9; } else if (tip === 'yutul') { const r = yutul(v, ad, b, s, z); v.vurusK = { alt: true, faz: 0, ...r.vurus }; if (o.k != null && o.k < .6) v.vurusK.g *= .25 + o.k; // küçük lokma göğse vurmaz
       v.sure = r.sure + r.vurus.son * 6.5 + .05; } else v.sure = TARIF[ad][tip](v, b, s, z, o);
    const dz = !o.duzeysiz && (DUZEY[ad] || {})[tip], x = sinir(Math.log10(b) + 1, 0, 2.999), xi = x | 0; v.kazanc = (dz ? dz[xi] + (dz[xi + 1] - dz[xi]) * (x - xi) : 1) * (tip === 'titre' ? 1 : .35 + .65 * s); v.tur = ad; v.tip = tip; v.boy = b; return v;
  }
  return { Ses, kur, DUZEY, M, AD };
}
