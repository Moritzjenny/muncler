// Die Bildgüte: Wird es zäh, wird das Bild leichter; ist nur der Takt gebremst (Stromsparmodus), bleibt es schön
import test from 'node:test';
import assert from 'node:assert/strict';
import { Guete } from '../src/spiel/guete.js';

/** Spielt n Bilder. dauer(g) sagt, wie lange eines bei der jetzigen Güte dauert */
const laufe = (g, n, dauer) => { let wechsel = 0; for (let i = 0; i < n; i++) if (g.bild(dauer(g))) wechsel++; return wechsel; };

test('Güte: Ein flüssiges Bild bleibt, wie es ist', () => { const g = new Guete(2); assert.equal(laufe(g, 3000, () => 1 / 60), 0); assert.equal(g.wert, 2); assert.equal(g.schlicht, false); });
test('Güte: Ein schwaches Gerät wird erst gröber bis zur einfachen Dichte, dann schlicht, und bleibt dort, wo es flüssig läuft', () => {
  const g = new Guete(2), kosten = (g) => 0.004 + 0.011 * g.wert * g.wert * (g.schlicht ? 0.6 : 1); laufe(g, 4000, kosten);
  assert.ok(kosten(g) < 0.024, `läuft mit ${(kosten(g) * 1000).toFixed(1)} ms`); assert.ok(g.wert >= 1); assert.equal(g.schlicht, false);
  const h = new Guete(2), schwer = (g) => 0.004 + 0.03 * g.wert * g.wert * (g.schlicht ? 0.5 : 1); laufe(h, 4000, schwer); assert.equal(h.schlicht, true); assert.ok(schwer(h) < 0.024);
});
test('Güte: Sehr zähe Bilder schalten sofort aufs Leichteste', () => { const g = new Guete(1); laufe(g, 12, () => 0.6); assert.equal(g.schlicht, true); assert.equal(g.wert, 0.7); });
test('Güte: Ein einzelner Hänger oder ein verdecktes Fenster ändert nichts', () => { const g = new Guete(2); laufe(g, 200, () => 1 / 60); assert.equal(g.bild(0.9), false); assert.equal(g.bild(40), false); laufe(g, 400, () => 1 / 60); assert.equal(g.wert, 2); assert.equal(g.schlicht, false); });
test('Güte: Zeichnet der Browser mit Absicht nur 30 Bilder (Stromsparmodus), bleibt das Bild schön', () => { const g = new Guete(2); laufe(g, 6000, () => 1 / 30); assert.equal(g.wert, 2); assert.equal(g.schlicht, false); });
test('Güte: Das Bild pumpt nicht dauernd zwischen fein und grob', () => { const g = new Guete(2), kosten = (g) => (g.wert > 1.5 ? 0.03 : 0.016); laufe(g, 3000, kosten); assert.equal(laufe(g, 9000, kosten), 0); });
test('Güte: Ohne Grafikkarte beginnt es gleich leicht', () => { const g = new Guete(1, true); assert.equal(g.schlicht, true); assert.equal(g.wert, 0.7); });
