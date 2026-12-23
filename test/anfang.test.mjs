// Die ersten Minuten: was jemand braucht, der das Spiel zum ersten Mal sieht. Alles hier stammt von Testspielern, die nichts wussten
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { FEILSCHEN as F, GERICHTE } from '../src/gemeinsam/daten.js';
import { regeln } from '../src/gemeinsam/orte/index.js';
import { STATIONEN, PLAN } from '../src/gemeinsam/grundriss.js';
import { aktionen, bestesZiel, packbar } from '../src/gemeinsam/aktionen.js';
import { hinweis, planen } from '../src/gemeinsam/hinweis.js';
import { wurfziel } from '../src/gemeinsam/wurf.js';
import { griff } from '../src/gemeinsam/feilschen.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
function kueche({ n = 1, stufe = 1, samen = 7, ort = null } = {}) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen(ort ? { ort, abend: 2, stufe: 0 } : { stufe }); k.los();
  return { k, z: k.z, s: k.z.sp.p0, o: k.z.sp.p1, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (x, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && x.z.phase === 'abend' && !bis(); i++) x.k.schritt(DT); };
function gast(x) { const { z } = x; let g; laufe(x, 90, () => (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil))); assert.ok(g, 'niemand wartet'); x.k.plan.gast = 1e9; x.k.plan.car = []; x.k.letzterAb = Infinity; g.figur = 'reisende_ohne_namen'; g.durst = false; delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g; }
const vor = (s, id, d = 0.7) => Object.assign(s, { raum: STATIONEN[id].raum, x: STATIONEN[id].x - d, z: STATIONEN[id].z, w: Math.PI / 2, g: 0 });

// ---------- Werfen ----------
/** p0 steht in der Lagerhalle bei (0, 1.6) und wirft, p1 steht d Meter weiter, der Wurf geht um weg (Bogen) daneben */
function wurf(d, weg, { ding = (x) => teller('portion', 1, x), voll = true, ort = 'ausfahrt', geht = 0, stoppt = true } = {}) {
  const x = kueche({ n: 2, ort }), { k, s, o } = x; k.plan.gast = 1e9; Object.assign(s, { raum: 'k', x: -2.6, z: 0.1, w: Math.PI / 2, hand: ding(x) }); Object.assign(o, { raum: 'k', x: s.x + d, z: s.z, w: -Math.PI / 2, hand: voll ? teller('portion') : null }); const w = Math.PI / 2 + weg; k.befehl('p0', { t: 'wurf', w });
  for (let i = 0; i < 60 && k.fluege.length; i++) { if (geht) o.z += geht * DT; k.schritt(DT); if (stoppt && (x.e('streich').length || x.e('gefangen').length)) break; } return x;
}
test('Wer ungefähr auf einen Kollegen zielt, trifft ihn: nah und weit, auch etwas daneben', () => {
  for (const d of [0.8, 1.6, 2.6, 3.8, 4.6]) for (const weg of [0, 0.12, -0.2, 0.26]) { const x = wurf(d, weg); assert.equal(x.e('streich').filter((m) => m.art === 'klatsch').length, 1, `${d} m, ${weg} daneben`); }
  for (const d of [0.8, 2.6, 4.6]) { const x = wurf(d, 0.2, { voll: false }); assert.equal(x.e('gefangen').length, 1, `gefangen auf ${d} m`); assert.equal(x.o.hand?.art, 'teller'); }
});
test('Wer deutlich danebenzielt, wirft daneben, und wer einen Schritt zur Seite macht, dem fliegt es am Ohr vorbei', () => {
  for (const weg of [0.75, -0.9, 1.6]) { const x = wurf(2.6, weg); assert.equal(x.e('streich').filter((m) => m.art === 'klatsch').length, 0, `${weg} daneben`); }
  const x = wurf(4.6, 0, { geht: 3.5 }); assert.equal(x.e('streich').filter((m) => m.art === 'klatsch').length, 0, 'ausgewichen');
});
test('Essen hilft weniger mit (es soll in die Pfanne neben ihm), und in den Versuchen zielt jeder selbst', () => {
  const x = kueche({ n: 2 }), { k, s, o } = x; Object.assign(s, { raum: 'k', x: -2.6, z: 0.1 }); Object.assign(o, { raum: 'k', x: 0, z: 0.1 }); const w = Math.PI / 2 + 0.22; assert.equal(wurfziel(k, s, w, 'teller'), o); assert.equal(wurfziel(k, s, w, 'stuecke'), null); assert.equal(wurfziel(k, s, Math.PI / 2, 'stuecke'), o); o.liegt = 2; assert.equal(wurfziel(k, s, Math.PI / 2, 'teller'), null, 'auf einen, der liegt, zielt niemand'); o.liegt = 0; o.raum = 's'; assert.equal(wurfziel(k, s, Math.PI / 2, 'teller'), null);
  assert.equal(regeln('ausfahrt').zielhilfe, true); assert.equal(regeln('probe-schwamm')?.zielhilfe ?? false, false);
});
test('Packen und plagen geht auch, wenn zwei sich gegenüberstehen, statt sich auf die Füsse zu treten', () => { const x = kueche({ n: 2 }); Object.assign(x.s, { raum: 'k', x: 0, z: 0.1, w: Math.PI / 2 }); Object.assign(x.o, { raum: 'k', x: 1.3, z: 0.1 }); assert.equal(packbar(x.z, x.s, true)?.wen, 'p1'); Object.assign(x.o, { x: 1.7 }); assert.ok(!packbar(x.z, x.s, true)); });

