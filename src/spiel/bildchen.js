// Kleine Bilder für Zettel, Werkzeuge und die Zeitung: Wir fotografieren dafür einfach die echten 3D-Modelle.
import { Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Box3, Vector3, Group } from 'three';
import { neuesStueck, drehungUm } from '../gemeinsam/form.js';
import { stoff } from '../gemeinsam/bau.js';
import { bauen } from './stoffe.js';
import { stueckNetz, petersilie, TellerBild, hatDressing, tellerNetz } from './essen.js';
import { fotoFlammen } from './flammen.js';
import { Figur, Hummer, kerze } from './figuren.js';
import * as G from './geraete.js';
import { sammlungDa } from './edel/dinge.js';
import { PLAN, amOrt } from '../gemeinsam/grundriss.js';
import { datenVon, gerichteVon, regeln } from '../gemeinsam/orte/index.js';
import { GERAETE, WIRTE } from '../gemeinsam/daten.js';
import { scheite, caquelon } from './orte/huette/dinge.js';      // Berghütte

const szene = new Scene(), kamera = new PerspectiveCamera(24, 1, 0.05, 40), licht = new DirectionalLight(0xfff0d4, 2.4);
szene.add(new HemisphereLight(0xffe6c8, 0x9a5c38, 2.3), licht, licht.target); licht.castShadow = true; licht.shadow.intensity = 0; licht.position.set(-1.5, 3, 2.4);     // gleiche Lichter wie im Spiel, dann passen die Shader schon

