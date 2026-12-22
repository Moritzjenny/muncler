// Hochzeit am See: die beweglichen Dinge. Goldtablett mit Häppchen und Tortenstücken, die drei Tortenstöcke, Rosen, der Rolltisch
// mit der Torte, das Tortenmesser. Die Bühne (buehne.js), die Minispiele (minis.js) und welt.js (was man trägt, was am Boden liegt) bauen damit.
import { Group } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { bauen } from '../../stoffe.js';

const P2 = Math.PI / 2, TAU = Math.PI * 2;
const GOLD = stoff(0xd9a441, { art: 'metall', rau: 0.3 }), GOLD2 = stoff(0xf0c868, { art: 'metall', rau: 0.3 }), STAHL = stoff(0xc9c6c0, { art: 'metall', rau: 0.4 }), HOLZ = stoff(0xa8683c, { art: 'glanz' }), HOLZ2 = stoff(0x7c4a2a), GUMMI = stoff(0x2a2626);
const BODEN = stoff(0xe2bd84), BODEN_D = stoff(0x9a8262), LACHS = stoff(0xf2866a, { art: 'glanz' }), LACHS2 = stoff(0xf7a58c, { art: 'glanz' }), DILL = stoff(0x5c8a3c), KAESE = stoff(0xf5c64a, { art: 'glanz' }), TOMATE = stoff(0xd8352a, { art: 'glanz' }), SPIESS = stoff(0xe8d9b0);
const SCHNITT = stoff(0x7a4a2e), BISS = stoff(0xb07a3c), BISS2 = stoff(0x6e4526), EIS = stoff(0xdcecf2, { art: 'glanz' });
const CREME = stoff(0xfff1dc, { art: 'glanz' }), CREME2 = stoff(0xffe2c2, { art: 'glanz' }), BEERE = stoff(0xc3243a, { art: 'glanz' }), BISKUIT = stoff(0xe9c078), FUELLUNG = stoff(0xe58fa0), ROSA = stoff(0xdb8b8b, { art: 'glanz' }), ROSE2 = stoff(0xc9607a, { art: 'glanz' }), BLATT = stoff(0x617343), DRECK = stoff(0x4a3a2c), PORZELLAN = stoff(0xfbf6ee, { art: 'glanz' });

/** Masse der drei Stöcke (von unten nach oben): Radius und Höhe; und wo sie auf dem Ständer stehen */
export const STOCK_R = [0.3, 0.215, 0.14], STOCK_H = 0.15;
/** Platz eines Häppchens auf dem Goldtablett (sechs Plätze in zwei Reihen) */
export const platz = (i) => [((i % 3) - 1) * 0.15, (Math.floor(i / 3) - 0.5) * 0.145];
export const TABLETT_H = 0.014;
const schatten = (o) => { o.traverse((x) => { x.castShadow = true; }); return o; };

