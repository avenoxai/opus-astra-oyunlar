// Sıvı çay: birbirine yumuşakça karışan damlalar. Damlaların yeri ve biçimi işlemcide T'nin kapalı işlevi olarak bulunur;
// yüzey parça gölgelendiricide ışın yürütülerek çizilir: giriş yüzünde yansıma, içeride gerçek kalınlık, çıkış yüzünde ikinci kırılma.
import { parca, parcaVar } from '../cekirdek/gl.js'; import * as M from '../cekirdek/mat.js';
const yum = M.yumusak, sin01 = (x) => M.sinir(x, 0, 1);
export const BETA = 1.25, GOV_K = 300; // damla birleşme sertliği; bardak biçimli gövdenin yüzey sertliği (1/m)

// ---------------------------------------------------------------- damla dizilişi
// Bardağın çay hacmi (dönel profil) eşit hacimli hücrelere bölünür: her hücre bir damla. Ayrıca yüzeyden fırlayan parmaklar: kök, orta, uç.
export function siviKur(P, { telefon = false } = {}) {
  const ust = P.cay.seviye, E = P.egri.slice(P.agizI), alt = Math.min(...E.map(e => e[1])) + 1e-4, nk = 400, tab = new Float32Array(nk + 1);
  { let j = E.length - 1; for (let i = 0; i <= nk; i++) { const y = alt + (ust - alt) * i / nk; while (j > 0 && E[j][1] < y) j--; const A = E[Math.min(j + 1, E.length - 1)], B = E[j], t = Math.abs(B[1] - A[1]) > 1e-9 ? sin01((y - A[1]) / (B[1] - A[1])) : 0; tab[i] = Math.max(0, A[0] + (B[0] - A[0]) * t); } }
  const rAl = (y) => { const x = M.sinir((y - alt) / (ust - alt) * nk, 0, nk), i = Math.min(nk - 1, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };
  const z = M.zar(23), GOV = telefon ? 16 : 46, PAR = telefon ? 4 : 11, R0 = Math.max(...tab), L = [];
  // hücreler: hacimden örnek al, en uzak noktalarla başla, ağırlık merkezine otur
  const O = []; let den = 0; while (O.length < (telefon ? 900 : 2200)) { den++; const p = [(z() * 2 - 1) * R0, alt + (ust - alt) * z(), (z() * 2 - 1) * R0]; if (Math.hypot(p[0], p[2]) < rAl(p[1])) O.push(p); }
  const hacim = 4 * R0 * R0 * (ust - alt) * O.length / den; let C = [O[0]]; while (C.length < GOV) { let e = null, u = -1; for (let i = 0; i < O.length; i += 3) { const p = O[i]; let m = 1; for (const c of C) m = Math.min(m, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])); if (m > u) { u = m; e = p; } } C.push([...e]); }
  let say; for (let t = 0; t < 9; t++) { const T = C.map(() => [0, 0, 0, 0]); for (const p of O) { let e = 0, u = 9; for (let i = 0; i < GOV; i++) { const c = C[i], m = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (m < u) { u = m; e = i; } } const q = T[e]; q[0] += p[0]; q[1] += p[1]; q[2] += p[2]; q[3]++; } C = C.map((c, i) => T[i][3] ? [T[i][0] / T[i][3], T[i][1] / T[i][3], T[i][2] / T[i][3]] : c); say = T.map(q => q[3]); }
  C.forEach((c, i) => L.push({ X: c, r: Math.cbrt(3 * hacim * say[i] / O.length / (4 * Math.PI)) * (.90 + .26 * z()), ge: (z() - .5) * .10, fk: (z() - .5) * .14, kb: (z() - .5) * .55, yk: (z() - .5) * .7, om: 38 + 30 * z(), fa: z() * 6.28, tit: M.birim([z() - .5, z() - .5, z() - .5]), par: 0 }));
  // parmaklar: yüzeyde başlar, dışa fırlar, incelir, boncuk boncuk kopar. Hepsi üst kenarda düzensiz, dışa açılan bir taç (gövdenin yanından çıkan parmak çirkin bir çıkıntı oluyordu)
  for (let f = 0; f < PAR; f++) { const a = f * 2.399 + .9 * (z() - .5) + .4, y = ust - .0015, r = rAl(y) * (.55 + .38 * z()), ey = .35 + .70 * z(), n = M.birim([Math.cos(a), ey, Math.sin(a)]), uz = (.014 + .036 * z() ** 1.3), tau = .040 + .040 * z(), bo = .60 + .75 * z() ** 2, ge = (z() - .5) * .10, fk = (z() - .5) * .4, kb = (z() - .35) * 1.1, yk = (z() - .5) * 1.1;
    [[.0025, .20, .5], [.0015, .58, 2.4], [.0023, 1, .12]].forEach(([q, c, e], k) => L.push({ X: [Math.cos(a) * r - n[0] * q * bo * 1.6, y - n[1] * q * bo * 1.6, Math.sin(a) * r - n[2] * q * bo * 1.6], r: q * bo * (.85 + .4 * z()), ge: ge + .014 * k, fk: fk + .05 * k, kb: kb + .08 * k, yk, om: 60 + 40 * z(), fa: z() * 6.28, tit: n, par: 1, yon: n, uz: uz * c, es: e, tau })); }
  const N = L.length, S0 = { ust, alt, rAl, N, L };

  // -------------------------------------------------------------- yol (kirilma.js kKur, kYol ile aynı)
  const don = (v, e, a) => { const c = Math.cos(a), s = Math.sin(a), d = (e[0] * v[0] + e[1] * v[1] + e[2] * v[2]) * (1 - c); return [v[0] * c + (e[1] * v[2] - e[2] * v[1]) * s + e[0] * d, v[1] * c + (e[2] * v[0] - e[0] * v[2]) * s + e[1] * d, v[2] * c + (e[0] * v[1] - e[1] * v[0]) * s + e[2] * d]; };
  const duzlem = (S, D) => { const U = M.birim([S.kon[0] - S.dk[0] + 1e-5, S.kon[1] - S.dk[1] + 2e-5, S.kon[2] - S.dk[2] + 1e-5]); let d = [D[0] + .12 * Math.sin(S.tohum * 12.9 + 1), D[1], D[2] + .12 * Math.cos(S.tohum * 7.7)]; d = M.birim(M.ekle(d, U, -M.nokta(d, U))); S.N0 = M.birim(M.ekle(d, U, -.62)); if (S.eks[3] > .5) S.N0 = M.birim(M.ekle([S.eks[0], S.eks[1], S.eks[2]], U, -M.nokta(S.eks, U))); const x = M.capraz(S.N0, D), l = Math.hypot(...x); S.ax = l < 1e-4 ? [1, 0, 0] : M.carp(x, 1 / l); S.eg = Math.atan2(l, M.nokta(S.N0, D)); };
  const yol = (S, v, s, us, fk, kab, yk) => { const r0 = Math.max(Math.hypot(v[0], v[1], v[2]), 1e-6 * S.Rk + 1e-9), w = yum(0, .85, s), R = S.Rk + (S.Rs - S.Rk) * w, rE = Math.min(.88 * R, .66 * r0), r = rE + (r0 - rE) * Math.max(1 - s ** us, 0) ** 1.45 + R * kab * Math.max(Math.sin(Math.PI * s ** .8), 0) ** 1.3, N0 = S.N0;
    const u = [v[0] / r0, v[1] / r0, v[2] / r0], k = M.nokta(u, N0) * .9 * yum(0, .35, s); let q = don([u[0] - N0[0] * k, u[1] - N0[1] * k, u[2] - N0[2] * k], N0, 8 * fk * s ** 1.5); const wt = S.eg * yum(.5, .95, s); if (wt) q = don(q, S.ax, wt); const ys = Math.sin(Math.PI * s), n = yk ? don(N0, S.ax, wt) : N0, y = ys * S.Rk * yk;
    const m = [0, 1, 2].map(i => S.dk[i] + (S.dl[i] - S.dk[i]) * w + q[i] * r + n[i] * y); m[1] += R * .45 * ys; if (S.masa > -1e5) { const yer = S.masa + S.Rk * .20, a = m[1] - yer; m[1] = yer + .5 * (a + Math.sqrt(a * a + S.Rk * S.Rk * .02)); } return m; };
  const AY0 = .090, AY1 = .165; // ayrılma anı (süre payı): en üst katman, dibe dek eklenen
  // damlanın eşya uzayındaki X noktası -> dünya. Yakın ve üstteki önce gider.
  const yer = (S, d, X) => { const u = sin01((ust - X[1]) / (ust - alt)), yan = (X[0] * S.gy[0] + X[2] * S.gy[2]) / .024, t = S.t, sr = S.sure, o = M.qDondur(S.q, [X[0] * S.ol, X[1] * S.ol, X[2] * S.ol]); let q = [S.kon[0] + o[0], S.kon[1] + o[1], S.kon[2] + o[2]];
    const de = sr * Math.max(.02, AY0 + AY1 * (u + .002) ** .85 - .010 * yan + d.ge), pr = yum(0, 1, (t - .02 * sr) / (de + .08 * sr)), x = [S.dk[0] - q[0], S.dk[1] - q[1], S.dk[2] - q[2]], l = Math.hypot(...x) || 1, a = Math.min(S.Rk, l * .5) * .36 * pr * (1 - .75 * u) / l, ya = 1 - Math.exp(-t / .09), rr = Math.hypot(X[0], X[2]) / .024, dis = M.qDondur(S.q, [X[0] / .024, 0, X[2] / .024]), ac = .0032 * S.ol * ya * rr;
    q = [q[0] + x[0] * a + dis[0] * ac, q[1] + x[1] * a + dis[1] * ac + S.Rk * .42 * pr * (1 - u) * (1 - u), q[2] + x[2] * a + dis[2] * ac];
    if (d.par) { const f = d.uz * S.ol * (1 - Math.exp(-t / d.tau)), n = M.qDondur(S.q, d.yon), td = Math.min(t, .3); q = [q[0] + n[0] * f, q[1] + n[1] * f - .55 * td * td, q[2] + n[2] * f]; }
    const s = sin01((t - de) / (sr * .56)); d.s = s; d.de = de; d.u = u; d.pr = pr * (1 - s); d.g = l > 0 ? [x[0] / l, x[1] / l, x[2] / l] : [0, 1, 0]; const w = S.eks[3]; return yol(S, [q[0] - S.dk[0], q[1] - S.dk[1], q[2] - S.dk[2]], s, 1.9, (1 - .42 * w) * (1 + d.fk * (1 + (d.par ? 0 : 3.2 * (1 - u) * (1 - u)))), (1.4 - .65 * w) * (1 + d.kb * (1 + (d.par ? 0 : 1.6 * (1 - u) * (1 - u)))), d.yk); };

  // -------------------------------------------------------------- bir karenin damlaları. u: bardakEk uni() çıktısı, K: kare bloğu, cayU: gövdenin çay yüzeyi
  const havuz = [], D = .0016;
  function hesapla(u, K, yuva, cayU) {
    const blk = (ad, n = 4) => K.veri.subarray(K.yer[ad].o, K.yer[ad].o + n), disk = blk('uDisk'), H = havuz[yuva] || (havuz[yuva] = { uDa: new Float32Array(N * 4), uDb: new Float32Array(N * 4), uDc: new Float32Array(N * 4), uDd: new Float32Array(N * 4), uDe: new Float32Array(N * 4), uDf: new Float32Array(N * 9) });
    const SS = [0, 1].map(j => { const a = j * 4, dl = blk(j ? 'uDelikE' : 'uDelik'), S = { kon: u.uKon.slice(a, a + 3), ol: u.uKon[a + 3], q: u.uDon.slice(a, a + 4), dk: u.uDk.slice(a, a + 3), Rk: u.uDk[a + 3], dl: [dl[0], dl[1], dl[2]], Rs: dl[3], t: Math.max(u.uOl[a], 0), sure: u.uOl[a + 1], tohum: u.uOl[a + 2], eks: u.uEks, masa: u.uUz[2] }; duzlem(S, disk); S.gy = M.qDondur(M.qTers(S.q), M.birim(M.cikar(S.dk, S.kon))); return S; });
    const S = SS[0], t = S.t, ulev = Math.min(1, Math.max(0, (t / S.sure - AY0 + .012) / AY1) ** 1.176), kutu = [9, 9, -9, -9], GI = blk('uGI0', 16), I = blk('uI', 16); let n = 0;
    const kutuya = (m, a) => { const c = M.mUygula(GI, m); if (c[3] < a * 1.02) { kutu[0] = kutu[1] = -1; kutu[2] = kutu[3] = 1; return; } const x = c[0] / c[3], y = c[1] / c[3], hx = a * I[0] / (c[3] - a), hy = a * I[5] / (c[3] - a); kutu[0] = Math.min(kutu[0], x - hx); kutu[1] = Math.min(kutu[1], y - hy); kutu[2] = Math.max(kutu[2], x + hx); kutu[3] = Math.max(kutu[3], y + hy); };
    for (const d of L) {
      const X = d.X, m = yer(S, d, X), s = d.s, ag = d.par ? yum(0, .035, t) : yum(d.de - .050, d.de + .022, t); if (ag <= 1e-3 || s > .985) continue; const bt = d.par ? 1 : M.lerp(.68, .44, yum(.02, .25, s)), r = d.r * S.ol * (d.par ? 1 : .90) * (1 - .30 * yum(.1, .8, s)) * (d.par ? 1 - .42 * yum(0, .25, s) : 1 - (.52 * (1 - yum(.02, .55, d.u)) + .25 * yum(.7, 1, d.u)) * yum(0, .22, s)) /* akışın ucu sivrilir */ * (1 - yum(.86, 1, s)) * (d.par ? .35 + .65 * yum(0, .05, t) : 1);
      const prK = d.pr * (1 - yum(0, .10, s)), gK = d.g, F = []; for (let k = 0; k < 3; k++) { const Y = [...X]; Y[k] += D; const p = yer(S, d, Y); F.push([(p[0] - m[0]) / (D * S.ol), (p[1] - m[1]) / (D * S.ol), (p[2] - m[2]) / (D * S.ol)]); } // sütunlar: dm/dX
      if (!d.par && prK > 0) for (const f of F) { const c = M.nokta(f, gK) * .8 * prK; f[0] += gK[0] * c; f[1] += gK[1] * c; f[2] += gK[2] * c; } // deliğe çekilen damla o yöne sivrilir
      { const e = (d.par ? .10 : .17) * Math.sin(t * d.om + d.fa) * yum(.0, .07, t) * (1 - .6 * s), q = d.tit, c = [M.nokta([F[0][0], F[1][0], F[2][0]], q), M.nokta([F[0][1], F[1][1], F[2][1]], q), M.nokta([F[0][2], F[1][2], F[2][2]], q)], uza = d.par ? d.es * (1 - Math.exp(-t / d.tau)) : 0; for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) F[k][i] = F[k][i] * (1 - .5 * e) + c[i] * q[k] * (1.5 * e + uza); } // çalkantı ve parmak boyunca uzama
      let xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0; for (const f of F) { xx += f[0] * f[0]; yy += f[1] * f[1]; zz += f[2] * f[2]; xy += f[0] * f[1]; xz += f[0] * f[2]; yz += f[1] * f[2]; }
      // uzama ekseni v (en büyük özvektör). Boyu akıştaki gerçek uzama kadar (komşusuna yetişsin diye biraz fazlası), eni hacmi koruyacak kadar incelir
      let de = Math.max(xx * (yy * zz - yz * yz) - xy * (xy * zz - yz * xz) + xz * (xy * yz - yy * xz), 1e-6), v = [.5, .3, .2]; for (let k = 0; k < 24; k++) v = M.birim([xx * v[0] + xy * v[1] + xz * v[2], xy * v[0] + yy * v[1] + yz * v[2], xz * v[0] + yz * v[1] + zz * v[2]]);
      const l1 = v[0] * (xx * v[0] + xy * v[1] + xz * v[2]) + v[1] * (xy * v[0] + yy * v[1] + yz * v[2]) + v[2] * (xz * v[0] + yz * v[1] + zz * v[2]), lk = M.sinir(l1, .7, d.par ? 30 : 1.35 + 28 * yum(.05, .26, s)), en = M.sinir(Math.sqrt(l1 / (lk * de)), d.par ? .12 : .22, 3), bo = lk * (1 + (d.par ? .25 : .65) * yum(1.3, 4, lk)) - l1 * en, /* yeni ayrılan damla önce tümsektir, akışa girince ip olur */ ek = .22 + .16 * yum(.05, .4, s);
      xx = xx * en + bo * v[0] * v[0] + ek; yy = yy * en + bo * v[1] * v[1] + ek; zz = zz * en + bo * v[2] * v[2] + ek; xy = xy * en + bo * v[0] * v[1]; xz = xz * en + bo * v[0] * v[2]; yz = yz * en + bo * v[1] * v[2];
      de = xx * (yy * zz - yz * yz) - xy * (xy * zz - yz * xz) + xz * (xy * yz - yy * xz); const ep = .024; let a = (yy * zz - yz * yz) / de + ep, b = (xx * zz - xz * xz) / de + ep, c = (xx * yy - xy * xy) / de + ep, ab = (xz * yz - xy * zz) / de, ac = (xy * yz - xz * yy) / de, bc = (xy * xz - xx * yz) / de; // ters + en uzun eksen sınırı
      const ol = 1.10 / (r * r); a *= ol; b *= ol; c *= ol; ab *= ol; ac *= ol; bc *= ol;
      const q = (a + b + c) / 3, p1 = ab * ab + ac * ac + bc * bc, p = Math.sqrt(((a - q) ** 2 + (b - q) ** 2 + (c - q) ** 2 + 2 * p1) / 6) + 1e-9, A = (a - q) / p, B = (b - q) / p, G = (c - q) / p, x = ab / p, y = ac / p, zq = bc / p, dB = A * (B * G - zq * zq) - x * (x * G - zq * y) + y * (x * zq - B * y), fi = Math.acos(M.sinir(dB / 2, -1, 1)) / 3, enB = q + 2 * p * Math.cos(fi), enK = Math.max(q + 2 * p * Math.cos(fi + 2.0944), q * .01), rk = 1 / Math.sqrt(enB), rb = 1 / Math.sqrt(enK);
      const e = yer(SS[1], d, X), o = M.qDondur(S.q, M.carp(X, S.ol)), i4 = n * 4; H.uDa.set([m[0], m[1], m[2], BETA * bt + Math.log(ag)], i4); H.uDb.set([a * bt, b * bt, c * bt, rk], i4); H.uDc.set([ab * bt, ac * bt, bc * bt, s], i4); /* bt: gövde damlaları daha yumuşak kaynaşır */ H.uDd.set([e[0] - m[0], e[1] - m[1], e[2] - m[2], rb * rb * (1 + 2.8 / BETA) / bt], i4); H.uDe.set([S.kon[0] + o[0] - m[0], S.kon[1] + o[1] - m[1], S.kon[2] + o[2] - m[2], 0], i4);
      const fd = r / Math.cbrt(Math.max(Math.abs(M.nokta(F[0], M.capraz(F[1], F[2]))), 1e-6)); for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) H.uDf[n * 9 + k * 3 + i] = M.sinir(F[k][i] * fd, -4 * r, 4 * r); kutuya(m, rb * 1.6); n++;
    }
    const wb = 1 - yum(.86, 1, ulev); if (wb > 1e-3) kutuya(M.topla(S.kon, M.qDondur(S.q, [0, .040 * S.ol, 0])), .049 * S.ol); if (!n && wb <= 1e-3) return null;
    const k = [Math.max(-1, kutu[0]), Math.max(-1, kutu[1]), Math.min(1, kutu[2]), Math.min(1, kutu[3])]; return { ...H, uDn: n, uGov: [wb > 1e-3 ? wb : 0, -.0019 * S.ol * (1 - yum(.03, .13, t)), GOV_K, S.ol], uGm: [...M.topla(S.kon, M.qDondur(S.q, [0, .040 * S.ol, 0])), .049 * S.ol], uKutu: k, bos: k[2] - k[0] < 1e-4 || k[3] - k[1] < 1e-4, uSn: t, uDal: .012 + .085 * yum(0, .10, t), ...cayU, uCay: [cayU.uCay[0] - (ust - alt) * cayU.uCayN[1] * ulev, 0, 0, 1], uGv: .00105 * yum(0, .055, t) };
  }
  return { ...S0, hesapla };
}

