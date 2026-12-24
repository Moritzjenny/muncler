// Feilschen: Steht der Teller vor dem Gast, greift er danach, und dann gilt der Preis auf dem Zettel. Wer vorher «Teurer!» sagt, macht das Essen um vierzig Prozent teurer, und die Hand
// zuckt zurück. Dafür erschrickt der Gast, jedes Mal mehr. Wird es ihm zu viel, setzt die Musik aus, und er fällt um wie ein Brett, am liebsten in die Schlange hinter sich. Wer gerade
// daneben vor seinem Teller steht, kauft vor Schreck sofort, zum Doppelten. Wer umgefallen ist, steht wieder auf, wenn man ihn weckt: mit Ketchup oder mit irgendetwas an den Kopf.
// Solange er liegt, vergisst er: Der Preis auf seinem Zettel sinkt mit jeder Sekunde (vergisst), und der letzte Druck, der ihn umgehauen hat, zählt gar nicht erst. Wer schnell weckt, rettet das meiste.
// Danach steht er noch wackelig da (wackelt), und beim dritten Mal geht er heim. So ist Umfallen lustig, aber nie die beste Rechnung.
// Jeder hält verschieden viel aus (nerven). Das steht nirgends, man sieht es ihm an. Ausser den Steinernen, denen sieht man gar nichts an, und den Mimosen, die sterben schon beim ersten Mal (gesicht).
// Wie weit einer fliegt, sagt der Preis (wucht): Für zwanzig Franken sackt er zusammen, für hundert räumt er die Schlange ab.
//
// Der Verpächter (g.wirt): Wer einen Ort eben erst angezahlt hat, bekommt ihn am ersten Abend dort zu Gast. Euer Geld hat er noch dabei (tasche), und mit sechs Mal «Teurer!» gehört es wieder euch (sprung).
// Fällt er vorher um, weiss er von nichts mehr, und der Preis fängt wieder unten an.
//
// «BUH!» hinter seinem Rücken (oder ins Gesicht) ist ein «Teurer!» ohne Knopf: Vor Schreck sagt er zu allem Ja, nur erschrickt er dabei mehr (buh).
//
// Die Kueche ruft: feilAuf (der Teller steht vor ihm), feilTun (Knopf), feilSchritt (jedes Bild, je Gast), feilWelt (jedes Bild, einmal), feilAntwort (die Ausrede sass oder nicht).
// Die Rechnung der Hochzeit am See (f.rechnung, rechnung.js) spielt nach denselben Regeln: Dort kommt mit jedem Druck ein Posten dazu, und umgefallen wird mit der ganzen Polonaise.
// Zustand: g.feil = { grund, mal, n, preis, seit, dauer, schreck, am, nerven, frage, faellt, liegt, auf, um }. grund: was der Teller ihm wert ist, mal: wie viel teurer er schon ist,
// seit und dauer: ab wann und wie lange er greift, schreck: so erschrocken war er zur Zeit am (es verfliegt), faellt: Dann kippt er, liegt: So lange kann man ihn wecken, um: wie oft schon,
// tasche: Mehr hat er nicht dabei, sprung: So viel teurer wird es bei ihm jedes Mal, schritt: So viel teurer macht ihn der nächste Druck (jedes Mal anders, und es steht auf dem Knopf),
// weiss: So viel vom Aufschlag wusste er noch, als man ihn weckte
// lehre: Vor ihm steht jemand, der noch nie gefeilscht hat. Seine Hand bleibt gleich einmal stehen (halt, arm)
// gebannt: Seit dann steht seine Hand still, weil er ins Feuer schaut (brenner.js). So lange hört er nichts, er erschrickt nicht, und er greift nicht zu
// Mit Schaum vom Feuerlöscher im Gesicht (g.blind) hört er alles, sieht aber den Zettel nicht: Dann gilt loescher.js. sieht: Er liest ihn gerade, und so lange hört auch er nichts
import { haengt, haeltInne } from './nase.js';
import { STATIONEN, PLAN, STUHL, freihalten } from './grundriss.js';
import { regeln, datenVon } from './orte/index.js';
import { luxusVerkauft, hungrig, zusatz } from './luxus.js';
import { muehleNiest, muehleVerkauft } from './muehle.js';
import { blindKlack, schaumSchritt, drohtBlind, blindUm } from './loescher.js';
import { franken } from './anzahlung.js';
import { erschuettert } from './gruss.js';
import { zahlerin, postenDazu, rechnungVergessen, rechnungBezahlt, rechnungVater } from './rechnung.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text });
const zahlen = (z) => datenVon(z.ort).FEILSCHEN;

