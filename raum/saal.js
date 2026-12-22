// Der Speisesaal, nach den Konzeptbildern 2 und 6: Holz, Gold, roter Teppich, Nacht vor den Fenstern.
// Hinten in der Mitte kommen die Gäste herein. Vorne, unten im Bild, liegt die Küche: Schwingtür und Durchreiche.
import { F } from './farben.js';
import { RAUM, TISCH, STUHL, TISCHE, FLUEGEL, STATIONEN as S } from '../src/gemeinsam/grundriss.js';
import { aussen, ente, vase, rosen, leuchter, vorhang, kerze, knauf, topf, haengepfanne, nurIch } from './teile.js';
import { schrift } from './schrift.js';
import { stoff, MUSTER } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';

const R = RAUM.s, H = 3.3, P2 = Math.PI / 2, WAND = 0.16, V = R.z1 + WAND, LUKE = [1.16, 3.34];

export function saal(b) {
  boden(b); rueckwand(b); linkeWand(b); rechteWand(b); vorderwand(b);
  for (const id of TISCHE) b.bei(S[id].x, 0, S[id].z, () => tisch(b, S[id].nr));
  b.bei(FLUEGEL.x, 0, FLUEGEL.z, () => fluegel(b));
  b.bei(S.wein.x, 0, S.wein.z, () => weinwagen(b));
  aussen(b, R, H + 0.3, V);
  for (const x of [-2.5, 2.5]) b.bei(x, H + 0.35, -1.2, () => kronleuchter(b));
  b.bei(5.12, 0, -3.1, () => palme(b, 1)); b.bei(-5.12, 0, 2.95, () => palme(b, 5)); b.bei(5.12, 0, 2.95, () => palme(b, 8));
  nurIch(b, 2, decke); nurIch(b, 1, wandZurKueche); nurIch(b, 1, kuechenblick); nurIch(b, 2, (b) => b.mit(stoff(0xf3e6cf)).weg([[BLICK[0], BLICK[3], V], [BLICK[1], BLICK[3], V], [BLICK[1], BLICK[3], BLICK[2]], [BLICK[0], BLICK[3], BLICK[2]]], [0, 99, 0]));
}

