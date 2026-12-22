// Die Physik der Minispiele: Wer ein Stück in der Pfanne wendet, will, dass danach eine andere Seite unten liegt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ladeRapier } from './hilfe/rapier.mjs';
import { neuesStueck, zerteilen, dreheZurueck, drehe, braeunen, braunVon, koerper, ecken } from '../src/gemeinsam/form.js';
import { bratStand } from '../src/gemeinsam/hinweis.js';
import { GAR } from '../src/gemeinsam/daten.js';

const { Physik, setzen, setzenNebenan, setzerStarten } = await ladeRapier(), unten = (t) => dreheZurueck(t.q, [0, -1, 0]);
/** Die Physik würfelt (Schwung beim Wenden, Beben). Hier würfelt sie mit festem Samen: Sonst fiele eine Prüfung, die «fast immer» verlangt, etwa jedes zwölfte Mal knapp durch, ohne dass sich etwas geändert hat. Andere Würfe ansehen: SAMEN=7 node --test test/physik.test.mjs */
const wuerfle = (samen) => { let s = samen; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; };
performance.now = () => 0;      // Und die Uhr steht still: Auf einem langsamen Rechner rechnet die Physik gröber und probiert beim Wenden weniger Würfe durch. Ist dieser Rechner gerade beschäftigt, fiele die Prüfung sonst manchmal durch
/** Schwerpunkt eines Stücks im Gefäss. t.p ist nur der Ursprung der ganzen Zutat: Bei einer Scheibe vom Rand liegt er weit daneben */
const mitte = (t) => { const c = drehe(t.q, koerper(t).mitte); return [t.p[0] + c[0], t.p[1] + c[1], t.p[2] + c[2]]; };
/** Schneidet eine Zutat und lässt die Stücke in die Pfanne fallen */
function pfanne(z, schnitte, v) {
  let l = [neuesStueck(1, z, v % 3)]; for (const [w, d] of schnitte) l = l.flatMap((t) => zerteilen(t, [Math.cos(w + v * 0.07), 0, Math.sin(w + v * 0.07)], d + 0.002) || [t]); l = l.map((t, i) => ({ ...t, i: i + 1, p: [Math.sin(v + i * 2) * 0.09, 0.05, Math.cos(v * 2 + i) * 0.09] }));
  for (const a of setzen('pfanne', l)) Object.assign(l.find((t) => t.i === a.i), { p: a.p, q: a.q }); const w = new Physik('pfanne'); for (const t of l) w.dazu(t, { reibung: 0.4, sprung: 0.05 }); for (let i = 0; i < 20; i++) w.schritt(1 / 60); return { w, l };
}
for (const [name, z, schnitte, mind] of [['Kartoffelviertel', 'kartoffel', [[0, 0], [Math.PI / 2, 0]], 0.93], ['Kartoffelscheiben', 'kartoffel', [[0, 0], [0, 0.04], [0, -0.04]], 0.8], ['Steak', 'steak', [], 1]]) test(`Wenden heisst wenden: ${name}`, () => {
  wuerfle(+process.env.SAMEN || 2026); let gut = 0, alle = 0, draussen = 0;
  for (let v = 0; v < 16; v++) { const { w, l } = pfanne(z, schnitte, v); for (const t of l) braeunen(t.b, unten(t), 0.8);
    for (const t of l) { if (!['wenden', 'eilt'].includes(bratStand(t))) continue; w.wenden(w.koerper.get(t.i)); for (let i = 0; i < 66; i++) w.schritt(1 / 60); alle++; if (braunVon(t.b, unten(t)) < GAR.wenden) gut++; const m = mitte(t); if (Math.hypot(m[0], m[2]) > 0.4 || m[1] < -0.004) draussen++; } w.frei(); }
  if (process.env.SAMEN) console.log(`SAMEN ${process.env.SAMEN} ${name}: ${gut}/${alle} = ${(gut / alle).toFixed(3)} (mind. ${mind}), draussen ${draussen}`); assert.ok(alle >= 14, `gewendet: ${alle}`); assert.ok(gut / alle >= mind, `${gut} von ${alle} Stücken liegen auf einer helleren Seite`); assert.ok(draussen <= 1, `aus der Pfanne gefallen: ${draussen}`);
});

