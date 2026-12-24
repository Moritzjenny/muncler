// Ich-Sicht: Die Taste gehört dem, was unter dem Fadenkreuz liegt, und nicht dem, was einem am nächsten ist (bestesZiel in aktionen.js).
// Jedes Ziel hat dafür einen Körper: Mitte, halbe Breite und wie hoch er reicht. Er ist etwas grösser als das, was man sieht: Wer ungefähr hinschaut, hat es auch gemeint.
// Auf dem goldenen Wagen steht mehreres nebeneinander, und jedes davon hat seinen eigenen (wagenplaetze). Die Bilder dazu stehen in src/spiel: luxusbild.js, haubenbild.js, brennerbild.js, muehlenbild.js.
import { STATIONEN, PLAN, RAUM } from './grundriss.js';

export const AUGE = 1.36;
/** Je Art: halbe Breite, von wo bis wo (Meter, von der Höhe h der Station aus). Gäste an Pass und Tisch gehören dazu: Wer ihnen ins Gesicht schaut, meint ihren Teller */
const KOERPER = {
  tisch: [0.42, -0.1, 0.75], pass: [0.28, -0.08, 0.85], luke: [0.22, -0.08, 0.5], brett: [0.25, -0.08, 0.12], vorrat: [0.24, -0.12, 0.2], teller: [0.17, -0.06, 0.26], spuele: [0.34, -0.12, 0.35], topf: [0.21, -0.05, 0.32],
  fritteuse: [0.24, -0.12, 0.35], kaffee: [0.19, -0.04, 0.5], muell: [0.2, -0.5, 0.08], loescher: [0.13, -0.14, 0.42], mopp: [0.12, -0.5, 0.75], kessel: [0.36, -0.3, 0.45], schale: [0.22, -0.5, 0.2], schalen: [0.22, -0.1, 0.35], zapf: [0.2, -0.05, 0.55],
  becken: [0.36, -0.1, 0.4], schneider: [0.26, -0.05, 0.45], luxus: [0.45, -0.3, 0.3], fach: [0.42, -0.9, 0.7], ladeplatz: [0.38, -0.25, 0.7], theke: [0.7, -0.5, 0.6], tafel: [0.9, -0.7, 0.7], rampe: [1.1, -1, 0.9], ofen: [0.34, -0.7, 0.3], scheite: [0.34, -0.6, 0.3],
  blech: [0.36, -0.7, 0.6], kiste: [0.4, -0.45, 0.25], beleg: [0.42, -0.08, 0.2], torte: [0.38, -0.15, 0.6], tortenplatz: [0.45, -0.3, 0.9], messer: [0.17, -0.05, 0.2], kuchen: [0.24, -0.05, 0.35], sonst: [0.2, -0.08, 0.2],
};
const klemm = (x) => ((((x % 6.28319) + 9.42478) % 6.28319) - Math.PI);
/** Wie weit schaut er daran vorbei? Unter 0: Er schaut es an. Darüber ungefähr im Bogenmass, seitlich genau, in der Höhe grosszügig: Kaum einer senkt den Blick, bevor er drückt. sp.n: wie hoch er schaut (unbekannt: egal). Liefert { w, seit }, seit: wie weit seitlich */
export function vorbei(sp, { x, z, r, von, bis }) {
  const dx = x - sp.x, dz = z - sp.z, l = Math.max(0.05, Math.hypot(dx, dz)), halb = Math.atan2(r, l), a = l < 0.12 ? 0 : Math.abs(klemm(Math.atan2(dx, dz) - sp.w)), seit = Math.max(0, a - halb); let hoch = 0, v = 0;
  if (sp.n !== undefined) { const nah = Math.max(0.1, l - r * 0.8), fern = l + r * 0.8, o = Math.atan2(bis - AUGE, bis > AUGE ? nah : fern), u = Math.atan2(von - AUGE, von > AUGE ? fern : nah), h = Math.abs(sp.n - (o + u) / 2); hoch = Math.max(0, h - (o - u) / 2); v = h / ((o - u) / 2 || 1); }
  return { seit, w: seit || hoch ? seit + 0.4 * hoch + 0.1 * Math.min(1, a / halb) : -1 + 0.2 * Math.max(a / halb, 0.5 * v) };
}
/** Der Körper einer Station */
export function stationKoerper(id) { const s = STATIONEN[id], [r, von, bis] = KOERPER[s.art] || KOERPER.sonst; return { x: s.x, z: s.z, r: s.breit ? r * s.breit : r, von: s.h + von, bis: s.h + bis }; }
/** Wo auf oder neben dem goldenen Wagen etwas steht (vom Wagen aus), solange es dort ist. eng: Haube und Hummerkiste teilen sich den Platz */
const WAGENPLAETZE = {
  haube: (q, eng) => (eng && q.breit ? [0.031, 0, 0.17, 0.8, 1.2] : [eng ? 0.19 : 0.17, 0, 0.17, 0.8, 1.16]), kiste: (q, eng) => [eng ? (q.breit ? -0.11 : -0.27) : 0, 0, 0.19, 0.78, 1.08],
  brenner: (q) => [-0.45 * (q.breit || 1) - 0.058, 0.05, 0.1, 0.66, 1.0], muehle: (q) => [...(q.muehle || [0.52, -0.1]), 0.12, 0, 1.5],
};
/** Der Körper von etwas auf dem Wagen: was: haube, kiste, brenner, muehle */
export function wagenKoerper(was, eng) { const q = STATIONEN.luxus, [dx, dz, r, von, bis] = WAGENPLAETZE[was](q, eng), c = Math.cos(q.dreh || 0), s = Math.sin(q.dreh || 0); return { x: q.x + dx * c + dz * s, z: q.z + dz * c - dx * s, r, von, bis }; }
/** Wo die Pfeffermühle steht, wenn sie an der Station wo lehnt (true: neben dem goldenen Wagen): { x, z, zx, zz, neig }. zx, zz: dorthin lehnt sie */
export function muehlenplatz(wo) {
  const st = STATIONEN[wo === true ? 'luxus' : wo]; if (!st) return null; let { x, z } = st, zx = 0, zz = 0, neig = 0.1;
  if (wo === true) { const c = Math.cos(st.dreh || 0), s = Math.sin(st.dreh || 0), [dx] = st.muehle || [0.52, -0.1], k = wagenKoerper('muehle'); ({ x, z } = k); zx = -dx * c; zz = dx * s; neig = 0.045; }
  else if (st.art === 'tisch') { x += 0.5; z += 0.42; zx = -0.77; zz = -0.64; neig = 0.15; }
  else { const L = PLAN.DURCH, R = RAUM[st.raum], vor = L?.vor ?? (Math.sign(st.z - (R.z0 + R.z1) / 2) || -1); if (L?.a === 'x') { x -= vor * 0.46; z += 0.33; zx = vor; } else { z -= vor * 0.46; x += 0.33; zz = vor; } }
  return { raum: st.raum, x, z, zx, zz, neig };
}
