// Atmosfer: Hillaire 2020 tarzı. Geçirgenlik ve çoklu saçılma tabloları CPU'da bir kez hesaplanıp dokuya yüklenir,
// böylece CPU (güneş ışığı, SH) ve GPU aynı modeli kullanır. Birim: km.
import { parca } from '../cekirdek/gl.js';
export const RY = 6360, RT = 6460;               // yer ve atmosfer tepesi
export const E0 = [11.8, 10.8, 9.9];            // atmosfer dışı güneş (14 derecede yerde ~8)
export const BR = [6.1e-3, 13.4e-3, 31.8e-3], MS = [0.0086, 0.0106, 0.0136], ME = MS.map((x, i) => x * [1.08, 1.12, 1.2][i]), OZ = [1.5e-3, 1.75e-3, 0.085e-3], GM = 0.78; // sRGB bantlarına göre; pus küçük taneli (mavi daha çok söner)
export const GW = 256, GH = 64, CW = 32, CH = 32;
const HT = Math.sqrt(RT * RT - RY * RY), DR = Math.PI / 180, F4 = 1 / (4 * Math.PI);
const son = (x, a, b) => x < a ? a : x > b ? b : x, yum = (a, b, x) => { const t = son((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export { yum };

let gT = null, cT = null;
const yogR = h => Math.exp(-h / 8), yogM = h => Math.exp(-h / 1.2), yogO = h => Math.max(0, 1 - Math.abs(h - 25) / 15);
const tepeye = (r, mu) => -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + RT * RT));
const yere = (r, mu) => { const d = r * r * (mu * mu - 1) + RY * RY; if (d < 0 || mu >= 0) return -1; return -r * mu - Math.sqrt(d); };

function gecirgenlikYap() {
  gT = new Float32Array(GW * GH * 4);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const rho = HT * j / (GH - 1), r = Math.sqrt(rho * rho + RY * RY), dn = RT - r, dx = rho + HT, d = dn + (dx - dn) * i / (GW - 1);
    const mu = d < 1e-6 ? 1 : son((HT * HT - rho * rho - d * d) / (2 * r * d), -1, 1);
    let R = 0, M = 0, O = 0; const N = 36;
    for (let k = 0; k < N; k++) { const a = (k / N) ** 2, b = ((k + 1) / N) ** 2, t = d * (a + b) / 2, dt = d * (b - a), h = Math.sqrt(r * r + t * t + 2 * r * t * mu) - RY; R += yogR(h) * dt; M += yogM(h) * dt; O += yogO(h) * dt; }
    const o = (j * GW + i) * 4; for (let c = 0; c < 3; c++) gT[o + c] = Math.exp(-(BR[c] * R + ME[c] * M + OZ[c] * O)); gT[o + 3] = 1;
  }
}
const iki = (D, w, h, x, y, o) => { x = son(x, 0, w - 1); y = son(y, 0, h - 1); const i = Math.min(w - 2, x | 0), j = Math.min(h - 2, y | 0), f = x - i, g = y - j, a = (j * w + i) * 4, b = a + w * 4; for (let c = 0; c < 3; c++) o[c] = (D[a + c] * (1 - f) + D[a + 4 + c] * f) * (1 - g) + (D[b + c] * (1 - f) + D[b + 4 + c] * f) * g; return o; };
// Güneş ışığının (h, mu) noktasına kadar geçirgenliği; ufkun altında yumuşakça söner
export function gecir(h, mu, o = [0, 0, 0], pay = 0.0075) {
  if (!gT) gecirgenlikYap();
  const r = RY + son(h, 0, 100), rho = Math.sqrt(Math.max(0, r * r - RY * RY)), dn = RT - r, d = tepeye(r, mu), ufuk = -rho / r;
  iki(gT, GW, GH, (d - dn) / (rho + HT - dn) * (GW - 1), rho / HT * (GH - 1), o);
  const g = yum(-pay, pay, mu - ufuk); o[0] *= g; o[1] *= g; o[2] *= g; return o;
}
const muX = m => (0.5 + 0.5 * Math.sign(m) * Math.sqrt(Math.abs(m))) * (CW - 1), xMu = i => { const a = i / (CW - 1) * 2 - 1; return Math.sign(a) * a * a; };
const hY = h => Math.sqrt(son(h / 100, 0, 1)) * (CH - 1);
const cok = (h, mu, o) => iki(cT, CW, CH, muX(mu), hY(h), o);

