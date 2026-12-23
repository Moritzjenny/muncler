// Die in Blender gebauten Dinge (web/*.bin und die Bilder dazu): Es gibt alles, was das Spiel verlangt, in der richtigen Grösse und leicht genug
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ding, ladeSammlung, sammlungDa } from '../src/spiel/edel/dinge.js';
import { passend } from '../src/gemeinsam/bau.js';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '..'), lies = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lies(join(d, f.name)) : f.name.endsWith('.js') ? [join(d, f.name)] : []));
const QUELLE = lies(join(W, 'src/spiel')).map((f) => readFileSync(f, 'utf8')).join('\n'), DATEIEN = [...readFileSync(join(W, 'src/spiel/edel/dinge.js'), 'utf8').matchAll(/'\/([a-z]+)(\.bin|-farbe\.webp|-relief\.webp|-stoff\.webp)'/g)], SAMMLUNGEN = [...new Set(DATEIEN.map((m) => m[1]))];
const puffer = (a) => { const b = readFileSync(join(W, 'web', a)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, kopf = (name) => { const b = readFileSync(join(W, 'web', name + '.bin')); return JSON.parse(b.toString('utf8', 8, 8 + b.readUInt32LE(4))); };
await Promise.all(SAMMLUNGEN.map((n) => ladeSammlung(n, async (a) => { if (a.endsWith('.webp')) throw new Error('hier ohne Bilder'); return puffer(a); })));
const LISTE = new Map(SAMMLUNGEN.flatMap((s) => kopf(s).netze.map((q) => [(s === 'dinge' ? '' : s + '/') + q.n, q]))), mass = (name) => { const k = ding(name).geometry.boundingBox; return [k.min.x, k.min.y, k.min.z, k.max.x, k.max.y, k.max.z]; };

test('Dinge: Jede Sammlung hat ihre Formen und drei gleich grosse Bilder', () => {
  assert.ok(SAMMLUNGEN.includes('dinge')); assert.equal(DATEIEN.length, SAMMLUNGEN.length * 4);
  for (const s of SAMMLUNGEN) {
    assert.ok(sammlungDa(s), s); const [b, h] = kopf(s).atlas;
    for (const was of ['farbe', 'relief', 'stoff']) { const d = readFileSync(join(W, 'web', `${s}-${was}.webp`)); assert.equal(d.toString('latin1', 0, 4) + d.toString('latin1', 8, 12), 'RIFFWEBP'); assert.ok(d.length < 400000, `${s}-${was}: ${d.length} Bytes`); assert.deepEqual(groesse(d), [b, h], `${s}-${was}`); }
  }
});
/** Breite und Höhe eines WebP-Bilds (alle drei Bauarten) */
function groesse(d) { const art = d.toString('latin1', 12, 16); if (art === 'VP8 ') return [d.readUInt16LE(26) & 0x3fff, d.readUInt16LE(28) & 0x3fff]; if (art === 'VP8L') { const x = d.readUInt32LE(21); return [(x & 0x3fff) + 1, ((x >> 14) & 0x3fff) + 1]; } return [1 + d.readUIntLE(24, 3), 1 + d.readUIntLE(27, 3)]; }

test('Dinge: Alles, was das Spiel verlangt, gibt es auch', () => {
  const namen = new Set([...QUELLE.matchAll(/\bding\('([a-zäöü0-9/.]+)'/g)].map((m) => m[1])); assert.ok(namen.size > 40, `nur ${namen.size} Namen gefunden`);
  for (const n of namen) assert.ok(LISTE.has(n) || LISTE.has(n + '0'), `«${n}» fehlt in web/`);      // «hochzeit/stock» + Grösse
  for (const n of [...QUELLE.matchAll(/'(mensa\/[a-z]+)'/g)].map((m) => m[1])) assert.ok(LISTE.has(n), `«${n}» fehlt in web/`);
  for (const s of [0, 1, 2]) assert.ok(LISTE.has('hochzeit/stock' + s));
});

test('Dinge: Sie bleiben leicht', () => {
  const summe = {}; for (const [n, q] of LISTE) { const d = q.i / 3, s = n.includes('/') ? n.split('/')[0] : 'dinge'; summe[s] = (summe[s] || 0) + d; assert.ok(d <= 1800, `${n}: ${d} Dreiecke`); assert.ok(q.e <= d * 2.2 + 40, `${n}: ${q.e} Ecken für ${d} Dreiecke`); }
  for (const [s, d] of Object.entries(summe)) assert.ok(d < 14000, `${s}: zusammen ${d} Dreiecke`);
});

test('Möbel: Alles, was ein Raum aufstellt, gibt es auch, samt den Farben, mit denen gebacken wird', () => {
  const raum = readdirSync(join(W, 'raum')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(W, 'raum', f), 'utf8')).join('\n'), namen = new Set([...raum.matchAll(/'([a-z]+)\/([a-zA-Z0-9]+)'/g)].filter((m) => SAMMLUNGEN.includes(m[1])).map((m) => m[1] + '/' + m[2]));      // auch Namen, die erst ein Helfer an modell() weitergibt assert.ok(namen.size > 40, `nur ${namen.size} Namen gefunden`);
  for (const n of namen) assert.ok(LISTE.has(n), `«${n}» fehlt in web/`);
  for (const s of SAMMLUNGEN) { const d = readFileSync(join(W, 'raum/modellfarben', s + '.bin')), [b, h] = kopf(s).atlas; assert.deepEqual([d.readUInt16LE(0), d.readUInt16LE(2)], [b / 16, h / 16], s); assert.equal(d.length, 4 + (b / 16) * (h / 16) * 4, s); }
});

test('Möbel auf Mass: Der Rand behält seine Breite, die Mitte wächst, das Scharnier bleibt, wo es ist', () => {
  const p = passend([-0.5, 0, 0], [0.5, 1, 0.1], { x: 2, y: 3, rand: 0.1 }), nah = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, `${a} statt ${b}`));
  nah(p([-0.5, 0, 0]), [-1, 0, 0]); nah(p([-0.4, 0.1, 0]), [-0.9, 0.1, 0]); nah(p([0, 0.5, 0.1]), [0, 1.5, 0.1]); nah(p([0.4, 0.9, 0]), [0.9, 2.9, 0]); nah(p([0.5, 1, 0]), [1, 3, 0]);
  const t = passend([0, 0, 0], [1, 2, 0], { x: 0.7, rand: [0.1, 0.5], kern: 0.2, links: true }); nah(t([0, 0, 0]), [0, 0, 0]); nah(t([1, 2, 0]), [0.7, 2, 0]); nah(t([0.4, 1, 0]), [0.25, 1, 0]); nah(t([0.6, 1, 0]), [0.45, 1, 0]);
});

