// node kaynak/derle.mjs <giriş.js> <çıktı.html> [--ad "Başlık"]   -> her şeyi içine gömülü tek HTML
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const [giris, cikti] = process.argv.slice(2), b = process.argv.indexOf('--ad'), ad = b > 0 ? process.argv[b + 1] : 'Kara Delik';
const kok = path.resolve(import.meta.dirname, '..'); const sablonYolu = path.join(path.dirname(path.resolve(giris)), path.basename(giris, '.js') + '.html');
const sablon = fs.readFileSync(fs.existsSync(sablonYolu) ? sablonYolu : path.join(kok, 'kaynak/sablon.html'), 'utf8');
const r = await build({ entryPoints: [giris], bundle: true, write: false, format: 'iife', target: 'es2022', minify: process.argv.includes('--kucult'), legalComments: 'none', loader: { '.bin': 'binary', '.glsl': 'text' }, external: [], define: { 'process.env.NODE_ENV': '"production"', ATLA_SN: JSON.stringify(+(process.env.ATLA_SN || 0)) }, logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
// Başlangıç ekranının görsel yerleri: kaynak/gorsel/arka-1, arka-2, karakter (.png .jpg .jpeg .webp .avif .svg) konursa dosyaya gömülür; yoksa yerleri boş ve görünmezdir
const TUR = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml' }, gk = process.env.GORSEL_KLASOR || path.join(kok, 'kaynak/gorsel'), gorsel = {}; for (const [ad, dosya] of [['arka1', 'arka-1'], ['arka2', 'arka-2'], ['karakter', 'karakter']]) { const u = Object.keys(TUR).find(u => fs.existsSync(path.join(gk, dosya + u))); gorsel[ad] = u ? `data:${TUR[u]};base64,${fs.readFileSync(path.join(gk, dosya + u)).toString('base64')}` : ''; }
fs.mkdirSync(path.dirname(cikti), { recursive: true }); const gecici = cikti + '.' + process.pid + '.gecici';
fs.writeFileSync(gecici, sablon.replace('{{AD}}', () => ad).replace('{{GORSEL}}', () => JSON.stringify(gorsel)).replace('{{JS}}', () => js)); fs.renameSync(gecici, cikti);
console.log(cikti, (fs.statSync(cikti).size / 1024).toFixed(0) + ' KB');
