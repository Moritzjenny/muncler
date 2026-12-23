// Gekocht wird von Hand: Schneiden, braten, rühren, schöpfen, anrichten und abwaschen sind Minispiele, und zwar immer. Einen Knopf, der eines davon überspringt, gibt es nirgends.
// Abgekürzt ist nur das Laufen: zwei Stück auf einmal aus dem Vorrat, genau eine Portion auf den Teller, die Zitrone im Vorbeigehen, das Geschirr vom Tisch daneben.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ZUTATEN, GAR } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, PLAN } from '../src/gemeinsam/grundriss.js';
import { aktionen, MAX_TEILE } from '../src/gemeinsam/aktionen.js';
import { LEITER, regeln } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, zerteilen, koerper } from '../src/gemeinsam/form.js';
import { griff } from '../src/gemeinsam/flink.js';
import { fachMitte } from '../src/gemeinsam/tablett.js';
import { aufgaben, hinweis } from '../src/gemeinsam/hinweis.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter } from './hilfe/roboter.mjs';
import { STUFE, laufe, hin, knoepfe, bietet, text, druecke, tu, stueck, zerhackt, fein, gar, teller, abend, still, mitGast, neueNr } from './hilfe/handgriff.mjs';

const SCHNELL = { brett: ['zack'], pfanne: ['wenden', 'schlagen', 'druecken'], topf: ['ruehren'], spuele: ['waschen'], pass: ['drauf', 'schoepfen'], beleg: ['belegen'], kuchen: ['abschneiden'] };      // diese Knöpfe übersprangen das Minispiel
const roh = (zutat, n) => zerhackt(zutat, n), zu = (k, m = {}) => k.befehl('p0', { t: 'mini', an: false, ...m });
/** Wie im Minispiel: ein gerader Schnitt durch jedes Stück auf dem Brett */
const schnitt = (k, id, w = 0) => { const g = k.z.gef[id], n = [Math.cos(w), 0, Math.sin(w)], teile = []; for (const st of g.teile) { const m = koerper(st).mitte, t = zerteilen(st, n, n[0] * (st.p[0] + m[0]) + n[2] * (st.p[2] + m[2])); if (t) t[1].i = neueNr(); for (const x of t || [st]) teile.push({ i: x.i, von: st.i, s: x.s, p: x.p, q: x.q }); } k.befehl('p0', { t: 'stand', z: id, schnitt: true, teile }); };

// ---------- An jedem Ort ----------
for (const o of LEITER) test(`Von Hand: ${o.id}: Kein Knopf überspringt ein Minispiel, kein Text spricht noch davon, und was der Pfeil will, geht auch`, () => {
  assert.equal(regeln(o.id).flink, false); let knoepfe = 0, minis = 0; const falsch = new Set();
  class Zeuge extends Roboter {
    schritt(dt) {
      const z = this.k.z, s = this.s; super.schritt(dt); if (s?.mini && s.mini !== this.vorher) minis++; this.vorher = s?.mini; if ((this.uhr = (this.uhr || 0) - dt) > 0 || z.phase !== 'abend' || !s || s.mini) return; this.uhr = 0.5;
      for (const id in STATIONEN) if (STATIONEN[id].raum === s.raum) for (const a of aktionen(z, s, id)) { knoepfe++; if (SCHNELL[STATIONEN[id].art]?.includes(a.a) || /ZACK|Von Hand|von Hand/.test(a.text)) falsch.add(`${id}: ${a.a} «${a.text}»`); }
      for (const x of aufgaben(z, s)) { if (/ZACK|Von Hand|von Hand/.test(x.text)) falsch.add(`Pfeil: ${x.ziel} ${x.a} «${x.text}»`); const l = STATIONEN[x.ziel] ? aktionen(z, { ...s, raum: STATIONEN[x.ziel].raum }, x.ziel).map((a) => a.a) : [x.a]; if (!l.includes(x.a)) falsch.add(`Pfeil: ${x.ziel} ${x.a} gibt es nicht (${l})`); }
    }
  }
  const { ende } = spiele(2, 1, 4711, Zeuge, { stufe: STUFE[o.id] + (o.abende > 1 ? 1 : 0) }); assert.deepEqual([...falsch].slice(0, 5), []); assert.ok(knoepfe > 500, `${knoepfe} Knöpfe gesehen`); assert.ok(minis >= 6, `${minis} Minispiele`); assert.ok(ende.bedient > ende.gegangen);
});

