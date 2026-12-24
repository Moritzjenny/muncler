// Ich-Sicht: Die Taste gehört dem, was unter dem Fadenkreuz liegt (src/gemeinsam/blick.js, bestesZiel in aktionen.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { LEITER, FINALE, regeln } from '../src/gemeinsam/orte/index.js';
import { amOrt, PLAN, RAUM, STATIONEN, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, abstand, bestesZiel, steht, warumNicht, REICHWEITE, ANGESCHAUT } from '../src/gemeinsam/aktionen.js';
import { vorbei, stationKoerper, wagenKoerper, muehlenplatz, AUGE } from '../src/gemeinsam/blick.js';
import { muehleDa } from '../src/gemeinsam/muehle.js';
import { NEIN } from '../src/gemeinsam/daten.js';
import { neuesStueck } from '../src/gemeinsam/form.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30;
function kueche({ ort = 'ausfahrt', abend = 2, geraete = [], n = 1, samen = 7 } = {}) {
  const k = new Kueche({ r: zufall(samen), senden: () => {} }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.z.besitz = geraete.slice(); k.z.dabei = geraete.slice(); k.einstellen({ ort, abend, stufe: 0 }); k.los([]); amOrt(ort); return { k, z: k.z, s: k.z.sp.p0, o: k.z.sp.p1 };
}
const laufe = (x, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && x.z.phase === 'abend' && !bis(); i++) x.k.schritt(DT); };
/** Ein Gast wartet an der Klappe, und er feilscht, wenn man ihm etwas hinstellt */
function gast(x) { let g; laufe(x, 90, () => (g = Object.values(x.z.gaeste).find((q) => q.zustand === 'wartet' && !q.feil && q.platz))); assert.ok(g, 'niemand wartet'); x.k.plan.gast = 1e9; x.k.plan.car = []; Object.assign(g, { figur: 'x', durst: false, geduld: 1e4, geduldMax: 1e4 }); delete g.wunsch; return g; }
function feilscht(x, g) { x.s.hand = teller(g.gericht); x.k.servieren(g, x.s); x.k.fragen = {}; g.feil.frage = false; g.feil.nerven = 99; return g.feil; }
/** Genau dorthin schauen, wo q ist */
const schau = (s, q) => { const l = Math.hypot(q.x - s.x, q.z - s.z); return Object.assign(s, { w: Math.atan2(q.x - s.x, q.z - s.z), n: Math.atan2((q.y ?? (q.von + q.bis) / 2) - AUGE, l) }); };
const auf = (id) => ({ ...stationKoerper(id), y: STATIONEN[id].h });
/** Alle freien Stellen eines Raums */
function* stellen(raum, weite = 0.3) { const w = RAUM[raum]; for (let x = w.x0 + 0.3; x < w.x1 - 0.2; x += weite) for (let z = w.z0 + 0.3; z < w.z1 - 0.2; z += weite) { const p = freihalten(raum, { x, z }, 0.24); if (Math.hypot(p.x - x, p.z - z) < 0.04) yield { x, z }; } }

