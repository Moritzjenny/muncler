// Fertige Teller für die Prüfungen und Bilder: jedes Gericht einmal richtig angerichtet
import '../../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper, zerteilen } from '../../src/gemeinsam/form.js';
import { rezept } from '../../src/gemeinsam/wuensche.js';

let nr = 9e6;
/** Eine Zutat in n gleich breiten Scheiben, gar und so braun */
export function scheiben(zutat, n = 1, braun = 0.8, v = 0) {
  const ganz = neuesStueck(nr++, zutat, v), g = koerper(ganz), a = g.min[0], b = g.max[0]; let l = [ganz]; for (let i = 1; i < n; i++) l = l.flatMap((t) => zerteilen(t, [1, 0, 0], a + ((b - a) * i) / n) || [t]);
  return l.map((t, i) => ({ ...t, i: nr++, k: 1, b: Array(6).fill(braun), p: [0.09 * Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.3), 0.03 + 0.025 * Math.floor(i / 6), 0.09 * Math.sin(i * 2.4) * (0.4 + (i % 3) * 0.3)] }));
}
/** Der Teller zu einem Gericht, mit reichlich Sauce oder ohne */
export const teller = (gericht, { braun = 0.8, sauce = true } = {}) => ({ art: 'teller', teile: rezept({ gericht }).teile.flatMap((t) => scheiben(t.z, Math.max(t.stuecke || 0, t.mind || 0) || 1, braun)), sauce: sauce ? Array.from({ length: 24 }, (_, i) => [Math.round(Math.cos(i * 2.4) * i * 4), 40, Math.round(Math.sin(i * 2.4) * i * 4), 26]) : [], gruen: [], salz: 10, fertig: true });
