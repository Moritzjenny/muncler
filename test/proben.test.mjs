// Die Versuchsküche: der Rahmen für Versuche zum Spielspass (src/gemeinsam/proben/), und dass jeder Versuch darin läuft.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { ORTE, LEITER, kulisse, regeln, datenVon, gerichteVon, naechsteStufe, stufe } from '../src/gemeinsam/orte/index.js';
import { GERICHTE, ZUTATEN } from '../src/gemeinsam/daten.js';
import { planVon } from '../src/gemeinsam/grundriss.js';

const NUR_HIER = ['aktionen', 'hinweis', 'zettel', 'zahlen'];      // diese Haken fragen aktionen.js, hinweis.js, der Bestellzettel und die Zeitung, die andern sind Regeln der Kueche
const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const beginnen = (id, leute = 1, samen = 5) => { const k = new Kueche({ r: zufall(samen), senden() {} }); for (let i = 0; i < leute; i++) k.beitreten('k' + i, 'Koch ' + i, i); k.umziehen(id); k.anfangen(); return k; };

test('Versuche stehen nicht in der Laufbahn und leihen sich die Räume eines gebauten Orts', () => {
  for (const o of PROBEN) {
    assert.ok(o.id.startsWith('probe-') && o.probe && ORTE[o.id] === o, o.id); assert.ok(!LEITER.includes(o)); assert.ok(LEITER.some((x) => x.id === o.kulisse && x.gebaut), `${o.id}: Kulisse`); assert.equal(kulisse(o.id), o.kulisse); assert.ok(o.name && o.kurz && o.art, `${o.id}: Text für die Karte`);
    assert.ok(planVon(o.id) && planVon(o.id) !== planVon(o.kulisse), `${o.id}: eigener Grundriss`); assert.equal(planVon(o.kulisse).id, o.kulisse, 'der Grundriss der Kulisse heisst weiterhin wie sein Ort'); assert.equal(planVon(o.id).id, o.id);
  }
  for (let n = 0; n < 40; n++) assert.ok(!ORTE[stufe(naechsteStufe(n)).ort].probe);
});
test('Jeder Haken eines Versuchs lenkt eine Regel um, die es gibt', () => {
  for (const o of PROBEN) for (const h of Object.keys(regeln(o.id).haken || {})) assert.ok(NUR_HIER.includes(h) || typeof Kueche.prototype[h] === 'function', `${o.id}: ${h} gibt es in der Kueche nicht`);
});
test('Was ein Versuch auf die Karte setzt, gibt es, und an den andern Orten steht es nicht darauf', () => {
  for (const o of PROBEN) { for (const g of gerichteVon(o.id)) { assert.ok(GERICHTE[g], `${o.id}: ${g}`); for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z], `${g}: ${t.z}`); } for (const x of LEITER) for (const g of o.speisen || []) assert.ok(!gerichteVon(x.id).includes(g) || GERICHTE[g].ort === x.id, `${g} steht auch an ${x.id}`); assert.ok(datenVon(o.id).ABEND.dauer > 60); }
});
test('Eine Runde jedes Versuchs läuft durch, allein und zu viert, und zählt nicht für die Kasse', () => {
  for (const o of PROBEN) for (const leute of [1, 4]) { const k = beginnen(o.id, leute), kasse = k.z.kasse; assert.equal(k.z.ort, o.id); assert.equal(k.z.phase, 'abend'); for (let i = 0; i < 30 * 60 && k.z.phase === 'abend'; i++) k.schritt(1 / 30); assert.ok(k.z.phase === 'ende' || Object.keys(k.z.gaeste).length > 0, `${o.id}: niemand kommt`); k.z.geld = 500; if (k.z.phase === 'abend') k.beenden(false); assert.equal(k.z.phase, 'ende'); assert.equal(k.z.kasse, kasse); JSON.stringify(k.z); }
});