// ---------- Nur in der Ich-Sicht: Von oben schaut man durch die Decke und über die Wand zur Küche hinweg ----------
const BLICK = [-1.75, 4.35, V + 2.4, 3.0];      // das Stück Küche hinter Tür und Durchreiche: von x, bis x, bis z, Höhe
/** Kassettendecke: Die Kronleuchter hängen mitten in ihrem Feld */
function decke(b) {
  const y = H + 0.3;
  b.mit(stoff(0x71402a, { muster: MUSTER.holzX })).weg([[R.x0, y, R.z0], [R.x1, y, R.z0], [R.x1, y, V], [R.x0, y, V]], [0, 99, 0]);
  for (const z of [-2.4, 0, 2.4]) b.mit(F.holzDunkel).kasten(R.x0, y - 0.15, z - 0.11, R.x1, y, z + 0.11, 0.012);
  for (const x of [-3.75, -1.25, 1.25, 3.75]) b.mit(stoff(0x5d2f1b, { muster: MUSTER.holzZ })).kasten(x - 0.11, y - 0.13, R.z0, x + 0.11, y, V, 0.012);
  for (const x of [-2.5, 2.5]) b.bei(x, y, -1.2, () => b.mit(F.gold).dreh([[0, -0.06], [0.12, -0.06], [0.3, -0.035], [0.36, -0.005]], 14));
}
/** Die Wand zur Küche in voller Höhe, mit den Öffnungen für Schwingtür und Durchreiche */
function wandZurKueche(b) {
  const t = R.tuerBreite / 2, q = t + 0.135, th = 2.1, l0 = -(LUKE[1] + 0.03), l1 = -(LUKE[0] - 0.03), y0 = 0.745, y1 = 1.95, hinten = -(WAND + 0.04);
  b.bei(0, 0, R.z1 - 0.02, () => {                    // einen Hauch vor dem Sockel, der im Blick von oben stehen bleibt
    b.drehY(Math.PI);                                 // hier zeigt x nach links (−x) und z in den Saal
    taefer(b, q, -R.x0, 4); taefer(b, -R.x1, l0, 2);
    const wand = (a, u, c, w) => b.flaeche([[a, u, 0], [c, u, 0], [c, w, 0], [a, w, 0]]);
    b.mit(stoff(0x8f4b29, { muster: MUSTER.holzX })); wand(-q, th + 0.06, q, H); wand(l1, 0, -q, H); wand(l0, y1, l1, H); wand(l0, 0, l1, y0);
    b.mit(F.holzDunkel).kasten(l0, H - 0.26, 0, q, H, 0.12, 0.02); b.mit(F.gold).kasten(l0, H - 0.29, 0, q, H - 0.255, 0.1, 0.008); b.mit(F.holz).kasten(l0, H, 0, q, H + 0.3, 0.2, 0.03); b.mit(F.gold).kasten(l0, H + 0.28, 0, q, H + 0.31, 0.22, 0.008);
    // Rahmen der Schwingtür: In der Ich-Sicht sind die Flügel mannshoch (welt.js)
    b.mit(F.gold); for (const [a, c] of [[t - 0.012, q], [-q, 0.012 - t]]) b.kasten(a, 0.94, hinten, c, th + 0.06, 0.01, 0.014); b.kasten(-q, th, hinten, q, th + 0.1, 0.03, 0.016);
    // Rahmen der Durchreiche
    b.kasten(l0 - 0.03, y0, hinten, l0 + 0.04, y1 + 0.07, 0.025, 0.012); b.kasten(l1 - 0.04, y0, hinten, l1 + 0.03, y1 + 0.07, 0.025, 0.012); b.kasten(l0 - 0.03, y1, hinten, l1 + 0.03, y1 + 0.07, 0.03, 0.014);
    for (const x of [1.56, 3.87, -3.93]) b.bei(x, 1.85, 0.02, () => leuchter(b));
  });
}
/** Was man durch Tür und Durchreiche von der Küche sieht: Kacheln, eine Zeile Schränke, Kupfer */
function kuechenblick(b) {
  const [x0, x1, z1, h] = BLICK;
  b.mit(F.kachel).weg([[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], [0, 1, z1 + 9]); b.weg([[x0, 0, V], [x0, 0, z1], [x0, h, z1], [x0, h, V]], [x0 - 9, 1, 0]); b.weg([[x1, 0, V], [x1, 0, z1], [x1, h, z1], [x1, h, V]], [x1 + 9, 1, 0]);
  b.mit(F.gruenDunkel).kasten(x0, 0, z1 - 0.62, x1, 0.07, z1, 0); b.mit(F.gruen).kasten(x0, 0.07, z1 - 0.68, x1, 0.69, z1, 0.006); b.mit(F.goldMatt).kasten(x0, 0.5, z1 - 0.69, x1, 0.525, z1 - 0.68, 0.003); b.mit(F.stein).kasten(x0, 0.69, z1 - 0.74, x1, 0.74, z1, 0.012);
  b.bei(0.2, 0.74, z1 - 0.36, () => topf(b, 0.2, 0.2)); b.bei(2.9, 0.74, z1 - 0.36, () => topf(b, 0.15, 0.15));
  b.mit(F.gold).kasten(1.0, 2.02, z1 - 0.09, 3.4, 2.06, z1 - 0.05, 0.008);
  [[1.3, 0.19], [1.9, 0.17], [2.5, 0.15], [3.05, 0.13]].forEach(([x, r]) => b.bei(x, 2.02, z1 - 0.07, () => { b.drehY(Math.PI); haengepfanne(b, r); }));
}

function boden(b) {
  const g = 1.0, B = 1.6, Z = [-3.0, 2.72];      // goldener Rahmen um den Mittelgang: halbe Breite, von hinten bis vorne
  b.mit(F.teppich);
  for (let x = R.x0; x < R.x1 - 0.01; x += g) for (let z = R.z0; z < R.z1 - 0.01; z += g) { const c = Math.min(R.x1, x + g), e = Math.min(R.z1, z + g); b.flaeche([[x, 0, e], [c, 0, e], [c, 0, z], [x, 0, z]]); }
  const y = 0.003, linie = (x0, z0, x1, z1) => b.flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
  b.mit(F.teppichGold);
  for (const [r, d] of [[0, 0.035], [0.13, 0.02]]) {
    const x0 = -B + r, x1 = B - r, z0 = Z[0] + r, z1 = Z[1] - r;
    for (let z = z0; z < z1; z += 0.5) { linie(x0, z, x0 + d, Math.min(z1, z + 0.5)); linie(x1 - d, z, x1, Math.min(z1, z + 0.5)); }
    for (let x = x0; x < x1 - 0.01; x += 0.5) { linie(x, z0, Math.min(x1, x + 0.5), z0 + d); linie(x, z1 - d, Math.min(x1, x + 0.5), z1); }
  }
  for (const x of [0.35 - B, B - 0.35]) for (const z of [Z[0] + 0.35, Z[1] - 0.35]) { const r = 0.13; linie(x - r, z - r, x + r, z - r + 0.02); linie(x - r, z + r - 0.02, x + r, z + r); linie(x - r, z - r, x - r + 0.02, z + r); linie(x + r - 0.02, z - r, x + r, z + r); }
}

/** Holztäfer mit Goldrahmen, Wand bei z=0 von x0 bis x1 */
function taefer(b, x0, x1, n) {
  const w = (x1 - x0) / n, holz = stoff(0x8f4b29, { muster: MUSTER.holzX }), hell = stoff(0x9c5530, { muster: MUSTER.holzX });
  b.mit(holz);
  for (let i = 0; i < n; i++) b.flaeche([[x0 + i * w, 0, 0], [x0 + (i + 1) * w, 0, 0], [x0 + (i + 1) * w, H, 0], [x0 + i * w, H, 0]]);
  b.mit(F.holzDunkel).kasten(x0, 0, 0, x1, 0.16, 0.05, 0.01); b.mit(F.goldMatt).kasten(x0, 0.9, 0, x1, 0.935, 0.045, 0.006); b.kasten(x0, 0.16, 0, x1, 0.175, 0.052, 0.003);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w + 0.1, c = x0 + (i + 1) * w - 0.1; if (c - a < 0.15) continue;
    b.mit(hell).kasten(a, 0.28, 0, c, 0.8, 0.018, 0.012); b.kasten(a, 1.06, 0, c, H - 0.4, 0.018, 0.012);
    b.mit(F.goldMatt).rahmen(a + 0.03, 1.1, c - 0.03, H - 0.44, 0.014, 0.022, 0.014, 0.004); b.rahmen(a + 0.03, 0.32, c - 0.03, 0.76, 0.014, 0.018, 0.012, 0.004);
  }
  b.mit(F.holzDunkel).kasten(x0, H - 0.26, 0, x1, H, 0.12, 0.02); b.mit(F.gold).kasten(x0, H - 0.29, 0, x1, H - 0.255, 0.1, 0.008); b.mit(F.holz).kasten(x0, H, 0, x1, H + 0.3, 0.2, 0.03); b.mit(F.gold).kasten(x0, H + 0.28, 0, x1, H + 0.31, 0.22, 0.008);
}

