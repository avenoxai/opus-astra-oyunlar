// Ağ hafifletme: await lodHazir() bir kez; sonra hafiflet(esya, {hata: metre, oran}) eşzamanlı. Normal farkı da sayılır.
import { MeshoptSimplifier as M } from 'meshoptimizer/simplifier';
export const lodHazir = () => M.ready;
export function hafiflet(e, { hata = 0.0008, oran = 0.05, nAgir = 0.5 } = {}) {
  return { ...e, parcalar: e.parcalar.map(p => {
    if (p.dizin.length < 240 || /yazi|cita|cizgi/.test(p.ad || '')) return p; const n = p.konum.length / 3;
    // kutu uv dikişleri sınır sayılmasın diye konuma göre kaynaşık kopya üstünde çalış
    const ag = nAgir * 0.02 * (p.malzeme === 'boya_metal' ? 5 : 1), a = new Float32Array(n * 3); a.set(p.normal); const [d] = M.simplifyWithAttributes(p.dizin, p.konum, 3, a, 3, [ag, ag, ag], null, Math.max(3, Math.floor(p.dizin.length * oran / 3) * 3), hata, ['ErrorAbsolute']);
    if (d.length >= p.dizin.length || d.length < 3) return p; const h = new Int32Array(n).fill(-1), s = []; const D = new Uint32Array(d.length); d.forEach((i, k) => { if (h[i] < 0) { h[i] = s.length; s.push(i); } D[k] = h[i]; }); const al = (A, k) => { const o = new Float32Array(s.length * k); s.forEach((i, j) => { for (let q = 0; q < k; q++) o[j * k + q] = A[i * k + q]; }); return o; }; return { ...p, konum: al(p.konum, 3), normal: al(p.normal, 3), uv: al(p.uv, 2), dizin: D };
  }) };
}
