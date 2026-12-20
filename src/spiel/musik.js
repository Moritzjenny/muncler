// «Nach dem Service» in F. Ein Quartett, zwei Perspektiven auf denselben Song.
// Die Küche hört vor allem die gezupfte Gitarre, der Saal den Flügel mit Besen.
const VIERTEL = 60 / 94;
export const TAKT = 4 * VIERTEL;

// Linke Hand ohne Grundton. Terz und Septime wandern meist nur um einen Halbton.
const GRIFF = {
  F69: [57, 62, 67], D7b9: [54, 60, 63], Gm9: [58, 62, 65, 69], C13: [58, 62, 64, 69],
  Am7: [55, 60, 64], Cm9: [58, 62, 63, 67], F13: [57, 62, 63, 67], Bbmaj9: [57, 60, 62, 65],
  Bbm6: [55, 61, 65], Eb9: [55, 61, 65], Em7b5: [55, 58, 62], A7b9: [55, 58, 61, 64],
  Dm9: [53, 60, 64], G13: [53, 59, 64], C7b9: [58, 61, 64],
};

// Je Takt ein oder zwei Griffe und die vier Viertel des Kontrabasses.
// Melodie in MIDI-Tönen auf acht Swing-Achteln, Lücken lassen den Ton ausklingen.
const A = [
  ['F69',  [41, 45, 48, 39], [, 69, 72, 74, 76, , , 72]],
  ['D7b9', [38, 42, 45, 44], [75, 74, , , , 72, 69]],
  ['Gm9',  [43, 41, 38, 37], [, 65, 69, 70, 74, , , 69]],
  ['C13',  [36, 40, 43, 44], [67]],
  ['Am7',  [45, 43, 40, 39], [, , , 67, 72, 71, 69]],
  ['D7b9', [38, 36, 33, 32], [66, , , 69, 72, , 75, 74]],
];
const STUECK = [
  ...A,
  ['Gm9 C13', [31, 35, 36, 40], [70, , 69, 67, , 64]],
  ['F69 C13', [41, 43, 36, 40], [65, , , , , 64, 67]],
  ...A,
  ['Gm9 C13', [31, 35, 36, 40], [70, , 69, 67, , 69, 72, 76]],
  ['F69',     [41, 45, 48, 37], [77]],
  // Mittelteil: über B-Dur und b-Moll nach d-Moll, dann zurück über G7 und C7.
  ['Cm9 F13',    [36, 40, 41, 45], [, 67, 70, 74, , 75, 72]],
  ['Bbmaj9',        [46, 45, 41, 45], [69, , 65, , , 69, 72]],
  ['Bbm6 Eb9',   [46, 40, 39, 40], [73, , , 70, 67, , 65, 67]],
  ['F69',        [41, 36, 33, 39], [69]],
  ['Em7b5 A7b9', [40, 34, 33, 37], [, 67, 70, 74, 73, , 70, 69]],
  ['Dm9',        [38, 40, 41, 42], [65, 64, , , , 65, 69]],
  ['G13',        [43, 41, 40, 38], [71, , 74, 76, , 74, 71]],
  ['Gm9 C7b9',   [43, 38, 36, 40], [70, 69, 67, , 64]],
  ...A,
  ['Gm9 C13', [31, 35, 36, 40], [70, , , 69, 67, , 64, 67]],
  ['F69',     [41, 36, 33, 40], [65]],
];
// Kleine Antworten in den Pausen wechseln von Durchgang zu Durchgang.
const ANTWORT = {
  3:  [, , , , , 64, 67, 69],
  11: [, , , , 72, 70, 69, 67],
  15: [, , , , , 72, 74, 76],
  19: [, , , , 72, , 69, 67],
  27: [, , , , , 67, 70, 71],
  31: [, , , , , 60, 64, 67],
};
const BEGLEITUNG = [[0, 5], [1, 4], [0, 3], [1, 6], [0, 5], [1, 4], [0, 5], [0]];

export function spieleTakt(ton, nummer, beginn) {
  const i = nummer % STUECK.length, zweiteRunde = Math.floor(nummer / STUECK.length) % 2;
  const [akkord, bass, melodie] = STUECK[i], griffe = akkord.split(' ');
  const { fluegel, besen, gitarre } = ton.band;
  const zeit = (a) => beginn + ((a >> 1) + (a % 2) * 0.635) * VIERTEL;
  const anschlag = (instrument, ziel, griff, a, laut, dauer) => {
    GRIFF[griff].forEach((n, j) => ton.note(instrument, n, zeit(a) + j * 0.009,
      laut * (1 - j * 0.08), ziel, dauer * VIERTEL));
  };

  // In der Küche nur die Eins und Drei. Im Saal geht der Bass zwischen diesen Tönen weiter.
  for (let b = 0; b < 4; b++) {
    const t = zeit(2 * b), leicht = b % 2;
    if (!leicht) ton.note('bass', bass[b], t, 0.27, ton.kanal.k.musik, 1.35 * VIERTEL);
    if (!leicht || i % 8 !== 7) ton.note('bass', bass[b], t, leicht ? 0.27 : 0.32, ton.kanal.s.musik, VIERTEL * 0.83);
    ton.wisch(t, leicht ? 0.065 : 0.037, besen, leicht ? 4300 : 2400, leicht ? 0.22 : 0.46, 0.55);
    if (leicht) {
      ton.wisch(zeit(2 * b + 1), 0.033, besen, 6400, 0.12);
      ton.wisch(t, 0.043, gitarre, 1650, 0.13, 0.6);
    }
  }
  const schlaege = griffe.length > 1 ? [0, 4] : BEGLEITUNG[(i + zweiteRunde * 2) % 8];
  for (const a of schlaege) {
    const griff = griffe[a >= 4 ? 1 : 0] || griffe[0];
    anschlag('klavier', fluegel, griff, a, a % 2 ? 0.18 : 0.205, a % 2 ? 0.48 : 1.05);
    anschlag('gitarre', gitarre, griff, a, 0.19, 0.72);
  }

  // Die Melodie sitzt etwas hinter dem Bass. Kurze Vorschläge und ein paar Takte
  // Soloraum für die Gitarre verhindern, dass jeder Refrain identisch klingt.
  const solo = zweiteRunde && i >= 8 && i < 16;
  melodie.forEach((n, a) => {
    const t = zeit(a) + 0.023, laut = a % 2 ? 0.36 : 0.45;
    const dauer = melodie[a + 1] ? (a % 2 ? 0.29 : 0.51) : melodie[a + 2] ? 0.79 : 1.42;
    if (!solo || a === 0) {
      if (a === 1 && i % 8 === 0) ton.note('klavier', n - 1, t - 0.055, 0.21, fluegel, 0.038);
      ton.note('klavier', n, t, laut, fluegel, dauer * VIERTEL);
    }
    if (solo || i % 4 < 2) ton.note('gitarre', n, t, laut * 0.81, gitarre, dauer * VIERTEL);
    if (solo) ton.note('gitarre', n, t, laut * 0.8, fluegel, dauer * VIERTEL);
  });
  ANTWORT[i]?.forEach((n, a) => {
    ton.note('gitarre', n, zeit(a) + 0.012, 0.28, gitarre, 0.29);
    if (zweiteRunde) ton.note('klavier', n, zeit(a) + 0.012, 0.3, fluegel, 0.29);
  });
}
