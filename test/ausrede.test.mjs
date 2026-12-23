// Versuch 4 «Das war nur der Zug» (src/gemeinsam/proben/ausrede.js): Fragen, Ausreden, die wahr werden, Bedienen, Umfallen, Schlussminute, Schlussfrage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN, PLAN, amOrt, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen } from '../src/gemeinsam/aktionen.js';
import { koerper } from '../src/gemeinsam/form.js';
import { W, AUSREDEN, ANTWORTEN, WELT, ARBEIT, ist, hungrig, mangel, moegliche, bahnfrei, pommes } from '../src/gemeinsam/proben/ausrede.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, dt = 1 / 30, R = (x) => Math.round(x * 100) / 100;
const neu = (leute = 2, samen = 7) => { const e = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => { if (m.e) e.push({ ...m, bei: k.z.t }); } }); for (let i = 0; i < leute; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.umziehen('probe-ausrede'); k.los(); amOrt('probe-ausrede'); return { k, z: k.z, e: (n) => e.filter((m) => m.e === n) }; };
const laufe = (k, s, bis = () => false) => { for (let i = 0; i < s * 30 && !bis(); i++) k.schritt(dt); return !!bis(); }, gast = (z, f) => Object.values(z.gaeste).find(f), wahr = (z) => z.wahr.map((w) => w.id);
/** Stellt den Koch vor die Station und drückt */
const tun = (k, id, z, a) => { const q = STATIONEN[z] || k.z.boden[z.slice(2)], s = k.z.sp[id]; Object.assign(s, { raum: 'k', x: q.x + (q.x > 2.5 ? -0.7 : q.x < -2.5 ? 0.7 : 0), z: q.z + (q.z < -2 ? 0.7 : 0), liegt: 0 }); k.befehl(id, { t: 'tun', z, a }); return s; };
/** Jemand sagt diese Ausrede, und sie wird wahr */
const sagen = (k, was, id = 'p0') => { k.z.frage = { n: 0, g: Object.keys(k.z.gaeste)[0], name: 'Gast', art: 'krach', was: null, text: '', grund: '', l: [was], ab: 0, bis: 1e9 }; k.befehl(id, { t: 'name', i: 0 }); assert.equal(k.z.frage, null); assert.ok(laufe(k, 12, () => k.z.gesagt.includes(was)), was); };
/** So etwas hätte jemand in der Hand */
const pack = (art, n = 5, b = 1, d = 0) => ({ art, teile: Array.from({ length: n }, (_, i) => Object.assign(pommes(9000 + i, false), { b: [b, b, b, b, b, b], d })), ...(art === 'teller' ? { sauce: [], salz: 0, gruen: [] } : {}) });

