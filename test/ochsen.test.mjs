// Ort 4, «Goldener Ochsen»: die Dorfbeiz. Bestellt wird am Tisch wie im Finale, aber aus der Kartoffel wird in der Pfanne eine Rösti, in der Stube steht der Zapfhahn,
// am Pass hängt eine Glocke, und der Stammtisch sitzt den ganzen Abend da, will volle Gläser und zahlt am Schluss nach Laune.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN, GAR, WUNSCH } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, PLAN, RAUM, EINGANG, STUHL, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht, bierArt, bierWill } from '../src/gemeinsam/aktionen.js';
import { FINALE, LEITER, ORTE, stufe, naechsteStufe, regeln, datenVon, gerichteVon, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper, zerteilen, tiefe, braunVon, dreheZurueck, drehungUm, drehMal, ROESTI_DICKE } from '../src/gemeinsam/form.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { pruefe } from '../src/gemeinsam/wuensche.js';
import { hinweis, vorstufe } from '../src/gemeinsam/hinweis.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger, richteAn } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ERSTE = 7;      // die Stufe der Laufbahn, auf der der Ochsen beginnt (Raststätte 1–2, Chilbi 3–4, Mensa 5–6, Ochsen 7–9)
const D = datenVon('ochsen'), S = D.STAMM, B = D.BIER;
/** Der Ochsen mit n Köchen, Abend 1 bis 3. aus: alle Nachrichten. fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function ochsen(n = 1, abend = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: ERSTE - 1 + abend }); k.los(); return { k, z: k.z, aus, fest, s: k.z.sp.p0, e: (name) => aus.filter((m) => m.e === name) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const bietet = (k, id, wer = 'p0') => { hin(k, id, wer); return aktionen(k.z, k.z.sp[wer], id).map((x) => x.a); };
const tu = (k, id, a, wer = 'p0') => { assert.ok(bietet(k, id, wer).includes(a), `${id}: «${a}» wird nicht angeboten (${aktionen(k.z, k.z.sp[wer], id).map((x) => x.a)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
/** Der Stammtisch hält still: Niemand kommt nach, niemand bekommt Hunger, keine Runde, alle Gläser sind voll */
const ruhe = (k) => { Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [] }); for (const g of Object.values(k.z.gaeste)) if (g.fest) { k.z.tische[g.tisch].glas = 1; g.durst = false; } };
/** Was dieser Gast zuletzt gesagt hat (aus den Nachrichten m.aus) */
const sagte = (m, g) => m.aus.filter((x) => x.e === 'sagt' && x.g === g.id).at(-1)?.text;
const stamm = (z, platz) => Object.values(z.gaeste).find((g) => g.fest && g.tisch === 'stamm' + platz);
let nr = 3e6;
const stueck = (zutat, o = {}) => { const t = { ...neuesStueck(nr++, zutat, 0), k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7], ...o }; if (!o.p) t.p = [0, tiefe(t) + 0.001, 0]; return t; };
/** Eine Kartoffel, in n etwa gleich grosse Stücke geschnitten (roh) */
function klein(n) {
  let l = [{ ...neuesStueck(nr++, 'kartoffel', 0), p: [0, 0.03, 0] }];
  while (l.length < n) { const st = l.sort((a, b) => koerper(b).anteil - koerper(a).anteil)[0], kp = koerper(st), w = l.length * 1.3, e = [Math.cos(w), 0, Math.sin(w)], t = zerteilen(st, e, e[0] * (st.p[0] + kp.mitte[0]) + e[2] * (st.p[2] + kp.mitte[2])); assert.ok(t, 'der Schnitt geht durch'); t[1].i = nr++; l = [...l.filter((x) => x !== st), ...t]; }
  return l;
}
const sauce = (x0 = 0) => Array.from({ length: 8 }, (_, i) => [x0 + Math.cos(i * 2.4) * 30, 30, Math.sin(i * 2.4) * 30, 24]);
const teller = (teile, o = {}) => ({ art: 'teller', teile, sauce: sauce(), salz: 0, gruen: [], fertig: true, ...o });
const roesti = (o = {}) => stueck('roesti', o), wurst = () => stueck('wurst', { p: [0.16, 0.03, 0] });
const magronen = (n = 6) => [...Array.from({ length: n }, (_, i) => stueck('hoernli', { p: [Math.cos(i) * 0.05, 0.012, Math.sin(i) * 0.05] })), ...klein(3).map((t, i) => ({ ...t, k: 0.95, p: [-0.1 + i * 0.03, 0.03, 0.1] }))];
const mus = (drauf) => stueck('apfelmus', { k: 0, b: [0, 0, 0, 0, 0, 0], p: drauf ? [0, 0.06, 0] : [0.19, 0.018, 0] });
const gewendet = (r) => ({ ...r, q: drehMal(drehungUm([1, 0, 0], Math.PI), r.q) });
/** Ein Gast sitzt an einem kleinen Tisch und wartet auf sein Essen; sonst kommt heute keiner mehr, und der Stammtisch hält still */
function mitGast(abend = 1, gericht = 'roestiwurst', wunsch = null, durst = false, n = 1, samen = 7) {
  const m = ochsen(n, abend, samen), { k, z } = m; ruhe(k); laufe(k, 60, () => Object.values(z.gaeste).some((g) => !g.fest && g.zustand === 'bestellen')); const gast = Object.values(z.gaeste).find((g) => !g.fest && g.zustand === 'bestellen'); assert.ok(gast, 'ein Gast sitzt und will bestellen');
  k.plan.gast = 1e9; for (const g of Object.values(z.gaeste)) if (g !== gast && !g.fest) { z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; }
  m.fest.r = durst ? 0 : 0.999; tu(k, gast.tisch, 'bestellung'); m.fest.r = null; Object.assign(gast, { gericht, wunsch }); delete gast.teile; ruhe(k); m.aus.length = 0; assert.equal(gast.zustand, 'wartet'); assert.equal(!!gast.durst, durst); return { ...m, gast };
}

test('Ochsen: Er ist gebaut, kommt nach der Mensa und hat seine eigenen Regeln, Gerichte und Gäste', () => {
  assert.equal(ORTE.ochsen.gebaut, true); assert.equal(LEITER[3].id, 'ochsen'); assert.equal(ORTE.ochsen.abende, 3);
  assert.deepEqual([7, 8, 9].map((n) => stufe(n)), [1, 2, 3].map((abend) => ({ ort: 'ochsen', abend, von: 3, letzter: abend === 3 }))); assert.equal(naechsteStufe(6), 7); assert.equal(naechsteStufe(7), 8);
  const R = regeln('ochsen'); assert.equal(R.ausgabe, 'tisch'); assert.equal(R.getraenk, 'zapf'); assert.equal(R.roesti, true); assert.equal(R.wein, false); assert.equal(R.hummer, false); assert.equal(R.kritiker, false);
  assert.equal(regeln(FINALE).roesti, false); assert.equal(regeln('ausfahrt').roesti, false);
  assert.deepEqual(gerichteVon('ochsen').sort(), ['magronen', 'roestinature', 'roestiwurst']); for (const g of gerichteVon('ochsen')) for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z], `${g}: ${t.z}`);
  const gaeste = gaesteVon('ochsen'); assert.equal(gaeste.length, 8); assert.deepEqual(gaeste.filter((g) => g.stamm).map((g) => g.stamm).sort(), [1, 2, 3, 4]); assert.equal(S.will.length, 4);
  for (const w of S.will) { assert.ok(GERICHTE[w.gericht].ort === 'ochsen'); const W = D.WUENSCHE[w.wunsch]; assert.ok(W && [].concat(W.nur).includes(w.gericht), `${w.wunsch} passt zu ${w.gericht}`); }
  // Am ersten Abend gibt es nur Rösti und Bier; die Magronen (und ihre Vorräte) kommen am zweiten dazu
  const a1 = ochsen(1, 1), a2 = ochsen(1, 2); assert.deepEqual([...a1.z.karte].sort(), ['roestinature', 'roestiwurst']); assert.deepEqual([...a2.z.karte].sort(), ['magronen', 'roestinature', 'roestiwurst']);
  assert.ok(!steht(a1.z, 'hoernli') && !steht(a1.z, 'apfelmus')); assert.ok(steht(a2.z, 'hoernli') && steht(a2.z, 'apfelmus')); assert.deepEqual(bietet(a1.k, 'hoernli'), []);
  assert.deepEqual([a1.z.ort, a1.z.stufe, a1.z.abend], ['ochsen', 7, 1]); assert.deepEqual([a2.z.stufe, a2.z.abend], [8, 2]);
});

