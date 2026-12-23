// Formen der Zutaten: echte, schneidbare Körper.
//
// Jede Zutat ist ein konvexer Körper, beschrieben durch Ebenen (n·x <= d). Ein Messerschnitt ist einfach
// eine weitere Ebene. Ein Stück braucht darum nur wenige Zahlen (Zutat, Sorte, Schnitte) und sieht bei allen
// Mitspielern genau gleich aus. Server und Browser benutzen dieselbe Datei.
//
// Stück: { i, z: Zutat, v: Sorte, s: [nx,ny,nz,d, …] Schnitte als ganze Zahlen, k: Kern gar, b: [6] braun je Seite,
//          d: Dreck, p: [x,y,z], q: [x,y,z,w] }   (p und q: Lage im Gefäss)

import { RIESIG } from './daten.js';

export const N_TEILER = 1000;    // Schnitt-Richtung in Tausendsteln
export const D_TEILER = 10000;   // Schnitt-Abstand in Zehntelmillimetern
const EPS = 1e-7;

export const HAUT = 0, SCHNITT = 1;

// ---------- kleine Rechenhilfen ----------

export function zufall(samen) {           // wiederholbarer Zufall: gleicher Samen, gleiche Zahlen
  let a = (samen * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const laenge = (a) => Math.hypot(a[0], a[1], a[2]);
export function einheit(a) { const l = laenge(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

export function drehe(q, v) {             // Vektor mit einer Drehung (Quaternion) drehen
  const [x, y, z, w] = q, [a, b, c] = v;
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
}
export const dreheZurueck = (q, v) => drehe([-q[0], -q[1], -q[2], q[3]], v);
export function drehMal(a, b) {
  return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}
export function drehungUm(achse, w) { const s = Math.sin(w / 2), a = einheit(achse); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(w / 2)]; }

// ---------- Schneiden ----------

function wuerfel(r) {
  const f = [];
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const n = [0, 0, 0]; n[a] = s;
    const u = (a + 1) % 3, w = (a + 2) % 3, p = [];
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0]; q[a] = s * r; q[u] = i * r * s; q[w] = j * r; p.push(q); }
    f.push({ p, n, art: HAUT });
  }
  return f;
}

/** Behält den Teil mit n·x <= d und schliesst die Schnittfläche. */
export function abschneiden(flaechen, n, d, art) {
  const neu = [], naht = [];
  for (const f of flaechen) {
    const p = f.p, k = p.length, s = p.map((x) => punkt(n, x) - d);
    let drin = false, draussen = false;
    for (const x of s) { if (x > EPS) draussen = true; else if (x < -EPS) drin = true; }
    if (!drin) { if (!draussen) return flaechen.slice(); continue; }
    for (let i = 0; i < k; i++) if (Math.abs(s[i]) <= EPS) naht.push(p[i]);
    if (!draussen) { neu.push(f); continue; }
    const q = [];
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k, a = p[i], b = p[j];
      if (s[i] <= EPS) q.push(a);
      if ((s[i] < -EPS && s[j] > EPS) || (s[i] > EPS && s[j] < -EPS)) {
        const t = s[i] / (s[i] - s[j]), x = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        q.push(x); naht.push(x);
      }
    }
    if (q.length >= 3) neu.push({ p: q, n: f.n, art: f.art });
  }
  const rand = [];
  for (const x of naht) if (!rand.some((y) => Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]) < 1e-6)) rand.push(x);
  if (rand.length >= 3) {
    const m = [0, 0, 0];
    for (const x of rand) for (let a = 0; a < 3; a++) m[a] += x[a] / rand.length;
    const u = einheit(kreuz(Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], n)), w = kreuz(n, u);
    const winkel = (x) => { const r = [x[0] - m[0], x[1] - m[1], x[2] - m[2]]; return Math.atan2(punkt(r, w), punkt(r, u)); };
    rand.sort((a, b) => winkel(a) - winkel(b));
    neu.push({ p: rand, n: [n[0], n[1], n[2]], art });
  }
  return neu;
}

