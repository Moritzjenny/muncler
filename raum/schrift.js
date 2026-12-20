// Buchstaben als kantige Körper, aus den Umrissen der Schrift (Libre Caslon Text, OFL).
import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';
import { ShapeUtils, Vector2 } from 'three';

const datei = new URL('../node_modules/@fontsource/libre-caslon-text/files/libre-caslon-text-latin-700-normal.woff', import.meta.url);
const buf = readFileSync(datei), font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

/** Schreibt Text mittig um x=0, Grundlinie y=0, Rückseite z=0. seiten: false für flache Schrift (Kreide) */
export function schrift(b, text, groesse, dicke, abstand = 0.04, seiten = true) {
  let x = 0; const zeichen = [];
  for (const c of text) { const g = font.charToGlyph(c); zeichen.push([g, x]); x += (g.advanceWidth / font.unitsPerEm) * groesse + abstand * groesse; }
  const x0 = -(x - abstand * groesse) / 2;
  for (const [g, gx] of zeichen) {
    const umrisse = []; let p = null;
    for (const k of g.getPath(0, 0, groesse).commands) {
      if (k.type === 'M') { p = [[k.x, -k.y]]; umrisse.push(p); } else if (k.type === 'L') p.push([k.x, -k.y]);
      else if (k.type === 'Q' || k.type === 'C') { const [ax, ay] = p[p.length - 1]; for (const t of [0.34, 0.67, 1]) { const u = 1 - t; p.push(k.type === 'Q' ? [u * u * ax + 2 * u * t * k.x1 + t * t * k.x, -(-u * u * ay + 2 * u * t * k.y1 + t * t * k.y)] : [u ** 3 * ax + 3 * u * u * t * k.x1 + 3 * u * t * t * k.x2 + t ** 3 * k.x, -(-(u ** 3) * ay + 3 * u * u * t * k.y1 + 3 * u * t * t * k.y2 + t ** 3 * k.y)]); } }
    }
    const fl = (q) => q.reduce((s, a, i) => { const c = q[(i + 1) % q.length]; return s + a[0] * c[1] - c[0] * a[1]; }, 0) / 2;
    const sauber = umrisse.map((q) => q.filter((a, i) => { const c = q[(i + 1) % q.length]; return Math.hypot(a[0] - c[0], a[1] - c[1]) > groesse * 0.004; })).filter((q) => q.length > 2);
    if (!sauber.length) continue;
    const aussen = Math.sign(fl(sauber.reduce((a, c) => (Math.abs(fl(c)) > Math.abs(fl(a)) ? c : a)))), haupt = sauber.filter((q) => Math.sign(fl(q)) === aussen), loecher = sauber.filter((q) => Math.sign(fl(q)) !== aussen);
    haupt.forEach((h, n) => {
      const ccw = fl(h) > 0 ? h : h.slice().reverse(), lo = n === 0 ? loecher.map((q) => (fl(q) < 0 ? q : q.slice().reverse())) : [];
      const v = (q) => q.map(([a, c]) => new Vector2(a, c)), alle = [ccw, ...lo].flat();
      for (const [i, j, k] of ShapeUtils.triangulateShape(v(ccw), lo.map(v))) b.flaeche([i, j, k].map((e) => [alle[e][0] + gx + x0, alle[e][1], dicke]));
      if (seiten) for (const q of [ccw, ...lo]) q.forEach((a, i) => { const c = q[(i + 1) % q.length]; b.flaeche([[a[0] + gx + x0, a[1], 0], [c[0] + gx + x0, c[1], 0], [c[0] + gx + x0, c[1], dicke], [a[0] + gx + x0, a[1], dicke]]); });
    });
  }
}
/** Umriss eines Textes als SVG-Pfad (fürs Logo auf der Titelseite). */
export function schriftPfad(text, groesse, abstand = 0.04) {
  let x = 0, d = '';
  for (const c of text) { const g = font.charToGlyph(c); d += g.getPath(x, 0, groesse).toPathData(1); x += (g.advanceWidth / font.unitsPerEm) * groesse + abstand * groesse; }
  return { d, breite: x - abstand * groesse };
}
