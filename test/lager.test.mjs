// Version 17: die Lagerhalle, in der die Mannschaft vor jeder Schicht wartet (src/gemeinsam/lager.js, orte/lager.js, Konzept: docs/LAGERHALLE.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN, RAUM, PLAN, HINDERNISSE, amOrt, freihalten } from '../src/gemeinsam/grundriss.js';
import { GERAETE, GERICHTE, KARTEN, ANZAHLUNG } from '../src/gemeinsam/daten.js';
import { LEITER, ORTE, FINALE, regeln, stufe, naechsteStufe, datenVon } from '../src/gemeinsam/orte/index.js';
import { FAECHER, FACH_VON, WAGEN, LADERAUM, TOR } from '../src/gemeinsam/orte/lager.js';
import { aktionen, abstand, bestesZiel, hatGeraet, steht, plagbar, packbar, REICHWEITE } from '../src/gemeinsam/aktionen.js';
import { HALLE, plaetze, aufPlatz, geladen, freierPlatz, passtHin, istBereit, eingestiegen, einsatz, lagerHinweis } from '../src/gemeinsam/lager.js';
import { weg, Roboter } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
/** Kann hier jemand stehen, ohne dass ihn ein Möbel wegschiebt? */
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.01; };
const ALLE = Object.keys(GERAETE), F1 = LEITER.slice(0, -1).reduce((a, o) => a + o.abende, 0) + 1;      // F1: die Stufe des ersten Abends im Fünfsternhaus
/** Eine Mannschaft in der Halle. wo: der nächste Einsatz, besitz und wagen: was sie hat und zuletzt dabeihatte */
function halle({ n = 1, wo = { stufe: 1 }, besitz = [], wagen = [], kasse = 0, bezahlt = [], samen = 11 } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push({ ...m, an }) }); k.inDieHalle(wo); k.ausstatten({ kasse, besitz, wagen, bezahlt }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i); k.z.boden = {};
  return { k, z: k.z, a: k.z.sp.a, b: k.z.sp.b, c: k.z.sp.c, d: k.z.sp.d, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
/** Stellt jemanden vor eine Station: dorthin, wo man wirklich stehen kann */
const hin = (k, s, id) => { amOrt(k.z.ort); const q = STATIONEN[id], p = freihalten('k', { x: q.x * (Math.abs(q.x) > 4 ? 0.8 : 1), z: q.z + (Math.abs(q.x) > 4 ? 0 : 0.95) }, 0.27); Object.assign(s, { raum: 'k', x: p.x, z: p.z, w: Math.atan2(q.x - p.x, q.z - p.z), g: 0, n: 0 }); };
const tu = (k, s, id, a) => { hin(k, s, id); k.befehl(s.id, { t: 'tun', z: id, a }); }, FACHSTATION = (g) => Object.keys(STATIONEN).find((id) => STATIONEN[id].faecher?.includes(FACH_VON[g].nr));
const texte = (k, s, id) => { hin(k, s, id); return aktionen(k.z, s, id).map((x) => x.text); }, rampe = (s, i = 0) => Object.assign(s, { raum: 'k', x: -0.5 + i * 0.33, z: TOR + 0.2, g: 0 });

// ---------- Die Halle ----------
test('Halle: Sie wird geladen wie ein Ort, zählt aber nicht zur Laufbahn', () => {
  assert.ok(ORTE.lager.gebaut && ORTE.lager.halle); assert.ok(!LEITER.some((o) => o.id === HALLE)); for (let n = 1; n < 60; n++) assert.notEqual(stufe(n).ort, HALLE);
  for (const wo of [{ ort: 'lager' }, { ort: 'gibtesnicht' }, {}, undefined, { stufe: 'x' }, { stufe: NaN, abend: Infinity }]) { const e = einsatz(wo); assert.equal(e.ort, FINALE, JSON.stringify(wo)); assert.ok(e.abend >= 1); }
  assert.deepEqual(einsatz({ stufe: 1 }), { stufe: 1, ort: LEITER[0].id, abend: 1, gastOrt: null }); assert.deepEqual(einsatz({ ort: 'huette', abend: 2 }), { stufe: 0, ort: 'huette', abend: 2, gastOrt: null });
});
test('Halle: Jedes Gerät hat für immer sein Fach, und jedes Fach steht im Plan', () => {
  assert.deepEqual(FAECHER.map((f) => f.nr), ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', 'R1', 'R2']);
  assert.deepEqual(Object.keys(FACH_VON).sort(), [...ALLE].sort(), 'jedes gebaute Gerät hat ein Fach'); amOrt(HALLE);
  const im = Object.values(STATIONEN).flatMap((s) => s.faecher || []); assert.deepEqual([...im].sort(), FAECHER.map((f) => f.nr).sort()); for (const f of FAECHER) { const s = Object.values(STATIONEN).find((x) => x.faecher?.includes(f.nr)); assert.deepEqual([s.x, s.z], [f.x, f.z]); }
  for (const f of FAECHER.filter((x) => x.text)) assert.ok(f.macke && !f.geraet, f.name + ' ist erst geplant');
  for (const g of ALLE) assert.ok(datenVon(HALLE).LAGER.schwer[g], g + ' hat ein Gewicht');
});
test('Halle: Man kommt überall hin, von jedem Startplatz aus', () => {
  amOrt(HALLE); for (let i = 0; i < 4; i++) assert.ok(frei('k', ...PLAN.START(i), 0.27), 'Startplatz ' + i);
  const { k, a } = halle(), [x, z] = PLAN.START(0);
  for (const id in STATIONEN) { const q = STATIONEN[id], w = weg('k', { x, z }, q, []), [ex, ez] = w.at(-1) || [x, z]; Object.assign(a, { x: ex, z: ez }); assert.ok(abstand(k.z, a, id) < REICHWEITE, `${id} ist erreichbar (${ex.toFixed(2)}/${ez.toFixed(2)})`); }
  const w = weg('k', { x, z }, { x: 0, z: LADERAUM.tief + 0.5 }, []), [ex, ez] = w.at(-1); assert.ok(ez < TOR - 0.8, 'durch das Tor bis in den Lieferwagen'); assert.ok(eingestiegen({ raum: 'k', x: ex, z: ez }));
  assert.equal(PLAN.HOCH(0, 0), 0); assert.ok(PLAN.HOCH(0, -2.8) > 0.05 && PLAN.HOCH(0, -2.8) < 0.3); assert.equal(PLAN.HOCH(0, -4), LADERAUM.boden); assert.equal(PLAN.HOCH(2, -3), 0);
});
test('Halle: Beim Ankommen steht alles an seinem Platz, und eine Kartoffel liegt herum', () => {
  const k = new Kueche({ r: zufall(3), senden() {} }); k.inDieHalle({ stufe: 1 }); k.beitreten('a', 'A', 2); const z = k.z;
  assert.deepEqual([z.ort, z.phase, z.ziel, z.stufe, z.abend], [HALLE, 'warten', 'ausfahrt', 1, 1]); assert.equal(Object.values(z.boden).length, 1); assert.equal(Object.values(z.boden)[0].ding.teile[0].z, 'kartoffel');
  assert.deepEqual(z.lager, {}); assert.deepEqual(JSON.parse(JSON.stringify(z)), z, 'der Zustand geht heil übers Netz');
});

// ---------- Kaufen ----------
test('Kaufen: Am Fach, mit genug Geld, jedes Gerät einmal; danach steht es dort', () => {
  const { k, z, a, e } = halle({ kasse: 400 }); assert.deepEqual(texte(k, a, 'regal1'), ['Küchenwecker kaufen (120 Franken)', 'Schneidemaschine kaufen (380 Franken)']);
  tu(k, a, 'regal1', 'kaufen:wecker'); assert.deepEqual([z.besitz, z.kasse, z.lager.wecker], [['wecker'], 280, 'fach']); assert.equal(e('gekauft').length, 1);
  assert.deepEqual(texte(k, a, 'regal1'), ['Küchenwecker nehmen'], 'für die Schneidemaschine reicht es nicht mehr'); tu(k, a, 'regal1', 'kaufen:schneider'); tu(k, a, 'regal1', 'kaufen:wecker'); assert.deepEqual([z.besitz, z.kasse], [['wecker'], 280]);
  k.befehl('a', { t: 'kaufen', was: 'spender' }); assert.deepEqual([z.besitz, z.kasse, z.lager.spender], [['wecker', 'spender'], 60, 'fach'], 'in der Liste geht es von überall aus');
  for (const was of ['mixer', '06', '__proto__', 'constructor', null, 7]) k.befehl('a', { t: 'kaufen', was }); assert.deepEqual(z.besitz, ['wecker', 'spender']);
});
test('Kaufen: Geplante und geheime Fächer bieten nichts an', () => { const { k, a } = halle({ kasse: 9999 }); for (const id of ['regal3', 'feld2', 'feld3', 'feld4', 'feld5', 'feld6']) assert.deepEqual(texte(k, a, id), [], id); for (const id of ['regal4', 'regal5', 'regal6']) assert.equal(texte(k, a, id).length, 1, id + ': darunter steht noch nichts'); });
test('Zwei Fächer übereinander: Wer hinunterschaut, meint zuerst das untere', () => {
  const { k, z, a } = halle({ besitz: ['wecker', 'schneider'] }); hin(k, a, 'regal1'); a.n = -0.1; assert.equal(aktionen(z, a, 'regal1')[0].a, 'nehmen:wecker'); a.n = -0.7; assert.equal(aktionen(z, a, 'regal1')[0].a, 'nehmen:schneider');
});

// ---------- Tragen und laden ----------
test('Laden: nehmen, aufladen, tauschen, zurück ins Fach', () => {
  const { k, z, a, e } = halle({ besitz: ['wecker', 'spender'] }); assert.deepEqual(z.lager, { wecker: 'fach', spender: 'fach' });
  tu(k, a, 'regal1', 'nehmen:wecker'); assert.deepEqual([a.hand, z.lager.wecker], [{ art: 'geraet', was: 'wecker' }, 'weg']); assert.deepEqual(texte(k, a, 'regal1'), ['Zurück ins Fach']); assert.deepEqual(texte(k, a, 'regal2'), [], 'in ein fremdes Fach gehört es nicht');
  tu(k, a, 'platz2', 'laden'); assert.deepEqual([a.hand, z.lager.wecker, aufPlatz(z, 1)], [null, 1, 'wecker']); assert.equal(e('geladen').at(-1).i, 1);
  tu(k, a, 'regal2', 'nehmen:spender'); assert.deepEqual(texte(k, a, 'platz2'), ['Gegen Küchenwecker tauschen']); tu(k, a, 'platz2', 'tauschen'); assert.deepEqual([a.hand.was, z.lager], ['wecker', { wecker: 'weg', spender: 1 }]);
  tu(k, a, 'regal1', 'zurueck:wecker'); assert.deepEqual([a.hand, z.lager.wecker], [null, 'fach']); assert.deepEqual(texte(k, a, 'platz2'), ['Saucenspender nehmen']); tu(k, a, 'platz2', 'nehmen'); assert.deepEqual([a.hand.was, z.lager.spender], ['spender', 'weg']);
});
test('Laden: Überall drei Plätze; was am Ziel keinen Platz hat, bleibt da', () => {
  for (const o of LEITER) assert.equal(plaetze(o.id), 3, o.id);
  const r = halle({ besitz: ALLE }); assert.deepEqual(ALLE.filter((g) => passtHin(r.z, g)), regeln('ausfahrt').laden); tu(r.k, r.a, 'regal2', 'nehmen:fritteuse'); assert.deepEqual(texte(r.k, r.a, 'platz1'), ['Heute kein Platz in dieser Küche']); tu(r.k, r.a, 'platz1', 'nein'); assert.equal(r.a.hand.was, 'fritteuse'); assert.equal(r.e('passtNicht').at(-1).geraet, 'fritteuse'); assert.deepEqual(texte(r.k, r.a, 'platz3'), ['Heute kein Platz in dieser Küche'], 'der dritte Platz ist offen wie die andern');
  const f = halle({ besitz: ALLE, wo: { stufe: F1 } }); assert.equal(f.z.ziel, FINALE); for (const [i, g] of ['fritteuse', 'schneider', 'spueler'].entries()) { tu(f.k, f.a, FACHSTATION(g), 'nehmen:' + g); tu(f.k, f.a, 'platz' + (i + 1), 'laden'); } assert.deepEqual(geladen(f.z), ['fritteuse', 'schneider', 'spueler']); assert.equal(freierPlatz(f.z), -1);
});
test('Laden: Was auf dem Wagen steht oder am Boden liegt, holt man am Fach zurück; was ein Kollege trägt, nicht', () => {
  const { k, z, a, b } = halle({ n: 2, besitz: ['wecker', 'spender'], wagen: ['wecker'] }); assert.equal(z.lager.wecker, 0); assert.deepEqual(texte(k, a, 'regal1'), ['Küchenwecker zurückholen']); tu(k, a, 'regal1', 'heim:wecker'); assert.equal(z.lager.wecker, 'fach');
  tu(k, b, 'regal1', 'nehmen:wecker'); assert.deepEqual(texte(k, a, 'regal1'), []); Object.assign(a, { x: 3, z: 2.6 }); Object.assign(b, { x: -2.5, z: 1.4 }); k.befehl('b', { t: 'wurf', w: Math.PI / 2 }); lauf(k, 2); assert.equal(b.hand, null); assert.equal(Object.values(z.boden).filter((q) => q.ding.was === 'wecker').length, 1); assert.equal(z.lager.wecker, 'weg');
  assert.deepEqual(texte(k, a, 'regal1'), ['Küchenwecker zurückholen']); tu(k, a, 'regal1', 'heim:wecker'); assert.equal(z.lager.wecker, 'fach'); assert.ok(!Object.values(z.boden).some((q) => q.ding.art === 'geraet'), 'es liegt nicht zweimal da');
});
test('Ladeliste: kann alles auch ohne Laufen, und zeigt dieselbe Ladung', () => {
  const { k, z, a, b, e } = halle({ n: 2, besitz: ALLE, wo: { stufe: 1 } }), an = (was, x = true, wer = 'a') => k.befehl(wer, { t: 'laden', was, an: x });
  an('spender'); an('wecker'); assert.deepEqual([z.lager.spender, z.lager.wecker], [0, 1]); an('fritteuse'); assert.equal(z.lager.fritteuse, 'fach'); assert.equal(e('passtNicht').length, 1); an('spender', false); assert.equal(z.lager.spender, 'fach');
  k.befehl('a', { t: 'ziel', stufe: F1 }); for (const g of ALLE) an(g); assert.equal(geladen(z).length, 3); assert.equal(e('wagenVoll').length, regeln(FINALE).laden.length - 3);
  const g = regeln(FINALE).laden.find((x) => z.lager[x] === 'fach'); tu(k, b, FACHSTATION(g), 'nehmen:' + g); an(geladen(z)[0], false); an(g); assert.equal(z.lager[g], 'weg', 'was ein Kollege in den Händen hat, nimmt ihm die Liste nicht weg'); an(g, true, 'b'); assert.equal(b.hand, null); assert.ok(Number.isInteger(z.lager[g]), 'er selbst darf');
  for (const was of ['mixer', '__proto__', null, 3]) an(was); assert.deepEqual(Object.keys(z.lager).sort(), [...ALLE].sort());
});
test('Neues Ziel: Was dort nicht passt, kommt zurück ins Fach, und was zuletzt mitkam, steht wieder da', () => {
  const { k, z, e } = halle({ besitz: ALLE, wagen: ['spueler', 'spender', 'wecker'], wo: { stufe: F1 } }); assert.deepEqual(geladen(z), ['spueler', 'spender', 'wecker']);
  k.befehl('a', { t: 'ziel', stufe: 1 }); assert.deepEqual([z.ziel, z.stufe, z.abend], ['ausfahrt', 1, 1]); assert.deepEqual(geladen(z), ['spender', 'wecker']); assert.equal(z.lager.spueler, 'fach'); assert.equal(e('ziel').length, 1);
  const mensa = LEITER.slice(0, 2).reduce((a, o) => a + o.abende, 0) + 1; k.befehl('a', { t: 'ziel', stufe: mensa }); assert.equal(z.ziel, 'mensa'); assert.deepEqual(geladen(z), []); k.befehl('a', { t: 'ziel', stufe: F1 }); assert.deepEqual(geladen(z), ['spueler', 'spender', 'wecker']);
  k.befehl('a', { t: 'ziel', ort: 'chilbi', abend: 2 }); assert.deepEqual([z.ziel, z.stufe, z.abend], ['chilbi', 0, 2]); for (const x of [{ stufe: -4 }, { stufe: 1e9 }, { ort: 'lager' }, { ort: '__proto__' }, {}]) { k.befehl('a', { t: 'ziel', ...x }); assert.ok(LEITER.some((o) => o.id === z.ziel && o.gebaut), JSON.stringify(x)); assert.ok(z.abend >= 1 && z.stufe >= 0); }
});
test('Laden: Solange ein Gerät fliegt, holt es niemand zurück: Es gibt jedes nur einmal', () => {
  const { k, z, a, b } = halle({ n: 2, besitz: ['wecker'] }); tu(k, a, 'regal1', 'nehmen:wecker'); Object.assign(b, { x: a.x + 2.6, z: a.z + 1.2 }); k.befehl('a', { t: 'wurf', w: Math.atan2(2.6, 1.2) }); lauf(k, 0.2); assert.equal(k.fluege.length, 1, 'er fliegt noch');
  k.befehl('a', { t: 'tun', z: 'regal1', a: 'heim:wecker' }); assert.equal(z.lager.wecker, 'weg'); lauf(k, 2); const oft = (z.lager.wecker !== 'weg') + [a, b].filter((s) => s.hand?.was === 'wecker').length + Object.values(z.boden).filter((q) => q.ding.was === 'wecker').length; assert.equal(oft, 1);
});
test('Laden: Verliert jemand die Verbindung, liegt das Gerät aus seinen Händen sofort am Boden', () => {
  const { k, z, a, b } = halle({ n: 2, besitz: ['wecker'] }); tu(k, a, 'regal1', 'nehmen:wecker'); k.abwesend('a'); assert.equal(a.hand, null); assert.ok(Object.values(z.boden).some((q) => q.ding.was === 'wecker')); assert.deepEqual(texte(k, b, 'regal1'), ['Küchenwecker zurückholen']); k.befehl('b', { t: 'laden', was: 'wecker', an: true }); assert.equal(z.lager.wecker, 0);
});


// ---------- Werfen und Unfug ----------
test('Werfen: Ein Gerät, das auf dem Wagen landet, ist geladen; daneben liegt es am Boden, und kaputt geht nichts', () => {
  const { k, z, a, e } = halle({ besitz: ['wecker', 'spender'] }); const wirf = (g, x, zz, w) => { a.hand = { art: 'geraet', was: g }; z.lager[g] = 'weg'; Object.assign(a, { raum: 'k', x, z: zz, w }); k.befehl('a', { t: 'wurf', w }); lauf(k, 2); };
  wirf('wecker', WAGEN.x[0], WAGEN.z + 2.5, Math.PI); assert.equal(z.lager.wecker, 0, 'auf dem nächsten freien Platz'); assert.ok(e('geladen').at(-1).wurf); wirf('spender', -2.5, 1.6, Math.PI / 2); const q = Object.values(z.boden).find((x) => x.ding.was === 'spender'); assert.ok(q); assert.equal(e('geraetBoden').at(-1).geraet, 'spender'); assert.ok(Object.values(z.pfuetzen).some((p) => p.art === 'sauce'), 'der Spender spuckt');
  Object.assign(a, { x: q.x, z: q.z + 0.6 }); k.befehl('a', { t: 'tun', z: 'b:' + q.id, a: 'aufheben' }); assert.deepEqual(a.hand, { art: 'geraet', was: 'spender' }); assert.deepEqual(z.besitz, ['wecker', 'spender']);
});
test('Werfen: Ein Kollege mit freien Händen fängt es, den Geschirrspüler fängt niemand', () => {
  const { k, z, a, b } = halle({ n: 2, besitz: ALLE }), wirf = (g) => { a.hand = { art: 'geraet', was: g }; b.hand = null; b.liegt = 0; z.lager[g] = 'weg'; Object.assign(a, { x: 0, z: 2.6, w: Math.PI / 2 }); Object.assign(b, { x: 2.2, z: 2.6 }); k.befehl('a', { t: 'wurf', w: a.w }); lauf(k, 1); };
  wirf('wecker'); assert.equal(b.hand?.was, 'wecker'); wirf('spueler'); assert.equal(b.hand, null); assert.ok(b.liegt > 0, 'er haut einen um'); assert.ok(Object.values(z.boden).some((q) => q.ding.was === 'spueler'));
});
test('Die Rückwand ist zu, nur durchs Tor fliegt etwas in den Lieferwagen', () => {
  const { k, z, a } = halle({ besitz: ['wecker'] }); for (const [x, drin] of [[0, true], [2.2, false], [-2.6, false]]) { z.lager.wecker = 'weg'; z.boden = {}; a.hand = { art: 'geraet', was: 'wecker' }; Object.assign(a, { x, z: TOR + 1.0, w: Math.PI }); k.befehl('a', { t: 'wurf', w: Math.PI }); Object.assign(a, { x: 0, z: 2.6 }); lauf(k, 2); if (drin) assert.ok(Number.isInteger(z.lager.wecker), 'im Lieferwagen ist es geladen'); else { const q = Object.values(z.boden).find((y) => y.ding.was === 'wecker'); assert.ok(q && q.z > TOR, 'es prallt an der Wand ab'); } }
});
test('Nirgends in der Halle bleibt jemand stecken, und nichts verschwindet in einem Möbel: Von überall, wo man landen kann, kommt man zum Wagen', () => {
  amOrt(HALLE); const S = 0.05, w = RAUM.k, nx = Math.round((w.x1 - w.x0) / S), nz = Math.round((w.z1 - w.z0) / S), nr = (x, z) => Math.round((x - w.x0) / S) + Math.round((z - w.z0) / S) * (nx + 1), da = new Set(), [x0, z0] = PLAN.START(0), offen = [[x0, z0]]; da.add(nr(x0, z0));
  while (offen.length) { const [x, z] = offen.pop(); for (const [a, b] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const p = [x + a, z + b], n = nr(...p); if (p[0] < w.x0 || p[0] > w.x1 || p[1] < w.z0 || p[1] > w.z1 || da.has(n) || !frei('k', ...p, 0.25)) continue; da.add(n); offen.push(p); } }
  const gut = (p) => [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]].some(([a, b]) => da.has(nr(p.x + a, p.z + b))), fest = [];      // da: wo man vom Startplatz aus hinkommt. Wer anderswo landet, geht einfach nach vorne, von der Wand weg, oder zur Mitte hin
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = w.x0 + i * S, z = w.z0 + j * S; if (z < TOR && Math.abs(x) > LADERAUM.halb) continue; const raus = (vx, vz) => { let p = freihalten('k', { x, z }, 0.27); for (let m = 0; m < 60 && !gut(p); m++) p = freihalten('k', { x: p.x + vx, z: p.z + vz }, 0.27); return gut(p); }; if (!raus(0, 0.03) && !raus(-Math.sign(x) * 0.03, 0)) fest.push(`${x.toFixed(2)}/${z.toFixed(2)}`); }
  assert.deepEqual(fest.slice(0, 5), [], `${fest.length} Stellen, von denen man nicht wegkommt`);
  for (const g of [0.2, 0.3]) for (let x = -4.7; x < 4.8; x += 0.05) for (let z = TOR; z < 3.2; z += 0.05) { const p = freihalten('k', { x, z }, g); assert.ok(frei('k', p.x, p.z, 0.02), `Ein Ding liegt sichtbar am Boden: ${x.toFixed(2)}/${z.toFixed(2)}`); }
});
test('Im Lieferwagen: Wer dort an der Wand steht und nach hinten wirft, wirft niemanden durch die Wand', () => {
  const { k, a, b } = halle({ n: 3 }); for (const x of [-0.6, -0.3, 0, 0.3, 0.59]) for (const z of [-3.6, -4, -4.3]) { Object.assign(a, { x, z, w: Math.PI, liegt: 0 }); Object.assign(b, { x, z: z - 0.4, liegt: 0, traeger: null, fliegt: null }); a.hand = { art: 'koch', id: 'b' }; b.traeger = 'a'; k.befehl('a', { t: 'wurf', w: Math.PI }); for (let i = 0; i < 90 && b.fliegt; i++) k.schritt(1 / 30); assert.ok(!b.fliegt && eingestiegen(b), `von ${x}/${z} landet er bei ${b.x.toFixed(2)}/${b.z.toFixed(2)}`); }
});
test('Unfug: Man packt, wirft und plagt einander auch hier, und in der Pfütze rutscht man aus', () => {
  const { k, z, a, b } = halle({ n: 2 }); Object.assign(a, { x: 1, z: 1.6, w: Math.PI / 2 }); Object.assign(b, { x: 1.7, z: 1.6 }); assert.equal(packbar(z, a)?.wen, 'b'); k.befehl('a', { t: 'packen', wen: 'b' }); assert.equal(b.traeger, 'a'); k.befehl('a', { t: 'wurf', w: Math.PI / 2 }); assert.ok(b.fliegt); lauf(k, 5); assert.equal(b.liegt, 0); assert.ok(frei('k', b.x, b.z, 0.2));
  tu(k, a, 'loescher', 'nehmen'); assert.equal(a.hand?.art, 'loescher'); Object.assign(b, { x: a.x + 0.7, z: a.z }); a.w = Math.PI / 2; assert.equal(plagbar(z, a)?.art, 'schaum'); k.befehl('a', { t: 'plagen', wen: 'b' }); assert.ok(b.schaum > z.t); lauf(k, 12); assert.ok(b.schaum < z.t, 'der Schaum vergeht auch hier');
  k.pfuetze('k', 2, 1.2, 'sauce'); const p = Object.values(z.pfuetzen)[0]; k.uhr += 5; Object.assign(b, { x: p.x, z: p.z, g: 1 }); lauf(k, 0.1); assert.ok(b.liegt > 0);
});

