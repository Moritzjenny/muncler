// Version 14: Wein bestellen und einschenken, Streiche unter Kollegen (einschäumen, Füsse wegwischen, Wein einflössen, Hummer ansetzen, BUH, Geworfenes trifft)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { WEIN, WEINSAGT, STREICH, STREICHE, BUH, GERICHTE, SCHAUMGAST, TITEL } from '../src/gemeinsam/daten.js';
import { aktionen, plagbar } from '../src/gemeinsam/aktionen.js';
import { aufgaben, hinweis } from '../src/gemeinsam/hinweis.js';
import { neuesStueck } from '../src/gemeinsam/form.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
function kueche(n = 2, abend = 2) {
  const aus = [], k = new Kueche({ r: zufall(7), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i); k.z.abend = abend; k.los(); k.plan.kontrolle = k.plan.hummer = k.plan.gast = 1e9; aus.length = 0;
  return { k, z: k.z, a: k.z.sp.a, b: k.z.sp.b, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const hin = (s, x, z, w = 0, raum = 'k') => Object.assign(s, { raum, x, z, w });
/** Ein Gast sitzt und hat bestellt. durst: will er Wein dazu? (sonst entscheidet der Zufall) */
function gast(k, s, durst) { k.plan.gast = 0; k.schritt(1 / 30); k.plan.gast = 1e9; const g = Object.values(k.z.gaeste).at(-1); for (let i = 0; i < 900 && g.zustand !== 'bestellen'; i++) k.schritt(1 / 30); k.bestellen(g, s); if (durst !== undefined) g.durst = durst; return g; }
const anTisch = (s, g) => { const t = STATIONEN[g.tisch]; hin(s, t.x, t.z + 0.9, Math.PI, 's'); };
const flasche = (rest = WEIN.glaeser) => ({ art: 'wein', rest });
/** Flasche in der Hand, am Tisch: einschenken und das Minispiel schliessen */
function schenke(k, s, g, voll, daneben = 0) { anTisch(s, g); k.befehl(s.id, { t: 'tun', z: g.tisch, a: 'wein' }); k.befehl(s.id, { t: 'schenken', voll, daneben }); k.befehl(s.id, { t: 'mini', an: false }); }
const steak = (i = 1) => ({ ...neuesStueck(i, 'steak', 0), p: [0, 0.03, 0] });

// ---------- Wein ----------
test('Wein: Flasche vom Weinwagen, am Tisch einschenken, der Gast urteilt erst, wenn man fertig ist', () => {
  const { k, z, a, e } = kueche(), g = gast(k, a, true), T = z.tische[g.tisch];
  hin(a, STATIONEN.wein.x - 0.6, STATIONEN.wein.z, 0, 's'); k.befehl('a', { t: 'tun', z: 'wein', a: 'nehmen' }); assert.deepEqual(a.hand, flasche());
  anTisch(a, g); assert.deepEqual(aktionen(z, a, g.tisch).map((x) => x.a), ['wein']); k.befehl('a', { t: 'tun', z: g.tisch, a: 'wein' }); assert.equal(a.mini, g.tisch); assert.equal(T.wer, 'a');
  assert.deepEqual(aktionen(z, { ...z.sp.b, hand: flasche(), raum: 's' }, g.tisch), [], 'zwei schenken nicht gleichzeitig ein');
  k.befehl('a', { t: 'schenken', voll: 0.4, daneben: 0 }); k.befehl('a', { t: 'schenken', voll: 0.7, daneben: 0 }); assert.equal(T.glas, 0.7); assert.equal(a.hand.rest, 2.3); assert.ok(!g.glas, 'noch schaut er zu'); assert.equal(e('eingeschenkt').length, 0);
  k.befehl('a', { t: 'mini', an: false }); assert.equal(a.mini, null); assert.equal(T.wer, null); assert.equal(g.glas, true); assert.equal(g.weingeld, WEIN.preis + WEIN.trinkgeld);
  assert.equal(e('eingeschenkt')[0].art, 'gut'); assert.ok(WEINSAGT.gut.includes(e('sagt').at(-1).text)); assert.equal(k.werke.a.wein, 1); assert.ok(TITEL.wein.text(1).includes('1 Glas'));
  assert.deepEqual(aktionen(z, a, g.tisch), [], 'ein Glas je Gast');
  // Der Wein steht auf der Rechnung
  Object.assign(g, { makel: [], teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] } }); k.essen(g); assert.equal(g.zahlt, GERICHTE[g.gericht].preis + Math.round(8 + (g.geduld / g.geduldMax) * 6) + WEIN.preis + WEIN.trinkgeld);
});
test('Wein: zu wenig, zu viel, daneben', () => {
  for (const [voll, daneben, art, geld] of [[0.2, 0, 'knapp', WEIN.preis / 2], [0.45, 0, 'recht', WEIN.preis], [0.95, 0, 'voll', WEIN.preis], [0.7, 0.25, 'gut', WEIN.preis], [0.6, 0.7, 'gut', WEIN.preis]]) {
    const { k, z, a, e } = kueche(), g = gast(k, a, true), T = z.tische[g.tisch], geduld = (g.geduld = 60); a.hand = flasche(); schenke(k, a, g, voll, daneben);
    const m = e('eingeschenkt')[0], fleck = daneben >= WEIN.fleck, gross = daneben >= WEIN.pfuetze; assert.equal(m.art, art, `${voll} im Glas`); assert.equal(m.fleck, fleck); assert.equal(g.weingeld, geld, `${art}: Fr. ${g.weingeld}`);
    assert.ok(WEINSAGT[fleck ? 'fleck' : art].includes(e('sagt').at(-1).text)); assert.equal(T.fleck, fleck ? daneben : 0); assert.equal(Object.values(z.pfuetzen).filter((p) => p.raum === 's' && p.art === 'wein').length, gross ? 1 : 0);
    assert.equal(e('stern').length, gross ? 1 : 0); if (gross) { assert.equal(e('stern')[0].n, -1); assert.match(e('stern')[0].warum, /^Tisch \d: Wein über den Gast gegossen$/); }
    assert.ok(Math.abs(g.geduld - (geduld + WEIN.geduld[art === 'knapp' ? 0 : art === 'gut' ? 2 : 1] - (fleck ? WEIN.malheur : 0))) < 0.5, `Geduld ${g.geduld}`); assert.equal(k.werke.a?.wein, art === 'gut' && !fleck ? 1 : undefined);
    // abräumen: frisches Tischtuch, leeres Glas
    k.gehen(g); T.dreckig = true; a.hand = null; k.befehl('a', { t: 'tun', z: g.tisch, a: 'abraeumen' }); assert.equal(T.fleck, 0); assert.equal(T.glas, 0); assert.equal(T.dreckig, false);
  }
});
test('Wein: Es kommt nicht mehr heraus, als in der Flasche war, und nichts fliesst zurück', () => {
  const { k, z, a, e } = kueche(), g = gast(k, a, true), T = z.tische[g.tisch]; a.hand = flasche(0.5); anTisch(a, g); k.befehl('a', { t: 'tun', z: g.tisch, a: 'wein' });
  k.befehl('a', { t: 'schenken', voll: 1, daneben: 3 }); assert.equal(T.glas, 0.5); assert.equal(T.neben, 0); assert.equal(a.hand.rest, 0); k.befehl('a', { t: 'schenken', voll: 0.2, daneben: 0 }); assert.equal(T.glas, 0.5);
  for (const m of [{ t: 'schenken' }, { t: 'schenken', voll: 'viel', daneben: NaN }, { t: 'schenken', voll: -5, daneben: -5 }, { t: 'schenken', voll: 1 / 0, daneben: 1 / 0 }]) assert.doesNotThrow(() => k.befehl('a', m)); assert.equal(T.glas, 0.5);
  k.befehl('a', { t: 'mini', an: false }); assert.equal(e('eingeschenkt')[0].art, 'recht'); assert.equal(aktionen(z, { ...a, raum: 's' }, 'wein')[0].text, 'Leere Flasche abstellen');
  const g2 = gast(k, a, true); anTisch(a, g2); assert.deepEqual(aktionen(z, a, g2.tisch), [], 'aus einer leeren Flasche schenkt niemand ein');
  // wer nicht am Tisch einschenkt, kann auch kein Ergebnis melden
  a.hand = flasche(); k.befehl('a', { t: 'schenken', voll: 0.7, daneben: 0 }); assert.equal(z.tische[g2.tisch].glas, 0); assert.equal(a.hand.rest, WEIN.glaeser);
});
test('Wein: Wer zuschaut, wird nicht ungeduldig (aber nicht ewig), und der bestellte Wein darf auch noch zum Essen kommen', () => {
  const { k, z, a, e } = kueche(), g = gast(k, a, true); a.hand = flasche(); anTisch(a, g); const vorher = g.geduld; k.befehl('a', { t: 'tun', z: g.tisch, a: 'wein' });
  lauf(k, 10); assert.equal(g.geduld, vorher); lauf(k, 10); assert.ok(g.geduld < vorher - 3 && g.geduld > vorher - 7, `nach ${WEIN.zuschauen} s läuft die Geduld weiter: ${vorher - g.geduld}`); k.befehl('a', { t: 'mini', an: false }); assert.ok(!g.glas, 'nichts eingeschenkt: Er hat noch kein Glas');
  Object.assign(g, { makel: [], teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] } }); k.essen(g); const ohne = g.zahlt; assert.equal(g.zustand, 'isst'); assert.deepEqual(aktionen(z, a, g.tisch).map((x) => x.a), ['wein']);
  schenke(k, a, g, 0.7); assert.equal(g.zahlt, ohne + WEIN.preis + WEIN.trinkgeld); k.fertigGegessen(g); assert.equal(e('zahlt').at(-1).n, g.zahlt); assert.ok(!WEINSAGT.durstig.includes(e('sagt').at(-1).text));
  // ein Gast, der nichts bestellt hat, bekommt beim Essen keinen mehr; und steht er auf, ist das Einschenken vorbei
  const g2 = gast(k, a, false); Object.assign(g2, { makel: [], teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] } }); anTisch(a, g2); assert.deepEqual(aktionen(z, a, g2.tisch).map((x) => x.a), ['wein'], 'solange er wartet, schon');
  k.befehl('a', { t: 'tun', z: g2.tisch, a: 'wein' }); k.essen(g2); assert.equal(a.mini, g2.tisch); k.fertigGegessen(g2); assert.equal(a.mini, null); assert.equal(z.tische[g2.tisch].wer, null);
});
test('Wein: Kommt er nie, gibt es weniger Trinkgeld und einen Spruch', () => {
  const { k, a, e } = kueche(), g = gast(k, a, true); Object.assign(g, { makel: [], teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] } }); k.essen(g); const voll = g.zahlt; k.fertigGegessen(g);
  assert.equal(e('zahlt').at(-1).n, voll - WEIN.durstig); assert.ok(WEINSAGT.durstig.includes(e('sagt').at(-1).text));
});
test('Wein: Am ersten Abend bestellt ihn niemand, später ein Teil der Gäste; der Hinweis führt zum Weinwagen und an den Tisch', () => {
  for (const [abend, von, bis] of [[1, 0, 0], [3, 6, 22]]) {
    const { k, z, a, e } = kueche(2, abend); let n = 0; for (let i = 0; i < 28; i++) { const g = gast(k, a); if (g.durst) { n++; assert.ok(WEINSAGT.bestellt.some((t) => e('sagt').at(-1).text.endsWith(t))); assert.equal(e('bestellung').at(-1).durst, true); } z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; }
    assert.ok(n >= von && n <= bis, `Abend ${abend}: ${n} von 28 wollen Wein`);
  }
  const { k, z, a } = kueche(), g = gast(k, a, true), nr = STATIONEN[g.tisch].nr, erste = () => aufgaben(z, a).find((x) => x.was === 'wein' || x.ziel === 'wein');
  assert.deepEqual(erste(), { ziel: 'wein', a: 'nehmen', text: `Wein für Tisch ${nr} holen`, was: 'wein' }); a.hand = flasche(); assert.deepEqual(aufgaben(z, a)[0], { ziel: g.tisch, a: 'wein', text: `Wein einschenken an Tisch ${nr}`, was: 'wein' });
  schenke(k, a, g, 0.7); assert.equal(erste().text, 'Wein zurückstellen'); a.hand.rest = 0; assert.equal(erste().text, 'Leere Flasche zurück zum Weinwagen');
});
test('Wein: Wer im Saal steht, holt die Flasche gleich; nie eine zweite, und mit einem Rest nur noch zurück zum Wagen', () => {
  const { k, z, a, b } = kueche(), g = gast(k, a, true), nr = STATIONEN[g.tisch].nr, holen = (s) => aufgaben(z, s).find((x) => x.ziel === 'wein' && x.a === 'nehmen'); anTisch(a, g); hin(b, 2.2, 2.3);
  assert.equal(hinweis(z, a).text, `Wein für Tisch ${nr} holen`, 'der Pfeil zeigt es auch wirklich'); assert.ok(holen(b), 'aus der Küche geht es auch, nur später'); assert.notEqual(aufgaben(z, b)[0].ziel, 'wein');
  b.hand = flasche(); assert.equal(holen(a), undefined, 'der Kollege trägt schon eine'); b.hand = null; a.hand = flasche(0.2); assert.deepEqual(aufgaben(z, a).filter((x) => x.was === 'wein' || x.ziel === 'wein').map((x) => x.text), ['Flasche fast leer: zurück zum Weinwagen']);
  a.hand = flasche(); g.zustand = 'schaut'; assert.equal(aufgaben(z, a).some((x) => x.ziel === 'wein'), false, 'er schaut nur kurz auf den Teller: Die Flasche bleibt in der Hand');
});
test('Wein: Geht der Gast mitten im Einschenken, urteilt er nicht mehr; eine leere Flasche gibt weder Pfütze noch Fleck', () => {
  const { k, z, a, b, e } = kueche(), g = gast(k, a, true); a.hand = flasche(); anTisch(a, g); k.befehl('a', { t: 'tun', z: g.tisch, a: 'wein' }); k.befehl('a', { t: 'schenken', voll: 0.7, daneben: 0 }); assert.equal(a.mini, g.tisch);
  k.gehen(g); assert.equal(a.mini, null); assert.equal(z.tische[g.tisch].wer, null); assert.equal(e('eingeschenkt').length, 0); assert.equal(k.zahlen.wein, 0); assert.ok(!g.glas);
  hin(a, 2.2, 1.0); hin(b, 2.2, 2.4); a.hand = flasche(0); b.hand = { art: 'mopp' }; k.befehl('a', { t: 'wurf', w: 0 }); lauf(k, 2); assert.equal(b.fleck, null); assert.equal(Object.keys(z.pfuetzen).length, 0); assert.equal(e('scherben').length, 1, 'klirren tut sie trotzdem');
});

