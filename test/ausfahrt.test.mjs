// Ort 1, «Letzte Ausfahrt»: Tablettschiene, Kasse, Reisecar und Kaffee. Und die Laufbahn, die hier beginnt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN, KAFFEE } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, RAUM, PLAN, HINDERNISSE, freihalten, vorTuer, hinterTuer, tuerBlick, hatPlan } from '../src/gemeinsam/grundriss.js';
import { aktionen, hatGeraet, steht } from '../src/gemeinsam/aktionen.js';
import { LEITER, ORTE, FINALE, stufe, naechsteStufe, regeln, datenVon, gerichteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck } from '../src/gemeinsam/form.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Eine Küche an der Raststätte mit n Köchen, Schicht 1 oder 2. aus: alle Nachrichten */
function rast(n = 1, schicht = 1, samen = 7) {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => aus.push(m) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: schicht }); k.los(); return { k, aus, e: (name) => aus.filter((m) => m.e === name) };
}
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };

test('Jeder gebaute Ort hat einen Grundriss, in dem man an alles herankommt', () => {
  for (const o of LEITER.filter((x) => x.gebaut)) {
    assert.ok(hatPlan(o.id), `${o.id}: Grundriss fehlt`); amOrt(o.id); assert.equal(PLAN.id, o.id);
    const schoepft = regeln(o.id).ausgabe === 'schoepftisch';      // Mensa: Kessel und Schalen statt Brett, Herd und Tellerstapel
    const fest = regeln(o.id).ausgabe === 'fest';      // Hochzeit: weder Pass noch Tische noch Herd, dafür Belegplätze, Kühlkisten und der Rolltisch
    for (const id of ['spuele', schoepft ? 'schalen' : 'teller', 'muell', 'loescher', 'mopp']) assert.ok(STATIONEN[id], `${o.id}: ${id} fehlt`);
    assert.ok(fest || (PLAN.PASS.length >= 1 && PLAN.TISCHE.length >= 2), `${o.id}: Pass, Tische`);
    if (fest) assert.ok(['beleg1', 'kiste1', 'kiste2', 'kiste3', 'rolltisch', 'tortenplatz'].every((id) => STATIONEN[id]), `${o.id}: Belegplatz, Kühlkisten, Rolltisch`); else if (schoepft) assert.ok(PLAN.KESSEL_ORTE.length >= 2 && PLAN.SCHALEN.length >= 3, `${o.id}: Kessel, Schalen`); else assert.ok(PLAN.BRETTER.length >= 1 && PLAN.PFANNEN.length + PLAN.FRITTEUSEN.length + PLAN.TOEPFE.length >= 1, `${o.id}: Brett, Herd`);
    for (const [id, s] of Object.entries(STATIONEN)) {      // irgendwo in Reichweite kann man stehen
      const w = RAUM[s.raum]; assert.ok(s.x >= w.x0 && s.x <= w.x1 && s.z >= w.z0 && s.z <= w.z1 + 0.25, `${o.id}: ${id} steht ausserhalb`);      // Vorne darf etwas ein wenig ausserhalb stehen: Im Finale versperrt der goldene Wagen so keinen Weg
      let nah = false; for (let a = 0; a < 6.3 && !nah; a += 0.2) for (const d of [0.5, 0.7, 0.9, 1.1]) if (frei(s.raum, s.x + Math.sin(a) * d, s.z + Math.cos(a) * d, 0.27) && Math.abs(s.x + Math.sin(a) * d) < 9) { const x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (x > w.x0 + 0.2 && x < w.x1 - 0.2 && z > w.z0 + 0.2 && z < w.z1 - 0.2) { nah = true; break; } }
      assert.ok(nah, `${o.id}: an ${id} kommt niemand heran`);
    }
    for (let i = 0; i < 4; i++) { const [x, z] = PLAN.START(i); assert.ok(frei('k', x, z, 0.27), `${o.id}: Koch ${i} steht zu Beginn in etwas drin`); }
    for (const raum of ['k', 's']) { const t = vorTuer(raum, 0.6); assert.ok(frei(raum, t.x, t.z, 0.27), `${o.id}: Vor der Tür (${raum}) steht etwas`); }
    if (!fest) for (const z of gerichteVon(o.id).flatMap((g) => GERICHTE[g].teile)) { assert.ok(PLAN.VORRAT[ZUTATEN[z.z].aus?.z || z.z], `${o.id}: kein Vorrat für ${z.z}`); if (z.art === 'gekocht') assert.ok(PLAN.TOEPFE.length || PLAN.KESSEL_ORTE.length || STATIONEN.caquelon, `${o.id}: ${z.z} braucht einen Topf, Kessel oder ein Caquelon`); if (z.art === 'gebraten') assert.ok(PLAN.PFANNEN.length, `${o.id}: ${z.z} braucht eine Pfanne`); }      // aus: Die Rösti entsteht in der Pfanne aus Kartoffel
  }
  amOrt(FINALE);
});