// ---------- Abfahren ----------
test('Allein: «Schicht starten» fährt sofort ab, und die Geräte vom Wagen stehen in der Küche', () => {
  const { k, z, a, aus } = halle({ besitz: ['wecker', 'spender'], wagen: ['wecker'] }); aus.length = 0; k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.phase, z.stufe, z.abend], ['ausfahrt', 'abend', 1, 1]); assert.deepEqual(z.dabei, ['wecker']); assert.ok(hatGeraet(z, 'wecker') && !hatGeraet(z, 'spender'), 'was in der Halle blieb, fehlt heute');
  assert.ok(aus.some((m) => m.t === 'alles' && m.z.ort === 'ausfahrt')); assert.equal(z.ziel, null); amOrt('ausfahrt'); assert.ok(a.x >= RAUM.k.x0 && a.x <= RAUM.k.x1); assert.equal(aus.filter((m) => m.e === 'start').length, 1);
});
test('Zu zweit: Erst wenn beide bereit sind, zählt es herunter; steigt einer aus, steht der Wagen wieder', () => {
  const { k, z, a, b, e } = halle({ n: 2 }); k.befehl('a', { t: 'start' }); lauf(k, 5); assert.equal(z.phase, 'warten', 'einer allein fährt nicht ab'); assert.ok(istBereit(z, a) && !istBereit(z, b));
  rampe(b); lauf(k, 1); assert.ok(z.ab > 0); assert.equal(e('wagenFaehrt').at(-1).in, 3); Object.assign(b, { z: 1 }); lauf(k, 0.2); assert.equal(z.ab, 0); assert.equal(e('wagenWartet').length, 1); lauf(k, 5); assert.equal(z.ort, HALLE);
  rampe(b); lauf(k, 2.8); assert.equal(z.ort, HALLE); lauf(k, 0.4); assert.deepEqual([z.ort, z.phase], ['ausfahrt', 'abend']); assert.deepEqual(z.bereit, {});
});
test('Bereit: Der Knopf lässt sich zurücknehmen, wer neu kommt, hält den Wagen auf, und wer geht, hält niemanden auf', () => {
  const { k, z } = halle({ n: 2 }); k.befehl('a', { t: 'bereit', an: true }); k.befehl('b', { t: 'bereit', an: true }); lauf(k, 1); assert.ok(z.ab); k.befehl('a', { t: 'bereit', an: false }); lauf(k, 0.1); assert.equal(z.ab, 0); k.befehl('a', { t: 'bereit', an: true }); lauf(k, 1); k.beitreten('c', 'Neu', 2); lauf(k, 4); assert.equal(z.ort, HALLE); assert.equal(z.ab, 0);
  k.verlassen('c'); lauf(k, 4); assert.equal(z.phase, 'abend');
});
test('Am Regal tut E, was der goldene Pfeil sagt: Wer ihm folgt, kauft nichts anderes und räumt den Wagen nicht wieder aus', () => {
  const alle = Object.keys(GERAETE), mengen = Array.from({ length: 1 << alle.length }, (_, m) => alle.filter((_, i) => m & (1 << i))); let n = 0;
  for (const st of [1, 3, 7, 10, 15]) for (const besitz of mengen) for (const wagen of [[], besitz.slice(0, 1), besitz]) for (const kasse of [0, 700, 3000]) {
    const { k, z, a } = halle({ n: 1, wo: { stufe: st }, besitz, wagen, kasse }), gesehen = new Set(); let t;
    while ((t = lagerHinweis(z, a)) && t.ziel !== 'rampe') { const sig = JSON.stringify([z.lager, a.hand, z.kasse]); assert.ok(!gesehen.has(sig), `im Kreis: ${t.text} (Stufe ${st}, besitzt ${besitz}, Wagen ${wagen}, Kasse ${kasse})`); gesehen.add(sig); const l = aktionen(z, { ...a, n: -0.1 }, t.ziel); assert.equal(l[0]?.a, t.a, `Pfeil «${t.text}», E «${l[0]?.text}»`); tu(k, a, t.ziel, l[0].a); n++; }
  }
  assert.ok(n > 500); const { z, a } = halle({ n: 1, wo: { stufe: 15 }, kasse: 3000 }); assert.equal(aktionen(z, { ...a, n: -0.7 }, 'regal1')[0].a, 'kaufen:schneider', 'wer hinunterschaut, meint das untere Fach');
});
test('Lädt der nächste Ort bei jemandem noch, wartet der Wagen auf ihn, aber höchstens 20 Sekunden', () => {
  const zuZweit = () => { const h = halle({ n: 2 }); h.k.befehl('b', { t: 'laedt', an: true }); h.k.befehl('a', { t: 'bereit', an: true }); h.k.befehl('b', { t: 'bereit', an: true }); return h; };
  const x = zuZweit(); lauf(x.k, 6); assert.equal(x.z.ort, HALLE); assert.equal(x.z.ab, 0, 'es zählt noch nicht herunter'); x.k.befehl('b', { t: 'laedt', an: false }); lauf(x.k, 4); assert.notEqual(x.z.ort, HALLE); assert.deepEqual(x.z.laedt, {});
  const y = zuZweit(); lauf(y.k, 19); assert.equal(y.z.ort, HALLE); lauf(y.k, 5); assert.notEqual(y.z.ort, HALLE, 'ewig wartet er nicht');
  const { k, z } = halle(); k.befehl('a', { t: 'laedt', an: true }); k.befehl('a', { t: 'start' }); lauf(k, 3); assert.equal(z.ort, HALLE); k.befehl('a', { t: 'laedt', an: false }); lauf(k, 2); assert.notEqual(z.ort, HALLE, 'allein mit Code: sobald der Ort da ist');
  const w = halle({ n: 2 }); w.k.befehl('b', { t: 'laedt', an: true }); w.k.verlassen('b'); assert.deepEqual(w.z.laedt, {}, 'wer geht, lädt nicht mehr');
});
test('Hängt jemand das Ziel um, ist niemand mehr bereit: Zugesagt hat man für etwas anderes', () => {
  const { k, z } = halle({ n: 2 }); k.befehl('a', { t: 'bereit', an: true }); k.befehl('b', { t: 'ziel', stufe: z.stufe }); assert.ok(z.bereit.a, 'dasselbe Ziel ändert nichts'); k.befehl('b', { t: 'ziel', stufe: 7 }); assert.deepEqual(z.bereit, {}); k.befehl('b', { t: 'bereit', an: true }); lauf(k, 5); assert.equal(z.ort, HALLE, 'a hat noch nicht zugesagt'); k.befehl('a', { t: 'bereit', an: true }); lauf(k, 4); assert.equal(z.ort, 'ochsen');
});
test('Reisst jemandem kurz die Verbindung ab, wartet der Wagen auf ihn, aber nicht ewig', () => {
  const { k, z, a, b } = halle({ n: 2 }), W = datenVon(HALLE).LAGER.wartet; k.befehl('a', { t: 'bereit', an: true }); lauf(k, 1); assert.equal(z.ab, 0); k.abwesend('b'); lauf(k, W - 1); assert.equal(z.ab, 0, 'er wartet'); assert.equal(z.ort, HALLE);
  k.befehl('a', { t: 'start' }); assert.equal(z.ort, HALLE, 'auch «Schicht starten» lässt ihn nicht stehen'); k.beitreten('b', 'Koch 1', 1); lauf(k, 5); assert.equal(z.ab, 0, 'wieder da, aber noch nicht bereit'); k.abwesend('b'); lauf(k, W + 0.5); assert.ok(z.ab > 0, 'länger wartet niemand'); lauf(k, 3); assert.equal(z.ort, 'ausfahrt');
  const h = halle({ n: 2 }); h.k.befehl('b', { t: 'bereit', an: true }); h.k.abwesend('b'); h.k.befehl('a', { t: 'bereit', an: true }); lauf(h.k, 0.2); assert.ok(h.z.ab > 0, 'war er schon bereit, geht es gleich los');
});
test('Einsteigen: Wer auf der Rampe liegt oder hineingetragen wird, ist auch bereit', () => {
  const { k, z, a, b } = halle({ n: 2 }); Object.assign(a, { x: 0, z: 0.2 }); Object.assign(b, { x: 0.5, z: 0.2 }); k.befehl('a', { t: 'packen', wen: 'b' }); assert.equal(b.traeger, 'a'); rampe(a, 1); lauf(k, 0.1); assert.ok(istBereit(z, b)); assert.ok(z.ab > 0); lauf(k, 3.5); assert.equal(z.phase, 'abend'); assert.deepEqual([z.sp.a.hand, z.sp.b.traeger], [null, null]);
  const w = halle({ n: 2 }); Object.assign(w.a, { x: 0, z: TOR + 1.2, w: Math.PI }); w.a.hand = { art: 'koch', id: 'b' }; w.b.traeger = 'a'; w.k.befehl('a', { t: 'wurf', w: Math.PI }); lauf(w.k, 1.2); assert.ok(eingestiegen(w.b), `in den Wagen geworfen (${w.b.x}/${w.b.z})`);
});
test('Was jemand im Wagen noch in den Händen hält, kommt mit, wenn Platz ist; was am Boden liegt, bleibt hier und steht das nächste Mal wieder im Regal', () => {
  const { k, z, a } = halle({ besitz: ['wecker', 'spender'] }); a.hand = { art: 'geraet', was: 'wecker' }; z.lager.wecker = 'weg'; k.aufBoden('k', 2, 2, { art: 'geraet', was: 'spender' }); z.lager.spender = 'weg'; rampe(a); k.befehl('a', { t: 'start' }); assert.deepEqual(z.dabei, ['wecker']); assert.equal(a.hand, null);
  k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual(z.lager, { wecker: 0, spender: 'fach' });
});
test('Auf der Karte steht nur, was die mitgebrachten Geräte können', () => {
  const braucht = Object.keys(GERICHTE).filter((g) => GERICHTE[g].braucht), los = (wagen, samen) => { const { k, z } = halle({ besitz: ['fritteuse', 'schneider'], wagen, wo: { stufe: F1 + 2 }, samen }); k.neuGekauft.push('fritteuse', 'schneider'); k.befehl('a', { t: 'start' }); k.befehl('a', { t: 'stimme', k: 3 }); lauf(k, 4); assert.equal(z.phase, 'abend'); return { k, z }; }; assert.ok(braucht.length >= 2);
  for (let i = 1; i < 10; i++) for (const wagen of [[], ['fritteuse'], ['schneider', 'fritteuse']]) { const { z } = los(wagen, i * 37); for (const g of braucht) assert.equal(z.karte.includes(g), wagen.includes(GERICHTE[g].braucht), `${g} mit ${wagen}`); assert.equal(steht(z, 'fritteuse'), wagen.includes('fritteuse')); }
  const { k, z } = los([], 5); k.beenden(false); k.befehl('a', { t: 'halle' }); k.befehl('a', { t: 'laden', was: 'fritteuse', an: true }); k.befehl('a', { t: 'start' }); k.befehl('a', { t: 'stimme', k: 3 }); lauf(k, 4); assert.ok(z.karte.includes('frites'), 'gekauft, aber beim ersten Mal daheim gelassen: Beim nächsten Mal ist sein Gericht immer noch neu');
});

