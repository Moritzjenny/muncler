// Essensschlacht (src/gemeinsam/schlacht.js): Wer einen Gast trifft, bekommt es zurück. Und wer danebenwirft, hat den Nächsten am Hals
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { neuesStueck, zufall } from '../src/gemeinsam/form.js';
import { PLAN, RAUM } from '../src/gemeinsam/grundriss.js';
import { LEITER, datenVon, regeln } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { gastziel, kaempft } from '../src/gemeinsam/schlacht.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { teller } from './hilfe/teller.mjs';

const DT = 1 / 30, P = datenVon('cuisine').SCHLACHT, WARTET = ['wartet', 'ansteht', 'bestellen'];
/** Ein Saal mit so vielen Gästen, die auf ihr Essen warten, und danach kommt niemand mehr. Alle Köche stehen in der Küche und haben nichts in der Hand. Niemand geht aus Ungeduld */
function saal(ort = 'cuisine', gaeste = 1, { samen = 3, koeche = 2, gemuet = 'normal' } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen ** 3 * 97 + 5), senden: (an, m) => aus.push(m) }), z = k.z; for (let i = 0; i < koeche; i++) k.beitreten('p' + i, ['Ada', 'Bea', 'Cem', 'Dea'][i], i); k.einstellen({ ort, abend: 2, stufe: 0 }); k.los(); if (z.hummer) z.hummer.kiste = 0; if (z.zwoelf) z.zwoelf = 1; k.plan.car = []; k.plan.kontrolle = k.plan.kritiker = 1e9; k.letzterAb = Infinity;
  const l = () => Object.values(z.gaeste).filter((g) => g.raum === 's' && WARTET.includes(g.zustand) && !g.weg?.length && k.treffbar().includes(g)), lauf = (s, bis = () => false) => { for (let i = 0; i < s * 30 && z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
  lauf(150, () => { k.schlacht.hungert = Infinity; for (const g of Object.values(z.gaeste)) { g.geduld = g.geduldMax; if (g.zustand === 'bestellen') k.bestellen(g, z.sp.p1 || z.sp.p0); } return l().length >= gaeste; }); assert.ok(l().length >= gaeste, `${ort}: nur ${l().length} Gäste`); k.plan.gast = 1e9;
  const da = l(); for (const g of Object.values(z.gaeste)) if (!da.includes(g) && !g.fest) delete z.gaeste[g.id]; for (const g of da) Object.assign(g, { gemuet, figur: 'niemand', durst: false, kritiker: false, geduld: 1e4, geduldMax: 1e4 }); const M = RAUM.k; k.koeche.forEach((s, i) => Object.assign(s, { raum: 'k', x: (M.x0 + M.x1) / 2 + i * 0.6, z: (M.z0 + M.z1) / 2, hand: null, liegt: 0 })); aus.length = 0;
  const e = (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagte = (g) => aus.filter((m) => m.t === 'e' && m.e === 'sagt' && m.g === g.id).at(-1)?.text; return { k, z, s: z.sp.p0, bea: z.sp.p1, g: da[0], da, aus, lauf, e, sagte };
}
const kartoffel = (k, z = 'kartoffel') => ({ art: 'stuecke', teile: [neuesStueck(k.nr++, z, 0)] });
/** Etwas fliegt einem Gast ins Gesicht, geworfen vom Koch p0 (der steht, wo er will) */
const trifft = (x, g, ding = kartoffel(x.k), von = 'p0') => { const id = x.k.id(); x.k.fluege.push({ id, ding, raum: 's', x: g.x, y: 1, z: g.z, vx: 0.5, vy: -0.6, vz: 0, von, t: 1 }); x.k.schritt(DT); return id; };
/** Bis das Stück wieder auf dem Weg zu jemandem ist */
const kommt = (x, id, sek = 4) => { let f; x.lauf(sek, () => (f = x.k.fluege.find((q) => q.id === id && q.bahn))); assert.ok(f, 'es kommt nicht zurück'); return f; };

test('An allen acht Orten gilt es, in den Versuchen nicht: Dort prallt es an ihm ab, und er sagt nur etwas dazu', () => {
  for (const o of LEITER) assert.equal(regeln(o.id).schlacht, true, o.id); for (const p of PROBEN.filter((p) => !p.wieImSpiel)) assert.equal(regeln(p.id).schlacht, false, p.id);
});
test('Ein Wurf: Es klebt, er sagt ein Wort, holt aus, und dasselbe Stück kommt zurück. Es kostet weder Stern noch Geld noch einen Gast', () => {
  const x = saal(), { k, z, g, s, lauf, e } = x, sterne = z.sterne, id = trifft(x, g); assert.deepEqual([g.rache.tut, g.rache.wem, g.rache.n], ['starrt', 'k:p0', 1]); assert.equal(e('schlachtKlebt')[0].f, id); lauf(P.starrt - 0.1); assert.equal(e('schlachtHolt').length, 0, 'zuerst geschieht lange nichts'); assert.ok(P.aha.includes(x.sagte(g)), x.sagte(g));
  lauf(0.2); assert.equal(g.rache.tut, 'holt'); assert.equal(e('schlachtHolt')[0].wem, 'p0'); const f = kommt(x, id); assert.deepEqual([f.bock, f.gast, f.schlacht], ['p0', g.id, true]); assert.equal(g.rache, undefined); assert.ok(P.gibt.includes(x.sagte(g)), x.sagte(g));
  lauf(3, () => !k.fluege.length); assert.ok(s.liegt > 0, 'wer stehen bleibt, liegt'); assert.equal(e('streich').at(-1).wen, 'p0'); assert.equal(e('schlachtSitzt')[0].wen, 'p0'); lauf(2); assert.deepEqual([z.sterne, z.geld, g.zustand, e('stern').length], [sterne, 0, 'wartet', 0]); assert.equal(Object.values(z.boden).length, 1, 'und die Kartoffel liegt da, nicht zweimal und nicht keinmal');
});
test('Jeder auf seine Art: Der Frohe lacht, der Strenge empört sich, der Kritiker legt den Stift weg, und ein Kind will unbedingt', () => {
  const S = datenVon('cuisine').SAALWURF; for (const [wie, worte] of [[{ gemuet: 'froh' }, S.lacht], [{ gemuet: 'streng' }, S.sagtStreng], [{ gemuet: 'streng', kritiker: true }, S.kritiker], [{ figur: 'kind' }, P.kind]]) { const x = saal(), { g } = x; Object.assign(g, wie); trifft(x, g); const dauer = g.rache.dauer; x.lauf(dauer - 0.05); assert.ok(worte.includes(x.sagte(g)), x.sagte(g)); if (wie.figur) assert.ok(dauer < P.starrt * 0.6, 'ein Kind überlegt nicht lange'); }
});
test('Fangen: Wer im richtigen Augenblick zugreift, hat es in der Hand. Dann geht es hin und her, jedes Mal schneller', () => {
  const x = saal(), { k, z, g, s, lauf, e } = x; let id = trifft(x, g), vorher = Infinity;
  for (let n = 1; n <= 4; n++) { assert.equal(g.rache.n, n); assert.ok(g.rache.dauer < vorher, `${n}: ${g.rache.dauer}`); vorher = g.rache.dauer; const f = kommt(x, id); lauf(3, () => f.dauer - f.t < P.fang * 0.6); k.befehl('p0', { t: 'fangen' }); assert.equal(e('schlachtFast').length, n); lauf(1, () => s.hand); assert.equal(s.hand?.teile?.[0].z, 'kartoffel', 'gefangen'); assert.equal(e('gefangen').at(-1).von, 'gast'); assert.ok(!(s.liegt > 0)); assert.ok(P.gefangen.includes(x.sagte(g)), x.sagte(g)); const ding = s.hand; s.hand = null; id = trifft(x, g, ding); }
  assert.equal(k.werke.p0.gefangen, 4); assert.ok(datenVon('cuisine').TITEL.gefangen); assert.equal(z.sterne, x.z.sterne);
});
test('Fangen: Zu früh zugegriffen, und genau dieses Stück bekommt er ab. Das nächste kann er wieder fangen', () => {
  const x = saal(), { k, g, s, lauf, e } = x, id = trifft(x, g), f = kommt(x, id); assert.ok(f.dauer - f.t > P.fang); k.befehl('p0', { t: 'fangen' }); assert.equal(e('schlachtLeer').length, 1); lauf(3, () => f.dauer - f.t < 0.2); k.befehl('p0', { t: 'fangen' }); lauf(1); assert.ok(!s.hand); assert.ok(s.liegt > 0 || e('streich').length);
  s.liegt = 0; s.hand = null; const id2 = trifft(x, g), f2 = kommt(x, id2); lauf(3, () => f2.dauer - f2.t < 0.2); k.befehl('p0', { t: 'fangen' }); lauf(1, () => s.hand); assert.ok(s.hand, 'jetzt hat er es');
  const y = saal(), id3 = trifft(y, y.g), f3 = kommt(y, id3); y.s.hand = { art: 'loescher' }; y.lauf(3, () => f3.dauer - f3.t < 0.2); y.k.befehl('p0', { t: 'fangen' }); assert.equal(y.e('schlachtFast').length + y.e('schlachtLeer').length, 0, 'mit vollen Händen fängt man nichts');
});
test('Ausweichen: Wer einen Schritt zur Seite macht, den trifft es nicht, und es fliegt weiter. Steht dort ein Gast, hat der es im Gesicht und weiss, wer es warf', () => {
  let x = saal(), f = kommt(x, trifft(x, x.g)); x.s.z += 1.2; x.lauf(3, () => !x.k.fluege.length); assert.ok(!(x.s.liegt > 0)); assert.ok(P.daneben.includes(x.sagte(x.g)), x.sagte(x.g)); assert.equal(x.k.werke.p0.geduckt, 1);
  x = saal('cuisine', 2, { samen: 5 }); const [a, b] = x.da, w = Math.atan2(b.x - a.x, b.z - a.z), l = Math.hypot(b.x - a.x, b.z - a.z); Object.assign(x.s, { raum: 's', x: a.x + Math.sin(w) * l * 0.5, z: a.z + Math.cos(w) * l * 0.5 }); f = kommt(x, trifft(x, a)); Object.assign(x.s, { x: x.s.x + Math.cos(w) * 1.1, z: x.s.z - Math.sin(w) * 1.1 }); x.lauf(3, () => x.e('gasttreffer').length > 1 || !x.k.fluege.length);
  const t = x.e('gasttreffer')[1]; if (t) { assert.deepEqual([t.g, t.von, t.wer], [b.id, a.id, undefined]); assert.equal(b.rache.wem, 'g:' + a.id, 'und b meint a'); }
});
test('Ducken: Wer auf der Hut ist, duckt sich, dann hat es der hinter ihm, und der weiss genau, wer schuld ist', () => {
  const x = saal('cuisine', 2, { samen: 5 }), { k, lauf, e } = x, [a, b] = x.da; Object.assign(b, { x: a.x + 1.4, z: a.z + 0.3 }); const l = Math.hypot(b.x - a.x, b.z - a.z), u = [(b.x - a.x) / l, (b.z - a.z) / l]; assert.ok(l < P.hinten, `${l}`); lauf(6, () => (trifft(x, a), true)); lauf(6, () => !a.rache && !k.fluege.length); assert.ok(k.schlacht.wach.has(a.id)); x.aus.length = 0; k.r = () => 0.1; k.z.schlacht.an = undefined; k.schlacht.frei = Infinity;
  const id = k.id(); k.fluege.push({ id, ding: kartoffel(k), raum: 's', x: a.x - u[0] * 0.5, y: 1.1, z: a.z - u[1] * 0.5, vx: u[0] * 4.5, vy: 0.6, vz: u[1] * 4.5, von: 'p0', t: 1 }); lauf(1, () => e('schlachtDuckt').length); assert.equal(e('schlachtDuckt')[0]?.g, a.id); assert.equal(e('gasttreffer').length, 0); assert.ok(P.ducktSagt.includes(x.sagte(a)), x.sagte(a));
  lauf(2, () => e('gasttreffer').length); assert.deepEqual([e('gasttreffer')[0].g, e('gasttreffer')[0].geduckt, e('gasttreffer')[0].f], [b.id, a.id, id]); assert.equal(b.rache.wem, 'g:' + a.id); lauf(b.rache.dauer * 0.6); assert.ok(P.geduckt.includes(x.sagte(b)), x.sagte(b)); kommt(x, id); lauf(3, () => e('gasttreffer').length > 1); assert.equal(e('gasttreffer')[1]?.g, a.id, 'er bekommt es doch noch');
});
/** Alle Gäste nacheinander treffen, bis es losgeht */
const anzetteln = (x) => { for (const g of x.da) { if (x.z.schlacht.an) break; trifft(x, g); x.lauf(0.3); } x.lauf(3, () => x.z.schlacht.an); assert.equal(x.z.schlacht.an, 'still'); };
test('Schlacht: Sind genug auf der Hut, wird es still, einer steht auf und ruft es, und dann werfen alle. Am Schluss sind alle noch da, und nichts hat etwas gekostet', () => {
  for (const [ort, n, samen] of [['cuisine', 3, 5], ['ausfahrt', 3, 4], ['mensa', 3, 6], ['chilbi', 2, 3]]) {
    const x = saal(ort, n, { samen }), { k, z, lauf, e, da } = x, O = datenVon(ort), sterne = z.sterne, geld = z.geld; anzetteln(x); assert.equal(e('schlachtStille').length, 1); assert.equal(z.schlacht.ruft, e('schlachtStille')[0].g); const wuerfe = e('wurf').length; lauf(O.SCHLACHT.still - 0.2); assert.equal(e('wurf').length, wuerfe, `${ort}: in der Stille wirft niemand`);
    lauf(0.4); assert.equal(z.schlacht.an, 'los'); assert.equal(e('schlachtLos').length, 1); assert.equal(x.sagte(z.gaeste[z.schlacht.ruft]), 'ESSENSSCHLACHT!'); const dauer = e('schlachtLos')[0].dauer; assert.ok(dauer >= P.dauer[0] - 0.1 && dauer <= P.dauer[1] + 0.1); lauf(dauer - 0.3); const t = e('wurf').length - wuerfe; assert.ok(t > dauer * 1.2 && t < dauer * 6, `${ort}: ${t} Würfe in ${dauer} s`);
    lauf(0.5); assert.equal(z.schlacht.an, 'aus'); lauf(O.SCHLACHT.schluss + 0.2); assert.deepEqual([z.schlacht.an, z.schlacht.stufe], [undefined, 0]); assert.equal(e('schlachtVorbei').length, 1); lauf(3); assert.ok(da.every((g) => z.gaeste[g.id] && WARTET.includes(g.zustand) && !g.rache), `${ort}: ${da.map((g) => g.zustand)}`); assert.deepEqual([z.sterne, z.geld], [sterne, geld], ort); assert.equal(e('stern').length, 0);
    assert.equal(k.fluege.length, 0); assert.equal(Object.values(z.boden).filter((b) => b.kampf).length, 0, `${ort}: Was am Boden lag, haben sie aufgeräumt`); assert.ok(Object.values(z.boden).length <= da.length + 1, 'nur, was die Köche selbst geworfen haben, liegt noch da');
    trifft(x, da[0]); lauf(0.5); if (da[1]) trifft(x, da[1]); lauf(3); assert.equal(e('schlachtStille').length, 1, 'gleich danach fängt nicht schon die nächste an');
  }
});
test('Schlacht: Ein Koch steht mittendrin, wird getroffen und fällt höchstens ab und zu um; hinter der Schwingtür trifft es ihn seltener', () => {
  const treffer = (raum) => { let n = 0, um = 0; for (const samen of [2, 5, 9, 14]) { const x = saal('cuisine', 3, { samen }), { z, s, bea, lauf, e, k } = x; k.koeche.splice; anzetteln(x); const w = RAUM[raum]; Object.assign(bea, { raum: 'k', x: 2, z: 2 }); lauf(P.still + 0.1); x.aus.length = 0; lauf(12, () => { if (!(s.liegt > 0)) Object.assign(s, { raum, x: raum === 's' ? 0.2 : w.x0 + 0.5, z: raum === 's' ? 0.6 : 1 }); return z.schlacht.an !== 'los'; }); n += e('streich').filter((m) => m.wen === 'p0' && m.kampf).length; um += e('umgehauen').filter((m) => m.wer === 'p0').length; } return [n, um]; };
  const [saalN, saalUm] = treffer('s'), [kuecheN] = treffer('k'); assert.ok(saalN >= 8, `im Saal ${saalN}`); assert.ok(saalUm <= saalN / 2, `${saalUm} mal umgefallen`); assert.ok(kuecheN < saalN, `Küche ${kuecheN}, Saal ${saalN}`);
});
test('Schlacht: Wer sich ergibt, wird kurz verschont, bekommt dann erst recht eine ab und macht wieder mit. Nie schwenken zwei zugleich', () => {
  let ergibt = 0, dochNicht = 0; for (const samen of [2, 3, 5, 8, 9]) { const x = saal('cuisine', 3, { samen }), { z, lauf, e, aus } = x; anzetteln(x); lauf(18, () => !z.schlacht.an); const l = e('schlachtErgibt'); let wer = null; for (const m of l) { if (m.dauer) { ergibt++; wer = m.g; } else { dochNicht++; assert.equal(m.g, wer); wer = null; } } void aus; } assert.ok(ergibt >= 4, `${ergibt}`); assert.ok(dochNicht >= ergibt * 0.6, `${dochNicht} von ${ergibt}`);
});
test('Schlacht: Danach haben alle wieder Geduld, und wer gerade feilscht, kauft vor Schreck', () => {
  const x = saal('ausfahrt', 3, { samen: 4 }), { k, z, da, lauf, e, bea } = x, q = da.find((g) => g.zustand === 'wartet' && g.platz), andere = da.filter((g) => g !== q); bea.hand = teller(q.gericht); k.servieren(q, bea); assert.ok(q.feil); for (const g of andere) Object.assign(g, { geduldMax: 100, geduld: 20 }); for (const g of andere) { trifft(x, g); lauf(0.2); } lauf(2, () => z.schlacht.an); if (z.schlacht.an) { lauf(P.still + 0.3); assert.ok(!q.feil || q.feil.auf || q.feil.verkauft || e('verkauft').length, 'er kauft'); lauf(18, () => z.schlacht.an === 'aus'); lauf(0.1); for (const g of andere) assert.ok(g.geduld >= 20 + 100 * P.geduld - 25, `${g.geduld}`); }
});
test('Beim Feilschen: Getroffen wird man trotzdem, aber das Geschäft geht vor. Erst danach kommt es zurück', () => {
  const x = saal('ausfahrt', 1), { k, z, g, bea, lauf, e, s } = x; bea.hand = teller(g.gericht); k.servieren(g, bea); assert.ok(g.feil); const id = trifft(x, g); assert.equal(g.rache.tut, 'spaeter'); assert.equal(e('schlachtKlebt')[0].spaeter, true); lauf(20, () => g.rache?.tut === 'starrt'); assert.ok(e('verkauft').length, 'zuerst verkauft'); assert.equal(e('schlachtKlebt')[1].nachher, true); lauf(0.6); assert.ok(P.nachherSagt.includes(x.sagte(g)), x.sagte(g)); const f = kommt(x, id); assert.equal(f.bock, 'p0'); void [z, s];
});
test('Verloren geht nichts: Hummer, Feuerlöscher und Mopp gibt es auch nach zwanzig Würfen genau einmal', () => {
  for (const ort of ['ausfahrt', 'cuisine', 'chilbi']) { const x = saal(ort, 2, { samen: 4 }), { k, z, s, da, lauf } = x; const zaehle = (art) => k.fluege.filter((f) => f.ding.art === art).length + Object.values(z.boden).filter((b) => b.ding.art === art).length + Object.values(z.sp).filter((p) => p.hand?.art === art).length;
    for (const o of Object.values(z.boden)) if (o.ding.art === 'loescher') delete z.boden[o.id]; z.geraete.loescher = null; for (let i = 0; i < 20; i++) { trifft(x, da[i % da.length], { art: 'loescher' }); lauf(0.2 + (i % 5) * 0.6); assert.equal(zaehle('loescher'), 1, `${ort}, Wurf ${i}`); for (const [id, b] of Object.entries(z.boden)) if (b.ding.art === 'loescher') delete z.boden[id]; k.fluege = k.fluege.filter((f) => f.ding.art !== 'loescher'); for (const p of Object.values(z.sp)) if (p.hand?.art === 'loescher') p.hand = null; for (const g of da) delete g.rache; } void s; }
});
test('Feierabend mitten in der Schlacht: Niemand hält mehr etwas in der Hand, und die nächste Schicht fängt ruhig an', () => {
  const x = saal('cuisine', 3, { samen: 5 }), { k, z, lauf } = x; anzetteln(x); lauf(P.still + 2); assert.equal(z.schlacht.an, 'los'); k.beenden(false); assert.ok(Object.values(z.gaeste).every((g) => !g.rache)); assert.equal(k.fluege.filter((f) => f.haelt).length, 0); assert.deepEqual(z.schlacht, { stufe: 0 }); k.los(); assert.deepEqual(z.schlacht, { stufe: 0 }); assert.equal(k.schlacht.wach.size, 0);
});
test('Der Abend hört nicht mitten in der Schlacht auf, auch wenn die Zeit um ist', () => {
  const x = saal('cuisine', 3, { samen: 5 }), { k, z, lauf } = x; anzetteln(x); lauf(P.still + 1); z.t = datenVon('cuisine').ABEND.dauer + 500; k.schlacht.naechster.forEach((_, id) => k.schlacht.naechster.set(id, z.t)); z.schlacht.bis = z.t + 6; for (const g of Object.values(z.gaeste)) g.geduld = 1e4; lauf(5); assert.equal(z.phase, 'abend');
});
test('Hunger: Wer zu lange wartet, wirft manchmal selbst, aber nur nach jemandem, der es fangen könnte, und nicht gleich wieder', () => {
  let warf = 0; for (const samen of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) for (const frei of [true, false]) {
    const x = saal('ausfahrt', 1, { samen }), { k, z, g, s, bea, lauf, e } = x; k.schlacht.hungert = 0; k.zahlen.bedient = 1; for (const p of [s, bea]) p.hand = frei ? null : { art: 'loescher' }; Object.assign(g, { geduldMax: 60, geduld: 60 * datenVon('ausfahrt').ABEND.ungeduld + 1 }); if (!(g.geduld > 0)) { g.geduld = 60; } lauf(50, () => e('schlachtHolt').length || g.zustand === 'geht'); const m = e('schlachtHolt')[0]; if (!frei) { assert.equal(m, undefined, 'niemand hat eine Hand frei'); continue; } if (!m) continue; warf++; assert.equal(m.hunger, true); assert.ok(P.hungerSagt.includes(x.sagte(g)) || datenVon('ausfahrt').SCHLACHT.hungerSagt.includes(x.sagte(g))); assert.ok(k.schlacht.hungert > z.t + P.hungerPause - 5); lauf(3); assert.equal(z.gaeste[g.id]?.rache, undefined);
  } assert.ok(warf >= 2 && warf <= 9, `${warf} von 12`);
});
test('Chilbi: Was gegen die Bühne fliegt, verschwindet in der Tuba, und kurz darauf hat es jemand im Gesicht. Verloren geht es nicht', () => {
  for (const samen of [2, 3, 4, 5]) { const x = saal('chilbi', 1, { samen }), { k, z, s, lauf, e } = x, T = PLAN.TUBA, id = k.id(); Object.assign(s, { raum: 's', x: 0.5, z: -2 }); k.fluege.push({ id, ding: kartoffel(k, 'wurst'), raum: 's', x: -0.4, y: 1.3, z: PLAN.RAUM.s.z0 + 0.3, vx: 0, vy: 1, vz: -4, von: 'p0', t: 1 }); lauf(1, () => e('schlachtTuba').length); assert.equal(e('schlachtTuba')[0]?.f, id); assert.deepEqual([k.fluege.length, k.fluege[0].haelt], [1, 'tuba']);
    k.fluege.push({ id: k.id(), ding: kartoffel(k), raum: 's', x: 0.3, y: 1.3, z: PLAN.RAUM.s.z0 + 0.3, vx: 0, vy: 1, vz: -4, von: 'p1', t: 1 }); lauf(0.5); assert.equal(e('schlachtTubaVoll').length >= 1, true, 'sie hat nur Platz für eines'); lauf(T.steckt[1] + 1, () => e('wurf').some((m) => m.tuba)); const w = e('wurf').find((m) => m.tuba); assert.ok(w); assert.equal(w.f.id, id); lauf(8, () => !k.fluege.length); assert.equal(k.fluege.length, 0); assert.equal(Object.values(z.boden).filter((b) => b.ding.teile?.[0]?.z === 'wurst').length + Object.values(z.sp).filter((p) => p.hand?.teile?.[0]?.z === 'wurst').length + Object.values(z.gef).filter((q) => q.teile?.some((t) => t.z === 'wurst')).length, 1); }
});
test('Zielhilfe: Wer auf einen Gast schaut, trifft ihn, auch durch die offene Durchreiche. Wo keine ist, bleibt die Wand eine Wand', () => {
  const x = saal('ausfahrt', 1), { k, g, s, lauf, e } = x; Object.assign(s, { raum: 'k', x: 2.4, z: g.z + 0.35, hand: kartoffel(k) }); const D = PLAN.DURCH, w = Math.atan2(g.x + D.d - s.x, g.z - s.z); assert.ok(gastziel(k, s, w, 'stuecke'), 'er steht im Bild'); k.befehl('p0', { t: 'wurf', w: w + 0.05 }); lauf(1, () => e('gasttreffer').length); assert.equal(e('gasttreffer')[0]?.g, g.id);
  const y = saal('cuisine', 1); Object.assign(y.s, { raum: 'k', x: 0, z: 0 }); assert.equal(gastziel(y.k, y.s, 0, 'stuecke'), null);
});
test('Pfeil: In der Stille schweigt er, in der Schlacht zeigt er, wo es Nachschub gibt, und wer etwas in der Hand hat, den lässt er in Ruhe', () => {
  const x = saal('cuisine', 3, { samen: 5 }), { k, z, s, lauf } = x; anzetteln(x); assert.equal(hinweis(z, s), null); lauf(P.still + 0.4, () => z.schlacht.an === 'los'); Object.assign(s, { liegt: 0, hand: null }); assert.match(hinweis(z, s)?.text || '', /Nachschub/); s.hand = kartoffel(k); assert.equal(hinweis(z, s), null);
});
test('Zeitung: Wer angefangen hat, steht darin, mit dem, womit', () => {
  const x = saal('cuisine', 3, { samen: 5 }), { k, z, lauf } = x; anzetteln(x); lauf(P.still + 14 + P.schluss + 2, () => !z.schlacht.an); const l = P.zeilen.koch.map((f) => f({ name: 'Ada', was: 'einer Kartoffel', gast: x.da[0].name })); let da = false; for (let i = 0; i < 40 && !da; i++) { k.beenden(false); const t = String(z.ende?.zeile); da = l.some((q) => t.includes(q.slice(0, 40))); if (!da) z.phase = 'abend'; } assert.ok(da, 'die Zeitung schreibt darüber');
});
test('An jedem Ort: Wer einen Gast trifft, bekommt es zurück, und unterwegs bleibt es in den Räumen', () => {
  for (const { id: ort } of LEITER) { if (ort === 'hochzeit') continue; const x = saal(ort, 1, { samen: 4 }), { k, z, g, s, lauf, e } = x, id = trifft(x, g), spur = []; assert.ok(g.rache, ort); kommt(x, id, 6); lauf(4, () => { const f = k.fluege.find((q) => q.id === id); if (f) spur.push([f.raum, f.x, f.z, f.y]); return !f; }); assert.ok(spur.length > 5, ort); for (const [r, a, b, y] of spur) { const w = RAUM[r]; assert.ok(a > w.x0 - 1.4 && a < w.x1 + 1.4 && b > w.z0 - 1.4 && b < w.z1 + 1.4 && y > -0.1 && y < 2.4, `${ort}: ${r} ${a.toFixed(1)}/${b.toFixed(1)} ${y}`); } lauf(1.5); assert.equal(e('stern').length, 0, ort); assert.ok(z.gaeste[g.id] && g.zustand !== 'geht', ort); assert.ok(!kaempft(z, g) || !g.rache); void s; }
});
