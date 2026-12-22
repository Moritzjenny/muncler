// Ort 5, «Berghütte»: Küche und Sonnenterrasse. Vorlagen: docs/bilder/orte/05-Berghuette/.
// Wie an der Raststätte teilen sich beide eine Wand mit Ausgabe und Schwingtür: In kueche(b) steht dahinter ein Stück Terrasse, in saal(b) ein Stück Küche,
// jedes nur so weit, wie es hinter der eigenen Wand liegt. DX: so weit liegt die Terrasse rechts von der Küche (Pass und Luke sind derselbe Fleck auf dem Sims).
// Die Terrasse liegt im Freien: Hinter dem Geländer bricht der Berg ab, darunter liegt das Nebelmeer, dahinter stehen die Gipfel. Von rechts kommt man durch
// den gedeckten Gang von der Bergstation. In der Küche liegt um die Wände die dunkle Kappe; was draussen höher ist als sie, sieht nur die Ich-Sicht (nurIch).
// Möbel, Email, Ski, Schnee auf den Balken: alles aus Blender («huette» gibt es nur hier, «landhaus» auch an anderen ländlichen Orten).
// Was sich bewegt oder nicht jeden Tag da ist (Feuer, Scheite, Glocke, Gondel, Käse, Brot, Caquelon), baut die Bühne: src/spiel/orte/huette/buehne.js.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { THEKE, TISCH } from '../src/gemeinsam/grundriss.js';
import { zufall } from '../src/gemeinsam/form.js';
import { HUETTE } from '../src/gemeinsam/orte/huette.js';
import { F } from './farben.js';
import { kappe, kiste, tellerstapel, haengepfanne, holzrahmen, holzfelder, laufmeter, deckenbalken, landschrank, liegend, karotuch, nurIch } from './teile.js';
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
  diele: stoff([0.6, 0.41, 0.265], { muster: M.diele }), deck: stoff([0.66, 0.5, 0.36], { muster: M.terrassendiele }),
  balken: stoff(0x8a5a34, { muster: M.holzX }), balkenZ: stoff(0x8a5a34, { muster: M.holzZ }), arve: stoff(0xd99b5f, { muster: M.holzX }), arveZ: stoff(0xd99b5f, { muster: M.holzZ }), platte: stoff(0xd7a268, { muster: M.holzX }),
  decke: stoff(0xe0a868, { leucht: 0.12, muster: M.dielenZ }), deckeFern: stoff(0xe0a868, { leucht: 0.3 }),
  emaille: stoff(0x2f5f82, { art: 'glanz' }), emailleDunkel: stoff(0x23445a), rot: stoff(0xd5332c, { art: 'glanz' }), weiss: stoff(0xf4f8fb, { art: 'glanz' }), weissTuch: stoff(0xf7f3ea),
  messing: stoff(0xd9a23a, { art: 'metall', rau: 0.36 }), eisen: stoff(0x2f2b2b, { art: 'metall', rau: 0.6 }), stahl: stoff(0xb9b7b4, { art: 'metall', rau: 0.4 }),
  schnee: stoff(0xf4f8fb, { muster: M.schnee }), schneeFern: stoff(0xf1f6fb, { fest: true, grob: true, muster: M.schnee }), eis: stoff(0x99c9ef, { art: 'glanz' }), tanne: stoff(0x3a6b52, { muster: M.nadel }), tanneDunkel: stoff(0x2c5644, { muster: M.nadel }), frost: [0xf6fafd, 0xe6eff8].map((f) => stoff(f, { muster: M.nadel })), stamm: stoff(0x5d4330), rinde: stoff(0x5a4030),
  lampe: stoff(0xffc870, { leucht: 1.5 }), fenster: stoff(0xffd98a, { leucht: 1.2 }), dunkel: stoff(0x191513), beton: stoff(0xb9bcc0), betonDunkel: stoff(0x8e9298), kohle: stoff(0x1c1716), karotte: stoff(0xf07f22),
  ski: [0xd5332c, 0x2c5ea8, 0x2c5ea8, 0xf2c23a, 0xf2c23a],
  fels: fern(0x7f93aa), nebel: [0xf8fbfe, 0xecf3fa, 0xe0ebf6].map(fern), seil: fern(0x2a2c30),
};

/** Die Farben für alles, was aus Blender kommt und sich einfärben lässt */
const T = { blau: 0x2f6a94, rot: 0xc9302a, arve: 0xdda566, balken: 0x9a673c, rahmen: 0xc98a4c, feld: 0xc99052 };

