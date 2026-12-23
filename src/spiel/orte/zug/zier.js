// Speisewagen: was auf und in einem abgeschnittenen Stück Torte steckt. Eine eigene Datei, weil essen.js jedes Stück zeichnet und dinge.js nicht einbinden kann (geraete.js braucht essen.js)
import { stoff } from '../../../gemeinsam/bau.js';
import { TORTE, TORTE_GRAD } from '../../../gemeinsam/form.js';

const GRAD = Math.PI / 180;
export const TEIG2 = stoff(0x7c4628), CREME = stoff(0xf3dcb8, { art: 'glanz' }), KIRSCHE = stoff(0xc3243a, { art: 'glanz' });

/** Was auf einem abgeschnittenen Stück liegt und in ihm steckt: Rahmtupfer mit Kirsche wie auf der Torte, dazu Teig und Creme in den zwei Schnittflächen. Gerechnet um die Mitte des Stücks, seine Spitze liegt bei x = -TORTE.spitze (form.js, tortenstueck) */
export function tortenzier(b, grad) {
  const R = TORTE.radius, h = TORTE.hoch, a0 = (-TORTE_GRAD / 2) * GRAD, a1 = a0 + grad * GRAD, n = Math.max(1, Math.round(grad / 30)), ort = (a, r) => [Math.cos(a) * r - TORTE.spitze, Math.sin(a) * r];
  if (grad >= 14) for (let i = 0; i < n; i++) { const [x, z] = ort(a0 + ((i + 0.5) / n) * (a1 - a0), R - 0.028); b.bei(x, h / 2, z, () => { b.mit(CREME).dreh([[0.013, 0], [0.009, 0.01], [0, 0.016]], 6); b.bei(0, 0.016, 0, () => b.mit(KIRSCHE).kugel(0.007, 0, 0)); }); }      // auf einem hauchdünnen Stück hat keiner Platz
  const mitte = [...ort((a0 + a1) / 2, 0.06)]; for (const [a, s] of [[a0, -1], [a1, 1]]) { const nx = -Math.sin(a) * s * 0.0006, nz = Math.cos(a) * s * 0.0006, q = (r, y) => { const [x, z] = ort(a, r); return [x + nx, y - h / 2, z + nz]; }, m = [mitte[0], 0, mitte[1]]; for (const [st, u, o] of [[TEIG2, 0.02, 0.4], [CREME, 0.4, 0.52], [TEIG2, 0.52, 0.86]]) b.mit(st).weg([q(0.006, h * u), q(R - 0.002, h * u), q(R - 0.002, h * o), q(0.006, h * o)], m); }
}
