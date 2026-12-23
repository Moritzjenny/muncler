// Lagerhalle der Muncler AG (Version 17): die Lobby. Vorlagen: docs/bilder/orte/00-Lagerhalle/. Masse: src/gemeinsam/orte/lager.js.
// Ein einziger Raum, 9.60 auf 6.40 m. Hinten in der Mitte das Rolltor, darin steht der Lieferwagen: Über die Rampe geht man in seinen Laderaum.
// Was sich ändert (Geräte, Preise, Tafeln der fünf Geräte, Postkarten, Lampen der Einsatztafel, die Plane), steht nicht hier, sondern in src/spiel/orte/lager/buehne.js.
// Von oben sieht man in die offene Halle: Vorderwand, Dach, Lampen und die Berge hinter dem Hof gehören der Ich-Sicht (nurIch).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { BRETT_X, FAECHER, LAGER, TOR, WAGEN, tafelOrt } from '../src/gemeinsam/orte/lager.js';
import { kappe, nurIch, umRahmen, profil, haengelampe, tuerblatt, laufmeter, himmelsbogen } from './teile.js';
import { schrift } from './schrift.js';

const S = LAGER.plan.STATIONEN, P2 = Math.PI / 2;
const X = 4.8, V = 3.2, H = 2.8, DICK = 0.16, FIRST = 4.15;      // halbe Breite, Vorderkante, Höhe und Dicke der Wände, Höhe des Dachfirsts
const T0 = 1.4, TH = 2.16;                                       // das Rolltor: halbe Breite und Höhe der Öffnung
const FZ = [-2.1, 0, 2.1], FY = 2.27;                            // die hohen Fenster links und rechts: Mitten entlang der Wand, Höhe der Mitte
const A = {
  gruen: stoff(0x245a40, { art: 'glanz', muster: M.bretter }), gelb: stoff(0xefa322, { art: 'glanz' }), creme: stoff(0xf3d7ac, { art: 'glanz', muster: M.bretter }), sockel: stoff(0x1a4230, { art: 'glanz' }),
  krone: stoff(0x86583a, { muster: M.holzX }), kroneZ: stoff(0x86583a, { muster: M.holzL }), stirn: stoff(0x70472c, { muster: M.holzZ }),
  boden: stoff(0xb08d72, { art: 'glanz', muster: M.putz }), fuge: stoff(0x7d604b), linie: stoff(0xf0a41c, { art: 'glanz' }), schwelle: stoff(0x8f887e, { art: 'metall', rau: 0.5 }), laibung: stoff(0xd8c29b),
  scheibe: stoff(0xffcf74, { leucht: 1.25 }), scheibeMatt: stoff(0xf5bd78, { leucht: 0.75 }), glas: stoff(0xe9d3a4, { leucht: 0.5 }), rueck: stoff(0x1c4734),
  dach: stoff(0xd9b08a, { leucht: 0.1, muster: M.bretter }), schriftzug: stoff(0xf8e8c6, { leucht: 0.12 }),
  asphalt: stoff(0x9a8a80, { muster: M.beton }), hoflinie: stoff(0xf0ab2c),
  berg: stoff(0xcf9c93, { fest: true, grob: true, leucht: 0.9 }), schnee: stoff(0xffe3cd, { fest: true, grob: true, leucht: 1.0 }), huegel: stoff(0xc08d63, { fest: true, grob: true, leucht: 0.8 }), wald: stoff(0x8f6638, { fest: true, grob: true, leucht: 0.6 }),
  nadel: [0xd39a2e, 0xb8832b].map((f) => stoff(f, { leucht: 0.16, muster: M.nadel })), stamm: stoff(0x6a4630),
};
const T = { lampe: 0x1f6a43, tuer: 0x245a40, rot: 0xb43a29, gelb: 0xf0a41c, gruen: 0x2c6a4b };

// ---------- Bauteile ----------
/** Ein Stück Wand von p nach q ([x, z]), von y0 bis y1: unten grüne Bretter, dann der gelbe Streifen, darüber cremeweiss. hinter: ein Punkt hinter der Wand */
function stueck(b, p, q, y0, y1, hinter) {
  for (const [u, v, s] of [[0, 0.95, A.gruen], [0.95, 1.07, A.gelb], [1.07, 9, A.creme]]) { const a = Math.max(u, y0), o = Math.min(v, y1); if (o - a > 0.002) b.mit(s).weg([[p[0], a, p[1]], [q[0], a, q[1]], [q[0], o, q[1]], [p[0], o, p[1]]], hinter); }
}
const liegt = (b, x0, z0, x1, z1, y) => b.flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Ein Balken von einem Punkt zum andern (in der Ebene, in der b gerade steht), seine Achse läuft durch beide. dick: 1 wie der Deckenbalken */
function strebe(b, x0, y0, x1, y1, dick = 0.8) { b.bei((x0 + x1) / 2, (y0 + y1) / 2, 0, () => { b.drehZ(Math.atan2(y1 - y0, x1 - x0)); b.schieb(0, 0.09 * dick, 0); b.mass(Math.hypot(x1 - x0, y1 - y0), dick, dick); b.modell('lager/balken'); }); }

