// Version 15: Kasse und Laden, die Karte des Abends, Küchengeräte (Wecker, Saucenspender, Schneidemaschine, Fritteuse, Geschirrspüler)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { GERICHTE, GERAETE, GERAET, KARTE, GAR } from '../src/gemeinsam/daten.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { koerper } from '../src/gemeinsam/form.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
/** Eine Küche vor dem Abend. besitz: was schon gekauft ist, kasse: was in der Kasse liegt */
function vorher(besitz = [], kasse = 0, samen = 11, n = 1) { const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i); k.ausstatten({ kasse, besitz }); return { k, z: k.z, a: k.z.sp.a, b: k.z.sp.b, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) }; }
/** Dieselbe Küche mitten im Abend, ohne Gäste, Hummer und Besuch */
function kueche(besitz, abend = 2, samen = 11, n = 1) { const x = vorher(besitz, 0, samen, n), k = x.k; k.z.abend = abend; k.los([]); k.plan.gast = k.plan.kontrolle = k.plan.hummer = 1e9; x.aus.length = 0; return x; }
const ALLE = Object.keys(GERAETE), hin = (k, s, id) => { const q = STATIONEN[id]; Object.assign(s, { raum: 'k', x: q.x, z: q.z + 0.8, w: Math.PI, g: 0 }); }, tu = (k, s, id, a) => { hin(k, s, id); k.befehl(s.id, { t: 'tun', z: id, a }); };
const karteVon = (abend, samen, besitz = []) => { const { k } = vorher(besitz, 0, samen); k.z.abend = abend; k.los([]); return k.z.karte; };

// ---------- Kasse und Laden ----------
test('Kasse: Was ein Abend einbringt, bleibt in der Kasse; gekauft wird zwischen den Abenden, jedes Gerät einmal und nur mit genug Geld', () => {
  const { k, z, e } = vorher([], 0); z.abend = 1; k.los([]); z.geld = 500; k.befehl('a', { t: 'kaufen', was: 'wecker' }); assert.deepEqual(z.besitz, [], 'während des Abends ist der Laden zu');
  k.beenden(false); assert.equal(z.phase, 'ende'); assert.equal(z.kasse, 500); assert.equal(z.ende.kasse, 500);
  for (const was of ['wecker', 'wecker', 'unsinn', '__proto__', 'spueler']) k.befehl('a', { t: 'kaufen', was });
  assert.deepEqual(z.besitz, ['wecker'], 'doppelt, erfunden und zu teuer geht nicht'); assert.equal(z.kasse, 500 - GERAETE.wecker.preis); assert.equal(e('gekauft').length, 1);
  k.befehl('a', { t: 'kaufen', was: 'spender' }); assert.deepEqual(z.besitz, ['wecker', 'spender']); assert.equal(z.kasse, 500 - GERAETE.wecker.preis - GERAETE.spender.preis);
});
test('Die Küche gehört dem, der sie aufmacht: Er bringt Kasse und Geräte mit, wer dazukommt nur seine Geräte, und nicht mitten im Abend', () => {
  const { k, z, e } = vorher(['fritteuse', 'erfunden'], 340); assert.equal(z.kasse, 340); assert.deepEqual(z.besitz, ['fritteuse']);
  k.ausstatten({ kasse: 9000, besitz: ['wecker', 'fritteuse'] }, true); assert.equal(z.kasse, 340, 'die Kasse des Gastes zählt nicht'); assert.deepEqual(z.besitz, ['wecker', 'fritteuse']); assert.deepEqual(e('mitgebracht')[0].was, ['wecker']);
  z.abend = 2; k.los([]); k.ausstatten({ besitz: ['spueler'] }, true); assert.ok(!z.besitz.includes('spueler'), 'mitten im Abend wird nichts aufgestellt');
  for (const unsinn of [null, 7, 'x', { besitz: 'wecker' }, { kasse: 'viel' }, { kasse: -5, besitz: new Array(99).fill('wecker') }]) k.ausstatten(unsinn); assert.ok(z.kasse >= 0); assert.deepEqual(z.besitz, ['wecker', 'fritteuse']);
});
test('Ein Gerät steht nur in der Küche, wenn es gekauft ist', () => {
  const ohne = kueche([]), mit = kueche(ALLE); for (const x of [ohne, mit]) x.a.hand = { art: 'stuecke', teile: [] };
  for (const id of ['fritteuse', 'schneider']) { tu(ohne.k, ohne.a, 'kartoffel', 'nehmen'); hin(ohne.k, ohne.a, id); assert.deepEqual(aktionen(ohne.z, ohne.a, id), [], id + ' gibt es noch nicht'); }
  mit.a.hand = null; tu(mit.k, mit.a, 'kartoffel', 'nehmen'); hin(mit.k, mit.a, 'fritteuse'); assert.deepEqual(aktionen(mit.z, mit.a, 'fritteuse').map((x) => x.text), ['In die Fritteuse']); hin(mit.k, mit.a, 'schneider'); assert.deepEqual(aktionen(mit.z, mit.a, 'schneider').map((x) => x.text), ['In die Schneidemaschine']);
});