// ---------- Das erste Feilschen ----------
test('Wer noch nie «Teurer!» gesagt hat, dem bleibt die Hand vor dem Teller stehen, bis er gedrückt hat', () => {
  const x = kueche(), g = gast(x), id = g.platz; vor(x.s, id); x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); x.k.fragen = {}; const f = g.feil; f.frage = false; assert.ok(f.lehre); laufe(x, 8); assert.ok(g.feil, 'er wartet noch'); assert.ok(Math.abs(griff(f, x.z.t) - F.lehre.arm) < 0.02, `Hand bei ${griff(f, x.z.t)}`);
  const preis = f.preis; x.k.befehl('p0', { t: 'tun', z: id, a: 'klack' }); assert.ok(f.preis > preis); assert.ok(!f.lehre && !(f.halt > x.z.t), 'jetzt greift er wie jeder andere'); laufe(x, 9, () => !g.feil); assert.ok(!g.feil); assert.equal(x.z.geld, f.preis);
});
test('Er wartet nicht ewig, und nicht bei jemandem, der es schon kann', () => {
  { const x = kueche(), g = gast(x); vor(x.s, g.platz); x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; const t0 = x.z.t; laufe(x, 40, () => !g.feil); assert.ok(x.z.t - t0 > F.lehre.wartet && x.z.t - t0 < F.lehre.wartet + 8, `${x.z.t - t0} s`); assert.equal(x.z.geld, GERICHTE[g.gericht].preis); }
  { const x = kueche(), g = gast(x); x.k.geuebt.add('p0'); vor(x.s, g.platz); x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); assert.ok(!g.feil.lehre); }
  { const x = kueche({ stufe: 4 }), g = gast(x); vor(x.s, g.platz); x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); assert.ok(!g.feil?.lehre, 'später nicht mehr'); }
});

// ---------- Hummer, Reisecar, Tasten ----------
test('Mit dem vollen Teller vor der Hummerkiste: Der Hummer steigt gleich um, und der Pfeil sagt danach «hinüberreichen»', () => {
  const x = kueche(), g = gast(x), { z, s, k } = x; z.leih = ['kiste']; Object.assign(z.hummer, { heim: true, los: false, kiste: 0, getragen: false }); s.hand = teller(g.gericht); s.hand.fertig = true; vor(s, 'luxus'); const a = aktionen(z, s, 'luxus'); if (!a.some((q) => q.a === 'hummerauf')) assert.fail('kein Knopf: ' + JSON.stringify(a) + JSON.stringify(z.hummer));
  k.befehl('p0', { t: 'tun', z: 'luxus', a: 'hummerauf' }); assert.ok(s.hand.krebs, 'er sitzt darauf'); laufe(x, 1.5); const h = hinweis(z, s); assert.equal(h?.a, 'reichen', JSON.stringify(h)); assert.equal(planen(z).best.find((b) => b.g === g).offen.length, 0, 'es fehlt nichts mehr');
});
test('Der Reisecar hat gehupt: Der Pfeil lässt vorkochen und sagt nicht, das brauche niemand', () => {
  const x = kueche({ stufe: 2 }), { z, k, s } = x; k.plan.gast = 1e9; laufe(x, 200, () => z.car); assert.ok(z.car, 'kein Reisecar'); for (const id in z.gaeste) { z.gef[z.gaeste[id].platz] && (z.gef[z.gaeste[id].platz].gast = null); delete z.gaeste[id]; } const P = planen(z); assert.ok(P.best.length > 0 && P.best.every((b) => b.g.bald)); assert.ok(P.best.length <= PLAN.PASS.length); Object.assign(s, { raum: 'k', x: 0, z: 0.1, hand: null }); const h = hinweis(z, s); assert.ok(h && h.a === 'nehmen', JSON.stringify(h)); k.befehl('p0', { t: 'ort', x: STATIONEN[h.ziel].x, z: STATIONEN[h.ziel].z + 0.7 }); Object.assign(s, { x: STATIONEN[h.ziel].x, z: STATIONEN[h.ziel].z + 0.6 }); k.befehl('p0', { t: 'tun', z: h.ziel, a: h.a }); assert.ok(s.hand, 'geholt'); const h2 = hinweis(z, s); assert.ok(h2 && !/niemand/.test(h2.text), JSON.stringify(h2));
});
test('Vor einem Gast, der feilscht, gehört die Taste ihm: nicht dem Löscher am Boden und nicht der Spüle daneben', () => {
  const x = kueche(), g = gast(x), { z, s, k } = x, id = g.platz, st = STATIONEN[id]; vor(s, id, 0.75); s.hand = teller(g.gericht); k.servieren(g, s); k.fragen = {}; g.feil.frage = false; z.boden.l1 = { id: 'l1', raum: 'k', x: st.x - 0.75, z: st.z + 0.25, ding: { art: 'loescher' } };
  for (const w of [0.85, 1.1, Math.PI / 2, 2.0, 2.5]) for (const n of [0, -0.2]) assert.equal(bestesZiel(z, { ...s, w, n }, true)?.id, id, `Blick ${w}, ${n}`); assert.equal(bestesZiel(z, { ...s, w: 0.3, n: -0.9 }, true)?.aktionen[0].a === undefined, false, 'und wer auf den Boden schaut, kann ihn aufheben');
});