// ---------- Zurück ----------
test('Nach der Zeitung zurück in die Halle: Der nächste Einsatz hängt an der Tafel, nach einem Skandal derselbe noch einmal', () => {
  const { k, z, e } = halle({ kasse: 50, besitz: ['wecker'], wagen: ['wecker'] }); k.befehl('a', { t: 'start' }); k.befehl('a', { t: 'halle' }); assert.equal(z.phase, 'abend', 'mitten im Abend geht niemand heim'); z.geld = 90; k.beenden(true); assert.equal(z.kasse, 140); k.befehl('a', { t: 'halle' }); assert.deepEqual([z.ort, z.phase, z.ziel, z.stufe, z.ende], [HALLE, 'warten', 'ausfahrt', 1, undefined]); assert.equal(z.lager.wecker, 0);
  tu(k, z.sp.a, 'regal1', 'heim:wecker'); k.befehl('a', { t: 'start' }); assert.deepEqual(z.dabei, []); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual([z.ziel, z.stufe, z.abend], ['ausfahrt', 2, 2]); assert.equal(z.lager.wecker, 'fach', 'was man abgeladen hat, bleibt abgeladen');
  k.befehl('a', { t: 'start' }); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual([z.ziel, z.stufe, z.abend], ['ausfahrt', 2, 3], 'der nächste Ort ist noch nicht bezahlt: Man bleibt');
  const s = stufe(naechsteStufe(2)); k.ausstatten({ bezahlt: [s.ort] }); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend], ['ausfahrt', 3]); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual([z.ziel, z.abend], [s.ort, s.abend]); assert.equal(e('start').length, 4);
});
test('Was unterwegs keinen Platz hatte, ist nicht abgewählt', () => {
  const vorChilbi = LEITER[0].abende, { k, z } = halle({ besitz: ['wecker', 'spender'], wagen: ['spender', 'wecker'], wo: { stufe: vorChilbi }, bezahlt: ['chilbi'] }); assert.deepEqual(geladen(z).sort(), ['spender', 'wecker']); k.befehl('a', { t: 'start' }); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.equal(z.ziel, 'chilbi'); assert.deepEqual(geladen(z), regeln('chilbi').laden.filter((g) => ['wecker', 'spender'].includes(g)));
  k.befehl('a', { t: 'start' }); k.beenden(true); k.befehl('a', { t: 'ziel', stufe: 1 }); k.befehl('a', { t: 'halle' }); k.befehl('a', { t: 'ziel', stufe: 1 }); assert.deepEqual(geladen(z).sort(), ['spender', 'wecker'], 'an der Raststätte steht der Spender wieder auf dem Wagen');
});
test('Im Finale kommen nach der Abfahrt zuerst die drei Karten, und die Geräte sind auch danach noch da', () => {
  const n = F1 + KARTEN.ab - 1, { k, z } = halle({ besitz: ALLE, wagen: ['fritteuse', 'schneider', 'spueler'], wo: { stufe: n } }); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.phase], [FINALE, 'wahl']); k.befehl('a', { t: 'stimme', k: 3 }); lauf(k, 4); assert.equal(z.phase, 'abend'); assert.deepEqual(z.dabei, ['fritteuse', 'schneider', 'spueler']); assert.ok(!hatGeraet(z, 'wecker')); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual(z.motto, []); assert.equal(z.stufe, n + 1);
});
test('Freies Spiel: Nach dem Abend geht es an denselben Ort, einen Abend weiter', () => {
  const { k, z } = halle({ wo: { ort: 'huette', abend: 1 } }); assert.deepEqual([z.ziel, z.stufe], ['huette', 0]); k.befehl('a', { t: 'start' }); assert.equal(z.ort, 'huette'); k.beenden(false); k.befehl('a', { t: 'halle' }); assert.deepEqual([z.ziel, z.stufe, z.abend], ['huette', 0, 2]);
});
test('Wer dazukommt, bringt seine Geräte ins Regal, und mitten im Abend erfährt er, was dabei ist', () => {
  const { k, z, e } = halle({ besitz: ['wecker'], wagen: ['wecker'] }); k.beitreten('b', 'B', 1); k.ausstatten({ besitz: ['spender', 'wecker'], kasse: 999, wagen: ['spender'] }, true); assert.deepEqual([z.lager, z.kasse], [{ wecker: 0, spender: 'fach' }, 0]); assert.equal(e('mitgebracht').length, 1);
  k.verlassen('b'); k.befehl('a', { t: 'start' }); k.beitreten('c', 'C', 2); assert.deepEqual(z.dabei, ['wecker']);
});
test('Unsinnige Nachrichten bringen die Halle nicht durcheinander', () => {
  const { k, z, a } = halle({ n: 2, besitz: ALLE, kasse: 5000 }); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, w = (l) => l[Math.floor(r() * l.length)], ids = [...Object.keys(STATIONEN), 'b:1', 'b:7', 'p:3', 'sp:b', 'tisch1', 'x', '__proto__'], ak = ['kaufen:wecker', 'nehmen:spueler', 'nehmen:mixer', 'nehmen', 'laden', 'tauschen', 'zurueck:wecker', 'heim:spender', 'heim:__proto__', 'nein', 'liste', 'tafel', 'mini', 'wegwerfen', '', ':', 'nehmen:constructor'];
  for (let i = 0; i < 6000; i++) { const wer = w(['a', 'b']), m = w([{ t: 'tun', z: w(ids), a: w(ak) }, { t: 'laden', was: w([...ALLE, 'x', '__proto__', 5]), an: w([true, false, null, 'ja']) }, { t: 'wurf', w: r() * 7 }, { t: 'packen', wen: w(['a', 'b', 'x']) }, { t: 'ziel', stufe: w([1, 5, -1, 'x', 1e12, NaN]), ort: w(['mensa', 'lager', 7]) }, { t: 'o', r: 'k', x: r() * 14 - 7, z: r() * 10 - 6, w: r() * 6, g: 1 }, { t: 'tuer' }, { t: 'mini', an: true, z: w(ids) }, { t: 'halle' }, { t: 'stimme', k: 0 }, { t: 'ruf', i: 2 }]); k.befehl(wer, m); if (i % 3 === 0) k.schritt(1 / 30); }
  assert.equal(z.ort, HALLE); const da = Object.keys(z.lager); assert.deepEqual(da.sort(), [...ALLE].sort()); for (let i = 0; i < 3; i++) assert.ok(da.filter((g) => z.lager[g] === i).length <= 1, 'auf jedem Platz steht höchstens eines');
  lauf(k, 6); for (const g of ALLE) { const orte = (Number.isInteger(z.lager[g]) || z.lager[g] === 'fach' ? 1 : 0) + Object.values(z.sp).filter((q) => q.hand?.was === g).length + Object.values(z.boden).filter((q) => q.ding.was === g).length + k.fluege.filter((f) => f.ding.was === g).length; assert.equal(orte, 1, `${g} gibt es genau einmal (${z.lager[g]})`); } assert.ok(HINDERNISSE.k.eckig.length > 5); assert.ok(Number.isFinite(a.x));
});

