// Modellbaukasten: kantige Formen aus Dreiecken. Läuft im Browser (Köche, Geschirr) und beim Backen der Räume.
// Alles ist in Metern, y zeigt nach oben. Jede Fläche bekommt ihre eigene Farbe (kantiger Look ohne Texturen).
import { kreuz, einheit, punkt, zufall } from './form.js';

const hex = (h) => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
/** Stoff: Farbe plus Eigenschaften. art: matt | glanz | metall; leucht: wie stark er selber leuchtet; muster: siehe MUSTER */
export const stoff = (farbe, o = {}) => ({ f: typeof farbe === 'number' ? hex(farbe) : farbe, art: 'matt', rau: 0.5, leucht: 0, muster: 0, ...o });
// Muster zeichnet die Grafikkarte auf grosse Flächen (src/spiel/raum.js): Fugen und Bretter rechnet sie, Maserung und Relief kommen aus Bildern (src/spiel/flaechen.js)
// holzX: Maser waagrecht (auf Böden und Tischen entlang x). holzZ: auf Wänden senkrecht, auf Böden entlang z. holzL: überall entlang z, an Wänden waagrecht (Deckenbalken, die nach hinten laufen)
// dielen, dielenZ: Riemenboden entlang x oder z, 23 cm breit, mit versetzten Stössen. parkett: Tafeln zu 45 cm. platten: Marmor in Platten zu 80 cm. diele, terrassendiele: dasselbe aus Kiefer mit Ästen (Hütte). Diese sechs zeichnen ihre Fugen selbst: eine grosse Fläche genügt
// laub, nadel, bluete: Darauf wachsen im Spiel Blätter, Zweige und Blüten (src/spiel/laub.js). gras: Rasen, in der Nähe mit Halmen
export const MUSTER = { keins: 0, kacheln: 1, holzX: 2, holzZ: 3, marmor: 4, teppich: 5, stoffbahn: 6, bretter: 7, stirnholz: 8, blockwand: 9, diele: 10, terrassendiele: 11, laub: 12, nadel: 13, bluete: 14, gras: 15, schnee: 16, wasser: 17, putz: 18, backstein: 19, pflaster: 20, beton: 21, leder: 22, rose: 23, baum: 24, himmel: 25, dielen: 26, dielenZ: 27, parkett: 28, platten: 29, holzL: 30 };

const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mal = (a, b) => {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++)
    r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0);
  return r;
};

