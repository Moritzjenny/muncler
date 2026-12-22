// Ort 6, «Hochzeit am See»: das Küchenzelt und das Festzelt am Ufer. Vorlagen: docs/bilder/orte/06-Hochzeit/.
// Beide Zelte stehen wirklich hintereinander: Die Schwingtür hinten rechts im Küchenzelt ist die Tür vorne rechts im Festzelt. Was im Festzelt bei (x, z)
// steht, steht vom Küchenzelt aus gesehen bei (x − DX, z − DZ). In kueche(b) steht darum hinter der Rückwand das Dach des Festzelts, links der See.
// Fest gebaut ist nur, was sich nie bewegt: Rolltisch, Torte, Goldtabletts, Messer, Abfallsack, Löscher und Mopp stellt das Spiel hin.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';
import { HOCHZEIT } from '../src/gemeinsam/orte/hochzeit.js';
import { nurIch } from './teile.js';
import { schrift } from './schrift.js';

const PL = HOCHZEIT.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, FE = PL.FEST, P2 = Math.PI / 2;
const H = 2.45, FIRST_K = 3.45, FIRST_G = 3.85, TH = 2.05, THEKE = 0.74;      // Traufe, Firste, Höhe der Tür, Höhe der Arbeitsflächen
// VK: die Vorderwand des Küchenzelts, nur in der Ich-Sicht. VORN: Bis dorthin reichen Boden und Seitenwände im Blick von oben (im Hochformat sieht die Kamera weit nach vorne)
const VK = K.z1 + 0.55, VORN = 5.6, WAND = 0.16, VG = G.z1 + WAND, DX = G.tuer - K.tuer, DZ = G.z1 - K.z0;      // Vorderwand des Küchenzelts (nur Ich-Sicht), Sockel vorne im Festzelt
const F0 = 0.25, F1 = 2.75, FY0 = 0.95, FY1 = 2.0;      // die aufgerollte Zeltbahn links im Küchenzelt: von z bis z, von y bis y
const FERN = new Map(), fern = (f, muster = 0) => FERN.get(f + '|' + muster) || (FERN.set(f + '|' + muster, stoff(f, { fest: true, grob: true, muster })), FERN.get(f + '|' + muster)), heller = (s, k) => ({ ...s, f: s.f.map((c) => Math.min(1, c * k)) });
const A = {
  zelt: stoff(0xffebd1, { muster: M.stoffbahn }), zeltFalte: stoff(0xf2d9b8, { muster: M.stoffbahn }), dach: stoff(0xfff0d8, { leucht: 0.42, muster: M.stoffbahn }), naht: stoff(0xe2cba6), dachAussen: stoff(0xf7e4c6, { muster: M.stoffbahn }),
  messing: stoff(0xcd963e, { art: 'metall', rau: 0.4 }), gold: stoff(0xe9b54c, { art: 'metall', rau: 0.33 }), stahl: stoff(0xb9b4ac, { art: 'metall', rau: 0.42 }), stahlDunkel: stoff(0x8c8780, { art: 'metall', rau: 0.6 }), eisen: stoff(0x2f2b2a, { art: 'metall', rau: 0.6 }),
  rose: stoff(0xdb8b8b), roseHell: stoff(0xf3b9b4), roseDunkel: stoff(0xc2656f), creme: stoff(0xfff4e2), geschenk: stoff(0x7f9455), blatt: stoff(0x617343, { muster: M.laub }), blattHell: stoff(0x7f9455, { muster: M.laub }), blattDunkel: stoff(0x4a5c36, { muster: M.laub }),
  rasen: stoff(0x71854a, { muster: M.gras }), rasen2: stoff(0x6a7e45, { muster: M.gras }), rasenFern: stoff(0x71854a, { grob: true, muster: M.gras }), ufer: stoff(0xc8b88c, { grob: true }), kante: stoff(0x7a4628, { muster: M.holzX }), kanteZ: stoff(0x7a4628, { muster: M.holzZ }),
  kisteWeiss: stoff(0xf4eee0, { art: 'glanz' }), kisteGruen: stoff(0x6c8455, { art: 'glanz' }), kisteInnen: stoff(0xe3e9e6),
  tuch: stoff(0xfffaf0), husse: stoff(0xfff6ea), schleife: stoff(0xe7a2a6), porzellan: stoff(0xfdf8ee, { art: 'glanz' }), glas: stoff(0xf4f1ea, { art: 'glanz' }), sekt: stoff(0xf3cf6a, { art: 'glanz', leucht: 0.25 }),
  lampion: stoff(0xffe7b0, { leucht: 1.9 }), licht: stoff(0xffe2a0, { leucht: 2.6 }), flamme: stoff(0xffc04a, { leucht: 4 }), kerze: stoff(0xfff3dc),
  holz: stoff(0x8a5a34, { muster: M.holzX }), holzZ: stoff(0x8a5a34, { muster: M.holzZ }), holzHell: stoff(0xc79a62, { muster: M.holzX }), zaun: stoff(0x9a6a40, { muster: M.holzX }), stamm: stoff(0x5c4030), krone: stoff(0x566f3c, { muster: M.laub }), kroneHell: stoff(0x6f8748, { muster: M.laub }),
  kabel: stoff(0x1f1c1c), gelb: stoff(0xf2c23a, { art: 'glanz' }), schwarz: stoff(0x1d1a1c, { art: 'glanz' }), gummi: stoff(0x242224),
  lachs: stoff(0xf0937a), kaese: stoff(0xf2cf5a), beere: stoff(0xb3263a, { art: 'glanz' }), teig: stoff(0xe2bd7c), rahm: stoff(0xfffbf0),
  teppich: stoff(0xdb8b8b, { muster: M.teppich }), teppichRand: stoff(0xfff0dc, { muster: M.teppich }), matte: stoff(0xf4efe2), tafel: stoff(0x27312c), kreide: stoff(0xf4efe0),
  harasse: stoff(0xd9737a, { art: 'glanz' }), harasseGruen: stoff(0x6f8a56, { art: 'glanz' }), flasche: stoff(0x3d5a3a, { art: 'glanz' }), hortensie: stoff(0xb59ad0, { muster: M.bluete }), hortensieRosa: stoff(0xe2a6c2, { muster: M.bluete }),
  wagen: stoff(0xf3ead8, { art: 'glanz' }), wagenRose: stoff(0xdb8b8b, { art: 'glanz' }), scheibe: stoff(0x5a5a7a, { art: 'glanz' }),
};
const PARKETT = [0.93, 0.97, 1.0, 1.05, 0.95, 1.02].map((k) => [heller(stoff(0xb37246, { muster: M.holzX }), k), heller(stoff(0xb37246, { muster: M.holzZ }), k)]);

