// Ort 7 von 8: der Speisewagen im Panoramazug. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/07-Speisewagen/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const ZUG = {
  id: 'zug', nr: 7, name: 'Speisewagen', art: 'Panoramazug', vorlage: '07-Speisewagen', licht: 'Sonnenuntergang',
  gebaut: false,
  abende: 2, abendHeisst: 'Fahrt',
  ausgabe: 'tisch',
  kniff: 'Der Zug fährt: In jeder Kurve rutscht, was nicht festgehalten wird, und die Suppe schwappt. Jeder Gast steigt an seinem Halt aus, bedient oder nicht.',
  ankunft: 'Der Koch des Speisewagens ist beim letzten Halt Zigaretten holen gegangen. Der Kondukteur sieht unsere Mützen und sagt: «Mitkommen.» Wir kochen unsere Billette ab.',
  abschied: 'Im Speisewagen sitzt eine Dame mit Blütenhut. Ihr gehört ein Fünfsternhaus, dem heute früh der ganze Küchenstab gekündigt hat. Sie fragt nach unserem Namen. «Muncler? Wie mein Haus! Dann fangen Sie morgen an.»',
  zurueck: false, weiter: 'limousine',
  farben: { petrol: 0x174d5b, nussbaum: 0x754026, messing: 0xd79c42, leinen: 0xffe9c6, abendrot: 0xf09561, uniform: 0x23334b },
  gaeste: [
    { name: 'Amalie Muncler', figur: 'reisende', zeichen: 'M', muss: true, sieht: 'dunkle Haare, grüner Hut mit weisser Blüte, grünes Kleid, Perlenkette, Kaffeetasse. Ihr gehört das Haus im Finale' },
    { name: 'Kondukteur Pünktli', figur: 'kondukteur', zeichen: 'P', muss: true, sieht: 'dunkelblaue Uniform mit goldenen Knöpfen, Schirmmütze mit Abzeichen, rote Krawatte' },
    { name: 'Herr Blende', figur: 'fotograf', zeichen: 'B', muss: true, sieht: 'brauner Schlapphut, Schnauz, beige Jacke, Kamera vor dem Bauch, Umhängetasche' },
  ],
  dazu: ['professor', 'mantelmutter', 'wanderer'],
  gerichte: [
    { name: 'Tomatensuppe mit Brötli', ab: 1, wie: 'Suppe im Topf kochen, in die Tasse schöpfen und durch den fahrenden Wagen tragen, ohne dass sie überschwappt' },
    { name: 'Schokoladentorte mit Kaffee', ab: 2, wie: 'ein Stück von der Torte schneiden (weder hauchdünn noch für den Kondukteur), Kaffee am Tisch aus der Kanne einschenken' },
  ],
};
