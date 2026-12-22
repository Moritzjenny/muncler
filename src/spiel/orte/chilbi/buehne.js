// Chilbi «Zum heissen Rost»: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Die Blasmusik auf der Bühne (sie zählt an und spielt den Tusch), das Riesenrad hinter den Buden, der Rauch aus dem Kamin
// und der Schwenkrost, der an seinen Ketten pendelt. Vom Wagen aus sieht man den Festplatz durch die Klappe: Darum steht alles in beiden Räumen.
import { Group, Color } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { STATIONEN, PLAN } from '../../../gemeinsam/grundriss.js';
import { draussen } from '../../licht.js';
import { bauen } from '../../stoffe.js';

import { musikant } from './kapelle.js';
import { musikzeit, SCHLAG, TUSCH } from './eintracht.js';

const P2 = Math.PI / 2, HAENGT = 0.94, NOTE = [new Color(0xffd27a), new Color(0xf4f0e6), new Color(0xe5574a)];      // HAENGT: so hoch über dem Rost sitzt der Haken, um den er pendelt

/** Das Rad des Riesenrads: Die Achse liegt im Ursprung und schaut nach z. Die Gondeln hängen einzeln daran, damit sie aufrecht bleiben */
function rad(r, n) {
  const WEISS = stoff(0xd9d2c4), DUNKEL = stoff(0x6a2a2e), LICHT = [stoff(0xffd27a, { leucht: 1.7 }), stoff(0xfff0d0, { leucht: 1.5 }), stoff(0xff7a5a, { leucht: 1.5 })], kreis = (q, d, m) => Array.from({ length: m + 1 }, (_, k) => [Math.cos((k / m) * 6.2832) * q, Math.sin((k / m) * 6.2832) * q, d]);
  return bauen((b) => {
    for (const d of [-0.6, 0.6]) {
      b.mit(WEISS).rohr(kreis(r, d, 48), 0.07, 5, false); b.rohr(kreis(r * 0.56, d, 36), 0.05, 5, false); for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; b.mit(k % 2 ? WEISS : DUNKEL).rohr([[0, 0, d], [Math.cos(a) * r, Math.sin(a) * r, d]], 0.045, 4, false); }
      for (let k = 0; k < 48; k++) { const a = ((k + 0.5) / 48) * 6.2832; b.mit(LICHT[k % 3]).bei(Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02), d + Math.sign(d) * 0.07, () => b.kugel(0.085, 0, 0)); } for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * 6.2832; b.mit(LICHT[0]).bei(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, d + Math.sign(d) * 0.06, () => b.kugel(0.075, 0, 0)); }
    }
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832; b.mit(WEISS).rohr([[Math.cos(a) * r, Math.sin(a) * r, -0.6], [Math.cos(a) * r, Math.sin(a) * r, 0.6]], 0.04, 4, false); }
    b.in(() => { b.schieb(0, 0, -0.78); b.drehX(P2); b.mit(DUNKEL).dose(0.34, 1.56, 12, 0.04); b.mit(LICHT[0]).bei(0, 1.56, 0, () => b.dreh([[0.2, 0], [0.16, 0.05], [0, 0.07]], 10)); });
  });
}
/** Eine Gondel: Der Ursprung ist die Stange, an der sie hängt */
function gondel(k) {
  const F = [stoff(0xda4038), stoff(0xf4e7c4), stoff(0x11766f), stoff(0xe8a93a)][k % 4], DACH = stoff(k % 2 ? 0xda4038 : 0xf4e7c4), INNEN = stoff(0xffdf9c, { leucht: 1.3 }), STANGE = stoff(0xd9d2c4);
  return bauen((b) => { for (const s of [-1, 1]) b.mit(STANGE).rohr([[0, 0, s * 0.3], [0, -0.3, s * 0.3]], 0.025, 4, false); b.mit(DACH).bei(0, -0.4, 0, () => b.dreh([[0.5, 0], [0.47, 0.05], [0.12, 0.15], [0, 0.16]], 10, { boden: true })); b.mit(F).kasten(-0.36, -0.82, -0.34, 0.36, -0.6, 0.34, 0.03); b.mit(INNEN).kasten(-0.3, -0.6, -0.28, 0.3, -0.585, 0.28, 0); for (const [x, z] of [[-0.33, -0.31], [0.33, -0.31], [-0.33, 0.31], [0.33, 0.31]]) b.mit(STANGE).rohr([[x, -0.6, z], [x, -0.4, z]], 0.02, 4, false); });
}

