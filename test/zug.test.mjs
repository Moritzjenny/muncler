// Ort 7, der Speisewagen im Panoramazug: Tischservice in Nischen, und der Wagen fährt. Gäste steigen an den Halten zu und an ihrem Halt aus, bedient oder nicht;
// Kurven kündigen sich an und ziehen dann alles Lose nach aussen; die Suppe schwappt im Teller. Auf der zweiten Fahrt kommen Torte, Kaffee und Tunnels dazu,
// und der Kondukteur geht nach Fahrplan durch die Küche.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, PLAN, RAUM, EINGANG, STUHL, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { FINALE, LEITER, ORTE, stufe, naechsteStufe, regeln, datenVon, gerichteVon, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper, zerteilen, tiefe, tortenstueck, TORTE_GRAD } from '../src/gemeinsam/form.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { imTunnel, inKurve, istSuppe, willKaffee, tortenArt } from '../src/gemeinsam/fahrt.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ERSTE = 13;      // die Stufe der Laufbahn, auf der der Speisewagen beginnt (Hochzeit 12, Speisewagen 13–14, dann das Finale)
const D = datenVon('zug'), F = D.FAHRT, K = F.kaffee;
/** Der Speisewagen mit n Köchen, Fahrt 1 oder 2. aus: alle Nachrichten. fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function zug(n = 1, fahrt = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: ERSTE - 1 + fahrt }); k.los(); return { k, z: k.z, aus, fest, s: k.z.sp.p0, e: (name) => aus.filter((m) => m.e === name) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (const d of [0.6, 0.8, 1.0]) for (let a = 0; a < 6.3; a += 0.2) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const bietet = (k, id, wer = 'p0') => { hin(k, id, wer); return aktionen(k.z, k.z.sp[wer], id).map((x) => x.a); };
const tu = (k, id, a, wer = 'p0') => { assert.ok(bietet(k, id, wer).includes(a), `${id}: «${a}» wird nicht angeboten (${aktionen(k.z, k.z.sp[wer], id).map((x) => x.a)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
const sagte = (m, g) => m.aus.filter((x) => x.e === 'sagt' && x.g === g.id).at(-1)?.text;
/** Die Strecke ist ruhig: keine Kurve, kein Tunnel, kein Kondukteur mehr */
const ruhig = (k) => { k.fahrt.los.length = 0; };
/** Der Zug fährt gleich in den Halt i ein (eine Zehntelsekunde vorher); bis dorthin ist schon zugestiegen */
const vorHalt = (k, i) => { const f = k.z.fahrt; ruhig(k); Object.assign(f, { halt: i, steht: false, kurve: null, tunnel: null }); k.z.t = f.an[i] - 0.1; k.fahrt.ein = i - 1; };
/** Der Zug ist auf freier Strecke, weit vor dem nächsten Halt */
const unterwegs = (k) => { ruhig(k); laufe(k, 30, () => !k.z.fahrt.steht); assert.equal(k.z.fahrt.steht, false); };

let nr = 4e6;
const stueck = (zutat, o = {}) => { const t = { ...neuesStueck(nr++, zutat, 0), ...o }; if (!o.p) t.p = [0, tiefe(t) + 0.001, 0]; return t; };
/** Eine Tomate, in n etwa gleich grosse Stücke geschnitten und gekocht */
function tomaten(n = 4, gar = 0.95) {
  let l = [{ ...neuesStueck(nr++, 'tomate', 0), p: [0, 0.03, 0] }];
  while (l.length < n) { const st = l.sort((a, b) => koerper(b).anteil - koerper(a).anteil)[0], kp = koerper(st), w = l.length * 1.3, e = [Math.cos(w), 0, Math.sin(w)], t = zerteilen(st, e, e[0] * (st.p[0] + kp.mitte[0]) + e[2] * (st.p[2] + kp.mitte[2])); assert.ok(t, 'der Schnitt geht durch'); t[1].i = nr++; l = [...l.filter((x) => x !== st), ...t]; }
  return l.map((t, i) => ({ ...t, k: gar, p: [Math.cos(i * 1.6) * 0.07, 0.03, Math.sin(i * 1.6) * 0.07] }));
}
const leer = () => ({ art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] });
/** Ein Teller Tomatensuppe mit Brötli, angerichtet und so voll, wie pegel sagt */
const suppe = (pegel = 1, o = {}) => ({ art: 'teller', teile: [...tomaten(), stueck('broetli', { p: [0.17, 0.02, 0] })], sauce: [], salz: 12, gruen: [], fertig: true, bruehe: true, pegel, ...o });
/** Ein Teller mit einem Stück Torte, so viele Grad breit */
const torte = (grad = 40) => ({ art: 'teller', teile: [{ ...tortenstueck(nr++, grad), p: [0, 0.03, 0] }], sauce: [], salz: 0, gruen: [], fertig: true });
/** Ein Gast sitzt und wartet auf sein Essen; sonst sitzt niemand im Wagen, die Strecke ist ruhig, und sein Halt ist die Endstation */
function mitGast(fahrt = 1, gericht = 'tomatensuppe', n = 1, samen = 7) {
  const m = zug(n, fahrt, samen), { k, z } = m; ruhig(k); laufe(k, 30, () => Object.values(z.gaeste).some((g) => g.zustand === 'bestellen')); const gast = Object.values(z.gaeste).find((g) => g.zustand === 'bestellen'); assert.ok(gast, 'ein Gast sitzt und will bestellen');
  for (const g of Object.values(z.gaeste)) if (g !== gast) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; }
  tu(k, gast.tisch, 'bestellung'); Object.assign(gast, { gericht, ziel: z.fahrt.halte.length - 1, dame: false }); delete gast.teile; gast.durst = false; laufe(k, 0.1); m.aus.length = 0; assert.equal(gast.zustand, 'wartet'); return { ...m, gast };
}

