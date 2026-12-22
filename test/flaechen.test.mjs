// Die Oberflächen für Wände und Böden (web/flaeche-*.webp): Es gibt sie alle, sie passen zu den Mustern der Räume, und Python und Spiel rechnen mit denselben Massen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MASSE, flaecheVon } from '../src/spiel/flaechen.js';
import { MUSTER } from '../src/gemeinsam/bau.js';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '..'), lies = (f) => readFileSync(join(W, f), 'utf8'), DATEIEN = [...lies('src/spiel/flaechen.js').matchAll(/'\/flaeche-([a-z]+)-(farbe|relief)\.webp'/g)].map((m) => [m[1], m[2]]);
/** Breite und Höhe eines WebP-Bilds */
function groesse(d) { const art = d.toString('latin1', 12, 16); if (art === 'VP8 ') return [d.readUInt16LE(26) & 0x3fff, d.readUInt16LE(28) & 0x3fff]; if (art === 'VP8L') { const x = d.readUInt32LE(21); return [(x & 0x3fff) + 1, ((x >> 14) & 0x3fff) + 1]; } return [1 + d.readUIntLE(24, 3), 1 + d.readUIntLE(27, 3)]; }

test('Oberflächen: Jede hat Farbe und Relief, gleich gross und leicht', () => {
  assert.deepEqual([...new Set(DATEIEN.map((d) => d[0]))].sort(), Object.keys(MASSE).sort()); assert.equal(DATEIEN.length, Object.keys(MASSE).length * 2); let summe = 0;
  for (const n of Object.keys(MASSE)) { const [f, r] = ['farbe', 'relief'].map((w) => readFileSync(join(W, 'web', `flaeche-${n}-${w}.webp`))); summe += f.length + r.length; assert.deepEqual(groesse(f), groesse(r), n); assert.ok(f.length + r.length < 320000, `${n}: ${f.length + r.length} Bytes`); }
  assert.ok(summe < 2500000, `zusammen ${summe} Bytes`); assert.deepEqual(readdirSync(join(W, 'web')).filter((f) => f.startsWith('flaeche-')).length, DATEIEN.length, 'In web/ liegt eine Oberfläche, die niemand braucht');
});
test('Oberflächen: Python und Spiel kennen dieselben Masse', () => {
  const py = {}; for (const m of lies('modelle/flaechen/flaechen.py').matchAll(/@flaeche\(([^\n]*)\)\ndef ([a-z]+)\(/g)) { const steil = m[1].match(/steil=([\d.]+)/) || m[1].match(/\),\s*([\d.]+)$/); py[m[2]] = [...m[1].split(',').slice(0, 2).map(Number), steil ? Number(steil[1]) : 0.4]; }
  assert.deepEqual(py, MASSE);
});
test('Oberflächen: Zu jedem Muster der Räume weiss die Grafikkarte, was zu tun ist', () => {
  const programm = lies('src/spiel/raum.js'), laub = lies('src/spiel/laubkarten.js'); for (const [name, nr] of Object.entries(MUSTER)) if (nr) assert.ok(flaecheVon(nr) || new RegExp(`\\bm == ${nr}\\b`).test(programm) || new RegExp(`\\b${name}: `).test(laub), `Muster ${name} (${nr})`);      // ganze Bäume (baum) bestehen nur aus ihrer Karte (laubkarten.js)
  for (const nr of [7, 8, 9, 10, 11, 26, 27, 28, 29]) assert.ok(new RegExp(`\\bm == ${nr}\\b`).test(programm), `Für das Muster ${nr} fehlen die Fugen`);
  assert.equal(new Set(Object.values(MUSTER)).size, Object.keys(MUSTER).length); assert.ok(Math.max(...Object.values(MUSTER)) < 63, '63 ist für die Modelle aus Blender, mehr passt nicht in die Datei');
});