// ---------- Die Karte des Abends ----------
test('Karte: Am ersten Abend stehen drei einfache Gerichte darauf, und nicht jedes Mal dieselben', () => {
  const gesehen = new Set(), erste = new Set();
  for (let s = 1; s <= 30; s++) { const karte = karteVon(1, s * 97); assert.equal(karte.length, KARTE.gross[1]); assert.equal(new Set(karte).size, karte.length); for (const g of karte) { assert.ok(GERICHTE[g].einfach && GERICHTE[g].ab === 1 && !GERICHTE[g].braucht, g); gesehen.add(g); } erste.add(karte[0]); }
  assert.equal(gesehen.size, Object.keys(GERICHTE).filter((g) => GERICHTE[g].einfach && !GERICHTE[g].ort).length, 'jedes einfache Gericht kommt einmal dran'); assert.ok(erste.size >= 4, 'das erste Gericht wechselt');
});
test('Karte: Später wächst sie, höchstens zwei einfache Gerichte bleiben, und was ein Gerät braucht, gibt es erst mit dem Gerät', () => {
  for (let s = 1; s <= 20; s++) for (const abend of [2, 3, 5, 9]) {
    const ohne = karteVon(abend, s * 31 + abend), mit = karteVon(abend, s * 31 + abend, ALLE), gross = KARTE.gross[Math.min(abend, KARTE.gross.length - 1)];
    assert.ok(ohne.length <= gross && ohne.length >= 3, `Abend ${abend}: ${ohne.length} Gerichte`); assert.ok(ohne.every((g) => GERICHTE[g].ab <= abend && !GERICHTE[g].braucht)); assert.ok(ohne.filter((g) => GERICHTE[g].einfach).length <= KARTE.einfach);
    assert.ok(mit.every((g) => GERICHTE[g].ab <= abend));
  }
  const braucht = new Set(); for (let s = 1; s <= 40; s++) for (const g of karteVon(4, s * 53, ALLE)) if (GERICHTE[g].braucht) braucht.add(g); assert.deepEqual([...braucht].sort(), ['carpaccio', 'frites']);
});
test('Karte: Was ein neu gekauftes Gerät bringt, steht am nächsten Abend sicher darauf und wird gleich bestellt; nie dreimal dasselbe hintereinander', () => {
  for (let s = 1; s <= 12; s++) {
    const { k, z } = vorher([], 2000, s * 211); z.abend = 3; k.befehl('a', { t: 'kaufen', was: 'fritteuse' }); k.los([]); assert.ok(z.karte.includes('frites'), 'Pommes Frites stehen auf der Karte');
    const bestellt = []; k.plan.kontrolle = k.plan.hummer = 1e9; for (let i = 0; i < 9; i++) { k.plan.gast = 0; k.schritt(1 / 30); const g = Object.values(z.gaeste).at(-1); bestellt.push(g.gericht); z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; }
    assert.ok(bestellt.slice(0, 3).includes('frites'), 'einer der ersten drei bestellt das Neue: ' + bestellt.join(' ')); assert.ok(bestellt.every((g) => z.karte.includes(g)));
    for (let i = 2; i < bestellt.length; i++) assert.ok(!(bestellt[i] === bestellt[i - 1] && bestellt[i] === bestellt[i - 2]), 'dreimal hintereinander: ' + bestellt.join(' '));
  }
});

