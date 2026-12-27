// ORTAM KAPANMASI. aoPisir(esya, {isin:64, menzil:0.5, enKose:6000}) -> yeni esya; her parcada `ao: Float32Array(n)` (0..1).
// Eşyanın bütün opak parçaları birbirini karartır (cam ve sıvı karartmaz), y=0 zemini de sayılır (esya.yer===false ise sayılmaz).
// Büyük yüzler önce bölünür ki köşe başı değer yeterli olsun. Başka parçanın içine gömülü köşeler komşusundan doldurulur.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { kutuOlc } from '../esya/yapi.mjs';
import { hazirla, bolEk as bol } from './kir.mjs';

const saydam = (p) => p.tur === 'cam' || p.tur === 'sivi';
function alan(p) { const { konum: K, dizin: D } = p; let s = 0; for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3], x = K[b] - K[a], y = K[b + 1] - K[a + 1], z = K[b + 2] - K[a + 2], u = K[c] - K[a], v = K[c + 1] - K[a + 1], w = K[c + 2] - K[a + 2]; s += Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) / 2; } return s; }

export function aoPisir(esya, { isin = 64, menzil = 0.5, enKose = 6000 } = {}) {
  const kt = kutuOlc(esya.parcalar), boy = Math.hypot(...kt.en), M = boy * menzil, top = esya.parcalar.reduce((s, p) => s + (saydam(p) ? 0 : alan(p)), 0);
  const adim = Math.max(boy * 0.05, Math.sqrt(top / enKose * 2.3)); // eşkenar üçgen kenarı: bütçeye göre
  const P = esya.parcalar.map(p => saydam(p) ? { ...p } : { ...bol(p, adim) });
  // karartan ağ
  const K = [], D = [], kati = []; for (const p of P) { if (saydam(p)) continue; const h = hazirla(p), b = K.length / 3; for (let i = 0; i < h.K.length; i++) K.push(h.K[i]); for (let i = 0; i < h.D.length; i += 3) { D.push(h.D[i] + b, h.D[i + 1] + b, h.D[i + 2] + b); kati.push(h.kapali ? 1 : 0); } }
  let bvh = null; if (D.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(D), 1)); bvh = new MeshBVH(g, { indirect: true, maxLeafTris: 6 }); }
  const yon = []; for (let i = 0; i < isin; i++) { let f = 0, b = 0.5; for (let k = i; k; k >>= 1) { if (k & 1) f += b; b /= 2; } const u = (i + 0.5) / isin, r = Math.sqrt(u), a = f * Math.PI * 2; yon.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]); }
  const ray = new THREE.Ray(), yer = esya.yer !== false, kay = boy * 2e-4;
  for (const p of P) {
    const n = p.konum.length / 3, ao = p.ao = new Float32Array(n).fill(1); if (saydam(p) || !bvh) continue;
    const onb = new Map(), gomulu = new Uint8Array(n), grup = new Int32Array(n), deg = [], kot = [];
    for (let i = 0; i < n; i++) {
      const x = p.konum[i * 3], y = p.konum[i * 3 + 1], z = p.konum[i * 3 + 2], a = p.normal[i * 3], b = p.normal[i * 3 + 1], c = p.normal[i * 3 + 2], q = 3e4 / boy;
      const an = Math.round(x * q) + ',' + Math.round(y * q) + ',' + Math.round(z * q) + ',' + Math.round(a * 50) + ',' + Math.round(b * 50) + ',' + Math.round(c * 50); let g = onb.get(an);
      if (g === undefined) {
        g = deg.length; onb.set(an, g); const s = c >= 0 ? 1 : -1, e = -1 / (s + c), f = a * b * e, t = [1 + s * a * a * e, s * f, -s * a], w = [f, s + b * b * e, -b]; let kap = 0, ters = 0;
        for (const d of yon) {
          const dx = t[0] * d[0] + w[0] * d[1] + a * d[2], dy = t[1] * d[0] + w[1] * d[1] + b * d[2], dz = t[2] * d[0] + w[2] * d[1] + c * d[2];
          ray.origin.set(x + a * kay, y + b * kay, z + c * kay); ray.direction.set(dx, dy, dz); let u = M, k = 0; const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, M);
          if (h) { u = h.distance; k = 1; const m = h.face.normal; if (kati[h.faceIndex] && m.x * dx + m.y * dy + m.z * dz > 0) ters++; }
          if (yer && dy < 0) { const ty = Math.max(0, y + b * kay) / -dy; if (ty < u) { u = ty; k = 0.85; } }
          kap += k * (1 - u / M);
        }
        deg.push(1 - kap / isin); kot.push(ters > isin * 0.4 ? 1 : 0);
      }
      ao[i] = deg[g]; gomulu[i] = kot[g];
    }
    // gömülü köşeler: görünür komşuların ortalaması yayılır (birleşme yerinde kara leke olmasın)
    for (let tur = 0; tur < 4; tur++) { const s = new Float32Array(n), c = new Float32Array(n); let kal = 0; for (let t = 0; t < p.dizin.length; t += 3) for (let k = 0; k < 3; k++) { const i = p.dizin[t + k]; if (!gomulu[i]) continue; for (let l = 1; l < 3; l++) { const j = p.dizin[t + (k + l) % 3]; if (!gomulu[j]) { s[i] += ao[j]; c[i]++; } } } for (let i = 0; i < n; i++) if (gomulu[i] && c[i]) { ao[i] = s[i] / c[i] * 0.8; gomulu[i] = 2; } else if (gomulu[i]) kal++; for (let i = 0; i < n; i++) if (gomulu[i] === 2) gomulu[i] = 0; if (!kal) break; }
    for (let i = 0; i < n; i++) ao[i] = Math.min(1, Math.max(0.04, ao[i]));
  }
  return { ...esya, parcalar: P };
}
