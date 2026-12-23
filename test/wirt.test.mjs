// Der Verpächter kommt essen: Wer einen Ort eben erst angezahlt hat, bekommt am ersten Abend dort Besuch, und das Geld hat er noch in der Brusttasche (feilschen.js, kueche.js: wirtDran)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { ANZAHLUNG, FEILSCHEN as F, WIRTE, GERICHTE } from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, regeln, gerichteVon } from '../src/gemeinsam/orte/index.js';
import { ersteStufe, wirtGeld } from '../src/gemeinsam/anzahlung.js';
import { amOrt } from '../src/gemeinsam/grundriss.js';
import { feilAuf, feilTun, teurer } from '../src/gemeinsam/feilschen.js';
import { Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** In der Halle einen Ort anzahlen und hinfahren */
function bezahlt(ort, { samen = 5, n = 1 } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }), z = k.z; for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); z.kasse = ANZAHLUNG[ort]; k.inDieHalle({ stufe: 1 }); k.befehl('p0', { t: 'anzahlen', ort });
  return { k, z, aus, s: z.sp.p0, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const los = (x) => { x.k.befehl('p0', { t: 'start' }); if (x.z.phase === 'wahl') x.k.los([]); return x; };
/** Bis der Verpächter seinen Teller vor sich hat: gekocht wird vom Blechkoch, gegessen erst, wenn wir es sagen */
function bisTeller(x) { const R = Object.keys(x.z.sp).map((id) => new Anfaenger(x.k, id)); let g; for (let i = 0; i < 30 * 400 && x.z.phase === 'abend'; i++) { for (const r of R) r.schritt(DT); x.k.schritt(DT); g = Object.values(x.z.gaeste).find((o) => o.wirt); if (g?.feil && !g.feil.frage) return g; } return null; }
const wo = (g) => (g.schiene && !g.sitzt ? g.platz : g.tisch), klack = (x, g) => feilTun(x.k, x.s, wo(g), 'klack');

test('Wer zahlt, bekommt am ersten Abend Besuch: als Zweiter, genau einmal, mit eurem Geld in der Tasche', () => {
  for (const ort of ['chilbi', 'mensa', 'ochsen', 'huette', FINALE]) {
    const x = bezahlt(ort); assert.equal(x.z.wirt, ort); assert.equal(x.z.kasse, 0); los(x); assert.equal(x.z.ort, ort); for (const [i, o] of Object.entries(x.z.gaeste)) void i, void o; let da = 0, vorher = 0;
    for (let i = 0; i < 30 * 260 && x.z.phase === 'abend' && !da; i++) { x.k.schritt(DT); da = x.e('wirt').length; if (!da) vorher = x.k.zahlen.gaeste || 0; } assert.equal(da, 1, ort + ': er kommt'); assert.ok(vorher >= 1 && vorher <= 4, `${ort}: vor ihm waren ${vorher} da`); const g = Object.values(x.z.gaeste).find((o) => o.wirt); assert.deepEqual([g.name, g.figur, g.wirt], [WIRTE[ort].name, WIRTE[ort].figur, wirtGeld(ort)]); assert.equal(x.z.wirt, null); assert.equal(x.e('wirt')[0].geld, wirtGeld(ort));
    for (let i = 0; i < 30 * 60 && x.z.phase === 'abend'; i++) x.k.schritt(DT); assert.equal(x.e('wirt').length, 1, ort + ': nur einmal');
  } amOrt(FINALE);
});
test('Ohne Anzahlung kommt er nicht, auch nicht im freien Spiel oder am zweiten Abend eines anderen Orts', () => {
  const x = bezahlt('chilbi'); x.k.befehl('p0', { t: 'ziel', stufe: 1 }); los(x); assert.equal(x.z.ort, 'ausfahrt'); for (let i = 0; i < 30 * 120; i++) x.k.schritt(DT); assert.equal(x.e('wirt').length, 0); assert.equal(x.z.wirt, 'chilbi', 'er wartet, bis ihr kommt');
  const y = bezahlt('chilbi'); y.k.befehl('p0', { t: 'ziel', ort: 'chilbi', abend: 1 }); los(y); assert.equal(y.z.stufe, 0); for (let i = 0; i < 30 * 120; i++) y.k.schritt(DT); assert.equal(y.e('wirt').length, 0); amOrt(FINALE);
});
test('Sechs Mal «Teurer!», und die ganze Anzahlung ist wieder da; mehr hat er nicht', () => {
  for (const ort of ['chilbi', 'ochsen']) {
    const x = los(bezahlt(ort)), g = bisTeller(x); assert.ok(g, ort); const f = g.feil, preise = [f.preis]; f.nerven = 99; f.seit = 1e9; const hat = wirtGeld(ort); assert.equal(f.tasche, hat); assert.ok(hat <= ANZAHLUNG[ort] && hat >= ANZAHLUNG[ort] * 0.25 && f.preis < hat / 4); for (let i = 0; i < 9 && g.feil; i++) { const sagt = teurer(x.z, f); f.seit = x.z.t - 0.1; klack(x, g); preise.push(f.preis); assert.equal(f.preis, sagt); assert.ok(f.preis <= hat); } assert.equal(g.gezahlt, hat, preise.join(' ')); assert.ok(preise.length - 1 >= F.wirt.stufen - 1 && preise.length - 1 <= F.wirt.stufen + 1, preise.join(' ')); const v = x.e('verkauft').at(-1); assert.deepEqual([v.n, v.wirt], [hat, hat]); assert.equal(x.k.teuerster.wirt, hat);
  } amOrt(FINALE);
});
test('An keinem Ort und bei keinem Gericht braucht es ein Mal mehr: Nach dem sechsten fehlt kein Franken', () => {
  for (const o of LEITER) {
    if (!ANZAHLUNG[o.id] || !regeln(o.id).feilschen) continue; const k = new Kueche({ r: zufall(9), senden: () => {} }); k.beitreten('p0', 'Koch', 0); k.einstellen({ stufe: ersteStufe(o.id) }); k.anfangen(); if (k.z.phase === 'wahl') k.los([]); assert.equal(k.z.ort, o.id);
    for (const gericht of gerichteVon(o.id)) for (const dazu of [-3, 0, 4, 9]) { k.wertVon = () => GERICHTE[gericht].preis + dazu; const g = { id: 'w', figur: WIRTE[o.id].figur, gericht, teller: { teile: [] }, wirt: wirtGeld(o.id) }; k.z.gaeste = { w: g }; feilAuf(k, g); const f = g.feil; let n = 0; while (f.preis < g.wirt && n < 20) { f.preis = teurer(k.z, f); f.mal *= f.sprung; n++; } assert.ok(n <= F.wirt.stufen && n >= 4, `${o.id}, ${gericht} für ${f.grund}: ${n} Mal`); }
  } amOrt(FINALE);
});
test('Fällt er um, weiss er von nichts mehr: Der Preis fängt unten an, und nach dem dritten Mal geht er heim, samt Geld', () => {
  const x = los(bezahlt('chilbi')), g = bisTeller(x), f = g.feil, unten = f.preis, vorher = x.z.geld; x.k.plan.gast = 1e9; const lauf = (sek, bis) => { for (let i = 0; i < sek * 30 && !bis(); i++) x.k.schritt(DT); };
  for (let mal = 1; mal <= 3; mal++) { f.nerven = 2; f.seit = x.z.t; klack(x, g); klack(x, g); assert.ok(f.preis > unten * 2.5, `${f.preis}`); f.nerven = 0.01; klack(x, g); assert.ok(f.faellt); lauf(3, () => f.liegt); lauf(1.4, () => false); feilTun(x.k, x.s, wo(g), 'wecken'); assert.ok(f.auf, 'er steht auf'); lauf(12, () => !g.feil || !f.auf); if (mal < 3) { assert.equal(f.preis, unten); assert.equal(f.n, 0); f.seit = 1e9; } }
  assert.equal(g.feil, undefined); assert.equal(g.zustand, 'geht'); assert.equal(x.e('heim').at(-1).wirt, 300); assert.ok(x.z.geld - vorher < 300, 'das Geld ist mit ihm weg'); amOrt(FINALE);
});
test('Alle Verpächter haben etwas zu sagen, und jeder Ort, an dem man feilscht, hat einen', () => { for (const o of LEITER) if (ANZAHLUNG[o.id] && regeln(o.id).feilschen) assert.ok(WIRTE[o.id].figur && ersteStufe(o.id) > 1, o.id); assert.ok(F.wirt.sagt.length >= 5 && F.wirt.alles.length > 1); void GERICHTE; });
