// Ort 6, «Hochzeit am See»: das Küchenzelt und das Festzelt am Ufer. Vorlagen: docs/bilder/orte/06-Hochzeit/.
// Beide Zelte stehen wirklich hintereinander: Die Schwingtür hinten rechts im Küchenzelt ist die Tür vorne rechts im Festzelt. Was im Festzelt bei (x, z)
// steht, steht vom Küchenzelt aus gesehen bei (x − DX, z − DZ). In kueche(b) steht darum hinter der Rückwand das Dach des Festzelts, links der See.
// Fest gebaut ist nur, was sich nie bewegt: Rolltisch, Torte, Goldtabletts, Messer, Abfallsack, Löscher und Mopp stellt das Spiel hin.
// Zeltbahnen, Möbel und Geschirr kommen aus Blender (modelle/blender/orte/hochzeit.py); Efeu, Rosen, Rasen und Landschaft stehen hier, darauf wachsen im Spiel die Blätter.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';
import { HOCHZEIT } from '../src/gemeinsam/orte/hochzeit.js';
import { innenwaende, liegend, nurIch, stahlfront, tuerrahmen } from './teile.js';
import { schrift } from './schrift.js';

const PL = HOCHZEIT.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, FE = PL.FEST, P2 = Math.PI / 2;
const H = 2.45, FIRST_K = 3.45, FIRST_G = 3.85, TH = 2.05, THEKE = 0.74, HS = H - 0.05;      // Traufe, Firste, Höhe der Tür, Höhe der Arbeitsflächen, Höhe der Zeltstangen
// VK: die Vorderwand des Küchenzelts, nur in der Ich-Sicht. VORN: Bis dorthin reichen Boden und Seitenwände im Blick von oben (im Hochformat sieht die Kamera weit nach vorne)
const VK = K.z1 + 0.55, VORN = 5.6, WAND = 0.16, VG = G.z1 + WAND, DX = G.tuer - K.tuer, DZ = G.z1 - K.z0;      // Vorderwand des Küchenzelts (nur Ich-Sicht), Sockel vorne im Festzelt
const F0 = 0.25, F1 = 2.75, FY0 = 0.95, FY1 = 2.0;      // die aufgerollte Zeltbahn links im Küchenzelt: von z bis z, von y bis y
const FERN = new Map(), fern = (f, muster = 0) => FERN.get(f + '|' + muster) || (FERN.set(f + '|' + muster, stoff(f, { fest: true, grob: true, muster })), FERN.get(f + '|' + muster));
const T = { zelt: 0xffecd0, dach: 0xffeccb, aussen: 0xffe9cc, weiss: 0xfff6e6, gruen: 0x5f7f48, rosa: 0xe59aa0, creme: 0xfff0dc, gold: 0xe8b85a, salbei: 0x9db57c, lampion: [0xffffff, 0xffe6d6, 0xfff0c8] };      // damit färbt der Raum ein, was in der Sammlung weiss ist
const A = {
  zelt: stoff(0xf3dcb8, { muster: M.stoffbahn }), dach: stoff(0xfff0d8, { leucht: 0.3, muster: M.stoffbahn }),
  gold: stoff(0xf2cf80, { art: 'metall', rau: 0.33 }), stahl: stoff(0xb9b4ac, { art: 'metall', rau: 0.42 }), stahlDunkel: stoff(0x5c5853, { art: 'metall', rau: 0.6 }), fuge: stoff(0x3c3835, { rau: 0.8 }),
  roseHell: stoff(0xf3b9b4), roseDunkel: stoff(0xc2656f), creme: stoff(0xfff4e2), blatt: stoff(0x617343, { muster: M.laub }), blattHell: stoff(0x7f9455, { muster: M.laub }), blattDunkel: stoff(0x4a5c36, { muster: M.laub }),
  rasen: stoff(0x71854a, { muster: M.gras }), rasen2: stoff(0x6a7e45, { muster: M.gras }), rasenFern: stoff(0x71854a, { grob: true, muster: M.gras }), kurz: stoff(0x71854a, { muster: M.teppich }), kurz2: stoff(0x6a7e45, { muster: M.teppich }), ufer: stoff(0xc8b88c, { grob: true }), kante: stoff(0x7a4628, { muster: M.holzX }), kanteZ: stoff(0x7a4628, { muster: M.holzZ }),
  flasche: stoff(0x3f5c38, { art: 'glanz' }), licht: stoff(0xffe2a0, { leucht: 2.6 }), flamme: stoff(0xffc04a, { leucht: 4 }), kerze: stoff(0xfff3dc),
  holz: stoff(0x8a5a34, { muster: M.holzX }), holzZ: stoff(0x8a5a34, { muster: M.holzZ }), zaun: stoff(0x9a6a40, { muster: M.holzX }), stamm: stoff(0x5c4030), krone: stoff(0x566f3c, { muster: M.laub }), kroneHell: stoff(0x6f8748, { muster: M.laub }),
  kabel: stoff(0x1f1c1c), matte: stoff(0xfff3df), matteRand: stoff(0xe2a0a2), teppich: stoff(0xdb8b8b, { muster: M.teppich }), teppichRand: stoff(0xfff0dc, { muster: M.teppich }),
  zeltGrob: stoff(0xf3dcb8, { muster: M.stoffbahn, grob: true }), goldGrob: stoff(0xe9b54c, { art: 'metall', rau: 0.33, grob: true }), messingGrob: stoff(0xcd963e, { art: 'metall', rau: 0.4, grob: true }),      // grob: Das Licht wird nur an den Ecken gemessen. Für kleine Stücke, die überall gleich hell sind
  hortensie: stoff(0xb59ad0, { muster: M.bluete }), hortensieRosa: stoff(0xe2a6c2, { muster: M.bluete }),
};
const PARKETT = stoff(0xb47a50, { muster: M.parkett }), BODEN = stoff(0xa67a58, { muster: M.dielen });

