// Die Rechnung, der vierte Akt der Hochzeit am See: Rosmarie will zahlen, hinter ihr steht die ganze Polonaise. Jeder Posten macht die Rechnung länger und teurer,
// und wird es ihr zu viel, fällt sie um, und alle mit ihr. Was hier geprüft wird, steht in src/gemeinsam/rechnung.js und feilschen.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN, PLAN, RAUM, amOrt, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { datenVon } from '../src/gemeinsam/orte/index.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { rechnungAuf, polonaiseOrt } from '../src/gemeinsam/rechnung.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
/** Die Torte ist verteilt, alle sind satt: Der vierte Akt fängt an. n Köche, der erste steht vor der Torte */
function rechnung(n = 1, samen = 7, mehr = {}) {
  const aus = [], fix = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fix.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: 12 }); k.los([]); const z = k.z, F = datenVon('hochzeit').FEST, R = F.rechnung;
  Object.assign(z.torte, { wo: 'platz', geschnitten: true, urteil: 'gut' }, mehr); z.fest.akt = 3; z.fest.stand = 1; for (const g of Object.values(z.gaeste)) if (g.torte) g.hat = true; const s = z.sp.p0; Object.assign(s, { raum: 's', x: PLAN.FEST.platz[0] + 0.35, z: PLAN.FEST.platz[1] + 0.85, w: Math.PI });
  assert.ok(rechnungAuf(k)); const g = z.gaeste[z.rechnung.wer], e = (name) => aus.filter((m) => m.e === name), drueck = (wer = 'p0', a = 'klack') => k.befehl(wer, { t: 'tun', z: 'tortenplatz', a }); return { k, z, s, g, F, R, B: z.rechnung, aus, fix, e, drueck, P: datenVon('hochzeit').FEILSCHEN, knopf: () => aktionen(z, s, 'tortenplatz')[0] };
}
const offen = (x) => { laufe(x.k, 15, () => x.B.lage === 'offen'); assert.equal(x.B.lage, 'offen'); return x; };

test('Der Weg der Polonaise führt durch das Zelt, um alle Möbel herum, und hat für jede Gesellschaft Platz', () => {
  amOrt('hochzeit'); try {
    const { weg, kopf } = PLAN.FEST.polonaise, S = RAUM.s; assert.ok(kopf > 1 && kopf < weg.length - 3); const [x, z] = weg[kopf], [px, pz] = PLAN.FEST.platz; assert.ok(Math.hypot(x - px, z - pz) > 0.9 && Math.hypot(x - px, z - pz) < 1.3, 'Rosmarie steht vor dem Rolltisch');
    for (let s = -6.8; s < 7.5; s += 0.1) { const [a, b] = polonaiseOrt(s), p = freihalten('s', { x: a, z: b }, 0.2); assert.ok(Math.hypot(p.x - a, p.z - b) < 0.03, `bei ${s.toFixed(1)} m steht etwas im Weg (${a.toFixed(2)}/${b.toFixed(2)})`); assert.ok(a > S.x0 + 0.3 && a < S.x1 - 0.3 && b > S.z0 + 0.3 && b < S.z1 - 0.3); }
    const [a, b] = polonaiseOrt(0), [c, d] = polonaiseOrt(-6.8); assert.deepEqual([a, b], weg[kopf]); assert.ok(Math.hypot(c - a, d - b) > 6, 'nach hinten reicht die Linie für alle');
  } finally { amOrt('cuisine'); }
});

test('Sind alle satt, stehen sie zur Polonaise an: zuvorderst Rosmarie, dann das Brautpaar, zuletzt Noldi. Dann will sie zahlen', () => {
  for (const n of [1, 2, 4]) {
    const x = rechnung(n), { k, z, g, B, F, e } = x, l = B.reihe.map((id) => z.gaeste[id]); assert.equal(z.fest.akt, 4); assert.equal(e('akt').at(-1).n, 4); assert.deepEqual(l.slice(0, 3).map((o) => o.rolle), ['mutter', 'braut', 'braeutigam']); assert.equal(l.at(-1).rolle, 'noldi'); assert.equal(l.length, Object.keys(z.gaeste).length, 'alle machen mit');
    assert.equal(B.preis, F.pauschale); assert.equal(g.feil, undefined); offen(x); laufe(k, 3); assert.equal(e('rechnung').length, 1); assert.equal(g.feil.preis, F.pauschale); const weit = l.slice(1).map((o, i) => Math.hypot(o.x - l[i].x, o.z - l[i].z)); assert.ok(Math.max(...weit) < 0.62 && Math.min(...weit) > 0.25, `${n} Köche: jeder steht dicht hinter dem andern (${weit.map((w) => w.toFixed(2))})`);
    const w = Math.atan2(PLAN.FEST.platz[0] - g.x, PLAN.FEST.platz[1] - g.z); assert.ok(Math.cos(g.w - w) > 0.99, 'sie schaut zum Rolltisch');
  }
});

