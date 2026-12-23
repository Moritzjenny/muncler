// Küchengeräte und lose Dinge als kantige Modelle.
import { Group, Mesh, MeshPhongMaterial, CylinderGeometry, BoxGeometry, MeshBasicMaterial, Vector2, ShapeGeometry, Shape, LatheGeometry, ConeGeometry, DoubleSide, SphereGeometry, InstancedMesh, Object3D, Color } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { bauen, glas } from './stoffe.js';
import { maschine } from './edel/schneider.js';
import { ding } from './edel/dinge.js';
import { brennerAmLager } from './flammen.js';
import { F } from '../../raum/farben.js';
import { TABLETT } from '../../raum/teile.js';
import { neuesStueck } from '../gemeinsam/form.js';
import { ZUTATEN, GAR } from '../gemeinsam/daten.js';
import { SCHALE } from '../gemeinsam/tablett.js';
import { stueckNetz, faerben, ESSEN } from './essen.js';
import { Hummer } from './figuren.js';

const P2 = Math.PI / 2;

export const PFANNE_R = 0.24;
/** Pfanne: Boden innen bei y=0. Stiel zeigt nach vorne rechts. */
export const pfanne = () => ding('pfanne');
/** Schwenkrost der Chilbi: liegt wie die Pfanne (Boden bei y = 0, gleicher Rand), hängt aber an drei Ketten. Die Glut darunter gehört zum Raum */
export const schwenkrost = () => ding('schwenkrost');
export const OEL = new MeshPhongMaterial({ color: 0xd8a636, transparent: true, opacity: 0.32, shininess: 160, specular: 0xfff0c8, depthWrite: false });
export function oel() { const m = new Mesh(new CylinderGeometry(0.236, 0.236, 0.004, 24), OEL); m.position.y = 0.003; m.receiveShadow = true; return m; }

export const TOPF_WASSER = 0.17;
export const kochtopf = () => ding('kochtopf');
export const WASSER = new MeshPhongMaterial({ color: 0xe6c27a, transparent: true, opacity: 0.5, shininess: 140, specular: 0xffffff, depthWrite: false, flatShading: true });
export function kochwasser() { const m = new Mesh(new CylinderGeometry(0.212, 0.212, 0.002, 28, 1), WASSER); m.position.y = TOPF_WASSER; return m; }

