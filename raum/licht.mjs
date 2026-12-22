// Licht der Räume. Werte sind nach Augenmass auf die Konzeptbilder abgestimmt.
import { STATIONEN as S, RAUM, HINDERNISSE, PLAN, amOrt } from '../src/gemeinsam/grundriss.js';
import '../src/gemeinsam/orte/index.js';      // trägt die Grundrisse aller Orte ein
const ABENDROT = [1.0, 0.68, 0.42];
/** Speisewagen: Abendhimmel. Hell und golden steht die Sonne tief links (−x), sonst kommt warmes Restlicht von oben */
const ZUG_HIMMEL = (x, y, z, aus) => { const oben = Math.max(0, y), sonne = x < -0.3 && y > 0.02 && y < 0.5 ? 1.3 * Math.min(1, (-x - 0.3) * 3) : 0, k = 0.24 + 0.34 * oben + 0.22 * Math.max(0, z); aus[0] = k + sonne; aus[1] = k * 0.8 + sonne * 0.62; aus[2] = k * 0.64 + sonne * 0.3; };
const WARM = [1.0, 0.74, 0.44], KERZE = [1.0, 0.62, 0.3], NEON = [1.0, 0.9, 0.7], REGEN = [0.68, 0.82, 0.98], MITTAG = [1.0, 0.95, 0.8], WEISS = [1.0, 0.96, 0.86], ABEND = [1.0, 0.87, 0.62];
/** Jeder Raum, der gebacken wird: an welchem Ort er steht, in welcher Datei er gebaut wird und wie die Funktion dort heisst */
export const RAEUME = { kueche: { ort: 'cuisine', datei: 'kueche', baut: 'kueche' }, saal: { ort: 'cuisine', datei: 'saal', baut: 'saal' }, 'ausfahrt-kueche': { ort: 'ausfahrt', datei: 'ausfahrt', baut: 'kueche' }, 'ausfahrt-saal': { ort: 'ausfahrt', datei: 'ausfahrt', baut: 'saal' },
  'mensa-kueche': { ort: 'mensa', datei: 'mensa', baut: 'kueche' }, 'mensa-saal': { ort: 'mensa', datei: 'mensa', baut: 'saal' },
  'chilbi-kueche': { ort: 'chilbi', datei: 'chilbi', baut: 'kueche', genau: true }, 'chilbi-saal': { ort: 'chilbi', datei: 'chilbi', baut: 'saal', genau: true },
  'ochsen-kueche': { ort: 'ochsen', datei: 'ochsen', baut: 'kueche' }, 'ochsen-saal': { ort: 'ochsen', datei: 'ochsen', baut: 'saal' },
  'huette-kueche': { ort: 'huette', datei: 'huette', baut: 'kueche', genau: true }, 'huette-saal': { ort: 'huette', datei: 'huette', baut: 'saal', genau: true },
  'hochzeit-kueche': { ort: 'hochzeit', datei: 'hochzeit', baut: 'kueche', genau: true }, 'hochzeit-saal': { ort: 'hochzeit', datei: 'hochzeit', baut: 'saal', genau: true },
  'zug-kueche': { ort: 'zug', datei: 'zug', baut: 'kueche' }, 'zug-saal': { ort: 'zug', datei: 'zug', baut: 'saal' },
  'lager-kueche': { ort: 'lager', datei: 'lager', baut: 'kueche' } };
// Orte, von denen aus das Spiel auf den Raum schaut (auch ganz nah bei den Minispielen)
const nah = (raum) => Object.values(S).filter((s) => s.raum === raum).flatMap((s) => [[s.x, s.h + 1.3, s.z + 0.95], [s.x - 0.5, s.h + 1.1, s.z + 0.9], [s.x + 0.5, s.h + 1.1, s.z + 0.9]]);
const weit = (y, z) => [-3.4, -1.7, 0, 1.7, 3.4].flatMap((x) => [[x, y, z], [x, y - 1.6, z - 1.2]]);
// Dieselben Kameras für einen Ort, an dem der Blick von oben näher heranfährt (KAMERA im Plan): breites Bild, schmales Bild, Handy im Hochformat. bis: so weit fährt die Kamera zur Seite mit
const heran = (saal, m, bis, vor = 0.5) => [-1, -0.5, 0, 0.5, 1].flatMap((f) => { const x = f * bis, v = saal ? vor : 0, n = [0.6, (saal ? -0.4 : -0.6) + v], zu = (p, q = n) => [x, q[0] + (p[0] - q[0]) * m, q[1] + (p[1] - q[1]) * m]; return [zu([5.3, (saal ? 8.8 : 8) + v]), zu([4.49, (saal ? 8.8 : 8) * 0.8 + v]), zu([9.9, saal ? 8.6 : 8], [0.1, saal ? -0.1 : -0.3])]; });
// Ich-Sicht: Augen überall, wo man stehen (1,4 m) oder liegen (0,45 m) kann. Was nur von dort zu sehen ist, wird im Blick von oben nicht gezeichnet
const ich = (raum, schritt = 0.9) => {
  const w = RAUM[raum], h = HINDERNISSE[raum], aus = [];
  for (let x = w.x0 + 0.32; x < w.x1 - 0.3; x += schritt) for (let z = w.z0 + 0.32; z < w.z1 - 0.3; z += schritt) {
    if (h.eckig.some(([a, c, e, g]) => x > a - 0.15 && x < e + 0.15 && z > c - 0.15 && z < g + 0.15) || h.rund.some(([a, c, r]) => Math.hypot(x - a, z - c) < r + 0.12)) continue;
    aus.push([x, 1.4, z], [x, 0.45, z]);
  }
  return aus;
};

