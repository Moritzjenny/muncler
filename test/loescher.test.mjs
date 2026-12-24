// Der Feuerlöscher spritzt: auf Feuer, Kollegen, Gäste und Teller. Mit Schaum im Gesicht sieht der Gast weder Teller noch Preis (src/gemeinsam/loescher.js, schaum.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import * as D from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, regeln, datenVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { amOrt, PLAN, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, bestesZiel, plagbar } from '../src/gemeinsam/aktionen.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { griff, feilKnopf, schreck, droht, nochWert, erschreckt } from '../src/gemeinsam/feilschen.js';
import { zusatz } from '../src/gemeinsam/luxus.js';
import { brennt, flammbar } from '../src/gemeinsam/brenner.js';
import { makel, sicht } from '../src/gemeinsam/sicht.js';
import { schaumKugeln, KUGELN } from '../src/gemeinsam/schaum.js';
import { tank, spritzKnopf, kannSpritzen, zahlwort, schaumZeile } from '../src/gemeinsam/loescher.js';
import { franken } from '../src/gemeinsam/anzahlung.js';
import { Roboter } from './hilfe/roboter.mjs';
import { teller, scheiben } from './hilfe/teller.mjs';
import { Loescherbild } from '../src/spiel/loescherbild.js';

const L = D.LOESCHER, F = D.FEILSCHEN, zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30, HIER = LEITER.map((o) => o.id), nah = (a, b, e = 0.05) => Math.abs(a - b) < e;
/** Eine Küche. n Köche, fest.n zählt, wie oft sie würfelt */
function kueche({ ort = 'ausfahrt', stufe = 0, abend = 2, geraete = [], n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null, n: 0 }, zf = zufall(samen), k = new Kueche({ r: () => (fest.n++, fest.r ?? zf()), senden: (an, m) => aus.push({ an, ...m }) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen(stufe ? { stufe } : { ort, abend, stufe: 0 }); k.los(); return { k, z: k.z, s: k.z.sp.p0, o: k.z.sp.p1, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagt: () => aus.filter((m) => m.e === 'sagt').at(-1)?.text };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
/** Den Koch vor eine Station stellen, irgendwo, wo Platz ist, und hinschauen lassen */
function hin(x, id, s = x.s) { const q = STATIONEN[id]; for (let w = 0; w < 6.3; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p, w: Math.atan2(q.x - p.x, q.z - p.z) }); } assert.fail('kein Platz vor ' + id); }
/** Ein Gast, der aufs Essen wartet. Der erste Koch nimmt die Bestellung auf */
function gast(x, figur = 'x') { const { k, z } = x; let g; if (z.zwoelf > 1) z.zwoelf = 0.1; laufe(k, 90, () => { const b = Object.values(z.gaeste).find((o) => o.zustand === 'bestellen' && o.tisch); if (b) { hin(x, b.tisch); k.befehl('p0', { t: 'tun', z: b.tisch, a: 'bestellung' }); } return (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil)); }); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; Object.assign(g, { figur, durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
/** Der Teller steht vor ihm, ohne Frage. nerven: 99, wenn er nicht umfallen soll */
function serviert(x, g, t = teller(g.gericht), nerven = 1) { x.s.hand = t; x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; g.feil.nerven = nerven; return g.feil; }
const wohin = (g) => (g.schiene && !g.sitzt ? g.platz : g.tisch);
/** Vor den Gast (oder seinen Teller), den Löscher in der Hand, und genau zu ihm hinschauen. Liefert die Neigung zum Gesicht und zum Teller */
function davor(x, g, s = x.s) {
  hin(x, wohin(g), s); const st = STATIONEN[wohin(g)], q = PLAN.DURCH; if (st.raum === 'k' && q) { s.x = q.a === 'x' ? st.x - q.vor * 0.5 : st.x; s.z = q.a === 'x' ? st.z : st.z - q.vor * 0.5; } else { s.x = st.x; s.z = st.z + 0.92; }
  const p = zu(g, s); s.w = Math.atan2(p.x - s.x, p.z - s.z); s.hand = { art: 'loescher' }; x.z.geraete.loescher = false; return { gesicht: Math.atan2(0.95 - 1.36, Math.hypot(p.x - s.x, p.z - s.z)), teller: Math.atan2(0.74 - 1.36, Math.hypot(st.x - s.x, st.z - s.z)) };
}
/** Wo er steht, in den Massen des Raums, in dem dieser Koch ist */
function zu(g, s) { const q = PLAN.DURCH; return g.raum === s.raum || !q ? g : { x: g.x + (q.a === 'x' ? q.d : 0), z: g.z + (q.a === 'z' ? q.d : 0) }; }
/** Die Taste so lange gedrückt halten: Der Browser schickt alle 0.16 s, wohin gezielt wird. n: Neigung (Ich-Sicht) */
function spritz(x, sek, { s = x.s, n, w, bis = () => false, los = true } = {}) { for (let i = 0; i < sek * 30 && !bis(); i++) { if (i % 5 === 0) x.k.befehl(s.id, { t: 'spritzen', w: w ?? s.w, ...(n !== undefined && { n }) }); x.k.schritt(DT); } if (los) x.k.befehl(s.id, { t: 'spritzen', aus: true }); }
/** Wo der Löscher ist: genau an einem Ort */
const wo = ({ z, k }) => [...(z.geraete.loescher ? ['wand'] : []), ...Object.values(z.sp).filter((s) => s.hand?.art === 'loescher').map((s) => 'hand ' + s.id), ...Object.values(z.boden).filter((b) => b.ding.art === 'loescher').map(() => 'boden'), ...k.fluege.filter((f) => f.ding.art === 'loescher').map(() => 'fliegt')];
const schwarz = (gericht) => { const t = teller(gericht); for (const x of t.teile) x.b = Array(6).fill(2.6); return t; };
/** Ein Teller mit einem verkohlten Stück in der Mitte, und genau so viel Schaum, dass er es nicht sieht, wohl aber, dass etwas zu essen daliegt */
function zugedeckt(gericht) { const t = teller(gericht), [m] = [...t.teile].sort((a, b) => Math.hypot(a.p[0], a.p[2]) - Math.hypot(b.p[0], b.p[2])); m.b = Array(6).fill(2.6); m.p = [0, 0.03, -0.01]; for (let s = 0.2; s < 1; s += 0.05) { const l = makel({ ...t, schaum: s }, gericht); if (l.some((x) => x.art === 'verbrannt' && !x.sichtbar) && !l.some((x) => x.sichtbar)) return { ...t, schaum: s }; } assert.fail('lässt sich nicht zudecken: ' + gericht); }

// ---------- Tank, Knopf, Reichweite ----------
test('Er hängt an jedem Ort voll an der Wand, und wer ihn in der Hand hat, darf spritzen', () => {
  for (const ort of HIER) {
    const x = kueche({ ort }); assert.deepEqual([wo(x), tank(x.z)], [['wand'], 1], ort); hin(x, 'loescher'); x.k.befehl('p0', { t: 'tun', z: 'loescher', a: 'nehmen' }); assert.deepEqual(wo(x), ['hand p0'], ort); assert.ok(kannSpritzen(x.z, x.s), ort);
    assert.equal(spritzKnopf(x.z, x.s, bestesZiel(x.z, x.s)).aktionen[0].a, 'zurueck', ort + ': vor dem Haken hängt man ihn zurück'); assert.deepEqual(spritzKnopf(x.z, x.s, bestesZiel(x.z, x.s), true).aktionen.slice(0, 2).map((q) => q.a), ['spritzen', 'zurueck'], 'ausser er hat ihn eben erst genommen'); { const vor = bestesZiel(x.z, x.s), quer = spritzKnopf(x.z, { ...x.s, w: x.s.w + 1.1 }, vor); assert.deepEqual(quer.aktionen.slice(0, 2).map((q) => q.a), ['spritzen', 'zurueck'], ort + ': Wer daneben steht und anderswohin schaut, spritzt'); } const frei = spritzKnopf(x.z, x.s, null); assert.deepEqual([frei.id, frei.aktionen.map((a) => a.text)], ['', [L.knopf]]);
    assert.ok(!aktionen(x.z, x.s, 'loescher').some((a) => a.a === 'spritzen'), 'die Blechköche sehen den Knopf nicht');
  } amOrt(FINALE);
});
test('Tank: sechs Sekunden, dann nur noch «pfff», und an der Wand füllt er sich wieder', () => {
  const x = kueche(), { k, z, s } = x; k.plan.gast = 1e9; Object.assign(s, { x: 0, z: 0.4, w: 0, hand: { art: 'loescher' } }); z.geraete.loescher = false; spritz(x, 3, { los: false }); assert.ok(nah(tank(z), 0.5), 'nach 3 s halb leer: ' + tank(z)); assert.equal(s.strahl, '', 'er spritzt ins Leere');
  spritz(x, 2.8, { los: false }); assert.equal(s.strahl, ''); spritz(x, 4, { los: false }); assert.equal(tank(z), 0); assert.equal(s.strahl, null, 'es kommt nichts mehr'); const leer = x.e('leerspritz'); assert.ok(leer.length >= 2 && leer.length <= 4, 'nicht bei jedem Bild: ' + leer.length); assert.ok(L.leer.includes(leer[0].text)); assert.equal(leer[0].wer, 'p0');
  k.befehl('p0', { t: 'spritzen', aus: true }); hin(x, 'loescher'); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'zurueck' }); assert.deepEqual(wo(x), ['wand']); laufe(k, 6); assert.ok(nah(tank(z), 0.5), 'nach 6 s an der Wand halb voll: ' + tank(z)); laufe(k, 7); assert.equal(tank(z), 1);
  k.befehl('p0', { t: 'tun', z: 'loescher', a: 'nehmen' }); laufe(k, 5); assert.equal(tank(z), 1, 'in der Hand bleibt er, wie er ist'); amOrt(FINALE);
});
test('Losgelassen, abgelegt, hingefallen, Verbindung weg: Der Strahl hört auf', () => {
  const an = () => { const x = kueche({ n: 2 }); x.k.plan.gast = 1e9; Object.assign(x.s, { x: 0, z: 0.4, w: 0, hand: { art: 'loescher' } }); x.z.geraete.loescher = false; Object.assign(x.o, { x: -3, z: 2.5 }); spritz(x, 0.5, { los: false }); assert.equal(x.s.strahl, ''); return x; };
  { const x = an(); x.k.befehl('p0', { t: 'spritzen', aus: true }); assert.equal(x.s.strahl, null); } { const x = an(); laufe(x.k, L.gilt + 0.1); assert.equal(x.s.strahl, null, 'der Browser meldet sich nicht mehr'); }
  { const x = an(); x.k.befehl('p0', { t: 'wurf', w: 0 }); laufe(x.k, 0.1); assert.equal(x.s.strahl, null); laufe(x.k, 3); assert.deepEqual(wo(x), ['boden']); } { const x = an(); x.k.hinfallen(x.s, 'rutsch'); laufe(x.k, 0.1); assert.equal(x.s.strahl, null); assert.equal(Object.keys(x.k.strahl).length, 0); }
  { const x = an(); x.k.abwesend('p0'); laufe(x.k, 0.1); assert.equal(x.s.strahl, null); assert.deepEqual(wo(x), ['wand'], 'wer nicht mehr da ist, hat ihn zurückgehängt'); } { const x = an(); x.k.verlassen('p0'); laufe(x.k, 0.2); assert.deepEqual([Object.keys(x.k.strahl).length, ...wo(x)], [0, 'boden']); }
  { const x = an(); x.k.beenden(false); assert.equal(x.s.strahl, null); x.k.schritt(DT); x.k.befehl('p0', { t: 'spritzen', w: 0 }); x.k.schritt(DT); assert.equal(Object.keys(x.k.strahl).length, 0, 'nach der Schicht spritzt niemand'); } amOrt(FINALE);
});
test('Wer nur kurz tippt, bekommt trotzdem einen ganzen Spritzer, und der trifft. Wer länger drückt, hört auf, sobald er loslässt', () => {
  const x = kueche(), { k, z, s } = x, g = gast(x); serviert(x, g, undefined, 99); const n = davor(x, g); k.befehl('p0', { t: 'spritzen', w: s.w, n: n.gesicht }); k.befehl('p0', { t: 'spritzen', aus: true }); let an = 0; laufe(k, 1, () => { if (s.strahl) an += DT; return an && !s.strahl; }); assert.ok(g.blind > z.t, 'ein Tippen genügt'); assert.ok(nah(an, L.kurz, 0.08), 'so lange kam etwas: ' + an); assert.equal(s.strahl, null); assert.ok(L.kurz > L.trifft + 2 * DT); assert.ok(tank(z) > 0.9);
  for (let i = 0; i < 3; i++) { k.befehl('p0', { t: 'spritzen', w: s.w + 2 }); laufe(k, 0.05); k.befehl('p0', { t: 'spritzen', aus: true }); laufe(k, 0.1); } laufe(k, 0.5); assert.equal(s.strahl, null, 'auch nach schnellem Tippen ist Schluss'); k.befehl('p0', { t: 'spritzen', w: 0 }); laufe(k, 0.05); k.befehl('p0', { t: 'spritzen', aus: true }); s.hand = null; z.geraete.loescher = true; laufe(k, 0.1); assert.equal(s.strahl, null, 'abgelegt ist abgelegt'); amOrt(FINALE);
});
test('Unsinn in der Nachricht wirft nicht, und ohne Löscher geschieht nichts', () => {
  const x = kueche(), boese = { toString: null }; for (const m of [{ t: 'spritzen' }, { t: 'spritzen', w: 'x', n: {} }, { t: 'spritzen', w: NaN, n: Infinity }, { t: 'spritzen', w: 1e9, n: -1e9 }, { t: 'spritzen', aus: boese }]) for (const hand of [null, { art: 'loescher' }, { art: 'mopp' }]) { x.s.hand = hand; assert.doesNotThrow(() => { x.k.befehl('p0', m); x.k.schritt(DT); }, JSON.stringify(m)); }
  x.s.hand = null; x.k.befehl('p0', { t: 'spritzen', w: 0 }); assert.deepEqual(Object.keys(x.k.strahl).filter((id) => x.k.strahl[id].bis > x.k.uhr + 0.4), []); amOrt(FINALE);
});

// ---------- Feuer ----------
test('Feuer: löscht aus der Entfernung, auch mit leerem Tank, und kostet nichts davon. In die falsche Richtung nützt es nichts', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'ochsen', 'huette', 'zug', FINALE]) for (const voll of [1, 0]) {
    const x = kueche({ ort, n: 2 }), { k, z, s } = x; k.plan.gast = k.plan.kontrolle = 1e9; Object.assign(x.o, { raum: 's' }); const id = PLAN.HEISS[0], st = STATIONEN[id]; hin(x, id); const dx = s.x - st.x, dz = s.z - st.z, l = Math.hypot(dx, dz), f = freihalten('k', { x: st.x + (dx / l) * 1.9, z: st.z + (dz / l) * 1.9 }, 0.27); if (Math.hypot(f.x - st.x, f.z - st.z) > 2.5) continue;
    Object.assign(s, { x: f.x, z: f.z, w: Math.atan2(st.x - f.x, st.z - f.z), hand: { art: 'loescher' } }); z.geraete.loescher = false; k.schritt(DT); z.tank.n = voll; z.gef[id].teile = [...scheiben('kartoffel', 1, 2.9)]; z.gef[id].feuer = 0.8;
    spritz(x, 0.3, { w: s.w + Math.PI }); const daneben = z.gef[id].feuer; assert.ok(daneben >= 0.8, ort + ': hinter dem Rücken brennt es weiter'); z.tank.n = voll; spritz(x, 3, { bis: () => !z.gef[id].feuer }); assert.equal(z.gef[id].feuer, 0, `${ort}, Tank ${voll}`); assert.equal(tank(z), voll, 'Feuerlöschen kostet nichts'); assert.equal(x.e('loescht').at(-1).aus, true); assert.ok(k.werke.p0.geloescht >= 1);
  } amOrt(FINALE);
});
test('Direkt vor dem Feuer heisst der Knopf weiter «Löschen», er löscht wie immer, und alle sehen den Strahl', () => {
  const x = kueche(), { k, z, s } = x, id = PLAN.HEISS[0]; k.plan.gast = 1e9; z.gef[id].teile = [...scheiben('kartoffel', 1, 2.9)]; z.gef[id].feuer = 1; hin(x, id); s.hand = { art: 'loescher' }; z.geraete.loescher = false; const l = spritzKnopf(z, s, { id, aktionen: aktionen(z, s, id) }); assert.equal(l.aktionen[0].a, 'loeschen');
  for (let i = 0; i < 10 && z.gef[id].feuer; i++) { k.befehl('p0', { t: 'tun', z: id, a: 'loeschen' }); for (let j = 0; j < 5; j++) k.schritt(DT); if (i === 1) assert.equal(s.strahl, 'f:' + id); } assert.equal(z.gef[id].feuer, 0); laufe(k, 1); assert.equal(s.strahl, null); assert.equal(tank(z), 1); amOrt(FINALE);
});
test('Der goldene Pfeil findet den Löscher auch, wenn ihn jemand irgendwo hingestellt hat', () => {
  const x = kueche(), { k, z, s } = x, id = PLAN.HEISS[0]; k.plan.gast = 1e9; z.gef[id].teile = [...scheiben('kartoffel', 1, 2.9)]; z.gef[id].feuer = 0.5; z.geraete.loescher = false; const b = k.aufBoden('k', 0, 1.6, { art: 'loescher', steht: true }); Object.assign(s, { x: 0.4, z: 1.6 }); const h = hinweis(z, s); assert.deepEqual([h.ziel, h.a], ['b:' + b, 'aufheben']); amOrt(FINALE);
});