test('Speisewagen: Er ist gebaut, kommt nach der Hochzeit und hat seine eigenen Regeln, Gerichte und Gäste', () => {
  assert.equal(ORTE.zug.gebaut, true); assert.equal(LEITER[6].id, 'zug'); assert.equal(ORTE.zug.abende, 2); assert.equal(ORTE.zug.abendHeisst, 'Fahrt');
  assert.deepEqual([13, 14].map((n) => stufe(n)), [1, 2].map((abend) => ({ ort: 'zug', abend, von: 2, letzter: abend === 2 }))); assert.equal(naechsteStufe(12), 13); assert.equal(naechsteStufe(13), 14);
  const R = regeln('zug'); assert.equal(R.ausgabe, 'tisch'); assert.equal(R.getraenk, 'kaffee'); for (const x of ['wein', 'hummer', 'kritiker', 'kontrolle', 'wuensche']) assert.equal(R[x], false, x);
  assert.deepEqual(gerichteVon('zug').sort(), ['schoggitorte', 'tomatensuppe']); for (const g of gerichteVon('zug')) for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z], `${g}: ${t.z}`);
  const gaeste = gaesteVon('zug'); assert.equal(gaeste.length, 11); assert.deepEqual(gaeste.filter((g) => g.stamm).map((g) => g.figur).sort(), ['kondukteur', 'reisende'], 'der Kondukteur und Amalie Muncler setzen sich nie von selbst an einen Tisch');
  // Auf der ersten Fahrt gibt es nur Suppe; Torte, Kanne und Tassen kommen auf der zweiten dazu
  const a1 = zug(1, 1), a2 = zug(1, 2); assert.deepEqual([...a1.z.karte], ['tomatensuppe']); assert.deepEqual([...a2.z.karte].sort(), ['schoggitorte', 'tomatensuppe']);
  for (const id of ['kuchen', 'kanne', 'tasse1', 'tasse6']) { assert.ok(!steht(a1.z, id), id); assert.ok(steht(a2.z, id), id); assert.deepEqual(bietet(a1.k, id), []); }
  assert.deepEqual([a1.z.ort, a1.z.stufe, a1.z.abend], ['zug', 13, 1]); assert.deepEqual([a2.z.stufe, a2.z.abend], [14, 2]); assert.equal(PLAN.TISCHE.length, 6); assert.equal(PLAN.PASS.length, 4); assert.equal(PLAN.TOEPFE.length, 2); assert.equal(PLAN.PFANNEN.length, 0);
  amOrt(FINALE); assert.equal(datenVon(FINALE).FAHRT, undefined, 'anderswo fährt nichts');
});

test('Speisewagen: Jeder Spruch ist da, und nirgends steht ein scharfes S', () => {
  const alle = []; const sammle = (x) => { if (typeof x === 'string') alle.push(x); else if (Array.isArray(x)) x.forEach(sammle); else if (x && typeof x === 'object') Object.values(x).forEach(sammle); };
  for (const k of ['FAHRT', 'KAFFEE', 'UNORDNUNG', 'BESTELLT', 'LOB', 'TADEL', 'ABSCHIED', 'DURCHSCHAUT', 'UEBERZEUGT', 'UNGEDULD', 'MAKEL', 'ENTSETZT', 'SAALWURF', 'GETRAGEN', 'UMGERANNT', 'STAUNEN']) { assert.ok(D[k], k); sammle(D[k]); }
  sammle(ORTE.zug.ankunft); sammle(ORTE.zug.abschied); sammle(ORTE.zug.morgen); sammle(ORTE.zug.gaeste); sammle(ORTE.zug.kniff); sammle(ORTE.zug.gerichte);
  assert.ok(alle.length > 200, `${alle.length} Sprüche`); for (const t of alle) assert.ok(!t.includes('ß'), t);
  for (const k of ['einsteigen', 'raus', 'schnell', 'kurve', 'tunnel', 'dunkel', 'dick', 'amalie', 'kontrolle', 'sauber', 'schmutzig']) assert.ok(F.sagt[k].length >= 2, `FAHRT.sagt.${k}`);
  for (const k of ['gut', 'recht', 'knapp', 'voll', 'fleck']) assert.ok(K.sagt[k].length >= 2, `kaffee.sagt.${k}`); for (const k of ['bestellt', 'durstig']) assert.ok(D.KAFFEE.sagt[k].length >= 2);
  const H = D.MAKEL.halbleer; assert.ok(H.was && H.frage.length >= 3 && H.namen.length >= 4, 'die halb leere Suppe hat ihre Frage und ihre Ausreden');
  for (const nr of [1, 2]) { assert.equal(F.halte[nr].length, 6); assert.equal(new Set(F.halte[nr]).size, 6); } assert.equal(F.halte[1].at(-1), F.halte[2][0], 'die zweite Fahrt beginnt, wo die erste endet');
  for (const z of ['zeitung', 'zu', 'leer']) assert.ok(D.ZEILEN[z]); assert.ok(D.ZEILEN.vertuscht(3).includes('3')); assert.ok(D.TITEL.suppe.text(2).includes('2') && D.TITEL.torte.text(1) && D.TITEL.wein.text(3).includes('Tassen'));
});

test('Speisewagen: Die Gäste gehen durch den Gang in ihre Nische und wieder hinaus; alle Stationen sind erreichbar, und nichts steht in einem Möbel', () => {
  amOrt('zug'); const weg = (l, wer) => { for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1)); for (let j = 0; j <= n; j++) { const x = ax + ((bx - ax) * j) / n, z = az + ((bz - az) * j) / n; if (z < RAUM.s.z0 + 0.25) { assert.ok(Math.abs(x - EINGANG.at(-1)[0]) < 0.3, `${wer}: ${x.toFixed(2)}/${z.toFixed(2)} geht durch die Wand statt durch die Wagentür`); continue; } if (Math.min(Math.hypot(x - l.at(-1)[0], z - l.at(-1)[1]), Math.hypot(x - l[0][0], z - l[0][1])) < 0.9) continue; assert.ok(frei('s', x, z, 0.17), `${wer}: bei ${x.toFixed(2)}/${z.toFixed(2)} steht etwas im Weg`); } } };      // das letzte Stück führt in die Bank, das erste aus ihr heraus
  for (const id of PLAN.TISCHE) { const s = STATIONEN[id], sitz = [s.x, s.z - STUHL + 0.06]; weg([...EINGANG.slice(1), ...PLAN.hinein(s), sitz], id + ' hinein'); weg([sitz, ...PLAN.hinaus(sitz[0], sitz[1])], id + ' hinaus'); assert.ok(Math.abs(sitz[1] - (s.z - PLAN.WAGEN.bank + 0.3)) < 0.5, `${id}: Der Gast sitzt auf der Bank seiner Nische`); }
  const { k } = zug(1, 2); for (const id in STATIONEN) if (STATIONEN[id].art !== 'luke') hin(k, id);      // vor jeder Station hat ein Koch Platz
  for (const [id, st] of Object.entries(STATIONEN)) { assert.ok(st.x > RAUM[st.raum].x0 && st.x < RAUM[st.raum].x1 && st.z > RAUM[st.raum].z0 && st.z < RAUM[st.raum].z1, `${id} steht im Raum`); if (st.art === 'tasse') { const t = STATIONEN[st.tisch]; assert.ok(Math.abs(st.x - t.x) < 0.4 && Math.abs(st.z - t.z) < 0.3 && Math.abs(st.x) < Math.abs(t.x), `${id}: Die Tasse steht auf ihrem Tisch, zum Gang hin`); } }
  for (let i = 0; i < 4; i++) { const [x, z] = PLAN.START(i); assert.ok(frei('k', x, z, 0.27), `Koch ${i} steht beim Start frei`); }
  for (const q of F.kondukteur.runde) assert.ok(frei('k', q[0], q[1], 0.2), `der Kondukteur geht bei ${q[0]}/${q[1]} durch den Gang`);
  for (const k2 of ['ferne', 'himmel', 'boden', 'sonne', 'grund']) assert.ok(Number.isFinite(PLAN.LICHT[k2]), `LICHT.${k2}`);
  amOrt(FINALE);
});

