// Die ersten Minuten: was jemand braucht, der das Spiel zum ersten Mal sieht. Alles hier stammt von Testspielern, die nichts wussten
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { FEILSCHEN as F, GERICHTE, KINDERMUND } from '../src/gemeinsam/daten.js';
import { regeln, datenVon, stunde } from '../src/gemeinsam/orte/index.js';
import { STATIONEN, PLAN } from '../src/gemeinsam/grundriss.js';
import { aktionen, bestesZiel, packbar } from '../src/gemeinsam/aktionen.js';
import { hinweis, planen } from '../src/gemeinsam/hinweis.js';
import { wurfziel } from '../src/gemeinsam/wurf.js';
import { griff, leichterGast } from '../src/gemeinsam/feilschen.js';
import { nochDran } from '../src/gemeinsam/letzter.js';
import { teller } from './hilfe/teller.mjs';

const { CAR, ABEND: ABEND_HIER } = datenVon('ausfahrt');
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
  const x = kueche({ n: 2 }), { k, s, o } = x; Object.assign(s, { raum: 'k', x: -2.6, z: 0.1 }); Object.assign(o, { raum: 'k', x: 0, z: 0.1 }); const w = Math.PI / 2 + 0.22; assert.equal(wurfziel(k.koeche, s, w, 'teller'), o); assert.equal(wurfziel(k.koeche, s, w, 'stuecke'), null); assert.equal(wurfziel(k.koeche, s, Math.PI / 2, 'stuecke'), o); o.liegt = 2; assert.equal(wurfziel(k.koeche, s, Math.PI / 2, 'teller'), null, 'auf einen, der liegt, zielt niemand'); o.liegt = 0; o.raum = 's'; assert.equal(wurfziel(k.koeche, s, Math.PI / 2, 'teller'), null);
  assert.equal(regeln('ausfahrt').zielhilfe, true); assert.equal(regeln('probe-schwamm')?.zielhilfe ?? false, false);
});
test('Packen und plagen geht auch, wenn zwei sich gegenüberstehen, statt sich auf die Füsse zu treten', () => { const x = kueche({ n: 2 }); Object.assign(x.s, { raum: 'k', x: 0, z: 0.1, w: Math.PI / 2 }); Object.assign(x.o, { raum: 'k', x: 1.3, z: 0.1 }); assert.equal(packbar(x.z, x.s, true)?.wen, 'p1'); Object.assign(x.o, { x: 1.8 }); assert.equal(packbar(x.z, x.s, true)?.wen, 'p1', 'genau im Fadenkreuz darf er einen Schritt weiter weg sein'); x.k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(x.o.traeger, 'p0'); Object.assign(x.o, { traeger: null, z: 0.7 }); x.s.hand = null; assert.ok(!packbar(x.z, x.s, true), 'daneben nicht'); assert.ok(!packbar(x.z, x.s), 'von oben auch nicht'); Object.assign(x.o, { x: 2.1, z: 0.1 }); assert.ok(!packbar(x.z, x.s, true)); });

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

