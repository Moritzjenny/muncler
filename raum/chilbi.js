// Ort 2, «Chilbi»: der Imbisswagen von innen und der Festplatz davor. Vorlagen: docs/bilder/orte/02-Chilbi/.
// Der Festplatz liegt wirklich hinter der Klappe: Was im Wagen bei z steht, steht draussen bei z − DZ (DZ ist negativ). In kueche(b) steht darum hinter der
// Rückwand der ganze Platz, in saal(b) vorne im Bild der Wagen: im Blick von oben nur bis zum Sims (man schaut über ihn hinweg auf den Platz), in der
// Ich-Sicht ganz, mit Markise, Lichtern und Dach.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';
import { CHILBI } from '../src/gemeinsam/orte/chilbi.js';
import { gemuese, nurIch } from './teile.js';
import { schrift } from './schrift.js';

const PL = CHILBI.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DZ = S.pass1.z - S.luke1.z, P2 = Math.PI / 2;
const H = 2.2, FIRST = 2.5, WD = 0.07, ZA = K.z0 - WD, ZV = K.z1 + WD;      // Wand innen, Scheitel des Dachs, Wandstärke, Aussenhaut hinten und vorne (in den Massen des Wagens)
const O = PL.SCHIENE.durch.x, OY = PL.SCHIENE.durch.y;                        // die Öffnung der Klappe: von x bis x, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const T0 = K.tuer - K.tuerBreite / 2, T1 = K.tuer + K.tuerBreite / 2, TH = 2.05, KO = 0.775, LX = S.rost.x;      // die Tür in derselben Wand; Höhe der Arbeitsplatten
const A = {
  lack: stoff(0x11766f, { art: 'glanz' }), lackHell: stoff(0x1f8d85, { art: 'glanz' }), lackDunkel: stoff(0x0b4f4a), vanille: stoff(0xffedc3, { art: 'glanz', muster: M.bretter }), vanilleGlatt: stoff(0xffedc3, { art: 'glanz' }), vanilleAlt: stoff(0xe6d0a0),
  rot: stoff(0xda4038, { art: 'glanz' }), rotTuch: stoff(0xda4038), weissTuch: stoff(0xfff1d6), rotDunkel: stoff(0xa42a25), stahl: stoff(0xb3aaa0, { art: 'metall', rau: 0.45 }), blech: stoff(0x9a928a, { art: 'metall', rau: 0.65 }),
  stahlDunkel: stoff(0x5f5a56, { art: 'metall', rau: 0.6 }), eisen: stoff(0x2f2a29, { art: 'metall', rau: 0.6 }), chrom: stoff(0xd8d4cc, { art: 'metall', rau: 0.25 }), messing: stoff(0xc9973a, { art: 'metall', rau: 0.4 }), kupfer: stoff(0xc8733f, { art: 'metall', rau: 0.35 }),
  bodenA: stoff(0x2f8078, { art: 'glanz' }), bodenB: stoff(0xf1e2bd, { art: 'glanz' }), birne: stoff(0xffd27a, { leucht: 1.5 }), kugel: stoff(0xffe9b4, { leucht: 2.2 }), glut: stoff(0xff7a22, { leucht: 2.6 }), glutDunkel: stoff(0x9a3312, { leucht: 0.9 }), kohle: stoff(0x1c1716),
  holz: stoff(0x8a5a34, { muster: M.holzX }), holzZ: stoff(0x8a5a34, { muster: M.holzZ }), brett: stoff(0xc98f54, { muster: M.holzX }), rille: stoff(0xa8703c, { muster: M.holzX }), korb: stoff(0xc79a56), korbDunkel: stoff(0x9c7238),
  pflaster: stoff(0x625d6c, { muster: M.pflaster }), pflasterDunkel: stoff(0x4a4654, { muster: M.pflaster }),
  gummi: stoff(0x242224), karton: stoff(0xdcc095), papier: stoff(0xf6efdc), senf: stoff(0xd9a320, { art: 'glanz' }), ketchup: stoff(0xb3261e, { art: 'glanz' }),
  blau: stoff(0x2c5a8a, { art: 'glanz' }), eis: stoff(0xdfeef2, { art: 'glanz' }), tafel: stoff(0x21312e), kreide: stoff(0xf4efe0), gold: stoff(0xf0b03c, { art: 'metall', rau: 0.36 }), fenster: stoff(0xffcf7a, { leucht: 1.5 }),
  rosa: stoff(0xf2a0b8), gelb: stoff(0xf2c23a, { art: 'glanz' }), dach: stoff(0xf6e6c0, { leucht: 0.12 }), scheibe: stoff(0x2b3a66, { leucht: 0.55 }), pflasterFern: stoff(0x5a5666, { grob: true, muster: M.pflaster }),
};

// ---------- Bauteile ----------
const boden = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Wandfläche über der Strecke a–c am Boden ([x, z]), von y0 bis y1. hinter: ein Punkt hinter der Wand */
function wand(b, a, c, y0, y1, hinter, s = A.vanille) { if (y1 - y0 > 0.002) b.mit(s).weg([[a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]], hinter); }
/** Dünnes Tuch, von beiden Seiten zu sehen */
const tuch = (b, p) => { b.flaeche(p); b.flaeche(p.slice().reverse()); };
/** Kugellampe an einem Messingarm, die Wand liegt bei z = 0 und schaut nach +z */
function kugellampe(b, r = 0.1) { b.mit(A.messing).dose(0.05, 0.02, 10, 0.006); b.rohr([[0, 0, 0.01], [0, 0, 0.1], [0, 0.07, 0.15]], 0.012, 6); b.bei(0, 0.07 + r, 0.15, () => { b.mit(A.messing).dreh([[r * 0.5, -r - 0.012], [r * 0.62, -r * 0.82]], 10, { boden: true }); b.mit(A.kugel).kugel(r, 1, 0); }); }
/** Lichterkette von p nach q, hängt in der Mitte um «tief» durch: Kabel und n Birnen */
function lichterkette(b, p, q, n, tief = 0.3, r = 0.04, rund = 0) {
  const ort = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - tief * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t];
  b.mit(A.eisen).rohr(Array.from({ length: 9 }, (_, i) => ort(i / 8)), 0.008, 4, false); for (let i = 0; i < n; i++) { const o = ort((i + 0.5) / n); b.mit(A.birne).bei(o[0], o[1] - r * 1.1, o[2], () => b.kugel(r, rund, 0)); }
}
/** Wimpelkette von p nach q: rote und helle Dreiecke */
function wimpel(b, p, q, n, tief = 0.35) {
  const ort = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - tief * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t];
  b.mit(A.eisen).rohr(Array.from({ length: 9 }, (_, i) => ort(i / 8)), 0.006, 4, false); for (let i = 0; i < n; i++) { const a = ort((i + 0.12) / n), c = ort((i + 0.88) / n), m = ort((i + 0.5) / n); b.mit(i % 2 ? A.weissTuch : A.rotTuch); tuch(b, [a, c, [m[0], m[1] - 0.3, m[2]]]); }
}
/** Gestreiftes Dach: ein schräges Tuch über x0–x1, oben bei (y0, z0), unten bei (y1, z1), dazu der Volant mit Bogen */
function streifendach(b, x0, x1, y0, z0, y1, z1, breit = 0.25, volant = 0.16) {
  const n = Math.max(1, Math.round((x1 - x0) / breit)), w = (x1 - x0) / n, s = Math.sign(z1 - z0) || 1;
  for (let i = 0; i < n; i++) { const a = x0 + i * w, c = a + w; b.mit(i % 2 ? A.weissTuch : A.rotTuch); tuch(b, [[a, y0, z0], [c, y0, z0], [c, y1, z1], [a, y1, z1]]); if (volant) tuch(b, [[a, y1, z1], [c, y1, z1], [c, y1 - volant * 0.6, z1 + s * 0.01], [(a + c) / 2, y1 - volant, z1 + s * 0.015], [a, y1 - volant * 0.6, z1 + s * 0.01]]); }
}
/** Kiste oder Wanne von oben offen: Boden und vier Wände, steht auf y = 0 */
function wanne(b, breit, tief, hoch, s, d = 0.016) { const x = breit / 2, z = tief / 2; b.mit(s); b.kasten(-x, 0, -z, x, d, z, 0); b.kasten(-x, 0, -z, -x + d, hoch, z, 0.004); b.kasten(x - d, 0, -z, x, hoch, z, 0.004); b.kasten(-x, 0, -z, x, hoch, -z + d, 0.004); b.kasten(-x, 0, z - d, x, hoch, z, 0.004); }
/** n Stück einer Zutat, lose in eine Kiste gehäuft */
function haufen(b, zutat, n, breit, tief, samen, gross = 0.85) { const r = zufall(samen); for (let i = 0; i < n; i++) b.in(() => { b.schieb((r() - 0.5) * breit, 0.03 + Math.floor(i / 6) * 0.06 + r() * 0.02, (r() - 0.5) * tief); b.drehY(r() * 6.3); b.drehZ((r() - 0.5) * 0.5); b.mass(gross); gemuese(b, zutat, i % 2, r); }); }
/** Flasche mit Spitztülle (Senf, Ketchup) */
function tube(b, s) { b.mit(s).dreh([[0.045, 0], [0.05, 0.02], [0.05, 0.15], [0.035, 0.19], [0.02, 0.2]], 10, { boden: true }); b.mit(A.vanilleGlatt).dreh([[0.02, 0.2], [0.022, 0.215], [0.008, 0.27], [0, 0.275]], 8); }