test('Ochsen: Jeder Spruch ist da, und nirgends steht ein scharfes S', () => {
  const alle = []; const sammle = (x) => { if (typeof x === 'string') alle.push(x); else if (Array.isArray(x)) x.forEach(sammle); else if (x && typeof x === 'object') Object.values(x).forEach(sammle); };
  for (const k of ['BIER', 'STAMM', 'GLOCKE', 'WUENSCHE', 'BESTELLT', 'LOB', 'TADEL', 'ABSCHIED', 'UNGEDULD', 'MAKEL', 'ENTSETZT', 'SAALWURF']) { assert.ok(D[k], k); sammle(D[k]); } sammle(ORTE.ochsen.ankunft); sammle(ORTE.ochsen.abschied); sammle(ORTE.ochsen.morgen); sammle(ORTE.ochsen.gaeste);
  assert.ok(alle.length > 150, `${alle.length} Sprüche`); for (const t of alle) assert.ok(!t.includes('ß'), t);
  for (const k of ['bestellt', 'gut', 'recht', 'knapp', 'schaum', 'schal', 'durstig']) assert.ok(B.sagt[k].length >= 2, `BIER.sagt.${k}`);
  for (const k of ['durst', 'vreni', 'warten', 'hunger', 'absage', 'runde', 'rundeDa', 'getroffen']) assert.ok(S.sagt[k].length >= 2, `STAMM.sagt.${k}`); assert.equal(S.sagt.zahlt.length, S.zahlt.length); for (const l of S.sagt.zahlt) assert.ok(l.length >= 2);
  for (const w of ['hell', 'dunkel']) for (const k of ['gut', 'schlecht']) assert.ok(S.sagt[w][k].length >= 2, `STAMM.sagt.${w}.${k}`);
  for (const [id, W] of Object.entries(D.WUENSCHE)) for (const k of ['kurz', 'tu', 'sagt', 'danke', 'was', 'frage', 'namen']) assert.ok(W[k]?.length, `WUENSCHE.${id}.${k}`);
});

test('Ochsen: Die Gäste gehen um die Möbel herum an ihren Platz und wieder hinaus, und die Stammgäste sitzen auf der Eckbank', () => {
  amOrt('ochsen'); const weg = (l, wer) => { for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1)); for (let j = 0; j <= n; j++) { const x = ax + ((bx - ax) * j) / n, z = az + ((bz - az) * j) / n; if (z < RAUM.s.z0 + 0.25) { assert.ok(z < RAUM.s.z0 - 0.2 || Math.abs(x - EINGANG.at(-1)[0]) < 0.3, `${wer}: ${x.toFixed(2)}/${z.toFixed(2)} geht durch die Wand statt durch die Tür`); continue; } if (Math.min(Math.hypot(x - l.at(-1)[0], z - l.at(-1)[1]), Math.hypot(x - l[0][0], z - l[0][1])) < 0.75) continue; assert.ok(frei('s', x, z, 0.17), `${wer}: bei ${x.toFixed(2)}/${z.toFixed(2)} steht etwas im Weg`); } } };      // vor der Rückwand ist draussen, hinein geht es nur durch die Haustür. Das letzte Stück führt auf den Stuhl, das erste aus ihm heraus
  for (const id of [...PLAN.TISCHE.filter((t) => STATIONEN[t].nr), 'stamm4']) { const s = STATIONEN[id], sitz = [s.x, s.z - STUHL + 0.06]; weg([...EINGANG.slice(1), ...PLAN.hinein(s), sitz], id + ' hinein'); if (s.nr) { weg([sitz, ...PLAN.hinaus(sitz[0], sitz[1])], id + ' hinaus'); assert.ok(PLAN.hinaus(sitz[0], sitz[1]).length >= 2); } }      // stamm4: Nur die Pöstlerin kommt zu Fuss an den Stammtisch, und hinaus geht dort niemand
  assert.equal(PLAN.TISCHE.filter((id) => STATIONEN[id].stamm).length, 4); assert.equal(PLAN.TISCHE.filter((id) => STATIONEN[id].nr).length, 4); for (const id of PLAN.TISCHE) assert.ok(!!STATIONEN[id].stamm !== !!STATIONEN[id].nr, id);
  const [x0, x1] = PLAN.STAMMTISCH.x, [z0, z1] = PLAN.STAMMTISCH.bank, [t0, t1] = PLAN.STAMMTISCH.z; for (let i = 1; i <= 4; i++) { const s = STATIONEN['stamm' + i], sz = s.z - STUHL + 0.06; assert.ok(s.x > x0 + 0.3 && s.x < x1 - 0.3 && sz > z0 + 0.3 && sz < z1, `Platz ${i} liegt auf der Bank`); assert.ok(s.z > t0 && s.z < t1, `Platz ${i}: Glas und Teller stehen auf dem Tisch`); }
  amOrt(FINALE);
});

test('Ochsen: Am Stammtisch sitzen von Anfang an drei, die Pöstlerin kommt nach; an die kleinen Tische setzt sich nie ein Stammgast', () => {
  const { k, z, e } = ochsen(2, 1, 11), da = Object.values(z.gaeste); assert.equal(da.length, 3); assert.deepEqual(da.map((g) => [g.tisch, g.zustand, g.fest]), [1, 2, 3].map((i) => ['stamm' + i, 'stamm', true]));
  assert.deepEqual([1, 2, 3].map((i) => z.tische['stamm' + i].glas), S.start); assert.deepEqual(z.stamm, { laune: S.laune, zeche: 0 }); assert.equal(z.tische.stamm4.gast, null);
  for (const g of da) { const s = STATIONEN[g.tisch]; assert.ok(Math.abs(g.x - s.x) < 0.01 && Math.abs(g.z - (s.z - STUHL + 0.06)) < 0.01, 'sitzt schon'); }
  const figuren = new Set(gaesteVon('ochsen').filter((g) => g.stamm).map((g) => g.figur)), gesehen = new Set(); let vreni = null;
  for (let i = 0; i < 30 * 200; i++) { k.schritt(1 / 30); for (const g of Object.values(z.gaeste)) { if (g.fest) { assert.ok(STATIONEN[g.tisch].stamm && figuren.has(g.figur)); if (g.tisch === 'stamm4') vreni ||= { ...g, t: z.t }; } else { assert.ok(STATIONEN[g.tisch].nr, 'Tischgäste sitzen an Tisch 1 bis 4'); assert.ok(!figuren.has(g.figur), `${g.name} gehört an den Stammtisch`); gesehen.add(g.figur); } } }
  assert.ok(vreni && vreni.zustand === 'kommt' && Math.abs(vreni.t - S.vreni) < 13, 'die Pöstlerin kommt nach Feierabend zur Tür herein'); assert.equal(stamm(z, 4).zustand, 'stamm'); assert.ok(stamm(z, 4).durst, 'und will gleich eine Stange');
  assert.ok(gesehen.size >= 2); assert.equal(z.phase, 'abend'); assert.equal(Object.values(z.gaeste).filter((g) => g.fest).length, 4); assert.ok(e('stammdurst').length >= 2);
  assert.ok(Object.values(z.gaeste).filter((g) => !g.fest && g.zustand !== 'geht').length <= D.ABEND.tische[2], 'nie mehr Tischgäste, als Tische besetzt sein dürfen');
});

test('Ochsen: Am dritten Abend (Jassturnier) ist die Stube voller und die Pausen sind kürzer', () => {
  const zahl = (abend) => { let max = 0, alle = 0; for (const samen of [3, 5]) { const { k, z } = ochsen(2, abend, samen); for (let i = 0; i < 30 * 150; i++) { k.schritt(1 / 30); max = Math.max(max, Object.values(z.gaeste).filter((g) => !g.fest && g.zustand !== 'geht').length); } alle += k.zahlen.gaeste; } return [max, alle]; };
  const [m1, n1] = zahl(1), [m3, n3] = zahl(3); assert.equal(m1, D.ABEND.tische[2]); assert.equal(m3, D.ABEND.tische[2] + D.ABEND.mehr[3]); assert.ok(n3 > n1, `${n3} > ${n1}`);
});

