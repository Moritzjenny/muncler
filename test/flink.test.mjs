// Die flinke Küche (flink.js): Ein Druck ist ein ganzer Handgriff. Griff, ZACK, Portion, Wenden, der letzte Schliff, Abwasch, und dass alles auch von Hand geht.
// Am Schluss die Zielzahlen: So viele Handgriffe braucht ein Anfänger je Teller.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN, GAR, ZACK, FLINK, WUNSCH } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, PLAN, PFANNEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, MAX_TEILE, passt } from '../src/gemeinsam/aktionen.js';
import { LEITER, FINALE, datenVon, gerichteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper, zuGross, tiefe, braunVon, dreheZurueck, SORTEN } from '../src/gemeinsam/form.js';
import { griff, teilung, hieb, eine, reicht, hat, portionFuer, gewendet, fehlt, draufText } from '../src/gemeinsam/flink.js';
import { hinweis, planen, vorstufe } from '../src/gemeinsam/hinweis.js';
import { rezept, pruefe } from '../src/gemeinsam/wuensche.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const STUFE = { ausfahrt: 1, chilbi: 3, mensa: 5, ochsen: 7, huette: 10, hochzeit: 12, zug: 13, cuisine: 15 };      // die Stufe der Laufbahn, auf der jeder Ort beginnt
let nr = 7e6;
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { amOrt(k.z.ort); const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const knoepfe = (k, id, wer = 'p0') => { hin(k, id, wer); return aktionen(k.z, k.z.sp[wer], id); }, bietet = (k, id, wer) => knoepfe(k, id, wer).map((x) => x.a), text = (k, id, a) => knoepfe(k, id).find((x) => x.a === a)?.text;
const druecke = (k, id, a, wer = 'p0') => { const l = bietet(k, id, wer); assert.ok(l.includes(a), `${id}: «${a}» wird nicht angeboten (${l})`); k.befehl(wer, { t: 'tun', z: id, a }); };
/** Drücken und abwarten, bis der Handgriff vorbei ist */
const tu = (k, id, a, wer = 'p0') => { druecke(k, id, a, wer); laufe(k, 0.5); };
const stueck = (zutat, o = {}) => { const t = { ...neuesStueck(nr++, zutat, 0), k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7], ...o }; if (!o.p) t.p = [0, tiefe(t) + 0.001, 0]; return t; };
/** n ganze Stücke, mit einem Hieb geteilt */
const zerhackt = (zutat, n, o = {}) => hieb(Array.from({ length: n }, () => ({ ...neuesStueck(nr++, zutat, 0), ...o })), () => nr++).teile;
const gar = { k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] }, teller = (teile = []) => ({ art: 'teller', teile, sauce: [], salz: 0, gruen: [] });
/** Ein Abend an diesem Ort ohne neue Gäste. aus: alle Nachrichten. fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function abend(stufe, n = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.einstellen({ stufe }); k.los([]); amOrt(k.z.ort); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (name) => aus.filter((m) => m.e === name) };
}
const still = (k) => { k.z.hummer.kiste = 0; k.plan.gast = 1e9; k.plan.car = 1e9; if (k.z.car) k.z.car = null; if (k.stammPlan) Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [] }); };
/** … und ein Gast, der auf dieses Gericht wartet */
function mitGast(stufe, gericht, wunsch = null, n = 1) {
  const m = abend(stufe, n), { k, z } = m, da = () => Object.values(z.gaeste).find((g) => !g.fest && (g.zustand === 'wartet' || (g.zustand === 'bestellen' && g.tisch))); laufe(k, 200, da); const gast = da(); assert.ok(gast, 'ein Gast ist da'); still(k);
  for (const g of Object.values(z.gaeste)) if (g !== gast && !g.fest) { if (g.platz) z.gef[g.platz].gast = null; if (g.tisch) z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } if (gast.zustand === 'bestellen') druecke(k, gast.tisch, 'bestellung'); assert.equal(gast.zustand, 'wartet');
  Object.assign(gast, { gericht, wunsch, geduld: 900, geduldMax: 900 }); delete gast.teile; m.aus.length = 0; return { ...m, gast };
}

// ---------- Der Griff in den Vorrat ----------
test('Griff: Einmal greifen bringt genug für zwei, drei Teller; ein einzelnes geht auch, und zurücklegen kann man, solange nichts geschnitten ist', () => {
  let n = 0;
  for (const o of LEITER) for (const ab of [0, 1]) {
    if (!STUFE[o.id] || ab >= o.abende) continue; const { k, z, s } = abend(STUFE[o.id] + ab); still(k); amOrt(o.id);
    for (const id in STATIONEN) {
      const st = STATIONEN[id], x = st.zutat; if (st.art !== 'vorrat' || ZUTATEN[x].sack || !bietet(k, id).length) continue; const viele = ZUTATEN[x].portion || griff(z, x); n++;
      s.hand = null; if (viele > 1 && !ZUTATEN[x].portion) assert.match(text(k, id, 'nehmen'), new RegExp(`^${viele} `), 'der Knopf sagt, wie viele'); tu(k, id, 'nehmen'); assert.equal(s.hand.teile.length, viele, `${o.id}: ${x}`); assert.ok(s.hand.teile.every((t) => t.z === x && !t.s.length)); assert.equal(new Set(s.hand.teile.map((t) => t.i)).size, viele, 'jedes hat seine Nummer');
      tu(k, id, 'zurueck'); assert.equal(s.hand, null, `${x}: alle zurück`); if (viele > 1 && !ZUTATEN[x].portion) { tu(k, id, 'nehmen:1'); assert.equal(s.hand.teile.length, 1); tu(k, id, 'zurueck'); }
    }
  }
  assert.ok(n > 25, `${n} Schalen geprüft`); const { k, z, s } = abend(1); still(k); assert.equal(griff(z, 'kartoffel'), 3); tu(k, 'kartoffel', 'nehmen'); tu(k, 'brett1', 'zack'); assert.deepEqual(bietet(k, 'kartoffel'), [], 'Geschnittenes kommt nicht zurück in die Kiste');
  s.hand = { art: 'stuecke', teile: [stueck('kartoffel', { k: 0, b: [0, 0, 0, 0, 0, 0], d: 1 })] }; assert.deepEqual(bietet(k, 'kartoffel'), [], 'und nichts, was am Boden lag');
});

