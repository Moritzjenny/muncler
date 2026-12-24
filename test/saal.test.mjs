// Was der Gast sich nicht bieten lässt: ein Teller, auf dem das Bestellte fehlt (Entsetzen), und alles, was im Saal durch die Luft fliegt
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { ENTSETZT, SAALWURF, MAKEL, GERICHTE, STERNE, TITEL, WEIN, SPEISEKARTE } from '../src/gemeinsam/daten.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { neuesStueck } from '../src/gemeinsam/form.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend'; i++) k.schritt(1 / 30); };
function kueche(n = 1, abend = 2) {
  const aus = [], k = new Kueche({ r: zufall(7), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i); k.z.abend = abend; k.los(); k.plan.kontrolle = k.plan.hummer = k.plan.gast = 1e9; k.z.sterne = 3; aus.length = 0;
  return { k, z: k.z, a: k.z.sp.a, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagt: () => aus.filter((m) => m.t === 'e' && m.e === 'sagt').map((m) => m.text) };
}
/** Ein Gast sitzt und hat gericht bestellt, ohne Sonderwunsch und ohne Durst */
function gast(k, s, gericht = 'steak_nature') { k.plan.gast = 0; k.schritt(1 / 30); k.plan.gast = 1e9; const g = Object.values(k.z.gaeste).at(-1); for (let i = 0; i < 900 && g.zustand !== 'bestellen'; i++) k.schritt(1 / 30); Object.assign(g, { gericht, wunsch: null, teile: undefined, kritiker: false }); k.bestellen(g, s); g.durst = false; return g; }
const stueck = (z, i = 1) => ({ ...neuesStueck(i, z, 0), p: [0, 0.03, 0] }), teller = (...teile) => ({ art: 'teller', teile, sauce: [], salz: 0, gruen: [] });
/** Den Teller servieren; gibt die Frage zurück, die der Koch gestellt bekommt */
function serviere(x, g, t) { x.a.hand = t; x.aus.length = 0; x.k.servieren(g, x.a); return x.aus.find((m) => m.t === 'frage'); }
const richtig = (f) => f.namen.findIndex((n) => MAKEL[f.art].namen.includes(n));

// ---------- Entsetzen ----------
test('Zumutung: Fehlt mehr als die Hälfte des Bestellten ganz, ist es kein Makel mehr', () => {
  assert.equal(makel(teller(stueck('tomate')), 'steak_nature').zumutung, true, 'Tomate statt Steak'); assert.equal(makel(teller(), 'tomaten').zumutung, true, 'leerer Teller');
  assert.equal(makel(teller(stueck('steak')), 'steak_kartoffel').zumutung, false, 'das Steak ist da, nur die Kartoffel fehlt'); assert.equal(makel(teller(stueck('kartoffel')), 'steak_kartoffel').zumutung, false);
  assert.equal(makel(teller(stueck('tomate')), 'steak_kartoffel').zumutung, true); assert.equal(makel(teller(stueck('steak')), 'steak_nature').zumutung, false);
});
test('Entsetzt: Eine rohe Tomate statt des Steaks rettet der richtige Name nur noch mit Glück; ohne Glück geht der Gast, ohne zu zahlen', () => {
  const x = kueche(), { k, z, a, e } = x, g = gast(k, a), f = serviere(x, g, teller(stueck('tomate')));
  assert.equal(g.entsetzt, true); assert.equal(f.entsetzt, true); assert.equal(f.art, 'fehlt'); assert.match(f.was, /Steak Nature/); assert.equal(e('entsetzt').length, 1); assert.match(x.sagt().at(-1), /Tomate|Kamera|Steak Nature/, 'er sagt, was er sieht');
  k.r = () => ENTSETZT.chance + 0.01; k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.zustand, 'geht'); assert.ok(ENTSETZT.nein.includes(x.sagt().at(-1))); assert.equal(z.geld, 0); assert.equal(z.sterne, 2); assert.equal(z.tische[g.tisch].dreckig, true, 'der Teller bleibt stehen');
  assert.equal(z.tische[g.tisch].gast, null); assert.equal(e('sauer').length, 1); assert.match(e('stern').at(-1).warum, /entsetzt gegangen/); assert.equal(k.zahlen.gegangen, 1); assert.equal(k.album.at(-1).abgelehnt, true);
});
test('Entsetzt: Mit Glück schluckt er es, isst und zahlt, aber begeistert ist er nicht', () => {
  const x = kueche(), { k, z, a, e } = x, g = gast(k, a), f = serviere(x, g, teller(stueck('tomate')));
  k.r = () => ENTSETZT.chance - 0.01; k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.entsetzt, false); assert.equal(g.zustand, 'schaut'); assert.ok(ENTSETZT.glaubt.some((s) => s.replace('{gericht}', 'Steak Nature') === x.sagt().at(-1)));
  assert.equal(e('ueberzeugt')[0].frech, true); lauf(k, 6); assert.equal(g.zustand, 'isst'); assert.ok(g.note < 8.5 && g.note >= 5, `Note ${g.note}`); assert.equal(z.sterne, 3, 'kein Stern weg, keiner dazu'); assert.ok(g.gezahlt > 0 && g.gezahlt < GERICHTE.steak_nature.preis * 1.4, `er zahlt, aber nicht den vollen Aufschlag: ${g.gezahlt}`);
});
test('Entsetzt: Der falsche Name hilft nie, Schweigen auch nicht, und beim leeren Teller ist das Glück noch kleiner', () => {
  let x = kueche(), g = gast(x.k, x.a), f = serviere(x, g, teller(stueck('gurke'), stueck('gurke', 2))); x.k.r = () => 0; x.k.befehl('a', { t: 'name', i: (richtig(f) + 1) % 3 }); assert.equal(g.zustand, 'geht', 'falscher Name'); assert.equal(x.z.sterne, 2);
  x = kueche(); g = gast(x.k, x.a); f = serviere(x, g, teller(stueck('tomate'))); lauf(x.k, 15); assert.equal(g.zustand, 'geht', 'keine Antwort'); assert.ok(ENTSETZT.stumm.includes(x.sagt().at(-1))); assert.equal(x.z.geld, 0);
  x = kueche(); g = gast(x.k, x.a); f = serviere(x, g, teller()); assert.match(f.was, /leer/); assert.ok([...ENTSETZT.leerSagt, ...SPEISEKARTE.leer].includes(x.sagt().at(-1))); x.k.r = () => ENTSETZT.leer + 0.01; x.k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.zustand, 'geht');
  x = kueche(); g = gast(x.k, x.a); f = serviere(x, g, teller()); x.k.r = () => ENTSETZT.leer - 0.01; x.k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.zustand, 'schaut');
});
test('Entsetzt: Der Kritiker glaubt gar nichts und kostet zwei Sterne', () => {
  const x = kueche(), { k, z, a } = x, g = gast(k, a); g.kritiker = true; const f = serviere(x, g, teller(stueck('tomate'))); k.r = () => 0; k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.zustand, 'geht'); assert.equal(z.sterne, 1);
});
test('Nicht entsetzt: Fehlt nur die Beilage, fragt er wie immer, und der richtige Name rettet es sicher', () => {
  const x = kueche(), { k, a } = x, g = gast(k, a, 'steak_kartoffel'), st = stueck('steak'); st.k = 1; st.b = st.b.map(() => 0.7); const f = serviere(x, g, teller(st));
  assert.ok(!g.entsetzt); assert.ok(!f.entsetzt); assert.equal(f.art, 'fehlt'); k.r = () => 0.999; k.befehl('a', { t: 'name', i: richtig(f) }); assert.equal(g.zustand, 'schaut'); assert.equal(g.makel.find((m) => m.art === 'fehlt').verziehen, true);
});

