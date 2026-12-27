// Ham malzeme ölçümü: her tür/tip/boy için tepe, RMS, ağırlık merkezi, sönüm; WAV'lar deneme/ses/ altına
import fs from 'node:fs'; import { ham, wav, FS } from './cevrimdisi.mjs';
const kok = process.argv[2] || 'deneme/gecici/ses/mal'; fs.mkdirSync(kok, { recursive: true }); const T = { cam: [.1, 2], seramik: [.12], ahsap: [.45, 3], tas: [.8, 20], celik: [.14, 3, 40], halat: [30], kumas: [1.5], su: [.1, 3], yaprak: [4], toprak: [1], kasik: [.1] }; const liste = [];
for (const tur in T) for (const tip of ['darbe', 'kirik', 'yutul', 'titre']) for (const boy of T[tur]) { const t0 = performance.now(), r = ham({ tur, tip, boy, siddet: .8 }, tip === 'titre' ? 2.5 : 0), ad = `${tur}-${tip}-${boy}`; wav(`${kok}/${ad}.wav`, r.L, r.R); liste.push({ ad, ms: +(performance.now() - t0).toFixed(1), sure: r.sure }); }
fs.writeFileSync(kok + '/liste.json', JSON.stringify(liste));