// Bir ışın boyunca saçılma. s: güneş yönü (y yukarı), v: bakış; dönen radyans (E=1), T: ışın geçirgenliği
function yuru(h0, v, s, N, coklu, L, T) {
  const r0 = RY + h0, yer = yere(r0, v[1]), tm = yer > 0 ? yer : tepeye(r0, v[1]), c = v[0] * s[0] + v[1] * s[1] + v[2] * s[2];
  const pr = coklu ? 0.75 * F4 * (1 + c * c) : F4, g = GM, pm = coklu ? 1.5 * F4 * (1 - g * g) / (2 + g * g) * (1 + c * c) / Math.pow(1 + g * g - 2 * g * c, 1.5) : F4;
  const t3 = [0, 0, 0], m3 = [0, 0, 0], F = [0, 0, 0]; L[0] = L[1] = L[2] = 0; T[0] = T[1] = T[2] = 1;
  for (let k = 0; k < N; k++) {
    const a = (k / N) ** 2, b = ((k + 1) / N) ** 2, t = tm * (a + b) / 2, dt = tm * (b - a), y = r0 + v[1] * t, x = v[0] * t, z = v[2] * t, r = Math.sqrt(x * x + y * y + z * z), h = r - RY;
    const dR = yogR(h), dM = yogM(h), dO = yogO(h), mu = (x * s[0] + y * s[1] + z * s[2]) / r; gecir(h, mu, t3); if (coklu) cok(h, mu, m3);
    for (let q = 0; q < 3; q++) { const sr = BR[q] * dR, sm = MS[q] * dM, ex = sr + ME[q] * dM + OZ[q] * dO + 1e-9, u = Math.exp(-ex * dt), S = (sr * pr + sm * pm) * t3[q] + (sr + sm) * m3[q]; L[q] += T[q] * S * (1 - u) / ex; F[q] += T[q] * (sr + sm) * (1 - u) / ex; T[q] *= u; }
  }
  return { yer: yer > 0, tm, F };
}
const YN = 32, YONLER = Array.from({ length: YN }, (_, i) => { const y = 1 - 2 * (i + 0.5) / YN, a = i * 2.399963, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; });
function cokluYap() {
  if (!gT) gecirgenlikYap();
  const D = new Float32Array(CW * CH * 4), L = [0, 0, 0], T = [0, 0, 0], g3 = [0, 0, 0];
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const mu = xMu(i), h = Math.max(0.005, 100 * (j / (CH - 1)) ** 2 * 0.999), s = [Math.sqrt(1 - mu * mu), mu, 0], A = [0, 0, 0], B = [0, 0, 0];
    for (const v of YONLER) {
      const e = yuru(h, v, s, 14, false, L, T);
      for (let c = 0; c < 3; c++) { A[c] += L[c] / YN; B[c] += e.F[c] / YN; }
      if (e.yer) { const y = RY + h + v[1] * e.tm, x = v[0] * e.tm, z = v[2] * e.tm, m = (x * s[0] + y * s[1]) / Math.hypot(x, y, z); gecir(0, m, g3); for (let c = 0; c < 3; c++) A[c] += T[c] * g3[c] * Math.max(0, m) * 0.12 / Math.PI / YN; }
    }
    const o = (j * CW + i) * 4; for (let c = 0; c < 3; c++) D[o + c] = A[c] / (1 - B[c]); D[o + 3] = 1;
  }
  cT = D;
}
export function tablolar() { if (!cT) cokluYap(); return { gT, cT }; }

