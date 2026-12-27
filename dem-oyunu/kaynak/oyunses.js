/* Oyunun ses katmanı. Bütün sesler hesaplanır, dosya yok.
   Kullanım:  const ses = oyunSesKur({ ac, cikis })
   Tek atımlık sesler önceden (ayrı iş parçacığında) örneğe yazılır; çalarken
   ses başına yalnız kaynak + kazanç + yön düğümü açılır ve bitince sökülür. */

const sinir = (x, a = 0, b = 1) => { x = +x; return x > a ? (x < b ? x : b) : a }

/* ---------- Atölye: kendi kendine yeter, toString() ile işçiye taşınır ---------- */
function atolye(yolla) {
  const FS = 32000, TAU = Math.PI * 2, { sin, cos, exp, min, max, abs, pow, sqrt, tanh, PI } = Math
  let z = 90210
  const r = () => { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; return (z >>> 0) / 4294967296 }
  const ara = (a, b) => a + (b - a) * r()
  const yum = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const vur = (giris, omur) => t => min(1, t / giris) * exp(-t / omur)
  const koma = k => pow(2, k / 53)

  // fr(t): perde, zr(t): zarf, k: doğuşkan güçleri
  function ton(a, t, d, fr, zr, k = [1]) {
    const b = (t * FS) | 0, n = min(a.length - b, (d * FS) | 0)
    let faz = 0, f = 0, e0 = zr(0), e1 = e0
    for (let i = 0; i < n; i++) {
      if (!(i & 7)) { const x = i / FS; f = fr(x) * TAU / FS; e0 = zr(x); e1 = zr(x + 8 / FS) }
      faz += f
      let s = 0
      for (let j = 0; j < k.length; j++) if (k[j]) s += k[j] * sin(faz * (j + 1))
      a[b + i] += s * (e0 + (e1 - e0) * (i & 7) / 8) * min(1, (n - i) / 90)
    }
  }
  // süzülmüş gürültü. tip 0 alçak, 1 bant, 2 yüksek geçiren
  function hisir(a, t, d, fr, q, zr, tip = 1) {
    const b = (t * FS) | 0, n = min(a.length - b, (d * FS) | 0)
    let x1 = 0, x2 = 0, g = 0, h = 0, k = 1 / q, e0 = 0, e1 = 0
    for (let i = 0; i < n; i++) {
      if (!(i & 7)) {
        const x = i / FS
        g = Math.tan(PI * min(.45, max(.0005, fr(x) / FS))); h = 1 / (1 + g * (g + k)); e0 = zr(x); e1 = zr(x + 8 / FS)
      }
      const v = r() * 2 - 1, v3 = v - x2, y1 = h * (x1 + g * v3), y2 = x2 + g * y1
      x1 = 2 * y1 - x1; x2 = 2 * y2 - x2
      a[b + i] += (tip === 1 ? y1 * k : tip ? v - k * y1 - y2 : y2) * (e0 + (e1 - e0) * (i & 7) / 8) * min(1, (n - i) / 90)
    }
  }
  const cinla = (a, t, f, g, omur, giris = .0008) => { if (f < FS * .45) ton(a, t, omur * 7, () => f, x => g * min(1, x / giris) * exp(-x / omur)) }
  // Karplus telleri: ud, bağlama, kanun
  function tel(a, t, f, g, { konum = .15, koyu = .4, t60 = 2, parlak = 5000, gur = .25, d = 3 } = {}) {
    const b = (t * FS) | 0, n = min(a.length - b, (d * FS) | 0), N = FS / f - koyu, L = Math.ceil(N) + 2, w = new Float32Array(L)
    const per = Math.floor(FS / f), ks = max(2, Math.round(per * konum)), k = 1 - exp(-TAU * parlak / FS), rho = pow(.001, 1 / (f * t60))
    const dar = new Float32Array(per); let lp = 0, ort = 0
    for (let i = 0; i < per; i++) { lp += ((i === 1 ? 1 : 0) - (i === 1 + ks ? 1 : 0) + (r() - .5) * gur * (1 - i / per) - lp) * k; dar[i] = lp; ort += lp }
    let en = 0; ort /= per
    for (let i = 0; i < per; i++) { dar[i] -= ort; en = max(en, abs(dar[i])) }
    let p = 0, x1 = 0
    const tam = Math.floor(N), kes = N - tam
    for (let i = 0; i < n; i++) {
      const u = w[(p - tam + 2 * L) % L], v = w[(p - tam - 1 + 2 * L) % L], y = u + (v - u) * kes
      const s = (i < per ? dar[i] / en : 0) + rho * ((1 - koyu) * y + koyu * x1)
      x1 = y; w[p] = s; p = (p + 1) % L
      a[b + i] += s * g * min(1, (n - i) / 900)
    }
  }
  const govde = (a, kip) => { // çalgı teknesi: birkaç sabit rezonans
    const c = Float32Array.from(a)
    for (const [f, q, g] of kip) {
      const w = TAU * f / FS, al = sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * cos(w) / a0, a2 = (1 - al) / a0
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0
      for (let i = 0; i < c.length; i++) { const x = c[i], y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] += y * g }
    }
  }
  function bitir(a, duzey, sur = 0, dongu = false) {
    // doğru akımı at, istenirse ısıt, en gür 40 ms'yi duzey'e getir (tepe .94'ü geçmez)
    let x = 0, tepe = 1e-6, en = 1e-9, e = 0; const W = 1280
    if (!dongu) for (let i = 0; i < a.length; i++) { x += .0035 * (a[i] - x); a[i] -= x }
    if (sur) { let p = 1e-6; for (const v of a) p = max(p, abs(v)); for (let i = 0; i < a.length; i++) a[i] = tanh(a[i] / p * sur) }
    for (let i = 0; i < a.length; i++) { tepe = max(tepe, abs(a[i])); e += a[i] * a[i]; if (i >= W) e -= a[i - W] * a[i - W]; en = max(en, e) }
    const g = min(.94 / tepe, duzey / sqrt(en / min(W, a.length)))
    for (let i = 0; i < a.length; i++) a[i] *= g * (dongu ? 1 : min(1, (a.length - 1 - i) / 160))
    return a
  }
  const kirinti = (a, t0, d, n, g, f0, f1, us = 2) => { for (let i = 0; i < n; i++) { const p = pow(r(), us), t = t0 + p * d, v = g * (1.1 - p) * ara(.2, 1), f = ara(f0, f1); hisir(a, t, .03, () => f * 2.4, .8, vur(.0006, ara(.004, .012)).bind(0) , 1); cinla(a, t, f, v * .5, ara(.006, .02)); const b = (t * FS) | 0; for (let j = 0; j < 40 && b + j < a.length; j++) a[b + j] += (r() - .5) * v * (1 - j / 40) } }

  const HICAZ = [0, 5, 17, 22, 31, 35, 44]
  const T = {
    /* --- yutma --- */
    hop: [.2, (a, c) => { const f = [235, 262, 214][c]
      ton(a, 0, .17, t => f * (1 + 1.9 * (1 - exp(-t / .03))), vur(.0025, .034), [1, .28, .08])
      ton(a, 0, .16, t => 78 + 130 * exp(-t / .016), vur(.0015, .036), [1, .3])
      hisir(a, 0, .03, () => 1500, .9, vur(.0008, .005)); return .32 }, 3],
    hopBuyuk: [.62, a => {
      ton(a, 0, .3, t => 74 + 330 * exp(-t / .034), vur(.002, .085), [1, .45, .2, .08])
      ton(a, .1, .3, t => 105 + 190 * yum(0, .13, t), t => .5 * yum(0, .03, t) * exp(-t / .06), [1, .35, .1])
      ton(a, 0, .6, t => 49 + 60 * exp(-t / .05), vur(.004, .15), [1, .5, .22])
      hisir(a, 0, .22, t => 300 + 1900 * exp(-t / .03), .8, t => .7 * vur(.001, .035)(t)); return .36 }],
    cam: [.24, (a, c) => { const f = [2350, 2790][c]; for (const [k, g, o] of [[1, .6, .05], [1.48, .4, .035], [2.31, .34, .022], [3.7, .2, .012]]) { cinla(a, 0, f * k, g, o); cinla(a, .021, f * k * 1.03, g * .4, o * .6) } hisir(a, 0, .05, () => 6500, .7, vur(.0005, .007)); return .16 }, 2],
    ahsap: [.16, (a, c) => { const f = [420, 505][c]; cinla(a, 0, f, .9, .017); cinla(a, 0, f * 2.7, .5, .009); cinla(a, .012, f * 1.6, .4, .012); hisir(a, 0, .03, () => 2300, .7, vur(.0005, .005)); return .2 }, 2],
    tas: [.2, (a, c) => { kirinti(a, 0, .1, 12, .8, 260 + 90 * c, 1200); hisir(a, 0, .12, () => 620, .7, vur(.001, .025)); return .2 }, 2],
    metal: [.32, (a, c) => { const f = [610, 735][c]; for (const [k, g, o] of [[1, .6, .05], [1.68, .5, .06], [2.77, .4, .045], [4.29, .3, .03], [6.3, .2, .02]]) cinla(a, 0, f * k, g, o); hisir(a, 0, .03, () => 4200, .8, vur(.0005, .006)); return .15 }, 2],
    su: [.26, a => { for (let i = 0; i < 11; i++) { const f = ara(380, 1500), t = i ? r() * .13 : 0; ton(a, t, .07, x => f * (1 + 7 * x), vur(.002, .014), [1]) } hisir(a, 0, .2, t => 2600 - 7000 * t, .7, t => .5 * vur(.012, .04)(t)); return .18 }],
    yumusak: [.18, a => { hisir(a, 0, .17, t => 1900 * exp(-t / .07) + 300, .7, vur(.006, .035)); return .17 }],
    parlak: [.62, a => { // la (880): kanun teli + ince cam
      tel(a, 0, 880, .8, { konum: .1, koyu: .22, t60: .75, parlak: 8000, gur: .1, d: .6 }); tel(a, 0, 882.4, .45, { konum: .13, koyu: .25, t60: .6, parlak: 6000, gur: .1, d: .6 })
      cinla(a, 0, 1760, .34, .1, .002); cinla(a, 0, 880, .5, .13, .002); cinla(a, 0, 3524, .12, .05, .001); return .26 }],
    parlakPes: [.9, a => { tel(a, 0, 440, .8, { konum: .12, koyu: .2, t60: 1, parlak: 5200, gur: .1, d: .88 }); tel(a, 0, 441.4, .45, { konum: .15, koyu: .24, t60: .8, parlak: 4200, gur: .1, d: .88 })
      cinla(a, 0, 440, .5, .12, .002); cinla(a, 0, 880, .3, .12, .002); cinla(a, 0, 1762, .2, .07, .001); return .26 }],
    /* --- firlatma --- */
    plazma: [.95, a => {
      hisir(a, 0, .9, t => 380 + 5200 * exp(-t / .1), 1.1, t => min(1, t / .004) * (exp(-t / .07) + .3 * exp(-t / .24)))
      hisir(a, .015, .8, t => 1500 + 5000 * yum(0, .5, t), 1.6, t => .34 * yum(0, .05, t) * exp(-t / .17))
      let fz = 0; ton(a, 0, .5, t => { fz = 1 + .3 * sin(TAU * 67 * t); return (130 + 1300 * exp(-t / .045)) * fz }, t => .7 * min(1, t / .002) * exp(-t / .075), [1, .5, .33, .2, .12]); return .33 }],
    basvur: [.6, a => { ton(a, 0, .58, t => 47 + 125 * exp(-t / .028), vur(.0025, .13), [1, .42, .22, .1]); hisir(a, 0, .04, () => 900, .8, t => .5 * vur(.0006, .008)(t)); return .42 }, 1, 1.6],
    derin: [2.3, a => { ton(a, 0, 2.2, t => 41 + 84 * exp(-t / .075) + 5 * exp(-t / .5), t => min(1, t / .004) * (.6 * exp(-t / .16) + .62 * exp(-t / .62)), [1, .55, .34, .2, .11, .06]); hisir(a, 0, 1.2, t => 90 + 700 * exp(-t / .12), .7, t => .5 * vur(.002, .22)(t), 0); return .46 }, 1, 1.9],
    /* --- kirma --- */
    catlak: [.6, (a, c) => { kirinti(a, 0, .3, 30, 1, 420 + 120 * c, 2100, 2.4); hisir(a, 0, .1, () => 1700, .6, vur(.0004, .012)); hisir(a, .004, .5, t => 900 * exp(-t / .2) + 200, .8, t => .5 * vur(.003, .09)(t)); ton(a, 0, .3, t => 140 + 260 * exp(-t / .02), t => .8 * vur(.001, .04)(t), [1, .4]); return .3 }, 2],
    kirik: [1.7, (a, c) => {
      hisir(a, 0, 1.5, t => 240 + 2600 * exp(-t / .1), .6, t => min(1, t / .002) * (exp(-t / .05) + .55 * exp(-t / .3)), 0)
      kirinti(a, .01, 1.15, 90, .75, 190 + 60 * c, 1500, 2.1); ton(a, 0, .7, t => 62 + 150 * exp(-t / .05), t => 1.1 * vur(.002, .14)(t), [1, .5, .25])
      for (let i = 0; i < 16; i++) cinla(a, .05 + pow(r(), 1.5) * .8, ara(1500, 5200), ara(.05, .2), ara(.02, .07)); return .34 }, 2, 1.4],
    /* --- can --- */
    kalp: [.5, a => { const v = (t, f, g) => { ton(a, t, .24, x => f + 46 * exp(-x / .02), x => g * vur(.006, .055)(x), [1, .6, .32, .14]); hisir(a, t, .05, () => 320, .8, x => .35 * g * vur(.002, .012)(x)) }; v(0, 52, 1); v(.19, 61, .66); return .4 }, 1, 1.5],
    tane: [.07, (a, c) => { const f = [1450, 2100, 3050][c]; cinla(a, 0, f, .6, .008); cinla(a, .009, f * 1.4, .35, .005); hisir(a, 0, .02, () => 5000, .7, vur(.0004, .003)); return .12 }, 3],
    /* --- zaman --- */
    geriEm: [.75, a => { hisir(a, 0, .74, t => 260 + 5200 * pow(t / .74, 3), 1.2, t => pow(t / .74, 2.6)); ton(a, 0, .74, t => 70 * pow(9, pow(t / .74, 1.7)), t => .7 * pow(t / .74, 2.2), [1, .5, .3, .2]); return .3 }],
    simdi: [1.5, a => { tel(a, 0, 293.66, .8, { t60: 1.6, d: 1.4, parlak: 7000 }); tel(a, 0, 587.33, .6, { t60: 1.3, d: 1.4, parlak: 8000, konum: .1 }); for (const [k, g] of [[1, .4], [2, .55], [3, .5], [4, .42], [6, .24], [8, .16]]) cinla(a, 0, 293.66 * k, g, .32 / sqrt(k)); ton(a, 0, .4, t => 73.4 + 120 * exp(-t / .02), t => .8 * vur(.0015, .08)(t), [1, .4, .2]); hisir(a, 0, .07, () => 3800, .7, vur(.0004, .007)); return .36 }],
    emil: [.5, a => { hisir(a, 0, .47, t => 240 + 7000 * pow(t / .47, 2.4), 1.3, t => pow(t / .47, 1.6) * (1 - yum(.4, .47, t))); ton(a, 0, .47, t => 58 * pow(14, pow(t / .47, 1.6)), t => .55 * pow(t / .47, 1.4) * (1 - yum(.41, .47, t)), [1, .5, .3, .18]); return .3 }],
    akor: [4, a => { // re: karar, beşli, sekizli, hicaz üçlüsü; iki kanalda ayrı sallanır
      const L = a.length / 2, f0 = 73.416
      for (let c = 0; c < 2; c++) { const b = a.subarray(c * L, (c + 1) * L); for (const [k, g] of [[1, .7], [koma(31), .5], [2, .85], [2 * koma(17), .5], [2 * koma(31), .65], [4, .62], [4 * koma(17), .34], [4 * koma(31), .42], [8, .34], [8 * koma(31), .16]]) for (const s of [-1, 1]) { const f = f0 * k * (1 + s * (c ? .0021 : .0034)); ton(b, 0, 3.95, () => f, t => g * .5 * min(1, t / .006) * (.45 * exp(-t / .28) + .7 * exp(-t / 1.15)), [1, .75 * exp(-f / 1300), .6 * exp(-f / 1100), .45 * exp(-f / 900), .34 * exp(-f / 800), .26 * exp(-f / 700)]) } hisir(b, 0, 1.6, t => 500 + 5500 * exp(-t / .16), .6, t => 1.4 * min(1, t / .002) * (exp(-t / .06) + .22 * exp(-t / .4)), 0) }
      return .36 }, 1, 1.5, 2],
    zerre: [1.7, a => { for (let i = 0; i < 26; i++) { const p = i / 26, k = HICAZ[i * 3 % 7] + 53 * (i % 3); cinla(a, p * p * 1.1 + r() * .02, 587.33 * koma(k), .5 * (1 - p * .7), .07) } hisir(a, 0, 1.4, () => 6500, .8, t => .12 * vur(.02, .3)(t)); return .15 }],
    birles: [3.4, a => { // iki nota (yarım sesin iki yanı) tek kararda buluşur
      const L = a.length / 2, f0 = 293.66, bul = .62
      for (let c = 0; c < 2; c++) { const b = a.subarray(c * L, (c + 1) * L)
        for (const y of [-1, 1]) { const pay = (y < 0) === !c ? 1 : .3, kay = y < 0 ? -31 : 35; ton(b, 0, bul + .02, t => f0 * koma(kay * (1 - pow(t / bul, 2.2))) * (1 + .006 * sin(TAU * 6 * t) * (1 - t / bul)), t => pay * .55 * yum(0, .05, t) * (.55 + .45 * t / bul), [1, .5, .34, .18, .1]) }
        ton(b, bul, 2.7, () => f0 * (c ? 1.0016 : .9984), t => 1.25 * min(1, t / .004) * (.5 * exp(-t / .16) + .6 * exp(-t / .75)), [1, .7, .55, .38, .26, .17, .1]); ton(b, bul, 2.7, () => f0 / 2, t => .8 * vur(.005, .7)(t), [1, .5, .3]); ton(b, bul, 2.4, () => f0 * koma(31) * (c ? .999 : 1.001), t => .4 * vur(.04, .6)(t), [1, .3])
        hisir(b, 0, bul, t => 400 + 5000 * pow(t / bul, 3), 1.2, t => .5 * pow(t / bul, 3)); hisir(b, bul, .9, t => 400 + 6000 * exp(-t / .09), .6, t => 1.1 * vur(.0015, .1)(t), 0) }
      return .32 }, 1, 1.2, 2],
    islik: [.62, a => { ton(a, 0, .6, t => 1950 * (1 - .42 * yum(.16, .4, t)), t => .55 * exp(-pow((t - .24) / .1, 2)), [1, .12]); hisir(a, 0, .6, t => 3600 - 2300 * yum(.14, .42, t), 1.7, t => exp(-pow((t - .24) / .1, 2))); hisir(a, .05, .5, () => 420, .8, t => .5 * exp(-pow((t - .2) / .09, 2))); return .24 }],
    sonme: [2.3, a => { ton(a, 0, 1.75, t => 293.66 * pow(.5, 1.7 * pow(t / 1.7, 1.3)) * (1 + .012 * sin(TAU * (5 + 5 * t) * t)), t => .8 * min(1, t / .02) * pow(max(0, 1 - t / 1.75), 1.3), [1, .5, .25, .12]); hisir(a, 0, 1.9, t => 5200 * exp(-t / .7) + 260, 1.1, t => .6 * vur(.02, .5)(t)); for (let i = 0; i < 22; i++) cinla(a, pow(i / 22, .7) * 1.6, ara(1700, 4200) * (1 - .4 * i / 22), .16 * (1 - i / 26), .03); cinla(a, 1.86, 1174.6, .3, .09); return .26 }],
    yutulma: [2, a => { hisir(a, 0, .4, t => 500 + 4200 * pow(t / .38, 2), 1.1, t => .8 * pow(min(1, t / .38), 2) * (1 - yum(.36, .4, t))); ton(a, 0, .4, t => 300 * pow(.4, t / .4), t => .5 * yum(0, .3, t), [1, .5, .3]); ton(a, .39, 1.55, t => 33 + 210 * exp(-t / .09) + 18 * exp(-t / .5), t => 1.2 * min(1, t / .003) * (.6 * exp(-t / .12) + .5 * exp(-t / .5)), [1, .6, .4, .24, .14]); hisir(a, .39, 1.3, t => 110 + 1500 * exp(-t / .13), .7, t => .9 * vur(.002, .22)(t), 0); return .38 }, 1, 1.5],
    /* --- imza anlar --- */
    kasik: [2.4, a => { const f = 2349.3 // çay bardağına değen kaşık
      for (const [k, g, o] of [[1, .7, .34], [2.32, .34, .19], [4.25, .15, .08], [6.1, .06, .04]]) for (const s of [-1, 1]) cinla(a, 0, f * k * (1 + s * .0011), g * .5, o, .0012)
      cinla(a, 0, f / 2, .16, .2, .004); hisir(a, 0, .02, () => 7200, .8, vur(.0004, .0025)); return .17 }],
    don: [2.9, a => { // zaman donar: inen perdeler kilitlenir, buz gibi asılı kalır
      ton(a, 0, .85, t => 230 * pow(.13, t / .85), t => min(1, t / .004) * pow(max(0, 1 - t / .85), 1.2), [1, .6, .42, .28, .18, .1])
      for (let i = 0; i < 13; i++) { const f = 587.33 * koma(HICAZ[i * 2 % 7] + 53 * (i % 3)); ton(a, .03 + .014 * i, 2.7, t => f * (1 + .3 * exp(-t / .07)), t => .34 / (1 + .2 * i) * min(1, t / .006) * (.5 * exp(-t / .1) + .3 * exp(-t / 1.05)), [1, .18]) }
      hisir(a, 0, .5, t => 6400 * exp(-t / .2) + 800, 1.4, t => .7 * vur(.002, .1)(t)); return .26 }, 1, 1.1],
    gecti: [.8, a => { // arkadan gelen gölge öne geçer, birbirine sürten iki pes ses birden kesilir
      hisir(a, 0, .5, t => 260 + 2700 * exp(-pow((t - .15) / .07, 2)), 1.3, t => exp(-pow((t - .15) / .08, 2)))
      for (const [k, g] of [[1, 1], [koma(5), .9], [2, .3]]) ton(a, .09, .6, t => 110 * k * (1 + .7 * exp(-t / .035)), t => .6 * g * min(1, t / .012) * (.6 + .4 * exp(-t / .1)) * (1 - yum(.4, .47, t)), [1, .75, .6, .5, .38, .3, .2, .14])
      ton(a, .09, .35, t => 46 + 110 * exp(-t / .03), vur(.002, .1), [1, .5, .22]); return .3 }, 1, 1.5],
    yirtik: [.72, (a, c) => { // lif lif kopan ıslak et, sonunda tok kopuş
      for (let i = 0; i < 40; i++) { const p = i / 40, g = ara(.35, 1) * (.5 + .6 * p), f = 650 + 2300 * p + ara(-250, 500), o = ara(.003, .009); hisir(a, .003 + .2 * pow(p, .8) + r() * .006, .04, x => f * (1 + 7 * x), 1.4, x => g * vur(.0007, o)(x)) }
      for (let i = 0; i < 13; i++) { const f = ara(210, 620) + 90 * c; ton(a, .008 + r() * .26, .1, x => f * (1 + 8 * x), vur(.003, .02), [.55, .12]) }
      hisir(a, 0, .26, t => 380 + 3600 * t, .9, t => .8 * min(1, t / .004) * (1 - yum(.2, .26, t)))
      ton(a, .21, .3, t => 88 + 260 * exp(-t / .018), t => 1.2 * vur(.0015, .055)(t), [1, .45, .2]); hisir(a, .21, .3, t => 2900 * exp(-t / .05) + 260, .7, t => .9 * vur(.0006, .045)(t)); return .3 }, 2],
    ikiEl: [1.9, a => { // solda bir el, sağda öteki: aynı anda kopar, iki tel iki yanda çınlar
      const L = a.length / 2
      for (let c = 0; c < 2; c++) { const b = a.subarray(c * L, (c + 1) * L), f = c ? 220.24 : 146.83
        for (let i = 0; i < 26; i++) { const p = i / 26, q = ara(700, 3800), g = ara(.3, 1) * (1 - .7 * p), o = ara(.003, .01); hisir(b, (c ? .021 : 0) + .24 * p * p, .04, x => q * (1 + 5 * x), 1.2, x => g * vur(.0006, o)(x)) }
        for (const k of [1, 2.003]) ton(b, c ? .021 : 0, 1.8, t => f * k * (1 + .22 * exp(-t / .016)), t => (k > 1 ? .5 : 1) * min(1, t / .002) * (.7 * exp(-t / .09) + .55 * exp(-t / .5)), [1, .72, .6, .44, .33, .24, .16, .1])
        ton(b, .01, .6, t => 50 + 190 * exp(-t / .028), t => 1.1 * vur(.0015, .13)(t), [1, .5, .25]); hisir(b, 0, .9, t => 420 + 5200 * exp(-t / .08), .6, t => vur(.001, .1)(t), 0) }
      return .34 }, 1, 1.4, 2],
    gicirti: [1.35, a => { // Ay gıcırdar, tek el kayar
      ton(a, 0, .74, t => 86 + 84 * t + 9 * sin(TAU * 9 * t * t), t => .8 * yum(-.02, .4, t) * (1 - yum(.67, .74, t)), [1, .85, .7, .55, .45, .34, .24, .16])
      for (let i = 0; i < 30; i++) { const t = .73 * pow(i / 30, .7); cinla(a, t, ara(280, 980), .35, .011); hisir(a, t, .02, () => 2100, 1, x => .4 * vur(.0005, .004)(x)) }
      hisir(a, .74, .4, t => 2700 * exp(-t / .07) + 220, 1, t => .9 * vur(.002, .07)(t)); ton(a, .74, .55, t => 44 + 150 * exp(-t / .13), vur(.003, .14), [1, .5, .3]); return .3 }, 1, 1.4],
    kapis: [.24, a => { ton(a, 0, .1, t => 500 + 4200 * t, t => .8 * min(1, t / .003) * exp(-t / .03), [1, .4, .2]); hisir(a, 0, .08, t => 1500 + 26000 * t, 1.2, vur(.002, .02)); tel(a, .055, 880, .7, { t60: .4, d: .18, parlak: 5200, konum: .1 }); return .17 }],
    hopEs: [.36, a => { for (const [t0, g] of [[0, 1], [.13, .36]]) ton(a, t0, .2, t => 172 * (1 + 1.3 * (1 - exp(-t / .04))), t => g * vur(.007, .042)(t), [1, .16]); return .22 }],
    mirla: [.46, a => { // kedi kurulur: yükselen mırıltı
      const z = t => yum(0, .06, t) * (1 - yum(.36, .45, t)) * (.5 + .5 * sin(TAU * 25 * t)); ton(a, 0, .45, t => 262 + 270 * yum(.08, .42, t), t => (.3 + z(t)) * yum(0, .06, t) * (1 - yum(.36, .45, t)), [.8, 1, .62, .5, .26, .18, .1]); hisir(a, 0, .45, t => 900 + 1300 * t, 1.1, t => .5 * z(t)); return .2 }],
    patiVur: [.46, a => { ton(a, 0, .26, t => 66 + 150 * exp(-t / .02), vur(.002, .06), [1, .45, .2]); hisir(a, 0, .1, () => 520, .7, vur(.0015, .018)); for (let i = 0; i < 4; i++) hisir(a, .016 + .019 * i, .16, t => 5600 - 14000 * t, 2.2, t => .75 * vur(.003, .026)(t)); cinla(a, .015, 415, .3, .02); return .32 }],
    patiBos: [.36, a => { hisir(a, 0, .3, t => 620 + 2900 * exp(-pow((t - .09) / .045, 2)), 1.5, t => exp(-pow((t - .1) / .05, 2))); for (let i = 0; i < 4; i++) cinla(a, .165 + .017 * i, ara(1700, 2600), .3, .006); return .2 }],
    zurna: [.86, a => { ton(a, 0, .84, t => 293.66 * (1 - .07 * exp(-t / .03)) * (1 + .013 * sin(TAU * 6.3 * t) * yum(.12, .35, t)), t => min(1, t / .014) * (.7 + .3 * exp(-t / .07)) * (1 - yum(.5, .84, t)), [.45, 1, .9, .85, .5, .5, .3, .24, .13, .08]); hisir(a, 0, .5, () => 2300, 1.2, t => .16 * vur(.004, .1)(t)); return .19 }, 1, 1.5],
    homurtu: [1.25, a => { ton(a, 0, 1.2, t => 74 - 26 * yum(0, 1.1, t) + 5 * sin(TAU * 7 * t), t => yum(0, .12, t) * (1 - yum(.8, 1.2, t)) * (.62 + .38 * sin(TAU * (19 - 6 * t) * t)), [1, .85, .75, .6, .42, .3, .2, .14]); hisir(a, 0, 1.15, t => 480 - 240 * t, 1.3, t => .7 * yum(0, .15, t) * (1 - yum(.7, 1.15, t)) * (.6 + .4 * sin(TAU * 17 * t))); return .3 }, 1, 1.5],
    kurul: [.8, a => { ton(a, 0, .78, t => 56 + 66 * pow(t / .78, 2), t => pow(t / .78, 1.4) * (.6 + .4 * sin(TAU * (15 + 24 * t) * t)) * (1 - yum(.74, .78, t)), [1, .8, .66, .5, .36, .26, .18]); hisir(a, 0, .78, t => 320 + 3000 * pow(t / .78, 2), 1.5, t => .8 * pow(t / .78, 1.8) * (1 - yum(.74, .78, t))); return .27 }, 1, 1.4],
    atil: [.62, a => { hisir(a, 0, .6, t => 3600 * exp(-t / .13) + 240, 1.1, vur(.003, .11)); ton(a, 0, .5, t => 64 + 330 * exp(-t / .06), t => min(1, t / .002) * exp(-t / .1) * (.7 + .3 * sin(TAU * 43 * t)), [1, .75, .6, .5, .36, .25, .16]); return .34 }, 1, 1.8],
    denk: [.8, a => { // iki eşit gövde birbirini iter: lastik gibi esner
      ton(a, 0, .6, t => 132 * (1 + .42 * sin(TAU * 10.5 * t) * exp(-t / .16)) * (1 + 1.6 * exp(-t / .01)), vur(.0015, .15), [1, .62, .4, .22, .1]); for (const s of [-1, 1]) cinla(a, 0, 466 * (1 + s * .024), .42, .1); hisir(a, 0, .08, () => 2500, .8, t => .8 * vur(.0005, .012)(t)); return .34 }, 1, 1.3],
    carpma: [1.25, a => { // tramvay bindirir: sac, ray, çan
      for (const [k, g, o] of [[1, .8, .16], [1.52, .6, .13], [2.31, .55, .1], [3.4, .4, .07], [4.93, .3, .045], [7.2, .2, .03]]) cinla(a, 0, 151 * k, g, o)
      ton(a, 0, .6, t => 43 + 170 * exp(-t / .028), t => 1.3 * vur(.0015, .12)(t), [1, .5, .3, .12]); hisir(a, 0, .5, t => 380 + 4600 * exp(-t / .05), .6, t => vur(.0008, .06)(t)); hisir(a, .05, .8, t => 3300 - 2100 * t, 5, t => .55 * vur(.03, .2)(t))
      for (const t of [.17, .33]) for (const [k, g] of [[1, .34], [2.41, .22], [3.9, .1]]) cinla(a, t, 1046 * k, g, .1); return .35 }, 1, 1.5],
    dalga: [1.1, a => { for (let i = 0; i < 3; i++) ton(a, .15 * i, .5, t => (47 + 5 * i) * (1 + 1.5 * exp(-t / .035)), t => (1 - .3 * i) * vur(.003, .09)(t), [1, .55, .3, .14]); hisir(a, 0, 1, t => 220 + 1500 * yum(0, .45, t), .8, t => .7 * yum(0, .04, t) * exp(-t / .24)); return .34 }, 1, 1.2],
    telKop: [1.1, a => { hisir(a, 0, .06, () => 4200, .7, vur(.0003, .008)); for (const [k, g] of [[1, 1], [1.51, .6], [2.27, .5], [3.8, .3]]) ton(a, 0, 1, t => k * (88 + 620 * exp(-t / .07)) * (1 + .03 * sin(TAU * 31 * t) * exp(-t / .2)), t => g * .6 * min(1, t / .0012) * exp(-t / .17), [1, .4, .2]); hisir(a, .03, .5, t => 3800 * exp(-t / .1) + 300, 1.6, t => .6 * vur(.004, .09)(t)); return .3 }, 1, 1.3],
    yutRakip: [1.7, a => { // yabancı sesin boğazda kalması, sonra tok yutkunma
      ton(a, 0, .34, t => 392 * pow(.26, t / .34) * (1 + .06 * sin(TAU * 27 * t)), t => .7 * min(1, t / .006) * (1 - yum(.26, .34, t)), [.45, 1, .9, .85, .5, .45, .3, .2]); hisir(a, 0, .33, t => 500 + 9000 * t, 1.2, t => .5 * pow(t / .33, 1.5) * (1 - yum(.3, .33, t)))
      ton(a, .32, .4, t => 74 + 350 * exp(-t / .035), t => 1.2 * vur(.0015, .1)(t), [1, .5, .25, .1]); ton(a, .32, 1.3, t => 39 + 95 * exp(-t / .07), t => vur(.003, .3)(t), [1, .6, .36, .2, .1]); hisir(a, .32, .5, t => 320 + 3000 * exp(-t / .06), .7, t => .8 * vur(.001, .08)(t), 0); return .36 }, 1, 1.5],
    /* --- calgilar --- */
    ud: [2, a => { tel(a, 0, 146.83, 1, { konum: .17, koyu: .35, t60: 2.6, parlak: 1700, gur: .3, d: 2 }); tel(a, .001, 147.1, .6, { konum: .2, koyu: .4, t60: 2, parlak: 1500, gur: .3, d: 2 }); govde(a, [[118, 5, .5], [231, 5, .5], [415, 5, .35]]); return .3 }, 1, 2],
    udTiz: [1.6, a => { tel(a, 0, 293.66, 1, { konum: .17, koyu: .3, t60: 2, parlak: 2000, gur: .3, d: 1.6 }); tel(a, .001, 294.2, .6, { konum: .2, koyu: .34, t60: 1.6, parlak: 1700, gur: .3, d: 1.6 }); govde(a, [[231, 5, .4], [415, 5, .45], [860, 3, .2]]); return .3 }, 1, 2],
    saz: [1.2, a => { for (const [k, g, t] of [[1, 1, 0], [1.0016, .8, .002], [2.002, .4, .004]]) tel(a, t, 293.66 * k, g, { konum: .07, koyu: .1, t60: 1.5, parlak: 3600, gur: .4, d: 1.15 }); hisir(a, 0, .012, () => 3400, .8, t => .25 * vur(.0005, .003)(t)); govde(a, [[340, 4, .4], [720, 4, .3]]); return .27 }, 1, 2],
    kanun: [1.3, a => { tel(a, 0, 587.33, 1, { konum: .09, koyu: .08, t60: 1.6, parlak: 3600, gur: .12, d: 1.25 }); tel(a, .001, 588.6, .8, { konum: .1, koyu: .1, t60: 1.5, parlak: 3200, gur: .12, d: 1.25 }); return .27 }, 1, 2],
    dum: [.42, a => { ton(a, 0, .4, t => 82 + 95 * exp(-t / .02), vur(.002, .085), [1, .4, .12]); cinla(a, 0, 232, .25, .05); hisir(a, 0, .03, () => 700, .8, t => .4 * vur(.0008, .007)(t)); return .36 }],
    tek: [.2, (a, c) => { const f = [1020, 1140][c]; cinla(a, 0, f, .5, .02); cinla(a, 0, f * 1.63, .45, .016); cinla(a, 0, f * 2.4, .3, .01); hisir(a, 0, .08, () => 3800, .8, vur(.0005, .012)); return .2 }, 2],
    bendir: [.9, a => { ton(a, 0, .85, t => 58 + 34 * exp(-t / .04), vur(.004, .22), [1, .55, .3, .12]); hisir(a, 0, .5, () => 1300, 2, t => .2 * vur(.006, .12)(t)); return .36 }],
    zil: [.24, a => { for (const f of [5200, 6740, 8310, 9900]) cinla(a, 0, f, .3, .04); hisir(a, 0, .2, () => 8000, .8, t => .6 * vur(.0005, .025)(t), 2); return .1 }],
    zemin: [6, a => { const L = a.length / 2; for (let c = 0; c < 2; c++) for (const [k, g] of [[1, 1], [koma(31), .6], [2, .5], [2 * koma(31), .22]]) for (const s of [-1, 1]) { const f = 146.83 * k * (1 + s * (c ? .0018 : .0029)); ton(a.subarray(c * L, c * L + L), 0, 5.95, () => f, t => g * yum(0, 1.8, t) * (1 - yum(3.6, 5.9, t)), [1, .4, .25, .12, .07]) } return .2 }, 1, 0, 2],
    tik: [.06, a => { cinla(a, 0, 1180, .7, .008); cinla(a, 0, 2620, .35, .004); hisir(a, 0, .012, () => 4200, .8, t => .4 * vur(.0004, .002)(t)); return .14 }],
    /* --- döngüler: uçları birebir oturur --- */
    gergi: [2, (a, c, D) => { D(a, 55, 26, k => pow(k, -.85), .5); return .2 }, 1, 0, 1, 1],
    kotu: [2, (a, c, D) => { D(a, 110, 7, k => pow(k, -1.1), .5); D(a, 117.5, 6, k => .85 * pow(k, -1.1), .5); D(a, 155.5, 3, k => .4 / k, .5); return .2 }, 1, 0, 1, 1],
    iyi: [2, (a, c, D) => { D(a, 110, 6, k => pow(k, -1.3), .5); D(a, 165, 4, k => .6 / k, .5); D(a, 220, 3, k => .5 / k, .5); return .2 }, 1, 0, 1, 1],
    telGergi: [2, a => { // sertleşen çelik tel: üst titreşimler tam katına oturmaz
      for (let k = 1; k <= 20; k++) for (const s of [-1, 0, 1]) { const w = TAU * (Math.round(98 * k * sqrt(1 + .0011 * k * k) / .5) + s) * .5 / FS, p = r() * TAU, v = pow(k, -.55) * (s ? .5 : 1) * (k % 5 ? 1 : .4); for (let i = 0; i < a.length; i++) a[i] += v * sin(w * i + p) } return .2 }, 1, 0, 1, 1],
    dokul: [1.8, a => { // sel gibi dökülen lokmalar: yüzlerce küçük yutma tek dokuda
      const n = a.length, b = new Float32Array(n + FS); for (let i = 0; i < 96; i++) { const f = ara(170, 640), g = ara(.25, 1), t = i / 96 * 1.8 + r() * .02; ton(b, t, .13, x => f * (1 + 1.7 * (1 - exp(-x / .025))), x => g * vur(.003, .024)(x), [1, .22]); if (i % 3 === 0) hisir(b, t, .05, () => ara(900, 2400), 1, x => .4 * g * vur(.001, .01)(x)) }
      for (let i = 0; i < n + FS; i++) a[i % n] += b[i]; return .2 }, 1, 0, 1, 1],
    hava: [3, a => { const n = a.length, e = 6400, b = new Float32Array(n + e); let x = 0, y = 0; for (let i = 0; i < n + e; i++) { const v = r() * 2 - 1; x += (v - x) * .75; y += (v - y) * .03; b[i] = x - y } for (let i = 0; i < n; i++) { const w = i * PI / 2 / e; a[i] = i < e ? b[i] * sin(w) + b[i + n] * cos(w) : b[i] } return .2 }, 1, 0, 1, 1],
    geriDongu: [2.4, a => { // tersine dönen teller ve soluklar; kuyruk başa sarar
      const L = a.length / 2, ek = L + FS, dizi = [7, 6, 5, 4, 3, 4, 3, 2, 3, 2, 1, 2, 1, 0, 1, 0]
      for (let c = 0; c < 2; c++) { const b = new Float32Array(ek)
        dizi.forEach((d, i) => { const t = i * .15, f = 293.66 * koma(HICAZ[d % 7] + 53 * Math.floor(d / 7)); tel(b, t, f, (i & 1) === c ? .9 : .45, { t60: .9, d: .7, parlak: 5000, konum: .12 }) })
        for (let i = 0; i < 4; i++) hisir(b, i * .6 + .3 * c, .5, x => 600 + 4200 * exp(-x / .12), .9, x => .5 * vur(.002, .12)(x))
        for (let i = 0; i < ek; i++) a[c * L + L - 1 - i % L] += b[i] }
      return .24 }, 1, 0, 2, 1]
  }
  // N: aralıklı doğuşkan yığını; bütün perdeler 1/süre katına oturtulur
  function yigin(a, f, n, g, adim) { for (let k = 1; k <= n; k++) for (const s of k > 1 ? [-1, 1] : [0]) { const w = TAU * Math.round((f * k + s * adim) / adim) * adim / FS, p = r() * TAU, v = g(k) * (s ? .55 : 1); for (let i = 0; i < a.length; i++) a[i] += v * sin(w * i + p) } }

  function bicim(ad, c = 0) {
    const [sure, fn, , sur = 0, kanal = 1, dongu = 0] = T[ad]
    z = 7919 * (c + 1); for (const h of ad) z = Math.imul(z, 31) + h.charCodeAt(0) | 0
    z = z || 1
    const a = new Float32Array(Math.round(sure * FS) * kanal), duz = fn(a, c, yigin)
    if (kanal === 2) { // iki kanal ortak kazançla
      const L = a.length / 2; let p = 1e-6; for (const v of a) p = max(p, abs(v))
      if (sur) for (let i = 0; i < a.length; i++) a[i] = tanh(a[i] / p * sur)
      const s = bitir(a.slice(0, L), duz, 0, true), h = L >> 1; let o = 0, e = 0; for (let i = 0; i < L; i++) { o += abs(s[i]); e += abs(a[i]) }
      let t = 1e-6; for (const v of a) t = max(t, abs(v)); const g = min(o / e, .94 / t)
      for (let i = 0; i < a.length; i++) a[i] *= g * (dongu ? 1 : min(1, (L - 1 - i % L) / 400))
      return a
    }
    return bitir(a, duz, sur, !!dongu)
  }
  const liste = []
  for (const ad of ['kasik', 'hop', 'basvur', 'plazma', 'parlakPes', 'parlak', 'tik', 'tane', 'gergi', 'hava', 'hopBuyuk', 'cam', 'ahsap', 'kalp', 'tas', 'metal', 'su', 'yumusak', 'ud', 'tek', 'dum', 'udTiz', 'saz', 'catlak', 'kirik', 'mirla', 'patiVur', 'patiBos', 'dokul', 'islik', 'sonme', 'emil', 'derin', 'akor', 'don', 'zerre', 'kanun', 'geriEm', 'geriDongu', 'simdi', 'hopEs', 'kapis', 'kotu', 'iyi', 'birles', 'gecti', 'yirtik', 'yutulma', 'bendir', 'zil', 'denk', 'ikiEl', 'telGergi', 'telKop', 'carpma', 'zurna', 'homurtu', 'kurul', 'atil', 'yutRakip', 'dalga', 'gicirti', 'zemin'])
    for (let c = 0; c < (T[ad][2] || 1); c++) liste.push([ad, c])
  if (yolla) for (const [ad, c] of liste) yolla(ad + c, bicim(ad, c))
  return { bicim, liste, FS, kanal: ad => T[ad][4] || 1, cesit: ad => T[ad][2] || 1 }
}

