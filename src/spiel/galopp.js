// Essensschlacht: Die Band lässt alles liegen und spielt den Höllengalopp aus «Orpheus in der Unterwelt» (Jacques Offenbach, 1858, längst gemeinfrei). Jeder Durchgang ist einen Ton höher und ein wenig schneller.
// ton.js ruft galoppTakt, solange geworfen wird (ton.galopp). Er spielt über eine eigene Leitung (weg), damit er von einem Augenblick auf den andern still sein kann, auch wenn der nächste Takt schon bestellt ist.
import { PLAN } from '../gemeinsam/grundriss.js';
import { blaeser } from './orte/chilbi/eintracht.js';

// Je Zeile zwei Takte im Zweivierteltakt, also acht Achtel, in Halbtönen über dem Grundton. 0 zählt, null hält den Ton
const _ = null, MELODIE = [
  [0, _, _, _, 2, 5, 4, 2], [7, _, 7, _, 7, 9, 4, 5], [2, _, 2, _, 2, 5, 4, 2], [0, 12, 11, 9, 7, 5, 4, 2],
  [0, _, _, _, 2, 5, 4, 2], [7, _, 7, _, 7, 9, 4, 5], [2, _, 2, _, 2, 5, 4, 2], [0, 7, 2, 4, 0, _, _, _],
];
// Dazu der Bass auf den vier Vierteln und die Griffe dazwischen: C oder G7
const C = [[0, 7], [12, 16, 19]], G = [[7, 2], [11, 14, 17]], HARMONIE = [[C, G], [C, C], [G, G], [C, G], [C, G], [C, C], [G, G], [C, C]];

/** Spielt acht Achtel ab t und sagt, wie lange sie dauern. nr: die wievielten seit dem Anfang, weg: wohin (je Raum), mal: wie viel schneller als am Anfang */
export function galoppTakt(ton, nr, t, weg, mal = 1) {
  const A = 0.19 / mal, i = nr % 8, grund = 48 + Math.min(6, Math.floor(nr / 8) * 2), { s, k } = weg, blech = PLAN?.id === 'chilbi' ? blaeser(ton) : null, zeile = MELODIE[i];
  zeile.forEach((n, j) => {
    if (n === null) return; let l = 1; while (zeile[j + l] === null) l++; const ab = t + j * A, hoch = grund + 24 + n, dauer = l * A * 0.82, laut = j % 4 === 0 ? 1 : 0.82;
    if (blech) { blech.note(1, hoch - 12, ab, dauer, 0.2 * laut, s); blech.note(2, hoch, ab + 0.006, dauer, 0.12 * laut, s); blech.note(1, hoch - 12, ab, dauer, 0.13 * laut, k); }
    else { ton.note('klavier', hoch, ab, 0.62 * laut, s, dauer + 0.05); ton.note('klavier', hoch + 12, ab + 0.005, 0.34 * laut, s, dauer); ton.note('holz', hoch, ab, 0.5 * laut, k, 0.18); }
  });
  for (let v = 0; v < 4; v++) {
    const [bass, griff] = HARMONIE[i][v >> 1], ab = t + v * 2 * A, tief = grund - 12 + bass[v % 2] - (bass[v % 2] > 6 ? 12 : 0);
    if (blech) { if (!ton.tubaZu) blech.note(0, tief, ab, A * 0.85, 0.32, s); for (const n of griff.slice(1)) blech.note(2, grund + n, ab + A, A * 0.4, 0.05, s); } else { ton.note('bass', tief, ab, 0.5, s, A * 1.2); for (const n of griff) ton.note('klavier', grund + n, ab + A, 0.17, s, A * 0.6); for (const n of griff.slice(1)) ton.note('gitarre', grund + n, ab + A, 0.22, k, 0.09); ton.note('bass', tief, ab, 0.34, k, A); }
    ton.ton_(ab, 140, 52, 0.17, 0.3, 'sine', s); ton.wisch(ab + A, 0.17, s, 2100, 0.1, 0.8); if (mal > 1.12) ton.wisch(ab + A * 1.5, 0.07, s, 5200, 0.05, 0.7);      // gegen Ende kommt noch ein Schlag dazu
  }
  if (!i) { ton.wisch(t, 0.34, s, 6300, 0.8, 0.45); ton.wisch(t, 0.16, k, 5200, 0.5, 0.45); } return 8 * A;
}
