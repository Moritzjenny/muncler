// Ort 2, «Chilbi»: der Imbisswagen. Alles in Griffweite, die Gäste stehen an der Klappe und schauen zu, gegessen wird im Stehen vom Kartonteller.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, RAUM, PLAN, HINDERNISSE, freihalten, vorTuer, hinterTuer } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { FINALE, stufe, naechsteStufe, regeln, datenVon, gerichteVon, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper } from '../src/gemeinsam/form.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { pruefe, vorlage } from '../src/gemeinsam/wuensche.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger, richteAn } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ERSTE = 3;      // die Stufe der Laufbahn, auf der die Chilbi beginnt (Raststätte 1–2, Chilbi 3–4, Mensa 5–6)
/** Ein Imbisswagen mit n Köchen, Abend 1 oder 2. aus: alle Nachrichten. fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function chilbi(n = 1, abend = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: ERSTE - 1 + abend }); k.los(); k.plan.tusch = []; return { k, z: k.z, aus, fest, e: (name) => aus.filter((m) => m.e === name) };      // ohne Tusch: Den prüft eine eigene Prüfung
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const tu = (k, id, a, wer = 'p0') => { hin(k, id, wer); assert.ok(aktionen(k.z, k.z.sp[wer], id).some((x) => x.a === a), `${id}: «${a}» wird nicht angeboten (${aktionen(k.z, k.z.sp[wer], id).map((x) => x.a)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
let nr = 2e6;
const stueck = (zutat, o = {}) => ({ ...neuesStueck(nr++, zutat, 0), k: 0.9, b: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6], p: [0, 0.03, 0], ...o });
/** Senf (aus der ersten Flasche) oder Ketchup (zwei = aus der zweiten): n Kleckse in einer Reihe */
const kleckse = (n, zwei, z0 = 0) => Array.from({ length: n }, (_, i) => [i * 14 - n * 7, 30, z0, 20, ...(zwei ? [1] : [])]);
const karton = (teile = [], sauce = []) => ({ art: 'teller', teile, sauce, salz: 0, gruen: [] });
/** Der erste Gast steht an der Klappe und wartet auf sein Essen; sonst kommt heute keiner mehr */
function mitGast(abend = 1, samen = 7, gericht = 'bratwurst', wunsch = null, n = 1) {
  const m = chilbi(n, abend, samen), { k, z } = m; laufe(k, 60, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const gast = Object.values(z.gaeste).find((g) => g.zustand === 'wartet'); assert.ok(gast, 'ein Gast wartet an der Klappe');
  k.plan.gast = 1e9; for (const g of Object.values(z.gaeste)) if (g !== gast) { if (g.platz) z.gef[g.platz].gast = null; delete z.gaeste[g.id]; } Object.assign(gast, { gericht, wunsch }); delete gast.teile; m.aus.length = 0; return { ...m, gast, pass: gast.platz, s: z.sp.p0 };
}
const NACH_HINTEN = Math.PI, NACH_VORN = 0;      // im Wagen liegt die Klappe hinten (−z), auf dem Festplatz steht der Wagen vorne (+z)

test('Chilbi: Sie ist gebaut, kommt nach der Raststätte und hat ihre eigenen Regeln, Gerichte und Gäste', () => {
  const o = stufe(ERSTE); assert.deepEqual([o.ort, o.abend], ['chilbi', 1]); assert.equal(naechsteStufe(2), ERSTE, 'nach der zweiten Schicht an der Raststätte geht es an die Chilbi'); assert.equal(stufe(naechsteStufe(ERSTE)).ort, 'chilbi'); assert.equal(stufe(naechsteStufe(ERSTE + 1)).ort, 'mensa');
  const R = regeln('chilbi'), D = datenVon('chilbi'); assert.equal(R.ausgabe, 'klappe'); assert.ok(R.karton && R.wuensche && !R.wein && !R.hummer && !R.kontrolle && !R.kritiker);
  assert.deepEqual(gerichteVon('chilbi'), ['bratwurst', 'chilbipommes', 'zwiebelwurst']); assert.ok(gaesteVon('chilbi').length >= 8);
  for (const g of gerichteVon('chilbi')) { assert.ok(GERICHTE[g].sauce && GERICHTE[g].preis < 20); for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z], t.z); } assert.equal(GERICHTE.chilbipommes.tunke, 2, 'zu den Pommes gehört Ketchup'); assert.ok(ZUTATEN.buerli.fertig, 'das Bürli kommt fertig aus dem Korb');
  for (const [id, w] of Object.entries(D.WUENSCHE)) { assert.ok(w.leicht && w.was && w.tu && w.namen?.length >= 2, id); for (const g of [].concat(w.nur)) assert.ok(gerichteVon('chilbi').includes(g), `${id}: ${g}`); }
  for (const m of ['falschetunke', 'verbrannt', 'roh', 'fehlt', 'trockenteller']) assert.ok(D.MAKEL[m].was && D.MAKEL[m].namen?.length, `Makel ${m} hat hier einen Namen`);
  const { k, z } = chilbi(2); assert.deepEqual([z.ort, z.abend, z.stufe, z.phase], ['chilbi', 1, ERSTE, 'abend']); assert.deepEqual([...z.karte].sort(), ['bratwurst', 'chilbipommes']); amOrt('chilbi');
  assert.ok(z.gef.rost && z.gef.fritteuse && z.gef.pass1 && z.gef.pass2 && !z.gef.pfanne1 && !z.gef.kasse, 'ein Rost, eine Fritteuse, zwei Plätze an der Klappe, keine Kasse'); assert.ok(STATIONEN.rost.rost && PLAN.PFANNEN.includes('rost'), 'der Rost gilt als Pfanne');
  for (const s of Object.values(z.sp)) assert.ok(s.raum === 'k' && frei('k', s.x, s.z, 0.27), 'niemand steht zu Beginn in den Möbeln');
  assert.ok(!steht(z, 'zwiebel'), 'am ersten Abend gibt es keine Zwiebeln'); const zwei = chilbi(1, 2); assert.deepEqual([...zwei.z.karte].sort(), ['bratwurst', 'chilbipommes', 'zwiebelwurst']); assert.ok(steht(zwei.z, 'zwiebel'));
  k.beenden(false); assert.equal(z.ende.ort, 'chilbi'); assert.equal(z.ende.weiter, null, 'noch ein Abend am selben Ort'); zwei.k.ausstatten({ bezahlt: ['mensa'] }); zwei.k.beenden(false); assert.equal(zwei.z.ende.weiter, 'mensa'); amOrt(FINALE);
});