test('Fahrplan: Der Zug steht, fährt von Halt zu Halt und endet an der Endstation; Kurven, Tunnels und der Kontrollgang stehen im Fahrplan', () => {
  const { k, z, e } = zug(1, 1), f = z.fahrt; assert.deepEqual(f.an, [0, 68, 136, 204, 272, 340]); assert.deepEqual(f.ab, [10, 78, 146, 214, 282]); assert.equal(D.ABEND.dauer, f.an.at(-1), 'der Abend dauert genau bis zur Endstation'); assert.deepEqual(f.halte, F.halte[1]);
  assert.equal(f.steht, true); assert.equal(f.halt, 0); const los = k.fahrt.los.map((x) => [x.art, Math.round(x.t)]);
  assert.equal(los.filter(([a]) => a === 'kurve').length, 9, 'neun Kurven, auf der ersten Strecke nur eine'); assert.equal(los.filter(([a, t]) => a === 'kurve' && t < f.an[1]).length, 1); assert.equal(los.filter(([a]) => a === 'tunnel').length, 0);
  assert.deepEqual(los.filter(([a]) => a === 'kondukteur'), [['kondukteur', f.ab[3] + F.kondukteur.nach]]); for (const x of k.fahrt.los) { const i = f.ab.findLastIndex((t) => t <= x.t); assert.ok(x.t > f.ab[i] + 3 && x.t + 10 < f.an[i + 1], `${x.art} bei ${x.t.toFixed(0)} s liegt auf freier Strecke`); }
  laufe(k, 9.9); assert.equal(f.steht, true); laufe(k, 0.3); assert.equal(f.steht, false); assert.equal(f.halt, 1); assert.deepEqual(e('abfahrt').map((m) => m.nach), [F.halte[1][1]]);
  laufe(k, 60, () => f.steht); assert.ok(Math.abs(z.t - 68) < 0.1); assert.deepEqual(e('halt').map((m) => [m.i, m.name, m.ende]), [[1, F.halte[1][1], false]]);
  const b = zug(1, 2), los2 = b.k.fahrt.los; assert.deepEqual(b.z.fahrt.halte, F.halte[2]); assert.equal(los2.filter((x) => x.art === 'tunnel').length, 2); assert.equal(los2.filter((x) => x.art === 'kondukteur').length, 2); assert.equal(los2.filter((x) => x.art === 'kurve').length, 10);
  for (const t of los2.filter((x) => x.art === 'tunnel')) for (const c of los2.filter((x) => x.art === 'kurve')) assert.ok(c.t + F.kurve.vor + F.kurve.dauer < t.t || c.t > t.t + F.tunnel.vor + F.tunnel.dauer, 'im Tunnel kommt keine Kurve');
});

test('Halte: Gäste steigen nur an den Halten zu, jeder mit einem Ziel; so lange hat die Küche Zeit, und am letzten Halt vor der Endstation gibt es nur noch Torte', () => {
  for (const n of [1, 2, 3, 4]) {
    const { k, z } = zug(n, 1, 11 + n); laufe(k, 0.2); const da = Object.values(z.gaeste); assert.equal(da.length, Math.min(F.einsteigen[n], D.ABEND.tische[n]), `${n}: am Abfahrtsort steigen sie ein`);
    for (const g of da) { assert.equal(g.gericht, 'tomatensuppe'); assert.equal(g.ziel, 3, 'wer am Abfahrtsort einsteigt, fährt am weitesten'); assert.equal(g.nach, F.halte[1][3]); assert.ok(Math.abs(g.geduldMax - z.fahrt.an[3]) < 0.5); assert.ok(!g.wunsch && !g.stamm && !g.dienst); }
    laufe(k, 40); assert.equal(Object.keys(z.gaeste).length, da.length, 'unterwegs steigt niemand zu'); const g = da[0]; assert.ok(Math.abs(g.geduld - (z.fahrt.an[3] - z.t)) < 0.1, 'die Geduld ist die Zeit bis zu seinem Halt');
  }
  // Zweiter Halt: Wer zusteigt, fährt zwei oder drei Halte weit (Suppe braucht Zeit)
  { const { k, z } = zug(2, 1); laufe(k, 0.2); for (const g of Object.values(z.gaeste)) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } vorHalt(k, 1); laufe(k, 3); const da = Object.values(z.gaeste); assert.equal(da.length, 3); for (const g of da) assert.ok(g.ziel === 3 || g.ziel === 4, `Ziel ${g.ziel}`); }
  // Vierter Halt, erste Fahrt: Für eine Suppe reicht die Strecke nicht mehr, niemand steigt zu. Auf der zweiten Fahrt gibt es Torte bis zur Endstation
  { const { k, z } = zug(2, 1); laufe(k, 0.2); for (const g of Object.values(z.gaeste)) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } vorHalt(k, 4); laufe(k, 5); assert.equal(Object.keys(z.gaeste).length, 0); }
  { const { k, z } = zug(2, 2); laufe(k, 0.2); for (const g of Object.values(z.gaeste)) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } k.fahrt.amalie = false; vorHalt(k, 4); laufe(k, 5); const da = Object.values(z.gaeste); assert.equal(da.length, 3); for (const g of da) { assert.equal(g.gericht, 'schoggitorte'); assert.equal(g.ziel, 5); } }
});

