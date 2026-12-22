// Ort 7, der Speisewagen im Panoramazug: die Küche (ein Gang zwischen zwei Zeilen) und der Speiseraum mit sechs Nischen. Vorlagen: docs/bilder/orte/07-Speisewagen/.
// Der Speiseraum liegt hinter der Trennwand der Küche (oben im Bild), die Küche vor dem Speiseraum (unten im Bild). Jeder Raum baut vom anderen nur eine Kulisse,
// und die endet an der eigenen Wand. Durch die Panoramafenster sieht man hinaus: Die Landschaft, die vorbeizieht, gehört der Bühne (src/spiel/orte/zug/buehne.js)
// und bleibt unter der dunklen Kappe (aussen). Lampen und Decken sieht nur die Ich-Sicht (nurIch).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { ZUG } from '../src/gemeinsam/orte/zug.js';
import { F } from './farben.js';
import { aussen, kiste, tellerstapel, topf, nurIch } from './teile.js';
import { schrift } from './schrift.js';

const PL = ZUG.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, W = PL.WAGEN, P2 = Math.PI / 2;
const H = 2.3, RAND = 0.2, OBEN = H + RAND, TAEFER = 0.98, TH = 2.04;      // Wand bis unter das Holzband, das Band, die Decke; so hoch reicht das Täfer; Türhöhe
const VK = K.z1 + 0.9, BLICK = 2.3;                                         // so weit nach vorne reicht die Küche fürs Auge; so tief ist das Stück Küche, das man vom Speiseraum aus sieht
const T0 = K.tuer - K.tuerBreite / 2, T1 = K.tuer + K.tuerBreite / 2;       // die Schwingtür in der Trennwand
const [L0, L1] = W.luke, LY = [0.765, 1.66];                                // die Durchreiche links und rechts der Tür: von x, bis x (gespiegelt auch links), von y, bis y
const [FY0, FY1] = W.fenster.y, ZEILE = W.zeile;                            // die Panoramafenster: von y, bis y; Tiefe der Küchenzeilen
const EIN = [PL.EINGANG.at(-1)[0] - 0.55, PL.EINGANG.at(-1)[0] + 0.55];     // die Wagentür am Ende des Speiseraums
const KLAMPEN = W.lampen.k, SLAMPEN = W.lampen.s;              // die Deckenlampen über dem Gang (z)
const A = {
  leinen: stoff(0xffe9c6, { muster: M.putz }), decke: stoff(0xfff0d4, { leucht: 0.14, muster: M.putz }), nuss: stoff(0x754026, { muster: M.bretter }), nussX: stoff(0x754026, { muster: M.holzX }), nussZ: stoff(0x754026, { muster: M.holzZ }), nussDunkel: stoff(0x552c1a, { muster: M.holzZ }),
  petrol: stoff(0x174d5b), petrolHell: stoff(0x236878), petrolDunkel: stoff(0x0f3540), polster: stoff(0x1b5a69), polsterHell: stoff(0x2a7384), tuer: stoff(0x174d5b, { art: 'glanz' }),
  messing: stoff(0xd79c42, { art: 'metall', rau: 0.4 }), messingMatt: stoff(0xb9822f, { art: 'metall', rau: 0.55 }), stahl: stoff(0xb9b7b4, { art: 'metall', rau: 0.35 }), stahlDunkel: stoff(0x8a8885, { art: 'metall', rau: 0.5 }),
  herd: stoff(0x2a2625, { art: 'glanz' }), ring: stoff(0x4a4442, { art: 'metall', rau: 0.6 }), glut: stoff(0xff8a2a, { leucht: 1.4 }), glas: stoff(0x23343a, { art: 'glanz' }),
  kachelHell: stoff(0xeadcc0, { art: 'glanz' }), kachelDunkel: stoff(0x2c6170, { art: 'glanz' }), fliese: stoff(0xf4e8d2, { art: 'glanz', muster: M.kacheln }), planke: [0.9, 0.97, 1.04, 1.1].map((h) => stoff([0.5 * h, 0.28 * h, 0.17 * h], { muster: M.holzZ })),
  laeufer: stoff(0x1d5a69, { muster: M.teppich }), laeuferRand: stoff(0xd79c42), tuch: stoff(0xfff4e0), schirm: stoff(0xffdf9e, { leucht: 1.7 }), lampe: stoff(0xffe9bd, { leucht: 2.2 }),
  korb: stoff(0xc19552), korbDunkel: stoff(0x8f6a34), brot: stoff(0xd9a55a), brotHell: stoff(0xf0c888), koffer: stoff(0x8a4a28), kofferRot: stoff(0x9a2e2a), kofferGruen: stoff(0x3f6b4a), schild: stoff(0x23334b), tuchBlau: stoff(0x2f5f8a),
  abend: stoff(0xf09561, { leucht: 1.1 }), abendHell: stoff(0xffd08a, { leucht: 1.3 }),
  blick: stoff(0xf6d6a4, { leucht: 0.5 }), blickHolz: stoff(0x754026, { leucht: 0.3 }), blickPetrol: stoff(0x174d5b, { leucht: 0.3 }), blickStahl: stoff(0xb9b7b4, { leucht: 0.3 }), blickBoden: stoff(0x6a3c24, { leucht: 0.25 }),
};

