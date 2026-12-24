// Die Lagerhalle der Muncler AG (Version 17). Hier wartet die Mannschaft vor jeder Schicht: Geräte kaufen, zwei oder drei auf den Wagen stellen, einsteigen.
// Sie wird gebaut und geladen wie ein Ort, gehört aber nicht zur Laufbahn (steht nicht in LEITER). Konzept: docs/LAGERHALLE.md, Regeln: ../lager.js,
// Vorlage: docs/bilder/orte/00-Lagerhalle/ (Masse und Nummern der Fächer aus Orte.json).

// ---------- Fächer ----------
const OBEN = 1.04, UNTEN = 0.26, BODEN = 0.14, SEITE = 4.35;      // so hoch liegen die beiden Bretter im Regal und die Palette am Boden
const F = (nr, seite, z, y, name, mehr) => ({ nr, x: seite * SEITE, z, y, name, ...mehr });
/** Jedes Gerät hat für immer sein Fach. geraet: Name in GERAETE (gebaut, zu kaufen). lehnt: Es passt nicht hinein und lehnt vom Boden bis zum oberen Brett davor, im Fach steht immer nur die Tafel. imRaum: Seine Tafel steckt noch von früher im gebackenen Raum, darum steht es davor. text und macke ohne geraet: geplant. Nichts davon: Dort hängt nur ein Umriss */
export const FAECHER = [
  F('01', -1, -0.4, OBEN, 'Küchenwecker', { geraet: 'wecker' }),
  F('02', -1, -1.2, OBEN, 'Saucenspender', { geraet: 'spender' }),
  F('03', -1, -0.4, UNTEN, 'Schneidemaschine', { geraet: 'schneider' }),
  F('04', -1, -1.2, UNTEN, 'Fritteuse', { geraet: 'fritteuse' }),
  F('05', -1, 0.5, BODEN, 'Geschirrspüler', { geraet: 'spueler' }),
  F('06', -1, -2.0, OBEN, 'Mixer', { text: 'Püriert auf Knopfdruck.', macke: 'Ohne Deckel landet die Suppe an der Wand.' }),
  F('07', -1, 1.5, BODEN, 'Backofen', { text: 'Gart Gratin, Braten und Dessert.', macke: 'Wer die Zeit vergisst, sieht Rauch.' }),
  F('08', -1, -2.0, UNTEN, 'Rührwerk', { text: 'Knetet Teig und schlägt Rahm.', macke: 'Auf höchster Stufe wandert es zur Tischkante.' }),
  F('09', 1, 0.5, BODEN, 'Dessertstation', { text: 'Hält Glace und Kuchen servierfertig.', macke: 'Tür offen? Die Glace läuft davon.' }),
  F('10', 1, 1.5, BODEN, 'Servierwagen', { text: 'Bringt mehrere Teller auf einmal hinaus.', macke: 'Nach dem Loslassen rollt er allein weiter.' }),
  F('11', -1, 2.5, BODEN, 'Sprinkler', { text: 'Löscht jedes Feuer von der Decke aus.', macke: 'Er duscht die angerichteten Teller gleich mit.' }),
  F('12', 1, -2.0, UNTEN, 'Wischroboter', { text: 'Wischt Pfützen selbständig auf.', macke: 'Fährt den Köchen zwischen die Füsse.' }),
  F('13', 1, -2.0, OBEN, 'Pfeffermühle', { geraet: 'muehle', lehnt: true }), F('14', 1, -1.2, OBEN, 'Trüffelhobel', { geraet: 'hobel' }), F('15', 1, -1.2, UNTEN, 'Flambierbrenner', { geraet: 'brenner', imRaum: true }), F('16', 1, -0.4, OBEN, 'Hummerkiste', { geraet: 'kiste' }),
  F('R1', 1, -0.4, UNTEN, 'Silberhaube', { geraet: 'haube' }), F('R2', 1, 2.5, BODEN, 'Reserve'),
];
export const FACH = Object.fromEntries(FAECHER.map((f) => [f.nr, f]));
/** Wo die Tafel eines Fachs steht: im Regal vorne auf dem Brett, am Boden auf der Palette. Sie schaut zur Mitte und ein wenig zur Spielkamera und lehnt nach hinten.
 *  { x, y, z, dreh, neig }. Raum und Bühne brauchen dasselbe: Tafeln von Geräten, die man nicht kaufen kann, sind im Raum gebacken */