// ============================================================ Die Halle ============================================================
export function kueche(b) {
  kappe(b, { x0: -X - DICK, x1: X + DICK, z0: TOR - DICK }, H, { links: 9, rechts: 9, hinten: 13, vorne: V + DICK });
  boden(b); rueckwand(b); krone(b); tor(b); einkauf(b); tafel(b);
  for (const s of [-1, 1]) { seitenwand(b, s); regal(b, s); paletten(b, s); }
  b.bei(0, 0, WAGEN.z, () => b.modell('lager/ladewagen'));
  nurIch(b, 2, dachstuhl); nurIch(b, 1, vorderwand); nurIch(b, 1, lampen); nurIch(b, 1, ferne);
}
function boden(b) {
  b.mit(A.boden); liegt(b, -X, TOR, X, V, 0);
  b.mit(A.fuge); for (let x = -4; x < X; x += 0.8) liegt(b, x - 0.004, TOR, x + 0.004, V, 0.0012); for (let z = -2.4; z < V; z += 0.8) liegt(b, -X, z - 0.004, X, z + 0.004, 0.0012);      // Platten zu 80 cm
  // Gelbe Linien: Dahinter stehen die Geräte. Hinten hört die Linie vor der Rampe auf, rechts verschwindet sie unter der Theke
  const l = 3.42, d = 0.04, z = -2.98; b.mit(A.linie); liegt(b, -l - d, z - d, -l + d, V, 0.0024); liegt(b, l - d, z + 0.4, l + d, V, 0.0024); liegt(b, -l + d, z - d, -0.68, z + d, 0.0024); liegt(b, 0.68, z - d, 1.86, z + d, 0.0024);
}
function rueckwand(b) {
  umRahmen(-X, X, H, [[-T0, T0, 0, TH]], (p, q, u, o) => stueck(b, [p, TOR], [q, TOR], u, o, [0, 1, TOR - 9]));
  b.mit(A.sockel); for (const [p, q] of [[-X, -1.52], [1.52, X]]) b.kasten(p, 0, TOR, q, 0.1, TOR + 0.018, 0.006, '-y-z');
  b.bei(0, 2.522, TOR, () => { b.mit(A.schriftzug); schrift(b, 'MUNCLER AG', 0.29, 0.06); });
  b.bei(-4.4, 1.32, TOR, () => b.modell('moebel/loescherschild')); b.bei(4.2, 1.66, TOR, () => b.modell('lager/unfalltafel'));
}
/** Von oben sieht man, wie dick die Wände sind: oben eine Krone aus dunklem Holz, vorne ihre Stirn und eine Schwelle */
function krone(b) {
  const h = H - 0.075, i = 0.03; b.mit(A.krone).kasten(-X - DICK, h, TOR - DICK, X + DICK, H, TOR + i, 0.014, '-y');
  for (const s of [-1, 1]) { const [p, q] = [s * (X + DICK), s * (X - i)].sort((x, y) => x - y), [u, v] = [s * (X + DICK), s * X].sort((x, y) => x - y); b.mit(A.kroneZ).kasten(p, h, TOR + i, q, H, V, 0.014, '-y-z'); b.mit(A.stirn).flaeche([[u, 0, V], [v, 0, V], [v, h, V], [u, h, V]]); }
  b.mit(A.krone).kasten(-X - DICK, -0.12, V, X + DICK, 0.03, V + DICK, 0.014, '-y');
}
function seitenwand(b, s) {
  const x = s * X; umRahmen(TOR, V, H, FZ.map((z) => [z - 0.7105, z + 0.7105, FY - 0.2905, FY + 0.2905]), (p, q, u, o) => stueck(b, [x, p], [x, q], u, o, [x + s * 9, 1, 0]));
  for (const z of FZ) b.bei(x, FY, z, () => { b.drehY(-s * P2); b.modell('lager/hallenfenster'); b.mit(s < 0 ? A.scheibe : A.scheibeMatt).flaeche([[-0.76, -0.34, -0.055], [0.76, -0.34, -0.055], [0.76, 0.34, -0.055], [-0.76, 0.34, -0.055]]); });
  const [p, q] = [x, x - s * 0.018].sort((u, v) => u - v); b.mit(A.sockel).kasten(p, 0, TOR, q, 0.1, V, 0.006, s < 0 ? '-y-x' : '-y+x');
}