// ---------------------------------------------------------------- gölgelendirici
// P noktasından d yönüne bakınca görülen delik. rgb: disk + foton halkası, a: arkadaki çevrenin kalan payı. pu: yüzey pürüzü
if (!parcaVar('delikGor')) parca('delikGor', /* glsl */`
vec4 delikGor(vec3 P,vec3 d,float pu){
  vec3 k=uDelik.xyz-P; float R=uDelik.w,t=dot(k,d); if(t<=0.||R<=0.) return vec4(0.,0.,0.,1.);
  float L=length(k),y=max(.04,1.2*pu*pu*L/R),b=length(k-d*t)/R; if(b>4.+3.*y) return vec4(0.,0.,0.,1.);
  float go=smoothstep(1.+y,max(0.,1.-y),b);
  float c=dot(d,uDisk.xyz); c=abs(c)<.06?(c<0.?-.06:.06):c; vec3 q=P+d*(dot(k,uDisk.xyz)/c)-uDelik.xyz; float r=length(q)/R;
  float on=step(dot(q,d),0.),di=smoothstep(1.05-y,1.30+y,r)*(1.-smoothstep(1.5,2.3+y,r))*mix(1.-go,1.,on);
  float us=exp(-kare1((b-1.38)/(.17+y))),ha=exp(-kare1((b-1.04)/(.05+y)))*.05/(.05+y);
  return vec4(uDiskI.rgb*(1.5*di+.9*us*(1.-di)+1.6*ha),(1.-go)*(1.-.7*di));
}`);