test('Rösti: Klein geschnittene Kartoffel wird in der Pfanne zu einem Kuchen; zu grobe Stücke oder zu wenig halten nicht zusammen', () => {
  const { k, z, s, e, aus } = ochsen(1, 1); ruhe(k); const A = ZUTATEN.roesti.aus, g = z.gef.pfanne1;
  assert.deepEqual(vorstufe({ z: 'roesti', art: 'gebraten', stuecke: 1 }), { z: 'kartoffel', art: 'gebraten', stuecke: A.stuecke, hoechst: A.hoechst, vor: 'roesti' }); assert.equal(vorstufe({ z: 'wurst', art: 'gebraten', stuecke: 1 }), null);
  g.teile = klein(3); tu(k, 'pfanne1', 'mini'); k.befehl('p0', { t: 'roesti' }); assert.equal(g.teile.length, 3); assert.deepEqual(e('roestiNein').map((m) => m.grund), ['gross'], 'eine halbe Kartoffel am Stück ist zu grob');
  g.teile = klein(8).slice(0, 4); k.befehl('p0', { t: 'roesti' }); assert.equal(g.teile.length, 4); assert.deepEqual(e('roestiNein').map((m) => m.grund), ['gross', 'wenig'], 'eine halbe Kartoffel reicht nicht'); assert.equal(e('roesti').length, 0);
  const l = klein(6); assert.ok(l.every((t) => koerper(t).anteil <= A.hoechst)); l.forEach((t, i) => { t.k = i < 3 ? 0.2 : 0.4; t.b = t.b.map(() => (i < 3 ? 0.1 : 0.3)); }); l[0].d = 0.4; const wurstDa = wurst(); g.teile = [...l, wurstDa];
  k.befehl('p0', { t: 'roesti' }); assert.equal(g.teile.length, 2, 'aus sechs Stücken wird eine Rösti, die Wurst bleibt liegen'); const r = g.teile.find((t) => t.z === 'roesti'); assert.ok(r && g.teile.includes(wurstDa));
  assert.ok(Math.abs(r.k - 0.3) < 0.001 && r.b.every((b) => Math.abs(b - 0.2) < 0.001), 'so gar und so braun wie die Stücke im Schnitt'); assert.equal(r.d, 0.4, 'Dreck bleibt Dreck'); assert.deepEqual(r.s, []); assert.ok(Math.abs(r.p[1] - ROESTI_DICKE / 2) < 0.004 && r.p[0] === 0 && r.p[2] === 0, 'sie liegt flach in der Mitte');
  assert.equal(e('roesti').length, 1); assert.equal(koerper(r).anteil, 1); assert.ok(koerper(r).dicke < 0.04);
  // Nur wer an dieser Pfanne steht, und nur dort, wo es Rösti gibt
  k.befehl('p0', { t: 'mini', an: false }); g.teile = klein(6); k.befehl('p0', { t: 'roesti' }); assert.equal(g.teile.length, 6, 'ohne an der Pfanne zu stehen geht nichts'); tu(k, 'pfanne1', 'mini'); g.feuer = 3; k.befehl('p0', { t: 'roesti' }); assert.equal(g.teile.length, 6, 'nicht, solange es brennt');
  const f = new Kueche({ senden() {} }); f.beitreten('p0', 'Koch', 0); f.los(); amOrt(FINALE); f.z.gef.pfanne1.teile = klein(6); f.z.sp.p0.mini = 'pfanne1'; f.befehl('p0', { t: 'roesti' }); assert.equal(f.z.gef.pfanne1.teile.length, 6, 'im Finale bleibt Kartoffel Kartoffel'); assert.ok(aus.length);
});

test('Rösti: Sie brät als Ganzes von unten; erst gewendet wird die andere Seite braun, und roh serviert merkt es der Gast', () => {
  const { k, z } = ochsen(1, 1); ruhe(k); const g = z.gef.pfanne1, r = { ...neuesStueck(nr++, 'roesti', 0) }; r.p = [0, tiefe(r), 0]; g.teile = [r]; g.hitze = 2; const seite = (n) => braunVon(r.b, dreheZurueck(r.q, [0, n, 0]));
  laufe(k, 11); const unten = seite(-1); assert.ok(unten > 0.45 && unten < GAR.dunkel, `nach 11 s ist die Unterseite golden: ${unten.toFixed(2)}`); assert.ok(seite(1) < 0.05, 'oben ist sie noch bleich'); assert.ok(r.k < GAR.roh, 'und innen noch roh');
  assert.ok(makel(teller([r]), { gericht: 'roestinature' }).some((m) => m.art === 'roh'), 'halb gebraten ist sie roh');
  r.q = gewendet(r).q; laufe(k, 11); assert.ok(seite(-1) > 0.45 && seite(1) > 0.45, 'jetzt sind beide Seiten golden'); assert.ok(Math.abs(seite(1) - unten) < 0.02, 'die erste Seite bräunt oben nicht weiter'); assert.ok(r.k > GAR.roh + 0.08 && r.k < GAR.trocken, `und sie ist durch: ${r.k.toFixed(2)}`);
  assert.deepEqual(makel(teller([r]), { gericht: 'roestinature' }).map((m) => m.art), [], 'so ist sie tadellos'); assert.deepEqual(makel(teller([r, wurst()]), { gericht: 'roestiwurst' }).map((m) => m.art), []);
  assert.ok(makel(teller([wurst()]), { gericht: 'roestiwurst' }).some((m) => m.art === 'fehlt' && m.z === 'roesti')); assert.ok(makel(teller([r], { sauce: [] }), { gericht: 'roestinature' }).some((m) => m.art === 'trockenteller'), 'ohne Zwiebelsauce ist sie trocken');
  g.hitze = 3; laufe(k, 40); assert.ok(Math.max(...r.b) > GAR.verbrannt, 'wer sie vergisst, hat Kohle'); assert.ok(makel(teller([r]), { gericht: 'roestinature' }).some((m) => m.art === 'verbrannt'));
});

test('Rösti: Hell oder dunkel zählt die Seite, die oben liegt; Apfelmus gehört auf die Magronen oder daneben', () => {
  const r = roesti({ b: [0.7, 0.7, 0.6, 1.3, 0.7, 0.7] }), hell = { gericht: 'roestinature', wunsch: 'hell' }, dunkel = { gericht: 'roestiwurst', wunsch: 'dunkel' };      // b: +x, −x, +y (oben), −y (unten), +z, −z
  assert.equal(pruefe(teller([r]), hell).ok, true); assert.equal(pruefe(teller([r, wurst()]), dunkel).ok, false); assert.match(pruefe(teller([r, wurst()]), dunkel).text, /umdrehen/);
  assert.equal(pruefe(teller([gewendet(r)]), hell).ok, false); assert.equal(pruefe(teller([gewendet(r), wurst()]), dunkel).ok, true);
  assert.equal(pruefe(teller([roesti({ b: [0, 0, 0.1, 0.9, 0, 0] })]), hell).ok, false, 'bleich ist nicht hell'); assert.equal(pruefe(teller([roesti({ b: [0, 0, 1.9, 0.9, 0, 0] }), wurst()]), dunkel).ok, false, 'verkohlt ist nicht dunkel'); assert.equal(pruefe(teller([wurst()]), dunkel).ok, false);
  assert.ok(WUNSCH.hell[1] < WUNSCH.dunkel[0], 'hell und dunkel überschneiden sich nicht'); assert.ok(WUNSCH.dunkel[1] <= GAR.verbrannt);
  const m = { gericht: 'magronen', wunsch: 'drauf' }, n = { gericht: 'magronen', wunsch: 'daneben' }, oben = teller([...magronen(), mus(true)], { sauce: [] }), neben = teller([...magronen(), mus(false)], { sauce: [] });
  assert.equal(pruefe(oben, m).ok, true); assert.equal(pruefe(neben, m).ok, false); assert.equal(pruefe(oben, n).ok, false); assert.equal(pruefe(neben, n).ok, true); assert.equal(pruefe(teller(magronen(), { sauce: [] }), n).ok, false, 'ohne Mus ist kein Wunsch erfüllt');
  assert.deepEqual(makel(oben, m).map((x) => x.art), []); assert.equal(makel(oben, m).wunsch.ok, true); assert.deepEqual(makel(neben, m).map((x) => x.art), ['wunsch']);
  // Der Blechkoch richtet beides so an, wie es gewünscht ist
  for (const [g, t] of [[hell, teller([gewendet(r)])], [dunkel, teller([r, wurst()])], [m, neben], [n, oben]]) { const w = richteAn(t, g); assert.ok(w, g.wunsch); const neu = { ...t, sauce: w.sauce, gruen: w.gruen, teile: t.teile.map((x) => ({ ...x, ...w.teile.find((y) => y.i === x.i) })) }; assert.equal(pruefe(neu, g).ok, true, `${g.wunsch}: ${pruefe(neu, g).text}`); }
});