test('Raststätte: Die Tür liegt in derselben Wand wie die Durchreiche. Wer durchgeht oder durchgeworfen wird, kommt drüben auf gleicher Höhe heraus und schaut weiter geradeaus', () => {
  amOrt('ausfahrt'); const K = RAUM.k, G = RAUM.s;
  assert.ok(K.quer && G.quer && K.tuer === K.x1 && G.tuer === G.x0 && K.tuerZ === G.tuerZ && K.tuerBreite === G.tuerBreite, 'Küche rechts, Gästebereich links, gleiche Höhe');
  assert.ok(K.x1 - STATIONEN.pass1.x < 0.8 && STATIONEN.pass1.x - 7.05 < G.x0 + 0.8, 'die Durchreiche liegt in derselben Wand');
  for (const raum of ['k', 's']) for (const [a, c, e, g] of HINDERNISSE[raum].eckig) assert.ok(!(Math.abs(a - RAUM[raum].tuer) < 1 || Math.abs(e - RAUM[raum].tuer) < 1) || g <= K.tuerZ - K.tuerBreite / 2 || c >= K.tuerZ + K.tuerBreite / 2, `${raum}: Vor der Tür steht ein Möbel (${[a, c, e, g]})`);
  const { k } = rast(2), z = k.z, s = z.sp.p0, hin = (id, raum, p, w) => Object.assign(z.sp[id], { raum, x: p.x, z: p.z, w });
  hin('p0', 'k', vorTuer('k', 0.4, 0.2), Math.PI / 2); k.befehl('p0', { t: 'tuer' });
  assert.equal(s.raum, 's'); assert.ok(s.x > G.x0 + 0.3 && s.x < G.x0 + 1 && Math.abs(s.z - K.tuerZ - 0.2) < 0.01, `steht drüben vor der Tür, gleich weit neben der Mitte: ${s.x} ${s.z}`); assert.ok(Math.abs(s.w - Math.PI / 2) < 0.01 && Math.abs(tuerBlick('s') - s.w) < 0.01, 'schaut weiter nach rechts');
  hin('p0', 's', vorTuer('s', 0.4, -0.2), -Math.PI / 2); k.befehl('p0', { t: 'tuer' });
  assert.equal(s.raum, 'k'); assert.ok(s.x < K.x1 - 0.3 && s.x > K.x1 - 1 && Math.abs(s.z - K.tuerZ + 0.2) < 0.01, `steht wieder in der Küche: ${s.x} ${s.z}`); assert.ok(Math.abs(s.w + Math.PI / 2) < 0.01, 'schaut weiter nach links');
  hin('p0', 'k', { x: 0, z: K.z0 + 0.3 }, Math.PI); k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 'k', 'an der hinteren Wand ist keine Tür mehr');
  for (const [von, nach, w] of [['k', 's', Math.PI / 2], ['s', 'k', -Math.PI / 2]]) {
    const { k } = rast(2), z = k.z; for (const [id, weit] of [['p0', 1.3], ['p1', 0.9]]) { const p = vorTuer(von, weit); Object.assign(z.sp[id], { raum: von, x: p.x, z: p.z, w }); }
    k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(z.sp.p1.traeger, 'p0'); k.befehl('p0', { t: 'wurf', w }); laufe(k, 4);
    const o = z.sp.p1, r = RAUM[nach]; assert.equal(o.raum, nach, `${von} → ${nach}`); assert.ok(o.x > r.x0 && o.x < r.x1 && o.z > r.z0 && o.z < r.z1 && hinterTuer(nach, o) > 0.4, `geworfen ${nach}: ${o.x} ${o.z}`); assert.ok(!o.fliegt && !o.traeger);
  }
});
test('Raststätte: Die Schiene hat für jeden Pass einen Stehplatz, eine Kasse und eine Schlange, und nirgends steht ein Gast in den Möbeln', () => {
  amOrt('ausfahrt'); const S = PLAN.SCHIENE, R = regeln('ausfahrt');
  assert.equal(R.ausgabe, 'schiene'); assert.deepEqual(Object.keys(S.platz), PLAN.PASS);
  for (const p of PLAN.PASS) { const [x, z] = S.platz[p], luke = Object.values(STATIONEN).find((s) => s.art === 'luke' && s.pass === p); assert.ok(luke, `${p}: Auf der Gästeseite fehlt die Luke`); assert.equal(luke.z, STATIONEN[p].z, 'Pass und Luke liegen sich gegenüber'); assert.equal(z, luke.z); assert.ok(frei('s', x, z, 0.22), `${p}: Stehplatz`); }
  for (const [x, z] of [S.kasse, S.tabletts, ...[0, 1, 2, 3, 4].map(S.schlange), ...S.herein.slice(1), ...S.zumSitz(1.9, -0.39).slice(0, -1), ...S.mitnehmen.slice(0, 3)]) assert.ok(frei('s', x, z, 0.2), `Wegpunkt ${x}, ${z} liegt in den Möbeln`);
  for (const t of PLAN.TISCHE) { const s = STATIONEN[t]; for (const p of [...S.zumSitz(s.x, s.z - 0.74).slice(0, -1), ...PLAN.hinaus(s.x, s.z - 0.74).slice(0, 2)]) assert.ok(frei('s', p[0], p[1], 0.15), `${t}: Weg ${p}`); }
  const D = datenVon('ausfahrt'); assert.equal(D.MAKEL.verbrannt.namen[0], 'Trucker-Kruste'); assert.ok(D.MAKEL.verbrannt.was, 'was der Makel ist, kommt weiter aus daten.js'); assert.notEqual(datenVon(FINALE).MAKEL.verbrannt.namen[0], 'Trucker-Kruste');
  assert.equal(D.GERAET.fritteuse.platz, datenVon(FINALE).GERAET.fritteuse.platz); assert.ok(D.GERAET.fritteuse.braun > datenVon(FINALE).GERAET.fritteuse.braun, 'die alten Fritteusen verzeihen mehr');
  amOrt(FINALE);
});

test('Jeder Ort kocht seine eigenen Gerichte, und was er dafür braucht, kennt das Spiel', () => {
  const rast = gerichteVon('ausfahrt'), fein = gerichteVon(FINALE);
  assert.deepEqual(rast, ['schnipo', 'portion', 'wurstsalat', 'wurstpommes']); assert.ok(fein.length >= 13 && !fein.some((g) => rast.includes(g)));
  for (const g of rast) { assert.equal(GERICHTE[g].ort, 'ausfahrt'); assert.ok(GERICHTE[g].preis < 20, 'an der Raststätte ist alles billig'); for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z], t.z); }
  assert.deepEqual(rast.filter((g) => GERICHTE[g].ab === 1), ['schnipo', 'portion'], 'in der ersten Schicht gibt es zwei Gerichte');
  for (const l of regeln('ausfahrt').tagesmenue) for (const g of l) assert.ok(rast.includes(g), `Tagesmenü ${g}`);
  const { k } = rast1(); assert.deepEqual([...k.z.karte].sort(), ['portion', 'schnipo']);
  function rast1() { return rast_(1); } function rast_(s) { return { k: (() => { const x = new Kueche({ r: zufall(3), senden() {} }); x.beitreten('a', 'A', 0); x.einstellen({ stufe: s }); x.los(); return x; })() }; }
  assert.deepEqual([...rast_(2).k.z.karte].sort(), ['portion', 'schnipo', 'wurstpommes', 'wurstsalat']);
});