test('Chilbi: Der Wagen ist eng, die Klappe liegt über den beiden Pässen, und draussen steht niemand in den Möbeln', () => {
  amOrt('chilbi'); const K = RAUM.k, G = RAUM.s, L = PLAN.DURCH, S = PLAN.SCHIENE;
  assert.ok(K.x1 - K.x0 <= 5.2 && K.z1 - K.z0 <= 2.4, 'der Wagen ist klein'); const gang = (x) => { let a = 0; for (let zz = K.z0; zz <= K.z1; zz += 0.01) if (frei('k', x, zz, 0.01)) a += 0.01; return a; };
  for (const x of [-1.2, 0, 1.2]) assert.ok(gang(x) > 1.0 && gang(x) < 1.3, `der Gang ist gut einen Meter breit: Zwei kommen knapp aneinander vorbei (${gang(x).toFixed(2)} m bei ${x})`);
  assert.deepEqual([L.a, L.b, L.vor], ['z', 'x', -1], 'die Klappe liegt in der hinteren Wand des Wagens'); assert.equal(L.k, K.z0); assert.ok(L.s < G.z1 && Math.abs(L.s - (K.z0 - L.d)) < 1e-9, 'draussen steht der Wagen vorne im Bild'); assert.ok(L.y[0] >= STATIONEN.pass1.h && L.y[1] > 1.7);
  assert.deepEqual(Object.keys(S.platz), PLAN.PASS); assert.equal(S.kasse, undefined); assert.equal(S.tabletts, undefined);
  for (const p of PLAN.PASS) { const [x, zz] = S.platz[p], luke = Object.values(STATIONEN).find((s) => s.art === 'luke' && s.pass === p), st = STATIONEN[p]; assert.ok(luke && luke.x === st.x && Math.abs(luke.z + L.d - st.z) < 1e-9, `${p}: Pass und Luke sind dieselbe Theke`); assert.equal(x, st.x, 'der Gast steht seinem Pass gegenüber'); assert.ok(st.x > L.offen[0] && st.x < L.offen[1], 'unter der offenen Klappe'); assert.ok(zz < L.s - 0.3 && zz > L.s - 0.8 && frei('s', x, zz, 0.22), `${p}: Stehplatz`); }
  assert.ok(L.offen[1] < K.tuer - K.tuerBreite / 2, 'die Klappe endet vor der Tür'); assert.equal(K.tuer, G.tuer); assert.ok(K.tuerZ === K.z0 && G.tuerZ === G.z1 && !K.quer, 'die Tür führt hinten aus dem Wagen auf den Festplatz');
  for (const [x, zz] of [...[0, 1, 2, 3, 4, 5].map(S.schlange), ...S.herein, ...S.mitnehmen.slice(0, 2)]) assert.ok(frei('s', x, zz, 0.2), `Wegpunkt ${x}, ${zz} liegt in den Möbeln`);
  assert.equal(PLAN.TISCHE.length, 4); for (const t of PLAN.TISCHE) { const st = STATIONEN[t], [x, zz] = S.stehplatz(st.x, st.z); assert.ok(st.steh && st.h >= 0.85, `${t} ist ein Stehtisch`); assert.ok(frei('s', x, zz, 0.15) && Math.hypot(x - st.x, zz - st.z) < 0.7, `${t}: Stehplatz`); for (const p of [...S.zumSitz(x, zz), ...PLAN.hinaus(x, zz).slice(0, 2)]) assert.ok(frei('s', p[0], p[1], 0.15), `${t}: Weg ${p}`); }
  assert.ok(Object.values(STATIONEN).filter((s) => s.art === 'muell').map((s) => s.raum).sort().join('') === 'ks', 'ein Kübel im Wagen und einer draussen');
  for (const [a, c, e, g] of HINDERNISSE.s.eckig) assert.ok(e <= G.tuer - G.tuerBreite / 2 || a >= G.tuer + G.tuerBreite / 2 || g <= L.s, `vor der Tür steht draussen nichts (${[a, c, e, g]})`);
  const { k, z } = chilbi(2), s = z.sp.p0, a = vorTuer('k', 0.4); Object.assign(s, { raum: 'k', x: a.x, z: a.z, w: NACH_HINTEN }); k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 's'); assert.ok(Math.abs(s.x - G.tuer) < 0.3 && s.z < L.s && s.z > L.s - 1.2 && frei('s', s.x, s.z, 0.2), `steht draussen vor der Tür: ${s.x} ${s.z}`);
  const b = vorTuer('s', 0.4); Object.assign(s, { x: b.x, z: b.z, w: NACH_VORN }); k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 'k'); assert.ok(hinterTuer('k', s) > 0.3 && frei('k', s.x, s.z, 0.2), `steht wieder im Wagen: ${s.x} ${s.z}`);
  amOrt(FINALE);
});

