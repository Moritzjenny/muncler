// Ort 8 von 8: die Muncler Cuisine, das Finale. Das ist das Spiel bis Version 15: Karte mit 13 Gerichten, Sonderwünsche, Wein, Kritiker,
// Hummer, Küchenbesichtigung, Überraschungskarten, alle Geräte. Ab hier geht es endlos weiter. Bilder: docs/bilder/orte/08-Muncler-Cuisine/.
import { GAESTE, GERAETE } from '../daten.js';

export const CUISINE = {
  id: 'cuisine', nr: 8, name: 'Muncler Cuisine', art: 'Fünf-Sterne-Finale', vorlage: '08-Muncler-Cuisine', licht: 'Abendservice',
  gebaut: true,
  abende: Infinity, abendHeisst: 'Abend',
  ausgabe: 'tisch',
  kniff: 'Alles auf einmal: Hinter der Schwingtür herrscht Chaos, davor spielt Jazz, und der Gast darf nichts merken.',
  ankunft: 'Muncler Cuisine, seit 1897. Gestern hat der ganze Küchenstab gekündigt. Heute sind wir dran: fünf Sterne, null Erfahrung.',
  abschied: null, zurueck: false, weiter: null,
  farben: { smaragd: 0x104f35, gold: 0xe3ac3c, burgunder: 0x941f2b, porzellan: 0xfff0cd, nussbaum: 0x60331f, nacht: 0x263054 },
  regeln: { laden: Object.keys(GERAETE).filter((g) => !['kiste', 'haube'].includes(g)) },          // hier wohnt schon ein Hummer, im Becken, und für die Silberhaube fehlt der goldene Wagen
  daten: { FEILSCHEN: { wucht: [70, 420] } },      // ein Teller kostet hier so viel wie an der Raststätte die halbe Speisekarte
  gaeste: GAESTE,
  gerichte: null,                 // stehen in GERICHTE in daten.js
  daten: { GRIFF: { kartoffel: 2 } },      // 13 Gerichte auf zwei Brettern: Vom selben Gemüse bleibt lieber weniger liegen
};
