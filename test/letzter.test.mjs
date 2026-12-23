// Der Letzte des Abends: Nach Feierabend kommt noch einer, und er zahlt das Doppelte (src/gemeinsam/letzter.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { LEITER, datenVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { hatLetzten, letzterMal, letzterWer } from '../src/gemeinsam/letzter.js';
import { feilTun, teurer } from '../src/gemeinsam/feilschen.js';
import { teller } from './hilfe/teller.mjs';
import { Roboter } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** Eine ganze Schicht mit Blechköchen. Notiert, wer wann kam, und schaut jeden Schritt zu */
function schicht(ort, { n = 2, samen = 77, schau = () => {}, st = 0 } = {}) {
  const e = [], R = {}, k = new Kueche({ r: zufall(samen), senden: (an, m) => { if (m.t === 'frage') R[an]?.frage(m); if (m.t === 'e') e.push({ ...m, um: k.z.t }); } }); for (let i = 0; i < n; i++) { k.beitreten('p' + i, 'Koch' + i, i); R['p' + i] = new Roboter(k, 'p' + i, {}); }
  k.einstellen(st ? { stufe: st } : { ort, abend: 2, stufe: 0 }); k.los(); for (let i = 0; i < 30 * 900 && k.z.phase === 'abend'; i++) { k.schritt(DT); for (const r of Object.values(R)) r.schritt(DT); schau(k); }
  return { k, z: k.z, e: (was) => e.filter((m) => m.e === was) };
}

test('Es gibt ihn an jedem Ort, wo gefeilscht wird, ausser an der Hochzeit; in den Versuchen nie', () => {
  for (const o of LEITER) assert.equal(hatLetzten({ ort: o.id }), o.id !== 'hochzeit', o.id); for (const p of PROBEN) assert.equal(hatLetzten({ ort: p.id }), false, p.id);
});
for (const o of LEITER.filter((x) => x.id !== 'hochzeit')) test(`${o.name}: Genau einer kommt als Letzter, er zahlt das Doppelte, und nach ihm ist Schluss`, () => {
  let g = null, nach = 0, grund = null; const D = datenVon(o.id), x = schicht(o.id, { schau: (k) => { const l = Object.values(k.z.gaeste).find((q) => q.letzter); if (l && !g) g = l; if (g && Object.values(k.z.gaeste).some((q) => q !== g && !q.bei && !q.dienst && Number(q.id) > Number(g.id))) nach++; if (l?.feil && !l.feil.kind && !grund) grund = { hat: k.wertVon(l), sonst: k.wertVon({ ...l, letzter: false }) }; } });
  assert.equal(x.z.phase, 'ende', 'die Schicht hört auf'); assert.equal(x.e('letzter').length, 1, 'genau einer'); assert.ok(g, 'er war da'); assert.equal(nach, 0, 'hinter ihm kommt niemand mehr'); assert.ok(!D.FEILSCHEN.kinder.includes(g.figur), g.figur);
  if (grund) assert.ok(Math.abs(grund.hat - grund.sonst * D.LETZTER.mal) <= 1, JSON.stringify(grund)); assert.ok(x.z.t < D.ABEND.dauer + 150, `es zieht sich nicht: ${x.z.t.toFixed(0)} von ${D.ABEND.dauer} s`);
  if (!D.FAHRT && !D.MITTAG) assert.ok(x.e('letzter')[0].um >= D.ABEND.dauer, 'erst nach Feierabend');
});
test('Mensa: Es ist der Letzte aus der Schlange, für ihn braucht es keinen Kessel mehr als angekündigt', () => {
  const x = schicht('mensa', { samen: 5 }); assert.equal(x.k.gekommen, x.k.mittagSoll()); assert.equal(x.e('gast').length, x.k.mittagSoll()); assert.equal(x.e('letzter')[0].g, x.e('gast').at(-1).g);
});
for (const st of [13, 14]) test(`Speisewagen, ${st === 13 ? 'erste' : 'zweite'} Fahrt: Auch hier kommt er, und hinter ihm steigt niemand mehr zu`, () => {
  for (const [n, samen] of [[1, 3], [2, 8], [4, 21]]) { const da = new Set(), x = schicht('zug', { n, samen, st, schau: (k) => { for (const g of Object.values(k.z.gaeste)) if (!g.dienst) da.add(Number(g.id)); } }); assert.equal(x.z.phase, 'ende'); assert.equal(x.e('letzter').length, 1, `${n} Köche, Samen ${samen}`); assert.equal(Number(x.e('letzter')[0].g), Math.max(...da), 'er ist der Letzte, der zusteigt'); }
});
test('Ist kein Tisch frei, hört die Schicht trotzdem auf', () => {
  for (const ort of ['ochsen', 'cuisine']) { const k = new Kueche({ r: zufall(3), senden: () => {} }); k.beitreten('p0', 'Koch', 0); k.einstellen({ ort, abend: 2, stufe: 0 }); k.los(); k.plan.gast = 1e9; for (const t of Object.values(k.z.tische)) t.dreckig = true; if (k.stammPlan) Object.assign(k.stammPlan, { vreni: null, essen: [] }); k.z.t = datenVon(ort).ABEND.dauer + 1; for (let i = 0; i < 30 * 120 && k.z.phase === 'abend'; i++) k.schritt(DT); assert.equal(k.z.phase, 'ende', ort); assert.equal(k.letzter, null, ort); }
});
test('Er wartet länger und hält etwas mehr aus als andere, und er ist nie ein Kind', () => {
  const k = new Kueche({ r: zufall(11), senden: () => {} }); k.beitreten('p0', 'Koch', 0); k.einstellen({ ort: 'ausfahrt', abend: 2, stufe: 0 }); k.los(); k.plan.gast = 1e9; k.plan.car = []; k.z.t = datenVon('ausfahrt').ABEND.dauer + 0.1; let g; for (let i = 0; i < 30 * 40 && !g; i++) { k.schritt(DT); g = Object.values(k.z.gaeste).find((q) => q.letzter && q.zustand === 'wartet'); } assert.ok(g, 'er steht da und wartet'); assert.equal(letzterMal(k.z, g), 2); assert.equal(letzterMal(k.z, null), 1);
  const s = k.z.sp.p0, D = datenVon('ausfahrt'), preis = D.GERICHTE[g.gericht].preis; g.durst = false; s.hand = teller(g.gericht); k.servieren(g, s); k.fragen = {}; g.feil.frage = false; g.feil.schritt = D.FEILSCHEN.mal; assert.equal(g.feil.preis, preis * 2, 'auf dem Zettel steht das Doppelte'); assert.equal(teurer(k.z, g.feil), Math.round(preis * 2 * D.FEILSCHEN.mal), 'aber in gewöhnlichen Schritten, auch nach Ladenschluss');
  g.feil.nerven = 1; let n = 0; while (!g.feil.faellt && n < 20) { feilTun(k, s, g.platz, 'klack'); n++; for (let i = 0; i < 20; i++) k.schritt(DT); } assert.ok(n >= 3, `erst beim ${n}. «Teurer!» fällt er um`);
  const L = datenVon('ausfahrt').LETZTER; assert.ok(L.nerven > 1 && L.geduld > 1); for (let i = 0; i < 40; i++) assert.ok(!datenVon('ausfahrt').FEILSCHEN.kinder.includes(letzterWer(k).figur), 'nie ein Kind');
});