// ---------- Bauteile ----------
const flach = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Rasen in gemähten Bahnen (70 cm breit, überall im selben Raster) */
function rasen(b, x0, z0, x1, z1, y = 0, gras = [A.rasen, A.rasen2]) { const t = 0.7; for (let i = Math.floor(x0 / t); i * t < x1; i++) { const a = Math.max(x0, i * t), c = Math.min(x1, (i + 1) * t); if (c - a > 0.001) flach(b, a, z0, c, z1, gras[i & 1], y); } }
/** Dünnes Tuch, von beiden Seiten zu sehen */
const tuch = (b, p) => { b.flaeche(p); b.flaeche(p.slice().reverse()); };
/** Bauen wie an der Rückwand: x läuft der Wand entlang, z schaut in den Raum. seite −1: die linke Wand bei x (dort ist x = −z des Raums), 1: die rechte (x = z des Raums) */
const anWand = (b, x, seite, fn) => b.bei(x, 0, 0, () => { b.drehY(-seite * P2); fn(); });
/** Zeltwand bei z = 0 von x0 bis x1: Bahn an Bahn. Die Falten laufen von einer in die nächste */
function bahnen(b, x0, x1, { y0 = 0, hoch = H + 0.04 - y0, ton = T.zelt, leucht = 0, breit = 1.12 } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / breit)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, y0, 0, () => { b.mass(w / 1.1, hoch / 2.49, 1); b.modell('hochzeit/zeltbahn', { ton, leucht }); });
}
/** Eine Dachhälfte von der Traufe (za, ya) hinauf zum First (zb, yb), von −x bis x. aussen: von oben gesehen, sonst von innen */
function dachhaelfte(b, x, za, ya, zb, yb, { aussen = false, ton = T.dach, leucht = 0, breit = 1.4 } = {}) {
  b.bei(0, ya, za, () => { if (zb < za) b.drehY(Math.PI); b.drehX(Math.atan2(Math.abs(zb - za), yb - ya)); if (aussen) b.drehY(Math.PI); bahnen(b, -x, x, { hoch: Math.hypot(zb - za, yb - ya), ton, leucht, breit }); });
}
/** Zeltstange aus Messing mit Fuss, Muffen und Knauf */
const stange = (b, x, z, h = HS) => b.bei(x, 0, z, () => b.modell('hochzeit/zeltstange', { auf: { y: h, rand: 0.36 } }));
const ROSE = [0xea9f99, 0xf9c8bf, 0xd67c82, 0xfff4e2].map((f) => stoff(f, { muster: M.rose })), [R1, R2, , R4] = ROSE;      // Blüten: Auf ihnen wachsen im Spiel die Rosen (src/spiel/laub.js)
/** Der Kern eines Büschels, so gross wie eine Kugel mit Halbmesser r. Darauf wachsen im Spiel die Blätter, ihn selbst sieht man kaum: Vier Dreiecke reichen */
const VIER = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
const bueschel = (b, r) => { const e = VIER.map((p) => p.map((x) => x * r)); for (const [i, j, k] of [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]) b.flaeche([e[i], e[j], e[k]]); };
/** Der Kern einer Rose */
const bluete = (b, r) => b.dreh([[0, -r], [r, 0], [0, r]], 4);
/** Messingrohr von p nach q ([x, y, z]), Stück an Stück */
function messingrohr(b, p, q, r = 0.034) {
  const [x, y, z] = [0, 1, 2].map((i) => q[i] - p[i]), l = Math.hypot(x, y, z), n = Math.max(1, Math.round(l / 1.15)); b.bei(p[0], p[1], p[2], () => { b.drehY(-Math.atan2(z, x)); b.drehZ(Math.atan2(y, Math.hypot(x, z))); for (let i = 0; i < n; i++) b.bei(((i + 0.5) * l) / n, 0, 0, () => { b.mass(l / n, r / 0.034, r / 0.034); b.modell('hochzeit/messingrohr'); }); });
}
/** Ein Sträusschen: drei Rosen und drei Blätter um den Ursprung, es schaut nach +z */
function strauss(b, samen = 1, g = 1) {
  [[0, 0.034, 0.02, 0.058, R1], [-0.054, -0.022, 0.008, 0.046, R2], [0.052, -0.03, 0.01, 0.044, R4]].forEach(([x, y, z, r, s], i) => b.bei(x * g, y * g, z * g, () => { b.drehY(samen + i); b.mit(s); bluete(b, r * g); }));
  [[-0.09, 0.04, A.blatt], [0.088, 0.02, A.blattHell], [0.008, -0.092, A.blattDunkel]].forEach(([x, y, s], i) => b.bei(x * g, y * g, -0.012 * g, () => { b.mass(1, 0.8, 0.5); b.drehY(samen * 3 + i); b.mit(s); bueschel(b, 0.042 * g); }));
}
/** Geraffter Vorhang vor der Wand, am Band ein Sträusschen Rosen. Er ist vorne und hinten nur 6 cm dick und steht 8 cm vor der Wand: Wer daneben steht (27 cm von der Wand), schaut nicht hinein. w: dorthin schaut er (0: nach +z) */
function raffung(b, x, z, w = 0, samen = 1, h = HS) { b.bei(x, 0, z, () => { b.drehY(w); b.in(() => { b.mass(samen & 1 ? 1 : -1, h / 2.4, 1); b.modell('hochzeit/raffung'); }); b.bei(0, 1.2 * (h / 2.4), 0.055, () => strauss(b, samen)); }); }
/** Blätter entlang einer Linie, dazwischen Rosen. vorn: nach dieser Seite schauen die Rosen */
function girlande(b, p, { dicht = 0.13, r = 0.09, rosen = 3, samen = 1, vorn = [0, 0, 1] } = {}) {
  const rnd = zufall(samen * 17 + 3), BLATT = [A.blatt, A.blattHell, A.blattDunkel]; let n = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], c = p[i], m = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / dicht));
    for (let k = 0; k < m; k++, n++) {
      const t = (k + 0.5) / m, q = [0, 1, 2].map((j) => a[j] + (c[j] - a[j]) * t + (rnd() - 0.5) * r * 0.7), nr = n;
      b.bei(q[0], q[1], q[2], () => {
        b.in(() => { b.drehY(rnd() * 6); b.drehZ(rnd() * 2); b.mass(1, 0.7, 0.9); b.mit(BLATT[nr % 3]); bueschel(b, r * 0.88); });
        if (rosen && nr % rosen === 0) b.bei(vorn[0] * r * 0.85, vorn[1] * r * 0.85, vorn[2] * r * 0.85, () => { b.drehY(nr); b.mit(ROSE[Math.floor(nr / rosen) % 4]); bluete(b, 0.059); });      // grössere Kerne sähen aus wie Bälle
      });
    }
  }
}
/** Papierlampion: Die Rippen und das warme Licht im Papier stecken im Bild, leuchten lässt ihn der Raum. Innen steckt ein Glühkern, den niemand sieht: Um ihn legt das Spiel den Lichthof */
function lampion(b, r = 0.14, nr = 0, hell = 0.62) { b.in(() => { b.drehY(nr * 1.3); b.mass(r / 0.14); b.modell('hochzeit/lampion', { ton: T.lampion[nr % 3], leucht: hell }); b.mit(A.licht); bueschel(b, 0.045); }); }
/** Schnur von p nach q, die durchhängt, mit n Lampions daran. efeu: mit Blättern umwickelt */
function lichterkette(b, p, q, n, tief = 0.25, r = 0.13, efeu = 0, nr = 0) {
  const pts = Array.from({ length: Math.max(2, n) * 2 + 1 }, (_, i) => { const t = i / (Math.max(2, n) * 2); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * tief, p[2] + (q[2] - p[2]) * t]; });
  b.mit(A.kabel).rohr(pts, 0.007, 4, false); for (let i = 0; i < n; i++) { const o = n === 1 ? pts[2] : pts[i * 2 + 1], g = (i + nr) % 2 ? r * 0.78 : r; b.bei(o[0], o[1] - g - 0.025, o[2], () => lampion(b, g, i + nr)); }
  if (efeu) girlande(b, pts, { dicht: efeu, r: 0.062, rosen: 0, samen: n + nr });
}
/** Laterne mit Kerze: steht auf y = 0 */
function laterne(b, g = 1) { b.in(() => { b.mass(g); b.modell('hochzeit/laterne'); b.mit(A.kerze).bei(0, 0.022, 0, () => b.dreh([[0.03, 0], [0.028, 0.075], [0, 0.075]], 6)); b.mit(A.flamme).bei(0, 0.132, 0, () => b.dreh([[0, -0.034], [0.018, 0.004], [0, 0.056]], 4)); }); }
/** Kabel am Boden von a nach c ([x, z]) mit einer gelb-schwarzen Kabelbrücke: 2,4 cm hoch. ueber: so weit schaut das Kabel an beiden Enden heraus */
function kabelbruecke(b, a, c, ueber = 0.25) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 0.54)), t = l / n;
  b.bei(a[0], 0, a[1], () => { b.drehY(Math.atan2(c[0] - a[0], c[1] - a[1])); if (ueber) for (const [p, q] of [[-ueber, 0.02], [l - 0.02, l + ueber]]) b.mit(A.kabel).rohr([[0, 0.011, p], [0, 0.011, q]], 0.011, 5); for (let i = 0; i < n; i++) b.bei(0, 0, i * t, () => { b.mass(1, 1, t / 0.54); b.modell('hochzeit/kabelbruecke'); }); });
}
/** Runder Tisch mit weissem Tuch bis zum Boden, vier Gedecken, Rosen und Laterne; darum vier Stühle */
function festtisch(b, nr) {
  b.in(() => { b.drehY(nr * 1.7); b.modell('hochzeit/tischtuch'); });
  for (let k = 0; k < 4; k++) b.in(() => {
    b.drehY(Math.PI / 4 + k * P2); b.bei(((k * 3 + nr) % 4 - 1.5) * 0.012, 0, -0.6, () => { b.drehY(((k * 5 + nr * 3) % 7 - 3) * 0.035); b.modell('hochzeit/husse'); });
    b.bei(0, THEKE, -0.355, () => b.modell('hochzeit/gedeck')); b.bei(0.165, THEKE, -0.225, () => b.modell('hochzeit/sektglas'));
  });
  b.bei(0, THEKE, 0, () => {
    b.modell('hochzeit/goldvase'); const r = zufall(nr * 7 + 1);
    for (let i = 0; i < 6; i++) b.bei(Math.cos(i * 1.05) * 0.055, 0.185 + r() * 0.03, Math.sin(i * 1.05) * 0.055, () => { b.drehY(i + nr); b.mit([R1, R2, R4][i % 3]); bluete(b, 0.046); }); b.bei(0, 0.225, 0, () => { b.mit(R1); bluete(b, 0.045); });
    for (let i = 0; i < 4; i++) b.bei(Math.cos(i * 1.6 + 0.5) * 0.068, 0.152, Math.sin(i * 1.6 + 0.5) * 0.068, () => { b.mass(1, 0.45, 1); b.mit(i & 1 ? A.blattHell : A.blatt); bluete(b, 0.052); });
  });
  b.bei(0.2, THEKE, 0.12, () => { b.drehY(0.4); laterne(b, 0.55); });
}
/** Baum: Stamm und eine Krone aus ein paar Kugeln */
function baum(b, x, z, h, samen) { const r = zufall(samen); b.bei(x, 0, z, () => { b.mit(A.stamm).rohr([[0, -0.1, 0], [0.05, h * 0.3, 0.03], [0, h * 0.58, 0]], [0.16, 0.12, 0.09], 6); for (let i = 0; i < 5; i++) b.bei((r() - 0.5) * h * 0.4, h * (0.62 + r() * 0.26), (r() - 0.5) * h * 0.4, () => b.mit(i % 2 ? A.krone : A.kroneHell).kugel(h * (0.2 + r() * 0.07), 1, 0.12, samen + i)); }); }
function hortensie(b, x, z, g, samen) { const r = zufall(samen); b.bei(x, 0, z, () => { b.bei(0, 0.3 * g, 0, () => b.mit(A.blattDunkel).kugel(0.42 * g, 1, 0.12, samen)); for (let i = 0; i < 7; i++) { const w = i * 0.9 + r(); b.bei(Math.cos(w) * 0.3 * g, (0.42 + r() * 0.3) * g, Math.sin(w) * 0.3 * g, () => b.mit(i % 3 ? A.hortensie : A.hortensieRosa).kugel(0.15 * g, 1, 0.1, samen + i)); } }); }