export const CHILBI = {
  // Nur die Darstellung am Stehtisch. Kinder schauen über den 90 cm hohen Sims.
  gast(f) {
    const breit = Math.max(0.87, 1.075 * f.d.gross);
    f.alles.scale.set(breit, Math.max(1.02, 1.215 * f.d.gross), breit);
  },
  einrichten(w, k, s) {
    const B = PLAN.BUEHNE, R = PLAN.RIESENRAD, dz = PLAN.SCHIENE.durch.dz, n = 12, c = (w.chilbi = { leute: [], raeder: [], t: 0, hoch: 0, einsatz: -10, spieltBis: 0, zaehlt: -9, puff: 0, rost: {} });      // dz: Der Festplatz liegt aus dem Wagen gesehen um so viel weiter hinten
    for (const [raum, z0] of [[s, 0], [k, dz]]) {
      [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => { const m = musikant(i); m.position.set(B.x + x, B.h, B.z + z0 + 0.02); m.scale.set(i === 0 ? -0.94 : 0.94, 0.94, 0.94); raum.add(m); c.leute.push(m); });
      const g = new Group(), dreht = rad(R.r, n), gondeln = Array.from({ length: n }, (_, i) => gondel(i)); g.position.set(R.x, R.y, R.z + z0); g.add(dreht, ...gondeln); raum.add(draussen(g)); c.raeder.push({ dreht, gondeln });
    }
    for (const id of PLAN.PFANNEN) if (STATIONEN[id].rost) c.rost[id] = { a: 0, v: 0 };
  },
  schritt(w, dt, z) {
    const c = w.chilbi, R = PLAN.RIESENRAD, B = PLAN.BUEHNE, t = (c.t += dt), zeit = musikzeit(), solo = t < c.spieltBis;
    const aktiv = zeit > 0 && zeit % (32 * SCHLAG) < 28 * SCHLAG, spielt = solo || aktiv; c.hoch += ((spielt ? 1 : 0) - c.hoch) * Math.min(1, dt * 3.5); c.puff = Math.max(0, c.puff - dt * 1.6);
    // Die Musik: wiegt sich, hebt beim Anzählen die Instrumente und bläst beim Tusch die Backen auf. Der Trommler schlägt die vier Schläge vor
    const seit = t - c.zaehlt, zaehlt = seit >= 0 && seit < 3.2 && c.zaehlt > c.einsatz;
    const schlag = zaehlt ? seit / 0.8 : solo ? (t - c.einsatz) / TUSCH : zeit / SCHLAG;
    c.leute.forEach((m, j) => {
      const i = j % 4, { arme, augen, backen } = m.userData, w = Math.PI * schlag;
      const takt = c.hoch * Math.cos(2 * w - i * 0.23), groesse = [0.99, 0.94, 0.91, 0.98][i];
      m.position.y = B.h + c.puff * 0.1 * Math.sin(Math.min(1, (1 - c.puff) * 1.6) * Math.PI);
      m.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.018 + c.hoch * Math.sin(w + i * 0.32) * 0.034;
      m.rotation.x = -c.puff * 0.12 + takt * 0.019;
      m.scale.set(i === 0 ? -groesse : groesse, groesse * (1 - takt * 0.017), groesse);
      augen.scale.y = (t + 1.55 * i) % (3.7 + i * 0.3) < 0.12 ? 0.12 : 1;
      backen.scale.z = i === 3 ? 1 : 1 + (zaehlt ? 0 : c.hoch * 0.15 + takt * 0.034);
      if (i === 3) {
        arme.forEach((a, k) => {
          const hub = spielt ? 0.5 - 0.5 * Math.cos(w + k * Math.PI) : 0.24;
          a.rotation.x = -0.58 * hub; a.rotation.y = (k ? 1 : -1) * hub * 0.27;
        });
      } else arme[0].rotation.x = (1 - c.hoch) * [0.18, 0.64, 0.29][i] - takt * 0.024;
    });
    // Das Riesenrad dreht sich gemächlich, die Gondeln bleiben aufrecht und schaukeln ein wenig
    const a = t * 0.11; for (const r of c.raeder) { r.dreht.rotation.z = a; r.gondeln.forEach((g, i) => { const b = a + (i / r.gondeln.length) * 6.2832; g.position.set(Math.cos(b) * R.r, Math.sin(b) * R.r, 0); g.rotation.z = Math.sin(t * 0.9 + i * 2.1) * 0.05; }); }
    // Der Schwenkrost pendelt an seinen Ketten, längs der Wand. Wer davorsteht, hält ihn fest
    for (const id in c.rost) { const p = c.rost[id], b = w.gef[id], fest = !!z.gef[id]?.wer; p.fest = fest; p.v += (-p.a * 10.4 - p.v * (fest ? 14 : 0.9) + (fest ? 0 : Math.sin(t * 1.9) * 0.09)) * dt; p.a += p.v * dt; if (fest && Math.abs(p.a) < 0.002) p.a = p.v = 0; b.p.rotation.x = p.a; b.p.position.set(0, HAENGT * (1 - Math.cos(p.a)), -HAENGT * Math.sin(p.a)); }
    if (w.raum === 's' && w.ichSicht) { const K = PLAN.KAMIN; w.teilchen.rauch('kamin', K[0], K[1], K[2] - PLAN.SCHIENE.durch.dz, PLAN.PFANNEN.some((id) => z.gef[id]?.teile.length) ? 1.6 : 0.5, dt); }      // aus dem Kamin steigt Rauch, mehr, wenn etwas auf dem Rost liegt
  },
  ereignis(w, m) {
    const c = w.chilbi, B = PLAN.BUEHNE; if (m.e !== 'tusch') return; const dz = w.raum === 'k' ? PLAN.SCHIENE.durch.dz : 0;
    if (m.in) { c.zaehlt = c.t; c.spieltBis = c.t + m.in + 6; return; }      // sie zählt an: Instrumente hoch
    c.puff = 1; c.einsatz = c.t; c.spieltBis = Math.max(c.spieltBis, c.t + 5); for (const id in c.rost) if (!c.rost[id].fest) c.rost[id].v += 0.15;      // Tusch: Alles hüpft, der Rost schwingt aus
    for (let i = 0; i < 4; i++) w.teilchen.sterne(B.x - 1.2 + i * 0.8, B.h + 1.5, B.z + dz + 0.5, 6, NOTE[i % 3]);
  },
};