export class Bau {
  constructor() {
    this.dreiecke = [];        // [a, b, c, stoff]
    this.m = I;
    this.stapel = [];
    this.s = stoff(0xcccccc);
    this.r = zufall(7);
  }
  // ---------- Lage ----------
  schieb(x, y, z) { this.m = mal(this.m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); return this; }
  drehX(w) { const c = Math.cos(w), s = Math.sin(w); this.m = mal(this.m, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); return this; }
  drehY(w) { const c = Math.cos(w), s = Math.sin(w); this.m = mal(this.m, [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); return this; }
  drehZ(w) { const c = Math.cos(w), s = Math.sin(w); this.m = mal(this.m, [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); return this; }
  mass(x, y = x, z = x) { this.m = mal(this.m, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); return this; }
  /** Führt fn mit eigener Lage aus und stellt die alte danach wieder her. */
  in(fn) { const alt = this.m, s = this.s; fn(this); this.m = alt; this.s = s; return this; }
  bei(x, y, z, fn) { return this.in(() => { this.schieb(x, y, z); fn(this); }); }
  mit(s) { this.s = typeof s === 'number' ? stoff(s) : s; return this; }
  ort(p) { const m = this.m; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; }

  // ---------- Grundbausteine ----------
  /** Vieleck (eben, konvex), Vorderseite gegen den Uhrzeigersinn. */
  flaeche(p, s = this.s) {
    const w = p.map((x) => this.ort(x)), m = this.m;
    const spiegel = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]) < 0;
    for (let i = 2; i < w.length; i++) this.dreiecke.push(spiegel ? [w[0], w[i], w[i - 1], s] : [w[0], w[i - 1], w[i], s]);
    return this;
  }
  /** Vieleck, dessen Vorderseite vom Punkt m weg zeigt. */
  weg(p, m, s) {
    const n = kreuz([p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]);
    return this.flaeche(punkt(n, [p[0][0] - m[0], p[0][1] - m[1], p[0][2] - m[2]]) < 0 ? p.slice().reverse() : p, s);
  }
  /** Quader von (x0,y0,z0) bis (x1,y1,z1) mit gebrochenen Kanten. ohne: Seiten weglassen, z. B. '-y' */
  kasten(x0, y0, z0, x1, y1, z1, f = 0.012, ohne = '') {
    const m = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2];
    f = Math.min(f, h[0] * 0.95, h[1] * 0.95, h[2] * 0.95);
    const p = (v, a) => v.map((s, i) => m[i] + s * (i === a ? h[i] : h[i] - f));
    for (let a = 0; a < 3; a++) {
      const u = (a + 1) % 3, w = (a + 2) % 3;
      for (const s of [1, -1]) {
        if (ohne.includes((s > 0 ? '+' : '-') + 'xyz'[a])) continue;
        this.weg([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const v = [0, 0, 0]; v[a] = s; v[u] = i; v[w] = j; return p(v, a); }), m);
      }
      if (f > 0) for (const s of [1, -1]) for (const t of [1, -1]) {       // Kanten
        const v = (a1, e) => { const x = [0, 0, 0]; x[u] = s; x[w] = t; x[a] = e; return p(x, a1); };
        this.weg([v(u, -1), v(u, 1), v(w, 1), v(w, -1)], m);
      }
    }
    if (f > 0) for (const i of [1, -1]) for (const j of [1, -1]) for (const k of [1, -1]) this.weg([p([i, j, k], 0), p([i, j, k], 1), p([i, j, k], 2)], m);
    return this;
  }
  /** Drehkörper: Profil [[Radius, Höhe], …] von unten nach oben, n Seiten. */
  dreh(profil, n = 12, o = {}) {
    const { start = 0, welle = 0, bogen = 2 * Math.PI } = o;
    const ring = profil.map(([r, y]) => Array.from({ length: n + 1 }, (_, i) => {
      const w = start + (i / n) * bogen, q = r * (1 + (i % 2 && i !== n ? -welle : 0));
      return [Math.cos(w) * q, y, -Math.sin(w) * q];
    }));
    for (let j = 1; j < ring.length; j++) for (let i = 0; i < n; i++) {
      const a = ring[j - 1][i], b = ring[j - 1][i + 1], c = ring[j][i + 1], d = ring[j][i];
      if (profil[j - 1][0] < 1e-6) this.flaeche([a, c, d]);
      else if (profil[j][0] < 1e-6) this.flaeche([a, b, d]);
      else if (welle) { this.flaeche([a, b, c]); this.flaeche([a, c, d]); } else this.flaeche([a, b, c, d]);
    }
    if (o.boden) this.flaeche(ring[0].slice(0, n).reverse());
    if (o.deckel) this.flaeche(ring[ring.length - 1].slice(0, n));
    return this;
  }
  zylinder(r0, r1, h, n = 12, o = {}) { return this.dreh([[r0, 0], [r1, h]], n, { boden: true, deckel: true, ...o }); }
  /** Dose mit gebrochenen Kanten */
  dose(r, h, n = 12, f = 0.01) { return this.dreh([[r - f, 0], [r, f], [r, h - f], [r - f, h]], n, { boden: true, deckel: true }); }
  /** Kantige Kugel (oder Ei): Mitte 0, leicht unregelmässig. */
  kugel(r, stufe = 1, unruhe = 0.05, samen = 3) {
    const t = (1 + Math.sqrt(5)) / 2, rnd = zufall(samen);
    let e = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(einheit);
    let d = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let s = 0; s < stufe; s++) {
      const da = new Map(), mitte = (a, b) => { const k = a < b ? a * 9999 + b : b * 9999 + a; if (!da.has(k)) { da.set(k, e.length); e.push(einheit([e[a][0] + e[b][0], e[a][1] + e[b][1], e[a][2] + e[b][2]])); } return da.get(k); };
      d = d.flatMap(([a, b, c]) => { const x = mitte(a, b), y = mitte(b, c), z = mitte(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; });
    }
    e = e.map((p) => { const q = r * (1 + (rnd() - 0.5) * 2 * unruhe); return [p[0] * q, p[1] * q, p[2] * q]; });
    for (const [a, b, c] of d) this.flaeche([e[a], e[b], e[c]]);
    return this;
  }
  /** Rohr entlang von Punkten; radius als Zahl oder je Punkt. */
  rohr(p, radius, n = 6, zu = true) {
    const rad = (i) => (Array.isArray(radius) ? radius[i] : radius);
    let u = null;
    const ringe = p.map((x, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], t = einheit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      if (!u) u = einheit(kreuz(Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t));
      const c = punkt(u, t); u = einheit([u[0] - t[0] * c, u[1] - t[1] * c, u[2] - t[2] * c]);
      const w = kreuz(t, u);
      return Array.from({ length: n }, (_, k) => { const g = ((k + 0.5) / n) * 2 * Math.PI, cs = Math.cos(g) * rad(i), sn = Math.sin(g) * rad(i); return [x[0] + u[0] * cs + w[0] * sn, x[1] + u[1] * cs + w[1] * sn, x[2] + u[2] * cs + w[2] * sn]; });
    });
    for (let i = 1; i < ringe.length; i++) for (let k = 0; k < n; k++) this.flaeche([ringe[i - 1][k], ringe[i - 1][(k + 1) % n], ringe[i][(k + 1) % n], ringe[i][k]]);
    if (zu) { this.flaeche(ringe[0].slice().reverse()); this.flaeche(ringe[ringe.length - 1]); }
    return this;
  }
  /** Konvexes Vieleck [[x,y],…] (gegen den Uhrzeigersinn) von z0 bis z1 ausgezogen, mit schräger Vorderkante. */
  prisma(u, z0, z1, f = 0) {
    const m = u.reduce((a, p) => [a[0] + p[0] / u.length, a[1] + p[1] / u.length], [0, 0]);
    const innen = f ? u.map(([x, y]) => { const l = Math.hypot(x - m[0], y - m[1]) || 1; return [x - ((x - m[0]) / l) * f, y - ((y - m[1]) / l) * f]; }) : u;
    this.flaeche(innen.map(([x, y]) => [x, y, z1]));
    this.flaeche(u.map(([x, y]) => [x, y, z0]).reverse());
    for (let i = 0; i < u.length; i++) {
      const a = u[i], b = u[(i + 1) % u.length], c = innen[(i + 1) % u.length], d = innen[i];
      this.flaeche([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1 - f], [a[0], a[1], z1 - f]]);
      if (f) this.flaeche([[a[0], a[1], z1 - f], [b[0], b[1], z1 - f], [c[0], c[1], z1], [d[0], d[1], z1]]);
    }
    return this;
  }
  /** Leiste um ein Rechteck (x0,y0)-(x1,y1) an der Fläche z, Breite b, Dicke d. */
  rahmen(x0, y0, x1, y1, z, b, d, f = 0.004) {
    this.kasten(x0, y0, z, x1, y0 + b, z + d, f); this.kasten(x0, y1 - b, z, x1, y1, z + d, f);
    this.kasten(x0, y0 + b, z, x0 + b, y1 - b, z + d, f); this.kasten(x1 - b, y0 + b, z, x1, y1 - b, z + d, f);
    return this;
  }
  fuege(anderer) { for (const [a, b, c, s] of anderer.dreiecke) this.dreiecke.push([this.ort(a), this.ort(b), this.ort(c), s]); return this; }
  /** Ein in Blender gebautes Modell («ochsen/stuhl»), fest im Raum: Es bringt sein Bild mit (Farbe, Relief, Glanz), gebacken wird nur sein Licht. Geht nur beim Backen der Räume (raum/modelle.mjs).
   *  ton: Farbe der färbbaren Teile. leucht: leuchtet selbst (ein Lampenschirm).
   *  auf: { x, y, rand … } bringt es auf diese Breite und Höhe, ohne Rahmen und Griffe zu verzerren (siehe passend).
   *  Jedes Dreieck trägt an fünfter Stelle, was die Ecken ausser ihrem Ort wissen */
  modell(name, { ton = null, leucht = 0, auf = null } = {}) {
    if (!Bau.modelle) throw new Error('Modelle aus Blender gibt es nur beim Backen der Räume.');
    const m = this.m, k = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]], spiegel = m[0] * k[0] + m[1] * k[1] + m[2] * k[2] < 0, v = spiegel ? -1 : 1;
    const farbe = ton == null ? null : typeof ton === 'number' ? hex(ton) : ton, ecken = new Map(), stoffe = new Map(), form = Bau.modelle(name), passt = auf ? passend(...reichweite(form), auf) : (p) => p, ecke = (e) => {
      let q = ecken.get(e); if (!q) ecken.set(e, (q = { p: this.ort(passt(e.p)), mehr: { uv: e.uv, n: einheit([0, 3, 6].map((a) => v * (k[a] * e.n[0] + k[a + 1] * e.n[1] + k[a + 2] * e.n[2]))), t: [...einheit([0, 4, 8].map((a) => m[a] * e.t[0] + m[a + 1] * e.t[1] + m[a + 2] * e.t[2])), e.t[3] * v], f: farbe && e.ton > 0 ? farbe.map((x) => 1 + (x - 1) * e.ton) : null } })); return q;
    };
    for (const { d, s } of form) {
      const [a, b, c] = (spiegel ? [d[0], d[2], d[1]] : d).map(ecke), f = a.mehr.f; let w = s;
      if (f || leucht) { const n = s; w = stoffe.get(n); if (!w) stoffe.set(n, (w = { ...s, leucht, f: f && s.art !== 'metall' ? s.f.map((x, i) => x * f[i]) : s.f })); }
      this.dreiecke.push([a.p, b.p, c.p, w, [a.mehr, b.mehr, c.mehr]]);
    }
    return this;
  }
}
/**
 * Bringt ein Modell auf eine andere Breite (x) und Höhe (y), ohne Rahmen, Ecken und Griffe zu verzerren: Was näher als «rand» am Rand liegt, rückt nur; gestreckt wird, was dazwischen liegt.
 * kern: so weit um die Mitte herum bleibt es ebenfalls, wie es ist (ein Bullauge soll rund bleiben). rand und kern: eine Zahl oder [für x, für y]. Unten bleibt unten; links: Auch die linke Kante bleibt, wo sie ist (ein Scharnier).
 * min, max: die Ausdehnung des Modells. Liefert eine Funktion, die einen Punkt verschiebt
 */
