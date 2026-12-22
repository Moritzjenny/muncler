// Ort 7, der Speisewagen im Panoramazug: die Küche (ein Gang zwischen zwei Zeilen) und der Speiseraum mit sechs Nischen. Vorlagen: docs/bilder/orte/07-Speisewagen/.
// Der Speiseraum liegt hinter der Trennwand der Küche (oben im Bild), die Küche vor dem Speiseraum (unten im Bild). Jeder Raum baut vom anderen nur eine Kulisse,
// und die endet an der eigenen Wand. Durch die Panoramafenster sieht man hinaus: Die Landschaft, die vorbeizieht, gehört der Bühne (src/spiel/orte/zug/buehne.js)
// und bleibt unter der dunklen Kappe (aussen). Lampen an der Decke und die Decke selbst sieht nur die Ich-Sicht (nurIch).
// Möbel, Fenster, Lampen und Türen kommen aus Blender: «zug» (nur hier) und «moebel» (überall). Der Code setzt sie zusammen und baut Wände, Böden und das Gewölbe.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH } from '../src/gemeinsam/grundriss.js';
import { ZUG } from '../src/gemeinsam/orte/zug.js';
import { kappe, kiste, topf, nurIch, bilderrahmen, laufmeter, haengepfanne } from './teile.js';

const PL = ZUG.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, W = PL.WAGEN, P2 = Math.PI / 2;
const H = 2.3, RAND = 0.2, OBEN = H + RAND, TH = 2.04;                      // Wand bis unter das Gesims, das Gesims, die Oberkante der Wände; Türhöhe
const FIRST = 2.8, KEHLE = 0.7;                                             // das Gewölbe: so hoch ist die Decke in der Mitte, so breit (halb) das helle Feld dort
const VK = K.z1 + 0.9, BLICK = 2.3;                                         // so weit nach vorne reicht die Küche fürs Auge; so tief ist das Stück Küche, das man vom Speiseraum aus sieht
const T0 = K.tuer - K.tuerBreite / 2, T1 = K.tuer + K.tuerBreite / 2;       // die Schwingtür in der Trennwand
const [L0, L1] = W.luke, LY = [0.765, 1.66];                                // die Durchreiche links und rechts der Tür: von x, bis x (gespiegelt auch links), von y, bis y
const [FY0, FY1] = W.fenster.y, FM = (FY0 + FY1) / 2, ZEILE = W.zeile;      // die Panoramafenster: von y, bis y, ihre Mitte; Tiefe der Küchenzeilen
const EIN = [PL.EINGANG.at(-1)[0] - 0.55, PL.EINGANG.at(-1)[0] + 0.55];     // die Wagentür am Ende des Speiseraums
const KLAMPEN = W.lampen.k, SLAMPEN = W.lampen.s;                           // die Deckenlampen über dem Gang (z)
const PETROL = 0x174d50, KLINGE = 0.69;                                     // der Lack der Fronten; bis hier reichen die Unterschränke, darüber liegt die Stahlplatte
const A = {
  nuss: stoff(0x7a4327, { muster: M.bretter }), feld: stoff(0x7a4327, { muster: M.holzZ }), nussX: stoff(0x7a4327, { muster: M.holzX }), nussDunkel: stoff(0x552c1a, { muster: M.holzX }), gewoelbe: stoff(0x7a4327, { muster: M.holzL }), creme: stoff(0xb9976a, { muster: M.putz }),
  petrol: stoff(PETROL, { art: 'glanz' }), petrolDunkel: stoff(0x0c2e30), messing: stoff(0xd79c42, { art: 'metall', rau: 0.35 }), stahl: stoff(0xb2aea8, { art: 'metall', rau: 0.35 }),
  glut: stoff(0xff8a2a, { leucht: 1.4 }), kachelHell: stoff(0xd3c5aa, { art: 'glanz' }), kachelDunkel: stoff(0x234e54, { art: 'glanz' }), parkett: stoff(0x7d4326, { art: 'glanz', muster: M.parkett }),
  laeufer: stoff(0x1a4760, { muster: M.teppich }), laeuferRand: stoff(0xd9a441, { muster: M.teppich }), dunkel: stoff(PL.LICHT.grund, { grob: true, fest: true }),
  abend: stoff(0xd9805f, { leucht: 0.8 }), abendHell: stoff(0xffab62, { leucht: 0.85 }), see: stoff(0x7d5f6a, { leucht: 0.7 }), berg: stoff(0x5b465c, { leucht: 0.6 }),
  blickHolz: stoff(0x743f25, { leucht: 0.35, muster: M.bretter }), blickDecke: stoff(0xc9a878, { leucht: 0.4 }), blickPetrol: stoff(PETROL, { leucht: 0.3 }), blickLaeufer: stoff(0x1a4760, { leucht: 0.3, muster: M.teppich }), blickStahl: stoff(0x8f8b86, { leucht: 0.15 }), blickBoden: stoff(0x7d4326, { leucht: 0.3, muster: M.parkett }),
};