// ---------- Bauteile ----------
const bodenflaeche = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Riemenboden: Fugen, Stösse und Maser zeichnet das Muster (src/spiel/raum.js) */
const dielen = (b, x0, z0, x1, z1, s = A.diele) => bodenflaeche(b, x0, z0, x1, z1, s);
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
/** Emailletopf mit Deckel, steht auf y = 0. r: Halbmesser, h: Höhe ohne Deckel */
const emailletopf = (b, r = 0.14, h = 0.14, ton = T.blau) => b.in(() => { b.mass(r / 0.14, h / 0.135, r / 0.14); b.modell('huette/emailtopf', { ton }); });
/** Blauer Schrank mit hellen Linien, die Rückseite bei z = 0, obenauf ein Brett aus Arve (Oberkante h) */
function schrank(b, x0, x1, tiefe, h, laden = h > 0.65) { landschrank(b, x0, x1, tiefe, h - 0.045, T.blau, A.emaille, A.emailleDunkel, laden, ['huette/ladeblau', 'huette/tuerblau']); liegend(b, 'landhaus/holzplatte', x0 - 0.015, 0, x1 + 0.015, tiefe + 0.035, h, T.arve, 0.08); }
/** Ein Balken als Abschluss oben an einer Wand entlang von x (die Wand bei z = 0) */
const deckband = (b, x0, x1) => b.in(() => { b.schieb(0, H, 0); b.mass(1, (OBEN - H) / 0.24, 1); laufmeter(b, 'landhaus/balken', x0, x1, T.balken); });
/** Eine Reihe aus gleichen Stücken von je 1.5 m entlang von x, das letzte etwas gestaucht. Jedes zweite ist gespiegelt */
function reihe(b, name, l) { const n = Math.max(1, Math.round(l / 1.5)), w = l / n; for (let i = 0; i < n; i++) b.bei((i + 0.5) * w, 0, 0, () => { b.mass((i % 2 ? -w : w) / 1.5, 1, 1); b.modell(name); }); }
/** Stalllaterne: hängt bei y = 0 an einem Draht, ihr Ring bei y0 (negativ). Das Glas leuchtet */
function laterne(b, y0, glas = A.lampe) { if (y0) b.mit(A.eisen).rohr([[0, 0, 0], [0, y0, 0]], 0.006, 5); b.bei(0, y0, 0, () => { b.modell('huette/laterne'); b.mit(glas).dreh([[0.045, -0.292], [0.066, -0.27], [0.066, -0.14], [0.048, -0.12]], 10); }); }
/** Wimpel an einer Schnur von p nach q, hängt durch */
function wimpel(b, p, q, n, tief = 0.12) {
  const ort = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * tief, p[2] + (q[2] - p[2]) * t], w = Math.atan2(p[2] - q[2], q[0] - p[0]);
  b.mit(A.eisen).rohr(Array.from({ length: 13 }, (_, i) => ort(i / 12)), 0.004, 4, false);
  for (let i = 0; i < n; i++) b.bei(...ort((i + 0.5) / n), () => { b.drehY(w); b.drehX(((i * 37) % 7 - 3) * 0.02); b.modell('huette/wimpel'); });
}
/** Ein Haufen Schnee, liegt auf y = 0. r: halbe Breite, h: Höhe */
function schneehaufen(b, x, z, r, h, samen = 1, y = 0) { b.bei(x, y, z, () => { b.drehY(samen * 2.4); b.mass(r / 0.31, h / 0.17, r / 0.27); b.modell('huette/schneehaufen'); }); }
/** Tanne mit Schnee auf den Ästen, steht auf y = 0: vier Stufen, bei jeder schauen unten die grünen Spitzen hervor. Die Zweige wachsen im Spiel darauf (laub.js), weisse auf Weiss */
function tanne(b, hoch = 3, samen = 1) {
  const r = hoch * 0.31; b.mit(A.stamm).zylinder(0.09, 0.07, hoch * 0.2, 6, { deckel: false });
  for (let i = 0; i < 4; i++) {
    const y0 = hoch * (0.12 + i * 0.205), y1 = hoch * (0.46 + i * 0.18), q = r * (1 - i * 0.215), t = 0.3 + ((samen * 3 + i * 5) % 4) * 0.05, ring = [q * (1 - t * 0.92), y0 + (y1 - y0) * t];
    b.mit((i + samen) % 2 ? A.tanneDunkel : A.tanne).dreh([[q, y0], ring], 7, { boden: true, start: samen + i }); b.mit(A.frost[(i + samen) % 2]).dreh([ring, [0, y1]], 7, { start: samen + i });
  }
}