// ============================================================ der Wagen von innen ============================================================
export function kueche(b) {
  wBoden(b); klappenwand(b, 0, H); rahmen(b); sims(b); seitenwaende(b); theke(b); wLinks(b); wVorne(b); wRechts(b); mauerkrone(b); klappenschmuck(b); markise(b); deichsel(b);
  b.bei(0, 0, DZ, () => platz(b));
  nurIch(b, 2, decke); nurIch(b, 1, vorderwand);
}
/** Schachbrett in Petrol und Vanille */
function wBoden(b) { const n = 0.3; for (let i = 0; K.x0 + i * n < K.x1 - 0.001; i++) for (let j = 0; K.z0 + j * n < K.z1 - 0.001; j++) { const x = K.x0 + i * n, z = K.z0 + j * n; boden(b, x, z, Math.min(K.x1, x + n), Math.min(K.z1, z + n), (i + j) & 1 ? A.bodenA : A.bodenB); } }
/** Die Wand mit Klappe und Tür von innen, von y0 bis y1 */
function klappenwand(b, y0, y1) {
  const z = K.z0, hz = [0, 1, z - 9], st = (a, c, u, v) => wand(b, [a, z], [c, z], Math.max(u, y0), Math.min(v, y1), hz);
  st(K.x0, O[0], 0, H); st(O[0], O[1], 0, OY[0]); st(O[0], O[1], OY[1], H); st(O[1], T0, 0, H); st(T0, T1, TH, H); st(T1, K.x1, 0, H);
  if (y1 >= H) b.mit(A.lack).kasten(K.x0, H - 0.12, z, K.x1, H, z + 0.03, 0.008);
  if (y0 <= 0) b.mit(A.lackDunkel).kasten(T1 + 0.07, 0, z, K.x1, 0.09, z + 0.015, 0);
}
/** Rahmen von Klappe und Tür, die zwei Kugellampen darüber */
function rahmen(b) {
  const z = K.z0;
  b.mit(A.lack); for (const x of O) b.kasten(x - 0.06, OY[0], ZA - 0.02, x + 0.06, OY[1], z + 0.035, 0.014); b.kasten(O[0] - 0.06, OY[1] - 0.02, ZA - 0.02, O[1] + 0.06, OY[1] + 0.09, z + 0.035, 0.016);
  b.kasten(T0 - 0.07, 0, ZA - 0.02, T0, TH + 0.02, z + 0.035, 0.014); b.kasten(T1, 0, ZA - 0.02, T1 + 0.07, TH + 0.02, z + 0.035, 0.014); b.kasten(T0 - 0.07, TH, ZA - 0.02, T1 + 0.07, TH + 0.1, z + 0.035, 0.016);
  for (const x of [O[0] - 0.3, O[1] + 0.22]) b.bei(x, 1.86, z, () => kugellampe(b, 0.095));
}
/** Das Blechsims der Klappe, darauf Senf, Ketchup und die Servietten */
function sims(b) {
  const z = K.z0;
  b.mit(A.stahl).kasten(O[0] - 0.04, OY[0] - 0.03, ZA - 0.26, O[1] + 0.04, OY[0], z + 0.05, 0.01);
  b.bei(O[0] + 0.14, OY[0], ZA - 0.05, () => tube(b, A.senf)); b.bei(O[0] + 0.28, OY[0], ZA - 0.08, () => tube(b, A.ketchup));
  b.bei(0.31, OY[0], ZA - 0.1, () => { b.mit(A.chrom).kasten(-0.05, 0, -0.035, 0.05, 0.12, 0.035, 0.008); b.mit(A.papier).kasten(-0.04, 0.03, -0.04, 0.04, 0.1, -0.035, 0); });
}
/** Die beiden Seitenwände von innen */
function seitenwaende(b) {
  const z = K.z0;
  wand(b, [K.x0, K.z1], [K.x0, z], 0, H, [K.x0 - 9, 1, 0]); wand(b, [K.x1, z], [K.x1, K.z1], 0, H, [K.x1 + 9, 1, 0]);
  b.mit(A.lack).kasten(K.x0, H - 0.12, z, K.x0 + 0.03, H, K.z1, 0.008); b.kasten(K.x1 - 0.03, H - 0.12, z, K.x1, H, K.z1, 0.008); b.mit(A.lackDunkel).kasten(K.x1 - 0.015, 0, z, K.x1, 0.09, 0.5, 0);
  b.bei(K.x0, 1.55, 0.86, () => { b.drehY(P2); kugellampe(b); }); b.bei(K.x1, 1.6, 0.55, () => { b.drehY(-P2); kugellampe(b); });
}
/** Oben auf den Wänden: Im Blick von oben fehlen Dach und Vorderwand, da sieht man die Mauerkrone */
function mauerkrone(b) { b.mit(A.lack).kasten(K.x0 - WD, H - 0.03, ZA, K.x1 + WD, H, K.z0, 0.006); for (const [a, c] of [[K.x0 - WD, K.x0], [K.x1, K.x1 + WD]]) b.kasten(a, H - 0.03, K.z0, c, H, ZV, 0.006); for (const [a, c] of [[K.x0 - WD, K.x0], [K.x1, K.x1 + WD]]) wand(b, [c, ZV], [a, ZV], 0, H - 0.03, [0, 1, ZV - 9], A.lack); }
/** Die Theke unter der Klappe: zwei Bretter, zwei Plätze auf dem Blech, die Kartonteller */
function theke(b) {
  const x0 = -1.82, x1 = 1.52, z0 = K.z0, z1 = -0.53;
  b.mit(A.lackDunkel).kasten(x0, 0, z0, x1 - 0.03, 0.1, z1 - 0.05, 0); b.mit(A.lack).kasten(x0, 0.1, z0, x1, 0.735, z1, 0.008); b.mit(A.stahl).kasten(x0, 0.735, z0, x1 + 0.02, KO, z1 + 0.03, 0.008);
  for (let i = 0; i < 4; i++) { const a = x0 + 0.08 + i * 0.82; b.mit(A.lackHell).kasten(a, 0.16, z1, a + 0.74, 0.67, z1 + 0.012, 0.006); b.mit(A.vanilleGlatt).kasten(a + 0.27, 0.57, z1 + 0.012, a + 0.47, 0.594, z1 + 0.04, 0.008); }
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, KO, S[id].z, () => { const h = S[id].h - KO; b.mit(A.brett).kasten(-0.36, 0, -0.25, 0.36, h, 0.25, 0.006); b.mit(A.rille).kasten(-0.32, h - 0.006, -0.215, 0.32, h + 0.0015, -0.2, 0); b.kasten(-0.32, h - 0.006, 0.2, 0.32, h + 0.0015, 0.215, 0); });
  for (const id of ['pass1', 'pass2']) b.mit(A.blech).kasten(S[id].x - 0.29, KO, S[id].z - 0.285, S[id].x + 0.29, S[id].h, S[id].z + 0.285, 0.005);
  b.mit(A.blech).kasten(S.teller.x - 0.29, KO, S.teller.z - 0.285, S.teller.x + 0.29, S.teller.h - 0.008, S.teller.z + 0.285, 0.005);
}
/** Links: Fritteuse und Schwenkrost, dahinter ein Regal mit Büchsen. Den Rost an seinen Ketten zeichnet das Spiel (er schwingt) */
function wLinks(b) {
  const x0 = K.x0, x1 = PL.BLOCK, z0 = K.z0, z1 = 0.62;
  b.mit(A.stahlDunkel).kasten(x0, 0, z0, x1 - 0.04, 0.1, z1 - 0.03, 0); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.72, z1, 0.008); b.kasten(x0, 0.72, z0, x1 + 0.025, 0.74, z1 + 0.02, 0.006);
  for (const [a, c] of [[z0 + 0.66, -0.02], [0.04, z1 - 0.04]]) { b.mit(A.blech).kasten(x1, 0.15, a, x1 + 0.012, 0.6, c, 0.006); b.mit(A.stahlDunkel).kasten(x1 + 0.012, 0.52, a + 0.12, x1 + 0.045, 0.545, c - 0.12, 0.008); }
  for (const z of [-0.42, -0.18, 0.18, 0.42]) b.bei(x1, 0.66, z, () => { b.drehZ(-P2); b.mit(A.rot).dose(0.028, 0.035, 10, 0.006); });
  // Feuerschale mit Glut
  b.bei(LX, 0.74, S.rost.z, () => {
    b.mit(A.eisen).dreh([[0.2, 0], [0.275, 0.04], [0.29, 0.052], [0.27, 0.052], [0.2, 0.014], [0, 0.014]], 18, { boden: true }); b.mit(A.glutDunkel).dreh([[0.2, 0.018], [0, 0.026]], 14);
    const r = zufall(7); for (let i = 0; i < 16; i++) { const w = i * 2.4, d = 0.03 + 0.15 * Math.sqrt(i / 16); b.mit(i % 3 ? A.glut : A.kohle).bei(Math.cos(w) * d, 0.03 + r() * 0.01, Math.sin(w) * d, () => { b.mass(1, 0.6, 1); b.kugel(0.026 + r() * 0.012, 0, 0.3, i + 1); }); }
  });
  // Galgen: Daran hängt der Rost
  b.mit(A.eisen).rohr([[x0 + 0.04, 0.74, S.rost.z], [x0 + 0.04, 1.7, S.rost.z], [x0 + 0.09, 1.78, S.rost.z], [LX, 1.8, S.rost.z]], 0.018, 6); b.bei(LX, 1.76, S.rost.z, () => { b.mit(A.eisen).dreh([[0.018, 0], [0.03, 0.02], [0.018, 0.04]], 8); });
  // Blech an der Wand hinter Rost und Fritteuse, Regal mit Büchsen
  b.mit(A.blech).kasten(x0, 0.74, -0.66, x0 + 0.012, 1.42, z1, 0.004);
  b.mit(A.stahl).kasten(x0, 1.5, z0 + 0.02, x0 + 0.3, 1.53, -0.2, 0.006); for (const z of [z0 + 0.12, -0.3]) b.mit(A.blech).rohr([[x0 + 0.01, 1.28, z], [x0 + 0.27, 1.5, z]], 0.01, 5);
  [[A.rot, 0.08, 0.2], [A.vanilleGlatt, 0.065, 0.15], [A.lackHell, 0.06, 0.13]].forEach(([s, r, h], i) => b.bei(x0 + 0.15, 1.53, z0 + 0.2 + i * 0.22, () => { b.mit(s).dose(r, h, 12, 0.008); b.mit(A.stahl).bei(0, h, 0, () => b.dreh([[r + 0.004, 0], [r + 0.004, 0.02], [0, 0.026]], 12)); }));
  // Ecke hinten: Öl und Salz
  b.bei(x0 + 0.32, 0.74, z0 + 0.3, () => { b.mit(A.gelb).dreh([[0.07, 0], [0.075, 0.02], [0.075, 0.2], [0.03, 0.25], [0.03, 0.3]], 10, { boden: true, deckel: true }); }); b.bei(x0 + 0.5, 0.74, z0 + 0.22, () => { b.mit(A.vanilleGlatt).dreh([[0.045, 0], [0.05, 0.02], [0.04, 0.13]], 10, { boden: true }); b.mit(A.stahl).dreh([[0.04, 0.13], [0.03, 0.16], [0, 0.165]], 10); });
  // Karotuch am Griff
  b.bei(x1 + 0.03, 0.53, 0.33, () => { b.drehY(P2); const n = 4, m = 6, w = 0.05, h = 0.055; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit((i + j) & 1 ? A.rotTuch : A.weissTuch).flaeche([[i * w - 0.1, -(j + 1) * h, 0.004], [(i + 1) * w - 0.1, -(j + 1) * h, 0.004], [(i + 1) * w - 0.1, -j * h, 0.004], [i * w - 0.1, -j * h, 0.004]]); });
}
/** Vorne, im Rücken der Köche: Kühlbox mit Würsten, Brotkorb, Kartoffeln, Zwiebeln, das Becken */
function wVorne(b) {
  const x0 = -1.82, x1 = 1.95, z0 = 0.6, z1 = K.z1, sp = S.spuele, bx0 = sp.x - 0.3, bx1 = sp.x + 0.3, bz0 = sp.z - 0.2, bz1 = sp.z + 0.2, by = 0.53;
  b.mit(A.lackDunkel).kasten(x0 + 0.03, 0, z0 + 0.05, x1 - 0.03, 0.1, z1, 0); b.mit(A.lack).kasten(x0, 0.1, z0, bx0, 0.735, z1, 0.008); b.kasten(bx1, 0.1, z0, x1, 0.735, z1, 0.008); b.kasten(bx0, 0.1, z0, bx1, 0.735, bz0, 0); b.kasten(bx0, 0.1, bz1, bx1, 0.735, z1, 0); b.mit(A.blech).kasten(bx0, 0.1, bz0, bx1, by, bz1, 0);
  for (let i = 0; i < 4; i++) { const a = x0 + 0.08 + i * 0.78; b.mit(A.lackHell).kasten(a, 0.16, z0 - 0.012, a + 0.7, 0.67, z0, 0.006); b.mit(A.vanilleGlatt).kasten(a + 0.25, 0.57, z0 - 0.04, a + 0.45, 0.594, z0 - 0.012, 0.008); }
  // Platte mit dem Ausschnitt fürs Becken, dessen Wände, Hahn und Kanister
  b.mit(A.stahl).kasten(x0 - 0.02, 0.735, z0 - 0.03, bx0, KO, z1, 0.008); b.kasten(bx1, 0.735, z0 - 0.03, x1 + 0.02, KO, z1, 0.008); b.kasten(bx0, 0.735, z0 - 0.03, bx1, KO, bz0, 0.008); b.kasten(bx0, 0.735, bz1, bx1, KO, z1, 0.008);
  { const e = 0.003, a = bx0 + e, c = bx1 - e, d = bz0 + e, f = bz1 - e; b.mit(A.blech); for (const [p, q] of [[[a, d], [c, d]], [[c, d], [c, f]], [[c, f], [a, f]], [[a, f], [a, d]]]) b.weg([[p[0], by, p[1]], [q[0], by, q[1]], [q[0], KO - 0.002, q[1]], [p[0], KO - 0.002, p[1]]], [p[0] + q[0] - sp.x, by, p[1] + q[1] - sp.z]); }
  b.mit(A.chrom).rohr([[sp.x + 0.2, KO, bz1 + 0.04], [sp.x + 0.2, 1.0, bz1 + 0.04], [sp.x + 0.2, 1.05, bz1 - 0.06], [sp.x + 0.2, 0.98, bz1 - 0.12]], 0.016, 6); b.bei(sp.x - 0.16, KO, bz1 + 0.01, () => { b.mit(A.blau).kasten(-0.11, 0, -0.06, 0.11, 0.24, 0.06, 0.025); b.mit(A.vanilleGlatt).dose(0.03, 0.27, 8, 0.006); });
  // Kühlbox mit Würsten auf Eis
  b.bei(S.wurst.x, KO, S.wurst.z, () => { wanne(b, 0.6, 0.4, 0.13, A.blau, 0.02); b.mit(A.eis).kasten(-0.27, 0.02, -0.17, 0.27, 0.06, 0.17, 0.01); const r = zufall(3); for (let i = 0; i < 7; i++) b.in(() => { b.schieb(-0.21 + i * 0.07, 0.085 + (i % 2) * 0.012, (r() - 0.5) * 0.06); b.drehY(P2 + (r() - 0.5) * 0.3); b.mass(0.8); gemuese(b, 'wurst', i % 2, r); }); });
  // Brotkorb: geflochten, mit hellem Tuch
  b.bei(S.buerli.x, KO, S.buerli.z, () => { b.mit(A.korb).dreh([[0.2, 0], [0.27, 0.05], [0.29, 0.13], [0.275, 0.13], [0.255, 0.05], [0.19, 0.016], [0, 0.016]], 14, { boden: true }); b.mit(A.korbDunkel); for (const y of [0.05, 0.09]) b.dreh([[0.276 + (y - 0.05) * 0.32, y], [0.28 + (y - 0.05) * 0.32, y + 0.012]], 14); b.mit(A.weissTuch).dreh([[0.25, 0.06], [0, 0.05]], 12); haufen(b, 'buerli', 7, 0.3, 0.3, 11, 0.9); });
  // Kisten mit Kartoffeln und Zwiebeln
  for (const [id, n] of [['kartoffel', 11], ['zwiebel', 10]]) b.bei(S[id].x, KO, S[id].z, () => { wanne(b, 0.6, 0.42, 0.15, A.holzZ, 0.014); haufen(b, id, n, 0.42, 0.28, id === 'zwiebel' ? 5 : 8); });
}
/** Rechts neben der Tür: Kupferpfannen an der Wand, die Preistafel */
function wRechts(b) {
  const x = K.x1;
  b.bei(x - 0.012, 1.5, -0.46, () => { b.drehY(-P2); b.mit(A.lack).kasten(-0.3, -0.26, 0, 0.3, 0.3, 0.03, 0.01); b.mit(A.tafel).kasten(-0.26, -0.22, 0.03, 0.26, 0.26, 0.036, 0); b.mit(A.kreide); b.bei(0, 0.12, 0.036, () => schrift(b, 'WURST 12', 0.085, 0.002, 0.06, false)); b.bei(0, -0.02, 0.036, () => schrift(b, 'POMMES 8', 0.085, 0.002, 0.06, false)); b.bei(0, -0.16, 0.036, () => schrift(b, 'SENF GRATIS', 0.06, 0.002, 0.06, false)); });
  b.mit(A.messing).kasten(x - 0.03, 1.72, 0.0, x - 0.012, 1.75, 0.36, 0.004); [[0.08, 0.1], [0.27, 0.075]].forEach(([z, r]) => b.bei(x - 0.035, 1.72, z, () => { b.mit(A.kupfer).rohr([[0, 0.01, 0], [0, -0.18, 0]], 0.009, 5); b.bei(0, -0.18 - r, 0, () => { b.drehZ(P2); b.dreh([[0, 0], [r, 0], [r * 1.05, 0.03], [r * 0.98, 0.03], [r * 0.94, 0.008], [0, 0.008]], 12); }); }));
}
/** Das Dach von innen: flach gewölbt, mit Spanten */
function decke(b) {
  const p = [[K.z0, H], [K.z0 + 0.3, H + 0.2], [0, FIRST - 0.05], [K.z1 - 0.3, H + 0.2], [K.z1, H]];
  for (let i = 0; i + 1 < p.length; i++) b.mit(A.dach).weg([[K.x0, p[i][1], p[i][0]], [K.x1, p[i][1], p[i][0]], [K.x1, p[i + 1][1], p[i + 1][0]], [K.x0, p[i + 1][1], p[i + 1][0]]], [0, 99, 0]);
  for (const x of [K.x0, K.x1]) b.mit(A.vanilleAlt).weg(p.map(([z, y]) => [x, y, z]), [x * 9, 1, 0]);
  for (const x of [-1.5, 0.3, 2.0]) b.mit(A.lack).kasten(x - 0.03, H + 0.16, K.z0 + 0.3, x + 0.03, H + 0.2, K.z1 - 0.3, 0.008);
}
/** Die Wand im Rücken der Kamera: ein Fenster zur Strasse, ein Kalender, Haken mit Schürzen */
function vorderwand(b) {
  const z = K.z1, hv = [0, 1, z + 9];
  wand(b, [K.x1, z], [0.9, z], 0, H, hv); wand(b, [0.9, z], [-0.9, z], 0, 1.15, hv); wand(b, [0.9, z], [-0.9, z], 1.85, H, hv); wand(b, [-0.9, z], [K.x0, z], 0, H, hv); b.mit(A.lack).kasten(K.x0, H - 0.12, z - 0.03, K.x1, H, z, 0.008);
  b.mit(A.lack).rahmen(-0.9, 1.15, 0.9, 1.85, z - 0.05, 0.06, 0.05, 0.01); b.mit(A.scheibe).weg([[-0.9, 1.15, z + 0.03], [0.9, 1.15, z + 0.03], [0.9, 1.85, z + 0.03], [-0.9, 1.85, z + 0.03]], [0, 1, z + 9]); b.mit(A.lack).kasten(-0.025, 1.21, z - 0.04, 0.025, 1.79, z, 0.006);
  for (const x of [-1.9, -1.6]) { b.mit(A.messing).rohr([[x, 1.62, z], [x, 1.62, z - 0.06], [x, 1.66, z - 0.08]], 0.01, 5); b.mit(x < -1.7 ? A.weissTuch : A.blau).kasten(x - 0.12, 0.95, z - 0.1, x + 0.12, 1.62, z - 0.05, 0.02); }
  b.bei(1.7, 1.45, z - 0.012, () => { b.drehY(Math.PI); b.mit(A.papier).kasten(-0.2, -0.26, 0, 0.2, 0.26, 0.012, 0.004); b.mit(A.rot).kasten(-0.2, 0.12, 0.012, 0.2, 0.26, 0.016, 0); b.mit(A.tafel); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) b.kasten(-0.16 + j * 0.056, 0.03 - i * 0.07, 0.012, -0.13 + j * 0.056, 0.06 - i * 0.07, 0.014, 0); });
}

