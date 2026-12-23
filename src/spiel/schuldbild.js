// «Das war Ada!» im Bild (Regeln: src/gemeinsam/schuld.js): Der Gast dreht sich zu ihr, hebt das Stück über den Kopf und wirft. Unterwegs fliegt es wie alles, was geworfen wird (welt.js: flugbilder).
// Wer den Gast gerade nicht sieht, sieht ihn im Eckbild ausholen, und dann kommt es durch die Tür.
import { Group } from 'three';
import { vorTuer } from '../gemeinsam/grundriss.js';
import { dingBild, freigeben } from './welt.js';
import { armLang } from './feilbild.js';

const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, dreh = (w) => Math.atan2(Math.sin(w), Math.cos(w)), klemme = (x, a, b) => Math.max(a, Math.min(b, x));
export class Schuldbild {
  constructor(welt) { this.welt = welt; this.l = new Map(); }
  ereignis(m, stand) {
    if (m.e === 'wurf' && m.gast !== undefined) { const e = this.l.get(m.gast); if (e) e.los = true; return; }      // Es fliegt: In der Hand ist nichts mehr
    if (m.e !== 'schuld') return; const w = this.welt, g = stand.z?.gaeste[m.g], o = stand.z?.sp[m.wen]; if (!g || !o) return; const t = g.teller, teil = t?.teile.length > 2 && !g.entsetzt ? t.teile.find((s) => g.makel?.some((x) => x.verziehen && x.z === s.z)) || t.teile[0] : null;
    this.weg(m.g); this.l.set(m.g, { ab: w.zeit, dauer: m.dauer, wen: m.wen, ding: g.entsetzt ? t : { art: 'stuecke', teile: [{ ...(teil || { i: 'x', z: 'kartoffel', v: 0, s: [], k: 0, b: [0, 0, 0, 0, 0, 0], d: 0, q: [0, 0, 0, 1] }), p: [0, 0, 0] }] } }); w.eckbild.zeigen(m.g, stand, `${g.name}: «${o.name}!»`, m.dauer + 0.45, 18);
  }
  weg(id) { const e = this.l.get(id); if (!e) return; if (e.halt) { e.halt.removeFromParent(); freigeben(e.halt, this.welt.einzug); } this.l.delete(id); }
  /** Was die Figur dabei tut. p: wo sie steht. An der Durchreiche und in der Reihe dreht sie sich ganz zu ihr, am Tisch nur den Kopf */
  haltung(g, p, sitzt) {
    const e = this.l.get(g.id); if (!e) return null; const w = this.welt, t = w.zeit - e.ab, o = w.figuren.get(e.wen); if (t > e.dauer + 0.8) { this.weg(g.id); return null; }
    const hin = o?.visible ? o.position : vorTuer('s'), wy = dreh(Math.atan2(hin.x - p.x, hin.z - p.z) - p.w), da = weich(0, 0.2, t) * (1 - weich(e.dauer + 0.4, e.dauer + 0.8, t)); e.t = t;
    return { schaut: false, sauer: t < e.dauer, redet: t < 0.7, staunt: false, neig: 0, ...(sitzt ? { blick: klemme(wy, -1.1, 1.1) * da || 0.001 } : { w: p.w + klemme(wy, -1.3, 1.3) * da, blick: 0.001 }) };
  }
  /** Nach dem Bild der Figur: der Arm, und was er in der Hand hat */
  nach(g, f) {
    const e = this.l.get(g.id); if (!e || e.t === undefined) return; const a = f.arme[1], hoch = weich(0.12, 0.42, e.t), ab = weich(e.dauer - 0.04, e.dauer + 0.12, e.t), zurueck = weich(e.dauer + 0.25, e.dauer + 0.7, e.t), zittern = hoch * (1 - ab) * Math.sin(e.t * 46) * 0.05;
    const x = -2.95 * hoch + 2.35 * ab + zittern, s = hoch * (1 - zurueck); a.rotation.x += (x - a.rotation.x) * s; a.rotation.z += (0.12 - a.rotation.z) * s; f.rumpf.rotation.x += (-0.22 * hoch * (1 - ab) + 0.3 * ab) * (1 - zurueck);
    if (hoch > 0.3 && !e.halt && ab < 0.5 && !e.los) { e.halt = new Group(); e.halt.position.y = -armLang(f) - 0.04; e.halt.add(dingBild(e.ding)); a.add(e.halt); } if (e.halt) e.halt.visible = ab < 0.5 && !e.los;
  }
}
