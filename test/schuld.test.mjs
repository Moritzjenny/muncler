// «Das war Ada!»: einem Kollegen die Schuld geben (src/gemeinsam/schuld.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { SCHULD as P, STREICH } from '../src/gemeinsam/daten.js';
import { LEITER, regeln } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { PLAN, RAUM, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
function kueche(ort = 'ausfahrt', n = 2, samen = 7) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push({ an, ...m }) }); ['Ada', 'Bea', 'Cem', 'Dea'].slice(0, n).forEach((name, i) => k.beitreten('p' + i, name, i)); k.einstellen({ ort, abend: 2, stufe: 0 }); k.los(); if (k.z.hummer) k.z.hummer.kiste = 0; if (k.z.zwoelf) k.z.zwoelf = 0.1; k.z.lieferung = null;
  return { k, z: k.z, ada: k.z.sp.p0, bea: k.z.sp.p1, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(i); i++) k.schritt(DT); };
function gast(x) { const { k, z } = x; let g; laufe(k, 120, () => (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil && !o.kritiker && !o.wirt) || (Object.values(z.gaeste).filter((o) => o.zustand === 'bestellen').forEach((o) => k.bestellen(o, x.bea)), null))); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; k.plan.kritiker = 1e9; g.figur = 'reisende_ohne_namen'; g.durst = false; delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
/** Bea bringt einen Teller, auf dem etwas verbrannt ist */
function serviert(x, g, wie = (t) => { t.teile.forEach((s) => { s.b = [3, 3, 3, 3, 3, 3]; }); t.sauce = []; t.gruen = []; }) { const t = teller(g.gericht); wie(t); t.von = 'p0'; x.bea.hand = t; x.aus.length = 0; x.k.servieren(g, x.bea); return x.aus.find((m) => m.t === 'frage'); }
/** Wo es herkommt und wo sie steht: weit weg von der Bahn zur Durchreiche, damit niemand im Weg ist */
const stelle = (s, raum, x, z) => { const p = freihalten(raum, { x, z }, 0.27); Object.assign(s, { raum, x: p.x, z: p.z }); return s; };