/* ---------- Örnek deposu: sayfa boyunca bir kez hesaplanır ---------- */
let atl = null, isci = null, basladi = false
const ham = new Map()
const usta = () => atl || (atl = atolye())
/* İstenirse AudioContext'ten önce, açılışta çağrılır: örnekler arka planda pişer. */
export function oyunSesHazirla() {
  if (basladi) return
  basladi = true
  let adres
  const birak = () => { if (isci) isci.terminate(); isci = null; if (adres) URL.revokeObjectURL(adres); adres = null }
  try {
    adres = URL.createObjectURL(new Blob(['(' + atolye.toString() + ')((k,a)=>postMessage([k,a],[a.buffer]));postMessage(0)'], { type: 'text/javascript' }))
    isci = new Worker(adres)
    isci.onmessage = ({ data }) => { if (!data) birak(); else if (!ham.has(data[0])) ham.set(data[0], data[1]) }
    isci.onerror = e => { e.preventDefault && e.preventDefault(); birak() }
  } catch { birak() }
}

const HICAZ = [0, 5, 17, 22, 31, 35, 44]
const koma = k => Math.pow(2, k / 53)
const derece = d => { const o = Math.floor(d / 7); return koma(HICAZ[d - o * 7] + 53 * o) }
const KARAR = [293.66, 277.18, 261.63, 246.94, 220, 196]           // her ölçekte karar perdesi iner
const MADDE = {
  cam: 'cam', porselen: 'cam', cay: 'cam', ahsap: 'ahsap', masa: 'ahsap', tas: 'tas', toprak: 'tas', beton: 'tas', bina: 'tas', celik: 'metal', metal: 'metal', arac: 'metal',
  su: 'su', deniz: 'su', kagit: 'yumusak', yesil: 'yumusak', yaprak: 'yumusak', toz: 'yumusak', simit: 'yumusak', kumas: 'yumusak', canli: 'yumusak'
}
const EZGI = ['4.323.2.', '1.210...', '0.123.4.', '45434...', '7.654.5.', '4.323...', '34321.2.', '121.0...']
const DEM = [0, 0, 3, 4, 0, 3, 1, 0]
const TERS = EZGI.join('').replace(/\./g, '').split('').reverse().map(Number)
const TEPE = [13, 12, 11, 12, 13, 14, 13, 11]                      // zincir tepedeyken dolandığı basamaklar
const SAZ = ['0.00.40.0.04.040', '0.00.40.0.0040.4']