/** Volumen, Oberfläche, Schwerpunkt und Ausdehnung. */
export function messen(flaechen) {
  let vol = 0, fl = 0;
  const m = [0, 0, 0], min = [9, 9, 9], max = [-9, -9, -9];
  for (const { p } of flaechen) {
    for (const x of p) for (let a = 0; a < 3; a++) { if (x[a] < min[a]) min[a] = x[a]; if (x[a] > max[a]) max[a] = x[a]; }
    for (let i = 2; i < p.length; i++) {
      const a = p[0], b = p[i - 1], c = p[i], v = punkt(a, kreuz(b, c)) / 6;
      vol += v;
      for (let k = 0; k < 3; k++) m[k] += v * (a[k] + b[k] + c[k]) / 4;
      fl += laenge(kreuz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])) / 2;
    }
  }
  return { volumen: vol, oberflaeche: fl, mitte: vol > 1e-12 ? m.map((x) => x / vol) : [0, 0, 0], min, max };
}

// ---------- Grundformen ----------
// Eine Grundform ist die Hülle um ein paar Kugeln/Ellipsoide; für jede Richtung gibt es eine Facette.

const huelle = (teile) => (n) => Math.max(...teile.map(([x, y, z, a, b = a, c = a]) =>
  n[0] * x + n[1] * y + n[2] * z + Math.sqrt((a * n[0]) ** 2 + (b * n[1]) ** 2 + (c * n[2]) ** 2)));

function rundum(anzahl, r) {             // gleichmässig verteilte Richtungen, leicht verwackelt
  const aus = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < anzahl; i++) {
    const y = 1 - (2 * (i + 0.5)) / anzahl, s = Math.sqrt(1 - y * y), w = i * g;
    aus.push(einheit([s * Math.cos(w) + (r() - 0.5) * 0.28, y + (r() - 0.5) * 0.28, s * Math.sin(w) + (r() - 0.5) * 0.28]));
  }
  return aus;
}
function laengs(seiten, breiten, r) {    // Richtungen für längliche Dinge entlang der x-Achse
  const aus = [];
  breiten.forEach((b, j) => {
    const l = (b * Math.PI) / 180, k = Math.abs(b) > 70 ? Math.ceil(seiten / 2) : seiten;
    for (let i = 0; i < k; i++) {
      const w = ((i + (j % 2) * 0.5) / k) * 2 * Math.PI + (r() - 0.5) * 0.12;
      aus.push([Math.sin(l), Math.cos(l) * Math.cos(w), Math.cos(l) * Math.sin(w)]);
    }
  });
  return aus;
}

export const SORTEN = { steak: 4, kartoffel: 4, karotte: 3, tomate: 2, gurke: 2, zwiebel: 2, schnitzel: 3, wurst: 2, zitrone: 2, kartoffelsalat: 2, buerli: 3, erbse: 3, hackball: 3, stock: 2, penne: 2, roesti: 2, hoernli: 2, apfelmus: 2 };
Object.assign(SORTEN, { ei: 2, spiegelei: 2, kaese: 2, brot: 2 });      // Berghütte. Beim Spiegelei ist die Sorte 1 das mit dem geplatzten Gelben
SORTEN.broetli = 3; SORTEN.torte = 1;      // Speisewagen
/** Speisewagen: Ein Tortenstück ist höchstens so breit (Grad). Schmalere entstehen daraus mit einem Schnitt durch die Spitze (tortenstueck) */
export const TORTE_GRAD = 72;
export const STEAK_DICKE = [0.042, 0.052, 0.062, 0.078];     // «wenn's fett ist» dauert es länger
export const ROESTI_DICKE = 0.026;

