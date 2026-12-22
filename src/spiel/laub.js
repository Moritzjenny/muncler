// Blätter, Tannenzweige, Gras und Blüten: kleine durchsichtige Karten auf den kantigen Kronen der gebackenen Räume.
// Im Raum steht nur der Kern (eine Kugel, ein Kegel, ein Stück Rasen). Welche Dreiecke dazugehören, sagt ihr Muster (MUSTER.laub, nadel, bluete, gras, rose, baum in bau.js).
// Beim Laden wachsen darauf die Karten (laubkarten.js): Farbe und Licht übernehmen sie vom gebackenen Dreieck darunter, Form und Relief kommen aus EINEM Bild (web/laub.webp, gebaut in modelle/blender/laub.py).
// Alle Karten eines Raums sind ein einziger Zeichenaufruf. Die Ränder glättet die Kantenglättung der Grafikkarte (alphaToCoverage), sortiert werden muss nichts.
import { BufferAttribute, DoubleSide, Group, ImageBitmapLoader, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, ShaderMaterial, Texture, Vector3, Vector4 } from 'three';
import { Bau } from '../gemeinsam/bau.js';
import { zufall } from '../gemeinsam/form.js';
import { LICHT } from './licht.js';
import { objekt } from './stoffe.js';
import { LAUB, eins, karten, kreuz } from './laubkarten.js';

const BILD = '/laub.webp';
const bild = new Texture(); bild.minFilter = LinearMipmapLinearFilter; bild.magFilter = LinearFilter; bild.anisotropy = 4; bild.generateMipmaps = true; bild.flipY = false;
let bestellt = null; const da = { value: 0 };
const holen = () => (bestellt ||= new Promise((ok) => new ImageBitmapLoader().setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).load(BILD, (b) => { bild.image = b; bild.needsUpdate = true; da.value = 1; ok(); }, undefined, () => ok())));

/** Eingelöst, wenn das Bild der Blätter da ist (oder wenn es bisher niemand braucht) */
export const laubDa = () => bestellt;

const VS = `
attribute vec3 ort; attribute vec3 ax; attribute vec3 ay; attribute vec4 farbe; attribute vec2 feld; uniform float zeit; uniform float da; varying vec2 vUv; varying vec3 vF; varying vec3 vA; varying vec3 vB; varying vec3 vP; varying float vK;
void main() {
  // Wind: Gras und Zweige biegen sich zur Spitze hin, Blätter zittern
  vec3 X = ax; if (feld.y > 1.5) { vec3 zur = cameraPosition - (modelMatrix * vec4(ort, 1.0)).xyz; X = normalize(vec3(zur.z, 0.0, -zur.x) + vec3(1e-4, 0.0, 0.0)) * length(ax); }      // ganze Bäume schauen immer zur Kamera
  float a = dot(ort, vec3(1.3, 0.7, 1.9)), w = sin(zeit * 1.1 + a) * 0.6 + sin(zeit * 2.7 + a * 2.3) * 0.4, h = feld.y > 0.5 ? position.y * 0.5 + 0.5 : 0.5; vec3 n = normalize(cross(X, ay)), p = ort + X * position.x + ay * position.y; p += (n * 0.055 + normalize(X) * 0.05) * w * h * h * length(ay) * (feld.y > 1.5 ? 0.35 : feld.y > 0.5 ? 2.2 : 1.6);
  vec2 z = vec2(mod(feld.x, 4.0), floor(feld.x / 4.0)); vUv = (z + vec2(position.x * 0.497 + 0.5, 0.5 - position.y * 0.497)) * vec2(0.25, 1.0 / 3.0);
  vF = farbe.rgb; vK = farbe.a; vA = normalize(X); vB = normalize(ay); vec4 q = modelMatrix * vec4(p, 1.0); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; if (da < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FS = `