export const tafelOrt = (f) => { const s = Math.sign(f.x), regal = f.y !== BODEN; return { x: s * (regal ? 4.12 : 4.24), y: f.y, z: f.z, dreh: -s * (Math.PI / 2 - (regal ? 0.52 : 0.55)), neig: regal ? 0.34 : 0.42 }; };
/** Wo ein Gerät in seinem Fach steht (Mitte der Standfläche): vorne am Rand. Was nicht hineinpasst, lehnt in der Ecke davor (neig: so schräg) */
export const geraetOrt = (f) => (f.lehnt ? { x: Math.sign(f.x) * 3.66, y: 0, z: f.z - 0.27, dreh: 0.9, neig: 0.125 } : { x: Math.sign(f.x) * (f.y === BODEN ? 4.35 : 4.16), y: f.y, z: f.z, dreh: -Math.sign(f.x) * Math.PI / 2 });
/** In welchem Fach dieses Gerät wohnt */
export const FACH_VON = Object.fromEntries(FAECHER.filter((f) => f.geraet).map((f) => [f.geraet, f]));

// ---------- Grundriss ----------
// Ein einziger Raum, 9.60 auf 6.40 m. Hinten in der Mitte das Tor, dahinter steht der Lieferwagen: Über die Rampe geht man hinein, darum reicht der Raum bis
// in den Laderaum (z0), und links und rechts davon sperrt ein Hindernis. TOR: dort steht die Rückwand. LADERAUM: halbe Breite, Höhe des Bodens, Höhe der Decke.
// RAMPE: hier beginnt sie, so breit ist sie (halb). BRETT_X: die Mitte der Einsatztafel
export const TOR = -3.2, LADERAUM = { halb: 0.86, boden: 0.3, decke: 1.9, tief: -5.05 }, RAMPE = -2.35, RAMPE_HALB = 0.62, BRETT_X = -2.9;
/** Wo die Mitten der drei Plätze auf dem Ladewagen sind, und wie hoch sein Deck liegt */
export const WAGEN = { x: [-0.82, 0, 0.82], z: -1.05, deck: 0.32, breite: 2.55, tiefe: 0.82 };
const spalte = (seite, z) => FAECHER.filter((f) => Math.sign(f.x) === seite && f.z === z).sort((a, b) => b.y - a.y).map((f) => f.nr), fach = (seite, z) => ({ raum: 'k', art: 'fach', faecher: spalte(seite, z), x: seite * SEITE, z, h: z < 0 ? 1.2 : 0.7 });
const PLAN = {
  HALLE: true,
  RAUM: {
    k: { x0: -4.8, x1: 4.8, z0: LADERAUM.tief, z1: 3.2, tuer: 0, tuerZ: -99, hinein: 1, tuerBreite: 1 },      // keine Schwingtür: Sie steht weit weg, dort kommt niemand hin
    s: { x0: -4.8, x1: 4.8, z0: -3.2, z1: 3.2, tuer: 0, tuerZ: 99, hinein: -1, tuerBreite: 1 },
  },
  EINGANG: [[0, -3], [0, -2]],
  STATIONEN: {
    // Eine Spalte im Regal ist eine Station mit zwei Fächern übereinander, ein Feld am Boden hat nur eines
    regal1: fach(-1, -0.4), regal2: fach(-1, -1.2), regal3: fach(-1, -2.0), feld1: fach(-1, 0.5), feld2: fach(-1, 1.5), feld3: fach(-1, 2.5),
    regal4: fach(1, -0.4), regal5: fach(1, -1.2), regal6: fach(1, -2.0), feld4: fach(1, 0.5), feld5: fach(1, 1.5), feld6: fach(1, 2.5),
    platz1: { raum: 'k', art: 'ladeplatz', i: 0, x: WAGEN.x[0], z: WAGEN.z, h: 0.5 },
    platz2: { raum: 'k', art: 'ladeplatz', i: 1, x: WAGEN.x[1], z: WAGEN.z, h: 0.5 },
    platz3: { raum: 'k', art: 'ladeplatz', i: 2, x: WAGEN.x[2], z: WAGEN.z, h: 0.5 },
    theke: { raum: 'k', art: 'theke', x: 2.75, z: -2.85, h: 0.95 },
    tafel: { raum: 'k', art: 'tafel', x: BRETT_X, z: -3.12, h: 1.3 },
    rampe: { raum: 'k', art: 'rampe', x: 0, z: -2.9, h: 1.1 },      // hier tut man nichts, wer hier steht, ist eingestiegen: Der goldene Pfeil zeigt dorthin
    muell: { raum: 'k', art: 'muell', x: -1.98, z: -2.92, h: 0.55 },
    loescher: { raum: 'k', art: 'loescher', x: -4.4, z: -3.0, h: 0.55 },
    mopp: { raum: 'k', art: 'mopp', x: 4.5, z: -2.95, h: 0.6 },
  },
  HINDERNISSE: {
    k: {
      eckig: [
        [-4.8, LADERAUM.tief, -LADERAUM.halb, TOR], [LADERAUM.halb, LADERAUM.tief, 4.8, TOR],      // Rückwand, dahinter der Hof und die Seitenwände des Lieferwagens
        [-4.8, -2.42, -3.9, 0.02], [3.9, -2.42, 4.8, 0.02],      // die beiden Steckregale
        ...[-1, 1].flatMap((s) => [0.5, 1.5, 2.5].map((z) => [s * SEITE - 0.42, z - 0.42, s * SEITE + 0.42, z + 0.42])),      // sechs Paletten
        [WAGEN.x[1] - WAGEN.breite / 2, WAGEN.z - WAGEN.tiefe / 2, WAGEN.x[1] + WAGEN.breite / 2, WAGEN.z + WAGEN.tiefe / 2],      // Ladewagen
        // Der Rückwand entlang geht alles bis in die Wand: Was dahinter landete, sähe man nicht mehr, und wer in die Ecke zwischen Theke und Regal flöge, käme nicht mehr heraus
        [-2.2, LADERAUM.tief, -LADERAUM.halb, -2.86], [LADERAUM.halb, LADERAUM.tief, 1.85, -2.86], [1.85, LADERAUM.tief, 4.8, -2.5], [-4.8, LADERAUM.tief, -4.28, -2.98],      // offene Hecktüren mit Pollern (links dazu der Kübel), Theke bis zum Regal, Löscher
        [-LADERAUM.halb, LADERAUM.tief, -0.38, -4.6], [0.4, LADERAUM.tief, LADERAUM.halb, -4.6],      // Schachteln hinten im Laderaum
      ],
      rund: [[-1.98, -2.92, 0.22]],      // Kübel
    },
    s: { eckig: [], rund: [] },
  },
  START: (i) => [-1.5 + i, 1.8],
  /** So hoch ist der Boden an dieser Stelle: Auf der Rampe geht es hinauf in den Laderaum */
  HOCH: (x, z) => (Math.abs(x) > (z > TOR ? RAMPE_HALB : LADERAUM.halb) || z > RAMPE ? 0 : Math.min(LADERAUM.boden, ((RAMPE - z) / (RAMPE - TOR)) * LADERAUM.boden)),
  LICHT: { himmel: 0xffe9c6, boden: 0x8c6a4a, sonne: 0xffd398, grund: 0x0c2419, ferne: 0xffd9a0 },
};

