// Hinter dem Menü lebt das Restaurant: Gäste essen bei Kerzenlicht, das Klavier spielt, und ab und zu fliegt die
// Küchentür auf (sie ist hinter der Kamera), ein brennender Koch rennt einmal durch den Saal und wieder hinaus. Niemand sagt etwas.
import { Kueche } from '../gemeinsam/kueche.js';
import { STATIONEN, STUHL, RAUM } from '../gemeinsam/grundriss.js';
import { neuesStueck, drehungUm } from '../gemeinsam/form.js';
import { Stand } from './netz.js';

const RUNDE = [[-2.0, 5.2], [-2.1, 2.4], [-1.95, 0.5], [-1.2, -0.7], [-0.9, -2.3], [0.2, -2.75], [1.1, -2.2], [1.25, -0.6], [2.0, 0.6], [2.1, 2.4], [1.95, 5.4]];
export class Titelszene {
  constructor(welt, ton) {
    this.welt = welt; this.ton = ton; this.stand = new Stand(); const z = (this.stand.z = new Kueche({ senden() {} }).z); this.naechst = 6; this.weg = null; const wer = ['baron', 'madame', 'tante', 'direktor'];
    ['tisch1', 'tisch2', 'tisch3', 'tisch4'].forEach((t, i) => { const s = STATIONEN[t], steak = neuesStueck(i * 3 + 1, 'steak', i % 3), k = neuesStueck(i * 3 + 2, 'kartoffel', i); Object.assign(steak, { k: 0.9, b: [0.9, 0.9, 0.9, 0.9, 0.9, 0.9], p: [-0.05, 0.026, 0], q: drehungUm([0, 1, 0], i) }); Object.assign(k, { k: 1, b: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6], p: [0.1, 0.045, 0.03] }); z.gaeste[t] = { id: t, figur: wer[i], name: '', tisch: t, zustand: 'isst', raum: 's', x: s.x, z: s.z - STUHL + 0.06, w: 0, teller: { art: 'teller', teile: [steak, k], sauce: [[-50, 52, 0, 26], [-30, 52, 18, 24], [10, 2, 40, 28]], gruen: [[60, 4, -80, 100]], salz: 0 } }; z.tische[t].gast = t; });
    this.stand.geaendert.add('*');
  }
  schritt(dt) {
    const w = this.welt, st = this.stand; if (!this.weg) { if ((this.naechst -= dt) < 0) { this.weg = RUNDE.map((p) => [...p]); const [x, z] = this.weg.shift(); this.ort = { x, z, w: Math.PI }; st.z.sp.koch = { id: 'koch', name: '', farbe: Math.floor(Math.random() * 4), raum: 's', x, z, w: Math.PI, da: true }; st.geaendert.add('sp/koch'); this.tuer(); this.ton.rede('koch1', 'aaa uaaa aaa ooo aaa uaaa!', 's', 0.5); } return; }
    const o = this.ort, p = this.weg[0], dx = p[0] - o.x, dz = p[1] - o.z, l = Math.hypot(dx, dz), v = 3.7 * dt; if (l < v + 0.12) this.weg.shift(); else { o.x += (dx / l) * v; o.z += (dz / l) * v; let d = ((Math.atan2(dx, dz) - o.w + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; o.w += d * Math.min(1, dt * 10); }
    const n = { x: o.x, y: 0, z: o.z, w: o.w, t: performance.now() }; st.orte.sp.set('koch', { raum: 's', a: n, n, g: 2, l: 0 }); const f = w.figuren.get('koch'); if (f) f.panikBis = w.zeit + 1; w.teilchen.flammen('gag', o.x - Math.sin(o.w) * 0.16, 0.75, o.z - Math.cos(o.w) * 0.16, 0.8, dt, 0.12);
    if (!this.weg.length) { this.weg = null; this.naechst = 13 + Math.random() * 10; delete st.z.sp.koch; st.orte.sp.delete('koch'); st.geaendert.add('sp/koch'); this.tuer(); }
  }
  tuer() { this.welt.ereignis({ e: 'tuer', raum: 's' }, this.stand); this.ton.klang('tuer', 0.8, 's'); this.ton.tuerOffen(); }
}
export { RAUM };