// ============================================================ der Wagen von aussen ============================================================
/** Die Aussenhaut der Wand mit Klappe und Tür, von y0 bis y1: Petrol mit einem hellen Gurt */
function haut(b, y0, y1) {
  const z = ZA, hz = [0, 1, z + 9], gurt = 1.02;
  const st = (a, c, u, v) => { for (const [p, q, s] of [[0, gurt, A.lack], [gurt, gurt + 0.14, A.vanilleGlatt], [gurt + 0.14, 9, A.lack]]) wand(b, [c, z], [a, z], Math.max(p, u, y0), Math.min(q, v, y1), hz, s); };
  st(K.x0 - WD, O[0], 0, H); st(O[0], O[1], 0, OY[0]); st(O[0], O[1], OY[1], H); st(O[1], T0, 0, H); st(T0, T1, TH, H); st(T1, K.x1 + WD, 0, H);
}
/** Unter der Klappe: Chromleiste, Räder, das Trittblech vor der Tür */
function fahrwerk(b) { const z = ZA; b.mit(A.chrom).kasten(K.x0 - WD, 0.3, z - 0.015, T0 - 0.07, 0.33, z, 0.004); for (const x of [-1.25, 0.35]) rad(b, x, z); b.mit(A.blech).kasten(T0, 0, z - 0.34, T1, 0.02, z, 0.006); }
/** Volant der Markise und die Lichter gleich über der Klappe: Das sieht man auch von innen */
function klappenschmuck(b) {
  const z = ZA;
  for (let i = 0, n = 12, w = (O[1] - O[0]) / n; i < n; i++) { const a = O[0] + i * w, c = a + w; b.mit(i % 2 ? A.weissTuch : A.rotTuch); tuch(b, [[a, OY[1], z - 0.03], [c, OY[1], z - 0.03], [c, OY[1] - 0.1, z - 0.03], [(a + c) / 2, OY[1] - 0.17, z - 0.03], [a, OY[1] - 0.1, z - 0.03]]); }
  lichterkette(b, [O[0] + 0.04, OY[1] - 0.2, z - 0.09], [O[1] - 0.04, OY[1] - 0.2, z - 0.09], 11, 0.02, 0.035, 1);
}
/** Die gestreifte Markise über der Klappe mit ihren zwei Stützen */
function markise(b) { const z = ZA; streifendach(b, O[0] - 0.3, O[1] + 0.3, 2.34, z, 2.02, z - 1.05); for (const x of O) b.mit(A.chrom).rohr([[x, 1.57, z - 0.02], [x, 2.02, z - 1.03]], 0.012, 5); }      // die Stützen stehen auf den Pfosten der Klappe, zwischen zwei Birnen
/** Birnen links und rechts der Klappe, die Tafel neben der Tür */
function hautSchmuck(b) {
  const z = ZA;
  for (const x of O) for (let i = 0; i < 5; i++) b.mit(A.birne).bei(x, OY[0] + 0.12 + i * 0.22, z - 0.042, () => b.kugel(0.034, 1, 0));      // Birnen auf den Pfosten der Klappe: Daneben hängt die Tafel
  b.bei((O[1] + T0 - 0.01) / 2, 1.5, z - 0.012, () => { b.drehY(Math.PI); b.mit(A.vanilleGlatt).kasten(-0.15, -0.26, 0, 0.15, 0.26, 0.025, 0.008); b.mit(A.tafel).kasten(-0.125, -0.235, 0.025, 0.125, 0.235, 0.03, 0); b.mit(A.kreide); b.bei(0, 0.11, 0.03, () => schrift(b, 'WURST', 0.062, 0.002, 0.06, false)); b.bei(0, 0, 0.03, () => schrift(b, 'POMMES', 0.052, 0.002, 0.06, false)); b.bei(0, -0.12, 0.03, () => schrift(b, 'SENF', 0.062, 0.002, 0.06, false)); });
}
/** Rad mit Radkasten, an der Aussenhaut bei z */
function rad(b, x, z) { b.bei(x, 0.3, z - 0.02, () => { b.drehX(-P2); b.mit(A.gummi).dose(0.3, 0.12, 14, 0.04); b.mit(A.vanilleGlatt).bei(0, 0.12, 0, () => b.dose(0.17, 0.012, 12, 0.004)); b.mit(A.chrom).bei(0, 0.13, 0, () => b.dreh([[0.08, 0], [0.06, 0.03], [0, 0.04]], 10)); }); b.mit(A.chrom).rohr(Array.from({ length: 9 }, (_, i) => [x + Math.cos(Math.PI * (i / 8)) * 0.36, 0.3 + Math.sin(Math.PI * (i / 8)) * 0.36, z - 0.025]), 0.02, 5, false); }
/** Deichsel mit Stützrad, links am Wagen */
function deichsel(b) { const x = K.x0 - WD, m = (ZA + ZV) / 2; b.mit(A.eisen).rohr([[x, 0.32, ZA + 0.3], [x - 1.0, 0.32, m], [x, 0.32, ZV - 0.3]], 0.03, 6); b.rohr([[x - 0.85, 0.34, m], [x - 0.85, 0.08, m]], 0.022, 6); b.bei(x - 0.85, 0.08, m - 0.03, () => { b.drehX(P2); b.mit(A.gummi).dose(0.08, 0.06, 10, 0.02); }); b.mit(A.chrom).bei(x - 1.0, 0.36, m, () => b.kugel(0.05, 1, 0)); }
/** Seitenwände und Vorderseite von aussen, das Schild auf dem Dach, der Kamin, Lichter an der Dachkante */
function wagenHuelle(b) {
  const x0 = K.x0 - WD, x1 = K.x1 + WD, p = dachprofil();
  for (const x of [x0, x1]) { const h = [x - Math.sign(x) * 9, 1, 0]; wand(b, [x, ZA], [x, ZV], 0, 1.02, h, A.lack); wand(b, [x, ZA], [x, ZV], 1.02, 1.16, h, A.vanilleGlatt); wand(b, [x, ZA], [x, ZV], 1.16, H, h, A.lack); b.mit(A.lack).weg(p.map(([z, y]) => [x, y, z]), h); }
  wand(b, [x0, ZV], [x1, ZV], 0, H, [0, 1, ZV - 9], A.lack);
  b.mit(A.chrom).kasten(x0 - 0.01, H - 0.02, ZA - 0.02, x1 + 0.01, H + 0.02, ZA, 0.006); lichterkette(b, [x0 + 0.1, H + 0.06, ZA - 0.03], [x1 - 0.1, H + 0.06, ZA - 0.03], 20, 0, 0.04);
  b.bei(-0.4, H + 0.3, ZA + 0.25, () => { b.drehY(Math.PI); b.mit(A.rot).kasten(-1.5, 0, -0.03, 1.5, 0.5, 0.03, 0.02); b.mit(A.vanilleGlatt); b.bei(0, 0.14, 0.03, () => schrift(b, 'ZUM HEISSEN ROST', 0.26, 0.012, 0.05)); for (const x of [-1.42, 1.42]) b.mit(A.eisen).kasten(x - 0.02, -0.3, -0.02, x + 0.02, 0.02, 0.02, 0.004); });
  b.bei(1.2, FIRST - 0.02, (ZA + ZV) / 2, () => { b.mit(A.blech).dose(0.14, 0.22, 12, 0.02); b.bei(0, 0.22, 0, () => b.dreh([[0.2, 0], [0.2, 0.03], [0, 0.09]], 12, { boden: true })); });
  // die Nische der Tür: Die Schwingtür sitzt ein Stück im Wagen
  for (const x of [T0, T1]) wand(b, [x, K.z0], [x, K.z0 + 0.36], 0, TH, [x + (x === T0 ? -9 : 9), 1, 0], A.lack); b.mit(A.lack).weg([[T0, TH, K.z0], [T1, TH, K.z0], [T1, TH, K.z0 + 0.36], [T0, TH, K.z0 + 0.36]], [T0, 99, 0]);
}
const dachprofil = () => [[ZA, H], [ZA + 0.3, H + 0.22], [(ZA + ZV) / 2, FIRST], [ZV - 0.3, H + 0.22], [ZV, H]];
function dachAussen(b) { const x0 = K.x0 - WD, x1 = K.x1 + WD, p = dachprofil(); for (let i = 0; i + 1 < p.length; i++) b.mit(A.vanilleGlatt).weg([[x0, p[i][1], p[i][0]], [x1, p[i][1], p[i][0]], [x1, p[i + 1][1], p[i + 1][0]], [x0, p[i + 1][1], p[i + 1][0]]], [0, 0, (ZA + ZV) / 2]); }

