// Versuch 3 «Halten Sie mal!» (src/gemeinsam/proben/halten.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { RAUM, amOrt, freihalten } from '../src/gemeinsam/grundriss.js';
import { BUH } from '../src/gemeinsam/daten.js';
import { H, SAGT, HALTEN, alle, frei, haende, herum, preis, soll, stueck } from '../src/gemeinsam/proben/halten.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, dt = 1 / 30;
const neu = (leute = 2, samen = 7) => { const e = [], k = new Kueche({ r: zufall(samen * 7919 + 13), senden: (an, m) => { if (m.e) e.push({ ...m, bei: m.bei ?? null, um: k?.z.t }); } }); for (let i = 0; i < leute; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.umziehen('probe-halten'); k.anfangen(); amOrt('probe-halten'); return { k, z: k.z, e: (n) => e.filter((m) => m.e === n), alles: e }; };
const laufe = (k, s, bis = () => false) => { for (let i = 0; i < s * 30 && !bis(); i++) k.schritt(dt); return bis(); }, gast = (z, f) => Object.values(z.gaeste).find(f), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), an = (s, g, d = 0.9) => Object.assign(s, { raum: 's', x: g.x, z: g.z + d, w: Math.PI }), tun = (k, id, g, a) => k.befehl(id, { t: 'tun', z: 'g:' + g.id, a });
/** Alle Kartoffeln: unterwegs, im Topf und auf dem Weg dorthin */
const zahl = (k) => alle(k).length + k.zurueck.length + k.z.halten.imTopf;
/** Ab jetzt geschieht nur noch, was der Test will: kein Hunger, nichts aus dem Topf, und die Kartoffel der Braut ist weg */
const ruhig = (t) => { const { k, z } = t; laufe(k, 8); k.hungerAb = k.topfAb = 1e9; for (const g of Object.values(z.gaeste)) Object.assign(g, { haelt: null, tut: 'frei', hunger: 0, liegt: 0 }); z.pfuetzen = {}; z.boden = {}; k.fluege = []; k.zurueck = []; z.halten.imTopf = 0; k.kartoffeln = alle(k).length; return t; };

