// Ort 2 von 8: der Imbisswagen an der Chilbi. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/02-Chilbi/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const CHILBI = {
  id: 'chilbi', nr: 2, name: 'Chilbi', art: 'Imbisswagen', vorlage: '02-Chilbi', licht: 'Blaue Stunde',
  gebaut: false,
  abende: 2, abendHeisst: 'Abend',
  ausgabe: 'klappe',
  kniff: 'Zwei Quadratmeter und eine Klappe: Über der Theke sieht der Gast alles, darunter nichts. Beim Tusch der Blasmusik hüpft, was nicht festgehalten wird.',
  ankunft: 'Ein Wagen, zwei Quadratmeter, eine Klappe. Davor steht das halbe Dorf und schaut uns auf die Finger.',
  abschied: 'Die Chilbi zieht weiter, der Wagen auch. Der Abwart der Berufsschule stand jeden Abend an: Seine Mensaköchin hat im Lotto gewonnen und ist seit Montag auf Mallorca.',
  zurueck: false, weiter: 'minivan',
  farben: { lack: 0x11766f, markise: 0xda4038, vanille: 0xffedc3, lichter: 0xffc64f, abend: 0x23345c, metall: 0xb3aaa0 },
  gaeste: [
    { name: 'Trudi Stammplatz', figur: 'stammkundin', zeichen: 'S', muss: true, sieht: 'graue Locken mit Dutt, runde Brille, grünes Kleid mit heller Schürze, Perlenkette' },
    { name: 'Tuba-Toni', figur: 'tubist', zeichen: 'T', muss: true, sieht: 'rote Uniform mit goldenen Knöpfen, schwarzer Hut mit Feder, Schnauz, Tuba im Arm' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', muss: true, sieht: 'dasselbe Kind wie an der Raststätte, hier mit Zuckerwatte (die Zuckerwatte ist ein Ding in der Hand, kein Teil der Figur)' },
    { name: 'Herr Magenbrot', figur: 'strohhut', zeichen: 'M', sieht: 'Strohhut mit rotem Band, weisser Schnauz, rote Weste über weissem Hemd' },
  ],
  gerichte: [
    { name: 'Bratwurst im Brot', ab: 1, wie: 'Wurst auf dem Rost wenden, Bürli aufschneiden, eine Schlangenlinie Senf' },
    { name: 'Erdbeercrêpe', ab: 2, wie: 'Teig auf die Platte giessen und verteilen, wenden, Erdbeeren schneiden, falten, ins Papier' },
  ],
};
