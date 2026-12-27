// Dönel cam eşya profilleri: kapalı kesit eğrisi (r,y) -> işaretli uzaklık dokusu + ekranda çizilecek zarf örgüsü.
// Denetim noktaları santimetre; eğri düzgün kübik B-eğrisi (C2, yansımada kırık yok). Sıra: eksen altı -> dış yüzey -> ağız -> iç yüzey -> eksen.
export const PROFIL = {
  // ince belli: 8.6 cm boy, ağız 5.6, bel 4.1, alt gövde 5.2, dip ~7 mm
  bardak: {
    dis: [[0, .17], [.7, .165], [1.25, .13], [1.56, -.005], [1.82, -.03], [2.02, .16], [2.13, .55], [2.36, 1.15], [2.59, 1.85], [2.675, 2.55], [2.55, 3.35], [2.27, 4.2], [2.06, 4.95], [2.0, 5.55], [2.08, 6.25], [2.29, 7.05], [2.54, 7.8], [2.72, 8.32]],
    agiz: [[2.80, 8.55], [2.785, 8.66], [2.68, 8.66], [2.615, 8.52]],
    ic: [[2.545, 8.28], [2.375, 7.78], [2.13, 7.05], [1.92, 6.25], [1.84, 5.55], [1.90, 4.95], [2.10, 4.2], [2.37, 3.35], [2.475, 2.6], [2.36, 1.95], [2.02, 1.32], [1.5, .92], [.8, .76], [0, .73]],
    cay: { seviye: 7.45, dem: 1 },
  },
  // kısa su bardağı
  su_bardagi: {
    dis: [[0, .1], [1.2, .1], [2.4, .02], [2.75, .0], [2.95, .2], [3.0, .7], [3.05, 2], [3.15, 4], [3.28, 6.5], [3.4, 9]],
    agiz: [[3.46, 10.35], [3.45, 10.5], [3.33, 10.5], [3.3, 10.35]],
    ic: [[3.22, 9], [3.1, 6.5], [2.97, 4], [2.86, 2.2], [2.76, 1.4], [2.4, 1.02], [1.3, .95], [0, .95]],
    cay: null,
  },
  // cam su şişesi
  sise: {
    dis: [[0, .5], [1.4, .42], [2.6, .05], [3.1, 0], [3.45, .25], [3.5, 1], [3.5, 5], [3.5, 11], [3.45, 14.5], [3.0, 17], [1.9, 19.2], [1.45, 21], [1.4, 23]],
    agiz: [[1.6, 23.6], [1.62, 24.4], [1.5, 24.85], [1.2, 24.85], [1.1, 24.3]],
    ic: [[1.1, 23], [1.15, 21], [1.6, 19.1], [2.7, 16.8], [3.2, 14.4], [3.25, 11], [3.25, 5], [3.2, 1.6], [2.7, .85], [1.4, .95], [0, 1.05]],
    cay: null,
  },
  // küçük şekerlik kase
  kase: {
    dis: [[0, .25], [1.0, .22], [1.6, .0], [1.9, .02], [2.1, .3], [2.8, .8], [3.7, 1.7], [4.2, 2.8], [4.4, 3.7]],
    agiz: [[4.5, 4.1], [4.47, 4.25], [4.32, 4.25], [4.25, 4.05]],
    ic: [[4.12, 3.6], [3.9, 2.8], [3.4, 1.9], [2.5, 1.15], [1.4, .8], [0, .75]],
    cay: null,
  },
  // gaz lambası / mum fanusu (iki ucu açık boru: iç eğri alttan döner)
  fanus: {
    kapali: true,
    dis: [[3.0, .1], [3.1, .6], [3.5, 2], [4.3, 4.5], [4.4, 6.5], [3.6, 9], [2.7, 11.5], [2.4, 14], [2.45, 16.5]],
    agiz: [[2.5, 17.3], [2.47, 17.45], [2.33, 17.45], [2.28, 17.3]],
    ic: [[2.24, 16.5], [2.2, 14], [2.5, 11.5], [3.4, 9], [4.2, 6.5], [4.1, 4.5], [3.3, 2], [2.9, .6], [2.8, .1], [2.85, -.03], [2.95, -.03]],
    cay: null,
  },
};

const bEgri = (P, kapali, ince) => { // düzgün kübik B-eğrisi örnekleri [r,y,nr,ny]
  const n = P.length, al = (i) => kapali ? P[(i + n) % n] : i < 0 ? [-P[-i][0], P[-i][1]] : i >= n ? [-P[2 * n - 2 - i][0], P[2 * n - 2 - i][1]] : P[i];
  const cikti = [], par = kapali ? n : n - 1;
  for (let i = 0; i < par; i++) for (let j = 0; j < ince; j++) {
    const t = j / ince, a = al(i - 1), b = al(i), c = al(i + 1), d = al(i + 2), w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], v = [-((1 - t) ** 2) / 2, (3 * t * t - 4 * t) / 2, (-3 * t * t + 2 * t + 1) / 2, t * t / 2];
    const f = (w, k) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k] + w[3] * d[k]; const tr = f(v, 0), ty = f(v, 1), l = Math.hypot(tr, ty) || 1;
    cikti.push([f(w, 0), f(w, 1), ty / l, -tr / l]);
  }
  if (!kapali) { const a = al(n - 2), b = al(n - 1); cikti.push([0, (4 * b[1] + 2 * a[1]) / 6, 0, 1]); } else cikti.push([...cikti[0]]);
  return cikti;
};