/** Der Belag allein (Sorte 0: Lachsrose mit Dill, 1: Käsewürfel mit Tomate am Spiess, 2: Cremetupfer mit Beeren) */
export function belag(sorte) {
  return schatten(bauen((b) => {
    if (sorte === 0) { b.mit(LACHS).bei(0, 0.012, 0, () => { b.mass(1, 0.5, 1); b.kugel(0.034, 1, 0.1, 5); }); b.mit(LACHS2).bei(0.004, 0.026, -0.003, () => { b.mass(1, 0.55, 1); b.kugel(0.021, 1, 0.12, 9); }); b.mit(DILL).bei(-0.012, 0.036, 0.01, () => { b.mass(1, 0.4, 1); b.kugel(0.009, 0, 0.1, 2); }); }
    else if (sorte === 1) { b.mit(KAESE).kasten(-0.02, 0, -0.02, 0.02, 0.034, 0.02, 0.004); b.mit(TOMATE).bei(0, 0.045, 0, () => b.kugel(0.016, 1, 0.04, 4)); b.mit(SPIESS).rohr([[0, 0.03, 0], [0, 0.092, 0]], 0.0022, 5); }
    else { b.mit(CREME).dreh([[0.03, 0], [0.032, 0.008], [0.022, 0.02], [0, 0.024]], 10); for (let i = 0; i < 3; i++) b.mit(BEERE).bei(Math.cos(i * 2.1) * 0.012, 0.028, Math.sin(i * 2.1) * 0.012, () => b.kugel(0.0105, 1, 0.05, i + 2)); }
  }, true, true));
}
/** Ein Häppchen: der Boden und (wenn belegt) der Belag, so weit neben der Mitte, wie er gefallen ist. p: { s, dx, dz, gut, d } */
export function happen(p) {
  const g = new Group(), dreckig = !!p.d;
  g.add(schatten(bauen((b) => { b.mit(dreckig ? BODEN_D : BODEN).dose(0.046, 0.012, 20, 0.003); if (dreckig) for (let i = 0; i < 4; i++) b.mit(DRECK).bei(Math.cos(i * 1.9) * 0.026, 0.012, Math.sin(i * 1.9) * 0.026, () => { b.mass(1, 0.3, 1); b.kugel(0.006, 0, 0.2, i + 1); }); }, true, true)));
  if (p.s != null) { const o = belag(p.s); o.position.set(p.dx || 0, 0.012, p.dz || 0); if (!p.gut) o.rotation.set(0.22, 0, -0.2); g.add(o); }
  return g;
}
/** Ein Tortenstück auf einem Tellerchen. a: Grösse im Verhältnis zum gerechten Stück */
export function tortenstueck(a = 1) {
  const halb = Math.max(0.1, Math.min(1.25, 0.34 * a)), R = 0.115, H = 0.075;
  return schatten(bauen((b) => {
    b.mit(PORZELLAN).bei(0.01, 0, 0, () => b.dreh([[0, 0], [0.05, 0], [0.074, 0.007], [0.072, 0.011], [0.05, 0.005], [0, 0.005]], 14));
    b.bei(-0.045, 0.006, 0, () => {
      const c = Math.cos(halb), s = Math.sin(halb);
      b.mit(BISKUIT).dreh([[0, 0], [R, 0], [R, H * 0.42]], 5, { start: -halb, bogen: halb * 2 }); b.mit(FUELLUNG).dreh([[R + 0.001, H * 0.42], [R + 0.001, H * 0.55]], 5, { start: -halb, bogen: halb * 2 }); b.mit(CREME).dreh([[R, H * 0.55], [R, H], [0, H]], 5, { start: -halb, bogen: halb * 2 });
      for (const v of [1, -1]) { const x = R * c, z = v * R * s, seite = (y0, y1, st) => b.weg([[0, y0, 0], [x, y0, z], [x, y1, z], [0, y1, 0]], [x * 0.5, 0.03, 0], st); seite(0, H * 0.42, BISKUIT); seite(H * 0.42, H * 0.55, FUELLUNG); seite(H * 0.55, H, CREME2); }
      b.mit(ROSA).bei(R * 0.72, H + 0.006, 0, () => b.kugel(0.013, 1, 0.1, 3));
    });
  }, true, true));
}
/** Das Goldtablett. userData.setze(teile): was darauf liegt (Häppchen oder Tortenstücke, je mit Platz i) */
export function goldtablett(teile = []) {
  const g = new Group(), drauf = new Group();
  g.add(schatten(bauen((b) => {
    b.mit(GOLD).kasten(-0.26, 0, -0.175, 0.26, 0.01, 0.175, 0.008); b.mit(GOLD2).kasten(-0.238, 0.01, -0.153, 0.238, TABLETT_H, 0.153, 0.003); b.in(() => { b.drehX(-P2); b.mit(GOLD).rahmen(-0.26, -0.175, 0.26, 0.175, 0, 0.016, 0.022); });      // der Rand: Bau.rahmen zeichnet stehend, darum flach gelegt
    for (const s of [-1, 1]) b.mit(GOLD).rohr([[s * 0.255, 0.012, -0.06], [s * 0.292, 0.03, -0.05], [s * 0.292, 0.03, 0.05], [s * 0.255, 0.012, 0.06]], 0.007, 6);
  }, true, true)), drauf);
  g.userData.setze = (l) => { drauf.clear(); for (const p of l) { const o = p.t ? tortenstueck(p.a) : happen(p), [x, z] = platz(p.i ?? 0); o.position.set(x, TABLETT_H, z); if (p.t) { o.scale.setScalar(0.78); o.rotation.y = P2 + (p.i % 2 ? 0.4 : -0.4); } drauf.add(o); } };
  g.userData.drauf = drauf; g.userData.setze(teile); return g;
}

