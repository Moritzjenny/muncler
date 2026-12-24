// Feilschen: «Teurer!», bis der Gast umfällt (src/gemeinsam/feilschen.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { FEILSCHEN as F, GERICHTE } from '../src/gemeinsam/daten.js';
import { LEITER, FINALE, ORTE, regeln, stufe, datenVon } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { amOrt, PLAN, STATIONEN } from '../src/gemeinsam/grundriss.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { griff, schreck, teurer, wucht, gesicht, feilGast, feilTun, verkauft, nochWert, droht, druck } from '../src/gemeinsam/feilschen.js';
import { Anfaenger } from './hilfe/roboter.mjs';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
/** Die Raststätte in der zweiten Schicht (in der ersten sind alle Hasenfüsse, und der Hummer kommt). fest.r: Steht dort eine Zahl, würfelt die Küche nur noch diese */
function kueche(ort = 'ausfahrt', { n = 1, samen = 7, abend = 2 } = {}) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.einstellen({ ort, abend, stufe: 0 }); k.los(); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(DT); };
/** Ein Gast wartet auf sein Essen, und sonst kommt niemand mehr. figur: Wer er ist */
function gast(x, figur = 'reisende_ohne_namen', platz = null) {
  const { k, z } = x; let g; laufe(k, 90, () => (g = Object.values(z.gaeste).find((o) => o.zustand === 'wartet' && !o.feil && (!platz || o.platz === platz)))); assert.ok(g, 'niemand wartet'); k.plan.gast = 1e9; g.figur = figur; g.durst = false; delete g.wunsch; g.geduld = g.geduldMax = 1e4; return g;
}
/** Er hat seinen Teller vor sich und wird gleich zugreifen. Jeder Druck macht ihn hier genau zwei Fünftel teurer; frei: jedes Mal anders, wie im Spiel */
function serviert(x, g, t = teller(g.gericht), frei = false) { x.s.hand = t; x.k.servieren(g, x.s); x.k.fragen = {}; if (g.feil) { g.feil.frage = false; if (!frei) Object.defineProperty(g.feil, 'schritt', { get: () => F.mal, set() {}, enumerable: true }); } return g.feil; }
const klack = (x, g) => feilTun(x.k, x.s, g.schiene && !g.sitzt ? g.platz : g.tisch, 'klack');