// ---------- ZACK ----------
test('ZACK: An jedem Ort reichen ein Griff und ein Hieb für jedes Gericht, das etwas Geschnittenes braucht: genug Stücke, klein genug, nichts geht verloren', () => {
  const knapp = { carpaccio: 1, frites: 1, fondue: 1 }, geprueft = new Set();
  for (const o of LEITER) for (const g of gerichteVon(o.id)) for (const t0 of GERICHTE[g].teile) {
    const teil = vorstufe(t0) || t0; if (!(teil.stuecke > 1) || !ZACK[teil.z]) continue; const n = griff({ ort: o.id }, teil.z);
    for (let v = 0; v < SORTEN[teil.z]; v++) {
      const { teile, schnitte } = hieb(Array.from({ length: n }, () => neuesStueck(nr++, teil.z, v)), () => nr++), was = `${o.id}, ${g}: ${n} ${teil.z} (Sorte ${v}) → ${teile.length}`; geprueft.add(g + teil.z);
      assert.ok(teile.length <= MAX_TEILE, was); assert.ok(schnitte > 0); assert.ok(!zuGross(teile, teil), was + ': zu grob'); assert.ok(Math.abs(teile.reduce((a, t) => a + koerper(t).anteil, 0) - n) < 0.03 * n, was + ': es fehlt etwas'); assert.equal(new Set(teile.map((t) => t.i)).size, teile.length);
      let rest = teile, portionen = 0; while (rest.length && reicht(rest, teil)) { const p = eine(rest, teil); assert.ok(p.length >= teil.stuecke || p.reduce((a, t) => a + koerper(t).anteil, 0) >= FLINK.menge, was + `: Portion von ${p.length}`); rest = rest.filter((t) => !p.includes(t)); portionen++; }
      assert.ok(portionen >= (knapp[g] || 2), `${was}: ${portionen} Portionen`);
    }
  }
  assert.ok(geprueft.size >= 25, `${geprueft.size} Zutaten in Gerichten`);
});
test('ZACK: Alle Stücke einer Sorte haben dieselben Schnitte, und ein Hieb ist schnell gerechnet', () => {
  const l = zerhackt('kartoffel', 3); assert.equal(l.length, 24); assert.equal(new Set(l.map((t) => t.s.join())).size, 8, 'acht verschiedene Stäbe, dreimal'); assert.ok(l.every((t) => t.k === 0 && t.b.every((x) => x === 0))); assert.equal(teilung('zitrone', 0), null, 'eine Zitrone hackt keiner');
  const braun = zerhackt('steak', 1, { k: 0.5, b: [0, 0, 0.9, 0.1, 0, 0] }); assert.ok(braun.length >= 8 && braun.every((t) => t.k === 0.5 && t.b[2] === 0.9), 'was gebraten ist, bleibt es');
  assert.notEqual(l[0].s, l[8].s, 'jedes Stück hat seine eigene Liste: Wer eines weiterschneidet, ändert die anderen nicht');
});
test('ZACK: Der zweite Hieb halbiert, die grössten zuerst, und nie werden es mehr als 26; so klein will es «fein geschnitten» und das Tatar', () => {
  const eins = zerhackt('kartoffel', 1), zwei = hieb(eins, () => nr++).teile; assert.equal(eins.length, 8); assert.equal(zwei.length, 16); assert.ok(Math.max(...zwei.map((t) => koerper(t).anteil)) < 0.075);
  const drei = hieb(zerhackt('kartoffel', 3), () => nr++).teile; assert.equal(drei.length, MAX_TEILE); assert.equal(hieb(drei, () => nr++).teile.length, MAX_TEILE, 'mehr passt nicht aufs Brett');
  const tatar = GERICHTE.tatar.teile.find((t) => t.z === 'steak'); assert.ok(!zuGross(zerhackt('steak', 1), tatar)); let n = 0;
  for (const g in GERICHTE) { const r = rezept({ gericht: g, wunsch: 'fein' }); for (const t of r.teile) if (t.stuecke > 1 && ZACK[t.z] && !vorstufe(t)) { let l = zerhackt(t.z, 1), male = 1; while (zuGross(l, t) && male < 4) { l = hieb(l, () => nr++).teile; male++; } assert.ok(male <= 3, `${g}: ${t.z} braucht ${male} Hiebe`); n++; } } assert.ok(n > 8);
});
test('ZACK am Brett: aus der Hand oder vom Brett, danach hat man alles in der Hand; Fleisch bleibt ganz, ausser jemand will es klein; von Hand geht es weiterhin', () => {
  const { k, z, s, fest, e } = mitGast(1, 'portion'); fest.r = 0.9; tu(k, 'kartoffel', 'nehmen'); let l = knoepfe(k, 'brett1'); assert.equal(l[0].a, 'zack'); assert.match(l[0].text, /ZACK! Kartoffeln/); assert.equal(l[1].a, 'hand'); assert.match(l[1].text, /Von Hand/);
  druecke(k, 'brett1', 'zack'); assert.equal(s.hand.teile.length, 24); assert.equal(z.gef.brett1.teile.length, 0); assert.equal(e('zack').length, 1); assert.equal(e('zack')[0].n, 24); assert.deepEqual(e('zack')[0].zutaten, ['kartoffel']); assert.equal(s.tut.art, 'zack'); assert.ok(k.werke.p0.schnitte > 0);
  laufe(k, 0.5); tu(k, 'brett1', 'ablegen'); assert.equal(s.hand, null); l = bietet(k, 'brett1'); assert.equal(l[0], 'holen', 'vom Haufen nimmt man, was gebraucht wird'); assert.ok(l.includes('nehmen') && l.includes('zack') && l.includes('mini'));
  z.gef.brett2.teile = [{ ...neuesStueck(nr++, 'kartoffel', 0) }]; assert.equal(bietet(k, 'brett2')[0], 'zack', 'mit leeren Händen hackt man, was dort liegt'); tu(k, 'brett2', 'zack'); assert.equal(s.hand.teile.length, 8); assert.equal(z.gef.brett2.teile.length, 0);
  s.hand = null; tu(k, 'schnitzel', 'nehmen'); assert.notEqual(bietet(k, 'brett2')[0], 'zack', 'Schnitzel hackt man nur, wenn man will'); s.hand = null; tu(k, 'kartoffel', 'nehmen'); druecke(k, 'brett2', 'hand'); assert.equal(s.mini, 'brett2'); assert.equal(z.gef.brett2.teile.length, 3); assert.equal(s.hand, null);
});
test('Beschäftigt: Ein Doppelklick zählt nur einmal, und wer früh weiterdrückt, kommt gleich danach dran', () => {
  const { k, z, s, fest, e } = abend(1); still(k); fest.r = 0.9; tu(k, 'kartoffel', 'nehmen'); druecke(k, 'brett1', 'zack'); k.befehl('p0', { t: 'tun', z: 'brett1', a: 'zack' }); laufe(k, 1); assert.equal(e('zack').length, 1, 'der Doppelklick hackt nicht zweimal'); assert.equal(s.hand.teile.length, 24);
  s.hand = null; tu(k, 'kartoffel', 'nehmen'); druecke(k, 'brett1', 'zack'); laufe(k, FLINK.doppelt + 0.05); k.befehl('p0', { t: 'tun', z: 'brett1', a: 'ablegen' }); assert.ok(s.hand, 'noch ist er am Hacken'); laufe(k, FLINK.hieb); assert.equal(s.hand, null, 'danach legt er es hin'); assert.equal(z.gef.brett1.teile.length, 24);
});
test('ZACK: Manchmal springt ein Stück davon, trifft vielleicht einen Kollegen und liegt dann am Boden; den Koch hält das nicht auf', () => {
  const { k, z, s, fest, e } = abend(1, 2); still(k); fest.r = 0.1; tu(k, 'kartoffel', 'nehmen'); druecke(k, 'brett1', 'zack'); assert.equal(s.hand.teile.length, 23); const w = e('wurf').at(-1); assert.equal(w.springt, true); assert.equal(k.fluege.length, 1); laufe(k, 2); assert.equal(k.fluege.length, 0);
  assert.equal(Object.values(z.boden).filter((b) => b.ding.art === 'stuecke' && b.ding.teile.length === 1).length, 1); assert.deepEqual(bietet(k, 'fritteuse')[0], 'ablegen'); fest.r = 0.9; s.hand = null; tu(k, 'kartoffel', 'nehmen'); druecke(k, 'brett1', 'zack'); assert.equal(s.hand.teile.length, 24, 'meistens bleibt alles beisammen');
  fest.r = 0.1; s.hand = null; tu(k, 'kartoffel', 'nehmen:1'); s.hand = { art: 'stuecke', teile: [neuesStueck(nr++, 'zwiebel', 0)] }; druecke(k, 'brett1', 'zack'); assert.equal(s.hand.teile.length, 4, 'von vier Vierteln springt keines');
});