// ---------- Schneiden ----------
test('Brett: Zwei Kartoffeln trägt man hin, sie liegen nebeneinander, und schneiden muss man selbst; danach nimmt man beide Portionen', () => {
  const { k, z, s } = mitGast(1, 'portion'), g = z.gef.brett1; assert.equal(griff(z, 'kartoffel'), 2); assert.match(text(k, 'kartoffel', 'nehmen'), /^2 /); tu(k, 'kartoffel', 'nehmen'); assert.equal(s.hand.teile.length, 2);
  const l = knoepfe(k, 'brett1'); assert.deepEqual([l[0].a, l[0].text], ['hand', 'Kartoffeln schneiden']); druecke(k, 'brett1', 'hand'); assert.equal(s.mini, 'brett1'); assert.equal(g.wer, 'p0'); assert.equal(s.hand, null); assert.equal(g.teile.length, 2); assert.ok(g.teile.every((t) => !t.s.length), 'noch ganz');
  schnitt(k, 'brett1'); assert.equal(g.teile.length, 4, 'eine Klinge trifft beide'); schnitt(k, 'brett1', 1.5); schnitt(k, 'brett1', 0.8); assert.ok(g.teile.length >= 12, `${g.teile.length} Stücke`); zu(k); assert.equal(s.mini, null); assert.equal(g.wer, null); assert.equal(s.hand, null);
  assert.equal(bietet(k, 'brett1')[0], 'nehmen', 'zwei Portionen haben im Korb Platz, und mehr liegt nicht da'); assert.ok(bietet(k, 'brett1').includes('mini')); tu(k, 'brett1', 'nehmen'); assert.ok(s.hand.teile.length >= 6); assert.ok(bietet(k, 'fritteuse').includes('ablegen'));
});
test('Brett: Mit leeren Händen schneidet man weiter, was dort liegt; ist es voll, geht es am anderen weiter, und der Pfeil sagt es', () => {
  const { k, z, s, gast } = mitGast(STUFE.cuisine, 'pfanne'); z.gef.brett1.teile = [neuesStueck(neueNr(), 'karotte', 0)]; assert.deepEqual([bietet(k, 'brett1')[0], text(k, 'brett1', 'mini')], ['mini', 'Karotte schneiden']); tu(k, 'brett1', 'mini'); assert.equal(s.mini, 'brett1'); zu(k);
  z.gef.brett1.teile = [...roh('kartoffel', 3).slice(0, 23), neuesStueck(neueNr(), 'zwiebel', 0)]; s.hand = { art: 'stuecke', teile: [neuesStueck(neueNr(), 'karotte', 0)] }; assert.ok(!bietet(k, 'brett1').includes('hand'), 'da hat kein Schnitt mehr Platz'); assert.ok(bietet(k, 'brett2').includes('hand'));
  s.hand = null; z.gef.pfanne1.teile = roh('karotte', 1).map((t) => ({ ...t, ...gar })); z.gef.pfanne2.teile = roh('kartoffel', 1).map((t) => ({ ...t, ...gar })); hin(k, 'brett1'); const h = hinweis(z, s); assert.equal(gast.gericht, 'pfanne'); assert.equal(h.ziel, 'brett1'); assert.match(h.a, /^nehmen/); assert.match(h.text, /Das Brett ist voll: Zwiebel aufs andere/);
});
test('Vorrat: Nirgends greift man mehr als zwei zum Schneiden: Mehr Stücke haben auf dem Brett keinen Platz', () => {
  for (const o of LEITER) { const { z } = abend(STUFE[o.id]); for (const x in ZUTATEN) if (!ZUTATEN[x].portion) { assert.ok(griff(z, x) <= 2, `${o.id}: ${x}`); } }
});

