// Ort 4, «Goldener Ochsen»: Küche und Stube der Dorfbeiz. Vorlagen: docs/bilder/orte/04-Goldener-Ochsen/.
// Wie im Finale liegt die Stube hinter der Rückwand der Küche und die Küche vor der Stube (unten im Bild). Jeder Raum baut vom anderen nur eine Kulisse,
// und die endet an der eigenen Wand. Draussen ist später Nachmittag: Wiese, Hügel, Kirchturm. Was draussen steht, bleibt unter der dunklen Kappe (aussen),
// damit im Blick von oben nichts über die Wände ragt. Lampen und Decken sieht nur die Ich-Sicht (nurIch).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { OCHSEN } from '../src/gemeinsam/orte/ochsen.js';
import { F } from './farben.js';
import { aussen, kiste, tellerstapel, topf, haengepfanne, haengelampe, pfeffermuehle, flamme, flasche, knauf, konsole, tuerblatt, holzrahmen, holzfelder, bretterplatte, laufmeter, deckenbalken, landschrank, karotuch, blumentopf, nurIch, himmelsband } from './teile.js';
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
  putz: stoff(0xf3e4c6, { muster: M.putz }), decke: stoff(0xf4e6cb, { leucht: 0.14, muster: M.putz }), taefer: stoff(0x7d4a29, { muster: M.bretter }), balken: stoff(0x5b3520, { muster: M.holzX }),
  leiste: stoff(0x6b3e22, { muster: M.holzX }), diele: [0.9, 0.96, 1, 1.05, 1.1].map((h) => stoff([0.64 * h, 0.42 * h, 0.235 * h], { muster: M.holzX })),
  salbei: stoff(0x6f9560), salbeiHell: stoff(0x86ab72), salbeiDunkel: stoff(0x4f7347),
  buffet: stoff(0x6e3f24, { muster: M.bretter }),
  eisenMatt: stoff(0x1f1c1c),
  glut: stoff(0xff8a2a, { leucht: 2.6 }), glutHell: stoff(0xffd060, { leucht: 3.2 }),
  rahmen: stoff(0xb9742f, { muster: M.holzX }), rahmenZ: stoff(0xb9742f, { muster: M.holzZ }),


  blatt: stoff(0x4f9a3b, { muster: M.laub }), blattDunkel: stoff(0x3a7c33, { muster: M.laub }), bluete: stoff(0xe2322c, { leucht: 0.25, muster: M.bluete }),
  filz: stoff(0x6a2a24), tafel: stoff(0x232b28), kreide: stoff(0xf2ecdc), laeufer: stoff(0xa3262c, { muster: M.teppich }), laeuferRand: stoff(0xd9a23a),
  himmelOben: stoff(0x9fcfe8, { leucht: 1.2 }), himmelMitte: stoff(0xd3e6dc, { leucht: 1.2 }), berg: stoff(0x8fa9bb, { leucht: 0.75 }), schnee: stoff(0xf3f3f0, { leucht: 0.9 }),
  huegel: stoff(0x86b45c, { leucht: 0.6 }), huegelNah: stoff(0x5f9a4c, { leucht: 0.5, muster: M.gras }), wiese: stoff(0x7fb052, { leucht: 0.42, muster: M.gras }), kies: stoff(0xdcc496, { leucht: 0.4 }), haus: stoff(0xf4ead4, { leucht: 0.7 }), dach: stoff(0xb5482c, { leucht: 0.5 }),
  baum: stoff(0x4a8a3c, { leucht: 0.4, muster: M.laub }), baumHerbst: stoff(0xe09a2c, { leucht: 0.5, muster: M.laub }), stamm: stoff(0x6a4a30, { leucht: 0.3 }), zaun: stoff(0xb98a56, { leucht: 0.35 }),
  stube: stoff(0xf3dcae, { leucht: 0.5 }), stubeHolz: stoff(0x7d4a29, { leucht: 0.3 }),
};
/** Die Farben für alles, was aus Blender kommt und sich einfärben lässt */
const T = { rahmen: 0xb9742f, pass: 0xe0a23a, leiste: 0x6f4024, balken: 0x5e3621, buffet: 0x84512e, platte: 0xdba865, salbei: 0x86ab72, tuer: 0x2c5237 };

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
  const s = ([x, z]) => (n[0] ? -n[0] * z : n[1] * x), u = Math.min(s(a), s(c)), v = Math.max(s(a), s(c));      // entlang der Wand, von ihr aus gesehen nach rechts
  b.bei(n[0] ? a[0] : 0, 0, n[0] ? 0 : a[1], () => { b.drehY(n[0] ? n[0] * P2 : n[1] > 0 ? 0 : Math.PI); if (leiste) laufmeter(b, 'landhaus/leisten', u, v, T.leiste); if (band) laufmeter(b, 'landhaus/balken', u, v, T.balken, H); });
}
/** Tafel mit Holzrahmen an der Wand bei z = 0, aussen von x0, y0 bis x1, y1 */
function tafel(b, x0, y0, x1, y1, g = 0.42) { const r = 0.1 * g; holzrahmen(b, x0 + r, y0 + r, x1 - r, y1 - r, T.rahmen, g); b.mit(A.tafel).kasten(x0 + r - 0.01, y0 + r - 0.01, 0.002, x1 - r + 0.01, y1 - r + 0.01, 0.014, 0); }
/** Der goldene Ochsenkopf, das Wappen des Hauses. Schaut nach +z, etwa 40 cm breit */
function ochsenkopf(b, g = 1) { b.in(() => { b.mass(g); b.modell('ochsen/ochsenkopf'); }); }
/** Die grüne Tür des Hauses: Scharnier bei x = 0, schaut nach +z. Mit Bullauge, Beschlägen und dem Ochsen */
function ochsentuer(b, breit) { tuerblatt(b, breit, A.himmelMitte, T.tuer); b.bei(breit / 2, 0.86, 0.045, () => ochsenkopf(b, 0.72)); }