// ---------- Schneidemaschine ----------
test('Schneidemaschine: acht Scheiben aus allem, was man hineinlegt, auch aus dem Steak; solange sie läuft, kommt keiner dran', () => {
  const { k, z, a, e } = kueche(['schneider']);
  for (const zutat of ['kartoffel', 'gurke', 'karotte', 'kuehlschrank']) {
    tu(k, a, zutat, 'nehmen:1'); assert.equal(a.hand.teile.length, 1); const roh = a.hand.teile[0].z; tu(k, a, 'schneider', 'ablegen'); assert.equal(a.hand, null); const g = z.gef.schneider, l = g.teile.map((t) => koerper(t).anteil);
    assert.equal(l.length, GERAET.schneider.scheiben, zutat); assert.ok(Math.abs(l.reduce((x, y) => x + y, 0) - 1) < 0.01, 'nichts geht verloren'); assert.ok(Math.max(...l) < 0.3, 'keine Scheibe ist ein Klotz'); assert.ok(g.teile.every((t) => t.z === roh));
    assert.deepEqual(aktionen(z, a, 'schneider'), [], 'sie läuft noch'); lauf(k, GERAET.schneider.dauer + 0.2); tu(k, a, 'schneider', 'nehmen'); assert.equal(a.hand.teile.length, GERAET.schneider.scheiben); tu(k, a, 'muell', 'weg'); assert.equal(a.hand, null);
  }
  assert.equal(e('schneidet').length, 4);
  tu(k, a, 'gurke', 'nehmen'); assert.equal(a.hand.teile.length, 2, 'ein Griff sind zwei Gurken'); tu(k, a, 'schneider', 'ablegen'); assert.equal(z.gef.schneider.teile.length, GERAET.schneider.scheiben * 2, 'acht Scheiben aus jeder'); lauf(k, 2.5); tu(k, a, 'schneider', 'nehmen'); tu(k, a, 'muell', 'weg');
  tu(k, a, 'tomate', 'nehmen:1'); tu(k, a, 'schneider', 'ablegen'); lauf(k, 2.5); tu(k, a, 'schneider', 'nehmen'); hin(k, a, 'schneider'); assert.deepEqual(aktionen(z, a, 'schneider'), [], 'acht Scheiben passen nicht mehr hinein');
  a.hand.teile = a.hand.teile.slice(0, GERAET.schneider.platz); tu(k, a, 'schneider', 'ablegen'); lauf(k, 2.5); assert.equal(z.gef.schneider.teile.length, GERAET.schneider.platz * 2, 'Geschnittenes wird noch einmal halbiert');
});

