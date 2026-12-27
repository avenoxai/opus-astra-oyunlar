import * as T from 'three';

// Kesitlerin ölçüleri milimetre. Bütün parçalar kendi yerel ekseninde üretilir.
const tam = 2 * Math.PI;
const { sin, cos, hypot } = Math;

function malzeme(color, roughness, metalness = 0, tip) {
  const m = new T.MeshStandardMaterial({ color, roughness, metalness });
  if (tip) m.userData.tip = tip;
  return m;
}

function orgu() {
  const p = [], n = [], f = [];
  function nokta(x, y, z, nx, ny, nz) {
    const i = p.length / 3;
    p.push(x * 0.001, y * 0.001, z * 0.001);
    if (nx !== undefined) {
      const l = hypot(nx, ny, nz) || 1;
      n.push(nx / l, ny / l, nz / l);
    }
    return i;
  }
  function uc(a, b, c) {
    if (a !== b && a !== c && b !== c) f.push(a, b, c);
  }
  function bagla(ilk, son, kapali = true) {
    for (let j = 0, l = ilk.length; j < l - (kapali ? 0 : 1); j++) {
      const k = (j + 1) % l;
      uc(ilk[j], son[j], ilk[k]);
      uc(ilk[k], son[j], son[k]);
    }
  }
  function ekle(grup, m) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(f);
    if (n.length) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    else g.computeVertexNormals();
    grup.add(new T.Mesh(g, m));
  }
  return { nokta, uc, bagla, ekle };
}

// Kulp ve dudak gibi dar kıvrımlarda komşu kesit aralığı normale ağırlık vermesin.
function cevir(o, s, adet, x = 0, z = 0) {
  function egim(i, k) {
    const a = s[i], b = s[k], dr = b[0] - a[0], dy = b[1] - a[1];
    const l = hypot(dr, dy) || 1;
    return [dy / l, -dr / l];
  }
  let once;
  for (let i = 0; i < s.length; i++) {
    const [r, y] = s[i];
    const a = egim(Math.max(0, i - 1), i), b = egim(i, Math.min(s.length - 1, i + 1));
    const halka = [];
    if (r === 0) {
      const merkez = o.nokta(x, y, z, 0, i ? 1 : -1, 0);
      for (let k = 0; k < adet; k++) halka.push(merkez);
    } else {
      for (let k = 0; k < adet; k++) {
        const u = cos(tam * k / adet), v = sin(tam * k / adet), nr = a[0] + b[0];
        halka.push(o.nokta(x + r * u, y, z + r * v, nr * u, a[1] + b[1], nr * v));
      }
    }
    if (once) o.bagla(once, halka);
    once = halka;
  }
}