function rueckwand(b) {
  const t0 = -R.tuerBreite / 2, t1 = -t0, th = 2.12;
  b.bei(0, 0, R.z0, () => {
    taefer(b, R.x0, t0 - 0.5, 4); taefer(b, t1 + 0.5, R.x1, 4);
    const holz = stoff(0x8f4b29, { muster: MUSTER.holzX });
    b.mit(holz); for (const [a, c] of [[t0 - 0.5, t0], [t1, t1 + 0.5]]) b.flaeche([[a, 0, 0], [c, 0, 0], [c, H, 0], [a, H, 0]]);
    b.flaeche([[t0, th, 0], [t1, th, 0], [t1, H, 0], [t0, H, 0]]);
    b.mit(F.holzDunkel).kasten(t0 - 0.5, H - 0.26, 0, t1 + 0.5, H, 0.12, 0.02); b.mit(F.gold).kasten(t0 - 0.5, H - 0.29, 0, t1 + 0.5, H - 0.255, 0.1, 0.008); b.mit(F.holz).kasten(t0 - 0.5, H, 0, t1 + 0.5, H + 0.3, 0.2, 0.03);
    // Eingang für die Gäste: goldener Rahmen, dahinter der Windfang und die Nacht
    b.mit(F.gold).kasten(t0 - 0.13, 0, -0.06, t0, th + 0.02, 0.08, 0.018); b.kasten(t1, 0, -0.06, t1 + 0.13, th + 0.02, 0.08, 0.018); b.kasten(t0 - 0.13, th, -0.06, t1 + 0.13, th + 0.14, 0.08, 0.02);
    windfang(b, t1, th);
    // Schriftzug und Ente
    b.bei(0, 2.4, 0.05, () => { b.mit(F.gold); schrift(b, 'MUNCLER CUISINE', 0.235, 0.035, 0.07); });
    b.mit(F.gold).kasten(-0.75, 2.315, 0.03, 0.75, 2.327, 0.05, 0.003); b.bei(0, 2.321, 0.05, () => { b.drehZ(Math.PI / 4); b.kasten(-0.03, -0.03, -0.01, 0.03, 0.03, 0.02, 0.005); });
    b.bei(0, 2.94, 0.1, () => { b.mass(0.78); ente(b); });
    // Leuchter und Blumen
    for (const x of [-1.15, 1.15]) b.bei(x, 1.75, 0.02, () => leuchter(b)); for (const x of [-3.0, 4.75]) b.bei(x, 1.85, 0.02, () => leuchter(b));
    for (const x of [-1.45, 1.45]) b.bei(x, 0, 0.27, () => { b.mit(F.holz).kasten(-0.2, 0, -0.2, 0.2, 0.62, 0.2, 0.02); b.mit(F.holzDunkel).kasten(-0.24, 0.6, -0.24, 0.24, 0.67, 0.24, 0.015); b.kasten(-0.23, 0, -0.23, 0.23, 0.08, 0.23, 0.015); b.mit(F.goldMatt).rahmen(-0.14, 0.15, 0.14, 0.53, 0.196, 0.014, 0.012, 0.003); b.bei(0, 0.67, 0, () => { vase(b, 0.34, 0.15); b.bei(0, 0.45, 0, () => rosen(b, 0.25, 22, 4)); }); });
    b.bei(3.1, 1.95, 0.02, () => fuenfSterne(b)); b.bei(3.1, 0, 0, () => kredenz(b));
  });
}

