// Ort 1, «Letzte Ausfahrt»: Küche und Gästebereich der Raststätte. Vorlagen: docs/bilder/orte/01-Letzte-Ausfahrt/.
// Beide Räume teilen sich eine Wand mit Durchreiche und Schwingtür: In kueche(b) steht darum dahinter ein Stück Gästebereich, in saal(b) ein Stück Küche.
// DX: so weit liegt der Gästebereich rechts von der Küche (Pass und Luke sind derselbe Fleck auf der Theke).
// Die Theke gehört beiden: Für die Küche steht die Wand hinter ihr, für die Gäste auch. Darum zeichnet jeder Raum vom anderen nur, was hinter seiner
// eigenen Wand liegt (sonst stünden im Gästebereich zwei gelbe Rahmen und ein Wandbrett in der Luft, und in der Küche ragte die Fensterbank herein).
// Möbel, Schilder und alles, was herumsteht, kommen aus Blender: «gastro» (Grossküchen), «moebel» (überall) und «ausfahrt» (nur hier).
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH, STUHL } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { AUSFAHRT } from '../src/gemeinsam/orte/ausfahrt.js';
import { kappe, innenwaende, kiste, tellerstapel, nurIch, liegend, profil, umRahmen, stahlfront, neonroehre, himmelsbogen, himmelsweg } from './teile.js';

const PL = AUSFAHRT.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DX = S.pass1.x - S.luke1.x, P2 = Math.PI / 2;
const H = 2.82, RAND = 0.3;                  // zwölf Kachelreihen hoch, darüber das Holz
const VK = K.z1 + 1.1;                       // so weit nach vorne reicht die Küche fürs Auge
const O = PL.SCHIENE.durch.z, OY = PL.SCHIENE.durch.y;      // die Öffnung der Durchreiche: von z bis z, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const T0 = K.tuerZ - K.tuerBreite / 2, T1 = K.tuerZ + K.tuerBreite / 2, TH = 2.05, ENDE = PL.THEKE_ENDE;      // die Schwingtür in derselben Wand: von z bis z, so hoch; davor endet die Theke
const A = {
  kachel: stoff(0xf1e2c4, { art: 'glanz', muster: M.kacheln }), streifen: stoff(0xe2702a, { art: 'glanz', muster: M.kacheln }), boden: stoff(0x83776c, { art: 'glanz', muster: M.kacheln }),
  stahl: stoff(0xb6b0a8, { art: 'metall', rau: 0.5 }), stahlDunkel: stoff(0x6c6661, { art: 'metall', rau: 0.6 }), fuge: stoff(0x59534e, { art: 'metall', rau: 0.6 }), eisen: stoff(0x37302e, { art: 'metall', rau: 0.6 }),
  holz: stoff(0x7a4a2a, { muster: M.holzX }), holzZ: stoff(0x7a4a2a, { muster: M.holzZ }), decke: stoff(0xefe2c8, { leucht: 0.14 }), deckeHell: stoff(0xefe2c8, { leucht: 0.3 }), petrol: stoff(0x3d6062, { art: 'glanz', muster: M.bretter }), sockel: stoff(0x2a2624),
  dach: stoff(0xa9b4b8, { leucht: 0.35 }), asphalt: stoff(0x474b51, { art: 'glanz', muster: M.beton }), wald: stoff(0x2f4f48, { leucht: 0.22, muster: M.baum }), ferne: stoff(0x5a7079, { leucht: 0.62 }), linie: stoff(0xb9bdb8, { art: 'glanz' }), nass: stoff(0x7a8d9c, { art: 'glanz', leucht: 0.42 }), planke: stoff(0x9aa3a8, { art: 'glanz' }),
  blatt: stoff(0x4f9a3b, { muster: M.laub }), blattDunkel: stoff(0x386f33, { muster: M.laub }), rot: stoff(0xb53622, { art: 'glanz' }), beton: stoff(0x8a8782, { muster: M.beton }), laterne: stoff(0xffe7b0, { leucht: 3 }), abzug: stoff(0xffe2a0, { leucht: 2.2 }),
};
/** Die Farben für alles, was aus Blender kommt und sich einfärben lässt */
const T = { gelb: 0xeba329, rot: 0xb53622, petrol: 0x365456, petrolHell: 0x4a7172, creme: 0xeed7ab, kuehl: 0xefdcb2, ocker: 0xd9a83c };

const HAUBE = [-2.42, 1.0, 1.9];      // der Abzug: von x bis x, Unterkante

