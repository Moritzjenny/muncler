// Der Letzte des Abends: Ist Feierabend und fast alles gegessen, geht die Tür noch einmal auf. Überall sonst ist schon zu, darum zahlt er das Doppelte. Hinter ihm kommt niemand mehr: ein Gast, ein Teller, und die ganze Küche schaut zu.
// So hört eine Schicht mit ihrem Höhepunkt auf statt mit dem Warten, bis alle aufgegessen haben: Er fängt doppelt so teuer an und hält etwas mehr aus, also wird seiner oft der teuerste Teller, und er fällt am weitesten.
//
// Die Kueche ruft: letzterKommt (nach Feierabend jeden Schritt), letzterWer (statt dass irgendwer kommt), letzterDa (sobald er in der Tür steht), letzterMal (so viel mehr zahlt er), letzterVorher (ab wann sonst niemand mehr kommt), letzterFehlt (ob er noch kommt), letzterAufraeumen.
// In der Mensa ist es der Letzte aus der Schlange, im Speisewagen, wer als Letzter zusteigt: Dort kommt niemand zusätzlich. An der Hochzeit und in den Versuchen gibt es ihn nicht.
// Er nimmt wirklich irgendetwas (nimmtAlles): Auf seinem Zettel steht kein Gericht, und es zählt jeder Teller, auf dem etwas liegt. Eine rohe Kartoffel, drei Zitronenschnitze, der Rest von vorhin: Er zahlt dafür, was das Teuerste auf der Karte kostet, zweimal. Nur was verbrannt ist oder am Boden lag, sieht er noch.
// Zustand: gast.letzter = true, gast.egal = { preis, statt }: So viel ist ihm der Teller wert, und das hier kocht der Pfeil, wenn wirklich nichts mehr da ist. Nur in der Küche: k.letzter: seine Nummer, k.letzterRuft: Der nächste neue Gast ist er, k.letzterAb: Wann es die Küche wieder versucht, wenn gerade kein Platz frei ist.
import { regeln, datenVon, gaesteVon, gerichteVon } from './orte/index.js';
import { istKind } from './feilschen.js';