/** Weitere Grundformen, von aussen dazugelegt (die Versuche in proben/): Name → ({ v, r, aus, mit, huelle, rundum, laengs, einheit }) => legt Ebenen [n, d] in aus */
export const FORMEN = {};
function ebenen(z, v) {
  const r = zufall(v * 97 + z.length * 13 + z.charCodeAt(1));
  const aus = [];
  const mit = (richtungen, h, unruhe) => { for (const n of richtungen) aus.push([n, h(n) * (1 - r() * unruhe)]); };
  if (FORMEN[z]) { FORMEN[z]({ v, r, aus, mit, huelle, rundum, laengs, einheit }); return aus; }
  if (z === 'kartoffel') {
    const g = [1, 0.92, 1.08, 0.98][v];
    mit(rundum(74, r), huelle([[-0.034 * g, 0, 0.004 * (v - 1), 0.083 * g, 0.073 * g, 0.076 * g], [0.044 * g, 0, 0, 0.086 * g, 0.08 * g, 0.085 * g]]), 0.035);
  } else if (z === 'tomate') mit(rundum(54, r), huelle([[0, 0, 0, 0.079 + v * 0.005, 0.068, 0.079 + v * 0.005]]), 0.03);
  else if (z === 'zwiebel') mit(rundum(52, r), huelle([[0, 0, 0, 0.072, 0.068, 0.072], [0, 0.05, 0, 0.024]]), 0.03);
  else if (z === 'karotte') {
    const l = [1, 0.9, 1.1][v];
    mit(laengs(10, [-80, -45, -14, -9, -5, 12, 45, 80], r), huelle([[-0.165 * l, 0, 0, 0.016], [0, 0, 0, 0.043], [0.125 * l, 0, 0, 0.052]]), 0.02);
  } else if (z === 'gurke') mit(laengs(10, [-80, -45, -4, 4, 45, 80], r), huelle([[-0.15, 0, 0, 0.04], [0, 0, 0.004, 0.047], [0.15, 0, 0, 0.041]]), 0.015);
  else if (z === 'steak') {
    const t = STEAK_DICKE[v] / 2, f = 0.011, w2 = Math.SQRT1_2, h = huelle([[-0.052, 0, 0.004, 0.092], [0.062, 0, -0.008, 0.074], [0.02, 0, 0.03, 0.066]]);
    const k = 17;
    aus.push([[0, 1, 0], t], [[0, -1, 0], t]);
    for (let i = 0; i < k; i++) {
      const a = ((i + (r() - 0.5) * 0.35) / k) * 2 * Math.PI, n = [Math.cos(a), 0, Math.sin(a)], d = h(n) * (1 - r() * 0.02);
      aus.push([n, d], [[n[0] * w2, w2, n[2] * w2], (d + t - f) * w2], [[n[0] * w2, -w2, n[2] * w2], (d + t - f) * w2]);
    }
  } else if (z === 'schnitzel') {      // gross und flach geklopft, paniert: unregelmässiger Rand, kaum dicker als ein Finger
    const t = [0.0085, 0.0095, 0.0105][v], f = 0.005, w2 = Math.SQRT1_2, h = huelle([[-0.056, 0, 0.013, 0.083 + v * 0.004], [0.056, 0, -0.013, 0.078], [0.009, 0, 0.031, 0.085], [-0.011, 0, -0.036, 0.074]]), k = 19;
    aus.push([[0, 1, 0], t], [[0, -1, 0], t]);
    for (let i = 0; i < k; i++) { const a = ((i + (r() - 0.5) * 0.4) / k) * 2 * Math.PI, n = [Math.cos(a), 0, Math.sin(a)], d = h(n) * (1 - r() * 0.07); aus.push([n, d], [[n[0] * w2, w2, n[2] * w2], (d + t - f) * w2], [[n[0] * w2, -w2, n[2] * w2], (d + t - f) * w2]); }
  } else if (z === 'wurst') mit(laengs(9, [-80, -50, -14, 0, 14, 50, 80], r), huelle([[-0.078, 0, 0.007 + v * 0.004, 0.024], [0, 0, -0.005, 0.026], [0.078, 0, 0.007 + v * 0.004, 0.024]]), 0.012);      // rund und leicht krumm: Sie rollt
  else if (z === 'zitrone') {      // ein Schnitz: die Schale oben, zwei Schnittflächen unten
    mit(rundum(34, r), huelle([[0, 0, 0, 0.047, 0.036, 0.036]]), 0.02);
    const w = 0.62 + v * 0.1; aus.push([[0, -Math.cos(w), Math.sin(w)], 0.002], [[0, -Math.cos(w), -Math.sin(w)], 0.002]);
  } else if (z === 'erbse') mit(rundum(18, r), huelle([[0, 0, 0, 0.0165 + v * 0.001]]), 0.02);      // Mensa: Was aus der Kelle kommt, ist klein und rollt
  else if (z === 'hackball') mit(rundum(36, r), huelle([[0, 0, 0, 0.038 + v * 0.0015, 0.035, 0.037]]), 0.05);
  else if (z === 'stock') { mit(rundum(44, r), huelle([[0, 0.006, 0, 0.088, 0.03, 0.078], [v ? 0.012 : -0.012, 0.034, 0.006, 0.05, 0.026, 0.046], [0, 0.058, 0, 0.022]]), 0.025); aus.push([[0, -1, 0], 0.012]); }      // eine Kelle Kartoffelstock: ein Berg mit Spitze, unten flach
  else if (z === 'penne') { mit(laengs(7, [-68, 0, 68], r), huelle([[-0.034, 0, 0, 0.0145], [0.034, 0, 0, 0.0145]]), 0.008); const w = v ? 0.82 : -0.82; aus.push([einheit([1, w, 0]), 0.031], [einheit([-1, -w, 0]), 0.031]); }      // schräg abgeschnitten
  else if (z === 'buerli') { mit(rundum(46, r), huelle([[-0.01, 0.004, 0, 0.054, 0.04, 0.047 + v * 0.003], [0.016, 0.008, 0.003, 0.046, 0.042, 0.044]]), 0.05); aus.push([[0, -1, 0], 0.02]); }      // Chilbi: ein Brötchen mit knuspriger Kruste, unten flach
  else if (z === 'kartoffelsalat') { mit(rundum(38, r), huelle([[-0.012, 0, 0, 0.05, 0.034, 0.046], [0.022, 0.004 + v * 0.006, 0.006, 0.04, 0.034, 0.04]]), 0.09); aus.push([[0, -1, 0], 0.012]); }      // eine Kelle voll: ein Klacks, unten flach
  else if (z === 'roesti') {      // Goldener Ochsen: ein flacher, runder Kuchen mit unruhigem Rand. Er entsteht in der Pfanne aus klein geschnittener Kartoffel (ROESTI in orte/ochsen.js)
    const t = ROESTI_DICKE / 2, f = 0.006, w2 = Math.SQRT1_2, k = 23, R = 0.112 + v * 0.004;
    aus.push([[0, 1, 0], t], [[0, -1, 0], t]);
    for (let i = 0; i < k; i++) { const a = ((i + (r() - 0.5) * 0.3) / k) * 2 * Math.PI, n = [Math.cos(a), 0, Math.sin(a)], d = R * (1 - r() * 0.05); aus.push([n, d], [[n[0] * w2, w2, n[2] * w2], (d + t - f) * w2], [[n[0] * w2, -w2, n[2] * w2], (d + t - f) * w2]); }
  } else if (z === 'hoernli') mit(laengs(7, [-70, 0, 70], r), huelle([[-0.017, 0, 0, 0.0135], [0.017, 0.003 + v * 0.002, 0, 0.0135]]), 0.008);      // Magronen: kurz und dick, sie rollen
  else if (z === 'apfelmus') { mit(rundum(38, r), huelle([[-0.012, 0, 0, 0.05, 0.027, 0.046], [0.02, 0.003 + v * 0.005, 0.006, 0.04, 0.027, 0.04]]), 0.05); aus.push([[0, -1, 0], 0.01]); }      // eine Kelle voll: ein Klacks, unten flach
  // Berghütte: das Ei (rollt), das Spiegelei (ein flacher Fladen mit unruhigem Rand, das geplatzte läuft breiter), ein Keil vom Käserad und ein Stück Brot
  if (z === 'ei') mit(rundum(40, r), huelle([[-0.01, 0, 0, 0.041 + v * 0.002, 0.032, 0.032], [0.018, 0, 0, 0.028, 0.025, 0.025]]), 0.006);
  else if (z === 'spiegelei') {
    const t = 0.0045, f = 0.003, w2 = Math.SQRT1_2, k = 17, h = huelle(v ? [[-0.03, 0, 0.012, 0.062], [0.036, 0, -0.016, 0.058], [0.004, 0, 0.04, 0.05]] : [[-0.012, 0, 0.004, 0.07], [0.02, 0, -0.006, 0.064]]);
    aus.push([[0, 1, 0], t], [[0, -1, 0], t]);
    for (let i = 0; i < k; i++) { const a = ((i + (r() - 0.5) * 0.4) / k) * 2 * Math.PI, n = [Math.cos(a), 0, Math.sin(a)], d = h(n) * (1 - r() * (v ? 0.14 : 0.07)); aus.push([n, d], [[n[0] * w2, w2, n[2] * w2], (d + t - f) * w2], [[n[0] * w2, -w2, n[2] * w2], (d + t - f) * w2]); }
  } else if (z === 'kaese') { const w = 0.42 + v * 0.05, l = 0.115; aus.push([[0, 1, 0], 0.036], [[0, -1, 0], 0.036], [[1, 0, 0], 0.1], [[-Math.sin(w), 0, Math.cos(w)], l * Math.sin(w)], [[-Math.sin(w), 0, -Math.cos(w)], l * Math.sin(w)], [[-1, 0, 0], l - 0.018]); }      // die Rinde aussen (+x), die Spitze leicht gekappt
  else if (z === 'brot') { mit(rundum(40, r), huelle([[-0.027, 0.009, 0, 0.087, 0.06, 0.075 + v * 0.004], [0.036, 0.012, 0.003, 0.078, 0.063, 0.072]]), 0.04); aus.push([[0, -1, 0], 0.036], [[1, 0, 0], 0.078], [[-1, 0, 0], 0.075]); }      // ein dickes Stück vom Laib: zwei Schnittflächen, oben die Kruste
  else if (z === 'broetli') { mit(rundum(44, r), huelle([[0, 0.006, 0, 0.05 + v * 0.002, 0.043, 0.05]]), 0.04); aus.push([[0, -1, 0], 0.018]); }      // Speisewagen: ein rundes Brötli, unten flach
  else if (z === 'torte') {      // Speisewagen: ein Keil mit der Spitze bei x = -TORTE.spitze, so breit wie das grösste Stück. Oben und unten flach, aussen rund
    const a = (TORTE_GRAD / 2) * (Math.PI / 180), s = TORTE.spitze; aus.push([[0, 1, 0], TORTE.hoch / 2], [[0, -1, 0], TORTE.hoch / 2], [[-Math.sin(a), 0, Math.cos(a)], s * Math.sin(a)], [[-Math.sin(a), 0, -Math.cos(a)], s * Math.sin(a)]);
    for (let i = -3; i <= 3; i++) { const w = (i / 3) * a; aus.push([[Math.cos(w), 0, Math.sin(w)], TORTE.radius - s * Math.cos(w)]); }
  }
  return aus;
}

