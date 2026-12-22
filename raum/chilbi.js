// Ort 2, «Chilbi»: der Imbisswagen von innen und der Festplatz davor. Vorlagen: docs/bilder/orte/02-Chilbi/.
// Der Festplatz liegt wirklich hinter der Klappe: Was im Wagen bei z steht, steht draussen bei z − DZ (DZ ist negativ). In kueche(b) steht darum hinter der
// Rückwand der ganze Platz, in saal(b) vorne im Bild der Wagen: im Blick von oben nur bis zum Sims (man schaut über ihn hinweg auf den Platz), in der
// Ich-Sicht ganz, mit Markise, Lichtern und Dach.
// Rahmen, Fronten, Lampen, Buden und alles, was herumsteht, kommen aus Blender: «chilbi» (nur hier), «gastro», «moebel» und «dinge».
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';
import { zufall } from '../src/gemeinsam/form.js';
import { CHILBI } from '../src/gemeinsam/orte/chilbi.js';
import { gemuese, haengepfanne, flasche, liegend, stahlfront, umRahmen, nurIch } from './teile.js';

const PL = CHILBI.plan, S = PL.STATIONEN, K = PL.RAUM.k, DZ = S.pass1.z - S.luke1.z, P2 = Math.PI / 2;
const H = 2.2, FIRST = 2.54, WD = 0.07, ZA = K.z0 - WD, ZV = K.z1 + WD;      // Wand innen, Scheitel des Dachs, Wandstärke, Aussenhaut hinten und vorne (in den Massen des Wagens)
const O = PL.SCHIENE.durch.x, OY = PL.SCHIENE.durch.y;                        // die Öffnung der Klappe: von x bis x, von y bis y (aus dem Plan: Dort fliegt auch hindurch, was man wirft)
const T0 = K.tuer - K.tuerBreite / 2, T1 = K.tuer + K.tuerBreite / 2, TH = 2.05, KO = 0.775, LX = S.rost.x;      // die Tür in derselben Wand; Höhe der Arbeitsplatten
const RUND = 0.5, GURT = [0.4, 0.56];      // so rund sind die Wände des Wagens vorne oben; der helle Gurt auf der Aussenhaut, von y bis y
const A = {
  lack: stoff(0x11766f, { art: 'glanz' }), sockel: stoff(0x14302f), taefer: stoff(0xb39a76, { art: 'glanz', muster: M.bretter }), creme: stoff(0xf3e0b4, { art: 'glanz' }), korpus: stoff(0xe2cd9c, { art: 'glanz' }), fuge: stoff(0x59534e, { art: 'metall', rau: 0.6 }),
  rot: stoff(0xda4038, { art: 'glanz' }), rotTuch: stoff(0xda4038), weissTuch: stoff(0xfff1d6), rotDunkel: stoff(0x8e2420), stahl: stoff(0xb3aaa0, { art: 'metall', rau: 0.45 }),
  eisen: stoff(0x2f2a29, { art: 'metall', rau: 0.6 }), kabel: stoff(0x1d1a1f), chrom: stoff(0xd8d4cc, { art: 'metall', rau: 0.25 }), messing: stoff(0xc9973a, { art: 'metall', rau: 0.4 }), gold: stoff(0xf0b03c, { art: 'metall', rau: 0.36 }),
  bodenA: stoff(0x2a7a72, { art: 'glanz' }), bodenB: stoff(0xd8c8a8, { art: 'glanz' }), birne: stoff(0xffbe7c, { leucht: 1.3 }), hof: stoff(0xffa040, { leucht: 4 }), flamme: stoff(0xffb866, { leucht: 1.35 }), dach: stoff(0xf4dfba, { leucht: 0.22 }), scheibe: stoff(0x26345c, { art: 'glanz' }),
  holz: stoff(0x8a5a34, { muster: M.holzX }), brett: stoff(0xc98f54, { muster: M.holzX }), dielen: stoff(0x9a6234, { art: 'glanz', muster: M.dielen }), porzellan: stoff(0xf6efe0, { art: 'glanz' }), schnur: stoff(0xe6d0a0),
  pflaster: stoff(0x605a65, { art: 'glanz', muster: M.pflaster }), pflasterFern: stoff(0x5c5662, { art: 'glanz', grob: true, muster: M.pflaster }), gummi: stoff(0x242224), papier: stoff(0xf6efdc), tafel: stoff(0x21312e), schein: stoff(0xf09a52, { leucht: 0.42 }),
  gruen: stoff(0x398455, { muster: M.laub }), laub: stoff(0x76ae42, { muster: M.laub }),
};
/** Die Farben für alles, was aus Blender kommt und sich einfärben lässt */
const T = { petrol: 0x11766f, petrolHell: 0x1f8d85, rot: 0xda4038, wein: 0x9c2a26, creme: 0xffedc3, gelb: 0xf0b83a, rosa: 0xf29db4, blau: 0x3a6fa8, senf: PL.TUNKE.farbe, ketchup: PL.TUNKE2.farbe }, BUNT = [T.rot, T.gelb, T.petrolHell, T.rosa, T.creme];

// ---------- Bauteile ----------
const boden = (b, x0, z0, x1, z1, s, y = 0) => b.mit(s).flaeche([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]);
/** Wandfläche über der Strecke a–c am Boden ([x, z]), von y0 bis y1. hinter: ein Punkt hinter der Wand */
function wand(b, a, c, y0, y1, hinter, s = A.taefer) { if (y1 - y0 > 0.002) b.mit(s).weg([[a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]], hinter); }
/** Kugel aus wenigen Flächen, die Mitte im Ursprung. n: so viele Ecken rundherum. nah: auch im Umriss rund.
 *  Die Winkel sind so gewählt, dass keine zwei Flächen an einer Ecke mehr als 62° auseinanderliegen: Dann glättet der Bäcker sie, und sie teilen sich ihre Punkte (ein Drittel so schwer) */
