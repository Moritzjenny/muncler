// Die Physik der Minispiele: Wer ein Stück in der Pfanne wendet, will, dass danach eine andere Seite unten liegt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ladeRapier } from './hilfe/rapier.mjs';
import { neuesStueck, zerteilen, dreheZurueck, braeunen, braunVon } from '../src/gemeinsam/form.js';
import { bratStand } from '../src/gemeinsam/hinweis.js';
import { GAR } from '../src/gemeinsam/daten.js';

const { Physik, setzen } = await ladeRapier(), unten = (t) => dreheZurueck(t.q, [0, -1, 0]);
/** Schneidet eine Zutat und lässt die Stücke in die Pfanne fallen */
function pfanne(z, schnitte, v) {
  let l = [neuesStueck(1, z, v % 3)]; for (const [w, d] of schnitte) l = l.flatMap((t) => zerteilen(t, [Math.cos(w + v * 0.07), 0, Math.sin(w + v * 0.07)], d + 0.002) || [t]); l = l.map((t, i) => ({ ...t, i: i + 1, p: [Math.sin(v + i * 2) * 0.09, 0.05, Math.cos(v * 2 + i) * 0.09] }));
  for (const a of setzen('pfanne', l)) Object.assign(l.find((t) => t.i === a.i), { p: a.p, q: a.q }); const w = new Physik('pfanne'); for (const t of l) w.dazu(t, { reibung: 0.4, sprung: 0.05 }); for (let i = 0; i < 20; i++) w.schritt(1 / 60); return { w, l };
}
for (const [name, z, schnitte, mind] of [['Kartoffelviertel', 'kartoffel', [[0, 0], [Math.PI / 2, 0]], 0.93], ['Kartoffelscheiben', 'kartoffel', [[0, 0], [0, 0.04], [0, -0.04]], 0.8], ['Steak', 'steak', [], 1]]) test(`Wenden heisst wenden: ${name}`, () => {
  let gut = 0, alle = 0, draussen = 0;
  for (let v = 0; v < 16; v++) { const { w, l } = pfanne(z, schnitte, v); for (const t of l) braeunen(t.b, unten(t), 0.8);
    for (const t of l) { if (!['wenden', 'eilt'].includes(bratStand(t))) continue; w.wenden(w.koerper.get(t.i)); for (let i = 0; i < 66; i++) w.schritt(1 / 60); alle++; if (braunVon(t.b, unten(t)) < GAR.wenden) gut++; if (Math.hypot(t.p[0], t.p[2]) > 0.4) draussen++; } w.frei(); }
  assert.ok(alle >= 14, `gewendet: ${alle}`); assert.ok(gut / alle >= mind, `${gut} von ${alle} Stücken liegen auf einer helleren Seite`); assert.ok(draussen <= 1, `aus der Pfanne gefallen: ${draussen}`);
});