// ============================================================ Küche ============================================================
export function kueche(b) {
  kappe(b, K, OBEN, { links: 48, rechts: 56, hinten: 44, vorne: VK, schuerze: true });
  kuecheInnen(b); kWaende(b); thekeK(b);
  b.bei(DX, 0, 0, () => { terrasse(b, K.x1 - DX + 0.01, VK); gelaende(b, VK); hangtannen(b); vordergrat(b, (y) => y < OBEN - 0.1); nurIch(b, 1, () => { hochDraussen(b, (y) => y >= OBEN - 0.1); himmel(b); gelaender(b, [K.x1 - DX + 0.35, VK - 0.06], [STEG[0] - 0.06, VK - 0.06], 14); }); });      // das Geländer vorne: Durch die Ausgabe sieht man, wo die Terrasse aufhört
  nurIch(b, 2, kDecke); nurIch(b, 1, () => { kVorderwand(b); for (const x of [-0.85, 0.85]) b.bei(x, OBEN - 0.16, 0.7, () => laterne(b, -0.55)); });
}
/** Was auch die Terrasse durch die Ausgabe von der Küche sieht */
function kuecheInnen(b, rechts = K.x1) {
  dielen(b, K.x0, K.z0, rechts, VK);
  holzofen(b); beige(b); kLinks(b); insel(b); bord(b);
}
/** Die Rückwand mit den vier Fenstern, bis x1. Die Küche und die Kulisse der Terrasse bauen dieselbe */
function rueckwand(b, x1 = K.x1) {
  const z = K.z0, hz = [0, 1, z - 9];
  blockwand(b, [K.x0, z], [x1, z], hz, FENSTER.map(([a, c]) => [a - K.x0, c - K.x0, FY[0], FY[1]]), 1); b.bei(0, 0, z, () => deckband(b, K.x0, x1));
  FENSTER.forEach(([a, c], i) => b.bei(0, 0, z, () => {
    const m = (a + c) / 2, y = FY[0] + 0.012; holzrahmen(b, a, FY[0], c, FY[1], T.rahmen, 0.75); b.bei(m, FY[1] - 0.02, 0.012, () => { b.mass(c - a - 0.05, 1, 1); b.modell('huette/vorhang'); });
    b.mit(A.balken).kasten(m - 0.018, FY[0], -0.03, m + 0.018, FY[1], 0.005, 0.005); b.kasten(a, (FY[0] + FY[1]) / 2 + 0.06, -0.03, c, (FY[0] + FY[1]) / 2 + 0.092, 0.002, 0.005);
    b.mit(A.arve).kasten(a - 0.03, FY[0] - 0.012, 0.004, c + 0.03, y, 0.13, 0.006);      // das Fensterbrett: Darauf stehen Dosen, Blumen und die Kanne
    if (i === 0) for (const x of [a + 0.2, a + 0.36]) b.bei(x, y, 0.066, () => { b.drehY(x * 3 + 7.4); b.modell('huette/dose'); });
    if (i === 1) b.bei(m - 0.24, y, 0.07, () => { b.mass(0.85); b.modell('huette/kreuztopf'); b.bei(0, 0.085, 0, () => b.modell('huette/edelweiss')); });
    if (i === 3) b.bei(m + 0.2, y, 0.075, () => { b.drehY(0.4); b.mass(0.86); b.modell('huette/kaffeekanne', { ton: T.blau }); });
  }));
}
function kWaende(b) {
  const x = K.x1, hl = [K.x0 - 9, 1, 0], hr = [x + 9, 1, 0];
  rueckwand(b); blockwand(b, [K.x0, VK], [K.x0, K.z0], hl, [], 2);
  blockwand(b, [x, K.z0], [x, VK], hr, [[O[0] - K.z0, O[1] - K.z0, OY[0], OY[1]], [T0 - K.z0, T1 - K.z0, 0, TH]], 3);      // rechts: die Ausgabe und die Schwingtür
  for (const [px, w] of [[K.x0, P2], [K.x1, -P2]]) b.bei(px, 0, 0, () => { b.drehY(w); if (w > 0) deckband(b, -VK, -K.z0); else deckband(b, K.z0, VK); });
  for (const xe of [K.x0 + 0.004, K.x1 - 0.064]) b.mit(A.balkenZ).kasten(xe, 0, K.z0 + 0.004, xe + 0.06, H, K.z0 + 0.064, 0.008);      // Eckpfosten
  tuerrahmen(b, x, -1);
  wimpel(b, [x - 0.05, 2.38, K.z0 + 0.2], [x - 0.05, 2.38, O[1] + 0.35], 8, 0.1); wimpel(b, [K.x0 + 0.05, 2.38, 1.6], [K.x0 + 0.05, 2.38, -0.5], 6, 0.1);
  // Werkzeug, Topflappen und ein Tuch neben den Fenstern
  b.bei(3.02, 1.72, K.z0, () => b.modell('huette/kochbesteck')); b.bei(2.72, 1.18, K.z0, () => b.modell('huette/topflappen')); b.bei(1.9, 1.08, K.z0, () => { b.mit(A.eisen).rohr([[-0.09, 0, 0], [-0.09, 0, 0.05], [0.09, 0, 0.05], [0.09, 0, 0]], 0.005, 5); b.bei(0, 0, 0.045, () => karotuch(b, 0.8, 1)); });
}
/** Der Rahmen der Schwingtür, in der Wand bei x. seite: wohin er schaut (−1: nach links in die Küche) */
function tuerrahmen(b, x, seite) { b.bei(x, 0, 0, () => { b.drehY(seite * P2); holzrahmen(b, seite < 0 ? T0 : -T1, null, seite < 0 ? T1 : -T0, TH, T.rahmen); }); }
/** Der schwarze Holzofen an der Rückwand: links der Feuerraum (die Flammen zeichnet die Bühne), darauf die Herdplatte mit den Ringen für Pfannen und Caquelon */
function holzofen(b) {
  const [x0, , x1] = PL.HERD, zw = K.z0 + 0.004, top = 0.775;
  b.bei((x0 + x1) / 2, 0, zw, () => b.modell('huette/holzofen')); b.bei(x0 + 0.28, top, zw + 0.19, () => b.modell('huette/ofenrohr'));
  b.bei(-2.6, top, zw + 0.2, () => { b.drehY(-0.5); b.modell('huette/wasserkessel', { ton: T.rot }); });
  b.bei(-2.3, 0.672, zw + 0.858, () => karotuch(b, 0.85, 0.95));
}
/** Das Gestell der Scheiterbeige links neben dem Ofen. Die Scheite selbst legt die Bühne hinein: so viele, wie gerade da sind */
function beige(b) {
  const [, z0, x1, z1] = PL.BEIGE, xw = K.x0 + 0.004;
  for (const x of [xw + 0.16, x1 - 0.14]) b.mit(A.balkenZ).kasten(x - 0.04, 0, z0 + 0.03, x + 0.04, 0.06, z1 - 0.03, 0.008);
  for (const z of [z0 + 0.045, z1 - 0.045]) { for (const x of [xw + 0.05, x1 - 0.06]) b.mit(A.balken).kasten(x - 0.035, 0, z - 0.035, x + 0.035, 0.95, z + 0.035, 0.008); b.mit(A.balken).kasten(xw + 0.02, 0.86, z - 0.028, x1 - 0.03, 0.92, z + 0.028, 0.006); }
}
function kLinks(b) {
  const xw = K.x0 + 0.004, x1 = -2.8, tief = x1 - xw - 0.035;
  // Kartoffeln: eine Kiste auf einem blauen Schränkchen. Eier: ein Korb auf dem Schränkchen daneben
  b.bei(xw, 0, 0, () => { b.drehY(P2); schrank(b, -0.38, 0.48, tief, 0.625, false); schrank(b, -1.48, -0.62, tief, 0.745); });
  b.bei(S.kartoffel.x - 0.02, 0.625, S.kartoffel.z, () => { b.drehY(P2); kiste(b, 'kartoffel', 0.74, 0.6, 3); }); b.bei(S.ei.x, 0.745, S.ei.z, () => { b.drehY(0.5); b.modell('huette/eierkorb'); });
  // Wandbrett mit Emailletöpfen, und kupferne Pfannen über der Scheiterbeige
  b.bei(xw, 0, 0, () => { b.drehY(P2); liegend(b, 'landhaus/holzplatte', -1.4, 0, 0.4, 0.28, 1.585, T.arve, 0.08); for (const x of [-1.2, -0.5, 0.2]) b.bei(x, 1.54, 0, () => { b.mass(1, 0.8, 0.8); b.modell('moebel/konsole'); }); });
  b.bei(xw + 0.15, 1.585, -0.12, () => emailletopf(b, 0.11, 0.13)); b.bei(xw + 0.15, 1.585, 0.3, () => emailletopf(b, 0.09, 0.1, T.rot)); b.bei(xw + 0.15, 1.585, 0.72, () => { b.drehY(1.9); b.modell('huette/kaffeekanne', { ton: T.blau }); }); b.bei(xw + 0.15, 1.585, 1.14, () => tellerstapel(b, 6, 0.13));
  for (const [z, r] of [[-1.5, 0.13], [-1.08, 0.1]]) b.bei(K.x0, 1.8, z, () => { b.drehY(P2); haengepfanne(b, r); });
}
/** Die Insel: ein Arventisch mit zwei Brettern. Käserad und Brot liegen erst am zweiten Tag darauf (Bühne) */
function insel(b) {
  const [x0, z0, x1, z1] = PL.INSEL_ORT, top = 0.752, m = [(x0 + x1) / 2, (z0 + z1) / 2];
  b.bei(m[0], 0, m[1], () => b.modell('huette/tischgestell')); b.bei(m[0], top - 0.055, m[1], () => b.modell('huette/arvenplatte'));
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, top, S[id].z, () => { b.mass(0.88, (S[id].h - top) / 0.045, 0.96); b.modell('moebel/schneidbrett'); });
  b.bei(-0.9, 0.235, 0.7, () => emailletopf(b, 0.17, 0.17)); b.bei(-0.36, 0.235, 0.7, () => tellerstapel(b, 8, 0.17)); b.bei(0.42, 0.235, 0.7, () => emailletopf(b, 0.15, 0.15, T.rot)); b.bei(0.95, 0.235, 0.7, () => tellerstapel(b, 6, 0.17));
  b.bei(x0 + 0.45, 0.735, z1 - 0.012, () => karotuch(b, 0.96, 1.25));
}
/** Das Buffet an der Rückwand: Darauf steht der Tellerstapel auf einem runden Brett, daneben ist Platz für den Wecker */
function bord(b) {
  const [x0, , x1, z1] = PL.BORD, zw = K.z0 + 0.004; b.bei(0, 0, zw, () => schrank(b, x0 + 0.015, x1 - 0.015, z1 - zw, THEKE));
  b.bei(S.teller.x, THEKE, S.teller.z, () => b.mit(F.brett).dose(0.25, S.teller.h - 0.008 - THEKE, 16, 0.008));
}
/** Die Theke an der Ausgabe, von der Küche aus: hinten die Spüle, dann die drei Plätze für fertige Teller. Sie endet vor der Schwingtür */
function thekeK(b) {
  const x0 = PL.THEKE[0], x1 = K.x1, z0 = K.z0 + 0.004, z1 = ENDE, sz = S.spuele.z, tief = x1 - x0, bz0 = sz - 0.46, bz1 = sz + 0.46;
  b.bei(x1, 0, 0, () => {
    b.drehY(-P2);      // hier zeigt x zur Kamera hin und z in die Küche
    landschrank(b, bz1, z1, tief, 0.705, T.blau, A.emaille, A.emailleDunkel, true, ['huette/ladeblau', 'huette/tuerblau']);
    b.mit(A.emailleDunkel).kasten(z0, 0, 0, bz1, 0.08, tief - 0.05, 0); b.mit(A.emaille).kasten(z0, 0.08, 0, bz1, 0.44, tief - 0.03, 0, '+y'); for (const [a, c] of [[z0, bz0], [bz1 - 0.012, bz1]]) b.kasten(a, 0.44, 0, c, 0.705, tief - 0.03, 0, '-y');
    b.bei(sz, 0.1, tief - 0.03, () => { for (const k of [-1, 1]) b.bei(k * 0.215, 0, 0, () => { b.mass(k, 1, 1); b.modell('huette/tuerblau', { ton: T.blau, auf: { x: 0.41, y: 0.32, rand: [0.1, 0.15] } }); }); });
    b.bei(sz, 0, tief - 0.846, () => b.modell('moebel/spuelbecken')); b.bei(sz, 0.75, 0.07, () => b.modell('moebel/hahn'));
    liegend(b, 'landhaus/holzplatte', bz1, -0.004, z1 + 0.02, tief + 0.02, 0.75, T.arve, 0.08); liegend(b, 'landhaus/holzplatte', z0, -0.004, bz0, tief + 0.02, 0.75, T.arve, 0.06);
    // Rahmen der Ausgabe. Über der Spüle ein Wandbrett mit roten Tassen, vorne ein Tuch
    holzrahmen(b, O[0], OY[0], O[1], OY[1], T.rahmen);
    const a = z0 + 0.06, c = O[0] - 0.2; liegend(b, 'landhaus/holzplatte', a, 0.004, c, 0.28, 1.535, T.arve, 0.06); for (const z of [a + 0.12, c - 0.12]) b.bei(z, 1.49, 0, () => { b.mass(1, 0.75, 0.75); b.modell('moebel/konsole'); });
    for (let i = 0; i < 4; i++) b.bei(a + 0.17 + i * 0.22, 1.535, 0.15, () => { b.drehY((i % 3 - 1) * 0.35); b.mass(1.2); b.modell('huette/tasse'); });
    b.bei(1.2, 0.69, tief + 0.012, () => karotuch(b, 0.85, 1));
  });
}
function kDecke(b) { const y = OBEN; b.mit(A.decke).weg([[K.x0, y, K.z0], [K.x1, y, K.z0], [K.x1, y, VK], [K.x0, y, VK]], [0, 99, 0]); for (const x of [-2.7, -0.9, 0.9, 2.7]) deckenbalken(b, x, y, K.z0, VK, T.balken); }
/** Die Wand im Rücken der Kamera: Garderobe mit Skijacken, gekreuzte Holzski, die Hüttenordnung, eine Bank mit Skischuhen */
function kVorderwand(b) {
  blockwand(b, [K.x1, VK], [K.x0, VK], [0, 1, VK + 9], [], 5);
  b.bei(0, 0, VK, () => {
    b.drehY(Math.PI);                                 // hier zeigt x nach links und z in den Raum
    deckband(b, -K.x1, -K.x0);
    b.mit(A.balken).kasten(-2.95, 1.62, 0.004, -1.25, 1.72, 0.04, 0.008); for (let i = 0; i < 5; i++) b.mit(A.eisen).rohr([[-2.75 + i * 0.32, 1.66, 0.04], [-2.75 + i * 0.32, 1.66, 0.1], [-2.75 + i * 0.32, 1.7, 0.11]], 0.008, 5);
    for (const [x, ton] of [[-2.75, T.rot], [-2.11, 0x2c5ea8], [-1.47, 0xf2c23a]]) b.bei(x, 1.69, 0.03, () => b.modell('huette/skijacke', { ton }));
    b.mit(A.arve).kasten(-2.95, 1.86, 0.004, -1.25, 1.89, 0.24, 0.006); b.bei(-2.43, 1.89, 0.12, () => b.modell('huette/muetze')); b.bei(-1.7, 1.89, 0.12, () => { b.drehY(1.2); b.modell('huette/muetze'); });      // Mützen auf dem Brett
    b.bei(0.6, 1.5, 0.004, () => b.modell('huette/altski')); b.bei(2.15, 1.55, 0.004, () => b.modell('huette/ordnung'));
    b.bei(-0.35, 0, 0.22, () => b.modell('huette/bank')); for (const [x, ton] of [[-0.78, T.rot], [-0.6, T.rot], [-0.12, 0x2f5f82], [0.06, 0x2f5f82]]) b.bei(x, 0.42, 0.18, () => { b.drehY(x * 0.4); b.modell('huette/skischuh', { ton }); });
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
  dielen(b, links, z0, x1, z1, A.deck); dielen(b, x1, z0, STEG[1], WEG[1], A.deck);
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
  b.bei(x, 0, z, () => {
    b.in(() => { b.mass((PL.BANK.breit - 0.02) / 0.78, 1, 1); b.modell('huette/picknicktisch'); });
    b.bei(0, TISCH, -0.3, () => { b.drehY(x * 1.7); b.modell('huette/tasse'); b.mit(A.weissTuch).bei(0, 0.045, 0, () => { b.kasten(-0.024, 0, -0.004, 0.024, 0.08, 0.004, 0); b.kasten(-0.004, 0, -0.024, 0.004, 0.072, 0.024, 0); }); });      // Tasse mit Servietten
  });
}
/** Der rote Sonnenschirm, zugeklappt: Offen stünde er dem Blick von oben auf die Tische im Weg */
function sonnenschirm(b) { const [x, z] = PL.SCHIRM; b.bei(x, 0, z, () => b.modell('huette/schirm')); }
/** Geländer von a nach c ([x, z]): Pfosten mit Schneemützen, zwei Balken, Schnee auf dem oberen. pfostenA: Am Anfang steht ein Pfosten */
function gelaender(b, a, c, samen, pfostenA = true) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 1.5)), w = Math.atan2(a[1] - c[1], c[0] - a[0]);
  b.bei(a[0], 0, a[1], () => {
    b.drehY(w);      // hier zeigt x von a nach c
    for (let i = pfostenA ? 0 : 1; i <= n; i++) b.bei((l * i) / n, 0, 0, () => { b.drehY(((i + samen) % 4) * P2); b.modell('huette/pfahl'); b.bei(0, 1.02, 0, () => { b.mass(1, 0.8 + ((i * 7 + samen) % 5) * 0.09, 1); b.modell('huette/schneekappe'); }); });
    for (const y of [0.42, 0.86]) b.bei(0, y, 0, () => reihe(b, 'huette/latte', l)); b.bei(0, 0.962, 0, () => reihe(b, 'huette/schneestreif', l));
  });
}
/** Ski und Stöcke lehnen hinten rechts am Geländer */
function skistaender(b) {
  const [x0, , x1] = PL.SKI, z = G.z0 - 0.06;
  A.ski.forEach((ton, i) => b.in(() => { b.schieb(x0 + 0.16 + i * 0.2, 0, z + 0.27); b.drehX(-0.13); b.drehZ(((i * 3) % 4 - 1.5) * 0.012); b.modell('huette/ski', { ton }); }));
  for (const [x, ton] of [[x1 - 0.42, T.rot], [x1 - 0.32, T.rot], [x1 - 0.16, 0x2c5ea8], [x1 - 0.06, 0x2c5ea8]]) b.in(() => { b.schieb(x, 0, z + 0.2); b.drehX(-0.14); b.modell('huette/skistock', { ton }); });
}
/** Der Holzvorrat draussen: eine Beige unter Schnee, daneben der Scheitstock mit der Axt */
function holzlager(b) {
  const [x0, z0, , z1] = PL.HOLZ, n = 4, w = 0.19, zm = (z0 + z1) / 2 + 0.02;
  for (const x of [x0 + 0.03, x0 + 0.03 + n * w + 0.06]) for (const z of [zm - 0.15, zm + 0.15]) b.bei(x, 0, z, () => { b.mass(0.55, 0.62, 0.55); b.modell('huette/pfahl'); });
  for (let j = 0; j < 3; j++) for (let i = 0; i < n - (j % 2); i++) b.bei(x0 + 0.06 + (i + 0.5 + (j % 2) * 0.5) * w, 0.09 + j * 0.162, zm, () => { b.drehX(P2); b.drehY(i * 2.3 + j * 1.1); b.mass(0.95, 0.72, 0.95); b.modell('huette/beigenscheit'); });
  schneehaufen(b, x0 + 0.06 + n * w * 0.36, zm - 0.02, 0.36, 0.15, 0, 0.47); schneehaufen(b, x0 + 0.06 + n * w * 0.74, zm + 0.02, 0.27, 0.12, 0, 0.46);
  b.bei(x0 + 0.06 + n * w + 0.28, 0, zm + 0.02, () => b.modell('huette/hackstock'));
}
/** Das Fass mit dem Edelweiss neben der Tür */
function fass(b) {
  const [x, z, q] = PL.FASS; b.bei(x, 0, z, () => { b.mass(q / 0.2, 1, q / 0.2); b.modell('huette/fass'); b.bei(0, 0.44, 0, () => { b.mass(1.35); b.modell('huette/edelweiss'); }); b.bei(0.08, 0.44, -0.06, () => { b.drehY(2.2); b.mass(1.1); b.modell('huette/edelweiss'); }); });
}
/** Die Hütte von der Terrasse aus: die Blockwand mit Ausgabe und Tür, davor das Sims, auf das die Gäste ihre Teller gestellt bekommen */
function sLinks(b) {
  const x = G.x0, hl = [x - 9, 1, 0], [, s0, x1, s1] = PL.SIMS;
  blockwand(b, [x, VK], [x, K.z0], hl, [[VK - T1, VK - T0, 0, TH], [VK - O[1], VK - O[0], OY[0], OY[1]]], 7); tuerrahmen(b, x, 1);
  b.mit(A.balkenZ).kasten(x - 0.06, 0, K.z0 - 0.06, x + 0.05, OBEN, K.z0 + 0.05, 0.01);      // Eckpfosten hinten
  b.bei(x, 0, 0, () => {
    b.drehY(P2);      // hier zeigt x nach hinten und z auf die Terrasse
    holzrahmen(b, -O[1], OY[0], -O[0], OY[1], T.rahmen);
    // Sims: unten zu, damit man nicht zwischen den Beinen der Gäste hindurch in die Küche sieht
    const t = x1 - x - 0.06; b.mit(A.balken).kasten(-s1 + 0.05, 0, 0.004, -s0 - 0.05, 0.7, t, 0, '-y+y'); holzfelder(b, -s1 + 0.05, -s0 - 0.05, 0.07, 0.68, t, 5, T.feld); liegend(b, 'landhaus/holzplatte', -s1, 0, -s0, x1 - x + 0.03, PL.SCHIENE.y, T.arve, 0.08);
    // Schild über der Ausgabe, Laterne neben der Tür
    b.bei(-(O[0] + O[1]) / 2, 2.25, 0.012, () => b.modell('huette/ausgabe')); b.bei(-T1 - 0.34, 1.98, 0.004, () => { b.modell('huette/laternenarm'); b.bei(0, 0, 0.18, () => { b.mass(0.85); laterne(b, 0, A.fenster); }); });
  });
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
  b.bei(xe - 0.06, ye - 0.03, z1, () => { b.drehY(P2); b.mass(1, 1.05, 1); reihe(b, 'huette/traufe', z1 - z0); });      // Schnee quillt über die Traufe, darunter hängen Eiszapfen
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
  for (let x = -40; x < 40; x += 8) for (let z = -44; z < KANTE; z += 5) bodenflaeche(b, x, z, x + 8, Math.min(KANTE + 0.3, z + 5), A.nebel[0], TIEF);      // in Stücken: Durch die Fenster der Küche sieht man nur schmale Streifen davon, und eine einzige riesige Fläche fiele beim Backen durch die Prüfung, was man sieht
  const r = zufall(21); for (let i = 0; i < 46; i++) { const x = -38 + r() * 76, z = -42 + r() * 34, q = 2 + r() * 4; if (x > 4 && z > -13.5) continue; b.bei(x, TIEF - 0.2, z, () => { b.mit(A.nebel[i % 3]); b.mass(1, 0.2, 0.75); b.kugel(q, 1, 0.14, i); }); }
  for (let i = 0; i < 9; i++) schneehaufen(b, -9 + i * 1.7 + r(), KANTE + 0.5 + r() * 0.35, 0.5 + r() * 0.3, 0.16 + r() * 0.1, i + 30, y);
  // der Schneemann hinter dem Geländer trägt eine Kochmütze
  b.bei(-1.3, y, G.z0 - 0.62, () => { b.mit(A.schnee); b.bei(0, 0.3, 0, () => b.kugel(0.32, 2, 0.03, 2)); b.bei(0, 0.74, 0, () => b.kugel(0.23, 2, 0.03, 3)); b.bei(0, 1.06, 0, () => b.kugel(0.16, 2, 0.02, 4)); b.mit(A.kohle); for (const k of [-1, 1]) b.bei(k * 0.06, 1.1, 0.14, () => b.kugel(0.02, 0, 0)); for (const h of [0.66, 0.78]) b.bei(0, h, 0.22, () => b.kugel(0.022, 0, 0));
    b.mit(A.karotte).bei(0, 1.05, 0.15, () => { b.drehX(P2); b.dreh([[0.028, 0], [0, 0.17]], 6); }); b.mit(A.weissTuch).bei(0, 1.19, 0, () => { b.dose(0.1, 0.1, 10, 0.01); b.bei(0, 0.14, 0, () => { b.mass(1, 0.6, 1); b.kugel(0.14, 1, 0.08, 5); }); }); b.mit(A.rinde); for (const k of [-1, 1]) b.rohr([[k * 0.2, 0.8, 0], [k * 0.46, 0.98, 0.04], [k * 0.56, 1.1, 0.02]], [0.016, 0.012, 0.008], 5); });
}
/** Tannen am Hang unter der Hütte: Ihre Spitzen sieht man durch die Fenster der Küche, auch von oben */
function hangtannen(b) { for (const [x, z, h, s] of [[-3.1, -5.9, 2.7, 3], [-1.9, -6.9, 3.0, 6], [-0.5, -5.8, 2.3, 9], [1.2, -6.6, 3.1, 4], [2.3, -5.7, 2.4, 7]]) b.bei(x - DX, -2.35, z, () => tanne(b, h, s)); }
/** Was draussen höher ist als die Wände der Küche: Tannen, die Bergstation mit dem gedeckten Gang, das Seil der Gondel mit seiner Stütze, die Gipfel */
function hochDraussen(b, grat) {
  for (const [x, z, h, s] of [[6.05, -1.15, 3.2, 1], [7.5, -0.7, 3.8, 2], [8.9, -1.5, 2.9, 3], [6.6, 1.6, 2.6, 4], [8.2, 3.4, 3.4, 5], [-6.2, -3.95, 3.3, 6], [-8.4, -4.0, 2.7, 7], [-12.5, -3.6, 3.6, 8]]) b.bei(x, -0.12, z, () => tanne(b, h, s));
  nurIch(b, 1, () => { for (const [x, z, h, s] of [[-7, 10.6, 3.2, 9], [-3.2, 11.1, 2.6, 10], [1.5, 10.8, 3.4, 11], [5.4, 11.2, 2.8, 12], [9.5, 10.5, 3.6, 13], [-11, 9.6, 3.0, 14]]) b.bei(x, -0.12, z, () => tanne(b, h, s)); });      // im Rücken der Kamera
  station(b);
  // Stütze der Gondelbahn: Sie ragt aus dem Nebel, das Seil läuft von links unten nach rechts oben in die Station
  { const E = PL.SEIL, sy = (x) => E.y[0] + ((x - E.x[0]) / (E.x[1] - E.x[0])) * (E.y[1] - E.y[0]), mx = 1.4, my = sy(mx);
    b.mit(A.seil).rohr([[-30, sy(-30), E.z], [9.2, sy(9.2), E.z]], 0.022, 5, false);
    for (const k of [-1, 1]) b.mit(A.fels).rohr([[mx + k * 1.1, TIEF - 1, E.z - 0.9], [mx + k * 0.12, my - 0.1, E.z - 0.9]], [0.1, 0.06], 5, false); b.mit(A.seil).rohr([[mx, my + 0.14, E.z - 1.0], [mx, my + 0.14, E.z + 0.2]], 0.05, 5); for (let i = 1; i < 5; i++) { const t = i / 5, yy = TIEF - 1 + t * (my + 0.9 - TIEF), w = 1.1 - t * 0.98; b.mit(A.fels).rohr([[mx - w, yy, E.z - 0.9], [mx + w, yy + 0.5, E.z - 0.9]], 0.035, 4, false); } }
  panorama(b); vordergrat(b, grat);
}