/** Ein Tortenstock (gr 0 gross, 1 mittel, 2 klein). hin: Er lag am Boden und ist zerdrückt */
export function stock(gr, hin = false, delle = false) {
  const R = STOCK_R[gr], H = STOCK_H;
  const o = schatten(bauen((b) => {
    b.mit(CREME).dreh([[0, 0], [R, 0], [R, H - 0.012], [R - 0.012, H], [0, H]], 28);
    b.mit(ROSA).dreh([[R + 0.002, 0.012], [R + 0.004, 0.02], [R + 0.004, 0.034], [R + 0.002, 0.042]], 28);
    b.mit(CREME2).dreh([[R + 0.001, H - 0.03], [R + 0.01, H - 0.02], [R + 0.004, H - 0.006], [R - 0.016, H + 0.004]], 28, { welle: 0.035 });
    if (delle || hin) b.mit(BISKUIT).bei(R * 0.82, H * 0.5, R * 0.3, () => { b.mass(0.5, 1, 1); b.kugel(0.05, 1, 0.2, 7); });
  }, true, true));
  if (hin) { o.scale.set(1.12, 0.5, 1.05); o.rotation.z = 0.12; }
  return o;
}
/** Das Eis in einer Kühlkiste, auf dem der Stock liegt (so sieht man ihn von oben) */
export function eisbett() { return bauen((b) => { b.mit(EIS).kasten(-0.36, 0, -0.3, 0.36, 0.15, 0.3, 0.012); for (let k = 0; k < 10; k++) b.bei(-0.3 + (k % 5) * 0.15, 0.15, k < 5 ? -0.24 : 0.24, () => b.kasten(-0.035, -0.01, -0.035, 0.035, 0.03, 0.035, 0.006)); }, false); }
/** Eine Zuckerrose mit zwei Blättern */
export function rose(gross = 1) {
  return schatten(bauen((b) => {
    b.mass(gross); b.mit(ROSA).bei(0, 0.014, 0, () => { b.mass(1, 0.62, 1); b.kugel(0.03, 1, 0.14, 4); }); b.mit(ROSE2).bei(0, 0.026, 0, () => { b.mass(1, 0.8, 1); b.kugel(0.018, 1, 0.16, 8); });
    for (const s of [-1, 1]) b.mit(BLATT).bei(s * 0.03, 0.006, 0.012, () => { b.drehY(s * 0.5); b.mass(1.5, 0.22, 0.8); b.kugel(0.017, 0, 0.1, 2); });
  }, true, true));
}
/** Wo eine Rose auf der Torte sitzt: am Rand des Stocks st (oben auf dem kleinsten weiter innen), im Winkel w. → [x, y, z] über dem Tortenboden */
export const rosenOrt = (st, w, n = 3) => { const r = st >= n - 1 ? STOCK_R[st] * 0.62 : (STOCK_R[st] + STOCK_R[st + 1]) / 2 + 0.008; return [Math.sin(w) * r, (st + 1) * STOCK_H, Math.cos(w) * r]; };

/**
 * Die Torte aus z.torte, ohne Rolltisch: Ursprung unten in der Mitte. Stöcke mit ihrem Versatz, Rosen, Noldis Lücken, Schnitte.
 * userData.stoecke: die Gruppen der Stöcke von unten nach oben (zum Wackeln)
 */
