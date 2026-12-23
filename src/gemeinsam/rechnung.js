// Die Rechnung: der vierte Akt der Hochzeit am See. Alle haben ihre Torte, die Gesellschaft stellt sich zur Polonaise auf, und zuvorderst steht Rosmarie, die Brautmutter: Was macht das?
// Auf dem Rolltisch liegt die Rechnung. Greift sie danach, bezahlt sie, was gerade draufsteht. Wer vorher noch schnell einen Posten dazuschreibt («Luft im Zelt»), macht den Streifen länger
// und das Fest teurer. Wird es ihr zu viel, fällt sie um, und hinter ihr die ganze Polonaise. Wecken geht mit Torte ins Gesicht. Weckt sie niemand, zahlt der Brautvater, aber nur, was abgemacht war.
// Verlieren kann man hier also nichts, nur gewinnen: Es ist die Belohnung für das ganze Fest.
//
// Gefeilscht wird mit den Regeln aus feilschen.js: Rosmarie bekommt ein g.feil wie jeder andere Gast, mit rechnung: true. fest.js ruft rechnungAuf, wenn alle satt sind, und danach jedes Bild rechnungSchritt.
// z.rechnung: { wer, lage: 'stellt' | 'offen' | 'bezahlt', ab, preis, summe, posten: [{ t, n }], naechster, reihe: [Gäste der Reihe nach], um, von }. preis: was abgemacht war, summe: was gerade draufsteht
import { PLAN } from './grundriss.js';
import { datenVon } from './orte/index.js';

const R3 = (x) => Math.round(x * 1000) / 1000, TAU = Math.PI * 2;
const zahlen = (z) => datenVon(z.ort).FEST.rechnung, zwischen = ([a, b], u) => a + (b - a) * u;

/** Wer die Rechnung will, solange sie offen ist */
export const zahlerin = (z) => (z.rechnung?.lage === 'offen' ? z.gaeste[z.rechnung.wer] : null);

/** Der Weg der Polonaise: eine Linie durch das Zelt. s: so weit (in Metern) vor oder hinter der Stelle, an der Rosmarie zahlt. → [x, z, Blickrichtung] */
export function polonaiseOrt(s) {
  const { weg, kopf } = PLAN.FEST.polonaise; let i = kopf; const lang = (a) => Math.hypot(weg[a + 1][0] - weg[a][0], weg[a + 1][1] - weg[a][1]);
  while (s < 0 && i > 0) { i--; s += lang(i); } while (i < weg.length - 2 && s > lang(i)) { s -= lang(i); i++; }
  const [x0, z0] = weg[i], [x1, z1] = weg[i + 1], l = lang(i), u = Math.max(0, Math.min(1, s / l)); return [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, Math.atan2(x1 - x0, z1 - z0)];
}
/** So weit steht einer hinter dem andern: die Hände auf den Schultern, und alle finden Platz */
const abstand = (n) => Math.min(0.5, 6.7 / Math.max(1, n - 1));

