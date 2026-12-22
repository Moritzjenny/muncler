// Lädt einen fertig gebackenen Raum. Das Licht steckt schon in den Farben; die Grafikkarte zeichnet nur
// noch feine Muster dazu (Fugen, Maserung). Darum läuft das auch auf dem Handy flüssig.
import { BufferGeometry, BufferAttribute, Mesh, ShaderMaterial, Color, Vector3, Vector4 } from 'three';

const RAUM_VS = `
attribute vec4 farbe;
varying vec3 vF; varying vec3 vP; varying float vM;
void main() {
  vF = farbe.rgb; vM = floor(farbe.a * 255.0 + 0.5);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const RAUM_FS = `
precision highp float;
varying vec3 vF; varying vec3 vP; varying float vM;
uniform vec3 toenung; uniform float panik; uniform float vorne; uniform float mitte; uniform float dunkel; uniform vec4 lampen[10]; uniform vec3 grund;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float rausch(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float linie(float x, float b) { float d = abs(fract(x - 0.5) - 0.5), w = fwidth(x); return 1.0 - smoothstep(b, b + w * 1.5 + 0.0001, d) ; }
float maserung(vec2 p) { float n = rausch(p * vec2(2.0, 26.0)) * 0.6 + rausch(p * vec2(5.0, 90.0)) * 0.4; return n; }
void main() {
  vec3 c = vF; int m = int(vM + 0.5);
  vec3 n = abs(normalize(cross(dFdx(vP), dFdy(vP))));
  vec2 q = n.y > 0.7 ? vP.xz : (n.x > 0.7 ? vP.zy : vP.xy);
  if (m == 1) { vec2 k = q / 0.235; float f = max(linie(k.x, 0.008), linie(k.y, 0.008)); vec2 z = floor(k); c *= 0.975 + 0.05 * hash(z); c = mix(c, c * vec3(0.84, 0.77, 0.72), f * 0.6); }
  else if (m == 2 || m == 3) { vec2 k = m == 2 ? q : q.yx; c *= 0.86 + 0.24 * maserung(k); }
  else if (m == 4) { c *= 0.965 + 0.07 * rausch(q * 7.0) ; }
  else if (m == 5) { c *= 0.94 + 0.12 * rausch(q * 38.0); }
  else if (m == 6) { c *= 0.97 + 0.06 * rausch(q * vec2(60.0, 8.0)); }
  else if (m == 7) { vec2 k = q; k.x /= 0.16; float b = floor(k.x); c *= 0.84 + 0.2 * maserung(vec2(q.y + b * 3.1, q.x)) + 0.08 * hash(vec2(b, 2.0)); c *= 1.0 - 0.35 * linie(k.x, 0.02); }
  else if (m == 8) { vec2 k = vec2(q.x / 0.17 + floor(q.y / 0.075) * 0.37, q.y / 0.075); vec2 z = floor(k); c *= 0.88 + 0.13 * hash(z) + 0.1 * maserung(q + z * 0.37); c *= 1.0 - 0.22 * max(linie(k.x, 0.02), linie(k.y, 0.03)); }
  else if (m == 9 || m == 10 || m == 11) {
    // Nur die Hütte: Auf allen vier Wänden liegen die Stämme waagrecht.
    // Brettbreite und Anfang der Dielen wie in raum/huette.js.
    float reihe = m == 9 ? q.y * (12.0 / 2.72) : (q.y + (m == 10 ? 2.8 : 3.42)) / 0.23;
    float id = floor(reihe), quer = fract(reihe), versatz = hash(vec2(id, 1.7));
    float x = q.x + versatz * 7.0;
    vec2 ast = vec2((fract(x * 0.49) - 0.5) * 5.5, quer - 0.28 - 0.44 * versatz);
    float r = dot(ast,ast), knoten = max(0.0, 1.0 - r * 5.0);
    float faser = quer + 0.048 * sin(5.1*x) + 0.17 * ast.y * knoten * 5.0;
    float wellen = faser * 7.4 + 0.37 * rausch(vec2(x*1.5, id*2.0 + quer*3.0));
    float ring = sin(wellen*6.283) * (1.0 - smoothstep(0.16,0.52,fwidth(wellen)));
    float hell = 0.91 + 0.16*maserung(vec2(x, faser*0.23)) + 0.034*ring;
    hell -= 0.17*(1.0 - smoothstep(0.001,0.02,r));
    float fase = 1.0 - smoothstep(0.0,0.067,min(quer,1.0-quer));
    hell -= (0.1*fase + 0.18*linie(reihe,0.006)) * (1.0 - smoothstep(0.075,0.28,fwidth(reihe)));
    c *= vec3(hell,hell*hell*0.36 + hell*0.64,hell*hell*0.52 + hell*0.48);
  }
  c *= toenung;
  // Stromausfall: Hell ist es nur noch rund um die Lampen (xyz: wo, w: wie hell)
  if (dunkel > 0.0) { float l = 0.0; for (int i = 0; i < 10; i++) { vec3 d = vP - lampen[i].xyz; l += lampen[i].w / (0.5 + dot(d, d)); } c *= mix(vec3(1.0), vec3(0.115, 0.11, 0.155) + vec3(1.12, 0.78, 0.46) * min(l, 1.2), dunkel); }
  // Boden vor der Saaltür: Dort beginnt die Küche. Hell ist nur der Fleck gleich hinter der Tür, der Rest versinkt im Dunkeln
  if (vP.z > vorne && vP.y < 0.01) c = mix(c, grund, smoothstep(0.1, 1.45, length(vec2(max(0.0, abs(vP.x - mitte) - 0.75) * 0.9, vP.z - vorne))));
  gl_FragColor = vec4(c, 1.0);
}`;

/** vorne: ab dieser Tiefe (z) läuft der Boden in die Farbe des Hintergrunds aus (grund). mitte: Dort (x) ist die Tür, hinter der er noch hell ist */
export function raumStoff(vorne = 99) {
  return new ShaderMaterial({ vertexShader: RAUM_VS, fragmentShader: RAUM_FS, uniforms: { toenung: { value: new Color(1, 1, 1) }, panik: { value: 0 }, vorne: { value: vorne }, mitte: { value: 0 }, dunkel: { value: 0 }, grund: { value: new Vector3(0.141, 0.078, 0.055) }, lampen: { value: Array.from({ length: 10 }, () => new Vector4()) } } });
}

export function raumAusDatei(puffer, stoff) {
  const k = new DataView(puffer), B = new Uint8Array(puffer);
  if (k.getUint32(0, true) !== 0x4d434e32) throw new Error('Raumdatei kaputt');
  const nV = k.getUint32(4, true), nI = k.getUint32(8, true), f = (o) => k.getFloat32(o, true);
  const ind = new Uint32Array(nI), pos = new Uint16Array(nV * 3), farbe = new Uint8Array(nV * 4);
  let o = 40, neu = 0;                                       // Gegenstück zu «schreibe» in raum/backen.mjs
  for (let i = 0; i < nI; i++) { const d = B[o + i] | (B[o + nI + i] << 8) | (B[o + 2 * nI + i] << 16); ind[i] = neu - d; if (!d) neu++; }
  o += nI * 3;
  const zack = (z) => (z >>> 1) ^ -(z & 1);
  for (let a = 0; a < 3; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i] | (B[o + nV + i] << 8))) & 65535; pos[i * 3 + a] = alt; } o += nV * 2; }
  for (let a = 0; a < 4; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; farbe[i * 4 + a] = alt; } o += nV; }
  const g = new BufferGeometry();
  g.setIndex(new BufferAttribute(ind, 1));
  g.setAttribute('position', new BufferAttribute(pos, 3, true));
  g.setAttribute('farbe', new BufferAttribute(farbe, 4, true));
  const m = new Mesh(g, stoff);
  const z = 65535 / (k.getUint32(12, true) || 16383);      // so fein sind die Orte gerastert: 14 Bit, im Freien 16
  m.position.set(f(16), f(20), f(24)); m.scale.set(f(28) * z, f(32) * z, f(36) * z);
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix();
  return m;
}
/** Schiebt ausgewählte Dreiecke ans Ende der Liste, damit man sie ausblenden kann: liefert einen Schalter */
export function schaltbar(m, gehoertDazu) {
  const i = m.geometry.index.array, p = m.geometry.attributes.position.array, f = m.geometry.attributes.farbe.array, s = m.scale, o = m.position, a = [], b = [];
  const ort = (v) => [(p[v * 3] / 65535) * s.x + o.x, (p[v * 3 + 1] / 65535) * s.y + o.y, (p[v * 3 + 2] / 65535) * s.z + o.z];
  for (let k = 0; k < i.length; k += 3) (gehoertDazu([ort(i[k]), ort(i[k + 1]), ort(i[k + 2])], f[i[k] * 4 + 3]) ? b : a).push(i[k], i[k + 1], i[k + 2]);
  i.set(a); i.set(b, a.length); return (an) => m.geometry.setDrawRange(0, an ? i.length : a.length);
}
