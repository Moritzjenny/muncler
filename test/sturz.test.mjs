// Umfallen, jedes Mal anders: Die Regeln sagen, welche Art dran ist (feilschen.js), das Bild spielt sie (src/spiel/sturz.js). Hier ohne Browser: Nichts springt, nichts bleibt verbogen
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import '../src/gemeinsam/orte/index.js';
import { amOrt } from '../src/gemeinsam/grundriss.js';
import { STURZARTEN, feilTun } from '../src/gemeinsam/feilschen.js';
import { teller } from './hilfe/teller.mjs';

/** Derselbe Gast fällt n-mal um, immer beim selben Preis. sitzt: Er sitzt dabei am Tisch. Gibt die Arten der Reihe nach */
function reihe(ort, n, preis, abend = 1) {
  const aus = [], k = new Kueche({ r: () => 0.5, senden: (an, m) => { if (m.e === 'stille') aus.push(m.wie); } }), z = k.z; k.beitreten('p0', 'Ada', 0); k.einstellen({ ort, abend, stufe: 0 }); k.los(); let g; for (let i = 0; i < 2700 && !g; i++) { k.schritt(1 / 30); g = Object.values(z.gaeste).find((o) => ['bestellen', 'wartet'].includes(o.zustand)); } assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; const s = z.sp.p0, sitzt = !(g.schiene && !g.sitzt);
  Object.assign(g, { zustand: 'wartet', figur: 'reisende_ohne_namen', makel: [], geduld: 1e4, geduldMax: 1e4 }); delete g.wunsch; delete g.letzter; g.gericht ||= z.karte[0]; s.hand = teller(g.gericht); k.servieren(g, s); k.fragen = {}; const f = g.feil;
  for (let i = 0; i < n; i++) { Object.assign(f, { frage: false, faellt: 0, liegt: 0, auf: 0, um: 0, grund: preis, mal: 1, preis, schreck: 99, am: z.t, nerven: 1 }); feilTun(k, s, sitzt ? g.tisch : g.platz, 'klack'); assert.ok(f.faellt > z.t, 'er fällt'); } return { l: aus, sitzt };
}

test('Umfallen: Der Erste fällt ganz schlicht um, danach jeder anders, und nach sieben hat man alle Arten gesehen', () => {
  const { l, sitzt } = reihe('ausfahrt', 15, 60); assert.equal(sitzt, false); assert.equal(l[0], 'brett'); for (let i = 1; i < l.length; i++) assert.notEqual(l[i], l[i - 1]); assert.deepEqual([...new Set(l.slice(0, 7))].sort(), [...STURZARTEN].sort()); assert.notEqual(reihe('ausfahrt', 1, 60, 2).l[0], 'brett', 'und die nächste Schicht fängt nicht wieder gleich an');
  assert.deepEqual([...new Set(reihe('ausfahrt', 4, 10).l)], ['brett'], 'für ein paar Franken gibt es kein Theater');
});
test('Umfallen: Wer am Tisch sitzt, kann nicht kreiseln', () => { const { l, sitzt } = reihe('cuisine', 14, 300); assert.equal(sitzt, true); assert.ok(!l.includes('kreisel'), l.join()); assert.equal(new Set(l).size, STURZARTEN.length - 1); for (let i = 1; i < l.length; i++) assert.notEqual(l[i], l[i - 1]); });

test('Umfallen im Bild: Jede Art endet dort, wo er liegt, und wer geweckt wird, hat wieder seine alte Form', async () => {
  const flaeche = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }, vorher = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => flaeche }) };
  try {
    amOrt('ausfahrt'); const { Figur } = await import('../src/spiel/figuren.js'), { STURZ, ansetzen, stuerzt, losgelassen, danach, form } = await import('../src/spiel/sturz.js'), { Vector3 } = await import('three'); assert.deepEqual(Object.keys(STURZ).sort(), [...STURZARTEN].sort(), 'jede Art der Regeln hat ein Bild');
    for (const figur of ['chauffeur', 'kind']) for (const wie of STURZARTEN) for (const sitzt of [false, true]) {
      const f = new Figur(figur), G = f.d.gross, o = { x: 0, y: 0, z: 0, w: 0, sitzt }, wo = `${figur}, ${wie}${sitzt ? ', am Tisch' : ''}`; let t = 5, platsch = 0; for (let i = 0; i < 30; i++) f.schritt(1 / 60, { ...o, staunt: true });
      const s = ansetzen(wie, f, { ab: t, dauer: 0.9, sitzt, arm: 0.3, teller: new Vector3(0, 0.78, 0.5) }), welt = { platsch: () => platsch++, duese() {} }, mass = () => [f.alles.rotation.x, f.alles.rotation.z, f.alles.position.y, f.rumpf.rotation.x, f.alles.scale.y]; let alt = mass(), sprung = 0;
      for (let i = 0; i < 60; i++) { t += 1 / 60; f.updateMatrixWorld(true); stuerzt(f, s, t, welt); const m = mass(); assert.ok([...m, ...f.arme.flatMap((a) => [...a.quaternion.toArray(), a.scale.y])].every(Number.isFinite), wo); sprung = Math.max(sprung, ...m.map((x, j) => Math.abs(x - alt[j]))); alt = m; } assert.ok(sprung < (wie === 'ballon' ? 0.55 : 0.36), `${wo}: kein Sprung, höchstens ${sprung.toFixed(2)} je Bild`);      // der Ballon überschlägt sich zweimal assert.equal(platsch, wie === 'nase' ? 1 : 0, wo);
      const vorDem = f.alles.position.y, schief = f.alles.rotation.x; for (let i = 0; i < 90; i++) { t += 1 / 60; f.schritt(1 / 60, { ...o, sitzt: false, liegt: true, zu: true }); if (!i) { losgelassen(f, s, t); assert.ok(Math.abs(Math.sin((f.alles.rotation.x - schief) / 2)) < 1e-6, `${wo}: Er kippt von dort aus weiter`); } danach(f, s, t, i < 60); if (f.platt !== undefined) form(f, true, 1 / 60); if (!i) assert.ok(Math.abs(f.alles.position.y - vorDem) < 0.25, `${wo}: Er fällt und springt nicht (${vorDem.toFixed(2)} → ${f.alles.position.y.toFixed(2)})`); }
      assert.ok(f.alles.rotation.x < -1.2, `${wo}: Er liegt auf dem Rücken`); assert.ok(f.alles.position.y < 0.45, wo); if (wie === 'ballon') assert.ok(f.alles.scale.z < 0.3 * G, `${wo}: flach wie ein Teppich`);
      for (let i = 0; i < 90; i++) { t += 1 / 60; f.schritt(1 / 60, { ...o }); if (f.platt !== undefined) form(f, false, 1 / 60); } assert.deepEqual([f.alles.scale.x, f.alles.scale.y, f.alles.scale.z].map((x) => +x.toFixed(6)), [G, G, G].map((x) => +x.toFixed(6)), `${wo}: wieder rund`); assert.ok(f.arme.every((a) => Math.abs(a.scale.y - 1) < 1e-6), wo); assert.ok(Math.abs(f.alles.rotation.x) < 0.05, wo);
    }
  } finally { globalThis.document = vorher; }
});