/** Messer: Schneide entlang x von −0.21 bis 0.21, Spitze bei −x, unten y=0 */
export const messer = () => ding('messer');
/** Pfannenwender: Blatt um 0, Stiel nach vorne (+z) und oben */
export const wender = () => ding('wender');
export const kelle = () => ding('kelle');
/** Ketchupflasche zum Drücken, liegt schräg in der Hand: Die Spitze sitzt dort, wo bei der Sauciere der Schnabel ist */
export const ketchupflasche = (farbe = 0xb3261e) => ding('ketchup', farbe);
/** Sauciere: Ausguss zeigt nach −x, der Strahl kommt aus (−0.17, 0.105, 0). farbe: die Sauce darin */
export const sauciere = (farbe = 0x6e2d0c) => ding('sauciere', farbe);
export const salzstreuer = () => ding('salz');
export const schwamm = () => ding('schwamm');
export const loescher = () => ding('loescher');
export const mopp = () => ding('mopp');
/** farbe: An anderen Orten ist es ein schlichter Kübel in dieser Farbe, ohne Gold und Ente */
export const muelleimer = (farbe = null) => (farbe ? ding('kuebel', farbe) : ding('muelleimer'));
// ---------- Wein ----------
export const FLASCHE = 0.39, BAUCH = 0.0494;      // so lang und so dick (Halbmesser) ist die Flasche: Boden bei y = 0, Mündung bei y = FLASCHE. Bewusst etwas grösser als in echt: Neben den Figuren wirkt sie sonst verloren
export const weinflasche = () => ding('weinflasche');
// Das Glas auf dem Tisch: Fuss, Stiel, unten ein Kegel, darüber gerade Wände. boden: dort beginnt der Wein, rand: dort läuft er über, r: so weit ist es innen
export const GLAS = { boden: 0.086, kegel: 0.122, rand: 0.192, r: 0.04 };
const GLASSTOFF = glas(0xf4fbff, 0.07, { side: DoubleSide }), FUSSGLAS = glas(0xf2f6f4, 0.2), WEINSTOFF = new MeshPhongMaterial({ color: 0x8e1230, shininess: 90, specular: 0x55202c });
/** Wie hoch steht der Wein im Glas (über dem Tisch), wenn es zu diesem Anteil voll ist? */
export const weinHoehe = (voll) => GLAS.boden + Math.max(0, Math.min(1, voll)) * (GLAS.rand - 0.004 - GLAS.boden);
/** Weinglas im Saal: durchsichtig, zwei goldene Ringe zeigen, wie voll ein Kenner einschenkt. userData.setze(voll): 0 leer bis 1 randvoll */
export function tischglas(von = 0.55, bis = 0.85) {
  const g = new Group(), G_ = GLAS, hk = G_.kegel - G_.boden, v2 = (l) => l.map(([x, y]) => new Vector2(x, y)); g.add(bauen((b) => { b.mit(F.gold); b.dreh([[0.0352, 0.0015], [0.0366, 0.003], [0.0352, 0.0045]], 20); for (const v of [von, bis]) { const y = weinHoehe(v); b.dreh([[G_.r + 0.0009, y - 0.0015], [G_.r + 0.0009, y + 0.0015]], 24); } }, false));
  const kegel = new Mesh(new ConeGeometry(G_.r - 0.002, hk, 20).rotateX(Math.PI).translate(0, hk / 2, 0), WEINSTOFF), saeule = new Mesh(new CylinderGeometry(G_.r - 0.002, G_.r - 0.002, 1, 20).translate(0, 0.5, 0), WEINSTOFF); kegel.position.y = G_.boden; saeule.position.y = G_.kegel; g.add(kegel, saeule);
  const kelch = new Mesh(new LatheGeometry(v2([[0.0052, G_.boden - 0.002], [0.014, G_.boden + 0.004], [G_.r - 0.012, G_.kegel - 0.012], [G_.r - 0.0025, G_.kegel - 0.002], [G_.r, G_.kegel + 0.012], [G_.r, G_.rand]]), 24), GLASSTOFF), fuss = new Mesh(new LatheGeometry(v2([[0.036, 0.002], [0.034, 0.005], [0.018, 0.0085], [0.0075, 0.016], [0.0046, 0.03], [0.0044, 0.062], [0.0062, 0.074], [0.0052, G_.boden - 0.002]]), 16), FUSSGLAS); kelch.renderOrder = fuss.renderOrder = 3; g.add(kelch, fuss);
  g.userData.setze = (voll) => { const h = weinHoehe(voll) - G_.boden; kegel.visible = voll > 0.004; kegel.scale.setScalar(Math.max(0.03, Math.min(1, h / hk))); saeule.visible = h > hk; saeule.scale.y = Math.max(0.0001, h - hk); }; g.userData.setze(0); return g;
}
/** Schaum aus dem Feuerlöscher: sitzt jemandem vor dem Gesicht und auf dem Kopf (im Kopf der Figur, Ursprung am Hals) */
export const schaumhaube = () => bauen((b) => { b.mit(F.weiss); [[0, 0.27, 0.24, 0.13], [-0.12, 0.2, 0.22, 0.11], [0.12, 0.2, 0.22, 0.11], [0, 0.12, 0.25, 0.1], [-0.11, 0.37, 0.13, 0.11], [0.11, 0.37, 0.13, 0.11], [0, 0.43, 0.0, 0.12], [-0.21, 0.3, 0.06, 0.09], [0.21, 0.3, 0.06, 0.09], [0.04, 0.34, 0.27, 0.07]].forEach(([x, y, z, r], i) => b.bei(x, y, z, () => b.kugel(r, 1, 0.1, i + 2))); }, false);
const JACKE = [[0.06, 0.296], [0.148, 0.308], [0.245, 0.293], [0.325, 0.264], [0.427, 0.192]];      // Umriss der Kochjacke (figuren.js: koch): [Höhe, Halbmesser]
const jacke = (y) => { let i = 1; while (i < JACKE.length - 1 && y > JACKE[i][0]) i++; const [y0, r0] = JACKE[i - 1], [y1, r1] = JACKE[i]; return [r0 + ((r1 - r0) * (y - y0)) / (y1 - y0), Math.atan2(r0 - r1, y1 - y0)]; };
/** Fleck auf der Jacke (im Rumpf der Figur): Da hat einen etwas getroffen. Die Kleckse liegen flach auf dem Stoff: [x, Höhe, Grösse, wie weit er hinunterläuft] */
export const jackenfleck = (farbe) => bauen((b) => { b.mit(stoff(farbe)); [[0.02, 0.272, 0.09, 1], [-0.105, 0.225, 0.052, 1], [0.13, 0.235, 0.044, 1], [-0.07, 0.345, 0.04, 1], [0.135, 0.32, 0.028, 1], [0.045, 0.205, 0.026, 1.9], [-0.15, 0.3, 0.02, 1.6]].forEach(([x, y, r, lang], i) => { const [R, schraeg] = jacke(y), z = Math.sqrt(R * R - x * x); b.bei(x, y, z + 0.003, () => { b.drehY(Math.atan2(x, z)); b.drehX(-schraeg); b.mass(1, lang, 0.2); b.kugel(r, 1, 0.16, i + 5); }); }); }, false);
/** Das rote Tablett der Selbstbedienung (lang in z). Der Teller steht in der Mitte, die Tasse in der Ecke (userData.tasse, mit setze(voll)) */
export function schieneTablett() { const g = new Group(), k = kaffeetasse(1); g.add(ding('schienentablett'), k); k.position.set(TABLETT[0] - 0.09, TABLETT[2], TABLETT[1] - 0.09); k.scale.setScalar(0.8); k.rotation.y = 0.7; k.visible = false; g.userData.tasse = k; g.userData.hoch = TABLETT[2]; return g; }
// Die Stange (Goldener Ochsen): ein gerades Bierglas. r: so weit ist es innen, h: so hoch, boden: so dick ist der Boden
export const STANGE = { r: 0.034, h: 0.15, boden: 0.012 };
export const BIERSTOFF = new MeshPhongMaterial({ color: 0xe8a21e, emissive: 0x7a4a08, shininess: 100, specular: 0x6a4a18 }), SCHAUMSTOFF = new MeshPhongMaterial({ color: 0xfff6e0, emissive: 0x8c8676, shininess: 8 });      // leuchten etwas von selbst: In der Stube ist das Licht warm und schwach, da sah das Bier sonst wie Tee aus
/** Bierglas: durchsichtig, mit Innenwand und Boden (man sieht es auch von hinten und von innen). userData.setze(voll, krone): so viel Bier, darüber so viel Schaum (zusammen höchstens 1) */
export function stange(voll = 0, krone = 0) {
  const g = new Group(), S = STANGE, innen = S.h - S.boden - 0.004;
  const wand = new Mesh(new LatheGeometry([new Vector2(0, 0.002), new Vector2(S.r + 0.003, 0), new Vector2(S.r + 0.005, S.h), new Vector2(S.r + 0.002, S.h), new Vector2(S.r, S.boden), new Vector2(0, S.boden)], 18), GLASSTOFF); wand.renderOrder = 3; g.add(wand);
  const bier = new Mesh(new CylinderGeometry(S.r - 0.0008, S.r - 0.0015, 1, 18).translate(0, 0.5, 0), BIERSTOFF), schaum = new Mesh(new CylinderGeometry(S.r - 0.0005, S.r - 0.0008, 1, 18).translate(0, 0.5, 0), SCHAUMSTOFF); bier.position.y = S.boden; g.add(bier, schaum);
  g.userData.setze = (v, k = 0) => { const a = Math.max(0, Math.min(1, v)), c = Math.max(0, Math.min(1 - a, k)); bier.visible = a > 0.01; bier.scale.y = Math.max(0.001, a * innen); schaum.visible = c > 0.01; schaum.position.y = S.boden + a * innen; schaum.scale.y = Math.max(0.001, c * innen + (c > 0.05 ? 0.007 : 0)); }; g.userData.setze(voll, krone); return g;      // eine rechte Krone steht einen Hauch über den Rand
}
/** Kaffeetasse. userData.setze(voll): wie voll (1 = bis zum Rand, mehr läuft über) */
export function kaffeetasse(voll = 0) {
  const g = new Group(); g.add(ding('kaffeetasse'));
  const k = new Mesh(new CylinderGeometry(0.049, 0.045, 0.004, 16), new MeshPhongMaterial({ color: 0x3a1f10, shininess: 120, specular: 0xb08a60 })); g.add(k);
  g.userData.setze = (v) => { k.visible = v > 0.03; k.position.y = 0.02 + Math.min(1, v) * 0.082; k.scale.set(v > 1.02 ? 1.22 : 0.9 + Math.min(1, v) * 0.1, 1, v > 1.02 ? 1.22 : 0.9 + Math.min(1, v) * 0.1); }; g.userData.setze(voll); return g;
}
export const tablett = () => ding('tablett');
export const glocke = () => ding('glocke');
export const butter = () => ding('butter');
export const muehle = () => ding('muehle');
export const serviette = () => ding('serviette');
export const scherben = () => ding('scherben');
/** Pfütze: eine flache, unregelmässige Lache mit Glanzlichtern und ein paar Spritzern */
export function pfuetzeBild(art) {
  if (art === 'erbsen') { const g = new Group(), m = new InstancedMesh(new SphereGeometry(0.017, 8, 6), new MeshPhongMaterial({ color: 0x86b440, shininess: 60 }), 34), h = new Object3D(); for (let i = 0; i < 34; i++) { const w = i * 2.39996, r = 0.05 + 0.4 * Math.sqrt((i * 0.618) % 1); h.position.set(Math.cos(w) * r, 0.017, Math.sin(w) * r * 0.8); h.updateMatrix(); m.setMatrixAt(i, h.matrix); } m.frustumCulled = false; g.add(m); return g; }      // Erbsen am Boden: lauter kleine Kugellager
  const [f, hell] = { wasser: [0xaadbe6, 0xffffff], sauce: [0x8f3d12, 0xe9a05c], wein: [0x8a1a34, 0xe0708a], oel: [0xe0ad3c, 0xfff0b0], kaffee: [0x4a2814, 0xb98a5c], brei: [0xe6d08a, 0xfff6cf], bier: [0xd9a12a, 0xfff3c4], kaese: [0xf0c850, 0xfff3b8] }[art] || [0xaadbe6, 0xffffff], g = new Group(), stoff_ = (c, o, n) => new MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 - n, polygonOffsetUnits: -3 - n });
  const lache = (x, z, r, m, n, w = 1) => { const p = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, q = r * (1 + 0.16 * w * Math.sin(2 * a + n) + 0.11 * w * Math.sin(3 * a + n * 2.1) + 0.05 * w * Math.sin(5 * a + n)); p.push(new Vector2(Math.cos(a) * q, Math.sin(a) * q * 0.78)); } const k = new Mesh(new ShapeGeometry(new Shape(p)), m); k.rotation.x = -Math.PI / 2; k.position.set(x, 0.006 + n * 0.0004, z); k.renderOrder = 1 + n * 0.1; g.add(k); };
  const grund = stoff_(f, art === 'wasser' ? 0.6 : 0.94, 0), glanz = stoff_(hell, 0.5, 2); lache(0, 0, 0.38, grund, 0); for (const [x, z, r] of [[0.5, -0.12, 0.05], [-0.46, 0.2, 0.06], [0.28, 0.36, 0.04]]) lache(x, z, r, grund, 1, 0.4); lache(-0.12, -0.1, 0.09, glanz, 3, 0.5); lache(0.08, -0.17, 0.035, glanz, 4, 0.3); return g;
}
// ---------- Gekaufte Küchengeräte (GERAETE in daten.js). Alle stehen mit y = 0 auf der Theke ----------
const lampe = (x, y, z) => { const l = new Mesh(new SphereGeometry(0.014, 10, 8), new MeshBasicMaterial({ color: 0x2a1512 })); l.position.set(x, y, z); return l; };
export const FRITT = { korb: 0.07, oel: 0.155, mass: 1.15 };      // so hoch liegt der Korbboden, so hoch steht das Öl (im Modell), und so stark ist das Modell vergrössert: Die Zutaten sind ja auch riesig
/** Fritteuse: offene Wanne mit Öl, Korb mit Griff nach vorne (+z). userData.lampe(farbe) */
export function fritteuse() {
  const g = new Group(); g.add(ding('fritteuse'));
  const oel_ = new Mesh(new BoxGeometry(0.376, 0.004, 0.276), new MeshPhongMaterial({ color: 0xe0a82e, transparent: true, opacity: 0.5, shininess: 160, specular: 0xfff0c8, depthWrite: false })); oel_.position.y = FRITT.oel; oel_.renderOrder = 2; const l = lampe(0.12, 0.078, 0.19); g.add(oel_, l);
  g.userData.lampe = (f) => l.material.color.setHex(f); g.scale.setScalar(FRITT.mass); return g;
}
export const SCHNEID = { von: -0.125, mitte: 0.085, hoch: 0.056 };      // das Blech beginnt bei x = von, die Scheiben liegen um x = mitte auf der Höhe hoch
/** Schneidemaschine: roter Sockel, runde Klinge. Die Scheiben landen rechts auf dem langen Blech (eine Gurke ist 38 cm lang). userData.blatt dreht sich, solange sie läuft; Modell und Werkstoff in edel/schneider.js */
export const schneidemaschine = () => maschine('glanz');
/** Geschirrspüler: sitzt unten an der Thekenfront (Ursprung am Scharnier), die Klappe fällt nach −x auf. userData.auf(0…1), userData.teller(n), userData.lampe(farbe) */
export function geschirrspueler(tellerNetz) {
  const g = new Group(), klappe = new Group(), korb = new Group(), B = 0.31, H = 0.56; g.add(ding('spueler')); klappe.add(ding('spueler.klappe'), ding('spueler.korb'));
  klappe.add(korb); g.add(klappe); const l = lampe(-0.014, H + 0.025, B - 0.07); g.add(l);
  g.userData.auf = (a) => { klappe.rotation.z = a * 1.5; korb.visible = a > 0.08; }; g.userData.lampe = (f) => l.material.color.setHex(f);
  g.userData.teller = (n) => { korb.clear(); for (let i = 0; i < n; i++) { const t = tellerNetz(); t.scale.setScalar(0.52); t.position.set(0.155, 0.06 + (i % 3) * 0.14 + 0.03, (i < 3 ? -1 : 1) * 0.14); t.rotation.set(0, 0, 0.12); korb.add(t); } }; g.userData.auf(0); return g;
}
/** Küchenwecker: roter Wecker mit zwei Glocken, Zifferblatt nach vorne (+z) */
export const kuechenwecker = () => ding('wecker');
/** Saucenspender: Flasche mit Pumpe, der Hahn zeigt nach −x (wie die Sauciere) */
export const saucenspender = (farbe = 0x6e2d0c) => ding('spender', farbe);
/** Die Geräte, wie sie in der Lagerhalle stehen, getragen und geworfen werden: Mitte der Standfläche im Ursprung, Vorderseite nach +z. Der Geschirrspüler hat dort ein Gehäuse und eine geschlossene Klappe (in der Küche steckt er in der Theke).
 *  TIEFE: vom Ursprung bis zur Vorderkante. So weit weg vom Bauch trägt man es */