// Minispiele in der Ich-Sicht: Die Kamera schaut von der Seite, an der man steht, steil auf die Station. Was nur sie sieht (der Boden eines Beckens
// gleich hinter dem Rand), muss auch gebacken sein. Zwei Augen je Seite, an der man stehen kann: nah und steil, weiter weg und höher (schmale Bildschirme)
const seiten = (raum) => {
  const w = RAUM[raum], h = HINDERNISSE[raum], frei = (x, z) => x > w.x0 + 0.2 && x < w.x1 - 0.2 && z > w.z0 + 0.2 && z < w.z1 - 0.2 && !h.eckig.some(([a, c, e, g]) => x > a && x < e && z > c && z < g);
  return Object.values(S).filter((s) => s.raum === raum).flatMap((s) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, z]) => frei(s.x + x * 0.85, s.z + z * 0.85)).flatMap(([x, z]) => [[s.x + x * 0.55, s.h + 0.78, s.z + z * 0.55], [s.x + x * 0.75, s.h + 1.1, s.z + z * 0.75]]));
};
const augen = (raum, schritt) => [...ich(raum, schritt), ...seiten(raum)];
// Lagerhalle: Die Spielkamera steht fest und rückt nur so weit weg, bis die ganze Breite ins Bild passt (kameraZiel in src/spiel/welt.js). Von breit bis Handy im Hochformat
const halle = [2.2, 1.78, 1.45, 1.15, 0.95, 0.72, 0.46].flatMap((breit) => { const hoch = Math.max(0, Math.min(1, (0.95 - breit) / 0.4)), a = 0.7 + hoch * 0.2, d = Math.max(9.6, 1.55 + (5.2 - hoch * 1.1) / (0.364 * breit)); return (hoch ? [-hoch, 0, hoch] : [0]).map((x) => [x, 1.1 + Math.sin(a) * d, Math.cos(a) * d]); });

