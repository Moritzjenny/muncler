// Ort 6, «Hochzeit am See»: ein einziges langes Fest in drei Akten. Häppchen auf dem Goldtablett durch die Gäste, die Rosentorte bauen,
// sie über die Tanzfläche bringen, anschneiden und verteilen. Was hier geprüft wird, steht in src/gemeinsam/fest.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { amOrt, STATIONEN, RAUM, PLAN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { stufe, regeln, datenVon, gaesteVon, ORTE } from '../src/gemeinsam/orte/index.js';
import { sichtbar, torteFertig, tortig, festZeile } from '../src/gemeinsam/fest.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { spiele } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, TAU = Math.PI * 2;
const STUFE = 12;      // die Stufe der Laufbahn, auf der die Hochzeit steht (ein einziger Abend)
/** Ein Fest mit n Köchen. aus: alle Nachrichten. fix.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function fest(n = 1, samen = 7) {
  const aus = [], fix = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fix.r ?? zf(), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: STUFE }); k.los(); const z = k.z;
  return { k, z, s: z.sp.p0, aus, fix, F: datenVon('hochzeit').FEST, T: z.torte, e: (name) => aus.filter((m) => m.e === name), wer: (rolle) => Object.values(z.gaeste).find((g) => g.rolle === rolle), steher: () => Object.values(z.gaeste).filter((g) => g.zustand === 'apero' && g.platz) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const knoepfe = (k, id, wer = 'p0') => aktionen(k.z, k.z.sp[wer], id).map((x) => x.a);
const tu = (k, id, a, wer = 'p0') => { if (STATIONEN[id]) hin(k, id, wer); assert.ok(knoepfe(k, id, wer).includes(a), `${id}: «${a}» wird nicht angeboten (${knoepfe(k, id, wer)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
const mini = (k, id, wer = 'p0') => { hin(k, id, wer); k.befehl(wer, { t: 'mini', an: true, z: id }); assert.equal(k.z.sp[wer].mini, id, `${id}: Minispiel geht nicht auf (${knoepfe(k, id, wer)})`); }, zu = (k, wer = 'p0') => k.befehl(wer, { t: 'mini', an: false, fertig: true });
/** Neben einem Gast, auf der Seite, die von der Tanzfläche wegschaut (dort wirbelt einen niemand herum) */
const neben = (g) => { const d = Math.hypot(g.x, g.z + 0.4) || 1; return { x: g.x + (g.x / d) * 0.3, z: g.z + ((g.z + 0.4) / d) * 0.3 }; };
const sende = (k, m, wer = 'p0') => k.befehl(wer, { t: 'fest', ...m });
/** Alle sechs Böden am Belegplatz belegen: genau (schön), schief oder gar nicht */
const belege = (k, wie = () => 0) => { mini(k, 'beleg1'); for (let i = 0; i < 6; i++) { const d = wie(i); if (d !== null) sende(k, { a: 'belegt', i, s: i % 3, dx: d, dz: 0 }); } zu(k); tu(k, 'beleg1', 'nehmen'); return k.z.sp.p0.hand; };
/** Die Torte fertig bauen (drei Stöcke, acht Rosen), so wie man es von Hand täte */
function baue(k, rosen = 8) {
  for (const gr of [0, 1, 2]) { tu(k, 'kiste' + (gr + 1), 'nehmen'); mini(k, 'rolltisch'); sende(k, { a: 'gesetzt', dx: 0.01, dz: 0 }); if (k.z.sp.p0.mini) zu(k); }
  if (rosen) { mini(k, 'rolltisch'); for (let i = 0; i < rosen; i++) sende(k, { a: 'rose', st: i % 3, w: i * 0.8 }); zu(k); }
}
/** Die Torte steht im Festzelt (Akt 3) */
function einzug(k, rosen = 8) { const z = k.z; baue(k, rosen); z.t = Math.max(z.t, datenVon('hochzeit').FEST.akt[0] + 1); laufe(k, 0.2); tu(k, 'rolltisch', 'schieben'); tu(k, 'tortenplatz', 'abstellen'); laufe(k, 0.2); }
/** Messer holen, die Braut urteilen lassen, in n gleiche Stücke schneiden (oder mit den Winkeln w) */
function schneide(k, w = null) { const T = k.z.torte; tu(k, 'messer', 'nehmen'); mini(k, 'tortenplatz'); laufe(k, 0.2); for (let i = 0; i < T.n; i++) sende(k, { a: 'schnitt', w: w ? w[i] : (i / T.n) * TAU }); return T; }

test('Die Hochzeit ist gebaut: ein einziges Fest auf Stufe 12, mit eigenem Plan, eigenen Regeln und eigenen Zahlen', () => {
  const o = ORTE.hochzeit, D = datenVon('hochzeit'), F = D.FEST; assert.equal(o.gebaut, true); assert.equal(o.abende, 1); assert.deepEqual(stufe(STUFE), { ort: 'hochzeit', abend: 1, von: 1, letzter: true });
  assert.equal(regeln('hochzeit').ausgabe, 'fest'); for (const aus of ['wein', 'hummer', 'kontrolle', 'kritiker', 'wuensche']) assert.equal(regeln('hochzeit')[aus], false, aus);
  assert.equal(D.ABEND.dauer, 420, 'sieben Minuten'); assert.ok(F.akt[0] < F.akt[1] && F.akt[1] < D.ABEND.dauer); assert.equal(F.akt[1] - F.akt[0], 90, '«noch 90 Sekunden» für die Torte');
  for (const n of [1, 2, 3, 4]) { assert.ok(F.gaeste[n] >= 8 && F.stuecke[n] >= 8 && F.hungrig[n] >= 3); assert.ok(F.gaeste[n] <= PLAN.FEST?.stehen.length || true); }
  amOrt('hochzeit');
  try {
    for (const art of ['blech', 'kiste', 'torte', 'beleg', 'messer', 'tortenplatz', 'muell']) assert.ok(Object.values(STATIONEN).some((st) => st.art === art), `Station «${art}» fehlt`);
    assert.deepEqual(['kiste1', 'kiste2', 'kiste3'].map((id) => STATIONEN[id].gr), [0, 1, 2]); assert.equal(STATIONEN.tortenplatz.raum, 's'); assert.equal(STATIONEN.rolltisch.raum, 'k');
    const P = PLAN.FEST, S = RAUM.s; assert.ok(P.stehen.length >= Math.max(...F.gaeste), 'genug Stehplätze');
    for (const [x, z] of [...P.stehen, ...P.runde, P.braut, P.bogen]) { assert.ok(x > S.x0 + 0.3 && x < S.x1 - 0.3 && z > S.z0 + 0.3 && z < S.z1 - 0.3, `${x}/${z} liegt im Zelt`); assert.ok(frei('s', x, z, 0.2), `${x}/${z} steht in einem Möbel`); }
    for (const [x, z] of P.stehen) { const [x0, z0, x1, z1] = P.tanz; assert.ok(x < x0 - 0.2 || x > x1 + 0.2 || z < z0 - 0.2 || z > z1 + 0.2, `Stehplatz ${x}/${z} liegt auf dem Parkett`); }
    assert.ok(P.schwellen.some((q) => q.raum === 'k') && P.schwellen.filter((q) => q.raum === 's').length >= 4, 'ein Kabel in der Küche, die Parkettkanten im Zelt'); for (const q of P.schwellen) assert.ok(q.was && Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]) > 0.5);
    assert.ok(Math.hypot(P.braut[0] - P.platz[0], P.braut[1] - P.platz[1]) > 0.7, 'die Braut steht neben der Torte, nicht in ihr');
  } finally { amOrt('cuisine'); }
});

