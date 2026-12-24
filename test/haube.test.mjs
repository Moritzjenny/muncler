// Die Silberhaube: sich selber servieren, warten, bis alle schauen, und im richtigen Augenblick herausspringen (src/gemeinsam/haube.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { HAUBE as H, FEILSCHEN as F, GERICHTE, GERAETE, BUH } from '../src/gemeinsam/daten.js';
import { LEITER, ORTE, FINALE, regeln, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { amOrt, PLAN, STATIONEN, freihalten, vorTuer } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { griff } from '../src/gemeinsam/feilschen.js';
import { lockt } from '../src/gemeinsam/luxus.js';
import { hatHaube, haubenGast, haubenOrt, kleingeld, unterHaube, HAUBENSEITE } from '../src/gemeinsam/haube.js';
import { Anfaenger } from './hilfe/roboter.mjs';
import { teller } from './hilfe/teller.mjs';

const zufall = (s, zaehlt = () => {}) => () => (zaehlt(), (s = (s * 16807) % 2147483647) / 2147483647), DT = 1 / 30, WAGEN = ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette', 'cuisine'];
function kueche({ ort = 'ausfahrt', stufe = 0, abend = 2, geraete = ['haube'], n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null, n: 0 }, zf = zufall(samen, () => fest.n++), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen(stufe ? { stufe } : { ort, abend, stufe: 0 }); k.los([]); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
/** So viele Hauben gibt es gerade, und wo. Es muss immer genau eine sein */
function wo({ z, k }) {
  const l = [], h = z.haube; if (h.wo !== 'weg') l.push(h.wo); for (const s of Object.values(z.sp)) if (s.hand?.art === 'haube') l.push('hand ' + s.id); for (const b of Object.values(z.boden)) if (b.ding.art === 'haube') l.push('boden'); for (const f of k.fluege) if (f.ding.art === 'haube') l.push('fliegt'); return l;
}
const eine = (x, soll) => { const l = wo(x); assert.equal(l.length, 1, l.join(' und ') || 'nirgends'); if (soll) assert.equal(l[0], soll); };
const laufe = (x, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && x.z.phase === 'abend' && !bis(); i++) { x.k.schritt(DT); if (x.z.haube && x.z.phase === 'abend' && !x.k.neuDa_) assert.equal(wo(x).length, 1, wo(x).join(' und ') || 'nirgends'); } };
/** Alles vorbei: niemand schaut mehr, kein Platz ist besetzt, der Koch steht wieder in der Küche */
function ruhig(x, soll = 'wagen') { eine(x, soll); assert.deepEqual(Object.keys(x.k.gaffer), []); for (const g of Object.values(x.z.gaeste)) assert.equal(g.gafft, undefined, g.name); for (const o of [...Object.values(x.z.gef), ...Object.values(x.z.tische)]) assert.ok(!o.wer, 'besetzt'); for (const s of Object.values(x.z.sp)) assert.equal(s.mini, null); }
const ALLE = { figur: 'x', durst: false };
function gast(x, was = ALLE) { let g; laufe(x, 200, () => (g = Object.values(x.z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil && !o.fest && !o.lauf))); assert.ok(g, 'niemand wartet'); x.k.plan.gast = 1e9; Object.assign(g, was); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
/** Noch jemand, der ansteht. An der Raststätte und an der Chilbi stehen sie Schlange */
function schlange(x, n, was = ALLE) { const S = PLAN.SCHIENE, l = []; for (let i = 0; i < n; i++) { const id = 'q' + i, [a, b] = S.schlange(i); l.push((x.z.gaeste[id] = { id, name: 'Nr. ' + i, gericht: x.z.karte[0], schiene: true, platz: null, zustand: 'ansteht', raum: 's', x: a, z: b, w: S.blick, geduld: 50, geduldMax: 100, weg: [], tempo: 1.6, ...was })); } return l; }
/** Den Koch vor eine Station stellen und einen Knopf drücken, der dort wirklich angeboten wird */
function hin(x, id, s = x.s) { const q = STATIONEN[id]; for (let w = 0; w < 6.3; w += 0.2) for (const d of [0.6, 0.8, 1, 1.2, 1.4]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p, w: Math.atan2(q.x - p.x, q.z - p.z) }); } assert.fail('kein Platz vor ' + id); }
function tu(x, id, a, s = x.s) { hin(x, id, s); const l = aktionen(x.z, s, id); assert.ok(l.some((q) => q.a === a), `${a} an ${id}: ${JSON.stringify(l)}`); x.k.befehl(s.id, { t: 'tun', z: id, a }); }
const platz = (g) => (g.schiene && !g.sitzt ? g.platz : g.tisch), hinauf = (x, g, s = x.s) => { if (s.hand?.art !== 'haube') tu(x, 'luxus', 'haube', s); tu(x, platz(g), 'selber', s); assert.ok(unterHaube(x.z, s.id)); };
/** Alle, die sonst von draussen hereingerannt kämen, haben ihn schon gesehen */
const draussenNiemand = (x) => { for (const w of gaesteVon(x.z.ort)) x.k.gesehen.add(w.figur); };
const schaut = (x, n) => laufe(x, 12, () => x.z.haube.da?.length >= n || x.z.haube.wo !== 'drauf');

