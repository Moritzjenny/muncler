// Die Schneidemaschine in schön: 600 Dreiecke, zwei Netze, ein Werkstoff.
// Ein Werkstoff für die ganze Maschine: Farbe, Rauheit, Metall und Normalmap liegen in einem kleinen Bild, das hier gerechnet wird.
// Nichts davon wird heruntergeladen. Höhen sind in Metern, daraus entsteht die Normalmap.
import { BufferAttribute, BufferGeometry, DataTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { DATEN } from './schneider-modell.js';
import { umgebung } from './umgebung.js';

const PLATZ = { blatt: [0, 0, 0.5, 0.5], tisch: [0.5, 0, 1, 0.324], knopf: [0.5, 0.33, 0.62, 0.45], raendel: [0.63, 0.33, 1, 0.38], gummi: [0.63, 0.39, 0.7, 0.45], stahl: [0.71, 0.39, 1, 0.45], seite: [0, 0.505, 1, 0.58], motor: [0.5, 0.59, 1, 0.84], lack: [0, 0.59, 0.49, 0.835], schutz: [0, 0.85, 1, 0.93] };
const MASS = { blatt: [0.302, 0.302], tisch: [0.417, 0.27], knopf: [0.052, 0.052], raendel: [0.08, 0.026], gummi: [0.03, 0.03], stahl: [0.1, 0.03], seite: [0.6, 0.041], motor: [0.295, 0.17], lack: [0.6, 0.3], schutz: [0.5, 0.164] };

const klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
const wuerfel = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rausch = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = weich(0, 1, x - i), v = weich(0, 1, y - j); return misch(misch(wuerfel(i, j), wuerfel(i + 1, j), u), misch(wuerfel(i, j + 1), wuerfel(i + 1, j + 1), u), v); };
const wolke = (x, y) => rausch(x, y) * 0.55 + rausch(x * 2.1 + 9, y * 2.1) * 0.3 + rausch(x * 4.3, y * 4.3 + 5) * 0.15;
/** Hammerschlag: flache Dellen, nah beieinander */
const dellen = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const d = Math.hypot(i + p + wuerfel(i + p, j + q) - x, j + q + wuerfel(i + p + 71, j + q + 13) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return 1 - weich(0.05, 0.75, a) * (0.55 + 0.45 * weich(0.5, 0, b - a)); };
const kasten = (x, y, w, h, r) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };

const mittel = (l) => { const s = (f) => l.reduce((a, q) => a + f(q), 0) / l.length; return { c: [0, 1, 2].map((e) => s((q) => q.c[e])), r: s((q) => q.r), m: s((q) => q.m), h: s((q) => q.h), ao: s((q) => q.ao) }; };

// Drei Ausführungen: glanz (Glanzlack), hammer (Hammerschlag), alt (gebraucht, mit Kratzern und abgeplatztem Lack)
const ROT = [158, 17, 24], GOLD = [246, 196, 104], STAHL = [222, 221, 218], CREME = [243, 228, 200], SCHWARZ = [26, 24, 23], GRUND = [120, 112, 104];

