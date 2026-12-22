// Ort 1, «Letzte Ausfahrt»: Küche und Gästebereich der Raststätte. Vorlagen: docs/bilder/orte/01-Letzte-Ausfahrt/.
// Beide Räume teilen sich eine Wand mit Durchreiche und Schwingtür: In kueche(b) steht darum dahinter ein Stück Gästebereich, in saal(b) ein Stück Küche.
// DX: so weit liegt der Gästebereich rechts von der Küche (Pass und Luke sind derselbe Fleck auf der Theke).
// Die Theke gehört beiden: Für die Küche steht die Wand hinter ihr, für die Gäste auch. Darum zeichnet jeder Raum vom anderen nur, was hinter seiner
// eigenen Wand liegt (sonst stünden im Gästebereich zwei gelbe Rahmen und ein Wandbrett in der Luft, und in der Küche ragte die Fensterbank herein).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { AUSFAHRT } from '../src/gemeinsam/orte/ausfahrt.js';
import { F } from './farben.js';
import { aussen, innenwaende, kiste, gemuese, tellerstapel, topf, nurIch, schienentablett as tablett } from './teile.js';
import { schrift } from './schrift.js';

const PL = AUSFAHRT.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DX = S.pass1.x - S.luke1.x, P2 = Math.PI / 2;
const H = 2.82, RAND = 0.3;                  // zwölf Kachelreihen hoch, darüber das Holz
const VK = K.z1 + 1.1;                       // so weit nach vorne reicht die Küche fürs Auge
const O = PL.SCHIENE.durch.z, OY = PL.SCHIENE.durch.y;      // die Öffnung der Durchreiche: von z bis z, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const T0 = K.tuerZ - K.tuerBreite / 2, T1 = K.tuerZ + K.tuerBreite / 2, TH = 2.05, ENDE = PL.THEKE_ENDE;      // die Schwingtür in derselben Wand: von z bis z, so hoch; davor endet die Theke
const A = {
  kachel: stoff(0xf1e2c4, { art: 'glanz', muster: M.kacheln }), streifen: stoff(0xe2702a, { art: 'glanz', muster: M.kacheln }), boden: stoff(0x8b7b6c, { art: 'glanz', muster: M.kacheln }),
  stahl: stoff(0xb6b0a8, { art: 'metall', rau: 0.5 }), blech: stoff(0x9d968e, { art: 'metall', rau: 0.7 }), stahlDunkel: stoff(0x6c6661, { art: 'metall', rau: 0.6 }), eisen: stoff(0x37302e, { art: 'metall', rau: 0.6 }),
  gelb: stoff(0xeba329, { art: 'glanz' }), gelbHell: stoff(0xf6c64f, { art: 'glanz' }), rot: stoff(0xb53622, { art: 'glanz' }), rotDunkel: stoff(0x8e2a1c), rotHell: stoff(0xcf4a2e, { art: 'glanz' }),
  petrol: stoff(0x365456), petrolHell: stoff(0x4a7172), creme: stoff(0xeed7ab, { art: 'glanz' }), cremeAlt: stoff(0xe3cd9c, { art: 'glanz' }), rost: stoff(0x9a6a45),
  karton: stoff(0xbd8d58), kartonDunkel: stoff(0x9c7242), holz: stoff(0x7a4a2a, { muster: M.holzX }), holzZ: stoff(0x7a4a2a, { muster: M.holzZ }), blatt: stoff(0xd8a05c, { muster: M.stirnholz }),
  roehre: stoff(0xfff2d2, { leucht: 3.6 }), gummi: stoff(0x2a2624), weiss: stoff(0xf4efe6, { art: 'glanz' }), schwarz: stoff(0x1f1c1c), tuchRot: stoff(0xc23a2c), tuchWeiss: stoff(0xf6efe2),
  himmel: stoff(0xa8bccb, { leucht: 1.25, muster: M.himmel }), dunst: stoff(0x8fa3ae, { leucht: 0.8 }), asphalt: stoff(0x50545a, { art: 'glanz' }), wald: stoff(0x35564a, { leucht: 0.3, muster: M.baum }), nass: stoff(0x6f7d88, { art: 'glanz', leucht: 0.12 }),
  gruen: stoff(0x4f9a3b), gruenDunkel: stoff(0x386f33), plane: stoff(0x9c3a2a, { leucht: 0.22 }), fahrer: stoff(0xe9e6df, { leucht: 0.25 }), reifen: stoff(0x232326), scheibe: stoff(0x5d7482, { art: 'glanz', leucht: 0.15 }),
  flur: stoff(0xc9a877, { leucht: 0.45 }), ocker: stoff(0xd9b35c), salat: stoff(0xe8cf7a), papier: stoff(0xf3ecd9),
};