test('Aufstellen: Brautpaar, Brautmutter, Noldi und die Gäste stehen im Zelt; es wartet ein Tablett mit sechs nackten Böden', () => {
  for (const n of [1, 2, 3, 4]) {
    const { z, F, T, wer, steher } = fest(n), l = Object.values(z.gaeste); assert.equal(z.ort, 'hochzeit'); assert.equal(z.phase, 'abend'); assert.equal(z.fest.akt, 1);
    for (const rolle of ['braut', 'braeutigam', 'mutter', 'noldi']) assert.ok(wer(rolle), rolle); assert.equal(wer('mutter').figur, 'brautmutter'); assert.equal(wer('noldi').figur, 'kind');
    assert.equal(steher().length, F.gaeste[n]); assert.equal(z.fest.paare.length, 1 + F.paare[n]); assert.equal(l.length, 4 + F.gaeste[n] + 2 * F.paare[n]); assert.equal(new Set(l.map((g) => g.figur)).size, l.length, 'niemand kommt doppelt');
    const darf = [...gaesteVon('hochzeit').map((g) => g.figur), ...F.leute.map((x) => x[0])]; for (const g of l) { assert.ok(darf.includes(g.figur), g.figur); assert.equal(g.raum, 's'); }
    assert.equal(T.n, F.stuecke[n]); assert.equal(l.filter((g) => g.torte).length, T.n, 'so viele Stücke, wie Gäste Torte bekommen'); assert.ok(wer('braut').torte && wer('mutter').torte && !wer('noldi').torte, 'Noldi hatte schon');
    assert.deepEqual(z.gef.beleg1.happen.map((p) => p.s), Array(F.boeden).fill(null)); assert.equal(z.gef.beleg1.da, true); assert.equal(z.gef.beleg2.da, false); assert.equal(T.wo, 'k'); assert.equal(T.stoecke.length, 0);
    assert.deepEqual(Object.keys(z.tische || {}).filter((id) => z.tische[id]?.gast), [], 'an Tischen sitzt niemand');
  }
});

test('Wer mitten im Fest dazukommt, steht im Küchenzelt und bringt keinen Teller mit: Hier gibt es keine', () => {
  const { k, z } = fest(1); laufe(k, 3); k.beitreten('p1', 'Koch1', 1); laufe(k, 0.2);
  assert.equal(z.sp.p1.raum, 'k'); assert.equal(z.stapel, 0, 'kein Teller auf dem Stapel'); assert.deepEqual(knoepfe(k, 'teller', 'p1'), []); assert.ok(knoepfe(k, 'blech', 'p1').includes('nehmen'), 'der Neue kann gleich ein Tablett holen');
});