/** Kinder haben nur ihr Taschengeld, sie fallen nicht um, und kein Hummer zwickt sie */
export const istKind = (z, g) => zahlen(z).kinder.includes(g.figur);
/** Mit wem man das Feilschen lernt: Er hat Geld, und man sieht ihm an, wie es ihm geht */
export const leichterGast = (z, g) => !istKind(z, g) && gesicht(g.figur, zahlen(z)) !== 'stein';
/** So erschrocken ist er jetzt: 0 ruhig, ab 100 fällt er um. Es verfliegt mit der Zeit */
export const schreck = (f, t, P) => Math.max(0, f.schreck - Math.max(0, t - f.am) * P.verfliegt);
/** Wie weit seine Hand schon ist: 0 bei sich, 1 am Teller */
export const griff = (f, t) => (f.frage || f.faellt || f.liegt || f.auf ? 0 : f.niest || t < f.halt ? f.arm : Math.max(0, Math.min(1, ((f.gebannt ?? t) - f.seit) / f.dauer)));      // halt, niest: Solange gemahlen wird, schaut er zu (muehle.js)
/** Was man ihm ansieht: stein (nichts), mimose (alles, und viel zu früh) oder null (wie es ihm geht) */
export const gesicht = (figur, P) => (P.stein.includes(figur) ? 'stein' : P.mimose.includes(figur) ? 'mimose' : null);
/** So sehr haut es ihn um: 0 für ein paar Franken, 1 für ein kleines Vermögen */
export const wucht = (preis, P) => Math.max(0, Math.min(1, (preis - P.wucht[0]) / (P.wucht[1] - P.wucht[0])));
const zwischen = ([a, b], u) => a + (b - a) * u;
/** Solange er am Boden liegt, vergisst er den Preis. So viel vom Aufschlag weiss er noch: 1 alles, 0 nichts mehr. Hat ihn der ganze Preis auf einmal umgehauen (loescher.js), geht das im Nu */
const merkt = (f, t, P) => { const [ab, bis] = f.traum ? P.traum : P.vergisst; return 1 - Math.max(0, Math.min(1, (t - (f.liegt - P.liegt) - ab) / (bis - ab))); };
/** Der Verpächter vergisst immer alles, und die Rechnung der Hochzeit hat eigene Regeln */
export const sinkt = (f) => !!f.liegt && !f.tasche && !f.rechnung;
const malNoch = (f, t, P) => 1 + (f.mal - 1) * merkt(f, t, P);
/** Was er zahlen würde, wenn man ihn jetzt weckt */
export const nochWert = (f, t, P) => (sinkt(f) ? Math.max(1, Math.round(f.grund * malNoch(f, t, P))) : f.preis);
/** Um wie viel der nächste Druck ihn teurer macht: im Schnitt mal P.mal, einmal weniger, einmal mehr. Es steht auf dem Knopf, und ein grosser Sprung erschreckt mehr als ein kleiner */
export const naechster = (k, P) => R3(P.mal ** zwischen(P.streut, k.r()));
/** Kurz vor Ladenschluss zählt jedes «Teurer!» doppelt, erschreckt ihn aber nur anderthalbmal so sehr: Es soll ein Geschenk sein und keine Falle */
export const ladenschluss = (z) => { const D = datenVon(z.ort); return D.FEILSCHEN.schluss > 0 && z.phase === 'abend' && z.t > D.ABEND.dauer - D.FEILSCHEN.schluss; };
/** So oft zählt ein «Teurer!» jetzt. Beim letzten Gast nur einmal, obwohl Ladenschluss ist: Er zahlt ohnehin das Doppelte (letzter.js), und mit kleinen Schritten bleibt es länger spannend */
const zaehlt = (z, f) => (ladenschluss(z) && !f.letzter ? 2 : 1);
/** Der nächste Druck: um so viel teurer (faktor), so gross ist der Aufschlag danach (mal), und so sehr erschreckt es jemanden mit gewöhnlichen Nerven (stoss). Grosse Sprünge erschrecken mehr als kleine */
export function druck(z, f) {
  const P = zahlen(z), n = zaehlt(z, f), faktor = f.sprung || f.schritt || P.mal, mal = f.mal * faktor ** n; return { faktor, mal, stoss: (P.schreck + P.je * Math.log2(f.tasche ? P.mal ** (f.n + 1) : mal)) * (f.sprung ? 1 : Math.log(faktor) / Math.log(P.mal)) * (n > 1 ? 1.5 : 1) };
}
/** Wo sein Schreck nach dem nächsten Druck stünde, hätte er gewöhnliche Nerven und einen gewöhnlichen Tag. Danach färbt sich der Zettel. Weiss und Gelb halten immer, Rot ist eine Wette (gemessen: zwei von drei fallen um), und genauer weiss es niemand */
export const droht = (z, f, t) => (f.tastet || f.blinde ? drohtBlind(z, f) : schreck(f, t, zahlen(z)) + druck(z, f).stoss);
/** Was auf dem Zettel stünde, wenn jetzt jemand «Teurer!» sagt */
export const teurer = (z, f) => Math.min(f.tasche || Infinity, Math.max(f.preis + 1, Math.round(f.grund * f.mal * (f.sprung || f.schritt || zahlen(z).mal) ** zaehlt(z, f))));
/** Mit wem man an dieser Station feilschen kann: wer am Pass oder an der Durchreiche davorsteht oder am Tisch sitzt, mit einem Teller vor sich */
export const feilGast = (z, id) => { const st = STATIONEN[id], g = !st ? (id?.[0] === 'g' && zahlerin(z)?.id === id.slice(2) ? zahlerin(z) : null) : st.art === 'pass' || st.art === 'luke' ? z.gaeste[z.gef[st.pass || id]?.gast] : st.art === 'tisch' ? z.gaeste[z.tische[id]?.gast] : st.art === 'tortenplatz' ? zahlerin(z) : null; return g?.feil && g.raum === 's' ? g : null; };

