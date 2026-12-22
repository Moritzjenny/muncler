// Was sieht der Gast? Von seinem Platz aus werden Strahlen auf den Teller geschickt. Nur was sie treffen,
// kann ihm auffallen. Darum hilft es wirklich, die verbrannte Seite nach unten zu drehen, Sauce drüber
// zu giessen oder Petersilie davor zu legen.
import { strahl, koerper, braunVon, HAUT } from './form.js';
import { GAR, ZUTATEN } from './daten.js';
import { hier } from './orte/index.js';
import { rezept, pruefe } from './wuensche.js';
import { durcheinander } from './tablett.js';

export const TELLER_R = 0.27;
const N = 30, BLICK = [0, -0.83, 0.558];       // der Gast sitzt hinten (−z) und schaut schräg hinunter

/** Muster der Dreckflecken auf einem Stück: rechnet genau gleich wie die Grafikkarte (siehe essen.js). */
export const DRECK_GITTER = 0.024;
export function dreckig(ort, d) {
  if (d <= 0.02) return false;
  const x = Math.floor(ort[0] / DRECK_GITTER) + 64, y = Math.floor(ort[1] / DRECK_GITTER) + 64, z = Math.floor(ort[2] / DRECK_GITTER) + 64;
  let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return (h % 1000) / 1000 < d * 0.42;
}

export function sicht(teller) {
  const aus = { strahlen: 0, frei: 0, sauce: 0, gruen: 0, stuecke: {}, verbrannt: {}, dreck: {}, blass: {} };      // sauce: beide Flaschen zusammen
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = ((i + 0.5) / N - 0.5) * 2 * TELLER_R, z = ((j + 0.5) / N - 0.5) * 2 * TELLER_R;
    if (x * x + z * z > TELLER_R * TELLER_R) continue;
    aus.strahlen++;
    const o = [x - BLICK[0] * 0.6, -BLICK[1] * 0.6, z - BLICK[2] * 0.6];
    let best = 0.6, was = null;
    for (const st of teller.teile) { const t = strahl(st, o, BLICK); if (t && t.t > 0 && t.t < best) { best = t.t; was = { st, ...t }; } }
    for (const [sx, sy, sz, r] of teller.sauce) { // Sauce liegt als flacher Klecks auf
      const ax = o[0] - sx / 1000, ay = (o[1] - sy / 1000) * 1.6, az = o[2] - sz / 1000, bx = BLICK[0], by = BLICK[1] * 1.6, bz = BLICK[2], R = r / 1000;
      const a = bx * bx + by * by + bz * bz, b = ax * bx + ay * by + az * bz, c = ax * ax + ay * ay + az * az - R * R, d = b * b - a * c;
      if (d > 0) { const t = (-b - Math.sqrt(d)) / a; if (t > 0 && t < best + 0.012) { best = Math.min(best, t); was = 'sauce'; } }
    }
    for (const [gx, gy, gz] of teller.gruen) {   // Petersilie: ein Büschel von etwa 5 cm
      const ax = o[0] - gx / 1000, ay = o[1] - gy / 1000 - 0.02, az = o[2] - gz / 1000, b = ax * BLICK[0] + ay * BLICK[1] + az * BLICK[2], c = ax * ax + ay * ay + az * az - 0.048 * 0.048, d = b * b - c;
      if (d > 0 && -b - Math.sqrt(d) < best) { best = -b - Math.sqrt(d); was = 'gruen'; }
    }
    if (!was) aus.frei++; else if (was === 'sauce') aus.sauce++; else if (was === 'gruen') aus.gruen++;
    else {
      const z2 = was.st.z, br = braunVon(was.st.b, was.n);
      aus.stuecke[z2] = (aus.stuecke[z2] || 0) + 1;
      if (br > GAR.verbrannt) aus.verbrannt[z2] = (aus.verbrannt[z2] || 0) + 1;
      if (dreckig(was.ort, was.st.d)) aus.dreck[z2] = (aus.dreck[z2] || 0) + 1;
      if (br < GAR.blass && was.art === HAUT) aus.blass[z2] = (aus.blass[z2] || 0) + 1;
    }
  }
  return aus;
}

/** Ein Makel in Worten: «Kartoffel verbrannt», «ohne Sauce» */
export const nenne = (m) => { const D = hier(); return m.wunsch ? D.WUENSCHE[m.wunsch].was : `${m.z ? ZUTATEN[m.z].name + ' ' : ''}${D.MAKEL[m.art].was}`; };      // Wünsche und manche Makel heissen je Ort anders

/**
 * Alle Makel eines Tellers für einen Gast: [{ art, z, sichtbar }]. sichtbar = der Gast merkt es.
 * Unsichtbare Makel sind vertuscht, dafür gibt es Trinkgeld. gast: { gericht, teile, wunsch, zeichen } oder nur der Name des Gerichts.
 * dunkel: Bei Kerzenlicht fällt ihm nur auf, was gross genug ist. Was beim Wunsch fehlt, steht in liste.wunsch (siehe wuensche.js).
 */
