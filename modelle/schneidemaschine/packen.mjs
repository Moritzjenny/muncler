// Schneidemaschine: modelliert mit Sculta (https://www.npmjs.com/package/sculta-3d, nur ein Werkzeug, im Spiel steckt nichts davon).
//   npx --package=sculta-3d@0.4.7 sculta eval --strict --scene --out $TMPDIR/koerper.glb modelle/schneidemaschine/koerper.sculta     (dasselbe mit klinge)
//   node modelle/schneidemaschine/packen.mjs $TMPDIR      schreibt src/spiel/edel/schneider-modell.js
// Macht aus den Sculta-Modellen ein winziges Paket: versteckte Flächen weg, Normalen nach Flächengrösse gewichtet, Texturkoordinaten, gerundete Zahlen.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const S = process.argv[2] + '/', PI = Math.PI;
function lies(datei) {
  const b = readFileSync(S + datei), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl).toString()), bin = b.subarray(20 + jl + 8), teile = {};
  const zugriff = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * n * T.BYTES_PER_ELEMENT)); };
  for (const n of j.nodes) if (n.mesh !== undefined) { if (n.matrix || n.rotation || n.scale || n.translation) console.log('Achtung, Lage am Knoten', n.name, n); for (const p of j.meshes[n.mesh].primitives) { const o = zugriff(p.attributes.POSITION), x = p.indices === undefined ? [...o.keys()].slice(0, o.length / 3) : zugriff(p.indices), t = (teile[n.name] ||= []); for (let i = 0; i < x.length; i += 3) t.push([0, 1, 2].map((e) => [...o.slice(x[i + e] * 3, x[i + e] * 3 + 3)])); } }
  return teile;
}
const nrm = ([p, q, r]) => { const u = q.map((x, i) => x - p[i]), v = r.map((x, i) => x - p[i]); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
const L = (v) => Math.hypot(...v), mitte = (t) => [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3);
// Plätze in der Textur: [u0, v0, u1, v1], v von oben. Dieselbe Tabelle steht in src/spiel/edel/schneider.js
export const PLATZ = { blatt: [0, 0, 0.5, 0.5], tisch: [0.5, 0, 1, 0.324], knopf: [0.5, 0.33, 0.62, 0.45], raendel: [0.63, 0.33, 1, 0.38], gummi: [0.63, 0.39, 0.7, 0.45], stahl: [0.71, 0.39, 1, 0.45], seite: [0, 0.505, 1, 0.58], motor: [0.5, 0.59, 1, 0.84], lack: [0, 0.59, 0.49, 0.835], schutz: [0, 0.85, 1, 0.93] };
const M = [-0.157, 0.195, -0.03];          // Achse von Motor und Klinge (Spielkoordinaten)
const w = (x) => Math.max(0, Math.min(1, x)), winkel = (p) => Math.abs(Math.atan2(p[2] - M[2], p[1] - M[1])) / PI;   // 0 oben, 1 unten, gespiegelt: keine Naht
const uvs = {
  sockel: (p, n) => n[1] > 0.95 ? ['lack', w(p[0] / 0.6 + 0.5), w(p[2] / 0.3 + 0.5)] : ['seite', Math.abs(n[2]) >= Math.abs(n[0]) - 0.02 ? (n[2] > 0 ? w(p[0] / 0.6 + 0.5) : 0.02 + 0.25 * w(p[0] / 0.6 + 0.5)) : 0.02 + 0.25 * w(p[2] / 0.3 + 0.5), w(1 - (p[1] - 0.004) / 0.041)],
  fuss: (p, n) => ['lack', w((Math.abs(n[0]) > Math.abs(n[2]) ? p[2] : p[0]) / 0.6 + 0.5), w(p[1] / 0.3)],
  motor: (p) => ['motor', winkel(p), w(-(p[0] - M[0]) / 0.142)],
  schutz: (p) => ['schutz', winkel(p), w(Math.hypot(p[1] - M[1], p[2] - M[2]) / 0.164)],
  tisch: (p, n) => ['tisch', w((p[0] + 0.125) / 0.417), w(p[2] / 0.27 + 0.5)],
  knopf: (p, n) => n[2] > 0.6 ? ['knopf', w((p[0] + 0.223) / 0.052 + 0.5), w(0.5 - (p[1] - 0.105) / 0.052)] : ['raendel', Math.abs(Math.atan2(p[0] + 0.223, p[1] - 0.105)) / PI, w((0.063 - p[2]) / 0.026)],
  fuesse: (p) => ['gummi', 0.5, 0.5],
  blatt: (p) => ['blatt', w(p[0] / 0.302 + 0.5), w(p[2] / 0.302 + 0.5)], nabe: (p) => ['blatt', w(p[0] / 0.302 + 0.5), w(p[2] / 0.302 + 0.5)],
};
// Was man nie sieht: Unterseiten, Flächen, die in einem anderen Teil stecken
const weg = { sockel: (n) => n[1] < -0.9, tisch: (n) => n[1] < -0.9, fuesse: (n) => Math.abs(n[1]) > 0.9, fuss: (n) => Math.abs(n[1]) > 0.9, motor: (n) => n[0] > 0.9, knopf: (n) => n[2] < -0.9, nabe: (n) => n[1] < -0.9, blatt: (n) => n[1] < -0.5, schutz: (n, m) => n[0] > 0.9 && Math.hypot(m[1] - M[1], m[2] - M[2]) < 0.12 && false };
const WINKEL = { sockel: 62, tisch: 62, fuss: 60, motor: 50, schutz: 40, knopf: 40, blatt: 25, nabe: 40, fuesse: 10 };
function packe(datei, stelle = 6e4) {
  const teile = lies(datei), P = [], N = [], U = [], I = [], zahl = {};
  for (const [name, roh] of Object.entries(teile)) {
    let t = roh.map((d) => { const n = nrm(d), l = L(n); return { d, n: n.map((x) => x / (l || 1)), l }; }).filter((x) => x.l > 1e-10);
    t = t.filter((x) => !(weg[name] && weg[name](x.n, mitte(x.d)))); zahl[name] = t.length;
    const id = (p) => p.map((x) => Math.round(x * 2e4)).join(), an = new Map(), cos = Math.cos((WINKEL[name] * PI) / 180); for (const x of t) for (const p of x.d) { const k = id(p); an.has(k) ? an.get(k).push(x) : an.set(k, [x]); }
    const da = new Map();
    for (const x of t) for (const p of x.d) {
      const n = [0, 0, 0]; for (const a of an.get(id(p))) if (a.n[0] * x.n[0] + a.n[1] * x.n[1] + a.n[2] * x.n[2] > cos) for (let i = 0; i < 3; i++) n[i] += a.n[i] * a.l; const l = L(n), m = n.map((q) => q / l);
      const [platz, u, v] = uvs[name](p, x.n), Q = PLATZ[platz], uv = [Q[0] + (Q[2] - Q[0]) * u, Q[1] + (Q[3] - Q[1]) * v], key = id(p) + '/' + m.map((q) => q.toFixed(2)) + '/' + uv.map((q) => q.toFixed(4)); let i = da.get(key);
      if (i === undefined) { i = P.length / 3; da.set(key, i); P.push(...p.map((q) => Math.round(q * stelle))); N.push(...m.map((q) => Math.round(q * 127))); U.push(...uv.map((q) => Math.round(q * 65535))); } I.push(i);
    }
  }
  return { P, N, U, I, zahl, ecken: P.length / 3, dreiecke: I.length / 3 };
}
const A = packe('koerper.glb'), B = packe('klinge.glb'), kopf = new Uint16Array([A.ecken, A.I.length, B.ecken, B.I.length]), stk = [kopf];
for (const X of [A, B]) stk.push(new Int16Array(X.P), new Uint16Array(X.U), new Uint16Array(X.I), new Int8Array(X.N)); const buf = Buffer.concat(stk.map((s) => { const b = Buffer.from(s.buffer, s.byteOffset, s.byteLength); return b.length % 2 ? Buffer.concat([b, Buffer.alloc(1)]) : b; }));
writeFileSync(new URL('../../src/spiel/edel/schneider-modell.js', import.meta.url), `// Schneidemaschine, mit Sculta modelliert und verpackt: modelle/schneidemaschine/packen.mjs\nexport const DATEN = '${buf.toString('base64')}';\n`);
console.log(A.zahl, B.zahl, 'Dreiecke', A.dreiecke + B.dreiecke, 'Ecken', A.ecken + B.ecken, 'Bytes', buf.length, 'gzip', gzipSync(buf).length);
