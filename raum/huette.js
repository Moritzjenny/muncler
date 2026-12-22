// Ort 5, «Berghütte»: Küche und Sonnenterrasse. Vorlagen: docs/bilder/orte/05-Berghuette/.
// Wie an der Raststätte teilen sich beide eine Wand mit Ausgabe und Schwingtür: In kueche(b) steht dahinter ein Stück Terrasse, in saal(b) ein Stück Küche,
// jedes nur so weit, wie es hinter der eigenen Wand liegt. DX: so weit liegt die Terrasse rechts von der Küche (Pass und Luke sind derselbe Fleck auf dem Sims).
// Die Terrasse liegt im Freien: Hinter dem Geländer bricht der Berg ab, darunter liegt das Nebelmeer, dahinter stehen die Gipfel. Von rechts kommt man durch
// den gedeckten Gang von der Bergstation. In der Küche liegt um die Wände die dunkle Kappe; was draussen höher ist als sie, sieht nur die Ich-Sicht (nurIch).
// Was sich bewegt oder nicht jeden Tag da ist (Feuer, Scheite, Glocke, Gondel, Käse, Brot, Caquelon), baut die Bühne: src/spiel/orte/huette/buehne.js.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { HUETTE } from '../src/gemeinsam/orte/huette.js';
import { F } from './farben.js';
import { kiste, tellerstapel, haengepfanne, nurIch } from './teile.js';
import { schrift } from './schrift.js';

const PL = HUETTE.plan, S = PL.STATIONEN, K = PL.RAUM.k, G = PL.RAUM.s, DX = S.pass1.x - S.luke1.x, P2 = Math.PI / 2;
const H = 2.5, OBEN = 2.72, BALKEN = OBEN / 12;      // Wand bis unter das Holzband, die Decke; so hoch ist ein liegender Balken der Blockwand
const VK = K.z1 + 1.1, VT = G.z1 + 1.4;              // so weit nach vorne reichen Küche und Terrasse fürs Auge (im Blick von oben läuft der Boden dort ins Dunkel aus)
const O = PL.SCHIENE.durch.z, OY = PL.SCHIENE.durch.y;      // die Öffnung der Ausgabe: von z bis z, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const T0 = K.tuerZ - K.tuerBreite / 2, T1 = K.tuerZ + K.tuerBreite / 2, TH = 2.05, ENDE = PL.THEKE_ENDE;      // die Schwingtür in derselben Wand; davor endet die Theke
const FENSTER = [[-2.5, -1.5], [-1.15, -0.15], [0.2, 1.2], [1.55, 2.55]], FY = [1.2, 1.95];      // die Fenster in der Rückwand der Küche (von x, bis x) und ihre Höhe
const KANTE = -4.5, TIEF = -5.2, STEG = [G.x1 + 0.12, 6.3], WEG = [G.z0 - 0.12, -2.08];      // dort bricht der Berg ab; so tief liegt das Nebelmeer; der Steg zum gedeckten Gang (von x, bis x; von z, bis z)
const hell = (f, l, o) => l.map((h) => stoff(f.map((x) => Math.min(1, x * h)), o)), fern = (f) => stoff(f, { fest: true, grob: true });
const A = {
  block: hell([0.86, 0.62, 0.385], [0.9, 0.95, 1, 1.04, 1.08], { muster: M.blockwand }), blockZ: hell([0.86, 0.62, 0.385], [0.9, 0.95, 1, 1.04, 1.08], { muster: M.blockwand }),
  diele: hell([0.6, 0.41, 0.265], [0.9, 0.96, 1, 1.05, 1.1], { muster: M.diele }), deck: hell([0.66, 0.5, 0.36], [0.88, 0.95, 1, 1.05, 1.1], { muster: M.terrassendiele }),
  balken: stoff(0x8a5a34, { muster: M.holzX }), balkenZ: stoff(0x8a5a34, { muster: M.holzZ }), arve: stoff(0xd99b5f, { muster: M.holzX }), arveZ: stoff(0xd99b5f, { muster: M.holzZ }), platte: stoff(0xd7a268, { muster: M.holzX }),
  decke: stoff(0xe0a868, { leucht: 0.12, muster: M.holzZ }), deckeFern: stoff(0xe0a868, { leucht: 0.3 }),
  emaille: stoff(0x315c79, { art: 'glanz' }), emailleHell: stoff(0x447a9c, { art: 'glanz' }), emailleDunkel: stoff(0x23445a), rot: stoff(0xd5332c, { art: 'glanz' }), rotTuch: stoff(0xd5332c), weiss: stoff(0xf4f8fb, { art: 'glanz' }), weissTuch: stoff(0xf7f3ea),
  ofen: stoff(0x383536, { art: 'glanz' }), ofenMatt: stoff(0x2b2829), herdplatte: stoff(0x4c484a, { art: 'metall', rau: 0.6 }), ring: stoff(0x2a2728, { art: 'metall', rau: 0.7 }), russ: stoff(0x141212),
  messing: stoff(0xd9a23a, { art: 'metall', rau: 0.36 }), eisen: stoff(0x2f2b2b, { art: 'metall', rau: 0.6 }), stahl: stoff(0xb9b7b4, { art: 'metall', rau: 0.4 }),
  korb: stoff(0xc79a56), korbDunkel: stoff(0x9c7238), eiWeiss: stoff(0xf6efe2, { art: 'glanz' }), eiBraun: stoff(0xd9a877, { art: 'glanz' }),
  scheit: stoff(0xdcb47c), rinde: stoff(0x6a4a30), ton: stoff(0xb86a3c), blatt: stoff(0x4f9a3b), bluete: stoff(0xf7f4ea, { leucht: 0.15 }), blueteGelb: stoff(0xf2c23a),
  schnee: stoff(0xf4f8fb, { muster: M.schnee }), schneeFern: stoff(0xf1f6fb, { fest: true, grob: true, muster: M.schnee }), eis: stoff(0x99c9ef, { art: 'glanz' }), tanne: stoff(0x2f5d46, { muster: M.nadel }), tanneDunkel: stoff(0x254a3a, { muster: M.nadel }), stamm: stoff(0x5d4330),
  lampe: stoff(0xffe2a0, { leucht: 3.0 }), fenster: stoff(0xffd98a, { leucht: 1.2 }), dunkel: stoff(0x191513), beton: stoff(0xb9bcc0), betonDunkel: stoff(0x8e9298), kohle: stoff(0x1c1716), karotte: stoff(0xf07f22),
  ski: [0xd5332c, 0x2c5ea8, 0x2c5ea8, 0xf2c23a, 0xe8872a].map((f) => stoff(f, { art: 'glanz' })), jacke: [stoff(0xd5332c), stoff(0x2c5ea8), stoff(0xf2c23a)],
  fels: fern(0x7f93aa), nebel: [0xf8fbfe, 0xecf3fa, 0xe0ebf6].map(fern), seil: fern(0x2a2c30),
};