parca('suIsik', /* glsl */`
#include <camSahne>
#include <delikGor>
uniform vec4 uCayS; uniform float uSn,uDal;
const float SU_N=1.334;
float fresnelSu(float c,float eta){float s2=eta*eta*(1.-c*c);if(s2>=1.)return 1.;float ct=sqrt(1.-s2),a=(eta*c-ct)/(eta*c+ct),b=(c-eta*ct)/(c+eta*ct);return .5*(a*a+b*b);}
vec3 gunesLobu(vec3 d,float sg2,float en){ vec3 k=d-uGunes.xyz; return min(uGunesI.rgb*exp(-.5*dot(k,k)/sg2)/(6.2832*sg2),vec3(en)); }
// kılcal dalga: X damlayla birlikte taşınan yer (m)
vec3 dalga(vec3 X,float a,float h){ vec3 q=X*430.+1.8*sin(X.yzx*260.+uSn*17.),s=vec3(cos(q.x+q.y*.6+uSn*41.),cos(q.y*.9-q.z*.7-uSn*36.),cos(q.z+q.x*.5+uSn*31.)),r=X.zxy*1250.+2.3*s; return a*(s+.50*h*vec3(cos(r.x+uSn*95.),cos(r.y-uSn*83.),cos(r.z+uSn*71.))); }
vec3 dalgali(vec3 N,vec3 X,float a,float s){ float k=smoothstep(.03,.35,s); vec3 w=dalga(X,a*mix(1.,.42,k),1.-.95*k); return normalize(N+w-N*dot(N,w)); }
// çıkan ışının gördüğü: ekran kopyası, olmazsa küp; önünde delik; içinde güneş
vec3 cevre(vec3 P,vec3 d,float iz){ float ag; vec2 u=sahneBul(P,d,ag); vec3 Z=mix(kupOku(d,iz*.7),min(textureLod(uSahneKopya,u,clamp(log2(max(iz*uEkran.y*.45,1.)),0.,3.)).rgb,vec3(60.)),ag);
  vec4 g=delikGor(P,d,.05+iz*.3); return Z*g.a+g.rgb+gunesLobu(d,1.6e-4+iz*iz*.35,420.); }
// sıvının rengi: L içerideki yol (m), g: bakış ile güneş arasındaki kosinüs
// güneş çalkalanan yüzeyden geçerken sıvının içinde toplanır: ince parlak ağ (X: damlayla taşınan yer)
float agIsik(vec3 X){ vec3 L=uGunes.xyz,q=(X-L*dot(X,L))*300.; q+=1.3*sin(q.yzx*.8+uSn*vec3(13.,-11.,9.)); float a=1.-abs(sin(q.x+.6*q.y)),b=1.-abs(sin(q.z*1.1-.7*q.y+1.7)),c=1.-abs(sin(q.y*1.2+.5*q.z+3.1)); float m=max(a*b,max(b*c,a*c)); return .35+3.4*m*m*m*m; }
vec3 icIsik(float L,float g){ float f=.0796*.51/pow(1.49-1.4*g,1.5)*.8+.016; return (exp(-uCayS.rgb*L*.55)+exp(-uCayS.rgb*L*1.2))*.5*(1.-exp(-2.6*L))*(uGunesI.rgb*f+.05*shIsik(uSH,vec3(0,1,0))); }
`);

