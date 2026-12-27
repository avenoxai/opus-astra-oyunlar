// Eşya yapım takımı: pahlı kutu, torna, boru, çekme (ekstrüzyon), küre, örtü... Hepsi `Parca` döndürür.
// Parca = {konum, normal, uv (metre), dizin, malzeme, renk, tur, damar, kati, kir, puruz?, metal?, isik?}
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const VARS = { malzeme: 'duz', renk: [1, 1, 1], tur: 'tas', damar: [1, 0, 0], kati: true, kir: { adet: 12 } };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// three geometrisinden Parca. uv: 'kutu' (varsayılan, metre cinsinden kutu izdüşümü; U damar boyunca) ya da 'kendi' (geometrinin uv'si metreyse)
export function parca(geo, o = {}, uv = 'kutu') {
  const p = { ...VARS, ...o };
  let g = geo; if (!g.attributes.normal) g.computeVertexNormals();
  const konum = Float32Array.from(g.attributes.position.array), normal = Float32Array.from(g.attributes.normal.array);
  const n = konum.length / 3, dizin = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
  Object.assign(p, { konum, normal, dizin, uv: uv === 'kendi' && g.attributes.uv ? Float32Array.from(g.attributes.uv.array) : new Float32Array(n * 2) });
  if (uv === 'kutu') uvKutu(p);
  return p;
}

// Kutu izdüşümlü uv (metre). Üçgen başına baskın eksen; U ekseni damara en yakın yöndür. Köşeler gerekirse çoğaltılır.
export function uvKutu(p) {
  const { konum: K, normal: N, dizin: D } = p, eksen = p.damar || [1, 0, 0]; const yeniK = [], yeniN = [], yeniU = [], yeniD = [], harita = new Map();
  for (let t = 0; t < D.length; t += 3) {
    const i = [D[t], D[t + 1], D[t + 2]]; const a = [0, 1, 2].map(k => V([K[i[k] * 3], K[i[k] * 3 + 1], K[i[k] * 3 + 2]]));
    const fn = a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])); const b = [Math.abs(fn.x), Math.abs(fn.y), Math.abs(fn.z)]; const e = b[0] > b[1] && b[0] > b[2] ? 0 : b[1] > b[2] ? 1 : 2;
    const d1 = (e + 1) % 3, d2 = (e + 2) % 3; const uE = Math.abs(eksen[d1]) >= Math.abs(eksen[d2]) ? d1 : d2, vE = uE === d1 ? d2 : d1; const is = fn.getComponent(e) >= 0 ? 1 : -1;
    for (let k = 0; k < 3; k++) {
      const anahtar = i[k] + ':' + e + is; let y = harita.get(anahtar);
      if (y === undefined) { y = yeniK.length / 3; harita.set(anahtar, y); const v = a[k]; yeniK.push(v.x, v.y, v.z); yeniN.push(N[i[k] * 3], N[i[k] * 3 + 1], N[i[k] * 3 + 2]); yeniU.push(v.getComponent(uE) + e * 0.37, v.getComponent(vE) * is + e * 0.61); }
      yeniD.push(y);
    }
  }
  p.konum = new Float32Array(yeniK); p.normal = new Float32Array(yeniN); p.uv = new Float32Array(yeniU); p.dizin = new Uint32Array(yeniD); return p;
}

export const kutu = (en, yuk, boy, o = {}) => parca(new RoundedBoxGeometry(en, yuk, boy, o.dilim ?? 2, Math.min(o.pah ?? 0.003, en / 2.01, yuk / 2.01, boy / 2.01)), o);
export const kure = (r, o = {}) => parca(new THREE.SphereGeometry(r, o.dilim ?? 32, (o.dilim ?? 32) >> 1), o);
export const silindir = (r0, r1, h, o = {}) => torna(pahliSilindir(r0, r1, h, o.pah ?? Math.min(r0, h) * 0.08), o);
const pahliSilindir = (r0, r1, h, p) => [[0, 0], [r0 - p, 0], [r0 - p * 0.3, p * 0.3], [r0, p], [r1, h - p], [r1 - p * 0.3, h - p * 0.3], [r1 - p, h], [0, h]];

