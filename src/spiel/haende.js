// Ich-Sicht: die eigenen Hände. Zwei schwebende Hände mit Ärmelansatz, ohne Arme. Sie halten, was man trägt, greifen zu,
// stossen die Schwingtür auf, werfen und schlenkern beim Gehen. Bewegt wird nur mit Rechnung: Jede Hand hat ein Ziel
// (Ort, Drehung, wie weit die Finger gekrümmt sind) und gleitet dorthin.
import { Group } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { bauen } from './stoffe.js';

const WEISS = stoff(0xfaf3e8), P2 = Math.PI / 2;
const ei = (b, f, x, y, z, rx, ry, rz) => b.bei(x, y, z, () => b.mit(f).mass(rx, ry, rz).kugel(1, 2, 0));
const glied = (haut, l, r, spitz) => bauen((b) => { b.mit(haut).rohr([[0, 0, 0.006], [0, 0, -l * 0.55], [0, 0, -l * 0.92], [0, 0, -l]], [r, r * 0.97, r * (spitz ? 0.82 : 0.95), r * (spitz ? 0.45 : 0.8)], 8); }, false, true);
// Finger von oben (Zeigefinger) nach unten: Höhe am Handteller, Länge, Dicke
const FINGER = [[0.0335, 0.037, 0.0122], [0.0115, 0.041, 0.0126], [-0.011, 0.037, 0.012], [-0.0325, 0.03, 0.0108]];

/** Rechte Hand: Handgelenk im Ursprung, Finger nach vorne (−z), Daumen oben, Handfläche nach links. Die linke ist dieselbe, gespiegelt. */
function hand(haut, schuerze) {
  const g = new Group(), h = stoff(haut), f = [];
  g.add(bauen((b) => {
    ei(b, h, 0, 0, -0.047, 0.0235, 0.047, 0.052); ei(b, h, -0.004, 0.026, -0.022, 0.02, 0.024, 0.03);
    // Ärmel der Kochjacke mit einem Streifen in der eigenen Farbe: Er läuft nach hinten aus dem Bild (lang genug, dass man auch bei gehobener Hand sein Ende nie sieht)
    b.in(() => { b.drehX(P2); b.mass(0.86, 1, 1); b.mit(WEISS).dreh([[0.03, 0.006], [0.044, 0.012], [0.047, 0.02], [0.048, 0.05], [0.045, 0.058], [0.05, 0.064], [0.084, 0.56]], 14, { boden: true }); b.mit(stoff(schuerze)).dreh([[0.0482, 0.026], [0.0494, 0.028], [0.0494, 0.042], [0.0482, 0.044]], 14); });
  }, false, true));
  for (const [y, l, r] of FINGER) { const a = new Group(), c = new Group(); a.position.set(-0.002, y, -0.09); a.add(glied(h, l, r)); c.position.z = -l * 0.94; c.add(glied(h, l * 0.86, r * 0.93, true)); a.add(c); g.add(a); f.push([a, c]); }
  const d = new Group(), e = new Group(); d.position.set(-0.006, 0.037, -0.03); d.add(glied(h, 0.034, 0.0148)); e.position.z = -0.032; e.add(glied(h, 0.03, 0.0135, true)); d.add(e); g.add(d);
  return { g, f, d, e };
}