test('Halte: Wer an seinem Halt noch hungrig ist, steigt aus, und das kostet einen halben Stern; wer isst, isst rasch fertig und zahlt', () => {
  const { k, z, gast, e, aus } = mitGast(1); gast.ziel = 1; gast.fahrzeit = 68; vorHalt(k, 1); const sterne = z.sterne; laufe(k, 0.05); assert.equal(gast.zustand, 'wartet', 'bis der Zug hält, wartet er'); assert.ok(gast.geduld < 1);
  laufe(k, 0.3); assert.equal(gast.zustand, 'geht'); assert.equal(z.sterne, sterne + F.verpasst); assert.equal(k.zahlen.gegangen, 1); assert.equal(e('sauer').length, 1); assert.ok(F.sagt.raus.map((t) => t.replace('{halt}', F.halte[1][1])).includes(sagte({ aus }, gast)));
  assert.ok(e('stern').at(-1).warum.includes(F.halte[1][1]) && e('stern').at(-1).warum.includes('das Essen kam nicht'), e('stern').at(-1).warum);
  // Wer noch gar nicht bestellen konnte, steigt genauso aus
  { const m = zug(1, 1); ruhig(m.k); laufe(m.k, 12, () => Object.values(m.z.gaeste).some((g) => g.zustand === 'bestellen')); const g = Object.values(m.z.gaeste).find((x) => x.zustand === 'bestellen'); g.ziel = 1; vorHalt(m.k, 1); laufe(m.k, 0.4); assert.equal(g.zustand, 'geht'); assert.ok(m.e('stern').at(-1).warum.includes('niemand nahm die Bestellung auf')); }
  // Wer bedient ist und noch isst, lässt nichts stehen: Er isst rasch fertig, zahlt und geht
  { const m = mitGast(1), g = m.gast; g.ziel = 1; const geld = m.z.geld; m.s.hand = suppe(); tu(m.k, g.tisch, 'servieren'); laufe(m.k, 8, () => g.zustand === 'isst'); assert.equal(g.zustand, 'isst'); const sterne2 = m.z.sterne; vorHalt(m.k, 1); laufe(m.k, 0.3); assert.ok(g.warten <= F.schnell); laufe(m.k, 3, () => g.zustand === 'geht'); assert.equal(g.zustand, 'geht'); assert.ok(m.z.geld >= geld + GERICHTE.tomatensuppe.preis, 'er zahlt'); assert.ok(m.z.sterne >= sterne2); assert.equal(m.k.zahlen.gegangen, 0); }
});

test('Endstation: Alle steigen aus, niemand steigt mehr zu, und die Fahrt ist zu Ende', () => {
  const { k, z, gast } = mitGast(1); vorHalt(k, 5); laufe(k, 0.4); assert.equal(gast.zustand, 'geht'); laufe(k, 12); assert.equal(z.phase, 'ende'); assert.ok(z.t < D.ABEND.dauer + 10, `${z.t.toFixed(1)} s`); assert.equal(z.ende.ort, 'zug');
});

test('Kurven: Sie kündigen sich an; dann rollt vom Brett, was rund und ganz ist, wenn die Kante aussen liegt, und die Reling hält, was geschnitten ist', () => {
  const m = zug(1, 1), { k, z, e } = m; unterwegs(k); const ganz = stueck('tomate'), brot = stueck('broetli'), klein = tomaten(4, 0); z.gef.brett1.teile = [ganz, ...klein]; z.gef.brett2.teile = [brot]; z.gef.brett2.wer = 'p0';      // an brett2 steht jemand und hält fest
  k.fahrt.los.push({ t: z.t + 0.5, art: 'kurve', seite: -1 }); laufe(k, 0.6); const kv = z.fahrt.kurve; assert.ok(kv && kv.seite === -1 && !kv.an); assert.ok(Math.abs(kv.ab - z.t - F.kurve.vor) < 0.2, 'sie kündigt sich gut drei Sekunden vorher an'); assert.deepEqual(e('kurve').map((x) => [x.seite, x.vor]), [[-1, F.kurve.vor]]);
  assert.equal(inKurve(z), 0); assert.equal(z.gef.brett1.teile.length, 5, 'noch liegt alles'); laufe(k, F.kurve.vor + 0.1); assert.equal(inKurve(z), -1);
  assert.deepEqual(z.gef.brett1.teile.map((t) => t.i).sort(), klein.map((t) => t.i).sort(), 'die ganze Tomate ist weg, die Stücke hält die Reling'); assert.equal(z.gef.brett2.teile.length, 1, 'was jemand festhält, bleibt');
  const unten = Object.values(z.boden); assert.equal(unten.length, 1); assert.equal(unten[0].ding.teile[0].i, ganz.i); assert.ok(unten[0].x < STATIONEN.brett1.x - 0.5 && frei('k', unten[0].x, unten[0].z, 0.13), 'sie liegt im Gang'); assert.ok(unten[0].ding.teile[0].d > 0, 'und ist schmutzig'); assert.deepEqual(e('rollt').map((x) => [x.z, x.n]), [['brett1', 1]]);
  laufe(k, F.kurve.dauer + 0.1); assert.equal(z.fahrt.kurve, null); assert.equal(e('kurveAus').length, 1);
  // Zieht es zur Wand hin, rollt nichts: Die Bretter stehen in der rechten Zeile
  z.gef.brett2.wer = null; z.gef.brett1.teile = [stueck('tomate')]; k.fahrt.los.push({ t: z.t, art: 'kurve', seite: 1 }); laufe(k, F.kurve.vor + 1); assert.equal(inKurve(z), 1); assert.equal(z.gef.brett1.teile.length, 1); assert.equal(z.gef.brett2.teile.length, 1);
});

test('Kurven: Was am Boden liegt, rutscht nach aussen bis an die Zeile; wer rennt, den trägt es hinaus, wer geht, bleibt stehen', () => {
  const m = zug(2, 1), { k, z, e } = m; unterwegs(k); k.aufBoden('k', 0, 1, { art: 'stuecke', teile: [stueck('tomate')] }); k.aufBoden('s', 0.2, 0, { art: 'stuecke', teile: [stueck('broetli')] }); const [a, b] = Object.values(z.boden);
  Object.assign(z.sp.p0, { raum: 'k', x: 0, z: 0 }); Object.assign(z.sp.p1, { raum: 'k', x: 0.3, z: -1.5 }); z.sp.p1.hand = suppe();
  k.fahrt.los.push({ t: z.t, art: 'kurve', seite: 1 }); laufe(k, F.kurve.vor - 0.2); k.befehl('p0', { t: 'o', r: 'k', x: 0, z: 0.1, w: 0, g: 2 }); assert.ok(!(z.sp.p0.liegt > 0), 'vor der Kurve darf man rennen');
  for (let i = 0; i < 20; i++) { k.befehl('p0', { t: 'o', r: 'k', x: 0, z: 0.1 + i * 0.02, w: 0, g: 2 }); k.befehl('p1', { t: 'o', r: 'k', x: 0.3, z: -1.5 + i * 0.01, w: 0, g: 1 }); k.schritt(1 / 30); }
  assert.ok(z.sp.p0.liegt > 0, 'wer in der Kurve rennt, fällt'); assert.equal(e('kurvensturz').length, 1); assert.ok(!(z.sp.p1.liegt > 0), 'wer geht, bleibt stehen'); assert.ok(z.sp.p1.hand, 'und behält seinen Teller');
  assert.ok(a.x > 1 && a.x < PLAN.RAUM.k.x1 - PLAN.WAGEN.zeile && frei('k', a.x, a.z, 0.13), `die Tomate liegt an der rechten Zeile: ${a.x}`); assert.ok(b.x > 0.6 && frei('s', b.x, b.z, 0.13), `das Brötli liegt an der Nische: ${b.x}`); assert.equal(e('rutscht')[0].l.length, 2);
});