// ---------- Bauteile ----------
/** Wand über der Strecke a–c am Boden ([x, z]) aus Nussbaum. hinter: ein Punkt hinter der Wand. offen: [[von, bis, y0, y1], …] in Metern ab a: Dort bleibt sie offen */
function wand(b, a, c, hinter, offen = [], s = A.nuss) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ort = (t) => [a[0] + ((c[0] - a[0]) * t) / l, a[1] + ((c[1] - a[1]) * t) / l], schnitte = [...new Set([0, l, ...offen.flatMap((o) => [o[0], o[1]])])].sort((x, y) => x - y);
  for (let i = 1; i < schnitte.length; i++) {
    const u = schnitte[i - 1], v = schnitte[i], o = offen.find((o) => o[0] <= u + 1e-6 && o[1] >= v - 1e-6), n = Math.max(1, Math.ceil((v - u) / 0.8));
    for (let k = 0; k < n; k++) { const p = ort(u + ((v - u) * k) / n), q = ort(u + ((v - u) * (k + 1)) / n); for (const [y0, y1] of [[0, 0.98], [0.98, 1.75], [1.75, H + 0.02]]) for (const [e, f] of o ? [[y0, Math.min(y1, o[2])], [Math.max(y0, o[3]), y1]] : [[y0, y1]]) if (f - e > 0.002) b.mit(s).weg([[p[0], e, p[1]], [q[0], e, q[1]], [q[0], f, q[1]], [p[0], f, p[1]]], hinter); }
  }
}
/** Baut an einer Seitenwand des Raums R (s = −1: links, 1: rechts). In fn zeigt x entlang des Wagens (wie z im Raum), z von der Wand in den Raum, y nach oben. Links ist alles gespiegelt: Was eine Schrift trägt, dort nochmals spiegeln */
function anWand(b, R, s, fn) { b.bei(s < 0 ? R.x0 : R.x1, 0, 0, () => { b.drehY(s < 0 ? P2 : -P2); if (s < 0) b.mass(-1, 1, 1); fn(); }); }
/** Messingbogen um die Türöffnung von x0 bis x1 in der Wand bei z = 0 */
const bogen = (b, x0, x1) => b.bei((x0 + x1) / 2, 0, 0, () => b.modell('zug/tuerbogen', { auf: { x: x1 - x0 + 0.236, rand: 0.225 } }));
/** Panoramafenster an einer Seitenwand (im Mass von anWand): Rahmen, Sims, das blaue Rollo mit den Fransen */
function fenster(b, u0, u1, rollo = true) {
  const u = (u0 + u1) / 2; b.bei(u, FM, 0, () => b.modell('zug/fenster')); b.mit(A.nussX).kasten(u - 0.85, FM - 0.6, 0.004, u + 0.85, FM - 0.565, 0.075, 0.01, '-z');
  if (rollo) b.bei(u, 2.075, 0, () => b.modell('zug/rollo'));
}
/** Wandlampe an der Wand bei z = 0, die Rosette sitzt bei y */
function wandlampe(b, u, y = 1.72) { b.bei(u, y, 0, () => { b.modell('zug/wandlampe'); b.bei(0, 0.03, 0.15, () => b.modell('zug/wandglas', { leucht: 1.45 })); }); }
/** Deckenlampe, hängt bei y = 0 */
function deckenlampe(b) { b.modell('zug/deckenlampe'); b.bei(0, -0.075, 0, () => { b.mass(1.75); b.modell('zug/wandglas', { leucht: 1.6 }); }); }
/** Tischlampe mit plissiertem Schirm */
function tischlampe(b) { b.modell('zug/tischlampe'); b.modell('zug/tischschirm', { leucht: 1.4 }); }
/** Gesims von u0 bis u1 an der Wand bei z = 0 */
const gesims = (b, u0, u1) => laufmeter(b, 'zug/gesims', u0, u1, null, H);
/** Felder aus Täfer nebeneinander: von u0 bis u1, von y0 bis y1, bei z */
function taefer(b, u0, u1, y0, y1, n, z = 0) { const w = (u1 - u0) / n; for (let i = 0; i < n; i++) b.bei(u0 + (i + 0.5) * w, y0, z, () => b.modell('zug/taefer', { auf: { x: w, y: y1 - y0, rand: 0.14 } })); }
/** Stahlplatte von (u0, v0) bis (u1, v1), die Oberkante bei y */
function stahl(b, u0, v0, u1, v1, y = THEKE, rand = 0.1) { b.bei((u0 + u1) / 2, y - 0.045, v1, () => { b.drehX(-P2); b.modell('zug/platte', { auf: { x: u1 - u0, y: v1 - v0, rand } }); }); }
/** Die Messingreling an der Kante einer Arbeitsfläche: Sie hält, was in der Kurve langsam angerutscht kommt */
function reling(b, u0, u1, v, y = THEKE) { const n = Math.max(1, Math.round((u1 - u0) / 0.6)), w = (u1 - u0) / n; for (let i = 0; i < n; i++) b.bei(u0 + (i + 0.5) * w, y, v, () => { b.mass(w / 0.6, 1, 1); b.modell('zug/reling'); }); }
/** Unterschränke von u0 bis u1 vor einer Wand (im Mass von anWand), so tief wie t: petrolgrüne Türen mit Messingleisten */
function korpus(b, u0, u1, t, h = KLINGE) {
  const n = Math.max(1, Math.round((u1 - u0) / 0.52)), w = (u1 - u0) / n, f = t - 0.03;
  b.mit(A.nussDunkel).kasten(u0, 0, t - 0.09, u1, 0.085, t - 0.075, 0, '-y-x+x-z');
  // Hinter den Türen sieht man nur die Fugen: Stück für Stück gebaut (eine grosse Fläche dahinter liesse der Lichtbäcker weg, und man sähe in den Schrank)
  b.mit(A.petrolDunkel); for (let i = 0; i <= n; i++) b.kasten(Math.max(u0, u0 + i * w - 0.014), 0.085, f - 0.012, Math.min(u1, u0 + i * w + 0.014), h, f, 0, '-z-y+y'); for (let i = 0; i < n; i++) { b.kasten(u0 + i * w, 0.085, f - 0.012, u0 + (i + 1) * w, 0.1, f, 0, '-z-x+x'); b.kasten(u0 + i * w, h - 0.03, f - 0.012, u0 + (i + 1) * w, h, f, 0, '-z-x+x'); }
  for (let i = 0; i < n; i++) b.bei(u0 + (i + 0.5) * w, 0.097, f - 0.002, () => { if (i % 2) b.mass(-1, 1, 1); b.modell('moebel/tuer', { ton: PETROL, auf: { x: w - 0.012, y: h - 0.115, rand: 0.12 } }); });
}
/** Die Schwelle unter der Schwingtür: ein flaches Messingblech, wo der Boden wechselt */
const schwelle = (b, x0, x1) => b.mit(A.messing).kasten(x0, 0, -0.085, x1, 0.007, 0.02, 0.003, '-y');
/** Das Ende einer Zeile: eine Wange aus Nussbaum */
const wange = (b, u, t) => b.mit(A.nussX).kasten(u, 0, 0.004, u + 0.028, KLINGE, t, 0.006, '-y-z+y');
/** Schneidet von einem Vieleck p (Punkte [u, v]) alles weg, was auf der Achse a (0 oder 1) unter (s = 1) oder über (s = −1) der Grenze liegt */
const schnitt = (p, a, grenze, s) => { const aus = []; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length], u = s * (q[a] - grenze), v = s * (r[a] - grenze); if (u >= 0) aus.push(q); if (u * v < 0) { const t = u / (u - v); aus.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } } return aus; };
/** Boden aus Kacheln, übers Eck gelegt: Rauten von 0.66 m, am Rand beschnitten */
function kacheln(b, x0, z0, x1, z1, y = 0) {
  const d = 0.657 / 2;
  for (let i = -Math.ceil(x1 / d); i <= Math.ceil(x1 / d); i++) for (let j = Math.floor(z0 / d); j <= Math.ceil(z1 / d); j++) {
    if ((i + j) % 2) continue; const x = i * d, z = j * d; let p = [[x, z + d], [x + d, z], [x, z - d], [x - d, z]]; for (const [a, g, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) p = schnitt(p, a, g, s);
    if (p.length > 2) b.mit(i % 2 ? A.kachelDunkel : A.kachelHell).flaeche(p.map(([a, c]) => [a, y, c]));
  }
}
/** Das Gewölbe von z0 bis z1: links und rechts eine Kehle aus Nussbaum mit Messingrippen, in der Mitte ein helles Feld zwischen zwei Balken */
function gewoelbe(b, x1, z0, z1) {
  const bogen = (q) => { const w = q * P2; return [KEHLE + (x1 - 0.05 - KEHLE) * Math.cos(w), OBEN - 0.03 + (FIRST - OBEN - 0.01) * Math.sin(w)]; }, nz = Math.round((z1 - z0) / 0.95), dz = (z1 - z0) / nz, N = 6;
  for (let i = 0; i < nz; i++) {
    const a = z0 + i * dz, c = a + dz; for (const s of [-1, 1]) for (let k = 0; k < N; k++) { const [p, u] = bogen(k / N), [q, v] = bogen((k + 1) / N); b.mit(A.gewoelbe).weg([[s * p, u, a], [s * p, u, c], [s * q, v, c], [s * q, v, a]], [0, 99, (a + c) / 2]); }
    for (const [p, q] of [[-KEHLE, 0], [0, KEHLE]]) b.mit(A.creme).weg([[p, FIRST, a], [q, FIRST, a], [q, FIRST, c], [p, FIRST, c]], [0, 99, 0]);
  }
  for (const s of [-1, 1]) { b.mit(A.nussDunkel).kasten(s * KEHLE - 0.045, FIRST - 0.06, z0, s * KEHLE + 0.045, FIRST, z1, 0, '+y-z+z'); for (let i = 0; i <= nz; i++) { const z = Math.max(z0 + 0.03, Math.min(z1 - 0.03, z0 + i * dz)); b.mit(A.messing).rohr(Array.from({ length: N + 1 }, (_, k) => { const [x, y] = bogen(k / N); return [s * x, y - 0.008, z]; }), 0.016, 5, false); } }
}
/** Die Stirnwand über dem Gesims, bis unter das Gewölbe. hinten: −1 schaut nach +z, 1 nach −z */
function lunette(b, x1, z, hinten) {
  const N = 6, p = [[x1, OBEN - 0.03], ...Array.from({ length: N + 1 }, (_, k) => { const w = (k / N) * P2; return [KEHLE + (x1 - 0.05 - KEHLE) * Math.cos(w), OBEN - 0.03 + (FIRST - OBEN - 0.01) * Math.sin(w)]; }), [0, FIRST]];
  for (const s of [-1, 1]) for (let i = 1; i < p.length; i++) { const [a, u] = p[i - 1], [c, v] = p[i]; b.mit(A.nuss).weg([[s * a, H, z], [s * c, H, z], [s * c, v, z], [s * a, u, z]], [0, 1, z + hinten * 9]); }
}
/** Das Blatt der Wagentür samt Klinke; im Fenster steht der Abendhimmel über dem See. Steht auf y = 0 und schaut nach +z */
function tuerblatt(b) {
  b.modell('zug/tuerblatt'); const B = 0.183, H = 0.293, r = 0.084, glas = [[1, -1], [1, 1], [-1, 1], [-1, -1]].flatMap(([p, q], i) => [0, 1, 2, 3].map((k) => { const w = (i - 1 + k / 3) * P2; return [p * (B - r) + r * Math.cos(w), q * (H - r) + r * Math.sin(w)]; }));
  const band = (st, von, bis) => b.mit(st).flaeche(schnitt(schnitt(glas, 1, von, 1), 1, bis, -1).map(([u, v]) => [u, 1.42 + v, 0.0436]));
  band(A.see, -1, -0.09); band(A.abendHell, -0.09, 0.09); band(A.abend, 0.09, 1); for (const [u, v, h] of [[-0.09, 0.09, 0.085], [0.075, 0.107, 0.12]]) b.mit(A.berg).flaeche([[u - v, 1.32, 0.0475], [u + v, 1.32, 0.0475], [u + v * 0.15, 1.33 + h, 0.0475]]);
}
/** Ein Koffer (ton) oder eine Hutschachtel (null) auf dem Gepäckträger */
const gepaeck = (b, u, ton, g = 1) => b.bei(u, 2.13, 0.19, () => { b.mass(g); if (ton == null) b.modell('zug/hutschachtel'); else b.modell('zug/koffer', { ton }); });

// ============================================================ Küche ============================================================
export function kueche(b) {
  kappe(b, K, OBEN, { vorne: VK });
  kacheln(b, K.x0, K.z0, K.x1, VK); kWaende(b); kTheken(b); kLinks(b); kRechts(b);
  nurIch(b, 2, (b) => gewoelbe(b, K.x1, K.z0, VK)); nurIch(b, 1, kVorderwand);
  nurIch(b, 1, (b) => { lunette(b, K.x1, K.z0, -1); lunette(b, K.x1, VK, 1); for (const z of KLAMPEN) b.bei(0, FIRST, z, () => deckenlampe(b)); });
}
function kWaende(b) {
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [K.x1 + 9, 1, 0], luke = (a, c) => [a - K.x0, c - K.x0, LY[0], LY[1]];
  wand(b, [K.x0, K.z0], [K.x1, K.z0], hz, [luke(-L1, -L0), [T0 - K.x0, T1 - K.x0, 0, TH], luke(L0, L1)], A.feld);
  wand(b, [K.x0, VK], [K.x0, K.z0], hl, W.fenster.k.map(([a, c]) => [VK - c, VK - a, FY0, FY1]).reverse()); wand(b, [K.x1, K.z0], [K.x1, VK], hr, W.fenster.k.map(([a, c]) => [a - K.z0, c - K.z0, FY0, FY1]));
  for (const s of [-1, 1]) anWand(b, K, s, () => {
    W.fenster.k.forEach(([a, c], i) => fenster(b, a, c, s < 0 || i > 0)); gesims(b, K.z0, VK);      // rechts hinten hängt die Haube vor dem Rollo
    for (const u of [-0.75, 1.15]) wandlampe(b, u);
    b.mit(A.nussDunkel).kasten(W.ende + 0.03, 0, 0.004, VK, 0.1, 0.022, 0, '-z-y+x-x');
    // In der Ecke zur Trennwand: ein Bord mit Dosen, darunter Kupferpfannen (links) und Tücher (rechts)
    b.bei(-2.985, 1.62, 0, () => { b.in(() => { if (s < 0) b.mass(-1, 1, 1); b.modell('zug/gewuerzbord'); }); });
    if (s < 0) for (const [u, r] of [[-3.21, 0.112], [-2.985, 0.104], [-2.775, 0.096]]) b.bei(u, 1.54, 0.1, () => haengepfanne(b, r)); else for (const u of [-3.15, -2.82]) b.bei(u, 1.54, 0.1, () => b.modell('zug/streifentuch'));
  });
  // Trennwand: das Gesims, der Bogen um die Schwingtür, das Schild darüber, die Rahmen der Durchreiche
  b.bei(0, 0, K.z0, () => {
    gesims(b, K.x0, K.x1); bogen(b, T0, T1); schwelle(b, T0, T1); b.bei(0, 2.232, 0.002, () => b.modell('zug/schildspeisewagen'));
    for (const s of [-1, 1]) { const a = s < 0 ? -L1 : L0, c = s < 0 ? -L0 : L1; bilderrahmen(b, a, LY[0] - 0.02, c, LY[1], 0.5); taefer(b, s < 0 ? K.x0 + 0.03 : 0.81, s < 0 ? -0.81 : K.x1 - 0.03, 1.75, 2.28, 2); }
  });
  // Dahinter ein Stück Speiseraum: Boden, Wände, zwei Bänke, zwei Lampen. Es endet an der Trennwand
  { const x0 = -L1 - 0.4, x1 = L1 + 0.4, z = K.z0 - 1.7, h = TH + 0.3, n = [0, 1, z - 9];
    b.mit(A.blickBoden).weg([[x0, 0, z], [x1, 0, z], [x1, 0, K.z0], [x0, 0, K.z0]], [0, -9, 0]); b.mit(A.blickLaeufer).weg([[-0.6, 0.004, z], [0.6, 0.004, z], [0.6, 0.004, K.z0], [-0.6, 0.004, K.z0]], [0, -9, 0]);
    b.mit(A.blickHolz).weg([[x0, 0, z], [x1, 0, z], [x1, h, z], [x0, h, z]], n); for (const x of [x0, x1]) b.weg([[x, 0, z], [x, 0, K.z0], [x, h, K.z0], [x, h, z]], [x < 0 ? x - 9 : x + 9, 1, 0]);
    b.mit(A.blickDecke).weg([[x0, h, z], [x1, h, z], [x1, h, K.z0], [x0, h, K.z0]], [0, 99, 0]);
    for (const s of [-1, 1]) b.bei(s < 0 ? x0 : x1, 0, z + 0.55, () => { b.drehY(s < 0 ? P2 : -P2); if (s < 0) b.mass(-1, 1, 1); b.modell('zug/lehne'); b.modell('zug/polster'); b.bei(0.62, TISCH, 0, () => { b.modell('zug/tischtuch'); b.bei(0.1, 0, 0.34, () => tischlampe(b)); }); });
  }
}
/** An der Trennwand, links und rechts der Schwingtür: die Theken unter der Durchreiche */
function kTheken(b) {
  for (const s of [-1, 1]) b.bei(0, 0, K.z0, () => {
    if (s < 0) b.mass(-1, 1, 1); const t = W.hinten, x = W.theke;      // vor der Ecke, wo die Zeile anstösst, gibt es keine Türen
    korpus(b, x + 0.028, K.x1 - ZEILE + 0.02, t); b.mit(A.nussX).kasten(x, 0, 0.004, x + 0.028, KLINGE, t, 0.006, '-y-z+y'); stahl(b, x - 0.012, 0.004, K.x1 - 0.004, t + 0.015);
  });
}
/** Linke Zeile: Spüle, Tellerstapel, Tomatenkiste, Brotkorb, der Platz der Kaffeekanne. An der Gangkante die Messingreling */
function kLinks(b) {
  anWand(b, K, -1, () => {
    const u0 = K.z0 + W.hinten, u1 = W.ende, t = ZEILE, sz = S.spuele.z, s0 = sz - 0.4, s1 = sz + 0.4, v = S.tomate.x - K.x0;      // v: so weit vor der Wand stehen die Stationen
    korpus(b, u0, u1, t); wange(b, u1, t);
    stahl(b, u0 + 0.015, 0.004, s0, t + 0.015); stahl(b, s1, 0.004, u1 + 0.04, t + 0.015); stahl(b, s0, 0.004, s1, 0.115, THEKE, 0.04); stahl(b, s0, 0.625, s1, t + 0.015, THEKE, 0.04);
    b.bei(sz, THEKE, 0.655, () => { b.drehX(-P2); b.modell('zug/becken', { auf: { x: 0.84, y: 0.57, rand: 0.15, kern: 0.05 } }); }); b.bei(sz, THEKE, 0.06, () => { b.mass(0.92); b.modell('moebel/hahn'); });
    b.bei(S.tomate.z, THEKE, v - 0.02, () => kiste(b, 'tomate', 0.6, 0.5, 3)); b.bei(S.broetli.z, THEKE, v, () => b.modell('zug/brotkorb'));
    b.bei((S.teller.z + S.tomate.z) / 2 - 0.05, THEKE, 0.035, () => b.modell('zug/tellerstaender'));
    reling(b, s1 + 0.06, u1 + 0.02, t - 0.012);
  });
}
/** Rechte Zeile: der Herd mit zwei Flammen unter der Haube, zwei Bretter, der Platz der Torte. An der Gangkante die Messingreling */
function kRechts(b) {
  anWand(b, K, 1, () => {
    const u0 = K.z0 + W.hinten, u1 = W.ende, t = ZEILE, h1 = S.topf2.z + 0.45, v = K.x1 - S.topf1.x, hy = S.topf1.h - 0.0385, f = t - 0.03, toepfe = [S.topf1.z, S.topf2.z];
    // Der Herd: zwei Ofentüren, darüber die Knöpfe, oben Stahl und zwei Eisenroste
    b.mit(A.nussDunkel).kasten(u0, 0, t - 0.09, h1, 0.085, t - 0.075, 0, '-y-x+x-z'); const r = [u0, toepfe[0] - 0.4, (toepfe[0] + toepfe[1]) / 2, h1]; for (let i = 0; i < 3; i++) b.mit(A.petrol).kasten(r[i], 0.085, f - 0.02, r[i + 1], hy - 0.04, f, 0, '-z-y-x' + (i < 2 ? '+x' : ''));
    for (const z of toepfe) {
      b.bei(z, 0.12, f, () => b.modell('moebel/ofentuer', { ton: PETROL, auf: { x: 0.74, y: 0.41, rand: 0.16 } })); for (const x of [-0.24, 0, 0.24]) b.bei(z + x, 0.62, f, () => b.modell('moebel/drehknopf'));
      b.bei(z, hy, v, () => { b.mit(A.glut).dreh([[0.1, 0.002], [0, 0.003]], 10); b.in(() => { b.mass(0.86, 0.85, 0.86); b.modell('moebel/rost'); }); });
    }
    stahl(b, u0 + 0.015, 0.004, h1, t + 0.015, hy); b.mit(A.stahl).flaeche([[u0, hy, 0.006], [h1, hy, 0.006], [h1, FM - 0.59, 0.006], [u0, FM - 0.59, 0.006]]);
    b.bei((toepfe[0] + toepfe[1]) / 2, FM + 0.575, 0, () => { b.mass(1, 0.88, 1); b.modell('zug/haube'); }); b.bei(toepfe[1] + 0.16, 0.482, f + 0.045, () => b.modell('zug/streifentuch'));
    korpus(b, h1, u1, t); wange(b, u1, t); stahl(b, h1, 0.004, u1 + 0.04, t + 0.015);
    for (const id of ['brett1', 'brett2']) b.bei(S[id].z, THEKE, v, () => { b.mass(0.88, (S[id].h - THEKE) / 0.045, 0.92); b.modell('moebel/schneidbrett'); });
    reling(b, h1 + 0.05, u1 + 0.02, t - 0.012);
  });
}
/** Die Wand im Rücken der Kamera: die Tür zum Gepäckwagen, daneben Haken mit Kochjacken und ein paar Koffer, die dort keinen Platz mehr fanden */
function kVorderwand(b) {
  wand(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9], [], A.feld);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links (−x) und z in den Raum
    gesims(b, K.x0, K.x1); bogen(b, -0.55, 0.55); tuerblatt(b); b.bei(0, 2.232, 0.002, () => b.modell('zug/schildgepaeck'));
    for (const s of [-1, 1]) { const a = s < 0 ? K.x0 + 0.03 : 0.7, c = s < 0 ? -0.7 : K.x1 - 0.03; taefer(b, a, c, 0.02, 0.98, 2); taefer(b, a, c, 1.0, 2.28, 2); }
    for (const x of [1.12, 1.82]) b.bei(x, 1.86, 0.014, () => b.modell('moebel/kochjacke'));
    for (const [x, y, dreh, g, ton] of [[-1.62, 0, 0.06, 1.35, 0x6a3823], [-1.58, 0.243, -0.08, 1.1, 0x8c3a2c]]) b.bei(x, y, 0.3, () => { b.drehY(dreh); b.mass(g); b.modell('zug/koffer', { ton }); }); b.bei(-1.6, 0.441, 0.3, () => b.modell('zug/hutschachtel'));
  });
}

