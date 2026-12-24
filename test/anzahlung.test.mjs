// Anzahlungen: Wer an den nächsten Ort will, zahlt ihn in der Lagerhalle aus der Kasse (src/gemeinsam/anzahlung.js, lager.js; Preise und Verpächter: ANZAHLUNG und WIRTE in daten.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN, amOrt, freihalten } from '../src/gemeinsam/grundriss.js';
import { ANZAHLUNG, WIRTE, GERAETE } from '../src/gemeinsam/daten.js';
import { FINALE, LEITER, ORTE, regeln, stufe } from '../src/gemeinsam/orte/index.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { HALLE, einsatz, geladen, istBereit, lagerHinweis } from '../src/gemeinsam/lager.js';
import { danach, eigene, ersteStufe, franken, gehoert, orteBis, preis, sparziel, vonFrueher } from '../src/gemeinsam/anzahlung.js';
import { Roboter } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
const ORTE_ALLE = LEITER.map((o) => o.id), ERSTER = ORTE_ALLE[0];
/** Eine Mannschaft in der Halle, vor dem Einsatz wo */
function halle({ n = 1, wo = { stufe: 1 }, kasse = 0, bezahlt = [], besitz = [], samen = 7 } = {}) {
  const aus = [], notizen = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push({ ...m, an }), notiz: (art, d) => notizen.push({ art, ...d }) }); k.inDieHalle(wo); k.ausstatten({ kasse, besitz, wagen: besitz, bezahlt }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i);
  return { k, z: k.z, a: k.z.sp.a, b: k.z.sp.b, aus, notizen, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was), zahle: (ort, wer = 'a') => k.befehl(wer, { t: 'anzahlen', ort }) };
}
/** Eine Schicht spielen (nur dem Namen nach) und zurück in die Halle. zu: Sie endet mit einem Skandal */
const schicht = (k, { zu = false, geld = 0 } = {}) => { k.befehl('a', { t: 'start' }); const z = k.z, war = [z.ort, z.stufe, z.abend]; z.geld = geld; k.beenden(zu); const weiter = z.ende.weiter; k.befehl('a', { t: 'halle' }); return { war, weiter }; };
const wohin = (z) => [z.ziel, z.stufe, z.abend];
/** Geräte, die der goldene Pfeil an der Raststätte vor der Anzahlung kaufen lässt: Sie haben dort Platz und kosten weniger als die Chilbi. Gerechnet, nicht aufgezählt: Kommt ein Gerät dazu, stimmt es noch */
const VORHER = regeln(ERSTER).laden.filter((g) => GERAETE[g].preis < ANZAHLUNG.chilbi), kosten = (l) => l.reduce((a, g) => a + GERAETE[g].preis, 0);

// ---------- Preise und Verpächter ----------
test('Anzahlung: Jeder Ort ausser der Raststätte hat einen Preis und einen Verpächter, und es wird immer teurer', () => {
  assert.deepEqual(Object.keys(ANZAHLUNG), ORTE_ALLE.slice(1)); assert.deepEqual(Object.keys(WIRTE), ORTE_ALLE.slice(1)); let vor = 0;
  for (const o of ORTE_ALLE.slice(1)) { assert.ok(ANZAHLUNG[o] > vor && preis(o) === ANZAHLUNG[o], o); vor = ANZAHLUNG[o]; const w = WIRTE[o]; for (const f of ['der', 'name', 'figur', 'will', 'danke']) assert.ok(w[f]?.length > 2, `${o}: ${f}`); assert.ok(w.will.length <= 110 && w.danke.length <= 90, `${o}: kurz genug für den Zettel`); assert.doesNotMatch(w.will + w.danke, /ß|–|—/); assert.match(w.der, /^(der|die|das) /); assert.ok(w.der.endsWith(ORTE[o].name.split(' ').at(-1)), `${w.der}: ${ORTE[o].name}`); }
  for (const x of [ERSTER, HALLE, 'gibtesnicht', '__proto__', 'constructor', null, undefined, 7, {}]) assert.equal(preis(x), 0, String(x)); assert.deepEqual([300, 1400, 10000, 1234567].map(franken), ['300', "1'400", "10'000", "1'234'567"]);
});
test('Anzahlung: Was gehört euch? Die Raststätte immer, sonst nur, was es gibt, in der Reihenfolge der Laufbahn', () => {
  for (const l of [undefined, null, 'chilbi', 7, {}, [], ['gibtesnicht', '__proto__', 5, null]]) assert.deepEqual(eigene(l), [ERSTER], JSON.stringify(l)); assert.deepEqual(eigene(['mensa', 'chilbi', 'mensa', 'lager']), [ERSTER, 'chilbi', 'mensa']);
  for (const [i, o] of ORTE_ALLE.entries()) { const n = ersteStufe(o); assert.deepEqual([stufe(n).ort, stufe(n).abend], [o, 1]); assert.deepEqual(orteBis(n), ORTE_ALLE.slice(0, i + 1)); }
  assert.deepEqual(sparziel({ kasse: 141, geld: 50, phase: 'warten', bezahlt: [ERSTER] }), { ort: 'chilbi', preis: 300, hat: 141, fehlt: 159 }); assert.equal(sparziel({ kasse: 141, geld: 50, phase: 'abend', bezahlt: [ERSTER] }).fehlt, 109, 'während der Schicht zählt schon mit, was heute hereinkam');
  assert.equal(sparziel({ kasse: 900, geld: 0, bezahlt: [ERSTER, 'mensa'] }).ort, 'chilbi', 'das Billigste zuerst, auch wenn man es übersprungen hat'); assert.equal(sparziel({ kasse: 0, geld: 0, bezahlt: ORTE_ALLE }), null, 'es gehört euch alles');
});