/** Fotografiert ein Objekt: liefert eine Bildadresse (PNG mit durchsichtigem Grund) */
export function foto(welt, o, { gross = 128, von = [0.25, 0.75, 1], weit = 1.08, kasten } = {}) {
  o.userData.anziehen?.(welt.r); szene.add(o); o.updateMatrixWorld(true); const k = kasten || new Box3().setFromObject(o), m = k.getCenter(new Vector3()), r = k.getSize(new Vector3()).length() / 2, d = (r * weit) / Math.sin((12 * Math.PI) / 180), v = new Vector3(...von).normalize();
  kamera.position.copy(m).addScaledVector(v, d); kamera.near = Math.max(0.01, d - r * 3); kamera.far = d + r * 4; kamera.updateProjectionMatrix(); kamera.lookAt(m);
  const R = welt.r, pr = R.getPixelRatio(), s = Math.min(gross / pr, R.domElement.width / pr, R.domElement.height / pr), alt = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); R.setScissorTest(true); R.setScissor(0, 0, s, s); R.setViewport(0, 0, s, s); R.clear(); R.render(szene, kamera);
  const c = document.createElement('canvas'); c.width = c.height = gross; const px = Math.round(s * pr); c.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - px, px, px, 0, 0, gross, gross);
  R.setScissorTest(false); welt.schaerfe(); R.shadowMap.autoUpdate = alt; szene.remove(o); return c.toDataURL('image/png');
}
const stueck = (z, v = 0, mehr = {}) => Object.assign(neuesStueck(1, z, v), mehr), netz = (st, q) => { const m = stueckNetz(st); if (q) m.quaternion.fromArray(q); const g = new Group(); g.add(m); return g; };
const schraeg = (o, x, y, z) => { const g = new Group(); o.rotation.set(x, y, z); g.add(o); return g; };
// ---------- Bilder für die Abendkarten: kleine Szenen aus denselben Modellen ----------
const gr = (...l) => { const g = new Group(); g.add(...l); return g; }, an = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); return o; };
const figur = (art, o = {}, mal = 24) => { const f = new Figur(art); f.t = 1; f.blinzel = 2; for (let i = 0; i < mal; i++) f.schritt(0.03, { x: 0, y: 0, z: 0, w: 0, ...o }); f.schatten.visible = false; f.position.set(0, 0, 0); return gr(f); };
const tasse = () => bauen((b) => { b.mit(stoff(0xfdf8ee, { art: 'glanz' })).dreh([[0.16, 0], [0.2, 0.015], [0.2, 0.025], [0.07, 0.02]], 18, { boden: true }); b.dreh([[0.07, 0.02], [0.12, 0.08], [0.13, 0.17], [0.118, 0.17], [0.108, 0.13]], 18); b.mit(stoff(0x3a1a0c, { art: 'glanz' })).dreh([[0.11, 0.135], [0, 0.136]], 18); b.mit(stoff(0xfdf8ee, { art: 'glanz' })).rohr([[0.12, 0.14, 0], [0.18, 0.14, 0], [0.19, 0.09, 0], [0.11, 0.07, 0]], 0.014, 6); });
const lok = () => bauen((b) => {
  const R = stoff(0xb3262d, { art: 'glanz' }), S = stoff(0x2b2a30, { art: 'glanz' }), G1 = stoff(0xf0b03c, { art: 'metall' }), L = stoff(0xfff0b8, { leucht: 3 }); b.mit(S).kasten(-0.5, 0.16, -1.2, 0.5, 0.3, 0.42, 0.03); b.mit(R).kasten(-0.56, 0.2, 0.36, 0.56, 0.36, 0.48, 0.03);
  b.bei(0, 0.72, 0.3, () => { b.drehX(Math.PI / 2); b.mit(S).dreh([[0.42, -1.2], [0.42, 0]], 22, { boden: true }); b.mit(G1).dreh([[0.43, -0.05], [0.44, 0], [0.4, 0.03]], 22); b.mit(S).dreh([[0.4, 0.02], [0.3, 0.07], [0, 0.09]], 22); b.mit(R).dreh([[0.16, 0.085], [0.14, 0.11], [0, 0.115]], 18); }); b.mit(L).bei(0, 1.06, 0.36, () => { b.drehX(Math.PI / 2); b.dreh([[0.12, 0], [0.11, 0.05], [0, 0.07]], 16); }); for (const s of [-1, 1]) b.mit(L).bei(s * 0.36, 0.44, 0.46, () => { b.drehX(Math.PI / 2); b.dreh([[0.075, 0], [0.07, 0.04], [0, 0.05]], 14); });
  b.mit(S).bei(0, 1.1, -0.05, () => b.dreh([[0.1, 0], [0.1, 0.22], [0.17, 0.4], [0.15, 0.41], [0.08, 0.3]], 14)); b.mit(G1).bei(0, 1.1, -0.5, () => b.dreh([[0.14, 0], [0.13, 0.12], [0, 0.2]], 14)); for (const s of [-1, 1]) for (const z of [0.12, -0.42, -0.96]) b.bei(s * 0.5, 0.2, z, () => { b.drehZ(Math.PI / 2); b.mit(R).zylinder(0.2, 0.2, 0.07, 16); b.mit(G1).zylinder(0.05, 0.05, 0.11, 8); });
  for (let i = -3; i <= 3; i++) b.mit(R).rohr([[i * 0.15, 0.22, 0.48], [i * 0.17, 0.03, 0.72]], 0.025, 5); const r = [[0, 1.75, -0.05, 0.16], [0.14, 2, -0.12, 0.21], [-0.06, 2.2, -0.1, 0.2], [0.3, 2.3, -0.2, 0.17]]; for (const [x, y, z, k] of r) b.mit(stoff(0xe9e2da)).bei(x, y, z, () => b.kugel(k, 2, 0.04, 4));
});
const KARTENBILD = {
  mond: () => gr(an(bauen((b) => { b.mit(stoff(0xf7ecc4, { leucht: 0.35 })).kugel(0.78, 3, 0.004); b.mit(stoff(0xe2d3a0)); for (const [x, y, r] of [[-0.3, 0.35, 0.16], [0.3, -0.12, 0.2], [-0.12, -0.36, 0.12], [0.12, 0.42, 0.09]]) b.bei(x, y, Math.sqrt(0.6 - x * x - y * y) - 0.005, () => { b.mass(1, 1, 0.2); b.kugel(r, 2, 0.02); }); }), 0.42, 1.5, -1.1), an(figur('koch0', { fliegt: true, dreh: 0 }), -0.18, 0.62, 0, 0.1, 0.35, -0.55), an(netz(stueck('kartoffel')), 0.62, 0.72, 0.2, 0.4, 0.3, 0.2, 1.7), an(netz(stueck('steak', 1, { k: 0.9, b: [0.8, 0.8, 0.9, 0.9, 0.8, 0.8] })), -0.72, 1.62, 0, 1.1, 0, 0.4, 1.7), an(netz(stueck('tomate')), 0.1, 0.42, 0.3, 0.4, 0, 0.5, 1.5)),
  seife: () => gr(an(figur('koch2', { liegt: true }, 60), 0, 0.02, 0.2, 0, -1.25, 0), an(G.pfuetzeBild('wasser'), 0, 0, 0.15, 0, 0.4, 0, 1.75), an(bauen((b) => { b.mit(stoff(0xf7a8bd, { art: 'glanz' })).kasten(-0.17, 0, -0.1, 0.17, 0.11, 0.1, 0.04); }), 0.78, 0.04, 0.62, 0.1, 0.5, 0.15), an(bauen((b) => { const m = stoff(0xd8f2fa, { art: 'glanz' }); for (const [x, y, z, r] of [[0.75, 0.35, 0.5, 0.09], [0.92, 0.56, 0.4, 0.06], [0.6, 0.62, 0.3, 0.05], [-0.7, 0.5, 0.4, 0.08], [-0.55, 0.8, 0.2, 0.055]]) b.mit(m).bei(x, y, z, () => b.kugel(r, 2, 0)); }), 0, 0, 0)),
  riesen: () => gr(an(figur('koch3', { staunt: true, w: 0.5 }), -0.52, 0, 0.15), an(netz(stueck('karotte')), 0.42, 0.98, -0.1, 0.1, 0.4, -1.45 - Math.PI, 5), an(netz(stueck('tomate')), 0.95, 0.34, 0.3, 0, 0.5, 0.1, 4.8)),
  zwillinge: () => gr(an(figur('baron', { w: 0.12 }), -0.44, 0, 0), an(figur('baron', { w: -0.12 }), 0.44, 0, 0)),
  zug: () => an(lok(), 0, 0, 0, 0, -0.5, 0),
  espresso: () => gr(an(figur('koch1', { panik: true }, 9), 0, 0, -0.35), ...[[-0.62, 0, 0.35], [-0.2, 0, 0.55], [0.24, 0, 0.52], [0.64, 0, 0.3], [0.02, 0.17, 0.53]].map(([x, y, z], i) => an(tasse(), x, y, z, 0, i * 1.3, 0.04 * (i % 3 - 1), 1.15))),
  band: () => gr(an(figur('koch0', { geht: true, w: -0.9, rennt: true }), -0.72, 0, 0, 0, 0, 0.22), an(figur('koch1', { geht: true, w: 0.9, rennt: true }), 0.72, 0, 0, 0, 0, -0.22), bauen((b) => b.mit(stoff(0xe0455a, { art: 'glanz' })).rohr(Array.from({ length: 13 }, (_, i) => [-0.62 + i * 0.1033, 0.56 - 0.07 * Math.sin((i / 12) * Math.PI), 0.16]), 0.032, 8))),
  dunkel: () => { const f = figur('koch3', { staunt: true, w: 0.2 }), k = kerze(); f.children[0].hut.add(k); k.position.y = 0.325; return gr(f); },
};
const KARTENBLICK = { mond: [[0, 0.1, 1], 0.92], seife: [[0.1, 0.75, 1], 0.95], riesen: [[0, 0.18, 1], 0.92], zwillinge: [[0, 0.12, 1], 0.95], zug: [[0, 0.25, 1], 0.94], espresso: [[0, 0.42, 1], 0.93], band: [[0, 0.16, 1], 0.95], dunkel: [[0, 0.1, 1], 0.95] };
const REZEPTE = {
  steak: [() => netz(stueck('steak', 1, { k: 0.9, b: [0.8, 0.8, 0.9, 0.9, 0.8, 0.8] })), { von: [0.1, 1.2, 0.8] }], kartoffel: [() => netz(stueck('kartoffel'), drehungUm([0, 1, 0.3], 0.6))], karotte: [() => netz(stueck('karotte'), drehungUm([0, 1, 0], 0.75)), { von: [0, 1.3, 0.7] }], tomate: [() => netz(stueck('tomate')), { von: [0.2, 0.8, 1] }], gurke: [() => netz(stueck('gurke'), drehungUm([0, 1, 0], 0.7)), { von: [0, 1.2, 0.8] }], zwiebel: [() => netz(stueck('zwiebel')), { von: [0.2, 0.5, 1] }],
  schnitzel: [() => netz(stueck('schnitzel', 0, { k: 1, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] })), { von: [0.1, 1.2, 0.8] }], wurst: [() => netz(stueck('wurst', 0, { k: 1, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] }), drehungUm([0, 1, 0], 0.5)), { von: [0, 1.1, 0.9] }], zitrone: [() => netz(stueck('zitrone')), { von: [0.3, 0.9, 1] }], kartoffelsalat: [() => netz(stueck('kartoffelsalat')), { von: [0.2, 0.9, 1] }],
  hackball: [() => netz(stueck('hackball', 0, { k: 1, b: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6] })), { von: [0.2, 0.7, 1] }], erbse: [() => { const g = new Group(); for (const [x, y, z] of [[-0.02, 0, 0], [0.018, 0, 0.006], [0, 0, -0.03], [0.002, 0.026, -0.008]]) { const m = netz(stueck('erbse', 0, { k: 1 })); m.position.set(x, y, z); g.add(m); } return g; }, { von: [0.2, 0.8, 1] }], stock: [() => netz(stueck('stock', 0, { k: 1 })), { von: [0.2, 0.7, 1] }], penne: [() => { const g = new Group(); for (const [x, z, w] of [[0, -0.02, 0.4], [0.01, 0.02, -0.5]]) { const m = netz(stueck('penne', 0, { k: 1 }), drehungUm([0, 1, 0], w)); m.position.set(x, 0, z); g.add(m); } return g; }, { von: [0, 1.2, 0.8] }],
  tomatensauce: [() => { const k = G.schoepfkelle(); k.userData.lade(0xc2371c); return schraeg(k, 0, 0, -0.5); }, { von: [0.3, 0.9, 1] }], kaese: [() => G.kaesereibe(), { von: [0.5, 0.3, 1] }],
  ketchup: [() => schraeg(G.ketchupflasche(), 0, 0, 1.15), { von: [0.2, 0.35, 1] }], senf: [() => schraeg(G.ketchupflasche(0xd9a320), 0, 0, 1.15), { von: [0.2, 0.35, 1] }], buerli: [() => netz(stueck('buerli')), { von: [0.2, 0.8, 1] }], kaffee: [() => G.kaffeetasse(0.95), { von: [0.3, 0.7, 1] }],
  ei: [() => netz(stueck('ei')), { von: [0.2, 0.8, 1] }], spiegelei: [() => netz(stueck('spiegelei', 0, { k: 0.9 })), { von: [0.1, 1.3, 0.7] }], brot: [() => netz(stueck('brot')), { von: [0.3, 0.8, 1] }], kaesekeil: [() => netz(stueck('kaese')), { von: [0.4, 0.8, 1] }], scheit: [() => scheite(3), { von: [0.5, 0.6, 1] }], caquelon: [() => caquelon(), { von: [0.2, 0.7, 1] }],      // Berghütte
  roesti: [() => netz(stueck('roesti', 0, { k: 1, b: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6] })), { von: [0.1, 1.1, 0.8] }], hoernli: [() => { const g = new Group(); for (const [x, z, w] of [[-0.02, -0.015, 0.4], [0.02, 0.01, -0.6], [0, 0.035, 1.3]]) { const m = netz(stueck('hoernli', 0, { k: 1 })); m.position.set(x, 0, z); m.rotation.y = w; g.add(m); } return g; }, { von: [0.2, 0.9, 1] }], apfelmus: [() => netz(stueck('apfelmus')), { von: [0.2, 0.8, 1] }], bier: [() => G.stange(0.74, 0.2), { von: [0.3, 0.45, 1] }],      // Goldener Ochsen
  sauce: [() => G.sauciere(), { von: [0.1, 0.75, 1] }], dressing: [() => G.sauciere(0xe9cf7a), { von: [0.1, 0.75, 1] }], salz: [() => G.salzstreuer(), { von: [0.3, 0.5, 1] }], gruen: [() => petersilie(), { von: [0, 1.6, 0.7] }], messer: [() => schraeg(G.messer(), 1.35, 0, -0.75), { von: [0, 0, 1] }], teller: [() => G_teller(), { von: [0, 1, 0.8] }],
  fritteuse: [() => G.fritteuse(), { von: [0.5, 0.7, 1] }], schneider: [() => G.schneidemaschine(), { von: [0.6, 0.5, 1] }], wecker: [() => G.kuechenwecker(), { von: [0.25, 0.25, 1] }], spender: [() => G.saucenspender(), { von: [-0.3, 0.3, 1] }], hobel: [() => G.geraetBild('hobel'), { von: [0.35, 0.9, 1] }], brenner: [() => G.geraetBild('brenner'), { von: [0.1, 0.12, 1] }], kiste: [() => G.geraetBild('kiste'), { von: [0.4, 0.75, 1] }], muehle: [() => schraeg(G.geraetBild('muehle'), 0, 0.3, -0.7), { von: [0.2, 0.2, 1] }], spueler: [() => { const g = G.geschirrspueler(tellerNetz); g.userData.teller(6); g.userData.auf(1); return g; }, { von: [-1, 0.6, 0.8] }],
  hummer: [() => { const h = new Hummer(); h.children[0].visible = false; h.schritt(0.016, { x: 0, y: 0, z: 0, w: 0.6, g: 0 }); return h; }, { von: [0, 0.9, 1] }], loescher: [() => G.loescher(), { von: [0.4, 0.4, 1] }], mopp: [() => G.mopp(), { von: [0.3, 0.3, 1] }], wein: [() => schraeg(G.weinflasche(), 0, 0, -0.32), { von: [0.25, 0.3, 1] }],
};
Object.assign(REZEPTE, { broetli: [() => netz(stueck('broetli')), { von: [0.2, 0.8, 1] }], torte: [() => netz(stueck('torte')), { von: [0.3, 0.9, 1] }] });      // Speisewagen
const G_teller = () => { const t = new TellerBild(); t.zeige({ teile: [], sauce: [], gruen: [] }); return t; };
/** Das Gesicht eines Gasts, samt Hut und Schultern, egal wie gross er ist: die Verpächter an der Einsatztafel */
function gesicht(welt, art) {
  const f = new Figur(art); for (let i = 0; i < 20; i++) f.schritt(0.03, { x: 0, y: 0, z: 0, w: 0.3 }); f.schatten.visible = false; f.updateMatrixWorld(true); const k = new Box3().setFromObject(f.kopf), m = k.getCenter(new Vector3()), h = Math.max(k.max.y - k.min.y, (k.max.x - k.min.x) * 0.9), r = h * 0.6;
  return foto(welt, f, { gross: 160, kasten: new Box3(new Vector3(m.x - r, k.max.y + h * 0.05 - r * 2, m.z - 0.1), new Vector3(m.x + r, k.max.y + h * 0.05, m.z + 0.1)), von: [0, 0.1, 1], weit: 0.72 });
}
const fertig = new Map();
export function bildchen(welt, name) {
  if (name === 'kaese' && PLAN.HOLZOFEN) name = 'kaesekeil';      // Berghütte: Käse ist dort ein Keil vom Rad (in der Mensa: die Reibe)
  if (fertig.has(name)) return fertig.get(name); let b; if (name.startsWith('m-')) { const n = name.slice(2), [von, weit] = KARTENBLICK[n]; b = foto(welt, KARTENBILD[n](), { gross: 300, von, weit }); } else if (name.startsWith('koch')) { const f = new Figur(name); for (let i = 0; i < 20; i++) f.schritt(0.03, { x: 0, y: 0, z: 0, w: 0.25 }); f.children[0].visible = false; b = foto(welt, f, { gross: 160, kasten: new Box3(new Vector3(-0.42, 0.62, -0.3), new Vector3(0.42, 1.62, 0.3)), von: [0, 0.12, 1], weit: 0.86 }); } else if (name.startsWith('wirt-')) b = gesicht(welt, name.slice(5)); else { const [f, o] = REZEPTE[name] || REZEPTE.teller; b = foto(welt, f(), o); }
  if (sammlungDa('dinge') && sammlungDa('luxus') && sammlungDa(PLAN.id)) fertig.set(name, b); return b;      // Fehlen noch Dinge des Orts, wird später noch einmal fotografiert
}
/** Alle Bildchen, die an einem Ort auf Zetteln, Werkzeugen, Karten und im Geräteladen vorkommen, als Arbeiten: Jede fotografiert eines. So liegen sie bereit, statt mitten im Spiel (ein neuer Zettel!) aufzuhalten */
export function bildchenVoraus(welt, ort) {
  const alt = PLAN.id, P = amOrt(ort), R = regeln(ort), D = datenVon(ort); amOrt(alt); if (P.HALLE) return [...Object.keys(GERAETE), 'koch0', 'koch1', 'koch2', 'koch3', ...Object.values(WIRTE).map((v) => 'wirt-' + v.figur)].map((n) => () => bildchen(welt, n));      // Lagerhalle: die Ladeliste, die Mannschaft und die Verpächter
  const l = new Set([...gerichteVon(ort).flatMap((g) => D.GERICHTE[g].teile.map((t) => t.z)), 'sauce', 'dressing', 'salz', 'gruen', 'messer', 'teller', P.TUNKE?.art, P.TUNKE2?.art, R.getraenk === 'kaffee' && 'kaffee', R.getraenk === 'zapf' && 'bier', ...R.laden, 'koch0', 'koch1', 'koch2', 'koch3', ...(R.karten ? Object.keys(KARTENBILD).map((n) => 'm-' + n) : [])]);
  return [...l].filter(Boolean).map((n) => () => { const da = PLAN.id; amOrt(ort); try { bildchen(welt, n); } finally { amOrt(da); } });
}
/** Ein servierter Teller für das Album der Zeitung, von schräg oben (so wie ihn der Gast sah) */
export function tellerFoto(welt, teller) { const t = new TellerBild(); t.zeige(teller, hatDressing(teller.teile)); if (teller.flamme > 1) fotoFlammen(t); const b = foto(welt, t, { gross: 240, von: [0, 1.25, 1], weit: 0.8, kasten: new Box3(new Vector3(-0.29, 0, -0.29), new Vector3(0.29, 0.06, 0.29)) }); return b; }