test('Belegen: Was genau sitzt, ist schön; was neben den Boden fällt, ist ein Klecks und der Boden bleibt nackt', () => {
  const { k, z, s, F, e } = fest(); mini(k, 'beleg1');
  sende(k, { a: 'belegt', i: 0, s: 0, dx: 0.005, dz: 0.005 }); sende(k, { a: 'belegt', i: 1, s: 1, dx: F.genau + 0.01, dz: 0 }); sende(k, { a: 'belegt', i: 2, s: 2, dx: F.daneben + 0.01, dz: 0 }); sende(k, { a: 'belegt', i: 0, s: 2, dx: 0, dz: 0 }); sende(k, { a: 'belegt', i: 3, s: 9, dx: NaN, dz: 0 });
  const [a, b, c, d] = z.gef.beleg1.happen; assert.deepEqual([a.s, a.gut], [0, true]); assert.deepEqual([b.s, b.gut], [1, false]); assert.equal(c.s, null); assert.equal(d.s, null); assert.equal(z.gef.beleg1.klecks, 1); assert.equal(e('daneben').length, 1);
  zu(k); assert.equal(s.mini, null); assert.deepEqual(knoepfe(k, 'beleg1'), ['mini', 'nehmen']); tu(k, 'beleg1', 'nehmen'); assert.equal(s.hand.art, 'gold'); assert.equal(s.hand.teile.length, 6); assert.equal(z.gef.beleg1.da, false);
  // Mit nackten Böden wieder abstellen und weiterbelegen; am Blechwagen gibt es ein neues Tablett und neue Böden
  tu(k, 'beleg2', 'abstellen'); assert.equal(s.hand, null); assert.equal(z.gef.beleg2.happen.length, 6); tu(k, 'blech', 'nehmen'); assert.equal(s.hand.teile.filter((p) => p.s == null).length, 6); s.hand.teile.length = 2; tu(k, 'blech', 'fuellen'); assert.equal(s.hand.teile.length, 6); tu(k, 'blech', 'zurueck'); assert.equal(s.hand, null);
  assert.deepEqual(knoepfe(k, 'teller'), []); assert.deepEqual(knoepfe(k, 'spuele'), [], 'gekocht und gespült wird hier nicht');
});
test('Mit dem Goldtablett in der Hand stellt ein Druck es hin, und belegt wird von Hand', () => {
  const { k, z, s } = fest(); tu(k, 'blech', 'nehmen'); assert.deepEqual(knoepfe(k, 'beleg2'), ['hand', 'abstellen']); tu(k, 'beleg2', 'hand'); assert.equal(s.mini, 'beleg2'); assert.equal(s.hand, null); assert.equal(z.gef.beleg2.da, true); laufe(k, 5); assert.ok(z.gef.beleg2.happen.every((p) => p.s == null), 'von selbst belegt sich nichts'); zu(k);
});
test('Belegen mit einem Druck (nur mit der Regel flink): abstellen, ein Boden nach dem andern, und das Tablett ist wieder in der Hand; wer einen Schritt weggeht, lässt den Rest nackt', (t) => {
  const R = regeln('hochzeit'); R.flink = true; t.after(() => (R.flink = false)); const { k, z, s, F, e } = fest(); tu(k, 'blech', 'nehmen'); assert.deepEqual(knoepfe(k, 'beleg2'), ['belegen', 'abstellen']); tu(k, 'beleg2', 'belegen'); assert.equal(s.hand, null); assert.equal(z.gef.beleg2.wer, 'p0'); assert.equal(s.tut.art, 'belegen'); laufe(k, F.rasch.je * 6 + 0.3);
  assert.equal(s.tut, null); assert.equal(s.hand.art, 'gold'); assert.equal(z.gef.beleg2.da, false); assert.equal(z.gef.beleg2.wer, null); assert.equal(e('belegt').length, 6); for (const p of s.hand.teile) { const d = Math.hypot(p.dx, p.dz); assert.ok(p.s !== null && d <= F.rasch.weit + 0.001 && d < F.daneben); assert.equal(p.gut, d <= F.genau); }
  tu(k, 'beleg2', 'abstellen'); assert.deepEqual(knoepfe(k, 'beleg2'), ['nehmen'], 'alles belegt');
  tu(k, 'beleg1', 'belegen'); laufe(k, F.rasch.je * 2 + 0.05); s.x += 0.6; laufe(k, 1); const fertig = z.gef.beleg1.happen.filter((p) => p.s != null).length; assert.ok(fertig >= 1 && fertig <= 3, `${fertig} belegt`); assert.equal(s.tut, null); assert.equal(s.hand, null); assert.equal(z.gef.beleg1.wer, null);
  let gut = 0; for (let i = 0; i < 20; i++) { s.hand = null; z.gef.beleg1.happen = Array.from({ length: 6 }, (_, j) => ({ i: j, s: null })); z.gef.beleg1.da = true; tu(k, 'beleg1', 'belegen'); laufe(k, F.rasch.je * 6 + 0.3); gut += s.hand.teile.filter((p) => p.gut).length; } assert.ok(gut > 45 && gut < 100, `${gut} von 120 sitzen schön: Von Hand geht es besser`);
  // Mit einem zweiten Tablett in den Händen: Auch das geht mit dem ersten Knopf, und das belegte bleibt stehen
  s.hand = null; z.gef.beleg1.happen = Array.from({ length: 6 }, (_, j) => ({ i: j, s: null })); z.gef.beleg1.da = true; tu(k, 'blech', 'nehmen'); const mein = s.hand; assert.deepEqual(knoepfe(k, 'beleg1'), ['belegen', 'mini']); tu(k, 'beleg1', 'belegen'); laufe(k, F.rasch.je * 6 + 0.3); assert.equal(s.hand, mein); assert.equal(z.gef.beleg1.da, true); assert.ok(z.gef.beleg1.happen.every((p) => p.s != null)); assert.equal(z.gef.beleg1.wer, null); assert.deepEqual(knoepfe(k, 'beleg1'), []);
});

test('Apéro: Wer ein Häppchen will, nimmt es sich vom Tablett, sobald man bei ihm steht; schöne geben Trinkgeld, nackte nichts', () => {
  const { k, z, s, F, e, steher } = fest(); const h = belege(k, (i) => (i === 0 ? 0 : i === 1 ? F.genau + 0.01 : null)), [a, b, c] = steher(); for (const g of steher()) g.ab = 1e9;
  const hungrig = (g) => Object.assign(g, { will: 'happen', geduld: F.geduld, geduldMax: F.geduld }), zu = (g, d = 0.7) => Object.assign(s, { raum: 's', x: g.x + d, z: g.z, g: 0 });
  hungrig(a); zu(a, F.nah + 0.4); laufe(k, 1.5); assert.equal(h.teile.length, 6, 'zu weit weg'); zu(a); s.g = 2; laufe(k, 1.5); assert.equal(h.teile.length, 6, 'im Spurt bedient man niemanden');
  s.g = 0; let geld = z.geld; laufe(k, F.zoegert + 0.2); assert.equal(h.teile.length, 5); assert.equal(a.will, null); assert.equal(z.geld - geld, F.preis + F.schoen, 'schön belegt'); assert.equal(e('gereicht').length, 1); assert.equal(z.fest.happen, 1);
  hungrig(b); zu(b); geld = z.geld; laufe(k, F.zoegert + 0.2); assert.equal(z.geld - geld, F.preis, 'schief belegt: ohne Trinkgeld'); hungrig(c); zu(c); geld = z.geld; laufe(k, F.zoegert + 0.2); assert.equal(z.geld, geld, 'ein nackter Boden bringt nichts'); assert.equal(z.sterne, 10, 'kostet aber auch nichts'); assert.equal(h.teile.length, 3);
  // «Anbieten» geht auch von Hand, aber nur bei dem, der will
  hungrig(a); zu(a, 1.3); assert.deepEqual(knoepfe(k, 'g:' + a.id), ['anbieten']); assert.deepEqual(knoepfe(k, 'g:' + b.id), []); tu(k, 'g:' + a.id, 'anbieten'); assert.equal(h.teile.length, 2);
});

test('Apéro: Wer vergeblich wartet, kostet einen halben Stern, und es steht da, wer es war', () => {
  const { k, z, F, e, steher } = fest(), l = steher(); for (const g of l) g.ab = 1e9; const g = l[0]; g.ab = 2; laufe(k, 4); assert.equal(g.will, 'happen'); assert.equal(g.geduldMax, F.geduld);
  laufe(k, F.geduld + 1, () => e('stern').length > 0); const m = e('stern')[0]; assert.equal(m.n, -1); assert.equal(m.warum, `${g.name} wartet vergeblich auf ein Häppchen`); assert.equal(z.sterne, 9); assert.equal(g.will, null);
  // Nie wollen mehr Gäste gleichzeitig etwas, als die Köche schaffen
  for (const n of [1, 4]) { const x = fest(n, 11); let max = 0; laufe(x.k, 60, () => { max = Math.max(max, Object.values(x.z.gaeste).filter((q) => q.will).length); return false; }); assert.ok(max >= 2 && max <= x.F.hungrig[n], `${n} Köche: ${max} Hungrige`); }
});

