// Ort 4, «Goldener Ochsen»: Küche und Stube der Dorfbeiz. Vorlagen: docs/bilder/orte/04-Goldener-Ochsen/.
// Wie im Finale liegt die Stube hinter der Rückwand der Küche und die Küche vor der Stube (unten im Bild). Jeder Raum baut vom anderen nur eine Kulisse,
// und die endet an der eigenen Wand. Draussen ist später Nachmittag: Wiese, Hügel, Kirchturm. Was draussen steht, bleibt unter der dunklen Kappe (aussen),
// damit im Blick von oben nichts über die Wände ragt. Lampen und Decken sieht nur die Ich-Sicht (nurIch).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { OCHSEN } from '../src/gemeinsam/orte/ochsen.js';
import { F } from './farben.js';
import { aussen, kiste, tellerstapel, topf, haengepfanne, haengelampe, pfeffermuehle, kerze, nurIch, himmelsband } from './teile.js';
import { schrift } from './schrift.js';

const PL = OCHSEN.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, P2 = Math.PI / 2;
const H = 2.6, RAND = 0.24, OBEN = H + RAND, TAEFER = 0.98, TH = 2.05, WAND = 0.16;      // Wand bis unter das Holzband, das Band, die Decke; so hoch reicht das Täfer; Türhöhe; Dicke des Sockels vorne in der Stube
const VK = K.z1 + 1.1, V = G.z1 + WAND;                                                  // so weit nach vorne reicht die Küche fürs Auge; hinter dem Sockel der Stube beginnt die Küche
const T0 = K.tuer - K.tuerBreite / 2, T1 = K.tuer + K.tuerBreite / 2;                      // die Schwingtür in der Rückwand der Küche
const PASS = [-0.25, 2.1, 0.76, 1.78];                                                    // die Durchreiche in der rechten Küchenwand: von z, bis z, von y, bis y
const LUKE = [PL.DURCHREICHE[0] + 0.03, PL.DURCHREICHE[2] - 0.03, 0.745, 1.78];           // dieselbe in der Stube, vorne: von x, bis x, von y, bis y
const EIN = [PL.EINGANG.at(-1)[0] - 0.58, PL.EINGANG.at(-1)[0] + 0.58];                    // der Eingang in der Rückwand der Stube
const FENSTER = [[-3.45, -2.35], [-1.45, -0.35]], FY = [1.12, 2.02], FZ = [-2.0, -0.9];   // Fenster in der Rückwand (von x, bis x), ihre Höhe, und das Fenster in der rechten Wand (von z, bis z)
const A = {
  putz: stoff(0xf3e4c6, { muster: M.putz }), decke: stoff(0xf4e6cb, { leucht: 0.14, muster: M.putz }), taefer: stoff(0x7d4a29, { muster: M.bretter }), balken: stoff(0x5b3520, { muster: M.holzX }), balkenZ: stoff(0x5b3520, { muster: M.holzZ }),
  leiste: stoff(0x6b3e22, { muster: M.holzX }), leisteZ: stoff(0x6b3e22, { muster: M.holzZ }), diele: [0.9, 0.96, 1, 1.05, 1.1].map((h) => stoff([0.64 * h, 0.42 * h, 0.235 * h], { muster: M.holzX })),
  salbei: stoff(0x6f9560), salbeiHell: stoff(0x86ab72), salbeiDunkel: stoff(0x4f7347), platte: stoff(0xdba865, { muster: M.holzX }), platteZ: stoff(0xdba865, { muster: M.holzZ }), stuhl: stoff(0x9a5a2e, { muster: M.holzX }), herz: stoff(0x4a2a18),
  tischholz: stoff(0x8a4f2a, { muster: M.holzX }), bank: stoff(0x7a4526, { muster: M.holzX }), bankZ: stoff(0x7a4526, { muster: M.holzZ }), polster: stoff(0x2f6b45), buffet: stoff(0x6e3f24, { muster: M.bretter }), buffetFeld: stoff(0x82502e, { muster: M.holzX }),
  eisen: stoff(0x2a2625, { art: 'glanz' }), eisenMatt: stoff(0x1f1c1c), ring: stoff(0x4a4442, { art: 'metall', rau: 0.6 }), russ: stoff(0x191615),
  ofen: stoff(0x2c7046, { art: 'glanz' }), ofenHell: stoff(0x3c8a58, { art: 'glanz' }), ofenDunkel: stoff(0x1d4e31, { art: 'glanz' }), glut: stoff(0xff8a2a, { leucht: 2.6 }), glutHell: stoff(0xffd060, { leucht: 3.2 }),
  karoRot: stoff(0xc8332c), karoRosa: stoff(0xe58b82), karoWeiss: stoff(0xf8f0e2), tuer: stoff(0x2c5237, { art: 'glanz' }), tuerHell: stoff(0x3a6a48, { art: 'glanz' }), rahmen: stoff(0xb9742f, { muster: M.holzX }), passholz: stoff(0xe0a23a, { art: 'glanz' }),
  steingut: stoff(0xe6dcc6, { art: 'glanz' }), blau: stoff(0x3f5f9a, { art: 'glanz' }), mus: stoff(0xe9b84a, { art: 'glanz' }), hoernli: stoff(0xf0d488), blech: stoff(0xb9b2a6, { art: 'metall', rau: 0.5 }), dose: stoff(0xb6392c, { art: 'glanz' }),
  wurst: stoff(0xc98a6a, { art: 'glanz' }), zwiebel: stoff(0xc9762c, { art: 'glanz' }), rinde: stoff(0x6a4a30), scheit: stoff(0xdcb47c), korb: stoff(0xc19552), korbDunkel: stoff(0x8f6a34),
  glas: stoff(0xdcecec, { art: 'glanz' }), flasche: stoff(0x2f6a3c, { art: 'glanz' }), ton: stoff(0xb86a3c), erde: stoff(0x3a2a20), blatt: stoff(0x4f9a3b, { muster: M.laub }), blattDunkel: stoff(0x3a7c33, { muster: M.laub }), bluete: stoff(0xe2322c, { leucht: 0.25, muster: M.bluete }),
  loden: stoff(0x4a5a3c), hut: stoff(0x3d5a36), filz: stoff(0x6a2a24), tafel: stoff(0x232b28), kreide: stoff(0xf2ecdc), karte: stoff(0xfaf5e8), brezel: stoff(0xb8732e, { art: 'glanz' }), laeufer: stoff(0xa3262c, { muster: M.teppich }), laeuferRand: stoff(0xd9a23a),
  himmelOben: stoff(0x9fcfe8, { leucht: 1.2 }), himmelMitte: stoff(0xd3e6dc, { leucht: 1.2 }), himmelUnten: stoff(0xffe3ac, { leucht: 1.25 }), berg: stoff(0x8fa9bb, { leucht: 0.75 }), schnee: stoff(0xf3f3f0, { leucht: 0.9 }),
  huegel: stoff(0x86b45c, { leucht: 0.6 }), huegelNah: stoff(0x5f9a4c, { leucht: 0.5, muster: M.gras }), wiese: stoff(0x7fb052, { leucht: 0.42, muster: M.gras }), kies: stoff(0xdcc496, { leucht: 0.4 }), haus: stoff(0xf4ead4, { leucht: 0.7 }), dach: stoff(0xb5482c, { leucht: 0.5 }),
  baum: stoff(0x4a8a3c, { leucht: 0.4, muster: M.laub }), baumHerbst: stoff(0xe09a2c, { leucht: 0.5, muster: M.laub }), stamm: stoff(0x6a4a30, { leucht: 0.3 }), zaun: stoff(0xb98a56, { leucht: 0.35 }),
  stube: stoff(0xf3dcae, { leucht: 0.5 }), stubeHolz: stoff(0x7d4a29, { leucht: 0.3 }), bildHimmel: stoff(0xbfdcee), bildWiese: stoff(0x8ab85e), ochs: stoff(0x8a5a36),
};
const karo = (i, j) => (i % 2 && j % 2 ? A.karoRot : (i + j) % 2 ? A.karoRosa : A.karoWeiss);

