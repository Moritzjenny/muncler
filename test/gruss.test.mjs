// «Gruss aus der Küche» (Version 27): Der Dunstabzug schluckt, was viel zu fest geschwenkt wird, und es fällt einem Gast auf den Kopf (src/gemeinsam/gruss.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { datenVon, regeln, LEITER } from '../src/gemeinsam/orte/index.js';
import { PLAN, RAUM, STATIONEN, amOrt } from '../src/gemeinsam/grundriss.js';
import { neuesStueck } from '../src/gemeinsam/form.js';
import { gastSchaeumen } from '../src/gemeinsam/loescher.js';
import { teller } from './hilfe/teller.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, DT = 1 / 30, MIT = ['ausfahrt', 'chilbi', 'ochsen', 'huette', 'cuisine'], OHNE = ['mensa', 'hochzeit', 'zug'], WUERZE = { schnitzel: 'schnitzel', chilbi: 'wurst' };
/** Eine Küche, in der n Gäste warten, und p0 steht an der Pfanne. x.fest: So fällt der Würfel ab jetzt jedes Mal (0,5: Es fällt auf einen Gast, 0,1: Es klemmt, 0,3: Es kommt beim Abzug wieder heraus) */
function kueche(ort = 'ausfahrt', { n = 1, samen = 11, koeche = 2 } = {}) {
  const aus = [], x = { fest: null }, zf = zufall(samen), k = new Kueche({ r: () => x.fest ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < koeche; i++) k.beitreten('p' + i, 'Koch ' + i, i); k.einstellen({ ort, abend: 2, stufe: 0 }); k.los(); k.gruss.war = new Set(); k.plan.car = []; k.letzterAb = Infinity; const z = k.z;      // war: Einen hat es heute schon getroffen (vorher klemmt nichts)
 
  let l = []; for (let i = 0; i < 90 * 30 && l.length < n; i++) { k.schritt(DT); l = Object.values(z.gaeste).filter((q) => ['wartet', 'bestellen'].includes(q.zustand) && q.raum === 's' && !q.fest); for (const g of l) g.geduld = g.geduldMax = 1e6; if (l.length < n && k.plan.gast > 1) k.plan.gast = 0.5; } assert.ok(l.length >= n, `${ort}: nur ${l.length} warten`); k.plan.gast = 1e9;
  for (const id in z.gaeste) if (!l.slice(0, n).some((g) => g.id === id) && !z.gaeste[id].fest) delete z.gaeste[id]; l = l.slice(0, n); for (const g of l) Object.assign(g, { zustand: 'wartet', figur: 'bikerin', gemuet: 'normal', durst: false, wunsch: undefined, geduld: 60, geduldMax: 100, kaut: 1e9 });      // kaut: Die Speisekarte (speisekarte.js) lassen sie hier in Ruhe
  const s = z.sp.p0, herd = PLAN.PFANNEN[0], st = STATIONEN[herd]; if (herd) { Object.assign(s, { raum: 'k', x: st.x, z: st.z + 0.75, hand: null, mini: herd }); z.gef[herd].wer = 'p0'; } Object.assign(z.sp.p1 || {}, { raum: 'k', x: RAUM.k.x1 - 0.5, z: RAUM.k.z1 - 0.5 }); aus.length = 0;
  Object.assign(x, { k, z, s, l, g: l[0], herd, st, G: datenVon(ort).GRUSS, aus, e: (was) => aus.filter((m) => m.t === 'e' && m.e === was), sagte: (g = l[0]) => aus.filter((m) => m.t === 'e' && m.e === 'sagt' && m.g === g.id).map((m) => m.text) });
  x.lauf = (sek, bis = () => false) => { for (let i = 0; i < sek * 30 && !bis(); i++) { for (const g of l) if (z.gaeste[g.id] && !g.gruss && g.zustand === 'wartet') g.geduld = Math.max(g.geduld, 30); k.schritt(DT); } };
  /** Etwas in die Pfanne legen und viel zu fest schwenken. k: wie gar, b: wie braun */
  x.wirf = (zutat = 'schnitzel', kk = 1, b = 0.5, m = 1) => { x.k.nr += 1; const neu = Array.from({ length: m }, () => { const t = neuesStueck(x.k.nr++, zutat, 0); t.k = kk; t.b = t.b.map(() => b); return t; }); s.mini = herd; z.gef[herd].wer = 'p0'; z.gef[herd].teile.push(...neu); for (const t of neu) k.befehl('p0', { t: 'weg', i: t.i, x: 0.1, zz: 0.2, hoch: true }); return neu; };
  return x;
}
/** Bis es auf dem Kopf liegt */
const bisKopf = (x) => { x.fest = 0.5; x.lauf(8, () => x.e('gruss').length > 0); assert.equal(x.e('gruss').length, 1, `${x.z.ort}: es kommt nicht an (${[...new Set(x.aus.filter((m) => m.t === 'e').map((m) => m.e))].join(', ')}; ${x.g.zustand}, ${x.g.raum})`); };

test('Der Reihe nach: Es verschwindet, es poltert, es wird still, und dann fällt es ihm auf den Kopf. Er isst es', () => {
  const x = kueche(), { z, k, g, G } = x, vor = [z.sterne, z.kasse]; x.fest = 0.5; const [t] = x.wirf(); assert.equal(z.gef[x.herd].teile.length, 0); assert.equal(Object.keys(z.boden).length, 0, 'es liegt nicht am Boden'); assert.deepEqual([x.e('grussWeg').length, x.e('grussWeg')[0].wer], [1, 'p0']);
  x.lauf(1, () => x.e('grussPoltert').length); const [p] = x.e('grussPoltert'); assert.equal(p.wen, g.id); assert.ok(p.dauer >= G.reise[0] * 0.8 && p.dauer <= G.reise[1] * 1.2, `poltert ${p.dauer}`); assert.ok(p.klopft.length >= 4 && p.klopft.every((u, i) => u >= 0 && u <= 1 && u > (p.klopft[i - 1] ?? -1))); assert.equal(p.wege[0].raum, 'k'); assert.equal(p.wege.at(-1).raum, 's'); assert.ok(Math.hypot(p.wege.at(-1).nach[0] - g.x, p.wege.at(-1).nach[1] - g.z) < 0.01, 'der Weg endet über ihm');
  const los = z.t; x.lauf(p.dauer + p.still - 0.1); assert.equal(x.e('grussFaellt').length, 0, 'zuerst ist es still'); x.lauf(4, () => x.e('gruss').length); const da = x.e('gruss')[0]; assert.ok(da && z.t - los < p.dauer + p.still + 1); assert.deepEqual([da.g, da.wer, da.art, da.n], [g.id, 'p0', 'gut', 1]); assert.equal(g.gruss.teile[0].i, t.i);
  x.lauf(G.starrt - 0.1); assert.equal(x.sagte().length, 0, 'zuerst starrt er nur'); x.lauf(0.3); assert.ok(G.gut.includes(x.sagte()[0]), x.sagte()[0]); x.lauf(G.spricht + 0.2); assert.equal(g.gruss.tut, 'isst'); const mut = g.geduld; x.lauf(G.isst); assert.equal(g.gruss, undefined); assert.equal(x.e('grussSchmeckt').length, 1); assert.ok(g.geduld > mut, 'danach wartet er lieber'); assert.equal(g.zustand, 'wartet');
  assert.deepEqual([z.sterne, z.kasse], vor, 'es kostet nichts und bringt nichts'); assert.equal(Object.keys(z.boden).length, 0);
});
test('Roh oder schwarz geht zurück an den, der geschwenkt hat', () => {
  for (const [kk, b, art] of [[0.1, 0.1, 'roh'], [1, 1.9, 'schwarz']]) {
    const x = kueche(), { z, g, s, G } = x, sterne = z.sterne; s.mini = null; x.wirf('schnitzel', kk, b); s.mini = null; bisKopf(x); assert.equal(g.gruss.art, art); x.lauf(G.starrt + 0.2); assert.ok(G[art].includes(x.sagte()[0]), x.sagte()[0]); x.lauf(G.spricht + G.holt + 0.2, () => x.e('wurf').length); const [w] = x.e('wurf'); assert.ok(w, art + ': er wirft nicht'); assert.deepEqual([w.f.retour, w.f.bock, w.gast], [true, 'p0', g.id]); assert.equal(g.gruss, undefined);
    x.lauf(2.5, () => x.e('schuldtreffer').length); const [m] = x.e('schuldtreffer'); assert.deepEqual([m.wen, m.wie, m.retour], ['p0', 'treffer', true]); assert.ok(G.treffer.includes(x.sagte().at(-1)), x.sagte().at(-1)); assert.equal(s.fleck?.art, 'schnitzel'); assert.equal(z.sterne, sterne);
  }
  const x = kueche(); x.wirf('zitrone', 0, 0); bisKopf(x); assert.equal(x.g.gruss.art, 'gut', 'eine Zitrone isst man roh');
});
test('Wer ausweicht, den trifft es nicht', () => { const x = kueche(), { s, G } = x; x.wirf('schnitzel', 0.1, 0.1); s.mini = null; bisKopf(x); x.lauf(G.starrt + G.spricht + G.holt + 0.6, () => x.e('wurf').length); assert.equal(x.e('wurf').length, 1); Object.assign(s, { x: s.x - 0.8, z: s.z + 1.6 }); x.lauf(2.5, () => x.e('schuldtreffer').length); assert.equal(x.e('schuldtreffer')[0].wie, 'daneben'); assert.ok(G.daneben.includes(x.sagte().at(-1))); });
test('Manchmal behält er es einfach auf, und der Nachbar spricht ihn darauf an', () => {
  const x = kueche('ausfahrt', { n: 2 }), { l, G, k } = x; x.wirf(); x.fest = 0.5; x.lauf(8, () => x.e('grussFaellt').length); x.fest = 0.1; x.lauf(2, () => x.e('gruss').length); const g = x.z.gaeste[x.e('gruss')[0].g], o = l.find((q) => q !== g); assert.equal(g.gruss.auf, true); x.lauf(G.starrt + 1); assert.equal(x.sagte(g).length, 0); if (Math.hypot(g.x - o.x, g.z - o.z) < 3.4) assert.ok(G.nachbar.includes(x.sagte(o)[0]), x.sagte(o)[0]); x.lauf(2.5); assert.ok(G.antwort.includes(x.sagte(g)[0]), x.sagte(g)[0]); x.lauf(20); assert.ok(g.gruss, 'es bleibt oben');
  k.gehen(g); g.zustand = 'geht'; x.lauf(0.2); assert.ok(k.gruss.mode?.name === g.name && /^eine[mr] /.test(k.gruss.mode.was), JSON.stringify(k.gruss.mode));
});
test('Das erste Mal am Abend trifft es immer jemanden, sofern jemand da ist. Erst danach klemmt es auch einmal', () => {
  for (const fest of [0.1, 0.3, 0.9]) { const x = kueche(); x.k.gruss.war = undefined; x.fest = fest; x.wirf(); x.lauf(8, () => x.e('gruss').length); assert.equal(x.e('gruss').length, 1, `Würfel ${fest}`); assert.equal(x.e('grussKlemmt').length, 0); }
  const y = kueche(); y.k.gruss.war = undefined; for (const id in y.z.gaeste) delete y.z.gaeste[id]; y.fest = 0.1; y.wirf(); y.lauf(8, () => y.e('grussKlemmt').length); assert.equal(y.e('grussKlemmt').length, 1, 'ohne Gäste klemmt es gleich');
});
test('Es klemmt: Nach ein paar Stücken hustet der Abzug, und dann hat jeder etwas auf dem Kopf', () => {
  const x = kueche('ausfahrt', { n: 2 }), { z, k, s, G } = x; Object.assign(z.sp.p1, { x: x.st.x + 0.6, z: x.st.z + 0.8 }); x.fest = 0.1; let n = 0; while (!k.gruss.hustet && n < 12) { x.wirf(); n++; x.lauf(6, () => x.e('grussKlemmt').length >= n); assert.equal(z.abzug, n); } assert.ok(n >= G.voll[0] && n <= G.voll[1], `nach ${n}`); assert.equal(x.e('gruss').length, 0);
  x.lauf(3, () => x.e('grussHustet').length); assert.equal(x.e('grussHustet')[0].n, n); x.fest = 0.5; x.lauf(G.hustet + 0.2, () => x.e('grussLeer').length); assert.equal(z.abzug, 0); assert.deepEqual(x.e('grussLeer')[0].russ.sort(), ['p0', 'p1']); assert.equal(s.fleck.art, 'russ'); x.lauf(3); assert.equal(new Set(x.e('gruss').map((m) => m.g)).size, 2, 'jeder Gast bekommt eines'); assert.equal(x.e('wurf').filter((m) => m.abzug).length, n - 2, 'der Rest kommt in der Küche herunter');
});
test('Fällt jemand um oder ruft jemand «BUH!», löst es sich', () => { const x = kueche(), { k } = x; x.fest = 0.1; x.wirf(); x.lauf(6, () => x.e('grussKlemmt').length); k.erschrecken(x.s); x.lauf(4, () => x.e('grussLeer').length); assert.equal(x.e('grussLeer').length, 1); });
test('Und sonst kommt es nach einer Weile von selbst', () => { const x = kueche(), { G } = x; x.fest = 0.1; x.wirf(); x.lauf(6, () => x.e('grussKlemmt').length); x.lauf(G.spaet[1] + 3, () => x.e('grussLeer').length); assert.equal(x.e('grussLeer').length, 1); });
test('Manchmal kommt es beim Abzug wieder herunter, dem an den Kopf, der davorsteht', () => { const x = kueche(), { s, k } = x; s.hand = null; x.wirf(); x.fest = 0.3; x.lauf(8, () => x.e('wurf').length); const [w] = x.e('wurf'); assert.ok(w?.abzug); assert.equal(w.f.raum, 'k'); x.fest = null; x.lauf(1.5, () => !k.fluege.length); assert.equal(k.fluege.length, 0); assert.ok(x.e('streich').some((m) => m.wen === 'p0') || x.e('gefangen').length || Object.keys(x.z.boden).length, 'verschwunden'); });
test('Niemand da: Dann kommt es in der Küche herunter', () => { const x = kueche(), { z, k } = x; for (const id in z.gaeste) delete z.gaeste[id]; x.wirf(); x.fest = 0.5; x.lauf(8, () => x.e('wurf').length); assert.equal(x.e('wurf').length, 1); x.fest = null; x.lauf(2); assert.equal(k.fluege.length + k.gruss.luft.length + k.gruss.faellt.length, 0); });
test('Geht er, bevor es ankommt, trifft es einen anderen. Ist er im Fall weg, liegt es am Boden, und niemand nimmt es übel', () => {
  const x = kueche('ausfahrt', { n: 2 }), { z } = x; x.wirf(); x.fest = 0.5; x.lauf(2, () => x.e('grussPoltert').length); const wen = x.e('grussPoltert')[0].wen; delete z.gaeste[wen]; x.lauf(6, () => x.e('gruss').length); assert.equal(x.e('gruss').length, 1); assert.notEqual(x.e('gruss')[0].g, wen);
  const y = kueche(), vor = y.z.sterne; y.wirf(); y.fest = 0.5; y.lauf(8, () => y.e('grussFaellt').length); delete y.z.gaeste[y.g.id]; y.lauf(1.5); assert.equal(y.e('gruss').length, 0); assert.equal(y.e('grussDaneben').length, 1); assert.equal(Object.values(y.z.boden).filter((b) => b.raum === 's').length, 1); assert.equal(y.z.sterne, vor);
});
test('Mehrere auf einmal fallen nacheinander auf denselben Kopf, das dritte mitten in seinen Satz', () => {
  const x = kueche(), { g, G } = x; x.fest = 0.5; x.wirf('kartoffel', 1, 0.5, 3); assert.equal(x.e('grussWeg').length, 3); x.lauf(9, () => x.e('gruss').length === 3); assert.equal(g.gruss.teile.length, 3); assert.equal(g.gruss.n, 3); assert.ok(G.gut.includes(x.sagte()[0])); x.lauf(G.starrt + 0.3); assert.ok(G.noch.includes(x.sagte()[1]), x.sagte()[1]); x.lauf(6); assert.equal(g.gruss, undefined); assert.equal(x.e('grussSchmeckt').length, 1);
  const y = kueche(); y.wirf('kartoffel', 1, 0.5, 6); assert.equal(y.e('grussWeg').length, G.hoechstens, 'mehr schluckt er nicht'); assert.equal(Object.keys(y.z.boden).length, 6 - G.hoechstens);
});
test('Wer beim Feilschen getroffen wird, behält es auf. Fällt er um, fällt es herunter', () => {
  const x = kueche(), { z, k, g, s } = x; x.wirf(); x.fest = 0.5; x.lauf(3, () => x.e('grussPoltert').length); x.fest = null; s.mini = null; s.hand = teller(g.gericht); k.servieren(g, s); assert.ok(g.feil); x.fest = 0.5; x.lauf(6, () => x.e('gruss').length || !g.feil); if (!x.e('gruss').length) return; assert.equal(g.gruss.auf, true); g.feil && (g.liegt = 3); x.lauf(0.2); assert.equal(g.gruss, undefined); assert.equal(Object.values(z.boden).filter((b) => b.raum === 's').length, 1);
});
test('Mit Schaum im Gesicht oder auf dem Boden trifft es ihn nicht', () => { const x = kueche(), { k, g } = x; gastSchaeumen(k, x.s, g); x.wirf(); x.fest = 0.5; x.lauf(1, () => x.e('grussPoltert').length); assert.equal(x.e('grussPoltert')[0].wen, undefined); assert.equal(x.e('grussPoltert')[0].zurueck, true); });
test('An jedem Ort mit einer Pfanne kommt es an, auf jedem Platz', () => {
  for (const ort of MIT) for (const samen of [11, 23, 47]) { const x = kueche(ort, { samen }), { g } = x; assert.ok(PLAN.ABZUG && PLAN.DECKE, ort); assert.ok(x.st.x >= PLAN.ABZUG.x[0] - 0.05 && x.st.x <= PLAN.ABZUG.x[1] + 0.05, `${ort}: die Pfanne steht nicht unter dem Abzug`); x.wirf(ort === 'chilbi' ? 'wurst' : 'kartoffel'); bisKopf(x); const [f] = x.e('grussFaellt'); assert.ok(f.dauer > 0.25 && f.dauer < 2.2, `${ort}: fällt ${f.dauer} s`); assert.ok(f.von[1] > 1.9, ort); assert.equal(x.e('gruss')[0].g, g.id); x.lauf(8); assert.equal(g.gruss, undefined, ort); }
  for (const ort of MIT) { amOrt(ort); for (const h of PLAN.PFANNEN) { const st = STATIONEN[h]; assert.ok(st.x >= PLAN.ABZUG.x[0] - 0.05 && st.x <= PLAN.ABZUG.x[1] + 0.05 && st.z > PLAN.ABZUG.z[0] && st.z < PLAN.ABZUG.z[1], `${ort} ${h}: nicht unter dem Abzug`); } }
});
test('Wo es keine Pfanne gibt, gibt es auch keinen Abzug, und in den Versuchen ist es aus', () => { for (const ort of OHNE) { amOrt(ort); assert.equal(PLAN.ABZUG, undefined, ort); assert.equal(PLAN.PFANNEN.length, 0, ort); } for (const o of LEITER) assert.equal(regeln(o.id).gruss, true); amOrt('ausfahrt'); });
test('Der Zustand geht heil durchs Netz, und Unsinn richtet nichts an', () => {
  const x = kueche(), { k, z, g } = x; for (const m of [{ t: 'weg' }, { t: 'weg', i: 'x', hoch: true }, { t: 'weg', i: 99999, hoch: true }, { t: 'weg', i: null, hoch: 'ja', x: NaN, zz: {} }]) assert.doesNotThrow(() => k.befehl('p0', m)); assert.equal(x.e('grussWeg').length, 0); x.wirf(); bisKopf(x); assert.deepEqual(JSON.parse(JSON.stringify(g.gruss)).teile.length, 1); assert.ok(!('hustet' in z) && typeof z.abzug === 'number');
  k.beenden(false); assert.doesNotThrow(() => x.lauf(3)); k.aufraeumen(); assert.equal(z.abzug, 0); assert.deepEqual([k.gruss.unterwegs.length, k.gruss.steckt.length], [0, 0]);
});
test('Ein Brett oder ein Topf hat keinen Abzug', () => { const x = kueche(), { k, z, s } = x; s.mini = 'brett1'; z.gef.brett1.wer = 'p0'; const t = neuesStueck(7777, 'kartoffel', 0); k.hinein('brett1', [t], 'p0'); k.befehl('p0', { t: 'weg', i: 7777, x: 0, zz: 0.8, hoch: true }); assert.equal(x.e('grussWeg').length, 0); assert.equal(Object.keys(z.boden).length, 1); });