test('Tanzpaare wirbeln herum, wer ihnen in den Weg läuft: zwei Häppchen fliegen, während der Rede stehen sie still', () => {
  const { k, z, s, F, e, wer } = fest(); const h = belege(k); laufe(k, 1); const braut = wer('braut'), mann = wer('braeutigam'), mitte = () => [(braut.x + mann.x) / 2, (braut.z + mann.z) / 2];
  assert.equal(braut.zustand, 'tanzt'); const [x0, z0, x1, z1] = PLAN.FEST.tanz; let aussen = 0; laufe(k, 40, () => { const [x, zz] = mitte(); if (x < x0 || x > x1 || zz < z0 || zz > z1) aussen++; return false; }); assert.equal(aussen, 0, 'das Brautpaar bleibt auf dem Parkett');
  let [x, zz] = mitte(); Object.assign(s, { raum: 's', x: x + 0.2, z: zz }); laufe(k, 0.1); assert.equal(e('wirbel').length, 1); assert.equal(e('wirbel')[0].los, F.wirbel.weg); assert.equal(h.teile.length, 6 - F.wirbel.weg); assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'happen').length, F.wirbel.weg); assert.equal(z.fest.boden, F.wirbel.weg);
  [x, zz] = mitte(); Object.assign(s, { x: x + 0.2, z: zz }); laufe(k, 0.5); assert.equal(e('wirbel').length, 1, 'nicht gleich noch einmal'); assert.equal(z.sterne, 10, 'der Wirbel selbst kostet keinen Stern');
  // Was am Boden liegt, kommt zurück aufs Tablett: dreckig. Den Gästen ist das gleich, der Brautmutter nicht
  const b = Object.values(z.boden).find((q) => q.ding.art === 'happen'); Object.assign(s, { x: b.x + 0.3, z: b.z }); tu(k, 'b:' + b.id, 'aufheben'); assert.equal(h.teile.length, 7 - F.wirbel.weg); assert.equal(h.teile.at(-1).d, 1);
  z.t = F.akt[0]; laufe(k, 3); assert.equal(z.fest.akt, 2); [x, zz] = mitte(); Object.assign(s, { x, z: zz }); laufe(k, 6); assert.equal(e('wirbel').length, 1, 'während der Rede tanzt niemand');
});

test('Die Brautmutter findet, was am Boden liegt (ein halber Stern), ausser es steht jemand drauf', () => {
  const { k, z, s, F, e, wer, steher } = fest(); for (const g of steher()) g.ab = 1e9; const mutter = wer('mutter'); mutter.ab = 1e9; Object.assign(s, { raum: 'k', x: 0, z: 1 });
  const legen = (dx) => k.aufBoden('s', mutter.x + dx, mutter.z, { art: 'happen', s: 0, t: 0 }), da = () => Object.values(z.boden).filter((b) => b.ding.art === 'happen').length;
  legen(F.rosmarie.sieht + 1.2); mutter.halt = 5; laufe(k, 1); assert.equal(da(), 1, 'zu weit weg'); assert.equal(e('stern').length, 0);
  for (const b of Object.values(z.boden)) delete z.boden[b.id]; legen(0.6); const b = Object.values(z.boden)[0]; Object.assign(s, { raum: 's', x: b.x + 0.2, z: b.z }); mutter.halt = 5; laufe(k, 2); assert.equal(da(), 1, 'der Koch steht davor'); assert.equal(e('stern').length, 0); assert.ok(e('meldung').some((m) => m.text.startsWith('Gut gedeckt')));
  Object.assign(s, { raum: 'k', x: 0, z: 1 }); mutter.halt = 5; laufe(k, 0.5); assert.equal(da(), 0); assert.equal(e('stern').length, 1); assert.equal(e('stern')[0].n, -1); assert.equal(e('stern')[0].warum, 'Die Brautmutter findet ein Häppchen am Boden');
  // Sie sucht sich das schönste Häppchen aus und merkt, wenn eines am Boden lag
  const x = fest(), h = belege(x.k, (i) => (i === 3 ? 0 : 0.03)), m = x.wer('mutter'); for (const g of x.steher()) g.ab = 1e9; Object.assign(m, { will: 'happen', geduld: 40, geduldMax: 40, halt: 9 }); Object.assign(x.s, { raum: 's', x: m.x + 0.6, z: m.z }); laufe(x.k, 1); assert.ok(!h.teile.some((p) => p.i === 3), 'sie nimmt das schöne'); assert.equal(x.z.sterne, 10);
  h.teile.splice(0, 9, { i: 0, s: 1, gut: false, d: 1 }); Object.assign(m, { will: 'happen', halt: 9 }); laufe(x.k, 1); assert.equal(x.e('stern').at(-1).warum, 'Die Brautmutter weiss, wo das Häppchen lag'); assert.equal(x.z.sterne, 9);
});

test('Noldi stibitzt vom Tablett, wenn man an ihm vorbeigeht: zwei Häppchen, dann hat er eine Weile genug', () => {
  const { k, s, F, e, wer, steher } = fest(); const h = belege(k), noldi = wer('noldi'); for (const g of steher()) g.ab = 1e9; wer('mutter').ab = 1e9; noldi.ab = 0;
  Object.assign(s, { raum: 's', x: noldi.x + 0.5, z: noldi.z }); laufe(k, 0.1); assert.equal(h.teile.length, 6 - F.noldi); assert.equal(e('stibitzt')[0].n, F.noldi); Object.assign(s, { x: noldi.x + 0.5, z: noldi.z }); laufe(k, 0.3); assert.equal(h.teile.length, 6 - F.noldi, 'nicht gleich wieder'); assert.ok(noldi.ab > k.z.t + F.noldiPause - 2);
});

test('Wer rennt, verliert: Rutscht das Tablett, liegt ein Häppchen am Boden (höchstens vier in der Sekunde)', () => {
  const { k, z, s, e } = fest(); const h = belege(k); Object.assign(s, { raum: 's', x: 3.5, z: 0.5 }); for (let i = 0; i < 5; i++) sende(k, { a: 'gerutscht', w: 1 }); assert.equal(h.teile.length, 5, 'nur eines aufs Mal'); assert.equal(e('gerutscht').length, 1);
  laufe(k, 0.3); sende(k, { a: 'gerutscht', w: 1 }); assert.equal(h.teile.length, 4); assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'happen' && b.raum === 's').length, 2); assert.equal(z.sterne, 10, 'das kostet erst etwas, wenn es jemand sieht');
  s.hand = null; sende(k, { a: 'gerutscht', w: 1 }); assert.equal(e('gerutscht').length, 2, 'ohne Tablett rutscht nichts');
});