// ---------- Bauteile ----------
const flach = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Rasen in gemähten Bahnen (70 cm breit, überall im selben Raster) */
function rasen(b, x0, z0, x1, z1, y = 0) { const t = 0.7; for (let i = Math.floor(x0 / t); i * t < x1; i++) { const a = Math.max(x0, i * t), c = Math.min(x1, (i + 1) * t); if (c - a > 0.001) flach(b, a, z0, c, z1, i & 1 ? A.rasen2 : A.rasen, y); } }
/** Wandfläche über der Strecke a–c am Boden ([x, z]), von y0 bis y1. hinter: ein Punkt hinter der Wand */
function wand(b, a, c, y0, y1, hinter, s = A.zelt) { if (y1 - y0 > 0.002) b.mit(s).weg([[a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]], hinter); }
/** Dünnes Tuch, von beiden Seiten zu sehen */
const tuch = (b, p) => { b.flaeche(p); b.flaeche(p.slice().reverse()); };
/** Parkett aus Tafeln zu je drei Riemen, abwechselnd längs und quer */
function parkett(b, x0, z0, x1, z1, y = 0, tafel = 0.45) {
  const nx = Math.max(1, Math.round((x1 - x0) / tafel)), nz = Math.max(1, Math.round((z1 - z0) / tafel)), w = (x1 - x0) / nx, t = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 3; k++) {
    const quer = (i + j) & 1, s = PARKETT[(i * 7 + j * 13 + k * 5) % PARKETT.length][quer], a = x0 + i * w, c = z0 + j * t;
    if (quer) flach(b, a + (k * w) / 3, c, a + ((k + 1) * w) / 3, c + t, s, y); else flach(b, a, c + (k * t) / 3, a + w, c + ((k + 1) * t) / 3, s, y);
  }
}
/** Zeltstange aus Messing mit Fuss, Ringen und Knauf */
function stange(b, x, z, h = H) { b.bei(x, 0, z, () => { b.mit(A.messing).dreh([[0.085, 0], [0.085, 0.02], [0.05, 0.05], [0.04, 0.09], [0.04, h]], 8, { boden: true, deckel: true }); for (const y of [1.05, h - 0.14]) b.bei(0, y, 0, () => b.dose(0.054, 0.045, 10, 0.012)); b.bei(0, h + 0.045, 0, () => b.kugel(0.065, 1, 0)); }); }
/** Geraffte Zeltbahn mit einem Band in Rosa. Sie ist schlank (7 cm) und steht 8 cm vor der Wand: Wer daneben steht (27 cm von der Wand), schaut nicht hinein */
function raffung(b, x, z, h = H) { b.bei(x, 0, z, () => { b.mit(A.zeltFalte).rohr([[0, h - 0.02, 0], [0, h - 0.4, 0], [0, 1.3, 0], [0, 1.1, 0], [0, 0.45, 0], [0, 0.012, 0]], [0.07, 0.066, 0.048, 0.048, 0.06, 0.07], 9); b.mit(A.rose).bei(0, 1.16, 0, () => b.dose(0.058, 0.08, 10, 0.02)); }); }
/** Blätter entlang einer Linie, dazwischen Rosen. vorn: nach dieser Seite schauen die Rosen */
const ROSE = [0xdb8b8b, 0xf3b9b4, 0xc2656f, 0xfff4e2].map((f) => stoff(f, { muster: M.rose })), [R1, R2, , R4] = ROSE;      // Blüten: Auf ihnen wachsen im Spiel die Rosen (src/spiel/laub.js)
function girlande(b, p, { dicht = 0.13, r = 0.09, rosen = 3, samen = 1, vorn = [0, 0, 1] } = {}) {
  const rnd = zufall(samen * 17 + 3), ROSEN = ROSE, BLATT = [A.blatt, A.blattHell, A.blattDunkel]; let n = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], c = p[i], m = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / dicht));
    for (let k = 0; k < m; k++, n++) {
      const t = (k + 0.5) / m, q = [0, 1, 2].map((j) => a[j] + (c[j] - a[j]) * t + (rnd() - 0.5) * r * 0.7), nr = n;
      b.bei(q[0], q[1], q[2], () => {
        b.in(() => { b.drehY(rnd() * 6); b.drehZ(rnd() * 2); b.mass(1, 0.55, 0.9); b.mit(BLATT[nr % 3]).kugel(r, 0, 0.22, nr + 1); });
        if (rosen && nr % rosen === 0) b.bei(vorn[0] * r * 0.7, vorn[1] * r * 0.7, vorn[2] * r * 0.7, () => b.mit(ROSEN[Math.floor(nr / rosen) % 4]).kugel(r * 0.74, 1, 0.14, nr + 5));
      });
    }
  }
}
function lampion(b, r = 0.14) { b.mit(A.messing).bei(0, r * 0.84, 0, () => b.dose(r * 0.32, 0.03, 8, 0.006)); b.bei(0, -r * 0.9 - 0.02, 0, () => b.dose(r * 0.3, 0.025, 8, 0.006)); b.in(() => { b.mass(1, 0.9, 1); b.mit(A.lampion).kugel(r, 1, 0); }); }
/** Schnur von p nach q, die durchhängt, mit n Lampions daran. efeu: mit Blättern umwickelt */
function lichterkette(b, p, q, n, tief = 0.25, r = 0.13, efeu = false) {
  const pts = Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i / (n * 2); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * tief, p[2] + (q[2] - p[2]) * t]; });
  b.mit(A.kabel).rohr(pts, 0.008, 4, false); for (let i = 1; i < pts.length; i += 2) b.bei(pts[i][0], pts[i][1] - r - 0.03, pts[i][2], () => lampion(b, i % 4 === 1 ? r : r * 0.8));
  if (efeu) girlande(b, pts, { dicht: 0.17, r: 0.065, rosen: 0, samen: n });
}
/** Sektglas mit Innenseite, halb voll */
function sektglas(b) { b.mit(A.glas).dreh([[0.03, 0], [0.03, 0.004], [0.005, 0.01], [0.005, 0.075]], 8, { boden: true }); b.mit(A.sekt).dreh([[0.005, 0.075], [0.026, 0.11], [0.027, 0.165]], 8, { deckel: true }); b.mit(A.glas).dreh([[0.027, 0.165], [0.025, 0.2], [0.0225, 0.2], [0.0245, 0.165]], 8); }
function teller(b, r = 0.105) { b.mit(A.porzellan).dreh([[0, 0], [r * 0.55, 0], [r, 0.016], [r * 0.97, 0.021], [r * 0.6, 0.006], [0, 0.006]], 12); }
/** Laterne mit Kerze: steht auf y = 0 */
function laterne(b, g = 1) { b.in(() => { b.mass(g); b.mit(A.messing).kasten(-0.07, 0, -0.07, 0.07, 0.02, 0.07, 0.005); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.kasten(x * 0.062 - 0.008, 0.02, z * 0.062 - 0.008, x * 0.062 + 0.008, 0.2, z * 0.062 + 0.008, 0.002); b.dreh([[0.1, 0.2], [0.03, 0.27], [0.03, 0.285]], 4, { boden: true, deckel: true, start: Math.PI / 4 }); b.rohr([[0, 0.285, 0], [0, 0.32, 0.03], [0, 0.35, 0], [0, 0.32, -0.03], [0, 0.285, 0]], 0.006, 4, false); b.mit(A.kerze).bei(0, 0.02, 0, () => b.dose(0.028, 0.08, 7, 0.004)); b.mit(A.flamme).bei(0, 0.135, 0, () => b.dreh([[0, -0.03], [0.016, 0], [0.01, 0.025], [0, 0.05]], 6)); }); }
/** Kabel am Boden von a nach c ([x, z]) mit einer gelb-schwarzen Kabelbrücke: 2,4 cm hoch */
function kabelbruecke(b, a, c, ueber = 0.25) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 0.27)), t = l / n;
  b.bei(a[0], 0, a[1], () => { b.drehY(Math.atan2(c[0] - a[0], c[1] - a[1])); b.mit(A.kabel).rohr([[0, 0.011, -ueber], [0, 0.011, l + ueber]], 0.011, 5); for (let i = 0; i < n; i++) b.mit(i & 1 ? A.schwarz : A.gelb).kasten(-0.075, 0, i * t + 0.004, 0.075, 0.024, (i + 1) * t - 0.004, 0.009); });
}
/** Stuhl mit weisser Husse und rosa Schleife. Er schaut nach +z, die Lehne sitzt auf dem Sitz auf */
function stuhl(b) {
  b.mit(A.husse).kasten(-0.2, 0, -0.22, 0.2, 0.46, 0.2, 0.03); b.kasten(-0.2, 0.44, -0.22, 0.2, 0.95, -0.14, 0.03);
  b.mit(A.schleife).kasten(-0.208, 0.62, -0.228, 0.208, 0.7, -0.132, 0.008);
  b.bei(0, 0.66, -0.245, () => { for (const s of [-1, 1]) { b.in(() => { b.schieb(s * 0.075, 0.01, 0); b.drehZ(s * 0.45); b.mass(1, 0.55, 0.42); b.kugel(0.075, 0, 0); }); b.in(() => { b.drehZ(s * 0.22); b.kasten(-0.025, -0.24, -0.012, 0.025, -0.01, 0.012, 0.004); }); } b.kugel(0.03, 0, 0); });
}
/** Runder Tisch mit weissem Tuch bis zum Boden, vier Gedecken, Rosen und Laterne; darum vier Stühle */
function festtisch(b, nr) {
  const n = 18, p = (i, r, y, w) => { const a = (i / n) * Math.PI * 2, q = r * (1 + (i % 2 ? w : -w)); return [Math.cos(a) * q, y, -Math.sin(a) * q]; }, ringe = [[0.57, 0.012, 0.05], [0.545, 0.3, 0.035], [0.512, 0.715, 0.008], [0.5, THEKE, 0]];
  b.mit(A.tuch); for (let j = 1; j < ringe.length; j++) for (let i = 0; i < n; i++) { const [r0, y0, w0] = ringe[j - 1], [r1, y1, w1] = ringe[j]; b.flaeche([p(i, r0, y0, w0), p(i + 1, r0, y0, w0), p(i + 1, r1, y1, w1)]); b.flaeche([p(i, r0, y0, w0), p(i + 1, r1, y1, w1), p(i, r1, y1, w1)]); }
  b.flaeche(Array.from({ length: n }, (_, i) => p(i, 0.5, THEKE, 0)));
  for (let k = 0; k < 4; k++) b.in(() => {
    b.drehY(Math.PI / 4 + k * P2); b.bei(0, 0, -0.6, () => stuhl(b));
    b.bei(0, THEKE, -0.33, () => { teller(b); b.mit(A.rose).bei(0, 0.012, 0, () => b.kasten(-0.03, 0, -0.045, 0.03, 0.022, 0.045, 0.008)); });
    b.bei(0.14, THEKE, -0.24, () => sektglas(b));
  });
  b.bei(0, THEKE, 0, () => { b.mit(A.gold).dreh([[0.04, 0], [0.05, 0.03], [0.03, 0.08], [0.045, 0.13], [0.035, 0.13], [0.024, 0.08], [0, 0.08]], 10, { boden: true }); const r = zufall(nr * 7 + 1); for (let i = 0; i < 6; i++) b.bei(Math.cos(i * 1.05) * 0.045, 0.165 + r() * 0.03, Math.sin(i * 1.05) * 0.045, () => b.mit([R1, R2, R4][i % 3]).kugel(0.04, 1, 0.14, i + nr)); for (let i = 0; i < 4; i++) b.bei(Math.cos(i * 1.6 + 0.5) * 0.075, 0.135, Math.sin(i * 1.6 + 0.5) * 0.075, () => { b.mass(1, 0.5, 1); b.mit(A.blatt).kugel(0.04, 0, 0.2, i); }); });
  b.bei(0.17, THEKE, 0.1, () => laterne(b, 0.6));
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
    for (const z of [UFER_Z-3.1,UFER_Z-1.4]) b.bei(s*0.7,0.32,z,()=>laterne(b,0.83));
    // Kleine Blumengruppen an der Wasserkante und Girlanden entlang dem Zaun.
    for (let j=0;j<6;j++) {
      const x = s * (1.64 + j*1.29), z = G.z0-0.89;
      b.mit(A.blattDunkel).rohr([[x-0.65,0.77,z],[x-0.32,0.54,z],[x,0.48,z],[x+0.32,0.54,z],[x+0.65,0.77,z]],0.038,5,false);
      for (let i=-2;i<=2;i++) b.mit(i%2 ? R1 : R4).bei(x+i*0.234,0.48+i*i*0.041,z+0.03,()=>b.kugel(0.061,0,0));
      for (let i=0;i<6;i++) {
        const u = x+r()*0.94-0.47, v = UFER_Z+0.4+r()*0.52, h = 0.18+r()*0.43;
        b.mit(A.blatt).rohr([[u,0,v],[u+0.06,h,v]],[0.05,0.014],4,false);
        b.mit(i%2 ? R2 : R4).bei(u+0.06,h,v,()=>b.kugel(0.087,0,0.08));
      }
    }
  }
}