// Profili pişir: doku verisi (RGBA32F: uzaklık, normal r, normal y, boşluk uzaklığı), sınırlar, zarf örgüsü. Birim metre.
export function profilPisir(tanim, { w = 224, h = 576, dilim = 72, ince = 14 } = {}) {
  const cm = .01, tum = [...tanim.dis, ...tanim.agiz, ...tanim.ic].map(([r, y]) => [r * cm, y * cm]);
  const E = bEgri(tum, !!tanim.kapali, ince), N = E.length; let rE = 0, yA = 1, yU = 0, agizI = 0;
  E.forEach((e, i) => { rE = Math.max(rE, e[0]); yA = Math.min(yA, e[1]); if (e[1] > yU) { yU = e[1]; agizI = i; } });
  for (const e of E) e[1] -= yA; yU -= yA; yA = 0; // taban tam 0
  const pay = .0045, rM = rE + pay, y0 = -pay, y1 = yU + pay, veri = new Float32Array(w * h * 4);
  // iki uzaklık: bütün eğri (cam) ve iç eğri (boşluk, ağızdan yukarı uzatılmış). Arama: komşudan başlayan pencere + seyrek genel tarama.
  const X = Float64Array.from(E, e => e[0]), Y = Float64Array.from(E, e => e[1]), O = new Float64Array(3);
  const aday = (r, y, a, b, yc, L) => { // 8x8 teksellik öbeğin en yakın adayları
    let en = 1e9; for (let i = a; i < b; i++) { const dr = X[i] - r, dy = Y[i] - y, m = dr * dr + dy * dy; if (m < en) en = m; }
    const s = (Math.sqrt(en) + 2 * yc) ** 2; let n = 0; for (let i = a; i < b; i++) { const dr = X[i] - r, dy = Y[i] - y; if (dr * dr + dy * dy <= s) L[n++] = i; } return n;
  };
  const ara = (r, y, a, b, L, n) => {
    let en = 1e9, ei = a; for (let k = 0; k < n; k++) { const i = L[k], dr = X[i] - r, dy = Y[i] - y, m = dr * dr + dy * dy; if (m < en) { en = m; ei = i; } }
    let sm = 1e9; for (let i = Math.max(a, ei - 1); i <= Math.min(b - 2, ei); i++) { const A = E[i], B = E[i + 1], ex = B[0] - A[0], ey = B[1] - A[1], t = Math.min(1, Math.max(0, ((r - A[0]) * ex + (y - A[1]) * ey) / (ex * ex + ey * ey))), qx = r - A[0] - ex * t, qy = y - A[1] - ey * t, m = qx * qx + qy * qy; if (m < sm) { sm = m; const nx = A[2] + (B[2] - A[2]) * t, ny = A[3] + (B[3] - A[3]) * t, l = Math.hypot(nx, ny) || 1; O[0] = Math.sqrt(m) * (qx * nx + qy * ny >= 0 ? 1 : -1); O[1] = nx / l; O[2] = ny / l; } }
    return O;
  };
  const rAgiz = E[agizI][0];
  const L1 = new Int32Array(N), L2 = new Int32Array(N), sr = rM / (w - 1), sy = (y1 - y0) / (h - 1), yc = Math.hypot(sr, sy) * 4.6;
  for (let J = 0; J < h; J += 8) for (let I = 0; I < w; I += 8) {
    const n1 = aday(sr * (I + 3.5), y0 + sy * (J + 3.5), 0, N, yc, L1), n2 = aday(sr * (I + 3.5), y0 + sy * (J + 3.5), agizI, N, yc, L2);
    for (let j = J; j < Math.min(h, J + 8); j++) for (let i = I; i < Math.min(w, I + 8); i++) {
      const r = sr * i, y = y0 + sy * j, o = (j * w + i) * 4, c = ara(r, y, 0, N, L1, n1); veri[o] = c[0]; veri[o + 1] = c[1]; veri[o + 2] = c[2];
      let bos = -ara(r, y, agizI, N, L2, n2)[0]; if (y > yU) bos = r < rAgiz ? -Math.min(Math.abs(bos), rAgiz - r) : Math.max(Math.abs(bos) * .5, r - rAgiz); // boşluğun içi eksi
      veri[o + 3] = bos;
    }
  }
  // zarf: dış eğri 0.4 mm şişirilmiş, üstü kapalı
  const son = agizI, halka = [[0, -.0004]]; let sonE = null; for (let i = 0; i <= son; i++) { const e = E[i], u = sonE ? Math.hypot(e[0] - sonE[0], e[1] - sonE[1]) : 1; if (u > .0022 || i === son) { halka.push([Math.max(1e-4, e[0] + e[2] * .0004), e[1] + e[3] * .0004]); sonE = e; } } halka.push([0, yU + .0004]);
  const K = [], D = []; halka.forEach(([r, y]) => { const rr = r / Math.cos(Math.PI / dilim); for (let a = 0; a < dilim; a++) { const f = a / dilim * 2 * Math.PI; K.push(rr * Math.cos(f), y, rr * Math.sin(f)); } });
  for (let i = 0; i < halka.length - 1; i++) for (let a = 0; a < dilim; a++) { const p = i * dilim + a, q = i * dilim + (a + 1) % dilim; D.push(p, p + dilim, q, q, p + dilim, q + dilim); }
  const icR = (y) => { let en = 1e9, r = 0; for (let i = agizI; i < N; i++) { const m = Math.abs(E[i][1] - y); if (m < en) { en = m; r = E[i][0]; } } return r; };
  return { egri: E, agizI, w, h, veri, rM, y0, y1, yuk: yU, rEnBuyuk: rE, icR, konum: new Float32Array(K), dizin: new Uint16Array(D), cay: tanim.cay && { seviye: tanim.cay.seviye * cm, dem: tanim.cay.dem } };
}