const LICHT = {
  kueche: () => ({
    auge: [0, 5.2, 8.6], kameras: [...weit(5.6, 8.8), ...nah('k')], ich: augen('k'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.07,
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
  }),
  saal: () => ({
    auge: [0, 5.4, 9.3], kameras: [...weit(5.8, 9.9), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 4.2], [0, 2.4, 6.2]], ich: augen('s'), belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.2, 0.125, 0.08],
    himmel: (x, y, z, aus) => { const k = 0.2 + 0.4 * Math.max(0, y) + 0.34 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.76; aus[2] = k * 0.56; },
    lampen: [
      ...[-2.5, 2.5].map((x) => ({ ort: [x, 2.5, -1.2], radius: 0.4, farbe: WARM, staerke: 4.2, frei: 0.75 })),
      ...['tisch1', 'tisch2', 'tisch3', 'tisch4'].map((t) => ({ ort: [S[t].x - 0.36, S[t].h + 0.22, S[t].z + 0.2], radius: 0.05, farbe: KERZE, staerke: 0.13, frei: 0.14, weich: 0.02 })),
      ...[[-1.15, 1.95, -3.38], [1.15, 1.95, -3.38], [-3, 2.05, -3.38], [4.75, 2.05, -3.38], [5.4, 2, -2.2], [5.4, 2, 0.65], [5.4, 2, 3.2], [2.8, 1.15, -3.2], [3.4, 1.15, -3.2]].map((o) => ({ ort: o, radius: 0.12, farbe: KERZE, staerke: 0.32, frei: 0.2, weich: 0.05 })),
      { ort: [0, 1.9, -4.5], radius: 0.25, farbe: WARM, staerke: 1.1, frei: 0.3 },                  // Lampe im Windfang
      { ort: [0.4, 1.7, 4.7], radius: 0.5, farbe: [1, 0.86, 0.66], staerke: 2.4, frei: 0.5 },       // heller Schein aus der Küche
    ],
  }),
  // Raststätte: Leuchtstoffröhren, dazu graues Regenlicht vom Parkplatz. Hinter der Durchreiche steht je ein Stück des anderen Raums (7,05 m daneben), mit dessen Lampen
  'ausfahrt-kueche': () => ({
    auge: [0, 4.7, 7.4], kameras: [...weit(5.6, 8.8), ...weit(4.8, 7.2), ...nah('k')], ich: augen('k'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.07,
    grund: [0.3, 0.26, 0.21],
    himmel: (x, y, z, aus) => { const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.3 + 0.38 * oben + 0.3 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.6 : 0); aus[0] = k; aus[1] = k * 0.87; aus[2] = k * 0.71; },
    lampen: [
      ...[[-2.0, -2.3, 3.0], [1.2, -2.3, 3.0], [-0.2, 1.4, 2.6]].map(([x, z, st]) => ({ ort: [x, 2.6, z], radius: 0.3, farbe: NEON, staerke: st, frei: 0.25 })),
      { ort: [-0.1, 1.82, -2.62], radius: 0.25, farbe: WARM, staerke: 0.7, frei: 0.12 },                 // Licht unter dem Abzug
      ...[5.05, 8.85].map((x) => ({ ort: [x, 2.6, -0.6], radius: 0.4, farbe: NEON, staerke: 3.2, frei: 0.3 })),      // Gästebereich
      { ort: [6.2, 1.7, -4.6], radius: 0.9, farbe: REGEN, staerke: 2.2, frei: 0.4 },
    ],
  }),
  'ausfahrt-saal': () => ({
    auge: [0, 4.9, 8.0], kameras: [...weit(5.8, 9.9), ...weit(5.0, 8.0), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 3.6], [0, 2.4, 5.6]], ich: augen('s'), belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.25, 0.225, 0.2],
    himmel: (x, y, z, aus) => { const k = 0.21 + 0.34 * Math.max(0, y) + 0.3 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.87; aus[2] = k * 0.72; },
    lampen: [
      ...[-2.0, 1.8].map((x) => ({ ort: [x, 2.6, -0.6], radius: 0.4, farbe: NEON, staerke: 3.7, frei: 0.3 })),
      { ort: [-0.8, 1.7, -4.7], radius: 1.0, farbe: REGEN, staerke: 3.2, frei: 0.4 },                    // graues Morgenlicht durchs Fenster
      { ort: [3.3, 1.6, -4.4], radius: 0.6, farbe: REGEN, staerke: 1.6, frei: 0.4 },                     // und durch die Tür
      ...[[-9.05, -2.3], [-5.85, -2.3], [-7.25, 1.4]].map(([x, z]) => ({ ort: [x, 2.6, z], radius: 0.3, farbe: NEON, staerke: 2.5, frei: 0.25 })),      // Küche
    ],
  }),
  // Mensa: kurz vor zwölf, die Sonne steht hoch über dem Pausenhof und scheint durch die Fensterbänder. Dazu runde Deckenlampen. Nebenan (8,4 m) der andere Raum
  'mensa-kueche': () => ({
    auge: [0, 4.7, 7.4], kameras: [...weit(5.6, 8.8), ...weit(4.8, 7.2), ...nah('k')], ich: augen('k'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.07,
    grund: [0.3, 0.3, 0.26],
    himmel: (x, y, z, aus) => { const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.46 + 0.5 * oben + 0.36 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.6 : 0); aus[0] = k; aus[1] = k * 0.96; aus[2] = k * 0.84; },
    lampen: [
      ...[[-2.2, -0.9], [0.9, -0.9], [-2.2, 1.5], [0.9, 1.5]].map(([x, z]) => ({ ort: [x, 2.85, z], radius: 0.3, farbe: WEISS, staerke: 1.9, frei: 0.25 })),
      ...[-1.8, 1.2].map((x) => ({ ort: [x, 3.2, -4.6], radius: 1.0, farbe: MITTAG, staerke: 3.4, frei: 0.4 })),      // Sonne durchs Fensterband
      ...[[6.5, -1.2], [10.0, 1.3]].map(([x, z]) => ({ ort: [x, 2.85, z], radius: 0.34, farbe: WEISS, staerke: 2.4, frei: 0.3 })),      // Gästebereich
      { ort: [8.6, 2.2, -4.9], radius: 1.1, farbe: MITTAG, staerke: 3.0, frei: 0.4 },
    ],
  }),
  'mensa-saal': () => ({
    auge: [0, 4.9, 8.0], kameras: [...weit(5.8, 9.9), ...weit(5.0, 8.0), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 3.6], [0, 2.4, 5.6]], ich: augen('s'), belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.27, 0.27, 0.23],
    himmel: (x, y, z, aus) => { const k = 0.34 + 0.45 * Math.max(0, y) + 0.36 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.96; aus[2] = k * 0.84; },
    lampen: [
      ...[[-1.9, -1.2], [1.6, -1.2], [-1.9, 1.3], [1.6, 1.3]].map(([x, z]) => ({ ort: [x, 2.85, z], radius: 0.34, farbe: WEISS, staerke: 1.9, frei: 0.3 })),
      ...[-1.4, 1.8].map((x) => ({ ort: [x, 2.0, -4.9], radius: 1.1, farbe: MITTAG, staerke: 3.6, frei: 0.4 })),      // Sonne durch die grossen Fenster
      { ort: [6.2, 1.6, -1.7], radius: 0.8, farbe: MITTAG, staerke: 2.0, frei: 0.4 },                                   // und durch die Tür zum Pausenhof
      ...[[-10.6, -0.9], [-7.5, -0.9], [-10.6, 1.5], [-7.5, 1.5]].map(([x, z]) => ({ ort: [x, 2.85, z], radius: 0.3, farbe: WEISS, staerke: 1.6, frei: 0.25 })),      // Küche
    ],
  }),
  // Chilbi: blaue Stunde. Vom Himmel kommt nur noch kühles Restlicht, warm sind die Kugellampen im Wagen, die Lichterketten, die Laternen und die Bühne.
  // Der Festplatz liegt 3,14 m hinter der Klappe (in z): Seine Lampen stehen in der Küche um so viel weiter hinten, die des Wagens draussen um so viel weiter vorne
  'chilbi-kueche': () => ({
    auge: [0, 3.4, 4.6], kameras: [...heran(false, 0.6, 2.6), ...nah('k')], ich: augen('k', 0.7), deckeOhneLampen: true, belichtung: 1.0, fein: 0.1, leuchtAnteil: 0.4,
    grund: [0.17, 0.165, 0.2],
    himmel: CHILBI_HIMMEL,
    lampen: [
      ...[-1.3, 1.1].map((x) => ({ ort: [x, 2.42, 0.1], radius: 0.3, farbe: [1.0, 0.8, 0.57], staerke: 2.1, frei: 0.25 })),                // Licht unter dem Dach
      { ort: [0.2, 2.5, 3.9], radius: 0.5, farbe: WARM, staerke: 3.4, frei: 0.3 },                                                          // eine Laterne auf der Strasse: Sie bescheint die Aussenhaut, die man von oben sieht
      ...[[-2.2, 1.78, -0.62], [1.32, 1.78, -0.62], [-1.98, 1.48, 0.78], [1.98, 1.52, 0.62]].map((ort) => ({ ort, radius: 0.16, farbe: WARM, staerke: 0.8, frei: 0.5, weich: 0.3 })),      // Kugellampen: Ihr Licht kommt ein Stück vor der Wand her. Streift es die Wand, wirft jeder Rahmen einen langen, fleckigen Schatten
      { ort: [-2.08, 0.95, 0.3], radius: 0.12, farbe: KERZE, staerke: 0.45, frei: 0.1 },                                                    // die Glut unter dem Rost
      ...chilbiPlatz(-3.14),
    ],
  }),
  'chilbi-saal': () => ({
    auge: [0, 4.8, 8.4], kameras: [...heran(true, 0.9, 5.6, -0.25), ...heran(true, 0.9, 5.6, 0.2), ...nah('s'), [0, 1.6, 3.6]], ich: augen('s'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.1, leuchtAnteil: 0.4,
    grund: [0.135, 0.145, 0.21],
    himmel: CHILBI_HIMMEL,
    lampen: [
      ...chilbiPlatz(0),
      ...[-1.3, 1.1].map((x) => ({ ort: [x, 2.42, 3.24], radius: 0.3, farbe: [1.0, 0.82, 0.58], staerke: 2.7, frei: 0.25 })),                             // im Wagen
    ],
  }),
  // Goldener Ochsen: später Nachmittag. Grüne Hängelampen über Insel und Tischen, goldenes Licht durch die Fenster und die offene Tür, das Feuer im Kachelofen, Kerzen.
  // Die Lampen hängen mitten im Raum und leuchten knapp unter ihrem Schirm: Keine streift eine Wand
  'ochsen-kueche': () => ({
    auge: [0, 4.7, 7.4], kameras: [...weit(5.6, 8.8), ...weit(4.8, 7.2), ...nah('k')], ich: augen('k'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.07,
    grund: [0.3, 0.245, 0.185],
    himmel: (x, y, z, aus) => { const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.42 + 0.5 * oben + 0.35 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.7 : 0); aus[0] = k; aus[1] = k * 0.84; aus[2] = k * 0.66; },
    lampen: [
      ...[[-1.9, -0.9], [0, 0.75], [1.9, -0.9]].map(([x, z]) => ({ ort: [x, 1.86, z], radius: 0.16, farbe: WARM, staerke: 2.6, frei: 0.25 })),
      { ort: [-1.98, 1.58, -2.5], radius: 0.3, farbe: WARM, staerke: 0.7, frei: 0.12 },                    // Licht unter der Kupferhaube
      { ort: [4.9, 1.45, 0.9], radius: 0.3, farbe: KERZE, staerke: 0.9, frei: 0.2 },                       // warmer Schein aus der Stube, durch die Durchreiche
      { ort: [2.55, 1.5, -3.9], radius: 0.3, farbe: KERZE, staerke: 0.8, frei: 0.2 },                      // und durch die Schwingtür
    ],
  }),
  'ochsen-saal': () => ({
    auge: [0, 4.9, 8.0], kameras: [...weit(5.8, 9.9), ...weit(5.0, 8.0), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 3.6], [0, 2.4, 5.6]], ich: augen('s'), belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.25, 0.18, 0.12],
    himmel: (x, y, z, aus) => { const k = 0.26 + 0.42 * Math.max(0, y) + 0.35 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.8; aus[2] = k * 0.6; },
    lampen: [
      ...[[-2.15, -1.75], [-1.5, 1.0], [1.3, -1.0], [2.6, 1.2]].map(([x, z]) => ({ ort: [x, 1.9, z], radius: 0.18, farbe: WARM, staerke: 2.7, frei: 0.3 })),
      ...['tisch1', 'tisch2', 'tisch3', 'tisch4'].map((t) => ({ ort: [S[t].x - 0.34, S[t].h + 0.25, S[t].z + 0.24], radius: 0.04, farbe: KERZE, staerke: 0.12, frei: 0.12, weich: 0.02 })),
      { ort: [3.5, 0.65, 1.35], radius: 0.2, farbe: KERZE, staerke: 0.75, frei: 0.25, weich: 0.1 },         // das Feuer im Kachelofen
      ...[-2.9, -0.9].map((x) => ({ ort: [x, 1.6, -4.3], radius: 0.8, farbe: ABEND, staerke: 2.6, frei: 0.4 })),      // die Abendsonne durch die zwei Fenster hinten
      { ort: [3.0, 1.4, -4.2], radius: 0.6, farbe: ABEND, staerke: 2.0, frei: 0.4 },                       // durch die offene Tür
      { ort: [5.4, 1.6, -1.45], radius: 0.7, farbe: ABEND, staerke: 2.2, frei: 0.4 },                      // durchs Fenster rechts
      { ort: [0.4, 1.7, 4.6], radius: 0.5, farbe: [1, 0.86, 0.66], staerke: 2.0, frei: 0.5 },              // heller Schein aus der Küche
    ],
  }),
  // Berghütte: Wintermittag. Draussen steht die Sonne hoch über dem Tal (eine einzige starke, ferne Lampe von vorne rechts: lange, klare Schatten nach hinten links),
  // der Himmel ist blau und der Schnee wirft sein Licht zurück. In der Küche: zwei Stalllaternen über der Insel, das Feuer im Ofen, Tageslicht durch die Fenster und die Ausgabe.
  // Über der Kulisse der Terrasse liegt in der Küche die dunkle Kappe: Dort hängen die Lampen der «Sonne» darunter. Die Terrasse liegt 7,05 m neben der Küche
  'huette-kueche': () => ({
    auge: [0, 4.7, 7.4], kameras: [...weit(5.6, 8.8), ...weit(4.8, 7.2), ...heran(false, 0.86, 3.2), ...nah('k')], ich: augen('k'), deckeOhneLampen: true, belichtung: 1.0, fein: 0.07,
    grund: [0.31, 0.27, 0.21],
    himmel: (x, y, z, aus) => { const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.42 + 0.5 * oben + 0.35 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.7 : 0); aus[0] = k; aus[1] = k * 0.89; aus[2] = k * 0.74; },
    lampen: [
      ...[-0.85, 0.85].map((x) => ({ ort: [x, 1.6, 0.7], radius: 0.16, farbe: WARM, staerke: 2.7, frei: 0.3 })),      // die zwei Laternen über der Insel
      { ort: [-1.6, 1.9, -1.5], radius: 0.3, farbe: WARM, staerke: 1.5, frei: 0.25 },                                   // und Licht über dem Herd
      { ort: [S.ofen.x, 0.46, -1.72], radius: 0.1, farbe: KERZE, staerke: 0.3, frei: 0.1, weich: 0.1 },                 // ein Hauch Glut vor der Feuertür (das Feuer selbst leuchtet im Spiel)
      ...[-2.0, 0.5, 2.6].map((x) => ({ ort: [x, 1.9, -4.5], radius: 0.8, farbe: MITTAG, staerke: 3.2, frei: 0.4 })),   // Tageslicht durch die Fenster hinten
      ...[4.9, 7.7, 10.5].flatMap((x) => [-1.6, 1.4].map((z) => ({ ort: [x, 2.52, z], radius: 0.5, farbe: MITTAG, staerke: 3.3, frei: 0.3 }))),      // die Terrasse unter der Kappe
      { ort: [8.5, 2.4, -5.6], radius: 0.9, farbe: MITTAG, staerke: 4.0, frei: 0.4 },
    ],
  }),
  'huette-saal': () => ({
    auge: [0, 4.9, 8.0], kameras: [...weit(5.8, 9.9), ...weit(5.0, 8.0), ...heran(true, 0.9, 4.6), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 3.6], [0, 2.4, 5.6]], ich: augen('s'), belichtung: 1.0, fein: 0.075, leuchtAnteil: 0.8,
    grund: [0.33, 0.37, 0.45],
    himmel: (x, y, z, aus) => { const k = 0.5 + 0.5 * Math.max(0, y); aus[0] = k * 0.82; aus[1] = k * 0.93; aus[2] = k * 1.1; },
    lampen: [
      { ort: [9, 12.5, 8.5], radius: 0.6, farbe: [1.0, 0.95, 0.84], staerke: 360, frei: 0.5, weich: 0.5 },             // die Sonne
      ...[[-7.9, 0.7], [-6.2, 0.7]].map(([x, z]) => ({ ort: [x, 1.6, z], radius: 0.16, farbe: WARM, staerke: 2.4, frei: 0.3 })),      // Küche: die Laternen über der Insel
      { ort: [-8.65, 1.9, -1.5], radius: 0.3, farbe: WARM, staerke: 1.4, frei: 0.25 },
    ],
  }),
  // Hochzeit am See: Sommerdämmerung. Von oben kommt noch helles Licht, vom See her flach und golden die Abendsonne; in den Zelten leuchten Lampions.
  // Das Festzelt steht hinter dem Küchenzelt: Was dort leuchtet, steht in der Küche um (0,8; 6,6) weiter links hinten. Die Lampen hängen frei im Raum, keine nahe an einer Zeltwand
  'hochzeit-kueche': () => ({
    auge: [0, 4.97, 7.4], kameras: [...heran(false, 0.93, 3.4), ...weit(5.2, 8.2), ...nah('k')], ich: augen('k'), belichtung: 1.0, fein: 0.105, feinIch: 2, glatt: 0,      // glatt 0: Zeltbahnen stossen überall aneinander. Beim Glätten zöge jede ihre Ränder zu sich, und man sähe die Stösse
    grund: [0.3, 0.24, 0.2],
    himmel: HOCHZEIT_HIMMEL,
    lampen: [
      ...[[-2.6, -1.2], [2.4, -1.2], [0, 1.4]].map(([x, z]) => ({ ort: [x, 2.5, z], radius: 0.3, farbe: WARM, staerke: 2.7, frei: 0.3, weich: 1.5 })),      // Lampions unter dem Zeltdach. weich: Sie hängen dicht unter dem Tuch und sollen kein Loch hineinbrennen
      ...[[-3.82, 2.11, -2.92], [-2.16, 1.95, -2.92], [-4.22, 1.95, -1.42], [4.22, 1.97, -1.75], [4.22, 2.04, -0.08], [4.22, 2.03, 2.12]].map((ort) => ({ ort, radius: 0.13, farbe: WARM, staerke: 0.42, frei: 0.3, weich: 0.24 })),      // die grossen Lampions an den Ketten unter der Traufe (wandlicht in raum/hochzeit.js): ein goldener Schein auf dem Tuch dahinter
      { ort: [0.5, 1.5, -2.35], radius: 0.3, farbe: WARM, staerke: 0.4, frei: 0.1, weich: 0.4 },      // Licht unter der Haube
      { ort: [2.7, 1.7, -4.7], radius: 0.5, farbe: KERZE, staerke: 1.4, frei: 0.3 },                  // warmer Schein aus dem Festzelt
      ...[[-2.3, -7.0], [0.7, -7.0]].map(([x, z]) => ({ ort: [x, 2.6, z], radius: 0.4, farbe: WARM, staerke: 3.0, frei: 0.5 })),      // die Lampions über der Tanzfläche, durch die Schwingtür gesehen
    ],
  }),
  'hochzeit-saal': () => ({
    auge: [0, 5.3, 9.3], kameras: [...weit(5.8, 9.9), ...heran(true, 1, 3.6), ...[-3.4, 0, 3.4].map((x) => [x, 10, 9.3]), ...nah('s'), [0, 1.6, 4.2], [0, 2.4, 6.2]], ich: augen('s'), belichtung: 1.0, fein: 0.11, feinIch: 2.7, leuchtAnteil: 0.8, glatt: 0,
    grund: [0.25, 0.2, 0.18],
    himmel: HOCHZEIT_HIMMEL,
    lampen: [
      ...[[-1.5, -0.4], [1.5, -0.4]].map(([x, z]) => ({ ort: [x, 2.6, z], radius: 0.4, farbe: WARM, staerke: 3.4, frei: 0.5 })),                          // Lampions über der Tanzfläche
      ...[[-4.1, -1.3], [4.0, 1.0], [-0.2, 2.6]].map(([x, z]) => ({ ort: [x, 2.5, z], radius: 0.35, farbe: WARM, staerke: 1.5, frei: 0.4 })),
      ...[-1, 1].flatMap((s) => [[5.42, 1.95, -2.2], [5.42, 2.11, -0.5], [5.42, 2.11, 0.4], [5.42, 1.95, 2.08], [4.95, 2.07, -3.4]].map(([x, y, z]) => ({ ort: [s * x, y, z], radius: 0.13, farbe: WARM, staerke: 0.42, frei: 0.3, weich: 0.24 }))),      // die grossen Lampions an den Ketten unter der Traufe
      ...HINDERNISSE.s.rund.filter((h) => h[2] > 0.8).map(([x, z]) => ({ ort: [x + 0.2, 0.84, z + 0.12], radius: 0.03, farbe: KERZE, staerke: 0.2, frei: 0.08 })),      // Laternen auf den Tischen
      ...[-1.75, 1.75].map((x) => ({ ort: [x, 0.32, -3.71], radius: 0.06, farbe: KERZE, staerke: 0.32, frei: 0.2 })),                                       // Laternen am Rosenbogen
      ...[-0.95, 0.95].map((x) => ({ ort: [x, 1.1, -4.55], radius: 0.06, farbe: KERZE, staerke: 0.4, frei: 0.16 })),                                        // und am Zaun
      { ort: [-4.43, 0.92, 0.59], radius: 0.03, farbe: KERZE, staerke: 0.2, frei: 0.1 },                                                                    // Laterne auf dem Gabentisch
      { ort: [3.5, 1.7, 4.9], radius: 0.5, farbe: [1, 0.86, 0.66], staerke: 2.0, frei: 0.5 },                                                             // heller Schein aus dem Küchenzelt
      ...[[0.8, 8.0], [3.6, 8.6]].map(([x, z]) => ({ ort: [x, 2.4, z], radius: 0.4, farbe: WARM, staerke: 2.6, frei: 0.5, weich: 1.2 })),                  // Lampions im Küchenzelt: Durch die Schwingtür gesehen ist es dort so hell wie im Raum selbst. Sie hängen weit hinten, damit sie im Festzelt kaum wirken
    ],
  }),
  // Speisewagen: Sonnenuntergang. Von links scheint die tiefe Sonne flach durch die Panoramafenster, unter dem Gewölbe hängen warme Lampen über dem Gang, an den Wänden sitzen
  // Glaslampen zwischen den Fenstern, auf jedem Tisch steht eine kleine mit Schirm. Dazwischen, in den Ecken und unter den Tischen, bleibt es dunkel
  'zug-kueche': () => ({
    auge: [0, 4.55, 6.62], kameras: [...heran(false, 0.84, 2.0), ...weit(4.6, 7.0).filter((p) => Math.abs(p[0]) < 2), ...nah('k')], ich: augen('k'), belichtung: 1.0, fein: 0.12, feinIch: 1.6, glatt: 3,
    grund: [0.23, 0.165, 0.125],
    himmel: ZUG_HIMMEL,
    lampen: [
      ...[-2.0, 0.2, 2.4].map((z) => ({ ort: [0, 2.4, z], radius: 0.18, farbe: WARM, staerke: 2.2, frei: 0.3 })),
      ...[-1.7, 0.2, 2.1].map((z) => ({ ort: [-3.6, 1.55, z], radius: 0.7, farbe: ABENDROT, staerke: 1.9, frei: 0.4 })),      // die Abendsonne durch die Fenster links
      ...[-0.75, 1.15].flatMap((z) => [-1, 1].map((s) => ({ ort: [s * 2.1, 1.66, z], radius: 0.07, farbe: KERZE, staerke: 0.34, frei: 0.16, weich: 0.03 }))),      // die Wandlampen
      { ort: [1.95, 1.95, -1.7], radius: 0.2, farbe: WARM, staerke: 0.5, frei: 0.1 },                                         // Licht unter der Haube
      { ort: [0, 1.5, -4.2], radius: 0.4, farbe: KERZE, staerke: 1.0, frei: 0.25 },                                           // warmer Schein aus dem Speiseraum, durch Tür und Durchreiche
    ],
  }),
  'zug-saal': () => ({
    auge: [0, 4.64, 8.01], kameras: [...heran(true, 0.86, 2.0), ...weit(4.8, 7.6).filter((p) => Math.abs(p[0]) < 2), ...nah('s'), [0, 1.6, 3.0], [0, 2.3, 5.2]], ich: augen('s'), belichtung: 1.0, fein: 0.12, feinIch: 1.6, leuchtAnteil: 0.8, glatt: 3,
    grund: [0.22, 0.155, 0.115],
    himmel: ZUG_HIMMEL,
    lampen: [
      ...[-2.5, -0.5, 1.5].map((z) => ({ ort: [0, 2.4, z], radius: 0.18, farbe: WARM, staerke: 2.1, frei: 0.3 })),
      ...Object.values(S).filter((s) => s.art === 'tisch').map((s) => ({ ort: [s.x + Math.sign(s.x) * 0.55, s.h + 0.36, s.z + 0.24], radius: 0.05, farbe: KERZE, staerke: 0.24, frei: 0.14, weich: 0.03 })),      // die Tischlampen
      ...[-3.5, -1.5, 0.5, 2.5].flatMap((z) => [-1, 1].map((s) => ({ ort: [s * 2.1, 1.64, z], radius: 0.07, farbe: KERZE, staerke: 0.3, frei: 0.16, weich: 0.03 }))),      // die Wandlampen über den Lehnen
      ...[-2.5, -0.5, 1.5].map((z) => ({ ort: [-3.6, 1.55, z], radius: 0.7, farbe: ABENDROT, staerke: 1.9, frei: 0.4 })),      // die Abendsonne durch die Fenster links
      { ort: [0, 1.6, 4.4], radius: 0.5, farbe: [1, 0.86, 0.66], staerke: 1.6, frei: 0.5 },                                    // heller Schein aus der Küche
    ],
  }),
  // Lagerhalle: Spätnachmittag. Tiefe Sonne von hinten links legt lange honigfarbene Streifen auf den Boden, grüne Lampen wärmen Tafel und Theke, im Hof hinter dem Tor ist es golden.
  // Über dem Hof liegt die dunkle Kappe: Dort hängen die Lampen der «Sonne» darunter
  'lager-kueche': () => ({
    auge: [0, 7.28, 7.34], kameras: halle, ich: [...augen('k'), ...[[0, -3.6], [-0.5, -3.9], [0.5, -3.9], [0, -4.4]].flatMap(([x, z]) => [[x, 1.7, z], [x, 0.75, z]])], deckeOhneLampen: true, belichtung: 1.0, fein: 0.07, glatt: 3,
    grund: [0.27, 0.205, 0.15],
    himmel: (x, y, z, aus) => { const oben = Math.max(0, y), vorne = Math.max(0, z), k = 0.26 + 0.36 * oben + 0.26 * vorne + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0); aus[0] = k; aus[1] = k * 0.8; aus[2] = k * 0.6; },
    lampen: [
      ...[-2.9, 2.75].map((x) => ({ ort: [x, 2.24, -1.95], radius: 0.16, farbe: [1.0, 0.7, 0.4], staerke: 1.1, frei: 0.24 })),      // über Tafel und Theke
      ...[[0, 0.35], [-2.5, 2.6], [2.5, 2.6]].map(([x, z]) => ({ ort: [x, 2.24, z], radius: 0.16, farbe: WARM, staerke: 0.95, frei: 0.24 })),
      ...[-2.1, 0, 2.1].map((z) => ({ ort: [-4.35, 2.2, z], radius: 0.4, farbe: ABENDROT, staerke: 0.9, frei: 0.3 })),      // was die hohen Fenster links in die Halle werfen
      { ort: [0, 1.62, -4.1], radius: 0.12, farbe: WARM, staerke: 0.45, frei: 0.2 },                                        // das Licht im Laderaum
      ...[-2.4, 2.4].map((x) => ({ ort: [x, 2.3, -5.4], radius: 0.6, farbe: ABENDROT, staerke: 3.2, frei: 0.4 })), { ort: [0, 2.6, -9.5], radius: 0.8, farbe: ABENDROT, staerke: 4.0, frei: 0.4 },      // der Hof
    ],
  }),
};
// Kühles Restlicht von oben, vom Horizont hinter der Bühne noch ein rosa Schein
function CHILBI_HIMMEL(x, y, z, aus) { const oben = Math.max(0, y), k = 0.15 + 0.33 * oben + 0.15 * Math.max(0, z), rot = Math.max(0, -z) * Math.max(0, 1 - oben * 2.2) * 0.3; aus[0] = k * 0.56 + rot; aus[1] = k * 0.68 + rot * 0.55; aus[2] = k * 1.0 + rot * 0.7; }
const LATERNEN = [[-4.6, -2.9], [4.55, -2.75]];      // wo auf dem Festplatz die Laternen stehen
/** Die Lampen des Festplatzes, um dz verschoben: Laternen, Lichterketten, Bühne, Buden, das Licht aus der Klappe und die Laternen auf den Stehtischen */
function chilbiPlatz(dz) {
  const an = (x, y, z, radius, farbe, staerke, frei = 0.3) => ({ ort: [x, y, z + dz], radius, farbe, staerke, frei });
  return [
    ...LATERNEN.map(([x, z]) => an(x, 3.46, z, 0.2, WARM, 6.4)),
    an(-3.2, 2.85, -3.6, 0.5, WARM, 0.9, 0.2), an(3.2, 2.85, -3.5, 0.5, WARM, 0.9, 0.2), an(-5.8, 2.85, -1.3, 0.5, WARM, 0.9, 0.2), an(5.8, 2.85, -1.9, 0.5, WARM, 0.9, 0.2),      // die Lichterketten: nur ein Hauch, sonst liegt der ganze Platz gleich hell da
    an(0, 2.3, -4.15, 0.7, WARM, 3.8, 0.2), an(-1.0, 0.75, -4.12, 0.2, WARM, 0.6, 0.2), an(1.0, 0.75, -4.12, 0.2, WARM, 0.6, 0.2),                                       // die Bühne, unten das Rampenlicht
    an(-5.6, 2.1, -5.5, 0.6, WARM, 2.8, 0.2), an(5.9, 2.1, -5.3, 0.6, WARM, 2.8, 0.2), an(-9.1, 2.0, -3.0, 0.6, WARM, 2.0, 0.2), an(9.3, 2.0, -3.3, 0.6, WARM, 2.0, 0.2),      // die Buden
    an(-1.3, 1.85, 1.3, 0.4, WARM, 1.7, 0.15), an(0.5, 1.85, 1.3, 0.4, WARM, 1.7, 0.15), an(-0.4, 1.55, 2.2, 0.4, WARM, 1.0, 0.15),                                          // die Klappe
    ...Object.values(S).filter((s) => s.art === 'tisch').map((s) => an(s.x + 0.22, s.h + 0.09, s.z + 0.16, 0.03, KERZE, 0.62, 0.09)),      // die Laternen auf den Tischen
  ];
}
// ---------- Sonne und Dunst ----------
// sonne: Sie fällt im Spiel durch die Fenster, als scharfe Flecken und als Strahlen in der Luft (src/spiel/raum.js, dunst.js). Gebacken wird nur, wo Möbel ihr im Weg stehen.
//   strahlen: Kommen die Strahlen in der Luft aus anderen Öffnungen als die Flecken, stehen diese hier.
//   zur: Richtung zur Sonne. kraft: wie viel heller es im Fleck ist. fenster: Öffnungen in einer Wand (achse 'z': Wand bei z = bei, von x bis x. achse 'x': umgekehrt), y von bis, felder: Sprossen (breit, hoch)
// luft: was sonst in der Luft liegt ('schnee', 'gluehen'): in welchem Kasten, wie viele
// kegel: Lichtkegel unter Hängelampen [x, y, z, Halbmesser oben, unten, bis zu dieser Höhe, Kraft]. Die Lichthöfe um alles, was leuchtet, findet backen.mjs selbst
const rueck = (bei, x, y, felder) => ({ achse: 'z', bei, von: x[0], bis: x[1], y, felder }), seite = (bei, z, y, felder) => ({ achse: 'x', bei, von: z[0], bis: z[1], y, felder });
const SCHEIN = {
  kueche: () => ({ kegel: [-2.5, 1.75].map((x) => [x, 2.84, -0.9, 0.34, 1.35, 0.7, 1]) }),
  saal: () => ({ sonne: { zur: [-0.8, 0.62, -0.12], farbe: [0.5, 0.66, 1.0], kraft: 0.85, fenster: [-1.68, 1.52].map((z) => seite(RAUM.s.x0, [z - 1.22, z + 1.22], [0.55, 2.75], [4, 4])) } }),      // Mondlicht
  'chilbi-kueche': () => ({ kegel: LATERNEN.map(([x, z]) => [x, 3.28, z - 3.14, 0.14, 1.5, 0.05, 0.5]) }),
  'chilbi-saal': () => ({ kegel: LATERNEN.map(([x, z]) => [x, 3.28, z, 0.14, 1.5, 0.05, 0.5]) }),      // unter den zwei Laternen leuchtet die feuchte Nachtluft
  'mensa-kueche': () => ({ sonne: { zur: [-0.5, 0.7, -0.85], farbe: [1, 0.93, 0.74], kraft: 1.2, fenster: [rueck(RAUM.k.z0, [-2.95, 2.35], [1.98, 2.7], [4, 1])] } }),
  'mensa-saal': () => ({ sonne: { zur: [-0.5, 0.7, -0.85], farbe: [1, 0.93, 0.74], kraft: 1.05, fenster: [rueck(RAUM.s.z0, [-2.5, 2.9], [0.96, 2.5], [4, 1])] } }),
  'ochsen-kueche': () => ({ kegel: [[-1.9, -0.9], [0, 0.75], [1.9, -0.9]].map(([x, z]) => [x, 1.95, z, 0.28, 0.95, 0.76, 1]) }),
  'ochsen-saal': () => ({ kegel: [[-2.15, -1.75], [-1.5, 1.0], [1.3, -1.0], [2.6, 1.2]].map(([x, z]) => [x, 2.0, z, 0.3, 0.9, 0.76, 0.8]),
    sonne: { zur: [-0.58, 0.55, -0.74], farbe: [1, 0.84, 0.54], kraft: 1.7, fenster: [rueck(RAUM.s.z0, [-3.45, -2.35], [1.12, 2.02], [2, 2]), rueck(RAUM.s.z0, [-1.45, -0.35], [1.12, 2.02], [2, 2]), rueck(RAUM.s.z0, [2.42, 3.58], [0, 2.05], [1, 1])] } }),
  'huette-kueche': () => ({ sonne: { zur: [0.72, 0.58, 0.2], farbe: [1, 0.96, 0.86], kraft: 1.4, fenster: [seite(RAUM.k.x1, PLAN.SCHIENE.durch.z, PLAN.SCHIENE.durch.y, [1, 1])] } }),      // die Wintersonne von der Terrasse, durch die Ausgabe
  'huette-saal': () => ({ luft: [{ art: 'schnee', von: [RAUM.s.x0 - 1, 0, RAUM.s.z0 - 2], bis: [RAUM.s.x1 + 3, 3.4, RAUM.s.z1], n: 90 }] }),      // Kristalle, die in der Wintersonne glitzern
  'hochzeit-saal': () => ({ luft: [{ art: 'gluehen', von: [RAUM.s.x0 - 4, 0.25, RAUM.s.z0 - 4], bis: [RAUM.s.x1 + 4, 1.9, RAUM.s.z1 + 1], n: 34 }] }),      // Glühwürmchen
  'hochzeit-kueche': () => ({ sonne: { zur: [-0.9, 0.42, -0.35], farbe: [1, 0.76, 0.5], kraft: 1.3, fenster: [seite(RAUM.k.x0, [0.25, 2.75], [0.95, 2.0], [1, 1])] } }),
  'zug-kueche': () => ({ sonne: { zur: [-0.86, 0.4, 0.3], farbe: [1, 0.74, 0.46], kraft: 1.15, dunst: 0.13, fenster: PLAN.WAGEN.fenster.k.map((z) => seite(RAUM.k.x0, z, [1.04, 1.74], [1, 1])) } }),
  'zug-saal': () => ({ sonne: { zur: [-0.86, 0.4, 0.3], farbe: [1, 0.74, 0.46], kraft: 1.15, dunst: 0.13, fenster: PLAN.WAGEN.fenster.s.map((z) => seite(RAUM.s.x0, z, [1.04, 1.74], [1, 1])) } }),
  // Lagerhalle: Hinter den Regalen käme von der tiefen Sonne fast nichts an. Die Streifen auf dem Boden beginnen darum erst vor ihnen (gemalt, wie in der Vorlage), die Strahlen in der Luft kommen aus den echten Fenstern
  'lager-kueche': () => ({ kegel: [-2.9, 2.75].map((x) => [x, 2.2, -1.95, 0.3, 0.95, 0.9, 0.8]),
    sonne: { zur: [-0.58, 0.52, -0.62], farbe: [1, 0.72, 0.4], kraft: 1.5, dunst: 0.12, fenster: [-2.62, -1.78, -0.94, -0.1].map((z) => seite(-3.62, [z, z + 0.44], [0.1, 2.35], [1, 3])), strahlen: [-2.1, 0, 2.1].map((z) => seite(-4.8, [z - 0.75, z + 0.75], [1.94, 2.6], [4, 2])) } }),
};
/** Das Licht eines Raums. Stellt dabei den Grundriss seines Orts ein: Kameras und Lampen richten sich nach dessen Stationen */
export function licht(name) { amOrt(RAEUME[name].ort); return { ...LICHT[name](), ...SCHEIN[name]?.() }; }
// Sommerdämmerung: von oben helles Restlicht, vom See her (−z) flach das Gold der Abendsonne
function HOCHZEIT_HIMMEL(x, y, z, aus) { const oben = Math.max(0, y), k = 0.23 + 0.28 * oben + 0.2 * Math.max(0, z) + (x < -0.1 && y > 0.45 && z > 0.1 ? 0.5 : 0), gold = Math.max(0, -z) * Math.max(0, 1 - oben * 1.8) * 0.9; aus[0] = k + gold; aus[1] = k * 0.84 + gold * 0.7; aus[2] = k * 0.76 + gold * 0.42; }