test('Raststätte: Der Gast kommt an die Durchreiche, bestellt selbst, bekommt den Teller gereicht, zahlt an der Kasse, setzt sich und lässt sein Tablett stehen', () => {
  const { k, aus, e } = rast(1, 1, 5), z = k.z, robo = new Roboter(k, 'p0', { kennt: true }), weg = {}, geld = {};
  for (let i = 0; i < 30 * 200 && z.phase === 'abend' && !Object.values(z.tische).some((t) => t.dreckig); i++) {
    k.schritt(1 / 30); robo.schritt(1 / 30); for (const m of aus.splice(0)) { if (m.t === 'frage') robo.frage(m); if (m.e === 'zahlt') geld[m.g] = (geld[m.g] || 0) + 1; if (m.e === 'bestellung') assert.equal(m.wer, undefined, 'niemand nimmt die Bestellung auf'); }
    for (const g of Object.values(z.gaeste)) { const l = (weg[g.id] ||= []); if (l.at(-1) !== g.zustand) l.push(g.zustand); if (g.zustand === 'wartet') { amOrt('ausfahrt'); assert.deepEqual([g.x, g.z], PLAN.SCHIENE.platz[g.platz]); assert.equal(z.gef[g.platz].gast, g.id); assert.ok(g.tablett, 'er hat ein Tablett geholt'); assert.equal(g.sitzt, false); } if (g.zustand === 'isst') { assert.ok(g.sitzt && z.tische[g.tisch].gast === g.id); assert.equal(z.gef[g.platz].gast === g.id, false, 'der Platz an der Durchreiche ist wieder frei'); } }
  }
  const erster = Object.keys(weg)[0]; assert.deepEqual(weg[erster], ['kommt', 'wartet', 'schaut', 'zurKasse', 'zumPlatz', 'isst', 'geht']); assert.equal(geld[erster], 1, 'er zahlt genau einmal, an der Kasse');
  assert.ok(z.geld > 0); assert.equal(Object.values(z.tische).filter((t) => t.dreckig).length, 1); void e;
});