// ---------- Kollegen ----------
const zwei = (mehr = {}) => { const x = kueche({ n: 2, ...mehr }); x.k.plan.gast = x.k.plan.hummer = x.k.plan.kontrolle = 1e9; const p = { x: 0, z: 0.3 }; Object.assign(x.s, { ...p, w: 0, raum: 'k', hand: { art: 'loescher' } }); Object.assign(x.o, { x: 0, z: 2, w: Math.PI, raum: 'k' }); x.z.geraete.loescher = false; return x; };
test('Kollege: nach einer Viertelsekunde eine Schaumhaube, danach hat er Ruhe und wird nur noch geschoben', () => {
  const x = zwei(), { k, z, o } = x; spritz(x, 0.17, { los: false }); assert.ok(!(o.schaum > z.t), 'nicht sofort'); assert.equal(x.s.strahl, 'k:p1'); spritz(x, 0.3, { los: false }); assert.ok(nah(o.schaum, z.t + D.STREICH.schaum, 0.4)); const s = x.e('streich'); assert.deepEqual([s.length, s[0].art, s[0].wer, s[0].wen], [1, 'schaum', 'p0', 'p1']); assert.equal(k.werke.p0.schaeumt, 1);
  spritz(x, 3, { los: false }); assert.equal(x.e('streich').length, 1, 'die Schonung gilt'); assert.equal(x.s.strahl, 'k:p1', 'schieben tut er ihn weiter'); assert.equal(x.e('stern').length, 0); laufe(k, D.STREICHE.loescher.schonung); z.tank.n = 1; spritz(x, 0.5); assert.equal(x.e('streich').length, 2, 'später wieder'); amOrt(FINALE);
});
test('Reichweite und Kegel: weiter als 3.4 m, seitlich oder hinter einem trifft es niemanden', () => {
  for (const [dx, dz, trifft] of [[0, 3.2, true], [0, 3.6, false], [0.5, 1.8, true], [1.6, 1, false], [0, -1, false], [0.35, 0.5, true]]) { const x = zwei({ ort: FINALE }); Object.assign(x.s, { x: -0.6, z: -1.5 }); Object.assign(x.o, { x: -0.6 + dx, z: -1.5 + dz }); spritz(x, 0.6); assert.equal(x.o.schaum > x.z.t, trifft, `${dx}, ${dz}`); }
  { const x = zwei(); x.o.raum = 's'; spritz(x, 0.6); assert.ok(!(x.o.schaum > x.z.t), 'durch die Wand nicht'); } amOrt(FINALE);
});
test('Ich-Sicht: Am Boden vorbei und über den Kopf trifft es ihn nicht. Wer liegt, wird getroffen, wenn man hinunterschaut', () => {
  const hoch = (n, liegt = 0) => { const x = zwei(); if (liegt) x.k.hinfallen(x.o, 'rutsch', 0, 0, 5); spritz(x, 0.6, { n }); return x.o.schaum > x.z.t; }; assert.equal(hoch(-0.2), true); assert.equal(hoch(0.75), false, 'an die Decke'); assert.equal(hoch(-1.4), false, 'auf die eigenen Füsse'); assert.equal(hoch(-0.6, 1), true, 'er liegt am Boden'); amOrt(FINALE);
});
test('Am Schneidebrett bleibt er stehen und schneidet blind weiter', () => {
  const x = zwei(), { k, z, o } = x, id = PLAN.BRETTER[0]; z.gef[id].teile = scheiben('kartoffel', 1, 0); hin(x, id, o); k.befehl('p1', { t: 'mini', an: true, z: id }); assert.equal(o.mini, id); const dx = o.x - STATIONEN[id].x, dz = o.z - STATIONEN[id].z, l = Math.hypot(dx, dz); Object.assign(x.s, { x: o.x + (dx / l) * 0.9, z: o.z + (dz / l) * 0.9 }); x.s.w = Math.atan2(o.x - x.s.x, o.z - x.s.z); spritz(x, 0.6); assert.ok(o.schaum > z.t); assert.equal(o.mini, id); assert.equal(z.gef[id].wer, 'p1'); amOrt(FINALE);
});
test('Wer brennt, ist gelöscht, auch mit leerem Tank und trotz Schonung. Und wer selbst brennt und ihn in der Hand hat, schäumt sich ein', () => {
  { const x = zwei({ geraete: ['brenner'] }), { k, z, o } = x; o.schonung = { schaum: z.t + 99 }; z.tank.n = 0; k.schritt(DT); Object.assign(o, { brennt: z.t + D.BRENNER.brennt - 1, raucht: 0 }); k.brand.p1 = { ab: z.t, gemeldet: 0, teller: null, sah: new Set() }; z.tank.n = 0; spritz(x, 0.6, { bis: () => !brennt(o, z.t) }); assert.ok(!brennt(o, z.t)); assert.equal(x.e('brandAus').at(-1).wie, 'schaum'); assert.equal(tank(z), 0); }
  { const x = zwei({ geraete: ['brenner'] }), { k, z, s } = x; Object.assign(x.o, { x: -3, z: -2 }); s.brennt = z.t + D.BRENNER.brennt; k.brand.p0 = { ab: z.t, gemeldet: 0, teller: null, sah: new Set() }; spritz(x, 0.5); assert.ok(brennt(s, z.t), 'er weiss es noch nicht'); laufe(k, D.BRENNER.merkt); spritz(x, 0.6, { bis: () => !brennt(s, z.t) }); assert.ok(!brennt(s, z.t)); assert.ok(s.schaum > z.t); } amOrt(FINALE);
});
test('Unter der Silberhaube trifft es niemanden, und Q bleibt, wie es war', () => {
  const x = zwei({ geraete: ['haube'] }); x.z.haube = { ...x.z.haube, wo: 'drauf', s: 'p1' }; x.k.strahl = {}; assert.equal(x.o.schaum > 0, false); const y = zwei(); Object.assign(y.o, { x: 0, z: 1.2 }); assert.deepEqual(plagbar(y.z, y.s), { wen: 'p1', name: 'Koch1', art: 'schaum', text: 'einschäumen' }); y.k.befehl('p0', { t: 'plagen', wen: 'p1' }); assert.ok(y.o.schaum > y.z.t); assert.equal(y.k.werke.p0.schaeumt, 1); assert.equal(tank(y.z), 1); amOrt(FINALE);
});
test('In der Lagerhalle geht es genauso: Dort wartet die Mannschaft, und irgendjemand holt ihn von der Wand', () => {
  const aus = [], k = new Kueche({ r: zufall(3), senden: (an, m) => aus.push(m) }); k.beitreten('p0', 'Ada', 0); k.beitreten('p1', 'Bo', 1); k.inDieHalle({ stufe: 1 }); const z = k.z, s = z.sp.p0, o = z.sp.p1, x = { k, z, s, o }; assert.equal(z.phase, 'warten'); hin(x, 'loescher'); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'nehmen' }); assert.equal(s.hand.art, 'loescher');
  const p = freihalten('k', { x: s.x + 1.3, z: s.z + 0.6 }, 0.27); Object.assign(o, { x: p.x, z: p.z }); s.w = Math.atan2(o.x - s.x, o.z - s.z); spritz(x, 0.6); assert.ok(o.schaum > z.t); assert.ok(tank(z) < 0.95); hin(x, 'loescher'); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'zurueck' }); for (let i = 0; i < 60; i++) k.schritt(DT); assert.equal(tank(z), 1); k.los(); assert.deepEqual([wo(x), tank(z)], [['wand'], 1]); amOrt(FINALE);
});

