// Ort 1 von 8: «Letzte Ausfahrt», die Raststätte an der Autobahn. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/01-Letzte-Ausfahrt/.
// GLIEDERUNG (Version 16): Im Spiel wirken erst id, name und gaeste. Alles andere ist der Plan, nach dem der Ort gebaut wird.
export const AUSFAHRT = {
  id: 'ausfahrt', nr: 1, name: 'Letzte Ausfahrt', art: 'Autobahnraststätte', vorlage: '01-Letzte-Ausfahrt', licht: 'Regen am Morgen',
  gebaut: false,
  abende: 2, abendHeisst: 'Schicht',
  ausgabe: 'schiene',
  kniff: 'Der Reisecar: Er hupt, und 25 Sekunden später stehen fünf Leute an der Schiene und wollen alle das Tagesmenü.',
  ankunft: 'Die Muncler AG hat an einer Versteigerung im falschen Moment die Hand gehoben. Jetzt gehört ihr eine Raststätte. Gekocht hat von uns noch niemand.',
  abschied: 'Belagsarbeiten: Die Ausfahrt bleibt gesperrt, voraussichtlich bis 2031. Die Blasmusik aus dem Reisecar überlässt uns für die Chilbi ihren Wurstwagen.',
  zurueck: true, weiter: 'minivan',
  farben: { senfgelb: 0xeba329, ketchup: 0xb53622, creme: 0xeed7ab, petrol: 0x365456, stahl: 0x948779, boden: 0x64554b },
  gaeste: [
    { name: 'Chauffeur Röbi Vollgas', figur: 'chauffeur', zeichen: 'V', muss: true, sieht: 'rotweisse Kappe, grosser Schnauz, braunes Gilet über dem Karohemd, Kaffeebecher' },
    { name: 'Turnvater Köbi', figur: 'reisegast', zeichen: 'K', muss: true, sieht: 'Reisecar-Gast: Glatze mit weissem Haarkranz, weisser Schnauz, Trainingsanzug in Petrol und Violett, weisse Turnschuhe' },
    { name: 'Frau Hurtig', figur: 'mantelmutter', zeichen: 'H', muss: true, sieht: 'dunkler Dutt, gelber Mantel mit Knöpfen, braune Handtasche, hat es eilig' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', sieht: 'Kind, etwa zwei Drittel so gross: gelbe Kappe, roter Pulli. Kommt an fast jedem Ort wieder vor' },
  ],
  gerichte: [
    { name: 'Schnitzel mit Pommes', ab: 1, wie: 'Schnitzel in der Pfanne wenden, Kartoffel in Stäbchen schneiden und frittieren, ein Schnitz Zitrone' },
    { name: 'Portion Pommes', ab: 1, wie: 'Kartoffel in Stäbchen, Fritteuse, Ketchup oder Mayonnaise' },
    { name: 'Bratwurst mit Kartoffelsalat', ab: 2, wie: 'Wurst braten (sie rollt), eine Kelle Kartoffelsalat aus der Schale' },
    { name: 'Kaffee', ab: 2, wie: 'Tasse unter die Maschine, Knopf drücken, rechtzeitig wegnehmen: sonst läuft sie über' },
  ],
};