const FELS = { schnee: [0xfff9e8, 0xf2f7ff, 0xd3e4f8, 0xb4cae7].map(fern), stein: [0xa9b9cf, 0x8fa8c7, 0x718fb7, 0x5e7ba2].map(fern) };
/** Ein Berg: Die Grate teilen sich Punkte an der Schneegrenze. Ihre Sonnenseite ist warm, die Rinnen sind blau. Feste Farben wie beim Himmel, ohne Lichtproben pro Grat. h: so hoch liegt die Spitze, versatz: so weit steht sie neben der Mitte */
function gipfel(b, r, x, z, radius, h, versatz) {
  const { schnee, stein } = FELS, n = 16, spitze = [x + versatz, h, z], ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n, dx = radius * Math.cos(a), dz = radius * Math.sin(a), k = 0.22 + r() * 0.28, grat = i % 2 ? 0.98 : 0.68, m = 0.52 + r() * 0.17;
    const punkt = (t, f) => [x + (1 - t) * versatz + dx * f, h - t * (h - TIEF + 0.4), z + dz * f];
    ring.push([punkt(k * 0.46, k * 0.42 * grat), punkt(k, k * grat), punkt(m, m * grat), punkt(1, 1)]);
  }
  for (let i = 0; i < n; i++) {
    const a = ring[i], c = ring[(i + 1) % n], licht = Math.cos(((i + 0.5) * Math.PI * 2) / n), ton = Math.max(0, Math.min(3, Math.floor(1.85 + licht * 1.44 + (i % 2 ? 0.56 : -0.56))));
    b.mit(schnee[ton]).flaeche([spitze, c[0], a[0]]);      // Richtung vom Fuss über den Grat zur Spitze: Alle Dreiecke zeigen nach aussen
    for (let j = 0; j < 3; j++) { const s = j === 0 ? schnee : stein; b.mit(s[ton]).flaeche([a[j], c[j], c[j + 1]]); b.mit(s[j === 2 ? 1 : Math.min(3, ton + 1)]).flaeche([a[j], c[j + 1], a[j + 1]]); }
  }
}
/** Die Gipfel rundum */
function panorama(b) {
  const r = zufall(124);
  for (let i = 0; i < 12; i++) gipfel(b, r, -38 + i*7, -40 + r()*2, 8 + r()*4, 5 + r()*6, r()*4-2);
  for (const s of [-1,1]) for (let i = 0; i < 5; i++)
    gipfel(b, r, s * (35 + r()*2), -31 + i*8.5, 9 + r()*3, 5 + r()*5, s*1.6);
  gipfel(b, r, -18,-31,13,11,-2.6); gipfel(b, r, -8,-30,9,7,2);
  gipfel(b, r, 3,-33,12,15.3,-2.1); gipfel(b, r, 11,-30,8,9,-1.8); gipfel(b, r, 21,-32,11,11,2);

}
/** Davor ein bewaldeter Grat, der in der Mitte ins Nebelmeer taucht: oben dunkler Wald, nach unten verschwindet er in Stufen im Nebel. Ohne sie schwebte er im Blick von oben als Kranz in der Luft.
 * nimmt: welche Teile, je nachdem, wie hoch sie reichen: Durch die Fenster der Küche sieht man ihn auch von oben, aber was höher ist als ihre Kappe, darf dort nur die Ich-Sicht zeichnen */
