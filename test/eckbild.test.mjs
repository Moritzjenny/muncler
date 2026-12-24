// Das kleine Bild unter der Uhr (src/spiel/eckbild.js): Es wird auf dieselbe Leinwand gezeichnet wie das grosse
import test from 'node:test'; import assert from 'node:assert/strict';
import '../src/gemeinsam/orte/index.js'; import { amOrt } from '../src/gemeinsam/grundriss.js'; import { Eckbild } from '../src/spiel/eckbild.js';

const welt = (grob) => { const auf = []; return { auf, b: 1200, h: 800, grob, flaeche: [1200 * grob, 800 * grob], raum: 'k', zeit: 5, gaeste: new Map(), figuren: new Map(), szene: { children: [] }, raeume: { k: { visible: true }, s: { visible: false } }, pfeil: { visible: true }, ring: { visible: false }, r: { shadowMap: { autoUpdate: true }, setScissorTest() {}, setScissor: (...x) => auf.push(['schere', ...x]), setViewport: (...x) => auf.push(['feld', ...x]), render: () => auf.push(['bild']) } }; };
const rund = (l) => l.map((x) => Math.round(x * 100) / 100);

test('Kleines Bild: Es sitzt genau in seinem Rahmen, auch wenn das Spiel gröber zeichnet und der Browser die Leinwand streckt. Danach passt das grosse Bild wieder', () => {
  amOrt('ausfahrt'); for (const grob of [1, 0.7]) {
    const w = welt(grob), E = new Eckbild(w); E.an = { g: 'x', ding: true, blick() {}, u: 1, w: 0, fern: null }; E.ort = { x: 903, y: 167, b: 232, h: 163 }; E.zeichnen();
    const [schere, feld] = w.auf, da = feld.slice(1).map((n) => n / grob); assert.deepEqual(rund(schere.slice(1)), rund(feld.slice(1))); assert.deepEqual(rund([da[0], w.h - da[1] - da[3], da[2], da[3]]), [903, 167, 232, 163], 'auf dem Bildschirm, nachdem der Browser gestreckt hat');
    assert.equal(w.auf[2][0], 'bild'); assert.deepEqual(rund(w.auf.at(-1).slice(1)), rund([0, 0, ...w.flaeche]), 'sonst sässe das grosse Bild danach schief, und man schnitte daneben'); assert.equal(w.pfeil.visible, true); assert.equal(w.r.shadowMap.autoUpdate, true);
  }
});
test('Kleines Bild: Ein Foto fürs Album wird von der Leinwand abgenommen, bevor sie jemand streckt, und auch danach passt das grosse Bild wieder', () => {
  const w = welt(0.7), E = new Eckbild(w); E.malen(E.kamera, null, 0, 0, 256, 256); assert.deepEqual(w.auf[1].slice(1), [0, 544, 256, 256]); assert.deepEqual(rund(w.auf.at(-1).slice(1)), rund([0, 0, ...w.flaeche]));
});
