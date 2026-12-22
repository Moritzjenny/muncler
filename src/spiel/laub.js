// Blätter, Tannenzweige, Gras und Blüten: kleine durchsichtige Karten auf den kantigen Kronen der gebackenen Räume.
// Im Raum steht nur der Kern (eine Kugel, ein Kegel, ein Stück Rasen). Welche Dreiecke dazugehören, sagt ihr Muster (MUSTER.laub, nadel, bluete, gras, rose, baum in bau.js).
// Beim Laden wachsen darauf die Karten: Farbe und Licht übernehmen sie vom gebackenen Dreieck darunter, Form und Relief kommen aus EINEM Bild (web/laub.webp, gebaut in modelle/blender/laub.py).
// Alle Karten eines Raums sind ein einziger Zeichenaufruf. Die Ränder glättet die Kantenglättung der Grafikkarte (alphaToCoverage), sortiert werden muss nichts.
import { BufferAttribute, DoubleSide, Group, ImageBitmapLoader, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, ShaderMaterial, Texture, Vector3, Vector4 } from 'three';
import { MUSTER, Bau } from '../gemeinsam/bau.js';
import { zufall } from '../gemeinsam/form.js';
import { LICHT } from './licht.js';
import { objekt } from './stoffe.js';

const BILD = '/laub.webp', { laub: LAUB, nadel: NADEL, bluete: BLUETE, gras: GRAS, rose: ROSE, baum: BAUM } = MUSTER;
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