export function passend(min, max, { x = null, y = null, rand = 0.1, kern = 0, links = false }) {
  const achse = [x, y].map((ziel, a) => {
    if (ziel == null) return null; const h = (max[a] - min[a]) / 2, z = ziel / 2, r = Math.min(Array.isArray(rand) ? rand[a] : rand, h * 0.98, z * 0.98), k = Math.min(Array.isArray(kern) ? kern[a] : kern, h - r - 1e-4, z - r - 1e-4);
    return { m: (min[a] + max[a]) / 2, h, z, r, k: Math.max(0, k), neu: a || links ? min[a] + z : (min[a] + max[a]) / 2 };
  });
  return (p) => p.map((q, a) => { const A = achse[a]; if (!A) return q; const d = q - A.m, b = Math.abs(d), s = Math.sign(d); return A.neu + s * (b >= A.h - A.r ? A.z - (A.h - b) : b <= A.k ? b : A.k + ((b - A.k) * (A.z - A.r - A.k)) / (A.h - A.r - A.k)); });
}
/** Wie weit ein Modell (Liste seiner Dreiecke) reicht */
function reichweite(form) { const min = [9e9, 9e9, 9e9], max = [-9e9, -9e9, -9e9]; for (const { d } of form) for (const e of d) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], e.p[a]); max[a] = Math.max(max[a], e.p[a]); } return [min, max]; }