const ball = (b, r, n = 7, nah = false) => b.dreh(nah ? [[0, -r], [r * 0.5, -r * 0.87], [r * 0.87, -r * 0.5], [r, 0], [r * 0.87, r * 0.5], [r * 0.5, r * 0.87], [0, r]] : [[0, -r * 0.94], [r * 0.795, -r * 0.65], [r, 0], [r * 0.795, r * 0.65], [0, r * 0.94]], n);
/** Halbe Kugel, unten offen: der Kern, auf dem im Spiel Laub oder Blüten wachsen */
const busch = (b, r, tief = 0) => b.dreh([...(tief ? [[r * 0.92, -tief]] : []), [r, 0], [r * 0.795, r * 0.65], [0, r * 0.94]], 7);
/** Lichthof um eine Lampe vom Halbmesser r: ein stark leuchtendes Dreieck mitten darin. Man sieht es nie, aber der Bäcker findet es und legt seinen Schein darum. Die Birne selbst darf so warm bleiben, statt weiss auszubrennen */
const hof = (b, r) => b.mit(A.hof).flaeche([[-0.5 * r, -0.3 * r, 0], [0.5 * r, -0.3 * r, 0], [0, 0.6 * r, 0]]);
/** Runde Glühbirne mit ihrem Schein */
const birne = (b, r, n = 7, nah = false) => { ball(b.mit(A.birne), r, n, nah); hof(b, r); };
const GROB = new Map();
/** Was weit weg steht oder ohnehin gleichmässig im Licht liegt, bleibt so grob, wie es gebaut ist: Der Bäcker teilt es nicht weiter */
function fern(b, fn) { const n = b.dreiecke.length; fn(); for (let i = n; i < b.dreiecke.length; i++) { const d = b.dreiecke[i], s = d[3]; if (s.grob) continue; let q = GROB.get(s); if (!q) GROB.set(s, (q = { ...s, grob: true })); d[3] = q; } }
/** Jedes Modell zählt beim Backen als ein einziger Stoff in seiner mittleren Farbe (die echte kommt im Spiel aus dem Atlas). Sonst rechnet der Bäcker an jeder Farbgrenze eigene Ecken, und die Datei wird um einen Viertel schwerer */
function eins(b) {
  const l = b.dreiecke, gleich = (s, q) => s.bild === q.bild && s.modell === q.modell && s.leucht === q.leucht && s.nurIch === q.nurIch && s.grob === q.grob;
  for (let i = 0, e; i < l.length; i = e) {
    const s = l[i][3]; e = i + 1; if (!s.bild) continue; while (e < l.length && gleich(l[e][3], s)) e++;
    const f = [0, 0, 0]; let g = 0; for (let k = i; k < e; k++) { const [a, c, d, q] = l[k], u = c.map((v, j) => v - a[j]), v = d.map((x, j) => x - a[j]), m = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); g += m; for (let j = 0; j < 3; j++) f[j] += q.f[j] * m; }
    const ein = { ...s, art: 'matt', f: f.map((x) => x / (g || 1)) }; for (let k = i; k < e; k++) l[k][3] = ein;
  }
}
/** Durchhängende Schnur von p nach q: liefert den Ort bei t = 0…1 */
const schnur = (p, q, tief) => (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - tief * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t];
/** Lichterkette von p nach q, hängt in der Mitte um «tief» durch: Kabel und n Birnen */
function lichterkette(b, p, q, n, tief = 0.3, r = 0.042) {
  const ort = schnur(p, q, tief); fern(b, () => b.mit(A.kabel).rohr(Array.from({ length: 9 }, (_, i) => ort(i / 8)), 0.008, 3, false));
  for (let i = 0; i < n; i++) { const o = ort((i + 0.5) / n); b.bei(o[0], o[1] - r * 1.1, o[2], () => birne(b, r)); }
}
/** Wimpelkette von p nach q: rot und hell */
function wimpel(b, p, q, n, tief = 0.35) {
  const ort = schnur(p, q, tief), l = Math.hypot(q[0] - p[0], q[2] - p[2]), w = Math.atan2(p[2] - q[2], q[0] - p[0]);
  fern(b, () => b.mit(A.kabel).rohr(Array.from({ length: 9 }, (_, i) => ort(i / 8)), 0.006, 3, false)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.bei(...ort(t), () => { b.drehY(w); b.drehZ(Math.atan2(q[1] - p[1] - tief * 4 * (1 - 2 * t), l)); b.mass((l / n) * 3.9, 1.05, 1); fern(b, () => b.modell('chilbi/wimpel', { ton: i % 2 ? T.creme : T.rot })); }); }
}
/** Gestreiftes Dach in einem Stück: von x0 bis x1, oben bei (y0, z0), unten bei (y1, z1) mit z1 > z0. volant: so hoch hängen vorne die Bögen */
function streifendach(b, x0, x1, y0, z0, y1, z1, volant = 0, ton = T.rot) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.25)), w = (x1 - x0) / n, l = Math.hypot(z1 - z0, y1 - y0);
  for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, 0, 0, () => { b.bei(0, y0, z0, () => { b.drehX(Math.atan2(y0 - y1, z1 - z0)); b.mass(w / 1.2, 1, l); b.modell('chilbi/markise', { ton }); }); if (volant) b.bei(0, y1, z1, () => { b.mass(w / 0.6, volant / 0.15, 1); b.modell('chilbi/volant', { ton }); }); });
}
/** Eine Front aus Petrol-Türen mit Chromrand und Griffmulde bei z = 0, von x0 bis x1 und y0 bis y1. Vom Korpus gibt es nur, was man zwischen den Türen sieht */
function front(b, x0, x1, y0, y1, n, s = A.korpus, ton = T.petrol) {
  const w = (x1 - x0) / n, r = 0.022, u = y0 + 0.035, o = y1 - 0.035, e = 0.012, q = (a, c, d, f) => b.mit(s).flaeche([[a, c, 0], [d, c, 0], [d, f, 0], [a, f, 0]]);
  q(x0, y0, x1, u + e); q(x0, o - e, x1, y1); for (let i = 0; i <= n; i++) q(Math.max(x0, x0 + i * w - r - e), u + e, Math.min(x1, x0 + i * w + r + e), o - e);
  for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, u, 0, () => fern(b, () => b.modell('chilbi/fronttuer', { ton, auf: { x: w - 2 * r, y: o - u, rand: 0.1, kern: 0.09 } })));
}
/** Aussenhaut bei z = 0, schaut nach +z: genietetes Blech in Petrol, unten der helle Gurt zwischen zwei Chromleisten. Von x0 bis x1 und hinauf bis y1, in n Blechen */
function haut(b, x0, x1, y1, n = 1) {
  const w = (x1 - x0) / n, blech = (u, o, ton) => { for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, u, 0, () => b.modell('chilbi/blech', { ton, auf: { x: w, y: o - u, rand: 0.07 } })); };
  blech(0.12, GURT[0], T.petrol); blech(...GURT, T.creme); blech(GURT[1], y1, T.petrol); for (const y of GURT) b.mit(A.chrom).kasten(x0, y - 0.011, -0.002, x1, y + 0.011, 0.016, 0.007, '-z');
}
/** Rad unter seinem Radlauf, an der Haut bei z = 0. Dazwischen ist es dunkel */
function wagenrad(b, x) { b.bei(x, 0.302, 0, () => { b.modell('chilbi/rad'); b.mit(A.sockel).flaeche(Array.from({ length: 15 }, (_, i) => { const w = -0.12 + (i / 14) * (Math.PI + 0.24); return [Math.cos(w) * 0.37, Math.sin(w) * 0.37, 0.018]; })); }); }
/** Rahmen um die Öffnung von x0, y0 bis x1, y1 in der Wand bei z = 0. Ohne y0 ist es eine Tür: Der untere Balken verschwindet im Boden. eng: so viel ragt er in die Öffnung (aussen, damit sich die zwei Laibungen nicht decken) */
function rahmen(b, x0, y0, x1, y1, eng = 0) { const r = 0.09, u = y0 == null ? -0.3 : y0 - r + eng, o = y1 + r - eng; b.bei((x0 + x1) / 2, u + 0.5, 0, () => fern(b, () => b.modell('chilbi/klappenrahmen', { ton: T.petrol, auf: { x: x1 - x0 + 2 * (r - eng), y: o - u, rand: 0.2 } }))); }
/** Loch in der Wand für so einen Rahmen: Seine Ecken sind rund, darum ist es ein wenig enger als für einen eckigen (umRahmen) */
const LOCH = 0.0745, loch = (x0, x1, y0, y1) => (x0 < x1 ? [x0 + LOCH, x1 - LOCH, y0 && y0 + LOCH, y1 - LOCH] : [x0 - LOCH, x1 + LOCH, y0 && y0 + LOCH, y1 - LOCH]);
/** Kugellampe an ihrem Messingarm, die Wand liegt bei z = 0 und schaut nach +z */
function kugellampe(b) { fern(b, () => { b.modell('chilbi/kugellampe'); b.bei(0, 0, 0.165, () => { b.modell('chilbi/kugel', { leucht: 1.35 }); hof(b, 0.1); }); }); }
/** Flasche mit Spitztülle, steht auf y = 0 */
function tube(b, ton) { b.in(() => { b.schieb(0, 0.035, 0); b.drehZ(-P2); b.schieb(0, -0.18, 0); b.modell('ketchup', { ton }); }); }
/** Kiste voller Kartoffeln oder Zwiebeln: Man sieht von beiden Seiten hinein, darum liegt sie flach */
function kiste(b, zutat, samen) {
  const r = zufall(samen); b.in(() => { b.mass(0.96, 0.78, 0.72); b.modell('moebel/kiste'); });
  for (let i = 0; i < 9; i++) b.in(() => { const oben = i > 5, x = oben ? (i - 7) * 0.17 : ((i % 3) - 1) * 0.175; b.schieb(x + (r() - 0.5) * 0.03, oben ? 0.165 : 0.09, (oben ? 0 : i < 3 ? -0.09 : 0.09) + (r() - 0.5) * 0.03); b.drehY(r() * 6.3); b.drehZ((r() - 0.5) * 0.6); b.mass(0.88); gemuese(b, zutat, i % 2, r); });
}

