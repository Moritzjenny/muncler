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
test('Güte: Nach einer zähen Minute wird das Bild wieder fein, auch wo der Bildschirm nur 50 Bilder zeigt', () => {
  for (const takt of [1 / 50, 1 / 60, 1 / 100, 1 / 120]) { const g = new Guete(2); laufe(g, 400, () => 0.04); assert.ok(g.wert < 1.6, `zäh: ${g.wert}`); laufe(g, 9000, () => takt); assert.equal(g.wert, 2, `bei ${Math.round(1 / takt)} Bildern bleibt es grob: ${g.wert}`); }
  // Wer 45 schafft, wo 60 gingen (jedes vierte Bild fällt aus), bekommt kein schwereres Bild
  const h = new Guete(2); laufe(h, 400, () => 0.04); const w = h.wert; let i = 0; laufe(h, 6000, () => (i++ % 4 ? 1 / 60 : 1 / 30)); assert.equal(h.wert, w);
});
/** Ein Bildschirm zeigt Bilder nur im Takt: Wird eines nicht fertig, kommt es erst beim nächsten Schlag. kosten(g): so lange arbeitet die Grafikkarte daran */
const bildschirm = (g, takt, kosten, n) => { let fertig = 0, zuletzt = 0, wechsel = 0; const l = []; for (let i = 0; i < n; i++) { fertig = Math.max(fertig, zuletzt - takt) + kosten(g); const jetzt = Math.max(zuletzt + takt, Math.ceil(fertig / takt - 1e-6) * takt); l.push(jetzt - zuletzt); if (g.bild(jetzt - zuletzt)) wechsel++; zuletzt = jetzt; } const ende = l.slice(-900); return { mittel: ende.reduce((a, x) => a + x, 0) / ende.length, wechsel }; };
test('Güte: Fällt dauernd ein Bild aus, wird es ein wenig gröber, aber nie unscharf', () => {
  const g = new Guete(1), a = bildschirm(g, 0.01, (g) => 0.0135 * g.wert * g.wert, 9000); assert.ok(a.mittel < 0.0105, `ruckelt noch: ${(a.mittel * 1000).toFixed(1)} ms`); assert.ok(g.wert >= 0.85 && g.wert < 1, `Schärfe ${g.wert}`); assert.equal(g.schlicht, false); assert.ok(a.wechsel <= 8, `pumpt: ${a.wechsel}`); assert.ok(bildschirm(g, 0.01, (g) => 0.0135 * g.wert * g.wert, 9000).wechsel <= 1, 'gibt keine Ruhe');
  const h = new Guete(1); bildschirm(h, 0.01, (g) => 0.004 + 0.015 * g.wert * g.wert, 9000); assert.ok(h.wert >= 0.85, `nur dafür nie unscharf: ${h.wert}`); assert.equal(h.schlicht, false);
  const i = new Guete(2); bildschirm(i, 1 / 120, (g) => 0.0032 * g.wert * g.wert, 9000); assert.ok(i.wert >= 1.5 && i.wert < 2, `scharfer Laptop: ${i.wert}`);
  const j = new Guete(1); bildschirm(j, 0.01, () => 0.0085, 9000); assert.equal(j.wert, 1, 'wer nachkommt, behält das schöne Bild');
  const k = new Guete(1); bildschirm(k, 1 / 60, () => 0.0135, 9000); assert.equal(k.wert, 1, 'mit 60 Hertz reicht die Zeit');
  // Der Computer ist sonst beschäftigt: Ein Fünftel der Bilder fällt aus, egal wie grob sie sind. Dann bleibt das Bild scharf, und es wird nicht dauernd von Neuem probiert
  const o = new Guete(1); let i2 = 0; const v = laufe(o, 30000, () => (i2++ % 5 ? 0.01 : 0.02)); assert.equal(o.wert, 1, `umsonst gröber: ${o.wert}`); assert.ok(v <= 9, `probiert zu oft: ${v}`);
  const m = new Guete(2); let n = 0; laufe(m, 9000, () => (n++ % 40 ? 1 / 60 : 0.05)); assert.equal(m.wert, 2, 'einzelne Hänger haben nichts mit der Schärfe zu tun');
});
test('Güte: Ohne Grafikkarte beginnt es gleich leicht', () => { const g = new Guete(1, true); assert.equal(g.schlicht, true); assert.equal(g.wert, 0.7); });