export const GERAETETIEFE = { wecker: 0.04, spender: 0.06, muehle: 0.07, hobel: 0.08, brenner: 0.07, kiste: 0.15, haube: 0.28, schneider: 0.17, fritteuse: 0.2, spueler: 0.29 };
export function geraetBild(was) {
  const g = new Group();
  if (was === 'spueler') { const m = geschirrspueler(); m.rotation.y = P2; m.position.set(0, 0.02, GERAETETIEFE.spueler - 0.01); m.userData.lampe(0x1a1a1a); g.add(ding('lager/gehaeuse'), m); }
  else if (was === 'fritteuse') { const m = fritteuse(); m.position.z = -0.02; g.add(m); }
  else if (was === 'schneider') { const m = schneidemaschine(); m.position.x = -0.06; g.add(m); g.userData.anziehen = m.userData.anziehen; }
  else if (was === 'spender') { const m = saucenspender(); m.position.x = 0.025; g.add(m); } else if (was === 'wecker') g.add(kuechenwecker());
  else if (was === 'hobel') { const h = ding('luxus/hobel'), t = ding('luxus/trueffel'); h.position.y = 0.03; t.position.set(-0.05, 0.05, 0.02); g.add(h, t); }
  else if (was === 'brenner') g.add(brennerAmLager());
  else if (was === 'muehle') g.add(ding('luxus/muehle'));
  else if (was === 'haube') g.add(ding('luxus/haube'));
  else if (was === 'kiste') { const h = new Hummer(); h.children[0].visible = false; h.scale.setScalar(0.6); g.add(ding('luxus/kiste'), h); h.schritt(0.5, { x: 0, y: 0.085, z: 0, w: 1.45, g: 0 }); }      // Er wohnt darin und schaut zu
  return g;
}
/** Hummerbecken: Glas auf der Theke */
export function becken() {
  const g = new Group(); g.add(ding('becken'));
  const w = new Mesh(new BoxGeometry(0.69, 0.27, 0.41), glas(0x8fd3dd, 0.3)); w.position.y = 0.17; w.renderOrder = 2; g.add(w); return g;
}
/** Die zwei Seiten eines Türflügels: dasselbe Modell, einmal gespiegelt (auch hinten sitzen die Bänder am Scharnier). Scharnier bei x=0, Blatt nach +x */
const beidseits = (name, ton, breite, auf) => { const g = new Group(), wie = { x: breite, links: true, ...auf }; g.add(ding(name, ton, wie), ding(name, ton, { ...wie, spiegel: true })); return g; };
const TUERLACK = 0x2f7050;      // das Grün des Hauses
/** Der halbhohe Flügel vorne im Bild: abgeschnitten wie die Wand daneben, damit man darüber hinweg in den Saal sieht. T: { blatt } färbt die Tür eines anderen Orts */
export const halberFluegel = (breite, T = {}) => beidseits('moebel/schwinghalb', T.blatt ?? TUERLACK, breite, { rand: [0.12, 0.2] });
/** Ein Flügel der Schwingtür mit Bullauge. glas: der Werkstoff der Scheibe, sie leuchtet in der Farbe des Raums dahinter. T: { blatt, stahl } die Tür eines anderen Orts: ihre Farbe, und ob die Beschläge aus Stahl sind statt aus Messing.
 *  Das breite Modell geht bis 70 cm. Ist das Blatt etwas schmaler, wird es im Ganzen kleiner: So bleibt das Bullauge rund */