/** Der Knopf dazu, zuvorderst an Pass und Tisch. null: Hier gibt es gerade nichts zu feilschen */
export function feilKnopf(z, id) {
  const g = feilGast(z, id), f = g?.feil; if (!f || (f.frage && !g.vergleich?.gut)) return null; if (f.frage) return A('klack', 'Er vergleicht …'); if (f.liegt) return A('wecken', zahlen(z)[f.frueh ? 'kommt' : 'wecken']);
  return A('klack', haengt(z, g) && !istKind(z, g) ? (f.ja ? 'Er hat gerade Besuch …' : `Er sagt zu allem Ja: ${franken(teurer(z, f))} Franken`) : f.sieht ? 'Er sieht den Zettel …' : f.gebannt !== undefined ? 'Er schaut ins Feuer …' : f.faellt ? 'Hoppla …' : f.auf || f.kind || f.niest ? 'Moment …' : f.rechnung ? `+ ${z.rechnung.naechster}: ${franken(teurer(z, f))} Franken` : `Teurer! ${franken(teurer(z, f))} Franken`);      // auch wenn gerade nichts geht: Sonst griffe, wer weiterdrückt, zum Nächstbesten daneben
}

/** Was der Teller diesem Gast jetzt wert ist, und danach der Preis auf dem Zettel. leise: Verschickt wird es anderswo */
export function feilRechnen(k, g, leise) { const f = g.feil; if (!f || f.kind) return; if (!f.rechnung) f.grund = Math.max(1, k.wertVon(g)); f.preis = Math.max(1, Math.min(f.tasche || Infinity, Math.round(f.grund * f.mal))); if (!leise) k.neu('gaeste/' + g.id); }

/** Der allererste Gast, mit dem hier jemand feilscht: am ersten Abend der Laufbahn, oder wer es noch nie getan hat */
const ersterMal = (k) => !k.gefeilscht && (k.z.stufe === 1 || !!k.neuling);
/** Dieser Koch hat noch nie «Teurer!» gesagt: Er bekommt Zeit zum Lesen (feilSchritt) */
const lernt = (k, g, P) => (k.z.stufe === 1 || !!k.neuling) && !!g.kellner && !g.wirt && !istKind(k.z, g) && !k.geuebt.has(g.kellner) && (k.lehren[g.kellner] || 0) < P.lehre.mal;
/** Jeder hat seine eigenen Nerven, und zwar jeden Tag etwa dieselben: Man lernt die Leute kennen. Wer das erste Mal in seiner Laufbahn feilscht, hat es mit einem Hasenfuss zu tun */
function nervenVon(k, g, P) {
  let h = 7; for (const c of g.car ? g.name : g.figur) h = (h * 31 + c.charCodeAt(0)) % 997; const n = P.mut[g.figur] ?? zwischen(P.nerven, h / 997) * (gesicht(g.figur, P) ? P.stand : 1);
  return R3((n + (k.r() - 0.5) * 0.2) * (ersterMal(k) ? P.hasenfuss : 1) * (g.letzter ? datenVon(k.z.ort).LETZTER.nerven : 1));
}

/** Der Teller steht vor ihm: Zettel dran, und er greift zu. frage: Er will erst noch etwas wissen */
export function feilAuf(k, g, frage = false) {
  const z = k.z, P = zahlen(z); if (!regeln(z.ort).feilschen || g.fest || g.dienst) return;
  g.feil = { ...(g.letzter && { letzter: true }), grund: 1, mal: 1, n: 0, preis: 1, seit: R3(z.t + P.zuckt), dauer: R3(P.griff * (ersterMal(k) ? P.erster : 1)), schreck: 0, am: R3(z.t), nerven: nervenVon(k, g, P), frage, faellt: 0, liegt: 0, auf: 0, um: 0, schritt: naechster(k, P) }; feilRechnen(k, g);
  if (g.wirt) { const f = g.feil; Object.assign(f, { tasche: g.wirt, sprung: Math.ceil(Math.max(P.mal, (g.wirt / f.grund) ** (1 / P.wirt.stufen)) * 1000) / 1000, nerven: R3(zwischen(P.wirt.nerven, k.r())), dauer: R3(P.griff * P.wirt.griff) }); }      // aufgerundet: Sonst fehlte nach dem letzten Druck ein Franken, und er zögerte noch einmal
  if (lernt(k, g, P)) { g.feil.lehre = true; k.lehren[g.kellner] = (k.lehren[g.kellner] || 0) + 1; } k.gefeilscht = true; haeltInne(z, g);
}