export function makel(teller, gast, dunkel = false) {
  const wer = typeof gast === 'string' ? { gericht: gast } : gast, w = wer.wunsch, g = rezept(wer), s = sicht(teller), liste = [], teile = teller.teile, ab = dunkel ? [9, 22, 14] : [5, 5, 2]; let nichts = 0;
  const dazu = (art, z, sichtbar) => { const da = liste.find((m) => m.art === art); if (!da) liste.push({ art, z, sichtbar }); else if (sichtbar && !da.sichtbar) { da.sichtbar = true; da.z = z; } };
  for (const t of g.teile) {
    const st = teile.filter((x) => x.z === t.z), menge = st.reduce((a, x) => a + koerper(x).anteil, 0);
    if (menge < 0.12) nichts++;
    if (menge < 0.35 || st.length < (t.mind || 0)) { dazu('fehlt', t.z, true); if (!st.length) continue; }      // mind: Mensa, dort zählt man Stücke
    const grob = !t.mind && t.stuecke > 1 && st.some((x) => koerper(x).anteil > Math.max(0.5, 1.9 / t.stuecke));
    if (grob) dazu('klotz', t.z, true);
    if (t.art !== 'roh') {
      const kalt = st.filter((x) => x.k < GAR.roh), m = (l) => l.reduce((a, x) => a + koerper(x).anteil, 0);
      if (m(kalt) > menge * 0.3) dazu('roh', t.z, true);                    // merkt er spätestens beim Hineinbeissen
      if (ZUTATEN[t.z].fleisch) { if (m(st.filter((x) => x.k > GAR.matsch)) > menge * 0.5) dazu('trocken', t.z, true); } else if (t.art === 'gekocht' && m(st.filter((x) => x.k > GAR.matsch)) > menge * 0.4) dazu('matsch', t.z, true);
    }
  }
  for (const x of teile) {
    if (!g.teile.some((t) => t.z === x.z)) dazu('falsch', x.z, (s.stuecke[x.z] || 0) > ab[0]);
    if (x.b.some((v) => v > GAR.verbrannt)) dazu('verbrannt', x.z, (s.verbrannt[x.z] || 0) > ab[1]);
    if (x.d > 0.1) dazu('dreck', x.z, (s.dreck[x.z] || 0) > ab[2]);
  }
  if (teller.geschieden) dazu('geschieden', 'kaese', true);      // Berghütte: Dem Fondue sieht man an, dass niemand gerührt hat
  if (teller.salz > 46) dazu('salz', null, true); else if (g.salz && teller.salz < 4) dazu('fad', null, true);
  // Was sonst ein Makel wäre, kann genau der Wunsch sein
  if (s.sauce > s.strahlen * 0.5 && w !== 'see') dazu('sauce', null, true);
  if (g.sauce && !teller.sauce.length && w !== 'ohnesauce') dazu('trockenteller', null, true);
  // Zwei Flaschen (Chilbi): Ein Klecks mit einer 1 am Ende kommt aus der zweiten. Das Gericht sagt, welche dazugehört (tunke: 2 = die zweite); drei Kleckse aus der falschen fallen auf
  if (g.sauce && w !== 'ohnesauce' && w !== 'beides') { const zwei = teller.sauce.filter((k) => k[4]).length; if ((g.tunke === 2 ? teller.sauce.length - zwei : zwei) >= 3) dazu('falschetunke', null, true); }
  if (teller.gruen.length > 7 && w !== 'gruen') dazu('gruen', null, true);
  if (teller.pegel < hier().FAHRT?.suppe.knapp) dazu('halbleer', null, !dunkel);      // Speisewagen: Die Suppe ist unterwegs übergeschwappt (im Tunnel sieht er das nicht)
  if (g.kaese && teller.gruen.length < g.kaese && w !== 'ohnekaese') dazu('kaese', null, true);
  if (teller.tablett) { const d = durcheinander(teile).filter((x) => x.z !== 'erbse' || x.n > 1).sort((a, b) => b.n - a.n)[0]; if (d) dazu('gemischt', d.z, true); }      // eine verirrte Erbse sieht keiner
  if (w) { liste.wunsch = pruefe(teller, wer, s.sauce / s.strahlen); if (!liste.wunsch.ok) liste.push({ art: 'wunsch', z: null, sichtbar: true, wunsch: w }); }
  liste.zumutung = nichts * 2 > g.teile.length;      // von mehr als der Hälfte dessen, was bestellt war, liegt so gut wie nichts da: Das ist kein Makel mehr, das ist eine Frechheit
  return liste;
}
