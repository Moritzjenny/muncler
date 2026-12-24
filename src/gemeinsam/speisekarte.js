// «Bestellt / Bekommen» (Version 30): Jeder Gast hat eine Speisekarte in der Hand, und darauf ist ein Hochglanzbild von dem, was er bestellt hat. Kommt sein Teller, vergleicht er: Karte, Teller, Karte,
// Teller. Stimmt etwas nicht, dreht er die Karte um, hält sie neben den Teller, und erst dann fragt er (kueche.js: nachfragen). Je schlimmer der Teller, desto länger schaut er.
// Stimmt alles, genügt ihm ein Blick: Er strahlt und wirft die Karte weg (genauso). Schaut er ein zweites Mal hin, hat er etwas gemerkt.
// Wer zu lange warten muss, isst die Speisekarte, Ecke um Ecke (g.bisse: 0 bis 3). Ist seine Geduld am Ende, hat er sie ganz gegessen, und er geht: Er ist ja jetzt satt. So sieht man jedem an, wie es
// um ihn steht, und zwar von der Küche aus. Es kostet nichts, was es nicht vorher schon gekostet hat.
// Die Frage ist vom ersten Augenblick an gestellt (k.fragen). Gezeigt wird sie erst, wenn er fertig verglichen hat: Eine Nachricht mit «verzoegert» kommt beim Spieler so viele Sekunden später an (netz.js).
// Zustand: g.vergleich = { ab, dauer, n }: Seit ab vergleicht er, dauer Sekunden lang, und n Mal geht sein Blick dabei hin und her. Danach hält er die Karte neben den Teller, bis er eine Antwort hat. gut: Es stimmt alles (2: Es ist sogar mehr darauf als bestellt).
// Das Bild dazu macht src/spiel/kartenbild.js, das Foto src/spiel/gerichtefoto.js. Zahlen und Sprüche: SPEISEKARTE in daten.js, an und aus mit regeln.speisekarte. Geprüft in test/speisekarte.test.mjs
import { regeln, datenVon } from './orte/index.js';
import { istKind } from './feilschen.js';
import { zusatz } from './luxus.js';

const R3 = (x) => Math.round(x * 1000) / 1000, gross = (t) => t[0].toUpperCase() + t.slice(1);
const zahlen = (z) => datenVon(z.ort).SPEISEKARTE;

/** Wer hat eine Speisekarte in der Hand? Wer etwas davon bestellt. Der Stammtisch kennt sie auswendig, der Kondukteur ist im Dienst, und wer nur mitisst, schaut dem andern hinein */
export const hatKarte = (z, g) => !!regeln(z.ort).speisekarte && !!g && !g.fest && !g.dienst && !g.bei && !!datenVon(z.ort).GERICHTE[g.gericht];
/** Vor der Schicht: Wie oft hier heute schon gefragt wurde. Der wievielte Spruch dran ist (dran, reihum), bleibt über die Schichten hinweg */
export const kartenAufraeumen = (k) => { k.karten = { fragen: 0, probiert: false, dran: k.karten?.dran || {} }; };
const reihum = (k, was, l) => l[(k.karten.dran[was] = (k.karten.dran[was] ?? (k.z.abend || 1) - 2) + 1) % l.length];      // gewürfelt wird hier nicht: So kommt jeder Spruch dran, bevor einer zum zweiten Mal kommt

/** Er vergleicht. Liefert, wie viele Sekunden es dauert, bis er fragt. offen: was ihm auffällt */
export function vergleicht(k, g, offen) {
  const z = k.z; if (!hatKarte(z, g)) return 0; const P = zahlen(z), n = g.makel.zumutung ? P.mal[1] : Math.min(P.mal[1], P.mal[0] + offen.length - 1), dauer = R3(P.vor + n * P.blick + P.nach);
  g.vergleich = { ab: R3(z.t), dauer, n }; k.neu('gaeste/' + g.id); return dauer;
}
/** Es stimmt alles: ein Blick aufs Bild, einer auf den Teller, und er strahlt. Erst dann geht es ums Geld, denn sonst springt der Zettel mit dem Preis davor, und niemand sieht, dass es genau richtig war. Liefert, wie viele Sekunden das dauert (0: Er hat keine Karte, er liegt am Boden, oder er sieht nicht, was auf dem Teller ist) */
export function genauso(k, g) {
  const z = k.z; if (!hatKarte(z, g) || g.liegt > 0 || g.teller.krebs || g.teller.schaum > 0 || g.nase > z.t || g.blind > z.t) return 0; const P = zahlen(z), G = P.genau, dauer = R3(P.vor + P.blick + G.nach), mehr = !!zusatz(z, g.teller), art = istKind(z, g) ? 'kind' : mehr ? 'mehr' : 'sagt';
  g.vergleich = { ab: R3(z.t), dauer, n: 1, gut: mehr ? 2 : 1 }; k.neu('gaeste/' + g.id); k.sagt(g, reihum(k, 'genau-' + art, G[art]), 2.6, dauer); return R3(dauer + G.strahlt);
}
/** Er hat eine Antwort, oder er will es gar nicht mehr wissen */
export const verglichen = (k, g) => { if (g.vergleich) { delete g.vergleich; k.neu('gaeste/' + g.id); } };