export const tuerfluegel = (breite, hoehe, glas, T = {}) => {
  const schmal = breite < 0.58, k = schmal ? 1 : Math.min(1, breite / 0.7), r = schmal ? 0.122 : 0.207, stahl = T.stahl && schmal, g = beidseits(schmal ? (stahl ? 'moebel/schwingtuerstahl' : 'moebel/schwingtuerschmal') : 'moebel/schwingtuer', T.blatt ?? TUERLACK, breite / k, { y: hoehe / k, rand: schmal ? [0.06, 0.85] : [0.1, 0.85], kern: schmal ? 0.165 : 0.25 });
  const s = new Mesh(new CylinderGeometry(r, r, 0.0535, 28), glas); s.rotation.x = P2; s.position.set(breite / k / 2, hoehe / k - 0.57, 0); g.add(s); g.scale.setScalar(k); return g;
};

// ---------- Mensa: Schalen, Säcke und Kellen ----------
const hilfM = new Object3D();
const MENGE = { erbse: [56, -0.004], hackball: [12, -0.014], stock: [5, 0.002], penne: [22, -0.004] };      // so viele Stücke liegen obenauf, und so tief stecken sie in der Masse
/** Die Farbe dessen, was im Kessel oder in der Schale liegt: von roh nach gar, und angebrannt wird es dunkel */
export function inhaltFarbe(zutat, k = 0.8, b = 0) { const Z = ZUTATEN[zutat], c = new Color(Z.haut).lerp(new Color(Z.gar), Math.min(1, k / 0.8)); if (b > GAR.verbrannt) c.multiplyScalar(0.28); else if (b > 0.75) c.lerp(new Color(0x4a2610), Math.min(0.8, (b - 0.75) * 0.7)); return c; }
/**
 * Was in einer Schale oder einem Kessel liegt: eine Masse in der Farbe der Zutat, obenauf einzelne Stücke. form: [halbe Breite, halbe Tiefe] oder ein Halbmesser.
 * Der Ursprung liegt am Boden. userData.setze(zutat, n, voll, tief, k, b): n Portionen von «voll», das Gefäss ist «tief»
 */
