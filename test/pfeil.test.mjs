// Der goldene Pfeil lässt niemanden allein: nicht vor einem vollen Pass, nicht neben einem Kollegen, der nur dasteht, und nicht vor einem Rest, den man kaum mehr teilen kann.
import test from 'node:test';
import assert from 'node:assert/strict';
import { amOrt, PLAN } from '../src/gemeinsam/grundriss.js';
import { RUHT, ZUTATEN } from '../src/gemeinsam/daten.js';
import { zerteilen, koerper, neuesStueck, MAX_SCHNITTE } from '../src/gemeinsam/form.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { datenVon } from '../src/gemeinsam/orte/index.js';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { Roboter } from './hilfe/roboter.mjs';
import { STUFE, zufall, laufe, hin, bietet, text, gar, stueck, teller, abend, still, mitGast, neueNr } from './hilfe/handgriff.mjs';

/** Eine Küche mit Blechköchen, die auch auf die Fragen der Gäste antworten */
const kueche = (stufe, n, samen) => { const R = {}, r = zufall(samen), k = new Kueche({ r, senden: (an, m) => { if (m.t === 'frage') R[an]?.frage?.(m); } }), dazu = (id, i) => { k.beitreten(id, 'Koch ' + id, i); R[id] = new Roboter(k, id, { kennt: true }); }; for (let i = 0; i < n; i++) dazu('p' + i, i); k.einstellen({ stufe }); k.los(); amOrt(k.z.ort); return { k, z: k.z, R, dazu }; };

// ---------- Scheibe um Scheibe ----------
test('Wer immer nur eine dünne Scheibe vom Rand schneidet, kann den Rest trotzdem weiter teilen: Ein Schnitt, von dem man nichts mehr sieht, zählt nicht', () => {
  for (const z of ['kartoffel', 'karotte', 'gurke']) {
    let rest = neuesStueck(neueNr(), z, 0), summe = 0; const lang = koerper(rest), a = lang.max[0] - lang.min[0] > lang.max[2] - lang.min[2] ? 0 : 2, n = [a ? 0 : 1, 0, a ? 1 : 0], dick = (lang.max[a] - lang.min[a]) / 30;
    let i = 0; for (; i < 24; i++) { const k = koerper(rest), zwei = [0, 1, 2, 3].map((x) => zerteilen(rest, n, rest.p[a] + k.max[a] - dick * (1 + x))).find(Boolean); if (!zwei) break; const [u, v] = zwei.sort((x, y) => koerper(y).anteil - koerper(x).anteil); assert.ok(Math.abs(koerper(u).anteil + koerper(v).anteil - k.anteil) < 1e-6, 'nichts geht verloren'); summe += koerper(v).anteil; rest = u; }
    assert.ok(i > MAX_SCHNITTE, `${z}: nach ${i} Schnitten ging nichts mehr`); assert.ok(rest.s.length / 4 <= 3, `${z}: ${rest.s.length / 4} Schnittflächen`); assert.ok(Math.abs(koerper(rest).anteil + summe - 1) < 1e-6);
  }
});

