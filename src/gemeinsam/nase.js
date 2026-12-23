// Der Hummer an der Nase. Wer ihn einem Gast ins Gesicht wirft, erlebt etwas: Er prallt nicht ab wie eine Kartoffel, er hält sich fest, und zwar dort, wo es am meisten absteht.
// Gut drei Sekunden lang schielt der Gast auf die eigene Nase, redet wie bei Schnupfen und sieht nichts anderes mehr: Alle Fragen sind vergessen, er nimmt jeden Teller, auf dem etwas liegt, und zu einem «Teurer!» sagt er Ja, ohne zu erschrecken.
// Dann lässt der Hummer los und krabbelt heim, und der Gast hat wieder eine Meinung. Das geschieht jedem nur einmal (danach prallt er ab), und die Nase bleibt rot bis zum Schluss.
// Zustand: g.nase (bis dahin hängt er, in Spielzeit; danach 0: Da war einer) und z.hummer.nase (an wem er hängt). Zahlen und Sprüche: LUXUS.hummer.nase in daten.js. Im Bild: spiel/nasenbild.js
import { datenVon, regeln } from './orte/index.js';
import { griff, istKind, erschreckt } from './feilschen.js';
import { abgelenkt, hinunter } from './luxus.js';

const R3 = (x) => Math.round(x * 1000) / 1000, zahlen = (z) => datenVon(z.ort).LUXUS.hummer.nase, STEHT = ['ansteht', 'wartet', 'bestellen'];
/** Hängt gerade einer an seiner Nase? */
export const haengt = (z, g) => g?.nase > z.t;
/** Wer nur noch seine Nase sieht, greift nach nichts: Die Hand bleibt, wo sie war */
export function haeltInne(z, g) { const f = g.feil; if (!f || !haengt(z, g)) return; const arm = R3(griff(f, z.t)); Object.assign(f, { arm, halt: g.nase, seit: R3(g.nase - arm * f.dauer) }); }

/** Der Hummer trifft einen Gast. true: Er hat sich festgehalten */
export function anDieNase(k, f, g) {
  const z = k.z, F = g.feil; if (f.ding.art !== 'hummer' || !regeln(z.ort).feilschen || g.nase !== undefined || g.dienst) return false;
  if (F && (F.faellt || F.liegt || F.auf || F.niest || F.kind || F.sieht || F.rechnung || F.gebannt !== undefined)) return false;      // den beschäftigt gerade etwas anderes
  const N = zahlen(z), kind = istKind(z, g); g.nase = R3(z.t + N.dauer); if (g.blind > z.t) g.blind = Math.max(g.blind, R3(g.nase + 0.3)); haeltInne(z, g); if (F) delete F.lehre; if (g.teller?.teile?.length) abgelenkt(k, g); if (kind) g.gemuet = 'froh';
  Object.assign(z.hummer, { nase: g.id, getragen: true, los: false, an: null }); k.neu('hummer'); k.neu('gaeste/' + g.id); f.weg = true; k.haengt = { ort: { raum: g.raum, x: g.x, z: g.z }, wort: z.t + N.starrt, nachbar: z.t + N.starrt + 1.1 };
  for (const o of Object.values(z.gaeste)) if (o !== g && o.raum === g.raum && o.geduldMax > 1 && STEHT.includes(o.zustand)) o.geduld = Math.min(o.geduldMax, o.geduld + N.schau);      // wer zuschaut, vergisst die Zeit
  k.flughummer = g.name; if (f.von) k.zaehle(f.von, 'gasttreffer'); k.ereignis('nase', { g: g.id, wer: f.von, name: g.name, f: f.id, x: R3(f.x), y: R3(f.y), z: R3(f.z) }); return true;
}
/** Jedes Bild, solange einer hängt */
export function naseSchritt(k) {
  const z = k.z, h = z.hummer; if (!h.nase) return; const N = zahlen(z), g = z.gaeste[h.nase], H = (k.haengt ||= { ort: { raum: 's', x: 0, z: 0 } }), kind = g && istKind(z, g);
  if (g) {
    H.ort = { raum: g.raum, x: g.x, z: g.z }; if (z.t >= H.wort) { H.wort = Infinity; k.sagt(g, k.wahl(kind ? N.kindSagt : g.kritiker ? N.kritikerSagt : N.sagt), N.dauer - N.starrt - 0.2); }
    if (z.t >= H.nachbar) { H.nachbar = Infinity; const o = Object.values(z.gaeste).filter((q) => q !== g && q.raum === g.raum && !(q.liegt > 0) && !q.feil && q.zustand !== 'geht').sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; if (o) k.sagt(o, k.wahl(N.nachbarSagt), 2.6); }
    if (haengt(z, g)) return;
  }
  hinunter(k, H.ort); k.haengt = null; k.ereignis('naseAus', { g: g?.id }); if (!g) return; g.nase = 0; k.neu('gaeste/' + g.id);
  if (kind) return k.sagt(g, k.wahl(N.kindLos), 3); if (g.feil) { if (!erschreckt(k, g, N.schreck)) k.sagt(g, k.wahl(N.losSagt), 3); return; }
  k.saalUrteil(g, 'treffer', 'hummer', { art: 'hummer' }, false, ['zurKasse', 'zumPlatz', 'zurueckgeben'].includes(g.zustand));
}