// ---------- Bauteile ----------
const bodenflaeche = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Riemenboden: Dielen entlang x, jede ein wenig anders getönt, die Stösse versetzt */
function dielen(b, x0, z0, x1, z1, samen, T = A.diele, y = 0, w = 0.23) {
  const r = zufall(samen);
  for (let z = z0; z < z1 - 0.001; z += w) { const e = Math.min(z1, z + w); let x = x0 - r() * 1.4; while (x < x1) { const l = 1.3 + r() * 1.3, a = Math.max(x0, x), c = Math.min(x1, x + l); if (c - a > 0.01) b.mit(T[Math.floor(r() * T.length)]).flaeche([[a, y, e], [c, y, e], [c, y, z], [a, y, z]]); x += l; } }
}
/** Blockwand über der Strecke a–c am Boden ([x, z]), von y0 bis y1: liegende Balken, jeder ein wenig anders getönt. hinter: ein Punkt hinter der Wand. offen: [[von, bis, y0, y1], …] in Metern ab a: Dort bleibt sie offen */
function blockwand(b, a, c, hinter, offen = [], samen = 1, y0 = 0, y1 = OBEN) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), T = Math.abs(c[1] - a[1]) > Math.abs(c[0] - a[0]) ? A.blockZ : A.block, ort = (t) => [a[0] + ((c[0] - a[0]) * t) / l, a[1] + ((c[1] - a[1]) * t) / l], r = zufall(samen);
  const schnitte = [...new Set([0, l, ...offen.flatMap((o) => [o[0], o[1]])])].filter((x) => x >= 0 && x <= l).sort((x, y) => x - y);
  for (let y = y0; y < y1 - 0.001; y += BALKEN) {
    const e = Math.min(y1, y + BALKEN), s = T[Math.floor(r() * T.length)];
    for (let j = 1; j < schnitte.length; j++) {
      const u = schnitte[j - 1], v = schnitte[j], o = offen.find((q) => q[0] <= u + 1e-6 && q[1] >= v - 1e-6), n = Math.max(2, Math.ceil((v - u) / 1.2));      // mindestens zwei Stücke: So hat jedes einen Punkt, der nicht unter einem Rahmen steckt (sonst bleibt das Stück zwischen zwei Fenstern schwarz)
      for (const [p, q] of o ? [[y, Math.min(e, o[2])], [Math.max(y, o[3]), e]] : [[y, e]]) if (q - p > 0.002) for (let k = 0; k < n; k++) { const P = ort(u + ((v - u) * k) / n), Q = ort(u + ((v - u) * (k + 1)) / n); b.mit(s).weg([[P[0], p, P[1]], [Q[0], p, Q[1]], [Q[0], q, Q[1]], [P[0], q, P[1]]], hinter); }
    }
  }
}
/** Kariertes Tuch, hängt von y = 0 nach unten, schaut nach +z */
function karotuch(b, breit = 0.22, hoch = 0.36) { const n = 4, m = 6, w = breit / n, h = hoch / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.mit((i + j) & 1 ? A.rotTuch : A.weissTuch).flaeche([[i * w - breit / 2, -(j + 1) * h, 0.004 + (j === m - 1 ? 0.01 : 0)], [(i + 1) * w - breit / 2, -(j + 1) * h, 0.004 + (j === m - 1 ? 0.01 : 0)], [(i + 1) * w - breit / 2, -j * h, 0.004], [i * w - breit / 2, -j * h, 0.004]]); }
/** Emailletopf mit Deckel, steht auf y = 0 */
function emailletopf(b, r = 0.14, h = 0.14, s = A.emaille) {
  b.mit(s).dreh([[r * 0.92, 0], [r, 0.015], [r, h], [r * 1.06, h + 0.01]], 14, { boden: true }); b.mit(A.weiss).dreh([[r * 1.065, h + 0.004], [r * 1.07, h + 0.012], [r * 1.02, h + 0.02]], 14); b.mit(s).dreh([[r * 1.02, h + 0.018], [r * 0.6, h + 0.045], [0, h + 0.055]], 14);
  b.mit(A.ofenMatt).bei(0, h + 0.07, 0, () => b.kugel(0.022, 1, 0)); for (const k of [-1, 1]) b.mit(s).rohr([[k * r, h * 0.78, 0.04], [k * (r + 0.05), h * 0.8, 0.03], [k * (r + 0.05), h * 0.8, -0.03], [k * r, h * 0.78, -0.04]], 0.01, 5);
}
/** Roter Wasserkessel, steht auf y = 0, die Tülle zeigt nach +x */
function kessel(b, s = A.rot) {
  b.mit(s).dreh([[0.07, 0], [0.1, 0.02], [0.105, 0.09], [0.07, 0.14], [0.03, 0.15], [0, 0.152]], 12, { boden: true }); b.mit(A.ofenMatt).bei(0, 0.165, 0, () => b.kugel(0.018, 1, 0));
  b.mit(s).rohr([[0.09, 0.07, 0], [0.15, 0.1, 0], [0.17, 0.14, 0]], [0.022, 0.016, 0.012], 6); b.mit(A.ofenMatt).rohr([[-0.07, 0.13, 0], [-0.08, 0.2, 0], [0, 0.24, 0], [0.08, 0.2, 0], [0.07, 0.13, 0]], 0.008, 5);
}
/** Blaues Schränkchen an der linken Wand, die Türchen schauen nach +x */
function schraenkchen(b, x0, z0, x1, z1, h) {
  b.mit(A.emailleDunkel).kasten(x0, 0, z0 + 0.03, x1 - 0.05, 0.08, z1 - 0.03, 0); b.mit(A.emaille).kasten(x0, 0.08, z0, x1, h, z1, 0.008);
  const m = (z0 + z1) / 2; for (const [a, c] of [[z0 + 0.04, m - 0.02], [m + 0.02, z1 - 0.04]]) { b.mit(A.emailleHell).kasten(x1, 0.14, a, x1 + 0.014, h - 0.06, c, 0.006); b.mit(A.messing).bei(x1 + 0.02, h - 0.16, a < m ? c - 0.05 : a + 0.05, () => b.kugel(0.018, 1, 0)); }
  b.mit(A.arveZ).kasten(x0, h, z0 - 0.015, x1 + 0.03, h + 0.025, z1 + 0.015, 0.008);
}
/** Geflochtener Korb voll Eier, mit Innenwand und Boden */
function eierkorb(b) {
  b.mit(A.korb).dreh([[0.13, 0], [0.175, 0.11], [0.185, 0.115], [0.185, 0.13], [0.165, 0.13], [0.125, 0.02], [0, 0.02]], 12, { boden: true });
  b.mit(A.korbDunkel).rohr(Array.from({ length: 9 }, (_, i) => { const w = (i / 8) * Math.PI; return [Math.cos(w) * 0.175, 0.125 + Math.sin(w) * 0.17, 0]; }), 0.01, 5);
  const r = zufall(7); for (let i = 0; i < 11; i++) b.bei((r() - 0.5) * 0.2, 0.055 + (i % 3) * 0.032 + r() * 0.01, (r() - 0.5) * 0.2, () => { b.drehZ((r() - 0.5) * 1.2); b.drehX((r() - 0.5) * 1.2); b.mit(i % 3 ? A.eiWeiss : A.eiBraun); b.mass(0.8, 1.05, 0.8); b.kugel(0.042, 1, 0); });
}
/** Stalllaterne: hängt bei y = 0 an einem Draht, die Laterne bei y0 (negativ) */
function laterne(b, y0) {
  b.mit(A.eisen).rohr([[0, 0, 0], [0, y0, 0]], 0.007, 5);
  b.bei(0, y0, 0, () => { b.mit(A.eisen).dreh([[0, -0.07], [0.12, -0.07], [0.11, -0.05], [0.02, 0], [0, 0]], 8); b.mit(A.lampe).dreh([[0.05, -0.27], [0.08, -0.25], [0.08, -0.09], [0.05, -0.07]], 8, { boden: true, deckel: true }); b.mit(A.eisen).dreh([[0, -0.31], [0.09, -0.31], [0.09, -0.27], [0, -0.27]], 8); for (let i = 0; i < 4; i++) { const w = i * P2 + 0.4; b.rohr([[Math.cos(w) * 0.09, -0.07, Math.sin(w) * 0.09], [Math.cos(w) * 0.09, -0.27, Math.sin(w) * 0.09]], 0.006, 4); } });
}
/** Wimpel an einer Schnur von p nach q, abwechselnd rot und weiss, hängt durch. Beide Seiten sind bemalt */
function wimpel(b, p, q, n, tief = 0.12) {
  const ort = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * tief, p[2] + (q[2] - p[2]) * t], beide = (l) => { b.flaeche(l); b.flaeche(l.slice().reverse()); };
  b.mit(A.eisen).rohr(Array.from({ length: 9 }, (_, i) => ort(i / 8)), 0.004, 4, false);
  for (let i = 0; i < n; i++) { const a = ort((i + 0.2) / n), c = ort((i + 0.8) / n), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], e = [m[0], m[1] - 0.2, m[2]], auf = (t, u) => [a[0] + (c[0] - a[0]) * t + (e[0] - m[0]) * u, a[1] + (c[1] - a[1]) * t + (e[1] - m[1]) * u, a[2] + (c[2] - a[2]) * t + (e[2] - m[2]) * u];
    b.mit(i % 2 ? A.weissTuch : A.rotTuch); beide([a, c, e]); }
}
/** Schneehaufen: flach gedrückte, unregelmässige Kugel, liegt auf y = 0 */
function schneehaufen(b, x, z, r, h, samen = 1, y = 0, s = A.schnee) { b.bei(x, y, z, () => { b.mit(s); b.mass(1, h / r, 1); b.kugel(r, 1, 0.12, samen); }); }
/** Tanne mit Schnee auf den Ästen, steht auf y = 0 */
function tanne(b, hoch = 3, samen = 1) {
  const r = hoch * 0.32; b.mit(A.stamm).zylinder(0.09, 0.07, hoch * 0.2, 6, { deckel: false });
  for (let i = 0; i < 3; i++) { const y0 = hoch * (0.14 + i * 0.27), y1 = hoch * (0.52 + i * 0.24), q = r * (1 - i * 0.26); b.mit(i % 2 ? A.tanneDunkel : A.tanne).dreh([[q, y0], [q * 0.45, (y0 + y1) / 2], [0, y1]], 7, { boden: true, start: samen + i }); b.mit(A.schnee).dreh([[q * 0.63, y0 + (y1 - y0) * 0.36], [q * 0.42, y0 + (y1 - y0) * 0.54], [0, y1 + 0.03]], 7, { start: samen + i }); }
}
/** Dunkle Fläche aussen um die Wände der Küche, so weit die Kulisse reicht: Von oben sieht man so nicht auf Terrasse und Nebelmeer. Vorne hängt links und rechts eine Schürze bis zum Boden */
function kappe(b, R, links, rechts, vorne, hinten) {
  const h = OBEN, a = R.x0 - links, c = R.x1 + rechts; b.mit(stoff(PL.LICHT.grund, { grob: true, fest: true }));
  b.flaeche([[a, h, R.z0], [c, h, R.z0], [c, h, R.z0 - hinten], [a, h, R.z0 - hinten]]); b.flaeche([[a, h, vorne], [R.x0, h, vorne], [R.x0, h, R.z0], [a, h, R.z0]]); b.flaeche([[R.x1, h, vorne], [c, h, vorne], [c, h, R.z0], [R.x1, h, R.z0]]);
  b.weg([[a, -1, vorne], [R.x0, -1, vorne], [R.x0, h, vorne], [a, h, vorne]], [0, 1, vorne - 9]); b.weg([[R.x1, -1, vorne], [c, -1, vorne], [c, h, vorne], [R.x1, h, vorne]], [0, 1, vorne - 9]);
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  kappe(b, K, 48, 56, VK, 44);
  kuecheInnen(b); kWaende(b); thekeK(b);
  b.bei(DX, 0, 0, () => { terrasse(b, K.x1 - DX + 0.01, VK); gelaende(b, VK); nurIch(b, 1, () => { hochDraussen(b); himmel(b); gelaender(b, [K.x1 - DX + 0.35, VK - 0.06], [STEG[0] - 0.06, VK - 0.06], 14); }); });      // das Geländer vorne: Durch die Ausgabe sieht man, wo die Terrasse aufhört
  nurIch(b, 2, kDecke); nurIch(b, 1, () => { kVorderwand(b); for (const x of [-0.85, 0.85]) b.bei(x, OBEN - 0.16, 0.7, () => laterne(b, -0.55)); });
}
/** Was auch die Terrasse durch die Ausgabe von der Küche sieht */
function kuecheInnen(b, rechts = K.x1) {
  dielen(b, K.x0, K.z0, rechts, VK, 31);
  holzofen(b); beige(b); kLinks(b); insel(b); bord(b);
}
/** Die Rückwand mit den vier Fenstern, bis x1. Die Küche und die Kulisse der Terrasse bauen dieselbe */
function rueckwand(b, x1 = K.x1) {
  const z = K.z0, hz = [0, 1, z - 9];
  blockwand(b, [K.x0, z], [x1, z], hz, FENSTER.map(([a, c]) => [a - K.x0, c - K.x0, FY[0], FY[1]]), 1); b.mit(A.balken).kasten(K.x0, H, z, x1, OBEN, z + 0.07, 0.014);
  FENSTER.forEach(([a, c], i) => {
    const m = (a + c) / 2; b.mit(A.balken).kasten(a - 0.07, FY[0] - 0.06, z - 0.06, c + 0.07, FY[0], z + 0.1, 0.012); b.kasten(a - 0.07, FY[1], z - 0.06, c + 0.07, FY[1] + 0.07, z + 0.05, 0.012);
    for (const x of [a - 0.035, c + 0.035]) b.kasten(x - 0.035, FY[0], z - 0.06, x + 0.035, FY[1], z + 0.05, 0.01); b.kasten(m - 0.02, FY[0], z - 0.025, m + 0.02, FY[1], z + 0.025, 0.006); b.kasten(a, (FY[0] + FY[1]) / 2 + 0.1, z - 0.02, c, (FY[0] + FY[1]) / 2 + 0.135, z + 0.02, 0.006);
    for (let k = 0; k < 8; k++) for (let j = 0; j < 2; j++) { const w = (c - a) / 8, u = a + k * w, y = FY[1] - j * 0.08; b.mit((k + j) & 1 ? A.rotTuch : A.weissTuch).flaeche([[u, y - 0.08, z + 0.055 + (k % 2) * 0.012], [u + w, y - 0.08, z + 0.055 + ((k + 1) % 2) * 0.012], [u + w, y, z + 0.055 + ((k + 1) % 2) * 0.012], [u, y, z + 0.055 + (k % 2) * 0.012]]); }      // kariertes Vorhänglein oben am Fenster
    if (i === 1) b.bei(m - 0.22, FY[0], z + 0.04, () => { b.mit(A.weiss).dreh([[0.05, 0], [0.065, 0.02], [0.07, 0.1], [0.06, 0.1], [0.055, 0.03], [0, 0.03]], 10, { boden: true }); for (let n = 0; n < 5; n++) b.in(() => { b.drehY(n * 1.3); b.drehZ(0.25 + (n % 2) * 0.2); b.mit(A.blatt).rohr([[0, 0.05, 0], [0, 0.2, 0]], 0.005, 4); b.bei(0, 0.21, 0, () => { b.mit(A.bluete); b.mass(1, 0.35, 1); b.kugel(0.03, 1, 0.2, n); b.mit(A.blueteGelb).bei(0, 0.02, 0, () => b.kugel(0.012, 0, 0)); }); }); });      // Edelweiss im Krug
    if (i === 0) for (const [x, s] of [[a + 0.2, A.rot], [a + 0.42, A.rot]]) b.bei(x, FY[0], z + 0.04, () => { b.mit(s).dose(0.05, 0.11, 10, 0.008); b.mit(A.weiss).dreh([[0.052, 0.04], [0.054, 0.055], [0.052, 0.07]], 10); });
  });
}
function kWaende(b) {
  const x = K.x1, hl = [K.x0 - 9, 1, 0], hr = [x + 9, 1, 0];
  rueckwand(b); blockwand(b, [K.x0, VK], [K.x0, K.z0], hl, [], 2);
  blockwand(b, [x, K.z0], [x, VK], hr, [[O[0] - K.z0, O[1] - K.z0, OY[0], OY[1]], [T0 - K.z0, T1 - K.z0, 0, TH]], 3);      // rechts: die Ausgabe und die Schwingtür
  for (const [a, c] of [[K.x0, K.x0 + 0.07], [K.x1 - 0.07, K.x1]]) b.mit(A.balkenZ).kasten(a, H, K.z0, c, OBEN, VK, 0.014);
  for (const xe of [K.x0 + 0.004, K.x1 - 0.064]) b.mit(A.balken).kasten(xe, 0, K.z0 + 0.004, xe + 0.06, H, K.z0 + 0.064, 0.008);      // Eckpfosten
  tuerrahmen(b, x);
  wimpel(b, [x - 0.03, 2.36, K.z0 + 0.25], [x - 0.03, 2.36, O[1] + 0.3], 9, 0.1);
  // Tuch am Haken über dem Feuerlöscher
  b.bei(1.9, 1.5, K.z0, () => { b.mit(A.eisen).rohr([[0, 0.02, 0], [0, 0.02, 0.05], [0, 0.05, 0.06]], 0.008, 5); b.bei(0, 0.02, 0.02, () => karotuch(b, 0.2, 0.4)); });
}
/** Der Rahmen der Schwingtür, in der Wand bei x */
function tuerrahmen(b, x) { b.mit(A.balkenZ).kasten(x - 0.06, 0, T0 - 0.1, x + 0.06, TH + 0.02, T0, 0.015); b.kasten(x - 0.06, 0, T1, x + 0.06, TH + 0.02, T1 + 0.1, 0.015); b.kasten(x - 0.06, TH, T0 - 0.1, x + 0.06, TH + 0.12, T1 + 0.1, 0.018); }
/** Der schwarze Holzofen an der Rückwand: links der Feuerraum (die Flammen zeichnet die Bühne), darauf die Herdplatte mit den Ringen für Pfannen und Caquelon */
function holzofen(b) {
  const [x0, , x1, z1] = PL.HERD, zw = K.z0 + 0.004, top = 0.775, fx = S.ofen.x;
  for (const x of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1]) for (const z of [zw + 0.1, z1 - 0.1]) b.mit(A.ofenMatt).kasten(x - 0.05, 0, z - 0.05, x + 0.05, 0.1, z + 0.05, 0.012);
  b.mit(A.ofen).kasten(x0, 0.1, zw, x1, 0.73, z1, 0.02); b.mit(A.herdplatte).kasten(x0 - 0.03, 0.73, zw, x1 + 0.03, top, z1 + 0.04, 0.012);
  b.mit(A.messing).rohr([[x0 + 0.06, 0.67, z1 + 0.08], [x1 - 0.06, 0.67, z1 + 0.08]], 0.013, 6); for (const x of [x0 + 0.1, -1.6, x1 - 0.1]) b.rohr([[x, 0.67, z1 - 0.01], [x, 0.67, z1 + 0.08]], 0.01, 5);
  // Feuertür: ein Gitter vor dem Feuerraum, darunter die Aschenschublade
  b.mit(A.russ).kasten(fx - 0.25, 0.31, z1, fx + 0.25, 0.61, z1 + 0.006, 0); b.mit(A.ofenMatt).rahmen(fx - 0.29, 0.27, fx + 0.29, 0.65, z1, 0.045, 0.03, 0.006);
  for (let i = 0; i < 5; i++) { const x = fx - 0.2 + i * 0.1; b.mit(A.ofenMatt).kasten(x - 0.008, 0.31, z1 + 0.024, x + 0.008, 0.61, z1 + 0.034, 0.003); }
  b.mit(A.messing).rohr([[fx + 0.325, 0.4, z1 + 0.005], [fx + 0.325, 0.4, z1 + 0.05], [fx + 0.325, 0.52, z1 + 0.05], [fx + 0.325, 0.52, z1 + 0.005]], 0.009, 5);
  b.mit(A.ofenMatt).kasten(fx - 0.27, 0.13, z1, fx + 0.27, 0.23, z1 + 0.014, 0.006); b.mit(A.messing).bei(fx, 0.18, z1 + 0.014, () => b.kugel(0.018, 1, 0));
  // Backrohr in der Mitte, zwei Schubladen rechts
  { const a = -2.45, c = -1.0; b.mit(A.ofenMatt).kasten(a, 0.16, z1, c, 0.62, z1 + 0.014, 0.01); b.mit(A.messing).rohr([[a + 0.12, 0.55, z1 + 0.01], [a + 0.12, 0.55, z1 + 0.055], [c - 0.12, 0.55, z1 + 0.055], [c - 0.12, 0.55, z1 + 0.01]], 0.011, 6); b.bei((a + c) / 2, 0.36, z1 + 0.014, () => { b.drehX(P2); b.mit(A.weiss).dose(0.05, 0.012, 12, 0.003); b.mit(A.rot).kasten(-0.004, 0.012, -0.04, 0.004, 0.015, 0, 0); }); }
  for (const [u, v] of [[0.16, 0.36], [0.4, 0.62]]) { b.mit(A.ofenMatt).kasten(-0.85, u, z1, 0.15, v, z1 + 0.014, 0.008); b.mit(A.messing).bei(-0.35, (u + v) / 2, z1 + 0.014, () => b.kugel(0.018, 1, 0)); }
  // Ringe: Auf ihnen stehen Pfannen und Caquelon. Über dem Feuer der Deckel, unter den man die Scheite schiebt
  for (const id of ['pfanne1', 'pfanne2', 'caquelon']) b.bei(S[id].x, top, S[id].z, () => { b.mit(A.ring).dreh([[0.2, 0], [0.2, 0.02], [0.165, 0.02], [0.165, 0]], 16); b.dreh([[0.11, 0], [0.11, 0.006], [0.075, 0.006], [0.075, 0]], 12); });
  b.bei(fx, top, S.ofen.z, () => { b.mit(A.ring).dreh([[0.18, 0], [0.18, 0.008], [0, 0.012]], 14); b.mit(A.ofenMatt).rohr([[-0.035, 0.008, 0], [-0.035, 0.035, 0], [0.035, 0.035, 0], [0.035, 0.008, 0]], 0.006, 5); });
  // Ofenrohr: hinten links hoch und mit einem Knie in die Wand
  { const px = x0 + 0.28, pz = zw + 0.19; b.bei(px, top, pz, () => b.mit(A.ofen).dreh([[0.13, 0], [0.105, 0.05], [0.105, 0.08]], 12)); b.mit(A.ofen).rohr([[px, top, pz], [px, 1.92, pz], [px, 2.08, pz - 0.07], [px, 2.12, zw]], 0.095, 10); b.bei(px, 1.3, pz, () => b.mit(A.messing).dreh([[0.098, 0], [0.104, 0.015], [0.098, 0.03]], 10)); }
  b.bei(-2.56, top, zw + 0.2, () => { b.drehY(-0.5); kessel(b); });
}
/** Das Gestell der Scheiterbeige links neben dem Ofen. Die Scheite selbst legt die Bühne hinein: so viele, wie gerade da sind */
function beige(b) {
  const [, z0, x1, z1] = PL.BEIGE, xw = K.x0 + 0.004;
  for (const x of [xw + 0.16, x1 - 0.14]) b.mit(A.balkenZ).kasten(x - 0.04, 0, z0 + 0.03, x + 0.04, 0.06, z1 - 0.03, 0.008);
  for (const z of [z0 + 0.045, z1 - 0.045]) { for (const x of [xw + 0.05, x1 - 0.06]) b.mit(A.balken).kasten(x - 0.035, 0, z - 0.035, x + 0.035, 0.95, z + 0.035, 0.008); b.mit(A.balken).kasten(xw + 0.02, 0.86, z - 0.028, x1 - 0.03, 0.92, z + 0.028, 0.006); }
}
function kLinks(b) {
  const xw = K.x0 + 0.004, x1 = -2.8;
  // Kartoffeln: eine Kiste auf einem blauen Schränkchen. Eier: ein Korb auf dem Schränkchen daneben
  schraenkchen(b, xw, -0.48, x1, 0.38, 0.6); b.bei(S.kartoffel.x - 0.02, 0.625, S.kartoffel.z, () => { b.drehY(P2); kiste(b, 'kartoffel', 0.74, 0.6, 3); });
  schraenkchen(b, xw, 0.62, x1, 1.48, 0.72); b.bei(S.ei.x, 0.745, S.ei.z, () => eierkorb(b));
  // Wandbrett mit Emailletöpfen, und kupferne Pfannen über der Scheiterbeige
  b.mit(A.arveZ).kasten(xw, 1.55, -0.4, xw + 0.28, 1.585, 1.4, 0.006); for (const z of [-0.25, 0.5, 1.25]) b.mit(A.balkenZ).kasten(xw, 1.4, z - 0.015, xw + 0.2, 1.55, z + 0.015, 0.004);
  b.bei(xw + 0.15, 1.585, -0.1, () => emailletopf(b, 0.11, 0.14)); b.bei(xw + 0.15, 1.585, 0.32, () => emailletopf(b, 0.085, 0.1, A.rot)); b.bei(xw + 0.15, 1.585, 0.95, () => tellerstapel(b, 6, 0.13));
  for (const [z, r] of [[-1.5, 0.13], [-1.08, 0.1]]) b.bei(K.x0, 1.8, z, () => { b.drehY(P2); haengepfanne(b, r); });
}
/** Die Insel: ein Arventisch mit zwei Brettern. Käserad und Brot liegen erst am zweiten Tag darauf (Bühne) */
function insel(b) {
  const [x0, z0, x1, z1] = PL.INSEL_ORT, top = 0.752;
  for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) b.mit(A.arve).kasten(x - 0.045, 0, z - 0.045, x + 0.045, 0.7, z + 0.045, 0.008);
  b.mit(A.arve).kasten(x0 + 0.05, 0.2, z0 + 0.05, x1 - 0.05, 0.235, z1 - 0.05, 0.006); b.kasten(x0 + 0.04, 0.62, z0 + 0.04, x1 - 0.04, 0.7, z1 - 0.04, 0.006); b.mit(A.platte).kasten(x0, 0.7, z0, x1, top, z1, 0.016);
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, top, S[id].z, () => { b.mit(F.brett).kasten(-0.36, 0, -0.25, 0.36, S[id].h - top, 0.25, 0.012); const y = S[id].h - top - 0.002; b.mit(F.brettRille).kasten(-0.32, y - 0.004, -0.215, 0.32, y + 0.0035, -0.2, 0); b.kasten(-0.32, y - 0.004, 0.2, 0.32, y + 0.0035, 0.215, 0); });
  b.bei(-0.9, 0.235, 0.7, () => emailletopf(b, 0.17, 0.17)); b.bei(-0.2, 0.235, 0.7, () => tellerstapel(b, 8, 0.17)); b.bei(0.5, 0.235, 0.7, () => emailletopf(b, 0.15, 0.15, A.rot)); b.bei(1.05, 0.235, 0.7, () => tellerstapel(b, 6, 0.17));
  b.bei(x0 + 0.45, 0.7, z1 + 0.002, () => karotuch(b, 0.24, 0.4));
}
/** Das Buffet an der Rückwand: Darauf steht der Tellerstapel auf einem runden Brett, daneben ist Platz für den Wecker */
function bord(b) {
  const [x0, , x1, z1] = PL.BORD, zw = K.z0 + 0.004, m = (x0 + x1) / 2;
  b.mit(A.emailleDunkel).kasten(x0 + 0.03, 0, zw, x1 - 0.03, 0.08, z1 - 0.05, 0); b.mit(A.emaille).kasten(x0, 0.08, zw, x1, 0.7, z1, 0.008);
  for (const [a, c] of [[x0 + 0.04, m - 0.02], [m + 0.02, x1 - 0.04]]) { b.mit(A.emailleHell).kasten(a, 0.14, z1, c, 0.64, z1 + 0.014, 0.006); b.mit(A.messing).bei(a < m - 0.3 ? c - 0.05 : a + 0.05, 0.52, z1 + 0.02, () => b.kugel(0.018, 1, 0)); }
  b.mit(A.arve).kasten(x0 - 0.015, 0.7, zw, x1 + 0.015, THEKE, z1 + 0.03, 0.01); b.bei(S.teller.x, THEKE, S.teller.z, () => b.mit(F.brett).dose(0.25, S.teller.h - 0.008 - THEKE, 16, 0.008));
}
/** Die Theke an der Ausgabe, von der Küche aus: hinten die Spüle, dann die drei Plätze für fertige Teller. Sie endet vor der Schwingtür */
function thekeK(b) {
  const x0 = PL.THEKE[0], x1 = K.x1, z0 = K.z0 + 0.004, z1 = ENDE, sz = S.spuele.z, bx0 = x0 + 0.05, bx1 = x1 - 0.06, bz0 = sz - 0.37, bz1 = sz + 0.37, by = 0.53;
  // Unterbau: rund um das Becken der Spüle, darunter nur bis an dessen Boden (sonst wäre das Becken zu, und beim Abwaschen sähe man keinen Teller)
  b.mit(A.emailleDunkel).kasten(x0 + 0.05, 0, z0, x1, 0.08, z1 - 0.03, 0);
  b.mit(A.emaille).kasten(x0, 0.08, z0, x1, 0.71, bz0, 0.008); b.kasten(x0, 0.08, bz1, x1, 0.71, z1, 0.008); b.kasten(x0, 0.08, bz0, bx0, 0.71, bz1, 0); b.kasten(bx1, 0.08, bz0, x1, 0.71, bz1, 0); b.mit(A.weiss).kasten(bx0, 0.1, bz0, bx1, by, bz1, 0);
  for (let z = bz1 + 0.07; z + 0.7 < z1; z += 0.77) { b.mit(A.emailleHell).kasten(x0 - 0.014, 0.14, z, x0, 0.64, z + 0.7, 0.006); b.mit(A.messing).bei(x0 - 0.02, 0.52, z + 0.6, () => b.kugel(0.018, 1, 0)); }
  // Platte aus Arve mit dem Ausschnitt für das Becken, dessen Wände, der Hahn
  b.mit(A.arveZ).kasten(x0 - 0.02, 0.71, z0, x1, 0.75, bz0, 0.008); b.kasten(x0 - 0.02, 0.71, bz1, x1, 0.75, z1 + 0.02, 0.008); b.kasten(x0 - 0.02, 0.71, bz0, bx0, 0.75, bz1, 0.008); b.kasten(bx1, 0.71, bz0, x1, 0.75, bz1, 0.008);
  { const e = 0.003, a = bx0 + e, c = bx1 - e, d = bz0 + e, f = bz1 - e; b.mit(A.weiss); for (const [p, q] of [[[a, d], [c, d]], [[c, d], [c, f]], [[c, f], [a, f]], [[a, f], [a, d]]]) b.weg([[p[0], by, p[1]], [q[0], by, q[1]], [q[0], 0.748, q[1]], [p[0], 0.748, p[1]]], [p[0] + q[0] - (bx0 + bx1) / 2, by, p[1] + q[1] - sz]); }
  b.mit(A.messing).rohr([[x1 - 0.03, 0.75, sz], [x1 - 0.03, 1.02, sz], [x1 - 0.17, 1.08, sz], [x1 - 0.24, 1.0, sz]], 0.018, 6); for (const d of [-0.12, 0.12]) b.bei(x1 - 0.03, 0.75, sz + d, () => { b.mit(d < 0 ? A.rot : A.emailleHell).dose(0.024, 0.05, 8, 0.008); });
  // Rahmen der Ausgabe: so dick wie die Wand
  b.mit(A.balkenZ); for (const z of O) b.kasten(x1 - 0.07, OY[0], z - 0.06, x1 + 0.14, OY[1], z + 0.06, 0.015); b.kasten(x1 - 0.07, OY[1] - 0.03, O[0] - 0.06, x1 + 0.14, OY[1] + 0.1, O[1] + 0.06, 0.018); b.kasten(x1 - 0.02, OY[0] - 0.035, O[0] - 0.06, x1 + 0.14, OY[0], O[1] + 0.06, 0.01);
  // Wandbrett über der Spüle: rote Tassen
  { const a = z0 + 0.05, c = O[0] - 0.2; b.mit(A.arveZ).kasten(x1 - 0.3, 1.5, a, x1 - 0.004, 1.535, c, 0.006); for (const z of [a + 0.1, c - 0.1]) b.mit(A.balkenZ).kasten(x1 - 0.2, 1.36, z - 0.015, x1 - 0.004, 1.5, z + 0.015, 0.004);
    for (let i = 0; i < 4; i++) b.bei(x1 - 0.16, 1.535, a + 0.16 + i * 0.22, () => { b.mit(A.rot).dreh([[0.04, 0], [0.047, 0.012], [0.05, 0.1], [0.042, 0.1], [0.04, 0.02], [0, 0.02]], 10, { boden: true }); b.rohr([[0, 0.03, 0.045], [0, 0.04, 0.08], [0, 0.07, 0.08], [0, 0.08, 0.047]], 0.007, 5); }); }
  b.bei(x0 - 0.016, 0.66, 1.25, () => { b.drehY(-P2); karotuch(b, 0.2, 0.36); });
}
function kDecke(b) {
  const y = OBEN; b.mit(A.decke).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]);
  for (const z of [-1.9, -0.6, 0.7, 2.0, 3.3]) b.mit(A.balken).kasten(K.x0, y - 0.16, z - 0.08, K.x1, y, z + 0.08, 0.012);
}
/** Die Wand im Rücken der Kamera: Garderobe mit Skijacken, gekreuzte Holzski, die Hüttenordnung, eine Bank mit Skischuhen */
function kVorderwand(b) {
  blockwand(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9], [], 5); b.mit(A.balken).kasten(K.x0, H, VK - 0.07, K.x1, OBEN, VK, 0.014);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    b.mit(A.balken).kasten(-2.9, 1.62, 0.004, -1.3, 1.72, 0.04, 0.008); for (let i = 0; i < 5; i++) b.mit(A.eisen).rohr([[-2.75 + i * 0.32, 1.66, 0.04], [-2.75 + i * 0.32, 1.66, 0.1], [-2.75 + i * 0.32, 1.7, 0.11]], 0.008, 5);
    [[-2.75, 0], [-2.11, 1], [-1.47, 2]].forEach(([x, i]) => b.bei(x, 1.64, 0.09, () => { b.mit(A.jacke[i]).kasten(-0.2, -0.62, -0.05, 0.2, 0, 0.05, 0.04); for (const k of [-1, 1]) b.in(() => { b.schieb(k * 0.2, -0.03, 0); b.drehZ(k * 0.2); b.kasten(-0.065, -0.5, -0.045, 0.065, 0, 0.045, 0.035); }); b.mit(A.weissTuch).kasten(-0.2, -0.36, 0.05, 0.2, -0.31, 0.054, 0); }));
    b.bei(-2.43, 1.78, 0.1, () => { b.mit(A.rotTuch); b.mass(1, 0.8, 0.8); b.kugel(0.1, 1, 0.05, 3); b.mit(A.weissTuch).bei(0, 0.11, 0, () => b.kugel(0.04, 1, 0.1, 2)); });      // Bommelmütze auf dem Brett
    for (const k of [-1, 1]) b.in(() => { b.schieb(0.6, 1.5, 0.03); b.drehZ(k * 0.5); b.mit(A.arve).kasten(-0.05, -0.85, 0, 0.05, 0.8, 0.014, 0.006); b.kasten(-0.045, 0.8, 0, 0.045, 0.9, 0.03, 0.006); b.mit(A.eisen).kasten(-0.05, -0.1, 0.014, 0.05, 0.05, 0.03, 0.004); });      // die alten Holzski, gekreuzt
    b.mit(A.balken).kasten(1.7, 1.15, 0.004, 2.6, 1.95, 0.025, 0.008); b.mit(A.weissTuch).kasten(1.76, 1.21, 0.025, 2.54, 1.89, 0.03, 0); b.mit(A.dunkel); b.bei(2.15, 1.74, 0.03, () => schrift(b, 'HÜTTENORDNUNG', 0.062, 0.002, 0.06, false)); for (let i = 0; i < 5; i++) b.mit(stoff(0x8c8478)).kasten(1.84, 1.62 - i * 0.08, 0.03, 2.46 - (i % 2) * 0.12, 1.635 - i * 0.08, 0.032, 0);
    b.mit(A.arve).kasten(-1.0, 0.36, 0.02, 0.3, 0.42, 0.4, 0.01); for (const x of [-0.9, 0.2]) b.kasten(x - 0.04, 0, 0.05, x + 0.04, 0.36, 0.37, 0.008);      // Bank
    for (const [x, s] of [[-0.75, A.rot], [-0.5, A.rot], [-0.1, A.emaille], [0.12, A.emaille]]) b.bei(x, 0.42, 0.2, () => { b.mit(s).kasten(-0.06, 0, -0.14, 0.06, 0.12, 0.12, 0.03); b.kasten(-0.055, 0.1, -0.14, 0.055, 0.34, -0.02, 0.025); b.mit(A.eisen).kasten(-0.065, 0.2, -0.1, 0.065, 0.225, -0.06, 0.004); });      // Skischuhe
  });
}

