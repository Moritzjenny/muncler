// Materialien und Umwandlung vom Modellbaukasten in Three.js-Objekte.
import { BufferGeometry, BufferAttribute, Mesh, Group, MeshLambertMaterial, MeshPhongMaterial, MeshMatcapMaterial, MeshBasicMaterial, DataTexture, SRGBColorSpace, LinearFilter, Color } from 'three';
import { Bau } from '../gemeinsam/bau.js';
import { raumlicht } from './licht.js';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** Spiegelkugel für Metall: ein kleines errechnetes Bild. Oben die warme Decke, am Horizont ein dunkles Band wie bei echtem Chrom, unten der Widerschein des Bodens, links das Fenster. */
function metallBild() {
  const n = 128, d = new Uint8Array(n * n * 4), stufe = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * 2 - 1, y = ((j + 0.5) / n) * 2 - 1, r = Math.min(1, Math.hypot(x, y)), z = Math.sqrt(Math.max(0, 1 - r * r)), ry = 2 * z * y, rx = 2 * z * x;      // rx, ry: wohin der Blick hier gespiegelt wird
    const glanz = (a, b, s) => Math.max(0, a * x + b * y + Math.sqrt(1 - a * a - b * b) * z) ** s, oben = stufe(-0.12, 0.5, ry), fenster = stufe(0.1, 0.24, ry) * stufe(0.95, 0.8, ry) * stufe(-0.95, -0.82, rx) * stufe(-0.18, -0.34, rx);
    let v = 0.34 + 0.2 * stufe(0.1, -0.9, ry) + 0.3 * oben - 0.13 * stufe(0.3, 0, Math.abs(ry + 0.14)) + 0.3 * fenster + 0.42 * glanz(-0.42, 0.52, 26) + 0.16 * glanz(0.6, 0.15, 10) - 0.16 * Math.max(0, r - 0.8) * 5 * (1 - y) * 0.5;
    v = Math.max(0.06, Math.min(1, v)); const o = (j * n + i) * 4, warm = 1 - oben;
    d[o] = 255 * Math.min(1, v * 1.03); d[o + 1] = 255 * v * (0.975 - 0.03 * warm); d[o + 2] = 255 * v * (0.92 - 0.09 * warm); d[o + 3] = 255;
  }
  const t = new DataTexture(d, n, n); t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true; return t;      // ohne sRGB: Die Werte sind Licht, keine Farben
}