// ---------- Zahlen ----------
test('Zahlen: Die Kasse sinkt, der Ort gehört euch, und an der Tafel hängt sein erster Abend', () => {
  const { k, z, zahle, e, aus, notizen } = halle({ n: 2, kasse: 450 }); assert.deepEqual(z.bezahlt, [ERSTER]); k.befehl('b', { t: 'bereit', an: true }); aus.length = 0; zahle('chilbi');
  assert.deepEqual([z.kasse, z.bezahlt, wohin(z)], [150, [ERSTER, 'chilbi'], ['chilbi', ersteStufe('chilbi'), 1]]); const [m] = e('angezahlt'); assert.deepEqual([m.ort, m.wer, m.an], ['chilbi', 'a', null], 'alle erfahren es'); assert.equal(e('ziel').length, 0, 'eine Meldung genügt'); assert.deepEqual(z.bereit, {}, 'zugesagt hat man für etwas anderes');
  const n = notizen.filter((x) => x.art === 'angezahlt'); assert.equal(n.length, 1); assert.deepEqual([n[0].ort, n[0].preis], ['chilbi', 300]); aus.length = 0; lauf(k, 0.2); const d = Object.assign({}, ...aus.filter((x) => x.t === 'd').map((x) => x.d)); for (const p of ['kasse', 'bezahlt', 'ziel', 'stufe', 'abend']) assert.ok(p in d, `${p} geht an alle`);
  assert.deepEqual(JSON.parse(JSON.stringify(z.bezahlt)), z.bezahlt);
});
test('Zahlen: Genau genug reicht, ein Franken zu wenig nicht, und zweimal zahlt man nie', () => {
  const { z, zahle, e } = halle({ n: 2, kasse: 299 }); zahle('chilbi'); assert.deepEqual([z.kasse, z.bezahlt, wohin(z)], [299, [ERSTER], [ERSTER, 1, 1]]); z.kasse = 300; zahle('chilbi'); assert.deepEqual([z.kasse, z.bezahlt], [0, [ERSTER, 'chilbi']]);
  z.kasse = 5000; zahle('chilbi'); zahle('chilbi', 'b'); assert.equal(z.kasse, 5000, 'drücken zwei zugleich, zählt es einmal'); assert.equal(e('angezahlt').length, 1);
});
test('Zahlen: Falsche Orte und Unsinn nimmt niemand an', () => {
  const { z, zahle, e } = halle({ kasse: 90000 }); for (const x of [ERSTER, HALLE, 'gibtesnicht', 'probe-schwamm', '__proto__', 'constructor', 'toString', '', null, undefined, 7, ['chilbi'], { ort: 'chilbi' }]) zahle(x); assert.deepEqual([z.kasse, z.bezahlt, e('angezahlt').length], [90000, [ERSTER], 0]);
});
test('Zahlen: Nur in der Halle, nicht unterwegs, nicht bei der Zeitung und nicht, wenn der Wagen schon anfährt', () => {
  const { k, z, zahle } = halle({ kasse: 1000 }); k.befehl('a', { t: 'start' }); assert.equal(z.phase, 'abend'); zahle('chilbi'); k.beenden(false); assert.equal(z.phase, 'ende'); zahle('chilbi'); assert.deepEqual([z.kasse, z.bezahlt], [1000, [ERSTER]]); k.befehl('a', { t: 'halle' }); zahle('chilbi'); assert.equal(z.kasse, 700);
  const w = halle({ n: 2, kasse: 1000 }); w.k.befehl('a', { t: 'bereit', an: true }); w.k.befehl('b', { t: 'bereit', an: true }); lauf(w.k, 1); assert.ok(w.z.ab > 0); w.zahle('chilbi'); assert.equal(w.z.kasse, 1000); lauf(w.k, 3); assert.equal(w.z.ort, ERSTER);
});
test('Zahlen: Wer genug hat, darf einen Ort überspringen und den übersprungenen später nachholen', () => {
  const { k, z, zahle } = halle({ kasse: ANZAHLUNG.mensa + ANZAHLUNG.chilbi }); zahle('mensa'); assert.deepEqual([z.bezahlt, wohin(z)], [[ERSTER, 'mensa'], ['mensa', ersteStufe('mensa'), 1]]); zahle('chilbi'); assert.deepEqual([z.kasse, z.bezahlt, wohin(z)], [0, [ERSTER, 'chilbi', 'mensa'], ['chilbi', 3, 1]]);
  schicht(k); const s = schicht(k); assert.deepEqual([s.war, s.weiter, wohin(z)], [['chilbi', 4, 2], 'mensa', ['mensa', 5, 1]], 'nach der Chilbi kommt die schon bezahlte Mensa');
});
test('Zahlen: Was am neuen Ort keinen Platz hat, kommt vom Wagen herunter', () => { const { z, zahle } = halle({ kasse: 300, besitz: ['wecker', 'spender'] }); assert.deepEqual(geladen(z).sort(), ['spender', 'wecker']); zahle('chilbi'); assert.deepEqual(geladen(z), ['wecker', 'spender'].filter((g) => regeln('chilbi').laden.includes(g))); });
test('Zahlen: An der Tafel geht es wie am Regal mit E, und ohne Geld kann man sie nur anschauen', () => {
  const { k, z, a, e } = halle({ kasse: 299 }), hin = () => { amOrt(HALLE); const q = STATIONEN.tafel, p = freihalten('k', { x: q.x, z: q.z + 0.95 }, 0.27); Object.assign(a, { raum: 'k', x: p.x, z: p.z, w: Math.PI, g: 0, n: 0 }); }, was = () => { hin(); return aktionen(z, a, 'tafel').map((x) => x.text); };
  assert.deepEqual(was(), ['Einsätze anschauen']); k.befehl('a', { t: 'tun', z: 'tafel', a: 'anzahlen:chilbi' }); assert.equal(z.kasse, 299); z.kasse = 300; assert.deepEqual(was(), ['Chilbi anzahlen (300 Franken)', 'Einsätze anschauen']); k.befehl('a', { t: 'tun', z: 'tafel', a: 'anzahlen:mensa' }); assert.equal(z.kasse, 300, 'nur, was dort steht'); k.befehl('a', { t: 'tun', z: 'tafel', a: 'anzahlen:chilbi' }); assert.deepEqual([z.kasse, z.bezahlt, e('angezahlt').length], [0, [ERSTER, 'chilbi'], 1]);
});