// Sprüche übers Bild kommen zu denen des Orts dazu. Die Liste bleibt dieselbe, damit k.wahl weiss, welche schon dran waren
const listen = new Map();
function dazu(sonst, neue, art) { const da = listen.get(sonst) || new Map(); listen.set(sonst, da); if (!da.has(art)) da.set(art, [...neue, ...sonst]); return da.get(art); }
/** Aus welchen Sprüchen er wählt. art: der Makel, oder entsetzt, leer, lob. sonst: was der Ort dafür hat. Hat er die Karte schon angeknabbert, sagt er einmal, wie sie geschmeckt hat */
export function spruchliste(k, g, art, sonst, m) {
  const z = k.z; if (!hatKarte(z, g)) return sonst; const P = zahlen(z);
  if (art === 'lob') return dazu(sonst, g.bisse ? P.lobBiss : P.lob, g.bisse ? 'lobBiss' : 'lob'); if (art === 'entsetzt' || art === 'leer') return dazu(sonst, P[art], art);
  if (g.bisse && !k.karten.probiert) { k.karten.probiert = true; return P.probiert; } if (m?.wunsch) return sonst;
  const l = (P.frage[art] || []).filter((t) => m?.z || !t.includes('{')); return istKind(z, g) ? dazu(sonst, [...P.kind, ...l], 'kind-' + art + !m?.z) : dazu(sonst, l, art + !m?.z);
}
/** Setzt ein, worum es geht: «Zeigen Sie mir auf dem Bild eine Gurke.» */
export const einsetzen = (k, text, m) => (m?.z ? gross(text.replaceAll('{ein}', datenVon(k.z.ort).ZUTATEN[m.z].ein)) : text);

/** Jede zweite Frage: An der Stelle eines falschen Namens steht eine freche Antwort. Sie zieht in der Hälfte der Fälle, egal, was auf dem Teller liegt. Liefert { i: an welcher Stelle, n: welche } oder null */
export function frecheAntwort(k, g, namen, richtig) {
  if (!hatKarte(k.z, g) || k.karten.fragen++ % 2 === 0) return null; const P = zahlen(k.z), i = [0, 1, 2].find((j) => j !== richtig), n = P.frech.indexOf(reihum(k, 'frech', P.frech)); namen[i] = P.frech[n].sagt; return { i, n };
}
/** Hat sie gezogen? Und was er dazu meint */
export function frechGesagt(k, frech, f) { const P = zahlen(k.z), F = P.frech[f.frech.n], gut = k.r() < (frech ? P.frechEntsetzt : P.frechChance); return { gut, satz: reihum(k, (gut ? 'ja' : 'nein') + f.frech.n, gut ? F.ja : F.nein) }; }

/** Hat er gerade anderes im Kopf (oder auf dem Kopf)? */
const abgelenkt = (z, g) => g.gafft || g.gruss || g.rache || g.liegt > 0 || g.traeger || g.fliegt || g.blind > z.t || g.nase > z.t;
/** Er wartet auf sein Essen, und die Geduld wird weniger. U: Von da an ist er ungeduldig. Liefert true, wenn er gerade zubeisst */
export function knabbert(k, g, U) {
  const z = k.z; if (!hatKarte(z, g) || g.bisse >= 3 || abgelenkt(z, g)) return false; const P = zahlen(z), u = g.geduld / g.geduldMax, n = u <= P.biss[1] ? 3 : u <= U ? 2 : u <= P.biss[0] ? 1 : 0; if (n <= (g.bisse || 0) || z.t < (g.kaut || 0)) return false;
  g.bisse = (g.bisse || 0) + 1; g.kaut = R3(z.t + P.kaut); k.neu('gaeste/' + g.id); k.ereignis('karteBiss', { g: g.id, n: g.bisse }); const l = P.bissSagt[g.bisse], satz = l && reihum(k, 'biss' + g.bisse, l); if (satz) k.sagt(g, satz, 2.6); return true;      // beim zweiten Mal sagt er ohnehin etwas: Ihm dauert es zu lange (geduldig)
}
/** Er hat sie ganz gegessen und geht. null: hat er nicht */
export function satt(k, g) { if (!(g.bisse >= 3) || !hatKarte(k.z, g)) return null; k.zahlen.karten = (k.zahlen.karten || 0) + 1; k.kartenGast = g.name; return reihum(k, 'satt', zahlen(k.z).satt); }
/** Für die Zeitung: Heute hat jemand die Speisekarte gegessen */
export const kartenZeile = (k) => (k.zahlen.karten ? reihum(k, 'zeile', zahlen(k.z).zeile).replaceAll('{gast}', k.kartenGast) : null);