// ---------- Was hier gilt ----------
export const LAGER = {
  id: 'lager', nr: 0, name: 'Lagerhalle', art: 'Lager der Muncler AG', vorlage: '00-Lagerhalle', licht: 'Abendsonne',
  gebaut: true, abende: 0, abendHeisst: 'Schicht', halle: true, uhr: 17,
  gaeste: [], gerichte: null, plan: PLAN,
  regeln: { ausgabe: 'keine', wein: false, hummer: false, kontrolle: false, kritiker: false, wuensche: false, dackel: false, speisekarte: false, laden: [] },
  daten: {
    // abfahrt: so viele Sekunden zählt es herunter, wenn alle eingestiegen sind (nach Anzahl Köche). wartet: so lange auf jemanden, dem die Verbindung abgerissen ist. laedt: höchstens so lange auf jemanden, dessen Browser den nächsten Ort noch holt. schwer: 1 klein, 2 mittel, 3 fängt niemand auf.
    // wurf: so schnell fliegt es je nach Gewicht
    LAGER: {
      abfahrt: [0, 1.4, 3, 3, 3], wartet: 10, laedt: 20, schwer: { wecker: 1, spender: 1, hobel: 1, brenner: 1, muehle: 2, haube: 1, kiste: 2, schneider: 2, fritteuse: 2, spueler: 3 }, wurf: [0, 4.6, 3.9, 3.2],
      bleibt: (was) => `${was} bleibt hier: Am Boden fährt nichts mit.`, passtNicht: 'Heute kein Platz in dieser Küche', voll: 'Der Wagen ist voll',
    },
  },
};
