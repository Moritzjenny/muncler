// Die Dinge in schön: in Blender gebaut und gebacken (modelle/blender). Eine Sammlung sind viele Formen, die sich einen Atlas und einen Werkstoff teilen:
// «dinge» gibt es überall, dazu kommt eine je Ort, die erst geholt wird, wenn man dort kocht. Ein Ding ist ein Netz und ein Zeichenaufruf.
// ding(name) liefert das Netz sofort; Form und Bilder kommen dazu, sobald sie geladen sind. Das Format der .bin steht in modelle/blender/packen.py.
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial, SRGBColorSpace, Texture } from 'three';
import { umgebung } from './umgebung.js';
import { raumlicht } from '../licht.js';
import { passend } from '../../gemeinsam/bau.js';

const GLANZ = 0.8, farbe = new Color();
/** Die Dateien je Sammlung: Formen, Farbe, Relief, Stoff (Schatten in Fugen, Rauheit, Metall). Die Adressen stehen ausgeschrieben da, weil scripts/bau.mjs beim Packen ihren Fingerabdruck einsetzt */
const DATEIEN = {
  dinge: ['/dinge.bin', '/dinge-farbe.webp', '/dinge-relief.webp', '/dinge-stoff.webp'],
  moebel: ['/moebel.bin', '/moebel-farbe.webp', '/moebel-relief.webp', '/moebel-stoff.webp'],
  landhaus: ['/landhaus.bin', '/landhaus-farbe.webp', '/landhaus-relief.webp', '/landhaus-stoff.webp'],
  gastro: ['/gastro.bin', '/gastro-farbe.webp', '/gastro-relief.webp', '/gastro-stoff.webp'],
  cuisine: ['/cuisine.bin', '/cuisine-farbe.webp', '/cuisine-relief.webp', '/cuisine-stoff.webp'],
  ausfahrt: ['/ausfahrt.bin', '/ausfahrt-farbe.webp', '/ausfahrt-relief.webp', '/ausfahrt-stoff.webp'],
  chilbi: ['/chilbi.bin', '/chilbi-farbe.webp', '/chilbi-relief.webp', '/chilbi-stoff.webp'],
  ochsen: ['/ochsen.bin', '/ochsen-farbe.webp', '/ochsen-relief.webp', '/ochsen-stoff.webp'],
  mensa: ['/mensa.bin', '/mensa-farbe.webp', '/mensa-relief.webp', '/mensa-stoff.webp'],
  huette: ['/huette.bin', '/huette-farbe.webp', '/huette-relief.webp', '/huette-stoff.webp'],
  hochzeit: ['/hochzeit.bin', '/hochzeit-farbe.webp', '/hochzeit-relief.webp', '/hochzeit-stoff.webp'],
  zug: ['/zug.bin', '/zug-farbe.webp', '/zug-relief.webp', '/zug-stoff.webp'],
};
/** Eingefärbt wird Lack, nie Metall: Der Goldrand an einer grünen Tür bleibt golden */
const nurLack = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#if defined( USE_COLOR ) && defined( USE_METALNESSMAP )
  diffuseColor.rgb *= mix( vColor.rgb, vec3( 1.0 ), texture2D( metalnessMap, vMetalnessMapUv ).b );
#else
  #include <color_fragment>