// --- gök örnekleri: her tam derece için güneşe göre yön ızgarasında radyans (E0 ile çarpılmış, kazançsız) ---
const ON = 80, OY = Array.from({ length: ON }, (_, i) => { const y = (i + 0.5) / ON, a = i * 2.399963, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; });
const ornekler = new Map();
function ornekle(der) {
  let O = ornekler.get(der); if (O) return O; tablolar();
  const s = [Math.cos(der * DR), Math.sin(der * DR), 0], L = [0, 0, 0], T = [0, 0, 0], v = new Float32Array(ON * 3), E = [0, 0, 0], ort = [0, 0, 0];
  OY.forEach((y, i) => { yuru(0.02, y, s, 18, true, L, T); for (let c = 0; c < 3; c++) { v[i * 3 + c] = L[c] * E0[c]; E[c] += v[i * 3 + c] * y[1] * 2 * Math.PI / ON; ort[c] += v[i * 3 + c] / ON; } });
  O = { v, E, ort, L: ort[0] * 0.2126 + ort[1] * 0.7152 + ort[2] * 0.0722 }; ornekler.set(der, O); return O;
}
export function isit(a, b) { for (let d = a; d <= b; d++) ornekle(d); } // oyun sırasında takılma olmasın
export const yukseklikDer = y => Math.asin(son(y[1], -1, 1)) / DR;
// Alacakaranlık kazancı: gerçek gök 12 derecede binlerce kat söner; göz uyumunu ortalama parlaklık hedefiyle taklit eder.
const HEDEF = [[-16, 0.0022], [-12, 0.0065], [-8, 0.018], [-6, 0.030], [-4, 0.052], [-2, 0.088], [0, 0.135], [3, 0.2], [6, 0.26]];
const kazTam = d => { if (d >= 6) return 1; d = Math.max(-16, d); let h = 0; for (let i = 1; i < HEDEF.length; i++) if (d <= HEDEF[i][0]) { const [a, x] = HEDEF[i - 1], [b, y] = HEDEF[i]; h = Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * (d - a) / (b - a)); break; } return Math.min(3000, Math.max(1, h / ornekle(d).L)); };
export function kazanc(der, yukKm = 0) { // yükseldikçe ufuk alçalır, güneş "daha yukarıda" olur
  der += Math.acos(RY / (RY + Math.max(0, yukKm))) / DR; if (der >= 6) return 1; const a = Math.floor(der), f = der - a; return Math.exp(Math.log(kazTam(a)) * (1 - f) + Math.log(kazTam(a + 1)) * f);
}
// alacakaranlıkta gök maviye kayar (mavi saat)
export const kazRenk = der => { const t = 1 - yum(-5, 9, der); return [1 - 0.36 * t, 1 - 0.07 * t, 1 + 0.20 * t]; };
export const ufukRenk = der => { const t = 1 - yum(3, 16, der); return [1 + 0.05 * t, 1 - 0.075 * t, 1 + 0.03 * t]; }; // alçak güneşte yeşilimsi pusu alır
const kazAgir = y => yum(0.03, 0.5, y); // ufukta yok, başucunda tam
export const geceOrani = der => 1 - yum(-13, -3, der);
// Gece göğü tabanı (hava ışıması + şehir ışığı); GLSL'deki geceGok ile aynı
export const GECE_TEPE = [0.0018, 0.0033, 0.0098], GECE_UFUK = [0.0125, 0.0092, 0.0105];
const geceGok = (y, c) => GECE_TEPE[c] + (GECE_UFUK[c] - GECE_TEPE[c]) * Math.exp(-Math.max(0, y) * 6.5);