const zahlen = (z) => datenVon(z.ort).LETZTER;
/** Gibt es ihn hier? */
export const hatLetzten = (z) => { const R = regeln(z.ort); return R.feilschen && R.ausgabe !== 'fest'; };
/** So viele Sekunden vor Feierabend kommt sonst niemand mehr, solange noch jemand da ist */
export const letzterVorher = (z, n) => (hatLetzten(z) ? zahlen(z).vorher * (datenVon(z.ort).ABEND.pause?.[n] || 0) : 0);
/** Kommt er noch? Der Stammtisch wartet mit dem Zahlen auf ihn */
export const letzterFehlt = (k) => hatLetzten(k.z) && !k.letzter && k.letzterAb < Infinity;
/** So viel mehr zahlt er */
export const letzterMal = (z, g) => (g?.letzter ? zahlen(z).mal : 1);
/** Nimmt er hier wirklich alles? In der Mensa und im Speisewagen hat jedes Gericht sein eigenes Geschirr, dort bestellt er von der Karte */
export const nimmtAlles = (z) => hatLetzten(z) && ['schiene', 'klappe', 'tisch', 'glocke'].includes(regeln(z.ort).ausgabe) && !datenVon(z.ort).FAHRT;
export function letzterAufraeumen(k) { k.letzter = null; k.letzterRuft = false; k.letzterAb = 0; k.aus = null; k.klingtAus = false; }
/** Wer es ist: irgendjemand, der hier isst und gerade nicht da ist. Kein Kind, das hätte nur sein Taschengeld dabei */
export function letzterWer(k) {
  const z = k.z, alle = gaesteVon(z.gastOrt || z.ort).filter((g) => !g.stamm && !istKind(z, g)), neue = alle.filter((g) => !Object.values(z.gaeste).some((x) => x.figur === g.figur)), wer = k.wahl(neue.length ? neue : alle);
  return { name: wer.name, figur: wer.figur, zeichen: wer.zeichen || 'A', letzter: true };
}
/** Er steht in der Tür */
export function letzterDa(k, g) {
  const z = k.z, L = zahlen(z); k.letzter = g.id; g.letzter = true; if (!z.fahrt) { g.geduld *= L.geduld; g.geduldMax *= L.geduld; }
  if (nimmtAlles(z)) { const G = datenVon(z.ort).GERICHTE, karte = (z.karte.length ? z.karte : gerichteVon(z.ort)).filter((x) => !G[x].caquelon); if (karte.length) { g.egal = { preis: Math.max(...karte.map((x) => G[x].preis)), statt: karte.slice().sort((a, b) => G[a].teile.length - G[b].teile.length || G[a].preis - G[b].preis)[0] }; g.gericht = 'irgendetwas'; delete g.wunsch; delete g.teile; } }
  k.neu('gaeste/' + g.id); k.ereignis('letzter', { g: g.id, name: g.name, egal: !!g.egal }); k.sagt(g, k.wahl(L.sagt), 4.5);
}
/** Neue Gäste kommen keine mehr. Warten höchstens noch «hungrig» auf ihr Essen, kommt er, sonst spätestens «spaet» Sekunden nach Feierabend (an der Raststätte erst, wenn der Reisecar weg ist). Findet er keinen Platz, versucht er es gleich noch einmal; ist dann niemand mehr da, ist Schluss. Liefert true, wenn er eben gekommen ist */
export function letzterKommt(k) {
  const z = k.z; if (k.letzter || z.fahrt || z.car || k.uhr < k.letzterAb || !hatLetzten(z) || (k.hungrige() > zahlen(z).hungrig && z.t < datenVon(z.ort).ABEND.dauer + zahlen(z).spaet)) return false;
  k.letzterAb = k.uhr + 1; k.letzterRuft = true; try { k.neuerGast(); } finally { k.letzterRuft = false; } return !!k.letzter;
}
/** Hat er bezahlt, und will er nichts mehr? An der Schiene zahlt man vor dem Essen, am Tisch danach */
const satt = (g) => g.heim || g.zustand === 'geht' || (!!g.schiene && ['zumPlatz', 'isst', 'zurueckgeben'].includes(g.zustand));
/** Nach Feierabend: Wer noch etwas will oder noch nicht bezahlt hat. Der Stammtisch zählt nicht, der bleibt ohnehin */
export const nochDran = (z) => Object.values(z.gaeste).filter((g) => !g.fest && !satt(g));
/** Auf so viele muss die Küche noch warten: vor Feierabend auf jeden, der da ist, danach nur noch auf die, die noch nicht bezahlt haben */
export const nochDa = (k, schluss) => Object.values(k.z.gaeste).filter((g) => (schluss ? !satt(g) : !g.heim)).length + (k.z.car ? 1 : 0);
/** Feierabend, und alle, auf die man noch wartet, essen schon: So viel schneller essen sie dann. Wer noch etwas zu trinken will, bekommt seine Zeit */
export const schlingt = (k, g) => (k.klingtAus && !(g.durst && !g.glas) ? zahlen(k.z).schlingt : 1);
/** Jeden Schritt, sobald niemand mehr kommt. Liefert true, wenn die Schicht vorbei ist: ein paar Sekunden nachdem der Letzte bezahlt hat, damit man noch hört, was er sagt */
export function ausklang(k) {
  const z = k.z, da = nochDa(k, true); k.klingtAus = Object.values(z.gaeste).every((g) => satt(g) || g.zustand === 'isst'); if (da) { k.aus = null; return false; } k.aus ??= z.t + (datenVon(z.ort).STAMM ? 0 : zahlen(z).aus); return z.t >= k.aus;      // Am Stammtisch ist die Pause schon vorbei: Er zahlt als Letzter und bleibt danach noch einen Augenblick sitzen (STAMM.schluss)
}