// ---------- Portionen ----------
test('Krümel: Was beim Hieb davonspringt, ist dem Pfeil egal, bis jemand in die Küche schaut; dann zeigt er es auch dem, der im Saal steht, und alles kommt in einem Gang weg', () => {
  const { k, z, s, gast } = mitGast(STUFE.cuisine, 'tomaten'), kruemel = (id, x, i, d) => { z.boden[id] = { id, raum: 'k', x, z: i, ding: { art: 'stuecke', teile: [{ ...zerhackt(d, 1)[0], d: 1 }] } }; }; for (const id in z.boden) delete z.boden[id]; kruemel('91', 0.3, 0, 'karotte'); kruemel('92', 0.9, 0.1, 'zwiebel'); kruemel('93', -0.4, 0.1, 'kartoffel');
  hin(k, gast.tisch); assert.ok(!hinweis(z, s)?.ziel.startsWith('b:')); Object.assign(gast, { zustand: 'zurKueche', warten: 60, alarm: 60 }); const weg = []; for (let i = 0, h; i < 6 && (h = hinweis(z, s)); i++) { weg.push(h.a); if (h.ziel.startsWith('b:')) { Object.assign(s, { raum: 'k', x: z.boden[h.ziel.slice(2)].x, z: z.boden[h.ziel.slice(2)].z + 0.4 }); k.befehl('p0', { t: 'tun', z: h.ziel, a: h.a }); s.tut = null; } else { druecke(k, h.ziel, h.a); s.tut = null; } }
  assert.deepEqual(weg.slice(0, 4), ['aufheben', 'aufheben', 'aufheben', 'weg']); assert.equal(Object.keys(z.boden).length, 0); assert.equal(s.hand, null);
});
test('Portion: Aus dem Korb kommt genau, was die Bestellung braucht; der Rest hängt warm, bis der Nächste ihn will', () => {
  for (const [gericht, n] of [['portion', 8], ['schnipo', 6]]) {
    const { k, z, s, fest, e } = mitGast(1, gericht), f = z.gef.fritteuse; fest.r = 0.9; tu(k, 'kartoffel', 'nehmen'); tu(k, 'brett1', 'zack'); assert.equal(text(k, 'fritteuse', 'ablegen'), 'In die Fritteuse', 'der Korb fasst 26'); tu(k, 'fritteuse', 'ablegen'); assert.equal(f.teile.length, 24); assert.equal(s.hand, null);
    assert.notEqual(bietet(k, 'fritteuse')[0], 'tellern', 'roh kommt nichts auf den Teller'); for (const t of f.teile) Object.assign(t, gar, { b: [...gar.b] }); const stapel = z.stapel; assert.equal(bietet(k, 'fritteuse')[0], 'tellern'); tu(k, 'fritteuse', 'tellern');
    assert.equal(s.hand.art, 'teller'); assert.equal(s.hand.teile.length, n, gericht); assert.equal(f.teile.length, 24 - n); assert.equal(z.stapel, stapel - 1); assert.equal(e('portion').at(-1).n, n); assert.equal(f.warm, 2); assert.equal(f.hitze, 0, 'der Rest hängt ab'); const b = f.teile[0].b[2]; laufe(k, 10); assert.ok(f.teile[0].b[2] < b + 0.05, 'und wird nicht schwarz');
  }
});
test('Portion: mit dem Teller in der Hand, zweiter Knopf «Alles»; ohne Bestellung gilt die Karte; ohne Teller im Stapel gibt es den Knopf nicht', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'), f = z.gef.fritteuse; f.teile = zerhackt('kartoffel', 3, gar); s.hand = teller(); let l = knoepfe(k, 'fritteuse'); assert.deepEqual(l.map((x) => x.a), ['portion', 'auflegen']); assert.match(l[0].text, /Eine Portion/); assert.match(l[1].text, /Alles/); tu(k, 'fritteuse', 'portion'); assert.equal(s.hand.teile.length, 8);
  s.hand = teller(); tu(k, 'fritteuse', 'auflegen'); assert.equal(s.hand.teile.length, 16); assert.equal(f.teile.length, 0);
  f.teile = zerhackt('kartoffel', 3, gar); s.hand = null; z.stapel = 0; assert.ok(!bietet(k, 'fritteuse').includes('tellern')); z.stapel = 3; if (gast.platz) z.gef[gast.platz].gast = null; delete z.gaeste[gast.id]; tu(k, 'fritteuse', 'tellern'); assert.ok([6, 8].includes(s.hand.teile.length), 'eine Portion nach der Karte');
});
test('Portion: Was gleich daneben für dieselbe Bestellung fertig ist, kommt mit; was noch roh ist, nicht; und die Zitrone hüpft im Vorbeigehen dazu', () => {
  const { k, z, s, e } = mitGast(1, 'schnipo'), p = z.gef.pfanne1, f = z.gef.fritteuse; p.teile = [stueck('schnitzel')]; f.teile = zerhackt('kartoffel', 3, gar); assert.equal(knoepfe(k, 'pfanne1')[0].text, 'Schnitzel mit Pommes auf einen Teller'); tu(k, 'pfanne1', 'tellern');
  assert.deepEqual([1, 6], ['schnitzel', 'kartoffel'].map((x) => s.hand.teile.filter((t) => t.z === x).length)); assert.equal(p.teile.length, 0); assert.equal(f.teile.length, 18); assert.deepEqual(e('portion').at(-1).mit, ['fritteuse']); assert.ok(!s.hand.fertig, 'die Zitrone fehlt noch');
  Object.assign(s, { raum: 'k', x: STATIONEN.zitrone.x, z: STATIONEN.zitrone.z + 0.8 }); laufe(k, 0.1); assert.equal(s.hand.teile.filter((t) => t.z === 'zitrone').length, 1, 'im Vorbeigehen'); assert.equal(e('portion').at(-1).vorbei, true); assert.equal(s.hand.fertig, true); laufe(k, 1); assert.equal(s.hand.teile.filter((t) => t.z === 'zitrone').length, 1, 'aber nur eine');
  const m = mitGast(1, 'schnipo'); m.z.gef.pfanne1.teile = [stueck('schnitzel')]; m.z.gef.fritteuse.teile = zerhackt('kartoffel', 3); tu(m.k, 'pfanne1', 'tellern'); assert.deepEqual([...new Set(m.s.hand.teile.map((t) => t.z))], ['schnitzel'], 'rohe Pommes bleiben, wo sie sind');
  const o = mitGast(1, 'portion'); o.s.hand = teller(zerhackt('kartoffel', 1, gar)); Object.assign(o.s, { raum: 'k', x: STATIONEN.zitrone.x, z: STATIONEN.zitrone.z + 0.8 }); laufe(o.k, 0.5); assert.ok(!hat(o.s.hand, { z: 'zitrone' }), 'zu einer Portion Pommes gehört keine Zitrone');
});
test('Vom Brett auf den Teller: Rohes ist nach dem Hieb fertig, ein Druck und die Portion liegt da; vom Brett in die Pfanne nimmt man, was hineinpasst', () => {
  const { k, z, s, gast } = mitGast(STUFE.cuisine, 'crudites'); for (const x of ['karotte', 'gurke']) { s.hand = null; tu(k, x, 'nehmen'); tu(k, 'brett1', 'zack'); if (x === 'karotte') tu(k, 'brett1', 'ablegen'); } assert.equal(bietet(k, 'brett1')[0], 'tellern'); tu(k, 'brett1', 'tellern');
  for (const teil of GERICHTE.crudites.teile) { const l = s.hand.teile.filter((t) => t.z === teil.z); assert.ok(l.length >= teil.stuecke && !zuGross(l, teil), teil.z); } assert.ok(z.gef.brett1.teile.length > 0, 'der Rest wartet auf dem Brett'); assert.deepEqual(makel({ ...s.hand, sauce: [[0, 40, 0, 24]] }, gast).map((x) => x.art), []);
});
test('Gemischtes Brett: Wer die Zwiebeln für die Pfanne holt, bekommt nur die Zwiebeln; für die Karte gibt es keinen Teller, solange jemand darauf wartet, und der Pfeil widerspricht sich nie', () => {
  for (const tatar of [false, true]) {
    const { k, z, s, gast } = mitGast(STUFE.cuisine, 'pfanne'), roh = (x) => zerhackt(x, 1).map((t) => ({ ...t })); z.karte = ['pfanne', 'tatar']; z.gef.brett1.teile = [{ ...roh('zwiebel')[0], ...gar }, ...roh('zwiebel'), ...roh('kartoffel')]; z.gef.pfanne2.teile = roh('kartoffel').slice(0, 4).map((t) => ({ ...t, ...gar })); z.gef.pfanne3.teile = roh('karotte').map((t) => ({ ...t, ...gar }));
    if (tatar) { z.gaeste.zwei = { ...gast, id: 'zwei', name: 'Zwei', gericht: 'tatar', tisch: null, seit: (gast.seit || 0) + 5 }; s.hand = null; } const h = hinweis(z, hin(k, 'brett1')), l = bietet(k, 'brett1');
    if (!tatar) { assert.equal(l[0], 'holen', 'nicht «auf einen Teller», nur weil auch Tatar auf der Karte steht'); assert.deepEqual([h.ziel, h.a], ['brett1', 'holen']); } assert.ok(l.includes(h.a) || h.ziel !== 'brett1');
    const weg = []; let alt = null; for (let i = 0; i < 12; i++) { const x = hinweis(z, s, alt); if (!x) break; alt = x; weg.push(x.ziel + ' ' + x.a); tu(k, x.ziel, x.a); if (s.mini) break; if (s.hand?.art === 'stuecke' && x.ziel === 'brett1') assert.equal(new Set(s.hand.teile.map((t) => t.z)).size, 1, 'nur eine Sorte in der Hand: ' + weg.join(', ')); if (s.hand?.art === 'teller' && s.hand.teile.some((t) => t.z === 'kartoffel')) assert.ok(s.hand.teile.every((t) => t.k > GAR.roh), 'nichts Rohes auf dem Teller: ' + weg.join(', ')); if (!s.hand && z.gef.pfanne1.teile.some((t) => t.z === 'zwiebel')) break; }
    assert.ok(z.gef.pfanne1.teile.some((t) => t.z === 'zwiebel') || s.hand?.art === 'teller', weg.join(', ')); assert.equal(new Set(weg).size, weg.length, 'nichts zweimal: ' + weg.join(', '));
  }
});