// ============================================================ der Festplatz ============================================================
export function saal(b) {
  platz(b);
  // Der Wagen steht vorne im Bild. Von oben schaut man über ihn hinweg: Da stehen nur die Wand bis zum Sims und die Theke. Alles darüber gibt es in der Ich-Sicht
  b.bei(0, 0, -DZ, () => {
    wBoden(b); klappenwand(b, 0, OY[0] - 0.03); sims(b); theke(b); haut(b, 0, OY[0]); fahrwerk(b);
    for (const [a, c] of [[K.x0 - WD, O[0] - 0.04], [O[1] + 0.04, T0 - 0.07], [T1 + 0.07, K.x1 + WD]]) b.mit(A.lack).kasten(a, OY[0] - 0.03, ZA, c, OY[0], K.z0, 0.006);      // Abschluss der halbhohen Wand, neben dem Sims (nicht darunter: Zwei Flächen auf gleicher Höhe flimmern)
    nurIch(b, 1, () => { klappenwand(b, OY[0], H); rahmen(b); seitenwaende(b); wLinks(b); wVorne(b); wRechts(b); vorderwand(b); haut(b, OY[0], H); klappenschmuck(b); markise(b); hautSchmuck(b); wagenHuelle(b); deichsel(b); });
    nurIch(b, 2, () => { decke(b); dachAussen(b); });
  });
}
/** Der Platz: Pflaster, Stehtische, Laternen, der Kübel, hinten die Bühne der Blasmusik und die Buden, ganz hinten der Abendhimmel */
/** Girlanden hinter dem Wagen, Ballons an den Fässern und Blumenkästen am Platzrand.
 * Die Gassen durch beide Tore und die Deichsel bleiben frei. */
