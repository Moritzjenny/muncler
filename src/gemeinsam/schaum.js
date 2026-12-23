// Der Schaumberg auf einem Teller (loescher.js): wenige feste Kugeln, die mit teller.schaum (0 bis 1) wachsen und schrumpfen. Der Blick des Gasts (sicht.js) rechnet mit genau denselben Kugeln,
// die das Bild zeigt (loescherbild.js): Was zugedeckt aussieht, ist es auch. In der Mitte fängt es an, zum Rand hin kommt es zuletzt, und dort schaut auch zuerst wieder etwas heraus.
// Je Kugel: Mitte (x, Höhe, z) und voller Radius in Metern, im Mass des Tellers (Halbmesser 0.27), und ab wie viel Schaum es sie gibt
export const KUGELN = [
  [0.0, 0.055, -0.01, 0.11, 0], [0.078, 0.046, 0.05, 0.084, 0.1], [-0.084, 0.046, 0.034, 0.086, 0.14], [0.03, 0.05, -0.096, 0.084, 0.2], [-0.05, 0.09, -0.05, 0.076, 0.28], [0.014, 0.122, 0.016, 0.078, 0.34],
  [0.162, 0.03, 0.029, 0.076, 0.42], [0.106, 0.032, 0.126, 0.074, 0.46], [-0.164, 0.03, 0.022, 0.078, 0.48], [-0.006, 0.034, 0.164, 0.078, 0.5], [0.146, 0.03, -0.078, 0.074, 0.52], [-0.112, 0.03, 0.12, 0.074, 0.54],
  [-0.139, 0.032, -0.087, 0.076, 0.56], [0.062, 0.032, -0.154, 0.074, 0.58], [-0.052, 0.034, -0.158, 0.078, 0.6], [-0.018, 0.15, -0.02, 0.05, 0.62],
];
const jetzt = new Float64Array(KUGELN.length * 4); let fuer = -1;
/** Die Kugeln bei so viel Schaum, hintereinander: x, y, z, Radius (0: gibt es noch nicht). Es ist immer dasselbe Feld: gleich brauchen, nicht aufheben */
export function schaumKugeln(s) {
  if (s !== fuer) { fuer = s; KUGELN.forEach(([x, y, z, r, ab], i) => { const u = s <= ab ? 0 : Math.min(1, (s - ab) / (1 - ab) + 0.02), g = u ? r * Math.sqrt(u * (2 - u)) : 0; jetzt[i * 4] = x; jetzt[i * 4 + 1] = Math.min(y, g * 0.5 + y * 0.5); jetzt[i * 4 + 2] = z; jetzt[i * 4 + 3] = g; }); }      // was erst wächst, sitzt tiefer: Es quillt hervor und schwebt nicht
  return jetzt;
}