// ---------- Die Laufbahn hängt am Geld ----------
test('Laufbahn: Solange der nächste Ort nicht bezahlt ist, bleibt man, und die Abende zählen weiter', () => {
  const { k, z } = halle(); for (let abend = 1; abend < 7; abend++) { const s = schicht(k, { geld: 10 }), n = Math.min(abend, LEITER[0].abende); assert.deepEqual([s.war, s.weiter], [[ERSTER, n, abend], null]); assert.deepEqual(wohin(z), [ERSTER, Math.min(abend + 1, LEITER[0].abende), abend + 1]); }
  assert.equal(z.kasse, 60); const s = schicht(k, { zu: true }); assert.deepEqual([s.war[2], wohin(z)], [7, [ERSTER, 2, 7]], 'nach einem Skandal derselbe Abend noch einmal');
});
test('Laufbahn: Wer früher zahlt, zieht früher weiter, und wer am letzten Abend schon bezahlt hat, liest es in der Zeitung', () => {
  const { k, z, zahle } = halle({ kasse: 700 }); schicht(k); assert.deepEqual(wohin(z), [ERSTER, 2, 2]); zahle('chilbi'); assert.deepEqual(wohin(z), ['chilbi', 3, 1], 'die zweite Schicht an der Raststätte braucht es nicht');
  assert.equal(schicht(k).weiter, null); assert.deepEqual(wohin(z), ['chilbi', 4, 2]); assert.equal(schicht(k).weiter, null, 'die Mensa ist noch nicht bezahlt'); assert.deepEqual(wohin(z), ['chilbi', 4, 3]);
  const h = halle({ bezahlt: ['chilbi'], wo: { stufe: 2 } }), s = schicht(h.k); assert.deepEqual([s.weiter, wohin(h.z)], ['chilbi', ['chilbi', 3, 1]]);
});
test('Laufbahn: Von der Raststätte bis ins Finale, jeder Ort bezahlt, sobald das Geld da ist, und dort endlos weiter', () => {
  const { k, z, zahle } = halle(), reise = []; for (let i = 0; i < 24; i++) { const Z = sparziel(z); if (Z && z.abend === 3) { z.kasse = Z.preis; zahle(Z.ort); assert.equal(z.kasse, 0); } reise.push(z.ziel); schicht(k); }
  assert.deepEqual([...new Set(reise)], ORTE_ALLE); for (const o of ORTE_ALLE.slice(0, -1)) assert.equal(reise.filter((x) => x === o).length, 2, `${o}: zwei Abende, dann ist der nächste Ort bezahlt`); assert.deepEqual([z.bezahlt, z.ziel, sparziel(z)], [ORTE_ALLE, FINALE, null]); assert.ok(z.stufe > ersteStufe(FINALE) + 5);
});
test('Laufbahn: Im freien Spiel bleibt man, wo man ist, und ein gewählter später Abend zählt weiter', () => {
  assert.deepEqual(danach({ stufe: 0, gastOrt: null, ziel: null, ort: 'huette', abend: 4, bezahlt: ORTE_ALLE }), { stufe: 0, ort: 'huette', abend: 5 });
  assert.deepEqual(einsatz({ stufe: 2, abend: 6 }), { stufe: 2, ort: ERSTER, abend: 6, gastOrt: null }); assert.equal(einsatz({ stufe: 1, abend: 6 }).abend, 1, 'nur der letzte Abend eines Orts zählt weiter'); for (const abend of [NaN, Infinity, -3, 'x', null, 1.5]) assert.equal(einsatz({ stufe: 2, abend }).abend, 2, String(abend)); assert.equal(einsatz({ stufe: 2, abend: 1e9 }).abend, 999);
  assert.equal(einsatz({ stufe: ersteStufe(FINALE) + 3, abend: 40 }).abend, 4, 'im Finale zählt die Stufe');
});