test('Magronen: eine Handvoll aus dem Vorrat, im Topf so schnell gar wie die Kartoffel daneben, und zu wenige fallen auf', () => {
  const { k, z, s } = ochsen(1, 2); ruhe(k); tu(k, 'hoernli', 'nehmen'); assert.equal(s.hand.art, 'stuecke'); assert.equal(s.hand.teile.length, ZUTATEN.hoernli.hand); assert.ok(s.hand.teile.every((t) => t.z === 'hoernli')); assert.equal(new Set(s.hand.teile.map((t) => t.i)).size, 6);
  tu(k, 'topf', 'ablegen'); assert.equal(z.gef.topf.teile.length, 6); s.hand = null; z.gef.topf.teile.push(...klein(3)); z.gef.topf.hitze = 2; const nudel = z.gef.topf.teile[0], knolle = z.gef.topf.teile.at(-1);
  laufe(k, 10); assert.ok(nudel.k < GAR.roh && knolle.k < GAR.roh + 0.2, `nach 10 s ist noch nichts gar: ${nudel.k.toFixed(2)}, ${knolle.k.toFixed(2)}`); laufe(k, 12); assert.ok(nudel.k > GAR.roh + 0.12 && nudel.k < GAR.matsch && knolle.k > GAR.roh + 0.12 && knolle.k < GAR.matsch, `nach 22 s ist beides gar und nichts verkocht: ${nudel.k.toFixed(2)}, ${knolle.k.toFixed(2)}`);
  laufe(k, 45); assert.ok(nudel.k > GAR.matsch, 'vergessen wird es Brei');
  const gut = teller([...magronen(), mus(false)], { sauce: [] }); assert.deepEqual(makel(gut, { gericht: 'magronen' }).map((m) => m.art), []);
  assert.ok(makel(teller([...magronen(3), mus(false)], { sauce: [] }), { gericht: 'magronen' }).some((m) => m.art === 'fehlt' && m.z === 'hoernli'), 'drei Magronen sind keine Portion'); assert.ok(makel(teller(magronen(), { sauce: [] }), { gericht: 'magronen' }).some((m) => m.art === 'fehlt' && m.z === 'apfelmus'));
  tu(k, 'apfelmus', 'nehmen'); assert.equal(s.hand.teile.length, 1); assert.equal(s.hand.teile[0].z, 'apfelmus'); assert.ok(ZUTATEN.apfelmus.fertig, 'das Mus kommt fertig aus der Schüssel');
});

test('Bier: Wie eine Stange gezapft ist, entscheiden Bier und Schaum; was daneben geht, gibt eine Pfütze vor dem Buffet', () => {
  for (const [voll, schaum, art] of [[0.75, 0.18, 'gut'], [0.64, 0.1, 'gut'], [0.72, 0.27, 'gut'], [0.3, 0.1, 'knapp'], [0.5, 0.45, 'schaum'], [0.9, 0.02, 'schal'], [0.6, 0.2, 'recht'], [0.68, 0.3, 'recht'], [0.5, 0.06, 'recht'], [0.1, 0.4, 'knapp']]) assert.equal(bierArt({ voll, schaum }, B), art, `${voll} Bier, ${schaum} Schaum`);
  const { k, z, s, e } = ochsen(1, 1); ruhe(k); assert.deepEqual(bietet(k, 'zapf'), ['mini']); k.befehl('p0', { t: 'zapfen', voll: 0.8, schaum: 0.15 }); assert.equal(s.hand, null, 'ohne am Hahn zu stehen gibt es nichts');
  tu(k, 'zapf', 'mini'); assert.equal(s.mini, 'zapf'); assert.equal(z.gef.zapf.wer, 'p0'); k.befehl('p0', { t: 'zapfen', voll: 0.75, schaum: 0.18, daneben: 0 }); assert.deepEqual(s.hand, { art: 'bier', voll: 0.75, schaum: 0.18 }); assert.equal(s.mini, null, 'mit der Stange in der Hand ist das Minispiel zu'); assert.equal(z.gef.zapf.wer, null);
  assert.deepEqual(e('gezapft').map((m) => m.art), ['gut']); assert.equal(Object.keys(z.pfuetzen).length, 0); assert.deepEqual(bietet(k, 'zapf'), ['weg'], 'eine zweite gibt es nicht dazu, aber ausleeren kann man sie'); assert.deepEqual(bietet(k, 'stamm1'), [], 'Rösli hat noch genug im Glas');
  tu(k, 'zapf', 'weg'); assert.equal(s.hand, null); tu(k, 'zapf', 'mini'); k.befehl('p0', { t: 'zapfen', voll: 0.9, schaum: 0.5, daneben: 0.5 }); assert.deepEqual(s.hand, { art: 'bier', voll: 0.9, schaum: 0.1 }, 'mehr als ein Glas voll geht nicht hinein');
  const p = Object.values(z.pfuetzen); assert.equal(p.length, 1); assert.equal(p[0].art, 'bier'); assert.equal(p[0].raum, 's'); assert.ok(Math.hypot(p[0].x - STATIONEN.zapf.x, p[0].z - STATIONEN.zapf.z) < 1.3, 'die Pfütze liegt vor dem Hahn');
  s.hand = null; tu(k, 'zapf', 'mini'); k.befehl('p0', { t: 'zapfen', voll: 0.02, schaum: 0.03, daneben: 0 }); assert.equal(s.hand, null, 'ein leeres Glas trägt man nicht herum'); assert.equal(s.mini, null);
  tu(k, 'zapf', 'mini'); k.befehl('p0', { t: 'zapfen', voll: 'viel', schaum: -4, daneben: NaN }); assert.equal(s.hand, null, 'Unsinn in der Nachricht wirft nicht');
  // Wer die Stange fallen lässt, hat Scherben und eine Bierpfütze
  s.hand = { art: 'bier', voll: 0.8, schaum: 0.1 }; hin(k, 'tisch1'); const vorher = Object.keys(z.pfuetzen).length; const stange = s.hand; s.hand = null; k.fallen(s, stange, s.x, s.z); assert.equal(Object.keys(z.pfuetzen).length, vorher + 1); assert.ok(e('scherben').length >= 1);
});

test('Bier: Am kleinen Tisch bestellt es ein Teil der Gäste zum Essen; eine schöne Stange gibt Trinkgeld und Geduld, keine gibt Abzug', () => {
  const { k, z, s, gast, e, fest, aus } = mitGast(1, 'roestinature', null, true), id = gast.tisch; assert.ok(bierWill(z, id)); assert.deepEqual(bietet(k, id), [], 'mit leeren Händen gibt es am Tisch nichts zu tun');
  s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; gast.geduld = gast.geduldMax - 60; const geduld = gast.geduld; tu(k, id, 'bier'); assert.equal(s.hand, null); assert.equal(gast.glas, true); assert.equal(gast.weingeld, B.preis + B.trinkgeld); assert.ok(Math.abs(gast.geduld - geduld - B.geduld) < 0.01, 'wer etwas zu trinken hat, wartet länger');
  assert.ok(z.tische[id].glas > 0.75 && z.tische[id].krone === 0.18, 'das Glas steht auf dem Tisch'); assert.deepEqual(e('eingeschenkt').map((m) => [m.art, m.bier, m.geld]), [['gut', true, B.preis + B.trinkgeld]]); assert.ok(B.sagt.gut.includes(sagte({ aus }, gast))); assert.equal(z.stamm.zeche, 0, 'das geht nicht auf den Deckel des Stammtischs');
  s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; assert.deepEqual(bietet(k, id), [], 'eine zweite will er nicht'); s.hand = teller([roesti()]); const geld = z.geld; tu(k, id, 'servieren'); laufe(k, 30, () => gast.zustand === 'geht'); assert.equal(gast.zustand, 'geht'); assert.ok(z.geld - geld >= GERICHTE.roestinature.preis + B.preis + B.trinkgeld, 'das Bier steht auf der Rechnung');
  // Eine halbe Stange kostet die Hälfte, und wer vergeblich wartet, zieht beim Zahlen ab und sagt es
  const b = mitGast(1, 'roestinature', null, true); b.s.hand = { art: 'bier', voll: 0.3, schaum: 0.1 }; tu(b.k, b.gast.tisch, 'bier'); assert.equal(b.gast.weingeld, Math.round(B.preis / 2)); assert.ok(B.sagt.knapp.includes(sagte(b, b.gast)));
  const c = mitGast(1, 'roestinature', null, true), d = mitGast(1, 'roestinature', null, false); for (const m of [c, d]) { m.s.hand = teller([roesti()]); tu(m.k, m.gast.tisch, 'servieren'); m.fest.r = 0.5; laufe(m.k, 30, () => m.gast.zustand === 'geht'); }
  assert.equal(d.z.geld - c.z.geld, B.durstig, 'die Stange, die nie kam, kostet Trinkgeld'); assert.ok(B.sagt.durstig.includes(sagte(c, c.gast))); assert.ok(!B.sagt.durstig.includes(sagte(d, d.gast))); assert.equal(fest.r, null);
  // Wie viele eine wollen, sagt BIER.chance; am Stammtisch bestellt man es nicht zum Essen, dort will man es sowieso
  let durst = 0; for (let i = 0; i < 40; i++) { const m = ochsen(1, 1, 100 + i); ruhe(m.k); laufe(m.k, 40, () => Object.values(m.z.gaeste).some((g) => !g.fest && g.zustand === 'bestellen')); const g = Object.values(m.z.gaeste).find((x) => !x.fest && x.zustand === 'bestellen'); tu(m.k, g.tisch, 'bestellung'); if (g.durst) { durst++; assert.ok(m.e('bestellung').at(-1).durst); } }
  assert.ok(durst >= 40 * B.chance[1] - 9 && durst <= 40 * B.chance[1] + 9, `${durst} von 40 wollen eine Stange`);
});

