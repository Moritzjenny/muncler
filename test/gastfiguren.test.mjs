// Den Schatten zeichnet im Spiel ein Canvas. Für den Geometrietest genügt seine Schnittstelle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEITER, FINALE } from '../src/gemeinsam/orte/index.js';
import { MODELLE, ORTSFIGUREN } from '../src/spiel/orte/figuren.js';
import { Figur } from '../src/spiel/figuren.js';

test('Acht eigene Modelle je Ort, auch wiederkehrende Gäste sind auflösbar', () => {
  const schluessel = new Set();
  for (const ort of LEITER) {
    if (ort.id === FINALE) continue;
    const ids = Object.keys(MODELLE[ort.id]);
    assert.ok(ids.length >= 8, ort.id);
    for (const id of ids) {
      assert.match(id, /^[a-z]+$/);
      assert.ok(!schluessel.has(id), id);
      schluessel.add(id);
      assert.ok(Number.isFinite(ORTSFIGUREN[id].stimme), id);
    }
    for (const g of ort.gaeste) assert.ok(ORTSFIGUREN[g.figur], g.figur);
  }
  assert.equal(schluessel.size, Object.keys(ORTSFIGUREN).length);
});

test('Ortsgäste bauen, tragen, absetzen und mit freier Hand animieren', () => {
  globalThis.document = { createElement: () => ({ getContext: () => ({
    createRadialGradient: () => ({ addColorStop() {} }), fillRect() {},
  }) }) };
  try {
    for (const [id, plan] of Object.entries(ORTSFIGUREN)) {
      const f = new Figur(id);
      assert.equal(f.d.haut, plan.haut, id);
      assert.equal(f.d.gross, plan.gross ?? 1, id);
      assert.equal(f.hand.children.length, 0, id);
      f.traverse(obj => {
        if (obj.geometry) for (const attr of Object.values(obj.geometry.attributes)) {
          assert.ok(attr.array.every(Number.isFinite), id);
        }
      });
      for (const pose of ['geht', 'ansteht', 'tablett', 'tanzt', 'sitzt', 'isst', 'getragen', 'fliegt', 'liegt', 'freut', 'sauer', 'panik', 'redet', 'steht']) {
        f.schritt(1 / 60, { x: 0, z: 0, w: 0, [pose]: true, steht: pose === 'isst' || pose === 'steht' });
        f.updateMatrixWorld();
        f.traverse(obj => assert.ok(obj.matrixWorld.elements.every(Number.isFinite), id + ' ' + pose));
        if (pose === 'tablett') assert.ok(f.hand.getWorldDirection(f.position.clone()).y ** 2 < 1e-10);
        if (f.gepaeck && ['sitzt', 'getragen', 'fliegt', 'liegt'].includes(pose)) assert.ok(!f.gepaeck.visible);
      }
    }
  } finally { delete globalThis.document; }
});
