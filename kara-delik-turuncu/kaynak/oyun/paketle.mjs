// node kaynak/oyun/paketle.mjs masa bahce ... : eşya kümelerini kaynak/veri/<küme>.bin olarak paketler.
// Eşya başına önbellek (.onbellek/esya): kaynak dosyalar değişmediyse yeniden üretmez. En çok 6 işçi süreç, düşük öncelik. Bir eşya hata verirse eski .bin yerinde kalır.
// Küme dizini: export const URET = {ad: fn}, uretBir(ad) ve isteğe bağlı BUTCE = {ad: LOD0 dış üçgen sayısı}. LOD1 ~%25, LOD2 ~%5, LOD3 gölge silueti kendiliğinden çıkar.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createHash } from 'node:crypto'; import { fork } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const kok = path.resolve(import.meta.dirname, '..'), ONB = path.resolve(kok, '../.onbellek/esya'); fs.mkdirSync(ONB, { recursive: true });
const SURUM = 'c4'; const oku = (f) => fs.readFileSync(f), ozet = (L, ek = '') => { const h = createHash('sha1').update(SURUM + ek); for (const f of L) h.update(oku(f)); return h.digest('hex').slice(0, 16); };
const ORTAK = ['arac/kir.mjs', 'arac/ao.mjs', 'arac/paket.mjs', 'esya/yapi.mjs', 'doku/liste.js'].map(f => path.join(kok, f));
// Bütçesi yazılmamış eşya boyuna göre pay alır; kırık sayısı eşya başına sınırlıdır.
function butce(e, ust) {
  const a = [1e9, 1e9, 1e9], c = [-1e9, -1e9, -1e9]; for (const p of e.parcalar) for (let i = 0; i < p.konum.length; i++) { a[i % 3] = Math.min(a[i % 3], p.konum[i]); c[i % 3] = Math.max(c[i % 3], p.konum[i]); } const b = e.boy || Math.max(...c.map((x, i) => x - a[i])), ilk = e.parcalar.reduce((s, p) => s + p.dizin.length / 3, 0), ak = (p) => ['celik', 'kumas', 'sivi'].includes(p.tur);
  e.butce = Math.min(ust || (b < 0.06 ? 3000 : b < 0.3 ? 8000 : b < 1.3 ? 10000 : 20000), Math.max(ilk * 1.6, 200)); const kr = e.parcalar.filter(p => !ak(p) && p.kir !== false && p.kir?.adet !== 1), n = kr.reduce((s, p) => s + (p.kir?.adet || 18), 0), enk = b < 1.3 ? 200 : 420; for (const p of e.parcalar) if (p.kir !== false) p.kir = { ...(p.kir || {}), bol: undefined }; if (n > enk) for (const p of kr) p.kir.adet = Math.max(1, Math.round((p.kir.adet || 18) * enk / n));
}
const modul = (k) => import(pathToFileURL(path.join(kok, 'esya', k, 'index.mjs')).href);
if (process.argv[2] === '--isci') {
  const { isleEsya, sonucYaz, satirYaz } = await import('../arac/paket.mjs'), M = {}, H = {};
  process.on('message', async ({ k, ad, f }) => { try { const m = M[k] || (M[k] = await modul(k)); let e; if (m.uretBir && m.URET) e = { ...(await m.uretBir(ad)), ad }; else { if (!H[k]) { const r = await m.uretHepsi(); H[k] = Object.fromEntries((Array.isArray(r) ? r : Object.entries(r).map(([a, x]) => ({ ...x, ad: a }))).map(x => [x.ad, x])); } e = H[k][ad]; }
    if (!e.tur) { const a = {}; for (const p of e.parcalar) a[p.tur] = (a[p.tur] || 0) + p.konum.length; e.tur = Object.entries(a).sort((x, y) => y[1] - x[1])[0][0]; }
    butce(e, m.BUTCE?.[ad]); const s = isleEsya(e); sonucYaz(f, s); process.send({ tamam: ad, satir: satirYaz(s), uyari: s.uyari }); } catch (h) { process.send({ tamam: ad, hata: h.stack }); } }); process.send({ hazir: 1 });
} else {
  const kumeler = process.argv.slice(2), is = [], plan = {}; let hata = 0;
  for (const k of kumeler) { const d = path.join(kok, 'esya', k), src = fs.readdirSync(d).filter(f => /\.(mjs|js|json|bin)$/.test(f) && f !== 'yerlesim.mjs').map(f => path.join(d, f)), m = await modul(k); let adlar; if (m.URET) adlar = Object.keys(m.URET); else { const r = await m.uretHepsi(); adlar = Array.isArray(r) ? r.map(e => e.ad) : Object.keys(r); }
    const tek = (ad) => { const f = src.find(x => path.basename(x).replace(/\.\w+$/, '') === ad.replace(/_(\d|emaye|isirik|2)$/, '')); return ozet([...ORTAK, ...(f ? [f, ...src.filter(x => /ortak|yardim|profil/.test(x))] : src.filter(x => path.basename(x) !== 'index.mjs'))], '|' + (m.BUTCE?.[ad] || '')); };
    plan[k] = adlar.map(ad => { const f = path.join(ONB, `${k}-${ad}-${tek(ad)}.bin`); if (!fs.existsSync(f)) is.push({ k, ad, f }); return { ad, f }; }); }
  const n = Math.min(6, is.length), t0 = Date.now(); console.log(is.length, 'eşya işlenecek');
  if (n) await Promise.all(Array.from({ length: n }, () => new Promise((bitti) => { const c = fork(process.argv[1], ['--isci']); try { os.setPriority(c.pid, 5); } catch { } const ver = () => { const x = is.shift(); if (!x) { c.kill(); bitti(); } else c.send(x); }; c.on('message', (m) => { if (m.hata) { hata++; console.log('HATA', m.tamam, m.hata); } else if (m.tamam) console.log(((Date.now() - t0) / 1e3).toFixed(0) + ' sn', m.satir, (m.uyari || []).filter(x => !/kapaksız/.test(x)).slice(0, 2).join(' | ')); ver(); }); })));
  const { sonucOku, paketYaz } = await import('../arac/paket.mjs'), yaz = [];
  for (const k of kumeler) { const S = plan[k].filter(p => fs.existsSync(p.f)).map(p => sonucOku(p.f)), eksik = plan[k].length - S.length; if (eksik) { console.log(k + ':', eksik, 'eşya eksik, eski paket yerinde bırakıldı'); continue; } const son = paketYaz(S), f = path.join(kok, 'veri', k + '.bin'), top = (l) => S.reduce((t, s) => { const x = s.bas.lodlar[l]; return t + (x.kati.disSay + x.cam.disSay) / 3; }, 0) | 0; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.yeni', son); yaz.push(f); console.log(k, S.length, 'eşya', (son.length / 1024 | 0) + ' KB, köşe', S.reduce((t, s) => t + s.bas.kose, 0), 'üçgen LOD0-3', [0, 1, 2, 3].map(top).join(' / ')); }
  for (const f of yaz) fs.renameSync(f + '.yeni', f); process.exit(hata ? 1 : 0);
}