// ============================================================ was beide Zelte umgibt ============================================================
// Alles in den Massen des Festzelts. Rasen bis ans Ufer, hinten (−z) und links (−x) der See, dahinter Hügel, Berge und der Abendhimmel.
// Die Ferne ist eine Kulisse, die nah steht (31 m): Die Kamera sieht nur 70 m weit, und je grösser der gebackene Raum ist, desto gröber wird sein Raster
// (bei 62 m knapp 1 mm). Darum sind die Berge klein und nah statt gross und fern.
const UFER_Z = -7.6, UFER_X = -10.4, SEE_Y = -0.12, MITTE = [0, 1], WEIT = 31, SONNE = [0.06, -1];      // SONNE: dort ist sie untergegangen
const mix = (c, d, t) => [0, 8, 16].reduce((x, s) => x | (Math.round(((c >> s) & 255) + (((d >> s) & 255) - ((c >> s) & 255)) * Math.max(0, Math.min(1, t))) << s), 0);
const verlauf = (stufen, h) => { let i = 0; while (i + 2 < stufen.length && h > stufen[i + 1][0]) i++; const a = stufen[i], c = stufen[i + 1]; return mix(a[1], c[1], (h - a[0]) / (c[0] - a[0])); };
/** Punkt auf dem Kreis um die Zelte. w = 0: hinten über dem See (−z), wachsend nach rechts herum */
const rund = (w, r, y = 0) => [MITTE[0] + Math.sin(w) * r, y, MITTE[1] - Math.cos(w) * r];
/** Wie stark es in dieser Richtung noch glüht (0 bis 1) */
const glut = (w) => Math.max(0, (Math.sin(w) * SONNE[0] - Math.cos(w) * SONNE[1]) / Math.hypot(SONNE[0], SONNE[1])) ** 2.2 * 0.95 + 0.05;
// Himmel nach Grad über dem Horizont: fern der Sonne und dort, wo sie unterging. Oben enden beide in LICHT.ferne
const DUNST = [[-2, 0xc9a3b6], [3, 0xc39cb8], [9, 0xae93bb], [18, 0x9b8cbd], [30, PL.LICHT.ferne]], GLUT = [[-2, 0xffdca4], [4, 0xfecf98], [9, 0xfbbd92], [14, 0xf4a996], [19, 0xe59aa3], [25, 0xc791b1], [32, 0xa68cbb], [40, PL.LICHT.ferne]];
/** Farbe des Sees: nah dunkel, nach hinten spiegelt er den Himmel über dem Horizont */
const seefarbe = (r, w) => mix(0x67658c, mix(0xc5a1b8, 0xf6c4a0, glut(w)), Math.max(0, (r - 7) / (WEIT - 7)) ** 1.2);
/** Abend am See. Die Silhouetten und Spiegelungen kosten keine zusätzlichen Lichtproben. */
function abendsee(b) {
  const r = zufall(99), schiefer = fern(0x534663), rose = fern(0xffce99), licht = fern(0xffecb5);
  // Die Sonne sitzt hinter dem Grat. Kurze, unregelmässige Striche fangen ihr Licht auf dem Wasser ein.
  b.bei(1.72, 4.55, -29.48, () => { b.drehX(Math.PI/2); b.mit(licht).dose(1.22, 0.02, 32); });
  function spiegel(x,z,breite,n,hell) {
    for (let i=0; i<n; i++) {
      const y = SEE_Y + 0.013 + (i%4)*0.002, t = i/n;
      const u = x + (r()-0.5)*breite, v = z + i*0.23, w = (0.09+r()*0.45)*(1-0.62*t);
      flach(b,u-w,v,u+w,v+0.075,fern(mix(hell,0x977fa2,0.18+t*0.72)),y);
    }
  }
  spiegel(1.22,-24,2.45,62,0xffe4a2);
  // Dorf mit kleinem Zwiebelturm am anderen Ufer, unterhalb der Schneegrenze.
  for (let j=0;j<2;j++) {
    const x = j ? -12.7 : 6.85, z = j ? -16.6 : -21.8;
    b.bei(x, SEE_Y, z, () => {
      b.drehY(j ? 0.67 : -0.27);
      b.mit(schiefer).kasten(-3.4,-0.1,-0.85,3.4,0.24,0.92,0.11);
      for (let i=-3; i<=3; i++) {
        const h = i ? 0.75+r()*0.78 : 2.36;
        b.bei(i*0.95,0,0,() => {
          b.mit(fern(i%2 ? 0xa67580 : 0xd59785)).kasten(-0.42,0.23,-0.42,0.42,h,0.42,0);
          b.mit(schiefer).bei(0,h,0,() => {
            b.drehY(Math.PI/4);
            if (i) b.dreh([[0.736,0],[0,0.56]],4);
            else {
              b.dreh([[0.63,0],[0.42,0.24],[0.5,0.5],[0.21,0.87],[0,1.32]],10);
              b.mit(rose).bei(0,1.33,0,()=>b.kugel(0.081,1,0));
            }
          });
          for (const k of [-1,1]) b.mit(licht).kasten(k*0.2-0.06,h-0.36,0.42,k*0.2+0.06,h-0.14,0.44,0);
          if (!i) b.mit(rose).bei(0,1.39,0.43,() => { b.drehX(Math.PI/2); b.dose(0.215,0.026,12); });
        });
      }
    });
    for (let i=-2;i<=2;i++) spiegel(x+i*0.91,z+1.42,0.51,11,0xffbc8e);
  }
  for (const s of [-1,1]) {
    for (const z of [UFER_Z-3.1,UFER_Z-1.4]) b.bei(s*0.7,0.32,z,()=>{ b.mit(fern(0x6d4a2c)).kasten(-0.07,0,-0.07,0.07,0.03,0.07,0); b.dreh([[0.115,0.17],[0,0.27]],4,{start:Math.PI/4}); b.mit(A.flamme).kasten(-0.04,0.03,-0.04,0.04,0.17,0.04,0,'-y+y'); });      // so weit weg genügt ein leuchtender Kern unter einem Dach
    // Kleine Blumengruppen an der Wasserkante und Girlanden entlang dem Zaun.
    for (let j=0;j<6;j++) {
      const x = s * (1.64 + j*1.29), z = G.z0-0.89;
      b.mit(A.blattDunkel).rohr([[x-0.65,0.77,z],[x-0.32,0.54,z],[x,0.48,z],[x+0.32,0.54,z],[x+0.65,0.77,z]],0.038,5,false);
      for (let i=-2;i<=2;i++) b.mit(i%2 ? R1 : R4).bei(x+i*0.234,0.48+i*i*0.041,z+0.03,()=>bluete(b,0.057));
      for (let i=0;i<6;i++) {
        const u = x+r()*0.94-0.47, v = UFER_Z+0.4+r()*0.52, h = 0.18+r()*0.43;
        b.mit(A.blatt).rohr([[u,0,v],[u+0.06,h,v]],[0.05,0.014],4,false);
        if (i%3) b.bei(u+0.06,h+0.08,v,()=>{ b.mass(0.62,1.9,0.62); b.mit(i%3 === 1 ? A.hortensie : A.hortensieRosa); bluete(b,0.085); }); else b.mit(j%2 ? R2 : R4).bei(u+0.06,h,v,()=>bluete(b,0.059));      // Lupinen, dazwischen Rosen
      }
    }
  }
}