// ============================================================ der Wagen von innen ============================================================
export function kueche(b) {
  wBoden(b); klappenwand(b, 0, H); klappe(b); seitenwaende(b); theke(b); sims(b); wLinks(b); wVorne(b); schnitt(b); wRechts(b); mauerkrone(b); klappenschmuck(b); markise(b); deichsel(b);
  b.bei(0, 0, DZ, () => platz(b));
  nurIch(b, 2, decke); nurIch(b, 1, vorderwand); eins(b);
}
/** Schachbrett in Petrol und Vanille */
function wBoden(b) { const n = 0.3; for (let i = 0; K.x0 + i * n < K.x1 - 0.001; i++) for (let j = 0; K.z0 + j * n < K.z1 - 0.001; j++) { const x = K.x0 + i * n, z = K.z0 + j * n; boden(b, x, z, Math.min(K.x1, x + n), Math.min(K.z1, z + n), (i + j) & 1 ? A.bodenA : A.bodenB); } }
/** Die Wand mit Klappe und Tür von innen, von y0 bis y1. Reicht sie nur bis unters Sims (so sieht man sie draussen von oben), läuft sie unter der Klappe durch */
function klappenwand(b, y0, y1) {
  const z = K.z0, male = (p, q, u, o) => wand(b, [p, z], [q, z], Math.max(u, y0), Math.min(o, y1), [0, 1, z - 9]);
  if (y1 < OY[0]) { male(K.x0, T0, 0, H); male(T1, K.x1, 0, H); } else umRahmen(K.x0, K.x1, H, [loch(...O, ...OY), loch(T0, T1, 0, TH)], male);
}
/** Rahmen von Klappe und Tür, daneben die zwei Kugellampen */
function klappe(b) {
  b.bei(0, 0, K.z0, () => { rahmen(b, O[0], OY[0] - 0.012, O[1], OY[1]); rahmen(b, T0, null, T1, TH); for (const x of [O[0] - 0.34, (O[1] + T0) / 2]) b.bei(x, 1.76, 0, () => kugellampe(b)); });
}
/** Das Sims der Klappe: Senf und Ketchup, Servietten, Pommesschalen und die Kasse */
function sims(b) {
  liegend(b, 'stahlplatte', O[0] - 0.04, ZA - 0.26, O[1] + 0.04, K.z0 + 0.06, OY[0], null, 0.06);
  const auf = (x, z, w, fn) => b.bei(x, OY[0], z, () => { b.drehY(w); fn(); });
  auf(O[0] + 0.14, -1.29, 0.4, () => tube(b, T.senf)); auf(O[0] + 0.27, -1.32, -0.3, () => tube(b, T.ketchup)); auf(O[0] + 0.5, -1.3, 0.12, () => b.modell('gastro/servietten')); auf(0.31, -1.3, 0.25, () => b.modell('chilbi/pommesschalen')); auf(O[1] - 0.2, -1.29, -0.06, () => b.modell('chilbi/kasse'));
}
/** Seitenwand bei x, vorne oben rund */
function seitenwand(b, x) {
  const p = [[K.z0, 0], [ZV, 0], [ZV, H - RUND], ...Array.from({ length: 6 }, (_, i) => { const w = ((i + 1) / 6) * P2; return [ZV - RUND + Math.cos(w) * RUND, H - RUND + Math.sin(w) * RUND]; }), [K.z0, H]], hinter = [x * 9, 1, 0];
  b.mit(A.taefer).weg(p.map(([z, y]) => [x, y, z]), hinter); nurIch(b, 1, () => { for (let i = 2; i < 8; i++) b.mit(A.taefer).weg([[x, H, ZV], [x, p[i][1], p[i][0]], [x, p[i + 1][1], p[i + 1][0]]], hinter); });      // die Ecke über der Rundung gibt es nur, wenn auch Dach und Vorderwand da sind
}
/** Die beiden Seitenwände von innen */
function seitenwaende(b) {
  for (const x of [K.x0, K.x1]) seitenwand(b, x); b.mit(A.lack).kasten(K.x1 - 0.015, 0, K.z0, K.x1, 0.09, 0.5, 0.004, '-y+x');
  b.bei(K.x0, 1.46, 0.78, () => { b.drehY(P2); kugellampe(b); }); b.bei(K.x1, 1.5, 0.62, () => { b.drehY(-P2); kugellampe(b); });
}
/** Ein Stück der Mauerkrone, l lang, die Mitte im Ursprung */
function krone(b, l) { const n = Math.ceil(l / 0.62); fern(b, () => { for (let i = 0; i < n; i++) b.bei(((i + 0.5) / n - 0.5) * l, 0, 0, () => { b.mass(l / n, 1, 1); b.modell('chilbi/krone', { ton: T.petrol }); }); }); }
/** Petrolgrüner Wulst auf der Oberkante der Wände, vorne rund und bis zum Boden hinunter: der Umriss des Wagens, wie aufgeschnitten */
function mauerkrone(b) {
  b.bei(0, H, K.z0, () => krone(b, K.x1 - K.x0 + 0.19));
  for (const s of [-1, 1]) b.in(() => {      // im Koordinatensystem der Wand läuft x nach vorne
    b.schieb(s < 0 ? K.x0 : K.x1, H, ZV); if (s < 0) { b.drehY(P2); b.mass(-1, 1, 1); } else b.drehY(-P2);
    const l = ZV - RUND - ZA + 0.02; b.bei(-RUND - l / 2, 0, 0, () => krone(b, l)); b.modell('chilbi/rundung', { ton: T.petrol }); b.bei(0, -RUND - (H - RUND) / 2, 0, () => { b.drehZ(-P2); krone(b, H - RUND); });
  });
}
/** Die Theke unter der Klappe: zwei Bretter, zwei Plätze auf dem Blech, die Kartonteller */
function theke(b) {
  const x0 = -1.82, x1 = 1.52, z0 = K.z0, z1 = -0.53, y = KO - 0.045;
  b.mit(A.sockel).kasten(x0, 0, z0, x1 - 0.03, 0.1, z1 - 0.05, 0, '-y+y-z-x'); b.mit(A.lack).kasten(x0, 0.1, z0, x1, y, z1, 0, '-y+y-z+z-x'); b.bei(0, 0, z1, () => front(b, x0, x1, 0.1, y, 4));
  liegend(b, 'stahlplatte', x0, z0, x1 + 0.02, z1 + 0.03, KO, null, 0.08);
  for (const id of ['brett1', 'brett2']) b.bei(S[id].x, KO, S[id].z, () => { b.mass(0.74 / 0.82, (S[id].h - KO) / 0.045, 0.5 / 0.52); b.modell('moebel/schneidbrett'); });
  for (const id of ['pass1', 'pass2', 'teller']) fern(b, () => liegend(b, 'stahlplatte', S[id].x - 0.29, S[id].z - 0.28, S[id].x + 0.29, S[id].z + 0.28, S[id].h - (id === 'teller' ? 0.008 : 0), null, 0.05));
}
/** Links: Fritteuse und Schwenkrost, dahinter ein Bord mit Büchsen. Den Rost an seinen Ketten zeichnet das Spiel (er schwingt) */
function wLinks(b) {
  const x0 = K.x0, x1 = PL.BLOCK, z0 = K.z0, z1 = 0.62, h = 0.74, y = h - 0.045, r = zufall(4);
  b.mit(A.sockel).kasten(x0, 0, z0, x1 - 0.04, 0.1, z1 - 0.03, 0, '-y+y-z-x'); b.bei(0, 0, z1, () => front(b, x0, x1, 0.1, y, 1));
  b.bei(x1, 0, 0, () => { b.drehY(P2); fern(b, () => stahlfront(b, -z1, 0.53, 0.1, y, 2, A.fuge, 0.13)); for (const z of [-0.42, -0.18, 0.18, 0.42]) b.bei(-z, y - 0.066, 0.009, () => b.modell('gastro/regler', { ton: T.rot })); });
  liegend(b, 'stahlplatte', x0, z0, x1 + 0.025, z1 + 0.02, h, null, 0.08);
  b.bei(x0, h, 0, () => { b.drehY(P2); b.bei(0.02, 0, 0, () => { b.mass(1, 1, 0.3); b.modell('gastro/stahlplatte', { auf: { x: 1.28, y: 0.66, rand: 0.08 } }); }); b.bei(0.27, 0, 0, () => b.modell('gastro/aufkantung', { auf: { x: 1.77, rand: 0.1 } })); });      // Blech an der Wand hinter Rost und Fritteuse
  // Feuerschale mit Glut, daneben der Galgen für den Rost
  b.bei(LX, h, S.rost.z, () => { b.modell('chilbi/feuerschale'); b.modell('chilbi/glut', { leucht: 1.5 }); }); b.bei(x0 + 0.04, h, S.rost.z, () => b.modell('chilbi/galgen'));
  // Bord mit Büchsen und Tellern
  b.bei(x0, 1.5, (z0 - 0.18) / 2, () => { b.drehY(P2); b.mass(1, 1, 0.86); b.modell('gastro/wandbrett', { auf: { x: 0.94, rand: 0.3 } }); });
  for (const [z, g, ton] of [[-0.94, 1.35, T.rot], [-0.7, 1.05, T.gelb]]) b.bei(x0 + 0.16, 1.5, z, () => { b.drehY(z * 3); b.mass(g); b.modell('moebel/dose', { ton }); });
  b.bei(x0 + 0.16, 1.5, -0.4, () => { b.mit(A.porzellan); for (let i = 0; i < 5; i++) b.bei((r() - 0.5) * 0.008, i * 0.02, (r() - 0.5) * 0.008, () => b.dreh([[0.05, 0], [0.105, 0.014], [0.105, 0.019], [0.06, 0.02]], 14, i === 4 ? { deckel: true } : {})); });
  // Ecke hinten: Öl und Salz
  b.bei(x0 + 0.3, h, z0 + 0.26, () => { b.drehY(0.6); flasche(b, T.senf, 0.95); }); b.bei(x0 + 0.46, h, z0 + 0.2, () => b.modell('salz'));
  b.bei(x0 + 0.52, h + 0.003, z1 + 0.021, () => b.modell('gastro/tuchrot')); b.bei(x0 + 0.52, h + 0.003, z1 - 0.1, () => { b.drehX(-P2); b.mass(1, 0.31, 0.3); b.modell('gastro/tuchrot'); });      // Karotuch, über die Kante gelegt
}
/** Vorne, im Rücken der Köche: Kühlbox mit Würsten, Brotkorb, Kartoffeln, Zwiebeln, das Becken */
function wVorne(b) {
  const x0 = -1.82, x1 = 1.95, z0 = 0.6, z1 = ZV + 0.02, sp = S.spuele, bx0 = sp.x - 0.3, bx1 = sp.x + 0.3, bz0 = sp.z - 0.2, bz1 = sp.z + 0.2, y = KO - 0.045, steh = (id, fn) => b.bei(S[id].x, KO, S[id].z, fn);
  b.mit(A.sockel).kasten(x0 + 0.03, 0, z0 + 0.05, x1 - 0.03, 0.1, K.z1, 0, '-y+y+z'); b.mit(A.lack).kasten(x0, 0.1, z0, x1, y, ZV, 0, '-y+y-z+z'); b.bei(0, 0, z0, () => { b.drehY(Math.PI); front(b, -x1, -x0, 0.1, y, 5); });
  // Die Platte mit dem Ausschnitt, darin das Becken: Beim Abwaschen schaut man hinein
  liegend(b, 'stahlplatte', x0 - 0.02, z0 - 0.03, bx0, z1, KO, null, 0.08); liegend(b, 'stahlplatte', bx1, z0 - 0.03, x1 + 0.02, z1, KO, null, 0.05); for (const [a, c] of [[z0 - 0.03, bz0 + 0.01], [bz1 - 0.01, z1]]) liegend(b, 'stahlplatte', bx0, a, bx1, c, KO, null, 0.03);
  b.bei(sp.x, KO, bz1 + 0.03, () => { b.drehX(-P2); b.modell('gastro/becken', { auf: { x: bx1 - bx0 + 0.06, y: bz1 - bz0 + 0.06, rand: 0.15, kern: 0.06 } }); });
  b.bei(sp.x, KO, bz1 + 0.045, () => { b.drehY(Math.PI); b.modell('gastro/hahn'); }); b.bei(bx0 - 0.09, KO, sp.z + 0.12, () => { b.drehY(1.2); b.modell('schwamm'); });
  steh('wurst', () => b.modell('chilbi/kuehlbox')); steh('buerli', () => b.modell('chilbi/brotkorb')); steh('kartoffel', () => kiste(b, 'kartoffel', 8)); steh('zwiebel', () => kiste(b, 'zwiebel', 5));
}
/** Im Blick von oben ist der Wagen vorne aufgeschnitten: Unter der Theke sieht man die Aussenhaut mit den Rädern, daneben eine niedrige Schwelle (dahinter stehen Mopp und Kübel) */
function schnitt(b) {
  const x0 = -1.84, x1 = 1.97; b.bei(0, 0, ZV, () => { haut(b, x0, x1, KO - 0.045, 3); for (const x of [-1.2, 1.3]) wagenrad(b, x); });
  b.mit(A.sockel).flaeche([[x0, 0, ZV - 0.06], [x1, 0, ZV - 0.06], [x1, 0.13, ZV - 0.06], [x0, 0.13, ZV - 0.06]]); for (const [a, c] of [[K.x0, x0], [x1, K.x1]]) b.mit(A.lack).kasten(a, 0, K.z1, c, 0.1, ZV, 0.016, '-y');
}
/** Rechts neben der Tür: die Preistafel und zwei Kupferpfannen an der Stange */
function wRechts(b) {
  b.bei(K.x1, 0, 0, () => { b.drehY(-P2); b.bei(-0.46, 1.2, 0, () => b.modell('chilbi/preistafel', { ton: T.petrol })); b.mit(A.eisen).kasten(0.02, 1.72, 0, 0.4, 1.76, 0.022, 0.005, '-z'); for (const [x, r] of [[0.1, 0.11], [0.3, 0.085]]) b.bei(x, 1.735, 0.014, () => haengepfanne(b, r)); });
}
/** Das Dach von innen: gewölbt, mit hellen Spanten */
const WOELBUNG = [[0, 0], [0.03, 0.075], [0.1, 0.145], [0.22, 0.2], [0.42, 0.24], [0.7, 0.26]];
const bogen = (z0, z1, hoch = 0) => [...WOELBUNG.map(([z, y]) => [z0 + z, H + y + hoch]), ...WOELBUNG.map(([z, y]) => [z1 - z, H + y + hoch]).reverse()];
function decke(b) {
  const p = bogen(K.z0, K.z1); for (let i = 0; i + 1 < p.length; i++) b.mit(A.dach).weg([[K.x0, p[i][1], p[i][0]], [K.x1, p[i][1], p[i][0]], [K.x1, p[i + 1][1], p[i + 1][0]], [K.x0, p[i + 1][1], p[i + 1][0]]], [0, 99, 0]);
  for (const x of [K.x0, K.x1]) b.mit(A.dach).weg(p.map(([z, y]) => [x, y, z]), [x * 9, 1, 0]);
  const m = (K.z0 + K.z1) / 2, tiefer = ([z, y]) => [z + (m - z) * 0.03 * Math.min(1, (y - H) / 0.1), Math.max(H - 0.01, y - 0.035)];      // Die Spanten wachsen aus der Mauerkrone heraus
  for (const x of [-1.25, 0, 1.25]) for (let i = 0; i + 1 < p.length; i++) { const [a, c] = [p[i], p[i + 1]], [e, f] = [tiefer(a), tiefer(c)], q = 0.028; b.mit(A.lack).weg([[x - q, e[1], e[0]], [x + q, e[1], e[0]], [x + q, f[1], f[0]], [x - q, f[1], f[0]]], [x, 99, m]); for (const s of [-1, 1]) b.weg([[x + s * q, e[1], e[0]], [x + s * q, f[1], f[0]], [x + s * q, c[1], c[0]], [x + s * q, a[1], a[0]]], [x, 1, 0]); }
}
/** Die Wand im Rücken der Kamera: ein Fenster auf die Strasse mit den Häusern des Dorfs, Schürze und Tuch am Haken, der Kalender */
function vorderwand(b) {
  const z = K.z1, hv = [0, 1, z + 9], w = [-0.85, 0.85, 1.22, 1.84];
  umRahmen(K.x1, K.x0, H, [loch(w[1], w[0], w[2], w[3])], (p, q, u, o) => wand(b, [p, z], [q, z], u, o, hv));
  b.bei(0, 0, z, () => {
    b.drehY(Math.PI); rahmen(b, w[0], w[2], w[1], w[3]); b.bei(0, H, 0, () => krone(b, K.x1 - K.x0)); b.mit(A.lack).kasten(-0.02, w[2], -0.04, 0.02, w[3], 0, 0.006);
    b.bei(1.75, 1.68, 0, () => b.modell('gastro/hakenrot')); b.bei(1.42, 1.72, 0, () => b.modell('moebel/kochjacke'));
    b.bei(-1.62, 1.44, 0, () => { b.mit(A.papier).kasten(-0.18, -0.24, 0, 0.18, 0.24, 0.012, 0.004, '-z'); b.mit(A.rot).kasten(-0.18, 0.11, 0.012, 0.18, 0.24, 0.017, 0, '-z'); b.mit(A.tafel); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) b.flaeche([[-0.145 + j * 0.062, 0.03 - i * 0.065, 0.0135], [-0.115 + j * 0.062, 0.03 - i * 0.065, 0.0135], [-0.115 + j * 0.062, 0.06 - i * 0.065, 0.0135], [-0.145 + j * 0.062, 0.06 - i * 0.065, 0.0135]]); });
  });
}

