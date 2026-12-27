// Oyun simülasyonu: sabit adım 1/60, Rapier dünyası deliğin çevresinde ve deliğin ölçeğinde kurulur, her yol kaydedilir.
import RAPIER from '@dimforge/rapier3d-compat';
import { qCarp, qEksen } from '../cekirdek/mat.js';
import { BASLANGIC_R, YUTMA, TUR, buyut, yercekimi, kademeNo, zeminLokma, azamiHiz, aclik } from './buyume.js';
let ESIK = YUTMA.esik, HASAR = YUTMA.hasarHizi; // aç kalan oyuncuda gevşer (her adımda durumdan hesaplanır)
import { Yol, Gunluk, Iz } from './kayit.js';
import { ALAN, DONUS, tutus, hafifle, hedefHiz, delikYurut, yutulur } from './alan.js';
import { kacanKur, kacanAdim, kacanGeri } from './kacan.js';
import { yuzeyKur, masaBul, masadaTut } from './yuzey.js';

export const H = 1 / 60, YOK = 1e9; // YOK: tYut/tKir "olmadı"
const EN_COK_ETKIN = 260, ICERI = 14, DISARI = 20, BELLEK = 130e6;
let hazir = null; export const rapierAc = () => hazir || (hazir = RAPIER.init());

const euler = (e) => qCarp(qCarp(qEksen([1, 0, 0], e[0]), qEksen([0, 1, 0], e[1])), qEksen([0, 0, 1], e[2]));
const dordey = (d) => !d ? [0, 0, 0, 1] : d.length === 4 ? d : euler(d);
const donV = (q, x, y, z) => { const tx = 2 * (q[1] * z - q[2] * y), ty = 2 * (q[2] * x - q[0] * z), tz = 2 * (q[0] * y - q[1] * x); return [x + q[3] * tx + q[1] * tz - q[2] * ty, y + q[3] * ty + q[2] * tx - q[0] * tz, z + q[3] * tz + q[0] * ty - q[1] * tx]; };

const en_2 = (a, b, i) => (b[i] - a[i]) / 2;
// Eşyanın çarpışma parçalarından: zarf, hacim, ağırlık merkezi. konum = parçanın merkezi (yoksa taban y=0'a oturtulur)
function esyaOlc(e) {
  if (e._olcu) return e._olcu;
  const p = (e.carpisma && e.carpisma.length ? e.carpisma : [{ tur: 'kutu', yari: [e.boy / 2, e.boy / 2, e.boy / 2] }]).map(c0 => {
    // eşya modülleri farklı adlar kullanıyor: tip/tur, yari/yarim, konum/merkez, h/yariY, donme/q
    const c = { ...c0, tur: c0.tur || c0.tip, yari: c0.yari || c0.yarim, konum: c0.konum || c0.merkez, h: c0.h ?? (c0.yariY != null ? c0.yariY * 2 : undefined), donme: c0.donme || c0.q };
    const y = c.tur === 'kutu' ? c.yari : c.tur === 'silindir' ? [c.r, c.h / 2, c.r] : c.tur === 'kure' ? [c.r, c.r, c.r] : null;
    let nk = null, yari = y, orta = [0, 0, 0];
    if (c.tur === 'disbukey') { nk = Float32Array.from(c.noktalar.flat ? c.noktalar.flat() : c.noktalar); const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; nk.forEach((v, i) => { a[i % 3] = Math.min(a[i % 3], v); b[i % 3] = Math.max(b[i % 3], v); }); yari = a.map((v, i) => (b[i] - v) / 2); orta = a.map((v, i) => (b[i] + v) / 2); }
    const q = dordey(c.donme), k = c.konum || (nk ? [0, 0, 0] : [0, yari[1], 0]), m = donV(q, ...orta).map((v, i) => v + k[i]);
    const X = donV(q, yari[0], 0, 0), Y = donV(q, 0, yari[1], 0), Z = donV(q, 0, 0, yari[2]), z = [0, 1, 2].map(i => Math.abs(X[i]) + Math.abs(Y[i]) + Math.abs(Z[i]));
    const v = 8 * yari[0] * yari[1] * yari[2] * (c.tur === 'silindir' ? 0.785 : c.tur === 'kure' ? 0.5236 : c.tur === 'disbukey' ? 0.6 : 1);
    return { tur: c.tur, yari, nk, q, k, m, z, v: v * (c.yogunluk || 1), yog: c.yogunluk || 1, r: c.r, h: c.h };
  });
  const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], com = [0, 0, 0]; let V = 0;
  for (const c of p) { V += c.v; for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], c.m[i] - c.z[i]); b[i] = Math.max(b[i], c.m[i] + c.z[i]); com[i] += c.m[i] * c.v; } }
  const en = a.map((x, i) => b[i] - x).sort((x, y) => y - x), boy = e.boy || en[0];
  let tur = e.tur; if (!tur && e.parcalar) { // baskın malzeme: en geniş yüzeyli parça türü
    const al = {}; for (const P of e.parcalar) { let s = 0; const K = P.konum, d = P.dizin; for (let t = 0; t < d.length; t += 3) { const i = d[t] * 3, j = d[t + 1] * 3, k = d[t + 2] * 3, ux = K[j] - K[i], uy = K[j + 1] - K[i + 1], uz = K[j + 2] - K[i + 2], vx = K[k] - K[i], vy = K[k + 1] - K[i + 1], vz = K[k + 2] - K[i + 2]; s += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); } al[P.tur] = (al[P.tur] || 0) + s; }
    tur = Object.keys(al).sort((x, y) => al[y] - al[x])[0];
  }
  // geniş ve yüksekte duran düz üst (masa): delik üstünde süzülebilir
  let ustluk = null; for (const c of p) { const y = c.m[1] + c.z[1], en_ = Math.min(c.z[0], c.z[2]); if (c.tur !== 'kure' && c.tur !== 'disbukey' && en_ >= 0.2 && c.yari[1] < 0.06 && y > 0.3 && y > b[1] - 0.02 && y < 1.2) ustluk = c.tur === 'silindir' ? { y, r: c.r } : { y, yari: [c.z[0], c.z[2]] }; }
  const yx = en_2(a, b, 0), yz = en_2(a, b, 2), yuk = b[1] - a[1]; if (!ustluk && yuk < 0.5 * Math.min(yx, yz) && yuk > 0.004) ustluk = { y: b[1], yari: [yx, yz], basamak: true, orta: [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2] }; // alçak yassı şey (tavla): direnirken üstüne çıkılır
  if (!(e.kutle > 0)) e.kutle = Math.max(0.001, V * 400);
  return (e._olcu = { ustluk, p, tur: tur || 'ahsap', a, b, com: com.map(x => x / V), V, boy, yutBoy: e.yutBoy || boy * 0.65 + Math.min(boy, en[1]) * 0.35 });
}

