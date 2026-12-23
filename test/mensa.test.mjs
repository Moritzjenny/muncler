// Ort 3, die Mensa der Berufsschule: drei Kippkessel, Schalen, der Schöpftisch, Tabletts mit drei Fächern und der Ansturm um zwölf.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, RAUM, PLAN, HINDERNISSE, freihalten, vorTuer, tuerBlick } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { FINALE, stufe, naechsteStufe, regeln, datenVon, gerichteVon, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { SCHALE, TABLETT, fachMitte, fachVon, durcheinander } from '../src/gemeinsam/tablett.js';
import { nenne } from '../src/gemeinsam/sicht.js';
import { neuesStueck } from '../src/gemeinsam/form.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ERSTE = 5;      // die Stufe der Laufbahn, auf der die Mensa beginnt (Raststätte 1–2, Chilbi 3–4, Mensa 5–6)
/** Eine Küche in der Mensa mit n Köchen, Mittag 1 oder 2. aus: alle Nachrichten */
function mensa(n = 1, mittag = 1, samen = 7) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: ERSTE - 1 + mittag }); k.los(); return { k, z: k.z, aus, e: (name) => aus.filter((m) => m.e === name) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const tu = (k, id, a, wer = 'p0') => { hin(k, id, wer); assert.ok(aktionen(k.z, k.z.sp[wer], id).some((x) => x.a === a), `${id}: «${a}» wird nicht angeboten (${aktionen(k.z, k.z.sp[wer], id).map((x) => x.a)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
const voll = (zutat, n = 8, k = 0.9) => ({ zutat, n, k, b: 0 });
/** Kippen und halten, bis «bis» stimmt (der Browser schickt den Befehl immer wieder) */
const kippe = (k, id, bis, max = 20) => { hin(k, id); for (let i = 0; i < max * 30 && !bis(); i++) { if (i % 5 === 0) k.befehl('p0', { t: 'tun', z: id, a: 'kippen' }); k.schritt(1 / 30); } };
let nr = 1e6;
/** Eine Kelle aus dieser Schale in dieses Fach des Tabletts */
const kelle = (k, schale, fach, n = ZUTATEN[k.z.gef[schale].schale.zutat].kelle) => { const [x, z] = fachMitte(fach); k.befehl('p0', { t: 'schoepfen', z: schale, teile: Array.from({ length: n }, (_, i) => ({ i: nr++, v: 0, p: [x + Math.cos(i * 2.4) * 0.04, 0.03, z + Math.sin(i * 2.4) * 0.04], q: [0, 0, 0, 1] })) }); };
/** Die Tür geht gleich auf, und der erste Gast steht mit seinem Tablett am ersten Platz */
function mitGast(mittag = 1, samen = 7, wunsch = null, gericht = 'menu1') {
  const m = mensa(1, mittag, samen), { k, z } = m; z.zwoelf = 0.1; laufe(k, 40, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const gast = Object.values(z.gaeste).find((g) => g.zustand === 'wartet'); assert.ok(gast, 'ein Gast wartet am Schöpftisch');
  gast.gericht = gericht; gast.wunsch = wunsch; delete gast.teile; const t = k.rezeptFuer(gast); if (t) gast.teile = t; k.plan.gast = 1e9; return { ...m, gast, pass: gast.platz };      // er will genau dieses Menü mit diesem Wunsch, und heute kommt sonst keiner mehr
}

test('Mensa: Sie ist gebaut, kommt nach der Chilbi und hat ihre eigenen Regeln, Gerichte und Gäste', () => {
  const o = stufe(ERSTE); assert.deepEqual([o.ort, o.abend], ['mensa', 1]); assert.equal(naechsteStufe(4), ERSTE, 'nach dem zweiten Abend an der Chilbi geht es in die Mensa'); assert.equal(stufe(naechsteStufe(ERSTE)).ort, 'mensa'); assert.notEqual(stufe(naechsteStufe(ERSTE + 1)).ort, 'mensa');
  const R = regeln('mensa'), D = datenVon('mensa'); assert.equal(R.ausgabe, 'schoepftisch'); assert.ok(!R.wein && !R.hummer && !R.kontrolle);
  assert.deepEqual(gerichteVon('mensa'), ['menu1', 'menu2']); assert.ok(gaesteVon('mensa').length >= 5);
  for (const g of gerichteVon('mensa')) for (const t of GERICHTE[g].teile) { assert.ok(ZUTATEN[t.z].sack && ZUTATEN[t.z].kelle >= 1, `${t.z} kommt sackweise und kellenweise`); assert.ok(D.KESSEL.zeit[t.z] && D.KESSEL.ansetzen[t.z], `${t.z} hat eine Kochzeit`); assert.ok(t.stuecke <= ZUTATEN[t.z].kelle, `${t.z}: Eine Kelle reicht für eine Portion`); }
  for (const w of Object.values(D.WUENSCHE)) assert.ok(w.was && w.namen?.length >= 2 && w.nur, 'Wünsche der Mensa haben Text und gelten nur für bestimmte Menüs');
  const { k, z } = mensa(2); assert.deepEqual([z.ort, z.abend, z.stufe, z.phase], ['mensa', 1, ERSTE, 'abend']); assert.deepEqual(z.karte, ['menu1']); assert.equal(z.tuerAuf, false); assert.equal(z.kommen, D.MITTAG.gaeste[2]);
  for (const s of Object.values(z.sp)) assert.ok(s.raum === 'k' && frei('k', s.x, s.z, 0.27), 'niemand steht zu Beginn in den Möbeln');
  assert.ok(!steht(z, 'penne') && !steht(z, 'schale4'), 'am ersten Mittag gibt es weder Penne noch den vierten Platz im Schöpftisch'); const zwei = mensa(1, 2); assert.deepEqual([...zwei.z.karte].sort(), ['menu1', 'menu2']); assert.ok(steht(zwei.z, 'penne') && steht(zwei.z, 'schale4')); assert.equal(zwei.z.kommen, D.MITTAG.gaeste[1] + D.MITTAG.dazu[1]);
  k.beenden(false); assert.equal(z.ende.ort, 'mensa');
});

test('Mensa: Schalenränder lassen Platz für die Tabletts am Pass und für die Reserve', () => {
  amOrt('mensa');
  const w = PLAN.SCHOEPF;
  // Das Tablett liegt quer. In x zählt seine halbe Tiefe.
  for (const id of PLAN.PASS) {
    const pass = STATIONEN[id];
    assert.ok(pass.x - TABLETT.t > w.x + SCHALE.b + SCHALE.rand, id + ': Tablett stösst an den Einsatz');
    assert.ok(pass.x + TABLETT.t <= RAUM.k.x1, id + ': Tablett ragt in die Rollenbahn');
    assert.ok(w.reserve < pass.h - SCHALE.h, 'Reserve stösst oben an');
  }
  for (const [i, z] of w.z.entries()) if (i) assert.ok(z - w.z[i - 1] > 2 * (SCHALE.t + SCHALE.rand));
});

test('Mensa: Die Tür liegt in der Wand des Schöpftischs. Wer durchgeht, kommt drüben auf gleicher Höhe heraus', () => {
  amOrt('mensa'); const K = RAUM.k, G = RAUM.s;
  assert.ok(K.quer && G.quer && K.tuer === K.x1 && G.tuer === G.x0 && K.tuerZ === G.tuerZ && K.tuerBreite === G.tuerBreite, 'Küche rechts, Gästebereich links, gleiche Höhe');
  for (const p of PLAN.PASS) { const luke = Object.values(STATIONEN).find((s) => s.art === 'luke' && s.pass === p); assert.ok(K.x1 - STATIONEN[p].x < 0.5 && luke.x - G.x0 < 0.5 && luke.z === STATIONEN[p].z, `${p}: Pass und Luke liegen in derselben Wand`); }
  for (const raum of ['k', 's']) { for (const [a, c, e, g] of HINDERNISSE[raum].eckig) assert.ok(!(Math.abs(a - RAUM[raum].tuer) < 1 || Math.abs(e - RAUM[raum].tuer) < 1) || g <= K.tuerZ - K.tuerBreite / 2 || c >= K.tuerZ + K.tuerBreite / 2, `${raum}: Vor der Tür steht ein Möbel (${[a, c, e, g]})`); const t = vorTuer(raum, 0.6); assert.ok(frei(raum, t.x, t.z, 0.27)); }
  const { k, z } = mensa(1), s = z.sp.p0; Object.assign(s, { raum: 'k', ...vorTuer('k', 0.4, 0.15), w: Math.PI / 2 }); k.befehl('p0', { t: 'tuer' });
  assert.equal(s.raum, 's'); assert.ok(s.x > G.x0 + 0.3 && s.x < G.x0 + 1 && Math.abs(s.z - K.tuerZ - 0.15) < 0.01 && Math.abs(tuerBlick('s') - s.w) < 0.01, `steht drüben vor der Tür und schaut weiter geradeaus: ${s.x} ${s.z}`);
  Object.assign(s, { ...vorTuer('s', 0.4), w: -Math.PI / 2 }); k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 'k'); assert.ok(s.x < K.x1 - 0.3 && s.x > K.x1 - 1);
});

test('Mensa: Rollenbahn, Stehplätze, Kasse, Rückgabe, Schlange und alle Wege der Gäste liegen frei', () => {
  amOrt('mensa'); const S = PLAN.SCHIENE, M = datenVon('mensa').MITTAG;
  assert.deepEqual(Object.keys(S.platz), PLAN.PASS); for (const p of PLAN.PASS) { const [x, z] = S.platz[p]; assert.equal(z, STATIONEN[p].z); assert.ok(frei('s', x, z, 0.22), `${p}: Stehplatz`); }
  assert.ok(S.tabletts[1] < S.platz.pass1[1] && S.platz.pass2[1] < S.kasse[1] && S.kasse[1] < S.rueckgabe[1], 'der Reihe nach: Tabletts, Schöpftisch, Kasse, Rückgabe');
  assert.ok(S.stapel[1] > PLAN.BAHN && S.stapel[1] > RAUM.s.tuerZ + RAUM.s.tuerBreite / 2, 'der Tablettstapel steht auf der Bahn und nicht in der Tür');
  for (const [x, z] of [S.kasse, S.tabletts, S.rueckgabe, ...Array.from({ length: Math.max(...M.schlange) + 1 }, (_, i) => S.schlange(i)), ...S.herein.slice(1), ...S.mitnehmen.slice(0, 2)]) assert.ok(frei('s', x, z, 0.2), `Wegpunkt ${x}, ${z} liegt in den Möbeln`);
  assert.equal(PLAN.TISCHE.length, 8); for (const t of PLAN.TISCHE) { const s = STATIONEN[t], sz = s.z - 0.74; for (const p of [...S.zumSitz(s.x, sz).slice(0, -1), ...S.zurRueckgabe(s.x, sz), ...PLAN.hinaus(s.x, sz).slice(0, 2)]) assert.ok(frei('s', p[0], p[1], 0.15), `${t}: Weg ${p}`); }
});

test('Mensa: Ein Sack in den Kessel, und es kocht von selbst. Ohne Umrühren setzt es an und brennt; was gar ist, hält der Kessel warm', () => {
  const { k, z, e } = mensa(1), K = datenVon('mensa').KESSEL, g = z.gef.kessel1, s = z.sp.p0; z.zwoelf = 1e9;
  tu(k, 'stock', 'nehmen'); assert.deepEqual(s.hand, { art: 'sack', zutat: 'stock' }); tu(k, 'kessel1', 'einfuellen'); assert.equal(s.hand, null); assert.deepEqual([g.zutat, g.n, g.gar], ['stock', K.sack, false]);
  tu(k, 'erbse', 'nehmen'); hin(k, 'kessel1'); assert.deepEqual(aktionen(z, s, 'kessel1'), [], 'in einen vollen Kessel passt kein zweiter Sack'); tu(k, 'kessel2', 'einfuellen');
  laufe(k, K.ansetzen.stock + 0.5); assert.equal(g.setztAn, true); assert.equal(e('setztAn').length, 1); assert.ok(g.b > 0 && g.b < 0.3); assert.equal(z.gef.kessel2.setztAn, false, 'Erbsen setzen nie an');
  tu(k, 'kessel1', 'ruehren'); assert.deepEqual([g.setztAn, g.ruhe], [false, 0]); const b = g.b; laufe(k, K.ansetzen.stock - 1); assert.equal(g.b, b, 'nach dem Umrühren hat es wieder Ruhe');
  assert.equal(z.gef.kessel2.gar, true, `Erbsen sind nach ${K.zeit.erbse[0]} Sekunden gar`); assert.ok(z.gef.kessel2.k >= 0.8 && z.gef.kessel2.k < 1.1); assert.equal(e('kesselGar').length, 1);
  tu(k, 'kessel1', 'ruehren'); laufe(k, 6); assert.equal(g.gar, true, `Kartoffelstock ist nach ${K.zeit.stock[0]} Sekunden gar`); const b2 = g.b; laufe(k, 40); assert.equal(g.b, b2, 'gar: Jetzt setzt nichts mehr an'); assert.ok(g.k < 1.3, 'und es verkocht nur langsam');
  tu(k, 'hackball', 'nehmen'); tu(k, 'kessel3', 'einfuellen'); laufe(k, K.ansetzen.hackball + K.brand + 4); assert.equal(z.gef.kessel3.schwarz, true, 'wer nie rührt, hat es angebrannt'); assert.ok(z.gef.kessel3.b > 1);
  tu(k, 'kessel3', 'leeren'); assert.deepEqual([z.gef.kessel3.zutat, z.gef.kessel3.n, z.gef.kessel3.schwarz], [null, 0, false]);
});

test('Mensa: Gekippt wird, solange man hält. Die Schale fasst acht Portionen; wer weiterkippt, hat den Rest am Boden', () => {
  const { k, z, e } = mensa(1), K = datenVon('mensa').KESSEL, g = z.gef.kessel2, s = z.sp.p0; z.zwoelf = 1e9;
  tu(k, 'erbse', 'nehmen'); tu(k, 'kessel2', 'einfuellen'); laufe(k, K.zeit.erbse[0] + 1); assert.ok(g.gar);
  hin(k, 'kessel2'); assert.ok(!aktionen(z, s, 'kessel2').some((a) => a.a === 'kippen'), 'ohne Schale wird nicht gekippt');
  tu(k, 'schalen', 'nehmen'); assert.equal(s.hand.art, 'schale'); assert.ok(!(s.hand.n > 0)); tu(k, 'kessel2', 'unterstellen'); assert.equal(s.hand, null); assert.ok(g.schale);
  tu(k, 'kessel2', 'kippen'); assert.equal(g.kippt, true); laufe(k, 0.2); assert.equal(g.kippt, true); laufe(k, K.halten + 0.2); assert.equal(g.kippt, false, 'losgelassen: Er dreht zurück'); assert.equal(e('kipptAus').length, 1);
  assert.ok(g.schale.n > 0.8 && g.schale.n < 2.5, `ein kurzer Schwall: ${g.schale.n}`); assert.equal(g.schale.zutat, 'erbse'); assert.ok(Math.abs(g.n + g.schale.n - K.sack) < 0.01, 'nichts geht verloren');
  kippe(k, 'kessel2', () => g.schale.n >= K.schale - 0.05); assert.ok(g.schale.n <= K.schale + 0.001); assert.equal(Object.keys(z.pfuetzen).length, 0); assert.ok(aktionen(z, s, 'kessel2')[0].a === 'nehmen' || g.kippt, 'voll: Jetzt bietet er zuerst an, die Schale zu nehmen');
  kippe(k, 'kessel2', () => e('kesselUeber').length > 0, 6); assert.equal(e('kesselUeber').length, 1, 'die volle Schale läuft über'); assert.equal(Object.keys(z.pfuetzen).length, 1); assert.equal(Object.values(z.pfuetzen)[0].art, 'erbsen'); assert.ok(g.daneben > K.daneben && g.n < K.sack - K.schale - K.daneben + 0.2);
  laufe(k, 1); tu(k, 'kessel2', 'nehmen'); assert.deepEqual([s.hand.art, s.hand.zutat], ['schale', 'erbse']); assert.ok(s.hand.n > K.schale - 0.1 && s.hand.k >= 0.8, 'die Schale ist so gar wie der Kessel');
  tu(k, 'muell', 'weg'); assert.ok(s.hand.art === 'schale' && !(s.hand.n > 0), 'ausgeleert bleibt die leere Schale in der Hand'); tu(k, 'kessel2', 'unterstellen');
  g.n = K.rest - 0.2; tu(k, 'kessel2', 'kippen'); laufe(k, K.halten + 0.3); assert.deepEqual([g.zutat, g.n], [null, 0], 'ein Rest unter einer Kelle zählt als leer: Der Kessel ist wieder frei'); assert.ok(e('kesselLeer').length >= 1);
});

test('Mensa: Eine Schale mit einem Rest unter einer Kelle gilt als leer. Unter einem anderen Kessel füllt sie sich, und nichts läuft daneben', () => {
  const K = datenVon('mensa').KESSEL, garer = (rest) => { const m = mensa(); m.z.zwoelf = 1e9; Object.assign(m.z.gef.kessel1, { zutat: 'stock', n: 16, zeit: K.zeit.stock[0], gar: true }); m.z.gef.kessel1.schale = rest; m.k.neu('gef/kessel1'); return m; };      // ein garer Kessel Kartoffelstock, davor eine Schale mit einem Rest von vorhin
  const { k, z, e } = garer(voll('erbse', 0.3, 0.2)), g = z.gef.kessel1; hin(k, 'kessel1'); assert.ok(aktionen(z, z.sp.p0, 'kessel1').some((a) => a.a === 'kippen'), 'kippen wird angeboten'); kippe(k, 'kessel1', () => g.schale.n > 3);
  const b = g.schale; assert.equal(b.zutat, 'stock', 'in der Schale ist jetzt Kartoffelstock'); assert.ok(b.n > 3 && b.n <= K.schale + 0.001); assert.ok(b.k >= 0.8, `vom Rest Erbsen bleibt nichts, auch nicht, wie roh er war (${b.k})`); assert.ok(Math.abs(g.n + b.n - 16) < 0.05, 'was den Kessel verlässt, ist in der Schale'); assert.equal(e('kesselUeber').length, 0); assert.equal(Object.keys(z.pfuetzen).length, 0);
  const selbe = garer(voll('stock', 0.5, 0.2)), h = selbe.z.gef.kessel1; kippe(selbe.k, 'kessel1', () => h.schale.n > 3); assert.ok(h.schale.k < 0.8, 'ein Rest derselben Sorte bleibt drin und mischt sich'); assert.ok(Math.abs(h.n + h.schale.n - 16.5) < 0.05);
});

test('Mensa: Erfundene Meldungen über die Lage der Stücke werfen nichts um', () => {
  const { k, z, pass } = mitGast(), s = z.sp.p0; hin(k, pass); k.befehl('p0', { t: 'mini', z: pass, an: true }); z.gef.schale1.schale = voll('stock'); kelle(k, 'schale1', 0); const vorher = JSON.stringify(z.gef[pass].teller.teile);
  for (const teile of [[null], [7, 'x', undefined], [{ i: null }], [[]]]) for (const schnitt of [false, true]) assert.doesNotThrow(() => k.befehl('p0', { t: 'stand', z: pass, teile, schnitt }));
  assert.equal(JSON.stringify(z.gef[pass].teller.teile), vorher); k.befehl('p0', { t: 'mini', an: false }); const leer = Object.keys(z.gef).find((id) => STATIONEN[id].art === 'pass' && !z.gef[id].teller); z.gef[leer].setzen = 'p0'; assert.doesNotThrow(() => k.befehl('p0', { t: 'stand', z: leer, teile: [{ i: 1, p: [0, 0, 0], q: [0, 0, 0, 1] }] })); assert.equal(z.gef[leer].setzen, null); assert.equal(s.mini, null);
});

test('Mensa: Der Schöpftisch hat für jede Schale ein Fach darunter: Reserve hineinstellen, heraufholen, die leere herausnehmen', () => {
  const { k, z } = mensa(1), s = z.sp.p0, p = z.gef.schale1; z.zwoelf = 1e9;
  s.hand = { art: 'schale', ...voll('erbse') }; tu(k, 'schale1', 'abstellen'); assert.equal(p.schale.n, 8); assert.equal(s.hand, null); hin(k, 'schale1'); assert.deepEqual(aktionen(z, s, 'schale1'), [], 'eine volle Schale bleibt, wo sie ist');
  s.hand = { art: 'schale', ...voll('erbse', 7) }; hin(k, 'schale1'); assert.equal(aktionen(z, s, 'schale1')[0].a, 'reserve'); tu(k, 'schale1', 'reserve'); assert.equal(p.reserve.n, 7); assert.equal(s.hand, null);
  s.hand = { art: 'schale', ...voll('erbse', 6) }; hin(k, 'schale1'); assert.ok(!aktionen(z, s, 'schale1').some((a) => a.a === 'reserve'), 'das Fach ist besetzt'); s.hand = null;
  p.schale.n = 0.2; hin(k, 'schale1'); assert.deepEqual(aktionen(z, s, 'schale1').map((a) => a.a), ['hoch', 'nehmen']); tu(k, 'schale1', 'hoch'); assert.equal(p.schale.n, 7); assert.equal(p.reserve.n, 0.2);
  tu(k, 'schale1', 'nehmen'); assert.ok(s.hand.art === 'schale' && s.hand.n === 0.2, 'genommen wird die leere von unten'); assert.equal(p.reserve, null); assert.equal(p.schale.n, 7);
  hin(k, 'schale1'); assert.ok(!aktionen(z, s, 'schale1').some((a) => a.a === 'tauschen'), 'eine leere tauscht man nicht gegen eine volle'); tu(k, 'schalen', 'zurueck'); assert.equal(s.hand, null);
  p.schale.n = 0; s.hand = { art: 'schale', ...voll('stock') }; tu(k, 'schale1', 'tauschen'); assert.equal(p.schale.zutat, 'stock'); assert.ok(s.hand.art === 'schale' && s.hand.n === 0);
});

test('Mensa: Um zwölf geht die Tür auf. Jeder nimmt ein Tablett, sagt sein Menü, und wer am Schöpftisch steht, schöpft Kelle um Kelle', () => {
  const { k, z, e, gast, pass } = mitGast(), D = datenVon('mensa'), s = z.sp.p0, t = z.gef[pass].teller;
  assert.equal(e('zwoelf').length, 1); assert.equal(z.tuerAuf, true); assert.ok(t?.tablett && !t.teile.length, 'sein leeres Tablett liegt auf der Bahn'); assert.equal(z.stapel, D.ABEND.teller[1] - 1 - Object.values(z.gaeste).filter((g) => g !== gast && g.platz).length); assert.equal(gast.gericht, 'menu1');
  z.gef.schale1.schale = voll('stock'); z.gef.schale2.schale = voll('erbse'); z.gef.schale3.schale = voll('hackball', 0.4); for (const id of ['schale1', 'schale2', 'schale3']) k.neu('gef/' + id);
  hin(k, pass); assert.deepEqual(aktionen(z, s, pass).map((a) => a.a), ['mini'], 'geschöpft wird von Hand'); k.befehl('p0', { t: 'mini', z: pass, an: true }); assert.equal(s.mini, pass);
  kelle(k, 'schale1', 0); assert.equal(t.teile.length, 1); assert.equal(z.gef.schale1.schale.n, 7); assert.equal(t.teile[0].z, 'stock'); assert.ok(Math.abs(t.teile[0].k - 0.9) < 0.01, 'so gar wie die Schale');
  kelle(k, 'schale2', 1, 30); assert.equal(t.teile.length, 1 + ZUTATEN.erbse.kelle, 'eine Kelle fasst nie mehr als eine Kelle'); assert.equal(z.gef.schale2.schale.n, 7);
  kelle(k, 'schale3', 2); assert.equal(t.teile.filter((x) => x.z === 'hackball').length, 0, 'aus einer leeren Schale kommt nichts'); k.befehl('p0', { t: 'schoepfen', z: 'kessel1', teile: [{ i: nr++, p: [0, 0, 0], q: [0, 0, 0, 1] }] }); assert.equal(t.teile.length, 8, 'geschöpft wird nur aus dem Schöpftisch');
  const doppelt = t.teile[0].i; k.befehl('p0', { t: 'schoepfen', z: 'schale1', teile: [{ i: doppelt, v: 0, p: [0, 0.03, 0], q: [0, 0, 0, 1] }] }); assert.equal(t.teile.length, 8, 'kein Stück gibt es zweimal'); assert.equal(z.gef.schale1.schale.n, 7);
  z.gef.schale3.schale = voll('hackball'); kelle(k, 'schale3', 2); assert.equal(t.teile.filter((x) => x.z === 'hackball').length, 3); assert.equal(e('schoepft').length, 3);
  for (const x of t.teile) assert.equal(fachVon(x.p[0], x.p[2]), { stock: 0, erbse: 1, hackball: 2 }[x.z], `${x.z} liegt in seinem Fach`); assert.deepEqual(durcheinander(t.teile), []);
  k.befehl('p0', { t: 'mini', an: false, fertig: true }); assert.equal(s.mini, null); assert.equal(z.gef[pass].teller, null, 'hinübergeschoben'); assert.equal(gast.zustand, 'schaut'); assert.deepEqual([...gast.makel], [], 'so will er es haben');
  laufe(k, 5, () => gast.zustand === 'zurKasse'); assert.equal(gast.zustand, 'zurKasse'); assert.equal(z.gef[pass].gast, null, 'der Platz am Schöpftisch ist wieder frei');
  laufe(k, 12, () => gast.zustand === 'isst'); assert.equal(gast.zustand, 'isst'); assert.ok(e('zahlt').some((m) => m.kasse && m.n >= GERICHTE.menu1.preis), 'gezahlt wird an der Kasse'); assert.ok(z.geld >= GERICHTE.menu1.preis);
  laufe(k, 40, () => !z.gaeste[gast.id]); assert.ok(!z.gaeste[gast.id], 'gegessen und gegangen'); assert.ok(e('rueckgabe').length >= 1, 'das Tablett bringt er selbst zur Rückgabe'); assert.ok(z.gef.spuele.schmutzig >= 1); assert.equal(Object.values(z.tische).filter((x) => x.dreckig).length, 0, 'auf dem Tisch bleibt nichts stehen');
  const vorher = z.stapel; hin(k, 'spuele'); k.befehl('p0', { t: 'mini', z: 'spuele', an: true }); k.befehl('p0', { t: 'sauber' }); assert.equal(z.stapel, vorher + 1, 'abgewaschen liegt es wieder auf dem Stapel');
});

test('Mensa: Wer vom Schöpftisch zurücktritt, ohne das Tablett hinüberzuschieben, lässt es liegen und kann weiterschöpfen', () => {
  const { k, z, gast, pass } = mitGast(), s = z.sp.p0, t = z.gef[pass].teller, sterne = z.sterne;
  z.gef.schale1.schale = voll('stock'); z.gef.schale3.schale = voll('hackball'); for (const id of ['schale1', 'schale3']) k.neu('gef/' + id);
  hin(k, pass); k.befehl('p0', { t: 'mini', z: pass, an: true }); kelle(k, 'schale3', 2); assert.equal(t.teile.length, 3);
  k.befehl('p0', { t: 'mini', an: false }); assert.equal(s.mini, null); assert.equal(z.gef[pass].teller, t, 'das Tablett bleibt auf der Bahn liegen'); assert.equal(t.teile.length, 3); assert.equal(gast.zustand, 'wartet', 'der Gast wartet weiter'); assert.equal(z.sterne, sterne);
  hin(k, pass); assert.ok(aktionen(z, s, pass).some((a) => a.a === 'mini'), 'man kann wieder hin'); k.befehl('p0', { t: 'mini', z: pass, an: true }); assert.equal(s.mini, pass); kelle(k, 'schale1', 0); assert.equal(t.teile.length, 4, 'und es liegt noch alles da');
});

test('Mensa: Durch die Durchreiche fliegt, was man wirft. Wer in der Schlange getroffen wird und geht, macht Platz, und sein Tablett kommt zurück auf den Stapel', () => {
  const { k, z, e, aus, gast, pass } = mitGast(), s = z.sp.p0, wirf = (raum, x, zz, w) => { Object.assign(s, { raum, x, z: zz, hand: { art: 'stuecke', teile: [{ ...neuesStueck(nr++, 'erbse', 0), p: [0, 0.03, 0] }] } }); aus.length = 0; k.befehl('p0', { t: 'wurf', w }); laufe(k, 0.6, () => e('gasttreffer').length > 0); };
  const schlange = () => Object.values(z.gaeste).filter((g) => g.zustand === 'ansteht'); for (let i = 0; i < 4; i++) k.gastAnSchiene(null, true); laufe(k, 40, () => schlange().length >= 2 && !Object.values(z.gaeste).some((g) => g.zustand === 'kommt')); assert.ok(schlange().length >= 2, 'hinter ihm stehen andere an (geworfen wird von rechts auf den Hintersten: Vor dem steht keiner)');
  gast.gemuet = 'froh'; wirf('k', 2.9, gast.z, Math.PI / 2); assert.equal(e('durchreiche').length, 1, 'die Erbse fliegt über den Schöpftisch hinweg in den Gästebereich'); assert.equal(e('gasttreffer')[0]?.g, gast.id); assert.equal(gast.zustand, 'wartet'); assert.equal(e('saalschreck')[0].lacht, true);
  const zweiter = schlange().at(-1); zweiter.gemuet = 'streng'; const sterne = z.sterne; wirf('s', zweiter.x + 1.1, zweiter.z, -Math.PI / 2); assert.equal(e('gasttreffer')[0]?.g, zweiter.id, 'auch wer ansteht, kann getroffen werden'); assert.equal(zweiter.zustand, 'geht'); assert.equal(z.sterne, sterne - 1); assert.match(e('stern').at(-1).warum, /von einer Erbse getroffen/);
  const stapel = z.stapel, liegt = z.gef[pass].teller; assert.ok(liegt?.tablett && !liegt.teile.length); gast.gemuet = 'streng'; wirf('k', 2.9, gast.z, Math.PI / 2); assert.equal(gast.zustand, 'geht'); assert.equal(z.gef[pass].teller, null, 'sein leeres Tablett kommt zurück auf den Stapel');
  laufe(k, 3, () => !!z.gef[pass].gast); const naechster = z.gaeste[z.gef[pass].gast]; assert.ok(naechster && naechster.zustand === 'kommt' && naechster.platz === pass, 'der Vorderste der Schlange rückt nach'); assert.equal(z.stapel, stapel, 'und nimmt sich eines: Auf dem Stapel liegen so viele wie vorher');
  for (const g of schlange()) delete z.gaeste[g.id]; naechster.gemuet = 'streng'; wirf('s', naechster.x + 1.1, naechster.z, -Math.PI / 2); assert.equal(e('gasttreffer')[0]?.g, naechster.id); assert.equal(naechster.zustand, 'geht'); assert.equal(z.gef[pass].gast, null, 'der Platz ist wieder frei'); assert.equal(z.gef[pass].teller, null); assert.equal(z.stapel, stapel + 1, 'er geht, bevor er an der Rollenbahn war: Auch sein Tablett kommt zurück');
});

test('Mensa: Der Gast sieht, was im falschen Fach liegt, was fehlt und was nicht gar ist. Wünsche gelten auch hier', () => {
  const arten = (g) => [...g.makel].filter((m) => m.sichtbar).map((m) => m.wunsch || m.art), tablett = (was, samen = 7, wunsch = null, mittag = 1, gericht = 'menu1') => {
    const m = mitGast(mittag, samen, wunsch, gericht), { k, z, gast, pass } = m; for (const [id, x] of Object.entries(was.schalen)) z.gef[id].schale = x;
    hin(k, pass); k.befehl('p0', { t: 'mini', z: pass, an: true }); for (const [id, fach, n] of was.kellen) kelle(k, id, fach, n); if (was.stand) k.befehl('p0', { t: 'stand', z: pass, teile: [], salz: 0, ...was.stand });
    k.befehl('p0', { t: 'mini', an: false, fertig: true }); assert.equal(gast.zustand, 'schaut'); return { ...m, sieht: arten(gast) };
  };
  const schalen = { schale1: voll('stock'), schale2: voll('erbse'), schale3: voll('hackball') };
  assert.deepEqual(tablett({ schalen, kellen: [['schale1', 0], ['schale2', 1], ['schale3', 2]] }).sieht, []);
  const mix = tablett({ schalen, kellen: [['schale1', 0], ['schale2', 2], ['schale3', 2]] }); assert.deepEqual(mix.sieht, ['gemischt'], 'Erbsen bei den Hackbällchen'); assert.match(nenne([...mix.gast.makel][0]), /\S/);
  assert.deepEqual(tablett({ schalen, kellen: [['schale1', 0], ['schale3', 2]] }).sieht, ['fehlt'], 'ohne Erbsen ist es kein Menü 1');
  assert.ok(tablett({ schalen: { ...schalen, schale3: voll('hackball', 8, 0.3) }, kellen: [['schale1', 0], ['schale2', 1], ['schale3', 2]] }).sieht.includes('roh'), 'zu früh abgefüllt: Die Hackbällchen sind innen kalt');
  assert.deepEqual(tablett({ schalen, kellen: [['schale1', 0], ['schale3', 2]] }, 7, 'ohneerbsen').sieht, [], 'Wunsch «ohne Erbsen»: So ist es recht'); assert.ok(tablett({ schalen, kellen: [['schale1', 0], ['schale2', 1], ['schale3', 2]] }, 7, 'ohneerbsen').sieht.includes('ohneerbsen'), 'und mit Erbsen eben nicht');
  const penne = { schale1: voll('penne') }, sauce = Array.from({ length: 10 }, (_, i) => [Math.round((fachMitte(0)[0] + Math.cos(i * 2.4) * 0.05) * 1000), 40, Math.round(Math.sin(i * 2.4) * 50), 24]), kaese = [0, 1, 2].map((i) => [Math.round(fachMitte(0)[0] * 1000) + i * 30, 50, 0, i * 100]);
  assert.deepEqual(tablett({ schalen: penne, kellen: [['schale1', 0]], stand: { sauce, gruen: kaese } }, 7, null, 2, 'menu2').sieht, []);
  assert.deepEqual(tablett({ schalen: penne, kellen: [['schale1', 0]], stand: { sauce, gruen: [] } }, 7, null, 2, 'menu2').sieht, ['kaese'], 'ohne Reibkäse fehlt etwas');
  assert.deepEqual(tablett({ schalen: penne, kellen: [['schale1', 0]], stand: { sauce, gruen: [] } }, 7, 'ohnekaese', 2, 'menu2').sieht, [], 'ausser er wollte keinen');
  assert.ok(tablett({ schalen: penne, kellen: [['schale1', 0]], stand: { sauce: [], gruen: kaese } }, 7, null, 2, 'menu2').sieht.length >= 1, 'Penne ohne Sauce sieht er auch');
});

test('Mensa: Wem die Schlange zu lang ist, der geht zum Kebab, und jeder zweite kostet einen halben Stern. Ohne saubere Tabletts steht die Schlange', () => {
  const { k, z, e } = mensa(1, 2), M = datenVon('mensa').MITTAG, sterne = z.sterne, geduldig = (zz) => { for (const g of Object.values(zz.gaeste)) g.geduld = g.geduldMax; }; z.zwoelf = 0.1; laufe(k, 150, () => { geduldig(z); return z.kebab >= M.kebab; });      // geduldig: Hier soll keiner gehen, weil niemand schöpft
  assert.equal(z.kebab, M.kebab); assert.equal(e('kebab').length, M.kebab); assert.equal(z.sterne, sterne - 1, 'ein halber Stern weg'); assert.ok(e('stern').some((m) => /Kebab/.test(m.warum))); assert.equal(Object.values(z.gaeste).filter((g) => !g.platz && g.zustand !== 'geht').length, M.schlange[1], 'mehr stehen nicht an');
  assert.ok(z.kommen < M.gaeste[1] + M.dazu[1] && z.kommen >= 0, `angezeigt wird, wie viele noch kommen: ${z.kommen}`);
  const ohne = mensa(1); ohne.z.zwoelf = 0.1; ohne.z.stapel = 1; laufe(ohne.k, 60, () => ohne.e('ohneTablett').length > 0); assert.equal(ohne.e('ohneTablett').length, 1, 'das letzte Tablett ist weg'); assert.equal(ohne.z.stapel, 0); assert.equal(Object.values(ohne.z.gaeste).filter((g) => g.platz).length, 1, 'nur einer hat eines bekommen');
  ohne.z.stapel = 1; laufe(ohne.k, 8, () => Object.values(ohne.z.gaeste).filter((g) => g.platz).length === 2); assert.equal(Object.values(ohne.z.gaeste).filter((g) => g.platz).length, 2, 'ist wieder eines gewaschen, rückt der Nächste auf');
});

test('Mensa: Ist die Rückgabe voll, bleiben die Tabletts auf den Tischen stehen, und dort setzt sich keiner mehr hin', () => {
  const { k, z, gast, pass } = mitGast(), M = datenVon('mensa').MITTAG; z.gef.schale1.schale = voll('stock'); z.gef.schale2.schale = voll('erbse'); z.gef.schale3.schale = voll('hackball');
  hin(k, pass); k.befehl('p0', { t: 'mini', z: pass, an: true }); kelle(k, 'schale1', 0); kelle(k, 'schale2', 1); kelle(k, 'schale3', 2); k.befehl('p0', { t: 'mini', an: false, fertig: true });
  laufe(k, 20, () => gast.zustand === 'isst'); assert.equal(gast.zustand, 'isst'); const tisch = gast.tisch; z.gef.spuele.schmutzig = M.rueckgabe;
  laufe(k, 40, () => !z.gaeste[gast.id]); assert.equal(z.tische[tisch].dreckig, true, 'sein Tablett steht noch da'); assert.equal(z.gef.spuele.schmutzig, M.rueckgabe);
  const s = z.sp.p0; Object.assign(s, { raum: 's', x: STATIONEN[tisch].x, z: STATIONEN[tisch].z + 0.8 }); const ab = aktionen(z, s, tisch).find((a) => a.a === 'abraeumen'); assert.ok(ab, 'der Koch kann es abräumen');
});

for (const n of [1, 2, 3, 4]) for (const mittag of [1, 2]) for (const samen of [101, 1078]) test(`Mensa: ${n} Blechkoch/-köche, Mittag ${mittag}, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: ERSTE - 1 + mittag }), { gaeste, dazu } = datenVon('mensa').MITTAG, soll = gaeste[n] + (mittag > 1 ? dazu[n] : 0); assert.equal(k.z.ort, 'mensa'); assert.equal(k.z.abend, mittag);
  assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', ')); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false);
  assert.ok(ende.bedient >= soll - 2, `bedient: ${ende.bedient} von ${soll}`); assert.ok(ende.sterne >= 8, `Sterne: ${ende.sterne}`); assert.equal(ende.bedient + ende.gegangen, soll, 'jeder, der kam, ist bedient oder gegangen');
});