/** Ein Knopf an diesem Gast. Liefert true, wenn es einer vom Feilschen war */
export function feilTun(k, s, id, was) {
  if (was !== 'klack' && was !== 'wecken') return false; const z = k.z, g = feilGast(z, id), f = g?.feil; if (!f) return true;
  if (was === 'wecken') { const P = zahlen(z), seit = f.liegt ? z.t - (f.liegt - P.liegt) : 0; if (seit > P.ruht) { k.zaehle(s.id, 'geweckt'); wecken(k, g, f.rechnung ? 'rahm' : 'sauce', s.id); } else if (f.liegt && !f.frueh) { f.frueh = s.id; f.wach = R3(f.liegt - P.liegt + P.ruht * (seit > P.ruht * 0.5 ? 1 : 1.6)); k.neu('gaeste/' + g.id); } return true; }      // frueh: Zu früh gedrückt zählt auch: Auf dem Knopf steht dann, dass die Sauce unterwegs ist (wach: bis dann). Wer noch vom Feilschen her weiterhämmert, sieht ihn wenigstens eine Weile liegen
  if (f.sieht) return true;
  if (f.frage || f.faellt || f.liegt || f.auf || f.niest || f.gebannt !== undefined) return true; const besuch = haengt(z, g) && !istKind(z, g); if (besuch && f.ja) return true;
  k.zaehle(s.id, 'klack'); k.geuebt.add(s.id); klack(k, g, s.id, besuch); if (besuch) { f.ja = true; haeltInne(z, g); k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(datenVon(z.ort).LUXUS.hummer.nase.jaSagt), 2.2); } return true;      // mit dem Hummer an der Nase sagt er zu allem Ja, einmal (nase.js)
}
/** Derselbe Druck erschreckt einmal mehr und einmal weniger. Das weiss nur die Küche */
export const laune = (k, f) => (f.tasche || f.rechnung ? 1 : zwischen(zahlen(k.z).launisch, k.r()));
/** umsonst: Es erschreckt ihn nicht (die Ausrede sass). laut: Es war ein «BUH!», das erschreckt mehr */
function klack(k, g, wer, umsonst, laut = 0) {
  const z = k.z, P = zahlen(z), f = g.feil, t = z.t; if (f.kind) return;
  if (istKind(z, g) && !umsonst) {      // Ein Kind hat sein Taschengeld dabei und keinen Rappen mehr. Es legt es hin und nimmt den Teller
    Object.assign(f, { kind: true, preis: P.taschengeld, seit: R3(t + P.zuckt), dauer: 1.4 }); k.neu('gaeste/' + g.id); k.ereignis('klack', { g: g.id, wer, n: 1, preis: f.preis, schreck: 0, kind: true }); return sagen(k, g, P.kindSagt, 3);
  }
  if (g.blind > t) return blindKlack(k, g, wer, umsonst);
  const D = druck(z, f), knapp = !laut && griff(f, t) >= P.abKnapp, vor = schreck(f, t, P), alt = f.preis, vorher = f.mal; f.preis = teurer(z, f); f.mal = D.mal; f.n++; if (!f.sprung) f.schritt = naechster(k, P);
  if (!umsonst) { f.schreck = R3(vor + (D.stoss / f.nerven) * (knapp ? P.knapp : 1) * (laut || 1) * laune(k, f)); f.am = R3(t); }      // wer bis zum letzten Augenblick wartet, erschreckt ihn weniger
  f.dauer = R3(Math.max(P.kuerzest, f.dauer * P.schneller)); f.seit = R3(t + P.zuckt); if (f.halt) f.halt = 0; delete f.lehre; k.neu('gaeste/' + g.id); const posten = f.rechnung ? postenDazu(k, g, f.preis - alt) : null;
  k.ereignis('klack', { g: g.id, wer, n: f.n, preis: f.preis, schreck: Math.round(f.schreck), knapp, umsonst: !!umsonst }); if (f.schreck >= 100) { if (wer) k.zaehle(wer, 'gekippt'); return kippen(k, g, vorher); } if (posten) return k.sagt(g, posten, 2.8);
  if (f.tasche) { if (f.preis >= f.tasche) { verkauft(k, g); return k.sagt(g, k.wahl(P.wirt.alles), 4); } return sagen(k, g, P.wirt.sagt[Math.min(P.wirt.sagt.length, f.n) - 1]); }
  if (laut) return sagen(k, g, P.buh.sagt); const art = gesicht(g.figur, P); if (!umsonst) sagen(k, g, art ? P[art + 'Sagt'] : P.sagt[Math.min(P.sagt.length - 1, f.schreck > P.zittert ? P.sagt.length - 1 : f.n - 1)]);
}
const sagen = (k, g, l, zeit = 2.2) => k.sagt(g, k.wahl(l).replaceAll('{n}', franken(g.feil?.preis ?? g.gezahlt)).replaceAll('{gericht}', datenVon(k.z.ort).GERICHTE[g.gericht].name), zeit);

