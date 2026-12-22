// Luft, die man sieht: Sonnenstrahlen durch die Fenster, Lichtkegel unter den Lampen, ein Hof um alles, was leuchtet, und Staub, der darin tanzt.
// Billig, weil nichts abgetastet wird: Strahlen und Kegel sind je EIN Netz aus ein paar Dreiecken, und wie viel Luft ein Blick darin durchquert, steht als Formel fest.
// Woher die Lampen und Fenster kommen: raum/licht.mjs (SCHEIN) und raum/backen.mjs (lichtdaten), mitgeliefert in der Raumdatei.
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, FrontSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Points, ShaderMaterial, Vector3, Vector4 } from 'three';
import { SONNE_GLSL, sonnenUniforms } from './licht.js';
import { zufall } from '../gemeinsam/form.js';

const RAUSCH = `
float dh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float dn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(dh(i), dh(i + vec3(1, 0, 0)), f.x), mix(dh(i + vec3(0, 1, 0)), dh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(dh(i + vec3(0, 0, 1)), dh(i + vec3(1, 0, 1)), f.x), mix(dh(i + vec3(0, 1, 1)), dh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
const stoff = (vs, fs, u = {}, o = {}) => new ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...sonnenUniforms(), ...u }, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, ...o });

// ---------- Sonnenstrahlen: schiefe Kästen, vom Fenster bis zum Boden ----------
const STRAHL_VS = `
attribute vec4 mass; attribute vec3 wand; uniform vec3 sonneZur; varying vec3 vP; varying vec4 vMass; varying vec3 vWand;
void main() {
  float u = mix(mass.x, mass.y, position.x), y = mix(mass.z, mass.w, position.y); vP = (wand.x < 0.5 ? vec3(wand.y, y, u) : vec3(u, y, wand.y)) - sonneZur * position.z * wand.z;
  vMass = mass; vWand = wand; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`;
const STRAHL_FS = `${SONNE_GLSL}${RAUSCH}
uniform float zeit; uniform float dunkel; uniform float luft; uniform float dicht; varying vec3 vP; varying vec4 vMass; varying vec3 vWand;
/** Ort im schiefen Kasten: längs des Fensters, in der Höhe des Fensters, und wie weit der Strahl schon gereist ist. So stehen alle sechs Wände gerade */
vec3 kasten(vec3 p) { bool x = vWand.x < 0.5; float s = (vWand.y - (x ? p.x : p.z)) / (x ? sonneZur.x : sonneZur.z); vec3 h = p + sonneZur * s; return vec3(x ? h.z : h.x, h.y, s); }
void main() {
  vec3 o = kasten(cameraPosition), d = kasten(vP) - o, lo = vec3(vMass.x, vMass.z, 0.0), hi = vec3(vMass.y, vMass.w, vWand.z);
  d += vec3(equal(d, vec3(0.0))) * 1e-5; vec3 a = (lo - o) / d, b = (hi - o) / d, n = min(a, b), f = max(a, b); float t0 = max(0.0, max(n.x, max(n.y, n.z))), t1 = min(f.x, min(f.y, f.z)), dy = vP.y - cameraPosition.y;
  if (dy < -1e-4) t1 = min(t1, -cameraPosition.y / dy); if (t1 <= t0) discard;      // unter dem Boden ist nichts mehr
  float weg = (t1 - t0) * length(vP - cameraPosition), c = dot(normalize(vP - cameraPosition), sonneZur) * 0.5 + 0.5, streu = 0.6 + 1.5 * c * c * c * c;
  vec3 m = o + d * mix(t0, t1, 0.5), w = cameraPosition + (vP - cameraPosition) * mix(t0, t1, 0.5); float wolke = 0.7 + 0.6 * dn(w * vec3(2.2, 1.7, 2.2) + vec3(zeit * 0.05, -zeit * 0.03, zeit * 0.04));
  float k = 0.4 * (1.0 - exp(-2.5 * weg * dicht * streu * wolke * exp(-m.z * 0.17)));      // nie mehr als ein Schleier: Was draussen vor dem Fenster steht, soll man noch sehen
  gl_FragColor = vec4(sonneFarbe * k * luft * (1.0 - 0.8 * dunkel), 1.0);
}`;
/** Ein Kasten je Fensterfeld. Er endet am Boden oder an der Wand gegenüber */
function strahlen(so, raum) {
  const ecken = [], mass = [], wand = [], ind = [], woher = so.strahlen || so.fenster;
  for (const f of woher) { const n = Math.min(4, f.felder[0]), x = f.achse === 'x', q = Math.abs(x ? so.zur[0] : so.zur[2]), lang = Math.min(f.y[1] / so.zur[1], (x ? raum.x1 - raum.x0 : raum.z1 - raum.z0) / q);
    for (let i = 0; i < n; i++) { const b = (f.bis - f.von) / n, a = f.von + i * b + (n > 1 ? 0.025 : 0), e = f.von + (i + 1) * b - (n > 1 ? 0.025 : 0), v = ecken.length / 3;
      for (let k = 0; k < 8; k++) { ecken.push(k & 1, (k >> 1) & 1, (k >> 2) & 1); mass.push(a, e, f.y[0], f.y[1]); wand.push(x ? 0 : 1, f.bei + 0.02 * Math.sign(-(x ? so.zur[0] : so.zur[2])), lang); }
      for (const [p, r, s, t] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]) ind.push(v + p, v + r, v + s, v + p, v + s, v + t); } }
  // Aussen muss aussen sein: Je nach Lage der Sonne steht der Kasten gespiegelt
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(ecken), 3)); g.setAttribute('mass', new BufferAttribute(new Float32Array(mass), 4)); g.setAttribute('wand', new BufferAttribute(new Float32Array(wand), 3)); g.setIndex(ind);
  const m = new Mesh(g, stoff(STRAHL_VS, STRAHL_FS, { dicht: { value: so.dunst ?? 0.2 } })); m.frustumCulled = false; m.renderOrder = 8;
  // Steht die Kamera im Strahl, zeichnen seine Rückwände (davor ist dann nichts mehr, was ihn verdeckt)
  const ort = (p) => woher.some((f) => { const x = f.achse === 'x', s = (f.bei - (x ? p.x : p.z)) / (x ? so.zur[0] : so.zur[2]); if (s < -0.2) return false; const u = (x ? p.z + so.zur[2] * s : p.x + so.zur[0] * s), y = p.y + so.zur[1] * s; return u > f.von - 0.25 && u < f.bis + 0.25 && y > f.y[0] - 0.25 && y < f.y[1] + 0.25; });
  const e1 = new Vector3(), dreh = woher.map((f) => { const x = f.achse === 'x', u = x ? [0, 0, 1] : [1, 0, 0], s = so.zur.map((q) => -q); e1.set(u[0], u[1], u[2]).cross(new Vector3(0, 1, 0)); return e1.x * s[0] + e1.y * s[1] + e1.z * s[2]; });
  const aussen = dreh[0] < 0 ? BackSide : FrontSide, innen = aussen === FrontSide ? BackSide : FrontSide; m.material.side = aussen;
  m.onBeforeRender = (r, s, kamera) => { const drin = ort(kamera.position); m.material.side = drin ? innen : aussen; m.material.depthTest = !drin; }; return m;
}

// ---------- Lichtkegel unter Hängelampen ----------
const KEGEL_VS = `
attribute vec4 lampe; attribute vec3 unten; varying vec3 vP; varying vec4 vLampe; varying vec3 vUnten;
void main() { float r = mix(unten.x, lampe.w, position.y) * 1.02, y = mix(unten.y, lampe.y, position.y); vP = vec3(lampe.x + position.x * r, y, lampe.z + position.z * r); vLampe = lampe; vUnten = unten; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
const KEGEL_FS = `${RAUSCH}
uniform float zeit; uniform float dunkel; uniform float luft; varying vec3 vP; varying vec4 vLampe; varying vec3 vUnten;
void main() {
  // Wo kommt der Blick der Achse am nächsten? Dort steht die Dichte für die ganze Strecke
  vec3 d = normalize(vP - cameraPosition), c = cameraPosition - vec3(vLampe.x, 0.0, vLampe.z); float q = max(dot(d.xz, d.xz), 1e-3), t = -dot(c.xz, d.xz) / q, y = abs(d.y) < 1e-3 ? sign(d.y + 1e-6) * 1e-3 : d.y, ta = (vLampe.y - cameraPosition.y) / y, tb = (vUnten.y - cameraPosition.y) / y;
  t = max(0.0, clamp(t, min(ta, tb), max(ta, tb))); vec3 p = c + d * t; float h = clamp((p.y - vUnten.y) / (vLampe.y - vUnten.y), 0.0, 1.0), r = mix(vUnten.x, vLampe.w, h), k = 1.0 - dot(p.xz, p.xz) / (r * r); if (k <= 0.0) discard;
  float weg = min(1.6, 2.0 * sqrt(k) * r / sqrt(q)), nah = h * h * 0.9 + 0.1, wolke = 0.75 + 0.5 * dn((p + vec3(vLampe.x, 0.0, vLampe.z)) * 2.4 + vec3(zeit * 0.06, zeit * 0.02, 0.0));
  gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * (k * weg * nah * wolke * vUnten.z * 0.2 * luft * (1.0 - dunkel)), 1.0);
}`;
function kegel(l) {
  const N = 20, pos = [], ind = [], g = new InstancedBufferGeometry(); for (let i = 0; i < N; i++) for (const y of [0, 1]) pos.push(Math.cos((i / N) * 6.28318), y, Math.sin((i / N) * 6.28318));
  for (let i = 0; i < N; i++) { const a = i * 2, b = ((i + 1) % N) * 2; ind.push(a, a + 1, b, b, a + 1, b + 1); if (i > 0 && i < N - 1) ind.push(0, a, b, 1, b + 1, a + 1); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ind); g.setAttribute('lampe', new InstancedBufferAttribute(new Float32Array(l.flatMap(([x, y, z, r0]) => [x, y, z, r0])), 4)); g.setAttribute('unten', new InstancedBufferAttribute(new Float32Array(l.flatMap(([, , , , r1, y1, k]) => [r1, y1, k])), 3)); g.instanceCount = l.length;
  const m = new Mesh(g, stoff(KEGEL_VS, KEGEL_FS)); m.frustumCulled = false; m.renderOrder = 9;
  m.onBeforeRender = (r, s, kamera) => { const p = kamera.position, drin = l.some(([x, y, z, r0, r1, y1]) => p.y < y + 0.2 && p.y > y1 - 0.2 && Math.hypot(p.x - x, p.z - z) < r1 + 0.15); m.material.side = drin ? BackSide : FrontSide; m.material.depthTest = !drin; }; return m;
}

// ---------- Lichthöfe: um Birnen, Kerzen und Lampions ----------
const HOF_VS = `
attribute vec4 ort; attribute vec4 schein; attribute float decke; uniform float zeit; uniform float dunkel; uniform float luft; varying vec2 vQ; varying vec3 vC; varying float vU;
void main() {
  float flamme = step(0.95, schein.w), f = 1.0 - flamme * (0.1 + 0.1 * sin(zeit * 11.0 + ort.x * 7.0) * sin(zeit * 7.3 + ort.z * 5.0)); vQ = position.xy; vC = schein.rgb * schein.w * f * luft * (1.0 - dunkel * (1.0 - flamme));
  vec4 m = viewMatrix * vec4(ort.xyz, 1.0); float d = max(0.05, -m.z), g = ort.w * (1.0 + 0.05 * d), vor = 1.0 - min(0.75, min(ort.w + 0.12, d * 0.5)) / d; vU = decke - ort.y - g * (position.x * viewMatrix[1][0] + position.y * viewMatrix[1][1]); m.xy += position.xy * g; m.xyz *= vor; gl_Position = projectionMatrix * m;      // ein Stück auf die Kamera zu: Die Birne selbst soll ihren Hof nicht verdecken
}`;
// vU: wie weit unter der Decke. Über ihr ist kein Hof, sonst schnitte sie ihn mit einer harten Kante ab
const HOF_FS = 'varying vec2 vQ; varying vec3 vC; varying float vU; void main() { float r = 1.0 - min(1.0, length(vQ)); gl_FragColor = vec4(vC * ((r * r * 0.13 + r * r * r * r * r * 0.27) * smoothstep(0.0, 0.3, vU)), 1.0); }';
function hoefe(l) {
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('ort', new InstancedBufferAttribute(new Float32Array(l.flatMap((h) => h.slice(0, 4))), 4)); g.setAttribute('schein', new InstancedBufferAttribute(new Float32Array(l.flatMap((h) => [h[5], h[6], h[7], h[4]])), 4)); g.setAttribute('decke', new InstancedBufferAttribute(new Float32Array(l.map((h) => h[9] ?? 99)), 1)); g.instanceCount = l.length;
  const m = new Mesh(g, stoff(HOF_VS, HOF_FS)); m.frustumCulled = false; m.renderOrder = 10; return m;
}

// ---------- Staub, Glühwürmchen, Schneekristalle ----------
const STAUB_VS = `${SONNE_GLSL}
attribute float nr; uniform float zeit; uniform float dunkel; uniform float luft; uniform float art; uniform vec3 von; uniform vec3 bis; uniform vec4 kegelort[4]; uniform float pixel; varying vec3 vC;
void main() {
  vec3 g = bis - von, p = position; float a = nr * 6.2832, z = zeit;
  p += vec3(sin(z * 0.11 + a) * 0.35, 0.0, cos(z * 0.09 + a * 1.7) * 0.35); p.y -= z * (art > 1.5 ? 0.16 + 0.1 * fract(nr * 7.0) : art > 0.5 ? 0.0 : 0.018 * (0.5 + fract(nr * 5.0))); if (art > 0.5 && art < 1.5) p += vec3(sin(z * 0.5 + a * 3.0) * 0.5, sin(z * 0.7 + a * 5.0) * 0.25, cos(z * 0.43 + a * 2.0) * 0.5); p = von + mod(p - von, g);
  float h; vec3 f; float gross;
  if (art > 1.5) { h = 0.25 + 0.75 * pow(abs(sin(z * 2.3 + a * 9.0)), 6.0); f = vec3(0.9, 0.96, 1.0); gross = 0.009; }
  else if (art > 0.5) { h = pow(max(0.0, sin(z * (0.7 + fract(nr * 3.0) * 0.5) + a * 4.0)), 3.0); f = vec3(0.95, 1.0, 0.42); gross = 0.03; }
  else { h = 0.05 + sonnenfleck(p) * 0.95 * length(sonneFarbe); for (int i = 0; i < 4; i++) { vec2 d = p.xz - kegelort[i].xy; h += 0.55 * kegelort[i].w * smoothstep(1.0, 0.0, length(d) / kegelort[i].z) * step(0.01, kegelort[i].z); } h *= 0.6 + 0.4 * sin(z * 1.3 + a * 11.0); f = vec3(1.0, 0.9, 0.72); gross = 0.0075 * (0.6 + fract(nr * 13.0)); }
  vC = f * h * luft * (1.0 - 0.8 * dunkel * step(art, 0.5)); vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; float s = gross * pixel * projectionMatrix[1][1] / max(0.2, -m.z); vC *= min(1.0, s / 1.4); gl_PointSize = clamp(s, 1.4, 14.0);
}`;
const STAUB_FS = 'varying vec3 vC; void main() { float r = 1.0 - min(1.0, length(gl_PointCoord - 0.5) * 2.0); gl_FragColor = vec4(vC * r * (0.6 + 0.8 * r), 1.0); }';
function staub(art, von, bis, n, kegelorte = [], pixel) {
  const r = zufall(17 + art), pos = [], nr = [], g = new BufferGeometry(); for (let i = 0; i < n; i++) { pos.push(...von.map((v, a) => v + (bis[a] - v) * r())); nr.push(r()); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('nr', new BufferAttribute(new Float32Array(nr), 1));
  const m = new Points(g, stoff(STAUB_VS, STAUB_FS, { art: { value: art }, von: { value: new Vector3(...von) }, bis: { value: new Vector3(...bis) }, kegelort: { value: Array.from({ length: 4 }, (_, i) => { const k = kegelorte[i]; return k ? new Vector4(k[0], k[2], k[4], k[6]) : new Vector4(); }) }, pixel })); m.frustumCulled = false; m.renderOrder = 11; return m;
}

/** Alles, was in der Luft dieses Raums liegt. raum: seine Masse (RAUM.k oder RAUM.s). pixel: Uniform mit der halben Bildhöhe in Bildpunkten */
export function dunst(schein, raum, pixel) {
  const g = new Group(); g.name = 'dunst'; if (!schein) return g; const { sonne, kegel: k = [], hof = [], luft = [] } = schein;
  if (sonne) g.add(strahlen(sonne, raum)); if (k.length) g.add(kegel(k)); const oben = hof.filter((h) => !h[8]), ich = hof.filter((h) => h[8]); if (oben.length) g.add(hoefe(oben)); if (ich.length) { const m = hoefe(ich); m.userData.ich = true; g.add(m); }
  if (sonne || k.length) g.add(staub(0, [raum.x0 + 0.1, 0.1, raum.z0 + 0.1], [raum.x1 - 0.1, 2.6, raum.z1 - 0.1], 150, k, pixel)); for (const l of luft) g.add(staub(l.art === 'schnee' ? 2 : 1, l.von, l.bis, l.n, [], pixel)); return g;
}
