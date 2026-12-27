/* Dalga biçimleri bu dosyada hesaplanıyor. Zaman çizelgesinde her sesin
   malzemesi, varyasyonu, hızı ve konumu korunuyor. */
const sinir = x => Math.min(1, Math.max(0, x))
function atolye(yolla) {
  const ORNEK = 32000, TAM = Math.PI * 2
  const sin = Math.sin, exp = Math.exp, min = Math.min, max = Math.max
  function rastgele(tohum) {
    return () => {
      tohum ^= tohum << 13
      tohum ^= tohum >>> 17
      tohum ^= tohum << 5
      return (tohum >>> 0) / 4294967296
    }
  }

  const sureler = {
    cay: 1.26, cam: .95, ahsap: .61, masa: 1.1, simit: .42, tas: .91, galata: 2.16,
    celik: 1.34, kopru: 2.7, halat: .48, tramvay: 1.52, su: .93, kagit: .52, yesil: .51,
    toz: .36, uzay: 1.32, dunya: 2.83, ay: 2.6, yarilma: 2.71, govde: 1.93, direnc: .54,
    marti: 1.51, kedi: .78, vapur: 2.4, zil: 1.31, basla: .73, son: 1.62, kutup: 1.14, panel: 1.267, sinyal: 1.007, serpinti: 1.49,
    es: 1.46, savrul: .49, kavus: 2.38, yutuldun: 1.31,
    kiril: .32, tiktak: .129, ince: .354, dem: .79, kanat: .74, geri: .71, sifir: .69
  }

  function bicim(tur, cesit) {
    const sure = sureler[tur]
    const a = new Float32Array(Math.ceil(sure * ORNEK))
    const r = rastgele(832459 + cesit * 13377 + tur.charCodeAt(0) * 9973)
    const tesaduf = (x, y) => x + (y - x) * r()

    // Sönümlü titreşim. Frekans aralıkları cismin malzemesine ve biçimine bağlı.
    function tik(t, f, gen, omur, yumusak = .0009) {
      if (f > ORNEK * .46) return
      const k = Math.floor(t * ORNEK), n = min(a.length - k, (omur * ORNEK * 7) | 0)
      const sonum = exp(-1 / (omur * ORNEK)), giris = exp(-1 / (yumusak * ORNEK))
      const c = 2 * Math.cos(TAM * f / ORNEK)
      let x = sin(TAM * f / ORNEK), y = 0, z = 1
      for (let i = 0; i < n; i++) {
        a[k + i] += gen * x * (1 - z)
        const o = c * x - y
        y = x
        x = o
        z *= giris
        gen *= sonum
      }
    }
    // Gerilerek bükülen yüzey, hava kabarcığı ve basınç darbesi.
    function kay(t, d, f0, f1, guc, sert = 3, titres = 0, giris = .02) {
      const k = Math.floor(t * ORNEK), n = Math.floor(d * ORNEK)
      let faz = 0, dalga = 0, f = f0, fark = 0, egim = 0
      for (let i = 0; i < n && k + i < a.length; i++) {
        const u = i / n
        dalga = .974 * dalga + (r() - .5) * .026
        // 16 örnekte bir üç noktadan geç. Basınç eğrisi ve fazı
        // korunurken her örnek için kesirli üs hesaplanması gerekmez.
        if (!(i & 15)) {
          const orta = f1 + (f0 - f1) * max(0, 1 - (i + 8) / n) ** sert
          const son = f1 + (f0 - f1) * max(0, 1 - (i + 16) / n) ** sert
          egim = (f - 2 * orta + son) / 64
          fark = (orta - f) / 8 - 3.5 * egim
        }
        faz += TAM / ORNEK * f * (1 + dalga * titres)
        a[k + i] += guc * min(1, u / giris) * (1 - u) ** 2 * sin(faz)
        f += fark
        fark += egim
      }
    }
    // İki alçak geçiren süzgecin farkı. Son parametre ile ağırlık merkezi
    // zamanla alçalabilir veya keskinleşebilir.
    function doku(t, d, alt, ust, gen, giris = .01, kayma = 0) {
      const k = Math.floor(t * ORNEK), n = Math.floor(d * ORNEK)
      const h = 1 - exp(-TAM * ust / ORNEK), l = 1 - exp(-TAM * alt / ORNEK)
      const olcek = gen / Math.sqrt(max(.003, h - l))
      let x = 0, y = 0
      for (let i = 0; i < n && k + i < a.length; i++) {
        const u = i / n, v = r() * 2 - 1, b = 1 + kayma * u
        x += (v - x) * (h * b)
        y += (v - y) * (l * b)
        a[k + i] += (x - y) * olcek * min(1, u / giris) * (1 - u * u) ** 2
      }
    }
    function darbe(t, guc, alt = 50, d = .46) {
      kay(t, d, alt * 3.1, alt, guc, 11, .27, .012)
      doku(t, d * .97, 28, alt * 3, guc * .54, .018, -.47)
      doku(t, .045, 130, 2300, guc * .36)
    }
    // Bakış çizgisini geçen çekim merkezi. Kaynak yaklaşırken öndeki
    // basınç sırtları sıklaşır. Arkasındaki türbülansın perdesi düşer.
    function gecis(t, d, f, g, kisa) {
      const k = Math.floor(t * ORNEK), n = Math.floor(d * ORNEK)
      let faz = 0, ince = 0, govde = 0, kalin = 0, kipirti = 0
      for (let i = 0; i < n && k + i < a.length; i++) {
        const u = i / n, x = 11 * (u - (kisa ? .394 : .561))
        const yakin = 1 / Math.sqrt(1 + x * x)
        const oran = 1 / (1 + (kisa ? .504 : .323) * x * yakin)
        const v = r() * 2 - 1
        ince += (v - ince) * (.136 + .52 * yakin * yakin)
        govde += (v - govde) * (.062 * oran)
        kalin += (v - kalin) * .013
        kipirti += (v - kipirti) * .005
        faz += TAM / ORNEK * f * oran * (.83 + .35 * yakin + kipirti)
        const p = sin(faz)
        const b = (govde - kalin) * 2.71 + (ince - govde) * (.091 + .32 * yakin)
        const zarf = yakin * min(1, 7 * u, 3.7 * (1 - u))
        a[k + i] += g * zarf * (.52 * p + .73 * p * p * p + b)
      }
    }
    function su(t, g) {
      doku(t, .72, 215, 1910, .36 * g, .28, -.72)
      doku(t + .08, .54, 1310, 8530, .16 * g, .13, -.4)
      for (let i = 0; i < 74; i++) {
        const u = r(), f = 210 + (r() ** 2) * 3100
        kay(t + u * .59, tesaduf(.011, .09), f, f * 1.57, g * (.7 - u) ** 2 * r() * .87, 1.7, .34, .045)
      }
      kay(t + .23, .22, 171, 364, .17 * g, 1, .92, .08)
    }
    function porselen(t, f, g) {
      tik(t, f, g, .119)
      tik(t + .0004, f * 1.017, g * .38, .093)
      tik(t, f * 2.38, g * .48, .066)
      tik(t, f * 4.14, g * .36, .031)
      tik(t, f * .437, g * .22, .037)
      doku(t, .036, 580, 9500, g * .47)
    }
    function cam(t, g) {
      const f = tesaduf(1710, 1990)
      porselen(t, f, g)
      tik(t + .009, f * 1.48, g * .62, .087)
      doku(t + .046, .19, 2100, 12100, g * .62, .018, -.5)
      doku(t + .048, .09, 120, 2600, g * .82)
      for (let i = 0; i < 38; i++) {
        const u = r() ** 2, x = t + .048 + u * .54, z = tesaduf(1800, 7520)
        const v = g * (.5 + r()) * (.44 - .28 * u)
        tik(x, z, v, tesaduf(.009, .049))
        tik(x, z * 1.88, v * .51, .015)
        doku(x, .012, 2800, 10000, v * .37)
        if (i % 5 === 0) tik(x + .072, z, v * .5, .024)
      }
    }
    function catir(t, d, g, iri) {
      const n = iri ? 45 : 21
      for (let i = 0; i < n; i++) {
        const p = r(), x = t + d * p * p, f = iri ? tesaduf(152, 459) : tesaduf(550, 1670)
        const v = g * (1.17 - p) * tesaduf(.2, 1)
        doku(x, .019 + .038 * r(), 410, tesaduf(2600, 8400), v, .021, -.59)
        tik(x, f, v * .72, .013)
        tik(x, 2.76 * f, v * .42, .008)
      }
    }
    function kaya(t, g, buyuk) {
      darbe(t, g, buyuk ? 47 : 72, buyuk ? .86 : .38)
      doku(t, buyuk ? 1.31 : .48, 80, 720, .89 * g, .029, -.59)
      for (let i = 0; i < (buyuk ? 116 : 49); i++) {
        const u = r(), x = t + u * u * (buyuk ? 1.47 : .57)
        const f = tesaduf(125, 1023), v = g * (.72 - .54 * u) * r()
        doku(x, .029 + r() * .069, 125, f * 4, v)
        tik(x, f * .76, v, tesaduf(.006, .018))
        tik(x, f * 1.87, v * .4, .008)
        if (i % 5 === 0) doku(x + .03, .037, 1600, 8200, .29 * v)
      }
    }
    function tel(t, d, f, g) {
      kay(t, d, f, f * .46, g, 1.66, .83, .056)
      kay(t, d, f * 1.017, f * .53, g * .55, 1.89, .76, .062)
      kay(t, d * .8, f * 3.77, f * 1.31, g * .31, 1.71, .6, .084)
      doku(t, d * .62, 225, 3760, g * .47, .15, -.71)
    }
    function metal(t, f, g) {
      const kipler = [1, 1.684, 2.773, 4.292, 6.337, 9.285, 13.761, 22.179, 31.78]
      for (let i = 0; i < kipler.length; i++) {
        const x = f * kipler[i] * tesaduf(.984, 1.015)
        tik(t, x, g * tesaduf(.61, 1.04) / (1 + i * .38), .26 / (1 + i * .26))
        tik(t + .0025, x * 1.013, g * .44 / (1 + i * .42), .17 / (1 + i * .19))
      }
      doku(t, .091, 230, 7160, .94 * g, .014, -.7)
    }
    function seslen(t, d, f, g, tur) {
      const k = Math.floor(t * ORNEK), n = Math.floor(d * ORNEK)
      let faz = 0, gurultu = 0
      for (let i = 0; i < n && k + i < a.length; i++) {
        const u = i / n
        gurultu = gurultu * .951 + (r() - .5) * .049
        const e = sin(Math.PI * u ** .8)
        let perde, govde
        if (tur === 'vapur') {
          perde = .981 + .022 * min(1, u * 8) + gurultu * .025 - .029 * u * u
          faz += TAM * perde * f / ORNEK
          govde = sin(faz) + .58 * sin(2 * faz) + .42 * sin(3 * faz) + .31 * sin(4 * faz) + .11 * sin(8 * faz)
        } else if (tur === 'kedi') {
          perde = .83 + .49 * sin(Math.PI * u ** .58) - .12 * u + .013 * sin(36 * u) + .11 * gurultu
          faz += TAM * perde * f / ORNEK
          govde = sin(faz) + .6 * sin(2 * faz) + e * sin(3 * faz) * .53 + .27 * sin(4 * faz) + (1 - e) * sin(6 * faz) * .13
        } else {
          perde = .83 + .43 * sin(Math.PI * u ** .68) - .15 * u + .031 * sin(29 * u) + .29 * gurultu
          faz += TAM * perde * f / ORNEK
          govde = sin(faz) + .51 * sin(2 * faz) + .14 * sin(3 * faz) + .28 * sin(1.038 * faz)
        }
        a[k + i] += govde * e * (.89 + 1.18 * gurultu) * g
      }
    }

    switch (tur) {
      case 'cay':
        cam(.017, .77)
        su(.075, 1.62)
        darbe(.138, .55, 78)
        break
      case 'cam':
        cam(.005, .91)
        darbe(.063, .37, 91)
        break
      case 'dem':
      case 'sifir':
        porselen(.019, 1671, .84)
        porselen(.072, 2661, .29)
        tik(.018, 261, .58, .028)
        doku(.018, .077, 71, 1280, .52)
        if (tur === 'dem') su(.07, .57)
        break
      case 'tiktak':
        // Mekanik saatin çelik kaçış kolu, ardından kasadan geri vuran tık.
        doku(.002, .012, 923, 9753, .479)
        tik(.003, 3724, .478, .00176)
        tik(.005, 1196, .26, .0044)
        doku(.012, .008, 740, 3841, .38)
        tik(.016, 1887, .347, .0037)
        break
      case 'ince':
        doku(.003, .026, 720, 7388, .34)
        porselen(.005, 2417, .28)
        tik(.042, 4871, .158, .027)
        doku(.031, .15, 82, 261, .18)
        break
      case 'simit':
        catir(.004, .29, 1, false)
        doku(.032, .22, 730, 6500, .34)
        darbe(.025, .39, 133, .21)
        break
      case 'ahsap':
      case 'masa': {
        const buyuk = tur === 'masa'
        const f = buyuk ? 126 : tesaduf(171, 263)
        const x = buyuk ? .14 : .027
        if (buyuk) {
          kay(.002, .26, 374, 672, .42, 1.53, 1.3, .36)
          catir(.016, .17, .38, true)
          catir(.394, .44, .81, true)
          darbe(.492, .69, 72, .41)
        }
        catir(x, .37, .83, true)
        tik(x, f, .84, .064)
        tik(x, f * 2.82, .54, .041)
        tik(x, f * 5.28, .48, .019)
        darbe(x + .015, .93, buyuk ? 59 : 92, buyuk ? .71 : .35)
        break
      }
      case 'tas':
      case 'galata':
        kaya(.012, 1, tur === 'galata')
        if (tur === 'galata') {
          kaya(.338, .82, true)
          darbe(.641, 1.07, 36, 1.28)
          doku(.389, 1.7, 320, 7100, .27, .12, -.84)
        }
        break
      case 'halat': {
        // Önce demetteki ince teller çözülür. Son lif kopunca ankraj
        // darbe alır, boşta kalan tel gerilimini hızla kaybeder.
        const ilk = tesaduf(157, 199), son = tesaduf(61, 78), sertlik = tesaduf(7.3, 10.9)
        doku(.001, .017, 940, 9470, .82, .046, -.68)
        for (let i = 0; i < 6; i++) {
          const t = tesaduf(.002, .019), f = tesaduf(1360, 4860)
          doku(t, tesaduf(.004, .016), 1730, 8470, .36)
          tik(t, f, .27, tesaduf(.002, .01), .0003)
        }
        doku(.007, .054, 222, 3750, .77, .018, -.8)
        doku(.015, .173, 44, 391, .61, .054, -.59)
        // Eğilme sertliği üst titreşimlerin gerilimden daha az etkilenmesine
        // yol açar. Bu yüzden üstler farklı hızda iner ve daha erken söner.
        for (const k of [1, 2, 3, 5, 8, 12, 17]) {
          const b = (sertlik * k) ** 2, d = .467 / (1 + .088 * k ** 1.38)
          const f0 = k * Math.sqrt(ilk * ilk + b), f1 = k * Math.sqrt(son * son + b)
          kay(.006 + .004 * r(), d, f0, f1, .97 / k ** .72, 1 + d * 24, .31 + .049 * k, .0025 / d)
        }
        kay(.028, .439, ilk * .69, son * .79, .46, 2.9, .87, .081)
        doku(.046, .306, 93, 1020, .19, .18, -.73)
        break
      }
      case 'celik':
      case 'tramvay':
      case 'govde':
      case 'kopru': {
        const buyuk = tur === 'kopru' || tur === 'govde'
        const f = buyuk ? 83 : tesaduf(149, 252)
        tel(.003, buyuk ? 1.32 : .66, f * 3.3, .61)
        metal(.067, f, .74)
        darbe(.095, .85, buyuk ? 42 : 71, buyuk ? 1.46 : .63)
        if (buyuk) {
          tel(.21, 1.41, 156, .84)
          for (let i = 0; i < 6; i++) {
            const x = .32 + i * .128 + r() * .1
            kay(x, .23, tesaduf(460, 970), 82, .45, 4, .28)
            metal(x, tesaduf(96, 319), .27)
          }
          if (tur === 'govde') su(.84, 1.4)
          if (tur === 'kopru') {
            darbe(.90, .95, 34, 1.68)
            metal(1.12, 58, .66)
            doku(1.04, 1.52, 68, 2780, .51, .074, -.81)
          }
        } else if (tur === 'tramvay') {
          metal(.14, 724, .44)
          metal(.26, 721, .34)
        }
        break
      }
      case 'su': su(.005, 1.13); break
      case 'kagit':
      case 'yesil':
      case 'toz':
        doku(.004, sure * .96, 540, 6610, .48, .31, -.86)
        for (let i = 0; i < 16; i++) {
          doku(r() * sure * .63, tesaduf(.016, .128), 1160, 9160, .36 * r(), .24)
        }
        if (tur === 'kagit') catir(.013, .19, .44, false)
        if (tur === 'yesil') doku(.072, .19, 113, 1380, .45)
        break
      case 'es':
        // Suyun öbür ucundan kabaran ilk basınç. İnce serpinti,
        // kıyıdan geri dönen daha koyu yankının önünde kalır.
        doku(.004, .96, 230, 2070, .44, .47, -.75)
        gecis(.01, .81, 184, .89, false)
        darbe(.454, .66, 64, .86)
        doku(.527, .81, 78, 682, .75, .16, -.76)
        kay(.624, .78, 214, 68, .39, 3.7, 1.3, .19)
        break
      case 'savrul':
        gecis(.001, .484, 123, 1, true)
        doku(.011, .369, 380, 3710, .62, .43, -.75)
        doku(.15, .318, 58, 473, .62, .039, -.71)
        break
      case 'yutuldun':
        // Basınç tek noktada söner. İncelen hışırtının ardından
        // darbenin üst bileşenleri bas sönmeden önce kaybolur.
        doku(.001, .147, 440, 4910, .48, .56, -.71)
        kay(.006, .334, 931, 152, .48, 2.9, 1.19, .17)
        darbe(.092, 1.12, 53, .86)
        kay(.095, .75, 337, 82, .71, 4.7, .53, .008)
        doku(.098, .561, 138, 979, .74, .025, -.89)
        kay(.112, 1.133, 106, 28, .71, 2.6, .42, .06)
        doku(.216, .89, 42, 260, .47, .105, -.76)
        break
      case 'kavus': {
        // Son yaklaşımda sıkışıp birleşen dalga, ardından genişleyen
        // bir basınç cephesi. Üst bileşenler küçük hoparlörde de kalır.
        let faz = 0
        const n = Math.floor(.322 * ORNEK)
        for (let i = 0; i < n; i++) {
          const t = i / ORNEK, u = min(1, t / .061)
          const y = max(0, t - .061)
          faz += TAM / ORNEK * (76 + 326 * u * u * u) * exp(-5 * y)
          const p = sin(faz)
          a[i] += u * exp(-23 * y) * (.8 * p + .6 * p * p * p)
        }
        doku(.004, .125, 516, 6142, .58, .39, -.66)
        darbe(.053, 1.24, 41, 1.53)
        doku(.061, .212, 238, 4420, 1.03, .012, -.81)
        kay(.066, 1.12, 417, 83, .87, 7.1, .73, .005)
        kay(.073, .676, 923, 163, .49, 9.1, 1.3, .006)
        doku(.081, 1.47, 75, 623, .96, .064, -.84)
        doku(.186, 1.65, 263, 2927, .43, .15, -.91)
        doku(.259, 1.65, 31, 218, .93, .091, -.66)
        kay(.293, 1.65, 87, 37, .52, 4.8, 1.46, .13)
        break
      }
      case 'uzay':
      case 'dunya':
      case 'ay': {
        const buyuk = tur !== 'uzay'
        const x = buyuk ? .31 : .083
        doku(0, x * 1.8, 89, 1350, .47, .69, -.74)
        kay(0, x * 1.5, 61, 217, .52, .37, .7, .5)
        darbe(x, buyuk ? .974 : 1.37, buyuk ? 37 : 64, sure * .84)
        kay(x, sure * .79, 141, 27, .42, 3, .86)
        kay(x, sure * .73, 102, 24, .61, 4, .22)
        if (tur === 'dunya') {
          kaya(x, .69, true)
          tel(x + .14, 1.09, 157, .33)
          // Uzakta esneyen yörünge parçalarının metal sürtünmesi.
          doku(.466, 1.53, 216, 2157, .31, .444, -.59)
          for (let j = 0; j < 19; j++) {
            const p = r(), f = 202 + r() * 813
            kay(.381 + 1.28 * p, .246 + .66 * r(), f, .51 * f, .066 + r() * .131, 2.7, .55, .084)
          }
        } else if (tur === 'ay') {
          doku(x, .3, 160, 4600, .48)
          doku(x + .031, .832, 201, 1303, .516, .11, -.57)
          for (let i = 0; i < 34; i++) {
            const p = r()
            tik(x + p * p * .97, tesaduf(670, 3610), .11 * (1 - p), .22, .032)
          }
          // Basınç darbesinin birkaç milisaniye arayla kırdığı kabuk.
          // Alt frekanslar zayıf kaldığında darbe bu çatlaklardan okunur.
          doku(x + .009, .452, 168, 877, .67, .037, -.61)
          kay(x + .005, .487, 468, 161, .48, 2.71, .79, .016)
          for (let j = 0; j < 7; j++) {
            const f = 211 + 239 * r()
            tik(x + .004 + r() * .041, f, .21 + .11 * r(), .05 + .12 * r(), .005)
          }
        }
        break
      }
      case 'yarilma': {
        // Önce yüzeyde ince çatlaklar. Kamalar birbirinden ayrıldıkça
        // temaslar sıklaşır, sürtünme ve kırıntılar geriden gelir.
        doku(.003, .94, 243, 2986, .42, .64, -.52)
        for (let i = 0; i < 47; i++) {
          const q = r(), t = .016 + (1 - q * q) * .77
          const f = tesaduf(465, 1984)
          const v = tesaduf(.12, .41)
          doku(t, tesaduf(.021, .07), 760, 7180, v, .013, -.67)
          tik(t, f, v, tesaduf(.018, .054))
          tik(t + .007, f * 1.903, v * .32, .073)
        }
        kaya(.658, .78, true)
        doku(.663, 1.55, 366, 2090, .74, .077, -.83)
        kay(.69, 1.54, 277, 41, .58, 3.3, 1.43)
        kay(.81, 1.38, 344, 95, .25, 2.9, 1.64)
        for (let i = 0; i < 82; i++) {
          const q = r(), t = .87 + 1.45 * q * q, f = tesaduf(284, 1568)
          const v = tesaduf(.025, .17) * (1 - q * .69)
          kay(t, .19 + .51 * r(), f, .58 * f, v, 1.43, .48, .12)
          doku(t, .048, 960, 4280, v)
        }
        break
      }
      case 'direnc':
        tel(.004, .47, tesaduf(201, 292), .84)
        catir(.026, .28, .29, true)
        break
      case 'vapur':
        seslen(.003, 1.86, 117, .68, tur)
        seslen(.082, 1.69, 151, .41, tur)
        doku(.021, 1.84, 131, 618, .32, .28)
        break
      case 'marti':
        seslen(.024, .56, 1010, .67, tur)
        seslen(.634, .33, 968, .55, tur)
        seslen(1.04, .31, 891, .42, tur)
        break
      case 'kedi':
        seslen(.009, .609, 489, .79, tur)
        doku(.003, .61, 980, 5730, .134, .24)
        break
      case 'zil':
        metal(.003, 814, .72)
        metal(.236, 816, .47)
        break
      case 'kiril': catir(.004, .24, .85, true); break
      case 'kanat':
        for (let i = 0; i < 3; i++) {
          doku(.002 + .203 * i, .23, 162, 2390, .71 - .14 * i, .21, -.72)
          doku(.081 + .203 * i, .12, 289, 1870, .36, .27, -.69)
        }
        break
      case 'serpinti': {
        // Kıçtan pruvaya kayan su tabakası yırtılırken ağırlıkla küçük
        // kabarcıklar kalır. Sudan çıkışın sonundaki damlalar birbirinden ayrı.
        doku(.007, 1.28, 237, 2740, .69, .232, -.54)
        doku(.041, .68, 489, 7380, .32, .41, -.89)
        doku(.281, 1.18, 1093, 8300, .36, .144, -.61)
        for (let j = 0; j < 9; j++) {
          const t = .133 + j * .112 + r() * .076
          doku(t, .173 + .14 * r(), 175, 1834 + 2488 * r(), .46 * (1 - .073 * j), .198, -.82)
        }
        for (let j = 0; j < 94; j++) {
          const t = r(), f = 291 + 3760 * r() ** 2
          kay(.156 + 1.14 * t, .018 + .071 * r(), f, f * 1.38, .041 + .155 * r(), 1.16, .17, .029)
        }
        break
      }
      case 'sinyal': {
        // Antene yaklaşırken kayan taşıyıcı. Bağlantı kopunca aralar
        // uzar ve gürültü perdeyi örter.
        let faz = 0, kis = 0, k = 0, iz = 0
        for (let i = 0; i < a.length; i++) {
          const t = i / ORNEK, x = (t - .534) * 6.1
          const yakin = 1 / Math.sqrt(1 + x * x)
          const aralik = .36 + .58 * t
          if (!(i % 351)) k = r() < aralik ? 0 : 1
          iz += (k - iz) * .024
          kis += (r() - .5 - kis) * .029
          const f = 637 + 654 * (.84 - x * yakin) + 84 * iz + 256 * kis
          faz += TAM * f / ORNEK
          const buzu = sin(faz + .73 * sin(faz * .291 + 12 * kis))
          const zarf = min(1, 6 * t, 3.91 * (sure - t)) * yakin
          a[i] += zarf * (.067 + .179 * iz) * (.54 * buzu + .46 * buzu ** 3)
        }
        doku(.024, .943, 237, 3810, .134, .514, -.25)
        for (let j = 0; j < 31; j++) {
          const p = r()
          doku(.83 - .693 * p * p, .009 + .081 * r(), 1650, 8143, .166 * r(), .028, -.57)
        }
        break
      }
      case 'panel': {
        // Birbirine ters katlanan iki güneş kanadının dişlileri.
        // Mafsalların açıldığı an paneli tutan ince bağlar sırayla kopar.
        kay(.016, .346, 222, 519, .45, 1.42, .62, .074)
        kay(.072, .344, 316, 727, .19, 1.96, .8, .052)
        doku(.065, .431, 620, 4190, .27, .124)
        for (let i = 0; i < 19; i++) {
          const t = .089 + i * .0144 + .074 * r()
          doku(t, .021, 710, 4986, .06 + r() * .127, .0014)
        }
        for (let i = 0; i < 2; i++) {
          const ac = .282 + i * .103
          for (let j = 0; j < 3; j++) {
            const t = ac + .0233 * j
            metal(t, 227 - 68 * i + 43.28 * j, .43 - .065 * j)
            tik(t, 1327 + 941 * r(), .18, .163 - .034 * j)
            doku(t, .063, 129, 4255, .42, .0026)
          }
          tel(ac + .119, .634, 439 - 106 * i, .38)
        }
        break
      }
      case 'kutup':
        // Halkanın iki kutbu açılırken önce dar ve hızlı bir basınç,
        // sonra incelerek dağılan, aralıklı bir hava sürtünmesi duyulur.
        doku(.002,.778,77,1060,.59,.257,.19)
        kay(.021,.663,49,166,.596,1.22,.48,.41)
        doku(.067,.36,840,8920,.18,.58,-.41)
        gecis(.038,.801,209,.583,true)
        kay(.197,.794,273,41,.501,4.13,.94,.058)
        doku(.203,.904,83,542,.465,.083,-.72)
        doku(.219,.667,630,3490,.294,.115,-.647)
        for(let i=0;i<11;i++){
          const bas=.273+tesaduf(.0,.38)
          doku(bas,tesaduf(.034,.271),422,tesaduf(1500,5800),.103,.23,-.76)
        }
        break
      case 'son':
        doku(.003, 1.31, 28, 359, .46, .36, -.91)
        kay(.007, 1.53, 103, 28, .86, 4, .44, .18)
        // Küçük hoparlörler de alçalan basınç sesini taşısın.
        doku(.034, 1.26, 126, 1280, .318, .31, -.88)
        kay(.1, 1.31, 277, 58, .33, 4.3, .55, .15)
        break
      default:
        doku(.004, .66, 47, 731, .67, .55, -.84)
        doku(.069, .49, 420, 5410, .28, .69, -.92)
        kay(.028, .53, 241, 35, .79, 5, .23, .26)
        if (tur === 'geri') a.reverse()
    }

    // Kısa yansımalar ve 24 Hz altındaki DC kaymanın temizlenmesi.
    const e1 = 609 + cesit * 43, e2 = 1489 + cesit * 67
    let x = 0, tepe = .001, enerji = 0
    for (let i = 0; i < a.length; i++) {
      let y = a[i]
      if (i >= e1) y += .154 * a[i - e1]
      if (i >= e2) y -= .101 * a[i - e2]
      x += .0047 * (y - x)
      y = (y - x) * min(1, i / 62, (a.length - 1 - i) / 810)
      tepe = max(tepe, Math.abs(y))
      enerji += y * y
      a[i] = y
    }
    if (tur === 'kavus') {
      // Ana darbe ortada, iki yamacın farklı uzaklıklardaki yansımaları
      // sağa ve sola açılır. Gecikmiş dalgalarda tizler daha çabuk söner.
      const b = new Float32Array(a.length * 2)
      const g = min(1.54 / tepe, .176 / Math.sqrt(enerji / a.length))
      for (let j = 0; j < 2; j++) {
        const k = j * a.length
        b.set(a, k)
        for (let h = 0; h < 5; h++) {
          const dx = [.091, .174, .311, .491, .763][h]
          const ilk = Math.round(dx * ORNEK * (1 + (j - .5) * (h % 2 ? -.39 : .33)))
          const v = .33 / (1 + .251 * h), f = .43 / (1 + .87 * h)
          let dusuk = 0
          for (let i = ilk; i < a.length; i++) {
            dusuk += (a[i - ilk] - dusuk) * f
            b[k + i] += v * dusuk
          }
        }
        for (let i = 0; i < a.length; i++)
          b[k + i] = Math.tanh(g * b[k + i] * min(1, (a.length - 1 - i) / 4821))
      }
      return b
    }
    const g = min(1.76 / tepe, .195 / Math.sqrt(enerji / a.length))
    for (let i = 0; i < a.length; i++) {
      // |v| en çok 1,76. Bu aralıkta tanh için kesirli yaklaşımın
      // mutlak hatası tek duyarlığa yuvarlama öncesi 2,5e-9 altında.
      const v = g * a[i], w = v * v
      a[i] = v * (135135 + w * (17325 + w * (378 + w))) / (135135 + w * (62370 + w * (3150 + w * 28)))
    }
    return a
  }

  function ruzgar(tur) {
    // Birbirinden bağımsız, eşit güçte çapraz geçişli iki kanal.
    const n = tur === 'kiyi' ? 111937 : tur === 'cekim' ? 85567 : 75107
    const a = new Float32Array(2 * n), ek = 6400
    const r = rastgele(n)
    let enerji = 0
    for (let j = 0; j < 2; j++) {
      let dusuk = 0, orta = 0, yuksek = 0, dis = 0, dalga = 0
      const b = new Float32Array(n + ek)
      for (let i = 0; i < n + ek; i++) {
        const g = 2 * r() - 1
        dalga += .00024 * (r() * 2 - 1 - dalga)
        const kuvvet = .87 + min(.42, max(-.42, 38 * dalga))
        dis += (g - dis) * .009
        dusuk += (g - dusuk) * .033
        orta += (g - orta) * (.107 + .028 * kuvvet)
        yuksek += (g - yuksek) * (.56 + .24 * kuvvet)
        if (tur === 'kiyi') b[i] = ((orta - dusuk) * .66 + (yuksek - orta) * .059) * kuvvet
        if (tur === 'cekim') b[i] = ((orta - dis) * .74 + (yuksek - orta) * .138) * kuvvet
        if (tur === 'cekirdek') b[i] = ((dusuk - dis) + .061 * (orta - dusuk)) * kuvvet
      }
      for (let i = 0; i < n; i++) {
        const w = i * Math.PI * .5 / ek
        const x = i < ek ? b[i] * sin(w) + b[i + n] * Math.cos(w) : b[i]
        a[n * j + i] = x
        enerji += x * x
      }
    }
    const olcek = .159 / Math.sqrt(enerji / a.length)
    for (let i = 0; i < a.length; i++) a[i] *= olcek
    return a
  }

  // Kenti çok hızlı sararken basınç darbeleri tiz bir ıslığa dönüşmesin.
  // 10 ms aralıklı kesitleri iki kanalda aynı noktadan al, ortak dalga
  // biçimlerinin en iyi örtüştüğü yerde çapraz geçir ve ters sıraya koy.
  function daralt(a, kanal) {
    const n = a.length / kanal, atim = 320, boy = Math.round(n * kesitOrani)
    const b = new Float32Array(boy * kanal)
    let once = 0
    for (let k = 0; k < boy; k += atim) {
      const h = min(atim, boy - k)
      const hedef = Math.round((k + atim) / kesitOrani) - atim
      let en = -1, sec = hedef
      if (hedef + atim + 144 < n) {
        for (let t = hedef - 144; t <= hedef + 144; t += 6) {
          let xx = .0001, yy = .0001, xy = 0
          for (let i = 0; i < h; i += 5) {
            const x = a[once + i], y = a[t + i]
            xx += x * x
            yy += y * y
            xy += x * y
          }
          const benzer = xy / Math.sqrt(xx * yy) - .00042 * Math.abs(t - hedef)
          if (benzer > en) { en = benzer; sec = t }
        }
      }
      for (let i = 0; i < h; i++) {
        const z = i / h, w = z * z * (3 - 2 * z)
        const olcek = 1 / Math.sqrt(1 - 2 * w * (1 - w) * (1 - max(en, 0)))
        for (let j = 0; j < kanal; j++) {
          const x = once + i < n ? a[once + i + j * n] : 0
          const y = sec + i < n ? a[sec + i + j * n] : 0
          b[(j + 1) * boy - k - i - 1] = min(.97, max(-.97, ((1 - w) * x + w * y) * olcek))
        }
      }
      once = sec + atim
    }
    return b
  }
  const kesitOrani = 3 / 8
  const daralan = new Set(['es', 'savrul', 'kavus', 'yutuldun', 'yarilma', 'kutup', 'panel', 'serpinti', 'sinyal', 'kanat', 'dunya'])
  if (yolla) {
    const ilk = ['basla', 'ince', 'tiktak', 'toz']
    for (const k of ilk) yolla(k, bicim(k, 0))
    for (const k of ['kiyi', 'cekim', 'cekirdek']) yolla(k, ruzgar(k))
    for (const k of Object.keys(sureler)) {
      if (ilk.includes(k)) continue
      const a = bicim(k, 0)
      if (daralan.has(k)) yolla('-' + k, daralt(a, k === 'kavus' ? 2 : 1))
      yolla(k, a)
    }
    for (const k of ['cam', 'ahsap', 'tas', 'celik', 'halat', 'su', 'simit', 'toz', 'yesil', 'direnc']) {
      yolla(k + 1, bicim(k, 1))
      yolla(k + 2, bicim(k, 2))
    }
  }
  return { bicim, ruzgar, sureler, daralt, daralan, kesitOrani }
}