/** Zu viel: Einen Augenblick lang geschieht gar nichts. vorher: Der Druck, der ihn umhaut, zählt nicht. So teuer war es davor */
/** Jedes Mal fällt er anders, der Reihe nach. Wer am Tisch sitzt, kann nicht kreiseln, und für ein paar Franken kippt er einfach um. Wie es aussieht, weiss das Bild (sturz.js) */
export const STURZARTEN = ['brett', 'baum', 'ballon', 'nase', 'kreisel', 'diva', 'rakete'];
function sturzart(k, g, u) { if (g.feil.rechnung) return 'baum'; if (u < 0.15) return 'brett'; let a; do a = STURZARTEN[(k.stuerze++ + (k.z.abend - 1) * 3) % STURZARTEN.length]; while (a === 'kreisel' && !(g.schiene && !g.sitzt)); return a; }
function kippen(k, g, vorher) { const z = k.z, P = zahlen(z), f = g.feil; if (vorher && !f.tasche && !f.rechnung) f.mal = vorher; blindUm(f); const u = wucht(f.preis, P), wie = sturzart(k, g, u), dauer = Math.max(wie === 'brett' ? 0 : P.theater, zwischen(P.still, u)) * (f.um > 1 ? 0.6 : 1); f.faellt = R3(z.t + dauer); k.neu('gaeste/' + g.id); k.ereignis('stille', { g: g.id, u: R3(u), dauer: R3(dauer), preis: f.preis, wie }); const hopp = g.car && datenVon(z.ort).CAR?.hopp?.[g.name.split(' ')[0]]; if (hopp) k.sagt(g, hopp, dauer + 1.4); }

/** Er kippt nach hinten, dorthin, wo am ehesten jemand steht. Wer ihm im Weg ist, fällt mit, und der Nächste auch */
function umfallen(k, g) {
  const z = k.z, P = zahlen(z), f = g.feil, u = wucht(f.preis, P), weit = zwischen(P.weit, u), rutscht = zwischen(P.rutscht, u), reisst = zwischen(P.kegel, u), hoechstens = Math.round(zwischen(P.kegelZahl, u)), steht = Object.values(z.gaeste).filter((o) => o !== g && o.raum === 's' && !o.sitzt && !o.feil && !(o.liegt > 0) && !o.traeger && !o.fliegt && ['ansteht', 'kommt', 'geht', 'polonaise'].includes(o.zustand));
  const nah = steht.map((o) => [Math.hypot(o.x - g.x, o.z - g.z), o]).filter(([d]) => d < weit).sort((a, b) => a[0] - b[0])[0]?.[1]; let dx = -Math.sin(g.w), dz = -Math.cos(g.w); if (nah) { const d = Math.hypot(nah.x - g.x, nah.z - g.z) || 1; dx = (nah.x - g.x) / d; dz = (nah.z - g.z) / d; }
  Object.assign(f, { faellt: 0, liegt: R3(z.t + P.liegt), um: f.um + 1 }); Object.assign(g, { liegt: P.liegt + 5, w: R3(Math.atan2(-dx, -dz)), rutsch: [dx * rutscht, dz * rutscht], g: 0 });
  // Die Kegel: vom Letzten zum Nächsten, der nah genug steht, jeder einen Augenblick später
  const kegel = [], um = new Set(); let x = g.x + dx * 0.9, zz = g.z + dz * 0.9; for (let i = 0; i < hoechstens; i++) { const o = steht.filter((q) => !um.has(q)).map((q) => [Math.hypot(q.x - x, q.z - zz), q]).sort((a, b) => a[0] - b[0])[0]; if (!o || o[0] > reisst) break; const q = o[1], l = Math.hypot(q.x - x, q.z - zz) || 1, a = i ? (q.x - x) / l : dx, b = i ? (q.z - zz) / l : dz; um.add(q); kegel.push({ g: q.id, ab: z.t + 0.32 + i * 0.17, dx: a, dz: b, nr: i + 1 }); x = q.x + a * 0.35; zz = q.z + b * 0.35; }
  // Wer zuschaut, vergisst die Zeit: Eine Panne ist hier Unterhaltung
  let schaut = 0; for (const o of Object.values(z.gaeste)) if (o !== g && !um.has(o) && o.raum === 's' && o.geduldMax > 1 && ['ansteht', 'wartet', 'bestellen'].includes(o.zustand)) { o.geduld = Math.min(o.geduldMax, o.geduld + zwischen(P.schau, u)); schaut++; }
  k.kegel = [...(k.kegel || []), ...kegel]; k.zahlen.umgefallen = (k.zahlen.umgefallen || 0) + 1 + kegel.length; if (f.rechnung) { z.rechnung.um++; k.neu('rechnung'); } k.neu('gaeste/' + g.id); k.ereignis('umgefallen', { g: g.id, n: kegel.length, um: f.um, preis: f.preis, name: g.name, u: R3(u), schaut }); k.notiz('umgefallen', { preis: f.preis, klacks: f.n, kegel: kegel.length });
  panik(k, g); erschuettert(k);
}
/** Es hat gekracht (ein Umfallen, oder ein Koch ist aus der Silberhaube gesprungen, haube.js): Wer gerade vor seinem Teller steht, kauft vor Schreck sofort, zum Doppelten. ausser: um den geht es gerade */
export function panik(k, ausser = null) {
  const z = k.z, P = zahlen(z); for (const o of Object.values(z.gaeste)) if (o !== ausser && o.feil && !o.entsetzt && !o.feil.faellt && !o.feil.liegt && !o.feil.auf && !o.feil.niest && !o.feil.sieht && !(o.blind > z.t)) { o.panisch = true; verkauft(k, o, P.panik); if (z.phase !== 'abend') return; sagen(k, o, P.panikSagt, 2.6); }      // wer gerade Luft holt, merkt nichts davon: Der niest zuerst
}