test('Stammtisch: Die Gläser leeren sich; wer ein leeres hochhält, will eine Stange, und wie sie gezapft ist, schlägt auf die Laune und den Deckel', () => {
  const { k, z, s, e, aus } = ochsen(1, 1); Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [] }); k.plan.gast = 1e9; const chrigel = stamm(z, 2), roesli = stamm(z, 1), t2 = z.tische.stamm2;
  const leer = (S.start[1] * S.trinkt[1]) / S.durst[1]; laufe(k, leer - 2); assert.ok(t2.glas > 0 && !chrigel.durst); assert.ok(z.tische.stamm1.glas < S.start[0] && z.tische.stamm1.glas > 0.3);
  laufe(k, 3); assert.equal(t2.glas, 0); assert.equal(chrigel.durst, true); assert.equal(e('stammdurst').length, 1); assert.ok(S.sagt.durst.includes(sagte({ aus }, chrigel))); assert.match(aus.filter((m) => m.e === 'meldung').at(-1).text, /Zapfhahn/, 'beim ersten Mal sagt die Meldung, was zu tun ist');
  assert.equal(chrigel.geduldMax, S.geduld[1]); s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; assert.deepEqual(bietet(k, 'stamm2'), ['bier']); assert.deepEqual(bietet(k, 'stamm1'), []);
  tu(k, 'stamm2', 'bier'); assert.equal(s.hand, null); assert.equal(chrigel.durst, false); assert.ok(Math.abs(t2.glas - (0.75 + 0.18 * 0.3)) < 0.002); assert.equal(z.stamm.laune, S.laune + S.bier.gut); assert.equal(z.stamm.zeche, S.preis + S.trinkgeld); assert.ok(B.sagt.gut.includes(sagte({ aus }, chrigel)));
  assert.deepEqual(e('eingeschenkt').map((m) => [m.art, m.stamm, m.geld]), [['gut', true, 0]], 'bezahlt wird erst am Schluss'); assert.equal(z.geld, 0); assert.equal(e('laune').at(-1).laune, z.stamm.laune);
  // Unter «fast» darf man schon nachschenken, bevor er das Glas hebt; eine Schaumkrone ohne Bier verdirbt die Laune
  z.tische.stamm1.glas = S.fast - 0.02; s.hand = { art: 'bier', voll: 0.5, schaum: 0.45 }; tu(k, 'stamm1', 'bier'); assert.equal(z.stamm.laune, S.laune + S.bier.gut + S.bier.schaum); assert.equal(z.stamm.zeche, S.preis * 2 + S.trinkgeld); assert.ok(B.sagt.schaum.includes(sagte({ aus }, roesli)));
  z.tische.stamm1.glas = 0.1; s.hand = { art: 'bier', voll: 0.3, schaum: 0.1 }; tu(k, 'stamm1', 'bier'); assert.equal(z.stamm.zeche, S.preis * 2.5 + S.trinkgeld, 'eine halbe Stange steht halb auf dem Deckel'); assert.equal(z.stamm.laune, S.laune + S.bier.gut + S.bier.schaum + S.bier.knapp);
});

test('Stammtisch: Wer zu lange auf die Stange wartet, murrt; das kostet Laune, immer wieder, aber niemand geht', () => {
  const { k, z, e, aus } = ochsen(1, 1); Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [] }); k.plan.gast = 1e9; z.tische.stamm1.glas = z.tische.stamm3.glas = 1; z.tische.stamm2.glas = 0.001; const chrigel = stamm(z, 2);
  laufe(k, 1); assert.ok(chrigel.durst); aus.length = 0; laufe(k, S.geduld[1] * (1 - D.ABEND.ungeduldig) + 1); assert.ok(aus.some((m) => m.e === 'meldung' && /unruhig/.test(m.text)), 'bevor es Laune kostet, kommt eine Warnung'); assert.equal(z.stamm.laune, S.laune);
  laufe(k, S.geduld[1] * D.ABEND.ungeduldig + 1); assert.equal(z.stamm.laune, S.laune + S.warten); assert.ok(S.sagt.warten.includes(sagte({ aus }, chrigel))); assert.equal(e('sauer').length, 1); assert.equal(chrigel.zustand, 'stamm'); assert.equal(z.sterne, 10, 'Sterne kostet das nicht');
  laufe(k, S.geduld[1] + 1); assert.equal(z.stamm.laune, S.laune + S.warten * 2, 'und noch einmal'); assert.equal(Object.values(z.gaeste).length, 3); z.stamm.laune = 3; laufe(k, S.geduld[1] + 1); assert.equal(z.stamm.laune, 0, 'unter null geht es nicht');
});

test('Stammtisch: Ab dem zweiten Abend isst er mit: was er immer nimmt und wie er es will; es kommt auf den Deckel, und abgeräumt wird neben dem Gast', () => {
  const { k, z, s, e, aus } = ochsen(1, 2); assert.equal(k.stammPlan.essen.length, S.essen.zahl[1]); assert.equal(ochsen(1, 1).k.stammPlan.essen.length, 0, 'am ersten Abend noch nicht'); assert.equal(ochsen(4, 2).k.stammPlan.essen.length, S.essen.zahl[4]);
  assert.ok(k.stammPlan.essen[0].t >= S.essen.erste && k.stammPlan.essen[0].t < S.essen.erste + 10); k.plan.gast = 1e9; ruhe(k); k.stammPlan.essen = [{ platz: 1, t: 2 }, { platz: 2, t: 2 }]; const roesli = stamm(z, 1), chrigel = stamm(z, 2);
  laufe(k, 3); assert.equal(roesli.zustand, 'bestellen'); assert.deepEqual([roesli.gericht, roesli.wunsch], ['roestinature', 'hell']); assert.ok(S.sagt.hunger.includes(sagte({ aus }, roesli)));
  assert.equal(hinweis(z, s).text, 'Bestellung von Trumpf-Rösli am Stammtisch aufnehmen'); tu(k, 'stamm1', 'bestellung'); assert.equal(roesli.zustand, 'wartet'); assert.equal(roesli.durst, false, 'ihr Bier bestellt sie nicht zum Essen'); assert.deepEqual(e('bestellung').at(-1).wunsch, 'hell');
  laufe(k, 2); assert.equal(chrigel.zustand, 'bestellen'); assert.deepEqual([chrigel.gericht, chrigel.wunsch], ['roestiwurst', 'dunkel']); ruhe(k);
  s.hand = teller([roesti({ b: [0.7, 0.7, 0.6, 0.9, 0.7, 0.7] })]); tu(k, 'stamm1', 'servieren'); laufe(k, 4, () => roesli.zustand === 'isst'); assert.equal(roesli.zustand, 'isst'); assert.equal(roesli.erfuellt, true); assert.ok(roesli.note >= 8.5);
  assert.equal(z.stamm.laune, S.laune + S.note[0][1] + S.wunsch, 'ein Teller, wie sie ihn will, hebt die Laune am ganzen Tisch'); const zahlt = roesli.zahlt; assert.ok(zahlt >= GERICHTE.roestinature.preis); const geld = z.geld;
  laufe(k, D.ABEND.essen + 1, () => roesli.zustand === 'stamm'); assert.equal(roesli.zustand, 'stamm', 'sie bleibt sitzen'); assert.equal(z.stamm.zeche, zahlt); assert.equal(z.geld, geld, 'bezahlt wird am Schluss'); assert.deepEqual(e('deckel').map((m) => m.n), [zahlt]); assert.equal(e('zahlt').length, 0);
  assert.equal(z.tische.stamm1.dreckig, true); assert.equal(z.tische.stamm1.gast, roesli.id); assert.equal(roesli.wunsch, null); assert.equal(roesli.teller, null); z.tische.stamm1.glas = 0.8;
  assert.equal(hinweis(z, { ...s, raum: 's' }).text === 'Am Stammtisch abräumen' || hinweis(z, s).text.includes('Chrigel'), true); tu(k, 'stamm1', 'abraeumen'); assert.deepEqual([s.hand.art, s.hand.dreckig, s.hand.anzahl], ['teller', true, 1]); assert.equal(z.tische.stamm1.dreckig, false); assert.equal(z.tische.stamm1.glas, 0.8, 'das Glas bleibt stehen');
  // Ein schlechter Teller drückt die Laune; wer gar nicht bedient wird, isst heute nichts mehr
  s.hand = null; tu(k, 'stamm2', 'bestellung'); s.hand = teller([roesti({ b: [1.9, 1.9, 1.9, 1.9, 1.9, 1.9], k: 0.3 })], { sauce: [] }); const vorher = z.stamm.laune; tu(k, 'stamm2', 'servieren'); k.befehl('p0', { t: 'name', i: -1 }); laufe(k, 14, () => chrigel.zustand !== 'schaut');
  assert.ok(z.stamm.laune < vorher, `ein verkohlter Teller ohne Wurst: ${vorher} → ${z.stamm.laune}`); laufe(k, 20, () => chrigel.zustand === 'stamm'); assert.equal(chrigel.zustand, 'stamm'); assert.equal(Object.values(z.gaeste).filter((g) => g.fest).length, 3, 'niemand ist gegangen');
  const m = ochsen(1, 2); m.k.plan.gast = 1e9; ruhe(m.k); m.k.stammPlan.essen = [{ platz: 3, t: 1 }]; laufe(m.k, 3); const sepp = stamm(m.z, 3); assert.equal(sepp.zustand, 'bestellen'); assert.deepEqual([sepp.gericht, sepp.wunsch], ['magronen', 'drauf']); ruhe(m.k);
  laufe(m.k, D.ABEND.geduldBestellen[1] + 2, () => sepp.zustand === 'stamm'); assert.equal(sepp.zustand, 'stamm'); assert.equal(m.z.stamm.laune, S.laune + S.absage); assert.ok(S.sagt.absage.includes(sagte(m, sepp))); assert.equal(m.z.sterne, 10); assert.equal(m.z.tische.stamm3.gast, sepp.id);
});