test('Sie wohnt auf dem goldenen Wagen, und wo keiner steht, gibt es sie nicht', () => {
  assert.ok(GERAETE.haube.lohnt && GERAETE.haube.preis === 160); for (const id in ORTE) { amOrt(id); assert.equal(regeln(id).laden.includes('haube') && !!STATIONEN.luxus, WAGEN.includes(id), id); assert.equal(hatHaube({ ort: id, dabei: ['haube'] }), WAGEN.includes(id), id); if (!WAGEN.includes(id)) assert.ok(!regeln(id).laden.includes('haube'), id); }
  const x = kueche(); eine(x, 'wagen'); assert.ok(steht(x.z, 'luxus'), 'der Wagen kommt auch ohne Hummer mit'); const ohne = kueche({ geraete: ['hobel'] }); assert.equal(ohne.z.haube, null); assert.equal(steht(ohne.z, 'luxus'), false); for (const o of WAGEN) assert.match(lockt(o, 'haube').sagt, /\d+ Franken fallen/); assert.equal(lockt('zug', 'haube'), null); amOrt(FINALE);
});
test('Ist sie nicht gekauft oder rührt sie niemand an, würfelt die Küche genau gleich oft', () => {
  const lauf = (geraete) => { const x = kueche({ geraete, n: 2 }), a = new Anfaenger(x.k, 'p0'), b = new Anfaenger(x.k, 'p1'); for (let i = 0; i < 3600 && x.z.phase === 'abend'; i++) { a.schritt(DT); b.schritt(DT); x.k.schritt(DT); } return [x.fest.n, x.z.geld, x.z.sterne]; }; assert.deepEqual(lauf(['haube']), lauf([]));
});
test('Nehmen, zurückstellen, fallen lassen, aufheben, werfen und fangen: Es gibt immer genau eine', () => {
  const x = kueche({ n: 2 }), { k, z, s } = x, o = z.sp.p1; tu(x, 'luxus', 'haube'); eine(x, 'hand p0'); assert.deepEqual(aktionen(z, s, 'luxus').map((a) => a.a), ['haubeheim']); tu(x, 'luxus', 'haubeheim'); eine(x, 'wagen'); assert.equal(s.hand, null);
  tu(x, 'luxus', 'haube'); hin(x, 'luxus', o); assert.deepEqual(aktionen(z, o, 'luxus'), [], 'sie ist schon weg'); Object.assign(s, { x: 0, z: 1.9 }); Object.assign(o, { x: -3, z: 2.4 }); k.hinfallen(s, 'rutsch'); eine(x, 'boden'); const b = Object.values(z.boden)[0]; laufe(x, 1.4); Object.assign(s, { x: b.x, z: b.z + 0.4 }); assert.equal(aktionen(z, s, 'b:' + b.id)[0].text, 'Silberhaube aufheben'); k.befehl('p0', { t: 'tun', z: 'b:' + b.id, a: 'aufheben' }); eine(x, 'hand p0');
  Object.assign(s, { x: 1, z: 1.9 }); Object.assign(o, { x: -1, z: 1.9, hand: null }); k.befehl('p0', { t: 'wurf', w: -Math.PI / 2 }); eine(x, 'fliegt'); laufe(x, 2, () => o.hand); eine(x, 'hand p1'); assert.equal(x.e('gefangen').length, 1);
  Object.assign(s, { hand: teller('portion', 1, x) }); k.befehl('p1', { t: 'wurf', w: Math.PI / 2 }); laufe(x, 2, () => s.liegt > 0); assert.ok(s.liegt > 0, 'Wer keine Hand frei hat, den haut sie um'); eine(x);
});
test('Mit der Haube in den Händen geht nirgends etwas anderes, und der goldene Pfeil zeigt zurück auf den Wagen', () => {
  for (const ort of WAGEN) { const x = kueche({ ort, abend: 1 }); tu(x, 'luxus', 'haube'); for (const id in STATIONEN) { hin(x, id); const l = aktionen(x.z, x.s, id).map((a) => a.a); assert.ok(l.every((a) => ['haubeheim', 'selber', 'bestellung', 'laeuten'].includes(a)), `${ort} ${id}: ${l}`); for (const a of l) if (a === 'laeuten') x.k.befehl('p0', { t: 'tun', z: id, a }); x.k.befehl('p0', { t: 'tun', z: id, a: 'nehmen' }); x.k.befehl('p0', { t: 'tun', z: id, a: 'weg' }); } eine(x, 'hand p0'); const h = hinweis(x.z, x.s); assert.deepEqual([h?.ziel, h?.a], ['luxus', 'haubeheim'], ort); }
});
test('Auf dem Wagen steht daneben die Hummerkiste: Vorne ist, worauf man schaut', () => {
  const x = kueche({ geraete: ['kiste', 'haube'] }), q = STATIONEN.luxus, erstes = (w) => aktionen(x.z, { ...x.s, w }, 'luxus').map((a) => a.a); hin(x, 'luxus'); const w = Math.atan2(q.x - x.s.x, q.z - x.s.z); assert.deepEqual([erstes(w), erstes(w - 0.35)], [['hummer', 'haube'], ['haube', 'hummer']]); assert.ok(HAUBENSEITE > 0);
});
test('Selber servieren geht nur vor jemandem, der wartet und noch nichts hat', () => {
  const x = kueche(), g = gast(x), { z } = x, id = g.platz; assert.equal(haubenGast(z, id), g); tu(x, 'luxus', 'haube'); hin(x, id); assert.equal(aktionen(z, x.s, id)[0].text, 'Selber servieren!');
  for (const [was, sonst] of [[{ figur: F.kinder[0] }, ALLE], [{ wirt: 200 }, { wirt: undefined }], [{ dienst: true }, { dienst: false }], [{ kritiker: true }, { kritiker: false }], [{ zustand: 'schaut' }, { zustand: 'wartet' }], [{ feil: { preis: 3 } }, { feil: undefined }], [{ liegt: 1 }, { liegt: 0 }], [{ gafft: 1 }, { gafft: undefined }]]) { Object.assign(g, was); assert.equal(haubenGast(z, id), null, JSON.stringify(was)); Object.assign(g, sonst); assert.equal(haubenGast(z, id), g); }
  z.gef[id].teller = teller('portion', 1, x); assert.equal(haubenGast(z, id), null, 'hier steht schon ein Teller'); z.gef[id].teller = null; z.gef[id].wer = 'p9'; assert.equal(haubenGast(z, id), null); z.gef[id].wer = null; for (const p of PLAN.PASS) if (p !== id) assert.equal(haubenGast(z, p), null, 'davor steht niemand');
  x.s.hand = null; z.haube = { wo: 'wagen' }; assert.ok(!aktionen(z, x.s, id).some((a) => a.a === 'selber'), 'ohne Haube nicht');
});
test('Fast jede Sekunde kommt jemand dazu, höchstens sechs, niemand steht in einem andern, und ihre Geduld steht still', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'mensa']) {
    const x = kueche({ ort }), g = gast(x), { z, k } = x, l = schlange(x, 8); x.fest.r = null; k.plan.car = []; k.plan.gast = 1e9; hinauf(x, g); k.unter.greift = 1e9; const t0 = z.t, geduld = l.map((q) => q.geduld), zeiten = []; let n = 0; laufe(x, 14, () => { if (z.haube.da.length > n) { n = z.haube.da.length; zeiten.push(+(z.t - t0).toFixed(2)); } return false; });
    assert.equal(z.haube.wo, 'drauf'); assert.equal(n, H.hoechstens, ort); assert.equal(z.haube.da[0], g.id, 'zuerst schaut, wer davorsteht'); assert.ok(zeiten[0] >= 1.1 && zeiten[0] < 1.4 && zeiten[3] > 3.4 && zeiten[3] < 6.6, zeiten.join(' ')); assert.ok(z.haube.da.slice(1).every((id) => z.gaeste[id].gafft === (z.gaeste[id].platz ? 1 : 2)), 'wer ansteht, kommt näher; der Nachbar bleibt an seinem Platz'); for (const i in l) if (l[i].gafft) assert.ok(l[i].geduld > geduld[i] - 9);
    const da = z.haube.da.map((id) => z.gaeste[id]), o = haubenOrt(platz(g)); for (const a of da) { assert.ok(Math.hypot(a.x - o.x, a.z - o.z) < 2.3, `${ort}: ${a.name} ist nah dran`); assert.ok(Math.cos(a.w - Math.atan2(o.x - a.x, o.z - a.z)) > 0.97, `${ort}: ${a.name} schaut hin`); for (const b of da) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.4, `${ort}: ${a.name} steht in ${b.name}`); }
    const vor = da.map((a) => a.geduld); laufe(x, 3); da.forEach((a, i) => assert.equal(a.geduld, vor[i])); k.befehl('p0', { t: 'mini', an: false }); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x); const reihe = Object.values(z.gaeste).filter((q) => q.zustand === 'ansteht'); laufe(x, 4); reihe.forEach((q) => { if (q.zustand !== 'ansteht') return; const [a, b] = PLAN.SCHIENE.schlange(Object.values(z.gaeste).filter((y) => y.zustand === 'ansteht').indexOf(q)); assert.ok(Math.hypot(q.x - a, q.z - b) < 0.2, `${ort}: ${q.name} steht wieder in der Schlange`); }); assert.deepEqual([g.x, g.z], PLAN.SCHIENE.platz[g.platz].map((q) => Math.round(q * 1000) / 1000));
  }
});
test('Wann die Hand kommt, ist jedes Mal anders und steht nie in dem, was der Browser bekommt', () => {
  const zeiten = []; for (let i = 0; i < 24; i++) { const x = kueche({ samen: 11 + i * 97 }), g = gast(x), { z, k } = x; hinauf(x, g); const greift = k.unter.greift - z.t; zeiten.push(greift); assert.ok(greift > H.steigt + H.greift[0] - 0.01 && greift < H.steigt + H.greift[1] + 0.01); const s = JSON.stringify(k.zustandFuer()); assert.ok(!s.includes('greift') && !s.includes(String(k.unter.greift)) && z.haube.hand === 0); laufe(x, greift - 0.1); assert.equal(z.haube.hand, 0); laufe(x, 0.3); assert.ok(z.haube.hand > 0); assert.equal(x.e('haubeHand').length, 1); }
  assert.ok(Math.max(...zeiten) - Math.min(...zeiten) > 4, 'keine Zündschnur ist zweimal gleich lang');
});
test('Wer sofort springt, erschreckt nur einen; wer wartet, erschreckt alle, und jeder gibt mehr', () => {
  const x = kueche(), g = gast(x), { z, k } = x; k.plan.car = []; hinauf(x, g); k.befehl('p0', { t: 'buh' }); assert.equal(z.haube.wo, 'drauf', 'noch klettert er'); laufe(x, H.steigt); k.befehl('p0', { t: 'buh' }); assert.deepEqual([z.haube.wo, z.haube.um], ['buh', [g.id]]); laufe(x, 0.3); assert.ok(g.liegt > 0); const eins = z.geld; assert.equal(eins, kleingeld(z, 1)); assert.ok(g.kennt); assert.equal(g.geduld, g.geduldMax);
  const y = kueche(), h = gast(y), l = schlange(y, 7); y.k.plan.car = []; for (const q of l) q.geduld = 20; hinauf(y, h); y.k.unter.greift = 1e9; schaut(y, 5); const da = y.z.haube.da.slice(); assert.equal(da.length, 5); y.k.befehl('p0', { t: 'ruf', i: BUH }); assert.deepEqual([y.z.haube.wo, y.z.haube.um], ['buh', da], 'laut «BUH!» rufen gilt auch'); const t0 = y.z.t, faellt = []; laufe(y, 1.5, () => { for (const id of da) if (y.z.gaeste[id].liegt > 0 && !faellt.includes(id)) faellt.push(id); return false; });
  assert.deepEqual(faellt, da, 'einer nach dem andern'); assert.equal(y.z.geld, 5 * kleingeld(y.z, 5)); assert.ok(kleingeld(y.z, 5) >= 2.4 * kleingeld(y.z, 1), 'je mehr schauen, desto mehr gibt jeder'); assert.equal(y.e('kleingeld').length, 5); assert.equal(y.z.sterne, 10); laufe(y, 1, () => y.z.haube.wo !== 'buh'); assert.ok(y.z.t - t0 >= H.steht - 0.1); assert.equal(y.z.haube.wo, 'heim'); assert.equal(y.s.mini, null); assert.ok(!y.s.liegt, 'er steigt vom Tresen'); laufe(y, 12, () => !Object.keys(y.k.gaffer).length && y.z.haube.wo === 'wagen'); ruhig(y); for (const id of da) { assert.ok(y.z.gaeste[id].geduld > y.z.gaeste[id].geduldMax - 12, 'mit voller Geduld'); assert.ok(y.z.gaeste[id].kennt); } assert.equal(y.e('haubeDa').length, 1);
});
test('Fällt im selben Augenblick daneben einer um und reisst die Traube mit, kommt trotzdem jeder angesagte Franken an', () => {
  const x = kueche(), g = gast(x), { z, k } = x; schlange(x, 5); k.plan.car = []; hinauf(x, g); k.unter.greift = 1e9; schaut(x, 4); const da = z.haube.da.slice(); k.befehl('p0', { t: 'buh' }); const soll = x.e('buh')[0].geld; assert.equal(soll, 4 * kleingeld(z, 4)); for (const id of da.slice(1)) k.kegel.unshift({ g: id, ab: z.t, dx: 1, dz: 0, nr: 1 });      // wie die Kegel des Nachbarn (umfallen in feilschen.js)
  k.schritt(DT); assert.deepEqual(da.map((id) => z.gaeste[id].liegt > 0), [false, true, true, true], 'die Kegel waren schneller'); laufe(x, 1.5); assert.equal(z.geld, soll); assert.equal(x.e('kleingeld').length, 4); laufe(x, 14, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x);
});
test('Kommt der Teller, solange er nach dem Schreck noch am Boden liegt, steht er zuerst auf, geht an seinen Platz und greift erst dann zu', () => {
  for (const [ort, was, spaet] of [['ausfahrt', 'reichen', 0], ['ausfahrt', 'reichen', 1.6], ['chilbi', 'reichen', 0], ['ochsen', 'servieren', 1.6]]) {
    const x = kueche({ ort, n: 2, abend: 1 }), { z, k } = x, o = z.sp.p1; if (ort === 'ochsen') { laufe(x, 60, () => Object.values(z.gaeste).some((q) => q.zustand === 'bestellen' && !q.fest)); const q = Object.values(z.gaeste).find((q) => q.zustand === 'bestellen' && !q.fest); Object.assign(q, { zustand: 'wartet' }); }
    const g = gast(x), da = [g.x, g.z]; if (ort === 'chilbi') g.gericht = 'bratwurst'; delete g.wunsch; g.durst = false; draussenNiemand(x); hinauf(x, g); k.unter.greift = 1e9; schaut(x, 1); k.befehl('p0', { t: 'buh' }); laufe(x, H.steht + 0.04); assert.equal(x.s.mini, null); assert.ok(g.liegt > 0, `${ort}: er liegt noch`); if (spaet) g.liegt = spaet;      // so lange wie ein Nachbar, der als Letzter fiel
    o.hand = teller(g.gericht); tu(x, platz(g), was, o); assert.ok(g.feil && g.liegt > 0); const ab = z.t, liegt = g.liegt; let auf = 0; laufe(x, 12, () => { if (g.liegt > 0) assert.equal(griff(g.feil, z.t), 0, 'am Boden greift er nach nichts'); else if (!auf) { auf = z.t; assert.ok(Math.hypot(g.x - da[0], g.z - da[1]) < 0.05, `${ort}: und zwar an seinem Platz`); } return !g.feil; });
    assert.ok(auf && Math.abs(auf - ab - liegt) < 0.1, `${ort}: nach ${(auf - ab).toFixed(1)} s steht er wieder`); assert.ok(z.t - auf >= F.zuckt + F.griff * 0.9, `${ort}: danach hat man so viel Zeit wie immer (${(z.t - auf).toFixed(1)} s)`); assert.equal(x.e('verkauft').length, 1); assert.ok(!k.gaffer[g.id] && !g.gafft);
  }
  const x = kueche({ n: 2, abend: 1 }), { z, k } = x, g = gast(x); draussenNiemand(x); delete g.wunsch; hin(x, platz(g), x.s); x.s.hand = teller(g.gericht); tu(x, platz(g), 'reichen'); laufe(x, 6, () => !g.feil.frage); laufe(x, F.zuckt + F.griff * 0.6); assert.ok(griff(g.feil, z.t) > 0.5); k.gastUmhauen(g); const um = z.t;      // und wen mitten im Handel jemand umrennt, der greift am Boden auch nicht weiter
  laufe(x, 5, () => { if (z.t > um + DT * 1.5 && g.liegt > 0) assert.equal(griff(g.feil, z.t), 0); return !(g.liegt > 0); }); assert.ok(g.feil && Math.abs(z.t - um - 2.2) < 0.1, `nach ${(z.t - um).toFixed(1)} s steht er wieder, und der Handel geht weiter`); amOrt(FINALE);
});
test('Wer daneben gerade vor seinem Teller steht, kauft vor Schreck sofort zum Doppelten', () => {
  const x = kueche({ n: 2 }), g = gast(x), { z, k } = x; const l = schlange(x, 1), o = l[0]; laufe(x, 8, () => o.zustand === 'wartet'); assert.equal(o.zustand, 'wartet'); hinauf(x, g); k.unter.greift = 1e9; schaut(x, 2); assert.ok(o.gafft && z.haube.da.includes(o.id), 'auch der Nachbar reckt den Hals'); const p = z.sp.p1; p.hand = teller(o.gericht); k.servieren(o, p); assert.ok(o.feil); laufe(x, 0.1); assert.ok(!z.haube.da.includes(o.id) && !o.gafft, 'jetzt schaut er auf seinen Teller'); Object.assign(o.feil, { frage: false, nerven: 99, dauer: 60 }); k.fragen = {}; const preis = o.feil.preis, geld = z.geld; k.befehl('p0', { t: 'buh' });
  assert.equal(z.geld, geld + preis * F.panik); assert.equal(x.e('verkauft')[0].mal, F.panik); assert.equal(o.feil, undefined); laufe(x, 0.5); assert.ok(g.liegt > 0 && !(o.liegt > 0), 'er selbst fällt nicht um: Er hat jetzt etwas zu essen');
});
test('Ist die Hand am Knauf, hebt er sie ab: kein Stern, kein Geld, nur alle lachen, und der Koch purzelt in die Küche', () => {
  const x = kueche(), g = gast(x), { z, k, s } = x; schlange(x, 3); k.plan.car = []; hinauf(x, g); s.hand = null; const x0 = s.x; laufe(x, 20, () => z.haube.hand); const ab = z.t; assert.equal(z.haube.wo, 'drauf'); laufe(x, 5, () => z.haube.wo === 'auf'); assert.ok(z.t - ab >= H.hand && z.t - ab < H.hand + H.gnade + 0.1); assert.equal(g.geduld, g.geduldMax * (1 - H.weniger)); k.befehl('p0', { t: 'buh' }); assert.equal(z.haube.wo, 'auf', 'zu spät'); assert.equal(s.liegt, 0, 'zuerst schauen ihn alle nur an');
  laufe(x, 3, () => s.liegt > 0); assert.ok(s.liegt > 1 && s.mini === null); assert.equal(x.e('ausgelacht').length, 1); laufe(x, 1.8); assert.ok(!s.liegt && s.x < x0 - 0.2 && s.raum === 'k', 'rückwärts in die Küche'); assert.deepEqual([z.geld, z.sterne], [0, 10]); assert.ok(Object.values(z.gaeste).every((q) => !q.kennt), 'erschrocken ist niemand: Es geht noch einmal'); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x);
  hinauf(x, g); laufe(x, 20, () => z.haube.hand); laufe(x, H.hand - 0.1); k.befehl('p0', { t: 'buh' }); assert.equal(z.haube.wo, 'buh', 'im allerletzten Augenblick geht noch');
});
test('Jeder nur einmal: Wer ihn kennt, bleibt stehen, gibt nichts und kommt auch nicht schauen. Kinder klatschen', () => {
  const x = kueche(), g = gast(x), { z, k } = x; k.plan.car = []; hinauf(x, g); laufe(x, 2); k.befehl('p0', { t: 'buh' }); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x); const geld = z.geld; assert.ok(geld > 0); const [alt, kind] = schlange(x, 2); alt.kennt = true; kind.figur = F.kinder[0]; draussenNiemand(x); for (const p of PLAN.PASS) if (!z.gef[p].gast) z.gef[p].gast = 'niemand';
  hinauf(x, g); assert.ok(k.unter.greift - z.t < H.steigt + H.greift[1] * H.kennt + 0.01, 'er weiss, was darunter ist, und schaut früher nach'); k.unter.greift = 1e9; laufe(x, 7); assert.deepEqual(z.haube.da, [kind.id]); k.befehl('p0', { t: 'buh' }); laufe(x, 2); assert.equal(z.geld, geld); for (const q of [g, alt, kind]) assert.ok(!(q.liegt > 0)); const sagt = x.e('sagt').map((m) => m.text); assert.ok(sagt.some((q) => H.kenntSagt.includes(q)) && sagt.some((q) => H.kindSagt.includes(q))); assert.equal(kind.kennt, undefined, 'ein Kind schaut auch beim nächsten Mal zu');
});
test('Schaut drinnen schon jeder, rennen Leute von draussen herein: Sie schauen, fallen um, zahlen und gehen wieder, jeder nur einmal', () => {
  for (const ort of WAGEN) {
    const x = kueche({ ort, abend: 1, samen: 13 }); if (ort === 'huette') tu(x, 'luxus', 'haube'); const g = ['ochsen', 'cuisine'].includes(ort) ? (laufe(x, 60, () => Object.values(x.z.gaeste).some((q) => q.zustand === 'bestellen' && !q.fest)), Object.assign(Object.values(x.z.gaeste).find((q) => q.zustand === 'bestellen' && !q.fest), ALLE, { zustand: 'wartet', geduld: 1e4, geduldMax: 1e4, wunsch: undefined })) : gast(x), { z, k } = x; k.plan.car = []; k.plan.gast = 1e9;
    for (const q of Object.values(z.gaeste)) if (q !== g) { q.kennt = true; } const vorher = Object.keys(z.gaeste); k.gesehen.clear(); hinauf(x, g); k.unter.greift = 1e9; let da = 0; laufe(x, 14, () => { for (const id of z.haube.da) { const q = z.gaeste[id]; if (q.vorbei && !q.war) { q.war = true; const [a, b] = k.gaffer[id].ziel; assert.ok(Math.hypot(q.x - a, q.z - b) < 0.55, `${ort}: dazu zählt er erst, wenn er davorsteht`); } } da = Math.max(da, z.haube.da.length); return false; });
    const neue = Object.values(z.gaeste).filter((q) => q.vorbei), o = haubenOrt(platz(g)); assert.equal(da, H.vorbei.bis, ort); assert.equal(neue.length, H.vorbei.bis - 1, ort); assert.ok(neue.every((q) => !vorher.includes(q.id) && !F.kinder.includes(q.figur) && Math.hypot(q.x - o.x, q.z - o.z) < 2.3), ort); assert.equal(new Set(Object.values(z.gaeste).filter((q) => q.vorbei || q === g).map((q) => q.figur)).size, H.vorbei.bis, 'lauter verschiedene'); assert.equal(x.e('vorbei').length, neue.length);
    k.befehl('p0', { t: 'buh' }); assert.equal(z.haube.um.length, H.vorbei.bis); laufe(x, 1.5); assert.equal(z.geld, H.vorbei.bis * kleingeld(z, H.vorbei.bis), ort); laufe(x, 25, () => !Object.values(z.gaeste).some((q) => q.vorbei) && z.haube.wo === 'wagen'); assert.ok(!Object.values(z.gaeste).some((q) => q.vorbei), `${ort}: alle wieder draussen`); ruhig(x); for (const q of neue) assert.ok(k.gesehen.has(q.figur)); assert.equal(z.sterne, 10); amOrt(FINALE);
  }
});
test('Wer noch unterwegs ist, wenn es knallt, hat es verpasst, dreht um und kommt ein andermal; auch sonst bleibt niemand übrig', () => {
  for (const wie of ['buh', 'hinaus', 'auf', 'fort']) {
    const x = kueche({ samen: 5 }), g = gast(x), { z, k, s } = x; k.plan.car = []; for (const q of Object.values(z.gaeste)) if (q !== g) { delete z.gaeste[q.id]; } hinauf(x, g); k.unter.greift = 1e9; laufe(x, 9, () => Object.values(k.gaffer).some((q) => q.fern)); laufe(x, 1); const er = Object.values(z.gaeste).find((q) => q.vorbei); assert.ok(er && k.gaffer[er.id].fern && !z.haube.da.includes(er.id));
    if (wie === 'buh') { k.befehl('p0', { t: 'buh' }); assert.deepEqual(z.haube.um, [g.id]); laufe(x, 2.2); assert.ok(!(er.liegt > 0) && !er.kennt); assert.ok(x.e('sagt').some((m) => m.g === er.id && H.vorbei.verpasst.includes(m.text))); assert.ok(!k.gesehen.has(er.figur)); } else if (wie === 'hinaus') k.befehl('p0', { t: 'mini', an: false }); else if (wie === 'auf') k.unter.greift = 0; else k.verlassen('p0');
    laufe(x, 25, () => !Object.values(z.gaeste).some((q) => q.vorbei) && z.haube.wo === 'wagen'); assert.ok(!Object.values(z.gaeste).some((q) => q.vorbei), wie); eine(x, 'wagen'); assert.deepEqual(Object.keys(k.gaffer), []); if (wie !== 'fort') assert.equal(s.mini, null);
  }
  const y = kueche({ samen: 5 }), h = gast(y); y.k.plan.car = []; y.k.plan.gast = 1e9; hinauf(y, h); y.k.unter.greift = 1e9; laufe(y, 6); assert.ok(Object.values(y.z.gaeste).some((q) => q.vorbei)); y.k.beenden(false); ruhig(y); y.k.los([]); assert.ok(!Object.values(y.z.gaeste).some((q) => q.vorbei)); assert.equal(y.k.gesehen.size, 0);
});
test('Fällt niemand um, weil ihn alle kennen, kauft auch der Nachbar nicht vor Schreck', () => {
  const x = kueche({ n: 2 }), g = gast(x), { z, k } = x, o = schlange(x, 1)[0]; draussenNiemand(x); laufe(x, 8, () => o.zustand === 'wartet'); g.kennt = true; hinauf(x, g); k.unter.greift = 1e9; laufe(x, 1.4); z.sp.p1.hand = teller(o.gericht); k.servieren(o, z.sp.p1); Object.assign(o.feil, { frage: false, nerven: 99, dauer: 60 }); k.fragen = {}; laufe(x, 0.1); k.befehl('p0', { t: 'buh' }); assert.deepEqual([z.haube.wo, z.haube.um, z.geld], ['buh', [], 0]); assert.ok(o.feil);
});
test('Unter der Haube geht nichts anderes, und wer leise hinausklettert, verliert nichts', () => {
  const x = kueche(), g = gast(x), { z, k, s } = x; hinauf(x, g); const { x: a, z: b } = s; laufe(x, 1); for (const m of [{ t: 'o', r: 'k', x: 0, z: 0, w: 0, g: 1 }, { t: 'tuer' }, { t: 'tun', z: 'teller', a: 'nehmen' }, { t: 'wurf', w: 0 }, { t: 'mini', z: platz(g), an: true }, { t: 'stand', z: platz(g), teile: [] }, { t: 'packen', wen: 'p0' }, { t: 'rempeln', wen: 'p0' }, { t: 'plagen', wen: 'p0' }]) k.befehl('p0', m); laufe(x, 0.2); assert.deepEqual([s.x, s.z, s.hand, s.raum, z.haube.wo], [a, b, null, 'k', 'drauf']);
  k.befehl('p0', { t: 'ruf', i: 0 }); assert.equal(x.e('ruf').length, 1, 'rufen darf man'); k.befehl('p0', { t: 'mini', an: false }); assert.equal(z.haube.wo, 'heim'); assert.equal(x.e('haubeAus').length, 1); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x); assert.deepEqual([z.geld, z.sterne, g.geduldMax], [0, 10, 1e4]); k.befehl('p0', { t: 'buh' }); assert.equal(z.haube.wo, 'wagen');
});
test('Was man gegen die Haube wirft, klingt nur, und dann kommt gleich noch einer schauen', () => {
  const x = kueche({ n: 2 }), g = gast(x), { z, k, s } = x, o = z.sp.p1; schlange(x, 3); hinauf(x, g); laufe(x, 1.25); Object.assign(o, { x: s.x - 1.6, z: s.z, hand: teller('portion', 1, x) }); k.befehl('p1', { t: 'wurf', w: Math.PI / 2 }); laufe(x, 1.5, () => x.e('haubeDong').length); assert.equal(x.e('haubeDong').length, 1); assert.ok(!s.liegt && z.haube.wo === 'drauf'); const n = z.haube.da.length; laufe(x, 0.35); assert.ok(z.haube.da.length > n);
});
test('Was auch dazwischenkommt: Nichts bleibt hängen', () => {
  const wege = {
    'gepackt': (x) => { const o = x.z.sp.p1; Object.assign(o, { raum: 'k', x: x.s.x - 0.8, z: x.s.z }); x.k.befehl('p1', { t: 'packen', wen: 'p0' }); assert.equal(x.s.traeger, 'p1'); },
    'umgerannt': (x) => { const o = x.z.sp.p1; Object.assign(o, { raum: 'k', x: x.s.x - 0.8, z: x.s.z, spurt: x.k.uhr }); x.k.befehl('p1', { t: 'rempeln', wen: 'p0' }); assert.ok(x.s.liegt > 0); },
    'Verbindung weg': (x) => { x.k.abwesend('p0'); }, 'ganz weg': (x) => { x.k.verlassen('p0'); },
    'der Gast geht': (x, g) => { x.k.gehen(g); }, 'der Gast ist fort': (x, g) => { x.k.platzFrei(g); delete x.z.gaeste[g.id]; }, 'er bekommt einen Teller': (x, g) => { x.z.sp.p1.hand = teller(g.gericht); x.k.servieren(g, x.z.sp.p1); },
    'der Hummer beisst': (x) => { x.k.zwicken(x.s); },
  };
  for (const phase of ['drauf', 'buh', 'auf']) for (const [name, tut] of Object.entries(wege)) {
    if (phase !== 'drauf' && name.startsWith('er bekommt')) continue; const x = kueche({ n: 2, samen: 31 }), g = gast(x), { z, k } = x; schlange(x, 4); k.plan.car = []; hinauf(x, g); k.unter.greift = 1e9; schaut(x, 3); if (phase === 'buh') { k.befehl('p0', { t: 'buh' }); laufe(x, 0.5); } if (phase === 'auf') { k.unter.greift = 0; laufe(x, 3, () => z.haube.wo === 'auf'); } assert.equal(z.haube.wo, phase, name);
    tut(x, g); laufe(x, 0.1); eine(x); assert.ok(z.haube.wo === 'heim' || phase !== 'drauf', `${phase}: ${name}`); laufe(x, 16, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); assert.deepEqual([z.haube.wo, Object.keys(k.gaffer).length], ['wagen', 0], `${phase}: ${name}`); for (const o of Object.values(z.gef)) assert.ok(!o.wer, name); assert.ok(Object.values(z.gaeste).every((q) => !q.gafft), name); if (z.sp.p0) assert.equal(z.sp.p0.mini, null, name); assert.equal(z.sterne, 10, name);
  }
});
test('Schichtende, neue Schicht und Umzug: Sie steht wieder auf dem Wagen, und niemand starrt weiter', () => {
  for (const phase of ['hand', 'boden', 'drauf', 'buh', 'heim']) for (const wie of ['ende', 'umzug']) {
    const x = kueche({ n: 2 }), g = gast(x), { z, k, s } = x; schlange(x, 4); if (phase === 'hand') tu(x, 'luxus', 'haube'); else if (phase === 'boden') { tu(x, 'luxus', 'haube'); k.hinfallen(s, 'rutsch'); } else { hinauf(x, g); k.unter.greift = 1e9; schaut(x, 3); if (phase === 'buh') k.befehl('p0', { t: 'buh' }); if (phase === 'heim') k.befehl('p0', { t: 'mini', an: false }); }
    k.beenden(false); ruhig(x); assert.equal(s.hand, null); if (wie === 'umzug') { k.einstellen({ ort: 'zug', abend: 1, stufe: 0 }); assert.equal(z.haube, null); z.phase = 'warten'; k.einstellen({ ort: 'chilbi', abend: 1, stufe: 0 }); } k.los([]); assert.deepEqual(z.haube, { wo: 'wagen' }); laufe(x, 3); ruhig(x);
  } amOrt(FINALE);
});
test('Liegt sie irgendwo, wo man nicht hinkommt, oder ist der Träger fort, kommt sie von selbst heim', () => {
  const x = kueche({ n: 2 }), { k, z, s } = x; tu(x, 'luxus', 'haube'); k.abwesend('p0'); laufe(x, 0.1); eine(x, 'heim'); laufe(x, H.heim + 0.2); eine(x, 'wagen'); assert.equal(s.hand, null); s.da = true;
  tu(x, 'luxus', 'haube'); k.verlassen('p0'); laufe(x, 0.1); eine(x, 'boden'); laufe(x, H.boden + H.heim + 0.5); eine(x, 'wagen'); const y = kueche(); y.z.haube = { wo: 'weg' }; laufe(y, 0.1); eine(y, 'wagen');
  const w = kueche(); w.z.haube = { wo: 'weg' }; w.k.aufBoden('k', 99, 99, { art: 'haube' }); laufe(w, 0.2); eine(w, 'heim');
});
test('Im Ochsen klettert er auf den Tisch: Die von den andern Tischen kommen dazu, und sogar der Stammtisch steht auf', () => {
  const x = kueche({ ort: 'ochsen', abend: 3, n: 2, samen: 5 }), { z, k } = x, g = (laufe(x, 60, () => Object.values(z.gaeste).filter((q) => q.zustand === 'bestellen' && !q.fest).length >= 2), Object.values(z.gaeste).find((q) => q.zustand === 'bestellen' && !q.fest)); k.plan.gast = 1e9; Object.assign(g, ALLE, { zustand: 'wartet', geduld: 1e4, geduldMax: 1e4 }); delete g.wunsch; const o = Object.values(z.gaeste).find((q) => q !== g && q.zustand === 'bestellen' && !q.fest), vor = [o.x, o.z, o.w], stamm = Object.values(z.gaeste).filter((q) => q.fest).map((q) => [q, q.x, q.z, q.w]); assert.ok(stamm.length > 2);
  hinauf(x, g); assert.equal(z.tische[g.tisch].wer, 'p0'); k.unter.greift = 1e9; const spur = {}; laufe(x, 14, () => { for (const [q] of stamm) { const a = spur[q.id]; if (a) assert.ok(Math.hypot(q.x - a[0], q.z - a[1]) < 0.12, `${q.name} springt`); spur[q.id] = [q.x, q.z]; } return z.haube.da.length >= 5; }); laufe(x, 1); assert.equal(z.haube.da.length, 5); assert.equal(o.gafft, 2, 'er ist aufgestanden'); assert.ok(Math.hypot(o.x - vor[0], o.z - vor[1]) > 0.3); const auf = stamm.filter(([q]) => q.gafft === 2), T = STATIONEN[g.tisch]; assert.ok(auf.length > 2 && auf.every(([q]) => Math.hypot(q.x - T.x, q.z - T.z) < 2.3), 'der Stammtisch steht dabei'); const p = z.sp.p1; hin(x, o.tisch, p); assert.deepEqual(aktionen(z, p, o.tisch), [], 'dort sitzt gerade niemand'); hin(x, g.tisch, p); p.hand = teller(g.gericht); assert.deepEqual(aktionen(z, p, g.tisch), [], 'hier sitzt ein Koch drauf');
  k.befehl('p0', { t: 'buh' }); laufe(x, 1.5); assert.ok(z.haube.um.every((id) => z.gaeste[id].liegt > 0)); laufe(x, 14, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); [o.x, o.z, o.w].forEach((q, i) => assert.ok(Math.abs(q - vor[i]) < 0.01, 'zurück auf dem Stuhl')); for (const [q, a, b, c] of stamm) { assert.equal(q.zustand, 'stamm'); [q.x - a, q.z - b, q.w - c].forEach((u) => assert.ok(Math.abs(u) < 0.01, `${q.name} sitzt wieder auf seinem Platz`)); } assert.equal(o.zustand, 'bestellen'); assert.equal(z.tische[g.tisch].wer, null); ruhig(x); assert.ok(z.geld > 0);
});
test('Ist die Schicht aus, sitzt der Stammtisch sofort wieder auf der Bank, und wer plötzlich etwas anderes zu tun hat, an seinem Tisch', () => {
  for (const wie of ['ende', 'teller']) {
    const x = kueche({ ort: 'ochsen', abend: 3, n: 2, samen: 5 }), { z, k } = x, frei = () => Object.values(z.gaeste).filter((q) => q.zustand === 'bestellen' && !q.fest); laufe(x, 60, () => frei().length >= 2); const [g, o] = frei(); k.plan.gast = 1e9; Object.assign(g, ALLE, { zustand: 'wartet', geduld: 1e4, geduldMax: 1e4 }); delete g.wunsch; const vor = Object.values(z.gaeste).filter((q) => q !== g).map((q) => [q, q.x, q.z, q.w]);
    hinauf(x, g); k.unter.greift = 1e9; schaut(x, 5); laufe(x, 1); assert.ok(vor.filter(([q, a, b]) => Math.hypot(q.x - a, q.z - b) > 0.5).length >= 3, 'sie stehen in der Traube'); if (wie === 'ende') { k.beenden(false); ruhig(x); } else { o.zustand = 'wartet'; laufe(x, 0.05); assert.equal(o.gafft, undefined); }
    for (const [q, a, b, c] of vor) if (wie === 'ende' || q === o) [q.x - a, q.z - b, q.w - c].forEach((u) => assert.ok(Math.abs(u) < 0.01, `${wie}: ${q.name} sitzt an seinem Platz`));
  }
});
test('Zwei sagen nie kurz nacheinander dasselbe', () => {
  for (const samen of [3, 5, 8, 13]) { const x = kueche({ samen }), g = gast(x), { k } = x; schlange(x, 8); x.aus.length = 0; hinauf(x, g); k.unter.greift = 1e9; schaut(x, 6); laufe(x, 1); k.befehl('p0', { t: 'buh' }); laufe(x, 9); const l = x.e('sagt').map((m) => m.text).filter((t) => [H.vorne, H.kommtSagt, H.wieder, H.vorbei.sagt, H.vorbei.geht].some((q) => q.includes(t))); assert.ok(l.length >= 3, l.join(' | ')); l.forEach((t, i) => assert.ok(!l.slice(Math.max(0, i - 4), i).includes(t), `${samen}: ${l.join(' | ')}`)); }
});
test('Berghütte: An der Ausgabe bleibt er stehen, wenn einer die Haube trägt; auf der Terrasse geht es am Tisch', () => {
  const ohne = kueche({ ort: 'huette' }); let g = gast(ohne); laufe(ohne, 3); assert.ok(!g.platz, 'sonst setzt er sich gleich'); const x = kueche({ ort: 'huette' }), { z, k } = x; tu(x, 'luxus', 'haube'); g = gast(x); hin(x, g.platz); laufe(x, 3.5); assert.ok(g.platz && !g.lauf); laufe(x, 4); assert.ok(!g.platz, 'aber nicht ewig');
  laufe(x, 12, () => g.sitzt && !g.lauf); assert.ok(g.sitzt); const t = g.tisch, vor = [g.x, g.z]; hinauf(x, g); assert.equal(z.haube.z, t); k.unter.greift = 1e9; laufe(x, 3); k.befehl('p0', { t: 'buh' }); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); assert.ok(Math.hypot(g.x - vor[0], g.z - vor[1]) < 0.01 && g.sitzt && g.zustand === 'wartet'); ruhig(x);
  const y = kueche({ ort: 'huette', samen: 19 }), h = (tu(y, 'luxus', 'haube'), gast(y)); hinauf(y, h); laufe(y, 3); assert.ok(h.platz && h.gafft); y.k.befehl('p0', { t: 'buh' }); laufe(y, 12, () => h.sitzt && !h.lauf); assert.ok(h.sitzt && h.zustand === 'wartet', 'danach setzt er sich');
});
test('Mensa: Er sitzt auf dem leeren Tablett des Gasts, und niemand serviert es aus Versehen', () => {
  const x = kueche({ ort: 'mensa', n: 1 }), { z, k } = x, g = gast(x), id = g.platz, stapel = z.stapel; assert.ok(z.gef[id].teller.tablett); hinauf(x, g); laufe(x, 2); k.befehl('p0', { t: 'mini', an: false, fertig: true }); assert.ok(z.gef[id].teller && g.zustand === 'wartet' && !g.teller); assert.equal(z.stapel, stapel); laufe(x, 12, () => !Object.keys(k.gaffer).length && z.haube.wo === 'wagen'); ruhig(x); assert.ok(aktionen(z, hin(x, id), id).length > 0, 'danach geht es weiter wie immer');
});
test('Fallen fünf auf einmal um, steht es in der Zeitung, und wer sich am häufigsten selber serviert, bekommt den Titel', () => {
  const x = kueche(), g = gast(x), { k } = x; schlange(x, 7); k.plan.car = []; hinauf(x, g); k.unter.greift = 1e9; schaut(x, 5); k.befehl('p0', { t: 'buh' }); laufe(x, 2); x.fest.r = 0.1; k.beenden(false); const { zeile, titel } = x.z.ende; assert.ok(H.zeilen.some((f) => zeile === f({ n: 5, geld: 5 * kleingeld(x.z, 5), koch: 'Koch0', gast: g.name })), zeile); assert.equal(titel[0].id, 'selber');
});
test('Im Bild: Wer sie bei der falschen Lieferung noch im Fallen erwischt, hat sie nachher auf dem Wagen und nicht darüber', async () => {
  const { Group } = await import('three'), { Haubenbild } = await import('../src/spiel/haubenbild.js'), still = () => {}; amOrt('ausfahrt'); const z = { ort: 'ausfahrt', haube: { wo: 'wagen' }, dabei: ['haube'], sp: { p0: { id: 'p0', farbe: 0 } }, gaeste: {} };
  const B = new Haubenbild({ luxus: { wagen: new Group() }, szene: new Group(), gaeste: new Map(), figuren: new Map(), feil: { t: 0 }, eckbild: {}, raum: 'k', zeit: 0, wackel: 0, durch: () => 0, teilchen: { puff: still, sterne: still }, draht: { ton: { klang: still }, ui: {}, ich: { id: 'p0', raum: 'k' } } }), bilder = (n) => { while (n--) B.schritt(1 / 60, z); };
  B.einrichten(); bilder(1); const H_ = B.daheim, y = H_.position.y; B.ereignis({ e: 'lieferung', was: 'haube', z: 'luxus' }, { z }); bilder(8); assert.ok(H_.position.y > y + 0.5, 'sie fällt noch');
  z.haube = { wo: 'weg' }; B.ereignis({ e: 'haubeNimmt', wer: 'p0' }, { z }); bilder(1); z.haube = { wo: 'wagen' }; bilder(1); assert.ok(H_.visible); assert.deepEqual([H_.position.y, H_.rotation.x, H_.rotation.z], [y, 0, 0]);
});
for (const ort of WAGEN) for (const n of [1, 3]) test(`Der Blechkoch rührt sie nie an und kommt trotzdem durch die Schicht (${ort}, ${n})`, () => {
  const x = kueche({ ort, abend: 2, n, geraete: ['kiste', 'hobel', 'haube'], samen: 23 }), { k, z } = x, l = Array.from({ length: n }, (_, i) => new Anfaenger(k, 'p' + i)); for (let i = 0; i < 30 * 900 && z.phase === 'abend'; i++) { for (const a of l) a.schritt(DT); k.schritt(DT); } assert.equal(z.phase, 'ende'); assert.equal(x.e('selber').length, 0); assert.ok(z.ende.bedient > 0); assert.ok(GERICHTE);
});
