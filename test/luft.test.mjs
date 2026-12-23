// Hochwerfen und in der Luft schneiden (Version 25): die Rechnung im Browser (src/spiel/luft.js) mit echter Physik, und was die Küche daraus macht (src/gemeinsam/luft.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ladeRapier } from './hilfe/rapier.mjs';
import { neuesStueck, zerteilen, koerper, drehe, tiefe } from '../src/gemeinsam/form.js';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { datenVon, regeln } from '../src/gemeinsam/orte/index.js';
import { PROBEN } from '../src/gemeinsam/proben/index.js';
import { STATIONEN } from '../src/gemeinsam/grundriss.js';
import { MAX_TEILE } from '../src/gemeinsam/aktionen.js';
import { LUFT } from '../src/gemeinsam/daten.js';

const { Physik, WELT } = await ladeRapier(), { Luft, schwerpunkt } = await import('../src/spiel/luft.js');
/** Die Physik würfelt. Hier mit festem Samen, sonst fiele eine Prüfung ab und zu knapp durch. Andere Würfe ansehen: SAMEN=7 node --test test/luft.test.mjs */
const echt = Math.random, wuerfle = (samen) => { let s = samen; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }; performance.now = () => 0;
const RAHMEN = [[-0.455, 0.455], [-0.38, 0.275]], BILD = [1152, 648];
/** Die Kamera wie über dem Brett: schräg von vorne */
const AUGE = [0, 1.02, 0.78], HIN = [0, 0.2, 0], minus = (a, b) => a.map((x, i) => x - b[i]), kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, mal = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const V = eins(minus(HIN, AUGE)), R = eins(kreuz(V, [0, 1, 0])), O = kreuz(R, V), F = 648 / 2 / Math.tan((34 * Math.PI) / 360);
const strahlVon = (x, y) => [AUGE, eins([0, 1, 2].map((i) => V[i] * F + R[i] * (x - BILD[0] / 2) - O[i] * (y - BILD[1] / 2)))], aufsBild = (p) => { const d = minus(p, AUGE), t = mal(d, V); return [BILD[0] / 2 + (mal(d, R) / t) * F, BILD[1] / 2 - (mal(d, O) / t) * F]; };

/** Ein Brett mit so vielen Stücken aus zwei Kartoffeln, alles liegt schon */
function brett(schnitte = 0, o = {}) {
  let l = [0, 1].map((v) => ({ ...neuesStueck(v + 1, o.zutat || 'kartoffel', v), p: [v * 0.24 - 0.12, 0.06, 0.02] })); for (let i = 0; i < schnitte; i++) l = l.flatMap((t) => zerteilen(t, [Math.cos(i * 1.57 + 0.1), 0, Math.sin(i * 1.57 + 0.1)], t.p[0] * Math.cos(i * 1.57 + 0.1) + t.p[2] * Math.sin(i * 1.57 + 0.1)) || [t]); l.forEach((t, i) => { t.i = i + 1; t.p[1] = tiefe(t) + 0.004; });
  const P = new Physik('brett'), [X, Y] = RAHMEN, d = 0.4; P.zaun([[X[0] - d, X[0], -1, 1], [X[1], X[1] + d, -1, 1], [-1, 1, Y[0] - d, Y[0]], [-1, 1, Y[1], Y[1] + d]], LUFT.zaun); for (const t of l) P.dazu(t); for (let i = 0; i < 50; i++) P.schritt(1 / 60);
  const B = { P, l, weg: [], geteilt: 0, unten: 0, gleich: 0, reihe: [] }; let nr = 1e6; B.F = new Luft({ P, teile: l, rahmen: RAHMEN, L: LUFT, hoechstens: o.weg ?? 3, strahlVon, neueNr: () => ++nr, geteilt: () => { B.geteilt++; B.reihe.push('geteilt'); }, prallt: (st, voll) => { B.prallt = (B.prallt || 0) + 1; B.voll ||= voll; }, gleich: () => { B.gleich++; B.reihe.push('gleich'); }, davon: (st, p, v) => { B.weg.push({ st, p, v }); B.reihe.push('davon'); }, gelandet: () => { B.unten++; } });
  B.lauf = (s) => { for (let i = 0; i < s * 60; i++) B.F.schritt(1 / 60); }; return B;
}
/** Ein Zug mitten durch alles, was in der Luft ist, in sieben Bildern */
function zug(B, w, lang = 260) { if (!B.F.an) return false; const c = B.l.map(schwerpunkt), m = aufsBild([0, 1, 2].map((i) => c.reduce((s, p) => s + p[i], 0) / c.length)), dx = Math.cos(w) * lang, dy = Math.sin(w) * lang; B.F.zeiger('runter', m[0] - dx, m[1] - dy); for (let i = 1; i <= 7; i++) { B.F.zeiger('bewegt', m[0] - dx + (2 * dx * i) / 7, m[1] - dy + (2 * dy * i) / 7); B.F.schritt(1 / 60); } B.F.zeiger('hoch', m[0] + dx, m[1] + dy); return true; }
const menge = (l) => l.reduce((s, t) => s + koerper(t).anteil, 0), drin = (t) => { const m = schwerpunkt(t); return m[0] > RAHMEN[0][0] - 0.01 && m[0] < RAHMEN[0][1] + 0.01 && m[2] > RAHMEN[1][0] - 0.01 && m[2] < RAHMEN[1][1] + 0.01; };
const wurf = (samen, schnitte, zuege, k = 0.8, o) => { wuerfle(samen * 7919 + 13); const B = brett(schnitte, o); B.vor = menge(B.l); B.n = B.F.hoch(k); B.lauf(0.12); for (let i = 0; i < zuege; i++) { zug(B, samen + i * 1.1); B.lauf(0.12); } B.lauf(8); return B; };

