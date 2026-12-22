// Die Küche. Entspricht den Konzeptbildern 3 bis 5. Feste Einrichtung; was sich bewegt, baut das Spiel selber.
import { F } from './farben.js';
import { RAUM, THEKE, STATIONEN as S } from '../src/gemeinsam/grundriss.js';
import { kappe, ente, schraenke, platte, knauf, konsole, kiste, topf, flasche, haengepfanne, tellerstapel, pfeffermuehle, haengelampe, vase, rosen, leuchter, nurIch, tuerrahmen, bilderrahmen, tuerblatt, LACK } from './teile.js';
import { taefer, gesims } from './saal.js';
import { schrift } from './schrift.js';
import { stoff, MUSTER } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';

const R = RAUM.k, H = 3.05, P2 = Math.PI / 2;

export function kueche(b) {
  kappe(b, R, H + 0.34, { vorne: 4.6 });
  boden(b); waende(b); rueckseite(b); links(b); rechts(b); insel(b);
  for (const x of [-2.5, 1.75]) b.bei(x, H + 0.7, -0.9, () => haengelampe(b, -0.75, 0.4));
  nurIch(b, 2, decke); nurIch(b, 1, vorderwand);
}

// ---------- Nur in der Ich-Sicht: Von oben schaut man durch Decke und Vorderwand in die Küche ----------
const VORN = 4.6;
function decke(b) {
  const y = H + 0.34;
  b.mit(stoff(0xf3e6cf, { leucht: 0.14, muster: MUSTER.putz })).weg([[R.x0, y, R.z0], [R.x1, y, R.z0], [R.x1, y, VORN], [R.x0, y, VORN]], [0, 99, 0]);      // ein Hauch Eigenlicht: Die Decke bekommt nur, was vom Boden zurückkommt, und wäre sonst dunkler als die Wände
  for (const z of [-2.2, -0.55, 1.1, 2.75, 4.2]) b.mit(F.holzDunkel).kasten(R.x0, y - 0.17, z - 0.1, R.x1, y, z + 0.1, 0.012);
}
/** Die Wand im Rücken der Kamera: Lieferanteneingang, Tafel, Garderobe, Anrichte */
function vorderwand(b) {
  b.bei(0, 0, VORN, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links (−x) und z in den Raum
    const t0 = -2.3, t1 = -0.7, th = 2.08, m = (t0 + t1) / 2, wand = (x0, y0, x1, y1) => b.flaeche([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]]);
    b.mit(F.kachel); wand(-4.8, 0, t0, H); wand(t1, 0, 4.8, H); wand(t0, th, t1, H);
    b.mit(F.holz).kasten(-4.8, H, 0, 4.8, H + 0.34, 0.08, 0.02); b.mit(F.holzDunkel).kasten(-4.8, H - 0.06, 0, 4.8, H, 0.05, 0.01);
    b.mit(F.goldMatt).kasten(-4.8, 0, 0, t0 - 0.11, 0.12, 0.03, 0.008); b.kasten(t1 + 0.11, 0, 0, 2.47, 0.12, 0.03, 0.008);
    // Lieferanteneingang: zwei feste Flügel mit runden Fenstern, draussen ist Nacht. Hier fahren die Munclers los, wenn sie anderswo einspringen
    tuerrahmen(b, t0, t1, th); b.bei(t0, 0.01, 0, () => tuerblatt(b, m - t0 - 0.004, F.nacht)); b.bei(t1, 0.01, 0, () => { b.mass(-1, 1, 1); tuerblatt(b, t1 - m - 0.004, F.nacht); });
    b.bei(m, th + 0.5, 0, () => { b.mit(F.gold).kasten(-0.03, -0.1, 0, 0.03, 0.08, 0.03, 0.008); b.rohr([[0, 0.02, 0.02], [0, 0.09, 0.13], [0, 0.07, 0.19], [0, 0.03, 0.2]], 0.011, 8); b.bei(0, 0, 0.2, () => { b.mass(0.4); b.modell('moebel/haengelampe', { ton: LACK }); }); b.mit(F.lichtWeich).bei(0, -0.06, 0.2, () => b.kugel(0.045, 2, 0)); });
    // Tafel. Die Zahl wurde noch nie gewischt
    bilderrahmen(b, 0.19, 0.99, 1.91, 2.16, 0.65); b.mit(stoff(0x1d2824)).kasten(0.26, 1.06, 0, 1.84, 2.09, 0.022, 0);
    b.mit(stoff(0xece6d6)); b.bei(1.05, 1.82, 0.022, () => schrift(b, 'TAGE OHNE BRAND', 0.1, 0.003, 0.07, false)); b.bei(1.05, 1.2, 0.022, () => schrift(b, '0', 0.56, 0.003, 0.04, false));
    b.mit(F.holzHell).kasten(0.5, 0.96, 0, 1.6, 0.99, 0.07, 0.006); b.mit(stoff(0xf2efe6)).kasten(0.7, 0.99, 0.02, 0.8, 1.006, 0.04, 0.003); b.mit(stoff(0xd4c9b4)).kasten(1.2, 0.99, 0.015, 1.34, 1.03, 0.055, 0.008);
    // Uhr: Um sieben geht die Tür auf
    b.bei(1.05, 2.58, 0, () => b.modell('moebel/uhr'));
    // Anrichte mit Vorrat, darüber ein Regal
    schraenke(b, 2.5, 4.8, 0.6); platte(b, 2.47, 0, 4.8, 0.64);
    b.bei(2.95, THEKE, 0.32, () => topf(b, 0.19, 0.2)); b.bei(3.5, THEKE, 0.3, () => b.modell('moebel/schuessel'));
    for (const [x, z, g, f] of [[4.1, 0.3, 1, 0xd9c7a0], [4.45, 0.26, 0.85, 0xcbb489]]) b.bei(x, THEKE, z, () => { b.drehY(x * 3); b.mass(g); b.modell('moebel/mehlsack', { ton: f }); });
    b.mit(F.holzHell).kasten(2.6, 1.62, 0, 4.7, 1.67, 0.34, 0.01); for (const x of [2.8, 4.5]) konsole(b, x, 1.62);
    b.bei(3.0, 1.67, 0.17, () => topf(b, 0.13, 0.15)); for (const [x, f] of [[3.4, 0x8c5a2c], [3.62, 0x27532f], [3.82, 0xb3262d]]) b.bei(x, 1.67, 0.17, () => flasche(b, f, 0.95)); b.bei(4.3, 1.67, 0.18, () => efeu(b, 0.5, 6));
    // Garderobe: Bank, Haken, Kochjacken, eine vergessene Mütze
    b.mit(F.holzHell).kasten(-4.55, 0.4, 0.02, -2.85, 0.45, 0.42, 0.01); for (const x of [-4.45, -3.7, -2.95]) b.mit(F.holzDunkel).kasten(x - 0.03, 0, 0.05, x + 0.03, 0.4, 0.38, 0.006);
    b.mit(F.gold).kasten(-4.55, 1.72, 0, -2.85, 1.76, 0.03, 0.008);
    [-4.3, -3.9, -3.5, -3.1].forEach((x, i) => {
      b.mit(F.gold).rohr([[x, 1.74, 0.02], [x, 1.74, 0.09], [x, 1.78, 0.11]], 0.012, 5); if (i === 2) return;
      b.bei(x, 1.735, 0.035, () => { b.drehZ((i - 1.5) * 0.012); b.modell('moebel/kochjacke'); });
    });
    b.bei(-3.25, 0.45, 0.22, () => { b.mit(F.tuch).dose(0.085, 0.11, 10, 0.006); b.bei(0, 0.15, 0, () => { b.mass(1, 0.6, 1); b.kugel(0.125, 1, 0.04); }); });
  });
}