/** Geranien: ein Kistchen voller roter Blüten, steht auf y = 0 */
function geranien(b, breit, samen, kistchen = true) {
  const r = zufall(samen), n = Math.max(2, Math.round(breit / 0.16)); if (kistchen) b.modell('landhaus/pflanzkiste', { ton: T.rahmen, auf: { x: breit, rand: 0.08 } });
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * (breit - 0.08); b.bei(x, 0.15 + r() * 0.03, (r() - 0.5) * 0.04, () => { b.mit(i % 2 ? A.blatt : A.blattDunkel).kugel(0.085, 1, 0.16, i + samen); }); b.bei(x + (r() - 0.5) * 0.05, 0.25 + r() * 0.05, (r() - 0.5) * 0.06, () => b.mit(A.bluete).kugel(0.05 + r() * 0.012, 1, 0.14, i + 2)); b.bei(x + 0.06, 0.2 + r() * 0.04, 0.05, () => b.mit(A.bluete).kugel(0.036, 1, 0.14, i + 5)); }
}
/** Blumentopf mit Geranien, steht auf y = 0 */
function geranientopf(b, samen = 3) { blumentopf(b, 0.1); b.bei(0, 0.02, 0, () => geranien(b, 0.2, samen, false)); }
/** Fenster in einer Wand bei z = 0 (schaut nach +z) von x0 bis x1: Rahmen, Kreuz, Sims, Stange mit karierten Vorhänglein; draussen auf dem Sims die Geranien */
function fenster(b, x0, x1, samen) {
  const [y0, y1] = FY, m = (x0 + x1) / 2, s = y1 + 0.14; holzrahmen(b, x0, y0, x1, y1, T.rahmen, 0.75);
  b.mit(A.rahmen).kasten(m - 0.022, y0, -0.035, m + 0.022, y1, 0.005, 0.006); b.kasten(x0, (y0 + y1) / 2 - 0.02, -0.035, x1, (y0 + y1) / 2 + 0.02, 0.005, 0.006); bretterplatte(b, x0 - 0.14, 0, x1 + 0.14, 0.14, y0 - 0.065, 0.035, T.leiste); b.mit(A.leiste).kasten(x0 - 0.13, y0 - 0.1, -0.24, x1 + 0.13, y0 - 0.07, -0.04, 0.008);
  b.mit(F.goldMatt).rohr([[x0 - 0.2, s, 0.09], [x1 + 0.2, s, 0.09]], 0.012, 7); for (const x of [x0 - 0.2, x1 + 0.2]) b.bei(x, s, 0.09, () => { b.drehY(x < m ? -P2 : P2); knauf(b, 0, 0, 0, 0.026); }); for (const x of [x0 - 0.1, x1 + 0.1]) b.mit(A.eisenMatt).kasten(x - 0.012, s - 0.012, 0, x + 0.012, s + 0.012, 0.09, 0.003);
  for (const k of [-1, 1]) b.bei(k < 0 ? x0 - 0.15 : x1 + 0.15, s - 0.006, 0.064, () => { b.mass(-k, 1, 1); b.modell('ochsen/vorhang'); });
  b.bei(m, y0 - 0.07, -0.15, () => geranien(b, x1 - x0 - 0.2, samen));
}

/** Kleiner Tisch mit rot-weiss kariertem Tuch (Mitte bei 0,0,0), Kerze und Geranien, davor (bei −STUHL) die Stabelle. Seine Ecken sind rund: So bleibt er im Kreis, um den alle herumgehen */
function tischKlein(b, nr) {
  b.modell('ochsen/tisch'); b.bei(0, 0, -STUHL, () => b.modell('ochsen/stabelle'));
  b.bei(-0.34, TISCH, 0.24, () => { b.drehY(nr); b.modell('landhaus/kerzenstaender'); b.bei(0, 0.2, 0, () => flamme(b)); });
  b.bei(-0.35, TISCH, -0.02, () => { b.mass(0.68); blumentopf(b, 0.095); b.bei(0, 0.01, 0, () => geranien(b, 0.2, nr + 3, false)); });
}

/** Glas auf dem Gestell */
function glas(b, r = 0.03, h = 0.12) { b.in(() => { b.mass(r / 0.034, h / 0.13, r / 0.034); b.modell('landhaus/bierglas'); }); }
/** Steinguttopf mit blauem Band und Holzdeckel */
function steintopf(b, r = 0.085, h = 0.27) { b.in(() => { b.mass(r / 0.085, h / 0.27, r / 0.085); b.modell('landhaus/steintopf'); }); }
/** Schrank in Salbeigrün mit Messingknöpfen: Rückseite bei z = 0, von x0 bis x1, so tief und so hoch */
function schrank(b, x0, x1, tiefe, h = 0.69) { landschrank(b, x0, x1, tiefe, h, T.salbei, A.salbei, A.salbeiDunkel); }