/** Er steht wieder auf, mit einem Fleck auf der Stirn, und weiss von nichts */
export function wecken(k, g, fleck, wer) {
  const z = k.z, P = zahlen(z), f = g.feil; if (!f?.liegt) return; const s = sinkt(f); if (s) { f.weiss = R3(merkt(f, z.t, P)); f.mal = malNoch(f, z.t, P); } delete f.frueh; delete f.wach; Object.assign(f, { liegt: 0, auf: R3(z.t + P.steht), schreck: s ? P.wackelt : 0, am: R3(z.t), nerven: R3(f.nerven * P.duenner) }); if (s) feilRechnen(k, g, true); g.liegt = P.steht; g.fleck = { art: fleck, bis: R3(z.t + datenVon(z.ort).STREICH.fleck) }; k.neu('gaeste/' + g.id); k.ereignis('geweckt', { g: g.id, wer });
}
/** Den hat niemand geweckt, oder es war ihm einmal zu viel: Er geht, und der Teller bleibt stehen */
function heim(k, g) { if (g.feil.rechnung) return rechnungVater(k, g); const P = zahlen(k.z); delete g.feil; g.liegt = 0; k.sagt(g, k.wahl(P.heimSagt), 3.5); k.tellerBleibt(g); g.warten = 0; k.gehen(g); k.ereignis('heim', { g: g.id, name: g.name, wirt: g.wirt }); }

/** Er ist aufgewacht und meint, er habe schon gegessen: Er zahlt, geht zufrieden, und der Teller steht noch da. Für den Nächsten */
function satt(k, g) {
  const z = k.z, f = g.feil, n = f.preis, p = g.schiene && !g.sitzt ? z.gef[g.platz] : null, frei = p && !p.teller; sagen(k, g, zahlen(z).sattSagt, 3.2); delete g.feil; g.gezahlt = n; z.geld += n; k.neu('geld'); k.zahlen.bedient++; k.tellerBleibt(g); g.warten = 0;
  k.ereignis('verkauft', { g: g.id, n, klacks: f.n, mal: 1, gericht: g.gericht, um: f.um, name: g.name, satt: true, teller: !!(frei && p.teller) }); k.notiz('verkauft', { gericht: g.gericht, preis: n, grund: f.grund, klacks: f.n, panik: false, um: f.um, satt: true }); k.gehen(g);
}

/** Er nimmt den Teller, und das Geld ist da. mal: vor Schreck das Doppelte */
export function verkauft(k, g, mal = 1) {
  const z = k.z, f = g.feil, n = Math.min(f.tasche || Infinity, Math.round(f.preis * mal)); delete g.feil; if (f.rechnung) return rechnungBezahlt(k, g, f.n); g.gezahlt = n; z.geld += n; k.neu('geld'); g.liegt = 0;
  k.ereignis('verkauft', { g: g.id, n, klacks: f.n, mal, gericht: g.gericht, um: f.um, name: g.name, kunst: !!g.kunst, wirt: f.tasche }); k.notiz('verkauft', { gericht: g.gericht, preis: n, grund: f.grund, klacks: f.n, panik: mal > 1, um: f.um, zusatz: zusatz(z, g.teller) || undefined });
  if (n > (k.teuerster?.preis || 0)) k.teuerster = { preis: n, gericht: g.gericht, zusatz: zusatz(z, g.teller), gast: g.name, panik: mal > 1 && !g.kunst, kunst: !!g.kunst, wirt: f.tasche, teller: JSON.parse(JSON.stringify(g.teller)) };
  luxusVerkauft(k, g); k.essen(g); muehleVerkauft(k, g);
}

