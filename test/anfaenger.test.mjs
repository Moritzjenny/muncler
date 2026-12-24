// Der erste Abend soll machbar und verständlich sein: Sterne gibt und nimmt nur der Gast, jede Meldung sagt warum, und Kartoffeln lassen Zeit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { ABEND, GAR } from '../src/gemeinsam/daten.js';
import { neuesStueck, zerteilen, drehMal, drehungUm } from '../src/gemeinsam/form.js';
import { bratStand, allesGar } from '../src/gemeinsam/hinweis.js';
import { Anfaenger } from './hilfe/roboter.mjs';
import { spiele } from './hilfe/abende.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, lauf = (k, sek, fn) => { for (let i = 0; i < sek * 30; i++) { k.schritt(1 / 30); fn?.(i / 30); } };
function kueche(n = 1) {
  const aus = [], k = new Kueche({ r: zufall(7), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('abcd'[i], 'Koch ' + i, i); k.befehl('a', { t: 'start' }); k.plan.kontrolle = k.plan.hummer = 1e9; aus.length = 0;
  return { k, z: k.z, s: k.z.sp.a, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was) };
}
/** Ein Gast sitzt am Tisch und will bestellen: hier immer das Steak Muncler, sonst zieht der Abend seine Karte selbst */
function gast(k) { k.z.karte = ['steak_kartoffel']; k.plan.gast = 0; k.schritt(1 / 30); k.plan.gast = 1e9; const g = Object.values(k.z.gaeste)[0]; for (let i = 0; i < 900 && g.zustand !== 'bestellen'; i++) k.schritt(1 / 30); return g; }
function viertel(z = 'kartoffel', v = 0) { let l = [neuesStueck(1, z, v)]; for (const w of [0, Math.PI / 2]) l = l.flatMap((s) => zerteilen(s, [Math.cos(w), 0, Math.sin(w)], 0.002) || [s]); return l.map((s, i) => ({ ...s, i: 100 + i, p: [(i % 2 ? 1 : -1) * 0.06, 0.03, (i > 1 ? 1 : -1) * 0.06] })); }

test('Beim Anrichten geht nie ein Stern verloren, erst wenn der Gast den Teller sieht, und dann steht da, warum', () => {
  const { k, z, s, e } = kueche(), g = gast(k), nr = g.tisch.slice(-1); k.bestellen(g, s);
  const steak = { ...neuesStueck(50, 'steak', 0), k: 1, b: Array(6).fill(0.9), p: [-0.08, 0.03, 0] }, kohle = viertel().map((t) => ({ ...t, k: 1, b: Array(6).fill(2.4), p: [0.1, 0.04, t.p[2]] }));
  z.gef.pass1.teller = { art: 'teller', teile: [steak, ...kohle], sauce: [], salz: 0, gruen: [] }; Object.assign(s, { raum: 'k', x: 3.7, z: 0.2 });      // zwei Pannen: verbrannt und ohne Sauce
  k.befehl('a', { t: 'mini', an: true, z: 'pass1' }); assert.equal(s.mini, 'pass1'); lauf(k, 20); k.befehl('a', { t: 'mini', an: false, fertig: true }); lauf(k, 5); assert.equal(e('stern').length, 0, 'anrichten kostet nichts'); assert.equal(z.sterne, 10);
  s.hand = z.gef.pass1.teller; z.gef.pass1.teller = null; k.servieren(g, s); let wann = null; lauf(k, 40, (t) => { if (wann === null && e('stern').length) { wann = t; assert.equal(g.zustand, 'isst', 'er hat den Teller gesehen und isst gerade'); } });
  assert.equal(e('stern').length, 1, 'und genau einmal'); assert.ok(wann < 20, `Urteil nach ${wann} s`);      // erst vergleicht er mit dem Bild auf der Karte (speisekarte.js), dann greift er zu und zahlt (feilschen.js), dann schmeckt er es
  const m = e('stern')[0]; assert.equal(m.n, -1); assert.match(m.warum, new RegExp(`^Tisch ${nr} hat es gemerkt: Kartoffel verbrannt, ohne Sauce$`));
});
test('Wer bestellen will, meldet sich auch in der Küche, bevor er geht; ohne Bestellung kostet es nur einen halben Stern', () => {
  for (const bestellt of [false, true]) {
    const { k, s, e } = kueche(), g = gast(k), nr = g.tisch.slice(-1); if (bestellt) k.bestellen(g, s); assert.ok(g.geduldMax >= 140, `Geduld ${g.geduldMax} s`); let gewarnt = null, weg = null;
    lauf(k, 300, (t) => { if (gewarnt === null && e('meldung').some((m) => m.art === 'warnung' && m.text.startsWith(`Tisch ${nr} ${bestellt ? 'isst jetzt die Speisekarte' : 'wird ungeduldig'}`))) gewarnt = t; if (weg === null && e('stern').length) weg = t; });
    assert.ok(gewarnt !== null && weg - gewarnt > 40, `Warnung ${gewarnt} s, weg ${weg} s`); const m = e('stern')[0]; assert.equal(m.n, bestellt ? -2 : -1); assert.match(m.warum, new RegExp(`^Tisch ${nr} ${bestellt ? 'hat die Speisekarte gegessen und ' : ''}ist gegangen, ${bestellt ? 'das Essen kam nicht' : 'niemand nahm die Bestellung auf'}`));
  }
});
test('Kartoffeln: Zeit zum Wenden, dann gar, bevor etwas dunkel wird', () => {
  for (const [n, frueh, spanne] of [[1, 8, 22], [4, 5, 15]]) for (const v of [0, 1, 2]) {
    const ohne = kueche(n), mit = kueche(n), st = (x) => x.z.gef.pfanne2.teile.map(bratStand); ohne.k.plan.gast = mit.k.plan.gast = 1e9; for (const x of [ohne, mit]) { x.z.gef.pfanne2.teile = viertel('kartoffel', v); x.z.gef.pfanne2.hitze = 2; }
    let wenden = null, schwarz = null; lauf(ohne.k, 60, (t) => { const l = st(ohne); if (l.includes('wenden')) wenden ??= t; if (l.includes('schwarz')) schwarz ??= t; }); assert.ok(wenden > frueh, `golden nach ${wenden} s`); assert.ok(schwarz - wenden > spanne, `vom Zeichen bis schwarz: ${schwarz - wenden} s`);
    // Einmal wenden, sobald es golden leuchtet: alles gar, nichts auch nur dunkel
    let fertig = null; lauf(mit.k, 40, (t) => { if (fertig !== null) return; for (const x of mit.z.gef.pfanne2.teile) if (bratStand(x) === 'wenden') x.q = drehMal(drehungUm([1, 0, 0], Math.PI), x.q); assert.ok(!st(mit).some((x) => x === 'eilt' || x === 'schwarz')); if (allesGar(mit.z.gef.pfanne2.teile, 'gebraten')) fertig = t; }); assert.ok(fertig !== null && fertig < 25, `gar nach ${fertig} s`);
  }
  const t = { ...neuesStueck(1, 'steak', 0), k: 1, b: [0, 0, 0, 0.9, 0, 0] }; assert.equal(bratStand(t), 'gut'); assert.equal(bratStand({ ...t, k: 0.3 }), 'wenden'); assert.equal(bratStand({ ...t, b: [0, 0, 0, GAR.eilt + 0.1, 0, 0] }), 'eilt'); assert.equal(bratStand({ ...t, q: drehungUm([1, 0, 0], Math.PI), b: [0, 0, 0, 2, 0, 0] }), 'gut', 'die schwarze Seite liegt oben: Sie brät nicht weiter');
});
test('«Herausnehmen» nimmt alles gleich mit, «Kurz weg» lässt es in der Pfanne, und aus dem Feuer holt man nichts', () => {
  const { k, z, s } = kueche(); k.plan.gast = 1e9; z.gef.pfanne2.teile = viertel(); Object.assign(s, { raum: 'k', x: -0.9, z: -2.2 }); const an = () => { k.befehl('a', { t: 'mini', an: true, z: 'pfanne2' }); assert.equal(s.mini, 'pfanne2'); };
  an(); k.befehl('a', { t: 'mini', an: false, fertig: true, raus: null }); assert.equal(s.hand, null); assert.equal(z.gef.pfanne2.teile.length, 4); an(); k.befehl('a', { t: 'mini', an: false, fertig: true, raus: 'nehmen' }); assert.equal(s.mini, null); assert.equal(s.hand.teile.length, 4); assert.equal(z.gef.pfanne2.teile.length, 0);
  z.gef.pfanne2.teile = s.hand.teile; s.hand = null; an(); k.anzuenden('pfanne2'); k.befehl('a', { t: 'mini', an: false, fertig: true, raus: 'nehmen' }); assert.equal(s.hand, null);
});
for (const stur of [false, true]) test(`Ein Anfänger allein${stur ? ', der nur ein Gericht nach dem andern macht,' : ''} übersteht den ersten Abend`, () => {
  for (const samen of [101, 1078, 2055, 3032]) { const { hang, ende, sterne } = spiele(1, 1, samen, Anfaenger, { stur }); assert.deepEqual(hang, []); assert.ok(!ende.zu && ende.sterne >= 7, `${ende.sterne / 2} Sterne`); assert.ok(ende.bedient >= 3, `bedient: ${ende.bedient}`); assert.ok(!sterne.some((m) => m.warum.includes('niemand nahm')), 'niemand geht, ohne bestellt zu haben'); }
});
test('Am ersten Abend lässt sich der zweite Gast Zeit', () => { const { k, z } = kueche(); let erster = null, zweiter = null; lauf(k, 120, (t) => { const n = Object.keys(z.gaeste).length; if (n > 0) erster ??= t; if (n > 1) zweiter ??= t; }); assert.ok(zweiter - erster >= ABEND.zweiter[1] - 1, `${zweiter - erster} s`); });