// ============================================================ Speiseraum ============================================================
export function saal(b) {
  kappe(b, G, OBEN, { vorne: G.z1 + BLICK + 0.1 }); for (const s of [-1, 1]) b.mit(A.dunkel).weg([[s * (G.x1 + 0.004), -0.3, G.z1], [s * (G.x1 + 0.004), -0.3, G.z1 + BLICK], [s * (G.x1 + 0.004), OBEN + 0.004, G.z1 + BLICK], [s * (G.x1 + 0.004), OBEN + 0.004, G.z1]], [s * 9, 1, G.z1]);      // die Blenden vor der vorderen Kante der Seitenwände: Dort sähe man von oben sonst hinaus
  for (const [a, c] of [[G.x0, -0.55], [-0.55, 0.55], [0.55, G.x1]]) b.mit(A.parkett).flaeche([[a, 0, G.z1], [c, 0, G.z1], [c, 0, G.z0], [a, 0, G.z0]]);
  laeufer(b); sWaende(b); for (const s of [-1, 1]) nischen(b, s); sVorne(b);
  nurIch(b, 2, (b) => gewoelbe(b, G.x1, G.z0, G.z1)); nurIch(b, 1, wandZurKueche); nurIch(b, 1, kuechenblick); nurIch(b, 2, (b) => b.mit(A.blickDecke).weg([[-L1 - 0.5, OBEN, G.z1], [L1 + 0.5, OBEN, G.z1], [L1 + 0.5, OBEN, G.z1 + BLICK], [-L1 - 0.5, OBEN, G.z1 + BLICK]], [0, 99, 0]));
  nurIch(b, 1, (b) => { lunette(b, G.x1, G.z0, -1); lunette(b, G.x1, G.z1, 1); for (const z of SLAMPEN) b.bei(0, FIRST, z, () => deckenlampe(b)); });
}
/** Der Läufer im Gang: petrolblau, an beiden Rändern zwei goldene Streifen */
function laeufer(b) {
  const z0 = G.z0 + 0.12, z1 = G.z1 - 0.1, n = Math.ceil((z1 - z0) / 0.8), w = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const a = z0 + i * w, c = a + w, bahn = (s, x0, x1, y = 0.005) => b.mit(s).flaeche([[x0, y, c], [x1, y, c], [x1, y, a], [x0, y, a]]); bahn(A.laeufer, -0.5, 0.5); for (const s of [-1, 1]) for (const [x0, x1, f] of [[0.5, 0.522, A.laeuferRand], [0.522, 0.556, A.laeufer], [0.556, 0.592, A.laeuferRand], [0.592, 0.62, A.laeufer]]) bahn(f, Math.min(s * x0, s * x1), Math.max(s * x0, s * x1)); }
}
function sWaende(b) {
  const hz = [0, 1, G.z0 - 9], hl = [G.x0 - 9, 1, 0], hr = [G.x1 + 9, 1, 0], arme = [...W.tz.map((z) => z - 1), W.tz[0] + 1];      // die Arme des Gepäckträgers sitzen zwischen den Fenstern
  wand(b, [G.x0, G.z0], [G.x1, G.z0], hz, [[EIN[0] - G.x0, EIN[1] - G.x0, 0, TH]], A.feld);
  wand(b, [G.x0, G.z1], [G.x0, G.z0], hl, W.fenster.s.map(([a, c]) => [G.z1 - c, G.z1 - a, FY0, FY1])); wand(b, [G.x1, G.z0], [G.x1, G.z1], hr, W.fenster.s.map(([a, c]) => [a - G.z0, c - G.z0, FY0, FY1]).reverse());
  for (const s of [-1, 1]) anWand(b, G, s, () => {
    for (const [a, c] of W.fenster.s) fenster(b, a, c); gesims(b, G.z0, G.z1); b.mit(A.nussX).weg([[G.z1, H, 0], [G.z1, H, 0.066], [G.z1, OBEN, 0.066], [G.z1, OBEN, 0]], [0, H, 0.03]);      // das Gesims ist hohl: vorne ein Deckel
    for (const z of W.tz) b.bei(z, 2.13, 0, () => b.modell('zug/gepaecktraeger')); for (const z of arme) { b.bei(z, 2.13, 0, () => b.modell('zug/traegerarm')); wandlampe(b, z, 1.7); }
    for (const [u, ton, g] of s < 0 ? [[-2.98, 0x7a3f24, 1], [-2.3, null, 0.95], [-0.85, 0x8c3a2c, 0.92], [0.02, 0x5e3520, 1.05], [1.75, 0x9a5a30, 1]] : [[-2.7, 0x9a5a30, 1], [-1.05, 0x5a3320, 1.06], [-0.35, null, 0.95], [1.2, 0x7a3f24, 0.92], [1.85, 0x8c3a2c, 1.04]]) gepaeck(b, u, ton, g);
  });
  // Die Stirnwand: der Bogen um die Wagentür, darüber die Uhr, links und rechts Täfer mit den beiden Emailtafeln
  b.bei(0, 0, G.z0, () => {
    gesims(b, G.x0, G.x1); bogen(b, EIN[0], EIN[1]); b.bei(0, 2.31, 0.066, () => { b.mass(0.56); b.modell('moebel/uhr'); });
    for (const s of [-1, 1]) { const a = s < 0 ? G.x0 + 0.03 : 0.7, c = s < 0 ? -0.7 : G.x1 - 0.03; taefer(b, a, c, 0.02, 0.98, 2); taefer(b, a, c, 1.0, 2.28, 1); }
    b.bei(-1.485, 1.63, 0.014, () => b.modell('zug/tafelrestaurant')); b.bei(1.485, 1.63, 0.014, () => b.modell('zug/tafelstrecke'));
  });
  // Dahinter der Vorraum mit der Tür zum nächsten Wagen. In Feldern von einem halben Meter: Auf grossen Flächen zeichnet das gebackene Licht sonst Zacken
  { const x0 = EIN[0] - 0.5, x1 = EIN[1] + 0.5, z = G.z0 - 1.9, h = TH + 0.3, n = [0, 1, z - 9], N = 4, xs = (i) => x0 + ((x1 - x0) * i) / N, zs = (i) => z + ((G.z0 - z) * i) / N, hs = (i) => (h * i) / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      b.mit(A.blickBoden).weg([[xs(i), 0, zs(j)], [xs(i + 1), 0, zs(j)], [xs(i + 1), 0, zs(j + 1)], [xs(i), 0, zs(j + 1)]], [0, -9, 0]); b.mit(A.blickDecke).weg([[xs(i), h, zs(j)], [xs(i + 1), h, zs(j)], [xs(i + 1), h, zs(j + 1)], [xs(i), h, zs(j + 1)]], [0, 99, 0]);
      b.mit(A.blickHolz).weg([[xs(i), hs(j), z], [xs(i + 1), hs(j), z], [xs(i + 1), hs(j + 1), z], [xs(i), hs(j + 1), z]], n); for (const x of [x0, x1]) b.weg([[x, hs(j), zs(i)], [x, hs(j), zs(i + 1)], [x, hs(j + 1), zs(i + 1)], [x, hs(j + 1), zs(i)]], [x < 0 ? x - 9 : x + 9, 1, 0]);
    }
    b.bei(0, 0, z, () => { bogen(b, -0.55, 0.55); tuerblatt(b); });
  }
}
/** Die drei Nischen einer Seite: Bank, Tisch am Fenster mit Lampe und Edelweiss, die Bank gegenüber. Die Lehnen stehen Rücken an Rücken */
function nischen(b, s) {
  anWand(b, G, s, () => {
    const t = 1.1, grenzen = [...W.tz.map((z) => z - 1.0), W.tz[0] + 1.0];
    for (const z of grenzen) b.bei(z, 0, 0, () => b.modell('zug/lehne')); b.bei(grenzen.at(-1), 0, 0, () => b.modell('zug/polster'));      // die vorderste Lehne sieht man von oben von hinten: auch dort gepolstert
    for (const tz of W.tz) {
      for (const r of [-1, 1]) b.bei(tz + r, 0, 0, () => { b.mass(-r, 1, 1); b.modell('zug/polster'); b.modell('zug/sitz'); b.mit(A.nussDunkel).weg([[0.049, 0.3, 0.004], [0.049, 0.3, 1.05], [0.049, 0.62, 1.05], [0.049, 0.62, 0.004]], [-1, 0.5, 0.5]); });      // hinter der Fuge zwischen Sitz und Polster ist die Lehne hohl: dort ein Brett
      b.bei(tz, 0, 0, () => {
        b.mit(A.nussX).kasten(-0.355, TISCH - 0.04, 0.004, 0.355, TISCH - 0.004, t - 0.012, 0, '-z+y'); b.bei(0, 0, t - 0.3, () => b.mit(A.nussDunkel).dreh([[0.18, 0], [0.176, 0.016], [0.07, 0.036], [0.034, 0.07], [0.03, TISCH - 0.04]], 14));
        b.bei(0, TISCH - 0.001, 0, () => { b.modell('zug/tischtuch'); b.bei(0.24, 0, 0.13, () => tischlampe(b)); b.bei(-0.14, 0, 0.12, () => b.modell('zug/edelweiss')); b.bei(0.05, 0, 0.075, () => b.modell('zug/menage')); });
      });
    }
  });
}
/** Vorne, unten im Bild: die Anrichte unter der Durchreiche, links und rechts der Schwingtür. Von oben sieht man sie von hinten */
function sVorne(b) {
  for (const s of [-1, 1]) b.in(() => {
    if (s < 0) b.mass(-1, 1, 1); const a = 0.7, c = G.x1 - 0.004, z0 = G.z1 - W.sockel, z1 = G.z1 - 0.004;
    b.mit(A.nussDunkel).kasten(a + 0.02, 0, z0 + 0.06, c, 0.08, z1 - 0.02, 0, '-y+y+x'); b.mit(A.nussX).kasten(a, 0.08, z0 + 0.014, c, 0.69, z1 - 0.014, 0, '-y+y+x'); b.kasten(a - 0.015, 0.69, z0 - 0.012, c, THEKE, z1, 0.01, '+x');
    b.bei(0, 0, z1 - 0.014, () => taefer(b, a, c, 0.08, 0.69, 3)); b.bei(0, 0, z0 + 0.014, () => { b.drehY(Math.PI); taefer(b, -c, -a, 0.08, 0.69, 3); }); reling(b, a + 0.02, c, z0 + 0.012);
  });
}
/** Die Trennwand zur Küche, wie man sie in der Ich-Sicht sieht: Schwingtür in der Mitte, links und rechts die Durchreiche */
function wandZurKueche(b) {
  const luke = (a, c) => [G.x1 - c, G.x1 - a, LY[0], LY[1]];
  wand(b, [G.x1, G.z1], [G.x0, G.z1], [0, 1, G.z1 + 9], [luke(L0, L1), [G.x1 - T1, G.x1 - T0, 0, TH], luke(-L1, -L0)], A.feld);
  b.bei(0, 0, G.z1, () => {
    b.drehY(Math.PI); gesims(b, G.x0, G.x1); bogen(b, -T1, -T0); schwelle(b, -T1, -T0); b.bei(0, 2.232, 0.002, () => b.modell('zug/schildkueche'));
    for (const s of [-1, 1]) { const a = s < 0 ? -L1 : L0, c = s < 0 ? -L0 : L1; bilderrahmen(b, a, LY[0] - 0.02, c, LY[1], 0.5); taefer(b, s < 0 ? G.x0 + 0.03 : 0.81, s < 0 ? -0.81 : G.x1 - 0.03, 1.75, 2.28, 2); }
  });
}
/** Was man durch Schwingtür und Durchreiche von der Küche sieht: Kacheln, die Theke unter der Durchreiche, dahinter die Zeilen. Es endet an der Trennwand */
function kuechenblick(b) {
  const x0 = -L1 - 0.5, x1 = L1 + 0.5, z0 = G.z1, z1 = G.z1 + BLICK, h = OBEN;
  kacheln(b, x0, z0, x1, z1); b.mit(A.blickHolz); for (let i = 0; i < 4; i++) { const p = x0 + ((x1 - x0) * i) / 4, q = p + (x1 - x0) / 4; b.weg([[p, 0, z1], [q, 0, z1], [q, h, z1], [p, h, z1]], [0, 1, z1 + 9]); }
  for (const x of [x0, x1]) for (let z = z0; z < z1 - 0.01; z += BLICK / 3) b.weg([[x, 0, z], [x, 0, z + BLICK / 3], [x, h, z + BLICK / 3], [x, h, z]], [x < 0 ? x - 9 : x + 9, 1, 0]);
  for (const s of [-1, 1]) {
    const a = s < 0 ? x0 + 0.004 : W.theke, c = s < 0 ? -W.theke : x1 - 0.004; b.mit(A.blickPetrol).kasten(a, 0, z0 + 0.03, c, 0.69, z0 + W.hinten, 0.006); b.mit(A.blickStahl).kasten(a, 0.69, z0 + 0.004, c, THEKE, z0 + W.hinten + 0.015, 0.01);
    b.mit(A.blickPetrol).kasten(s < 0 ? x0 + 0.004 : x1 - 0.5, 0, z0 + W.hinten, s < 0 ? x0 + 0.5 : x1 - 0.004, 0.69, z1 - 0.004, 0.006); b.mit(A.blickStahl).kasten(s < 0 ? x0 + 0.004 : x1 - 0.52, 0.69, z0 + W.hinten, s < 0 ? x0 + 0.52 : x1 - 0.004, THEKE, z1 - 0.004, 0.01);
  }
  b.bei(x1 - 0.26, 0.79, z0 + 1.3, () => topf(b, 0.16, 0.16)); b.bei(x0 + 0.02, THEKE, z0 + 1.2, () => { b.drehY(P2); b.modell('zug/tellerstaender'); });
}