// ---------- Wer zuerst kommt, was er will, und wann Schluss ist ----------
test('Die ersten zwei Gäste der ersten Schicht sind Erwachsene, denen man ansieht, wie es ihnen geht, und der erste will eine Portion Pommes', () => {
  for (let samen = 1; samen < 15; samen++) {
    const x = kueche({ samen: samen ** 3 * 97 + 5 }), da = new Map(); laufe(x, 120, () => { for (const g of Object.values(x.z.gaeste)) if (!g.gafft && !da.has(g.id)) da.set(g.id, g); return da.size > 1; }); const zwei = [...da.values()]; assert.equal(zwei.length, 2, `Samen ${samen}`);
    for (const g of zwei) assert.ok(leichterGast(x.z, g), `Samen ${samen}: ${g.name}`); assert.equal(zwei[0].gericht, 'portion', `Samen ${samen}`);
  }
});
test('Kurz vor Feierabend hupt kein Reisecar mehr, sonst schon', () => {
  { const x = kueche(); x.k.plan.gast = 1e9; laufe(x, 200, () => x.z.car); assert.ok(x.z.car && x.z.t > 110 && x.z.t < 150, `gehupt nach ${x.z.t} s`); }
  { const x = kueche(); x.k.plan.gast = 1e9; const spaet = ABEND_HIER.dauer - 40; x.k.plan.car = [spaet]; x.z.t = spaet - 1; laufe(x, 30); assert.equal(x.e('car').length, 0); assert.equal(x.k.plan.car.length, 0, 'er kommt auch später nicht'); }
});
test('Nach Feierabend läuft die Uhr weiter, und es zählt nur, wer noch etwas will', () => {
  const x = kueche(), g = gast(x); assert.equal(stunde({ ...x.z, t: ABEND_HIER.dauer + 30 }), stunde({ ...x.z, t: ABEND_HIER.dauer })); assert.ok(stunde({ ...x.z, t: ABEND_HIER.dauer + 30 }, true) > stunde({ ...x.z, t: ABEND_HIER.dauer }, true)); assert.deepEqual(nochDran(x.z).map((o) => o.id), [g.id]); x.k.gehen(g); assert.equal(nochDran(x.z).length, 0);
});
test('Die Zeitung bringt nicht zweimal hintereinander dieselbe Art Schlagzeile, solange es etwas anderes zu berichten gibt', () => {
  const x = kueche(), { k } = x, war = []; for (let i = 0; i < 6; i++) { if (i) { k.phase = 'warten'; k.einstellen({ stufe: 1 }); k.los(); } k.zahlen.vertuscht = 5; k.zahlen.braende = 3; k.album = [{ gericht: 'portion', note: 8, makel: [], gast: 'Dragan', teller: teller('portion') }]; k.z.gaeste = {}; k.beenden(false); war.push(k.zeileWar); }
  for (let i = 1; i < war.length; i++) assert.notEqual(war[i], war[i - 1], war.join(' ')); assert.ok(war.includes('vertuscht') && war.includes('braende'));
});
test('«Dekoration» wird, wer wirklich nichts tut: nicht, wer kurz stehenbleibt, und nicht, wer vor einem Gast um den Preis feilscht', () => {
  const x = kueche(), g = gast(x), { k, s } = x, faul = () => k.werke.p0?.faul || 0; s.regt = k.uhr; Object.assign(s, { raum: 'k', x: 0, z: 1.4, g: 0 }); k.werke.p0 = {}; laufe(x, 7); assert.equal(faul(), 0, 'nach sieben Sekunden noch nicht'); laufe(x, 6); assert.ok(faul() > 3 && faul() < 6, `${faul()} s`);
  k.geuebt.add('p0'); vor(s, g.platz); s.hand = teller(g.gericht); k.servieren(g, s); k.fragen = {}; g.feil.frage = false; g.feil.dauer = 60; s.regt = -99; k.werke.p0 = {}; laufe(x, 5); assert.ok(g.feil); assert.equal(faul(), 0, 'er arbeitet am Preis');
});

// ---------- Männerriege und Kinder ----------
test('Jeder von der Männerriege hält verschieden viel aus und hat beim Umfallen seine eigene Nummer', () => {
  const nerven = new Map(), sagt = new Map(); for (const [i, name] of CAR.namen.entries()) {
    const x = kueche({ stufe: 2 }), g = gast(x); x.k.geuebt.add('p0'); x.k.r = () => 0.5; Object.assign(g, { name, figur: CAR.figur, car: true }); vor(x.s, g.platz); x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); x.k.fragen = {}; const f = g.feil; f.frage = false; nerven.set(name, f.nerven); f.dauer = 60; f.schreck = 99; f.am = x.z.t; laufe(x, 0.7); x.aus.length = 0; x.k.befehl('p0', { t: 'tun', z: g.platz, a: 'klack' }); assert.ok(f.faellt > 0, `${name} kippt`);
    laufe(x, 0.2); const wort = name.split(' ')[0], soll = CAR.hopp[wort]; assert.ok(soll, `${wort} hat keinen Spruch`); assert.ok(x.aus.some((m) => m.e === 'sagt' && m.text === soll), `${wort}: ${JSON.stringify(x.aus.filter((m) => m.e === 'sagt'))}`); sagt.set(soll, i);
  }
  assert.equal(sagt.size, CAR.namen.length, 'keiner sagt dasselbe'); assert.ok(new Set(nerven.values()).size >= 4, JSON.stringify([...nerven])); assert.ok(Math.max(...nerven.values()) - Math.min(...nerven.values()) > 0.12);
});
test('Kinder reden wie Kinder', () => { for (const [wo, l] of Object.entries(KINDERMUND)) { assert.ok(l.length >= 2, wo); assert.equal(new Set(l).size, l.length); } });