// Torna: profil [[r,y],...] alttan üste (dış yüzey), eksen y. Köşe açısı kirisAci'dan büyükse normal kırılır.
export function torna(profil, o = {}) {
  const dilim = o.dilim ?? 48, kiris = (o.kirisAci ?? 50) * Math.PI / 180, aci = o.aci ?? Math.PI * 2, P = profil, m = P.length;
  const teg = []; for (let i = 0; i < m - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy) || 1; teg.push([dy / l, -dx / l]); }
  const satir = []; let s = 0; // [r,y,nr,ny,s]
  for (let i = 0; i < m; i++) {
    if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const a = teg[i - 1], b = teg[i];
    if (!a) satir.push([...P[i], ...b, s]); else if (!b) satir.push([...P[i], ...a, s]);
    else if (Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1])) > kiris) { satir.push([...P[i], ...a, s]); satir.push([...P[i], ...b, s, true]); }
    else { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; satir.push([...P[i], x / l, y / l, s]); }
  }
  const ro = Math.max(...P.map(p => p[0])), konum = [], normal = [], uv = [], dizin = [];
  satir.forEach(([r, y, nr, ny, ss]) => { for (let j = 0; j <= dilim; j++) { const f = j / dilim * aci, c = Math.cos(f), n = Math.sin(f); konum.push(r * c, y, r * n); normal.push(nr * c, ny, nr * n); uv.push(f * ro, ss); } });
  for (let i = 0; i < satir.length - 1; i++) { if (satir[i + 1][5]) continue; for (let j = 0; j < dilim; j++) { const a = i * (dilim + 1) + j, b = a + dilim + 1; if (satir[i][0] > 1e-7) dizin.push(a, b, a + 1); if (satir[i + 1][0] > 1e-7) dizin.push(a + 1, b, b + 1); } }
  return { ...VARS, ...o, konum: new Float32Array(konum), normal: new Float32Array(normal), uv: new Float32Array(uv), dizin: new Uint32Array(dizin) };
}

// Boru: yol noktaları [[x,y,z],...] (Catmull-Rom), r sayı ya da t=>yarıçap. Uçlar yuvarlatılmış kapaklı. U yol boyunca.
export function boru(yol, r, o = {}) {
  const egri = new THREE.CatmullRomCurve3(yol.map(V), !!o.kapali, 'catmullrom', o.gerginlik ?? 0.5), uz = egri.getLength(), kd = o.dilim ?? 12, bol = o.bolum ?? Math.max(2, Math.ceil(uz / ((typeof r === 'number' ? r : r(0.5)) * 1.5)));
  const F = egri.computeFrenetFrames(bol, !!o.kapali), yr = typeof r === 'number' ? () => r : r, ez = o.ezik ?? 1; const halkalar = [];
  if (!o.kapali) for (const k of [0, 0.3, 0.7]) halkalar.push([0, Math.sin(k * Math.PI / 2), -Math.cos(k * Math.PI / 2)]);
  for (let i = 0; i <= bol; i++) halkalar.push([i / bol, 1, 0]);
  if (!o.kapali) for (const k of [0.7, 0.3, 0]) halkalar.push([1, Math.sin(k * Math.PI / 2), Math.cos(k * Math.PI / 2)]);
  const konum = [], normal = [], uv = [], dizin = [];
  for (const [t, olc, uc] of halkalar) {
    const i = Math.round(t * bol), c = egri.getPointAt(t), T = F.tangents[i], Na = F.normals[i], B = F.binormals[i], R = yr(t);
    for (let j = 0; j <= kd; j++) { const a = j / kd * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * ez; const yon = Na.clone().multiplyScalar(x).addScaledVector(B, y); const q = c.clone().addScaledVector(yon, R * olc).addScaledVector(T, uc * R); const n = Na.clone().multiplyScalar(x * olc).addScaledVector(B, Math.sin(a) / ez * olc).addScaledVector(T, uc).normalize(); konum.push(q.x, q.y, q.z); normal.push(n.x, n.y, n.z); uv.push(t * uz + uc * R, a * R); }
  }
  for (let i = 0; i < halkalar.length - 1; i++) for (let j = 0; j < kd; j++) { const a = i * (kd + 1) + j, b = a + kd + 1; dizin.push(a, a + 1, b, a + 1, b + 1, b); }
  const p = { ...VARS, ...o, konum: new Float32Array(konum), normal: new Float32Array(normal), uv: new Float32Array(uv), dizin: new Uint32Array(dizin) };
  yonDuzelt(p); return p;
}