/** Masse der Schokoladentorte im Speisewagen: Halbmesser, Höhe, und so weit liegt die Spitze eines Stücks hinter seiner Mitte */
export const TORTE = { radius: 0.13, hoch: 0.055, spitze: 0.065 };
/** Ein Tortenstück von grad Grad (höchstens TORTE_GRAD): das grösste Stück, mit einem Schnitt durch die Spitze schmaler gemacht */
export function tortenstueck(i, grad) { const st = neuesStueck(i, 'torte', 0), w = Math.max(2, Math.min(TORTE_GRAD, grad)); if (w < TORTE_GRAD - 0.5) { const c = (w - TORTE_GRAD / 2) * (Math.PI / 180), n = [-Math.sin(c), 0, Math.cos(c)]; st.s = [Math.round(n[0] * N_TEILER), 0, Math.round(n[2] * N_TEILER), Math.round(-TORTE.spitze * n[0] * D_TEILER)]; } return st; }
// Sorten ab RIESE sind dieselben Formen in gross (Riesengemüse): v = 11 ist die Sorte 1, nur grösser
export const RIESE = 10;
export const massstab = (v) => (v >= RIESE ? RIESIG.mal : 1);
const grundformen = new Map();
export function grundform(z, v) {
  const schluessel = z + v;
  let g = grundformen.get(schluessel);
  if (!g) {
    const mal = massstab(v), e = ebenen(z, v % RIESE).map(([n, d]) => [n, d * mal]);
    let f = wuerfel(0.5 * mal);
    for (const [n, d] of e) f = abschneiden(f, n, d, HAUT);
    g = { ebenen: e, flaechen: f, ...messen(f) };
    grundformen.set(schluessel, g);
  }
  return g;
}

