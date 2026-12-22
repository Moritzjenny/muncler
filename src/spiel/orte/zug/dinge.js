// Speisewagen: die beweglichen Dinge. Die Kaffeekanne mit ihrer Wärmeplatte, die Schokoladentorte auf dem Ständer unter der Glasglocke, die Tassen auf den Tischen.
// Die Bühne (buehne.js), die Minispiele (minis.js) und welt.js (was man trägt, was am Boden liegt) bauen damit.
import { Group, Mesh, MeshPhongMaterial, SphereGeometry } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { TORTE } from '../../../gemeinsam/form.js';
import { bauen } from '../../stoffe.js';
import { ding } from '../../edel/dinge.js';
import { kaffeetasse } from '../../geraete.js';
import { FEST_HAND } from '../hochzeit/dinge.js';

FEST_HAND.kanne = 'kaffee';      // Ich-Sicht: Die Kanne hält man in der Faust wie die Kaffeetasse (haende.js)

const P2 = Math.PI / 2, GRAD = Math.PI / 180;
const ROT = stoff(0xff5a2a, { leucht: 1.5 });
const GLASUR = stoff(0x3a1f14, { art: 'glanz' }), TEIG = stoff(0x6a3a22), TEIG2 = stoff(0x7c4628), CREME = stoff(0xf3dcb8, { art: 'glanz' }), KIRSCHE = stoff(0xc3243a, { art: 'glanz' });

/** Die Kaffeekanne: bauchig, aus Stahl mit Messing, Deckel zu. Steht auf y = 0, der Ausguss zeigt nach −x, der Griff nach +x. HOCH: so hoch liegt die Mündung des Ausgusses */
export const KANNE = { hoch: 0.2, aus: 0.135 };
export const kanne = () => ding('zug/kanne');
/** Die Wärmeplatte, auf der die Kanne steht: schwarz mit Messingrand und einem roten Lämpchen. Die Kanne steht darauf bei y = PLATTE */
export const PLATTE = 0.03;
export const waermeplatte = () => { const g = ding('zug/waermeplatte'); g.add(bauen((b) => b.bei(0.09, 0.012, 0.1, () => b.mit(ROT).kugel(0.01, 1, 0)), false)); return g; };
/** Der Tortenständer: Messingfuss, Porzellanplatte. Die Torte steht darauf bei y = STAENDER */
export const STAENDER = 0.075;
export const tortenstaender = () => ding('zug/tortenstaender');
/** Die Schokoladentorte, von der noch rest Grad übrig sind (360 = ganz). Der Anschnitt liegt bei 0 Grad (+x), die Torte reicht von dort gegen den Uhrzeigersinn (von oben gesehen) */
export function torte(rest) {
  const R = TORTE.radius, h = TORTE.hoch, w = Math.max(0, Math.min(360, rest)) * GRAD, ganz = rest >= 359.5, n = Math.max(2, Math.round((w / (2 * Math.PI)) * 28));
  return bauen((b) => {
    if (w < 0.02) return;
    b.mit(TEIG).dreh([[0, 0], [R, 0], [R, h * 0.86]], n, { bogen: w }); b.mit(GLASUR).dreh([[R, h * 0.86], [R - 0.006, h], [0, h]], n, { bogen: w });
    if (!ganz) for (const a of [0, w]) { const c = Math.cos(a), s = -Math.sin(a), q = (r, y) => [c * r, y, s * r], m = [Math.cos(w / 2) * 0.05, h / 2, -Math.sin(w / 2) * 0.05];      // die zwei Schnittflächen: Teig, in der Mitte eine Schicht Creme, oben die Glasur
      b.mit(TEIG2).weg([q(0, 0), q(R, 0), q(R, h * 0.4), q(0, h * 0.4)], m); b.mit(CREME).weg([q(0, h * 0.4), q(R, h * 0.4), q(R, h * 0.5), q(0, h * 0.5)], m); b.mit(TEIG2).weg([q(0, h * 0.5), q(R, h * 0.5), q(R, h * 0.86), q(0, h * 0.86)], m); b.mit(GLASUR).weg([q(0, h * 0.86), q(R, h * 0.86), q(R - 0.006, h), q(0, h)], m); }
    for (let a = 15 * GRAD; a < w - 0.1; a += 30 * GRAD) b.bei(Math.cos(a) * (R - 0.028), h, -Math.sin(a) * (R - 0.028), () => { b.mit(CREME).dreh([[0.013, 0], [0.009, 0.01], [0, 0.016]], 6); b.bei(0, 0.016, 0, () => b.mit(KIRSCHE).kugel(0.007, 0, 0)); });
  }, true);
}
/** Die Glasglocke über der Torte: durchsichtig, mit Messingknauf. Steht auf y = 0 */
export function glasglocke() {
  const g = new Group(), glas = new Mesh(new SphereGeometry(0.168, 20, 10, 0, Math.PI * 2, 0, P2), new MeshPhongMaterial({ color: 0xe8f4f4, transparent: true, opacity: 0.26, shininess: 140, specular: 0xffffff, depthWrite: false })); glas.scale.y = 0.86; glas.renderOrder = 3; g.add(glas);
  g.add(ding('zug/glockenknauf')); return g;
}
/** Eine Kaffeetasse auf ihrer Untertasse. userData.setze(voll) füllt sie */
export function tasse(voll = 0) {
  const g = new Group(), t = kaffeetasse(voll); t.scale.setScalar(0.78); t.position.y = 0.008; g.add(ding('untertasse'), t); g.userData.setze = t.userData.setze; return g;
}
/** Für welt.js (dingBild): hängt das Modell dessen, was man im Speisewagen trägt oder was dort am Boden liegt, in die Gruppe g */
export function zugDing(ding, g) {
  if (ding.art === 'kanne') { const o = kanne(); o.position.y = -0.05; o.rotation.y = P2; g.add(o); }
}