// Düzlem şekli kaldırma: cokgen [[x,z],...] (ve delikler), yükseklik h, pahlı. Taban y=0.
export function kaldir(cokgen, h, o = {}) {
  const s = new THREE.Shape(cokgen.map(([x, z]) => new THREE.Vector2(x, -z))); for (const d of o.delikler || []) s.holes.push(new THREE.Path(d.map(([x, z]) => new THREE.Vector2(x, -z))));
  const pah = o.pah ?? 0.002; const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-5, h - 2 * pah), bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: o.pahDilim ?? 2, curveSegments: 1, steps: o.adim ?? 1 });
  g.translate(0, 0, pah); g.rotateX(-Math.PI / 2); const p = parca(g, o); return o.duz === false ? p : normalYumusat(p, o.kirisAci ?? 40);
}

// Izgara yüzey: f(u,v) -> [x,y,z], u,v 0..1. kalinlik verilirse iki yüzlü kapalı kabuk.
export function yuzey(f, nu, nv, o = {}) {
  const katman = (yon, kay) => { const K = [], U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { K.push(...f(i / nu, j / nv)); U.push(i / nu * (o.enM ?? 1), j / nv * (o.boyM ?? 1)); } return [K, U]; };
  const [K, U] = katman(); const D = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; D.push(a, c, b, b, c, d); }
  let p = { ...VARS, kati: false, ...o, konum: new Float32Array(K), uv: new Float32Array(U), dizin: new Uint32Array(D), normal: new Float32Array(K.length) }; normalHesap(p);
  if (o.kalinlik) {
    const n = K.length / 3, k2 = o.kalinlik, K2 = new Float32Array(K.length * 2), N2 = new Float32Array(K.length * 2), U2 = new Float32Array(U.length * 2); K2.set(p.konum); N2.set(p.normal); U2.set(p.uv); U2.set(p.uv, U.length);
    for (let i = 0; i < n * 3; i++) { K2[n * 3 + i] = p.konum[i] - p.normal[i] * k2; N2[n * 3 + i] = -p.normal[i]; }
    const D2 = [...D]; for (let i = 0; i < D.length; i += 3) D2.push(D[i] + n, D[i + 2] + n, D[i + 1] + n);
    const ken = []; for (let i = 0; i < nu; i++) { ken.push([i + 1, i]); ken.push([nv * (nu + 1) + i, nv * (nu + 1) + i + 1]); } for (let j = 0; j < nv; j++) { ken.push([j * (nu + 1), (j + 1) * (nu + 1)]); ken.push([(j + 1) * (nu + 1) + nu, j * (nu + 1) + nu]); }
    for (const [a, b] of ken) D2.push(a, a + n, b, b, a + n, b + n); p = { ...p, kati: true, konum: K2, normal: N2, uv: U2, dizin: new Uint32Array(D2) };
  }
  return p;
}

export function normalHesap(p) { const { konum: K, dizin: D } = p, N = new Float32Array(K.length); for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3]; const ux = K[b] - K[a], uy = K[b + 1] - K[a + 1], uz = K[b + 2] - K[a + 2], vx = K[c] - K[a], vy = K[c + 1] - K[a + 1], vz = K[c + 2] - K[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } p.normal = N; return p; }