test('Stammtisch: Zu jeder Rösti am Nachbartisch hat einer eine Meinung, und wer getroffen wird, bleibt sitzen und merkt es sich', () => {
  const { k, z, s, gast, e, fest, aus } = mitGast(1, 'roestinature'); s.hand = teller([roesti({ b: [0.7, 0.7, 0.6, 1.2, 0.7, 0.7] })]); fest.r = 0; tu(k, gast.tisch, 'servieren'); fest.r = null;      // r = 0: Es redet der erste am Tisch, und das ist Rösli (mag sie hell)
  const roesli = stamm(z, 1); assert.deepEqual(e('meint').map((m) => [m.g, m.gut]), [[roesli.id, true]]); assert.ok(S.sagt.hell.gut.includes(sagte({ aus }, roesli))); assert.equal(z.stamm.laune, S.laune + 1);
  const b = mitGast(1, 'roestinature'); b.s.hand = teller([roesti({ b: [0.7, 0.7, 1.2, 0.6, 0.7, 0.7] })]); b.fest.r = 0; tu(b.k, b.gast.tisch, 'servieren'); b.fest.r = null; assert.deepEqual(b.e('meint').map((m) => m.gut), [false]); assert.ok(S.sagt.hell.schlecht.includes(sagte(b, stamm(b.z, 1)))); assert.equal(b.z.stamm.laune, S.laune, 'nörgeln kostet nichts');
  const c = mitGast(1, 'roestinature'); c.s.hand = teller([roesti()]); c.fest.r = 0.99; tu(c.k, c.gast.tisch, 'servieren'); c.fest.r = null; assert.equal(c.e('meint').length, 0, 'nicht jedes Mal');
  assert.ok(k.sitzende().includes(roesli), 'auch am Stammtisch kann etwas landen'); const sterne = z.sterne; Object.assign(s, { raum: 'k', hand: null }); k.fluege.push({ id: k.id(), ding: { art: 'stuecke', teile: [roesti()] }, raum: 's', x: roesli.x, y: 1, z: roesli.z, vx: 0.5, vy: -1, vz: 0, von: 'p0', t: 1 }); laufe(k, 0.6); assert.equal(e('gasttreffer')[0]?.g, roesli.id); assert.ok(S.sagt.getroffen.includes(sagte({ aus }, roesli)), sagte({ aus }, roesli));
  laufe(k, 5); assert.equal(roesli.zustand, 'stamm'); assert.equal(e('wurf').filter((m) => m.gast === roesli.id).length, 1, 'und es kommt zurück'); assert.deepEqual([z.stamm.laune, z.sterne, z.tische.stamm1.gast], [S.laune + 1, sterne, roesli.id]);
});

test('Stammtisch: Am dritten Abend gibt der Verlierer eine Runde aus; sie wird angekündigt, und wer alle rechtzeitig bedient, hat einen Stein im Brett', () => {
  assert.equal(ochsen(1, 2).k.stammPlan.runden.length, 0); const { k, z, s, e, aus } = ochsen(1, 3); k.plan.gast = 1e9; assert.equal(k.stammPlan.runden.length, S.runde.zeiten.length); Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [20] }); for (let i = 1; i <= 3; i++) z.tische['stamm' + i].glas = 1;
  laufe(k, 20 - S.runde.vor - 1); assert.equal(e('rundeKommt').length, 0); laufe(k, 2); assert.equal(e('rundeKommt').length, 1); assert.match(aus.filter((m) => m.e === 'meldung').at(-1).text, /Runde/); assert.ok(z.tische.stamm1.glas > 0.9, 'noch sind die Gläser voll');
  laufe(k, S.runde.vor + 0.5); assert.equal(e('runde').length, 1); const l = [1, 2, 3].map((i) => stamm(z, i)); assert.ok(l.every((g) => g.durst && g.runde)); assert.deepEqual([1, 2, 3].map((i) => z.tische['stamm' + i].glas), [0, 0, 0]); assert.equal(l[0].geduldMax, S.geduld[1] * S.runde.geduld, 'auf eine Runde wartet man länger');
  assert.equal(l.filter((g) => S.sagt.runde.includes(sagte({ aus }, g))).length, 1, 'einer ruft es aus, nicht alle drei'); const laune = z.stamm.laune;
  for (const i of [1, 2]) { s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; tu(k, 'stamm' + i, 'bier'); } assert.equal(e('rundeDa').length, 0); assert.equal(z.stamm.laune, laune + S.bier.gut * 2); s.hand = { art: 'bier', voll: 0.6, schaum: 0.2 }; tu(k, 'stamm3', 'bier');
  assert.equal(e('rundeDa').length, 1); assert.equal(z.stamm.laune, laune + S.bier.gut * 2 + S.bier.recht + S.runde.laune); assert.ok(l.every((g) => !g.durst && !g.runde));
  // Zu spät: Die Stangen zählen noch, der Stein im Brett nicht mehr
  const m = ochsen(1, 3); m.k.plan.gast = 1e9; Object.assign(m.k.stammPlan, { vreni: null, essen: [], runden: [5] }); laufe(m.k, 6); const bis = S.geduld[1] * S.runde.geduld; laufe(m.k, bis + 2); assert.ok(m.z.stamm.laune <= S.laune + S.warten * 3, 'alle drei haben gemurrt');
  const dann = m.z.stamm.laune; for (const i of [1, 2, 3]) { m.s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; tu(m.k, 'stamm' + i, 'bier'); } assert.equal(m.e('rundeDa').length, 0); assert.equal(m.z.stamm.laune, Math.min(100, dann + S.bier.gut * 3));
});