test('An allen Orten: Schaut man eine Station an, gehört ihr der Knopf, auch wenn eine andere näher ist. Und auch, wer nur geradeaus schaut, bekommt meistens, was er meint', () => {
  for (const { id: ort } of LEITER.filter((o) => o.id !== 'hochzeit')) {
    const x = kueche({ ort }), { z, s } = x; laufe(x, 25); let n = 0, falsch = 0, grob = 0; const wer = {};
    for (const raum of ['k', 's']) for (const p of stellen(raum, 0.35)) for (const hand of [null, { art: 'stuecke', teile: [neuesStueck(1, 'kartoffel', 0)] }, teller('portion')]) {
      Object.assign(s, { raum, ...p, hand, mini: null, liegt: 0, n: undefined });
      for (const id in STATIONEN) { if (STATIONEN[id].raum !== raum || !steht(z, id) || abstand(z, s, id) > REICHWEITE * 0.9 || Math.hypot(STATIONEN[id].x - p.x, STATIONEN[id].z - p.z) < 0.4 || !aktionen(z, s, id).length) continue; n++; schau(s, auf(id)); const da = bestesZiel(z, s, true)?.id; if (da !== id) { falsch++; wer[`${id}→${da}`] = (wer[`${id}→${da}`] || 0) + 1; } if (bestesZiel(z, { ...s, n: -0.15 }, true)?.id !== id) grob++; }
    }
    assert.ok(n > 80, `${ort}: nur ${n} Blicke`); assert.ok(falsch / n < 0.03, `${ort}: ${falsch} von ${n} daneben, ${JSON.stringify(wer)}`); assert.ok(grob / n < 0.05, `${ort}: geradeaus ${grob} von ${n} daneben`);
  }
});
test('Was am Boden liegt, nimmt der Pfanne die Taste nicht weg. Wer hinunterschaut, hebt es auf', () => {
  const x = kueche(), { z, s } = x, id = PLAN.PFANNEN[0], q = STATIONEN[id]; z.gef[id].teile = [neuesStueck(1, 'schnitzel', 0)]; s.hand = null; Object.assign(s, { raum: 'k', x: q.x, z: q.z + 0.85 }); z.boden = { 5: { id: '5', raum: 'k', x: q.x + 0.1, z: q.z + 0.75, w: 0, ding: { art: 'stuecke', teile: [neuesStueck(2, 'kartoffel', 0)] } } };
  for (const n of [-0.1, -0.3, -0.6]) assert.equal(bestesZiel(z, Object.assign(schau(s, auf(id)), { n }), true).id, id, 'Blick ' + n); schau(s, auf(id)); assert.equal(bestesZiel(z, s, true).id, id);
  s.w = Math.PI; assert.equal(bestesZiel(z, s).id, id, 'auch im Blick von oben'); s.w = 0; assert.equal(bestesZiel(z, s).id, 'b:5', 'ausser er dreht sich weg'); assert.equal(bestesZiel(z, schau(s, { ...z.boden[5], y: 0.05 }), true).id, 'b:5'); Object.assign(z.boden[5], { x: 0, z: 1.75 }); Object.assign(s, { x: 0, z: 2.35, w: Math.PI + 0.3, n: -0.15 }); assert.equal(bestesZiel(z, s, true)?.id, 'b:5', 'liegt sonst nichts in der Nähe, reicht es, ungefähr hinzuschauen');
});
test('Auf dem goldenen Wagen hat jedes Ding seinen eigenen Knopf, und der steht dort, wo es steht', () => {
  for (const ort of ['ausfahrt', 'chilbi', 'mensa', 'ochsen', 'huette']) {
    const geraete = ['kiste', 'brenner', 'muehle', 'haube'].filter((g) => regeln(ort).laden.includes(g)), x = kueche({ ort, geraete }), { z, s } = x; Object.assign(z.hummer, { kiste: 0, da: true, los: false, getragen: false }); z.haube &&= { wo: 'wagen' }; let n = 0; s.hand = null;
    const eng = geraete.includes('kiste') && geraete.includes('haube'), was = { kiste: 'hummer', brenner: 'brenner', muehle: 'muehle', haube: 'haube' };
    for (const p of stellen('k', 0.25)) for (const g of geraete) { if (g === 'muehle' && !muehleDa(z)) continue; const k = wagenKoerper(g, eng), d = Math.hypot(k.x - p.x, k.z - p.z); if (d > 1.2 || d < 0.45) continue; Object.assign(s, { raum: 'k', ...p }); const davor = geraete.some((a) => a !== g && ((q) => vorbei(schau(s, k), q).w < 0 && Math.hypot(q.x - p.x, q.z - p.z) < d - 0.1)(wagenKoerper(a, eng))); if (davor) continue;      // verdeckt
      const b = bestesZiel(z, schau(s, k), true); n++; assert.deepEqual([b?.id, b?.aktionen.map((a) => a.a)], ['luxus', [was[g]]], `${ort}, ${g} von ${p.x.toFixed(2)}/${p.z.toFixed(2)}`); assert.ok(Math.hypot(b.ort[0] - k.x, b.ort[2] - k.z) < 0.01); }
    assert.ok(n > 15, `${ort}: nur ${n} Blicke`);
  }
});
test('An der Chilbi hängen Löscher und Brenner nicht mehr am selben Fleck', () => { const x = kueche({ ort: 'chilbi', geraete: ['brenner'] }), a = stationKoerper('loescher'), b = wagenKoerper('brenner', false); assert.ok(x && Math.hypot(a.x - b.x, a.z - b.z) > 0.35); amOrt(FINALE); });
test('Lehnt die Pfeffermühle neben dem Tellerstapel, bekommt man sie, wenn man sie anschaut, und einen Teller, wenn man den Stapel anschaut', () => {
  for (const ort of ['ausfahrt', 'chilbi']) {
    const x = kueche({ ort, geraete: ['muehle'] }), { z, s } = x; z.geraete.muehle = 'teller'; s.hand = null; const m = muehlenplatz('teller'), k = { x: m.x, z: m.z, von: 0.3, bis: 1.4 }; let n = 0;
    for (const p of stellen('k', 0.2)) { const d = Math.hypot(k.x - p.x, k.z - p.z), t = STATIONEN.teller; if (d < 0.5 || d > 1.1 || Math.hypot(t.x - p.x, t.z - p.z) > 1.2 || Math.hypot(t.x - p.x, t.z - p.z) < 0.5) continue; Object.assign(s, { raum: 'k', ...p }); n++; assert.deepEqual(bestesZiel(z, schau(s, k), true)?.aktionen.map((a) => a.a), ['muehle'], ort); if (vorbei(schau(s, auf('teller')), { ...k, r: 0.12, von: 0, bis: 1.5 }).w > 0) assert.equal(bestesZiel(z, s, true)?.aktionen[0].a, 'nehmen', ort); }
    assert.ok(n > 5, ort + ': ' + n);
  }
});
test('Solange einer schwankt, gehört die Taste dem Preis: nicht dem Tellerstapel daneben und nicht dem Schnitz am Boden. Der Hummer, der Löscher und der Teller des Nächsten gehen trotzdem', () => {
  const x = kueche({ geraete: ['kiste'] }), g = gast(x), { z, s } = x, id = g.platz, q = STATIONEN[id]; feilscht(x, g); s.hand = null; Object.assign(s, { raum: 'k', x: q.x - 0.75, z: q.z }); const andere = PLAN.PASS.find((p) => p !== id && Math.abs(STATIONEN[p].z - q.z) < 0.9), p2 = STATIONEN[andere];
  z.boden = { 5: { id: '5', raum: 'k', x: q.x - 0.45, z: q.z + 0.3, w: 0, ding: { art: 'stuecke', teile: [neuesStueck(2, 'kartoffel', 0)] } } }; const erste = (b) => b?.aktionen[0].a;
  assert.equal(erste(bestesZiel(z, schau(s, { ...z.boden[5], y: 0.05 }), true)), 'klack', 'der Schnitz wartet'); z.gef[andere].teller = teller(g.gericht); assert.equal(bestesZiel(z, schau(s, auf(andere)), true).id, andere, 'wer daneben anrichten will, kann das'); { const w = s.w; s.w = Math.PI / 2 + Math.sign(w - Math.PI / 2) * 0.5; s.n = -0.2; assert.equal(erste(bestesZiel(z, s, true)), 'klack', 'dazwischen gehört sie dem Preis'); }
  Object.assign(z.gef[andere], { gast: 'q9' }); z.gaeste.q9 = { ...g, id: 'q9', name: 'Zwei', platz: andere, tisch: null, feil: null, zustand: 'wartet' }; z.gef[andere].teller.fertig = true; delete z.gaeste.q9.feil; const b = bestesZiel(z, schau(s, auf(andere)), true); assert.deepEqual([b.id, b.aktionen[0].a], [andere, 'reichen'], 'dem Nächsten darf man ihn hinüberreichen'); assert.equal(bestesZiel(z, schau(s, auf(id)), true).id, id);
  z.boden[5].ding = { art: 'loescher' }; assert.equal(bestesZiel(z, schau(s, { ...z.boden[5], y: 0.08 }), true).id, 'b:5', 'den Löscher holt man genau dafür'); assert.ok(p2);
});
test('Was man genau anschaut, darf etwas weiter weg sein. Alles andere nicht', () => {
  const x = kueche({ ort: 'huette' }), { z, s } = x, id = 'spuele', q = STATIONEN[id]; z.boden = {}; s.hand = { art: 'teller', teile: [], sauce: [], gruen: [], dreckig: true, anzahl: 1 }; Object.assign(s, { raum: 'k', x: q.x - 1.65, z: q.z + 0.15 }); const d = abstand(z, s, id); assert.ok(d > REICHWEITE && d < ANGESCHAUT, 'Abstand ' + d); assert.equal(bestesZiel(z, schau(s, auf(id)), true)?.id, id); s.w += 0.5; assert.notEqual(bestesZiel(z, s, true)?.id, id); x.k.befehl('p0', { t: 'tun', z: id, a: aktionen(z, s, id)[0].a }); assert.equal(s.hand, null, 'und der Server lässt es gelten');
});
test('E, und nichts geschieht: Ein kurzer Satz sagt, warum. Ein Kollege steht schon dran, die Hände sind voll, da ist nichts zum Flambieren', () => {
  const x = kueche({ n: 2, geraete: ['brenner'] }), { k, z, s, o } = x; z.boden = {}; k.plan.gast = 1e9; /** Vor die Station, irgendwo, wo Platz ist, und hinschauen */
  const vor = (id, wer = s, ab = 0) => { const q = STATIONEN[id]; for (let w = ab; w < ab + 6.3; w += 0.2) for (const d of [0.7, 0.85, 1]) { const p = { x: q.x + Math.sin(w) * d, z: q.z + Math.cos(w) * d }, f = freihalten(q.raum, { ...p }, 0.27); if (Math.hypot(f.x - p.x, f.z - p.z) < 0.03) return schau(Object.assign(wer, { raum: q.raum, ...p }), auf(id)); } assert.fail('kein Platz vor ' + id); };
  const brett = PLAN.BRETTER[0], kiste = Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'vorrat'), pfanne = PLAN.PFANNEN[0];
  z.gef[brett].teile = [neuesStueck(1, 'kartoffel', 0)]; vor(brett, o); k.befehl('p1', { t: 'mini', an: true, z: brett }); assert.equal(o.mini, brett); s.hand = null; vor(brett, s, 0.6); assert.equal(warumNicht(z, s), `Koch1 ${NEIN.dran.brett}`); k.befehl('p1', { t: 'mini', an: false }); assert.equal(warumNicht(z, s), null, 'jetzt ist es frei');
  s.hand = { art: 'mopp' }; vor(kiste); assert.equal(warumNicht(z, s), NEIN.haende); s.hand = null; assert.equal(warumNicht(z, s), null, 'mit leeren Händen geht es ja'); s.hand = { art: 'mopp' }; s.w += Math.PI; assert.equal(warumNicht(z, s), null, 'wer nichts anschaut, hat nur so gedrückt');
  s.hand = { art: 'brenner' }; vor(PLAN.PASS[0]); assert.equal(warumNicht(z, s), NEIN.leer); s.hand = { art: 'mopp' }; z.gef[pfanne].feuer = 1; vor(pfanne); assert.equal(warumNicht(z, s), NEIN.feuer); z.gef[pfanne].feuer = 0;
  s.hand = { art: 'stuecke', teile: [neuesStueck(9, 'kartoffel', 0)] }; vor(PLAN.PASS[0]); assert.equal(warumNicht(z, s), NEIN.teller, 'eine Kartoffel ohne Teller');
});
test('Hochzeit: Mit Häppchen oder Torte auf dem Goldtablett darf man überall hinschauen, auch in den Abfall', () => {
  const x = kueche({ ort: 'hochzeit' }), { k, z, s } = x, blech = Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'blech'), q = STATIONEN[blech]; Object.assign(s, { raum: q.raum, x: q.x, z: q.z + 0.9 }); k.befehl('p0', { t: 'tun', z: blech, a: 'nehmen' }); assert.equal(s.hand?.art, 'gold'); assert.ok(s.hand.teile.length); let n = 0;
  for (const teile of [s.hand.teile, [{ i: 0, t: true, a: 1 }]]) for (const raum of ['k', 's']) for (const p of stellen(raum, 0.45)) for (let w = 0; w < 6.2; w += 0.7) { Object.assign(s, { raum, ...p, w, n: -0.35, hand: { art: 'gold', teile } }); bestesZiel(z, s, true); bestesZiel(z, s, false); warumNicht(z, s); n++; } assert.ok(n > 1000);
});
test('vorbei: genau darauf ist unter null, daneben wächst es, in der Höhe langsamer als zur Seite', () => {
  const k = { x: 0, z: 1, r: 0.2, von: 0.75, bis: 0.95 }, s = { x: 0, z: 0, w: 0 }, n = Math.atan2(0.85 - AUGE, 1); assert.ok(vorbei({ ...s, n }, k).w < -0.9); assert.ok(vorbei({ ...s, w: 0.15, n }, k).w < 0); const seit = vorbei({ ...s, w: 0.6, n }, k), hoch = vorbei({ ...s, n: n + 0.6 }, k); assert.ok(seit.w > hoch.w && hoch.w > 0); assert.ok(vorbei({ ...s, w: Math.PI, n }, k).seit > 2); assert.ok(vorbei({ ...s, w: 0 }, k).w < 0, 'wie hoch er schaut, weiss man nicht immer');
});