function ferne(b) {
  abendsee(b);
  // Rasen: nah beim Zelt fein und in gemähten Bahnen (dort fällt Licht aus den Zelten darauf), weiter weg grob. Er liegt einen Hauch tiefer als die Böden der Zelte
  const y = -0.012, N = [-9.6, UFER_Z + 0.4, 10.5, 11], r = zufall(11), n = 72, dw = (2 * Math.PI) / n, O = MITTE[0] + WEIT, U = MITTE[1] + WEIT;
  rasen(b, N[0], N[1], N[2], N[3], y);
  for (const [x0, z0, x1, z1] of [[UFER_X + 0.5, N[1], N[0], N[3]], [N[2], UFER_Z + 0.4, O, N[3]], [UFER_X + 0.5, N[3], O, U]]) flach(b, x0, z0, x1, z1, A.rasenFern, y);
  b.mit(A.ufer).flaeche([[UFER_X, y - 0.02, U], [UFER_X + 0.5, y, U], [UFER_X + 0.5, y, UFER_Z + 0.4], [UFER_X, y - 0.02, UFER_Z]]); b.flaeche([[UFER_X, y - 0.02, UFER_Z], [UFER_X + 0.5, y, UFER_Z + 0.4], [O, y, UFER_Z + 0.4], [O, y - 0.02, UFER_Z]]);
  // See: Ringe um die Zelte, nach aussen immer heller. Wo Land ist, liegt der Rasen darüber
  { let r0 = 7, t = 0.7; while (r0 < WEIT) { const r1 = Math.min(WEIT, r0 + t); for (let i = 0; i < n; i++) b.mit(fern(seefarbe((r0 + r1) / 2, (i + 0.5) * dw), M.wasser)).flaeche([rund(i * dw, r0, SEE_Y), rund((i + 1) * dw, r0, SEE_Y), rund((i + 1) * dw, r1, SEE_Y), rund(i * dw, r1, SEE_Y)]); r0 = r1; t *= 1.1; } }
  // Das Gold der Abendsonne auf dem Wasser: kurze, schmale Glanzlichter, die nach hinten dichter und breiter werden
  for (let z = -9.6; z > MITTE[1] - WEIT + 1.5; z -= 0.3 + r() * 0.7) { const d = -z, w = (0.2 + r() * 0.7) * (1 + d / 14), x = SONNE[0] * d + (r() - 0.5) * (1.4 + d * 0.1), t = 0.06 + d * 0.006; flach(b, x - w, z - t, x + w, z, fern(mix(seefarbe(Math.hypot(x - MITTE[0], z - MITTE[1]), 0), 0xffe2ad, 0.3 + r() * 0.4)), SEE_Y + 0.004); }
  // Himmel: ein runder Vorhang aus Bändern. Über dem See, wo die Sonne unterging, glüht er golden und rosa; ringsum ist er schon violett
  { const hoch = [-2, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.5, 11, 12.5, 14, 16, 18, 20, 22.5, 25, 28, 31, 34, 37, 40], h = (g) => Math.tan((g * Math.PI) / 180) * WEIT, n = 120, dw = (2 * Math.PI) / n;      // jede Fläche hat genau eine Farbe: Erst viele kleine Schritte geben einen Verlauf
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < hoch.length; j++) { const g = (hoch[j] + hoch[j + 1]) / 2; b.mit(fern(mix(verlauf(DUNST, g), verlauf(GLUT, g), glut((i + 0.5) * dw)))).flaeche([rund(i * dw, WEIT, h(hoch[j])), rund((i + 1) * dw, WEIT, h(hoch[j])), rund((i + 1) * dw, WEIT, h(hoch[j + 1])), rund(i * dw, WEIT, h(hoch[j + 1]))]); } }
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
  { const z = G.z0 - 0.95; for (const [x0, x1] of [[-9.1, -0.95], [0.95, 9.9]]) { const n = Math.round((x1 - x0) / 1.3), t = (x1 - x0) / n; for (let i = 0; i <= n; i++) b.mit(A.zaun).kasten(x0 + i * t - 0.045, -0.02, z - 0.045, x0 + i * t + 0.045, 0.85, z + 0.045, 0.012); for (const h of [0.34, 0.68]) b.mit(A.zaun).kasten(x0, h, z - 0.022, x1, h + 0.085, z + 0.022, 0.008); } for (const x of [-0.95, 0.95]) b.bei(x, 0.85, z, () => laterne(b, 1.15)); }
  // Steg in den See
  b.mit(A.holzZ).kasten(-0.7, -0.03, UFER_Z - 3.2, 0.7, 0.05, UFER_Z + 0.5, 0.01); for (const [x, z] of [[-0.7, UFER_Z - 3.1], [0.7, UFER_Z - 3.1], [-0.7, UFER_Z - 1.4], [0.7, UFER_Z - 1.4]]) b.mit(A.holz).kasten(x - 0.06, -0.6, z - 0.06, x + 0.06, 0.32, z + 0.06, 0.012);
  // Bäume und Hortensien
  for (const [x, z, h, n] of [[-7.6, -5.6, 4.2, 3], [7.3, -5.8, 4.6, 5], [-8.6, 2.2, 3.8, 8], [9.4, 1.2, 4.4, 12], [9.0, 7.4, 4.0, 17], [-8.8, 9.6, 4.3, 21]]) baum(b, x, z, h, n);
  for (const [x, z, g, n] of [[-4.6, -4.75, 1, 2], [-6.2, -4.85, 0.8, 4], [4.8, -4.8, 1.05, 6], [6.4, -4.7, 0.8, 9], [-5.4, 7.4, 1.1, 13], [-5.9, 8.6, 0.85, 15], [-6.5, -1.2, 0.9, 19], [6.6, 0.6, 0.9, 23]]) hortensie(b, x, z, g, n);
}