// ---------- Tor, Lieferwagen, Hof ----------
function tor(b) {
  b.bei(0, 0, TOR, () => {
    b.in(() => { b.mass(1, 1.035, 1); b.modell('lager/rolltor'); });
    b.mit(A.laibung); for (const s of [-1, 1]) b.weg([[s * T0, 0, 0], [s * T0, TH, 0], [s * T0, TH, -DICK], [s * T0, 0, -DICK]], [s * 9, 1, 0]); b.weg([[-T0, TH, 0], [T0, TH, 0], [T0, TH, -DICK], [-T0, TH, -DICK]], [0, 9, 0]);
    b.mit(A.schwelle); liegt(b, -T0, -DICK, T0, 0.0, 0.001);
    b.modell('lager/lieferwagen'); b.modell('lager/rampe');
    for (const s of [-1, 1]) b.bei(s * 0.86, 0, 0.022, () => { b.mass(-s, 1, 1); b.drehY(-2.62); b.modell('lager/wagentuer'); });      // die Hecktüren stehen weit offen
    for (const s of [-1, 1]) b.bei(s * 1.62, 0, 0.22, () => b.modell('lager/poller'));
    // Im Laderaum stehen hinten ein paar Schachteln, in der Mitte ist Platz für vier Köche
    b.bei(-0.6, 0.301, -1.6, () => { b.drehY(0.06); b.mass(0.9); b.modell('gastro/karton'); }); b.bei(-0.62, 0.661, -1.63, () => { b.drehY(-0.16); b.mass(0.68, 0.6, 0.68); b.modell('gastro/karton'); }); b.bei(0.61, 0.301, -1.54, () => { b.drehY(P2 + 0.04); b.modell('lager/transportkiste'); });
    b.mit(A.asphalt); liegt(b, -9, -15, 9, -DICK, -0.02); b.mit(A.hoflinie); for (const s of [-1, 1]) liegt(b, s * 1.5 - 0.05, -7.6, s * 1.5 + 0.05, -DICK, -0.016);
  });
}
/** Ein Höhenzug als Umriss im Bogen um den Hof, von links nach rechts. hoehe(w, i): so hoch ist er im Winkel w. kappe: so weit reicht der Schnee vom Grat herunter */
function hoehenzug(b, r, n, hoehe, s, kappe) {
  const W = 1.42, ort = (i) => { const w = -W + (2 * W * i) / n; return [Math.sin(w) * r, hoehe(w, i), TOR - Math.cos(w) * r]; };
  for (let i = 0; i < n; i++) { const [p, q] = [ort(i), ort(i + 1)], hinter = [p[0] * 2, 1, p[2] * 2 - TOR]; b.mit(s).weg([[p[0], -0.1, p[2]], [q[0], -0.1, q[2]], q, p], hinter); if (!kappe) continue; const t = (o, j) => [o[0] * 0.995, o[1] - kappe * (j % 2 ? 0.55 : 1.15) * Math.max(0, o[1] - 1.9), o[2] + 0.06], u = [t(p, i), t(q, i + 1)]; b.mit(A.schnee).weg([u[0], u[1], [q[0] * 0.995, q[1], q[2] + 0.06], [p[0] * 0.995, p[1], p[2] + 0.06]], hinter); }
}
/** Hinter dem Hof: Abendhimmel, Schneeberge im letzten Licht, Hügel, Waldrand und goldene Lärchen. Man sieht sie nur in der Ich-Sicht, links und rechts am Lieferwagen vorbei */
function ferne(b) {
  himmelsbogen(b, [-13, -18, 13, TOR - 0.6], [[-0.5, 0xffdfae], [1.6, 0xffd2a0], [3.6, 0xf8bb92], [6, 0xe2a497], [9, 0xb98a98]], { leucht: 1.1 });
  hoehenzug(b, 13.2, 46, (w, i) => 1.7 + 1.15 * Math.abs(Math.sin(1.7 * w + 0.9)) + 0.75 * Math.abs(Math.sin(4.1 * w + 0.4)) + (i % 2 ? 0.3 : 0), A.berg, 0.5);
  hoehenzug(b, 12.2, 26, (w) => 1.25 + 0.42 * Math.sin(2.3 * w + 2) + 0.2 * Math.sin(5.1 * w), A.huegel); hoehenzug(b, 11.2, 110, (w, i) => 0.72 + 0.24 * Math.sin(3.1 * w + 1) + (i % 2 ? 0.3 : 0) + 0.12 * Math.sin(i * 2.3), A.wald);
  for (const [x, z, h, n] of [[-2.75, -8.4, 2.5, 0], [-4.3, -9.9, 3.2, 1], [-6.3, -8.2, 2.7, 0], [-7.6, -6.2, 3.0, 1], [2.55, -9.0, 2.8, 1], [3.9, -10.4, 3.4, 0], [5.4, -8.3, 2.6, 1], [7.2, -6.8, 3.1, 0]]) b.bei(x, -0.05, z, () => {
    b.mit(A.stamm).zylinder(0.085, 0.06, h * 0.22, 6, { deckel: false });
    for (let i = 0; i < 4; i++) b.mit(A.nadel[(i + n) % 2]).dreh([[h * 0.27 * (1 - i * 0.215), h * (0.13 + i * 0.205)], [0, h * (0.47 + i * 0.177)]], 7, { boden: true, start: n + i });
  });
}