// ---------- Eine Schicht mit allem Drum und Dran ----------
for (const n of [1, 2, 4]) test(`Der Blechkoch in der Halle (${n}): Er kauft ein, belädt den Wagen und steigt ein, dann fährt der Wagen`, () => {
  const kasse = regeln('ausfahrt').laden.filter((g) => GERAETE[g].lohnt && GERAETE[g].preis < ANZAHLUNG.chilbi).reduce((a, g) => a + GERAETE[g].preis, 0);      // gerade genug für alles, was sich lohnt und weniger kostet als der nächste Ort: Bliebe mehr übrig, zahlte er damit den an
  const { k, z, e } = halle({ n, besitz: ['spueler', 'wecker'], kasse, samen: 9 + n }), l = Object.keys(z.sp).map((id) => new Roboter(k, id)); let t = 0; for (; t < 60 && z.phase === 'warten'; t += 1 / 30) { for (const r of l) r.schritt(1 / 30); k.schritt(1 / 30); }
  assert.equal(z.phase, 'abend', `nach ${t.toFixed(0)} s noch in der Halle: ${l.map((r) => r.log.join(', ')).join(' | ')}`); assert.equal(z.ort, 'ausfahrt'); assert.equal(e('gekauft').length >= 1, true); assert.equal(z.dabei.length, Math.min(plaetze('ausfahrt'), regeln('ausfahrt').laden.length), 'der Wagen ist voll: ' + z.dabei); assert.ok(t < 45, `${t.toFixed(0)} s`);
});
test('Der Blechkoch: Halle, ganze Schicht, Zeitung, Halle, nächste Schicht', () => {
  const { k, z } = halle({ besitz: ['wecker', 'spender'], wagen: ['wecker', 'spender'], samen: 5 }); k.befehl('a', { t: 'start' }); const r = new Roboter(k, 'a', { kennt: true }); for (let i = 0; i < 30 * 700 && z.phase === 'abend'; i++) { r.schritt(1 / 30); k.schritt(1 / 30); } assert.equal(z.phase, 'ende'); assert.ok(z.ende.bedient >= 1, `${z.ende.bedient} bedient`);
  k.befehl('a', { t: 'halle' }); assert.equal(z.ort, HALLE); assert.equal(z.kasse, z.kasse | 0); k.befehl('a', { t: 'start' }); assert.equal(z.phase, 'abend');
});