// ---------- Bauteile ----------
/** Wand über der Strecke a–c am Boden ([x, z]): unten Täfer, darüber Leinen bis an die Decke. hinter: ein Punkt hinter der Wand. offen: [[von, bis, y0, y1], …] in Metern ab a: Dort bleibt sie offen */
function wand(b, a, c, hinter, offen = [], unten = A.nuss, oben = A.leinen) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ort = (t) => [a[0] + ((c[0] - a[0]) * t) / l, a[1] + ((c[1] - a[1]) * t) / l], schnitte = [...new Set([0, l, ...offen.flatMap((o) => [o[0], o[1]])])].sort((x, y) => x - y);
  for (let i = 1; i < schnitte.length; i++) {
    const u = schnitte[i - 1], v = schnitte[i], o = offen.find((o) => o[0] <= u + 1e-6 && o[1] >= v - 1e-6), n = Math.max(1, Math.ceil((v - u) / 0.8));
    for (let k = 0; k < n; k++) { const p = ort(u + ((v - u) * k) / n), q = ort(u + ((v - u) * (k + 1)) / n); for (const [y0, y1, s] of [[0, TAEFER, unten], [TAEFER, 1.75, oben], [1.75, OBEN, oben]]) for (const [e, f] of o ? [[y0, Math.min(y1, o[2])], [Math.max(y0, o[3]), y1]] : [[y0, y1]]) if (f - e > 0.002) b.mit(s).weg([[p[0], e, p[1]], [q[0], e, q[1]], [q[0], f, q[1]], [p[0], f, p[1]]], hinter); }
  }
}
/** Baut an einer Seitenwand des Raums R (s = −1: links, 1: rechts). In fn zeigt x entlang des Wagens (wie z im Raum), z von der Wand in den Raum, y nach oben */
function anWand(b, R, s, fn) { b.bei(s < 0 ? R.x0 : R.x1, 0, 0, () => { b.drehY(s < 0 ? P2 : -P2); if (s < 0) b.mass(-1, 1, 1); fn(); }); }
/** Türrahmen aus Messing um die Öffnung von x0 bis x1 in einer Wand bei z = 0 */
function tuerrahmen(b, x0, x1, h, s = A.messing) { b.mit(s).kasten(x0 - 0.07, 0, -0.05, x0, h + 0.02, 0.05, 0.012); b.kasten(x1, 0, -0.05, x1 + 0.07, h + 0.02, 0.05, 0.012); b.kasten(x0 - 0.09, h, -0.06, x1 + 0.09, h + 0.09, 0.06, 0.014); }
/** Panoramafenster an einer Seitenwand (im Mass von anWand): Messingrahmen, ein Sprosse in der Mitte, das Sims aus Nussbaum */
function fenster(b, u0, u1) {
  b.mit(A.messing).rahmen(u0 - 0.045, FY0 - 0.045, u1 + 0.045, FY1 + 0.045, -0.02, 0.05, 0.05, 0.008); b.kasten((u0 + u1) / 2 - 0.018, FY0, -0.015, (u0 + u1) / 2 + 0.018, FY1, 0.022, 0.006);
  b.mit(A.nussX).kasten(u0 - 0.08, FY0 - 0.085, 0.004, u1 + 0.08, FY0 - 0.045, 0.085, 0.01);
}
/** Sockelleiste und oben das Holzband einer Seitenwand von u0 bis u1 (im Mass von anWand) */
function band(b, u0, u1, sockel = true) { b.mit(A.nussX).kasten(u0, H, 0.004, u1, OBEN, 0.06, 0.012); b.mit(A.messingMatt).kasten(u0, H - 0.025, 0.004, u1, H, 0.03, 0.006); if (sockel) b.mit(A.nussDunkel).kasten(u0, 0, 0.004, u1, 0.1, 0.022, 0.006); }
/** Die Messingreling an der Kante einer Arbeitsfläche: Sie hält, was in der Kurve langsam angerutscht kommt */
function reling(b, u0, u1, v, y = 0.05) {
  b.mit(A.messing).rohr([[u0, THEKE + y, v], [u1, THEKE + y, v]], 0.011, 6); const n = Math.max(1, Math.round((u1 - u0) / 0.6));
  for (let i = 0; i <= n; i++) b.bei(u0 + ((u1 - u0) * i) / n, THEKE, v, () => { b.mit(A.messing).zylinder(0.009, 0.009, y, 5); b.bei(0, y, 0, () => b.kugel(0.016, 0, 0)); });
}
/** Unterschrank von u0 bis u1 vor einer Wand (im Mass von anWand), so tief wie t: petrolblaue Türen mit Messinggriffen */
function korpus(b, u0, u1, t, h = 0.69) {
  b.mit(A.petrolDunkel).kasten(u0, 0, 0.004, u1, 0.08, t - 0.08, 0); b.mit(A.petrol).kasten(u0, 0.08, 0.004, u1, h, t - 0.03, 0.004);
  const n = Math.max(1, Math.round((u1 - u0) / 0.58)), w = (u1 - u0) / n;
  // Der Rahmen um die Türen, Stück für Stück: Die grosse Fläche dahinter sieht keine Kamera ganz, und der Lichtbäcker liesse sie weg (dann sähe man zwischen den Türen in den Schrank)
  b.mit(A.petrol); for (let i = 0; i <= n; i++) b.kasten(i ? u0 + i * w - 0.03 : u0, 0.14, t - 0.034, i < n ? u0 + i * w + 0.03 : u1, h - 0.05, t - 0.0285, 0); for (let i = 0; i < n; i++) { b.kasten(u0 + i * w, 0.08, t - 0.034, u0 + (i + 1) * w, 0.14, t - 0.0285, 0); b.kasten(u0 + i * w, h - 0.05, t - 0.034, u0 + (i + 1) * w, h, t - 0.0285, 0); }
  for (let i = 0; i < n; i++) { const a = u0 + i * w + 0.03, c = u0 + (i + 1) * w - 0.03; b.mit(A.petrolHell).kasten(a, 0.14, t - 0.03, c, h - 0.05, t - 0.008, 0.008); b.mit(A.messing).kasten((a + c) / 2 - 0.08, h - 0.14, t - 0.008, (a + c) / 2 + 0.08, h - 0.118, t + 0.014, 0.006); }
}
/** Arbeitsplatte aus Stahl über einem Korpus */
function platte(b, u0, u1, t, s = A.stahl) { b.mit(s).kasten(u0, 0.69, 0.004, u1, THEKE, t + 0.015, 0.012); }
/** Der Brotkorb: geflochten, mit Innenwand und Boden, darin ein Leinentuch und Brötli */
function brotkorb(b) {
  b.mit(A.korb).dreh([[0.17, 0], [0.22, 0.05], [0.235, 0.14], [0.215, 0.14], [0.2, 0.06], [0.15, 0.02], [0, 0.02]], 12, { boden: true }); b.mit(A.korbDunkel).dreh([[0.238, 0.07], [0.242, 0.09]], 12); b.dreh([[0.236, 0.125], [0.24, 0.145], [0.212, 0.145]], 12);
  b.mit(A.tuch).dreh([[0, 0.03], [0.16, 0.035], [0.205, 0.1]], 10); const r = zufall(17);
  for (let i = 0; i < 8; i++) { const w = i * 2.4, d = i < 5 ? 0.1 : 0.045; b.bei(Math.cos(w) * d, i < 5 ? 0.09 : 0.14, Math.sin(w) * d, () => { b.drehY(r() * 3); b.mass(1, 0.72, 0.88); b.mit(i % 3 ? A.brot : A.brotHell).kugel(0.058, 1, 0.06, i + 3); }); }
}
/** Deckenlampe: eine leuchtende Schale im Messingring. Hängt bei y = 0 an der Decke */
function deckenlampe(b) { b.bei(0, -0.11, 0, () => { b.mit(A.lampe).dreh([[0, 0], [0.1, 0.014], [0.15, 0.055], [0.165, 0.11]], 12, { deckel: true }); b.mit(A.messing).dreh([[0.165, 0.09], [0.19, 0.1], [0.19, 0.11], [0.165, 0.11]], 12); }); }
/** Tischlampe: Messingfuss, kleiner leuchtender Schirm (rundum zu) */
function tischlampe(b) { b.mit(A.messing).dreh([[0.05, 0], [0.055, 0.012], [0.016, 0.03], [0.012, 0.17], [0, 0.17]], 8, { boden: true }); b.mit(A.schirm).dreh([[0.075, 0.15], [0.04, 0.25]], 10, { boden: true, deckel: true }); }
/** Ein Koffer für die Gepäckablage, etwa 50 cm lang */
function koffer(b, s, l = 0.5) { b.mit(s).kasten(-l / 2, 0, -0.13, l / 2, 0.17, 0.13, 0.02); b.mit(A.messingMatt).kasten(-l / 2 + 0.07, 0.002, -0.134, -l / 2 + 0.1, 0.172, 0.134, 0.004); b.kasten(l / 2 - 0.1, 0.002, -0.134, l / 2 - 0.07, 0.172, 0.134, 0.004); b.kasten(-0.05, 0.17, -0.012, 0.05, 0.19, 0.012, 0.005); }
/** Schachbrett aus Kacheln von (x0, z0) bis (x1, z1) */
function kacheln(b, x0, z0, x1, z1, y = 0, hell = A.kachelHell, dunkel = A.kachelDunkel) {
  const nx = Math.round((x1 - x0) / 0.46), nz = Math.round((z1 - z0) / 0.46), wx = (x1 - x0) / nx, wz = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.mit((i + j) % 2 ? hell : dunkel).flaeche([[x0 + i * wx, y, z0 + (j + 1) * wz], [x0 + (i + 1) * wx, y, z0 + (j + 1) * wz], [x0 + (i + 1) * wx, y, z0 + j * wz], [x0 + i * wx, y, z0 + j * wz]]);
}
/** Riemenboden: Planken entlang des Wagens (z), jede ein wenig anders getönt, die Stösse versetzt */
function planken(b, x0, z0, x1, z1, samen, y = 0) {
  const r = zufall(samen), w = 0.23;
  for (let x = x0; x < x1 - 0.001; x += w) { const e = Math.min(x1, x + w); let z = z0 - r() * 1.2; while (z < z1) { const l = 0.7 + r() * 0.5, a = Math.max(z0, z), c = Math.min(z1, z + l); if (c - a > 0.01) b.mit(A.planke[Math.floor(r() * A.planke.length)]).flaeche([[x, y, c], [e, y, c], [e, y, a], [x, y, a]]); z += l; } }
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  aussen(b, K, OBEN, VK);
  kacheln(b, K.x0, K.z0, K.x1, VK); kWaende(b); kTheken(b); kLinks(b); kRechts(b);
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand); nurIch(b, 1, (b) => { for (const z of KLAMPEN) b.bei(0, OBEN, z, () => deckenlampe(b)); });
}
function kWaende(b) {
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [K.x1 + 9, 1, 0], luke = (a, c) => [a - K.x0, c - K.x0, LY[0], LY[1]];
  wand(b, [K.x0, K.z0], [K.x1, K.z0], hz, [luke(-L1, -L0), [T0 - K.x0, T1 - K.x0, 0, TH], luke(L0, L1)]);
  wand(b, [K.x0, VK], [K.x0, K.z0], hl, W.fenster.k.map(([a, c]) => [VK - c, VK - a, FY0, FY1]).reverse(), A.fliese); wand(b, [K.x1, K.z0], [K.x1, VK], hr, W.fenster.k.map(([a, c]) => [a - K.z0, c - K.z0, FY0, FY1]), A.fliese);
  for (const s of [-1, 1]) anWand(b, K, s, () => { for (const [a, c] of W.fenster.k) fenster(b, a, c); band(b, K.z0, VK, false); b.mit(A.nussDunkel).kasten(W.ende, 0, 0.004, VK, 0.1, 0.022, 0.006); });
  // Trennwand: das Holzband, der Türrahmen, das Schild darüber, die Rahmen der Durchreiche
  b.bei(0, 0, K.z0, () => {
    b.mit(A.nussX).kasten(K.x0, H, 0.004, K.x1, OBEN, 0.06, 0.012); tuerrahmen(b, T0, T1, TH);
    b.mit(A.schild).kasten(-0.62, TH + 0.12, 0.004, 0.62, TH + 0.25, 0.022, 0.006); b.mit(A.messing).rahmen(-0.64, TH + 0.1, 0.64, TH + 0.27, 0.004, 0.022, 0.026, 0.004); b.bei(0, TH + 0.155, 0.024, () => schrift(b, 'SPEISEWAGEN', 0.075, 0.003, 0.05, false));
    for (const s of [-1, 1]) { const a = s < 0 ? -L1 : L0, c = s < 0 ? -L0 : L1; b.mit(A.messing).rahmen(a - 0.05, LY[0] - 0.02, c + 0.05, LY[1] + 0.05, -0.035, 0.05, 0.075, 0.008); }
  });
  // Dahinter ein Stück Speiseraum: Boden, Wände, zwei Banklehnen. Es endet an der Trennwand
  { const x0 = -L1 - 0.4, x1 = L1 + 0.4, z = K.z0 - 1.7, h = TH + 0.3, n = [0, 1, z - 9];
    b.mit(A.blickBoden).weg([[x0, 0, z], [x1, 0, z], [x1, 0, K.z0], [x0, 0, K.z0]], [0, -9, 0]); b.mit(A.blickPetrol).weg([[-0.6, 0.004, z], [0.6, 0.004, z], [0.6, 0.004, K.z0], [-0.6, 0.004, K.z0]], [0, -9, 0]);
    b.mit(A.blickHolz).weg([[x0, 0, z], [x1, 0, z], [x1, TAEFER, z], [x0, TAEFER, z]], n); b.mit(A.blick).weg([[x0, TAEFER, z], [x1, TAEFER, z], [x1, h, z], [x0, h, z]], n);
    for (const x of [x0, x1]) { b.mit(A.blickHolz).weg([[x, 0, z], [x, 0, K.z0], [x, TAEFER, K.z0], [x, TAEFER, z]], [x < 0 ? x - 9 : x + 9, 1, 0]); b.mit(A.blick).weg([[x, TAEFER, z], [x, TAEFER, K.z0], [x, h, K.z0], [x, h, z]], [x < 0 ? x - 9 : x + 9, 1, 0]); }
    b.mit(A.blick).weg([[x0, h, z], [x1, h, z], [x1, h, K.z0], [x0, h, K.z0]], [0, 99, 0]);
    for (const s of [-1, 1]) { b.mit(A.blickPetrol).kasten(s < 0 ? x0 + 0.02 : 1.15, 0, z + 0.5, s < 0 ? -1.15 : x1 - 0.02, 1.08, z + 0.62, 0.01); b.bei(s * 1.75, 0.6, z + 1.0, () => { b.mit(A.blickHolz).kasten(-0.3, -0.03, -0.3, 0.3, 0, 0.3, 0.008); b.bei(0.1, 0, 0, () => tischlampe(b)); }); }
  }
}
/** An der Trennwand, links und rechts der Schwingtür: die Theken unter der Durchreiche */
function kTheken(b) {
  for (const s of [-1, 1]) {
    const a = s < 0 ? K.x0 + 0.004 : W.theke, c = s < 0 ? -W.theke : K.x1 - 0.004, z0 = K.z0 + 0.004, t = W.hinten;
    b.mit(A.petrolDunkel).kasten(a, 0, z0, c, 0.08, K.z0 + t - 0.08, 0); b.mit(A.petrol).kasten(a, 0.08, z0, c, 0.69, K.z0 + t - 0.03, 0.004); b.mit(A.nussX).kasten(a, 0.69, z0, c, THEKE, K.z0 + t + 0.015, 0.012);
    const i0 = s < 0 ? a + 0.72 : a, n = 2, w = (Math.abs(c - a) - 0.72) / n, zf = K.z0 + t;      // vor der Ecke, wo die Zeile anstösst, gibt es keine Türen
    b.mit(A.petrol); for (let i = 0; i <= n; i++) b.kasten(i0 + i * w - 0.03, 0.14, zf - 0.034, i0 + i * w + 0.03, 0.64, zf - 0.0285, 0); for (let i = 0; i < n; i++) { b.kasten(i0 + i * w, 0.08, zf - 0.034, i0 + (i + 1) * w, 0.14, zf - 0.0285, 0); b.kasten(i0 + i * w, 0.64, zf - 0.034, i0 + (i + 1) * w, 0.69, zf - 0.0285, 0); }      // der Rahmen um die Türen (siehe korpus)
    for (let i = 0; i < n; i++) { const p = i0 + i * w + 0.03, q = i0 + (i + 1) * w - 0.03; b.mit(A.petrolHell).kasten(p, 0.14, K.z0 + t - 0.03, q, 0.64, K.z0 + t - 0.008, 0.008); b.mit(A.messing).kasten((p + q) / 2 - 0.08, 0.55, K.z0 + t - 0.008, (p + q) / 2 + 0.08, 0.572, K.z0 + t + 0.014, 0.006); }
  }
}
/** Linke Zeile: Spüle, Tellerstapel, Tomatenkiste, Brotkorb, der Platz der Kaffeekanne. An der Gangkante die Messingreling */
function kLinks(b) {
  anWand(b, K, -1, () => {
    const u0 = K.z0 + W.hinten, u1 = W.ende, t = ZEILE, s0 = S.spuele.z - 0.42, s1 = S.spuele.z + 0.42, v = S.tomate.x - K.x0;      // v: so weit vor der Wand stehen die Stationen
    korpus(b, u0, s0, t); korpus(b, s0, s1, t, 0.46); korpus(b, s1, u1, t); platte(b, u0, s0, t); platte(b, s1, u1, t);
    b.mit(F.stahl).kasten(s0, 0.46, t - 0.07, s1, THEKE + 0.006, t + 0.015, 0.012); b.kasten(s0, 0.5, 0.004, s1, THEKE + 0.006, 0.1, 0.01); b.kasten(s0, 0.5, 0.1, s0 + 0.05, THEKE + 0.004, t - 0.07, 0.008); b.kasten(s1 - 0.05, 0.5, 0.1, s1, THEKE + 0.004, t - 0.07, 0.008); b.mit(A.stahlDunkel).kasten(s0 + 0.04, 0.46, 0.09, s1 - 0.04, 0.54, t - 0.06, 0.004);
    { const z = S.spuele.z; b.mit(A.messing).rohr([[z, 0.74, 0.06], [z, 0.98, 0.06], [z, 1.05, 0.12], [z, 1.05, 0.23], [z, 0.98, 0.29]], 0.018, 7); for (const x of [-0.13, 0.13]) b.bei(z + x, 0.745, 0.06, () => { b.zylinder(0.015, 0.015, 0.07, 6); b.kasten(-0.045, 0.062, -0.013, 0.045, 0.085, 0.013, 0.005); }); }
    b.bei(S.tomate.z, THEKE, v - 0.02, () => kiste(b, 'tomate', 0.6, 0.5, 3)); b.bei(S.broetli.z, THEKE, v, () => brotkorb(b));
    b.bei(S.teller.z + 0.38, THEKE, v - 0.12, () => { b.mit(A.tuchBlau).kasten(-0.09, 0, -0.14, 0.09, 0.035, 0.14, 0.012); b.mit(A.tuch).kasten(-0.092, 0.012, -0.05, 0.092, 0.037, 0.0, 0.004); });
    reling(b, s1 + 0.04, u1 - 0.03, t - 0.012);
    b.bei(u1 + 0.02, 0, 0.004, () => { b.mit(A.petrolDunkel).kasten(0, 0, 0, 0.03, THEKE, t - 0.03, 0.006); });
  });
}
/** Rechte Zeile: der Herd mit zwei Flammen, zwei Bretter, der Platz der Torte. An der Gangkante die Messingreling */
function kRechts(b) {
  anWand(b, K, 1, () => {
    const u0 = K.z0 + W.hinten, u1 = W.ende, t = ZEILE, h1 = S.topf2.z + 0.45, v = K.x1 - S.topf1.x, hy = 0.788;
    b.mit(A.herd).kasten(u0, 0.08, 0.004, h1, 0.74, t - 0.03, 0.01); b.mit(A.petrolDunkel).kasten(u0, 0, 0.004, h1, 0.08, t - 0.08, 0); b.mit(A.stahlDunkel).kasten(u0, 0.74, 0.004, h1, hy, t + 0.015, 0.012);
    for (const id of ['topf1', 'topf2']) { const z = S[id].z; b.bei(z, hy, v, () => { b.mit(A.ring).dreh([[0.17, 0], [0.17, 0.008], [0.125, 0.008], [0.125, 0]], 12); b.mit(A.glut).dreh([[0.11, 0.002], [0, 0.003]], 10); for (let i = 0; i < 4; i++) b.in(() => { b.drehY(i * P2 + 0.4); b.mit(A.ring).kasten(0.05, 0.004, -0.012, 0.19, 0.016, 0.012, 0.003); }); });
      b.mit(A.stahlDunkel).kasten(z - 0.3, 0.2, t - 0.03, z + 0.3, 0.62, t - 0.008, 0.01); b.mit(A.glas).kasten(z - 0.2, 0.3, t - 0.008, z + 0.2, 0.52, t - 0.002, 0.004); b.mit(A.messing).rohr([[z - 0.22, 0.585, t + 0.02], [z + 0.22, 0.585, t + 0.02]], 0.011, 6); for (const x of [-0.22, 0.22]) b.rohr([[z + x, 0.585, t - 0.01], [z + x, 0.585, t + 0.02]], 0.009, 5);
      for (const x of [-0.12, 0.12]) b.bei(z + x, 0.69, t - 0.03, () => { b.drehX(P2); b.mit(A.messing).zylinder(0.022, 0.018, 0.03, 8); }); }
    korpus(b, h1, u1, t); platte(b, h1, u1, t);
    for (const id of ['brett1', 'brett2']) b.bei(S[id].z, THEKE, v, () => { b.mit(F.brett).kasten(-0.36, 0, -0.24, 0.36, S[id].h - THEKE, 0.24, 0.012); const y = S[id].h - THEKE - 0.002, r = (a, c, e, g) => b.mit(F.brettRille).kasten(a, y - 0.004, c, e, y + 0.0035, g, 0); r(-0.33, -0.215, 0.33, -0.2); r(-0.33, 0.2, 0.33, 0.215); r(-0.33, -0.2, -0.315, 0.2); r(0.315, -0.2, 0.33, 0.2); });
    reling(b, h1 + 0.04, u1 - 0.03, t - 0.012);
    b.bei((S.topf1.z + S.topf2.z) / 2, hy, 0.09, () => { b.mit(A.stahl).dose(0.045, 0.14, 8, 0.006); b.mit(F.holzHell).rohr([[0, 0.1, 0], [0.03, 0.27, 0.01]], 0.009, 5); b.rohr([[0, 0.1, 0], [-0.035, 0.25, -0.01]], 0.009, 5); });
    b.bei(u1 + 0.02, 0, 0.004, () => { b.mit(A.petrolDunkel).kasten(0, 0, 0, 0.03, THEKE, t - 0.03, 0.006); });
  });
}
function kDecke(b) {
  b.mit(A.decke).weg([[K.x0, OBEN, K.z0], [K.x1, OBEN, K.z0], [K.x1, OBEN, VK], [K.x0, OBEN, VK]], [0, 99, 0]);
  for (let z = K.z0 + 1.25; z < VK - 0.3; z += 1.25) b.mit(A.nussX).kasten(K.x0, OBEN - 0.07, z - 0.05, K.x1, OBEN, z + 0.05, 0.01);
}
/** Die Wand im Rücken der Kamera: die Tür zum Gepäckwagen mit rundem Fenster, daneben Haken mit Schürzen */
function kVorderwand(b) {
  wand(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9], [], A.fliese);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z in den Raum
    b.mit(A.nussX).kasten(K.x0, H, 0, K.x1, OBEN, 0.06, 0.012); tuerrahmen(b, -0.5, 0.5, TH); b.mit(A.tuer).kasten(-0.5, 0.01, 0.004, 0.5, TH, 0.04, 0.012);
    b.bei(0, 1.5, 0.04, () => { b.drehX(P2); b.mit(A.messing).dreh([[0.2, 0], [0.2, 0.014], [0.165, 0.014], [0.165, 0]], 14); b.mit(A.abendHell).dreh([[0.165, 0.004], [0, 0.005]], 14); });
    b.mit(A.messing).kasten(0.34, 1.0, 0.04, 0.38, 1.16, 0.075, 0.008); b.mit(A.schild).kasten(-0.34, TH + 0.12, 0.004, 0.34, TH + 0.24, 0.022, 0.006); b.bei(0, TH + 0.15, 0.024, () => schrift(b, 'GEPÄCK', 0.07, 0.003, 0.05, false));
    b.mit(A.messingMatt).kasten(1.0, 1.72, 0.004, 1.9, 1.745, 0.03, 0.006); [1.15, 1.45, 1.75].forEach((x, i) => { b.mit(A.messingMatt).rohr([[x, 1.73, 0.02], [x, 1.73, 0.08], [x, 1.77, 0.1]], 0.011, 5); if (i === 1) return; b.mit(F.tuch).kasten(x - 0.15, 1.02, 0.035, x + 0.15, 1.72, 0.1, 0.03); b.mit(A.petrol).kasten(x - 0.155, 1.02, 0.03, x + 0.155, 1.26, 0.105, 0.03); });
    b.bei(-1.55, 0, 0.3, () => { b.mit(F.kiste).kasten(-0.32, 0, -0.26, 0.32, 0.4, 0.26, 0.012); b.mit(F.kisteDunkel).kasten(-0.28, 0.4, -0.22, 0.28, 0.72, 0.22, 0.012); });
  });
}