// ---------- Streiche ----------
test('Streich: einschäumen, mit Pause dazwischen und nur aus der Nähe', () => {
  const { k, z, a, b, e } = kueche(); hin(a, 2.2, 1.6); hin(b, 2.2, 2.3); assert.equal(plagbar(z, a), null, 'mit leeren Händen packt man, da plagt man nicht'); a.hand = { art: 'loescher' };
  assert.deepEqual(plagbar(z, a), { wen: 'b', name: 'Koch 1', art: 'schaum', text: 'einschäumen' }); k.befehl('a', { t: 'plagen', wen: 'b' }); assert.ok(Math.abs(b.schaum - z.t - STREICH.schaum) < 0.01);
  assert.deepEqual(e('streich').map((m) => [m.art, m.wer, m.wen, m.raum]), [['schaum', 'a', 'b', 'k']]); assert.equal(k.werke.a.plagt, 1); assert.equal(k.werke.b.geplagt, 1); assert.equal(a.hand.art, 'loescher', 'den Löscher behält man');
  k.befehl('a', { t: 'plagen', wen: 'b' }); assert.equal(e('streich').length, 1, 'nicht im Dauerfeuer'); lauf(k, 1.5); hin(b, 2.2, 3.2); hin(a, 2.2, 1.2); k.befehl('a', { t: 'plagen', wen: 'b' }); assert.equal(e('streich').length, 1, 'zu weit weg'); assert.equal(plagbar(z, a), null);
  k.befehl('a', { t: 'plagen', wen: 'a' }); k.befehl('a', { t: 'plagen' }); for (const x of ['__proto__', 'constructor', 'toString', 7, null, {}]) { assert.doesNotThrow(() => k.befehl('a', { t: 'plagen', wen: x })); assert.doesNotThrow(() => k.befehl('a', { t: 'plagen', gast: x })); } assert.equal(e('streich').length, 1);
});
test('Streich: Mit langem Werkzeug reicht man weiter. Was der Knopf anbietet, nimmt die Küche auch an, und weiter weg geht es nicht', () => {
  for (const art of ['loescher', 'mopp', 'muehle', 'brenner', 'wein']) {
    const { k, z, a, b } = kueche(), weit = STREICHE[art].weit || STREICH.weit - 0.1; if (art === 'brenner') { z.dabei = ['brenner']; } hin(b, 0.3, 1.9); a.hand = art === 'wein' ? flasche() : { art };
    hin(a, 0.3, 1.9 - weit + 0.03); assert.equal(plagbar(z, a, true)?.wen, 'b', art); hin(a, 0.3, 1.9 - weit - 0.35); assert.notEqual(plagbar(z, a, true)?.wen, 'b', art + ': zu weit'); k.befehl('a', { t: 'plagen', wen: 'b' }); assert.equal(k.werke.a?.geplagt, undefined, art);
  }
});
test('Streich: Füsse wegwischen, Wein einflössen', () => {
  const { k, z, a, b, e } = kueche(); hin(a, 2.2, 1.6); hin(b, 2.2, 2.3); a.hand = { art: 'mopp' }; b.hand = { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }; assert.equal(plagbar(z, a).text, 'die Füsse wegwischen');
  k.befehl('a', { t: 'plagen', wen: 'b' }); assert.ok(b.liegt > 0); assert.equal(b.hand, null); assert.ok(Object.values(z.boden).some((x) => x.ding.art === 'scherben'), 'der Teller ist hin'); assert.equal(plagbar(z, a), null, 'wer liegt, dem wischt man nichts mehr weg');
  lauf(k, 3); assert.ok(!b.liegt); hin(b, 2.2, 2.3); assert.equal(plagbar(z, a), null, 'derselbe Streich nicht gleich nochmals: Schonfrist'); a.hand = flasche(); assert.equal(plagbar(z, a).text, 'Wein einflössen', 'ein anderer schon'); k.befehl('a', { t: 'plagen', wen: 'b' }); assert.ok(Math.abs(b.schwips - z.t - STREICH.schwips) < 0.01); assert.equal(a.hand.rest, WEIN.glaeser - 1);
  lauf(k, 1.5); a.hand.rest = 0; assert.equal(plagbar(z, a), null); const n = e('streich').length; k.befehl('a', { t: 'plagen', wen: 'b' }); assert.equal(e('streich').length, n, 'aus einer leeren Flasche kommt nichts');
  assert.deepEqual(e('streich').map((m) => m.art), ['wisch', 'schwips']);
});
test('Streich: Schonfrist. Niemand liegt dauernd am Boden oder sieht dauernd nichts, auch nicht bei zwei Plagegeistern', () => {
  const { k, z, a, b, e } = kueche(3), c = z.sp.c; hin(a, 2.2, 1.6); hin(b, 2.2, 2.3); hin(c, 2.9, 2.3); a.hand = { art: 'loescher' }; c.hand = { art: 'mopp' }; let blind = 0, liegt = 0;
  for (let i = 0; i < 30 * 30; i++) { k.befehl('a', { t: 'plagen', wen: 'b' }); k.befehl('c', { t: 'plagen', wen: 'b' }); k.schritt(1 / 30); hin(b, 2.2, 2.3); if (b.schaum > z.t) blind++; if (b.liegt > 0) liegt++; }
  assert.ok(blind < 30 * 30 * 0.6, `blind in ${blind} von 900 Takten`); assert.ok(liegt < 30 * 30 * 0.35, `liegt in ${liegt} von 900 Takten`); assert.deepEqual([e('streich').filter((m) => m.art === 'schaum').length, e('streich').filter((m) => m.art === 'wisch').length], [3, 6], 'geplagt wird trotzdem, und beide Streiche nebeneinander');
  assert.equal(plagbar(z, a)?.wen !== 'b', b.schonung.schaum > z.t, 'der Knopf weiss von der Schonfrist'); assert.equal(STREICHE.mopp.schonung, 5);
});
test('Streich: Am Ende des Abends hört alles auf, und Unsinn in einer Nachricht wirft nicht', () => {
  const { k, z, a, b } = kueche(); hin(a, 2.2, 1.6); hin(b, 2.2, 2.3); a.hand = { art: 'loescher' }; k.befehl('a', { t: 'plagen', wen: 'b' }); b.schwips = z.t + 9; a.hand = null; k.zwicken(b); assert.equal(z.hummer.an, 'b');
  const boese = { toString: null }; for (const m of [{ t: boese }, { t: 'plagen', wen: boese }, { t: 'plagen', gast: boese }, { t: 'packen', wen: boese }, { t: 'tun', z: boese, a: 'nehmen' }, { t: 'tun', z: 'brett1', a: boese }, { t: 'hitze', z: boese, s: 2 }, { t: 'mini', an: true }, { t: 'mini', an: true, z: boese }, { t: 'stand', z: boese, teile: [] }, { t: 'ruf', i: boese }]) assert.doesNotThrow(() => k.befehl('a', m), JSON.stringify(m));
  k.beenden(false); assert.deepEqual([b.schaum, b.schwips, b.zwick, z.hummer.an], [0, 0, 0, null]);
});
test('Streich: Der Hummer beisst sich fest und lässt nach ein paar Sekunden wieder los', () => {
  const { k, z, a, b, e } = kueche(), st = STATIONEN.brett1; z.gef.brett1.teile = [steak()]; hin(b, st.x, st.z + 0.8, Math.PI); k.befehl('b', { t: 'mini', an: true, z: 'brett1' }); assert.equal(b.mini, 'brett1');
  hin(a, st.x + 0.6, st.z + 1.1, -1.2); a.hand = { art: 'hummer' }; Object.assign(z.hummer, { los: false, getragen: true }); assert.equal(plagbar(z, a).text, 'den Hummer ansetzen'); k.befehl('a', { t: 'plagen', wen: 'b' });
  assert.equal(a.hand, null); assert.equal(z.hummer.an, 'b'); assert.equal(z.hummer.los, false); assert.equal(b.mini, null, 'wen es zwickt, der lässt das Messer fallen'); assert.equal(z.gef.brett1.wer, null); assert.ok(b.zwick > z.t);
  assert.deepEqual(aktionen(z, b, 'brett1'), [], 'und hat gerade andere Sorgen'); a.hand = { art: 'hummer' }; assert.equal(plagbar(z, a), null, 'es gibt nur einen Hummer');
  lauf(k, STREICH.zwick + 0.5); assert.equal(z.hummer.an, null); assert.equal(z.hummer.los, true); assert.equal(z.hummer.raum, 'k'); assert.ok(Math.hypot(z.hummer.x - b.x, z.hummer.z - b.z) < 1.6, 'er läuft dort wieder los'); assert.equal(e('zwickAus').length, 1); assert.ok(aktionen(z, b, 'brett1').length > 0);
});
test('Streich: Ein eingeschäumter Gast sieht in der Küche eine Weile nichts, kostet aber einen halben Stern', () => {
  for (const schaum of [false, true]) {
    const { k, z, a, e } = kueche(), g = gast(k, a, false); z.tische[g.tisch].gast = null; k.inKueche(g); Object.assign(g, { x: 2.3, z: 1.2, w: 0, warten: 60, gesehen: {}, weg: [[2.3, 1.2, 1]] }); k.aufBoden('k', 2.3, 2.5, { art: 'stuecke', teile: [steak()] });
    hin(a, 3.1, 1.3); a.hand = { art: 'loescher' }; if (schaum) { assert.deepEqual(plagbar(z, a), { gast: g.id, name: g.name, art: 'schaum', text: 'einschäumen' }); k.befehl('a', { t: 'plagen', gast: g.id }); assert.ok(SCHAUMGAST.includes(e('sagt').at(-1).text)); assert.notEqual(plagbar(z, a)?.gast, g.id, 'nicht zweimal hintereinander'); }
    lauf(k, STREICH.blind - 1); assert.equal(e('entdeckt').length, schaum ? 0 : 1, schaum ? 'blind' : 'ohne Schaum sieht er es sofort'); assert.deepEqual(e('stern').map((m) => m.warum).filter((w) => w === 'Gast eingeschäumt').length, schaum ? 1 : 0);
    lauf(k, 3); assert.equal(e('entdeckt').length, 1, 'danach sieht er wieder'); a.hand = { art: 'mopp' }; assert.equal(plagbar(z, a)?.gast, undefined, 'Gästen wischt man nicht die Füsse weg');
  }
});
test('Streich: BUH! Wer daneben steht, lässt etwas fallen; wer weit weg ist oder gerade erst erschrocken ist, nicht', () => {
  const { k, z, a, b, e } = kueche(3), c = z.sp.c; hin(a, 2.2, 1.6); hin(b, 2.2, 2.6); hin(c, -3, 2.6); b.hand = { art: 'stuecke', teile: [steak(1), steak(2)] }; c.hand = { art: 'stuecke', teile: [steak(3)] };
  k.befehl('a', { t: 'ruf', i: BUH }); assert.equal(b.hand.teile.length, 1); assert.equal(c.hand.teile.length, 1); const boden = Object.values(z.boden); assert.equal(boden.length, 1); assert.equal(boden[0].ding.teile[0].d, 1, 'vom Boden ist es schmutzig');
  assert.deepEqual(e('streich').map((m) => [m.art, m.wer, m.wen, m.hops]), [['schreck', 'a', 'b', true]]); lauf(k, 3.5); k.befehl('a', { t: 'ruf', i: BUH }); assert.equal(b.hand.teile.length, 1, 'so schnell erschrickt er nicht noch einmal'); assert.equal(e('ruf').length, 2, 'rufen darf man trotzdem');
  lauf(k, STREICH.ruhe); k.befehl('a', { t: 'ruf', i: BUH }); assert.equal(b.hand, null, 'das letzte Stück: Hand leer'); k.befehl('a', { t: 'ruf', i: 0 }); k.befehl('a', { t: 'ruf', i: 'length' }); assert.equal(e('streich').length, 2);
});
test('Streich: Geworfenes trifft, wer keine Hand frei hat. Essen gibt einen Fleck, ein Teller haut um; freie Hände fangen', () => {
  const wirf = (ding, traegt) => { const x = kueche(); hin(x.a, 2.2, 1.0); hin(x.b, 2.2, 2.4); x.a.hand = ding; x.b.hand = traegt; x.k.befehl('a', { t: 'wurf', w: 0 }); lauf(x.k, 2); return x; };
  let x = wirf({ art: 'stuecke', teile: [steak()] }, { art: 'loescher' }); assert.equal(x.b.fleck?.art, 'steak'); assert.ok(Math.abs(x.b.fleck.bis - x.z.t - STREICH.fleck + 2) < 0.6); assert.ok(!x.b.liegt); assert.equal(x.b.hand.art, 'loescher'); assert.equal(Object.values(x.z.boden)[0].ding.teile[0].z, 'steak');
  assert.deepEqual(x.e('streich').map((m) => [m.art, m.wer, m.wen, m.ding, m.zutat]), [['klatsch', 'a', 'b', 'stuecke', 'steak']]); assert.equal(x.k.werke.a.plagt, 1); assert.equal(x.k.werke.b.geplagt, 1);
  x = wirf({ art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }, { art: 'mopp' }); assert.equal(x.e('umgehauen').length, 1); assert.equal(x.b.hand, null, 'umgehauen'); assert.ok(Object.values(x.z.boden).some((o) => o.ding.art === 'scherben'));
  x = wirf(flasche(), { art: 'mopp' }); assert.equal(x.b.fleck?.art, 'wein'); assert.ok(Object.values(x.z.pfuetzen).some((p) => p.art === 'wein'));
  x = wirf({ art: 'hummer' }, { art: 'mopp' }); assert.equal(x.e('streich')[0].ding, 'hummer'); assert.equal(x.e('zwickAus').length, 0, 'er hängt noch'); lauf(x.k, 3); assert.equal(x.e('zwickAus').length, 1); assert.equal(x.z.hummer.los, true);
  x = wirf({ art: 'stuecke', teile: [steak()] }, null); assert.equal(x.b.hand?.art, 'stuecke', 'gefangen'); assert.equal(x.b.fleck, null); assert.equal(x.e('streich').length, 0);
});