function boden(b) {
  const g = 0.8;
  for (let i = -7; i < 7; i++) for (let j = -5; j < 6; j++) {
    const x = i * g, z = j * g + 0.2, h = 0.94 + ((i * 13 + j * 7 + 200) % 5) * 0.025, s = (i + j) & 1 ? F.bodenGruen : F.bodenHell;
    if (x > R.x1 || x + g < R.x0 || z + g < R.z0) continue;
    b.mit({ ...s, f: s.f.map((c) => c * h) });
    b.flaeche([[x, 0, z + g], [x + g, 0, z + g], [x + g, 0, z], [x, 0, z]]);
  }
}

function waende(b) {
  const t0 = R.tuer - R.tuerBreite / 2, t1 = R.tuer + R.tuerBreite / 2, th = 2.05, v = 4.6;
  const wand = (x0, y0, x1, y1) => b.flaeche([[x0, y0, R.z0], [x1, y0, R.z0], [x1, y1, R.z0], [x0, y1, R.z0]]);
  b.mit(F.kachel); wand(R.x0, 0, t0, H); wand(t1, 0, R.x1, H); wand(t0, th, t1, H);
  b.flaeche([[R.x0, 0, v], [R.x0, 0, R.z0], [R.x0, H, R.z0], [R.x0, H, v]]);
  // rechte Wand mit Durchreiche
  const z0 = -0.35, z1 = 2.6, y0 = 0.95, y1 = 2.0, r = (a, c, u, w) => b.flaeche([[R.x1, u, a], [R.x1, u, c], [R.x1, w, c], [R.x1, w, a]]);
  r(R.z0, z0, 0, H); r(z1, v, 0, H); r(z0, z1, 0, y0); r(z0, z1, y1, H);
  b.bei(R.x1, 0, 0, () => { b.drehY(-P2); tuerrahmen(b, z0 + 0.03, z1 - 0.03, y1 - 0.03, y0 + 0.04); });
  b.mit(F.goldMatt).kasten(R.x1, y0 - 0.02, z0 - 0.02, R.x1 + 0.3, y0 + 0.035, z1 + 0.02, 0); b.kasten(R.x1, y1 - 0.025, z0 - 0.02, R.x1 + 0.3, y1 + 0.04, z1 + 0.02, 0); for (const z of [z0, z1]) b.kasten(R.x1, y0, z - 0.025, R.x1 + 0.3, y1, z + 0.025, 0);
  // Holzkante oben
  b.bei(0, 0, R.z0, () => gesims(b, R.x0, R.x1, H + 0.03)); b.bei(R.x0, 0, 0, () => { b.drehY(P2); gesims(b, -v, -R.z0, H + 0.03); }); b.bei(R.x1, 0, 0, () => { b.drehY(-P2); gesims(b, R.z0, v, H + 0.03); });
  // Goldene Sockelleisten
  b.mit(F.goldMatt).kasten(R.x0, 0, 2.45, R.x0 + 0.03, 0.12, v, 0.008);
  // Türrahmen und Blick in den Saal
  b.bei(0, 0, R.z0, () => tuerrahmen(b, t0, t1, th));
  b.mit(F.saal).flaeche([[t0 - 0.6, 0, R.z0 - 1.5], [t1 + 0.6, 0, R.z0 - 1.5], [t1 + 0.6, 2.6, R.z0 - 1.5], [t0 - 0.6, 2.6, R.z0 - 1.5]]);
  b.mit(F.teppich).flaeche([[t0 - 0.6, 0.001, R.z0], [t1 + 0.6, 0.001, R.z0], [t1 + 0.6, 0.001, R.z0 - 1.5], [t0 - 0.6, 0.001, R.z0 - 1.5]]);
  for (const x of [R.tuer - 0.45, R.tuer + 0.45]) b.bei(x, 1.5, R.z0 - 1.45, () => { b.mit(F.lichtWeich).kugel(0.12, 1, 0); });
  b.bei(R.tuer, th + 0.5, R.z0 + 0.05, () => { b.mass(0.95); ente(b); });
}

