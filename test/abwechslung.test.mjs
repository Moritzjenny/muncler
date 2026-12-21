// Was jeden Abend anders macht: Karten und Abstimmung, Mottos, Sonderwünsche, Titel
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { neuesStueck, koerper, zerteilen, RIESE } from '../src/gemeinsam/form.js';
import { MOTTOS, KARTEN, GERICHTE, WUENSCHE, TITEL, ZUG, RIESIG } from '../src/gemeinsam/daten.js';
import { rezept, pruefe, vorlage } from '../src/gemeinsam/wuensche.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { richteAn } from './hilfe/roboter.mjs';
import { spiele, hinUndHer } from './hilfe/abende.mjs';

const zufall = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const neu = (n, abend, samen) => { const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.z.abend = abend; return { k, z: k.z, aus, e: (was) => aus.filter((m) => m.e === was) }; };
const laufe = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
let nr = 1; const stuecke = (zutat, n, v = 0) => { let l = [neuesStueck(nr++, zutat, v)]; const g = koerper(l[0]), [a, b] = [g.min[0], g.max[0]]; for (let i = 1; i < n; i++) l = l.flatMap((t) => zerteilen(t, [1, 0, 0], a + ((b - a) * i) / n) || [t]); return l.map((t, i) => ({ ...t, i: nr++, k: 1, b: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8], p: [0.05 * Math.cos(i * 2), 0.04, 0.05 * Math.sin(i * 2)] })); };
const teller = (g) => ({ art: 'teller', teile: rezept(g).teile.flatMap((t) => stuecke(t.z, t.stuecke)), sauce: [], gruen: [], salz: 10 });

