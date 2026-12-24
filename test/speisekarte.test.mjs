// «Bestellt / Bekommen»: Der Gast hält das Bild von der Speisekarte neben seinen Teller, vergleicht, und dann erst fragt er. Wer zu lange wartet, isst die Karte (src/gemeinsam/speisekarte.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { Kueche } from '../src/gemeinsam/kueche.js';
import * as D from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, regeln, datenVon, gerichteVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { amOrt, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { hatKarte, spruchliste, einsetzen, kartenZeile, knabbert } from '../src/gemeinsam/speisekarte.js';
import { Stand } from '../src/spiel/netz.js';
import { gerichtFoto } from '../src/spiel/gerichtefoto.js';
import { teller, scheiben } from './hilfe/teller.mjs';

const S = D.SPEISEKARTE, zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30, nah = (a, b, e = 0.05) => Math.abs(a - b) < e;
function kueche({ ort = 'ausfahrt', abend = 2, n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push({ an, ...m }) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.einstellen({ ort, abend, stufe: 0 }); k.los(); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagt: () => aus.filter((m) => m.e === 'sagt').at(-1), frage: () => aus.filter((m) => m.t === 'frage').at(-1) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
function hin(x, id, s = x.s) { const q = STATIONEN[id]; for (let w = 0; w < 6.3; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p, w: Math.atan2(q.x - p.x, q.z - p.z) }); } assert.fail('kein Platz vor ' + id); }
/** Ein Gast, der aufs Essen wartet. Der erste Koch nimmt die Bestellung auf */
function gast(x, figur = 'x') { const { k, z } = x; let g; laufe(k, 90, () => { const b = Object.values(z.gaeste).find((o) => o.zustand === 'bestellen' && o.tisch); if (b) { hin(x, b.tisch); k.befehl('p0', { t: 'tun', z: b.tisch, a: 'bestellung' }); } return (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil)); }); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; Object.assign(g, { figur, durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
const schwarz = (g) => teller(g.gericht, { braun: 2.2 });
function serviert(x, g, t) { x.s.hand = t; x.k.servieren(g, x.s); return x.k.fragen.p0; }

test('Stimmt etwas nicht, hält er zuerst das Bild neben den Teller: Die Frage ist gestellt, gezeigt wird sie erst nachher', () => {
  const x = kueche(), { k, z } = x, g = gast(x), t = z.t, f = serviert(x, g, schwarz(g)); assert.ok(f, 'er fragt'); assert.ok(g.vergleich); const V = g.vergleich; assert.ok(nah(V.ab, t, 0.01)); assert.ok(V.dauer > 1.7 && V.dauer < 3.2, `${V.dauer} s`); assert.ok(V.n >= S.mal[0] && V.n <= S.mal[1]);
  assert.equal(x.frage().verzoegert, V.dauer); assert.equal(x.sagt().verzoegert, V.dauer); assert.equal(x.frage().zeit, 10, 'zum Antworten bleibt gleich viel Zeit'); laufe(k, V.dauer + 9.5); assert.ok(k.fragen.p0, 'er wartet noch auf die Antwort'); laufe(k, 3); assert.ok(!k.fragen.p0); assert.ok(!g.vergleich); amOrt(FINALE);
});
test('Je schlimmer der Teller, desto länger schaut er hin und her', () => {
  const x = kueche(), g = gast(x); serviert(x, g, schwarz(g)); const eins = g.vergleich.n; const y = kueche(), h = gast(y); serviert(y, h, { ...teller('schnipo'), teile: [], sauce: [] }); assert.ok(h.makel.zumutung); assert.equal(h.vergleich.n, S.mal[1]); assert.ok(eins < S.mal[1] || g.makel.filter((m) => m.sichtbar).length > 2);
  assert.ok(y.e('entsetzt')[0].verzoegert > 0, 'auch der Schreck kommt erst, wenn er fertig verglichen hat'); amOrt(FINALE);
});
test('Mit der Antwort nimmt er die Karte herunter', () => {
  const x = kueche(), { k } = x, g = gast(x), f = serviert(x, g, schwarz(g)); laufe(k, g.vergleich.dauer + 1); k.befehl('p0', { t: 'name', i: f.richtig }); assert.ok(!g.vergleich); assert.ok(!k.fragen.p0); assert.equal(x.e('ueberzeugt').length, 1); assert.ok(!x.sagt().verzoegert); amOrt(FINALE);
});
test('Ist alles gut, genügt ihm ein Blick: Er sagt es, er fragt nichts, und erst danach geht es ums Geld', () => {
  const x = kueche(), { k, z } = x, g = gast(x), ab = z.t; g.wunsch = null; serviert(x, g, teller(g.gericht)); assert.ok(!k.fragen.p0, 'keine Frage: ' + g.makel.filter((m) => m.sichtbar).map((m) => m.art)); const V = g.vergleich; assert.equal(V.gut, 1); assert.equal(V.n, 1, 'ein zweites Mal schaut nur, wer etwas gemerkt hat'); assert.ok(V.dauer < 1.5);
  assert.ok(S.genau.sagt.includes(x.sagt().text)); assert.equal(x.sagt().verzoegert, V.dauer); assert.ok(g.feil?.frage, 'der Zettel mit dem Preis wartet so lange'); laufe(k, V.dauer + S.genau.strahlt - 0.2); assert.ok(g.feil.frage && g.vergleich); laufe(k, 0.4); assert.ok(!g.feil.frage && !g.vergleich); assert.ok(g.feil.seit >= z.t && g.feil.seit < z.t + 1, 'jetzt greift er zu'); assert.equal(g.feil.n, 0); assert.ok(z.t - ab < 3.2);
  laufe(k, 14, () => g.zustand !== 'schaut'); assert.ok(g.gezahlt > 0, 'und er kauft: ' + g.zustand); amOrt(FINALE);
});
test('Nicht alles, was er nicht bestellt hat, stört ihn: Ist der Teller flambiert, ist es sogar mehr als auf dem Bild. Und wer nichts sieht oder alles nimmt, vergleicht nicht', () => {
  const x = kueche(), g = gast(x), t = teller(g.gericht); g.wunsch = null; t.flamme = 0.9; serviert(x, g, t); if (g.vergleich) { assert.equal(g.vergleich.gut, 2); assert.ok(S.genau.mehr.includes(x.sagt().text)); }
  const y = kueche(), h = gast(y); h.wunsch = null; h.blind = y.z.t + 5; serviert(y, h, teller(h.gericht)); assert.ok(!h.vergleich); const w = kueche(), l = gast(w); l.egal = { preis: 17 }; serviert(w, l, teller(l.gericht)); assert.ok(!l.vergleich); amOrt(FINALE);
});
test('Jede zweite Frage: Eine der Antworten ist frech. Sie steht nie dort, wo die richtige steht, und zieht in der Hälfte der Fälle', () => {
  let da = 0, ja = 0; for (let samen = 1; samen <= 60; samen++) {
    const x = kueche({ samen: samen ** 3 * 97 + 5 }), { k } = x, g = gast(x); let f = serviert(x, g, schwarz(g)); if (samen === 1) assert.ok(!f.frech, 'die allererste Frage des Abends ist eine gewöhnliche'); delete k.fragen.p0; g.zustand = 'wartet'; delete g.feil; f = serviert(x, g, schwarz(g)); assert.ok(f.frech); da++;
    const l = x.frage().namen, F = S.frech[f.frech.n]; assert.equal(l.length, 3); assert.equal(l[f.frech.i], F.sagt); assert.notEqual(f.frech.i, f.richtig); k.befehl('p0', { t: 'name', i: f.frech.i }); const gut = x.e('ueberzeugt').length > 0; if (gut) ja++; assert.equal(x.e(gut ? 'ueberzeugt' : 'durchschaut').at(-1).neck, f.frech.n); assert.ok((gut ? F.ja : F.nein).includes(x.sagt().text));
  } assert.ok(ja / da > 0.3 && ja / da < 0.7, `${ja} von ${da}`); amOrt(FINALE);
});
test('Wer zu lange wartet, isst die Speisekarte: ein Eckchen, noch eines, und wenn sie weg ist, geht er satt nach Hause', () => {
  const x = kueche(), { k, z } = x, g = gast(x); g.geduldMax = g.geduld = 40; k.r = () => 0.99; const wann = []; let vorher = 0, sterne = z.sterne; laufe(k, 60, () => { if ((g.bisse || 0) !== vorher) { vorher = g.bisse; wann.push(g.geduld / g.geduldMax); } return g.zustand === 'geht'; });
  assert.equal(x.e('karteBiss').length, 3); assert.deepEqual(x.e('karteBiss').map((m) => m.n), [1, 2, 3]); assert.ok(wann[0] <= S.biss[0] && wann[0] > S.biss[0] - 0.05); assert.ok(nah(wann[1], datenVon('ausfahrt').ABEND.ungeduldig, 0.03)); assert.ok(wann[2] <= S.biss[1]);
  assert.ok(x.e('meldung').some((m) => m.text.includes(S.isst))); assert.ok(S.satt.includes(x.sagt().text), x.sagt().text); assert.ok(x.e('meldung').some((m) => m.text.includes(S.gegessen)) || x.aus.some((m) => JSON.stringify(m).includes(S.gegessen))); assert.equal(sterne - z.sterne, 2, 'es kostet nicht mehr als vorher'); assert.equal(k.zahlen.karten, 1); assert.match(kartenZeile(k), new RegExp(g.name)); amOrt(FINALE);
});
test('Hat er gerade etwas auf dem Kopf, im Gesicht oder den Hummer an der Nase, isst er keine Karte', () => {
  for (const was of [{ gruss: { teile: [] } }, { rache: {} }, { nase: 1e9 }, { blind: 1e9 }, { gafft: true }, { liegt: 3 }]) { const x = kueche(), g = gast(x); Object.assign(g, was, { geduldMax: 100, geduld: 50 }); assert.equal(knabbert(x.k, g, 0.35), false, JSON.stringify(was)); for (const w in was) delete g[w]; assert.equal(knabbert(x.k, g, 0.35), true); assert.equal(g.bisse, 1); assert.equal(knabbert(x.k, g, 0.35), false, 'er kaut noch'); } amOrt(FINALE);
});
test('Wer schon hineingebissen hat, erzählt einmal, wie das Bild geschmeckt hat', () => {
  const x = kueche(), { k } = x, g = gast(x); g.bisse = 1; serviert(x, g, schwarz(g)); assert.ok(S.probiert.includes(x.sagt().text)); delete k.fragen.p0; g.zustand = 'wartet'; delete g.feil; serviert(x, g, schwarz(g)); assert.ok(!S.probiert.includes(x.sagt().text)); amOrt(FINALE);
});
test('Eine Karte hat, wer davon bestellt. Der Stammtisch nicht, wer nur mitisst nicht, an der Hochzeit niemand, und in den Versuchen auch nicht', () => {
  for (const o of LEITER) { const ja = o.id !== 'hochzeit'; assert.equal(!!regeln(o.id).speisekarte, ja, o.id); const G = datenVon(o.id).GERICHTE; if (!ja) continue; const da = Object.keys(G).find((q) => G[q].ort === o.id || !G[q].ort); assert.ok(hatKarte({ ort: o.id }, { gericht: da }), o.id); for (const nicht of ['fest', 'dienst', 'bei']) assert.ok(!hatKarte({ ort: o.id }, { gericht: da, [nicht]: true })); }
  for (const p of PROBEN) assert.equal(!!regeln(p.id).speisekarte, !!p.wieImSpiel, p.id); assert.ok(!hatKarte({ ort: 'ausfahrt' }, { gericht: null })); assert.ok(!hatKarte({ ort: 'ausfahrt' }, undefined));
});
test('Jeder Makel hat einen Spruch übers Bild, und in keinem bleibt eine Lücke', () => {
  for (const o of LEITER) { const M = datenVon(o.id).MAKEL, k = { z: { ort: o.id, abend: 1, gaeste: {} }, karten: { probiert: false, dran: {} } }; for (const art in M) { if (art === 'wunsch') continue; assert.ok(datenVon(o.id).SPEISEKARTE.frage[art]?.length, `${o.id}: ${art}`); if (o.id === 'hochzeit') continue; const G = datenVon(o.id).GERICHTE, g = { gericht: Object.keys(G)[0], figur: 'x' };
    for (const m of [{ art }, { art, z: 'gurke' }]) for (const t of spruchliste(k, g, art, M[art].frage, m)) { const s = einsetzen(k, t, m); assert.ok(!/[{}]/.test(s), `${o.id}, ${art}: ${s}`); } } }
  assert.equal(spruchliste({ z: { ort: 'ausfahrt', gaeste: {} }, karten: {} }, { gericht: 'schnipo' }, 'roh', D.MAKEL.roh.frage, { art: 'roh', z: 'wurst' }), spruchliste({ z: { ort: 'ausfahrt', gaeste: {} }, karten: {} }, { gericht: 'schnipo' }, 'roh', D.MAKEL.roh.frage, { art: 'roh', z: 'wurst' }), 'immer dieselbe Liste, sonst kommt derselbe Spruch zweimal');
});
test('Beim Spieler: Was erst später dran ist, kommt später. Sagt er vorher etwas anderes oder will er es nicht mehr wissen, kommt es nicht', () => {
  const neu = () => { const st = new Stand(), da = []; st.auf('e', (m) => da.push(m.text || m.e)); st.auf('frage', () => da.push('FRAGE')); st.auf('frageWeg', () => da.push('WEG')); st.empfange({ t: 'alles', z: { ort: 'ausfahrt', t: 10, sp: {}, gaeste: {}, gef: {} } }); return { st, da, um: (t) => { st.z.t = t; st.schritt(); } }; };
  const A = neu(); A.st.empfange({ t: 'e', e: 'sagt', g: '1', text: 'Das Bild ist farbig.', verzoegert: 2 }); A.st.empfange({ t: 'frage', g: '1', verzoegert: 2 }); A.st.empfange({ t: 'e', e: 'sagt', g: '2', text: 'Grüezi', verzoegert: 1 }); A.um(11.5); assert.deepEqual(A.da, ['Grüezi']); A.um(11.9); A.um(11.9); assert.equal(A.da.length, 1, 'steht die Zeit still, wartet auch er'); A.um(12.01); assert.deepEqual(A.da, ['Grüezi', 'Das Bild ist farbig.', 'FRAGE']);
  const B = neu(); B.st.empfange({ t: 'e', e: 'sagt', g: '1', text: 'x', verzoegert: 2 }); B.st.empfange({ t: 'frage', g: '1', verzoegert: 2 }); B.st.empfange({ t: 'frageWeg', g: '1' }); B.um(13); assert.deepEqual(B.da, ['WEG']);
  const C = neu(); C.st.empfange({ t: 'e', e: 'sagt', g: '1', text: 'x', verzoegert: 2 }); C.st.empfange({ t: 'frage', g: '1', verzoegert: 2 }); C.st.empfange({ t: 'e', e: 'sagt', g: '1', text: 'Hatschi' }); C.um(13); assert.deepEqual(C.da, ['Hatschi', 'FRAGE']); amOrt(FINALE);
});
test('Beim Spieler: Wer nur ansagt, dass gleich etwas kommt (Reisecar in 25 Sekunden, Tusch, Gondel), wird deswegen nicht aufgehalten', () => {
  const st = new Stand(), da = []; st.auf('e', (m) => da.push([m.e, m.in])); st.empfange({ t: 'alles', z: { ort: 'ausfahrt', t: 10, sp: {}, gaeste: {}, gef: {} } }); for (const [e, n] of [['car', 25], ['tusch', 2], ['gondel', 20], ['wagenFaehrt', 3]]) st.empfange({ t: 'e', e, in: n }); assert.deepEqual(da, [['car', 25], ['tusch', 2], ['gondel', 20], ['wagenFaehrt', 3]]); assert.equal(st.spaeter.length, 0); amOrt(FINALE);
});
test('Jedes Gericht hat seinen Satz auf der Karte, und darin steht, wie viele Stücke es braucht: Der Bestellzettel ist keine Liste zum Abhaken mehr', () => {
  const wort = ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']; let n = 0; for (const o of LEITER) { if (!regeln(o.id).speisekarte) continue; const d = datenVon(o.id); for (const id of [...gerichteVon(o.id), 'irgendetwas']) {
    const satz = d.SPEISEKARTE.text[id]; assert.ok(satz?.length > 20, `${o.id}: Zu «${id}» fehlt der Satz (SPEISEKARTE.text in daten.js)`); assert.ok(satz.length < 125, `${id}: ${satz.length} Zeichen haben auf dem Zettel keinen Platz`); assert.ok(!/ß|\d,\d/.test(satz), satz); n++;
    const zaehlt = {}; for (const t of d.GERICHTE[id].teile) if (t.stuecke > 1) zaehlt[wort[t.stuecke]] = (zaehlt[wort[t.stuecke]] || 0) + 1; for (const w in zaehlt) { assert.ok(new RegExp(`(^|[^a-zäöü])${w}([^a-zäöü]|$)`, 'i').test(satz), `${id}: «${satz}» verrät nicht, dass es ${w} Stücke braucht`); } } } assert.ok(n > 25);
});
test('Jedes Gericht hat sein Foto, und keines ist zu schwer', () => {
  for (const o of LEITER) if (regeln(o.id).speisekarte) for (const id of [...gerichteVon(o.id), 'irgendetwas']) { const ort = gerichtFoto(id); assert.ok(ort, `«${id}» steht nicht in gerichtefoto.js`); const datei = new URL('../web' + ort, import.meta.url); assert.ok(existsSync(datei), `web${ort} fehlt (modelle/blender/gerichte.py)`); const kb = statSync(datei).size / 1024; assert.ok(kb > 2 && kb < 45, `web${ort}: ${Math.round(kb)} KB`); }
  assert.equal(gerichtFoto('gibt_es_nicht'), null);
});
