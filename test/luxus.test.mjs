// Luxus: der Hummer, der auf dem Teller sitzt und ihn leer frisst, und der Trüffelhobel (src/gemeinsam/luxus.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { LUXUS as L, FEILSCHEN as F, GERICHTE, GERAETE, GAR } from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, ORTE, regeln, datenVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { amOrt, PLAN, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { hatHummer, hummerDaheim, hummerHeim, krebsMal, trueffelMal, luxusMal, zusatz, taugt } from '../src/gemeinsam/luxus.js';
import { feilTun } from '../src/gemeinsam/feilschen.js';
import { Anfaenger } from './hilfe/roboter.mjs';
import { teller, scheiben } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** Eine Küche mit diesen Geräten. fest.r: Steht dort eine Zahl, würfelt die Küche nur noch diese */
function kueche({ ort = 'ausfahrt', stufe = 0, abend = 2, geraete = ['kiste'], n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen(stufe ? { stufe } : { ort, abend, stufe: 0 }); k.los(); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
function gast(x, figur = 'x') { const { k, z } = x; let g; laufe(k, 90, () => (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil))); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; Object.assign(g, { figur, durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
function serviert(x, g, t = teller(g.gericht)) { x.s.hand = t; x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; g.feil.nerven = 99; return g.feil; }
/** Den Koch vor eine Station stellen und einen Knopf drücken, der dort wirklich angeboten wird */
function tu(x, id, a, s = x.s) { const q = STATIONEN[id]; let da = false; for (let w = 0; w < 6.3 && !da; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) { Object.assign(s, { raum: q.raum, ...p }); da = true; break; } } assert.ok(da, 'kein Platz vor ' + id); const l = aktionen(x.z, s, id); assert.ok(l.some((b) => b.a === a), `${id}: «${a}» wird nicht angeboten, nur ${l.map((b) => b.a)}`); x.k.befehl(s.id, { t: 'tun', z: id, a }); }
/** Wo der Hummer ist: genau an einem Ort */
function wo(x) {
  const { z, k } = x, l = []; if (hummerDaheim(z)) l.push('daheim'); if (z.hummer.los) l.push('los'); if (z.hummer.an) l.push('an ' + z.hummer.an); if (z.hummer.kiste > 0) l.push('kiste'); for (const s of Object.values(z.sp)) { if (s.hand?.art === 'hummer') l.push('hand ' + s.id); if (s.hand?.krebs) l.push('teller in der Hand'); }
  for (const id of PLAN.PASS) if (z.gef[id]?.teller?.krebs) l.push('teller ' + id); for (const g of Object.values(z.gaeste)) if (g.teller?.krebs) l.push('gast ' + g.id); for (const f of k.fluege) if (f.ding.art === 'hummer') l.push('fliegt'); return l;
}

test('Der goldene Wagen steht dort, wo man ihn mitnehmen kann, und niemand kommt nicht mehr an ihm vorbei', () => {
  for (const o of LEITER) { const mit = regeln(o.id).laden.some((g) => ['kiste', 'brenner'].includes(g)); amOrt(o.id); assert.equal(!!STATIONEN.luxus, mit, o.id); if (!mit) continue; const q = STATIONEN.luxus; assert.ok([0, 1, 2, 3, 4, 5, 6, 7].some((i) => { const p = { x: q.x + Math.sin(i * 0.785) * 0.85, z: q.z + Math.cos(i * 0.785) * 0.85 }, f = freihalten('k', { ...p }, 0.27); return Math.hypot(f.x - p.x, f.z - p.z) < 0.05; }), o.id + ': davor ist Platz'); } amOrt(FINALE);
  for (const was of ['kiste', 'hobel']) assert.ok(GERAETE[was].preis > 0 && GERAETE[was].macke);
});
/** Der erste Teller ist verkauft: Dann kommt die Kiste */
const verkauft = (k) => { k.teuerster = { preis: 9, gericht: 'portion', gast: 'X', teller: teller('portion') }; }, kisten = (x) => x.e('lieferung').filter((m) => m.was === 'kiste').length;
test('Allererste Schicht: Ist der erste Teller verkauft, kommt eine falsch gelieferte Kiste, geht von selbst auf, und er hängt am Nächstbesten, danach läuft er heim', () => {
  const x = kueche({ stufe: 1, geraete: [], n: 2 }), { k, z } = x; assert.ok(z.leih.includes('kiste') && hatHummer(z)); assert.equal(hummerDaheim(z), false); Object.assign(z.sp.p1, { x: STATIONEN.luxus.x - 0.9, z: STATIONEN.luxus.z }); Object.assign(z.sp.p0, { x: -3, z: 2.4 });
  laufe(k, 30); assert.equal(kisten(x), 0, 'solange noch nichts verkauft ist, stört sie nicht'); verkauft(k); laufe(k, L.hummer.kommt + 0.5); assert.equal(kisten(x), 1); assert.deepEqual(wo(x), ['kiste']); laufe(k, L.hummer.geht + 0.5); assert.deepEqual([x.e('kisteAuf').length, x.e('kisteAuf')[0].wer], [1, 'p1']); assert.equal(z.hummer.an, 'p1');
  laufe(k, 40, () => hummerDaheim(z)); assert.deepEqual(wo(x), ['daheim']); assert.equal(x.e('hummerHeim').length, 1);
  const y = kueche({ stufe: 1, geraete: [] }); verkauft(y.k); laufe(y.k, L.hummer.kommt + 1); tu(y, 'luxus', 'kiste'); assert.equal(y.z.hummer.an, 'p0', 'wer neugierig ist, bekommt ihn');
  const w = kueche({ stufe: 1, geraete: [] }); w.k.plan.gast = 1e9; laufe(w.k, L.hummer.spaet - 1); assert.equal(kisten(w), 0); laufe(w.k, 2); assert.equal(kisten(w), 1, 'spätestens dann, auch wenn niemand etwas verkauft');
});
test('Sie reisst niemanden aus seinem ersten Schnitt: Er nimmt den, der die Hände frei hat, oder wartet, bis es so weit ist', () => {
  const da = L.hummer.kommt + L.hummer.geht, x = kueche({ stufe: 1, geraete: [], n: 2 }), { k, z } = x; Object.assign(z.sp.p0, { x: STATIONEN.luxus.x - 0.9, z: STATIONEN.luxus.z, mini: 'brett1' }); Object.assign(z.sp.p1, { x: -3, z: 2.4 }); verkauft(k); laufe(k, da + 1); assert.deepEqual([z.hummer.an, z.sp.p0.mini], ['p1', 'brett1']);
  const y = kueche({ stufe: 1, geraete: [] }); y.s.mini = 'brett1'; verkauft(y.k); laufe(y.k, da + 15); assert.deepEqual([y.e('kisteAuf').length, y.s.mini], [0, 'brett1']); y.s.mini = null; laufe(y.k, 0.3); assert.deepEqual([y.e('kisteAuf').length, y.z.hummer.an], [1, 'p0']);
});
test('Später gehört er einem oder nicht', () => {
  const ohne = kueche({ stufe: 4, geraete: [] }); assert.equal(hatHummer(ohne.z), false); assert.equal(steht(ohne.z, 'luxus'), false); laufe(ohne.k, 20); assert.equal(ohne.e('lieferung').length, 0); const mit = kueche({ stufe: 4 }); assert.ok(hatHummer(mit.z) && hummerDaheim(mit.z) && steht(mit.z, 'luxus'));
  for (const id of Object.values(PROBEN).map((p) => p.id)) { const p = kueche({ ort: id, abend: 1, geraete: ['kiste', 'hobel'] }); assert.equal(hatHummer(p.z), false, id); assert.equal(trueffelMal(p.z, scheiben('kartoffel', 8, 2.2)), 1); } amOrt(FINALE);
});
test('Er frisst in acht Bissen, und mit jedem wird der Teller teurer; ist er leer, steht der Gast wieder am Anfang, und der Hummer läuft heim', () => {
  const x = kueche(), g = gast(x), { k, z } = x, id = g.platz, f = serviert(x, g); x.fest.r = 0.5; f.seit = 1e9; const preis = [f.preis]; tu(x, 'luxus', 'hummer'); assert.equal(x.s.hand.art, 'hummer'); tu(x, id, 'krebs'); assert.equal(x.s.hand, null); assert.equal(zusatz(z, g.teller), 'mit Hummer'); assert.equal(f.preis, preis[0], 'noch hat er nichts gefressen');
  let rest = 1; laufe(k, 60, () => { const r = g.teller?.krebs?.rest ?? 0; if (r < rest) { rest = r; if (g.feil) preis.push(g.feil.preis); } return x.e('leer').length; }); assert.ok(preis.length >= 7, preis.join(' ')); for (let i = 1; i < preis.length; i++) assert.ok(preis[i] >= preis[i - 1], preis.join(' ')); assert.ok(preis.at(-1) >= preis[0] * 2.5, preis.join(' '));
  assert.deepEqual([g.zustand, g.feil, g.teller, z.geld], ['wartet', undefined, null, 0]); assert.equal(z.gef[id].teller.teile.length, 0, 'der leere Teller steht wieder am Pass'); assert.ok(g.geduld >= g.geduldMax * L.hummer.geduld - 1); assert.equal(z.sterne, 10); laufe(k, 30, () => hummerDaheim(z)); assert.deepEqual(wo(x), ['daheim']);
});
test('Manchmal gilt der leere Teller als Kunst, und dann kostet er das Doppelte', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); x.fest.r = L.hummer.kunst / 2; f.seit = 1e9; tu(x, 'luxus', 'hummer'); tu(x, g.platz, 'krebs'); laufe(x.k, 60, () => x.e('leer').length); assert.equal(x.e('leer')[0].kunst, true); const v = x.e('verkauft')[0]; assert.ok(v.kunst && v.n >= GERICHTE[g.gericht].preis * L.hummer.kunstMal * 2.5, `${v.n} Franken`); assert.equal(x.k.teuerster.kunst, true);
});
test('Greift der Gast zu, solange er drauf sitzt, wird er gezwickt, und der Hummer fliegt zurück; Kinder zwickt er nicht', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); f.seit = 1e9; tu(x, 'luxus', 'hummer'); tu(x, g.platz, 'krebs'); laufe(x.k, 5, () => x.e('happs').length >= 2); f.seit = -99; laufe(x.k, 0.1); assert.equal(x.e('gezwickt').length, 1); assert.ok(g.teller && !g.teller.krebs); assert.deepEqual(wo(x), ['fliegt']); assert.ok(x.z.geld > GERICHTE[g.gericht].preis); laufe(x.k, 40, () => hummerDaheim(x.z)); assert.deepEqual(wo(x), ['daheim']);
  const y = kueche(), h = gast(y, F.kinder[0]), q = serviert(y, h); q.seit = 1e9; tu(y, 'luxus', 'hummer'); tu(y, h.platz, 'krebs'); laufe(y.k, 3); feilTun(y.k, y.s, h.platz, 'klack'); laufe(y.k, 4, () => y.e('verkauft').length); assert.deepEqual([y.e('verkauft')[0].n, y.e('gezwickt').length], [F.taschengeld, 0]); assert.deepEqual(wo(y), ['los']);
});
test('Wo ein Hummer sitzt, sieht niemand mehr etwas anderes', () => {
  const x = kueche(), g = gast(x); x.s.hand = teller(g.gericht, { braun: 2.4, sauce: false }); x.k.servieren(g, x.s); assert.ok(x.k.fragen.p0 && g.feil.frage); const preis = g.feil.preis; x.s.hand = null; tu(x, 'luxus', 'hummer'); tu(x, g.platz, 'krebs'); assert.equal(g.feil.frage, false); assert.equal(x.k.fragen.p0, undefined); assert.ok(g.feil.preis > preis, 'die Pannen sind vergessen');
});
test('Schon am Pass, und auch geworfen: Er landet auf dem Teller und fängt an', () => {
  const x = kueche(), id = PLAN.PASS[1], q = STATIONEN[id]; x.k.plan.gast = 1e9; x.z.gef[id].teller = teller('portion'); tu(x, 'luxus', 'hummer'); tu(x, id, 'krebs'); laufe(x.k, 6); assert.ok(x.z.gef[id].teller.krebs.rest < 1); x.s.hand = null; assert.ok(aktionen(x.z, Object.assign(x.s, { x: q.x - 0.7, z: q.z }), id).some((a) => a.a === 'krebsweg')); x.k.befehl('p0', { t: 'tun', z: id, a: 'krebsweg' }); assert.equal(x.s.hand.art, 'hummer'); assert.equal(x.z.gef[id].teller.krebs, undefined);
  Object.assign(x.s, { x: q.x - 2.3, z: q.z }); x.k.befehl('p0', { t: 'wurf', w: Math.atan2(q.x - x.s.x, 0) }); laufe(x.k, 2, () => x.z.gef[id].teller.krebs); assert.ok(x.z.gef[id].teller.krebs, 'getroffen: ' + wo(x)); assert.deepEqual(wo(x), ['teller ' + id]);
});
test('Steht der nächste Teller in der Nähe, steigt er um', () => {
  const x = kueche(), [a, b] = PLAN.PASS; x.k.plan.gast = 1e9; for (const id of [a, b]) x.z.gef[id].teller = teller('portion'); tu(x, 'luxus', 'hummer'); tu(x, a, 'krebs'); laufe(x.k, 60, () => x.e('umgestiegen').length); assert.equal(x.z.gef[a].teller.teile.length, 0); assert.deepEqual(wo(x), ['teller ' + b]);
});
test('Trüffel: Mit dem Hobel ist Schwarzes mehr wert, ohne ist es verbrannt', () => {
  const x = kueche({ geraete: ['hobel'] }), schwarz = (b) => scheiben('kartoffel', 8, b), T = L.hobel; assert.equal(trueffelMal(x.z, schwarz(0.8)), 1); const gerade = trueffelMal(x.z, schwarz(GAR.verbrannt + 0.01)), tief = trueffelMal(x.z, schwarz(T.bis)); assert.ok(gerade >= T.mal[0] && gerade < T.mal[0] + 0.1 && Math.abs(tief - T.mal[1]) < 0.01, `${gerade} ${tief}`); assert.equal(trueffelMal(x.z, [...schwarz(0.8), ...schwarz(0.8), ...schwarz(2.2)]), 1, 'zu wenig davon'); assert.equal(trueffelMal(kueche({ geraete: [] }).z, schwarz(2.2)), 1);
  const g = gast(x); g.gericht = 'portion'; const f = serviert(x, g, teller('portion', { braun: 2.2 })); assert.equal(zusatz(x.z, g.teller), 'mit Trüffel'); assert.ok(!g.makel.some((m) => m.art === 'verbrannt')); assert.ok(f.preis > GERICHTE.portion.preis * 1.6, `${f.preis}`);
});
test('Mit dem Hobel weiss man nie, wann das Fett brennt, aber immer zwischen denselben Grenzen', () => {
  const brennt = (samen, geraete) => { const x = kueche({ samen, geraete }), id = PLAN.FRITTEUSEN[0]; x.k.plan.gast = 1e9; Object.assign(x.s, { x: 0, z: 2.2 }); x.z.gef[id].teile = scheiben('kartoffel', 8, 1.7); let b = 0; laufe(x.k, 120, () => { if (x.z.gef[id].feuer) return true; b = Math.max(...x.z.gef[id].teile.flatMap((t) => t.b)); return false; }); return b; };
  const l = [1, 2, 3, 4, 5, 6].map((s) => brennt(s, ['hobel'])); assert.ok(Math.min(...l) > L.hobel.brand[0] - 0.05 && Math.max(...l) < L.hobel.brand[1] + 0.1, l.join(' ')); assert.ok(Math.max(...l) - Math.min(...l) > 0.2, 'keine Zündschnur ist zweimal gleich lang: ' + l.join(' ')); const o = [1, 2, 3].map((s) => brennt(s, [])); assert.ok(Math.max(...o) - Math.min(...o) < 0.05, o.join(' '));
});
test('Beides zusammen: Pommes mit Trüffel und Hummer kosten ein Vielfaches', () => { const x = kueche({ geraete: ['kiste', 'hobel'] }), t = teller('portion', { braun: 2.4 }); t.krebs = { n: 7, rest: 0.13, ab: 0 }; assert.equal(zusatz(x.z, t), 'mit Trüffel und Hummer'); const m = luxusMal(x.z, t); assert.ok(m > 6 && m < 12, `× ${m}`); assert.equal(krebsMal({ krebs: { rest: 1 } }, L), 1); });
test('Wer ihn in der Hand hat, dem zeigt der goldene Pfeil den Teller, auf den er gehört', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); f.seit = 1e9; tu(x, 'luxus', 'hummer'); const h = hinweis(x.z, x.s); assert.deepEqual([h.ziel, h.a], [g.platz, 'krebs']); assert.ok(taugt(g.teller)); g.feil.kind = true; assert.deepEqual([hinweis(x.z, x.s).ziel, hinweis(x.z, x.s).a], [hummerHeim(), 'zurueck']);
});
test('Es gibt ihn genau einmal, egal, was zwei Köche mit ihm anstellen; und niemand wird ihn los', () => {
  for (const [ort, samen] of [['ausfahrt', 3], ['chilbi', 5], ['ochsen', 11], ['huette', 21], [FINALE, 31]]) {
    const x = kueche({ ort, abend: 1, n: 2, samen, geraete: ['kiste', 'hobel'] }), { k, z } = x, R = [new Anfaenger(k, 'p0'), new Anfaenger(k, 'p1')], w = zufall(samen * 31); let letzte = [], schlecht = 0, benutzt = 0;
    for (let i = 0; i < 30 * 150 && z.phase === 'abend'; i++) {
      for (const r of R) r.schritt(DT); k.schritt(DT); const l = wo(x); schlecht = l.length === 1 ? 0 : schlecht + 1; assert.ok(schlecht < 4, `${ort} ${(i / 30).toFixed(1)} s: ${l.join(', ') || 'nirgends'} (vorher ${letzte.join(', ')})`); if (l.length === 1) letzte = l; if (l[0]?.startsWith('teller') || l[0]?.startsWith('gast')) benutzt++;
      if (i % 20 === 0) for (const s of Object.values(z.sp)) {      // holen, sobald jemand vor einem Teller steht, dann draufsetzen oder irgendwohin werfen
        if (s.mini || s.liegt > 0) continue; const g = Object.values(z.gaeste).find((q) => q.feil && !q.teller?.krebs), stell = (id) => { const q = STATIONEN[id], quer = Math.abs(q.x) > 2 && q.raum === 'k'; Object.assign(s, { raum: q.raum, x: q.x - (quer ? 0.7 * Math.sign(q.x) : 0), z: q.z + (quer ? 0 : 0.8) }); };
        if (s.hand?.art === 'hummer') { if (g && w() < 0.7) { const id = g.schiene && !g.sitzt ? g.platz : g.tisch; stell(id); k.befehl(s.id, { t: 'tun', z: id, a: 'krebs' }); } else if (w() < 0.5) k.befehl(s.id, { t: 'wurf', w: w() * 6.28 }); } else if (g && hummerDaheim(z) && !(s.zwick > z.t)) { s.hand = null; stell(hummerHeim()); k.befehl(s.id, { t: 'tun', z: hummerHeim(), a: 'hummer' }); }
      }
    }
    assert.ok(benutzt > 30, `${ort}: Er sass ${(benutzt / 30).toFixed(1)} s auf einem Teller`);
  }
  amOrt(FINALE);
});