export function inhalt(form) {
  const g = new Group(), rund = typeof form === 'number', masse = new Mesh(rund ? new CylinderGeometry(form, form * 0.56, 1, 36).translate(0, -0.5, 0) : new BoxGeometry(form[0] * 2, 1, form[1] * 2).translate(0, -0.5, 0), new MeshPhongMaterial({ shininess: 26, specular: 0x554433 })); g.add(masse); let stuecke = null, art = null, sig = ''; g.visible = false;
  // Den Boden der Füllung an den eingezogenen Schalenboden anpassen.
  // Oben wächst der Querschnitt mit dem Füllstand.
  const rand = rund ? null : masse.geometry.attributes.position;
  const weite = (hoehe) => {
    const einzug = SCHALE.einzug * Math.max(0, 1 - hoehe / (SCHALE.h - 0.006));
    for (let i = 0; i < rand.count; i++) {
      const d = rand.getY(i) < 0 ? SCHALE.einzug : einzug;
      rand.setX(i, Math.sign(rand.getX(i)) * (form[0] - d));
      rand.setZ(i, Math.sign(rand.getZ(i)) * (form[1] - d));
    }
    rand.needsUpdate = true;
  };
  g.userData.setze = (zutat, n = 0, voll = 8, tief = 0.13, k = 0.8, b = 0) => {
    g.visible = !!zutat && n > 0.02; if (!g.visible) return;
    if (art !== zutat) {
      if (stuecke) { g.remove(stuecke); stuecke.geometry.dispose(); } art = zutat; sig = ''; const [zahl, sinkt] = MENGE[zutat] || [12, 0], st = neuesStueck(1, zutat, 0), m = stueckNetz(st); stuecke = new InstancedMesh(m.geometry, ESSEN, zahl); stuecke.frustumCulled = false; Object.assign(stuecke.userData, { m, st, zahl }); g.add(stuecke);
      for (let i = 0; i < zahl; i++) { const u = (i * 0.618034) % 1, v = (i * 0.754877) % 1, w = i * 2.39996; if (rund) { const r = (form - 0.05) * Math.sqrt((i + 0.5) / zahl); hilfM.position.set(Math.cos(w) * r, sinkt, Math.sin(w) * r); } else { const rd = zutat === 'stock' ? 0.085 : 0.052; hilfM.position.set((u * 2 - 1) * (form[0] - rd), sinkt, (v * 2 - 1) * (form[1] - rd)); } hilfM.rotation.set(zutat === 'stock' ? 0 : zutat === 'penne' ? (u - 0.5) * 0.5 : i * 1.3, i * 2.1, zutat === 'stock' || zutat === 'penne' ? 0 : i * 0.7); hilfM.updateMatrix(); stuecke.setMatrixAt(i, hilfM.matrix); }
      stuecke.instanceMatrix.needsUpdate = true;
    }
    const s = k.toFixed(1) + '|' + b.toFixed(1); if (sig !== s) { sig = s; const st = stuecke.userData.st; st.k = k; st.b = st.b.map(() => b); faerben(stuecke.userData.m, st); masse.material.color.copy(inhaltFarbe(zutat, k, b)); }
    const h = Math.max(0.01, tief * (0.1 + 0.82 * Math.min(1, n / voll)));
    if (rund) {
      // Bei kleinen Resten ist der Kessel nahe dem Boden schmaler.
      const breit = Math.min(1, 0.56 + h * 2.55);
      masse.scale.x = masse.scale.z = stuecke.scale.x = stuecke.scale.z = breit;
    } else if (masse.scale.y !== h) weite(h);
    masse.scale.y = h; masse.position.y = h; stuecke.position.y = h; stuecke.count = Math.max(1, Math.round(stuecke.userData.zahl * Math.min(1, n / 1.2)));
  };
  return g;
}
/** Einsatzschale aus Blech mit dem, was drin ist. Der Ursprung liegt in der Mitte auf der Höhe ihres Rands. userData.setze(schale, voll): schale = { zutat, n, k, b } oder nichts */
export function gnSchale() {
  const g = new Group(), i = inhalt([SCHALE.b - 0.008, SCHALE.t - 0.008]); i.position.y = -SCHALE.h + 0.006; g.add(ding('mensa/gnschale'), i);
  g.userData.setze = (d, voll = 8) => i.userData.setze(d?.zutat, d?.n || 0, voll, SCHALE.h - 0.016, d?.k, d?.b); return g;
}
/** Was man aus dem Vorrat der Mensa holt: der Sack Erbsen (tiefgekühlt), der Papiersack Kartoffelflocken, die Kiste Hackbällchen, der Sack Penne. Steht auf y = 0 */
export const sackBild = (zutat) => ding({ hackball: 'mensa/fleischkiste', erbse: 'mensa/erbsensack', stock: 'mensa/flockensack' }[zutat] || 'mensa/pennesack');
/** Schöpfkelle: Der Ursprung liegt in der Mitte der Schöpfe auf der Höhe ihres Rands, der Stiel zeigt nach +x und nach oben. userData.lade(zutat, k, b): was drin liegt, oder nichts */
export function schoepfkelle() {
  const g = new Group(), r = 0.058, voll = new Mesh(new SphereGeometry(r - 0.004, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new MeshPhongMaterial({ shininess: 30 })); voll.scale.y = 0.42; voll.position.y = -0.012; voll.visible = false;
  g.add(ding('schoepfkelle'), voll);
  g.userData.lade = (was, k, b) => { voll.visible = was != null; if (typeof was === 'number') voll.material.color.setHex(was); else if (was) voll.material.color.copy(inhaltFarbe(was, k, b)); }; return g;      // was: eine Zutat oder eine Farbe (Sauce)
}
/** Käsereibe mit einem Stück Käse: für den Reibkäse über den Penne. Der Ursprung liegt unten an der Reibe */
export const kaesereibe = () => ding('reibe');
