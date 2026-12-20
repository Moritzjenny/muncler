// Eigener kleiner Lader: die Physik-Datei (wasm) kommt als eigene Datei und kann so gepackt übertragen werden.
import * as glue from '@dimforge/rapier3d/rapier_wasm3d_bg.js';
import adresse from '@dimforge/rapier3d/rapier_wasm3d_bg.wasm';
export * from '@dimforge/rapier3d/exports.js';
const quelle = new URL(adresse, import.meta.url);
export const bereit = (async () => {
  const antwort = await fetch(quelle), ein = { './rapier_wasm3d_bg.js': glue };
  let m; try { m = await WebAssembly.instantiateStreaming(antwort.clone(), ein); } catch { m = await WebAssembly.instantiate(await antwort.arrayBuffer(), ein); }
  glue.__wbg_set_wasm(m.instance.exports); m.instance.exports.__wbindgen_start?.();
})();