// ---------- Fritteuse ----------
test('Fritteuse: bräunt ohne Wenden rundherum, klingelt von selbst, und wer sie vergisst, hat brennendes Fett', () => {
  const { k, z, a, e } = kueche(['schneider', 'fritteuse']), f = z.gef.fritteuse; tu(k, a, 'kartoffel', 'nehmen:1'); tu(k, a, 'schneider', 'ablegen'); lauf(k, 2.5); tu(k, a, 'schneider', 'nehmen'); tu(k, a, 'fritteuse', 'ablegen'); assert.equal(f.teile.length, 8); hin(k, a, 'tomate');
  lauf(k, 12); for (const t of f.teile) { assert.ok(Math.min(...t.b) > GAR.blass, 'jede Seite hat Farbe'); assert.ok(Math.max(...t.b) < GAR.verbrannt, 'nichts ist schwarz'); assert.ok(t.k >= GAR.roh, 'innen gar'); }
  assert.ok(e('wecker').some((m) => m.z === 'fritteuse'), 'sie hat geklingelt, auch ohne Küchenwecker'); assert.equal(f.feuer, 0);
  lauf(k, 20); assert.ok(f.teile.some((t) => Math.max(...t.b) > GAR.verbrannt), 'nach einer halben Minute ist es Kohle'); lauf(k, 16); assert.ok(f.feuer > 0, 'und dann brennt das Fett');
  a.hand = { art: 'loescher' }; hin(k, a, 'fritteuse'); assert.ok(aktionen(z, a, 'fritteuse').some((x) => x.a === 'loeschen'));
});
test('Fritteuse: Gold heraus und auf den Teller, das gibt Pommes ohne Makel beim Braten', () => {
  const { k, z, a } = kueche(['schneider', 'fritteuse']); tu(k, a, 'kartoffel', 'nehmen:1'); tu(k, a, 'schneider', 'ablegen'); lauf(k, 2.5); tu(k, a, 'schneider', 'nehmen'); tu(k, a, 'fritteuse', 'ablegen'); hin(k, a, 'tomate'); lauf(k, 11);
  tu(k, a, 'fritteuse', 'nehmen'); assert.equal(a.hand.teile.length, 8); assert.equal(z.gef.fritteuse.teile.length, 0); assert.ok(a.hand.teile.every((t) => t.k >= GAR.roh && Math.max(...t.b) < GAR.verbrannt));
});

// ---------- Geschirrspüler ----------
test('Geschirrspüler: schmutzige Teller hinein, nach zwanzig Sekunden sauber, ausräumen füllt den Stapel', () => {
  const { k, z, a, e } = kueche(['spueler']), sp = z.gef.spuele, vor = z.stapel; a.hand = { art: 'teller', dreckig: true, anzahl: 3, teile: [], sauce: [] }; hin(k, a, 'spuele');
  assert.deepEqual(aktionen(z, a, 'spuele').map((x) => x.text), ['In den Geschirrspüler']); k.befehl('a', { t: 'tun', z: 'spuele', a: 'abstellen' }); assert.equal(a.hand, null); assert.equal(sp.drin, 3); assert.equal(sp.schmutzig || 0, 0, 'nichts liegt im Becken');
  lauf(k, GERAET.spueler.dauer - 1); assert.equal(sp.sauber, 0); lauf(k, 1.5); assert.equal(sp.sauber, 3); assert.equal(sp.drin, 0); assert.equal(e('spuelerFertig').length, 1);
  hin(k, a, 'spuele'); assert.ok(aktionen(z, a, 'spuele').some((x) => x.a === 'ausraeumen')); k.befehl('a', { t: 'tun', z: 'spuele', a: 'ausraeumen' }); assert.equal(z.stapel, vor + 3); assert.equal(sp.sauber, 0);
});
test('Geschirrspüler: Ohne ihn kommen die Teller wie bisher ins Becken; er fasst sechs', () => {
  const ohne = kueche([]); ohne.a.hand = { art: 'teller', dreckig: true, anzahl: 2, teile: [], sauce: [] }; hin(ohne.k, ohne.a, 'spuele'); assert.deepEqual(aktionen(ohne.z, ohne.a, 'spuele').map((x) => x.text), ['In die Spüle und abwaschen']);
  const { k, z, a } = kueche(['spueler']); a.hand = { art: 'teller', dreckig: true, anzahl: GERAET.spueler.platz, teile: [], sauce: [] }; tu(k, a, 'spuele', 'abstellen'); assert.equal(z.gef.spuele.drin, GERAET.spueler.platz);
  a.hand = { art: 'teller', dreckig: true, anzahl: 1, teile: [], sauce: [] }; hin(k, a, 'spuele'); assert.deepEqual(aktionen(z, a, 'spuele').map((x) => x.text), ['In die Spüle und abwaschen'], 'voll: der nächste Teller kommt ins Becken');
});
test('Geschirrspüler: Über die offene Klappe stolpert, wer rennt', () => {
  const { k, z, a, e } = kueche(['spueler']), q = STATIONEN.spuele; a.hand = { art: 'teller', dreckig: true, anzahl: 2, teile: [], sauce: [] }; tu(k, a, 'spuele', 'abstellen'); lauf(k, 21); assert.equal(z.gef.spuele.sauber, 2);
  Object.assign(a, { x: q.x - 0.8, z: q.z, g: 1 }); lauf(k, 0.3); assert.ok(!(a.liegt > 0), 'wer geht, kommt vorbei'); Object.assign(a, { x: q.x - 0.8, z: q.z, g: 2 }); lauf(k, 0.2); assert.ok(a.liegt > 0, 'wer rennt, liegt'); assert.equal(e('klappe').length, 1);
});