function rueckseite(b) {
  b.bei(0, 0, R.z0, () => {
    // Ecke links: Schränke und Platte
    schraenke(b, R.x0 + 0.72, -2.12, 0.75, 0.69, { schubladen: true }); platte(b, R.x0, 0, -2.1, 0.79);
    b.mit(F.stein).kasten(R.x0, 0.74, 0, -2.1, 0.86, 0.03, 0.006); b.kasten(1.3, 0.74, 0, 1.36, 0.86, 0.03, 0.006);
    herd(b); haube(b);
    // Kupferpfannen an der Stange
    b.mit(F.gold).kasten(-4.35, 2.06, 0.05, -2.45, 2.1, 0.09, 0.008);
    for (const x of [-4.3, -3.4, -2.5]) b.kasten(x - 0.02, 2.05, 0, x + 0.02, 2.11, 0.07, 0.006);
    [[-4.1, 0.2], [-3.62, 0.18], [-3.16, 0.16], [-2.76, 0.13]].forEach(([x, r]) => b.bei(x, 2.05, 0.07, () => haengepfanne(b, r)));
    // Gewürze neben dem Herd
    b.bei(-2.33, THEKE, 0.3, () => b.modell('moebel/dose', { ton: LACK }));
    b.bei(-2.55, THEKE, 0.22, () => pfeffermuehle(b, 0.27));
    b.bei(-2.8, THEKE, 0.3, () => flasche(b, 0x8c5a2c));
    // rechts neben der Tür: Haken für den Mopp; Halter für den Löscher
    b.mit(F.goldMatt).kasten(1.62, 0.82, 0, 1.82, 0.86, 0.05, 0.008); b.kasten(4.1, 1.35, 0, 4.3, 1.39, 0.05, 0.008);
    // Schild über dem Löscher
    b.bei(1.72, 1.42, 0, () => b.modell('moebel/loescherschild'));
  });
}