// ---------- Gäste ----------
test('Gast: sechs Sekunden blind, ein halber Stern, genau einmal. Danach hält er die Hände vors Gesicht, und beim dritten Mal geschieht nichts mehr', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette', 'zug', FINALE]) {
    const x = kueche({ ort }), { k, z } = x, g = gast(x), n = davor(x, g).gesicht, sterne = z.sterne; k.plan.gast = 1e9; z.gef[g.platz]?.teller && (z.gef[g.platz].teller = null); spritz(x, 0.7, { n }); assert.ok(nah(g.blind, z.t + D.STREICH.blind, 0.7), ort); assert.ok(g.bart > g.blind + 10); assert.equal(z.sterne, sterne - 1); assert.deepEqual(x.e('stern').map((m) => m.warum), ['Gast eingeschäumt']);
    assert.ok([...D.SCHAUMGAST, ...(L.ort[ort] || [])].includes(x.sagt()), `${ort}: ${x.sagt()}`); assert.equal(k.werke.p0.schaeumt, 1); z.tank.n = 1; spritz(x, 1, { n }); assert.equal(z.sterne, sterne - 1); laufe(k, 6); assert.ok(g.blind < z.t); davor(x, g); z.tank.n = 1; spritz(x, 0.6, { n }); assert.equal(g.geschaeumt, 2); assert.ok(L.wehrtSagt.includes(x.sagt())); assert.ok(g.wehrt > z.t); assert.ok(g.blind < z.t); assert.equal(z.sterne, sterne - 1);
    laufe(k, 3); const vor = x.e('sagt').length; z.tank.n = 1; davor(x, g); spritz(x, 0.6, { n }); assert.equal(x.e('sagt').length, vor, 'je Gast genau einmal'); assert.equal(k.werke.p0.schaeumt, 1);
  } amOrt(FINALE);
});
test('Auch der Teller, an dem gerade jemand anrichtet, bekommt Schaum: Der Strahl geht dorthin, wohin man zielt, und nicht dem Gast darüber ins Gesicht', () => {
  const x = kueche({ n: 2 }), { k, z, s, o } = x, g = gast(x), id = g.platz, t = teller(g.gericht); delete t.fertig; z.gef[id].teller = t; const n = davor(x, g); Object.assign(o, { raum: 'k', x: s.x - 0.1, z: s.z + 0.75, hand: null }); o.w = Math.atan2(STATIONEN[id].x - o.x, STATIONEN[id].z - o.z); k.befehl('p1', { t: 'mini', an: true, z: id }); assert.equal(z.gef[id].wer, 'p1');
  spritz(x, 0.6, { n: n.teller }); assert.ok(z.gef[id].teller.schaum > 0, 'auf dem Teller liegt Schaum'); assert.ok(!(g.blind > z.t), 'und nicht in seinem Gesicht'); assert.equal(o.mini, id, 'er richtet weiter an'); laufe(k, L.teller.wischt); assert.ok(!z.gef[id].teller.schaum, 'er hat ihn weggewischt'); spritz(x, 0.6, { n: n.gesicht }); assert.ok(g.blind > z.t, 'wer aufs Gesicht zielt, trifft es'); amOrt(FINALE);
});
test('Durch die Durchreiche nur dort, wo sie offen ist', () => {
  const x = kueche(), { k, z, s } = x, g = gast(x); davor(x, g); Object.assign(s, { x: 2.7, z: 2.6 }); { const p = zu(g, s); s.w = Math.atan2(p.x - s.x, p.z - s.z); } g.z = 2.1; { const p = zu(g, s); s.w = Math.atan2(p.x - s.x, p.z - s.z); } spritz(x, 0.6); assert.ok(!(g.blind > z.t), 'neben der Öffnung ist eine Wand'); k.plan.gast = 1e9; amOrt(FINALE);
});
test('Kinder: ein Bart, kein halber Stern, und bitte nochmal', () => {
  const x = kueche(), { k, z } = x, g = gast(x, 'kind'), n = davor(x, g).gesicht, sterne = z.sterne; spritz(x, 0.6, { n }); assert.ok(g.bart > z.t + 20); assert.ok(!(g.blind > z.t)); assert.equal(z.sterne, sterne); assert.ok(L.wer.kind.includes(x.sagt())); laufe(k, 5); z.tank.n = 1; spritz(x, 0.6, { n }); assert.equal(k.werke.p0.schaeumt, 2); assert.equal(z.sterne, sterne); amOrt(FINALE);
});
test('Kritiker, Verpächter, Stammtisch, Kondukteur: Jeder hat dazu seinen eigenen Satz', () => {
  const fall = (ort, mehr, liste) => { const x = kueche({ ort }), g = gast(x); Object.assign(g, mehr); x.k.befehl('p0', { t: 'spritzen', aus: true }); const n = davor(x, g).gesicht; spritz(x, 0.6, { n }); assert.ok(liste.includes(x.sagt()), `${ort}: ${x.sagt()}`); }; fall(FINALE, { kritiker: true }, L.wer.kritiker); fall('ausfahrt', { wirt: 200 }, L.wer.wirt); fall('zug', { dienst: true }, L.wer.dienst);
  const x = kueche({ ort: 'ochsen' }), g = Object.values(x.z.gaeste).find((q) => q.fest); assert.ok(g, 'am Stammtisch sitzt jemand'); laufe(x.k, 25, () => g.zustand !== 'kommt'); const st = STATIONEN[g.tisch], dx = 0, p = freihalten('s', { x: st.x + dx, z: st.z + 1 }, 0.27); Object.assign(x.s, { raum: 's', x: p.x, z: p.z, w: Math.atan2(g.x - p.x, g.z - p.z), hand: { art: 'loescher' } }); x.z.geraete.loescher = false; spritz(x, 0.6); assert.ok(g.blind > x.z.t); assert.ok(L.wer.stamm.includes(x.sagt())); amOrt(FINALE);
});
test('Chilbi: Wer Schaum im Gesicht hat, sieht auch nicht, dass es im Wagen brennt', () => {
  for (const blind of [false, true]) { const x = kueche({ ort: 'chilbi' }), { k, z } = x, g = gast(x), id = PLAN.HEISS[0]; Object.assign(x.s, { x: -2.6, z: 0.6 }); if (blind) Object.assign(g, { blind: z.t + 9, geschaeumt: 1 }); z.gef[id].teile = [...scheiben('kartoffel', 1, 2.9)]; z.gef[id].feuer = 0.4; laufe(k, datenVon('chilbi').KLAPPE.zeit + 1.5); assert.equal(x.e('klappeSieht').length, blind ? 0 : 1); } amOrt(FINALE);
});

// ---------- Der Teller kommt, während er nichts sieht ----------
test('Blind bedient: Er nimmt, was da ist. Nur einen leeren Teller merkt er beim Tasten', () => {
  const x = kueche(), { k, z } = x, g = gast(x); Object.assign(g, { blind: z.t + 6, bart: z.t + 20, geschaeumt: 1 }); x.s.hand = { art: 'teller', teile: scheiben('kartoffel', 1, 0).map((t) => ({ ...t, k: 0 })), sauce: [], salz: 0, gruen: [] }; k.servieren(g, x.s); assert.equal(Object.keys(k.fragen).length, 0, 'keine Frage'); assert.equal(g.feil.frage, false); assert.ok(!g.entsetzt); assert.ok(L.biss.fehlt.includes(x.sagt()), x.sagt());
  assert.ok(g.makel.length && g.makel.every((m) => m.verziehen)); laufe(k, 12, () => g.gezahlt !== undefined); assert.ok(g.gezahlt > 0, 'er zahlt'); assert.ok(g.note < 8.5, 'begeistert ist er von einer rohen Kartoffel trotzdem nicht: ' + g.note);
  const y = kueche(), h = gast(y); Object.assign(h, { blind: y.z.t + 6, geschaeumt: 1 }); y.s.hand = { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }; y.k.servieren(h, y.s); assert.ok(h.entsetzt); assert.ok(y.k.fragen.p0); amOrt(FINALE);
});