function festschmuck(b) {
  const farben = [A.rot, A.gelb, A.lackHell, A.rosa, A.weissTuch], r = zufall(83);
  for (const [x, z] of [[-3.3, -5.6], [3.2, -5.4], [-4.6, 4.2], [4.6, 4.2]]) {
    const hinten = z > 0;
    b.bei(x, 0, z, () => {
      if (hinten) b.mit(A.holz).dose(0.045, 3.7, 6);
      for (let i = 0; i < 5; i++) {
        const a = 2.4 * i, u = 0.33 * Math.sin(a), v = 0.33 * Math.cos(a), y = 1.68 + i * 0.21 + (hinten ? 0.3 : 0);
        b.mit(A.vanilleAlt).rohr([[0, hinten ? 0.64 : 0.8, 0], [u, y, v]], 0.007, 3, false);
        b.mit(farben[(i + (x > 0 ? 2 : 0)) % 5]).bei(u, y, v, () =>
          b.dreh([[0.035, 0], [0.018, 0.05], [0.14, 0.18], [0.2, 0.33], [0.18, 0.46], [0.11, 0.54], [0, 0.57]], 10));
      }
    });
  }
  for (const s of [-1, 1]) {
    const p = [s * 4.6, 3.7, 4.2], q = [s * 7, 2.95, s < 0 ? 1 : -0.2];
    lichterkette(b, p, q, 10, 0.26, 0.055); wimpel(b, [p[0], 3.5, p[2]], [q[0], 2.76, q[2]], 11);
    for (const [x, z] of [[4.6, 4.2], [5.9, -2.25], [2.68, -4.38]]) b.bei(x * s, 0, z, () => {
      if (x === 5.9) b.drehY(P2);
      b.mit(A.lackDunkel).kasten(-0.71, 0, -0.22, 0.71, 0.42, 0.22, 0.025);
      for (const h of [0.07, 0.35]) b.mit(A.brett).kasten(-0.73, h, -0.24, 0.73, h + 0.07, 0.24, 0.008);
      for (let i = -3; i <= 3; i++) {
        const u = i * 0.2, v = r() * 0.18 - 0.09, y = 0.51 + r() * 0.14;
        b.mit(i & 1 ? gruen : laub).bei(u, y - 0.12, v, () => b.kugel(0.2, 0, 0.1));
        for (const d of [-1, 1]) b.mit({ ...farben[Math.floor(r() * 3.9) + (i % 2 ? 0 : 1)], art: 'matt', muster: M.bluete }).bei(u + d * 0.06, y, v + d * 0.08, () => b.kugel(0.085, 0, 0.1));
      }
    });
  }
  lichterkette(b, [-4.6, 3.7, 4.2], [4.6, 3.7, 4.2], 23, 0.32);
  // Konfetti liegt nur ganz flach auf dem Pflaster, ohne zusätzliche Schattenwerfer.
  for (let i = 0; i < 95; i++) {
    const x = r() * 11 - 5.5, z = r() * 5.4 - 3.95;
    b.mit(farben[i % 5]).bei(x, 0.002, z, () => {
      b.drehY(r() * Math.PI);
      b.weg([[-0.024, 0, -0.047], [0.024, 0, -0.047], [0.024, 0, 0.047], [-0.024, 0, 0.047]], [0, -1, 0]);
    });
  }
}
const gruen = stoff(0x398455, { muster: M.laub }), laub = stoff(0x76ae42, { muster: M.laub });

