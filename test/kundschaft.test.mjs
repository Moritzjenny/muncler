// Unsere Kundschaft (src/spiel/kundschaft.js): wer ins Album gehört, und was es sich merkt
import test from 'node:test'; import assert from 'node:assert/strict';
import { LEITER, datenVon, gaesteVon } from '../src/gemeinsam/orte/index.js'; import { WIRTE } from '../src/gemeinsam/daten.js';

const speicher = new Map(); globalThis.localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, w) => speicher.set(k, String(w)), removeItem: (k) => speicher.delete(k) };
const { KUNDEN, Kundschaft } = await import('../src/spiel/kundschaft.js');
const welt = () => ({ zeit: 0, raum: 'k', gaeste: new Map([['g1', { visible: true }]]), eckbild: {} }), stand = (g) => ({ z: { gaeste: { g1: { id: 'g1', raum: 's', ...g } } } });
const faellt = (K, g, preis) => { K.ereignis({ e: 'stille', g: 'g1' }, stand(g)); K.ereignis({ e: 'umgefallen', g: 'g1', preis }, stand(g)); };

test('Kundschaft: Im Album steht jeder einmal, der an seinem Ort auch vorbeikommt, und niemand, der nie feilscht', () => {
  assert.equal(new Set(KUNDEN.map((k) => k.figur)).size, KUNDEN.length); assert.equal(KUNDEN.length, 56);      // 14 mal 4: so viele Plätze hat die Pinnwand in der Halle
  for (const k of KUNDEN) { const o = LEITER.find((x) => x.id === k.ort); assert.ok(o, k.name); assert.ok(k.figur === 'kritiker' || gaesteVon(k.ort).some((g) => g.figur === k.figur), `${k.name} kommt nie nach ${o.name}`); assert.ok(!datenVon(k.ort).FEILSCHEN.kinder.includes(k.figur), `${k.name} ist ein Kind und fällt nicht um`); }
  for (const o of LEITER) assert.ok(KUNDEN.some((k) => k.ort === o.id), `An diesem Ort gibt es niemanden zu holen: ${o.name}`);
});

test('Kundschaft: Beim ersten Mal ist er neu, danach zählt der höchste Preis, und fotografiert wird nur, was besser ist', () => {
  speicher.clear(); const K = new Kundschaft(welt()), k = KUNDEN[0]; assert.ok(K.fehlt({ figur: k.figur, name: k.name })); faellt(K, k, 40); assert.ok(!K.fehlt({ figur: k.figur, name: k.name })); assert.deepEqual(K.da[k.figur], { n: 1, preis: 40 }); assert.equal(K.film.length, 1); assert.ok(K.film[0].neu); assert.equal(K.heute.length, 1);
  speicher.set('mc.bild.' + k.figur, 'data:'); faellt(K, k, 25); assert.deepEqual(K.da[k.figur], { n: 2, preis: 40 }); assert.equal(K.film.length, 1, 'billiger umgefallen: kein neues Bild'); faellt(K, k, 90); assert.deepEqual(K.da[k.figur], { n: 3, preis: 90 }); assert.equal(K.film.length, 2); assert.ok(!K.film[1].neu); assert.equal(K.heute.length, 1);
  assert.deepEqual(new Kundschaft(welt()).da, K.da, 'nach dem Neuladen ist alles noch da'); K.schritt(100); assert.equal(K.heute.length, 1); K.schritt(0); assert.equal(K.heute.length, 0, 'mit der nächsten Schicht fängt «heute» von vorne an');
});

test('Kundschaft: Kinder und Verpächter unter fremdem Namen kommen nicht an die Wand, und wer den letzten erwischt, hat den Ort voll', () => {
  speicher.clear(); const K = new Kundschaft(welt()); faellt(K, { figur: 'kind', name: 'Noldi (7)' }, 2); faellt(K, { figur: WIRTE.ochsen.figur, name: WIRTE.ochsen.name, wirt: 900 }, 900); assert.deepEqual(K.da, {}); assert.equal(K.raum, null);
  const l = KUNDEN.filter((k) => k.ort === 'ausfahrt'); l.forEach((k, i) => { faellt(K, k, 30 + i); assert.equal(K.film.at(-1).voll, i === l.length - 1); }); assert.deepEqual([K.zahl('ausfahrt').hat, K.zahl().hat, K.zahl('chilbi').hat], [l.length, l.length, 0]);
});