test('Wer nichts dazuschreibt, bekommt, was abgemacht war; dann zieht die Polonaise los, und das Fest ist aus', () => {
  const x = offen(rechnung()), { k, z, g, F, B, R, e } = x, geld = z.geld; laufe(k, R.ruhe + R.griff + 1, () => B.lage === 'bezahlt'); assert.equal(B.lage, 'bezahlt'); assert.equal(z.geld - geld, F.pauschale); assert.equal(B.von, g.name); assert.equal(g.feil, undefined); assert.equal(e('verkauft').at(-1).rechnung, true); assert.equal(e('verkauft').at(-1).viel, false);
  const von = g.x + g.z; laufe(k, 3); assert.ok(Math.abs(g.x + g.z - von) > 1, 'sie tanzen davon'); assert.equal(z.phase, 'abend'); laufe(k, R.tanzt); assert.equal(z.phase, 'ende'); assert.deepEqual(z.ende.fest.rechnung.posten, [{ t: R.fest, n: F.pauschale }]);
});

test('Jeder Druck ist ein Posten mehr: Der Knopf sagt welcher, der Streifen wird länger, der Preis steigt um ein Fünftel, und Rosmarie sagt etwas dazu', () => {
  const x = offen(rechnung()), { k, z, g, B, F, R, e, drueck, knopf } = x; g.feil.nerven = 99; let preis = F.pauschale; const war = new Set();
  for (let i = 1; i <= 8; i++) {
    const naechster = B.naechster; assert.equal(knopf().a, 'klack'); assert.match(knopf().text, new RegExp(`^\\+ ${naechster.replace(/[()]/g, '.')}: `)); drueck(); const neu = g.feil.preis; assert.ok(Math.abs(neu / preis - R.sprung) < 0.01, `${preis} → ${neu}`); assert.equal(B.posten.length, i + 1); assert.deepEqual(B.posten.at(-1), { t: naechster, n: neu - preis }); assert.equal(B.summe, neu); assert.equal(B.posten.reduce((a, p) => a + p.n, 0), neu, 'die Posten ergeben die Summe'); assert.ok(!war.has(naechster), `«${naechster}» steht schon drauf`); war.add(naechster);
    const satz = [...R.posten, ...R.spaet].find((p) => p[0] === naechster)[1]; assert.equal(e('sagt').filter((m) => m.g === g.id).at(-1).text, satz); preis = neu; laufe(k, 0.3);
  }
  assert.ok(R.spaet.some((p) => war.has(p[0])), 'ist die Rechnung lang, kostet auch das Papier'); laufe(k, 8, () => B.lage === 'bezahlt'); assert.equal(B.lage, 'bezahlt'); assert.equal(e('verkauft').at(-1).n, preis); assert.equal(e('verkauft').at(-1).viel, true); laufe(k, 10); assert.equal(z.ende.fest.rechnung.summe, preis); assert.match(z.ende.zeile, /Hochzeitsgäste zahlen \d+ Franken für «/);
});

test('Hat Noldi genascht, kostet auch das Schweigen', () => {
  const x = offen(rechnung(1, 7, { luecken: [{ w: 1, zu: true }] })); x.g.feil.nerven = 99; for (let i = 0; i < 3; i++) { x.drueck(); laufe(x.k, 0.2); } assert.ok(x.B.posten.some((p) => p.t === x.R.schweigen[0])); const y = offen(rechnung()); y.g.feil.nerven = 99; for (let i = 0; i < 14; i++) { y.drueck(); laufe(y.k, 0.2); } assert.ok(!y.B.posten.some((p) => p.t === y.R.schweigen[0]));
});

test('Zu viel: Sie fällt, und mit ihr die ganze Polonaise. Torte ins Gesicht weckt sie, und die Rechnung gilt noch', () => {
  const x = offen(rechnung(2)), { k, z, g, B, P, e, drueck, knopf, fix } = x; laufe(k, 2); g.feil.nerven = 0.5; let i = 0; while (!g.feil.faellt && i++ < 12) { drueck(); laufe(k, 0.1); } assert.ok(g.feil.faellt, 'sie hält es nicht mehr aus'); const summe = B.summe; laufe(k, 2, () => g.feil?.liegt); assert.ok(g.feil.liegt); assert.equal(B.um, 1);
  assert.ok(e('umgefallen')[0].n >= B.reihe.length - 3, `${e('umgefallen')[0].n} von ${B.reihe.length - 1} fallen mit`); laufe(k, 3.2); assert.ok(e('kegel').length >= B.reihe.length - 3);
  assert.equal(knopf().a, 'wecken'); assert.equal(knopf().text, P.wecken); assert.equal(hinweis(z, x.s).a, 'wecken', 'der goldene Pfeil zeigt es'); fix.r = 0.9; drueck('p0', 'wecken'); fix.r = null; assert.equal(g.fleck.art, 'rahm'); fix.r = 0.9; laufe(k, 8, () => !g.feil.auf); fix.r = null; assert.equal(g.feil.auf, 0, 'sie steht wieder'); assert.equal(g.feil.preis, summe, 'der Preis steht noch'); assert.ok(Math.hypot(g.x - polonaiseOrt(0)[0], g.z - polonaiseOrt(0)[1]) < 0.1, 'an ihrem Platz');
  laufe(k, 12, () => B.lage === 'bezahlt'); assert.equal(e('verkauft').at(-1).n, summe); laufe(k, 9); assert.equal(z.phase, 'ende'); assert.match(z.ende.zeile, /Längste Polonaise/); assert.equal(z.ende.fest.rechnung.um, 1);
});