test('Suppe: Aus dem Topf kommt sie voll in den Teller; was beim Tragen überschwappt, fehlt dem Gast, und genug davon gibt eine Pfütze', () => {
  const { k, z, s, gast, e } = mitGast(1); z.gef.topf1.teile = tomaten(); z.gef.topf1.salz = 12; s.hand = leer(); tu(k, 'topf1', 'auflegen'); laufe(k, 0.1); assert.equal(s.hand.pegel, 1); assert.equal(s.hand.bruehe, true); assert.ok(istSuppe(s.hand));
  assert.ok(!istSuppe(leer()) && !istSuppe({ ...leer(), teile: [stueck('broetli')] }), 'ein Brötli allein ist keine Suppe');
  k.befehl('p0', { t: 'fahrt', a: 'schwapp', n: 0.1 }); assert.ok(Math.abs(s.hand.pegel - 0.9) < 1e-9); assert.deepEqual(e('schwapp').map((x) => [x.wer, x.n]), [['p0', 0.1]]);
  k.befehl('p0', { t: 'fahrt', a: 'schwapp', n: 0.1 }); assert.ok(Math.abs(s.hand.pegel - 0.9) < 1e-9, 'so schnell hintereinander zählt es nur einmal'); laufe(k, 0.3);
  k.befehl('p0', { t: 'fahrt', a: 'schwapp', n: 5 }); assert.ok(Math.abs(s.hand.pegel - (0.9 - F.suppe.hoechst)) < 1e-9, 'mehr als ein Schwall geht nicht auf einmal'); assert.equal(Object.keys(z.pfuetzen).length, 1, 'nach einem Drittel Teller liegt eine Pfütze am Boden'); assert.equal(Object.values(z.pfuetzen)[0].art, 'sauce');
  for (const n of [-1, NaN, 'viel', undefined]) { laufe(k, 0.3); const p = s.hand.pegel; k.befehl('p0', { t: 'fahrt', a: 'schwapp', n }); assert.equal(s.hand.pegel, p); }
  s.hand = leer(); k.befehl('p0', { t: 'fahrt', a: 'schwapp', n: 0.1 }); assert.equal(s.hand.pegel, undefined, 'ein leerer Teller schwappt nicht');
  // Der Gast: Ein voller Teller ist tadellos, ein halb leerer fällt auf (nur im Tunnel nicht)
  assert.deepEqual(makel(suppe(1), gast).map((x) => x.art), []); assert.deepEqual(makel(suppe(F.suppe.knapp + 0.02), gast).map((x) => x.art), []);
  assert.deepEqual(makel(suppe(0.4), gast).map((x) => [x.art, x.sichtbar]), [['halbleer', true]]); assert.deepEqual(makel(suppe(0.4), gast, true).map((x) => [x.art, x.sichtbar]), [['halbleer', false]]);
  s.hand = suppe(0.4); tu(k, gast.tisch, 'servieren'); assert.deepEqual(gast.makel.map((x) => x.art), ['halbleer']); assert.equal(gast.makel[0].sichtbar, true, 'er sieht es und fragt nach');
});

test('Suppe: Wer sie randvoll an den Tisch bringt, wird dafür gezählt, und der Gast isst und zahlt', () => {
  const { k, z, s, gast } = mitGast(1); s.hand = suppe(0.95); const geld = z.geld; tu(k, gast.tisch, 'servieren'); assert.equal(gast.makel.length, 0); assert.equal(k.werke.p0.suppe, 1); s.hand = null;
  laufe(k, 40, () => gast.zustand === 'geht'); assert.equal(gast.zustand, 'geht'); assert.ok(z.geld >= geld + GERICHTE.tomatensuppe.preis, `bezahlt: ${z.geld - geld}`);
});

test('Torte: Es gibt sie nur auf der zweiten Fahrt; wie breit das Stück ist, sieht man ihm an, und ein hauchdünnes lässt sich mit einem zweiten retten', () => {
  const { k, z, s, gast, e } = mitGast(2, 'schoggitorte'), T = F.torte; assert.equal(z.gef.kuchen.rest, T.grad); assert.deepEqual(bietet(k, 'kuchen'), ['hand'], 'mit leeren Händen kommt der Teller gleich mit'); { const n = z.stapel; z.stapel = 0; assert.deepEqual(bietet(k, 'kuchen'), [], 'ohne Teller gibt es nichts zu schneiden'); z.stapel = n; }
  for (const [grad, anteil] of [[72, 1], [36, 0.5], [18, 0.25]]) assert.ok(Math.abs(koerper(tortenstueck(1, grad)).anteil - anteil) < 0.02, `${grad}°`);
  assert.deepEqual([10, 25, 26, 40, T.dick, T.dick + 1, 72].map((g) => tortenArt(g, T)), ['duenn', 'duenn', 'gut', 'gut', 'gut', 'dick', 'dick']); assert.ok(T.gut[0] > TORTE_GRAD * 0.35 && T.gut[1] <= T.dick);
  s.hand = leer(); assert.deepEqual(bietet(k, 'kuchen'), ['mini'], 'geschnitten wird von Hand'); tu(k, 'kuchen', 'mini'); assert.equal(s.mini, 'kuchen'); k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 12 }); assert.equal(s.mini, null, 'nach dem Schnitt ist das Minispiel zu'); assert.equal(s.hand.teile.length, 1); assert.equal(s.hand.teile[0].z, 'torte'); assert.ok(Math.abs(z.gef.kuchen.rest - (T.grad - 12)) < 0.01);
  assert.deepEqual(e('tortenstueck').map((x) => [x.grad, x.art]), [[12, 'duenn']]); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), ['fehlt'], 'ein hauchdünnes Stück sieht der Gast');
  tu(k, 'kuchen', 'mini'); k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 30 }); assert.equal(s.hand.teile.length, 2); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), [], 'mit einem zweiten Stück stimmt die Portion'); assert.deepEqual(bietet(k, 'kuchen'), [], 'mehr braucht es nicht');
  // Unsinn schneidet nichts, und ohne das Minispiel geht es nicht
  s.hand = leer(); k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 40 }); assert.equal(s.hand.teile.length, 0); tu(k, 'kuchen', 'mini'); for (const grad of [NaN, 'x', undefined]) k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad }); assert.equal(s.hand.teile.length, 0); assert.equal(s.mini, 'kuchen');
  k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 500 }); assert.ok(Math.abs(koerper(s.hand.teile[0]).anteil - 1) < 0.02, 'breiter als ein Fünftel der Torte wird kein Stück'); assert.equal(e('tortenstueck').at(-1).art, 'dick');
  tu(k, gast.tisch, 'servieren'); assert.deepEqual(gast.makel.filter((x) => x.sichtbar), []); assert.ok(F.sagt.dick.includes(sagte({ aus: e('sagt') }, gast)), 'über ein Riesenstück staunt er');
});