export function torte(T) {
  const g = new Group(), l = [], n = T.stoecke.length, da = T.geschnitten ? Math.ceil((T.rest.length / Math.max(1, T.n)) * n) : n; let eltern = g;
  // Angeschnitten: Mit jedem Drittel der Stücke, das verteilt ist, verschwindet der oberste Stock. Am Schluss bleiben Krümel
  if (T.geschnitten && !da) { g.add(bauen((b) => { for (let k = 0; k < 9; k++) b.mit(k % 3 ? BISKUIT : CREME).bei(Math.sin(k * 2.3) * (0.06 + (k % 4) * 0.05), 0.004, Math.cos(k * 2.3) * (0.06 + (k % 4) * 0.05), () => b.kugel(0.011, 0, 0.3, k + 1)); }, false)); g.userData.stoecke = l; return g; }
  T.stoecke.slice(0, da).forEach((s, i) => {
    const o = new Group(); o.add(stock(s.gr, false, !!s.d)); o.position.set(s.dx || 0, i ? STOCK_H : 0, s.dz || 0); eltern.add(o); eltern = o; l.push(o);
    for (const r of T.rosen) if (r.st === i) { const m = rose(i === 2 ? 1.15 : 1), [x, y, z] = rosenOrt(i, r.w, n); m.position.set(x, y - i * STOCK_H, z); m.rotation.y = r.w; o.add(m); }
  });
  if (l[0]) {
    // Lücken: Noldi beisst unten in den grossen Stock. Eine Rose davor deckt sie zu. Winkel wie überall: 0 zeigt nach +z
    for (const [i, q] of T.luecken.entries()) {
      const R = STOCK_R[0], m = q.zu ? rose(2.1) : schatten(bauen((b) => { b.mit(BISS).dreh([[R + 0.005, 0.012], [R + 0.005, 0.132]], 7, { start: -P2 - 0.31, bogen: 0.62 }); b.mit(BISS2).dreh([[R + 0.0065, 0.03], [R + 0.0065, 0.115]], 5, { start: -P2 - 0.17, bogen: 0.34 }); b.mit(FUELLUNG).dreh([[R + 0.008, 0.064], [R + 0.008, 0.082]], 7, { start: -P2 - 0.31, bogen: 0.62 }); for (let k = 0; k < 5; k++) b.mit(CREME).bei(Math.sin((k - 2) * 0.14) * (R + 0.006), 0.136, Math.cos((k - 2) * 0.14) * (R + 0.006), () => { b.mass(1, 0.7, 0.5); b.kugel(0.012, 1, 0.05, k + 2); }); for (let k = 0; k < 7; k++) b.mit(k % 2 ? CREME : BISKUIT).bei(Math.sin((k - 3) * 0.3) * 0.1, 0.004, R + 0.028 + (k % 3) * 0.02, () => b.kugel(0.01, 0, 0.3, k + i)); }, true, true));      // ein Biss: Biskuit und Füllung liegen frei, oben die Zahnreihe, unten Krümel
      if (q.zu) { m.position.set(0, 0.065, R + 0.01); m.rotation.x = P2 * 0.9; } const h = new Group(); h.add(m); h.rotation.y = q.w; l[0].add(h);
    }
    // Schnitte: dunkle Striche von der Mitte zum Rand, auf jedem Stock
    if (T.schnitte.length) g.add(bauen((b) => { for (const w of T.schnitte) b.in(() => { b.drehY(w); for (let i = 0; i < da; i++) { const innen = i + 1 < da ? STOCK_R[i + 1] - 0.01 : 0.008; b.mit(SCHNITT).kasten(-0.003, (i + 1) * STOCK_H - 0.002, innen, 0.003, (i + 1) * STOCK_H + 0.0025, STOCK_R[i] + 0.002, 0.0008); b.kasten(-0.003, i * STOCK_H + 0.006, STOCK_R[i] - 0.004, 0.003, (i + 1) * STOCK_H, STOCK_R[i] + 0.0055, 0.0008); } }); }, false));
  }
  g.userData.stoecke = l; return g;
}
/** Der Rolltisch: Holzwagen mit Messingrädern, unten ein Tablar mit Tellern, oben der goldene Tortenständer. Die Tortenfläche liegt auf Höhe ROLLTISCH_H; der Griff zeigt nach −z */
export const ROLLTISCH_H = 0.82;
export function rolltisch() {
  return schatten(bauen((b) => {
    b.mit(HOLZ).kasten(-0.46, 0.74, -0.33, 0.46, 0.78, 0.33, 0.012); b.mit(HOLZ2).kasten(-0.42, 0.24, -0.29, 0.42, 0.265, 0.29, 0.008);
    for (const x of [-0.41, 0.41]) for (const z of [-0.28, 0.28]) { b.mit(HOLZ2).kasten(x - 0.022, 0.085, z - 0.022, x + 0.022, 0.74, z + 0.022, 0.006); b.mit(GUMMI).bei(x, 0.045, z, () => { b.drehZ(P2); b.bei(0, -0.016, 0, () => b.dose(0.045, 0.032, 10, 0.008)); }); b.mit(GOLD).bei(x, 0.045, z, () => { b.drehZ(P2); b.bei(0, -0.02, 0, () => b.dose(0.02, 0.04, 8, 0.004)); }); }
    b.mit(GOLD).rohr([[-0.36, 0.76, -0.33], [-0.36, 0.86, -0.42], [0.36, 0.86, -0.42], [0.36, 0.76, -0.33]], 0.014, 7);
    b.mit(GOLD).bei(0, 0.78, 0, () => b.dreh([[0, 0], [0.16, 0], [0.13, 0.012], [0.05, 0.02], [0.05, 0.026], [0.33, 0.03], [0.335, 0.04], [0, 0.04]], 24));
    for (let i = 0; i < 5; i++) b.mit(PORZELLAN).bei(0.18, 0.265 + i * 0.012, 0.02, () => b.dreh([[0, 0], [0.07, 0], [0.105, 0.01], [0.103, 0.014], [0.07, 0.006], [0, 0.006]], 14));
    b.mit(STAHL).kasten(-0.3, 0.265, -0.12, -0.08, 0.275, 0.12, 0.003);
  }, true, true));
}
/** Das Tortenmesser: breite Klinge, Griff aus Messing. Liegt entlang x, der Griff bei −x */
export function tortenmesser() {
  return schatten(bauen((b) => { b.in(() => { b.drehX(-P2); b.mit(STAHL).prisma([[0, -0.018], [0.2, -0.012], [0.25, 0], [0.2, 0.012], [0, 0.018]], -0.002, 0.002); }); b.mit(GOLD).bei(-0.11, 0, 0, () => { b.drehZ(-P2); b.dreh([[0.011, 0], [0.014, 0.02], [0.012, 0.09], [0.015, 0.11]], 8, { boden: true, deckel: true }); }); }, true, true));
}
/** Für welt.js (dingBild): hängt das Modell dessen, was man an der Hochzeit trägt oder was dort am Boden liegt, in die Gruppe g. Der Rolltisch fehlt hier: Den zeichnet die Bühne in der Welt, vor dem, der ihn schiebt */
export function festDing(ding, g) {
  if (ding.art === 'gold') { const o = goldtablett(ding.teile); o.position.y = -0.02; g.add(o); }
  else if (ding.art === 'stock') { const o = stock(ding.gr, !!ding.hin, !!ding.d); o.position.y = -0.07; g.add(o); }
  else if (ding.art === 'tortenmesser') { const o = tortenmesser(); o.rotation.y = P2 * 0.8; g.add(o); }
  else if (ding.art === 'happen') { const o = ding.t ? tortenstueck(1) : happen({ s: ding.s, gut: false, d: 1 }); o.position.y = -0.01; if (ding.t) o.rotation.z = 1.2; g.add(o); }
}
/** Ich-Sicht: mit welcher Haltung der Hände (haende.js) man es trägt */
export const FEST_HAND = { gold: 'tablett', stock: 'schale', rolltisch: 'tablett' };
export { TAU };