// ---------- Blind vor dem Zettel ----------
const blindDavor = (nerven, mehr = {}) => { const x = kueche(mehr), g = gast(x, mehr.figur), f = serviert(x, g, undefined, nerven), n = davor(x, g); laufe(x.k, 1); spritz(x, 0.4, { n: n.gesicht }); assert.ok(g.blind > x.z.t); return { ...x, x, g, f, n }; };
const teurer = (x, g, mal = 1) => { for (let i = 0; i < mal; i++) { x.k.befehl('p0', { t: 'tun', z: wohin(g), a: 'klack' }); laufe(x.k, 0.25); } };
test('Blind vor dem Zettel: Die Hand tastet daneben, er kauft nicht, und jedes «Teurer!» zählt, ohne dass er erschrickt', () => {
  const { x, k, z, g, f } = blindDavor(1), preis = f.preis, arm = griff(f, z.t); assert.ok(f.tastet); laufe(k, 1); assert.equal(griff(f, z.t), arm, 'sie bleibt, wo sie ist'); teurer(x, g, 3); assert.equal(f.preis, Math.round(preis * F.mal ** 3)); assert.equal(f.schreck, 0); assert.equal(f.blinde, 3); assert.ok(f.stau > 90, 'aber es sammelt sich an: ' + f.stau);
  assert.ok(L.hoert[2].includes(x.sagt())); assert.ok(x.e('klack').every((m) => m.blind)); laufe(k, 2); assert.equal(g.gezahlt, undefined, 'solange er nichts sieht, greift er nicht zu'); assert.equal(g.feil, f); assert.ok(feilKnopf(z, wohin(g)).text.startsWith('Teurer!')); amOrt(FINALE);
});
test('Dann rutscht der Schaum: Er liest den Preis, und der ganze Schreck kommt auf einmal, mit Abschlag. Hält er es aus, sagt er «… Na gut.»', () => {
  const { x, k, z, g, f } = blindDavor(1.3), alt = f.preis; teurer(x, g, 2); const stau = f.stau, hoch = f.preis; laufe(k, 8, () => x.e('schaumweg').length); const weg = x.e('schaumweg')[0]; assert.deepEqual([weg.g, weg.n, weg.vorher, weg.preis], [g.id, 2, alt, hoch]); assert.ok(weg.dauer >= L.sieht.sonst[0] - 0.01 && weg.dauer <= L.sieht.sonst[1]);
  assert.ok(f.sieht > z.t); assert.equal(feilKnopf(z, wohin(g)).text, 'Er sieht den Zettel …'); teurer(x, g); assert.equal(f.preis, hoch, 'jetzt hört er nichts'); assert.equal(f.schreck, 0, 'noch weiss er es nicht'); laufe(k, 3, () => x.e('schaumpreis').length); assert.ok(nah(f.schreck, stau * (1 - L.abschlag) * L.gefasst, 0.01), 'er ist gefasst'); assert.match(x.sagt(), new RegExp('^' + zahlwort(hoch)[0].toUpperCase()));
  assert.equal(g.gezahlt, undefined); laufe(k, L.nochmal * 0.8); assert.equal(g.gezahlt, undefined, 'er zögert noch: Zeit für ein letztes «Teurer!»'); laufe(k, 5, () => g.gezahlt !== undefined); assert.equal(g.gezahlt, hoch); amOrt(FINALE);
});
test('Wer gar nicht «Teurer!» gesagt hat: Er schüttelt sich und greift weiter zu', () => { const { x, k, g, f } = blindDavor(1), p = f.preis; laufe(k, 9, () => x.e('schaumweg').length); assert.equal(x.e('schaumweg')[0].dauer, L.sieht.harmlos); laufe(k, 1.2, () => !f.sieht); assert.ok(L.harmlos.includes(x.sagt())); laufe(k, 5, () => g.gezahlt !== undefined); assert.equal(g.gezahlt, p); amOrt(FINALE); });
test('Die Farbe des Zettels gilt auch jetzt: Sie sagt, was nach dem nächsten «Teurer!» auf ihn wartet. Solange er liest, wechselt sie nicht mehr', () => {
  for (let mal = 1; mal < 9; mal++) {
    const { x, k, z, g, f } = blindDavor(1); let dann = 0; x.fest.r = 0.5; for (let i = 0; i < mal; i++) { dann = droht(z, f, z.t); teurer(x, g); assert.ok(nah(f.schreck + f.stau * (1 - L.abschlag), dann, 0.02), `${i + 1}. Ruf: ${f.stau} statt ${dann}`); }      // gewöhnliche Nerven, ein gewöhnlicher Tag
    laufe(k, 9, () => f.sieht); const farbe = droht(z, f, z.t); laufe(k, 1); assert.ok(f.sieht); assert.equal(droht(z, f, z.t), farbe); laufe(k, 3, () => f.faellt || x.e('schaumpreis').length); assert.equal(!!f.faellt, dann >= 100, `${mal} Mal: ${dann}`);
  } amOrt(FINALE);
});
test('Wer bei Rot aufhört, dem halten fast alle stand. Wer bei Rot noch einmal ruft, haut die meisten um, aber nicht jeden', () => {
  const um = [0, 0], alle = 40; for (let i = 0; i < alle; i++) for (const gierig of [0, 1]) { const { x, k, z, g, f } = blindDavor(F.nerven[0] + (F.nerven[1] - F.nerven[0]) * ((i * 0.37) % 1), { samen: i * 31 + 5 }); for (let n = 0; n < 12 && droht(z, f, z.t) <= 94; n++) teurer(x, g); if (gierig) teurer(x, g); laufe(k, 12, () => f.faellt || x.e('schaumpreis').length); if (f.faellt) um[gierig]++; } amOrt(FINALE);
  assert.ok(um[0] <= alle * 0.12, `aufgehört: ${um[0]} von ${alle} fallen`); assert.ok(um[1] >= alle * 0.5 && um[1] < alle * 0.95, `weitergerufen: ${um[1]} von ${alle} fallen`);
});
test('Der allererste Gast wartet, bis man «Teurer!» kennt. Wer es beim Blinden gesagt hat, kennt es: Danach erklärt er es nicht noch einmal', () => {
  const x = kueche({ stufe: 1, abend: 1 }), { k, z } = x, g = gast(x); x.s.hand = teller(g.gericht); g.kellner = 'p0'; k.servieren(g, x.s); const f = g.feil; k.fragen = {}; f.frage = false; f.nerven = 9; assert.ok(f.lehre, 'er lernt es gerade'); const n = davor(x, g); spritz(x, 0.4, { n: n.gesicht }); assert.ok(g.blind > z.t); teurer(x, g); assert.ok(!f.lehre); laufe(k, 14, () => g.gezahlt !== undefined); assert.ok(g.gezahlt > 0); assert.ok(!x.aus.some((m) => m.e === 'sagt' && F.lehre.sagt.includes(m.text))); amOrt(FINALE);
});
test('War es zu viel, kommt er nicht einmal bis zum Ende der Zahl. Wer ihn weckt, fängt wieder unten an: Er hält es für einen Traum', () => {
  for (const ort of ['ausfahrt', 'ochsen', FINALE]) {
    const { x, k, z, g, f } = blindDavor(1, { ort }), alt = f.preis; teurer(x, g, 7); const hoch = f.preis; assert.ok(hoch > alt * 8, `${alt} → ${hoch}`); laufe(k, 8, () => f.faellt); assert.ok(f.faellt, ort); assert.match(x.sagt(), / …$/); assert.ok(zahlwort(hoch).startsWith(x.sagt().slice(0, -2).toLowerCase().replaceAll('\u00AD', '')), 'mit Stellen, an denen die Zeile umbrechen darf'); const still = x.e('stille').at(-1); assert.deepEqual([still.g, still.schaum, still.preis], [g.id, true, hoch]);
    laufe(k, 2, () => f.liegt); assert.ok(f.liegt); assert.equal(nochWert(f, z.t, datenVon(ort).FEILSCHEN), hoch, 'zuerst steht es noch da'); const l = []; laufe(k, F.ruht - 0.05, () => { l.push(nochWert(f, z.t, datenVon(ort).FEILSCHEN)); }); for (let i = 1; i < l.length; i++) assert.ok(l[i] <= l[i - 1]); assert.equal(l.at(-1), alt, 'und bevor ihn jemand wecken kann, ist alles weg: Der Zettel verspricht nichts, was er nicht hält'); laufe(k, 0.4); davor(x, g); k.befehl('p0', { t: 'tun', z: wohin(g), a: 'wecken' }); assert.ok(f.auf); assert.equal(f.preis, alt); x.fest.r = 0.99; laufe(k, 4, () => !f.auf && !f.traum); assert.equal(f.preis, alt, 'er weiss von nichts mehr'); assert.equal(f.n, 0); assert.ok(!f.traum); assert.equal(x.e('vergessen').length, 1); assert.ok(schreck(f, z.t, F) > 20 && f.nerven < 1, 'den Preis hat er vergessen, den Schrecken nicht');  assert.match(x.sagt(), /Traum|geträumt/); if (/\d/.test(x.sagt())) assert.ok(x.sagt().includes(franken(hoch)), 'im Traum war es der ganze Preis'); assert.equal(g.gezahlt, undefined); x.fest.r = null; laufe(k, 6, () => g.gezahlt !== undefined); assert.equal(g.gezahlt, alt);
  } amOrt(FINALE);
});
test('Blind bedient: Was er nicht sieht, stört ihn nicht. Aber Rohes knackt, und was fehlt, fehlt: Einschäumen ist nicht einfacher als kochen', () => {
  const blind = (ort, wie, erst) => { const x = kueche({ ort }), { k, z } = x, g = gast(x), voll = datenVon(ort).GERICHTE[g.gericht].preis, t = teller(g.gericht); wie(t); if (!erst) Object.assign(g, { blind: z.t + 6, bart: z.t + 20, geschaeumt: 1 }); x.s.hand = t; k.servieren(g, x.s); if (erst) { assert.ok(k.fragen.p0, 'er fragt'); const n = davor(x, g); spritz(x, 0.4, { n: n.gesicht }); assert.ok(g.blind > z.t); } assert.equal(Object.keys(k.fragen).length, 0, 'keine Frage'); assert.ok(!g.entsetzt); x.wert = g.feil.preis / voll; laufe(k, 14, () => g.note !== undefined); return { ...x, g, sterne: x.e('stern').at(-1) }; };
  const verkohlt = (t) => { for (const s of t.teile) s.b = Array(6).fill(2.6); }, dreckig = (t) => { for (const s of t.teile) s.d = 0.8; }, roh = (t) => { for (const s of t.teile) { s.k = 0; s.b = Array(6).fill(0); } }, einStueck = (t) => { roh(t); t.teile.length = 1; t.sauce = []; };
  for (const ort of ['ausfahrt', 'ochsen', FINALE]) for (const erst of [false, true]) {
    for (const wie of [verkohlt, dreckig]) { const x = blind(ort, wie, erst); assert.equal(x.wert, 1, `${ort}: Das sieht er nicht`); assert.ok(x.g.note >= 9, ort + ' ' + x.g.note); }
    const r = blind(ort, roh, erst); assert.ok(r.wert < 0.8, `${ort} roh: ${r.wert}`); assert.ok(r.g.note < 8, 'und begeistert ist er nicht'); if (!erst) assert.ok(r.aus.some((m) => m.e === 'sagt' && [...L.biss.roh, ...L.biss.fehlt].includes(m.text)));
    const e = blind(ort, einStueck, erst); assert.ok(e.wert <= r.wert, `${ort} ein rohes Stück: ${e.wert}`); if (ort !== 'ausfahrt') continue; assert.ok(e.wert < 0.62 && e.g.note < 6, `${e.wert}, ${e.g.note}`); assert.ok(e.sterne.n < 0, 'dazu noch ein halber Stern'); assert.match(e.sterne.warum, /gemerkt: .*(zu wenig|roh|fehlt)/);
  } amOrt(FINALE);
});
test('Mit dem Löscher weckt man ihn auch, und das kostet keinen Stern mehr', () => { const { x, k, z, g, f, n } = blindDavor(1); teurer(x, g, 7); laufe(k, 10, () => f.liegt); laufe(k, 1.4); const sterne = z.sterne; z.tank.n = 1; davor(x, g); spritz(x, 1, { bis: () => f.auf }); assert.ok(f.auf); assert.equal(z.sterne, sterne); assert.equal(g.fleck.art, 'rahm'); amOrt(FINALE); });
test('Auf einen, der eben umgefallen ist, einfach draufhalten: Er wacht auf, sobald es geht', () => { const { x, k, z, g, f } = blindDavor(1); teurer(x, g, 7); laufe(k, 10, () => f.liegt); const ab = z.t; z.tank.n = 1; davor(x, g); spritz(x, 4, { bis: () => f.auf }); assert.ok(f.auf, 'er liegt immer noch'); assert.ok(nah(z.t - ab, F.ruht, 0.12), 'nach ' + (z.t - ab)); amOrt(FINALE); });
test('Solange er den Zettel liest, stört ihn nichts: kein zweiter Spritzer, kein «BUH!», kein «Teurer!»', () => {
  const { x, k, z, s, g, f } = blindDavor(1.3); teurer(x, g, 2); laufe(k, 9, () => f.sieht); const preis = f.preis; x.aus.length = 0; z.tank.n = 1; davor(x, g); k.befehl('p0', { t: 'ruf', i: D.BUH }); spritz(x, 0.8, { los: false }); assert.deepEqual([f.preis, f.schreck, g.geschaeumt, x.e('wehrt').length, x.sagt()], [preis, 0, 1, 0, undefined]); spritz(x, 2.5, { bis: () => x.e('schaumpreis').length > 0 }); assert.equal(x.e('schaumpreis').length, 1); assert.equal(x.e('schaumpreis')[0].preis, preis); amOrt(FINALE);
});
test('Haut ihn etwas anderes um, während er nichts sieht, ist der Schreck damit vorbei. Er kommt nach dem Wecken nicht noch einmal', () => {
  for (const mal of [0, 4]) { const { x, k, z, g, f } = blindDavor(1), alt = f.preis; teurer(x, g, mal); f.schreck = 95; f.am = z.t; assert.ok(erschreckt(k, g, 30)); laufe(k, 4, () => f.liegt); assert.ok(f.liegt); assert.deepEqual([!!f.tastet, f.stau, f.blinde, !!f.traum], [false, 0, 0, mal > 0]); laufe(k, F.ruht + 0.1); x.aus.length = 0; davor(x, g); k.befehl('p0', { t: 'tun', z: wohin(g), a: 'wecken' }); assert.ok(f.auf); x.fest.r = 0.99; laufe(k, 14, () => g.gezahlt !== undefined); assert.equal(g.gezahlt, alt, 'was er blind gehört hat, war ein Traum'); assert.equal(f.um, 1); assert.equal(x.e('schaumpreis').length + x.e('stille').length, 0); x.fest.r = null; } amOrt(FINALE);
});
test('Der Schreck von vorher verfliegt nicht, solange er nichts sieht', () => { const x = kueche(), g = gast(x), f = serviert(x, g, undefined, 1.3), n = davor(x, g); teurer(x, g, 2); const s = schreck(f, x.z.t, F); assert.ok(s > 20); spritz(x, 0.4, { n: n.gesicht }); laufe(x.k, 3); assert.ok(nah(schreck(f, x.z.t, F), s, 3), `${s} → ${schreck(f, x.z.t, F)}`); amOrt(FINALE); });
test('Fällt daneben einer um, kauft der Blinde nicht vor Schreck, und wer eben den Zettel liest, auch nicht', () => {
  const { x, k, z, g, f } = blindDavor(1.3); teurer(x, g); const h = { ...g, id: '999', x: g.x, z: g.z + 0.85, blind: 0, bart: 0, geschaeumt: 0, feil: { ...f, tastet: undefined, halt: 0, sieht: 0, faellt: z.t + 0.05, um: 0 }, teller: teller(g.gericht) }; z.gaeste['999'] = h; laufe(k, 0.3); assert.ok(h.feil.liegt); assert.equal(g.gezahlt, undefined); delete z.gaeste['999']; laufe(k, 9, () => f.sieht); assert.ok(f.sieht); amOrt(FINALE);
});
test('Er wollte eben noch etwas wissen: Mit Schaum im Gesicht hat er es vergessen', () => {
  const x = kueche(), { k, z } = x, g = gast(x); x.s.hand = schwarz(g.gericht); k.servieren(g, x.s); assert.ok(k.fragen.p0); assert.ok(g.feil.frage); const n = davor(x, g); spritz(x, 0.4, { n: n.gesicht }); assert.equal(Object.keys(k.fragen).length, 0); assert.equal(g.feil.frage, false); assert.ok(x.aus.some((m) => m.t === 'frageWeg' && m.an === 'p0')); assert.ok(L.wer.frage.includes(x.sagt())); laufe(k, 14, () => g.gezahlt !== undefined); assert.ok(g.gezahlt > 0); amOrt(FINALE);
});
test('Verpächter: Mehr als seine Tasche hat er auch blind nicht dabei, und er findet, die Pacht werde immer teurer', () => {
  const x = kueche(), { k, z } = x, g = gast(x); g.wirt = 200; const f = serviert(x, g, undefined, 99), n = davor(x, g); assert.equal(f.tasche, 200); spritz(x, 0.4, { n: n.gesicht }); teurer(x, g, 9); assert.equal(f.preis, 200); assert.ok(L.wirtHoert.includes(x.sagt())); laufe(k, 12, () => g.gezahlt !== undefined); assert.equal(g.gezahlt, 200); amOrt(FINALE);
});
test('Hochzeit: Auch der Brautmutter wird es schwarz vor Augen, und danach liest sie den ganzen Streifen auf einmal', () => {
  const x = kueche({ ort: 'hochzeit', abend: 1 }), { k, z, s } = x; laufe(k, 2); const g = Object.values(z.gaeste).find((q) => q.rolle === 'mutter'); z.fest.akt = 4; z.rechnung = { wer: g.id, lage: 'offen', ab: z.t, preis: 1200, summe: 1200, posten: [{ t: 'Fest', n: 1200 }], naechster: 'x', reihe: [g.id], um: 0, von: null }; k.rechnung = { offen: [], marsch: 0, seit: z.t, wartet: 0, jetzt: ['Luft im Zelt', 'Luft?'] };
  const [px, pz] = PLAN.FEST.polonaise.weg[PLAN.FEST.polonaise.kopf]; Object.assign(g, { zustand: 'polonaise', x: px, z: pz, feil: { rechnung: true, grund: 1200, mal: 1, n: 0, preis: 1200, seit: z.t, dauer: 6, schreck: 0, am: z.t, nerven: 1, frage: false, faellt: 0, liegt: 0, auf: 0, um: 0, sprung: 1.2 } }); const p = freihalten('s', { x: px + 1.1, z: pz + 0.4 }, 0.27); Object.assign(s, { raum: 's', x: p.x, z: p.z, w: Math.atan2(px - p.x, pz - p.z), hand: { art: 'loescher' } }); z.geraete.loescher = false;
  g.zustand = 'schaut'; spritz(x, 0.5); assert.ok(g.blind > z.t); for (let i = 0; i < 8; i++) { k.befehl('p0', { t: 'tun', z: 'g:' + g.id, a: 'klack' }); laufe(k, 0.2); g.zustand = 'schaut'; } assert.ok(g.feil.preis > 3000, 'es rattert: ' + g.feil.preis); assert.ok(z.rechnung.posten.length > 6); assert.ok(L.rattert.includes(x.sagt()));
  laufe(k, 9, () => (g.zustand = 'schaut', g.feil?.faellt || g.feil?.liegt)); assert.ok(g.feil.traum); laufe(k, 2, () => (g.zustand = 'schaut', g.feil.liegt)); laufe(k, 1.3, () => (g.zustand = 'schaut', false)); k.befehl('p0', { t: 'tun', z: 'g:' + g.id, a: 'wecken' }); if (!g.feil.auf) spritz(x, 1, { bis: () => g.feil.auf }); assert.ok(g.feil.auf); laufe(k, 0.2, () => (g.zustand = 'schaut', false)); assert.deepEqual([z.rechnung.posten.length, z.rechnung.summe, g.feil.preis], [1, 1200, 1200], 'die Rechnung fängt wieder oben an'); amOrt(FINALE);
});
test('Mitten drin ist alles vorbei: Gast weg, Schicht zu Ende, Umzug. Nichts bleibt hängen', () => {
  { const { x, k, z, g } = blindDavor(1); teurer(x, g, 2); k.gehen(g); delete z.gaeste[g.id]; assert.doesNotThrow(() => laufe(k, 3)); } { const { x, k, g, f } = blindDavor(1); teurer(x, g, 2); laufe(k, 9, () => f.sieht); k.beenden(false); assert.doesNotThrow(() => { for (let i = 0; i < 60; i++) k.schritt(DT); }); }
  { const x = kueche(), { k, z } = x, g = gast(x); serviert(x, g); davor(x, g); z.sterne = 1; spritz(x, 0.6); assert.equal(z.phase, 'ende', 'der letzte halbe Stern'); assert.equal(x.s.strahl, null); k.inDieHalle(); assert.deepEqual([tank(z), wo(x)], [1, ['wand']]); k.los(); assert.equal(tank(z), 1); assert.deepEqual(k.deckt, {}); } amOrt(FINALE);
});
test('Die Zahl in Worten', () => { for (const [n, w] of [[1, 'eins'], [7, 'sieben'], [12, 'zwölf'], [17, 'siebzehn'], [21, 'einundzwanzig'], [30, 'dreissig'], [45, 'fünfundvierzig'], [100, 'hundert'], [101, 'hunderteins'], [312, 'dreihundertzwölf'], [1000, 'tausend'], [2050, 'zweitausendfünfzig'], [12400, 'zwölftausendvierhundert'], [0, 'null']]) assert.equal(zahlwort(n), w); });