/** Ein Gast mit einem Teller vor sich, jedes Bild. Liefert true, solange die Kueche mit ihm nichts anderes tun soll */
export function feilSchritt(k, g, dt) {
  const z = k.z, P = zahlen(z), f = g.feil, t = z.t;
  if (f.niest) { if (t >= f.niest) muehleNiest(k, g); return true; }
  if (f.faellt) { if (t >= f.faellt) umfallen(k, g); return true; }
  if (f.liegt) { if (f.frueh && t > f.wach) { k.zaehle(f.frueh, 'geweckt'); wecken(k, g, f.rechnung ? 'rahm' : 'sauce', f.frueh); } else if (t >= f.liegt) heim(k, g); return true; }
  if (f.auf) {
    if (t < f.auf) return true; g.liegt = 0; if (f.leer) return hungrig(k, g), true; if (f.um >= P.genug) return heim(k, g), true;
    const [x, zz] = platzVon(k, g), dx = x - g.x, dz = zz - g.z, d = Math.hypot(dx, dz), s = 1.9 * dt; if (d > s + 0.02) { g.x = R3(g.x + (dx / d) * s); g.z = R3(g.z + (dz / d) * s); g.w = R3(Math.atan2(dx, dz)); if (!g.g) { g.g = 1; k.neu('gaeste/' + g.id); } return true; }
    Object.assign(g, { x: R3(x), z: R3(zz), w: f.rechnung ? g.w : g.schiene ? R3(PLAN.SCHIENE.blick) : 0, g: 0 }); Object.assign(f, { auf: 0, seit: R3(t + 0.5), am: R3(t) }); const wuerfel = k.r();
    if (f.rechnung) { const R = datenVon(z.ort).FEST.rechnung, weg = wuerfel < P.vergessen; if (weg) { rechnungVergessen(k, g); k.ereignis('vergessen', { g: g.id }); } k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(weg ? R.vergessenSagt : R.wiederDa), 3); return true; }
    if (wuerfel < P.satt && !f.tasche) return satt(k, g), true; const vergisst = !!f.tasche || f.weiss < P.weg; if (vergisst) { Object.assign(f, { mal: 1, n: 0, dauer: P.griff, ...(!f.traum && { schreck: 0, nerven: f.tasche ? f.nerven : nervenVon(k, g, P) }) }); feilRechnen(k, g); k.ereignis('vergessen', { g: g.id }); }      // Wer schlecht geträumt hat (loescher.js), weiss den Preis nicht mehr, aber die Knie zittern ihm noch
    k.neu('gaeste/' + g.id); sagen(k, g, vergisst ? P.vergessenSagt : f.weiss < 0.75 ? P.wenigerSagt : P.wiederDa, 2.6); return true;
  }
  if (g.liegt > 0) { const auf = t + g.liegt; g.liegt = Math.max(0, g.liegt - dt); if (f.seit < auf) f.seit = R3(auf + P.zuckt); else if (g.liegt) return true; k.neu('gaeste/' + g.id); return true; }      // etwas anderes hat ihn umgehauen (Silberhaube, Kegel, ein Koch): Zuerst steht er auf, dann greift er zu
  if (f.frage) { g.warten -= dt; if (g.warten > 0) return true; if (g.entsetzt) { delete g.feil; k.essen(g); return true; } f.seit = R3(t + (g.vergleich?.gut ? P.zuckt : 0)); k.frageZu(g); f.frage = false; k.neu('gaeste/' + g.id); return true; }      // Niemand hat ihm geantwortet: Dann will er es nicht mehr wissen. Oder es war gar keine Frage, sondern lauter Freude (genauso in speisekarte.js)
  if (g.blind > t || f.tastet || f.sieht) return schaumSchritt(k, g), true;
  if (f.lehre && f.gebannt === undefined && !(t < f.halt) && griff(f, t) >= P.lehre.arm) { const halt = t + P.lehre.wartet; delete f.lehre; Object.assign(f, { arm: P.lehre.arm, halt: R3(halt), seit: R3(halt - P.lehre.arm * f.dauer) }); k.neu('gaeste/' + g.id); sagen(k, g, P.lehre.sagt, 4); }
  if (f.gebannt === undefined && t >= f.seit + f.dauer) verkauft(k, g);
  return true;
}
/** Wo er hingehört: an seinen Platz an der Durchreiche oder auf seinen Stuhl */
const platzVon = (k, g) => (g.feil?.rechnung ? PLAN.FEST.polonaise.weg[PLAN.FEST.polonaise.kopf] : !g.schiene ? [STATIONEN[g.tisch].x, STATIONEN[g.tisch].z - STUHL + 0.06] : g.sitzt ? k.sitzOrt(g.tisch) : PLAN.SCHIENE.platz[g.platz]);