function dem(bardak, cay) {
  const dis = [
    [0,2.25],[11,2.16],[15.8,1.53],[17.9,.35],[18.75,0],[20.1,0],
    [21,.28],[22.15,1.34],[23.8,4.1],[25.45,7.8],[26.8,12],
    [27.55,16.5],[27.8,20],[27.6,23.7],[26.85,27.7],[25.3,32],
    [22.95,37.3],[21.1,42],[19.95,46.4],[19.55,51.2],[19.95,56.5],
    [21.55,63],[23.85,69.5],[27,77],[29.45,84],[30.65,89],[31,92.08],
    [30.92,92.54],[30.61,92.88],[30.2,93],[29.72,92.84],[29.4,92.4],
    [29.24,91.8],[28.9,89],
  ];
  const ic = [
    [0,5.8],[13.2,6],[18.4,6.7],[21.2,8.1],[23.8,11],[25.2,15],
    [25.75,20],[25.55,23.4],[24.9,27],[23.45,31],[21.05,36.5],
    [19.2,41.4],[18.1,46],[17.7,51.2],[18.1,56.5],[19.7,63],
    [22,69.5],[25.25,77],[27.63,84],
  ];
  const kabuk = orgu();
  cevir(kabuk, [...dis, ...ic.slice().reverse()], 64);
  kabuk.ekle(bardak, malzeme(0xd9f7fa, .059, 0, 'cam'));

  // Sıvı camın iç profilini izler. Serbest yüzey kenarda cama doğru yükselir.
  const dolu = ic.slice(0, -1).map(([r,y]) => [Math.max(0, r - .08), y + .055]);
  const sivi = orgu();
  const dolum = [
    ...dolu, [27.53,84.01],[27.64,84.48],[27.58,84.50],[27.39,84.27],
    [27.08,84.025],[26.58,83.86],[25.85,83.8],[20,83.8],[11,83.8],[0,83.8],
  ];
  // Akışın her kesitinde boyun daralabilsin, üstte iç içe halkalar
  // gerilerek fincanın boşalması sırasında tek yüzey olarak kalsın.
  const sira=[dolum[0]]
  for(let i=1;i<dolum.length;i++){
    const [a,b]=dolum[i-1], [r,h]=dolum[i]
    const adet=Math.ceil(hypot(a-r,b-h)/1.79)
    for(let j=1;j<=adet;j++)sira.push([a+(r-a)*j/adet,b+(h-b)*j/adet])
  }
  cevir(sivi,sira,64)
  const siviMadde=malzeme(0x9d2706, .075, 0, 'cay');
  siviMadde.userData.iz=45
  sivi.ekle(cay, siviMadde);

  // İnce bir köpük yayında birkaç farklı çapta hava kabarcığı.
  const kopuk = orgu();
  for (const [a,r,b] of [
    [2.71,25.9,.66],[2.75,26.1,.34],[2.78,25.5,.55],[2.83,26.2,.48],
    [2.85,25.7,.22],[2.91,25.7,1.1],[2.95,24.9,.23],[2.98,26,.43],
    [3.01,26.2,.34],[3.12,25.9,.41],[4.04,25.8,.32],[4.08,25.8,.58],
    [4.16,25.,1.33],[4.21,26,.39],[4.23,25.4,.51],[4.28,26,.62],
    [4.34,25.6,.76],[4.38,26,.21],[4.41,26,.32],[4.54,26,.27],
    [5.30,25.6,.78],[5.35,26.1,.34],
  ]) {
    const y = 83.795 + Math.max(0, r - 25.7) * .064;
    cevir(kopuk, [[b,y-.08],[b*.86,y+b*.30],[b*.60,y+b*.49],[0,y+b*.58]], 8, r*cos(a), r*sin(a));
  }
  const hava=malzeme(0xe79958, .11, .21)
  hava.userData.iz=46
  kopuk.ekle(cay, hava);
}

