// Ort 6 von 8: die Hochzeit am See, Catering im Festzelt. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/06-Hochzeit/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const HOCHZEIT = {
  id: 'hochzeit', nr: 6, name: 'Hochzeit am See', art: 'Festzelt', vorlage: '06-Hochzeit', licht: 'Sommerdämmerung',
  gebaut: false,
  abende: 1, abendHeisst: 'Fest',
  ausgabe: 'fest',
  kniff: 'Ein langer Abend in drei Akten, fast alles ist vorbereitet: Häppchen auf dem Tablett durch die Tanzenden balancieren, die Torte stapeln, sie zu zweit hineintragen. Und ein Kind nascht.',
  ankunft: 'Ein Festzelt am See, hundert Gäste, eine Torte mit drei Stöcken. Fast alles ist vorbereitet. Fast.',
  abschied: 'Ein Fest wie im Film. Nur stand unser Lieferwagen am Hang, und die Handbremse war nie unsere Stärke. Er liegt jetzt im See. Wir nehmen den Zug.',
  zurueck: true, weiter: 'zug',
  farben: { zelt: 0xffebd1, rose: 0xdb8b8b, blaetter: 0x617343, messing: 0xcd963e, parkett: 0xb37246, see: 0x67658c },
  gaeste: [
    { name: 'Die Braut', figur: 'braut', zeichen: 'B', muss: true, sieht: 'blonde Haare, Rosenkranz und Schleier, weisses Kleid, Perlen, Rosenstrauss (darf der Skilehrerin ähnlich sehen)' },
    { name: 'Der Bräutigam', figur: 'braeutigam', zeichen: 'B', muss: true, sieht: 'dunkle Locken, Schnauz, schwarzer Frack mit Fliege, Rose im Knopfloch' },
    { name: 'Brautmutter Rosmarie', figur: 'brautmutter', zeichen: 'R', muss: true, sieht: 'graue Haare, rosa Hut mit Rosen, rosa Kleid, Perlenkette; die Strengste im Zelt' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', sieht: 'dasselbe Kind, hier mit einem Stück Torte' },
  ],
  dazu: ['tubist', 'bauer', 'jasserin', 'baron', 'madame', 'tante', 'direktor', 'graefin'],
  gerichte: [
    { name: 'Apérohäppchen auf dem Goldtablett', ab: 1, wie: 'im Akkord belegen (Boden, Belag, Garnitur), dann mit dem Tablett durch die Gäste: Es kippt, wenn man rennt oder bremst' },
    { name: 'Rosentorte mit drei Stöcken', ab: 1, wie: 'stapeln und mit Rosen verzieren, zu zweit über die Tanzfläche tragen (allein: auf dem Rolltisch), in gleich grosse Stücke schneiden' },
  ],
};