/** Glasur und Lack: Fenster und Decke spiegeln sich, am Rand stärker als in der Mitte (wie bei Porzellan). Kostet keine Textur und kein zusätzliches Licht */
const spiegelung = { value: 1 };
const lackiert = (m) => { m.onBeforeCompile = (s) => { s.uniforms.spiegelung = spiegelung; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float spiegelung;').replace('#include <opaque_fragment>', `{
    vec3 zu = normalize(vViewPosition), sp = reflect(-zu, normal); float rand = 1.0 - clamp(dot(normal, zu), 0.0, 1.0); rand = rand * rand * rand;
    float fenster = smoothstep(0.16, 0.24, sp.y) * smoothstep(0.86, 0.78, sp.y) * smoothstep(-0.8, -0.72, sp.x) * smoothstep(-0.1, -0.18, sp.x) * step(0.0, sp.z);
    outgoingLight += vec3(1.0, 0.88, 0.7) * spiegelung * ((0.035 + 0.3 * rand) * smoothstep(-0.35, 0.9, sp.y) + 0.13 * fenster);
  }
  #include <opaque_fragment>`); raumlicht(s); }; m.customProgramCacheKey = () => 'lackiert'; return m; };
/** Glas: in der Mitte klar, am Rand hell, dazu Fenster und Lampen als Spiegelung. farbe tönt es, dicht: wie viel man in der Mitte davon sieht. eig: was der Werkstoff sonst noch wissen soll */
export function glas(farbe = 0xf4fbff, dicht = 0.08, eig = {}) {
  const m = new MeshPhongMaterial({ color: farbe, transparent: true, shininess: 160, specular: 0xffffff, depthWrite: false, ...eig });
  m.onBeforeCompile = (s) => { s.uniforms.spiegelung = spiegelung; s.uniforms.dicht = { value: dicht }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float spiegelung; uniform float dicht;').replace('#include <opaque_fragment>', `{
    vec3 zu = normalize(vViewPosition), sp = reflect(-zu, normal); float rand = 1.0 - abs(dot(normal, zu)); rand *= rand; rand *= rand;
    float fenster = smoothstep(0.1, 0.2, sp.y) * smoothstep(0.92, 0.84, sp.y) * smoothstep(-0.84, -0.74, sp.x) * smoothstep(-0.12, -0.22, sp.x) * step(0.0, sp.z), oben = smoothstep(-0.2, 0.9, sp.y);
    float hell = spiegelung * (0.42 * rand * (0.45 + 0.55 * oben) + 0.34 * fenster + 0.05 * oben) + min(1.0, reflectedLight.directSpecular.g);
    diffuseColor.a = clamp(dicht + hell + 0.25 * rand, 0.0, 0.96); outgoingLight = mix(outgoingLight, vec3(1.0, 0.95, 0.86) * (0.35 + 0.65 * spiegelung), clamp(hell / max(diffuseColor.a, 0.01), 0.0, 1.0));
  }
  #include <opaque_fragment>`); raumlicht(s); }; m.customProgramCacheKey = () => 'glas'; return m;
}
/** Gedrehtes Metall: ganz feine Rillen rundum, nur aus der Nähe zu sehen */
const gedreht = (m) => { m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHoch;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHoch = position.y;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHoch;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float h = vHoch * 650.0, i = floor(h), f = fract(h), nahe = 1.0 - smoothstep(0.2, 0.7, fwidth(h)); normal = normalize(normal + vec3(0.0, mix(fract(sin(i * 12.9898) * 43758.5453), fract(sin((i + 1.0) * 12.9898) * 43758.5453), f) - 0.5, 0.0) * 0.11 * nahe); }`);
  // Wo es blitzt, ist auch Gold fast weiss
  s.fragmentShader = s.fragmentShader.replace('vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;', 'float blitz = smoothstep(0.62, 1.0, matcapColor.g); vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb * 1.38 + vec3(1.0, 0.94, 0.82) * diffuse.r * blitz * 0.34;');
  raumlicht(s);
}; m.customProgramCacheKey = () => 'gedreht'; return m; };

export const STOFF = {
  matt: new MeshLambertMaterial({ vertexColors: true }),
  glanz: lackiert(new MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x5a5046 })),
  metall: gedreht(new MeshMatcapMaterial({ vertexColors: true, matcap: metallBild() })),
  leucht: new MeshBasicMaterial({ vertexColors: true }),
};

/** Bei Stromausfall spiegelt sich fast nichts mehr. hell: 0…1 */
export function spiegeln(hell) { spiegelung.value = hell; STOFF.metall.color.setScalar(0.35 + 0.65 * hell); }

/** Weiche Rundungen, saubere Kanten: Flächen, die flacher als 62 Grad aneinanderstossen, teilen sich eine Normale (grosse Flächen zählen mehr), alles andere bleibt scharf.
 *  So wird aus einem zwölfeckigen Topf ein runder, und eine gebrochene Kante fängt das Licht wie eine gerundete. Kein einziges Dreieck mehr. */
const KANTE = Math.cos((62 * Math.PI) / 180);
function weicheForm(l) {
  const n = l.length, fl = new Float32Array(n * 3), gr = new Float32Array(n), ecke = new Map(), an = [], wo = new Int32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = l[i], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, g = Math.hypot(x, y, z);
    gr[i] = g; if (g > 1e-12) { fl[i * 3] = x / g; fl[i * 3 + 1] = y / g; fl[i * 3 + 2] = z / g; }
    for (let e = 0; e < 3; e++) { const p = l[i][e], k = `${Math.round(p[0] * 2e4)},${Math.round(p[1] * 2e4)},${Math.round(p[2] * 2e4)}`; let q = ecke.get(k); if (q === undefined) { q = an.length; ecke.set(k, q); an.push([]); } wo[i * 3 + e] = q; if (g > 1e-12) an[q].push(i); }
  }
  const p = new Float32Array(n * 9), f = new Float32Array(n * 9), no = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) { const F = l[i][3].f.map(lin); for (let e = 0; e < 3; e++) {
    let x = 0, y = 0, z = 0; for (const j of an[wo[i * 3 + e]]) if (fl[j * 3] * fl[i * 3] + fl[j * 3 + 1] * fl[i * 3 + 1] + fl[j * 3 + 2] * fl[i * 3 + 2] > KANTE) { x += fl[j * 3] * gr[j]; y += fl[j * 3 + 1] * gr[j]; z += fl[j * 3 + 2] * gr[j]; }
    const g = Math.hypot(x, y, z) || 1, o = i * 9 + e * 3; no[o] = x / g; no[o + 1] = y / g; no[o + 2] = z / g; for (let a = 0; a < 3; a++) { p[o + a] = l[i][e][a]; f[o + a] = F[a]; }
  } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(no, 3)); g.setAttribute('color', new BufferAttribute(f, 3)); return g;
}

// Abgerundete Modelle teilen sich Eckpunkte. So interpoliert die GPU die Normalen
// auf der Haut und dem Stoff. Unterschiedliche Farben bleiben an der Naht getrennt.
const weich = new Map();
/** Der Werkstoff der abgerundeten Modelle (auch für den Vorrat in vorwaermen.js) */
export function weicher(material) { if (!weich.has(material)) weich.set(material, material.clone()); return weich.get(material); }
function rundeForm(liste, material) {
  const punkte = new Map(), ort = [], farben = [], index = [];
  for (const [a, b, c, s] of liste) {
    for (const p of [a, b, c]) {
      // Die Naht der letzten und ersten Drehung schliessen (sin(2π) ≈ 0).
      const id = p.map(x => Math.round(x * 1e5)).join(',') + '/' + s.f;
      let i = punkte.get(id);
      if (i === undefined) {
        i = ort.length / 3;
        punkte.set(id, i);
        ort.push(...p);
        farben.push(...s.f.map(lin));
      }
      index.push(i);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(ort), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(farben), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return new Mesh(g, weicher(material));
}

/** Macht aus einem Bau ein Objekt. Alles Gleichartige wird zu einem einzigen Netz verschmolzen. */
export function objekt(b, schatten = true, rund = false) {
  const gruppen = new Map();
  for (const d of b.dreiecke) { const k = d[3].leucht ? 'leucht' : d[3].art; let g = gruppen.get(k); if (!g) gruppen.set(k, (g = [])); g.push(d); }
  const netze = [...gruppen].map(([k, l]) => {
    if (rund) {
      const m = rundeForm(l, STOFF[k]);
      m.castShadow = schatten && k !== 'leucht'; m.receiveShadow = schatten;
      return m;
    }
    const g = weicheForm(l);
    const m = new Mesh(g, STOFF[k]); m.castShadow = schatten && k !== 'leucht'; m.receiveShadow = schatten; return m;
  });
  if (netze.length === 1) return netze[0];
  const g = new Group(); netze.forEach((m) => g.add(m)); return g;
}
export const bauen = (fn, schatten, rund) => { const b = new Bau(); fn(b); return objekt(b, schatten, rund); };
export const farbe = (h) => new Color(h);