// Aynı konumdaki köşelerin normalini, açı eşiğinin altındaki yüzler arasında yumuşatır.
export function normalYumusat(p, derece = 40) {
  const { konum: K, uv: U, dizin: D } = p, esik = Math.cos(derece * Math.PI / 180), an = (i) => Math.round(K[i * 3] * 2e4) + ',' + Math.round(K[i * 3 + 1] * 2e4) + ',' + Math.round(K[i * 3 + 2] * 2e4), yuz = [], komsu = new Map();
  for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => V([K[D[t + k] * 3], K[D[t + k] * 3 + 1], K[D[t + k] * 3 + 2]])); const n = b.sub(a).cross(c.sub(a)); yuz.push(n); for (let k = 0; k < 3; k++) { const h = an(D[t + k]); (komsu.get(h) || komsu.set(h, []).get(h)).push(t / 3); } }
  const YK = [], YN = [], YU = [], YD = [], h2 = new Map();
  for (let t = 0; t < D.length; t += 3) { const n0 = yuz[t / 3].clone().normalize(); for (let k = 0; k < 3; k++) { const i = D[t + k], s = new THREE.Vector3(); for (const f of komsu.get(an(i))) { const nf = yuz[f]; if (nf.clone().normalize().dot(n0) > esik) s.add(nf); } s.normalize(); const anahtar = i + ':' + Math.round(s.x * 500) + ',' + Math.round(s.y * 500) + ',' + Math.round(s.z * 500); let y = h2.get(anahtar); if (y === undefined) { y = YK.length / 3; h2.set(anahtar, y); YK.push(K[i * 3], K[i * 3 + 1], K[i * 3 + 2]); YN.push(s.x, s.y, s.z); YU.push(U[i * 2], U[i * 2 + 1]); } YD.push(y); } }
  Object.assign(p, { konum: new Float32Array(YK), normal: new Float32Array(YN), uv: new Float32Array(YU), dizin: new Uint32Array(YD) }); return p;
}
function yonDuzelt(p) { const { konum: K, normal: N, dizin: D } = p; let s = 0; for (let t = 0; t < Math.min(D.length, 600); t += 3) { const a = V([K[D[t] * 3], K[D[t] * 3 + 1], K[D[t] * 3 + 2]]), b = V([K[D[t + 1] * 3], K[D[t + 1] * 3 + 1], K[D[t + 1] * 3 + 2]]), c = V([K[D[t + 2] * 3], K[D[t + 2] * 3 + 1], K[D[t + 2] * 3 + 2]]); s += Math.sign(b.sub(a).cross(c.sub(a)).dot(V([N[D[t] * 3], N[D[t] * 3 + 1], N[D[t] * 3 + 2]]))); } if (s < 0) for (let t = 0; t < D.length; t += 3) { const x = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = x; } }