// ---------- Im Saal fliegt etwas ----------
const essen = () => ({ art: 'stuecke', teile: [stueck('kartoffel')] }), flasche = (rest = WEIN.glaeser) => ({ art: 'wein', rest });
/** Etwas fliegt gerade bei (x, zz) auf Kopfhöhe h vorbei */
const flug = (k, ding, x, zz, h = 1) => { k.fluege.push({ id: k.id(), ding, raum: 's', x, y: h, z: zz, vx: 0.5, vy: -1, vz: 0, von: 'a', t: 1 }); k.schritt(1 / 30); };
/** Etwas landet bei (x, zz) auf dem Boden */
const landet = (k, ding, x, zz) => { flug(k, ding, x, zz, 0.03); };
/** Seine Geduld läuft unterdessen weiter: Bis hierher ist nur Zeit vergangen */
const nurZeit = (vor, g, sek) => g.geduld > vor - sek * 1.6 - 0.5;
test('Treffer: Essen an den Kopf gibt einen Fleck, und er behält es, statt dass es abprallt. Egal, wie er gestrickt ist: Es kostet weder Stern noch Geld noch einen Gast', () => {
  for (const gemuet of ['streng', 'normal', 'froh']) {
    const x = kueche(), { k, z } = x, g = gast(k, x.a); g.gemuet = gemuet; Object.assign(x.a, { raum: 'k', x: 0, z: 0 }); flug(k, essen(), g.x, g.z); assert.equal(g.fleck.art, 'kartoffel'); assert.equal(x.e('gasttreffer').length, 1); assert.equal(k.werke.a.gasttreffer, 1); assert.ok(TITEL.gasttreffer);
    assert.deepEqual([k.fluege.length, k.fluege[0].haelt, g.rache.wem], [1, g.id, 'k:a'], 'er hat es im Gesicht und weiss, wer es war'); lauf(k, 6); assert.equal(g.zustand, 'wartet', gemuet); assert.equal(g.rache, undefined); assert.deepEqual([z.sterne, z.geld, x.e('stern').length], [3, 0, 0], gemuet); assert.equal(k.fluege.length, 0);
    assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'stuecke').length, 1, 'er hat es zurückgeworfen, und jetzt liegt sie irgendwo');
  }
  const y = kueche(), h = gast(y.k, y.a); flug(y.k, essen(), h.x, h.z, 1.62); assert.equal(y.e('gasttreffer').length, 0, 'was höher als der Kopf eines Sitzenden fliegt, fliegt über ihn hinweg (stehende Gäste gibt es nur an der Durchreiche)');
});
test('Daneben: Wer nah sitzt, sieht es, und der Nächste sagt etwas dazu. Deswegen geht niemand, und niemand verliert die Geduld', () => {
  for (const [gemuet, sagt] of [['normal', SAALWURF.sieht.stuecke.map((s) => s.replace('{was}', 'eine Kartoffel'))], ['froh', SAALWURF.sagtFroh], ['streng', SAALWURF.sagtStreng]]) {
    const x = kueche(), { k, z } = x, g = gast(k, x.a); g.gemuet = gemuet; Object.assign(x.a, { raum: 'k', x: 0, z: 0 }); const vor = g.geduld; x.aus.length = 0; landet(k, essen(), g.x + 1, g.z + 0.6); assert.equal(x.e('saalschreck').length, 1); assert.equal(!!x.e('saalschreck')[0].lacht, gemuet === 'froh'); assert.equal(x.sagt().length, 1); assert.ok(sagt.includes(x.sagt()[0]), x.sagt()[0]);
    landet(k, essen(), g.x + 1, g.z + 0.6); assert.equal(x.e('saalschreck').length, 1, 'gleich darauf sagt er nicht noch einmal etwas'); for (let i = 0; i < 5; i++) { lauf(k, 2); landet(k, essen(), g.x + 1, g.z + 0.6); } assert.ok(x.e('saalschreck').length >= 5); assert.equal(g.zustand, 'wartet', 'auch beim siebten Mal nicht'); assert.equal(z.sterne, 3); assert.ok(nurZeit(vor, g, 11), `${vor} → ${g.geduld}`);
  }
  const x = kueche(), g = gast(x.k, x.a); x.aus.length = 0; landet(x.k, essen(), g.x + SAALWURF.nah + 0.4, g.z + 1); assert.equal(x.e('saalschreck').length, 0, 'weit weg merkt es keiner');
});
test('Weinflasche: Eine volle zerplatzt und spritzt, wer nah sitzt; eine leere klirrt nur', () => {
  let x = kueche(), g = gast(x.k, x.a); g.gemuet = 'normal'; x.aus.length = 0; landet(x.k, flasche(), g.x + 0.6, g.z + 0.5); assert.equal(g.fleck.art, 'wein'); assert.ok(SAALWURF.getroffen.wein.includes(x.sagt().at(-1))); assert.equal(x.e('aufschlag').at(-1).wein, true); assert.equal(x.e('saalschreck').at(-1).wie, 'spritzer');
  assert.equal(Object.values(x.z.pfuetzen).filter((p) => p.art === 'wein').length, 1); assert.deepEqual([g.zustand, x.z.sterne], ['wartet', 3]);
  x = kueche(); g = gast(x.k, x.a); g.gemuet = 'normal'; x.aus.length = 0; landet(x.k, flasche(0), g.x + 0.6, g.z + 0.5); assert.ok(!g.fleck); assert.ok(SAALWURF.sieht.wein.includes(x.sagt().at(-1)));
});
test('Beim Essen: Wer mitten im Essen etwas abbekommt, wirft es zurück, isst fertig und zahlt gleich viel. Auch der Kritiker bleibt', () => {
  const zahlt = (treffer) => { const x = kueche(), g = gast(x.k, x.a), st = stueck('steak'); g.gemuet = 'normal'; st.k = 1; st.b = st.b.map(() => 0.7); serviere(x, g, teller(st)); lauf(x.k, 17); assert.equal(g.zustand, 'isst'); Object.assign(x.a, { raum: 'k', x: 0, z: 0 }); if (treffer) { flug(x.k, essen(), g.x, g.z); assert.ok(g.rache); landet(x.k, essen(), g.x + 1, g.z + 0.6); } for (let i = 0; i < 1800 && g.zustand === 'isst'; i++) x.k.schritt(1 / 30); assert.notEqual(g.zustand, 'isst'); return [g.zahlt, x.z.sterne]; };
  assert.deepEqual(zahlt(true), zahlt(false));
  const x = kueche(), g = gast(x.k, x.a); g.kritiker = true; Object.assign(x.a, { raum: 'k', x: 0, z: 0 }); flug(x.k, essen(), g.x, g.z); lauf(x.k, 0.7); assert.ok(SAALWURF.kritiker.includes(x.sagt().at(-1)), x.sagt().at(-1)); lauf(x.k, 4); assert.deepEqual([g.zustand, x.z.sterne], ['wartet', 3]);
});
test('Ein echter Wurf quer durch den Saal trifft den Gast, der im Weg sitzt; in der Küche und in der Lobby kümmert es keinen', () => {
  const x = kueche(), { k, z, a } = x, g = gast(k, a); g.gemuet = 'froh'; Object.assign(a, { raum: 's', x: g.x - 1.5, z: g.z, hand: essen() }); k.befehl('a', { t: 'wurf', w: Math.PI / 2 }); assert.equal(a.hand, null); lauf(k, 0.6);
  assert.equal(x.e('gasttreffer').length, 1); assert.equal(x.e('gasttreffer')[0].g, g.id); assert.equal(g.fleck.art, 'kartoffel');
  lauf(k, 6); Object.assign(a, { raum: 'k', x: 0, z: 0, hand: essen(), liegt: 0 }); x.aus.length = 0; k.befehl('a', { t: 'wurf', w: 0 }); lauf(k, 1.5); assert.equal(x.e('saalschreck').length, 0); assert.equal(x.e('gasttreffer').length, 0);
  const aus = [], l = new Kueche({ r: zufall(3), senden: (an, m) => aus.push(m) }); l.beitreten('a', 'A', 0); l.z.gaeste.x = { id: 'x', raum: 's', zustand: 'wartet', x: 0, z: 0, tisch: 'tisch1', geduld: 50, geduldMax: 50 }; l.saalSieht(0.5, 0.5, essen()); assert.equal(aus.filter((m) => m.e === 'saalschreck').length, 0, 'vor dem Abend zählt nichts');
});
test('Sterne: Auch beim letzten Stern darf man werfen. Der Abend geht weiter', () => {
  const x = kueche(), { k, z } = x, g = gast(k, x.a); g.gemuet = 'streng'; Object.assign(x.a, { raum: 'k', x: 0, z: 0 }); z.sterne = 0.5; flug(k, essen(), g.x, g.z); lauf(k, 5); assert.equal(z.phase, 'abend'); assert.equal(z.sterne, 0.5); assert.ok(STERNE >= 5);
});