/** Die Buden haben ihre eigenen Waren und Gewinne. Alles kann mit dem Platz gebacken werden. */
function auslage(b, text) {
  const bunt = [A.rosa, A.lackHell, A.gelb, A.rot, A.blau];
  b.mit(A.brett).kasten(-1.33, 1, 0.24, 1.33, 1.09, 0.75, 0.01);
  if (text === 'ZUCKERWATTE') {
    for (let i = -3; i <= 3; i++) b.bei(i * 0.35, 1.09, 0.52, () => {
      b.drehZ(-i * 0.08); b.mit(A.papier).dose(0.022, 0.44, 6);
      b.mit(i % 2 ? A.rosa : A.eis).dreh([[0, 0.24], [0.13, 0.34], [0.17, 0.53], [0.12, 0.66], [0, 0.71]], 9);
    });
  } else if (text === 'SCHIESSEN') {
    for (const h of [1.1, 1.55]) {
      b.mit(A.holz).kasten(-1.4, h - 0.06, -0.74, 1.4, h, -0.51, 0);
      for (let i = -2; i <= 2; i++) b.bei(i * 0.53, h + 0.2, -0.61, () => {
        b.drehX(P2);
        for (let k = 0; k < 3; k++) b.mit(k === 1 ? A.weissTuch : A.rot).bei(0, k * 0.016, 0, () => b.dose(0.2 - k * 0.07, 0.016, 12));
      });
    }
  } else if (text === 'LOSE') {
    for (let i = -2; i <= 2; i++) b.bei(i * 0.53, 1.31, 0.47, () => {
      b.mit(bunt[i + 2]); b.kugel(0.23, 1, 0); b.bei(0, 0.3, 0, () => b.kugel(0.238, 1, 0));
      for (const s of [-1, 1]) {
        b.mit(bunt[i + 2]).bei(s * 0.17, 0.48, 0, () => b.kugel(0.09, 1, 0));
        b.mit(A.kohle).bei(s * 0.09, 0.33, 0.215, () => b.kugel(0.027, 0, 0));
      }
      b.mit(A.weissTuch).bei(0, 0.235, 0.212, () => b.kugel(0.089, 1, 0));
      b.mit(A.kohle).bei(0, 0.26, 0.292, () => b.kugel(0.032, 0, 0));
    });
  } else {
    for (let i = -3; i <= 3; i++) b.bei(i * 0.34, 1.09, 0.54, () => {
      b.mit(i % 2 ? A.rotTuch : A.weissTuch).dreh([[0.075, 0], [0.17, 0.27]], 6, { deckel: true });
      for (let j = -1; j <= 1; j++) b.mit(j ? A.holz : A.kupfer).bei(j * 0.084, j ? 0.27 : 0.35, 0, () => b.kugel(0.086, 0));
    });
    for (let i = -2; i <= 2; i++) b.bei(i * 0.5, 1.82, -0.25, () => {
      b.mit(A.brett).rohr([[0, 0, 0], [0, 0.6, 0]], 0.009, 4);
      for (const s of [-1, 1]) b.mit(A.holz).bei(s * 0.075, 0, 0, () => b.kugel(0.134, 1, 0));
      b.mit(A.holz).dreh([[0, -0.23], [0.205, 0]], 8); b.mit(A.papier).bei(0, -0.014, 0.161, () => { b.drehZ(Math.PI / 4); b.kasten(-0.05, -0.05, 0, 0.05, 0.05, 0.02, 0); });
    });
  }
}

/** Dachsilhouetten und ein paar warme Fenster hinter den beiden Toren und dem Wagen. */
function dorfsaum(b, fern, r) {
  const dach = fern(0x232043), warm = fern(0xffc47b), dunkel = fern(0x31274b);
  for (const [x, z, w, n] of [[-14, -2, P2, 7], [14, -2, -P2, 7], [0, 9, Math.PI, 8]]) {
    b.bei(x, 0, z, () => {
      b.drehY(w);
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * 3.36, y = 1.85 + r() * 1.55;
        const front = (s, p) => b.mit(s).weg(p, [0, 1, -10]);
        front(fern(i % 2 ? 0x4a3b60 : 0x38335b), [[u-1.7,0,0],[u+1.7,0,0],[u+1.7,y,0],[u-1.7,y,0]]);
        front(dach, [[u-1.75,y,0.02],[u+1.75,y,0.02],[u,y+1.23,0.02]]);
        for (let j = -1; j <= 1; j++) for (let h = y - 0.82; h > 0; h -= 1.04) {
          const a = u + j * 0.87;
          front(r() < 0.52 ? warm : dunkel, [[a-0.18,h,0.03],[a+0.18,h,0.03],[a+0.18,h+0.49,0.03],[a-0.18,h+0.49,0.03]]);
        }
        if (i % 2) b.mit(fern(0x12283b)).bei(u - 1.5, 0, 0.65, () => b.dreh([[0.86,0],[0.36,1.35],[0.67,1.35],[0,3.6]], 7));
      }
    });
  }
}

