// Flambierbrenner und Pfeffermühle am selben Teller (src/gemeinsam/brenner.js und muehle.js): Einer hält die Flamme, einer dreht
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { BRENNER as B, LUXUS } from '../src/gemeinsam/daten.js';
import { STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { griff } from '../src/gemeinsam/feilschen.js';
import { luxusMal, zusatz } from '../src/gemeinsam/luxus.js';
import { flammMal } from '../src/gemeinsam/brenner.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30, P = LUXUS.muehle;
function beide(ort = 'ausfahrt') {
  const aus = [], k = new Kueche({ r: zufall(7), senden: (an, m) => aus.push(m) }); for (let i = 0; i < 2; i++) k.beitreten('p' + i, 'Koch' + i, i); k.z.besitz = ['brenner', 'muehle']; k.z.dabei = ['brenner', 'muehle']; k.einstellen({ ort, abend: 2, stufe: 0 }); k.los([]); const z = k.z, x = { k, z, s: z.sp.p0, o: z.sp.p1, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) }; let g;
  for (let i = 0; i < 90 * 30 && !g; i++) { k.schritt(DT); const b = Object.values(z.gaeste).find((q) => q.zustand === 'bestellen' && q.tisch); if (b) { hin(x, b.tisch); k.befehl('p0', { t: 'tun', z: b.tisch, a: 'bestellung' }); } g = Object.values(z.gaeste).find((q) => q.zustand === 'wartet' && !q.feil); } assert.ok(g, 'niemand wartet');
  k.plan.gast = 1e9; Object.assign(g, { figur: 'x', durst: false }); delete g.wunsch; g.geduld = g.geduldMax = 1e4; x.s.hand = teller(g.gericht); k.servieren(g, x.s); k.fragen = {}; g.feil.frage = false; g.feil.nerven = 99; const id = g.schiene && !g.sitzt ? g.platz : g.tisch;
  z.geraete.brenner = z.geraete.muehle = false; x.s.hand = { art: 'brenner' }; x.o.hand = { art: 'muehle' }; hin(x, id, x.s, 0); hin(x, id, x.o, 2.4); k.lunte = 99; k.hustet = 99; k.nasen[g.id] = { n: 0, genug: 99, alarm: 0, ruhe: 0, stein: false, trug: 0 }; return { ...x, g, id };
}
function hin(x, id, s = x.s, ab = 0) { const q = STATIONEN[id]; for (let w = ab; w < ab + 6.3; w += 0.2) for (const d of [0.6, 0.8, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return Object.assign(s, { raum: q.raum, ...p, w: Math.atan2(q.x - p.x, q.z - p.z) }); } assert.fail('kein Platz vor ' + id); }
/** sek lang: Der eine hält die Flamme (feuer), der andere dreht (dreht) */
function halten(x, sek, { feuer = true, dreht = true } = {}, bis = () => false) { for (let i = 0; i < sek * 30 && !bis(); i++) { if (feuer && i % 5 === 0) x.k.befehl('p0', { t: 'tun', z: x.id, a: 'flammen' }); if (dreht && i % 13 === 0) x.k.befehl('p1', { t: 'tun', z: x.id, a: 'mahlen' }); x.k.schritt(DT); } }

test('Beide am selben Teller: Beides zählt, und seine Hand bleibt stehen, bis beide aufhören', () => {
  for (const ort of ['ausfahrt', 'ochsen']) {
    const x = beide(ort), f = x.g.feil; for (let i = 0; i < 30 * f.dauer * 0.5; i++) x.k.schritt(DT); const vorher = griff(f, x.z.t); assert.ok(vorher > 0.2 && vorher < 0.8, ort + ' ' + vorher); halten(x, 3); const t = x.g.teller; assert.ok(t.pfeffer >= 6 && t.flamme > 2.5, JSON.stringify([t.pfeffer, t.flamme])); assert.ok(Math.abs(griff(f, x.z.t) - vorher) < 0.08, 'die Hand steht still');
    assert.ok(Math.abs(luxusMal(x.z, t) - flammMal(x.z, t) * Math.min(P.hoechstens, P.mal ** t.pfeffer)) < 1e-6); assert.equal(zusatz(x.z, t), 'mit Pfeffer, flambiert'); halten(x, 0.6, { feuer: false, dreht: false }); assert.ok(x.g.feil && !x.z.flamme && f.gebannt === undefined); assert.ok(Math.abs(griff(f, x.z.t) - vorher) < 0.12, 'einen Augenblick schaut er noch: ' + griff(f, x.z.t));
    for (let i = 0; i < 30 * (P.schaut + B.nach + f.dauer) && x.g.feil; i++) x.k.schritt(DT); assert.ok(!x.g.feil && x.g.gezahlt > 0, ort + ': danach greift er zu');
  }
});
test('Er niest in die Flamme: Wer den Brenner hält, brennt, der Teller ist leer, und danach bleibt nichts hängen', () => {
  const x = beide(); x.k.nasen[x.g.id].genug = 5; halten(x, 8, {}, () => x.e('hatschi').length); assert.equal(x.e('hatschi').length, 1); const geld = x.z.geld; for (let i = 0; i < 30 * 20; i++) x.k.schritt(DT); assert.equal(x.e('brand')[0]?.wen, 'p0'); assert.ok(!(x.z.sp.p0.brennt > x.z.t) && !(x.z.sp.p1.brennt > x.z.t)); assert.ok(!x.z.flamme && !x.k.flamme && !x.g.teller?.teile?.length && x.z.geld >= geld && x.z.sterne === 10); assert.ok(x.z.sp.p0.liegt === 0 && x.z.sp.p1.liegt === 0);
});