/** vorne: bis zu dieser Tiefe (z) reicht der Rasen im Festzelt, dort beginnen die Dielen des Küchenzelts */
function ferne(b, vorne) {
  abendsee(b);
  // Rasen: nah beim Zelt fein und in gemähten Bahnen (dort fällt Licht aus den Zelten darauf), weiter weg grob. Unter den Zelten ist er ausgespart: Läge er dort doppelt, wüchsen Halme durch die Dielen
  const y = 0, N = [-9.6, UFER_Z + 0.4, 10.5, 11], r = zufall(11), n = 72, dw = (2 * Math.PI) / n, O = MITTE[0] + WEIT, U = MITTE[1] + WEIT;
  { const [x0, x1, k0, k1] = [G.x0 - TIEF, G.x1 + TIEF, K.x0 + DX - TIEF, K.x1 + DX + TIEF]; for (const [a, c, d, e] of [[N[0], N[1], N[2], G.z0], [N[0], G.z0, x0, vorne], [x1, G.z0, N[2], vorne], [N[0], vorne, k0, N[3]], [k1, vorne, N[2], N[3]]]) rasen(b, a, c, d, e, y); }
  for (const [x0, z0, x1, z1] of [[UFER_X + 0.5, N[1], N[0], N[3]], [N[2], UFER_Z + 0.4, O, N[3]], [UFER_X + 0.5, N[3], O, U]]) flach(b, x0, z0, x1, z1, A.rasenFern, y);
  b.mit(A.ufer).flaeche([[UFER_X, y - 0.02, U], [UFER_X + 0.5, y, U], [UFER_X + 0.5, y, UFER_Z + 0.4], [UFER_X, y - 0.02, UFER_Z]]); b.flaeche([[UFER_X, y - 0.02, UFER_Z], [UFER_X + 0.5, y, UFER_Z + 0.4], [O, y, UFER_Z + 0.4], [O, y - 0.02, UFER_Z]]);
  // See: Ringe um die Zelte, nach aussen immer heller. Wo Land ist, liegt der Rasen darüber
  { let r0 = 7, t = 0.7; while (r0 < WEIT) { const r1 = Math.min(WEIT, r0 + t); for (let i = 0; i < n; i++) b.mit(fern(seefarbe((r0 + r1) / 2, (i + 0.5) * dw), M.wasser)).flaeche([rund(i * dw, r0, SEE_Y), rund((i + 1) * dw, r0, SEE_Y), rund((i + 1) * dw, r1, SEE_Y), rund(i * dw, r1, SEE_Y)]); r0 = r1; t *= 1.1; } }
  // Das Gold der Abendsonne auf dem Wasser: kurze, schmale Glanzlichter, die nach hinten dichter und breiter werden
  for (let z = -9.6; z > MITTE[1] - WEIT + 1.5; z -= 0.3 + r() * 0.7) { const d = -z, w = (0.2 + r() * 0.7) * (1 + d / 14), x = SONNE[0] * d + (r() - 0.5) * (1.4 + d * 0.1), t = 0.06 + d * 0.006; flach(b, x - w, z - t, x + w, z, fern(mix(seefarbe(Math.hypot(x - MITTE[0], z - MITTE[1]), 0), 0xffe2ad, 0.3 + r() * 0.4)), SEE_Y + 0.004); }
  // Himmel: ein runder Vorhang aus Bändern. Über dem See, wo die Sonne unterging, glüht er golden und rosa; ringsum ist er schon violett
  { const hoch = [-2, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.5, 11, 12.5, 14, 16, 18, 20, 22.5, 25, 28, 31, 34, 37, 40], h = (g) => Math.tan((g * Math.PI) / 180) * WEIT, w0 = SONNE[0] - Math.PI, ecken = [w0];      // jede Fläche hat genau eine Farbe: Erst viele kleine Schritte geben einen Verlauf
    while (ecken.at(-1) < w0 + 2 * Math.PI - 0.05) { const a = ecken.at(-1); let d = 0.2; while (d > 0.03 && Math.abs(glut(a + d) - glut(a)) > 0.042) d *= 0.85; ecken.push(Math.min(a + d, w0 + 2 * Math.PI)); }      // schmal nur, wo das Abendrot schnell wechselt
    for (let i = 0; i + 1 < ecken.length; i++) for (let j = 0; j + 1 < hoch.length; j++) { const g = (hoch[j] + hoch[j + 1]) / 2, a = ecken[i], c = ecken[i + 1]; b.mit(fern(mix(verlauf(DUNST, g), verlauf(GLUT, g), glut((a + c) / 2)))).flaeche([rund(a, WEIT, h(hoch[j])), rund(c, WEIT, h(hoch[j])), rund(c, WEIT, h(hoch[j + 1])), rund(a, WEIT, h(hoch[j + 1]))]); } }
  // Berge mit Schnee im letzten Licht, davor dunklere Hügel. Nachbarn stehen verschieden weit weg, damit sich nichts in derselben Ebene überdeckt
  { const berg = [0x8d82b6, 0x857bb0, 0x968abb], rein = (p, d) => { const l = Math.hypot(p[0] - MITTE[0], p[2] - MITTE[1]), k = (l - d) / l; return [MITTE[0] + (p[0] - MITTE[0]) * k, p[1], MITTE[1] + (p[2] - MITTE[1]) * k]; }, zu = (p, q, f) => [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * f);
    let w = 0, k = 0; while (w < 2 * Math.PI) { const breit = 0.42 + r() * 0.36, R = WEIT - 1.2 - (k % 3) * 0.4, hoehe = 4.2 + r() * 3.2, l = rund(w - 0.05, R, SEE_Y), re = rund(w + breit + 0.05, R, SEE_Y), sp = rund(w + breit * (0.35 + r() * 0.3), R, hoehe), f = 0.26 + r() * 0.1;
      b.mit(fern(mix(berg[k % 3], 0xb08fb4, glut(w + breit / 2) * 0.5))).weg([l, re, sp], rund(w, WEIT * 3));
      // Schneekappe: folgt den Flanken, unten gezackt
      const sl = zu(sp, l, f), sr = zu(sp, re, f), m1 = zu(zu(sl, sr, 0.3), sp, 0.3), m2 = zu(zu(sl, sr, 0.62), sp, -0.14), kappe = fern(mix(0xf3dfe6, 0xffd2bd, glut(w + breit / 2))); for (const [p, q] of [[sl, m1], [m1, m2], [m2, sr]]) b.mit(kappe).weg([rein(p, 0.07), rein(q, 0.07), rein(sp, 0.07)], rund(w, WEIT * 3));
      w += breit * 0.62; k++; }
    w = 0; k = 0; while (w < 2 * Math.PI) { const breit = 0.26 + r() * 0.3, R = WEIT - 2.6 - (k % 2) * 0.35, hoehe = 1.3 + r() * 1.3, wm = w + breit * (0.3 + r() * 0.4); b.mit(fern(mix(k % 2 ? 0x6d6498 : 0x655d90, 0x8a6f9c, glut(w) * 0.4))).weg([rund(w - 0.03, R, SEE_Y), rund(w + breit + 0.03, R, SEE_Y), rund(wm, R, hoehe)], rund(w, WEIT * 3)); w += breit * 0.55; k++; } }
  // Am Ufer gegenüber Wald und ein Dorf mit Lichtern. Auf der Landseite (rechts und vorne) steht derselbe Wald nah und hoch; dazwischen wächst er, als käme das Ufer näher
  { const land = (w) => { const g = ((w * 180) / Math.PI + 360) % 360; return Math.max(0, Math.min(1, (g - 40) / 40)) * Math.max(0, Math.min(1, (236 - g) / 36)); }, wald = [0x4b5560, 0x53604f, 0x47525a];
    for (let i = 0; i < 300; i++) { const w = ((i + r() * 0.8) / 300) * 2 * Math.PI, L = land(w), hoehe = (0.55 + r() * 0.5) * (1 + L * 6), breit = (0.03 + r() * 0.02) * (1 + L * 1.6), R = WEIT - 3.3 - (i % 3) * 0.25; b.mit(fern(mix(wald[i % 3], 0x4f6140, L), M.baum)).weg([rund(w - breit, R, SEE_Y), rund(w + breit, R, SEE_Y), rund(w, R, SEE_Y + hoehe)], rund(w, WEIT * 3)); }
    for (let i = 0; i < 46; i++) { const w = (i / 46) * 2 * Math.PI + r() * 0.08; if (land(w) > 0.05 || i % 4 === 3) continue; const R = WEIT - 4.2, h0 = SEE_Y + 0.12 + r() * 0.3; b.mit(fern(0xffd48a)).weg([rund(w, R, h0), rund(w + 0.008, R, h0), rund(w + 0.008, R, h0 + 0.1), rund(w, R, h0 + 0.1)], rund(w, WEIT * 3)); } }
  // Zwei Segelboote
  for (const [x, z, w, g] of [[4.4, -16.5, 0.5, 0.9], [-18.5, 2.5, 1.2, 0.75]]) b.bei(x, SEE_Y, z, () => { b.drehY(w); b.mass(g); b.mit(fern(0x7a4a3a)).kasten(-0.9, 0, -0.22, 0.9, 0.26, 0.22, 0.08); b.mit(fern(0x5c3a2c)).kasten(-0.015, 0.26, -0.015, 0.015, 2.5, 0.015, 0); const segel = fern(0xfff5e6); b.mit(segel); tuch(b, [[0.06, 0.4, 0], [0.95, 0.4, 0], [0.06, 2.45, 0]]); tuch(b, [[-0.06, 0.45, 0], [-0.75, 0.45, 0], [-0.06, 1.9, 0]]); });
  // Holzzaun hinter dem Festzelt, mit einem Durchgang zum Steg; Laternen auf den Pfosten daneben
  { const z = G.z0 - 0.95; for (const [x0, x1] of [[-9.1, -0.95], [0.95, 9.9]]) { const n = Math.round((x1 - x0) / 1.3), t = (x1 - x0) / n; for (let i = 0; i <= n; i++) b.mit(A.zaun).kasten(x0 + i * t - 0.045, -0.02, z - 0.045, x0 + i * t + 0.045, 0.85, z + 0.045, 0, '-y'); for (const h of [0.34, 0.68]) b.mit(A.zaun).kasten(x0, h, z - 0.022, x1, h + 0.085, z + 0.022, 0, '-x+x'); } for (const x of [-0.95, 0.95]) b.bei(x, 0.85, z, () => laterne(b, 1.15)); }
  // Steg in den See
  b.mit(A.holzZ).kasten(-0.7, -0.03, UFER_Z - 3.2, 0.7, 0.05, UFER_Z + 0.5, 0.01); for (const [x, z] of [[-0.7, UFER_Z - 3.1], [0.7, UFER_Z - 3.1], [-0.7, UFER_Z - 1.4], [0.7, UFER_Z - 1.4]]) b.mit(A.holz).kasten(x - 0.06, -0.6, z - 0.06, x + 0.06, 0.32, z + 0.06, 0.012);
  // Bäume und Hortensien
  for (const [x, z, h, n] of [[-7.6, -5.6, 4.2, 3], [7.3, -5.8, 4.6, 5], [-8.6, 2.2, 3.8, 8], [9.4, 1.2, 4.4, 12], [9.0, 7.4, 4.0, 17], [-8.8, 9.6, 4.3, 21]]) baum(b, x, z, h, n);
  for (const [x, z, g, n] of [[-4.6, -4.75, 1, 2], [-6.2, -4.85, 0.8, 4], [4.8, -4.8, 1.05, 6], [6.4, -4.7, 0.8, 9], [-5.4, 7.4, 1.1, 13], [-5.9, 8.6, 0.85, 15], [-6.5, -1.2, 0.9, 19], [6.6, 0.6, 0.9, 23]]) hortensie(b, x, z, g, n);
}