function porselen(tabak) {
  const ust = [
    [0,5.2],[23,5.2],[25.5,5.2],[26.6,5.30],[27.4,5.63],[28.4,5.90],
    [29.2,5.95],[30.4,5.6],[32.8,5.62],[38,6.25],[44,7.56],[50,9.50],
    [55,11.64],[59.5,14.83],[61.02,15.4],
  ];
  const kase = orgu();
  cevir(kase, [
    [0,2.4],[20,2],[22,1.6],[22.8,.23],[23.3,0],[25.4,0],[26,.5],
    [26.5,1.4],[28.2,2.05],[34,2.65],[42,4.1],[50,6.49],[56,9.1],
    [60.5,11.5],[62,12.6],[62.5,13.53],[62.46,14.05],[62.2,14.75],[61.65,15.28],
    ...ust.slice().reverse(),
  ], 72);
  kase.ekle(tabak, malzeme(0xfff9ed, .18));

  const al = orgu(), altin = orgu(), beyaz = orgu(), firuze = orgu();
  // Sır desenini çanağın kıvrımına yatır. İnce yaldız en üstte kalır.
  function boya(o, r, a, pay) {
    let j = 1;
    while (j < ust.length - 1 && ust[j][0] < r) j++;
    const [r0,y0] = ust[j-1], [r1,y1] = ust[j];
    const e = (y1-y0) / (r1-r0);
    return o.nokta(r*cos(a), y0 + e*(r-r0) + pay, r*sin(a), -e*cos(a), 1, -e*sin(a));
  }
  function halka(o, r, gen, pay = .08) {
    const d = [], i = [];
    for (let j = 0; j < 72; j++) {
      i.push(boya(o, r, tam*j/72, pay));
      d.push(boya(o, r+gen, tam*j/72, pay));
    }
    o.bagla(d, i);
  }
  halka(altin, 26.08, .64);
  halka(al, 29.86, 1.2);
  halka(altin, 31.5, .47);
  halka(al, 58.15, .75);
  halka(altin, 59.48, 1.35);
  // İnce, eğri uçlu bir lale yaprağı.
  function yaprak(o, a, r, boy, en, us, egri = 0, pay = .26) {
    let once;
    const n = 6;
    for (let j=0; j<=n; j++) {
      const u=j/n, R=r+boy*u, A=a+(us*u+egri*sin(Math.PI*u))/R;
      const w=en*sin(Math.PI*u)/R;
      const k = boya(o,R,A-w,pay);
      const kat = [k, j && j<n ? boya(o,R,A+w,pay) : k];
      if (once) o.bagla(kat, once, false);
      once = kat;
    }
  }
  for (let j=0; j<6; j++) {
    const a = tam * (j + 1.5)/6;
    let once;
    const sag = [], sol = [];
    for (const [r,w] of [[32.5,.061],[34,.19],[38,.289],[44,.344],[50,.345],[55,.315],[57.9,.28]]) {
      const s=[];
      for (let k=0; k<=8; k++) s.push(boya(al, r, a + w*(k/4-1), .097));
      if (once) al.bagla(s, once, false);
      once=s;
      sag.push([boya(altin,r,a+w-.46/r,.19), boya(altin,r,a+w+.30/r,.19)]);
      sol.push([boya(altin,r,a-w-.30/r,.19), boya(altin,r,a-w+.46/r,.19)]);
    }
    for (const kenar of [sag, sol]) {
      for (let v=1; v<kenar.length; v++) altin.bagla(kenar[v], kenar[v-1], false);
    }
    yaprak(beyaz, a, 37.5, 16, 2.8, 0);
    yaprak(altin, a, 39, 10.5, .68, 0, 0, .38);
    for (const yon of [-1,1]) {
      yaprak(beyaz, a+yon*.016, 38.5, 12.8, 1.72, yon*7.9, yon*1.96);
      yaprak(altin, a+yon*.077, 39.4, 6.5, .64, yon*6, yon*1.3);
    }

    const b = a + tam/12;
    yaprak(firuze,b,33,12,.74,.36,-1,.14);
    for (const yon of [-1,1]) {
      yaprak(firuze,b,35,7,1.13,yon*5.8,yon*.42,.19);
      yaprak(al,b+yon*.012,43,10.5,1.48,yon*5,yon*1.58,.17);
    }
    yaprak(al,b,42,13.45,2,0,0,.18);
    yaprak(altin,b,44.7,7.4,.58,0,0,.33);
  }
  al.ekle(tabak, malzeme(0xbf0b20, .169));
  altin.ekle(tabak, malzeme(0xf7b749, .21, .79));
  beyaz.ekle(tabak, malzeme(0xfff6da, .16));
  firuze.ekle(tabak, malzeme(0x076869, .2));
}