test('Torte: Mit leeren Händen nimmt man den Teller im selben Griff und schneidet dann von Hand', () => {
  const { k, z, s, gast } = mitGast(2, 'schoggitorte'), n = z.stapel; tu(k, 'kuchen', 'hand'); assert.equal(z.stapel, n - 1); assert.equal(s.hand.art, 'teller'); assert.equal(s.hand.teile.length, 0, 'noch ist nichts geschnitten'); assert.equal(s.mini, 'kuchen');
  k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 34 }); assert.equal(s.mini, null); assert.deepEqual(s.hand.teile.map((t) => t.z), ['torte']); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), []);
});

test('Torte (flinke Küche, sonst aus): Mit einem Druck gibt es Teller und Stück zugleich, und die Portion stimmt immer, auch wenn sie nicht immer gleich breit ist', (t) => {
  regeln('zug').flink = true; t.after(() => { regeln('zug').flink = false; }); const { k, z, s, gast, e } = mitGast(2, 'schoggitorte'), T = F.torte, n = z.stapel; tu(k, 'kuchen', 'abschneiden'); assert.equal(z.stapel, n - 1); assert.equal(s.hand.teile.length, 1); assert.equal(s.mini, null); assert.deepEqual(makel(s.hand, gast).map((x) => x.art), []); laufe(k, 0.5);
  for (let i = 0; i < 40; i++) { s.hand = leer(); tu(k, 'kuchen', 'abschneiden'); laufe(k, 0.5); assert.equal(s.hand.teile.length, 1); } const l = e('tortenstueck').map((x) => x.grad); assert.equal(l.length, 41); assert.ok(Math.min(...l) >= T.rasch[0] && Math.max(...l) <= T.rasch[1]); assert.ok(l.every((x) => tortenArt(x, T) !== 'duenn')); assert.ok(l.some((x) => tortenArt(x, T) === 'dick'), 'manchmal wird es zu dick, das kostet Torte: Von Hand geht es genauer');
});

test('Torte: Dicke Stücke kosten: Ist weniger als ein rechtes Stück übrig, kommt eine frische unter die Glocke und steht auf der Rechnung', () => {
  const { k, z, s, e } = mitGast(2, 'schoggitorte'), T = F.torte; z.geld = 50; let n = 0;
  while (!e('torteNeu').length && n < 20) { s.hand = leer(); tu(k, 'kuchen', 'mini'); k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 72 }); n++; } assert.equal(n, 5, 'fünf Stücke für den Kondukteur, und die Torte ist weg'); assert.equal(z.gef.kuchen.rest, T.grad); assert.equal(z.geld, 50 - T.nachschub);
  const m = mitGast(2, 'schoggitorte'); let n2 = 0; while (!m.e('torteNeu').length && n2 < 20) { m.s.hand = leer(); tu(m.k, 'kuchen', 'mini'); m.k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 40 }); n2++; } assert.equal(n2, 9, 'rechte Stücke: neun aus einer Torte'); assert.ok(m.z.gef.kuchen.rest >= T.gut[0], 'es ist immer genug für ein rechtes Stück da');
});

test('Kaffee: Zur Torte gehört er; eingeschenkt wird am Tisch aus der Kanne, und wie voll die Tasse ist und was daneben ging, entscheidet über das Trinkgeld', () => {
  const mit = (voll, daneben, vorher) => { const m = mitGast(2, 'schoggitorte'), { k, z, s, gast } = m, tasse = 'tasse' + STATIONEN[gast.tisch].nr; laufe(k, 0.1); assert.equal(gast.durst, true, 'wer Torte bestellt, will Kaffee'); assert.ok(willKaffee(gast));
    vorher?.(m, tasse); tu(k, 'kanne', 'nehmen'); assert.equal(s.hand.art, 'kanne'); assert.equal(s.hand.rest, K.tassen); assert.equal(z.gef.kanne.da, false); tu(k, tasse, 'mini'); assert.equal(s.mini, tasse);
    k.befehl('p0', { t: 'fahrt', a: 'giessen', voll: voll / 2, daneben: 0 }); assert.equal(z.gef[tasse].voll, voll / 2); assert.equal(gast.glas, undefined, 'solange eingeschenkt wird, urteilt er nicht'); k.befehl('p0', { t: 'fahrt', a: 'giessen', voll, daneben }); k.befehl('p0', { t: 'mini', an: false }); laufe(k, 0.1); return { ...m, tasse }; };
  { const { z, s, gast, e, tasse, k } = mit(0.75, 0); assert.equal(gast.glas, true); assert.equal(gast.weingeld, K.preis + K.trinkgeld); assert.deepEqual(e('kaffeeDa').map((x) => x.art), ['gut']); assert.ok(K.sagt.gut.includes(sagte({ aus: e('sagt') }, gast))); assert.ok(Math.abs(s.hand.rest - (K.tassen - 0.75)) < 0.01, 'die Kanne wird leichter'); assert.equal(k.zahlen.wein, 1);
    assert.deepEqual(bietet(k, tasse), [], 'eine zweite Tasse will er nicht'); tu(k, 'kanne', 'zurueck'); assert.equal(s.hand, null); assert.equal(z.gef.kanne.da, true); tu(k, 'kanne', 'nehmen'); assert.equal(s.hand.rest, K.tassen, 'auf der Wärmeplatte wird sie aufgefüllt');
    tu(k, 'kanne', 'zurueck'); s.hand = torte(40); const geld = z.geld; tu(k, gast.tisch, 'servieren'); laufe(k, 40, () => gast.zustand === 'geht'); assert.ok(z.geld - geld >= GERICHTE.schoggitorte.preis + K.preis + K.trinkgeld, 'der Kaffee steht auf der Rechnung'); }
  { const { gast, e } = mit(0.2, 0); assert.equal(gast.glas, true); assert.equal(gast.weingeld, Math.round(K.preis / 2)); assert.equal(e('kaffeeDa')[0].art, 'knapp'); }
  { const { gast, e } = mit(0.98, 0); assert.equal(gast.weingeld, K.preis, 'randvoll: kein Trinkgeld'); assert.equal(e('kaffeeDa')[0].art, 'voll'); }
  { const { z, gast, e } = mit(0.75, 0.7); assert.equal(gast.weingeld, K.preis); assert.equal(gast.abzug, K.malheur); assert.equal(e('kaffeeDa')[0].art, 'fleck'); assert.equal(Object.values(z.pfuetzen).filter((p) => p.art === 'kaffee' && p.raum === 's').length, 1, 'was daneben geht, tropft auf den Boden'); }
  // Kommt der Kaffee nie, zieht der Gast durstig ab
  { const m = mitGast(2, 'schoggitorte'), { k, z, s, gast } = m; laufe(k, 0.1); s.hand = torte(40); tu(k, gast.tisch, 'servieren'); laufe(k, 8, () => gast.zustand === 'isst'); const zahlt = gast.zahlt; assert.ok(gast.warten > D.ABEND.essen, 'er isst langsam und schaut nach der Kanne'); laufe(k, 60, () => gast.zustand === 'geht'); assert.ok(D.KAFFEE.sagt.durstig.includes(sagte(m, gast))); assert.ok(gast.zahlt <= zahlt - D.KAFFEE.durstig); assert.equal(z.phase, 'abend'); }
  // Wer Suppe bestellt, will keinen Kaffee; mit der Kanne in der Hand kann man sonst nichts anfassen
  { const m = mitGast(2, 'tomatensuppe'), { k, s, gast } = m; laufe(k, 0.5); assert.ok(!gast.durst); tu(k, 'kanne', 'nehmen'); assert.deepEqual(bietet(k, 'tasse' + STATIONEN[gast.tisch].nr), []); assert.deepEqual(bietet(k, 'teller'), []); assert.deepEqual(bietet(k, 'topf1'), []); assert.deepEqual(bietet(k, 'kanne'), ['zurueck']); assert.equal(s.hand.art, 'kanne'); }
});

