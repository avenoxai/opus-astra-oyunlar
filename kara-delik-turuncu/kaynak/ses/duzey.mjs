// ayarla.py için: düzeysiz (DUZEY=1) ham sesler
import fs from 'node:fs'; import { ham, wav, kur } from './cevrimdisi.mjs'; const kok = process.argv[2]; fs.mkdirSync(kok, { recursive: true }); const liste = [];
for (const tur of ['cam', 'seramik', 'ahsap', 'tas', 'celik', 'sac', 'halat', 'kumas', 'su', 'yaprak', 'toprak', 'kasik', 'canli']) for (const tip of ['darbe', 'kirik', 'yutul', 'titre']) for (const boy of [.1, 1, 10, 100]) { const r = ham({ tur, tip, boy, siddet: .8, duzeysiz: 1 }, tip === 'titre' ? 1.5 : 3), ad = `${tur}-${tip}-${boy}`; wav(`${kok}/${ad}.wav`, r.L, r.R); liste.push({ ad }); }
fs.writeFileSync(kok + '/liste.json', JSON.stringify(liste));
