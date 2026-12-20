// Materialien und Umwandlung vom Modellbaukasten in Three.js-Objekte.
import { BufferGeometry, BufferAttribute, Mesh, Group, MeshLambertMaterial, MeshPhongMaterial, MeshMatcapMaterial, MeshBasicMaterial, DataTexture, SRGBColorSpace, LinearFilter, Color } from 'three';
import { Bau } from '../gemeinsam/bau.js';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** Spiegelkugel für Metall: ein kleines errechnetes Bild mit warmem Licht von links oben. */
function metallBild() {
  const n = 64, d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * 2 - 1, y = ((j + 0.5) / n) * 2 - 1, r = Math.min(1, Math.hypot(x, y)), z = Math.sqrt(Math.max(0, 1 - r * r));
    const glanz = (a, b, s) => Math.max(0, (a * x + b * y + Math.sqrt(1 - a * a - b * b) * z)) ** s;
    let v = 0.3 + 0.34 * (y * 0.5 + 0.5) + 0.75 * glanz(-0.45, 0.55, 14) + 0.3 * glanz(0.6, 0.15, 10) + 0.18 * glanz(0.1, -0.75, 6) - 0.2 * Math.max(0, r - 0.75) * 4 * (1 - y);
    v = Math.max(0.06, Math.min(1, v)); const o = (j * n + i) * 4;
    d[o] = 255 * Math.min(1, v * 1.03); d[o + 1] = 255 * v * 0.97; d[o + 2] = 255 * v * 0.88; d[o + 3] = 255;
  }
  const t = new DataTexture(d, n, n); t.colorSpace = SRGBColorSpace; t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true; return t;
}

export const STOFF = {
  matt: new MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  glanz: new MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 45, specular: 0x4a4038 }),
  metall: new MeshMatcapMaterial({ vertexColors: true, flatShading: true, matcap: metallBild() }),
  leucht: new MeshBasicMaterial({ vertexColors: true }),
};

// Nur die Figurenteile teilen sich Eckpunkte. So interpoliert die GPU die Normalen
// auf der Haut und dem Stoff. Unterschiedliche Farben bleiben an der Naht getrennt.
const weich = new Map();
function rundeForm(liste, material) {
  if (!weich.has(material)) {
    const m = material.clone();
    m.flatShading = false;
    weich.set(material, m);
  }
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
  return new Mesh(g, weich.get(material));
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
    const p = new Float32Array(l.length * 9), c = new Float32Array(l.length * 9);
    l.forEach((d, i) => { const f = d[3].f.map(lin); for (let e = 0; e < 3; e++) for (let a = 0; a < 3; a++) { p[i * 9 + e * 3 + a] = d[e][a]; c[i * 9 + e * 3 + a] = f[a]; } });
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('color', new BufferAttribute(c, 3)); g.computeVertexNormals();
    const m = new Mesh(g, STOFF[k]); m.castShadow = schatten && k !== 'leucht'; m.receiveShadow = schatten; return m;
  });
  if (netze.length === 1) return netze[0];
  const g = new Group(); netze.forEach((m) => g.add(m)); return g;
}
export const bauen = (fn, schatten, rund) => { const b = new Bau(); fn(b); return objekt(b, schatten, rund); };
export const farbe = (h) => new Color(h);