test('Chilbi: Der Gast stellt sich an die Klappe, bestellt selbst, zahlt dort, isst am Stehtisch und wirft seinen Kartonteller selbst weg', () => {
  const { k, z, aus } = chilbi(1, 1, 5), robo = new Roboter(k, 'p0', { kennt: true }), weg = {}, geld = {}; amOrt('chilbi'); const S = PLAN.SCHIENE; let fertig = 0;
  for (let i = 0; i < 30 * 200 && z.phase === 'abend' && fertig < 2; i++) {
    k.schritt(1 / 30); robo.schritt(1 / 30); for (const m of aus.splice(0)) { if (m.t === 'frage') robo.frage(m); if (m.e === 'zahlt') geld[m.g] = (geld[m.g] || 0) + 1; if (m.e === 'bestellung') assert.equal(m.wer, undefined, 'niemand nimmt die Bestellung auf'); }
    for (const g of Object.values(z.gaeste)) {
      const l = (weg[g.id] ||= []); if (l.at(-1) !== g.zustand) l.push(g.zustand); assert.ok(!g.tablett, 'an der Chilbi gibt es keine Tabletts');
      if (g.zustand === 'wartet') { assert.deepEqual([g.x, g.z], S.platz[g.platz]); assert.equal(z.gef[g.platz].gast, g.id); assert.equal(g.w, 0, 'er schaut in den Wagen'); }
      if (g.zustand === 'isst') { const st = STATIONEN[g.tisch]; assert.equal(g.sitzt, false, 'er isst im Stehen'); assert.deepEqual([g.x, g.z], S.stehplatz(st.x, st.z).map((v) => Math.round(v * 1000) / 1000)); assert.ok(z.tische[g.tisch].gast === g.id && g.teller, 'mit seinem Teller am Stehtisch'); assert.notEqual(z.gef[g.platz]?.gast, g.id, 'der Platz an der Klappe ist wieder frei'); }
    }
    fertig = Object.values(weg).filter((l) => l.at(-1) === 'geht').length; assert.equal(z.gef.spuele.schmutzig, 0, 'Karton kommt nie in die Spüle'); assert.equal(z.stapel, datenVon('chilbi').ABEND.teller[1], 'und der Stapel geht nie aus');
  }
  const erster = Object.keys(weg)[0]; assert.deepEqual(weg[erster], ['kommt', 'wartet', 'schaut', 'zumPlatz', 'isst', 'geht']); assert.equal(geld[erster], 1, 'er zahlt genau einmal, gleich an der Klappe');
  assert.ok(z.geld > 0 && fertig >= 2); assert.ok(Object.values(z.tische).every((t) => !t.dreckig), 'allein räumt man nie ab: Jeder wirft seinen Teller selbst weg'); amOrt(FINALE);
});

test('Chilbi: Sind beide Plätze an der Klappe besetzt, stellt man sich an und rückt auf; mehr als die Schlange fasst, kommen nicht', () => {
  const { k, z } = chilbi(4, 1, 3), D = datenVon('chilbi'); amOrt('chilbi'); const S = PLAN.SCHIENE, hoechst = D.ABEND.tische[4];
  for (let i = 0; i < 12; i++) { k.plan.gast = 0; laufe(k, 3); } laufe(k, 6);
  const da = Object.values(z.gaeste), vorn = da.filter((g) => g.platz), hinten = da.filter((g) => g.zustand === 'ansteht'); assert.equal(da.length, hoechst, 'es kommen nur so viele, wie anstehen dürfen'); assert.equal(vorn.length, 2); assert.equal(hinten.length, hoechst - 2);
  hinten.forEach((g, i) => { const [x, zz] = S.schlange(i); assert.ok(Math.hypot(g.x - x, g.z - zz) < 0.1, `der ${i + 1}. in der Schlange steht an seinem Platz`); assert.ok(g.geduld < g.geduldMax, 'und wird langsam ungeduldig'); });
  const erster = hinten[0], weg = vorn[0], platz = weg.platz; z.gef[platz].gast = null; delete z.gaeste[weg.id]; k.plan.gast = 1e9; laufe(k, 8, () => erster.zustand === 'wartet');
  assert.equal(erster.platz, platz, 'der vorderste rückt an die Klappe'); assert.equal(erster.zustand, 'wartet'); assert.ok(Math.hypot(hinten[1].x - S.schlange(0)[0], hinten[1].z - S.schlange(0)[1]) < 0.4, 'und der nächste rückt auf'); amOrt(FINALE);
});

test('Chilbi: Ist kein Stehtisch frei, isst der Gast im Gehen; liegt es an liegen gelassenen Tellern, kostet jeder zweite einen halben Stern', () => {
  const serviert = (vorher) => { const m = mitGast(1, 9), { k, z, gast } = m; vorher(z); const sterne = z.sterne; gast.teller = karton([stueck('wurst'), stueck('buerli')], kleckse(8)); gast.zahlt = 10; gast.note = 8; k.zurKasse(gast); return { ...m, sterne }; };
  let a = serviert(() => {}); assert.equal(a.gast.zustand, 'zumPlatz'); assert.ok(a.gast.tisch && a.z.tische[a.gast.tisch].gast === a.gast.id, 'sonst geht er an einen freien Stehtisch'); assert.equal(a.z.gef[a.pass].gast, null); assert.equal(a.e('zahlt').length, 1);
  a = serviert((z) => { for (const t of Object.values(z.tische)) t.gast = 'x'; }); assert.equal(a.gast.zustand, 'geht'); assert.ok(a.gast.mit && a.gast.teller, 'er nimmt seinen Teller mit'); assert.equal(a.z.sterne, a.sterne, 'alle Tische besetzt: Dafür kann die Küche nichts'); assert.equal(a.e('zahlt').length, 1); assert.equal(a.z.gef.spuele.schmutzig, 0);
  a = serviert((z) => { for (const t of Object.values(z.tische)) t.dreckig = true; }); assert.equal(a.gast.zustand, 'geht'); assert.equal(a.z.sterne, a.sterne, 'der erste schimpft nur'); assert.ok(a.e('sagt').some((m) => datenVon('chilbi').KLAPPE.vollSagt.includes(m.text)), 'er sagt, woran es liegt');
  const zweiter = { ...a.gast, id: 'g2', zahlt: 10, platz: null }; a.z.gaeste.g2 = zweiter; a.k.zurKasse(zweiter); assert.equal(a.z.sterne, a.sterne - 1, 'beim zweiten kostet es einen halben Stern'); assert.ok(a.e('stern').some((m) => /Stehtisch/.test(m.warum)));
  laufe(a.k, 30, () => !a.z.gaeste[a.gast.id]); assert.ok(!a.z.gaeste[a.gast.id], 'er geht vom Platz'); amOrt(FINALE);
});