// ============================================================ Speiseraum ============================================================
export function saal(b) {
  aussen(b, G, OBEN, G.z1 + BLICK + 0.1);
  planken(b, G.x0, G.z0, G.x1, G.z1, 23); laeufer(b); sWaende(b); for (const s of [-1, 1]) nischen(b, s); sVorne(b);
  nurIch(b, 2, sDecke); nurIch(b, 1, wandZurKueche); nurIch(b, 1, kuechenblick); nurIch(b, 2, (b) => b.mit(A.decke).weg([[-L1 - 0.5, OBEN, G.z1], [L1 + 0.5, OBEN, G.z1], [L1 + 0.5, OBEN, G.z1 + BLICK], [-L1 - 0.5, OBEN, G.z1 + BLICK]], [0, 99, 0]));
  nurIch(b, 1, (b) => { for (const z of SLAMPEN) b.bei(0, OBEN, z, () => deckenlampe(b)); });
}
/** Der Läufer im Gang: petrolblau mit Messingkante */
function laeufer(b) {
  const x = 0.6, z0 = G.z0 + 0.12, z1 = G.z1 - 0.1, n = Math.ceil((z1 - z0) / 0.8), w = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const a = z0 + i * w, c = a + w; b.mit(A.laeufer).flaeche([[-x, 0.005, c], [x, 0.005, c], [x, 0.005, a], [-x, 0.005, a]]); for (const s of [-1, 1]) b.mit(A.laeuferRand).flaeche([[s * x - 0.03, 0.006, c], [s * x + 0.03, 0.006, c], [s * x + 0.03, 0.006, a], [s * x - 0.03, 0.006, a]]); }
}
/** Gefaltete Vorhänge sind seitlich gerafft. Die Mitte der Panoramafenster bleibt frei. */
function vorhang(b, a, c) {
  const samt = stoff(0x922637), falte = stoff(0x661e31);
  b.mit(A.messing).rohr([[a-0.11,2.06,0.088],[c+0.11,2.06,0.088]],0.014,7);
  for (const s of [-1,1]) b.bei(s < 0 ? a : c, 0, 0, () => {
    const p = (i,j) => {
      const t = i/8, breite = [0.183,0.102,0.204,0.282][j];
      return [s*(0.086-t*breite), [1.065+0.026*(i%2),1.387,1.85,2.046][j], 0.108 + (i%2)*0.036];
    };
    for (let i=0; i<8; i++) {
      for (let j=0; j<3; j++) b.mit(i%2 ? samt : falte).weg([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)], [0,1,-3]);
      if (!(i%2)) b.mit(A.messing).bei(s*(0.085-i*0.035),2.019,0.107,()=>b.dose(0.015,0.056,6));
    }
    b.mit(A.messing).kasten(-0.104,1.363,0.101,0.104,1.416,0.151,0.008);
    b.bei(0,1.39,0.151,()=>b.kugel(0.027,1,0));
  });
  b.mit(A.nussDunkel).kasten(a-0.117,1.97,0.051,c+0.117,2.039,0.16,0.008);
  b.mit(A.messingMatt).kasten(a-0.118,1.978,0.16,c+0.118,1.989,0.166,0);
}

