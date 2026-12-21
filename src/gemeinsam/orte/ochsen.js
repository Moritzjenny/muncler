// Ort 4 von 8: der «Goldene Ochsen», die Dorfbeiz. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/04-Goldener-Ochsen/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const OCHSEN = {
  id: 'ochsen', nr: 4, name: 'Goldener Ochsen', art: 'Dorfbeiz', vorlage: '04-Goldener-Ochsen', licht: 'Herbstnachmittag',
  gebaut: false,
  abende: 3, abendHeisst: 'Abend',
  ausgabe: 'tisch',
  kniff: 'Der Stammtisch: Vier Leute sitzen den ganzen Abend da, jassen, wollen volle Gläser und wissen alle, wie eine Rösti geht. Bezahlt wird am Schluss, je nach Laune.',
  ankunft: 'Zum ersten Mal tragen wir Teller an einen Tisch. Am Stammtisch sitzen vier Leute, die genau wissen, wie eine Rösti geht.',
  abschied: 'Trumpf-Rösli gewinnt am Stammtisch beim Jassen eine Berghütte. Sie hat keine Zeit dafür. Wir schon.',
  zurueck: false, weiter: 'helikopter',
  farben: { tanne: 0x23452d, kupfer: 0xc1733d, karo: 0xb8342d, salbei: 0x929456, taefer: 0x75412a, putz: 0xf6dfbe },
  gaeste: [
    { name: 'Bauer Chrigel', figur: 'bauer', zeichen: 'C', muss: true, sieht: 'grüner Hut mit Feder, Schnauz, helles Hemd mit Hosenträgern, braune Hose' },
    { name: 'Trumpf-Rösli', figur: 'jasserin', zeichen: 'R', muss: true, sieht: 'weisse Locken, runde Brille, grüne Strickjacke, brauner Rock, Perlenkette' },
    { name: 'Pöstlerin Vreni', figur: 'poestlerin', zeichen: 'V', muss: true, sieht: 'dunkelblaue Uniform und Mütze mit Posthorn, rotes Halstuch, blonder Zopf, Ledertasche' },
    { name: 'Schieber-Sepp', figur: 'jasser', zeichen: 'S', sieht: 'Glatze, weisser Schnauz, runde Brille, grüne Weste über hellem Hemd' },
  ],
  gerichte: [
    { name: 'Rösti mit Bratwurst und Zwiebelsauce', ab: 1, wie: 'Kartoffel klein schneiden, in der Pfanne zu einem Kuchen drücken und als Ganzes wenden; Wurst braten, Zwiebelsauce' },
    { name: 'Eine Stange', ab: 1, wie: 'am Zapfhahn: Glas erst schräg, dann gerade, zwei Finger Schaum' },
    { name: 'Älplermagronen mit Apfelmus', ab: 2, wie: 'Magronen und Kartoffeln im Topf, Käse einrühren, Röstzwiebeln; Apfelmus daneben oder darauf, je nachdem, wer fragt' },
  ],
};
