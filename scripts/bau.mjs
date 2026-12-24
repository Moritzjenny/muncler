// Packt alles fürs Veröffentlichen nach build/web (Webseite) und build/server (Spielserver).
//   node scripts/bau.mjs          alles, klein gerechnet
//   node scripts/bau.mjs --schnell  ohne Verkleinern, für die Entwicklung
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '..'), AUS = join(W, 'build/web');

// Rapier lädt seine wasm-Datei normalerweise selber. Wir laden sie lieber als eigene Datei im Hintergrund.
const rapier = { name: 'rapier', setup(b) { b.onResolve({ filter: /rapier_wasm3d$/ }, (a) => ({ path: resolve(a.resolveDir, 'rapier_wasm3d_bg.js') })); } };

export async function baueWeb({ schnell = false } = {}) {
  rmSync(AUS, { recursive: true, force: true }); mkdirSync(AUS, { recursive: true });
  // Die gebackenen Räume aller Orte: Welche es braucht, steht ausgeschrieben in src/spiel/haupt.js (RAEUME)
  const raeume = [...readFileSync(join(W, 'src/spiel/haupt.js'), 'utf8').matchAll(/'\/(raum-[a-z-]+\.bin)'/g)].map((m) => m[1]); if (raeume.length < 4) throw new Error('In haupt.js stehen keine Raumdateien mehr.');
  for (const r of raeume) if (!existsSync(join(W, 'web', r))) throw new Error(`web/${r} fehlt: zuerst «npm run raum» ausführen (Licht backen).`);
  // Die in Blender gebauten Dinge: Formen und Bilder je Sammlung, aufgezählt in src/spiel/edel/dinge.js. Sie liegen fertig im Repo (modelle/blender rechnet sie)
  const dinge = [...readFileSync(join(W, 'src/spiel/edel/dinge.js'), 'utf8').matchAll(/'\/([a-z-]+\.(?:bin|webp))'/g)].map((m) => m[1]); if (dinge.length < 4) throw new Error('In edel/dinge.js stehen keine Dateien mehr.');
  for (const d of dinge) if (!existsSync(join(W, 'web', d))) throw new Error(`web/${d} fehlt: siehe modelle/blender/backen.py.`);
  // Die Oberflächen für Wände und Böden (modelle/flaechen rechnet sie), aufgezählt in src/spiel/flaechen.js
  const flaechen = [...readFileSync(join(W, 'src/spiel/flaechen.js'), 'utf8').matchAll(/'\/(flaeche-[a-z-]+\.webp)'/g)].map((m) => m[1]); if (flaechen.length < 4) throw new Error('In flaechen.js stehen keine Dateien mehr.');
  for (const f of flaechen) if (!existsSync(join(W, 'web', f))) throw new Error(`web/${f} fehlt: siehe modelle/flaechen/flaechen.py.`);
  // Die Fotos der Speisekarte (teils aus den Konzeptbildern geschnitten, teils in Blender gebaut), aufgezählt in src/spiel/gerichtefoto.js
  const fotos = [...readFileSync(join(W, 'src/spiel/gerichtefoto.js'), 'utf8').matchAll(/'\/(gerichte\/[a-z0-9_]+\.webp)'/g)].map((m) => m[1]); if (fotos.length < 4) throw new Error('In gerichtefoto.js stehen keine Fotos mehr.');
  const ohne = fotos.filter((f) => !existsSync(join(W, 'web', f))); if (ohne.length) { if (!schnell) throw new Error(`${ohne.map((f) => 'web/' + f).join(', ')} fehlt: siehe modelle/blender/gerichte.py.`); console.warn(`Es fehlen noch ${ohne.length} Fotos der Speisekarte: ${ohne.join(', ')}`); }
  const e = await build({ entryPoints: { spiel: join(W, 'src/spiel/haupt.js'), physik: join(W, 'src/spiel/rapier-laden.js'), setzer: join(W, 'src/spiel/setzer.js'), auspacker: join(W, 'src/spiel/auspacker.js') }, outdir: AUS, bundle: true, format: 'esm', target: 'es2021', minify: !schnell, sourcemap: schnell ? 'inline' : false, loader: { '.wasm': 'file' }, assetNames: '[name]-[hash]', plugins: [rapier], metafile: true, logLevel: 'warning', legalComments: 'none' }); if (e.warnings.length) throw new Error('Der Bau warnt, siehe oben: So geht das nicht hoch.');      // ein doppelter Schlüssel zum Beispiel (nach dem Zusammenführen zweier Zweige): Der hintere gewinnt, und was vorne stand, fehlt im Spiel
  // Dateien bekommen ihren Fingerabdruck in den Namen, dann darf der Browser sie für immer behalten
  const namen = {}, merken = (alt) => { const d = readFileSync(join(AUS, alt)), h = createHash('sha256').update(d).digest('hex').slice(0, 10), neu = alt.replace(/(\.[a-z0-9]+)$/, `-${h}$1`); writeFileSync(join(AUS, neu), d); rmSync(join(AUS, alt)); namen[alt] = neu; };
  for (const f of readdirSync(join(W, 'web'))) if (f !== 'index.html') cpSync(join(W, 'web', f), join(AUS, f), { recursive: true });
  for (const f of [...raeume, ...dinge, ...flaechen, ...fotos, 'physik.js', 'setzer.js', 'auspacker.js', 'spiel.css', 'titel.webp', 'laub.webp', 'postkarten.webp'].filter((f) => existsSync(join(AUS, f)))) merken(f);
  let js = readFileSync(join(AUS, 'spiel.js'), 'utf8'); for (const [a, n] of Object.entries(namen)) js = js.replaceAll(`/${a}`, `/${n}`); writeFileSync(join(AUS, 'spiel.js'), js); merken('spiel.js');
  let html = readFileSync(join(W, 'web/index.html'), 'utf8'); for (const [a, n] of Object.entries(namen)) html = html.replaceAll(a, n); writeFileSync(join(AUS, 'index.html'), html);
  return e;
}
export async function baueServer() {
  mkdirSync(join(W, 'build/server'), { recursive: true });
  await build({ entryPoints: [join(W, 'server/server.mjs')], outfile: join(W, 'build/server/muncler-server.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node22', logLevel: 'warning', external: ['bufferutil', 'utf-8-validate'], banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const schnell = process.argv.includes('--schnell'); await Promise.all([baueWeb({ schnell }), existsSync(join(W, 'server/server.mjs')) ? baueServer() : null]);
  let summe = 0; const zeige = (d, p = '') => { for (const f of readdirSync(d)) { const x = join(d, f); if (statSync(x).isDirectory()) zeige(x, p + f + '/'); else { const n = /\.(webp|woff2|png)$/.test(f) ? statSync(x).size : gzipSync(readFileSync(x)).length; summe += n; console.log(`${(n / 1024).toFixed(0).padStart(6)} KB  ${p}${f}`); } } }; zeige(AUS);
  console.log(`${(summe / 1024).toFixed(0).padStart(6)} KB  zusammen, so wie es übertragen wird`);
}