test('Zweiter Akt: Die Rede läuft, niemand will mehr Häppchen, und die Torte entsteht aus drei Stöcken und acht Rosen', () => {
  const { k, z, s, F, T, e, wer, steher } = fest(); const g = steher()[0]; Object.assign(g, { will: 'happen', geduld: 30, geduldMax: 30 });
  assert.deepEqual(knoepfe(k, 'kiste2'), [], 'zuerst der grosse Stock'); z.t = F.akt[0]; laufe(k, 0.2); assert.equal(z.fest.akt, 2); assert.equal(e('akt')[0].n, 2); assert.equal(g.will, null, 'wer noch wartete, hört jetzt zu'); assert.ok(e('meldung').some((m) => m.text.includes('90 Sekunden')));
  laufe(k, 30); assert.ok(e('sagt').filter((m) => m.g === wer('braeutigam').id).length >= 2, 'der Bräutigam redet'); assert.equal(Object.values(z.gaeste).filter((x) => x.will).length, 0);
  tu(k, 'kiste1', 'nehmen'); assert.deepEqual(s.hand, { art: 'stock', gr: 0 }); assert.deepEqual(knoepfe(k, 'kiste1'), []); mini(k, 'rolltisch');
  sende(k, { a: 'gesetzt', dx: F.versatz + 0.02, dz: 0 }); assert.equal(T.stoecke.length, 0); assert.equal(e('abgerutscht').length, 1, 'zu weit neben der Mitte: Er rutscht ab'); sende(k, { a: 'gesetzt', dx: 0.03, dz: -0.02 }); assert.equal(T.stoecke.length, 1); assert.equal(s.hand, null); assert.deepEqual([T.stoecke[0].dx, T.stoecke[0].dz], [0.03, -0.02]); zu(k);
  assert.deepEqual(knoepfe(k, 'rolltisch'), [], 'mit einem Stock fährt man nicht los'); assert.deepEqual(knoepfe(k, 'kiste1'), [], 'der grosse sitzt schon');
  for (const gr of [1, 2]) { tu(k, 'kiste' + (gr + 1), 'nehmen'); mini(k, 'rolltisch'); sende(k, { a: 'gesetzt', dx: 0, dz: 0 }); zu(k); } assert.equal(T.stoecke.length, 3); assert.equal(torteFertig(z), false); assert.deepEqual(knoepfe(k, 'rolltisch'), ['mini']);
  mini(k, 'rolltisch'); for (let i = 0; i < F.rosen + 3; i++) sende(k, { a: 'rose', st: i % 3, w: i }); zu(k); assert.equal(T.rosen.length, F.rosen, 'mehr als acht haben nicht Platz'); assert.equal(torteFertig(z), true); assert.deepEqual(knoepfe(k, 'rolltisch'), ['schieben']);
});

test('Ein Stock, der zu Boden fällt, hat eine Delle; kippt die Torte unterwegs, liegt der oberste Stock am Boden (ein halber Stern)', () => {
  const { k, z, s, T, e } = fest(); baue(k); z.t = 151; laufe(k, 0.2); tu(k, 'rolltisch', 'schieben'); assert.equal(T.wo, 'hand'); assert.deepEqual(s.hand, { art: 'rolltisch' }); assert.equal(T.rosen.filter((r) => r.st === 2).length, 2);
  sende(k, { a: 'gekippt', w: 0 }); assert.equal(T.stoecke.length, 2); assert.equal(T.gefallen, 1); assert.equal(T.rosen.filter((r) => r.st === 2).length, 0, 'seine Rosen sind mit ihm gefallen'); assert.equal(z.sterne, 9); assert.equal(e('stern')[0].warum, 'Ein Tortenstock liegt am Boden');
  const b = Object.values(z.boden).find((x) => x.ding.art === 'stock'); assert.equal(b.ding.hin, true); sende(k, { a: 'gekippt', w: 0 }); assert.equal(T.stoecke.length, 2, 'nicht zwei in derselben Sekunde');
  // Der Rolltisch bleibt stehen, wo man ihn loslässt; geworfen wird er nicht
  k.befehl('p0', { t: 'wurf', k: 1 }); assert.equal(s.hand, null); assert.equal(T.wo, 'boden'); const r = Object.values(z.boden).find((x) => x.ding.art === 'rolltisch'); assert.ok(r); Object.assign(s, { x: r.x, z: r.z + 0.7 }); tu(k, 'b:' + r.id, 'aufheben'); assert.equal(T.wo, 'hand');
  // Verschwindet der Koch mitsamt dem Rolltisch (Verbindung weg), steht die Torte wieder in der Küche
  s.hand = null; laufe(k, 0.1); assert.equal(T.wo, 'k'); assert.deepEqual(knoepfe(k, 'rolltisch'), [], 'mit zwei Stöcken geht es während der Rede nicht wieder los'); T.wo = 'hand'; s.hand = { art: 'rolltisch' };
  // Zurück in die Küche, den zerdrückten Stock weg, einen neuen holen
  tu(k, 'rolltisch', 'abstellen'); assert.equal(T.wo, 'k'); tu(k, 'kiste3', 'nehmen'); assert.equal(s.hand.gr, 2); k.befehl('p0', { t: 'wurf', k: 0 }); laufe(k, 2); const st = Object.values(z.boden).find((x) => x.ding.art === 'stock' && !x.ding.hin); if (st) assert.equal(st.ding.d, 1, 'fallen gelassen: eine Delle');
});