/** Etwas zu essen in der Hand, zum Werfen */
const pommes = () => ({ art: 'stuecke', teile: [{ ...neuesStueck(1, 'kartoffel', 0), p: [0, 0.03, 0] }] });
/** Eine Raststätte, an deren Durchreiche schon ein Gast auf sein Essen wartet (sonst kommt heute keiner mehr). Der Koch steht mit Essen in der Hand vor ihm an der Theke */
function mitGastAnDurchreiche(gemuet, samen = 5) {
  const m = rast(1, 1, samen), { k } = m, z = k.z; laufe(k, 60, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet')); const gast = Object.values(z.gaeste).find((g) => g.zustand === 'wartet'); assert.ok(gast, 'ein Gast wartet an der Durchreiche'); k.plan.gast = 1e9; if (z.car) z.car = null; k.plan.car = 1e9;
  for (const g of Object.values(z.gaeste)) if (g !== gast) delete z.gaeste[g.id]; gast.gemuet = gemuet; Object.assign(z.sp.p0, { raum: 'k', x: 2.4, z: gast.z, hand: pommes() }); m.aus.length = 0; return { ...m, z, gast, s: z.sp.p0 };
}
const NACH_RECHTS = Math.PI / 2;

test('Raststätte: Was man durch die Durchreiche wirft, fliegt im Gästebereich weiter; daneben, darunter und darüber prallt es an der Wand ab', () => {
  amOrt('ausfahrt'); const L = PLAN.SCHIENE.durch, K = RAUM.k, G = RAUM.s; assert.ok(L.z[0] < STATIONEN.pass1.z && L.z[1] > STATIONEN.pass3.z && L.y[0] >= STATIONEN.pass1.h && L.y[1] > 1.7, 'die Öffnung liegt über den drei Pässen'); assert.ok(L.z[1] < K.tuerZ - K.tuerBreite / 2, 'und endet vor der Schwingtür');
  const wirf = (x, zz, w = NACH_RECHTS, raum = 'k', hand = pommes()) => { const m = rast(1), z = m.k.z; m.k.plan.gast = 1e9; m.k.plan.car = 1e9; Object.assign(z.sp.p0, { raum, x, z: zz, hand }); m.k.befehl('p0', { t: 'wurf', w }); assert.equal(z.sp.p0.hand, null); const spur = []; for (let i = 0; i < 90 && m.k.fluege.length; i++) { m.k.schritt(1 / 30); if (m.k.fluege[0]) spur.push({ ...m.k.fluege[0] }); } return { ...m, z, spur, liegt: Object.values(z.boden).filter((b) => b.ding.art === 'stuecke') }; };
  let a = wirf(2.4, -0.15); assert.equal(a.e('durchreiche').length, 1, 'einmal hindurch'); assert.equal(a.e('durchreiche')[0].raum, 's'); assert.equal(a.liegt.length, 1); assert.equal(a.liegt[0].raum, 's', 'die Kartoffel liegt im Gästebereich'); assert.ok(a.liegt[0].x > G.x0 + 0.7 && a.liegt[0].x < G.x1, `vor der Schiene am Boden (${a.liegt[0].x})`);
  const vor = a.spur.filter((f) => f.raum === 'k').at(-1), nach = a.spur.find((f) => f.raum === 's'); assert.ok(Math.abs(nach.x + L.dx - vor.x) < 0.3 && Math.abs(nach.z - vor.z) < 0.2 && Math.abs(nach.y - vor.y) < 0.2, `drüben fliegt sie dort weiter, wo sie hier verschwand (${vor.x} → ${nach.x})`); assert.ok(nach.vx > 3, 'mit vollem Schwung'); assert.ok(a.spur.every((f) => f.raum === 'k' || f.x > G.x0), 'nie hinter der Wand');
  a = wirf(2.4, -2.3); assert.equal(a.e('durchreiche').length, 0, 'neben der Öffnung ist Wand'); assert.ok(a.spur.every((f) => f.raum === 'k') && a.spur.some((f) => f.vx < 0), 'dort prallt es zurück'); assert.ok(a.z.sp.p0.hand?.art === 'stuecke' || a.liegt[0].raum === 'k', 'und landet in der Küche (oder wieder in der Hand)');
  a = wirf(-2.6, -0.15); assert.equal(a.e('durchreiche').length, 0, 'von ganz hinten reicht der Wurf nicht bis zur Durchreiche'); assert.equal(a.liegt[0].raum, 'k');
  const flug = (f) => { const m = rast(1); m.k.plan.gast = 1e9; m.k.plan.car = 1e9; Object.assign(m.k.z.sp.p0, { raum: f.raum === 'k' ? 's' : 'k', x: 0, z: 2 }); m.k.fluege.push({ id: m.k.id(), ding: pommes(), vy: 0, vz: 0, von: 'p0', t: 1, ...f }); const raeume = new Set(); for (let i = 0; i < 90 && m.k.fluege.length; i++) { m.k.schritt(1 / 30); if (m.k.fluege[0]) raeume.add(m.k.fluege[0].raum); } return { ...m, raeume, liegt: Object.values(m.k.z.boden).filter((b) => b.ding.art === 'stuecke') }; };
  a = flug({ raum: 's', x: -3.2, y: L.y[0] - 0.2, z: -0.15, vx: -3 }); assert.equal(a.e('durchreiche').length, 0, 'unter der Öffnung ist die Theke'); assert.equal(a.liegt[0].raum, 's');
  a = flug({ raum: 'k', x: 3.3, y: L.y[1] + 0.05, z: -0.15, vx: 4, vy: 1.2 }); assert.equal(a.e('durchreiche').length, 0, 'über der Öffnung ist Wand'); assert.ok(!a.raeume.has('s')); assert.equal(a.liegt[0].raum, 'k');
  a = flug({ raum: 'k', x: 3.3, y: (L.y[0] + L.y[1]) / 2, z: -0.15, vx: 4 }); assert.equal(a.e('durchreiche').length, 1, 'dazwischen geht es hindurch'); assert.equal(a.liegt[0].raum, 's');
  a = wirf(1.2, -1.2, -NACH_RECHTS, 's'); assert.equal(a.e('durchreiche').length, 0, 'und von der anderen Seite des Gästebereichs reicht es auch nicht'); assert.equal(a.liegt[0].raum, 's');
  a = wirf(-2.9, -0.15, -NACH_RECHTS, 's'); assert.equal(a.e('durchreiche').length, 1, 'aus dem Gästebereich geht es auch zurück in die Küche'); assert.equal(a.e('durchreiche')[0].raum, 'k'); assert.equal(a.liegt[0].raum, 'k'); assert.ok(a.spur.every((f) => f.raum === 's' || (f.x < K.x1 && f.vx < 0.5)), 'und prallt dort nicht an der eigenen Wand zurück');
  amOrt(FINALE); const f = new Kueche({ r: zufall(3), senden: () => {} }); f.beitreten('p0', 'A', 0); f.einstellen({ stufe: 0 }); f.los(); amOrt(f.z.ort); Object.assign(f.z.sp.p0, { raum: 'k', x: RAUM.k.x1 - 1.2, z: 0, hand: pommes() }); f.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); for (let i = 0; i < 90; i++) f.schritt(1 / 30); assert.ok(Object.values(f.z.boden).every((b) => b.raum === 'k'), 'im Finale ist die Wand zu');
});

