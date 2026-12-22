// Berghütte: Modelle für alles, was nicht im gebackenen Raum steckt: Caquelon und Brotkörbchen, Scheite, Kuhglocke, Gondel, Käserad, Brotlaib, Flammen.
import { Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, ConeGeometry, CylinderGeometry, IcosahedronGeometry } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { KORB } from '../../../gemeinsam/huette.js';
import { bauen } from '../../stoffe.js';

const ROT = stoff(0xd5332c, { art: 'glanz' }), ROTDUNKEL = stoff(0xa8261f, { art: 'glanz' }), WEISS = stoff(0xf4f8fb, { art: 'glanz' }), EISEN = stoff(0x2f2b2b, { art: 'metall', rau: 0.6 }), SCHWARZ = stoff(0x1c1a1a), INNEN = stoff(0xefe6d2, { art: 'glanz' });
const KORBHELL = stoff(0xc79a56), KORBDUNKEL = stoff(0x9c7238), TUCH = stoff(0xf7f3ea), TUCHROT = stoff(0xd5332c), HOLZ = stoff(0xdcb47c), RINDE = stoff(0x6a4a30), ARVE = stoff(0xd99b5f), BALKEN = stoff(0x8a5a34);
const MESSING = stoff(0xd9a23a, { art: 'metall', rau: 0.36 }), LEDER = stoff(0x5a3a26), KAESE = stoff(0xf0c850), KAESERINDE = stoff(0xd9a23c), BROT = stoff(0xb0703a), BROTHELL = stoff(0xf1dfb6), GLAS = stoff(0xbfe0f4, { art: 'glanz' }), STAHL = stoff(0xb9b7b4, { art: 'metall', rau: 0.4 }), SEIL = stoff(0x2a2c30);

/** Masse des Caquelons: aussen, innen, Höhe, Boden. Das Körbchen steht KORB daneben (dort liegen auch die Brotwürfel, so rechnet die Küche) */
export const CAQUELON = { r: 0.128, innen: 0.114, hoch: 0.082, boden: 0.014, korb: 0.076 };
/** Das rote Caquelon mit Stiel (zeigt nach −x), innen hell emailliert. Steht auf y = 0 */
export const caquelon = () => bauen((b) => {
  const C = CAQUELON; b.mit(ROT).dreh([[C.r * 0.8, 0], [C.r, 0.02], [C.r, C.hoch - 0.006], [C.r + 0.004, C.hoch]], 18, { boden: true }); b.mit(INNEN).dreh([[C.r + 0.004, C.hoch], [C.innen, C.hoch - 0.004], [C.innen, C.boden + 0.01], [C.innen * 0.86, C.boden], [0, C.boden]], 18);
  b.mit(ROTDUNKEL).rohr([[-C.r + 0.01, C.hoch * 0.6, 0], [-C.r - 0.05, C.hoch * 0.72, 0], [-C.r - 0.13, C.hoch * 0.8, 0]], [0.02, 0.017, 0.019], 7); b.mit(WEISS); for (const [x, z] of [[0, 1], [0.7, 0.7], [-0.7, 0.7]]) b.bei(x * (C.r + 0.001), C.hoch * 0.5, z * (C.r + 0.001), () => { b.drehY(Math.atan2(x, z)); b.kasten(-0.006, -0.018, 0, 0.006, 0.018, 0.003, 0); b.kasten(-0.018, -0.006, 0, 0.018, 0.006, 0.003, 0); });      // weisse Kreuze auf dem Bauch
}, true, true);
/** Das Rechaud unter dem Caquelon auf dem Tisch: ein eiserner Ring auf drei Beinen, darin brennt ein Flämmchen. So hoch steht das Caquelon dann: RECHAUD */
export const RECHAUD = 0.05;
export const rechaud = () => { const g = bauen((b) => { b.mit(EISEN).dreh([[0.105, RECHAUD - 0.008], [0.112, RECHAUD - 0.008], [0.112, RECHAUD], [0.105, RECHAUD]], 14); for (let i = 0; i < 3; i++) { const w = i * 2.094 + 0.5; b.rohr([[Math.cos(w) * 0.108, RECHAUD - 0.004, Math.sin(w) * 0.108], [Math.cos(w) * 0.125, 0, Math.sin(w) * 0.125]], 0.006, 5); } b.mit(SCHWARZ).dose(0.035, 0.016, 10, 0.004); }, true, true); const f = new Mesh(new ConeGeometry(0.012, 0.028, 5).translate(0, 0.03, 0), new MeshBasicMaterial({ color: 0x7fb4ff })); g.add(f); g.userData.flamme = f; return g; };
/** Das Brotkörbchen mit kariertem Tuch: steht auf y = 0, innen hohl */
export const brotkorb = () => bauen((b) => {
  const r = CAQUELON.korb; b.mit(KORBHELL).dreh([[r * 0.78, 0], [r, 0.045], [r + 0.004, 0.05], [r - 0.006, 0.05], [r * 0.74, 0.01], [0, 0.01]], 12, { boden: true }); b.mit(KORBDUNKEL).dreh([[r + 0.002, 0.022], [r + 0.006, 0.027], [r + 0.002, 0.032]], 12);
  for (let i = 0; i < 4; i++) b.in(() => { b.drehY(i * 1.5708 + 0.4); b.mit(i % 2 ? TUCHROT : TUCH).flaeche([[-0.03, 0.05, r - 0.004], [0.03, 0.05, r - 0.004], [0.022, 0.03, r + 0.022], [-0.022, 0.03, r + 0.022]]); b.flaeche([[-0.022, 0.03, r + 0.022], [0.022, 0.03, r + 0.022], [0.03, 0.05, r - 0.004], [-0.03, 0.05, r - 0.004]]); });
}, true, true);
/** Die lange Fonduegabel (liegt entlang z, die Zinken bei z = 0) */
export const fonduegabel = () => bauen((b) => { b.mit(STAHL).rohr([[0, 0, 0.02], [0, 0, 0.2]], 0.0035, 5); for (const x of [-0.006, 0.006]) b.rohr([[x, 0, 0], [x, 0, 0.03]], 0.002, 4); b.mit(ROTDUNKEL).rohr([[0, 0, 0.2], [0, 0, 0.29]], [0.007, 0.009], 6); }, true, true);
/** Der Holzlöffel zum Rühren: steht senkrecht, die Laffe unten bei y = 0 */
export const ruehrloeffel = () => bauen((b) => { b.mit(HOLZ).rohr([[0, 0.05, 0], [0, 0.34, 0]], [0.008, 0.01], 6); b.bei(0, 0.03, 0, () => { b.mass(1, 1.3, 0.35); b.kugel(0.03, 1, 0); }); }, true, true);