test('Dritter Akt: Lässt die Torte auf sich warten, hält der Bräutigam die Gäste hin, und alle 20 Sekunden geht ein halber Stern', () => {
  const { k, z, F, e } = fest(); z.t = F.akt[1] - 31; laufe(k, 2); assert.equal(z.fest.akt, 2); assert.ok(e('meldung').some((m) => m.text.startsWith('Noch 30 Sekunden'))); z.t = F.akt[1]; laufe(k, 1); assert.equal(z.fest.akt, 3); assert.equal(e('stern').length, 0, 'pünktlich zum Einzug kostet noch nichts');
  laufe(k, F.spaet * F.spaetMal + 30); const l = e('stern').filter((m) => m.warum === 'Die Torte lässt auf sich warten'); assert.equal(l.length, F.spaetMal, 'höchstens viermal'); assert.equal(z.sterne, 10 - F.spaetMal); assert.equal(z.fest.spaet, F.spaetMal);
  // Steht sie früher, beginnt der Einzug sofort
  const x = fest(); einzug(x.k); assert.equal(x.z.fest.akt, 3); assert.equal(x.T.wo, 'platz'); assert.equal(x.e('torteDa').length, 1); assert.ok(x.z.fest.stand > 0); assert.equal(x.e('stern').length, 0);
});

test('Noldi nascht an der Torte, wenn niemand bei ihr steht; wer bei ihr bleibt, hält ihn fern', () => {
  const { k, z, s, F, T, e, wer } = fest(); einzug(k); const P = PLAN.FEST.platz, noldi = wer('noldi');
  Object.assign(s, { raum: 's', x: P[0] + 1.2, z: P[1] + 0.9 }); laufe(k, 30); assert.equal(T.luecken.length, 0, 'bewacht'); assert.ok(Math.hypot(noldi.x - P[0], noldi.z - P[1]) > 1.2, 'er hält Abstand');
  Object.assign(s, { raum: 'k', x: 0, z: 1 }); let wann = null; const t0 = z.t; laufe(k, 30, () => T.luecken.length > 0); wann = z.t - t0; assert.equal(T.luecken.length, 1); assert.ok(wann >= F.nascht * F.alleinNascht && wann < F.nascht * F.alleinNascht + 8, `nach ${wann.toFixed(1)} s`); assert.equal(e('nascht').length, 1); assert.ok(e('meldung').some((m) => m.text.startsWith('Noldi hat genascht')));      // allein wartet Noldi länger
  assert.equal(z.sterne, 10, 'die Lücke allein kostet nichts: Es zählt, ob die Braut sie sieht'); assert.equal(sichtbar(z).length, 1, 'Noldi beisst auf der Seite der Braut hinein');
  laufe(k, F.naschPause + F.nascht + 12); assert.equal(T.luecken.length, F.bisse, 'ein zweites Mal'); laufe(k, 40); assert.equal(T.luecken.length, F.bisse, 'dann ist er satt');
});

test('Die Lücke verstecken: die Torte drehen oder eine Rose davorstecken. Sieht die Braut sie, kostet es einen Stern', () => {
  for (const wie of ['nichts', 'drehen', 'rose']) {
    const { k, z, s, F, T, e, wer } = fest(); einzug(k); const P = PLAN.FEST, braut = wer('braut'); Object.assign(s, { raum: 's', x: P.platz[0] + 1, z: P.platz[1] + 0.8 }); laufe(k, 8); assert.ok(Math.hypot(braut.x - P.braut[0], braut.z - P.braut[1]) < 0.3, 'die Braut steht bei der Torte');
    T.luecken.push({ w: Math.atan2(P.braut[0] - P.platz[0], P.braut[1] - P.platz[1]), zu: false }); assert.equal(sichtbar(z).length, 1); assert.deepEqual(knoepfe(k, 'tortenplatz'), ['drehen', 'rose']);
    if (wie === 'drehen') { tu(k, 'tortenplatz', 'drehen'); assert.equal(sichtbar(z).length, 1, 'eine Vierteldrehung reicht nicht ganz'); tu(k, 'tortenplatz', 'drehen'); assert.equal(sichtbar(z).length, 0); assert.equal(T.luecken[0].zu, false); }
    if (wie === 'rose') { tu(k, 'tortenplatz', 'rose'); assert.equal(sichtbar(z).length, 0); assert.equal(T.luecken[0].zu, true); assert.equal(T.reserve, F.reserve - 1); assert.deepEqual(knoepfe(k, 'tortenplatz'), [], 'nichts mehr zu verstecken'); }
    tu(k, 'messer', 'nehmen'); assert.deepEqual(knoepfe(k, 'tortenplatz').at(wie === 'nichts' ? -1 : 0), 'mini'); mini(k, 'tortenplatz'); assert.equal(T.urteil, null); laufe(k, 0.1);
    if (wie === 'nichts') { assert.equal(T.urteil, 'luecke'); assert.equal(z.sterne, 8); assert.equal(e('stern')[0].warum, 'Die Braut sieht die Lücke in der Torte'); assert.equal(e('entsetzt').length, 1); assert.equal(festZeile(k), F.zeilen.luecke); }
    else { assert.equal(T.urteil, 'gut'); assert.equal(e('stern').filter((m) => m.n < 0).length, 0); assert.ok(e('meldung').some((m) => m.text.startsWith('Die Braut merkt nichts'))); assert.equal(festZeile(k), F.zeilen.vertuscht); }
    T.luecken.push({ w: 0, zu: false }); laufe(k, 1); assert.equal(e('stern').length, wie === 'nichts' ? 1 : 0, 'geurteilt wird nur einmal');
  }
});

test('Eine kahle oder zu kleine Torte gibt keinen Stern dazu, eine makellose einen halben', () => {
  const gut = fest(); gut.z.sterne = 8; einzug(gut.k); schneide(gut.k); assert.equal(gut.T.urteil, 'gut'); assert.equal(gut.z.sterne, 9); assert.equal(gut.e('stern')[0].warum, 'Die Torte ist makellos');
  const kahl = fest(); kahl.z.sterne = 8; baue(kahl.k, 2); kahl.z.t = 241; laufe(kahl.k, 0.2); assert.deepEqual(knoepfe(kahl.k, 'rolltisch'), ['mini', 'schieben'], 'im dritten Akt darf sie auch unfertig los'); tu(kahl.k, 'rolltisch', 'schieben'); assert.ok(kahl.e('meldung').some((m) => m.text.startsWith('Die Torte ist nicht fertig'))); tu(kahl.k, 'tortenplatz', 'abstellen'); laufe(kahl.k, 0.2); schneide(kahl.k); assert.equal(kahl.T.urteil, 'gut'); assert.equal(kahl.z.sterne, 8);
});