parca('sivi', /* glsl */`
uniform vec4 uDa[DN],uDb[DN],uDc[DN],uDd[DN],uDe[DN]; uniform int uDn; uniform vec4 uGov,uGm; // a: merkez, birleşme+ağırlık; b,c: biçim (ters kare eksen matrisi), en ince yarıçap; d: önceki kareye kayma; e: ilk yerine kayma. uGov: gövde payı, aşınma, sertlik, ölçek
uniform sampler2D uProfil; uniform vec4 uPB,uPN,uCay,uCayN; uniform vec4 uKon[2],uDon[2]; uniform float uGv; // uGv: gövde yüzeyindeki dalganın boyu (m)
const float BET=float(BETA); const float GEN=1.+2.8/BET;
vec4 Q[AN]; float Rq[AN]; int Iq[AN]; int nQ; float tA,tB,tU; vec3 gO,gD;
vec3 sym(int i,vec3 v){ vec3 a=uDb[i].xyz,b=uDc[i].xyz; return vec3(a.x*v.x+b.x*v.y+b.y*v.z,b.x*v.x+a.y*v.y+b.z*v.z,b.y*v.x+b.z*v.y+a.z*v.z); }
// bardağın içindeki çayın biçimi (eşya uzayı, m): iç yüzey ile çay düzlemi arası
float govde(vec3 q){ vec2 b=vec2(uPB.x,uPB.z-uPB.y),k=vec2(length(q.xz),q.y-uPB.y)/b,c=clamp(k,0.,1.); float a=textureLod(uProfil,(c*(uPN.zw-1.)+.5)*uPN.xy,0.).a+length((k-c)*b),y=dot(q,uCayN.xyz)-uCay.x,h=max(.0016-abs(a-y),0.); float w=sin(q.y*250.+2.1*sin(q.x*170.+uSn*21.)-uSn*52.)+.8*sin(dot(q,vec3(270.,130.,-240.))+1.8*sin(q.y*170.-uSn*17.)+uSn*44.)+.45*sin(dot(q,vec3(-340.,260.,390.))-uSn*61.); return max(a,y)+h*h*.25/.0016-uGv*w*.6; }
vec3 yerel(vec3 p){ return qdon(vec4(-uDon[0].xyz,uDon[0].w),p-uKon[0].xyz)/uKon[0].w; }
// ışına değebilecek damlaları ayıkla: ışın boyunca her biri t'nin ikinci dereceden işlevi
void isinKur(vec3 O,vec3 d){ nQ=0; tA=1e9; tB=-1e9; tU=1e9;
  for(int i=0;i<uDn;i++){ vec3 q=O-uDa[i].xyz; float qd=dot(q,d); if(dot(q,q)-qd*qd>uDd[i].w) continue; vec3 Sd=sym(i,d); float A=dot(d,Sd),B=dot(q,Sd),C=dot(q,sym(i,q)),m=C-B*B/A; if(m>GEN) continue; float tc=-B/A,h=sqrt((GEN-m)/A); if(tc+h<0.) continue;
    tA=min(tA,tc-h); tB=max(tB,tc+h); float es=uDa[i].w/BET; if(m<es) tU=min(tU,tc-sqrt((es-m)/A)); if(nQ<AN){ Q[nQ]=vec4(A,2.*B,C,uDa[i].w); Rq[nQ]=uDb[i].w; Iq[nQ]=i; nQ++; } }
  if(uGov.x>0.){ gO=yerel(O); gD=qdon(vec4(-uDon[0].xyz,uDon[0].w),d)/uKon[0].w; vec3 q=O-uGm.xyz; float b=dot(q,d),h=b*b-dot(q,q)+uGm.w*uGm.w; if(h>0.&&-b+sqrt(h)>0.){ tA=min(tA,-b-sqrt(h)); tB=max(tB,-b+sqrt(h)); } } }
// alan: <0 içeride. Rb: buradaki yüzeyin ortalama yarıçapı (uzaklık kestirimi)
float alan(float t,out float Rb){ float F=1e-24,G=1e-26; for(int i=0;i<nQ;i++){ vec4 q=Q[i]; float e=exp(q.w-BET*((q.x*t+q.y)*t+q.z)); F+=e; G+=e*Rq[i]; }
  if(uGov.x>0.){ float e=uGov.x*exp(-uGov.z*(govde(gO+gD*t)*uGov.w+uGov.y)); F+=e; G+=e*(2.*BET/uGov.z); } Rb=G/F; return -log(F)/BET; }
// dışarıdan ilk yüzey
bool giris(out float t){ float R,t0=max(tA,0.),p0,p; t=t0; p0=alan(t,R); if(p0<0.) return true;
  for(int i=0;i<ADIM;i++){ float s=max(R*(sqrt(1.+p0)-1.)*1.12,2.2e-4); bool son=t0+s>=tU; t=son?tU:t0+s; if(t>tB) return false; p=alan(t,R);
    if(p<=0.||son){ float a=t0,b=t,fa=p0,fb=min(p,-1e-5); for(int j=0;j<3;j++){ float m=mix(a,b,clamp(fa/(fa-fb),.06,.94)),r,f=alan(m,r); if(f<0.){b=m;fb=f;}else{a=m;fa=f;} } t=mix(a,b,fa/(fa-fb)); return true; } t0=t; p0=p; }
  return p0<.02; }
// içeriden ilk çıkış
float cikis(){ float a=0.,fa=-1e-3,R,en=max(tB,1e-4); for(int j=1;j<=CADIM;j++){ float t=en*pow(float(j)/float(CADIM),1.35),f=alan(t,R); if(f>0.){ float b=t,fb=f; for(int k=0;k<3;k++){ float m=mix(a,b,clamp(fa/(fa-fb),.08,.92)); f=alan(m,R); if(f>0.){b=m;fb=f;}else{a=m;fa=f;} } return mix(a,b,fa/(fa-fb)); } a=t; fa=f; } return en; }
// yüzey normali, önceki kareye kayma, damlayla taşınan yer (yalnız son ışının değdiği damlalardan)
void yuz(vec3 p,out vec3 N,out vec3 kay,out vec3 X,out float s){ vec3 g=vec3(0); float F=1e-20; kay=vec3(0); X=vec3(0); s=0.; for(int j=0;j<nQ;j++){ int i=Iq[j]; vec3 q=p-uDa[i].xyz,v=sym(i,q); float k=dot(q,v); if(k>9.) continue; float e=exp(uDa[i].w-BET*k); g+=2.*e*v; F+=e; kay+=e*uDd[i].xyz; X+=e*uDe[i].xyz; s+=e*uDc[i].w; }
  if(uGov.x>0.){ vec3 q=yerel(p); float d0=govde(q),e=uGov.x*exp(-uGov.z*(d0*uGov.w+uGov.y)); const vec2 h=vec2(3e-4,0.); vec3 n=vec3(govde(q+h.xyy)-govde(q-h.xyy),govde(q+h.yxy)-govde(q-h.yxy),govde(q+h.yyx)-govde(q-h.yyx)); n=normalize(qdon(uDon[0],n)+1e-9); g+=n*(e*uGov.z/BET); F+=e; kay+=e*(uKon[1].xyz+qdon(uDon[1],q)*uKon[1].w-p); }
  N=normalize(g+1e-9); kay/=F; X=p+X/F-uKon[0].xyz; s/=F; }
`);