// ---------- Stücke ----------

const koerperCache = new Map(), jedes = new WeakMap();      // jedes: Die Liste der Schnitte eines Stücks ändert sich nie. Darum hängt sein Körper gleich daran, und niemand baut dafür den Schlüssel zusammen
/** Der fertige Körper eines Stücks: Flächen, Volumen, Schwerpunkt, «Dicke» (wie lange Hitze bis innen braucht). */
export function koerper(st) {
  const da = jedes.get(st.s); if (da && da.z === st.z && da.v === st.v) return da.k;
  const schluessel = st.z + st.v + '|' + st.s.join(',');
  let k = koerperCache.get(schluessel);
  if (!k) {
    const g = grundform(st.z, st.v);
    let f = g.flaechen;
    for (let i = 0; i < st.s.length; i += 4) {
      const n = einheit([st.s[i], st.s[i + 1], st.s[i + 2]]);
      f = abschneiden(f, n, st.s[i + 3] / D_TEILER, SCHNITT);
    }
    k = { schluessel, flaechen: f, ...messen(f) };
    k.dicke = k.oberflaeche > 0 ? (3 * k.volumen) / k.oberflaeche : 0;
    k.anteil = k.volumen / g.volumen;
    if (koerperCache.size > 3000) for (const [n, x] of koerperCache) if (!x.oft) koerperCache.delete(n);      // oft: Was der Hieb schneidet, kommt immer wieder (flink.js)
    koerperCache.set(schluessel, k);
  }
  jedes.set(st.s, { z: st.z, v: st.v, k }); return k;
}