// ---------- Küchenwecker und Saucenspender ----------
test('Küchenwecker: klingelt, wenn in einer Pfanne etwas gewendet werden muss, aber nur, wenn man ihn hat', () => {
  for (const besitz of [[], ['wecker']]) {
    const { k, z, a, e } = kueche(besitz); tu(k, a, 'kuehlschrank', 'nehmen:1'); tu(k, a, 'pfanne1', 'ablegen'); assert.equal(z.gef.pfanne1.teile.length, 1); hin(k, a, 'tomate'); lauf(k, 40);
    assert.equal(e('wecker').some((m) => m.z === 'pfanne1'), besitz.length > 0, besitz.length ? 'er klingelt' : 'ohne Wecker bleibt es still');
  }
});
test('Saucenspender: Der erste Druck sitzt, jeder weitere gibt eine Pfütze', () => {
  const { k, z, a, e } = kueche(['spender']), pass = Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'pass'); k.befehl('a', { t: 'spender' }); assert.equal(e('spender').length, 0, 'nur beim Anrichten');
  tu(k, a, 'teller', 'nehmen'); tu(k, a, pass, 'abstellen'); hin(k, a, pass); k.befehl('a', { t: 'tun', z: pass, a: aktionen(z, a, pass)[0].a }); assert.equal(a.mini, pass, 'steht am Pass und richtet an');
  k.befehl('a', { t: 'spender' }); assert.deepEqual(e('spender').map((m) => m.daneben), [false]); assert.equal(Object.keys(z.pfuetzen).length, 0);
  k.befehl('a', { t: 'spender' }); assert.deepEqual(e('spender').map((m) => m.daneben), [false, true]); assert.equal(Object.values(z.pfuetzen)[0].art, 'sauce');
  k.befehl('a', { t: 'mini', an: false }); assert.ok(!a.gepumpt, 'beim nächsten Teller sitzt der erste Druck wieder');
  const ohne = kueche([]); ohne.k.befehl('a', { t: 'spender' }); assert.equal(ohne.e('spender').length, 0);
});

// ---------- Ganze Abende mit Geräten ----------
for (const [n, abend, samen] of [[1, 2, 404], [2, 3, 505], [3, 5, 606]]) test(`Blechköche mit allen Geräten: ${n} Koch/Köche, Abend ${abend}`, () => {
  const { k, hang, ende, R } = spiele(n, abend, samen, undefined, { besitz: ALLE }); assert.deepEqual(hang, [], 'niemand hängt fest'); const hinher = hinUndHer(R); assert.ok(hinher.length <= 4, 'Hinweise heben sich auf: ' + hinher.slice(0, 5).join(', '));
  assert.equal(k.z.phase, 'ende'); assert.ok(ende.bedient >= [0, 3, 6, 7][n], `bedient: ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen); assert.ok(ende.kasse >= ende.geld && ende.geld > 0, 'der Abend füllt die Kasse');
  const log = Object.values(R).flatMap((r) => r.log).join('\n'); assert.match(log, /Schneidemaschine|Fritteuse|Geschirrspüler/, 'die Geräte werden gebraucht');
});