const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mal = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/** Senkrecht zu n, um den Winkel w gedreht */
function quer(n, w) { const a = eins(kreuz(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = kreuz(n, a), c = Math.cos(w), s = Math.sin(w); return plus(mal(a, c), b, s); }

/** Karten auf Dreiecken wachsen lassen. l: Liste aus { p: [neun Zahlen], m: Muster, c: [r, g, b] von 0 bis 1 }. frei: Hier darf kein Gras wachsen (x0, z0, x1, z1), denn dort geht man */
export function karten(l, frei, grenze = 5200) {
  const eltern = [], wo = new Map(), finde = (i) => { while (eltern[i] !== i) i = eltern[i] = eltern[eltern[i]]; return i; }, D = [], r = zufall(71), aus = { ort: [], ax: [], ay: [], farbe: [], feld: [] };
  for (const d of l) {      // Dreiecke, die sich einen Punkt teilen, gehören zum selben Stück: eine Krone, eine Tannenstufe, eine Blütenkugel
    const p = d.p, u = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], v = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], k = kreuz(u, v), f = Math.hypot(k[0], k[1], k[2]) / 2; if (f < 1e-8) continue;
    let st = -1; if (d.m !== GRAS) for (let e = 0; e < 3; e++) { const q = d.m + ',' + Math.round(p[e * 3] * 250) + ',' + Math.round(p[e * 3 + 1] * 250) + ',' + Math.round(p[e * 3 + 2] * 250); let i = wo.get(q); if (i === undefined) { i = eltern.length; eltern.push(i); wo.set(q, i); } if (st < 0) st = i; else eltern[finde(i)] = finde(st); }
    D.push({ ...d, u, v, n: mal(k, 0.5 / f), f, st });
  }
  const S = new Map(); for (const d of D) { if (d.st < 0) continue; const k = finde(d.st); let s = S.get(k); if (!s) S.set(k, (s = { m: d.m, f: 0, min: [9e9, 9e9, 9e9], max: [-9e9, -9e9, -9e9], l: [] })); s.f += d.f; s.l.push(d); for (let e = 0; e < 9; e++) { const a = e % 3; if (d.p[e] < s.min[a]) s.min[a] = d.p[e]; if (d.p[e] > s.max[a]) s.max[a] = d.p[e]; } }
  const stuecke = [...S.values()]; for (const s of stuecke) { s.mitte = s.min.map((x, a) => (x + s.max[a]) / 2); s.halb = s.min.map((x, a) => Math.max(1e-3, (s.max[a] - x) / 2)); s.r = Math.cbrt(s.halb[0] * s.halb[1] * s.halb[2]); s.g = s.m === ROSE ? Math.max(0.02, Math.min(s.r * 0.8, 0.036 + s.r * 0.11)) : s.m === NADEL ? Math.max(0.12, Math.min(0.8, Math.max(s.halb[0], s.halb[2]) * 0.62)) : s.m === BLUETE ? Math.max(0.045, s.r * 1.15) : Math.max(0.075, Math.min(0.62, s.r * 0.78)); s.zahl = s.m === BAUM ? 1 : s.m === ROSE ? Math.max(s.r > 0.06 ? 11 : s.r > 0.035 ? 8 : 6, Math.round(5.6 * (s.r / s.g) ** 2)) : s.f / (s.g * s.g * (s.m === NADEL ? 0.62 : s.m === BLUETE ? 0.95 : 0.62)); }
  stuecke.sort((a, b) => (b.m === BAUM) - (a.m === BAUM)); aus.baeume = stuecke.filter((s) => s.m === BAUM).length;      // ganze Bäume zuerst: Auf langsamen Geräten bleiben nur sie
  const summe = stuecke.reduce((a, s) => a + s.zahl, 0), knapp = Math.min(1, grenze / Math.max(1, summe)); if (knapp < 1) for (const s of stuecke) if (s.m !== ROSE && s.m !== BAUM) { s.g /= Math.sqrt(knapp); s.zahl *= knapp; }
  const karte = (o, ax, ay, c, feld, steht, k = 1) => { aus.ort.push(...o); aus.ax.push(...ax); aus.ay.push(...ay); aus.farbe.push(...c.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255)), Math.round(k * 200)); aus.feld.push(feld, steht); };
  const punkt = (d) => { let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; } return [d.p[0] + d.u[0] * a + d.v[0] * b, d.p[1] + d.u[1] * a + d.v[1] * b, d.p[2] + d.u[2] * a + d.v[2] * b]; };
  for (const s of stuecke) {
    if (s.m === BAUM) { const c = [0, 1, 2].map((a) => s.l.reduce((x, d) => x + d.c[a] * d.f, 0) / s.f), h = s.halb[1] * 1.04, b = h * (0.62 + 0.16 * r()); karte([s.mitte[0], s.min[1] + h, s.mitte[2]], [b, 0, 0], [0, h, 0], c.map((x) => x * 1.25), 10, 2, 0.9 + r() * 0.2); continue; }      // ein ganzer Baum: EINE Karte statt eines Kegels
    if (s.m === ROSE) {      // eine Kugel voller Rosen: Die Blüten schauen gleichmässig verteilt nach allen Seiten
      const n = s.zahl, w0 = r() * 6.28, aussen = 1.02 * Math.sqrt(Math.max(0.1, 1 - 0.61 * (s.g / s.r) ** 2)); for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, q = Math.sqrt(1 - y * y), w = w0 + i * 2.39996, v = [Math.cos(w) * q, y, Math.sin(w) * q]; let d = s.l[0], g = -9; for (const e of s.l) { const k = e.n[0] * v[0] + e.n[1] * v[1] + e.n[2] * v[2]; if (k > g) { g = k; d = e; } } const x = quer(v, r() * 6.28), k = kreuz(v, x), f = s.g * (0.9 + 0.2 * r()); karte(s.mitte.map((m, a) => m + v[a] * s.halb[a] * aussen), mal(x, f), mal(k, f), d.c, 8, 0, 0.94 + r() * 0.16); }
      continue;
    }
    const jede = s.f / Math.max(1, Math.round(s.zahl)); let rest = jede * r(); const gross = s.m === LAUB && s.r > 0.2 ? stuecke.filter((q) => q !== s && q.m === LAUB && Math.hypot(...q.mitte.map((x, a) => x - s.mitte[a])) < q.r + s.r) : [];
    for (const d of s.l) { rest -= d.f; while (rest <= 0) { rest += jede; const p = punkt(d), g = s.g * (0.78 + 0.44 * r());
      if (gross.some((q) => q.mitte.reduce((a, x, i) => a + ((p[i] - x) / q.halb[i]) ** 2, 0) < 0.72)) continue;      // steckt im Innern einer Nachbarkugel: sieht niemand
      if (s.m === NADEL) { let t = plus([0, -1, 0], d.n, d.n[1]); if (Math.hypot(...t) < 0.1) t = quer(d.n, r() * 6.28); t = eins(plus(eins(t), quer(d.n, r() * 6.28), 0.22)); const hebt = 0.16 + r() * 0.3, y = eins(plus(t, d.n, hebt)), x = eins(kreuz(y, d.n)); karte(plus(plus(p, y, g * 0.28), d.n, g * 0.05), mal(x, g * 0.6), mal(y, g * 0.62), d.c, r() < 0.5 ? 2 : 3, 1, 0.86 + r() * 0.3); }
      else { const n = eins(plus(d.n, quer(d.n, r() * 6.28), s.m === BLUETE ? 0.3 * r() : 0.85 * r())), x = quer(n, r() * 6.28), y = kreuz(n, x), f = s.m === BLUETE ? (s.r > 0.075 ? 6 : 7) : s.r > 0.32 ? (r() < 0.6 ? 0 : 1) : r() < 0.3 ? 0 : 1; karte(plus(p, d.n, g * (s.m === BLUETE ? 0.06 : 0.1 + 0.12 * r())), mal(x, g * 0.62), mal(y, g * 0.62), d.c, f, 0, 0.86 + r() * 0.3); } } }
  }
  // Rasen: Büschel, nur wo niemand geht, nah am Haus dichter
  const wiese = D.filter((d) => d.m === GRAS && d.n[1] > 0.8); if (wiese.length && frei) { const [x0, z0, x1, z1] = frei, abstand = (p) => Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(z0 - p[2], 0, p[2] - z1)); let rest = 0.1, n = 0;
    for (const d of wiese) { rest -= d.f; while (rest <= 0 && n < 1500) { rest += 0.13; const p = punkt(d), a = abstand(p); if (a < 0.12 || a > 11 || r() > 1.15 - a * 0.085) continue; const g = (0.07 + 0.1 * r()) * (1 + a * 0.05), w = r() * 3.14, f = r() < 0.8 ? 4 : 5; n++; for (const q of [w, w + 1.6]) karte([p[0], p[1] + g * 0.94, p[2]], [Math.cos(q) * g, 0, Math.sin(q) * g], [0, g, 0], d.c, f, 1, 1.02 + r() * 0.25); } } }
  return aus.ort.length ? aus : null;
}
/** Aus Karten ein Netz. u: Uniforms des Raums (Tönung, Stromausfall …), damit das Laub alles mitmacht */
export function laubnetz(aus, u) {
  const g = new InstancedBufferGeometry(), f = (k, A, n, norm) => g.setAttribute(k, new InstancedBufferAttribute(new A(aus[k]), n, norm)); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); f('ort', Float32Array, 3); f('ax', Float32Array, 3); f('ay', Float32Array, 3); f('farbe', Uint8Array, 4, true); f('feld', Float32Array, 2); g.instanceCount = aus.ort.length / 3;
  const m = new Mesh(g, new ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: DoubleSide, alphaToCoverage: true, uniforms: { bild: { value: bild }, da, zeit: LICHT.zeit, toenung: u.toenung, dunkel: u.dunkel, vorne: u.vorne, lampen: u.lampen, himmelslicht: u.himmelslicht } })); m.frustumCulled = false; m.name = 'laub'; m.userData = { alle: g.instanceCount, baeume: aus.baeume || 0 }; holen(); return m;
}
/** Das Laub eines gebackenen Raums, oder null, wenn dort nichts wächst. raum: seine Masse */
export function laub(netz, raum) {
  const i = netz.geometry.index.array, p = netz.geometry.attributes.position.array, f = netz.geometry.attributes.farbe.array, s = netz.scale, o = netz.position, l = [];
  for (let k = 0; k < i.length; k += 3) { const v = i[k], m = f[v * 4 + 3] & 63; if (m < LAUB || (m > GRAS && m !== ROSE && m !== BAUM)) continue; const q = [], c = [0, 0, 0]; for (let e = 0; e < 3; e++) { const w = i[k + e]; q.push((p[w * 3] / 65535) * s.x + o.x, (p[w * 3 + 1] / 65535) * s.y + o.y, (p[w * 3 + 2] / 65535) * s.z + o.z); for (let a = 0; a < 3; a++) c[a] += f[w * 4 + a] / 765; } l.push({ p: q, m, c }); if (m === BAUM) i[k + 1] = i[k + 2] = v; }      // Den Kegel selbst sieht man nicht mehr: Er sagt nur, wo der Baum steht
  const aus = l.length ? karten(l, [raum.x0 - 0.1, raum.z0 - 0.1, raum.x1 + 0.1, raum.z1 + 0.1]) : null; return aus && laubnetz(aus, netz.userData.stoff.uniforms);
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
