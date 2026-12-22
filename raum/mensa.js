// Ort 3, die Mensa der Berufsschule: Küche und Gästebereich. Vorlagen: docs/bilder/orte/03-Mensa/.
// Der Gästebereich liegt rechts neben der Küche (DX weiter rechts). In der gemeinsamen Wand sitzen hinten die Schwingtür, in der Mitte die Durchreiche
// über dem Schöpftisch und vorne die Rückgabe über der Spüle. Jeder Raum zeichnet vom anderen nur, was hinter seiner eigenen Wand liegt.
// Was sich bewegt (Kessel, Schalen, Tabletts, Uhrzeiger, die gelbe Tür zum Pausenhof), baut die Bühne: src/spiel/orte/mensa/buehne.js.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { MENSA } from '../src/gemeinsam/orte/mensa.js';
import { SCHALE, STAPELHOEHE } from '../src/gemeinsam/tablett.js';
import { nurIch, innenwaende, topf, faechertablett, gnschale } from './teile.js';
import { schrift } from './schrift.js';

const PL = MENSA.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DX = K.x1 - G.x0, P2 = Math.PI / 2, KS = PL.KESSEL, W = PL.SCHOEPF;
const H = 2.82, RAND = 0.3;                  // zwölf Kachelreihen hoch, darüber das Birkenholz
const VK = K.z1 + 1.1, VG = G.z1 + 0.16;     // so weit nach vorne reichen die Räume fürs Auge
const T0 = K.tuerZ - K.tuerBreite / 2, T1 = K.tuerZ + K.tuerBreite / 2, TH = 2.05;      // die Schwingtür: von z bis z, so hoch
const O = PL.SCHIENE.durch.z, OY = PL.SCHIENE.durch.y;      // die Durchreiche über dem Schöpftisch: von z bis z, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const RG = [1.96, 2.74], RY = [S.pass1.h, 1.34];    // die Rückgabe über der Spüle
const FK = [-2.95, 2.35, 1.98, 2.7], FS = [-2.5, 2.9, 0.96, 2.5];      // Fenster in Küche und Gästebereich (x0, x1, y0, y1)
const A = {
  kachel: stoff(0x8fb59a, { art: 'glanz', muster: M.kacheln }), kachelHell: stoff(0xb4d0b4, { art: 'glanz', muster: M.kacheln }), streifen: stoff(0xf4bb2e, { art: 'glanz', muster: M.kacheln }), creme: stoff(0xf4e6b6, { art: 'glanz', muster: M.kacheln }),
  boden: stoff(0x86a48f, { art: 'glanz', muster: M.kacheln }), stahl: stoff(0xb6afa4, { art: 'metall', rau: 0.45 }), blech: stoff(0x9d968e, { art: 'metall', rau: 0.7 }), stahlDunkel: stoff(0x6c6661, { art: 'metall', rau: 0.6 }), eisen: stoff(0x37302e, { art: 'metall', rau: 0.6 }),
  gelb: stoff(0xf2b21f, { art: 'glanz' }), gelbHell: stoff(0xf8cf55, { art: 'glanz' }), gruen: stoff(0x86b08e, { art: 'glanz' }), gruenDunkel: stoff(0x5f8f72, { art: 'glanz' }), gruenHell: stoff(0xb4d0b4, { art: 'glanz' }), blau: stoff(0x517eb0, { art: 'glanz' }), blauDunkel: stoff(0x3d6394, { art: 'glanz' }),
  birke: stoff(0xe8bb73, { muster: M.holzX }), birkeZ: stoff(0xe8bb73, { muster: M.holzZ }), holz: stoff(0xb9824a, { muster: M.holzX }), fenster: stoff(0x36545b), weiss: stoff(0xf6f1e6, { art: 'glanz' }), schwarz: stoff(0x1f1c1c), gummi: stoff(0x2a2624),
  papier: stoff(0xe9dcc0), sack: stoff(0xd9c7a0), karton: stoff(0xbd8d58), kartonDunkel: stoff(0x9c7242), rot: stoff(0xb53622, { art: 'glanz' }), grau: stoff(0x8e9499, { art: 'glanz' }), tuchGelb: stoff(0xf2c23a), tuchWeiss: stoff(0xf6efe2),
  blatt: stoff(0x5aa343), blattDunkel: stoff(0x3f8236), topfErde: stoff(0xb86a42), bluete: stoff(0xf6cf2f), lampe: stoff(0xfff4d6, { leucht: 3.4 }), zifferblatt: stoff(0xf8f1dc, { leucht: 0.25 }),
  himmel: stoff(0x9ad7ef, { leucht: 1.0, muster: M.himmel }), dunst: stoff(0xdcecd2, { leucht: 1.0 }), wiese: stoff(0x93c356, { leucht: 0.5, muster: M.gras }), weg: stoff(0xe0cfa6, { leucht: 0.5 }), laub: stoff(0x8fc23c, { leucht: 0.45, muster: M.laub }), laubHell: stoff(0xcfdc4e, { leucht: 0.5, muster: M.laub }), laubTief: stoff(0x5aa343, { leucht: 0.3, muster: M.laub }), stamm: stoff(0x6e4a30, { leucht: 0.25 }),
  backstein: stoff(0xb85a40, { leucht: 0.4, muster: M.backstein }), scheibe: stoff(0x6f93a8, { art: 'glanz', leucht: 0.3 }), sims: stoff(0xe9dfc8, { leucht: 0.45 }), hofboden: stoff(0xcdbf9f, { leucht: 0.45 }),
};

// ---------- Bauteile ----------
/**
 * Dunkle Fläche aussen um die Wände, so weit die Kulisse reicht (links, rechts, hinten): Von oben sieht man so nicht auf den Pausenhof. Was höher ist als sie (Himmel, Baumkronen), sieht nur die Ich-Sicht.
 * Vorne hängt links und rechts eine Schürze bis zum Boden (bei vL und vR): Um die Wandenden herum sähe man von oben sonst auf den Boden des Nachbarraums und des Hofs
 */