// ============================================================ das Küchenzelt ============================================================
const TIEF = 0.06;      // So weit hinter der Wand des Plans beginnen die Zeltbahnen. Ihr Tuch hängt 4 cm davor, 2 cm hinter der Wand
export function kueche(b) {
  b.bei(-DX, 0, -DZ, () => { ferne(b, G.z1 - TIEF); festzeltAussen(b); });
  flach(b, K.x0 - TIEF, K.z0 - TIEF, K.x1 + TIEF, VORN, BODEN); kWaende(b); kTuer(b); kFenster(b); herdzeile(b); theke(b);
  [S.kiste1, S.kiste2, S.kiste3].forEach((q, i) => b.bei(q.x, 0, q.z, () => b.modell('hochzeit/kuehlkiste', { ton: i === 1 ? T.gruen : T.weiss })));
  b.bei(S.blech.x, 0, S.blech.z, () => { b.modell('hochzeit/blechwagen'); for (const y of [0.22, 0.385, 0.55, 0.715, 0.88]) b.bei(-0.05, y, 0, () => b.modell('hochzeit/haeppchenblech')); });      // auf 1,05 m bleibt es frei: Dort steht das Goldtablett, das man nimmt
  b.bei(7.3, 0, 0.4, () => { b.drehY(0.18); b.drehX(-0.05); b.modell('hochzeit/lieferwagen'); });      // der Wagen des Partyservice, rechts neben dem Zelt am Hang
  { const { a, b: c } = FE.schwellen[0]; kabelbruecke(b, a, c, 0); b.mit(A.kabel).rohr([[a[0], 0.011, a[1]], [a[0] - 0.12, 0.011, a[1] - 0.16], [a[0] - 0.2, 0.011, a[1] - 0.5]], 0.011, 5); b.rohr([[c[0], 0.011, c[1]], [c[0] + 0.16, 0.011, c[1] + 0.1], [c[0] + 0.5, 0.011, c[1] + 0.16]], 0.011, 5); }      // es verschwindet unter dem Herd und unter der Theke
  nurIch(b, 2, kDecke); nurIch(b, 1, kOben); nurIch(b, 1, kVorderwand);
}
/** Ein Messingrohr der Traufe entlang der Wand bei z = 0, von x0 bis x1. Die Zeltbahn geht dahinter bis ganz hinauf */
const traufe = (b, x0, x1) => messingrohr(b, [x0, H, 0.036], [x1, H, 0.036], 0.036);
/** Ketten aus Efeu mit Lampions, die unter der Traufe durchhängen, der Wand bei z = 0 entlang: Das sieht man auch von oben. stuecke: [[von, bis, Lampions, so tief hängt die Kette durch], …].
 *  Jeder zweite Lampion ist gross; wo ein grosser hängt, steht in licht.mjs eine kleine Lampe */