// ---------- Braten, rühren ----------
test('Pfanne: Wenden muss man selbst, im Minispiel; ist es gar, kommt eine Portion auf den Teller', () => {
  const { k, z, s } = mitGast(1, 'schnipo'), p = z.gef.pfanne1; tu(k, 'schnitzel', 'nehmen'); tu(k, 'pfanne1', 'ablegen'); laufe(k, 40, () => p.teile.every((t) => Math.max(...t.b) > GAR.wenden)); const vorher = p.teile.map((t) => [...t.q]); assert.ok(!bietet(k, 'pfanne1').includes('wenden')); assert.equal(bietet(k, 'pfanne1')[0], 'mini'); assert.equal(text(k, 'pfanne1', 'mini'), 'Braten');
  laufe(k, 2); assert.deepEqual(p.teile.map((t) => [...t.q]), vorher, 'von selbst dreht sich nichts'); druecke(k, 'pfanne1', 'mini'); assert.equal(s.mini, 'pfanne1'); zu(k); p.teile = [stueck('schnitzel')]; assert.equal(bietet(k, 'pfanne1')[0], 'tellern');
});
test('Topf: Wer rührt, dem geht die Platte nicht aus, auch wenn schon alles gar ist; danach hält sie warm', () => {
  const { k, z, s } = mitGast(STUFE.zug, 'tomatensuppe'), t = z.gef.topf1; t.teile = zerhackt('tomate', 2, { k: 0.95 }); t.hitze = 2; t.warm = 1; druecke(k, 'topf1', 'mini'); assert.equal(s.mini, 'topf1'); laufe(k, 3); assert.equal(t.hitze, 2, 'er rührt noch'); zu(k); laufe(k, 1); assert.equal(t.hitze, 0); assert.equal(t.warm, 2);
  druecke(k, 'topf1', 'mini'); assert.equal(t.hitze, 2, 'wer wieder rührt, dreht wieder auf'); zu(k);
});
test('Topf: Ist er so voll, dass für das Fehlende kein Platz mehr ist, rät der Pfeil, etwas herauszunehmen', () => {
  const { k, z, s } = mitGast(STUFE.cuisine, 'eintopf', 'fein'), t = z.gef.topf; t.teile = roh('karotte', 6).slice(0, MAX_TEILE - 2).map((x) => ({ ...x, k: 0.95 })); assert.equal(t.teile.length, MAX_TEILE - 2); t.hitze = 2; z.gef.brett1.teile = roh('kartoffel', 2); z.gef.brett2.teile = roh('zwiebel', 3); hin(k, 'topf'); const h = hinweis(z, s); assert.equal(h.ziel, 'topf'); assert.match(h.text, /Der Topf ist voll: Karotte herausnehmen/); assert.ok(bietet(k, 'topf').includes(h.a));
});