// ---------- Bauteile ----------
/** Gekachelte Wand über der Strecke a–c am Boden ([x, z]), von y0 bis y1. Die orange Reihe läuft auf 1,41 m. hinter: ein Punkt hinter der Wand */
function kacheln(b, a, c, y0, y1, hinter) {      // reicht eine Wand bis unters Holz (H), geht die oberste Reihe 4 cm dahinter hinauf: sonst blieb unter dem Holz eine helle Fuge
  for (const [u, v, s] of [[0, 1.41, A.kachel], [1.41, 1.645, A.streifen], [1.645, 9, A.kachel]]) { const p = Math.max(u, y0), q = Math.min(v, y1) + (v > 9 - 1e-6 && y1 >= H - 1e-6 ? 0.04 : 0); if (q - p > 0.002) b.mit(s).weg([[a[0], p, a[1]], [c[0], p, c[1]], [c[0], q, c[1]], [a[0], q, a[1]]], hinter); }
}
const bodenflaeche = (b, x0, z0, x1, z1, s = A.boden, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Gelber Tisch für zwei, von x0 bis x1; die Plätze sind bei den Stationen ids. In der Mitte, zwischen den Tabletts, stehen Salz, Servietten und der Aschenbecher */
function tisch(b, x0, x1, z0, z1, ids) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (const d of [-0.48, 0.48]) b.bei(mx + d, 0, mz, () => b.modell('gastro/tischfuss', { auf: { y: TISCH - 0.03, rand: [0.05, 0.2] } }));
  liegend(b, 'tischplatte', x0, z0, x1, z1, TISCH, T.gelb);
  b.bei(mx - 0.03, TISCH, mz - 0.2, () => { b.drehY(0.2); b.modell('gastro/servietten'); }); b.bei(mx + 0.06, TISCH, mz + 0.02, () => b.modell('gastro/salz')); b.bei(mx - 0.02, TISCH, mz + 0.2, () => { b.drehY(x0); b.modell('ausfahrt/aschenbecher'); });
  for (const id of ids) b.bei(S[id].x, 0, S[id].z - STUHL + 0.06, () => b.modell('gastro/stuhl', { ton: T.rot }));
}
/** Schachtel aus Karton, steht auf y = 0 */
const schachtel = (b, breit, hoch, tief) => b.in(() => { b.mass(breit / 0.5, hoch / 0.4, tief / 0.5); b.modell('gastro/karton'); });
/** Der Rahmen der Schwingtür und die Laibung, in der Wand bei x. seite: wohin sie schaut (−1: nach links) */
const tuerrahmen = (b, x, seite) => b.bei(x, 0, 0, () => { b.drehY(seite * P2); profil(b, seite < 0 ? T0 : -T1, null, seite < 0 ? T1 : -T0, TH, T.gelb, 0.14); });
/** Der gelbe Rahmen der Durchreiche, ebenso. Unten steht er 3 cm über der Theke */
const lukenrahmen = (b, x, seite) => b.bei(x, 0, 0, () => { b.drehY(seite * P2); profil(b, seite < 0 ? O[0] : -O[1], OY[0] + 0.03, seite < 0 ? O[1] : -O[0], OY[1], T.gelb, 0.16); });

