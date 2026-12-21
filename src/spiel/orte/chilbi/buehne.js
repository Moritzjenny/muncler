// Chilbi «Zum heissen Rost»: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Die Blasmusik auf der Bühne (sie zählt an und spielt den Tusch), das Riesenrad hinter den Buden, der Rauch aus dem Kamin
// und der Schwenkrost, der an seinen Ketten pendelt. Vom Wagen aus sieht man den Festplatz durch die Klappe: Darum steht alles in beiden Räumen.
import { Group, Color } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { STATIONEN, PLAN } from '../../../gemeinsam/grundriss.js';
import { bauen } from '../../stoffe.js';

const P2 = Math.PI / 2, JACKE = stoff(0x1f6a58), HOSE = stoff(0x26262c), GOLD = stoff(0xe0b23c, { art: 'metall', rau: 0.35 }), HUT = stoff(0x2a2a30), FEDER = stoff(0xf4f0e6), ROT = stoff(0xc8362c, { art: 'glanz' }), SCHWARZ = stoff(0x1c1a1c, { art: 'glanz' }), FELL = stoff(0xf1e9d6), WANGE = stoff(0xe58a7a), SILBER = stoff(0xc9c6c0, { art: 'metall', rau: 0.4 });
const HAUT = [0xe8b48c, 0xd9a078, 0xf0c4a0, 0xc98e66], HAENGT = 0.94, NOTE = [new Color(0xffd27a), new Color(0xf4f0e6), new Color(0xe5574a)];      // HAENGT: so hoch über dem Rost sitzt der Haken, um den er pendelt

