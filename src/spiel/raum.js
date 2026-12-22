// Lädt einen fertig gebackenen Raum. Das Licht steckt schon in den Farben; die Grafikkarte zeichnet nur
// noch feine Muster dazu (Fugen, Maserung), ihr Relief und den Glanz der Lampen. Es gibt keine Bilddateien und kein echtes Licht: Darum läuft das auch auf dem Handy flüssig.
// Relief: Jedes Muster sagt, wie steil es wo ansteigt. Wie eine Normalmap, aber gerechnet statt geladen, und in jeder Nähe scharf.
import { BufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, Mesh, ShaderMaterial, Color, Vector3, Vector4 } from 'three';

const RAUM_VS = `
attribute vec4 farbe; attribute vec3 richtung;
varying vec3 vN; varying vec3 vF; varying vec3 vP; varying float vM;
void main() {
  vN = richtung; vF = farbe.rgb; vM = floor(farbe.a * 255.0 + 0.5);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const RAUM_FS = `
precision highp float;
varying vec3 vN; varying vec3 vF; varying vec3 vP; varying float vM;
uniform vec3 toenung; uniform float panik; uniform float vorne; uniform float mitte; uniform float dunkel; uniform vec4 lampen[10]; uniform vec3 grund;
uniform float fein; uniform vec4 glanzOrt[4]; uniform vec3 glanzFarbe[4]; uniform vec3 himmelslicht;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
// Rauschen samt Steigung: x Wert, yz wie steil es in beide Richtungen ist. Daraus wird das Relief, ohne ein zweites Mal zu rechnen
vec3 rauschS(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), e = hash(i + vec2(1, 1)), k = a - b - c + e;
  return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d * vec2(b - a + k * u.y, c - a + k * u.x));
}
float rausch(vec2 p) { return rauschS(p).x; }
float linie(float x, float b) { float d = abs(fract(x - 0.5) - 0.5), w = fwidth(x); return 1.0 - smoothstep(b, b + w * 1.5 + 0.0001, d) ; }
/** Holz: x die Helligkeit, yz das Relief der Fasern (p.x läuft mit der Faser) */
vec3 maser(vec2 p) { vec3 a = rauschS(p * vec2(2.0, 26.0)), b = rauschS(p * vec2(5.0, 90.0)); return vec3(a.x * 0.6 + b.x * 0.4, vec2(a.y * 0.02, a.z * 0.6 + b.z * 0.4)); }
/** Wie stark eine Kante bei x (in Kacheln, Brettern) abfällt: −1 … 1, mitten auf dem Stück 0 */
float fase(float x, float b) { float f = fract(x); return (1.0 - smoothstep(0.0, b, f)) - (1.0 - smoothstep(0.0, b, 1.0 - f)); }
/** Wie gut man etwas noch auflösen kann, das sich alle 1/x wiederholt: 1 nah, 0 fern. So flimmert in der Ferne nichts */
float nah(vec2 x) { vec2 w = fwidth(x); return 1.0 - smoothstep(0.18, 0.62, max(w.x, w.y)); }
void main() {
  vec3 c = vF; int stoffart = int(vM + 0.5), art = stoffart / 16, m = stoffart - art * 16;
  vec3 V = normalize(vP - cameraPosition), N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, V) > 0.0) N = -N;
  vec3 n = abs(N), T = n.x > 0.7 && n.y <= 0.7 ? vec3(0, 0, 1) : vec3(1, 0, 0), B = n.y > 0.7 ? vec3(0, 0, 1) : vec3(0, 1, 0);
  vec2 q = n.y > 0.7 ? vP.xz : (n.x > 0.7 ? vP.zy : vP.xy), g = vec2(0.0);      // g: Relief, wie steil die Fläche hier in T und B ansteigt
  float glanz = art == 1 ? 0.55 : art == 2 ? 1.0 : 0.0, scharf = art == 2 ? 26.0 : 70.0, flaum = 0.0;
  if (m == 1) {        // Kacheln: vertiefte Fugen, und jede liegt eine Spur anders, wie von Hand verlegt
    vec2 k = q / 0.235, z = floor(k); float d = nah(k * 5.0), f = max(linie(k.x, 0.008), linie(k.y, 0.008)); vec3 w = rauschS(q * 11.0);
    c *= 0.95 + 0.09 * hash(z) + 0.02 * w.x; c = mix(c, c * vec3(0.84, 0.77, 0.71), f * 0.7);
    g = vec2(fase(k.x, 0.045), fase(k.y, 0.045)) * 0.26 * d + (vec2(hash(z + 3.1), hash(z + 7.7)) - 0.5) * 0.05 + w.yz * 0.012; glanz = max(glanz, 0.6) * (1.0 - 0.9 * f); if (N.y > 0.9) { glanz *= 1.45; scharf = 45.0; }      // Bodenplatten: frisch aufgewischt, die Lampen spiegeln sich darin
  }
  else if (m == 2 || m == 3) { bool l = m == 2; vec3 w = maser(l ? q : q.yx); float d = nah((l ? q : q.yx) * vec2(1.0, 30.0)); c *= 0.84 + 0.28 * w.x; g = (l ? w.yz : w.zy) * 0.2 * d; glanz = max(glanz, 0.26) * (0.45 + 0.9 * w.x); scharf = 22.0; }
  else if (m == 4) {   // Marmor: Adern aus verbogenem Rauschen, poliert
    vec3 w = rauschS(q * 2.3), e = rauschS(q * 6.0); vec2 z = q + (w.yz * 0.05 + e.yz * 0.012); float a1 = abs(rausch(vec2(z.x * 1.1 + z.y * 2.3, z.y * 0.55 - z.x * 0.4) * 1.7) - 0.5), a2 = abs(rausch(vec2(z.y * 2.9 - z.x * 1.7, z.x + z.y) * 2.1 + 9.0) - 0.5);
    float ader = (1.0 - smoothstep(0.0, 0.05, a1)) * smoothstep(0.35, 0.75, w.x) + 0.5 * (1.0 - smoothstep(0.0, 0.03, a2)) * smoothstep(0.45, 0.8, e.x);
    c *= 0.955 + 0.075 * rausch(q * 7.0) + 0.03 * w.x; c = mix(c, c * vec3(0.84, 0.79, 0.74), min(1.0, ader) * 0.6); glanz = 0.8; g = w.yz * 0.006;
  }
  else if (m == 5) { vec3 w = rauschS(q * 38.0), e = rauschS(q * 210.0); float d = nah(q * 150.0); c *= 0.9 + 0.12 * w.x + 0.12 * mix(0.5, e.x, d); g = w.yz * 0.1 + e.yz * 0.35 * d; flaum = 0.35; }
  else if (m == 6) { vec2 k = q * vec2(230.0, 230.0); float d = nah(k * 0.5); c *= 0.96 + 0.06 * rausch(q * vec2(60.0, 8.0)) + 0.05 * d * sin(k.x * 3.1416) * sin(k.y * 3.1416); g = vec2(cos(k.x * 3.1416), cos(k.y * 3.1416)) * 0.16 * d; flaum = 0.25; }
  else if (m == 7) {   // Bretter: Fase an jeder Kante, jedes leicht verzogen
    float x = q.x / 0.16, b = floor(x), d = nah(vec2(x * 6.0, 0.0)); vec3 w = maser(vec2(q.y + b * 3.1, q.x)); c *= 0.8 + 0.24 * w.x + 0.12 * hash(vec2(b, 2.0)); c *= 1.0 - 0.45 * linie(x, 0.02);
    g = vec2(fase(x, 0.09) * 0.6 * d + (hash(vec2(b, 5.0)) - 0.5) * 0.05 + w.z * 0.16 * nah(vec2(q.x * 30.0, 0.0)), w.y * 0.1); glanz = max(glanz, 0.28) * (0.5 + 0.8 * w.x); scharf = 20.0;
  }
  else if (m == 8) {
    vec2 k = vec2(q.x / 0.17 + floor(q.y / 0.075) * 0.37, q.y / 0.075), z = floor(k); vec3 w = maser(q + z * 0.37); c *= 0.86 + 0.15 * hash(z) + 0.14 * w.x; c *= 1.0 - 0.3 * max(linie(k.x, 0.02), linie(k.y, 0.03));
    g = vec2(fase(k.x, 0.05), fase(k.y, 0.09)) * 0.4 * nah(k * 5.0) + w.yz * 0.12 * nah(q * 30.0); glanz = max(glanz, 0.22); scharf = 20.0;
  }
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
    float deutlich = 1.0 - smoothstep(0.16,0.52,fwidth(wellen)), ring = sin(wellen*6.283) * deutlich;
    vec3 w = maser(vec2(x, faser*0.23));
    float hell = 0.91 + 0.16*w.x + 0.034*ring;
    hell -= 0.17*(1.0 - smoothstep(0.001,0.02,r));
    float rand = 1.0 - smoothstep(0.0,0.067,min(quer,1.0-quer));
    hell -= (0.1*rand + 0.18*linie(reihe,0.006)) * (1.0 - smoothstep(0.075,0.28,fwidth(reihe)));
    c *= vec3(hell,hell*hell*0.36 + hell*0.64,hell*hell*0.52 + hell*0.48);
    // Stämme sind rund, Dielen haben nur eine Fase. Die Jahrringe stehen fühlbar vor
    g = vec2(0.0, (m == 9 ? (0.5 - quer) * 0.95 : fase(reihe, 0.07) * 0.5) + cos(wellen*6.283) * 0.1 * deutlich + w.z * 0.08 * deutlich); glanz = max(glanz, m == 9 ? 0.14 : 0.24); scharf = 18.0;
  }
  else if (art == 2) { vec2 k = q * vec2(7.0, 420.0); vec3 w = rauschS(k); float d = nah(vec2(0.0, k.y)); g = vec2(0.0, w.z * 0.05 * d); c *= 0.97 + 0.06 * mix(0.5, w.x, d); }      // gebürstetes Metall
  else if (art == 1) { g = rauschS(q * 9.0).yz * 0.008; }
  if (fein > 0.5 && art != 3) {
    N = normalize(vN); vec3 S = normalize(N - (T * g.x + B * g.y)), R = reflect(V, S); float relief = dot(S - N, himmelslicht) * 0.75, kippe = 1.0 - max(0.0, dot(-V, S)), kante = kippe * kippe; kante = kante * kante * kippe; vec3 schein = vec3(0.0);
    for (int i = 0; i < 4; i++) { vec3 l = glanzOrt[i].xyz - vP; float d2 = dot(l, l); l *= inversesqrt(d2); float st = glanzOrt[i].w / (1.0 + 0.22 * d2); relief += dot(S - N, l) * st * 0.6; float sp = max(0.0, dot(R, l)); schein += glanzFarbe[i] * (st * (pow(sp, scharf * 3.0) + 0.35 * pow(sp, scharf * 0.4))); }
    c *= clamp(1.0 + relief, 0.45, 1.7);
    float decke = smoothstep(-0.25, 0.9, R.y); vec3 raumfarbe = mix(vec3(0.24, 0.17, 0.12), vec3(0.86, 0.74, 0.58), decke);
    vec3 zurueck = art == 2 ? c * 1.5 : vec3(0.09 + 0.7 * kante);      // Metall spiegelt in seiner eigenen Farbe
    c += (schein * (art == 2 ? c * 1.6 + 0.12 : vec3(0.62)) + zurueck * raumfarbe * (art == 2 ? 0.16 : 0.55)) * glanz * (1.0 - 0.92 * dunkel);
    c += c * flaum * kante * 2.0;      // Samt und Teppich leuchten am Rand auf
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
  return new ShaderMaterial({ vertexShader: RAUM_VS, fragmentShader: RAUM_FS, uniforms: { toenung: { value: new Color(1, 1, 1) }, panik: { value: 0 }, vorne: { value: vorne }, mitte: { value: 0 }, dunkel: { value: 0 }, grund: { value: new Vector3(0.141, 0.078, 0.055) }, lampen: { value: Array.from({ length: 10 }, () => new Vector4()) }, fein: { value: 1 }, glanzOrt: { value: Array.from({ length: 4 }, () => new Vector4(0, 3, 0, 0)) }, glanzFarbe: { value: Array.from({ length: 4 }, () => new Vector3(1, 1, 1)) }, himmelslicht: { value: new Vector3(-0.42, 0.78, 0.46) } } });
}

