// Ich-Sicht: die eigenen Hände. Zwei schwebende Hände mit Ärmelansatz, ohne Arme. Sie halten, was man trägt, greifen zu,
// stossen die Schwingtür auf, werfen und schlenkern beim Gehen. Bewegt wird nur mit Rechnung: Jede Hand hat ein Ziel
// (Ort, Drehung, wie weit die Finger gekrümmt sind) und gleitet dorthin.
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Euler, Group, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { bauen } from './stoffe.js';
import { messer, wender, kelle, schwamm } from './geraete.js';

const WEISS = stoff(0xfaf3e8), P2 = Math.PI / 2;
// Masse in mm. Je Finger: Höhe, Abstand zum zweiten Gelenk, Radius, leichtes Spreizen beim Öffnen.
const FINGER = [[33.5, 35, 11.1, 0.075], [11.5, 39, 11.3, 0.02], [-11, 35, 11, -0.025], [-32.5, 28, 10.2, -0.11]];
const KREIS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * P2 / 2), Math.sin(i * P2 / 2)]);
const VORNE = new Vector3(0, 0, -1), HOCH = new Vector3(0, 1, 0);

// Ein einziges Netz vom Ärmel bis zu den Fingerspitzen. Benachbarte Finger teilen
// sich an der Wurzel eine Kante. Beim Beugen bleiben alle Verbindungen bestehen.
function handform(g, haut) {
  const punkte = [], index = [];
  const punkt = (x = 0, y = 0, z = 0) => punkte.push(x, y, z) / 3 - 1;
  function verbinde(a, b, daumenloch = false) {
    for (let i = 0; i < a.length; i++) {
      if (daumenloch && (i === 8 || i === 9)) continue;
      const j = (i + 1) % a.length;
      index.push(a[i], b[i], b[j], a[i], b[j], a[j]);
    }
  }
  function teller(z, dicke, hoehe, art) {
    const a = [], b = [], mitte = [];
    for (let j = 0; j <= 8; j++) {
      const u = (j - 4) / 4, y = hoehe * u, x = dicke * (1 - 0.38 * u ** 4);
      a.push(punkt(x, y, z)); b.push(punkt(-x, y, z));
      // Der obere Mittelpunkt entfällt in der Öffnung für den Daumen.
      if (j === 0 || (j === 8 && art !== 'daumen') || (art === 'wurzel' && j % 2 === 0)) {
        mitte[j] = punkt(0, y * 1.035, art === 'wurzel' ? z - 4 : z);
      }
    }
    return { a, b, mitte, rand: [...a, mitte[8], ...b.slice().reverse(), mitte[0]] };
  }
  const hinten = teller(-7, 20, 33), oben = teller(-25, 23, 38, 'daumen'), vorne = teller(-44, 23, 42);
  const wurzel = teller(-78, 15, 44, 'wurzel');
  const reihen = [teller(13, 19, 28), teller(1, 19, 31), hinten, oben, vorne, teller(-64, 21, 44), wurzel];
  for (let i = 1; i < reihen.length; i++) verbinde(reihen[i - 1].rand, reihen[i].rand, i === 3 || i === 4);
  const deckel = punkt(0, 0, 13), rand = reihen[0].rand;
  rand.forEach((p, i) => index.push(deckel, p, rand[(i + 1) % rand.length]));

  function finger(basis) {
    const start = punkte.length / 3;
    let letzter = basis;
    for (let i = 0; i < 8; i++) {
      const ring = KREIS.map(() => punkt());
      verbinde(letzter, ring); letzter = ring;
    }
    const spitze = punkt();
    letzter.forEach((p, i) => index.push(p, spitze, letzter[(i + 1) % letzter.length]));
    return start;
  }
  const { a, b, mitte } = wurzel;
  const fingerStart = [7, 5, 3, 1].map(j => finger([a[j], a[j + 1], mitte[j + 1], b[j + 1], b[j], b[j - 1], mitte[j - 1], a[j - 1]]));
  const daumenStart = finger([oben.a[8], hinten.a[8], hinten.mitte[8], hinten.b[8], oben.b[8], vorne.b[8], vorne.mitte[8], vorne.a[8]]);

  // Ein weicher Übergang auch an den Fingerwurzeln: die Nachbarn pro Punkt
  // einmal bestimmen. Jede Kante liegt in beiden Richtungen genau einmal vor.
  const nachbarn = Array.from({ length: punkte.length / 3 }, () => []);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i], b = index[i + 1], c = index[i + 2];
    nachbarn[a].push(b); nachbarn[b].push(c); nachbarn[c].push(a);
  }
  const roh = new Float32Array(punkte), schnitte = new BufferAttribute(roh, 3);
  const form = new BufferGeometry(), ort = new BufferAttribute(new Float32Array(roh.length), 3).setUsage(DynamicDrawUsage);
  form.setIndex(index); form.setAttribute('position', ort);
  const netz = new Mesh(form, new MeshLambertMaterial({ color: haut }));
  netz.scale.setScalar(0.001); netz.frustumCulled = false; g.add(netz);

  // Die Querschnitte folgen der Richtung des Fingers. Über den Knöcheln
  // geht die Richtung weich ins nächste Glied über, am Ende rundet sich die Kuppe.
  const ansatz = new Vector3(), eins = new Vector3(), zwei = new Vector3(), richtung = new Vector3();
  const drehung = new Quaternion(), winkel = new Euler(), x = new Vector3(), y = new Vector3(), p = new Vector3();
  function biege(start, achse, laenge, spitze, r) {
    function ring(vor, nach, radius, normal) {
      p.copy(ansatz).addScaledVector(eins, vor).addScaledVector(zwei, nach);
      drehung.setFromUnitVectors(achse, normal);
      x.set(1, 0, 0).applyQuaternion(drehung).multiplyScalar(radius);
      if (achse === HOCH) y.set(0, 0, 1); else y.set(0, 1, 0);
      y.applyQuaternion(drehung).multiplyScalar(radius);
      for (const [u, v] of KREIS) schnitte.setXYZ(start++, p.x + x.x * u + y.x * v, p.y + x.y * u + y.y * v, p.z + x.z * u + y.z * v);
    }
    const daumen = achse === HOCH;
    ring(daumen ? 13 : 3, 0, r * 1.06, richtung.addVectors(achse, eins).normalize());
    ring(daumen ? 18 : 10, 0, r, eins);
    ring(laenge - 13, 0, r * 0.98, eins);
    ring(laenge - 4, 4, r * 0.97, richtung.addVectors(eins, zwei).normalize());
    ring(laenge, 13, r * 0.94, zwei);
    ring(laenge, spitze - r * 0.86, r * 0.9, zwei);
    ring(laenge, spitze - r * 0.38, r * 0.77, zwei);
    ring(laenge, spitze - r * 0.1, r * 0.44, zwei);
    p.copy(ansatz).addScaledVector(eins, laenge).addScaledVector(zwei, spitze);
    schnitte.setXYZ(start, p.x, p.y, p.z);
  }

  let zuletzt = -1, daumen = -1, knick = -1;
  function biegen(fi, da, ende) {
    if (Math.abs(fi - zuletzt) + Math.abs(da - daumen) + Math.abs(ende - knick) < 0.0001) return;
    zuletzt = fi; daumen = da; knick = ende;
    for (let n = 0; n < FINGER.length; n++) {
      const [hoehe, l, r, offen] = FINGER[n], beugung = fi * (1.25 + n * 0.08);
      ansatz.set(-2, hoehe, -90);
      eins.set(0, offen * (1 - fi), -1).normalize().applyAxisAngle(HOCH, beugung);
      zwei.copy(eins).applyAxisAngle(HOCH, fi * 1.45);
      biege(fingerStart[n], VORNE, l, l * 0.91, r);
    }
    ansatz.set(-6, 37, -30);
    winkel.set(0.75 - da * 0.25, 0.1 + da * 0.95, 0, 'YXZ');
    eins.copy(VORNE).applyEuler(winkel);
    zwei.copy(VORNE).applyAxisAngle(HOCH, 0.15 + da * 0.7 + ende).applyEuler(winkel);
    biege(daumenStart, HOCH, 32, 30, 14.4);
    for (let i = 0; i < nachbarn.length; i++) {
      const liste = nachbarn[i];
      let x = 0, y = 0, z = 0;
      for (const j of liste) { x += roh[3 * j]; y += roh[3 * j + 1]; z += roh[3 * j + 2]; }
      const w = i < fingerStart[0] || i >= daumenStart ? 0.64 : 0.42;
      ort.setXYZ(i, roh[3 * i] * (1 - w) + w * x / liste.length, roh[3 * i + 1] * (1 - w) + w * y / liste.length, roh[3 * i + 2] * (1 - w) + w * z / liste.length);
    }
    ort.needsUpdate = true; form.computeVertexNormals();
  }
  biegen(0, 0, 0);
  return biegen;
}