test('Ausrede: Nach vier Sekunden kracht der Stapel, Röbi fragt, der erfundene Zug läutet, und mit dem Stempel bebt es', () => {
  const { k, z, e } = neu(); assert.equal(Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').length, 3); assert.equal(Object.keys(z.gaeste).length, W.gaeste); assert.ok(Math.abs(z.sp.p0.x - z.sp.p1.x) < 0.3 && Math.abs(z.sp.p0.z - z.sp.p1.z) > 0.6, 'nebeneinander: Keiner steht dem andern im Bild'); laufe(k, 3.9); assert.equal(z.frage, null); laufe(k, 0.2); assert.equal(e('arStapel').length, 1); assert.equal(e('arFrage').length, 1);
  assert.equal(z.gaeste[z.frage.g].figur, 'chauffeur'); assert.deepEqual(z.frage.l, ['zug', 'seife']); k.befehl('p1', { t: 'name', i: 0 }); assert.ok(z.frage, 'die Zettel sind noch gesperrt: Zeit zum Schreien'); laufe(k, W.sperre[2]); k.befehl('p1', { t: 'name', i: 0 }); assert.equal(z.frage, null); k.befehl('p0', { t: 'name', i: 1 });
  const [a] = e('arAntwort'); assert.equal(e('arAntwort').length, 1, 'der erste Druck gilt'); assert.deepEqual([a.was, a.wer, a.name, a.text], ['zug', 'p1', 'Koch 1', 'Das war nur der Zug.']); assert.deepEqual(z.wahr, []); laufe(k, W.wirkt - W.laeutet - 0.2); assert.equal(e('zug').length, 0);
  laufe(k, W.laeutet); assert.equal(e('zug').length, 1, 'er läutet schon'); assert.deepEqual([z.verrueckt, wahr(z), k.bebt], [['zug'], [], false], 'im Bild gilt er schon, an der Tafel steht er noch nicht: Käme das erst nach dem Läuten, bräche dort das Beben ab'); assert.ok(Math.abs(e('zug')[0].bei + e('zug')[0].in - a.bei - W.wirkt) < 0.1, 'angesagt auf den Stempel genau');
  Object.assign(z.sp.p0, { x: 0, z: -0.6, g: 1 }); laufe(k, 0.4); assert.deepEqual(wahr(z), ['zug']); assert.ok(k.bebt && z.t < 10, `es bebt nach ${R(z.t)} s`); assert.ok(z.sp.p0.liegt > 0, 'wer da läuft, liegt'); assert.ok(!z.sp.p1.liegt, 'wer steht, bleibt stehen'); assert.equal(z.wahr[0].stuerze, 1); assert.equal(z.stuerze, 1);
  const vor = e('sagt').length; laufe(k, W.dann); assert.ok(k.bebt); assert.deepEqual(e('sagt').slice(vor).map((m) => [m.g, m.text]), [[a.g, AUSREDEN.zug.dann]], 'mitten im Beben findet er es pünktlich, und sonst redet niemand davon'); assert.ok(laufe(k, 25, () => e('zug').length === 2), 'der nächste kommt von selbst');
});
test('Ausrede: Wer fragt, wartet die Antwort ab, auch wenn ihn jemand umwirft, und danach geht er wirklich', () => {
  for (const wann of ['frage', 'danach', 'kauend']) {
    const { k, z, e } = neu(); laufe(k, 4.1); const g = z.gaeste[z.frage.g], platz = g.platz; if (wann === 'kauend') { z.sp.p0.hand = pack('teller'); tun(k, 'p0', platz, 'reichen'); laufe(k, 1.2); assert.equal(g.zustand, 'isst'); } if (wann === 'danach') { laufe(k, W.sperre[2]); k.befehl('p0', { t: 'name', i: 1 }); } const n = z.geld; k.gastUmhauen(g); assert.ok(g.liegt > 0); assert.equal(z.geld, wann === 'kauend' ? n : n + 2); assert.equal(z.gef[platz].gast === g.id, false, 'er macht Platz');
    laufe(k, 2.5); if (wann === 'frage') assert.equal(z.gaeste[g.id]?.raum, 's', 'er will es noch wissen'); if (z.frage) k.befehl('p0', { t: 'name', i: 1 }); assert.ok(laufe(k, 5, () => z.gesagt.length)); assert.ok(laufe(k, 14, () => !z.gaeste[g.id]), `${wann}: steht noch da (${g.zustand}, warten ${R(g.warten)})`); assert.ok(e('sagt').some((m) => m.g === g.id && m.text === AUSREDEN.seife.dann), 'und seinen Satz sagt er auch noch');
  }
});
test('Ausrede: Der Druck genau beim Aufgehen gilt schon, und niemand hört denselben Satz zweimal, solange es noch andere gibt', () => {
  const { k, z, e } = neu(1); laufe(k, 4.2); laufe(k, 3, () => z.t >= z.frage.ab - dt); assert.ok(z.t < z.frage.ab + 0.001); k.befehl('p0', { t: 'name', i: 1 }); assert.equal(z.frage, null, 'die Uhr im Browser ist gerundet');
  assert.ok(laufe(k, 240, () => z.phase === 'ende')); const l = e('arFrage').map((m) => m.text); assert.ok(l.length > 8); assert.equal(new Set(l).size, l.length, l.join(' | '));
});
test('Ausrede: Sagt niemand etwas, erklärt es sich der Gast selbst. Allein ist die Sperre kürzer', () => {
  const { k, z, e } = neu(1); laufe(k, 4.1); assert.ok(Math.abs(z.frage.ab - z.t - W.sperre[1]) < 0.12); laufe(k, W.frist + 0.2); assert.equal(z.frage, null); const [a] = e('arAntwort'); assert.deepEqual([a.wer, a.was, a.name], [null, 'zug', 'Chauffeur Röbi Vollgas']); laufe(k, W.wirkt + 0.1); assert.deepEqual(wahr(z), ['zug']);
});
test('Ausrede: Von den verrückten gelten nur die zwei jüngsten, die gesparte Arbeit bleibt gespart', () => {
  const { k, z, e } = neu(); for (const was of ['seife', 'roh', 'blas', 'mond', 'teller', 'espresso']) sagen(k, was); assert.deepEqual(z.welt, ['mond', 'espresso']); assert.deepEqual(z.verrueckt, ['mond', 'espresso']); assert.deepEqual(wahr(z), ['roh', 'teller', 'mond', 'espresso']); assert.deepEqual(e('arWahr').map((m) => m.vorbei), [null, null, null, 'seife', null, 'blas']); assert.ok(!ist(z, 'seife') && ist(z, 'roh') && ist(z, 'mond'));
  const t = neu(3); sagen(t.k, 'blas'); assert.deepEqual(t.z.verrueckt, [], 'die Blasmusik kennt das Hauptspiel nicht'); assert.ok(laufe(t.k, 3, () => t.e('arTusch').some((m) => m.in === 0)));
});
test('Ausrede: Es gibt immer zwei Zettel zur Wahl, solange noch zwei Ausreden übrig sind', () => {
  for (const schon of [[], WELT.filter((x) => x !== 'blas'), WELT]) {
    const { k, z } = neu(1, 4), gesehen = new Set(); let arbeit = 0; if (schon.length) k.arSchon = []; for (const id of schon.filter((x) => x !== 'band')) { z.gesagt.push(id); k.ar.quelle[id] = { id, wer: 'p0', name: 'Koch 0', farbe: 0, seit: 0, stuerze: 0 }; }
    laufe(k, 150, () => { const f = z.frage; if (!f || gesehen.has(f.n)) return false; gesehen.add(f.n); const rest = moegliche(1).filter((x) => !z.gesagt.includes(x)); assert.equal(f.l.length, Math.min(2, rest.length), `${f.text} ${f.l}`); assert.equal(new Set(f.l).size, f.l.length); assert.ok(f.l.every((x) => rest.includes(x))); if (f.l.length === 2 && f.l.every((x) => ARBEIT.includes(x))) arbeit++; return false; });
    assert.ok(gesehen.size >= 4, `${gesehen.size} Fragen`); assert.ok(!schon.length || arbeit > 0, 'auch ohne verrückte bleibt eine Wahl');
  }
});
test('Ausrede: Jede Arbeits-Ausrede schafft ihren Handgriff wirklich ab', () => {
  const faelle = { roh: [pack('teller', 5, 0.2)], teller: [pack('stuecke')], boden: [pack('teller', 5, 1, 0.4)], portion: [pack('teller', 1)], luftpost: [pack('stuecke'), true] }; for (const was in faelle) { const { k, z } = neu(), [d, wurf] = faelle[was]; assert.equal(mangel(z, d, !!wurf), was); sagen(k, was); assert.equal(mangel(z, d, !!wurf), null, was); }
  assert.equal(mangel(neu().z, pack('teller'), false), null); const { k, z } = neu(); for (const was of ['roh', 'teller', 'boden']) sagen(k, was); z.sp.p0.hand = pack('stuecke', 4, 0, 1); const g = z.gaeste[z.gef.pass2.gast], n = z.geld; k.ar.naechste = 1e9; tun(k, 'p0', 'pass2', 'reichen'); assert.equal(z.geld, n + 1); assert.ok(g.fertig);
  sagen(k, 'portion'); z.sp.p0.hand = pack('stuecke', 3); k.ar.naechste = 1e9; const l = Object.values(z.gaeste).filter((x) => hungrig(z, x) && x.zustand === 'wartet').length; assert.ok(l >= 2); for (const p of PLAN.PASS) if (hungrig(z, z.gaeste[z.gef[p].gast] || { fels: 1 })) tun(k, 'p0', p, 'reichen'); assert.ok((z.sp.p0.hand?.teile.length || 0) <= 1, 'eine Pommes je Gast');
});
test('Ausrede: Pommes nehmen, frittieren, Teller, hinüber: vier Handgriffe, und immer dieselbe Form', () => {
  const { k, z } = neu(1); k.ar.naechste = 1e9; k.ar.erste = false; const s = tun(k, 'p0', 'kartoffel', 'nehmen'); assert.equal(s.hand.teile.length, W.hand); assert.equal(new Set(s.hand.teile.map((t) => t.s.join())).size, 1); assert.ok(koerper(s.hand.teile[0]).volumen > 0); tun(k, 'p0', 'fritteuse', 'ablegen'); assert.equal(s.hand, null); assert.ok(laufe(k, 4, () => z.gef.fritteuse.teile.every((t) => Math.max(...t.b) >= W.gold))); laufe(k, 20); assert.ok(z.gef.fritteuse.teile.every((t) => Math.max(...t.b) <= W.hoechst), 'sie verbrennen nie');
  tun(k, 'p0', 'fritteuse', 'nehmen'); assert.equal(aktionen(z, s, 'brett1').length, 0, 'mehr gibt es hier nicht zu tun'); tun(k, 'p0', 'teller', 'auflegen'); assert.equal(s.hand.art, 'teller'); assert.equal(s.hand.teile.length, W.hand); const g = z.gaeste[z.gef.pass1.gast]; tun(k, 'p0', 'pass1', 'reichen'); assert.equal(z.geld, 1); assert.ok(g.fertig); assert.ok(laufe(k, 9, () => z.gef.pass1.gast && z.gef.pass1.gast !== g.id && z.gaeste[z.gef.pass1.gast].zustand === 'wartet'), 'der Nächste rückt nach');
});
test('Ausrede: Was nicht stimmt, kommt im hohen Bogen zurück, und wer stehen bleibt, fängt es. Auch bei Vollmond', () => {
  for (const mond of [false, true]) for (const p of PLAN.PASS) { const { k, z, e } = neu(1); if (mond) sagen(k, 'mond'); k.ar.naechste = 1e9; laufe(k, 9, () => hungrig(z, z.gaeste[z.gef[p].gast] || { fels: 1 }) && z.gaeste[z.gef[p].gast].zustand === 'wartet'); const g = z.gaeste[z.gef[p].gast], s = z.sp.p0; g.nein = false; s.hand = pack('teller', 5, 0); tun(k, 'p0', p, 'reichen'); assert.equal(e('arNein').at(-1).was, 'roh'); assert.equal(s.hand, null); assert.ok(laufe(k, 2.5, () => s.hand?.art === 'teller'), `${p}${mond ? ' bei Vollmond' : ''}: nicht gefangen`); assert.ok(!g.fertig);
    laufe(k, W.satt + 0.2); const n = z.geld; tun(k, 'p0', p, 'reichen'); assert.equal(z.geld, n + 1, 'jeder wehrt sich nur einmal'); }
});
test('Ausrede: Wer umfällt, ist auch bedient und zählt doppelt, aber jeder nur einmal', () => {
  const { k, z, e } = neu(); k.ar.naechste = 1e9; const g = z.gaeste[z.gef.pass1.gast]; k.gastUmhauen(g); assert.equal(z.geld, 2); assert.ok(g.liegt > 0); laufe(k, W.liegt.umgerannt + 0.1); k.gastUmhauen(g); assert.equal(z.geld, 2); assert.equal(z.gef.pass1.gast === g.id, false); assert.ok(laufe(k, 14, () => !z.gaeste[g.id]), 'er geht zufrieden');
  const s = z.sp.p1; Object.assign(z.sp.p0, { raum: 'k', x: 1.6, z: -0.15, w: Math.PI / 2 }); Object.assign(s, { raum: 'k', x: 2, z: -0.15 }); k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(z.sp.p0.hand?.art, 'koch'); laufe(k, 3, () => Object.values(z.gaeste).filter((x) => x.zustand === 'wartet').length === 3); const vor = z.geld; k.befehl('p0', { t: 'wurf', w: Math.PI / 2 }); assert.ok(laufe(k, 3, () => s.raum === 's' && s.liegt > 0)); assert.ok(z.geld >= vor + 2, 'der Kollege räumt ab'); assert.ok(e('durchreiche').some((m) => m.person));
  const q = freihalten('s', { x: s.x, z: s.z }); assert.ok(Math.hypot(q.x - s.x, q.z - s.z) < 0.03, 'er landet nicht in der Nische zwischen den Hockern'); assert.equal(k.ar.gemerkt, 'chef'); k.ar.dran = 'essen'; k.ar.naechste = z.t; assert.ok(laufe(k, 2, () => z.frage?.was === 'chef')); assert.ok(z.frage.l.includes('chef'));
});
test('Ausrede: Eine Handvoll Pommes am Boden bleibt als einzelne Stäbchen liegen, man rutscht darauf aus, und nie sind es zu viele', () => {
  const { k, z } = neu(); k.ar.naechste = 1e9; for (let i = 0; i < 9; i++) k.aufBoden('k', 0, -1, pack('stuecke')); let l = Object.values(z.boden); assert.equal(l.length, W.boden); assert.ok(l.every((b) => b.ding.teile.length === 1)); const s = z.sp.p0; const drauf = () => Object.assign(s, { raum: 'k', x: l[0].x, z: l[0].z, g: 1, steht: -9 }); drauf(); k.uhr = 60; laufe(k, 0.2); assert.equal(s.liegt, 0, 'was eben erst fiel, darf man zuerst sehen'); Object.assign(s, { x: 2.5, z: 2, g: 0 }); laufe(k, W.glatt); drauf(); laufe(k, 0.2); assert.ok(s.liegt > 0); assert.ok(!Object.values(z.boden).some((b) => Math.hypot(b.x - l[0].x, b.z - l[0].z) < 0.5), 'platt gedrückt: Hier rutscht nicht gleich der Nächste aus'); k.aufBoden('k', 0, -1, pack('stuecke'));
  l = Object.values(z.boden); Object.assign(s, { liegt: 0, x: l[0].x, z: l[0].z + 0.5, g: 0 }); s.hand = null; k.befehl('p0', { t: 'tun', z: 'b:' + l[0].id, a: 'aufheben' }); assert.equal(s.hand?.teile.length, 1); assert.ok(s.hand.teile[0].d > 0, 'da ist etwas dran');
});
test('Ausrede: Wer den Kollegen trifft, bekommt es nicht jedes Mal gross zu lesen', () => {
  const { k, z, e } = neu(); k.ar.naechste = 1e9; const wirf = () => k.treffen({ ding: pack('stuecke'), von: 'p0', raum: 'k', x: 1, y: 1, z: 0, vx: 1, vz: 0, id: 'f' }, z.sp.p1); wirf(); laufe(k, 1); wirf(); wirf(); assert.deepEqual([e('streich').length, e('arKlatsch').length], [1, 2]); assert.ok(z.sp.p1.fleck); laufe(k, W.volltreffer); wirf(); assert.equal(e('streich').length, 2);
});
test('Ausrede: Selbstbedienung holt Gäste herein, die sich bedienen und wieder gehen', () => {
  const { k, z } = neu(1); sagen(k, 'selbst'); k.ar.naechste = 1e9; assert.ok(laufe(k, 4, () => gast(z, (g) => g.zustand === 'inKueche'))); const g = gast(z, (x) => x.zustand === 'inKueche'), n = z.geld; assert.ok(laufe(k, 12, () => g.hat)); assert.ok(z.geld > n); assert.ok(laufe(k, 14, () => !z.gaeste[g.id]), `${g.zustand} ${R(g.x)}/${R(g.z)}`); laufe(k, 30); assert.ok(Object.values(z.gaeste).filter((x) => x.selbst).length <= W.selbst.da);
});
test('Ausrede: In der Schlussminute ist alles wahr, was gesagt wurde, der Car kommt, und dann steht alles still für eine letzte Frage', () => {
  for (const wie of ['antwort', 'schweigen', 'liegt']) {
    const { k, z, e } = neu(2, 11); for (const was of ['seife', 'portion', 'zug', 'band', 'mond', 'blas'].slice(0, wie === 'antwort' ? 5 : 6)) sagen(k, was); z.t = W.dauer - 4; k.ar.naechste = 1e9; assert.ok(laufe(k, 14, () => z.finale > 0)); assert.deepEqual(z.verrueckt, ['seife', 'zug', 'band', 'mond']); assert.equal(e('arFinale').length, 1); assert.ok(ist(z, 'roh') && !ist(z, 'selbst') && !ist(z, 'espresso')); assert.equal(mangel(z, pack('stuecke', 1, 0, 1), true), null);
    laufe(k, 12); const l = Object.values(z.gaeste); assert.ok(l.length >= 12 && l.length <= W.haus + 1, `${l.length} Gäste`); assert.equal(l.filter((g) => g.riege !== undefined).length, W.riege); const fels = l.find((g) => g.fels); assert.equal(fels.name, 'Chauffeur Röbi Vollgas'); k.gastUmhauen(fels); assert.ok(!fels.liegt, 'Röbi steht'); const g = l.find((x) => hungrig(z, x)), n = z.geld; k.gastUmhauen(g); assert.equal(z.geld, n + 2); laufe(k, W.hunger + 0.3); k.gastUmhauen(g); assert.equal(z.geld, n + 4, 'gleich wieder hungrig');
    if (wie === 'liegt') { assert.ok(laufe(k, 60, () => z.t > z.finale + W.finale - 0.1)); Object.assign(z.sp.p0, { raum: 'k', liegt: 5 }); } assert.ok(laufe(k, 60, () => z.frage?.art === 'schluss')); assert.ok(!k.bebt && bahnfrei(k), 'Stille: Es bebt nicht'); assert.ok(z.t - Math.max(...e('arTusch').map((m) => m.bei), 0) > 0.9, 'und keine Pauke'); assert.equal(z.frage.l.includes('chef'), k.koeche.some((s) => s.liegt > 0 && s.raum === 'k')); const x = z.gaeste[z.frage.g].x, id = z.frage.l[0]; Object.assign(z.sp.p1, { x: 0, z: -1 }); k.befehl('p1', { t: 'o', r: 'k', x: 1, z: -1, w: 0, g: 1 }); assert.equal(z.sp.p1.x, 0, 'niemand rührt sich'); k.befehl('p1', { t: 'name', i: 0 }); assert.ok(z.frage, 'einen Augenblick lang ist es still');
    laufe(k, 0.7); if (wie !== 'schweigen') { k.befehl('p1', { t: 'name', i: 0 }); laufe(k, W.nachhall - 0.1); k.befehl('p0', { t: 'name', i: 1 }); assert.equal(z.phase, 'abend', 'sein Satz steht noch einen Augenblick allein im Raum'); } assert.ok(laufe(k, wie === 'schweigen' ? W.schluss[1] + 1 : 0.2, () => z.phase === 'ende')); assert.equal(z.ende.zeile, wie === 'schweigen' ? 'Küche schweigt. Gast vermutet den Zug.' : ANTWORTEN[id].zeile); assert.equal(z.ende.geld, z.ende.bedient); assert.deepEqual(z.ende.ausreden.map((a) => a.id).slice(0, 5), ['seife', 'portion', 'zug', 'band', 'mond']); assert.ok(x !== undefined && JSON.stringify(z));
  }
});
test('Ausrede: Auch wenn niemand etwas tut, geht es weiter und hört auf', () => {
  for (const leute of [1, 2, 4]) { const { k, z, e } = neu(leute, 5 + leute); assert.ok(laufe(k, 240, () => z.phase === 'ende')); assert.ok(z.t < 229 && z.t > 210, `${R(z.t)} s`); assert.ok(e('arFrage').length >= 7, `${e('arFrage').length} Fragen`); assert.equal(z.gesagt.length, new Set(z.gesagt).size); assert.ok(z.gesagt.every((x) => moegliche(leute).includes(x)), 'allein gibt es weder Gummiband noch fliegenden Chef'); assert.ok(z.stuerze === 0); }
});
test('Ausrede: Beim Nochmal kommt zuerst, was in der letzten Runde fehlte, und vom Versuch bleibt anderswo nichts', () => {
  const { k, z, e } = neu(2, 3); for (const was of ['zug', 'seife', 'mond', 'espresso']) sagen(k, was); k.beenden(false); assert.equal(z.phase, 'ende'); k.befehl('p0', { t: 'nochmal' }); if (z.phase !== 'abend') k.los(); assert.deepEqual(z.gesagt, []); assert.deepEqual(z.verrueckt, []); laufe(k, 4.2); const l = z.frage.l; assert.ok(l.every((x) => ['blas', 'riesen', 'band'].includes(x)), l.join()); assert.equal(e('arFrage').length, 1);
  k.umziehen('ausfahrt'); for (const f of ['wahr', 'welt', 'gesagt', 'frage', 'finale', 'stuerze']) assert.ok(!(f in z) || f === 'frage' && !z.frage, f); assert.deepEqual(z.verrueckt, []); assert.equal(z.ort, 'ausfahrt');
});

/** Ein einfacher Blechkoch: Er braucht so lange, wie der Weg dauert, und macht, was noch verlangt wird. faul: Er wirft alles roh hinüber */
function blech(k, id, faul) {
  let ab = 0; const z = k.z, s = z.sp[id], stand = -0.15 + (id === 'p0' ? 0.55 : -0.45), geh = (x, zz) => { const l = Math.hypot(x - s.x, zz - s.z); ab = k.uhr + 0.25 + l / 3.2; k.befehl(id, { t: 'o', r: 'k', x, z: zz, w: Math.PI / 2, g: 1 }); };
  return () => {
    if (z.frage && z.t > z.frage.ab + 0.6) k.befehl(id, { t: 'name', i: Math.floor(k.r() * z.frage.l.length) }); if (k.uhr < ab || s.liegt > 0 || s.traeger || s.fliegt || z.phase !== 'abend') return; if (s.raum === 's') { const l = Math.hypot(s.x + 3.8, s.z - 2.25); ab = k.uhr + l / 3; Object.assign(s, { raum: 'k', x: 2.7, z: 2.25 }); return; }
    const zu = (st, a) => { const q = STATIONEN[st]; if (Math.hypot(q.x - s.x, q.z - s.z) > 1.2) return geh(q.x + (q.x > 2.5 ? -0.8 : q.x < -2.5 ? 0.8 : 0), q.z + (q.z < -2 ? 0.8 : 0)); k.befehl(id, { t: 'tun', z: st, a }); ab = k.uhr + 0.3; }, h = s.hand;
    if (!h) { const f = PLAN.FRITTEUSEN.find((x) => z.gef[x].teile.length && z.gef[x].teile.every((t) => Math.max(...t.b) >= W.gold)); return f && !faul ? zu(f, 'nehmen') : zu('kartoffel', 'nehmen'); }
    if (faul || ist(z, 'luftpost')) { if (Math.hypot(s.x - 2, s.z - stand) > 0.3) return geh(2, stand); const g = Object.values(z.gaeste).find((x) => hungrig(z, x) && Math.hypot(x.x + PLAN.DURCH.d - s.x, x.z - s.z) < W.weit); if (g) k.befehl(id, { t: 'wurf', w: Math.atan2(g.x + PLAN.DURCH.d - s.x, g.z - s.z) }); ab = k.uhr + 0.35; return; }
    if (h.art === 'stuecke' && !ist(z, 'roh') && h.teile.some((t) => Math.max(...t.b) < W.gold)) return zu(PLAN.FRITTEUSEN[Number(id[1]) % 2], 'ablegen'); if (h.art === 'stuecke' && !ist(z, 'teller')) return zu('teller', 'auflegen'); const p = PLAN.PASS.find((x) => { const g = z.gaeste[z.gef[x].gast]; return g?.zustand === 'wartet' && hungrig(z, g); }); if (p) zu(p, 'reichen');
  };
}
test('Ausrede: Eine ganze Runde mit Blechköchen, allein und zu zweit, brav und faul', () => {
  for (const [team, min] of [[[false], 45], [[true], 55], [[false, false], 55], [[false, true], 85]]) { const { k, z, e } = neu(team.length, 21), b = team.map((f, i) => blech(k, 'p' + i, f)); for (let i = 0; i < 30 * 240 && z.phase === 'abend'; i++) { for (const x of b) x(); k.schritt(dt); } assert.equal(z.phase, 'ende'); assert.ok(z.ende.bedient >= min, `${team.join('+')}: ${z.ende.bedient} bedient`); assert.ok(e('arFrage').length >= 10); assert.equal(z.geld, k.zahlen.bedient); }
});
test('Ausrede: Was auch geschieht, es bleibt heil', () => {
  for (let samen = 1; samen <= 10; samen++) {
    const leute = 1 + (samen % 4), { k, z } = neu(leute, samen * 37), r = zufall(samen * 113); if (samen % 3 === 0) z.t = W.dauer - 25;
    for (let i = 0; i < 30 * 70 && z.phase === 'abend'; i++) {
      k.schritt(dt); if (i % 5) continue; const l = Object.values(z.sp), s = l[Math.floor(r() * l.length)], ids = [...Object.keys(STATIONEN), ...Object.keys(z.boden).map((x) => 'b:' + x)], st = ids[Math.floor(r() * ids.length)], q = STATIONEN[st] || z.boden[st.slice(2)] || { x: 0, z: 0 }, w = r();
      if (w < 0.55) { if (s.raum === 'k' || q.raum === 's') k.befehl(s.id, { t: 'o', r: s.raum, x: q.x + r() - 0.5, z: q.z + r() - 0.5, w: r() * 6.3, g: r() < 0.3 ? 2 : 1 }); for (const a of ['nehmen', 'ablegen', 'auflegen', 'reichen', 'aufheben', 'unfug']) k.befehl(s.id, { t: 'tun', z: st, a }); } else if (w < 0.7) k.befehl(s.id, { t: 'wurf', w: r() < 0.6 ? Math.PI / 2 + r() - 0.5 : r() * 6.3 }); else if (w < 0.76) k.befehl(s.id, { t: 'name', i: Math.floor(r() * 4) - 1 }); else if (w < 0.84) k.befehl(s.id, { t: 'packen', wen: l[Math.floor(r() * l.length)].id }); else if (w < 0.88) k.befehl(s.id, { t: 'packen', gast: Object.keys(z.gaeste)[Math.floor(r() * 9)] }); else if (w < 0.93) k.befehl(s.id, { t: 'rempeln', gast: Object.keys(z.gaeste)[Math.floor(r() * 9)] }); else if (w < 0.96) k.befehl(s.id, { t: 'sturz', x: r() * 4 - 2, z: r() * 4 - 2 }); else k.befehl(s.id, { t: r() < 0.5 ? 'tuer' : 'zappeln' });
      assert.ok(z.welt.length <= (z.finale ? WELT.length : W.welt)); assert.ok(z.verrueckt.every((m) => m !== 'blas')); assert.ok(Object.keys(z.gaeste).length <= W.haus + W.selbst.da + 1, `${Object.keys(z.gaeste).length} Gäste`); assert.ok(k.fluege.length < 60); for (const o of [...l, ...Object.values(z.gaeste)]) assert.ok(Number.isFinite(o.x) && Number.isFinite(o.z)); assert.equal(z.geld, k.zahlen.bedient); for (const x of Object.values(z.boden)) assert.ok(x.ding.teile || x.ding.art !== 'scherben');
    }
    JSON.stringify(z);
  }
});
test('Ausrede: Im Raum steht nur, was man braucht, und wer durch die Luke fliegt, kommt überall wieder weg', () => {
  amOrt('probe-ausrede'); assert.ok(!STATIONEN.luxus && Object.keys(STATIONEN).length > 20, 'kein Wagen für den Hummer'); assert.ok(!PLAN.HINDERNISSE.k.eckig.some(([a, b, c, d]) => a < 1.7 && c > 1.7 && b < 0.7 && d > 0.7), 'und kein Platz dafür');
  // zwischen zwei Hockern und dem Tisch und beim Automaten: Von dort muss man in irgendeine Richtung hinauslaufen können (so, wie sich die Figur im Browser bewegt)
  for (const [x, z] of [[-0.58, -0.2], [2.24, -0.1], [3.93, 1.85], [3.93, 2.63]]) { const von = freihalten('s', { x, z }); let weit = 0; for (let a = 0; a < 8; a++) { const p = { ...von }, w = [Math.sin((a * Math.PI) / 4) * 3.5, Math.cos((a * Math.PI) / 4) * 3.5]; let vx = 0, vz = 0; for (let i = 0; i < 60; i++) { vx += ((w[0] - vx) * 13) / 60; vz += ((w[1] - vz) * 13) / 60; const x1 = p.x + vx / 60, z1 = p.z + vz / 60, q = freihalten('s', { x: x1, z: z1 }), kx = q.x - x1, kz = q.z - z1, l = Math.hypot(kx, kz), v = l > 1e-4 ? -(vx * kx + vz * kz) / l : 0; if (v > 0) { vx += (kx / l) * v; vz += (kz / l) * v; } p.x = q.x; p.z = q.z; } weit = Math.max(weit, Math.hypot(p.x - von.x, p.z - von.z)); } assert.ok(weit > 0.35, `bei ${x}/${z} sitzt man fest`); }
  for (const [x, z] of [[-2.7, -2.5], [-3.33, -2.38], [-2.6, -2.1], [-3.5, -2.7]]) assert.ok(freihalten('k', { x, z }).z > -1.95, `in den Winkel hinter den Kartons (${x}/${z}) kommt man gar nicht erst hinein`);
});
test('Ausrede: Jede hat alles, was sie braucht, und niemand muss viel lesen', () => {
  for (const [id, a] of Object.entries(AUSREDEN)) { for (const f of ['tafel', 'sagt', 'dann', 'zeile']) assert.ok(a[f], `${id}.${f}`); assert.ok(a.sagt.length <= 44, `«${a.sagt}» ist zu lang`); assert.ok(a.tafel.length <= 17, a.tafel); if (!a.welt) assert.ok(a.fragt.length >= 3 && a.sonst); } for (const a of Object.values(ANTWORTEN)) assert.ok(a.sagt.length <= 44 && a.zeile); assert.equal(WELT.length + ARBEIT.length, Object.keys(AUSREDEN).length); assert.ok(!JSON.stringify([AUSREDEN, ANTWORTEN]).includes('ß'));
});