// ---------- Von oben gesehen, ohne Fadenkreuz ----------
test('Von oben: Wer noch sieht, bekommt es ins Gesicht, danach geht es auf den Teller. Wartet er erst darauf, bekommt es der Teller', () => {
  { const x = kueche(), g = gast(x); serviert(x, g, undefined, 99); davor(x, g); spritz(x, 2); assert.ok(g.blind > x.z.t); assert.ok(!(g.teller.schaum > 0), 'mit demselben Druck auf die Taste bleibt es beim Gesicht'); spritz(x, 0.8); assert.ok(g.teller.schaum > 0.3, 'der nächste geht auf den Teller: ' + g.teller.schaum); }
  { const x = kueche(), g = gast(x); davor(x, g); x.z.gef[g.platz].teller = teller(g.gericht); spritz(x, 0.8); assert.ok(!(g.blind > x.z.t)); assert.ok(x.z.gef[g.platz].teller.schaum > 0.3); spritz(x, 2.4); assert.ok(g.blind > x.z.t, 'ist er voll, ist der Gast an der Reihe'); } amOrt(FINALE);
});
test('Ich-Sicht: Das Fadenkreuz entscheidet, Gesicht oder Teller, an der Durchreiche und am Tisch', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'ochsen', 'huette', 'zug', FINALE]) { for (const auf of ['teller', 'gesicht']) { const x = kueche({ ort }), g = gast(x); serviert(x, g, undefined, 99); const n = davor(x, g); spritz(x, 0.6, { n: n[auf] }); assert.deepEqual([g.blind > x.z.t, g.teller.schaum > 0.2], [auf === 'gesicht', auf === 'teller'], `${ort}: ${auf}`); } } amOrt(FINALE);
});
test('Der Teller in der Hand des Kollegen: Zuerst er, dann der Teller. In der Ich-Sicht, wohin man zielt', () => {
  { const x = zwei(); x.o.hand = teller('schnipo'); spritz(x, 0.5); assert.ok(x.o.schaum > x.z.t); assert.ok(!x.o.hand.schaum); spritz(x, 0.8); assert.ok(x.o.hand.schaum > 0.3); } { const x = zwei(); x.o.hand = teller('schnipo'); spritz(x, 0.5, { n: Math.atan2(0.85 - 1.36, 1.7) }); assert.ok(x.o.hand.schaum > 0.1); assert.ok(!(x.o.schaum > x.z.t)); } amOrt(FINALE);
});

