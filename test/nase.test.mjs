// Der Hummer an der Nase (src/gemeinsam/nase.js): Er hält sich fest, der Gast sieht nichts anderes mehr, und danach krabbelt er heim
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { datenVon } from '../src/gemeinsam/orte/index.js';
import { PLAN, STATIONEN } from '../src/gemeinsam/grundriss.js';
import { haengt } from '../src/gemeinsam/nase.js';
import { feilTun, feilKnopf, griff, schreck, teurer } from '../src/gemeinsam/feilschen.js';
import { aktionen, plagbar } from '../src/gemeinsam/aktionen.js';
import { gastSchaeumen } from '../src/gemeinsam/loescher.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** Eine Küche mit Hummerkiste, und ein Gast mit gewöhnlichem Gemüt steht am ersten Platz und wartet. wer: 'erwachsen' oder 'kind' */
function kueche(ort = 'ausfahrt', { figur = 'bikerin', samen = 11, gemuet = 'normal' } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); k.beitreten('p0', 'Koch', 0); k.beitreten('p1', 'Zweite', 1); k.einstellen({ ort, abend: 2, stufe: 0 }); k.ausstatten({ besitz: ['kiste'] }); k.los(); k.plan.car = []; k.letzterAb = Infinity; const z = k.z; if (ort === 'mensa') z.zwoelf = z.t + 1;
  let g; for (let i = 0; i < 30 * 60 && !g; i++) { k.schritt(DT); g = Object.values(z.gaeste).find((q) => ['wartet', 'bestellen'].includes(q.zustand) && !q.fest); } assert.ok(g, ort + ': jemand wartet'); g.zustand = 'wartet'; k.plan.gast = 1e9; for (const id in z.gaeste) if (id !== g.id && !z.gaeste[id].fest) delete z.gaeste[id]; g.figur = figur; g.gemuet = gemuet; delete g.wunsch; g.durst = false; g.geduld = g.geduldMax = 1e6; Object.assign(z.hummer, { kiste: 0, los: false, getragen: false });
  const lauf = (s, bis = () => false) => { for (let i = 0; i < s * 30 && !bis(); i++) k.schritt(DT); }, e = (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagte = (q = g) => aus.filter((m) => m.t === 'e' && m.e === 'sagt' && m.g === q.id).at(-1)?.text; aus.length = 0; return { k, z, g, s: z.sp.p0, lauf, e, aus, sagte, N: datenVon(ort).LUXUS.hummer.nase, P: datenVon(ort).FEILSCHEN };
}
/** Der Koch steht vor ihm im Gästebereich und wirft ihm den Hummer ins Gesicht */
function wirf(x) { const { k, z, g, s, lauf } = x; Object.assign(z.hummer, { getragen: true, los: false }); const st = [g.x + 1.3, g.z]; Object.assign(s, { raum: 's', x: st[0], z: st[1], hand: { art: 'hummer' }, mini: null, liegt: 0 }); k.befehl('p0', { t: 'wurf', w: Math.atan2(g.x - s.x, g.z - s.z) }); lauf(1.2, () => !k.fluege.length); }