// ---------- Wenden, Umrühren ----------
test('Wenden: Ein Druck, und bei jedem Stück liegt die blasse Seite unten; sind beide golden, heisst der erste Knopf anders', () => {
  const { k, z, s, e } = mitGast(1, 'schnipo'), p = z.gef.pfanne1, unten = (t) => braunVon(t.b, dreheZurueck(t.q, [0, -1, 0])); tu(k, 'schnitzel', 'nehmen'); tu(k, 'pfanne1', 'ablegen'); assert.equal(p.teile.length, 2, 'zwei Schnitzel haben nebeneinander Platz'); laufe(k, 40, () => p.teile.every((t) => unten(t) > GAR.wenden));
  const l = knoepfe(k, 'pfanne1'); assert.equal(l[0].a, 'wenden'); assert.ok(l.some((x) => x.a === 'mini' && /Von Hand/.test(x.text))); tu(k, 'pfanne1', 'wenden'); assert.equal(e('wendet').at(-1).n, 2); assert.ok(p.teile.every((t) => unten(t) < 0.4), 'jetzt brät die andere Seite'); assert.ok(p.teile.every((t) => Math.max(...t.b) > GAR.wenden));
  laufe(k, 60, () => p.teile.every((t) => unten(t) > GAR.wenden && t.k > 0.72)); assert.equal(bietet(k, 'pfanne1')[0], 'tellern', 'hinein, wenden, heraus'); z.stapel = 0; assert.equal(bietet(k, 'pfanne1')[0], 'nehmen', 'ohne Teller nimmt man es heraus'); assert.equal(s.hand, null);
});
test('Wenden: Es dreht sich nur, was es nötig hat, und ein Spiegelei nie', () => {
  const { k, z } = abend(STUFE.huette); still(k); const p = z.gef.pfanne1, ei = stueck('spiegelei', { b: [0, 0, 0, 0.5, 0, 0], p: [0.1, 0.01, 0] }), r = stueck('roesti', { b: [0.5, 0.5, 0, 0.8, 0.5, 0.5], p: [-0.1, 0.014, 0] }); p.teile = [ei, r]; p.hitze = 2; const q = [...ei.q]; tu(k, 'pfanne1', 'wenden'); const [a, b] = p.teile; assert.deepEqual(a.q, q); assert.ok(braunVon(b.b, dreheZurueck(b.q, [0, -1, 0])) < 0.2);
  p.teile = [stueck('spiegelei')]; assert.ok(!bietet(k, 'pfanne1').includes('wenden')); const halb = stueck('wurst', { b: [0, 0, 0.1, 0.9, 0, 0] }); assert.notDeepEqual(gewendet(halb), halb.q);
});
test('Umrühren: Ein Druck setzt die Uhr zurück, und wer Suppe kocht, salzt dabei gleich; jemand will Salz, und es ist genau richtig', () => {
  const { k, z, s, gast, e } = mitGast(STUFE.zug, 'tomatensuppe'), t = z.gef.topf1; t.teile = zerhackt('tomate', 2, { k: 0.9 }); t.hitze = 2; t.ruhe = 9; assert.match(text(k, 'topf1', 'ruehren'), /salzen/); tu(k, 'topf1', 'ruehren'); assert.ok(t.ruhe < 1); assert.equal(t.salz, FLINK.salz); assert.equal(e('ruehrt').at(-1).salz, true); assert.doesNotMatch(text(k, 'topf1', 'ruehren'), /salzen/, 'einmal reicht');
  tu(k, 'topf1', 'tellern'); assert.equal(s.hand.salz, FLINK.salz); s.hand.teile.push(stueck('broetli')); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), []);
});

