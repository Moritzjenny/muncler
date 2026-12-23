// Die Orte der Laufbahn (Version 16): Die Gliederung muss in sich stimmen, damit zwei Agenten daran bauen können, ohne sich zu stören.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GAESTE } from '../src/gemeinsam/daten.js';
import { LEITER, ORTE, FINALE, ort, stufe, gaesteVon } from '../src/gemeinsam/orte/index.js';

const W = new URL('..', import.meta.url), gibt = (pfad) => existsSync(new URL(pfad, W));
const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('Die Leiter hat acht Orte in fester Reihenfolge und endet in der Muncler Cuisine', () => {
  assert.deepEqual(LEITER.map((o) => o.id), ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette', 'hochzeit', 'zug', 'cuisine']);
  assert.deepEqual(LEITER.map((o) => o.nr), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(LEITER.at(-1).id, FINALE); assert.equal(ORTE[FINALE].abende, Infinity); assert.equal(ORTE[FINALE].gebaut, true);
  assert.equal(ort('gibtesnicht').id, FINALE, 'ein unbekannter Ort ist das Finale');
});

test('Jeder Ort hat Namen, Geschichte, Farben und seine Vorlagen', () => {
  for (const o of LEITER) {
    assert.match(o.id, /^[a-z]+$/, `${o.id}: Schlüssel ohne Umlaute`);
    for (const feld of ['name', 'art', 'vorlage', 'licht', 'abendHeisst', 'ausgabe', 'kniff', 'ankunft']) assert.ok(typeof o[feld] === 'string' && o[feld].length > 2, `${o.id}: ${feld} fehlt`);
    assert.ok(o.id === FINALE ? o.abschied === null : o.abschied.length > 20, `${o.id}: Wie es weitergeht, fehlt`);
    assert.ok(o.abende >= 1 && (o.abende === Infinity || o.abende <= 4), `${o.id}: Abende`);
    assert.equal(Object.keys(o.farben).length, 6, `${o.id}: sechs Farben`); for (const [n, f] of Object.entries(o.farben)) { assert.match(n, /^[a-z]+$/); assert.ok(Number.isInteger(f) && f >= 0 && f <= 0xffffff); }
    for (const bild of ['01-Kueche', '02-Gaeste', '03-Figuren-und-Gerichte']) assert.ok(gibt(`docs/bilder/orte/${o.vorlage}/${bild}.webp`), `${o.id}: Vorlage ${bild} fehlt`);
    if (o.id !== FINALE) { assert.ok(o.gerichte.length >= 2, `${o.id}: mindestens zwei Gerichte`); for (const g of o.gerichte) assert.ok(g.name && g.wie && g.ab >= 1 && g.ab <= o.abende, `${o.id}: ${g.name}`); assert.ok(o.gerichte.some((g) => g.ab === 1), `${o.id}: am ersten Abend gibt es etwas zu kochen`); }
  }
});

test('Bis zum Finale sind es 14 Abende, und stufe() weiss, wo man am n-ten Abend steht', () => {
  assert.equal(LEITER.slice(0, -1).reduce((n, o) => n + o.abende, 0), 14);
  assert.deepEqual(stufe(1), { ort: 'ausfahrt', abend: 1, von: 2, letzter: false });
  assert.deepEqual(stufe(2), { ort: 'ausfahrt', abend: 2, von: 2, letzter: true });
  assert.deepEqual(stufe(9), { ort: 'ochsen', abend: 3, von: 3, letzter: true });
  assert.deepEqual(stufe(12), { ort: 'hochzeit', abend: 1, von: 1, letzter: true });
  assert.deepEqual(stufe(14), { ort: 'zug', abend: 2, von: 2, letzter: true });
  assert.deepEqual(stufe(15), { ort: FINALE, abend: 1, von: Infinity, letzter: false });
  assert.deepEqual(stufe(40), { ort: FINALE, abend: 26, von: Infinity, letzter: false });
  assert.equal(stufe(0).ort, 'ausfahrt'); assert.equal(stufe(-3).abend, 1);
});

test('Orte, die noch nicht gebaut sind, lässt die Laufbahn aus', () => {
  const gebaut = LEITER.filter((o) => o.gebaut); let n = 1;
  for (const o of gebaut) { if (o.abende === Infinity) { assert.equal(stufe(n, true).ort, o.id); break; } assert.deepEqual(stufe(n, true), { ort: o.id, abend: 1, von: o.abende, letzter: o.abende === 1 }); n += o.abende; }
  assert.equal(stufe(999, true).ort, FINALE);
});

test('Gäste: Jede Figur hat einen Schlüssel ohne Umlaute, und derselbe Schlüssel meint überall dieselbe Person', () => {
  const wer = new Map();
  for (const o of LEITER) {
    for (const g of o.gaeste) {
      assert.match(g.figur, /^[a-z]+$/, `${o.id}: ${g.figur}`); assert.match(g.zeichen, /^[A-Z]$/, `${o.id}: ${g.name}`); assert.ok(g.name.length > 2);
      if (o.id !== FINALE) assert.ok(g.sieht?.length > 15, `${o.id}: ${g.figur} braucht eine Beschreibung für den, der die Figur baut`);
      if (wer.has(g.figur)) assert.equal(wer.get(g.figur), g.name, `${g.figur} heisst an zwei Orten verschieden`); wer.set(g.figur, g.name);
    }
    assert.equal(new Set(o.gaeste.map((g) => g.figur)).size, o.gaeste.length, `${o.id}: eine Figur steht zweimal in der Liste`);
    if (o.id !== FINALE) assert.ok(o.gaeste.filter((g) => g.muss).length >= 3, `${o.id}: drei Figuren aus der Vorlage`);
  }
  for (const o of LEITER) for (const f of o.dazu || []) { assert.ok(wer.has(f), `${o.id}: «${f}» kommt von keinem Ort`); assert.ok(!o.gaeste.some((g) => g.figur === f), `${o.id}: ${f} doppelt`); }
  assert.equal(gaesteVon('hochzeit').length, ORTE.hochzeit.gaeste.length + ORTE.hochzeit.dazu.length);
  assert.deepEqual(gaesteVon(FINALE), GAESTE, 'im Finale kommen dieselben Gäste wie bisher, in derselben Reihenfolge');
});

test('Für jeden Ort vor dem Finale liegt die Datei bereit, in die der zweite Agent die Figuren baut', () => {
  for (const o of LEITER) if (o.id !== FINALE) assert.ok(gibt(`src/spiel/orte/${o.id}/figuren.js`), `src/spiel/orte/${o.id}/figuren.js fehlt`);
});

test('Im Spiel: Ohne Angabe steht die Küche im Finale; die Vorschau eines Orts, der noch nicht gebaut ist, bringt dessen Gäste dorthin', () => {
  const abend = (wo) => { const k = new Kueche({ r: zufall(11), senden() {} }); k.beitreten('a', 'Koch', 0); k.beitreten('b', 'Köchin', 1); k.einstellen({ ort: wo, abend: 2 }); k.los([]); k.plan.kontrolle = k.plan.hummer = 1e9; const da = new Set(); for (let i = 0; i < 30 * 200 && k.z.phase === 'abend'; i++) { k.schritt(1 / 30); for (const g of Object.values(k.z.gaeste)) da.add(g.figur); } return { k, da }; };      // einstellen: So stellt der Browser die Küche ein (lokal: ?ort=mensa)
  const finale = abend(null); assert.equal(finale.k.z.ort, FINALE); assert.ok(finale.da.size >= 3); for (const f of finale.da) assert.ok(GAESTE.some((g) => g.figur === f), `${f} ist kein Gast des Finales`);
  for (const wo of LEITER.filter((o) => !o.gebaut && o.id !== FINALE).map((o) => o.id)) { const { k, da } = abend(wo), darf = gaesteVon(wo).map((g) => g.figur); assert.equal(k.z.ort, FINALE, `${wo}: gekocht wird im Finale`); assert.equal(k.z.abend, 2); assert.ok(da.size >= 3, `${wo}: es kommen Gäste`); for (const f of da) assert.ok(darf.includes(f), `${wo}: ${f} gehört nicht hierher`); }
});

// ---------- Landen ----------
test('Landen: Wo auch immer jemand hinfliegt, er kommt zu Fuss wieder heraus (zwischen zwei Hockern und dem Tisch wäre er für immer gefangen)', async () => {
  const G = await import('../src/gemeinsam/grundriss.js'); let versetzt = 0;
  /** So weit kommt er in der besten von acht Richtungen, mit demselben Schieben wie im Browser */
  const weit = (raum, p0) => { let w = 0; for (let a = 0; a < 8 && w < 0.35; a++) { const p = { ...p0 }, wx = Math.sin((a * Math.PI) / 4) * 3.5, wz = Math.cos((a * Math.PI) / 4) * 3.5; let vx = 0, vz = 0; for (let i = 0; i < 40; i++) { const dt = 1 / 40; vx += (wx - vx) * dt * 13; vz += (wz - vz) * dt * 13; const x = p.x + vx * dt, z = p.z + vz * dt, q = G.freihalten(raum, { x, z }), kx = q.x - x, kz = q.z - z, l = Math.hypot(kx, kz); if (l > 1e-4) { const v = -(vx * kx + vz * kz) / l; if (v > 0) { vx += (kx / l) * v; vz += (kz / l) * v; } } p.x = q.x; p.z = q.z; } w = Math.max(w, Math.hypot(p.x - p0.x, p.z - p0.z)); } return w; };
  for (const o of LEITER) if (G.hatPlan(o.id)) { G.amOrt(o.id); for (const raum of ['k', 's']) { const R = G.RAUM[raum]; for (let x = R.x0; x <= R.x1; x += 0.27) for (let z = R.z0; z <= R.z1; z += 0.27) { const da = G.freihalten(raum, { x, z }), p = G.heraus(raum, { ...da }); if (Math.hypot(p.x - da.x, p.z - da.z) > 0.05) versetzt++; assert.ok(weit(raum, p) >= 0.35, `${o.id} ${raum}: bei ${p.x.toFixed(2)}/${p.z.toFixed(2)} steckt man fest`); } } }
  assert.ok(versetzt > 3, 'solche Stellen gibt es wirklich'); G.amOrt('cuisine');
});