test('Wer nur hochwirft, verliert nie etwas, auch nicht in der Kurve des Speisewagens', () => {
  try { for (const schub of [0, 1.6]) { WELT.schub = schub; for (let s = 1; s <= 24; s++) { const B = wurf(s, s % 4, 0, [0, 0.5, 1][s % 3]); assert.ok(B.n >= 2, 'nichts springt'); assert.equal(B.weg.length, 0); assert.equal(B.unten, 1, 'landet nicht genau einmal'); assert.ok(!B.F.an && B.P.mass === 1); assert.ok(B.l.every(drin), `Samen ${s}: ein Stück liegt ausserhalb des Bilds`); assert.ok(Math.abs(menge(B.l) - B.vor) < 1e-6); B.P.frei(); } } } finally { WELT.schub = 0; }
});
test('In der Luft teilt jeder Zug, was er kreuzt, und kein Krümel verschwindet', () => {
  let mehr = 0; for (let s = 1; s <= 16; s++) { const B = wurf(s, s % 3, 3), da = B.l.length + B.weg.length; if (B.geteilt >= 3) mehr++; assert.equal(da, 2 * (s % 3 === 0 ? 1 : s % 3 === 1 ? 2 : 4) + B.geteilt); assert.ok(Math.abs(menge(B.l) + menge(B.weg.map((q) => q.st)) - B.vor) < 0.01, 'die Menge stimmt nicht mehr'); assert.ok(new Set(B.l.map((t) => t.i)).size === B.l.length); assert.ok(B.l.every(drin)); B.P.frei(); } assert.ok(mehr >= 13, `nur ${mehr} von 16 Würfen mit drei Zügen teilen mindestens dreimal`);
});
test('Je mehr Züge, desto eher segelt etwas davon, aber nie mehr als ein paar Stücke', () => {
  const quote = (zuege) => { let n = 0; for (let s = 1; s <= 40; s++) { const B = wurf(s, 1 + (s % 2), zuege); assert.ok(B.weg.length <= 3, `${B.weg.length} auf einmal`); if (B.weg.length) n++; for (const q of B.weg) assert.ok(q.p[1] >= LUFT.zaun - 0.01 && q.v.every(Number.isFinite)); B.P.frei(); } return n / 40; }, [zwei, vier, sechs] = [2, 4, 6].map(quote);
  if (process.env.SAMEN) console.log('verloren bei 2, 4, 6 Zügen:', zwei, vier, sechs); assert.ok(zwei <= 0.4, `zwei Züge: ${zwei}`); assert.ok(vier >= 0.2 && vier <= 0.75, `vier Züge: ${vier}`); assert.ok(sechs >= vier - 0.05, `sechs Züge: ${sechs}`);
});
test('Ein Klick ohne Ziehen schneidet auch', () => { let n = 0; for (let s = 1; s <= 12; s++) { wuerfle(s * 31 + 7); const B = brett(1); B.F.hoch(0.8); B.lauf(0.2); const m = aufsBild(schwerpunkt(B.l[s % B.l.length])); B.F.hieb(m[0], m[1], [Math.cos(s), Math.sin(s)], LUFT.breit[0]); B.lauf(0.1); if (B.geteilt) n++; B.P.frei(); } assert.ok(n >= 10, `nur ${n} von 12`); });
test('Neue Hälften werden gemeldet, bevor etwas davonfliegt', () => { let n = 0; for (let s = 1; s <= 30; s++) { const B = wurf(s, 2, 6); const i = B.reihe.indexOf('davon'); if (i > 0) { n++; assert.equal(B.reihe[i - 1], 'gleich'); } B.P.frei(); } assert.ok(n > 3); });
test('Die Zeit wird zäh, mit jedem Treffer etwas weniger, und wer nicht zieht, wartet kaum', () => {
  wuerfle(5); const A = brett(1); A.F.hoch(1); A.lauf(0.3); assert.ok(A.P.mass < 0.45, 'keine Zeitlupe'); let ohne = 0.3; while (A.F.an && ohne < 9) { A.lauf(0.05); ohne += 0.05; } assert.ok(ohne < 1.9, `ohne Zug ${ohne.toFixed(2)} s in der Luft`); A.P.frei();
  const B = brett(1); B.F.hoch(1); B.lauf(0.12); const l0 = B.F.an.lupe; zug(B, 0.3); B.lauf(0.1); if (B.F.an) assert.ok(B.F.an.lupe > l0 && B.F.an.lupe <= LUFT.lupeMax); let t = 0; while (B.F.an && t < 12) { zug(B, t * 3); B.lauf(0.05); t += 0.17; } assert.ok(t < LUFT.hoechstens + 2.5, `nach ${t.toFixed(1)} s immer noch oben`); B.P.frei();
});
test('Ist das Brett voll oder ein Stück zu klein, prallt die Klinge nur ab', () => { wuerfle(11); const B = brett(3); while (B.l.length < MAX_TEILE) { const st = B.l.reduce((a, b) => (koerper(b).anteil > koerper(a).anteil ? b : a)), z = zerteilen(st, [0.8, 0, 0.6], 0.8 * schwerpunkt(st)[0] + 0.6 * schwerpunkt(st)[2]); if (!z) break; z[1].i = 900 + B.l.length; B.P.weg(st.i); B.l.splice(B.l.indexOf(st), 1, ...z); for (const t of z) B.P.dazu(t); } assert.equal(B.l.length, MAX_TEILE); B.lauf(1); B.F.hoch(0.8); B.lauf(0.12); for (let i = 0; i < 3; i++) zug(B, i * 1.2); assert.equal(B.geteilt, 0); assert.ok(B.prallt > 0 && B.voll); assert.ok(B.l.length + B.weg.length === MAX_TEILE); B.P.frei(); });
test('Mitten im Flug aufgehört: Zeit und Zaun sind wieder, wie sie waren', () => { wuerfle(3); const B = brett(1); B.F.hoch(1); B.lauf(0.12); zug(B, 0.4); B.F.schluss(); assert.equal(B.P.mass, 1); assert.equal(B.F.an, null); assert.ok(B.P.oberzaun.every((c) => c.isEnabled())); B.lauf(2); assert.ok(B.l.every(drin)); B.P.frei(); });

