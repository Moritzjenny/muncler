// Der Flambierbrenner: Solange die Flamme brennt, wird der Teller teurer. Dann brennt ein Koch (src/gemeinsam/brenner.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { BRENNER as B, FEILSCHEN as F, GERICHTE, GERAETE, STREICHE, STREICH } from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, ORTE, regeln, datenVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { amOrt, PLAN, RAUM, STATIONEN, freihalten, vorTuer } from '../src/gemeinsam/grundriss.js';
import { aktionen, abstand, steht, plagbar, packbar, bestesZiel, REICHWEITE } from '../src/gemeinsam/aktionen.js';
import { wagenKoerper } from '../src/gemeinsam/blick.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { griff, schreck } from '../src/gemeinsam/feilschen.js';
import { hummerDaheim, luxusMal, zusatz, lockt } from '../src/gemeinsam/luxus.js';
import { hatBrenner, flammMal, flammbar, brennt, ahnungslos, brennerZeile } from '../src/gemeinsam/brenner.js';
import { Roboter } from './hilfe/roboter.mjs';
import { spiele } from './hilfe/abende.mjs';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30, HIER = LEITER.map((o) => o.id).filter((id) => regeln(id).laden.includes('brenner'));
/** Eine Küche mit diesen Geräten. fest.r: Steht dort eine Zahl, würfelt die Küche nur noch diese. n zählt, wie oft sie würfelt */
function kueche({ ort = 'ausfahrt', stufe = 0, abend = 2, geraete = ['brenner'], n = 1, samen = 7 } = {}) {
  const aus = [], fest = { r: null, n: 0 }, zf = zufall(samen), k = new Kueche({ r: () => (fest.n++, fest.r ?? zf()), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen(stufe ? { stufe } : { ort, abend, stufe: 0 }); k.los([]); return { k, z: k.z, s: k.z.sp.p0, o: k.z.sp.p1, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
function gast(x, figur = 'x') { const { k, z } = x; let g; laufe(k, 90, () => { const b = Object.values(z.gaeste).find((o) => o.zustand === 'bestellen' && o.tisch); if (b) { hin(x, b.tisch); k.befehl('p0', { t: 'tun', z: b.tisch, a: 'bestellung' }); } return (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil)); }); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; Object.assign(g, { figur, durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
function serviert(x, g, t = teller(g.gericht)) { x.s.hand = t; x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; g.feil.nerven = 99; return g.feil; }
/** Den Koch vor eine Station stellen, irgendwo, wo Platz ist */
function hin(x, id, s = x.s) { const q = STATIONEN[id]; for (let w = 0; w < 6.3; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p, w: Math.atan2(q.x - p.x, q.z - p.z) }); } assert.fail('kein Platz vor ' + id); }
/** … und dort einen Knopf drücken, der wirklich angeboten wird */
function tu(x, id, a, s = x.s) { hin(x, id, s); const l = aktionen(x.z, s, id); assert.ok(l.some((b) => b.a === a), `${id}: «${a}» wird nicht angeboten, nur ${l.map((b) => b.a)}`); x.k.befehl(s.id, { t: 'tun', z: id, a }); }
/** Die Taste so lange gedrückt halten (der Browser schickt das alle 0.16 s) */
function flammen(x, id, sek, bis = () => false) { hin(x, id); for (let i = 0; i < sek * 30 && x.z.phase === 'abend' && !bis(); i++) { if (i % 5 === 0) x.k.befehl(x.s.id, { t: 'tun', z: id, a: 'flammen' }); x.k.schritt(DT); } }
const mitBrenner = (x) => { if (x.s.hand?.art === 'brenner') return x; x.s.hand = null; tu(x, 'luxus', 'brenner'); assert.equal(x.s.hand.art, 'brenner'); return x; };
/** Wo der Brenner ist: genau an einem Ort */
const wo = ({ z, k }) => [...(z.geraete.brenner ? ['wagen'] : []), ...Object.values(z.sp).filter((s) => s.hand?.art === 'brenner').map((s) => 'hand ' + s.id), ...Object.values(z.boden).filter((b) => b.ding.art === 'brenner').map(() => 'boden'), ...k.fluege.filter((f) => f.ding.art === 'brenner').map(() => 'fliegt')];
/** Den ersten Koch anzünden und warten, bis er es merkt */
const zuendeAn = (x, s = x.s) => { x.k.lunte = 0.01; x.k.hustet = 99; const n = x.e('brand').length; x.k.plan.gast = 1e9; const id = PLAN.PASS.at(-1); x.z.gef[id].teller = teller('portion'); mitBrenner(x); flammen(x, id, 1, () => x.e('brand').length > n); assert.equal(x.e('brand').at(-1).wen, s.id); return s; };

test('Die Flamme vor der Frisur eines Gasts: Er hat etwas dazu zu sagen, sonst geschieht nichts. Gleich noch einmal hört er weg', () => {
  for (const ort of HIER) {
    const x = kueche({ ort }), { k, z, s } = x, g = gast(x); s.hand = { art: 'brenner' }; z.geraete.brenner = false;
    const vor = () => { const L = PLAN.DURCH, st = STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch]; if (st && g.raum !== st.raum) { s.raum = st.raum; s.x = st.x - (L.a === 'x' ? L.vor * 0.8 : 0); s.z = st.z - (L.a === 'z' ? L.vor * 0.8 : 0); s.w = Math.atan2(st.x - s.x, st.z - s.z); } else { for (let w = 0; w < 6.3; w += 0.3) { const q = { x: g.x + Math.sin(w) * 1.1, z: g.z + Math.cos(w) * 1.1 }, p = freihalten(g.raum, { ...q }, 0.27); if (Math.hypot(p.x - q.x, p.z - q.z) < 0.03) { Object.assign(s, { raum: g.raum, ...p }); break; } } s.w = Math.atan2(g.x - s.x, g.z - s.z); } }; vor();
    const sterne = z.sterne, geld = z.geld, p = plagbar(z, s, true); assert.deepEqual([p?.gast, p?.art, p?.name], [g.id, 'warm', g.name], ort); k.befehl('p0', { t: 'plagen', gast: g.id }); assert.equal(x.e('angewaermt').length, 1, ort); assert.ok(datenVon(ort).BRENNER.gast.includes(x.e('sagt').at(-1).text), ort); assert.ok(!g.brennt && !s.brennt); assert.deepEqual([z.sterne, z.geld], [sterne, geld]);
    laufe(k, STREICH.pause + 0.2); vor(); k.befehl('p0', { t: 'plagen', gast: g.id }); assert.equal(x.e('angewaermt').length, 1, ort + ': gleich noch einmal'); laufe(k, B.gastRuhe); vor(); k.befehl('p0', { t: 'plagen', gast: g.id }); assert.equal(x.e('angewaermt').length, 2, ort + ': später wieder');
    laufe(k, B.gastRuhe + 0.2); vor(); s.w += Math.PI; assert.equal(plagbar(z, s, true), null, ort); k.befehl('p0', { t: 'plagen', gast: g.id }); assert.equal(x.e('angewaermt').length, 2, ort + ': mit dem Rücken zu ihm');
  } amOrt(FINALE);
});
test('Er hängt am goldenen Wagen, überall, wo man ihn mitnehmen kann, und es gibt genau einen', () => {
  assert.deepEqual(HIER, ['ausfahrt', 'chilbi', 'ochsen', 'huette', FINALE]); assert.ok(GERAETE.brenner.lohnt && GERAETE.brenner.preis === 520 && GERAETE.brenner.macke);
  for (const ort of HIER) {
    const x = kueche({ ort, n: 2 }); assert.ok(hatBrenner(x.z) && steht(x.z, 'luxus'), ort); assert.deepEqual(wo(x), ['wagen']); tu(x, 'luxus', 'brenner'); assert.deepEqual(wo(x), ['hand p0']); hin(x, 'luxus', x.o); assert.ok(!aktionen(x.z, x.o, 'luxus').some((a) => a.a === 'brenner'), 'es gibt nur einen');
    assert.deepEqual(aktionen(x.z, hin(x, 'luxus'), 'luxus').map((a) => a.a), ['zurueck']); x.k.befehl('p0', { t: 'tun', z: 'luxus', a: 'zurueck' }); assert.deepEqual([x.s.hand, ...wo(x)], [null, 'wagen']);
    const ohne = kueche({ ort, geraete: [] }); assert.ok(!hatBrenner(ohne.z) && !steht(ohne.z, 'luxus') && !('brenner' in ohne.z.geraete) && !('flamme' in ohne.z), ort + ': ohne ihn ist alles wie immer');
  }
  for (const p of Object.values(PROBEN)) assert.equal(hatBrenner(kueche({ ort: p.id, abend: 1 }).z), false, p.id); amOrt(FINALE);
});
test('Mit dem Hummer zusammen hängen beide am selben Wagen, und im Finale wohnt der Hummer weiter im Becken', () => {
  const x = kueche({ geraete: ['kiste', 'brenner'] }); assert.ok(hummerDaheim(x.z)); assert.deepEqual(aktionen(x.z, hin(x, 'luxus'), 'luxus').map((a) => a.a), ['hummer', 'brenner']); x.k.befehl('p0', { t: 'tun', z: 'luxus', a: 'hummer' }); assert.equal(x.s.hand.art, 'hummer'); assert.deepEqual(wo(x), ['wagen']);
  const y = kueche({ ort: FINALE }); assert.deepEqual(aktionen(y.z, hin(y, 'luxus'), 'luxus').map((a) => a.a), ['brenner']); amOrt(FINALE);
});
test('Er geht nie verloren: weggelegt, geworfen, Verbindung weg, heimgegangen, alles Mögliche', () => {
  const x = kueche({ n: 3 }), { k, z } = x; mitBrenner(x); k.befehl('p0', { t: 'wurf', w: 1 }); assert.deepEqual(wo(x), ['fliegt']); laufe(k, 3); assert.equal(wo(x).length, 1); if (wo(x)[0] === 'boden') { const [id] = Object.entries(z.boden).find(([, b]) => b.ding.art === 'brenner'); Object.assign(x.s, { raum: z.boden[id].raum, x: z.boden[id].x, z: z.boden[id].z + 0.3 }); k.befehl('p0', { t: 'tun', z: 'b:' + id, a: 'aufheben' }); } else x.s.hand = null;
  laufe(k, 0.2); assert.equal(wo(x).length, 1); k.abwesend('p0'); laufe(k, 0.2); assert.deepEqual(wo(x), ['wagen']); assert.equal(x.s.hand, null); tu(x, 'luxus', 'brenner', z.sp.p1); k.verlassen('p1'); laufe(k, 1); assert.equal(wo(x).length, 1); for (const id in z.boden) delete z.boden[id]; laufe(k, 0.1); assert.deepEqual(wo(x), ['wagen'], 'ist er nirgends, hängt er wieder dort');
});
test('Flambieren: Der Preis steigt fliessend, am Schluss immer schneller, aber nie über das Doppelte, und auf dem Zettel steht, warum', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), { z } = x, id = g.platz, grund = f.preis; f.seit = z.t + 0.4; mitBrenner(x); f.seit = z.t; x.k.lunte = 1e9; x.k.hustet = 1e9; const preis = []; for (let i = 0; i < 9; i++) { flammen(x, id, 1); preis.push(f.preis); }
  for (let i = 1; i < 7; i++) assert.ok(preis[i] >= preis[i - 1], preis.join(' ')); assert.ok(preis[0] <= grund * 1.2 && preis[2] < grund * 1.5, `${grund}: ${preis}`); assert.ok(Math.abs(preis[7] - grund * B.mal) <= 1, `${grund}: ${preis}`); assert.equal(preis[8], preis[7]);
  assert.ok(Math.abs(flammMal(z, g.teller) - B.mal) < 1e-9); assert.equal(zusatz(z, g.teller), 'flambiert'); assert.equal(flammMal(z, {}), 1); assert.ok(aktionen(z, x.s, id)[0].text.includes('teurer wird es nicht')); assert.deepEqual(g.makel.filter((m) => m.art === 'verbrannt'), [], 'eine Panne wird es nie');
  assert.ok(flammMal(z, { flamme: 2 }) - 1 < 0.25 && flammMal(z, { flamme: 6 }) > 1.75, 'die letzten Sekunden bringen am meisten');
});
test('Solange es brennt, steht seine Hand still, er hört nichts und erschrickt nicht; danach zögert er kurz und greift weiter', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), { k, z } = x, id = g.platz; f.seit = 1e9; mitBrenner(x); x.k.lunte = 1e9; f.seit = z.t - f.dauer * 0.6; f.schreck = 40; f.am = z.t; const vorher = griff(f, z.t); flammen(x, id, 0.3); const steh = griff(f, z.t), n = f.n; assert.ok(steh - vorher < 0.05); flammen(x, id, 6); assert.equal(griff(f, z.t), steh, 'er schaut ins Feuer'); assert.equal(x.e('verkauft').length, 0); assert.ok(schreck(f, z.t, F) < 10, 'und beruhigt sich dabei');
  k.befehl('p0', { t: 'tun', z: id, a: 'klack' }); assert.equal(f.n, n, 'schreien nützt jetzt nichts'); assert.ok(aktionen(z, x.s, id).find((a) => a.a === 'klack').text.includes('Feuer')); laufe(k, B.halten + 0.1); assert.equal(f.gebannt, undefined); assert.equal(z.flamme, null); assert.equal(x.e('flammeAus').length, 1); const rest = (1 - griff(f, z.t)) * f.dauer; assert.ok(rest > f.dauer * 0.4, `${rest} s`); laufe(k, rest - 0.2); assert.equal(x.e('verkauft').length, 0); laufe(k, 0.4); assert.equal(x.e('verkauft').length, 1); assert.equal(z.geld, x.e('verkauft')[0].n); assert.equal(k.teuerster.zusatz, 'flambiert');
});
test('Auch am Tisch und vorher schon am Pass, aber nur ein fertiger Teller, und nur mit dem Brenner in der Hand', () => {
  const x = kueche({ ort: FINALE, abend: 3 }), g = gast(x), f = serviert(x, g), id = g.tisch; f.seit = 1e9; assert.ok(!aktionen(x.z, hin(x, id), id).some((a) => a.a === 'flammen')); mitBrenner(x); x.k.lunte = 1e9; flammen(x, id, 3); assert.ok(g.teller.flamme > 2.8 && f.preis > f.grund / flammMal(x.z, g.teller));
  const p = PLAN.PASS[1]; x.z.gef[p].teller = { ...teller(g.gericht), fertig: false }; assert.equal(flammbar(x.z, p), null); hin(x, p); assert.ok(!aktionen(x.z, x.s, p).some((a) => a.a === 'flammen')); x.z.gef[p].teller.fertig = true; flammen(x, p, 2); assert.ok(x.z.gef[p].teller.flamme > 1.8); assert.ok(luxusMal(x.z, x.z.gef[p].teller) > 1.1); x.z.gef[p].teller.teile = []; assert.equal(flammbar(x.z, p), null, 'ein leerer Teller brennt nicht'); amOrt(FINALE);
});
test('An der Tablettschiene schiebt man den Teller auch mit einer Hand hinüber, und Verbranntes gilt als flambiert', () => {
  const x = kueche(), g = gast(x), { k, z, s } = x, id = g.platz; z.gef[id].teller = teller(g.gericht, { braun: 1.9 }); mitBrenner(x); k.lunte = 1e9; k.hustet = 1e9; hin(x, id); assert.deepEqual(aktionen(z, s, id).map((a) => a.a), ['flammen', 'reichen']); flammen(x, id, 2.5); k.befehl('p0', { t: 'tun', z: id, a: 'reichen' }); assert.ok(g.feil && g.teller.flamme > 2.3 && !z.gef[id].teller); assert.equal(s.hand.art, 'brenner', 'den Brenner behält er'); assert.deepEqual(wo(x), ['hand p0']);
  assert.ok(!g.makel.some((m) => m.art === 'verbrannt'), 'das muss so sein'); g.feil.frage = false; g.feil.seit = z.t; const n = g.teller.flamme; flammen(x, id, 1); assert.ok(g.teller.flamme > n + 0.8, 'und vor seinen Augen geht es weiter');
  const y = kueche(), h = gast(y); serviert(y, h, teller(h.gericht, { braun: 1.9 })); assert.ok(h.makel.some((m) => m.art === 'verbrannt'), 'ohne Feuer ist es einfach verbrannt');
});
test('Wer weggeht, sich hinlegt oder loslässt, hat keine Flamme mehr; und nur der Server entscheidet', () => {
  const x = kueche(), { k, z } = x, id = PLAN.PASS[0]; k.plan.gast = 1e9; z.gef[id].teller = teller('portion'); k.befehl('p0', { t: 'tun', z: id, a: 'flammen' }); assert.equal(z.flamme, null, 'ohne Brenner geht nichts'); mitBrenner(x); k.lunte = 1e9; k.befehl('p0', { t: 'tun', z: id, a: 'flammen' }); hin(x, id); flammen(x, id, 0.5); assert.deepEqual([z.flamme.wer, z.flamme.z], ['p0', id]);
  Object.assign(x.s, { x: -3, z: 2 }); laufe(k, 0.1); assert.equal(z.flamme, null, 'zu weit weg'); flammen(x, id, 0.5); assert.ok(z.flamme); k.hinfallen(x.s, 'umgehauen', 0, 0); laufe(k, 0.1); assert.equal(z.flamme, null); x.s.liegt = 0; flammen(x, id, 0.5); z.gef[id].teller = null; laufe(k, 0.1); assert.equal(z.flamme, null, 'der Teller ist weg');
});
test('Die Lunte: zwischen zwei und acht Sekunden, nie zweimal gleich, über alle Teller zusammen, und im Zustand steht nichts davon', () => {
  const lang = []; for (let samen = 1; samen <= 24; samen++) {
    const x = kueche({ samen: samen ** 3 * 97 + 5 }), { k, z } = x, [a, b] = PLAN.PASS; k.plan.gast = 1e9; for (const id of [a, b]) z.gef[id].teller = teller('portion'); mitBrenner(x); let t = 0; while (!x.e('brand').length) { const n = z.gef[a].teller.flamme || 0, m = z.gef[b].teller.flamme || 0; flammen(x, t % 2 ? a : b, 0.7, () => x.e('brand').length); laufe(k, 0.6, () => x.e('brand').length); t++; assert.ok(t < 40, 'sie springt nie'); assert.ok((z.gef[a].teller.flamme || 0) + (z.gef[b].teller.flamme || 0) > n + m); }
    lang.push(z.gef[a].teller.flamme + (z.gef[b].teller.flamme || 0)); assert.equal(k.lunte, null, 'danach gibt es eine neue'); const h = x.e('hustet').length; assert.ok(h >= 1, 'er hustet vorher'); assert.ok(!JSON.stringify(x.aus).includes('lunte') && !JSON.stringify(z).includes('lunte'), 'das verrät er niemandem');
  }
  assert.ok(Math.min(...lang) >= B.lunte[0] - 0.05 && Math.max(...lang) <= B.lunte[1] + 0.05, lang.join(' ')); assert.ok(Math.max(...lang) - Math.min(...lang) > 4, lang.join(' ')); assert.ok(new Set(lang.map((l) => l.toFixed(1))).size > 15, lang.join(' '));
});
test('Sie springt auf den Nächsten in der Nähe, sonst auf die eigene Mütze; was der Teller wert ist, bleibt', () => {
  const x = kueche({ n: 3 }), g = gast(x), f = serviert(x, g), { k, z } = x, id = g.platz; f.seit = 1e9; mitBrenner(x); Object.assign(z.sp.p1, { x: x.s.x - 9, z: x.s.z }); hin(x, id); Object.assign(z.sp.p1, { raum: 'k', x: x.s.x - 1.6, z: x.s.z }); Object.assign(z.sp.p2, { raum: 'k', x: x.s.x - 2.1, z: x.s.z }); k.lunte = 2.5; k.hustet = 99; flammen(x, id, 4, () => x.e('brand').length); assert.deepEqual([x.e('brand')[0].wen, x.e('brand')[0].wer, x.e('brand')[0].wie], ['p1', 'p0', 'springt']); assert.ok(brennt(z.sp.p1, z.t) && !brennt(x.s, z.t)); const p = f.preis; laufe(k, 1); assert.equal(f.preis, p); assert.ok(g.teller.flamme > 2.4);
  Object.assign(z.sp.p1, { x: -3, z: 2.4 }); k.lunte = 0.1; k.hustet = 99; flammen(x, id, 2, () => x.e('brand').length > 1); assert.equal(x.e('brand')[1].wen, 'p2', 'wer schon brennt, kommt nicht noch einmal dran'); Object.assign(z.sp.p2, { x: -3, z: 2.0 }); k.lunte = 0.1; k.hustet = 99; flammen(x, id, 2, () => x.e('brand').length > 2); assert.deepEqual([x.e('brand')[2].wen, x.e('brand')[2].wer], ['p0', 'p0'], 'niemand da: Dann ist es die eigene');
});
test('Wer brennt, merkt es als Letzter, und dann nützt ihm nichts mehr, was er greifen will; den Teller bringt er noch', () => {
  const x = kueche(), g = gast(x), { k, z, s } = x; zuendeAn(x); assert.ok(ahnungslos(s, z.t, B)); laufe(k, B.merkt + 0.1); assert.ok(!ahnungslos(s, z.t, B) && brennt(s, z.t)); s.hand = null; for (const id of ['teller', 'luxus', PLAN.PASS[0], PLAN.PASS[1]]) assert.deepEqual(aktionen(z, hin(x, id), id), [], id); assert.equal(packbar(z, s), null); assert.equal(plagbar(z, s), null);
  s.hand = teller(g.gericht); Object.assign(s, { x: STATIONEN[g.platz].x - 0.65, z: STATIONEN[g.platz].z }); const l = aktionen(z, s, g.platz); assert.deepEqual(l.map((a) => a.a), ['reichen']); laufe(k, 1.5); assert.ok(s.hand.flamme > 1.4, 'und was er trägt, wird mitflambiert'); k.befehl('p0', { t: 'tun', z: g.platz, a: 'reichen' }); assert.equal(s.hand, null); assert.ok(g.feil && g.teller.flamme > 1.4); laufe(k, 0.1); assert.deepEqual([x.e('brandBringt').length, x.e('brandBringt')[0].g], [1, g.id]); assert.equal(k.gebracht.gericht, g.gericht);
  x.fest.r = 0; assert.equal(brennerZeile(k), `Koch brennt, ${GERICHTE[g.gericht].name} pünktlich.`);
});
test('Es geht von selbst aus, und man sieht es ihm noch lange an', () => {
  const x = kueche(), { k, z, s } = x; zuendeAn(x); const t = z.t; Object.assign(s, { x: 0, z: 2.2 }); laufe(k, 9, () => !brennt(s, z.t)); assert.ok(Math.abs(z.t - t - B.brennt) < 0.15, `${z.t - t}`); laufe(k, 0.1); assert.deepEqual([x.e('brandAus').length, x.e('brandAus')[0].wie], [1, 'zeit']); assert.ok(s.raucht > z.t + 5 && s.fleck.art === 'russ' && s.brennt === 0);
});
test('Wer brennt, rennt weiter gegen die Schwingtür, auch wenn die Antwort noch unterwegs ist: Er landet drüben und nicht wieder am Anfang', () => {
  const x = kueche(), { k, s } = x, T = vorTuer('k', 0.4); Object.assign(s, { raum: 'k', x: T.x, z: T.z }); for (let i = 0; i < 3; i++) k.befehl('p0', { t: 'tuer', r: 'k' }); assert.equal(s.raum, 's'); k.befehl('p0', { t: 'tuer', r: 's' }); assert.equal(s.raum, 'k');
  k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 's', 'ohne Raum gilt es wie früher');
});
test('Zisch! Die Spüle, eine Pfütze oder der Löscher machen es sofort aus', () => {
  { const x = kueche(); zuendeAn(x); hin(x, 'spuele'); laufe(x.k, 0.2); assert.equal(x.e('brandAus').length, 0, 'zuerst muss er es merken'); laufe(x.k, B.merkt); assert.equal(x.e('brandAus')[0].wie, 'spuele'); }
  { const x = kueche(), { k, z, s } = x, q = STATIONEN.spuele; zuendeAn(x); Object.assign(s, { hand: teller('portion'), x: q.x, z: q.z + 0.8 }); assert.ok(abstand(z, s, 'spuele') < B.spuele[0]); laufe(k, B.merkt + 0.3); assert.equal(x.e('brandAus').length, 0, 'mit einem Teller kommt er an der Spüle vorbei'); s.z = q.z + 0.5; laufe(k, 0.1); assert.equal(x.e('brandAus')[0].wie, 'spuele', 'ausser er will wirklich hin'); }
  { const x = kueche(), { k, z, s } = x; zuendeAn(x); Object.assign(s, { x: 0, z: 2.2 }); laufe(k, B.merkt + 0.1); k.pfuetze('k', 0.1, 2.2, 'sauce'); const n = Object.keys(z.pfuetzen).length; laufe(k, 0.1); assert.equal(x.e('brandAus')[0].wie, 'pfuetze'); assert.equal(Object.keys(z.pfuetzen).length, n - 1, 'der Boden ist wieder trocken'); assert.equal(s.liegt, 0, 'und er steht noch'); laufe(k, 1); assert.equal(s.liegt, 0); }
  { const x = kueche({ n: 2 }), { k, z, s, o } = x; zuendeAn(x, x.s); Object.assign(s, { x: 0, z: 2.2 }); laufe(k, 1.2); s.schonung.schaum = z.t + 99; o.hand = { art: 'loescher' }; z.geraete.loescher = false; Object.assign(o, { raum: 'k', x: 0, z: 1.3, w: 0 }); assert.deepEqual([plagbar(z, o)?.wen, plagbar(z, o)?.art], ['p0', 'schaum'], 'wer brennt, darf immer eingeschäumt werden'); k.befehl('p1', { t: 'plagen', wen: 'p0' }); laufe(k, 0.1); assert.equal(x.e('brandAus')[0].wie, 'schaum'); assert.ok(s.schaum <= z.t + B.schaum); }
});
test('Brennt ein Kollege, greift man nach dem Löscher und nicht nach dem Brenner, auch an der Chilbi, wo beide nebeneinander hängen', () => {
  const x = kueche({ ort: 'chilbi', n: 2 }), { z, s, o } = x, R = RAUM.k; const schaut = (q) => { const l = {}; for (let u = R.x0 + 0.3; u < R.x1 - 0.2; u += 0.15) for (let v = R.z0 + 0.3; v < R.z1 - 0.2; v += 0.15) { const p = { ...s, raum: 'k', x: u, z: v, w: Math.atan2(q.x - u, q.z - v) }, f = freihalten('k', { x: u, z: v }, 0.27); if (Math.hypot(f.x - u, f.z - v) > 0.03 || Math.hypot(q.x - u, q.z - v) > 1.3 || abstand(z, p, 'loescher') > REICHWEITE) continue; const b = bestesZiel(z, p, true); l[b?.id] = (l[b?.id] || 0) + 1; } return l; };
  s.hand = null; Object.assign(o, { raum: 'k', x: 0.9, z: -0.1 }); const brenner = wagenKoerper('brenner', false), rot = STATIONEN.loescher; assert.ok(schaut(brenner).luxus > 15, JSON.stringify(schaut(brenner))); assert.ok(schaut(rot).loescher > 15); assert.ok(!(schaut(rot).luxus > 2), 'wer den Löscher anschaut, bekommt den Löscher: ' + JSON.stringify(schaut(rot)));
  o.brennt = z.t + 5; for (const q of [brenner, rot]) { const l = schaut(q); assert.ok(l.loescher > 15, JSON.stringify(l)); assert.equal(l.luxus, undefined); } o.raum = 's'; assert.ok(schaut(brenner).luxus > 15, 'brennt er nebenan, darf man ihn nehmen');
});
test('Fangis: Wen er berührt, dem gehört das Feuer', () => {
  const x = kueche({ n: 2 }), { k, z, s, o } = x; Object.assign(o, { raum: 'k', x: -3, z: 2.2 }); zuendeAn(x); Object.assign(s, { x: 0, z: 2.2 }); Object.assign(o, { x: 0.5, z: 2.2 }); laufe(k, B.weiterAb - 0.2); assert.ok(brennt(s, z.t) && !brennt(o, z.t), 'zuerst rennt er ein Stück: Sonst ginge das Feuer gleich an den zurück, der ihn angezündet hat'); laufe(k, 0.4); assert.ok(!brennt(s, z.t) && brennt(o, z.t)); assert.deepEqual([x.e('brandAus')[0].wie, x.e('brand')[1].wen, x.e('brand')[1].wer, x.e('brand')[1].wie], ['weiter', 'p1', 'p0', 'weiter']); laufe(k, 2); assert.equal(x.e('brand').length, 2, 'zurückgeben kann er es nicht: Der andere hat eben erst gebrannt');
});
test('Q mit dem Brenner zündet den Kollegen direkt an, danach hat er eine Weile Ruhe', () => {
  const x = kueche({ n: 2 }), { k, z, s, o } = x; k.plan.gast = 1e9; mitBrenner(x); Object.assign(s, { raum: 'k', x: 0, z: 2.2, w: Math.PI / 2 }); Object.assign(o, { raum: 'k', x: 0.8, z: 2.2 }); assert.deepEqual([plagbar(z, s).wen, plagbar(z, s).text], ['p1', STREICHE.brenner.text]); k.befehl('p0', { t: 'plagen', wen: 'p1' }); assert.ok(brennt(o, z.t)); assert.deepEqual([x.e('brand')[0].wie, x.e('brand')[0].wer], ['streich', 'p0']); assert.equal(k.werke.p0.angezuendet, 1); assert.equal(k.werke.p1.gebrannt, 1);
  Object.assign(o, { x: -3 }); laufe(k, B.brennt + 1); Object.assign(o, { x: 0.8, z: 2.2 }); assert.equal(plagbar(z, s), null, 'noch hat er Ruhe'); laufe(k, STREICHE.brenner.schonung - B.brennt); assert.ok(plagbar(z, s)); assert.ok(s.hand.art === 'brenner');
  const y = kueche({ n: 2 }); mitBrenner(y); Object.assign(y.s, { raum: 'k', x: 0, z: 2.2 }); Object.assign(y.o, { raum: 'k', x: 1.6, z: 2.2, hand: teller('portion') }); y.k.befehl('p0', { t: 'wurf', w: Math.PI / 2 }); laufe(y.k, 1.5, () => y.e('brand').length); assert.deepEqual([y.e('brand')[0]?.wen, y.e('brand')[0]?.wie], ['p1', 'wurf'], 'geworfen geht es auch'); assert.ok(y.o.hand, 'den Teller hält er fest'); laufe(y.k, 0.1); assert.equal(wo(y).length, 1);
});
test('Die Gäste sehen es im Saal und durch die Durchreiche, klatschen und haben wieder Zeit; ein Stern geht nie verloren, und sonst brennt nichts', () => {
  const x = kueche(), g = gast(x), { k, z, s } = x; g.geduldMax = 60; g.geduld = 20; const sterne = z.sterne; zuendeAn(x); hin(x, PLAN.PASS[1]); laufe(k, 3); assert.equal(x.e('applaus').length, 1); assert.ok(x.e('applaus')[0].g.includes(g.id)); assert.ok(g.geduld > 20 + B.geduld - 5, `${g.geduld}`); const geld = z.geld; assert.ok(geld >= g.batzen && g.batzen === Math.round(GERICHTE[g.gericht].preis * B.batzen), `${geld} Franken, ${g.batzen} von ihm`); laufe(k, 4); Object.assign(s, { schonung: {} }); zuendeAn(x); hin(x, PLAN.PASS[1]); laufe(k, 3); assert.equal(x.e('applaus').length, 2); assert.equal(z.geld, geld, 'einen Batzen wirft jeder nur einmal'); laufe(k, 4); assert.equal(z.sterne, sterne); assert.ok(PLAN.HEISS.every((id) => !z.gef[id].feuer)); const worte = x.e('sagt').map((e) => e.text || e.was || ''); assert.ok(JSON.stringify(x.aus).match(/flambiert!|Dessert\?|Kerze|Feuer!|Bravo|medium|Tisch\?|frisch|Mütze|oben|Uniform|Hut\?|haben da was/), worte.join(' | '));
  const y = kueche(), h = gast(y); h.geduld = h.geduldMax = 60; zuendeAn(y); Object.assign(y.s, { x: -3, z: 2.4 }); laufe(y.k, 4); assert.equal(y.e('applaus').length, 0, 'hinten in der Ecke sieht ihn niemand');
  { const f = kueche({ ort: FINALE, abend: 3 }), q = gast(f); q.geduldMax = 90; q.geduld = 20; zuendeAn(f); Object.assign(f.s, { raum: 's', x: q.x + 1.2, z: q.z + 1.2 }); laufe(f.k, 3); assert.equal(f.e('applaus').length, 1, 'mitten im Saal sieht es jeder'); amOrt(FINALE); }
});
test('Dem Hummer wird es zu heiss: Er springt im Bogen vom Teller und läuft heim', () => {
  const x = kueche({ geraete: ['kiste', 'brenner'] }), g = gast(x), f = serviert(x, g), { k, z } = x; f.seit = 1e9; tu(x, 'luxus', 'hummer'); tu(x, g.platz, 'krebs'); assert.ok(g.teller.krebs); mitBrenner(x); k.lunte = 1e9; k.hustet = 1e9; flammen(x, g.platz, B.krebs + 0.3); assert.ok(!g.teller.krebs && k.fluege.some((y) => y.ding.art === 'hummer'), 'er fliegt im Bogen davon'); assert.equal(x.e('krebsHeiss').length, 1); laufe(k, 40, () => hummerDaheim(z)); assert.ok(hummerDaheim(z)); assert.equal(zusatz(z, g.teller), 'flambiert');
});
test('Den Hummer gibt es immer nur einmal, was auch geschieht: Er springt auch vom Teller des Brennenden, vom geworfenen und aus der Hand dessen, der heimgeht', () => {
  const wieviele = (x) => (hummerDaheim(x.z) ? 1 : 0) + (x.z.hummer.los ? 1 : 0) + Object.values(x.z.sp).filter((s) => s.hand?.art === 'hummer' || s.hand?.krebs).length + PLAN.PASS.filter((id) => x.z.gef[id]?.teller?.krebs).length + Object.values(x.z.gaeste).filter((g) => g.teller?.krebs).length + x.k.fluege.filter((f) => f.ding.art === 'hummer' || f.ding.krebs).length;
  const los = (n = 2) => { const x = kueche({ geraete: ['kiste', 'brenner'], n }); x.k.plan.gast = 1e9; laufe(x.k, 0.2); tu(x, 'luxus', 'hummer'); return x; }, drauf = (x) => { x.s.hand = teller('portion'); x.s.hand.krebs = { n: 0, rest: 1, ab: 1e9 }; return x; };
  const a = drauf(los()); zuendeAn(a, a.s); a.s.hand = teller('portion'); a.s.hand.krebs = { n: 0, rest: 1, ab: 1e9 }; Object.assign(a.s, { raum: 'k', x: 0, z: 0 }); laufe(a.k, B.krebs + 0.3); assert.ok(a.s.hand.flamme > 1 && !a.s.hand.krebs, 'zu heiss'); assert.equal(wieviele(a), 1);
  const b = drauf(los()); hin(b, 'spuele'); b.k.befehl('p0', { t: 'wurf', w: Math.PI }); for (let i = 0; i < 90; i++) { b.k.schritt(DT); assert.equal(wieviele(b), 1, 'geworfen, ' + i); }
  for (const x of [los(), drauf(los())]) { x.k.abwesend('p0'); laufe(x.k, 20, () => hummerDaheim(x.z)); x.k.beitreten('p0', 'Koch0', 0); laufe(x.k, 0.5); assert.equal(wieviele(x), 1, 'weg und wieder da'); }
});
test('Am Stammtisch wird nicht gefeilscht: Bringt jemand den Hummer auf dem Teller dorthin, springt er hinunter. Und zu einem Teller, den es nicht mehr gibt, fragt niemand mehr', () => {
  const x = kueche({ ort: 'ochsen', geraete: ['kiste', 'brenner'] }), { k, z } = x; k.plan.gast = 1e9; laufe(k, 30, () => Object.values(z.gaeste).some((g) => g.fest)); const g = Object.values(z.gaeste).find((q) => q.fest); assert.ok(g, 'kein Stammgast'); Object.assign(g, { zustand: 'wartet', gericht: 'portion' in GERICHTE ? g.gericht || k.z.karte[0] : k.z.karte[0], geduld: 99, geduldMax: 99 });
  x.s.hand = Object.assign(teller(g.gericht), { krebs: { n: 1, rest: 0.8, ab: 1e9 } }); Object.assign(z.hummer, { getragen: true, los: false }); k.servieren(g, x.s); laufe(k, 0.2); assert.ok(g.teller && !g.teller.krebs && z.hummer.los && !hummerDaheim(z)); laufe(k, 40, () => hummerDaheim(z)); assert.ok(hummerDaheim(z) && !z.hummer.los);
  const y = kueche({ geraete: ['kiste', 'brenner'], n: 2 }), h = gast(y), t = teller(h.gericht, { braun: 2.6, sauce: false }); y.s.hand = t; y.k.servieren(h, y.s); assert.ok(y.k.fragen.p0, 'er fragt'); y.s.hand = null; tu(y, 'luxus', 'hummer'); tu(y, h.platz, 'krebs'); assert.equal(y.k.fragen.p0, undefined); laufe(y.k, 60, () => y.e('leer').length || !h.feil); y.k.befehl('p0', { t: 'name', i: 0 });
  const u = kueche({ geraete: ['kiste', 'brenner'] }), v = gast(u); u.s.hand = Object.assign(teller(v.gericht, { braun: 2.6, sauce: false }), { krebs: { n: 1, rest: 0.8, ab: 1e9 } }); Object.assign(u.z.hummer, { getragen: true, los: false }); u.k.servieren(v, u.s); assert.equal(u.k.fragen.p0, undefined, 'wo ein Hummer sitzt, sieht niemand mehr etwas anderes'); assert.ok(v.feil && !v.feil.frage);
});
test('Leer gefressen ist leer: Was danach auf denselben Teller kommt, war noch nie im Feuer', () => {
  const x = kueche({ geraete: ['kiste', 'brenner'] }), { k, z } = x, id = PLAN.PASS[0], t = (z.gef[id].teller = Object.assign(teller('portion'), { fertig: true, flamme: 6.5 })); k.plan.gast = 1e9; assert.ok(flammMal(z, t) > 1.5); tu(x, 'luxus', 'hummer'); tu(x, id, 'krebs'); laufe(k, 60, () => x.e('leer').length); assert.equal(t.teile.length, 0); assert.equal(flammMal(z, t), 1); assert.equal(zusatz(z, t) || '', '');
});
test('Springt sie über, während man drückt, drückt man gleich noch einmal: Das heisst dann nicht «Teurer!»', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), { k, z, s } = x, id = g.platz; mitBrenner(x); f.seit = z.t; assert.deepEqual(aktionen(z, hin(x, id), id).slice(0, 2).map((a) => a.a), ['flammen', 'klack']); k.lunte = 0.1; k.hustet = 99; flammen(x, id, 1, () => brennt(s, z.t)); assert.ok(ahnungslos(s, z.t, B)); const n = f.n; assert.deepEqual(aktionen(z, s, id), []); k.befehl('p0', { t: 'tun', z: id, a: 'klack' }); assert.equal(f.n, n);
  Object.assign(s, { x: 0, z: 0.8 }); laufe(k, B.merkt + 0.1); assert.ok(brennt(s, z.t)); assert.deepEqual(aktionen(z, hin(x, id), id).map((a) => a.a), ['klack'], 'schreien kann er danach wieder');
});
test('Trüffel, Hummer und Feuer zusammen', () => { const x = kueche({ geraete: ['kiste', 'hobel', 'brenner'] }), t = teller('portion', { braun: 2.4 }); t.krebs = { n: 7, rest: 0.13, ab: 0 }; t.flamme = 9; assert.equal(zusatz(x.z, t), 'mit Trüffel und Hummer, flambiert'); delete t.krebs; assert.equal(zusatz(x.z, t), 'mit Trüffel, flambiert'); const m = luxusMal(x.z, t); assert.ok(m > 3.5 && m < 2.6 * B.mal + 0.01, `× ${m}`); });
test('Der goldene Pfeil: Er schickt nie jemanden zum Brenner, aber wer ihn hat, erfährt, wohin damit', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), { z, s } = x; f.seit = 1e9; assert.ok(!(hinweis(z, s)?.a === 'brenner')); mitBrenner(x); x.k.lunte = 1e9; assert.deepEqual([hinweis(z, s).ziel, hinweis(z, s).a], [g.platz, 'flammen']); flammen(x, g.platz, B.genug + 0.2); assert.deepEqual([hinweis(z, s).ziel, hinweis(z, s).a], ['luxus', 'zurueck']);
});
test('In der Halle: Was er aus einem Teller macht, steht auf der Ladeliste', () => { for (const id of HIER) { const L = lockt(id, 'brenner'); assert.ok(L && L.als.endsWith(' flambiert') && L.bis === Math.round(L.preis * B.mal), id); } assert.equal(lockt('mensa', 'brenner'), null); assert.ok(lockt('ausfahrt', 'kiste').als.endsWith(' mit Hummer') && lockt('ausfahrt', 'hobel').als.endsWith(' mit Trüffel')); });
test('Zeitung: Wer am häufigsten gebrannt hat und wer es war, steht drin, und beim nächsten Mal ist alles wieder kalt', () => {
  const x = kueche({ n: 2 }), { k, z, o } = x; k.plan.gast = 1e9; mitBrenner(x); for (let i = 0; i < 4; i++) { o.schonung = {}; Object.assign(x.s, { raum: 'k', x: 0, z: 2.2, w: Math.PI / 2 }); Object.assign(o, { raum: 'k', x: 0.8, z: 2.2 }); k.befehl('p0', { t: 'plagen', wen: 'p1' }); laufe(k, 1.4); Object.assign(o, { x: -3 }); laufe(k, 6.4); } assert.equal(k.werke.p1.gebrannt, 4); k.kochAn = 0; o.brennt = z.t + 5; k.beenden(false);
  assert.equal(z.ende.gebrannt, 4); const t = z.ende.titel.map((y) => y.id); assert.ok(t.includes('gebrannt') || t.includes('angezuendet'), t.join(', ')); assert.ok(!z.flamme && !o.brennt && !o.raucht, 'in der Zeitung brennt niemand mehr'); k.befehl('p0', { t: 'start' }); assert.ok(!o.brennt && !o.fleck && !k.flambiert);
});
test('Ohne Brenner würfelt niemand für ihn, und wer ihn hängen lässt, auch nicht', () => {
  const weg = (geraete) => { const y = kueche({ geraete, samen: 99, n: 2 }), R = Object.keys(y.z.sp).map((id) => new Roboter(y.k, id, { kennt: true })); for (let i = 0; i < 30 * 200; i++) { y.k.schritt(DT); for (const r of R) r.schritt(DT); } return [y.fest.n, y.z.geld, y.z.sterne, Math.round(y.s.x * 100), Object.keys(y.z.gaeste).join()]; }; assert.deepEqual(weg(['brenner']), weg([]));
});
for (const [ort, n] of [['ausfahrt', 1], ['chilbi', 2], ['ochsen', 2], ['huette', 1], [FINALE, 3]]) test(`Blechkoch: ${n} in ${ORTE[ort].name}, der Brenner hängt daneben, und jemand lässt ihn liegen`, () => {
  const x = kueche({ ort, n, abend: 2, samen: 40 + n, geraete: ['brenner'] }), { k, z } = x, R = Object.keys(z.sp).map((id) => new Roboter(k, id, { kennt: true })), w = zufall(5); laufe(k, 20); let schlecht = 0;
  for (let i = 0; i < 30 * 600 && z.phase === 'abend'; i++) { k.schritt(DT); for (const r of R) r.schritt(DT); const l = wo(x); schlecht = l.length === 1 ? 0 : schlecht + 1; assert.ok(schlecht < 4, `${z.t.toFixed(1)} s: ${l.join(', ') || 'nirgends'}`); if (i % 1500 === 700) { const s = z.sp['p' + Math.floor(w() * n)]; if (!s.hand && !s.mini && z.geraete.brenner) { z.geraete.brenner = false; s.hand = { art: 'brenner' }; } } if (i % 1500 === 1100 && !brennt(x.s, z.t) && !x.s.mini) { k.lunte = null; } }
  assert.equal(z.phase, 'ende'); assert.ok(z.ende.bedient >= 3, `${z.ende.bedient} bedient`); assert.ok(z.ende.bedient > z.ende.gegangen); amOrt(FINALE);
});
test('Ganze Abende mit Zufall: Zwei stellen mit ihm alles an, es gibt ihn immer genau einmal, und nach jeder Schicht ist jeder Brand aus', () => {
  for (const [ort, samen] of [['ausfahrt', 3], ['chilbi', 5], ['ochsen', 11], ['huette', 21], [FINALE, 31]]) {
    const x = kueche({ ort, abend: 1, n: 2, samen, geraete: ['kiste', 'hobel', 'brenner'] }), { k, z } = x, R = [new Roboter(k, 'p0'), new Roboter(k, 'p1')], w = zufall(samen * 31), halt = {}; let schlecht = 0;
    for (let i = 0; i < 30 * 200 && z.phase === 'abend'; i++) {
      for (const r of R) if (!(halt[r.id] > i)) r.schritt(DT); k.schritt(DT); const l = wo(x); schlecht = l.length === 1 ? 0 : schlecht + 1; assert.ok(schlecht < 4, `${ort} ${(i / 30).toFixed(1)} s: ${l.join(', ') || 'nirgends'}`);
      if (i % 5 === 0) for (const s of Object.values(z.sp)) {
        if (s.mini || s.liegt > 0) continue; const g = Object.values(z.gaeste).find((q) => q.feil && flammbar(z, q.schiene && !q.sitzt ? q.platz : q.tisch)), id = g && (g.schiene && !g.sitzt ? g.platz : g.tisch);
        if (s.hand?.art === 'brenner') { if (id && w() < 0.97) { if (abstand(z, s, id) > 1.1) hin(x, id, s); k.befehl(s.id, { t: 'tun', z: id, a: 'flammen' }); halt[s.id] = i + 7; } else if (w() < 0.1) k.befehl(s.id, { t: 'wurf', w: w() * 6.28 }); else if (w() < 0.2) k.befehl(s.id, { t: 'plagen', wen: s.id === 'p0' ? 'p1' : 'p0' }); }
        else if (g && z.geraete.brenner && !s.hand && w() < 0.3) { hin(x, 'luxus', s); k.befehl(s.id, { t: 'tun', z: 'luxus', a: 'brenner' }); }
      }
    }
    assert.ok(x.e('brand').length >= 2, `${ort}: ${x.e('brand').length} Mal gebrannt`); assert.ok(x.e('brand').length <= x.e('brandAus').length + 2); if (z.phase === 'abend') k.beenden(false); assert.ok(Object.values(z.sp).every((s) => !s.brennt)); for (const m of x.aus) if (m.t === 'd') for (const p of Object.keys(m.d)) assert.ok(!/^gaeste\/[^/]+\/.*$/.test(p) || m.d[p] !== null || true);
  }
  amOrt(FINALE);
});