// ---------- Der letzte Schliff ----------
test('Sauce: Mit dem fertigen Teller in der Hand am Pass ist «Ketchup drauf» der erste Knopf, dann «Hinüberreichen»; es ist genau die richtige Menge', () => {
  const { k, z, s, gast, e } = mitGast(1, 'portion'); s.hand = teller(zerhackt('kartoffel', 1, gar)); const pass = gast.platz, l = knoepfe(k, pass); assert.deepEqual([l[0].a, l[0].text], ['drauf', 'Ketchup drauf']); assert.ok(l.some((x) => x.a === 'reichen')); tu(k, pass, 'drauf'); assert.equal(e('drauf').length, 1); assert.deepEqual(e('drauf')[0].was, ['sauce']); assert.equal(s.hand.sauce.length, FLINK.kleckse);
  assert.equal(s.hand.fertig, true); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), []); assert.equal(bietet(k, pass)[0], 'reichen'); assert.ok(!bietet(k, pass).includes('drauf')); tu(k, pass, 'reichen'); assert.notEqual(gast.zustand, 'wartet'); assert.ok(!(gast.makel || []).some((x) => x.sichtbar)); assert.equal(z.zahlen?.gegangen || 0, 0);
});
test('Sauce: Auf dem Pass geht es genauso; ein Teller ohne Sauce ist von selbst fertig; und wer Handarbeit will, hat sie als zweiten Knopf', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'), g = z.gef.pass2; g.teller = teller(zerhackt('kartoffel', 1, gar)); const l = knoepfe(k, 'pass2'); assert.equal(l[0].a, 'drauf'); assert.ok(l.some((x) => x.a === 'mini' && x.text === 'Von Hand anrichten')); tu(k, 'pass2', 'drauf'); assert.equal(g.teller.sauce.length, FLINK.kleckse); assert.equal(g.teller.fertig, true);
  g.teller = null; gast.gericht = 'schnipo'; s.hand = teller([stueck('schnitzel'), ...zerhackt('kartoffel', 1, gar).slice(0, 6), stueck('zitrone')]); laufe(k, 0.5); assert.equal(s.hand.fertig, true); assert.equal(bietet(k, gast.platz)[0], 'reichen');
});
test('Sauce: Wer nichts dazu will, bekommt nichts; wer beides will, beides; und wer ein Herz will, braucht jemanden mit ruhiger Hand', () => {
  const wurst = () => teller([stueck('wurst'), stueck('buerli', { p: [0.15, 0.03, 0] })]); let m = mitGast(STUFE.chilbi, 'bratwurst', 'ohnesauce'); assert.deepEqual(fehlt(wurst(), m.gast), { was: [], hand: false });
  m = mitGast(STUFE.chilbi, 'bratwurst', 'beides'); assert.deepEqual(fehlt(wurst(), m.gast).was, ['sauce', 'sauce2']); m.s.hand = wurst(); assert.match(knoepfe(m.k, m.gast.platz)[0].text, /Senf und Ketchup drauf/); tu(m.k, m.gast.platz, 'drauf'); assert.ok(m.s.hand.sauce.filter((x) => x[4]).length >= WUNSCH.beides && m.s.hand.sauce.filter((x) => !x[4]).length >= WUNSCH.beides); assert.equal(pruefe(m.s.hand, m.gast).ok, true); assert.deepEqual(makel(m.s.hand, m.gast).map((x) => x.art), []);
  m = mitGast(STUFE.chilbi, 'chilbipommes'); assert.deepEqual(fehlt(teller(zerhackt('kartoffel', 1, gar)), m.gast).was, ['sauce2'], 'auf Pommes gehört Ketchup'); assert.equal(draufText(teller(zerhackt('kartoffel', 1, gar)), ['sauce2']), 'Ketchup drauf');
  m = mitGast(STUFE.cuisine, 'steak_nature', 'herz'); m.z.gef.pass1.teller = teller([stueck('steak')]); assert.equal(fehlt(m.z.gef.pass1.teller, m.gast).hand, true); assert.equal(bietet(m.k, 'pass1')[0], 'mini', 'ein Herz malt man von Hand');
});
test('Sauce: Der Saucenspender macht es weiterhin ganz von allein', () => {
  const m = mitGast(STUFE.cuisine, 'steak_nature'); m.k.ausstatten({ besitz: ['spender'] }); m.z.dabei = ['spender']; if (!(m.z.dabei || []).includes('spender')) return; m.s.hand = teller([stueck('steak')]); hin(m.k, 'pass1'); laufe(m.k, 0.6); assert.ok(m.s.hand.sauce.length > 0, 'am Pass'); assert.equal(m.s.hand.fertig, true); assert.equal(m.e('drauf').at(-1).spender, true);
});

