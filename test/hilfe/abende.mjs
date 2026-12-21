// Ganze Abende mit Blechköchen: Niemand darf stecken bleiben, und es muss ein vernünftiges Ergebnis herauskommen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../../src/gemeinsam/kueche.js';
import { Roboter } from './roboter.mjs';

/** Wer: die Klasse der Blechköche (Roboter oder Anfaenger), o: ihre Einstellungen, o.motto: was heute anders ist, o.besitz: gekaufte Geräte, o.stufe: der wievielte Abend der Laufbahn (sonst das Finale am Abend abend) */
export function spiele(n, abend, samen, Wer = Roboter, o = {}) {
  let sam = samen; const r = () => ((sam = (sam * 16807) % 2147483647) / 2147483647), R = {}, steht = {}, hang = []; const sterne = []; const k = new Kueche({ r, senden: (an, m) => { if (m.t === 'frage') R[an]?.frage(m); if (m.e === 'stern') sterne.push(m); } });
  for (let i = 0; i < n; i++) { k.beitreten('r' + i, 'Robo' + i, i); R['r' + i] = new Wer(k, 'r' + i, { kennt: i % 2 === 0, ...o }); } if (o.stufe) k.einstellen({ stufe: o.stufe }); else k.z.abend = abend; if (o.besitz) k.ausstatten({ besitz: o.besitz }); k.los(o.motto || []);
  for (let i = 0; i < 30 * 900 && k.z.phase === 'abend'; i++) {
    k.schritt(1 / 30); for (const x of Object.values(R)) x.schritt(1 / 30);
    for (const id in R) { const s = k.z.sp[id], a = R[id], t = a.ziel ? a.ziel.ziel + a.ziel.a : '', u = (steht[id] ||= { t, n: 0, log: 0 }); if (u.t === t && t && !s.mini && u.log === a.log.length) { if (++u.n === 30 * 15) hang.push(`${k.z.t.toFixed(0)}s ${id} ${t}`); } else steht[id] = { t, n: 0, log: a.log.length }; }
  }
  return { k, hang, ende: k.z.ende, R, sterne };
}
/** Wie oft hebt ein Hinweis den vorigen wieder auf (nehmen, ablegen, nehmen, ablegen)? Scherben zählen nicht, davon gibt es wirklich viele. */
export function hinUndHer(R) {
  const aus = []; for (const { log } of Object.values(R)) { const l = log.map((x) => [parseFloat(x), x.slice(x.indexOf(' ') + 1)]); for (let i = 3; i < l.length; i++) if (l[i][1] === l[i - 2][1] && l[i - 1][1] === l[i - 3][1] && l[i][1] !== l[i - 1][1] && l[i][0] - l[i - 3][0] < 5 && !l[i][1].startsWith('Scherben')) aus.push(`${l[i][0]}s ${l[i][1]} <-> ${l[i - 1][1]}`); }
  return aus;
}
export function abende(n) {
  for (const abend of [1, 2, 4, 7]) for (const samen of [101, 1078, 2055]) test(`${n} Koch/Köche, Abend ${abend}, Samen ${samen}`, () => { const { k, hang, ende, R } = spiele(n, abend, samen); assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', ')); assert.equal(k.z.phase, 'ende'); assert.ok(ende.bedient >= [0, 3, 6, 7, 7][n], `bedient: ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen); });
}