// Yerdeki güneş ışığı (dik yüzeyde ışınım, doğrusal HDR)
export function gunesIsigi(yon, yukKm = 0) { const o = gecir(yukKm, yon[1], [0, 0, 0], 0.012); return [o[0] * E0[0], o[1] * E0[1], o[2] * E0[2]]; }
// Ay ışığı: gece göze uyarlanmış, hafif mavi
export function ayIsigi(ay, gunes) { const g = geceOrani(yukseklikDer(gunes)), t = gecir(0, ay[1]), evre = 0.5 - 0.5 * (ay[0] * gunes[0] + ay[1] * gunes[1] + ay[2] * gunes[2]), k = 0.085 * g * evre * evre; return [0.72 * k * t[0], 0.86 * k * t[1], 1.12 * k * t[2]]; }
// Göğün yatay yüzeye ışınımı ve üst yarıküre ortalaması
export function gokOzeti(gunes) {
  const d = son(yukseklikDer(gunes), -18, 89), a = Math.floor(d), f = d - a, A = ornekle(a), B = ornekle(a + 1), k = kazanc(d), kr = kazRenk(d), g = geceOrani(d);
  const al = q => [0, 1, 2].map(c => (A[q][c] * (1 - f) + B[q][c] * f) * k * (1 + (kr[c] - 1) * (q === 'E' ? 0.8 : 0.65)));
  const E = al('E'), ort = al('ort'), gd = gunesIsigi(gunes); for (let c = 0; c < 3; c++) { ort[c] += geceGok(0.4, c) * g; E[c] += geceGok(0.6, c) * g * Math.PI; }
  return { E, ort, yer: [0, 1, 2].map(c => (E[c] + gd[c] * Math.max(0, gunes[1])) / Math.PI), kazanc: k, kr, ur: ufukRenk(d), gece: g, gunes: gd, A, B, f };
}
const YER_RENK = [0.15, 0.135, 0.12];
// Ortam ışığı: 9x3 katsayı, kosinüsle katlanmış (ışınım / pi). kare.js'deki shIsik ile okunur.
export function gokSH(gunes) {
  const O = gokOzeti(gunes), sh = Array.from({ length: 9 }, () => [0, 0, 0]), l = Math.hypot(gunes[0], gunes[2]) || 1, cx = gunes[0] / l, cz = gunes[2] / l, w = 2 * Math.PI / ON;
  const koy = (x, y, z, r, g, b) => { const Y = [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)]; for (let i = 0; i < 9; i++) { const q = Y[i] * w * (i ? i < 4 ? 2 / 3 : 0.25 : 1); sh[i][0] += r * q; sh[i][1] += g * q; sh[i][2] += b * q; } };
  for (let i = 0; i < ON; i++) {
    const y = OY[i], x = y[0] * cx - y[2] * cz, z = y[0] * cz + y[2] * cx, r = [0, 1, 2].map(c => (O.A.v[i * 3 + c] * (1 - O.f) + O.B.v[i * 3 + c] * O.f) * O.kazanc * (O.ur[c] + (O.kr[c] - O.ur[c]) * kazAgir(y[1])) + geceGok(y[1], c) * O.gece);
    koy(x, y[1], z, r[0], r[1], r[2]); koy(x, -y[1], z, O.yer[0] * YER_RENK[0], O.yer[1] * YER_RENK[1], O.yer[2] * YER_RENK[2]);
  }
  return sh;
}
// Önerilen pozlama (kamera): gündüz 1, gece ~4.5
export function pozlama(gunes) { const d = yukseklikDer(gunes); return Math.exp(Math.log(4.6) * (1 - yum(-11, 7, d))); }

const v3 = a => `vec3(${a.map(x => x.toExponential(6)).join(',')})`;
parca('gok_atm', /* glsl */`
const float RY=${RY}.,RT=${RT}.;const vec3 G_BR=${v3(BR)},G_OZ=${v3(OZ)},G_MS=${v3(MS)},G_ME=${v3(ME)};
// ışın-küre: x giriş, y çıkış (yoksa -1)
vec2 gKure(vec3 o,vec3 d,float r){float b=dot(o,d);vec3 q=o-b*d;float h=r*r-dot(q,q);if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
float gHG(float c,float g){float a=1.+g*g-2.*g*c;return (1.-g*g)/(12.5663706*a*sqrt(a));}
float gCS(float c,float g){float a=1.+g*g-2.*g*c;return .11936621*(1.-g*g)/(2.+g*g)*(1.+c*c)/(a*sqrt(a));}
#ifdef GOK_TABLO
uniform sampler2D uGecir,uCoklu;
vec3 gGecir(float h,float mu){float r=RY+clamp(h,0.,100.),rho=sqrt(max(0.,r*r-RY*RY)),H=${HT.toFixed(5)},d=-r*mu+sqrt(max(0.,r*r*(mu*mu-1.)+RT*RT)),dn=RT-r;vec2 u=vec2((d-dn)/(rho+H-dn),rho/H);return textureLod(uGecir,(clamp(u,0.,1.)*vec2(${GW - 1}.,${GH - 1}.)+.5)/vec2(${GW}.,${GH}.),0.).rgb*smoothstep(-.0075,.0075,mu+rho/r);}
vec3 gCoklu(float h,float mu){vec2 u=vec2(.5+.5*sign(mu)*sqrt(abs(mu)),sqrt(clamp(h/100.,0.,1.)));return textureLod(uCoklu,(u*${CW - 1}.+.5)/${CW}.,0.).rgb;}
#endif
`);
export function yariya(f32) { // float32 -> half
  const o = new Uint16Array(f32.length), f = new Float32Array(1), u = new Uint32Array(f.buffer);
  for (let i = 0; i < f32.length; i++) { f[0] = f32[i]; const x = u[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; o[i] = e <= 0 ? (e < -10 ? s : s | ((m | 0x800000) >> (14 - e))) : e >= 31 ? s | 0x7bff : s | (e << 10) | (m >> 13); }
  return o;
}