// ---------- Regale, Paletten, Tafeln ----------
/** Steckregal an einer Wand: drei Spalten zu 80 cm, zwei Ebenen, obendrauf Schachteln. s: −1 links, 1 rechts */
function regal(b, s) {
  const an = (z, fn) => b.bei(s * 4.35, 0, z, () => { b.drehY(-s * P2); fn(); }), oben = 1.8;
  for (const z of [-2.4, -1.6, -0.8, 0]) an(z, () => b.modell('lager/regalrahmen'));
  for (const [i, z] of [-2.0, -1.2, -0.4].entries()) for (const [j, y] of [0.26, 1.04, oben].entries()) an(z, () => { b.schieb(0, y, 0); b.mass((i + j) % 2 ? -1 : 1, 1, 1); b.modell('lager/regalbrett'); });
  b.mit(A.rueck).weg([[s * 4.765, 0.2, -2.38], [s * 4.765, 0.2, -0.02], [s * 4.765, oben - 0.04, -0.02], [s * 4.765, oben - 0.04, -2.38]], [s * 9, 1, -1]);      // Rückwand aus Blech: Davor sieht man, was im Fach steht
  const drauf = (z, w, fn) => an(z, () => { b.schieb(0, oben, 0); b.drehY(w); fn(); }), harass = (ton) => b.modell('gastro/harass', { ton }), karton = (g) => { b.mass(g, g * 0.9, g); b.modell('gastro/karton'); };
  if (s < 0) { drauf(-1.05, 0.12, () => karton(0.92)); drauf(-2.16, -0.08, () => harass(T.rot)); drauf(-0.28, 0.2, () => karton(0.62)); }
  else { drauf(-2.08, -0.1, () => karton(1.0)); drauf(-1.06, 0.06, () => b.modell('lager/transportkiste')); drauf(-0.3, 0.09, () => { harass(T.gelb); b.schieb(0.02, 0.3, 0); b.drehY(-0.14); harass(T.gruen); }); }
}
function paletten(b, s) {
  for (const z of [0.5, 1.5, 2.5]) b.bei(s * 4.35, 0, z, () => { b.drehY(P2); b.mass(1, 0.14 / 0.12, 1); b.modell('gastro/palette'); });
  // Die Tafeln der Geräte, die es noch nicht gibt. Ihr Bild legt die Bühne darauf (orte/lager/blatt.js)
  for (const f of FAECHER) if ((!f.geraet || f.lehnt) && Math.sign(f.x) === s) { const t = tafelOrt(f); b.bei(t.x, t.y, t.z, () => { b.drehY(t.dreh).drehX(-t.neig); b.modell('lager/schild'); }); }
}

// ---------- Einsatztafel und Einkauf ----------
function tafel(b) { b.bei(BRETT_X, 0.64, TOR, () => b.modell('lager/einsatztafel')); }
function einkauf(b) {
  const { x, z } = S.theke; b.bei(x, 2.04, TOR, () => b.modell('lager/einkaufsschild'));
  b.bei(x, 0, z, () => {
    b.modell('lager/verkaufstheke'); const auf = (u, w, dreh, fn) => b.bei(u, 0.86, w, () => { b.drehY(dreh); fn(); });
    auf(-0.02, -0.06, -0.08, () => b.modell('lager/computer')); auf(-0.62, 0.02, 0.16, () => b.modell('lager/kataloge')); auf(0.46, 0.12, 0, () => b.modell('glocke')); auf(0.7, -0.06, -0.45, () => b.modell('lager/badeente'));
  });
  b.bei(4.02, 0, -2.86, () => { b.drehY(-0.22); b.modell('lager/sackkarre'); });
}

