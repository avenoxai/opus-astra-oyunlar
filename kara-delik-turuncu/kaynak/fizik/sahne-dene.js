// Deneme sahnesi (kaba kutu/silindir eşyalar) ve kendi kendine oynayan basit oyuncu. Yalnız fizik denemesi için.
import { zar, qEksen } from '../cekirdek/mat.js';
const Y = (a) => qEksen([0, 1, 0], a), kutu = (x, y, z, k, d) => ({ tur: 'kutu', yari: [x / 2, y / 2, z / 2], konum: k || [0, y / 2, 0], donme: d }), sil = (r, h, k, d) => ({ tur: 'silindir', r, h, konum: k || [0, h / 2, 0], donme: d });
const E = {
  seker: { ad: 'şeker', kutle: 0.004, boy: 0.015, hacim: 3.4e-6, tur: 'tas', renk: [0.95, 0.93, 0.9], carpisma: [kutu(0.015, 0.012, 0.015)] },
  pul: { ad: 'pul', kutle: 0.008, boy: 0.028, hacim: 4e-6, tur: 'ahsap', renk: [0.35, 0.12, 0.05], carpisma: [sil(0.014, 0.007)] },
  bardak: { ad: 'bardak', kutle: 0.19, boy: 0.088, hacim: 1.3e-4, tur: 'cam', renk: [0.8, 0.3, 0.08], carpisma: [sil(0.023, 0.03), sil(0.021, 0.03, [0, 0.045, 0]), sil(0.029, 0.028, [0, 0.074, 0])] },
  tabak: { ad: 'tabak', kutle: 0.11, boy: 0.11, hacim: 4e-5, tur: 'cam', renk: [0.8, 0.12, 0.1], carpisma: [sil(0.03, 0.004), sil(0.055, 0.005, [0, 0.0085, 0])] },
  kasik: { ad: 'kaşık', kutle: 0.018, boy: 0.115, hacim: 2.3e-6, tur: 'celik', renk: [0.75, 0.76, 0.78], carpisma: [kutu(0.085, 0.002, 0.005, [0.02, 0.003, 0]), kutu(0.03, 0.006, 0.02, [-0.04, 0.003, 0])] },
  sekerlik: { ad: 'şekerlik', kutle: 0.35, boy: 0.12, hacim: 4e-4, tur: 'celik', renk: [0.7, 0.7, 0.72], carpisma: [sil(0.045, 0.07), sil(0.03, 0.05, [0, 0.095, 0])] },
  tavla: { ad: 'tavla', kutle: 2.6, boy: 0.42, hacim: 0.004, tur: 'ahsap', renk: [0.42, 0.2, 0.08], carpisma: [kutu(0.42, 0.045, 0.24)] },
  masa: { ad: 'masa', kutle: 24, boy: 0.75, hacim: 0.014, tur: 'tas', renk: [0.85, 0.83, 0.8], ustluk: { y: 0.745, r: 0.35 }, carpisma: [sil(0.35, 0.022, [0, 0.734, 0]), sil(0.03, 0.69, [0, 0.375, 0]), sil(0.21, 0.03)] },
  sandalye: { ad: 'sandalye', kutle: 4.2, boy: 0.86, hacim: 0.007, tur: 'ahsap', renk: [0.5, 0.26, 0.1], carpisma: [kutu(0.4, 0.03, 0.4, [0, 0.45, 0]), kutu(0.03, 0.44, 0.03, [0.18, 0.22, 0.18]), kutu(0.03, 0.44, 0.03, [-0.18, 0.22, 0.18]), kutu(0.03, 0.44, 0.03, [0.18, 0.22, -0.18]), kutu(0.03, 0.44, 0.03, [-0.18, 0.22, -0.18]), kutu(0.03, 0.4, 0.38, [-0.185, 0.665, 0])] },
  tabure: { ad: 'tabure', kutle: 2, boy: 0.42, hacim: 0.004, tur: 'ahsap', renk: [0.3, 0.42, 0.4], carpisma: [kutu(0.32, 0.03, 0.32, [0, 0.4, 0]), kutu(0.26, 0.385, 0.26, [0, 0.1925, 0])] },
  saksi: { ad: 'saksı', kutle: 6, boy: 0.4, hacim: 0.02, tur: 'seramik', renk: [0.6, 0.27, 0.15], carpisma: [sil(0.13, 0.26), { tur: 'kure', r: 0.12, konum: [0, 0.3, 0], yogunluk: 0.1 }] },
  semsiye: { ad: 'şemsiye', kutle: 32, boy: 2.7, hacim: 0.03, tur: 'kumas', renk: [0.75, 0.65, 0.5], carpisma: [sil(0.24, 0.08, null), sil(0.022, 2.4, [0, 1.25, 0]), { ...sil(1.25, 0.3, [0, 2.4, 0]), yogunluk: 0.01 }] },
  kedi: { ad: 'kedi', kutle: 4, boy: 0.45, hacim: 0.004, tur: 'canli', renk: [0.8, 0.45, 0.15], kacar: 'kedi', carpisma: [kutu(0.42, 0.24, 0.14)] },
  kus: { ad: 'güvercin', kutle: 0.32, boy: 0.28, hacim: 5e-4, tur: 'canli', renk: [0.45, 0.47, 0.52], kacar: 'kus', carpisma: [kutu(0.26, 0.15, 0.1)] },
  kus0: { ad: 'top', kutle: 0.12, boy: 0.16, hacim: 5e-4, tur: 'kumas', renk: [0.7, 0.2, 0.15], carpisma: [{ tur: 'kure', r: 0.08 }] },
  kutu0: { ad: 'kutu', kutle: 0.6, boy: 0.24, hacim: 0.003, tur: 'ahsap', renk: [0.6, 0.45, 0.28], carpisma: [kutu(0.24, 0.12, 0.17)] },
  saksi0: { ad: 'küçük saksı', kutle: 0.9, boy: 0.17, hacim: 0.002, tur: 'seramik', renk: [0.62, 0.3, 0.16], carpisma: [sil(0.065, 0.12), { tur: 'kure', r: 0.05, konum: [0, 0.13, 0], yogunluk: 0.1 }] },
  araba: { ad: 'araba', kutle: 1150, boy: 4.1, hacim: 1.2, tur: 'celik', renk: [0.9, 0.62, 0.06], kacar: 'araba', carpisma: [kutu(4.1, 0.65, 1.7, [0, 0.62, 0]), kutu(2.1, 0.55, 1.45, [-0.15, 1.2, 0])] },
  lamba: { ad: 'lamba', kutle: 90, boy: 4.2, hacim: 0.02, tur: 'celik', renk: [0.12, 0.14, 0.13], bagli: true, direnc: 1, carpisma: [sil(0.16, 0.5), sil(0.05, 3.6, [0, 2.2, 0]), { tur: 'kure', r: 0.2, konum: [0, 4, 0] }] },
};
export function sahne(tohum = 7, dar = false) {
  const z = zar(tohum), n = [], koy = (e, x, y, zz, a = 0) => n.push({ esya: E[e], konum: [x, y, zz], donme: Y(a) });
  const masa = (x, zz, dolu) => {
    const m = 0.7455; koy('masa', x, 0, zz, z() * 6);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.35 + z() * 0.3, r = 0.62 + z() * 0.12; koy('sandalye', x + Math.cos(a) * r, 0, zz + Math.sin(a) * r, -a + Math.PI + Math.PI + z() * 0.3); }
    if (dolu) { for (const [a, r] of [[0.4, 0.2], [2.9, 0.23]]) { const X = x + Math.cos(a) * r, Z = zz + Math.sin(a) * r; koy('tabak', X, m, Z); koy('bardak', X, m + 0.0045, Z); koy('kasik', X + 0.02, m, Z + 0.078, z() * 0.6); koy('seker', X + 0.075, m, Z + 0.02, z()); koy('seker', X + 0.07, m, Z - 0.022, z()); } koy('tavla', x + 0.03, m, zz - 0.19, 0.1); for (let i = 0; i < 6; i++) koy('pul', x - 0.12 + i * 0.045, m + 0.0455, zz - 0.19 + (z() - 0.5) * 0.15); for (let i = 0; i < 3; i++) koy('pul', x - 0.03 + i * 0.05, m, zz + 0.03 + (i % 2) * 0.05); koy('sekerlik', x + 0.02, m, zz + 0.22); }
  };
  masa(0, 0, true); if (dar) return n;
  masa(2.3, 0.6, true); masa(-0.6, 2.6, true); masa(2.0, -2.2, true); masa(4.6, -0.8, true); masa(4.0, 2.9, true); masa(-2.6, 0.7, true); masa(-2.2, -2.0, true);
  for (let i = 0; i < 10; i++) koy('tabure', -4 + z() * 10, 0, 4.2 + z() * 1.6, z() * 6); for (let i = 0; i < 9; i++) koy('saksi', 6.2 + z() * 0.6, 0, -4 + i * 0.9); koy('semsiye', 1.2, 0, 1.7); koy('semsiye', 3.2, 0, -0.9);
  for (let i = 0; i < 60; i++) { const x = z() * 9 - 3.5, zz = z() * 8 - 3.5; koy(z.sec(['pul', 'bardak', 'tabak', 'kus0', 'kutu0', 'kutu0', 'saksi0']), x, 0, zz, z() * 6); }
  koy('kedi', 1.2, 0, -0.9, 1); for (let i = 0; i < 9; i++) koy('kus', -1.6 + z() * 1.6, 0, -4.2 + z() * 1.4, z() * 6);
  for (let i = 0; i < 6; i++) koy('araba', -9 + i * 5.4, 0, -8.2, Math.PI * (i & 1)); for (let i = 0; i < 5; i++) koy('lamba', -8 + i * 4.5, 0, -6.4);
  for (let i = 0; i < 6; i++) koy('araba', -9 + i * 5.4, 0, 9.2, 0);
  return n;
}
// En kârlı lokmaya koşan oyuncu (yalnız S'nin durumuna bakar: belirlenimci)
export function oyuncu(S) {
  let hedef = -1, son = 0; return () => {
    const { k, R } = S.delik, ustte = S.yuzeyY(k[0], k[2], R, k[1]) > 0.3,  uy = (i) => S.nesneler[i].tYut < 1e9 || S.nesneler[i].tDog > S.T;
    if (hedef < 0 || uy(hedef) || S.adimNo - son > 45) { son = S.adimNo; let en = 1e9; hedef = -1; S.nesneler.forEach((n, i) => { if (uy(i)) return; const q = S.yutBoy[i] / (2.3 * R); if (q > 2.1 || q < 0.04) return; const d = Math.hypot(S.K[i * 3] - k[0], S.K[i * 3 + 2] - k[2]) / R, dy = Math.abs(S.K[i * 3 + 1] - k[1]) / R; if (dy > 4 && ustte && d * R < 0.5) return; const p = (d + 3 + (dy > 4 ? 60 : 0) + (n.esya.kacar ? 6 : 0)) / Math.pow(Math.min(1, q), 1.1) * (q > 1 ? 2.5 * q : 1); if (p < en) { en = p; hedef = i; } }); }
    if (hedef < 0) return { yon: [0, 0] }; const c = S.nesneler[hedef].konum; return { hedef: [c[0], c[2]] };
  };
}