// ---------- Schaum auf dem Teller ----------
test('Der Schaumberg verdeckt wirklich, was darunter liegt: Je mehr, desto weniger sieht der Gast, und umgekehrt', () => {
  const t = teller('schnipo'), essen = (s) => { const x = sicht({ ...t, schaum: s }); return Object.values(x.stuecke).reduce((a, b) => a + b, 0); }; let vor = essen(0); const ganz = vor; for (let s = 0.1; s <= 1.001; s += 0.1) { const jetzt = essen(s); assert.ok(jetzt <= vor, `${s}: ${vor} → ${jetzt}`); vor = jetzt; } assert.ok(vor < ganz * 0.12, 'voll ist fast nichts mehr zu sehen: ' + vor / ganz); assert.ok(essen(0.3) > ganz * 0.4, 'mit einem Klecks noch viel');
  assert.ok(KUGELN.length <= 20); const K = schaumKugeln(1); for (let i = 0; i < KUGELN.length; i++) assert.ok(Math.hypot(K[i * 4], K[i * 4 + 2]) + K[i * 4 + 3] < 0.262, 'er quillt nicht über den Tellerrand'); assert.ok(schaumKugeln(0).every((v, i) => i % 4 !== 3 || v === 0));
  const s = schwarz('schnipo'); assert.ok(makel(s, 'schnipo').some((m) => m.art === 'verbrannt' && m.sichtbar)); assert.ok(makel({ ...s, schaum: 0.95 }, 'schnipo').some((m) => m.art === 'verbrannt' && !m.sichtbar), 'zugedeckt ist es vertuscht');
});
test('Er wächst in knapp zwei Sekunden und fällt in sechzehn zusammen. Verschickt wird nur diese eine Zahl', () => {
  const x = kueche(), { k, z } = x; k.plan.gast = 1e9; const id = PLAN.PASS[0]; z.gef[id].teller = teller('schnipo'); hin(x, id); x.s.hand = { art: 'loescher' }; z.geraete.loescher = false; k.schritt(DT); laufe(k, 0.3); x.aus.length = 0; spritz(x, 1.9); assert.ok(z.gef[id].teller.schaum > 0.93, String(z.gef[id].teller.schaum)); assert.equal(x.s.strahl, null);
  const pfade = x.aus.filter((m) => m.t === 'd').flatMap((m) => Object.keys(m.d)); assert.ok(pfade.includes(`gef/${id}/teller/schaum`)); assert.ok(!pfade.includes('gef/' + id)); assert.ok(pfade.filter((p) => p === `gef/${id}/teller/schaum`).length < 14, 'und nicht bei jedem Bild'); laufe(k, 8); assert.ok(nah(z.gef[id].teller.schaum, 0.47, 0.07), String(z.gef[id].teller.schaum)); laufe(k, 8.5); assert.ok(!('schaum' in z.gef[id].teller)); assert.equal(k.schaeumt, false); assert.equal(x.aus.filter((m) => m.t === 'd').flatMap((m) => Object.entries(m.d)).filter(([p]) => p.endsWith('/schaum')).at(-1)[1], null); amOrt(FINALE);
});
test('Reisst die Verbindung ab, und er hatte einen Teller mit Schaum in der Hand: Der fällt trotzdem zusammen, und wer zurückkommt, hat wieder einen sauberen', () => {
  const x = kueche({ n: 2 }), { k, z, s } = x; k.plan.gast = 1e9; Object.assign(s, { raum: 'k', x: 0, z: 0.4, hand: { ...teller(z.karte[0]), schaum: 0.6 } }); k.schaeumt = true; laufe(k, 0.5); k.abwesend('p0'); laufe(k, 3); assert.ok(z.sp.p0.hand.schaum < 0.42, String(z.sp.p0.hand.schaum)); k.beitreten('p0', 'Koch0', 0); laufe(k, 10); assert.equal(z.sp.p0.hand.art, 'teller'); assert.ok(!('schaum' in z.sp.p0.hand)); assert.equal(k.schaeumt, false); amOrt(FINALE);
});
test('Auch auf einem Teller, der durch die Luft fliegt, fällt der Schaum weiter zusammen', () => {
  const x = kueche({ n: 2 }), { k, z, s, o } = x; k.plan.gast = 1e9; z.gaeste = {}; Object.assign(s, { raum: 'k', x: 0, z: 0.4, w: Math.PI / 2, hand: { ...teller(z.karte[0]), schaum: 0.9 } }); k.schaeumt = true; Object.assign(o, { raum: 'k', x: 2.2, z: 0.4, w: -Math.PI / 2, hand: null }); laufe(k, 0.3); k.befehl('p0', { t: 'wurf', w: Math.PI / 2, zu: 'p1' }); laufe(k, 0.1); assert.equal(k.fluege.length, 1); laufe(k, 2); assert.equal(o.hand?.art, 'teller', 'gefangen'); laufe(k, 16); assert.equal(o.hand.schaum, undefined); assert.equal(k.schaeumt, false); amOrt(FINALE);
});
test('Verkohltes unter Schaum: Er sieht es nicht. Fällt der Schaum, während er davorsteht, stellt er die Frage doch noch, genau einmal', () => {
  const x = kueche(), { k, z } = x, g = gast(x), t = zugedeckt(g.gericht); x.s.hand = t; k.servieren(g, x.s); assert.equal(Object.keys(k.fragen).length, 0); assert.ok(g.makel.some((m) => m.art === 'verbrannt' && !m.sichtbar)); const f = g.feil; f.nerven = 99; assert.equal(f.frage, false); const vorher = f.preis; const n = davor(x, g);
  for (let i = 0; i < 40 && !x.e('vorschein').length; i++) { k.befehl('p0', { t: 'tun', z: wohin(g), a: 'klack' }); laufe(k, 0.5); } assert.equal(x.e('vorschein').length, 1); assert.equal(x.e('vorschein')[0].art, 'verbrannt'); assert.ok(k.fragen.p0); assert.ok(f.frage); assert.ok(L.moment.some((m) => x.sagt().startsWith(m))); const frage = x.aus.filter((m) => m.t === 'frage').at(-1); assert.deepEqual([frage.an, frage.g, frage.namen.length], ['p0', g.id, 3]);
  const richtig = k.fragen.p0.richtig, mal = f.preis; k.befehl('p0', { t: 'name', i: richtig }); assert.equal(f.frage, false); assert.ok(f.preis > mal, 'eine gute Ausrede macht es zur Spezialität'); laufe(k, 1); for (let i = 0; i < 12; i++) { if (!g.feil) break; k.befehl('p0', { t: 'tun', z: wohin(g), a: 'klack' }); laufe(k, 0.5); } assert.equal(x.e('vorschein').length, 1); assert.ok(vorher > 0 && n); amOrt(FINALE);
});
test('Greift er vorher zu, ist es vertuscht, und dafür gibt es Trinkgeld', () => { const x = kueche(), { k } = x, g = gast(x), t = zugedeckt(g.gericht); x.s.hand = t; k.servieren(g, x.s); g.feil.dauer = 0.3; laufe(k, 14, () => g.gezahlt !== undefined); assert.ok(g.gezahlt > 0); laufe(k, 40, () => k.zahlen.vertuscht); assert.ok(k.zahlen.vertuscht >= 1); laufe(k, 0.1); assert.equal(k.deckt[g.id], undefined); amOrt(FINALE); });
test('Verschwindet unter dem Schaum, wonach er eben fragt, hat er es sich wohl eingebildet', () => {
  const x = kueche(), { k, z } = x, g = gast(x); x.s.hand = schwarz(g.gericht); k.servieren(g, x.s); const art = k.fragen.p0.art; assert.equal(art, 'verbrannt'); const n = davor(x, g); spritz(x, 2.2, { n: n.teller, bis: () => !k.fragen.p0 }); assert.equal(k.fragen.p0, undefined); assert.ok(L.weg.includes(x.sagt()), x.sagt()); assert.equal(g.feil.frage, false); assert.ok(g.makel.every((m) => m.art !== 'verbrannt' || !m.sichtbar)); amOrt(FINALE);
});
test('Schaum ersetzt nichts: Ohne Sauce fehlt sie, und ein Stück weniger bleibt ein Stück weniger', () => {
  const x = kueche(), g = gast(x), ohne = teller('portion', { sauce: false }); ohne.schaum = 0.6; g.gericht = 'portion'; x.s.hand = ohne; x.k.servieren(g, x.s); assert.ok(g.makel.some((m) => m.art === 'trockenteller' && m.sichtbar), JSON.stringify(g.makel)); const y = kueche(), h = gast(y), halb = teller(h.gericht); halb.teile = halb.teile.slice(0, 1); halb.schaum = 0.9; y.s.hand = halb; y.k.servieren(h, y.s); assert.ok(h.makel.some((m) => m.art === 'fehlt' && m.sichtbar)); amOrt(FINALE);
});
test('Ein ordentlicher Klecks ist eine Spezialität: ein wenig teurer, im Finale mehr, und es steht auf dem Zettel', () => {
  for (const [ort, mal, name] of [['ausfahrt', 1.15, 'mit Schaum'], [FINALE, 1.3, 'mit Espuma']]) { const preis = (schaum) => { const x = kueche({ ort }), g = gast(x), t = teller(g.gericht); if (schaum) t.schaum = schaum; x.s.hand = t; x.k.servieren(g, x.s); return [x.k.wertVon(g), zusatz(x.z, g.teller), x.sagt(), g.gericht]; }; const [a, , , ger] = preis(0), [b, z, s] = preis(0.5); assert.equal(datenVon(ort).LOESCHER.teller.mal, mal); assert.ok(nah(b / a, mal, 0.04), `${ort}: ${a} → ${b}, ${ger}`); assert.equal(z, name); assert.ok(datenVon(ort).LOESCHER.sahne.includes(s)); assert.equal(preis(0.15)[0], a, 'ein Hauch zählt nicht'); } amOrt(FINALE);
  const x = kueche(), g = gast(x); serviert(x, g, undefined, 99); const p = g.feil.preis, n = davor(x, g); spritz(x, 0.8, { n: n.teller }); assert.ok(g.teller.espuma); assert.ok(g.feil.preis > p, 'auch, wenn er schon davorsteht'); amOrt(FINALE);
});
test('Vor lauter Schaum kein Essen mehr: «Haben Sie mir eine Wolke serviert?» Mit dem richtigen Namen ist es Espuma', () => {
  let gefragt = 0; for (const samen of [7, 11, 23]) { const x = kueche({ samen }), { k } = x, g = gast(x), t = teller(g.gericht); t.schaum = 1; t.teile = t.teile.map((q) => ({ ...q, p: [q.p[0] * 0.8, q.p[1], q.p[2] * 0.8] })); x.s.hand = t; k.servieren(g, x.s); if (k.fragen.p0?.art !== 'schaum') continue; gefragt++; assert.ok([...D.MAKEL.schaum.frage, ...D.SPEISEKARTE.frage.schaum].includes(x.sagt())); const fr = x.aus.filter((m) => m.t === 'frage').at(-1); assert.ok(D.MAKEL.schaum.namen.includes(fr.namen[k.fragen.p0.richtig])); k.befehl('p0', { t: 'name', i: k.fragen.p0.richtig }); assert.ok(g.teller.espuma); assert.match(zusatz(x.z, g.teller), /Schaum/); } assert.ok(gefragt >= 1);
  const x = kueche(), { k } = x, g = gast(x), t = teller(g.gericht); t.schaum = 1; t.teile = t.teile.map((q) => ({ ...q, p: [q.p[0] * 0.8, q.p[1], q.p[2] * 0.8] })); x.s.hand = t; k.servieren(g, x.s); assert.equal(k.fragen.p0.art, 'schaum'); laufe(k, 9, () => !k.fragen.p0); assert.ok(L.harmlos.includes(x.sagt()), 'fällt der Schaum vorher, sieht er es ja: ' + x.sagt()); assert.ok(!g.makel.some((m) => m.art === 'schaum')); amOrt(FINALE);
});
test('Wer den Teller noch einmal anrichtet, wischt den Schaum weg. Und auf Mensatablett, leeren Teller und schmutziges Geschirr geht keiner', () => {
  const x = kueche(), { k, z, s } = x; k.plan.gast = 1e9; const id = PLAN.PASS[0]; z.gef[id].teller = { ...teller('schnipo'), schaum: 0.8 }; k.schaeumt = true; hin(x, id); s.hand = null; k.befehl('p0', { t: 'mini', an: true, z: id }); assert.equal(s.mini, id); laufe(k, 0.8 * L.teller.wischt + 0.1); assert.ok(!z.gef[id].teller.schaum); k.befehl('p0', { t: 'mini', an: false });
  for (const t of [{ art: 'teller', teile: [], sauce: [], gruen: [], salz: 0 }, { ...teller('schnipo'), tablett: true }, { art: 'teller', dreckig: true, anzahl: 1, teile: [], sauce: [] }]) { z.gef[id].teller = t; hin(x, id); s.hand = { art: 'loescher' }; z.tank.n = 1; spritz(x, 0.5); assert.ok(!t.schaum); } amOrt(FINALE);
});
test('Beim Essen: «Schmeckt nach Seife. Sehr modern.»', () => { const x = kueche({ ort: 'ochsen' }), { k } = x, g = gast(x), t = teller(g.gericht); t.schaum = 0.75; x.s.hand = t; k.servieren(g, x.s); k.fragen = {}; if (g.feil) { g.feil.frage = false; g.feil.dauer = 0.4; } laufe(k, 8, () => L.seifeSagt.includes(x.sagt())); assert.ok(L.seifeSagt.includes(x.sagt()), x.sagt()); amOrt(FINALE); });