test('Möbel auf Mass: Jede Tür wird so breit und hoch, wie man sie bestellt, auch die zweite und dritte', () => {
  const gross = (name, auf) => { const k = ding(name, null, auf).geometry.boundingBox; return [k.max.x - k.min.x, k.max.y - k.min.y]; }, vorher = mass('moebel/schwingtuer').join();
  for (const [x, y] of [[0.6, 2.05], [0.9, 2.3], [0.7, 1.9], [0.6, 2.05]]) { const [b, h] = gross('moebel/schwingtuer', { x, y, links: true, rand: [0.1, 0.5] }); assert.ok(Math.abs(b - x) < 1e-4 && Math.abs(h - y) < 1e-4, `${b} × ${h} statt ${x} × ${y}`); }
  assert.equal(mass('moebel/schwingtuer').join(), vorher, 'Das Mass der Form selbst darf sich dabei nicht ändern');
  const v = mass('moebel/schwingtuer'), k = ding('moebel/schwingtuer', null, { x: v[3] - v[0], spiegel: true, links: true, rand: 0.1 }).geometry.boundingBox; assert.ok(Math.abs(k.min.z + v[5]) < 1e-4 && Math.abs(k.max.z + v[2]) < 1e-4 && Math.abs(k.min.x - v[0]) < 1e-4, 'Die Rückseite ist an z = 0 gespiegelt, das Scharnier bleibt auf seiner Seite');
});

