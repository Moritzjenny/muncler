// «Nach dem Service» in F. Der Saal spielt Swing und die Küche einen Walzer.
let VIERTEL = 60 / 94;
export let TAKT = 4 * VIERTEL;
/** 1 = wie immer. Mit fünf Espresso spielt die Band schneller, bei Vollmond langsamer. */
export function setzeTempo(mal) { VIERTEL = 60 / 94 / mal; TAKT = 4 * VIERTEL; }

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

// In derselben Zeit wie ein Takt Swing spielen die Köche zwei kleine Walzertakte.
// Die Akkordwechsel fallen zusammen. Die Küche hat eine eigene Melodie ohne Swing.
// Je Griff zwei kurze Gitarrentöne und die Holzstäbe auf sechs geraden Achteln.
const KUECHE = {
  F69:    [[57, 60], [72, , 69, 70, 72]],
  D7b9:   [[54, 60], [69, , 66, , 69, 72]],
  Gm9:    [[58, 62], [74, , 70, 72, 74]],
  C13:    [[55, 64], [67, , 64, , 67, 70]],
  Am7:    [[57, 60], [72, , 69, , 64]],
  Cm9:    [[55, 63], [67, , 72, , 75]],
  F13:    [[57, 63], [72, , 69, 70, 72]],
  Bbmaj9: [[58, 62], [74, , 70, , 65, 70]],
  Bbm6:   [[58, 61], [73, , 70, , 65]],
  Eb9:    [[55, 61], [67, , 70, , 73]],
  Em7b5:  [[55, 58], [64, , 67, , 70]],
  A7b9:   [[55, 61], [73, , 69, , 67]],
  Dm9:    [[53, 57], [65, 64, 65, , 69]],
  G13:    [[55, 59], [71, , 74, , 79]],
  C7b9:   [[58, 64], [67, 68, 67, , 64]],
};
const RUECKRUF = [
  [77, , 76, , 74, 72], [74, , , , 69], [77, , 74, , 70, 69], [, , 67, , 64],
  [69, , 72, , 76], [74, , 72, , 69, 66], [67, , 64, , 67, 70], [65],
];

function kuechenwalzer(ton, i, beginn, griffe, bass) {
  const { gitarre } = ton.band, raum = ton.kanal.k.musik, schlag = TAKT / 6;
  for (let h = 0; h < 2; h++) {
    const t = beginn + h * TAKT / 2;
    const [griff, ruf] = KUECHE[griffe[h] || griffe[0]];
    const schluss = h && i % 8 === 7 && i !== 23;
    ton.note('bass', bass[2 * h], t, 0.31, raum, schlag * 0.65);
    for (const b of [1, 2]) {
      if (schluss && b === 2) continue;
      const z = t + b * schlag;
      griff.forEach((n, j) => ton.note('gitarre', n, z + j * 0.008, b === 1 ? 0.24 : 0.19, gitarre, 0.106));
      ton.wisch(z, 0.052, raum, b === 1 ? 1750 : 2600, 0.072, 0.8);
    }
    // Im Mittelteil und an den Phrasenenden Platz zum Durchatmen lassen.
    if (h && i >= 16 && i < 24 && griffe.length === 1) continue;
    const melodie = h && (i < 16 || i >= 24) ? RUECKRUF[i % 8] : ruf;
    melodie.forEach((n, a) => ton.note('holz', n, t + a * schlag / 2, a === 0 ? 0.38 : a % 2 ? 0.24 : 0.31, raum, 0.18));
    // Bei viel Betrieb ein zusätzlicher, leiser Klopfer vor dem nächsten Takt.
    if (!schluss && ton.hektik > 0.55) ton.wisch(t + 2.5 * schlag, 0.068, raum, 1250, 0.06, 1.6);
  }
}

export function spieleTakt(ton, nummer, beginn) {
  const i = nummer % STUECK.length, zweiteRunde = Math.floor(nummer / STUECK.length) % 2;
  const [akkord, bass, melodie] = STUECK[i], griffe = akkord.split(' ');
  kuechenwalzer(ton, i, beginn, griffe, bass);
  const { fluegel, besen } = ton.band;
  const zeit = (a) => beginn + ((a >> 1) + (a % 2) * 0.635) * VIERTEL;
  const anschlag = (griff, a, laut, dauer) => {
    GRIFF[griff].forEach((n, j) => ton.note('klavier', n, zeit(a) + j * 0.009,
      laut * (1 - j * 0.08), fluegel, dauer * VIERTEL));
  };

  // Gehender Bass und Besen im Saal.
  for (let b = 0; b < 4; b++) {
    const t = zeit(2 * b), leicht = b % 2;
    if (!leicht || i % 8 !== 7) ton.note('bass', bass[b], t, leicht ? 0.27 : 0.32, ton.kanal.s.musik, VIERTEL * 0.83);
    ton.wisch(t, leicht ? 0.065 : 0.037, besen, leicht ? 4300 : 2400, leicht ? 0.22 : 0.46, 0.55);
    if (leicht) {
      ton.wisch(zeit(2 * b + 1), 0.033, besen, 6400, 0.12);
    }
  }
  const schlaege = griffe.length > 1 ? [0, 4] : BEGLEITUNG[(i + zweiteRunde * 2) % 8];
  for (const a of schlaege) {
    const griff = griffe[a >= 4 ? 1 : 0] || griffe[0];
    anschlag(griff, a, a % 2 ? 0.18 : 0.205, a % 2 ? 0.48 : 1.05);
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
    if (solo) ton.note('gitarre', n, t, laut * 0.8, fluegel, dauer * VIERTEL);
  });
  ANTWORT[i]?.forEach((n, a) => {
    if (zweiteRunde) ton.note('klavier', n, zeit(a) + 0.012, 0.3, fluegel, 0.29);
  });
}