// ---------- Zusammenspiel ----------
test('Schaum löscht die Flamme auf dem Teller, und danach brennt er nicht mehr an', () => {
  const x = kueche({ n: 2, geraete: ['brenner'] }), { k, z, s, o } = x, g = gast(x); serviert(x, g, undefined, 99); hin(x, wohin(g), o); o.hand = { art: 'brenner' }; z.geraete.brenner = false; k.lunte = 99; k.befehl('p1', { t: 'tun', z: wohin(g), a: 'flammen' }); laufe(k, 0.2); assert.ok(z.flamme); assert.ok(g.feil.gebannt !== undefined); const n = davor(x, g); spritz(x, 0.5, { n: n.teller }); assert.equal(z.flamme, null); assert.ok(x.e('zischt').length); assert.equal(g.feil.gebannt, undefined); assert.equal(flammbar(z, wohin(g)), null); amOrt(FINALE);
});
test('Der Hummer auf dem Teller schüttelt sich und frisst einen Augenblick nicht. Am Boden auch', () => {
  const x = kueche({ geraete: ['kiste'] }), { k, z, s } = x, g = gast(x); serviert(x, g, undefined, 99); hin(x, wohin(g)); s.hand = { art: 'hummer' }; z.hummer.getragen = true; k.befehl('p0', { t: 'tun', z: wohin(g), a: 'krebs' }); assert.ok(g.teller.krebs); const n = davor(x, g); spritz(x, 0.5, { n: n.teller }); assert.equal(x.e('krebsSchaum').length, 1); assert.ok(g.teller.krebs.ab > z.t + 0.5);
  const y = kueche({ ort: FINALE }), h = y.z.hummer; Object.assign(h, { los: true, raum: 'k', x: y.s.x, z: y.s.z - 1.1, seit: y.z.t }); y.s.hand = { art: 'loescher' }; y.s.w = Math.PI; y.k.plan.gast = 1e9; spritz(y, 0.6); assert.ok(y.e('krebsSchaum').length >= 1); amOrt(FINALE);
});
test('Hatschi pustet ihm den Schaum vom Gesicht', () => { const x = kueche({ geraete: ['muehle', 'kiste'] }), { k, z } = x, g = gast(x), f = serviert(x, g, undefined, 99); Object.assign(g, { blind: z.t + 6, bart: z.t + 20 }); g.teller.pfeffer = 5; k.nasen[g.id] = { n: 5, genug: 5, alarm: 0, ruhe: 0, stein: false, trug: 0, wer: 'p0', echt: true }; f.niest = z.t + 0.1; laufe(k, 0.5); assert.equal(g.blind, 0); assert.equal(g.bart, 0); assert.ok(x.e('hatschi').length); amOrt(FINALE); });
test('Der Rückstoss schiebt einen zurück, aber nie aus der Reichweite des Gasts, mit dem man feilscht: «Teurer!» geht auch nach sechs Sekunden Schaum', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette', 'zug', FINALE]) {
    const x = kueche({ ort }), { z, s } = x, g = gast(x), B = Object.assign(Object.create(Loescherbild.prototype), { w: { figuren: new Map() } });
    const zurueck = () => { davor(x, g); s.strahl = 'g:' + g.id; const ich = { raum: s.raum, x: s.x, z: s.z, w: s.w }; B.druck = 0; for (let i = 0; i < 360; i++) B.schieben(1 / 60, { z, selbst: s }, ich); return { ich, weit: Math.hypot(ich.x - s.x, ich.z - s.z) }; };
    const frei = zurueck(); assert.ok(frei.weit > 0.25, ort + ': Er schiebt nicht: ' + frei.weit); if (!regeln(ort).feilschen || !serviert(x, g, undefined, 99)) continue;
    const { ich, weit } = zurueck(), ziel = bestesZiel(z, { ...s, ...ich, n: -0.2 }, true); assert.ok(weit > 0.1 && weit <= frei.weit + 0.001, ort + ': ' + weit); assert.ok(ziel?.aktionen.some((a) => a.a === 'klack'), `${ort}: nach ${weit.toFixed(2)} m geht kein «Teurer!» mehr`);
  }
});
test('Von oben zielt niemand genau: Wer vor einem Gast steht und drückt, trifft ihn (oder den Teller, auf den er wartet), auch wenn er schräg dasteht. Wer schon jemanden vor der Düse hat, trifft den', () => {
  const bild = (x, g, mehr = {}) => { const { s } = x, wo = zu(g, s), ich = { id: 'p0', raum: s.raum, x: s.x, z: s.z, w: s.w }; return { ich, B: Object.assign(Object.create(Loescherbild.prototype), { t: 9, ab: -9, w: { ichSicht: false, raum: s.raum, figuren: new Map(), gaeste: new Map([[g.id, { visible: true, position: { x: wo.x, z: wo.z } }]]), ...mehr } }) }; }, dreht = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const ort of ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette', 'zug', FINALE]) for (const schraeg of [1, -1]) {
    const x = kueche({ ort }), { z, s } = x; if (!regeln(ort).feilschen) continue; const g = gast(x), id = wohin(g);
    if (STATIONEN[id].art === 'pass') { z.gef[id].teller = teller(g.gericht); davor(x, g); const { B, ich } = bild(x, g); ich.w = s.w + schraeg; B.drueckt(z, ich, { id }); spritz(x, 0.8, { w: ich.w }); assert.ok(z.gef[id].teller.schaum > 0.2, `${ort}: Der Teller bekommt nichts ab`); assert.ok(!(g.blind > z.t)); z.gef[id].teller = null; }
    serviert(x, g, undefined, 99); davor(x, g); z.tank.n = 1; const { B, ich } = bild(x, g), w = (ich.w = s.w + schraeg); B.drueckt(z, ich, { id }); assert.equal(B.ab, 9); assert.ok(dreht(ich.w, w) > 0.5, ort); spritz(x, 0.5, { w: ich.w }); assert.ok(g.blind > z.t, `${ort}: Es geht daneben`);
  }
  const x = kueche({ n: 2 }), g = gast(x), id = wohin(g); serviert(x, g, undefined, 99); davor(x, g); const w = x.s.w + 1.4, koch = { visible: true, position: { x: x.s.x + Math.sin(w), z: x.s.z + Math.cos(w) } }, geht = (ziel, mehr) => { const { B, ich } = bild(x, g, mehr); ich.w = w; B.drueckt(x.z, ich, ziel); return ich.w === w; };
  assert.ok(!geht({ id })); assert.ok(geht({ id }, { figuren: new Map([['p1', koch]]) }), 'Der Kollege steht vor der Düse'); assert.ok(!geht({ id }, { figuren: new Map([['p0', koch]]) }), 'man selbst zählt nicht'); assert.ok(geht({ id }, { ichSicht: true }), 'In der Ich-Sicht entscheidet das Fadenkreuz'); assert.ok(geht(null)); assert.ok(geht({ id: 'loescher' })); assert.ok(geht({ id: 'b:7' })); amOrt(FINALE);
});
test('Allein geht es auch: am Pass den Teller mit dem Löscher in der Hand hinüberschieben, am Tisch ihn so lange daneben hinstellen', () => {
  { const x = kueche(), { k, z, s } = x, g = gast(x); z.gef[g.platz].teller = teller(g.gericht); davor(x, g); const l = spritzKnopf(z, s, { id: g.platz, aktionen: aktionen(z, s, g.platz) }).aktionen.map((a) => a.a); assert.deepEqual(l, ['spritzen', 'reichen', 'stellen']); k.befehl('p0', { t: 'tun', z: g.platz, a: 'reichen' }); assert.equal(g.zustand, 'schaut'); assert.equal(s.hand.art, 'loescher'); for (let i = 0; i < 2; i++, laufe(k, 3)) assert.deepEqual(spritzKnopf(z, s, { id: g.platz, aktionen: aktionen(z, s, g.platz) }).aktionen.map((a) => a.a), ['spritzen', 'klack', 'stellen'], '«Teurer!» bleibt auf der zweiten Taste, auch solange er noch vergleicht'); }
  for (const ort of ['ochsen', 'zug', FINALE]) { const x = kueche({ ort }), { k, z, s } = x, g = gast(x); davor(x, g); k.befehl('p0', { t: 'tun', z: g.tisch, a: 'stellen' }); assert.deepEqual([s.hand, wo(x)], [null, ['boden']], ort); const b = Object.values(z.boden)[0]; assert.ok(b.ding.steht); assert.ok(Math.hypot(b.x - s.x, b.z - s.z) < 1.2); s.hand = teller(g.gericht); assert.equal(bestesZiel(z, s).id, g.tisch, 'der Tisch geht vor'); k.befehl('p0', { t: 'tun', z: g.tisch, a: 'servieren' }); k.fragen = {}; g.feil.frage = false; const l = aktionen(z, s, g.tisch).map((a) => a.a); assert.deepEqual([l[0], l.at(-1)], ['klack', 'loescher']); k.befehl('p0', { t: 'tun', z: g.tisch, a: 'loescher' }); assert.deepEqual([s.hand, wo(x)], [{ art: 'loescher' }, ['hand p0']]); spritz(x, 0.5); assert.ok(g.blind > z.t, ort); } amOrt(FINALE);
});
test('Hingestellt ist er kein anderer: Man hebt ihn auf wie alles, und nach einem Wurf liegt er', () => { const x = kueche(), { k, z, s } = x; k.plan.gast = 1e9; Object.assign(s, { x: 0, z: 1.6, w: Math.PI, hand: null }); z.geraete.loescher = false; const id = k.aufBoden('k', 0.3, 1.4, { art: 'loescher', steht: true }); assert.deepEqual(aktionen(z, s, 'b:' + id).map((a) => a.text), ['Feuerlöscher nehmen']); k.befehl('p0', { t: 'tun', z: 'b:' + id, a: 'aufheben' }); assert.deepEqual(s.hand, { art: 'loescher' }); k.befehl('p0', { t: 'wurf', w: -Math.PI / 2 }); laufe(k, 3); assert.deepEqual(wo(x), ['boden']); assert.ok(!Object.values(z.boden)[0].ding.steht); amOrt(FINALE); });

