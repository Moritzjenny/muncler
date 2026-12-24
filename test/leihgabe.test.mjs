// Zur Probe: Geräte, die man für eine Schicht bekommt (src/gemeinsam/leihgabe.js). Die allererste Schicht beginnt mit der falsch gelieferten Silberhaube
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERAETE, HAUBE } from '../src/gemeinsam/daten.js';
import { LEITER, regeln } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { aktionen, bestesZiel, hatGeraet } from '../src/gemeinsam/aktionen.js';
import { REIHE, geliehen } from '../src/gemeinsam/leihgabe.js';
import { hatHummer, hummerDaheim } from '../src/gemeinsam/luxus.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** kennt: diese Geräte hatte er schon einmal (null: Niemand hat es gesagt) */
function kueche({ stufe = 1, n = 1, besitz = [], kennt = null, samen = 7, wo = null } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); if (kennt) k.ausstatten({ kennt }); k.z.besitz = besitz.slice(); k.einstellen(wo || { stufe }); k.los();
  return { k, z: k.z, s: k.z.sp.p0, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (x, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && x.z.phase === 'abend' && !bis(); i++) x.k.schritt(DT); };

test('Allererste Schicht: Die Haube fällt auf den Wagen, bevor der erste Gast dasteht, und alle stehen davor und schauen hin', () => {
  for (const n of [1, 2, 4]) {
    const x = kueche({ n }), { z, s } = x; assert.deepEqual([z.haube, x.e('lieferung').length], [null, 0]); assert.ok(geliehen(z, 'haube') && hatGeraet(z, 'haube')); const st = STATIONEN.luxus; for (const o of Object.values(z.sp)) { const d = Math.hypot(st.x - o.x, st.z - o.z), vorne = ((st.x - o.x) * Math.sin(o.w) + (st.z - o.z) * Math.cos(o.w)) / d; assert.ok(vorne > 0.85, `${o.id} schaut weg: ${vorne}`); }
    laufe(x, HAUBE.liefert - 0.3); assert.equal(z.haube, null); laufe(x, 0.6); assert.deepEqual([z.haube.wo, x.e('lieferung').map((m) => m.was)], ['wagen', ['haube']]); assert.ok(!Object.values(z.gaeste).some((g) => g.zustand === 'wartet'), 'der erste Gast ist noch unterwegs');
    assert.equal(bestesZiel(z, { ...s, n: -0.1 }, true)?.id, 'luxus', 'ohne einen Schritt: Der erste Knopf nimmt sie'); x.k.befehl('p0', { t: 'tun', z: 'luxus', a: 'haube' }); assert.equal(s.hand?.art, 'haube'); laufe(x, 12, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet'); assert.ok(g && z.t < 12, 'der erste Gast steht schon da');
  }
});
test('Beim allerersten Mal wartet die Hand länger: Es kommen genug zusammen, bevor er die Haube lüftet', () => {
  for (const samen of [3, 11, 29, 71]) { const x = kueche({ samen }), { k, z, s } = x; laufe(x, HAUBE.liefert + 0.3); k.befehl('p0', { t: 'tun', z: 'luxus', a: 'haube' }); laufe(x, 12, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet'), st = STATIONEN[g.platz]; Object.assign(s, { x: st.x - 0.65, z: st.z }); assert.ok(aktionen(z, s, g.platz).some((a) => a.a === 'selber')); k.befehl('p0', { t: 'tun', z: g.platz, a: 'selber' }); const t0 = z.t; laufe(x, 20, () => z.haube.hand > 0 || z.haube.wo !== 'drauf'); assert.ok(z.t - t0 >= HAUBE.erstes, `${z.t - t0} s`); assert.ok(z.haube.da.length >= 3, `nur ${z.haube.da.length} schauen`); }
});
test('Jede Schicht eines zur Probe, der Reihe nach, und jedes nur, bis man es einmal hatte', () => {
  const kennt = new Set(), probe = (stufe) => { const x = kueche({ stufe, kennt: [...kennt] }); for (const g of x.z.leih) kennt.add(g); return x.z.leih; };
  assert.deepEqual(probe(1), ['haube', 'kiste']); { const l = probe(2); assert.deepEqual(l, ['kiste', 'muehle'], 'der Hummer bleibt die zweite Schicht'); } assert.deepEqual([probe(3), probe(4), probe(5)], [['brenner'], ['hobel'], []]);
  const x = kueche({ kennt: [] }), { k, z } = x; k.beenden(false); k.befehl('p0', { t: 'start' }); assert.deepEqual(z.leih, ['kiste', 'muehle'], 'auch im selben Spiel'); assert.ok(hatHummer(z) && hummerDaheim(z), 'ohne Kiste: Er wohnt schon da'); k.beenden(false); k.befehl('p0', { t: 'start' }); assert.deepEqual(z.leih, ['brenner']); assert.equal(hatHummer(z), false);
  assert.deepEqual(kueche({ stufe: 4 }).z.leih, [], 'sagt niemand, was er kennt, gibt es nichts');
});
test('Was einem gehört, wird nie geliehen, und in Versuchen und an Orten ohne Platz dafür gibt es nichts', () => {
  assert.deepEqual(kueche({ besitz: ['haube', 'kiste'] }).z.leih, []); assert.deepEqual(kueche({ besitz: ['haube'] }).z.leih, ['kiste']); { const x = kueche({ besitz: ['haube'] }); assert.equal(x.z.haube.wo, 'wagen', 'die eigene steht von Anfang an da'); }
  assert.deepEqual(kueche({ stufe: 3, kennt: [], besitz: REIHE.slice() }).z.leih, []); for (const o of LEITER) { const z = kueche({ wo: { ort: o.id, abend: 2, stufe: 0 }, kennt: [] }).z; for (const g of z.leih) assert.ok(regeln(o.id).laden.includes(g), `${o.id}: ${g}`); assert.ok(z.leih.length <= 1, o.id); }
  for (const p of Object.values(PROBEN)) assert.deepEqual(kueche({ wo: { ort: p.id, abend: 1, stufe: 0 }, kennt: [] }).z.leih, [], p.id);
});
test('Aus einem Browser kommt nur, was es wirklich gibt', () => { for (const kennt of ['haube', 7, {}, null, undefined]) { const k = new Kueche({ r: zufall(5), senden: () => {} }); k.beitreten('p0', 'A', 0); k.ausstatten({ kennt }); assert.equal(k.kennt, null); } const k = new Kueche({ r: zufall(5), senden: () => {} }); k.beitreten('p0', 'A', 0); k.ausstatten({ kennt: ['haube', '__proto__', 3, 'wecker'] }); assert.deepEqual([...k.kennt], ['haube']); });
test('Jedes hat seine Zeile für die Ansage und für die Zeitung', () => { for (const g of REIHE) { assert.ok(GERAETE[g].probe && GERAETE[g].zurueck && GERAETE[g].lohnt, g); assert.ok(!/ß/.test(GERAETE[g].probe + GERAETE[g].zurueck)); } });
test('Steht heute etwas zur Probe da, schauen zu Beginn alle zum goldenen Wagen', () => { const x = kueche({ stufe: 2, n: 3, kennt: ['haube', 'kiste'] }), st = STATIONEN.luxus; assert.ok(x.z.leih.includes('muehle')); for (const o of Object.values(x.z.sp)) { const d = Math.hypot(st.x - o.x, st.z - o.z), vorne = ((st.x - o.x) * Math.sin(o.w) + (st.z - o.z) * Math.cos(o.w)) / d; assert.ok(vorne > 0.99, `${o.name}: ${vorne}`); } });
test('Was jemand noch in der Halle abgeschickt hat, dreht ihn in der Küche nicht mehr um: Zu Beginn der Schicht schauen alle dorthin, wo die Regeln sie hinstellen', () => {
  const x = kueche({ n: 2 }), { k, z, s } = x, steht = [s.x, s.z, s.w]; k.befehl('p0', { t: 'o', r: 'k', x: 0, z: -1.2, w: 2, g: 0, p: 'warten' }); assert.deepEqual([s.x, s.z, s.w], steht);
  k.befehl('p0', { t: 'o', r: 'k', x: 0.5, z: 1.8, w: 2, g: 0, p: z.phase }); assert.deepEqual([s.x, s.z, s.w], [0.5, 1.8, 2]); k.befehl('p0', { t: 'o', r: 'k', x: 0.6, z: 1.8, w: 1, g: 0 }); assert.equal(s.x, 0.6, 'ohne Phase gilt sie auch');
});
