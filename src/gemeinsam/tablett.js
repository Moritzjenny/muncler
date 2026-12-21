// Das Tablett der Mensa: drei Fächer, ein niedriger Rand. Auf ihm liegt das Essen so, wie es von der Kelle gefallen ist.
// Masse in Metern im Bild des Tabletts: x nach rechts, z zu der Seite hin, an der geschöpft wird. Der Boden der Fächer ist y = 0.
// Regeln (was liegt im falschen Fach?), Physik (Rand und Stege) und Bild rechnen mit denselben Zahlen.
export const TABLETT = { b: 0.3, t: 0.22, innenB: 0.28, innenT: 0.2, rand: 0.024, steg: 0.016, stegX: 0.02, dick: 0.012 };      // b, t: halbe Breite und Tiefe aussen; rand, steg: so hoch stehen sie über dem Boden der Fächer
// Stapeln auf dem höchsten Rand. Dieselbe Höhe gilt in Regal, Hand, Spüle und auf der Rollenbahn.
export const STAPELHOEHE = TABLETT.dick + TABLETT.rand;
/** Die Einsatzschale aus Blech (nur fürs Bild): halbe Breite und Tiefe innen, Höhe, und wie weit der Rand übersteht. Sie hängt an ihrem Rand */
export const SCHALE = { b: 0.18, t: 0.23, h: 0.15, rand: 0.016, einzug: 0.021, blech: 0.003 };
/** Die Fächer: das grosse links, rechts ein hinteres und ein vorderes. [x0, z0, x1, z1] */
export const FAECHER = [[-TABLETT.innenB, -TABLETT.innenT, TABLETT.stegX, TABLETT.innenT], [TABLETT.stegX, -TABLETT.innenT, TABLETT.innenB, 0], [TABLETT.stegX, 0, TABLETT.innenB, TABLETT.innenT]];
/** In welchem Fach liegt dieser Punkt? 0 bis 2, oder -1: auf dem Rand oder daneben */
export const fachVon = (x, z) => (Math.abs(x) > TABLETT.innenB + 0.012 || Math.abs(z) > TABLETT.innenT + 0.012 ? -1 : x < TABLETT.stegX ? 0 : z < 0 ? 1 : 2);
/** Die Mitte eines Fachs: [x, z] */
export const fachMitte = (i) => [(FAECHER[i][0] + FAECHER[i][2]) / 2, (FAECHER[i][1] + FAECHER[i][3]) / 2];
/**
 * Was liegt durcheinander? Je Fach gilt die Sorte, von der am meisten daliegt; alles andere darin liegt im falschen Fach.
 * teile: [{ z, p }] → [{ z, n, bei }]: n Stücke dieser Zutat liegen bei der Zutat «bei»
 */
export function durcheinander(teile) {
  const f = [{}, {}, {}], aus = [];
  for (const t of teile) { const i = fachVon(t.p[0], t.p[2]); if (i >= 0) f[i][t.z] = (f[i][t.z] || 0) + 1; }
  for (const d of f) { const l = Object.entries(d).sort((a, b) => b[1] - a[1]); for (const [z, n] of l.slice(1)) aus.push({ z, n, bei: l[0][0] }); }
  return aus;
}
