// Oyuna eklenen parçalar. Her biri: async kur({ Mo, G, D, sehir, telefon }) -> eklenti (sözleşme: kaynak/PLAN.md, "Eklenti sözleşmesi").
// Yeni parça: bir import satırı + listeye bir ad. Başka satıra dokunma.
import { kopruKur } from './kopruEk.js';
import { kuleKur } from './kuleEk.js';
import { zeminEk } from './zeminEk.js';
import { ayEk } from './ayEk.js';
import { denizEk } from './denizEk.js';
import { meydanKur } from './meydanEk.js';
import { bardakEk } from './bardakEk.js';
import { tramEk } from './tramEk.js';
import { martiEk } from './martiEk.js';
import { otekiEk } from './otekiEk.js';
export const EKLENTILER = [
  zeminEk,
  kuleKur, // Galata Kulesi
  kopruKur,
  ayEk,
  denizEk, // vapur, tekneler, iskele
  meydanKur, // meydan, kıyı, bahçe çevresi
  tramEk, // tramvayın yutulması
  bardakEk, // bardağın kırılması, çayın akışı
  martiEk, // martı: simidi kapıp kaçan
  otekiEk, // karşı yakadaki ikinci kara delik, sarmal, birleşme, dalga
];