// ============================================================ das Küchenzelt ============================================================
export function kueche(b) {
  b.bei(-DX, 0, -DZ, () => { ferne(b); festzeltAussen(b); });
  parkett(b, K.x0, K.z0, K.x1, VORN); kWaende(b); kTuer(b); kFenster(b); herdzeile(b); kuehlkisten(b); b.bei(S.blech.x, 0, S.blech.z, () => blechwagen(b)); theke(b); lieferwagen(b);
  { const [a, c] = [FE.schwellen[0].a, FE.schwellen[0].b]; kabelbruecke(b, a, c, 0); b.mit(A.kabel).rohr([[a[0], 0.011, a[1]], [a[0] - 0.12, 0.011, a[1] - 0.16], [a[0] - 0.2, 0.011, a[1] - 0.5]], 0.011, 5); b.rohr([[c[0], 0.011, c[1]], [c[0] + 0.16, 0.011, c[1] + 0.1], [c[0] + 0.5, 0.011, c[1] + 0.16]], 0.011, 5); }      // es verschwindet unter dem Herd und unter der Theke
  nurIch(b, 2, kDecke); nurIch(b, 1, kOben); nurIch(b, 1, kVorderwand);
}
function kWaende(b) {
  const t0 = K.tuer - K.tuerBreite / 2, t1 = K.tuer + K.tuerBreite / 2, o = H + 0.04, v = VORN, hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [K.x1 + 9, 1, 0];
  wand(b, [K.x0, K.z0], [t0, K.z0], 0, o, hz); wand(b, [t1, K.z0], [K.x1, K.z0], 0, o, hz); wand(b, [t0, K.z0], [t1, K.z0], TH, o, hz);
  wand(b, [K.x0, K.z0], [K.x0, F0], 0, o, hl); wand(b, [K.x0, F0], [K.x0, F1], 0, FY0, hl); wand(b, [K.x0, F0], [K.x0, F1], FY1, o, hl); wand(b, [K.x0, F1], [K.x0, v], 0, o, hl);
  wand(b, [K.x1, K.z0], [K.x1, v], 0, o, hr);
  // Traufe: ein Messingrohr rundum. Die Zeltbahn geht dahinter bis ganz hinauf
  b.mit(A.messing).kasten(K.x0, H - 0.045, K.z0, K.x1, H + 0.035, K.z0 + 0.05, 0.014); for (const [a, c] of [[K.x0, K.x0 + 0.05], [K.x1 - 0.05, K.x1]]) b.kasten(a, H - 0.045, K.z0 + 0.05, c, H + 0.035, v, 0.014);
  for (const [x, z] of [[K.x0 + 0.075, K.z0 + 0.075], [K.x1 - 0.075, K.z0 + 0.075], [K.x0 + 0.075, F0 - 0.14], [K.x0 + 0.075, F1 + 0.14], [K.x1 - 0.075, 2.78]]) stange(b, x, z, H - 0.05);
  raffung(b, -0.9, K.z0 + 0.08, H - 0.05); raffung(b, K.x1 - 0.19, K.z0 + 0.08, H - 0.05); raffung(b, K.x1 - 0.08, K.z0 + 0.19, H - 0.05);
}
/** Rahmen der Schwingtür ins Festzelt, darüber die Rosengirlande; dahinter ein Stück Festzelt */
function kTuer(b) {
  const t0 = K.tuer - K.tuerBreite / 2, t1 = K.tuer + K.tuerBreite / 2, z = K.z0;
  b.mit(A.gold).kasten(t0 - 0.11, 0, z - 0.06, t0, TH + 0.02, z + 0.07, 0.015); b.kasten(t1, 0, z - 0.06, t1 + 0.11, TH + 0.02, z + 0.07, 0.015); b.kasten(t0 - 0.11, TH, z - 0.06, t1 + 0.11, TH + 0.12, z + 0.07, 0.018);
  girlande(b, Array.from({ length: 9 }, (_, i) => [t0 - 0.12 + ((t1 - t0 + 0.24) * i) / 8, TH + 0.21 + Math.sin((i / 8) * Math.PI) * 0.12, z + 0.075]), { dicht: 0.12, r: 0.07, rosen: 3, samen: 4 });
  b.mit(A.messing).kasten(t0, -0.008, z - 0.02, t1, 0.01, z + 0.05, 0.004);
}
/** Die aufgerollte Zeltbahn links: eine Brüstung aus Stoff, darauf ein Holm, oben die Rolle mit zwei Bändern */
function kFenster(b) {
  const x = K.x0;
  b.mit(A.holz).kasten(x - 0.03, FY0 - 0.03, F0 - 0.02, x + 0.07, FY0 + 0.03, F1 + 0.02, 0.012);
  b.mit(A.zeltFalte).rohr([[x + 0.07, FY1 + 0.06, F0 - 0.06], [x + 0.07, FY1 + 0.06, F1 + 0.06]], 0.066, 9);
  for (const z of [F0 + 0.5, F1 - 0.5]) b.mit(A.rose).kasten(x + 0.001, FY1 - 0.012, z - 0.025, x + 0.141, FY1 + 0.132, z + 0.025, 0.006);
  for (const z of [F0, F1]) b.mit(A.holz).kasten(x - 0.03, FY0, z - 0.03, x + 0.05, FY1, z + 0.03, 0.01);
  // Haken für Löscher und Mopp an der Brüstung
  b.mit(A.messing).kasten(x + 0.004, 0.84, S.loescher.z - 0.1, x + 0.05, 0.88, S.loescher.z + 0.1, 0.008); b.kasten(x + 0.004, 0.84, S.mopp.z - 0.1, x + 0.05, 0.88, S.mopp.z + 0.1, 0.008);
}
/** Hinten in der Mitte: Gasherd, Spülbecken, ein Tisch mit der Kaffeemaschine; darüber die Haube auf zwei Stützen */
function herdzeile(b) {
  const z0 = K.z0 + 0.004, z1 = -2.35, sp = S.spuele, bx0 = sp.x - 0.3, bx1 = sp.x + 0.3, bz0 = sp.z - 0.2, bz1 = sp.z + 0.2, by = 0.53, h0 = -0.5, h1 = 0.17, e = 1.5;
  // Herd
  b.mit(A.stahlDunkel).kasten(h0, 0.08, z0, h1, 0.7, z1, 0.008); b.mit(A.stahl).kasten(h0, 0.7, z0, h1, THEKE, z1 + 0.01, 0.008); for (const x of [h0 + 0.05, h1 - 0.05]) for (const z of [z0 + 0.06, z1 - 0.06]) b.mit(A.eisen).kasten(x - 0.025, 0, z - 0.025, x + 0.025, 0.08, z + 0.025, 0.004);
  b.mit(A.eisen).kasten(h0 + 0.07, 0.16, z1, h1 - 0.07, 0.5, z1 + 0.012, 0.006); b.mit(A.schwarz).kasten(h0 + 0.13, 0.24, z1 + 0.012, h1 - 0.13, 0.44, z1 + 0.018, 0.003); b.mit(A.stahl).rohr([[h0 + 0.1, 0.54, z1 + 0.035], [h1 - 0.1, 0.54, z1 + 0.035]], 0.011, 5);
  for (let i = 0; i < 4; i++) b.bei(h0 + 0.12 + i * 0.145, 0.63, z1 + 0.012, () => { b.drehX(P2); b.mit(A.messing).dose(0.026, 0.02, 8, 0.005); });
  for (const [x, z] of [[h0 + 0.18, z0 + 0.2], [h1 - 0.18, z0 + 0.2], [h0 + 0.18, z1 - 0.2], [h1 - 0.18, z1 - 0.2]]) b.bei(x, THEKE, z, () => { b.mit(A.eisen).dose(0.1, 0.012, 10, 0.004); for (let i = 0; i < 4; i++) b.in(() => { b.drehY(i * P2 + 0.4); b.kasten(0.02, 0.012, -0.008, 0.11, 0.022, 0.008, 0.002); }); });
  b.bei(h0 + 0.18, THEKE + 0.022, z0 + 0.2, () => { b.mit(A.stahl).dreh([[0.1, 0], [0.11, 0.01], [0.11, 0.15], [0.118, 0.156], [0.1, 0.156], [0.1, 0.014], [0, 0.014]], 12, { boden: true }); b.mit(stoff(0xd9c7a0)).dreh([[0.1, 0.11], [0, 0.11]], 12); for (const s of [-1, 1]) b.mit(A.stahl).rohr([[s * 0.11, 0.13, 0.03], [s * 0.15, 0.135, 0.025], [s * 0.15, 0.135, -0.025], [s * 0.11, 0.13, -0.03]], 0.008, 4); });
  b.bei(h1 - 0.18, THEKE + 0.022, z1 - 0.2, () => { b.mit(A.eisen).dreh([[0.085, 0], [0.11, 0.035], [0.102, 0.035], [0.08, 0.008], [0, 0.008]], 12, { boden: true }); b.rohr([[0.1, 0.03, 0], [0.26, 0.05, 0.04]], 0.011, 5); });
  // Spülbecken: Platte mit Ausschnitt, innen hohl
  b.mit(A.stahlDunkel).kasten(h1, 0.08, z0, bx0, 0.7, z1, 0.006); b.kasten(bx1, 0.08, z0, e, 0.7, z1, 0.006); b.kasten(bx0, 0.08, z0, bx1, by, z1, 0.004);
  b.mit(A.stahl).kasten(h1, 0.7, z0, bx0, THEKE, z1 + 0.01, 0.006); b.kasten(bx1, 0.7, z0, e, THEKE, z1 + 0.01, 0.006); b.kasten(bx0, by, z0, bx1, THEKE, bz0, 0.004); b.kasten(bx0, by, bz1, bx1, THEKE, z1 + 0.01, 0.004);
  { const u = 0.003, a = bx0 - u, c = bx1 + u, d = bz0 - u, f = bz1 + u; b.mit(A.stahl); for (const [p, q] of [[[a, d], [c, d]], [[c, d], [c, f]], [[c, f], [a, f]], [[a, f], [a, d]]]) b.weg([[p[0], by, p[1]], [q[0], by, q[1]], [q[0], THEKE - 0.002, q[1]], [p[0], THEKE - 0.002, p[1]]], [p[0] + q[0] - sp.x, by, p[1] + q[1] - sp.z]); }
  b.mit(A.stahl).rohr([[sp.x + 0.18, THEKE, bz0 - 0.08], [sp.x + 0.18, 1.0, bz0 - 0.08], [sp.x + 0.18, 1.05, bz0 + 0.02], [sp.x + 0.18, 0.98, bz0 + 0.1]], 0.016, 6);
  for (const x of [e - 0.05, h1 + 0.06]) b.mit(A.eisen).kasten(x - 0.025, 0, z1 - 0.09, x + 0.025, 0.08, z1 - 0.04, 0.004);
  // Kaffeemaschine und Tassen auf dem Tisch daneben
  b.bei(1.2, THEKE, z0 + 0.3, () => { b.mit(A.stahl).kasten(-0.15, 0, -0.16, 0.15, 0.05, 0.14, 0.01); b.kasten(-0.15, 0.05, -0.16, 0.15, 0.36, -0.04, 0.012); b.kasten(-0.15, 0.3, -0.04, 0.15, 0.36, 0.12, 0.012); b.mit(A.schwarz).bei(0, 0.05, 0.05, () => b.dreh([[0.07, 0], [0.085, 0.06], [0.07, 0.15], [0.06, 0.15], [0.074, 0.06], [0, 0.012]], 10, { boden: true })); });
  for (const [x, z] of [[0.98, z1 - 0.14], [1.38, z1 - 0.16]]) b.bei(x, THEKE, z, () => { b.mit(A.porzellan).dreh([[0.032, 0], [0.04, 0.01], [0.04, 0.085], [0.034, 0.085], [0.034, 0.012], [0, 0.012]], 9, { boden: true }); b.rohr([[0.04, 0.065, 0], [0.066, 0.058, 0], [0.066, 0.03, 0], [0.04, 0.022, 0]], 0.006, 4, false); });
  // Haube: steht auf zwei Stützen hinter der Zeile, der Kamin geht bis zur Traufe
  for (const x of [h0 + 0.03, e - 0.03]) b.mit(A.stahl).kasten(x - 0.02, THEKE, z0, x + 0.02, 1.74, z0 + 0.04, 0.004);
  b.in(() => { b.drehY(P2); b.mit(A.stahl).prisma([[-z0, 1.72], [-z0, 2.12], [2.86, 2.12], [2.42, 1.84], [2.42, 1.72]], h0 - 0.02, e + 0.02, 0.012); });      // gedreht: x des Umrisses ist −z
  b.mit(A.stahl).kasten(0.28, 2.12, z0, 0.72, H - 0.05, -2.8, 0.01); b.mit(A.messing).kasten(h0 - 0.024, 1.75, -2.424, e + 0.024, 1.775, -2.412, 0.003);
  b.mit(A.eisen).kasten(h0 + 0.06, 1.712, z0 + 0.06, e - 0.06, 1.722, -2.5, 0.002); b.mit(A.licht).kasten(0.1, 1.7, z0 + 0.2, 0.5, 1.714, z0 + 0.3, 0.003);
}
/** Kühlkiste: aussen 84 × 72 cm, 60 hoch, innen hohl (74 × 62 cm licht, Boden auf 20 cm). Der Deckel lehnt offen an der Zeltwand */
function kuehlkiste(b, s) {
  for (const [x, z] of [[-0.36, -0.3], [0.36, -0.3], [0.36, 0.3], [-0.36, 0.3]]) b.mit(A.eisen).kasten(x - 0.04, 0, z - 0.04, x + 0.04, 0.03, z + 0.04, 0.006);
  b.mit(s).kasten(-0.42, 0.03, -0.36, 0.42, 0.2, 0.36, 0.014); b.kasten(-0.42, 0.2, -0.36, -0.37, 0.6, 0.36, 0.012); b.kasten(0.37, 0.2, -0.36, 0.42, 0.6, 0.36, 0.012); b.kasten(-0.37, 0.2, -0.36, 0.37, 0.6, -0.31, 0.012); b.kasten(-0.37, 0.2, 0.31, 0.37, 0.6, 0.36, 0.012);
  flach(b, -0.37, -0.31, 0.37, 0.31, A.kisteInnen, 0.203);
  b.mit(A.messing); for (const x of [-0.42, 0.42]) { b.kasten(x - 0.008, 0.05, 0.3, x + 0.008, 0.6, 0.368, 0.004); b.rohr([[x + Math.sign(x) * 0.008, 0.42, -0.1], [x + Math.sign(x) * 0.04, 0.4, -0.08], [x + Math.sign(x) * 0.04, 0.4, 0.08], [x + Math.sign(x) * 0.008, 0.42, 0.1]], 0.01, 5); }
  for (const x of [-0.2, 0.2]) b.kasten(x - 0.035, 0.45, 0.36, x + 0.035, 0.57, 0.372, 0.004);
  b.bei(0, 0.6, -0.31, () => { b.drehX(-0.12); b.mit(s).kasten(-0.42, 0, -0.07, 0.42, 0.72, 0, 0.014); b.mit(A.kisteInnen).kasten(-0.37, 0.05, 0, 0.37, 0.67, 0.012, 0.006); });
}
function kuehlkisten(b) { [S.kiste1, S.kiste2, S.kiste3].forEach((q, i) => b.bei(q.x, 0, q.z, () => kuehlkiste(b, i === 1 ? A.kisteGruen : A.kisteWeiss))); }
/** Goldtablett (42 × 56 cm, lang in z), liegt auf y = 0; darauf sechs nackte Böden */
function goldtablett(b, boeden = true) {
  b.mit(A.gold).kasten(-0.21, 0, -0.28, 0.21, 0.01, 0.28, 0.004); b.kasten(-0.21, 0.01, -0.28, -0.198, 0.02, 0.28, 0.003); b.kasten(0.198, 0.01, -0.28, 0.21, 0.02, 0.28, 0.003); b.kasten(-0.198, 0.01, -0.28, 0.198, 0.02, -0.268, 0.003); b.kasten(-0.198, 0.01, 0.268, 0.198, 0.02, 0.28, 0.003);
  if (boeden) for (const x of [-0.09, 0.09]) for (const z of [-0.17, 0, 0.17]) b.bei(x, 0.01, z, () => b.mit(A.teig).dose(0.05, 0.014, 9, 0.004));
}
/** Blechwagen: Gestell auf Rollen, 1,7 m hoch, sechs Paar Schienen. Fest liegen nur Tabletts in den drei unteren (25, 50, 75 cm): Ab 1,05 m ist frei für das Tablett, das man nimmt */
function blechwagen(b) {
  const x0 = -0.37, x1 = 0.27, z = 0.31;
  for (const [x, zz] of [[x0, -z], [x1, -z], [x1, z], [x0, z]]) { b.mit(A.stahl).kasten(x - 0.016, 0.09, zz - 0.016, x + 0.016, 1.7, zz + 0.016, 0.004); b.bei(x, 0.045, zz, () => { b.drehZ(P2); b.mit(A.gummi).bei(0, -0.016, 0, () => b.dose(0.045, 0.032, 10, 0.008)); }); }
  for (const y of [0.1, 1.68]) { for (const zz of [-z, z]) b.mit(A.stahl).kasten(x0, y, zz - 0.014, x1, y + 0.028, zz + 0.014, 0.004); for (const x of [x0, x1]) b.kasten(x - 0.014, y, -z, x + 0.014, y + 0.028, z, 0.004); }
  for (const y of [0.25, 0.5, 0.75, 1.05, 1.3, 1.55]) { for (const s of [-1, 1]) b.mit(A.stahl).kasten(x0, y - 0.014, s * z - (s > 0 ? 0.03 : 0), x1, y, s * z + (s > 0 ? 0 : 0.03), 0.003); if (y < 1) b.bei(-0.05, y, 0, () => goldtablett(b, y > 0.3)); }
}
/** Die lange Stahltheke rechts: zwei Belegplätze mit Matte und drei Schalen, Rahm, Dessertteller, das Brett fürs Tortenmesser, ein Warmhalter */
function theke(b) {
  const x0 = 3.5, x1 = K.x1 - 0.004, z0 = -2.2, z1 = 2.5;
  b.mit(A.stahl).kasten(x0, 0.69, z0, x1, THEKE, z1, 0.008); b.mit(A.stahlDunkel).kasten(x0 + 0.04, 0.1, z0 + 0.03, x1, 0.69, z1 - 0.03, 0.006);
  for (let i = 0; i < 5; i++) { const a = z0 + 0.06 + i * 0.92; b.mit(A.stahl).kasten(x0 + 0.026, 0.15, a, x0 + 0.04, 0.65, a + 0.86, 0.004); b.rohr([[x0 + 0.026, 0.52, a + 0.3], [x0 - 0.004, 0.52, a + 0.32], [x0 - 0.004, 0.52, a + 0.54], [x0 + 0.026, 0.52, a + 0.56]], 0.008, 4); }
  for (const z of [z0 + 0.08, -0.6, 1.0, z1 - 0.08]) b.mit(A.eisen).kasten(x0 + 0.06, 0, z - 0.03, x0 + 0.12, 0.1, z + 0.03, 0.004);
  for (const q of [S.beleg1, S.beleg2]) {
    b.mit(A.matte).kasten(q.x - 0.23, THEKE, q.z - 0.31, q.x + 0.23, THEKE + 0.008, q.z + 0.31, 0.003);
    [[-0.2, A.lachs], [0, A.kaese], [0.2, A.beere]].forEach(([dz, s], i) => b.bei(4.27, THEKE, q.z + dz, () => { b.mit(A.porzellan).dreh([[0.045, 0], [0.078, 0.05], [0.082, 0.062], [0.072, 0.062], [0.042, 0.012], [0, 0.012]], 10, { boden: true }); b.mit(s); if (i === 1) for (let k = 0; k < 6; k++) b.bei(Math.cos(k * 1.1) * 0.03, 0.04 + (k % 2) * 0.014, Math.sin(k * 1.1) * 0.03, () => { b.drehY(k); b.kasten(-0.012, -0.012, -0.012, 0.012, 0.012, 0.012, 0.002); }); else if (i === 2) for (let k = 0; k < 9; k++) b.bei(Math.cos(k * 2.4) * 0.011 * Math.sqrt(k * 3), 0.046 + (k % 3) * 0.004, Math.sin(k * 2.4) * 0.011 * Math.sqrt(k * 3), () => b.kugel(0.014, 0, 0)); else b.bei(0, 0.035, 0, () => { b.mass(1, 0.35, 1); b.kugel(0.062, 1, 0.1, 5); }); }));
  }
  // Rahmschüssel mit Schwingbesen zwischen den Plätzen
  b.bei(3.98, THEKE, -0.58, () => { b.mit(A.stahl).dreh([[0.06, 0], [0.12, 0.075], [0.125, 0.09], [0.115, 0.09], [0.058, 0.012], [0, 0.012]], 12, { boden: true }); b.mit(A.rahm).bei(0, 0.055, 0, () => { b.mass(1, 0.32, 1); b.kugel(0.1, 1, 0.08, 2); }); b.mit(A.stahl).rohr([[0.02, 0.07, 0], [0.13, 0.2, 0.05]], 0.007, 4); });
  b.bei(4.18, THEKE, S.teller.z, () => { for (let i = 0; i < 9; i++) b.bei((i * 37 % 7 - 3) * 0.001, i * 0.012, (i * 23 % 5 - 2) * 0.001, () => teller(b, 0.1)); });
  b.mit(A.holzHell).kasten(S.messer.x - 0.2, THEKE, S.messer.z - 0.2, S.messer.x + 0.2, THEKE + 0.022, S.messer.z + 0.2, 0.006);
  // Warmhalter mit Haube auf Messingfüssen, am hinteren Ende
  b.bei(3.96, THEKE, -1.93, () => { for (const [x, z] of [[-0.16, -0.12], [0.16, -0.12], [0.16, 0.12], [-0.16, 0.12]]) b.mit(A.messing).rohr([[x, 0, z], [x * 0.9, 0.09, z * 0.9]], 0.01, 5); b.mit(A.stahl).kasten(-0.2, 0.09, -0.15, 0.2, 0.15, 0.15, 0.012); b.in(() => { b.schieb(0, 0.15, 0); b.mass(1, 0.62, 0.74); b.dreh([[0.2, 0], [0.185, 0.09], [0.12, 0.17], [0, 0.2]], 12); }); b.mit(A.messing).bei(0, 0.29, 0, () => b.kugel(0.022, 1, 0)); });
  // Servietten am vorderen Ende
  b.bei(3.95, THEKE, 2.33, () => { for (let i = 0; i < 5; i++) b.mit(i % 2 ? A.rose : A.creme).kasten(-0.09, i * 0.012, -0.09, 0.09, i * 0.012 + 0.012, 0.09, 0.003); });
}
/** Der Lieferwagen des Partyservice steht rechts neben dem Zelt am Hang */
function lieferwagen(b) {
  b.bei(7.3, 0, 0.4, () => { b.drehY(0.18); b.drehX(-0.05);
    b.mit(A.wagen).kasten(-0.95, 0.38, -2.2, 0.95, 2.15, 1.0, 0.06); b.kasten(-0.93, 0.38, 1.0, 0.93, 1.5, 2.25, 0.1); b.mit(A.wagenRose).kasten(-0.96, 0.9, -2.21, 0.96, 1.12, 1.01, 0.02);
    b.mit(A.scheibe).kasten(-0.8, 1.05, 2.2, 0.8, 1.46, 2.262, 0.02); for (const x of [-0.94, 0.94]) b.kasten(x - 0.012, 1.02, 1.1, x + 0.012, 1.44, 2.0, 0.008);
    for (const x of [-0.9, 0.9]) for (const z of [-1.4, 1.55]) b.bei(x, 0.36, z, () => { b.drehZ(P2); b.mit(A.gummi).bei(0, -0.1, 0, () => b.dose(0.36, 0.2, 14, 0.05)); });
    b.mit(A.eisen).kasten(-0.9, 0.3, 2.2, 0.9, 0.46, 2.32, 0.03);
  });
}
/** Vom Küchenzelt aus: das Festzelt dahinter. Man sieht sein Dach über die Rückwand hinweg, durch die Schwingtür ein Stück Parkett und den See */
function festzeltAussen(b) {
  const zm = (G.z0 + G.z1) / 2, kx0 = K.x0 + DX, kx1 = K.x1 + DX, o = H + 0.045;
  b.mit(A.dachAussen); for (const [za, ya, zb, yb] of [[G.z1, o, zm, FIRST_G], [zm, FIRST_G, G.z0, H]]) tuch(b, [[G.x0, ya, za], [G.x1, ya, za], [G.x1, yb, zb], [G.x0, yb, zb]]);
  for (const x of [G.x0, G.x1]) tuch(b, [[x, H, G.z0], [x, H, G.z1], [x, FIRST_G, zm]]);
  wand(b, [G.x0, G.z1], [kx0, G.z1], 0, o, [0, 1, G.z1 - 9], A.dachAussen); wand(b, [kx1, G.z1], [G.x1, G.z1], 0, o, [0, 1, G.z1 - 9], A.dachAussen); wand(b, [G.x0, G.z0], [G.x0, G.z1], 0, H, [G.x0 + 9, 1, 0], A.dachAussen); wand(b, [G.x1, G.z0], [G.x1, G.z1], 0, H, [G.x1 + 9, 1, 0], A.zelt); wand(b, [G.x1, G.z0], [G.x1, G.z1], 0, H, [G.x1 - 9, 1, 0], A.dachAussen);
  b.mit(A.messing).bei(0, FIRST_G, zm, () => { for (const x of [G.x0, G.x1]) b.bei(x, 0, 0, () => { b.dose(0.03, 0.3, 6, 0.005); b.bei(0, 0.34, 0, () => b.kugel(0.07, 1, 0)); }); });
  // Nähte der Bahnen auf dem Dach und ein Volant an der Traufe: Sonst steht hinter dem Küchenzelt nur eine helle Fläche
  { const n = 8, t = (G.x1 - G.x0) / n; for (let i = 1; i < n; i++) { const x = G.x0 + i * t; b.mit(A.naht).flaeche([[x - 0.03, o + 0.006, G.z1], [x + 0.03, o + 0.006, G.z1], [x + 0.03, FIRST_G + 0.006, zm], [x - 0.03, FIRST_G + 0.006, zm]]); } b.mit(A.naht).rohr([[G.x0, FIRST_G + 0.01, zm], [G.x1, FIRST_G + 0.01, zm]], 0.035, 6); }
  // Durch die Schwingtür: das Fest ohne die Gäste
  nurIch(b, 1, () => { sBoden(b, true); TISCHE.slice(0, 3).forEach(([x, z], i) => b.bei(x, 0, z, () => festtisch(b, i + 1))); for (const [x, z] of STANGEN) b.mit(A.messing).bei(x, 0, z, () => b.dreh([[0.04, 0], [0.04, dachG(z)]], 8)); rosenbogen(b); for (const x of HINTEN) stange(b, x, G.z0 + 0.075, H - 0.05); });
}
// ---------- Nur in der Ich-Sicht ----------
function kDecke(b) { const zm = (K.z0 + VK) / 2; b.mit(A.dach); b.weg([[K.x0, H, K.z0], [K.x1, H, K.z0], [K.x1, FIRST_K, zm], [K.x0, FIRST_K, zm]], [0, 99, zm]); b.weg([[K.x0, FIRST_K, zm], [K.x1, FIRST_K, zm], [K.x1, H, VK], [K.x0, H, VK]], [0, 99, zm]); }
function kOben(b) {
  const zm = (K.z0 + VK) / 2;
  for (const x of [K.x0, K.x1]) b.mit(A.zelt).weg([[x, H + 0.04, K.z0], [x, H + 0.04, VK], [x, FIRST_K, zm]], [x * 9, 1, 0]);
  b.mit(A.messing).rohr([[K.x0, FIRST_K - 0.04, zm], [K.x1, FIRST_K - 0.04, zm]], 0.03, 6);
  // Lampions: Die untersten hängen auf 2,35 m. Wer getragen wird, schaut von 2 m aus und kommt nicht hinein
  lichterkette(b, [K.x0 + 0.02, 2.96, -1.3], [K.x1 - 0.02, 2.96, -1.3], 7, 0.2, 0.13, true);
  lichterkette(b, [K.x0 + 0.02, 2.98, 1.6], [K.x1 - 0.02, 2.98, 1.6], 6, 0.22, 0.13, true);
}
/** Die Zeltwand im Rücken der Kamera: Harassen, der Ablauf des Abends auf einer Tafel, zwei Stangen */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z ins Zelt
    b.mit(A.zelt).flaeche([[-K.x1, 0, 0], [-K.x0, 0, 0], [-K.x0, H + 0.04, 0], [-K.x1, H + 0.04, 0]]); b.mit(A.messing).kasten(-K.x1, H - 0.045, 0, -K.x0, H + 0.035, 0.05, 0.014);
    for (const x of [-K.x1 + 0.075, -K.x0 - 0.075]) stange(b, x, 0.075, H - 0.05); raffung(b, -K.x1 + 0.19, 0.08, H - 0.05); raffung(b, -K.x0 - 0.19, 0.08, H - 0.05);
    // Tafel auf einer Staffelei: der Ablauf
    b.bei(0.4, 0, 0.16, () => { b.drehX(-0.09); for (const x of [-0.42, 0.42]) b.mit(A.holz).kasten(x - 0.025, 0, -0.02, x + 0.025, 1.75, 0.02, 0.006); b.mit(A.holz).kasten(-0.5, 0.62, 0.02, 0.5, 0.66, 0.09, 0.006); b.mit(A.holzHell).kasten(-0.5, 0.66, 0.02, 0.5, 1.66, 0.05, 0.008); b.mit(A.tafel).kasten(-0.45, 0.71, 0.05, 0.45, 1.61, 0.056, 0); b.mit(A.kreide); [['ABLAUF', 0.11, 1.44], ['1 APERO', 0.085, 1.24], ['2 REDE', 0.085, 1.07], ['3 TORTE', 0.085, 0.9]].forEach(([t, g, y]) => b.bei(0, y, 0.056, () => schrift(b, t, g, 0.003, 0.07, false))); b.mit(A.rose).bei(0.3, 0.8, 0.056, () => b.kasten(-0.05, -0.012, 0, 0.05, 0.012, 0.004, 0)); });
    // Harassen mit Flaschen
    for (const [x, n, s] of [[-2.6, 3, A.harasse], [-2.1, 2, A.harasseGruen], [2.7, 2, A.harasse]]) for (let i = 0; i < n; i++) b.bei(x, i * 0.3, 0.24, () => { b.mit(s).kasten(-0.21, 0, -0.16, 0.21, 0.29, 0.16, 0.012); if (i === n - 1) for (let k = 0; k < 6; k++) b.bei(-0.13 + (k % 3) * 0.13, 0.29, -0.07 + Math.floor(k / 3) * 0.14, () => b.mit(A.flasche).dreh([[0.034, -0.02], [0.034, 0.02], [0.013, 0.06], [0.013, 0.085]], 7, { deckel: true })); });
    // zwei gestapelte Stühle
    b.bei(3.5, 0, 0.3, () => { b.drehY(Math.PI); stuhl(b); });
  });
}

