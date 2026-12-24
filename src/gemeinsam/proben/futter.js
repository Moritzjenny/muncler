// Versuch 5 «Bitte nicht füttern!»: eine gewöhnliche Schicht an der Raststätte, nur kommt Wienerli (dackel.js) hier immer, und gleich zu Beginn.
// Im Hauptspiel ist er bloss jede zweite oder dritte Schicht da. Wer ihn ausprobieren will, soll nicht auf ihn warten müssen.
import { AUSFAHRT } from '../orte/ausfahrt.js';
import { versuch } from './bauen.js';

export const FUTTER = versuch(AUSFAHRT, {
  wieImSpiel: true,
  id: 'probe-futter', name: 'Bitte nicht füttern!', art: 'Versuch 5', kurz: 'Ein Dackel auf Diät und eine Küche voller Kartoffeln. Jeder Bissen macht ihn länger.',
  licht: 'Mittag, ein Hund kommt zu Besuch', kniff: 'Er schaut. Er schaut einfach nur.', ankunft: 'Frau Tüpfli lässt ihren Dackel eine Weile da. Er ist auf Diät. Was auch immer er euch erzählt: Er LÜGT.',
  regeln: { dackel: 'immer', feilschen: true, schuld: true, zielhilfe: true, luft: true, gruss: true, schlacht: true, speisekarte: true, kontrolle: false, kritiker: false, laden: [] },      // sonst gilt alles wie im Hauptspiel
});