/** Windfang hinter dem Eingang: roter Teppich, Glastüre, draussen die Stadt. t: halbe Breite der Öffnung, h: ihre Höhe */
function windfang(b, t, h) {
  const z = -1.8, w = 2.6, g = 0.9, holz = stoff(0x7a3f24, { muster: MUSTER.holzX });
  b.mit(F.teppich); for (let x = -w; x < w - 0.01; x += 0.65) for (const [a, c] of [[0, z / 2], [z / 2, z]]) b.flaeche([[x, 0, a], [x + 0.65, 0, a], [x + 0.65, 0, c], [x, 0, c]]);
  b.mit(holz); for (const [a, c] of [[-w, -g], [g, w]]) b.flaeche([[a, 0, z], [c, 0, z], [c, 2.7, z], [a, 2.7, z]]); b.flaeche([[-g, 2.1, z], [g, 2.1, z], [g, 2.7, z], [-g, 2.7, z]]);
  b.mit(F.goldMatt).rahmen(-g - 0.08, -0.08, g + 0.08, 2.18, z, 0.08, 0.05, 0.01);
  b.bei(0, 0, z, () => {
    stadt(b, 0, 12, 0); b.mit(stoff(0x2c2d55)).flaeche([[-2, -0.001, 0], [2, -0.001, 0], [2, -0.001, -1.2], [-2, -0.001, -1.2]]);
    b.mit(F.schwarzMatt); for (const x of [-0.45, 0, 0.45]) b.kasten(x - (x ? 0.014 : 0.03), 0, -0.02, x + (x ? 0.014 : 0.03), 2.1, 0.02, 0.003); for (const y of [0.42, 0.95, 1.5]) b.kasten(-g, y - 0.016, -0.02, g, y + 0.016, 0.02, 0.003);
    b.kasten(-g, 0, -0.02, g, 0.3, 0.02, 0.003); b.mit(F.gold).kasten(-g + 0.05, 0.04, 0.02, -0.05, 0.26, 0.03, 0.004); b.kasten(0.05, 0.04, 0.02, g - 0.05, 0.26, 0.03, 0.004);
    for (const x of [-0.1, 0.1]) b.rohr([[x, 0.78, 0.03], [x, 0.8, 0.07], [x, 1.14, 0.07], [x, 1.16, 0.03]], 0.016, 6);
    b.mit(F.schwarz).kasten(0.6, 0, -0.62, 0.64, 1.5, -0.58, 0.004); b.mit(F.licht).bei(0.62, 1.58, -0.6, () => b.kugel(0.085, 1, 0)); b.mit(F.schwarz).bei(0.62, 1.67, -0.6, () => b.zylinder(0.09, 0.02, 0.07, 8));      // Laterne
  });
  for (const s of [-1, 1]) b.bei(0, 0, -0.16, () => vorhang(b, s < 0 ? -t - 0.02 : 0.32, s < 0 ? -0.32 : t + 0.02, 0.03, h + 0.02, 1.0, s, 0.09));
}
/** Das Schild mit den fünf Sternen, auf das alle so stolz sind */
function fuenfSterne(b) {
  b.mit(F.gold).rahmen(-0.8, -0.24, 0.8, 0.24, 0, 0.07, 0.07, 0.016); b.mit(stoff(0x3a2420)).kasten(-0.75, -0.19, 0, 0.75, 0.19, 0.03, 0); b.mit(F.gold);
  for (let i = -2; i < 3; i++) b.bei(i * 0.27, -0.005, 0.032, () => { const p = Array.from({ length: 10 }, (_, k) => { const w = P2 + (k / 5) * Math.PI, q = k % 2 ? 0.05 : 0.115; return [Math.cos(w) * q, Math.sin(w) * q, 0]; }); for (let k = 0; k < 10; k++) b.flaeche([[0, 0, 0.035], p[k], p[(k + 1) % 10]]); });
}
/** Anrichte an der Rückwand mit Rosen, Kerzen und Servierglocken */
function kredenz(b) {
  b.mit(F.holzDunkel).kasten(-0.76, 0, 0, 0.76, 0.1, 0.4, 0.01); b.mit(F.holz).kasten(-0.74, 0.1, 0, 0.74, 0.72, 0.38, 0.01); b.mit(F.stein).kasten(-0.8, 0.72, 0, 0.8, 0.765, 0.43, 0.012); b.mit(F.gold).kasten(-0.805, 0.727, 0.42, 0.805, 0.757, 0.438, 0.005);
  for (let i = 0; i < 3; i++) { const a = -0.7 + i * 0.48; b.mit(F.goldMatt).rahmen(a, 0.16, a + 0.44, 0.66, 0.38, 0.018, 0.014, 0.003); knauf(b, a + 0.38, 0.5, 0.39); }
  b.bei(0, 0.765, 0.2, () => { vase(b, 0.2, 0.085); b.bei(0, 0.27, 0, () => rosen(b, 0.15, 14, 5)); });
  for (const x of [-0.3, 0.3]) b.bei(x, 0.765, 0.17, () => { b.mit(F.gold).dreh([[0.06, 0], [0.015, 0.03], [0.015, 0.13]], 10, { boden: true, deckel: true }); b.schieb(0, 0.13, 0); kerze(b, 0.13); });
  for (const x of [-0.57, 0.57]) b.bei(x, 0.765, 0.22, () => { b.mit(F.stahl).dreh([[0.165, 0], [0.165, 0.015], [0.15, 0.05], [0.11, 0.11], [0.05, 0.145], [0, 0.152]], 14, { boden: true }); b.mit(F.gold).bei(0, 0.172, 0, () => b.kugel(0.022, 1, 0)); });
}
/** Wand zur Küche: Sie steht zwischen Kamera und Saal. Darum ist sie auf Kniehöhe abgeschnitten, und man schaut darüber hinweg. */
function vorderwand(b) {
  const t = R.tuerBreite / 2, h = 0.3, d = WAND;
  b.bei(0, 0, R.z1, () => {
    for (const [a, c] of [[R.x0, -t - 0.12], [LUKE[1] + 0.03, R.x1]]) {
      b.mit(F.holzDunkel).kasten(a, 0, 0, c, h, d, 0); b.mit(F.kachel).flaeche([[a, 0.07, d + 0.002], [c, 0.07, d + 0.002], [c, h, d + 0.002], [a, h, d + 0.002]]); b.mit(F.gruenDunkel).kasten(a, 0, d, c, 0.07, d + 0.012, 0);
      b.mit(F.gold).kasten(a, h, -0.015, c, h + 0.025, d + 0.015, 0.006);
    }
    // Pfosten der Schwingtür (die Flügel bewegen sich, darum stehen sie in welt.js) und Schwelle
    for (const x of [-t - 0.06, t + 0.06]) { b.mit(F.gold).kasten(x - 0.06, 0, -0.02, x + 0.06, 0.9, d + 0.02, 0.016); b.kasten(x - 0.08, 0.9, -0.04, x + 0.08, 0.94, d + 0.04, 0.012); b.bei(x, 1.0, d / 2, () => b.kugel(0.07, 1, 0)); }
    b.mit(F.goldMatt).kasten(-t, -0.01, -0.01, t, 0.012, d + 0.01, 0.004);
    // Durchreiche: was in der Küche auf dem Pass steht, steht hier auf der Theke
    const [a, c] = LUKE, w = (c - a) / 3; b.mit(F.gruen).kasten(a, 0.05, -0.38, c, 0.69, d - 0.02, 0.01); b.mit(F.goldMatt); for (let i = 0; i < 3; i++) b.rahmen(a + i * w + 0.05, 0.12, a + (i + 1) * w - 0.05, 0.63, d - 0.022, 0.02, 0.014, 0.004);
    b.mit(F.stein).kasten(a - 0.03, 0.69, -0.43, c + 0.03, 0.745, d + 0.02, 0.012); b.mit(F.gold).kasten(a - 0.035, 0.7, d + 0.01, c + 0.035, 0.735, d + 0.032, 0.005); b.kasten(a - 0.035, 0.7, -0.442, c + 0.035, 0.735, -0.42, 0.005);
    b.bei(c - 0.11, 0.745, -0.24, () => { b.mit(F.holzDunkel).dose(0.085, 0.025, 14, 0.006); b.mit(F.gold).dreh([[0.07, 0.025], [0.07, 0.042], [0.055, 0.078], [0.022, 0.096], [0, 0.1]], 14); b.bei(0, 0.11, 0, () => b.kugel(0.016, 1, 0)); });
    // Ein Streifen Küchenboden. Nach aussen versinkt er im Dunkeln (siehe «vorne» in raum.js)
    const k = 0.8; for (let i = -4; i < 6; i++) for (let j = 0; j < 3; j++) b.mit((i + j) & 1 ? F.bodenGruen : F.bodenHell).flaeche([[i * k, 0, d + (j + 1) * k], [(i + 1) * k, 0, d + (j + 1) * k], [(i + 1) * k, 0, d + j * k], [i * k, 0, d + j * k]]);
  });
}

