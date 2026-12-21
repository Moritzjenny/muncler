import { FIGUREN as ausfahrt } from './ausfahrt/figuren.js';
import { FIGUREN as chilbi } from './chilbi/figuren.js';
import { FIGUREN as mensa } from './mensa/figuren.js';
import { FIGUREN as ochsen } from './ochsen/figuren.js';
import { FIGUREN as huette } from './huette/figuren.js';
import { FIGUREN as hochzeit } from './hochzeit/figuren.js';
import { FIGUREN as zug } from './zug/figuren.js';

// Nur Baupläne. Geometrie entsteht erst beim ersten Auftritt.
export const MODELLE = { ausfahrt, chilbi, mensa, ochsen, huette, hochzeit, zug };
export const ORTSFIGUREN = Object.assign({}, ...Object.values(MODELLE));
