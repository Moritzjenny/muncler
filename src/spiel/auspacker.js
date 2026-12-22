// Ein eigener Thread zum Auspacken: grosse Bilder, die gebackenen Räume und die gerechneten Bilder der Schneidemaschine. Im Hauptthread stand dafür das Bild still, bei jedem Ort, der nebenbei geladen wird.
// Gerufen wird er über nebenan.js; davon gibt es je nach Rechner ein bis drei Stück.
import { bloecke, raumLesen } from './raumdatei.js';
import { schneiderbilder } from './edel/schneider-bild.js';

const WIE = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
let blatt = null;
/** Liest dieser Browser gemalte Bildpunkte richtig zurück? Manche verfälschen sie absichtlich, damit man niemanden daran wiedererkennt. Dann packt der Hauptthread die Bilder aus */
function ehrlich() { const c = new OffscreenCanvas(8, 8), x = c.getContext('2d', { willReadFrequently: true, alpha: false }), soll = []; for (let i = 0; i < 64; i++) { const f = [(i * 37) & 255, (i * 91) & 255, (i * 151) & 255]; soll.push(...f, 255); x.fillStyle = `rgb(${f})`; x.fillRect(i & 7, i >> 3, 1, 1); } return x.getImageData(0, 0, 8, 8).data.every((w, i) => Math.abs(w - soll[i]) < 3); }
/** Ein WebP ohne durchsichtige Stellen als rohe Bildpunkte (RGBA). halb: in halber Grösse */
async function bild(puffer, halb) {
  if (!blatt) { if (typeof OffscreenCanvas === 'undefined' || !ehrlich()) throw new Error('Bilder lesen geht hier nicht'); blatt = new OffscreenCanvas(1, 1); }
  let b = await createImageBitmap(new Blob([puffer], { type: 'image/webp' }), WIE); if (halb) try { const k = await createImageBitmap(b, { resizeWidth: b.width >> 1, resizeHeight: b.height >> 1, resizeQuality: 'high', ...WIE }); b.close(); b = k; } catch { /* kann der Browser das nicht, bleibt es gross */ }
  const { width: breite, height: hoehe } = b; blatt.width = breite; blatt.height = hoehe; const x = blatt.getContext('2d', { willReadFrequently: true, alpha: false }); x.drawImage(b, 0, 0); b.close(); const d = x.getImageData(0, 0, breite, hoehe).data; return { breite, hoehe, daten: new Uint8Array(d.buffer) };
}

self.onmessage = async ({ data: m }) => { try { const gut = m.raum ? raumLesen(m.puffer, m.raum) : m.schneider ? schneiderbilder(m.schneider) : await bild(m.puffer, m.halb); self.postMessage({ nr: m.nr, gut }, bloecke(gut)); } catch (e) { self.postMessage({ nr: m.nr, fehler: String(e?.message || e) }); } };