test('Chilbi: Wer am Stehtisch fertig ist, lässt bei vielen Köchen seinen Kartonteller liegen. Der kommt in den Kübel, nie in die Spüle', () => {
  const m = mitGast(1, 9, 'bratwurst', null, 4), { k, z, gast, s } = m; amOrt('chilbi'); gast.teller = karton([stueck('wurst')], kleckse(8)); gast.zahlt = 10; gast.note = 8; k.zurKasse(gast); laufe(k, 20, () => gast.zustand === 'isst'); assert.equal(gast.zustand, 'isst'); const tisch = gast.tisch;
  laufe(k, 40, () => !z.gaeste[gast.id]); assert.equal(z.tische[tisch].dreckig, true, 'zu viert bleibt der Teller liegen'); assert.equal(z.tische[tisch].gast, null);
  assert.equal(hinweis(z, s), null, 'solange genug Stehtische frei sind, schickt der Pfeil niemanden zum Abräumen'); const andere = PLAN.TISCHE.filter((id) => id !== tisch).slice(1); for (const id of andere) z.tische[id].gast = 'jemand';
  assert.deepEqual(hinweis(z, s) && [hinweis(z, s).ziel, hinweis(z, s).a], [tisch, 'abraeumen'], 'wird es eng, schon'); for (const id of andere) z.tische[id].gast = null; tu(k, tisch, 'abraeumen'); assert.deepEqual(s.hand, { art: 'teller', dreckig: true, anzahl: 1, teile: [], sauce: [] }); assert.equal(z.tische[tisch].dreckig, false);
  assert.deepEqual([hinweis(z, s).ziel, hinweis(z, s).a], ['kuebel', 'weg'], 'draussen in den Kübel auf dem Festplatz'); hin(k, 'spuele'); assert.deepEqual(aktionen(z, s, 'spuele'), [], 'die Spüle nimmt keinen Karton'); assert.deepEqual([hinweis(z, s).ziel, hinweis(z, s).a], ['muell', 'weg'], 'im Wagen in den Kübel im Wagen');
  tu(k, 'kuebel', 'weg'); assert.equal(s.hand, null); assert.equal(z.gef.spuele.schmutzig, 0);
  tu(k, 'teller', 'nehmen'); tu(k, 'teller', 'zurueck'); tu(k, 'teller', 'nehmen'); assert.equal(z.stapel, datenVon('chilbi').ABEND.teller[4], 'Kartonteller gehen nie aus'); s.hand.teile.push(stueck('wurst')); s.hand.sauce = kleckse(12);
  k.fallen(s, s.hand, s.x, s.z); s.hand = null; assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'scherben').length, 0, 'Karton zerbricht nicht'); assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'stuecke').length, 1, 'die Wurst liegt am Boden'); assert.equal(Object.keys(z.pfuetzen).length, 1, 'mit dem Senf'); assert.equal(k.plan.ersatz.length, 0, 'und Nachschub braucht es keinen');
  s.hand = karton([stueck('wurst')], kleckse(3)); tu(k, 'muell', 'weg'); assert.equal(s.hand, null, 'ein verpatzter Teller fliegt samt Karton in den Kübel'); amOrt(FINALE);
});

