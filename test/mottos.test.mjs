// Jedes Motto einen ganzen Abend lang, dazu zwei Paare: Alle Abende gehen zu Ende, niemand hängt fest, und man kann sie gut schaffen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTTOS } from '../src/gemeinsam/daten.js';
import { spiele } from './hilfe/abende.mjs';

for (const [i, motto] of [...Object.keys(MOTTOS).map((m) => [m]), ['mond', 'zug'], ['riesen', 'espresso']].entries()) {
  const n = motto.includes('band') ? 2 : 1 + (i % 3);
  test(`${motto.join(' und ')}, ${n} Koch/Köche`, () => { const { k, hang, ende } = spiele(n, 5, 404 + i * 31, undefined, { motto }); assert.deepEqual(hang, []); assert.equal(k.z.phase, 'ende'); assert.deepEqual(ende.motto, motto); assert.ok(ende.bedient > ende.gegangen * 2 && ende.bedient >= [0, 3, 6, 7][n], `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 5, `halbe Sterne: ${ende.sterne}`); });
}
