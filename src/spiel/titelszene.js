// Hinter dem Menü lebt der Ort, an dem die Laufbahn anfängt: die Raststätte «Letzte Ausfahrt». Draussen steht der Reisecar im Regen, drinnen essen Gäste
// Schnitzel vom Tablett, einer wartet an der Schiene. Und ab und zu fliegt die Küchentür auf, ein brennender Koch rennt quer durch den Raum hinaus in den
// Regen und kommt dampfend wieder herein. Niemand sagt etwas. SZENEN: je Ort die Kamera (hoch: im Hochformat), der Weg des Kochs und wer da sitzt.
// zurueck: so viele Sekunden bleibt er draussen, dann geht er gelöscht denselben Weg zurück. Ohne: Er rennt eine Runde (so im Fünfsternhaus, dem Titelbild bis Version 16.3)
import { Kueche } from '../gemeinsam/kueche.js';
import { STATIONEN, STUHL, PLAN } from '../gemeinsam/grundriss.js';
import { FINALE } from '../gemeinsam/orte/index.js';
import { neuesStueck, drehungUm } from '../gemeinsam/form.js';
import { Stand } from './netz.js';

// Ein Schnitzel mit Pommes und Zitrone, so wie es der Blechkoch anrichtet: Zutat, Sorte, Schnitte, gar, Bräune, Lage, Drehung
const Q = [0.707, 0, 0, 0.707], B = [0.77, 0.77, 0.77, 0.77, 0.77, 0.77];
const SCHNIPO = [['schnitzel', 0, [], 0.92, [0, 0, 0.48, 0.92, 0, 0], [0, 0.009, 0], [0, 0, 0, 1]], ['zitrone', 1, [], 0, [0, 0, 0, 0, 0, 0], [-0.064, 0.003, 0.059], [0, 0, 0, 1]],
  ['kartoffel', 2, [-133, 0, -991, -97, -50, 0, 999, 385], 2.19, B, [-0.006, 0.045, -0.056], Q], ['kartoffel', 2, [-133, 0, -991, -97, 50, 0, -999, -385], 1.76, B, [0.039, 0.094, 0.052], Q],
  ['kartoffel', 2, [133, 0, 991, 97, -411, 0, 912, -260, -559, 0, 829, -524], 1.45, B, [-0.094, 0, -0.013], Q], ['kartoffel', 2, [133, 0, 991, 97, -411, 0, 912, -260, 559, 0, -829, 524], 3, B, [0.067, 0.001, -0.044], Q],
  ['kartoffel', 2, [133, 0, 991, 97, 411, 0, -912, 260, 319, 0, 948, -214], 1.95, B, [-0.004, 0.021, 0.087], Q], ['kartoffel', 2, [133, 0, 991, 97, 411, 0, -912, 260, -319, 0, -948, 214], 3, B, [-0.039, 0.027, -0.086], Q]];
const KETCHUP = [[38, 35, 30, 26], [52, 35, 44, 24], [30, 35, 50, 22], [58, 35, 26, 20]];
const sitzt = (z, t, g) => { const s = STATIONEN[t]; z.gaeste[t] = { id: t, name: '', tisch: t, zustand: 'isst', raum: 's', x: s.x, z: s.z - STUHL + 0.06, w: 0, ...g }; z.tische[t].gast = t; };