function linkeWand(b) {
  b.bei(R.x0, 0, 0, () => {
    b.drehY(P2);                                      // x zeigt nach hinten, z in den Raum
    taefer(b, 2.95, 3.6, 1); taefer(b, -0.1, 0.4, 1); taefer(b, -V, -2.95, 1);
    for (const m of [1.68, -1.52]) fenster(b, m, 1.22);
  });
}
/** Was man draussen sieht: Nachthimmel, Häuser, beleuchtete Fensterchen. m: Mitte, y0: ab dieser Höhe */
function stadt(b, m, samen, y0) {
  const r = zufall(samen), oben = y0 ? 2.75 : 2.3, s = (oben - y0) / 5;
  for (let i = 0; i < 5; i++) { const a = y0 + i * s, f = 0.6 + i * 0.12; b.mit(stoff([0.25 * f + 0.06, 0.24 * f + 0.02, 0.55 * f + 0.04], { leucht: 0.8 })).flaeche([[m - 1.9, a, -1.2], [m + 1.9, a, -1.2], [m + 1.9, a + s, -1.2], [m - 1.9, a + s, -1.2]]); }
  if (y0) b.flaeche([[m - 1.9, oben, -1.2], [m + 1.9, oben, -1.2], [m + 1.9, 3.15, -0.3], [m - 1.9, 3.15, -0.3]]);      // schräg zur Wand: Von oben sieht man sonst über das Täfer hinweg ein Stück Himmel
  for (let i = 0; i < 5; i++) {
    const x = m - 1.6 + i * 0.72, w = 0.5 + r() * 0.25, h = 1.35 + r() * 0.75;
    b.mit(F.nachtHaus).kasten(x, 0, -1.1, x + w, h, -0.9, 0); b.mit(stoff(0x30346a, { leucht: 0.3 })).prisma([[x - 0.03, h], [x + w + 0.03, h], [x + w * 0.8, h + 0.3], [x + w * 0.2, h + 0.3]], -1.1, -0.88);
    for (let k = 0; k < 5; k++) if (r() < 0.6) { const fx = x + 0.08 + (k % 2) * (w * 0.5), fy = 0.75 + Math.floor(k / 2) * 0.42; b.mit(F.fensterlicht).flaeche([[fx, fy, -0.89], [fx + 0.12, fy, -0.89], [fx + 0.12, fy + 0.18, -0.89], [fx, fy + 0.18, -0.89]]); }
  }
}
function fenster(b, m, hb) {
  const y0 = 0.5, yb = 2.1, y1 = yb + 0.95, n = 10, holz = stoff(0x8f4b29, { muster: MUSTER.holzX });
  const bogen = Array.from({ length: n + 1 }, (_, i) => { const w = Math.PI - (i / n) * Math.PI; return [m + Math.cos(w) * hb, yb + Math.sin(w) * (y1 - yb)]; });
  b.mit(holz); b.flaeche([[m - hb, 0, 0], [m + hb, 0, 0], [m + hb, y0, 0], [m - hb, y0, 0]]);
  for (let i = 0; i < n; i++) b.flaeche([[bogen[i][0], bogen[i][1], 0], [bogen[i + 1][0], bogen[i + 1][1], 0], [bogen[i + 1][0], H, 0], [bogen[i][0], H, 0]]);
  b.mit(F.holzDunkel).kasten(m - hb, H - 0.26, 0, m + hb, H, 0.12, 0.02); b.mit(F.holz).kasten(m - hb, H, 0, m + hb, H + 0.3, 0.2, 0.03);
  stadt(b, m, Math.round(m * 10 + 40), y0);
  b.mit(F.schwarzMatt).kasten(m - hb, y0, -0.03, m + hb, y0 + 0.05, 0.05, 0.006); b.kasten(m - 0.02, y0, -0.02, m + 0.02, y1, 0.02, 0.003);
  for (const x of [-0.62, 0.62]) b.kasten(m + x - 0.014, y0, -0.02, m + x + 0.014, yb + 0.75, 0.015, 0); for (const y of [1.05, 1.6, yb]) b.kasten(m - hb, y - 0.014, -0.02, m + hb, y + 0.014, 0.015, 0);
  b.rohr(bogen.map(([x, y]) => [x, y, 0]), 0.035, 5);
  vorhang(b, m - hb - 0.28, m - 0.1, 0.06, H - 0.2, 1.15, -1); vorhang(b, m + 0.1, m + hb + 0.28, 0.06, H - 0.2, 1.15, 1);
  b.mit(F.rotDunkel); for (let i = 0; i < 4; i++) { const a = m - hb - 0.25 + i * (hb * 2 + 0.5) / 4, w = (hb * 2 + 0.5) / 4; b.flaeche([[a, H - 0.2, 0.2], [a + w * 0.15, H - 0.45, 0.24], [a + w * 0.5, H - 0.58, 0.27], [a + w * 0.85, H - 0.45, 0.24], [a + w, H - 0.2, 0.2]]); }
  b.mit(F.gold).kasten(m - hb - 0.35, H - 0.22, 0.04, m + hb + 0.35, H - 0.15, 0.3, 0.01);
}