function platz(b) {
  // Pflaster: unter dem Wagen ausgespart. Weiter weg ein grobes Netz
  const wz0 = ZA - DZ, wz1 = ZV - DZ, wx0 = K.x0 - WD, wx1 = K.x1 + WD, vorn = wz1 + 2.3;
  boden(b, -9.5, -8.5, 9.5, wz0, A.pflaster); boden(b, -9.5, wz0, wx0, vorn, A.pflaster); boden(b, wx1, wz0, 9.5, vorn, A.pflaster); boden(b, wx0, wz1, wx1, vorn, A.pflaster);
  boden(b, -15, -22, 15, -8.2, A.pflasterFern, -0.004); boden(b, -15, -8.2, -9.2, 10, A.pflasterFern, -0.004); boden(b, 9.2, -8.2, 15, 10, A.pflasterFern, -0.004); boden(b, -9.2, vorn - 0.3, 9.2, 10, A.pflasterFern, -0.004);
  festschmuck(b);
  for (const id of PL.TISCHE) stehtisch(b, S[id]);
  b.bei(S.kuebel.x, 0, S.kuebel.z, () => { b.mit(A.rot).dreh([[0.2, 0], [0.22, 0.03], [0.22, 0.6], [0.2, 0.62], [0.19, 0.6], [0.19, 0.06], [0, 0.06]], 14, { boden: true }); b.mit(A.chrom).dreh([[0.222, 0.2], [0.226, 0.22], [0.222, 0.24]], 14); b.dreh([[0.222, 0.42], [0.226, 0.44], [0.222, 0.46]], 14); });
  const L = [[-4.6, -2.9], [4.55, -2.75]]; for (const [x, z] of L) laterne(b, x, z);
  // Wimpel und Lichter über dem Platz, von den Laternen zu den Buden und zur Bühne
  wimpel(b, [L[0][0], 3.25, L[0][1]], [L[1][0], 3.25, L[1][1]], 22, 0.5); lichterkette(b, [L[0][0], 3.3, L[0][1]], [-1.9, 3.0, -4.3], 8, 0.25); lichterkette(b, [L[1][0], 3.3, L[1][1]], [1.9, 3.0, -4.3], 8, 0.25);
  wimpel(b, [L[0][0], 3.25, L[0][1]], [-7.4, 3.0, -6.2], 9, 0.3); wimpel(b, [L[1][0], 3.25, L[1][1]], [7.6, 3.0, -6.0], 9, 0.3); lichterkette(b, [L[0][0], 3.3, L[0][1]], [-7.0, 2.95, 0.3], 9, 0.3); lichterkette(b, [L[1][0], 3.3, L[1][1]], [7.0, 2.95, -1.0], 8, 0.3);
  buehnenhaus(b); bude(b, -5.9, -6.6, 0.25, 'LOSE', A.lack); bude(b, 6.1, -6.4, -0.22, 'MAGENBROT', A.rot); bude(b, -10.2, -3.6, 1.1, 'SCHIESSEN', A.rot); bude(b, 10.4, -3.9, -1.1, 'ZUCKERWATTE', A.lack);
  zelt(b, -3.5, -10.6, 2.1); zelt(b, -10.5, -11.5, 2.6); zelt(b, 10.5, -10.5, 2.3); riesenradFuss(b);
  tor(b, -7.0, 1.0, P2, 'CHILBI'); tor(b, 7.0, -0.2, -P2, 'BAHNEN');
  for (const [x, z] of [[-3.3, -5.6], [3.2, -5.4], [-8.2, -1.6], [8.3, -2.0]]) b.bei(x, 0, z, () => { b.mit(A.holz).dreh([[0.24, 0], [0.3, 0.3], [0.3, 0.5], [0.24, 0.8], [0, 0.8]], 12, { boden: true }); b.mit(A.eisen); for (const y of [0.12, 0.66]) b.dreh([[0.262 + (y < 0.4 ? 0.02 : 0.0), y], [0.266 + (y < 0.4 ? 0.02 : 0.0), y + 0.03]], 12); });      // Fässer
  himmel(b);
}
/** Stehtisch mit rot-weissem Tuch und einer Laterne */
function stehtisch(b, s) {
  b.bei(s.x, 0, s.z, () => {
    const R = 0.37, y = s.h - 0.001, K = 0.105, p = (w, r, h) => [Math.cos(w) * r, h, -Math.sin(w) * r];
    b.mit(A.chrom).dreh([[0.27, 0], [0.27, 0.015], [0.06, 0.04], [0.035, 0.06], [0.035, s.h - 0.03]], 14, { boden: true }); b.mit(A.stahlDunkel).bei(0, s.h - 0.03, 0, () => b.dose(R - 0.01, 0.026, 20, 0.004));
    // kariertes Tuch: Karos auf der Platte (am Rand rund beschnitten), ringsum hängt es in Zacken herunter
    for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { const e = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => { const x = u * K, z = v * K, l = Math.hypot(x, z); return l > R ? [(x / l) * R, y, (z / l) * R] : [x, y, z]; }); if (Math.hypot((i + 0.5) * K, (j + 0.5) * K) > R + K * 0.4) continue; b.mit((i + j) & 1 ? A.rotTuch : A.weissTuch).weg(e, [0, -9, 0]); }
    for (let i = 0, n = 20; i < n; i++) { const a = (i / n) * 6.2832, c = ((i + 1) / n) * 6.2832, m = (a + c) / 2; b.mit(i % 2 ? A.rotTuch : A.weissTuch); b.weg([p(a, R, y), p(c, R, y), p(c, R + 0.02, y - 0.13), p(m, R + 0.03, y - 0.2), p(a, R + 0.02, y - 0.13)], [0, y - 0.1, 0]); }
    b.bei(0.26, s.h, 0.19, () => { b.mit(A.messing).dose(0.045, 0.014, 8, 0.004); for (const [x, z] of [[-0.03, -0.03], [0.03, -0.03], [0.03, 0.03], [-0.03, 0.03]]) b.kasten(x - 0.004, 0.014, z - 0.004, x + 0.004, 0.1, z + 0.004, 0); b.mit(A.birne).kasten(-0.024, 0.02, -0.024, 0.024, 0.09, 0.024, 0.008); b.mit(A.messing).dreh([[0.048, 0.1], [0.02, 0.125], [0, 0.13]], 8); });
  });
}
/** Laterne: goldener Mast mit einer Kugellampe */
function laterne(b, x, z) { b.bei(x, 0, z, () => { b.mit(A.messing).dreh([[0.14, 0], [0.14, 0.06], [0.06, 0.12], [0.045, 0.3], [0.035, 3.2], [0.06, 3.26], [0.06, 3.3]], 10, { boden: true }); b.mit(A.kugel).bei(0, 3.46, 0, () => b.kugel(0.17, 1, 0)); b.mit(A.messing).bei(0, 3.62, 0, () => b.dreh([[0.05, 0], [0, 0.08]], 8)); }); }
/** Die Bühne der Blasmusik: Podest, Rückwand, gestreiftes Dach. Die Musikanten stellt das Spiel hin (sie bewegen sich) */
function buehnenhaus(b) {
  const B = PL.BUEHNE, x0 = B.x - 1.9, x1 = B.x + 1.9, z0 = B.z - 0.8, z1 = B.z + 0.8, h = B.h;
  b.mit(A.holz).kasten(x0, 0, z0, x1, h, z1, 0.012); b.mit(A.rotDunkel).kasten(x0, 0.02, z1, x1, h - 0.04, z1 + 0.012, 0); b.mit(A.gold); b.bei(B.x, 0.1, z1 + 0.012, () => schrift(b, 'MUSIK EINTRACHT', 0.16, 0.004, 0.06, false));
  for (const x of [x0 + 0.06, x1 - 0.06]) for (const z of [z0 + 0.06, z1 - 0.06]) b.mit(A.vanilleGlatt).kasten(x - 0.05, h, z - 0.05, x + 0.05, 2.75, z + 0.05, 0.012);
  // Dunkler Samt statt heller Streifen direkt hinter den Gesichtern.
  for (let i = 0; i < 24; i++) {
    const falte = (j) => [x0 + j * 3.8 / 24, z0 + 0.06 + (j % 2) * 0.08];
    wand(b, falte(i), falte(i + 1), h, 3.12, [0, 1, z0 - 9], stoff(i % 2 ? 0x194654 : 0x20606a));
  }
  for (const x of [x0 + 0.075, x1 - 0.075]) {
    b.bei(x, 0, z1 - 0.07, () => {
      b.mit(A.rotDunkel).dreh([[0.145,h],[0.08,1.29],[0.125,2.18],[0.17,2.72]], 10);
      b.mit(A.gelb).dreh([[0.103,1.24],[0.103,1.34]], 10);
      for (let j = 0; j < 6; j++) b.mit(A.birne).bei(0, 0.57 + j * 0.36, 0.118, () => b.kugel(0.052, 1, 0));
    });
  }
  for (let i = -4; i <= 4; i++) b.bei(i * 0.39, 2.43 - 0.14 * Math.cos(i * 0.81), z0 + 0.17, () => {
    for (let j = 0; j < 5; j++) b.in(() => {
      b.drehZ(j * Math.PI * 0.4); b.mit(A.birne).weg([[-0.04,0,0],[0.04,0,0],[0,0.117,0]], [0,0,-1]);
    });
  });
  streifendach(b, x0 - 0.15, x1 + 0.15, 3.25, z0 - 0.05, 2.78, z1 + 0.25, 0.38, 0.2); lichterkette(b, [x0, 2.66, z1 + 0.2], [x1, 2.66, z1 + 0.2], 12, 0.06);
  for (const x of [-0.8, 0.8]) b.bei(B.x + x, h, z1 - 0.13, () => { b.mit(A.eisen).rohr([[0, 0, 0], [0, 0.45, 0]], 0.012, 5); b.dreh([[0.1, 0], [0.012, 0.03]], 6); b.in(() => { b.schieb(0, 0.46, 0); b.drehX(-0.5); b.mit(A.eisen).kasten(-0.14, 0, -0.008, 0.14, 0.2, 0, 0.003); b.mit(A.papier).kasten(-0.12, 0.02, 0, 0.12, 0.18, 0.004, 0); }); });      // Notenständer
}
/** Marktbude mit gestreiftem Dach, um w gedreht */
function bude(b, x, z, w, text, s) {
  b.bei(x, 0, z, () => {
    b.drehY(w); b.mit(s).kasten(-1.5, 0, -0.9, 1.5, 0.95, 0.9, 0.02); b.mit(A.vanilleGlatt).kasten(-1.56, 0.95, -0.96, 1.56, 1.0, 0.96, 0.01); for (const [a, c] of [[-1.45, -0.85], [1.45, -0.85], [-1.45, 0.85], [1.45, 0.85]]) b.mit(A.vanilleGlatt).kasten(a - 0.04, 1.0, c - 0.04, a + 0.04, 2.3, c + 0.04, 0.008);
    wand(b, [-1.5, -0.86], [1.5, -0.86], 1.0, 2.3, [0, 1, -9], stoff(0xffac67, { leucht: 0.65 })); streifendach(b, -1.7, 1.7, 2.95, -0.2, 2.3, 1.15, 0.34, 0.18); streifendach(b, -1.7, 1.7, 2.95, -0.2, 2.3, -1.05, 0.34, 0);
    b.mit(A.gold); b.bei(0, 0.42, 0.902, () => schrift(b, text, text.length > 9 ? 0.2 : 0.26, 0.004, 0.06, false)); lichterkette(b, [-1.55, 2.2, 1.0], [1.55, 2.2, 1.0], 9, 0.08);
    auslage(b, text);
  });
}
/** Tor am Rand des Platzes: zwei gestreifte Pfosten, darüber ein Schild mit Lichtern. Die Gäste kommen hindurch */
function tor(b, x, z, w, text) {
  b.bei(x, 0, z, () => {
    b.drehY(w);
    for (const a of [-0.95, 0.95]) { for (let i = 0; i < 9; i++) b.mit(i % 2 ? A.weissTuch : A.rot).bei(a, i * 0.3, 0, () => b.dreh([[0.07, 0], [0.07, 0.3]], 8)); b.mit(A.gold).bei(a, 2.78, 0, () => b.kugel(0.1, 1, 0)); }
    b.mit(A.lack).kasten(-1.15, 2.2, -0.04, 1.15, 2.7, 0.04, 0.02); b.mit(A.gold); b.bei(0, 2.32, 0.04, () => schrift(b, text, 0.27, 0.008, 0.06)); lichterkette(b, [-1.1, 2.78, 0], [1.1, 2.78, 0], 9, 0, 0.04);
  });
}
/** Rundes Zelt in der Ferne */
function zelt(b, x, z, r) { b.bei(x, 0, z, () => { const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, c = ((i + 1) / n) * 6.2832, p = (w, q, y) => [Math.cos(w) * q, y, Math.sin(w) * q]; b.mit(i % 2 ? A.weissTuch : A.rotTuch); b.flaeche([p(c, r, 0), p(a, r, 0), p(a, r, 2.2), p(c, r, 2.2)]); b.flaeche([p(c, r * 1.08, 2.2), p(a, r * 1.08, 2.2), [0, 2.2 + r * 0.75, 0]]); } b.mit(A.gold).bei(0, 2.2 + r * 0.75, 0, () => b.kugel(0.12, 1, 0)); }); }
/** Der Fuss des Riesenrads: zwei Böcke auf einem Podest. Das Rad selbst dreht sich im Spiel (RIESENRAD im Plan sagt, wo) */
function riesenradFuss(b) { const R = PL.RIESENRAD; for (const d of [-0.6, 0.6]) b.mit(A.vanilleAlt).rohr([[R.x - 2.8, 0, R.z + d], [R.x, R.y, R.z + d], [R.x + 2.8, 0, R.z + d]], 0.11, 6, false); b.mit(A.rotDunkel).kasten(R.x - 3.4, 0, R.z - 1.1, R.x + 3.4, 0.45, R.z + 1.1, 0.03); }
/** Blaue Stunde: ringsum der Himmel, am Horizont noch hell, darüber dunkel wie der Hintergrund des Spiels. Davor Berge, Wald und die Lichter des Dorfs.
 *  Alles in fester Farbe: Das Licht des Platzes rechnet der Bäcker, als stünde er im Freien */
