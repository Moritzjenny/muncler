// Licht der beiden Räume. Werte sind nach Augenmass auf die Konzeptbilder abgestimmt.
import { STATIONEN as S } from '../src/gemeinsam/grundriss.js';
const WARM = [1.0, 0.74, 0.44], KERZE = [1.0, 0.62, 0.3];
// Orte, von denen aus das Spiel auf den Raum schaut (auch ganz nah bei den Minispielen)
const nah = (raum) => Object.values(S).filter((s) => s.raum === raum).flatMap((s) => [[s.x, s.h + 1.3, s.z + 0.95], [s.x - 0.5, s.h + 1.1, s.z + 0.9], [s.x + 0.5, s.h + 1.1, s.z + 0.9]]);
const weit = (y, z) => [-3.4, -1.7, 0, 1.7, 3.4].flatMap((x) => [[x, y, z], [x, y - 1.6, z - 1.2]]);

export const LICHT = {
  kueche: {
    auge: [0, 5.2, 8.6], kameras: [...weit(5.6, 8.8), ...nah('k')], belichtung: 1.0, fein: 0.07,
    grund: [0.3, 0.235, 0.18],                                  // indirektes Licht, das schon im Raum hängt
    himmel: (x, y, z, aus) => {                                 // offene Decke und Vorderseite: grosses weiches Studiolicht
      const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.42 + 0.5 * oben + 0.35 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.75 : 0);
      aus[0] = k * 1.0; aus[1] = k * 0.83; aus[2] = k * 0.66;
    },
    lampen: [
      { ort: [-2.5, 2.72, -0.9], radius: 0.16, farbe: WARM, staerke: 3.2, frei: 0.2 },
      { ort: [1.75, 2.72, -0.9], radius: 0.16, farbe: WARM, staerke: 3.2, frei: 0.2 },
      { ort: [-0.4, 1.8, -2.75], radius: 0.3, farbe: WARM, staerke: 0.75, frei: 0.1 },       // Licht unter der Haube
      { ort: [5.6, 1.7, 1.1], radius: 0.3, farbe: KERZE, staerke: 0.9, frei: 0.2 },           // warmer Schein aus dem Saal
    ],
  },
  saal: {
    auge: [0, 5.4, 9.3], kameras: [...weit(5.8, 9.9), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 4.2], [0, 2.4, 6.2]], belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.2, 0.125, 0.08],
    himmel: (x, y, z, aus) => { const k = 0.2 + 0.4 * Math.max(0, y) + 0.34 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.76; aus[2] = k * 0.56; },
    lampen: [
      ...[-2.5, 2.5].map((x) => ({ ort: [x, 2.5, -1.2], radius: 0.4, farbe: WARM, staerke: 4.2, frei: 0.75 })),
      ...['tisch1', 'tisch2', 'tisch3', 'tisch4'].map((t) => ({ ort: [S[t].x - 0.36, S[t].h + 0.22, S[t].z + 0.2], radius: 0.05, farbe: KERZE, staerke: 0.13, frei: 0.14, weich: 0.02 })),
      ...[[-1.15, 1.95, -3.38], [1.15, 1.95, -3.38], [-3, 2.05, -3.38], [4.75, 2.05, -3.38], [5.4, 2, -2.2], [5.4, 2, 0.65], [5.4, 2, 3.2], [2.8, 1.15, -3.2], [3.4, 1.15, -3.2]].map((o) => ({ ort: o, radius: 0.12, farbe: KERZE, staerke: 0.32, frei: 0.2, weich: 0.05 })),
      { ort: [0, 1.9, -4.5], radius: 0.25, farbe: WARM, staerke: 1.1, frei: 0.3 },                  // Lampe im Windfang
      { ort: [0.4, 1.7, 4.7], radius: 0.5, farbe: [1, 0.86, 0.66], staerke: 2.4, frei: 0.5 },       // heller Schein aus der Küche
    ],
  },
};