// Haltungen der rechten Hand: [x, y, z, rx, ry, rz, Finger 0–1, Daumen 0–1, Daumenspitze]. Die linke spiegelt x, ry und rz.
// Daumenspitze (darf fehlen): um so viel ist das vordere Daumenglied weiter oder weniger weit gebeugt. Mit einem weit herübergelegten Daumen (über 1)
// und gestreckter Spitze (negativ) liegt er quer über dem, was die Finger von der anderen Seite umfassen.
// «fest»: Die Hand umgreift das Ding. Der Ort ist dann in der Hand selbst gemessen (wo das Ding in ihr liegt) und dreht sich mit ihr mit.
// «lehnt»: So weit lehnt das Ding dabei zu einem hin (welt.js stellt es so ins Bild).
// rz: 0 = Daumen oben, −π/2 = Handfläche oben, π/2 = Handfläche unten. Orte mit «+»: gemessen vom Ding, das man trägt.
const OBEN = -P2;
const LEER = [0.225, -0.25, -0.5, 0.36, 0.22, 0.95, 0.36, 0.3], BEREIT = [0.21, -0.2, -0.5, 0.45, 0.12, -0.25, 0.12, 0.05], WEG = [0.3, -0.5, -0.3, 0.3, 0, 0, 0.4, 0.2];
export const HALTEN = {
  teller: { r: [0.168, -0.018, 0.03, 0.42, 0.0, OBEN + 0.3, 0.12, 0.55], l: 'spiegel' },
  stuecke: { r: [0.078, -0.07, 0.03, 0.45, 0.1, OBEN + 0.55, 0.5, 0.25], l: 'spiegel' },
  scherben: { r: [0.085, -0.055, 0.03, 0.45, 0.1, OBEN + 0.5, 0.45, 0.25], l: 'spiegel' },
  wein: { r: [0.066, -0.03, 0.082, 0.3, -0.2, 0, 0.5, 1.58, -1.2], l: null, fest: true, lehnt: 0.15 },      // die Flasche steht in der Faust: Finger hinten herum, der Daumen quer über die Vorderseite
  loescher: { r: [0.098, -0.085, 0.04, 0.55, 0.15, -0.15, 0.6, 0.35], l: [-0.085, -0.125, -0.03, 0.6, 0.1, -0.3, 0.55, 0.3] },
  mopp: { r: [0.055, -0.24, 0.13, 0.5, 0.3, 0.25, 1, 0.85], l: [-0.13, -0.3, 0.2, 0.45, 0.3, 0.3, 1, 0.85] },
  hummer: { r: [0.035, -0.085, 0.05, 0.4, 0.2, OBEN + 0.2, 0.5, 0.3], l: 'angst' },
};