const onemli = new Set(['cay', 'masa', 'tramvay', 'govde', 'galata', 'kopru', 'dunya', 'ay', 'yarilma', 'es', 'savrul', 'kavus', 'yutuldun', 'kutup'])
const seviye = {
  cay: .61, cam: .42, ahsap: .49, masa: .77, simit: .32, tas: .51, galata: .83,
  celik: .36, kopru: .84, halat: .48, tramvay: .55, su: .42, kagit: .24, yesil: .26,
  toz: .2, uzay: .55, dunya: .88, ay: .88, yarilma: .72, govde: .72, direnc: .29,
  marti: .16, kedi: .28, vapur: .32, zil: .26, basla: .35, son: .42, kutup: .325, panel: .42, sinyal: .138, serpinti: .421,
  es: .51, savrul: .57, kavus: .86, yutuldun: .81,
  kiril: .34, tiktak: .115, ince: .193, dem: .34, kanat: .24, geri: .35, sifir: .32
}
const bekleme = {
  direnc: .31, marti: 1.7, kedi: .9, vapur: 2.1, zil: .46, kanat: .31, geri: .42,
  basla: .53, tiktak: .147, ince: .251, dem: .41, sifir: .59, son: 1.5, masa: .28, cam: .092, su: .17,
  es: .66, savrul: .068, kavus: .83, yutuldun: .83,
  tas: .12, celik: .154, halat: .038, ahsap: .109, uzay: .21, toz: .136
}
const ortam = ['kiyi', 'cekim', 'cekirdek']