test('Stammtisch: Am Feierabend zahlt er die Zeche nach Laune, dann gehen alle heim, und die Zeitung weiss es', () => {
  for (const [laune, stufeSoll] of [[90, 0], [60, 1], [40, 2], [10, 3]]) {
    const { k, z, e, aus } = ochsen(2, 1, 5); k.plan.gast = 1e9; k.letzterAb = Infinity; laufe(k, 100); assert.equal(Object.values(z.gaeste).length, 4, 'nur der Stammtisch ist da'); Object.assign(z.stamm, { laune, zeche: 100 }); z.sterne = 6; z.t = D.ABEND.dauer - 1; aus.length = 0;
    laufe(k, 3); const [, anteil, sterne] = S.zahlt[stufeSoll]; assert.equal(z.geld, Math.round(100 * anteil), `Laune ${laune}`); assert.deepEqual([z.stamm.bezahlt, z.stamm.stufe], [Math.round(100 * anteil), stufeSoll]); assert.equal(z.sterne, 6 + sterne);
    assert.deepEqual(e('zahlt').map((m) => [m.n, m.stamm, m.stufe]), [[Math.round(100 * anteil), true, stufeSoll]]); const sprecher = Object.values(z.gaeste).find((g) => S.sagt.zahlt[stufeSoll].includes(sagte({ aus }, g))); assert.ok(sprecher, 'einer sagt, wie es war');
    assert.equal(z.phase, 'abend', 'die Meldung hat noch einen Augenblick'); laufe(k, S.schluss + 1); assert.equal(z.phase, 'ende'); assert.ok(Object.values(z.gaeste).every((g) => g.zustand === 'stamm' && g.heim), 'sie bleiben sitzen und jassen weiter'); assert.ok([1, 2, 3, 4].every((i) => z.tische['stamm' + i].gast)); assert.deepEqual(z.ende.stamm, { laune, zeche: 100, bezahlt: Math.round(100 * anteil), stufe: stufeSoll });
    assert.equal(z.ende.geld, Math.round(100 * anteil)); assert.equal(z.ende.zu, false); assert.equal(typeof z.ende.zeile, 'string'); assert.equal(e('zahlt').length, 1, 'bezahlt wird nur einmal');
  }
  assert.deepEqual(S.zahlt.map((x) => x[0]), [...S.zahlt.map((x) => x[0])].sort((a, b) => b - a)); assert.equal(S.zahlt.at(-1)[0], 0, 'für jede Laune steht etwas da');
  // Wer um Feierabend noch isst oder auf sein Essen wartet, wird nicht hinausgeworfen: Gezahlt wird, wenn alle fertig sind
  const { k, z, e } = ochsen(1, 2); k.plan.gast = 1e9; k.letzterAb = Infinity; ruhe(k); k.stammPlan.essen = [{ platz: 1, t: 1 }]; laufe(k, 2); tu(k, 'stamm1', 'bestellung'); z.t = D.ABEND.dauer + 1; laufe(k, 5); assert.equal(e('zahlt').length, 0); assert.equal(z.phase, 'abend');
  z.sp.p0.hand = teller([roesti()]); tu(k, 'stamm1', 'servieren'); laufe(k, 30, () => z.stamm.bezahlt !== undefined); assert.ok(z.stamm.bezahlt > 0); assert.ok(z.stamm.zeche >= GERICHTE.roestinature.preis); laufe(k, S.schluss + 1); assert.equal(z.phase, 'ende');
  // Kommt der letzte Gast noch, zahlt der Stammtisch erst, wenn auch der fertig ist
  const l = ochsen(2, 1, 5); l.k.plan.gast = 1e9; laufe(l.k, 100); l.z.t = D.ABEND.dauer - 1; let letzter = null; laufe(l.k, 30, () => (letzter = Object.values(l.z.gaeste).find((g) => g.letzter))); assert.ok(letzter, 'er kommt'); laufe(l.k, 20); assert.equal(l.e('zahlt').length, 0, 'sie bleiben sitzen'); l.k.gehen(letzter); laufe(l.k, 30, () => l.e('zahlt').length > 0); assert.ok(!Object.values(l.z.gaeste).some((g) => g.letzter && g.zustand !== 'geht'), 'er ist weg oder auf dem Heimweg'); assert.equal(l.e('zahlt').length, 1); laufe(l.k, S.schluss + 1); assert.equal(l.z.phase, 'ende');
  const v = ochsen(2, 1, 5); v.k.plan.gast = 1e9; laufe(v.k, 100); for (const t of Object.values(v.z.tische)) t.dreckig = true; v.z.t = D.ABEND.dauer; laufe(v.k, 20); assert.equal(v.z.phase, 'ende', 'findet er keinen Platz, warten sie nicht ewig auf ihn');
  // Nach Feierabend hebt niemand mehr das Glas
  const m = ochsen(1, 1); m.k.plan.gast = 1e9; m.k.letzterAb = Infinity; Object.assign(m.k.stammPlan, { vreni: null }); m.z.t = D.ABEND.dauer + 1; for (let i = 1; i <= 3; i++) m.z.tische['stamm' + i].glas = 0.001; m.aus.length = 0; laufe(m.k, 2); assert.equal(m.e('stammdurst').length, 0); assert.equal(m.e('zahlt').length, 1);
});

test('Glocke: Man hört sie in beiden Räumen; steht ein frischer Teller am Pass, warten die Gäste länger, und wer nur bimmelt, nervt den Stammtisch', () => {
  const { k, z, s, gast, e, aus } = mitGast(1, 'roestinature'), G = D.GLOCKE; assert.equal(STATIONEN.glocke.raum, 'k'); assert.deepEqual(bietet(k, 'glocke'), ['laeuten']); s.hand = teller([roesti()]); assert.deepEqual(bietet(k, 'glocke'), ['laeuten'], 'auch mit vollen Händen');
  s.hand = null; z.gef.pass1.teller = teller([roesti()]); gast.geduld = gast.geduldMax - 50; const vorher = gast.geduld; tu(k, 'glocke', 'laeuten'); assert.deepEqual(e('glocke').map((m) => [m.wer, m.gut]), [['p0', true]]); assert.ok(aus.some((m) => m.e === 'glocke'), 'das Ereignis geht an alle');
  assert.ok(Math.abs(gast.geduld - vorher - G.geduld) < 0.01); assert.equal(z.gef.pass1.teller.gelaeutet, true); tu(k, 'glocke', 'laeuten'); assert.equal(e('glocke').length, 1, 'nicht im Sekundentakt'); laufe(k, G.pause + 0.2);
  const dann = gast.geduld; tu(k, 'glocke', 'laeuten'); assert.deepEqual(e('glocke').map((m) => m.gut), [true, false]); assert.ok(gast.geduld <= dann, 'je Teller nur einmal'); assert.equal(z.stamm.laune, S.laune);
  for (let i = 1; i < G.zuviel; i++) { laufe(k, G.pause + 0.2); tu(k, 'glocke', 'laeuten'); } assert.equal(z.stamm.laune, S.laune + G.laune, 'das vierte Gebimmel ohne Teller geht auf die Nerven'); assert.ok(Object.values(z.gaeste).some((g) => g.fest && G.nervt.includes(sagte({ aus }, g))));
  z.gef.pass1.teller = teller([roesti()], { fertig: false, sauce: [] }); laufe(k, G.pause + 0.2); tu(k, 'glocke', 'laeuten'); assert.equal(z.gef.pass1.teller.fertig, false, 'die Sauce fehlt noch'); assert.equal(e('glocke').at(-1).gut, false, 'ein Teller, der noch nicht angerichtet ist, zählt nicht');
  z.gef.pass1.teller = teller([roesti()], { fertig: false }); laufe(k, 0.3); assert.equal(z.gef.pass1.teller.fertig, true, 'fehlt nichts mehr, gilt er von selbst als angerichtet');
  gast.geduld = gast.geduldMax - 1; z.gef.pass2.teller = teller([roesti()]); laufe(k, G.pause + 0.2); tu(k, 'glocke', 'laeuten'); assert.ok(gast.geduld <= gast.geduldMax, 'mehr Geduld als am Anfang gibt es nicht');
});