test('Anschneiden: so viele Schnitte wie Gäste; gleich grosse Stücke geben Trinkgeld, zu nahe Schnitte rutschen ab', () => {
  const { k, z, s, F, T, e } = fest(); einzug(k); assert.deepEqual(knoepfe(k, 'tortenplatz'), [], 'ohne Messer geht nichts'); tu(k, 'messer', 'nehmen'); mini(k, 'tortenplatz'); sende(k, { a: 'schnitt', w: 0 }); assert.equal(T.schnitte.length, 0, 'zuerst schaut die Braut hin'); laufe(k, 0.1); assert.equal(T.urteil, 'gut');
  sende(k, { a: 'schnitt', w: 0 }); sende(k, { a: 'schnitt', w: F.schnittMin - 0.03 }); assert.equal(T.schnitte.length, 1); assert.equal(e('abgerutscht').length, 1);
  const mass = TAU / T.n; for (let i = 1; i < T.n; i++) sende(k, { a: 'schnitt', w: i * mass + (i === 1 ? mass * 0.5 : 0) }); assert.equal(T.geschnitten, true); assert.equal(T.rest.length, T.n); assert.ok(Math.abs(T.rest.reduce((a, p) => a + p.a, 0) - T.n) < 0.02, 'zusammen eine ganze Torte');
  assert.deepEqual(T.rest.map((p) => Math.round(p.a * 100) / 100).slice(0, 3), [1.5, 0.5, 1]); assert.equal(T.krumm, 2); assert.equal(s.hand, null, 'das Messer bleibt bei der Torte'); assert.equal(e('angeschnitten')[0].krumm, 2); assert.equal(Object.values(z.gaeste).filter((g) => g.will === 'torte').length, T.n); assert.ok(Object.values(z.gaeste).every((g) => !g.will || g.geduldMax === F.geduldTorte));
  zu(k); tu(k, 'tortenplatz', 'nehmen'); assert.ok(tortig(s.hand)); assert.equal(s.hand.teile.length, F.aufsTablett); assert.equal(T.rest.length, T.n - F.aufsTablett); assert.deepEqual(knoepfe(k, 'tortenplatz'), [], 'mehr als vier haben nicht Platz');
});

test('Verteilen: Das erste Stück gehört der Braut (ein halber Stern); haben alle Torte, will die Brautmutter die Rechnung, und danach ist das Fest aus', () => {
  const { k, z, s, F, T, e, wer } = fest(); z.sterne = 8; einzug(k); laufe(k, 6); schneide(k); zu(k); assert.equal(z.sterne, 9); const braut = wer('braut'); let geld = z.geld;
  const reiche = (g) => { if (!tortig(s.hand) || !s.hand.teile.length) tu(k, 'tortenplatz', 'nehmen'); laufe(k, 4, () => { Object.assign(s, { raum: 's', ...neben(g), g: 0 }); return !g.will; }); assert.equal(g.will, null, g.name); assert.equal(g.hat, true); };
  reiche(braut); assert.equal(T.erstes, true); assert.equal(z.sterne, 10); assert.equal(e('stern').at(-1).warum, 'Das erste Stück für die Braut'); assert.equal(z.geld - geld, F.stueck + F.stueckSchoen);
  for (const g of Object.values(z.gaeste).filter((x) => x.will === 'torte')) reiche(g); assert.equal(Object.values(z.gaeste).filter((g) => g.hat).length, T.n); assert.equal(T.rest.length, 0); laufe(k, 0.2); assert.equal(z.fest.akt, 4); assert.equal(z.fest.aus, 0); assert.equal(e('prost').length, 1);
  geld = z.geld; laufe(k, 60); assert.equal(z.phase, 'ende'); assert.equal(z.geld - geld, F.pauschale, 'wer nichts dazuschreibt, bekommt, was abgemacht war'); assert.equal(z.ende.zu, false); assert.equal(z.ende.fest.alle, true); assert.equal(z.ende.fest.krumm, 0); assert.equal(z.ende.zeile, F.zeilen.gut); assert.equal(z.ende.sterne, 10); assert.equal(z.ende.bedient, T.n);
  assert.ok(z.t < 230, 'wer schnell ist, ist früher fertig');
});

test('Tortenstücke am Boden kommen zurück aufs Tablett (sieht ja keiner): Den Gästen ist das gleich, der Brautmutter nicht', () => {
  const { k, z, s, F, e, wer } = fest(); einzug(k); schneide(k); zu(k); tu(k, 'tortenplatz', 'nehmen'); Object.assign(s, { raum: 's', x: 3.5, z: 0.5 }); const reiche = (g) => laufe(k, 4, () => { Object.assign(s, { raum: 's', ...neben(g), g: 0 }); return !g.will; });
  sende(k, { a: 'gerutscht', w: 1 }); assert.equal(s.hand.teile.length, F.aufsTablett - 1); const b = Object.values(z.boden).find((x) => x.ding.art === 'happen'); assert.equal(b.ding.t, 1); assert.ok(b.ding.a > 0.9, 'es bleibt so gross, wie es geschnitten wurde');
  Object.assign(s, { x: b.x + 0.3, z: b.z }); assert.deepEqual(knoepfe(k, 'b:' + b.id), ['aufheben']); tu(k, 'b:' + b.id, 'aufheben'); assert.equal(s.hand.teile.length, F.aufsTablett); assert.equal(s.hand.teile.at(-1).d, 1); assert.deepEqual(knoepfe(k, 'tortenplatz'), [], 'voll');
  const dreckig = () => { s.hand = { art: 'gold', teile: [{ i: 0, t: true, a: 1, d: 1 }] }; }, mutter = wer('mutter'), gast = Object.values(z.gaeste).filter((g) => g.will === 'torte' && g.rolle === 'gast').sort((a, b) => b.x - a.x)[0], vorher = k.zahlen.vertuscht;      // ein Gast weit weg vom Weg der Brautmutter: Wer näher am Tablett steht, greift zuerst zu
  dreckig(); reiche(gast); assert.equal(gast.hat, true); assert.equal(z.sterne, 10); assert.equal(k.zahlen.vertuscht, vorher + 1); assert.ok(F.sagt.stueckDreckig.includes(e('sagt').filter((m) => m.g === gast.id).at(-1).text));
  dreckig(); reiche(mutter); assert.equal(mutter.hat, true); assert.equal(z.sterne, 9); assert.equal(e('stern').at(-1).warum, `${mutter.name} sieht, dass das Tortenstück am Boden lag`);
  // Mit leeren Händen: Das Stück liegt auf seinem Tellerchen, man hebt es samt Tablett wieder auf. Ein Häppchen dagegen steckt man ein
  s.hand = null; k.aufBoden('s', 3.5, 0.5, { art: 'happen', s: null, t: 1, a: 0.8 }); k.aufBoden('s', 3.5, 1.2, { art: 'happen', s: 1, t: 0 }); const [stueck, hap] = Object.values(z.boden).slice(-2); Object.assign(s, { x: 3.8, z: 0.8 });
  tu(k, 'b:' + hap.id, 'aufheben'); assert.equal(s.hand, null); tu(k, 'b:' + stueck.id, 'aufheben'); assert.deepEqual(s.hand, { art: 'gold', teile: [{ i: 0, t: true, a: 0.8, d: 1 }] });
  const x = fest(); baue(x.k); assert.equal(torteFertig(x.z), true); assert.deepEqual(knoepfe(x.k, 'rolltisch'), [], 'vor der Rede bleibt die Torte in der Küche');
});