test('Sauce: Auch wenn noch niemand bestellt hat, geht es auf Vorrat, aber erst als zweiter Knopf. Wo keine hingehört, wird keine angeboten', () => {
  const { k, z, s } = abend(1); still(k); s.hand = teller(zerhackt('kartoffel', 1, gar)); assert.deepEqual(bietet(k, 'pass1').slice(0, 2), ['abstellen', 'drauf']); assert.equal(text(k, 'pass1', 'drauf'), 'Ketchup drauf');
  tu(k, 'pass1', 'drauf'); assert.equal(s.hand.sauce.length, FLINK.kleckse); assert.ok(!bietet(k, 'pass1').includes('drauf'), 'einmal genügt'); s.hand = null; z.gef.pass2.teller = teller(zerhackt('kartoffel', 1, gar)); assert.deepEqual(bietet(k, 'pass2'), ['nehmen', 'drauf', 'mini']);
  s.hand = teller([stueck('schnitzel'), ...zerhackt('kartoffel', 1, gar), stueck('zitrone')]); assert.ok(!bietet(k, 'pass1').includes('drauf'), 'Schnitzel mit Pommes: ohne Ketchup'); s.hand = teller(zerhackt('kartoffel', 1, gar).slice(0, 2)); assert.ok(!bietet(k, 'pass1').includes('drauf'), 'zwei Pommes sind noch keine Portion');
});