/** So viele Schnittflächen darf ein Stück haben */
export const MAX_SCHNITTE = 14;
/** Nur die Schnitte, von denen am Stück noch etwas zu sehen ist: Wer eine Scheibe nach der andern vom Rand schneidet, hat jedes Mal nur die letzte vor sich */
function sichtbar(st) {
  const e = koerper(st).flaechen.flatMap((f) => f.p), s = []; for (let i = 0; i < st.s.length; i += 4) { const n = einheit([st.s[i], st.s[i + 1], st.s[i + 2]]), d = st.s[i + 3] / D_TEILER; if (e.some((x) => punkt(n, x) > d - 1e-6)) s.push(st.s[i], st.s[i + 1], st.s[i + 2], st.s[i + 3]); }
  if (s.length < st.s.length) st.s = s; return st;
}
/** Ist ein Stück dabei, das für dieses Gericht viel zu gross ist? teil: { stuecke, hoechst } aus dem Rezept */
export const zuGross = (l, teil) => teil.stuecke > 1 && l.some((t) => koerper(t).anteil > (teil.hoechst || Math.max(0.5, 1.9 / teil.stuecke)));

/** Schneidet ein Stück entlang einer Ebene im Gefäss (n·x = d). Ergebnis: zwei Stücke oder null (daneben, zu dünn). */
export function zerteilen(st, n, d, mindest = 0.012) {
  if (st.s.length / 4 >= MAX_SCHNITTE) return null;
  const l = dreheZurueck(st.q, n), e = d - punkt(n, st.p);
  const g = l.map((x) => Math.round(x * N_TEILER)), m = Math.hypot(...g) / N_TEILER, ed = Math.round((e * D_TEILER) / (m * laenge(l) || 1) * m);
  const a = { ...st, s: [...st.s, g[0], g[1], g[2], ed], b: [...st.b] };
  const b = { ...st, s: [...st.s, -g[0], -g[1], -g[2], -ed], b: [...st.b] };
  const ka = koerper(a), kb = koerper(b);
  if (ka.anteil < mindest || kb.anteil < mindest) return null;
  return [sichtbar(a), sichtbar(b)];
}