// ---------- Bauteile ----------
/** Gekachelte Wand über der Strecke a–c am Boden ([x, z]), von y0 bis y1. Die orange Reihe läuft auf 1,41 m. hinter: ein Punkt hinter der Wand */
function kacheln(b, a, c, y0, y1, hinter) {      // reicht eine Wand bis unters Holz (H), geht die oberste Reihe 4 cm dahinter hinauf: sonst blieb unter dem Holz eine helle Fuge
  for (const [u, v, s] of [[0, 1.41, A.kachel], [1.41, 1.645, A.streifen], [1.645, 9, A.kachel]]) { const p = Math.max(u, y0), q = Math.min(v, y1) + (v > 9 - 1e-6 && y1 >= H - 1e-6 ? 0.04 : 0); if (q - p > 0.002) b.mit(s).weg([[a[0], p, a[1]], [c[0], p, c[1]], [c[0], q, c[1]], [a[0], q, a[1]]], hinter); }
}
const bodenflaeche = (b, x0, z0, x1, z1, s = A.boden, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Leuchtstoffröhre in ihrem Blechkasten, entlang x, hängt bei y = 0 */
function roehre(b, lang = 1.5) { b.mit(A.blech).kasten(-lang / 2 - 0.05, -0.05, -0.09, lang / 2 + 0.05, 0, 0.09, 0.012); b.mit(A.roehre).kasten(-lang / 2, -0.085, -0.045, lang / 2, -0.05, 0.045, 0.012); }
/** Kariertes Tuch, hängt von y = 0 nach unten, schaut nach +z */
function karotuch(b, breit = 0.2, hoch = 0.34) { const n = 4, m = 7, w = breit / n, h = hoch / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit((i + j) & 1 ? A.tuchRot : A.tuchWeiss).flaeche([[i * w - breit / 2, -(j + 1) * h, 0.004 + (j === m - 1 ? 0.01 : 0)], [(i + 1) * w - breit / 2, -(j + 1) * h, 0.004 + (j === m - 1 ? 0.01 : 0)], [(i + 1) * w - breit / 2, -j * h, 0.004], [i * w - breit / 2, -j * h, 0.004]]); }
/** Gastronormbehälter aus Blech, steht auf y = 0, innen hohl */
function wanne(b, breit, tief, hoch, s = A.stahl) { const x = breit / 2, z = tief / 2, d = 0.012; b.mit(s); b.kasten(-x, 0, -z, x, d, z, 0); b.kasten(-x, 0, -z, -x + d, hoch, z, 0.004); b.kasten(x - d, 0, -z, x, hoch, z, 0.004); b.kasten(-x, 0, -z, x, hoch, -z + d, 0.004); b.kasten(-x, 0, z - d, x, hoch, z, 0.004); b.kasten(-x - 0.012, hoch - 0.008, -z - 0.012, x + 0.012, hoch, -z + d, 0.003); b.kasten(-x - 0.012, hoch - 0.008, z - d, x + 0.012, hoch, z + 0.012, 0.003); }
/** Roter Schalenstuhl auf Stahlbeinen, schaut nach +z */
function stuhl(b) {
  b.mit(A.stahl); for (const x of [-0.17, 0.17]) { b.rohr([[x * 1.15, 0, 0.19], [x, 0.4, 0.14]], 0.014, 5); b.rohr([[x * 1.15, 0, -0.21], [x, 0.4, -0.16], [x, 0.76, -0.215]], 0.014, 5); }
  b.mit(A.rot).kasten(-0.2, 0.4, -0.18, 0.2, 0.44, 0.19, 0.03); b.mit(A.rotHell).kasten(-0.18, 0.435, -0.16, 0.18, 0.452, 0.17, 0.02);
  b.mit(A.rot).in(() => { b.schieb(0, 0.43, -0.165); b.drehX(-0.08); b.prisma([[-0.19, 0], [0.19, 0], [0.2, 0.3], [0.15, 0.42], [-0.15, 0.42], [-0.2, 0.3]], -0.032, 0, 0.016); });      // Lehne sitzt hinten auf der Sitzschale, nur leicht nach hinten geneigt (Moritz: Sie stand zu weit hinten und schwebte)
}
/** Gelber Tisch für zwei, von x0 bis x1; die Plätze sind bei den Stationen ids */
function tisch(b, x0, x1, z0, z1, ids) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  b.mit(A.stahl); b.bei(mx, 0, mz, () => { b.dreh([[0.26, 0], [0.26, 0.02], [0.05, 0.05], [0.04, TISCH - 0.04]], 12, { boden: true }); });
  b.mit(A.blech).kasten(x0 + 0.03, TISCH - 0.045, z0 + 0.03, x1 - 0.03, TISCH - 0.02, z1 - 0.03, 0.008); b.mit(A.gelb).kasten(x0, TISCH - 0.03, z0, x1, TISCH, z1, 0.02);
  b.bei(mx, TISCH, mz + 0.16, () => { b.mit(A.weiss).dreh([[0.026, 0], [0.03, 0.01], [0.024, 0.07]], 8, { boden: true }); b.mit(A.stahl).dreh([[0.024, 0.07], [0.02, 0.09], [0, 0.095]], 8); });      // Salzstreuer
  b.bei(mx + 0.09, TISCH, mz + 0.2, () => { b.mit(A.rot).dreh([[0.045, 0], [0.05, 0.022], [0.04, 0.022], [0.036, 0.008], [0, 0.008]], 10, { boden: true }); });       // Aschenbecher
  for (const id of ids) b.bei(S[id].x, 0, S[id].z - STUHL + 0.06, () => stuhl(b));
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  aussen(b, K, H + RAND, VK);
  kuecheInnen(b); kWaende(b); durchreicheK(b);
  b.bei(DX, 0, 0, () => { gastTeil(b, K.x1 - DX + 0.01); gastHuelle(b); });
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand);
}
/** Was auch der Gästebereich durch die Durchreiche von der Küche sieht */
function kuecheInnen(b, rechts = K.x1) {
  bodenflaeche(b, K.x0, K.z0, rechts, VK);
  herdzeile(b); kLinks(b); insel(b);
  for (const x of [-2.0, 1.2]) b.bei(x, H - 0.02, K.z0 + 0.5, () => roehre(b, 1.7));
  b.bei(-0.2, H - 0.02, 1.4, () => roehre(b, 1.7));
}
function kWaende(b) {
  const x = K.x1, hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [x + 9, 1, 0];
  kacheln(b, [K.x0, K.z0], [x, K.z0], 0, H, hz);
  kacheln(b, [K.x0, VK], [K.x0, K.z0], 0, H, hl);
  // rechts: die Öffnung der Durchreiche, dann die Schwingtür
  kacheln(b, [x, K.z0], [x, O[0]], 0, H, hr); kacheln(b, [x, O[0]], [x, O[1]], 0, OY[0], hr); kacheln(b, [x, O[0]], [x, O[1]], OY[1], H, hr); kacheln(b, [x, O[1]], [x, T0], 0, H, hr); kacheln(b, [x, T0], [x, T1], TH, H, hr); kacheln(b, [x, T1], [x, VK], 0, H, hr);
  // Holz oben
  b.mit(A.holz).kasten(K.x0, H, K.z0, K.x1, H + RAND, K.z0 + 0.07, 0.02); for (const [a, c] of [[K.x0, K.x0 + 0.07], [K.x1 - 0.07, K.x1]]) b.mit(A.holzZ).kasten(a, H, K.z0, c, H + RAND, VK, 0.02);
  tuerrahmen(b, x);
  // Tuch am Haken über dem Feuerlöscher
  b.bei(2.32, 1.62, K.z0, () => { b.mit(A.stahl).rohr([[0, 0.02, 0], [0, 0.02, 0.05], [0, 0.05, 0.06]], 0.008, 5); b.bei(0, 0.02, 0.02, () => karotuch(b, 0.2, 0.42)); });
}
/** Der gelbe Rahmen der Schwingtür, in der Wand bei x */
function tuerrahmen(b, x) { b.mit(A.gelb).kasten(x - 0.06, 0, T0 - 0.1, x + 0.06, TH + 0.02, T0, 0.015); b.kasten(x - 0.06, 0, T1, x + 0.06, TH + 0.02, T1 + 0.1, 0.015); b.kasten(x - 0.06, TH, T0 - 0.1, x + 0.06, TH + 0.12, T1 + 0.1, 0.018); }
function herdzeile(b) {
  const z0 = K.z0, zv = -2.05, x0 = -2.45, x1 = 1.75;
  b.mit(A.stahlDunkel).kasten(x0 + 0.04, 0, z0, x1 - 0.04, 0.1, zv - 0.06, 0); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.7, zv, 0.008);
  b.mit(A.stahl).kasten(x0 - 0.02, 0.7, z0, -0.78, THEKE, zv + 0.03, 0.01); b.kasten(0.98, 0.7, z0, x1 + 0.02, THEKE, zv + 0.03, 0.01); b.mit(A.stahlDunkel).kasten(-0.78, 0.7, z0, 0.98, 0.775, zv + 0.03, 0.01);
  b.mit(A.stahl).kasten(x0 - 0.02, THEKE, z0, x1 + 0.02, THEKE + 0.1, z0 + 0.025, 0.006);      // Aufkantung an der Wand
  for (const [a, c] of [[-2.4, -1.63], [-1.57, -0.82], [-0.74, 0.08], [0.14, 0.94], [1.02, 1.7]]) { b.mit(A.blech).kasten(a, 0.15, zv, c, 0.55, zv + 0.012, 0.006); b.mit(A.stahlDunkel).kasten(a + 0.1, 0.49, zv + 0.012, c - 0.1, 0.512, zv + 0.045, 0.008); }
  for (const x of [-2.15, -1.9, -1.4, -1.15, -0.52, -0.3, -0.08, 0.33, 0.55, 0.77]) b.bei(x, 0.63, zv, () => { b.drehX(P2); b.mit(A.rot).dose(0.03, 0.035, 10, 0.006); });
  for (const id of ['pfanne1', 'pfanne2']) b.bei(S[id].x, 0.775, S[id].z, () => { b.mit(A.eisen).dreh([[0.21, 0], [0.21, 0.016], [0.18, 0.016], [0.18, 0]], 16); b.dreh([[0.07, 0], [0.07, 0.01], [0, 0.01]], 10); for (let i = 0; i < 4; i++) b.in(() => { b.drehY(i * P2 + 0.5); b.kasten(0.06, 0.002, -0.012, 0.22, 0.02, 0.012, 0.003); }); });
  // Abzug: Blechhaube über Fritteusen und Herd, mit Filtern unten und dem Rohr zur Decke
  const hx0 = -2.4, hx1 = 1.0, hy = 1.9, ht = -1.92;
  b.mit(A.stahl).kasten(hx0, hy, z0, hx1, hy + 0.2, ht, 0.012, '-y'); b.mit(A.blech).kasten(hx0 + 0.35, hy + 0.2, z0, hx1 - 0.35, hy + 0.46, ht - 0.28, 0.02); b.kasten(-1.0, hy + 0.46, z0, -0.4, H + RAND, z0 + 0.5, 0.012);
  b.mit(A.stahlDunkel).weg([[hx0, hy + 0.12, z0], [hx1, hy + 0.12, z0], [hx1, hy + 0.12, ht], [hx0, hy + 0.12, ht]], [0, 99, 0]); innenwaende(b, hx0 + 0.012, hy + 0.01, z0 + 0.004, hx1 - 0.012, hy + 0.13, ht - 0.012);
  for (let i = 0; i < 6; i++) { const a = hx0 + 0.08 + i * 0.55; b.mit(i % 2 ? A.blech : A.stahl).kasten(a, hy + 0.02, z0 + 0.12, a + 0.5, hy + 0.05, ht - 0.1, 0.006); }
  b.mit(stoff(0xffe2a0, { leucht: 2.2 })).kasten(-0.5, hy + 0.06, z0 + 0.03, 0.3, hy + 0.1, z0 + 0.09, 0.008);
  // Kellen an der Stange, links vom Abzug
  b.bei(-3.0, 1.26, z0, () => {
    b.mit(A.stahl).kasten(-0.42, 0, 0.03, 0.42, 0.025, 0.045, 0.004); for (const x of [-0.38, 0.38]) b.kasten(x - 0.012, -0.005, 0, x + 0.012, 0.03, 0.04, 0.004);
    [[-0.24, 0], [0, 1], [0.24, 2]].forEach(([x, art]) => b.bei(x, 0, 0.05, () => { b.mit(A.stahl).rohr([[0, 0.012, 0], [0, -0.3, 0]], 0.008, 5); b.bei(0, -0.36, 0, () => { if (art === 0) { b.mass(1, 1, 0.5); b.kugel(0.065, 1, 0); } else if (art === 1) b.kasten(-0.045, -0.07, -0.004, 0.045, 0.07, 0.004, 0.003); else { b.drehX(P2); b.dreh([[0.07, 0], [0.07, 0.008], [0, 0.008]], 10, { boden: true }); } }); }));
  });
}
function kLinks(b) {
  const x0 = K.x0 + 0.02, x1 = -2.76;
  // Kühlschrank (Schnitzel): ein altes, cremefarbenes Ungetüm mit Gefrierfach
  b.mit(A.stahlDunkel).kasten(x0 + 0.06, 0, 1.14, x1 - 0.06, 0.06, 1.96, 0); b.mit(A.cremeAlt).kasten(x0, 0.06, 1.09, x1, 1.72, 2.01, 0.05);
  b.mit(A.rost).kasten(x1 - 0.004, 1.2, 1.1, x1 + 0.004, 1.214, 2.0, 0); for (const [y0, y1] of [[1.3, 1.6], [0.72, 1.1]]) b.mit(A.stahl).rohr([[x1 - 0.01, y0, 1.22], [x1 + 0.06, y0, 1.22], [x1 + 0.06, y1, 1.22], [x1 - 0.01, y1, 1.22]], 0.015, 6);
  for (const [y, z, r] of [[0.3, 1.5, 0.035], [0.95, 1.86, 0.025], [1.45, 1.75, 0.03], [0.16, 1.2, 0.03]]) b.mit(A.rost).bei(x1 + 0.002, y, z, () => { b.mass(0.1, 1, 1.3); b.kugel(r, 0, 0.3, 5); });
  b.bei(-3.2, 1.72, 1.55, () => { b.drehY(0.2); schachtel(b, 0.5, 0.36, 0.44, true); });
  // Kühltruhe (Würste)
  b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, 0.0, x1 - 0.05, 0.05, 0.9, 0); b.mit(A.weiss).kasten(x0, 0.05, -0.03, x1, 0.77, 0.93, 0.03); b.mit(A.blech).kasten(x0 - 0.005, 0.77, -0.045, x1 + 0.02, 0.86, 0.945, 0.025);
  b.mit(A.stahl).rohr([[x1 + 0.02, 0.815, 0.25], [x1 + 0.07, 0.815, 0.25], [x1 + 0.07, 0.815, 0.65], [x1 + 0.02, 0.815, 0.65]], 0.014, 6); b.mit(A.rot).kasten(x1, 0.56, 0.06, x1 + 0.006, 0.66, 0.2, 0.002);
  // Kartoffeln: eine Kiste auf zwei Harassen
  for (const y of [0, 0.31]) b.bei(-3.2, y, -0.65, () => { b.mit(A.gelb).kasten(-0.38, 0, -0.42, 0.38, 0.3, 0.42, 0.015); b.mit(stoff(0xc88a1e)); for (const z of [-0.42, 0.42]) b.kasten(-0.3, 0.07, z - 0.004, 0.3, 0.23, z + 0.004, 0); b.kasten(0.378, 0.07, -0.34, 0.386, 0.23, 0.34, 0); });
  b.bei(-3.18, 0.62, -0.65, () => { b.drehY(P2); kiste(b, 'kartoffel', 0.74, 0.6, 3); });
  // Schachteln in der Ecke, obenauf die mit der Schneeflocke
  b.bei(-3.3, 0, -1.62, () => { schachtel(b, 0.56, 0.4, 0.6); b.bei(0.02, 0.4, 0.02, () => { b.drehY(0.12); schachtel(b, 0.5, 0.34, 0.5); }); });
  b.bei(-3.33, 0, -2.2, () => { b.drehY(-0.1); schachtel(b, 0.46, 0.34, 0.46); });
  // Wandbrett mit Dosen und Tellern
  b.mit(A.stahl).kasten(K.x0, 1.78, -1.9, K.x0 + 0.36, 1.81, 0.2, 0.006);
  for (const z of [-1.75, -0.85, 0.05]) b.mit(A.blech).rohr([[K.x0 + 0.01, 1.52, z], [K.x0 + 0.32, 1.78, z]], 0.012, 5);
  b.bei(K.x0 + 0.19, 1.81, -1.5, () => { b.mit(A.rot).dose(0.11, 0.24, 12, 0.012); b.mit(A.creme).dreh([[0.112, 0.07], [0.112, 0.17]], 12); }); b.bei(K.x0 + 0.19, 1.81, -1.18, () => b.mit(A.ocker).dose(0.085, 0.18, 12, 0.01));
  b.bei(K.x0 + 0.2, 1.81, -0.7, () => tellerstapel(b, 7, 0.16)); b.bei(K.x0 + 0.2, 1.81, -0.2, () => { b.mit(A.stahl).dreh([[0.1, 0], [0.13, 0.02], [0.135, 0.12], [0.125, 0.12], [0.12, 0.03], [0, 0.03]], 12, { boden: true }); });
  // Das Warnschild steht dort, wo schon lange niemand mehr gewischt hat
  b.bei(-3.12, 0, 2.48, () => { b.drehY(0.5); warnschild(b); });
  b.bei(-2.72, 0.004, 2.52, () => { b.mit(stoff(0xc9a23c, { art: 'glanz' })); b.mass(1, 0.02, 0.8); b.kugel(0.16, 1, 0.3, 7); });
}
function schachtel(b, breit, hoch, tief, flocke = false) {
  b.mit(A.karton).kasten(-breit / 2, 0, -tief / 2, breit / 2, hoch, tief / 2, 0.008); b.mit(A.kartonDunkel).kasten(-breit / 2 - 0.002, hoch - 0.003, -0.03, breit / 2 + 0.002, hoch + 0.003, 0.03, 0); b.kasten(-0.03, hoch * 0.55, tief / 2 - 0.002, 0.03, hoch, tief / 2 + 0.003, 0); b.kasten(breit / 2 - 0.002, hoch * 0.55, -0.03, breit / 2 + 0.003, hoch, 0.03, 0);
  if (flocke) b.bei(breit / 2 + 0.003, hoch * 0.45, 0.02, () => { b.drehY(P2); b.mit(A.weiss); for (let i = 0; i < 3; i++) b.in(() => { b.drehZ((i * Math.PI) / 3); b.kasten(-0.075, -0.01, 0, 0.075, 0.01, 0.003, 0); }); });
}
/** Klappschild «Achtung Rutschgefahr»: auf beiden Seiten ein Warndreieck mit einem Strichmännchen, dem gerade die Beine wegrutschen (Moritz: Das alte Zeichen ergab keinen Sinn) */
function warnschild(b) {
  const strich = (p) => b.rohr(p.map(([x, y]) => [x, y, 0.004]), 0.0065, 4);
  const seite = () => {
    b.mit(A.schwarz); const d = [[-0.15, 0.1], [0.15, 0.1], [0, 0.41]]; for (let i = 0; i < 3; i++) strich([d[i], d[(i + 1) % 3]]);
    strich([[-0.085, 0.135], [0.085, 0.135]]);      // der nasse Boden
    strich([[-0.03, 0.14], [0, 0.2], [0.07, 0.217]]); strich([[0, 0.2], [-0.025, 0.262]]); strich([[-0.07, 0.232], [-0.025, 0.262], [0.026, 0.285]]);      // Bein am Boden, Bein in der Luft, Körper nach hinten, Arme rudern
    b.bei(-0.042, 0.29, 0.004, () => { b.mass(1, 1, 0.35); b.kugel(0.018, 1, 0); });
    for (const [x, y] of [[0.05, 0.12], [0.075, 0.115]]) b.bei(x, y, 0.002, () => { b.mass(1, 0.35, 0.2); b.kugel(0.012, 1, 0); });      // Tropfen
    b.bei(0, 0.455, 0, () => schrift(b, 'ACHTUNG', 0.05, 0.002, 0.08, false)); b.bei(0, 0.035, 0, () => schrift(b, 'RUTSCHGEFAHR', 0.03, 0.002, 0.06, false));
  };
  for (const s of [-1, 1]) b.in(() => { b.schieb(0, 0, s * 0.13); b.drehX(s * -0.24); b.mit(A.gelbHell).kasten(-0.17, 0, -0.012, 0.17, 0.56, 0.012, 0.012); b.in(() => { if (s < 0) b.drehY(Math.PI); b.schieb(0, 0, 0.012); seite(); }); });
  b.mit(A.gelb).kasten(-0.12, 0.54, -0.03, 0.12, 0.58, 0.03, 0.01);
}
function insel(b) {
  const x0 = -1.45, x1 = 1.45, z0 = 0.25, z1 = 1.15, top = 0.752;
  for (const x of [x0 + 0.07, x1 - 0.07]) for (const z of [z0 + 0.07, z1 - 0.07]) { b.mit(A.stahl).kasten(x - 0.028, 0.1, z - 0.028, x + 0.028, 0.7, z + 0.028, 0.006); b.bei(x, 0.052, z, () => { b.drehZ(P2); b.mit(A.gummi).bei(0, -0.02, 0, () => b.dose(0.052, 0.04, 10, 0.01)); }); }
  b.mit(A.blech).kasten(x0 + 0.05, 0.25, z0 + 0.05, x1 - 0.05, 0.275, z1 - 0.05, 0.006); b.mit(A.stahl).kasten(x0 + 0.03, 0.64, z0 + 0.03, x1 - 0.03, 0.7, z1 - 0.03, 0.006); b.mit(A.blatt).kasten(x0, 0.7, z0, x1, top, z1, 0.016);
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, top, S[id].z, () => { b.mit(F.brett).kasten(-0.36, 0, -0.25, 0.36, S[id].h - top, 0.25, 0.012); const y = S[id].h - top - 0.002; b.mit(F.brettRille).kasten(-0.32, y - 0.004, -0.215, 0.32, y + 0.0035, -0.2, 0); b.kasten(-0.32, y - 0.004, 0.2, 0.32, y + 0.0035, 0.215, 0); });
  // Zitronenschnitze und Kartoffelsalat stehen fertig bereit
  b.bei(S.zitrone.x, top, S.zitrone.z, () => { wanne(b, 0.3, 0.36, 0.07); const r = zufall(11); for (let i = 0; i < 9; i++) b.bei((r() - 0.5) * 0.18, 0.03 + (i % 3) * 0.016, (r() - 0.5) * 0.24, () => { b.drehY(r() * 6); b.drehX((r() - 0.5) * 0.8); gemuese(b, 'zitrone', 0, r); }); });
  b.bei(S.kartoffelsalat.x, top, S.kartoffelsalat.z, () => { wanne(b, 0.34, 0.4, 0.1); b.mit(A.salat).bei(0, 0.035, 0, () => { b.mass(1, 0.42, 1.18); b.kugel(0.15, 1, 0.16, 9); }); b.mit(A.gruen); for (const [x, z] of [[-0.05, 0.06], [0.06, -0.08], [0.02, 0.12], [-0.08, -0.1]]) b.bei(x, 0.095, z, () => { b.mass(1, 0.3, 1); b.kugel(0.012, 0, 0.3); }); b.mit(A.stahl).rohr([[0.06, 0.08, 0.05], [0.16, 0.16, 0.2]], 0.008, 5); });
  // unten: Teller, ein roter Topf, eine Wanne
  b.bei(-0.85, 0.275, 0.7, () => tellerstapel(b, 8, 0.17)); b.bei(0.0, 0.275, 0.7, () => wanne(b, 0.42, 0.32, 0.14, A.blech)); b.bei(0.8, 0.275, 0.7, () => { b.mit(A.rot).dreh([[0.16, 0], [0.18, 0.02], [0.18, 0.16], [0.19, 0.17]], 14, { boden: true }); b.dreh([[0.19, 0.17], [0.16, 0.2], [0.04, 0.22], [0, 0.22]], 14); b.mit(A.schwarz).bei(0, 0.235, 0, () => b.kugel(0.025, 1, 0)); });
  b.bei(x1 - 0.2, 0.7, z1, () => karotuch(b, 0.22, 0.4));
  b.bei(-0.52, top, 0.95, () => { b.mit(A.stahl).dreh([[0.03, 0], [0.034, 0.01], [0.028, 0.09], [0.02, 0.105], [0, 0.11]], 8, { boden: true }); });
}
/** Die Theke an der Durchreiche, von der Küche aus: hinten die Spüle, dann die Pässe und der Tellerstapel. Sie endet vor der Schwingtür */
function durchreicheK(b) {
  const x0 = 2.85, x1 = K.x1, z0 = K.z0, z1 = ENDE, sz = S.spuele.z, bx0 = x0 + 0.05, bx1 = x1 - 0.06, bz0 = sz - 0.37, bz1 = sz + 0.37, by = 0.53;
  // Unterbau: rund um das Becken der Spüle, darunter nur bis an dessen Boden (sonst wäre das Becken zu, und beim Abwaschen sähe man keinen Teller)
  b.mit(A.stahlDunkel).kasten(x0 + 0.05, 0, z0, x1, 0.1, z1 - 0.03, 0);
  b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.71, bz0, 0.008); b.kasten(x0, 0.1, bz1, x1, 0.71, z1, 0.008); b.kasten(x0, 0.1, bz0, bx0, 0.71, bz1, 0); b.kasten(bx1, 0.1, bz0, x1, 0.71, bz1, 0); b.mit(A.blech).kasten(bx0, 0.1, bz0, bx1, by, bz1, 0);
  for (let z = z0 + 0.06; z + 0.78 < z1; z += 0.86) { b.mit(A.blech).kasten(x0 - 0.012, 0.15, z, x0, 0.62, z + 0.78, 0.006); b.mit(A.stahlDunkel).kasten(x0 - 0.045, 0.52, z + 0.2, x0 - 0.012, 0.545, z + 0.58, 0.008); }
  // Platte mit dem Ausschnitt für das Becken, dessen Wände, der Hahn
  b.mit(A.stahl).kasten(x0 - 0.02, 0.71, z0, x1, 0.75, bz0, 0.008); b.kasten(x0 - 0.02, 0.71, bz1, x1, 0.75, z1 + 0.02, 0.008); b.kasten(x0 - 0.02, 0.71, bz0, bx0, 0.75, bz1, 0.008); b.kasten(bx1, 0.71, bz0, x1, 0.75, bz1, 0.008);
  { const e = 0.003, a = bx0 + e, c = bx1 - e, d = bz0 + e, f = bz1 - e; b.mit(A.blech); for (const [p, q] of [[[a, d], [c, d]], [[c, d], [c, f]], [[c, f], [a, f]], [[a, f], [a, d]]]) b.weg([[p[0], by, p[1]], [q[0], by, q[1]], [q[0], 0.748, q[1]], [p[0], 0.748, p[1]]], [p[0] + q[0] - (bx0 + bx1) / 2, by, p[1] + q[1] - sz]); }
  b.mit(A.stahl).rohr([[x1 - 0.03, 0.75, sz], [x1 - 0.03, 1.02, sz], [x1 - 0.17, 1.08, sz], [x1 - 0.24, 1.0, sz]], 0.018, 6); for (const d of [-0.12, 0.12]) b.bei(x1 - 0.03, 0.75, sz + d, () => { b.mit(d < 0 ? A.rot : A.petrolHell).dose(0.024, 0.05, 8, 0.008); });
  // Rahmen der Durchreiche: senfgelb, so dick wie die Wand
  b.mit(A.gelb); for (const z of O) b.kasten(x1 - 0.07, OY[0], z - 0.06, x1 + 0.14, OY[1], z + 0.06, 0.015); b.kasten(x1 - 0.07, OY[1] - 0.03, O[0] - 0.06, x1 + 0.14, OY[1] + 0.1, O[1] + 0.06, 0.018); b.kasten(x1 - 0.02, OY[0] - 0.035, O[0] - 0.06, x1 + 0.14, OY[0], O[1] + 0.06, 0.01);
  // Wandbrett über der Spüle
  { const a = z0 + 0.05, c = O[0] - 0.22; b.mit(A.stahl).kasten(x1 - 0.34, 1.55, a, x1, 1.58, c, 0.006); for (const z of [a + 0.12, c - 0.12]) b.mit(A.blech).rohr([[x1 - 0.01, 1.3, z], [x1 - 0.3, 1.55, z]], 0.012, 5);
    b.bei(x1 - 0.18, 1.58, a + 0.32, () => tellerstapel(b, 9, 0.16)); b.bei(x1 - 0.18, 1.58, c - 0.3, () => { b.mit(A.stahl).dreh([[0.1, 0], [0.13, 0.02], [0.135, 0.15], [0.125, 0.15], [0.12, 0.03], [0, 0.03]], 12, { boden: true }); }); }
  b.bei(x0 - 0.012, 0.66, 0.5, () => { b.drehY(-P2); karotuch(b, 0.2, 0.36); });
}
function kDecke(b) {
  const y = H + RAND; b.mit(stoff(0xefe2c8, { leucht: 0.14 })).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]);
  for (const z of [-1.7, -0.1, 1.5, 3.1]) b.mit(A.holz).kasten(K.x0, y - 0.14, z - 0.08, K.x1, y, z + 0.08, 0.012);
}
/** Die Wand im Rücken der Kamera: Lieferantentür, Dienstplan, Spinde */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    const t0 = -1.0, t1 = 0.1, th = 2.05, hz = [0, 1, -9];
    kacheln(b, [-K.x1, 0], [t0, 0], 0, H, hz); kacheln(b, [t1, 0], [-K.x0, 0], 0, H, hz); kacheln(b, [t0, 0], [t1, 0], th, H, hz); b.mit(A.holz).kasten(-K.x1, H, 0, -K.x0, H + RAND, 0.07, 0.02);
    b.mit(A.gelb).kasten(t0 - 0.1, 0, -0.05, t0, th + 0.02, 0.06, 0.015); b.kasten(t1, 0, -0.05, t1 + 0.1, th + 0.02, 0.06, 0.015); b.kasten(t0 - 0.1, th, -0.05, t1 + 0.1, th + 0.12, 0.06, 0.018);
    b.mit(A.petrol).kasten(t0, 0.02, -0.02, t1, th, 0.03, 0.008); b.mit(A.dunst).kasten(t0 + 0.2, 1.25, 0.03, t1 - 0.2, 1.8, 0.036, 0.004); b.mit(A.stahl).rohr([[t1 - 0.12, 0.95, 0.03], [t1 - 0.12, 0.97, 0.085], [t1 - 0.3, 0.97, 0.085]], 0.014, 6);
    b.mit(A.gruen).kasten(t0 + 0.25, th + 0.2, 0, t1 - 0.25, th + 0.38, 0.04, 0.008); b.mit(stoff(0xeaffea, { leucht: 1.4 })).kasten(t0 + 0.3, th + 0.23, 0.04, t1 - 0.3, th + 0.35, 0.046, 0.004);      // Notausgang
    // Dienstplan: Alle Zeilen ausser einer sind durchgestrichen
    b.mit(stoff(0xb98a55)).kasten(0.6, 1.0, 0, 1.8, 1.9, 0.02, 0.006); b.mit(A.papier).kasten(0.68, 1.1, 0.02, 1.3, 1.82, 0.026, 0); b.mit(A.schwarz); b.bei(0.99, 1.7, 0.026, () => schrift(b, 'DIENSTPLAN', 0.06, 0.002, 0.07, false));
    for (let i = 0; i < 6; i++) { b.mit(stoff(0x8c8478)).kasten(0.74, 1.56 - i * 0.075, 0.026, 1.24, 1.575 - i * 0.075, 0.028, 0); if (i !== 4) b.mit(A.rot).kasten(0.72, 1.565 - i * 0.075, 0.028, 1.26, 1.572 - i * 0.075, 0.03, 0); }
    b.mit(A.gelbHell).kasten(1.38, 1.45, 0.02, 1.7, 1.75, 0.026, 0); b.mit(A.rot).bei(1.54, 1.77, 0.03, () => b.kugel(0.018, 0, 0));
    // Spinde
    for (let i = 0; i < 3; i++) { const x = 2.1 + i * 0.46; b.mit(A.petrol).kasten(x, 0.08, 0, x + 0.44, 1.85, 0.42, 0.01); b.mit(A.petrolHell).kasten(x + 0.03, 0.14, 0.42, x + 0.41, 1.8, 0.432, 0.006); b.mit(A.stahl).kasten(x + 0.33, 0.95, 0.432, x + 0.36, 1.08, 0.45, 0.004); for (let j = 0; j < 3; j++) b.mit(A.schwarz).kasten(x + 0.1, 1.6 + j * 0.04, 0.432, x + 0.34, 1.615 + j * 0.04, 0.436, 0); }
    // Harasse mit leeren Flaschen
    for (const [x, y] of [[-2.2, 0], [-2.2, 0.31], [-2.95, 0]]) b.bei(x, y, 0.28, () => { b.mit(y ? A.rot : A.petrolHell).kasten(-0.3, 0, -0.22, 0.3, 0.3, 0.22, 0.015); b.mit(stoff(0x6b4a2a, { art: 'glanz' })); for (let i = 0; i < 6; i++) b.bei(-0.2 + (i % 3) * 0.2, 0.3, -0.1 + Math.floor(i / 3) * 0.2, () => b.dreh([[0.035, -0.02], [0.035, 0.03], [0.014, 0.07], [0.014, 0.1]], 7, { deckel: true })); });
  });
}