precision highp float; uniform sampler2D bild; uniform vec3 toenung; uniform float dunkel; uniform float vorne; uniform vec4 lampen[10]; uniform vec3 himmelslicht; varying vec2 vUv; varying vec3 vF; varying vec3 vA; varying vec3 vB; varying vec3 vP; varying float vK;
void main() {
  vec4 t = texture2D(bild, vUv); vec2 g = fwidth(vUv * vec2(1024.0, 768.0)); float fern = clamp(log2(max(g.x, g.y)), 0.0, 5.0), a = t.a * (1.0 + fern * 0.28); a = clamp((a - 0.42) / max(fwidth(a), 0.02) + 0.5, 0.0, 1.0); if (a < 0.04 || vP.z > vorne) discard;      // in der Ferne werden Blätter im Bild dünner: dagegenhalten, sonst wird der Baum kahl
  vec3 n = vec3(t.g, t.b, 0.0) * 2.0 - 1.0; n.z = sqrt(max(0.05, 1.0 - dot(n.xy, n.xy))); vec3 N = cross(vA, vB); if (!gl_FrontFacing) { N = -N; n.x = -n.x; } vec3 S = normalize(vA * n.x + vB * n.y + N * n.z);
  float licht = 0.5 + 0.5 * dot(S, himmelslicht), hell = 0.34 + t.r * 1.02;
  vec3 c = vF * hell * (0.72 + 0.5 * licht) * vK; c += vF * vF * vec3(0.5, 0.42, 0.12) * pow(max(0.0, licht), 3.0) * t.r * (1.0 - smoothstep(0.5, 0.75, vF.b));      // wo die Sonne draufsteht, leuchten Blätter gelblich, verschneite Zweige nicht
  c *= toenung; if (dunkel > 0.0) { float l = 0.0; for (int i = 0; i < 10; i++) { vec3 d = vP - lampen[i].xyz; l += lampen[i].w / (0.5 + dot(d, d)); } c *= mix(vec3(1.0), vec3(0.115, 0.11, 0.155) + vec3(1.12, 0.78, 0.46) * min(l, 1.2), dunkel); }
  gl_FragColor = vec4(c, a);
}`;

/** Aus Karten ein Netz. u: Uniforms des Raums (Tönung, Stromausfall …), damit das Laub alles mitmacht */
export function laubnetz(aus, u) {
  const g = new InstancedBufferGeometry(), f = (k, A, n, norm) => g.setAttribute(k, new InstancedBufferAttribute(aus[k] instanceof A ? aus[k] : new A(aus[k]), n, norm)); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); f('ort', Float32Array, 3); f('ax', Float32Array, 3); f('ay', Float32Array, 3); f('farbe', Uint8Array, 4, true); f('feld', Float32Array, 2); g.instanceCount = aus.ort.length / 3;
  const m = new Mesh(g, new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: DoubleSide, alphaToCoverage: true, uniforms: { bild: { value: bild }, da, zeit: LICHT.zeit, toenung: u.toenung, dunkel: u.dunkel, vorne: u.vorne, lampen: u.lampen, himmelslicht: u.himmelslicht } })); m.frustumCulled = false; m.name = 'laub'; m.userData = { alle: g.instanceCount, baeume: aus.baeume || 0 }; holen(); return m;
}
/** Farbe eines Blatts draussen im Abendlicht, wo nichts gebacken ist. hoch: wie sehr es nach oben schaut (0 bis 1) */
const abendton = (s, hoch) => s.f.map((x, a) => Math.min(1, x * (0.72 + 0.42 * hoch) * [1.14, 1.0, 0.84][a]));
/** Wie bauen, für Landschaft, die nicht gebacken ist: Auf allem mit MUSTER.laub wachsen Blätter, und jeder baum() wird eine Karte */
export function bauenMitLaub(fn) {
  const b = new Bau(), g = new Group(); b.baeume = []; fn(b); g.add(objekt(b, false));
  const l = b.dreiecke.filter((d) => d[3].muster === LAUB).map(([p, q, o, s]) => { const k = eins(kreuz([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [o[0] - p[0], o[1] - p[1], o[2] - p[2]])); return { p: [...p, ...q, ...o], m: LAUB, c: abendton(s, k[1] * 0.5 + 0.5) }; }), k = l.length ? karten(l) : null; if (k) g.add(laubnetz(k, FREI));
  const r = baumreihe(b.baeume); if (r) g.add(r); return g;
}
/** Ein ganzer Baum als Karte, steht dort, wo der Bau gerade ist. h: Höhe, breit: halbe Breite, krone: Laubbaum statt Tanne */
export function baum(b, h, breit, s, krone = false) { b.baeume.push({ ort: b.ort([0, 0, 0]), h, b: breit, c: abendton(s, 0.75), krone }); }
/** baeume: Liste aus { ort, h (Höhe), b (halbe Breite), c: [r, g, b], krone } */
function baumreihe(baeume) {
  if (!baeume.length) return null; const aus = { ort: [], ax: [], ay: [], farbe: [], feld: [] }, r = zufall(baeume.length * 7 + 3);
  for (const { ort, h, b, c, krone } of baeume) { aus.ort.push(ort[0], ort[1] + h / 2, ort[2]); aus.ax.push(b * (r() < 0.5 ? -1 : 1), 0, 0); aus.ay.push(0, h / 2, 0); aus.farbe.push(...c.map((x) => Math.round(Math.min(1, x) * 255)), Math.round((0.86 + r() * 0.28) * 200)); aus.feld.push(krone ? 11 : 10, 2); }
  return laubnetz(aus, FREI);
}
const FREI = { toenung: { value: new Vector3(1, 1, 1) }, dunkel: { value: 0 }, vorne: { value: 999 }, lampen: { value: Array.from({ length: 10 }, () => new Vector4()) }, himmelslicht: { value: new Vector3(-0.42, 0.78, 0.46) } };