export function sesKur() {
  const ham = new Map(), parcalar = new Map(), calan = new Set()
  const { bicim, ruzgar, sureler, daralt, daralan, kesitOrani } = atolye()
  const gecmis = []
  let ctx, ana, cikis, isci, adres, ufak, ortamSesi
  let bitti = false
  let dudukBas = 0, dudukSon = 0
  let sustu = false, ters = false, zaman = 0, once = 0, sira = 0, turNo = 0
  let hareket = 0, alisma = 0, derinlik = 0, hizlanma = 1, darbe = 0, nefes = 0
  let yutmaAni = -1, son = -1, sonAdim = -1, olayZamani = 0
  let enUzun = 0, kisaHiz = 4.5, ayAni = -1
  let sonSes = Object.create(null)
  const katman = Object.create(null)

  // Örnekleri sahne çiziminden bağımsız hesapla. İş parçacığı kapalıysa
  // yalnızca gereken sesler ilk kullanımda aynı yordamla üretilir.
  function bitir() {
    if (isci) isci.terminate()
    if (adres) URL.revokeObjectURL(adres)
    isci = adres = null
    if (ctx) for (const k of ortam) if (!katman[k]) taban(k)
  }
  try {
    const kod = '(' + atolye.toString() + ')((k,a)=>postMessage([k,a],[a.buffer]));postMessage(null)'
    adres = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' }))
    isci = new Worker(adres)
    isci.onmessage = ({ data }) => {
      if (!data) { bitir(); return }
      const [k, a] = data
      if (!parcalar.has(k)) ham.set(k, a)
      if (ctx && ortam.includes(k) && !katman[k]) taban(k)
    }
    isci.onerror = e => { e.preventDefault(); bitir() }
  } catch { bitir() }

  function ornek(tur, cesit = 0, geri = false) {
    const ad = cesit ? tur + cesit : tur
    const k = geri ? '-' + ad : ad
    if (parcalar.has(k)) return parcalar.get(k)
    const dis = ortam.includes(tur)
    const n = dis || tur === 'kavus' ? 2 : 1
    let b
    if (geri && !daralan.has(tur)) {
      const a = ornek(tur, cesit)
      b = ctx.createBuffer(n, a.length, a.sampleRate)
      for (let j = 0; j < n; j++) {
        b.copyToChannel(a.getChannelData(j), j)
        b.getChannelData(j).reverse()
      }
    } else {
      let a = ham.get(k)
      if (geri && !a) {
        const ileri = ornek(tur, cesit)
        const c = new Float32Array(ileri.length * n)
        for (let j = 0; j < n; j++) c.set(ileri.getChannelData(j), j * ileri.length)
        a = daralt(c, n)
      }
      if (!a) a = dis ? ruzgar(tur) : bicim(tur, cesit)
      b = ctx.createBuffer(n, a.length / n, dis ? 16000 : 32000)
      for (let j = 0; j < n; j++) b.copyToChannel(a.subarray(j * b.length, (j + 1) * b.length), j)
      ham.delete(k)
    }
    parcalar.set(k, b)
    return b
  }
  function taban(tur) {
    const kaynak = ctx.createBufferSource(), ses = ctx.createGain(), filtre = ctx.createBiquadFilter()
    kaynak.buffer = ornek(tur)
    kaynak.loop = true
    filtre.type = 'lowpass'
    filtre.Q.value = tur === 'cekim' ? 3.8 : 1.2
    filtre.frequency.value = tur === 'kiyi' ? 2800 : 420
    ses.gain.value = 0
    kaynak.connect(filtre).connect(ses).connect(ortamSesi)
    kaynak.start()
    katman[tur] = { kaynak, ses, filtre }
  }
  function ac() {
    if (!ctx) {
      const Ses = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Ses) return
      try { ctx = new Ses({ latencyHint: 'interactive' }) } catch { return }
      ana = ctx.createDynamicsCompressor()
      // Yalnız en tepeyi tutar: küçük lokma ile büyük vuruş aynı boya inmesin.
      ana.threshold.value = -9
      ana.knee.value = 8
      ana.ratio.value = 3.2
      ana.attack.value = .003
      ana.release.value = .16
      ufak = ctx.createGain()
      ufak.gain.value = 1
      ufak.connect(ana)
      ortamSesi = ctx.createGain()
      ortamSesi.gain.value = bitti ? 0 : 1
      ortamSesi.connect(ana)
      cikis = ctx.createGain()
      cikis.gain.value = sustu ? 0 : .88
      const sinirlayici = ctx.createWaveShaper()
      const egri = new Float32Array(2049)
      for (let i = 0; i < egri.length; i++) {
        const x = i / 1024 - 1
        egri[i] = Math.abs(x) < .72 ? x : Math.sign(x) * (.72 + .25 * Math.tanh((Math.abs(x) - .72) * 4))
      }
      sinirlayici.curve = egri
      ana.connect(sinirlayici).connect(cikis).connect(ctx.destination)
      // İlk dokunuş çok erken gelirse üç ortam sesini aynı karede
      // ikinci kez hesaplama. Hazır olanı çal, kalanını gelince ekle.
      for (const k of ortam) if (!isci || ham.has(k)) taban(k)
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
  }
  function sessiz(deger) {
    sustu = !!deger
    if (ctx) cikis.gain.setTargetAtTime(sustu ? 0 : .88, ctx.currentTime, .012)
  }
  function sonuc(acik) {
    // Son darbenin kuyruğunu koru. Yalnız sürekli ortam seslerini
    // söndür, fizik durmuş olsa bile ses saati geçişi tamamlar.
    if (bitti === acik) return
    bitti = acik
    if (ctx) ortamSesi.gain.setTargetAtTime(bitti ? 0 : 1, ctx.currentTime, bitti ? .31 : .046)
  }
  function sifirla() {
    // Tamponları, çalışan ortam döngülerini ve ses tercihini koru.
    if (ctx) kes()
    gecmis.length = 0
    zaman = once = sira = turNo = olayZamani = enUzun = dudukBas = 0
    hareket = alisma = derinlik = darbe = nefes = 0
    hizlanma = 1
    kisaHiz = 4.5
    ayAni = son = sonAdim = -1
    ters = false
    sonuc(false)
  }
  function kes() {
    for (const k of calan) {
      k.ses.gain.setTargetAtTime(0, ctx.currentTime, .009)
      k.kaynak.stop(ctx.currentTime + .043)
    }
    calan.clear()
    sonSes = Object.create(null)
    yutmaAni = -1
    dudukSon = 0
    ufak.gain.setTargetAtTime(1, ctx.currentTime, .032)
  }
  function oyna(e, geri = false, atla = 0, carp = 1, guc = 1, iz = null) {
    if (sustu || e.g < .012 || calan.size >= (e.onemli ? 24 : 16)) return
    const b = ornek(e.tur, e.cesit, geri)
    if (atla >= b.duration - .006) return
    const kaynak = ctx.createBufferSource(), ses = ctx.createGain()
    const yon = ctx.createStereoPanner()
    const t = iz ? iz.an : ctx.currentTime, sure = (b.duration - atla) / (e.hiz * carp)
    kaynak.buffer = b
    kaynak.playbackRate.value = e.hiz * carp
    if (atla > .008) {
      ses.gain.value = 0
      ses.gain.setTargetAtTime(e.g * guc, t, .003)
    } else ses.gain.value = e.g * guc
    const bas = e.pan, son = e.tur === 'kedi' ? .726 : e.tur === 'sinyal' ? -.157 : e.tur === 'serpinti' ? -.41 : e.tur === 'kanat' ? .19 * e.pan : e.tur === 'panel' ? -.37 : e.tur === 'kutup' ? .53 : e.tur === 'yarilma' ? -.41 : e.tur === 'savrul' ? -.94 * e.pan : e.cek ? -.16 * e.pan : e.pan * .73
    // Yörüngede en yakın geçişi merkeze al, yaklaşan ve uzaklaşan
    // kanatları ayrı yanda tut. Geri sarınca aynı yayı tersten izle.
    const p = geri ? 1 - atla / b.duration : atla / b.duration
    const a = e.tur === 'savrul' ? .213 : 0, u = .78 - a
    yon.pan.setValueAtTime(bas + (son - bas) * sinir((p - a) / (u - a)), t)
    if (geri && p > a) {
      if (p > u) yon.pan.setValueAtTime(son, t + sure * (p - u) / p)
      yon.pan.linearRampToValueAtTime(bas, t + sure * (p - a) / p)
    } else if (!geri && p < u) {
      if (p < a) yon.pan.setValueAtTime(bas, t + sure * (a - p) / (1 - p))
      yon.pan.linearRampToValueAtTime(son, t + sure * (u - p) / (1 - p))
    }
    // Düdük duyulurken rıhtımdaki küçük yıkıntılar biraz uzakta kalır.
    // Ters veya ortasından çalan düdükte de kendi süresini kullan.
    if (e.tur === 'vapur') {
      const oran = 1 / (e.hiz * carp)
      const baslama = t - atla * oran
      dudukBas = baslama + (geri ? .52 : 0) * oran
      dudukSon = baslama + (geri ? 2.39 : 1.82) * oran
    }
    kaynak.connect(ses).connect(yon).connect(e.ufak ? ufak : ana)
    const k = { kaynak, ses, iz }
    calan.add(k)
    kaynak.onended = () => {
      calan.delete(k)
      kaynak.disconnect()
      ses.disconnect()
      yon.disconnect()
    }
    kaynak.start(t, Math.max(0, atla))
  }
  function tetik(tur, guc, pan, boy, cek, sakla) {
    if (!ctx || !sureler[tur]) return
    const simdi = ctx.currentTime
    if (simdi - (sonSes[tur] ?? -10) < (bekleme[tur] || .096)) return
    const kuvvet = sinir(guc)
    const buyuk = onemli.has(tur)
    if (cek && !buyuk && simdi - yutmaAni < .044) return
    if (cek) yutmaAni = simdi
    sonSes[tur] = simdi
    const n = ++sira
    let cesit = (n * 71 + Math.floor(zaman * 237)) % 3
    if (!ham.has(tur + cesit) && !parcalar.has(tur + cesit)) cesit = 0
    const degisim = Math.sin(n * 17.121 + boy * .103)
    const agirlik = Math.min(1, Math.max(-1, Math.log10(Math.max(.03, boy)) * .52))
    // Ay'ın kabuğu yarıldıktan sonra son kaya akıntısı da içeri girince ses söner.
    const hiz = tur === 'savrul' ? .807 + 1.143 * sinir((kuvvet - .35) / .65) :
      (tur === 'yarilma' ? .751 : 1) + (buyuk ? .019 : .076) * degisim - (buyuk || !cek ? 0 : .16 * agirlik)
    const g = seviye[tur] * (.26 + .74 * Math.sqrt(kuvvet)) *
      (buyuk || !cek ? 1 : 1 / Math.sqrt(1 + .19 * calan.size))
    const e = {
      ufak: cek && boy < 38 && (tur === 'tas' || tur === 'celik'),
      tur, cesit, t: olayZamani, g, pan: sinir(pan * .5 + .5) * 1.8 - .9, cek,
      ilkBardak: tur === 'cay' && !gecmis.some(o => o.tur === 'cay'),
      hiz, d: sureler[tur] / hiz, onemli: buyuk || !cek, donus: -1
    }
    oyna(e)
    if (sakla) {
      gecmis.push(e)
      enUzun = Math.max(enUzun, e.d)
      if (gecmis.length > 4096) gecmis.splice(0, 128)
    }
    if (tur === 'kavus' || tur === 'yutuldun') nefes = 1
    if (cek) {
      darbe = Math.max(darbe, kuvvet * (buyuk ? 1 : .56))
      if (buyuk) nefes = Math.max(nefes, .91)
    }
  }
  function yut(madde, boy = 1, pan = 0, guc = 1, tur = '') {
    if (!ctx || ters) return
    const ad = tur === 'vapur' ? 'govde' : tur === 'sandalye' ? 'ahsap'
      : tur === 'sokak' ? 'tas' : onemli.has(tur) || tur === 'simit' ? tur
      : sureler[madde] ? madde : 'toz'
    tetik(ad, guc, pan, boy, true, true)
    if (tur === 'ay') {
      ayAni = olayZamani
      son = ctx.currentTime + .54
    }
  }
  function olay(tur, guc = 1, pan = 0) {
    if (!ctx) return
    if (ters && tur !== 'geri' && tur !== 'dem') return
    if (tur === 'son' && son < 0) son = ctx.currentTime
    tetik(tur, guc, pan, 1, false, !['geri', 'son', 'sifir', 'basla'].includes(tur))
  }
  function sar(t, dt, geri, cap = Infinity) {
    if (geri !== ters) {
      kes()
      ters = geri
      turNo++
      sonAdim = -1
      nefes = darbe = 0
      if (geri) {
        hizlanma = 1
        kisaHiz = cap < .23 ? 1.59 : 4.5
        son = -1
        olay('geri', .88)
      } else if (t < .031) {
        gecmis.length = 0
        zaman = sira = darbe = nefes = 0
        ayAni = son = -1
      } else {
        // Kısa bir geri dönüşte Ay hala çekilmişse boşluğun sessizliği
        // kalır. Olayın önüne geçildiyse yeni çarpışma anını bekle.
        if (t < ayAni) ayAni = -1
        if (ayAni >= 0) son = ctx.currentTime + (ayAni + .54 - t)
        // Sesin gerçek ömrü, tampon süresinden uzun olabilir. Örneğin
        // Ay yarılırken yavaşlayan taşlar son ana dek çalmalı.
        for (let i = gecmis.length - 1; i >= 0 && gecmis[i].t > t - enUzun; i--) {
          const e = gecmis[i]
          if (e.t > t) gecmis.pop()
          else if (e.t + e.d > t + .033) oyna(e, false, (t - e.t) * e.hiz)
        }
      }
    }
    if (!geri) return
    // Olay kuyruğuna sonundan gir. Sesin ilk darbesi cismin yeniden
    // belirdiği ana denk gelir. Ters yönde adım büyürse hız da uyarlanır.
    const oran = Math.max(0, once - t) / Math.max(.001, dt)
    kisaHiz += (Math.min(10.5, oran) - kisaHiz) * (1 - Math.exp(-34 * dt))
    // Kesitlerin oynama hızını gerçek geri sarma adımına uydur. Uzun
    // yankılar, oyuncu hızı değiştirse bile olay anında kaynağa varır.
    for (const k of calan) if (k.iz) {
      const iz = k.iz, an = ctx.currentTime
      if (iz.an >= an) continue
      const adim = an - iz.an
      const sabit = iz.cam ? .023 : .005
      // Süzülmüş okuma hızının iki kare arasındaki integralini izle.
      const fark = (iz.hedef - iz.hiz) * (1 - Math.exp(-adim / sabit))
      iz.t += fark * sabit - iz.hedef * adim
      iz.hiz += fark
      iz.an = an
      const hedef = Math.max(1, Math.min(10, kisaHiz + (iz.t - t) * (iz.cam ? 6 : 9)))
      iz.hedef = iz.cam ? iz.hedef + (hedef - iz.hedef) * (1 - Math.exp(-11 * adim)) : hedef
      k.kaynak.playbackRate.setTargetAtTime(iz.hedef * iz.birim, an, sabit)
    }
    if (once <= t) return
    hizlanma += (Math.min(8, Math.max(.55, oran)) - hizlanma) * .48
    const carp = Math.min(1.86, Math.max(.69, Math.sqrt(hizlanma)))
    for (let i = gecmis.length - 1; i >= 0 && gecmis[i].t > t - 14; i--) {
      const e = gecmis[i]
      if (e.donus === turNo) continue
      if (e.ilkBardak || daralan.has(e.tur)) {
        const fark = e.t + e.d - t
        // Süratlenen son geçişler tek kareden kısa sürebilir.
        // Sesi o aralığa zamanla. Tuş bırakılırsa kes() bunu da durdurur.
        const h = Math.min(10, Math.max(1, kisaHiz))
        const bekle = Math.max(0, -fark / h)
        if (bekle > (e.d < .52 ? Math.min(.14, Math.max(.021, dt)) : 0)) continue
        e.donus = turNo
        // Bardak masaya dönene dek olay anını izle. Masada zaman zaten
        // yavaşladığı için camın özgün örnekleri eksiksiz geri okunabilir.
        const oran = e.ilkBardak ? 1 : kesitOrani
        const iz = { t: t - h * bekle, an: ctx.currentTime + bekle, hedef: h, hiz: h, birim: oran * e.hiz, cam: e.ilkBardak }
        oyna(e, true, Math.max(0, fark) * iz.birim, h * oran, .83, iz)
        continue
      }
      const fark = e.t + e.d * hizlanma / carp - t
      if (fark < 0) continue
      e.donus = turNo
      oyna(e, true, fark * e.hiz * carp / hizlanma, carp, e.onemli ? .83 : .65)
    }
    // İnce titreşim, bardağın tabaktan ayrıldığı adımda başlar.
    // Aynı adım tersine geçildiğinde taban yeniden porselene değer.
    while (gecmis.length && gecmis[gecmis.length - 1].t > t) {
      const e = gecmis.pop()
      if (e.tur === 'ince') tetik('sifir', .89, e.pan, 1, false, false)
    }
  }
  function karistir(ad, g, f, hiz, gecis) {
    const k = katman[ad], an = ctx.currentTime
    if (!k) return
    k.ses.gain.setTargetAtTime(g, an, gecis)
    k.filtre.frequency.setTargetAtTime(f, an, .073)
    k.kaynak.playbackRate.setTargetAtTime(hiz, an, .094)
  }
  function adim(dt, t, cap, hiz = 0, geri = false, cekim = 0) {
    if (!ctx) return
    once = zaman
    zaman = t
    sar(t, dt, !!geri && t > 0, cap)
    const olcu = Math.log10(Math.max(.05, cap))
    const bosluk = sinir((olcu - 3.46) * .48)
    const uzak = sinir((olcu + 1.1) * .175)
    const dur = son < 0 ? 1 : 1 - sinir((ctx.currentTime - son) * 1.1) * .966
    // Masaya yaklaşınca uğultuyu geri çek. Son porselen teması,
    // kara deliğin gürültüsü azaldıkça daha belirgin duyulur.
    const yakin = ters ? sinir((.40 - cap) / .24) : 0
    const sus = dur * (1 - .63 * nefes)
    darbe *= Math.exp(-dt * 5.4)
    nefes *= Math.exp(-dt * 2.6)
    hareket += (sinir(hiz * .73 + cekim * .77 + darbe * .51) - hareket) * (1 - Math.exp(-dt * 11))
    derinlik += (uzak - derinlik) * (1 - Math.exp(-dt * 3))
    // Kulak süren uğultuya alışır: aynı hızda giden delik birkaç saniyede
    // sessizleşir, hızlanınca ya da vurunca hava yeniden duyulur.
    alisma += (hareket - alisma) * (1 - Math.exp(-dt * (hareket > alisma ? .5 : 1.6)))
    const canli = sinir(hareket - .72 * alisma), taze = 1 - .45 * sinir(alisma * 1.4)
    if (ctx.currentTime - sonAdim < .024) return
    sonAdim = ctx.currentTime
    if (dudukSon) {
      const agir = sinir((sonAdim - dudukBas + .024) / .12) * sinir((dudukSon - sonAdim) / .32)
      ufak.gain.setTargetAtTime(1 - .34 * agir, sonAdim, .032)
      if (sonAdim >= dudukSon) dudukSon = 0
    }
    const dalga = Math.sin(t * 1.16 + hareket * 1.7)
    karistir('kiyi', (.112 + .021 * dalga) * (1 - bosluk) * sus * (ters ? .38 : 1),
      2780 - 1570 * derinlik, .94 - .26 * derinlik, .16)
    karistir('cekim', (.02 + .21 * canli + (ters ? .129 : 0)) * (1 - bosluk * .74) * sus * (1 - .393 * yakin),
      (462 + 2330 * hareket + dalga * 117) * (1 - .54 * derinlik) + (ters ? 620 - 170 * yakin : 0),
      .83 + .41 * hareket - .34 * derinlik + (ters ? .38 : 0), .052)
    karistir('cekirdek', ((.07 + .06 * derinlik) * taze + .2 * canli + .13 * darbe + (ters ? .07 : 0)) * sus * (1 - .29 * yakin) * (1 - .284 * bosluk),
      134 - 68 * derinlik + 57 * hareket + 14 * dalga,
      1.12 - .62 * derinlik + .16 * hareket, .096)
  }
  function an(t) {
    // Olaylar adim'dan önce bildirilir. İlk ileri adımın kopuşlarını
    // önceki karenin geri sarma durumuyla susturma.
    if (ters && t > zaman) sar(zaman, 0, false)
    olayZamani = t
  }
  return { ac, sessiz, adim, yut, olay, an, sonuc, sifirla, get baglam() { return ctx }, get giris() { return ana } }
}
