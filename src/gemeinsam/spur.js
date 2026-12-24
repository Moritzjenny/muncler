// Der Weg, den ein Kopf gegangen ist, und was darauf liegt. Der Körper des Dackels (dackel.js) liegt immer genau dort, wo der Kopf schon war: Darum steckt er nie in einem Möbel, und er geht um jede Ecke, auch durch die Schwingtür.
// Regeln und Bild rechnen damit je für sich, aus denselben Meldungen, wo der Kopf ist.
const dicht = 0.06;
/** Der Leib: So eng biegt er sich nach oben (bogen), so hoch liegt seine Mitte, wo er am Boden schleift (unten) und über den Beinen (hoch), so viel bleibt am Boden, wenn er sich aufrichtet (steht) */
export const LEIB = { bogen: 0.26, unten: 0.121, hoch: 0.236, steht: 0.35 };
const B = LEIB.bogen, UM = (B * Math.PI) / 2, KNAPP = LEIB.unten + B - LEIB.hoch;      // UM: So viel Leib braucht der Bogen. KNAPP: Ab dieser Höhe steht er vorne ganz senkrecht
/** So hoch kommt seine Brust über ihren gewöhnlichen Platz, wenn er so lang ist */
export const hochBei = (l) => (l < LEIB.steht + UM + 0.2 ? 0 : l - LEIB.steht - UM + KNAPP);
/** So weit hinter dem Hals liegt sein Schwanzansatz auf der Spur, wenn er die Brust so hoch hebt: Was vorne senkrecht steht, fehlt hinten */
export const hinten = (l, auf) => { const u = Math.max(0, Math.min(1, auf / KNAPP)), s = u * u * (3 - 2 * u); return l + s * (B - UM - Math.max(0, auf - KNAPP)); };
export class Spur {
  /** punkte: [Raum, x, z, weg], der neueste zuletzt. weg: So weit war der Kopf bis dorthin gelaufen. Bei der Tür liegen zwei mit demselben weg, einer in jedem Raum */
  constructor() { this.punkte = []; this.weg = 0; }
  /** Hinstellen: Der Kopf ist bei (x, z) und schaut nach w, dahinter liegen l Meter gerade */
  stellen(raum, x, z, w, l) { this.punkte = [[raum, x - Math.sin(w) * l, z - Math.cos(w) * l, 0], [raum, x, z, l]]; this.weg = l; return this; }
  /** Der Kopf ist jetzt hier. Sprang er in den andern Raum, ist er durch die Tür */
  kopf(raum, x, z) {
    const P = this.punkte, e = P[P.length - 1], v = P[P.length - 2]; if (!e) { P.push([raum, x, z, this.weg]); return this; } if (e[0] !== raum) { P.push([raum, x, z, this.weg], [raum, x, z, this.weg]); return this; }
    if (v && v[0] === raum && e[3] - v[3] < dicht) { e[1] = x; e[2] = z; e[3] = this.weg = v[3] + Math.hypot(x - v[1], z - v[2]); } else { const d = Math.hypot(x - e[1], z - e[2]); if (d < 1e-4) return this; this.weg += d; P.push([raum, x, z, this.weg]); } return this;
  }
  /** Was weiter als l Meter hinter dem Kopf liegt, braucht niemand mehr */
  kuerzen(l) { const P = this.punkte; let n = 0; while (n < P.length - 2 && P[n + 1][3] < this.weg - l) n++; if (n > 40) P.splice(0, n); return this; }
  /** Der Ort s Meter hinter dem Kopf: { raum, x, z, tx, tz }. tx, tz: wohin er dort lief. Weiter hinten als gemerkt geht es gerade weiter */
  bei(s, o = {}) {
    const P = this.punkte, W = this.weg - s; let a = 0, b = P.length - 1; if (b < 0) return null; while (a < b) { const m = (a + b + 1) >> 1; if (P[m][3] <= W) a = m; else b = m - 1; }
    let p = P[a], q = P[a + 1]; if (!q || q[0] !== p[0] || q[3] - p[3] < 1e-5) { q = p; p = P[a - 1]; if (!p || p[0] !== q[0] || q[3] - p[3] < 1e-5) { p = P[a]; q = P[a + 1] && P[a + 1][0] === p[0] ? P[a + 1] : null; } }
    if (!q) return Object.assign(o, { raum: p[0], x: p[1], z: p[2], tx: 0, tz: 1 }); const d = q[3] - p[3] || 1e-5, tx = (q[1] - p[1]) / d, tz = (q[2] - p[2]) / d, l = Math.hypot(tx, tz) || 1, u = W - p[3]; return Object.assign(o, { raum: p[0], x: p[1] + tx * u, z: p[2] + tz * u, tx: tx / l, tz: tz / l });
  }
  /** Der nächste Punkt des Körpers (zwischen 0 und l hinter dem Kopf) zu (x, z) in diesem Raum: { d, s }, oder null */
  naechster(raum, x, z, l) {
    const P = this.punkte; let best = null; for (let i = P.length - 1; i > 0; i--) { const b = P[i], a = P[i - 1]; if (this.weg - b[3] > l) break; if (a[0] !== raum || b[0] !== raum) continue; const dx = b[1] - a[1], dz = b[2] - a[2], n = dx * dx + dz * dz, u = n > 1e-9 ? Math.max(0, Math.min(1, ((x - a[1]) * dx + (z - a[2]) * dz) / n)) : 1, s = this.weg - (a[3] + (b[3] - a[3]) * u), d = Math.hypot(a[1] + dx * u - x, a[2] + dz * u - z); if (s <= l && (!best || d < best.d)) best = { d, s }; } return best;
  }
}