// ---------- Abwasch ----------
test('Abwasch: Ein Druck, und der ganze Stapel wird sauber, höchstens zweieinhalb Sekunden; ein Schritt weg, und der Rest bleibt', () => {
  const { k, z, s, e } = abend(1); still(k); const g = z.gef.spuele; g.schmutzig = 6; z.stapel = 0; const l = knoepfe(k, 'spuele'); assert.equal(l[0].a, 'waschen'); assert.match(l[0].text, /6 Teller abwaschen/); assert.ok(l.some((x) => x.a === 'mini')); const t0 = z.t; druecke(k, 'spuele', 'waschen'); assert.equal(g.wer, 'p0'); laufe(k, 5, () => g.schmutzig === 0); assert.ok(z.t - t0 <= FLINK.waschen.hoechst + 0.15, `${(z.t - t0).toFixed(1)} s`); assert.equal(z.stapel, 6); assert.equal(e('sauber').length, 6, 'einer nach dem andern'); laufe(k, 0.2); assert.equal(s.tut, null); assert.equal(g.wer, null);
  g.schmutzig = 5; z.stapel = 0; druecke(k, 'spuele', 'waschen'); laufe(k, 1.1); const da = g.schmutzig; assert.ok(da > 0 && da < 5); s.x += s.x > 2 ? -0.6 : 0.6; laufe(k, 2); assert.equal(g.schmutzig, da, 'wer weggeht, hört auf'); assert.equal(s.tut, null); assert.equal(g.wer, null); assert.equal(z.stapel, 5 - da);
  g.schmutzig = 1; const t1 = z.t; druecke(k, 'spuele', 'waschen'); laufe(k, 5, () => g.schmutzig === 0); assert.ok(z.t - t1 < 1, 'ein einzelner geht schneller');
});
test('Abwasch: Schmutzige Teller hinstellen fängt gleich damit an; Essen vom Boden kommt mit einem Druck sauber zurück in die Hand', () => {
  const { k, z, s, e } = abend(1); still(k); const g = z.gef.spuele; s.hand = { art: 'teller', dreckig: true, anzahl: 3, teile: [], sauce: [] }; z.stapel = 0; druecke(k, 'spuele', 'abstellen'); assert.equal(s.hand, null); assert.equal(g.schmutzig, 3); assert.equal(s.tut.art, 'waschen'); laufe(k, 3); assert.equal(z.stapel, 3);
  s.hand = { art: 'stuecke', teile: zerhackt('kartoffel', 1, { d: 1 }) }; assert.equal(bietet(k, 'spuele')[0], 'waschen'); tu(k, 'spuele', 'waschen'); assert.equal(s.hand.teile.length, 8); assert.ok(s.hand.teile.every((t) => t.d === 0)); assert.ok(e('abwasch').length >= 2);
});
test('Abräumen: Vom Tisch daneben kommt das Geschirr gleich mit, höchstens vier Teller', () => {
  const { k, z, s, e } = abend(1); still(k); for (const id of PLAN.TISCHE) Object.assign(z.tische[id], { dreckig: true, gast: null }); druecke(k, 'tisch1', 'abraeumen'); assert.equal(s.hand.dreckig, true); assert.equal(s.hand.anzahl, 2, 'Tisch 1 und 2 stehen nebeneinander'); assert.equal(e('klirr').at(-1).n, 2); assert.equal(z.tische.tisch1.dreckig, false); assert.equal(z.tische.tisch3.dreckig, true); druecke(k, 'tisch3', 'abraeumen'); assert.equal(s.hand.anzahl, 4); assert.ok(PLAN.TISCHE.every((id) => !z.tische[id].dreckig));
});
test('Abräumen: Wer schon Schmutziges trägt, nimmt im Vorbeigehen mit, was auf den Tischen steht; mit leeren Händen muss man zugreifen, und vier Teller sind genug', () => {
  const { k, z, s, e } = abend(STUFE.cuisine), weit = (i, j) => Math.hypot(STATIONEN[i].x - STATIONEN[j].x, STATIONEN[i].z - STATIONEN[j].z) > FLINK.daneben[1] + 0.1, a = PLAN.TISCHE[0], b = PLAN.TISCHE.find((i) => weit(a, i)), schmutz = (i) => Object.assign(z.tische[i], { dreckig: true, gast: null }); still(k); schmutz(a); schmutz(b);
  hin(k, b); laufe(k, 0.2); assert.equal(s.hand, null); assert.equal(z.tische[b].dreckig, true); tu(k, a, 'abraeumen'); assert.equal(s.hand.anzahl, 1); assert.equal(z.tische[b].dreckig, true, 'zu weit weg');
  hin(k, b); laufe(k, 0.1); assert.equal(s.hand.anzahl, 2); assert.equal(z.tische[b].dreckig, false); assert.deepEqual([e('klirr').at(-1).z, e('klirr').at(-1).n, e('klirr').at(-1).vorbei], [b, 1, true]); schmutz(b); s.hand.anzahl = 4; laufe(k, 0.2); assert.equal(s.hand.anzahl, 4); assert.equal(z.tische[b].dreckig, true);
});

// ---------- Mensa ----------
test('Mensa: Ein Druck schöpft Kelle um Kelle, was auf dem Tablett fehlt, und schiebt es hinüber; ein Schritt weg, und es hört auf', () => {
  const m = mitGast(STUFE.mensa, 'menu1'), { k, z, s, gast, e } = m, id = gast.platz; ['stock', 'erbse', 'hackball'].forEach((x, i) => { z.gef[PLAN.SCHALEN[i]].schale = { zutat: x, n: 9, k: 0.95, b: 0.3 }; }); z.gef[id].teller.teile = []; assert.deepEqual(bietet(k, id), ['schoepfen', 'mini']); assert.match(text(k, id, 'schoepfen'), new RegExp(gast.name)); druecke(k, id, 'schoepfen'); laufe(k, 0.6); const n = z.gef[id].teller.teile.length; assert.ok(n > 0); const x = s.x; s.x += 0.5; laufe(k, 1); assert.equal(z.gef[id].teller.teile.length, n); assert.equal(s.tut, null); s.x = x;
  tu(k, id, 'schoepfen'); laufe(k, 5, () => gast.zustand !== 'wartet'); assert.notEqual(gast.zustand, 'wartet'); assert.ok(!(gast.makel || []).some((y) => y.sichtbar), JSON.stringify(gast.makel)); assert.ok(e('schoepft').length >= 3);
});
test('Mensa: Die leere Schale bringt man gleich mit zum Kessel', () => {
  const { k, z, s } = abend(STUFE.mensa); still(k); const g = z.gef.kessel1, K = datenVon('mensa').KESSEL; Object.assign(g, { zutat: 'erbse', n: K.sack, k: 0.9, gar: true }); assert.equal(bietet(k, 'kessel1')[0], 'unterstellen'); tu(k, 'kessel1', 'unterstellen'); assert.ok(g.schale && !(g.schale.n > 0)); assert.equal(s.hand, null); assert.equal(bietet(k, 'kessel1')[0], 'kippen'); Object.assign(g, { schale: null, k: 0.1, gar: false }); assert.equal(bietet(k, 'kessel1')[0], 'ruehren', 'solange es kocht, rührt man');
});