test('Halten: Es beginnt mit der Kartoffel in der Hand, und die der Braut platzt nach 7 Sekunden vor aller Augen', () => {
  for (let samen = 1; samen <= 5; samen++) for (const leute of [1, 2, 4]) {
    const { k, z, e } = neu(leute, samen); assert.equal(Object.keys(z.gaeste).length, 11); assert.equal(new Set(Object.values(z.gaeste).map((g) => g.name)).size, 11, 'niemand steht zweimal da'); for (const s of Object.values(z.sp)) { assert.equal(preis(haende(s.hand)), 2); assert.equal(s.raum, 's'); assert.ok(Object.values(z.gaeste).some((g) => frei(g) && weit(g, s) < 2.6), 'ein paar Schritte, und jemand hält sie'); }
    for (const s of k.koeche) { const g = Object.values(z.gaeste).filter(frei).sort((a, b) => weit(a, s) - weit(b, s))[0]; an(s, g, 0.95); if (samen % 2) tun(k, s.id, g, 'geben'); }
    laufe(k, 6.9); assert.equal(e('geplatzt').length, 0); laufe(k, 0.3); assert.equal(e('geplatzt').length, 1); const p = e('geplatzt')[0]; assert.ok(p.erster && p.n >= 6 && p.wen.length >= 1); assert.ok(p.z > -2.4 && Math.abs(p.x) < 2.5, `mitten im Zelt: ${p.x}, ${p.z}`); assert.ok(k.koeche.every((s) => !s.stock), 'den ersten sehen alle');
    laufe(k, 1.4); assert.ok(e('sagt').some((m) => m.text === SAGT.ersterKnall[0])); assert.equal(e('sagt').filter((m) => m.um > 6 && m.um < 8).length, 0, 'davor und danach ist es still');
  }
});
test('Halten: Jede Gästehand verdoppelt den Preis, eine Kochhand nicht, und niemand gibt sie dem zurück, von dem er sie hat', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0; s.hand ||= null; const g = gast(z, (x) => frei(x) && !x.eigen); assert.equal(haende(s.hand), 1); an(s, g); tun(k, 'p0', g, 'geben'); assert.ok(!s.hand && g.haelt); laufe(k, 0.4); assert.equal(haende(g.haelt), 1, 'zuerst der Schnitt'); assert.ok(laufe(k, 5, () => haende(g.haelt) === 2)); assert.equal(e('handschnitt').at(-1).n, 2);
  an(s, g); tun(k, 'p0', g, 'abnehmen'); assert.equal(haende(s.hand), 2); laufe(k, 3); assert.equal(haende(s.hand), 2); assert.equal(preis(2), 4);
  tun(k, 'p0', g, 'geben'); z.sp.p0.x = -5; const vor = e('gehalten').length; assert.ok(laufe(k, 14, () => e('gehalten').length > vor + 1)); const l = e('gehalten').slice(vor - 1); for (let i = 1; i < l.length; i++) assert.notEqual(l[i].g, l[i - 1].von); assert.ok(l.length >= 2);
});
test('Halten: Verkaufen kann nur ein Koch, und nur dem, der Hunger hat', () => {
  const { k, z, e } = ruhig(neu(2)), s = z.sp.p0, [g, h, w] = Object.values(z.gaeste).filter((x) => frei(x) && !x.eigen); g.hunger = z.t; stueck(s.hand).haende = 5; an(s, g); assert.match(HALTEN.haken.aktionen(z, s, 'g:' + g.id)[0].text, /Verkaufen \(32 Fr\.\)/); tun(k, 'p0', g, 'geben'); assert.equal(z.geld, 32); assert.equal(g.hunger, 0); assert.equal(g.tut, 'isst'); assert.equal(z.halten.teuerste, 5); assert.deepEqual([e('abgekauft')[0].wer, e('abgekauft')[0].geld], ['p0', 32]);
  const imTopf = z.halten.imTopf; laufe(k, H.wieder + 0.1); assert.equal(z.halten.imTopf, imTopf + 1, 'sie liegt bald wieder im Topf');
  h.hunger = z.t; Object.assign(w, { x: h.x + 0.8, z: h.z }); an(z.sp.p1, w); tun(k, 'p1', w, 'geben'); laufe(k, 6); assert.ok(h.hunger, 'kein Gast gibt ihm seine'); assert.equal(z.geld, 32);
});
test('Halten: Eine pfeifende verbrennt dem Koch die Finger, eine kühle nicht', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0; H.gefahr = 0; try { laufe(k, 4); assert.ok(s.hand, 'kühl darf er sie behalten'); s.hand = { art: 'stuecke', teile: [{ ...stueck(s.hand), i: 9999, haende: 6 }] }; laufe(k, H.heiss - 0.1); assert.ok(s.hand); laufe(k, 0.3); assert.ok(!s.hand); assert.equal(e('verbrannt').length, 1); laufe(k, 0.9); assert.ok(!s.hand, 'er fängt sie nicht gleich wieder'); assert.equal(zahl(k), soll(k)); } finally { H.gefahr = 0.05; }
});
test('Halten: Platzt sie im Flug, ist sie weg, und niemand fängt sie noch', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0; for (const g of Object.values(z.gaeste)) g.liegt = 9; stueck(s.hand).haende = 8; const vor = zahl(k), g = gast(z, (x) => !x.eigen); Object.assign(s, { x: 0, z: 0.6 }); k.befehl('p0', { t: 'wurf', w: 0 }); assert.equal(k.fluege.length, 1); stueck(k.fluege[0].ding).haende = H.hoechst; Object.assign(g, { liegt: 0, x: k.fluege[0].x, z: k.fluege[0].z });
  k.schritt(dt); assert.equal(e('geplatzt').at(-1).wo, 'flug'); assert.equal(k.fluege.length, 0); assert.ok(!g.haelt); laufe(k, 1); assert.equal(zahl(k), vor); assert.ok(g.stock > z.t, 'wer daneben stand, ist voll Kartoffelstock');
});
test('Halten: Durch die Schwingtür fliegt nichts und geht niemand', () => {
  const { k, z, e: alles } = ruhig(neu(2)); for (const g of Object.values(z.gaeste)) Object.assign(g, { x: -4, z: -2.6 }); const s = z.sp.p0, T = RAUM.s; Object.assign(s, { x: T.tuer, z: 2.4 }); k.befehl('p0', { t: 'wurf', w: 0 }); assert.equal(k.fluege.length, 1); laufe(k, 1.4, () => (assert.ok(k.fluege.every((f) => f.raum === 's')), false)); assert.ok(Object.values(z.boden).every((b) => b.raum === 's')); assert.equal(zahl(k), soll(k));
  const o = z.sp.p1; s.hand = null; Object.assign(o, { x: T.tuer - 0.5, z: 2.4, hand: null }); k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(s.hand?.art, 'koch'); Object.assign(s, { x: T.tuer, z: 2.6 }); k.befehl('p0', { t: 'wurf', w: 0 }); laufe(k, 2); assert.equal(o.raum, 's'); assert.ok(o.z < T.z1); Object.assign(s, { x: T.tuer, z: 3.2 }); for (let i = 0; i < 20; i++) { k.befehl('p0', { t: 'tuer' }); laufe(k, 0.1); } assert.equal(s.raum, 's'); assert.equal(alles('zugesperrt').length, 1, 'sie sagt es einmal, nicht bei jedem Schritt');
});
test('Halten: Was hinter den Tischen landet, rollt hervor, und jemand hebt es auf', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0, ecke = { x: 5.08, z: -3.41 }, d = s.hand; s.hand = null; s.x = -4; k.aufBoden('s', ecke.x, ecke.z, d); assert.ok(weit(Object.values(z.boden)[0], ecke) > 0.2); assert.ok(laufe(k, 12, () => e('gehalten').some((m) => m.wie === 'boden'))); assert.equal(zahl(k), soll(k));
});
test('Halten: Wen ein Wurf hinter die Tische setzt, der rutscht hervor, und wer nur in einer Ecke steht, den wirft nichts um', () => {
  const { k, z, e } = ruhig(neu(2)), [a, b] = k.koeche; a.hand = b.hand = null; Object.assign(a, { x: 5.2, z: -1.6, liegt: 1.2 }); Object.assign(b, { x: -5, z: 2.9 }); laufe(k, 0.1); assert.ok(b.liegt > 0, 'der Browser führt die eigene Figur erst nach, wenn sie liegt'); laufe(k, 2.4);
  for (const s of [a, b]) { assert.ok(!s.liegt); const g = gast(z, (x) => frei(x) && !x.eigen), vor = e('gedrueckt').length; for (const o of Object.values(z.gaeste)) if (o !== g) o.liegt = 9; for (const o of k.koeche) if (o !== s) o.raum = 'weg'; g.haelt = { art: 'stuecke', teile: [{ i: 900 + vor, z: 'kartoffel', haende: 1 }] }; g.tut = 'sucht'; assert.ok(laufe(k, 12, () => (Object.values(z.gaeste).forEach((o) => o !== g && (o.liegt = 9)), e('gedrueckt').length > vor)), 'jetzt kommt man wieder zu ihm'); s.hand = null; for (const o of k.koeche) o.raum = 's'; Object.assign(s, { x: 0, z: 1.2 }); }
  for (const [x, zz] of [[-1.978, 3.23], [0, 1.2], [3.5, 3.2], [-3, 3]]) { Object.assign(a, { x, z: zz, liegt: 0 }); laufe(k, 0.3); assert.ok(!a.liegt, `${x}/${zz}`); }
});
test('Halten: Einem Koch rückt kein Gast auf die Nase, und keiner kreist um ihn herum', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0, l = Object.values(z.gaeste).filter((x) => !x.eigen); for (const g of Object.values(z.gaeste)) if (!l.slice(0, 2).includes(g)) Object.assign(g, { x: -4.6, z: -2.8, platz: [-4.6, -2.8], liegt: 99 }); Object.assign(s, { x: 0, z: 1.6, hand: null }); const [g, h] = l; Object.assign(h, { x: 2.2, z: 1.62, platz: [2.2, 1.62] }); Object.assign(g, { x: -2.2, z: 1.6, platz: [0.3, 1.6], von: 'p0', haelt: { art: 'stuecke', teile: [{ i: 901, z: 'kartoffel', haende: 1 }] }, tut: 'sucht' });
  let nah = 9; assert.ok(laufe(k, 8, () => ((nah = Math.min(nah, weit(g, s))), !!h.haelt)), 'er kommt an ihm vorbei'); assert.ok(nah > 0.45, `${nah} m`); assert.ok(e('gedrueckt').length === 0); h.haelt = null; h.liegt = 99; laufe(k, 8); const [x, zz] = [g.x, g.z]; laufe(k, 2); assert.deepEqual([g.x, g.z], [x, zz], 'sein Platz ist besetzt, also steht er daneben'); assert.ok(weit(g, s) > 0.45);
  Object.assign(g, { von: null, haelt: { art: 'stuecke', teile: [{ i: 902, z: 'kartoffel', haende: 1 }] }, tut: 'sucht' }); Object.assign(g, { x: -2.2, z: 1.6 }); assert.ok(laufe(k, 6, () => e('gedrueckt').length > 0)); assert.ok(weit(g, s) > H.nah && weit(g, s) < H.nahKoch + 0.05);
});
test('Halten: Ein Wurf findet freie Hände in Blickrichtung, Hungrige zuerst, auch wenn sich der Blick schon ein paar Mal gedreht hat', () => {
  const { k, z, e } = ruhig(neu(1)), s = z.sp.p0, l = Object.values(z.gaeste).filter((x) => !x.eigen); for (const g of Object.values(z.gaeste)) Object.assign(g, { x: -4.5, z: -2.8, platz: [-4.5, -2.8] }); Object.assign(s, { x: 0, z: 1.2 }); Object.assign(l[0], { x: -0.5, z: -1.6 }); Object.assign(l[1], { x: 0.9, z: -1.4, hunger: z.t }); stueck(s.hand).haende = 4;
  k.befehl('p0', { t: 'wurf', w: Math.PI + 12 * Math.PI }); assert.ok(laufe(k, 1.5, () => z.geld > 0)); assert.equal(e('abgekauft')[0].g, l[1].id); assert.equal(e('abgekauft')[0].wer, 'p0');
});
test('Halten: Wer dazukommt, steht im Zelt, und wer geht, lässt seine Kartoffel da', () => {
  const { k, z } = neu(2); laufe(k, 12); Object.assign(z.sp.p0, { x: -1.65, z: 1.35 }); k.beitreten('spaet', 'Spaet', 2); k.schritt(dt); assert.equal(z.sp.spaet.raum, 's'); assert.ok(weit(z.sp.spaet, { x: 0, z: 0 }) < 4); for (const id of ['p0', 'p1']) assert.ok(weit(z.sp.spaet, z.sp[id]) > 0.9, 'er steht niemandem auf den Füssen'); const s = z.sp.p0; if (!s.hand) { const g = gast(z, (x) => x.haelt && !x.eigen); an(s, g); tun(k, 'p0', g, 'abnehmen'); } assert.ok(s.hand); k.abwesend('p0'); laufe(k, 0.1); assert.ok(!s.hand); assert.equal(zahl(k), soll(k)); laufe(k, 5); assert.equal(zahl(k), soll(k)); k.verlassen('spaet'); laufe(k, 5); assert.equal(zahl(k), soll(k)); k.beitreten('p0', 'Koch 0', 0); laufe(k, 1); assert.equal(z.sp.p0.raum, 's');
});
test('Halten: Fürs Foto stellen sich alle auf, um 4:00 platzt alles, und die Zeitung kommt', () => {
  const { k, z, e } = neu(2, 3); laufe(k, H.toni + 1); assert.ok(gast(z, (g) => g.eigen === 'toni')); laufe(k, H.still - z.t - 0.2); const f = gast(z, (g) => g.eigen === 'foto'); assert.ok(f && weit(f, { x: 0, z: 2.9 }) < 0.3); assert.ok(!frei(f)); assert.ok(Object.values(z.gaeste).filter((g) => g !== f && !g.haelt && weit(g, { x: g.platz[0], z: g.platz[1] }) < 0.9).length >= 5, 'die meisten stehen, wo sie sollen');
  laufe(k, 0.4); const l = Object.values(z.gaeste), orte = l.map((g) => [g.x, g.z]), n = e('geplatzt').length; laufe(k, 2.5); assert.deepEqual(l.map((g) => [g.x, g.z]), orte, 'niemand bewegt sich'); assert.equal(e('geplatzt').length, n); laufe(k, 1); assert.equal(alle(k).length, 0); assert.equal(e('gruppenbild').length, 1); assert.equal(z.phase, 'abend'); laufe(k, 3); assert.equal(z.phase, 'ende');
  const E = z.ende; assert.equal(E.halten.von, 12); assert.ok(E.halten.voll >= 6 && E.halten.voll <= 12); assert.ok(E.zeile.length > 20); assert.equal(E.halten.platzt, e('geplatzt').filter((p) => !p.foto).length, 'was fürs Foto platzt, zählt nicht'); assert.equal(HALTEN.haken.zahlen(E, (x) => x + ' Fr.').length, 4); k.abwesend('p1'); z.sp.p1.stock = 99; k.befehl('p0', { t: 'start' }); assert.equal(z.phase, 'abend'); assert.equal(Object.keys(z.gaeste).length, 11); assert.equal(z.halten.platzt, 0); assert.equal(z.sp.p1.stock, 0, 'auch wer gerade weg ist, fängt sauber an');
});
test('Halten: Zwei Blechköche verkaufen, und das Zelt bleibt lebendig', () => {
  for (const samen of [2]) {
    const { k, z, e, alles } = neu(2, samen), r = zufall(samen * 91), B = k.koeche.map((s) => ({ s, ab: 0.8 })); let still = 0, laengste = 0, letzte = 0;
    while (z.phase === 'abend' && z.t < 250) {
      k.schritt(dt); if (z.phase !== 'abend') break; if (z.t < H.still) { assert.equal(zahl(k), soll(k)); if (alles.length > letzte) { letzte = alles.length; still = 0; } else laengste = Math.max(laengste, (still += dt)); }
      for (const b of B) {
        const s = b.s; if (s.liegt > 0 || z.t < b.ab) continue; const G = Object.values(z.gaeste), n = haende(s.hand), hungrig = G.filter((g) => g.hunger).sort((x, y) => weit(x, s) - weit(y, s))[0], nah = (l) => l.sort((x, y) => weit(x, s) - weit(y, s))[0], ziel = s.hand ? (hungrig && n >= 4 ? hungrig : nah(G.filter((g) => frei(g) && !g.hunger && !g.eigen))) : hungrig && nah(G.filter((g) => haende(g.haelt) >= 5 && g.tut !== 'schneidet')); if (!ziel) continue;
        const d = weit(ziel, s); if (s.hand && n >= H.pfeift && d > 1.3) { k.befehl(s.id, { t: 'wurf', w: Math.atan2(ziel.x - s.x, ziel.z - s.z) }); b.ab = z.t + 0.5; continue; }
        if (d < 1.2) { tun(k, s.id, ziel, s.hand ? 'geben' : 'abnehmen'); b.ab = z.t + 0.4 + r() * 0.4; } else { const [x, y] = herum(s, ziel), l = Math.hypot(x, y) || 1, p = freihalten('s', { x: s.x + (x / l) * 3.2 * dt, z: s.z + (y / l) * 3.2 * dt }); k.befehl(s.id, { t: 'o', r: 's', x: p.x, z: p.z, w: Math.atan2(x, y), g: 1 }); }
      }
    }
    assert.equal(z.phase, 'ende'); assert.ok(z.geld > 200, `${z.geld} Fr.`); assert.ok(e('geplatzt').filter((p) => !p.foto).length >= 6); assert.ok(e('gedrueckt').length >= 8); assert.ok(e('abgekauft').length >= 5); assert.ok(z.ende.titel.some((x) => ['gelogen', 'geplagt', 'gasttreffer'].includes(x.id)), 'die Zeitung lobt, was man hier wirklich tat'); assert.ok(laengste < 6, `${laengste} s geschah nichts`); for (const m of e('sagt')) assert.ok(m.text && !/undefined|null|NaN/.test(m.text), m.text);
  }
});
test('Halten: Was auch geschieht, es geht keine Kartoffel verloren und keine kommt dazu', () => {
  for (let samen = 1; samen <= 4; samen++) {
    const { k, z } = neu(1 + (samen % 4), samen), q = zufall(samen * 31337 + 5), start = k.kartoffeln; for (let i = 0; i < 245 * 30 && z.phase === 'abend'; i++) {
      k.schritt(dt); if (z.phase !== 'abend') break; if (z.t < H.ende - 0.1) assert.equal(zahl(k), start + H.mehr.filter((t) => z.t >= t).length, `nach ${z.t} s (Samen ${samen})`); for (const p of alle(k)) assert.ok((p.o.raum || 's') === 's'); for (const s of Object.values(z.sp)) assert.equal(s.raum, 's');
      if (i === 1500 && Object.keys(z.sp).length < 4) k.beitreten('spaet', 'Spaet', 3); if (i === 3000) k.abwesend('p0'); if (i === 4000) k.beitreten('p0', 'Koch 0', 0); if (i === 5000 && z.sp.spaet) k.verlassen('spaet');
      for (const s of k.koeche) if (q() < 0.08) { const w = q() * 6.283, was = q(), o = k.koeche.find((x) => x !== s), l = [...Object.keys(z.gaeste).map((g) => 'g:' + g), ...Object.keys(z.boden).map((b) => 'b:' + b), 'tortenplatz'], g = Object.keys(z.gaeste)[Math.floor(q() * 11)];
        k.befehl(s.id, was < 0.35 ? { t: 'o', r: s.raum, x: s.x + Math.sin(w) * 0.5, z: s.z + Math.cos(w) * 0.5, w, g: q() < 0.5 ? 2 : 1 } : was < 0.5 ? { t: 'wurf', w: q() < 0.3 ? Math.atan2(3.5 - s.x, 3.5 - s.z) : w } : was < 0.58 ? { t: 'ruf', i: BUH } : was < 0.68 ? { t: 'packen', wen: o?.id, gast: g } : was < 0.74 ? { t: 'rempeln', wen: q() < 0.5 ? o?.id : undefined, gast: g } : was < 0.78 ? { t: 'tuer' } : { t: 'tun', z: l[Math.floor(q() * l.length)], a: ['geben', 'abnehmen', 'aufheben'][Math.floor(q() * 3)] }); }
    }
    assert.equal(z.phase, 'ende'); assert.ok(Math.abs(z.t - H.ende - H.bild) < 0.1); JSON.stringify(z);
  }
});
test('Halten: Kein Ereignis heisst wie eines im Hauptspiel, das etwas anderes meint', () => {      // sonst hört auch das Hauptspiel darauf: «verkauft» gab es beim Feilschen schon, und bei jedem Verkauf brach die Seite ab
  const wo = new URL('../src/gemeinsam/', import.meta.url), namen = (d) => [...readFileSync(new URL(d, wo), 'utf8').matchAll(/ereignis\('(\w+)'/g)].map((m) => m[1]), haupt = new Set(readdirSync(wo).filter((d) => d.endsWith('.js')).flatMap(namen));
  assert.deepEqual([...new Set(namen('proben/halten.js'))].filter((e) => haupt.has(e)).sort(), ['tuer', 'wurf']);      // diese zwei sind mit Absicht dieselben
});
