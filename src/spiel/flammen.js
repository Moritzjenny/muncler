// Flammen wie im Trickfilm: blauer Fuss, gelbes Herz, rote Zungen mit klarem Umriss. Jede ist ein Viereck, das sich um ihre eigene Achse zur Kamera dreht; wie sie züngelt, rechnet die Grafikkarte.
// Ein Zeichenaufruf für alle. Wer Feuer braucht, meldet es jedes Bild neu an: leeren(), dann zunge(), strahl(), hof() und boden(), am Schluss fertig().
import { Box3, BufferAttribute, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, DoubleSide, Vector3 } from 'three';
import { LICHT } from './licht.js';
import { ding } from './edel/dinge.js';

const VS = `
attribute vec4 ort; attribute vec4 achse; attribute vec3 wie; varying vec2 vQ; varying vec3 vWie; varying float vZ;
void main() {
  vQ = position.xy; vWie = wie; vZ = ort.w; vec4 p; float r = achse.w;
  if (wie.z > 2.5) p = modelViewMatrix * vec4(ort.x + position.x * r, ort.y, ort.z + (position.y * 2.0 - 1.0) * r, 1.0);
  else if (wie.z > 1.5) { p = modelViewMatrix * vec4(ort.xyz, 1.0); p.xy += vec2(position.x, position.y * 2.0 - 1.0) * r; p.xyz *= 1.0 - min(0.5, r * 0.4 / max(0.1, -p.z)); }
  else { vec3 a = (modelViewMatrix * vec4(ort.xyz, 1.0)).xyz, d = (modelViewMatrix * vec4(achse.xyz, 0.0)).xyz, q = cross(d, a); q = length(q) < 1e-5 ? vec3(1.0, 0.0, 0.0) : normalize(q); p = vec4(a + d * position.y + q * position.x * r, 1.0); }
  gl_Position = projectionMatrix * p;
}`;
// wie: x Hitze (0 blau, 1 gelb), y Deckkraft, z was es ist (0 Zunge, 1 Strahl aus der Düse, 2 Lichthof, 3 Licht am Boden). Die Farbe kommt mit der Deckkraft schon verrechnet heraus: Deckt nichts, leuchtet es nur
const FS = `
uniform float zeit; varying vec2 vQ; varying vec3 vWie; varying float vZ;
float w(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.0); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(w(i), w(i + vec2(1, 0)), f.x), mix(w(i + vec2(0, 1)), w(i + vec2(1, 1)), f.x), f.y) - 0.5; }
vec3 glut(float k, float heiss) {      // von aussen (k 0) nach innen (k 1), kalt und heiss
  vec3 kalt = mix(mix(mix(vec3(0.03, 0.15, 0.84), vec3(0.07, 0.42, 1.0), smoothstep(0.08, 0.30, k)), vec3(0.40, 0.80, 1.0), smoothstep(0.38, 0.62, k)), vec3(0.93, 0.99, 1.0), smoothstep(0.74, 0.94, k));
  vec3 warm = mix(mix(mix(vec3(0.88, 0.15, 0.02), vec3(1.0, 0.45, 0.02), smoothstep(0.10, 0.28, k)), vec3(1.0, 0.79, 0.13), smoothstep(0.32, 0.52, k)), vec3(1.0, 0.98, 0.80), smoothstep(0.66, 0.88, k));
  return mix(kalt, warm, heiss);
}
void main() {
  float x = vQ.x, y = vQ.y, heiss = vWie.x, deckt = vWie.y, z = vZ * 37.0;
  if (vWie.z > 1.5) { float r = max(0.0, 1.0 - length(vec2(x, y * 2.0 - 1.0))), f = 0.86 + 0.28 * n(vec2(zeit * 9.0, z)); vec3 c = mix(vec3(0.25, 0.55, 1.0), mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.72, 0.3), r), heiss); gl_FragColor = vec4(c * r * r * deckt * f, 0.0); return; }
  float a, k;
  if (vWie.z > 0.5) {      // Strahl: kalt eine spitze blaue Lanze, heiss eine breite gelbe Fahne, die am Ende ausfranst. Gelb wird er vom Ende her
    float t = zeit * 5.0, g = n(vec2(x * 2.6 + z, y * 3.0 - t)) + 0.5 * n(vec2(x * 6.0 - z, y * 7.0 - t * 1.7)); x += g * y * mix(0.10, 0.55, heiss); y += g * mix(0.05, 0.22, heiss);
    float b = mix(0.34 * pow(max(0.0, 1.0 - y), 0.7) + 0.02, 0.15 + 0.62 * pow(clamp(y, 0.0, 1.0), 0.85), heiss) * smoothstep(1.0, 0.86, y) * mix(0.42, 1.0, smoothstep(0.0, 0.26, vQ.y)); k = abs(x) / max(b, 0.001); k = 1.0 - k * k; a = smoothstep(0.0, 0.22, k) * smoothstep(-0.03, 0.01, vQ.y) * smoothstep(1.0, 0.85, abs(vQ.x));
    float kegel = 1.0 - abs(vQ.x) / max(0.13 * (1.0 - vQ.y / 0.34), 0.001), h = smoothstep(0.0, 0.30, heiss * 1.75 - (1.0 - y) * 0.95 + g * 0.12); vec3 c = glut(clamp(k * mix(1.0, 1.1 - y * 0.5, heiss), 0.0, 1.0), h); c = mix(c, vec3(0.86, 0.97, 1.0), smoothstep(0.0, 0.5, kegel) * step(vQ.y, 0.34));
    a *= deckt; gl_FragColor = vec4(c * a, a * 0.94); return;
  }
  // Zunge: unten ein runder Bauch, oben ausgefranst. Ein Rest Blau bleibt am Fuss, solange sie noch nicht ganz heiss ist
  float t = zeit * 2.1 + z, u = max(0.0, y), g = n(vec2(x * 1.5 + z, u * 1.7 - t)), h = n(vec2(x * 3.6 - z, u * 3.8 - t * 1.9)); x += (g * 1.15 + h * 0.5) * u; float o = u + (g * 0.35 + h * 0.5) * u * (1.0 - 0.3 * abs(x));
  float b = 0.68 * pow(max(0.0, 1.0 - o), 0.72) * sqrt(clamp((y + 0.05) / 0.26, 0.0, 1.0)); k = abs(x) / max(b, 0.001); k = 1.0 - k * k; a = smoothstep(0.0, 0.16, k) * smoothstep(1.0, 0.80, abs(vQ.x)) * smoothstep(1.05, 0.9, y);
  k = clamp(k, 0.0, 1.0) * (1.12 - o * 0.95); a *= deckt; gl_FragColor = vec4(glut(k, smoothstep(0.0, 0.34, heiss * 1.5 - (1.0 - o) * 0.62)) * a, a);
}`;
const STOFF = new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { zeit: LICHT.zeit }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide, toneMapped: false });