/** Rand jedes Dings in Millimetern (kleinstes x, y, z, grösstes x, y, z): Danach greifen die Hände, darauf liegt das Essen, damit rechnen die Minispiele */
const MASSE = {
  teller: [-276, 0, -276, 277, 39, 277],
  pfanne: [-347, -16, -347, 648, 202, 474],
  kochtopf: [-313, -15, -243, 313, 284, 243],
  messer: [-210, 0, -17, 296, 89, 17],
  weinflasche: [-49, 0, -49, 49, 390, 49],
  loescher: [-151, 0, -95, 105, 458, 96],
  glocke: [-86, 0, -85, 87, 124, 85],
  'spueler.klappe': [-79, 0, -310, -6, 560, 310],
  faechertablett: [-300, 0, -220, 300, 36, 220],
  'mensa/gnschale': [-196, -150, -246, 196, 0, 246],
  'huette/caquelon': [-266, 0, -132, 132, 87, 132],
  'huette/kuhglocke.glocke': [-92, -301, -92, 93, 0, 93],
  'hochzeit/goldtablett': [-303, 0, -175, 303, 40, 175],
  'hochzeit/stock0': [-308, 0, -308, 309, 157, 309],
  'hochzeit/stock1': [-223, 0, -223, 224, 157, 224],
  'hochzeit/stock2': [-148, 0, -148, 149, 157, 149],
  'zug/kanne': [-145, 0, -85, 150, 240, 86],
  'luxus/wagen': [-450, 0, -230, 525, 911, 230],
  'luxus/kiste': [-210, 0, -150, 210, 170, 161],
  'luxus/hobel': [-120, 0, -42, 120, 30, 42],
  'luxus/trueffel': [-27, 0, -27, 27, 53, 27],
  'luxus/span': [-17, 0, -16, 18, 4, 16],
  'luxus/brenner': [-34, 0, -34, 71, 262, 34],
  'luxus/haube': [-285, 0, -285, 285, 239, 285],
  'luxus/muehle': [-65, 0, -65, 131, 1600, 65],
  'luxus/glocke': [-27, 0, -27, 27, 70, 27],
};
test('Dinge: Grösse und Lage stimmen mit dem überein, womit Hände, Minispiele und Regeln rechnen', () => {
  const soll = MASSE; for (const [n, m] of Object.entries(soll)) { const ist = mass(n).map((v) => Math.round(v * 1000)); m.forEach((v, i) => assert.ok(Math.abs(v - ist[i]) <= 8, `${n}: Rand ${'xyzxyz'[i]} liegt bei ${ist[i]} statt ${v} mm (${ist})`)); }
});

test('Luxus: Alles für den goldenen Wagen ist da, passt zusammen und bleibt leicht', () => {
  assert.deepEqual([...LISTE.keys()].filter((n) => n.startsWith('luxus/')).sort(), ['brenner', 'glocke', 'haube', 'hobel', 'kiste', 'muehle', 'span', 'trueffel', 'wagen'].map((n) => 'luxus/' + n));
  assert.ok(LISTE.get('luxus/span').i / 3 <= 40, 'Späne liegen zu Dutzenden auf den Tellern');
  const teller = mass('teller'), haube = mass('luxus/haube'), wagen = mass('luxus/wagen'); assert.ok(haube[3] > teller[3] + 0.005 && haube[0] < teller[0] - 0.005, 'Die Haube reicht über den Tellerrand'); assert.ok(haube[4] < 0.45, 'und passt zwischen die beiden Platten des Wagens'); assert.ok(wagen[3] - wagen[0] < 1);
  const kb = ['.bin', '-farbe.webp', '-relief.webp', '-stoff.webp'].reduce((s, e) => { const d = readFileSync(join(W, 'web', 'luxus' + e)); return s + (e === '.bin' ? gzipSync(d) : d).length / 1024; }, 0); assert.ok(kb < 460, `${kb.toFixed(0)} KB über die Leitung`);
});

test('Dinge: Farbe, Normalen und Tangenten sind brauchbar', () => {
  for (const n of LISTE.keys()) {
    const g = ding(n).geometry, N = g.getAttribute('normal'), T = g.getAttribute('tangent'), U = g.getAttribute('uv'), I = g.index; assert.ok(N && T && U && I, n); let schief = 0;
    for (let i = 0; i < N.count; i++) { const l = Math.hypot(N.getX(i), N.getY(i), N.getZ(i)), t = Math.hypot(T.getX(i), T.getY(i), T.getZ(i)); if (Math.abs(l - 1) > 0.03 || Math.abs(t - 1) > 0.03 || Math.abs(Math.abs(T.getW(i)) - 1) > 0.02) schief++; assert.ok(U.getX(i) >= 0 && U.getX(i) <= 1 && U.getY(i) >= 0 && U.getY(i) <= 1, n); }
    assert.equal(schief, 0, `${n}: ${schief} Ecken mit krummer Richtung`); for (let i = 0; i < I.count; i++) assert.ok(I.getX(i) < N.count, n);
  }
  const rot = ding('kuebel', 0xff0000).geometry.getAttribute('color'), ohne = ding('kuebel').geometry.getAttribute('color'); let gefaerbt = 0; for (let i = 0; i < rot.count; i++) { assert.equal(ohne.getY(i), 1); if (rot.getY(i) < 0.1) gefaerbt++; }
  assert.ok(gefaerbt > 50 && gefaerbt < rot.count, 'Der Kübel nimmt die Farbe an, sein Rand nicht'); assert.equal(ding('kuebel').geometry, ding('kuebel').geometry, 'gleiche Angaben, gleiche Form');
});