// ============================================================ Küche ============================================================
export function kueche(b) {
  kappe(b, K, H + RAND, { vorne: VK });
  kuecheInnen(b); kWaende(b); durchreicheK(b);
  b.bei(DX, 0, 0, () => { gastTeil(b, K.x1 - DX + 0.01); gastHuelle(b); });
  nurIch(b, 2, kDecke); nurIch(b, 1, kVorderwand);
}
/** Was auch der Gästebereich durch die Durchreiche von der Küche sieht */
function kuecheInnen(b, rechts = K.x1) {
  bodenflaeche(b, K.x0, K.z0, rechts, VK);
  herdzeile(b); kLinks(b); insel(b);
  for (const [x, z] of [[-2.0, K.z0 + 0.5], [1.2, K.z0 + 0.5], [-0.2, 1.4]]) b.bei(x, H - 0.02, z, () => neonroehre(b, 1.7, RAND + 0.02));
}
function kWaende(b) {
  const x = K.x1, hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0], hr = [x + 9, 1, 0];
  { const [h0, h1, hy] = HAUBE, a = h0 + 0.12, c = h1 - 0.12; for (const [p, q, u, o] of [[K.x0, a, 0, H], [a, c, 0, hy + 0.012], [a, c, hy + 0.42, H], [c, x, 0, H]]) kacheln(b, [p, K.z0], [q, K.z0], u, o, hz); }      // hinter dem Abzug keine Kacheln: Von einem Stück, das man nur einen Spalt breit sieht, fehlte sonst ein Teil
  kacheln(b, [K.x0, VK], [K.x0, K.z0], 0, H, hl);
  // rechts: die Öffnung der Durchreiche, dann die Schwingtür
  umRahmen(K.z0, VK, H, [[O[0], O[1], OY[0], OY[1]], [T0, T1, 0, TH]], (p, q, u, o) => kacheln(b, [x, p], [x, q], u, o, hr));
  // Holz oben
  b.mit(A.holz).kasten(K.x0, H, K.z0, K.x1, H + RAND, K.z0 + 0.07, 0.02); for (const [a, c] of [[K.x0, K.x0 + 0.07], [K.x1 - 0.07, K.x1]]) b.mit(A.holzZ).kasten(a, H, K.z0, c, H + RAND, VK, 0.02);
  tuerrahmen(b, x, -1); lukenrahmen(b, x, -1);
  b.bei(2.32, 1.62, K.z0, () => b.modell('gastro/hakenrot'));      // Tuch am Haken über dem Kübel
}
function herdzeile(b) {
  const z0 = K.z0, zv = -2.05, x0 = -2.45, x1 = 1.75, teile = [[x0, -1.575], [-1.575, -0.78], [-0.78, 0.98], [0.98, x1]];
  // Vier Geräte nebeneinander: zwei Fritteusen, der Herd, die Ablage mit der Kaffeemaschine
  b.mit(A.sockel).kasten(x0 + 0.04, 0, z0, x1 - 0.04, 0.1, zv - 0.06, 0, '-y+y-z'); b.mit(A.stahl).kasten(x0, 0.1, z0, x1, 0.7, zv, 0, '-y+y-z+z');
  b.bei(0, 0, zv, () => { teile.forEach(([a, c], i) => stahlfront(b, a, c, 0.1, 0.695, i === 2 ? 2 : 1, A.fuge, i < 3 ? 0.15 : 0)); for (const x of [-2.15, -1.88, -1.31, -1.04, -0.52, -0.3, -0.08, 0.33, 0.55, 0.77]) b.bei(x, 0.62, 0.009, () => b.modell('gastro/regler', { ton: T.rot })); });
  for (const [a, c] of teile) liegend(b, 'stahlplatte', a - (a === x0 ? 0.02 : 0), z0, c + (c === x1 ? 0.02 : 0), zv + 0.03, THEKE, null, 0.08);
  b.bei((x0 + x1) / 2, THEKE, z0, () => b.modell('gastro/aufkantung', { auf: { x: x1 - x0 + 0.04, rand: 0.1 } }));
  for (const id of ['pfanne1', 'pfanne2']) b.bei(S[id].x, THEKE, S[id].z, () => { b.mit(A.eisen).kasten(-0.35, 0, -0.3, 0.35, 0.004, 0.3, 0, '-y'); b.bei(0, 0.002, 0, () => b.modell('moebel/rost')); });
  b.bei(1.655, THEKE, -2.62, () => b.modell('moebel/dose', { ton: T.rot })); b.bei(1.63, THEKE, -2.24, () => { b.drehY(0.5); b.modell('kaffeetasse'); });
  // Abzug: Haube über Fritteusen und Herd, mit Filtern unten und dem Kanal zur Decke
  const [hx0, hx1, hy] = HAUBE, n = 6, w = (hx1 - hx0 - 0.16) / n;
  b.bei((hx0 + hx1) / 2, hy, z0, () => b.modell('gastro/stahlhaube', { auf: { x: hx1 - hx0, rand: 0.15 } })); b.bei(-0.7, hy + 0.44, z0, () => b.modell('gastro/luftkanal', { auf: { y: H + RAND - hy - 0.44, rand: 0.1 } }));
  b.mit(A.stahlDunkel); innenwaende(b, hx0 + 0.02, hy + 0.004, z0 + 0.004, hx1 - 0.02, hy + 0.1, z0 + 0.88); b.weg([[hx0, hy + 0.1, z0], [hx1, hy + 0.1, z0], [hx1, hy + 0.1, z0 + 0.9], [hx0, hy + 0.1, z0 + 0.9]], [0, 99, 0]);
  for (let i = 0; i < n; i++) b.bei(hx0 + 0.08 + (i + 0.5) * w, hy + 0.045, z0 + 0.47, () => { b.mass(w / 0.505, 1, 1.42); b.modell('gastro/fettfilter'); });
  b.mit(A.abzug).kasten(-0.5, hy + 0.05, z0 + 0.03, 0.3, hy + 0.09, z0 + 0.09, 0.008);
  b.bei(-3.0, 1.32, z0, () => b.modell('gastro/kellen'));      // Kellen an der Stange, links vom Abzug
}
function kLinks(b) {
  // Kühlschrank (Schnitzel): ein altes, cremefarbenes Ungetüm mit Gefrierfach, obenauf eine Schachtel
  b.bei(-3.19, 0, 1.55, () => { b.drehY(P2); b.mass(0.885, 1, 0.86); b.modell('moebel/kuehlschrank', { ton: T.kuehl }); }); b.bei(-3.24, 1.72, 1.58, () => { b.drehY(0.2); schachtel(b, 0.5, 0.36, 0.44); });
  b.bei(K.x0 + 0.02, 0, 0.45, () => { b.drehY(P2); b.mass(0.96, 1, 0.97); b.modell('gastro/truhe', { ton: 0xd9dcd8 }); });      // Kühltruhe (Würste)
  // Kartoffeln: eine Kiste auf vier Harassen
  for (const [y, z, f] of [[0, -0.86, T.gelb], [0, -0.43, T.rot], [0.3, -0.86, T.petrolHell], [0.3, -0.43, T.gelb]]) b.bei(-3.22, y, z, () => { b.mass(1.2, 1, 1); b.modell('gastro/harass', { ton: f }); });
  b.bei(-3.2, 0.61, -0.65, () => { b.drehY(P2); kiste(b, 'kartoffel', 0.74, 0.6, 3); });
  // Schachteln in der Ecke
  b.bei(-3.3, 0, -1.62, () => { schachtel(b, 0.56, 0.4, 0.6); b.bei(0.02, 0.4, 0.02, () => { b.drehY(0.12); schachtel(b, 0.5, 0.34, 0.5); }); });
  b.bei(-3.33, 0, -2.2, () => { b.drehY(-0.1); schachtel(b, 0.46, 0.34, 0.46); });
  // Wandbrett mit Dosen und Tellern
  b.bei(K.x0, 1.81, -0.85, () => { b.drehY(P2); b.modell('gastro/wandbrett', { auf: { x: 2.1, rand: 0.3 } }); });
  for (const [z, f, g] of [[-1.55, T.rot, 1.5], [-1.24, T.ocker, 1.15]]) b.bei(K.x0 + 0.19, 1.81, z, () => { b.drehY(P2); b.mass(g); b.modell('moebel/dose', { ton: f }); });
  b.bei(K.x0 + 0.2, 1.81, -0.72, () => tellerstapel(b, 7, 0.16)); b.bei(K.x0 + 0.19, 1.81, -0.2, () => { b.mass(0.85, 1.1, 1); b.modell('gastro/gn'); });
  // Das Warnschild steht dort, wo schon lange niemand mehr gewischt hat
  b.bei(-3.12, 0, 2.48, () => { b.drehY(0.5); b.modell('ausfahrt/warnschild'); }); b.bei(-2.74, 0.001, 2.55, () => { b.drehY(0.3); b.modell('ausfahrt/pfuetze'); });
}
function insel(b) {
  const x0 = -1.45, x1 = 1.45, z0 = 0.25, z1 = 1.15, top = 0.752, brett = S.brett1.h - top;
  for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) b.bei(x, 0, z, () => { b.modell('gastro/rolle'); b.bei(0, 0.098, 0, () => b.modell('gastro/stahlbein', { auf: { y: 0.55, rand: 0.12 } })); });
  liegend(b, 'stahlplatte', x0 + 0.05, z0 + 0.05, x1 - 0.05, z1 - 0.05, 0.275); b.mit(A.stahl).kasten(x0 + 0.05, 0.635, z0 + 0.05, x1 - 0.05, 0.702, z1 - 0.05, 0, '-y+y'); b.bei(0, 0.7, 0.7, () => b.modell('ausfahrt/blocktisch'));
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, top, S[id].z, () => { b.mass(0.74 / 0.82, brett / 0.045, 0.5 / 0.52); b.modell('moebel/schneidbrett'); });
  // Zitronenschnitze und Kartoffelsalat stehen fertig bereit
  b.bei(S.zitrone.x, top, S.zitrone.z, () => { b.in(() => { b.mass(0.94, 0.8, 1); b.modell('gastro/gn'); }); b.bei(0, 0.008, 0, () => b.modell('ausfahrt/zitronen')); });
  b.bei(S.kartoffelsalat.x, top, S.kartoffelsalat.z, () => { b.in(() => { b.mass(1.06, 1, 1.08); b.modell('gastro/gn'); }); b.modell('ausfahrt/salat'); });
  b.bei(0.36, top, 0.9, () => b.modell('gastro/salz'));
  // unten: Teller, ein Behälter, der rote Topf
  b.bei(-0.85, 0.275, 0.7, () => tellerstapel(b, 8, 0.17)); b.bei(-0.02, 0.275, 0.7, () => { b.drehY(P2); b.mass(1, 1.4, 1.2); b.modell('gastro/gn'); }); b.bei(0.8, 0.275, 0.7, () => { b.drehY(0.3); b.modell('gastro/kochtopf', { ton: T.rot }); });
  // ein Tuch, über die Kante gelegt
  b.bei(x1 - 0.2, top + 0.003, z1 + 0.001, () => b.modell('gastro/tuchrot')); b.bei(x1 - 0.2, top + 0.003, z1 - 0.12, () => { b.drehX(-P2); b.mass(1, 0.31, 0.3); b.modell('gastro/tuchrot'); });
}
/** Die Theke an der Durchreiche, von der Küche aus: hinten die Spüle, dann die Pässe und der Tellerstapel. Sie endet vor der Schwingtür */
function durchreicheK(b) {
  const x0 = 2.85, x1 = K.x1, z0 = K.z0, z1 = ENDE, sz = S.spuele.z, bx0 = x0 + 0.05, bx1 = x1 - 0.06, bz0 = sz - 0.37, bz1 = sz + 0.37, h = OY[0];
  b.mit(A.sockel).kasten(x0 + 0.06, 0, z0, x1, 0.1, z1 - 0.04, 0, '-y+y-z+x'); b.mit(A.stahl).flaeche([[x0, 0.1, z1], [x1, 0.1, z1], [x1, h - 0.04, z1], [x0, h - 0.04, z1]]);
  b.bei(x0, 0, 0, () => { b.drehY(-P2); stahlfront(b, z0, z1, 0.1, h - 0.04, 5, A.fuge); });
  // Die Platte mit dem Ausschnitt, darin das Becken: Beim Abwaschen schaut man hinein
  liegend(b, 'stahlplatte', x0 - 0.02, z0, x1, bz0, h, null, 0.08); liegend(b, 'stahlplatte', x0 - 0.02, bz1, x1, z1 + 0.02, h, null, 0.08); for (const [a, c] of [[x0 - 0.02, bx0 + 0.01], [bx1 - 0.01, x1]]) liegend(b, 'stahlplatte', a, bz0, c, bz1, h, null, 0.03);
  b.bei((bx0 + bx1) / 2, h, bz1 + 0.03, () => { b.drehX(-P2); b.modell('gastro/becken', { auf: { x: bx1 - bx0 + 0.06, y: bz1 - bz0 + 0.06, rand: 0.15, kern: 0.06 } }); });
  b.bei(x1 - 0.034, h, sz, () => { b.drehY(-P2); b.modell('gastro/hahn'); });
  // Wandbrett über der Spüle
  { const a = z0 + 0.05, c = O[0] - 0.2; b.bei(x1, 1.58, (a + c) / 2, () => { b.drehY(-P2); b.modell('gastro/wandbrett', { auf: { x: c - a, rand: 0.3 } }); }); b.bei(x1 - 0.18, 1.58, a + 0.3, () => tellerstapel(b, 9, 0.16)); b.bei(x1 - 0.18, 1.58, c - 0.27, () => { b.mass(0.9, 1.3, 1); b.modell('gastro/gn'); }); }
  b.bei(x0 - 0.041, 0.665, 0.45, () => { b.drehY(-P2); b.modell('gastro/tuchrot'); });      // hängt am Griff einer Tür
}
function kDecke(b) {
  const y = H + RAND; b.mit(A.decke).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]);
  for (const z of [-1.7, -0.1, 1.5, 3.1]) b.mit(A.holz).kasten(K.x0, y - 0.14, z - 0.08, K.x1, y, z + 0.08, 0.012);
}
/** Die Wand im Rücken der Kamera: Lieferantentür, Dienstplan, Spinde */
function kVorderwand(b) {
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    const t0 = -1.0, t1 = 0.1, th = 2.05, hz = [0, 1, -9], m = (t0 + t1) / 2;
    umRahmen(-K.x1, -K.x0, H, [[t0, t1, 0, th]], (p, q, u, o) => kacheln(b, [p, 0], [q, 0], u, o, hz)); b.mit(A.holz).kasten(-K.x1, H, 0, -K.x0, H + RAND, 0.07, 0.02);
    profil(b, t0, null, t1, th, T.gelb); b.bei(m, 0.005, -0.05, () => b.modell('gastro/stahltuer', { ton: T.petrol, auf: { x: t1 - t0, rand: 0.2, kern: 0.24 } })); b.bei(m, 0, 0.5, () => b.modell('gastro/fussmatte')); b.bei(m, th + 0.27, 0, () => b.modell('gastro/notausgang', { leucht: 0.5 }));
    b.bei(1.2, 1.5, 0, () => b.modell('ausfahrt/dienstplan'));      // Alle Zeilen ausser einer sind durchgestrichen
    for (let i = 0; i < 3; i++) b.bei(2.32 + i * 0.45, 0, 0, () => b.modell('gastro/spind', { ton: i === 1 ? T.petrolHell : T.petrol }));
    // Harasse mit leeren Flaschen
    for (const [x, y, f] of [[-2.2, 0, T.petrolHell], [-2.2, 0.3, T.rot], [-2.95, 0, T.gelb]]) b.bei(x, y, 0.24, () => { b.modell('gastro/harass', { ton: f }); if (x === -2.2 && !y) return; for (let i = 0; i < 6; i++) b.bei(-0.18 + (i % 3) * 0.18, 0.06, -0.09 + Math.floor(i / 3) * 0.18, () => { b.drehY(i * 1.7); b.modell('moebel/flasche', { ton: i % 2 ? 0x5a7a3a : 0x7a4a22 }); }); });
  });
}

