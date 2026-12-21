// Ort 5 von 8: die Berghütte mit Sonnenterrasse. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/05-Berghuette/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const HUETTE = {
  id: 'huette', nr: 5, name: 'Berghütte', art: 'Sonnenterrasse', vorlage: '05-Berghuette', licht: 'Wintermittag',
  gebaut: false,
  abende: 2, abendHeisst: 'Tag',
  ausgabe: 'glocke',
  kniff: 'Der Holzofen hat keinen Drehknopf: Die Hitze ist das Feuer, und das will Scheite. Die Gäste kommen gondelweise; man sieht die Gondel steigen.',
  ankunft: '2400 Meter über Meer. Höher hinauf geht es nicht mehr, dachten wir. Gekocht wird auf Holz, und die Gäste kommen gondelweise.',
  abschied: 'Auf der Terrasse macht ein Skifahrer der Skilehrerin über dem Fondue einen Antrag. Sie sagt Ja und zeigt auf uns: «Die machen das Essen.»',
  zurueck: false, weiter: 'boot',
  farben: { arve: 0xd99b5f, emaille: 0x315c79, signalrot: 0xd5332c, schnee: 0xf4f8fb, eis: 0x99c9ef, ofen: 0x383536 },
  gaeste: [
    { name: 'Schuss-Beat', figur: 'skifahrer', zeichen: 'B', muss: true, sieht: 'blauer Skianzug, Helm in Blau und Gelb mit Skibrille auf der Stirn, Skischuhe' },
    { name: 'Wander-Werni', figur: 'wanderer', zeichen: 'W', muss: true, sieht: 'rote Bommelmütze mit Muster, grüne Jacke, brauner Rucksack mit gerollter Matte' },
    { name: 'Skilehrerin Corina', figur: 'skilehrerin', zeichen: 'C', muss: true, sieht: 'roter Skianzug, roter Helm mit Skibrille, blonder Zopf, schwarze Handschuhe' },
  ],
  dazu: ['stammkundin', 'jasser'],
  gerichte: [
    { name: 'Rösti mit Spiegelei', ab: 1, wie: 'Rösti wie im Ochsen, aber auf dem Holzofen; das Ei aufschlagen, ohne dass das Gelbe platzt' },
    { name: 'Käsefondue mit Brotwürfeln', ab: 2, wie: 'Käse vom Rad schneiden, im Caquelon in Achten rühren, Brot würfeln; das Caquelon kommt für den ganzen Tisch aufs Rechaud' },
  ],
};