// ---------- Anrichten ----------
test('Pass: Mit dem Teller in der Hand stellt ein Druck ihn hin und öffnet das Anrichten; Sauce kommt keine von allein', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'); s.hand = teller(zerhackt('kartoffel', 1, gar)); const pass = gast.platz, l = knoepfe(k, pass); assert.ok(!l.some((x) => x.a === 'drauf')); assert.equal(l[0].a, 'hand'); assert.match(l[0].text, /^Anrichten: Ketchup/); hin(k, pass); laufe(k, 1); assert.equal(s.hand.sauce.length, 0, 'im Vorbeigehen passiert nichts');
  druecke(k, pass, 'hand'); assert.equal(s.mini, pass); assert.equal(s.hand, null); assert.equal(z.gef[pass].teller.teile.length, 8); zu(k, { fertig: true, fuer: gast.id }); assert.equal(z.gef[pass].teller.fertig, true); assert.ok(bietet(k, pass).includes('nehmen'));
});
test('Pass: Ein Teller, den man fertig gemeldet hat, geht hinaus, wie er ist: Der Pfeil will dann keine Sauce mehr', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'), g = z.gef[gast.platz]; g.teller = { ...teller(zerhackt('kartoffel', 1, gar)), fuer: gast.id }; hin(k, gast.platz); assert.equal(hinweis(z, s).a, 'mini'); g.teller.fertig = true; assert.equal(hinweis(z, s).a, 'reichen'); druecke(k, gast.platz, 'reichen'); assert.notEqual(gast.zustand, 'wartet');
});
test('Pass: Ist er voll und dem Teller in der Hand fehlt noch etwas, sagt der Pfeil, woran es liegt', () => {
  for (const [stufe, gericht] of [[STUFE.cuisine, 'pommes'], [STUFE.ausfahrt, 'portion']]) {
    const { k, z, s, gast } = mitGast(stufe, gericht); for (const id of PLAN.PASS) z.gef[id].teller = teller([]); s.hand = teller(Array.from({ length: 8 }, () => stueck('kartoffel', { s: roh('kartoffel', 1)[0].s, k: 1, b: gar.b }))); hin(k, 'brett1'); const h = hinweis(z, s, null); assert.ok(h, gericht); assert.match(h.text, /Der Pass ist voll/, `${gericht}: ${h.text}`);
    z.gef[PLAN.PASS.find((id) => id !== gast.platz)].teller = null; assert.match(hinweis(z, s, null).text, /Anrichten|abstellen/, 'ist Platz, wird angerichtet');
  }
});
test('Mensa: Schöpfen ist der erste Knopf, mit der Kelle in der eigenen Hand', () => {
  const { k, z, s, gast } = mitGast(STUFE.mensa, 'menu1'), id = gast.platz; ['stock', 'erbse', 'hackball'].forEach((x, i) => { z.gef[PLAN.SCHALEN[i]].schale = { zutat: x, n: 9, k: 0.95, b: 0.3 }; }); z.gef[id].teller.teile = []; assert.deepEqual(bietet(k, id), ['mini']); druecke(k, id, 'mini'); assert.equal(s.mini, id); laufe(k, 3); assert.equal(z.gef[id].teller.teile.length, 0, 'von selbst schöpft nichts');
});
test('Mensa: Ist alles auf dem Tablett, schiebt ein Druck es hinüber; fehlt noch etwas, steht das Schöpfen zuerst', () => {
  for (const [weg, erster] of [[null, 'hinueber'], ['erbse', 'mini']]) {
    const { k, z, s, gast } = mitGast(STUFE.mensa, 'menu1'), id = gast.platz, F = { stock: 0, erbse: 1, hackball: 2 }; ['stock', 'erbse', 'hackball'].forEach((x, i) => { z.gef[PLAN.SCHALEN[i]].schale = { zutat: x, n: x === weg ? 0 : 9, k: 0.95, b: 0.3 }; });
    z.gef[id].teller.teile = [['stock', 1], ['erbse', 7], ['hackball', 3]].filter(([x]) => x !== weg).flatMap(([x, n]) => Array.from({ length: n }, (_, i) => stueck(x, { p: [fachMitte(F[x])[0] + (i % 3) * 0.02, 0.02, fachMitte(F[x])[1] + Math.floor(i / 3) * 0.02] })));
    assert.equal(bietet(k, id)[0], erster); if (weg) { assert.equal(bietet(k, id)[1], 'hinueber'); assert.match(text(k, id, 'hinueber'), /^Ohne Erbsen/); continue; }
    hin(k, id); assert.deepEqual([hinweis(z, s, null).ziel, hinweis(z, s, null).a], [id, 'hinueber'], 'das sagt auch der Pfeil'); druecke(k, id, 'hinueber'); laufe(k, 0.5); assert.equal(s.mini, null); assert.equal(z.gef[id].teller, null); assert.equal(gast.zustand, 'schaut'); assert.deepEqual([...gast.makel], []);
  }
});

