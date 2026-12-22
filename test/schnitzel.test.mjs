// Versuch 2 «Das Wanderschnitzel» und die Stille (src/gemeinsam/proben/schnitzel.js, stille.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { STATIONEN, amOrt } from '../src/gemeinsam/grundriss.js';
import { W, istEs, liegt, woIstEs, abbeissen, hetzer } from '../src/gemeinsam/proben/schnitzel.js';
import { STILLE, tableau } from '../src/gemeinsam/proben/stille.js';
import { koerper, neuesStueck } from '../src/gemeinsam/form.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, dt = 1 / 30;
const neu = (leute = 2, samen = 7) => { const e = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => { if (m.e) e.push(m); } }); for (let i = 0; i < leute; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.umziehen('probe-schnitzel'); k.anfangen(); amOrt('probe-schnitzel'); return { k, z: k.z, e: (n) => e.filter((m) => m.e === n) }; };
const laufe = (k, s, bis = () => false) => { for (let i = 0; i < s * 30 && !bis(); i++) k.schritt(dt); return bis(); }, gast = (z, f) => Object.values(z.gaeste).find(f), an = (z, id, g) => { const q = STATIONEN[g.tisch]; Object.assign(z.sp[id], { raum: 's', x: q.x + 0.9, z: q.z + 0.6 }); }, tun = (k, id, z, a) => k.befehl(id, { t: 'tun', z, a });
const alle = (k) => { let n = 0; for (const s of Object.values(k.z.sp)) if (istEs(s.hand)) n += s.hand.teile.length; for (const g of Object.values(k.z.gaeste)) n += (g.hat ? 1 : 0) + (g.hut ? 1 : 0) + (g.teller?.teile?.length || 0); for (const f of k.fluege) if (istEs(f.ding)) n++; for (const b of Object.values(k.z.boden)) if (istEs(b.ding)) n++; return n; };
/** Der erste Gast kaut, und der erste Koch hat ihm das Schnitzel weggezogen */
const geklaut = (leute, samen) => { const t = neu(leute, samen); laufe(t.k, 4, () => gast(t.z, (g) => g.iss?.art === 'kaut')); const g = gast(t.z, (x) => x.iss?.art === 'kaut'); an(t.z, 'p0', g); tun(t.k, 'p0', g.tisch, 'wegziehen'); assert.ok(istEs(t.z.sp.p0.hand) && !liegt(g)); return { ...t, g }; };

