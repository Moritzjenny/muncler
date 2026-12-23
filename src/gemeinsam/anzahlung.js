// Anzahlungen: Jeder Ort der Laufbahn ausser der Raststätte kostet Geld aus der gemeinsamen Kasse, und erst dann geht es dorthin weiter (Preise und Verpächter: ANZAHLUNG und WIRTE in daten.js).
// Zustand: z.bezahlt, die Orte, die euch gehören (die Raststätte immer). Bezahlt wird in der Lagerhalle mit { t: 'anzahlen', ort } (lager.js), und die Reihenfolge ist frei.
// Die Laufbahn hängt am Geld: Nach dem letzten Abend eines Orts geht es an den nächsten, der euch gehört. Gehört euch keiner weiter oben, bleibt ihr, wo ihr seid, und die Abende zählen dort weiter.
import { ANZAHLUNG, WIRTE } from './daten.js';
import { LEITER, stufe, naechsteStufe } from './orte/index.js';

/** So viel kostet dieser Ort. 0: Er ist nicht zu haben (die Raststätte gehört euch schon, der Rest ist kein Ort der Laufbahn) */
export const preis = (ort) => (typeof ort === 'string' && Object.hasOwn(ANZAHLUNG, ort) && LEITER.some((o) => o.id === ort && o.gebaut) ? ANZAHLUNG[ort] : 0);
/** So viel davon hat der Verpächter noch dabei, wenn er am ersten Abend essen kommt (WIRTE: rest): Den Rest hat er schon ausgegeben (weg) */
export const wirtGeld = (ort) => Math.round((ANZAHLUNG[ort] * (WIRTE[ort]?.rest ?? 1)) / 10) * 10;
/** Eine Liste von Orten, sauber und in der Reihenfolge der Laufbahn. Die Raststätte gehört immer dazu */
export const eigene = (l) => LEITER.filter((o, i) => !i || (Array.isArray(l) && l.includes(o.id))).map((o) => o.id);
export const gehoert = (z, ort) => eigene(z.bezahlt).includes(ort);
/** Der wievielte Abend der Laufbahn der erste an diesem Ort ist */
export function ersteStufe(ort) { let n = 1; for (const o of LEITER) { if (o.id === ort) return n; n += o.abende; } return 1; }
/** Alte Spielstände wissen noch nichts von Anzahlungen: Alles bis und mit dem Ort, den man sich schon erspielt hat, gilt als bezahlt */
export const orteBis = (n) => LEITER.slice(0, LEITER.findIndex((o) => o.id === stufe(n).ort) + 1).map((o) => o.id);
/** Worauf gespart wird: der billigste Ort, der euch noch nicht gehört. hat: die Kasse samt dem, was heute schon hereinkam, fehlt: so viel noch. null: Es gehört euch alles */
export function sparziel(z) {
  const l = LEITER.map((o) => o.id).filter((o) => preis(o) && !gehoert(z, o)).sort((a, b) => preis(a) - preis(b)); if (!l.length) return null;
  const hat = z.kasse + (z.phase === 'abend' ? z.geld : 0); return { ort: l[0], preis: preis(l[0]), hat, fehlt: Math.max(0, preis(l[0]) - hat) };
}
/** Was nach dieser Schicht dran ist: { stufe, ort, abend }. Zuerst die übrigen Abende am selben Ort, dann der nächste Ort, der euch gehört. Ohne Stufe (freies Spiel, Versuche) bleibt man immer */
export function danach(z) {
  if (!z.stufe) return { stufe: 0, ort: z.gastOrt || z.ziel || z.ort, abend: z.abend + 1 };
  const s = stufe(z.stufe), hoeher = s.letzter ? LEITER.slice(LEITER.findIndex((o) => o.id === s.ort) + 1).find((o) => o.gebaut && gehoert(z, o.id)) : null; if (s.letzter && !hoeher) return { stufe: z.stufe, ort: s.ort, abend: z.abend + 1 };
  const n = hoeher ? ersteStufe(hoeher.id) : naechsteStufe(z.stufe), d = stufe(n); return { stufe: n, ort: d.ort, abend: d.abend };
}
/** Schweizer Zahlen: 10'000 */
export const franken = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, "'");
/** Was ein Browser beim Start in der Tasche hat: gemerkt ist die Liste von früher, fehlt sie (alter Spielstand), zählt, wie weit man schon war */
export const vonFrueher = (gemerkt, n) => (Array.isArray(gemerkt) ? eigene(gemerkt) : orteBis(n));