function celik(kasik) {
  // Kaşık, çukur hazneden sapın bombesine kesintisiz geçen bir çelik şerit.
  // Her satırda boyuna konum, yarı en, alt orta yükseklik, çukur ve kalınlık var.
  const kesit = [
    [-55,0,5.75,0,0],[-54.8,1.9,5.02,.28,.79],[-54,4,4.31,1.09,.81],
    [-52.6,6.05,3.37,2.03,.81],[-50.2,8.36,2.15,3.25,.82],[-47,10.16,1.03,4.37,.83],
    [-43,11.25,.22,5.18,.83],[-39.5,11.5,0,5.4,.83],[-36,11.3,.19,5.22,.83],
    [-32,10.37,.84,4.58,.83],[-28,8.78,1.94,3.50,.85],[-24,6.41,3.2,2.28,.86],
    [-21,4.18,4.48,1.07,.93],[-19,2.95,5.21,.37,1.02],[-17,2.43,5.68,-.06,1.22],
    [-14,2.29,5.99,-.18,1.4],[-9,2.3,5.84,-.21,1.51],[0,2.52,4.86,-.25,1.59],
    [11,2.87,3.61,-.27,1.64],[24,3.54,2.26,-.29,1.65],[36,4.54,1.02,-.28,1.6],
    [43,5.32,.37,-.24,1.52],[47,5.7,.09,-.16,1.47],[49.3,5.65,0,-.10,1.41],
    [51.4,5.14,.08,-.05,1.35],[53,4.1,.21,-.01,1.26],[54.3,2.57,.42,0,1.07],
    [54.8,1.31,.62,0,.74],[55,0,1.03,0,0],
  ];
  const o = orgu();
  let once;
  for (const [x,w,y,d,h] of kesit) {
    const kat = [];
    if (w === 0) {
      kat.push(...new Array(32).fill(o.nokta(x, y, 0)));
    } else {
      for (let k=0; k<32; k++) {
        const a=tam*k/32, v=cos(a), s=sin(a);
        const kalip = Math.sign(s)*Math.pow(Math.abs(s), .36);
        const kenar = x > -15 && s>0 ? .115 * Math.exp(-((Math.abs(v)-.808)**2)/.005) : 0;
        kat.push(o.nokta(x, y + d*v*v + h*.5*(1+kalip) + kenar, w*v));
      }
    }
    if (once) o.bagla(once, kat);
    once = kat;
  }
  o.ekle(kasik, malzeme(0xdfe6eb, .155, .985));
}

function kristal(seker) {
  let tohum = 971;
  const ras = () => ((tohum = Math.imul(tohum, 1664525) + 1013904223 >>> 0) >>> 8) / 16777216;
  const kup = orgu(), buz = orgu();
  const n = 10;
  const ag = new Map();
  // Kenarlardaki ortak konumlar düzensizleşirken köşeler açılmasın.
  function kose(v) {
    const anahtar = v.join('/');
    if (ag.has(anahtar)) return ag.get(anahtar);
    const ic = v.map(k => Math.max(-5.94, Math.min(5.94, k)));
    const d = v.map((k,i) => k - ic[i]);
    const r = (.96 + .31 * ras()) / hypot(...d);
    const p = ic.map((k,i) => k+d[i]*r+(d[i] ? 0 : (ras()-.5)*.54));
    p[1] = Math.max(0, p[1]+7.02);
    const id = kup.nokta(...p);
    ag.set(anahtar,id);
    return id;
  }
  for (let e=0; e<3; e++) for (const t of [-1,1]) {
    const a=(e+1)%3, b=(e+2)%3;
    let once;
    for (let j=0; j<=n; j++) {
      const kat = [];
      for (let k=0; k<=n; k++) {
        const v=[];
        v[e]=7*t; v[a]=j*14/n-7; v[b]=k*14/n-7;
        kat.push(kose(v));
      }
      if (once) {
        if (t>0) kup.bagla(once,kat,false);
        else kup.bagla(kat,once,false);
      }
      once=kat;
    }
    if (e===1 && t<0) continue;
    for (let j=0; j<30; j++) {
      const u=(ras()-.5)*11.92, v=(ras()-.5)*11.92;
      const angle=ras()*tam, r=.11+.31*ras();
      function p(x,z,h) {
        const q = [];
        q[e]=t*(6.91+h);
        q[a]=u+r*(x*cos(angle)-z*sin(angle));
        q[b]=v+r*(x*sin(angle)+z*cos(angle));
        q[1]+=7.02;
        return q;
      }
      const pointe = p(.13,-.21,.18+ras()*.28);
      for (let i=0; i<4; i++) {
        const a=i*t*tam/4, b=(i+1)*t*tam/4;
        buz.uc(
          buz.nokta(...p(cos(a),sin(a),-.26)),
          buz.nokta(...p(cos(b),sin(b),-.26)),
          buz.nokta(...pointe),
        );
      }
    }
  }
  kup.ekle(seker, malzeme(0xfffcf5, .7));
  buz.ekle(seker, malzeme(0xfafafa, .19, .09));
}

export function cayTakimi() {
  const bardak = new T.Group(), cay = new T.Group(), tabak = new T.Group();
  const kasik = new T.Group(), seker = new T.Group();
  dem(bardak, cay);
  porselen(tabak);
  celik(kasik);
  kristal(seker);
  return { bardak, cay, tabak, kasik, seker };
}