/** Etwas zu essen in der Hand, zum Werfen */
const pommes = () => ({ art: 'stuecke', teile: [stueck('kartoffel')] });
test('Chilbi: Was man durch die Klappe wirft, fliegt auf dem Festplatz weiter und umgekehrt; daneben, darunter und darüber ist die Wand des Wagens', () => {
  amOrt('chilbi'); const L = PLAN.DURCH, K = RAUM.k, G = RAUM.s;
  const wirf = (x, zz, w, raum = 'k') => { const m = chilbi(1), z = m.z; m.k.plan.gast = 1e9; Object.assign(z.sp.p0, { raum, x, z: zz, hand: pommes() }); m.k.befehl('p0', { t: 'wurf', w }); assert.equal(z.sp.p0.hand, null); const spur = []; for (let i = 0; i < 90 && m.k.fluege.length; i++) { m.k.schritt(1 / 30); if (m.k.fluege[0]) spur.push({ ...m.k.fluege[0] }); } return { ...m, spur, liegt: Object.values(z.boden).filter((b) => b.ding.art === 'stuecke') }; };
  let a = wirf(0.4, 0, NACH_HINTEN); assert.equal(a.e('durchreiche').length, 1, 'einmal hindurch'); assert.equal(a.e('durchreiche')[0].raum, 's'); assert.equal(a.liegt.length, 1); assert.equal(a.liegt[0].raum, 's', 'die Kartoffel liegt auf dem Festplatz'); assert.ok(a.liegt[0].z < L.s - 0.5 && a.liegt[0].z > G.z0, `vor dem Wagen am Boden (${a.liegt[0].z})`);
  const vor = a.spur.filter((f) => f.raum === 'k').at(-1), nach = a.spur.find((f) => f.raum === 's'); assert.ok(Math.abs(nach.z + L.d - vor.z) < 0.4 && Math.abs(nach.x - vor.x) < 0.01 && Math.abs(nach.y - vor.y) < 0.2, `draussen fliegt sie dort weiter, wo sie im Wagen verschwand (${vor.z} → ${nach.z})`); assert.ok(nach.vz < -3, 'mit vollem Schwung'); assert.ok(a.spur.every((f) => f.raum === 'k' || f.z < L.s), 'nie im Wagen drin');
  a = wirf(1.33, 0, NACH_HINTEN); assert.equal(a.e('durchreiche').length, 0, 'zwischen Klappe und Tür ist Wand'); assert.ok(a.spur.every((f) => f.raum === 'k') && a.spur.some((f) => f.vz > 0), 'dort prallt es zurück');
  a = wirf(0.4, 0, NACH_VORN); assert.equal(a.e('durchreiche').length, 0, 'die andere Wand des Wagens ist zu'); assert.equal(a.liegt[0]?.raum ?? 'k', 'k');
  const flug = (f) => { const m = chilbi(1); m.k.plan.gast = 1e9; Object.assign(m.z.sp.p0, { raum: f.raum === 'k' ? 's' : 'k', x: -2, z: 0.3 }); m.k.fluege.push({ id: m.k.id(), ding: pommes(), vx: 0, vy: 0, von: 'p0', t: 1, ...f }); const raeume = new Set(), spur = []; for (let i = 0; i < 90 && m.k.fluege.length; i++) { m.k.schritt(1 / 30); if (m.k.fluege[0]) { raeume.add(m.k.fluege[0].raum); spur.push({ ...m.k.fluege[0] }); } } return { ...m, raeume, spur, liegt: Object.values(m.z.boden).filter((b) => b.ding.art === 'stuecke') }; };
  a = flug({ raum: 'k', x: 0.4, y: L.y[0] - 0.15, z: K.z0 + 0.5, vz: -4 }); assert.equal(a.e('durchreiche').length, 0, 'unter der Klappe ist die Theke'); assert.equal(a.liegt[0].raum, 'k');
  a = flug({ raum: 'k', x: 0.4, y: L.y[1] + 0.05, z: K.z0 + 0.5, vz: -4, vy: 1.2 }); assert.equal(a.e('durchreiche').length, 0, 'über der Klappe ist Wand'); assert.ok(!a.raeume.has('s'));
  a = flug({ raum: 'k', x: 0.4, y: (L.y[0] + L.y[1]) / 2, z: K.z0 + 0.5, vz: -4 }); assert.equal(a.e('durchreiche').length, 1, 'dazwischen geht es hindurch'); assert.equal(a.liegt[0].raum, 's');
  a = wirf(0.4, L.s - 0.8, NACH_VORN, 's'); assert.equal(a.e('durchreiche').length, 1, 'vom Festplatz geht es auch in den Wagen'); assert.equal(a.e('durchreiche')[0].raum, 'k'); assert.equal(a.liegt[0].raum, 'k'); assert.ok(a.spur.every((f) => f.raum === 's' || f.z > K.z0), 'und kommt an der Klappe heraus');
  a = wirf(-2.2, L.s - 0.8, NACH_VORN, 's'); assert.equal(a.e('durchreiche').length, 0, 'neben der Klappe prallt es draussen an der Wagenwand ab'); assert.ok(a.spur.every((f) => f.raum === 's' && f.z <= L.s) && a.spur.some((f) => f.vz < 0));
  a = wirf(-3.6, L.s - 0.8, NACH_VORN, 's'); assert.ok(a.spur.some((f) => f.z > L.s + 0.1), 'neben dem Wagen fliegt es weiter'); assert.ok(a.z.sp.p0.hand?.art === 'stuecke' || a.liegt[0].raum === 's', 'und bleibt auf dem Festplatz (oder landet wieder in der Hand)');
  a = wirf(K.tuer, L.s - 0.8, NACH_VORN, 's'); assert.equal(a.e('durchreiche').length, 0); assert.equal(a.e('tuer').length, 1, 'und durch die Tür des Wagens fliegt es wie überall'); assert.ok(a.liegt[0]?.raum === 'k' || a.e('treffer').length === 1, 'es landet im Wagen (vielleicht gleich im Kübel neben der Tür)');
  a = wirf(K.tuer, 0, NACH_HINTEN); assert.equal(a.e('durchreiche').length, 0); assert.equal(a.e('tuer').length, 1); assert.ok(a.liegt[0]?.raum === 's' || a.e('treffer').length === 1); amOrt(FINALE);
});

test('Chilbi: Wer an der Klappe steht, bekommt ab, was hinausfliegt; und ein Kollege passt auch durch die Klappe', () => {
  const { k, z, gast, s, e } = mitGast(1, 7); amOrt('chilbi'); Object.assign(s, { raum: 'k', x: gast.x, z: 0, hand: pommes() }); k.befehl('p0', { t: 'wurf', w: NACH_HINTEN }); laufe(k, 4, () => !k.fluege.length);
  assert.ok(e('durchreiche').length >= 1 && e('durchreiche')[0].raum === 's', 'es fliegt hinaus'); assert.equal(e('gasttreffer')[0]?.g, gast.id, 'der Gast vor der Klappe hat es abbekommen'); assert.ok(z.gaeste[gast.id] && gast.zustand !== 'geht', 'und bleibt trotzdem'); assert.equal(e('wurf').filter((m) => m.gast === gast.id).length, 1, 'er wirft es zurück in den Wagen'); assert.ok(e('sagt').length >= 1, 'und sagt etwas dazu');
  const m = chilbi(2), a = m.z.sp.p0, b = m.z.sp.p1; m.k.plan.gast = 1e9; Object.assign(a, { raum: 'k', x: 0.3, z: 0.1 }); Object.assign(b, { raum: 'k', x: 0.3, z: -0.2 }); m.k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(b.traeger, 'p0'); m.k.befehl('p0', { t: 'wurf', w: NACH_HINTEN }); assert.equal(m.e('kreisch').length, 1, 'wer im Wagen Kollegen wirft, dem schaut der ganze Platz zu'); laufe(m.k, 4);
  assert.equal(m.e('durchreiche').length, 1); assert.ok(m.e('durchreiche')[0].person); assert.equal(b.raum, 's', 'der Kollege liegt draussen'); assert.ok(b.z < PLAN.DURCH.s && frei('s', b.x, b.z, 0.2) && !b.fliegt && !b.traeger, `auf dem Festplatz (${b.x} ${b.z})`); amOrt(FINALE);
});