test('Wer bis zum Schluss keine Torte hat, geht leer aus: Das kostet Sterne, und nach sieben Minuten ist das Fest in jedem Fall aus', () => {
  const { k, z, F, e } = fest(); for (const g of Object.values(z.gaeste)) g.ab = 1e9; laufe(k, 430); assert.equal(z.phase, 'ende'); assert.ok(Math.abs(z.t - 420) < 0.2, `aus nach ${z.t.toFixed(0)} s`);
  assert.equal(z.ende.zu, false, 'geschlossen wird deswegen nicht'); assert.equal(z.ende.fest.alle, false); assert.equal(z.ende.fest.spaet, F.spaetMal); assert.ok(e('stern').some((m) => /ohne Torte heim$/.test(m.warum))); assert.ok(z.ende.fest.ohne >= 8); assert.equal(z.ende.zeile, F.zeilen.ohne(z.ende.fest.ohne)); assert.equal(z.sterne, 10 - F.spaetMal - 3);
  // Zu kleine Stücke und solche, die am Boden landen: Wer wartet und nichts bekommt, zählt als «ohne»
  const x = fest(); einzug(x.k); schneide(x.k); zu(x.k); x.T.rest.length = 3; tu(x.k, 'tortenplatz', 'nehmen'); x.s.hand.teile.length = 0; laufe(x.k, 0.2); assert.equal(x.z.fest.ohne, x.T.n); assert.ok(x.e('stern').some((m) => m.warum.startsWith('Die Torte reicht nicht'))); laufe(x.k, x.F.ende + 1); assert.equal(x.z.phase, 'ende'); assert.equal(x.z.ende.fest.alle, false);
});

test('Der goldene Pfeil führt durch alle drei Akte', () => {
  const { k, z, s, F } = fest(), tipp = () => { const h = hinweis(z, s); return h ? h.ziel + ':' + h.a : null; };
  Object.assign(s, { raum: 'k', x: 0, z: 1 }); laufe(k, 2); assert.equal(tipp(), 'beleg1:mini'); const h = belege(k); for (const g of Object.values(z.gaeste)) g.ab = 1e9; const g = Object.values(z.gaeste).find((x) => x.zustand === 'apero'); Object.assign(g, { will: 'happen', geduld: 40, geduldMax: 40 }); assert.equal(tipp(), 'g:' + g.id + ':anbieten');
  h.teile.length = 0; g.will = null; assert.equal(tipp(), 'blech:fuellen'); z.t = F.akt[0]; laufe(k, 0.2); assert.equal(tipp(), 'blech:zurueck'); s.hand = null; assert.equal(tipp(), 'kiste1:nehmen'); tu(k, 'kiste1', 'nehmen'); assert.equal(tipp(), 'rolltisch:mini');
  s.hand = null; baue(k); assert.equal(tipp(), 'rolltisch:schieben'); tu(k, 'rolltisch', 'schieben'); assert.equal(tipp(), 'tortenplatz:abstellen'); tu(k, 'tortenplatz', 'abstellen'); laufe(k, 0.2); assert.equal(tipp(), 'messer:nehmen'); tu(k, 'messer', 'nehmen'); assert.equal(tipp(), 'tortenplatz:mini');
  z.torte.luecken.push({ w: Math.atan2(PLAN.FEST.braut[0] - PLAN.FEST.platz[0], PLAN.FEST.braut[1] - PLAN.FEST.platz[1]), zu: false }); assert.equal(tipp(), 'tortenplatz:rose', 'zuerst die Lücke verstecken'); z.torte.reserve = 0; assert.equal(tipp(), 'tortenplatz:drehen');
});

for (const n of [1, 2, 3, 4]) for (const samen of [101, 1078, 2055]) test(`Hochzeit: ${n} Blechkoch/-köche, Samen ${samen}`, () => {
  const { k, hang, ende } = spiele(n, 1, samen, Roboter, { stufe: STUFE }); assert.equal(k.z.ort, 'hochzeit'); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false);
  assert.ok(k.z.t < 419, `fertig nach ${k.z.t.toFixed(0)} s`); assert.equal(ende.fest.alle, true, 'alle haben Torte'); assert.ok(ende.fest.happen >= 6, `${ende.fest.happen} Häppchen`); assert.ok(ende.sterne >= 6, `${ende.sterne / 2} Sterne`); assert.ok(ende.geld >= 200, `${ende.geld} Franken`); assert.ok(ende.zeile.length > 20);
});
test('Hochzeit: Auch Anfänger bringen das Fest zu Ende', () => {
  for (const [n, samen, stur] of [[1, 11, false], [2, 12, false], [1, 13, true], [3, 14, false], [4, 15, false]]) { const { k, hang, ende } = spiele(n, 1, samen, Anfaenger, { stufe: STUFE, stur }); assert.equal(k.z.ort, 'hochzeit'); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false, `${n} Anfänger: Das Fest geht zu Ende`); assert.ok(ende.fest.happen >= 4 && ende.sterne >= 4, `${n} Anfänger: ${ende.fest.happen} Häppchen, ${ende.sterne / 2} Sterne`); assert.equal(k.z.torte.geschnitten, true, 'die Torte wird angeschnitten'); }
});
test('Nach der Hochzeit geht die Laufbahn weiter, und das Finale ist unberührt', () => {
  const { k } = fest(); assert.equal(k.z.stufe, STUFE); const x = new Kueche({ r: zufall(3), senden() {} }); x.beitreten('a', 'Koch', 0); x.los(); assert.equal(x.z.ort, 'cuisine'); assert.equal(x.z.fest, undefined); assert.equal(x.z.torte, undefined); assert.ok(aktionen(x.z, x.z.sp.a, 'brett1') !== null);
});