// ---------- Was die Küche daraus macht ----------
function kueche(leute = 1, stufe = 1) { const post = [], k = new Kueche({ r: () => 0.5, senden: (an, m) => post.push(m) }); for (let i = 0; i < leute; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.einstellen({ stufe }); k.los(); k.plan.gast = 1e9; k.plan.car = []; return { k, post, z: k.z }; }
function amBrett(x, n = 3) { const { k, z } = x, st = STATIONEN.brett1, s = z.sp.p0; Object.assign(s, { raum: st.raum, x: st.x, z: st.z + 0.8, hand: null }); k.hinein('brett1', Array.from({ length: n }, (_, i) => ({ ...neuesStueck(k.nr++, 'kartoffel', i % 2), p: [i * 0.1, 0.02, 0] })), 'p0'); s.mini = 'brett1'; z.gef.brett1.wer = 'p0'; return { s, st, g: z.gef.brett1 }; }
const gesagt = (x, e) => x.post.filter((m) => m.t === 'e' && m.e === e);
const lauf = (k, s) => { for (let i = 0; i < s * 60; i++) k.schritt(1 / 60); };

test('Es gilt überall ausser in der Versuchsküche', () => { assert.equal(regeln('ausfahrt').luft, true); assert.equal(regeln('cuisine').luft, true); for (const o of PROBEN) assert.equal(regeln(o.id).luft, false); assert.deepEqual(datenVon('ochsen').LUFT, LUFT); });
test('Hochwerfen hören die andern, aber nur, wer am Brett steht, wirft', () => { const x = kueche(2); x.k.befehl('p0', { t: 'hoch', k: 1 }); assert.equal(gesagt(x, 'hoch').length, 0); amBrett(x); x.k.befehl('p0', { t: 'hoch', k: 7, absicht: 1 }); x.k.befehl('p0', { t: 'hoch', k: 1 }); assert.equal(gesagt(x, 'hoch').length, 1); assert.equal(gesagt(x, 'hoch')[0].k, 1); assert.equal(x.k.zahlen.hochGewollt, 1); });
test('Was davonsegelt, trifft den Kollegen, der in dieser Richtung steht, und gibt einen Fleck', () => {
  const x = kueche(2), { s, st, g } = amBrett(x), o = x.z.sp.p1; Object.assign(o, { raum: 'k', x: st.x + 2, z: st.z + 0.2, hand: { art: 'loescher' } }); const nr = g.teile[0].i, sterne = x.z.sterne; x.k.befehl('p0', { t: 'weg', i: nr, p: [0.4, 0.4, 0], v: [0.8, 0.5, 0.1] }); const [w] = gesagt(x, 'wurf'); assert.equal(w.f.wen, 'p1'); assert.equal(w.wer, s.id); assert.equal(g.teile.length, 2);
  lauf(x.k, 2); const [q] = gesagt(x, 'streich'); assert.equal(q?.art, 'klatsch'); assert.equal(q.wen, 'p1'); assert.equal(o.fleck?.art, 'kartoffel'); assert.equal(x.z.sterne, sterne); assert.equal(Object.values(x.z.boden).length, 1);
});
test('Mit freien Händen fängt er es', () => { const x = kueche(2), { st, g } = amBrett(x), o = x.z.sp.p1; Object.assign(o, { raum: 'k', x: st.x + 2, z: st.z + 0.2, hand: null }); x.k.befehl('p0', { t: 'weg', i: g.teile[0].i, p: [0.4, 0.4, 0], v: [0.8, 0.5, 0.1] }); lauf(x.k, 2); assert.equal(o.hand?.art, 'stuecke'); const [q] = o.hand.teile; assert.ok(Math.hypot(q.p[0], q.p[2]) < 0.08 && q.p[1] < 0.12, `es hängt neben der Hand: ${q.p}`); });
test('Fliegt es zu einem hin, hat man es selber im Gesicht', () => { const x = kueche(1), { s, g } = amBrett(x); x.k.befehl('p0', { t: 'weg', i: g.teile[0].i, p: [0, 0.4, 0.28], v: [0.05, 0.5, 0.7] }); assert.equal(gesagt(x, 'wurf')[0].f.wen, 'p0'); lauf(x.k, 2); const [q] = gesagt(x, 'streich'); assert.equal(q?.wen, 'p0'); assert.equal(q.wer ?? null, null); assert.equal(s.mini, 'brett1', 'er schneidet weiter'); });
test('Auch wer etwas schräg zum Brett steht, bekommt ab, was im Bild auf ihn zufliegt', () => { const x = kueche(1), { s, st, g } = amBrett(x); s.x = st.x - 0.72; s.z = st.z + 0.78; x.k.befehl('p0', { t: 'weg', i: g.teile[0].i, p: [0, 0.4, 0.28], v: [0.2, 0.5, 0.7] }); assert.equal(gesagt(x, 'wurf')[0].f.wen, 'p0'); lauf(x.k, 2); assert.equal(gesagt(x, 'streich')[0]?.wen, 'p0'); });
test('Mehrere Stücke liegen am Boden beieinander, und mehr als vier auf einmal fliegen nicht', () => {
  const x = kueche(1), { g } = amBrett(x, 7); x.k.r = () => 0.95; for (const t of [...g.teile]) x.k.befehl('p0', { t: 'weg', i: t.i, p: [-0.45, 0.4, 0.1], v: [-0.7, 0.5, 0.1], x: -0.8, zz: 0.1 }); assert.equal(gesagt(x, 'wurf').length, 4); assert.equal(g.teile.length, 0); lauf(x.k, 3); const l = Object.values(x.z.boden), n = l.reduce((s, b) => s + b.ding.teile.length, 0); assert.equal(n, 7); assert.ok(l.length <= 5, `${l.length} Haufen`); assert.ok(l.some((b) => b.ding.teile.length >= 2)); for (const b of l) for (const t of b.ding.teile) assert.equal(t.d, 1);
});
test('Gäste trifft es nie, und sie sehen es nicht', () => { const x = kueche(1), { st, g } = amBrett(x); x.k.r = () => 0.95; const w = x.z.sterne; for (let i = 0; i < 3; i++) { x.k.befehl('p0', { t: 'weg', i: g.teile[0].i, p: [0, 0.4, -0.38], v: [0.3 * (i - 1), 1, -2] }); lauf(x.k, 1.5); } assert.ok(gesagt(x, 'wurf').every((m) => m.f.panne)); assert.equal(gesagt(x, 'gasttreffer').length, 0); assert.equal(x.z.sterne, w); assert.ok(st); });
test('Der Server nimmt neue Hälften in der Luft an, samt Höhe, und sagt es den andern', () => {
  const x = kueche(2), { g } = amBrett(x, 1), t = g.teile[0], [a, b] = zerteilen(t, [1, 0, 0], t.p[0]); b.i = 1500000; x.k.befehl('p0', { t: 'stand', z: 'brett1', schnitt: true, luft: 1, teile: [a, b].map((q) => ({ i: q.i, von: t.i, s: q.s, p: [0.1, 1.1, 0], q: [0, 0, 0, 1] })) }); assert.equal(g.teile.length, 2); assert.ok(g.teile.every((q) => q.p[1] === 1.1)); const [h] = gesagt(x, 'hackt'); assert.equal(h.n, 1); assert.equal(h.z, 'brett1');
  x.k.befehl('p0', { t: 'hoch', k: 1 }); x.k.miniZu(x.z.sp.p0); assert.equal(g.setzen, 'p1', 'wer weggerissen wird, dessen Stücke lässt der Browser eines Kollegen fallen'); const lagen = (y) => g.teile.map((q) => ({ i: q.i, von: q.i, s: q.s, p: [0.1, y, 0], q: [0, 0, 0, 1] })); x.k.befehl('p0', { t: 'stand', z: 'brett1', schnitt: true, teile: lagen(0.9).slice(1) }); assert.equal(g.teile.length, 2, 'eine Meldung von eben gilt nicht mehr'); assert.equal(g.setzen, 'p1');
  x.k.befehl('p1', { t: 'stand', z: 'brett1', teile: lagen(0.02) }); assert.ok(g.teile.every((q) => q.p[1] === 0.02)); assert.equal(g.setzen, null);
});
test('Wer allein weggerissen wird, lässt sie selber fallen, und wer ruhig geschnitten hat, bei dem rührt niemand mehr etwas an', () => { const x = kueche(1), { s, g } = amBrett(x); g.setzen = null; g.teile[0].p[1] = 0.3; x.k.miniZu(s); assert.equal(g.setzen, null, 'nichts geworfen'); s.mini = 'brett1'; g.wer = 'p0'; x.k.befehl('p0', { t: 'hoch', k: 0.2 }); g.teile[0].p[1] = 0.13; x.k.miniZu(s); assert.equal(g.setzen, 'p0'); });
test('Nach dem Wurf steckt nichts im Brett', () => {
  const steckt = (st) => { const m = schwerpunkt(st); if (Math.abs(m[0]) > 0.36 || Math.abs(m[2]) > 0.21) return 0; let u = 9; for (const f of koerper(st).flaechen) for (const p of f.p) u = Math.min(u, drehe(st.q, p)[1] + st.p[1]); return -u; }; let schlimmst = 0;
  for (const zutat of ['tomate', 'zwiebel', 'karotte']) for (let s = 1; s <= 9; s++) { wuerfle(s * 97 + 5); const B = brett(3, { zutat }); for (let w = 0; w < 3; w++) { B.F.hoch(Math.random()); for (let i = 0; B.F.an && i < 500; i++) B.F.schritt(1 / 60); B.lauf(0.5); schlimmst = Math.max(schlimmst, ...B.l.map(steckt)); } B.P.frei(); }
  Math.random = echt; assert.ok(schlimmst < 0.016, `${(schlimmst * 100).toFixed(1)} cm tief`);
});
test('Unsinn vom Netz richtet nichts an', () => { const x = kueche(1), { g } = amBrett(x); for (const m of [{ t: 'hoch' }, { t: 'hoch', k: 'x' }, { t: 'weg', i: g.teile[0].i, p: [NaN, 1, null], v: ['a', 1, 2] }, { t: 'weg', i: g.teile[1].i, p: [1], v: 3 }, { t: 'stand', z: 'brett1', schnitt: true, luft: 'viel', teile: [] }]) assert.doesNotThrow(() => x.k.befehl('p0', m)); lauf(x.k, 2); for (const b of Object.values(x.z.boden)) assert.ok(Number.isFinite(b.x) && Number.isFinite(b.z)); });
test.after(() => { Math.random = echt; });