function wandlicht(b, stuecke, nr = 0) { for (const [p, q, n, tief = 0.08] of stuecke) { lichterkette(b, [p, 2.4, 0.16], [q, 2.4, 0.16], n, tief, 0.15, 0.13, nr); nr += n + 1; } }
/** Die Seitenwände des Küchenzelts bis zur Tiefe vorne; links ist die Bahn über der Brüstung aufgerollt */
function kSeiten(b, vorne, breit) {
  const z = K.z0 - TIEF; anWand(b, K.x0 - TIEF, -1, () => { bahnen(b, -F0, -z, { breit }); bahnen(b, -F1, -F0, { hoch: FY0, breit }); bahnen(b, -F1, -F0, { y0: FY1, breit }); bahnen(b, -vorne, -F1, { breit }); });
  anWand(b, K.x1 + TIEF, 1, () => bahnen(b, z, vorne, { breit }));
}
function kWaende(b) {
  const r = 0.104, t0 = K.tuer - K.tuerBreite / 2 - r, t1 = K.tuer + K.tuerBreite / 2 + r, z = K.z0;      // r: Die Bahnen reichen nur 6 mm unter den Türrahmen. Weiter drinnen wären ihre Ecken dunkel, und das sähe man neben ihm
  b.bei(0, 0, z - TIEF, () => { bahnen(b, K.x0 - TIEF, t0); bahnen(b, t1, K.x1 + TIEF); bahnen(b, t0, t1, { y0: TH + r }); });
  kSeiten(b, VORN);
  b.bei(0, 0, z, () => { traufe(b, K.x0, K.x1); wandlicht(b, [[K.x0 + 0.16, -0.92, 4, 0.3], [-0.92, 0.2, 0], [0.8, 1.72, 0], [3.68, K.x1 - 0.16, 0]]); });
  anWand(b, K.x0, -1, () => { traufe(b, -VORN, -z); wandlicht(b, [[-0.1, -z - 0.16, 3, 0.28], [-F1 - 0.1, -0.15, 0]], 1); });
  anWand(b, K.x1, 1, () => { traufe(b, z, VORN); wandlicht(b, [[z + 0.2, -0.6, 3, 0.26], [-0.6, 1.5, 2, 0.26], [1.5, 2.75, 1, 0.2]], 1); });
  for (const [x, y] of [[K.x0 + 0.075, z + 0.075], [K.x1 - 0.075, z + 0.075], [K.x0 + 0.075, F0 - 0.14], [K.x0 + 0.075, F1 + 0.14], [K.x1 - 0.075, 2.78]]) stange(b, x, y);
  raffung(b, -0.92, z + 0.08, 0, 1); raffung(b, 3.98, z + 0.08, 0, 2); for (const [q, n] of [[-2.58, 3], [-0.6, 4], [1.5, 5]]) raffung(b, K.x1 - 0.08, q, -P2, n); raffung(b, K.x0 + 0.08, 3.13, P2, 6);
}
/** Rahmen der Schwingtür ins Festzelt, darüber Zweige mit einem Strauss Rosen; dahinter ein Stück Festzelt */
function kTuer(b) {
  const t0 = K.tuer - K.tuerBreite / 2, t1 = K.tuer + K.tuerBreite / 2, z = K.z0;
  b.bei(0, 0, z, () => tuerrahmen(b, t0, t1, TH)); b.mit(A.messingGrob).kasten(t0, -0.008, z - 0.02, t1, 0.01, z + 0.05, 0.004, '-y');
  tuerrosen(b, K.tuer, z + 0.075, t1 - t0, 4);
}
/** Zweige über einer Tür, in der Mitte und an den Enden Rosen. x: die Mitte, z: so weit vor der Wand */
function tuerrosen(b, x, z, breit, samen) {
  const w = breit + 0.26, bogen = (t) => TH + 0.15 + Math.sin(t * Math.PI) * 0.13; girlande(b, Array.from({ length: 9 }, (_, i) => [x + (i / 8 - 0.5) * w, bogen(i / 8), z]), { dicht: 0.09, r: 0.07, rosen: 0, samen });
  for (const [t, g, n] of [[0.46, 1, 0], [0.54, 1, 5], [0.34, 0.9, 1], [0.66, 0.9, 2], [0.06, 0.85, 3], [0.94, 0.85, 4]]) b.bei(x + (t - 0.5) * w, bogen(t) + 0.01, z + 0.03, () => strauss(b, samen + n, g));
}
/** Die aufgerollte Zeltbahn links: ein Holm auf der Brüstung, oben die Rolle mit rosa Bändern */
function kFenster(b) {
  const x = K.x0; b.mit(A.holzZ).kasten(x - 0.07, FY0 - 0.035, F0 - 0.05, x + 0.07, FY0 + 0.025, F1 + 0.05, 0.014);
  for (const z of [F0 + 0.625, F1 - 0.625]) b.bei(x + 0.075, FY1 + 0.05, z, () => { b.drehY(P2); b.modell('hochzeit/zeltrolle', { auf: { x: 1.29, rand: 0.12, kern: 0.35 } }); });
  for (const z of [F0, F1]) b.mit(A.holz).kasten(x - 0.07, FY0 + 0.025, z - 0.028, x + 0.03, FY1 + 0.02, z + 0.028, 0.01);
  b.mit(A.messingGrob); for (const q of [S.loescher, S.mopp]) b.kasten(x + 0.004, 0.84, q.z - 0.1, x + 0.05, 0.88, q.z + 0.1, 0.008);      // Haken für Löscher und Mopp an der Brüstung
}
/** Hinten in der Mitte: Gasherd, Spülbecken, ein Tisch mit der Kaffeemaschine; darüber die Haube */
function herdzeile(b) {
  const z0 = K.z0 + 0.004, zv = -2.35, sp = S.spuele, bx0 = sp.x - 0.3, bx1 = sp.x + 0.3, bz0 = sp.z - 0.2, bz1 = sp.z + 0.2, hx0 = -0.52, a = 0.17, e = 1.5, hy = 1.72, mx = (hx0 + e + 0.02) / 2, breit = e + 0.02 - hx0;
  b.bei(-0.165, 0, z0, () => b.modell('hochzeit/gasherd'));
  b.bei(-0.32, 0.765, z0 + 0.2, () => { b.drehY(0.3); b.mass(0.6); b.modell('gastro/stahltopf'); }); b.bei(-0.02, 0.768, z0 + 0.53, () => { b.drehY(-0.9); b.mass(0.36); b.modell('pfanne'); });
  // der Unterbau aus Stahl, die Platte rund um das Becken
  b.mit(A.fuge).kasten(a, 0, z0, e - 0.03, 0.1, zv - 0.06, 0, '-y+y-z'); b.mit(A.stahl).kasten(a, 0.1, z0, e, 0.7, zv, 0, '-y+y-z+z'); b.bei(0, 0, zv, () => stahlfront(b, a, e, 0.1, 0.695, 3, A.fuge));
  liegend(b, 'stahlplatte', bx1, z0, e + 0.02, zv + 0.03, THEKE, null, 0.08); liegend(b, 'stahlplatte', a, bz1, bx1, zv + 0.03, THEKE, null, 0.05); liegend(b, 'stahlplatte', a, z0, bx1, bz0, THEKE, null, 0.05);
  b.bei(sp.x, THEKE, bz1 + 0.03, () => { b.drehX(-P2); b.modell('gastro/becken', { auf: { x: bx1 - bx0 + 0.06, y: bz1 - bz0 + 0.06, rand: 0.15, kern: 0.06 } }); }); b.bei(sp.x + 0.12, THEKE, bz0 - 0.065, () => b.modell('gastro/hahn'));
  b.bei((a + e) / 2 + 0.01, THEKE, z0, () => b.modell('gastro/aufkantung', { auf: { x: e - a + 0.02, rand: 0.1 } }));
  b.bei(1.2, THEKE, z0 + 0.28, () => b.modell('hochzeit/filterkaffee')); for (const [x, z, w] of [[0.95, zv - 0.13, 2.4], [1.38, zv - 0.15, -0.5]]) b.bei(x, THEKE, z, () => { b.drehY(w); b.modell('kaffeetasse'); });
  // Haube, Kamin, dunkle Filter und ein Licht; links davon hängen die Kellen
  b.bei(mx, hy, z0, () => b.modell('gastro/stahlhaube', { auf: { x: breit, rand: 0.15 } })); b.bei(mx, hy + 0.44, z0, () => b.modell('gastro/luftkanal', { auf: { y: H - hy - 0.44, rand: 0.1 } }));
  b.mit(A.stahlDunkel); innenwaende(b, hx0 + 0.02, hy + 0.004, z0 + 0.004, e, hy + 0.1, z0 + 0.88); b.weg([[hx0, hy + 0.1, z0], [e + 0.02, hy + 0.1, z0], [e + 0.02, hy + 0.1, z0 + 0.9], [hx0, hy + 0.1, z0 + 0.9]], [0, 99, 0]);
  { const n = 4, w = (breit - 0.16) / n; for (let i = 0; i < n; i++) b.bei(hx0 + 0.08 + (i + 0.5) * w, hy + 0.045, z0 + 0.47, () => { b.mass(w / 0.505, 1, 1.42); b.modell('gastro/fettfilter'); }); } b.mit(A.licht).kasten(mx - 0.22, hy + 0.028, z0 + 0.12, mx + 0.22, hy + 0.044, z0 + 0.17, 0.003);
  b.bei(-0.07, 1.36, z0, () => { b.mass(0.9); b.modell('gastro/kellen'); });
  // Unter der Haube hängt 3 mm vor der Zeltwand ein eigenes Tuch, das genau an ihrem Rand endet. Die Zeltwand läuft hinter der Haube weiter, dort ist es finster, und dunkle Zacken reichten darunter hervor. Es hängt kopfüber: Die Raffung verschwindet hinter dem Herd
  { const w = breit / 2 - 0.01, h = hy + 0.01; for (const x of [mx - w / 2, mx + w / 2]) b.bei(x, h, K.z0 - TIEF + 0.003, () => { b.drehZ(Math.PI); b.mass(w / 1.1, h / 2.49, 1); b.modell('hochzeit/zeltbahn', { ton: T.zelt }); }); }
}
/** Papier mit rosa Rand, wo belegt wird. Es liegt nur 3 mm hoch: Das Licht wird 4 mm über jeder Fläche gemessen, so gibt es rundum keine dunklen Flecken */
function matte(b, x, z, u, v) {
  const y = THEKE + 0.003, r = 0.018; flach(b, x - u + r, z - v + r, x + u - r, z + v - r, A.matte, y);
  for (const [a, c, d, e] of [[-u, -v, u, r - v], [-u, v - r, u, v], [-u, r - v, r - u, v - r], [u - r, r - v, u, v - r]]) flach(b, x + a, z + c, x + d, z + e, A.matteRand, y);
}
/** Die lange Stahltheke rechts: zwei Belegplätze mit Matte und drei Schalen, Rahm, Dessertteller, das Brett fürs Tortenmesser, zwei Warmhalter */
function theke(b) {
  const x0 = 3.5, x1 = K.x1 - 0.004, z0 = -2.2, z1 = 2.5, auf = (x, z, name, w = 0) => b.bei(x, THEKE, z, () => { if (w) b.drehY(w); b.modell(name); });
  b.mit(A.fuge).kasten(x0 + 0.06, 0, z0 + 0.04, x1, 0.1, z1 - 0.05, 0, '-y+y+x'); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.7, z1, 0, '-y+y+x-x-z+z'); b.bei(x0, 0, 0, () => { b.drehY(-P2); stahlfront(b, z0, z1, 0.1, 0.695, 7, A.fuge); });
  for (const s of [-1, 1]) b.bei((x0 + x1) / 2, 0, s < 0 ? z0 : z1, () => { if (s < 0) b.drehY(Math.PI); stahlfront(b, (x0 - x1) / 2, (x1 - x0) / 2, 0.1, 0.695, 1, A.fuge); });
  liegend(b, 'stahlplatte', x0 - 0.03, z0 - 0.02, x1, z1 + 0.02, THEKE, null, 0.08); b.bei(x1, THEKE, (z0 + z1) / 2, () => { b.drehY(-P2); b.modell('gastro/aufkantung', { auf: { x: z1 - z0 + 0.04, rand: 0.1 } }); });
  for (const q of [S.beleg1, S.beleg2]) {
    matte(b, q.x, q.z, 0.24, 0.32);
    auf(4.27, q.z - 0.2, 'hochzeit/schalelachs', q.z); auf(4.27, q.z, 'hochzeit/schalekaese', 1 + q.z); auf(4.27, q.z + 0.2, 'hochzeit/schalebeere', 2 + q.z);
  }
  auf(3.95, -0.6, 'hochzeit/rahmschuessel', -0.6); auf(4.18, S.teller.z, 'hochzeit/tellerturm'); auf(4.17, S.teller.z + 0.25, 'hochzeit/tellerturm', 1); auf(3.93, 2.32, 'hochzeit/serviettenstapel', 0.2); auf(4.17, 2.33, 'hochzeit/serviettenstapel', -0.1);
  auf(3.8, -1.93, 'hochzeit/warmhalter', -P2); auf(4.2, -1.9, 'hochzeit/warmhalter', -P2);
  b.bei(S.messer.x, THEKE, S.messer.z, () => { b.drehY(P2); b.mass(0.4 / 0.82, 0.022 / 0.045, 0.4 / 0.52); b.modell('moebel/schneidbrett'); });
}
/** Vom Küchenzelt aus: das Festzelt dahinter. Man sieht sein Dach über die Rückwand hinweg, durch die Schwingtür ein Stück Parkett und den See */
function festzeltAussen(b) {
  const zm = (G.z0 + G.z1) / 2, kx0 = K.x0 + DX, kx1 = K.x1 + DX, o = H + 0.045;
  dachhaelfte(b, G.x1, G.z1, o, zm, FIRST_G, { aussen: true, ton: T.aussen, leucht: 0.1 });      // die Lampions darunter schimmern durch
  b.bei(0, 0, G.z1, () => { for (const [p, q] of [[G.x0, kx0 - 0.1], [kx1 + 0.1, G.x1]]) { bahnen(b, p, q, { hoch: o, ton: T.aussen }); const n = Math.max(1, Math.round(q - p)), w = (q - p) / n; for (let i = 0; i < n; i++) b.bei(p + (i + 0.5) * w, o, 0.07, () => { b.mass(w, 1, 1); b.modell('hochzeit/volant', { ton: T.aussen }); }); } });
  b.bei(0, FIRST_G + 0.04, zm, () => { messingrohr(b, [G.x0 - 0.05, 0, 0], [G.x1 + 0.05, 0, 0], 0.03); b.mit(A.messingGrob); for (const x of [G.x0, G.x1]) b.bei(x, 0, 0, () => { b.dreh([[0.03, 0], [0.03, 0.28]], 6); b.bei(0, 0.34, 0, () => b.dreh([[0, -0.07], [0.06, -0.035], [0.06, 0.035], [0, 0.07]], 7)); }); });
  // Durch die Schwingtür: das Fest ohne die Gäste
  nurIch(b, 1, () => {
    sBoden(b, G.z1 - TIEF, [A.kurz, A.kurz2]); TISCHE.slice(0, 3).forEach(([x, z], i) => b.bei(x, 0, z, () => festtisch(b, i + 1))); for (const [x, z] of STANGEN) messingrohr(b, [x, 0, z], [x, dachG(z), z], 0.04); rosenbogen(b); sHinten(b); b.bei(0, 0, G.z0, () => traufe(b, G.x0, G.x1));
    anWand(b, G.x0 - TIEF, -1, () => bahnen(b, -G.z1, -G.z0, { breit: 1.8 })); anWand(b, G.x1 + TIEF, 1, () => bahnen(b, G.z0, G.z1, { breit: 1.8 })); dachhaelfte(b, G.x1, G.z0, H, zm, FIRST_G, { leucht: 0.16, breit: 2.3 });
    b.mit(A.dach).weg([[G.x0, FIRST_G, zm], [G.x1, FIRST_G, zm], [G.x1, H, G.z1], [G.x0, H, G.z1]], [0, 99, zm]); for (const x of [G.x0, G.x1]) b.mit(A.zelt).weg([[x, H, G.z0], [x, H, G.z1], [x, FIRST_G, zm]], [x * 9, 1, 0]);
    lichterkette(b, [-2.5, 2.86, -2.3], [2.5, 2.86, -2.3], 5, 0.16, 0.16);
  });
}
// ---------- Nur in der Ich-Sicht ----------
const TRAUFE = H + 0.075;      // dort beginnt innen das Dach: gerade so hoch, dass das Messingrohr darunter frei liegt
function kDecke(b, breit) { const zm = (K.z0 + VK) / 2; for (const z of [K.z0, VK]) dachhaelfte(b, K.x1, z, TRAUFE, zm, FIRST_K, { leucht: 0.2, breit }); }
/** Giebel, Firstrohr und die Ketten mit den Lampions. schlicht: für den Blick durch die Schwingtür nur die vordere Kette, ohne Efeu */
function kOben(b, schlicht = false) {
  const zm = (K.z0 + VK) / 2;
  for (const x of [K.x0, K.x1]) b.mit(A.zelt).weg([[x, H + 0.04, K.z0], [x, H + 0.04, VK], [x, FIRST_K, zm]], [x * 9, 1, 0]);
  messingrohr(b, [K.x0, FIRST_K - 0.075, zm], [K.x1, FIRST_K - 0.075, zm], 0.032);
  // Die untersten Lampions hängen auf 2,35 m. Wer getragen wird, schaut von 2 m aus und kommt nicht hinein
  lichterkette(b, [K.x0 + 0.02, 2.98, 1.6], [K.x1 - 0.02, 2.98, 1.6], 6, 0.22, 0.14, schlicht ? 0 : 0.13, 3); if (!schlicht) lichterkette(b, [K.x0 + 0.02, 2.96, -1.3], [K.x1 - 0.02, 2.96, -1.3], 7, 0.2, 0.14, 0.13);
}
/** Die Zeltwand im Rücken der Kamera: Harassen, der Ablauf des Abends auf einer Tafel, ein Stuhl */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z ins Zelt
    b.bei(0, 0, -TIEF, () => bahnen(b, -K.x1 - TIEF, TIEF - K.x0)); traufe(b, -K.x1, -K.x0); for (const x of [-K.x1 + 0.075, -K.x0 - 0.075]) stange(b, x, 0.075); raffung(b, -K.x1 + 0.42, 0.08, 0, 7); raffung(b, -K.x0 - 0.42, 0.08, 0, 8);
    b.bei(0.4, 0, 0.44, () => { b.drehX(-0.09); b.modell('hochzeit/festtafel'); });
    for (const [x, n, ton] of [[-2.6, 3, 0xb98a56], [-1.95, 2, 0x7a9460], [2.6, 2, 0xb98a56]]) for (let i = 0; i < n; i++) b.bei(x, i * 0.3, 0.27, () => {
      b.drehY(((i * 5 + n) % 3 - 1) * 0.05); b.modell('gastro/harass', { ton }); if (i === n - 1) for (let k = 0; k < 6; k++) b.bei(-0.19 + (k % 3) * 0.19, 0.3, -0.09 + Math.floor(k / 3) * 0.18, () => b.mit(A.flasche).dreh([[0.036, -0.14], [0.036, 0.01], [0.014, 0.06], [0.014, 0.095]], 6, { deckel: true }));
    });
    b.bei(3.4, 0, 0.36, () => { b.drehY(0.3); b.modell('hochzeit/husse'); });
  });
}