// ============================================================ der Wagen von aussen ============================================================
/** Volant und Lichter gleich über der Klappe: Das sieht man auch von innen */
function klappenschmuck(b) {
  const n = 4, w = (O[1] - O[0]) / n, y = OY[1] + 0.005, z = ZA - 0.05; for (let i = 0; i < n; i++) b.bei(O[0] + (i + 0.5) * w, y, z, () => { b.mass(w / 0.6, 1.2, 1); b.modell('chilbi/volant', { ton: T.rot }); });
  for (let i = 1; i < n * 4; i++) b.bei(O[0] + (i * w) / 4, y - 0.155, z - 0.02, () => birne(b, 0.028, 7, true));      // zwischen zwei Bogen hängt je eine Birne
}
/** Die gestreifte Markise über der Klappe mit ihren zwei Stützen, vorne am Rand zwischen den Bögen die Glühbirnen */
function markise(b) {
  b.bei(0, 0, ZA, () => { b.drehY(Math.PI); streifendach(b, -O[1] - 0.3, -O[0] + 0.3, 2.33, 0, 2.02, 1.05, 0.17); });
  const x0 = O[0] - 0.3, w = O[1] - O[0] + 0.6, n = Math.max(1, Math.round(w / 1.25)) * 4; for (let i = 0; i <= n; i++) b.bei(x0 + (i * w) / n, 1.915, ZA - 1.065, () => birne(b, 0.03, 7, true));
  for (const x of O) b.mit(A.messing).rohr([[x, 1.6, ZA - 0.03], [x, 2.01, ZA - 1.02]], 0.012, 6, false);      // die Stützen stehen auf den Pfosten der Klappe
}
/** Die Wand mit Klappe und Tür von aussen: genietete Haut, Räder, Rahmen mit Birnen */
function aussenwand(b) {
  b.bei(0, 0, ZA, () => {
    b.drehY(Math.PI);      // x läuft jetzt von rechts nach links
    const l = -K.x0 + WD, r = -K.x1 - WD, e = 0.04, k0 = -O[1] - e, k1 = -O[0] + e, t0 = -T1 - e, t1 = -T0 + e;      // e: So viel weiter als die Öffnung ist das Loch im Blech. Der Rahmen deckt mehr, auch an seinen runden Ecken
    haut(b, k1, l, H); haut(b, k0, k1, OY[0] - e, 3); haut(b, t1, k0, H); const w = (k1 - k0) / 3, o = OY[1] + e; for (let i = 0; i < 3; i++) b.bei(k0 + (i + 0.5) * w, o, 0, () => b.modell('chilbi/blech', { ton: T.petrol, auf: { x: w, y: H - o, rand: 0.07 } }));
    b.mit(A.lack).flaeche([[r, TH + e, 0], [t1, TH + e, 0], [t1, H, 0], [r, H, 0]]); b.flaeche([[r, 0, 0], [t0, 0, 0], [t0, H, 0], [r, H, 0]]);
    rahmen(b, -O[1], OY[0], -O[0], OY[1], 0.003); rahmen(b, -T1, null, -T0, TH, 0.003);
    for (const x of [-0.35, 1.25]) wagenrad(b, x); for (const x of [-0.7, 0.4, 1.5]) b.bei(x, OY[0] - 0.045, 0, () => { b.mass(1, 1, 0.78); b.modell('moebel/konsole'); });
    for (const x of [-O[1] - 0.045, -O[0] + 0.045]) for (let i = 0; i < 6; i++) b.bei(x, OY[0] + 0.1 + i * 0.17, 0.062, () => birne(b, 0.034, 7, true));      // Birnen auf den Pfosten der Klappe
    b.bei((k1 + l) / 2, 1.12, 0.004, () => { b.mass(0.82, 0.95, 1); b.modell('chilbi/preistafel', { ton: T.rot }); });
  });
  b.mit(A.sockel).flaeche([[K.x1 + WD, 0, ZA + 0.06], [K.x0 - WD, 0, ZA + 0.06], [K.x0 - WD, 0.13, ZA + 0.06], [K.x1 + WD, 0.13, ZA + 0.06]]); liegend(b, 'stahlplatte', T0, ZA - 0.36, T1, ZA, 0.035);      // unter dem Wagen ist es dunkel; das Trittblech
}
/** Deichsel mit Stützrad, links am Wagen */
function deichsel(b) { const x = K.x0 - WD, m = (ZA + ZV) / 2; b.mit(A.eisen).rohr([[x, 0.32, ZA + 0.3], [x - 1.0, 0.32, m], [x, 0.32, ZV - 0.3]], 0.03, 6); b.rohr([[x - 0.85, 0.34, m], [x - 0.85, 0.08, m]], 0.022, 6); b.bei(x - 0.85, 0.08, m - 0.03, () => { b.drehX(P2); b.mit(A.gummi).dose(0.08, 0.06, 12, 0.02); }); b.mit(A.chrom).bei(x - 1.0, 0.36, m, () => ball(b, 0.05)); }
/** Die beiden Enden und die Vorderseite von aussen, das Schild auf dem Dach, der Kamin, Lichter an der Dachkante */
function wagenHuelle(b) {
  const x0 = K.x0 - WD, x1 = K.x1 + WD, m = (ZA + ZV) / 2, p = bogen(ZA, ZV, 0.02); p[0][1] = p[p.length - 1][1] = H - 0.01;
  for (const s of [-1, 1]) b.bei(s < 0 ? x0 : x1, 0, 0, () => {
    b.drehY(s * P2); fern(b, () => haut(b, ZA, ZV, H, 2)); b.mit(A.sockel).flaeche([[ZA, 0, -0.06], [ZV, 0, -0.06], [ZV, 0.13, -0.06], [ZA, 0.13, -0.06]]); b.mit(A.lack).weg(p.map(([z, y]) => [z, y, 0]), [0, 1, -9]);      // im Koordinatensystem der Wand: x quer zum Wagen (er ist vorne und hinten gleich)
    rahmen(b, -0.5, 1.18, 0.5, 1.8); b.mit(A.scheibe).flaeche([[-0.52, 1.16, 0.008], [0.52, 1.16, 0.008], [0.52, 1.82, 0.008], [-0.52, 1.82, 0.008]]);
    b.mit(A.chrom).rohr([[ZA, 0.12, 0], [ZA, H, 0], ...p.slice(1, -1).map(([z, y]) => [z, y, 0]), [ZV, H, 0], [ZV, 0.12, 0]], 0.028, 6, false);      // Zierleiste rund um das Ende
  });
  wand(b, [x0, ZV], [x1, ZV], 0.12, H, [0, 1, ZV - 9], A.lack);
  for (let i = 0; i < 19; i++) b.bei(x0 + 0.17 + i * 0.267, H + 0.175, ZA + 0.055, () => birne(b, 0.036));
  b.bei(-0.4, FIRST + 0.3, ZA + 0.34, () => { b.drehY(Math.PI); b.modell('chilbi/schildrost'); for (const x of [-1.3, 1.3]) b.mit(A.eisen).kasten(x - 0.02, -0.5, -0.03, x + 0.02, 0.2, 0, 0.004); for (let i = 0; i < 13; i++) b.bei(-1.5 + i * 0.25, 0.285, 0.025, () => birne(b, 0.03)); for (const x of [-1.535, 1.535]) for (const y of [-0.16, 0.08]) b.bei(x, y, 0.025, () => birne(b, 0.03)); });
  b.bei(1.2, FIRST - 0.03, m, () => b.mit(A.stahl).dreh([[0.24, 0], [0.24, 0.09], [0.21, 0.1], [0.21, 0.17], [0.26, 0.18], [0.255, 0.21], [0.15, 0.25], [0, 0.26]], 16));
  // die Nische der Tür: Die Schwingtür sitzt ein Stück im Wagen
  for (const x of [T0, T1]) wand(b, [x, K.z0], [x, K.z0 + 0.36], 0, TH, [x + (x === T0 ? -9 : 9), 1, 0], A.lack); b.mit(A.lack).weg([[T0, TH, K.z0], [T1, TH, K.z0], [T1, TH, K.z0 + 0.36], [T0, TH, K.z0 + 0.36]], [T0, 99, 0]);
}
function dachAussen(b) { const x0 = K.x0 - WD, x1 = K.x1 + WD, p = bogen(ZA, ZV, 0.02); p[0][1] = p[p.length - 1][1] = H; const n = 6, x = (j) => x0 + ((x1 - x0) * j) / n; fern(b, () => { for (let i = 0; i + 1 < p.length; i++) for (let j = 0; j < n; j++) b.mit(A.lack).weg([[x(j), p[i][1], p[i][0]], [x(j + 1), p[i][1], p[i][0]], [x(j + 1), p[i + 1][1], p[i + 1][0]], [x(j), p[i + 1][1], p[i + 1][0]]], [0, 0, (ZA + ZV) / 2]); }); }

