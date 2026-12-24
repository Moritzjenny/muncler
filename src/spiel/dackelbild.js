// Wienerli im Bild: Wo sein Kopf ist, sagt die Küche (z.dackel und die Meldungen dazwischen), und der Körper legt sich hinter ihm auf den Weg, den der Kopf gegangen ist (spur.js).
// Was er schluckt, wandert als Beule durch den ganzen Hund, und erst hinten wird er länger. Rülpst er, saust das Hinterteil den ganzen Weg nach vorn.
import { Spur } from '../gemeinsam/spur.js';
import { Dackel, DICK, HOCH } from './dackelmodell.js';

const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, BOGEN = 0.26, UNTEN = DICK * 0.95, KNAPP = UNTEN + BOGEN - HOCH;      // BOGEN: So eng biegt er sich nach oben, KNAPP: Ab dieser Höhe steht der Oberkörper ganz senkrecht
export class Dackelbild {
  constructor(welt) { this.welt = welt; this.spur = new Spur(); this.beulen = []; this.h = null; this.fest = null; this.auf = 0; this.t = 0; }
  leeren() { if (this.h) this.welt.szene.remove(this.h); this.h = null; this.beulen = []; }
  hund() { if (!this.h) { this.h = new Dackel(['Bitte nicht', 'FÜTTERN!']); this.welt.szene.add(this.h); } return this.h; }
  /** Wie dick und wie hoch er s Meter hinter dem Hals ist */
  dick(s, l) { let r = DICK * (1 - 0.07 * weich(0.1, 0.4, s) * weich(0.1, 0.4, l - s)); for (const b of this.beulen) { const d = (s - b.s) / 0.11; if (d > -3 && d < 3) r += b.gross * Math.exp(-d * d); } return r; }
  hoch(s, l, r) { const sack = weich(0.08, 0.5, s) * weich(0.08, 0.5, l - s) * weich(0.62, 1.5, l); return Math.max(HOCH - (HOCH - UNTEN) * sack, r * 0.97); }
  /** Der Ort s Meter hinter dem Hals, am Boden: auf dem Weg, mit etwas geglätteter Richtung, und so weit verschoben, wie man ihn durch die Durchreiche sieht */
  boden(s) { const w = this.welt, S = this.spur, p = S.bei(s), v = S.bei(Math.max(0, s - 0.07)), n = S.bei(s + 0.07); if (v.raum === n.raum && v.raum === p.raum) { const x = v.x - n.x, z = v.z - n.z, d = Math.hypot(x, z); if (d > 1e-4) { p.tx = x / d; p.tz = z / d; } } const dx = w.durch(p.raum, p, true); p.da = p.raum === w.raum || dx !== null; return Object.assign(p, w.versetzt(p, dx)); }
  /** Legt ihn hin: vorne, Schlauch, hinten. auf: So hoch hebt er die Brust. Was er dafür braucht, fehlt hinten: Das Hinterteil rutscht nach */
  legen(l, auf = 0) {
    const h = this.hund(), kopf = this.boden(0), w = this.w ?? Math.atan2(kopf.tx, kopf.tz), fx = Math.sin(w), fz = Math.cos(w), steil = weich(0, KNAPP, auf), V = Math.max(0, auf - KNAPP), B = (BOGEN * Math.PI) / 2, wieg = Math.sin(this.t * 1.7) * 0.05 * Math.min(1, V / 0.5);
    const wo = (s) => {      // Mitte des Körpers s Meter hinter dem Hals: senkrecht hinauf, im Bogen, dann am Boden
      const flach = this.boden(s), r = this.dick(s, l), F = { ...flach, r, y: this.hoch(s, l, r), dx: -flach.tx, dy: 0, dz: -flach.tz, qx: flach.tz, qz: -flach.tx }; if (steil <= 0) return F;
      let o; if (s < V) { const u = (V - s) / Math.max(V, 0.01), k = wieg * u * u; o = { x: kopf.x + fz * k, y: UNTEN + BOGEN + V - s, z: kopf.z - fx * k, dx: 0, dy: -1, dz: 0, qx: fz, qz: -fx, raum: kopf.raum, da: kopf.da }; } else if (s < V + B) { const a = (s - V) / BOGEN, c = Math.cos(a), d = Math.sin(a), n = BOGEN * (1 - c); o = { x: kopf.x - fx * n, y: UNTEN + BOGEN * (1 - d), z: kopf.z - fz * n, dx: -fx * d, dy: -c, dz: -fz * d, qx: fz, qz: -fx, raum: kopf.raum, da: kopf.da }; } else { const b = this.boden(BOGEN + s - V - B), hin = weich(0.02, 0.4, l - s); o = { ...b, y: Math.max(r * 0.97, UNTEN + (HOCH - UNTEN) * (1 - hin)), dx: -b.tx, dy: 0, dz: -b.tz, qx: b.tz, qz: -b.tx }; }
      if (steil < 1) { for (const k of ['x', 'y', 'z', 'dx', 'dy', 'dz', 'qx', 'qz']) o[k] = F[k] + (o[k] - F[k]) * steil; const d = Math.hypot(o.dx, o.dy, o.dz) || 1; o.dx /= d; o.dy /= d; o.dz /= d; const q = Math.hypot(o.qx, o.qz) || 1; o.qx /= q; o.qz /= q; } return { ...o, r };
    };
    const n = Math.max(8, Math.min(120, Math.round(l / 0.07))), R = { k: [], s: [] }; let rv = this.dick(0, l); for (let i = 0; i <= n; i++) { const s = 0.02 + ((l - 0.04) * i) / n, p = wo(s), L = R[p.raum], andere = R[p.raum === 'k' ? 's' : 'k']; if (andere.length && andere[andere.length - 1]) andere.push(null); if (!p.da) { if (L.length && L[L.length - 1]) L.push(null); rv = p.r; continue; } p.rs = i ? ((p.r - rv) * n) / (l - 0.04) : 0; p.s = s; L.push(p); rv = p.r; }
    for (const k of ['k', 's']) h.schlauch[k].legen(R[k]); const a = wo(0), b = wo(l); h.vorn.visible = !!a.da; h.vorn.position.set(a.x, a.y - HOCH, a.z); h.schatten.position.y = -(a.y - HOCH) / h.vorn.scale.y + 0.012; h.vorn.rotation.y = w; h.hinten.visible = !!b.da; h.hinten.position.set(b.x, 0, b.z); h.hinten.rotation.y = Math.atan2(-b.dx, -b.dz); this.steil = steil; return h;
  }
  schritt(dt) { this.t += dt; const f = this.fest; if (!f) return; if (f.weg) { this.spur.stellen(...f.weg[0], 0.6); for (const q of f.weg.slice(1)) this.spur.kopf(...q); f.weg = null; } this.beulen = f.beulen || []; this.w = f.w; this.legen(f.l, f.auf || 0).regen(dt, { ...f.o, steil: this.steil }); }
}
