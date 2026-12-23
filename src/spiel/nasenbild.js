// Der Hummer an der Nase im Bild (die Regeln stehen in gemeinsam/nase.js): Er hält sie mit beiden Scheren und zappelt darunter wie eine Krawatte, die nicht will. Der Gast starrt zuerst nur, dann fuchtelt er,
// und danach behält er für den Rest des Abends eine rote Nase. Die Bühne (welt.js) ruft haltung und nach für jeden Gast, ereignis und leeren.
import { Group } from 'three';
import { datenVon } from '../gemeinsam/orte/index.js';
import { Hummer } from './figuren.js';
import { nase } from './muehlenbild.js';
import { FARBE } from './teilchen.js';

const GROSS = 0.68, SCHEREN = 0.17;      // SCHEREN: so weit vor seiner Mitte packen sie zu
function anhaenger() {
  const wirbel = new Group(), h = new Hummer(); h.children[0].visible = false; const kipp = new Group(); kipp.rotation.x = Math.PI / 2; kipp.add(h); kipp.position.y = -SCHEREN * GROSS; kipp.scale.setScalar(GROSS); wirbel.add(kipp); wirbel.position.set(0, 0.215, 0.325); wirbel.userData = { h, kipp, t: 0 }; return wirbel;      // Kopf nach oben, Rücken nach vorn
}
export class Nasenbild {
  constructor(welt) { this.welt = welt; }
  leeren() {}
  /** Wie er sich benimmt, solange der Hummer hängt */
  haltung(g, z) { if (!(g.nase > z.t)) return null; const N = datenVon(z.ort).LUXUS.hummer.nase, starrt = g.nase - z.t > N.dauer - N.starrt; return { ziel: null, kopfMit: false, schaut: false, isst: false, sauer: false, freut: false, staunt: true, panik: !starrt, huepf: false }; }
  /** Nach dem Bild der Figur */
  nach(g, f, dt, z) {
    const an = g.nase > z.t; if (!an && !f.anhaenger && !(g.nase === 0 && !f.rotnase)) return;
    if (an && !f.anhaenger) f.kopf.add((f.anhaenger = anhaenger())); else if (!an && f.anhaenger) { f.kopf.remove(f.anhaenger); f.anhaenger = null; f.pupillen.scale.x = f.glanz.scale.x = 1; }
    if (g.nase === 0 && !f.rotnase) f.kopf.add((f.rotnase = nase(f.d, 3))); if (!an) return;
    const A = f.anhaenger, U = A.userData; U.t += dt; const t = U.t, zappelt = Math.min(1, t * 3); U.h.schritt(dt, { x: 0, y: 0, z: 0, w: Math.PI, g: 1 }); U.kipp.rotation.x = Math.PI / 2 - (0.16 + Math.sin(t * 17) * 0.13) * zappelt; A.rotation.z = Math.sin(t * 7.5) * 0.42 * zappelt - f.kopf.rotation.z;
    f.kopf.rotation.x += 0.1 + Math.sin(t * 7.5) * 0.05; f.pupillen.position.set(0, -0.009, 0); f.pupillen.scale.x = f.glanz.scale.x = 0.8;      // Er schielt: Beide Pupillen rücken zur Nase
  }
  ereignis(m) {
    const w = this.welt, T = w.teilchen, ton = w.draht?.ton; if (!ton || (m.e !== 'nase' && m.e !== 'naseAus')) return; const f = w.gaeste.get(m.g), da = f?.visible ? f.position : null, laut = da ? 1 : 0.5;
    if (m.e === 'nase') { ton.klang('klatsch', laut * 0.7); ton.klang('schnapp', laut); setTimeout(() => ton.klang('kreisch', laut * 0.8), 620); if (da) { T.sterne(da.x, 1.1, da.z, 10, FARBE.ROT); w.wackel = Math.max(w.wackel, 0.35); } } else { ton.klang('schnapp', laut * 0.8); ton.klang('plumps', laut * 0.8); if (da) T.sterne(da.x, 1.05, da.z, 6); }
  }
}
