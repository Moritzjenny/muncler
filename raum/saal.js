// Der Speisesaal, nach den Konzeptbildern 2 und 6: Holz, Gold, roter Teppich, Nacht vor den Fenstern.
// Hinten in der Mitte kommen die Gäste herein. Vorne, unten im Bild, liegt die Küche: Schwingtür und Durchreiche.
import { F } from './farben.js';
import { RAUM, TISCH, STUHL, TISCHE, FLUEGEL, STATIONEN as S } from '../src/gemeinsam/grundriss.js';
import { kappe, ente, vase, rosen, leuchter, vorhang, kerze, flamme, flasche, topf, haengepfanne, nurIch, tuerrahmen, fuellungen } from './teile.js';
import { schrift } from './schrift.js';
import { stoff, MUSTER } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';

const WAND_HOLZ = stoff(0x8f4b29, { muster: MUSTER.holzZ });
const R = RAUM.s, H = 3.3, P2 = Math.PI / 2, WAND = 0.16, V = R.z1 + WAND, LUKE = [1.16, 3.34];

export function saal(b) {
  boden(b); rueckwand(b); linkeWand(b); rechteWand(b); vorderwand(b);
  for (const id of TISCHE) b.bei(S[id].x, 0, S[id].z, () => tisch(b, S[id].nr));
  b.bei(FLUEGEL.x, 0, FLUEGEL.z, () => fluegel(b));
  b.bei(S.wein.x, 0, S.wein.z, () => weinwagen(b));
  kappe(b, R, H + 0.3, { vorne: V });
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
  for (const x of [-3.75, -1.25, 1.25, 3.75]) b.mit(stoff(0x5d2f1b, { muster: MUSTER.holzL })).kasten(x - 0.11, y - 0.13, R.z0, x + 0.11, y, V, 0.012);
  for (const x of [-2.5, 2.5]) b.bei(x, y, -1.2, () => b.modell('cuisine/rosette'));
}
/** Die Wand zur Küche in voller Höhe, mit den Öffnungen für Schwingtür und Durchreiche */
function wandZurKueche(b) {
  const t = R.tuerBreite / 2, q = t + 0.135, th = 2.1, l0 = -(LUKE[1] + 0.03), l1 = -(LUKE[0] - 0.03), y0 = 0.745, y1 = 1.95, hinten = -(WAND + 0.04);
  b.bei(0, 0, R.z1 - 0.02, () => {                    // einen Hauch vor dem Sockel, der im Blick von oben stehen bleibt
    b.drehY(Math.PI);                                 // hier zeigt x nach links (−x) und z in den Saal
    taefer(b, q, -R.x0, 4); taefer(b, -R.x1, l0, 2);
    const wand = (a, u, c, w) => b.flaeche([[a, u, 0], [c, u, 0], [c, w, 0], [a, w, 0]]);
    b.mit(WAND_HOLZ); wand(-q, th + 0.06, q, H); wand(l1, 0, -q, H); wand(l0, y1, l1, H); wand(l0, 0, l1, y0);
    gesims(b, l0, q);
    // Rahmen der Schwingtür: In der Ich-Sicht sind die Flügel mannshoch (welt.js)
    b.bei(0, 0, 0.012, () => tuerrahmen(b, -t, t, th)); b.mit(F.goldMatt); for (const s of [-1, 1]) b.kasten(Math.min(s * t, s * (t + 0.1)), 0.94, hinten, Math.max(s * t, s * (t + 0.1)), th + 0.06, 0, 0); b.kasten(-q, th, hinten, q, th + 0.06, 0, 0);
    // Rahmen der Durchreiche
    b.bei(0, 0, 0.004, () => tuerrahmen(b, l0 + 0.03, l1 - 0.03, y1 - 0.02, y0 - 0.02)); b.mit(F.goldMatt); for (const x of [l0, l1]) b.kasten(x - 0.02, y0, hinten, x + 0.02, y1, 0, 0); b.kasten(l0, y1 - 0.02, hinten, l1, y1 + 0.02, 0, 0);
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
export function taefer(b, x0, x1, n) {
  const w = (x1 - x0) / n; b.mit(WAND_HOLZ); for (let i = 0; i < n; i++) b.flaeche([[x0 + i * w, 0, 0], [x0 + (i + 1) * w, 0, 0], [x0 + (i + 1) * w, H, 0], [x0 + i * w, H, 0]]);
  for (let i = 0; i < n; i++) if (w > 0.35) for (const [u, o] of [[0.27, 0.8], [1.05, H - 0.38]]) b.bei(x0 + (i + 0.5) * w, u + 0.5, 0, () => b.modell('cuisine/feld', { auf: { x: w - 0.2, y: o - u, rand: 0.14 } }));
  const m = Math.max(1, Math.round(x1 - x0)), l = (x1 - x0) / m; for (let i = 0; i < m; i++) b.bei(x0 + (i + 0.5) * l, 0, 0, () => { b.mass(l, 1, 1); b.modell('cuisine/leisten'); });
  gesims(b, x0, x1);
}
/** Das Gesims oben an der Wand, von x0 bis x1 in Stücken von rund einem Meter */
export function gesims(b, x0, x1, y = H) { const m = Math.max(1, Math.round(x1 - x0)), l = (x1 - x0) / m; for (let i = 0; i < m; i++) b.bei(x0 + (i + 0.5) * l, y, 0, () => { b.mass(l, 1, 1); b.modell('cuisine/gesims'); }); }

function rueckwand(b) {
  const t0 = -R.tuerBreite / 2, t1 = -t0, th = 2.12;
  b.bei(0, 0, R.z0, () => {
    taefer(b, R.x0, t0 - 0.5, 4); taefer(b, t1 + 0.5, R.x1, 4);
    const holz = WAND_HOLZ;
    b.mit(holz); for (const [a, c] of [[t0 - 0.5, t0], [t1, t1 + 0.5]]) b.flaeche([[a, 0, 0], [c, 0, 0], [c, H, 0], [a, H, 0]]);
    b.flaeche([[t0, th, 0], [t1, th, 0], [t1, H, 0], [t0, H, 0]]);
    gesims(b, t0 - 0.5, t1 + 0.5);
    // Eingang für die Gäste: goldener Rahmen, dahinter der Windfang und die Nacht
    tuerrahmen(b, t0, t1, th);
    windfang(b, t1, th);
    // Schriftzug und Ente
    b.bei(0, 2.4, 0.05, () => { b.mit(F.gold); schrift(b, 'MUNCLER CUISINE', 0.235, 0.035, 0.07); });
    b.mit(F.gold).kasten(-0.75, 2.315, 0.03, 0.75, 2.327, 0.05, 0.003); b.bei(0, 2.321, 0.05, () => { b.drehZ(Math.PI / 4); b.kasten(-0.03, -0.03, -0.01, 0.03, 0.03, 0.02, 0.005); });
    b.bei(0, 2.94, 0.1, () => { b.mass(0.78); ente(b); });
    // Leuchter und Blumen
    for (const x of [-1.15, 1.15]) b.bei(x, 1.75, 0.02, () => leuchter(b)); for (const x of [-3.0, 4.75]) b.bei(x, 1.85, 0.02, () => leuchter(b));
    for (const x of [-1.45, 1.45]) b.bei(x, 0, 0.27, () => { b.modell('cuisine/sockel'); b.bei(0, 0.67, 0, () => { vase(b, 0.34, 0.15); b.bei(0, 0.45, 0, () => rosen(b, 0.25, 4)); }); });
    b.bei(3.1, 1.95, 0.02, () => fuenfSterne(b)); b.bei(3.1, 0, 0, () => kredenz(b));
  });
}

/** Windfang hinter dem Eingang: roter Teppich, Glastüre, draussen die Stadt. t: halbe Breite der Öffnung, h: ihre Höhe */
function windfang(b, t, h) {
  const z = -1.8, w = 2.6, g = 0.9, holz = stoff(0x7a3f24, { muster: MUSTER.holzX });
  b.mit(F.teppich); for (let x = -w; x < w - 0.01; x += 0.65) for (const [a, c] of [[0, z / 2], [z / 2, z]]) b.flaeche([[x, 0, a], [x + 0.65, 0, a], [x + 0.65, 0, c], [x, 0, c]]);
  b.mit(holz); for (const [a, c] of [[-w, -g], [g, w]]) b.flaeche([[a, 0, z], [c, 0, z], [c, 2.7, z], [a, 2.7, z]]); b.flaeche([[-g, 2.1, z], [g, 2.1, z], [g, 2.7, z], [-g, 2.7, z]]);
  b.bei(0, 0, z, () => tuerrahmen(b, -g, g, 2.1));
  b.bei(0, 0, z, () => {
    stadt(b, 0, 12, 0); b.mit(stoff(0x2c2d55)).flaeche([[-2, -0.001, 0], [2, -0.001, 0], [2, -0.001, -1.2], [-2, -0.001, -1.2]]);
    b.mit(F.schwarzMatt); for (const x of [-0.45, 0, 0.45]) b.kasten(x - (x ? 0.014 : 0.03), 0, -0.02, x + (x ? 0.014 : 0.03), 2.1, 0.02, 0.003); for (const y of [0.42, 0.95, 1.5]) b.kasten(-g, y - 0.016, -0.02, g, y + 0.016, 0.02, 0.003);
    b.kasten(-g, 0, -0.02, g, 0.3, 0.02, 0.003); b.mit(F.gold).kasten(-g + 0.05, 0.04, 0.02, -0.05, 0.26, 0.03, 0.004); b.kasten(0.05, 0.04, 0.02, g - 0.05, 0.26, 0.03, 0.004);
    for (const x of [-0.1, 0.1]) b.rohr([[x, 0.78, 0.03], [x, 0.8, 0.07], [x, 1.14, 0.07], [x, 1.16, 0.03]], 0.016, 6);
    b.mit(F.schwarz).kasten(0.6, 0, -0.62, 0.64, 1.5, -0.58, 0.004); b.mit(F.licht).bei(0.62, 1.58, -0.6, () => b.kugel(0.085, 1, 0)); b.mit(F.schwarz).bei(0.62, 1.67, -0.6, () => b.zylinder(0.09, 0.02, 0.07, 8));      // Laterne
  });
  for (const s of [-1, 1]) b.bei(0, 0, -0.16, () => vorhang(b, s < 0 ? -t - 0.02 : 0.32, s < 0 ? -0.32 : t + 0.02, 0.01, h + 0.02, s));
}
/** Das Schild mit den fünf Sternen, auf das alle so stolz sind */
function fuenfSterne(b) { b.modell('cuisine/sternenschild'); }
/** Anrichte an der Rückwand mit Rosen, Kerzen und Servierglocken */
function kredenz(b) {
  b.modell('cuisine/kredenz');
  b.bei(0, 0.765, 0.2, () => { vase(b, 0.2, 0.085); b.bei(0, 0.27, 0, () => rosen(b, 0.15, 5)); });
  for (const x of [-0.3, 0.3]) b.bei(x, 0.765, 0.17, () => { b.mass(1.25, 1.7, 1.25); kerze(b); });
  for (const x of [-0.57, 0.57]) b.bei(x, 0.765, 0.22, () => b.modell('cuisine/servierglocke'));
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
    for (const x of [-t - 0.06, t + 0.06]) b.bei(x, 0, d / 2, () => { b.mass(1, 1, 1.35); b.modell('cuisine/pfosten'); });
    b.mit(F.goldMatt).kasten(-t, -0.01, -0.01, t, 0.012, d + 0.01, 0.004);
    // Durchreiche: was in der Küche auf dem Pass steht, steht hier auf der Theke
    const [a, c] = LUKE, s = d - 0.04; b.mit(F.gruen).kasten(a, 0.05, -0.38, c, 0.69, s, 0.01); fuellungen(b, a + 0.02, c - 0.02, 0.1, 0.65, s, 3); b.bei(0, 0, -0.38, () => { b.drehY(Math.PI); fuellungen(b, -c + 0.02, -a - 0.02, 0.1, 0.65, 0, 3); });
    b.mit(F.stein).kasten(a - 0.03, 0.69, -0.43, c + 0.03, 0.745, d + 0.02, 0.012); b.mit(F.gold).kasten(a - 0.035, 0.7, d + 0.01, c + 0.035, 0.735, d + 0.032, 0.005); b.kasten(a - 0.035, 0.7, -0.442, c + 0.035, 0.735, -0.42, 0.005);
    b.bei(c - 0.11, 0.745, -0.24, () => { b.mass(0.72); b.modell('moebel/tischglocke'); });
    // Ein Streifen Küchenboden. Nach aussen versinkt er im Dunkeln (siehe «vorne» in raum.js)
    const k = 0.8; for (let i = -4; i < 6; i++) for (let j = 0; j < 3; j++) b.mit((i + j) & 1 ? F.bodenGruen : F.bodenHell).flaeche([[i * k, 0, d + (j + 1) * k], [(i + 1) * k, 0, d + (j + 1) * k], [(i + 1) * k, 0, d + j * k], [i * k, 0, d + j * k]]);
  });
}

function linkeWand(b) {
  b.bei(R.x0, 0, 0, () => {
    b.drehY(P2);                                      // x zeigt nach hinten, z in den Raum
    taefer(b, 2.9, 3.6, 1); taefer(b, -0.3, 0.46, 1); taefer(b, -V, -2.74, 1);
    for (const m of [1.68, -1.52]) fenster(b, m, 1.22);
    b.bei(0, H - 0.21, 0, () => { b.mass(1, 0.42, 1.42); gesims(b, -3.1, 3.26, 0); });      // das geschnitzte Brett, hinter dem die Vorhänge hängen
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
  const y0 = 0.5, yb = 2.1, y1 = yb + 0.95, n = 10, holz = WAND_HOLZ;
  const bogen = Array.from({ length: n + 1 }, (_, i) => { const w = Math.PI - (i / n) * Math.PI; return [m + Math.cos(w) * hb, yb + Math.sin(w) * (y1 - yb)]; });
  b.mit(holz); b.flaeche([[m - hb, 0, 0], [m + hb, 0, 0], [m + hb, y0, 0], [m - hb, y0, 0]]);
  for (let i = 0; i < n; i++) b.flaeche([[bogen[i][0], bogen[i][1], 0], [bogen[i + 1][0], bogen[i + 1][1], 0], [bogen[i + 1][0], H, 0], [bogen[i][0], H, 0]]);
  gesims(b, m - hb, m + hb);
  stadt(b, m, Math.round(m * 10 + 40), y0);
  b.mit(F.schwarzMatt).kasten(m - hb, y0, -0.03, m + hb, y0 + 0.05, 0.05, 0.006); b.kasten(m - 0.02, y0, -0.02, m + 0.02, y1, 0.02, 0.003);
  for (const x of [-0.62, 0.62]) b.kasten(m + x - 0.014, y0, -0.02, m + x + 0.014, yb + 0.75, 0.015, 0); for (const y of [1.05, 1.6, yb]) b.kasten(m - hb, y - 0.014, -0.02, m + hb, y + 0.014, 0.015, 0);
  b.rohr(bogen.map(([x, y]) => [x, y, 0]), 0.035, 5);
  vorhang(b, m - hb - 0.28, m - 0.1, 0.01, H - 0.2, -1); vorhang(b, m + 0.1, m + hb + 0.28, 0.01, H - 0.2, 1);
  for (let i = 0; i < 4; i++) { const w = (hb * 2 + 0.5) / 4; b.bei(m - hb - 0.25 + (i + 0.5) * w, H - 0.18, 0.03, () => { b.mass(w / 0.735, 1, 1); b.modell('cuisine/schabracke'); }); }
}

function rechteWand(b) {
  b.bei(R.x1, 0, 0, () => {
    b.drehY(-P2); taefer(b, R.z0, V, 6);              // x zeigt nach vorne, z in den Raum
    // Bild der Gründer-Ente
    b.bei(-0.75, 1.85, 0.03, () => { b.modell('cuisine/enteBild'); b.bei(0, 0.02, 0.05, () => { b.mass(0.7); ente(b); }); });
    for (const x of [-2.2, 0.65, 3.2]) b.bei(x, 1.8, 0.02, () => leuchter(b));
  });
}

function tisch(b, nr) {
  b.in(() => { b.drehY(nr * 1.3); b.modell('cuisine/tisch'); });
  b.bei(0, TISCH, 0, () => {
    b.modell('cuisine/gedeck'); b.bei(-0.36, 0, 0.2, () => lampe(b)); b.bei(-0.4, 0, -0.02, () => { vase(b, 0.12, 0.055); b.bei(0, 0.165, 0, () => rosen(b, 0.085, nr)); });      // links: Vor dem Weinglas (rechts hinten, GLASORT in welt.js) bleibt frei, dort schaut man beim Einschenken hin
  });
  b.bei(0, 0, -STUHL, () => b.modell('cuisine/stuhl'));
}
function lampe(b) { b.modell('cuisine/lampenfuss'); b.modell('cuisine/lampenschirm', { leucht: 1.5 }); }
const weinglas = (b) => b.modell('cuisine/weinglas', { ton: 0xe8b53c });

function fluegel(b) { b.drehY(FLUEGEL.dreh); b.modell('cuisine/fluegel'); b.bei(0, 0, FLUEGEL.hocker, () => b.modell('cuisine/klavierbank')); }

function kronleuchter(b) {
  b.mit(F.goldMatt).zylinder(0.014, 0.014, -0.35, 6); b.schieb(0, -0.78, 0); b.modell('cuisine/kronleuchter'); b.modell('cuisine/leuchtglas', { leucht: 1.5 });
  for (let i = 1; i < 8; i += 2) b.in(() => { b.drehY((i / 4) * Math.PI); b.schieb(0.535, 0.12, 0); flamme(b); });
}

function weinwagen(b) {
  b.drehY(-P2);
  b.modell('cuisine/weinwagen'); const f = (x, z, ton) => b.bei(x, 0.745, z, () => flasche(b, ton, 1.2));      // so gross wie die Flasche, die man davon wegträgt (geraete.js: FLASCHE)
  f(-0.32, -0.14, 0x27532f); f(-0.18, -0.17, 0x5b1420); f(-0.05, -0.14, 0x27532f); f(-0.3, 0.05, 0x5b1420);
  for (const [x, z] of [[0.12, -0.12], [0.24, -0.06], [0.36, -0.14], [0.16, 0.08], [0.32, 0.1]]) b.bei(x, 0.745, z, () => weinglas(b));
  for (let i = 0; i < 6; i++) b.bei(-0.3 + i * 0.12, 0.365, -0.2, () => { b.drehX(P2); flasche(b, i % 2 ? 0x27532f : 0x5b1420, 1.1); });
}

function palme(b, samen) {
  const r = zufall(samen); vase(b, 0.42, 0.2);
  for (let i = 0; i < 13; i++) b.bei(0, 0.42, 0, () => {
    b.drehY(i * 2.4); const l = 0.5 + r() * 0.35, steil = 0.5 + r() * 0.7; b.mit(i % 2 ? F.blatt : F.blattDunkel);
    let p = [0, 0, 0], w = 0.9 + steil * 0.5; const k = []; for (let j = 0; j < 5; j++) { k.push(p); p = [p[0] + Math.cos(w) * l * 0.25, p[1] + Math.sin(w) * l * 0.25, 0]; w -= 0.48; }
    for (let j = 1; j < 5; j++) { const a = k[j - 1], c = k[j], ba = [0.02, 0.07, 0.085, 0.06][j - 1], bc = [0.07, 0.085, 0.06, 0.0][j - 1]; for (const s of [1, -1]) { const q = [[a[0], a[1] + 0.012, 0], [c[0], c[1] + 0.012, 0], [c[0], c[1], s * bc], [a[0], a[1], s * ba]]; b.weg(j === 4 ? [q[0], q[1], q[3]] : q, [a[0], a[1] - 1, 0]); } }
  });
}
