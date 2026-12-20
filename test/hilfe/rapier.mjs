// Dieselbe Physik wie im Browser, für die Prüfungen in Node geladen (dort gibt es kein fetch auf die wasm-Datei neben dem Skript).
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as physik from '../../src/spiel/physik.js';

export async function ladeRapier() {
  const hier = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), ort = mkdtempSync(join(tmpdir(), 'mc-physik-')), datei = join(ort, 'rapier.mjs');
  const text = `import * as glue from '@dimforge/rapier3d/rapier_wasm3d_bg.js'; import { readFileSync } from 'node:fs'; export * from '@dimforge/rapier3d/exports.js';
    export const bereit = (async () => { const m = await WebAssembly.instantiate(readFileSync(${JSON.stringify(join(hier, 'node_modules/@dimforge/rapier3d/rapier_wasm3d_bg.wasm'))}), { './rapier_wasm3d_bg.js': glue }); glue.__wbg_set_wasm(m.instance.exports); m.instance.exports.__wbindgen_start?.(); })();`;
  const wasm = { name: 'wasm', setup(b) { b.onResolve({ filter: /rapier_wasm3d$/ }, (a) => ({ path: resolve(a.resolveDir, 'rapier_wasm3d_bg.js') })); } };
  await build({ stdin: { contents: text, resolveDir: hier }, bundle: true, format: 'esm', platform: 'node', outfile: datei, plugins: [wasm], logLevel: 'error' });
  await physik.ladePhysik(pathToFileURL(datei).href); rmSync(ort, { recursive: true, force: true }); return physik;
}
