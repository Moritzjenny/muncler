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

export const BUEHNEN = { ausfahrt: AUSFAHRT, mensa: MENSA, chilbi: CHILBI, ochsen: OCHSEN, huette: HUETTE, hochzeit: HOCHZEIT };
BUEHNEN.zug = ZUG; BUEHNEN.lager = LAGER;