/** n Scheite auf dem Arm (1 bis 4), quer vor dem Bauch */
export const scheite = (n = 1) => bauen((b) => { for (let i = 0; i < Math.max(1, Math.min(4, n)); i++) b.bei((i % 2) * 0.012 - 0.006, Math.floor(i / 2) * 0.068, i % 2 ? 0.055 : -0.055 + (n === 1 ? 0.055 : 0), () => { b.drehY(Math.PI / 2 + (i % 2 ? 0.05 : -0.06)); b.drehZ(Math.PI / 2); scheitRund(b, 0.3, 0.046, i); }); }, true, true);
/** Ein rundes Scheit entlang der Hochachse (für die Beige und den Arm): Rinde rundum, helle Stirn */
function scheitRund(b, lang, r, samen) {
  const n = 7, a = lang / 2, w0 = samen * 0.9; b.mit(RINDE).dreh([[r, -a], [r * 0.96, a]], n, { start: w0 });
  const ring = (y, q) => Array.from({ length: n }, (_, i) => [Math.cos(w0 + (i / n) * 6.2832) * q, y, -Math.sin(w0 + (i / n) * 6.2832) * q]); b.mit(HOLZ).flaeche(ring(a, r * 0.96)); b.flaeche(ring(-a, r).reverse());
}
/** Ein Scheit der Beige: liegt entlang x, Mitte im Ursprung */
export const beigenScheit = (samen = 0) => bauen((b) => { b.drehZ(Math.PI / 2); scheitRund(b, 0.56 + ((samen * 7) % 5) * 0.012, 0.095 + ((samen * 3) % 4) * 0.004, samen); }, true, true);

/** Die Kuhglocke an der Ausgabe: Ein Balken ragt aus der Wand (nach +x), daran hängt am Lederriemen die Glocke. Die Glocke selbst schwingt: userData.glocke */
export function kuhglocke() {
  const g = bauen((b) => { b.mit(BALKEN).kasten(0, -0.03, -0.03, 0.3, 0.03, 0.03, 0.008); b.prisma([[0, -0.03], [0.16, -0.03], [0, -0.2]], -0.02, 0.02, 0); }, true, true);
  const h = bauen((b) => { b.mit(LEDER).kasten(-0.035, -0.1, -0.012, 0.035, 0, 0.012, 0.004); b.mit(MESSING).dreh([[0.036, -0.1], [0.05, -0.12], [0.085, -0.25], [0.09, -0.262], [0.078, -0.262], [0.07, -0.25], [0, -0.25]], 10); b.mit(EISEN).rohr([[0, -0.2, 0], [0, -0.275, 0]], 0.008, 5); b.bei(0, -0.285, 0, () => b.kugel(0.018, 1, 0)); }, true, true);
  h.position.set(0.24, -0.03, 0); g.add(h); g.userData.glocke = h; return g;
}