test('Kaffee: Fällt die Kanne, ist der Kaffee am Boden; steigt der Gast aus, steht für den nächsten eine frische Tasse da', () => {
  const m = mitGast(2, 'schoggitorte'), { k, z, s, gast } = m, tasse = 'tasse' + STATIONEN[gast.tisch].nr; laufe(k, 0.1); tu(k, 'kanne', 'nehmen'); tu(k, tasse, 'mini'); k.befehl('p0', { t: 'fahrt', a: 'giessen', voll: 0.7, daneben: 0 }); k.befehl('p0', { t: 'mini', an: false }); laufe(k, 0.1); assert.equal(z.gef[tasse].voll, 0.7); assert.equal(z.gef[tasse].fuer, gast.id);
  k.hinfallen(s, 'rutsch', 0, 0); laufe(k, 0.2); assert.equal(s.hand, null); const unten = Object.values(z.boden).find((b) => b.ding.art === 'kanne'); assert.ok(unten, 'die Kanne liegt am Boden'); assert.equal(unten.ding.rest, 0); assert.ok(Object.values(z.pfuetzen).some((p) => p.art === 'kaffee'));
  z.tische[gast.tisch].gast = null; delete z.gaeste[gast.id]; laufe(k, 0.1); assert.deepEqual([z.gef[tasse].voll, z.gef[tasse].fuer], [0, null]);
});

test('Tunnel: Er kündigt sich an und dauert sechs Sekunden; wer im Dunkeln serviert, dem schaut der Gast weniger genau auf den Teller', () => {
  const { k, z, s, gast, e } = mitGast(2, 'tomatensuppe'); unterwegs(k); k.fahrt.los.push({ t: z.t, art: 'tunnel' }); laufe(k, 0.1); assert.ok(z.fahrt.tunnel && !imTunnel(z)); assert.deepEqual(e('tunnel').map((x) => [x.vor, x.dauer]), [[F.tunnel.vor, F.tunnel.dauer]]);
  laufe(k, F.tunnel.vor + 0.1); assert.ok(imTunnel(z)); s.hand = suppe(0.4); tu(k, gast.tisch, 'servieren'); assert.deepEqual(gast.makel.map((x) => [x.art, x.sichtbar]), [['halbleer', false]], 'im Dunkeln sieht er nicht, dass die Hälfte fehlt');
  laufe(k, F.tunnel.dauer); assert.equal(z.fahrt.tunnel, null); assert.ok(!imTunnel(z)); assert.equal(e('tunnelAus').length, 1); assert.equal(F.tunnel.dauer, 6);
});

test('Kondukteur: Er kommt nach Fahrplan durch den Gang, schaut sich in der Küche um und schreibt höchstens zwei Dinge auf; ist der Boden frei, gibt es Lob', () => {
  const gang = (dreck) => { const m = zug(1, 1), { k, z } = m; laufe(k, 0.2); for (const g of Object.values(z.gaeste)) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } unterwegs(k); Object.assign(z.sp.p0, { raum: 'k', x: 1.2, z: 2.9 }); dreck(k, z); k.fahrt.los.push({ t: z.t, art: 'kondukteur' }); laufe(k, 0.1);
    const g = Object.values(z.gaeste).find((x) => x.dienst); assert.ok(g, 'er steht in der Wagentür'); assert.equal(g.figur, 'kondukteur'); assert.equal(g.zustand, 'zurKueche'); assert.equal(m.e('alarm').length, 1); const t0 = z.t, sterne = z.sterne, geld = z.geld; let inK = 0, raus = 0;
    for (let i = 0; i < 30 * 60 && z.gaeste[g.id]; i++) { k.schritt(1 / 30); if (g.raum === 'k') { inK += 1 / 30; assert.ok(frei('k', g.x, g.z, 0.15) || g.z < PLAN.RAUM.k.z0 + 0.7, `er geht durch den Gang: ${g.x}/${g.z}`); assert.ok(Math.abs(g.x) < 0.6); } else if (g.zustand !== 'geht') raus = z.t; }
    assert.ok(!z.gaeste[g.id], 'er ist wieder draussen'); return { ...m, g, dauer: z.t - t0, inK, sterne: z.sterne - sterne, geld: z.geld - geld }; };
  const sauber = gang(() => {}); assert.equal(sauber.g.funde, 0); assert.equal(sauber.sterne, 0, 'mehr als fünf Sterne gibt es nicht'); assert.equal(sauber.geld, 30); assert.ok(sauber.dauer < 50, `der Gang dauert ${sauber.dauer.toFixed(0)} s`); assert.ok(sauber.inK > 8 && sauber.inK < 22, `in der Küche: ${sauber.inK.toFixed(1)} s`); assert.ok(F.sagt.sauber.includes(sagte(sauber, sauber.g)));
  const wild = gang((k) => { k.aufBoden('k', 0.3, -1, { art: 'stuecke', teile: [stueck('tomate')] }); k.aufBoden('k', -0.3, 0.5, { art: 'stuecke', teile: [stueck('broetli')] }); k.pfuetze('k', 0.2, 1.5, 'sauce'); k.pfuetze('k', -0.2, -0.3, 'sauce'); });
  assert.equal(wild.g.funde, F.kondukteur.funde, 'vier Dinge liegen da, zwei schreibt er auf'); assert.equal(wild.sterne, -2, 'das kostet zusammen einen Stern'); assert.equal(wild.geld, 0); assert.ok(F.sagt.schmutzig.includes(sagte(wild, wild.g))); assert.equal(wild.z.phase, 'abend');
  // Er kommt nach Fahrplan: auf der ersten Fahrt einmal, auf der zweiten zweimal, und vor dem nächsten Halt ist er wieder weg
  assert.ok(F.kondukteur.nach + 50 < F.strecke);
});