// ============================================================ Terrasse ============================================================
export function saal(b) {
  terrasse(b); sLinks(b); gelaende(b); hochDraussen(b); himmel(b);
  nurIch(b, 1, () => gelaender(b, [G.x0 + 0.05, VT - 0.06], [STEG[0] - 0.06, VT - 0.06], 14));      // das Geländer im Rücken der Kamera
  b.bei(-DX, 0, 0, () => { kuecheInnen(b, G.x0 + DX - 0.01); kuechenwand(b, G.x0 + DX - 0.01); });
  dach(b);
}
/** Was auch die Küche durch die Ausgabe von der Terrasse sieht. links: Von dort an (x) wird gezeichnet: Die Küche lässt weg, was vor ihrer eigenen Wand läge. vorn: so weit nach vorne */
function terrasse(b, links = G.x0, vorn = VT) {
  const z0 = WEG[0], z1 = vorn, x1 = STEG[0];
  dielen(b, links, z0, x1, z1, 41, A.deck); dielen(b, x1, z0, STEG[1], WEG[1], 43, A.deck);
  b.mit(A.balken).kasten(links, -0.12, z1, x1 + 0.04, -0.001, z1 + 0.04, 0.006); b.mit(A.balkenZ).kasten(x1, -0.12, WEG[1] + 0.04, x1 + 0.04, -0.001, z1, 0.006); b.mit(A.balken).kasten(x1, -0.12, WEG[1], STEG[1], -0.001, WEG[1] + 0.04, 0.006);      // Stirnbretter
  for (const [x, z] of PL.BAENKE) garnitur(b, x, z);
  sonnenschirm(b);
  // Geländer: hinten durch bis zum Gang, rechts von der Lücke des Eingangs bis nach vorne, und am Steg entlang
  gelaender(b, [Math.max(links, G.x0) + 0.05, z0 + 0.06], [STEG[1], z0 + 0.06], 11); gelaender(b, [x1 - 0.06, WEG[1]], [x1 - 0.06, z1 - 0.05], 12); gelaender(b, [x1 - 0.06, WEG[1]], [STEG[1], WEG[1]], 13, false);
  skistaender(b); holzlager(b); if (PL.FASS[0] > links) fass(b);
  // Schnee nur an den Rändern: was der Besen übrig liess
  const r = zufall(17); for (let x = links + 0.5; x < x1 - 0.3; x += 0.75 + r() * 0.5) schneehaufen(b, x, z0 + 0.03 + r() * 0.05, 0.2 + r() * 0.16, 0.07 + r() * 0.06, Math.floor(r() * 90));
  for (let z = -1.6; z < Math.min(z1, G.z1 + 0.4) - 0.3; z += 0.7 + r() * 0.5) schneehaufen(b, x1 - 0.12 - r() * 0.05, z, 0.2 + r() * 0.15, 0.07 + r() * 0.06, Math.floor(r() * 90));
}
/** Festbankgarnitur: Tisch und zwei Bänke an einem Gestell. Gesessen wird auf der hinteren Bank, mit dem Gesicht zur Kamera */
function garnitur(b, x, z) {
  const B = PL.BANK, w = B.breit - 0.02;
  b.bei(x, 0, z, () => {
    for (const k of [-1, 1]) b.in(() => {
      b.schieb(k * 0.6, 0, 0); b.drehY(P2);            // hier zeigt z entlang der Bank und x nach hinten
      b.mit(A.balkenZ).prisma([[0.76, 0], [0.86, 0], [0.34, TISCH - 0.045], [0.24, TISCH - 0.045]], -0.03, 0.03, 0); b.prisma([[-0.7, 0], [-0.6, 0], [-0.1, TISCH - 0.045], [-0.2, TISCH - 0.045]], -0.03, 0.03, 0);
      b.kasten(-0.74, B.sitz - 0.09, -0.028, 0.9, B.sitz - 0.04, 0.028, 0.006);
    });
    b.mit(A.balken).kasten(-0.63, TISCH - 0.1, -0.33, 0.63, TISCH - 0.045, -0.27, 0.006); b.kasten(-0.63, TISCH - 0.1, 0.15, 0.63, TISCH - 0.045, 0.21, 0.006);
    for (let i = 0; i < 3; i++) b.mit(A.arve).kasten(-w, TISCH - 0.045, -0.42 + i * 0.242, w, TISCH, -0.42 + i * 0.242 + 0.236, 0.008);      // Tischblatt aus drei Brettern: Davor steht der Teller
    for (const [a, c] of [[-0.92, -0.75], [-0.74, -0.57], [0.46, 0.61], [0.62, 0.77]]) b.mit(A.arve).kasten(-w, B.sitz - 0.04, a, w, B.sitz, c, 0.008);
    b.bei(0, TISCH, -0.3, () => { b.mit(A.rot).dreh([[0.035, 0], [0.04, 0.01], [0.04, 0.07], [0.03, 0.07], [0.028, 0.015], [0, 0.015]], 8, { boden: true }); b.mit(A.weissTuch).bei(0, 0.045, 0, () => { b.kasten(-0.022, 0, -0.004, 0.022, 0.07, 0.004, 0); b.kasten(-0.004, 0, -0.022, 0.004, 0.065, 0.022, 0); }); });      // Becher mit Servietten
  });
}
/** Der rote Sonnenschirm, zugeklappt: Offen stünde er dem Blick von oben auf die Tische im Weg */
function sonnenschirm(b) {
  const [x, z] = PL.SCHIRM;
  b.bei(x, 0, z, () => { b.mit(A.beton).dreh([[0.2, 0], [0.2, 0.05], [0.07, 0.09], [0.05, 0.2], [0, 0.2]], 10, { boden: true }); b.mit(A.arve).zylinder(0.028, 0.026, 2.5, 6); b.mit(A.rot).dreh([[0.05, 1.05], [0.095, 1.2], [0.07, 2.2], [0.03, 2.42]], 8, { boden: true, welle: 0.25 }); b.mit(A.weiss).dreh([[0.1, 1.42], [0.105, 1.46], [0.1, 1.5]], 8); b.mit(A.messing).bei(0, 2.54, 0, () => b.kugel(0.045, 1, 0)); });
}
/** Geländer von a nach c ([x, z]): Pfosten mit Schneemützen, zwei Latten, Schnee auf dem Handlauf. pfostenA: Am Anfang steht ein Pfosten */
function gelaender(b, a, c, samen, pfostenA = true) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 1.5)), quer = Math.abs(c[1] - a[1]) > Math.abs(c[0] - a[0]), r = zufall(samen), ort = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], latte = quer ? A.balkenZ : A.balken;
  for (let i = pfostenA ? 0 : 1; i <= n; i++) { const [x, z] = ort(i / n); b.mit(A.balken).kasten(x - 0.055, -0.1, z - 0.055, x + 0.055, 1.02, z + 0.055, 0.01); schneehaufen(b, x, z, 0.1, 0.07, i + samen, 1.02); }
  for (const [y0, y1] of [[0.42, 0.52], [0.86, 0.96]]) { const [x0, z0] = ort(0), [x1, z1] = ort(1); b.mit(latte).kasten(Math.min(x0, x1) - (quer ? 0.02 : 0), y0, Math.min(z0, z1) - (quer ? 0 : 0.02), Math.max(x0, x1) + (quer ? 0.02 : 0), y1, Math.max(z0, z1) + (quer ? 0 : 0.02), 0.006); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const t = (i + 0.3 + k * 0.4 + (r() - 0.5) * 0.1) / n, [x, z] = ort(t), d = (l / n) * 0.19; b.bei(x, 0.96, z, () => { b.mit(A.schnee); b.mass(quer ? 0.045 / d : 1, 0.04 / d, quer ? 1 : 0.045 / d); b.kugel(d, 1, 0.1, i * 2 + k + samen); }); }
}
/** Ski und Stöcke lehnen hinten rechts am Geländer */
function skistaender(b) {
  const [x0, , x1] = PL.SKI, z = G.z0 - 0.06;
  A.ski.forEach((s, i) => b.in(() => { b.schieb(x0 + 0.16 + i * 0.2, 0, z + 0.24); b.drehX(-0.13); b.mit(s).kasten(-0.045, 0, -0.008, 0.045, 1.62, 0.008, 0.006); b.in(() => { b.schieb(0, 1.62, 0); b.drehX(-0.45); b.kasten(-0.045, 0, -0.008, 0.045, 0.14, 0.008, 0.006); }); b.mit(A.eisen).kasten(-0.05, 0.72, 0.008, 0.05, 0.92, 0.03, 0.006); }));
  for (const [x, s] of [[x1 - 0.42, A.rot], [x1 - 0.32, A.rot], [x1 - 0.16, A.emaille], [x1 - 0.06, A.emaille]]) b.in(() => { b.schieb(x, 0, z + 0.2); b.drehX(-0.14); b.mit(A.stahl).zylinder(0.008, 0.008, 1.2, 5); b.mit(s).bei(0, 1.08, 0, () => b.zylinder(0.016, 0.016, 0.14, 6)); b.mit(A.eisen).bei(0, 0.08, 0, () => b.zylinder(0.04, 0.04, 0.008, 8)); });
}
/** Der Holzvorrat draussen: eine Beige unter Schnee, daneben der Scheitstock mit der Axt */
function holzlager(b) {
  const [x0, z0, , z1] = PL.HOLZ, n = 4, w = 0.19, zm = (z0 + z1) / 2 + 0.02, r = zufall(5);
  for (const x of [x0 + 0.03, x0 + 0.03 + n * w + 0.06]) b.mit(A.balken).kasten(x - 0.03, -0.1, zm - 0.18, x + 0.03, 0.66, zm + 0.18, 0.008);
  for (let j = 0; j < 3; j++) for (let i = 0; i < n - (j % 2); i++) b.bei(x0 + 0.06 + (i + 0.5 + (j % 2) * 0.5) * w, 0.092 + j * 0.165, zm, () => { b.drehX(P2); b.drehY(r() * 6); const q = 0.082 + r() * 0.012; b.mit(A.rinde).dreh([[q, -0.2], [q, 0.2]], 7); b.mit(A.scheit).flaeche(Array.from({ length: 7 }, (_, k) => [Math.cos((k / 7) * 6.2832) * q, 0.2, -Math.sin((k / 7) * 6.2832) * q])); b.flaeche(Array.from({ length: 7 }, (_, k) => [Math.cos((k / 7) * 6.2832) * q, -0.2, -Math.sin((k / 7) * 6.2832) * q]).reverse()); });
  b.bei(x0 + 0.06 + (n * w) / 2, 0.52, zm, () => { b.mit(A.schnee); b.mass(1, 0.2, 0.52); b.kugel(0.44, 1, 0.08, 4); });
  b.bei(x0 + 0.06 + n * w + 0.26, 0, zm + 0.02, () => { b.mit(A.rinde).dreh([[0.15, 0], [0.14, 0.34]], 9, { boden: true }); b.mit(A.scheit).bei(0, 0.34, 0, () => b.dreh([[0.14, 0], [0, 0.004]], 9)); b.in(() => { b.schieb(0.02, 0.34, 0); b.drehZ(-0.5); b.mit(A.arve).kasten(-0.014, 0.03, -0.012, 0.014, 0.52, 0.012, 0.004); b.mit(A.stahl).kasten(-0.03, -0.02, -0.01, 0.06, 0.07, 0.01, 0.004); }); });
}
/** Das Fass mit dem Edelweiss neben der Tür */
function fass(b) {
  const [x, z, q] = PL.FASS;
  b.bei(x, 0, z, () => { b.mit(A.balken).dreh([[q * 0.8, 0], [q, 0.2], [q, 0.36], [q * 0.85, 0.52], [q * 0.74, 0.52], [q * 0.72, 0.44], [0, 0.44]], 12, { boden: true }); b.mit(A.eisen); for (const y of [0.1, 0.42]) b.dreh([[q * (y < 0.3 ? 0.91 : 0.95) + 0.004, y], [q * (y < 0.3 ? 0.93 : 0.93) + 0.008, y + 0.03]], 12); b.mit(A.schnee).bei(0, 0.45, 0, () => { b.mass(1, 0.3, 1); b.kugel(q * 0.7, 1, 0.1, 6); });
    for (let n = 0; n < 6; n++) b.in(() => { b.drehY(n * 1.1); b.drehZ(0.2 + (n % 2) * 0.22); b.mit(A.blatt).rohr([[0, 0.46, 0], [0, 0.7, 0]], 0.006, 4); b.bei(0, 0.71, 0, () => { b.mit(A.bluete); b.mass(1, 0.35, 1); b.kugel(0.04, 1, 0.2, n); b.mit(A.blueteGelb).bei(0, 0.025, 0, () => b.kugel(0.015, 0, 0)); }); }); });
}
/** Die Hütte von der Terrasse aus: die Blockwand mit Ausgabe und Tür, davor das Sims, auf das die Gäste ihre Teller gestellt bekommen */
function sLinks(b) {
  const x = G.x0, hl = [x - 9, 1, 0], [, s0, x1, s1] = PL.SIMS;
  blockwand(b, [x, VK], [x, K.z0], hl, [[VK - T1, VK - T0, 0, TH], [VK - O[1], VK - O[0], OY[0], OY[1]]], 7); tuerrahmen(b, x);
  b.mit(A.balken).kasten(x - 0.06, 0, K.z0 - 0.06, x + 0.05, OBEN, K.z0 + 0.05, 0.01);      // Eckpfosten hinten
  b.mit(A.balkenZ); for (const z of O) b.kasten(x - 0.14, OY[0], z - 0.06, x + 0.07, OY[1], z + 0.06, 0.015); b.kasten(x - 0.14, OY[1] - 0.03, O[0] - 0.06, x + 0.07, OY[1] + 0.1, O[1] + 0.06, 0.018);
  // Sims: unten zu, damit man nicht zwischen den Beinen der Gäste hindurch in die Küche sieht
  b.mit(A.balkenZ).kasten(x + 0.004, 0, s0 + 0.05, x1 - 0.06, 0.69, s1 - 0.05, 0.008); for (let z = s0 + 0.12; z < s1 - 0.5; z += 0.62) b.mit(A.arveZ).kasten(x1 - 0.06, 0.08, z, x1 - 0.046, 0.62, z + 0.56, 0.006); b.mit(A.arveZ).kasten(x, 0.69, s0, x1 + 0.03, PL.SCHIENE.y, s1, 0.012);
  // Tafel über der Ausgabe, Laterne neben der Tür
  b.bei(x + 0.012, 2.1, (O[0] + O[1]) / 2, () => { b.drehY(P2); b.mit(A.rot).kasten(-0.7, -0.04, 0, 0.7, 0.3, 0.03, 0.01); b.mit(A.weiss); b.bei(0, 0.06, 0.03, () => schrift(b, 'AUSGABE', 0.17, 0.006, 0.08, false)); });
  b.bei(x + 0.004, 1.95, T1 + 0.32, () => { b.mit(A.eisen).rohr([[0, 0, 0], [0.16, 0.04, 0], [0.16, -0.02, 0]], 0.009, 5); b.bei(0.16, -0.02, 0, () => { b.mit(A.eisen).dreh([[0, -0.05], [0.085, -0.05], [0.075, -0.035], [0.015, 0], [0, 0]], 6); b.mit(A.fenster).dreh([[0.04, -0.2], [0.06, -0.19], [0.06, -0.06], [0.04, -0.05]], 6, { boden: true, deckel: true }); b.mit(A.eisen).dreh([[0, -0.23], [0.065, -0.23], [0.065, -0.2], [0, -0.2]], 6); }); });
}
/** Durch die Ausgabe sieht man die Wände der Küche (in den Massen der Küche), nur von innen. x1: nur bis zur Wand der Terrasse */
function kuechenwand(b, x1 = K.x1) {
  rueckwand(b, x1); blockwand(b, [K.x0, VK], [K.x0, K.z0], [K.x0 - 9, 1, 0], [], 2); blockwand(b, [x1, VK], [K.x0, VK], [0, 1, VK + 9], [], 5);
  b.mit(A.deckeFern).weg([[K.x0, OBEN, K.z0], [x1, OBEN, K.z0], [x1, OBEN, VK], [K.x0, OBEN, VK]], [0, 99, 0]);
}
/** Das Dach der Hütte, von aussen: ein Pultdach unter Schnee, das zur Terrasse hin abfällt. Von oben ist es die Kappe über der Kulisse der Küche */
function dach(b) {
  const xe = G.x0 + 0.42, xl = K.x0 - DX - 0.5, z0 = K.z0 - 0.45, z1 = VK + 0.45, ye = OBEN + 0.02, yl = ye + (xe - xl) * 0.3, d = 0.2, y = (x) => ye + ((xe - x) / (xe - xl)) * (yl - ye);
  for (let x = xl; x < xe - 0.001; x += 1.15) { const c = Math.min(xe, x + 1.15); for (let z = z0; z < z1 - 0.001; z += 1.2) { const e = Math.min(z1, z + 1.2); b.mit(A.schnee).flaeche([[x, y(x) + d, e], [c, y(c) + d, e], [c, y(c) + d, z], [x, y(x) + d, z]]); } }
  b.mit(A.schnee).weg([[xe, ye + 0.06, z0], [xe, ye + 0.06, z1], [xe, ye + d, z1], [xe, ye + d, z0]], [xe - 9, ye, 0]); b.mit(A.balkenZ).kasten(xe - 0.04, ye - 0.08, z0, xe, ye + 0.06, z1, 0.01);
  b.mit(A.arveZ).weg([[xl, yl, z0], [xe - 0.04, ye, z0], [xe - 0.04, ye, z1], [xl, yl, z1]], [0, 99, 0]);
  for (const z of [z0, z1]) { b.mit(A.schnee).weg([[xl, yl + 0.06, z], [xe, ye + 0.06, z], [xe, ye + d, z], [xl, yl + d, z]], [0, ye, (z0 + z1) / 2]); b.mit(A.balken).weg([[xl, yl - 0.08, z], [xe, ye - 0.08, z], [xe, ye + 0.06, z], [xl, yl + 0.06, z]], [0, ye, (z0 + z1) / 2]); }
  const r = zufall(3); for (let z = z0 + 0.15; z < z1 - 0.1; z += 0.22 + r() * 0.3) { const h = 0.07 + r() * 0.15; b.mit(A.eis).bei(xe - 0.02, ye - 0.08, z, () => b.dreh([[0, -h], [0.012 + h * 0.05, 0]], 5)); }      // Eiszapfen an der Traufe
  // die Wände der Hütte von aussen: vorne (zur Kamera) mit dem Giebel, hinten mit denselben Fenstern
  const xa = K.x0 - DX - 0.1, vz = VK + 0.1, hz = K.z0 - 0.1; blockwand(b, [xa, vz], [G.x0, vz], [0, 1, vz - 9], [], 8); b.mit(A.block[2]).weg([[xa, OBEN, vz], [G.x0, OBEN, vz], [G.x0, y(G.x0), vz], [xa, y(xa), vz]], [0, 1, vz - 9]); b.mit(A.balken).kasten(G.x0 - 0.1, 0, VK - 0.02, G.x0 + 0.05, OBEN, vz + 0.02, 0.01);
  blockwand(b, [G.x0, hz], [xa, hz], [0, 1, hz + 9], FENSTER.map(([a, c]) => [G.x0 - (c - DX), G.x0 - (a - DX), FY[0], FY[1]]), 9); b.mit(A.block[2]).weg([[xa, OBEN, hz], [G.x0, OBEN, hz], [G.x0, y(G.x0), hz], [xa, y(xa), hz]], [0, 1, hz + 9]);
}
/** Der Berg rund um die Terrasse: Schnee auf der Kuppe (nah: mit Schatten; weiter weg: in fester Farbe), der Abbruch hinter dem Geländer, darunter das Nebelmeer. Alles bleibt unter der Kappe der Küche. vorn: so weit nach vorne (die Küche zeichnet nur, was unter ihrer Kappe liegt) */
function gelaende(b, vorn = 12) {
  const y = -0.12, nah = Math.min(6, vorn);
  for (let x = -9.2; x < 9.4; x += 2.3) for (let z = KANTE; z < nah - 0.01; z += 2.1) bodenflaeche(b, x, z, Math.min(9.4, x + 2.3), Math.min(nah, z + 2.1), A.schnee, y);
  bodenflaeche(b, -40, KANTE, -9.2, vorn, A.schneeFern, y); bodenflaeche(b, 9.4, KANTE, 40, vorn, A.schneeFern, y); if (vorn > nah) bodenflaeche(b, -9.2, nah, 9.4, vorn, A.schneeFern, y); bodenflaeche(b, 5.7, -12.5, 40, KANTE, A.schneeFern, y);
  b.mit(A.fels).weg([[5.7, y, KANTE], [5.7, y, -12.5], [5.0, TIEF - 1, -12.5], [5.0, TIEF - 1, KANTE - 0.4]], [9, 0, -8]);      // die Felswand unter der Bergstation
  bodenflaeche(b, -40, -44, 40, KANTE + 0.3, A.nebel[0], TIEF);
  const r = zufall(21); for (let i = 0; i < 46; i++) { const x = -38 + r() * 76, z = -42 + r() * 34, q = 2 + r() * 4; if (x > 4 && z > -13.5) continue; b.bei(x, TIEF - 0.2, z, () => { b.mit(A.nebel[i % 3]); b.mass(1, 0.2, 0.75); b.kugel(q, 1, 0.14, i); }); }
  for (let i = 0; i < 9; i++) schneehaufen(b, -9 + i * 1.7 + r(), KANTE + 0.5 + r() * 0.35, 0.5 + r() * 0.3, 0.16 + r() * 0.1, i + 30, y);
  // der Schneemann hinter dem Geländer trägt eine Kochmütze
  b.bei(-1.3, y, G.z0 - 0.62, () => { b.mit(A.schnee); b.bei(0, 0.3, 0, () => b.kugel(0.32, 2, 0.03, 2)); b.bei(0, 0.74, 0, () => b.kugel(0.23, 2, 0.03, 3)); b.bei(0, 1.06, 0, () => b.kugel(0.16, 2, 0.02, 4)); b.mit(A.kohle); for (const k of [-1, 1]) b.bei(k * 0.06, 1.1, 0.14, () => b.kugel(0.02, 0, 0)); for (const h of [0.66, 0.78]) b.bei(0, h, 0.22, () => b.kugel(0.022, 0, 0));
    b.mit(A.karotte).bei(0, 1.05, 0.15, () => { b.drehX(P2); b.dreh([[0.028, 0], [0, 0.17]], 6); }); b.mit(A.weissTuch).bei(0, 1.19, 0, () => { b.dose(0.1, 0.1, 10, 0.01); b.bei(0, 0.14, 0, () => { b.mass(1, 0.6, 1); b.kugel(0.14, 1, 0.08, 5); }); }); b.mit(A.rinde); for (const k of [-1, 1]) b.rohr([[k * 0.2, 0.8, 0], [k * 0.46, 0.98, 0.04], [k * 0.56, 1.1, 0.02]], [0.016, 0.012, 0.008], 5); });
}
/** Was draussen höher ist als die Wände der Küche: Tannen, die Bergstation mit dem gedeckten Gang, das Seil der Gondel mit seiner Stütze, die Gipfel */
function hochDraussen(b) {
  for (const [x, z, h, s] of [[6.05, -1.15, 3.2, 1], [7.5, -0.7, 3.8, 2], [8.9, -1.5, 2.9, 3], [6.6, 1.6, 2.6, 4], [8.2, 3.4, 3.4, 5], [-6.2, -3.95, 3.3, 6], [-8.4, -4.0, 2.7, 7], [-12.5, -3.6, 3.6, 8]]) b.bei(x, -0.12, z, () => tanne(b, h, s));
  nurIch(b, 1, () => { for (const [x, z, h, s] of [[-7, 10.6, 3.2, 9], [-3.2, 11.1, 2.6, 10], [1.5, 10.8, 3.4, 11], [5.4, 11.2, 2.8, 12], [9.5, 10.5, 3.6, 13], [-11, 9.6, 3.0, 14]]) b.bei(x, -0.12, z, () => tanne(b, h, s)); });      // im Rücken der Kamera
  station(b);
  // Stütze der Gondelbahn: Sie ragt aus dem Nebel, das Seil läuft von links unten nach rechts oben in die Station
  { const E = PL.SEIL, sy = (x) => E.y[0] + ((x - E.x[0]) / (E.x[1] - E.x[0])) * (E.y[1] - E.y[0]), mx = 1.4, my = sy(mx);
    b.mit(A.seil).rohr([[-30, sy(-30), E.z], [9.2, sy(9.2), E.z]], 0.022, 5, false);
    for (const k of [-1, 1]) b.mit(A.fels).rohr([[mx + k * 1.1, TIEF - 1, E.z - 0.9], [mx + k * 0.12, my - 0.1, E.z - 0.9]], [0.1, 0.06], 5, false); b.mit(A.seil).rohr([[mx, my + 0.14, E.z - 1.0], [mx, my + 0.14, E.z + 0.2]], 0.05, 5); for (let i = 1; i < 5; i++) { const t = i / 5, yy = TIEF - 1 + t * (my + 0.9 - TIEF), w = 1.1 - t * 0.98; b.mit(A.fels).rohr([[mx - w, yy, E.z - 0.9], [mx + w, yy + 0.5, E.z - 0.9]], 0.035, 4, false); } }
  panorama(b);
}