function kappe(b, R, links, rechts, vL, vR, hinten = 16.8) {
  const h = H + RAND, a = R.x0 - links, c = R.x1 + rechts; b.mit(stoff(PL.LICHT.grund, { grob: true, fest: true }));
  b.flaeche([[a, h, R.z0], [c, h, R.z0], [c, h, R.z0 - hinten], [a, h, R.z0 - hinten]]); b.flaeche([[a, h, vL], [R.x0, h, vL], [R.x0, h, R.z0], [a, h, R.z0]]); b.flaeche([[R.x1, h, vR], [c, h, vR], [c, h, R.z0], [R.x1, h, R.z0]]);
  b.weg([[a, -1, vL], [R.x0, -1, vL], [R.x0, h, vL], [a, h, vL]], [0, 1, vL - 9]); b.weg([[R.x1, -1, vR], [c, -1, vR], [c, h, vR], [R.x1, h, vR]], [0, 1, vR - 9]);
}
/** Eine senkrechte Kulisse (Himmel): bis zur Kappe für alle, darüber nur für die Ich-Sicht */
function kulisse(b, s, a, c, hoch, hinter) { const h = H + RAND - 0.02; b.mit(s).weg([[a[0], -1, a[1]], [c[0], -1, c[1]], [c[0], h, c[1]], [a[0], h, a[1]]], hinter); nurIch(b, 1, () => b.mit(s).weg([[a[0], h, a[1]], [c[0], h, c[1]], [c[0], hoch, c[1]], [a[0], hoch, a[1]]], hinter)); }
/** Gekachelte Wand über der Strecke a–c am Boden ([x, z]), von y0 bis y1: unten Mint, darüber die gelbe Reihe, oben hell. hinter: ein Punkt hinter der Wand */
function kacheln(b, a, c, y0, y1, hinter, oben = A.kachelHell) {
  for (const [u, v, s] of [[0, 1.175, A.kachel], [1.175, 1.41, A.streifen], [1.41, 9, oben]]) { const p = Math.max(u, y0), q = Math.min(v, y1) + (v > 9 - 1e-6 && y1 >= H - 1e-6 ? 0.04 : 0); if (q - p > 0.002) b.mit(s).weg([[a[0], p, a[1]], [c[0], p, c[1]], [c[0], q, c[1]], [a[0], q, a[1]]], hinter); }
}
const bodenflaeche = (b, x0, z0, x1, z1, s = A.boden, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Fenster in einer Wand entlang x: petrolgrüner Rahmen mit n Feldern */
function fenster(b, f0, f1, y0, y1, z, n) { b.mit(A.fenster).kasten(f0 - 0.08, y0 - 0.08, z - 0.06, f1 + 0.08, y0, z + 0.07, 0.012); b.kasten(f0 - 0.08, y1, z - 0.06, f1 + 0.08, y1 + 0.08, z + 0.07, 0.012); for (let i = 0; i <= n; i++) { const x = f0 + ((f1 - f0) * i) / n; b.kasten(x - 0.045, y0, z - 0.06, x + 0.045, y1, z + 0.07, 0.012); } }
/** Runde Deckenlampe, hängt bei y = 0 */
function lampe(b, r = 0.3) { b.mit(A.weiss).dreh([[r * 0.5, 0], [r + 0.03, -0.05], [r + 0.03, -0.07]], 16); b.mit(A.lampe).dreh([[0, -0.11], [r * 0.7, -0.1], [r, -0.07]], 16); }
/** Die Schulhausuhr ohne Zeiger, schaut nach +z */
function uhr(b) {
  b.in(() => { b.drehX(P2); b.mit(A.fenster).dreh([[0.27, 0], [0.27, 0.035], [0.24, 0.05], [0.24, 0.028]], 24); b.mit(A.zifferblatt).dreh([[0.24, 0.028], [0, 0.028]], 24); });
  for (let i = 0; i < 12; i++) b.in(() => { b.drehZ((i * Math.PI) / 6); b.mit(A.schwarz).kasten(i % 3 ? -0.006 : -0.011, 0.185, 0.029, i % 3 ? 0.006 : 0.011, 0.222, 0.032, 0); });
}
/** Gelb kariertes Tuch, hängt von y = 0 nach unten, schaut nach +z */
function karotuch(b, breit = 0.2, hoch = 0.34) { const n = 4, m = 7, w = breit / n, h = hoch / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit((i + j) & 1 ? A.tuchGelb : A.tuchWeiss).flaeche([[i * w - breit / 2, -(j + 1) * h, 0.004], [(i + 1) * w - breit / 2, -(j + 1) * h, 0.004], [(i + 1) * w - breit / 2, -j * h, 0.004], [i * w - breit / 2, -j * h, 0.004]]); }
/** Der gelbe Rahmen einer Öffnung in der Wand bei x: von z bis z, von y bis y. Dicke nach beiden Seiten */
function rahmen(b, x, z0, z1, y0, y1, s = A.gelb, unten = false) { b.mit(s); for (const z of [z0, z1]) b.kasten(x - 0.07, y0, z - 0.06, x + 0.07, y1, z + 0.06, 0.015); b.kasten(x - 0.07, y1, z0 - 0.06, x + 0.07, y1 + 0.09, z1 + 0.06, 0.018); if (unten) b.kasten(x - 0.07, y0 - 0.03, z0 - 0.06, x + 0.07, y0, z1 + 0.06, 0.01); }
/** Schalenstuhl auf Stahlbeinen, schaut nach +z */
function stuhl(b, s, hell) {
  b.mit(A.stahl); for (const x of [-0.17, 0.17]) { b.rohr([[x * 1.15, 0, 0.19], [x, 0.4, 0.14]], 0.014, 5); b.rohr([[x * 1.15, 0, -0.21], [x, 0.4, -0.15], [x, 0.74, -0.2]], 0.014, 5); }
  b.mit(s).kasten(-0.2, 0.4, -0.18, 0.2, 0.44, 0.19, 0.03); b.mit(hell).kasten(-0.18, 0.435, -0.16, 0.18, 0.452, 0.17, 0.02);
  b.mit(s).in(() => { b.schieb(0, 0.4, -0.15); b.drehX(-0.146); b.prisma([[-0.19, 0.13], [0.19, 0.13], [0.2, 0.39], [0.15, 0.49], [-0.15, 0.49], [-0.2, 0.39]], -0.004, 0.028, 0.016); });      // Die Lehne sitzt vorne auf den beiden Stangen und ist gleich geneigt wie sie (Moritz: Sie schwebte dahinter)
}
/** Topfpflanze, steht auf y = 0 */
function pflanze(b, gross = 1, samen = 4) { b.mit(A.topfErde).dreh([[0.1 * gross, 0], [0.14 * gross, 0.2 * gross], [0.15 * gross, 0.21 * gross]], 10, { boden: true }); const r = zufall(samen); for (let i = 0; i < 18; i++) b.in(() => { b.drehY(i * 2.4); b.drehZ(0.25 + r() * 1.0); b.schieb((0.1 + r() * 0.18) * gross, 0.16 * gross, 0); b.mit(i % 2 ? A.blatt : A.blattDunkel); b.mass(1, 0.3, 0.6); b.kugel(0.09 * gross, 0, 0.2, i + 2); }); }
/** Blick zum Schulhaus. Die zusätzlichen Details liegen nur im Paket der Ich-Sicht. */
function schulhaus(b, mitte, z) {
  const glas = stoff(0x477788, { leucht: 0.38 }), rahmen = stoff(0x365c60, { leucht: 0.32 });
  b.bei(mitte, 0, z, () => {
    b.mit(A.backstein).kasten(-10.3, 0, -3, 10.3, 5.62, 0, 0);
    b.mit(A.sims).kasten(-10.38, 2.62, -0.1, 10.38, 2.74, 0.095, 0);
    b.mit(rahmen).kasten(-10.5, 5.62, -3.2, 10.5, 5.82, 0.26, 0);
    for (let i = -6; i <= 6; i++) {
      const x = i * 1.56;
      for (const y of [0.75, 3.42]) {
        if (i === 0 && y < 1) continue;
        b.mit(A.sims).kasten(x - 0.57, y - 0.08, 0, x + 0.57, y + 1.5, 0.045, 0);
        b.mit(i % 3 ? glas : A.scheibe).kasten(x - 0.5, y, 0.045, x + 0.5, y + 1.43, 0.065, 0);
        b.mit(A.sims).kasten(x - 0.025, y, 0.065, x + 0.025, y + 1.43, 0.09, 0);
        b.kasten(x - 0.5, y + 1.03, 0.066, x + 0.5, y + 1.08, 0.09, 0);
        if ((i + (y < 1 ? 1 : 0)) % 3 === 0) b.mit(A.gelb).kasten(x - 0.61, y + 1.29, 0.1, x + 0.61, y + 1.43, 0.53, 0);
      }
    }
    b.mit(rahmen).kasten(-0.86, 0, 0, 0.86, 2.4, 0.08, 0);
    b.mit(A.gelb).kasten(-1.42, 2.27, 0.08, 1.42, 2.46, 1.3, 0.025);
    for (const s of [-1, 1]) {
      b.mit(glas).kasten(0.4 * s - 0.35, 0.18, 0.08, 0.4 * s + 0.35, 2.18, 0.1, 0);
      b.mit(A.sims).kasten(1.23 * s - 0.045, 0, 1.12, 1.23 * s + 0.045, 2.27, 1.21, 0);
    }
  });
}

/** Ein Bäumchen mit sichtbaren Astgabeln und mehreren Grüntönen. */
function hofbaum(b, x, z, h, samen) {
  const rnd = zufall(samen);
  b.bei(x, 0, z, () => {
    b.mit(A.stamm).zylinder(0.14, 0.082, h, 8);
    nurIch(b, 1, () => {
      for (let j = 0; j < 5; j++) {
        const w = j * 2.4, dx = Math.cos(w) * 0.78, dz = Math.sin(w) * 0.78;
        b.mit(A.stamm).rohr([[0, h - 0.94 + rnd() * 0.4, 0], [dx * 0.65, h - 0.26, dz * 0.65], [dx, h + 0.22, dz]], [0.085, 0.057, 0.035], 5);
        b.bei(dx, h + 0.32 + rnd() * 0.51, dz, () => {
          b.mit(j % 2 ? A.laub : A.laubTief); b.mass(1.1, 0.88, 1); b.kugel(0.86 + rnd() * 0.32, 1, 0.18, samen + j);
        });
      }
      b.bei(0, h + 1.35, 0, () => { b.mit(A.laubHell).mass(1.33, 1, 1.2); b.kugel(1.02, 1, 0.14, samen); });
    });
  });
}

/** Blick durch die Hoftür auf Sportplatz und Zaun, lokal entlang +x. */
function sportplatz(b) {
  const gruen = stoff(0x35756a, { leucht: 0.45 });
  b.mit(gruen).kasten(2, 0, -1.44, 6.8, 0.014, 4.3, 0);
  for (const x of [2.16, 6.55]) b.mit(A.weiss).kasten(x, 0.014, -1.25, x + 0.06, 0.022, 4.1, 0);
  for (let i = 0; i < 10; i++) b.mit(A.fenster).kasten(6.78, 0, i * 0.68 - 1.45, 6.85, 1.56, i * 0.68 - 1.38, 0);
  for (const y of [0.38, 0.87, 1.4]) b.mit(A.fenster).kasten(6.71, y, -1.45, 6.78, y + 0.06, 4.8, 0);
  b.bei(5.75, 0, 0.48, () => {
    b.mit(A.fenster).kasten(0, 0, -0.06, 0.12, 2.76, 0.06, 0);
    b.mit(A.weiss).kasten(-0.1, 2.07, -0.82, 0, 3.13, 0.82, 0.02);
    b.mit(A.rot).kasten(-0.12, 2.19, -0.37, -0.1, 2.74, 0.37, 0);
    b.mit(A.weiss).kasten(-0.13, 2.24, -0.32, -0.12, 2.69, 0.32, 0);
    b.bei(-0.38, 2.22, 0, () => { b.mit(A.rot).dreh([[0.26, 0], [0.26, 0.04], [0.225, 0.04], [0.225, 0], [0.26, 0]], 14); });
  });
  b.bei(3.6, 0.13, 0.06, () => b.mit(0xe46927).kugel(0.12, 1, 0));
  b.mit(A.laubTief);
  for (let i = 0; i < 6; i++) b.bei(6.88, 0.92, -1.25 + i * 1.24, () => { b.mass(0.5, 1.55, 1); b.kugel(1, 1, 0.16, i + 9); });
}

/** Draussen vor den Fenstern der Rückwand z: Wiese, Bäume, das Schulhaus aus Backstein, viel Himmel. Es ist kurz vor zwölf und sonnig */
function pausenhof(b, z, x0, x1) {
  const a = x0 - 6, c = x1 + 6, r = zufall(9);
  b.mit(A.wiese).flaeche([[a, -0.02, z], [c, -0.02, z], [c, -0.02, z - 16], [a, -0.02, z - 16]]); b.mit(A.weg).flaeche([[a, -0.01, z - 5.2], [c, -0.01, z - 5.2], [c, -0.01, z - 6.6], [a, -0.01, z - 6.6]]);
  kulisse(b, A.himmel, [a, z - 16], [c, z - 16], 12, [0, 1, z - 40]); for (const x of [a, c]) kulisse(b, A.dunst, [x, z - 16], [x, z], 12, [x * 3, 1, 0]);
  const mitte = (x0 + x1) / 2;
  nurIch(b, 1, () => {
    schulhaus(b, mitte, z - 11);
    b.mit(A.weg).kasten(mitte - 1.1, -0.024, z - 11, mitte + 1.1, -0.008, z - 6.6, 0);
    // Sonnenschirme und bunte Wimpel markieren den Weg zum Pausenplatz.
    for (const x of [x0 + 1.4, x1 - 1.8]) b.bei(x, 0, z - 4.1, () => {
      b.mit(A.sims).zylinder(0.031, 0.031, 2.36, 6);
      for (let i = 0; i < 10; i++) b.mit(i % 2 ? A.sims : A.rot).dreh([[1.24, 1.94], [1.24, 2.04], [0, 2.42]], 1, { start: i * Math.PI / 5, bogen: Math.PI / 5 });
    });
    const punkt = i => [mitte - 9 + i * 0.75, 2.96 - Math.abs(Math.sin(i * Math.PI / 12)) * 0.65, z - 7.75];
    for (const i of [0, 12, 24]) { const [x,y,t] = punkt(i); b.mit(A.fenster).kasten(x - 0.03, 0, t - 0.03, x + 0.03, y + 0.06, t + 0.03, 0); }
    for (let i = 0; i < 24; i++) {
      b.mit(A.stamm).rohr([punkt(i), punkt(i + 1)], 0.012, 4, false);
      const p = punkt(i + 0.5); p[1] -= 0.37;
      b.mit([A.rot, A.gelb, A.gruen, A.sims][i % 4]).flaeche([punkt(i + 0.2), p, punkt(i + 0.8)]);
    }
  });
  for (const [i, x] of [-10.8, -8, -3.5, 1.9, 6.9, 10.4].entries()) hofbaum(b, mitte + x, z - (i % 2 ? 6.98 : 4.86), 2.35 + r() * 0.55, i + 21);
  // Hecke am Weg: Sie sieht man auch von oben durchs Fenster
  const hecke = Math.round((c - a - 6) / 1.75); for (let i = 0; i <= hecke; i++) if (Math.abs(i - hecke / 2) > 1) b.bei(a + 3 + i * ((c - a - 6) / hecke), 0.35, z - 7.4 + (i % 2) * 0.3, () => { b.mit(i % 3 ? A.laub : A.laubHell); b.mass(1.5, 0.7, 0.8); b.kugel(0.75, 1, 0.14, i + 40); });
  // Tische im Hof
  for (const x of [x0 + 1.4, (x0 + x1) / 2 + 0.6, x1 - 1.8]) b.bei(x, 0, z - 4.1, () => { b.mit(A.holz).kasten(-0.7, 0.5, -0.3, 0.7, 0.56, 0.3, 0.01); for (const s of [-1, 1]) b.kasten(-0.7, 0.3, s * 0.52 - 0.12, 0.7, 0.34, s * 0.52 + 0.12, 0.01); for (const x2 of [-0.55, 0.55]) b.mit(A.stamm).kasten(x2 - 0.04, 0, -0.6, x2 + 0.04, 0.5, 0.6, 0.01); });
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  kappe(b, K, 6.4, G.x1 - G.x0 + 7.4, VK, VK); pausenhof(b, K.z0, K.x0, DX + G.x1);
  kuecheInnen(b); kWand(b);
  b.bei(DX, 0, 0, () => { gastInnen(b, true); huelle(b, G, VG, 0.01); });
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand);
}
/** Alles in der Küche ausser der Wand zum Gästebereich: Das sieht auch der Gast durch die Durchreiche. fremd: von drüben gesehen */
function kuecheInnen(b, fremd = false) {
  const v = fremd ? VG : VK;      // vom Saal aus reicht die Küche nur so weit nach vorne wie der Saal: Sonst ragte die Spüle unten links aus dem Bild
  bodenflaeche(b, K.x0, K.z0, K.x1 - (fremd ? 0.01 : 0), v);
  kRueckwand(b); kLinks(b, v); schalenregal(b); schoepftisch(b); spuele(b, v);
  KS.x.forEach((x, i) => { b.bei(x, 0, KS.z, () => kesselstand(b, i + 1)); b.bei(x, 0, KS.schale, () => schalenwagen(b)); });
  nurIch(b, 2, () => { for (const [x, z] of [[-2.2, -0.9], [0.9, -0.9], [-2.2, 1.5], [0.9, 1.5]]) b.bei(x, H + RAND - 0.02, z, () => lampe(b)); });      // die Lampen hängen an der Decke: Von oben sieht man sie nicht (Moritz)
}
function kRueckwand(b) {
  const z = K.z0, hz = [0, 1, z - 9], [f0, f1, y0, y1] = FK;
  kacheln(b, [K.x0, z], [f0, z], 0, H, hz); kacheln(b, [f0, z], [f1, z], 0, y0, hz); kacheln(b, [f0, z], [f1, z], y1, H, hz); kacheln(b, [f1, z], [K.x1, z], 0, H, hz);
  b.mit(A.birke).kasten(K.x0, H, z, K.x1, H + RAND, z + 0.07, 0.02); fenster(b, f0, f1, y0, y1, z, 4);
  b.bei(...PL.UHR.k, () => uhr(b));
  // Kellen an der Stange über dem Schalenregal, daneben das Tuch
  b.bei(1.75, 1.56, z, () => {
    b.mit(A.stahl).kasten(-0.42, 0, 0.03, 0.42, 0.025, 0.045, 0.004); for (const x of [-0.38, 0.38]) b.kasten(x - 0.012, -0.005, 0, x + 0.012, 0.03, 0.04, 0.004);
    [[-0.24, 0], [0, 1], [0.24, 2]].forEach(([x, art]) => b.bei(x, 0, 0.05, () => { b.mit(A.stahl).rohr([[0, 0.012, 0], [0, -0.3, 0]], 0.008, 5); b.bei(0, -0.36, 0, () => { if (art === 0) { b.mass(1, 1, 0.5); b.kugel(0.065, 1, 0); } else if (art === 1) b.kasten(-0.045, -0.07, -0.004, 0.045, 0.07, 0.004, 0.003); else { b.drehX(P2); b.dreh([[0.07, 0], [0.07, 0.008], [0, 0.008]], 10, { boden: true }); } }); }));
  });
  b.bei(3.0, 1.5, z, () => { b.mit(A.stahl).rohr([[0, 0.02, 0], [0, 0.02, 0.05], [0, 0.05, 0.06]], 0.008, 5); b.bei(0, 0.02, 0.02, () => karotuch(b, 0.22, 0.44)); });
}
/** Ein Kippkessel ohne den Topf (den dreht die Bühne): zwei Ständer mit der Achse, das Handrad, hinten der offene Deckel. Mitte des Topfs: x = 0, z = 0 */
function kesselstand(b, nr) {
  const [ay, az] = [KS.achse[0], KS.achse[1] - KS.z], a = KS.r + 0.045, d = 0.07;
  for (const s of [-1, 1]) {
    b.mit(A.stahlDunkel).kasten(s * (a + d) - d - 0.02, 0, -0.24, s * (a + d) + d + 0.02, 0.05, 0.34, 0.01); b.mit(A.stahl).kasten(s * (a + d) - d, 0.05, -0.2, s * (a + d) + d, ay + 0.12, 0.3, 0.02);
    b.bei(s * a, ay, az, () => { b.drehZ(s * P2); b.mit(A.stahlDunkel).bei(0, -0.03, 0, () => b.dose(0.07, 0.07, 10, 0.01)); });      // die Achse
  }
  b.mit(A.stahl).kasten(-a - d, 0.12, -0.2, a + d, 0.2, -0.12, 0.01);
  // Handrad vorne am rechten Ständer, darunter die Nummer
  b.bei(a + d, 0.5, 0.31, () => { b.drehX(P2); b.mit(A.stahl).dreh([[0.07, 0], [0.095, 0], [0.095, 0.02], [0.07, 0.02], [0.07, 0]], 14); b.dose(0.025, 0.04, 8, 0.006); for (let i = 0; i < 3; i++) b.in(() => { b.drehY((i * Math.PI * 2) / 3); b.kasten(-0.008, 0.004, 0, 0.008, 0.016, 0.08, 0.003); }); b.mit(A.schwarz).bei(0.07, 0.02, 0, () => b.dose(0.014, 0.045, 6, 0.004)); });
  b.mit(A.gelb).kasten(-a - d - 0.045, 0.24, 0.3, -a - d + 0.045, 0.36, 0.306, 0.004); b.mit(A.schwarz).bei(-a - d, 0.265, 0.306, () => schrift(b, String(nr), 0.075, 0.003, 0.03, false));
  // Deckel: hinten angeschlagen, leicht nach vorne geneigt. Auch der Griff bleibt vor der Fensterbank
  b.mit(A.stahl).kasten(-a - d, KS.rand - 0.08, -KS.r - 0.07, a + d, KS.rand - 0.02, -KS.r - 0.015, 0.01);
  for (const s of [-1, 1]) b.rohr([[s * (a + d), ay + 0.08, -0.16], [s * (a + d), KS.rand - 0.05, -KS.r - 0.04]], 0.028, 8);
  b.bei(0, KS.rand + 0.02, -KS.r - 0.04, () => {
    b.drehX(-P2 + 0.12);
    // Die Scharniere verbinden den Rand mit der Traverse.
    for (const x of [-0.14, 0.14]) b.mit(A.eisen).kasten(x - 0.02, -0.018, -0.065, x + 0.02, 0.018, 0.067, 0.004);
    b.schieb(0, 0, KS.r + 0.02);
    const aussen = KS.r + 0.02, innen = KS.r - 0.03;
    b.mit(A.stahl).dreh([[innen, -0.016], [aussen - 0.005, -0.016], [aussen, -0.011], [aussen, 0], [KS.r, 0.03], [KS.r * 0.55, 0.075], [0, 0.085]], 40);
    b.mit(A.stahlDunkel).dreh([[0, -0.008], [innen, -0.008], [innen, -0.016]], 40);
    b.mit(A.schwarz).bei(0, 0.085, 0, () => b.dose(0.03, 0.035, 12, 0.008));
  });
}
/** Der Wagen, auf dem die Schale vor dem Kessel steht: Ihr Rand liegt auf dem Rahmen */
function schalenwagen(b) {
  const w = SCHALE.b + 0.018, t = SCHALE.t + 0.018, y = KS.hoch - 0.006, e = 0.014;
  for (const [x, z] of [[-w, -t], [w, -t], [w, t], [-w, t]]) { b.mit(A.stahl).kasten(x - e, 0.08, z - e, x + e, y - 0.026, z + e, 0.004); b.bei(x, 0.045, z, () => { b.drehZ(P2); b.mit(A.gummi).bei(0, -0.015, 0, () => b.dose(0.045, 0.03, 8, 0.008)); }); }
  b.mit(A.stahl); b.kasten(-w - e, y - 0.026, -t - e, w + e, y, -t + e, 0.004); b.kasten(-w - e, y - 0.026, t - e, w + e, y, t + e, 0.004); b.kasten(-w - e, y - 0.026, -t + e, -w + e, y, t - e, 0.004); b.kasten(w - e, y - 0.026, -t + e, w + e, y, t - e, 0.004);
  b.mit(A.blech).kasten(-w, 0.09, -t, w, 0.105, t, 0.004);
}
/** Links: Gestell mit Töpfen, Kühlschrank (Hackbällchen), Tiefkühltruhe (Erbsen), Säcke mit Kartoffelflocken, Schachteln mit Penne */
function kLinks(b, v = VK) {
  const x0 = K.x0, x1 = -3.08, hl = [x0 - 9, 1, 0];
  kacheln(b, [x0, v], [x0, K.z0], 0, H, hl); b.mit(A.birkeZ).kasten(x0, H, K.z0, x0 + 0.07, H + RAND, v, 0.02);
  // Gestell in der Ecke
  b.mit(A.stahl); for (const x of [x0 + 0.06, x1 - 0.04]) for (const z of [-2.9, -2.12]) b.kasten(x - 0.02, 0, z - 0.02, x + 0.02, 1.5, z + 0.02, 0.004); for (const y of [0.22, 0.86, 1.48]) b.mit(A.blech).kasten(x0 + 0.03, y, -2.94, x1 - 0.01, y + 0.025, -2.08, 0.006);
  b.bei(-3.55, 0.245, -2.5, () => topf(b, 0.24, 0.3)); b.bei(-3.55, 0.885, -2.62, () => topf(b, 0.2, 0.24)); b.bei(-3.5, 0.885, -2.24, () => topf(b, 0.13, 0.14, false)); b.bei(-3.55, 1.505, -2.5, () => topf(b, 0.22, 0.2));
  // Kühlschrank: zwei Türen aus Stahl
  { const z0 = S.hackball.z - 0.48, z1 = S.hackball.z + 0.48; b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, z0 + 0.04, x1 - 0.05, 0.08, z1 - 0.04, 0); b.mit(A.stahl).kasten(x0, 0.08, z0, x1, 1.92, z1, 0.02);
    for (const [y0, y1] of [[0.14, 0.92], [0.98, 1.86]]) { b.mit(A.blech).kasten(x1, y0, z0 + 0.04, x1 + 0.014, y1, z1 - 0.04, 0.008); b.mit(A.stahlDunkel).rohr([[x1 + 0.014, y1 - 0.1, z1 - 0.12], [x1 + 0.06, y1 - 0.1, z1 - 0.12], [x1 + 0.06, y1 - 0.4, z1 - 0.12], [x1 + 0.014, y1 - 0.4, z1 - 0.12]], 0.012, 6); }
    b.mit(A.gelb).kasten(x1 + 0.014, 1.52, z0 + 0.12, x1 + 0.018, 1.7, z0 + 0.42, 0); }
  // Tiefkühltruhe mit Schiebedeckel
  { const z0 = S.erbse.z - 0.5, z1 = S.erbse.z + 0.5, h = S.erbse.h; b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, z0 + 0.04, x1 - 0.05, 0.06, z1 - 0.04, 0); b.mit(A.weiss).kasten(x0, 0.06, z0, x1, h - 0.06, z1, 0.03); b.mit(A.blech).kasten(x0, h - 0.06, z0 - 0.01, x1 + 0.015, h, z1 + 0.01, 0.02);
    b.mit(A.scheibe).kasten(x0 + 0.1, h, z0 + 0.06, x1 - 0.06, h + 0.008, S.erbse.z + 0.1, 0.004); b.mit(A.stahl).kasten(x1 - 0.1, h + 0.008, z0 + 0.2, x1 - 0.07, h + 0.03, S.erbse.z - 0.05, 0.006); b.mit(A.gruenHell); b.bei(x1 + 0.003, 0.5, S.erbse.z, () => { b.drehY(P2); for (let i = 0; i < 3; i++) b.in(() => { b.drehZ((i * Math.PI) / 3); b.kasten(-0.09, -0.012, 0, 0.09, 0.012, 0.003, 0); }); }); }
  // Palette mit Säcken (Kartoffelflocken), Palette mit Schachteln (Penne)
  const palette = () => { b.mit(A.holz); for (const z of [-0.36, 0, 0.36]) b.kasten(-0.42, 0, z - 0.06, 0.42, 0.09, z + 0.06, 0.006); for (let i = 0; i < 5; i++) b.kasten(-0.42 + i * 0.18, 0.09, -0.44, -0.3 + i * 0.18, 0.115, 0.44, 0.004); };
  b.bei(-3.54, 0, S.stock.z, () => { palette(); const r = zufall(3); for (let i = 0; i < 5; i++) b.bei((r() - 0.5) * 0.04, 0.12 + i * 0.152, (r() - 0.5) * 0.05, () => { b.drehY((r() - 0.5) * 0.16); b.mit(A.sack).kasten(-0.38, 0, -0.3, 0.38, 0.15, 0.3, 0.06); b.mit(A.gelb).kasten(0.376, 0.03, -0.16, 0.384, 0.12, 0.16, 0); }); });
  b.bei(-3.54, 0, S.penne.z, () => { palette(); for (const [x, y, z, w] of [[-0.02, 0.12, -0.2, 0.04], [0, 0.12, 0.22, -0.05], [-0.01, 0.45, -0.18, -0.06], [0.01, 0.45, 0.23, 0.05]]) b.bei(x, y, z, () => { b.drehY(w); b.mit(A.karton).kasten(-0.36, 0, -0.19, 0.36, 0.32, 0.19, 0.008); b.mit(A.kartonDunkel).kasten(-0.362, 0.3, -0.03, 0.362, 0.323, 0.03, 0); b.mit(A.rot).kasten(0.36, 0.08, -0.12, 0.364, 0.22, 0.12, 0); }); });
  // An der Wand: das Bild vom Berg mit Enzian
  b.bei(x0 + 0.012, 1.62, 1.1, () => { b.drehY(P2); b.mit(A.birke).kasten(-0.42, 0, 0, 0.42, 0.74, 0.03, 0.01); b.mit(stoff(0x9cc8e2)).kasten(-0.37, 0.05, 0.03, 0.37, 0.69, 0.034, 0); b.mit(A.weiss).prisma([[-0.3, 0.05], [0.3, 0.05], [0.02, 0.56]], 0.034, 0.038); b.mit(stoff(0x5f8fb8)).prisma([[-0.37, 0.05], [0.0, 0.05], [-0.2, 0.36]], 0.038, 0.042); for (const [x, y] of [[0.2, 0.2], [0.27, 0.12]]) b.mit(A.weiss).bei(x, y, 0.046, () => { b.mass(1, 1, 0.2); b.kugel(0.05, 0, 0.3, 3); }); });
}
/** Das Gestell mit den leeren Schalen */
function schalenregal(b) {
  const x0 = 1.32, x1 = 2.18, z0 = K.z0 + 0.02, z1 = -2.32, h = S.schalen.h - 0.05;
  b.mit(A.stahl); for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [z0 + 0.02, z1 - 0.02]) b.kasten(x - 0.02, 0, z - 0.02, x + 0.02, h, z + 0.02, 0.004); for (const y of [0.2, 0.52, h]) b.mit(A.blech).kasten(x0, y, z0, x1, y + 0.025, z1, 0.006);
  b.bei(S.schalen.x, h + 0.025 + SCHALE.h, S.schalen.z, () => { for (let i = 0; i < 5; i++) b.bei(0, i * 0.028, 0, () => gnschale(b, i % 2 ? A.blech : A.stahl)); });
  for (const y of [0.225, 0.545]) b.bei(S.schalen.x, y + SCHALE.h, S.schalen.z, () => { for (let i = 0; i < 3; i++) b.bei(0, i * 0.028, 0, () => gnschale(b, A.blech)); });
}
/** Der Schöpftisch an der Durchreiche: vier Ausschnitte für die Schalen, darunter das Fach für die Reserve, an beiden Enden ein gelber Schrank */
function schoepftisch(b) {
  const x0 = 3.10, x1 = K.x1 - 0.004, z0 = -1.35, z1 = 1.35, top = S.pass1.h, d = 0.04, e = 0.004, bx0 = W.x - SCHALE.b - e, bx1 = W.x + SCHALE.b + e, by = top - SCHALE.h - 0.03, ry = W.reserve - SCHALE.h;
  b.mit(A.stahl).kasten(x0 - 0.02, top - d, z0, bx0, top, z1, 0.006); b.kasten(bx1, top - d, z0, x1, top, z1, 0.006);
  let a = z0; for (const z of [...W.z, 9]) { const c = z === 9 ? z1 : z - SCHALE.t - e; b.kasten(bx0, top - d, a, bx1, top, c, 0.004); a = z + SCHALE.t + e; }
  // die Wannen unter den Ausschnitten: innen dunkles Blech
  for (const z of W.z) {
    const u = z - SCHALE.t - e, v = z + SCHALE.t + e, f = 0.009;
    // Die Wannen sind von unten und von innen sichtbar. Ein Boden pro
    // Wanne, mit Wänden bis zur Unterseite der Platte, ohne doppelte Flächen.
    b.mit(A.stahlDunkel).kasten(bx0 - f, by - f, u - f, bx1 + f, by, v + f, 0);
    b.mit(A.blech).kasten(bx0 - f, by, u - f, bx0, top - d, v + f, 0);
    b.kasten(bx1, by, u - f, bx1 + f, top - d, v + f, 0);
    b.kasten(bx0, by, u - f, bx1, top - d, u, 0);
    b.kasten(bx0, by, v, bx1, top - d, v + f, 0);
  }
  // Unterbau: Beine, das Fach für die Reserve, die Rückwand zur Bahn hin, gelbe Schränke an den Enden
  b.mit(A.stahl); for (const z of [z0 + 0.255, -0.54, 0, 0.54, z1 - 0.255]) b.kasten(x0, 0.08, z - 0.02, x0 + 0.04, top - d, z + 0.02, 0.004); b.mit(A.blech).kasten(x0 + 0.042, ry - 0.025, z0 + 0.235, x1 - 0.03, ry, z1 - 0.235, 0.006); b.mit(A.stahl).kasten(x1 - 0.03, 0.08, z0, x1, top - d, z1, 0); b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, z0 + 0.03, x1 - 0.03, 0.08, z1 - 0.03, 0);
  for (const [u, v] of [[z0, z0 + 0.235], [z1 - 0.235, z1]]) { b.mit(A.stahl).kasten(x0, 0.08, u, x1 - 0.03, top - d, v, 0.006); b.mit(A.gelb).kasten(x0 - 0.012, 0.13, u + 0.025, x0, top - d - 0.05, v - 0.025, 0.006); b.mit(A.stahlDunkel).kasten(x0 - 0.04, top - 0.2, u + 0.08, x0 - 0.012, top - 0.18, v - 0.08, 0.006); }
  b.bei(x0 - 0.012, top - 0.07, 1.0, () => { b.drehY(-P2); karotuch(b, 0.2, 0.34); });
}
/** Vorne rechts: die Spüle mit offenem Becken, darüber die Rückgabe mit ihrer Rutsche */
function spuele(b, v = VK) {
  const x0 = 3.05, x1 = K.x1 - 0.004, z0 = 1.8, z1 = Math.min(VK - 0.6, v - 0.02), sx = S.spuele.x,      // x1: knapp vor der Wand, sonst flimmern Wand und Rückseite ineinander (Moritz: «Clipping an der Wand neben der Rückgabe»)
  sz = S.spuele.z, bx0 = sx - 0.36, bx1 = sx + 0.36, bz0 = sz - 0.37, bz1 = sz + 0.37, by = 0.53;
  b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, z0 + 0.03, x1, 0.1, z1 - 0.03, 0);
  b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.71, bz0, 0.008); b.kasten(x0, 0.1, bz1, x1, 0.71, z1, 0.008); b.kasten(x0, 0.1, bz0, bx0, 0.71, bz1, 0); b.kasten(bx1, 0.1, bz0, x1, 0.71, bz1, 0); b.mit(A.blech).kasten(bx0, 0.1, bz0, bx1, by, bz1, 0);
  b.mit(A.stahl).kasten(x0 - 0.02, 0.71, z0 - 0.02, x1, 0.75, bz0, 0.008); b.kasten(x0 - 0.02, 0.71, bz1, x1, 0.75, z1 + 0.02, 0.008); b.kasten(x0 - 0.02, 0.71, bz0, bx0, 0.75, bz1, 0.008); b.kasten(bx1, 0.71, bz0, x1, 0.75, bz1, 0.008);
  { const e = 0.003, a = bx0 + e, c = bx1 - e, d = bz0 + e, f = bz1 - e; b.mit(A.blech); for (const [p, q] of [[[a, d], [c, d]], [[c, d], [c, f]], [[c, f], [a, f]], [[a, f], [a, d]]]) b.weg([[p[0], by, p[1]], [q[0], by, q[1]], [q[0], 0.748, q[1]], [p[0], 0.748, p[1]]], [p[0] + q[0] - (bx0 + bx1) / 2, by, p[1] + q[1] - sz]); }
  b.mit(A.stahl).rohr([[sx - 0.2, 0.75, bz0 - 0.08], [sx - 0.2, 1.04, bz0 - 0.08], [sx - 0.2, 1.1, bz0 + 0.08], [sx - 0.2, 1.02, bz0 + 0.16]], 0.018, 6); for (const d of [-0.1, 0.1]) b.bei(sx - 0.2 + d * 1.6, 0.75, bz0 - 0.09, () => { b.mit(d < 0 ? A.rot : A.blau).dose(0.024, 0.05, 8, 0.008); });
  for (let z = z0 + 0.06; z + 0.56 < z1; z += 0.62) { b.mit(A.blech).kasten(x0 - 0.012, 0.15, z, x0, 0.62, z + 0.56, 0.006); b.mit(A.stahlDunkel).kasten(x0 - 0.045, 0.52, z + 0.14, x0 - 0.012, 0.545, z + 0.42, 0.008); }
  // Die Rutsche aus der Rückgabe: Darüber kommen die Tabletts ins Becken
  b.mit(A.blech).weg([[K.x1, RY[0] + 0.01, RG[0] + 0.06], [K.x1, RY[0] + 0.01, RG[1] - 0.06], [bx1 + 0.02, 0.752, RG[1] - 0.06], [bx1 + 0.02, 0.752, RG[0] + 0.06]], [K.x1, -9, sz]);
}
/** Die Wand zum Gästebereich, von der Küche her: Schwingtür, Durchreiche, Rückgabe */
function kWand(b) {
  const x = K.x1, hr = [x + 9, 1, 0];
  kacheln(b, [x, K.z0], [x, T0], 0, H, hr); kacheln(b, [x, T0], [x, T1], TH, H, hr); kacheln(b, [x, T1], [x, O[0]], 0, H, hr); kacheln(b, [x, O[0]], [x, O[1]], 0, OY[0], hr); kacheln(b, [x, O[0]], [x, O[1]], OY[1], H, hr); kacheln(b, [x, O[1]], [x, RG[0]], 0, H, hr); kacheln(b, [x, RG[0]], [x, RG[1]], 0, RY[0], hr); kacheln(b, [x, RG[0]], [x, RG[1]], RY[1], H, hr); kacheln(b, [x, RG[1]], [x, VK], 0, H, hr);
  b.mit(A.birkeZ).kasten(x - 0.07, H, K.z0, x, H + RAND, VK, 0.02);
  rahmen(b, x, T0 - 0.05, T1 + 0.05, 0, TH); rahmen(b, x, O[0], O[1], OY[0], OY[1]); rahmen(b, x, RG[0], RG[1], RY[0], RY[1], A.stahl);
}
function kDecke(b) { const y = H + RAND; b.mit(stoff(0xf1ead6, { leucht: 0.14 })).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]); for (const z of [-1.9, -0.2, 1.5, 3.2]) b.mit(A.birke).kasten(K.x0, y - 0.12, z - 0.07, K.x1, y, z + 0.07, 0.012); }
/** Die Wand im Rücken der Kamera: der Menüplan, Haken mit Schürzen, die Tür zur Anlieferung */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    const t0 = -2.6, t1 = -1.5, th = 2.05, hz = [0, 1, -9];
    kacheln(b, [-K.x1, 0], [t0, 0], 0, H, hz); kacheln(b, [t1, 0], [-K.x0, 0], 0, H, hz); kacheln(b, [t0, 0], [t1, 0], th, H, hz); b.mit(A.birke).kasten(-K.x1, H, 0, -K.x0, H + RAND, 0.07, 0.02);
    b.mit(A.gelb).kasten(t0 - 0.1, 0, -0.05, t0, th + 0.02, 0.06, 0.015); b.kasten(t1, 0, -0.05, t1 + 0.1, th + 0.02, 0.06, 0.015); b.kasten(t0 - 0.1, th, -0.05, t1 + 0.1, th + 0.12, 0.06, 0.018);
    b.mit(A.gruenDunkel).kasten(t0, 0.02, -0.02, t1, th, 0.03, 0.008); b.mit(A.scheibe).kasten(t0 + 0.25, 1.25, 0.03, t1 - 0.25, 1.8, 0.036, 0.004); b.mit(A.stahl).rohr([[t1 - 0.12, 0.95, 0.03], [t1 - 0.12, 0.97, 0.085], [t1 - 0.3, 0.97, 0.085]], 0.014, 6);
    // Menüplan der Woche: Es gibt jeden Tag dasselbe
    b.mit(A.birke).kasten(-0.9, 1.0, 0, 0.9, 2.0, 0.02, 0.006); b.mit(A.papier).kasten(-0.82, 1.08, 0.02, 0.82, 1.92, 0.026, 0); b.mit(A.schwarz); b.bei(0, 1.78, 0.026, () => schrift(b, 'MENÜPLAN', 0.085, 0.002, 0.07, false));
    ['MO', 'DI', 'MI', 'DO', 'FR'].forEach((t, i) => { const y = 1.62 - i * 0.1; b.mit(A.schwarz); b.bei(-0.66, y, 0.026, () => schrift(b, t, 0.05, 0.002, 0.05, false)); b.bei(0.12, y, 0.026, () => schrift(b, 'MENÜ 1', 0.05, 0.002, 0.05, false)); if (i) b.mit(A.gelb).kasten(0.5, y - 0.005, 0.026, 0.74, y + 0.045, 0.028, 0); });
    // Schürzen am Haken
    b.mit(A.stahl).kasten(1.5, 1.62, 0, 2.9, 1.65, 0.03, 0.006); for (const [x, s] of [[1.7, A.weiss], [2.15, A.blau], [2.6, A.weiss]]) { b.mit(A.stahl).kasten(x - 0.012, 1.56, 0.03, x + 0.012, 1.63, 0.06, 0.004); b.mit(s).kasten(x - 0.19, 0.85, 0.03, x + 0.19, 1.58, 0.075, 0.03); }
    // Harasse
    for (const [x, y] of [[3.2, 0], [3.2, 0.31]]) b.bei(x, y, 0.28, () => { b.mit(y ? A.gelb : A.gruenDunkel).kasten(-0.3, 0, -0.22, 0.3, 0.3, 0.22, 0.015); });
  });
}

