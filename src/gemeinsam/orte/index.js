// Die Orte der Laufbahn (Version 16): Die Muncler AG fängt an einer Raststätte an und arbeitet sich bis ins Fünfsternhaus hoch.
// Die Reihenfolge ist fest. Plan mit Geschichte, Abläufen und Kniffen: docs/ORTE.md. Bilder: docs/bilder/orte/.
// Je Ort eine Datei mit dem, was dort gilt. Die Figuren der Gäste baut der zweite Agent in src/spiel/orte/<id>/figuren.js.
import { AUSFAHRT } from './ausfahrt.js';
import { CHILBI } from './chilbi.js';
import { MENSA } from './mensa.js';
import { OCHSEN } from './ochsen.js';
import { HUETTE } from './huette.js';
import { HOCHZEIT } from './hochzeit.js';
import { ZUG } from './zug.js';
import { CUISINE } from './cuisine.js';
import { LAGER } from './lager.js';
import { PROBEN } from '../proben/index.js';
import * as BASIS from '../daten.js';
import { eintragen, planVon, PLAN } from '../grundriss.js';

/** Die Laufbahn von unten nach oben */
export const LEITER = [AUSFAHRT, CHILBI, MENSA, OCHSEN, HUETTE, HOCHZEIT, ZUG, CUISINE];
/** Alles, was gebaut und geladen wird wie ein Ort: die acht der Laufbahn und die Lagerhalle, in der man vor jeder Schicht wartet */
const ALLE = [...LEITER, LAGER, ...PROBEN];      // dazu die Versuche (../proben/)
export const ORTE = Object.fromEntries(ALLE.map((o) => [o.id, o]));
/** Hier endet die Laufbahn, und hier spielt alles, was keinen Ort nennt */
export const FINALE = 'cuisine';
export const ort = (id) => ORTE[id] || ORTE[FINALE];
/** In wessen Räumen dieser Ort spielt: Ein Versuch leiht sie sich (../proben/), jeder andere hat seine eigenen */
export const kulisse = (id) => ORTE[id]?.kulisse || id;
/** Wer an einem Ort als Gast kommen kann: die eigenen und die, die von anderen Orten herüberkommen (dazu) */
export const gaesteVon = (id) => { const o = ort(id), alle = LEITER.flatMap((x) => x.gaeste); return o.gaeste.concat((o.dazu || []).map((f) => alle.find((g) => g.figur === f)).filter(Boolean)); };

/**
 * Der n-te Abend der Laufbahn (ab 1): an welchem Ort, der wievielte dort, und ob danach weitergezogen wird.
 * nurGebaut: Orte auslassen, die es im Spiel noch nicht gibt. So bleibt die Laufbahn spielbar, während Ort um Ort dazukommt.
 */
export function stufe(n, nurGebaut = false) {
  let rest = Math.max(1, Math.floor(n));
  for (const o of LEITER) { if (nurGebaut && !o.gebaut) continue; if (rest <= o.abende) return { ort: o.id, abend: rest, von: o.abende, letzter: rest === o.abende }; rest -= o.abende; }
  return { ort: FINALE, abend: rest, von: Infinity, letzter: false };
}

/** Der nächste Abend der Laufbahn nach dem n-ten (gezählt über alle acht Orte), an einem Ort, den es schon gibt. n = 0: der erste */
export function naechsteStufe(n) { let m = Math.max(0, Math.floor(n)) + 1; while (!ORTE[stufe(m).ort].gebaut) m++; return m; }

// ---------- Was an einem Ort gilt ----------
for (const o of ALLE) { const p = o.probe ? planVon(o.kulisse) : o.plan; if (p) eintragen(o.id, o.probe ? { ...p, ...o.umbau } : p); }      // ein Versuch bekommt seinen eigenen Abzug vom Grundriss seiner Kulisse. umbau: was darin anders steht
// Die Vorgabe ist das Finale: Tische, Wein, Hummer, Küchenbesichtigung, Kritiker, Sonderwünsche, alle Geräte
const VORGABE = { ausgabe: 'tisch', wein: true, getraenk: null, hummer: true, kontrolle: true, kritiker: true, wuensche: true, feilschen: true, schuld: true, zielhilfe: true, luft: true, gruss: true, schlacht: true, dackel: true, speisekarte: true, flink: false, roesti: false, laden: Object.keys(BASIS.GERAETE), tagesmenue: null };
const REGELN = Object.fromEntries(ALLE.map((o) => [o.id, { ...VORGABE, ...(o.probe ? { feilschen: false, schuld: false, zielhilfe: false, luft: false, gruss: false, schlacht: false, dackel: false, speisekarte: false } : {}), ...o.regeln, haken: o.haken }]));      // haken: Regeln der Kueche, die in einem Versuch anders laufen
export const regeln = (id) => REGELN[id] || REGELN[FINALE];
// Zahlen und Texte: daten.js, und darüber das, was der Ort anders will. Tabellen mit Einträgen je Makel oder Lage werden Eintrag um Eintrag gemischt
const TIEF = ['MAKEL', 'ENTSETZT', 'SAALWURF', 'ABSCHIED', 'UNGEDULD', 'ZEILEN', 'GERAET', 'FEILSCHEN', 'GRIFF', 'LETZTER', 'HAUBE', 'LOESCHER', 'LUFT', 'GRUSS', 'SCHLACHT', 'DACKEL', 'SPEISEKARTE'], DATEN = {};
function mische(a, b) { const aus = { ...a }; for (const k in b) aus[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a?.[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? mische(a[k], b[k]) : b[k]; return aus; }
/** Alle Zahlen und Texte, wie sie an diesem Ort gelten */
/** Dasselbe für den Ort, der gerade gilt (amOrt): für alles, was keinen Zustand zur Hand hat */
export const hier = () => datenVon(PLAN.id);
/** Wie spät es am Ort ist, in Stunden. Ein Abend dauert vier Stunden; in der Mensa wird bis zwölf vorgekocht (z.zwoelf), dann läuft der Mittag bis eins */
export function stunde(z, weiter) { const D = datenVon(z.ort), M = D.MITTAG; if (!M) return (ORTE[z.ort]?.uhr ?? 19) + Math.min(weiter ? Infinity : 4, (z.t / D.ABEND.dauer) * 4); return z.t < z.zwoelf ? M.uhr[0] + (12 - M.uhr[0]) * (z.t / z.zwoelf) : 12 + (M.uhr[1] - 12) * Math.min(1, (z.t - z.zwoelf) / Math.max(1, D.ABEND.dauer - z.zwoelf)); }
export function datenVon(id) { const o = ort(id); return (DATEN[o.id] ||= { ...BASIS, ...Object.fromEntries(Object.entries(o.daten || {}).map(([k, v]) => [k, TIEF.includes(k) ? mische(BASIS[k], v) : v])) }); }
/** Die Gerichte, die an diesem Ort auf der Karte stehen können */
export const gerichteVon = (id) => { const von = (o) => Object.keys(BASIS.GERICHTE).filter((g) => (BASIS.GERICHTE[g].ort || FINALE) === o), l = ort(id).speisen || von(kulisse(ort(id).id)); return l.length ? l : von(FINALE); };      // speisen: was ein Versuch auf die Karte setzt; ein Ort, der noch keine eigenen hat, kocht die des Finales
