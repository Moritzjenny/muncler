// Oberflächen für Wände, Böden und Decken: Maserung, Adern, Putz und Fäden als Bilder, die sich nahtlos wiederholen. Gerechnet werden sie in modelle/flaechen/flaechen.py.
// Wo Fugen und Bretter liegen, rechnet weiterhin die Grafikkarte (raum.js): So bleiben sie in jeder Nähe scharf, und kein Brett sieht aus wie das andere.
// Ein Raum holt nur, was er braucht. Bis ein Bild da ist, gilt ein einzelner neutraler Bildpunkt: Dann ist die Fläche glatt, aber richtig gefärbt.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Texture } from 'three';

/** Je Oberfläche: Farbe (wie viel heller oder dunkler als die Farbe des Raums) und Relief (Rot, Grün: Steigung; Blau: Rauheit). Die Adressen stehen ausgeschrieben da, weil scripts/bau.mjs beim Packen ihren Fingerabdruck einsetzt */
const DATEIEN = {
  holz: ['/flaeche-holz-farbe.webp', '/flaeche-holz-relief.webp'],
  kiefer: ['/flaeche-kiefer-farbe.webp', '/flaeche-kiefer-relief.webp'],
  marmor: ['/flaeche-marmor-farbe.webp', '/flaeche-marmor-relief.webp'],
  putz: ['/flaeche-putz-farbe.webp', '/flaeche-putz-relief.webp'],
  leinen: ['/flaeche-leinen-farbe.webp', '/flaeche-leinen-relief.webp'],
  teppich: ['/flaeche-teppich-farbe.webp', '/flaeche-teppich-relief.webp'],
  leder: ['/flaeche-leder-farbe.webp', '/flaeche-leder-relief.webp'],
  kacheln: ['/flaeche-kacheln-farbe.webp', '/flaeche-kacheln-relief.webp'],
  backstein: ['/flaeche-backstein-farbe.webp', '/flaeche-backstein-relief.webp'],
  pflaster: ['/flaeche-pflaster-farbe.webp', '/flaeche-pflaster-relief.webp'],
  beton: ['/flaeche-beton-farbe.webp', '/flaeche-beton-relief.webp'],
};
/** So viele Meter ist ein Bild breit und hoch, und so steil ist sein Relief höchstens. Dieselben Zahlen stehen in flaechen.py (test/flaechen.test.mjs vergleicht sie) */
export const MASSE = { holz: [2.4, 0.8, 0.4], kiefer: [2.4, 0.8, 0.4], marmor: [2.0, 2.0, 0.1], putz: [2.0, 2.0, 0.3], leinen: [0.4, 0.4, 0.6], teppich: [0.6, 0.6, 0.9], leder: [0.4, 0.4, 0.6], kacheln: [0.94, 0.94, 0.6], backstein: [1.04, 0.656, 1.0], pflaster: [1.16, 1.0, 1.2], beton: [2.2, 2.2, 0.4] };
/** Welches Muster (MUSTER in bau.js) aus welcher Oberfläche ist */
const WO = { 1: 'kacheln', 2: 'holz', 3: 'holz', 4: 'marmor', 5: 'teppich', 6: 'leinen', 7: 'holz', 8: 'holz', 9: 'kiefer', 10: 'kiefer', 11: 'kiefer', 18: 'putz', 19: 'backstein', 20: 'pflaster', 21: 'beton', 22: 'leder', 26: 'holz', 27: 'holz', 28: 'holz', 29: 'marmor', 30: 'holz' };
export const flaecheVon = (muster) => WO[muster] || null;

const neutral = (r, g, b) => { const t = new DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true; return t; }, GLATT = neutral(128, 128, 128), EBEN = neutral(128, 128, 150);
const bilder = Object.fromEntries(Object.keys(DATEIEN).map((n) => [n, { flaecheFarbe: { value: GLATT }, flaecheRelief: { value: EBEN } }])), geholt = {};
/** Die zwei Bilder einer Oberfläche als Uniforms für den Werkstoff eines Raums. Sie füllen sich, sobald sie geladen sind */
export const flaecheBilder = (name) => bilder[name];

async function bild(puffer, halb) {
  const blob = new Blob([puffer], { type: 'image/webp' }), wie = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let b;
  if (globalThis.createImageBitmap) { b = await createImageBitmap(blob, wie); if (halb) try { const k = await createImageBitmap(b, { resizeWidth: b.width >> 1, resizeHeight: b.height >> 1, resizeQuality: 'high', ...wie }); b.close(); b = k; } catch { /* kann der Browser das nicht, bleibt es gross */ } }
  else { b = new Image(); const u = URL.createObjectURL(blob); try { await new Promise((gut, schlecht) => { b.onload = gut; b.onerror = schlecht; b.src = u; }); } finally { URL.revokeObjectURL(u); } }
  const t = new Texture(b); t.flipY = false; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = halb ? 4 : 8; t.needsUpdate = true; return t;
}
/** Holt eine Oberfläche, jede nur einmal. hole(adresse) liefert die Daten. Geht etwas schief, bleibt die Fläche glatt: Spielen kann man trotzdem */
export const ladeFlaeche = (name, hole, halb = false) => (geholt[name] ||= Promise.all(DATEIEN[name].map((a) => hole(a).then((p) => bild(p, halb)))).then(([f, r]) => { bilder[name].flaecheFarbe.value = f; bilder[name].flaecheRelief.value = r; }).catch((e) => { delete geholt[name]; console.warn(`Oberfläche ${name}:`, e.message); }));