// ---------- Was fertig aus dem Vorrat kommt ----------
test('Bürli, Kartoffelsalat, Apfelmus, Zitrone: Wer das in der Hand hat, was jemand bestellt hat, soll es nicht zurücklegen, sondern auf einen Teller tun', () => {
  for (const [ort, gericht, zutat] of [['chilbi', 'bratwurst', 'buerli'], ['ausfahrt', 'wurstsalat', 'kartoffelsalat'], ['ausfahrt', 'schnitzel', 'zitrone'], ['ochsen', 'aelplermagronen', 'apfelmus'], ['zug', 'suppe', 'broetli']]) {
    const G = datenVon(ort).GERICHTE, was = G[gericht]?.teile.some((t) => t.z === zutat) ? gericht : Object.keys(G).find((x) => G[x].teile?.some((t) => t.z === zutat)); assert.ok(was, `${ort}: ${zutat}`); const k = new Kueche({ r: zufall(11), senden() {} }), z = k.z; k.beitreten('p0', 'Ada', 0); k.einstellen({ ort, abend: 2, stufe: 0 }); k.los(); amOrt(ort); if (z.hummer) z.hummer.kiste = 0;
    laufe(k, 90, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const g = Object.values(z.gaeste).find((x) => x.zustand === 'wartet'); if (!g) { for (const x of Object.values(z.gaeste)) if (x.zustand === 'bestellen') { x.zustand = 'wartet'; x.seit = z.t; } } k.plan.gast = 1e9; const w = Object.values(z.gaeste).filter((x) => x.zustand === 'wartet'); assert.ok(w.length, `${ort}: niemand wartet`); for (const x of w) { x.gericht = was; x.geduld = x.geduldMax = 1e4; delete x.wunsch; x.durst = false; }
    const s = z.sp.p0; s.raum = 'k'; const t = neuesStueck(k.nr++, zutat, 0); t.p = [0, 0, 0]; t.q = [0, 0, 0, 1]; s.hand = { art: 'stuecke', teile: [t] }; const h = hinweis(z, s); assert.ok(h, ort); assert.ok(!/zurücklegen/.test(h.text), `${ort}, ${zutat}: ${h.text}`); if (z.stapel > 0) assert.match(h.text, /Teller|Brett|Schale/, `${ort}: ${h.text}`);
  }
});

// ---------- Zu zweit ----------
test('Zu zweit: Wer seit einer Weile nur dasteht, bekommt keine Arbeit mehr zugeteilt, und was er in der Hand hat, fehlt wieder; rührt er sich, zählt er sofort mit', () => {
  const m = mitGast(STUFE.ausfahrt, 'portion', null, 2), { k, z } = m, [a, b] = [z.sp.p0, z.sp.p1]; hin(k, 'kartoffel', 'p0'); hin(k, 'muell', 'p1'); k.befehl('p0', { t: 'o', r: 'k', x: a.x + 0.05, z: a.z, w: 0, g: 1 }); k.befehl('p1', { t: 'ruf', i: 0 }); laufe(k, 0.2);
  assert.equal(!!a.ruht, false); assert.equal(hinweis(z, a)?.ziel, 'kartoffel'); assert.notEqual(hinweis(z, b)?.ziel, 'kartoffel', 'der Nähere holt sie');
  laufe(k, RUHT + 0.5); assert.equal(a.ruht, true); assert.equal(hinweis(z, b)?.ziel, 'kartoffel', 'jetzt ist es Arbeit für den anderen'); assert.equal(hinweis(z, a)?.ziel, 'kartoffel', 'wer selber dasteht, sieht seinen Pfeil weiterhin');
  k.befehl('p0', { t: 'o', r: 'k', x: a.x + 0.2, z: a.z, w: 0, g: 1 }); laufe(k, 0.1); assert.equal(a.ruht, false); assert.notEqual(hinweis(z, b)?.ziel, 'kartoffel');
  a.hand = teller(Array.from({ length: 6 }, () => stueck('kartoffel', gar))); laufe(k, 0.2); assert.notEqual(hinweis(z, b)?.ziel, 'kartoffel', 'er trägt sie ja schon'); laufe(k, RUHT + 0.5); assert.equal(hinweis(z, b)?.ziel, 'kartoffel', 'er steht damit herum: Der andere macht neue');
});
for (const [ort, soll] of [['ausfahrt', 9], ['ochsen', 8], ['cuisine', 11]]) test(`Zu zweit, ${ort}: Steht einer die ganze Schicht am Brett herum, führt der Pfeil den anderen allein durch den Abend`, () => {
  const { k, z, R } = kueche(STUFE[ort], 2, 978); laufe(k, 0.2); hin(k, 'brett1', 'p0'); let stumm = 0, lang = 0; const wartet = () => Object.values(z.gaeste).some((g) => ['wartet', 'bestellen'].includes(g.zustand) && !g.fest);
  for (let i = 0; i < 30 * 700 && z.phase === 'abend'; i++) { k.schritt(1 / 30); R.p1.schritt(1 / 30); stumm = wartet() && !R.p1.ziel && !z.sp.p1.mini ? stumm + 1 : 0; lang = Math.max(lang, stumm); }
  assert.equal(z.phase, 'ende'); assert.ok(z.ende.bedient >= soll, `bedient ${z.ende.bedient}`); assert.ok(z.ende.gegangen <= 2, `gegangen ${z.ende.gegangen}`); assert.ok(lang / 30 < 30, `${(lang / 30).toFixed(0)} s am Stück ohne Pfeil`); amOrt('cuisine');
});
test('Zu zweit: Wäscht einer ab, stellt der andere seine schmutzigen Teller dazu, und der Erste wäscht sie gleich mit', () => {
  for (const ort of ['ausfahrt', 'mensa', 'cuisine']) {
    const { k, z, s } = abend(STUFE[ort], 2); still(k); const g = z.gef.spuele; g.schmutzig = 2; hin(k, 'spuele'); k.befehl('p0', { t: 'tun', z: 'spuele', a: 'mini' }); assert.equal(s.mini, 'spuele', ort); hin(k, 'spuele', 'p1'); z.sp.p1.hand = { ...teller(), dreckig: true, anzahl: 3 };
    assert.deepEqual(aktionen(z, z.sp.p1, 'spuele').map((x) => x.text), ['Dazustellen'], ort); k.befehl('p1', { t: 'tun', z: 'spuele', a: 'abstellen' }); assert.equal(g.schmutzig, 5, ort); assert.equal(z.sp.p1.hand, null); assert.equal(z.sp.p1.mini, null); assert.equal(s.mini, 'spuele', 'er bleibt dabei'); assert.equal(g.wer, 'p0');
    for (let i = 0; i < 5; i++) { laufe(k, 1); k.befehl('p0', { t: 'sauber' }); } assert.equal(g.schmutzig, 0, ort);
  } amOrt('cuisine');
});
test('Etwas in der Hand, was es hier (noch) nicht zu holen gibt, gehört in den Müll. Der Pfeil weiss an jedem Ort für jede Zutat einen Rat', () => {
  const rat = (m, x) => { m.s.hand = { art: 'stuecke', teile: [neuesStueck(neueNr(), x, 0)] }; return hinweis(m.z, m.s); };
  for (const [stufe, gericht, fremd] of [[1, 'portion', 'steak'], [3, 'bratwurst', 'steak'], [7, 'roestiwurst', 'steak'], [10, 'roestiei', 'steak'], [15, 'crudites', 'wurst']]) for (const x of Object.keys(ZUTATEN)) { const m = mitGast(stufe, gericht), h = rat(m, x); if (h?.a === 'zurueck') assert.ok(steht(m.z, h.ziel), `Stufe ${stufe}, ${x}`); if (x === fremd) assert.equal(h?.ziel, 'muell', `Stufe ${stufe}, ${x}: ${h?.text}`); }
  amOrt('cuisine');
});

// ---------- Der volle Pass ----------
for (const [stufe, gericht, fremd] of [[1, 'portion', 'wurst'], [3, 'bratwurst', 'kartoffel'], [7, 'roestiwurst', 'apfelmus'], [8, 'magronen', 'wurst'], [10, 'roestiei', 'kaese'], [13, 'tomatensuppe', 'torte'], [15, 'crudites', 'steak']]) test(`Voller Pass, ${gericht}: Teller, die niemand mehr will, kommen weg, und der Gast bekommt seinen mit allem, was dazugehört`, () => {
  const m = mitGast(stufe, gericht), { k, z, s, gast } = m; if (!z.karte.includes(gericht)) z.karte.push(gericht); for (const id of PLAN.PASS) z.gef[id].teller = teller([stueck(fremd, gar)]); z.stapel = 3; hin(k, 'teller'); const R = new Roboter(k, 'p0', { kennt: true }), weg = []; let alt = '';
  for (let i = 0; i < 30 * 90 && z.gaeste[gast.id] && gast.zustand === 'wartet'; i++) { const h = hinweis(z, s, R.ziel), sig = h ? h.text : ''; if (sig && sig !== alt) weg.push(sig); alt = sig || alt; R.schritt(1 / 30); k.schritt(1 / 30); }
  assert.notEqual(gast.zustand, 'wartet', weg.slice(-6).join(' | ')); assert.equal(weg[0], 'Den Teller will niemand: Der Pass ist voll'); assert.match(weg[1], /^Teller leeren/); assert.equal(weg.filter((x) => /will niemand/.test(x)).length, 1, 'ein Platz reicht'); assert.ok(gast.teller.fertig, 'und er ist angerichtet'); amOrt('cuisine');
});

// ---------- Mensa ----------
test('Mensa: Kommt noch ein Koch dazu, wenn der letzte Gast schon da ist, bleibt es bei dem einen letzten Gast', () => {
  for (const n of [1, 2]) { const { k, z, R, dazu } = kueche(6, n, 3 * 977 + n), letzte = new Set(); let neu = false; for (let i = 0; i < 30 * 500 && z.phase === 'abend'; i++) { k.schritt(1 / 30); for (const g of Object.values(z.gaeste)) if (g.letzter) letzte.add(g.id); if (letzte.size && !neu) { neu = true; dazu('neu', n); } for (const q of Object.values(R)) q.schritt(1 / 30); } assert.equal(z.phase, 'ende'); assert.ok(neu); assert.equal(letzte.size, 1); } amOrt('cuisine');
});
test('Mensa: Wer den Feuerlöscher nimmt, ohne dass es brennt, sieht, wohin damit', () => {
  const { k, z, s } = abend(STUFE.mensa); still(k); assert.ok(bietet(k, 'loescher').includes('nehmen'), text(k, 'loescher', 'nehmen')); k.befehl('p0', { t: 'tun', z: 'loescher', a: 'nehmen' }); assert.equal(s.hand?.art, 'loescher'); assert.deepEqual([hinweis(z, s)?.ziel, hinweis(z, s)?.a], ['loescher', 'zurueck']); amOrt('cuisine');
});