/** Bahnhofsuhr und emaillierte Streckentafeln an der Stirnwand. */
function stirnwand(b) {
  b.bei(0,0,G.z0,()=>{
    for (const s of [-1,1]) b.bei(s*1.415,1.435,0.024,()=>{
      b.mit(A.nussDunkel).kasten(-0.53,-0.342,0,0.53,0.342,0.032,0.01);
      b.mit(A.messing).rahmen(-0.507,-0.321,0.507,0.321,0.032,0.018,0.018,0.004);
      b.mit(A.petrolDunkel).kasten(-0.49,-0.305,0.033,0.49,0.305,0.038,0);
      if (s<0) {
        b.mit(A.tuch).bei(0,0.104,0.039,()=>schrift(b,'RESTAURANT',0.103,0.003,0.05,false));
        b.mit(A.messing).kasten(-0.39,0.013,0.04,0.39,0.023,0.045,0);
        b.mit(A.tuch).bei(0,-0.161,0.039,()=>schrift(b,'PANORAMA',0.083,0.003,0.05,false));
      } else {
        b.mit(A.messing).kasten(-0.4,-0.014,0.04,0.4,0.014,0.046,0);
        for (let i=-2;i<=2;i++) b.bei(i*0.18,0,0.046,()=>{
          b.drehX(P2); b.mit(i ? A.tuch : A.kofferRot).dose(i ? 0.034 : 0.049,0.009,10);
        });
        b.mit(A.tuch).bei(0,0.115,0.04,()=>schrift(b,'ALPENLINIE',0.092,0.003,0.04,false));
        b.mit(A.messing).bei(0,-0.194,0.04,()=>schrift(b,'1   2   3   4   5',0.079,0.003,0.06,false));
      }
    });
    b.bei(0,1.827,0.13,()=>{
      b.mit(A.messing).rohr([[0,0.14,0],[0,0.272,0],[0,0.272,-0.127]],0.021,7);
      b.in(()=>{ b.drehX(P2); b.dose(0.166,0.043,28,0.006); b.mit(A.tuch).bei(0,0.043,0,()=>b.dose(0.15,0.006,28)); });
      for (let j=0;j<12;j++) b.in(()=>{ b.drehZ(j*Math.PI/6); b.mit(A.schild).kasten(-0.007,0.113,0.049,0.007,0.14,0.053,0); });
      for (const [winkel,l] of [[1.04,0.083],[-0.87,0.119]]) b.in(()=>{ b.drehZ(winkel); b.mit(A.schild).kasten(-0.009,-0.01,0.054,0.009,l,0.061,0); });
      b.mit(A.kofferRot).bei(0,0,0.062,()=>b.kugel(0.016,1,0));
    });
  });
}