function rechteWand(b) {
  b.bei(R.x1, 0, 0, () => {
    b.drehY(-P2); taefer(b, R.z0, V, 6);              // x zeigt nach vorne, z in den Raum
    // Bild der Gründer-Ente
    b.bei(-0.75, 1.85, 0.03, () => { b.mit(F.gold).rahmen(-0.5, -0.62, 0.5, 0.62, 0, 0.1, 0.08, 0.02); b.mit(stoff(0x3a2420)).kasten(-0.42, -0.54, 0, 0.42, 0.54, 0.03, 0); b.bei(0.02, -0.03, 0.06, () => { b.mass(1.05); ente(b, F.gold, false); }); });
    for (const x of [-2.2, 0.65, 3.2]) b.bei(x, 1.8, 0.02, () => leuchter(b));
  });
}

function tisch(b, nr) {
  b.mit(F.holzDunkel).zylinder(0.3, 0.2, 0.06, 10); 
  const n = 48, p = (i, r, y, w) => { const a = (i / n) * Math.PI * 2, q = r * (1 + w * Math.cos(a * 12) + w * 0.5 * Math.cos(a * 5 + nr)); return [Math.cos(a) * q, y, -Math.sin(a) * q]; };
  b.mit(F.tuch); const ringe = [[0.665, 0.14, 0.05], [0.635, 0.36, 0.034], [0.612, 0.58, 0.014], [0.6, TISCH - 0.02, 0.003], [0.585, TISCH, 0]];
  for (let j = 1; j < 5; j++) for (let i = 0; i < n; i++) { const [r0, y0, w0] = ringe[j - 1], [r1, y1, w1] = ringe[j]; b.flaeche([p(i, r0, y0, w0), p(i + 1, r0, y0, w0), p(i + 1, r1, y1, w1)]); b.flaeche([p(i, r0, y0, w0), p(i + 1, r1, y1, w1), p(i, r1, y1, w1)]); }
  b.flaeche(Array.from({ length: n }, (_, i) => p(i, 0.585, TISCH, 0)));
  b.bei(0, TISCH, 0, () => {
    b.bei(-0.36, 0, 0.2, () => lampe(b)); b.bei(-0.4, 0, -0.02, () => { vase(b, 0.12, 0.055); b.bei(0, 0.165, 0, () => rosen(b, 0.085, 9, nr)); });      // links: Vor dem Weinglas (rechts hinten, GLASORT in welt.js) bleibt frei, dort schaut man beim Einschenken hin
    b.mit(F.gold); for (const [x, l] of [[-0.35, 0.2], [0.29, 0.2]]) b.kasten(x - 0.008, 0, -0.33, x + 0.008, 0.008, -0.33 + l, 0.002);
    b.mit(stoff(0xe9d9c0)).kasten(-0.47, 0, -0.3, -0.39, 0.02, -0.12, 0.006);
  });
  b.bei(0, 0, -STUHL, () => stuhl(b)); 
}
export function lampe(b) {
  b.mit(F.gold).dreh([[0.06, 0], [0.062, 0.015], [0.018, 0.035], [0.022, 0.07], [0.012, 0.1], [0.012, 0.17]], 10, { boden: true, deckel: true });
  b.mit(F.lichtWeich).dreh([[0.1, 0.14], [0.055, 0.27]], 10, { deckel: true }); b.dreh([[0.09, 0.142], [0.1, 0.14]], 10);
}
export function weinglas(b, wein = true) {
  b.mit(F.weiss).dreh([[0.032, 0], [0.032, 0.005], [0.005, 0.012], [0.005, 0.07]], 8, { boden: true, deckel: true });
  b.mit(wein ? stoff(0xf3c344, { art: 'glanz', leucht: 0.25 }) : F.weiss).dreh([[0.005, 0.07], [0.034, 0.1], [0.034, 0.13]], 8, { deckel: true }); b.mit(F.weiss).dreh([[0.034, 0.13], [0.03, 0.16], [0.028, 0.16], [0.031, 0.13]], 8);      // mit Innenseite: Von hinten war der Rand unsichtbar (Moritz)
}
function stuhl(b) {
  b.mit(F.gold); for (const x of [-0.2, 0.2]) { b.rohr([[x, 0, 0.18], [x, 0.4, 0.18]], 0.022, 5); b.rohr([[x * 1.05, 0, -0.24], [x, 0.42, -0.18], [x, 1.0, -0.25]], 0.025, 5); }
  b.kasten(-0.25, 0.38, -0.22, 0.25, 0.43, 0.22, 0.012); b.mit(F.rot).kasten(-0.23, 0.42, -0.2, 0.23, 0.49, 0.2, 0.025);
  const bo = []; for (let i = 0; i <= 8; i++) { const w = Math.PI - (i / 8) * Math.PI; bo.push([Math.cos(w) * 0.22, 1.0 + Math.sin(w) * 0.17, -0.25 - Math.sin(w) * 0.015]); } b.mit(F.gold).rohr(bo, 0.028, 5); b.rohr([[-0.2, 0.6, -0.2], [0.2, 0.6, -0.2]], 0.02, 5);
  b.mit(F.rot); const u = [[-0.19, 0.6], [0.19, 0.6], [0.2, 1.0], [0.14, 1.12], [0, 1.16], [-0.14, 1.12], [-0.2, 1.0]]; b.in(() => { b.schieb(0, 0, -0.245); b.prisma(u, -0.02, 0.04, 0.02); });
}