test('Bei drei Antworten zählt die vierte Taste nicht: Hinter ihr steht keine Antwort, und er wartet weiter', () => {
  const x = kueche(), { k, z, bea } = x, g = gast(x); serviert(x, g); delete k.fragen.p1.bock; const sterne = z.sterne;
  for (const i of [3, 7, -1, undefined]) { k.bName(bea, { i }); assert.ok(k.fragen.p1, `Taste ${i} zählt als Antwort`); } assert.equal(z.sterne, sterne); assert.equal(g.zustand, 'schaut'); k.bName(bea, { i: k.fragen.p1.richtig }); assert.equal(k.fragen.p1, undefined);
});
test('Schuld: Es gilt an allen acht Orten, nicht in den Versuchen, und allein gibt es niemanden, auf den man zeigen kann', () => {
  for (const o of LEITER) assert.equal(regeln(o.id).schuld, true, o.id); for (const p of PROBEN.filter((p) => !p.wieImSpiel)) assert.equal(regeln(p.id).schuld, false, p.id);
  const k = new Kueche({ r: zufall(3), senden: () => {} }); k.beitreten('p1', 'Bea', 0); k.einstellen({ ort: 'ausfahrt', abend: 2, stufe: 0 }); k.los(); k.z.hummer.kiste = 0; const x = { k, z: k.z, bea: k.z.sp.p1, aus: [] }, g = gast(x), t = teller(g.gericht); t.teile.forEach((s) => { s.b = [3, 3, 3, 3, 3, 3]; }); t.sauce = []; x.bea.hand = t; k.servieren(g, x.bea); assert.ok(k.fragen.p1, 'gefragt wird trotzdem'); assert.equal(k.fragen.p1.bock, undefined);
});
test('Schuld: «Das war Ada!», und Ada hat das Stück im Gesicht; dem Gast ist es danach egal, und er feilscht weiter', () => {
  const x = kueche(), { k, z, ada, bea } = x, g = gast(x), frage = serviert(x, g); assert.equal(frage.bock, 'Ada'); assert.equal(frage.namen.length, 3); const teile = g.teller.teile.length, sterne = z.sterne;
  stelle(ada, 'k', 0, 1.4); ada.hand = { art: 'loescher' }; stelle(bea, 'k', 3, 3); k.bName(bea, { i: 3 }); assert.equal(x.e('schuld').length, 1); assert.equal(x.e('schuld')[0].wen, 'p0'); assert.ok(g.makel.some((m) => m.verziehen)); laufe(k, P.holt - 0.1); assert.equal(k.fluege.length, 0, 'zuerst holt er aus');
  laufe(k, 3, () => x.e('schuldtreffer').length); const t = x.e('schuldtreffer')[0]; assert.equal(t.wie, 'treffer'); assert.equal(t.wen, 'p0'); assert.ok(ada.liegt > 0, 'sie fällt um'); assert.equal(ada.hand, null, 'und verliert, was sie trägt'); assert.ok(ada.fleck.bis > z.t && ada.fleck.bis <= z.t + STREICH.fleck + 0.1);
  assert.equal(g.teller.teile.length, teile > 2 ? teile - 1 : teile, 'das Stück fehlt auf dem Teller, ausser es liegt fast nichts darauf'); assert.equal(z.sterne, sterne); assert.equal(g.feil.frage, false); laufe(k, 8, () => g.zustand !== 'schaut'); assert.ok(['isst', 'zurKasse'].includes(g.zustand), g.zustand); assert.ok(x.e('verkauft').length, 'und kauft es');
});
test('Schuld: Wer einen Haken schlägt, den trifft es nicht; wer geradeaus läuft, schon', () => {
  for (const [haken, wie] of [[true, 'daneben'], [false, 'treffer']]) { const x = kueche(), { k, ada, bea } = x, g = gast(x); serviert(x, g); stelle(ada, 'k', -1.5, 1.5); stelle(bea, 'k', 3, 3); k.bName(bea, { i: 3 }); let flog = false; laufe(k, 4, () => { const da = k.fluege.length > 0; if (da) flog = true; if (flog && haken) ada.z = Math.min(3.2, ada.z + 3.2 * DT); else ada.x = Math.min(2.4, ada.x + 1.2 * DT); return x.e('schuldtreffer').length; }); assert.equal(x.e('schuldtreffer')[0]?.wie, wie); if (haken) { assert.ok(!(ada.liegt > 0)); laufe(k, 2, () => !k.fluege.length); assert.ok(Object.values(k.z.boden).length || Object.values(k.z.gef).some((q) => q.teile?.length), 'es fliegt weiter und liegt jetzt irgendwo'); } }
});
test('Schuld: Wer petzt und in der Bahn stehen bleibt, hat es selbst im Gesicht', () => {
  const x = kueche(), { k, ada, bea } = x, g = gast(x), q = STATIONEN[g.platz]; serviert(x, g); stelle(bea, 'k', q.x - 0.75, q.z); stelle(ada, 'k', q.x - 4, q.z); k.bName(bea, { i: 3 }); laufe(k, 4, () => x.e('schuldtreffer').length); const t = x.e('schuldtreffer')[0]; assert.equal(t.wie, 'imWeg'); assert.equal(t.wen, 'p1'); assert.ok(bea.liegt > 0); assert.ok(!(ada.liegt > 0));
});
test('Schuld: Ein zweites Mal glaubt er es erst, wenn man selbst verpetzt worden ist', () => {
  const x = kueche(), { k, bea, ada } = x, g = gast(x); serviert(x, g); assert.ok(k.fragen.p1.bock); k.bName(bea, { i: 3 }); laufe(k, 3, () => x.e('schuldtreffer').length);
  const noch = (s) => { const t = teller(g.gericht); t.teile.forEach((a) => { a.b = [3, 3, 3, 3, 3, 3]; }); t.sauce = []; delete g.feil; g.zustand = 'wartet'; s.hand = t; s.liegt = 0; k.servieren(g, s); return k.fragen[s.id].bock; }; assert.equal(noch(bea), undefined); assert.equal(noch(ada), 'p1', 'jetzt ist Ada dran'); k.bName(ada, { i: 3 }); laufe(k, 3); assert.equal(noch(bea), 'p0', 'und dann wieder Bea');
});
test('Schuld: War es gar nicht das Bestellte, fliegt der ganze Teller, und er will jetzt sein Essen', () => {
  const x = kueche(), { k, z, ada, bea } = x, g = gast(x), frage = serviert(x, g, (t) => { t.teile = [{ ...t.teile[0], z: 'gurke' }]; t.sauce = []; }); assert.ok(frage.entsetzt); assert.equal(frage.bock, 'Ada'); const sterne = z.sterne; stelle(ada, 'k', 0, 1.4); stelle(bea, 'k', 3, 3); k.bName(bea, { i: 3 }); laufe(k, 4, () => x.e('schuldtreffer').length);
  assert.equal(x.e('schuldtreffer')[0].wie, 'treffer'); assert.ok(ada.liegt > 0); assert.equal(g.zustand, 'wartet'); assert.equal(g.teller, null); assert.equal(g.feil, undefined); assert.ok(!g.entsetzt); assert.equal(z.sterne, sterne, 'kein Stern verloren'); assert.ok(Object.values(z.gaeste).includes(g)); laufe(k, 2); assert.equal(g.zustand, 'wartet');
});
test('Schuld: An jedem Ort mit Durchreiche oder Schwingtür findet das Stück seinen Weg und bleibt dabei in den Räumen', () => {
  for (const { id } of LEITER) { if (regeln(id).ausgabe === 'fest') continue;
    const x = kueche(id), { k, ada, bea } = x, g = gast(x), D = PLAN.DURCH; serviert(x, g); assert.ok(k.fragen.p1?.bock, id); const m = RAUM.k; stelle(ada, 'k', (m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2); stelle(bea, 'k', m.x0 + 0.4, m.z1 - 0.4); k.bName(bea, { i: 3 }); const spur = []; laufe(k, 5, () => { const f = k.fluege.find((o) => o.bahn); if (f) spur.push([f.raum, f.x, f.y, f.z]); return x.e('schuldtreffer').length; });
    assert.ok(spur.length > 3, `${id}: es fliegt (${spur.length}, ${JSON.stringify(x.e('schuldtreffer')[0])})`); for (const [r, a, y, b] of spur) { const w = RAUM[r]; assert.ok(a > w.x0 - 1.3 && a < w.x1 + 1.3 && b > w.z0 - 1.3 && b < w.z1 + 1.3, `${id}: draussen (${r} ${a.toFixed(1)}/${b.toFixed(1)})`); assert.ok(y > 0.9 && y < 1.7, `${id}: Höhe ${y}`); }
    const erst = spur.findIndex(([r]) => r === 'k'); assert.ok(erst > 0, `${id}: durch die Wand geht es einmal`); if (D) { const [, a, y, b] = spur[erst], bei = D.b === 'z' ? b : a; assert.ok(bei > D.offen[0] - 0.4 && bei < D.offen[1] + 0.4 && y > D.y[0] && y < D.y[1], `${id}: durch die Öffnung`); } else assert.ok(x.e('tuer').length, `${id}: die Schwingtür schwingt`);
    assert.equal(x.e('schuldtreffer')[0]?.wen, 'p0', id);
  }
});
test('Schuld: Geht der Gast, der gefragt hat, geht auch das Fenster mit der Frage zu', () => {
  const x = kueche(), { k } = x, g = gast(x); serviert(x, g); assert.equal(k.fragen.p1.gast, g.id); x.aus.length = 0; k.gehen(g); assert.deepEqual(k.fragen, {}); assert.deepEqual(x.aus.filter((m) => m.t === 'frageWeg').map((m) => [m.an, m.g]), [['p1', g.id]]);
});