test('Mensa: Auch Anfänger bringen beide Mittage zu Ende, und die Mensa bleibt offen', () => {
  for (const n of [1, 2, 4]) for (const mittag of [1, 2]) { const { k, hang, ende } = spiele(n, 1, 77 + mittag, Anfaenger, { stufe: ERSTE - 1 + mittag }); assert.deepEqual(hang, [], `${n} Köche, Mittag ${mittag}: niemand hängt fest`); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false, 'die Mensa bleibt offen'); assert.ok(ende.bedient >= 6 && ende.sterne >= 4, `${n} Köche, Mittag ${mittag}: bedient ${ende.bedient}, Sterne ${ende.sterne}`); }
});

test('Laufbahn: Von der Chilbi geht es in die Mensa und von dort weiter; die Zeitung weiss, wohin', () => {
  const aus = [], k = new Kueche({ r: zufall(8), senden: (an, m) => aus.push(m) }), z = k.z; k.beitreten('a', 'A', 0); k.ausstatten({ bezahlt: ['mensa', stufe(naechsteStufe(ERSTE + 1)).ort] }); k.einstellen({ stufe: ERSTE - 1 }); k.los(); assert.equal(z.ort, 'chilbi'); k.beenden(false); assert.equal(z.ende.weiter, 'mensa');
  aus.length = 0; k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe, z.phase], ['mensa', 1, ERSTE, 'abend']); assert.ok(aus.some((m) => m.t === 'alles' && m.z.ort === 'mensa'), 'alle erfahren vom Umzug'); assert.ok(z.gef.kessel1 && z.gef.schale1 && !z.gef.pfanne1, 'in der Mensa stehen Kessel statt Pfannen');
  k.beenden(false); assert.equal(z.ende.weiter, null, 'noch ein Mittag am selben Ort'); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], ['mensa', 2, ERSTE + 1]);
  k.beenden(false); const dann = stufe(naechsteStufe(ERSTE + 1)); assert.equal(z.ende.weiter, dann.ort); k.befehl('a', { t: 'start' }); assert.equal(z.ort, dann.ort); assert.ok(!z.gef.kessel1, 'nach der Mensa sind die Kessel weg');
  if (dann.ort === FINALE) assert.ok(z.gef.pfanne1 && STATIONEN.teller);
});
