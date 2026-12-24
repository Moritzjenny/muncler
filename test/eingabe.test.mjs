// Die eingefangene Maus: Der Blick springt nicht, wenn der Browser sie einfängt
import test from 'node:test';
import assert from 'node:assert/strict';

const horcher = {}, hoeren = (wo) => (art, fn) => { (horcher[wo + art] ||= []).push(fn); }, ruf = (wo, art, e = {}) => { for (const fn of horcher[wo + art] || []) fn(e); };
globalThis.addEventListener = hoeren('w:'); globalThis.document = { addEventListener: hoeren('d:'), pointerLockElement: null, getElementById: () => null };
const { Eingabe } = await import('../src/spiel/eingabe.js');

test('Beim Einfangen der Maus zählt der eine grosse Ruck nicht, danach dreht jede Bewegung den Blick', () => {
  const el = { addEventListener: hoeren('e:') }, blicke = []; let mini = false; const E = new Eingabe(el, { imMini: () => mini, ichSicht: () => true, blick: (x, y) => blicke.push([x, y]), taste() {}, rad() {} }), maus = (x, y) => ruf('d:', 'mousemove', { movementX: x, movementY: y });
  maus(300, 0); assert.deepEqual(blicke, [], 'Ohne eingefangene Maus dreht sich nichts');
  const fangen = (an) => { document.pointerLockElement = an ? el : null; ruf('d:', 'pointerlockchange'); }; fangen(true); assert.ok(E.gesperrt);
  maus(747, 140); assert.deepEqual(blicke, [], 'Der Ruck beim Einfangen'); maus(12, -3); maus(180, 0); maus(900, -900); assert.deepEqual(blicke, [[12, -3], [180, 0], [250, -250]], 'Ab dann zählt alles, höchstens 250 auf einmal');
  fangen(false); blicke.length = 0; fangen(true); maus(8, 2); maus(200, 0); assert.deepEqual(blicke, [[8, 2], [200, 0]], 'Fängt es ruhig an, geht nichts verloren');
  // Auf einem langsamen Rechner kommt der Ruck, bevor der Browser meldet, dass die Maus gefangen ist
  fangen(false); blicke.length = 0; el.requestPointerLock = () => { document.pointerLockElement = el; }; E.sperren(); assert.ok(E.gesperrt); maus(747, 140); assert.deepEqual(blicke, [], 'Der Ruck vor der Meldung'); ruf('d:', 'pointerlockchange'); maus(12, -3); maus(180, 0); assert.deepEqual(blicke, [[12, -3], [180, 0]], 'Danach zählt alles');
  fangen(false); fangen(true); blicke.length = 0; mini = true; maus(500, 0); mini = false; maus(40, 0); assert.deepEqual(blicke, [[40, 0]], 'Im Minispiel gehört die Maus dem Minispiel');
});
