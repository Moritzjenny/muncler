// Ganze Abende mit Blechköchen: Niemand darf stecken bleiben, und es muss ein vernünftiges Ergebnis herauskommen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../../src/gemeinsam/kueche.js';
import { Roboter } from './roboter.mjs';

export function spiele(n, abend, samen) {
  let sam = samen; const r = () => ((sam = (sam * 16807) % 2147483647) / 2147483647), R = {}, steht = {}, hang = []; const k = new Kueche({ r, senden: (an, m) => { if (m.t === 'frage') R[an]?.frage(m); } });
  for (let i = 0; i < n; i++) { k.beitreten('r' + i, 'Robo' + i, i); R['r' + i] = new Roboter(k, 'r' + i, { kennt: i % 2 === 0 }); } k.z.abend = abend; k.befehl('r0', { t: 'start' });
  for (let i = 0; i < 30 * 900 && k.z.phase === 'abend'; i++) {
    k.schritt(1 / 30); for (const x of Object.values(R)) x.schritt(1 / 30);
    for (const id in R) { const s = k.z.sp[id], a = R[id], t = a.ziel ? a.ziel.ziel + a.ziel.a : '', u = (steht[id] ||= { t, n: 0, log: 0 }); if (u.t === t && t && !s.mini && u.log === a.log.length) { if (++u.n === 30 * 15) hang.push(`${k.z.t.toFixed(0)}s ${id} ${t}`); } else steht[id] = { t, n: 0, log: a.log.length }; }
  }
  return { k, hang, ende: k.z.ende };
}
export function abende(n) {
  for (const abend of [1, 2, 4]) for (const samen of [101, 1078, 2055]) test(`${n} Koch/Köche, Abend ${abend}, Samen ${samen}`, () => { const { k, hang, ende } = spiele(n, abend, samen); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.ok(ende.bedient >= [0, 3, 6, 7, 7][n], `bedient: ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen); });
}