// ============================================================ Gästebereich ============================================================
const TA = [-1.45, 0.35], TB = [1.45, 3.25], TZ = [-0.02, 0.72], FEN = [-3.9, 2.25, 0.92, 2.42], EIN = [2.6, 4.0];      // Tische; Fenster (x0, x1, y0, y1); Eingang von draussen (x0, x1)
export function saal(b) {
  aussen(b, G, H + RAND, G.z1 + 0.16);
  gastTeil(b); sLinks(b);
  b.bei(-DX, 0, 0, () => { kuecheInnen(b, G.x0 + DX - 0.01); kuechenwand(b, G.x0 + DX - 0.01); });
  nurIch(b, 2, sDecke); nurIch(b, 1, sVorderwand);
}
/** Was auch die Küche durch die Durchreiche vom Gästebereich sieht: alles ausser der linken Wand mit der Schiene */
/** links: Von dort an (x) wird gezeichnet. Die Küche lässt weg, was vor ihrer eigenen Wand läge */
function gastTeil(b, links = G.x0) {
  bodenflaeche(b, links, G.z0, G.x1, G.z1 + 0.16);
  rueckwand(b, links); rechteWand(b); draussen(b);
  tisch(b, TA[0], TA[1], TZ[0], TZ[1], ['tisch1', 'tisch2']); tisch(b, TB[0], TB[1], TZ[0], TZ[1], ['tisch3', 'tisch4']);
  for (const x of [-2.0, 1.8]) b.bei(x, H - 0.02, -0.6, () => roehre(b, 1.8));
}
function rueckwand(b, links) {
  const z = G.z0, hz = [0, 1, z - 9], [f0, f1, y0, y1] = FEN, th = 2.2;
  kacheln(b, [G.x0, z], [f0, z], 0, H, hz); kacheln(b, [f0, z], [f1, z], 0, y0, hz); kacheln(b, [f0, z], [f1, z], y1, H, hz); kacheln(b, [f1, z], [EIN[0], z], 0, H, hz); kacheln(b, [EIN[0], z], [EIN[1], z], th, H, hz); kacheln(b, [EIN[1], z], [G.x1, z], 0, H, hz);
  b.mit(A.holz).kasten(G.x0, H, z, G.x1, H + RAND, z + 0.07, 0.02);
  // Fenster: petrolgrüner Rahmen, zwei Pfosten
  b.mit(A.petrol).kasten(f0 - 0.08, y0 - 0.08, z - 0.06, f1 + 0.08, y0, z + 0.07, 0.012); b.kasten(f0 - 0.08, y1, z - 0.06, f1 + 0.08, y1 + 0.08, z + 0.07, 0.012);
  for (const x of [f0 - 0.04, f0 + (f1 - f0) / 3, f0 + ((f1 - f0) * 2) / 3, f1 + 0.04]) b.kasten(x - 0.045, y0, z - 0.06, x + 0.045, y1, z + 0.07, 0.012);
  // Fensterbank: ein langer Schrank, darauf die Pflanze, die alle giessen und keiner mag
  b.mit(A.petrol).kasten(links, 0, z, f1 + 0.05, 0.78, z + 0.26, 0.01); b.mit(A.blech).kasten(links, 0.78, z, f1 + 0.08, 0.82, z + 0.3, 0.008);
  for (let x = G.x0 + 0.75; x < f1 - 0.4; x += 0.82) b.mit(A.petrolHell).kasten(x, 0.1, z + 0.26, x + 0.74, 0.7, z + 0.272, 0.006);
  b.bei(-0.9, 0.82, z + 0.16, () => { b.mit(A.rotDunkel).dreh([[0.1, 0], [0.13, 0.16], [0.14, 0.17]], 10, { boden: true }); const r = zufall(4); for (let i = 0; i < 16; i++) b.in(() => { b.drehY(i * 2.4); b.drehZ(0.3 + r() * 1.1); b.schieb(0.1 + r() * 0.16, 0.12, 0); b.mit(i % 2 ? A.gruen : A.gruenDunkel); b.mass(1, 0.3, 0.6); b.kugel(0.08, 0, 0.2, i + 2); }); });
  // Eingang von draussen: Türrahmen, Fussmatte
  b.mit(A.petrol).kasten(EIN[0] - 0.09, 0, z - 0.06, EIN[0], th + 0.02, z + 0.07, 0.012); b.kasten(EIN[1], 0, z - 0.06, EIN[1] + 0.09, th + 0.02, z + 0.07, 0.012); b.kasten(EIN[0] - 0.09, th, z - 0.06, EIN[1] + 0.09, th + 0.1, z + 0.07, 0.014);
  b.mit(A.gummi).kasten(EIN[0] + 0.15, 0, z + 0.1, EIN[1] - 0.15, 0.012, z + 0.75, 0.004);
}
function rechteWand(b) {
  const x = G.x1, hr = [x + 9, 1, 0]; kacheln(b, [x, G.z0], [x, G.z1 + 0.16], 0, H, hr); b.mit(A.holzZ).kasten(x - 0.07, H, G.z0, x, H + RAND, G.z1 + 0.16, 0.02);
  // Getränkeautomat
  b.bei(x - 0.375, 0, 1.15, () => {
    b.mit(A.rot).kasten(-0.375, 0.04, -0.55, 0.375, 1.95, 0.55, 0.02); b.mit(A.schwarz).kasten(-0.34, 0, -0.5, 0.34, 0.04, 0.5, 0); b.mit(A.rotDunkel).kasten(-0.385, 0.2, -0.5, -0.375, 1.85, 0.5, 0);
    b.mit(stoff(0x2c2420, { leucht: 0.1 })).kasten(-0.388, 0.75, -0.44, -0.376, 1.75, 0.02, 0); for (let i = 0; i < 4; i++) { b.mit(A.blech).kasten(-0.392, 0.82 + i * 0.24, -0.42, -0.386, 0.835 + i * 0.24, 0, 0); for (let j = 0; j < 4; j++) b.mit(stoff([0xe8a33a, 0xd9552e, 0xf0e2b8, 0x4a7172][(i + j) % 4], { leucht: 0.35 })).kasten(-0.396, 0.84 + i * 0.24, -0.39 + j * 0.1, -0.388, 0.96 + i * 0.24, -0.32 + j * 0.1, 0.004); }
    b.mit(A.creme).kasten(-0.388, 1.05, 0.12, -0.376, 1.7, 0.46, 0); b.bei(-0.389, 1.42, 0.29, () => { b.drehY(-P2); b.mit(A.weiss).dreh([[0.07, -0.05], [0.09, 0.07]], 10, { boden: true }); });      // Becher
    b.mit(A.schwarz).kasten(-0.39, 0.32, -0.36, -0.376, 0.52, 0.1, 0.004); b.kasten(-0.39, 0.8, 0.2, -0.376, 0.98, 0.34, 0.004);
  });
  // Abfalleimer mit Schwingdeckel
  b.bei(3.85, 0, 2.35, () => { b.mit(A.petrolHell).dreh([[0.2, 0], [0.22, 0.03], [0.22, 0.62]], 12, { boden: true }); b.mit(A.blech).dreh([[0.225, 0.62], [0.21, 0.74], [0.12, 0.84], [0, 0.86]], 12); b.mit(A.schwarz).bei(-0.19, 0.72, 0, () => { b.mass(0.2, 1, 1.4); b.kugel(0.07, 0, 0); }); });
}
/** Hinter dem Fenster: der Parkplatz im Regen. Der Reisecar ist nicht dabei: Er fährt im Spiel vor und wieder weg */
function draussen(b) {
  const z = G.z0;
  b.mit(A.asphalt).flaeche([[-9, -0.02, z], [12, -0.02, z], [12, -0.02, z - 13], [-9, -0.02, z - 13]]);
  b.mit(A.himmel).weg([[-10, -1, z - 13], [13, -1, z - 13], [13, 6, z - 13], [-10, 6, z - 13]], [0, 1, z - 30]); for (const x of [-10, 13]) b.mit(A.dunst).weg([[x, -1, z - 13], [x, -1, z], [x, 6, z], [x, 6, z - 13]], [x * 3, 1, 0]);
  const r = zufall(5); for (let i = 0; i < 16; i++) { const x = -9.5 + i * 1.45 + r() * 0.5, h = 1.6 + r() * 1.5; b.mit(A.wald).bei(x, 0, z - 12.6, () => { b.dreh([[0.8, 0], [0.5, h * 0.5], [0, h]], 6); }); }
  for (const [a, c] of [[-6, -5.2], [-2.6, -1.8], [0.8, 1.6], [4.2, 5.0]]) b.mit(A.nass).flaeche([[a, -0.015, z - 4.2], [c, -0.015, z - 4.2], [c, -0.015, z - 9.5], [a, -0.015, z - 9.5]]);      // Parkfelder glänzen nass
  // Laterne
  b.bei(-0.3, 0, z - 6.2, () => { b.mit(A.eisen).zylinder(0.07, 0.05, 3.6, 6); b.kasten(-0.7, 3.55, -0.06, 0.7, 3.63, 0.06, 0.01); for (const x of [-0.6, 0.6]) b.mit(stoff(0xffe7b0, { leucht: 3 })).bei(x, 3.5, 0, () => { b.mass(1.5, 0.5, 1); b.kugel(0.12, 1, 0); }); });
  // Lastwagen: roter Auflieger, weisses Führerhaus, steht seit gestern da
  b.bei(-3.4, 0, z - 8.2, () => {
    b.mit(A.plane).kasten(-2.6, 1.0, -1.0, 2.0, 3.3, 1.0, 0.03); b.mit(A.eisen).kasten(-2.5, 0.75, -0.9, 3.9, 1.0, 0.9, 0.02); b.mit(A.fahrer).kasten(2.15, 1.0, -0.95, 3.9, 2.9, 0.95, 0.1); b.mit(A.scheibe).kasten(3.3, 1.9, 0.955, 3.85, 2.6, 0.965, 0); b.kasten(2.35, 1.9, 0.955, 3.1, 2.6, 0.965, 0);
    b.mit(A.rot).kasten(2.15, 1.35, 0.955, 3.9, 1.5, 0.965, 0);
    for (const x of [-2.0, -1.2, 0.9, 3.1]) b.bei(x, 0.42, 0.75, () => { b.drehX(P2); b.mit(A.reifen).dose(0.44, 0.32, 12, 0.05); b.mit(A.blech).bei(0, 0.32, 0, () => b.dose(0.2, 0.02, 8, 0.004)); });
  });
  // Tankstellendach in der Ferne
  b.mit(A.dunst).kasten(4.5, 3.2, z - 11.5, 10.5, 3.5, z - 9.5, 0.02); for (const x of [5.2, 9.8]) b.mit(A.eisen).kasten(x - 0.1, 0, z - 10.6, x + 0.1, 3.2, z - 10.4, 0.01); b.mit(A.rot).kasten(4.5, 3.26, z - 9.5, 10.5, 3.44, z - 9.47, 0);
}
/** Die linke Wand mit der Durchreiche, davor die Tablettschiene: hinten die Tabletts, vorne die Kasse */
function sLinks(b) {
  const x = G.x0, hl = [x - 9, 1, 0], x1 = -3.5, z0 = -2.3, z1 = ENDE, V = G.z1 + 0.16;
  kacheln(b, [x, V], [x, T1], 0, H, hl); kacheln(b, [x, T1], [x, T0], TH, H, hl); kacheln(b, [x, T0], [x, O[1]], 0, H, hl); kacheln(b, [x, O[0]], [x, G.z0], 0, H, hl); tuerrahmen(b, x); kacheln(b, [x, O[1]], [x, O[0]], 0, OY[0], hl); kacheln(b, [x, O[1]], [x, O[0]], OY[1], H, hl); b.mit(A.holzZ).kasten(x, H, G.z0, x + 0.07, H + RAND, V, 0.02);
  b.mit(A.gelb); for (const z of O) b.kasten(x - 0.14, OY[0], z - 0.06, x + 0.07, OY[1], z + 0.06, 0.015); b.kasten(x - 0.14, OY[1] - 0.03, O[0] - 0.06, x + 0.07, OY[1] + 0.1, O[1] + 0.06, 0.018);
  // Tafel über der Durchreiche
  b.bei(x + 0.012, 2.2, (O[0] + O[1]) / 2, () => { b.drehY(P2); b.mit(A.petrol).kasten(-1.2, -0.02, 0, 1.2, 0.34, 0.03, 0.01); b.mit(A.creme); b.bei(0, 0.09, 0.03, () => schrift(b, 'SELBSTBEDIENUNG', 0.17, 0.006, 0.06, false)); });
  // Unterbau und Schiene aus Rohren
  b.mit(A.stahlDunkel).kasten(x, 0, z0 + 0.03, x1 - 0.05, 0.1, z1 - 0.03, 0); b.mit(A.stahl).kasten(x, 0.1, z0, x1, 0.69, z1, 0.008); for (let z = z0 + 0.05; z < z1 - 0.3; z += 0.85) b.mit(A.blech).kasten(x1, 0.15, z, x1 + 0.012, 0.62, z + 0.78, 0.006);
  b.mit(A.blech).kasten(x, 0.69, z0 - 0.02, x1 + 0.02, 0.715, z1 + 0.02, 0.006);
  for (const u of [-4.1, -3.97, -3.84, -3.71, -3.58]) b.mit(A.stahl).rohr([[u, 0.735, z0], [u, 0.735, z1]], 0.015, 6); for (const z of [z0 + 0.01, -0.6, 0.6, z1 - 0.01]) b.mit(A.stahlDunkel).kasten(x + 0.04, 0.715, z - 0.012, x1 - 0.04, 0.725, z + 0.012, 0);
  // Tabletts, hinten
  for (let i = 0; i < 9; i++) b.bei(S.luke1.x + (i * 13 % 5 - 2) * 0.003, 0.75 + i * 0.013, PL.SCHIENE.tabletts[1] + (i * 7 % 5 - 2) * 0.003, () => tablett(b, i % 4 === 3 ? A.rotDunkel : A.rot));
  // Kasse, vorne: Hier tippt jeder selbst
  const kz = PL.SCHIENE.kasseOrt[1];
  b.mit(A.blech).kasten(x + 0.03, 0.735, kz - 0.38, x1 - 0.02, 0.752, kz + 0.38, 0.004);
  b.bei(S.luke1.x - 0.02, 0.752, kz + 0.1, () => { b.drehY(P2); b.mit(A.cremeAlt).kasten(-0.2, 0, -0.17, 0.2, 0.1, 0.19, 0.012); b.in(() => { b.schieb(0, 0.1, 0.02); b.drehX(-0.5); b.mit(A.cremeAlt).kasten(-0.2, 0, -0.12, 0.2, 0.05, 0.14, 0.01); b.mit(A.petrol); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.kasten(-0.15 + i * 0.08, 0.05, -0.08 + j * 0.07, -0.1 + i * 0.08, 0.062, -0.035 + j * 0.07, 0.003); }); b.mit(A.cremeAlt).kasten(-0.17, 0.1, -0.17, 0.17, 0.26, -0.06, 0.012); b.mit(stoff(0x9fe8a0, { leucht: 1.1 })).kasten(-0.12, 0.17, -0.06, 0.12, 0.23, -0.054, 0.004); });
  b.bei(S.luke1.x + 0.05, 0.752, kz - 0.25, () => { b.mit(A.blech).dreh([[0.1, 0], [0.11, 0.015], [0.1, 0.03]], 10, { boden: true, deckel: true }); b.mit(A.ocker).bei(0, 0.06, 0, () => { b.mass(1, 0.5, 1); b.kugel(0.075, 1, 0.05); }); b.mit(stoff(0xdfe8ea, { art: 'glanz' })).dreh([[0.105, 0.03], [0.1, 0.1], [0.05, 0.15], [0, 0.155]], 10); });      // Kuchen unter der Haube
  // Bild: die Passstrasse, zu der hier alle wollen. Die Berge sind zwei konvexe Flächen: Eine eingebuchtete zerfiel in Dreiecke, die übereinander flimmerten (Moritz)
  b.bei(x + 0.012, 1.9, -2.2, () => { b.drehY(P2); b.mit(A.gelb).kasten(-0.34, -0.42, 0, 0.34, 0.42, 0.03, 0.01); b.mit(stoff(0x9cc4d4)).kasten(-0.3, -0.38, 0.03, 0.3, 0.38, 0.034, 0); b.mit(A.petrolHell).prisma([[-0.05, -0.38], [0.3, -0.38], [0.3, -0.05], [0.1, 0.2], [-0.05, -0.02]], 0.034, 0.038, 0); b.prisma([[-0.3, -0.38], [-0.05, -0.38], [-0.05, -0.02], [-0.3, 0.1]], 0.034, 0.038, 0); b.mit(A.weiss).prisma([[0.032, 0.1], [0.18, 0.1], [0.1, 0.2]], 0.038, 0.041, 0); b.mit(A.ocker).prisma([[-0.3, -0.38], [0.1, -0.38], [-0.3, -0.2]], 0.038, 0.041, 0); });
}
/** Durch die Durchreiche sieht man die Wände der Küche (in den Massen der Küche). Ihre Theke ist dieselbe wie die Schiene hier: Die zeichnet der Gästebereich selbst */
function kuechenwand(b, x1 = K.x1) {      // x1: nur bis zur Wand des Gästebereichs. Bis K.x1 standen Rückwand, Vorderwand und Decke der Küche 75 cm weit im Gästebereich
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0]; kacheln(b, [K.x0, K.z0], [x1, K.z0], 0, H, hz); kacheln(b, [K.x0, VK], [K.x0, K.z0], 0, H, hl); b.mit(A.kachel).weg([[K.x0, 0, VK], [x1, 0, VK], [x1, H, VK], [K.x0, H, VK]], [0, 1, VK + 9]);
  b.mit(stoff(0xefe2c8, { leucht: 0.3 })).weg([[K.x0, H, K.z0], [x1, H, K.z0], [x1, H, VK], [K.x0, H, VK]], [0, 99, 0]);
}
/** Was die Küche durch die Durchreiche sonst noch vom Gästebereich sieht: dessen Vorderwand und Decke, nur von innen. Von oben schaut man durch beide hindurch */
function gastHuelle(b) {
  const V = G.z1, x0 = K.x1 - DX;      // x0: erst hinter der Küchenwand. Ab G.x0 ragten Decke und Vorderwand 75 cm in die Küche (Moritz: komische Fläche unter der Decke, doppelte Wand rechts der Tür)
  b.mit(A.kachel).weg([[x0, 0, V], [G.x1, 0, V], [G.x1, H, V], [x0, H, V]], [0, 1, V + 9]); b.mit(A.streifen).weg([[x0, 1.41, V - 0.004], [G.x1, 1.41, V - 0.004], [G.x1, 1.645, V - 0.004], [x0, 1.645, V - 0.004]], [0, 1, V + 9]);
  b.mit(stoff(0xefe2c8, { leucht: 0.3 })).weg([[x0, H, G.z0], [G.x1, H, G.z0], [G.x1, H, V], [x0, H, V]], [0, 99, 0]);
}
function sDecke(b) {
  const y = H + RAND, V = G.z1 + 0.16; b.mit(stoff(0xefe2c8, { leucht: 0.14 })).weg([[G.x0, y, G.z0], [G.x1, y, G.z0], [G.x1, y, V], [G.x0, y, V]], [0, 99, 0]);
  for (const z of [-2.1, -0.6, 0.9, 2.4]) b.mit(A.holz).kasten(G.x0, y - 0.14, z - 0.08, G.x1, y, z + 0.08, 0.012);
}
/** Die Wand im Rücken der Kamera. Von oben schaut man hier hindurch */
function sVorderwand(b) {
  const z = G.z1, hz = [0, 1, z + 9];
  kacheln(b, [G.x0, z], [G.x1, z], 0, H, hz); b.mit(A.holz).kasten(G.x0, H, z - 0.07, G.x1, H + RAND, z, 0.02);
  // Garderobe: eine Stange mit Haken, daran eine vergessene Jacke und eine Mütze
  b.mit(A.stahl).kasten(-2.9, 1.62, z - 0.06, -1.5, 1.65, z - 0.03, 0.006); for (const x of [-2.75, -2.4, -2.05, -1.7]) b.kasten(x - 0.012, 1.56, z - 0.09, x + 0.012, 1.63, z - 0.06, 0.004);
  b.mit(A.petrol).kasten(-2.62, 0.95, z - 0.14, -2.18, 1.6, z - 0.06, 0.03); b.mit(A.petrolHell).kasten(-2.42, 0.95, z - 0.146, -2.38, 1.56, z - 0.14, 0); b.mit(A.rot).bei(-1.7, 1.5, z - 0.1, () => { b.mass(1, 0.7, 0.6); b.kugel(0.1, 1, 0.1, 6); });
  // Zeitungsständer und Schirmständer
  b.bei(0.4, 0, z - 0.2, () => { b.mit(A.stahl); for (const x of [-0.3, 0.3]) b.rohr([[x, 0, 0.1], [x, 1.1, 0.02]], 0.012, 5); for (let i = 0; i < 3; i++) { b.mit(A.blech).kasten(-0.3, 0.3 + i * 0.3, 0.02, 0.3, 0.32 + i * 0.3, 0.14, 0.004); b.mit(i === 1 ? A.gelbHell : A.papier).in(() => { b.schieb(0, 0.32 + i * 0.3, 0.06); b.drehX(0.25); b.kasten(-0.26, 0, -0.01, 0.26, 0.24, 0.01, 0.003); }); } });
  b.bei(2.6, 0, z - 0.22, () => { b.mit(A.petrol).dreh([[0.13, 0], [0.14, 0.02], [0.14, 0.5], [0.128, 0.505], [0.126, 0.04], [0, 0.04]], 10, { boden: true }); b.mit(A.rot).rohr([[0.04, 0.05, 0], [0.07, 0.8, 0.02], [0.1, 0.86, 0.02], [0.13, 0.82, 0.02]], 0.014, 5); b.mit(A.schwarz).rohr([[-0.05, 0.05, 0.02], [-0.08, 0.86, -0.02]], 0.02, 5); });      // Schirmständer mit Innenwand und Boden: Von oben sah man sonst durch ihn hindurch (Moritz)
}