// ============================================================ das Festzelt ============================================================
// Tische, Zeltstangen und Gabentisch stehen dort, wo der Plan seine runden Hindernisse hat: grosse (Tisch mit Stühlen), kleine (Stange), das mittlere (Gaben)
const RUND = PL.HINDERNISSE.s.rund, TISCHE = RUND.filter((h) => h[2] > 0.8), STANGEN = RUND.filter((h) => h[2] < 0.2), GABEN = RUND.find((h) => h[2] >= 0.2 && h[2] <= 0.8), HINTEN = [G.x0 + 0.07, -3.35, 3.35, G.x1 - 0.07];
const dachG = (z) => { const zm = (G.z0 + G.z1) / 2; return FIRST_G - ((FIRST_G - H) * Math.abs(z - zm)) / (G.z1 - zm); };
export function saal(b) {
  ferne(b); sBoden(b); sWaende(b); rosenbogen(b); sVorne(b);
  TISCHE.forEach(([x, z], i) => b.bei(x, 0, z, () => festtisch(b, i + 1)));
  for (const [x, z] of STANGEN) stange(b, x, z, H + 0.05);
  gabentisch(b); tortenplatz(b);
  { const q = FE.schwellen[5]; kabelbruecke(b, [q.a[0], q.a[1] - 0.14], [q.b[0], q.b[1] + 0.05], 0.12); b.mit(A.kabel).rohr([[q.a[0], 0.011, q.a[1] - 0.02], [q.a[0] + 0.05, 0.011, q.a[1]], [q.a[0] + 0.05, 1.0, q.a[1]]], 0.011, 5); b.rohr([[q.b[0], 0.011, q.b[1]], [q.b[0] + 0.04, 0.011, G.z0 - 0.2], [q.b[0] + 0.15, 0.011, G.z0 - 0.42]], 0.011, 5); lautsprecher(b, q.b[0] + 0.15, G.z0 - 0.45); }
  nurIch(b, 2, sDecke); nurIch(b, 1, sOben); nurIch(b, 1, sVorderwand);
}
/** Rasen im Zelt, in der Mitte das Parkett der Tanzfläche mit einer zwei Zentimeter hohen Kante ringsum */
function sBoden(b, ohneKueche) {
  const [x0, z0, x1, z1] = FE.tanz, k = 0.035;
  for (const [a, c, d, e] of [[G.x0, G.z0, G.x1, z0 - k], [G.x0, z1 + k, G.x1, VG], [G.x0, z0 - k, x0 - k, z1 + k], [x1 + k, z0 - k, G.x1, z1 + k]]) rasen(b, a, c, d, e);
  parkett(b, x0 + k, z0 + k, x1 - k, z1 - k, 0.004, 0.42);
  b.mit(A.kante).kasten(x0 - k, 0, z0 - k, x1 + k, 0.02, z0 + k, 0.007); b.kasten(x0 - k, 0, z1 - k, x1 + k, 0.02, z1 + k, 0.007); b.mit(A.kanteZ).kasten(x0 - k, 0, z0 + k, x0 + k, 0.02, z1 - k, 0.007); b.kasten(x1 - k, 0, z0 + k, x1 + k, 0.02, z1 - k, 0.007);
  // Ein Streifen vom Parkett des Küchenzelts vor der Schwingtür. Nach aussen versinkt er im Dunkeln (siehe «vorne» in raum.js)
  if (!ohneKueche) parkett(b, K.x0 + DX, VG, K.x1 + DX, VG + 2.4, 0, 0.6);
}
function sWaende(b) {
  const o = H + 0.04;
  wand(b, [G.x0, G.z0], [G.x0, VG], 0, o, [G.x0 - 9, 1, 0]); wand(b, [G.x1, G.z0], [G.x1, VG], 0, o, [G.x1 + 9, 1, 0]);
  b.mit(A.messing); for (const [a, c] of [[G.x0, G.x0 + 0.05], [G.x1 - 0.05, G.x1]]) b.kasten(a, H - 0.045, G.z0, c, H + 0.035, VG, 0.014); b.kasten(G.x0 + 0.05, H - 0.045, G.z0, G.x1 - 0.05, H + 0.035, G.z0 + 0.05, 0.014);
  for (const x of HINTEN) { stange(b, x, G.z0 + 0.075, H - 0.05); for (const s of Math.abs(x) > 5 ? [-Math.sign(x)] : [-1, 1]) raffung(b, x + s * 0.12, G.z0 + 0.08, H - 0.05); }
  for (const x of [G.x0 + 0.075, G.x1 - 0.075]) for (const z of [-0.05, G.z1 - 0.1]) { stange(b, x, z, H - 0.05); if (z < 1) for (const s of [-1, 1]) raffung(b, x + Math.sign(x) * 0.005, z + s * 0.12, H - 0.05); }
}
/** Der Rosenbogen hinten in der Mitte: ein Bogen aus Messing, dicht mit Blättern und Rosen umwunden; die Füsse stecken in weissem Tuch */
function rosenbogen(b) {
  const z = G.z0 - 0.13, rx = 1.3, y0 = 1.2, ry = 1.02, p = [[-rx, 0, z], [-rx, y0, z], ...Array.from({ length: 11 }, (_, i) => { const w = Math.PI - ((i + 1) / 12) * Math.PI; return [Math.cos(w) * rx, y0 + Math.sin(w) * ry, z]; }), [rx, y0, z], [rx, 0, z]];
  b.mit(A.messing).rohr(p, 0.03, 6);
  girlande(b, p, { dicht: 0.105, r: 0.115, rosen: 2, samen: 7 }); girlande(b, p.map(([x, y, zz]) => [x * 1.045, y * 1.03 + 0.02, zz - 0.11]), { dicht: 0.16, r: 0.1, rosen: 3, samen: 9, vorn: [0, 0, -1] });
  for (const s of [-1, 1]) { b.mit(A.tuch).bei(s * rx, 0, z, () => b.rohr([[0, 0.9, 0], [0, 0.5, 0], [0, 0.015, 0]], [0.1, 0.15, 0.2], 9)); b.bei(s * (rx + 0.45), 0, z + 0.02, () => laterne(b, 1.5)); }
}
/** Die Seite zum Küchenzelt: im Blick von oben nur ein Sockel aus Zeltstoff und die Pfosten der Schwingtür */
function sVorne(b) {
  const t = G.tuerBreite / 2, h = 0.3, d = WAND;
  b.bei(G.tuer, 0, G.z1, () => {
    for (const [a, c] of [[G.x0 - G.tuer, -t - 0.12], [t + 0.12, G.x1 - G.tuer]]) { b.mit(A.zeltFalte).kasten(a, 0, 0, c, h, d, 0.01); b.mit(A.messing).kasten(a, h, -0.015, c, h + 0.025, d + 0.015, 0.006); }
    for (const x of [-t - 0.06, t + 0.06]) { b.mit(A.gold).kasten(x - 0.06, 0, -0.02, x + 0.06, 0.9, d + 0.02, 0.016); b.kasten(x - 0.08, 0.9, -0.04, x + 0.08, 0.94, d + 0.04, 0.012); b.bei(x, 1.0, d / 2, () => b.kugel(0.07, 1, 0)); }
    b.mit(A.messing).kasten(-t, -0.01, -0.01, t, 0.012, d + 0.01, 0.004);
  });
}
/** Gabentisch an der linken Zeltwand: Geschenke, ein Kärtchen, eine Laterne */
function gabentisch(b) {
  b.bei(GABEN[0], 0, GABEN[1], () => {
    b.mit(A.tuch).kasten(-0.45, 0, -0.3, 0.45, 0.72, 0.3, 0.02); b.mit(A.rose).kasten(-0.452, 0.5, -0.302, 0.452, 0.56, 0.302, 0.006);
    for (const [x, z, w, t, h, s, band] of [[-0.25, -0.05, 0.3, 0.26, 0.22, A.roseHell, A.creme], [0.12, -0.1, 0.22, 0.22, 0.3, A.creme, A.gold], [0.02, 0.14, 0.18, 0.16, 0.12, A.geschenk, A.creme], [-0.27, -0.03, 0.16, 0.16, 0.14, A.gold, A.rose]]) b.bei(x, x === -0.27 ? 0.94 : 0.72, z, () => { b.mit(s).kasten(-w / 2, 0, -t / 2, w / 2, h, t / 2, 0.008); b.mit(band).kasten(-0.018, 0, -t / 2 - 0.003, 0.018, h + 0.003, t / 2 + 0.003, 0.002); b.kasten(-w / 2 - 0.003, 0, -0.018, w / 2 + 0.003, h + 0.003, 0.018, 0.002); for (const k of [-1, 1]) b.bei(k * 0.028, h + 0.02, 0, () => { b.mass(1, 0.6, 0.6); b.kugel(0.03, 0, 0); }); });
    b.bei(0.32, 0.72, 0.14, () => laterne(b, 0.8));
    b.bei(0.3, 0.72, -0.2, () => { b.drehY(P2); b.drehX(-0.2); b.mit(A.creme).kasten(-0.09, 0, 0, 0.09, 0.13, 0.008, 0.002); b.mit(A.gold).bei(0, 0.05, 0.008, () => schrift(b, 'DANKE', 0.034, 0.002, 0.07, false)); });
  });
}
/** Wo der Tortenwagen hinkommt: ein runder Teppich mit Rosenblättern, ganz flach */
function tortenplatz(b) {
  const [x, z] = FE.platz, r = zufall(5);
  b.bei(x, 0, z, () => {
    b.mit(A.teppichRand).dreh([[0.78, 0], [0.78, 0.003], [0, 0.003]], 28); b.mit(A.teppich).dreh([[0.69, 0.005], [0, 0.005]], 28);
    for (let i = 0; i < 30; i++) { const w = r() * 6.283, q = i < 20 ? 0.12 + r() * 0.5 : 0.82 + r() * 0.3, y = i < 20 ? 0.007 : 0.002; b.bei(Math.cos(w) * q, y, Math.sin(w) * q, () => { b.drehY(r() * 6); flach(b, -0.028, -0.018, 0.028, 0.018, [A.roseHell, A.creme, A.roseDunkel][i % 3]); }); }
  });
}
/** Lautsprecher auf einem Stativ, draussen hinter der Zeltkante: Von ihm kommt das Kabel */
function lautsprecher(b, x, z) { b.bei(x, 0, z, () => { b.mit(A.eisen); for (let i = 0; i < 3; i++) b.rohr([[Math.cos(i * 2.094) * 0.32, 0, Math.sin(i * 2.094) * 0.32], [0, 0.5, 0]], 0.013, 5); b.rohr([[0, 0.45, 0], [0, 1.2, 0]], 0.018, 6); b.mit(A.schwarz).kasten(-0.17, 1.2, -0.14, 0.17, 1.72, 0.14, 0.02); b.bei(0, 1.35, 0.14, () => { b.drehX(P2); b.mit(A.eisen).dose(0.11, 0.012, 12, 0.004); }); b.bei(0, 1.6, 0.14, () => { b.drehX(P2); b.mit(A.eisen).dose(0.05, 0.012, 10, 0.004); }); }); }
// ---------- Nur in der Ich-Sicht ----------
function sDecke(b) { const zm = (G.z0 + G.z1) / 2; b.mit(A.dach); b.weg([[G.x0, H, G.z0], [G.x1, H, G.z0], [G.x1, FIRST_G, zm], [G.x0, FIRST_G, zm]], [0, 99, zm]); b.weg([[G.x0, FIRST_G, zm], [G.x1, FIRST_G, zm], [G.x1, H, G.z1], [G.x0, H, G.z1]], [0, 99, zm]); }
function sOben(b) {
  const zm = (G.z0 + G.z1) / 2;
  for (const x of [G.x0, G.x1]) b.mit(A.zelt).weg([[x, H + 0.04, G.z0], [x, H + 0.04, G.z1], [x, FIRST_G, zm]], [x * 9, 1, 0]);
  b.mit(A.messing).rohr([[G.x0, FIRST_G - 0.04, zm], [G.x1, FIRST_G - 0.04, zm]], 0.03, 6);
  for (const [x, z] of STANGEN) b.mit(A.messing).bei(x, H + 0.05, z, () => b.dreh([[0.04, 0], [0.04, dachG(z) - H - 0.05]], 8));
  // Volant am offenen Rand zum See: Bögen aus Zeltstoff. Über dem Rosenbogen bleibt er offen, sonst schneidet er von innen gesehen dessen Scheitel ab
  { const n = 22, t = (G.x1 - G.x0 - 0.1) / n; b.mit(A.zeltFalte); for (let i = 0; i < n; i++) { const a = G.x0 + 0.05 + i * t; if (a + t > -1.7 && a < 1.7) continue; tuch(b, [[a, H - 0.045, G.z0 + 0.012], [a + t, H - 0.045, G.z0 + 0.012], [a + t, H - 0.27, G.z0 + 0.012], [a + t / 2, H - 0.36, G.z0 + 0.012], [a, H - 0.27, G.z0 + 0.012]]); } }
  // Lampions: über der Tanzfläche zwischen den Stangen und längs unter dem First
  // Die untersten hängen auf 2,35 m: Wer getragen wird (Augen auf 2 m), kommt nicht hinein
  { const y = 2.86; lichterkette(b, [-2.5, y, -2.3], [2.5, y, -2.3], 5, 0.16, 0.16); lichterkette(b, [-2.5, y, 1.5], [2.5, y, 1.5], 5, 0.16, 0.16); lichterkette(b, [-2.5, y, -2.3], [-2.5, y, 1.5], 4, 0.14, 0.15); lichterkette(b, [2.5, y, -2.3], [2.5, y, 1.5], 4, 0.14, 0.15); }
  lichterkette(b, [G.x0 + 0.3, FIRST_G - 0.25, zm], [G.x1 - 0.3, FIRST_G - 0.25, zm], 8, 0.5, 0.19);
}
/** Die Zeltwand zum Küchenzelt in voller Höhe, mit dem Rahmen der Schwingtür und Rosen darüber; dahinter ein Stück Küchenzelt */
function sVorderwand(b) {
  const t = G.tuerBreite / 2, q = t + 0.135, z = G.z1 - 0.02, hv = [0, 1, G.z1 + 9], x = G.tuer, o = H + 0.04;
  wand(b, [G.x0, z], [x - q, z], 0, o, hv); wand(b, [x + q, z], [G.x1, z], 0, o, hv); wand(b, [x - q, z], [x + q, z], TH + 0.06, o, hv);
  b.mit(A.messing).kasten(G.x0 + 0.05, H - 0.045, z - 0.05, G.x1 - 0.05, H + 0.035, z, 0.014);
  b.mit(A.gold); for (const [a, c] of [[x - q, x - t + 0.012], [x + t - 0.012, x + q]]) b.kasten(a, 0.94, z - 0.01, c, TH + 0.06, G.z1 + WAND + 0.04, 0.014); b.kasten(x - q, TH, z - 0.03, x + q, TH + 0.1, G.z1 + WAND + 0.04, 0.016); for (const s of [-1, 1]) b.kasten(x + s * (t + 0.06) - 0.095, 0.9, z - 0.035, x + s * (t + 0.06) + 0.095, 1.1, G.z1 + WAND + 0.06, 0.02);
  girlande(b, Array.from({ length: 9 }, (_, i) => [x + q + 0.02 - ((2 * q + 0.04) * i) / 8, TH + 0.22 + Math.sin((i / 8) * Math.PI) * 0.12, z - 0.075]), { dicht: 0.12, r: 0.07, rosen: 3, samen: 12, vorn: [0, 0, -1] });
  raffung(b, G.x0 + 0.19, G.z1 - 0.1, H - 0.05); raffung(b, G.x1 - 0.19, G.z1 - 0.1, H - 0.05);
  // Blick ins Küchenzelt: Zeltwände, hinten die Theke aus Stahl
  const x0 = x - 1.6, x1 = x + 1.6, z1 = VG + 2.4;
  wand(b, [x0, z1], [x1, z1], 0, 2.6, [0, 1, z1 + 9]); wand(b, [x0, VG], [x0, z1], 0, 2.6, [x0 - 9, 1, 0]); wand(b, [x1, VG], [x1, z1], 0, 2.6, [x1 + 9, 1, 0]); b.mit(A.dach).weg([[x0, 2.6, VG], [x1, 2.6, VG], [x1, 2.6, z1], [x0, 2.6, z1]], [0, 99, 0]);
  b.mit(A.stahlDunkel).kasten(x0, 0, z1 - 0.6, x1, 0.69, z1, 0.006); b.mit(A.stahl).kasten(x0, 0.69, z1 - 0.64, x1, THEKE, z1, 0.008); b.bei(x, 1.9, z1 - 0.3, () => lampion(b, 0.15));
}