// ---------- Was der Browser sich merkt ----------
test('Alter Spielstand: Fehlt die Liste, gilt als bezahlt, was man sich schon erspielt hatte', () => {
  assert.deepEqual(vonFrueher(null, 1), [ERSTER]); assert.deepEqual(vonFrueher(undefined, 6), [ERSTER, 'chilbi', 'mensa']); assert.deepEqual(vonFrueher(null, 40), ORTE_ALLE); assert.deepEqual(vonFrueher([], 6), [ERSTER], 'steht sie da, gilt sie'); assert.deepEqual(vonFrueher(['chilbi'], 1), [ERSTER, 'chilbi']);
  const k = new Kueche({ senden() {} }); k.inDieHalle({ stufe: 1 }); k.ausstatten({ kasse: 200, besitz: ['wecker'] }); assert.deepEqual(k.z.bezahlt, [ERSTER], 'schickt ein Browser nichts, gehört nur die Raststätte');
});
test('Mitspieler: Kasse und Orte gehören dem, der aufmacht; wer dazukommt, verliert nichts und bekommt dazu, was hier bezahlt wurde', () => {
  const { k, z, zahle } = halle({ kasse: 400, bezahlt: [] }); k.beitreten('b', 'B', 1); k.ausstatten({ besitz: [], kasse: 9999, bezahlt: ['mensa', 'ochsen'] }, true); assert.deepEqual([z.kasse, z.bezahlt], [400, [ERSTER]], 'sein Geld und seine Orte bleiben bei ihm'); zahle('chilbi', 'b'); assert.deepEqual(z.bezahlt, [ERSTER, 'chilbi'], 'aus der gemeinsamen Kasse zahlen darf jeder');
  const seine = eigene([...['mensa', 'ochsen'], ...z.bezahlt]); assert.deepEqual(seine, [ERSTER, 'chilbi', 'mensa', 'ochsen'], 'so merkt es sich sein Browser (haupt.js)');
});