test('Er hält sich an der Nase fest, statt abzuprallen, und lässt nach ein paar Sekunden los: Dann krabbelt er heim', () => {
  const x = kueche(), { k, z, g, lauf, e, N } = x; wirf(x); assert.equal(e('nase').length, 1); assert.equal(e('nase')[0].g, g.id); assert.equal(e('gasttreffer').length, 0, 'er prallt nicht ab'); assert.ok(haengt(z, g)); assert.deepEqual([z.hummer.nase, z.hummer.getragen, z.hummer.los], [g.id, true, false]); assert.equal(k.flughummer, g.name, 'das steht morgen in der Zeitung');
  lauf(N.starrt + 0.1); assert.ok(N.sagt.includes(x.sagte()), x.sagte()); lauf(N.dauer - N.starrt - 0.3); assert.ok(haengt(z, g)); assert.equal(e('naseAus').length, 0); lauf(0.4); assert.equal(e('naseAus').length, 1); assert.equal(g.nase, 0); assert.deepEqual([z.hummer.nase, z.hummer.los, z.hummer.getragen, z.hummer.raum], [null, true, false, 's']);
  lauf(40, () => !z.hummer.los); assert.equal(z.hummer.los, false, 'er ist wieder daheim'); assert.equal(z.hummer.getragen, false);
});
test('Jedem nur einmal: Beim zweiten Mal prallt er ab', () => { const x = kueche('ausfahrt', { gemuet: 'froh' }), { g, lauf, e } = x; wirf(x); lauf(5); assert.equal(g.nase, 0); g.zustand = 'wartet'; wirf(x); assert.equal(e('nase').length, 1); assert.equal(e('gasttreffer').length, 1); });
test('Mit ihm an der Nase nimmt er jeden Teller, auf dem etwas liegt, und fragt nichts', () => {
  const x = kueche(), { k, s, g, z } = x, falsch = teller('schnipo'); falsch.teile.forEach((t) => { t.k = 0; t.b = t.b.map(() => 0); }); g.gericht = 'wurstsalat'; { const y = kueche(); y.g.gericht = 'wurstsalat'; y.s.hand = JSON.parse(JSON.stringify(falsch)); y.k.servieren(y.g, y.s); assert.ok(y.k.fragen.p0, 'ohne Hummer will er es wissen'); }
  wirf(x); s.hand = falsch; k.servieren(g, s); assert.deepEqual([k.fragen.p0, g.entsetzt, g.feil.frage], [undefined, false, false]); assert.ok(x.N.tellerSagt.includes(x.sagte()), x.sagte()); assert.equal(griff(g.feil, z.t), 0); x.lauf(1.5); assert.equal(griff(g.feil, z.t), 0, 'solange er hängt, greift er nach nichts');
  const y = kueche(); wirf(y); y.s.hand = { art: 'teller', teile: [], sauce: [], gruen: [], salz: 0 }; y.k.servieren(y.g, y.s); assert.ok(y.g.entsetzt, 'ein leerer Teller bleibt ein leerer Teller');
});
test('Einmal sagt er zu einem «Teurer!» Ja, ohne zu erschrecken. Lässt der Hummer los, erschrickt er dafür', () => {
  const x = kueche(), { k, z, g, s, lauf, N, P } = x; s.hand = teller(g.gericht); k.servieren(g, s); g.feil.nerven = 1; lauf(0.5); const vor = g.feil.preis; wirf(x); assert.ok(haengt(z, g)); assert.match(feilKnopf(z, g.platz).text, /Ja/); const dann = teurer(z, g.feil); feilTun(k, s, g.platz, 'klack'); assert.equal(g.feil.preis, dann); assert.ok(dann > vor); assert.equal(schreck(g.feil, z.t, P), 0); assert.ok(N.jaSagt.includes(x.sagte()), x.sagte());
  feilTun(k, s, g.platz, 'klack'); assert.equal(g.feil.preis, dann, 'nur einmal'); const arm = griff(g.feil, z.t); lauf(1); assert.equal(griff(g.feil, z.t), arm); lauf(4, () => !haengt(z, g)); lauf(0.1); assert.ok(schreck(g.feil, z.t, P) > N.schreck * 0.8, 'jetzt erschrickt er'); assert.ok(N.losSagt.includes(x.sagte()), x.sagte()); lauf(8, () => !g.feil); assert.equal(x.e('verkauft').length, 1, 'und danach greift er zu'); assert.ok(x.e('verkauft')[0].n >= dann);
});
test('Ist er schon am Ende seiner Nerven, haut es ihn um, wenn der Hummer loslässt', () => { const x = kueche(), { k, z, g, s, lauf } = x; s.hand = teller(g.gericht); k.servieren(g, s); g.feil.nerven = 1; wirf(x); g.feil.schreck = 99; g.feil.am = z.t + 9; lauf(4.2); assert.ok(g.feil.faellt || g.feil.liegt); assert.equal(x.e('stille').length, 1); });
test('Deswegen geht niemand, auch der Strenge nicht: Er sagt nur etwas. Ein Kind will es noch einmal, und wer zuschaut, vergisst die Zeit', () => {
  const a = kueche('ausfahrt', { gemuet: 'streng' }), vorher = a.z.sterne; wirf(a); a.lauf(4.2); assert.equal(a.g.zustand, 'wartet'); assert.ok(datenVon('ausfahrt').SAALWURF.getroffen.hummer.includes(a.sagte()), a.sagte()); assert.equal(a.z.sterne, vorher);
  const b = kueche('ausfahrt', { figur: 'kind', gemuet: 'streng' }), sterne = b.z.sterne; wirf(b); b.lauf(4.2); assert.equal(b.g.zustand, 'wartet'); assert.ok(b.N.kindLos.includes(b.sagte()), b.sagte()); assert.equal(b.z.sterne, sterne);
  const c = kueche(), o = { ...JSON.parse(JSON.stringify(c.g)), id: '99', name: 'Zuschauer', x: c.g.x, z: c.g.z + 3, platz: 'pass2', zustand: 'wartet', geduld: 40, geduldMax: 100, weg: [], lauf: [] }; c.z.gaeste['99'] = o; c.z.gef.pass2.gast = '99'; const vor = o.geduld; wirf(c); assert.ok(o.geduld > vor + c.N.schau - 2, `${vor} → ${o.geduld}`);
});
test('Der Hummer geht nie verloren: Verschwindet der Gast oder ist Feierabend, ist er wieder da', () => {
  const a = kueche(); wirf(a); delete a.z.gaeste[a.g.id]; a.lauf(0.2); assert.deepEqual([a.z.hummer.nase, a.z.hummer.los], [null, true]); const b = kueche(); wirf(b); b.k.beenden(false); assert.deepEqual([b.z.hummer.nase, b.z.hummer.getragen], [null, false]);
  for (const ort of ['chilbi', 'mensa', 'ochsen', 'huette', 'cuisine']) { const c = kueche(ort, { figur: 'gibtsnicht' }); wirf(c); assert.equal(c.e('nase').length, 1, ort); c.lauf(4.3); assert.equal(c.z.hummer.nase ?? null, null, ort); assert.ok(c.z.hummer.los, ort + ': er läuft'); }
});
test('Hummer im Schaumbart: Solange er hängt, sieht der Gast den Zettel nicht. Erst danach liest er, was es unterdessen kostet', () => {
  for (const zuerst of ['schaum', 'hummer']) {
    const x = kueche(), { k, z, g, s, lauf } = x; s.hand = teller(g.gericht); k.servieren(g, s); g.feil.nerven = 3; const schaum = () => gastSchaeumen(k, s, g); if (zuerst === 'schaum') { schaum(); lauf(4.6); wirf(x); } else { wirf(x); lauf(0.4); schaum(); }
    assert.ok(haengt(z, g) && g.blind >= g.nase, zuerst); feilTun(k, s, g.platz, 'klack'); feilTun(k, s, g.platz, 'klack'); let gelesen = 0; lauf(25, () => { if (g.feil?.sieht) { gelesen++; assert.ok(!haengt(z, g), zuerst + ': Er liest erst, wenn der Hummer weg ist'); } return !g.feil; }); assert.ok(gelesen > 0, zuerst); assert.equal(g.feil, undefined, zuerst + ': und danach geht es weiter'); assert.ok(!z.hummer.nase);
  }
});
test('Mit dem Hummer in der Hand steht vor jedem Gast mit freier Nase der Knopf, auch durch die Durchreiche, und dann trifft er auch. Wer an einem Kollegen vorbei zum Gast schaut, trifft den Gast', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'huette', 'cuisine']) {
    const x = kueche(ort, { figur: 'gibtsnicht' }), { k, z, g, s, lauf, e } = x, D = PLAN.DURCH, durch = !!(D && g.platz && !g.sitzt), hin = durch ? { [D.a]: g[D.a] + D.d, [D.b]: g[D.b] } : g;
    const st = STATIONEN[g.platz], o = z.sp.p1; o.da = false; Object.assign(s, durch ? { raum: 'k', [D.a]: st[D.a] - D.vor * 0.8, [D.b]: g[D.b] + 0.1 } : { raum: 's', x: g.x + 1.4, z: g.z });
    Object.assign(s, { hand: { art: 'hummer' }, mini: null, liegt: 0, w: Math.atan2(hin.x - s.x, hin.z - s.z) + 0.12 }); Object.assign(z.hummer, { getragen: true, los: false });
    const q = plagbar(z, s, true); assert.deepEqual([q?.art, q?.gast, q?.text], ['nase', g.id, 'den Hummer an die Nase'], ort); assert.equal(plagbar(z, { ...s, w: s.w + 2.6 }, true), null, ort + ': in die andere Richtung steht keiner');
    Object.assign(o, { da: true, raum: s.raum, x: s.x + Math.sin(s.w + 0.9), z: s.z + Math.cos(s.w + 0.9), liegt: 0, mini: null }); assert.equal(plagbar(z, s, true)?.gast, g.id, ort + ': der Kollege steht daneben'); Object.assign(o, { x: s.x + Math.sin(s.w) * 0.8, z: s.z + Math.cos(s.w) * 0.8 }); assert.equal(plagbar(z, s, true)?.wen, 'p1', ort + ': der Kollege steht davor'); Object.assign(o, { raum: 'k', x: 0, z: 0.4 }); if (s.raum === 'k') o.da = false;
    k.befehl('p0', { t: 'wurf', w: s.w, gast: g.id }); lauf(1.5, () => !k.fluege.length); assert.equal(e('nase').length, 1, ort + ': getroffen'); assert.equal(plagbar(z, { ...s, hand: { art: 'hummer' } }, true)?.gast, undefined, ort + ': jedem nur einmal');
  }
});
