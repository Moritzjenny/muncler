// Strahlen auf geschnittene Zutaten: Danach richtet sich, was der Gast auf dem Teller sieht (sicht.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { neuesStueck, zerteilen, strahl, strahlen, drehungUm } from '../src/gemeinsam/form.js';

test('Viele Strahlen auf einmal treffen genau dasselbe wie einzelne', () => {
  let s = 4711; const r = (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647); let trafen = 0, daneben = 0;
  for (let n = 0; n < 240; n++) {
    let st = neuesStueck(1, ['kartoffel', 'tomate', 'gurke', 'steak', 'zwiebel', 'karotte'][n % 6], n % 3);
    for (let i = 0; i < n % 4; i++) { const w = r(0, 6.28); st = (zerteilen(st, [Math.cos(w), r(-0.3, 0.3), Math.sin(w)], r(-0.03, 0.03)) || [st])[0]; }
    st = { ...st, p: [r(-0.2, 0.2), r(0, 0.1), r(-0.2, 0.2)], q: drehungUm([r(-1, 1), r(-1, 1), r(-1, 1)], r(0, 6)) }; const richtung = [r(-1, 1), r(-1.5, -0.2), r(-1, 1)], viele = strahlen(st, richtung);
    for (let i = 0; i < 60; i++) {
      const auf = [st.p[0] + r(-0.12, 0.12), st.p[1] + r(-0.05, 0.05), st.p[2] + r(-0.12, 0.12)], weit = r(2, 4), o = auf.map((x, j) => x - richtung[j] * weit), a = strahl(st, o, richtung), t = viele.trifft(...o);
      if (!a) { assert.equal(t, -1); daneben++; continue; } trafen++; assert.ok(Math.abs(t - a.t) < 1e-9, `Abstand ${t} statt ${a.t}`); const f = viele.flaechen[viele.welche]; for (let j = 0; j < 3; j++) assert.ok(Math.abs(f.n[j] - a.n[j]) < 1e-9, 'andere Fläche'); viele.ort(...o, t).forEach((x, j) => assert.ok(Math.abs(x - a.ort[j]) < 1e-9, 'anderer Ort'));
    }
  }
  assert.ok(trafen > 2000 && daneben > 2000, `getroffen ${trafen}, daneben ${daneben}`);
});
