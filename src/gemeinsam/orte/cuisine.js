// Ort 8 von 8: die Muncler Cuisine, das Finale. Das ist das Spiel bis Version 15: Karte mit 13 Gerichten, Sonderwünsche, Wein, Kritiker,
// Hummer, Küchenbesichtigung, alle Geräte. Ab hier geht es endlos weiter. Bilder: docs/bilder/orte/08-Muncler-Cuisine/.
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
  regeln: { laden: Object.keys(GERAETE).filter((g) => g !== 'kiste') },          // hier wohnt schon ein Hummer, im Becken
  daten: {
    GRUSS: { schild: ['Der Abzug zieht.', ['Bitte nicht zu', 'fest schwenken.'], 'Die Direktion'] },
    FEILSCHEN: { wucht: [70, 420] },      // ein Teller kostet hier so viel wie an der Raststätte die halbe Speisekarte
    HAUBE: { geld: [0.13, 0.13] },      // Silberhaube: gut ein Achtel statt ein Viertel. Hier kommen fünf Leute schauen, und die Teller kosten am meisten: Mit einem Fünftel brachte sie alleine zwei Fünftel mehr, so sind es 19 % (zu zweit 31 %)
    LOESCHER: { teller: { mal: 1.3, name: 'Espuma' }, sahne: ['Espuma!', 'Endlich. Espuma.', 'Espuma! Wie in Barcelona!'] },      // Feuerlöscher: Schaum auf dem Teller ist hier grosse Kunst
    GRIFF: { kartoffel: 2 },      // 13 Gerichte auf zwei Brettern: Vom selben Gemüse bleibt lieber weniger liegen
  },
  gaeste: GAESTE,
  gerichte: null,                 // stehen in GERICHTE in daten.js
};