function herd(b) {
  const x0 = -2.1, x1 = 1.3, t = 0.8;
  b.mit(F.gruenDunkel).kasten(x0, 0, 0, x1, 0.06, t - 0.06, 0);
  b.mit(F.gruen).kasten(x0, 0.06, 0, x1, 0.7, t - 0.03, 0.01);
  b.mit(F.gold).kasten(x0 - 0.01, 0.06, t - 0.03, x1 + 0.01, 0.1, t, 0.008); b.kasten(x0 - 0.01, 0.535, t - 0.03, x1 + 0.01, 0.56, t - 0.005, 0.006); b.kasten(x0 - 0.015, 0.69, 0, x1 + 0.015, 0.735, t + 0.02, 0.012);
  for (const x of [x0, -0.98, 0.18, x1]) b.kasten(x - 0.022, 0.08, t - 0.03, x + 0.022, 0.7, t - 0.005, 0.006);
  for (const [a, c] of [[-2.0, -1.08], [-0.88, 0.08], [0.28, 1.2]]) {
    b.bei((a + c) / 2, 0.14, t - 0.03, () => b.modell('moebel/ofentuer', { ton: LACK, auf: { x: c - a, rand: 0.2 } }));
  }
  for (let i = 0; i < 12; i++) b.bei(x0 + 0.16 + i * 0.28, 0.625, t - 0.03, () => b.modell('moebel/drehknopf'));
  // Kochfelder: Eisenroste
  b.mit(F.eisen).kasten(x0 + 0.04, 0.735, 0.06, x1 - 0.04, 0.742, t - 0.06, 0.002);
  for (const id of ['pfanne1', 'pfanne2', 'pfanne3', 'topf']) b.bei(S[id].x, 0.742, S[id].z - R.z0, () => b.modell('moebel/rost'));
}

function haube(b) {
  const x0 = -2.25, x1 = 1.45, y0 = 1.88, t = 1.0, mx = (x0 + x1) / 2;
  b.mit(F.gruen).kasten(x0, y0, 0, x1, y0 + 0.22, t, 0.012, '-y');
  // Goldrand unten: ohne Boden und Deckel (sonst sähe man von unten nicht in den Abzug hinein); vom Deckel bleibt nur der Streifen, der vorsteht
  b.mit(F.gold).kasten(x0 - 0.025, y0 - 0.03, 0, x1 + 0.025, y0 + 0.02, t + 0.025, 0.01, '-y+y'); for (const [p, q, r, s] of [[x0 - 0.015, 0.01, x0 + 0.01, t + 0.015], [x1 - 0.01, 0.01, x1 + 0.015, t + 0.015], [x0 + 0.01, t - 0.01, x1 - 0.01, t + 0.015]]) b.weg([[p, y0 + 0.02, q], [r, y0 + 0.02, q], [r, y0 + 0.02, s], [p, y0 + 0.02, s]], [0, -99, 0]);
  b.kasten(x0 - 0.025, y0 + 0.2, 0, x1 + 0.025, y0 + 0.25, t + 0.025, 0.01);
  haubeUnten(b, x0, x1, y0, t);
  for (let i = 0; i < 9; i++) knauf(b, x0 + 0.2 + i * ((x1 - x0 - 0.4) / 8), y0 + 0.11, t, 0.034);
  b.bei(mx, y0 + 0.25, 0, () => b.modell('cuisine/haube', { ton: 0x2b6b4a }));
  // Stange mit Haken
  b.mit(F.gold).kasten(-0.95, 1.5, 0.05, 0.1, 1.535, 0.085, 0.008); for (const x of [-0.9, -0.42, 0.05]) b.kasten(x - 0.015, 1.5, 0, x + 0.015, 1.54, 0.07, 0.005);
}