// ============================================================ Gästebereich ============================================================
const TA = [-1.45, 0.35], TB = [1.45, 3.25], TZ = [-0.02, 0.72], FEN = [-3.9, 2.25, 0.92, 2.42], EIN = [2.6, 4.0];      // Tische; Fenster (x0, x1, y0, y1); Eingang von draussen (x0, x1)
export function saal(b) {
  kappe(b, G, H + RAND, { vorne: G.z1 + 0.16 });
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
  for (const x of [-2.0, 1.8]) b.bei(x, H - 0.02, -0.6, () => neonroehre(b, 1.8, RAND + 0.02));
}
function rueckwand(b, links) {
  const z = G.z0, hz = [0, 1, z - 9], [f0, f1, y0, y1] = FEN, th = 2.2, bank = 0.82;
  umRahmen(G.x0, G.x1, H, [[f0, f1, y0, y1], [EIN[0], EIN[1], 0, th]], (p, q, u, o) => kacheln(b, [p, z], [q, z], u, o, hz));
  b.mit(A.holz).kasten(G.x0, H, z, G.x1, H + RAND, z + 0.07, 0.02);
  // Fenster und Eingang: petrolgrüne Rahmen, im Fenster zwei Pfosten
  b.bei(0, 0, z, () => { profil(b, f0, y0, f1, y1, T.petrol); for (const t of [1, 2]) b.bei(f0 + ((f1 - f0) * t) / 3, y0 - 0.01, 0, () => b.modell('gastro/sprosse', { ton: T.petrol, auf: { y: y1 - y0 + 0.02, rand: 0.1 } })); profil(b, EIN[0], null, EIN[1], th, T.petrol, 0.12); });
  b.bei((EIN[0] + EIN[1]) / 2, 0, z + 0.44, () => b.modell('gastro/fussmatte', { auf: { x: 1.15, rand: 0.1 } }));
  // Fensterbank: ein langer Schrank mit Chromkante. Darauf die Torte, die niemand bestellt, und die Pflanze, die alle giessen und keiner mag
  b.mit(A.sockel).kasten(links, 0, z, f1 + 0.02, 0.09, z + 0.21, 0, '-y+y-z-x'); b.mit(A.petrol).kasten(links, 0.09, z, f1 + 0.05, bank - 0.03, z + 0.26, 0, '-y+y-z-x'); liegend(b, 'tischplatte', links, z, f1 + 0.08, z + 0.3, bank, T.creme);
  if (links < -3) b.bei(-2.95, bank, z + 0.16, () => { b.drehY(-0.3); b.modell('ausfahrt/rueeblitorte'); });
  b.bei(-0.9, bank, z + 0.17, () => {
    b.modell('ausfahrt/pflanzkasten'); const r = zufall(4), kern = (x, y, v, g, i) => b.bei(x, y, v, () => { b.mass(1, 0.8, 0.8); b.mit(i % 2 ? A.blatt : A.blattDunkel).kugel(g, 1, 0.18, i + 2); });
    for (let i = 0; i < 9; i++) kern(-0.36 + i * 0.09, 0.18 + r() * 0.06, (r() - 0.5) * 0.06, 0.085 + r() * 0.025, i);
    for (const [x, n] of [[-0.4, 4], [-0.22, 2], [0.12, 3], [0.33, 5], [0.42, 2]]) for (let j = 0; j < n; j++) kern(x + Math.sin(j * 1.3 + x * 9) * 0.035, 0.1 - j * 0.085, 0.13 + Math.min(j, 1) * 0.02, 0.05 - j * 0.004, j + 3);      // Ranken, die über die Kante hängen
  });
}
function rechteWand(b) {
  const x = G.x1, hr = [x + 9, 1, 0]; kacheln(b, [x, G.z0], [x, G.z1 + 0.16], 0, H, hr); b.mit(A.holzZ).kasten(x - 0.07, H, G.z0, x, H + RAND, G.z1 + 0.16, 0.02);
  b.bei(x, 0, 1.15, () => { b.drehY(-P2); b.modell('ausfahrt/automat'); b.bei(-0.19, 1.22, 0.722, () => b.modell('ausfahrt/auslage', { leucht: 0.4 })); });      // Getränkeautomat
  b.bei(3.86, 0, 2.35, () => { b.drehY(-P2); b.modell('gastro/abfalleimer', { ton: T.petrolHell }); });
}
/** Hinter dem Fenster: der Parkplatz im Regen, es dämmert schon. Der Reisecar ist nicht dabei: Er fährt im Spiel vor und wieder weg, auf einer Spur zwischen z − 4,4 und z − 6,9 */
function draussen(b) {
  const z = G.z0, weit = z - 13, L = -10, R = 13, r = zufall(5);
  b.mit(A.asphalt).flaeche([[L, -0.02, z], [R, -0.02, z], [R, -0.02, weit], [L, -0.02, weit]]);
  // Regenhimmel rundum, gegen den Boden hin heller. Davor im Dunst der Wald als Umriss, dann einzelne Tannen
  himmelsbogen(b, [L, weit, R, z], [[-0.5, 0x9aabb5], [1.6, 0x8b9eab], [3.2, 0x748a9d], [5.5, 0x5f758d], [9, 0x50657e]]);
  const rand = himmelsweg([L, weit, R, z], 0.42), h = rand.map((p, i) => 1.35 + Math.sin(i * 0.37 + p[0] * 0.2) * 0.3 + (i % 2 ? 0.5 : 0) + r() * 0.35); b.mit(A.ferne); for (let i = 0; i + 1 < rand.length; i++) { const [p, q] = [rand[i], rand[i + 1]]; b.weg([[p[0], -0.02, p[1]], [q[0], -0.02, q[1]], [q[0], h[i + 1], q[1]], [p[0], h[i], p[1]]], [p[0] * 2 - 1.5, 1, p[1] * 2 - z]); }
  for (let i = 0; i < 15; i++) { const x = -9.2 + i * 1.5 + r() * 0.7, h = 1.7 + r() * 1.7; b.mit(A.wald).bei(x, 0, weit + 0.75 + r() * 0.5, () => { b.dreh([[0.8, 0], [0.5, h * 0.5], [0, h]], 6); }); }
  // Leitplanke vor den Tannen, Striche auf der Fahrbahn, Lachen, in denen der Himmel steht
  b.mit(A.planke).kasten(L, 0.42, weit + 1.95, R, 0.68, weit + 2.0, 0, '-y'); for (let x = L + 1; x < R; x += 2.3) b.mit(A.eisen).kasten(x - 0.04, 0, weit + 1.88, x + 0.04, 0.6, weit + 1.95, 0, '-y');
  for (const [v, a] of [[z - 4.15, 0], [z - 7.05, 0.9]]) for (let x = L + a; x < R - 1; x += 2.5) b.mit(A.linie).flaeche([[x, -0.016, v + 0.06], [x + 1.3, -0.016, v + 0.06], [x + 1.3, -0.016, v - 0.06], [x, -0.016, v - 0.06]]);
  for (const [x, v, a, c, w0] of [[-2.5, z - 1.9, 0.85, 0.36, 0], [2.75, z - 2.5, 0.7, 0.34, 2], [-5.2, z - 3.2, 1.1, 0.42, 4], [4.7, z - 4.7, 1.3, 0.46, 1], [-0.6, z - 5.4, 1.0, 0.4, 3], [-7.4, z - 6.2, 1.2, 0.5, 5]]) b.mit(A.nass).flaeche(Array.from({ length: 14 }, (_, i) => { const w = -(i / 14) * Math.PI * 2, g = 1 + 0.2 * Math.sin(w * 2 + w0) + 0.13 * Math.sin(w * 3 + w0 * 2); return [x + Math.cos(w) * a * g, -0.013, v + Math.sin(w) * c * g]; }));
  b.bei(1.1, -0.02, z - 7.6, () => { b.modell('ausfahrt/laterne'); for (const x of [-0.62, 0.62]) b.mit(A.laterne).bei(x, 3.5, 0, () => { b.mass(1.3, 0.4, 0.9); b.kugel(0.12, 1, 0); }); });
  b.bei(-3.4, -0.02, z - 8.5, () => b.modell('ausfahrt/lastwagen'));      // steht seit gestern da
  // Vorne eine Zapfsäule auf ihrer Insel, weiter hinten das Dach der Tankstelle
  b.bei(0.72, 0, z - 3.1, () => { b.mit(A.beton).kasten(-0.75, -0.02, -0.4, 0.75, 0.1, 0.4, 0.02, '-y'); b.bei(0, 0.1, 0, () => { b.drehY(-0.25); b.modell('ausfahrt/zapfsaeule'); }); });
  b.mit(A.dach).kasten(4.5, 3.2, z - 11, 10.5, 3.5, z - 9.2, 0.02); for (const x of [5.2, 9.8]) b.mit(A.eisen).kasten(x - 0.1, 0, z - 10.2, x + 0.1, 3.2, z - 10, 0.01, '-y'); b.mit(A.rot).kasten(4.5, 3.26, z - 9.2, 10.5, 3.44, z - 9.17, 0);
}
/** Die linke Wand mit der Durchreiche, davor die Tablettschiene: hinten die Tabletts, vorne die Kasse */
function sLinks(b) {
  const x = G.x0, hl = [x - 9, 1, 0], x1 = -3.5, z0 = -2.3, z1 = ENDE, V = G.z1 + 0.16, h = 0.715;
  umRahmen(V, G.z0, H, [[T1, T0, 0, TH], [O[1], O[0], OY[0], OY[1]]], (p, q, u, o) => kacheln(b, [x, p], [x, q], u, o, hl)); b.mit(A.holzZ).kasten(x, H, G.z0, x + 0.07, H + RAND, V, 0.02);
  tuerrahmen(b, x, 1); lukenrahmen(b, x, 1);
  b.bei(x, 2.38, (O[0] + O[1]) / 2, () => { b.drehY(P2); b.modell('ausfahrt/tafel'); }); b.bei(x, 1.9, -2.2, () => { b.drehY(P2); b.modell('ausfahrt/passplakat'); });      // die Tafel über der Durchreiche, daneben die Passstrasse, zu der hier alle wollen
  // Unterbau und Schiene aus Rohren
  b.mit(A.sockel).kasten(x, 0, z0 + 0.03, x1 - 0.06, 0.1, z1 - 0.04, 0, '-y+y-x'); b.mit(A.stahl).kasten(x, 0.1, z0, x1, h - 0.04, z1, 0, '-y+y-x+x'); b.bei(x1, 0, 0, () => { b.drehY(P2); stahlfront(b, -z1, -z0, 0.1, h - 0.04, 5, A.fuge); });
  liegend(b, 'stahlplatte', x, z0 - 0.02, x1 + 0.02, z1 + 0.02, h, null, 0.08);
  for (const u of [-4.1, -3.97, -3.84, -3.71, -3.58]) b.mit(A.stahl).rohr([[u, 0.732, z0 + 0.02], [u, 0.732, z1 - 0.02]], 0.0145, 7); for (const z of [z0 + 0.04, -0.6, 0.6, z1 - 0.04]) b.mit(A.stahlDunkel).kasten(x + 0.04, h, z - 0.012, x1 - 0.04, 0.725, z + 0.012, 0, '-y');
  for (let i = 0; i < 9; i++) b.bei(S.luke1.x + (i * 13 % 5 - 2) * 0.003, 0.747 + i * 0.013, PL.SCHIENE.tabletts[1] + (i * 7 % 5 - 2) * 0.003, () => b.modell('schienentablett'));      // Tabletts, hinten
  // Kasse, vorne: Hier tippt jeder selbst
  const kz = PL.SCHIENE.kasseOrt[1]; liegend(b, 'stahlplatte', x + 0.03, kz - 0.38, x1 - 0.02, kz + 0.38, 0.762); b.bei(S.luke1.x - 0.04, 0.762, kz + 0.04, () => { b.drehY(P2); b.modell('ausfahrt/kasse'); });
}
/** Durch die Durchreiche sieht man die Wände der Küche (in den Massen der Küche). Ihre Theke ist dieselbe wie die Schiene hier: Die zeichnet der Gästebereich selbst */
function kuechenwand(b, x1 = K.x1) {      // x1: nur bis zur Wand des Gästebereichs. Bis K.x1 standen Rückwand, Vorderwand und Decke der Küche 75 cm weit im Gästebereich
  const hz = [0, 1, K.z0 - 9], hl = [K.x0 - 9, 1, 0]; kacheln(b, [K.x0, K.z0], [x1, K.z0], 0, H, hz); kacheln(b, [K.x0, VK], [K.x0, K.z0], 0, H, hl); b.mit(A.kachel).weg([[K.x0, 0, VK], [x1, 0, VK], [x1, H, VK], [K.x0, H, VK]], [0, 1, VK + 9]);
  b.mit(A.deckeHell).weg([[K.x0, H, K.z0], [x1, H, K.z0], [x1, H, VK], [K.x0, H, VK]], [0, 99, 0]);
}
/** Was die Küche durch die Durchreiche sonst noch vom Gästebereich sieht: dessen Vorderwand und Decke, nur von innen. Von oben schaut man durch beide hindurch */
function gastHuelle(b) {
  const V = G.z1, x0 = K.x1 - DX;      // x0: erst hinter der Küchenwand. Ab G.x0 ragten Decke und Vorderwand 75 cm in die Küche (Moritz: komische Fläche unter der Decke, doppelte Wand rechts der Tür)
  b.mit(A.kachel).weg([[x0, 0, V], [G.x1, 0, V], [G.x1, H, V], [x0, H, V]], [0, 1, V + 9]); b.mit(A.streifen).weg([[x0, 1.41, V - 0.004], [G.x1, 1.41, V - 0.004], [G.x1, 1.645, V - 0.004], [x0, 1.645, V - 0.004]], [0, 1, V + 9]);
  b.mit(A.deckeHell).weg([[x0, H, G.z0], [G.x1, H, G.z0], [G.x1, H, V], [x0, H, V]], [0, 99, 0]);
}
function sDecke(b) {
  const y = H + RAND, V = G.z1 + 0.16; b.mit(A.decke).weg([[G.x0, y, G.z0], [G.x1, y, G.z0], [G.x1, y, V], [G.x0, y, V]], [0, 99, 0]);
  for (const z of [-2.1, -0.6, 0.9, 2.4]) b.mit(A.holz).kasten(G.x0, y - 0.14, z - 0.08, G.x1, y, z + 0.08, 0.012);
}
/** Die Wand im Rücken der Kamera. Von oben schaut man hier hindurch */
function sVorderwand(b) {
  const z = G.z1, hz = [0, 1, z + 9];
  kacheln(b, [G.x0, z], [G.x1, z], 0, H, hz); b.mit(A.holz).kasten(G.x0, H, z - 0.07, G.x1, H + RAND, z, 0.02);
  b.bei(0, 0, z, () => {
    b.drehY(Math.PI);      // hier zeigt x nach links und z in den Raum
    b.bei(2.2, 1.62, 0, () => b.modell('ausfahrt/garderobe')); b.bei(-0.4, 0, 0, () => b.modell('ausfahrt/zeitungen')); b.bei(-2.6, 0, 0.2, () => b.modell('ausfahrt/schirmstaender'));
    for (const x of [0.62, 1.42]) b.bei(x, 0.12, 0, () => b.modell('gastro/heizkoerper', { ton: T.creme }));
  });
}
