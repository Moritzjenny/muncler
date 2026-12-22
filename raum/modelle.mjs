// Die in Blender gebauten Modelle fürs Backen der Räume: Tische, Stühle, Lampen und alles, was fest in einem Raum steht.
// Dieselben Dateien, die das Spiel lädt (web/<Sammlung>.bin, Format in modelle/blender/packen.py), dazu die Farben in klein (raum/modellfarben).
// b.modell('ochsen/stuhl') setzt eines in den Raum (src/gemeinsam/bau.js). Gebacken wird nur das Licht; Farbe, Relief und Glanz kommen im Spiel aus dem Atlas.
import { readFileSync } from 'node:fs';
import { Bau, stoff } from '../src/gemeinsam/bau.js';

const SAMMLUNGEN = new Map();
function sammlung(name) {
  let S = SAMMLUNGEN.get(name); if (S) return S;
  const b = readFileSync(new URL(`../web/${name}.bin`, import.meta.url)), k = readFileSync(new URL(`./modellfarben/${name}.bin`, import.meta.url)), lang = b.readUInt32LE(4), liste = JSON.parse(b.toString('utf8', 8, 8 + lang)), ab = 8 + lang, breit = k.readUInt16LE(0), hoch = k.readUInt16LE(2); S = new Map();
  const stoffe = new Map(), farbeBei = (u, v) => { const x = Math.min(breit - 1, Math.floor(u * breit)), y = Math.min(hoch - 1, Math.floor(v * hoch)), o = 4 + (y * breit + x) * 4; return [k[o], k[o + 1], k[o + 2], k[o + 3]]; };
  for (const q of liste.netze) {
    const e = q.e, o = ab + q.o, ecken = Array.from({ length: e }, (_, i) => ({ p: [0, 1, 2].map((a) => q.min[a] + (b.readUInt16LE(o + (i * 3 + a) * 2) / 65535) * q.mass[a]), uv: [0, 1].map((a) => b.readUInt16LE(o + e * 6 + (i * 2 + a) * 2) / 65535), n: [0, 1, 2].map((a) => b.readInt8(o + e * 10 + i * 4 + a) / 127), ton: Math.max(0, b.readInt8(o + e * 10 + i * 4 + 3) / 127), t: [0, 1, 2, 3].map((a) => b.readInt8(o + e * 14 + i * 4 + a) / 127) }));
    const dreiecke = Array.from({ length: q.i / 3 }, (_, i) => {
      const d = [0, 1, 2].map((a) => ecken[b.readUInt16LE(o + e * 18 + (i * 3 + a) * 2)]), f = farbeBei(...[0, 1].map((a) => (d[0].uv[a] + d[1].uv[a] + d[2].uv[a]) / 3)).map((x) => Math.min(255, Math.round(x / 12) * 12)), metall = f[3] > 127, s = q.n + f.slice(0, 3).join() + metall;      // fast gleiche Farben eines Modells teilen sich einen Stoff
      if (!stoffe.has(s)) stoffe.set(s, stoff([f[0] / 255, f[1] / 255, f[2] / 255], { art: metall ? 'metall' : 'matt', rau: 0.4, bild: name, modell: q.n })); return { d, s: stoffe.get(s) };
    });
    S.set(q.n, dreiecke);
  }
  SAMMLUNGEN.set(name, S); return S;
}
/** Sagt dem Bau, woher er Modelle bekommt: «stuhl» aus der allgemeinen Sammlung, «ochsen/stuhl» aus der eines Orts */
Bau.modelle = (name) => { const [wo, was] = name.includes('/') ? name.split('/') : ['dinge', name], m = sammlung(wo).get(was); if (!m) throw new Error(`web/${wo}.bin kennt «${was}» nicht. Es gibt: ${[...sammlung(wo).keys()].join(', ')}`); return m; };