test('Am ersten Abend geht es gleich los, ab dem zweiten liegen drei verschiedene Karten aus', () => {
  const a = neu(1, 1); a.k.befehl('p0', { t: 'start' }); assert.equal(a.z.phase, 'abend'); assert.deepEqual(a.z.motto, []);
  for (let abend = KARTEN.ab; abend < 9; abend++) { const { k, z } = neu(2, abend, 30 + abend); k.befehl('p0', { t: 'start' }); assert.equal(z.phase, 'wahl'); const l = z.karten.flat(); assert.equal(z.karten.length, 3); assert.equal(new Set(l).size, l.length, 'nichts doppelt'); assert.equal(l.length, abend >= KARTEN.doppelt ? 6 : 3); assert.ok(l.every((m) => MOTTOS[m].ab <= abend), `${l} am Abend ${abend}`); }
  for (let s = 1; s < 30; s++) { const { k, z } = neu(1, 7, s * 91); k.befehl('p0', { t: 'start' }); assert.ok(!z.karten.flat().includes('band'), 'allein hat man niemanden zum Zusammenbinden'); }
});
test('Wer allein ist, wählt und fängt an', () => { const { k, z } = neu(1, 3); k.befehl('p0', { t: 'start' }); laufe(k, 30); assert.equal(z.phase, 'wahl', 'ohne Stimme wird gewartet'); const m = z.karten[1]; k.befehl('p0', { t: 'stimme', k: 1 }); laufe(k, 2); assert.equal(z.phase, 'abend'); assert.deepEqual(z.motto, m); assert.equal(z.karten, null); });
test('Die Mehrheit entscheidet, bei Gleichstand das Los, und niemand kann alle aufhalten', () => {
  const a = neu(3, 4); a.k.befehl('p0', { t: 'start' }); const m = a.z.karten[2]; a.k.befehl('p0', { t: 'stimme', k: 2 }); a.k.befehl('p1', { t: 'stimme', k: 0 }); laufe(a.k, 3); assert.equal(a.z.gewaehlt, null, 'einer fehlt noch'); a.k.befehl('p1', { t: 'stimme', k: 2 }); a.k.befehl('p2', { t: 'stimme', k: 1 }); assert.equal(a.z.gewaehlt, 2); a.k.befehl('p1', { t: 'stimme', k: 1 }); laufe(a.k, KARTEN.pause + 0.5); assert.deepEqual(a.z.motto, m, 'umstimmen geht danach nicht mehr');
  const gewonnen = new Set(); for (let s = 1; s < 25; s++) { const b = neu(2, 4, s * 77); b.k.befehl('p0', { t: 'start' }); b.k.befehl('p0', { t: 'stimme', k: 0 }); b.k.befehl('p1', { t: 'stimme', k: 3 }); assert.ok([0, 3].includes(b.z.gewaehlt)); assert.equal(b.e('gewaehlt')[0].los, true); gewonnen.add(b.z.gewaehlt); laufe(b.k, 3); if (b.z.gewaehlt === null && !b.z.motto.length) assert.equal(b.z.phase, 'abend', 'normaler Abend'); } assert.equal(gewonnen.size, 2, 'mal so, mal so');
  const c = neu(2, 4); c.k.befehl('p0', { t: 'start' }); c.k.befehl('p0', { t: 'stimme', k: 1 }); laufe(c.k, KARTEN.frist - 1); assert.equal(c.z.phase, 'wahl'); laufe(c.k, 5); assert.equal(c.z.phase, 'abend', 'nach der Frist geht es ohne die andere Person los');
  const d = neu(2, 4); d.k.befehl('p0', { t: 'start' }); d.k.befehl('p1', { t: 'stimme', k: 0 }); d.k.verlassen('p0'); laufe(d.k, 3); assert.equal(d.z.phase, 'abend', 'wer geht, hält niemanden auf');
  const e = neu(1, 4); e.k.befehl('p0', { t: 'start' }); for (const k of [-1, 4, 1.5, '0', null, NaN]) e.k.befehl('p0', { t: 'stimme', k }); assert.deepEqual(e.z.stimmen, {});
});
test('Neues kommt zuerst: In acht Abenden kommt fast alles einmal dran, und nie zweimal hintereinander dasselbe', () => {
  const { k, z } = neu(2, 2); let vorher = []; const da = new Set(); for (let i = 0; i < 8; i++) { k.befehl('p0', { t: 'start' }); const l = z.karten.flat(); assert.ok(!vorher.some((m) => l.includes(m)), `${vorher} gleich wieder auf ${l}`); for (const p of ['p0', 'p1']) k.befehl(p, { t: 'stimme', k: 0 }); laufe(k, 2); assert.equal(z.phase, 'abend'); vorher = z.motto; for (const m of z.motto) da.add(m); k.beenden(false); } assert.ok(da.size >= 7, [...da].join());
});
test('Jeder Sonderwunsch lässt sich erfüllen, und von selbst erfüllt er sich nicht', () => {
  for (const wunsch in WUENSCHE) for (const gericht of ['steak_kartoffel', 'salat', 'steak_karotte']) {
    if (wunsch === 'fein' && gericht !== 'steak_kartoffel') continue; const g = { gericht, wunsch, zeichen: 'K' }; if (wunsch === 'fein') g.teile = GERICHTE[gericht].teile.map((t) => (t.stuecke > 1 ? { ...t, stuecke: 8, hoechst: 0.22 } : t)); const t = teller(g);
    if (!['ohnesauce', 'gesicht', 'fein'].includes(wunsch)) assert.ok(!makel(t, g).wunsch.ok, `${wunsch} bei ${gericht} ist schon erfüllt: ${makel(t, g).wunsch.text}`);
    const r = richteAn(t, g); t.sauce = r.sauce; t.gruen = r.gruen; for (const n of r.teile) Object.assign(t.teile.find((x) => x.i === n.i), { p: n.p, q: n.q }); const u = makel(t, g); assert.ok(u.wunsch.ok, `${wunsch} bei ${gericht}: ${u.wunsch.text}`); assert.ok(!u.some((m) => m.art === 'wunsch'));
  }
});
test('Ein vergessener Wunsch fällt auf, und alles zuzukleistern ist kein Herz', () => {
  const g = { gericht: 'steak_kartoffel', wunsch: 'herz', zeichen: 'A' }, t = teller(g); assert.ok(makel(t, g).some((m) => m.art === 'wunsch' && m.sichtbar && m.wunsch === 'herz')); assert.ok(vorlage('herz').length > 20);
  for (let x = -200; x <= 200; x += 22) for (let z = -200; z <= 200; z += 22) if (Math.hypot(x, z) < 210) t.sauce.push([x, 30, z, 30]); const u = pruefe(t, g, 1); assert.ok(!u.ok && /daneben/.test(u.text), u.text);
  const s = { gericht: 'salat', wunsch: 'ohnesauce' }, v = teller(s); assert.ok(!makel(v, s).some((m) => m.sichtbar && m.art === 'trockenteller'), 'ohne Sauce war ja gewünscht'); v.sauce = [[0, 20, 0, 20]]; assert.ok(makel(v, s).some((m) => m.art === 'wunsch'));
});
test('Wünsche passen zum Gericht', () => {
  for (let s = 1; s < 120; s++) { const { k } = neu(1, 2 + (s % 7), s * 13); k.los(s % 3 ? [] : ['riesen']); for (const gericht in GERICHTE) { const g = { gericht }, w = (g.wunsch = k.wuenschtSich(g)); g.teile = k.rezeptFuer(g); if (!w) continue; const R = GERICHTE[gericht]; if (['see', 'ohnesauce'].includes(w)) assert.ok(R.sauce, `${w} bei ${gericht}`); if (w === 'turm') assert.ok(R.turm, gericht); if (k.z.abend < 3) assert.ok(WUENSCHE[w].leicht, w); if (w === 'fein') assert.ok(g.teile.some((t, i) => t.stuecke > R.teile[i].stuecke)); } }
});
test('Riesengemüse ist wirklich riesig und lässt sich schneiden', () => {
  for (const z of ['karotte', 'tomate', 'kartoffel', 'gurke', 'zwiebel']) { const klein = koerper(neuesStueck(1, z, 0)), gross = neuesStueck(2, z, RIESE); assert.ok(Math.abs(koerper(gross).volumen / klein.volumen - RIESIG.mal ** 3) < 0.05, z); const t = zerteilen(gross, [1, 0, 0], 0); assert.ok(t && Math.abs(koerper(t[0]).volumen + koerper(t[1]).volumen - koerper(gross).volumen) < koerper(gross).volumen * 0.02); }
  const { k, z } = neu(1, 4); k.los(['riesen']); z.sp.p0.raum = 'k'; k.befehl('p0', { t: 'tun', z: 'karotte', a: 'nehmen' }); laufe(k, 60); assert.ok(Object.values(z.gaeste).every((g) => rezept(g).teile.every((t, i) => t.stuecke >= GERICHTE[g.gericht].teile[i].stuecke)));
});
test('Bei Kerzenlicht sieht der Gast weniger', () => { const t = { art: 'teller', teile: stuecke('steak', 1).concat(stuecke('kartoffel', 4)), sauce: [[0, 60, 0, 30], [60, 60, 0, 30], [-60, 60, 0, 30]], gruen: [], salz: 10 }; const n = (d) => { let m = 0; for (let b = 1; b < 2.6; b += 0.1) { for (const st of t.teile) st.b = [0.8, 0.8, 0.8, b, 0.8, 0.8]; m += makel(t, 'steak_kartoffel', d).filter((x) => x.sichtbar).length; } return m; }; assert.ok(n(true) <= n(false)); });
test('Der Nachtzug: Wer läuft, stolpert, wer steht oder arbeitet, nicht', () => {
  const { k, z, e } = neu(3, 4); k.los(['zug']); for (const [i, s] of Object.values(z.sp).entries()) Object.assign(s, { raum: 'k', x: -3 + i * 2.6, z: 2.4, g: i ? 0 : 1 }); const gefallen = new Set(); let bebt = 0;
  for (let i = 0; i < 30 * 130; i++) { k.schritt(1 / 30); for (const s of Object.values(z.sp)) { if (s.liegt > 0) { gefallen.add(s.id); assert.ok(k.bebt || bebt, 'nur wenn es bebt'); } if (!s.liegt) s.g = s.id === 'p0' ? 1 : 0; } if (k.bebt) bebt = 60; else bebt = Math.max(0, bebt - 1); }
  assert.ok(e('zug').length >= 2 && e('zug').every((m) => m.in === ZUG.vorwarnung)); assert.deepEqual([...gefallen], ['p0']);
});
test('In die Möbel gerutscht: nur an rutschigen Abenden, und nur mit vernünftigen Zahlen', () => {
  const a = neu(1, 4); a.k.los([]); a.k.befehl('p0', { t: 'sturz', x: 3, z: 0 }); assert.ok(!a.z.sp.p0.liegt); const b = neu(1, 4); b.k.los(['seife']); b.k.befehl('p0', { t: 'sturz', x: 1e9, z: NaN }); assert.ok(b.z.sp.p0.liegt > 0); laufe(b.k, 4); assert.ok(Number.isFinite(b.z.sp.p0.x) && Math.abs(b.z.sp.p0.x) < 6 && !b.z.sp.p0.liegt);
});
test('Am Ende bekommt jeder Koch einen eigenen Titel', () => { const { ende } = spiele(3, 4, 515, undefined, { motto: ['seife'] }); assert.equal(ende.titel.length, 3); assert.equal(new Set(ende.titel.map((t) => t.id)).size, 3); for (const t of ende.titel) { assert.ok(TITEL[t.id].titel); assert.ok(TITEL[t.id].text(t.n).length > 5); } assert.deepEqual(ende.motto, ['seife']); });
test('Wollen zwei Gäste dieselbe Zutat verschieden klein, hebt ein Hinweis den anderen nicht auf', () => { for (const [n, abend, samen] of [[2, 3, 4009], [3, 6, 2055], [4, 6, 101]]) { const h = hinUndHer(spiele(n, abend, samen).R); assert.ok(h.length <= 3, h.slice(0, 4).join(', ')); } });
test('Was man an früheren Abenden hatte, kommt später dran, und Unsinn vom Browser schadet nicht', () => {
  for (let s = 1; s < 20; s++) { const { k, z } = neu(2, 5, s * 31), alle = Object.keys(MOTTOS); k.erinnere(Object.fromEntries(alle.filter((m) => !['zug', 'mond', 'dunkel'].includes(m)).map((m) => [m, 3]))); k.befehl('p0', { t: 'start' }); assert.deepEqual(z.karten.flat().sort(), ['dunkel', 'mond', 'zug']); }
  for (const l of [null, 7, 'mond', [], { mond: '3', zug: -4, quatsch: 5, seife: 1e9, band: NaN, toString: 3 }]) { const { k, z } = neu(1, 5); k.erinnere(l); assert.ok(Object.values(k.gehabt).every((n) => n > 0 && n <= 99) && !('quatsch' in k.gehabt)); k.befehl('p0', { t: 'start' }); assert.equal(z.karten.length, 3); }
});
test('Wer während der Wahl dazukommt, wählt mit', () => { const { k, z } = neu(1, 4); k.befehl('p0', { t: 'start' }); k.beitreten('neu', 'Neu', 1); k.befehl('p0', { t: 'stimme', k: 0 }); laufe(k, 3); assert.equal(z.gewaehlt, null, 'auf die neue Person wird gewartet'); k.befehl('neu', { t: 'stimme', k: 0 }); laufe(k, 2); assert.equal(z.phase, 'abend'); });
test('Aus Versehen stösst man niemanden vom Brett weg und niemanden gleich nochmals um, mit Anlauf schon', () => {
  const { k, z } = neu(2, 4); k.los(['espresso']); const { p0: a, p1: b } = z.sp; Object.assign(a, { raum: 'k', x: 0, z: 2.2 }); Object.assign(b, { raum: 'k', x: 0.5, z: 2.2 }); laufe(k, 3); k.befehl('p0', { t: 'rempeln', wen: 'p1' }); assert.ok(b.liegt > 0, 'wer rennt, rennt um');
  for (let i = 0; i < 300 && b.liegt > 0; i++) k.schritt(1 / 30); assert.ok(!b.liegt); Object.assign(b, { x: 0.5, z: 2.2 }); laufe(k, 0.7); k.befehl('p0', { t: 'rempeln', wen: 'p1' }); assert.ok(!b.liegt, 'eben erst aufgestanden'); laufe(k, 3); b.mini = 'brett1'; k.befehl('p0', { t: 'rempeln', wen: 'p1' }); assert.ok(!b.liegt, 'arbeitet gerade');
  k.befehl('p0', { t: 'o', r: 'k', x: 0, z: 2.2, w: 1.57, g: 2 }); k.befehl('p0', { t: 'rempeln', wen: 'p1' }); assert.ok(b.liegt > 0, 'mit Anlauf ist es Absicht');
});
// Ich-Sicht: Am Pass steht man von der Küche her vor dem Teller, also um eine Vierteldrehung anders als im Blick von oben. Der Teller ist rund:
// Darum gilt ein Bild in jeder der vier Richtungen, und beim Anrichten bleibt die Vorlage in der Richtung stehen, in der man angefangen hat.
test('Herz und Monogramm gelten in jeder der vier Richtungen', () => {
  for (const g of [{ gericht: 'steak_kartoffel', wunsch: 'herz' }, { gericht: 'steak_kartoffel', wunsch: 'monogramm', zeichen: 'K' }, { gericht: 'steak_kartoffel', wunsch: 'gesicht' }]) {
    const v = vorlage(g.wunsch, g.zeichen), leer = { teile: [], sauce: [], gruen: [], salz: 0 };
    for (let r = 0; r < 4; r++) {
      const c = [1, 0, -1, 0][r], s = [0, 1, 0, -1][r], t = { ...leer, sauce: v.map(([x, z]) => [Math.round((x * c + z * s) * 1000), 30, Math.round((z * c - x * s) * 1000), 18]) }, u = pruefe(t, g);
      assert.ok(u.ok, `${g.wunsch} um ${r} Vierteldrehungen: ${u.text}`);
    }
    // Noch nichts gemalt: Die Vorlage steht so, wie man gerade am Teller steht
    for (const d of [0, -1, 2, 1]) { const u = pruefe({ ...leer, dreh: d }, g); assert.equal(u.dreh, (d + 4) % 4); assert.ok(!u.ok); }
    // Halb fertig: Die Vorlage bleibt in der Richtung stehen, die sich der Teller gemerkt hat, auch wenn jemand von einer anderen Seite dazukommt
    const halb = { ...leer, dreh: 3, sauce: v.slice(0, Math.ceil(v.length * 0.6)).map(([x, z]) => [Math.round(-z * 1000), 30, Math.round(x * 1000), 18]) }, u = pruefe(halb, g); assert.equal(u.dreh, 3, g.wunsch); assert.ok(!u.ok && u.punkte.filter((q) => q[2]).length > u.punkte.length * 0.5, g.wunsch);
  }
});
