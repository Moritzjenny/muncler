// Räume und grosse Bilder packt ein eigener Thread aus (src/spiel/auspacker.js, gerufen über nebenan.js), damit im Spiel nichts stockt, während ein neuer Ort dazukommt.
// Hier: Stimmt das Format, kommt mit und ohne Thread dasselbe heraus, und gelangt ein Bild streifenweise ganz auf die Grafikkarte?
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MUSTER } from '../src/gemeinsam/bau.js';
import { bloecke, raumLesen } from '../src/spiel/raumdatei.js';
import { auspackerStarten, grossesBild, raumAuspacken } from '../src/spiel/nebenan.js';
import { Vorwaermer } from '../src/spiel/vorwaermen.js';

const WEB = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'web');
/** Eine kleine Raumdatei, geschrieben wie in raum/backen.mjs. ecken: { p, farbe (mit Muster), richtung (mit Sonne), uv, tangente, ton }, dreiecke: Nummern der Ecken */
function schreibe({ ecken, dreiecke, schein = null, moebel = [] }) {
  const l = [], u32 = (...z) => l.push(Buffer.from(new Uint32Array(z).buffer)), f32 = (...z) => l.push(Buffer.from(new Float32Array(z).buffer)), zick = (d) => (d << 1) ^ (d >> 31);
  const spur = (werte, weit) => { let alt = 0; const m = weit ? 65535 : 255, h = (m + 1) / 2, z = werte.map((w) => { const d = ((((w & m) - alt + h) & m) - h); alt = w & m; return zick(d) & m; }); l.push(Buffer.from(z.map((x) => x & 255))); if (weit) l.push(Buffer.from(z.map((x) => x >> 8))); };
  const spuren = (E, was, je, weit) => { for (let a = 0; a < je; a++) spur(E.map((e) => e[was][a]), weit); }, netz = (D) => { let neu = 0; const d = D.map((v) => { const x = neu - v; if (!x) neu++; return x; }); for (const s of [0, 8, 16]) l.push(Buffer.from(d.map((x) => (x >> s) & 255))); };
  u32(0x4d434e35, ecken.length, dreiecke.length, 65535); f32(-2, 0, -2, 4, 3, 4); netz(dreiecke); spuren(ecken, 'p', 3, true); spuren(ecken, 'farbe', 4); spuren(ecken, 'richtung', 4);
  if (!schein) u32(0); else { const t = Buffer.from(JSON.stringify(schein)); u32(t.length); l.push(t, Buffer.from(new Int16Array(schein.sonden.n.reduce((a, b) => a * b, 12)).fill(7).buffer), Buffer.alloc(schein.spiegel[0] * schein.spiegel[1] * 3, 99)); }
  u32(moebel.length); for (const m of moebel) { const n = Buffer.from(m.name); u32(n.length); l.push(n); u32(m.ecken.length, m.dreiecke.length); netz(m.dreiecke); spuren(m.ecken, 'p', 3, true); spuren(m.ecken, 'uv', 2, true); spuren(m.ecken, 'richtung', 4); spuren(m.ecken, 'tangente', 4); spuren(m.ecken, 'farbe', 3); spuren(m.ecken, 'ton', 3); }
  const b = Buffer.concat(l); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
const ecke = (p, muster = 0, sonne = 0) => ({ p, farbe: [200, 150, 90, muster], richtung: [0, 127, 0, sonne], uv: [p[0], 65535 - p[2]], tangente: [127, 0, 0, -127], ton: [10, 250, 128] });
const boden = (muster, sonne, y = 0) => [[0, y, 0], [0, y, 65535], [65535, y, 65535], [65535, y, 0]].map((p) => ecke(p, muster, sonne)), QUADRAT = [0, 1, 2, 0, 2, 3];
const SCHEIN = { sonden: { n: [2, 2, 2] }, spiegel: [4, 2], lampen: [], sonne: { zur: [0, 1, 0.001], fenster: [{ achse: 'z', bei: 5, von: -9, bis: 9, y: [-9999, 9999], felder: [1, 1] }] } };
const PROBE = () => schreibe({ ecken: [...boden(MUSTER.holzX, 127), ...boden(MUSTER.laub, 0, 40000), ...boden(MUSTER.keins, 0, 65535)], dreiecke: [...QUADRAT, ...QUADRAT.map((i) => i + 4), ...QUADRAT.map((i) => i + 8)], schein: SCHEIN, moebel: [{ name: 'moebel', ecken: boden(0, 0, 9000), dreiecke: QUADRAT }] }), MASSE = { x0: -2, z0: -2, x1: 2, z1: 2 };

test('Raumdatei: Gelesen wird, was geschrieben wurde, geordnet nach Muster und Sonne', () => {
  const r = raumLesen(PROBE(), { masse: MASSE }), n = r.netz; assert.deepEqual([r.ort, r.mass], [[-2, 0, -2], [4, 3, 4]]); assert.deepEqual([...n.pos.slice(3, 9)], [0, 0, 65535, 65535, 0, 65535]); assert.deepEqual([...n.richtung.slice(0, 4)], [0, 127, 0, 127]); assert.deepEqual([...n.farbe.slice(16, 20)], [200, 150, 90, MUSTER.laub]);
  assert.deepEqual(n.gruppen, [{ ab: 0, zahl: 6, muster: MUSTER.keins, sonne: false }, { ab: 6, zahl: 6, muster: MUSTER.laub, sonne: false }, { ab: 12, zahl: 6, muster: MUSTER.holzX, sonne: true }]); assert.deepEqual([...n.ind], [...QUADRAT.map((i) => i + 8), ...QUADRAT.map((i) => i + 4), ...QUADRAT]);
  assert.equal(r.schein.sonden.werte.length, 96); assert.equal(r.schein.sonden.werte[95], 7); assert.deepEqual([...r.rundum.d.slice(0, 4)], [99, 99, 99, 255]);
  const [m] = r.moebel; assert.equal(m.name, 'moebel'); assert.deepEqual([...m.uv.slice(2, 6)], [0, 0, 65535, 0]); assert.deepEqual([...m.tangente.slice(4, 8)], [127, 0, 0, -127]); assert.deepEqual([...m.ton.slice(0, 4)], [10, 250, 128, 0]); assert.deepEqual([...m.farbe.slice(0, 4)], [200, 150, 90, 0]);
  assert.ok(r.laub.ort.length > 30 && r.laub.ort.length === r.laub.ax.length && r.laub.farbe.length / 4 === r.laub.feld.length / 2, 'auf dem Laub wachsen Blätter'); assert.throws(() => raumLesen(new ArrayBuffer(64)), /backen/);
});
test('Raumdatei: Was nur die Ich-Sicht sieht, erfährt vom Raum selbst, wo die Sonne steht', () => {
  const d = schreibe({ ecken: boden(MUSTER.holzX, 127), dreiecke: QUADRAT }), sonne = (licht) => raumLesen(d.slice(0), { licht }).netz.gruppen.map((g) => g.sonne);
  assert.deepEqual(sonne({ sonne: SCHEIN.sonne }), [true]); assert.deepEqual(sonne({ sonne: undefined }), [false], 'ein Raum ohne Sonne'); assert.deepEqual(sonne(null), [true], 'unbekannt: lieber mit');
});
test('Raumdatei: In jeder gebackenen Datei passt alles zusammen', () => {
  for (const f of existsSync(WEB) ? readdirSync(WEB).filter((x) => /^raum-.*\.bin$/.test(x)) : []) {
    const b = readFileSync(join(WEB, f)), r = raumLesen(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), { masse: MASSE, licht: {} });
    for (const n of [r.netz, ...r.moebel]) { const zahl = n.pos.length / 3; assert.ok(n.ind.every((i) => i < zahl), `${f}: eine Ecke gibt es nicht`); assert.equal(n.gruppen.reduce((s, g) => { assert.equal(g.ab, s, f); return s + g.zahl; }, 0), n.ind.length, f); assert.equal(n.farbe.length, zahl * 4); if (n.uv) assert.equal(n.uv.length, zahl * 2, f); }
    assert.equal(!!r.schein, !/-ich\.bin$/.test(f), `${f}: Lichtdaten stehen nur in der Hauptdatei`);
  }
});
test('Auspacken: gleiches Ergebnis ohne Thread, mit Thread und wenn er mittendrin ausfällt', async () => {
  const wie = { masse: MASSE, licht: null, schrift: false }, soll = raumLesen(PROBE(), wie), gleich = (ist, was) => assert.deepEqual(ist, soll, was), da = []; gleich(await raumAuspacken(PROBE(), wie), 'ohne Thread'); const { warn } = console; console.warn = () => {};
  globalThis.Worker = class { constructor(adresse) { this.adresse = adresse; this.post = []; da.push(this); } postMessage(m) { this.post.push(structuredClone(m)); } terminate() { this.aus = true; } };
  const antworte = (t, m = t.post.shift()) => { const gut = m.raum ? raumLesen(m.puffer, m.raum) : { breite: 2048, hoehe: 1536, daten: new Uint8Array(2048 * 1536 * 4).fill(m.halb ? 1 : 2) }; assert.ok(bloecke(gut).length > 0); t.onmessage({ data: { nr: m.nr, gut } }); };
  try {
    auspackerStarten('/auspacker.js', 2); assert.deepEqual(da.map((t) => t.adresse), ['/auspacker.js', '/auspacker.js']); const a = raumAuspacken(PROBE(), wie), b = raumAuspacken(PROBE(), wie); assert.deepEqual(da.map((t) => t.post.length), [1, 1], 'Jeder bekommt eines'); antworte(da[1]); antworte(da[0]); gleich(await a, 'mit Thread'); gleich(await b, 'mit Thread');
    // Ein Bild kommt roh an und gelangt in Streifen auf die Grafikkarte
    const c = grossesBild(new ArrayBuffer(8), { bunt: true, rundum: true }); antworte(da.find((t) => t.post.length)); const t = await c, bild = t.image; assert.ok(t.isDataTexture && t.generateMipmaps && !t.flipY && t.version === 1 && t.colorSpace === 'srgb'); assert.equal(bild.data.length, 2048 * 1536 * 4);
    const eigen = new Map(), befehle = [], gl = new Proxy({}, { get: (_, n) => (/^[A-Z]/.test(n) ? n : (...w) => { befehle.push([n, ...w]); return {}; }) }), r = { getContext: () => gl, properties: { get: (x) => eigen.get(x) || (eigen.set(x, {}), eigen.get(x)) }, state: { bindTexture() {}, pixelStorei() {} }, initTexture: (x) => { befehle.push(['platz', x.source.dataReady]); Object.assign(r.properties.get(x), { __webglTexture: {}, __version: x.version }); } };
    const V = new Vorwaermer(r), los = V.hochladen(t); V.eilig = false; let runden = 1; while (los() === 'mehr') runden++; const S = befehle.filter((x) => x[0] === 'texSubImage2D'); assert.equal(runden, S.length); assert.deepEqual(befehle[0], ['platz', false], 'zuerst nur der Platz'); assert.equal(t.source.dataReady, true);
    let y = 0; for (const [, , , , ab, b_, h, , , d, o] of S) { assert.equal(ab, y); assert.equal(o, y * b_ * 4); assert.ok(b_ * h * 4 <= 4 << 20, 'höchstens vier Megabyte am Stück'); assert.equal(d, bild.data); y += h; } assert.equal(y, 1536, 'jede Zeile genau einmal'); assert.equal(befehle.at(-1)[0], 'generateMipmap'); assert.equal(t.image.data, null, 'danach braucht der Browser es nicht mehr'); assert.equal(V.hochladen(t)(), undefined, 'ein zweites Mal ist nichts zu tun');
    V.nachladen(); antworte(da.find((x) => x.post.length)); await new Promise((f) => setTimeout(f)); assert.equal(t.image.data.length, bild.data.length, 'Nach einem Aussetzer der Grafikkarte kommt es noch einmal'); assert.equal(t.version, 2);
    const e = raumAuspacken(PROBE(), wie); da[0].onerror(new Error('Probe')); gleich(await e, 'fällt mittendrin aus'); assert.ok(da.every((x) => x.aus)); gleich(await raumAuspacken(PROBE(), wie), 'danach'); assert.ok(da.every((x) => !x.post.length || x.aus), 'der tote Thread wird nicht mehr gefragt');
    auspackerStarten('/auspacker.js', 1); const f = raumAuspacken(PROBE(), wie); da.at(-1).onmessage({ data: { nr: da.at(-1).post[0].nr, fehler: 'Probe' } }); gleich(await f, 'meldet einen Fehler');
  } finally { delete globalThis.Worker; console.warn = warn; }
});