/** Der Abzug von unten (das sieht nur die Ich-Sicht): goldener Rahmen, innen dunkelgrün, vier Fettfilter aus Stahl mit Griff, vorne drei Lampen */
function haubeUnten(b, x0, x1, y0, t) {
  const yu = y0 - 0.03, yc = y0 + 0.1, a = x0 + 0.06, c = x1 - 0.06, v = 0.05, h = t - 0.06, unten = [0, 99, 0], mitte = [(a + c) / 2, yu, (v + h) / 2];
  // Rahmen: die Unterseite des Goldrands, mit Öffnung
  const A = x0 - 0.015, C = x1 + 0.015, V = 0.01, Hh = t + 0.015;
  b.mit(U.gold); for (const q of [[[A, V], [C, V], [c, v], [a, v]], [[C, V], [C, Hh], [c, h], [c, v]], [[C, Hh], [A, Hh], [a, h], [c, h]], [[A, Hh], [A, V], [a, v], [a, h]]]) b.weg(q.map(([x, z]) => [x, yu, z]), unten);
  // Schacht und Decke
  b.mit(U.innen); for (const [[p, q], [r, s]] of [[[a, v], [c, v]], [[c, v], [c, h]], [[c, h], [a, h]], [[a, h], [a, v]]]) b.weg([[p, yu, q], [r, yu, s], [r, yc, s], [p, yc, q]], [p + r - mitte[0], yu, q + s - mitte[2]]);      // die Wände schauen nach innen
  b.weg([[a, yc, v], [c, yc, v], [c, yc, h], [a, yc, h]], unten);
  // Fettfilter: Rahmen, Lamellen vor dunklem Grund, Griff
  const n = 4, luft = 0.05, br = (c - a - luft * (n + 1)) / n, z0 = v + 0.04, z1 = 0.6, yf = y0 + 0.03, rd = 0.034;
  for (let i = 0; i < n; i++) {
    const f0 = a + luft + i * (br + luft), f1 = f0 + br, m = (f0 + f1) / 2;
    b.mit(U.stahl); b.kasten(f0, yf, z0, f1, yf + 0.03, z0 + rd, 0.005); b.kasten(f0, yf, z1 - rd, f1, yf + 0.03, z1, 0.005); b.kasten(f0, yf, z0 + rd, f0 + rd, yf + 0.03, z1 - rd, 0.005); b.kasten(f1 - rd, yf, z0 + rd, f1, yf + 0.03, z1 - rd, 0.005);
    b.mit(U.lamelle); const zahl = 9, w = (br - 2 * rd) / zahl; for (let k = 0; k < zahl; k++) { const x = f0 + rd + (k + 0.5) * w; b.kasten(x - w * 0.3, yf + 0.009, z0 + rd, x + w * 0.3, yf + 0.021, z1 - rd, 0); }
    b.mit(U.grund).weg([[f0 + rd, yf + 0.026, z0 + rd], [f1 - rd, yf + 0.026, z0 + rd], [f1 - rd, yf + 0.026, z1 - rd], [f0 + rd, yf + 0.026, z1 - rd]], unten);
    b.mit(U.gold).rohr([[m - 0.07, yf + 0.004, z1 - rd / 2], [m - 0.07, yf - 0.026, z1 - rd / 2], [m + 0.07, yf - 0.026, z1 - rd / 2], [m + 0.07, yf + 0.004, z1 - rd / 2]], 0.007, 5);
  }
  // Lampen: Goldring und Glas
  for (const x of [-1.2, 0, 1.2]) b.bei((a + c) / 2 + x, yc, (z1 + h) / 2 + 0.01, () => { b.drehX(Math.PI); b.mit(U.gold).dreh([[0.108, 0], [0.108, 0.018], [0.082, 0.032]], 14); b.mit(U.glas).dreh([[0.082, 0.028], [0.06, 0.045], [0, 0.052]], 14); });
}
// Von unten sind Gold und Stahl matt und haben einen Hauch Eigenlicht: Blankes Metall spiegelte hier nur den schwarzen Herd und wäre fast schwarz.
// Das Eigenlicht steht für den Schein, den der hell beleuchtete Herd in Wirklichkeit zurückwirft.
const U = { gold: stoff(0xe3a83f, { leucht: 0.3 }), stahl: stoff(0x8f8c88, { leucht: 0.24 }), lamelle: stoff(0xaeaba6, { leucht: 0.2 }), innen: stoff(0x1d4a34, { leucht: 0.12 }), grund: stoff(0x2a2422), glas: stoff(0xfff0c8, { leucht: 1.0 }) };