function himmel(b) {
  const mix = (c, d, t) => [0, 8, 16].reduce((x, s) => x | (Math.round(((c >> s) & 255) + (((d >> s) & 255) - ((c >> s) & 255)) * t) << s), 0), fern = (f) => stoff(f, { fest: true, grob: true });
  const STUFEN = [[-1.5, 0xc27c84], [0.6, 0xa86a86], [2.2, 0x6f5a90], [4.2, 0x3d4680], [7, 0x263260], [10.5, 0x1a2242], [14, PL.LICHT.grund]], farbe = (y) => { let i = 0; while (i + 2 < STUFEN.length && y > STUFEN[i + 1][0]) i++; const [a, c] = [STUFEN[i], STUFEN[i + 1]]; return mix(a[1], c[1], Math.max(0, Math.min(1, (y - a[0]) / (c[0] - a[0])))); };
  const X = 15, Z0 = -22, Z1 = 10, ring = [[[-X, Z0], [X, Z0], [0, Z0 - 30]], [[-X, Z1], [-X, Z0], [-X * 3, 0]], [[X, Z0], [X, Z1], [X * 3, 0]], [[X, Z1], [-X, Z1], [0, Z1 + 30]]];
  dorfsaum(b, fern, zufall(91));
  for (let i = 0, n = 96; i < n; i++) { const y0 = -1.5 + (15.5 * i) / n, y1 = -1.5 + (15.5 * (i + 1)) / n, s = fern(farbe((y0 + y1) / 2)); for (const [p, q, h] of ring) b.mit(s).weg([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], [h[0], 1, h[1]]); }
  const r = zufall(9), berg = fern(0x1b2140), bergFern = fern(0x3a3768), wald = stoff(0x101a2a, { fest: true, grob: true, muster: M.baum }), stern = fern(0xfff0c4), dorf = fern(0xffc96e);
  for (const [s, z, hoch] of [[bergFern, Z0 + 0.2, 6.5], [berg, Z0 + 0.5, 4]]) { let x = -X - 2; while (x < X) { const breit = 5 + r() * 6, h = hoch * (0.55 + r() * 0.45); b.mit(s).weg([[x - 1, -1.5, z], [x + breit + 1, -1.5, z], [x + breit * (0.35 + r() * 0.3), h, z]], [0, 1, z - 30]); x += breit * 0.6; } }
  for (let i = 0; i < 24; i++) { const a = -X + 0.6 + i * 1.25 + r() * 0.5, t = 1.3 + r() * 1.7; b.mit(wald).bei(a, 0, Z0 + 1.2 + r(), () => b.dreh([[0.9, 0], [0.5, t * 0.5], [0, t]], 6)); }
  for (let i = 0; i < 36; i++) b.mit(stern).bei(-X + r() * 2 * X, 7 + r() * 6.5, Z0 + 0.15, () => b.kugel(0.03 + r() * 0.03, 0, 0));
  for (let i = 0; i < 12; i++) { const a = -X + 1 + i * 2.4 + r(); b.mit(dorf).kasten(a, 0.3, Z0 + 0.9, a + 0.3 + r() * 0.5, 0.5 + r() * 0.4, Z0 + 1.0, 0); }
}