test('Wanderschnitzel: Es geht sofort los, und Geld gibt es nur für jeden neuen Gast', () => {
  const { k, z, g } = geklaut(); assert.equal(z.geld, W.preis); assert.equal(z.wander.n, 1); assert.ok(z.t < 4); const h = gast(z, (x) => x.iss?.art === 'karte'); an(z, 'p0', h); tun(k, 'p0', h.tisch, 'hinlegen'); assert.equal(z.geld, W.preis * 3); assert.equal(z.wander.n, 2); assert.ok(liegt(h));
  laufe(k, 3, () => h.iss.art === 'kaut'); tun(k, 'p0', h.tisch, 'wegziehen'); an(z, 'p0', g); if (g.iss.art === 'kaut') tun(k, 'p0', g.tisch, 'hinlegen'); assert.equal(z.geld, W.preis * 3, 'wer schon hatte, zahlt nicht noch einmal');
});
test('Wanderschnitzel: Gehen die Augen auf und der Teller ist leer, steht alles still, und wer sich rührt, zuckt', () => {
  const { k, z, e } = geklaut(); Object.assign(z.sp.p0, { x: 0, z: 0.8, g: 1 }); assert.ok(laufe(k, 9, () => !!z.stille)); const t = z.t, x = z.sp.p0.x; laufe(k, 1); assert.equal(z.t, t, 'die Zeit steht'); k.befehl('p0', { t: 'o', r: 's', x: 2, z: 1, w: 0, g: 1 }); assert.equal(z.sp.p0.x, x, 'niemand bewegt sich');
  k.befehl('p1', { t: 'zuck' }); assert.equal(z.stille.zuck.length, 1); k.befehl('p1', { t: 'zuck' }); assert.equal(z.stille.zuck.length, 1, 'dieselbe Hand zählt nicht doppelt'); laufe(k, STILLE.zweimal + 0.1); k.befehl('p0', { t: 'zuck' }); assert.equal(z.stille, null); assert.equal(e('stilleAus')[0].urteil, 'ertappt'); assert.equal(hetzer(z).length, 1);
});
test('Wanderschnitzel: Dasselbe Bild hält niemand zweimal für Kunst', () => {
  const { k, z, e } = geklaut(); Object.assign(z.sp.p0, { x: 0, z: 0.8, g: 1 }); laufe(k, 9, () => !!z.stille); assert.equal(z.stille.bild.art, 'kunst'); const key = tableau(k, { dings: (h) => (istEs(h) ? 'Schnitzel' : null) }).key; laufe(k, 5, () => !z.stille); assert.equal(e('stilleAus')[0].urteil, 'kunst'); assert.equal(z.wander.kunst, 1);
  assert.ok(k.gesehen.includes(key)); assert.equal(tableau(k, { dings: (h) => (istEs(h) ? 'Schnitzel' : null) }).art, 'kopie'); z.sp.p1.hand = { art: 'koch', id: 'p0' }; assert.equal(tableau(k, { dings: () => null }).art, 'kunst', 'ein getragener Koch ist etwas Neues');
});
test('Wanderschnitzel: Wer am Tisch steht, legt es im letzten Moment mit einer Ausrede zurück', () => {
  const { k, z, e, g } = geklaut(); laufe(k, 8, () => e('ausrede').length > 0 || !!z.stille); assert.equal(e('ausrede').length, 1); assert.ok(liegt(g)); assert.ok(!z.stille);
});
test('Wanderschnitzel: Satte Gäste gehen wirklich hinaus', () => {
  const { k, z, g } = geklaut(); g.iss.n = 3; Object.assign(g.iss, { art: 'satt', bis: z.t + 0.1 }); g.zustand = 'stamm'; assert.ok(laufe(k, 12, () => !z.gaeste[g.id]));
});
test('Wanderschnitzel: Ein Verfolger holt es sich, beisst ab, und beim Kauen reisst man es ihm wieder weg', () => {
  const { k, z, g } = geklaut(); z.wander.ruheBis = 1e9; Object.assign(z.sp.p0, { x: 0, z: 0.8 }); assert.ok(laufe(k, 9, () => g.jagt)); assert.equal(g.tisch, null); assert.ok(laufe(k, 9, () => g.hat && g.iss.art === 'kaut')); assert.ok(z.wander.rest < 0.95); Object.assign(z.sp.p1, { raum: 's', x: g.x + 0.7, z: g.z }); tun(k, 'p1', 'g:' + g.id, 'wegreissen'); assert.ok(istEs(z.sp.p1.hand) && !g.hat);
  Object.assign(z.sp.p0, { x: g.x + 0.6, z: g.z }); k.befehl('p0', { t: 'o', r: 's', x: g.x + 0.6, z: g.z, w: 0, g: 2 }); k.befehl('p0', { t: 'rempeln', gast: g.id }); assert.ok(g.liegt > 0, 'mit einem Spurt rennt man ihn um');
});
test('Wanderschnitzel: Läuten bringt alles, der letzte Bissen nur die Hälfte', () => {
  for (const wie of ['glocke', 'alle']) { const { k, z } = geklaut(); z.wander.n = 6; z.geld = 210; if (wie === 'glocke') { const q = STATIONEN.luke2; Object.assign(z.sp.p0, { x: q.x, z: q.z - 0.7 }); tun(k, 'p0', 'luke2', 'laeuten'); } else { k.schlussmit = 'alle'; k.schlussAb = k.uhr; laufe(k, 1, () => z.phase === 'ende'); } assert.equal(z.phase, 'ende'); assert.equal(z.ende.geld, wie === 'glocke' ? 210 : 105); assert.equal(z.ende.wie, wie); }
});
test('Wanderschnitzel: Ein Bissen nimmt genau so viel weg, wie er soll, und die Form bleibt schlank', () => {
  let st = { ...neuesStueck(1, 'schnitzel', 11), b: [1, 1, 1, 1, 1, 1], k: 1 }; const r = zufall(3); let v = koerper(st).volumen; for (let i = 0; i < 24; i++) { const n = abbeissen(st, 0.08, r() * 6.283), w = koerper(n).volumen; assert.ok(Math.abs(w / v - 0.92) < 0.02, `Bissen ${i}: ${w / v}`); st = n; v = w; } assert.ok(st.s.length <= 14 * 4, `${st.s.length / 4} Schnitte`);
});
test('Wanderschnitzel: Was auch geschieht, es gibt nie zwei davon', () => {
  for (let samen = 1; samen <= 12; samen++) {
    const { k, z } = neu(1 + (samen % 4), samen * 31), r = zufall(samen * 97); let fehlt = 0;
    for (let i = 0; i < 30 * 90 && z.phase === 'abend'; i++) {
      k.schritt(dt); if (z.phase !== 'abend') break; const n = alle(k); assert.ok(n <= 1, `${n} Schnitzel nach ${z.t} s (Samen ${samen})`); fehlt = n ? 0 : fehlt + 1; if (!k.schlussmit) assert.ok(fehlt < 45, 'nie lange verschwunden');
      if (i % 9 === 0) { const l = Object.values(z.sp), s = l[Math.floor(r() * l.length)], o = woIstEs(k), ziel = r() < 0.6 && o ? o : { x: r() * 8 - 4, z: r() * 5 - 2.5 }; k.befehl(s.id, { t: 'o', r: 's', x: ziel.x + r() - 0.5, z: ziel.z + r() - 0.5, w: r() * 6, g: r() < 0.3 ? 2 : 1 }); const ids = [...Object.keys(z.tische), ...Object.keys(z.gaeste).map((x) => 'g:' + x), ...Object.keys(z.boden).map((x) => 'b:' + x), 'wein'];
        const w = r(); if (w < 0.62) for (const a of ['wegziehen', 'hinlegen', 'aufheben', 'wegreissen', 'abnehmen', 'nehmen']) k.befehl(s.id, { t: 'tun', z: ids[Math.floor(r() * ids.length)], a }); else if (w < 0.75) k.befehl(s.id, { t: 'wurf', w: r() * 6.28 }); else if (w < 0.85) k.befehl(s.id, { t: 'rempeln', gast: Object.keys(z.gaeste)[0] }); else if (w < 0.92) k.befehl(s.id, { t: 'packen', gast: Object.keys(z.gaeste)[Math.floor(r() * 3)] }); else k.befehl(s.id, { t: 'zuck' }); }
    }
    JSON.stringify(z);
  }
});
