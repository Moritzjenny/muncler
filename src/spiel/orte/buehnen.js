// Was ein Ort ausser seinem Grundriss an eigenen beweglichen Dingen hat (Kaffeemaschine, Reisecar …).
// welt.js ruft die Bühne des Orts auf: einrichten(welt, kueche, saal), uebernehmen(welt, z), schritt(welt, dt, z, t), ereignis(welt, m, stand).
import { AUSFAHRT } from './ausfahrt/buehne.js';
import { MENSA } from './mensa/buehne.js';
import { CHILBI } from './chilbi/buehne.js';
import { OCHSEN } from './ochsen/buehne.js';
import { HUETTE } from './huette/buehne.js';
import { HOCHZEIT } from './hochzeit/buehne.js';
import { ZUG } from './zug/buehne.js';
import { LAGER } from './lager/buehne.js';
import { kulisse } from '../../gemeinsam/orte/index.js';
import { PROBENBUEHNEN } from '../proben/index.js';

export const BUEHNEN = { ausfahrt: AUSFAHRT, mensa: MENSA, chilbi: CHILBI, ochsen: OCHSEN, huette: HUETTE, hochzeit: HOCHZEIT };
BUEHNEN.zug = ZUG; BUEHNEN.lager = LAGER;
/** Die Bühne eines Orts. Ein Versuch (gemeinsam/proben/) spielt auf der Bühne seines Orts und bringt dazu eine eigene mit (proben/): Zuerst kommt der Ort dran, dann der Versuch */
export function buehneVon(id) {
  const a = BUEHNEN[kulisse(id)] || null, b = PROBENBUEHNEN[id]; if (!b) return a; if (!a) return b;
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, typeof (b[k] ?? a[k]) !== 'function' ? b[k] ?? a[k] : (...x) => { a[k]?.(...x); return b[k]?.(...x); }]));
}