/** Alle Eckpunkte (für die Physik-Hülle). */
export function ecken(k) {
  const aus = [], da = new Set();
  for (const f of k.flaechen) for (const x of f.p) {
    const s = Math.round(x[0] * 5000) + ',' + Math.round(x[1] * 5000) + ',' + Math.round(x[2] * 5000);
    if (!da.has(s)) { da.add(s); aus.push(x[0], x[1], x[2]); }
  }
  return new Float32Array(aus);
}

/** Wo trifft ein Strahl das Stück? (Ursprung o, Richtung r im Gefäss). Ergebnis {t, n (lokal), art} oder null. */
export function strahl(st, o, r) {
  const lo = dreheZurueck(st.q, [o[0] - st.p[0], o[1] - st.p[1], o[2] - st.p[2]]), lr = dreheZurueck(st.q, r);
  let rein = -1e9, raus = 1e9, n = null, art = HAUT;
  for (const f of koerper(st).flaechen) {
    const a = punkt(f.n, lr), b = punkt(f.n, f.p[0]) - punkt(f.n, lo);
    if (Math.abs(a) < 1e-9) { if (b < 0) return null; continue; }
    const t = b / a;
    if (a < 0) { if (t > rein) { rein = t; n = f.n; art = f.art; } } else if (t < raus) raus = t;
    if (rein > raus) return null;
  }
  return n && raus > 0 ? { t: rein, n, art, ort: [lo[0] + lr[0] * rein, lo[1] + lr[1] * rein, lo[2] + lr[2] * rein] } : null;
}

/** Viele Strahlen, alle in dieselbe Richtung r, auf dasselbe Stück: So schaut der Gast auf den Teller (sicht.js). Was nur vom Stück abhängt, wird hier einmal gerechnet, je Strahl bleiben ein
 *  paar Malnehmen und nichts, was der Browser wieder wegräumen muss. Das ist rund achtmal schneller als strahl() und trifft dasselbe (auf 4000 zufälligen Tellern verglichen).
 *  trifft(x, y, z): der Abstand vom Ursprung x, y, z (er muss ausserhalb des Stücks liegen) bis zum Stück, sonst −1. welche: die Fläche, die der letzte Treffer zuerst erreicht hat. ort(x, y, z, t): der Treffer, vom Stück her gemessen */