/** Die Grate teilen sich Punkte an der Schneegrenze. Ihre Sonnenseite ist warm,
 * die Rinnen sind blau. Feste Farben wie beim Himmel, ohne Lichtproben pro Grat. */
function panorama(b) {
  const r = zufall(124);
  const schnee = [0xfff9e8, 0xf2f7ff, 0xd3e4f8, 0xb4cae7].map(fern);
  const stein = [0xa9b9cf, 0x8fa8c7, 0x718fb7, 0x5e7ba2].map(fern);
  function gipfel(x, z, radius, h, versatz) {
    const n = 16, spitze = [x + versatz, h, z], ring = [];
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n, dx = radius * Math.cos(a), dz = radius * Math.sin(a);
      const k = 0.22 + r() * 0.28, grat = i % 2 ? 0.98 : 0.68, m = 0.52 + r() * 0.17;
      const punkt = (t, f) => [x + (1-t) * versatz + dx*f, h - t*(h - TIEF + 0.4), z + dz*f];
      ring.push([punkt(k * 0.46, k * 0.42 * grat), punkt(k, k * grat), punkt(m, m * grat), punkt(1, 1)]);
    }
    for (let i = 0; i < n; i++) {
      const a = ring[i], c = ring[(i+1) % n], licht = Math.cos((i+0.5)*Math.PI*2/n);
      const ton = Math.max(0, Math.min(3, Math.floor(1.85 + licht * 1.44 + (i%2 ? 0.56 : -0.56))));
      // Richtung vom Fuss über den Grat zur Spitze. Alle Dreiecke zeigen nach aussen.
      b.mit(schnee[ton]).flaeche([spitze, c[0], a[0]]);
      for (let j = 0; j < 3; j++) {
        const s = j === 0 ? schnee : stein;
        b.mit(s[ton]).flaeche([a[j], c[j], c[j+1]]);
        b.mit(s[j === 2 ? 1 : Math.min(3,ton+1)]).flaeche([a[j], c[j+1], a[j+1]]);
      }
    }
  }
  for (let i = 0; i < 12; i++) gipfel(-38 + i*7, -40 + r()*2, 8 + r()*4, 5 + r()*6, r()*4-2);
  for (const s of [-1,1]) for (let i = 0; i < 5; i++)
    gipfel(s * (35 + r()*2), -31 + i*8.5, 9 + r()*3, 5 + r()*5, s*1.6);
  gipfel(-18,-31,13,11,-2.6); gipfel(-8,-30,9,7,2);
  gipfel(3,-33,12,15.3,-2.1); gipfel(11,-30,8,9,-1.8); gipfel(21,-32,11,11,2);

  // Ein bewaldeter Vordergrat taucht in der Mitte ins Nebelmeer.
  const wald = [0x496581,0x577b96,0x7290a6].map((f) => stoff(f, { fest: true, grob: true, muster: M.baum }));
  const hang = (x) => [x, Math.min(3, Math.abs(x)*0.21) - 1.7 + 0.5*Math.sin(x*0.64), -23 + Math.sin(x*0.3)];
  for (let x = -34; x < 34; x++) {
    const a = hang(x), c = hang(x+1);
    b.mit(schnee[2]).weg([a,c,[x+1,TIEF,c[2]+5],[x,TIEF,a[2]+5]], [x,TIEF-8,-26]);
    for (let j=0; j<3; j++) {
      const [u,y,z] = hang(x + j/3), h = 0.5 + r()*1.6;
      b.mit(wald[Math.floor(r()*3)]).weg([[u-0.27,y-0.25,z],[u+0.27,y-0.25,z],[u,y+h,z]], [x,0,-30]);
    }
  }
}
/** Die Bergstation rechts hinten: Die Gondel fährt von links hinein. Davor der gedeckte Gang: Aus seinem dunklen Tor kommen die Gäste auf den Steg */
function station(b) {
  const x0 = 7.7, x1 = 13, z0 = -10.2, z1 = -3.6, h = 4.5, E = PL.SEIL, gy = -0.12, tor = 3.9;
  b.mit(A.beton).kasten(x0 - 0.1, gy, z0, x1, 0.1, z1 + 0.1, 0.02); for (const [a, c] of [[z0, E.z - 1.25], [E.z + 1.25, z1]]) b.mit(A.block[2]).kasten(x0, 0.1, a, x0 + 0.2, h, c, 0.015); b.mit(A.block[1]).kasten(x0, 0.1, z1 - 0.2, x1, h, z1, 0.015); b.mit(A.block[2]).kasten(x0, tor, E.z - 1.25, x0 + 0.2, h, E.z + 1.25, 0.015);
  b.mit(A.dunkel).weg([[x0 + 0.21, 0.1, E.z - 1.25], [x0 + 0.21, 0.1, E.z + 1.25], [x0 + 0.21, tor, E.z + 1.25], [x0 + 0.21, tor, E.z - 1.25]], [x0 + 9, 2, E.z]);      // das Tor, in das die Gondel fährt: Dahinter ist es dunkel
  b.mit(A.balken).kasten(x0 - 0.3, h - 0.1, z0, x1, h, z1 + 0.3, 0.01); b.mit(A.schnee).kasten(x0 - 0.3, h, z0, x1, h + 0.28, z1 + 0.3, 0.06);
  b.bei((x0 + x1) / 2 - 0.4, 3.25, z1 + 0.012, () => { b.mit(A.rot).kasten(-1.7, -0.1, 0, 1.7, 0.42, 0.04, 0.012); b.mit(A.weiss); b.bei(0, 0.04, 0.04, () => schrift(b, 'BERGSTATION', 0.26, 0.008, 0.08, false)); });
  for (const x of [10.4, 12.0]) { b.mit(A.fenster).kasten(x - 0.4, 1.4, z1, x + 0.4, 2.3, z1 + 0.012, 0); b.mit(A.balken).rahmen(x - 0.46, 1.34, x + 0.46, 2.36, z1, 0.06, 0.03, 0.006); }
  // der gedeckte Gang zum Steg: Wände, Dach unter Schnee, das dunkle Tor zur Terrasse. Die Gäste treten aus dem Dunkel heraus
  const g0 = STEG[1], g1 = 9.2, a = WEG[0] - 0.08, c = WEG[1] + 0.08, gh = 2.3, th = 2.05;
  dielen(b, g0, WEG[0], g0 + 0.5, WEG[1], 47, A.deck); b.mit(A.block[1]).kasten(g0, gy, a, g1, gh, a + 0.1, 0.012); b.mit(A.block[3]).kasten(g0, gy, c - 0.1, g1, gh, c, 0.012); b.mit(A.block[2]).kasten(g0, th, a + 0.1, g0 + 0.1, gh, c - 0.1, 0.01); b.mit(A.block[2]).kasten(g1 - 0.1, gy, a + 0.1, g1, gh, c - 0.1, 0.012);
  b.mit(A.dunkel).weg([[g0 + 0.45, 0, a + 0.1], [g0 + 0.45, 0, c - 0.1], [g0 + 0.45, th, c - 0.1], [g0 + 0.45, th, a + 0.1]], [g0 + 9, 1, 0]); b.mit(A.dunkel).weg([[g0, th - 0.01, a + 0.1], [g0 + 0.45, th - 0.01, a + 0.1], [g0 + 0.45, th - 0.01, c - 0.1], [g0, th - 0.01, c - 0.1]], [0, 99, 0]);
  b.mit(A.balken).kasten(g0 - 0.25, gh, a - 0.2, g1, gh + 0.06, c + 0.2, 0.01); b.mit(A.schnee).kasten(g0 - 0.25, gh + 0.06, a - 0.2, g1, gh + 0.26, c + 0.2, 0.06);
  b.bei(g0 - 0.012, 2.1, (a + c) / 2, () => { b.drehY(-P2); b.mit(A.emaille).kasten(-0.5, -0.03, 0, 0.5, 0.17, 0.02, 0.008); b.mit(A.weiss); b.bei(0, 0.03, 0.02, () => schrift(b, 'TERRASSE', 0.1, 0.004, 0.08, false)); });
}
/** Der Winterhimmel ringsum: am Horizont dunstig hell, nach oben so blau wie der Hintergrund der Ich-Sicht (LICHT.ferne). Alles in fester Farbe */
function himmel(b) {
  const mix = (c, d, t) => [0, 8, 16].reduce((x, s) => x | (Math.round(((c >> s) & 255) + (((d >> s) & 255) - ((c >> s) & 255)) * t) << s), 0);
  const STUFEN = [[TIEF - 0.6, 0xe9f2fb], [0, 0xd6e8f8], [5, 0xb2d5f3], [12, 0x94c5f0], [20, PL.LICHT.ferne]], farbe = (y) => { let i = 0; while (i + 2 < STUFEN.length && y > STUFEN[i + 1][0]) i++; const [u, v] = [STUFEN[i], STUFEN[i + 1]]; return mix(u[1], v[1], Math.max(0, Math.min(1, (y - u[0]) / (v[0] - u[0])))); };
  const X = 40, Z0 = -44, Z1 = 12, ring = [[[-X, Z0], [X, Z0], [0, Z0 - 30]], [[-X, Z1], [-X, Z0], [-X * 3, 0]], [[X, Z0], [X, Z1], [X * 3, 0]], [[X, Z1], [-X, Z1], [0, Z1 + 30]]], y0 = TIEF - 0.6, n = 90;      // viele schmale Bänder: Bei wenigen sieht man Streifen
  for (let i = 0; i < n; i++) { const u = y0 + ((20 - y0) * i) / n, v = y0 + ((20 - y0) * (i + 1)) / n, s = fern(farbe((u + v) / 2)); for (const [p, q, h] of ring) b.mit(s).weg([[p[0], u, p[1]], [q[0], u, q[1]], [q[0], v, q[1]], [p[0], v, p[1]]], [h[0], 1, h[1]]); }
}