test('Chilbi: Wer an der Klappe steht, sieht das Feuer im Wagen, ausser ein Koch steht davor', () => {
  const K = datenVon('chilbi').KLAPPE, klappe = (m) => m.e('stern').filter((x) => /Klappe/.test(x.warum));
  let m = mitGast(1, 7), { k, z, gast, s } = m; amOrt('chilbi'); Object.assign(s, { raum: 'k', x: 1.5, z: 0 }); laufe(k, 2); assert.equal(m.e('klappeSieht').length, 0, 'ohne Feuer gibt es nichts zu sehen');
  let sterne = z.sterne, geduld = gast.geduld; k.anzuenden('rost'); laufe(k, K.zeit * 0.6); assert.equal(m.e('klappeSieht').length, 0, 'er braucht einen Moment'); laufe(k, K.zeit * 0.6);
  assert.deepEqual(m.e('klappeSieht').map((x) => [x.g, x.z]), [[gast.id, 'rost']]); assert.equal(klappe(m).length, 1); assert.equal(klappe(m)[0].n, -K.sterne); assert.ok(z.sterne <= sterne - K.sterne); assert.ok(gast.geduld < geduld - gast.geduldMax * K.geduld * 0.9, 'das kostet Geduld'); assert.equal(gast.abzug, K.abzug, 'und Trinkgeld');
  assert.ok(m.e('sagt').some((x) => K.sagt.includes(x.text)), 'er sagt es laut'); laufe(k, 3); assert.equal(m.e('klappeSieht').length, 1, 'über dasselbe Feuer erschrickt er nur einmal');
  z.gef.rost.feuer = 0; laufe(k, 0.2); k.anzuenden('fritteuse'); laufe(k, K.zeit + 0.3); assert.deepEqual(m.e('klappeSieht').map((x) => x.z), ['rost', 'fritteuse'], 'die Fritteuse sieht er genauso'); assert.equal(klappe(m).length, 2);
  m = mitGast(1, 7); ({ k, z, gast, s } = m); Object.assign(s, { raum: 'k', x: -1.4, z: -0.14 }); assert.ok(frei('k', s.x, s.z, 0.27), 'der Koch steht im Gang vor dem Rost'); sterne = z.sterne; k.anzuenden('rost'); laufe(k, 3);
  assert.equal(m.e('klappeSieht').length, 0, 'steht ein Koch in der Sichtlinie, merkt der Gast nichts'); assert.equal(klappe(m).length, 0); assert.ok(m.e('deckt').some((x) => x.wer === 'p0'), 'und der Koch weiss, dass er deckt'); assert.equal(gast.abzug || 0, 0);
  s.liegt = 3; laufe(k, K.zeit + 0.3); assert.equal(m.e('klappeSieht').length, 1, 'liegt er am Boden, deckt er nichts mehr');
  for (const platz of ['pass1', 'pass2']) { m = mitGast(1, 7); ({ k, z, gast, s } = m); if (gast.platz !== platz) { z.gef[gast.platz].gast = null; Object.assign(gast, { platz, x: STATIONEN[platz].x }); z.gef[platz].gast = gast.id; } Object.assign(s, { raum: 'k', x: -1.49, z: -0.26 }); assert.ok(frei('k', s.x, s.z, 0.27), 'die Ecke vor der Fritteuse ist frei'); k.anzuenden('fritteuse'); laufe(k, 3); assert.equal(m.e('klappeSieht').length, 0, `wer in der Ecke an der Fritteuse steht, deckt auch sie (${platz})`); }
  m = mitGast(1, 7); ({ k, z, gast, s } = m); const zweiter = { ...gast, id: 'g2', name: 'Zweiter', platz: 'pass2', x: STATIONEN.pass2.x, blickt: undefined }; if (gast.platz === 'pass2') Object.assign(zweiter, { platz: 'pass1', x: STATIONEN.pass1.x }); z.gaeste.g2 = zweiter; z.gef[zweiter.platz].gast = 'g2';
  Object.assign(s, { raum: 'k', x: 1.5, z: 0 }); k.anzuenden('rost'); laufe(k, K.zeit + 0.4); assert.equal(m.e('klappeSieht').length, 2, 'stehen zwei an der Klappe, sehen es beide'); assert.equal(klappe(m).length, 1, 'aber ein Feuer kostet nur einmal einen halben Stern'); assert.equal(zweiter.abzug, K.abzug); amOrt(FINALE);
});