// ---------- Der goldene Pfeil und der Blechkoch ----------
test('Goldener Pfeil: zuerst laden, dann kaufen, was weniger kostet als der Ort, dann zahlen, dann einsteigen', () => {
  const pfeil = (h) => lagerHinweis(h.z, h.a); assert.ok(VORHER.length >= 2);
  assert.equal(pfeil(halle({ kasse: 0 })).ziel, 'rampe'); assert.match(pfeil(halle({ kasse: 299 })).a, /^kaufen:/, 'es reicht noch nicht: wie bisher'); assert.match(pfeil(halle({ kasse: 300 })).text, / oder Chilbi\? Beides reicht nicht$/, 'die Zeitung sagt, es reicht für die Chilbi: Dann schickt der Pfeil einen nicht am Ort vorbei'); assert.equal(pfeil(halle({ kasse: 300 })).ziel, 'tafel'); assert.match(pfeil(halle({ kasse: 299 + GERAETE.haube.preis + 1 })).a, /^kaufen:/, 'reicht es für beides, geht ein Gerät vor, das weniger kostet als der Ort');
  const voll = halle({ kasse: 300, besitz: Object.keys(GERAETE) }), p = pfeil(voll), g = regeln(ERSTER).laden.find((x) => geladen(voll.z).includes(x)); assert.deepEqual([p.ziel, p.ort, p.text], ['tafel', 'chilbi', 'Chilbi anzahlen: 300 Franken']); voll.k.befehl('a', { t: 'laden', was: g, an: false }); assert.equal(pfeil(voll).a, 'nehmen:' + g, 'zuerst kommt auf den Wagen, was passt'); voll.k.befehl('a', { t: 'laden', was: g, an: true });
  voll.zahle('chilbi'); assert.equal(pfeil(voll).ziel, 'rampe'); voll.z.kasse = 5000; assert.equal(pfeil(voll).ziel, 'rampe', 'eben erst bezahlt: Zuerst wird dort gekocht'); voll.k.befehl('a', { t: 'ziel', stufe: 4 }); assert.equal(pfeil(voll).ort, 'mensa'); voll.k.befehl('a', { t: 'bereit', an: true }); assert.ok(istBereit(voll.z, voll.a)); assert.equal(pfeil(voll), null, 'wer bereit ist, wird nicht mehr weggeschickt');
  const alt = Object.keys(ORTE).find((id) => ORTE[id].probe); if (alt) { const v = halle({ kasse: 5000, besitz: Object.keys(GERAETE), wo: { ort: alt } }); assert.equal(v.z.ziel, alt); assert.notEqual(pfeil(v)?.ziel, 'tafel', 'wer einen Versuch gewählt hat, will nicht weiterziehen'); }
});
for (const n of [1, 2, 4]) test(`Blechkoch (${n}): Mit genug Geld kommt er von allein von der Raststätte an die Chilbi`, () => {
  const start = ANZAHLUNG.chilbi + kosten(VORHER) + 60, { k, z, e } = halle({ n, kasse: start, samen: 40 + n }), l = Object.keys(z.sp).map((id) => new Roboter(k, id)); let t = 0; for (; t < 90 && z.phase === 'warten'; t += 1 / 30) { for (const r of l) r.schritt(1 / 30); k.schritt(1 / 30); }
  const log = l.map((r) => r.log.join(', ')).join(' | '); assert.deepEqual([z.phase, z.ort, z.stufe, z.abend], ['abend', 'chilbi', 3, 1], `nach ${t.toFixed(0)} s: ${log}`); assert.equal(e('angezahlt').length, 1); assert.equal(z.kasse, start - ANZAHLUNG.chilbi - kosten(e('gekauft').map((m) => m.was))); assert.ok(e('gekauft').length >= 1, 'zuerst hat er eingekauft'); assert.ok(t < 60, `${t.toFixed(0)} s`);
});
test('Blechkoch: Er kocht sich die Anzahlung selbst zusammen, zahlt und steht danach an der Chilbi', () => {
  const { k, z } = halle({ kasse: 60, besitz: ['kiste', 'hobel', 'wecker', 'spender'], samen: 5 }), r = new Roboter(k, 'a', { kennt: true }), orte = []; let t = 0;
  for (; t < 4000 && z.ort !== 'chilbi'; t += 1 / 30) { if (z.phase === 'ende') { orte.push(`${z.ende.ort} ${z.ende.abend}`); k.befehl('a', { t: 'halle' }); } r.schritt(1 / 30); k.schritt(1 / 30); }
  assert.equal(z.ort, 'chilbi', orte.join(', ')); assert.ok(orte.length >= 1 && orte.length <= 4, orte.join(', ')); assert.ok(gehoert(z, 'chilbi'));
});