#endif`); raumlicht(s); };
/** Dieselbe Form, an der Ebene z = 0 gespiegelt: die Rückseite einer Tür. Auch das Relief stimmt danach noch */
function spiegelbild(f) {
  const kehr = (q, stellen) => { const a = q.array.slice(); for (let i = 0; i < a.length; i += q.itemSize) for (const k of stellen) a[i + k] = -a[i + k]; return new BufferAttribute(a, q.itemSize, q.normalized); }, index = f.index.array.slice(); for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  return { position: kehr(f.position, [2]), normal: kehr(f.normal, [2]), tangent: kehr(f.tangent, [2, 3]), uv: f.uv, index: new BufferAttribute(index, 1) };
}
class Sammlung {
  constructor(name) {
    this.name = name; this.formen = new Map(); this.roh = null; this.bild = { bildFarbe: { value: null }, bildRelief: { value: null }, bildStoff: { value: null } };
    /** Der eine Werkstoff der Sammlung: Farbe, Relief, Rauheit, Metall und Schatten in den Fugen kommen aus dem Atlas, die Farbe der Ecken färbt ein */
    this.stoff = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, envMapIntensity: GLANZ }); this.stoff.name = name; this.stoff.onBeforeCompile = nurLack;
  }
  /** Die Form eines Dings. ton: Farbe für die Teile, die sich einfärben lassen (Flasche, Kübel, Caquelon …). auf: andere Breite und Höhe (passend in bau.js), spiegel: an z = 0 gespiegelt. Gleiche Angaben, gleiche Form */
  form(name, ton = null, auf = null) {
    const k = name + '|' + ton + (auf ? JSON.stringify(auf) : ''); let g = this.formen.get(k);
    if (!g) { g = new BufferGeometry(); g.userData = { name, ton, auf }; this.formen.set(k, g); if (this.roh) this.fuelle(g); }
    return g;
  }
  fuelle(g) {
    const { name, ton, auf } = g.userData, f = this.roh.get(name); if (!f) { console.warn(`${this.name}.bin kennt «${name}» nicht`); return; }
    const S = auf?.spiegel ? spiegelbild(f) : f; for (const k of ['position', 'normal', 'uv', 'tangent']) g.setAttribute(k, S[k]); g.setIndex(S.index);
    const n = f.maske.length, c = new Float32Array(n * 3).fill(1); if (ton != null) { farbe.set(ton); for (let i = 0; i < n; i++) { const m = f.maske[i]; if (m > 0) { c[i * 3] = 1 + (farbe.r - 1) * m; c[i * 3 + 1] = 1 + (farbe.g - 1) * m; c[i * 3 + 2] = 1 + (farbe.b - 1) * m; } } }
    g.setAttribute('color', new BufferAttribute(c, 3)); g.boundingBox = f.kasten; g.boundingSphere = f.kugel;
    if (auf) { const passt = passend(f.kasten.min.toArray(), f.kasten.max.toArray(), auf), ort = S.position.array.slice(); g.boundingBox = g.boundingSphere = null; for (let i = 0; i < ort.length; i += 3) ort.set(passt([ort[i], ort[i + 1], ort[i + 2]]), i); g.setAttribute('position', new BufferAttribute(ort, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); }
  }
  /** Liest die .bin: je Netz Ort (16 Bit), UV (16 Bit), Normale und Farbton, Tangente, Index */
  lies(puffer) {
    const dv = new DataView(puffer); if (dv.getUint32(0, true) !== 0x3144434d) throw new Error(`${this.name}.bin: unbekanntes Format`); const lang = dv.getUint32(4, true), liste = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 8, lang))), ab = 8 + lang, roh = new Map();
    for (const q of liste.netze) {
      const e = q.e, o = ab + q.o, P = new Uint16Array(puffer, o, e * 3), nm = new Int8Array(puffer, o + e * 10, e * 4), ort = new Float32Array(e * 3), normale = new Int8Array(e * 4), maske = new Float32Array(e);
      for (let i = 0; i < e; i++) { for (let a = 0; a < 3; a++) { ort[i * 3 + a] = q.min[a] + (P[i * 3 + a] / 65535) * q.mass[a]; normale[i * 4 + a] = nm[i * 4 + a]; } maske[i] = nm[i * 4 + 3] / 127; }
      const g = new BufferGeometry(), position = new BufferAttribute(ort, 3); g.setAttribute('position', position); g.computeBoundingBox(); g.computeBoundingSphere();
      roh.set(q.n, { position, normal: new BufferAttribute(normale, 4, true), uv: new BufferAttribute(new Uint16Array(puffer, o + e * 6, e * 2), 2, true), tangent: new BufferAttribute(new Int8Array(puffer, o + e * 14, e * 4), 4, true), index: new BufferAttribute(new Uint16Array(puffer, o + e * 18, q.i), 1), maske, kasten: g.boundingBox, kugel: g.boundingSphere });
    }
    this.roh = roh; for (const g of this.formen.values()) this.fuelle(g);
  }
  /** Setzt die drei Bilder des Atlas ein (als Daten, wie sie vom Server kommen). halb: in halber Grösse, für Geräte mit wenig Speicher */
  async bilder(f, n, s, halb) {
    const [map, normalMap, orm] = await Promise.all([bild(f, halb, true), bild(n, halb), bild(s, halb)]);
    Object.assign(this.stoff, { map, normalMap, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1 }); this.stoff.needsUpdate = true; this.bild.bildFarbe.value = map; this.bild.bildRelief.value = normalMap; this.bild.bildStoff.value = orm;
  }
}
const SAMMLUNGEN = Object.fromEntries(Object.keys(DATEIEN).map((n) => [n, new Sammlung(n)]));