export function oyunSesKur({ ac, cikis }) {
  oyunSesHazirla()
  const an = () => ac.currentTime
  const EN_COK = 24, TAVAN = 30                                    // çalan / sönenler dahil; sürekliler en çok 8
  const tampon = new Map(), calan = new Set(), sonen = new Set(), dugumler = []
  let kapali = false, sustu = false, olcekSimdi = 0

  /* --- yollar --- */
  const kazanc = (g, hedef) => { const k = ac.createGain(); k.gain.value = g; if (hedef) k.connect(hedef); dugumler.push(k); return k }
  const sikistir = (esik, oran, giris, birak, hedef) => {
    const k = ac.createDynamicsCompressor()
    k.threshold.value = esik; k.knee.value = 8; k.ratio.value = oran; k.attack.value = giris; k.release.value = birak
    k.connect(hedef); dugumler.push(k); return k
  }
  const son = kazanc(1, cikis)
  const tavan = ac.createWaveShaper(); dugumler.push(tavan)
  { // -3 dB'ye dek düz, üstü yumuşak; giriş yarıya indiği için eğri ±2'yi karşılar
    const e = new Float32Array(4097)
    for (let i = 0; i < e.length; i++) { const x = (i / 2048 - 1) * 2, m = Math.abs(x); e[i] = m < .68 ? x : Math.sign(x) * (.68 + .25 * Math.tanh((m - .68) / .25)) }
    tavan.curve = e
  }
  tavan.connect(son)
  const toplam = kazanc(.5, tavan)
  const ana = sikistir(-15, 3, .004, .16, kazanc(.56, toplam))
  const basYolu = sikistir(-14, 4, .006, .2, kazanc(.33, toplam))   // bas ötekileri bastırmasın
  // "dunya" büyüme vuruşundan önce bir anda susturulan her şey
  const dunya = kazanc(1, ana), dunyaBas = kazanc(1, basYolu)
  const efekt = kazanc(1, dunya), surekli = kazanc(.7, dunya), muzikKis = kazanc(1, dunya), muzikBasKis = kazanc(1, dunyaBas)
  const suzgec = (tip, f, hedef) => { const k = ac.createBiquadFilter(); k.type = tip; k.frequency.value = f; k.Q.value = .5; k.connect(hedef); dugumler.push(k); return k }
  const muzikBogma = suzgec('lowpass', 16000, muzikKis), muzikInce = suzgec('highpass', 30, muzikBogma)
  const MUZIK = .84, muzikYolu = kazanc(MUZIK, muzikInce), muzikBas = kazanc(.5, muzikBasKis)
  // İmza anlar gündelik seslerin sıkıştırıcısına girmez: çevresi susar, kendi boyuyla çıkar.
  const vurus = kazanc(1.32, toplam), vurusBas = kazanc(.62, toplam)
  const oda = ac.createConvolver(), odaGiris = kazanc(1); dugumler.push(oda)
  {
    const n = Math.floor(ac.sampleRate * 1.25), b = ac.createBuffer(2, n, ac.sampleRate)
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * (.12 + .6 * Math.exp(-t * 6)); d[i] = lp * Math.exp(-t * 5.2) * Math.min(1, t / .012) } }
    oda.buffer = b
  }
  odaGiris.connect(oda); oda.connect(kazanc(.62, toplam))
  const muzikOda = kazanc(.3, odaGiris); muzikKis.connect(muzikOda)
  const HAT = { efekt, surekli, muzik: muzikYolu, muzikBas, bas: dunyaBas, vurus, vurusBas }

  function ornek(ad, c = 0, ters = false) {
    const k = (ters ? '-' : '') + ad + c
    let b = tampon.get(k)
    if (b) return b
    if (ters) {
      const d = ornek(ad, c); b = ac.createBuffer(d.numberOfChannels, d.length, d.sampleRate)
      for (let j = 0; j < d.numberOfChannels; j++) { const x = b.getChannelData(j); x.set(d.getChannelData(j)); x.reverse() }
      tampon.set(k, b); return b
    }
    let a = ham.get(k)
    if (!a) ham.set(k, a = usta().bicim(ad, c))
    const u = usta(), kn = u.kanal(ad), n = a.length / kn
    b = ac.createBuffer(kn, n, u.FS)
    for (let j = 0; j < kn; j++) b.getChannelData(j).set(a.subarray(j * n, j * n + n))
    tampon.set(k, b)
    return b
  }
  const kis = (p, hedef, tau, t = an()) => p.setTargetAtTime(hedef, t, tau)
  /* Vuruş gelince müzik kısa süre yol verir, sonra geri dolar. */
  let kisSon = 0, kisDip = 1
  function yolVer(dip, bekle = .11, cik = .2) {
    const t = an()
    if (t < kisSon && dip >= kisDip) return
    kisSon = t + bekle; kisDip = dip
    bas_kaldir(muzikKis.gain, dip, .012, bekle, cik, t); bas_kaldir(muzikBasKis.gain, Math.min(1, dip + .12), .012, bekle, cik, t)
  }
  function bas_kaldir(p, dip, inis, bekle, cik, t = an()) { p.cancelScheduledValues(t); kis(p, dip, inis, t); kis(p, 1, cik, t + bekle) }

  function sokVe(k, sn = .012) {                                    // tıksız kes
    if (k.gitti) return
    k.gitti = true; calan.delete(k); sonen.add(k)
    const t = an()
    try { k.g.gain.cancelScheduledValues(t); kis(k.g.gain, 0, sn, t); k.s.stop(Math.max(t, k.t) + sn * 6) } catch { /* zaten bitmiş */ }
  }
  /* onem: 0 süs, 1 olağan, 2 büyük, 3 kesilmez */
  function cal(ad, { g = 1, hiz = 1, pan = 0, t = 0, hat = 'efekt', onem = 1, c = -1, yer = 0, oda: od = 0, grup = '', ters = 0 } = {}) {
    if (kapali || ac.state === 'closed' || !(g > 0) || !(hiz > 0)) return null
    if (ac.state !== 'running' && !t) return null                   // uyuyan bağlamda ses birikmesin
    if (calan.size + sonen.size >= TAVAN && onem < 3) return null
    if (calan.size >= EN_COK) {
      let kurban = null
      for (const k of calan) if (k.onem <= onem && k.onem < 3 && (!kurban || k.onem < kurban.onem || (k.onem === kurban.onem && k.t < kurban.t))) kurban = k
      if (!kurban) return null
      sokVe(kurban)
    }
    if (ad === 'zemin' && isci && !ham.has('zemin0')) return null     // ağır örnek ana akışı bekletmesin
    const n = usta().cesit(ad), b = ornek(ad, c < 0 ? (n > 1 ? Math.floor(Math.random() * n) : 0) : c % n, ters > 0)
    if (ters) yer = Math.max(0, b.duration - ters * hiz)             // tersten: yalnız son 'ters' saniyesi, kabararak
    const bas = Math.max(an(), t || 0), s = ac.createBufferSource(), kz = ac.createGain()
    s.buffer = b; s.playbackRate.value = hiz
    if (yer > 0) { kz.gain.setValueAtTime(0, bas); kis(kz.gain, g, ters ? ters * .3 : .003, bas) } else kz.gain.value = g
    s.connect(kz)
    let ucu = kz, yon = null, og = null
    if (pan && ac.createStereoPanner) { yon = ac.createStereoPanner(); yon.pan.value = sinir(pan, -1, 1); kz.connect(yon); ucu = yon }
    ucu.connect(HAT[hat])
    if (od) { og = ac.createGain(); og.gain.value = od; ucu.connect(og); og.connect(odaGiris) }
    const k = { s, g: kz, yon, t: bas, onem, grup, gitti: false }
    calan.add(k)
    s.onended = () => { calan.delete(k); sonen.delete(k); k.gitti = true; s.onended = null; s.disconnect(); kz.disconnect(); yon && yon.disconnect(); og && og.disconnect() }
    s.start(bas, yer)
    return k
  }
  const grupta = ad => { const l = []; for (const k of calan) if (k.grup === ad) l.push(k); return l }

  /* --- sürekli sesler: ilk gerektiğinde açılır, susunca sökülür --- */
  function dongu(kur) {
    let d = null, sonra = 0
    return {
      sur(acik, ayar) {
        if (kapali || ac.state !== 'running') return
        const t = an()
        if (!acik) { this.sus(); return }
        if (!d) { d = kur(t); sonra = 0 }
        if (t < sonra) return
        sonra = t + .024
        ayar(d, t)
      },
      sus(tau = .028) {
        if (!d) return
        const x = d, t = an(); d = null
        x.cikis.gain.cancelScheduledValues(t); kis(x.cikis.gain, 0, tau, t)
        x.kay.forEach((s, i) => { if (!i) s.onended = () => { x.kay.forEach(q => q.disconnect()); x.ara.forEach(q => q.disconnect()); x.cikis.disconnect() }; s.stop(t + tau * 8) })
      },
      get acik() { return !!d }
    }
  }
  function dal(d, ad, hedef, tip, f, q = 1) { // döngü örneği -> süzgeç -> kazanç -> hedef
    const s = ac.createBufferSource(), sz = ac.createBiquadFilter(), g = ac.createGain()
    s.buffer = ornek(ad); s.loop = true; sz.type = tip; sz.frequency.value = f; sz.Q.value = q; g.gain.value = 0
    s.connect(sz); sz.connect(g); g.connect(hedef); s.start(an(), Math.random() * s.buffer.duration)
    d.kay.push(s); d.ara.push(sz, g); return { s, sz, g }
  }
  const yeniDongu = () => { const c = ac.createGain(); c.gain.value = 1; c.connect(surekli); return { kay: [], ara: [], cikis: c } }
  const osil = (d, f, hedef) => { const s = ac.createOscillator(), g = ac.createGain(); s.frequency.value = f; g.gain.value = 0; s.connect(g); g.connect(hedef); s.start(); d.kay.push(s); d.ara.push(g); return { s, g } }

  /* ================= oyuncu ================= */
  const cekimD = dongu(() => {
    const d = yeniDongu()
    d.u = dal(d, 'gergi', d.cikis, 'lowpass', 200, 3); d.h = dal(d, 'hava', d.cikis, 'bandpass', 300, 1.4)
    d.tit = osil(d, 5, d.u.g.gain)                                  // gerildikçe hızlanan titreme
    return d
  })
  let tikSonra = 0, basili = false
  function cekim(guc, dolum = 0) {
    guc = sinir(guc); dolum = sinir(dolum)
    // Her basış hemen duyulur: ağız açılır.
    if (guc > .004 && !basili) { basili = true; cal('hop', { c: 2, g: .36, hiz: .64, onem: 1 }); cal('tane', { c: 0, g: .26, hiz: .72, onem: 0 }) }
    else if (guc <= .004) basili = false
    cekimD.sur(guc > .004, (d, t) => {
      const k = KARAR[olcekSimdi] / 293.66, v = Math.sqrt(guc), g = v * (.3 + .7 * dolum)
      kis(d.u.s.playbackRate, k * (.67 + .78 * dolum * dolum + .16 * dolum), .06, t); kis(d.u.sz.frequency, 230 + 1500 * dolum * v + 260 * v, .05, t); kis(d.u.g.gain, .5 * g, .035, t)
      kis(d.h.sz.frequency, 340 + 3300 * Math.pow(dolum, 1.4), .05, t); kis(d.h.g.gain, .75 * g * (.45 + .7 * dolum), .04, t)
      kis(d.tit.s.frequency, 4 + 17 * dolum * dolum, .05, t); kis(d.tit.g.gain, .2 * g * dolum, .05, t)
    })
    const t = an()
    if (guc > .05 && t >= tikSonra) {
      if (tikSonra) cal('tane', { g: guc * (.1 + .24 * dolum) * (.5 + Math.random() * .5), hiz: .8 + .6 * dolum + Math.random() * .35, pan: Math.random() * 1.6 - .8, onem: 0 })
      tikSonra = t + (.26 - .2 * dolum) * (.5 + Math.random())
    }
    if (guc <= .004) tikSonra = 0
  }
  function firlat(guc) {
    guc = sinir(guc)
    cekimD.sus(.012)
    const v = .35 + .65 * guc
    yolVer(.62)
    cal('plazma', { g: .62 * v, hiz: 1.28 - .4 * guc, onem: 2, oda: .16 })
    cal('basvur', { g: .8 * v, hiz: 1.2 - .3 * guc, hat: 'bas', onem: 2 })
  }

  /* Yutma. Tek tek lokmalar ayrı duyulur; sıklaştıkça seyrelip kısılır ve yerini
     dökülen bir dokuya bırakır. Zincir notası iki sekizli çıkar, tepede dolanır. */
  let yogun = 0, yogunAn = 0, hopAn = -1, notaAn = -1, notaSes = null, maddeAn = -1, buyukAn = -1
  const sikisma = (t = an()) => yogun * Math.exp(-(t - yogunAn) / .35)
  const dokulD = dongu(() => { const d = yeniDongu(); d.a = dal(d, 'dokul', d.cikis, 'lowpass', 900, 1); return d })
  function dokulme(boy) {                                          // her karede: sel varsa doku açık
    const q = sinir((sikisma() - 5) / 22)
    dokulD.sur(q > .01 && !geriAcik, (d, t) => {
      kis(d.a.g.gain, .8 * Math.sqrt(q), .05, t); kis(d.a.sz.frequency, 700 + 1900 * q, .08, t); kis(d.a.s.playbackRate, KARAR[olcekSimdi] / 293.66 * (.8 + .5 * q), .1, t)
    })
  }
  function yut(boyOran = .3, zincir = 0, madde = '', pan = 0) {
    const t = an(), boy = sinir(boyOran, 0, 1.5), buyuk = boy > .72
    yogun = sikisma(t) + 1; yogunAn = t
    const kisik = 1 / Math.sqrt(1 + .3 * Math.max(0, yogun - 2)), ara = Math.min(.12, .034 + .0055 * Math.max(0, yogun - 2)) * (.8 + .4 * Math.random())
    if (buyuk && t - buyukAn > .1) {
      buyukAn = t; hopAn = t
      const v = .55 + .3 * (boy - .72)
      if (boy > .85) yolVer(.68, .08)
      cal('hopBuyuk', { g: v, hiz: 1.22 - .32 * boy, pan: pan * .4, onem: 2, oda: .1, grup: 'yut' })
      cal('basvur', { g: (.42 * v + .1) * kisik, hiz: 1.12 - .3 * boy, hat: 'bas', onem: 2 })
    } else if (t - hopAn > ara) {
      hopAn = t
      const l = grupta('yut'); if (l.length >= 3) sokVe(l[0], .008)
      cal('hop', { g: (.46 + .36 * boy) * kisik, hiz: (1.42 - .66 * boy) * (.95 + Math.random() * .1), pan: pan * .7, grup: 'yut' })
    }
    const ad = MADDE[madde] || (madde ? 'tas' : '')
    if (ad && t - maddeAn > Math.min(.24, .05 + .016 * yogun)) {
      maddeAn = t
      cal(ad, { g: (.24 + .3 * boy) * kisik, hiz: (1.2 - .42 * boy) * (.94 + Math.random() * .12), pan: pan * .8, onem: 0, grup: 'madde' })
    }
    zincir = Math.max(0, zincir | 0)
    if (zincir > 0 && t - notaAn > (yogun > 7 ? .1 : .055)) {
      notaAn = t
      const i = zincir <= 15 ? zincir - 1 : TEPE[(zincir - 16) % TEPE.length], parla = Math.min(1, zincir / 14)
      const f = KARAR[olcekSimdi] * derece(i), pes = f < 640
      if (notaSes) sokVe(notaSes, .02)
      notaSes = cal(pes ? 'parlakPes' : 'parlak', { g: (.36 - .06 * parla) * (yogun > 7 ? .72 : 1), hiz: f / (pes ? 440 : 880), pan: pan * .3, onem: 2, oda: .2 + .22 * parla })
      // Uzun zincir tizleşmez, kalınlaşır: altına karar teli girer.
      if (zincir > 6 && zincir % 4 === 0) cal('udTiz', { g: .3, hiz: KARAR[olcekSimdi] * derece([0, 4, 3, 4][(zincir >> 2) & 3]) / 293.66, t: t + .02, onem: 1, oda: .25 })
      if (zincir % 7 === 1 && zincir > 1) cal('kanun', { g: .24, hiz: KARAR[olcekSimdi] * 2 / 587.33, t: t + .05, onem: 1, oda: .4 })
    }
  }
  /* Yankının lokması: boğuk, arkasında kendi küçük yankısı. */
  let esAn = -1
  function esYut(yakin = .5, pan = 0) {
    const t = an(); if (t - esAn < .14 || yakin < .06) return
    esAn = t; cal('hopEs', { g: .46 * yakin, hiz: .92 + Math.random() * .16, pan: pan * .9 || .001, onem: 0 })
  }
  /* Yankının sofrasından kapılan lokma */
  let kapAn = -1
  function calindi(pan = 0) {
    const t = an(); if (t - kapAn < .12) return
    kapAn = t; cal('kapis', { g: .42, hiz: KARAR[olcekSimdi] / 293.66 * (Math.random() < .5 ? 1 : koma(9)), pan: pan * .8, onem: 1, oda: .15 })
  }
  function catlat(guc = .5, pan = 0) {
    guc = sinir(guc)
    yolVer(.8 - .2 * guc, .07)
    cal('catlak', { g: .4 + .35 * guc, hiz: 1.2 - .4 * guc, pan: pan * .6, onem: 2, oda: .12 })
    if (guc > .3) cal('basvur', { g: .42 * guc, hiz: 1.3, hat: 'bas', onem: 1 })
  }
  function kir(guc = .5, pan = 0) {
    guc = sinir(guc)
    cal('kirik', { g: .5 + .35 * guc, hiz: 1.25 - .5 * guc, pan: pan * .5, onem: 2, oda: .22 })
    cal(guc > .55 ? 'derin' : 'basvur', { g: .45 + .4 * guc, hiz: 1.35 - .4 * guc, hat: 'bas', onem: 2 })
    yolVer(.5, .18, .25)
  }

  /* Açlık: 0 tok ve sessiz, 1 sönmek üzere. */
  let acSimdi = 0, kalpSonra = 0
  const inceD = dongu(() => { const d = yeniDongu(); d.a = osil(d, 1500, d.cikis); d.b = osil(d, 5, d.a.g.gain); inceUc = d.a.g.gain; return d })
  let inceVur = 0, inceUc = null
  inceD.vur = y => { const t = an(); inceVur = t + .1; kis(inceUc, .012 + .034 * y * y, .02, t) }
  function aclik(x) {
    x = acSimdi = sinir(x)
    const t = an()
    if (x > .1) {
      if (t >= kalpSonra) {
        cal('kalp', { g: .22 + .62 * Math.pow(x, 1.2), hiz: .94 + .22 * x, hat: 'bas', onem: 2 })
        if (x > .42 && inceD.acik) inceD.vur((x - .42) / .58)
        kalpSonra = t + 1.12 - .74 * Math.pow(x, .9)
      }
    } else kalpSonra = 0
    inceD.sur(x > .42, (d, n) => {
      const y = (x - .42) / .58
      if (n > inceVur) kis(d.a.g.gain, .003 + .008 * y * y, .16, n)    // iki atım arasında çekilir
      kis(d.a.s.frequency, KARAR[olcekSimdi] * (5 + 2 * y), .12, n); kis(d.b.s.frequency, 4 + 7 * y, .1, n); kis(d.b.g.gain, .006 * y * y, .1, n)
    })
  }

  /* ================= zaman ================= */
  let geriAcik = false, geriAn = 0
  const geriD = dongu(() => { const d = yeniDongu(); d.m = dal(d, 'geriDongu', d.cikis, 'lowpass', 900, 1); d.h = dal(d, 'hava', d.cikis, 'bandpass', 500, 2.2); return d })
  function geriBasla() {
    if (geriAcik) return
    geriAcik = true; geriAn = an()
    cekimD.sus(); inceD.sus(); yankiD.sus(); dokulD.sus(); telD.sus()
    nefesBitir(); muzikSus()
    cal('geriEm', { g: .5, hiz: 1.15, onem: 3, hat: 'vurus', oda: .15 })
    cal('basvur', { g: .5, hiz: .8, hat: 'bas', onem: 2 })
    geriSur(0)
  }
  function geriSur(p, kuvvet = 1) {
    if (!geriAcik) return
    p = sinir(p)
    geriD.sur(true, (d, t) => {
      const h = .62 + 1.15 * Math.pow(p, 1.3)
      kis(d.m.s.playbackRate, h * KARAR[olcekSimdi] / 293.66, .09, t); kis(d.m.sz.frequency, 900 + 6500 * p, .08, t); kis(d.m.g.gain, (.5 + .3 * p) * kuvvet, .12, t)
      kis(d.h.sz.frequency, 420 + 4200 * p * p, .08, t); kis(d.h.g.gain, (.3 + .6 * p) * kuvvet, .12, t)
    })
  }
  function geriBit() {
    if (!geriAcik) return
    geriAcik = false
    geriD.sus(.01)
    cal('simdi', { g: .78, hiz: KARAR[olcekSimdi] / 293.66, onem: 3, hat: 'vurus', oda: .3 })
    cal('basvur', { g: .6, hiz: .95, hat: 'bas', onem: 3 })
    muzikBasla(.35)
  }

  /* Son nefes: zaman donar. Çalanlar plak gibi ağırlaşıp boğulur, geriye yavaşlayan
     bir kalp ile donuk bir tını kalır. u: harcanan pay 0..1, eksi ise bitti. */
  let nefesAcik = false, nefesKalp = 0
  function nefes(u) {
    if (!(u >= 0)) { nefesBitir(); return }
    const t = an()
    if (!nefesAcik) {
      nefesAcik = true
      for (const d of [cekimD, inceD, yankiD, dokulD, telD]) d.sus(.03)
      for (const k of calan) if (k.onem < 3) { const p = k.s.playbackRate; kis(p, p.value * .3, .15, t); kis(k.g.gain, 0, .2, Math.max(t, k.t) + .06); k.s.stop(Math.max(t, k.t) + 1.1) }
      kis(muzikBogma.frequency, 210, .06, t); muzikSusturma = true
      cal('don', { g: .5, hiz: KARAR[olcekSimdi] / 293.66, hat: 'vurus', onem: 3, oda: .5 })
      cal('derin', { g: .55, hiz: .8, hat: 'vurusBas', onem: 3 })
      nefesKalp = t + .36
    }
    if (t >= nefesKalp) {
      cal('kalp', { g: 1.05 - .3 * u, hiz: 1.02 - .24 * u, hat: 'vurusBas', onem: 3 }); cal('kalp', { g: .5 - .2 * u, hiz: 2.04 - .5 * u, hat: 'vurus', onem: 2 })
      nefesKalp = t + .55 + .5 * u
    }
  }
  let muzikSusturma = false
  function nefesBitir() {
    if (!nefesAcik) return
    nefesAcik = false; muzikSusturma = false
    kis(muzikBogma.frequency, 16000, .1); muzikSus()
  }

  /* Büyük geri sarma: yolculuğun ezgisi sondan başa, tersten çalan tellerle toplanır.
     Her ölçek geçişinde o büyümenin akoru içeri çekilir; tel cama döner. */
  let yolu = null
  function yolSar(u, olcek) {
    u = sinir(u); olcek = Math.round(sinir(olcek, 0, 5))
    const t = an()
    if (!yolu) {
      for (const d of [cekimD, inceD, yankiD, dokulD, telD]) d.sus(.05)
      nefesBitir(); muzikSus(); geriAcik = true; muzikSusturma = true
      for (const k of [...calan]) sokVe(k, .12)                      // zaferin bekleyen notaları da sussun
      for (const p of [dunya.gain, dunyaBas.gain]) { p.cancelScheduledValues(t); kis(p, 1, .1, t) }
      yolu = { faz: .5, i: 0, t, olcek }
      cal('geriEm', { g: .6, hiz: .62, hat: 'vurus', onem: 3, oda: .3 })
      cal('akor', { ters: 1.3, g: .6, hiz: KARAR[5] / 293.66, hat: 'vurus', onem: 3, oda: .3 })
    }
    const y = yolu, dt = Math.min(.1, t - y.t), cam = sinir((u - .55) / .35)
    y.t = t; olcekSimdi = olcek
    if (olcek < y.olcek) {
      cal('akor', { ters: .8, g: .56 - .05 * (5 - olcek), hiz: KARAR[olcek] / 293.66 * (olcek < 2 ? 2 : 1), hat: 'vurus', onem: 3, oda: .3 })
      cal('derin', { ters: .5, g: .6 - .08 * (5 - olcek), hiz: 1 + .14 * (5 - olcek), hat: 'vurusBas', onem: 2 })
    }
    y.olcek = olcek
    geriSur(.25 + .6 * Math.sin(Math.PI * u), .62 * (1 - sinir((u - .7) / .22)))
    if (u < .955) y.faz += dt * (4 + 11 * Math.pow(Math.sin(Math.PI * sinir(u / .97)), 1.2))
    while (y.faz >= 1) {
      y.faz -= 1
      const n = y.i++, d = TERS[n % TERS.length], pan = Math.sin(n * 1.7) * .75 * (1 - .8 * cam)
      const ad = u > .66 ? 'kasik' : u > .4 || n & 1 ? 'kanun' : n & 2 ? 'udTiz' : 'saz'
      const f = KARAR[olcek] * derece(d) * (ad === 'kasik' ? 4 : ad === 'kanun' ? 2 : 1), taban = ad === 'kasik' ? 2349.3 : ad === 'kanun' ? 587.33 : 293.66
      cal(ad, { ters: .34 + .3 * cam, g: ad === 'kasik' ? .75 : .5, hiz: f / taban, pan: pan || .001, hat: 'vurus', onem: 2, oda: .22 + .3 * cam })
    }
  }
  /* Masaya dönüş: her şey susar, bardağa bir kez kaşık değer. */
  function dondu() {
    yolu = null; geriAcik = false; muzikSusturma = true
    for (const d of [geriD, cekimD, inceD, yankiD, dokulD, telD]) d.sus(.02)
    for (const k of [...calan]) sokVe(k, .035)
    cal('kasik', { g: 1.25, t: an() + .22, hat: 'vurus', onem: 3, oda: .75 })
  }

  /* ================= yankı ================= */
  const yankiD = dongu(() => { const d = yeniDongu(); d.k = dal(d, 'kotu', d.cikis, 'lowpass', 500, 3); d.i = dal(d, 'iyi', d.cikis, 'lowpass', 500, 1); d.t = osil(d, 3, d.cikis.gain); return d })
  let yankiSu = 0, yankiAn = 0
  function yanki(yakinlik, buyukluk = 0, yabanci = false) {
    const y = sinir(yakinlik), b = sinir(buyukluk, -1, 1)
    yankiD.sur(y > .015 && !geriAcik, (d, t) => {
      const kotu = sinir(.5 - b * 1.4), iyi = 1 - kotu, k = KARAR[olcekSimdi] / 293.66 * (yabanci ? 1.414 : 4 / 3)
      // Uzun süren yakınlık kulağa alışır; uzaklaşıp dönünce yeniden belirir.
      yankiSu += ((y > .3 ? 1 : 0) - yankiSu) * (1 - Math.exp(-Math.min(.5, t - yankiAn) / 3)); yankiAn = t
      const v = Math.pow(y, 1.3) * (1 - .45 * yankiSu)
      kis(d.k.s.playbackRate, k * (1 + .06 * y * kotu), .1, t); kis(d.k.sz.frequency, 320 + 2600 * y * y, .08, t); kis(d.k.g.gain, .6 * v * Math.sqrt(kotu), .08, t)
      kis(d.i.s.playbackRate, k * (1 + .5 * y * y * iyi * .12), .1, t); kis(d.i.sz.frequency, 340 + 2300 * y, .08, t); kis(d.i.g.gain, .5 * v * Math.sqrt(iyi), .08, t)
      kis(d.t.s.frequency, kotu > .5 ? 3 + 9 * y : 1.5 + 3 * y, .1, t); kis(d.t.g.gain, .15 + .4 * y, .1, t)
    })
  }
  function yankiYut(oran = .7) {
    oran = sinir(oran); dokulD.sus(.05); telD.sus(.03)
    yankiD.sus(.05)
    const t = an(), k = KARAR[olcekSimdi] / 293.66
    bas_kaldir(dunya.gain, .25, .06, 1.15, .3, t); bas_kaldir(dunyaBas.gain, .1, .05, .9, .3, t)
    // Değdiği an tok bir lokma, sonra iki ses tek kararda buluşur.
    cal('hopBuyuk', { g: .5 + .25 * oran, hiz: .82, hat: 'vurus', onem: 3, oda: .2 }); cal('hopEs', { g: .7, hiz: .7, t: t + .1, hat: 'vurus', onem: 2, oda: .3 })
    cal('birles', { g: .68 + .2 * oran, hiz: k, hat: 'vurus', onem: 3, oda: .25 })
    cal('derin', { g: .8 + .15 * oran, hiz: 1.02 - .2 * oran, t: t + .62 / k, hat: 'vurusBas', onem: 3 })
    return .62 / k
  }

  /* ================= büyüme ================= */
  /* Döner: vuruşa kalan saniye. Görüntüdeki patlama buna bağlanır. */
  function buyume(olcek = 0) {
    olcek = Math.round(sinir(olcek, 0, 5))
    const t = an(), v = t + .5, in_ = Math.pow(2, -olcek * 1.6 / 12)
    for (const p of [dunya.gain, dunyaBas.gain]) { p.cancelScheduledValues(t); kis(p, 0, .05, t); kis(p, 1, .35, v + .75) }
    cekimD.sus(.06); dokulD.sus(.05); telD.sus(.03)
    cal('emil', { g: .48, hiz: 1.32, hat: 'vurus', onem: 3 })
    cal('akor', { g: .85, hiz: KARAR[olcek] / 293.66, t: v, hat: 'vurus', onem: 3, oda: .3 })
    cal('derin', { g: .95, hiz: 1.12 * in_, t: v, hat: 'vurusBas', onem: 3 })
    cal('kirik', { g: .34 + .03 * olcek, hiz: .8 * in_, t: v + .01, hat: 'vurus', onem: 3 })
    cal('zerre', { g: .34, hiz: KARAR[olcek] / 293.66, t: v + .16, hat: 'vurus', onem: 2, oda: .5 })
    olcekSimdi = olcek
    muzikSus(); muzikBasla(1.25)
    return .5
  }

  /* ================= tek anlar ================= */
  let kilAn = -1
  function kilpayi(pan = 0) {
    if (an() - kilAn < .25) return
    kilAn = an()
    const k = cal('islik', { g: .85, hiz: .95 + Math.random() * .12, pan: pan || .001, onem: 2, oda: .3 })
    if (k && k.yon) { const y = pan < 0 ? -1 : 1, p = k.yon.pan; p.cancelScheduledValues(k.t); p.setValueAtTime(y * .85, k.t); p.linearRampToValueAtTime(-y * .7, k.t + .5) }
  }
  /* 'aclik' | 'sonme' (ya da boş): buharlaşma. Başka her neden: yutulma. */
  function olum(neden = 'aclik') {
    cekimD.sus(); yankiD.sus(); inceD.sus(.05); geriD.sus(); dokulD.sus(); telD.sus(); nefesBitir(); geriAcik = false; acSimdi = 0; kalpSonra = 0
    muzikSus(); muzikBasla(1.1)
    if (!neden || neden === 'aclik' || neden === 'sonme' || neden === 'erime') cal('sonme', { g: .62, hiz: KARAR[olcekSimdi] / 293.66, onem: 3, hat: 'vurus', oda: .35 })
    else { cal('yutulma', { g: .72, onem: 3, hat: 'vurus', oda: .2 }); cal('derin', { g: .7, hiz: .9, t: an() + .39, hat: 'vurusBas', onem: 3 }) }
  }
  function guc(i = 0) {
    i = Math.max(0, i | 0)
    const t = an(), k = KARAR[olcekSimdi], d = [[0, 4, 7], [2, 4, 9], [3, 7, 10], [4, 7, 11]][i % 4]
    d.forEach((x, j) => cal(j < 2 ? 'saz' : 'kanun', { hat: 'vurus', g: .4 + .06 * j, hiz: k * derece(x) / (j < 2 ? 293.66 : 587.33), t: t + j * .075, pan: (j - 1) * .3, onem: 2, oda: .35 }))
    yolVer(.55, .3, .3); cal('dum', { g: .5, hat: 'bas', onem: 1 })
  }
  const oran_ = () => KARAR[olcekSimdi] / 293.66
  const kay = (k, a, b, sn) => { if (k && k.yon) { const p = k.yon.pan; p.cancelScheduledValues(k.t); p.setValueAtTime(a, k.t); p.linearRampToValueAtTime(b, k.t + sn) } }
  const calgi = (ad, taban, liste, ek) => { const t = an(); liste.forEach(([d, x, g], j) => cal(ad, { g, hiz: KARAR[olcekSimdi] * derece(d) / taban, t: t + x, pan: (j % 2 ? .25 : -.25), onem: 2, oda: .35, ...ek })) }
  /* Yankı seni geçti: gölge yanından öne geçer, iki pes ses sürter ve kesilir. */
  function gecti(pan = 0) {
    yolVer(.3, .55, .35); const y = pan < 0 ? -1 : 1
    kay(cal('gecti', { g: .78, hiz: oran_(), pan: y * .8, hat: 'vurus', onem: 3, oda: .22 }), -y * .8, y * .55, .42)
  }
  /* Fırlayıp büyükten parça kopardın: ıslak yırtılma, ardından ödül. av: artık o senin avın. */
  function kopar(pan = 0, av = false) {
    yolVer(.4, .34, .25)
    cal('yirtik', { g: .82, hiz: .94 + Math.random() * .1, pan: pan * .5, hat: 'vurus', onem: 3, oda: .12 }); cal('basvur', { g: .7, hiz: .92, hat: 'bas', onem: 2 })
    calgi('kanun', 587.33, av ? [[7, .22, .3], [9, .29, .3], [11, .36, .32], [14, .45, .36]] : [[7, .24, .28], [11, .33, .3]], { hat: 'vurus' })
  }
  /* Asılma ve iki elle çekme: çelik tel gerilir. sol, sag: ellerin gücü 0..1, ger: kopmaya yakınlık 0..1 */
  const telD = dongu(() => {
    const d = yeniDongu()
    d.y = [-1, 1].map(y => { const p = ac.createStereoPanner(); p.pan.value = y * .7; p.connect(d.cikis); d.ara.push(p); return dal(d, 'telGergi', p, 'lowpass', 500, 5) })
    d.t = osil(d, 6, d.cikis.gain); return d
  })
  function gerilim(sol = 0, sag = 0, ger = 0) {
    sol = sinir(sol); sag = sinir(sag); ger = sinir(ger)
    telD.sur(Math.max(sol, sag) > .02 && !geriAcik && !nefesAcik, (d, t) => {
      [sol, sag].forEach((e, i) => { const y = d.y[i]; kis(y.s.playbackRate, oran_() * (i ? 1.5 - .5 * ger * ger : 1) * (.82 + .3 * ger + .7 * ger * ger), .06, t); kis(y.sz.frequency, 340 + 420 * e + 3000 * ger * ger, .06, t); kis(y.g.gain, .66 * e * (.4 + .6 * ger), .05, t) })
      kis(d.t.s.frequency, 5 + 17 * ger, .08, t); kis(d.t.g.gain, .1 + .3 * ger, .08, t)
    })
  }
  let tutAn = -1
  function tutun(pan = 0) { if (an() - tutAn < .5) return; tutAn = an(); yolVer(.6); cal('metal', { g: .75, hiz: .58, c: 0, pan: pan * .6, onem: 2, oda: .2 }); cal('telKop', { g: .3, hiz: .62, pan: pan * .5, onem: 1 }); cal('basvur', { g: .5, hiz: 1.15, hat: 'bas', onem: 2 }) }
  function telKopar(pan = 0) { telD.sus(.008); cal('telKop', { g: .8, hiz: 1, pan: pan * .5, hat: 'vurus', onem: 3, oda: .3 }) }
  /* Sen ve geçmişin aynı şeyi birlikte kopardınız. */
  function ikiEl(buyuk = false) {
    telD.sus(.01); yolVer(.22, .7, .4)
    cal('ikiEl', { g: .8, hiz: oran_() * (buyuk ? .75 : 1), hat: 'vurus', onem: 3, oda: .35 }); cal('derin', { g: buyuk ? 1 : .8, hiz: buyuk ? .74 : 1.05, hat: 'vurusBas', onem: 3 })
    if (buyuk) cal('kirik', { g: .6, hiz: .52, hat: 'vurus', onem: 3, oda: .45 })
    calgi('saz', 293.66, [[0, .05, .5], [4, .09, .5], [7, .13, .52]], { hat: 'vurus' })
  }
  function tekEl(pan = 0) { yolVer(.35, .8, .3); cal('gicirti', { g: .8, hiz: .95, pan: pan * .4, hat: 'vurus', onem: 3, oda: .35 }); calgi('udTiz', 293.66, [[4, .82, .5], [1, 1.02, .55]], { hat: 'vurus' }) }
  /* Geçmişin "şimdi"ye yetişti. buyuk: tehlike, değilse davet. */
  function yetisti(buyuk) {
    const t = an(); yolVer(.6, .4); cal('tik', { g: .8, hiz: .78, hat: 'vurus', onem: 2, oda: .2 }); cal('tik', { g: .9, hiz: 1.02, t: t + .13, hat: 'vurus', onem: 2, oda: .2 })
    if (buyuk) { cal('zurna', { g: .5, hiz: oran_() * .5, t: t + .26, hat: 'vurus', onem: 2, oda: .3, pan: -.2 }); cal('zurna', { g: .42, hiz: oran_() * .5 * koma(5), t: t + .28, hat: 'vurus', onem: 2, oda: .3, pan: .2 }) }
    else calgi('kanun', 587.33, [[4, .26, .34], [7, .38, .4]], { hat: 'vurus' })
  }
  /* Yabancı deliğin gelişi: her huyun kendi ezgisi */
  function rakipGel(tip, pan = 0) {
    const t = an(), k = oran_(); yolVer(.45, .7, .4)
    if (tip === 'obur') { cal('homurtu', { g: .85, hiz: .95, pan: pan * .6, onem: 3, oda: .25 }); cal('zurna', { g: .34, hiz: k * .5, t: t + .5, pan: pan * .6, onem: 2, oda: .3 }) }
    else if (tip === 'hirsiz') { [[7, 0], [8, .1], [7, .2], [9, .36]].forEach(([d, x], j) => { cal('saz', { g: .34, hiz: k * derece(d) , t: t + x, pan: pan * (1 - .3 * j), onem: 2, oda: .2 }); cal('tek', { g: .3, hiz: 1.3, t: t + x, pan: pan * (1 - .3 * j), onem: 1 }) }) }
    else { for (const x of [0, .17]) cal('dum', { g: .9, hiz: .82, t: t + x, hat: 'bas', onem: 2 }); cal('zurna', { g: .5, hiz: k * .75, t: t + .04, pan: pan * .7, onem: 3, oda: .35 }); cal('zurna', { g: .55, hiz: k * .75 * koma(5), t: t + .4, pan: pan * .7, onem: 3, oda: .35 }) }
  }
  function rakipYut(oran = .7) {
    yolVer(.25, .55, .35); cal('yutRakip', { g: .85, hiz: 1.08 - .16 * sinir(oran), hat: 'vurus', onem: 3, oda: .22 })
    calgi('saz', 293.66, [[0, .36, .5], [4, .41, .5], [7, .46, .5]], { hat: 'vurus' }); calgi('kanun', 587.33, [[7, .53, .34], [9, .6, .3]], { hat: 'vurus' })
  }
  /* Geri sarma tutukluk yapar: saat kurulur gibi olur, diş atlar. Geçmişin senden büyük doğacak. */
  function riskli() {
    const t = an(), k = oran_(); yolVer(.4, .45, .3)
    cal('geriEm', { g: .32, hiz: 2.5, hat: 'vurus', onem: 3, oda: .1 })
    for (const [x, h] of [[.29, .7], [.37, .6]]) { cal('tik', { g: .7, hiz: h, t: t + x, hat: 'vurus', onem: 2, oda: .15 }); cal('ahsap', { c: 0, g: .3, hiz: h, t: t + x, hat: 'vurus', onem: 2 }) }
    cal('udTiz', { g: .6, hiz: k * .5, t: t + .3, hat: 'vurus', onem: 2, oda: .25 }); cal('udTiz', { g: .55, hiz: k * .5 * koma(5), t: t + .32, hat: 'vurus', onem: 2, oda: .25 })
  }
  function sarYok() { cal('tik', { g: .5, hiz: .62, onem: 1 }) }
  function rakipSilindi(pan = 0) { cal('zurna', { ters: .32, g: .34, hiz: 1.35, pan: pan * .7 || .001, hat: 'vurus', onem: 2, oda: .2 }) }
  function kurul(pan = 0) { cal('kurul', { g: .72, hiz: 1, pan: pan * .8 || .001, onem: 3, oda: .12 }) }
  function atil(pan = 0) { yolVer(.55); kay(cal('atil', { g: .72, hiz: .95, pan: pan * .8 || .001, onem: 3, oda: .15 }), sinir(pan * .9, -1, 1), sinir(-pan * .5, -1, 1), .4) }
  function ezil(pan = 0) { yolVer(.3, .4, .3); cal('carpma', { g: .85, hiz: 1, pan: pan * .4, hat: 'vurus', onem: 3, oda: .25 }); cal('derin', { g: .55, hiz: 1.2, hat: 'vurusBas', onem: 2 }) }
  function denk() { yolVer(.4, .2); cal('denk', { g: .8, hiz: oran_(), hat: 'vurus', onem: 3, oda: .2 }) }
  function artci() { cal('dalga', { g: .62, hiz: 1, onem: 2, oda: .15 }) }
  function patiKur(pan = 0) { cal('mirla', { g: .5, hiz: 1, pan: pan || .001, onem: 2, oda: .1 }) }
  function pati(vurdu, yakin = 0, pan = 0) {
    if (vurdu) { yolVer(.4, .22); cal('patiVur', { g: .85, pan: pan * .6, hat: 'vurus', onem: 3, oda: .12 }); return }
    cal('patiBos', { g: .5 + .25 * yakin, pan: pan || .001, onem: 2, oda: .15 }); if (yakin > .35) calgi('kanun', 587.33, [[7, .15, .22], [11, .22, .26]])
  }
  function zincirBitti(n) { if (n >= 6) calgi('kanun', 587.33, [[4, .02, .24], [2, .1, .22], [0, .18, .28]], { onem: 0 }) }
  function yankiSondu() { cal('sonme', { g: .4, hiz: 1.9, onem: 1, oda: .3 }) }
  function gucKacti() { cal('zerre', { ters: .7, g: .6, hiz: .8 * oran_(), onem: 1, oda: .3 }) }
  /* Tur başlar: bardağa kaşık değer. Yolculuk da bu sesle biter. */
  function basla() { cal('kasik', { g: .5, t: an() + .012, hat: 'vurus', onem: 2, oda: .35 }) }
  /* Ay düştü: dünya bir an susar, en derin vuruş, iki sekizli kanun, en sonda çok uzakta bir kaşık. */
  function kazandi() {
    const t = an(), v = t + .42
    for (const d of [cekimD, inceD, yankiD, dokulD, telD]) d.sus(.05)
    for (const p of [dunya.gain, dunyaBas.gain]) { p.cancelScheduledValues(t); kis(p, 0, .07, t); kis(p, 1, .5, v + 2.6) }
    muzikSus(); muzikSusturma = true
    cal('emil', { g: .5, hiz: 1.15, hat: 'vurus', onem: 3 })
    cal('derin', { g: 1.15, hiz: .56, t: v, hat: 'vurusBas', onem: 3 }); cal('akor', { g: 1, hiz: .5, t: v, hat: 'vurus', onem: 3, oda: .5 }); cal('akor', { g: .5, hiz: 1, t: v + .05, hat: 'vurus', onem: 3, oda: .5 })
    cal('kirik', { g: .5, hiz: .42, t: v + .01, hat: 'vurus', onem: 3, oda: .4 })
    for (let i = 0; i < 15; i++) cal('kanun', { g: .2 + .012 * i, hiz: derece(i) / 2, t: v + .55 + i * .085 - i * i * .0015, pan: -.7 + i * .1 || .001, hat: 'vurus', onem: 3, oda: .5 })
    cal('birles', { g: .42, hiz: .5, t: v + 1.75, hat: 'vurus', onem: 3, oda: .5 })
    cal('kasik', { g: .34, t: v + 5.2, hat: 'vurus', onem: 3, oda: 1 })
  }
  function tik() { cal('tik', { g: .42, hiz: .97 + Math.random() * .06, onem: 1 }) }

  /* ================= müzik ================= */
  /* Düyek usulü (düm tek . tek düm . tek .), on altılık adımlar, sekiz ölçü. */
  let adim = 0, sonrakiAdim = 0, hizi = 96, beklet = 0
  function muzikSus() { for (const k of [...calan]) if (k.grup === 'muzik') sokVe(k, .05); sonrakiAdim = 0; adim = 0 }
  function muzikBasla(sn) { beklet = an() + sn; adim = 0; sonrakiAdim = 0 }
  function muzik(olcek = 0, gerilim = 0, zincir = 0) {
    if (kapali || ac.state !== 'running') return
    const t = an()
    olcek = Math.round(sinir(olcek, 0, 5)); gerilim = sinir(gerilim); zincir = Math.max(0, zincir | 0)
    olcekSimdi = olcek
    kis(muzikInce.frequency, 30 + 620 * acSimdi * acSimdi, .3, t); kis(muzikYolu.gain, MUZIK * (1 - .45 * acSimdi) * (1 - .055 * olcek), .3, t)
    if (geriAcik || muzikSusturma || t < beklet) return
    if (!sonrakiAdim || sonrakiAdim < t - .15) sonrakiAdim = t + .03  // ilk giriş ya da uyuyan sekme
    const hedef = 94 + 3 * olcek + 38 * gerilim + Math.min(24, zincir) * .6
    while (sonrakiAdim < t + .13) {
      hizi += (hedef - hizi) * .06
      vurgu(adim, sonrakiAdim, olcek, gerilim, zincir)
      sonrakiAdim += 15 / hizi
      adim = (adim + 1) % 128
    }
  }
  function vurgu(a, t, o, ge, zn) {
    const olcu = a >> 4, s = a & 15, sek = s >> 1, tam = !(s & 1), ince = acSimdi > .6, k = KARAR[o], sal = () => .9 + Math.random() * .2
    const m = (ad, g, hiz = 1, pan = 0, x = 0) => cal(ad, { g: g * sal(), hiz, pan, t: t + x + (Math.random() - .5) * .006, hat: ad === 'dum' || ad === 'bendir' ? 'muzikBas' : 'muzik', onem: x < 0 ? 0 : ad === 'dum' ? 1 : 0, grup: 'muzik' })
    // vurmalı
    if (tam) {
      if ((sek === 0 || sek === 4) && (o > 0 || sek === 0 || ge > .3)) m('dum', (sek ? .55 : .7) * (o ? 1 : .7))
      if (sek === 1 || sek === 3 || sek === 6) m('tek', (o ? .5 : .3) * (sek === 6 ? 1.15 : .85), 1, .25)
      if (o >= 3 && sek === 0 && !(olcu & 1) && !ince) m('bendir', .75, 1.05 - .04 * o)
      if (o >= 4 && !ince && (sek & 1)) m('zil', .32, 1, -.4)
    } else if (!ince && (ge > .35 || o >= 2) && (s === 5 || s === 11 || s === 15 || (ge > .65 && (s === 3 || s === 13)))) m('tek', .16 + .16 * ge, 1.22, .35)
    if (olcu === 7 && s >= 12 && o >= 1 && !ince) m('tek', .2 + .07 * (s - 12), 1.1 + .04 * (s - 12), .2)
    // ud ezgisi
    const n = tam ? EZGI[olcu][sek] : '.'
    if (n !== '.' && (!ince || sek === 0)) {
      const f = k * derece(+n) / 2, uzun = EZGI[olcu][sek + 1] === '.' || sek === 7
      m(f > 210 ? 'udTiz' : 'ud', uzun ? .62 : .48, f / (f > 210 ? 293.66 : 146.83), -.18)
      if (o >= 4 && uzun && !ince) m('kanun', .2, f * 4 / 587.33, .4, .02)
      if (zn > 7 && uzun && !ince) m('kanun', .24, f * 2 / 587.33, .4, 7.5 / hizi)
    }
    // dem teli
    if (tam && (sek === 0 || (sek === 4 && o >= 2)) && o >= 1) m('ud', .55, k * derece(DEM[olcu]) / 4 / 146.83 * (k * derece(DEM[olcu]) / 4 < 62 ? 2 : 1), .05)
    // bağlama yürüyüşü
    if ((o >= 2 || ge > .5) && !ince) { const x = SAZ[olcu & 1][s]; if (x !== '.' && (s & 3 || ge > .2)) m('saz', (s & 3 ? .2 : .27) * (.8 + .5 * ge), k * derece(+x) / 293.66 * (x === '4' ? 1 : 1), .42) }
    if (o >= 3 && s === 0 && !(olcu & 1) && !ince) m('zemin', .34 + .06 * (o - 3), k * derece(DEM[olcu]) / 2 / 146.83)
  }

  function sessiz(b) { sustu = !!b; son.gain.cancelScheduledValues(an()); kis(son.gain, sustu ? 0 : 1, .015) }
  /* Yeni tur: süren her şeyi toplar, müziği baştan alır. */
  function yeniTur() {
    for (const d of [cekimD, inceD, geriD, yankiD, dokulD, telD]) d.sus()
    for (const k of [...calan]) sokVe(k, .05)
    nefesBitir()
    const t = an(); geriAcik = muzikSusturma = false; yolu = null; kisSon = 0; yankiSu = 0; kis(muzikBogma.frequency, 16000, .02); acSimdi = 0; kalpSonra = 0; olcekSimdi = 0; yogun = 0
    for (const p of [dunya.gain, dunyaBas.gain, muzikKis.gain, muzikBasKis.gain]) { p.cancelScheduledValues(t); kis(p, 1, .05, t) }
    muzikSus(); muzikBasla(.15); basla()
  }
  /* Kurulumu söker. ani: 20 ms, değilse yarım saniyede söner. Sonrası için oyunSesKur yeniden çağrılır. */
  function kapat(ani = false) {
    if (kapali) return
    kapali = true
    const tau = ani ? .005 : .12
    son.gain.cancelScheduledValues(an()); kis(son.gain, 0, tau)
    for (const d of [cekimD, inceD, geriD, yankiD, dokulD, telD]) d.sus(tau)
    for (const k of [...calan]) sokVe(k, tau)
    setTimeout(() => { for (const d of dugumler) try { d.disconnect() } catch { /* */ } tampon.clear() }, tau * 9000)
  }

  return {
    cekim, firlat, yut, dokulme, esYut, calindi, catlat, kir, aclik, geriBasla, geriSur, geriBit, nefes, yolSar, dondu, yanki, yankiYut, yankiSondu, buyume, kilpayi, gecti, kopar, gerilim, tutun, telKopar, ikiEl, tekEl, yetisti,
    rakipGel, rakipYut, rakipSilindi, kurul, atil, ezil, denk, artci, patiKur, pati, zincirBitti, gucKacti, basla, kazandi, olum, guc, tik, riskli, sarYok, muzik, kapat, sessiz, yeniTur,
    get sayi() { return calan.size + (cekimD.acik ? 3 : 0) + (inceD.acik ? 2 : 0) + (geriD.acik ? 2 : 0) + (yankiD.acik ? 3 : 0) }
  }
}
export { atolye as _atolye }