/** Die Gondel: Sie hängt bei y = 0 am Seil (das läuft entlang x). Rot mit weissem Band, Fenster rundum, innen dunkel */
export const gondel = () => bauen((b) => {
  const hang = 1.25, w = 0.85, t = 0.7, h = 1.75, y1 = -hang, y0 = y1 - h;
  b.mit(SEIL).kasten(-0.34, -0.06, -0.07, 0.34, 0.1, 0.07, 0.02); for (const x of [-0.24, 0.24]) b.bei(x, 0.06, 0, () => { b.drehX(Math.PI / 2); b.mit(STAHL).dose(0.085, 0.05, 10, 0.01); });
  b.mit(STAHL).rohr([[0, -0.05, 0], [0, -0.5, 0.0], [0, y1 + 0.02, 0]], 0.04, 6);
  b.mit(ROT).kasten(-w, y0, -t, w, y0 + 0.62, t, 0.09); b.mit(WEISS).kasten(-w - 0.004, y0 + 0.62, -t - 0.004, w + 0.004, y0 + 0.74, t + 0.004, 0.02); b.mit(ROT).kasten(-w, y1 - 0.2, -t, w, y1, t, 0.09);
  b.mit(SCHWARZ).kasten(-w + 0.05, y0 + 0.74, -t + 0.05, w - 0.05, y1 - 0.2, t - 0.05, 0);      // das Innere: dunkel hinter den Scheiben
  for (const z of [-t + 0.03, t - 0.03]) for (const x of [-w + 0.03, w - 0.03]) b.mit(ROT).kasten(x - 0.045, y0 + 0.74, z - 0.045, x + 0.045, y1 - 0.2, z + 0.045, 0.01);
  for (const z of [-t + 0.012, t - 0.012]) { b.mit(GLAS).kasten(-w + 0.075, y0 + 0.74, z - 0.012, w - 0.075, y1 - 0.2, z + 0.012, 0); b.mit(ROT).kasten(-0.03, y0 + 0.74, z - 0.02, 0.03, y1 - 0.2, z + 0.02, 0.006); }
  for (const x of [-w + 0.012, w - 0.012]) b.mit(GLAS).kasten(x - 0.012, y0 + 0.74, -t + 0.075, x + 0.012, y1 - 0.2, t - 0.075, 0);
  b.mit(WEISS); b.bei(0, y0 + 0.3, t + 0.002, () => { b.kasten(-0.05, -0.16, 0, 0.05, 0.16, 0.006, 0); b.kasten(-0.16, -0.05, 0, 0.16, 0.05, 0.006, 0); });
  b.mit(STAHL).kasten(-w - 0.05, y0 - 0.05, -t + 0.1, w + 0.05, y0, t - 0.1, 0.02);
}, true, true);

/** Das Käserad auf einem Brett, ein Keil ist schon herausgeschnitten. Steht auf y = 0 */
export const kaeserad = () => bauen((b) => {
  b.mit(ARVE).dose(0.21, 0.02, 16, 0.006); const r = 0.17, h = 0.085, n = 16, auf = 1.15;
  for (let i = 0; i < n; i++) { const a = auf + (i / n) * (6.2832 - auf), c = auf + ((i + 1) / n) * (6.2832 - auf), p = (w, q, y) => [Math.cos(w) * q, y, -Math.sin(w) * q]; b.mit(KAESERINDE).flaeche([p(a, r, 0.02), p(c, r, 0.02), p(c, r, 0.02 + h), p(a, r, 0.02 + h)]); b.flaeche([[0, 0.02 + h, 0], p(a, r, 0.02 + h), p(c, r, 0.02 + h)]); }
  for (const [w, k] of [[auf, 1], [0, -1]]) { const p = [Math.cos(w) * r, -Math.sin(w) * r]; b.mit(KAESE).weg([[0, 0.02, 0], [p[0], 0.02, p[1]], [p[0], 0.02 + h, p[1]], [0, 0.02 + h, 0]], [Math.cos(w + k * 0.5) * 0.1, 0.05, -Math.sin(w + k * 0.5) * 0.1]); }      // die zwei Schnittflächen schauen in die Lücke
}, true, true);
/** Der Brotlaib auf einem Brett, angeschnitten. Liegt entlang x auf y = 0 */
export const brotlaib = () => bauen((b) => {
  b.mit(ARVE).kasten(-0.2, 0, -0.12, 0.2, 0.018, 0.12, 0.006); b.bei(-0.02, 0.018, 0, () => { b.mit(BROT); b.mass(1.5, 0.72, 0.9); b.kugel(0.098, 2, 0.05, 3); });
  b.mit(BROTHELL).bei(0.128, 0.07, 0, () => { b.drehZ(-0.1); b.mass(0.12, 0.64, 0.82); b.kugel(0.092, 1, 0); });
}, true, true);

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
  const C = CAQUELON, g = new Group(), s = new Mesh(new CylinderGeometry(C.innen - 0.003, C.innen - 0.006, 0.004, 22, 1), FLUSS); g.add(s); const kl = new Group(); for (let i = 0; i < 9; i++) { const m = new Mesh(new IcosahedronGeometry(0.012 + (i % 3) * 0.004, 0), KLUMPEN); m.position.set(Math.cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.003, Math.sin(i * 2.4) * 0.03 * Math.sqrt(i)); m.scale.y = 0.5; kl.add(m); } g.add(kl);
  g.userData.setze = (anteil, geschieden) => { g.visible = anteil > 0.02; g.position.y = C.boden + 0.006 + Math.min(1, anteil) * (C.hoch - C.boden - 0.03); s.material = geschieden ? GESCHIEDEN : FLUSS; kl.visible = !!geschieden; }; g.userData.hoehe = () => g.position.y; g.userData.setze(0, false); return g;
}
export { KORB };