function links(b) {
  b.bei(R.x0, 0, 0, () => {
    b.drehY(P2);                                      // hier zeigt x nach hinten (−z) und z in den Raum
    schraenke(b, -1.22, 2.68, 0.75); platte(b, -1.24, 0, 2.62, 0.79);
    ['kartoffel', 'karotte', 'tomate', 'gurke', 'zwiebel'].forEach((z, i) => b.bei(-S[z].z, THEKE, 0.42, () => kiste(b, z, 0.62, 0.6, i + 1)));
    // Regal mit Kupfertöpfen und Efeu
    b.mit(F.holzHell).kasten(-1.1, 1.72, 0, 2.0, 1.77, 0.42, 0.01);
    for (const x of [-0.9, 0.45, 1.8]) konsole(b, x, 1.72, 0.38);
    b.bei(0.1, 1.77, 0.2, () => topf(b, 0.17, 0.2)); b.bei(0.62, 1.77, 0.22, () => topf(b, 0.13, 0.14)); b.bei(-0.4, 1.77, 0.2, () => tellerstapel(b, 6, 0.16));
    b.bei(1.5, 1.77, 0.2, () => efeu(b, 0.9, 4)); b.bei(-0.95, 1.77, 0.2, () => efeu(b, 0.5, 9));
    kuehlschrank(b);
  });
}

function kuehlschrank(b) {
  b.bei(-1.86, 0, 0.45, () => {
    b.modell('moebel/kuehlschrank', { ton: 0xfff0d4 });
    b.bei(0.12, 1.72, 0.05, () => efeu(b, 1.0, 5)); b.bei(-0.24, 1.72, 0, () => topf(b, 0.15, 0.17));
  });
}

/** Hängende Pflanze im Tontopf: ein Schopf und vier Ranken, die Blätter wachsen im Spiel darauf */
function efeu(b, l, samen) {
  const r = zufall(samen * 991); b.modell('moebel/blumentopf'); b.mit(F.efeu); b.bei(0, 0.2, 0, () => { b.mass(1, 0.62, 1); b.kugel(0.15, 1, 0.12, samen); });
  for (let k = 0; k < 4; k++) { const x = -0.15 + k * 0.1, n = Math.round((l * (0.6 + r() * 0.5)) / 0.085); for (let i = 0; i < n; i++) b.bei(x + Math.sin(i * 1.3 + k) * 0.035, 0.15 - i * 0.085, 0.14 + Math.min(i, 2) * 0.025, () => { b.mass(1, 1.15, 0.6); b.kugel(0.052, 0, 0.15, i + k); }); }
}

