// Die Pfeffermühle (src/gemeinsam/muehle.js): mahlen, bis er niest, und was dann alles umfällt
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { LUXUS, FEILSCHEN as F, GERICHTE, GERAETE, STREICHE } from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, regeln } from '../src/gemeinsam/orte/index.js';
import { amOrt, PLAN, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht, plagbar, bestesZiel } from '../src/gemeinsam/aktionen.js';
import { hinweis, aufgaben } from '../src/gemeinsam/hinweis.js';
import { luxusMal, zusatz, lockt, heuteAuch, hummerDaheim } from '../src/gemeinsam/luxus.js';
import { feilTun, griff, schreck } from '../src/gemeinsam/feilschen.js';
import { muehleDa, muehleWo, pfefferMal } from '../src/gemeinsam/muehle.js';
import { HALLE } from '../src/gemeinsam/lager.js';
import { Anfaenger } from './hilfe/roboter.mjs';
import { teller } from './hilfe/teller.mjs';

const M = LUXUS.muehle, zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** Eine Küche mit diesen Geräten. fest.r: Steht dort eine Zahl, würfelt die Küche nur noch diese */
function kueche({ ort = 'ausfahrt', stufe = 0, abend = 2, geraete = ['muehle'], n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null, n: 0 }, zf = zufall(samen), k = new Kueche({ r: () => (fest.n++, fest.r ?? zf()), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen(stufe ? { stufe } : { ort, abend, stufe: 0 }); k.los([]); return { k, z: k.z, s: k.z.sp.p0, t: k.z.sp.p1, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
/** Einer, der auf sein Essen wartet. Danach kommt niemand mehr */
function gast(x, figur = 'x') {
  const { k, z } = x; let g; laufe(k, 90, () => { for (const o of Object.values(z.gaeste)) if (o.zustand === 'bestellen') { const q = STATIONEN[o.tisch]; Object.assign(x.s, { raum: 's', x: q.x, z: q.z + 0.95 }); k.befehl(x.s.id, { t: 'tun', z: o.tisch, a: 'bestellung' }); } return (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil)); });
  assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; Object.assign(g, { figur, durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g;
}
const wo = (g) => (g.schiene && !g.sitzt ? g.platz : g.tisch);
function serviert(x, g, t = teller(g.gericht)) { x.s.hand = t; x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; g.feil.nerven = 99; return g.feil; }
/** Den Koch vor eine Station stellen und einen Knopf drücken, der dort wirklich angeboten wird. In der Küche steht er auf der Küchenseite des Passes, im Saal vor dem Tisch */
function hin(x, id, s = x.s) {
  const q = STATIONEN[id], L = PLAN.DURCH; if (q.art === 'tisch') return Object.assign(s, { raum: 's', x: q.x, z: q.z + 0.95, w: Math.PI }); if (q.art === 'pass' && L) return Object.assign(s, { raum: 'k', x: q.x - (L.a === 'x' ? L.vor * 0.75 : 0), z: q.z - (L.a === 'z' ? L.vor * 0.75 : 0), w: L.a === 'x' ? (L.vor * Math.PI) / 2 : L.vor < 0 ? Math.PI : 0 });
  for (let w = 0; w < 6.3; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p }); } assert.fail('kein Platz vor ' + id);
}
function tu(x, id, a, s = x.s) { hin(x, id, s); const l = aktionen(x.z, s, id); assert.ok(l.some((b) => b.a === a), `${id}: «${a}» wird nicht angeboten, nur ${l.map((b) => b.a)}`); x.k.befehl(s.id, { t: 'tun', z: id, a }); }
/** Eine Umdrehung, und so lange warten, bis die nächste geht */
const dreh = (x, g, s = x.s) => { x.k.befehl(s.id, { t: 'tun', z: wo(g), a: 'mahlen' }); laufe(x.k, 0.2); };
/** Mahlen, bis er niest. Liefert, wie oft gedreht wurde. genug: So viel verträgt seine Nase */
function bisHatschi(x, g, genug) { dreh(x, g); const N = x.k.nasen[g.id]; if (genug) Object.assign(N, { genug, alarm: 0 }); let n = 1; for (; n < 40 && !x.e('hatschi').length; ) { if (!g.feil?.niest) n++; dreh(x, g); } assert.equal(x.e('hatschi').length, 1, 'kein Hatschi'); return x.e('hatschi')[0]; }
/** Wo die Mühle überall ist: genau an einem Ort */
const orte = (x) => { const l = []; if (muehleWo(x.z)) l.push(muehleWo(x.z) === true ? 'daheim' : 'lehnt ' + muehleWo(x.z)); for (const s of Object.values(x.z.sp)) if (s.hand?.art === 'muehle') l.push('hand ' + s.id); for (const b of Object.values(x.z.boden)) if (b.ding.art === 'muehle') l.push('boden ' + b.raum); for (const f of x.k.fluege) if (f.ding.art === 'muehle') l.push('fliegt'); return l; };

test('Sie steht neben dem goldenen Wagen, und wo keiner steht, gibt es sie nicht', () => {
  assert.deepEqual([GERAETE.muehle.preis, GERAETE.muehle.lohnt], [320, true]); for (const o of LEITER) { if (o.id === FINALE) continue; amOrt(o.id); assert.equal(regeln(o.id).laden.includes('muehle'), !!STATIONEN.luxus, o.id); }
  const x = kueche(); assert.ok(muehleDa(x.z) && steht(x.z, 'luxus')); assert.deepEqual(orte(x), ['daheim']); tu(x, 'luxus', 'muehle'); assert.deepEqual([x.s.hand, orte(x)], [{ art: 'muehle' }, ['hand p0']]); tu(x, 'luxus', 'muehleweg'); assert.deepEqual([x.s.hand, orte(x)], [null, ['daheim']]);
  const ohne = kueche({ geraete: [] }); assert.ok(!muehleDa(ohne.z) && !steht(ohne.z, 'luxus')); assert.equal('muehle' in ohne.z.geraete, false); ohne.k.befehl('p0', { t: 'tun', z: 'luxus', a: 'muehle' }); assert.equal(ohne.s.hand, null);
  const fin = kueche({ ort: FINALE }); if (!STATIONEN.luxus) { assert.equal(muehleDa(fin.z), false); laufe(fin.k, 20); assert.equal(fin.z.phase, 'abend'); } amOrt(FINALE);
});
test('Es gibt genau eine: Sie lehnt, wo man sie hinstellt, fällt, wenn jemand geht, und kommt nie abhanden', () => {
  const x = kueche({ n: 2 }), id = PLAN.PASS[1]; tu(x, 'luxus', 'muehle'); tu(x, id, 'anlehnen'); assert.deepEqual(orte(x), ['lehnt ' + id]); hin(x, 'luxus'); assert.ok(!aktionen(x.z, x.s, 'luxus').some((a) => a.a === 'muehle'), 'am Wagen steht sie nicht mehr'); tu(x, id, 'muehle', x.t); assert.deepEqual(orte(x), ['hand p1']);
  x.k.abwesend('p1'); assert.deepEqual(orte(x), ['boden k']); laufe(x.k, 1); assert.deepEqual(orte(x), ['boden k']); const b = Object.values(x.z.boden)[0]; Object.assign(x.s, { x: b.x, z: b.z - 0.5 }); const l = aktionen(x.z, x.s, 'b:' + b.id); assert.equal(l[0].text, 'Pfeffermühle aufheben'); x.k.befehl('p0', { t: 'tun', z: 'b:' + b.id, a: 'aufheben' }); assert.deepEqual(orte(x), ['hand p0']);
  x.k.befehl('p0', { t: 'wurf', w: 0 }); assert.deepEqual(orte(x), ['fliegt']); laufe(x.k, 3); assert.equal(orte(x).length, 1); x.z.boden = {}; for (const s of Object.values(x.z.sp)) s.hand = null; laufe(x.k, 0.1); assert.deepEqual(orte(x), ['daheim']);
});
test('Jede Umdrehung macht den Teller teurer; solange gemahlen wird, ruht seine Hand, und er erschrickt nicht', () => {
  const x = kueche({ n: 2 }), g = gast(x), f = serviert(x, g), id = wo(g); f.nerven = 1.5; tu(x, 'luxus', 'muehle'); hin(x, id); laufe(x.k, 1.4); feilTun(x.k, x.t, id, 'klack'); laufe(x.k, 1.2); const s0 = schreck(f, x.z.t, F), w0 = griff(f, x.z.t), p0 = f.preis; assert.ok(s0 > 5 && w0 > 0.1);
  assert.deepEqual(aktionen(x.z, x.s, id).slice(0, 2).map((a) => a.a), ['mahlen', 'klack']); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 99, alarm: 0 }); const preise = [p0, f.preis]; for (let i = 0; i < 9; i++) { laufe(x.k, 0.3); dreh(x, g); preise.push(f.preis); }
  for (let i = 1; i < preise.length; i++) assert.ok(preise[i] > preise[i - 1], preise.join(' ')); assert.ok(Math.abs(griff(f, x.z.t) - w0) < 0.06, 'die Hand steht still'); assert.ok(Math.abs(schreck(f, x.z.t, F) - s0) < 1.5, 'er erschrickt nicht, und es verfliegt auch nichts');
  assert.equal(g.teller.pfeffer, 10); assert.equal(zusatz(x.z, g.teller), 'mit Pfeffer'); assert.ok(Math.abs(luxusMal(x.z, g.teller) - pfefferMal(g.teller, LUXUS)) < 1e-9); laufe(x.k, M.schaut + 0.4); assert.ok(griff(f, x.z.t) > w0 + 0.05, 'danach greift er weiter'); feilTun(x.k, x.t, id, 'klack'); assert.equal(griff(f, x.z.t), 0, 'ein Kollege darf dazwischenrufen'); laufe(x.k, 6, () => x.e('verkauft').length); assert.equal(x.e('verkauft')[0].n, x.z.geld); assert.ok(x.z.geld > preise.at(-1));
  assert.equal(pfefferMal({ pfeffer: 99 }, LUXUS), M.hoechstens); assert.equal(pfefferMal({}, LUXUS), 1);
});
test('Keine Zündschnur ist zweimal gleich lang, und in den Zustand schreibt die Küche sie nicht', () => {
  const l = [], frueh = []; for (let samen = 1; samen <= 24; samen++) { const x = kueche({ samen }), g = gast(x); serviert(x, g).seit = 1e9; tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); const N = x.k.nasen[g.id]; assert.ok(!JSON.stringify(x.z).includes('genug') && !JSON.stringify(x.aus).includes('genug')); l.push(N.genug); if (N.alarm) frueh.push([N.alarm, N.genug]); const h = bisHatschi(x, g); assert.equal(h.n, N.genug); }
  assert.ok(Math.min(...l) >= M.nase[0] && Math.max(...l) <= M.nase[1], l.join(' ')); assert.ok(new Set(l).size > 6, l.join(' ')); assert.ok(frueh.length > 3 && frueh.length < 18 && frueh.every(([a, b]) => a >= 3 && a < b), JSON.stringify(frueh));
  const x = kueche(), g = gast(x, F.kinder[0]); serviert(x, g).seit = 1e9; tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); assert.ok(x.k.nasen[g.id].genug <= M.kinder[1], 'Kinder niesen früher');
});
test('Falscher Alarm: Alle halten den Atem an, und dann geht es wieder', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 12, alarm: 3, trug: 0 }); dreh(x, g); assert.equal(f.nase, 0); dreh(x, g); assert.ok(f.niest > x.z.t); assert.equal(x.e('haaa').length, 1); assert.deepEqual(aktionen(x.z, x.s, wo(g)).slice(0, 2).map((a) => a.text), ['Haaa …', 'Moment …']);
  const n = g.teller.pfeffer, p = f.preis; dreh(x, g); feilTun(x.k, x.s, wo(g), 'klack'); assert.deepEqual([g.teller.pfeffer, f.preis], [n, p], 'solange geht gar nichts'); laufe(x.k, 3, () => x.e('gehtwieder').length); assert.equal(x.e('gehtwieder').length, 1); assert.deepEqual([f.niest, f.nase, x.e('hatschi').length], [0, 0, 0]); assert.ok(g.feil && g.teller.teile.length); dreh(x, g); assert.equal(g.teller.pfeffer, n + 1);
});
test('Den Steinernen sieht man nichts an, auch nicht vor dem Knall', () => { const x = kueche(), g = gast(x, F.stein[0]), f = serviert(x, g); f.seit = 1e9; tu(x, 'luxus', 'muehle'); hin(x, wo(g)); const h = bisHatschi(x, g, 9); assert.ok(h.stein); assert.ok(x.e('gemahlen').every((m) => m.nase === 0)); assert.ok(x.e('haaa')[0].dauer < 0.6); });
test('HATSCHI: Das Essen fliegt dem Koch ins Gesicht, der Teller ist leer, und es kostet weder Sterne noch Geld', () => {
  const x = kueche({ n: 2 }), g = gast(x); x.z.geld = 77; serviert(x, g); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); Object.assign(x.t, { x: -2, z: 2.2 }); const vor = { x: x.s.x, z: x.s.z }, zutat = g.teller.teile[0].z, h = bisHatschi(x, g, 6);
  const flug = h.wen[0][1]; assert.deepEqual([h.wen.map(([id]) => id), h.n, h.raum], [['p0'], 6, 'k']); assert.ok(flug > 0.1 && flug < 0.4, 'zuerst fliegt es bis zu ihm'); laufe(x.k, flug + 0.05); assert.deepEqual([x.s.fleck.art, x.s.hand], [zutat, null]); assert.ok(x.s.liegt > 0 && x.e('geniest').length === 1); assert.deepEqual([g.zustand, g.feil, g.teller, g.raum], ['wartet', undefined, null, 's']); assert.equal(x.z.gef[g.platz].teller.teile.length, 0); assert.equal(x.z.gef[g.platz].teller.pfeffer, undefined);
  assert.ok(h.chor.some(([wer]) => wer === 'p1') && !h.chor.some(([wer]) => wer === 'p0' || wer === g.id), 'Gesundheit rufen alle anderen'); const da = x.e('sagt').length; laufe(x.k, M.pointe + 0.3); assert.ok(M.haltSagt.includes(x.e('sagt').slice(da).at(-1).text), 'jetzt sagt er halt'); const weit = Math.hypot(x.s.x - vor.x, x.s.z - vor.z); assert.ok(weit > 0.5 && weit < 1.6, `rutscht ${weit}`); laufe(x.k, 8); assert.deepEqual([x.z.sterne, x.z.geld, x.e('stern').length], [10, 77, 0]); assert.equal(orte(x).length, 1);
});
test('Wer vor dem Knall davonläuft, bekommt nichts ab', () => { const x = kueche(), g = gast(x); serviert(x, g); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 4, alarm: 0 }); for (let i = 0; i < 3; i++) dreh(x, g); assert.ok(g.feil.niest); Object.assign(x.s, { x: -2.6, z: 2.3 }); laufe(x.k, 3, () => x.e('hatschi').length); assert.deepEqual(x.e('hatschi')[0].wen, []); assert.equal(x.s.hand.art, 'muehle'); assert.equal(x.s.fleck, null); });
test('Die Schlange fällt um wie Kegel, je teurer der Teller, desto weiter; wer sitzt, plumpst vom Stuhl', () => {
  const steh = (x, g, n) => Array.from({ length: n }, (_, i) => { const id = 'k' + i; return (x.z.gaeste[id] = { ...JSON.parse(JSON.stringify(g)), id, name: id, zustand: 'ansteht', platz: null, tisch: null, teller: null, feil: undefined, warten: 1e4, tempo: 1, weg: [[g.x - 0.9 - i * 0.75, g.z, 1e4]], x: g.x - 0.9 - i * 0.75, z: g.z, raum: 's', geduld: 20, geduldMax: 90 }); });
  const knall = (mal) => { const x = kueche(), g = gast(x), f = serviert(x, g); f.mal = mal; const l = steh(x, g, 5); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); const h = bisHatschi(x, g, 5); laufe(x.k, 0.9); return { n: h.kegel, liegen: l.filter((o) => o.liegt > 0).length, e: x.e('kegel').length, geduld: l.filter((o) => !(o.liegt > 0)).map((o) => o.geduld) }; };
  const klein = knall(1), gross = knall(9); assert.ok(klein.n >= 1 && gross.n > klein.n, JSON.stringify([klein, gross])); assert.deepEqual([gross.liegen, gross.e], [gross.n, gross.n]); assert.ok(klein.geduld.every((q) => q > 24), 'wer zusieht, vergisst die Zeit');
  const x = kueche({ ort: 'ochsen' }), g = gast(x), f = serviert(x, g); f.mal = 6; const q = Object.values(x.z.gaeste).find((o) => o !== g && ['wartet', 'stamm', 'isst', 'bestellen'].includes(o.zustand)) || (x.z.gaeste.q = { ...JSON.parse(JSON.stringify(g)), id: 'q', zustand: 'isst', feil: undefined, warten: 1e4, x: g.x - 1.4, z: g.z }); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); const h = bisHatschi(x, g, 6); assert.deepEqual([h.raum, h.wen.map(([id]) => id)], ['s', ['p0']]); laufe(x.k, 0.4); assert.ok(x.s.liegt > 0); laufe(x.k, 1); if (Math.hypot(q.x - g.x, q.z - g.z) < 3) assert.ok(x.e('kegel').some((m) => m.g === q.id && m.stuhl)); laufe(x.k, 6); assert.ok(!(q.liegt > 0)); assert.equal(x.z.sterne, 10);
});
test('Der Hummer fliegt mit, und solange alle den Atem anhalten, kaut auch er nicht', () => {
  const x = kueche({ geraete: ['kiste', 'muehle'], n: 2 }), g = gast(x); serviert(x, g); tu(x, 'luxus', 'hummer', x.t); tu(x, wo(g), 'krebs', x.t); Object.assign(x.t, { x: -2.5, z: 2.3 }); assert.equal(zusatz(x.z, { ...g.teller, pfeffer: 1 }), 'mit Hummer und Pfeffer'); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 5, alarm: 0 }); for (let i = 0; i < 4; i++) dreh(x, g); assert.ok(g.feil.niest); g.teller.krebs.ab = 0; const n = x.e('happs').length; laufe(x.k, 0.4); assert.equal(x.e('happs').length, n);
  laufe(x.k, 3, () => x.e('hatschi').length); assert.ok(x.k.fluege.some((f) => f.ding.art === 'hummer')); laufe(x.k, 40, () => hummerDaheim(x.z)); assert.ok(hummerDaheim(x.z));
});
test('Ansteckend: Wer nah steht, niest auch, jeder höchstens einmal, und was er trägt, fliegt davon', () => {
  const x = kueche({ n: 4 }), g = gast(x); serviert(x, g); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); const l = ['p1', 'p2', 'p3'].map((id) => x.z.sp[id]); Object.assign(l[0], { x: x.s.x - 0.4, z: x.s.z + 1.3, hand: teller('portion') }); Object.assign(l[1], { x: x.s.x - 1.2, z: x.s.z + 1.6 }); Object.assign(l[2], { x: -3, z: 2.4 }); bisHatschi(x, g, 5); laufe(x.k, 12);
  const n = x.e('kochniest').map((m) => m.wer); assert.ok(n.includes('p0') && n.includes('p1'), n.join(' ')); assert.equal(new Set(n).size, n.length, 'jeder nur einmal'); assert.ok(!n.includes('p3'), 'wer weit weg steht, bleibt trocken'); assert.equal(l[0].hand, null); assert.ok(x.e('wurf').some((m) => m.f.ding.art === 'teller')); assert.equal(x.k.pfeffer.length, 0, 'und dann ist Ruhe');
});
test('Manchmal kommt es erst, wenn er schon bezahlt hat: Das Geld bleibt da', () => {
  const x = kueche({ n: 1 }), g = gast(x), f = serviert(x, g); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 9, alarm: 0 }); for (let i = 0; i < 7; i++) dreh(x, g); x.fest.r = 0.01; f.halt = 0; f.seit = -99; laufe(x.k, 0.1); assert.equal(x.e('verkauft').length, 1); const geld = x.z.geld; x.fest.r = null; laufe(x.k, 8, () => x.e('hatschi').length); assert.ok(x.e('hatschi')[0].spaet); assert.deepEqual(x.e('hatschi')[0].wen, []); laufe(x.k, 3); assert.ok(x.z.geld >= geld); assert.equal(x.z.sterne, 10);
});
test('Die Leiter-Nummer: Wer sich mit ihr umdreht, räumt Kollegen und Stehende ab, aber niemanden, der gerade feilscht', () => {
  const x = kueche({ n: 2 }), g = gast(x); Object.assign(x.s, { x: 0, z: 2.2, w: 0 }); Object.assign(x.t, { x: 0.9, z: 2.2 }); const dreht = (m) => x.k.befehl('p0', { t: 'schwenk', r: 1, ...m }); dreht({ wen: 'p1' }); assert.ok(!(x.t.liegt > 0), 'ohne Mühle geht das nicht'); x.s.hand = { art: 'muehle' }; x.z.geraete.muehle = false; Object.assign(x.t, { x: 2.2 }); dreht({ wen: 'p1' }); assert.ok(!(x.t.liegt > 0), 'zu weit weg'); Object.assign(x.t, { x: 0.9 }); dreht({ wen: 'p1' }); assert.ok(x.t.liegt > 0); assert.equal(x.e('leiter').length, 1); assert.ok(x.t.rutsch[1] < -1, 'er fliegt in Drehrichtung');
  laufe(x.k, 2); Object.assign(x.t, { x: 0.9, z: 2.2 }); dreht({ wen: 'p1' }); assert.ok(!(x.t.liegt > 0), 'eben erst'); laufe(x.k, M.leiter.schont); Object.assign(x.t, { x: 0.9, z: 2.2 }); dreht({ wen: 'p1' }); assert.ok(x.t.liegt > 0);
  Object.assign(x.s, { raum: 's', x: g.x - 0.9, z: g.z }); Object.assign(g, { zustand: 'wartet' }); dreht({ gast: g.id }); assert.ok(!(g.liegt > 0), 'wer auf sein Essen wartet, bleibt stehen'); g.zustand = 'ansteht'; laufe(x.k, 0.5); dreht({ gast: g.id }); assert.ok(g.liegt > 0); assert.equal(x.z.sterne, 10); assert.equal(x.e('umgehauen').length, 2);
  for (const m of [{ wen: {} }, { gast: 'gibtsnicht' }, { wen: 'p0' }, {}]) dreht(m);
});
test('Taste Q: Pfeffer in die Nase des Kollegen, und zwei Sekunden später fliegt ihm alles aus der Hand', () => {
  const x = kueche({ n: 2 }); Object.assign(x.s, { x: 0, z: 2.2, w: Math.PI / 2, hand: { art: 'muehle' } }); x.z.geraete.muehle = false; Object.assign(x.t, { x: 0.9, z: 2.2, hand: teller('portion') }); const P = plagbar(x.z, x.s); assert.deepEqual([P.wen, P.art], ['p1', 'pfeffer']); x.k.befehl('p0', { t: 'plagen', wen: 'p1' }); assert.equal(x.e('streich')[0].art, 'pfeffer'); assert.equal(x.s.hand.art, 'muehle'); laufe(x.k, M.streich - 0.3); assert.ok(x.t.hand); laufe(x.k, 0.5); assert.deepEqual([x.e('kochniest').length, x.t.hand], [1, null]); assert.ok(x.t.schonung.pfeffer > x.z.t + STREICHE.muehle.schonung - 3); assert.equal(plagbar(x.z, x.s), null);
});
test('Mit ihr auf der Schulter schiebt man den fertigen Teller hinüber, und wer umgefallen ist, wird mit Pfeffer geweckt', () => {
  const x = kueche(), g = gast(x), id = wo(g); x.z.gef[id].teller = { ...teller(g.gericht), fertig: true }; tu(x, 'luxus', 'muehle'); tu(x, id, 'reichen'); assert.ok(g.feil && g.teller.teile.length); assert.equal(x.s.hand.art, 'muehle'); x.k.fragen = {}; g.feil.frage = false; assert.equal(aktionen(x.z, x.s, id)[0].a, 'mahlen');
  Object.assign(g.feil, { liegt: x.z.t + F.liegt }); g.liegt = 9; assert.deepEqual(aktionen(x.z, x.s, id).map((a) => a.a), ['pfefferwecken', 'wecken']); x.k.befehl('p0', { t: 'tun', z: id, a: 'pfefferwecken' }); assert.equal(x.e('geweckt').length, 1); laufe(x.k, 1.5); assert.ok(x.e('hatschi')[0]?.spaet);
});
test('Den, der gemahlen hat, trifft es auch für wenig Geld und wenn er schräg davorsteht; und auf dem Teller bleibt auch kein Salz', () => {
  const x = kueche(), g = gast(x), q = STATIONEN[wo(g)]; g.gericht = 'portion'; const T = teller('portion'); Object.assign(T, { salz: 12, bruehe: true, flamme: 1 }); serviert(x, g, T); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); Object.assign(x.s, { x: q.x - 1.23, z: q.z + 0.16 }); const m = bisHatschi(x, g, 2); assert.ok(m.u < 0.1, 'das war ein teurer Teller'); assert.deepEqual(m.wen.map((w) => w[0]), ['p0']);
  const p = x.z.gef[g.platz].teller; assert.deepEqual([p.teile.length, p.salz, p.bruehe, p.pfeffer, p.flamme, p.fertig], [0, 0, undefined, undefined, undefined, false]);
});
test('Fällt nebenan einer um, während er Luft holt, kauft er nicht vor Schreck, sondern niest; und wer mit Pfeffer weckt, dem gehört der Nieser', () => {
  const x = kueche({ n: 2 }), g = gast(x); serviert(x, g).seit = 1e9; tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 2, alarm: 0 }); dreh(x, g); assert.ok(g.feil.niest);
  const o = { ...structuredClone(g), id: 'o1', name: 'Nachbar', platz: undefined, schiene: false, tisch: PLAN.TISCHE[0], x: 0, z: 0 }; x.z.gaeste.o1 = o; x.z.tische[o.tisch].gast = 'o1'; o.feil = { ...structuredClone(o.feil), niest: undefined, faellt: x.z.t + 0.05, schreck: 100 }; laufe(x.k, 0.5); assert.ok(o.feil?.liegt, 'der Nachbar ist nicht umgefallen'); assert.equal(x.e('verkauft').length, 0); laufe(x.k, 3); assert.equal(x.e('hatschi').length, 1);
  o.feil.liegt = x.z.t + F.liegt - 2; delete x.k.nasen.o1; x.s.hand = { art: 'muehle' }; x.z.boden = {}; x.z.geraete.muehle = false; Object.assign(x.s, { raum: 's', liegt: 0 }); hin(x, o.tisch); x.k.befehl('p0', { t: 'tun', z: o.tisch, a: 'pfefferwecken' }); assert.equal(x.e('geweckt').at(-1)?.wer, 'p0'); laufe(x.k, 2); assert.equal(x.e('hatschi').at(-1).wer, 'p0'); assert.ok(x.e('hatschi').at(-1).spaet);
});
test('Vom Caquelon kommt nach dem Niesen kein Teller auf den Stapel', () => {
  const x = kueche({ ort: 'huette', abend: 4 }), g = gast(x), vor = x.z.stapel; if (g.platz) x.z.gef[g.platz].gast = null; Object.assign(g, { gericht: 'fondue', sitzt: true }); x.z.tische[g.tisch].gast = g.id; const T = { art: 'caquelon', teile: teller('fondue').teile, sauce: [], gruen: [], salz: 0, von: 'p0' }; serviert(x, g, T); tu(x, 'luxus', 'muehle'); hin(x, wo(g)); bisHatschi(x, g, 3); assert.equal(x.z.stapel, vor);
});
test('Frisst der Hummer den gepfefferten Teller leer, ist auch der Pfeffer weggeleckt', () => {
  const x = kueche({ geraete: ['kiste', 'muehle'], n: 2 }), g = gast(x); serviert(x, g).seit = 1e9; tu(x, 'luxus', 'muehle'); hin(x, wo(g)); dreh(x, g); Object.assign(x.k.nasen[g.id], { genug: 99, alarm: 0 }); dreh(x, g); assert.equal(g.teller.pfeffer, 2); tu(x, 'luxus', 'hummer', x.t); tu(x, wo(g), 'krebs', x.t); g.feil.seit = 1e9; x.fest.r = 0.99; laufe(x.k, 60, () => x.e('leer').length);
  assert.equal(x.e('leer').length, 1); const p = x.z.gef[g.platz].teller; assert.deepEqual([p.teile.length, p.pfeffer, luxusMal(x.z, p)], [0, undefined, 1]);
});
test('Liegt sie am Boden, nimmt sie der Station daneben nicht den Knopf weg; wer vor ihr steht, kann sie trotzdem aufheben', () => {
  const x = kueche(), g = gast(x), id = wo(g), q = STATIONEN[id]; x.z.gef[id].teller = teller(g.gericht); x.z.geraete.muehle = false; hin(x, id); const vor = bestesZiel(x.z, x.s); assert.equal(vor.id, id); x.z.boden = { 7: { id: '7', raum: 'k', x: (x.s.x + q.x) / 2, z: q.z + 0.1, w: 0, ding: { art: 'muehle' } } }; for (const blick of [false, true]) assert.equal(bestesZiel(x.z, x.s, blick).id, id);
  Object.assign(x.s, { x: 0, z: 2.2, w: Math.PI / 2 }); Object.assign(x.z.boden[7], { x: 0.6, z: 2.2 }); for (const blick of [false, true]) assert.equal(bestesZiel(x.z, x.s, blick).id, 'b:7');
});
test('Der goldene Pfeil schickt niemanden nach ihr, zeigt aber dem, der sie trägt, wohin; und am Boden lässt er sie liegen', () => {
  const x = kueche(), g = gast(x); assert.ok(!aufgaben(x.z, x.s).some((a) => a.a === 'muehle')); x.k.fallen(x.s, { art: 'muehle' }, 0, 2.2); x.z.geraete.muehle = false; assert.ok(!aufgaben(x.z, x.s).some((a) => a.a === 'aufheben')); x.z.boden = {}; x.s.hand = { art: 'muehle' }; assert.deepEqual([hinweis(x.z, x.s).ziel, hinweis(x.z, x.s).a], ['luxus', 'muehleweg']); x.s.hand = null; serviert(x, g); x.s.hand = { art: 'muehle' }; assert.deepEqual([hinweis(x.z, x.s).ziel, hinweis(x.z, x.s).a], [wo(g), 'mahlen']);
  const y = kueche({ ort: 'ochsen' }), h = gast(y); y.z.geraete.muehle = false; y.s.hand = { art: 'muehle' }; assert.deepEqual([hinweis(y.z, y.s).ziel, hinweis(y.z, y.s).a], [h.tisch, 'anlehnen'], 'wo man die Teller an den Tisch trägt, wartet sie dort'); tu(y, h.tisch, 'anlehnen'); serviert(y, h); assert.ok(aktionen(y.z, y.s, h.tisch).some((a) => a.a === 'muehle'));
});
test('Steht sie nur da, ändert sich nichts: dieselben Würfel, derselbe Abend', () => {
  const abend = (geraete) => { const x = kueche({ geraete, n: 2, samen: 3 }), R = ['p0', 'p1'].map((id) => new Anfaenger(x.k, id)); for (let i = 0; i < 30 * 150 && x.z.phase === 'abend'; i++) { for (const r of R) r.schritt(DT); x.k.schritt(DT); } return { n: x.fest.n, geld: x.z.geld, sterne: x.z.sterne, z: JSON.stringify([x.z.gaeste, x.z.gef]).replace(/"i":\d+/g, '') }; };      // die Nummern der Stücke zählen über alle Küchen hinweg
  assert.deepEqual(abend(['muehle']), abend([]));
});
test('Auf der Ladeliste, auf dem Zettel und in der Zeitung', () => {
  const l = lockt('ausfahrt', 'muehle'); assert.ok(/Pfeffer/.test(JSON.stringify(l)) && l.bis >= l.preis * 2, JSON.stringify(l)); assert.ok(lockt('mensa', 'muehle')); assert.equal(lockt('zug', 'muehle'), null); const x = kueche({ geraete: ['kiste', 'hobel', 'muehle'] }); assert.match(heuteAuch(x.z), /Trüffel, Hummer und frischem Pfeffer$/); assert.match(heuteAuch(kueche({ geraete: ['kiste', 'hobel'] }).z), /Trüffel und Hummer$/);
  const y = kueche(), g = gast(y); serviert(y, g); tu(y, 'luxus', 'muehle'); hin(y, wo(g)); bisHatschi(y, g, 5); y.k.teuerster = null; y.k.album.push({ note: 9, makel: [], gericht: g.gericht, gast: g.name, teller: teller(g.gericht) }); y.fest.r = 0.1; y.k.beenden(false); assert.ok(/niest|Nieser|Hatschi/.test(y.z.ende.zeile), y.z.ende.zeile); assert.equal(y.z.ende.hatschi, 1); assert.ok(GERICHTE[g.gericht]);
});
test('In der Lagerhalle räumt sie auch ab, wenn man sie als Gerät trägt', () => {
  const aus = [], k = new Kueche({ r: zufall(3), senden: (an, m) => aus.push(m) }); k.z.besitz = ['muehle']; k.einstellen({ halle: true }); if (k.z.ort !== HALLE) k.umziehen(HALLE); for (let i = 0; i < 2; i++) k.beitreten('p' + i, 'Koch' + i, i); const s = k.z.sp.p0, t = k.z.sp.p1; assert.equal(k.z.ort, HALLE); Object.assign(s, { x: 0, z: 1.5, hand: { art: 'geraet', was: 'muehle' } }); Object.assign(t, { x: 0.9, z: 1.5 }); k.befehl('p0', { t: 'schwenk', wen: 'p1', r: -1 }); assert.ok(t.liegt > 0); for (let i = 0; i < 90; i++) k.schritt(DT); assert.equal(t.liegt, 0); amOrt(FINALE);
});
