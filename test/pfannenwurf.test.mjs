// Viel zu fest schwenken, mit echter Physik und ohne Browser (src/spiel/pfannenwurf.js): Der Abzug bekommt etwas ab, der grösste Teil kommt wieder herunter, und was verschluckt ist, bleibt weg
import test from 'node:test';
import assert from 'node:assert/strict';
import { ladeRapier } from './hilfe/rapier.mjs';
import { LEITER, datenVon } from '../src/gemeinsam/orte/index.js';
import * as GR from '../src/gemeinsam/grundriss.js';
import { neuesStueck, zerteilen, zufall } from '../src/gemeinsam/form.js';

const { Physik } = await ladeRapier(), flaeche = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }; globalThis.document ||= { createElement: () => ({ getContext: () => flaeche }) };
const { Hochwurf } = await import('../src/spiel/pfannenwurf.js'), { MINIS } = await import('../src/spiel/minispiele.js'), PFANNE = 0.8;
Math.random = zufall(2712);      // wie fest und wohin es fliegt, würfelt das Bild. Hier jedes Mal gleich
const MIT = LEITER.filter((o) => { GR.amOrt(o.id); return GR.PLAN.ABZUG; }).map((o) => o.id), h = (ort) => { GR.amOrt(ort); return GR.PLAN.ABZUG.y - PFANNE; };
/** Eine Kartoffel in acht Stücken oder ein ganzes Ding, wie es in der Pfanne liegt */
function inhalt(was) {
  let l = [neuesStueck(1, was, 0)]; if (was === 'kartoffel') for (const [n, d] of [[[1, 0, 0], 0], [[1, 0, 0], 0.05], [[1, 0, 0], -0.05], [[0, 0, 1], 0]]) l = l.flatMap((t) => zerteilen(t, n, d) || [t]);
  l.forEach((t, i) => { t.i = i + 1; t.p = [((i % 3) - 1) * 0.09, 0.05 + i * 0.03, (((i / 3) | 0) % 3 - 1) * 0.08]; }); return l;
}
function wurf(ort, was, k) {
  const P = new Physik('pfanne'), l = inhalt(was), hoch = h(ort), weg = [], ruhig = () => P.fest.setNextKinematicTranslation({ x: 0, y: 0, z: 0 }); for (const t of l) P.dazu(t, { reibung: 0.4, sprung: 0.05 }); for (let i = 0; i < 50; i++) P.schritt(1 / 60, ruhig);
  const H = new Hochwurf({ P, h: hoch, G: datenVon(ort).GRUSS, schluckt: (st) => { P.weg(st.i); weg.push(st.i); }, prallt() {} }); H.los(k); let t = 0, oben = 0, langsam = 0; while (H.an && t < 9) { P.schritt(1 / 60, ruhig); H.schritt(1 / 60); t += 1 / 60; for (const { b } of P.koerper.values()) oben = Math.max(oben, b.worldCom().y); if (P.mass < 0.5) langsam += 1 / 60; }
  const aus = { n: l.length, weg, t, oben, hoch, langsam, an: H.an, mass: P.mass, rest: P.koerper.size }; P.frei(); return aus;
}

test('Bis zum vollen Balken und knapp darüber bekommt der Abzug nichts', () => { for (const ort of MIT) for (let i = 0; i < 3; i++) { const w = wurf(ort, 'kartoffel', 1.12); assert.equal(w.weg.length, 0, ort); assert.equal(w.rest, w.n); assert.ok(w.oben < w.hoch + 0.03, `${ort}: nichts fliegt durch den Abzug (${w.oben.toFixed(2)} von ${w.hoch.toFixed(2)})`); } });
test('Wer bis zum Anschlag hält, gibt dem Abzug etwas ab, aber nie alles, und kein Stück fliegt durch ihn hindurch', () => {
  for (const ort of MIT) { let weg = 0, n = 0; for (let i = 0; i < 5; i++) { const w = wurf(ort, 'kartoffel', 1.6); assert.equal(w.n, 8); assert.ok(w.weg.length >= 1 && w.weg.length <= 4, `${ort}: ${w.weg.length} verschluckt`); assert.equal(new Set(w.weg).size, w.weg.length); assert.equal(w.rest, w.n - w.weg.length); assert.ok(w.oben < w.hoch + 0.03, ort); weg += w.weg.length; n += w.n; } assert.ok(weg / n > 0.2, `${ort}: ${weg} von ${n}`); }
});
test('Oben gibt es einen Augenblick Zeitlupe, und danach läuft alles wieder richtig', () => { for (const ort of MIT) { const w = wurf(ort, 'kartoffel', 1.6); assert.ok(w.langsam > 0.2 && w.langsam < 1.2, `${ort}: ${w.langsam.toFixed(2)} s langsam`); assert.equal(w.an, false, `${ort}: hört nicht auf`); assert.equal(w.mass, 1); assert.ok(w.t > 0.9 && w.t < 4.5, `${ort}: ${w.t.toFixed(2)} s`); } });
test('Eine Rösti ist ein einziges Stück: Sie geht ganz oder gar nicht', () => { for (const ort of ['ochsen', 'huette']) { for (let i = 0; i < 4; i++) assert.deepEqual(wurf(ort, 'roesti', 1.6).weg, [1], ort); assert.deepEqual(wurf(ort, 'roesti', 1.1).weg, []); } });
test('Was verschluckt oder hinausgefallen ist, liegt nicht wieder in der Pfanne, wenn der Stand der Küche eine Weile hinterherhinkt', () => {
  const pfanne = (fort) => { const da = [], m = Object.assign(Object.create(MINIS.pfanne.prototype), { roesti: true, holz: true, teile: [], fort, pf: { x: 0, z: 0 }, g: { position: { x: 0, y: 0, z: 0 } }, bild: { h: { netze: new Map(), zeige() {} } }, welten: { dazu: (st) => da.push(st.i), weg() {} }, welt: { teilchen: { spritzer() {} }, wackel: 0 }, ui: { ruf() {} }, ton: { klang() {} } }); return { m, da }; };
  for (const zutat of ['roesti', 'spiegelei']) { const g = { teile: [neuesStueck(5, zutat, 0)] }, weg = pfanne(new Set([5])), neu = pfanne(); weg.m.neuerStand(g); assert.deepEqual([weg.da, weg.m.teile.length], [[], 0], `${zutat}: Es ist weg`); neu.m.neuerStand(g); assert.deepEqual([neu.da, neu.m.teile.length], [[5], 1], `${zutat}: Was neu ist, kommt weiterhin dazu`); neu.m.neuerStand(g); assert.equal(neu.m.teile.length, 1, 'und nur einmal'); }
});