function rechts(b) {
  b.bei(R.x1, 0, 0, () => {
    b.drehY(-P2);                                     // hier zeigt x nach vorne (+z) und z in den Raum
    schraenke(b, -2.42, -2.21, 0.75); schraenke(b, -2.21, -1.29, 0.75, 0.48); schraenke(b, -1.29, 3.3, 0.75); platte(b, -2.45, 0, -2.2, 0.79); platte(b, -1.3, 0, 3.32, 0.79); platte(b, -2.2, 0, -1.3, 0.12);
    // Spüle
    const z = S.spuele.z;
    b.bei(z, 0, 0, () => b.modell('moebel/spuelbecken')); b.bei(z, THEKE, 0.07, () => b.modell('moebel/hahn'));
    // Regal mit Tellern und Kupfer
    b.mit(F.holzHell).kasten(-2.5, 1.62, 0, -0.65, 1.67, 0.36, 0.01); for (const x of [-2.3, -0.85]) konsole(b, x, 1.62);
    b.bei(-2.15, 1.67, 0.18, () => topf(b, 0.14, 0.17)); b.bei(-1.65, 1.67, 0.18, () => tellerstapel(b, 9, 0.15)); b.bei(-1.2, 1.67, 0.18, () => tellerstapel(b, 5, 0.15)); b.bei(-0.85, 1.67, 0.18, () => topf(b, 0.1, 0.12));
    b.mit(F.gold).kasten(-2.4, 1.2, 0.04, -1.9, 1.225, 0.06, 0.005); b.bei(-2.17, 1.2125, 0.05, () => b.modell('moebel/geschirrtuch'));
    // Durchreiche: Goldablage, Glocke
    b.mit(F.gold).kasten(-0.35, 0.735, 0.765, 2.6, 0.75, 0.8, 0.004);
    b.bei(2.85, THEKE, 0.4, () => b.modell('moebel/tischglocke'));
    // hinter der Durchreiche: ein Stück Saal
    b.mit(F.teppich).flaeche([[-7, 0.2, 0], [4.4, 0.2, 0], [4.4, 0.2, -3.4], [-7, 0.2, -3.4]]);
    for (const [x, t] of [[-2.6, -1.9], [-0.9, -1.2], [0.5, -1.5], [2.0, -1.2]]) b.bei(x, 0.2, t, () => {
      b.in(() => { b.drehY(x); b.modell('cuisine/tisch'); }); b.bei(-0.1, 0.6, 0.1, () => { b.modell('cuisine/lampenfuss'); b.modell('cuisine/lampenschirm', { leucht: 1.5 }); }); b.bei(-0.78, 0, 0, () => { b.drehY(P2); b.modell('cuisine/stuhl'); });
    });
    b.bei(0, 0.2, -3.4, () => { taefer(b, -7, 4.4, 11); for (const x of [-4.4, -1.3, 1.8]) b.bei(x, 1.65, 0.02, () => leuchter(b)); });
    b.bei(2.35, 0.95, -1.6, () => { vase(b, 0.25, 0.1); b.bei(0, 0.3, 0, () => rosen(b, 0.14)); });
  });
}

function insel(b) {
  const x0 = -1.75, x1 = 0.95, z0 = 0.3, z1 = 1.25;
  b.bei((x0 + x1) / 2, 0.64, (z0 + z1) / 2, () => b.modell('moebel/blockplatte'));
  b.mit(F.gruen).kasten(x0 + 0.02, 0.48, z0 + 0.02, x1 - 0.02, 0.64, z1 - 0.02, 0.008); b.kasten(x0 + 0.02, 0.09, z0 + 0.02, x1 - 0.02, 0.13, z1 - 0.02, 0.006); b.kasten(x0 + 0.02, 0.1, z0 + 0.02, x1 - 0.02, 0.5, z0 + 0.06, 0.004);
  for (const x of [x0 + 0.02, (x0 + x1) / 2 - 0.05, x1 - 0.12]) b.mit(F.gruen).kasten(x, 0.0, z0 + 0.02, x + 0.1, 0.5, z1 - 0.02, 0.008);
  b.mit(F.gold); for (const y of [0.125, 0.47, 0.62]) b.kasten(x0, y, z1 - 0.03, x1, y + 0.022, z1 - 0.005, 0.005);
  for (const x of [x0, x1 - 0.14]) { b.kasten(x, 0, z1 - 0.13, x + 0.14, 0.1, z1, 0.015); b.kasten(x, 0, z0, x + 0.14, 0.1, z0 + 0.13, 0.015); }
  for (let i = 0; i < 6; i++) knauf(b, x0 + 0.3 + i * 0.42, 0.555, z1 - 0.02, 0.028);
  b.bei(-1.2, 0.13, 0.95, () => tellerstapel(b, 7, 0.19)); b.bei(-0.75, 0.13, 0.95, () => tellerstapel(b, 4, 0.17)); b.bei(0.1, 0.13, 0.9, () => topf(b, 0.17, 0.17)); b.bei(0.58, 0.13, 0.93, () => topf(b, 0.14, 0.13));
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, THEKE, S[id].z, () => {
    b.mass(1, (S[id].h - THEKE) / 0.045, 1); b.modell('moebel/schneidbrett');
  });
  // Butter und Pfeffer zwischen den Brettern
  b.bei(-0.4, THEKE, 0.98, () => b.modell('butter'));
  b.bei(-0.42, THEKE, 0.55, () => pfeffermuehle(b, 0.3));
}