export function strahlen(st, r) {
  const k = koerper(st), F = k.flaechen, n = F.length, lr = dreheZurueck(st.q, r), E = new Float64Array(n * 5), [px, py, pz] = st.p, rr = punkt(r, r); k.reicht ??= Math.max(0, ...F.flatMap((f) => f.p.map(laenge)));
  F.forEach((f, i) => { const a = punkt(f.n, lr), w = drehe(st.q, f.n); E.set([w[0], w[1], w[2], punkt(f.n, f.p[0]) + punkt(w, st.p), Math.abs(a) < 1e-9 ? 0 : 1 / a], i * 5); });
  const weit = k.reicht * k.reicht * 1.000001 + 1e-12; return {
    st, flaechen: F, welche: 0,
    trifft(x, y, z) {
      const ax = x - px, ay = y - py, az = z - pz, l = ax * r[0] + ay * r[1] + az * r[2]; if (ax * ax + ay * ay + az * az - (l * l) / rr > weit) return -1;      // geht an der Kugel vorbei, in die das Stück gerade noch passt
      let rein = -1e9, raus = 1e9, w = -1;
      for (let i = 0, j = 0; i < n; i++, j += 5) { const b = E[j + 3] - (E[j] * x + E[j + 1] * y + E[j + 2] * z), a = E[j + 4]; if (a === 0) { if (b < 0) return -1; continue; } const t = b * a; if (a < 0) { if (t > rein) { rein = t; w = i; } } else if (t < raus) raus = t; if (rein > raus) return -1; }
      if (w < 0 || raus <= 0 || rein <= 0) return -1; this.welche = w; return rein;
    },
    ort(x, y, z, t) { const o = dreheZurueck(st.q, [x - px, y - py, z - pz]); return [o[0] + lr[0] * t, o[1] + lr[1] * t, o[2] + lr[2] * t]; },
  };
}

/** Wie weit die tiefste Ecke eines Stücks in seiner jetzigen Lage unter seinem Mittelpunkt liegt */
export function tiefe(t, k = koerper(t)) { let m = 0; const [x, y, z, w] = t.q; for (const f of k.flaechen) for (const p of f.p) { const yy = 2 * (x * y + z * w) * p[0] + (1 - 2 * (x * x + z * z)) * p[1] + 2 * (y * z - x * w) * p[2]; if (yy < m) m = yy; } return -m; }

/** So gedreht liegt ein Stück flach: Seine dünnste Seite zeigt nach oben */
export function flach(t) { const k = koerper(t), w = [0, 1, 2].map((j) => k.max[j] - k.min[j]), d = w.indexOf(Math.min(...w)); return d === 0 ? [0, 0, 0.7071, 0.7071] : d === 2 ? [0.7071, 0, 0, 0.7071] : [0, 0, 0, 1]; }

/** Wie braun ist die Seite mit der Richtung n (lokal)? b = [+x,-x,+y,-y,+z,-z] */
export function braunVon(b, n) {
  let s = 0;
  for (let a = 0; a < 3; a++) s += n[a] * n[a] * (n[a] > 0 ? b[a * 2] : b[a * 2 + 1]);
  return s;
}
/** Bräunt die Seite, die in Richtung n (lokal) zeigt. bremse(Bräune): Faktor für schon dunkle Seiten */
export function braeunen(b, n, menge, bremse = () => 1) {
  let v = 0;
  for (let a = 0; a < 3; a++) v += n[a] ** 4;
  for (let a = 0; a < 3; a++) { const i = n[a] > 0 ? a * 2 : a * 2 + 1; b[i] = Math.min(3, b[i] + (bremse(b[i]) * menge * n[a] * n[a]) / v); }
}

export function neuesStueck(i, z, v) { return { i, z, v, s: [], k: 0, b: [0, 0, 0, 0, 0, 0], d: 0, p: [0, 0, 0], q: [0, 0, 0, 1] }; }
