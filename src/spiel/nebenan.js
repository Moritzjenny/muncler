// Schickt schwere Pakete zum Auspacken in eigene Threads (auspacker.js): grosse Bilder, die gebackenen Räume und die gerechneten Bilder der Schneidemaschine. Geht das nicht, geschieht es eben hier: Das stockt kurz, stimmt aber.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import { raumLesen } from './raumdatei.js';
import { schneiderbilder } from './edel/schneider-bild.js';

let leute = [], nummer = 0, bilderHier = false; const wartet = new Map();
const kuendigen = () => { for (const t of leute) t.terminate(); leute = []; const l = [...wartet.values()]; wartet.clear(); for (const a of l) a.nein(new Error('Der Auspacker ist weg')); };
/** Startet die Threads, sobald die Seite da ist: Sie sind bereit, bevor die erste Datei ankommt */
export function auspackerStarten(adresse, zahl = Math.max(1, Math.min(3, (globalThis.navigator?.hardwareConcurrency || 4) - 2))) {
  if (leute.length || typeof Worker === 'undefined') return;
  try { for (let i = 0; i < zahl; i++) { const t = new Worker(adresse, { type: 'module' }); t.offen = 0; t.onerror = kuendigen; t.onmessage = ({ data: m }) => { t.offen--; const a = wartet.get(m.nr); wartet.delete(m.nr); if (m.fehler) a?.nein(new Error(m.fehler)); else a?.ja(m.gut); }; leute.push(t); } } catch { kuendigen(); }
}
/** Gibt ein Paket dem, der am wenigsten zu tun hat */
const auftrag = (m) => new Promise((ja, nein) => { const t = leute.reduce((a, b) => (b.offen < a.offen ? b : a)), nr = ++nummer; wartet.set(nr, { ja, nein }); t.offen++; t.postMessage({ nr, ...m }); });

/** Ein gebackener Raum aus seiner Datei, fertig zum Aufstellen. Die Angaben stehen bei raumLesen (raumdatei.js) */
export async function raumAuspacken(puffer, wie) { if (leute.length) try { return await auftrag({ puffer, raum: wie }); } catch (e) { console.warn('Raum auspacken:', e.message); } return raumLesen(puffer, wie); }

/** Farbe, Relief und Metall der Schneidemaschine (edel/schneider-bild.js) */
export async function schneiderAuspacken(look) { if (leute.length && !bilderHier) try { return await auftrag({ schneider: look }); } catch (e) { console.warn('Schneidemaschine:', e.message); } return schneiderbilder(look); }
/** Ein grosses Bild für die Grafikkarte, ohne durchsichtige Stellen. halb: in halber Grösse, für Geräte mit wenig Speicher. bunt: Es sind Farben, keine Zahlen. rundum: Es wiederholt sich */
export async function grossesBild(puffer, { halb = false, bunt = false, rundum = false, schraeg = 4 } = {}) {
  let t = null; if (leute.length && !bilderHier) try { t = new DataTexture(...rohes(await auftrag({ puffer, halb }))); t.userData.nochmal = async () => rohbild(await auftrag({ puffer, halb })); } catch (e) { bilderHier = true; console.warn('Bilder auspacken:', e.message); }
  t ||= new Texture(await bitmap(puffer, halb)); t.flipY = false; t.unpackAlignment = 4; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; if (rundum) t.wrapS = t.wrapT = RepeatWrapping; if (bunt) t.colorSpace = SRGBColorSpace; t.anisotropy = schraeg; t.needsUpdate = true; return t;
}
const rohbild = ({ daten: data, breite: width, hoehe: height }) => ({ data, width, height }), rohes = ({ daten, breite, hoehe }) => [daten, breite, hoehe];
/** Dasselbe im Hauptthread: Auspacken tut es der Browser nebenbei, aber auf die Grafikkarte muss es danach in einem Stück */
async function bitmap(puffer, halb) {
  const blob = new Blob([puffer], { type: 'image/webp' }), wie = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; let b;
  if (globalThis.createImageBitmap) { b = await createImageBitmap(blob, wie); if (halb) try { const k = await createImageBitmap(b, { resizeWidth: b.width >> 1, resizeHeight: b.height >> 1, resizeQuality: 'high', ...wie }); b.close(); b = k; } catch { /* kann der Browser das nicht, bleibt es gross */ } }
  else { b = new Image(); const u = URL.createObjectURL(blob); try { await new Promise((gut, schlecht) => { b.onload = gut; b.onerror = schlecht; b.src = u; }); } finally { URL.revokeObjectURL(u); } } return b;
}
