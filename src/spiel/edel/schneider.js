// Die Schneidemaschine in schön: 600 Dreiecke, zwei Netze, ein Werkstoff.
// Ein Werkstoff für die ganze Maschine: Farbe, Rauheit, Metall und Normalmap liegen in einem kleinen Bild, das schneider-bild.js rechnet.
import { BufferAttribute, BufferGeometry, DataTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { DATEN } from './schneider-modell.js';
import { umgebung } from './umgebung.js';
import { schneiderbilder } from './schneider-bild.js';
import { schneiderAuspacken } from '../nebenan.js';

function werkstoff(b, o = {}) {
  const bild = (d, srgb) => { const t = new DataTexture(d, b.n, b.n); if (srgb) t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }, orm = bild(b.orm);
  return new MeshStandardMaterial({ map: bild(b.farbe, true), normalMap: bild(b.normal), roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, ...o });
}
const stoffe = {}, NACKT = new MeshStandardMaterial({ color: 0xb01c22, roughness: 0.4 });
export function spiegelnEdel(hell) { for (const s of Object.values(stoffe)) s.envMapIntensity = 0.8 * (0.2 + 0.8 * hell); }
const kleid = (look, b, r) => (stoffe[look] ||= werkstoff(b, { envMap: umgebung(r), envMapIntensity: 0.8 }));
/** Rechnet Farbe, Relief und Spiegelung im Voraus, in einem eigenen Thread. Danach geht anziehen sofort */
export const maschineVoraus = async (r, look = 'glanz') => { if (!stoffe[look]) kleid(look, await schneiderAuspacken(look), r); };
/** Baut die Maschine. userData.blatt dreht sich. userData.anziehen(renderer): mit Farbe, Relief und Spiegelung. War maschineVoraus noch nicht da, rechnet es sie hier (einmal, rund 0,1 Sekunden) */
export function maschine(look = 'glanz') {
  const roh = Uint8Array.from(atob(DATEN), (c) => c.charCodeAt(0)).buffer, [e1, i1, e2, i2] = new Uint16Array(roh, 0, 4); let o = 8; const nimm = (T, n) => { const a = new T(roh, o, n); o += n * T.BYTES_PER_ELEMENT; o += o % 2; return a; };
  const netz = (e, i) => { const g = new BufferGeometry(), p = nimm(Int16Array, e * 3), u = nimm(Uint16Array, e * 2), x = nimm(Uint16Array, i), n = nimm(Int8Array, e * 3); g.setAttribute('position', new BufferAttribute(Float32Array.from(p, (q) => q / 6e4), 3)); g.setAttribute('uv', new BufferAttribute(u, 2, true)); g.setAttribute('normal', new BufferAttribute(Float32Array.from(n, (q) => q / 127), 3)); g.setIndex(new BufferAttribute(x, 1)); const m = new Mesh(g, stoffe[look] || NACKT); m.castShadow = m.receiveShadow = true; return m; };
  const g = new Group(), halter = new Group(), koerper = netz(e1, i1), blatt = netz(e2, i2); halter.rotation.z = -Math.PI / 2; halter.position.set(-0.143, 0.195, -0.03); halter.add(blatt); g.add(koerper, halter); g.userData.blatt = blatt;
  g.userData.anziehen = (r) => { koerper.material = blatt.material = stoffe[look] || kleid(look, schneiderbilder(look), r); }; return g;
}