/** Am Fenster stehen nur schmale Vasen. Die freie Tischmitte gehört den Tellern. */
function gedeck(b,tz,t) {
  b.bei(tz-0.14,TISCH+0.003,0.147,()=>{
    b.mit(A.tuch).dreh([[0.038,0],[0.052,0.05],[0.022,0.108],[0.024,0.131]],10,{deckel:true});
    for (let i=-1;i<=1;i++) {
      const h = 0.23 - Math.abs(i)*0.043;
      b.mit(A.kofferGruen).rohr([[0,0.13,0],[i*0.049,h,0]],0.005,4);
      b.mit(i ? A.kofferRot : A.brotHell).bei(i*0.049,h,0,()=>b.kugel(0.035,1,0.05));
    }
  });
  b.mit(A.tuch).kasten(tz-0.298,TISCH-0.17,t-0.017,tz+0.298,TISCH+0.002,t-0.012,0);
  for (const h of [0.126,0.145]) b.mit(A.petrol).kasten(tz-0.298,TISCH-h,t-0.012,tz+0.298,TISCH-h+0.009,t-0.009,0);
  for (const s of [-1,1]) b.bei(tz+s*0.887,0,0,()=>{
    // Jedes Rückenpolster reicht bis zum Täfer, auch in der Naht.
    const breite = (t - 0.05) / 4;
    for (let i=0;i<4;i++) b.mit(A.polsterHell).kasten(-0.061,0.455,0.03+i*breite,0.061,1.0,0.03+(i+1)*breite,0.016);
    b.mit(A.tuch).kasten(-0.014,0.84,0.265,0.014,1.015,0.81,0.012);
    b.mit(A.messingMatt).kasten(-0.016,0.862,0.265,0.016,0.872,0.81,0.003);
  });
}

