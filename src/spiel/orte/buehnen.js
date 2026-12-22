// Was ein Ort ausser seinem Grundriss an eigenen beweglichen Dingen hat (Kaffeemaschine, Reisecar …).
// welt.js ruft die Bühne des Orts auf: einrichten(welt, kueche, saal), uebernehmen(welt, z), schritt(welt, dt, z, t), ereignis(welt, m).
import { AUSFAHRT } from './ausfahrt/buehne.js';
import { MENSA } from './mensa/buehne.js';
import { CHILBI } from './chilbi/buehne.js';
import { HOCHZEIT } from './hochzeit/buehne.js';

export const BUEHNEN = { ausfahrt: AUSFAHRT, mensa: MENSA, chilbi: CHILBI, hochzeit: HOCHZEIT };