// ============================================================ Gästebereich ============================================================
export function saal(b) {
  kappe(b, G, K.x1 - K.x0 + 6.4, 7.4, VK, VG); pausenhof(b, K.z0, K.x0 - DX, G.x1);
  gastInnen(b); sWand(b);
  b.bei(-DX, 0, 0, () => { kuecheInnen(b, true); huelle(b, K, VG, -0.01); });
  nurIch(b, 2, sDecke); nurIch(b, 1, sVorderwand);
}
/** Alles im Gästebereich ausser der Wand zur Küche. fremd: von der Küche her durch die Durchreiche gesehen */
function gastInnen(b, fremd = false) {
  bodenflaeche(b, G.x0 + (fremd ? 0.01 : 0), G.z0, G.x1, VG);
  sRueckwand(b); sRechts(b); rollenbahn(b); geschirrwagen(b);
  langtisch(b, ['tisch1', 'tisch2', 'tisch3', 'tisch4'], 0); langtisch(b, ['tisch5', 'tisch6', 'tisch7', 'tisch8'], 1);
  b.bei(3.9, 0, -2.75, () => pflanze(b, 1.5, 6));
  nurIch(b, 2, () => { for (const [x, z] of [[-1.9, -1.2], [1.6, -1.2], [-1.9, 1.3], [1.6, 1.3]]) b.bei(x, H + RAND - 0.02, z, () => lampe(b, 0.34)); });
}
function sRueckwand(b) {
  const z = G.z0, hz = [0, 1, z - 9], [f0, f1, y0, y1] = FS;
  kacheln(b, [G.x0, z], [f0, z], 0, H, hz, A.creme); kacheln(b, [f0, z], [f1, z], 0, y0, hz, A.creme); kacheln(b, [f0, z], [f1, z], y1, H, hz, A.creme); kacheln(b, [f1, z], [G.x1, z], 0, H, hz, A.creme);
  b.mit(A.birke).kasten(G.x0, H, z, G.x1, H + RAND, z + 0.07, 0.02); fenster(b, f0, f1, y0, y1, z, 4);
  // Fensterbank aus Birke mit Lamellen davor, obenauf Pflanzen
  b.mit(A.birke).kasten(-2.2, 0.84, z, 2.6, 0.88, z + 0.3, 0.01); b.mit(A.gruen).kasten(-2.18, 0, z, 2.58, 0.84, z + 0.26, 0.006); for (let x = -2.1; x < 2.5; x += 0.16) b.mit(A.gruenDunkel).kasten(x, 0.1, z + 0.26, x + 0.06, 0.76, z + 0.268, 0);
  b.bei(1.9, 0.88, z + 0.15, () => pflanze(b, 0.9, 3)); b.bei(-1.5, 0.88, z + 0.15, () => pflanze(b, 0.7, 8));
  b.bei(...PL.UHR.s, () => uhr(b));
  // Das Bild vom Berg
  b.bei(-3.5, 1.5, z + 0.012, () => { b.mit(A.birke).kasten(-0.42, 0, 0, 0.42, 0.86, 0.03, 0.01); b.mit(stoff(0x9cc8e2)).kasten(-0.37, 0.05, 0.03, 0.37, 0.81, 0.034, 0); b.mit(A.wiese).kasten(-0.37, 0.05, 0.034, 0.37, 0.2, 0.038, 0); b.mit(stoff(0x8fa0ad)).prisma([[-0.26, 0.2], [0.3, 0.2], [0.06, 0.7]], 0.034, 0.038); b.mit(A.weiss).prisma([[-0.03, 0.52], [0.15, 0.52], [0.06, 0.7]], 0.038, 0.042); b.mit(A.rot).kasten(0.2, 0.62, 0.034, 0.32, 0.76, 0.038, 0.004); });
}
/** Rechts: die gelbe Tür zum Pausenhof (ihre Flügel bewegt die Bühne) und dahinter der Platz */
function sRechts(b) {
  const x = G.x1, hr = [x + 9, 1, 0], [z0, z1] = PL.HOF.z, th = PL.HOF.hoch;
  kacheln(b, [x, G.z0], [x, z0], 0, H, hr, A.creme); kacheln(b, [x, z0], [x, z1], th, H, hr, A.creme); kacheln(b, [x, z1], [x, VG], 0, H, hr, A.creme); b.mit(A.birkeZ).kasten(x - 0.07, H, G.z0, x, H + RAND, VG, 0.02);
  rahmen(b, x, z0, z1, 0, th);
  b.mit(A.hofboden).flaeche([[x, -0.01, 3], [x + 7, -0.01, 3], [x + 7, -0.01, G.z0], [x, -0.01, G.z0]]); kulisse(b, A.himmel, [x + 7, G.z0 - 1], [x + 7, 4], 9, [x + 30, 1, 0]); for (const z of [G.z0 - 1, 4]) kulisse(b, A.dunst, [x, z], [x + 7, z], 9, [x, 1, z * 9]);
  hofbaum(b, x + 4.8, 1.5, 2.3, 42);
  nurIch(b, 1, () => b.bei(x, 0, (z0 + z1) / 2, () => sportplatz(b)));
  b.mit(A.gummi).kasten(x - 0.75, 0, z0 + 0.12, x - 0.1, 0.012, z1 - 0.12, 0.004);
}
/** Die Rollenbahn vor der Durchreiche: von der Schwingtür bis zur Rückgabe. Hinten liegen die Tabletts, vorne hängt das Gerät für die Legi */
function rollenbahn(b) {
  const x0 = G.x0 + 0.006, x1 = -3.72, z0 = PL.BAHN, z1 = 2.7, y = PL.SCHIENE.y, [kx, kz] = PL.SCHIENE.kasseOrt;      // x0: knapp vor der Wand. Bündig flimmerte die Bahn von der Küche her als grauer Streifen durch die Wand
  b.mit(A.stahlDunkel).kasten(x0, 0, z0 + 0.03, x1 - 0.04, 0.1, z1 - 0.03, 0); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, y - 0.07, z0 + 0.03, 0); b.kasten(x0, 0.1, z1 - 0.03, x1, y - 0.07, z1, 0);
  // Vorne: farbige Paneele, dahinter Blech. Das Blech ist in Stücke geteilt, die man sieht (unter, über und zwischen den Paneelen): Ein grosses, fast ganz verdecktes Blech liess das Backen weg, und in den Fugen gähnte ein Loch (Moritz)
  { let a = z0; b.mit(A.stahl).kasten(x1 - 0.03, 0.1, z0, x1, 0.16, z1, 0.004); b.kasten(x1 - 0.03, y - 0.14, z0, x1, y - 0.07, z1, 0.004); for (let z = z0 + 0.1, i = 0; z + 0.76 < z1; z += 0.84, i++) { b.mit(A.stahl).kasten(x1 - 0.03, 0.16, a, x1, y - 0.14, z, 0); b.mit(i % 2 ? A.gelb : A.gruen).kasten(x1, 0.16, z, x1 + 0.012, y - 0.14, z + 0.76, 0.006); a = z + 0.76; } b.mit(A.stahl).kasten(x1 - 0.03, 0.16, a, x1, y - 0.14, z1, 0); }
  b.mit(A.stahl).kasten(x1 - 0.04, y - 0.07, z0, x1, y + 0.012, z1, 0.006); b.kasten(x0, y - 0.07, z0, x0 + 0.04, y + 0.012, z1, 0.006); b.kasten(x0 + 0.04, y - 0.07, z0, x1 - 0.04, y + 0.012, z0 + 0.03, 0.006); b.kasten(x0 + 0.04, y - 0.07, z1 - 0.03, x1 - 0.04, y + 0.012, z1, 0.006);
  b.mit(A.stahlDunkel).kasten(x0 + 0.04, y - 0.075, z0 + 0.03, x1 - 0.04, y - 0.06, z1 - 0.03, 0);
  for (let z = z0 + 0.075; z < z1 - 0.05; z += 0.085) b.bei(x0 + 0.045, y - 0.022, z, () => { b.drehZ(-P2); b.mit(A.blech).dose(0.02, x1 - x0 - 0.09, 6, 0.003); });
  // Das Gerät für die Legi: Hier zahlt jeder selbst
  b.bei(kx + 0.1, y + 0.012, kz, () => { b.mit(A.stahl).rohr([[0.2, 0, 0.34], [0.2, 0.3, 0.34]], 0.014, 6); b.bei(0.2, 0.3, 0.34, () => { b.drehY(P2); b.drehX(-0.5); b.mit(A.schwarz).kasten(-0.1, -0.03, -0.02, 0.1, 0.13, 0.03, 0.01); b.mit(stoff(0x9fe6a8, { leucht: 1.2 })).kasten(-0.075, 0.03, 0.03, 0.075, 0.11, 0.034, 0.004); }); });
}
/** Zwei lange Tische aus Birke: Sitzplätze nur auf der hinteren Seite (von vorne sieht man jedem aufs Tablett), abwechselnd gelbe und grüne Stühle */
function langtisch(b, ids, reihe) {
  const xs = ids.map((id) => S[id].x), x0 = Math.min(...xs) - 0.5, x1 = Math.max(...xs) + 0.5, tz = S[ids[0]].z, z0 = tz - 0.37, z1 = tz + 0.37;
  b.mit(A.stahl); for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.08, z1 - 0.08]) b.rohr([[x, 0, z], [x, TISCH - 0.04, z]], 0.02, 6); b.mit(A.blech).kasten(x0 + 0.08, TISCH - 0.07, z0 + 0.05, x1 - 0.08, TISCH - 0.035, z1 - 0.05, 0.006); b.mit(A.birke).kasten(x0, TISCH - 0.035, z0, x1, TISCH, z1, 0.02);
  ids.forEach((id, i) => b.bei(S[id].x, 0, S[id].z - STUHL + 0.06, () => stuhl(b, (i + reihe) % 2 ? A.gruen : A.gelb, (i + reihe) % 2 ? A.gruenHell : A.gelbHell)));
  // Blumen und Streuer in der Mitte
  b.bei((x0 + x1) / 2 + 0.02, TISCH, tz + 0.2, () => { b.mit(A.stahl).dreh([[0.03, 0], [0.036, 0.02], [0.026, 0.09]], 8, { boden: true }); const r = zufall(7 + reihe); for (let i = 0; i < 6; i++) b.bei((r() - 0.5) * 0.07, 0.13 + r() * 0.04, (r() - 0.5) * 0.07, () => { b.mit(A.bluete); b.kugel(0.024, 0, 0.2, i); }); b.mit(A.blattDunkel).rohr([[0, 0.08, 0], [0, 0.13, 0]], 0.012, 5); });
  b.bei((x0 + x1) / 2 - 0.16, TISCH, tz + 0.22, () => { b.mit(A.weiss).dreh([[0.022, 0], [0.026, 0.01], [0.02, 0.07]], 8, { boden: true }); b.mit(A.stahl).dreh([[0.02, 0.07], [0.016, 0.088], [0, 0.092]], 8); });
}
/** Der Geschirrwagen an der rechten Wand: Tabletts, die niemand braucht, und graue Wannen */
function geschirrwagen(b) {
  const x0 = 3.8, x1 = G.x1 - 0.04, z0 = 0.36, z1 = 2.14;
  b.mit(A.stahl); for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [z0 + 0.02, (z0 + z1) / 2, z1 - 0.02]) b.kasten(x - 0.018, 0.07, z - 0.018, x + 0.018, 1.62, z + 0.018, 0.004); for (const y of [0.2, 0.68, 1.14, 1.6]) b.mit(A.blech).kasten(x0, y, z0, x1, y + 0.022, z1, 0.006);
  for (const [y, z, n] of [[1.162, 0.85, 5], [1.162, 1.65, 3], [0.702, 1.6, 6], [1.622, 0.9, 2]]) b.bei((x0 + x1) / 2, y, z, () => { b.drehY(P2); for (let i = 0; i < n; i++) b.bei((i * 37 % 5 - 2) * 0.004, i * STAPELHOEHE, 0, () => faechertablett(b, i % 2 ? A.blauDunkel : A.blau)); });
  for (const [y, z] of [[0.222, 0.75], [0.222, 1.6], [0.702, 0.8]]) b.bei((x0 + x1) / 2, y, z, () => { b.mit(A.grau).kasten(-0.24, 0, -0.32, 0.24, 0.26, 0.32, 0.02, '+y'); innenwaende(b, -0.226, 0.03, -0.306, 0.226, 0.25, 0.306); b.mit(stoff(0x6f757a)).weg([[-0.22, 0.03, -0.3], [0.22, 0.03, -0.3], [0.22, 0.03, 0.3], [-0.22, 0.03, 0.3]], [0, -9, 0]); });
  for (const x of [x0 + 0.02, x1 - 0.02]) for (const z of [z0 + 0.02, z1 - 0.02]) b.bei(x, 0.04, z, () => { b.drehZ(P2); b.mit(A.gummi).bei(0, -0.015, 0, () => b.dose(0.04, 0.03, 8, 0.008)); });
}
/** Die Wand zur Küche, von den Gästen her: Schwingtür, Durchreiche mit der Tafel darüber, Rückgabe */
function sWand(b) {
  const x = G.x0, hl = [x - 9, 1, 0];
  kacheln(b, [x, VG], [x, RG[1]], 0, H, hl, A.creme); kacheln(b, [x, RG[1]], [x, RG[0]], 0, RY[0], hl, A.creme); kacheln(b, [x, RG[1]], [x, RG[0]], RY[1], H, hl, A.creme); kacheln(b, [x, RG[0]], [x, O[1]], 0, H, hl, A.creme); kacheln(b, [x, O[1]], [x, O[0]], 0, OY[0], hl, A.creme); kacheln(b, [x, O[1]], [x, O[0]], OY[1], H, hl, A.creme); kacheln(b, [x, O[0]], [x, T1], 0, H, hl, A.creme); kacheln(b, [x, T1], [x, T0], TH, H, hl, A.creme); kacheln(b, [x, T0], [x, G.z0], 0, H, hl, A.creme);
  b.mit(A.birkeZ).kasten(x, H, G.z0, x + 0.07, H + RAND, VG, 0.02);
  rahmen(b, x, T0 - 0.05, T1 + 0.05, 0, TH); rahmen(b, x, O[0], O[1], OY[0], OY[1]); rahmen(b, x, RG[0], RG[1], RY[0], RY[1], A.stahl);
  // Tafel über der Durchreiche, Schild über der Rückgabe
  b.bei(x + 0.012, 2.08, 0, () => { b.drehY(P2); b.mit(A.fenster).kasten(-1.2, -0.03, 0, 1.2, 0.36, 0.03, 0.01); b.mit(A.gelbHell); b.bei(-0.6, 0.09, 0.03, () => schrift(b, 'MENÜ 1', 0.17, 0.006, 0.06, false)); b.bei(0.6, 0.09, 0.03, () => schrift(b, 'MENÜ 2', 0.17, 0.006, 0.06, false)); b.mit(A.gelb).kasten(-0.012, 0.02, 0.03, 0.012, 0.31, 0.034, 0); });
  b.bei(x + 0.012, 1.52, (RG[0] + RG[1]) / 2, () => { b.drehY(P2); b.mit(A.gelb).kasten(-0.4, -0.03, 0, 0.4, 0.17, 0.025, 0.008); b.mit(A.schwarz); b.bei(0, 0.03, 0.025, () => schrift(b, 'RÜCKGABE', 0.085, 0.003, 0.05, false)); });
}
/** Decke und Vorderwand eines Raums, wie man sie von nebenan durch die Durchreiche sieht. e: so weit bleibt die Decke vor der gemeinsamen Wand */
function huelle(b, R, vorn, e) {
  const y = H + RAND, x0 = R.x0 + Math.max(0, e), x1 = R.x1 + Math.min(0, e);
  b.mit(stoff(0xf1ead6, { leucht: 0.3 })).weg([[x0, y, R.z0], [x1, y, R.z0], [x1, y, vorn], [x0, y, vorn]], [0, 99, 0]); kacheln(b, [x0, vorn], [x1, vorn], 0, H, [0, 1, vorn + 9]);
}
function sDecke(b) { const y = H + RAND; b.mit(stoff(0xf1ead6, { leucht: 0.14 })).weg([[G.x0, y, G.z0], [G.x1, y, G.z0], [G.x1, y, VG], [G.x0, y, VG]], [0, 99, 0]); for (const z of [-2.2, -0.6, 1.0, 2.6]) b.mit(A.birke).kasten(G.x0, y - 0.12, z - 0.07, G.x1, y, z + 0.07, 0.012); }
/** Die Wand im Rücken der Kamera: Anschlagbrett, Garderobe, Abfall */
function sVorderwand(b) {
  const z = G.z1, hz = [0, 1, z + 9];
  kacheln(b, [G.x0, z], [G.x1, z], 0, H, hz, A.creme); b.mit(A.birke).kasten(G.x0, H, z - 0.07, G.x1, H + RAND, z, 0.02);
  // Anschlagbrett mit Zetteln
  b.mit(A.holz).kasten(-1.6, 1.05, z - 0.03, 0.2, 2.0, z, 0.008); { const r = zufall(12); for (let i = 0; i < 7; i++) { const x = -1.45 + (i % 4) * 0.4 + r() * 0.05, y = 1.15 + Math.floor(i / 4) * 0.42 + r() * 0.05; b.mit([A.papier, A.gelbHell, A.gruenHell, A.weiss][i % 4]).kasten(x, y, z - 0.036, x + 0.28, y + 0.34, z - 0.03, 0); b.mit(A.rot).bei(x + 0.14, y + 0.32, z - 0.04, () => b.kugel(0.014, 0, 0)); } }
  // Garderobe mit einer vergessenen Jacke
  b.mit(A.stahl).kasten(1.2, 1.62, z - 0.06, 2.9, 1.65, z - 0.03, 0.006); for (const x of [1.4, 1.8, 2.2, 2.6]) b.kasten(x - 0.012, 1.56, z - 0.09, x + 0.012, 1.63, z - 0.06, 0.004); b.mit(A.blau).kasten(1.58, 0.95, z - 0.14, 2.02, 1.6, z - 0.06, 0.03);
  // Abfalleimer
  b.bei(3.6, 0, z - 0.3, () => { b.mit(A.gruenDunkel).dreh([[0.2, 0], [0.22, 0.03], [0.22, 0.62]], 12, { boden: true }); b.mit(A.blech).dreh([[0.225, 0.62], [0.21, 0.74], [0.12, 0.84], [0, 0.86]], 12); });
}