test('Raststätte: Wen es trifft, an dem prallt es ab, und der ist wütend. Der Strenge geht, der Frohe lacht', () => {
  let a = mitGastAnDurchreiche('streng'); a.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(a.k, 0.5, () => a.e('gasttreffer').length > 0);
  assert.equal(a.e('gasttreffer').length, 1); assert.equal(a.e('gasttreffer')[0].g, a.gast.id); assert.equal(a.gast.fleck.art, 'kartoffel'); assert.equal(a.gast.zustand, 'geht', 'der Strenge geht'); assert.equal(a.e('stern').at(-1).warum, `${a.gast.name} ist gegangen: von einer Kartoffel getroffen`); assert.equal(a.z.gef[a.gast.platz].gast, null, 'sein Platz an der Durchreiche ist frei');
  const f = a.k.fluege[0]; assert.ok(f && f.traf === a.gast.id && f.vx < 0 && f.vy > 1, 'die Kartoffel prallt ab: zurück, woher sie kam'); laufe(a.k, 2, () => !a.k.fluege.length); assert.equal(a.e('gasttreffer').length, 1); const liegt = Object.values(a.z.boden).find((b) => b.ding.art === 'stuecke'); assert.ok(a.s.hand?.art === 'stuecke' || liegt.raum === 'k' || liegt.x < a.gast.x, `sie liegt auf der Seite der Küche, oder der Koch hat sie wieder gefangen (${liegt?.raum} ${liegt?.x})`);
  a = mitGastAnDurchreiche('froh'); a.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(a.k, 0.5, () => a.e('gasttreffer').length > 0); assert.equal(a.gast.zustand, 'wartet'); assert.equal(a.gast.bonus, datenVon('ausfahrt').SAALWURF.bonus); assert.equal(a.e('saalschreck')[0].lacht, true); assert.ok(datenVon('ausfahrt').SAALWURF.lacht.includes(a.aus.filter((m) => m.e === 'sagt').at(-1).text));
  a = mitGastAnDurchreiche('streng'); a.k.zurKasse(a.gast); Object.assign(a.gast, { teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }, tablett: true, zahlt: 20, warten: 5 }); a.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(a.k, 0.5, () => a.e('gasttreffer').length > 0);
  assert.equal(a.e('gasttreffer').length, 1); assert.notEqual(a.gast.zustand, 'geht', 'mit dem Tablett in den Händen läuft keiner davon'); assert.equal(a.gast.abzug, datenVon('ausfahrt').SAALWURF.abzug * 3, 'aber er zahlt weniger'); assert.equal(a.e('stern').length, 0, 'einen Stern kostet das nicht'); assert.ok(datenVon('ausfahrt').SAALWURF.getroffen.stuecke.map((t) => t.replace('{was}', 'eine Kartoffel')).includes(a.aus.filter((m) => m.e === 'sagt').at(-1).text), 'er schimpft');
  a = mitGastAnDurchreiche('streng'); a.k.gehen(a.gast); const sterne = a.z.sterne; a.gast.warten = 5; a.aus.length = 0; a.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(a.k, 0.5, () => a.e('gasttreffer').length > 0);
  assert.equal(a.e('gasttreffer').length, 1, 'auch wer schon geht, kann noch eins abbekommen'); assert.equal(a.z.sterne, sterne, 'das kostet nichts mehr'); assert.equal(a.e('sauer').length, 0);
  a = mitGastAnDurchreiche('streng'); Object.assign(a.gast, { zustand: 'isst', warten: 13 }); a.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(a.k, 0.5, () => a.e('gasttreffer').length > 0); assert.equal(a.gast.zustand, 'geht'); const ort = [a.gast.x, a.gast.z]; laufe(a.k, 2.5); assert.ok(Math.hypot(a.gast.x - ort[0], a.gast.z - ort[1]) > 0.5, 'wer beim Essen getroffen wird und geht, geht gleich und isst nicht erst fertig');
});

test('Raststätte: Auch ein Kollege fliegt durch die Durchreiche, wenn man ihn gut wirft', () => {
  const { k, e } = rast(2), z = k.z; k.plan.gast = 1e9; k.plan.car = 1e9; Object.assign(z.sp.p0, { raum: 'k', x: 1.9, z: -0.15, w: NACH_RECHTS }); Object.assign(z.sp.p1, { raum: 'k', x: 2.3, z: -0.15 });
  k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(z.sp.p1.traeger, 'p0'); k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(k, 4); const o = z.sp.p1;
  assert.equal(e('durchreiche').length, 1); assert.equal(e('durchreiche')[0].person, true); assert.equal(o.raum, 's', 'er liegt im Gästebereich'); assert.ok(o.x > RAUM.s.x0 && o.x < RAUM.s.x1 && !o.fliegt && !o.traeger, `(${o.x} ${o.z})`); assert.ok(frei('s', o.x, o.z, 0.2), 'und nicht in einem Möbel');
  for (const zz of [0.05, 0.3, 0.5, 0.65]) { const m = rast(2), y = m.k.z; m.k.plan.gast = 1e9; m.k.plan.car = 1e9; Object.assign(y.sp.p0, { raum: 'k', x: 2.58, z: zz, w: NACH_RECHTS }); Object.assign(y.sp.p1, { raum: 'k', x: 2.2, z: zz }); m.k.befehl('p0', { t: 'packen', wen: 'p1' }); m.k.befehl('p0', { t: 'wurf', w: NACH_RECHTS }); laufe(m.k, 6);
    assert.equal(m.k.fluege.length, 0, `von ganz vorne (z ${zz}) landet er auf einem Tisch, hüpft einmal und bleibt dann liegen, statt ewig zwischen den Tischen zu hüpfen`); assert.ok(!y.sp.p1.fliegt && y.sp.p1.raum === 's' && frei('s', y.sp.p1.x, y.sp.p1.z, 0.2), `(${y.sp.p1.x} ${y.sp.p1.z})`); assert.ok(m.e('prall').filter((p) => p.theke).length <= 1); }
});

test('Raststätte: Wer keinen freien Platz findet, isst draussen, und sein Teller kommt erst danach durch die Rückgabe in die Spüle', () => {
  const { k, e } = rast(1, 1, 9), z = k.z, robo = new Roboter(k, 'p0', { kennt: true }); for (const t of Object.values(z.tische)) t.gast = 'besetzt';      // an allen Tischen sitzt schon jemand
  const alt = robo.schritt.bind(robo); laufe(k, 150, () => { alt(1 / 30); return e('draussen').length > 0; });
  assert.equal(e('draussen').length, 1); const g = z.gaeste[e('draussen')[0].g], t0 = z.t, vorher = z.gef.spuele.schmutzig; assert.equal(g.zustand, 'geht'); assert.ok(g.mit); assert.equal(g.teller, null); assert.equal(e('zahlt').length, 1); assert.equal(e('rueckgabe').length, 0, 'der Teller ist nicht gleich wieder da (Moritz)');
  laufe(k, 30, () => e('rueckgabe').length > 0); assert.equal(e('rueckgabe').length, 1); assert.ok(z.t - t0 >= datenVon('ausfahrt').ABEND.essen - 0.1, 'erst wenn er gegessen hat'); assert.equal(z.gef.spuele.schmutzig, vorher + 1); assert.equal(e('rueckgabe')[0].name, g.name);
});