// ============================================================ der Festplatz ============================================================
export function saal(b) {
  platz(b);
  // Der Wagen steht vorne im Bild. Von oben schaut man über ihn hinweg: Da stehen nur die Wand bis zum Sims und die Theke. Alles darüber gibt es in der Ich-Sicht
  b.bei(0, 0, -DZ, () => {
    const h = OY[0] - 0.03; wBoden(b); klappenwand(b, 0, h); sims(b); theke(b);
    for (const [a, c] of [[K.x0 - WD, O[0] - 0.04], [O[1] + 0.04, T0], [T1, K.x1 + WD]]) b.mit(A.lack).kasten(a, h, ZA, c, OY[0], K.z0 + 0.012, 0.01, '-y'); for (const [a, c] of [[T0 - 0.05, T0 - 0.004], [T1 + 0.004, T1 + 0.05]]) b.mit(A.lack).kasten(a, 0, ZA + 0.005, c, h, K.z0 + 0.01, 0.008, '-y+y');      // Abschluss der halbhohen Wand (neben dem Sims, nicht darunter: Zwei Flächen auf gleicher Höhe flimmern) und die Pfosten der Tür
    nurIch(b, 1, () => { klappenwand(b, h, H); klappe(b); aussenwand(b); seitenwaende(b); fern(b, () => { wLinks(b); wVorne(b); wRechts(b); }); vorderwand(b); klappenschmuck(b); markise(b); wagenHuelle(b); deichsel(b); dachAussen(b); });
    nurIch(b, 2, decke);
  });
  eins(b);
}
/** Blumenkasten, quer 1,46 lang: Laub und Blüten wachsen im Spiel auf diesen Kernen */
function blumenkasten(b, r) {
  b.modell('chilbi/blumenkasten'); const farben = [T.rot, T.gelb, T.rosa, T.creme];
  for (let i = -3; i <= 3; i++) { const u = i * 0.2, v = r() * 0.16 - 0.08, y = 0.5 + r() * 0.13; b.mit(i & 1 ? A.gruen : A.laub).bei(u, y - 0.11, v, () => busch(b, 0.2, 0.08)); for (const d of [-1, 1]) b.mit(BLUETE[farben[Math.floor(r() * 3.99)]]).bei(u + d * 0.06, y, v + d * 0.08, () => busch(b, 0.088)); }
}
const BLUETE = Object.fromEntries([T.rot, T.gelb, T.rosa, T.creme].map((f) => [f, stoff(f, { muster: M.bluete })]));
/** Fünf Ballone an ihren Schnüren, angebunden bei y0 */
function ballone(b, y0, hoch, s) { for (let i = 0; i < 5; i++) { const a = 2.4 * i + s, u = 0.33 * Math.sin(a), v = 0.33 * Math.cos(a), y = hoch + i * 0.21; b.mit(A.schnur).rohr([[0, y0, 0], [u, y, v]], 0.006, 3, false); b.bei(u, y, v, () => { b.drehY(a); b.mass(1.25, 1.3, 1.25); b.modell('chilbi/ballon', { ton: BUNT[(i + s) % 5] }); }); } }
/** Der Platz: nasses Pflaster, Stehtische, Laternen, der Kübel, hinten die Bühne der Blasmusik und die Buden, ganz hinten der Abendhimmel */
function platz(b) {
  // Pflaster: unter dem Wagen ausgespart. Weiter weg ein grobes Netz
  const wz0 = ZA - DZ, wz1 = ZV - DZ, wx0 = K.x0 - WD, wx1 = K.x1 + WD, vorn = wz1 + 2.3, r = zufall(83), u = 0.06;      // u: so weit reicht das Pflaster unter den Wagen
  boden(b, -9.5, -8.5, 9.5, wz0 + u, A.pflaster); boden(b, -9.5, wz0 + u, wx0 + u, vorn, A.pflaster); boden(b, wx1 - u, wz0 + u, 9.5, vorn, A.pflaster); boden(b, wx0 + u, wz1 - u, wx1 - u, vorn, A.pflaster);
  const weit = (x0, z0, x1, z1) => { const n = Math.ceil((x1 - x0) / 2.7), m = Math.ceil((z1 - z0) / 2.7), x = (i) => x0 + ((x1 - x0) * i) / n, z = (j) => z0 + ((z1 - z0) * j) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) boden(b, x(i), z(j), x(i + 1), z(j + 1), A.pflasterFern, -0.004); };      // so grob, dass es nichts wiegt, und doch läuft der Schein der Lampen über den Rand hinaus
  weit(-17, -24, 17, -8.2); weit(-17, -8.2, -9.2, 12); weit(9.2, -8.2, 17, 12); weit(-9.2, vorn - 0.3, 9.2, 12);
  for (const id of PL.TISCHE) stehtisch(b, S[id]);
  b.bei(S.kuebel.x, 0, S.kuebel.z, () => { b.drehY(0.5); b.modell('chilbi/kuebel'); });
  const L = [[-4.6, -2.9], [4.55, -2.75]]; for (const [x, z] of L) b.bei(x, 0, z, () => fern(b, () => { b.modell('chilbi/mast'); b.bei(0, 3.46, 0, () => { b.mass(1.7); b.modell('chilbi/kugel', { leucht: 1.35 }); hof(b, 0.1); }); }));
  // Wimpel und Lichter über dem Platz, von den Laternen zu den Buden und zur Bühne
  const [l, q] = L.map(([x, z]) => (y) => [x, y, z]); wimpel(b, l(3.22), q(3.22), 24, 0.5); wimpel(b, l(3.22), [-7.4, 3.0, -6.2], 10, 0.3); wimpel(b, q(3.22), [7.6, 3.0, -6.0], 10, 0.3);
  lichterkette(b, l(3.28), [-1.95, 3.0, -4.15], 9, 0.25); lichterkette(b, q(3.28), [1.95, 3.0, -4.15], 9, 0.25); lichterkette(b, l(3.28), [-7.0, 2.95, 0.05], 9, 0.3); lichterkette(b, q(3.28), [7.0, 2.95, -1.15], 8, 0.3);
  // hinter dem Wagen: zwei Stangen mit Ballonen, von dort Lichter zu den Toren
  for (const s of [-1, 1]) { const p = [s * 4.6, 3.7, 4.2], t = [s * 7, 2.95, s < 0 ? 1.95 : 0.75]; b.bei(p[0], 0, p[2], () => fern(b, () => { b.mit(A.holz).dreh([[0.045, 0], [0.04, 3.7], [0, 3.72]], 8); ballone(b, 0.64, 1.98, s < 0 ? 0 : 2); })); lichterkette(b, p, t, 10, 0.26); wimpel(b, [p[0], 3.5, p[2]], [t[0], 2.76, t[2]], 11); }
  nurIch(b, 1, () => lichterkette(b, [-4.6, 3.7, 4.2], [4.6, 3.7, 4.2], 23, 0.32));      // über dem Wagen: Von oben hinge sie quer vor dem Bild
  for (const [x, z, w] of [[-4.6, 4.2, 0], [4.6, 4.2, 0], [-5.9, -2.25, P2], [5.9, -2.25, P2], [-2.75, -4.38, 0], [2.75, -4.38, 0]]) b.bei(x, 0, z, () => { b.drehY(w); fern(b, () => blumenkasten(b, r)); });
  for (const [x, z] of [[-3.3, -5.6], [3.2, -5.4], [-8.2, -1.6], [8.3, -2.0]]) b.bei(x, 0, z, () => fern(b, () => { b.drehY(x); b.modell('chilbi/fass'); if (z < -5) ballone(b, 0.8, 1.68, x < 0 ? 1 : 3); }));
  buehnenhaus(b); bude(b, -5.9, -6.6, 0.25, 'LOSE', T.petrol); bude(b, 6.1, -6.4, -0.22, 'MAGENBROT', T.rot); bude(b, -10.2, -3.6, 1.1, 'SCHIESSEN', T.wein); bude(b, 10.4, -3.9, -1.1, 'ZUCKERWATTE', T.petrol);
  fern(b, () => { zelt(b, -3.5, -10.6, 2.1); zelt(b, -10.5, -11.5, 2.6); zelt(b, 10.5, -10.5, 2.3); riesenradFuss(b); tor(b, -7.0, 1.0, P2, 'chilbi/schildchilbi'); tor(b, 7.0, -0.2, -P2, 'chilbi/schildbahnen'); });
  for (let i = 0; i < 95; i++) { const x = r() * 11 - 5.5, z = r() * 5.4 - 3.95; b.mit(KONFETTI[i % 5]).bei(x, 0.002, z, () => { b.drehY(r() * Math.PI); b.weg([[-0.024, 0, -0.047], [0.024, 0, -0.047], [0.024, 0, 0.047], [-0.024, 0, 0.047]], [0, -1, 0]); }); }      // Konfetti liegt ganz flach auf dem Pflaster
  himmel(b);
}
const KONFETTI = BUNT.map((f) => stoff(f));
/** Stehtisch mit kariertem Tuch und einer Laterne */
function stehtisch(b, s) {
  b.bei(s.x, 0, s.z, () => { b.drehY(s.x * 0.3); b.modell('chilbi/stehtisch'); });
  b.bei(s.x + 0.22, s.h, s.z + 0.16, () => { b.drehY(s.x); b.modell('chilbi/tischlaterne'); b.mit(A.flamme).dreh([[0.018, 0.018], [0.027, 0.03], [0.029, 0.055], [0.026, 0.085], [0.012, 0.094]], 8); b.bei(0, 0.055, 0, () => hof(b, 0.026)); });
}
/** Die Bühne der Blasmusik: Podest, Samt, gestreiftes Dach auf zwei gedrehten Säulen. Die Musikanten stellt das Spiel hin (sie bewegen sich) */
function buehnenhaus(b) {
  const B = PL.BUEHNE, x0 = B.x - 1.9, x1 = B.x + 1.9, z0 = B.z - 0.8, z1 = B.z + 0.8, h = B.h;
  boden(b, x0, z0, x1, z1 + 0.02, A.dielen, h); b.mit(A.rotDunkel).kasten(x0, 0, z0, x1, h - 0.03, z1, 0, '-y+y-z'); b.mit(A.messing).kasten(x0 - 0.02, h - 0.035, z1 - 0.02, x1 + 0.02, h + 0.002, z1 + 0.03, 0.01); b.bei(B.x, 0.17, z1 + 0.001, () => fern(b, () => b.modell('chilbi/schildmusik')));
  for (let i = 0; i < 9; i++) b.bei(B.x + (i - 4) * 0.42, h + 0.035, z1 - 0.045, () => birne(b, 0.03));      // Rampenlicht
  // Dunkler Samt statt heller Streifen direkt hinter den Gesichtern
  for (let i = 0; i < 24; i++) { const falte = (j) => [x0 + (j * 3.8) / 24, z0 + 0.06 + (j % 2) * 0.08]; wand(b, falte(i), falte(i + 1), h, 3.23, [0, 1, z0 - 9], SAMT[i % 2]); }
  for (const x of [x0, x1]) { for (const q of [9, 0]) b.mit(A.rotDunkel).weg([[x, h, z0], [x, h, z0 + 0.5], [x, 3.13, z0 + 0.5], [x, 3.255, z0]], [x * q, 1, z0]); b.bei(x - Math.sign(x) * 0.1, h, z1 - 0.12, () => fern(b, () => b.modell('chilbi/saeule', { auf: { y: 2.48, rand: 0.4 } }))); }
  for (let i = -4; i <= 4; i++) b.bei(i * 0.39, 2.43 - 0.14 * Math.cos(i * 0.81), z0 + 0.17, () => { for (let j = 0; j < 5; j++) b.in(() => { b.drehZ(j * Math.PI * 0.4); b.mit(A.birne).weg([[-0.04, 0, 0], [0.04, 0, 0], [0, 0.117, 0]], [0, 0, -1]); }); });
  fern(b, () => streifendach(b, x0 - 0.15, x1 + 0.15, 3.28, z0 - 0.05, 2.8, z1 + 0.25, 0.24)); for (let i = 1; i < 12; i++) b.bei(x0 - 0.15 + (i * 4.1) / 12, 2.585, z1 + 0.25, () => birne(b, 0.038));
  for (const x of [-0.8, 0.8]) b.bei(B.x + x, h, z1 - 0.16, () => fern(b, () => b.modell('chilbi/notenstaender')));
}
const SAMT = [stoff(0x174b52), stoff(0x1e5d63)];
/** Oberkante des geschnitzten Giebels: halbe Breite und Höhe. Darauf sitzen die Birnen */
const GIEBEL = [[0, 0.86], [0.2, 0.835], [0.39, 0.76], [0.56, 0.625], [0.76, 0.528], [0.98, 0.475], [1.2, 0.448], [1.4, 0.429], [1.58, 0.361]];
/** Marktbude mit geschnitztem Giebel und gestreiftem Dach, um w gedreht */
function bude(b, x, z, w, text, ton) {
  const dach = ton === T.petrol ? T.rot : ton, u0 = -0.86, u1 = 0.1, seite = (s) => [[s * 1.5, u0], [s * 1.5, u1]];
  b.bei(x, 0, z, () => {
    b.drehY(w); wand(b, [-1.5, u0], [1.5, u0], 1.0, 2.4, [0, 1, -9], A.schein); for (const s of [-1, 1]) { wand(b, ...seite(s), 1.0, 2.4, [s * 9, 1, 0], A.schein); wand(b, ...seite(s), 1.0, 2.4, [0, 1, 0], A.rotDunkel); }      // innen warm erleuchtet, aussen dunkel
    b.mit(A.brett).kasten(-1.56, 0.95, -0.9, 1.56, 1.0, 0.98, 0.012, '-y-z');
    fern(b, () => {
      for (const u of [-1, 0, 1]) b.bei(u, 0, 0.87, () => b.modell('chilbi/budenfront', { ton })); for (const s of [-1, 1]) b.bei(s * 1.47, 0, 0, () => { b.drehY(s * P2); b.modell('chilbi/budenfront', { ton, auf: { x: 1.8, rand: 0.2, kern: 0.2 } }); });
      b.bei(0, 0.55, 0.903, () => b.modell({ LOSE: 'chilbi/schildlose', MAGENBROT: 'chilbi/schildmagenbrot', SCHIESSEN: 'chilbi/schildschiessen', ZUCKERWATTE: 'chilbi/schildwatte' }[text]));
      for (const u of [-1.44, 1.44]) b.mit(A.creme).bei(u, 1.0, 0.84, () => b.dreh([[0.055, 0], [0.055, 0.05], [0.036, 0.09], [0.036, 1.3]], 8));
      streifendach(b, -1.7, 1.7, 2.95, -0.2, 2.34, 1.12, 0.2, dach); b.in(() => { b.drehY(Math.PI); streifendach(b, -1.7, 1.7, 2.95, 0.2, 2.34, 1.05, 0, dach); });
      b.bei(0, 2.3, 1.16, () => { b.modell('chilbi/giebel', { ton }); GIEBEL.forEach(([u, y], i) => { for (const s of i ? [-1, 1] : [1]) b.bei(s * u, y + 0.022, 0, () => birne(b, 0.038)); }); });
      auslage(b, text);
    });
  });
}
/** Was es an den Buden gibt */
function auslage(b, text) {
  const reihe = (n, w, fn) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; b.in(() => fn(k * w, i, k)); } };
  if (text !== 'SCHIESSEN') b.mit(A.brett).kasten(-1.36, 1, 0.3, 1.36, 1.07, 0.72, 0.01, '-y-z');
  if (text === 'ZUCKERWATTE') reihe(7, 0.36, (x, i, k) => { b.schieb(x, 1.05, 0.52); b.drehZ(-k * 0.07); b.mass(1.12); b.modell('chilbi/zuckerwatte', { ton: [T.rosa, 0xd9eef4, 0xf6c5d2][i % 3] }); });
  else if (text === 'SCHIESSEN') for (const h of [1.12, 1.58]) { b.mit(A.holz).kasten(-1.4, h - 0.06, -0.74, 1.4, h, -0.5, 0, '-y-z'); reihe(5, 0.53, (x) => { b.schieb(x, h + 0.2, -0.61); b.drehX(P2); [[0.2, A.rotTuch], [0.135, A.weissTuch], [0.07, A.rotTuch]].forEach(([q, s], k) => b.mit(s).flaeche(Array.from({ length: 16 }, (_, i) => [Math.sin(i * P2 / 4) * q, k * 0.012, Math.cos(i * P2 / 4) * q]))); }); }
  else if (text === 'LOSE') reihe(5, 0.54, (x, i, k) => { b.schieb(x, 1.07, 0.46); b.drehY(-k * 0.12); b.mass(1.08); b.modell('chilbi/teddy', { ton: [T.rosa, 0xb8733a, T.gelb, T.petrolHell, T.blau][i] }); });
  else { reihe(7, 0.36, (x, i) => { b.schieb(x, 1.07, 0.52); b.drehY(i); b.modell('chilbi/magenbrot'); }); reihe(5, 0.52, (x, i) => { b.schieb(x, 1.72 + (i % 2) * 0.07, 0.62); b.modell('chilbi/lebkuchenherz'); }); }
}
/** Tor am Rand des Platzes: zwei gedrehte Säulen, darüber ein Schild mit Lichtern. Die Gäste kommen hindurch */
function tor(b, x, z, w, schild) {
  b.bei(x, 0, z, () => { b.drehY(w); for (const a of [-1.0, 1.0]) b.bei(a, 0, -0.02, () => b.modell('chilbi/saeule', { auf: { y: 2.86, rand: 0.4 } })); b.bei(0, 2.46, 0.02, () => b.modell(schild)); for (let i = 0; i < 11; i++) b.bei(-1.05 + i * 0.21, 2.75, 0.04, () => birne(b, 0.036)); b.mit(A.lack).kasten(-1.15, 2.21, -0.03, 1.15, 2.71, 0.02, 0.01, '+z'); });
}
/** Rundes Zelt in der Ferne */
function zelt(b, x, z, r) { b.bei(x, 0, z, () => { const n = 16; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, c = ((i + 1) / n) * 6.2832, p = (w, q, y) => [Math.cos(w) * q, y, Math.sin(w) * q]; b.mit(i % 2 ? A.weissTuch : A.rotTuch); b.flaeche([p(c, r, 0), p(a, r, 0), p(a, r, 2.2), p(c, r, 2.2)]); for (const [q, y, e, h] of [[r * 1.08, 2.2, r * 0.5, 2.2 + r * 0.3], [r * 0.5, 2.2 + r * 0.3, 0, 2.2 + r * 0.8]]) b.flaeche(e ? [p(c, q, y), p(a, q, y), p(a, e, h), p(c, e, h)] : [p(c, q, y), p(a, q, y), [0, h, 0]]); b.bei(...p(a, r * 1.09, 2.17), () => birne(b, 0.05)); } b.mit(A.gold).bei(0, 2.25 + r * 0.8, 0, () => ball(b, 0.12)); }); }
/** Der Fuss des Riesenrads: zwei Böcke auf einem Podest. Das Rad selbst dreht sich im Spiel (RIESENRAD im Plan sagt, wo) */
function riesenradFuss(b) { const R = PL.RIESENRAD; for (const d of [-0.6, 0.6]) b.mit(A.creme).rohr([[R.x - 2.8, 0, R.z + d], [R.x, R.y, R.z + d], [R.x + 2.8, 0, R.z + d]], 0.11, 8, false); b.mit(A.rotDunkel).kasten(R.x - 3.4, 0, R.z - 1.1, R.x + 3.4, 0.45, R.z + 1.1, 0.03, '-y-z'); }
/** Dachsilhouetten und ein paar warme Fenster hinter den beiden Toren und dem Wagen */
function dorfsaum(b, fest, r) {
  const dach = fest(0x1f1f3d), warm = fest(0xffc47b), dunkel = fest(0x2b2648), haus = [fest(0x3d3558), fest(0x302f54)];
  for (const [x, z, w, n] of [[-14, -2, P2, 7], [14, -2, -P2, 7], [0, 9, Math.PI, 8]]) b.bei(x, 0, z, () => {
    b.drehY(w);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 3.36, y = 1.85 + r() * 1.55, vorne = (s, p) => b.mit(s).flaeche(p);
      vorne(haus[i % 2], [[u - 1.7, 0, 0], [u + 1.7, 0, 0], [u + 1.7, y, 0], [u - 1.7, y, 0]]); vorne(dach, [[u - 1.8, y - 0.03, 0.02], [u + 1.8, y - 0.03, 0.02], [u, y + 1.23, 0.02]]);
      for (let j = -1; j <= 1; j++) for (let h = y - 0.82; h > 0; h -= 1.04) { const a = u + j * 0.87; vorne(r() < 0.52 ? warm : dunkel, [[a - 0.18, h, 0.03], [a + 0.18, h, 0.03], [a + 0.18, h + 0.49, 0.03], [a - 0.18, h + 0.49, 0.03]]); }
      if (i % 2) b.mit(WALD).bei(u - 1.5, 0, 0.75, () => b.dreh([[0.95, 0], [0.55, 1.5], [0, 3.2]], 6));
    }
  });
}
const WALD = stoff(0x12202f, { fest: true, grob: true, muster: M.baum });
/** Tiefblaue Nacht: eine Kuppel rings um den Platz, am Horizont noch ein Rest von Abend. Davor Berge, Wald und die Lichter des Dorfs.
 *  Alles in fester Farbe: Das Licht des Platzes rechnet der Bäcker, als stünde er im Freien */