/** Ein Ding als Netz: «pfanne» aus der allgemeinen Sammlung, «huette/caquelon» aus der eines Orts. Teile, die sich bewegen, heissen «ding.teil» und sind eigene Netze */
export function ding(name, ton = null, auf = null) { const [wo, was] = name.includes('/') ? name.split('/') : ['dinge', name], S = SAMMLUNGEN[wo], m = new Mesh(S.form(was, ton, auf), S.stoff); m.castShadow = m.receiveShadow = true; return m; }

/** Irgendein Ding aus dieser Sammlung, oder null. Damit lernt die Grafikkarte ihren Werkstoff kennen (vorwaermen.js) */
export const musterDing = (name) => { const erstes = SAMMLUNGEN[name]?.roh?.keys().next().value; return erstes ? ding(`${name}/${erstes}`) : null; };
/** Wie die Dinge einer Sammlung heissen (für den Kontaktbogen und die Prüfungen) */
export const dingNamen = (name) => [...(SAMMLUNGEN[name].roh?.keys() || [])];

async function bild(puffer, halb, bunt = false) {
  const blob = new Blob([puffer], { type: 'image/webp' }); let b;
  if (globalThis.createImageBitmap) {
    const wie = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; b = await createImageBitmap(blob, wie);
    if (halb) try { const k = await createImageBitmap(b, { resizeWidth: b.width >> 1, resizeHeight: b.height >> 1, resizeQuality: 'high', ...wie }); b.close(); b = k; } catch { /* kann der Browser das nicht, bleibt es gross */ }
  } else { b = new Image(); const u = URL.createObjectURL(blob); try { await new Promise((gut, schlecht) => { b.onload = gut; b.onerror = schlecht; b.src = u; }); } finally { URL.revokeObjectURL(u); } }
  const t = new Texture(b); t.flipY = false; if (bunt) t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Was sich im Metall spiegelt: braucht den Zeichner, darum erst hier */
export function dingeAnziehen(r) { const u = umgebung(r); for (const S of Object.values(SAMMLUNGEN)) if (!S.stoff.envMap) { S.stoff.envMap = u; S.stoff.needsUpdate = true; } }
/** Bei Stromausfall spiegelt sich fast nichts mehr. hell: 0…1 */
export function spiegelnDinge(hell) { for (const S of Object.values(SAMMLUNGEN)) S.stoff.envMapIntensity = GLANZ * (0.2 + 0.8 * hell); }
/** Die Bilder einer Sammlung als Uniforms, für die Möbel, die fest in einem gebackenen Raum stehen (raum.js). Sie füllen sich, sobald die Sammlung da ist */
export const bilderVon = (name) => SAMMLUNGEN[name].bild;
/** Ist die Sammlung dieses Namens geladen? Ein Ort ohne eigene Dinge hat immer alles */
export const sammlungDa = (name) => !SAMMLUNGEN[name] || !!SAMMLUNGEN[name].roh;
/** Holt eine Sammlung. hole(adresse) liefert die Daten. Ohne Formen geht nichts (dann gibt es einen Fehler), ohne Bilder sind die Dinge einfarbig */
export async function ladeSammlung(name, hole, halb = false) {
  const S = SAMMLUNGEN[name], [form, ...bilder] = DATEIEN[name], still = bilder.map((a) => hole(a).catch(() => null)); S.lies(await hole(form));
  try { const [f, n, s] = await Promise.all(still); if (f && n && s) await S.bilder(f, n, s, halb); } catch (e) { console.warn(`Sammlung ${name}:`, e.message); }
}