export function raumAusDatei(puffer, stoff) {
  const k = new DataView(puffer), B = new Uint8Array(puffer);
  if (k.getUint32(0, true) !== 0x4d434e33) throw new Error('Raumdatei kaputt');
  const nV = k.getUint32(4, true), nI = k.getUint32(8, true), f = (o) => k.getFloat32(o, true);
  const ind = new Uint32Array(nI), pos = new Uint16Array(nV * 3), farbe = new Uint8Array(nV * 4), richtung = new Int8Array(nV * 4);
  let o = 40, neu = 0;                                       // Gegenstück zu «schreibe» in raum/backen.mjs
  for (let i = 0; i < nI; i++) { const d = B[o + i] | (B[o + nI + i] << 8) | (B[o + 2 * nI + i] << 16); ind[i] = neu - d; if (!d) neu++; }
  o += nI * 3;
  const zack = (z) => (z >>> 1) ^ -(z & 1);
  for (let a = 0; a < 3; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i] | (B[o + nV + i] << 8))) & 65535; pos[i * 3 + a] = alt; } o += nV * 2; }
  for (let a = 0; a < 4; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; farbe[i * 4 + a] = alt; } o += nV; }
  for (let a = 0; a < 3; a++) { let alt = 0; for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; richtung[i * 4 + a] = alt; } o += nV; }      // Uint8 in Int8: Zahlen über 127 werden von selbst negativ
  // Ganz hinten in der Datei: die vier wichtigsten Lampen des Raums (Ort, Stärke, Farbe). Sie spiegeln sich in Kacheln, Holz und Metall
  const lampen = []; if (B.length >= o + 1) for (let n = B[o++]; n > 0; n--) { lampen.push(Array.from({ length: 7 }, (_, i) => f(o + i * 4))); o += 28; }
  const g = new BufferGeometry();
  g.setIndex(new BufferAttribute(ind, 1));
  g.setAttribute('position', new BufferAttribute(pos, 3, true));
  g.setAttribute('farbe', new BufferAttribute(farbe, 4, true));
  { const v = new InterleavedBuffer(richtung, 4); g.setAttribute('richtung', new InterleavedBufferAttribute(v, 3, 0, true)); }
  const m = new Mesh(g, stoff);
  const z = 65535 / (k.getUint32(12, true) || 16383);      // so fein sind die Orte gerastert: 14 Bit, im Freien 16
  m.position.set(f(16), f(20), f(24)); m.scale.set(f(28) * z, f(32) * z, f(36) * z);
  m.userData.lampen = lampen; m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix();
  return m;
}
/** Die Lampen des Raums, der gerade gezeigt wird, an das Material geben */
export function glanzlichter(stoff, lampen = []) {
  const u = stoff.uniforms; for (let i = 0; i < 4; i++) { const l = lampen[i]; if (l) { u.glanzOrt.value[i].set(l[0], l[1], l[2], Math.min(1.3, 0.45 + l[3] * 0.2)); u.glanzFarbe.value[i].set(l[4], l[5], l[6]); } else u.glanzOrt.value[i].set(0, 3, 0, 0); }
}
/** Schiebt ausgewählte Dreiecke ans Ende der Liste, damit man sie ausblenden kann: liefert einen Schalter */
export function schaltbar(m, gehoertDazu) {
  const i = m.geometry.index.array, p = m.geometry.attributes.position.array, f = m.geometry.attributes.farbe.array, s = m.scale, o = m.position, a = [], b = [];
  const ort = (v) => [(p[v * 3] / 65535) * s.x + o.x, (p[v * 3 + 1] / 65535) * s.y + o.y, (p[v * 3 + 2] / 65535) * s.z + o.z];
  for (let k = 0; k < i.length; k += 3) (gehoertDazu([ort(i[k]), ort(i[k + 1]), ort(i[k + 2])], f[i[k] * 4 + 3] & 15) ? b : a).push(i[k], i[k + 1], i[k + 2]);
  i.set(a); i.set(b, a.length); return (an) => m.geometry.setDrawRange(0, an ? i.length : a.length);
}