function sWaende(b) {
  stirnwand(b);
  const hz = [0, 1, G.z0 - 9], hl = [G.x0 - 9, 1, 0], hr = [G.x1 + 9, 1, 0];
  wand(b, [G.x0, G.z0], [G.x1, G.z0], hz, [[EIN[0] - G.x0, EIN[1] - G.x0, 0, TH]]);
  wand(b, [G.x0, G.z1], [G.x0, G.z0], hl, W.fenster.s.map(([a, c]) => [G.z1 - c, G.z1 - a, FY0, FY1])); wand(b, [G.x1, G.z0], [G.x1, G.z1], hr, W.fenster.s.map(([a, c]) => [a - G.z0, c - G.z0, FY0, FY1]).reverse());
  for (const s of [-1, 1]) anWand(b, G, s, () => {
    for (const [a, c] of W.fenster.s) { fenster(b, a, c); vorhang(b, a, c); } band(b, G.z0, G.z1, false);
    // die Gepäckablage über den Fenstern: zwei Messingstangen auf Konsolen, darauf ein paar Koffer
    for (const v of [0.1, 0.3]) b.mit(A.messing).rohr([[G.z0 + 0.25, 2.13, v], [G.z1 - 0.5, 2.13, v]], 0.011, 6); for (let z = G.z0 + 0.3; z < G.z1 - 0.4; z += 1.0) b.mit(A.messingMatt).rohr([[z, 2.02, 0.01], [z, 2.12, 0.06], [z, 2.13, 0.3]], 0.012, 5);
    (s < 0 ? [[-2.9, A.koffer, 0.5], [0.2, A.kofferRot, 0.42]] : [[-1.3, A.kofferGruen, 0.46], [1.9, A.koffer, 0.54]]).forEach(([z, f, l]) => b.bei(z, 2.142, 0.2, () => koffer(b, f, l)));
  });
  // Die Wagentür am Ende: Rahmen, darüber die Wagennummer; dahinter der Vorraum, der an der Wand endet
  b.bei(0, 0, G.z0, () => {
    b.mit(A.nussX).kasten(G.x0, H, 0.004, G.x1, OBEN, 0.06, 0.012); for (const [a, c] of [[G.x0, EIN[0] - 0.07], [EIN[1] + 0.07, G.x1]]) b.mit(A.nussDunkel).kasten(a, 0, 0.004, c, 0.1, 0.022, 0.006);
    tuerrahmen(b, EIN[0], EIN[1], TH); b.mit(A.schild).kasten(-0.3, TH + 0.12, 0.004, 0.3, TH + 0.25, 0.022, 0.006); b.mit(A.messing).rahmen(-0.32, TH + 0.1, 0.32, TH + 0.27, 0.004, 0.022, 0.026, 0.004); b.bei(0, TH + 0.15, 0.024, () => schrift(b, 'WAGEN 7', 0.075, 0.003, 0.05, false));
  });
  { const x0 = EIN[0] - 0.5, x1 = EIN[1] + 0.5, z = G.z0 - 1.9, h = TH + 0.3, n = [0, 1, z - 9];
    // in Feldern von einem halben Meter: Auf grossen Flächen zeichnet das gebackene Licht sonst Zacken
    const N = 4, xs = (i) => x0 + ((x1 - x0) * i) / N, zs = (i) => z + ((G.z0 - z) * i) / N, hs = (i) => (h * i) / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      b.mit(A.blickBoden).weg([[xs(i), 0, zs(j)], [xs(i + 1), 0, zs(j)], [xs(i + 1), 0, zs(j + 1)], [xs(i), 0, zs(j + 1)]], [0, -9, 0]); b.mit(A.blick).weg([[xs(i), h, zs(j)], [xs(i + 1), h, zs(j)], [xs(i + 1), h, zs(j + 1)], [xs(i), h, zs(j + 1)]], [0, 99, 0]);
      b.mit(A.blickPetrol).weg([[xs(i), hs(j), z], [xs(i + 1), hs(j), z], [xs(i + 1), hs(j + 1), z], [xs(i), hs(j + 1), z]], n); for (const x of [x0, x1]) b.mit(A.blickPetrol).weg([[x, hs(j), zs(i)], [x, hs(j), zs(i + 1)], [x, hs(j + 1), zs(i + 1)], [x, hs(j + 1), zs(i)]], [x < 0 ? x - 9 : x + 9, 1, 0]);
    }
    b.bei(0, 0, z, () => { b.mit(A.messing).rahmen(-0.36, 1.0, 0.36, 1.9, 0.004, 0.04, 0.03, 0.006); b.mit(A.abendHell).kasten(-0.32, 1.04, 0.002, 0.32, 1.86, 0.012, 0); b.mit(A.abend).kasten(-0.32, 1.04, 0.003, 0.32, 1.3, 0.014, 0); b.mit(A.messing).kasten(0.42, 1.0, 0.004, 0.46, 1.16, 0.05, 0.008); });
  }
}
/** Die drei Nischen einer Seite: Bank, Tisch am Fenster mit Lampe, die Bank gegenüber. Die Lehnen stehen Rücken an Rücken und reichen bis an den Boden */
function nischen(b, s) {
  anWand(b, G, s, () => {
    const t = W.breit - W.gang - 0.03, grenzen = [...W.tz.map((z) => z - 1.0), W.tz[0] + 1.0];      // t: so weit reicht die Nische in den Raum (bis kurz vor den Gang)
    for (const tz of W.tz) {
      b.mit(A.nussX).kasten(tz - 0.37, TISCH - 0.035, 0.004, tz + 0.37, TISCH, t - 0.02, 0.012); b.mit(A.tuch).kasten(tz - 0.3, TISCH, 0.05, tz + 0.3, TISCH + 0.003, t - 0.012, 0);
      b.bei(tz, 0, t - 0.28, () => { b.mit(A.messing).dose(0.17, 0.025, 10, 0.006); b.zylinder(0.035, 0.03, TISCH - 0.035, 8); }); b.mit(A.messingMatt).kasten(tz - 0.03, TISCH - 0.14, 0.004, tz + 0.03, TISCH - 0.035, 0.3, 0.006);
      gedeck(b,tz,t);
      b.bei(tz + 0.24, TISCH, 0.13, () => tischlampe(b));
      for (const [a, c] of [[tz - 0.95, tz - 0.5], [tz + 0.5, tz + 0.95]]) { b.mit(A.nussZ).kasten(a + 0.02, 0, 0.004, c - 0.03, 0.37, t - 0.04, 0.008); b.mit(A.polster).kasten(a, 0.37, 0.004, c, 0.455, t, 0.02); }
    }
    grenzen.forEach((z) => {
      b.mit(A.nussZ).kasten(z - 0.05, 0, 0.004, z + 0.05, 1.08, t + 0.02, 0.01); b.mit(A.messing).kasten(z - 0.058, 1.08, 0.004, z + 0.058, 1.1, t + 0.028, 0.008);
      b.mit(A.messing).rohr([[z, 0.78, t + 0.02], [z, 0.8, t + 0.07], [z, 0.98, t + 0.07], [z, 1.0, t + 0.02]], 0.011, 5);
    });
  });
}
/** Vorne, unten im Bild: die Anrichte unter der Durchreiche, links und rechts der Schwingtür. Von oben sieht man sie von hinten */
function sVorne(b) {
  for (const s of [-1, 1]) {
    const a = s < 0 ? G.x0 + 0.004 : 0.7, c = s < 0 ? -0.7 : G.x1 - 0.004, z0 = G.z1 - W.sockel, z1 = G.z1 - 0.004;
    b.mit(A.nussDunkel).kasten(a, 0, z0 + 0.06, c, 0.08, z1, 0); b.mit(A.nuss).kasten(a, 0.08, z0 + 0.02, c, 0.69, z1, 0.006); b.mit(A.nussX).kasten(a, 0.69, z0 - 0.015, c, THEKE, z1, 0.012);
    const n = 3, w = (c - a) / n; for (let i = 0; i < n; i++) { const p = a + i * w + 0.03, q = a + (i + 1) * w - 0.03; b.mit(A.nussX).kasten(p, 0.14, z0 + 0.004, q, 0.64, z0 + 0.02, 0.008); b.mit(A.messing).kasten((p + q) / 2 - 0.07, 0.55, z0 - 0.016, (p + q) / 2 + 0.07, 0.572, z0 + 0.004, 0.006); }
    b.mit(A.messing).rohr([[a + 0.03, THEKE + 0.045, z0 + 0.0], [c - 0.03, THEKE + 0.045, z0 + 0.0]], 0.01, 6); for (const x of [a + 0.03, (a + c) / 2, c - 0.03]) b.bei(x, THEKE, z0, () => b.mit(A.messing).zylinder(0.009, 0.009, 0.045, 5));
  }
}
function sDecke(b) {
  // Hohlkehlen mit durchgehenden Messingleisten über den Gepäcknetzen.
  for (const s of [-1,1]) {
    const p = [[1.08, OBEN-0.008], [1.59, OBEN-0.048], [2.02, OBEN-0.117], [2.26,OBEN-0.21]];
    for (let j=1;j<p.length;j++) {
      const [a,u]=p[j-1], [c,v]=p[j];
      b.mit(A.decke).weg([[s*a,u,G.z0],[s*c,v,G.z0],[s*c,v,G.z1],[s*a,u,G.z1]],[0,9,0]);
    }
    for (const [x,y] of [p[0],p[2]]) b.mit(A.messingMatt).rohr([[s*x,y-0.012,G.z0],[s*x,y-0.012,G.z1]],0.015,6,false);
    b.mit(A.nussDunkel).kasten(s*0.62-0.036,OBEN-0.041,G.z0,s*0.62+0.036,OBEN,G.z1,0.009);
  }
  b.mit(A.decke).weg([[G.x0, OBEN, G.z0], [G.x1, OBEN, G.z0], [G.x1, OBEN, G.z1], [G.x0, OBEN, G.z1]], [0, 99, 0]);
  for (let z = G.z0 + 1.2; z < G.z1 - 0.3; z += 2.0) b.mit(A.nussX).kasten(G.x0, OBEN - 0.07, z - 0.05, G.x1, OBEN, z + 0.05, 0.01);
}
/** Die Trennwand zur Küche, wie man sie in der Ich-Sicht sieht: Schwingtür in der Mitte, links und rechts die Durchreiche */
function wandZurKueche(b) {
  const luke = (a, c) => [G.x1 - c, G.x1 - a, LY[0], LY[1]];
  wand(b, [G.x1, G.z1], [G.x0, G.z1], [0, 1, G.z1 + 9], [luke(L0, L1), [G.x1 - T1, G.x1 - T0, 0, TH], luke(-L1, -L0)]);
  b.bei(0, 0, G.z1, () => {
    b.mit(A.nussX).kasten(G.x0, H, -0.06, G.x1, OBEN, -0.004, 0.012); tuerrahmen(b, T0, T1, TH);
    b.mit(A.schild).kasten(-0.36, TH + 0.12, -0.022, 0.36, TH + 0.25, -0.004, 0.006); b.mit(A.messing).rahmen(-0.38, TH + 0.1, 0.38, TH + 0.27, -0.03, 0.022, 0.026, 0.004); b.bei(0, TH + 0.155, -0.024, () => { b.drehY(Math.PI); schrift(b, 'KÜCHE', 0.075, 0.003, 0.05, false); });
    for (const s of [-1, 1]) { const a = s < 0 ? -L1 : L0, c = s < 0 ? -L0 : L1; b.mit(A.messing).rahmen(a - 0.05, LY[0] - 0.02, c + 0.05, LY[1] + 0.05, -0.04, 0.05, 0.075, 0.008); }
  });
}
/** Was man durch Schwingtür und Durchreiche von der Küche sieht: Kacheln, die Theke unter der Durchreiche, dahinter die Zeilen. Es endet an der Trennwand */
function kuechenblick(b) {
  const x0 = -L1 - 0.5, x1 = L1 + 0.5, z0 = G.z1, z1 = G.z1 + BLICK, h = OBEN;
  kacheln(b, x0, z0, x1, z1, 0); b.mit(A.blick).weg([[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], [0, 1, z1 + 9]);
  for (const x of [x0, x1]) for (let z = z0; z < z1 - 0.01; z += BLICK / 3) b.mit(A.blick).weg([[x, 0, z], [x, 0, z + BLICK / 3], [x, h, z + BLICK / 3], [x, h, z]], [x < 0 ? x - 9 : x + 9, 1, 0]);
  for (const s of [-1, 1]) {
    const a = s < 0 ? x0 + 0.004 : W.theke, c = s < 0 ? -W.theke : x1 - 0.004; b.mit(A.blickPetrol).kasten(a, 0, z0 + 0.03, c, 0.69, z0 + W.hinten, 0.006); b.mit(A.blickHolz).kasten(a, 0.69, z0 + 0.004, c, THEKE, z0 + W.hinten + 0.015, 0.01);
    b.mit(A.blickPetrol).kasten(s < 0 ? x0 + 0.004 : x1 - 0.5, 0, z0 + W.hinten, s < 0 ? x0 + 0.5 : x1 - 0.004, 0.69, z1 - 0.004, 0.006); b.mit(A.blickStahl).kasten(s < 0 ? x0 + 0.004 : x1 - 0.52, 0.69, z0 + W.hinten, s < 0 ? x0 + 0.52 : x1 - 0.004, THEKE, z1 - 0.004, 0.01);
  }
  b.bei(x1 - 0.26, 0.79, z0 + 1.3, () => topf(b, 0.16, 0.16)); b.bei(x0 + 0.26, THEKE, z0 + 1.5, () => tellerstapel(b, 6, 0.15));
}