function fluegel(b) {
  b.drehY(FLUEGEL.dreh); b.mit(F.schwarz);
  // Grundriss des Flügels: Tasten vorne links, geschwungene Seite rechts
  const u = [[-0.75, 0.5], [-0.75, -0.62], [-0.45, -0.95], [0.05, -0.98], [0.3, -0.6], [0.55, -0.1], [0.75, 0.05], [0.75, 0.5]].map(([x, z]) => [x, -z]);
  b.in(() => { b.schieb(0, 0.62, 0); b.drehX(-P2); b.prisma(u.slice().reverse().map((p) => p), 0, 0.2, 0.01); });
  b.in(() => { b.schieb(-0.75, 0.86, 0); b.drehZ(0.75); b.schieb(0.75, 0, 0); b.drehX(-P2); b.prisma(u.slice().reverse(), 0, 0.03, 0.006); });
  b.mit(F.gold).rohr([[0.35, 0.82, -0.2], [0.18, 1.45, -0.2]], 0.012, 5);
  b.mit(F.schwarz).kasten(-0.78, 0.62, 0.48, 0.78, 0.7, 0.78, 0.015); b.kasten(-0.78, 0.7, 0.48, -0.7, 0.8, 0.78, 0.01); b.kasten(0.7, 0.7, 0.48, 0.78, 0.8, 0.78, 0.01);
  b.mit(F.weiss).kasten(-0.69, 0.7, 0.55, 0.69, 0.725, 0.77, 0.004); b.mit(F.schwarz); for (let i = 0; i < 24; i++) if (![2, 6].includes(i % 7)) b.kasten(-0.66 + i * 0.056, 0.725, 0.55, -0.635 + i * 0.056, 0.742, 0.68, 0.002);
  b.mit(F.weiss); b.in(() => { b.schieb(0, 0.84, 0.36); b.drehX(-0.25); b.kasten(-0.2, 0, 0, 0, 0.26, 0.01, 0); b.kasten(0.005, 0, 0, 0.2, 0.26, 0.01, 0); });
  for (const [x, z] of [[-0.62, 0.5], [0.62, 0.5], [-0.2, -0.75]]) b.bei(x, 0, z, () => { b.mit(F.schwarz).dreh([[0.035, 0], [0.04, 0.1], [0.065, 0.62]], 6, { boden: true }); });
  b.bei(0, 0, FLUEGEL.hocker, () => { b.mit(F.schwarz).kasten(-0.3, 0.36, -0.15, 0.3, 0.42, 0.15, 0.01); b.mit(F.rot).kasten(-0.28, 0.42, -0.14, 0.28, 0.47, 0.14, 0.02); for (const x of [-0.25, 0.25]) for (const z of [-0.11, 0.11]) b.mit(F.schwarz).kasten(x - 0.02, 0, z - 0.02, x + 0.02, 0.37, z + 0.02, 0.004); });
}