// ============================================================ das Festzelt ============================================================
// Tische, Zeltstangen und Gabentisch stehen dort, wo der Plan seine runden Hindernisse hat: grosse (Tisch mit Stühlen), kleine (Stange), das mittlere (Gaben)
const RUND = PL.HINDERNISSE.s.rund, TISCHE = RUND.filter((h) => h[2] > 0.8), STANGEN = RUND.filter((h) => h[2] < 0.2), GABEN = RUND.find((h) => h[2] >= 0.2 && h[2] <= 0.8), HINTEN = [G.x0 + 0.07, -3.35, 3.35, G.x1 - 0.07];
const dachG = (z) => { const zm = (G.z0 + G.z1) / 2; return FIRST_G - ((FIRST_G - H) * Math.abs(z - zm)) / (G.z1 - zm); };
export function saal(b) {
  ferne(b, VG); sBoden(b, VG); sWaende(b); rosenbogen(b); sVorne(b);
  TISCHE.forEach(([x, z], i) => b.bei(x, 0, z, () => festtisch(b, i + 1)));
  for (const [x, z] of STANGEN) stange(b, x, z, H + 0.05);
  gabentisch(b); tortenplatz(b);
  { const q = FE.schwellen[5], x = q.b[0] + 0.15, z = G.z0 - 0.45; kabelbruecke(b, [q.a[0], q.a[1] - 0.14], [q.b[0], q.b[1] + 0.05], 0.12); b.mit(A.kabel).rohr([[q.a[0], 0.011, q.a[1] - 0.02], [q.a[0] + 0.05, 0.011, q.a[1]], [q.a[0] + 0.05, 1.0, q.a[1]]], 0.011, 5); b.rohr([[q.b[0], 0.011, q.b[1]], [q.b[0] + 0.04, 0.011, G.z0 - 0.2], [x, 0.011, z + 0.03]], 0.011, 5); b.bei(x, 0, z, () => b.modell('hochzeit/lautsprecher')); }      // Der Lautsprecher steht draussen hinter der Zeltkante: Von ihm kommt das Kabel
  nurIch(b, 2, sDecke); nurIch(b, 1, sOben); nurIch(b, 1, sVorderwand);
}
/** Rasen im Zelt, in der Mitte das Parkett der Tanzfläche mit einer zwei Zentimeter hohen Kante ringsum */
function sBoden(b, vorne, gras) {
  const [x0, z0, x1, z1] = FE.tanz, k = 0.035;
  for (const [a, c, d, e] of [[G.x0 - TIEF, G.z0, G.x1 + TIEF, z0 - k], [G.x0 - TIEF, z1 + k, G.x1 + TIEF, vorne], [G.x0 - TIEF, z0 - k, x0 - k, z1 + k], [x1 + k, z0 - k, G.x1 + TIEF, z1 + k]]) rasen(b, a, c, d, e, 0, gras);
  flach(b, x0 + k, z0 + k, x1 - k, z1 - k, PARKETT, 0.004);
  for (const [m, a, c, d, e] of [[A.kante, x0 - k, z0 - k, x1 + k, z0 + k], [A.kante, x0 - k, z1 - k, x1 + k, z1 + k], [A.kanteZ, x0 - k, z0 + k, x0 + k, z1 - k], [A.kanteZ, x1 - k, z0 + k, x1 + k, z1 - k]]) b.mit(m).kasten(a, -0.007, c, d, 0.02, e, 0.007, '-y');      // die Fase unten steckt im Boden, sonst sähe man zwischen Rahmen und Rasen hindurch
  // Ein Streifen vom Boden des Küchenzelts vor der Schwingtür. Nach aussen versinkt er im Dunkeln (siehe «vorne» in raum.js)
  if (vorne === VG) flach(b, K.x0 + DX, VG, K.x1 + DX, VG + 2.4, BODEN);
}
/** Der offene Rand zum See: Stangen und geraffte Vorhänge */
function sHinten(b) { let n = 0; for (const x of HINTEN) { stange(b, x, G.z0 + 0.075); for (const s of Math.abs(x) > 5 ? [-Math.sign(x)] : [-1, 1]) raffung(b, x + s * 0.27, G.z0 + 0.08, 0, ++n); } return n; }
function sWaende(b) {
  anWand(b, G.x0 - TIEF, -1, () => bahnen(b, -VG, -G.z0)); anWand(b, G.x1 + TIEF, 1, () => bahnen(b, G.z0, VG));
  anWand(b, G.x0, -1, () => { traufe(b, -VG, -G.z0); wandlicht(b, [[0.05, -G.z0 - 0.16, 4, 0.3], [0.15 - G.z1, 0.05, 4, 0.3]]); }); anWand(b, G.x1, 1, () => { traufe(b, G.z0, VG); wandlicht(b, [[G.z0 + 0.16, -0.05, 4, 0.3], [-0.05, G.z1 - 0.15, 4, 0.3]], 1); });
  b.bei(0, 0, G.z0, () => { traufe(b, G.x0, G.x1); wandlicht(b, [[G.x0 + 0.16, HINTEN[1], 2, 0.22], [HINTEN[2], G.x1 - 0.16, 2, 0.22]], 2); });
  let n = sHinten(b);
  for (const x of [G.x0, G.x1]) for (const z of [-0.05, G.z1 - 0.1]) { stange(b, x - Math.sign(x) * 0.075, z); if (z < 1) for (const s of [-1, 1]) raffung(b, x - Math.sign(x) * 0.08, z + s * 0.27, -Math.sign(x) * P2, ++n); }
}
/** Der Rosenbogen hinten in der Mitte: ein Bogen, dicht mit Blättern und Rosen umwunden; die Füsse stecken in weissem Tuch */
function rosenbogen(b) {
  const z = G.z0 - 0.13, rx = 1.3, y0 = 1.2, ry = 1.02, p = [[-rx, 0, z], [-rx, y0, z], ...Array.from({ length: 11 }, (_, i) => { const w = Math.PI - ((i + 1) / 12) * Math.PI; return [Math.cos(w) * rx, y0 + Math.sin(w) * ry, z]; }), [rx, y0, z], [rx, 0, z]], oben = p.map(([x, y, q]) => [x, Math.max(y, 0.88), q]);
  b.mit(A.stamm).rohr(p, 0.03, 5);      // unter den Blättern sieht man ihn kaum
  girlande(b, oben, { dicht: 0.105, r: 0.115, rosen: 2, samen: 7 }); girlande(b, oben.map(([x, y, q]) => [x * 1.045, y * 1.03 + 0.02, q - 0.11]), { dicht: 0.16, r: 0.1, rosen: 3, samen: 9, vorn: [0, 0, -1] });
  for (const s of [-1, 1]) { b.bei(s * rx, 0, z, () => b.modell('hochzeit/tuchfuss')); b.bei(s * (rx + 0.45), 0, z + 0.02, () => laterne(b, 1.5)); }
}
/** Die Seite zum Küchenzelt: im Blick von oben nur ein Sockel aus Zeltstoff mit Efeu und Rosen darauf und die Pfosten der Schwingtür */
function sVorne(b) {
  const t = G.tuerBreite / 2, h = 0.3, d = WAND;
  b.bei(G.tuer, 0, G.z1, () => {
    for (const [a, c] of [[G.x0 - G.tuer, -t - 0.12], [t + 0.12, G.x1 - G.tuer]]) {
      { const n = Math.ceil((c - a) / 0.8), w = (c - a) / n; b.mit(A.zeltGrob); for (let i = 0; i < n; i++) b.kasten(a + i * w, 0, 0, a + (i + 1) * w, h, d, 0, (i ? '-x' : '') + (i < n - 1 ? '+x' : '') + '-y'); } messingrohr(b, [a, h + 0.012, d / 2], [c, h + 0.012, d / 2], 0.024);
      if (c - a > 1) { const n = Math.round((c - a) / 1.3), w = (c - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * w; girlande(b, [[x - 0.4, h + 0.02, d * 0.7], [x, h + 0.045, d * 0.7], [x + 0.4, h + 0.02, d * 0.7]], { dicht: 0.1, r: 0.06, rosen: 0, samen: 30 + i }); b.bei(x, h + 0.06, d * 0.7, () => { b.drehX(-1.1); strauss(b, i + 3, 0.95); }); } }
    }
    for (const x of [-t - 0.06, t + 0.06]) { b.mit(A.gold).kasten(x - 0.06, 0, 0, x + 0.06, 0.9, d + 0.02, 0.016); b.kasten(x - 0.07, 0.9, -0.015, x + 0.07, 0.94, d + 0.04, 0.012); b.bei(x, 0.99, d / 2, () => b.kugel(0.055, 1, 0)); }
    b.mit(A.messingGrob).kasten(-t, -0.01, -0.01, t, 0.012, d + 0.01, 0.004, '-y');
  });
}
/** Gabentisch an der linken Zeltwand: Geschenke, eine Hutschachtel, ein Kärtchen, eine Laterne */
function gabentisch(b) {
  const paket = (x, y, z, w, h, t, ton, dreh) => b.bei(x, y, z, () => { b.drehY(dreh); b.mass(1, 1, t / 0.24); b.modell('hochzeit/geschenk', { ton, auf: { x: w, y: h + 0.04, rand: [0.02, 0.14], kern: [0.12, 0] } }); });
  b.bei(GABEN[0], 0, GABEN[1], () => {
    b.modell('hochzeit/gabentisch');
    paket(-0.25, 0.72, -0.08, 0.32, 0.22, 0.26, T.rosa, 0.08); paket(0.1, 0.72, -0.13, 0.24, 0.3, 0.22, T.creme, -0.12); paket(0.0, 0.72, 0.15, 0.2, 0.13, 0.17, T.salbei, 0.25); paket(-0.26, 0.94, -0.07, 0.19, 0.14, 0.17, T.gold, -0.3); b.bei(0.33, 0.72, -0.12, () => { b.mass(0.82); b.modell('hochzeit/hutschachtel', { ton: 0xf0a6a8 }); });
    b.bei(0.33, 0.72, 0.14, () => laterne(b, 0.75));
    b.bei(-0.3, 0.72, 0.2, () => { b.drehY(0.25); b.drehX(-0.2); b.mit(A.creme).kasten(-0.09, 0, 0, 0.09, 0.13, 0.008, 0.002); b.mit(A.gold).bei(0, 0.05, 0.008, () => schrift(b, 'DANKE', 0.034, 0.002, 0.07, false)); });
  });
}
/** Wo der Tortenwagen hinkommt: ein runder Teppich mit Rosenblättern, ganz flach */
function tortenplatz(b) {
  const [x, z] = FE.platz, r = zufall(5);
  b.bei(x, 0, z, () => {
    b.mit(A.teppichRand).dreh([[0.78, 0.003], [0.69, 0.003]], 28); b.mit(A.teppich).dreh([[0.69, 0.003], [0, 0.003]], 28);
    for (let i = 0; i < 30; i++) { const w = r() * 6.283, q = i < 20 ? 0.12 + r() * 0.5 : 0.82 + r() * 0.3, y = i < 20 ? 0.007 : 0.002; b.bei(Math.cos(w) * q, y, Math.sin(w) * q, () => { b.drehY(r() * 6); flach(b, -0.028, -0.018, 0.028, 0.018, [A.roseHell, A.creme, A.roseDunkel][i % 3]); }); }
  });
}
// ---------- Nur in der Ich-Sicht ----------
function sDecke(b) { const zm = (G.z0 + G.z1) / 2; for (const z of [G.z0, G.z1]) dachhaelfte(b, G.x1, z, TRAUFE, zm, FIRST_G, { leucht: 0.14 }); }
function sOben(b) {
  const zm = (G.z0 + G.z1) / 2;
  for (const x of [G.x0, G.x1]) b.mit(A.zelt).weg([[x, H + 0.04, G.z0], [x, H + 0.04, G.z1], [x, FIRST_G, zm]], [x * 9, 1, 0]);
  messingrohr(b, [G.x0, FIRST_G - 0.075, zm], [G.x1, FIRST_G - 0.075, zm], 0.032); for (const [x, z] of STANGEN) messingrohr(b, [x, H + 0.05, z], [x, dachG(z), z], 0.04);
  // Volant am offenen Rand zum See. Über dem Rosenbogen bleibt er offen, sonst schneidet er von innen gesehen dessen Scheitel ab
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.bei(s * (1.72 + (i + 0.5) * 0.955), H - 0.04, G.z0 + 0.03, () => { b.mass(0.955, 1.05, 1); b.modell('hochzeit/volant', { ton: T.zelt }); });
  // Lampions über der Tanzfläche zwischen den Stangen und längs unter dem First. Die untersten hängen auf 2,35 m: Wer getragen wird (Augen auf 2 m), kommt nicht hinein
  { const y = 2.86; lichterkette(b, [-2.5, y, -2.3], [2.5, y, -2.3], 5, 0.16, 0.16); lichterkette(b, [-2.5, y, 1.5], [2.5, y, 1.5], 5, 0.16, 0.16, 0, 1); lichterkette(b, [-2.5, y, -2.3], [-2.5, y, 1.5], 4, 0.14, 0.15, 0, 2); lichterkette(b, [2.5, y, -2.3], [2.5, y, 1.5], 4, 0.14, 0.15, 0, 3); }
  lichterkette(b, [G.x0 + 0.3, FIRST_G - 0.25, zm], [G.x1 - 0.3, FIRST_G - 0.25, zm], 8, 0.5, 0.19);
}
/** Die Zeltwand zum Küchenzelt in voller Höhe, mit dem Rahmen der Schwingtür und Rosen darüber; dahinter das Küchenzelt */
function sVorderwand(b) {
  const t = G.tuerBreite / 2, q = t + 0.104, r = t + 0.1, z = G.z1 - 0.02, x = G.tuer;      // Das Tuch hängt 2 cm vor dem Sockel, der Türrahmen verdeckt die Pfosten und 6 mm vom Tuch (warum nicht mehr: siehe kWaende)
  b.bei(0, 0, z, () => { b.drehY(Math.PI); b.bei(0, 0, -0.04, () => { bahnen(b, -G.x1 - TIEF, -x - q); bahnen(b, -x + q, TIEF - G.x0); bahnen(b, -x - q, -x + q, { y0: TH + 0.104 }); }); tuerrahmen(b, -x - t, -x + t, TH); traufe(b, -G.x1, -G.x0); tuerrosen(b, -x, 0.075, G.tuerBreite, 12); });
  b.mit(A.goldGrob); for (const [a, c] of [[x - r, x - t], [x + t, x + r]]) b.kasten(a, 0.94, z + 0.04, c, TH + 0.06, VG + 0.04, 0); b.kasten(x - r, TH, z + 0.04, x + r, TH + 0.06, VG + 0.04, 0);
  raffung(b, G.x0 + 0.42, G.z1 - 0.1, Math.PI, 11); raffung(b, G.x1 - 0.42, G.z1 - 0.1, Math.PI, 12);
  // Durch die Schwingtür: das Küchenzelt mit allem, was man von hier aus sieht
  b.bei(DX, 0, DZ, () => {
    flach(b, K.x0 - TIEF, VG + 2.4 - DZ, K.x1 + TIEF, VK, BODEN); kSeiten(b, VK, 1.8); kFenster(b); theke(b); kDecke(b, 2.9); kOben(b, true); kVorderwand(b);
  });
}
