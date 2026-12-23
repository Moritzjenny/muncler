// Damit im Spiel nichts stockt, muss die Grafikkarte jede Art von Werkstoff schon im Menü kennenlernen (src/spiel/vorwaermen.js). Was in den Räumen und auf der Bühne steht, findet
// der Vorwaermer selbst. Was erst später auftaucht (Minispiele, Hände, lose Dinge), braucht ein Muster in vorrat(). Hier wird im Quelltext nachgesehen, ob eines fehlt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const klammer = (text, i) => { let j = i, tief = 1; while (tief && j < text.length) { const c = text[j++]; if ('([{'.includes(c)) tief++; else if (')]}'.includes(c)) tief--; } return text.slice(i, j - 1); };
const teile = (a) => { const l = ['']; let tief = 0; for (const c of a) { if ('([{'.includes(c)) tief++; else if (')]}'.includes(c)) tief--; if (c === ',' && !tief) l.push(''); else l[l.length - 1] += c; } return l.map((x) => x.trim()); };
const W = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'src/spiel'), alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : p.endsWith('.js') ? [p] : []; });
/** Alle Werkstoffe, die in einem Quelltext vorkommen, in einer Form, die nur nennt, was ein eigenes Programm braucht */
function arten(text) {
  const l = []; for (const m of text.matchAll(/new (Mesh\w+Material|ShaderMaterial|PointsMaterial|SpriteMaterial)\(/g)) {
    const a = klammer(text, m.index + m[0].length), seite = { 1: 'BackSide', 2: 'DoubleSide', 0: null, FrontSide: null }, s = a.match(/\bside: (\w+)/)?.[1];
    l.push([m[1], ...['transparent', 'flatShading', 'vertexColors'].filter((k) => new RegExp(`\\b${k}: true`).test(a)), /\bmap[:,]/.test(a) && 'map', /\balphaTest\b/.test(a) && 'alphaTest', s && (s in seite ? seite[s] : s)].filter(Boolean).join(' '));
  } return l;
}
// Diese Dateien bauen, was von Anfang an in der Szene, in den Räumen oder auf der Bühne eines Orts steht (oder, wie stoffe.js, essen.js und flammen.js, direkt in vorrat() vorkommt)
/** Dasselbe für alles, was als «viele gleiche auf einmal» gezeichnet wird (InstancedMesh): Welcher Werkstoff steckt darin? */
function viele(text) {
  const l = []; for (const m of text.matchAll(/new InstancedMesh\(/g)) { const s = teile(klammer(text, m.index + m[0].length))[1] || ''; l.push(...(s.startsWith('new ') ? arten(s) : s === 'ESSEN' ? ['ESSEN'] : arten(text.match(new RegExp(`\\b${s} = (new Mesh\\w+Material\\(.*)`))?.[1].split(';')[0] || '').slice(0, 1).concat(text.includes(`${s} = `) ? [] : [`unbekannt: ${s}`]))); } return l;
}
const VON_SELBST = ['raum.js', 'laub.js', 'dunst.js', 'teilchen.js', 'figuren.js', 'welt.js', 'stoffe.js', 'essen.js', 'flammen.js', 'vorwaermen.js', 'edel/dinge.js', 'edel/schneider.js', 'edel/umgebung.js'];

test('Vorwärmen: Jede Art von Werkstoff, die erst im Spiel auftaucht, hat ein Muster im Vorrat', () => {
  const da = new Set(arten(readFileSync(join(W, 'vorwaermen.js'), 'utf8'))), fehlt = new Set(); assert.ok(da.size >= 10, 'Der Vorrat ist leer?');
  for (const f of alle(W)) { const n = f.slice(W.length + 1).replaceAll('\\', '/'); if (VON_SELBST.includes(n)) continue; for (const a of arten(readFileSync(f, 'utf8'))) if (!da.has(a)) fehlt.add(`${a} (${n})`); }
  const vorrat = readFileSync(join(W, 'vorwaermen.js'), 'utf8').match(/for \(const \[s, bunt\] of \[(.*)\]\) \{/)[1], viel = new Set([...arten(vorrat), ...(vorrat.includes('[ESSEN]') ? ['ESSEN'] : [])]); assert.ok(viel.size >= 4, [...viel].join());
  for (const f of alle(W)) { const n = f.slice(W.length + 1).replaceAll('\\', '/'); if (VON_SELBST.includes(n)) continue; for (const a of viele(readFileSync(f, 'utf8'))) if (!viel.has(a)) fehlt.add(`viele auf einmal: ${a} (${n})`); }
  assert.deepEqual([...fehlt], [], 'Fehlt in vorrat() in src/spiel/vorwaermen.js: Beim ersten Auftauchen stünde das Bild still');
});