test('Speisewagen: Der Hinweis führt zur Torte, dann an den Tisch, zur Kanne und zurück auf die Wärmeplatte', () => {
  const { k, z, s, gast } = mitGast(2, 'schoggitorte'), tisch = gast.tisch, tasse = 'tasse' + STATIONEN[tisch].nr, h = () => { const x = hinweis(z, s); return x && [x.ziel, x.a]; }; laufe(k, 0.1);
  assert.deepEqual(h(), ['kuchen', 'hand'], 'der Teller kommt gleich mit'); s.hand = leer(); assert.deepEqual(h(), ['kuchen', 'mini']); s.hand = null; tu(k, 'kuchen', 'hand'); assert.equal(s.mini, 'kuchen'); k.befehl('p0', { t: 'fahrt', a: 'schnitt', grad: 34 }); laufe(k, 0.5);
  assert.deepEqual(h(), [tisch, 'servieren'], 'die Torte braucht kein Anrichten'); tu(k, tisch, 'servieren'); assert.deepEqual(h(), ['kanne', 'nehmen']); tu(k, 'kanne', 'nehmen'); assert.deepEqual(h(), [tasse, 'mini']);
  tu(k, tasse, 'mini'); k.befehl('p0', { t: 'fahrt', a: 'giessen', voll: 0.8, daneben: 0 }); k.befehl('p0', { t: 'mini', an: false }); laufe(k, 0.1); assert.deepEqual(h(), ['kanne', 'zurueck']);
  // Die Suppe: schneiden, kochen, in den Teller, Brötli dazu
  const m = mitGast(1); assert.deepEqual((() => { const x = hinweis(m.z, m.s); return [x.ziel, x.a]; })(), ['tomate', 'nehmen']);
});

test('Amalie Muncler steigt auf der zweiten Fahrt zu, bestellt Torte und fährt bis zur Endstation; danach geht die Laufbahn im Finale weiter', () => {
  const { k, z } = zug(1, 2); laufe(k, 0.2); assert.ok(!Object.values(z.gaeste).some((g) => g.dame), 'am Abfahrtsort sitzt sie noch nicht da'); for (const g of Object.values(z.gaeste)) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; }
  vorHalt(k, F.amalie.halt); laufe(k, 3); const damen = Object.values(z.gaeste).filter((g) => g.dame); assert.equal(damen.length, 1); const a = damen[0]; assert.equal(a.name, 'Amalie Muncler'); assert.equal(a.figur, 'reisende'); assert.equal(a.gericht, 'schoggitorte'); assert.equal(a.ziel, 5); assert.equal(a.nach, F.halte[2][5]);
  assert.ok(!zug(1, 1).k.fahrt.amalie, 'auf der ersten Fahrt kommt sie nicht');
  const dann = naechsteStufe(14), wo = stufe(dann); assert.equal(wo.ort, FINALE); k.ausstatten({ bezahlt: [FINALE] }); k.beenden(false); assert.equal(z.phase, 'ende'); assert.equal(z.ende.weiter, FINALE); assert.ok(ORTE.zug.abschied.includes('Limousine') && ORTE.zug.morgen[2] && ORTE.zug.ankunft && ORTE.zug.kniff); assert.equal(ORTE.zug.weiter, 'limousine');
  const erste = zug(1, 1); erste.k.beenden(false); assert.equal(erste.z.ende.weiter, null, 'nach der ersten Fahrt kommt die zweite, im selben Wagen');
});

const MIN = [0, 6, 9, 10, 12];
for (const fahrt of [1, 2]) for (const n of [1, 2, 3, 4]) for (const samen of [101, 1078]) test(`Speisewagen, Fahrt ${fahrt}: ${n} Blechkoch/-köche, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: ERSTE - 1 + fahrt }); assert.deepEqual(hang, [], 'niemand hängt fest'); const hin2 = hinUndHer(R); assert.ok(hin2.length <= 4, 'Hinweise heben sich auf: ' + hin2.slice(0, 5).join(', '));
  assert.equal(k.z.phase, 'ende'); assert.equal(ende.ort, 'zug'); assert.ok(ende.bedient >= MIN[n] && ende.gegangen <= 1, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 8, `halbe Sterne: ${ende.sterne}`);
  assert.ok(k.z.t < D.ABEND.dauer + 12, `die Fahrt endet an der Endstation: ${k.z.t.toFixed(0)} s`); if (fahrt === 2) assert.ok(ende.wein >= 4, `${ende.wein} Tassen Kaffee`);
});

for (const fahrt of [1, 2]) for (const n of [1, 2, 4]) test(`Speisewagen, Fahrt ${fahrt}: Auch Anfänger bringen die Fahrt zu Ende (${n})`, () => {
  const { k, hang, ende } = spiele(n, 1, 77 + fahrt, Anfaenger, { stufe: ERSTE - 1 + fahrt }); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.ok(ende.bedient >= [0, 3, 5, 7, 8][n], `bedient ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen * 2, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 6, `halbe Sterne: ${ende.sterne}`);
});

test('Speisewagen: Schlampige Blechköche schneiden die Torte krumm und schenken daneben ein; das kostet Geld, aber die Fahrt geht zu Ende', () => {
  const gut = spiele(2, 1, 303, Roboter, { stufe: ERSTE + 1 }), schlecht = spiele(2, 1, 303, Roboter, { stufe: ERSTE + 1, schlampig: true }); assert.equal(schlecht.k.z.phase, 'ende'); assert.deepEqual(schlecht.hang, []);
  assert.ok(schlecht.ende.geld < gut.ende.geld - 20, `Geld ${schlecht.ende.geld} statt ${gut.ende.geld}`); assert.ok(schlecht.ende.bedient >= 8, `bedient ${schlecht.ende.bedient}`);
});
