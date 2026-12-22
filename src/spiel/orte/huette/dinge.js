// Berghütte: Modelle für alles, was nicht im gebackenen Raum steckt: Caquelon und Brotkörbchen, Scheite, Kuhglocke, Gondel, Käserad, Brotlaib, Flammen.
import { Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, ConeGeometry, CylinderGeometry, IcosahedronGeometry } from 'three';
import { KORB } from '../../../gemeinsam/huette.js';
import { ding } from '../../edel/dinge.js';

const P2 = Math.PI / 2;

/** Masse des Caquelons: aussen, innen, Höhe, Boden. Das Körbchen steht KORB daneben (dort liegen auch die Brotwürfel, so rechnet die Küche) */
export const CAQUELON = { r: 0.128, innen: 0.114, hoch: 0.082, boden: 0.014, korb: 0.076 };
/** Das rote Caquelon mit Stiel (zeigt nach −x), innen hell emailliert. Steht auf y = 0 */
export const caquelon = () => ding('huette/caquelon');
/** Das Rechaud unter dem Caquelon auf dem Tisch: ein eiserner Ring auf drei Beinen, darin brennt ein Flämmchen. So hoch steht das Caquelon dann: RECHAUD */
export const RECHAUD = 0.05;
export const rechaud = () => { const g = ding('huette/rechaud'), f = new Mesh(new ConeGeometry(0.012, 0.028, 5).translate(0, 0.03, 0), new MeshBasicMaterial({ color: 0x7fb4ff })); g.add(f); g.userData.flamme = f; return g; };
/** Das Brotkörbchen mit kariertem Tuch: steht auf y = 0, innen hohl */
export const brotkorb = () => ding('huette/brotkorb');
/** Die lange Fonduegabel (liegt entlang z, die Zinken bei z = 0) */
export const fonduegabel = () => ding('huette/fonduegabel');
/** Der Holzlöffel zum Rühren: steht senkrecht, die Laffe unten bei y = 0 */
export const ruehrloeffel = () => ding('huette/ruehrloeffel');

/** n Scheite auf dem Arm (1 bis 4), quer vor dem Bauch */
export function scheite(n = 1) {
  const g = new Group(); for (let i = 0; i < Math.max(1, Math.min(4, n)); i++) { const m = ding('huette/scheit'); m.position.set((i % 2) * 0.012 - 0.006, Math.floor(i / 2) * 0.068, i % 2 ? 0.055 : -0.055 + (n === 1 ? 0.055 : 0)); m.rotation.set(0, P2 + (i % 2 ? 0.05 : -0.06), P2, 'YXZ'); m.rotateY(i * 1.9); g.add(m); }
  return g;
}
/** Ein Scheit der Beige: liegt entlang x, Mitte im Ursprung */
export function beigenScheit(samen = 0) { const m = ding('huette/beigenscheit'), r = 0.95 + ((samen * 3) % 4) * 0.04; m.scale.set(r, 1 + ((samen * 7) % 5) * 0.02, r); m.rotation.set(0, samen % 2 ? Math.PI : 0, P2, 'YXZ'); m.rotateY(samen * 0.9); const g = new Group(); g.add(m); return g; }

/** Die Kuhglocke an der Ausgabe: Ein Balken ragt aus der Wand (nach +x), daran hängt am Lederriemen die Glocke. Die Glocke selbst schwingt: userData.glocke */
export function kuhglocke() { const g = ding('huette/kuhglocke'), h = ding('huette/kuhglocke.glocke'); h.position.set(0.24, -0.03, 0); g.add(h); g.userData.glocke = h; return g; }

/** Die Gondel: Sie hängt bei y = 0 am Seil (das läuft entlang x). Rot mit weissem Band, Fenster rundum, innen dunkel */
export const gondel = () => ding('huette/gondel');

/** Das Käserad auf einem Brett, ein Keil ist schon herausgeschnitten. Steht auf y = 0 */
export const kaeserad = () => ding('huette/kaeserad');
/** Der Brotlaib auf einem Brett, angeschnitten. Liegt entlang x auf y = 0 */
export const brotlaib = () => ding('huette/brotlaib');

/** Flammen: Zungen, die jede für sich flackern (flackern(g, t, kraft) bewegt sie). breit: so weit stehen sie auseinander */
export function flammen(n = 5, breit = 0.4, hoch = 0.22) {
  const g = new Group(), F = [0xff7a1c, 0xffc040, 0xff9a2a, 0xffd36a, 0xff6a14];
  for (let i = 0; i < n; i++) { const h = hoch * (0.7 + ((i * 7) % 5) / 10), m = new Mesh(new ConeGeometry(0.05, h, 5).translate(0, h / 2, 0), new MeshBasicMaterial({ color: F[i % F.length] })); m.position.x = n > 1 ? (i / (n - 1) - 0.5) * breit : 0; g.add(m); }
  return g;
}
export function flackern(g, t, kraft = 1) { g.children.forEach((m, i) => { const f = (0.72 + 0.28 * Math.sin(t * (9 + i * 2.3) + i * 2) + 0.12 * Math.sin(t * 23 + i)) * kraft; m.scale.set(0.9 + 0.1 * Math.sin(t * 13 + i), Math.max(0.02, f), 0.5); }); }

// ---------- Das Fondue im Caquelon ----------
const FLUSS = new MeshPhongMaterial({ color: 0xf3cf62, shininess: 90, specular: 0xfff2c0 }), GESCHIEDEN = new MeshPhongMaterial({ color: 0xe9b23c, shininess: 140, specular: 0xffe9a0 }), KLUMPEN = new MeshPhongMaterial({ color: 0xf6e3a4, flatShading: true });
/** Der flüssige Käse: eine Scheibe, die mit der Menge steigt; hat er sich geschieden, schwimmen Klumpen im Fett. setze(anteil, geschieden) */
export function kaesefluss() {
  const C = CAQUELON, g = new Group(), s = new Mesh(new CylinderGeometry(C.innen - 0.001, C.innen - 0.004, 0.004, 32, 1), FLUSS); g.add(s); const kl = new Group(); for (let i = 0; i < 9; i++) { const m = new Mesh(new IcosahedronGeometry(0.012 + (i % 3) * 0.004, 0), KLUMPEN); m.position.set(Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.003, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i)); m.scale.y = 0.5; kl.add(m); } g.add(kl);
  g.userData.setze = (anteil, geschieden) => { g.visible = anteil > 0.02; g.position.y = C.boden + 0.006 + Math.min(1, anteil) * (C.hoch - C.boden - 0.03); s.material = geschieden ? GESCHIEDEN : FLUSS; kl.visible = !!geschieden; }; g.userData.hoehe = () => g.position.y; g.userData.setze(0, false); return g;
}
export { KORB };