// ============================================================ Nur in der Ich-Sicht ============================================================
/** Offenes Satteldach: Bretter, drei Binder mit Zugbalken, Pfosten und Streben */
function dachstuhl(b) {
  const hoch = FIRST - H, w = Math.atan2(hoch, X), lang = Math.hypot(X, hoch), an = (x) => H + hoch * (1 - Math.abs(x) / X);
  for (const s of [-1, 1]) b.mit(A.dach).weg([[s * X, H, TOR], [0, FIRST, TOR], [0, FIRST, V], [s * X, H, V]], [0, 99, 0]);
  for (const z of [-1.95, 0.35, 2.6]) b.bei(0, 0, z, () => {
    b.bei(0, H + 0.16, 0, () => laufmeter(b, 'lager/balken', -X, X, null));
    for (const s of [-1, 1]) { b.bei(s * X, H, 0, () => { b.mass(-s, 1, 1); b.drehZ(w); laufmeter(b, 'lager/balken', 0, lang, null); }); strebe(b, s * 0.12, H + 0.14, s * 2.1, an(2.1) - 0.12, 0.72); strebe(b, s * 3.3, H + 0.12, s * 2.5, an(2.5) - 0.12, 0.72); }
    strebe(b, 0, H + 0.1, 0, FIRST - 0.06, 0.9);
  });
}
/** Grüne Lampen an den Zugbalken: über der Tafel, über der Theke und vorne in der Halle */
export const HALLENLAMPEN = [[BRETT_X, -1.95], [2.75, -1.95], [0, 0.35], [-2.5, 2.6], [2.5, 2.6]];
function lampen(b) { for (const [x, z] of HALLENLAMPEN) b.bei(x, H, z, () => haengelampe(b, -0.4, 0.34, T.lampe)); }
/** Die Wand im Rücken der Kamera (hier zeigt x nach links und z in die Halle) und die beiden Giebel */
function vorderwand(b) {
  b.mit(A.creme).weg([[-X, H, TOR], [X, H, TOR], [0, FIRST, TOR]], [0, 1, TOR - 9]); b.weg([[-X, H, V], [X, H, V], [0, FIRST, V]], [0, 1, V + 9]);
  b.bei(0, 0, V, () => {
    b.drehY(Math.PI); const t0 = -3.05, t1 = -2.05, th = 2.05, m = (t0 + t1) / 2;
    umRahmen(-X, X, H, [[t0, t1, 0, th]], (p, q, u, o) => stueck(b, [p, 0], [q, 0], u, o, [0, 1, -9]));
    b.mit(A.krone).kasten(-X, H - 0.075, 0, X, H, 0.03, 0.008, '-z'); b.mit(A.sockel); for (const [p, q] of [[-X, t0 - 0.1], [t1 + 0.1, X]]) b.kasten(p, 0, 0, q, 0.1, 0.018, 0.006, '-y-z');
    profil(b, t0, null, t1, th, T.gruen); b.bei(t0, 0.008, -0.03, () => tuerblatt(b, t1 - t0, A.glas, T.tuer)); b.bei(m, 0, 0.5, () => b.modell('gastro/fussmatte')); b.bei(m, th + 0.25, 0, () => b.modell('gastro/notausgang', { leucht: 0.5 }));
    b.bei(-1.4, 1.66, 0, () => b.modell('lager/garderobe')); b.bei(0.2, 1.78, 0, () => { b.mass(1.25); b.modell('lager/plakat'); }); b.bei(1.75, 2.02, 0, () => b.modell('moebel/uhr'));
    // Was nie jemand wegräumt: Kisten und Harasse unter der Uhr
    b.bei(1.55, 0, 0.27, () => { b.drehY(0.05); b.modell('lager/transportkiste'); b.bei(0.03, 0.32, 0, () => { b.drehY(-0.13); b.modell('gastro/harass', { ton: T.rot }); }); }); b.bei(2.3, 0, 0.3, () => { b.drehY(-0.1); b.mass(1.05); b.modell('gastro/karton'); });
  });
}
