// Schwingtür, Eingang, Feuer und Hummer: was Moritz beim Spielen gestört hat, soll nicht zurückkommen
import test from 'node:test';
import assert from 'node:assert/strict';
import { neuesStueck } from '../src/gemeinsam/form.js';
import { ABEND, HERD } from '../src/gemeinsam/daten.js';
import { RAUM, EINGANG, STATIONEN, vorTuer, hinterTuer } from '../src/gemeinsam/grundriss.js';
import { Kueche } from '../src/gemeinsam/kueche.js';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const neu = (n = 1, samen = 7) => {
  const aus = [], k = new Kueche({ r: zufall(samen), senden: (an, m) => { if (m.t === 'e') aus.push({ ...m, zeit: k?.z.t }); } });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.befehl('p0', { t: 'start' });
  return { k, z: k.z, aus, mal: (e) => aus.filter((m) => m.e === e).length };
};
const hin = (k, id, raum, p, w = 0) => Object.assign(k.z.sp[id], { raum, x: p.x, z: p.z, w });
const lauf = (k, zeit, jedes = () => {}) => { for (let i = 0; i < zeit * 30; i++) { k.schritt(1 / 30); if (jedes(i / 30) === false) return; } };

test('Die Schwingtür ist in der Küche oben und im Saal unten: Dieselbe Taste führt weiter', () => {
  const { k, z } = neu(), s = z.sp.p0; assert.equal(RAUM.k.tuerZ, RAUM.k.z0); assert.equal(RAUM.s.tuerZ, RAUM.s.z1);
  hin(k, 'p0', 'k', vorTuer('k', 0.5), Math.PI); k.befehl('p0', { t: 'tuer' });
  assert.equal(s.raum, 's'); assert.ok(s.z > 2.5 && s.z < RAUM.s.z1, 'steht vorne im Saal: ' + s.z); assert.ok(Math.cos(s.w) < -0.9, 'schaut weiter nach oben');
  hin(k, 'p0', 's', vorTuer('s', 0.5), 0); k.befehl('p0', { t: 'tuer' });
  assert.equal(s.raum, 'k'); assert.ok(s.z < -2.5 && s.z > RAUM.k.z0, 'steht hinten in der Küche: ' + s.z); assert.ok(Math.cos(s.w) > 0.9, 'schaut weiter nach unten');
  hin(k, 'p0', 's', { x: 0, z: -3 }); s.raum = 's'; k.befehl('p0', { t: 'tuer' }); assert.equal(s.raum, 's', 'durch den Eingang der Gäste geht es nicht in die Küche');
});
test('Durch die Schwingtür geworfen landet man im anderen Raum, in beide Richtungen', () => {
  for (const [von, nach, w] of [['k', 's', Math.PI], ['s', 'k', 0]]) {
    const { k, z } = neu(2), p = vorTuer(von, 1.3), q = vorTuer(von, 0.9); hin(k, 'p0', von, p, w); hin(k, 'p1', von, q, w);
    k.befehl('p0', { t: 'packen', wen: 'p1' }); assert.equal(z.sp.p1.traeger, 'p0'); k.befehl('p0', { t: 'wurf', w }); lauf(k, 4);
    const o = z.sp.p1, r = RAUM[nach]; assert.equal(o.raum, nach); assert.ok(o.x > r.x0 && o.x < r.x1 && o.z > r.z0 && o.z < r.z1 && hinterTuer(nach, o.z) > 0.4, `${nach} ${o.x} ${o.z}`); assert.ok(!o.fliegt && !o.traeger);
  }
});
test('Gäste kommen hinten herein und gehen hinten wieder hinaus', () => {
  const { k, z } = neu(); let g = null, vorne = -9, erst = null;
  lauf(k, 60, () => { g = Object.values(z.gaeste)[0]; if (!g) return; erst ??= [g.x, g.z]; vorne = Math.max(vorne, g.z); return g.zustand === 'kommt'; });
  assert.ok(g && g.zustand === 'bestellen', 'sitzt'); assert.ok(erst[1] < RAUM.s.z0, 'beginnt im Windfang'); assert.ok(vorne < STATIONEN[g.tisch].z + 0.1, 'läuft nicht an seinem Tisch vorbei');
  k.gehen(g); let ende = null; lauf(k, 20, () => { if (!z.gaeste[g.id]) return false; ende = [g.x, g.z]; }); assert.ok(!z.gaeste[g.id], 'ist weg'); assert.ok(Math.hypot(ende[0] - EINGANG[0][0], ende[1] - EINGANG[0][1]) < 0.3, 'durch den Eingang: ' + ende);
});
test('Erst qualmt es, dann brennt es. Allein hat man am meisten Zeit', () => {
  const zeiten = [1, 2, 4].map((n) => {
    const { k, z, aus } = neu(n); z.gef.pfanne2.teile = [neuesStueck(1, 'steak', 0)]; z.gef.pfanne2.hitze = 3; k.plan.gast = 1e9;
    lauf(k, 90, () => !z.gef.pfanne2.feuer); const [q, f] = ['qualm', 'feuer'].map((e) => aus.find((m) => m.e === e)?.zeit); assert.ok(q > 0 && f > q, `${n} Köche: Qualm ${q}, Feuer ${f}`); return [f, f - q];
  });
  assert.ok(zeiten[0][0] > 28, 'allein, grosse Flamme: ' + zeiten[0][0]); assert.ok(zeiten[0][1] > 9, 'Vorwarnung allein: ' + zeiten[0][1]);
  assert.ok(zeiten[0][0] > zeiten[1][0] && zeiten[1][0] > zeiten[2][0], JSON.stringify(zeiten)); assert.ok(zeiten[2][1] > 4, 'Vorwarnung zu viert: ' + zeiten[2][1]);
});
test('Gelöscht ist gelöscht: Verkohltes fängt nicht von selbst wieder Feuer', () => {
  const { k, z, mal } = neu(), g = z.gef.pfanne1, st = neuesStueck(1, 'steak', 0); k.plan.gast = 1e9; g.teile = [st]; st.b = st.b.map(() => 2.9); k.anzuenden('pfanne1'); assert.ok(g.feuer > 0);
  z.sp.p0.hand = { art: 'loescher' }; hin(k, 'p0', 'k', { x: STATIONEN.pfanne1.x, z: -2.2 }, Math.PI); for (let i = 0; i < 100 && g.feuer > 0; i++) { k.befehl('p0', { t: 'tun', z: 'pfanne1', a: 'loeschen' }); lauf(k, 0.15); }
  assert.equal(g.feuer, 0); assert.equal(g.hitze, 0, 'Platte ist aus'); assert.ok(Math.max(...st.b) <= HERD.nachFeuer); lauf(k, 120); assert.equal(g.feuer, 0); assert.equal(mal('feuer'), 1);
  z.sp.p0.hand = { art: 'stuecke', teile: [neuesStueck(2, 'steak', 1)] }; g.teile = []; k.befehl('p0', { t: 'tun', z: 'pfanne1', a: 'ablegen' }); assert.equal(g.teile.length, 1); assert.equal(g.hitze, 2, 'neues Fleisch: Platte wieder an');
});
test('Der Hummer haut selten ab und klettert von selbst zurück ins Becken', () => {
  for (const samen of [3, 11, 29, 41, 57, 83]) {
    const { k, z, mal } = neu(1, samen); let los = 0, laenger = 0; k.plan.gast = k.plan.kontrolle = 1e9;
    lauf(k, ABEND.dauer - 2, () => { z.sterne = 10; los = z.hummer.los ? los + 1 / 30 : 0; laenger = Math.max(laenger, los); }); assert.ok(mal('hummer') <= ABEND.hummer.mal[1], `${mal('hummer')} Mal allein`); assert.ok(!z.hummer.los, 'sitzt wieder im Becken'); assert.ok(laenger < 110, `unterwegs: ${laenger} s`);
  }
  const { k, z, mal } = neu(1); k.plan.gast = 1e9; k.plan.hummer = 1; z.gef.pfanne1.teile = [neuesStueck(1, 'steak', 0)]; k.anzuenden('pfanne1'); lauf(k, 5); assert.equal(mal('hummer'), 0, 'allein nie zusätzlich zum Feuer'); k.geloescht('pfanne1'); lauf(k, 2); assert.equal(mal('hummer'), 1);
});