test('Raststätte: Einen leeren Teller nimmt der Gast nicht an. Der Teller bleibt auf dem Pass, der Gast geht, der Platz wird frei', () => {
  const { k, aus } = rast(1, 1, 4), z = k.z; laufe(k, 60, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet'));
  const g = Object.values(z.gaeste).find((x) => x.zustand === 'wartet'), s = z.sp.p0, st = STATIONEN[g.platz]; assert.ok(g && amOrt('ausfahrt'));
  Object.assign(s, { x: st.x - 0.75, z: st.z, hand: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [], fertig: true } });
  assert.deepEqual(aktionen(z, s, g.platz).map((a) => a.a), ['reichen', 'abstellen'], 'mit dem fertigen Teller: zuerst reichen'); s.hand.fertig = false; assert.deepEqual(aktionen(z, s, g.platz).map((a) => a.a), ['abstellen', 'reichen']);
  k.befehl('p0', { t: 'tun', z: g.platz, a: 'reichen' }); assert.equal(g.zustand, 'schaut'); assert.ok(g.entsetzt); assert.equal(s.hand, null);
  const frage = aus.find((m) => m.t === 'frage'); assert.ok(frage.entsetzt); k.befehl('p0', { t: 'name', i: (k.fragen.p0.richtig + 1) % 3 });
  assert.equal(g.zustand, 'geht'); assert.ok(z.gef[g.platz].teller, 'der Teller steht wieder auf dem Pass'); assert.equal(z.gef[g.platz].gast, null); assert.equal(z.sterne, 9);
  assert.ok(aus.some((m) => m.e === 'stern' && m.warum.startsWith(g.name)), 'die Meldung nennt den Gast beim Namen, nicht einen Tisch');
});

test('Raststätte: Der Reisecar hupt, dann steigen alle aus und wollen das Tagesmenü; wer keinen Platz findet, steht an', () => {
  let sam = 31; const r = () => ((sam = (sam * 16807) % 2147483647) / 2147483647), aus = [], k = new Kueche({ r, senden: (an, m) => aus.push(m) }), R = {}, z = k.z;
  for (let i = 0; i < 4; i++) { k.beitreten('p' + i, 'K' + i, i); R['p' + i] = new Roboter(k, 'p' + i, { kennt: true }); } k.einstellen({ stufe: 1 }); k.los();
  let hupt = -1, erster = -1, schlange = 0, nebenher = 0; const leute = new Set(), D = datenVon('ausfahrt');
  for (let i = 0; i < 30 * 600 && z.phase === 'abend'; i++) {
    k.schritt(1 / 30); for (const x of Object.values(R)) x.schritt(1 / 30); for (const m of aus.splice(0)) { if (m.t === 'frage') R[Object.keys(R).find((id) => k.fragen[id])]?.frage(m); if (m.e === 'car') { hupt = z.t; assert.equal(m.gericht, 'portion'); assert.equal(m.n, 5); } if (m.e === 'carWeg') assert.ok(m.alle, 'vier Blechköche machen den ganzen Car satt'); if (m.e === 'gast' && z.car && !z.gaeste[m.g].car && z.t > hupt + 1) nebenher++; }
    for (const g of Object.values(z.gaeste)) if (g.car) { if (erster < 0) erster = z.t; leute.add(g.id); assert.equal(g.gericht, 'portion'); assert.equal(g.figur, D.CAR.figur); if (g.zustand === 'ansteht') schlange++; assert.notEqual(g.zustand, 'isst', 'sie essen im Car'); }
  }
  const um = D.CAR.zeiten[1][0]; assert.ok(hupt > um - D.CAR.streuung - 1 && hupt < um + D.CAR.streuung + 1, `er hupt um ${hupt}`); assert.ok(erster - hupt >= D.CAR.vor - 0.1 && erster - hupt < D.CAR.vor + 1, 'so lange hat die Küche Zeit'); assert.equal(leute.size, 5); assert.ok(schlange > 0, 'bei drei Plätzen stehen von fünf Leuten welche an'); assert.equal(nebenher, 0, 'solange der Car da ist, kommt sonst niemand');
  assert.equal(z.phase, 'ende'); assert.equal(z.ende.car, 5); assert.equal(z.car, null);
});

test('Raststätte: Die Kaffeemaschine füllt die Tasse von selbst und läuft über, wenn man sie vergisst', () => {
  const { k, e } = rast(1, 2, 12), z = k.z, s = z.sp.p0; amOrt('ausfahrt'); const m = STATIONEN.kaffee; assert.ok(steht(z, 'kaffee')); k.plan.gast = 1e9; k.plan.car = [];
  Object.assign(s, { x: m.x, z: m.z + 0.8 }); assert.deepEqual(aktionen(z, s, 'kaffee').map((a) => a.a), ['starten']); k.befehl('p0', { t: 'tun', z: 'kaffee', a: 'starten' }); assert.deepEqual(aktionen(z, s, 'kaffee'), [], 'noch fast leer');
  laufe(k, KAFFEE.dauer * 0.95); k.befehl('p0', { t: 'tun', z: 'kaffee', a: 'nehmen' }); assert.equal(s.hand.art, 'kaffee'); assert.ok(s.hand.voll >= KAFFEE.gut[0] && s.hand.voll <= KAFFEE.gut[1], `so voll: ${s.hand.voll}`);
  // ein Gast an der Durchreiche will einen
  const id = k.id(), g = z.gaeste[id] = { id, name: 'Testgast', figur: 'chauffeur', gericht: 'portion', schiene: true, zustand: 'wartet', raum: 's', x: -3.05, z: -1, w: 0, geduld: 50, geduldMax: 100, platz: 'pass1', durst: true, weg: [] }; z.gef.pass1.gast = id;
  Object.assign(s, { x: STATIONEN.pass1.x - 0.75, z: STATIONEN.pass1.z }); assert.deepEqual(aktionen(z, s, 'pass1').map((a) => a.a), ['kaffee']); k.befehl('p0', { t: 'tun', z: 'pass1', a: 'kaffee' });
  assert.equal(s.hand, null); assert.ok(g.glas); assert.equal(g.weingeld, KAFFEE.preis + KAFFEE.trinkgeld); assert.equal(g.geduld, 50 + KAFFEE.geduld); assert.equal(e('eingeschenkt').length, 1);
  Object.assign(s, { x: m.x, z: m.z + 0.8 }); k.befehl('p0', { t: 'tun', z: 'kaffee', a: 'starten' }); laufe(k, KAFFEE.dauer * KAFFEE.ueber + 0.5);
  assert.ok(z.gef.kaffee.ueber); assert.equal(Object.values(z.pfuetzen).filter((p) => p.art === 'kaffee').length, 1); assert.equal(e('kaffeeUeber').length, 1);
  k.befehl('p0', { t: 'tun', z: 'kaffee', a: 'nehmen' }); assert.ok(s.hand.voll > KAFFEE.gut[1]); k.befehl('p0', { t: 'tun', z: 'kaffee', a: 'trinken' }); assert.equal(s.hand, null); assert.ok(s.wach > z.t + KAFFEE.wach - 1);
  const frueh = rast(1, 1, 12); amOrt('ausfahrt'); assert.equal(steht(frueh.k.z, 'kaffee'), false, 'in der ersten Schicht ist die Maschine noch kaputt'); assert.deepEqual(aktionen(frueh.k.z, frueh.k.z.sp.p0, 'kaffee'), []); assert.equal(steht(frueh.k.z, 'wurst'), false);
});