test('Chilbi: Die Blasmusik zählt an, dann kommt der Tusch. Was auf dem Rost liegt und keiner festhält, dreht sich, und manchmal hüpft ein Stück herunter', () => {
  const T = datenVon('chilbi').TUSCH, roh = new Kueche({ r: zufall(4), senden() {} }); roh.beitreten('a', 'A', 0); roh.einstellen({ stufe: ERSTE + 1 }); roh.los();
  assert.equal(roh.plan.tusch.length, T.zeiten[2].length, 'am zweiten Abend spielt die Musik öfter'); roh.plan.tusch.forEach((t, i) => assert.ok(Math.abs(t - T.zeiten[2][i]) <= T.streuung && t > T.vor + 5, `Tusch ${i + 1} kommt ungefähr zur geplanten Zeit`)); assert.ok(T.zeiten[1].length < T.zeiten[2].length);
  const { k, z, e, fest } = chilbi(1), rost = z.gef.rost, liegt = () => Object.values(z.boden).filter((b) => b.ding.art === 'stuecke'); k.plan.gast = 1e9; Object.assign(z.sp.p0, { raum: 'k', x: 1.5, z: 0 });
  rost.teile = [stueck('wurst', { p: [-0.05, 0.02, 0] }), stueck('wurst', { p: [0.05, 0.02, 0] })]; k.plan.tusch = [z.t + T.vor + 1]; laufe(k, 1.5); assert.deepEqual(e('tusch').map((x) => x.in), [T.vor], 'erst wird angezählt'); assert.deepEqual(rost.teile.map((t) => t.q), [[0, 0, 0, 1], [0, 0, 0, 1]], 'noch liegt alles ruhig');
  fest.r = 0.99; laufe(k, T.vor); fest.r = null; assert.deepEqual(e('tusch').map((x) => x.in), [T.vor, 0]); assert.equal(rost.teile.length, 2); assert.ok(rost.teile.every((t) => Math.abs(t.q[3]) < 0.9), 'beide Würste haben sich gedreht'); assert.equal(rost.setzen, 'p0'); assert.equal(liegt().length, 0); assert.equal(k.zahlen.tusch, 1);
  k.plan.tusch = [z.t + 0.2]; fest.r = 0; laufe(k, 0.5); fest.r = null; assert.equal(rost.teile.length, 1, 'eine Wurst ist vom Rost gehüpft'); assert.equal(liegt().length, 1); assert.equal(liegt()[0].raum, 'k'); assert.ok(frei('k', liegt()[0].x, liegt()[0].z, 0.1), 'sie liegt im Gang'); assert.equal(k.zahlen.tusch, 2);
  const q = JSON.stringify(rost.teile.map((t) => t.q)); rost.wer = 'p0'; k.plan.tusch = [z.t + 0.2]; fest.r = 0; laufe(k, 0.5); fest.r = null; assert.equal(JSON.stringify(rost.teile.map((t) => t.q)), q, 'wer am Rost steht, hält alles fest'); rost.wer = null; assert.equal(e('tusch').filter((x) => !x.in).length, 3, 'zu hören ist der Tusch trotzdem'); assert.equal(k.zahlen.tusch, 2);
  k.plan.tusch = [z.t + 0.2]; laufe(k, 0.5); assert.equal(k.plan.tusch.length, 0); laufe(k, 5); assert.equal(e('tusch').filter((x) => !x.in).length, 4, 'danach ist Ruhe');
});