// Das Steak fiel manchmal durch die Pfanne: Ihr Rand war in der Physik ein dünnes Blech weiter innen als der sichtbare, und breite Stücke drückten sich hindurch.
/** Tiefste Ecke eines Stücks über dem Pfannenboden. Was über dem Rand hängt, zählt nicht */
const tiefste = (t) => { let m = 9; const E = ecken(koerper(t)); for (let j = 0; j < E.length; j += 3) { const c = drehe(t.q, [E[j], E[j + 1], E[j + 2]]); if (Math.hypot(t.p[0] + c[0], t.p[2] + c[2]) < 0.23) m = Math.min(m, t.p[1] + c[1]); } return m; };
test('Nichts fällt durch den Pfannenboden, und nichts bleibt darin stecken', () => {
  let durch = 0, steckt = 0, alle = 0;
  for (const [z, schnitte] of [['steak', []], ['steak', [[0, 0]]], ['kartoffel', [[0, 0], [Math.PI / 2, 0]]]]) for (let v = 0; v < 5; v++) {
    const { w, l } = pfanne(z, schnitte, v); let zeit = 0;
    // nach jedem Schritt: Liegt der Schwerpunkt eines Stücks unter dem Boden der Pfanne (dort, wo sie gerade ist)?
    const rechne = (n, vor) => { for (let i = 0; i < n; i++) { w.schritt(1 / 60, vor); const o = w.fest.translation(); for (const t of l) { const m = mitte(t); if (Math.hypot(m[0] - o.x, m[2] - o.z) < 0.24 && m[1] - o.y < -0.004) durch++; } } };
    for (const t of l) { w.wenden(w.koerper.get(t.i)); rechne(40); }
    for (const e of w.koerper.values()) { const p = e.b.translation(); e.b.setLinvel({ x: -p.x * 0.7, y: 2.6, z: -p.z * 0.7 }, true); e.b.setAngvel({ x: -11, y: 1, z: 3 }, true); } rechne(70);      // schwenken
    rechne(50, (h) => { zeit += h; w.fest.setNextKinematicTranslation({ x: Math.sin(zeit * 13) * 0.13 * Math.max(0, 1 - zeit / 0.8), y: 0, z: 0 }); }); rechne(60, () => w.fest.setNextKinematicTranslation({ x: 0, y: 0, z: 0 }));      // rütteln, dann Ruhe
    for (const t of l) { const m = mitte(t); if (Math.hypot(m[0], m[2]) > 0.23 || m[1] < -0.004) continue; alle++; if (tiefste(t) < -0.006) steckt++; } w.frei();
  }
  assert.equal(durch, 0, `Schwerpunkt unter dem Pfannenboden: ${durch} Mal`); assert.ok(alle >= 20, `noch in der Pfanne: ${alle}`); assert.equal(steckt, 0, `${steckt} von ${alle} Stücken stecken mit einer Ecke im Boden`);
});

// Ablegen rechnet im Browser ein eigener Thread (setzer.js): Es soll nichts stocken. Fehlt er oder fällt er aus, muss trotzdem dasselbe herauskommen.
test('Ablegen im eigenen Thread: gleiches Ergebnis mit Thread, ohne Thread und wenn er mittendrin ausfällt', async () => {
  const l = [0, 1, 2].map((i) => ({ ...neuesStueck(i + 1, 'kartoffel', i), p: [i * 0.08 - 0.08, 0.05, 0] })), soll = setzen('teller', l), gleich = (ist, wie) => assert.deepEqual(ist, soll, wie), post = []; let thread = null;
  gleich(await setzenNebenan('teller', l), 'ohne Thread');
  globalThis.Worker = class { constructor(adresse) { this.adresse = adresse; thread = this; } postMessage(m) { post.push(structuredClone(m)); } terminate() { this.aus = true; } };
  try {
    setzerStarten('/setzer.js', '/physik.js'); assert.equal(thread.adresse, '/setzer.js'); assert.ok(post[0].probe && post[0].physik === '/physik.js', 'übt einmal, sobald er da ist');
    // Zwei Bitten, die zweite wird zuerst beantwortet: Jede bekommt ihre eigene Antwort
    const a = setzenNebenan('teller', l), b = setzenNebenan('teller', l, l.slice(2)), rechne = (m) => ({ nr: m.nr, lagen: setzen(m.art, m.teile, m.teile.filter((t) => m.neu.includes(t.i))) });
    assert.deepEqual(post[2].neu, [3]); assert.equal(typeof post[1].welt.g, 'number', 'Mond, Zug und Kurve gelten auch dort'); thread.onmessage({ data: rechne(post[2]) }); thread.onmessage({ data: rechne(post[1]) }); gleich(await a, 'mit Thread'); assert.deepEqual(await b, setzen('teller', l, l.slice(2)));
    const c = setzenNebenan('teller', l); thread.onerror(new Error('Probe')); gleich(await c, 'fällt mittendrin aus'); assert.ok(thread.aus); const n = post.length; gleich(await setzenNebenan('teller', l), 'danach'); assert.equal(post.length, n, 'der tote Thread wird nicht mehr gefragt');
    setzerStarten('/setzer.js', '/physik.js'); const d = setzenNebenan('teller', l); thread.onmessage({ data: { nr: post.at(-1).nr, fehler: 'Probe' } }); gleich(await d, 'meldet einen Fehler');
  } finally { delete globalThis.Worker; }
});