/** Rechnet die drei Bilder. n: Kantenlänge in Pixeln */
function bilder(look = 'glanz', n = 512, wort = 'MUNCLER') {
  const H = new Float32Array(n * n), farbe = new Uint8Array(n * n * 4), orm = new Uint8Array(n * n * 4), normal = new Uint8Array(n * n * 4), alt = look === 'alt', hammer = look === 'hammer';
  for (let i = 0; i < n * n; i++) { farbe.set([...ROT, 255], i * 4); orm.set([255, 90, 0, 255], i * 4); normal.set([128, 128, 255, 255], i * 4); }
  // Schriftzug fürs Schild, als Maske
  const [sx, , , ] = PLATZ.seite, sb = Math.round(0.21 * n), sh = Math.round(0.075 * n), tafel = Object.assign(document.createElement('canvas'), { width: sb, height: sh }), k = tafel.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#fff'; k.font = `800 ${Math.round(sh * 0.34)}px Georgia, serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; try { k.letterSpacing = `${sh * 0.045}px`; } catch {} k.fillText(wort, sb / 2, sh * 0.445); const schrift = k.getImageData(0, 0, sb, sh).data;
  // Lack in Metern: x, y sind die Lage auf dem Blech
  const lack = (x, y, a) => {
    let c = ROT, r = 0.17, h = (rausch(x * 90, y * 90) - 0.5) * 0.00006, m = 0;
    if (hammer) { const d = dellen(x * 150, y * 150); h = -d * 0.0004; r = 0.25; c = ROT.map((q) => q * (0.86 + 0.2 * d)); m = 0.3; }
    if (alt) { const f = wolke(x * 75 + 3, y * 150), kr = weich(0.93, 0.98, rausch(x * 30 + y * 500, x * 12)); r = 0.24 + 0.34 * weich(0.3, 0.7, wolke(x * 16, y * 16)); c = ROT.map((q) => q * (0.84 + 0.12 * f)); r += 0.2 * kr; c = c.map((q) => q + 26 * kr); h -= 0.0001 * kr; const ab = weich(0.6, 0.68, f * 0.6 + (a || 0)); if (ab > 0) { c = c.map((q, i) => misch(q, GRUND[i], ab)); m = 0.75 * ab; r = misch(r, 0.46, ab); h -= ab * 0.0003; } }
    return { c, r, m, h, ao: 1 };
  };
  const gold = (x, y) => { const f = alt ? wolke(x * 40, y * 40) : 0.5; return { c: GOLD.map((q) => q * (alt ? 0.62 + 0.4 * f : 1)), r: alt ? 0.3 + 0.3 * f : 0.2, m: 1, h: 0, ao: 1 }; };
  const stahl = (l, q, x, y) => { const s = rausch(l * 14, q * 1400) * 0.6 + rausch(l * 40 + 7, q * 600) * 0.4; let r = 0.27 + 0.2 * s, c = STAHL.map((v) => v * (0.9 + 0.12 * s)), h = s * 0.00007; if (alt) { const f = wolke(x * 18, y * 18); r += 0.16 * weich(0.2, 0.8, f); c = c.map((v, i) => v * (0.94 - [0.02, 0.05, 0.1][i] * weich(0.2, 0.8, f))); const z = weich(0.92, 0.98, rausch(x * 20 - y * 330, y * 16)); r += 0.25 * z; h -= 0.00012 * z; } return { c, r, m: 1, h, ao: 1 }; };
  const maler = {
    lack: (x, y) => lack(x, y),
    seite: (x, y, u, v) => {      // Goldstreifen rundum, vorne in der Mitte das Schild
      const d = Math.abs(y - 0.031) - 0.0027, p = u > 0.36 ? kasten(x - 0.3, y - 0.0175, 0.068, 0.0125, 0.0125) : 1, kante = 0.36 * weich(0.12, 0.0, Math.abs(v - 0.3)) + 0.4 * weich(0.9, 1, v); let q = lack(x, y + 0.4, kante);
      if (d < 0) { q = gold(x, y); q.h = 0.0009 * weich(0, -0.0013, d); } else q.ao = 0.55 + 0.45 * weich(0, 0.002, d);
      if (p < 0.0012) { if (p < 0) { const i = Math.round((u - 0.5 + 0.105) * n), j = Math.round(v * (sh - 1)), t = i >= 0 && i < sb ? schrift[(j * sb + i) * 4 + 3] / 255 : 0; q = gold(x, y); q.h = 0.0014 * weich(0, -0.0016, p) - 0.0009 * weich(-0.0022, -0.0034, p) + t * 0.0007; if (p < -0.003) { q.c = q.c.map((c, e) => misch([70, 16, 18][e], c, t)); q.m = t; q.r = misch(0.3, 0.2, t); } } else q.ao = 0.5; }
      return q;
    },
    motor: (x, y, u, v) => {      // Goldring und Lüftungsschlitze
      const e = (1 - v) * 0.17, z = weich(0.5, 0.62, v), qa = z < 1 ? lack(x, y + 0.9) : null, qb = z > 0 ? lack(Math.sin(u * Math.PI) * e + 5, Math.cos(u * Math.PI) * e + 5) : null, q0 = !qb ? qa : !qa ? qb : { c: qa.c.map((c, i) => misch(c, qb.c[i], z)), r: misch(qa.r, qb.r, z), m: misch(qa.m, qb.m, z), h: misch(qa.h, qb.h, z), ao: 1 }, r = Math.abs(v - 0.13) - 0.035; if (r < 0) { const g = gold(x, y); g.h = 0.0016 * Math.sqrt(1 - ((v - 0.13) / 0.035) ** 2); return g; }
      if (r < 0.03) q0.ao = 0.55 + 0.45 * (r / 0.03); const i = Math.round(x / 0.0165), d = i > 2 && i < 15 ? kasten(x - i * 0.0165, y - 0.056, 0.0042, 0.0175, 0.0042) : 1, t = weich(0.0009, -0.0014, d); q0.h -= t * 0.0032; if (t > 0) { q0.c = q0.c.map((c) => c * (1 - 0.93 * t)); q0.ao = 1 - 0.85 * t; q0.r = misch(q0.r, 0.8, t); q0.m *= 1 - t; } return q0;
    },
    schutz: (x, y, u, v) => { const q = stahl(y, u * 0.2, x, y); q.r = (alt ? 0.3 : 0.13) + 0.06 * q.r; q.h = 0; q.c = q.c.map((c) => c * 1.03); return q; },
    tisch: (x, y) => {            // Saftrille rundum, Rippen, damit nichts klebt
      const q = stahl(x, y, x, y), d = kasten(x - 0.2085, y - 0.135, 0.193, 0.12, 0.022), rille = weich(0.0042, 0.0005, Math.abs(d)); q.h -= rille * 0.0022; q.ao = 1 - 0.35 * rille;
      if (d < -0.012) { const j = (y - 0.135) / 0.036, i = Math.round(j), e = kasten(x - 0.2085, (j - i) * 0.036, 0.165, 0.0075, 0.0075); if (Math.abs(i) < 3) { const t = weich(0.003, -0.0055, e); q.h += t * 0.002; q.r = misch(q.r, q.r * 0.7, t); if (e > 0 && e < 0.006) q.ao = 0.75 + 0.25 * (e / 0.006); } } return q;
    },
    blatt: (x, y) => {            // im Kreis geschliffen, geschliffene Schneide, drei Schlitzschrauben, rote Nabe mit Goldring
      const a = x - 0.151, b = y - 0.151, r = Math.hypot(a, b), w = Math.atan2(b, a), q = stahl(Math.abs(w) * 0.5 + 3, r, x, y); q.r += 0.04;
      if (r > 0.137) { q.c = [246, 244, 239]; q.r = 0.16; q.h = 0; } else { const z = weich(0.1325, 0.1345, r); q.h -= 0.0005 * z; q.ao = 1 - 0.3 * z; }
      { const z = weich(0.002, 0.0002, Math.min(Math.abs(r - 0.108), Math.abs(r - 0.05))); q.h -= 0.0006 * z; q.ao -= 0.3 * z; }
      for (let i = 0; i < 3; i++) { const p = a - Math.cos(i * 2.094) * 0.078, s = b - Math.sin(i * 2.094) * 0.078, d = Math.hypot(p, s); if (d < 0.0125) { q.ao = d > 0.0105 ? 0.35 : 1; if (d < 0.0105) { q.h = 0.0019 * Math.sqrt(1 - (d / 0.0112) ** 2); q.r = 0.22; q.c = STAHL; const z = Math.abs(p * Math.cos(i + 0.5) + s * Math.sin(i + 0.5)); if (z < 0.0019) { q.h -= 0.0015; q.ao = 0.2; q.c = GRUND; } } } }
      if (r < 0.0425) { if (r > 0.0355) { const g = gold(x, y); g.h = 0.0018 * Math.sqrt(1 - ((r - 0.039) / 0.0036) ** 2 || 0); return g; } return lack(x + 2, y); } if (r < 0.047) q.ao = 0.6; return q;
    },
    knopf: (x, y) => { const a = x - 0.026, b = y - 0.026, r = Math.hypot(a, b), q = { c: SCHWARZ, r: 0.28, m: 0, h: 0, ao: 1 }; if (Math.abs(a) < 0.002 && b < 0.002 && r < 0.018) { q.c = CREME; q.h = -0.0004; } if (Math.abs(r - 0.0195) < 0.001) q.h = -0.0006; return q; },
    raendel: (x, y, u) => ({ c: SCHWARZ, r: 0.42, m: 0, h: 0.0011 * Math.abs(Math.sin(u * Math.PI * 14)), ao: 0.6 + 0.4 * Math.abs(Math.sin(u * Math.PI * 14)) }),
    gummi: () => ({ c: [20, 19, 19], r: 0.85, m: 0, h: 0, ao: 1 }), stahl: (x, y) => stahl(x, y, x, y),
  };
  for (const [name, [u0, v0, u1, v1]] of Object.entries(PLATZ)) {
    const [b, h] = MASS[name], x0 = Math.floor(u0 * n), x1 = Math.ceil(u1 * n), y0 = Math.floor(v0 * n), y1 = Math.ceil(v1 * n), R = 2, px = ((u1 - u0) * n) / b, py = ((v1 - v0) * n) / h;
    for (let j = Math.max(0, y0 - R); j < Math.min(n, y1 + R); j++) for (let i = Math.max(0, x0 - R); i < Math.min(n, x1 + R); i++) {
      const an = (p, z) => { const u = klemm(((i + p) / n - u0) / (u1 - u0)), v = klemm(((j + z) / n - v0) / (v1 - v0)); return maler[name](u * b, v * h, u, v); }, q = name === 'seite' ? mittel([an(0.25, 0.25), an(0.75, 0.25), an(0.25, 0.75), an(0.75, 0.75)]) : an(0.5, 0.5), o = j * n + i; H[o] = q.h; for (let e = 0; e < 3; e++) farbe[o * 4 + e] = klemm(q.c[e], 0, 255); orm[o * 4] = q.ao * 255; orm[o * 4 + 1] = klemm(q.r) * 255; orm[o * 4 + 2] = q.m * 255;
    }
    for (let j = Math.max(0, y0 - R); j < Math.min(n, y1 + R); j++) for (let i = Math.max(0, x0 - R); i < Math.min(n, x1 + R); i++) {
      const a = Math.max(x0, i - 1), c = Math.min(x1 - 1, i + 1), d = Math.max(y0, j - 1), e = Math.min(y1 - 1, j + 1), ii = klemm(i, x0, x1 - 1), jj = klemm(j, y0, y1 - 1), dx = ((H[jj * n + Math.min(c, x1 - 1)] - H[jj * n + Math.max(a, x0)]) / 2) * px, dy = ((H[Math.min(e, y1 - 1) * n + ii] - H[Math.max(d, y0) * n + ii]) / 2) * py, l = Math.hypot(dx, dy, 1), o = (j * n + i) * 4;
      normal[o] = 128 - (dx / l) * 127; normal[o + 1] = 128 - (dy / l) * 127; normal[o + 2] = 128 + 127 / l;
    }
  }
  return { n, farbe, orm, normal, H };
}
function werkstoff(b, o = {}) {
  const bild = (d, srgb) => { const t = new DataTexture(d, b.n, b.n); if (srgb) t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }, orm = bild(b.orm);
  return new MeshStandardMaterial({ map: bild(b.farbe, true), normalMap: bild(b.normal), roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, ...o });
}
const stoffe = {}, NACKT = new MeshStandardMaterial({ color: 0xb01c22, roughness: 0.4 });
export function spiegelnEdel(hell) { for (const s of Object.values(stoffe)) s.envMapIntensity = 0.8 * (0.2 + 0.8 * hell); }
/** Baut die Maschine. userData.blatt dreht sich. userData.anziehen(renderer) rechnet Farbe, Relief und Spiegelung aus (einmal, rund 0,1 Sekunden): erst rufen, wenn man die Maschine wirklich sieht */
export function maschine(look = 'glanz') {
  const roh = Uint8Array.from(atob(DATEN), (c) => c.charCodeAt(0)).buffer, [e1, i1, e2, i2] = new Uint16Array(roh, 0, 4); let o = 8; const nimm = (T, n) => { const a = new T(roh, o, n); o += n * T.BYTES_PER_ELEMENT; o += o % 2; return a; };
  const netz = (e, i) => { const g = new BufferGeometry(), p = nimm(Int16Array, e * 3), u = nimm(Uint16Array, e * 2), x = nimm(Uint16Array, i), n = nimm(Int8Array, e * 3); g.setAttribute('position', new BufferAttribute(Float32Array.from(p, (q) => q / 6e4), 3)); g.setAttribute('uv', new BufferAttribute(u, 2, true)); g.setAttribute('normal', new BufferAttribute(Float32Array.from(n, (q) => q / 127), 3)); g.setIndex(new BufferAttribute(x, 1)); const m = new Mesh(g, stoffe[look] || NACKT); m.castShadow = m.receiveShadow = true; return m; };
  const g = new Group(), halter = new Group(), koerper = netz(e1, i1), blatt = netz(e2, i2); halter.rotation.z = -Math.PI / 2; halter.position.set(-0.143, 0.195, -0.03); halter.add(blatt); g.add(koerper, halter); g.userData.blatt = blatt;
  g.userData.anziehen = (r) => { koerper.material = blatt.material = stoffe[look] ||= werkstoff(bilder(look), { envMap: umgebung(r), envMapIntensity: 0.8 }); }; return g;
}
