// Die Orte der Laufbahn (Version 16): Die Muncler AG fängt an einer Raststätte an und arbeitet sich bis ins Fünfsternhaus hoch.
// Die Reihenfolge ist fest. Plan mit Geschichte, Abläufen und Kniffen: docs/ORTE.md. Bilder: docs/bilder/orte/.
// Je Ort eine Datei mit dem, was dort gilt. Die Figuren der Gäste baut der zweite Agent in src/spiel/orte/<id>/figuren.js.
import { AUSFAHRT } from './ausfahrt.js';
import { CHILBI } from './chilbi.js';
import { MENSA } from './mensa.js';
import { OCHSEN } from './ochsen.js';
import { HUETTE } from './huette.js';
import { HOCHZEIT } from './hochzeit.js';
import { ZUG } from './zug.js';
import { CUISINE } from './cuisine.js';

/** Die Laufbahn von unten nach oben */
export const LEITER = [AUSFAHRT, CHILBI, MENSA, OCHSEN, HUETTE, HOCHZEIT, ZUG, CUISINE];
export const ORTE = Object.fromEntries(LEITER.map((o) => [o.id, o]));
/** Hier endet die Laufbahn, und hier spielt alles, was keinen Ort nennt */
export const FINALE = 'cuisine';
export const ort = (id) => ORTE[id] || ORTE[FINALE];
/** Wer an einem Ort als Gast kommen kann: die eigenen und die, die von anderen Orten herüberkommen (dazu) */
export const gaesteVon = (id) => { const o = ort(id), alle = LEITER.flatMap((x) => x.gaeste); return o.gaeste.concat((o.dazu || []).map((f) => alle.find((g) => g.figur === f)).filter(Boolean)); };

/**
 * Der n-te Abend der Laufbahn (ab 1): an welchem Ort, der wievielte dort, und ob danach weitergezogen wird.
 * nurGebaut: Orte auslassen, die es im Spiel noch nicht gibt. So bleibt die Laufbahn spielbar, während Ort um Ort dazukommt.
 */
export function stufe(n, nurGebaut = false) {
  let rest = Math.max(1, Math.floor(n));
  for (const o of LEITER) { if (nurGebaut && !o.gebaut) continue; if (rest <= o.abende) return { ort: o.id, abend: rest, von: o.abende, letzter: rest === o.abende }; rest -= o.abende; }
  return { ort: FINALE, abend: rest, von: Infinity, letzter: false };
}
