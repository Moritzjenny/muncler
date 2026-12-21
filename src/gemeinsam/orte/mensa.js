// Ort 3 von 8: die Mensa der Berufsschule. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/03-Mensa/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const MENSA = {
  id: 'mensa', nr: 3, name: 'Mensa', art: 'Berufsschule', vorlage: '03-Mensa', licht: 'Kurz vor zwölf',
  gebaut: false,
  abende: 2, abendHeisst: 'Mittag',
  ausgabe: 'schoepftisch',
  kniff: 'Die Uhr: Bis zwölf wird vorgekocht, um Punkt zwölf geht die gelbe Tür auf. Was dann nicht im Kessel ist, fehlt. Geschöpft wird im Takt.',
  ankunft: 'Drei Kessel, vierhundert Lernende, und um Punkt zwölf geht die gelbe Tür auf.',
  abschied: 'Sommerferien, die Schule ist zu. Polier Brechbühl sagt, seine Mutter suche für den «Goldenen Ochsen» jemanden, der kochen kann. Wir haben uns trotzdem gemeldet.',
  zurueck: false, weiter: 'minivan',
  farben: { mint: 0x8aae93, sonnengelb: 0xf4bb2e, tablett: 0x517eb0, birke: 0xe8bb73, edelstahl: 0xb6afa4, fenster: 0x36545b },
  gaeste: [
    { name: 'Kevin, 2. Lehrjahr', figur: 'lernender', zeichen: 'K', muss: true, sieht: 'rote Stachelfrisur, Kopfhörer um den Hals, gestreifter Pulli, Stifte in der Hosentasche' },
    { name: 'Lara mit dem Rucksack', figur: 'studentin', zeichen: 'L', muss: true, sieht: 'dunkle Locken, gelber Kapuzenpulli, brauner Rucksack, braune Hose mit Taschen' },
    { name: 'Polier Brechbühl', figur: 'bauarbeiter', zeichen: 'B', muss: true, sieht: 'oranger Helm, Leuchtweste über blauem Hemd, grosser Schnauz' },
    { name: 'Jasmin aus der Werkstatt', figur: 'mechanikerin', zeichen: 'J', sieht: 'dunkelblaues Überkleid, dunkler Dutt, Ohrringe' },
    { name: 'Frau Rotstift', figur: 'lehrerin', zeichen: 'R', sieht: 'Lehrerin: graue Haare mit Dutt, Brille, grüner Pullover, Perlenkette, Kaffeetasse' },
  ],
  gerichte: [
    { name: 'Menü 1: Hackbällchen, Kartoffelstock, Erbsen', ab: 1, wie: 'drei Kessel vorkochen und rühren, dann aus drei Schalen ins Tablett mit drei Fächern schöpfen' },
    { name: 'Menü 2: Penne mit Tomatensauce und Käse', ab: 2, wie: 'Penne im Kessel (nicht verkochen), eine Kelle Sauce, Käse darüberstreuen' },
  ],
};