test('Chilbi: Senf zur Wurst, Ketchup zu den Pommes. Die falsche Flasche fällt auf, und für «beides» und die Schlangenlinie braucht es die richtige', () => {
  amOrt('chilbi'); const wurst = (sauce) => karton([stueck('wurst', { k: 0.8, p: [0, 0.02, 0.08] }), stueck('buerli', { k: 0, b: [0, 0, 0, 0, 0, 0], p: [0.1, 0.03, -0.1] })], sauce), arten = (t, g) => makel(t, typeof g === 'string' ? { gericht: g } : g).filter((m) => m.sichtbar).map((m) => m.art);
  assert.deepEqual(arten(wurst(kleckse(8)), 'bratwurst'), [], 'Wurst mit Senf: tadellos'); assert.deepEqual(arten(wurst(kleckse(8, true)), 'bratwurst'), ['falschetunke'], 'Wurst mit Ketchup'); assert.deepEqual(arten(wurst([...kleckse(8), ...kleckse(2, true, 40)]), 'bratwurst'), [], 'zwei Spritzer daneben sieht keiner');
  assert.deepEqual(arten(wurst([]), 'bratwurst'), ['trockenteller']); assert.deepEqual(arten(wurst([]), { gericht: 'bratwurst', wunsch: 'ohnesauce' }), []); assert.deepEqual(arten(wurst(kleckse(8)), { gericht: 'bratwurst', wunsch: 'ohnesauce' }), ['wunsch']);
  const pt = (sauce) => karton(Array.from({ length: 8 }, (_, i) => stueck('kartoffel', { k: 0.8, p: [Math.cos(i) * 0.1, 0.02, Math.sin(i) * 0.1] })), sauce), ohneKlotz = (l) => l.filter((x) => x !== 'klotz');      // die Kartoffeln hier sind ganz: Das ist eine andere Geschichte
  assert.deepEqual(ohneKlotz(arten(pt(kleckse(8, true)), 'chilbipommes')), []); assert.deepEqual(ohneKlotz(arten(pt(kleckse(8)), 'chilbipommes')), ['falschetunke'], 'Pommes mit Senf');
  const beides = { gericht: 'bratwurst', wunsch: 'beides' }; assert.deepEqual(arten(wurst([...kleckse(4), ...kleckse(4, true, 40)]), beides), []); assert.deepEqual(arten(wurst(kleckse(8)), beides), ['wunsch']); assert.equal(pruefe(wurst(kleckse(8)), beides).text, 'der Ketchup fehlt'); assert.equal(pruefe(wurst(kleckse(8, true)), beides).text, 'der Senf fehlt'); assert.equal(pruefe(wurst([...kleckse(3), ...kleckse(3, true, 40)]), beides).ok, true);
  const v = vorlage('welle'); assert.ok(v.length >= 12 && v.some(([, zz]) => zz > 0.025) && v.some(([, zz]) => zz < -0.025) && v.at(-1)[0] - v[0][0] > 0.25, 'die Schlangenlinie geht quer über den Teller und schlägt nach beiden Seiten aus');
  for (const [gericht, wunsch] of [['bratwurst', 'welle'], ['bratwurst', 'beides'], ['chilbipommes', 'beides'], ['chilbipommes', 'see'], ['bratwurst', 'ohnesauce'], ['bratwurst', null], ['chilbipommes', null]]) { const g = { gericht, wunsch, zeichen: 'A' }, t = gericht === 'chilbipommes' ? pt([]) : wurst([]), e = richteAn(t, g); t.sauce = e.sauce; t.gruen = e.gruen; assert.deepEqual(ohneKlotz(arten(t, g)), [], `der Blechkoch richtet ${gericht} mit Wunsch «${wunsch}» richtig an`); }
  const { k, z, s, pass } = mitGast(1, 7); z.gef[pass].teller = wurst([]); hin(k, pass); k.befehl('p0', { t: 'mini', z: pass, an: true }); assert.equal(s.mini, pass);
  k.befehl('p0', { t: 'stand', z: pass, teile: [], sauce: [[0, 30, 0, 20], [10, 30, 0, 20, 1], [20, 30, 0, 20, 0], [30, 30, 0, 20, 7], [1, 2, 3], [1, 2, 3, 4, 5, 6]], gruen: [], salz: 0 });
  assert.deepEqual(z.gef[pass].teller.sauce, [[0, 30, 0, 20], [10, 30, 0, 20, 1], [20, 30, 0, 20], [30, 30, 0, 20, 1]], 'der Server merkt sich je Klecks, aus welcher Flasche er kam, und sonst nichts'); amOrt(FINALE);
  const r = new Kueche({ r: zufall(5), senden() {} }); r.beitreten('p0', 'A', 0); r.einstellen({ stufe: 1 }); r.los(); amOrt('ausfahrt'); r.z.gef.pass1.teller = karton([stueck('wurst')]); const st = STATIONEN.pass1; Object.assign(r.z.sp.p0, { raum: 'k', x: st.x - 0.7, z: st.z }); r.befehl('p0', { t: 'mini', z: 'pass1', an: true }); assert.equal(r.z.sp.p0.mini, 'pass1');
  r.befehl('p0', { t: 'stand', z: 'pass1', teile: [], sauce: [[0, 30, 0, 20], [10, 30, 0, 20, 1]], gruen: [], salz: 0 }); assert.deepEqual(r.z.gef.pass1.teller.sauce, [[0, 30, 0, 20]], 'an der Raststätte gibt es nur eine Flasche'); amOrt(FINALE);
});

for (const n of [1, 2, 3, 4]) for (const abend of [1, 2]) for (const samen of [101, 1078]) test(`Chilbi: ${n} Blechkoch/-köche, Abend ${abend}, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: ERSTE - 1 + abend }); assert.equal(k.z.ort, 'chilbi'); assert.equal(k.z.abend, abend);
  assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', ')); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false);
  assert.ok(ende.bedient >= [0, 7, 11, 14, 16][n], `bedient: ${ende.bedient}`); assert.ok(ende.sterne >= 8, `Sterne: ${ende.sterne}`); assert.ok(ende.bedient > ende.gegangen * 3); assert.equal(k.z.gef.spuele.schmutzig, 0, 'kein Karton in der Spüle');
});

test('Chilbi: Auch Anfänger bringen beide Abende zu Ende, und der Wagen bleibt offen', () => {
  for (const [n, abend, samen, stur] of [[1, 1, 11, false], [2, 2, 12, false], [1, 2, 13, true], [3, 1, 14, false]]) { const { k, hang, ende } = spiele(n, 1, samen, Anfaenger, { stufe: ERSTE - 1 + abend, stur }); assert.equal(k.z.ort, 'chilbi'); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(ende.zu, false, `${n} Anfänger, Abend ${abend}: Der Wagen bleibt offen`); assert.ok(ende.bedient >= 4 && ende.sterne >= 5, `${n} Anfänger, Abend ${abend}: bedient ${ende.bedient}, Sterne ${ende.sterne}`); }
});

test('Laufbahn: Von der Raststätte geht es an die Chilbi; die Küche zieht um, und statt Pfannen steht dort der Rost', () => {
  const aus = [], k = new Kueche({ r: zufall(8), senden: (an, m) => aus.push(m) }), z = k.z; k.beitreten('a', 'A', 0); k.ausstatten({ bezahlt: ['chilbi', 'mensa'] }); k.einstellen({ stufe: 2 }); k.los(); assert.equal(z.ort, 'ausfahrt'); k.beenden(false); assert.equal(z.ende.weiter, 'chilbi');
  aus.length = 0; k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe, z.phase], ['chilbi', 1, ERSTE, 'abend']); assert.ok(aus.some((m) => m.t === 'alles' && m.z.ort === 'chilbi'), 'alle erfahren vom Umzug'); assert.ok(z.gef.rost && !z.gef.pfanne1 && !z.gef.kasse && !z.car, 'an der Chilbi gibt es weder Pfannen noch Kasse noch Reisecar');
  k.beenden(false); assert.equal(z.ende.weiter, null); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], ['chilbi', 2, ERSTE + 1]); k.beenden(false); assert.equal(z.ende.weiter, 'mensa'); k.befehl('a', { t: 'start' }); assert.equal(z.ort, 'mensa'); assert.ok(!z.gef.rost && z.gef.kessel1, 'in der Mensa ist der Rost weg');
});