// ---------- Abwaschen ----------
test('Spüle: Schmutzige Teller stellt man hin, sauber werden sie erst im Minispiel, einer nach dem andern', () => {
  const { k, z, s } = abend(1); still(k); const g = z.gef.spuele; s.hand = { art: 'teller', dreckig: true, anzahl: 3, teile: [], sauce: [] }; z.stapel = 0; assert.equal(text(k, 'spuele', 'abstellen'), 'In die Spüle'); tu(k, 'spuele', 'abstellen'); laufe(k, 4); assert.equal(g.schmutzig, 3); assert.equal(z.stapel, 0, 'von selbst wäscht nichts');
  assert.deepEqual(bietet(k, 'spuele'), ['mini']); assert.match(text(k, 'spuele', 'mini'), /3 Teller abwaschen/); druecke(k, 'spuele', 'mini'); for (let i = 0; i < 2; i++) { laufe(k, 1); k.befehl('p0', { t: 'sauber' }); } assert.equal(g.schmutzig, 1); assert.equal(z.stapel, 2); zu(k); assert.equal(g.wer, null);
});
test('Spüle: Was man vom Boden gewaschen hat, nimmt man gleich mit; liegt dort doch etwas den Tellern im Weg, zeigt der Pfeil darauf', () => {
  const { k, z, s } = mitGast(STUFE.cuisine, 'pfanne'), g = z.gef.spuele; s.hand = { art: 'stuecke', teile: roh('karotte', 1).map((t) => ({ ...t, d: 1 })) }; const n = s.hand.teile.length; assert.deepEqual(bietet(k, 'spuele'), ['ablegen']); tu(k, 'spuele', 'ablegen'); assert.equal(s.mini, 'spuele'); assert.equal(g.teile.length, n); laufe(k, 1); k.befehl('p0', { t: 'sauber', teile: true }); assert.ok(g.teile.every((t) => t.d === 0)); zu(k); assert.equal(s.hand?.teile.length, n, 'gleich in der Hand'); assert.equal(g.teile.length, 0);
  s.hand = null; g.teile = roh('karotte', 1); g.schmutzig = 3; z.stapel = 0; hin(k, 'spuele'); const l = aufgaben(z, s).filter((x) => x.ziel === 'spuele'); assert.equal(l[0]?.a, 'nehmen'); assert.match(l[0].text, /Karotte aus der Spüle/); tu(k, 'spuele', 'nehmen'); s.hand = null; assert.ok(bietet(k, 'spuele').includes('mini'));
});