/** Ein Musikant: steht auf dem Ursprung und schaut nach +z. userData.arme: Arme samt Instrument, sie drehen sich um die Schultern (0 = am Mund, grösser = gesenkt) */
function musikant(i) {
  const g = new Group(), arme = new Group(), haut = stoff(HAUT[i % 4]), SY = 0.86;      // SY: Höhe der Schultern
  g.add(bauen((b) => {
    for (const s of [-1, 1]) { b.mit(HOSE).bei(s * 0.09, 0, 0, () => b.dreh([[0.085, 0.05], [0.082, 0.44]], 10)); b.mit(SCHWARZ).bei(s * 0.09, 0, 0.035, () => { b.mass(1, 1, 1.4); b.dreh([[0.088, 0], [0.094, 0.03], [0.07, 0.068], [0, 0.074]], 10, { boden: true }); }); }
    b.mit(JACKE).dreh([[0.19, 0.38], [0.245, 0.48], [0.25, 0.7], [0.21, 0.88], [0.11, 0.97], [0, 0.98]], 18, { boden: true }); b.mit(ROT).dreh([[0.252, 0.44], [0.256, 0.47], [0.252, 0.5]], 18);
    for (let k = 0; k < 3; k++) b.mit(GOLD).bei(0, 0.58 + k * 0.11, 0.25 - k * 0.012, () => b.kugel(0.017, 1, 0));
    b.mit(haut).bei(0, 1.15, 0, () => b.kugel(0.2, 2, 0)); b.bei(0, 1.13, 0.195, () => b.kugel(0.038, 1, 0)); for (const s of [-1, 1]) { b.mit(SCHWARZ).bei(s * 0.078, 1.2, 0.178, () => b.kugel(0.021, 1, 0)); b.mit(WANGE).bei(s * 0.125, 1.1, 0.142, () => b.kugel(0.042, 1, 0)); }
    b.mit(HUT).bei(0, 1.275, 0, () => b.dreh([[0.245, 0], [0.245, 0.014], [0.155, 0.03], [0.145, 0.13], [0.1, 0.16], [0, 0.166]], 16, { boden: true })); b.mit(GOLD).bei(0, 1.305, 0, () => b.dreh([[0.158, 0], [0.156, 0.03]], 16)); b.mit(FEDER).rohr([[0.13, 1.33, -0.02], [0.18, 1.5, -0.05], [0.15, 1.61, -0.1]], 0.022, 5);
    if (i === 3) b.bei(0, 0.6, 0.4, () => {      // die grosse Trommel hängt vor dem Bauch, das Becken sitzt obendrauf
      b.in(() => { b.schieb(-0.16, 0, 0); b.drehZ(-P2); b.mit(ROT).dreh([[0.27, 0], [0.27, 0.32]], 20); b.mit(GOLD).dreh([[0.275, 0], [0.285, 0.012], [0.275, 0.03]], 20); b.bei(0, 0.29, 0, () => b.dreh([[0.275, 0], [0.285, 0.018], [0.275, 0.03]], 20)); b.mit(FELL).dreh([[0, 0.006], [0.268, 0.006]], 20); b.dreh([[0.268, 0.314], [0, 0.314]], 20); });
      b.mit(SILBER).rohr([[0, 0.27, 0], [0, 0.36, 0]], 0.012, 5); b.mit(GOLD).bei(0, 0.36, 0, () => b.dreh([[0.17, 0], [0.03, 0.022], [0, 0.03]], 16, { boden: true })); b.mit(HOSE).rohr([[-0.13, 0.22, -0.16], [0, 0.34, -0.3], [0.13, 0.22, -0.16]], 0.016, 5);
    });
  }, true, true), arme);
  arme.position.set(0, SY, 0); arme.add(bauen((b) => {
    const arm = (s, hand) => { b.mit(JACKE).rohr([[s * 0.215, 0, 0], [s * 0.27, -0.14, 0.08], hand], 0.052, 7); b.mit(stoff(HAUT[i % 4])).bei(...hand, () => b.kugel(0.058, 1, 0)); };
    if (i === 0) {      // Tuba: das Rohr windet sich vor dem Bauch, der Trichter schaut nach oben
      arm(-1, [-0.15, -0.2, 0.26]); arm(1, [0.13, -0.05, 0.3]); b.mit(GOLD).rohr([[0, 0.21, 0.2], [0.02, 0.12, 0.29], [-0.1, -0.1, 0.33], [-0.1, -0.36, 0.33], [0.06, -0.46, 0.33], [0.2, -0.34, 0.33], [0.2, 0.1, 0.3]], 0.036, 8);
      b.bei(0.2, 0.08, 0.3, () => b.dreh([[0.04, 0], [0.055, 0.2], [0.1, 0.36], [0.2, 0.46], [0.215, 0.465], [0.11, 0.37], [0.045, 0.2]], 18)); for (let k = 0; k < 3; k++) b.mit(SILBER).bei(-0.02 + k * 0.05, -0.02, 0.33, () => b.dose(0.016, 0.1, 6, 0.004));
    } else if (i === 1) {      // Trompete: gerade nach vorn
      arm(-1, [-0.04, 0.15, 0.36]); arm(1, [0.04, 0.17, 0.44]); b.mit(GOLD).rohr([[0, 0.21, 0.2], [0, 0.21, 0.6]], 0.014, 6); b.rohr([[0, 0.21, 0.3], [0, 0.15, 0.32], [0, 0.15, 0.5], [0, 0.21, 0.52]], 0.012, 6); b.bei(0, 0.21, 0.58, () => { b.drehX(P2); b.dreh([[0.016, 0], [0.03, 0.07], [0.075, 0.12], [0.085, 0.122], [0.03, 0.075]], 14); });
      for (let k = 0; k < 3; k++) b.mit(SILBER).bei(0, 0.2, 0.36 + k * 0.035, () => b.dose(0.011, 0.06, 6, 0.003));
    } else if (i === 2) {      // Klarinette: schräg nach unten
      arm(-1, [-0.03, 0.08, 0.34]); arm(1, [0.03, -0.02, 0.43]); b.mit(SCHWARZ).rohr([[0, 0.21, 0.2], [0, -0.1, 0.5]], 0.02, 7); b.bei(0, -0.1, 0.5, () => { b.drehX(P2 + 0.8); b.dreh([[0.021, 0], [0.03, 0.04], [0.05, 0.08]], 10); }); for (let k = 0; k < 5; k++) b.mit(SILBER).bei(0.018, 0.15 - k * 0.05, 0.26 + k * 0.048, () => b.kugel(0.011, 1, 0));
    } else {      // die Schlegel der grossen Trommel
      for (const s of [-1, 1]) { arm(s, [s * 0.4, -0.12, 0.3]); b.mit(HOSE).rohr([[s * 0.4, -0.12, 0.3], [s * 0.37, -0.22, 0.4]], 0.012, 5); b.mit(FELL).bei(s * 0.36, -0.24, 0.42, () => b.kugel(0.05, 1, 0)); }
    }
  }, true, true)); g.userData.arme = arme; return g;
}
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
  einrichten(w, k, s) {
    const B = PLAN.BUEHNE, R = PLAN.RIESENRAD, dz = PLAN.SCHIENE.durch.dz, n = 12, c = (w.chilbi = { leute: [], raeder: [], t: 0, hoch: 0, spieltBis: 0, zaehlt: -9, puff: 0, rost: {} });      // dz: Der Festplatz liegt aus dem Wagen gesehen um so viel weiter hinten
    for (const [raum, z0] of [[s, 0], [k, dz]]) {
      [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => { const m = musikant(i); m.position.set(B.x + x, B.h, B.z + z0 + 0.02); m.scale.setScalar(0.94); raum.add(m); c.leute.push(m); });
      const g = new Group(), dreht = rad(R.r, n), gondeln = Array.from({ length: n }, (_, i) => gondel(i)); g.position.set(R.x, R.y, R.z + z0); g.add(dreht, ...gondeln); raum.add(g); c.raeder.push({ dreht, gondeln });
    }
    for (const id of PLAN.PFANNEN) if (STATIONEN[id].rost) c.rost[id] = { a: 0, v: 0 };
  },
  schritt(w, dt, z) {
    const c = w.chilbi, R = PLAN.RIESENRAD, B = PLAN.BUEHNE, t = (c.t += dt), spielt = t < c.spieltBis; c.hoch += ((spielt ? 1 : 0) - c.hoch) * Math.min(1, dt * 3.5); c.puff = Math.max(0, c.puff - dt * 1.6);
    // Die Musik: wiegt sich, hebt beim Anzählen die Instrumente und bläst beim Tusch die Backen auf. Der Trommler schlägt die vier Schläge vor
    const schlag = t - c.zaehlt, hieb = schlag >= 0 && schlag < 3.3 ? Math.max(0, 1 - ((schlag % 0.8) / 0.22)) : 0;
    c.leute.forEach((m, j) => { const i = j % 4, takt = Math.abs(Math.sin(t * 5.4 + i * 0.8)); m.position.y = B.h + c.hoch * takt * 0.03 + c.puff * 0.1 * Math.sin(Math.min(1, (1 - c.puff) * 1.6) * Math.PI); m.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.025 + c.hoch * Math.sin(t * 2.7 + i) * 0.06; m.rotation.x = -c.puff * 0.16; m.scale.set(0.94 * (1 + c.puff * 0.1), 0.94 * (1 - c.puff * 0.04), 0.94 * (1 + c.puff * 0.1)); m.userData.arme.rotation.x = i === 3 ? 0.25 - hieb * 0.5 - c.puff * 0.4 + c.hoch * takt * 0.18 : (1 - c.hoch) * 0.72 - c.puff * 0.12; });
    // Das Riesenrad dreht sich gemächlich, die Gondeln bleiben aufrecht und schaukeln ein wenig
    const a = t * 0.11; for (const r of c.raeder) { r.dreht.rotation.z = a; r.gondeln.forEach((g, i) => { const b = a + (i / r.gondeln.length) * 6.2832; g.position.set(Math.cos(b) * R.r, Math.sin(b) * R.r, 0); g.rotation.z = Math.sin(t * 0.9 + i * 2.1) * 0.05; }); }
    // Der Schwenkrost pendelt an seinen Ketten, längs der Wand. Wer davorsteht, hält ihn fest
    for (const id in c.rost) { const p = c.rost[id], b = w.gef[id], fest = !!z.gef[id]?.wer; p.fest = fest; p.v += (-p.a * 10.4 - p.v * (fest ? 14 : 0.9) + (fest ? 0 : Math.sin(t * 1.9) * 0.09)) * dt; p.a += p.v * dt; if (fest && Math.abs(p.a) < 0.002) p.a = p.v = 0; b.p.rotation.x = p.a; b.p.position.set(0, HAENGT * (1 - Math.cos(p.a)), -HAENGT * Math.sin(p.a)); }
    if (w.raum === 's' && w.ichSicht) { const K = PLAN.KAMIN; w.teilchen.rauch('kamin', K[0], K[1], K[2] - PLAN.SCHIENE.durch.dz, PLAN.PFANNEN.some((id) => z.gef[id]?.teile.length) ? 1.6 : 0.5, dt); }      // aus dem Kamin steigt Rauch, mehr, wenn etwas auf dem Rost liegt
  },
  ereignis(w, m) {
    const c = w.chilbi, B = PLAN.BUEHNE; if (m.e !== 'tusch') return; const dz = w.raum === 'k' ? PLAN.SCHIENE.durch.dz : 0;
    if (m.in) { c.zaehlt = c.t; c.spieltBis = c.t + m.in + 6; return; }      // sie zählt an: Instrumente hoch
    c.puff = 1; c.spieltBis = Math.max(c.spieltBis, c.t + 5); for (const id in c.rost) if (!c.rost[id].fest) c.rost[id].v += 0.15;      // Tusch: Alles hüpft, der Rost schwingt aus
    for (let i = 0; i < 4; i++) w.teilchen.sterne(B.x - 1.2 + i * 0.8, B.h + 1.5, B.z + dz + 0.5, 6, NOTE[i % 3]);
  },
};