test('Manchmal weiss sie danach von nichts mehr: Die Rechnung fängt wieder oben an', () => {
  const x = offen(rechnung()), { k, g, B, F, drueck, fix } = x; g.feil.nerven = 0.4; let i = 0; while (!g.feil.faellt && i++ < 12) { drueck(); laufe(k, 0.1); } laufe(k, 4, () => g.feil?.liegt); laufe(k, 1.5); drueck('p0', 'wecken'); fix.r = 0.05; laufe(k, 8, () => !g.feil.auf); fix.r = null; assert.equal(B.posten.length, 1); assert.equal(B.summe, F.pauschale); assert.equal(g.feil.preis, F.pauschale); assert.ok(g.feil.nerven > 1, 'und sie hat wieder frische Nerven');
});

test('Weckt sie niemand, zahlt der Brautvater: aber nur, was abgemacht war. Und nach dem dritten Mal auch', () => {
  const x = offen(rechnung()), { k, z, g, B, F, P, R, e, drueck } = x, geld = z.geld; g.feil.nerven = 0.4; let i = 0; while (!g.feil.faellt && i++ < 12) { drueck(); laufe(k, 0.1); } laufe(k, 3 + P.liegt, () => B.lage === 'bezahlt'); assert.equal(B.lage, 'bezahlt'); assert.equal(z.geld - geld, F.pauschale); const v = Object.values(z.gaeste).find((o) => o.figur === 'brautvater'); assert.equal(B.von, v.name); assert.ok(R.vaterSagt.includes(e('sagt').filter((m) => m.g === v.id).at(-1).text)); assert.equal(e('heim').length, 0); laufe(k, 12); assert.equal(z.phase, 'ende'); assert.equal(z.ende.fest.rechnung.von, v.name);
  const y = offen(rechnung(1, 3)); for (let j = 0; j < 4 && y.B.lage === 'offen'; j++) { y.g.feil.nerven = 0.3; let n = 0; while (y.g.feil && !y.g.feil.faellt && !y.g.feil.liegt && n++ < 20) { y.drueck(); laufe(y.k, 0.1); } laufe(y.k, 4, () => y.g.feil?.liegt); laufe(y.k, 1.3); y.drueck('p0', 'wecken'); y.fix.r = 0.9; laufe(y.k, 9, () => !y.g.feil || !y.g.feil.auf); y.fix.r = null; } assert.equal(y.B.um, y.P.genug); assert.equal(y.B.lage, 'bezahlt'); assert.equal(y.B.summe, y.F.pauschale);
});

test('Ist niemand bei der Torte, wartet sie erst eine Weile. Und irgendwann ist das Fest in jedem Fall aus', () => {
  const x = rechnung(), { k, z, s, g, B, R } = x; Object.assign(s, { raum: 'k', x: 0, z: 1.5 }); offen(x); const ab = z.t; laufe(k, R.wartet - 1); assert.equal(B.lage, 'offen', 'sie wartet'); laufe(k, R.griff + 2, () => B.lage === 'bezahlt'); assert.ok(z.t - ab > R.wartet, 'dann nimmt sie die Rechnung selbst');
  const y = rechnung(1, 5); offen(y); for (let i = 0; i < 400 && y.z.phase === 'abend'; i++) { if (y.g.feil) y.g.feil.nerven = 99; y.drueck(); laufe(y.k, 0.5); } assert.equal(y.z.phase, 'ende', 'auch wer nie aufhört, kommt einmal heim'); assert.ok(g && y.z.t < R.hoechstens + 40);
});

test('Hat die Torte nicht für alle gereicht, zahlt sie weniger', () => {
  const x = rechnung(), k = x.k; k.z.rechnung = null; k.z.fest.akt = 3; assert.ok(rechnungAuf(k, x.R.halb)); assert.equal(k.z.rechnung.preis, Math.round(x.F.pauschale * x.R.halb)); k.z.rechnung = null; k.z.sterne = 5; assert.ok(rechnungAuf(k)); assert.equal(k.z.rechnung.preis, x.F.pauschale / 2, 'wie bisher: nach Sternen');
});
