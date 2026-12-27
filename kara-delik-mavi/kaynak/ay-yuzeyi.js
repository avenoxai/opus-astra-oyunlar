// Eş açılı yüzey. Yatay eksen doğuya, düşey eksen kuzeye doğru artar.
// Kırmızı gölgesiz kaya rengi, yeşil ve mavi teğet normal, alfa yükselti.
export function ayYuzeyi(en = 2048) {
  const boy = en >> 1, boyut = boy * en;
  const { sin, cos, asin, acos, sqrt, abs, floor, round, ceil, max, min, PI } = Math;
  const tur = 2 * PI, derece = PI / 180, aci = tur / en, yaricap = 1737;
  const km = aci * yaricap, k = new Float32Array(boyut), h = new Float32Array(boyut);
  const tane = new Float32Array(boyut), lav = new Float32Array(boyut);
  const gecis = new Float32Array(boyut);

  let durum = 81726557;
  function rast() {
    durum ^= durum << 13; durum ^= durum >>> 17; durum ^= durum << 5;
    return (durum >>> 0) / 4294967296;
  }
  const yum = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const tepe = t => t <= -1 || t >= 1 ? 0 : (1 - t * t) * (1 - t * t);
  const bayt = x => x <= 0 ? 0 : x >= 255 ? 255 : (x + .5) | 0;

  // Haritanın iki kenarında ve kutuplarda aynı üç boyutlu alan örneklenir.
  const bulut = new Float32Array(65536);
  for (let i = 0; i < bulut.length; i++) bulut[i] = 2 * rast() - 1;
  function gur(x, y, z) {
    const a = floor(x), b = floor(y), c = floor(z);
    x -= a; y -= b; z -= c;
    x *= x * (3 - 2 * x); y *= y * (3 - 2 * y); z *= z * (3 - 2 * z);
    const i = a + b * 157 + c * 6173;
    const s = (bulut[i & 65535] * (1-x) + bulut[(i+1) & 65535] * x) * (1-y)
      + (bulut[(i+157) & 65535] * (1-x) + bulut[(i+158) & 65535] * x) * y;
    const t = (bulut[(i+6173) & 65535] * (1-x) + bulut[(i+6174) & 65535] * x) * (1-y)
      + (bulut[(i+6330) & 65535] * (1-x) + bulut[(i+6331) & 65535] * x) * y;
    return s + (t-s) * z;
  }
  const dx = new Float64Array(en), dz = new Float64Array(en);
  const sy = new Float64Array(boy), cy = new Float64Array(boy);
  for (let i = 0; i < en; i++) {
    const a = (i + .5 - boy) * aci;
    dx[i] = sin(a); dz[i] = cos(a);
  }

  // En geniş dört dalga boyunu daha seyrek örnekle, ince kayaları ve
  // kraterleri asıl çözünürlükte hesapla. İlk ve son meridyen çakışır.
  const m = 512, sat = 4 * (m + 1), aralik = tur / m;
  const ara = new Float32Array(sat * (m/2+1));
  for (let j=0; j<=m/2; j++) {
    const a = (j-m/4)*aralik, y = sin(a), c = cos(a);
    for (let i=0; i<=m; i++) {
      const l = (i-m/2)*aralik, x = sin(l)*c, z = cos(l)*c;
      const p = gur(2.71*x, 2.71*y, 2.71*z);
      const q = gur(6.75*z + .7*p, 6.75*x - p, 6.75*y);
      const r = gur(13.6*x + 1.1*q, 13.6*z + .5*p, 13.6*y - .5*q);
      const s = gur(31.7*y - r, 31.7*x + .6*q, 31.7*z + r);
      const b = j*sat + i*4;
      ara[b] = p; ara[b+1] = q; ara[b+2] = r; ara[b+3] = s;
    }
  }
  for (let j = 0; j < boy; j++) {
    const b = (j + .5 - boy * .5) * aci, y = sy[j] = sin(b), c = cy[j] = cos(b);
    const fy = (j+.5)*m/en, iy = floor(fy), wy = fy-iy;
    for (let i = 0; i < en; i++) {
      const x = dx[i] * c, z = dz[i] * c, a = i + j * en;
      const fx = (i+.5)*m/en, ix = floor(fx), wx = fx-ix;
      const ust = iy*sat + ix*4, alt = ust + sat;
      const aa = (1-wx)*(1-wy), ab = wx*(1-wy), ba = (1-wx)*wy, bb = wx*wy;
      const p = aa*ara[ust]   + ab*ara[ust+4] + ba*ara[alt]   + bb*ara[alt+4];
      const q = aa*ara[ust+1] + ab*ara[ust+5] + ba*ara[alt+1] + bb*ara[alt+5];
      const r = aa*ara[ust+2] + ab*ara[ust+6] + ba*ara[alt+2] + bb*ara[alt+6];
      const s = aa*ara[ust+3] + ab*ara[ust+7] + ba*ara[alt+3] + bb*ara[alt+7];
      const t = gur(62*z + s, 62*y + r, 62*x);
      const u = gur(121*x - t, 121*y + .6*s, 121*z);
      const v = gur(237*y, 237*z - .5*u, 237*x);
      const w = gur(443*z, 443*x, 443*y);
      const kaya = .34 - abs(t + .34*u);
      const uzak = yum((-z + .4) * .9);
      const kir = tane[a] = .56*t + .74*u + .83*v + .72*w;
      gecis[a] = 2.72*r + 1.97*s + .87*t + .28*u;
      h[a] = .75*uzak + 2.35*p + 1.58*q + 1.12*r + .88*s + .71*kaya + .49*kir;
      k[a] = 144 + 3*uzak + 9*p + 11*q + 13*r + 12*s + 16*kaya + 9*kir + 6*w;
    }
  }

  // Bir çarpma merkezinin etrafındaki küresel başlığı satır satır gez.
  // u ve v yerel doğu/kuzey izdüşümleri, d2 iki nokta arasındaki kirişin karesi.
  function tara(x, y, r, boya) {
    const cx = cos(x), sx = sin(x), s = sin(y), c = cos(y);
    const col = boy + x / aci - .5, row = boy * .5 + y / aci - .5;
    const ilk = max(0, ceil(row - r / aci)), son = min(boy - 1, floor(row + r / aci));
    const merkez = max(0, min(boy - 1, round(row))) * en + (round(col) + en) % en;
    const cr = cos(r), seviye = h[merkez];
    for (let j = ilk; j <= son; j++) {
      const p = sy[j], q = cy[j], d = (cr - s*p) / (q*c);
      if (d > 1) continue;
      const gen = d <= -1 ? boy : acos(d) / aci;
      const bas = ceil(col - gen), bit = min(bas + en - 1, floor(col + gen));
      for (let u = bas; u <= bit; u++) {
        const i = u < 0 ? u + en : u >= en ? u - en : u;
        const z = (dz[i]*cx + dx[i]*sx) * q;
        boya(i + en*j, (dx[i]*cx - dz[i]*sx) * q, p*c - z*s, max(0, 2 - 2*(z*c + p*s)), merkez, seviye);
      }
    }
  }

  // Eski çarpma havzaları, dağ sıraları ve iç içe kırılma kuşakları.
  function havza(x, y, r, derin, sirt, renk, halka = 0) {
    tara(x*derece, y*derece, r*derece*1.52, (i, u, v, d2) => {
      const d = (sqrt(d2)/derece + .43*h[i] + .26*tane[i]) / r;
      const ici = 1 - yum((d-.57)/.55);
      const dag = tepe((d-1)/.22) + halka*tepe((d-1.27)/.128);
      const kayalik = dag * max(.25, 1 + .54*tane[i]);
      h[i] += sirt*kayalik - derin*ici;
      k[i] += renk*ici + 9*kayalik;
    });
  }
  havza(179,-55,39,4.8,1.7,-18,.72);
  havza(-95,-20,12.9,2.9,2.7,-12,.88);
  havza(-16,32.6,19.2,2.4,2.45,-6,.22);
  havza(17.4,28.2,11.75,1.6,1.62,-4);
  havza(59,17.5,10.25,2.1,1.85,-5,.33);
  havza(35,-15,10.2,.9,1.68,-5,.33);
  havza(-38,-24,8.72,1.2,1.43,-6,.62);
  havza(146,26.3,7.3,1.2,2.1,-5,.56);
  havza(86,-53,16,1.7,1.46,-13,.24);
  havza(-30,44.5,5.8,.8,1.8,-4);
  havza(-22,49,4.1,.8,1.58,-5);

  // Aşınmış, yer yer silinmiş geniş kuşaklar.
  function kusak(x, y, r, guc, kat) {
    tara(x*derece, y*derece, r*derece*1.52, (i,u,v,d2) => {
      const a = gecis[i], b = tane[i];
      const d = (sqrt(d2)/derece + .21*a + .088*b)/r;
      const s = tepe((d-1)/.121) + kat*(.76*tepe((d-.68)/.1) + .68*tepe((d-1.26)/.09));
      const yiv = tepe((d-.867)/.132) + .38*tepe((d-1.128)/.062);
      const siddet = guc * max(.14, 1+.28*a+.35*b), taban = 1-yum((d-.51)/.49);
      h[i] += siddet*(1.1*s-.44*yiv) - guc*taban;
      k[i] += siddet*(13*s-9*yiv) - 8*guc*taban;
    });
  }
  kusak(-95,-20,12.9,1.17,1);
  kusak(-129,1.6,9.6,.96,1);
  kusak(-157,-4.9,7.1,.91,.34);
  kusak(-151.5,-35.7,8.85,.76,.84);
  kusak(134,19.6,7.1,.77,.94);
  kusak(149,46,6.57,.82,.27);
  kusak(-103,35,9.53,.67,.84);
  kusak(126,-5.5,7.25,.87,.61);
  kusak(110,-19.7,7.92,.53,.68);
  kusak(59.1,17.5,10.25,.48,.26);
  kusak(35.2,-15,10.27,.57,.67);
  kusak(-38,-24,8.9,.43,.73);

  // Bazalt akıntıları eski havzaları ve önlerindeki engebeleri kısmen doldurur.
  function deniz(x, y, a, b, don, guc) {
    const si = sin(don*derece), co = cos(don*derece), dar = min(a,b);
    const ince = min(1, dar*.26);
    const gen = min(1, dar*.32);
    tara(x*derece, y*derece, (max(a,b)*1.2 + 4)*derece, (i, u, v) => {
      const j = i % en, satir = i-j;
      u += derece*ince*gecis[satir + (j + en/4)%en];
      v += derece*ince*gecis[satir + (j + 3*en/4)%en] * .83;
      const p = (co*u + si*v) / (a*derece), q = (-si*u + co*v) / (b*derece);
      const kivrim = .34*h[i] + .19*tane[i] + .014*(k[i] - 144);
      const f = (1-sqrt(p*p + q*q))*dar - kivrim*ince;
      const ates = yum(.5 + f / (2.38*gen + .54));
      if (guc < 0) lav[i] *= 1 + ates*guc;
      else if (ates*guc > lav[i]) lav[i] = ates*guc;
    });
  }
  // Fırtınalar Okyanusu ve Yağmurlar Denizi.
  [
    [-43,18,15.5,25.2,-13,.79],[-41,1,11.9,15.8,6,.82],[-54,5,8.3,14,-4,.73],
    [-61,9,5.3,13,-8,.66],[-50,28,10.1,18.3,-18,.86],[-59,38,9,16.4,-3,.71],
    [-45,42,9,7.3,13,.83],[-37,36,8,9,-19,.76],[-50,50,13.5,5.8,4,.7],
    [-27,5,12,10,0,.81],[-19,4,7,8,25,.68],[-10,12,6.6,5.45,-8,.77],
    [-17,32,17.8,17,-10,.88],[-28,31,9,11,-8,.86],[-31,44.1,4.9,4.4,0,.87],
    [-15,57,21,3.5,4,.88],[9,57.6,11,3.8,-1,.79],[27,56.4,10.7,3.1,-11,.74],
    [-40,55,10.5,2.5,-5,.68],[-79,-9,5.1,7.2,9,.52],
    // Dinginlik, Sükûnet, Bereket, Nektar ve Bunalımlar denizleri.
    [17.25,28,10.5,11.1,-13,.82],[18.3,25,9.55,8.8,6,.81],
    [27,37.5,8.4,5.2,-4,.69],[32,43.4,4.7,5.7,-9,.6],[38,49,3.3,3.2,0,.83],
    [31.4,8.35,12.4,10.8,24,.98],[24.1,12,7.6,6.3,-9,.92],
    [40.6,8.3,6.1,5.6,2,.93],[36,17.7,3.5,5.4,22,.71],[44,16,3,5,0,.59],
    [15.5,11.2,3.9,4.4,40,.79],[11.7,16.2,2.9,4.2,12,.76],
    [1.1,2.7,4.9,2.3,-18,.63],[4.6,14.8,3.8,2.8,10,.47],
    [51.1,-7.9,10.3,11.4,-2,.82],[54,1,7.1,9.3,-30,.86],[46,-14,6,5,10,.73],
    [46,-2.4,6.8,6.1,6,.91],[35.2,-15.1,6.5,6.8,-6,.9],[34,-8.6,4,5.2,8,.75],
    [59.2,17.33,9.65,7.85,1,1],[74.1,4.6,4.8,5.3,3,.55],
    [83.6,-2,8.3,7.2,8,.81],[87.4,11.6,8.7,4.5,4,.75],
    // Bulutlar ve Nem denizleri.
    [-16.65,-21,10.7,11,36,.88],[-20.8,-11.9,7.4,9.1,27,.86],
    [-8.6,-16,3.7,6,-15,.75],[-28.4,-13.7,6.4,3.7,15,.75],
    [-38.3,-24.5,7.25,7.7,-12,.93],[-48.6,-3.8,6.2,8.5,15,.88],
    [-31,-4,5.4,10,-26,.81],[-49,-30,5.2,2.6,35,.47],
    // Arka yüzdeki küçük bazalt birikimleri.
    [-94.2,-19.7,5.35,5.75,30,.72],[-87,-14,1.85,4.8,14,.57],
    [147.3,27,4.2,6.2,-12,.93],[164,-33.5,6,5.4,-5,.69],[87,-49,5,7,19,.54],
    [99,-55,6,4.1,13,.47],[156,-35.4,2.6,4.1,-14,.63],[-165,-53.8,2.5,3.7,-14,.55],
    [-155,-30.2,4.8,2.7,-21,.45],[-147,-39.4,4.2,3.6,18,.45],
    [128.9,-20.35,2.4,2.34,-18,.76],[176,-44.8,2.55,1.94,12,.32],
    // Yüzeye çıkan eski sırtlar, dağ adaları, küçük körfezler.
    [-47,25,5.8,2.7,-22,-.36],[-53,16.4,3,6.8,11,-.32],[-52,1.8,2.6,5.9,32,-.36],
    [-41,40,3.9,6.7,-27,-.36],[-56,23,2.5,4.7,-8,-.3],[-33,16.3,2.3,6.2,-14,-.38],
    [-27.2,13.1,1.5,6.8,11,-.45],[-24.2,18.2,5.7,2.1,12,-.37],[-20,9,3.35,2.4,31,-.46],
    [-27.4,-7,2.8,5,24,-.46],[-19,-2.2,3.1,2.3,0,-.35],[-16.2,-15,1.6,3.9,38,-.37],
    [-18,47,3.8,3.6,0,-.48],[-9,43,3.6,1.4,22,-.38],[-14.2,38,1.12,1.1,0,-.58],
    [2,29,3.5,4.8,22,-.62],[5,18,1.6,6,11,-.46],[15.2,29,8.5,7.3,6,-.11],
    [17.9,16,2.6,2.5,-10,-.58],[26,21,2.9,1.6,-22,-.44],[30,11,3.3,2.8,22,-.2],
    [41,-8.7,2.4,4.4,-40,-.67],[37.9,-4.2,1.4,3.2,-4,-.48],[51.4,-20,4.4,2.5,-8,-.45],
    [54,-6,3.5,1.3,18,-.25],[45,-16,1.9,3.1,22,-.37],[26.5,-8.1,3.7,3.8,0,-.52],
  ].forEach(t => deniz(...t));

  // Dar bazalt sınırını renkte sakla, yükseltide daha geniş bir geçiş kullan.
  for (let i=0; i<boyut; i++) {
    const a = lav[i];
    if (a > 0) {
      const burusma = tepe((gecis[i]+.4*tane[i])*2.52);
      h[i] += a*.41*burusma;
      k[i] += a * (84 - k[i] + .38*(k[i]-144) + 2.64*gecis[i] + 4*tane[i] + 5*burusma);
    }
    const col = i % en;
    if (col >= 3 && col < en-3) {
      gecis[i] = a*.24 + .19*(lav[i-1]+lav[i+1]) + .125*(lav[i-2]+lav[i+2])
                 + .065*(lav[i-3]+lav[i+3]);
    } else {
      const satir = i-col;
      gecis[i] = a*.24 + .19*(lav[satir+(col+en-1)%en]+lav[satir+(col+1)%en])
                 + .125*(lav[satir+(col+en-2)%en]+lav[satir+(col+2)%en])
                 + .065*(lav[satir+(col+en-3)%en]+lav[satir+(col+3)%en]);
    }
  }
  for (let i=3*en; i<boyut-3*en; i++) {
    const a = gecis[i]*.24 + .19*(gecis[i-en]+gecis[i+en]) + .125*(gecis[i-2*en]+gecis[i+2*en])
               + .065*(gecis[i-3*en]+gecis[i+3*en]);
    h[i] = h[i] * (1 - .88*a) - 2.13*a;
  }

  // Sadece albedoyu etkileyen çarpma ışınları. Açısal bir tarağa ince
  // fışkırmalar dağılır, her demet kendi uzunluğunda ve yamalı biçimde solar.
  function isin(x, y, d, r, siddet, yonler) {
    const boy = 4096, hiz = boy / tur;
    const ana = new Float32Array(boy), uzak = new Float32Array(boy);
    function tel(a, w, guc, l) {
      const orta = a * boy / 360, en = w * boy / 360;
      for (let i = ceil(orta-en); i <= orta+en; i++) {
        const j = i & (boy-1), p = guc * tepe((i-orta)/en);
        ana[j] += p; uzak[j] += p*l;
      }
    }
    for (const a of yonler) {
      const l = .24 + rast() * .76, p = .45 + rast()*.64;
      tel(a, 4.5 + 7*rast(), p*.29, l*.59);
      tel(a, .54 + 1.43*rast(), p, l);
      for (let j=0; j<8; j++) tel(a + (rast()+rast()-1)*9, .15+.91*rast(), .14+.66*rast(), l*rast());
    }
    for (let j=0; j<116; j++) tel(360*rast(), .24+2*rast(), .55*rast(), rast()*.32);
    const l = r*derece;
    tara(x*derece, y*derece, l, (i, u, v, d2) => {
      const t = 2*asin(.5*sqrt(d2))/l;
      const f = tane[i], c = (k[i] - 135) / 34;
      const a = Math.atan2(v,u) + (.0009*c + .0022*f)/(t+.11);
      const j = round(a*hiz) & (boy-1);
      const basla = yum((t*l*yaricap - d*.52) / (d*.49));
      const g = yum(t*2);
      const e = ana[j]*(1-g) + uzak[j]*g;
      const mat = max(.035, .91 + .46*f + .13*c + .2*lav[i]);
      const bul = (.33+.72*e) / (1 + 10*t);
      const yeni = .28*tepe((t*l*yaricap/d - 1.49)/1.89);
      k[i] += siddet*basla*mat*(bul + e*.56 + yeni)*(1 - yum((t-.19)/.81));
    });
  }
  isin(-11.36,-43.31,85,62,49,[7,23,31,34,51,64,68,82,97,122,140,147,164,184,193,224,247,253,279,296,318,349]);
  isin(-20.1,9.6,93,25,56,[5,26,44,56,65,91,107,117,143,169,195,223,231,245,264,281,310,326,342]);
  isin(-38,8.1,32,14,56,[17,26,38,53,71,103,126,145,151,181,198,217,236,265,283,318,351]);
  isin(-47.5,23.7,40,10.5,57,[1,37,62,72,105,153,170,205,246,271,301,332]);
  isin(46.8,16.1,28,14,39,[2,12,26,44,71,99,106,129,147,270,293,308,311,339]);
  isin(60.9,-8.9,132,13,31,[26,49,83,103,129,145,167,190,220,272,296,313,323]);
  isin(102.9,35.9,22,20,46,[8,35,51,79,104,136,148,164,184,246,267,319,346]);
  isin(-120,-35.6,50,26,39,[8,21,40,63,81,97,131,164,219,255,261,303,317,338]);

  // Büyük çanaklar basamaklı, ortaları düzlük ve tepeli. Küçükler parabolik.
  // Yaşlı çanakların duvarlarını aşındır, çoğunu lavla kısmen doldur.
  function cukur(x, y, d, yeni, renk = 0, ozel = false) {
    const r = d / (2*yaricap), gelismis = yum((d-13)/49);
    const derinlik = d/(6.4 + .138*d) * (.49 + .51*yeni);
    const taban = .08 + .43*gelismis;
    const ic = .18 + .09*yeni;
    const p = rast()*2 - 1, q = rast()*2 - 1, yor = rast()*.7 + .62;
    const ikiz = gelismis * max(0, 1-yum((d-122)/130));
    const a = r / aci;
    const esik = a < 1.6 ? 1.36 : 1.93;
    tara(x,y,esik*r,(i, u, v, d2, merkez, seviye) => {
      const den = lav[merkez], e = ozel ? 1 : (1 - den*(1-yum((yeni-.61)/.37)*.84));
      if (e < .15) return;
      const f = tane[i], bx = u/r, by = v/r;
      const tit = 1 + .027*p*bx + .031*q*by + .022*(p*bx*by + q*(by*by-bx*bx));
      const z = sqrt(d2)/r*tit + .066*f;
      const kenar = tepe((z-1)/(.296 - .10*gelismis + .048*f));
      const canak = (1 - yum((z-taban) / (.99-taban))) * (.8+.2*gelismis)
                 + max(0,1-z*z) * .2*(1-gelismis);
      const zirve = tepe((z+.06*(bx*p+by*q))/ic)*ikiz*.51*max(0, 1.05+.35*f);
      const teras = gelismis * (.118*tepe((z-.81)/.085) + .058*tepe((z-.632)/.052));
      const c = (1-yum((z-.98)/.9))*max(.03,.89+.42*f);
      const dis = c * yum((z-.79)/.3);
      const kabuk = (.27*kenar + .1*dis + zirve + teras) * (.87+.19*f);
      const duz = (seviye-h[i]) * canak * (.12 + .45*gelismis);
      h[i] += e * (duz + derinlik*(kabuk-canak));
      const toz = (5.4 + 28*yeni*yeni*yeni) * (1+.38*den);
      const acik = (kenar*.83 + teras*.9 + dis*.43 + zirve*1.72) * toz * yor;
      k[i] += e * (acik + (renk - 6 - 9*yeni)*canak - 3*dis);
      if (ozel && yeni === 1) {
        const kaya = 156 + .24*renk + 13*f + 27*zirve + 32*kenar + 91*teras - 13*canak;
        k[i] += (kaya-k[i]) * (1-yum((z-1.03)/.19));
        if (d === 85) k[i] -= 22 * tepe((z-1.41)/.32);
      }
    });
    // Taze çarpmalardan yayılan yönlü, kesintili toz ve kırıntı yelpazeleri.
    if (!ozel && yeni > .9 && d > 30) {
      const kol = 11 + round(5*p);
      tara(x,y,5.45*r,(i,u,v,d2) => {
        const t = sqrt(d2)/r, f = tane[i];
        if (t < .94) return;
        const a = Math.atan2(v,u) + .021*f;
        const yay = tepe((sin(kol*a+p) + .42*sin(5*a+q))/.31);
        const iz = (5+21*yay)*yum((t-.94)/.72)*(1-yum((t-1.3)/4.15));
        k[i] += iz*max(.04, .87+.53*f+.46*cos(2*a-q))*(1-.34*lav[i]);
      });
    }
  }

  function izler(n, kucuk, buyuk, yas) {
    for (let j=0; j<n; j++) {
      const x = tur*(rast()-.5), y = asin(rast()*2-1);
      const a = j/n, d = buyuk*kucuk/(kucuk + a*(buyuk-kucuk));
      const g = rast();
      cukur(x,y,d,yas*(.19 + .81*g*g));
    }
  }
  izler(310,78,275,.79);
  izler(2360,32,78,.94);
  izler(12300,15,32,1);
  izler(36100,7.5,15,1);
  izler(85300,3.5,7.5,1);

  [
    [-14.5,-58.8,231,.59,-4],[-6.3,-50,194,.42,-3],[-1.8,-9.3,153,.54,-9],
    [-56,-44,219,.43,-16],[-3.9,-13.4,119,.65,-7],[-1.9,-18.3,96,.76,0],
    [26.4,-11.4,101,.91,10],[24.1,-13.2,98,.51,-3],[-9.4,51.6,101,.84,-44],
    [-16.4,-37.5,114,.66,-6],[-5.9,-41.5,164,.39,0],[3.3,-60.5,112,.64,-7],
    [-39.9,-17.5,111,.64,-12],[-22.2,-20.7,61,.9,1],[-47.5,23.7,40,1,48],
    [16.8,50.2,87,.79,-2],[60.9,-8.9,132,.91,5],[46.8,16.1,28,1,21],
    [-38,8.1,32,1,44],[-20.1,9.6,93,1,29],[-11.36,-43.31,85,1,38],
    [102.9,35.9,22,1,19],[-120,-35.6,50,1,12],
    [-12.5,-61.1,50,.87,-2],[-10.6,-60,29,.83,-1],[-11.3,-58.5,21,.79,2],
    [-12.6,-57.8,15,.77,1],[-14.2,-57.2,12,.81,2],
    [128.9,-20.4,185,.92,-18],[176.2,-44.5,186,.67,-7],[157,7.1,181,.64,-7],
    [151.7,-12.9,153,.71,-9],[-166.2,-32.4,198,.63,-7],[-115.3,13.2,206,.51,-8],
    [-144,54.8,260,.46,-8],[120.6,10.5,190,.43,-6],[107,-65,145,.76,-3],
  ].forEach(([x,y,d,f,r]) => cukur(x*derece,y*derece,d,f,r,true));

  // Üst üste açılan çok derin çanakların dibini kesmeden bayt aralığına sığdır.
  // Normal de aynı yüzeyden türetilsin. Bir yükselti birimi yaklaşık 96 metre.
  for (let i=0; i<boyut; i++) {
    const v = abs(h[i]);
    if (v > 8) h[i] = Math.sign(h[i]) * (12 - 4*Math.exp((8-v)*.25));
    if (k[i] > 220) k[i] = 254 - 34*Math.exp((220-k[i])/34);
  }

  // Aynı fiziksel uzaklığı örneklemek için kutuplara giderken doğu-batı
  // türev adımını uzat. Kutbu aşan örnek karşı meridyenden gelir.
  const sonuc = new Uint8Array(gecis.buffer);
  for (let j=0; j<boy; j++) {
    const adim = min(en/4, round(1/cy[j])), satir = j*en;
    const ew = -1.95/(2 * yaricap * cy[j] * sin(adim*aci));
    const ns = -1.95/(2*km);
    for (let i=0; i<en; i++) {
      const b = satir+i, u = 4*b;
      const karsi = satir + (i+boy)%en;
      const x = (h[satir+(i+adim)%en] - h[satir+(i-adim+en)%en])*ew;
      const y = (h[j===boy-1 ? karsi : b+en] - h[j===0 ? karsi : b-en])*ns;
      const n = 127.5/sqrt(1+x*x+y*y);
      sonuc[u] = bayt(k[b]);
      sonuc[u+1] = bayt(127.5 + x*n);
      sonuc[u+2] = bayt(127.5 + y*n);
      sonuc[u+3] = bayt(127.5 + h[b]*10.4);
    }
  }
  return sonuc;
}