export const SIVI_VS = /* glsl */`uniform vec4 uKutu; void main(){ gl_Position=vec4(mix(uKutu.xy,uKutu.zw,vec2(gl_VertexID&1,gl_VertexID>>1)),0.,1.); }`;
export const SIVI_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <diskArka>
#include <suIsik>
#include <sivi>
layout(location=0) out vec4 o0; layout(location=1) out vec2 o1;
void main(){
  vec3 d=pikselYon(gl_FragCoord.xy*uEkran.zw),O=uKam.xyz; float bas=max(0.,dot(uGm.xyz-O,d)-.12*uGov.w); O+=d*bas; isinKur(O,d); float t=0.; bool var_=tB>0.&&giris(t);
  vec3 P=O+d*t,N=-d,kay=vec3(0),X=vec3(0); float s=0.; if(var_) yuz(P,N,kay,X,s); if(dot(N,d)>-.02) N=normalize(N-d*(dot(N,d)+.02));
  vec3 Nd=dalgali(N,X,uDal,s); if(dot(Nd,d)>-.02) Nd=N; float c=clamp(-dot(Nd,d),0.,1.),F=fresnelSu(c,1./SU_N);
  // içeride: kırıl, çıkışı bul, gerekirse iç yüzden yansı
  vec3 D=refract(d,Nd,1./SU_N),p=P-N*2e-5; float L=0.,T=1.; vec3 Xc=X; if(var_) for(int k=0;k<SEK;k++){ isinKur(p,D); float u=cikis(); L+=u; p+=D*u; vec3 n,a,x; float q; yuz(p,n,a,x,q); if(k==0) Xc=mix(X,x,.5); n=dalgali(n,x,uDal*.8,q); float cc=dot(D,n); if(cc<0.){ n=normalize(n-D*(cc-.02)); cc=dot(D,n); } vec3 y=refract(D,-n,SU_N); if(dot(y,y)>.1){ T*=1.-fresnelSu(cc,SU_N); D=normalize(y); break; } D=reflect(D,-n); p-=n*4e-5; if(k==SEK-1) T*=.75; }
  vec3 fx=dFdx(D),fy=dFdy(D); float iz=clamp(sqrt(max(dot(fx,fx),dot(fy,fy))),0.,.5); fx=dFdx(Nd); fy=dFdy(Nd); float iy=clamp(2.*sqrt(max(dot(fx,fx),dot(fy,fy))),0.,.5);
  if(!var_||delikOnu(P)) discard;
  float in_=1.-smoothstep(0.,.028,L); L+=(.0065+.0060*smoothstep(0.,.25,s))*(1.-exp(-L/.0020))*exp(-L/.022); vec3 A=exp(-uCayS.rgb*L*uCayS.w)*mix(vec3(.62,.42,.25),vec3(1),smoothstep(.02,.42,c))*mix(vec3(1),vec3(1.14,.87,.58),in_),R=reflect(d,Nd); vec4 dg=delikGor(P,R,.05+iy*.3); float g=dot(d,uGunes.xyz);
  float ag=agIsik(Xc); vec3 r=(1.-F)*(T*A*cevre(p,D,iz)*(1.+.3*in_)*(.74+.30*ag)+icIsik(L,g)*ag)+F*(min(kupOku(R,.01+iy*.7),vec3(40.))*dg.a+dg.rgb)+F*gunesLobu(R,2.5e-4+iy*iy*.35,900.);
  float b=length(P-uDelik.xyz)/uDelik.w; r+=vec3(1.,.36,.08)*kare1(1.-smoothstep(1.05,1.9,b))*1.6*smoothstep(.4,.9,s);
  o0=vec4(min(max(r,0.),vec3(120.)),length(P-uKam.xyz)); vec4 a=uGI0*vec4(P,1.),e=uGIe*vec4(P+kay,1.); o1=(a.xy/a.w-e.xy/e.w)*.5;
  vec4 cl=uGI*vec4(P,1.);
#ifdef TERS_Z
  gl_FragDepth=cl.z/cl.w;
#else
  gl_FragDepth=cl.z/cl.w*.5+.5;
#endif
}`;

// Serbest damlacık: küre üstünde aynı sıvı (yol kirişten çözümlemeli)
export const DAMLA_FS = /* glsl */`
#include <Kare>
#include <ortak>
#include <derinlik>
#include <diskArka>
#include <suIsik>
in vec3 vP; in vec3 vN; in vec3 vTg; in vec4 vS; in vec4 vO; in vec4 vB; layout(location=0) out vec4 o0; layout(location=1) out vec2 o1;
void main(){ vec3 d=normalize(vP-uKam.xyz),N=normalize(vN); float r=vB.x; if(dot(N,d)>-.02) N=normalize(N-d*(dot(N,d)+.02)); float c=clamp(-dot(N,d),0.,1.),F=fresnelSu(c,1./SU_N); vec3 D=refract(d,N,1./SU_N); float L=-2.*r*dot(N,D); float Le=L*clamp(.0030/r,1.,1.5)+.0022; vec3 n=normalize(N*r+D*L),y=refract(D,-n,SU_N); D=dot(y,y)>.1?normalize(y):reflect(D,-n);
  vec3 fx=dFdx(D),fy=dFdy(D); float iz=clamp(sqrt(max(dot(fx,fx),dot(fy,fy))),0.,.5); if(delikOnu(vP)) discard; vec3 R=reflect(d,N); vec4 dg=delikGor(vP,R,.1);
  vec3 A=exp(-uCayS.rgb*Le)*vec3(1.12,.89,.64)*(1.25+1.6*pow(max(dot(D,uGunes.xyz),0.),5.)),k=(1.-F)*((1.-F)*A*cevre(vP+D*r,D,iz)+icIsik(L,dot(d,uGunes.xyz)))+F*(min(kupOku(R,.03),vec3(40.))*dg.a+dg.rgb)+F*gunesLobu(R,.004,300.); k+=vec3(1.,.36,.08)*vB.z*vB.z*1.6;
  o0=vec4(min(max(k,0.),vec3(120.)),length(vP-uKam.xyz)); o1=(vS.xy/vS.w-vO.xy/vO.w)*.5; }`;

// Gölge: damlalar örneklenmiş elipsoit
export const SIVI_GOLGE_VS = /* glsl */`uniform vec4 uDa[DN]; uniform vec3 uDf[DN*3]; uniform mat4 uCizM; layout(location=0) in vec3 aB; void main(){ int i=gl_InstanceID; vec3 p=uDa[i].xyz+1.12*(uDf[i*3]*aB.x+uDf[i*3+1]*aB.y+uDf[i*3+2]*aB.z); gl_Position=uCizM*vec4(p,1.); }`;