// Dönüşüm: konum [x,y,z], donme [rx,ry,rz] (radyan, XYZ), olcek sayı|[x,y,z]. Yeni parça(lar) döndürür.
export function donustur(p, { konum = [0, 0, 0], donme = [0, 0, 0], olcek = 1, q = null } = {}) {
  if (Array.isArray(p)) return p.map(x => donustur(x, { konum, donme, olcek, q }));
  const s = typeof olcek === 'number' ? [olcek, olcek, olcek] : olcek, Q = q ? new THREE.Quaternion(...q) : new THREE.Quaternion().setFromEuler(new THREE.Euler(...donme)), M = new THREE.Matrix4().compose(V(konum), Q, V(s)), NM = new THREE.Matrix3().getNormalMatrix(M);
  const K = new Float32Array(p.konum.length), N = new Float32Array(p.normal.length), v = new THREE.Vector3(); for (let i = 0; i < K.length; i += 3) { v.set(p.konum[i], p.konum[i + 1], p.konum[i + 2]).applyMatrix4(M); K[i] = v.x; K[i + 1] = v.y; K[i + 2] = v.z; v.set(p.normal[i], p.normal[i + 1], p.normal[i + 2]).applyMatrix3(NM).normalize(); N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z; }
  const D = Uint32Array.from(p.dizin); if (s[0] * s[1] * s[2] < 0) for (let t = 0; t < D.length; t += 3) { const x = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = x; }
  const d = V(p.damar || [1, 0, 0]).applyQuaternion(Q); return { ...p, konum: K, normal: N, uv: Float32Array.from(p.uv), dizin: D, damar: [d.x, d.y, d.z] };
}
// Köşe başına biçim bozma: f([x,y,z]) -> [x,y,z]; normaller yeniden hesaplanır (yumuşatma açısı ile)
export function buk(p, f, derece = 50) { for (let i = 0; i < p.konum.length; i += 3) { const r = f([p.konum[i], p.konum[i + 1], p.konum[i + 2]]); p.konum[i] = r[0]; p.konum[i + 1] = r[1]; p.konum[i + 2] = r[2]; } return normalYumusat(p, derece); }
// Uzun kenarları böler (çelik uzaması ve kumaş dalgası için yeterli köşe). enUzun metre.
export function bol(p, enUzun) {
  let { konum, normal, uv, dizin } = p; let K = Array.from(konum), N = Array.from(normal), U = Array.from(uv), D = Array.from(dizin);
  for (let tur = 0; tur < 8; tur++) {
    const orta = new Map(), Y = []; let degisti = false; const L = (a, b) => Math.hypot(K[a * 3] - K[b * 3], K[a * 3 + 1] - K[b * 3 + 1], K[a * 3 + 2] - K[b * 3 + 2]);
    const m = (a, b) => { const h = a < b ? a + ':' + b : b + ':' + a; let i = orta.get(h); if (i === undefined) { i = K.length / 3; orta.set(h, i); for (let k = 0; k < 3; k++) K.push((K[a * 3 + k] + K[b * 3 + k]) / 2); const n = [0, 1, 2].map(k => N[a * 3 + k] + N[b * 3 + k]), l = Math.hypot(...n) || 1; N.push(n[0] / l, n[1] / l, n[2] / l); U.push((U[a * 2] + U[b * 2]) / 2, (U[a * 2 + 1] + U[b * 2 + 1]) / 2); } return i; };
    for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t], D[t + 1], D[t + 2]]; const e = [L(a, b) > enUzun, L(b, c) > enUzun, L(c, a) > enUzun], s = e.filter(Boolean).length; if (!s) { Y.push(a, b, c); continue; } degisti = true; const ab = e[0] && m(a, b), bc = e[1] && m(b, c), ca = e[2] && m(c, a); if (s === 3) Y.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); else if (s === 2) { if (!e[0]) Y.push(c, ca, bc, a, b, bc, a, bc, ca); else if (!e[1]) Y.push(a, ab, ca, b, c, ca, b, ca, ab); else Y.push(b, bc, ab, c, a, ab, c, ab, bc); } else { if (e[0]) Y.push(a, ab, c, ab, b, c); else if (e[1]) Y.push(b, bc, a, bc, c, a); else Y.push(c, ca, b, ca, a, b); } }
    D = Y; if (!degisti) break;
  }
  return { ...p, konum: new Float32Array(K), normal: new Float32Array(N), uv: new Float32Array(U), dizin: new Uint32Array(D) };
}
export function birlestir(liste, o = {}) { const t = (a) => liste.reduce((s, p) => s + p[a].length, 0); const r = { ...liste[0], ...o, konum: new Float32Array(t('konum')), normal: new Float32Array(t('normal')), uv: new Float32Array(t('uv')), dizin: new Uint32Array(t('dizin')) }; let k = 0, u = 0, d = 0; for (const p of liste) { r.konum.set(p.konum, k); r.normal.set(p.normal, k); r.uv.set(p.uv, u); for (let i = 0; i < p.dizin.length; i++) r.dizin[d + i] = p.dizin[i] + k / 3; k += p.konum.length; u += p.uv.length; d += p.dizin.length; } return r; }
export function kutuOlc(parcalar) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of parcalar) for (let i = 0; i < p.konum.length; i++) { const k = i % 3; if (p.konum[i] < a[k]) a[k] = p.konum[i]; if (p.konum[i] > b[k]) b[k] = p.konum[i]; } return { min: a, max: b, en: b.map((x, i) => x - a[i]) }; }
export const ucgenSay = (parcalar) => parcalar.reduce((s, p) => s + p.dizin.length / 3, 0);