/** Alle sind satt: aufstellen! anteil: Wer nicht alle satt gemacht hat, bekommt weniger, als abgemacht war */
export function rechnungAuf(k, anteil = 1) {
  const z = k.z, F = datenVon(z.ort).FEST, l = Object.values(z.gaeste), mutter = l.find((g) => g.rolle === 'mutter'); if (!mutter || z.rechnung) return false;
  const nach = { mutter: 0, braut: 1, braeutigam: 2, noldi: 9 }, preis = Math.max(1, Math.round((F.pauschale * anteil * z.sterne) / datenVon(z.ort).STERNE));
  const reihe = l.filter((g) => g.rolle).map((g) => [nach[g.rolle] ?? 5 + k.r(), g.id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  z.rechnung = { wer: mutter.id, lage: 'stellt', ab: R3(z.t), preis, summe: preis, posten: [{ t: F.rechnung.fest, n: preis }], naechster: '', reihe, um: 0, von: null }; k.rechnung = { offen: vorrat(k), marsch: 0, seit: z.t, wartet: 0 }; naechster(k);
  for (const g of l) { if (!g.rolle) continue; Object.assign(g, { zustand: 'polonaise', will: null, geduld: g.geduldMax }); k.neu('gaeste/' + g.id); }
  z.fest.akt = 4; k.neu('fest'); k.neu('rechnung'); k.ereignis('akt', { n: 4 }); return true;
}
/** Die Posten in zufälliger Reihenfolge. Wer Noldi naschen liess, darf auch das Schweigen verrechnen; was sich über die Rechnung selbst lustig macht, kommt erst, wenn sie lang ist */
function vorrat(k) {
  const R = zahlen(k.z), misch = (l) => l.map((x) => [k.r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), l = misch(R.posten); if (k.z.torte.luecken.length) l.splice(1, 0, R.schweigen); l.splice(4, 0, ...misch(R.spaet)); return l;
}
function naechster(k) { const K = k.rechnung; if (!K.offen.length) K.offen = vorrat(k); K.jetzt = K.offen.shift(); k.z.rechnung.naechster = K.jetzt[0]; }

/** Für feilschen.js: Jemand hat einen Posten dazugeschrieben. mehr: So viel kostet er */
export function postenDazu(k, g, mehr) {
  const z = k.z, B = z.rechnung, [t, satz] = k.rechnung.jetzt; B.posten.push({ t, n: mehr }); B.summe = g.feil.preis; naechster(k); k.neu('rechnung'); return satz;
}
/** Sie ist aufgewacht und weiss von nichts mehr: Die Rechnung fängt wieder oben an */
export function rechnungVergessen(k, g) { const B = k.z.rechnung; B.posten.length = 1; B.summe = B.preis; Object.assign(g.feil, { mal: 1, n: 0, preis: B.preis, dauer: zahlen(k.z).griff, nerven: nerven(k) }); k.neu('rechnung'); }
const nerven = (k) => R3(zwischen(zahlen(k.z).nerven, k.r()));

/** Sie hat die Rechnung in der Hand: Das Geld ist da, und die Polonaise zieht los. wer: Rosmarie, oder ihr Mann, wenn niemand sie geweckt hat */
export function rechnungBezahlt(k, wer, klacks = 0) {
  const z = k.z, B = z.rechnung, R = zahlen(z), n = B.summe; Object.assign(B, { lage: 'bezahlt', von: wer.name }); z.geld += n; z.fest.aus = R3(z.t + R.tanzt); k.neu('gaeste/' + B.wer); k.neu('geld'); k.neu('rechnung'); k.neu('fest');
  k.sagt(wer, k.wahl(wer.rolle === 'mutter' ? (n > B.preis * 2 ? R.teuerSagt : R.zahltSagt) : R.vaterSagt), 4.5); k.ereignis('verkauft', { g: wer.id, n, klacks, mal: 1, rechnung: true, viel: n > B.preis, um: B.um, name: wer.name }); k.notiz('verkauft', { gericht: 'rechnung', preis: n, grund: B.preis, klacks, um: B.um }); k.ereignis('prost', {});
}
/** Niemand hat sie geweckt, oder es war einmal zu viel: Der Brautvater zahlt, was abgemacht war. Sie bleibt noch etwas liegen */
export function rechnungVater(k, g) {
  const z = k.z, B = z.rechnung, l = Object.values(z.gaeste), vater = l.find((o) => o.figur === 'brautvater') || l.find((o) => o.rolle === 'braeutigam') || g, n = g.feil?.n || 0; delete g.feil; g.liegt = 3.5; k.neu('gaeste/' + g.id); B.posten.length = 1; B.summe = B.preis; rechnungBezahlt(k, vater, n);
}

/** Jedes Bild im vierten Akt: Alle an ihren Platz in der Polonaise, dann will Rosmarie die Rechnung. Hat sie gezahlt, tanzen sie los */
export function rechnungSchritt(k, dt) {
  const z = k.z, B = z.rechnung, K = k.rechnung, R = zahlen(z), P = PLAN.FEST, t = z.t, g = z.gaeste[B.wer], weit = abstand(B.reihe.length); if (B.lage === 'bezahlt') K.marsch += R.marsch * dt;
  B.reihe.forEach((id, i) => {
    const o = z.gaeste[id], f = o?.feil; if (!o || o.traeger || o.fliegt || o.liegt > 0 || f?.faellt || f?.liegt || f?.auf) return;
    const [x, zz, w] = polonaiseOrt(K.marsch - i * weit), dx = x - o.x, dz = zz - o.z, d = Math.hypot(dx, dz), v = Math.min(d, (d > 0.6 ? 2.5 : 1.3) * dt), zahlt = !i && B.lage !== 'bezahlt';
    if (d > 0.02) { o.x = R3(o.x + (dx / d) * v); o.z = R3(o.z + (dz / d) * v); } o.g = d > 0.09 || (B.lage === 'bezahlt' && K.marsch > 0) ? 1 : 0;
    const wohin = d > 0.25 ? Math.atan2(dx, dz) : zahlt ? Math.atan2(P.platz[0] - o.x, P.platz[1] - o.z) : w, u = ((wohin - o.w + Math.PI * 3) % TAU + TAU) % TAU - Math.PI; o.w = R3(o.w + u * Math.min(1, dt * 7));
  });
  if (B.lage === 'stellt' && t >= B.ab + R.stellt && !g.traeger && !g.fliegt && !(g.liegt > 0) && Math.hypot(g.x - P.polonaise.weg[P.polonaise.kopf][0], g.z - P.polonaise.weg[P.polonaise.kopf][1]) < 0.3) {
    B.lage = 'offen'; K.wartet = t + R.wartet; g.feil = { rechnung: true, grund: B.preis, mal: 1, n: 0, preis: B.preis, seit: R3(K.wartet), dauer: R.griff, schreck: 0, am: R3(t), nerven: nerven(k), frage: false, faellt: 0, liegt: 0, auf: 0, um: 0, sprung: R.sprung };
    k.neu('rechnung'); k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(R.fragt), 4); k.ereignis('rechnung', { g: g.id, n: B.preis });
  }
  // Sie greift erst zu, wenn ein Koch bei der Torte steht. Kommt keiner, hilft sie sich nach einer Weile selbst
  const f = g.feil; if (B.lage === 'offen' && K.wartet && f && !f.n) { const da = k.koeche.some((s) => s.raum === 's' && Math.hypot(s.x - P.platz[0], s.z - P.platz[1]) < R.nah); if (da && t < K.wartet - R.ruhe) { f.seit = R3(t + R.ruhe); k.neu('gaeste/' + g.id); } if (da || t >= K.wartet) K.wartet = 0; }
  if (B.lage !== 'bezahlt' && t > K.seit + R.hoechstens) rechnungVater(k, g);      // damit das Fest auf jeden Fall einmal aufhört
}