// ---------- Tasten ----------
test('Wer einen Kaffee oder einen feinen Teller trägt, dem drängt sich weder Abfluss noch Abfall vor', () => {
  const x = kueche(), { z, s } = x; let geprueft = 0; for (const id in STATIONEN) {
    const st = STATIONEN[id]; if (!['muell', 'spuele'].includes(st.art) || st.raum !== 'k') continue; for (let a = 0; a < 6.3; a += 0.3) for (const [hand, soll] of [[{ art: 'kaffee', voll: 1 }, true], [teller('portion'), true]]) {
      Object.assign(s, { raum: 'k', x: st.x + Math.sin(a) * 0.8, z: st.z + Math.cos(a) * 0.8, w: a + Math.PI, hand }); const mit = bestesZiel(z, s)?.id; if (mit !== id) continue; geprueft++;
      // Er bietet es weiter an, wenn sonst nichts in der Nähe ist. Ist noch etwas anderes fast so nah, gewinnt das andere
      for (const o in STATIONEN) if (o !== id && STATIONEN[o].raum === 'k' && aktionen(z, s, o).length) { const d = (q) => Math.hypot(STATIONEN[q].x - s.x, STATIONEN[q].z - s.z); assert.ok(d(o) > d(id) + 0.1 || !soll, `${id} vor ${o}`); }
    }
  } assert.ok(geprueft > 0, 'ganz ohne Nachbarn geht Wegwerfen weiterhin');
});

// ---------- Feuer ----------
test('Es brennt, und man hat die Hände voll: Der Pfeil sagt es, und am Löscher geht das mit einem Druck', () => {
  const x = kueche(), g = gast(x), { z, s, k } = x, id = PLAN.HEISS.find((q) => z.gef[q]); s.hand = teller(g.gericht); vor(s, 'loescher'); assert.ok(!aktionen(z, s, 'loescher').some((a) => a.a === 'hinwerfen'), 'ohne Feuer nicht'); z.gef[id].feuer = 0.6; z.gef[id].teile = teller('portion').teile;
  const h = hinweis(z, s); assert.equal(h?.a, 'hinwerfen', JSON.stringify(h)); assert.equal(h.ziel, 'loescher'); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'hinwerfen' }); assert.equal(s.hand?.art, 'loescher'); assert.equal(z.geraete.loescher, false); assert.ok(Object.values(z.boden).length > 0, 'der Teller liegt am Boden'); assert.equal(hinweis(z, s)?.a, 'loeschen');
  assert.ok(!aktionen(z, s, 'loescher').some((a) => a.a === 'zurueck'), 'solange es brennt, hängt ihn niemand aus Versehen zurück'); z.gef[id].feuer = 0; assert.ok(aktionen(z, s, 'loescher').some((a) => a.a === 'zurueck'));
});
test('Hat ihn schon jemand, lässt niemand sonst etwas fallen', () => { const x = kueche({ n: 2 }), g = gast(x), { z, s, o } = x, id = PLAN.HEISS.find((q) => z.gef[q]); s.hand = teller(g.gericht); o.hand = { art: 'loescher' }; z.geraete.loescher = false; z.gef[id].feuer = 0.6; assert.notEqual(hinweis(z, s)?.a, 'hinwerfen'); });
