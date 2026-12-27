// node kaynak/doku/bak.mjs [ad] : derler, her görünümün karesini alır (N tuşu sonraki görünüm)
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const kok = path.resolve(import.meta.dirname, '../..'), n = JSON.parse(fs.readFileSync(path.join(kok, 'kaynak/doku/deneme-secim.json'), 'utf8')).liste.length, g = [];
for (let i = 0; i < n; i++) { g.push({ t: +(.4 + i * .5).toFixed(2), kare: true }); g.push({ t: +(.5 + i * .5).toFixed(2), bas: 'KeyN' }, { t: +(.55 + i * .5).toFixed(2), birak: 'KeyN' }); }
const f = path.join(os.tmpdir(), 'doku-girdi.json'); fs.writeFileSync(f, JSON.stringify({ sure: .6 + n * .5, girdi: g }));
execFileSync('node', ['kaynak/derle.mjs', 'kaynak/deneme/doku.js', 'deneme/doku.html'], { cwd: kok, stdio: 'inherit' });
const o = execFileSync('node', ['arac/test.mjs', '--sayfa', 'deneme/doku.html', '--girdi', f, '--sure', String(.6 + n * .5), '--kayitsiz', '--ad', process.argv[2] || 'doku', ...process.argv.slice(3)], { cwd: kok }).toString(), j = JSON.parse(o); console.log(j.klasor, j.konsol, 'yük', j.mac_yuku); console.log(fs.readdirSync(j.klasor).filter(x => /png$/.test(x)).join(' '));