export class Haende extends Group {
  constructor(farbe) {
    super(); this.farbe = farbe; this.h = [hand(farbe.haut, farbe.schuerze), hand(farbe.haut, farbe.schuerze)]; this.h[0].g.scale.x = -1; this.ist = [LEER.slice(), LEER.slice()]; this.ist[0][0] *= -1; this.griff = null; this.t = 0; this.schwung = 0;
    for (const x of this.h) this.add(x.g);
  }
  /** Zugreifen: 'eine' (die rechte greift nach vorne), 'beide' (stossen, packen), 'wurf' (beide schleudern nach vorne oben) */
  greifen(art = 'eine') { this.griff = { t: 0, art }; }
  /**
   * o: { ding: Art des Getragenen oder null, ort: [x, y, z] des Dings im Bild, geht: 0 | 1 | 2 (Spurt), fremd: liegt, fliegt oder wird getragen,
   *      bereit: Es gibt etwas zum Anfassen, schritt: Phase der Schritte, kipp: um so viel ist die Hand samt dem, was sie umgreift, gerade nach innen gedreht (Wein einflössen),
   *      straff: Die Hände folgen dem Ding ohne Nachziehen (beim Zustossen) }
   */
  schritt(dt, o) {
    this.t += dt; const t = this.t, G = this.griff; if (G && (G.t += dt / (G.art === 'eine' ? 0.34 : 0.42)) >= 1) this.griff = null; const a = this.griff ? Math.sin(Math.min(1, this.griff.t) * Math.PI) : 0;
    this.schwung += ((o.geht ? (o.geht === 2 ? 1.7 : 1) : 0) - this.schwung) * Math.min(1, dt * 8);
    for (let i = 0; i < 2; i++) {
      const k = i ? 1 : -1, H = HALTEN[o.ding]; let z;
      if (o.fremd) z = [0.27, -0.06 + Math.sin(t * 13 + i * 2) * 0.07, -0.46, 1.0 + Math.sin(t * 11 + i) * 0.3, 0.2, -0.5 + Math.sin(t * 17 + i * 2.4) * 0.5, 0.05, 0];      // hilflos rudern
      else if (o.ding === 'koch' || o.ding === 'gast') z = [0.3, -0.62, -0.62, 0.3, 0.05, OBEN, 0.2, 0.3];      // jemanden tragen: Die Person liegt auf den Armen und verdeckt sie (welt.js: getragen). Zu sehen sind die Hände nur beim Packen und Werfen
      // «fest»: Der Ort dreht sich mit der Hand mit (gedreht wird in der Reihenfolge z, x, y, wie die Hand selbst)
      else if (H) { const p = i ? H.r : H.l; if (p === 'spiegel') z = [-H.r[0] * k, ...H.r.slice(1)]; else if (p === 'angst') z = [0.27, -0.13 + Math.sin(t * 21) * 0.012, -0.44, 1.0, 0.3, -0.6, 0.0, 0]; else if (!p) z = WEG.slice(); else z = [p[0] * k, ...p.slice(1)]; if (p && p !== 'angst' && H.fest && i) { z[5] += o.kipp || 0; const cz = Math.cos(z[5]), sz = Math.sin(z[5]), cx = Math.cos(z[3]), sx = Math.sin(z[3]), cy = Math.cos(z[4]), sy = Math.sin(z[4]), x1 = p[0] * cz - p[1] * sz, y1 = p[0] * sz + p[1] * cz, z2 = y1 * sx + p[2] * cx; z[0] = x1 * cy + z2 * sy; z[1] = y1 * cx - p[2] * sx; z[2] = -x1 * sy + z2 * cy; } if (p && p !== 'angst') { z[0] = o.ort[0] * k + z[0]; z[1] += o.ort[1]; z[2] += o.ort[2]; } }
      else { z = (o.bereit && i ? BEREIT : LEER).slice(); const s = Math.sin(o.schritt + (i ? 0 : Math.PI)) * this.schwung; z[1] += Math.max(0, s) * 0.06 + (o.geht === 2 ? 0.04 : 0); z[2] -= s * 0.035; z[3] += s * 0.12; if (o.geht === 2) z[6] = 0.95; }      // beim Gehen schwingen sie abwechselnd ins Bild, beim Spurt als Fäuste
      if (a > 0 && !o.fremd) {      // Zugreifen geht über alles: nach vorne, zupacken, zurück
        const G = this.griff, m = (x, y) => x + (y - x) * a;
        if (G.art === 'eine') { if (i && !H && o.ding !== 'koch' && o.ding !== 'gast') z = [m(z[0], 0.07), m(z[1], -0.1), m(z[2], -0.68), m(z[3], 0.2), z[4], m(z[5], 0.9), G.t > 0.42 ? 0.95 : 0.05, G.t > 0.42 ? 0.8 : 0]; }
        else if (G.art === 'wurf') z = [m(z[0], 0.2), m(z[1], 0.0), m(z[2], -0.7), m(z[3], 0.95), z[4], m(z[5], 1.2), 0.02, 0];
        else if (!H) z = [m(z[0], 0.17), m(z[1], -0.06), m(z[2], -0.64), m(z[3], 1.2), m(z[4], 0.15), m(z[5], 1.4), 0.05, 0];      // stossen: Handflächen nach vorne, Daumen zueinander
      }
      const ist = this.ist[i], u = o.straff && H ? 1 : Math.min(1, dt * (a > 0 ? 26 : 13)); ist[0] += (z[0] * k - ist[0]) * u; for (let n = 1; n < 8; n++) ist[n] += (z[n] - ist[n]) * u; ist[8] = (ist[8] || 0) + ((z[8] || 0) - (ist[8] || 0)) * u;
      const h = this.h[i]; h.g.position.set(ist[0], ist[1], ist[2]); h.g.rotation.set(ist[3], ist[4] * k, ist[5] * k, 'YXZ');
      const fi = ist[6], da = ist[7]; h.f.forEach(([p, q], n) => { p.rotation.y = fi * (1.25 + n * 0.08); q.rotation.y = fi * 1.45; }); h.d.rotation.set(0.75 - da * 0.25, 0.1 + da * 0.95, 0, 'YXZ'); h.e.rotation.y = 0.15 + da * 0.7 + ist[8];
    }
  }
}