test('Ochsen: Der Hinweis führt zum Zapfhahn und an den Stammtisch, und aus der Kartoffel wird Schritt für Schritt eine Rösti', () => {
  const { k, z, s } = ochsen(1, 1); k.plan.gast = 1e9; ruhe(k); Object.assign(s, { raum: 's', x: 0, z: 0 }); assert.equal(hinweis(z, s), null, 'nichts zu tun'); z.tische.stamm2.glas = 0.0001; laufe(k, 0.1); assert.ok(stamm(z, 2).durst);
  let h = hinweis(z, s); assert.deepEqual([h.ziel, h.a], ['zapf', 'mini']); assert.match(h.text, /Bauer Chrigel/); s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; h = hinweis(z, s); assert.deepEqual([h.ziel, h.a], ['stamm2', 'bier']); tu(k, 'stamm2', 'bier');
  s.hand = { art: 'bier', voll: 0.75, schaum: 0.18 }; h = hinweis(z, s); assert.deepEqual([h.ziel, h.a], ['zapf', 'weg'], 'eine Stange, die niemand will, kommt ins Tropfblech'); s.hand = null;
  // Aus der Küche holt man das Bier erst, wenn dort nichts drängt; wird der Stammtisch unruhig, geht es vor
  const m = mitGast(1, 'roestinature'); Object.assign(m.s, { raum: 'k', x: 0, z: 1.6 }); m.z.tische.stamm1.glas = 0.0001; laufe(m.k, 0.1); const roesli = stamm(m.z, 1); assert.ok(roesli.durst); h = hinweis(m.z, m.s); assert.deepEqual([h.ziel, h.a], ['kartoffel', 'nehmen'], 'erst die Rösti'); assert.match(h.text, /Kartoffel/);
  roesli.geduld = roesli.geduldMax * 0.3; h = hinweis(m.z, m.s); assert.deepEqual([h.ziel, h.a], ['zapf', 'mini'], 'jetzt drängt das Bier'); roesli.geduld = roesli.geduldMax; m.z.tische.stamm1.glas = 1; roesli.durst = false;
  // Zwei Kartoffeln holen, von Hand schneiden, in der Pfanne zu zwei Kuchen drücken, schwenken, auf den Teller
  const weiter = (ziel, a, text, sagt) => { h = hinweis(m.z, m.s); assert.deepEqual([STATIONEN[h.ziel].art, h.a], [ziel, a], sagt || h.text); if (text) assert.match(h.text, text); const wo = h.ziel; tu(m.k, wo, a); laufe(m.k, 0.5); return wo; };
  weiter('vorrat', 'nehmen', /Kartoffel/); assert.equal(m.s.hand.teile.length, 2, 'zwei auf einmal'); const brett = weiter('brett', 'hand', /Kartoffel/); assert.equal(m.s.mini, brett); m.z.gef[brett].teile = [...klein(6), ...klein(6)].map((t, i) => ({ ...t, i: 900 + i, p: [i < 6 ? -0.08 : 0.08, 0.02, 0] })); m.k.befehl('p0', { t: 'mini', an: false }); weiter('brett', 'nehmen', /Kartoffel/); assert.equal(m.s.hand.teile.length, 12);
  const pfanne = weiter('pfanne', 'hand', /Kartoffel/), g = m.z.gef[pfanne]; assert.equal(m.s.mini, pfanne); m.k.befehl('p0', { t: 'roesti' }); m.k.befehl('p0', { t: 'mini', an: false }); assert.deepEqual(g.teile.map((t) => t.z), ['roesti', 'roesti'], 'es reicht für zwei'); assert.ok(Math.abs(g.teile[0].p[0] - g.teile[1].p[0]) > 0.2, 'sie liegen nebeneinander');
  if (m.s.hand) weiter('brett', 'ablegen', /reicht für den Nächsten/); assert.equal(m.s.hand, null); for (const t of g.teile) Object.assign(t, { k: 0.5, b: [0.3, 0.3, 0, 1, 0.3, 0.3] }); weiter('pfanne', 'mini', /wenden/); assert.equal(m.s.mini, pfanne); m.k.befehl('p0', { t: 'mini', an: false });
  for (const t of g.teile) Object.assign(t, { k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] }); weiter('pfanne', 'tellern', /Teller/, 'ist sie gar, kommt sie auf einen Teller'); assert.deepEqual(m.s.hand.teile.map((t) => t.z), ['roesti']); assert.equal(g.teile.length, 1, 'die zweite wartet'); { const pass = weiter('pass', 'hand', /sauce|anrichten/i), t = m.z.gef[pass].teller; assert.equal(m.s.mini, pass); m.k.befehl('p0', { t: 'stand', z: pass, teile: [], sauce: sauce(), salz: 0, gruen: [] }); m.k.befehl('p0', { t: 'mini', an: false, fertig: true, fuer: m.gast.id }); assert.ok(t.sauce.length); weiter('pass', 'nehmen'); } h = hinweis(m.z, m.s); assert.deepEqual([h.ziel, h.a], [m.gast.tisch, 'servieren']);
  // Zu grob Geschnittenes gibt keine Rösti: noch einmal
  const n = mitGast(1, 'roestinature'); Object.assign(n.s, { raum: 'k', x: 0, z: 1.6 }); n.z.gef.brett1.teile = klein(3); h = hinweis(n.z, n.s); assert.deepEqual([h.ziel, h.a], ['brett1', 'mini'], 'eine Hälfte am Stück ist noch zu grob'); n.z.gef.brett1.teile = klein(6); h = hinweis(n.z, n.s); assert.deepEqual([h.ziel, STATIONEN[h.ziel].art], ['brett1', 'brett']); assert.match(h.a, /^(nehmen|holen)/); tu(n.k, 'brett1', h.a);
  h = hinweis(n.z, n.s); assert.equal(STATIONEN[h.ziel].art, 'pfanne'); tu(n.k, h.ziel, 'hand'); assert.equal(n.s.mini, h.ziel, 'zusammendrücken wie bisher'); assert.ok(n.z.gef[h.ziel].teile.every((t) => t.z === 'kartoffel')); n.k.befehl('p0', { t: 'roesti' }); n.k.befehl('p0', { t: 'mini', an: false }); assert.deepEqual(n.z.gef[h.ziel].teile.map((t) => t.z), ['roesti']);
});

test('Ochsen: Nach dem dritten Abend geht die Laufbahn weiter, und die Zeitung kündigt an, was morgen kommt', () => {
  const dann = naechsteStufe(9), wo = stufe(dann); assert.ok(dann > 9 && ORTE[wo.ort].gebaut); const { k, z } = ochsen(1, 3); k.ausstatten({ bezahlt: [wo.ort] }); k.beenden(false); assert.equal(z.phase, 'ende'); assert.equal(z.ende.weiter, wo.ort);
  assert.ok(ORTE.ochsen.morgen[2] && ORTE.ochsen.morgen[3], 'was am zweiten und dritten Abend neu ist, steht in der Zeitung des Vorabends'); assert.ok(ORTE.ochsen.ankunft && ORTE.ochsen.kniff);
});

const MIN = [0, 3, 7, 10, 12];
for (const abend of [1, 2, 3]) for (const n of [1, 2, 3, 4]) for (const samen of [101, 1078]) test(`Ochsen, Abend ${abend}: ${n} Blechkoch/-köche, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: ERSTE - 1 + abend }); assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', '));
  assert.equal(k.z.phase, 'ende'); assert.equal(ende.ort, 'ochsen'); assert.ok(ende.bedient >= MIN[n] && ende.bedient > ende.gegangen * 2, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 7, `halbe Sterne: ${ende.sterne}`);
  assert.ok(ende.stamm.bezahlt > 0 && ende.stamm.stufe <= 1, `der Stammtisch ist zufrieden: ${JSON.stringify(ende.stamm)}`); assert.ok(ende.wein >= 4, `${ende.wein} Stangen`); assert.ok(k.z.t < D.ABEND.dauer + 150, `der Abend zieht sich nicht: ${k.z.t.toFixed(0)} s`);
  if (abend >= 2) assert.ok(ende.stamm.zeche > 60, 'der Stammtisch hat mitgegessen');
});

for (const abend of [1, 2, 3]) for (const n of [1, 2, 4]) test(`Ochsen, Abend ${abend}: Auch Anfänger bringen den Abend zu Ende (${n})`, () => {
  const { k, hang, ende } = spiele(n, 1, 77 + abend, Anfaenger, { stufe: ERSTE - 1 + abend }); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.ok(ende.bedient >= [0, 2, 5, 7, 8][n], `bedient ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`);
  assert.ok(ende.stamm.bezahlt > 0, 'der Stammtisch zahlt'); assert.ok(k.z.t < D.ABEND.dauer + 400, `${k.z.t.toFixed(0)} s`);
});

test('Ochsen: Schlampige Blechköche zapfen schlecht, und der Stammtisch zahlt entsprechend', () => {
  const gut = spiele(2, 1, 303, Roboter, { stufe: ERSTE }), schlecht = spiele(2, 1, 303, Roboter, { stufe: ERSTE, schlampig: true }); assert.equal(schlecht.k.z.phase, 'ende'); assert.deepEqual(schlecht.hang, []);
  assert.ok(schlecht.ende.stamm.laune < gut.ende.stamm.laune - 20, `Laune ${schlecht.ende.stamm.laune} statt ${gut.ende.stamm.laune}`); assert.ok(schlecht.ende.stamm.stufe > gut.ende.stamm.stufe);
});