/** Rechte Hand: Handgelenk im Ursprung, Finger nach vorne (−z), Daumen oben, Handfläche nach links. Die linke ist dieselbe, gespiegelt. */
function hand(haut, schuerze) {
  const g = new Group();
  g.add(bauen((b) => {
    // Ärmel der Kochjacke mit einem Streifen in der eigenen Farbe: Er läuft nach hinten aus dem Bild (lang genug, dass man auch bei gehobener Hand sein Ende nie sieht)
    b.in(() => { b.drehX(P2); b.mass(0.86, 1, 1); b.mit(WEISS).dreh([[0.03, 0.006], [0.044, 0.012], [0.047, 0.02], [0.048, 0.05], [0.045, 0.058], [0.05, 0.064], [0.084, 0.56]], 14, { boden: true }); b.mit(stoff(schuerze)).dreh([[0.0482, 0.026], [0.0494, 0.028], [0.0494, 0.042], [0.0482, 0.044]], 14); });
  }, false, true));
  return { g, biegen: handform(g, haut) };
}

/** Die linke Hand eines Gasts, der nach dem Knauf der Silberhaube greift (haubenbild.js). aermel: seine Farbe als [r, g, b] */
export function greifhand(haut, aermel) {
  const g = new Group(), innen = new Group(), S = bauen((b) => { b.in(() => { b.drehX(P2); b.mass(0.86, 1, 1); b.mit(aermel ? stoff(new Color(...aermel).getHex()) : WEISS).dreh([[0.034, 0.006], [0.052, 0.012], [0.056, 0.022], [0.054, 0.05], [0.07, 0.6]], 14, { boden: true }); }); }); innen.scale.x = -1; innen.add(S); g.add(innen); const biegen = handform(innen, haut); return { g, biegen };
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
  brenner: { r: [0.066, -0.03, 0.082, 0.3, -0.2, 0, 0.5, 1.58, -1.2], l: null, fest: true },      // Flambierbrenner: in der Faust wie die Flasche
  kaffee: { r: [0.086, 0.012, 0.09, 0.3, -0.2, 0, 0.34, 1.45, -1.1], l: null, fest: true },      // die Tasse steht in der Faust wie die Flasche, der Henkel schaut nach links
  bier: { r: [0.082, 0.045, 0.085, 0.3, -0.2, 0, 0.34, 1.45, -1.1], l: null, fest: true },      // Goldener Ochsen: Die Stange steht in der Faust wie die Tasse
  loescher: { r: [0.098, -0.085, 0.04, 0.55, 0.15, -0.15, 0.6, 0.35], l: [-0.085, -0.125, -0.03, 0.6, 0.1, -0.3, 0.55, 0.3] },
  loescherAn: { r: [0.098, -0.085, 0.04, 0.55, 0.15, -0.15, 0.95, 0.75], l: [-0.29, -0.14, 0.02, 0.62, 0.3, -0.35, 0.8, 0.85] },      // er spritzt (loescherbild.js): Die linke Hand hält die Düse
  mopp: { r: [0.055, -0.24, 0.13, 0.5, 0.3, 0.25, 1, 0.85], l: [-0.13, -0.3, 0.2, 0.45, 0.3, 0.3, 1, 0.85] },
  hummer: { r: [0.035, -0.085, 0.05, 0.4, 0.2, OBEN + 0.2, 0.5, 0.3], l: 'angst' },
  sack: { r: [0.135, 0.07, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' },      // Mensa: Der Sack steht zwischen den Händen, die Schale liegt mit ihrem Rand auf ihnen
  schale: { r: [0.16, -0.044, 0.108, 0.173, 0.237, -0.232, 0.079, 1.02, -0.925], l: 'spiegel' },
  gold: { r: [0.201, -0.038, 0.077, 0, 0.735, -1.467, 0.09, 0.99, -1.4], l: 'spiegel' },
  tablett: { r: [0.196, -0.024, 0.108, 0, 0.735, -1.467, 0.09, 0.99, -1.4], l: 'spiegel' },
  caquelon: { r: [0.15, -0.03, 0.06, 0.25, 0.2, -0.2, 0.3, 0.8, -0.8], l: 'spiegel' },      // Berghütte: Das Caquelon hält man mit beiden Händen am Bauch, die Scheite liegen auf den Unterarmen
  scheit: { r: [0.2, -0.07, 0.06, 0.2, 0.5, -1.2, 0.2, 0.9, -1.2], l: 'spiegel' },
  // Pfeffermühle: Auf der Schulter greift die rechte Hand von aussen über den Hals (der Ort ist dort, wo sie zupackt), beim Mahlen fassen beide um den Schaft
  muehle: { r: [0.065, 0.065, 0, -0.25, 1.2, P2, 0.65, 0.8], l: null }, mahlen: { r: [0.05, -0.13, 0.05, 0.35, 0.35, 0.1, 0.62, 0.9], l: [-0.06, 0.02, 0.04, 0.3, 0.2, 0.2, 0.62, 0.9] },
  mahlenEng: { r: null, l: [-0.06, 0.02, 0.04, 0.3, 0.2, 0.2, 0.62, 0.9] },      // Handy hochkant: Der rechte Arm ginge quer über das Gesicht des Gasts
  // Lagerhalle: die Geräte. Alle trägt man mit beiden Händen an den Seiten, die Hände weiter unten als die Mitte
  wecker: { r: [0.085, 0.05, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' }, spender: { r: [0.085, 0.05, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' },
  schneider: { r: [0.205, 0.06, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' }, kiste: { r: [0.15, 0.05, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' }, haube: { r: [0.335, -0.155, 0, 0.6, 0.4, 0.2, 0.35, 0.6], l: 'spiegel' }, buh: { r: [0.41, 0.03, -0.56, 1.25, -0.2, 1.0, 0, 0], l: 'spiegel' }, fritteuse: { r: [0.18, 0.06, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' }, spueler: { r: [0.21, 0.2, 0.03, 0.35, 0.2, 0.25, 0.4, 0.5], l: 'spiegel' },
};

// Die schnellen Handgriffe (flink.js): Werkzeug und Weg. Das Werkzeug steckt nur so lange in der rechten Faust. achsen: wohin x, y und z des Werkzeugs in der Hand zeigen, ort: wo es in ihr sitzt.
// r und l: der Weg der rechten und der linken Hand, je Stelle [Zeit 0–1, x, y, z, rx, ry, rz, Finger, Daumen], gemessen vom Ziel (wo der Ort im Bild der Hände liegt); dazwischen gleiten sie
const FAUST = [0.95, 0.85], HALB = [0.45, 0.35], AUF = [0.02, 0], HOLT = [1.17, 1.05, 2.11], SCHLAG = [0.467, 0.403, 2.165], WENDE = [0.31, 0.56, 2.53], STIEL = [0.52, 0.54, 1.54], RUEHRT = [0.36, 0.51, 0.34], GIESST = [0.315, 0.86, -0.31];
const TUN = {
  hieb: { dauer: 0.46, bau: messer, gross: 0.72, achsen: [[0, -0.7071, 0.7071], [0.7299, -0.4833, -0.4833], [0.6835, 0.5161, 0.5161]], ort: [-0.0665, 0.1329, -0.1911],
    r: [[0, 0.2, 0.15, 0.07, ...HOLT, ...FAUST], [0.07, 0.2, 0.19, 0.08, ...HOLT, ...FAUST], [0.15, 0.17, -0.06, 0.04, ...SCHLAG, ...FAUST], [0.24, 0.17, -0.045, 0.04, ...SCHLAG, ...FAUST], [0.33, 0.17, -0.06, 0.04, ...SCHLAG, ...FAUST], [0.62, 0.17, -0.06, 0.04, ...SCHLAG, ...FAUST], [1, 0.3, -0.3, 0.15, ...SCHLAG, ...FAUST]],
    l: [[0, 0.13, -0.06, 0.05, 0.3, 0.5, 0.9, ...HALB], [0.12, 0.13, -0.06, 0.05, 0.3, 0.5, 0.9, ...HALB], [0.24, 0.22, -0.01, 0.07, 0.8, 0.5, 0.6, ...AUF], [0.6, 0.2, -0.06, 0.07, 0.5, 0.45, 0.8, ...HALB], [1, 0.22, -0.16, 0.08, 0.36, 0.3, 0.95, ...HALB]] },      // die linke zuckt zurück: Das war knapp
  wenden: { dauer: 0.46, bau: wender, gross: 0.62, achsen: [[-0.6285, -0.55, -0.55], [0.6324, -0.773, 0.0503], [-0.4528, -0.3162, 0.8337]], ort: [-0.0292, 0.1547, -0.2613],
    r: [[0, 0.3, 0.03, 0.04, ...WENDE, ...FAUST], [0.15, 0.17, -0.0, 0.02, ...WENDE, ...FAUST], [0.4, 0.15, 0.14, 0.02, 0.6, 0.9, 1.5, ...FAUST], [0.65, 0.19, 0.06, 0.04, 0.4, 0.7, 2.2, ...FAUST], [1, 0.32, -0.12, 0.1, ...WENDE, ...FAUST]] },
  schwenken: { dauer: 0.5, r: [[0, 0.054, -0.019, 0.089, ...STIEL, ...FAUST], [0.85, 0.054, -0.019, 0.089, ...STIEL, ...FAUST], [1, 0.1, -0.08, 0.12, ...STIEL, ...HALB]] },      // die Faust sitzt am Pfannenstiel und geht mit ihm mit
  ruehren: { dauer: 0.62, bau: kelle, gross: 0.62, achsen: [[0, 0, -1], [-0.309, 0.9511, 0], [0.9511, 0.309, 0]], ort: [-0.0641, -0.2115, -0.1], r: Array.from({ length: 13 }, (_, i) => { const u = i / 12, w = u * 11; return i === 12 ? [1, 0.3, -0.05, 0.1, ...RUEHRT, ...FAUST] : [u, 0.1 + Math.cos(w) * 0.035, 0.15 + Math.sin(w) * 0.012, 0.05 + Math.sin(w) * 0.03, ...RUEHRT, ...FAUST]; }) },
  giessen: { dauer: 0.44, r: [[0, 0.12, -0.02, 0.05, ...GIESST, ...HALB], [0.1, 0.091, -0.041, 0.035, ...GIESST, 0.7, 0.8], [0.9, 0.091, -0.041, 0.035, ...GIESST, 0.7, 0.8], [1, 0.16, -0.08, 0.08, ...GIESST, ...HALB]] },
};
const MITTE = [0, -0.11, -0.6];
/** Auf dem Weg w, zur Zeit t */
function unterwegs(w, t) { let i = 1; while (i < w.length - 1 && w[i][0] < t) i++; const a = w[i - 1], b = w[i], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), s = u * u * (3 - 2 * u); return a.slice(1).map((x, n) => x + (b[n + 1] - x) * s); }

/** Hilflos rudern: Man wird getragen, oder es brennt einem die Mütze */
const rudern = (t, i) => [0.27, -0.06 + Math.sin(t * 13 + i * 2) * 0.07, -0.46, 1.0 + Math.sin(t * 11 + i) * 0.3, 0.2, -0.5 + Math.sin(t * 17 + i * 2.4) * 0.5, 0.05, 0];
export class Haende extends Group {
  constructor(farbe) {
    super(); this.farbe = farbe; this.h = [hand(farbe.haut, farbe.schuerze), hand(farbe.haut, farbe.schuerze)]; this.h[0].g.scale.x = -1; this.ist = [LEER.slice(), LEER.slice()]; this.ist[0][0] *= -1; this.griff = null; this.t = 0; this.schwung = 0;
    for (const x of this.h) this.add(x.g);
  }
  /** Goldtablett: Die frische Greifpose um denselben Punkt wie das Tablett drehen.
   * schritt setzt beide Hände jedes Bild neu, die Neigung summiert sich also nicht. */
  mitNeigen(tablett) {
    for (const { g } of this.h) {
      g.position.sub(tablett.position).applyQuaternion(tablett.quaternion).add(tablett.position);
      g.quaternion.premultiply(tablett.quaternion);
    }
  }
  /** Zugreifen: 'eine' (die rechte greift nach vorne), 'halt' (die rechte zeigt kurz die Handfläche: Moment, das kostet mehr!), 'beide' (stossen, packen), 'wurf' (beide schleudern nach vorne oben) */
  greifen(art = 'eine', ziel = null) { this.griff = { t: 0, art }; if (ziel) this.ziel = ziel; }
  /** Solange das in jedem Bild gerufen wird, arbeiten beide Hände (waschen: Sie schrubben im Schaum) */
  arbeite(art, ziel = null) { this.arbeit = { art, bis: this.t + 0.12 }; if (ziel) this.ziel = ziel; }
  /** Das Werkzeug des schnellen Handgriffs, der gerade läuft, in der rechten Faust. null: keines */
  werkzeug(name) {
    this.zeug ||= {}; for (const n in this.zeug) this.zeug[n].visible = n === name; if (!name || this.zeug[name]) return;
    const g = new Group(), T = TUN[name]; if (T) { g.add(T.bau()); g.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(...T.achsen.map((a) => new Vector3(...a)))); g.position.set(...T.ort); g.scale.setScalar(T.gross); } else { g.add(schwamm()); g.position.set(-0.045, 0, -0.085); g.rotation.z = P2; g.scale.setScalar(0.7); } this.h[1].g.add(g); this.zeug[name] = g;
  }
  /**
   * o: { ding: Art des Getragenen oder null, ort: [x, y, z] des Dings im Bild, geht: 0 | 1 | 2 (Spurt), fremd: liegt, fliegt oder wird getragen, haelt: [x, y, z], woran sich beide Hände dabei festhalten,
   *      bereit: Es gibt etwas zum Anfassen, schritt: Phase der Schritte, kipp: um so viel ist die Hand samt dem, was sie umgreift, gerade nach innen gedreht (Wein einflössen),
   *      straff: Die Hände folgen dem Ding ohne Nachziehen (beim Zustossen), wild: Die freie Hand rudert (die Mütze brennt) }
   */
  schritt(dt, o) {
    this.t += dt; const t = this.t, G = this.griff; if (G && (G.t += dt / (TUN[G.art]?.dauer ?? (G.art === 'eine' ? 0.34 : 0.42))) >= 1) this.griff = null; const a = this.griff ? Math.sin(Math.min(1, this.griff.t) * Math.PI) : 0;
    this.schwung += ((o.geht ? (o.geht === 2 ? 1.7 : 1) : 0) - this.schwung) * Math.min(1, dt * 8);
    const flink = !o.fremd && this.griff ? TUN[this.griff.art] : null, schrubbt = !flink && !o.fremd && this.arbeit?.bis > t; this.werkzeug(flink?.bau ? this.griff.art : schrubbt ? 'schwamm' : null);
    for (let i = 0; i < 2; i++) {
      const k = i ? 1 : -1, H = HALTEN[o.ding]; let z;
      if (o.haelt) z = [0.028 + o.haelt[0] * k, o.haelt[1] + Math.sin(t * 23 + i) * 0.004, o.haelt[2] + (i ? -0.05 : 0.055), 0.3, 0.16, 0.1, 0.95, 0.9];      // Hinten am Dackel: zwei Fäuste hintereinander am Schwanz
      else if (o.fremd) z = rudern(t, i);
      else if (o.ding === 'koch' || o.ding === 'gast') z = [0.3, -0.62, -0.62, 0.3, 0.05, OBEN, 0.2, 0.3];      // jemanden tragen: Die Person liegt auf den Armen und verdeckt sie (welt.js: getragen). Zu sehen sind die Hände nur beim Packen und Werfen
      // «fest»: Der Ort dreht sich mit der Hand mit (gedreht wird in der Reihenfolge z, x, y, wie die Hand selbst)
      else if (H) { const p = i ? H.r : H.l; if (p === 'spiegel') z = [-H.r[0] * k, ...H.r.slice(1)]; else if (p === 'angst') z = [0.27, -0.13 + Math.sin(t * 21) * 0.012, -0.44, 1.0, 0.3, -0.6, 0.0, 0]; else if (!p) z = o.wild ? rudern(t, i) : WEG.slice(); else z = [p[0] * k, ...p.slice(1)]; if (p && p !== 'angst' && H.fest && i) { z[5] += o.kipp || 0; const cz = Math.cos(z[5]), sz = Math.sin(z[5]), cx = Math.cos(z[3]), sx = Math.sin(z[3]), cy = Math.cos(z[4]), sy = Math.sin(z[4]), x1 = p[0] * cz - p[1] * sz, y1 = p[0] * sz + p[1] * cz, z2 = y1 * sx + p[2] * cx; z[0] = x1 * cy + z2 * sy; z[1] = y1 * cx - p[2] * sx; z[2] = -x1 * sy + z2 * cy; } if (p && p !== 'angst') { z[0] = o.ort[0] * k + z[0]; z[1] += o.ort[1]; z[2] += o.ort[2]; } }
      else { z = (o.bereit && i ? BEREIT : LEER).slice(); const s = Math.sin(o.schritt + (i ? 0 : Math.PI)) * this.schwung; z[1] += Math.max(0, s) * 0.06 + (o.geht === 2 ? 0.04 : 0); z[2] -= s * 0.035; z[3] += s * 0.12; if (o.geht === 2) z[6] = 0.95; }      // beim Gehen schwingen sie abwechselnd ins Bild, beim Spurt als Fäuste
      if (a > 0 && !o.fremd && !flink) {      // Zugreifen geht über alles: nach vorne, zupacken, zurück
        const G = this.griff, m = (x, y) => x + (y - x) * a;
        if (G.art === 'eine') { if (i && !H && o.ding !== 'koch' && o.ding !== 'gast') z = [m(z[0], 0.07), m(z[1], -0.1), m(z[2], -0.68), m(z[3], 0.2), z[4], m(z[5], 0.9), G.t > 0.42 ? 0.95 : 0.05, G.t > 0.42 ? 0.8 : 0]; }
        else if (G.art === 'halt') { if (i && !H && o.ding !== 'koch' && o.ding !== 'gast') z = [m(z[0], 0.33), m(z[1], -0.02), m(z[2], -0.52), m(z[3], 1.2), m(z[4], 0.15), m(z[5], 1.4), 0.05, 0]; }
        else if (G.art === 'wurf') z = [m(z[0], 0.2), m(z[1], 0.0), m(z[2], -0.7), m(z[3], 0.95), z[4], m(z[5], 1.2), 0.02, 0];
        else if (!H) z = [m(z[0], 0.17), m(z[1], -0.06), m(z[2], -0.64), m(z[3], 1.2), m(z[4], 0.15), m(z[5], 1.4), 0.05, 0];      // stossen: Handflächen nach vorne, Daumen zueinander
      }
      if (o.ding === 'buh') { z[5] += Math.sin(t * 33 + i * 1.4) * 0.26; z[1] += Math.sin(t * 27 + i) * 0.012; }      // aus der Silberhaube gesprungen: Die Hände flattern vor Freude
      const weg = flink?.[i ? 'r' : 'l'], Z = this.ziel || MITTE; if (weg) { z = unterwegs(weg, this.griff.t); z[0] += Z[0] * k; z[1] += Z[1]; z[2] += Z[2]; }
      if (schrubbt) { const w = t * 15 + i * 2.2; z = [0.085 + Math.cos(w) * 0.05 + Z[0] * k, Z[1] + Math.sin(w * 2) * 0.008, Z[2] + 0.05 + Math.sin(w) * 0.045, 0.2, 0.35, 1.35, i ? 0.6 : 0.25, 0.4]; }
      const ist = this.ist[i], u = weg ? Math.min(1, dt * 45) : o.straff && H ? 1 : Math.min(1, dt * (a > 0 ? 26 : 13)); ist[0] += (z[0] * k - ist[0]) * u; for (let n = 1; n < 8; n++) ist[n] += (z[n] - ist[n]) * u; ist[8] = (ist[8] || 0) + ((z[8] || 0) - (ist[8] || 0)) * u;
      const h = this.h[i]; h.g.position.set(ist[0], ist[1], ist[2]); h.g.rotation.set(ist[3], ist[4] * k, ist[5] * k, 'YXZ');
      h.biegen(ist[6], ist[7], ist[8]);
    }
  }
}