function himmel(b) {
  const mix = (c, d, t) => [0, 8, 16].reduce((x, s) => x | (Math.round(((c >> s) & 255) + (((d >> s) & 255) - ((c >> s) & 255)) * t) << s), 0), fest = (f, muster = 0) => stoff(f, { fest: true, grob: true, muster }), r = zufall(9);
  const STUFEN = [[-12, 0x76608c], [1, 0x6a5b92], [7, 0x4a5394], [15, 0x2e3f80], [27, 0x1e2c61], [48, 0x151f47], [90, 0x111a3d]], farbe = (g) => { let i = 0; while (i + 2 < STUFEN.length && g > STUFEN[i + 1][0]) i++; const [a, c] = [STUFEN[i], STUFEN[i + 1]]; return mix(a[1], c[1], Math.max(0, Math.min(1, (g - a[0]) / (c[0] - a[0])))); };
  const R = 25, MZ = -6, G = Math.PI / 180, ort = (w, g, q = R) => [Math.sin(w) * q * Math.cos(g * G), q * Math.sin(g * G), MZ - Math.cos(w) * q * Math.cos(g * G)], n = 14, ringe = [-12, -6, ...Array.from({ length: 27 }, (_, i) => -2 + i * 1.5), 40, 44, 49, 55, 62, 70, 80, 90];      // w: Richtung (0 ist hinten), g: Grad über dem Horizont
  for (let i = 0; i + 1 < ringe.length; i++) { const [u, o] = [ringe[i], ringe[i + 1]], m = (u + o) / 2; b.mit(fest(farbe(m), M.himmel)); for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832, c = ((k + 1) / n) * 6.2832; b.weg([ort(a, u), ort(c, u), ort(c, o), ort(a, o)], ort((a + c) / 2, m, 99)); } }
  dorfsaum(b, fest, zufall(91));
  for (const [f, q, hoch, s] of [[0x2b2f5c, R - 0.6, 5.6, 1.3], [0x171d3b, R - 1.2, 3.4, 4.4]]) {
    const am = (w, y) => [Math.sin(w) * q, y, MZ - Math.cos(w) * q], kamm = (w) => hoch * (0.62 + 0.2 * Math.sin(w * 3.1 + s) + 0.14 * Math.sin(w * 7.3 + s * 2) + 0.07 * Math.sin(w * 19 + s)); b.mit(fest(f));
    for (let i = -26; i < 26; i++) { const a = i * 0.075, c = a + 0.075; b.weg([am(a, -1.5), am(c, -1.5), am(c, kamm(c)), am(a, kamm(a))], am((a + c) / 2, 0).map((v, k) => (k === 1 ? v : v * 3))); }
  }
  for (let i = 0; i < 26; i++) { const w = (i - 12.5) * 0.1 + r() * 0.05, t = 1.4 + r() * 1.7, q = R - 2.4 - r(); b.mit(WALD).bei(Math.sin(w) * q, 0, MZ - Math.cos(w) * q, () => b.dreh([[0.9, 0], [0.5, t * 0.5], [0, t]], 6)); }
  const stern = fest(0xfff0c4), dorf = fest(0xffc96e);
  for (let i = 0; i < 80; i++) { const w = r() * 6.2832, g = 13 + r() * r() * 62, q = 0.035 + r() * r() * 0.06, [x, y, z] = ort(w, g, R - 0.4), c = Math.cos(w) * q, s = Math.sin(w) * q; b.mit(stern).weg([[x - c, y - q * 0.6, z - s], [x + c, y - q * 0.6, z + s], [x, y + q, z]], [x * 3, y * 3, (z - MZ) * 3 + MZ]); }
  for (let i = 0; i < 14; i++) { const w = (i - 6.5) * 0.16 + r() * 0.08, q = R - 1.6, x = Math.sin(w) * q, z = MZ - Math.cos(w) * q, e = 0.1 + r() * 0.14, y = 0.35 + r() * 0.9; b.mit(dorf).weg([[x - Math.cos(w) * e, y, z - Math.sin(w) * e], [x + Math.cos(w) * e, y, z + Math.sin(w) * e], [x + Math.cos(w) * e, y + e, z + Math.sin(w) * e], [x - Math.cos(w) * e, y + e, z - Math.sin(w) * e]], [x * 3, y, (z - MZ) * 3 + MZ]); }
}