// ---------- Titel, Schlagzeile, Versuche ----------
test('Titel «Der Schaumschläger», und bei drei weissen Bärten gleichzeitig eine Schlagzeile', () => {
  const x = kueche({ n: 2 }), { k, z } = x; for (let i = 0; i < 4; i++) k.zaehle('p0', 'schaeumt'); assert.equal(k.titel().find((t) => t.von === 'p0').id, 'schaeumt'); assert.equal(schaumZeile(k), null); const g = gast(x); for (const id of ['801', '802']) z.gaeste[id] = { ...g, id, bart: z.t + 9, zustand: 'ansteht', platz: null }; const n = davor(x, g); spritz(x, 0.5, { n: n.gesicht }); assert.equal(k.baerte.n, 3); x.fest.r = 0.1; assert.match(schaumZeile(k), /3 Gäste/); x.fest.r = 0.9; assert.equal(schaumZeile(k), null);
  x.fest.r = 0.1; const zeile = () => { k.los(); Object.assign(k, { baerte: { n: 4, koch: 'Ada' }, album: [{ note: 9, gericht: z.karte[0], gast: 'X', teller: {}, makel: [] }] }); k.beenden(false); const t = z.ende.zeile; k.inDieHalle(); return L.zeilen.some((f) => f({ n: 4, koch: 'Ada' }) === t); }; assert.deepEqual([zeile(), zeile(), zeile()], [true, false, true], 'nie zwei Tage hintereinander dieselbe Art'); amOrt(FINALE);
});
test('In den Versuchen bleibt es bei Feuer und Kollegen, und der Gast in der Küche wie bisher', () => { for (const p of PROBEN.filter((p) => !p.wieImSpiel)) { const x = kueche({ ort: p.id, abend: 1, n: 2 }), { k, z, s, o } = x; k.plan.gast = 1e9; assert.equal(regeln(p.id).feilschen, false); let f, q; for (let i = 0; i < 400 && !(q && Math.hypot(q.x - f.x, q.z - f.z) > 0.8 && Math.hypot(q.x - f.x, q.z - f.z) < 1.6); i++) { f = freihalten('k', { x: Math.sin(i) * 1.5, z: Math.cos(i * 1.7) * 1.2 }, 0.27); q = freihalten('k', { x: f.x + Math.sin(i * 2.3) * 1.2, z: f.z + Math.cos(i * 2.3) * 1.2 }, 0.27); } Object.assign(o, { raum: 'k' }); Object.assign(s, { raum: 'k', ...f, w: Math.atan2(q.x - f.x, q.z - f.z), hand: { art: 'loescher' } }); Object.assign(o, q); z.gaeste['77'] = { id: '77', name: 'X', figur: 'x', raum: 'k', x: q.x, z: q.z, zustand: 'inKueche', geduld: 1, geduldMax: 1, weg: [], warten: 99, gesehen: {}, sah: {} }; spritz(x, 0.6); if (Math.hypot(o.x - q.x, o.z - q.z) < 0.1) assert.ok(o.schaum > z.t, p.id); assert.ok(!z.gaeste['77']?.blind, p.id); } amOrt(FINALE); });
test('Spritzt niemand, ändert sich nichts und wird kein einziges Mal mehr gewürfelt', () => {
  const lauf = (hand) => { const x = kueche({ n: 1, samen: 5 }); x.s.hand = hand; if (hand) x.z.geraete.loescher = false; laufe(x.k, 60); return [x.fest.n, x.z.t, Object.values(x.z.gaeste).map((g) => [g.id, g.x, g.z, g.geduld, g.zustand])]; }; assert.deepEqual(lauf(null), lauf({ art: 'loescher' }));
  const x = kueche({ n: 1 }); x.k.plan.gast = 1e9; x.s.hand = { art: 'loescher' }; x.z.geraete.loescher = false; laufe(x.k, 1); x.aus.length = 0; laufe(x.k, 5); assert.deepEqual([...new Set(x.aus.filter((m) => m.t === 'd').flatMap((m) => Object.keys(m.d)))].filter((p) => /tank|strahl|schaum/.test(p)), []); amOrt(FINALE);
});

// ---------- Ganze Abende mit einem, der den ganzen Abend nur spritzt ----------
test('Ganze Abende an allen acht Orten: Einer kocht, einer spritzt auf alles und schreit dazu «Teurer!». Nichts bleibt hängen, und es gibt immer genau einen Löscher', { timeout: 300000 }, () => {
  for (const ort of HIER) {
    const samen = 31, x = kueche({ ort, n: 2, abend: 2, samen, geraete: ['brenner', 'kiste', 'muehle', 'haube'].filter((g) => regeln(ort).laden.includes(g)) }), { k, z, s, o } = x, r = zufall(99), koch = new Roboter(k, 'p1'); let i = 0, ziel = null, blindMax = 0;
    while (z.phase === 'abend' && i < 30 * 700) {
      koch.schritt(DT); z.sterne = 10; if (!s.hand && !s.liegt && !s.traeger && !s.mini && i % 15 === 0) { if (z.geraete.loescher) { hin(x, 'loescher'); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'nehmen' }); } else { const b = Object.values(z.boden).find((q) => q.ding.art === 'loescher'); if (b) { Object.assign(s, { raum: b.raum, x: b.x, z: b.z }); k.befehl('p0', { t: 'tun', z: 'b:' + b.id, a: 'aufheben' }); } } }
      if (i % 90 === 0) { const l = Object.values(z.gaeste).filter((g) => !g.traeger); ziel = l[Math.floor(r() * l.length)] || null; if (r() < 0.15) z.tank.n = 1; }
      if (ziel && z.gaeste[ziel.id] && s.hand?.art === 'loescher' && !s.liegt && !s.mini) { const w = i * 0.01, p = ziel.feil && STATIONEN[wohin(ziel)] ? null : { raum: ziel.raum, x: ziel.x + Math.sin(w) * 1.2, z: ziel.z + Math.cos(w) * 1.2 }; if (p) { const f = freihalten(p.raum, { x: p.x, z: p.z }, 0.27); Object.assign(s, { raum: p.raum, ...f }); s.w = Math.atan2(ziel.x - s.x, ziel.z - s.z); } else if (i % 30 === 0) davor(x, ziel); if (i % 5 === 0 && i % 90 < 45) k.befehl('p0', { t: 'spritzen', w: s.w, ...(r() < 0.5 && { n: -r() * 0.9 }) }); if (i % 17 === 0 && ziel.feil && r() < 0.6) k.befehl('p0', { t: 'tun', z: STATIONEN[wohin(ziel)] ? wohin(ziel) : 'g:' + ziel.id, a: r() < 0.7 ? 'klack' : 'wecken' }); }
      if (i % 400 === 399) k.befehl('p0', { t: 'wurf', w: r() * 6 }); if (k.fragen.p0 && r() < 0.1) k.befehl('p0', { t: 'name', i: Math.floor(r() * 3) });
      k.schritt(DT); i++; if (z.phase === 'abend') assert.equal(wo(x).length, 1, `${ort} bei ${z.t}: ${wo(x)}`);
      for (const g of Object.values(z.gaeste)) { assert.ok(Number.isFinite(g.x) && Number.isFinite(g.z), ort); if (g.blind > z.t) blindMax = Math.max(blindMax, g.blind - z.t); if (g.feil) { assert.ok(Number.isFinite(g.feil.preis) && g.feil.preis >= 1, `${ort}: Preis ${g.feil.preis}`); assert.ok(!(g.feil.sieht > z.t + 3)); } if (g.teller?.schaum !== undefined) assert.ok(g.teller.schaum > 0 && g.teller.schaum <= 1); }
      assert.ok(tank(z) >= 0 && tank(z) <= 1);
    }
    assert.ok(z.phase === 'ende', `${ort}: Der Abend geht zu Ende (t = ${z.t.toFixed(0)}, ${Object.values(z.gaeste).map((g) => g.zustand)})`); assert.ok(blindMax <= D.STREICH.blind + 0.01); assert.ok(x.e('streich').filter((m) => m.art === 'schaum').length > 3, ort + ': es wurde auch wirklich geschäumt'); assert.equal(s.strahl ?? null, null);
  } amOrt(FINALE);
});
