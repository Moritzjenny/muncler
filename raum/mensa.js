// Ort 3, die Mensa der Berufsschule: Küche und Gästebereich. Vorlagen: docs/bilder/orte/03-Mensa/.
// Der Gästebereich liegt rechts neben der Küche (DX weiter rechts). In der gemeinsamen Wand sitzen hinten die Schwingtür, in der Mitte die Durchreiche
// über dem Schöpftisch und vorne die Rückgabe über der Spüle. Jeder Raum zeichnet vom anderen nur, was hinter seiner eigenen Wand liegt.
// Was sich bewegt (Kessel, Schalen, Tabletts, Uhrzeiger, die gelbe Tür zum Pausenhof), baut die Bühne: src/spiel/orte/mensa/buehne.js.
// Möbel und Schilder kommen aus Blender: «gastro» (Grossküchen), «moebel» (überall) und «mensa» (nur hier).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { MENSA } from '../src/gemeinsam/orte/mensa.js';
import { SCHALE, STAPELHOEHE } from '../src/gemeinsam/tablett.js';
import { kappe, nurIch, liegend, profil, umRahmen, gestell, stahlfront, himmelsbogen, himmelsband } from './teile.js';

const PL = MENSA.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DX = K.x1 - G.x0, P2 = Math.PI / 2, KS = PL.KESSEL, W = PL.SCHOEPF;
const H = 2.82, RAND = 0.3;                  // zwölf Kachelreihen hoch, darüber das Birkenholz
const VK = K.z1 + 1.1, VG = G.z1 + 0.16;     // so weit nach vorne reichen die Räume fürs Auge
const T0 = K.tuerZ - K.tuerBreite / 2, T1 = K.tuerZ + K.tuerBreite / 2, TH = 2.05;      // die Schwingtür: von z bis z, so hoch
const O = PL.SCHIENE.durch.z, OY = PL.SCHIENE.durch.y;      // die Durchreiche über dem Schöpftisch: von z bis z, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const RG = [1.96, 2.74], RY = [S.pass1.h, 1.34];    // die Rückgabe über der Spüle
const FK = [-2.95, 2.35, 1.98, 2.7], FS = [-2.5, 2.9, 0.96, 2.5];      // Fenster in Küche und Gästebereich (x0, x1, y0, y1)
const LOECHER = [[T0, T1, 0, TH], [O[0], O[1], OY[0], OY[1]], [RG[0], RG[1], RY[0], RY[1]]];      // alle Öffnungen in der gemeinsamen Wand, von hinten nach vorne
const A = {
  kachel: stoff(0x8fb59a, { art: 'glanz', muster: M.kacheln }), kachelHell: stoff(0xb4d0b4, { art: 'glanz', muster: M.kacheln }), streifen: stoff(0xf4bb2e, { art: 'glanz', muster: M.kacheln }), creme: stoff(0xf4e6b6, { art: 'glanz', muster: M.kacheln }),
  boden: stoff(0x86a48f, { art: 'glanz', muster: M.kacheln }), stahl: stoff(0xa49e95, { art: 'metall', rau: 0.45 }), stahlDunkel: stoff(0x6c6661, { art: 'metall', rau: 0.6 }), fuge: stoff(0x59534e, { art: 'metall', rau: 0.6 }), sockel: stoff(0x2a2826),
  birke: stoff(0xe8bb73, { muster: M.holzX }), birkeZ: stoff(0xe8bb73, { muster: M.holzZ }), lamellen: stoff(0x7ba487, { art: 'glanz', muster: M.bretter }), decke: stoff(0xf1ead6, { leucht: 0.14 }), deckeHell: stoff(0xf1ead6, { leucht: 0.3 }),
  blatt: stoff(0x5aa343, { muster: M.laub }), blattDunkel: stoff(0x3f8236, { muster: M.laub }), lampe: stoff(0xfff4d6, { leucht: 3.4 }),
  // draussen im Pausenhof
  holz: stoff(0xb9824a, { muster: M.holzX }), fenster: stoff(0x36545b), weiss: stoff(0xf6f1e6, { art: 'glanz' }), rot: stoff(0xb53622, { art: 'glanz' }), gelb: stoff(0xf2b21f, { art: 'glanz' }), gruen: stoff(0x86b08e, { art: 'glanz' }),
  wiese: stoff(0x93c356, { leucht: 0.5, muster: M.gras }), weg: stoff(0xe0cfa6, { leucht: 0.5 }), laub: stoff(0x8fc23c, { leucht: 0.45, muster: M.laub }), laubHell: stoff(0xcfdc4e, { leucht: 0.5, muster: M.laub }), laubTief: stoff(0x5aa343, { leucht: 0.3, muster: M.laub }), stamm: stoff(0x6e4a30, { leucht: 0.25 }),
  backstein: stoff(0xb85a40, { leucht: 0.4, muster: M.backstein }), scheibe: stoff(0x6f93a8, { art: 'glanz', leucht: 0.3 }), sims: stoff(0xe9dfc8, { leucht: 0.45 }), hofboden: stoff(0xcdbf9f, { leucht: 0.45 }),
};
/** Die Farben für alles, was aus Blender kommt und sich einfärben lässt */
const T = { gelb: 0xf2b21f, gruen: 0x86b896, gruenTief: 0x55866a, petrol: 0x36545b, blau: 0x517eb0, weiss: 0xe9ece6, grau: 0xa9aca8, wanne: 0x8a9095, rot: 0xb53622, creme: 0xf0e2bd };