function vordergrat(b, nimmt = () => true) {
  const r = zufall(58), wald = [0x496581, 0x577b96, 0x7290a6, 0x93adbf].map((f) => stoff(f, { fest: true, grob: true, muster: M.baum })), dunst = [0x7f9cba, 0x9cb5cf, 0xbdd0e3, 0xd9e6f3].map(fern);
  const hang = (x, t = 0) => { const o = Math.min(3, Math.abs(x) * 0.21) - 1.7 + 0.5 * Math.sin(x * 0.64), z = -23 + Math.sin(x * 0.3); return [x, o + (TIEF - o) * t, z + 5 * t]; };
  for (let x = -34; x < 34; x++) {
    if (nimmt(hang(x)[1])) dunst.forEach((s, k) => b.mit(s).weg([hang(x, k / 4), hang(x + 1, k / 4), hang(x + 1, (k + 1) / 4), hang(x, (k + 1) / 4)], [x, TIEF - 8, -26]));
    for (const [t, n, w] of [[0, 3, 0], [0.16, 2, 1], [0.36, 1, 2]]) for (let j = 0; j < n; j++) { const [u, y, z] = hang(x + (j + r() * 0.5) / n, t), h = (0.7 + r() * 1.4) * (1 - t * 0.6), s = wald[Math.min(3, w + Math.floor(r() * 2))]; if (nimmt(y + h)) b.mit(s).weg([[u - 0.27, y - 0.25, z], [u + 0.27, y - 0.25, z], [u, y + h, z]], [x, 0, -30]); }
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
  dielen(b, g0, WEG[0], g0 + 0.5, WEG[1], A.deck); b.mit(A.block[1]).kasten(g0, gy, a, g1, gh, a + 0.1, 0.012); b.mit(A.block[3]).kasten(g0, gy, c - 0.1, g1, gh, c, 0.012); b.mit(A.block[2]).kasten(g0, th, a + 0.1, g0 + 0.1, gh, c - 0.1, 0.01); b.mit(A.block[2]).kasten(g1 - 0.1, gy, a + 0.1, g1, gh, c - 0.1, 0.012);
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