const SZENEN = {
  ausfahrt: {
    von: [0.5, 2.3, 5.5], nach: [-0.5, 1.05, -3.0], schwenk: [0.6, 0.35], hoch: { von: [2.2, 2.3, 5.5], nach: [2.2, -0.5, -3.0], schwenk: [0.25, 0.15] },
    runde: [[-4.05, 2.25], [-2.9, 2.05], [-0.4, 1.5], [0.9, 1.25], [0.9, -0.3], [1.1, -1.3], [3.3, -1.65], [3.3, -2.4], [3.3, -3.7], [5.4, -3.7]], zurueck: 2.6,
    gaeste(z) {
      [['tisch1', 'kind'], ['tisch3', 'chauffeur'], ['tisch4', 'bikerin']].forEach(([t, figur], i) => sitzt(z, t, { figur, schiene: true, sitzt: true, tablett: true, teller: { art: 'teller', teile: SCHNIPO.map(([zutat, v, s, k, b, p, q], n) => ({ ...neuesStueck(i * 10 + n + 1, zutat, v), s, k, b, p, q })), sauce: KETCHUP.map(([x, y, zz, r]) => [x - i * 6, y, zz, r]), gruen: [], salz: 0, fertig: true } }));
      const [x, zz] = PLAN.SCHIENE.platz.pass2; z.gaeste.wartet = { id: 'wartet', figur: 'reisegast', name: '', schiene: true, tablett: true, platz: 'pass2', zustand: 'wartet', raum: 's', x, z: zz, w: PLAN.SCHIENE.blick, geduld: 100, geduldMax: 100 }; z.gef.pass2.gast = 'wartet';
      z.car = { an: 0, n: 0, gericht: null, da: 0, bedient: 0 };
    },
  },
  [FINALE]: {
    von: [0, 2.6, 5.95], nach: [0, 1.25, -3.05], schwenk: [0.7, 0.4],
    runde: [[-2.0, 5.2], [-2.1, 2.4], [-1.95, 0.5], [-1.2, -0.7], [-0.9, -2.3], [0.2, -2.75], [1.1, -2.2], [1.25, -0.6], [2.0, 0.6], [2.1, 2.4], [1.95, 5.4]],
    gaeste(z) {
      ['baron', 'madame', 'tante', 'direktor'].forEach((figur, i) => { const steak = neuesStueck(i * 3 + 1, 'steak', i % 3), k = neuesStueck(i * 3 + 2, 'kartoffel', i); Object.assign(steak, { k: 0.9, b: [0.9, 0.9, 0.9, 0.9, 0.9, 0.9], p: [-0.05, 0.026, 0], q: drehungUm([0, 1, 0], i) }); Object.assign(k, { k: 1, b: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6], p: [0.1, 0.045, 0.03] }); sitzt(z, 'tisch' + (i + 1), { figur, teller: { art: 'teller', teile: [steak, k], sauce: [[-50, 52, 0, 26], [-30, 52, 18, 24], [10, 2, 40, 28]], gruen: [[60, 4, -80, 100]], salz: 0 } }); });
    },
  },
};
/** An diesem Ort spielt das Titelbild */
export const TITELORT = 'ausfahrt';

export class Titelszene {
  constructor(welt, ton, ort = TITELORT) {
    this.welt = welt; this.ton = ton; this.stand = new Stand(); const k = new Kueche({ senden() {} }), S = (this.szene = SZENEN[ort]); if (ort !== FINALE) k.einstellen({ ort }); const z = (this.stand.z = k.z); this.naechst = 6; this.weg = null;
    S.gaeste(z); welt.titelBlick = S; this.stand.geaendert.add('*');
  }
  schritt(dt) {
    const w = this.welt, st = this.stand, S = this.szene; if (!this.weg) { if ((this.naechst -= dt) < 0) { this.weg = S.runde.map((p) => [...p]); const [x, z] = this.weg.shift(), blick = Math.atan2(this.weg[0][0] - x, this.weg[0][1] - z); this.ort = { x, z, w: blick }; this.brennt = true; st.z.sp.koch = { id: 'koch', name: '', farbe: Math.floor(Math.random() * 4), raum: 's', x, z, w: blick, da: true }; st.geaendert.add('sp/koch'); this.tuer(); this.ton.rede('koch1', 'aaa uaaa aaa ooo aaa uaaa!', 's', 0.5); } return; }
    if (this.wartet > 0) { if ((this.wartet -= dt) <= 0) { this.brennt = false; this.weg = S.runde.slice(0, -1).reverse(); } return; }      // draussen im Regen: Das löscht
    const o = this.ort, p = this.weg[0], dx = p[0] - o.x, dz = p[1] - o.z, l = Math.hypot(dx, dz), v = (this.brennt ? 3.7 : 1.7) * dt; if (l < v + 0.12) this.weg.shift(); else { o.x += (dx / l) * v; o.z += (dz / l) * v; let d = ((Math.atan2(dx, dz) - o.w + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; o.w += d * Math.min(1, dt * 10); }
    const n = { x: o.x, y: 0, z: o.z, w: o.w, t: performance.now() }; st.orte.sp.set('koch', { raum: 's', a: n, n, g: this.brennt ? 2 : 1, l: 0 }); const f = w.figuren.get('koch'), hx = o.x - Math.sin(o.w) * 0.16, hz = o.z - Math.cos(o.w) * 0.16;
    if (this.brennt) { if (f) f.panikBis = w.zeit + 1; w.teilchen.flammen('gag', hx, 0.75, hz, 0.8, dt, 0.12); } else w.teilchen.rauch('gag', hx, 0.95, hz, 1.6, dt);
    if (!this.weg.length && this.brennt && S.zurueck) { this.wartet = S.zurueck; return; }
    if (!this.weg.length) { this.weg = null; this.naechst = 13 + Math.random() * 10; delete st.z.sp.koch; st.orte.sp.delete('koch'); st.geaendert.add('sp/koch'); this.tuer(); }
  }
  tuer() { this.welt.ereignis({ e: 'tuer', raum: 's' }, this.stand); this.ton.klang('tuer', 0.8, 's'); this.ton.tuerOffen(); }
}