// ---------- Bauteile ----------
const NUMMER = ['mensa/nr1', 'mensa/nr2', 'mensa/nr3'];      // die Schilder an den drei Kesseln
/** Himmel über dem Pausenhof ([x0, z0, x1, z1]): am Horizont dunstig hell, darüber blau. Bis zur Kappe für alle, darüber nur für die Ich-Sicht */
function kulisse(b, flaeche) { const h = H + RAND - 0.02; himmelsbogen(b, flaeche, [[-1, 0xc2e1ef], [h, 0x9cd1ee]]); nurIch(b, 1, () => himmelsbogen(b, flaeche, [[h, 0x9cd1ee], [6.5, 0x8ac8ea], [12, 0x74b9e2]])); }
/** Gekachelte Wand über der Strecke a–c am Boden ([x, z]), von y0 bis y1: unten Mint, darüber die gelbe Reihe, oben hell. hinter: ein Punkt hinter der Wand */
function kacheln(b, a, c, y0, y1, hinter, oben = A.kachelHell) {
  for (const [u, v, s] of [[0, 1.175, A.kachel], [1.175, 1.41, A.streifen], [1.41, 9, oben]]) { const p = Math.max(u, y0), q = Math.min(v, y1) + (v > 9 - 1e-6 && y1 >= H - 1e-6 ? 0.04 : 0); if (q - p > 0.002) b.mit(s).weg([[a[0], p, a[1]], [c[0], p, c[1]], [c[0], q, c[1]], [a[0], q, a[1]]], hinter); }
}
const bodenflaeche = (b, x0, z0, x1, z1, s = A.boden, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Fenster in der Wand bei z = 0: petrolgrüner Rahmen, n Felder */
function fenster(b, x0, x1, y0, y1, n) { profil(b, x0, y0, x1, y1, T.petrol); for (let i = 1; i < n; i++) b.bei(x0 + ((x1 - x0) * i) / n, y0 - 0.01, 0, () => b.modell('gastro/sprosse', { ton: T.petrol, auf: { y: y1 - y0 + 0.02, rand: 0.1 } })); }
/** Runde Deckenlampe, hängt bei y = 0. Das Opalglas darin leuchtet */
function lampe(b, g = 0.85) { b.in(() => { b.mass(g, 1, g); b.modell('gastro/deckenlampe'); b.mit(A.lampe).dreh([[0, -0.11], [0.23, -0.1], [0.33, -0.06]], 20); }); }
/** Die Rahmen in der gemeinsamen Wand bei x: Schwingtür, Durchreiche, Rückgabe. seite: wohin sie schauen (−1: nach links in die Küche) */
function rahmen(b, x, seite) {
  b.bei(x, 0, 0, () => { b.drehY(seite * P2); for (const [i, [u, v, y0, y1]] of LOECHER.entries()) profil(b, seite < 0 ? u : -v, i ? y0 + (i === 1 ? 0.03 : 0.012) : null, seite < 0 ? v : -u, y1, i === 2 ? T.grau : T.gelb, 0.14); });
}
/** Topfpflanze, steht auf y = 0. Im Raum stehen nur die Kerne, die Blätter wachsen im Spiel darauf (src/spiel/laub.js). ranken: so viele hängen vorne über die Kante */
function pflanze(b, g = 1, samen = 4, ranken = 0) {
  const r = zufall(samen), kern = (x, y, z, k, i) => b.bei(x * g, y * g, z * g, () => { b.mass(1, 0.82, 1); b.mit(i % 2 ? A.blatt : A.blattDunkel).kugel(k * g, 1, 0.18, i + samen); });
  b.in(() => { b.mass(g); b.modell('moebel/blumentopf'); });
  for (let i = 0; i < 8; i++) { const w = i * 2.4 + samen, a = i ? 0.09 + r() * 0.06 : 0; kern(Math.cos(w) * a, 0.33 - a * 0.7 + r() * 0.1, Math.sin(w) * a, 0.085 + r() * 0.03, i); }
  for (let j = 0; j < ranken; j++) for (let i = 0; i < 3 + (j % 3); i++) kern(-0.14 + (j / Math.max(1, ranken - 1)) * 0.28 + Math.sin(i * 1.4 + j) * 0.02, 0.13 - i * 0.085, 0.14 + Math.min(i, 1) * 0.02, 0.05 - i * 0.004, i + j);
}
/** Schachtel aus Karton, steht auf y = 0 */
const schachtel = (b, breit, hoch, tief) => b.in(() => { b.mass(breit / 0.5, hoch / 0.4, tief / 0.5); b.modell('gastro/karton'); });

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
function pausenhof(b, z, x0, x1, vorn = z) {
  const a = x0 - 6, c = x1 + 6, r = zufall(9);
  b.mit(A.wiese).flaeche([[a, -0.02, z], [c, -0.02, z], [c, -0.02, z - 16], [a, -0.02, z - 16]]); b.mit(A.weg).flaeche([[a, -0.01, z - 5.2], [c, -0.01, z - 5.2], [c, -0.01, z - 6.6], [a, -0.01, z - 6.6]]);
  kulisse(b, [a, z - 16, c, vorn]);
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
  kappe(b, K, H + RAND, { links: 6.4, rechts: G.x1 - G.x0 + 7.4, hinten: 16.8, vorne: VK, schuerze: true }); pausenhof(b, K.z0, K.x0, DX + G.x1);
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
  umRahmen(K.x0, K.x1, H, [FK], (p, q, u, o) => kacheln(b, [p, z], [q, z], u, o, hz));
  b.mit(A.birke).kasten(K.x0, H, z, K.x1, H + RAND, z + 0.07, 0.02); b.bei(0, 0, z, () => fenster(b, f0, f1, y0, y1, 4));
  b.bei(...PL.UHR.k, () => b.modell('mensa/schuluhr'));
  b.bei(1.75, 1.56, z, () => b.modell('gastro/kellen')); b.bei(3.0, 1.52, z, () => b.modell('gastro/hakengelb'));      // Kellen an der Stange über dem Schalenregal, daneben das Tuch
}
/** Ein Kippkessel ohne den Topf (den dreht die Bühne): zwei Ständer mit der Achse, das Handrad, hinten der offene Deckel. Mitte des Topfs: x = 0, z = 0 */
function kesselstand(b, nr) {
  const m = KS.r + 0.115, hinten = -KS.r - 0.04;      // m: die Mitte der Ständer
  for (const s of [-1, 1]) b.bei(s * m, 0, 0, () => { b.mass(s, 1, 1); b.modell('mensa/staender'); });
  b.bei(m, 0.5, 0.3, () => b.modell('mensa/handrad')); b.bei(-m, 0.3, 0.301, () => b.modell(NUMMER[nr - 1]));
  // Hinten verbinden zwei Holme die Ständer. Am oberen hängt der Deckel, offen und leicht nach vorne geneigt
  b.mit(A.stahl).kasten(-m, 0.12, -0.2, m, 0.2, -0.12, 0.01); b.kasten(-m - 0.07, KS.rand - 0.08, hinten - 0.03, m + 0.07, KS.rand - 0.02, hinten + 0.025, 0.01); for (const s of [-1, 1]) b.rohr([[s * m, KS.achse[0] + 0.08, -0.16], [s * m, KS.rand - 0.05, hinten]], 0.028, 8);
  b.bei(0, KS.rand + 0.02, hinten, () => { b.drehX(-P2 + 0.12); b.schieb(0, 0, KS.r + 0.02); b.modell('mensa/kesseldeckel'); });
}
/** Der Wagen, auf dem die Schale vor dem Kessel steht: Ihr Rand liegt auf dem Rahmen */
function schalenwagen(b) {
  const w = SCHALE.b + 0.018, t = SCHALE.t + 0.018, y = KS.hoch - 0.006, e = 0.014;
  for (const [x, z] of [[-w, -t], [w, -t], [w, t], [-w, t]]) { b.mit(A.stahl).kasten(x - e, 0.075, z - e, x + e, y - 0.026, z + e, 0.004); b.bei(x, 0, z, () => { b.mass(0.78); b.modell('gastro/rolle'); }); }
  b.mit(A.stahl); b.kasten(-w - e, y - 0.026, -t - e, w + e, y, -t + e, 0.004); b.kasten(-w - e, y - 0.026, t - e, w + e, y, t + e, 0.004); b.kasten(-w - e, y - 0.026, -t + e, -w + e, y, t - e, 0.004); b.kasten(w - e, y - 0.026, -t + e, w + e, y, t - e, 0.004);
  liegend(b, 'stahlplatte', -w, -t, w, t, 0.125, null, 0.05);
}
/** Links: Gestell mit Töpfen, Kühlschrank (Hackbällchen), Tiefkühltruhe (Erbsen), Säcke mit Kartoffelflocken, Schachteln mit Penne */
function kLinks(b, v = VK) {
  const x0 = K.x0, x1 = -3.08, hl = [x0 - 9, 1, 0], vorrat = (id, fn) => b.bei(x0, 0, S[id].z, () => { b.drehY(P2); b.mass(1, 1, 1.13); fn(); });
  kacheln(b, [x0, v], [x0, K.z0], 0, H, hl); b.mit(A.birkeZ).kasten(x0, H, K.z0, x0 + 0.07, H + RAND, v, 0.02);
  gestell(b, x0 + 0.03, -2.96, x1, -2.06, 1.5, [0.26, 0.88, 1.5]);
  for (const [x, y, z, g] of [[-3.55, 0.26, -2.5, 1.25], [-3.6, 0.88, -2.64, 1.02], [-3.42, 0.88, -2.25, 0.68], [-3.55, 1.5, -2.5, 1.1]]) b.bei(x, y, z, () => { b.drehY(z * 3); b.mass(g); b.modell('gastro/stahltopf'); });
  vorrat('hackball', () => b.modell('gastro/kuehlschrankstahl')); vorrat('erbse', () => b.modell('gastro/truhe', { ton: T.weiss }));
  // Eine Palette mit Säcken (Kartoffelflocken), eine mit Schachteln (Penne)
  b.bei(-3.54, 0, S.stock.z, () => { b.modell('gastro/palette'); const r = zufall(3); for (let i = 0; i < 5; i++) b.bei((r() - 0.5) * 0.04, 0.2 + i * 0.152, 0.4 + (r() - 0.5) * 0.04, () => { b.drehY((r() - 0.5) * 0.1); b.drehX(-P2); b.mass(2.3, 2.08, 0.88); b.modell('mensa/flockensack'); }); });
  b.bei(-3.54, 0, S.penne.z, () => { b.modell('gastro/palette'); for (const [x, y, z, w] of [[-0.02, 0.12, -0.2, 0.04], [0, 0.12, 0.22, -0.05], [-0.01, 0.45, -0.18, -0.06], [0.01, 0.45, 0.23, 0.05]]) b.bei(x, y, z, () => { b.drehY(P2 + w); schachtel(b, 0.38, 0.33, 0.74); }); });
  b.bei(x0, 2.0, 1.1, () => { b.drehY(P2); b.modell('mensa/bildberg'); });
}
/** Das Gestell mit den leeren Schalen */
function schalenregal(b) {
  const h = S.schalen.h - 0.025; gestell(b, 1.32, K.z0 + 0.02, 2.18, -2.32, h, [0.225, 0.545, h]);
  for (const [y, n] of [[h, 5], [0.225, 3], [0.545, 3]]) for (let i = 0; i < n; i++) b.bei(S.schalen.x, y + SCHALE.h + i * 0.028, S.schalen.z, () => b.modell('mensa/gnschale'));
}
/** Der Schöpftisch an der Durchreiche: vier Becken für die Schalen, darunter das Fach für die Reserve, an beiden Enden ein gelber Schrank */
function schoepftisch(b) {
  const x0 = 3.10, x1 = K.x1 - 0.004, z0 = -1.35, z1 = 1.35, top = S.pass1.h, dick = 0.045, e = 0.004, bx0 = W.x - SCHALE.b - e, bx1 = W.x + SCHALE.b + e, by = top - 0.235, ry = W.reserve - SCHALE.h, q = 0.25;      // q: so breit sind die Schränke
  // Die Platte in Streifen um die Becken herum
  liegend(b, 'stahlplatte', x0 - 0.02, z0, bx0 + 0.006, z1, top, null, 0.03); liegend(b, 'stahlplatte', bx1 - 0.006, z0, x1, z1, top, null, 0.08);
  let a = z0; for (const z of [...W.z, 9]) { const c = z === 9 ? z1 : z - SCHALE.t - e; liegend(b, 'stahlplatte', bx0, a, bx1, c, top, null, 0.03); a = z + SCHALE.t + e; }
  for (const z of W.z) {
    const t = SCHALE.t + e; b.bei(W.x, top, z + t + 0.03, () => { b.drehX(-P2); b.modell('gastro/becken', { auf: { x: bx1 - bx0 + 0.06, y: 2 * t + 0.06, rand: 0.15, kern: 0.05 } }); });
    b.mit(A.stahlDunkel).kasten(bx0 - 0.012, by, z - t - 0.012, bx1 + 0.012, top - dick, z + t + 0.012, 0, '+y');      // von unten sieht man die Wannen auch
  }
  // Unterbau: Beine, das Fach für die Reserve, die Rückwand zur Bahn hin, an den Enden die Schränke
  b.mit(A.sockel).kasten(x0 + 0.05, 0, z0 + 0.03, x1 - 0.03, 0.08, z1 - 0.03, 0, '-y'); b.mit(A.stahl).kasten(x1 - 0.03, 0.08, z0, x1, top - dick, z1, 0, '-y+y+x'); liegend(b, 'stahlplatte', x0 + 0.03, z0 + q, x1 - 0.03, z1 - q, ry, null, 0.08);
  for (const z of [-0.54, 0, 0.54]) b.bei(x0 + 0.026, 0, z, () => b.modell('gastro/stahlbein', { auf: { y: top - dick, rand: 0.12 } }));
  for (const [u, v] of [[z0, z0 + q], [z1 - q, z1]]) { b.mit(A.stahl).kasten(x0, 0.08, u, x1 - 0.03, top - dick, v, 0, '-y+y+x'); b.bei(x0, 0.1, (u + v) / 2, () => { b.drehY(-P2); b.mass((q - 0.03) / 0.6, (top - dick - 0.12) / 0.52, 1); b.modell('gastro/lacktuer', { ton: T.gelb }); }); }
  b.bei(x0 - 0.045, top - 0.075, 1.225, () => { b.drehY(-P2); b.mass(0.8, 0.8, 1); b.modell('gastro/tuchgelb'); });
}
/** Vorne rechts: die Spüle mit offenem Becken, darüber die Rückgabe mit ihrer Rutsche */
function spuele(b, v = VK) {
  const x0 = 3.05, x1 = K.x1 - 0.004, z0 = 1.8, z1 = Math.min(VK - 0.6, v - 0.02), h = 0.75, sx = S.spuele.x, sz = S.spuele.z, bx0 = sx - 0.36, bx1 = sx + 0.36, bz0 = sz - 0.37, bz1 = sz + 0.37;      // x1: knapp vor der Wand, sonst flimmern Wand und Rückseite ineinander (Moritz: «Clipping an der Wand neben der Rückgabe»)
  b.mit(A.sockel).kasten(x0 + 0.06, 0, z0 + 0.03, x1, 0.1, z1 - 0.03, 0, '-y+y+x'); b.mit(A.stahl).weg([[x0, 0.1, z0], [x1, 0.1, z0], [x1, h - 0.04, z0], [x0, h - 0.04, z0]], [sx, 0.4, z0 + 9]);
  b.bei(x0, 0, 0, () => { b.drehY(-P2); stahlfront(b, z0, z1, 0.1, h - 0.04, 3, A.fuge); });
  liegend(b, 'stahlplatte', x0 - 0.02, z0 - 0.02, x1, bz0, h, null, 0.08); liegend(b, 'stahlplatte', x0 - 0.02, bz1, x1, z1 + 0.02, h, null, 0.08); for (const [a, c] of [[x0 - 0.02, bx0 + 0.01], [bx1 - 0.01, x1]]) liegend(b, 'stahlplatte', a, bz0, c, bz1, h, null, 0.03);
  b.bei(sx, h, bz1 + 0.03, () => { b.drehX(-P2); b.modell('gastro/becken', { auf: { x: bx1 - bx0 + 0.06, y: bz1 - bz0 + 0.06, rand: 0.15, kern: 0.06 } }); });
  b.bei(sx - 0.16, h, bz0 - 0.065, () => b.modell('gastro/hahn'));
  b.mit(A.stahl).weg([[K.x1, RY[0] + 0.01, RG[0] + 0.02], [K.x1, RY[0] + 0.01, RG[1] - 0.02], [bx1 + 0.02, h + 0.006, RG[1] - 0.02], [bx1 + 0.02, h + 0.006, RG[0] + 0.02]], [K.x1, -9, sz]);      // die Rutsche aus der Rückgabe: Darüber kommen die Tabletts ins Becken
}
/** Die Wand zum Gästebereich, von der Küche her: Schwingtür, Durchreiche, Rückgabe */
function kWand(b) {
  const x = K.x1, hr = [x + 9, 1, 0]; umRahmen(K.z0, VK, H, LOECHER, (p, q, u, o) => kacheln(b, [x, p], [x, q], u, o, hr));
  b.mit(A.birkeZ).kasten(x - 0.07, H, K.z0, x, H + RAND, VK, 0.02); rahmen(b, x, -1);
}
function kDecke(b) { const y = H + RAND; b.mit(A.decke).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]); for (const z of [-2.1, 0.3, 2.7]) b.mit(A.birke).kasten(K.x0, y - 0.12, z - 0.07, K.x1, y, z + 0.07, 0.012, '+y'); }
/** Die Wand im Rücken der Kamera: der Menüplan, Kochjacken am Haken, die Tür zur Anlieferung */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    const t0 = -2.6, t1 = -1.5, th = 2.05, m = (t0 + t1) / 2, hz = [0, 1, -9];
    umRahmen(-K.x1, -K.x0, H, [[t0, t1, 0, th]], (p, q, u, o) => kacheln(b, [p, 0], [q, 0], u, o, hz)); b.mit(A.birke).kasten(-K.x1, H, 0, -K.x0, H + RAND, 0.07, 0.02);
    profil(b, t0, null, t1, th, T.gelb); b.bei(m, 0.005, -0.05, () => b.modell('gastro/stahltuer', { ton: T.gruenTief, auf: { x: t1 - t0, rand: 0.2, kern: 0.24 } })); b.bei(m, 0, 0.5, () => b.modell('gastro/fussmatte')); b.bei(m, th + 0.27, 0, () => b.modell('gastro/notausgang', { leucht: 0.5 }));
    b.bei(0, 1.55, 0, () => b.modell('mensa/menueplan'));      // Es gibt jeden Tag dasselbe
    b.mit(A.stahl).kasten(1.36, 1.69, 0, 2.94, 1.73, 0.02, 0.006); for (const x of [1.72, 2.58]) b.bei(x, 1.71, 0.02, () => b.modell('moebel/kochjacke')); b.bei(2.15, 1.71, 0.01, () => b.modell('gastro/hakengelb'));
    for (const [x, y, f] of [[3.3, 0, T.gruen], [3.3, 0.3, T.gelb], [-3.4, 0, T.gelb]]) b.bei(x, y, 0.24, () => b.modell('gastro/harass', { ton: f }));
  });
}