const NULL = new Vector3();      // wer ein Ding ausmisst, an dem eine Flamme hängt, soll nur das Ding messen
export class Flammen extends Mesh {
  constructor(zahl = 72) {
    const g = new InstancedBufferGeometry(), a = (n) => { const b = new InstancedBufferAttribute(new Float32Array(zahl * n), n); b.setUsage(DynamicDrawUsage); return b; }; g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -0.06, 0, 1, -0.06, 0, 1, 1.06, 0, -1, 1.06, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('ort', a(4)); g.setAttribute('achse', a(4)); g.setAttribute('wie', a(3)); g.instanceCount = 0; g.userData.geteilt = true; g.boundingBox = new Box3(NULL, NULL); super(g, STOFF); this.zahl = zahl; this.n = 0; this.frustumCulled = false; this.renderOrder = 7; this.visible = false;
  }
  leeren() { this.n = 0; }
  dazu(x, y, z, nr, ax, ay, az, breit, heiss, deckt, art) { const i = this.n; if (i >= this.zahl || deckt <= 0.003) return; this.n++; const q = this.geometry.attributes; q.ort.setXYZW(i, x, y, z, nr); q.achse.setXYZW(i, ax, ay, az, breit); q.wie.setXYZ(i, Math.max(0, Math.min(1, heiss)), deckt, art); }
  /** Eine Zunge: Fuss, Höhe, halbe Breite, wie heiss (0 blau, 1 gelb), wohin es sie weht (in Metern an der Spitze), eine Nummer, damit nicht alle gleich züngeln */
  zunge(x, y, z, hoch, breit, heiss, wx = 0, wz = 0, nr = 0, deckt = 1) { this.dazu(x, y, z, nr, wx, hoch, wz, breit, heiss, deckt, 0); }
  /** Der Strahl aus der Düse bis dorthin, wo er trifft */
  strahl(x, y, z, zx, zy, zz, breit, heiss, deckt = 1) { this.dazu(x, y, z, 0.31, zx - x, zy - y, zz - z, breit, heiss, deckt, 1); }
  hof(x, y, z, r, heiss, deckt) { this.dazu(x, y, z, 0.5, 0, 1, 0, r, heiss, deckt, 2); }
  boden(x, y, z, r, heiss, deckt) { this.dazu(x, y, z, 0.7, 0, 1, 0, r, heiss, deckt, 3); }
  fertig() { this.visible = this.n > 0; this.geometry.instanceCount = this.n; if (!this.n) return; for (const k of ['ort', 'achse', 'wie']) this.geometry.attributes[k].needsUpdate = true; }
}
/** Auf dem Foto in der Zeitung brennt der flambierte Teller noch. Es sind immer dieselben Flammen, sie ziehen von Bild zu Bild um */
let fotoFeuer = null;
export function fotoFlammen(t) {
  const F = (fotoFeuer ||= new Flammen(9)), L = [...t.haufen.netze.values()], h = t.haufen.position; F.leeren(); for (let i = 0; i < 7; i++) { const p = L.length ? L[(i * 5) % L.length].position : NULL, w = i * 2.4, r = i < L.length ? 0.015 : 0.05; F.zunge(h.x + p.x + Math.cos(w) * r, h.y + p.y + 0.02, h.z + p.z + Math.sin(w) * r, i ? 0.17 + (i % 3) * 0.05 : 0.33, i ? 0.062 : 0.1, 1, Math.sin(i) * 0.02, 0, i * 0.31 + 0.13); } F.hof(h.x, h.y + 0.07, h.z, 0.3, 1, 0.35); F.fertig(); t.add(F);
}

// ---------- Der Brenner selbst ----------
/** Wo im Modell die Flamme herauskommt, und wohin. MASS: In echt passte er in eine Faust, so gross erkennt man ihn auch quer durch die Küche */
export const DUESE = new Vector3(0.0661, 0.2387, 0), ZIELT = new Vector3(0.903, -0.431, 0), MASS = 1.35;
/** So trägt man ihn: Die Faust ist im Ursprung, die Düse schaut nach vorn (+z) */
export function brennerDing() { const g = new Group(), o = ding('luxus/brenner'); o.scale.setScalar(MASS); o.position.y = -0.085 * MASS; o.rotation.y = -Math.PI / 2; g.add(o); return g; }
/** Im Regal der Lagerhalle und auf den Bildchen: noch etwas grösser, und er brennt schon */
export function brennerAmLager() { const g = new Group(), o = ding('luxus/brenner'), f = new Flammen(2); o.scale.setScalar(1.75); f.strahl(DUESE.x, DUESE.y, 0, DUESE.x + ZIELT.x * 0.085, DUESE.y + ZIELT.y * 0.085, 0, 0.026, 0.3); f.fertig(); o.add(f); g.add(o); return g; }