// ============================================================ Küche ============================================================
export function kueche(b) {
  aussen(b, K, OBEN, VK);
  dielen(b, K.x0, K.z0, K.x1, VK, 11); kWaende(b); herdzeile(b); kLinks(b); kInsel(b); kRechts(b);
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand); nurIch(b, 1, (b) => { for (const [x, z] of [[-1.9, -0.9], [0, 0.75], [1.9, -0.9]]) b.bei(x, OBEN, z, () => haengelampe(b, -0.72, 0.3)); });
}
function kWaende(b) {
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [K.x1 + 9, 1, 0];
  mauer(b, [K.x0, K.z0], [K.x1, K.z0], hz, [[T0 - K.x0, T1 - K.x0, 0, TH]]); mauer(b, [K.x0, VK], [K.x0, K.z0], hl); mauer(b, [K.x1, K.z0], [K.x1, VK], hr, [[PASS[0] - K.z0, PASS[1] - K.z0, PASS[2], PASS[3]]]);
  for (const [a, c] of [[K.x0, PL.HERD[0] + 0.04], [-0.71, T0 - 0.1]]) leisten(b, [a, K.z0], [c, K.z0], [0, 1], false); leisten(b, [T1 + 0.1, K.z0], [K.x1, K.z0], [0, 1], false); leisten(b, [K.x0, K.z0], [K.x1, K.z0], [0, 1], true, false);
  leisten(b, [K.x0, K.z0], [K.x0, VK], [1, 0]); leisten(b, [K.x1, K.z0], [K.x1, PASS[0] - 0.09], [-1, 0], false); leisten(b, [K.x1, PASS[1] + 0.09], [K.x1, VK], [-1, 0], false); leisten(b, [K.x1, K.z0], [K.x1, VK], [-1, 0], true, false);
  // Schwingtür zur Stube: Rahmen, darüber der Ochse; dahinter ein Stück Stube, das an der Wand endet
  b.bei(0, 0, K.z0, () => { holzrahmen(b, T0, null, T1, TH, T.rahmen); b.bei(K.tuer, TH + 0.33, 0.03, () => ochsenkopf(b, 1.05)); });
  { const x0 = T0 - 0.45, x1 = T1 + 0.45, z = K.z0 - 1.5, h = TH + 0.3; dielen(b, x0, z, x1, K.z0, 5); b.mit(A.stubeHolz).weg([[x0, 0, z], [x1, 0, z], [x1, TAEFER, z], [x0, TAEFER, z]], [0, 1, z - 9]); b.mit(A.stube).weg([[x0, TAEFER, z], [x1, TAEFER, z], [x1, h, z], [x0, h, z]], [0, 1, z - 9]);
    for (const x of [x0, x1]) { b.mit(A.stubeHolz).weg([[x, 0, z], [x, 0, K.z0], [x, TAEFER, K.z0], [x, TAEFER, z]], [x < K.tuer ? x - 9 : x + 9, 1, 0]); b.mit(A.stube).weg([[x, TAEFER, z], [x, TAEFER, K.z0], [x, h, K.z0], [x, h, z]], [x < K.tuer ? x - 9 : x + 9, 1, 0]); } b.mit(A.stube).weg([[x0, h, z], [x1, h, z], [x1, h, K.z0], [x0, h, K.z0]], [0, 99, 0]); }
  // Durchreiche: Rahmen und Sims; dahinter ein Tisch der Stube im Lampenschein
  b.bei(K.x1, 0, 0, () => {
    b.drehY(-P2); const [z0, z1, y0, y1] = PASS;      // x zeigt nach vorne, z in die Küche
    holzrahmen(b, z0, y0, z1, y1, T.pass); bretterplatte(b, z0 - 0.1, -0.3, z1 + 0.1, 0.07, y0 + 0.004, 0.045, T.platte);
    const a = z0 - 0.6, c = z1 + 0.6, t = -1.7, h = 2.3; b.mit(A.diele[2]).weg([[a, 0, 0], [c, 0, 0], [c, 0, t], [a, 0, t]], [0, -9, 0]); b.mit(A.stubeHolz).weg([[a, 0, t], [c, 0, t], [c, TAEFER, t], [a, TAEFER, t]], [0, 1, t - 9]); b.mit(A.stube).weg([[a, TAEFER, t], [c, TAEFER, t], [c, h, t], [a, h, t]], [0, 1, t - 9]);
    for (const x of [a, c]) b.mit(A.stube).weg([[x, 0, t], [x, 0, 0], [x, h, 0], [x, h, t]], [x < 1 ? x - 9 : x + 9, 1, 0]); b.weg([[a, h, t], [c, h, t], [c, h, 0], [a, h, 0]], [0, 99, 0]);
    b.bei(0.9, 0, -1.05, () => { b.drehY(P2); tischKlein(b, 2); }); b.bei(0.1, 0, -1.3, () => b.modell('ochsen/stabelle')); b.bei(1.62, 1.45, t + 0.004, () => { b.mass(1.1); b.modell('ochsen/bildberg'); });
  });
}
/** Hinten: der Gusseisenherd mit der Kupferhaube, daneben der Schrank mit Apfelmus und Magronen; in der Ecke die Scheiter */
function herdzeile(b) {
  const [hx0, , hx1] = PL.HERD, x1 = -0.72, t = 0.82, m = (hx0 + 0.05 + x1) / 2;
  b.bei(0, 0, K.z0, () => {
    b.bei(m, 0, 0, () => b.modell('ochsen/gussherd')); b.bei(m - 0.85, 0.665, 0.875, () => karotuch(b, 1.05, 1.05)); b.bei(m, 1.67, 0, () => { b.mass(1, (OBEN - 0.004 - 1.67) / 1.17, 1); b.modell('ochsen/kupferhaube'); });
    // der Schrank daneben: Wecker (gekauft), Apfelmus im Steinguttopf, Magronen in der Blechdose
    const s0 = x1 + 0.02; schrank(b, s0, hx1, t - 0.04); bretterplatte(b, s0 - 0.01, 0.004, hx1 + 0.02, t + 0.02, THEKE, 0.05, T.platte);
    b.bei(S.apfelmus.x, THEKE, S.apfelmus.z - K.z0, () => b.modell('ochsen/apfelmus')); b.bei(S.hoernli.x, THEKE, S.hoernli.z - K.z0, () => b.modell('ochsen/hoernlidose'));
    // Tablar mit Geschirr und Geranien, darunter die Kupferpfannen
    bretterplatte(b, s0 + 0.05, 0.004, hx1 - 0.02, 0.3, 1.78, 0.04, T.platte); for (const x of [s0 + 0.14, hx1 - 0.14]) konsole(b, x, 1.74, 0.27);
    b.bei(s0 + 0.32, 1.78, 0.16, () => tellerstapel(b, 6, 0.13)); b.bei(s0 + 0.7, 1.78, 0.16, () => { b.drehY(-0.3); b.modell('landhaus/krug'); }); b.bei(s0 + 1.02, 1.78, 0.16, () => steintopf(b, 0.07, 0.2)); b.bei(hx1 - 0.3, 1.78, 0.16, () => geranientopf(b, 5));
    b.mit(F.gold).rohr([[s0 + 0.24, 1.6, 0.07], [hx1 - 0.6, 1.6, 0.07]], 0.012, 6); for (const x of [s0 + 0.26, hx1 - 0.62]) b.kasten(x - 0.012, 1.588, 0.004, x + 0.012, 1.612, 0.07, 0.004); [[s0 + 0.4, 0.15], [s0 + 0.74, 0.13], [s0 + 1.04, 0.11]].forEach(([x, r]) => b.bei(x, 1.59, 0.07, () => haengepfanne(b, r)));
    // Scheiter in der Ecke
    { const r = zufall(4), a = K.x0 + 0.004, c = hx0 - 0.02, n = 4, w = (c - a) / n; b.mit(A.balken).kasten(a, 0, 0.004, c, 0.05, 0.84, 0.006); for (let j = 0; j < 6; j++) for (let i = 0; i < n - (j % 2); i++) scheit(b, a + (i + 0.5 + (j % 2) * 0.5) * w, 0.105 + j * 0.098, 0.02, 0.9 + r() * 0.13, r() * 6); }
  });
}
/** Ein Scheit, liegt nach vorne (+z), das Ende mit den Jahrringen schaut in den Raum */
function scheit(b, x, y, z, l = 1, w = 0) { b.bei(x, y, z, () => { b.drehZ(w); b.mass(1, 1, l); b.modell('landhaus/scheit'); }); }
/** Links: Harasse mit Kartoffeln, Bratwürste, darüber Steingut und der Zwiebelzopf */
function kLinks(b) {
  b.bei(K.x0, 0, 0, () => {
    b.drehY(P2);      // x zeigt nach hinten (−z), z in den Raum
    const a = -0.2, c = 1.7, t = 0.78; schrank(b, a, c, t - 0.02); bretterplatte(b, a - 0.02, 0.004, c + 0.02, t + 0.02, THEKE, 0.05, T.platte);
    b.bei(-S.kartoffel.z, THEKE, S.kartoffel.x - K.x0 - 0.03, () => kiste(b, 'kartoffel', 0.64, 0.56, 3)); b.bei(-S.wurst.z, THEKE, S.wurst.x - K.x0, () => b.modell('ochsen/wurstbrett'));
    bretterplatte(b, 0.0, 0.004, 1.5, 0.27, 1.59, 0.04, T.platte); for (const x of [0.16, 1.34]) konsole(b, x, 1.55, 0.25);
    b.bei(0.24, 1.59, 0.14, () => steintopf(b, 0.075, 0.22)); b.bei(0.52, 1.59, 0.14, () => steintopf(b, 0.09, 0.28)); b.bei(0.86, 1.59, 0.14, () => { b.drehY(-0.5); b.mass(0.95); b.modell('landhaus/krug'); }); b.bei(1.25, 1.59, 0.14, () => geranientopf(b, 2));
    b.bei(1.63, 1.79, 0.004, () => b.modell('ochsen/zwiebelzopf'));
  });
}
/** Die Insel: ein Hackstock auf grünem Gestell, zwei Bretter; unten Teller und ein Kupfertopf */
function kInsel(b) {
  const [x0, z0, x1, z1] = PL.INSEL_ORT, m = (z0 + z1) / 2;
  b.bei((x0 + x1) / 2, 0.64, m, () => { b.mass((x1 - x0 + 0.08) / 2.78, (THEKE - 0.64) / 0.1, (z1 - z0 + 0.08) / 1.03); b.modell('moebel/blockplatte'); });
  b.mit(A.salbei).kasten(x0 + 0.05, 0.5, z0 + 0.05, x1 - 0.05, 0.64, z1 - 0.05, 0.004); bretterplatte(b, x0 + 0.03, z0 + 0.03, x1 - 0.03, z1 - 0.03, 0.165, 0.045, T.salbei);
  b.bei(0, 0, z1 - 0.052, () => { const n = 3, w = (x1 - x0 - 0.1) / n; for (let i = 0; i < n; i++) b.bei(x0 + 0.05 + (i + 0.5) * w, 0.502, 0, () => b.modell('landhaus/ladeland', { ton: T.salbei, auf: { x: w - 0.06, y: 0.135, rand: [0.1, 0.045] } })); });
  for (const x of [x0 + 0.03, x1 - 0.13]) for (const z of [z0 + 0.03, z1 - 0.13]) { b.mit(A.salbeiHell).kasten(x, 0.04, z, x + 0.1, 0.64, z + 0.1, 0.014); b.mit(F.gold).kasten(x - 0.006, 0, z - 0.006, x + 0.106, 0.055, z + 0.106, 0.01); }
  b.bei(x0 + 0.45, 0.165, m, () => tellerstapel(b, 6, 0.18)); b.bei(x0 + 0.9, 0.165, m, () => tellerstapel(b, 4, 0.16)); b.bei(x1 - 0.95, 0.165, m, () => steintopf(b, 0.1, 0.27)); b.bei(x1 - 0.5, 0.165, m, () => topf(b, 0.19, 0.17));
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, THEKE, S[id].z, () => { b.mass(1, (S[id].h - THEKE) / 0.045, 1); b.modell('moebel/schneidbrett'); });
  b.bei((S.brett1.x + S.brett2.x) / 2, THEKE, z0 + 0.2, () => pfeffermuehle(b, 0.28)); b.bei(x1 - 0.16, THEKE + 0.055, z0 + 0.25, () => { b.mass(0.82); b.modell('moebel/zwiebel'); }); b.bei(x1 - 0.32, 0.62, z1 + 0.05, () => karotuch(b, 1.15, 1.1));
}
/** Rechts: Spüle, Teller, der Pass und die Glocke (die Glocke selbst gehört der Bühne: Sie schwingt) */
function kRechts(b) {
  b.bei(K.x1, 0, 0, () => {
    b.drehY(-P2); const [, r0, , r1] = PL.RECHTS, t = 0.75, z = S.spuele.z, a = r0, c = z + 0.5;      // x zeigt nach vorne, z in die Küche
    schrank(b, a, c, t - 0.03, 0.46); schrank(b, c, r1, t - 0.03); bretterplatte(b, c, 0.004, r1 + 0.02, t + 0.02, THEKE, 0.05, T.platte); bretterplatte(b, a, 0.004, c, 0.11, THEKE, 0.05, T.platte);
    b.bei(z, 0, 0, () => { b.mass(1.085, 1, 0.93); b.modell('moebel/spuelbecken'); }); b.bei(z, THEKE, 0.065, () => b.modell('moebel/hahn'));
    b.mit(F.gold).rohr([[z - 0.25, 1.24, 0.05], [z + 0.25, 1.24, 0.05]], 0.0105, 6); for (const x of [z - 0.23, z + 0.23]) b.kasten(x - 0.01, 1.23, 0.004, x + 0.01, 1.25, 0.05, 0.003); b.bei(z - 0.08, 1.24, 0.05, () => karotuch(b, 0.95));
    bretterplatte(b, r0 + 0.1, 0.004, PASS[0] - 0.25, 0.27, 2.04, 0.04, T.platte); for (const x of [r0 + 0.2, PASS[0] - 0.36]) konsole(b, x, 2.0, 0.25); b.bei(r0 + 0.4, 2.04, 0.14, () => tellerstapel(b, 7, 0.14)); b.bei(r0 + 0.82, 2.04, 0.14, () => topf(b, 0.11, 0.12)); b.bei(r0 + 1.18, 2.04, 0.14, () => steintopf(b, 0.075, 0.22));
  });
}
function kDecke(b) {
  b.mit(A.decke).weg([[K.x0, OBEN, K.z0], [K.x1, OBEN, K.z0], [K.x1, OBEN, VK], [K.x0, OBEN, VK]], [0, 99, 0]);
  for (const x of [-2.85, -0.95, 0.95, 2.85]) deckenbalken(b, x, OBEN, K.z0, VK, T.balken);
}
/** Die Wand im Rücken der Kamera: der Lieferanteneingang mit dem Ochsen, die Tafel mit dem Menü, Haken mit Schürzen */
function kVorderwand(b) {
  mauer(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9]);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z in den Raum
    laufmeter(b, 'landhaus/balken', K.x0, K.x1, T.balken, H); for (const [a, c] of [[K.x0, -1.75], [-0.25, K.x1]]) laufmeter(b, 'landhaus/leisten', a, c, T.leiste);
    holzrahmen(b, -1.65, null, -0.35, TH, T.rahmen); b.bei(-1.64, 0, 0.026, () => ochsentuer(b, 1.28)); tafel(b, 0.5, 1.15, 2.1, 2.15, 0.62); b.mit(A.kreide);
    b.bei(1.3, 1.88, 0.02, () => schrift(b, 'HEUTE', 0.11, 0.003, 0.07, false)); b.bei(1.3, 1.62, 0.02, () => schrift(b, 'RÖSTI', 0.17, 0.003, 0.06, false)); b.bei(1.3, 1.42, 0.02, () => schrift(b, 'MIT BRATWURST', 0.075, 0.003, 0.06, false)); b.bei(1.3, 1.27, 0.02, () => schrift(b, 'UND ZWIEBELSAUCE', 0.06, 0.003, 0.06, false));
    bretterplatte(b, -3.4, 0.004, -2.2, 0.03, 1.78, 0.11, T.leiste); for (const x of [-3.15, -2.8, -2.45]) { b.mit(F.goldMatt).rohr([[x, 1.72, 0.02], [x, 1.71, 0.075], [x, 1.76, 0.1]], 0.011, 6); if (x !== -2.8) b.bei(x, 1.7, 0.035, () => b.modell('moebel/kochjacke')); }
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
    b.bei((FENSTER[0][1] + FENSTER[1][0]) / 2, 1.6, 0.004, () => { b.mass(0.92); b.modell('ochsen/bildochs'); });      // zwischen den Fenstern: der Ochse in Öl
    // zwischen Fenster und Eingang: das Tablar mit den Jasspokalen und die Tafel
    bretterplatte(b, 0.1, 0.004, 1.5, 0.21, 1.935, 0.035, T.leiste); for (const x of [0.22, 1.38]) konsole(b, x, 1.9, 0.19); [[0.36, 0.14], [0.64, 0.19], [0.92, 0.12]].forEach(([x, h]) => b.bei(x, 1.935, 0.11, () => { b.mass(h / 0.19); b.modell('ochsen/pokal'); })); b.bei(1.2, 1.935, 0.11, () => geranientopf(b, 8));
    tafel(b, 0.24, 1.1, 1.36, 1.66); b.mit(A.kreide); b.bei(0.8, 1.47, 0.014, () => schrift(b, 'JASSEN', 0.11, 0.003, 0.07, false)); b.bei(0.8, 1.33, 0.014, () => schrift(b, 'JEDEN ABEND', 0.062, 0.003, 0.06, false)); b.bei(0.8, 1.19, 0.014, () => schrift(b, 'STANGE 5.–', 0.075, 0.003, 0.06, false));
  });
  b.bei(G.x1, 0, 0, () => {
    b.drehY(-P2); fenster(b, FZ[0], FZ[1], 7);      // x zeigt nach vorne, z in den Raum
    b.bei(0.0, 1.6, 0.004, () => { tafel(b, -0.3, -0.36, 0.3, 0.36); b.mit(A.kreide); for (const y of [0.18, 0.02, -0.14]) b.kasten(-0.2, y, 0.014, 0.2, y + 0.008, 0.016, 0); b.kasten(-0.004, -0.28, 0.014, 0.004, 0.28, 0.016, 0); b.bei(-0.11, 0.22, 0.014, () => schrift(b, 'WIR', 0.05, 0.002, 0.05, false)); b.bei(0.12, 0.22, 0.014, () => schrift(b, 'IHR', 0.05, 0.002, 0.05, false)); });
  });
  b.bei(G.x0, 0, 0, () => { b.drehY(P2); b.bei(1.75, 1.66, 0.004, () => { b.mass(1.15); b.modell('ochsen/bildberg'); }); });      // links hinten, über der Eckbank: das Bergbild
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
  b.bei(0, 0, G.z0, () => { holzrahmen(b, EIN[0], null, EIN[1], TH, T.rahmen); b.bei((EIN[0] + EIN[1]) / 2, TH + 0.33, 0.03, () => ochsenkopf(b, 0.95)); b.mit(A.leiste).kasten(EIN[0], 0, -0.06, EIN[1], 0.012, 0.06, 0.004); b.bei(EIN[0] + 0.01, 0, -0.07, () => { b.drehY(P2 + 0.12); ochsentuer(b, EIN[1] - EIN[0] - 0.03); }); });
  b.mit(A.filz).kasten(EIN[0] + 0.14, 0, G.z0 + 0.12, EIN[1] - 0.14, 0.012, G.z0 + 0.62, 0.005);
}
/** Der Stammtisch mit der Eckbank: Die Stammgäste sitzen an der Rückwand und schauen in die Stube */
function stammtisch(b) {
  const Q = PL.STAMMTISCH, [x0, x1] = Q.x, [z0, z1] = Q.z, tief = Q.bank[1] - G.z0, xb = PL.BANK[2], ze = PL.BANK[3], y = TISCH;
  // die Bank: hinten vier Stücke, um die Ecke noch eines. Am Ende je eine geschweifte Wange
  b.bei(0, 0, G.z0 + 0.004, () => { const n = 4, w = (xb - 0.05 - G.x0) / n; for (let i = 0; i < n; i++) b.bei(G.x0 + (i + 0.5) * w, 0, 0, () => { b.mass(w, 1, tief / 0.8); b.modell('ochsen/bank'); }); b.bei(xb - 0.026, 0, 0, () => { b.mass(1, 1, (tief + 0.01) / 0.8); b.modell('ochsen/bankwange'); }); });
  b.bei(G.x0 + 0.004, 0, 0, () => { b.drehY(P2); const a = -ze, c = -Q.bank[1] + 0.05, k = 0.5 / 0.8; b.bei((a + 0.05 + c) / 2, 0, 0, () => { b.mass(c - a - 0.05, 1, k); b.modell('ochsen/bank'); }); b.bei(a + 0.026, 0, 0, () => { b.mass(1, 1, k); b.modell('ochsen/bankwange'); }); });
  b.bei((x0 + x1) / 2, 0, (z0 + z1) / 2, () => b.modell('ochsen/stammtisch'));      // die Böcke stehen zwischen den Plätzen und vorne: Wo die Stammgäste sitzen, ist unter dem Tisch frei
  // Was dem Stammtisch gehört: das Schild, die Jasstafel, der Jassteppich mit dem Stock, die Brezeli
  const zv = z1 - 0.15, auf = (x, z, w, name) => b.bei(x, y, z, () => { b.drehY(w); b.modell('ochsen/' + name); });
  auf((S.stamm2.x + S.stamm3.x) / 2, zv, 0, 'stammschild'); auf((S.stamm1.x + S.stamm2.x) / 2, zv, 0.2, 'jasstafel'); auf((S.stamm3.x + S.stamm4.x) / 2, zv + 0.01, -0.06, 'jassteppich'); auf(S.stamm4.x + 0.3, zv + 0.02, 0, 'brezelkorb');
}
/** Das Buffet an der linken Wand: Tresen mit dem Zapfhahn (das Glas darunter gehört dem Spiel), dahinter die Gestelle mit Gläsern und Flaschen, davor zwei Hocker und der Läufer */
function buffet(b) {
  const [, bz0, bx1, bz1] = PL.BUFFET, t = bx1 - G.x0;
  b.bei(G.x0, 0, 0, () => {
    b.drehY(P2); const a = -bz1, c = -bz0, zx = -S.zapf.z, zz = S.zapf.x - G.x0, y = S.zapf.h, v = t - 0.04;      // x zeigt nach hinten (−z), z in den Raum
    b.mit(A.buffet).kasten(a, 0, 0.004, c, y - 0.05, v, 0.012); bretterplatte(b, a - 0.05, 0.004, c + 0.05, t + 0.04, y, 0.055, T.platte); holzfelder(b, a, c, 0.13, y - 0.09, v - 0.002, 4, T.buffet); b.mit(A.leiste).kasten(a - 0.012, 0, 0.004, c + 0.012, 0.1, v + 0.022, 0.012); b.kasten(a - 0.008, y - 0.085, 0.004, c + 0.008, y - 0.055, v + 0.016, 0.008);
    for (const k of [-1, 1]) b.bei(k < 0 ? a : c, 0, v / 2, () => { b.drehY(k * P2); holzfelder(b, -v / 2 + 0.02, v / 2 - 0.02, 0.13, y - 0.09, -0.002, 1, T.buffet); });
    b.bei(zx + 0.13, y, zz - 0.2, () => b.modell('ochsen/zapfhahn'));      // der vordere Hahn endet 30 cm über dem Tropfblech, genau über der Station
    // Gestelle an der Wand: Gläser, Krüge, Flaschen, Teller
    for (const [h, was] of [[1.42, 0], [1.86, 1]]) { const o = h + 0.035, m = (a + c) / 2; bretterplatte(b, a + 0.1, 0.004, c - 0.1, 0.25, o, 0.035, T.leiste); for (const x of [a + 0.22, m, c - 0.22]) konsole(b, x, h, 0.23);
      if (was === 0) { for (let i = 0; i < 9; i++) b.bei(a + 0.25 + i * 0.105, o, 0.11 + (i % 2) * 0.055, () => glas(b, 0.036, 0.135)); for (let i = 0; i < 4; i++) b.bei(a + 1.35 + i * 0.13, o, 0.13, () => glas(b, 0.043, 0.1)); b.bei(c - 0.4, o, 0.13, () => tellerstapel(b, 5, 0.12)); }
      else { for (let i = 0; i < 6; i++) b.bei(a + 0.25 + i * 0.12, o, 0.13, () => { b.drehY(i * 1.3); flasche(b, [0x2f6a3c, 0x7a4a22, 0x3a5a2c][i % 3], 0.95); }); b.bei(a + 1.12, o, 0.13, () => { b.drehY(-0.4); b.mass(0.86); b.modell('landhaus/krug'); }); b.bei(a + 1.4, o, 0.13, () => steintopf(b, 0.07, 0.21)); for (let i = 0; i < 3; i++) b.bei(a + 1.62 + i * 0.1, o, 0.12, () => glas(b, 0.032, 0.1)); b.bei(c - 0.32, o, 0.13, () => geranientopf(b, 4)); } }
    b.bei(c - 0.22, y, 0.3, () => { b.drehY(0.6); b.modell('landhaus/krug'); }); b.bei(c - 0.22, y + 0.24, 0.3, () => b.mit(A.baumHerbst).kugel(0.085, 1, 0.3, 3));
    b.bei(a + 0.34, y - 0.03, t + 0.052, () => karotuch(b, 1.15, 1.2));
  });
  for (const [x, z] of PL.HOCKER) b.bei(x, 0, z, () => b.modell('ochsen/hocker'));
  { const x0 = bx1 + 0.12, x1 = bx1 + 0.92, z0 = bz0 + 0.05, z1 = bz1 - 0.05, y = 0.004; b.mit(A.laeufer).weg([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -9, 0]); for (const x of [x0 + 0.06, x1 - 0.1]) b.mit(A.laeuferRand).weg([[x, y + 0.001, z0], [x + 0.04, y + 0.001, z0], [x + 0.04, y + 0.001, z1], [x, y + 0.001, z1]], [0, -9, 0]); }
}
/** Der grüne Kachelofen an der rechten Wand, mit Feuer hinter dem Türchen; daneben der Korb mit den Scheitern */
function kachelofen(b) {
  const [, oz0, , oz1] = PL.OFEN, tt = 0.66, m = (oz0 + oz1) / 2;
  b.bei(G.x1, 0, 0, () => {
    b.drehY(-P2); b.bei(m, 0, 0, () => b.modell('ochsen/kachelofen'));      // x zeigt nach vorne, z in den Raum
    // hinter dem Türchen brennt es: die Glut fest, die Flammen davor bewegt das Spiel (buehne.js)
    b.mit(A.glut).kasten(m - 0.148, 0.462, tt + 0.013, m + 0.148, 0.838, tt + 0.016, 0); b.mit(A.glutHell).prisma([[m - 0.1, 0.462], [m + 0.1, 0.462], [m + 0.04, 0.66], [m, 0.74], [m - 0.05, 0.62]], tt + 0.016, tt + 0.018);
    b.mit(A.eisenMatt); for (const x of [-0.075, 0, 0.075]) b.kasten(m + x - 0.007, 0.455, tt + 0.024, m + x + 0.007, 0.845, tt + 0.036, 0.002); b.kasten(m - 0.152, 0.6, tt + 0.026, m + 0.152, 0.614, tt + 0.038, 0.002);
    b.bei(m - 0.3, 1.94, tt - 0.4, () => { b.drehY(0.5); b.modell('landhaus/krug'); b.bei(0, 0.3, 0, () => b.mit(A.baumHerbst).kugel(0.13, 1, 0.3, 6)); }); b.bei(m + 0.12, 1.94, tt - 0.36, () => steintopf(b, 0.07, 0.2));
  });
  b.bei(PL.KORB[0], 0, PL.KORB[1], () => { const r = zufall(6); b.modell('landhaus/korb'); for (let i = 0; i < 6; i++) { const w = i * 1.05 + 0.3; b.bei(Math.cos(w) * 0.1, 0.08 + (i % 3) * 0.02, Math.sin(w) * 0.1, () => { b.drehY(r() * 6); b.drehX(-P2 + 0.12 + r() * 0.2); scheit(b, 0, 0, 0, 0.52); }); } });
}
/** Garderobenständer beim Eingang: ein Lodenmantel und ein Hut mit Feder */
function garderobe(b) { b.bei(4.05, 0, -2.83, () => { b.drehY(-0.5); b.modell('ochsen/garderobe'); }); }
/** Vorne, unten im Bild: der Sockel der Wand zur Küche, die Pfosten der Schwingtür, die Theke der Durchreiche und ein Streifen Küchenboden */
function sVorne(b) {
  const t = G.tuerBreite / 2, m = G.tuer, h = 0.3, z = G.z1, [dx0, dz0, dx1] = PL.DURCHREICHE;
  for (const [a, c] of [[G.x0, m - t - 0.12], [m + t + 0.12, dx0], [dx1, G.x1]]) { b.mit(A.balken).kasten(a, 0, z, c, h, z + WAND, 0); b.mit(A.leiste).kasten(a, h, z - 0.015, c, h + 0.025, z + WAND + 0.015, 0.006); }
  for (const x of [m - t - 0.06, m + t + 0.06]) b.bei(x, 0, z + WAND / 2, () => { b.mass(1, 1, 1.35); b.modell('landhaus/pfosten', { ton: T.rahmen }); });
  b.mit(A.leiste).kasten(m - t, -0.01, z - 0.01, m + t, 0.012, z + WAND + 0.01, 0.004);
  b.bei(0, 0, z + WAND - 0.02, () => { b.drehY(Math.PI); schrank(b, -dx1, -dx0, z + WAND - 0.02 - dz0 - 0.04); });
  holzfelder(b, dx0, dx1, 0.09, 0.65, z + WAND - 0.02, 3, T.salbei);      // zur Küche hin: Das ist die Seite, die man im Blick von oben sieht
  bretterplatte(b, dx0 - 0.03, dz0 - 0.01, dx1 + 0.03, z + WAND + 0.02, LUKE[2], 0.055, T.platte);
  dielen(b, G.x0, V, G.x1, V + 2.4, 31);
}
function sDecke(b) {
  b.mit(A.decke).weg([[G.x0, OBEN, G.z0], [G.x1, OBEN, G.z0], [G.x1, OBEN, G.z1], [G.x0, OBEN, G.z1]], [0, 99, 0]);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) deckenbalken(b, x, OBEN, G.z0, G.z1 - 0.02, T.balken);
}
/** Die Wand zur Küche in voller Höhe, mit den Öffnungen für Schwingtür und Durchreiche. Sie steht einen Hauch vor dem Sockel, der im Blick von oben stehen bleibt */
function wandZurKueche(b) {
  const t = G.tuerBreite / 2, m = G.tuer, z = G.z1 - 0.05;      // vor Pfosten und Kappe der Schwingtür: Lägen Wand und Pfosten in einer Ebene, flimmerte es
  mauer(b, [G.x1, z], [G.x0, z], [0, 1, z + 9], [[G.x1 - LUKE[1], G.x1 - LUKE[0], LUKE[2], LUKE[3]], [G.x1 - (m + t), G.x1 - (m - t), 0, TH]]);
  b.bei(0, 0, z, () => {
    b.drehY(Math.PI); laufmeter(b, 'landhaus/balken', -G.x1, -G.x0, T.balken, H); for (const [a, c] of [[-(m - t - 0.15), -G.x0], [-G.x1, -LUKE[1] - 0.1]]) laufmeter(b, 'landhaus/leisten', a, c, T.leiste);      // hier zeigt x nach links und z in die Stube
    holzrahmen(b, -LUKE[1], LUKE[2], -LUKE[0], LUKE[3], T.pass); b.bei(-m, TH + 0.33, 0.03, () => ochsenkopf(b, 1.0));
  });
  b.bei(0, 0, z, () => { b.mit(A.rahmenZ).kasten(m - t - 0.15, 0, -0.06, m - t, TH + 0.02, WAND + 0.1, 0.014); b.kasten(m + t, 0, -0.06, m + t + 0.15, TH + 0.02, WAND + 0.1, 0.014); b.mit(A.rahmen).kasten(m - t - 0.17, TH, -0.07, m + t + 0.17, TH + 0.12, WAND + 0.1, 0.016); });      // der Rahmen umschliesst die halbhohen Pfosten samt Kugel
}
/** Was man durch Schwingtür und Durchreiche von der Küche sieht: Wände, ein grüner Schrank, Kupfer. Beginnt an der Wand der Stube */
function kuechenblick(b) {
  const [x0, x1, z1] = BLICK, z0 = G.z1 - 0.05;
  mauer(b, [x0, z1], [x1, z1], [0, 1, z1 + 9]); mauer(b, [x0, z0], [x0, z1], [x0 - 9, 1, 0]); mauer(b, [x1, z1], [x1, z0], [x1 + 9, 1, 0]);
  b.bei(0, 0, z1, () => { b.drehY(Math.PI); schrank(b, -x1 + 0.3, -x0 - 0.3, 0.6); bretterplatte(b, -x1 + 0.28, 0.004, -x0 - 0.28, 0.64, THEKE, 0.05, T.platte); b.bei(-1.6, THEKE, 0.3, () => topf(b, 0.19, 0.2)); b.bei(-0.2, THEKE, 0.3, () => topf(b, 0.14, 0.14)); b.mit(F.gold).rohr([[-2.2, 1.9, 0.07], [0.6, 1.9, 0.07]], 0.012, 6); [[-1.9, 0.17], [-1.3, 0.15], [-0.7, 0.13], [-0.1, 0.16], [0.4, 0.12]].forEach(([x, r]) => b.bei(x, 1.89, 0.07, () => haengepfanne(b, r))); });
}
