// Was jeden Abend anders macht: Sonderwünsche und Titel. Dazu grosse Stücke, Rutschen und Rempeln
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { neuesStueck, koerper, zerteilen, RIESE } from '../src/gemeinsam/form.js';
import { GERICHTE, WUENSCHE, TITEL, RIESIG } from '../src/gemeinsam/daten.js';
import { rezept, pruefe, vorlage } from '../src/gemeinsam/wuensche.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { richteAn } from './hilfe/roboter.mjs';
import { spiele, hinUndHer } from './hilfe/abende.mjs';

const zufall = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const neu = (n, abend, samen) => { const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.z.abend = abend; return { k, z: k.z, aus, e: (was) => aus.filter((m) => m.e === was) }; };
const laufe = (k, sek) => { for (let i = 0; i < sek * 30; i++) k.schritt(1 / 30); };
let nr = 1; const stuecke = (zutat, n, v = 0) => { let l = [neuesStueck(nr++, zutat, v)]; const g = koerper(l[0]), [a, b] = [g.min[0], g.max[0]]; for (let i = 1; i < n; i++) l = l.flatMap((t) => zerteilen(t, [1, 0, 0], a + ((b - a) * i) / n) || [t]); return l.map((t, i) => ({ ...t, i: nr++, k: 1, b: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8], p: [0.05 * Math.cos(i * 2), 0.04, 0.05 * Math.sin(i * 2)] })); };
const teller = (g) => ({ art: 'teller', teile: rezept(g).teile.flatMap((t) => stuecke(t.z, t.stuecke)), sauce: [], gruen: [], salz: 10 });

test('Jeder Abend fängt gleich an, sobald jemand den Knopf drückt', () => { for (const abend of [1, 2, 5, 9]) { const { k, z, e } = neu(2, abend, 30 + abend); k.befehl('p0', { t: 'start' }); assert.equal(z.phase, 'abend'); assert.deepEqual(z.verrueckt, []); assert.equal(e('start').length, 1); } });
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
  for (let s = 1; s < 120; s++) { const { k } = neu(1, 2 + (s % 7), s * 13); k.los(); for (const gericht in GERICHTE) { const g = { gericht }, w = (g.wunsch = k.wuenschtSich(g)); g.teile = k.rezeptFuer(g); if (!w) continue; const R = GERICHTE[gericht]; if (['see', 'ohnesauce'].includes(w)) assert.ok(R.sauce, `${w} bei ${gericht}`); if (w === 'turm') assert.ok(R.turm, gericht); if (k.z.abend < 3) assert.ok(WUENSCHE[w].leicht, w); if (w === 'fein') assert.ok(g.teile.some((t, i) => t.stuecke > R.teile[i].stuecke)); } }
});
test('Riesige Stücke sind wirklich riesig und lassen sich schneiden (Versuche 3 und 4)', () => {
  for (const z of ['karotte', 'tomate', 'kartoffel', 'gurke', 'zwiebel']) { const klein = koerper(neuesStueck(1, z, 0)), gross = neuesStueck(2, z, RIESE); assert.ok(Math.abs(koerper(gross).volumen / klein.volumen - RIESIG.mal ** 3) < 0.05, z); const t = zerteilen(gross, [1, 0, 0], 0); assert.ok(t && Math.abs(koerper(t[0]).volumen + koerper(t[1]).volumen - koerper(gross).volumen) < koerper(gross).volumen * 0.02); }
});
test('Im Tunnel sieht der Gast weniger', () => { const t = { art: 'teller', teile: stuecke('steak', 1).concat(stuecke('kartoffel', 4)), sauce: [[0, 60, 0, 30], [60, 60, 0, 30], [-60, 60, 0, 30]], gruen: [], salz: 10 }; const n = (d) => { let m = 0; for (let b = 1; b < 2.6; b += 0.1) { for (const st of t.teile) st.b = [0.8, 0.8, 0.8, b, 0.8, 0.8]; m += makel(t, 'steak_kartoffel', d).filter((x) => x.sichtbar).length; } return m; }; assert.ok(n(true) <= n(false)); });
test('In die Möbel gerutscht: nur, wenn es rutscht (Versuch 4), und nur mit vernünftigen Zahlen', () => {
  const a = neu(1, 4); a.k.los(); a.k.befehl('p0', { t: 'sturz', x: 3, z: 0 }); assert.ok(!a.z.sp.p0.liegt); const b = neu(1, 4); b.k.los(); b.z.verrueckt = ['seife']; b.k.befehl('p0', { t: 'sturz', x: 1e9, z: NaN }); assert.ok(b.z.sp.p0.liegt > 0); laufe(b.k, 4); assert.ok(Number.isFinite(b.z.sp.p0.x) && Math.abs(b.z.sp.p0.x) < 6 && !b.z.sp.p0.liegt);
});
test('Am Ende bekommt jeder Koch einen eigenen Titel', () => { const { ende } = spiele(3, 4, 515); assert.equal(ende.titel.length, 3); assert.equal(new Set(ende.titel.map((t) => t.id)).size, 3); for (const t of ende.titel) { assert.ok(TITEL[t.id].titel); assert.ok(TITEL[t.id].text(t.n).length > 5); } });
test('Wollen zwei Gäste dieselbe Zutat verschieden klein, hebt ein Hinweis den anderen nicht auf', () => { for (const [n, abend, samen] of [[2, 3, 4009], [3, 6, 2055], [4, 6, 101]]) { const h = hinUndHer(spiele(n, abend, samen).R); assert.ok(h.length <= 3, h.slice(0, 4).join(', ')); } });
test('Aus Versehen stösst man niemanden vom Brett weg und niemanden gleich nochmals um, mit Anlauf schon', () => {
  const { k, z } = neu(2, 4); k.los(); z.verrueckt = ['espresso']; const { p0: a, p1: b } = z.sp; Object.assign(a, { raum: 'k', x: 0, z: 2.2 }); Object.assign(b, { raum: 'k', x: 0.5, z: 2.2 }); laufe(k, 3); k.befehl('p0', { t: 'rempeln', wen: 'p1' }); assert.ok(b.liegt > 0, 'wer rennt, rennt um');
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