test('Raststätte: Gekaufte Geräte zählen nur, wo sie einen Platz haben', () => {
  const { k } = rast(1, 1, 3), z = k.z; k.ausstatten({ besitz: ['wecker', 'spender', 'schneider', 'spueler', 'fritteuse'] });
  assert.ok(hatGeraet(z, 'wecker') && hatGeraet(z, 'spender')); assert.ok(!hatGeraet(z, 'schneider') && !hatGeraet(z, 'spueler') && !hatGeraet(z, 'fritteuse'));
  amOrt('ausfahrt'); assert.ok(steht(z, 'fritteuse') && steht(z, 'fritteuse2'), 'die zwei Fritteusen der Raststätte gehören zum Haus');
  const fein = new Kueche({ senden() {} }); fein.beitreten('a', 'A', 0); fein.ausstatten({ besitz: ['schneider'] }); assert.ok(hatGeraet(fein.z, 'schneider')); assert.ok(!steht(fein.z, 'fritteuse'), 'im Finale muss man die Fritteuse kaufen');
});

for (const n of [1, 2, 3, 4]) for (const schicht of [1, 2]) for (const samen of [101, 2055]) test(`Raststätte: ${n} Blechkoch/-köche, Schicht ${schicht}, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: schicht }); assert.equal(k.z.ort, 'ausfahrt'); assert.equal(k.z.abend, schicht);
  assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', '));
  assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false); assert.ok(ende.bedient >= [0, 7, 11, 13, 13][n], `bedient: ${ende.bedient}`); assert.ok(ende.gegangen <= 1, `gegangen: ${ende.gegangen}`);
  assert.equal(ende.car, datenVon('ausfahrt').CAR.leute[n] * schicht, 'alle aus dem Reisecar wurden satt'); assert.equal(ende.weiter, null, 'die Chilbi gehört ihnen noch nicht: Sie bleiben hier');
});

test('Raststätte: Auch wer zum ersten Mal kocht, bringt beide Schichten allein zu Ende', () => {
  for (const schicht of [1, 2]) { const { k, hang, ende } = spiele(1, 1, 77 + schicht, Anfaenger, { stufe: schicht }); assert.deepEqual(hang, []); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false, 'die Raststätte bleibt offen'); assert.ok(ende.bedient >= 5 && ende.sterne >= 6, `bedient ${ende.bedient}, Sterne ${ende.sterne}`); }
});

test('Laufbahn: Sie beginnt an der Raststätte, zieht nach der letzten Schicht weiter, sobald der nächste Ort bezahlt ist, und wiederholt eine Schicht, die mit null Sternen endet', () => {
  const aus = [], k = new Kueche({ r: zufall(8), senden: (an, m) => aus.push(m) }), z = k.z; k.beitreten('a', 'A', 0); k.beitreten('b', 'B', 1);
  assert.equal(z.ort, FINALE); assert.equal(z.stufe, 0, 'ohne Angabe: freies Spiel im Finale');
  k.einstellen({ stufe: 1 }); assert.deepEqual([z.ort, z.abend, z.stufe], ['ausfahrt', 1, 1]); assert.ok(aus.some((m) => m.t === 'alles' && m.z.ort === 'ausfahrt'), 'alle erfahren vom Umzug');
  amOrt('ausfahrt'); for (const s of Object.values(z.sp)) { assert.equal(s.raum, 'k'); assert.ok(frei('k', s.x, s.z, 0.27), 'nach dem Umzug steht niemand in den Möbeln'); }
  k.befehl('a', { t: 'start' }); assert.equal(z.phase, 'abend', 'an der Raststätte gibt es keine Überraschungskarten'); k.beenden(true); assert.equal(z.ende.weiter, null);
  k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], ['ausfahrt', 1, 1], 'geschlossen: dieselbe Schicht noch einmal'); k.beenden(false); assert.equal(z.ende.weiter, null); assert.equal(z.ende.ort, 'ausfahrt');
  k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], ['ausfahrt', 2, 2]); k.beenden(false);
  assert.equal(z.ende.weiter, null, 'der nächste Ort ist noch nicht bezahlt'); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], ['ausfahrt', 3, 2], 'also bleibt man, wo man ist');
  const dann = naechsteStufe(2), wo = stufe(dann); k.ausstatten({ bezahlt: [wo.ort] }); k.beenden(false); assert.equal(z.ende.weiter, wo.ort, 'die Zeitung weiss, wohin es geht'); assert.equal(ORTE[wo.ort].gebaut, true);
  k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], [wo.ort, 1, dann]); amOrt(z.ort); for (const s of Object.values(z.sp)) assert.ok(s.x >= RAUM.k.x0 && s.x <= RAUM.k.x1 && frei('k', s.x, s.z, 0.27));
  amOrt(FINALE);
});

test('Laufbahn: Orte, die es noch nicht gibt, werden übersprungen; im freien Spiel bleibt man, wo man ist', () => {
  for (let n = 0; n < 16; n++) { const m = naechsteStufe(n); assert.ok(m > n && ORTE[stufe(m).ort].gebaut); for (let i = n + 1; i < m; i++) assert.ok(!ORTE[stufe(i).ort].gebaut); }
  const k = new Kueche({ senden() {} }), z = k.z; k.beitreten('a', 'A', 0);
  const luecke = LEITER.findIndex((o) => !o.gebaut); if (luecke >= 0) { const n = LEITER.slice(0, luecke).reduce((a, o) => a + o.abende, 0) + 1; k.einstellen({ stufe: n }); assert.equal(z.stufe, naechsteStufe(n - 1)); assert.ok(ORTE[z.ort].gebaut); }
  k.einstellen({ ort: FINALE, abend: 5 }); assert.deepEqual([z.ort, z.abend, z.stufe], [FINALE, 5, 0]); k.beenden(false); k.befehl('a', { t: 'start' }); assert.deepEqual([z.ort, z.abend, z.stufe], [FINALE, 6, 0]);
  const frisch = new Kueche({ senden() {} }); frisch.einstellen({ ort: 'gibtesnicht', abend: 3 }); assert.deepEqual([frisch.z.ort, frisch.z.abend], [FINALE, 3]); frisch.einstellen({ ort: 'ausfahrt', abend: 2 }); assert.deepEqual([frisch.z.ort, frisch.z.abend, frisch.z.stufe], ['ausfahrt', 2, 0], 'freies Spiel an einem gebauten Ort');
  frisch.einstellen({ stufe: 99999 }); assert.equal(frisch.z.ort, FINALE); assert.ok(frisch.z.stufe <= 999);
});

test('Wer dazukommt, steht nie auf einem Kollegen, egal welche Farben gewählt sind', () => {
  for (const ort of [FINALE, 'ausfahrt']) for (const farben of [[1, 2], [3, 3, 0], [2, 0, 1, 3]]) {
    const k = new Kueche({ r: zufall(3), senden() {} }); k.einstellen({ ort }); farben.forEach((f, i) => k.beitreten('p' + i, 'Koch ' + i, f)); amOrt(ort); const sp = Object.values(k.z.sp);
    for (const a of sp) { assert.ok(frei('k', a.x, a.z, 0.27), `${ort}: niemand steht in den Möbeln`); for (const b of sp) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.6, `${ort} mit Farben ${farben}: ${a.name} und ${b.name} stehen am selben Fleck`); }
  }
  amOrt(FINALE);
});

test('Zwei Küchen an verschiedenen Orten stören sich nicht', () => {
  const a = new Kueche({ r: zufall(5), senden() {} }), b = new Kueche({ r: zufall(5), senden() {} }); a.beitreten('x', 'X', 0); b.beitreten('y', 'Y', 0); a.einstellen({ stufe: 1 }); a.los(); b.z.abend = 2; b.los(); b.plan.kontrolle = b.plan.hummer = 1e9;
  for (let i = 0; i < 30 * 120; i++) { a.schritt(1 / 30); b.schritt(1 / 30); }
  for (const g of Object.values(a.z.gaeste)) assert.equal(GERICHTE[g.gericht].ort, 'ausfahrt'); for (const g of Object.values(b.z.gaeste)) { assert.equal(GERICHTE[g.gericht].ort, undefined); assert.ok(g.tisch); }
  assert.ok(Object.keys(a.z.gaeste).length + Object.keys(b.z.gaeste).length >= 2); assert.ok(a.z.gef.fritteuse2 && !b.z.gef.fritteuse2 && b.z.gef.topf && !a.z.gef.topf);
});

test('Raststätte: Mit einer Kelle Kartoffelsalat in der Hand auf den Tellerstapel: Man hat einen Teller mit dem Salat in der Hand, wie beim Fleisch (Moritz)', () => {
  const k = new Kueche({ senden() {} }); k.einstellen({ ort: 'ausfahrt', stufe: 2 }); k.beitreten('p0', 'Test 1', 0); k.befehl('p0', { t: 'start' }); const z = k.z, s = z.sp.p0;
  const geh = (id) => { const st = STATIONEN[id]; Object.assign(s, { raum: st.raum, x: st.x, z: st.z + 0.6 }); }, stapel = Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'teller');
  geh('kartoffelsalat'); k.befehl('p0', { t: 'tun', z: 'kartoffelsalat', a: 'nehmen' }); assert.deepEqual(s.hand?.teile.map((t) => t.z), ['kartoffelsalat']);
  geh(stapel); assert.ok(aktionen(z, s, stapel).some((a) => a.a === 'auflegen')); const n = z.stapel; k.befehl('p0', { t: 'tun', z: stapel, a: 'auflegen' });
  assert.equal(s.hand?.art, 'teller'); assert.deepEqual(s.hand.teile.map((t) => t.z), ['kartoffelsalat']); assert.equal(z.stapel, n - 1);
  s.hand = { art: 'stuecke', teile: [neuesStueck(1e6 + 7, 'wurst', 0)] }; assert.ok(!aktionen(z, s, stapel).some((a) => a.a === 'auflegen'), 'eine rohe Wurst gehört zuerst in die Pfanne');
});