// ============================================================ Gästebereich ============================================================
export function saal(b) {
  kappe(b, G, H + RAND, { links: K.x1 - K.x0 + 6.4, rechts: 7.4, hinten: 16.8, vorne: VK, vorneRechts: VG, schuerze: true }); pausenhof(b, K.z0, K.x0 - DX, G.x1, 4);
  gastInnen(b); sWand(b);
  b.bei(-DX, 0, 0, () => { kuecheInnen(b, true); huelle(b, K, VG, -0.01); });
  nurIch(b, 2, sDecke); nurIch(b, 1, sVorderwand);
}
/** Alles im Gästebereich ausser der Wand zur Küche. fremd: von der Küche her durch die Durchreiche gesehen */
function gastInnen(b, fremd = false) {
  bodenflaeche(b, G.x0 + (fremd ? 0.01 : 0), G.z0, G.x1, VG);
  sRueckwand(b); sRechts(b); rollenbahn(b); geschirrwagen(b);
  langtisch(b, ['tisch1', 'tisch2', 'tisch3', 'tisch4'], 0); langtisch(b, ['tisch5', 'tisch6', 'tisch7', 'tisch8'], 1);
  b.bei(3.9, 0, -2.75, () => pflanze(b, 1.75, 6));
  nurIch(b, 2, () => { for (const [x, z] of [[-1.9, -1.2], [1.6, -1.2], [-1.9, 1.3], [1.6, 1.3]]) b.bei(x, H + RAND - 0.02, z, () => lampe(b, 0.95)); });
}
function sRueckwand(b) {
  const z = G.z0, hz = [0, 1, z - 9], [f0, f1, y0, y1] = FS;
  umRahmen(G.x0, G.x1, H, [FS], (p, q, u, o) => kacheln(b, [p, z], [q, z], u, o, hz, A.creme));
  b.mit(A.birke).kasten(G.x0, H, z, G.x1, H + RAND, z + 0.07, 0.02); b.bei(0, 0, z, () => fenster(b, f0, f1, y0, y1, 4));
  // Fensterbank aus Birke, darunter grüne Bretter, obenauf Pflanzen
  b.mit(A.sockel).kasten(-2.18, 0, z, 2.58, 0.08, z + 0.2, 0, '-y+y-z'); b.mit(A.lamellen).kasten(-2.18, 0.08, z, 2.58, 0.85, z + 0.26, 0, '-y+y-z'); liegend(b, 'birkenplatte', -2.22, z, 2.62, z + 0.31, 0.88, null, 0.08);
  b.bei(1.9, 0.88, z + 0.16, () => pflanze(b, 0.95, 3, 6)); b.bei(-1.5, 0.88, z + 0.16, () => pflanze(b, 0.8, 8));
  b.bei(...PL.UHR.s, () => b.modell('mensa/schuluhr')); b.bei(-3.5, 1.94, z, () => b.modell('mensa/bildberg'));
}
/** Rechts: die gelbe Tür zum Pausenhof (ihre Flügel bewegt die Bühne) und dahinter der Platz */
function sRechts(b) {
  const x = G.x1, hr = [x + 9, 1, 0], [z0, z1] = PL.HOF.z, th = PL.HOF.hoch, m = (z0 + z1) / 2;
  umRahmen(G.z0, VG, H, [[z0, z1, 0, th]], (p, q, u, o) => kacheln(b, [x, p], [x, q], u, o, hr, A.creme)); b.mit(A.birkeZ).kasten(x - 0.07, H, G.z0, x, H + RAND, VG, 0.02);
  b.bei(x, 0, 0, () => { b.drehY(-P2); profil(b, z0, null, z1, th, T.gelb, 0.14); });
  b.mit(A.hofboden).flaeche([[x, -0.01, 3], [x + 7, -0.01, 3], [x + 7, -0.01, G.z0], [x, -0.01, G.z0]]); himmelsband(b, [x + 6, 3.9], [x, 3.9], [x, 1, 9], [[-1, 0xc2e1ef], [H + RAND - 0.02, 0x9cd1ee]]);
  hofbaum(b, x + 4.8, 1.5, 2.3, 42);
  nurIch(b, 1, () => b.bei(x, 0, m, () => sportplatz(b)));
  b.bei(x - 0.44, 0, m, () => { b.drehY(P2); b.modell('gastro/fussmatte', { auf: { x: 0.9, rand: 0.1 } }); });
}
/** Die Rollenbahn vor der Durchreiche: von der Schwingtür bis zur Rückgabe. Hinten liegen die Tabletts, vorne steht das Gerät für die Legi */
function rollenbahn(b) {
  const x0 = G.x0 + 0.006, x1 = -3.72, z0 = PL.BAHN, z1 = 2.7, y = PL.SCHIENE.y, [kx, kz] = PL.SCHIENE.kasseOrt, n = Math.round((z1 - z0) / 0.51), l = (z1 - z0) / n;      // x0: knapp vor der Wand. Bündig flimmerte die Bahn von der Küche her als grauer Streifen durch die Wand
  b.mit(A.sockel).kasten(x0, 0, z0 + 0.03, x1 - 0.06, 0.1, z1 - 0.03, 0, '-y+y-x'); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, y - 0.06, z1, 0, '-y+y-x+x'); b.mit(A.stahlDunkel).flaeche([[x0, y - 0.068, z1], [x1, y - 0.068, z1], [x1, y - 0.068, z0], [x0, y - 0.068, z0]]);
  b.bei(x1, 0, 0, () => { b.drehY(P2); stahlfront(b, -z1, -z0, 0.1, y - 0.06, 7, A.fuge); });
  for (let i = 0; i < n; i++) b.bei((x0 + x1) / 2, y, z0 + (i + 0.5) * l, () => { b.mass((x1 - x0) / 0.67, 1, l / 0.51); b.modell('gastro/rollenbahn'); });
  b.bei(kx + 0.3, y + 0.012, kz + 0.34, () => { b.drehY(P2); b.modell('mensa/legigeraet'); });      // Hier zahlt jeder selbst
}
/** Zwei lange Tische aus Birke: Sitzplätze nur auf der hinteren Seite (von vorne sieht man jedem aufs Tablett), abwechselnd gelbe und grüne Stühle */
function langtisch(b, ids, reihe) {
  const xs = ids.map((id) => S[id].x), x0 = Math.min(...xs) - 0.5, x1 = Math.max(...xs) + 0.5, tz = S[ids[0]].z, z0 = tz - 0.37, z1 = tz + 0.37, mx = (x0 + x1) / 2, u = TISCH - 0.036;
  for (const x of [x0 + 0.1, mx, x1 - 0.1]) for (const z of [z0 + 0.08, z1 - 0.08]) b.bei(x, 0, z, () => b.modell('gastro/stahlbein', { auf: { y: u - 0.01, rand: 0.12 } }));
  b.mit(A.stahl); for (const z of [z0 + 0.08, z1 - 0.08]) b.kasten(x0 + 0.1, u - 0.05, z - 0.015, x1 - 0.1, u, z + 0.015, 0, '+y-x+x'); for (const x of [x0 + 0.1, x1 - 0.1]) b.kasten(x - 0.015, u - 0.05, z0 + 0.08, x + 0.015, u, z1 - 0.08, 0, '+y-z+z'); liegend(b, 'birkenplatte', x0, z0, x1, z1, TISCH);
  ids.forEach((id, i) => b.bei(S[id].x, 0, S[id].z - STUHL + 0.06, () => b.modell('gastro/stuhl', { ton: (i + reihe) % 2 ? T.gruen : T.gelb })));
  b.bei(mx + 0.04, TISCH, tz + 0.17, () => { b.drehY(reihe * 2 + 0.4); b.modell('mensa/blumen'); }); b.bei(mx - 0.13, TISCH, tz + 0.2, () => { b.drehY(0.15); b.modell('gastro/servietten'); }); b.bei(mx - 0.04, TISCH, tz + 0.29, () => b.modell('gastro/salz'));
}
/** Der Geschirrwagen an der rechten Wand: Tabletts, die niemand braucht, und graue Wannen */
function geschirrwagen(b) {
  const x0 = 3.8, x1 = G.x1 - 0.04, z0 = 0.36, z1 = 2.14, mx = (x0 + x1) / 2; gestell(b, x0, z0, x1, z1, 1.62, [0.24, 0.7, 1.16, 1.62], { rollen: true, mitte: [(z0 + z1) / 2] });
  for (const [y, z, n] of [[1.16, 0.85, 5], [1.16, 1.65, 3], [0.7, 1.6, 6], [1.62, 0.9, 2]]) b.bei(mx, y, z, () => { b.drehY(P2); for (let i = 0; i < n; i++) b.bei((i * 37 % 5 - 2) * 0.004, i * STAPELHOEHE, 0, () => b.modell('faechertablett', { ton: T.blau })); });
  for (const [y, z] of [[0.24, 0.8], [0.24, 1.68], [0.7, 0.8]]) b.bei(mx, y, z, () => b.modell('gastro/wanne', { ton: T.wanne }));
}
/** Die Wand zur Küche, von den Gästen her: Schwingtür, Durchreiche mit der Tafel darüber, Rückgabe */
function sWand(b) {
  const x = G.x0, hl = [x - 9, 1, 0]; umRahmen(VG, G.z0, H, LOECHER.map(([u, v, a, c]) => [v, u, a, c]).reverse(), (p, q, u, o) => kacheln(b, [x, p], [x, q], u, o, hl, A.creme));
  b.mit(A.birkeZ).kasten(x, H, G.z0, x + 0.07, H + RAND, VG, 0.02); rahmen(b, x, 1);
  b.bei(x, 2.24, 0, () => { b.drehY(P2); b.modell('mensa/menuetafel'); }); b.bei(x, 1.6, (RG[0] + RG[1]) / 2, () => { b.drehY(P2); b.modell('mensa/rueckgabe'); });
}
/** Decke und Vorderwand eines Raums, wie man sie von nebenan durch die Durchreiche sieht. e: so weit bleibt die Decke vor der gemeinsamen Wand */
function huelle(b, R, vorn, e) {
  const y = H + RAND, x0 = R.x0 + Math.max(0, e), x1 = R.x1 + Math.min(0, e);
  b.mit(A.deckeHell).weg([[x0, y, R.z0], [x1, y, R.z0], [x1, y, vorn], [x0, y, vorn]], [0, 99, 0]); kacheln(b, [x0, vorn], [x1, vorn], 0, H, [0, 1, vorn + 9]);
  b.mit(A.birke).weg([[x0, H, vorn], [x1, H, vorn], [x1, y, vorn], [x0, y, vorn]], [0, 1, vorn + 9]);      // das Birkenholz über den Kacheln: Ohne das klaffte dort ein Spalt mit Himmel
}
function sDecke(b) { const y = H + RAND; b.mit(A.decke).weg([[G.x0, y, G.z0], [G.x1, y, G.z0], [G.x1, y, VG], [G.x0, y, VG]], [0, 99, 0]); for (const z of [-2.45, 0.05, 2.55]) b.mit(A.birke).kasten(G.x0, y - 0.12, z - 0.07, G.x1, y, z + 0.07, 0.012, '+y'); }
/** Die Wand im Rücken der Kamera: Anschlagbrett, die Schränke der Lernenden, Heizung, Abfall */
function sVorderwand(b) {
  const z = G.z1; kacheln(b, [G.x0, z], [G.x1, z], 0, H, [0, 1, z + 9], A.creme); b.mit(A.birke).kasten(G.x0, H, z - 0.07, G.x1, H + RAND, z, 0.02);
  b.bei(0, 0, z, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links und z in den Raum
    b.bei(0.7, 1.6, 0, () => b.modell('mensa/anschlagbrett')); for (const x of [0.28, 1.08]) b.bei(x, 0.12, 0, () => b.modell('gastro/heizkoerper', { ton: T.creme }));
    for (let i = 0; i < 6; i++) b.bei(-3.2 + i * 0.45, 0, 0, () => b.modell('gastro/spind', { ton: [T.gelb, T.gruen, T.blau][i % 3] })); b.bei(-3.85, 0, 0.3, () => b.modell('gastro/abfalleimer', { ton: T.gruenTief }));
  });
}