// ---------- Bauteile ----------
/** Riemenboden: Dielen entlang x, jede ein wenig anders getönt, die Stösse versetzt */
function dielen(b, x0, z0, x1, z1, samen, y = 0) {
  const r = zufall(samen), w = 0.23;
  for (let z = z0; z < z1 - 0.001; z += w) { const e = Math.min(z1, z + w); let x = x0 - r() * 1.4; while (x < x1) { const l = 1.4 + r() * 1.4, a = Math.max(x0, x), c = Math.min(x1, x + l); if (c - a > 0.01) b.mit(A.diele[Math.floor(r() * A.diele.length)]).flaeche([[a, y, e], [c, y, e], [c, y, z], [a, y, z]]); x += l; } }
}
/** Wand über der Strecke a–c am Boden ([x, z]): unten Täfer, darüber Putz bis an die Decke. hinter: ein Punkt hinter der Wand. offen: [[von, bis, y0, y1], …] in Metern ab a: Dort bleibt sie offen */
function mauer(b, a, c, hinter, offen = [], unten = A.taefer, oben = A.putz) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ort = (t) => [a[0] + ((c[0] - a[0]) * t) / l, a[1] + ((c[1] - a[1]) * t) / l], schnitte = [...new Set([0, l, ...offen.flatMap((o) => [o[0], o[1]])])].sort((x, y) => x - y);
  for (let i = 1; i < schnitte.length; i++) {
    const u = schnitte[i - 1], v = schnitte[i], o = offen.find((o) => o[0] <= u + 1e-6 && o[1] >= v - 1e-6), n = Math.max(1, Math.ceil((v - u) / 0.8));
    for (let k = 0; k < n; k++) { const p = ort(u + ((v - u) * k) / n), q = ort(u + ((v - u) * (k + 1)) / n); for (const [y0, y1, s] of [[0, TAEFER, unten], [TAEFER, 1.8, oben], [1.8, OBEN, oben]]) for (const [e, f] of o ? [[y0, Math.min(y1, o[2])], [Math.max(y0, o[3]), y1]] : [[y0, y1]]) if (f - e > 0.002) b.mit(s).weg([[p[0], e, p[1]], [q[0], e, q[1]], [q[0], f, q[1]], [p[0], f, p[1]]], hinter); }
  }
}
/** Sockel, Täferleiste und oben das Holzband einer Wand von a nach c ([x, z]). n: wohin es in den Raum geht ([x, z]). Das Band steht vor dem Putz, der dahinter bis zur Decke läuft */
function leisten(b, a, c, n, band = true, leiste = true) {
  const q = (d) => [Math.min(a[0], c[0], a[0] + n[0] * d, c[0] + n[0] * d), Math.min(a[1], c[1], a[1] + n[1] * d, c[1] + n[1] * d), Math.max(a[0], c[0], a[0] + n[0] * d, c[0] + n[0] * d), Math.max(a[1], c[1], a[1] + n[1] * d, c[1] + n[1] * d)];
  const k = (d, y0, y1, f, s) => { const [x0, z0, x1, z1] = q(d); b.mit(s).kasten(x0, y0, z0, x1, y1, z1, f); };
  if (leiste) { k(0.022, 0, 0.11, 0.006, n[0] ? A.leisteZ : A.leiste); k(0.04, TAEFER - 0.025, TAEFER + 0.035, 0.01, n[0] ? A.leisteZ : A.leiste); } if (band) k(0.07, H, OBEN, 0.014, n[0] ? A.balkenZ : A.balken);
}
/** Türrahmen um die Öffnung von x0 bis x1 in einer Wand bei z = 0, so hoch wie h */
function tuerrahmen(b, x0, x1, h, s = A.rahmen) { b.mit(s).kasten(x0 - 0.1, 0, -0.06, x0, h + 0.02, 0.06, 0.014); b.kasten(x1, 0, -0.06, x1 + 0.1, h + 0.02, 0.06, 0.014); b.kasten(x0 - 0.12, h, -0.07, x1 + 0.12, h + 0.12, 0.07, 0.016); }
/** Der goldene Ochsenkopf, das Wappen des Hauses. Schaut nach +z, etwa 40 cm breit */
function ochsenkopf(b, g = 1) {
  b.in(() => {
    b.mass(g); b.mit(F.gold); b.in(() => { b.mass(1, 1.05, 0.5); b.kugel(0.1, 2, 0); }); b.bei(0, -0.085, 0.015, () => { b.mass(1, 0.7, 0.55); b.kugel(0.072, 1, 0); });
    for (const s of [-1, 1]) { b.rohr([[s * 0.07, 0.07, 0], [s * 0.15, 0.085, 0.005], [s * 0.19, 0.13, 0.01], [s * 0.175, 0.185, 0.01]], [0.026, 0.024, 0.017, 0.004], 6); b.bei(s * 0.115, 0.02, 0, () => { b.drehZ(s * -0.5); b.mass(1.5, 0.55, 0.3); b.kugel(0.04, 1, 0); }); }
    b.mit(A.eisenMatt); for (const s of [-1, 1]) { b.bei(s * 0.04, 0.025, 0.047, () => b.kugel(0.012, 1, 0)); b.bei(s * 0.025, -0.095, 0.052, () => b.kugel(0.009, 0, 0)); }
    b.mit(F.goldMatt).rohr(Array.from({ length: 9 }, (_, i) => [Math.sin((i / 8) * Math.PI * 2) * 0.026, -0.14 - Math.cos((i / 8) * Math.PI * 2) * 0.026, 0.045]), 0.006, 5, false);
  });
}
/** Die grüne Tür des Hauses: Blatt von x = 0 bis breit, Rückseite bei z = 0, schaut nach +z. Mit Bullauge, Beschlägen und dem Ochsen */
function ochsentuer(b, breit, hoch = TH - 0.03) {
  b.mit(A.tuer).kasten(0, 0.02, 0, breit, hoch, 0.045, 0.008); b.mit(A.tuerHell).kasten(0.08, 0.1, 0.045, breit - 0.08, 0.5, 0.055, 0.006); b.mit(F.goldMatt).kasten(0.1, 0.06, 0.045, breit - 0.1, 0.3, 0.058, 0.004);
  b.bei(breit / 2, hoch * 0.58, 0.045, () => { b.drehX(P2); b.mit(F.gold).dreh([[0.13, 0], [0.13, 0.02], [0.095, 0.02]], 14); b.mit(A.himmelMitte).dreh([[0.095, 0.01], [0, 0.01]], 14); });
  b.bei(breit / 2, hoch * 0.8, 0.05, () => ochsenkopf(b, 0.8)); for (const y of [0.35, hoch - 0.35]) b.mit(F.gold).kasten(-0.01, y - 0.07, 0.045, 0.07, y + 0.07, 0.06, 0.006); b.kasten(breit - 0.11, hoch * 0.46, 0.045, breit - 0.07, hoch * 0.56, 0.075, 0.008);
}
/** Kurzes kariertes Vorhänglein: hängt von y = 0 nach unten, von x = 0 nach +x, schaut nach +z */
function vorhaenglein(b, breit, hoch) { const n = 6, m = 6, w = breit / n, h = hoch / m, z = (i) => 0.012 + 0.016 * (i % 2); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit(karo(i, j)).flaeche([[i * w, -(j + 1) * h, z(i)], [(i + 1) * w, -(j + 1) * h, z(i + 1)], [(i + 1) * w, -j * h, z(i + 1)], [i * w, -j * h, z(i)]]); }
/** Kariertes Küchentuch, hängt von y = 0 nach unten, schaut nach +z */
function karotuch(b, breit = 0.22, hoch = 0.36) { const n = 4, m = 6, w = breit / n, h = hoch / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit(karo(i, j)).flaeche([[i * w - breit / 2, -(j + 1) * h, 0.004], [(i + 1) * w - breit / 2, -(j + 1) * h, 0.004], [(i + 1) * w - breit / 2, -j * h, 0.004], [i * w - breit / 2, -j * h, 0.004]]); }
/** Geranien: ein Kistchen voller roter Blüten, steht auf y = 0 */
function geranien(b, breit, samen, kistchen = true) {
  const r = zufall(samen), n = Math.max(2, Math.round(breit / 0.16));
  if (kistchen) { b.mit(A.rahmen).kasten(-breit / 2, 0, -0.075, breit / 2, 0.12, 0.075, 0.01); b.mit(A.erde).weg([[-breit / 2 + 0.01, 0.11, -0.065], [breit / 2 - 0.01, 0.11, -0.065], [breit / 2 - 0.01, 0.11, 0.065], [-breit / 2 + 0.01, 0.11, 0.065]], [0, -9, 0]); }
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (breit - 0.08); b.bei(x, 0.15 + r() * 0.03, (r() - 0.5) * 0.04, () => { b.mit(i % 2 ? A.blatt : A.blattDunkel).kugel(0.085, 1, 0.16, i + samen); }); b.bei(x + (r() - 0.5) * 0.05, 0.25 + r() * 0.05, (r() - 0.5) * 0.06, () => b.mit(A.bluete).kugel(0.05 + r() * 0.012, 1, 0.14, i + 2)); b.bei(x + 0.06, 0.2 + r() * 0.04, 0.05, () => b.mit(A.bluete).kugel(0.036, 1, 0.14, i + 5)); }
}
/** Blumentopf mit Geranien, steht auf y = 0 */
function geranientopf(b, samen = 3) { b.mit(A.ton).dreh([[0.06, 0], [0.085, 0.12], [0.095, 0.12], [0.095, 0.14], [0.08, 0.14], [0.075, 0.12], [0, 0.12]], 10, { boden: true }); b.bei(0, 0.03, 0, () => geranien(b, 0.2, samen, false)); }
/** Fenster in einer Wand bei z = 0 (schaut nach +z) von x0 bis x1: Rahmen, Kreuz, Sims, Stange mit karierten Vorhänglein; draussen auf dem Sims die Geranien */
function fenster(b, x0, x1, samen) {
  const [y0, y1] = FY, m = (x0 + x1) / 2;
  b.mit(A.rahmen).rahmen(x0 - 0.07, y0 - 0.07, x1 + 0.07, y1 + 0.07, -0.05, 0.08, 0.1, 0.012); b.kasten(m - 0.022, y0, -0.035, m + 0.022, y1, 0.005, 0.004); b.kasten(x0, (y0 + y1) / 2 - 0.02, -0.035, x1, (y0 + y1) / 2 + 0.02, 0.005, 0.004);
  b.mit(A.leiste).kasten(x0 - 0.13, y0 - 0.115, 0, x1 + 0.13, y0 - 0.065, 0.13, 0.012); b.kasten(x0 - 0.13, y0 - 0.1, -0.24, x1 + 0.13, y0 - 0.07, -0.04, 0.008);
  b.mit(A.eisenMatt).rohr([[x0 - 0.2, y1 + 0.14, 0.09], [x1 + 0.2, y1 + 0.14, 0.09]], 0.013, 6); for (const x of [x0 - 0.2, x1 + 0.2]) b.bei(x, y1 + 0.14, 0.09, () => b.mit(F.gold).kugel(0.028, 1, 0)); for (const x of [x0 - 0.1, x1 + 0.1]) b.mit(A.eisenMatt).kasten(x - 0.012, y1 + 0.128, 0, x + 0.012, y1 + 0.152, 0.09, 0.003);
  b.bei(x0 - 0.15, y1 + 0.14, 0.085, () => vorhaenglein(b, 0.38, 0.5)); b.bei(x1 + 0.15, y1 + 0.14, 0.085, () => { b.mass(-1, 1, 1); vorhaenglein(b, 0.38, 0.5); });
  b.bei(m, y0 - 0.07, -0.15, () => geranien(b, x1 - x0 - 0.2, samen));
}
/** Stabelle mit Herz in der Lehne, schaut nach +z. Die Lehne steht hinten auf dem Sitz */
function stabelle(b) {
  b.mit(A.stuhl); for (const [x, z] of [[-0.17, 0.15], [0.17, 0.15], [-0.17, -0.15], [0.17, -0.15]]) b.rohr([[x * 1.28, 0, z * 1.35], [x * 0.8, 0.43, z * 0.8]], [0.02, 0.026], 6);
  b.kasten(-0.22, 0.42, -0.2, 0.22, 0.465, 0.21, 0.014);
  b.in(() => {
    b.schieb(0, 0.455, -0.17); b.drehX(-0.12); b.prisma([[-0.1, 0], [0.1, 0], [0.19, 0.34], [0.17, 0.47], [0.09, 0.54], [-0.09, 0.54], [-0.17, 0.47], [-0.19, 0.34]], -0.018, 0.018, 0.008);
    b.mit(A.herz); const rund = (x, y, r) => b.prisma(Array.from({ length: 8 }, (_, i) => [x + Math.cos((i / 8) * Math.PI * 2) * r, y + Math.sin((i / 8) * Math.PI * 2) * r]), -0.0195, 0.0195);
    rund(-0.026, 0.375, 0.031); rund(0.026, 0.375, 0.031); b.prisma([[-0.054, 0.362], [0, 0.29], [0.054, 0.362]], -0.0195, 0.0195);
  });
}
/** Kleiner Tisch mit rot-weiss kariertem Tuch (Mitte bei 0,0,0), Kerze und Geranien, davor (bei −STUHL) die Stabelle. Die Ecken sind gebrochen: So bleibt er im Kreis, um den alle herumgehen */
function tischKlein(b, nr) {
  const a = 0.5, e = 0.2, u = [[-a + e, -a], [a - e, -a], [a, -a + e], [a, a - e], [a - e, a], [-a + e, a], [-a, a - e], [-a, -a + e]], y = TISCH, n = 10, w = (2 * a) / n;
  b.mit(A.stuhl).dreh([[0.27, 0], [0.27, 0.03], [0.07, 0.08], [0.055, y - 0.08], [0.2, y - 0.04]], 10, { boden: true }); b.in(() => { b.schieb(0, y - 0.035, 0); b.drehX(-P2); b.mit(A.tischholz).prisma(u.map(([x, z]) => [x * 0.97, z * 0.97]), 0, 0.03); });
  b.mit(A.karoWeiss).weg(u.map(([x, z]) => [x, y, z]), [0, -9, 0]);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x0 = -a + i * w, z0 = -a + j * w; if (!(i % 2 || j % 2) || [x0, x0 + w].some((x) => [z0, z0 + w].some((z) => Math.abs(x) + Math.abs(z) > 2 * a - e + 1e-6))) continue; b.mit(karo(i, j)).flaeche([[x0, y + 0.0012, z0 + w], [x0 + w, y + 0.0012, z0 + w], [x0 + w, y + 0.0012, z0], [x0, y + 0.0012, z0]]); }
  u.forEach((p, i) => { const q = u[(i + 1) % 8], lang = i % 2 === 0, m = lang ? 6 : 1; for (let k = 0; k < m; k++) for (let j = 0; j < 2; j++) { const s = (t) => [p[0] + ((q[0] - p[0]) * t) / m, p[1] + ((q[1] - p[1]) * t) / m], c = s(k), d = s(k + 1), aus = 1 + j * 0.02, aus2 = 1.02 + j * 0.02; b.mit(lang ? karo(k + 1, j + 1) : A.karoWeiss).weg([[c[0] * aus, y - j * 0.085, c[1] * aus], [d[0] * aus, y - j * 0.085, d[1] * aus], [d[0] * aus2, y - (j + 1) * 0.085, d[1] * aus2], [c[0] * aus2, y - (j + 1) * 0.085, c[1] * aus2]], [0, y - 0.08, 0]); } });
  b.bei(-0.34, y, 0.24, () => { b.mit(F.gold).dreh([[0.05, 0], [0.055, 0.012], [0.016, 0.03], [0.016, 0.05], [0.032, 0.06]], 10, { boden: true, deckel: true }); b.bei(0, 0.05, 0, () => kerze(b, 0.13)); });
  b.bei(-0.36, y, 0.0, () => { b.mit(A.steingut).dreh([[0.045, 0], [0.065, 0.04], [0.06, 0.09], [0.04, 0.12], [0.05, 0.135], [0.03, 0.135], [0, 0.12]], 10, { boden: true }); b.bei(0, 0.06, 0, () => geranien(b, 0.14, nr + 3, false)); });
  b.bei(0, 0, -STUHL, () => stabelle(b));
}
/** Runder Hocker mit grünem Polster */
function hocker(b) { b.mit(A.stuhl); for (let i = 0; i < 3; i++) { const w = (i / 3) * Math.PI * 2 + 0.5; b.rohr([[Math.cos(w) * 0.2, 0, Math.sin(w) * 0.2], [Math.cos(w) * 0.1, 0.6, Math.sin(w) * 0.1]], [0.022, 0.026], 6); } b.rohr(Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI * 2) * 0.145, 0.3, Math.sin((i / 12) * Math.PI * 2) * 0.145]), 0.012, 5, false); b.bei(0, 0.59, 0, () => { b.dose(0.17, 0.045, 12, 0.01); b.mit(A.polster).bei(0, 0.045, 0, () => b.dreh([[0.165, 0], [0.165, 0.035], [0.12, 0.06], [0, 0.065]], 12)); }); }
/** Glas auf dem Gestell: mit Innenwand und Boden */
function glas(b, r = 0.03, h = 0.12) { b.mit(A.glas).dreh([[r * 0.9, 0], [r, h], [r - 0.005, h], [r * 0.9 - 0.005, 0.012], [0, 0.012]], 8, { boden: true }); }
/** Schrank in Salbeigrün mit Messingknöpfen: Rückseite bei z = 0, von x0 bis x1, so tief und so hoch */
function schrank(b, x0, x1, tiefe, h = 0.69) {
  const z = tiefe - 0.04, n = Math.max(1, Math.round((x1 - x0) / 0.6)), w = (x1 - x0) / n; b.mit(A.salbeiDunkel).kasten(x0, 0, 0.004, x1, 0.07, z - 0.05, 0); b.mit(A.salbei).kasten(x0, 0.07, 0.004, x1, h, z, 0, '-y+z');
  // Eigene Flächen für die schmalen Stege. Auf einem grossen Dreieck lagen alle
  // Sichtproben hinter den Schubladen und der Bäcker entfernte die Ecke unter der Glocke.
  const zeilen = h > 0.55 ? [0.07, 0.12, h - 0.24, h - 0.2, h - 0.05, h] : [0.07, 0.12, h - 0.05, h];
  for (let i = 0; i < n; i++) {
    const l = x0 + i * w, r = l + w, spalten = [l, l + 0.035, r - 0.035, r];
    for (let j = 1; j < zeilen.length; j++) for (let k = 1; k < spalten.length; k++) {
      const a = spalten[k - 1], c = spalten[k], u = zeilen[j - 1], v = zeilen[j];
      b.flaeche([[a,u,z],[c,u,z],[c,v,z],[a,v,z]]);
    }
  }
  for (let i = 0; i < n; i++) { const a = x0 + i * w + 0.035, c = x0 + (i + 1) * w - 0.035; if (h > 0.55) { b.mit(A.salbeiHell).kasten(a, h - 0.2, z, c, h - 0.05, z + 0.022, 0.008); b.bei((a + c) / 2, h - 0.125, z + 0.03, () => b.mit(F.gold).kugel(0.02, 1, 0)); } const o = h > 0.55 ? h - 0.24 : h - 0.05; b.mit(A.salbeiHell).kasten(a, 0.12, z, c, o, z + 0.022, 0.008); b.mit(A.salbei).kasten(a + 0.05, 0.17, z + 0.022, c - 0.05, o - 0.05, z + 0.03, 0.006); b.bei(i % 2 ? a + 0.045 : c - 0.045, o - 0.1, z + 0.035, () => b.mit(F.gold).kugel(0.02, 1, 0)); }
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  aussen(b, K, OBEN, VK);
  dielen(b, K.x0, K.z0, K.x1, VK, 11); kWaende(b); herdzeile(b); kLinks(b); kInsel(b); kRechts(b);
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand); nurIch(b, 1, (b) => { for (const [x, z] of [[-1.9, -0.9], [0, 0.75], [1.9, -0.9]]) b.bei(x, OBEN, z, () => haengelampe(b, -0.72, 0.3)); });
}
function kWaende(b) {
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [K.x1 + 9, 1, 0];
  mauer(b, [K.x0, K.z0], [K.x1, K.z0], hz, [[T0 - K.x0, T1 - K.x0, 0, TH]]); mauer(b, [K.x0, VK], [K.x0, K.z0], hl); mauer(b, [K.x1, K.z0], [K.x1, VK], hr, [[PASS[0] - K.z0, PASS[1] - K.z0, PASS[2], PASS[3]]]);
  leisten(b, [K.x0, K.z0], [T0 - 0.1, K.z0], [0, 1], false); leisten(b, [T1 + 0.1, K.z0], [K.x1, K.z0], [0, 1], false); leisten(b, [K.x0, K.z0], [K.x1, K.z0], [0, 1], true, false);
  leisten(b, [K.x0, K.z0], [K.x0, VK], [1, 0]); leisten(b, [K.x1, K.z0], [K.x1, PASS[0] - 0.09], [-1, 0], false); leisten(b, [K.x1, PASS[1] + 0.09], [K.x1, VK], [-1, 0], false); leisten(b, [K.x1, K.z0], [K.x1, VK], [-1, 0], true, false);
  // Schwingtür zur Stube: Rahmen, darüber der Ochse; dahinter ein Stück Stube, das an der Wand endet
  b.bei(0, 0, K.z0, () => { tuerrahmen(b, T0, T1, TH); b.bei(K.tuer, TH + 0.33, 0.03, () => ochsenkopf(b, 1.05)); });
  { const x0 = T0 - 0.45, x1 = T1 + 0.45, z = K.z0 - 1.5, h = TH + 0.3; dielen(b, x0, z, x1, K.z0, 5); b.mit(A.stubeHolz).weg([[x0, 0, z], [x1, 0, z], [x1, TAEFER, z], [x0, TAEFER, z]], [0, 1, z - 9]); b.mit(A.stube).weg([[x0, TAEFER, z], [x1, TAEFER, z], [x1, h, z], [x0, h, z]], [0, 1, z - 9]);
    for (const x of [x0, x1]) { b.mit(A.stubeHolz).weg([[x, 0, z], [x, 0, K.z0], [x, TAEFER, K.z0], [x, TAEFER, z]], [x < K.tuer ? x - 9 : x + 9, 1, 0]); b.mit(A.stube).weg([[x, TAEFER, z], [x, TAEFER, K.z0], [x, h, K.z0], [x, h, z]], [x < K.tuer ? x - 9 : x + 9, 1, 0]); } b.mit(A.stube).weg([[x0, h, z], [x1, h, z], [x1, h, K.z0], [x0, h, K.z0]], [0, 99, 0]); }
  // Durchreiche: Rahmen und Sims; dahinter ein Tisch der Stube im Lampenschein
  b.bei(K.x1, 0, 0, () => {
    b.drehY(-P2); const [z0, z1, y0, y1] = PASS;      // x zeigt nach vorne, z in die Küche
    b.mit(A.passholz).kasten(z0 - 0.1, y0 - 0.02, -0.07, z0, y1 + 0.1, 0.06, 0.014); b.kasten(z1, y0 - 0.02, -0.07, z1 + 0.1, y1 + 0.1, 0.06, 0.014); b.kasten(z0 - 0.1, y1, -0.07, z1 + 0.1, y1 + 0.1, 0.07, 0.016); b.mit(A.platteZ).kasten(z0 - 0.1, y0 - 0.045, -0.3, z1 + 0.1, y0 - 0.004, 0.03, 0.01);
    const a = z0 - 0.6, c = z1 + 0.6, t = -1.7, h = 2.3; b.mit(A.diele[2]).weg([[a, 0, 0], [c, 0, 0], [c, 0, t], [a, 0, t]], [0, -9, 0]); b.mit(A.stubeHolz).weg([[a, 0, t], [c, 0, t], [c, TAEFER, t], [a, TAEFER, t]], [0, 1, t - 9]); b.mit(A.stube).weg([[a, TAEFER, t], [c, TAEFER, t], [c, h, t], [a, h, t]], [0, 1, t - 9]);
    for (const x of [a, c]) b.mit(A.stube).weg([[x, 0, t], [x, 0, 0], [x, h, 0], [x, h, t]], [x < 1 ? x - 9 : x + 9, 1, 0]); b.weg([[a, h, t], [c, h, t], [c, h, 0], [a, h, 0]], [0, 99, 0]);
    b.bei(0.9, 0, -1.05, () => { b.mit(A.karoWeiss).dreh([[0.5, 0.3], [0.46, 0.6], [0, 0.6]], 12); b.mit(A.karoRot).dreh([[0.505, 0.3], [0.5, 0.36]], 12); b.mit(A.stuhl).zylinder(0.07, 0.05, 0.32, 8); b.bei(0, 0.6, 0, () => { b.mit(F.gold).zylinder(0.06, 0.025, 0.16, 8); b.bei(0, 0.16, 0, () => b.mit(F.lichtWeich).dreh([[0.14, 0], [0.075, 0.16]], 10, { boden: true, deckel: true })); }); });
  });
}
/** Hinten: der Gusseisenherd mit der Kupferhaube, daneben der Schrank mit Apfelmus und Magronen; in der Ecke die Scheiter */
function herdzeile(b) {
  const [hx0, , hx1] = PL.HERD, x0 = hx0 + 0.05, x1 = -0.72, t = 0.82;
  b.bei(0, 0, K.z0, () => {
    for (const x of [x0 + 0.06, x1 - 0.18]) for (const z of [0.06, t - 0.2]) b.mit(A.eisenMatt).kasten(x, 0, z, x + 0.12, 0.1, z + 0.12, 0.01);
    b.mit(A.eisen).kasten(x0, 0.1, 0.004, x1, 0.74, t - 0.03, 0.012); b.kasten(x0 - 0.03, 0.74, 0.004, x1 + 0.03, 0.775, t + 0.02, 0.012); b.mit(A.eisenMatt).kasten(x0, 0.775, 0.004, x1, 1.5, 0.062, 0.006);
    for (const id of ['pfanne1', 'pfanne2', 'topf']) b.bei(S[id].x, 0.775, S[id].z - K.z0, () => { b.mit(A.ring).dreh([[0.21, 0], [0.21, 0.012], [0.165, 0.012], [0.165, 0]], 16); b.mit(A.russ).dreh([[0.165, 0.004], [0, 0.004]], 12); });
    const n = 3, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w + 0.07, c = x0 + (i + 1) * w - 0.07; b.mit(A.eisenMatt).kasten(a, 0.2, t - 0.03, c, 0.58, t - 0.006, 0.012); b.mit(F.goldMatt).rahmen(a + 0.05, 0.25, c - 0.05, 0.53, t - 0.008, 0.016, 0.012, 0.004); b.mit(F.gold).kasten(a + 0.12, 0.535, t, c - 0.12, 0.555, t + 0.03, 0.008); }
    b.mit(F.gold).rohr([[x0 - 0.02, 0.665, t + 0.055], [x1 + 0.02, 0.665, t + 0.055]], 0.014, 6); for (const x of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1]) b.kasten(x - 0.014, 0.652, t - 0.03, x + 0.014, 0.678, t + 0.055, 0.004); b.bei(x0 + 0.55, 0.655, t + 0.066, () => karotuch(b, 0.24, 0.34));
    // Kupferhaube: unten breit, oben schmal, der Kamin reicht bis unter die Decke
    { const m = (x0 + x1) / 2, a = 1.3, c = 0.46, y0 = 1.76, y1 = 2.22, u = [[m - a, y0, 0.004], [m + a, y0, 0.004], [m + a, y0, 0.9], [m - a, y0, 0.9]], o = [[m - c, y1, 0.004], [m + c, y1, 0.004], [m + c, y1, 0.52], [m - c, y1, 0.52]], mitte = [m, 1.9, 0.3];
      b.mit(F.kupfer).kasten(m - a - 0.015, y0 - 0.09, 0.004, m + a + 0.015, y0, 0.915, 0.012); for (let i = 1; i < 4; i++) b.weg([u[i], u[(i + 1) % 4], o[(i + 1) % 4], o[i]], mitte); b.kasten(m - c, y1, 0.004, m + c, OBEN - 0.004, 0.52, 0.01);
      b.mit(F.gold); for (let i = 0; i < 9; i++) b.bei(m - a + 0.12 + i * ((2 * a - 0.24) / 8), y0 - 0.045, 0.915, () => b.kugel(0.016, 0, 0)); b.kasten(m - c - 0.012, y1 - 0.02, 0.004, m + c + 0.012, y1 + 0.03, 0.532, 0.008); }
    // der Schrank daneben: Wecker (gekauft), Apfelmus im Steinguttopf, Magronen in der Blechdose
    const s0 = x1 + 0.02; schrank(b, s0, hx1, t - 0.04); b.mit(A.platte).kasten(s0 - 0.01, 0.69, 0.004, hx1 + 0.02, THEKE, t + 0.02, 0.012);
    b.bei(S.apfelmus.x, THEKE, S.apfelmus.z - K.z0, () => { b.mit(A.steingut).dreh([[0.1, 0], [0.135, 0.05], [0.135, 0.15], [0.12, 0.18], [0.1, 0.18], [0.112, 0.15], [0.112, 0.03], [0, 0.03]], 12, { boden: true }); b.mit(A.blau).dreh([[0.137, 0.09], [0.137, 0.115]], 12); b.mit(A.mus).dreh([[0.112, 0.14], [0.05, 0.152], [0, 0.155]], 12); b.mit(A.stuhl).rohr([[0.03, 0.14, 0.02], [0.09, 0.24, 0.05], [0.13, 0.33, 0.07]], 0.011, 5); });
    b.bei(S.hoernli.x, THEKE, S.hoernli.z - K.z0, () => { const x = 0.15, z = 0.11, h = 0.15, d = 0.008; b.mit(A.dose).kasten(-x, 0, -z, x, d, z, 0); b.kasten(-x, 0, -z, -x + d, h, z, 0.003); b.kasten(x - d, 0, -z, x, h, z, 0.003); b.kasten(-x, 0, -z, x, h, -z + d, 0.003); b.kasten(-x, 0, z - d, x, h, z, 0.003); b.mit(A.karoWeiss).kasten(-0.09, 0.04, z, 0.09, 0.11, z + 0.003, 0);
      const r = zufall(9); for (let i = 0; i < 26; i++) b.bei((r() - 0.5) * (2 * x - 0.06), 0.1 + r() * 0.045, (r() - 0.5) * (2 * z - 0.05), () => { b.drehY(r() * 6); b.drehZ(r() - 0.5); b.mass(1.8, 0.8, 0.8); b.mit(A.hoernli).kugel(0.022, 0, 0); }); });
    // Tablar mit Geschirr und Geranien, darunter die Kupferpfannen
    b.mit(A.platte).kasten(s0 + 0.05, 1.74, 0.004, hx1 - 0.02, 1.78, 0.3, 0.01); for (const x of [s0 + 0.12, hx1 - 0.12]) b.mit(F.gold).rohr([[x, 1.52, 0.02], [x, 1.62, 0.17], [x, 1.74, 0.26]], 0.012, 5);
    b.bei(s0 + 0.3, 1.78, 0.16, () => tellerstapel(b, 6, 0.13)); b.bei(s0 + 0.68, 1.78, 0.16, () => { b.mit(A.steingut).dreh([[0.07, 0], [0.09, 0.06], [0.085, 0.16], [0.06, 0.2], [0.07, 0.22], [0.05, 0.22], [0.06, 0.16], [0, 0.03]], 10, { boden: true }); b.rohr([[0.085, 0.16, 0], [0.14, 0.14, 0], [0.13, 0.07, 0], [0.088, 0.06, 0]], 0.012, 5); }); b.bei(hx1 - 0.3, 1.78, 0.16, () => geranientopf(b, 5));
    b.mit(F.gold).rohr([[s0 + 0.15, 1.6, 0.07], [hx1 - 0.6, 1.6, 0.07]], 0.012, 6); for (const x of [s0 + 0.15, hx1 - 0.6]) b.kasten(x - 0.015, 1.585, 0.004, x + 0.015, 1.615, 0.07, 0.004); [[s0 + 0.32, 0.15], [s0 + 0.68, 0.13], [s0 + 1.0, 0.11]].forEach(([x, r]) => b.bei(x, 1.59, 0.07, () => haengepfanne(b, r)));
    // Scheiter in der Ecke
    { const r = zufall(4), a = K.x0 + 0.004, c = hx0 - 0.02, n = 4, w = (c - a) / n; b.mit(A.balken).kasten(a, 0, 0.004, c, 0.05, 0.84, 0.006); for (let j = 0; j < 6; j++) for (let i = 0; i < n - (j % 2); i++) { const x = a + (i + 0.5 + (j % 2) * 0.5) * w, y = 0.05 + 0.055 + j * 0.098, l = 0.72 + r() * 0.1; b.bei(x, y, 0.02, () => { b.drehX(P2); b.mit(A.rinde).zylinder(0.056, 0.056, l, 7, { deckel: false }); b.mit(A.scheit).dreh([[0.056, l], [0, l + 0.004]], 7); }); } }
  });
}
/** Links: Harasse mit Kartoffeln, Bratwürste, darüber Steingut und der Zwiebelzopf */
function kLinks(b) {
  b.bei(K.x0, 0, 0, () => {
    b.drehY(P2);      // x zeigt nach hinten (−z), z in den Raum
    const a = -0.2, c = 1.7, t = 0.78; schrank(b, a, c, t - 0.02); b.mit(A.platte).kasten(a - 0.02, 0.69, 0.004, c + 0.02, THEKE, t + 0.02, 0.012);
    b.bei(-S.kartoffel.z, THEKE, S.kartoffel.x - K.x0 - 0.03, () => kiste(b, 'kartoffel', 0.64, 0.56, 3));
    b.bei(-S.wurst.z, THEKE, S.wurst.x - K.x0, () => { b.mit(A.stuhl).kasten(-0.27, 0, -0.2, 0.27, 0.025, 0.2, 0.01); for (let i = 0; i < 4; i++) b.bei(-0.15 + i * 0.1, 0.06 + (i % 2) * 0.012, 0, () => { b.drehY(0.2 - i * 0.12); b.mit(A.wurst).rohr([[0, 0, -0.15], [0.012, 0, -0.07], [0.015, 0, 0.03], [0, 0, 0.14]], [0.02, 0.036, 0.036, 0.02], 7); }); b.mit(A.karoWeiss).kasten(0.2, 0.025, -0.16, 0.26, 0.03, 0.1, 0.002); });
    b.mit(A.platte).kasten(0.0, 1.55, 0.004, 1.5, 1.59, 0.26, 0.01); for (const x of [0.15, 1.35]) b.mit(F.gold).rohr([[x, 1.32, 0.02], [x, 1.42, 0.15], [x, 1.55, 0.23]], 0.012, 5);
    [[0.25, 0.07, 0.2], [0.55, 0.085, 0.24], [0.9, 0.06, 0.16]].forEach(([x, r, h]) => b.bei(x, 1.59, 0.14, () => { b.mit(A.steingut).dreh([[r * 0.8, 0], [r, h * 0.2], [r, h * 0.8], [r * 0.6, h], [0, h]], 10, { boden: true }); b.mit(A.blau).dreh([[r + 0.002, h * 0.4], [r + 0.002, h * 0.55]], 10); b.mit(A.stuhl).bei(0, h, 0, () => b.dose(r * 0.55, 0.02, 8, 0.004)); })); b.bei(1.25, 1.59, 0.14, () => geranientopf(b, 2));
    b.bei(1.63, 1.75, 0.004, () => { b.mit(F.goldMatt).rohr([[0, 0.05, 0], [0, 0.05, 0.05], [0, 0, 0.06]], 0.008, 5); for (let i = 0; i < 7; i++) b.bei((i % 2 ? 0.035 : -0.035), -0.06 - i * 0.085, 0.07, () => { b.mit(A.zwiebel).kugel(0.052, 1, 0.08, i + 1); }); });
  });
}
/** Die Insel: ein Hackstock auf grünem Gestell, zwei Bretter; unten Teller und ein Kupfertopf */
function kInsel(b) {
  const [x0, z0, x1, z1] = PL.INSEL_ORT;
  b.mit(F.stirnholz).kasten(x0 - 0.04, 0.63, z0 - 0.04, x1 + 0.04, THEKE, z1 + 0.04, 0.016); b.mit(A.salbei).kasten(x0 + 0.03, 0.5, z0 + 0.03, x1 - 0.03, 0.63, z1 - 0.03, 0.008); b.kasten(x0 + 0.03, 0.12, z0 + 0.03, x1 - 0.03, 0.16, z1 - 0.03, 0.006);
  for (const x of [x0 + 0.03, x1 - 0.13]) for (const z of [z0 + 0.03, z1 - 0.13]) { b.mit(A.salbei).kasten(x, 0.04, z, x + 0.1, 0.5, z + 0.1, 0.008); b.mit(F.gold).kasten(x - 0.005, 0, z - 0.005, x + 0.105, 0.05, z + 0.105, 0.008); }
  b.bei(x0 + 0.45, 0.16, (z0 + z1) / 2, () => tellerstapel(b, 6, 0.18)); b.bei(x0 + 0.9, 0.16, (z0 + z1) / 2, () => tellerstapel(b, 4, 0.16)); b.bei(x1 - 0.5, 0.16, (z0 + z1) / 2, () => topf(b, 0.19, 0.17));
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, THEKE, S[id].z, () => { b.mit(F.brett).kasten(-0.41, 0, -0.26, 0.41, S[id].h - THEKE, 0.26, 0.014); const y = S[id].h - THEKE - 0.002, r = (a, c, e, g) => b.mit(F.brettRille).kasten(a, y - 0.004, c, e, y + 0.0035, g, 0); r(-0.375, -0.23, 0.375, -0.212); r(-0.375, 0.212, 0.375, 0.23); r(-0.375, -0.212, -0.357, 0.212); r(0.357, -0.212, 0.375, 0.212); });
  b.bei((S.brett1.x + S.brett2.x) / 2, THEKE, z0 + 0.2, () => pfeffermuehle(b, 0.28)); b.bei(x1 - 0.16, THEKE, z0 + 0.25, () => { b.mit(A.zwiebel).kugel(0.06, 1, 0.08, 3); }); b.bei(x1 - 0.3, THEKE - 0.02, z1 + 0.045, () => karotuch(b, 0.3, 0.36));
}
/** Rechts: Spüle, Teller, der Pass und die Glocke (die Glocke selbst gehört der Bühne: Sie schwingt) */
function kRechts(b) {
  b.bei(K.x1, 0, 0, () => {
    b.drehY(-P2); const [, r0, , r1] = PL.RECHTS, t = 0.75, z = S.spuele.z, a = r0, c = z + 0.5;      // x zeigt nach vorne, z in die Küche
    schrank(b, a, c, t - 0.03, 0.46); schrank(b, c, r1, t - 0.03); b.mit(A.platteZ).kasten(c, 0.69, 0.004, r1 + 0.02, THEKE, t + 0.02, 0.012);
    b.mit(F.porzellan).kasten(a, 0.46, 0.66, c, 0.75, 0.78, 0.02); b.kasten(a, 0.5, 0.004, a + 0.06, 0.745, 0.68, 0.01); b.kasten(c - 0.06, 0.5, 0.004, c, 0.745, 0.68, 0.01); b.kasten(a + 0.04, 0.5, 0.004, c - 0.04, 0.745, 0.12, 0.01); b.kasten(a + 0.04, 0.5, 0.1, c - 0.04, 0.54, 0.68, 0.005);
    b.mit(F.gold).rohr([[z, 0.74, 0.07], [z, 1.04, 0.07], [z, 1.12, 0.13], [z, 1.12, 0.25], [z, 1.04, 0.31]], 0.02, 7); for (const x of [-0.14, 0.14]) b.bei(z + x, 0.74, 0.07, () => { b.zylinder(0.016, 0.016, 0.08, 6); b.kasten(-0.05, 0.07, -0.014, 0.05, 0.095, 0.014, 0.006); });
    b.mit(F.goldMatt).kasten(z - 0.25, 1.24, 0.004, z + 0.25, 1.265, 0.03, 0.005); b.bei(z - 0.08, 1.24, 0.03, () => karotuch(b, 0.22, 0.34));
    b.mit(A.platteZ).kasten(r0 + 0.1, 2.0, 0.004, PASS[0] - 0.25, 2.04, 0.26, 0.01); b.bei(r0 + 0.4, 2.04, 0.14, () => tellerstapel(b, 7, 0.14)); b.bei(r0 + 0.85, 2.04, 0.14, () => topf(b, 0.11, 0.12)); b.bei(r0 + 1.25, 2.04, 0.14, () => { b.mit(A.steingut).dreh([[0.06, 0], [0.08, 0.04], [0.08, 0.16], [0.05, 0.2], [0, 0.2]], 10, { boden: true }); b.mit(A.blau).dreh([[0.082, 0.08], [0.082, 0.11]], 10); });
  });
}
function kDecke(b) {
  b.mit(A.decke).weg([[K.x0, OBEN, K.z0], [K.x1, OBEN, K.z0], [K.x1, OBEN, VK], [K.x0, OBEN, VK]], [0, 99, 0]);
  for (const x of [-2.85, -0.95, 0.95, 2.85]) b.mit(A.balkenZ).kasten(x - 0.09, OBEN - 0.17, K.z0, x + 0.09, OBEN, VK, 0.012);
}
/** Die Wand im Rücken der Kamera: der Lieferanteneingang mit dem Ochsen, die Tafel mit dem Menü, Haken mit Schürzen */
function kVorderwand(b) {
  mauer(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9]);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z in den Raum
    b.mit(A.balken).kasten(K.x0, H, 0, K.x1, OBEN, 0.07, 0.014); for (const [a, c] of [[K.x0, -1.75], [-0.25, K.x1]]) { b.mit(A.leiste).kasten(a, 0, 0, c, 0.11, 0.022, 0.006); b.kasten(a, TAEFER - 0.025, 0, c, TAEFER + 0.035, 0.04, 0.01); }
    tuerrahmen(b, -1.65, -0.35, TH); b.bei(-1.64, 0, 0.01, () => ochsentuer(b, 1.28));
    b.mit(A.rahmen).rahmen(0.5, 1.15, 2.1, 2.15, 0.004, 0.07, 0.04, 0.012); b.mit(A.tafel).kasten(0.56, 1.21, 0.004, 2.04, 2.09, 0.02, 0); b.mit(A.kreide);
    b.bei(1.3, 1.88, 0.02, () => schrift(b, 'HEUTE', 0.11, 0.003, 0.07, false)); b.bei(1.3, 1.62, 0.02, () => schrift(b, 'RÖSTI', 0.17, 0.003, 0.06, false)); b.bei(1.3, 1.42, 0.02, () => schrift(b, 'MIT BRATWURST', 0.075, 0.003, 0.06, false)); b.bei(1.3, 1.27, 0.02, () => schrift(b, 'UND ZWIEBELSAUCE', 0.06, 0.003, 0.06, false));
    b.mit(F.goldMatt).kasten(-3.4, 1.7, 0.004, -2.2, 1.74, 0.03, 0.008); [-3.2, -2.8, -2.4].forEach((x, i) => { b.mit(F.goldMatt).rohr([[x, 1.72, 0.02], [x, 1.72, 0.08], [x, 1.76, 0.1]], 0.012, 5); if (i === 1) return; b.mit(F.tuch).kasten(x - 0.16, 1.0, 0.035, x + 0.16, 1.7, 0.11, 0.03); b.mit(stoff(0x2f4a7a)).kasten(x - 0.165, 1.0, 0.03, x + 0.165, 1.25, 0.115, 0.03); });
  });
}

