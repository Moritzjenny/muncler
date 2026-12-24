// Formen, Garen, was der Gast sieht, Grundriss, Werfen
import test from 'node:test';
import assert from 'node:assert/strict';
import { neuesStueck, koerper, zerteilen, SORTEN, drehungUm } from '../src/gemeinsam/form.js';
import { ZUTATEN, GERICHTE, MAKEL } from '../src/gemeinsam/daten.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { STATIONEN, RAUM, HINDERNISSE, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, bestesZiel, packbar } from '../src/gemeinsam/aktionen.js';
import { Kueche } from '../src/gemeinsam/kueche.js';

const ruhig = (r = 0.5) => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647) * 0.999 + 0 * r; };
const neu = (n = 1) => { const aus = [], k = new Kueche({ r: ruhig(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.befehl('p0', { t: 'start' }); for (const s of Object.values(k.z.sp)) { s.raum = 'k'; s.x = 2.4; s.z = 1 + Math.random() * 0; } return { k, aus, z: k.z }; };
const hin = (k, id, x, z, w = 0, raum = 'k') => Object.assign(k.z.sp[id], { raum, x, z, w });

test('Ein Schnitt teilt das Volumen, nichts geht verloren', () => {
  for (const z in SORTEN) for (let v = 0; v < SORTEN[z]; v++) {
    const st = neuesStueck(1, z, v); st.p = [0, 0.05, 0]; const ganz = koerper(st).volumen; assert.ok(ganz > 0, z);
    for (const [w, d] of [[0, 0], [0.7, 0.01], [1.5, -0.01]]) { const t = zerteilen(st, [Math.cos(w), 0, Math.sin(w)], d); assert.ok(t, `${z} ${v} lässt sich schneiden`); const summe = koerper(t[0]).volumen + koerper(t[1]).volumen; assert.ok(Math.abs(summe - ganz) < ganz * 0.02, `${z}: ${summe} statt ${ganz}`); }
  }
});
test('Dünne Scheiben werden schneller gar und dunkel als dicke Brocken', () => {
  const { k, z } = neu(); const [duenn, dick] = zerteilen(neuesStueck(1, 'steak', 3), [1, 0, 0], -0.055); duenn.i = 2000001; dick.i = 2000002; const d = koerper(duenn), e = koerper(dick); assert.ok(d.dicke < e.dicke);
  z.gef.pfanne1.teile = [duenn, dick]; for (let i = 0; i < 30 * 12; i++) k.schritt(1 / 30); const [a, b] = z.gef.pfanne1.teile; assert.ok(a.k > b.k * 1.15, `dünn ${a.k} dick ${b.k}`);
});
test('Vergessenes Fleisch fängt Feuer, der Löscher hilft', () => {
  const { k, z, aus } = neu(); z.gef.pfanne1.teile = [neuesStueck(1, 'steak', 0)]; z.gef.pfanne1.hitze = 3; for (let i = 0; i < 30 * 70 && !z.gef.pfanne1.feuer; i++) k.schritt(1 / 30); assert.ok(z.gef.pfanne1.feuer > 0, 'brennt'); assert.ok(aus.some((m) => m.t === 'e' && JSON.stringify(m).includes('feuer')));
  z.sp.p0.hand = { art: 'loescher' }; hin(k, 'p0', -1.65, -2.2, Math.PI); for (let i = 0; i < 200 && z.gef.pfanne1.feuer > 0; i++) { k.befehl('p0', { t: 'tun', z: 'pfanne1', a: 'loeschen' }); for (let j = 0; j < 5; j++) k.schritt(1 / 30); } assert.equal(z.gef.pfanne1.feuer, 0, 'gelöscht');
});
test('Es zählt nur, was der Gast sieht: Sauce und Umdrehen verstecken Verbranntes', () => {
  const st = neuesStueck(1, 'steak', 1); Object.assign(st, { k: 0.9, b: [0.8, 0.8, 1.9, 0.8, 0.8, 0.8], p: [0, 0.03, 0] }); const kart = [0, 1].map((i) => Object.assign(neuesStueck(5 + i, 'kartoffel', 0), { k: 1, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7], p: [0.14 * (i ? 1 : -1), 0.045, 0.12] })), t = { art: 'teller', teile: [st, ...kart], sauce: [], gruen: [], salz: 20 };
  const offen = makel(t, 'steak_kartoffel').filter((m) => m.art === 'verbrannt' || m.art === 'schwarz' || /verbr/.test(MAKEL[m.art]?.was || '')); assert.ok(offen.some((m) => m.sichtbar), JSON.stringify(makel(t, 'steak_kartoffel')));
  for (let x = -110; x <= 110; x += 14) for (let z = -80; z <= 80; z += 14) t.sauce.push([x, 62, z, 22]); const zu = makel(t, 'steak_kartoffel').filter((m) => offen.some((o) => o.art === m.art && o.z === m.z)); assert.ok(zu.every((m) => !m.sichtbar), 'unter der Sauce: ' + JSON.stringify(zu));
});
test('Nirgends bleibt jemand in einem Möbel oder in der Wand stecken', () => {
  for (const raum of ['k', 's']) { const w = RAUM[raum]; for (let x = w.x0; x <= w.x1; x += 0.11) for (let z = w.z0; z <= w.z1; z += 0.11) { const p = freihalten(raum, { x, z }); freihalten(raum, p); assert.ok(p.x >= w.x0 + 0.26 && p.x <= w.x1 - 0.26 && p.z >= w.z0 + 0.26 && p.z <= w.z1 - 0.26); for (const [a, b, c, d] of HINDERNISSE[raum].eckig) assert.ok(!(p.x > a + 0.02 && p.x < c - 0.02 && p.z > b + 0.02 && p.z < d - 0.02), `${raum} ${x.toFixed(2)},${z.toFixed(2)} landet im Möbel bei ${p.x.toFixed(2)},${p.z.toFixed(2)}`); } }
});
test('Jede Station ist von einem freien Platz aus erreichbar', () => {
  const { k, z } = neu(); for (const id in STATIONEN) { const st = STATIONEN[id]; let ok = false; for (let a = 0; a < 6.28 && !ok; a += 0.2) for (const d of [0.5, 0.7, 0.9]) { const p = freihalten(st.raum, { x: st.x + Math.cos(a) * d, z: st.z + Math.sin(a) * d }); if (Math.hypot(p.x - st.x, p.z - st.z) < 1.05) ok = true; } assert.ok(ok, id); } void z; void k;
});
test('Kollegen packen, werfen, landen', () => {
  const { k, z } = neu(2); hin(k, 'p0', 2.2, 1.6, 0); hin(k, 'p1', 2.2, 2.15, 0); assert.equal(packbar(z, z.sp.p0)?.wen, 'p1'); k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(z.sp.p1.traeger, 'p0'); k.befehl('p0', { t: 'wurf', w: Math.PI }); assert.ok(!z.sp.p0.hand); for (let i = 0; i < 30 * 5; i++) k.schritt(1 / 30); assert.ok(!z.sp.p1.fliegt && !z.sp.p1.traeger && !(z.sp.p1.liegt > 0)); assert.ok(z.sp.p1.z < 1.6, `geflogen bis ${z.sp.p1.z}`);
});
test('Wer getragen wird, kann sich freizappeln', () => {
  const { k, z } = neu(2); hin(k, 'p0', 2.2, 1.6, 0); hin(k, 'p1', 2.2, 2.15, 0); k.befehl('p0', { t: 'packen', wen: 'p1' }); for (let i = 0; i < 12; i++) { k.befehl('p1', { t: 'zappeln' }); for (let j = 0; j < 4; j++) k.schritt(1 / 30); } assert.ok(!z.sp.p1.traeger && !z.sp.p0.hand);
});
test('Unsinnige Wünsche ändern nichts und werfen nichts um', () => {
  const { k, z } = neu(1), vorher = Object.keys(z).join(); const boese = [null, 1, 'x', [], {}, { t: 'tun' }, { t: 'tun', z: '__proto__', a: 'nehmen' }, { t: 'tun', z: 'constructor', a: 'x' }, { t: 'stand', z: 'brett1', teile: 'x' }, { t: 'stand', z: 'brett1', teile: [{ i: -1 }] }, { t: 'o', x: NaN, z: 1 / 0 }, { t: 'o', r: 'zz', x: 1, z: 1 }, { t: 'mini', z: 'topf', an: true }, { t: 'wurf', w: 'hoch' }, { t: 'packen', wen: 'p0' }, { t: 'packen', gast: 'toString' }, { t: 'name', i: 99 }, { t: 'weg', i: 3, x: 1e9, zz: -1e9 }, { t: 'hitze', z: 'pfanne1', s: 99 }, { t: 'ruf', i: -4 }, { t: 'rempeln', wen: 'valueOf' }, { t: 'sauber', teile: {} }, { t: 'toString' }];
  for (const m of boese) assert.doesNotThrow(() => k.befehl('p0', m), JSON.stringify(m)); k.befehl('gibtsnicht', { t: 'tuer' }); for (let i = 0; i < 60; i++) k.schritt(1 / 30); assert.equal(Object.keys(z).join(), vorher); assert.ok(Number.isFinite(z.sp.p0.x) && Number.isFinite(z.sp.p0.z)); assert.ok([1, 2, 3].includes(z.gef.pfanne1.hitze)); JSON.stringify(z);
});
test('Ich-Sicht: Es zählt, wohin man schaut', () => {
  const { k, z } = neu(2), s = z.sp.p0, st = STATIONEN.zwiebel, kiste = STATIONEN.kartoffel;
  // mit dem Rücken zur Kiste: Von oben gesehen reicht die Nähe, in der Ich-Sicht nicht
  hin(k, 'p0', st.x + 0.75, st.z, Math.PI / 2); assert.equal(bestesZiel(z, s)?.id, 'zwiebel'); assert.equal(bestesZiel(z, s, true), null);
  hin(k, 'p0', st.x + 0.75, st.z, -Math.PI / 2); assert.equal(bestesZiel(z, s, true)?.id, 'zwiebel'); hin(k, 'p0', kiste.x + 0.75, kiste.z, -Math.PI / 2); assert.equal(bestesZiel(z, s, true)?.id, 'kartoffel');
  // zwischen zwei Pfannen gewinnt die, auf die man schaut, auch wenn die andere näher liegt
  k.befehl('p0', { t: 'tun', z: 'kartoffel', a: 'nehmen' }); assert.equal(s.hand?.art, 'stuecke');
  const a = STATIONEN.pfanne1, b = STATIONEN.pfanne2, x = a.x + (b.x - a.x) * 0.42, zz = a.z + 0.95; hin(k, 'p0', x, zz, Math.atan2(b.x - x, b.z - zz)); assert.equal(bestesZiel(z, s, true)?.id, 'pfanne2'); hin(k, 'p0', x, zz, Math.atan2(a.x - x, a.z - zz)); assert.equal(bestesZiel(z, s, true)?.id, 'pfanne1');
  // Kollegen packt man nur, wenn man sie ansieht
  s.hand = null; hin(k, 'p0', 0, 2.2, 0); hin(k, 'p1', 0.5, 1.9, 0); assert.equal(packbar(z, s)?.wen, 'p1'); assert.equal(packbar(z, s, true), null); hin(k, 'p0', 0, 2.2, Math.atan2(0.5, -0.3)); assert.equal(packbar(z, s, true)?.wen, 'p1');
});
test('Alle Gerichte bestehen aus bekannten Zutaten', () => { for (const g of Object.values(GERICHTE)) for (const t of g.teile) assert.ok(ZUTATEN[t.z], t.z); void aktionen; void bestesZiel; void drehungUm; });
// Der Code steht in langen Zeilen. Ein Kommentar mitten in so einer Zeile schaltet alles dahinter stumm aus, ohne dass etwas abstürzt
// (so sah man in der Ich-Sicht einmal nicht mehr vom Boden hoch). Darum: Nach «//» darf kein Code mehr kommen.
test('Kein Kommentar verschluckt den Rest seiner Zeile', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), aus = [];
  for (const ordner of ['src/gemeinsam', 'src/gemeinsam/orte', 'src/gemeinsam/proben', 'src/spiel', 'src/spiel/proben', 'src/spiel/edel', 'src/spiel/orte', 'src/spiel/orte/lager', 'src/spiel/orte/ausfahrt', 'src/spiel/orte/chilbi', 'src/spiel/orte/mensa', 'src/spiel/orte/ochsen', 'src/spiel/orte/huette', 'src/spiel/orte/hochzeit', 'src/spiel/orte/zug', 'raum', 'server', 'scripts', 'test', 'test/hilfe', 'test/browser']) for (const f of readdirSync(new URL(`../${ordner}/`, import.meta.url))) {
    if (!/\.m?js$/.test(f)) continue; readFileSync(new URL(`../${ordner}/${f}`, import.meta.url), 'utf8').split('\n').forEach((zeile, i) => { const k = zeile.match(/[;{}]\s+\/\/ (.*)$/); if (k && /[;)] (const|let|return|break;|continue;|case '|else |if \(|for \(|this\.[A-Za-z.]+ ?[-+*]?= |[A-Za-z_.]+\(|[A-Za-z_.[\]]+ [-+*]?= )/.test(k[1])) aus.push(`${ordner}/${f}:${i + 1}`); });
  }
  assert.deepEqual(aus, []);
});
test('Ich-Sicht: Der Kopf folgt dem Blick, und das sehen die anderen', () => {
  const { k, aus } = neu(2), kopf = () => { aus.length = 0; for (let i = 0; i < 12; i++) k.schritt(1 / 30); return aus.filter((m) => m.t === 'l').at(-1).sp.find(([id]) => id === 'p0')[7]; };
  k.befehl('p0', { t: 'o', r: 'k', x: 2.4, z: 1, w: 0, g: 0, n: 0.63 }); assert.ok(Math.abs(kopf() - 0.65) < 0.03);
  k.befehl('p0', { t: 'o', r: 'k', x: 2.4, z: 1, w: 0, g: 0, n: -99 }); assert.equal(kopf(), -1.3); k.befehl('p0', { t: 'o', r: 'k', x: 2.4, z: 1, w: 0, g: 0, n: 'hoch' }); assert.equal(kopf(), 0); k.befehl('p0', { t: 'o', r: 'k', x: 2.4, z: 1, w: 0, g: 0 }); assert.equal(kopf(), 0);
});
test('Ich-Sicht: Wer hinter der Insel schneidet, dem fällt das Stück auch dort hinunter', () => {
  const { k, z } = neu(1), s = z.sp.p0; s.x = -1.08; s.z = -0.1; s.hand = { art: 'stuecke', teile: [neuesStueck(1, 'kartoffel', 0)] }; k.befehl('p0', { t: 'tun', z: 'brett1', a: 'ablegen' }); k.befehl('p0', { t: 'tun', z: 'brett1', a: 'mini' }); assert.equal(s.mini, 'brett1');
  k.befehl('p0', { t: 'weg', i: 1, x: 0, zz: -0.8 }); const b = Object.values(z.boden)[0]; assert.ok(b && b.z < STATIONEN.brett1.z - 0.4, JSON.stringify(b && [b.x, b.z])); assert.equal(z.gef.brett1.teile.length, 0);
});