test('Feilschen: Es gilt an allen acht Orten, nicht aber in den Versuchen', () => { for (const o of LEITER) assert.equal(regeln(o.id).feilschen, true, o.id); for (const p of PROBEN.filter((p) => !p.wieImSpiel)) assert.equal(regeln(p.id).feilschen, false, p.id); });
test('Sagt niemand etwas, greift der Gast zu und zahlt, was auf dem Zettel steht; das Trinkgeld kommt später', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), t0 = x.z.t; assert.equal(f.preis, GERICHTE[g.gericht].preis); assert.equal(griff(f, x.z.t), 0, 'erst schaut er'); laufe(x.k, 1.9); assert.ok(griff(f, x.z.t) > 0.3 && griff(f, x.z.t) < 0.9, 'dann greift er');
  laufe(x.k, 9, () => x.e('verkauft').length); assert.deepEqual([x.e('verkauft')[0].n, x.e('verkauft')[0].klacks, x.z.geld], [GERICHTE[g.gericht].preis, 0, GERICHTE[g.gericht].preis]); assert.ok(x.z.t - t0 < 4.5, `${x.z.t - t0} s`); assert.equal(g.feil, undefined); assert.equal(g.gezahlt, GERICHTE[g.gericht].preis);
  const vorher = x.z.geld; laufe(x.k, 60, () => x.e('zahlt').length); assert.ok(x.z.geld - vorher < 20, 'nur noch Trinkgeld, der Preis wird nicht zweimal bezahlt');
});
test('«Teurer!»: Der Preis steigt um zwei Fünftel, die Hand zuckt zurück, und der Gast erschrickt jedes Mal mehr', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), id = g.platz; f.nerven = 9; x.k.r = () => 0.5; Object.assign(x.s, { x: STATIONEN[id].x - 0.7, z: STATIONEN[id].z }); laufe(x.k, 2.2); const vor = griff(f, x.z.t); assert.ok(vor > 0.3);
  const soll = teurer(x.z, f), a = aktionen(x.z, x.s, id)[0]; assert.deepEqual([a.a, a.text], ['klack', `Teurer! ${soll} Franken`], 'der Knopf sagt, was es dann kostet'); x.k.befehl('p0', { t: 'tun', z: id, a: 'klack' });
  assert.equal(f.preis, soll); assert.equal(soll, Math.round(GERICHTE[g.gericht].preis * F.mal)); assert.equal(griff(f, x.z.t), 0); let letzter = schreck(f, x.z.t, F), stoss = letzter; assert.ok(letzter > 0);
  for (let i = 0; i < 3; i++) { klack(x, g); const s = schreck(f, x.z.t, F); assert.ok(s - letzter > stoss - 0.01, `${i}: ${s - letzter} nach ${stoss}`); stoss = s - letzter; letzter = s; } assert.equal(f.preis, Math.round(GERICHTE[g.gericht].preis * F.mal ** 4)); laufe(x.k, 2); assert.ok(schreck(f, x.z.t, F) < letzter, 'mit der Zeit beruhigt er sich'); assert.equal(x.z.geld, 0);
});
test('Wer bis zum letzten Augenblick wartet, erschreckt ihn weniger', () => {
  const stoss = (warten) => { const x = kueche(), g = gast(x), f = serviert(x, g); f.nerven = 1; laufe(x.k, 20, () => griff(f, x.z.t) >= warten); klack(x, g); return f.schreck; }; assert.ok(stoss(0.85) < stoss(0.2) * 0.75);
});
test('Zu viel: Die Musik setzt aus, er fällt um, und wer ihn liegen lässt, bekommt nichts', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), teile = g.teller.teile.length, id = g.platz; f.nerven = 1; for (let i = 0; i < 12 && !f.faellt; i++) klack(x, g); assert.ok(f.faellt > x.z.t, 'zuerst ist es einen Augenblick lang still'); assert.equal(x.e('stille').length, 1); assert.equal(g.liegt > 0, false);
  laufe(x.k, 3, () => f.liegt); assert.ok(g.liegt > 0); assert.equal(x.e('umgefallen').length, 1); assert.equal(f.preis, x.e('umgefallen')[0].preis); klack(x, g); assert.equal(x.e('klack').length, x.e('klack').at(-1).n, 'am Boden feilscht man nicht'); assert.equal(aktionen(x.z, Object.assign(x.s, { x: STATIONEN[id].x - 0.7, z: STATIONEN[id].z }), id)[0].a, 'wecken');
  laufe(x.k, F.liegt + 1, () => x.e('heim').length); assert.equal(x.e('heim').length, 1); assert.equal(x.z.geld, 0); assert.equal(g.zustand, 'geht'); assert.equal(x.z.sterne, 10, 'einen Stern kostet das nicht'); assert.equal(x.z.gef[id].teller.teile.length, teile, 'der Teller steht noch da, für den Nächsten');
});
test('Wecken mit Sauce: Meist will er seinen Teller doch noch, wer lange lag, weiss den Preis nicht mehr, und manchmal zahlt er und meint, er habe schon gegessen', () => {
  const nach = (r, liegt = F.ruht + 0.1) => { const x = kueche(), g = gast(x), f = serviert(x, g), id = g.platz; f.nerven = 1; let vorher = 0; for (let i = 0; i < 12 && !f.faellt; i++) { vorher = f.preis; klack(x, g); } laufe(x.k, 3, () => f.liegt); const preis = f.preis; laufe(x.k, liegt); x.fest.r = r; feilTun(x.k, x.s, id, 'wecken'); assert.equal(f.liegt, 0); assert.equal(g.fleck.art, 'sauce'); laufe(x.k, 6, () => !g.feil || (!f.auf && !g.g)); return { x, g, f, preis, vorher, id }; };
  { const { g, f, preis, vorher } = nach(0.9); assert.ok(g.feil); assert.ok(f.preis < preis && f.preis <= vorher && f.preis > vorher * 0.75, `der letzte Druck zählt nicht, und etwas hat er vergessen: ${f.preis}, vorher ${vorher}`); assert.equal(f.um, 1); assert.ok(schreck(f, f.am, F) > 0, 'er steht noch wackelig da'); }
  { const { x, g, f, preis } = nach(0.9, F.vergisst[1]); assert.ok(g.feil && f.preis < preis, 'er lag zu lange und weiss von nichts'); assert.equal(f.preis, GERICHTE[g.gericht].preis); assert.equal(x.e('vergessen').length, 1); }
  { const { x, g, vorher, id } = nach(F.satt / 2); assert.equal(g.feil, undefined); assert.ok(x.z.geld > 0 && x.z.geld <= vorher); assert.equal(g.zustand, 'geht'); assert.ok(x.z.gef[id].teller?.teile.length, 'und der Teller steht noch da'); assert.deepEqual([x.e('verkauft')[0].satt, x.e('verkauft')[0].teller, x.e('verkauft').length], [true, true, 1]); }
});
test('Drei Mal ist genug: Danach geht er heim, auch wenn man ihn weckt', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); x.fest.r = 0.9; for (let i = 0; i < F.genug; i++) { f.nerven = 0.1; klack(x, g); laufe(x.k, 3, () => f.liegt); laufe(x.k, F.ruht + 0.1); feilTun(x.k, x.s, g.platz, 'wecken'); laufe(x.k, 6, () => !g.feil || (!f.auf && !g.g)); } assert.equal(x.e('umgefallen').length, F.genug); assert.equal(x.e('heim').length, 1); assert.equal(x.z.geld, 0);
});
test('Je teurer der Teller, desto weiter fliegt er, und desto mehr Leute in der Schlange fallen mit', () => {
  const kegel = (preis) => {
    const x = kueche(), g = gast(x), f = serviert(x, g), [px, pz] = PLAN.SCHIENE.platz[g.platz], hinten = -Math.sin(PLAN.SCHIENE.blick); for (let i = 0; i < 6; i++) { const o = JSON.parse(JSON.stringify(g)); delete o.feil; Object.assign(o, { id: 'q' + i, zustand: 'ansteht', teller: null, platz: null, warten: 1e9, x: px + hinten * (0.95 + i * 0.8), z: pz + (i % 2) * 0.1, w: PLAN.SCHIENE.blick, liegt: 0 }); x.z.gaeste[o.id] = o; }
    f.grund = preis; f.mal = 1; f.preis = preis; f.nerven = 0.1; const alt = F.mal; klack(x, g); assert.equal(alt, F.mal); const wo = g.x; laufe(x.k, 4, () => x.e('umgefallen').length); const n = x.e('umgefallen')[0].n; laufe(x.k, 2); return { n, gefallen: x.e('kegel').length, weit: Math.abs(g.x - wo), still: x.e('stille')[0].dauer };
  };
  const wenig = kegel(9), viel = kegel(90); assert.ok(viel.n >= 4 && viel.n > wenig.n + 2, `${wenig.n} und ${viel.n}`); assert.ok(viel.gefallen >= 4); assert.ok(viel.weit > wenig.weit + 0.4, `${wenig.weit} m und ${viel.weit} m`); assert.ok(viel.still > wenig.still * 2); assert.equal(wucht(5, F), 0); assert.equal(wucht(500, F), 1);
});
test('Fällt einer um, kauft vor Schreck, wer gerade daneben vor seinem Teller steht: zum Doppelten, sofort', () => {
  const x = kueche('ausfahrt', { abend: 2 }), a = gast(x); x.k.plan.gast = 0; let b; laufe(x.k, 120, () => (b = Object.values(x.z.gaeste).find((o) => o !== a && o.zustand === 'wartet' && !o.feil))); assert.ok(b, 'zwei Gäste'); x.k.plan.gast = 1e9; for (const g of [a, b]) Object.assign(g, { figur: 'x', durst: false, geduld: 1e4, geduldMax: 1e4 }); serviert(x, a); const f = serviert(x, b); f.seit = x.z.t + 50; const preis = f.preis;
  a.feil.nerven = 0.1; klack(x, a); laufe(x.k, 3, () => x.e('verkauft').length); const v = x.e('verkauft')[0]; assert.deepEqual([v.g, v.n, v.mal], [b.id, preis * F.panik, F.panik]); assert.ok(b.panisch);
});
test('Wer zusieht, wie einer umfällt, vergisst die Zeit und bekommt Geduld zurück', () => {
  const x = kueche(), g = gast(x); x.k.plan.gast = 0; let b; laufe(x.k, 120, () => (b = Object.values(x.z.gaeste).find((o) => o !== g && o.zustand === 'wartet'))); assert.ok(b); b.geduldMax = 100; b.geduld = 40; const f = serviert(x, g); f.nerven = 0.1; klack(x, g); laufe(x.k, 3, () => x.e('umgefallen').length); assert.ok(b.geduld > 40 + F.schau[0] - 3, `${b.geduld}`); assert.ok(x.e('umgefallen')[0].schaut >= 1);
});
test('Kinder haben zwei Franken vierzig, und fallen nie um', () => {
  const x = kueche(), g = gast(x, F.kinder[0]), f = serviert(x, g); klack(x, g); assert.equal(f.preis, F.taschengeld); for (let i = 0; i < 9; i++) klack(x, g); assert.equal(f.faellt, 0); laufe(x.k, 4, () => x.e('verkauft').length); assert.equal(x.e('verkauft')[0].n, F.taschengeld);
});
test('Kurz vor Ladenschluss zählt jedes «Teurer!» doppelt', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g); x.z.t = 1e4; Object.assign(f, { seit: x.z.t + 0.4, nerven: 9 }); laufe(x.k, 0.1); assert.equal(x.e('ladenschluss').length, 1); klack(x, g); assert.equal(f.preis, Math.round(GERICHTE[g.gericht].preis * F.mal ** 2));
  const frisch = { ...f, mal: 1, schritt: F.mal, sprung: undefined }, stoss = (t, mal) => druck({ ...x.z, t }, { ...frisch, mal }).stoss, zwei = stoss(1, 1) + stoss(1, F.mal), einer = stoss(1e4, 1); assert.ok(einer < zwei, `Doppelt soll ein Geschenk sein: ${einer} statt ${zwei} für zwei einzelne`); assert.ok(einer > stoss(1, 1) * 1.5, 'gefährlich bleibt es');
});
test('Die einen sehen einem alles an, die andern gar nichts, und jeder hat jeden Tag etwa dieselben Nerven', () => {
  assert.ok(!F.stein.some((s) => F.mimose.includes(s)), 'niemand ist beides'); assert.equal(gesicht(F.stein[0], F), 'stein'); assert.equal(gesicht(F.mimose[0], F), 'mimose'); assert.equal(gesicht('sonst wer', F), null); for (const k of F.kinder) assert.equal(gesicht(k, F), null, k);
  const n = (figur, samen) => { const x = kueche('ausfahrt', { samen }), g = gast(x, figur); return serviert(x, g).nerven; }; for (const figur of ['camper', 'mantelmutter', 'chauffeur']) { const l = [3, 5, 8, 13].map((s) => n(figur, s)); assert.ok(Math.max(...l) - Math.min(...l) <= 0.21, `${figur}: ${l}`); }
});
test('Eine gute Ausrede macht aus der Panne eine Spezialität, eine schlechte erschreckt ihn', () => {
  for (const gut of [true, false]) { const x = kueche(), g = gast(x); x.s.hand = teller(g.gericht, { braun: 2.4, sauce: false }); x.k.servieren(g, x.s); const q = x.k.fragen.p0; assert.ok(q && g.feil.frage, 'erst will er etwas wissen'); const preis = g.feil.preis; laufe(x.k, 1); assert.equal(griff(g.feil, x.z.t), 0, 'solange greift er nicht'); x.k.befehl('p0', { t: 'name', i: gut ? q.richtig : (q.richtig + 1) % 3 }); assert.equal(g.feil.frage, false); if (gut) { assert.ok(g.feil.preis > preis); assert.equal(g.feil.schreck, 0); } else assert.ok(schreck(g.feil, x.z.t, F) > 15); }
});
test('Am Tisch und mit der Glocke wird genauso gefeilscht', () => {
  for (const ort of ['ochsen', 'huette', 'chilbi', 'mensa', 'zug', FINALE]) {
    const x = kueche(ort, { abend: 1 }); let g; laufe(x.k, 150, () => { for (const o of Object.values(x.z.gaeste)) if (o.zustand === 'bestellen') x.k.bestellen(o, x.s); return (g = Object.values(x.z.gaeste).find((o) => o.zustand === 'wartet' && !o.fest && !o.dienst && GERICHTE[o.gericht] !== undefined || (o.zustand === 'wartet' && !o.dienst && !['fondue', 'tomatensuppe', 'schoggitorte'].includes(o.gericht)))); });
    assert.ok(g, ort); amOrt(ort); const st = STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch]; assert.ok(st, ort); x.k.plan.gast = 1e9; Object.assign(g, { durst: false, geduld: 1e4, geduldMax: 1e4 }); g.teller = { art: 'teller', teile: [], sauce: [], gruen: [], salz: 0 }; g.zustand = 'schaut'; g.makel = []; g.kellner = 'p0';
    x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); x.k.fragen = {}; if (!g.feil) continue; g.feil.frage = false; g.feil.nerven = 5; const id = g.schiene && !g.sitzt ? g.platz : g.tisch, preis = g.feil.preis; assert.equal(feilGast(x.z, id), g, ort); feilTun(x.k, x.s, id, 'klack'); if (!g.feil.kind) assert.ok(g.feil.preis > preis, ort); laufe(x.k, 12, () => x.e('verkauft').length); assert.equal(x.e('verkauft').length, 1, ort); assert.equal(x.z.phase, 'abend');
  }
  amOrt(FINALE);
});
test('Wer nie etwas sagt, verdient am wenigsten, wer es übertreibt, kaum mehr; frech lohnt sich, und es fällt öfter jemand um', () => {
  // Drei Köche mit denselben Händen. scheu: sagt nie «Teurer!». frech: bis es zittert. gierig: immer weiter
  const schicht = (art, samen) => {
    const k = new Kueche({ r: zufall(samen * 977 + 11), senden: (an, m) => { if (m.t === 'e' && m.e === 'umgefallen') um++; } }); let um = 0, t = 0; k.beitreten('a', 'A', 0); k.einstellen({ stufe: 2 }); k.los(); const R = new Anfaenger(k, 'a'), z = k.z;
    while (z.phase === 'abend' && t < 700) { t += DT; R.schritt(DT); k.schritt(DT); if (art !== 'scheu') for (const g of Object.values(z.gaeste)) { const f = g.feil; if (!f || f.frage || f.faellt || f.auf) continue; const id = g.schiene && !g.sitzt ? g.platz : g.tisch; if (f.liegt) feilTun(k, z.sp.a, id, 'wecken'); else if (art === 'gierig' ? griff(f, z.t) > 0.05 : griff(f, z.t) > 0.55 && schreck(f, z.t, F) < 70 && !(f.um && f.n > 1)) feilTun(k, z.sp.a, id, 'klack'); } }
    return { geld: z.geld, um };
  }, summe = (art) => [1, 2, 3].map((s) => schicht(art, s)).reduce((a, b) => ({ geld: a.geld + b.geld, um: a.um + b.um })), scheu = summe('scheu'), frech = summe('frech'), gierig = summe('gierig');
  assert.ok(frech.geld > scheu.geld * 1.4, `frech ${frech.geld}, scheu ${scheu.geld}`); assert.ok(gierig.geld < frech.geld * 0.85, `gierig ${gierig.geld}, frech ${frech.geld}`); assert.equal(scheu.um, 0); assert.ok(frech.um >= 3, `${frech.um} umgefallen`);
});
test('Solange er liegt, vergisst er den Preis: Er sinkt mit jeder Sekunde bis auf das, was auf der Karte steht', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g), karte = GERICHTE[g.gericht].preis; f.nerven = 1; let vorher = 0; for (let i = 0; i < 12 && !f.faellt; i++) { vorher = f.preis; klack(x, g); } assert.ok(vorher > karte * 1.8); laufe(x.k, 3, () => f.liegt); assert.ok(nochWert(f, x.z.t, F) <= vorher && nochWert(f, x.z.t, F) < f.preis, 'was ihn umgehauen hat, zählt nicht');
  const l = []; for (let i = 0; i < 8; i++) { l.push(nochWert(f, x.z.t, F)); laufe(x.k, 0.95); } for (let i = 1; i < l.length; i++) assert.ok(l[i] <= l[i - 1], l.join(' ')); assert.ok(l[2] < vorher && l[2] > karte, l.join(' ')); assert.equal(l.at(-1), karte, l.join(' '));
});
test('Zu früh geweckt zählt auch: Auf dem Knopf steht, dass die Sauce unterwegs ist, und er steht auf, sobald er kann. Wer nur weiterhämmert, sieht ihn trotzdem eine Weile liegen', () => {
  for (const [ab, wach] of [[F.ruht * 0.7, true], [F.ruht * 0.2, false]]) { const x = kueche(), g = gast(x), f = serviert(x, g); f.nerven = 1; for (let i = 0; i < 12 && !f.faellt; i++) klack(x, g); laufe(x.k, 3, () => f.liegt); laufe(x.k, ab); const knopf = () => aktionen(x.z, Object.assign(x.s, { x: STATIONEN[g.platz].x - 0.7, z: STATIONEN[g.platz].z }), g.platz)[0].text; assert.equal(knopf(), F.wecken); feilTun(x.k, x.s, g.platz, 'wecken'); assert.ok(f.liegt); assert.equal(knopf(), F.kommt); laufe(x.k, F.ruht * 1.1 - ab); assert.equal(!f.liegt, wach, `nach ${ab} s`); laufe(x.k, F.ruht * 0.6); assert.ok(!f.liegt, 'spätestens jetzt'); assert.equal(x.e('geweckt').length, 1); }
});
test('Jeder Druck macht ihn verschieden viel teurer, der Knopf sagt es vorher, und ein grosser Sprung erschreckt mehr als ein kleiner', () => {
  const x = kueche(), g = gast(x), f = serviert(x, g, undefined, true), l = []; f.nerven = 99; for (let i = 0; i < 14; i++) { const soll = teurer(x.z, f), s = f.schritt; l.push(s); assert.ok(s >= F.mal ** F.streut[0] - 1e-3 && s <= F.mal ** F.streut[1] + 1e-3, s); klack(x, g); assert.equal(f.preis, soll); } assert.ok(Math.max(...l) - Math.min(...l) > 0.15, l.join(' '));
  const stoss = (u) => { const y = kueche(), h = gast(y), q = serviert(y, h, undefined, true); q.nerven = 1; q.schritt = F.mal ** F.streut[u]; klack(y, h); return q.schreck; }; assert.ok(stoss(0) < stoss(1) * 0.6);
});
test('«BUH!» hinter einem Gast: Vor seinem Teller sagt er vor Schreck zu allem Ja und erschrickt mehr, die andern hüpfen nur, und gleich nochmals wirkt es nicht', () => {
  const x = kueche('ausfahrt', { n: 2 }), g = gast(x), f = serviert(x, g), o = x.z.sp.p1; f.nerven = 1.2; Object.assign(o, { raum: 's', x: g.x + 0.9, z: g.z + 0.5 }); const alt = f.preis; x.k.erschrecken(o); assert.equal(f.preis, Math.round(alt * F.mal)); assert.equal(x.e('buhGast').length, 1); assert.equal(griff(f, x.z.t), 0, 'die Hand zuckt zurück');
  { const y = kueche(), h = gast(y), q = serviert(y, h); q.nerven = 1.2; klack(y, h); assert.ok(f.schreck > q.schreck * 1.4, `${f.schreck} gegen ${q.schreck}`); } laufe(x.k, 3.2); const n = f.preis; x.k.erschrecken(o); assert.equal(f.preis, n, 'kurz danach kennt er das'); Object.assign(o, { x: g.x + 4 }); x.k.uhr += 9; x.z.t += 9; f.seit = x.z.t; x.k.erschrecken(o); assert.equal(f.preis, n, 'von weit weg hört er es nur');
  const y = kueche('ausfahrt', { n: 2 }), h = gast(y); Object.assign(y.z.sp.p1, { raum: 's', x: h.x + 1, z: h.z }); const sterne = y.z.sterne, geduld = h.geduld; y.k.erschrecken(y.z.sp.p1); assert.equal(y.e('buhGast').length, 1); assert.deepEqual([y.z.sterne, h.geduld, y.z.geld], [sterne, geduld, 0], 'es kostet nichts und bringt nichts, ausser einem Hüpfer');
});
test('Sprüche: Solange noch etwas anderes da ist, sagt niemand dasselbe zweimal', () => { const { k } = kueche(); for (const l of [F.sagt[0], F.sagt[4], F.vergessenSagt]) { for (let runde = 0; runde < 3; runde++) { const da = Array.from({ length: l.length - (runde ? 1 : 0) }, () => k.wahl(l)); assert.equal(new Set(da).size, da.length, da.join(' | ')); } } });
test('Die Farbe des Zettels lügt nicht: Was droht, ist das, was der nächste Druck bei gewöhnlichen Nerven und an einem gewöhnlichen Tag anrichtet', () => {
  for (const spaet of [false, true]) for (const frei of [false, true]) {
    const x = kueche(), g = gast(x); if (spaet) x.z.t = datenVon('ausfahrt').ABEND.dauer - 5; const f = serviert(x, g, undefined, frei); f.nerven = 1; f.seit = x.z.t + 99; x.k.r = () => 0.5;
    for (let i = 0; i < 12 && !f.faellt; i++) { const vorher = droht(x.z, f, x.z.t); klack(x, g); assert.ok(Math.abs(f.schreck - vorher) < 0.02, `${i + 1}. Druck${spaet ? ', kurz vor Ladenschluss' : ''}: ${f.schreck} statt ${vorher}`); assert.equal(!!f.faellt, vorher >= 100); f.seit = x.z.t + 99; }
    assert.ok(f.faellt);
  }
});
test('Weiss und Gelb halten, Orange meistens, und Rot ist eine Wette: Sicher weiss es niemand', () => {
  const um = [0, 0, 0, 0], mal = [0, 0, 0, 0]; for (let samen = 1; samen < 90; samen++) {
    const x = kueche(), g = gast(x); let s = samen ** 3 * 97 + 5; x.k.r = () => (s = (s * 16807) % 2147483647) / 2147483647; const f = serviert(x, g, undefined, true); f.nerven = F.nerven[0] + (F.nerven[1] - F.nerven[0]) * x.k.r();
    for (let i = 0; i < 14 && !f.faellt; i++) { f.seit = x.z.t + 99; laufe(x.k, 0.4 + 1.4 * x.k.r()); const d = droht(x.z, f, x.z.t), c = d > 94 ? 3 : d > 72 ? 2 : d > 48 ? 1 : 0; klack(x, g); mal[c]++; if (f.faellt) um[c]++; }
  }
  const wie = um.map((n, i) => n / Math.max(1, mal[i])); assert.equal(wie[0], 0); assert.ok(wie[1] < 0.03, `gelb ${wie[1]}`); assert.ok(wie[2] > 0.01 && wie[2] < 0.35, `orange ${wie[2]}`); assert.ok(wie[3] > 0.5 && wie[3] < 0.93, `rot ${wie[3]}`);
});