// ---------- Rösti und Ei ----------
test('Rösti und Spiegelei: Ein Druck am Herd macht aus zwei gehackten Kartoffeln zwei Rösti und aus dem Ei ein Spiegelei; von Hand geht beides auch', () => {
  const { k, z, s, fest, e } = mitGast(STUFE.ochsen, 'roestinature'); fest.r = 0.9; const p = z.gef.pfanne1; tu(k, 'kartoffel', 'nehmen'); tu(k, 'brett1', 'zack'); assert.match(text(k, 'pfanne1', 'ablegen'), /Rösti/); assert.ok(bietet(k, 'pfanne1').includes('hand')); tu(k, 'pfanne1', 'ablegen'); assert.deepEqual(p.teile.map((t) => t.z), ['roesti', 'roesti']); assert.equal(s.hand, null); assert.equal(e('roesti').length, 2); assert.ok(Math.hypot(p.teile[0].p[0] - p.teile[1].p[0], p.teile[0].p[2] - p.teile[1].p[2]) > 0.18, 'nebeneinander, nicht aufeinander');
  const h = mitGast(STUFE.huette, 'roestiei'); tu(h.k, 'ei', 'nehmen'); assert.match(text(h.k, 'pfanne1', 'ablegen'), /Ei in die Pfanne/); tu(h.k, 'pfanne1', 'ablegen'); assert.ok(h.z.gef.pfanne1.teile.length >= 1 && h.z.gef.pfanne1.teile.every((t) => t.z === 'spiegelei')); h.z.gef.pfanne2.teile = []; tu(h.k, 'ei', 'nehmen'); druecke(h.k, 'pfanne2', 'hand'); assert.equal(h.s.mini, 'pfanne2'); assert.ok(h.z.gef.pfanne2.teile.some((t) => t.z === 'ei'), 'noch ist es ganz');
});

// ---------- Der goldene Pfeil ----------
test('Der goldene Pfeil geht den schnellen Weg: eine Portion Pommes in höchstens sechs Handgriffen, und die nächsten zwei in je drei', () => {
  const { k, z, s, gast } = mitGast(1, 'portion'), wege = []; let geliefert = 0; const folge = (bis) => { for (let i = 0; i < 30 * 200 && !bis(); i++) { if (i % 15 === 0 && !(s.tut && z.t < s.tut.bis)) { const h = hinweis(z, s); if (h) { hin(k, h.ziel); wege.push(`${h.ziel}:${h.a}`); k.befehl('p0', { t: 'tun', z: h.ziel, a: h.a }); } } k.schritt(1 / 30); } };
  folge(() => gast.zustand !== 'wartet'); assert.deepEqual(wege, ['kartoffel:nehmen', 'brett1:zack', 'fritteuse:ablegen', 'fritteuse:tellern', `${gast.platz}:drauf`, `${gast.platz}:reichen`]); wege.length = 0; laufe(k, 30, () => !z.gef[gast.platz].gast); still(k);
  for (; geliefert < 2; geliefert++) { k.plan.gast = 0; laufe(k, 60, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); k.plan.gast = 1e9; const g = Object.values(z.gaeste).find((x) => x.zustand === 'wartet'); g.gericht = 'portion'; wege.length = 0; folge(() => g.zustand !== 'wartet'); assert.deepEqual(wege.filter((x) => !/^(tisch|spuele)/.test(x)).map((x) => x.split(':')[1]), ['tellern', 'drauf', 'reichen'], 'der Korb reicht für drei'); }
});

// ---------- Ganze Abende ----------
const VON_HAND = [[1, 1], [2, 2], [3, 1], [4, 2], [5, 2], [7, 1], [8, 2], [10, 1], [11, 2], [12, 2], [13, 1], [14, 2], [15, 2]];
for (const [stufe, n] of VON_HAND) test(`Von Hand: Stufe ${stufe}, ${n} Koch/Köche spielen überall das Minispiel statt des einen Drucks, und der Abend geht auf`, () => {
  const { k, hang, ende } = spiele(n, 1, 4711, Roboter, { stufe, vonHand: true }); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false); assert.ok(ende.bedient >= 3 && ende.bedient > ende.gegangen, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`);
});

/**
 * Handgriffe je Teller, ein Anfänger allein (jeder Druck auf einen Knopf zählt). vorher: gemessen vor der flinken Küche. hoechst: dieser Anteil davon darf es jetzt sein.
 * Die Hälfte ist das Ziel. Drei Orte liegen darüber, weil dort etwas mitzählt, das ein Minispiel bleibt: in der Mensa das Kippen (gehalten, zählt fünfmal je Schale: hier
 * ohne), im Ochsen das Bier (zwei Handgriffe je Glas), im Finale Bestellung, Servieren und Abräumen am Tisch.
 */
const ZIEL = { 1: [13, 0.5], 3: [9.5, 0.55], 5: [7.8, 0.68], 7: [19.6, 0.62], 10: [18.8, 0.5], 13: [18.7, 0.42], 15: [14.9, 0.66] };
for (const [stufe, [vorher, hoechst]] of Object.entries(ZIEL)) test(`Handgriffe: Stufe ${stufe}, höchstens ${Math.round(hoechst * 100)} % von vorher (${vorher} je Teller)`, () => {
  let griffe = 0, bedient = 0; for (const samen of [988, 1965]) { const { hang, ende, R } = spiele(1, 1, samen, Anfaenger, { stufe: +stufe }); assert.deepEqual(hang, []); griffe += R.r0.log.filter((x) => !x.includes('Taste halten), bis') && !(stufe === '5' && / kippen \(Taste halten\)/.test(x))).length; bedient += ende.bedient; assert.ok(ende.sterne >= 6, `${ende.sterne / 2} Sterne`); assert.ok(hinUndHer(R).length <= 2, hinUndHer(R).slice(0, 3).join(', ')); }
  assert.ok(griffe / bedient <= vorher * hoechst, `${(griffe / bedient).toFixed(1)} Handgriffe je Teller`);
});
test('Handgriffe: Die ersten sechs Teller an der Raststätte gehen einem Anfänger in höchstens dreissig von der Hand (vorher waren es 76)', () => {
  const zahlen = [988, 1965, 2942, 3919].map((samen) => {
    let sam = samen; const k = new Kueche({ r: () => (sam = (sam * 16807) % 2147483647) / 2147483647, senden: () => {} }); k.beitreten('r0', 'Robo', 0); const x = new Anfaenger(k, 'r0', { kennt: true }); k.einstellen({ stufe: 1 }); k.los([]); for (let i = 0; i < 30 * 600 && k.z.phase === 'abend' && k.zahlen.bedient < 6; i++) { k.schritt(1 / 30); x.schritt(1 / 30); } assert.equal(k.zahlen.bedient, 6); return x.log.length;
  });
  assert.ok(zahlen.reduce((a, x) => a + x, 0) / zahlen.length <= 30, zahlen.join(', ')); amOrt(FINALE);
});