function kronleuchter(b) {
  b.mit(F.goldMatt).zylinder(0.014, 0.014, -0.35, 6); b.schieb(0, -0.78, 0);
  b.mit(F.gold).dreh([[0.02, 0.43], [0.06, 0.4], [0.03, 0.34], [0.09, 0.26], [0.1, 0.24]], 10, { deckel: true });
  b.mit(F.lichtWeich).dreh([[0.13, 0.24], [0.17, 0.14], [0.36, 0.0]].reverse(), 14, {}); b.dreh([[0, -0.24], [0.16, -0.22], [0.36, -0.1], [0.44, 0]], 14);
  b.mit(F.gold).dreh([[0.43, -0.03], [0.46, -0.02], [0.46, 0.03], [0.43, 0.04]], 16); b.dreh([[0.11, 0.22], [0.14, 0.22], [0.14, 0.26], [0.11, 0.26]], 14);
  for (let i = 0; i < 8; i++) b.in(() => { b.drehY((i / 8) * Math.PI * 2); b.mit(F.gold).rohr([[0.14, 0.24, 0], [0.18, 0.14, 0], [0.37, 0.005, 0]], 0.008, 4); b.rohr([[0.44, -0.005, 0], [0.36, -0.1, 0], [0.16, -0.225, 0], [0.02, -0.25, 0]], 0.008, 4); if (i % 2) { b.schieb(0.5, 0.02, 0); kerze(b, 0.07); } });
  b.mit(F.gold).bei(0, -0.28, 0, () => b.kugel(0.04, 1, 0));
}

function weinwagen(b) {
  b.drehY(-P2);
  b.mit(F.gold); for (const x of [-0.42, 0.42]) for (const z of [-0.28, 0.28]) { b.rohr([[x, 0.1, z], [x, 0.78, z]], 0.018, 5); b.bei(x, 0.06, z, () => b.kugel(0.05, 1, 0)); }
  b.mit(F.holz).kasten(-0.46, 0.7, -0.32, 0.46, 0.745, 0.32, 0.01); b.kasten(-0.44, 0.28, -0.3, 0.44, 0.32, 0.3, 0.01); b.mit(F.gold).kasten(-0.47, 0.7, 0.315, 0.47, 0.75, 0.335, 0.006); b.kasten(-0.47, 0.7, -0.335, 0.47, 0.75, -0.315, 0.006);
  const flasche = (x, z, f) => b.bei(x, 0.745, z, () => { b.mass(1.2); b.mit(stoff(f, { art: 'glanz' })).dreh([[0.039, 0], [0.041, 0.012], [0.041, 0.16], [0.032, 0.2], [0.016, 0.235], [0.0145, 0.32]], 10, { boden: true, deckel: true }); b.mit(F.creme).dreh([[0.042, 0.045], [0.042, 0.135]], 10); b.mit(F.gold).dreh([[0.017, 0.28], [0.017, 0.325]], 8, { deckel: true }); });      // so gross wie die Flasche, die man davon wegträgt (geraete.js: FLASCHE)
  flasche(-0.32, -0.14, 0x27532f); flasche(-0.18, -0.17, 0x5b1420); flasche(-0.05, -0.14, 0x27532f); flasche(-0.3, 0.05, 0x5b1420);
  for (const [x, z] of [[0.12, -0.12], [0.24, -0.06], [0.36, -0.14], [0.16, 0.08], [0.32, 0.1]]) b.bei(x, 0.745, z, () => weinglas(b));
  for (let i = 0; i < 6; i++) b.bei(-0.3 + i * 0.12, 0.35, 0, () => { b.drehX(P2); b.mit(stoff(i % 2 ? 0x27532f : 0x5b1420, { art: 'glanz' })).dreh([[0.045, -0.2], [0.047, 0], [0.018, 0.08], [0.016, 0.16]], 8, { boden: true, deckel: true }); });
}

function palme(b, samen) {
  const r = zufall(samen); vase(b, 0.42, 0.2);
  for (let i = 0; i < 13; i++) b.bei(0, 0.42, 0, () => {
    b.drehY(i * 2.4); const l = 0.5 + r() * 0.35, steil = 0.5 + r() * 0.7; b.mit(i % 2 ? F.blatt : F.blattDunkel);
    let p = [0, 0, 0], w = 0.9 + steil * 0.5; const k = []; for (let j = 0; j < 5; j++) { k.push(p); p = [p[0] + Math.cos(w) * l * 0.25, p[1] + Math.sin(w) * l * 0.25, 0]; w -= 0.48; }
    for (let j = 1; j < 5; j++) { const a = k[j - 1], c = k[j], ba = [0.02, 0.07, 0.085, 0.06][j - 1], bc = [0.07, 0.085, 0.06, 0.0][j - 1]; for (const s of [1, -1]) { const q = [[a[0], a[1] + 0.012, 0], [c[0], c[1] + 0.012, 0], [c[0], c[1], s * bc], [a[0], a[1], s * ba]]; b.weg(j === 4 ? [q[0], q[1], q[3]] : q, [a[0], a[1] - 1, 0]); } }
  });
}