// ---------- Der Weg ----------
test('Der goldene Pfeil: eine Portion Pommes sind sieben Handgriffe und zwei Minispiele, und die zweite Portion ist auch schon im Korb', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'), wege = []; let alt = null;
  for (let i = 0; i < 30 * 200 && gast.zustand === 'wartet'; i++) {
    if (s.mini) { const id = s.mini; if (id.startsWith('brett')) for (const w of [0, 1.5, 0.8]) { schnitt(k, id, w); laufe(k, 0.2); } zu(k, { fertig: !id.startsWith('brett'), fuer: gast.id }); }
    if (i % 15 === 0) { const h = hinweis(z, s, alt); alt = h; if (h) { hin(k, h.ziel); wege.push(`${h.ziel}:${h.a}`); k.befehl('p0', { t: 'tun', z: h.ziel, a: h.a }); } } k.schritt(1 / 30);
  }
  assert.deepEqual(wege.map((x) => x.split(':')[1]), ['nehmen', 'hand', 'nehmen', 'ablegen', 'tellern', 'hand', 'reichen'], wege.join(', ')); assert.ok(z.gef.fritteuse.teile.length >= 5, 'und für den Nächsten ist schon alles im Korb');
});
test('Von Hand: Wer mit voller Wucht schneidet, dem springt ein Stück vom Brett: einem Kollegen an den Kopf, in eine Pfanne oder auf den Boden, und keines verschwindet', () => {
  const wohin = { klatsch: 0, treffer: 0, aufschlag: 0, gefangen: 0 };
  for (const o of LEITER.filter((x) => x.id !== 'mensa' && x.id !== 'hochzeit')) for (let samen = 1; samen <= 24; samen++) {      // in der Mensa und an der Hochzeit wird nichts geschnitten
    const { k, z, e, aus } = abend(STUFE[o.id], 2, samen * 77), id = PLAN.BRETTER[0], kollege = z.sp.p1; still(k); hin(k, id); Object.assign(kollege, { raum: 'k', x: z.sp.p0.x + 1.3, z: z.sp.p0.z, hand: samen % 2 ? teller() : null });
    z.gef[id].teile = roh('kartoffel', 1); const n = z.gef[id].teile.length, weg = z.gef[id].teile[3]; k.befehl('p0', { t: 'mini', z: id, an: true }); assert.equal(z.sp.p0.mini, id); aus.length = 0; k.befehl('p0', { t: 'weg', i: weg.i, springt: true });
    assert.equal(z.gef[id].teile.length, n - 1); assert.equal(e('wurf').length, 1); assert.equal(e('wurf')[0].springt, true); assert.equal(k.fluege.length, 1); laufe(k, 3, () => !k.fluege.length); assert.equal(k.fluege.length, 0, 'es kommt irgendwo an');
    const art = e('streich').some((m) => m.art === 'klatsch') ? 'klatsch' : ['treffer', 'gefangen', 'aufschlag'].find((x) => e(x).length); assert.ok(art, `${o.id} ${samen}: Wo ist es geblieben? ${aus.map((m) => m.e)}`); wohin[art]++;
    const ueberall = [...Object.values(z.gef).flatMap((g) => g.teile || []), ...Object.values(z.boden).flatMap((b) => b.ding.teile || []), ...Object.values(z.sp).flatMap((s) => s.hand?.teile || [])].filter((t) => t.i === weg.i).length; if (!e('treffer').some((m) => STATIONEN[m.z]?.art === 'muell')) assert.equal(ueberall, 1, `${o.id} ${samen}: ${art}`); assert.equal(z.sterne, k.z.sterne);
  }
  assert.ok(wohin.klatsch + wohin.gefangen >= 25, `Kollegen: ${JSON.stringify(wohin)}`); assert.ok(wohin.treffer >= 15, `Gefässe: ${JSON.stringify(wohin)}`); assert.ok(wohin.aufschlag >= 15, `Boden: ${JSON.stringify(wohin)}`); amOrt('cuisine');
});
// ---------- Wer sehr fein schneidet ----------
/** Der Blechkoch folgt dem Pfeil, bis der Teller beim Gast ist. Ergebnis: Sekunden, und was er auf dem Weg getan hat */
const bisServiert = (m, sek) => { const { k, z, s, gast } = m, R = new Roboter(k, 'p0', { kennt: true }), weg = [], t0 = z.t; let alt = ''; for (let i = 0; i < sek * 30 && z.gaeste[gast.id] && gast.zustand === 'wartet'; i++) { const h = hinweis(z, s, R.ziel), sig = h ? `${h.ziel} ${h.text}` : ''; if (h && sig !== alt) weg.push(sig); alt = sig || alt; R.schritt(1 / 30); k.schritt(1 / 30); } return { sek: z.t - t0, weg, da: gast.zustand !== 'wartet' }; };
for (const [ort, gericht, was] of [['cuisine', 'pfanne', { brett1: 'kartoffel', brett2: 'karotte', pfanne1: 'zwiebel' }], ['cuisine', 'eintopf', { topf: 'karotte', brett1: 'kartoffel', brett2: 'zwiebel' }], ['cuisine', 'suppe', { topf: 'tomate', brett1: 'karotte', brett2: 'zwiebel' }]]) test(`Fein geschnitten: ${gericht} aus drei Zutaten zu je 14, 22 oder 25 Stücken kommt ohne Umwege auf den Teller`, () => {
  for (const n of [14, 22, 25]) { const m = mitGast(STUFE[ort], gericht), { k, z } = m; for (const [id, x] of Object.entries(was)) { z.gef[id].teile = fein(x, n, gar); if ('hitze' in z.gef[id]) z.gef[id].hitze = 0; } z.stapel = 4; hin(k, 'teller'); const a = bisServiert(m, 40); assert.ok(a.da, `${n} Stücke: ${a.weg.slice(-6).join(' | ')}`); assert.ok(a.weg.length <= 9, `${n} Stücke: ${a.weg.join(' | ')}`); }
});
test('Fein geschnitten: Ist auf beiden Brettern kein Schnitt mehr möglich, räumt der Pfeil weg, was daneben liegt und niemand bestellt hat', () => {
  const m = mitGast(STUFE.cuisine, 'pfanne', 'fein'), { k, z, gast } = m; z.stapel = 4; gast.teile = [['kartoffel', 8], ['karotte', 8], ['zwiebel', 6]].map(([x, n]) => ({ z: x, art: 'gebraten', stuecke: n, hoechst: 0.22 })); z.gef.pass1.teller = teller([...fein('kartoffel', 8, gar), ...fein('karotte', 8, gar)]);
  z.gef.brett1.teile = [...fein('kartoffel', 22), ...fein('zwiebel', 4)]; z.gef.brett2.teile = fein('karotte', 22); hin(k, 'brett1'); const a = bisServiert(m, 90); assert.ok(a.da, a.weg.slice(-8).join(' | ')); assert.ok(a.weg.some((x) => /^brett1 .*wegräumen$/.test(x)), a.weg.join(' | ')); assert.ok(a.weg.length <= 16, a.weg.join(' | '));
});
test('Fein geschnitten: Liegt ein ganzes Brett voll Kartoffel da, zählt zuerst, was klein genug ist; reicht das nicht, kommt der Haufen weg, statt von Brett zu Brett zu wandern', () => {
  const klein = fein('kartoffel', 48).sort((a, b) => koerper(a).anteil - koerper(b).anteil), halb = () => fein('kartoffel', 2)[0];
  { const m = mitGast(STUFE.ochsen, 'roestinature'), { k, z } = m; z.stapel = 4; z.gef.brett1.teile = [halb(), ...fein('kartoffel', 25)]; hin(k, 'brett1'); assert.match(hinweis(z, z.sp.p0).text, /vom Brett nehmen/); const a = bisServiert(m, 90); assert.ok(a.da, a.weg.slice(-6).join(' | ')); }
  { const m = mitGast(STUFE.ochsen, 'roestinature'), { k, z } = m; z.stapel = 4; z.gef.brett1.teile = [halb(), ...klein.slice(0, 24)]; hin(k, 'brett1'); assert.match(hinweis(z, z.sp.p0).text, /kein Schnitt mehr/); const a = bisServiert(m, 100); assert.ok(a.da, a.weg.slice(-6).join(' | ')); assert.ok(a.weg.length <= 18, a.weg.join(' | ')); }
});
test('Der Pfeil geht nicht im Kreis: Fertiges neben Rohem auf demselben Brett, und die Beilage kommt nicht zuerst auf einen leeren Teller, wenn der Pass voll ist', () => {
  { const m = mitGast(STUFE.ochsen, 'roestiwurst'), { k, z } = m; z.stapel = 4; z.gef.brett1.teile = [stueck('kartoffel', { k: 0, b: [0, 0, 0, 0, 0, 0] }), stueck('roesti'), stueck('roesti')]; z.gef.brett2.teile = [stueck('wurst')]; hin(k, 'brett1'); const a = bisServiert(m, 40); assert.ok(a.da, a.weg.slice(-6).join(' | ')); assert.ok(a.weg.length <= 5, a.weg.join(' | ')); }
  { const m = mitGast(8, 'magronen'), { k, z, s } = m; z.stapel = 4; for (const id of PLAN.PASS) z.gef[id].teller = teller([stueck('wurst')]); z.gef.brett1.teile = [...Array.from({ length: 6 }, () => stueck('hoernli')), ...zerhackt('kartoffel', 1, gar)]; s.hand = teller(); hin(k, 'brett1'); assert.equal(hinweis(z, s).ziel, 'brett1'); const a = bisServiert(m, 40); assert.ok(a.da, a.weg.slice(-6).join(' | ')); assert.ok(a.weg.length <= 6, a.weg.join(' | ')); }
});
for (const [stufe, n, samen] of [[15, 4, 101], [15, 2, 528], [15, 3, 8657]]) test(`Von Hand: Finale zu ${n === 2 ? 'zweit' : n === 3 ? 'dritt' : 'viert'}, Samen ${samen}: Volle Bretter, volle Töpfe und Reste in den Pfannen halten niemanden auf`, () => {
  const { k, hang, ende, R } = spiele(n, 7, samen, Roboter, {}); assert.ok(stufe && k.z.ort === 'cuisine'); assert.deepEqual(hang, []); assert.equal(k.z.phase, 'ende'); assert.ok(ende.gegangen <= 1, `${ende.gegangen} gegangen`); assert.ok(ende.bedient >= 4 * n + 3, `bedient ${ende.bedient}`); const h = hinUndHer(R); assert.ok(h.length <= 4, h.slice(0, 4).join(', ')); assert.ok(Object.values(k.z.gef).every((g) => (g.teile?.length || 0) <= MAX_TEILE)); amOrt('cuisine');
});