/** Etwas anderes als der Preis erschreckt ihn: Er ist ertappt worden, oder der Hummer lässt seine Nase los. true: Es haut ihn um */
export function erschreckt(k, g, wie) { const f = g.feil; f.schreck = R3(schreck(f, k.z.t, zahlen(k.z)) + wie / f.nerven); f.am = R3(k.z.t); if (f.schreck < 100) return false; kippen(k, g); return true; }
/** Die Ausrede sass: Aus dem Fehler wird eine Spezialität, und die kostet. Sass sie nicht, erschrickt er */
export function feilAntwort(k, g, gut) {
  const z = k.z, P = zahlen(z), f = g.feil; if (!f) return; f.frage = false; feilRechnen(k, g);
  if (gut) klack(k, g, g.kellner, true); else if (erschreckt(k, g, P.ertappt)) return; f.seit = R3(z.t + 1.1); k.neu('gaeste/' + g.id);
}

/** «BUH!» in der Nähe eines Gasts: Wer gerade vor seinem Teller steht, sagt vor Schreck zu allem Ja. Alle andern hüpfen bloss. Es geht von hinten, und über die Durchreiche mitten ins Gesicht */
export function buhGast(k, s) {
  const z = k.z, P = zahlen(z), B = P.buh; if (z.phase !== 'abend' || !regeln(z.ort).feilschen) return; k.buhte ||= {};
  for (const g of Object.values(z.gaeste)) {
    if (g.liegt > 0 || g.traeger || g.fliegt || g.dienst || g.zustand === 'geht') continue; const st = STATIONEN[g.platz], d = g.raum === s.raum ? Math.hypot(g.x - s.x, g.z - s.z) : g.schiene && !g.sitzt && st?.raum === s.raum ? Math.hypot(st.x - s.x, st.z - s.z) : 99;
    if (d > B.nah || z.t - (k.buhte[g.id] ?? -99) < B.ruhe) continue; k.buhte[g.id] = z.t; k.zaehle(s.id, 'buh'); const f = g.feil; k.ereignis('buhGast', { g: g.id, wer: s.id });
    if (!f) k.sagt(g, k.wahl(B.huch), 1.8); else if (!f.frage && !f.faellt && !f.liegt && !f.auf && !f.niest && !f.kind && !f.rechnung && !f.sieht && f.gebannt === undefined) klack(k, g, s.id, false, B.mal); if (z.phase !== 'abend') return;
  }
}
/** Einmal je Bild: Kegel, die noch fallen müssen, wer am Boden weiterrutscht, und was jemand einem Umgefallenen an den Kopf wirft */
export function feilWelt(k, dt) {
  const z = k.z, P = zahlen(z);
  if (k.kegel?.length) k.kegel = k.kegel.filter((q) => { if (z.t < q.ab) return true; const o = z.gaeste[q.g]; if (!o || o.liegt > 0 || o.traeger || o.fliegt) { q.dann?.(); return false; } const v = q.wirft || 1.6; Object.assign(o, { liegt: q.liegt || P.kegelLiegt, w: R3(Math.atan2(-q.dx, -q.dz)), rutsch: [q.dx * v, q.dz * v], g: 0 }); k.neu('gaeste/' + o.id); k.ereignis('kegel', { g: o.id, nr: q.nr }); q.dann?.(); return false; });      // dann: was dabei noch geschieht (haube.js), auch wenn ihn eben schon ein anderer umgeworfen hat
  for (const g of Object.values(z.gaeste)) if (g.rutsch) { const v = Math.hypot(...g.rutsch); if (v < 0.25 || !(g.liegt > 0)) { delete g.rutsch; k.neu('gaeste/' + g.id); continue; } const p = freihalten('s', { x: g.x + g.rutsch[0] * dt, z: g.z + g.rutsch[1] * dt }, 0.3), m = Math.max(0, v - 5.5 * dt) / v; g.x = R3(p.x); g.z = R3(p.z); g.rutsch = [R3(g.rutsch[0] * m), R3(g.rutsch[1] * m)]; }
  for (const f of k.fluege) if (f.raum === 's' && f.y < 0.9 && f.vy < 0) { const g = Object.values(z.gaeste).find((o) => o.feil?.liegt && Math.hypot(o.x - f.x, o.z - f.z) < 0.75); if (g) { k.zaehle(f.von, 'geweckt'); wecken(k, g, f.ding.teile?.[0]?.z || 'sauce', f.von); k.ereignis('gasttreffer', { g: g.id, wer: f.von, ding: f.ding.art, zutat: f.ding.teile?.[0]?.z, f: f.id, x: R3(f.x), y: R3(f.y), z: R3(f.z) }); } }
  if (!k.schlussGesagt && ladenschluss(z)) { k.schlussGesagt = true; if (regeln(z.ort).feilschen) k.ereignis('ladenschluss', { in: P.schluss }); }
}
/** Vor der Schicht: nichts mehr vom letzten Mal */
export const feilAufraeumen = (k) => { k.stuerze = 0; k.kegel = []; k.buhte = {}; k.flugkoch = k.flughummer = null; k.teuerster = null; k.schlussGesagt = false; };