// ============================================================ Stube ============================================================
export function saal(b) {
  aussen(b, G, OBEN, V);
  dielen(b, G.x0, G.z0, G.x1, G.z1, 23); sWaende(b); draussen(b); eingang(b); stammtisch(b); buffet(b); kachelofen(b); garderobe(b); sVorne(b);
  for (const id of PL.TISCHE) if (!S[id].stamm) b.bei(S[id].x, 0, S[id].z, () => tischKlein(b, S[id].nr));
  nurIch(b, 2, sDecke); nurIch(b, 1, wandZurKueche); nurIch(b, 1, kuechenblick); nurIch(b, 2, (b) => b.mit(A.decke).weg([[BLICK[0], OBEN, G.z1], [BLICK[1], OBEN, G.z1], [BLICK[1], OBEN, BLICK[2]], [BLICK[0], OBEN, BLICK[2]]], [0, 99, 0]));
  nurIch(b, 1, (b) => { for (const [x, z] of [[-2.15, -1.75], [-1.5, 1.0], [1.3, -1.0], [2.6, 1.2]]) b.bei(x, OBEN, z, () => haengelampe(b, -0.68, 0.32)); });
}
const BLICK = [G.tuer - 1.7, LUKE[1] + 1.1, V + 2.3];      // das Stück Küche hinter Schwingtür und Durchreiche: von x, bis x, bis z
function sWaende(b) {
  const hz = [0, 1, G.z0 - 9], hl = [G.x0 - 9, 1, 0], hr = [G.x1 + 9, 1, 0];
  mauer(b, [G.x0, G.z0], [G.x1, G.z0], hz, [...FENSTER.map(([a, c]) => [a - G.x0, c - G.x0, FY[0], FY[1]]), [EIN[0] - G.x0, EIN[1] - G.x0, 0, TH]]); mauer(b, [G.x0, V], [G.x0, G.z0], hl); mauer(b, [G.x1, G.z0], [G.x1, V], hr, [[FZ[0] - G.z0, FZ[1] - G.z0, FY[0], FY[1]]]);
  leisten(b, [G.x0, G.z0], [EIN[0] - 0.1, G.z0], [0, 1], false); leisten(b, [EIN[1] + 0.1, G.z0], [G.x1, G.z0], [0, 1], false); leisten(b, [G.x0, G.z0], [G.x1, G.z0], [0, 1], true, false); leisten(b, [G.x0, G.z0], [G.x0, V], [1, 0]); leisten(b, [G.x1, G.z0], [G.x1, V], [-1, 0]);
  b.bei(0, 0, G.z0, () => {
    FENSTER.forEach(([a, c], i) => fenster(b, a, c, i + 3));
    // zwischen den Fenstern: der Ochse in Öl. Der Rahmen hängt vor der Wand
    b.bei((FENSTER[0][1] + FENSTER[1][0]) / 2, 1.62, 0.004, () => { b.mass(0.66, 0.66, 1); b.mit(F.gold).rahmen(-0.37, -0.28, 0.37, 0.28, 0, 0.055, 0.045, 0.012); b.mit(A.bildHimmel).kasten(-0.32, -0.03, 0, 0.32, 0.23, 0.012, 0); b.mit(A.bildWiese).kasten(-0.32, -0.23, 0, 0.32, -0.03, 0.013, 0); b.bei(0.02, -0.06, 0.016, () => { b.mit(A.ochs); b.in(() => { b.mass(1, 0.6, 0.1); b.kugel(0.13, 1, 0); }); b.bei(-0.15, 0.035, 0, () => { b.mass(1, 0.9, 0.16); b.kugel(0.055, 1, 0); }); for (const x of [-0.08, 0.08]) b.kasten(x - 0.014, -0.14, -0.006, x + 0.014, -0.05, 0.008, 0.003); }); });
    // zwischen Fenster und Eingang: das Tablar mit den Jasspokalen und die Tafel
    b.mit(A.leiste).kasten(0.1, 1.9, 0.004, 1.5, 1.935, 0.2, 0.008); [[0.3, 0.12], [0.62, 0.17], [0.95, 0.1]].forEach(([x, h]) => b.bei(x, 1.935, 0.1, () => { b.mit(F.gold).dreh([[0.045, 0], [0.05, 0.015], [0.012, 0.03], [0.012, h * 0.45], [0.05, h * 0.6], [0.06, h], [0.05, h], [0.04, h * 0.68], [0, h * 0.62]], 10, { boden: true }); })); b.bei(1.28, 1.935, 0.1, () => geranientopf(b, 8));
    b.mit(A.rahmen).rahmen(0.2, 1.12, 1.4, 1.74, 0.004, 0.05, 0.035, 0.01); b.mit(A.tafel).kasten(0.24, 1.16, 0.004, 1.36, 1.7, 0.016, 0); b.mit(A.kreide); b.bei(0.8, 1.53, 0.016, () => schrift(b, 'JASSEN', 0.11, 0.003, 0.07, false)); b.bei(0.8, 1.38, 0.016, () => schrift(b, 'JEDEN ABEND', 0.062, 0.003, 0.06, false)); b.bei(0.8, 1.24, 0.016, () => schrift(b, 'STANGE 5.–', 0.075, 0.003, 0.06, false));
  });
  b.bei(G.x1, 0, 0, () => {
    b.drehY(-P2); fenster(b, FZ[0], FZ[1], 7);      // x zeigt nach vorne, z in den Raum
    b.bei(0.0, 1.6, 0.004, () => { b.mit(A.rahmen).rahmen(-0.3, -0.36, 0.3, 0.36, 0, 0.045, 0.035, 0.01); b.mit(A.tafel).kasten(-0.26, -0.32, 0, 0.26, 0.32, 0.014, 0); b.mit(A.kreide); for (const y of [0.18, 0.02, -0.14]) b.kasten(-0.2, y, 0.014, 0.2, y + 0.008, 0.016, 0); b.kasten(-0.004, -0.28, 0.014, 0.004, 0.28, 0.016, 0); b.bei(-0.11, 0.22, 0.014, () => schrift(b, 'WIR', 0.05, 0.002, 0.05, false)); b.bei(0.12, 0.22, 0.014, () => schrift(b, 'IHR', 0.05, 0.002, 0.05, false)); });
  });
  b.bei(G.x0, 0, 0, () => { b.drehY(P2); b.bei(1.3, 1.7, 0.004, () => { b.mit(A.rahmen).rahmen(-0.3, -0.22, 0.3, 0.22, 0, 0.045, 0.035, 0.01); b.mit(A.bildWiese).kasten(-0.26, -0.18, 0, 0.26, 0.18, 0.012, 0); b.mit(A.schnee).prisma([[-0.2, -0.18], [0.1, -0.18], [-0.05, 0.1]], 0.012, 0.016); b.mit(A.berg).prisma([[-0.02, -0.18], [0.24, -0.18], [0.12, 0.04]], 0.012, 0.018); }); });      // links hinten, über der Eckbank: das Bergbild
}
/** Was vor den Fenstern und der Tür liegt: Wiese, Kiesweg, Zaun, Hügel, das Dorf mit dem Kirchturm, der Himmel. Rundum geschlossen und niedriger als die Kappe */
function draussen(b) {
  const z0 = G.z0, zf = z0 - 3.4, x0 = G.x0 - 0.8, x1 = G.x1 + 2.6, yo = OBEN - 0.04, zr = 0.3, r = zufall(17);
  b.mit(A.wiese).weg([[x0, 0, zf], [x1, 0, zf], [x1, 0, z0], [x0, 0, z0]], [0, -9, 0]); b.weg([[G.x1, 0, z0], [x1, 0, z0], [x1, 0, zr], [G.x1, 0, zr]], [0, -9, 0]);
  b.mit(A.kies).weg([[EIN[0] - 0.15, 0.004, z0 - 1.3], [EIN[1] + 0.15, 0.004, z0 - 1.3], [EIN[1] + 0.15, 0.004, z0], [EIN[0] - 0.15, 0.004, z0]], [0, -9, 0]); b.weg([[EIN[1] + 0.15, 0.004, z0 - 1.3], [x1, 0.004, z0 - 1.3], [x1, 0.004, z0 - 0.42], [EIN[1] + 0.15, 0.004, z0 - 0.42]], [0, -9, 0]);
  const band = (p, q, hinter) => { b.mit(A.huegel).weg([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 0.5, q[1]], [p[0], 0.5, p[1]]], hinter); himmelsband(b, p, q, hinter, [[0.5, 0xffe3ac], [1.2, 0xf1e6c4], [1.75, 0xd3e6dc], [2.6, 0x9fcfe8], [yo, 0x86bfe2]], 1.2); };
  band([x0, zf], [x1, zf], [0, 1, zf - 9]); band([x0, z0], [x0, zf], [x0 - 9, 1, 0]); band([x1, zf], [x1, zr], [x1 + 9, 1, 0]); band([G.x1, zr], [x1, zr], [0, 1, zr + 9]); b.mit(A.himmelOben).weg([[x0, yo, zf], [x1, yo, zf], [x1, yo, z0], [x0, yo, z0]], [0, 99, 0]); b.weg([[G.x1, yo, z0], [x1, yo, z0], [x1, yo, zr], [G.x1, yo, zr]], [0, 99, 0]);
  // Berge, Hügel, das Dorf
  b.mit(A.berg); for (const [a, h, w] of [[-4.6, 1.75, 1.5], [-2.2, 2.05, 1.7], [0.6, 1.7, 1.6], [3.4, 1.95, 1.8], [5.9, 1.6, 1.4]]) { b.mit(A.berg).prisma([[a - w, 0.4], [a + w, 0.4], [a, h]], zf + 0.01, zf + 0.03); b.mit(A.schnee).prisma([[a - w * 0.2, 0.4 + (h - 0.4) * 0.8], [a + w * 0.2, 0.4 + (h - 0.4) * 0.8], [a, h]], zf + 0.03, zf + 0.04); }
  for (const [a, h, w, s, d] of [[-3.6, 1.0, 2.6, A.huegel, 0.08], [0.4, 0.85, 2.8, A.huegel, 0.08], [4.4, 1.05, 2.9, A.huegel, 0.08], [-1.6, 0.62, 2.4, A.huegelNah, 0.16], [2.6, 0.58, 2.6, A.huegelNah, 0.16], [6.2, 0.6, 1.6, A.huegelNah, 0.16]]) b.mit(s).prisma([[a - w, 0], [a + w, 0], [a + w * 0.55, h * 0.72], [a + w * 0.15, h], [a - w * 0.25, h * 0.97], [a - w * 0.65, h * 0.62]], zf + d, zf + d + 0.03);
  b.bei(-2.95, 0, zf + 0.5, () => { b.mit(A.haus).kasten(-0.14, 0.3, -0.14, 0.14, 1.3, 0.14, 0.006); b.kasten(0.14, 0.3, -0.16, 0.85, 0.78, 0.16, 0.006); b.mit(A.dach).bei(0, 1.3, 0, () => b.dreh([[0.2, 0], [0, 0.62]], 4, { start: Math.PI / 4 })); b.prisma([[0.12, 0.78], [0.88, 0.78], [0.5, 1.02]], -0.18, 0.18); b.mit(A.eisenMatt).kasten(-0.04, 1.0, 0.14, 0.04, 1.12, 0.145, 0); });      // die Kirche: Man sieht sie durchs linke Fenster
  for (const [x, w, h, d] of [[-1.5, 0.5, 0.4, 0.6], [-0.7, 0.42, 0.34, 0.75], [0.5, 0.55, 0.42, 0.6], [1.5, 0.4, 0.32, 0.8], [4.2, 0.5, 0.4, 0.7]]) b.bei(x, 0, zf + d, () => { b.mit(A.haus).kasten(-w / 2, 0, -0.14, w / 2, h + 0.25, 0.14, 0.004); b.mit(A.dach).prisma([[-w / 2 - 0.05, h + 0.25], [w / 2 + 0.05, h + 0.25], [0, h + 0.51]], -0.16, 0.16); });
  const baum = (x, z, g, s) => b.bei(x, 0, z, () => { b.mit(A.stamm).zylinder(0.06 * g, 0.045 * g, 0.5 * g, 6); b.mit(s).bei(0, 0.85 * g, 0, () => { b.mass(1, 1.2, 1); b.kugel(0.42 * g, 1, 0.14, Math.round(x * 7 + 40)); }); });
  for (const x of [-5.0, -4.1, -1.9, -0.2, 1.9, 4.6, 5.6, 6.6]) baum(x, z0 - 2.0 - r() * 0.6, 0.9 + r() * 0.5, r() < 0.4 ? A.baumHerbst : A.baum); baum(G.x1 + 2.0, -2.4, 1.25, A.baumHerbst); baum(G.x1 + 2.1, -0.4, 1.0, A.baum);
  // Lattenzaun der Wiese entlang, bis zum Weg
  for (const y of [0.3, 0.55]) b.mit(A.zaun).kasten(x0, y, z0 - 1.32, EIN[0] - 0.3, y + 0.06, z0 - 1.29, 0.004); for (let x = x0 + 0.2; x < EIN[0] - 0.3; x += 0.22) b.mit(A.zaun).kasten(x, 0, z0 - 1.29, x + 0.1, 0.72, z0 - 1.27, 0.004);
}
/** Der Eingang: Rahmen, darüber der Ochse, die Tür steht nach draussen offen (links, die Gäste kommen von rechts), innen eine Fussmatte */
function eingang(b) {
  b.bei(0, 0, G.z0, () => { tuerrahmen(b, EIN[0], EIN[1], TH); b.bei((EIN[0] + EIN[1]) / 2, TH + 0.3, 0.03, () => ochsenkopf(b, 0.95)); b.mit(A.leiste).kasten(EIN[0], 0, -0.06, EIN[1], 0.012, 0.06, 0.004); b.bei(EIN[0] + 0.01, 0, -0.07, () => { b.drehY(P2 + 0.12); ochsentuer(b, EIN[1] - EIN[0] - 0.03); }); });
  b.mit(A.filz).kasten(EIN[0] + 0.14, 0, G.z0 + 0.12, EIN[1] - 0.14, 0.012, G.z0 + 0.62, 0.005);
}
/** Der Stammtisch mit der Eckbank: Die Stammgäste sitzen an der Rückwand und schauen in die Stube */
function stammtisch(b) {
  const T = PL.STAMMTISCH, [x0, x1] = T.x, [z0, z1] = T.z, w = G.z0 + 0.004, l = G.x0 + 0.004, zb = T.bank[1], xb = PL.BANK[2], ze = PL.BANK[3], y = TISCH;
  b.mit(A.balken).kasten(l, 0, w, xb - 0.03, 0.4, zb - 0.06, 0.004); b.mit(A.bank).kasten(l, 0.4, w, xb, 0.45, zb, 0.014); b.kasten(l, 0.45, w, xb, 1.06, w + 0.05, 0.014); b.mit(A.polster).kasten(l + 0.52, 0.45, w + 0.06, xb - 0.04, 0.49, zb - 0.02, 0.018);
  b.mit(A.balkenZ).kasten(l, 0, zb - 0.06, l + 0.44, 0.4, ze, 0.004); b.mit(A.bankZ).kasten(l, 0.4, zb - 0.06, l + 0.5, 0.45, ze, 0.014); b.kasten(l, 0.45, zb, l + 0.05, 1.06, ze, 0.014); b.kasten(l, 0, ze - 0.05, l + 0.5, 0.74, ze, 0.016); b.mit(A.polster).kasten(l + 0.06, 0.45, w + 0.06, l + 0.48, 0.49, ze - 0.07, 0.018);
  b.mit(A.tischholz).kasten(x0, y - 0.05, z0, x1, y, z1, 0.016); { const xa = (S.stamm1.x + S.stamm2.x) / 2, xc = (S.stamm3.x + S.stamm4.x) / 2, za = z1 - 0.5, zc = z1 - 0.1; for (const x of [xa, xc]) { b.kasten(x - 0.05, 0.05, za + 0.06, x + 0.05, y - 0.05, zc - 0.06, 0.012); b.kasten(x - 0.07, 0, za, x + 0.07, 0.06, zc, 0.012); } b.kasten(xa, 0.2, (za + zc) / 2 - 0.03, xc, 0.27, (za + zc) / 2 + 0.03, 0.01); }      // die Böcke stehen zwischen den Plätzen und vorne: Wo die Stammgäste sitzen, ist unter dem Tisch frei
  // Was dem Stammtisch gehört: das Schild, die Jasstafel, der Jassteppich mit dem Stock, die Brezeli
  const zv = z1 - 0.14, m = (S.stamm2.x + S.stamm3.x) / 2;
  b.bei(m, y, zv, () => { b.mit(A.eisenMatt).dose(0.07, 0.018, 10, 0.005); b.rohr([[0, 0.018, 0], [0, 0.3, 0]], 0.009, 5); b.rohr([[-0.13, 0.3, 0], [0.13, 0.3, 0]], 0.008, 5); b.mit(F.gold).kasten(-0.125, 0.16, -0.006, 0.125, 0.285, 0.006, 0.004); b.mit(A.eisenMatt).bei(0, 0.195, 0.006, () => schrift(b, 'STAMM', 0.042, 0.002, 0.05, false)); b.bei(0, 0.335, 0, () => b.mit(F.gold).kugel(0.022, 1, 0)); });
  b.bei((S.stamm1.x + S.stamm2.x) / 2, y, zv, () => { b.drehY(0.2); b.mit(A.rahmen).kasten(-0.13, 0, -0.1, 0.13, 0.012, 0.1, 0.004); b.mit(A.tafel).kasten(-0.115, 0.012, -0.085, 0.115, 0.014, 0.085, 0); b.mit(A.kreide); for (let i = 0; i < 4; i++) b.kasten(-0.08 + i * 0.03, 0.014, -0.05, -0.072 + i * 0.03, 0.0155, 0.01, 0); b.kasten(0.03, 0.014, -0.05, 0.038, 0.0155, 0.04, 0); });
  b.bei((S.stamm3.x + S.stamm4.x) / 2, y, zv, () => { b.mit(A.polster).kasten(-0.17, 0, -0.11, 0.17, 0.006, 0.11, 0.003); for (let i = 0; i < 5; i++) b.bei(-0.05, 0.006 + i * 0.004, 0, () => { b.drehY(-0.5 + i * 0.25); b.mit(A.karte).kasten(-0.035, 0, -0.05, 0.035, 0.003, 0.05, 0.001); b.mit(i % 2 ? A.karoRot : A.eisenMatt).kasten(-0.012, 0.003, -0.016, 0.012, 0.0036, 0.016, 0); }); b.bei(0.1, 0.006, 0.02, () => b.mit(A.karte).kasten(-0.035, 0, -0.05, 0.035, 0.028, 0.05, 0.002)); });
  b.bei(S.stamm4.x + 0.3, y, zv + 0.02, () => { b.mit(A.korb).dreh([[0.05, 0], [0.085, 0.045], [0.075, 0.045], [0.045, 0.01], [0, 0.01]], 10, { boden: true }); for (let i = 0; i < 4; i++) b.bei(Math.cos(i * 1.7) * 0.03, 0.03 + i * 0.008, Math.sin(i * 1.7) * 0.03, () => { b.drehY(i); b.mit(A.brezel).rohr([[-0.03, 0, 0], [-0.02, 0, 0.025], [0.02, 0, 0.025], [0.03, 0, 0], [0, 0, -0.025], [-0.03, 0, 0]], 0.007, 4, false); }); });
}
/** Das Buffet an der linken Wand: Tresen mit dem Zapfhahn (das Glas darunter gehört dem Spiel), dahinter die Gestelle mit Gläsern und Flaschen, davor zwei Hocker und der Läufer */
function buffet(b) {
  const [, bz0, bx1, bz1] = PL.BUFFET, t = bx1 - G.x0;
  b.bei(G.x0, 0, 0, () => {
    b.drehY(P2); const a = -bz1, c = -bz0, zx = -S.zapf.z, zz = S.zapf.x - G.x0, y = S.zapf.h;      // x zeigt nach hinten (−z), z in den Raum
    b.mit(A.buffet).kasten(a, 0, 0.004, c, y - 0.05, t - 0.04, 0.012); b.mit(A.platte).kasten(a - 0.04, y - 0.05, 0.004, c + 0.04, y, t + 0.03, 0.014); b.mit(A.leiste).kasten(a - 0.01, 0, t - 0.04, c + 0.01, 0.1, t - 0.02, 0.006);
    { const n = 4, w = (c - a) / n; for (let i = 0; i < n; i++) b.mit(A.buffetFeld).kasten(a + i * w + 0.08, 0.18, t - 0.04, a + (i + 1) * w - 0.08, y - 0.16, t - 0.018, 0.012); } b.mit(A.buffetFeld).kasten(a - 0.012, 0.18, 0.1, a, y - 0.16, t - 0.14, 0.004); b.kasten(c, 0.18, 0.1, c + 0.012, y - 0.16, t - 0.14, 0.004);
    // der Zapfhahn: Messingsäule mit zwei Hähnen, der vordere endet 30 cm über dem Tropfblech, genau über der Station
    b.mit(A.blech).kasten(zx - 0.17, y - 0.004, zz - 0.13, zx + 0.3, y + 0.004, zz + 0.13, 0.003); b.mit(A.eisenMatt); for (let i = 0; i < 7; i++) b.kasten(zx - 0.15 + i * 0.07, y + 0.004, zz - 0.11, zx - 0.135 + i * 0.07, y + 0.007, zz + 0.11, 0);
    b.bei(zx + 0.13, y, zz - 0.2, () => { b.mit(F.gold).dreh([[0.07, 0], [0.075, 0.02], [0.04, 0.05], [0.036, 0.3], [0.05, 0.33], [0.05, 0.4], [0.03, 0.43], [0, 0.44]], 12, { boden: true });
      for (const [dx, dz] of [[-0.13, 0.2], [0.14, 0.16]]) { b.mit(F.gold).rohr([[dx * 0.2, 0.36, 0.03], [dx * 0.7, 0.385, dz * 0.6], [dx, 0.36, dz], [dx, 0.31, dz]], [0.022, 0.02, 0.018, 0.014], 7); b.mit(A.eisenMatt).rohr([[dx * 0.75, 0.39, dz * 0.68], [dx * 0.75, 0.47, dz * 0.62], [dx * 0.75, 0.56, dz * 0.5]], [0.012, 0.014, 0.02], 6); } });
    // Gestelle an der Wand: Gläser, Flaschen, Teller
    for (const [h, was] of [[1.42, 0], [1.86, 1]]) { b.mit(A.leiste).kasten(a + 0.1, h, 0.004, c - 0.1, h + 0.035, 0.24, 0.008); for (const x of [a + 0.25, (a + c) / 2, c - 0.25]) b.mit(A.eisenMatt).rohr([[x, h - 0.2, 0.02], [x, h - 0.08, 0.14], [x, h, 0.2]], 0.01, 5);
      if (was === 0) { for (let i = 0; i < 9; i++) b.bei(a + 0.25 + i * 0.105, h + 0.035, 0.12 + (i % 2) * 0.05, () => glas(b, 0.034, 0.13)); for (let i = 0; i < 4; i++) b.bei(a + 1.35 + i * 0.13, h + 0.035, 0.13, () => glas(b, 0.04, 0.1)); b.bei(c - 0.4, h + 0.035, 0.13, () => tellerstapel(b, 5, 0.12)); }
      else { for (let i = 0; i < 5; i++) b.bei(a + 0.3 + i * 0.13, h + 0.035, 0.13, () => { b.mit(i % 2 ? A.flasche : A.stuhl).dreh([[0.038, 0], [0.04, 0.16], [0.016, 0.22], [0.015, 0.3]], 8, { boden: true, deckel: true }); b.mit(A.karoWeiss).dreh([[0.041, 0.05], [0.041, 0.12]], 8); }); for (let i = 0; i < 6; i++) b.bei(a + 1.15 + i * 0.1, h + 0.035, 0.12, () => glas(b, 0.03, 0.1)); b.bei(c - 0.35, h + 0.035, 0.13, () => geranientopf(b, 4)); } }
    b.bei(c - 0.25, y, t - 0.1, () => { b.mit(A.steingut).dreh([[0.05, 0], [0.07, 0.05], [0.06, 0.11], [0.045, 0.13], [0.03, 0.13], [0, 0.11]], 10, { boden: true }); b.bei(0, 0.06, 0, () => { b.mit(A.baumHerbst).kugel(0.07, 1, 0.3, 3); }); });
    b.bei(a + 0.34, y - 0.05, t + 0.032, () => karotuch(b, 0.3, 0.4));
  });
  for (const [x, z] of PL.HOCKER) b.bei(x, 0, z, () => hocker(b));
  { const x0 = bx1 + 0.12, x1 = bx1 + 0.92, z0 = bz0 + 0.05, z1 = bz1 - 0.05, y = 0.004; b.mit(A.laeufer).weg([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -9, 0]); for (const x of [x0 + 0.06, x1 - 0.1]) b.mit(A.laeuferRand).weg([[x, y + 0.001, z0], [x + 0.04, y + 0.001, z0], [x + 0.04, y + 0.001, z1], [x, y + 0.001, z1]], [0, -9, 0]); }
}
/** Der grüne Kachelofen an der rechten Wand, mit Feuer hinter dem Türchen; daneben der Korb mit den Scheitern */
function kachelofen(b) {
  const [ox0, oz0, , oz1] = PL.OFEN, t = G.x1 - ox0;
  b.bei(G.x1, 0, 0, () => {
    b.drehY(-P2); const a = oz0 + 0.02, c = oz1 - 0.02, tt = t - 0.04, m = (a + c) / 2;      // x zeigt nach vorne, z in den Raum
    b.mit(A.eisenMatt).kasten(a - 0.02, 0, 0.004, c + 0.02, 0.12, tt + 0.02, 0.012); b.mit(A.ofenDunkel).kasten(a, 0.12, 0.004, c, 1.2, tt, 0.012); b.mit(A.ofen).kasten(a - 0.03, 1.2, 0.004, c + 0.03, 1.27, tt + 0.03, 0.014); b.mit(A.ofenDunkel).kasten(a + 0.24, 1.27, 0.004, c - 0.24, 1.86, tt - 0.16, 0.012); b.mit(A.ofen).kasten(a + 0.21, 1.86, 0.004, c - 0.21, 1.93, tt - 0.13, 0.014);
    const kachel = (x, y, w, h, z, s = A.ofen) => { b.mit(s).kasten(x + 0.012, y + 0.012, z - 0.004, x + w - 0.012, y + h - 0.012, z + 0.02, 0.014); b.mit(A.ofenHell).bei(x + w / 2, y + h / 2, z + 0.02, () => { b.mass(1, 1, 0.35); b.kugel(Math.min(w, h) * 0.22, 1, 0); }); };
    const n = 6, w = (c - a) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) if (!(j < 3 && j > 0 && (i === 2 || i === 3))) kachel(a + i * w, 0.14 + j * 0.265, w, 0.26, tt);
    for (const x of [a, c]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) b.in(() => { b.schieb(x, 0, 0); b.drehY(x === a ? -P2 : P2); kachel(x === a ? 0.03 + i * ((tt - 0.05) / 3) : -(tt - 0.02) + i * ((tt - 0.05) / 3), 0.14 + j * 0.265, (tt - 0.05) / 3, 0.26, 0); });
    { const u = (c - a - 0.48) / 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) kachel(a + 0.24 + i * u, 1.29 + j * 0.28, u, 0.27, tt - 0.16); }
    // das Türchen: Dahinter brennt es
    b.mit(A.eisenMatt).kasten(m - 0.21, 0.4, tt - 0.004, m + 0.21, 0.94, tt + 0.03, 0.014); b.mit(A.glut).kasten(m - 0.15, 0.46, tt + 0.03, m + 0.15, 0.84, tt + 0.034, 0); b.mit(A.glutHell).prisma([[m - 0.1, 0.46], [m + 0.1, 0.46], [m + 0.04, 0.66], [m, 0.74], [m - 0.05, 0.62]], tt + 0.034, tt + 0.037);
    b.mit(A.eisenMatt); for (const x of [-0.075, 0, 0.075]) b.kasten(m + x - 0.008, 0.46, tt + 0.036, m + x + 0.008, 0.84, tt + 0.044, 0.002); b.kasten(m - 0.15, 0.6, tt + 0.036, m + 0.15, 0.616, tt + 0.044, 0.002); b.mit(F.gold).bei(m + 0.18, 0.67, tt + 0.045, () => b.kugel(0.02, 1, 0));
    b.bei(m - 0.3, 1.93, tt - 0.4, () => { b.mit(A.ton).dreh([[0.05, 0], [0.08, 0.06], [0.07, 0.15], [0.04, 0.19], [0.05, 0.21], [0.03, 0.21], [0, 0.19]], 10, { boden: true }); b.bei(0, 0.3, 0, () => { b.mit(A.baumHerbst).kugel(0.13, 1, 0.3, 6); }); });
  });
  b.bei(PL.KORB[0], 0, PL.KORB[1], () => { const r = zufall(6); b.mit(A.korb).dreh([[0.19, 0], [0.24, 0.3], [0.25, 0.34], [0.225, 0.34], [0.215, 0.3], [0.17, 0.03], [0, 0.03]], 12, { boden: true }); b.mit(A.korbDunkel).dreh([[0.245, 0.1], [0.25, 0.14]], 12); b.dreh([[0.25, 0.22], [0.255, 0.26]], 12); for (let i = 0; i < 6; i++) b.bei((r() - 0.5) * 0.16, 0.1 + i * 0.02, (r() - 0.5) * 0.16, () => { b.drehY(r() * 6); b.drehZ(0.3 + r() * 0.3); b.mit(A.rinde).zylinder(0.05, 0.05, 0.42, 6, { deckel: false }); b.mit(A.scheit).dreh([[0.05, 0.42], [0, 0.424]], 6); }); });
}
/** Garderobenständer beim Eingang: ein Lodenmantel und ein Hut mit Feder */
function garderobe(b) {
  b.bei(4.05, 0, -2.85, () => {
    b.mit(A.stuhl); for (let i = 0; i < 3; i++) { const w = (i / 3) * Math.PI * 2 + 0.4; b.rohr([[Math.cos(w) * 0.19, 0, Math.sin(w) * 0.19], [0, 0.22, 0]], 0.022, 5); } b.zylinder(0.028, 0.024, 1.78, 8); b.bei(0, 1.78, 0, () => b.kugel(0.045, 1, 0));
    for (let i = 0; i < 4; i++) { const w = (i / 4) * Math.PI * 2 + 0.8; b.rohr([[0, 1.6, 0], [Math.cos(w) * 0.1, 1.66, Math.sin(w) * 0.1], [Math.cos(w) * 0.13, 1.72, Math.sin(w) * 0.13]], 0.012, 5); }
    b.bei(-0.1, 0, 0.06, () => { b.mit(A.loden).dreh([[0.15, 0.62], [0.13, 1.2], [0.1, 1.56], [0.03, 1.64]], 9, { boden: true, deckel: true }); });
    b.bei(0.09, 1.7, -0.08, () => { b.drehZ(-0.5); b.mit(A.hut).dreh([[0.14, 0], [0.15, 0.012], [0.08, 0.02], [0.075, 0.1], [0, 0.115]], 10, { boden: true }); b.mit(A.karoRot).dreh([[0.082, 0.02], [0.08, 0.045]], 10); b.mit(A.kreide).rohr([[0.08, 0.03, 0], [0.11, 0.14, 0.02]], [0.012, 0.003], 4); });
  });
}
/** Vorne, unten im Bild: der Sockel der Wand zur Küche, die Pfosten der Schwingtür, die Theke der Durchreiche und ein Streifen Küchenboden */
function sVorne(b) {
  const t = G.tuerBreite / 2, m = G.tuer, h = 0.3, z = G.z1, [dx0, dz0, dx1] = PL.DURCHREICHE;
  for (const [a, c] of [[G.x0, m - t - 0.12], [m + t + 0.12, dx0], [dx1, G.x1]]) { b.mit(A.balken).kasten(a, 0, z, c, h, z + WAND, 0); b.mit(A.leiste).kasten(a, h, z - 0.015, c, h + 0.025, z + WAND + 0.015, 0.006); }
  for (const x of [m - t - 0.06, m + t + 0.06]) { b.mit(A.rahmen).kasten(x - 0.06, 0, z - 0.02, x + 0.06, 0.9, z + WAND + 0.02, 0.016); b.kasten(x - (x < m ? 0.08 : 0.06), 0.9, z - 0.04, x + (x < m ? 0.06 : 0.08), 0.94, z + WAND + 0.04, 0.012); b.mit(F.gold).bei(x, 0.995, z + WAND / 2, () => b.kugel(0.058, 1, 0)); }
  b.mit(A.leiste).kasten(m - t, -0.01, z - 0.01, m + t, 0.012, z + WAND + 0.01, 0.004);
  b.mit(A.salbei).kasten(dx0, 0.05, dz0 + 0.05, dx1, 0.69, z + WAND - 0.02, 0.01); b.mit(A.salbeiDunkel).kasten(dx0, 0, dz0 + 0.09, dx1, 0.05, z + WAND - 0.02, 0); { const n = 3, w = (dx1 - dx0) / n; for (let i = 0; i < n; i++) b.mit(A.salbeiHell).kasten(dx0 + i * w + 0.06, 0.13, dz0 + 0.03, dx0 + (i + 1) * w - 0.06, 0.61, dz0 + 0.05, 0.01); }
  b.mit(A.platte).kasten(dx0 - 0.03, 0.69, dz0, dx1 + 0.03, LUKE[2], z + WAND + 0.02, 0.012);
  dielen(b, G.x0, V, G.x1, V + 2.4, 31);
}
function sDecke(b) {
  b.mit(A.decke).weg([[G.x0, OBEN, G.z0], [G.x1, OBEN, G.z0], [G.x1, OBEN, G.z1], [G.x0, OBEN, G.z1]], [0, 99, 0]);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) b.mit(A.balkenZ).kasten(x - 0.1, OBEN - 0.18, G.z0, x + 0.1, OBEN, G.z1 - 0.02, 0.012);
}
/** Die Wand zur Küche in voller Höhe, mit den Öffnungen für Schwingtür und Durchreiche. Sie steht einen Hauch vor dem Sockel, der im Blick von oben stehen bleibt */
function wandZurKueche(b) {
  const t = G.tuerBreite / 2, m = G.tuer, z = G.z1 - 0.05;      // vor Pfosten und Kappe der Schwingtür: Lägen Wand und Pfosten in einer Ebene, flimmerte es
  mauer(b, [G.x1, z], [G.x0, z], [0, 1, z + 9], [[G.x1 - LUKE[1], G.x1 - LUKE[0], LUKE[2], LUKE[3]], [G.x1 - (m + t), G.x1 - (m - t), 0, TH]]);
  b.mit(A.balken).kasten(G.x0, H, z - 0.07, G.x1, OBEN, z, 0.014); for (const [a, c] of [[G.x0, m - t - 0.15], [LUKE[1] + 0.1, G.x1]]) { b.mit(A.leiste).kasten(a, TAEFER - 0.025, z - 0.04, c, TAEFER + 0.035, z, 0.01); b.kasten(a, 0, z - 0.022, c, 0.11, z, 0.006); }
  b.bei(0, 0, z, () => { b.mit(A.rahmen).kasten(m - t - 0.15, 0, -0.06, m - t, TH + 0.02, WAND + 0.1, 0.014); b.kasten(m + t, 0, -0.06, m + t + 0.15, TH + 0.02, WAND + 0.1, 0.014); b.kasten(m - t - 0.17, TH, -0.07, m + t + 0.17, TH + 0.12, WAND + 0.1, 0.016); b.bei(m, TH + 0.33, -0.03, () => { b.drehY(Math.PI); ochsenkopf(b, 1.0); });      // der Rahmen umschliesst die halbhohen Pfosten samt Kugel
    b.mit(A.passholz).kasten(LUKE[0] - 0.1, LUKE[2], -0.06, LUKE[0], LUKE[3] + 0.1, 0.03, 0.014); b.kasten(LUKE[1], LUKE[2], -0.06, LUKE[1] + 0.1, LUKE[3] + 0.1, 0.03, 0.014); b.kasten(LUKE[0] - 0.1, LUKE[3], -0.07, LUKE[1] + 0.1, LUKE[3] + 0.1, 0.03, 0.016); });
}
/** Was man durch Schwingtür und Durchreiche von der Küche sieht: Wände, ein grüner Schrank, Kupfer. Beginnt an der Wand der Stube */
function kuechenblick(b) {
  const [x0, x1, z1] = BLICK, z0 = G.z1 - 0.05;
  mauer(b, [x0, z1], [x1, z1], [0, 1, z1 + 9]); mauer(b, [x0, z0], [x0, z1], [x0 - 9, 1, 0]); mauer(b, [x1, z1], [x1, z0], [x1 + 9, 1, 0]);
  b.bei(0, 0, z1, () => { b.drehY(Math.PI); schrank(b, -x1 + 0.3, -x0 - 0.3, 0.6); b.mit(A.platte).kasten(-x1 + 0.28, 0.69, 0.004, -x0 - 0.28, THEKE, 0.64, 0.012); b.bei(-1.6, THEKE, 0.3, () => topf(b, 0.19, 0.2)); b.bei(-0.2, THEKE, 0.3, () => topf(b, 0.14, 0.14)); b.mit(F.gold).rohr([[-2.2, 1.9, 0.07], [0.6, 1.9, 0.07]], 0.012, 6); [[-1.9, 0.17], [-1.3, 0.15], [-0.7, 0.13], [-0.1, 0.16], [0.4, 0.12]].forEach(([x, r]) => b.bei(x, 1.89, 0.07, () => haengepfanne(b, r))); });
}
