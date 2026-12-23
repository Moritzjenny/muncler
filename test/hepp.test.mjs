// «Hepp!» (Version 26): einem Kollegen am Schneidebrett etwas zuwerfen. Die Regeln (src/gemeinsam/hepp.js) und der Flug übers Brett (herein in src/spiel/luft.js) mit echter Physik.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ladeRapier } from './hilfe/rapier.mjs';
import { neuesStueck, zerteilen, koerper, tiefe } from '../src/gemeinsam/form.js';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { heppAn, schneidet } from '../src/gemeinsam/hepp.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { MAX_TEILE } from '../src/gemeinsam/aktionen.js';
import { LUFT } from '../src/gemeinsam/daten.js';

const { Physik } = await ladeRapier(), { Luft, schwerpunkt } = await import('../src/spiel/luft.js'), echt = Math.random, H = LUFT.hepp;

// ---------- Die Regeln ----------
/** p0 schneidet am Brett, p1 steht weit weg und trägt eine ganze Kartoffel. seite: von wo er wirft ([x, z] vom Brett aus) */
function kueche(seite = [0, -2], hand = null, n = 3) {
  const post = [], k = new Kueche({ r: () => 0.5, senden: (an, m) => post.push(m) }); for (let i = 0; i < 3; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.einstellen({ stufe: 1 }); k.los(); k.plan.gast = 1e9; k.plan.car = []; const z = k.z, st = STATIONEN.brett1, s = z.sp.p0, w = z.sp.p1;
  Object.assign(s, { raum: 'k', x: st.x, z: st.z + 0.75, hand: null }); if (n) k.hinein('brett1', Array.from({ length: n }, (_, i) => ({ ...neuesStueck(k.nr++, 'kartoffel', i % 2), p: [i * 0.1, 0.02, 0] })), 'p0'); s.mini = 'brett1'; z.gef.brett1.wer = 'p0'; z.gef.brett1.setzen = null;
  Object.assign(w, { raum: 'k', x: st.x + seite[0], z: st.z + seite[1], hand: hand || { art: 'stuecke', teile: [neuesStueck(k.nr++, 'kartoffel', 0)] } }); w.w = Math.atan2(s.x - w.x, s.z - w.z); Object.assign(z.sp.p2, { raum: 's' });
  return { k, z, post, st, s, w, g: z.gef.brett1, nr: w.hand.teile?.[0]?.i, sagt: (e) => post.filter((m) => m.t === 'e' && m.e === e), wirf: () => { k.befehl('p1', { t: 'wurf', w: w.w }); for (let i = 0; i < 120; i++) k.schritt(1 / 60); } };
}
const boden = (x) => Object.keys(x.z.boden).length;

test('Von vorne geworfen kommt es übers Brett, und niemand hat einen Fleck', () => {
  const x = kueche(), sterne = x.z.sterne; assert.equal(heppAn(x.z, x.w)?.id, 'p0'); x.wirf(); const [m] = x.sagt('zuwurf'); assert.ok(m, 'kommt nicht an'); assert.equal(x.sagt('wurf')[0].f.hepp, 'p0'); assert.deepEqual([m.z, m.wer, m.von, m.hinten], ['brett1', 'p0', 'p1', false]); assert.ok(m.r[1] < -0.9, `kommt aus ${m.r}`);
  assert.equal(x.g.teile.length, 4); assert.ok(x.g.teile.some((t) => t.i === x.nr)); assert.equal(x.w.hand, null); assert.equal(boden(x), 0); assert.equal(x.sagt('streich').length, 0); assert.equal(x.s.fleck ?? null, null); assert.equal(x.z.sterne, sterne);
});
test('Von der Seite auch, von hinten trifft es zuerst den Kopf', () => {
  for (const s of [[2.2, 0.1], [-1.6, -0.4]]) { const x = kueche(s); x.wirf(); assert.equal(x.sagt('zuwurf').length, 1, `Seite ${s}`); assert.equal(x.sagt('zuwurf')[0].hinten, false); assert.equal(x.g.teile.length, 4); }
  const x = kueche([0.1, 1.7]); x.wirf(); const [m] = x.sagt('zuwurf'), l = x.sagt('streich'); assert.equal(m?.hinten, true); assert.equal(l.length, 1); assert.deepEqual([l[0].art, l[0].wer, l[0].wen], ['klatsch', 'p1', 'p0']); assert.equal(x.s.fleck?.art, 'kartoffel'); assert.equal(x.g.teile.length, 4); assert.equal(boden(x), 0);
});
test('Zwei Kartoffeln auf einmal kommen beide an', () => { const x = kueche([0, -2], { art: 'stuecke', teile: [0, 1].map((v) => neuesStueck(900 + v, 'kartoffel', v)) }); x.wirf(); assert.equal(x.sagt('zuwurf')[0].teile.length, 2); assert.equal(x.g.teile.length, 5); });
test('Halbes, Schmutziges und Teller treffen ihn wie immer, und ist das Brett voll, passt nichts mehr hinein', () => {
  const [halb] = zerteilen(neuesStueck(900, 'kartoffel', 0), [1, 0, 0], 0), dreck = { ...neuesStueck(901, 'kartoffel', 0), d: 1 }; for (const hand of [{ art: 'stuecke', teile: [halb] }, { art: 'stuecke', teile: [dreck] }, { art: 'teller', teile: [], sauce: [], gruen: [] }]) { const x = kueche([0, -2], hand); assert.equal(heppAn(x.z, x.w), null); x.wirf(); assert.equal(x.sagt('zuwurf').length, 0); assert.equal(x.sagt('streich')[0]?.art, 'klatsch'); assert.equal(x.g.teile.length, 3); }
  const v = kueche([0, -2], null, MAX_TEILE); assert.equal(schneidet(v.z, v.s, v.w.hand), false); v.wirf(); assert.equal(v.g.teile.length, MAX_TEILE); assert.equal(v.sagt('zuwurf').length, 0);
});
test('Wer nicht schneidet, dem wirft man es an den Kopf oder in die Hand wie bisher', () => { const x = kueche(); x.s.mini = null; x.g.wer = null; x.s.hand = null; assert.equal(heppAn(x.z, x.w), null); x.wirf(); assert.equal(x.sagt('zuwurf').length, 0); assert.equal(x.sagt('gefangen').length, 1); });
const meldung = (l, mehr = {}) => ({ t: 'stand', z: 'brett1', schnitt: true, teile: l.map((t) => ({ i: t.i, von: t.von ?? t.i, s: t.s, p: [0, 0.3, 0], q: t.q })), ...mehr });
test('Weiss sein Browser noch nichts davon, geht die Kartoffel nicht verloren', () => {
  const x = kueche(), vorher = x.g.teile.map((t) => ({ ...t })); x.wirf(); const [a, b] = zerteilen(vorher[0], [1, 0, 0], vorher[0].p[0]); a.von = b.von = vorher[0].i; b.i = 1000001; x.k.befehl('p0', meldung([a, b, vorher[1], vorher[2]])); assert.equal(x.g.teile.length, 5); assert.ok(x.g.teile.some((t) => t.i === x.nr), 'verschwunden');
  assert.equal(x.sagt('hopp').length, 0); const alle = x.g.teile.map((t) => ({ ...t })); x.k.befehl('p0', meldung(alle)); assert.equal(x.g.teile.length, 5); x.k.befehl('p0', { t: 'weg', i: x.nr, x: 0.9, zz: 0.9 }); assert.equal(x.g.teile.length, 4); x.k.befehl('p0', meldung(x.g.teile)); assert.equal(x.g.teile.length, 4, 'ein Stück, das weg ist, kommt nicht zurück');
});
test('In der Luft geteilt: Beide lesen es, einmal je Wurf, und danach fliegt nichts mehr ins Gesicht', () => {
  const x = kueche(); x.wirf(); const t = x.g.teile.find((q) => q.i === x.nr), rest = x.g.teile.filter((q) => q !== t), [a, b] = zerteilen(t, [1, 0, 0], t.p[0]); a.von = b.von = t.i; b.i = 1000001; x.k.befehl('p0', meldung([a, b, ...rest], { luft: 1 })); const l = x.sagt('hopp'); assert.equal(l.length, 1); assert.deepEqual([l[0].wer, l[0].von], ['p0', 'p1']);
  const [c, d] = zerteilen(a, [0, 0, 1], t.p[2]) || []; if (c) { c.von = d.von = a.i; d.i = 1000002; x.k.befehl('p0', meldung([c, d, b, ...rest].map((q) => ({ ...q, von: q.von ?? q.i })), { luft: 1 })); } assert.equal(x.sagt('hopp').length, 1); assert.equal(x.sagt('streich').length, 0);
});
test('Verpasst: Es klatscht genau einmal, und die Kartoffel bleibt auf dem Brett', () => { const x = kueche(); x.k.befehl('p0', { t: 'verpasst', i: 1 }); x.wirf(); for (let i = 0; i < 3; i++) x.k.befehl('p0', { t: 'verpasst', i: x.nr }); x.k.befehl('p1', { t: 'verpasst', i: x.nr }); const l = x.sagt('streich'); assert.equal(l.length, 1); assert.deepEqual([l[0].art, l[0].wer, l[0].wen], ['klatsch', 'p1', 'p0']); assert.equal(x.s.fleck?.art, 'kartoffel'); assert.equal(x.g.teile.length, 4); });
test('Geht er mitten im Flug weg, bleibt alles liegen', () => { const x = kueche(); x.wirf(); x.k.befehl('p0', { t: 'mini', an: false }); assert.equal(x.g.wer, null); assert.ok(x.g.setzen, 'niemand lässt es fertig fallen'); assert.equal(x.g.teile.length, 4); assert.ok(x.g.teile.every((t) => t.p[1] - tiefe(t) < 0.031), 'hängt in der Luft'); assert.equal(x.k.hepp.size, 0); x.k.befehl('p0', { t: 'verpasst', i: x.nr }); assert.equal(x.sagt('streich').length, 0); });
test('Unsinn vom Netz richtet nichts an', () => { const x = kueche(); x.wirf(); for (const m of [{ t: 'verpasst' }, { t: 'verpasst', i: 'x' }, { t: 'verpasst', i: null }, { t: 'stand', z: 'brett1', schnitt: true, teile: [null, 3, { i: x.nr }, { von: x.nr }] }, { t: 'stand', z: 'brett1', schnitt: true, luft: 3, teile: [{}, null] }]) assert.doesNotThrow(() => x.k.befehl('p0', m)); assert.equal(x.g.teile.length, 4); });

// ---------- Der Flug übers Brett ----------
const wuerfle = (samen) => { let s = samen; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }, RAHMEN = [[-0.455, 0.455], [-0.38, 0.275]], BILD = [1152, 648]; performance.now = () => 0;
const AUGE = [0, 1.02, 0.78], HIN = [0, 0.2, 0], minus = (a, b) => a.map((x, i) => x - b[i]), kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, mal = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const V = eins(minus(HIN, AUGE)), R = eins(kreuz(V, [0, 1, 0])), O = kreuz(R, V), F = 648 / 2 / Math.tan((34 * Math.PI) / 360), strahlVon = (x, y) => [AUGE, eins([0, 1, 2].map((i) => V[i] * F + R[i] * (x - BILD[0] / 2) - O[i] * (y - BILD[1] / 2)))], aufsBild = (p) => { const d = minus(p, AUGE), t = mal(d, V); return [BILD[0] / 2 + (mal(d, R) / t) * F, BILD[1] / 2 - (mal(d, O) / t) * F]; };
/** Ein Brett mit ein paar Stücken, und aus der Richtung r kommen n ganze Kartoffeln geflogen */
function flug(samen, r, n = 1, kopf = false) {
  wuerfle(samen * 7919 + 13); let l = [{ ...neuesStueck(1, 'kartoffel', 0), p: [0.05, 0.06, 0] }]; l = l.flatMap((t) => zerteilen(t, [1, 0, 0], 0.05) || [t]); l.forEach((t, i) => { t.i = i + 1; }); const P = new Physik('brett'), [X, Y] = RAHMEN, d = 0.4; P.zaun([[X[0] - d, X[0], -1, 1], [X[1], X[1] + d, -1, 1], [-1, 1, Y[0] - d, Y[0]], [-1, 1, Y[1], Y[1] + d]], LUFT.zaun); for (const t of l) P.dazu(t); for (let i = 0; i < 50; i++) P.schritt(1 / 60);
  const B = { P, l, gesicht: [], weg: [], geteilt: 0, unten: 0, t: 0 }; let nr = 1e6; B.F = new Luft({ P, teile: l, rahmen: RAHMEN, L: LUFT, hoechstens: 3, strahlVon, neueNr: () => ++nr, geteilt: (st) => { B.geteilt++; B.hat ||= st.i === 50; }, prallt: () => {}, gleich: () => {}, davon: (st) => B.weg.push(st), gesicht: (st, m) => B.gesicht.push({ st, m, t: B.t }), gelandet: () => { B.unten++; } });
  const neu = Array.from({ length: n }, (_, i) => neuesStueck(50 + i, 'kartoffel', i)); l.push(...neu); B.neu = neu; B.F.herein(neu, r, [0, 1], kopf); B.lauf = (s) => { for (let i = 0; i < s * 60; i++) { B.F.schritt(1 / 60); B.t += 1 / 60; } }; return B;
}
const drin = (t) => { const m = schwerpunkt(t); return m[0] > RAHMEN[0][0] - 0.02 && m[0] < RAHMEN[0][1] + 0.02 && m[2] > RAHMEN[1][0] - 0.02 && m[2] < RAHMEN[1][1] + 0.02; }, WOHER = [[0, -1], [1, 0], [-1, 0], [0.7, -0.71], [-0.99, 0.1]];

test('Unbehelligt segelt sie einem ins Gesicht, langsam genug, dass man es kommen sieht, und bleibt danach auf dem Brett', () => {
  try { const zeiten = []; let beide = 0; for (let s = 1; s <= 30; s++) { const n = 1 + (s % 2), B = flug(s, WOHER[s % 5], n); B.lauf(9); assert.ok(B.gesicht.length >= 1 && B.gesicht.length <= n, `Samen ${s}: ${B.gesicht.length} von ${n} im Gesicht`); beide += B.gesicht.length === 2 ? 1 : 0; zeiten.push(B.gesicht[0].t); assert.equal(B.weg.length, 0); assert.equal(B.l.length, 2 + n); assert.ok(B.l.every(drin), `Samen ${s}: liegt daneben`); assert.equal(B.unten, 1); assert.ok(!B.F.an && B.P.mass === 1 && !B.F.fremd.size); B.P.frei(); }
    if (process.env.SAMEN) console.log('beide im Gesicht:', beide, 'von 15, bis ins Gesicht:', Math.min(...zeiten).toFixed(2), Math.max(...zeiten).toFixed(2)); assert.ok(Math.min(...zeiten) > 1.1 && Math.max(...zeiten) < 2.4, `${Math.min(...zeiten)} bis ${Math.max(...zeiten)} s`); } finally { Math.random = echt; }
});
test('Von hinten oder über die Schulter fällt sie einfach aufs Brett', () => { try { for (let s = 1; s <= 12; s++) { const B = s % 3 ? flug(s, [0.1, 0.99], 1, true) : flug(s, [-0.7, 0.71]); B.lauf(8); assert.equal(B.gesicht.length, 0); assert.ok(B.l.every(drin)); assert.equal(B.unten, 1); B.P.frei(); } } finally { Math.random = echt; } });
test('Ein Strich hindurch, und es bleibt einem erspart: Die Hälften fallen aufs Brett', () => {
  try { let gut = 0, daneben = 0; for (let s = 1; s <= 30; s++) { const B = flug(s, WOHER[s % 5]); B.lauf(0.7); const m = aufsBild(schwerpunkt(B.neu[0])), w = s, dx = Math.cos(w) * 200, dy = Math.sin(w) * 200; B.F.zeiger('runter', m[0] - dx, m[1] - dy); for (let i = 1; i <= 6; i++) { B.F.zeiger('bewegt', m[0] - dx + (2 * dx * i) / 6, m[1] - dy + (2 * dy * i) / 6); B.lauf(1 / 60); } B.F.zeiger('hoch', m[0] + dx, m[1] + dy); B.lauf(8); if (B.hat) { gut++; assert.equal(B.gesicht.length, 0, `Samen ${s}: geteilt und trotzdem im Gesicht`); daneben += B.weg.length; } assert.ok(B.l.every(drin)); B.P.frei(); }
    if (process.env.SAMEN) console.log('geteilt:', gut, 'davon:', daneben); assert.ok(gut >= 26, `nur ${gut} von 30 getroffen`); assert.ok(daneben <= 6, `${daneben} Hälften davongeflogen`); } finally { Math.random = echt; }
});
test.after(() => { Math.random = echt; });
