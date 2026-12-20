// Kleine Bilder für Zettel, Werkzeuge und die Zeitung: Wir fotografieren dafür einfach die echten 3D-Modelle.
import { Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Box3, Vector3, Group } from 'three';
import { neuesStueck, drehungUm } from '../gemeinsam/form.js';
import { stueckNetz, petersilie, TellerBild, hatDressing } from './essen.js';
import { Figur, Hummer } from './figuren.js';
import * as G from './geraete.js';

const szene = new Scene(), kamera = new PerspectiveCamera(24, 1, 0.05, 40), licht = new DirectionalLight(0xfff0d4, 2.4);
szene.add(new HemisphereLight(0xffe6c8, 0x9a5c38, 2.3), licht, licht.target); licht.castShadow = true; licht.shadow.intensity = 0; licht.position.set(-1.5, 3, 2.4);     // gleiche Lichter wie im Spiel, dann passen die Shader schon

/** Fotografiert ein Objekt: liefert eine Bildadresse (PNG mit durchsichtigem Grund) */
export function foto(welt, o, { gross = 128, von = [0.25, 0.75, 1], weit = 1.08, kasten } = {}) {
  szene.add(o); o.updateMatrixWorld(true); const k = kasten || new Box3().setFromObject(o), m = k.getCenter(new Vector3()), r = k.getSize(new Vector3()).length() / 2, d = (r * weit) / Math.sin((12 * Math.PI) / 180), v = new Vector3(...von).normalize();
  kamera.position.copy(m).addScaledVector(v, d); kamera.near = Math.max(0.01, d - r * 3); kamera.far = d + r * 4; kamera.updateProjectionMatrix(); kamera.lookAt(m);
  const R = welt.r, pr = R.getPixelRatio(), s = Math.min(gross / pr, R.domElement.width / pr, R.domElement.height / pr), alt = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); R.setScissorTest(true); R.setScissor(0, 0, s, s); R.setViewport(0, 0, s, s); R.clear(); R.render(szene, kamera);
  const c = document.createElement('canvas'); c.width = c.height = gross; const px = Math.round(s * pr); c.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - px, px, px, 0, 0, gross, gross);
  R.setScissorTest(false); R.setViewport(0, 0, welt.b, welt.h); R.shadowMap.autoUpdate = alt; szene.remove(o); return c.toDataURL('image/png');
}
const stueck = (z, v = 0, mehr = {}) => Object.assign(neuesStueck(1, z, v), mehr), netz = (st, q) => { const m = stueckNetz(st); if (q) m.quaternion.fromArray(q); const g = new Group(); g.add(m); return g; };
const schraeg = (o, x, y, z) => { const g = new Group(); o.rotation.set(x, y, z); g.add(o); return g; };
const REZEPTE = {
  steak: [() => netz(stueck('steak', 1, { k: 0.9, b: [0.8, 0.8, 0.9, 0.9, 0.8, 0.8] })), { von: [0.1, 1.2, 0.8] }], kartoffel: [() => netz(stueck('kartoffel'), drehungUm([0, 1, 0.3], 0.6))], karotte: [() => netz(stueck('karotte'), drehungUm([0, 1, 0], 0.75)), { von: [0, 1.3, 0.7] }], tomate: [() => netz(stueck('tomate')), { von: [0.2, 0.8, 1] }], gurke: [() => netz(stueck('gurke'), drehungUm([0, 1, 0], 0.7)), { von: [0, 1.2, 0.8] }], zwiebel: [() => netz(stueck('zwiebel')), { von: [0.2, 0.5, 1] }],
  sauce: [() => G.sauciere(), { von: [0.1, 0.75, 1] }], dressing: [() => G.sauciere(0xe9cf7a), { von: [0.1, 0.75, 1] }], salz: [() => G.salzstreuer(), { von: [0.3, 0.5, 1] }], gruen: [() => petersilie(), { von: [0, 1.6, 0.7] }], messer: [() => schraeg(G.messer(), 1.35, 0, -0.75), { von: [0, 0, 1] }], teller: [() => G_teller(), { von: [0, 1, 0.8] }],
  hummer: [() => { const h = new Hummer(); h.children[0].visible = false; h.schritt(0.016, { x: 0, y: 0, z: 0, w: 0.6, g: 0 }); return h; }, { von: [0, 0.9, 1] }], loescher: [() => G.loescher(), { von: [0.4, 0.4, 1] }], mopp: [() => G.mopp(), { von: [0.3, 0.3, 1] }],
};
const G_teller = () => { const t = new TellerBild(); t.zeige({ teile: [], sauce: [], gruen: [] }); return t; };
const fertig = new Map();
export function bildchen(welt, name) {
  if (fertig.has(name)) return fertig.get(name); let b; if (name.startsWith('koch')) { const f = new Figur(name); for (let i = 0; i < 20; i++) f.schritt(0.03, { x: 0, y: 0, z: 0, w: 0.25 }); f.children[0].visible = false; b = foto(welt, f, { gross: 160, kasten: new Box3(new Vector3(-0.42, 0.62, -0.3), new Vector3(0.42, 1.62, 0.3)), von: [0, 0.12, 1], weit: 0.86 }); } else { const [f, o] = REZEPTE[name] || REZEPTE.teller; b = foto(welt, f(), o); }
  fertig.set(name, b); return b;
}
/** Ein servierter Teller für das Album der Zeitung, von schräg oben (so wie ihn der Gast sah) */
export function tellerFoto(welt, teller) { const t = new TellerBild(); t.zeige(teller, hatDressing(teller.teile)); const b = foto(welt, t, { gross: 240, von: [0, 1.25, 1], weit: 0.8, kasten: new Box3(new Vector3(-0.29, 0, -0.29), new Vector3(0.29, 0.06, 0.29)) }); return b; }