export async function simKur({ nesneler, yuzeyY = null, zeminY = null, engeller = [], denizY = -1e9, tohum = 1, baslangic = [0, 0], R = BASLANGIC_R, nisanYardimi = 1, sureHesap = null }) {
  await rapierAc();
  // Kırılınca ortaya çıkan parçalar: esya.kopuklar:[{esya, konum, donme}] -> dünyada gizli bekleyen ek nesneler
  const liste = [], ekle = (n, ebeveyn) => { const i = liste.length; liste.push({ ...n, ebeveyn }); for (const c of n.esya.kopuklar || []) ekle(c, i); };
  for (const n of nesneler) ekle(n, -1);
  const N = liste.length, zemin = zeminY || (() => 0);
  const S = {
    T: 0, adimNo: 0, son: 0, geride: false, birikim: 0, yutulan: 0, tohum, H,
    K: new Float32Array(N * 3), Q: new Float32Array(N * 4), V: new Float32Array(N * 3), W: new Float32Array(N * 3), pK: new Float32Array(N * 3), pQ: new Float32Array(N * 4), gK: new Float32Array(N * 3), gQ: new Float32Array(N * 4),
    boy: new Float32Array(N), yutBoy: new Float32Array(N), nesneler: [], olaylar: [], gunluk: [], ustluklu: [], delik: { k: [0, 0, 0], R, hiz: [0, 0, 0], hedefR: R },
    olcum: { etkin: 0, uyanik: 0, ms: 0, dunya: 0, kurulus: 0, bayt: 0 },
  };
  const { K, Q, V, W, pK, pQ, gK, gQ } = S, D = new Float32Array(10), pD = new Float32Array(10), gD = new Float32Array(10), sayac = { bayt: 0 }, delikYol = new Gunluk(10);
  const COM = new Float32Array(N * 3), YARI = new Float32Array(N), DUR = new Uint8Array(N), govde = new Array(N).fill(null), yol = new Array(N).fill(null), hasarIz = new Array(N).fill(null), hasar = new Float32Array(N);
  const tYut = new Float64Array(N).fill(YOK), tKir = new Float64Array(N).fill(YOK), tDog = new Float64Array(N), dayanak = new Int32Array(N).fill(-1), dayanak0 = new Int32Array(N), sesAdim = new Int32Array(N).fill(-99), sokuk = new Float64Array(N).fill(YOK), kacNo = new Int32Array(N).fill(-1), kacanlar = [], OL_ = [];
  // DUR: 0 dünyada değil, 1 sabit, 2 devingen, 3 kinematik (kaçan)
  let etkin = [], oynayan = new Set(), gorunen = new Set(), dokunulan = new Set(), dunya = null, OL = 32, yama = null, yamaMerkez = [0, 0, 0], grupY = 1, sonBasinc = 0;

  const rast = (i, tuz) => { let x = Math.imul(i + 1, 0x9E3779B1) ^ Math.imul(S.adimNo + 7, 0x85EBCA6B) ^ Math.imul(tuz + 3, 0xC2B2AE35) ^ tohum; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  for (let i = 0; i < N; i++) {
    const n = liste[i], o = esyaOlc(n.esya), k = i * 3, q = i * 4; OL_[i] = o; K.set(n.konum || [0, 0, 0], k); Q.set(dordey(n.donme), q); if (n.ustluk || n.esya.ustluk !== undefined ? n.ustluk || n.esya.ustluk : o.ustluk) { n.ust_ = n.ustluk || n.esya.ustluk || o.ustluk; S.ustluklu.push(i); } S.boy[i] = o.boy; S.yutBoy[i] = o.yutBoy; COM.set(o.com, k); YARI[i] = Math.hypot(...o.a.map((x, j) => Math.max(Math.abs(x - o.com[j]), Math.abs(o.b[j] - o.com[j]))));
    if (n.ebeveyn >= 0) tDog[i] = YOK;
    if (n.esya.kacar) { kacNo[i] = kacanlar.length; kacanlar.push(kacanKur(i, n.esya, n.esya.on || [1, 0, 0])); }
    const t = TUR[o.tur] || TUR.ahsap, sure = (n.esya.sure || 1) * t.sure;
    S.nesneler.push({ i, ad: n.esya.ad, esya: n.esya, tur: o.tur, ebeveyn: n.ebeveyn, veri: n, konum: K.subarray(k, k + 3), donme: Q.subarray(q, q + 4), gKonum: gK.subarray(k, k + 3), gDonme: gQ.subarray(q, q + 4), tYut: YOK, tKir: YOK, tDog: tDog[i], sure, sureCarpan: sure, delikK: [0, 0, 0], delikR: 0, delikHiz: [0, 0, 0], hiz: [0, 0, 0], acisal: [0, 0, 0], hasar: 0, degisti: true });
  }
  pK.set(K); pQ.set(Q); gK.set(K); gQ.set(Q);
  const yutuldu = (i) => tYut[i] < YOK || tKir[i] < YOK || tDog[i] >= YOK; // dünyada yok
  S.yutulduMu = yutuldu; S.kutu = (i, a = [0, 0, 0], b = [0, 0, 0]) => { dunyaKutu(i, a, b); return [a, b]; }; // dünya zarfı
  const yuzey = yuzeyY || yuzeyKur(S, zemin); S.yuzeyY = yuzey;

  // --- dayanak: kim kimin üstünde -------------------------------------------
  const dunyaKutu = (i, a, b) => { const o = OL_[i], q = Q.subarray(i * 4, i * 4 + 4), y = o.b.map((x, j) => (x - o.a[j]) / 2), c = donV(q, ...o.b.map((x, j) => (x + o.a[j]) / 2)), X = donV(q, y[0], 0, 0), Y = donV(q, 0, y[1], 0), Z = donV(q, 0, 0, y[2]); for (let j = 0; j < 3; j++) { const z = Math.abs(X[j]) + Math.abs(Y[j]) + Math.abs(Z[j]); a[j] = K[i * 3 + j] + c[j] - z; b[j] = K[i * 3 + j] + c[j] + z; } };
  const kA = new Float64Array(N * 3), kB = new Float64Array(N * 3), tA = [0, 0, 0], tB = [0, 0, 0];
  const kutuYaz = (i) => { dunyaKutu(i, tA, tB); kA.set(tA, i * 3); kB.set(tB, i * 3); };
  const dayanakBul = (i) => {
    let en = -1, enY = -1e9; const k = i * 3, x = (kA[k] + kB[k]) / 2, z = (kA[k + 2] + kB[k + 2]) / 2, y = kA[k + 1], pay = 0.004 + S.boy[i] * 0.03;
    for (let j = 0, m = 0; j < N; j++, m += 3) { if (x < kA[m] || x > kB[m] || z < kA[m + 2] || z > kB[m + 2] || y > kB[m + 1] + pay || j === i || kA[m + 1] >= y - 1e-4 || yutuldu(j) || y < kA[m + 1]) continue; if (kA[m + 1] > enY) { enY = kA[m + 1]; en = j; } }
    return en;
  };
  for (let i = 0; i < N; i++) kutuYaz(i);
  for (let i = 0; i < N; i++) { const u = liste[i].ustunde; dayanak0[i] = dayanak[i] = u != null ? u : dayanakBul(i); }

  // --- dünya ------------------------------------------------------------------
  const uygunOl = (r) => { let o = 32; while (r * o > 1.3) o /= 2; while (r * o < 0.5) o *= 2; return o; };
  const dv = { x: 0, y: 0, z: 0 }, dq = { x: 0, y: 0, z: 0, w: 1 }, dn = { x: 0, y: 0, z: 0 };
  function govdeKur(i, dur, uyur = true) {
    const k = i * 3, q = i * 4, o = OL_[i], n = S.nesneler[i], t = TUR[n.tur] || TUR.ahsap, R_ = RAPIER.RigidBodyDesc, b = dur === 2 ? R_.dynamic() : dur === 3 ? R_.kinematicPositionBased() : R_.fixed();
    b.setTranslation(K[k] * OL, K[k + 1] * OL, K[k + 2] * OL).setRotation({ x: Q[q], y: Q[q + 1], z: Q[q + 2], w: Q[q + 3] });
    if (dur === 2) { b.setLinvel(V[k] * OL, V[k + 1] * OL, V[k + 2] * OL).setAngvel({ x: W[k], y: W[k + 1], z: W[k + 2] }).setLinearDamping(0.05).setAngularDamping(0.35).setSleeping(uyur).setCcdEnabled(S.boy[i] < D[3] * 0.3); }
    const g = dunya.createRigidBody(b), yog = n.esya.kutle * 1000 / o.V / OL ** 3; // gram: küçük eylemsizlikler f32'de sağlıklı
    for (const c of o.p) {
      const C = RAPIER.ColliderDesc, s = c.tur === 'silindir' ? C.cylinder(c.h / 2 * OL, c.r * OL) : c.tur === 'kure' ? C.ball(c.r * OL) : c.tur === 'disbukey' ? (C.convexHull(c.nk.map(v => v * OL)) || C.cuboid(...c.yari.map(v => v * OL))) : C.cuboid(...c.yari.map(v => v * OL));
      s.setTranslation(c.k[0] * OL, c.k[1] * OL, c.k[2] * OL).setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] }).setFriction(t.surt).setRestitution(t.sek).setDensity(yog * c.yog);
      dunya.createCollider(s, g);
    }
    govde[i] = g; DUR[i] = dur; etkin.push(i);
  }
  function govdeSil(i) { if (!govde[i]) return; dunya.removeRigidBody(govde[i]); govde[i] = null; DUR[i] = 0; const j = etkin.indexOf(i); etkin[j] = etkin[etkin.length - 1]; etkin.pop(); }
  // i devingen olsun; üstündekiler de (küçük olsalar bile)
  function devingen(i, uyur = true) {
    if (DUR[i] === 2 || yutuldu(i)) return; if (DUR[i]) govdeSil(i); govdeKur(i, 2, uyur);
    for (let j = 0; j < N; j++) if (dayanak[j] === i && DUR[j] !== 2 && kacNo[j] < 0 && S.boy[j] > D[3] * 0.004 && etkin.length < EN_COK_ETKIN * 1.4) devingen(j, uyur);
  }
  function zeminYama(zorla) {
    const yb = Math.max(4, 34 * D[3]), uz = yama ? Math.max(Math.abs(D[0] - yamaMerkez[0]), Math.abs(D[2] - yamaMerkez[1])) : 1e9;
    if (!zorla && yama && uz < yamaMerkez[2] * 0.4 && yb < yamaMerkez[2] * 1.6) return;
    if (yama) dunya.removeCollider(yama, false);
    const h = yb * 1.5, m = 48, bol = h * 2 / m, x0 = Math.round(D[0] / bol) * bol, z0 = Math.round(D[2] / bol) * bol, y = new Float32Array((m + 1) * (m + 1)); let mn = 1e9, mx = -1e9;
    if (zeminY) for (let a = 0; a <= m; a++) for (let b = 0; b <= m; b++) { const v = y[a * (m + 1) + b] = zemin(x0 + (a / m - 0.5) * 2 * h, z0 + (b / m - 0.5) * 2 * h); mn = Math.min(mn, v); mx = Math.max(mx, v); } else mn = mx = 0; // sütun (x) öncelikli, satır z
    const C = RAPIER.ColliderDesc; let c;
    if (mx - mn < 1e-4) { const kal = Math.max(1, h * 0.2); c = C.cuboid(h * OL, kal * OL, h * OL).setTranslation(x0 * OL, (mn - kal) * OL, z0 * OL); }
    else c = C.heightfield(m, m, y.map(v => v * OL), { x: 2 * h * OL, y: 1, z: 2 * h * OL }).setTranslation(x0 * OL, 0, z0 * OL);
    yama = dunya.createCollider(c.setFriction(0.6).setRestitution(0.05)); yamaMerkez = [x0, z0, yb];
  }
  function dunyaKur(yeniOL) { // yeni ölçekte baştan: konum, hız, uyku korunur
    const eski = etkin.slice().sort((a, b) => a - b), d = eski.map(i => DUR[i]), u = eski.map(i => DUR[i] === 2 ? (govde[i] ? govde[i].isSleeping() : V[i * 3] === 0 && V[i * 3 + 1] === 0 && V[i * 3 + 2] === 0) : true);
    if (dunya) dunya.free(); OL = yeniOL; dunya = new RAPIER.World({ x: 0, y: -yercekimi(D[3]) * OL, z: 0 }); dunya.timestep = H; dunya.integrationParameters.numSolverIterations = 5; yama = null; etkin = []; govde.fill(null); DUR.fill(0);
    for (const e of engeller) { const C = RAPIER.ColliderDesc, q = dordey(e.donme), y = e.yari, k = e.konum || [0, 0, 0]; dunya.createCollider((e.tur === 'silindir' ? C.cylinder(e.h / 2 * OL, e.r * OL) : C.cuboid(y[0] * OL, y[1] * OL, y[2] * OL)).setTranslation(k[0] * OL, k[1] * OL, k[2] * OL).setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] }).setFriction(0.6)); }
    zeminYama(true); eski.forEach((i, j) => govdeKur(i, d[j], u[j])); S.olcum.kurulus++;
  }
  // Çevre taraması: kim dünyaya girer, kim çıkar
  const adaylar = [];
  function tara() {
    const R = D[3], x = D[0], y = D[1], z = D[2]; adaylar.length = 0;
    for (let i = 0, k = 0; i < N; i++, k += 3) {
      if (yutuldu(i)) continue; const d = DUR[i]; if (d === 3 || (kacNo[i] >= 0 && kacanlar[kacNo[i]].durum !== 2)) continue;
      const dx = K[k] + COM[k] - x, dy = K[k + 1] + COM[k + 1] - y, dz = K[k + 2] + COM[k + 2] - z, u = (Math.sqrt(dx * dx + dy * dy + dz * dz) - YARI[i]) / R;
      if (d) { if (S.boy[i] < R * 0.02 || (u > DISARI * (d === 1 ? 1.3 : 1) && (d === 1 || govde[i].isSleeping()))) { govdeSil(i); if (yol[i]) { kutuYaz(i); dayanak[i] = dayanakBul(i); } } else if (d === 1 && u < ICERI && devinirMi(i, R)) devingen(i); continue; }
      if (u < ICERI * 1.25) adaylar.push(i, u);
    }
    // yakından uzağa; üst sınır dolunca uzaktakiler bekler
    const sira = []; for (let a = 0; a < adaylar.length; a += 2) sira.push(a); sira.sort((a, b) => adaylar[a + 1] - adaylar[b + 1] || a - b);
    for (const a of sira) { const i = adaylar[a], b = S.boy[i]; if (DUR[i]) continue; if (etkin.length >= EN_COK_ETKIN) break; if (devinirMi(i, R)) { if (adaylar[a + 1] < ICERI) devingen(i); } else if (b >= R * 0.04) govdeKur(i, 1); }
  }
  const devinirMi = (i, R) => S.boy[i] <= R * 6 && S.boy[i] >= R * 0.04 && !(S.nesneler[i].esya.bagli && sokuk[i] >= YOK);

  // --- olay, kayıt ---------------------------------------------------------------
  S.olay = (tip, i, ek) => { const o = { tip, i, T: S.adimNo * H, ...(i >= 0 ? { konum: [K[i * 3], K[i * 3 + 1], K[i * 3 + 2]], tur: S.nesneler[i].tur, kutle: S.nesneler[i].esya.kutle, boy: S.boy[i], ad: S.nesneler[i].ad } : {}), ...ek }; S.olaylar.push(o); S.gunluk.push(o); return o; };
  const yolAc = (i) => { dokunulan.add(i); oynayan.add(i); return yol[i] || (yol[i] = new Yol(ilkK, i * 3, ilkQ, i * 4, sayac)); };
  const kaydet = (i) => { yolAc(i).yaz(S.adimNo, K, i * 3, Q, i * 4); };
  const ilkK = K.slice(), ilkQ = Q.slice();
  const hasarli = new Set(), hasarYaz = (i, v) => { hasarli.add(i); hasar[i] = Math.min(1, v); (hasarIz[i] || (hasarIz[i] = new Iz())).yaz(S.adimNo, hasar[i]); hasar[i] = Math.fround(hasar[i]); S.nesneler[i].hasar = hasar[i]; };
  function uyandirCevre(i) { const r = YARI[i] * 1.3, k = i * 3; for (const j of etkin) if (DUR[j] === 2 && j !== i) { const m = j * 3; if (Math.hypot(K[m] - K[k], K[m + 1] - K[k + 1], K[m + 2] - K[k + 2]) < r + YARI[j]) govde[j].wakeUp(); } }

  function yakala(i, gec = 0) {
    const k = i * 3, n = S.nesneler[i], R = D[3]; if (tYut[i] < YOK) return;
    tYut[i] = n.tYut = S.adimNo * H + gec; n.delikK = [D[0], D[1], D[2]]; n.delikR = R; n.delikHiz = [D[4], D[5], D[6]]; n.hiz = [V[k], V[k + 1], V[k + 2]]; n.acisal = [W[k], W[k + 1], W[k + 2]];
    n.sure = sureHesap ? sureHesap(n, S.boy[i], R) : n.sureCarpan * (0.62 + 0.5 * Math.min(1.6, S.yutBoy[i] / (2 * R))) * (R < 1 ? 1 + 0.55 * Math.min(1, Math.log(1 / R) / 3) : Math.min(1.7, 1 + 0.12 * Math.log(R))); // büyük lokma daha uzun sürer
    n.degisti = true; yolAc(i);
    if (S.boy[i] > 0.35 * D[3]) S.sonLokma = S.T; const once = D[7]; D[7] = Math.fround(buyut(D[7], { ...n.esya, boy: S.boy[i] }, D[9])); S.yutulan++;
    S.olay('yakalandi', i, { R, sure: n.sure, hiz: n.hiz, tYut: n.tYut, buyume: D[7] / once });
    if (DUR[i]) { uyandirCevre(i); govdeSil(i); }
    for (let j = 0; j < N; j++) if (dayanak[j] === i && !yutuldu(j)) { dayanak[j] = -1; if (DUR[j] === 2) { govde[j].wakeUp(); continue; } if (kacNo[j] >= 0) continue; if (S.boy[j] < R * 0.02) { V.set(n.hiz, j * 3); yakala(j, 0.02 + 0.1 * rast(j, 5)); } else devingen(j, false); }
  }
  function kir(i) { // parça parça kopma
    const n = S.nesneler[i], k = i * 3; S.olay('kirildi', i, { R: D[3] });
    if (!(n.esya.kopuklar || []).length) return; tKir[i] = n.tKir = S.adimNo * H; n.degisti = true; yolAc(i); const q = Q.slice(i * 4, i * 4 + 4); uyandirCevre(i); govdeSil(i);
    for (let j = i + 1; j < N; j++) if (liste[j].ebeveyn === i) {
      const c = liste[j], p = donV(q, ...(c.konum || [0, 0, 0])); for (let e = 0; e < 3; e++) { K[j * 3 + e] = K[k + e] + p[e]; V[j * 3 + e] = V[k + e]; W[j * 3 + e] = W[k + e]; } Q.set(qCarp(Array.from(q), dordey(c.donme)), j * 4);
      tDog[j] = S.nesneler[j].tDog = S.adimNo * H; S.nesneler[j].degisti = true; kaydet(j); devingen(j, false);
    }
    for (let j = 0; j < N; j++) if (dayanak[j] === i && !yutuldu(j)) { dayanak[j] = -1; devingen(j, false); }
  }

  // --- kuvvet alanı ------------------------------------------------------------------
  const hc = [0, 0, 0];
  function alanUygula(i, g) {
    if (S.uyku) return;
    const k = i * 3, q = i * 4, b = govde[i], R = D[3], qx = Q[q], qy = Q[q + 1], qz = Q[q + 2], qw = Q[q + 3];
    // ağırlık merkezi ve deliğe en yakın nokta (yönlü zarfta)
    let x = COM[k], y = COM[k + 1], z = COM[k + 2], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    const cx = K[k] + x + qw * tx + qy * tz - qz * ty, cy = K[k + 1] + y + qw * ty + qz * tx - qx * tz, cz = K[k + 2] + z + qw * tz + qx * ty - qy * tx;
    let ex = D[0] - cx, ey = D[1] - cy, ez = D[2] - cz; const dc = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-9, kaba = (dc - YARI[i]) / R;
    if (kaba > ALAN.son || DUR[i] !== 2 && kaba > 3) return; ex /= dc; ey /= dc; ez /= dc;
    x = D[0] - K[k]; y = D[1] - K[k + 1]; z = D[2] - K[k + 2]; tx = 2 * (-qy * z + qz * y); ty = 2 * (-qz * x + qx * z); tz = 2 * (-qx * y + qy * x);
    let lx = x + qw * tx - qy * tz + qz * ty, ly = y + qw * ty - qz * tx + qx * tz, lz = z + qw * tz - qx * ty + qy * tx; const o = OL_[i], ox = lx, oy = ly, oz = lz;
    lx = Math.min(o.b[0], Math.max(o.a[0], lx)); ly = Math.min(o.b[1], Math.max(o.a[1], ly)); lz = Math.min(o.b[2], Math.max(o.a[2], lz));
    const dy = Math.sqrt((ox - lx) ** 2 + (oy - ly) ** 2 + (oz - lz) ** 2), q_ = S.yutBoy[i] / (ESIK * 2 * R), kirik = hasar[i] >= 1, buyukluk = kirik ? Math.min(q_, 0.9) : q_;
    // yutulma: sınıra girdi mi
    if ((buyukluk < 1 && dc < YUTMA.yaricap * R + 0.12 * S.yutBoy[i]) || (buyukluk < 1 && dy < YUTMA.yakin * R)) { yakala(i); return; }
    const u = (dy / R + 0.35 * Math.min(1, (dc - dy) / R)) / (S.acMenzil || 1); // yakın nokta ağırlıklı uzaklık; aç kaldıkça daha uzağa uzanır
    // hasar: direnen büyükler
    if (q_ >= 1 && !kirik && dy < 1.5 * R && q_ < (liste[i].ust_ && !liste[i].ust_.basamak && D[1] > K[k + 1] + liste[i].ust_.y ? 2 : YUTMA.hasarSon)) {
      const dir = (n_(i).direnc ?? 1) * (TUR[S.nesneler[i].tur] || TUR.ahsap).day, once = hasar[i]; hasarYaz(i, once + H * HASAR * Math.pow(q_, -2) / Math.max(0.15, dir));
      if ((S.adimNo + i * 7) % 14 === 0) S.olay('gicirti', i, { duzey: hasar[i] });
      if (DUR[i] === 1 && n_(i).bagli && hasar[i] > 0.45 && S.boy[i] <= R * 6 && sokuk[i] >= YOK) { sokuk[i] = S.adimNo * H; yolAc(i); S.olay('sokuldu', i); devingen(i, false); return; }
      if (hasar[i] >= 1) { kir(i); if (tKir[i] < YOK) return; }
    } else if (DUR[i] === 1 && q_ < 1 && u < 2.6 && n_(i).bagli && sokuk[i] >= YOK) { sokuk[i] = S.adimNo * H; yolAc(i); S.olay('sokuldu', i); devingen(i, false); return; }
    if (DUR[i] !== 2 || u > ALAN.titrer) return;
    const f = tutus(buyukluk), w = hafifle(u) * f, m = kutleG[i], hr = Math.hypot(ex, ez);
    // titreme: ağırlığı azalan cisim masada tıkırdar
    if (w < 0.93) {
      const s = (1 - u / ALAN.titrer) * (0.4 + 0.6 * f) * (w < 0.5 ? 1 : 2 - 2 * w), don = 4 + (i % 3);
      if ((S.adimNo + i * 5) % don === 0) { const v = Math.sqrt(2 * g * Math.min(S.boy[i], R * 1.5) * 0.011) * s, a = v / S.boy[i] * 1.7; dv.x = (rast(i, 1) - 0.5) * v * 0.7 * m * OL; dv.z = (rast(i, 2) - 0.5) * v * 0.7 * m * OL; dv.y = v * (0.5 + rast(i, 3)) * m * OL; b.applyImpulse(dv, true); const w_ = b.angvel(dn); dv.x = w_.x + (rast(i, 4) - 0.5) * a; dv.y = w_.y + (rast(i, 5) - 0.5) * a * 0.6; dv.z = w_.z + (rast(i, 6) - 0.5) * a; b.setAngvel(dv, true); }
      if (s > 0.12 && (S.adimNo + i * 11) % 9 === 0) S.olaylar.push({ tip: 'titreme', i, T: S.T, duzey: s, tur: S.nesneler[i].tur, konum: [cx, cy, cz] });
    }
    if (w <= 0.001) return;
    // sarmal hedef hıza uydurma + ağırlık kaybı
    hedefHiz(ex, ey, ez, dc / R, R, [D[4], D[5], D[6]], Math.min(1, w), hc);
    let ax = (hc[0] - V[k]) * ALAN.tepki, ay = (hc[1] - V[k + 1]) * ALAN.tepki, az = (hc[2] - V[k + 2]) * ALAN.tepki; const am = Math.sqrt(ax * ax + ay * ay + az * az), sinirA = Math.max(g, 26 * R) * 3.2 * w, kk = am > sinirA ? sinirA / am : 1; ax *= kk * w; ay *= kk * w; az *= kk * w; if (ay < 0) ay *= w;
    const J = m * OL * H; dv.x = ax * J; dv.y = ay * J + g * Math.min(1, w) * J * 0.5; dv.z = az * J;
    // tepeye yakın noktadan çek: devrilir; ağırlık kaybının yarısı yakın kenardan: o kenar kalkar
    const kol = (o.b[1] - o.a[1]) * 0.22 * (1 - w * 0.7), px = cx + ex * YARI[i] * 0.18, pz = cz + ez * YARI[i] * 0.18; dn.x = px * OL; dn.y = (cy + kol) * OL; dn.z = pz * OL; b.applyImpulseAtPoint(dv, dn, true);
    dv.x = 0; dv.z = 0; dv.y = g * Math.min(1, w) * J * 0.5; b.applyImpulse(dv, true);
    if (w > 0.6) { // havadayken yörüngeyle birlikte savrulur, fazla dönmez
      const a = b.angvel(dq), hedef = ALAN.teget * 0.55 / Math.max(1, dc / R), s = 2.2 * H * w; dn.x = a.x * (1 - s) + ez * hedef * s; dn.y = a.y * (1 - s) + DONUS * -hedef * s; dn.z = a.z * (1 - s) - ex * hedef * s; b.setAngvel(dn, true);
    }
  }
  const n_ = (i) => S.nesneler[i].esya, kutleG = new Float32Array(N); for (let i = 0; i < N; i++) kutleG[i] = n_(i).kutle * 1000;

  // Nişan: önündeki yutulabilir öbeğe hafif yan itme
  const nis = [0, 0];
  function nisan(girdi) {
    nis[0] = nis[1] = 0; const v = Math.hypot(D[4], D[6]), R = D[3]; if (!nisanYardimi || v < R * 1.5) return null; const fx = D[4] / v, fz = D[6] / v; let s = 0, t = 0;
    for (const i of etkin) { if (S.yutBoy[i] >= ESIK * 2 * R || DUR[i] === 1) continue; const k = i * 3, dx = K[k] - D[0], dz = K[k + 2] - D[2], m = Math.hypot(dx, dz) || 1e-9, ile = (dx * fx + dz * fz) / m; if (ile < 0.55 || m > 9 * R) continue; const a = (ile - 0.55) * S.yutBoy[i] / (m + R); s += a * (dx * -fz + dz * fx) / m; t += a; }
    if (t <= 0) return null; const y = Math.max(-1, Math.min(1, s / t * 2.2)) * (0.2 + 0.3 * Math.min(1, Math.max(0, (0.06 - R) / 0.03))) * nisanYardimi; nis[0] = -fz * y; nis[1] = fx * y; return nis;
  }

  // Masada yutulabilecek bir şey kalmadıysa kenar tutmaz: delik aşağı inebilir (yoksa boş masada kilitlenir)
  const yemliMasa = (m) => { if (!m) return null; if (D[3] < 0.034) return m; /* daha hiçbir şey yememiş delik yere inmez: yerde ona göre lokma yok, orada kalır */ for (const i of etkin) { if (DUR[i] !== 2 || S.yutBoy[i] > ESIK * 2 * D[3] * 1.3) continue; const k = i * 3, y = K[k + 1] - (D[1] - 1.15 * D[3]); if (y > -0.05 && y < 0.5 && Math.hypot(K[k] - m.x, K[k + 2] - m.z) < m.boy * 0.7) return m; } return null; };

  // --- bir adım -----------------------------------------------------------------------
  const gp = { x: 0, y: 0, z: 0 }, gq = { x: 0, y: 0, z: 0, w: 1 };
  S.adim = (girdi = {}) => {
    if (S.geride) S.devam(); const t0 = performance.now(); S.olaylar = [];
    for (const i of oynayan) { for (let e = 0; e < 3; e++) pK[i * 3 + e] = K[i * 3 + e]; for (let e = 0; e < 4; e++) pQ[i * 4 + e] = Q[i * 4 + e]; S.nesneler[i].degisti = false; gorunen.add(i); }
    oynayan.clear(); pD.set(D); S.adimNo++; S.son = S.adimNo; S.T = S.adimNo * H;
    { const a = aclik(D[3], D[9]); ESIK = YUTMA.esik * (1 + 0.65 * a); HASAR = YUTMA.hasarHizi * (1 + 2.5 * a); } S.uyku = !!girdi.uyku && S.adimNo > 130; const kad = kademeNo(D[3]), masa = yemliMasa(masaBul(S, D[0], D[2], D[3], D[1])); delikYurut(D, girdi, H, yuzey, nisan(girdi)); { const son = S.sonLokma !== undefined && S.sonLokma <= S.T ? S.sonLokma : (S.sonLokma = S.T), a = Math.min(1, Math.max(0, (S.T - son - 1.5) / 2)); S.acMenzil = 1 + 1.4 * a * a * (3 - 2 * a); } /* 1,5 sn'dir boş kalan delik 2,4 kata kadar uzağa uzanır: kimse masada takılmaz */ { const z = zeminLokma(D[3], D[9]); if (z) D[7] = Math.fround(D[7] * Math.exp(H * z * Math.min(1, Math.hypot(D[4], D[6]) / azamiHiz(D[3])))); } masadaTut(D, masa); if (S.engel) S.engel(D); if (kademeNo(D[3]) > kad) S.olay('kademe', -1, { kademe: kademeNo(D[3]), R: D[3] });
    const R = D[3], g = yercekimi(R); if (R * OL > 2.4 || R * OL < 0.2) dunyaKur(uygunOl(R)); dunya.gravity.y = -g * OL; zeminYama(false);
    // kaçanlar
    for (const o of kacanlar) {
      const i = o.i; if (o.durum === 2 || yutuldu(i)) continue; const r = kacanAdim(S, o, H, zemin, rast);
      if (r === 'kapildi') { if (DUR[i]) govdeSil(i); govdeKur(i, 2, false); }
      else if (r) { kaydet(i); if (o.tip === 'araba' || o.tip === 'taksi') { if (DUR[i] !== 3) { if (DUR[i]) govdeSil(i); govdeKur(i, 3); } const k = i * 3; govde[i].setNextKinematicTranslation({ x: K[k] * OL, y: K[k + 1] * OL, z: K[k + 2] * OL }); govde[i].setNextKinematicRotation({ x: Q[i * 4], y: Q[i * 4 + 1], z: Q[i * 4 + 2], w: Q[i * 4 + 3] }); } }
    }
    if (S.adimNo % 3 === 1) tara();
    // yutulabilen ama fizikte olmayan küçükler
    if (!girdi.yok) for (let i = 0, k = 0; i < N; i++, k += 3) { if (DUR[i] || S.boy[i] >= R * 0.5 || yutuldu(i)) continue; const dx = K[k] - D[0], dy = K[k + 1] - D[1], dz = K[k + 2] - D[2]; if (dx * dx + dy * dy + dz * dz < 4.4 * R * R) { const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; hedefHiz(-dx / d, -dy / d, -dz / d, d / R, R, [D[4], D[5], D[6]], 1, hc); V[k] = hc[0]; V[k + 1] = hc[1]; V[k + 2] = hc[2]; yakala(i); } }
    if (!girdi.yok) for (const i of etkin.slice()) if (govde[i] && DUR[i] !== 3) alanUygula(i, g); // yok: delik henüz doğmadı
    const t1 = performance.now(); dunya.step(); const t2 = performance.now();
    // sonuçları oku
    let uyanik = 0; const boz = 1 / OL;
    for (let a = 0; a < etkin.length; a++) {
      const i = etkin[a]; if (DUR[i] !== 2) continue; const b = govde[i], k = i * 3, q = i * 4;
      if (b.isSleeping()) { V[k] = V[k + 1] = V[k + 2] = W[k] = W[k + 1] = W[k + 2] = 0; continue; }
      uyanik++; b.translation(gp); b.rotation(gq); const x = gp.x * boz, y = gp.y * boz, z = gp.z * boz, tol = Math.max(1e-6, S.boy[i] * 1.2e-4);
      if (Math.abs(x - K[k]) + Math.abs(y - K[k + 1]) + Math.abs(z - K[k + 2]) > tol || Math.abs(gq.x - Q[q]) + Math.abs(gq.y - Q[q + 1]) + Math.abs(gq.z - Q[q + 2]) + Math.abs(gq.w - Q[q + 3]) > 2.5e-4) { K[k] = x; K[k + 1] = y; K[k + 2] = z; Q[q] = gq.x; Q[q + 1] = gq.y; Q[q + 2] = gq.z; Q[q + 3] = gq.w; kaydet(i); }
      const vx = V[k], vy = V[k + 1], vz = V[k + 2]; b.linvel(gp); V[k] = gp.x * boz; V[k + 1] = gp.y * boz; V[k + 2] = gp.z * boz; b.angvel(gp); W[k] = gp.x; W[k + 1] = gp.y; W[k + 2] = gp.z;
      const dvm = Math.hypot(V[k] - vx, V[k + 1] - vy, V[k + 2] - vz), es = g * H * 3 + Math.sqrt(g * R) * 0.35; if (dvm > es && S.adimNo - sesAdim[i] > 5) { sesAdim[i] = S.adimNo; S.olay('carpma', i, { siddet: Math.min(1, (dvm - es) / Math.sqrt(g * R) / 2.5), hizFark: dvm }); }
      if (K[k + 1] < denizY && !(b.suda)) { b.suda = true; S.olay('suya', i, { hiz: Math.hypot(vx, vy, vz) }); b.setLinearDamping(3); b.setAngularDamping(2.5); const yuz = n_(i).kutle / 1000 / Math.max(1e-9, n_(i).hacim || OL_[i].V); b.setGravityScale(yuz > 1 ? 0.25 : -0.12, true); }
      if (K[k + 1] < Math.max(denizY, -1e8) - 12 * S.boy[i] - 3 * R || K[k + 1] < -400 - 40 * R) { K[k + 1] = Math.fround(K[k + 1]); kaydet(i); V.fill(0, k, k + 3); govdeSil(i); a--; }
    }
    delikYol.yaz(D); delikAt(S.delik, D);
    if (sayac.bayt > BELLEK && S.adimNo % 600 === 0) for (const y of yol) if (y) y.seyrelt(S.adimNo - 3600);
    const o = S.olcum; o.etkin = etkin.length; o.uyanik = uyanik; o.dunya = t2 - t1; o.ms = performance.now() - t0; o.bayt = sayac.bayt + delikYol.bayt; o.olcek = OL;
    return S.olaylar;
  };
  const delikAt = (d, a) => { d.k[0] = a[0]; d.k[1] = a[1]; d.k[2] = a[2]; d.R = a[3]; d.hiz[0] = a[4]; d.hiz[1] = a[5]; d.hiz[2] = a[6]; d.hedefR = a[7]; return d; };

  // --- gerçek zaman, ara değer ------------------------------------------------------------
  // Kare başına bir kez: gerekirse 0..n adım atar, sonra S.anlik ile çizilecek hâli hazırlar
  S.ilerle = (dt, girdi, enCok = 4) => {
    if (S.geride) S.devam(); S.birikim += Math.min(dt, enCok * H); const olay = [], degisen = new Set(); let n = 0;
    while (S.birikim >= H - 1e-9 && n < enCok) { S.adim(girdi); S.birikim = Math.max(0, S.birikim - H); n++; olay.push(...S.olaylar); }
    S.olaylar = olay; return S.anlik(S.birikim / H);
  };
  const G = { T: 0, delik: { k: [0, 0, 0], R, hiz: [0, 0, 0], hedefR: R }, degisen: [], yutulan: 0 };
  S.g = G; // çizim hâli
  S.anlik = (alfa) => { // son iki adım arası; alfa 0..1. Çizim konumları nesne.gKonum/gDonme içine yazılır
    if (S.geride) return G; G.adim = S.adimNo; G.T = Math.max(0, S.T - (1 - alfa) * H); for (let e = 0; e < 10; e++) gD[e] = pD[e] + (D[e] - pD[e]) * alfa; delikAt(G.delik, gD); G.degisen.length = 0; G.yutulan = S.yutulan;
    const isle = (i, dur) => {
      const k = i * 3, q = i * 4, t = dur ? 1 : alfa; for (let e = 0; e < 3; e++) gK[k + e] = pK[k + e] + (K[k + e] - pK[k + e]) * t; if (dur) for (let e = 0; e < 3; e++) gK[k + e] = K[k + e];
      const s = pQ[q] * Q[q] + pQ[q + 1] * Q[q + 1] + pQ[q + 2] * Q[q + 2] + pQ[q + 3] * Q[q + 3] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 4; e++) { const v = dur ? Q[q + e] : pQ[q + e] * (1 - t) + s * Q[q + e] * t; gQ[q + e] = v; l += v * v; } if (!dur) { l = 1 / Math.sqrt(l); for (let e = 0; e < 4; e++) gQ[q + e] *= l; }
      S.nesneler[i].degisti = true; G.degisen.push(i);
    };
    for (const i of gorunen) if (!oynayan.has(i)) isle(i, true); for (const i of oynayan) isle(i, false); gorunen = new Set(oynayan); return G;
  };

  // --- geri sarma ------------------------------------------------------------------------
  const cA = new Float32Array(10);
  // T'yi kaydın içinde bir ana götürür (iki yöne de çalışır). Bütün dönüşümler kayıttan okunur.
  S.git = (T) => {
    if (!S.geride) { S.geride = true; S.im = S.gunluk.length; S.im0 = S.T; for (const i of gorunen) oynayan.add(i); }
    const once = S.im0; T = Math.max(0, Math.min(S.son * H, T)); S.T = S.im0 = T; const f = T / H, fy = Math.abs(f - Math.round(f)) < 1e-6 ? Math.round(f) : f; G.T = T; delikYol.oku(fy, cA); delikAt(S.delik, cA); delikAt(G.delik, cA); G.degisen.length = 0;
    const alt = Math.min(once, T) / H - 1, ust = Math.max(once, T) / H;
    for (const i of dokunulan) {
      const y = yol[i]; if (!y) continue; if (y.b.length > 1 || tYut[i] < YOK) { const p = y.son; if (p < alt && !oynayan.has(i)) continue; } // bu aralıkta zaten son hâlinde
      const k = i * 3, q = i * 4, n = S.nesneler[i]; y.oku(fy, K, k, Q, q); for (let e = 0; e < 3; e++) gK[k + e] = K[k + e]; for (let e = 0; e < 4; e++) gQ[q + e] = Q[q + e];
      n.degisti = true; G.degisen.push(i);
    }
    oynayan.clear(); gorunen.clear();
    for (const i of hasarli) S.nesneler[i].hasar = Math.fround(hasarIz[i].oku(fy)); // yerinden oynamadan hasar alanlar da var
    // geçilen olaylar ters sırayla, geri:true ile (sesler tersten çalar)
    const L = S.gunluk; S.olaylar = []; if (T < once) { while (S.im > 0 && L[S.im - 1].T > T) S.olaylar.push({ ...L[--S.im], geri: true }); } else while (S.im < L.length && L[S.im].T <= T) S.olaylar.push(L[S.im++]);
    let s = S.yutulan; for (const o of S.olaylar) if (o.tip === 'yakalandi') s += o.geri ? -1 : 1; S.yutulan = G.yutulan = s; return G;
  };
  S.geri = (dt) => S.git((S.geride || G.adim !== S.adimNo ? S.T : G.T) - dt); // ekranda görünen andan başlar
  S.devam = () => { // geçmişten devam: T sonrası kayıt silinir, gövdeler kayıttaki hızla fiziğe döner
    if (!S.geride) return; const f = S.T / H, k = Math.min(S.son, Math.ceil(f - 1e-6)), c = new Float32Array(7), c0 = new Float32Array(7), kT = k * H + 1e-7;
    S.geride = false; S.adimNo = S.son = k; S.birikim = Math.max(0, 1 - (k - f)) * H; if (S.birikim >= H - 1e-9) S.birikim = 0; S.T = k * H; delikYol.oku(k, D); delikYol.oku(Math.max(0, k - 1), pD); delikYol.n = k + 1; delikAt(S.delik, D); V.fill(0); W.fill(0); oynayan.clear();
    dayanak.set(dayanak0); const oynamis = []; for (const i of [...hasarli]) { hasar[i] = hasarIz[i].oku(k); hasarIz[i].kes(k); S.nesneler[i].hasar = hasar[i]; if (hasarIz[i].a.length === 1) hasarli.delete(i); }
    for (const i of [...dokunulan]) {
      const y = yol[i], n = S.nesneler[i], a = i * 3, q = i * 4; y.ornek(k, c); y.ornek(Math.max(0, k - 1), c0); K.set(c.subarray(0, 3), a); Q.set(c.subarray(3), q); pK.set(c0.subarray(0, 3), a); pQ.set(c0.subarray(3), q);
      if (y.son >= k - 1 && k > 0) { // hız = son iki örneğin farkı
        for (let e = 0; e < 3; e++) V[a + e] = (c[e] - c0[e]) / H; const s = c[3] * c0[3] + c[4] * c0[4] + c[5] * c0[5] + c[6] * c0[6] < 0 ? -1 : 1, r = qCarp([c[3], c[4], c[5], c[6]], [-c0[3] * s, -c0[4] * s, -c0[5] * s, c0[6] * s]), m = 2 / H; W[a] = r[0] * m; W[a + 1] = r[1] * m; W[a + 2] = r[2] * m;
      }
      y.kes(k); if (y.son < k) { y.ornek(k, c0); if (c.some((v, e) => v !== c0[e])) y.yaz(k, K, a, Q, q); }
      if (tYut[i] > kT + 0.2 || (tYut[i] > kT && tYut[i] < YOK && !S.gunluk.some(o => o.tip === 'yakalandi' && o.i === i && o.T <= kT))) tYut[i] = YOK; if (tKir[i] > kT) tKir[i] = YOK; if (tDog[i] > kT) tDog[i] = YOK; if (sokuk[i] > kT) sokuk[i] = YOK; n.tYut = tYut[i]; n.tKir = tKir[i]; n.tDog = tDog[i];
      n.degisti = true; oynayan.add(i); if (y.b.length === 1 && tYut[i] >= YOK && tKir[i] >= YOK && sokuk[i] >= YOK) dokunulan.delete(i); else oynamis.push(i);
    }
    while (S.gunluk.length && S.gunluk[S.gunluk.length - 1].T > kT) S.gunluk.pop(); S.yutulan = 0; for (const o of S.gunluk) if (o.tip === 'yakalandi') S.yutulan++;
    for (const o of kacanlar) { kacanGeri(o, k); const a = o.i * 3, q = o.i * 4; o.v = Math.hypot(V[a], V[a + 2]); o.yon = 2 * Math.atan2(Q[q + 1], Q[q + 3]) + o.on; o.isaret = o.v > 0.01 ? (V[a] * Math.cos(o.yon) - V[a + 2] * Math.sin(o.yon) >= 0 ? 1 : -1) : 0; }
    for (const i of oynamis) kutuYaz(i); for (const i of oynamis) if (!yutuldu(i)) dayanak[i] = dayanakBul(i);
    sesAdim.fill(-99); etkin = []; const uy = []; DUR.fill(0); govde.fill(null); dunyaKur(uygunOl(D[3]));
    for (const i of oynamis) if (!yutuldu(i) && !(kacNo[i] >= 0 && kacanlar[kacNo[i]].durum !== 2) && (V[i * 3] || V[i * 3 + 1] || V[i * 3 + 2] || W[i * 3])) devingen(i, false); tara();
    // kıpırdarken dönenler uyanık kalsın
    for (const i of oynamis) if (DUR[i] === 2 && Math.hypot(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]) > 1e-4) govde[i].wakeUp();
  };

  // --- başlangıç
  D[0] = baslangic[0]; D[2] = baslangic[1]; D[3] = D[7] = R; D[1] = yuzey(D[0], D[2], R, 1e9) + 1.15 * R; pD.set(D); gD.set(D); delikYol.yaz(D); delikAt(S.delik, D); delikAt(G.delik, D); S.im = 0;
  dunyaKur(uygunOl(R)); tara(); S.R0 = R;
  S.besle = (e, ek) => { const once = D[7]; D[7] = Math.fround(buyut(D[7], e, D[9])); S.yutulan++; S.olay('yakalandi', -2, { R: D[3], tYut: S.T, tur: e.tur, kutle: e.kutle, boy: e.boy, buyume: D[7] / once, ...ek }); }; // simülasyon dışı (uzak şehir) lokmalar
  S.atla = (x, z, r) => { D.fill(0); D[0] = x; D[2] = z; D[3] = D[7] = r; D[1] = yuzey(x, z, r, 1e9) + 1.15 * r; for (let e = 0; e < 10; e++) D[e] = Math.fround(D[e]); pD.set(D); delikAt(S.delik, D); if (!dunya || uygunOl(r) !== OL) dunyaKur(uygunOl(r)); tara(); }; // deliği bir yere ve boya koyar (dünya ölçeği aynıysa yeniden kurulmaz: masadaki ufaklar yerinden oynamaz)
  S.kapat = () => { dunya.free(); dunya = null; };
  S.yolOku = (i, adim, c = new Float32Array(7)) => yol[i] ? yol[i].ornek(adim, c) : (c.set(ilkK.subarray(i * 3, i * 3 + 3)), c.set(ilkQ.subarray(i * 4, i * 4 + 4), 3), c);
  return S;
}
export { DONUS } from './alan.js';
